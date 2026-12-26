import assert from 'node:assert/strict';
import { test } from 'node:test';

import { BANK, LESSONS, TOPIC_IDS } from '../src/data/grammar.ts';
import { SECTION_KEYS, SKILL_KEYS } from '../src/data/keys.ts';
import { PASSAGES } from '../src/data/passages.ts';
import { SPEAKING_PROMPTS } from '../src/data/prompts.ts';
import { EMPTY_PROGRESS } from '../src/lib/activity.ts';
import { checkResponse } from '../src/lib/checks.ts';
import { chatPrompt } from '../src/lib/claudeChat.ts';
import { EXAM, weakSections } from '../src/lib/exam.ts';
import { studyAdvice, weakKeys } from '../src/lib/guide.ts';
import { toLines, transcript } from '../src/lib/lines.ts';
import { localExam, localPassages, recordSkills } from '../src/lib/passages.ts';
import { buildSession, shuffleOptions } from '../src/lib/srs.ts';
import { QUESTION_KINDS } from '../src/lib/types.ts';

const count = (list) => list.reduce((n, p) => n + p.qs.length, 0);
const words = (s) => s.split(/\s+/).length;

test('Listening y Reading tienen las partes y preguntas del iTEP Academic', () => {
  for (const round of [0, 1, 2]) {
    const listen = localExam('listen', round);
    assert.deepEqual(listen.map((p) => p.part), [1, 1, 1, 1, 2, 3]);
    assert.deepEqual(listen.map((p) => p.qs.length), [1, 1, 1, 1, 4, 6]);
    assert.deepEqual(localExam('read', round).map((p) => p.qs.length), [4, 6]);
    assert.equal(count(listen), 14);
  }
});

test('el segundo simulacro no repite ningún texto del primero', () => {
  for (const mode of ['listen', 'read']) {
    const first = localExam(mode, 0).map((p) => p.id);
    assert.ok(localExam(mode, 1).every((p) => !first.includes(p.id)), mode);
  }
  assert.equal(new Set([0, 1].flatMap((r) => localPassages('listen', 1, r).map((p) => p.id))).size, 8);
});

test('los textos están completos y tienen la longitud de su parte', () => {
  const range = { listen: { 1: [35, 80], 2: [260, 420], 3: [480, 620] }, read: { 1: [225, 275], 2: [410, 490] } };
  for (const p of PASSAGES) {
    const [min, max] = range[p.mode][p.part];
    assert.ok(words(p.text) >= min && words(p.text) <= max, `${p.id}: ${words(p.text)} palabras`);
    if (p.mode === 'listen') assert.equal(toLines(p.text).every((l) => l.who), p.part < 3, p.id);
    for (const q of p.qs) {
      assert.ok(QUESTION_KINDS.includes(q.k), q.q);
      assert.equal(new Set(q.o).size, 4, q.q);
      assert.ok(q.a >= 0 && q.a < 4 && q.e, q.q);
    }
  }
});

test('cada tema tiene lección y preguntas de los dos tipos, sin opciones repetidas', () => {
  for (const t of TOPIC_IDS) {
    assert.ok(LESSONS[t].length >= 3, t);
    assert.ok(BANK.filter((x) => x.t === t && x.k === 'c').length >= 3, t);
    assert.ok(BANK.filter((x) => x.t === t && x.k === 'e').length >= 3, t);
  }
  for (const x of BANK) if (x.k === 'c') assert.equal(new Set(x.o).size, 4, x.id);
});

test('mezclar opciones conserva la respuesta y reparte su posición', () => {
  const q = { o: ['a', 'b', 'c', 'd'], a: 1 };
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    const m = shuffleOptions(q);
    assert.equal(m.o[m.a], 'b');
    seen.add(m.a);
  }
  assert.equal(seen.size, 4);
  for (const x of buildSession(EMPTY_PROGRESS, 't9', '2026-12-28')) {
    const base = BANK.find((y) => y.id === x.id);
    if (x.k === 'c') assert.equal(x.o[x.a], base.o[base.a]);
  }
});

