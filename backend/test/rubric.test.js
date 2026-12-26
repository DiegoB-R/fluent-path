import assert from 'node:assert/strict';
import { test } from 'node:test';

import { cefr } from '../src/levels.js';
import { validateItems } from '../src/providers/claude.js';
import { gradeWithRubric, measure, scoreText } from '../src/providers/rubric.js';

const weak = 'I like technology. It is good. It help me. I use every day.';
const strong =
  'In my opinion, artificial intelligence will create more jobs than it destroys. First, companies that adopt AI need engineers who can build and maintain these systems. ' +
  'For example, many startups have hired developers to integrate language models into their products. However, some routine tasks will disappear, which means workers ' +
  'should learn new skills. If governments invested in training, the transition would be easier. In conclusion, although the change is challenging, I believe it will bring more opportunities.';

test('un texto vacío vale 0', () => {
  assert.equal(scoreText({ kind: 'writing', part: 2, metrics: measure(''), errorCount: 0 }), 0);
});

test('un ensayo con conectores y estructuras complejas sale más alto que uno básico', () => {
  const a = scoreText({ kind: 'writing', part: 1, metrics: measure(weak), errorCount: 2 });
  const b = scoreText({ kind: 'writing', part: 1, metrics: measure(strong), errorCount: 0 });
  assert.ok(b > a, `fuerte ${b} debe ser mayor que débil ${a}`);
  assert.ok(a < 2.5, 'un texto muy corto no puede llegar a B1');
});

test('los errores bajan el nivel', () => {
  const m = measure(strong);
  const clean = scoreText({ kind: 'writing', part: 1, metrics: m, errorCount: 0 });
  const messy = scoreText({ kind: 'writing', part: 1, metrics: m, errorCount: 12 });
  assert.ok(messy < clean);
});

test('un ensayo de Part 2 demasiado corto no pasa de A1', () => {
  assert.ok(scoreText({ kind: 'writing', part: 2, metrics: measure(strong), errorCount: 0 }) < 2);
});

test('si LanguageTool no responde, la nota es provisional y no llega a B2', async () => {
  const failing = async () => {
    throw new Error('sin red');
  };
  const r = await gradeWithRubric({ kind: 'writing', part: 2, text: strong }, { fetch: failing });
  assert.equal(r.engine, 'rubric');
  assert.deepEqual(r.errors, []);
  assert.match(r.summary, /No se pudo revisar/);
  assert.equal(r.provisional, true);

  // En Part 1 este texto sacaría B2 o más si "sin revisar" contara como "cero errores".
  const metrics = measure(strong);
  assert.ok(scoreText({ kind: 'writing', part: 1, metrics, errorCount: 0 }) >= 3.5);
  const part1 = await gradeWithRubric({ kind: 'writing', part: 1, text: strong }, { fetch: failing });
  assert.ok(part1.level < 3.5);
});

test('convierte los errores de LanguageTool en correcciones', async () => {
  const text = 'She have a car.';
  const fake = async () => ({
    ok: true,
    json: async () => ({ matches: [{ offset: 4, length: 4, message: 'Concordancia', replacements: [{ value: 'has' }] }] }),
  });
  const r = await gradeWithRubric({ kind: 'writing', part: 1, text }, { fetch: fake });
  assert.equal(r.provisional, false);
  assert.deepEqual(r.errors[0], { offset: 4, original: 'have', correction: 'has', why: 'Concordancia' });
});

test('bandas de iTEP a MCER', () => {
  assert.equal(cefr(1.9), 'A1');
  assert.equal(cefr(2.4), 'A2');
  assert.equal(cefr(3.4), 'B1');
  assert.equal(cefr(3.5), 'B2');
  assert.equal(cefr(4.5), 'C1');
});

test('descarta preguntas generadas mal formadas', () => {
  const items = validateItems(
    [
      { t: 't1', k: 'c', q: 'I ___ here.', o: ['a', 'b', 'c', 'd'], a: 1, e: 'ok' },
      { t: 't1', k: 'c', q: 'Sin hueco', o: ['a', 'b', 'c', 'd'], a: 1, e: 'x' },
      { t: 't99', k: 'e', p: ['a', 'b', 'c', 'd'], a: 0, e: 'tema inválido' },
      { t: 't3', k: 'e', p: ['a', 'b', 'c', 'd'], a: 2, e: 'ok' },
    ],
    1,
  );
  assert.equal(items.length, 2);
  assert.equal(items[1].k, 'e');
});
