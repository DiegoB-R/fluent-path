import assert from 'node:assert/strict';
import { test } from 'node:test';

import { BANK } from '../src/data/grammar.ts';
import { PHRASES } from '../src/data/phrases.ts';
import { EMPTY_PROGRESS, recordGrade } from '../src/lib/activity.ts';
import { parseBackup, serializeBackup } from '../src/lib/backup.ts';
import { addDays } from '../src/lib/dates.ts';
import { completeStep, EXAM, examGrammar } from '../src/lib/exam.ts';
import { addMistakes, compareWords, isAccepted, pickCards, scheduleCard, toMistakes } from '../src/lib/recall.ts';
import { recordAnswer } from '../src/lib/srs.ts';

const today = '2026-12-28';

test('el contenido está bien formado', () => {
  assert.equal(new Set(BANK.map((x) => x.id)).size, BANK.length);
  for (const x of BANK) {
    const options = x.k === 'c' ? x.o : x.p;
    assert.equal(options.length, 4, x.id);
    assert.ok(x.a >= 0 && x.a < 4, x.id);
  }
  for (const x of PHRASES) {
    assert.equal(x.q.split('___').length, 2, x.q);
    assert.ok(x.a.length && x.a.every((a) => isAccepted(a, x.a)), x.q);
  }
});

test('acepta variantes de escritura pero no una respuesta distinta o vacía', () => {
  assert.ok(isAccepted('  in SPITE of, ', ['Despite', 'In spite of']));
  assert.ok(isAccepted('don’t', ["don't"]));
  assert.ok(!isAccepted('despite of', ['Despite', 'In spite of']));
  assert.ok(!isAccepted('...', ['Despite']));
});

test('las tarjetas se espacian, vuelven tras un error y nunca desaparecen', () => {
  let cards = [];
  for (const days of [3, 7, 14, 30, 30]) {
    cards = scheduleCard(cards, 'p1', true, today);
    assert.deepEqual(cards.map((c) => c.due), [addDays(today, days)]);
  }
  assert.equal(scheduleCard(cards, 'p1', false, today)[0].due, addDays(today, 1));
});

test('la sesión pone primero lo vencido, luego lo nuevo, y solo completa si se pide', () => {
  const cards = [
    { id: 'a', box: 2, due: addDays(today, 5) },
    { id: 'b', box: 1, due: today },
  ];
  assert.deepEqual(pickCards(['a', 'b', 'c'], cards, today, 8), ['b', 'c']);
  assert.deepEqual(pickCards(['a', 'b', 'c'], cards, today, 8, true), ['b', 'c', 'a']);
  assert.deepEqual(pickCards(['a', 'b', 'c'], cards, today, 1), ['b']);
});

test('un error conserva la oración donde estaba, aunque la palabra se repita', () => {
  const text = 'I have a car. She have a dog! We play.';
  const [m] = toMistakes(text, [{ original: 'have', correction: 'has', why: '', offset: 18 }]);
  assert.equal(m.before + m.original + m.after, 'She have a dog!');
  // Sin posición y con la palabra repetida, no adivina la oración.
  const [n] = toMistakes(text, [{ original: 'have', correction: 'has', why: '' }]);
  assert.deepEqual([n.before, n.after], ['', '']);
});

test('no guarda correcciones inútiles ni duplicadas', () => {
  const text = 'i like it. He go home.';
  assert.deepEqual(toMistakes(text, [
    { original: 'i', correction: 'I', why: '' },
    { original: 'home', correction: '(revisa esta parte)', why: '' },
  ]), []);
  const fresh = toMistakes(text, [{ original: 'go', correction: 'goes', why: '' }]);
  const p = addMistakes(addMistakes(EMPTY_PROGRESS, fresh), fresh);
  assert.equal(p.mistakes.length, 1);
});

test('el dictado marca solo las palabras que faltaron', () => {
  const r = compareWords('She has lived here since May.', 'she lived here since may');
  assert.deepEqual(r.words.filter((w) => !w.ok).map((w) => w.word), ['has']);
  assert.equal(compareWords('It’s fine.', "it's fine").pct, 1);
  assert.equal(compareWords('Hello there', '').pct, 0);
  assert.ok(compareWords('I am here', 'I am not over here').pct < 1, 'las palabras de más también bajan');
});