test('separa las voces y las oraciones del audio', () => {
  assert.deepEqual(toLines('W: Hi. Are you ready?\nM: Yes.'), [
    { who: 'W', text: 'Hi.' },
    { who: 'W', text: 'Are you ready?' },
    { who: 'M', text: 'Yes.' },
  ]);
  assert.equal(transcript('W: Hi.\nM: Yes.'), 'Mujer: Hi.\nHombre: Yes.');
  // La consigna de Speaking 2 dura entre 20 y 60 segundos y cabe en el límite del backend.
  for (const p of SPEAKING_PROMPTS[1]) assert.ok(words(p) >= 50 && p.length <= 1000, p.slice(0, 40));
});

test('reconoce las claves que cumple una respuesta', () => {
  const failed = (...args) => checkResponse(...args).filter((x) => !x.ok).map((x) => x.id);
  const good = `I believe that studying in a group is better because you can explain ideas to other people. For example, last year I was preparing a difficult math exam, and a friend who understood the topic helped me. If I had studied alone, I would have failed. However, some people think that groups are noisy. That can happen, although it is easy to solve when everyone agrees on some rules. In addition, meeting with other students has given me more motivation to study every week. For these reasons, I prefer to study with my classmates.`;
  assert.deepEqual(failed('speaking', 2, good), []);
  assert.deepEqual(failed('writing', 2, good), ['length'], 'menos de 200 palabras es corto para Part 2');
  assert.deepEqual(failed('speaking', 2, 'I like groups. They are good.'), ['length', 'opinion', 'reason', 'example', 'linkers', 'variety', 'closing']);
  assert.ok(!checkResponse('writing', 1, good).some((x) => ['opinion', 'closing'].includes(x.id)));
  assert.ok(checkResponse('speaking', 1, 'That’s why I love it').find((x) => x.id === 'closing').ok, 'acepta apóstrofo tipográfico');
});

test('los consejos salen de lo que más fallas', () => {
  let p = recordSkills(EMPTY_PROGRESS, [{ id: 'infer', ok: false }, { id: 'infer', ok: false }, { ok: false }]);
  assert.deepEqual(weakKeys(p), [], 'con 2 intentos aún no hay evidencia');
  p = recordSkills(p, [{ id: 'infer', ok: true }, ...['a', 'b', 'c'].map(() => ({ id: 'closing', ok: false })), ...['a', 'b', 'c'].map(() => ({ id: 'main', ok: true }))]);
  assert.deepEqual(weakKeys(p).map((x) => x.id), ['closing', 'infer']);
  const ready = { ...p, exams: [{ d: '2026-12-28', scores: {} }], writing: [{ d: '2026-12-28', lv: 4 }], speaking: [{ d: '2026-12-28', lv: 4 }] };
  assert.equal(studyAdvice(ready, '2026-12-28')[0].href, '/keys');
});

test('ordena las secciones por distancia a la meta y omite las no calificadas', () => {
  const exam = { d: '2026-12-28', scores: { grammar: { c: 10, n: 25 }, listening: { c: 14, n: 14 }, w1: 3, w2: null, s1: 0, s2: 3.5 } };
  assert.deepEqual(weakSections(exam), ['s1', 'grammar', 'w1']);
  for (const s of EXAM) assert.ok(SECTION_KEYS[s.key].length >= 3);
  assert.equal(Object.keys(SKILL_KEYS).length, 14);
});

test('las instrucciones para Claude llevan los criterios de cada sección', () => {
  assert.match(chatPrompt({ kind: 'writing', part: 2, prompt: 'x', text: 'y' }), /0\.5 steps[\s\S]*memorized[\s\S]*175-250/);
  assert.match(chatPrompt({ kind: 'speaking', part: 1, prompt: 'x', text: 'y' }), /Relevance to the question/);
});
