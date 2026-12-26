import assert from 'node:assert/strict';
import { test } from 'node:test';

import { generateGrammarWithClaude, generatePassageWithClaude, gradeWithClaude } from '../src/providers/claude.js';

/** Cliente falso: guarda la solicitud y devuelve la respuesta indicada. */
const fake = (data, stop_reason = 'end_turn') => {
  const calls = [];
  const content = [{ type: 'thinking', thinking: '' }, { type: 'text', text: typeof data === 'string' ? data : JSON.stringify(data) }];
  return { calls, client: { messages: { create: async (...args) => (calls.push(args), { stop_reason, content }) } } };
};
const input = { kind: 'writing', part: 1, prompt: 'Write a note.', text: 'He go home.' };
const graded = { level: 7, summary: 'Bien', errors: [{ original: 'go', correction: 'goes', why: 'x' }], tips: ['a', 'b', 'c', 'd'], improved: 'He goes home.' };

test('califica con formato garantizado y espacio para razonar', async () => {
  const f = fake(graded);
  const r = await gradeWithClaude(input, f);
  assert.equal(r.level, 6, 'el nivel se limita a la escala');
  assert.equal(r.tips.length, 3);
  assert.deepEqual(r.errors, graded.errors);
  const [body, options] = f.calls[0];
  assert.equal(body.output_config.format.type, 'json_schema');
  assert.ok(body.max_tokens >= 4000);
  assert.ok(options.timeout < 45000, 'debe fallar antes que la app');
  assert.match(body.messages[0].content, /He go home\./);
});

test('una respuesta cortada o rechazada es un error, no una nota', async () => {
  for (const reason of ['max_tokens', 'refusal']) await assert.rejects(gradeWithClaude(input, fake(graded, reason)), /incompleta/);
});

test('convierte las preguntas de encontrar el error y descarta las inválidas', async () => {
  const items = [
    { t: 't1', k: 'e', q: '', o: ['a', 'b', 'c', 'd'], a: 2, e: 'x' },
    { t: 't2', k: 'c', q: 'I ___.', o: ['a', 'b', 'c', 'd'], a: 0, e: 'x' },
    { t: 't2', k: 'c', q: 'I ___.', o: ['a', 'b'], a: 0, e: 'x' },
  ];
  const r = await generateGrammarWithClaude({ topics: ['t1', 't2'], count: 3 }, fake({ items }));
  assert.deepEqual(r.map((x) => x.k), ['e', 'c']);
  assert.deepEqual(r[0].p, ['a', 'b', 'c', 'd']);
});

test('una lectura sin preguntas válidas es un error', async () => {
  await assert.rejects(generatePassageWithClaude({ mode: 'read' }, fake({ title: 'T', text: 'x', qs: [] })), /incompleto/);
});