test('Grammar trae 13 de completar y luego 12 de encontrar el error, de los 13 temas', () => {
  const items = examGrammar();
  assert.equal(new Set(items.map((x) => x.id)).size, 25);
  assert.equal(new Set(items.map((x) => x.t)).size, 13);
  assert.equal(items.map((x) => x.k).join(''), 'c'.repeat(13) + 'e'.repeat(12));
});

test('el simulacro avanza por secciones, ignora entregas repetidas y se archiva al final', () => {
  let p = { ...EMPTY_PROGRESS, exam: { i: 0, scores: {} } };
  p = completeStep(p, 'grammar', { c: 20, n: 25 }, today);
  assert.equal(p.exam.i, 1);
  assert.equal(completeStep(p, 'grammar', { c: 0, n: 25 }, today), p);
  for (const s of EXAM.slice(1)) p = completeStep(p, s.key, s.seconds.length === 2 || s.key.startsWith('w') ? null : { c: 1, n: 2 }, today);
  assert.equal(p.exam, null);
  assert.deepEqual(p.exams[0].scores.grammar, { c: 20, n: 25 });
  assert.deepEqual(p.days[today], ['mock']);
});

test('un respaldo recupera todo el progreso', () => {
  let p = recordAnswer(EMPTY_PROGRESS, BANK[0], false, today);
  p = recordGrade(p, 'writing', { level: 3, summary: '', errors: [], tips: [], engine: 'rubric' }, today);
  p = addMistakes(p, toMistakes('He go home.', [{ original: 'go', correction: 'goes', why: 'x' }]));
  p = { ...p, generated: BANK.slice(0, 40), cards: scheduleCard([], 'p1', true, today), baseline: { d: today, levels: { Grammar: 'A2' } }, dictation: [{ d: today, pct: 0.5 }], goal: { start: today, exam: '2027-04-01' }, skills: { main: { c: 1, n: 2 }, closing: { c: 0, n: 1 } }, practice: [{ d: today, m: 'read', c: 1, n: 4 }], exam: { i: 3, scores: { grammar: { c: 1, n: 25 } } }, exams: [{ d: today, scores: { w1: null, s1: 3.5 } }] };
  assert.deepEqual(parseBackup(serializeBackup(p, today)), { date: today, progress: p });
});

test('un respaldo viejo, ajeno o dañado no rompe la app', () => {
  const wrap = (progress) => JSON.stringify({ app: 'fluent-path', version: 1, date: today, progress });
  assert.deepEqual(parseBackup(wrap({ streak: 4 })).progress, { ...EMPTY_PROGRESS, streak: 4 });
  for (const bad of ['', '{}', '[]', 'null', '{"app":"otra","progress":{}}', wrap({ review: null }), wrap({ exams: [{ d: today }] }), wrap({ exam: { i: 9, scores: {} } }), wrap({ generated: [{ id: 'x' }] }), wrap({ skills: { otra: { c: 1, n: 1 } } }), wrap({ topics: { t14: { c: 1, n: 1 } } })])
    assert.throws(() => parseBackup(bad), /respaldo/);
});

test('recorta las palabras que no cambian y no duplica el mismo error', () => {
  const text = 'She have a dog. He go school now.';
  const fix = (original, correction) => toMistakes(text, [{ original, correction, why: '' }])[0];
  const a = fix('She have a', 'She has a');
  assert.deepEqual([a.before, a.original, a.after, a.correction], ['She ', 'have', ' a dog.', 'has']);
  assert.equal(a.id, fix('have', 'has').id);
  assert.equal(a.id, fix('She have', 'She has').id);
  // Cuando falta una palabra, siempre queda algo que señalar.
  for (const [o, c] of [['go school', 'go to school'], ['go school now', 'goes to school now'], ['a dog', 'dog']]) {
    const m = fix(o, c);
    assert.ok(m.original && m.correction, o);
    assert.ok(text.includes(m.before + m.original + m.after), o);
    assert.ok(text.replace(o, c).includes(m.before + m.correction + m.after), o);
  }
});
