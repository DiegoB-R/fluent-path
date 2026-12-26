import assert from 'node:assert/strict';
import { test } from 'node:test';

import { EMPTY_PROGRESS, recordGrade, replaceGrade } from '../src/lib/activity.ts';
import { chatPrompt, parseChatReply, taskId } from '../src/lib/claudeChat.ts';
import { studyAdvice } from '../src/lib/guide.ts';

const today = '2026-12-28';
const task = { kind: 'writing', part: 1, prompt: 'Write a note.', text: 'He go home.' };
const reply = (extra = {}) => '```json\n' + JSON.stringify({ id: taskId(task), level: 3.2, summary: 'Vas bien.', errors: [{ original: 'go', correction: 'goes', why: 'x' }], tips: ['a'], improved: 'He goes home.', ...extra }) + '\n```';

test('lee la respuesta del chat aunque traiga texto alrededor o comillas tipográficas', () => {
  const r = parseChatReply(`Claro, aquí está:\n${reply()}\n¡Suerte!`, task);
  assert.deepEqual([r.level, r.engine, r.errors.length, r.improved], [3.2, 'chat', 1, 'He goes home.']);
  assert.equal(parseChatReply(reply().replace(/"/g, (_, i) => (i % 2 ? '“' : '”')), task).level, 3.2);
});

test('rechaza instrucciones, resultados de otro texto y niveles inválidos', () => {
  assert.throws(() => parseChatReply(chatPrompt(task), task), /instrucciones/);
  assert.throws(() => parseChatReply(reply(), { ...task, text: 'Otro texto.' }), /otro texto/);
  for (const level of [9, -1, null, 'B2', undefined, '']) assert.throws(() => parseChatReply(reply({ level }), task), /calificación/);
  for (const bad of ['hola', '', '{}', '{"level":']) assert.throws(() => parseChatReply(bad, task), /calificación/);
});

test('tolera campos faltantes o con otra forma', () => {
  const r = parseChatReply(reply({ errors: [null, { original: 'go' }, 'x'], tips: 'nada', improved: null }), task);
  assert.deepEqual([r.errors, r.tips, r.improved], [[], [], undefined]);
});

test('la nota de Claude reemplaza la del corrector sin sumar otro intento', () => {
  const g = (level) => ({ level, summary: '', errors: [], tips: [], engine: 'rubric' });
  let p = recordGrade(recordGrade(EMPTY_PROGRESS, 'writing', g(4), today), 'writing', g(3), today);
  p = replaceGrade(p, 'writing', { d: today, lv: 4 }, 2.5);
  assert.deepEqual(p.writing.map((e) => e.lv), [2.5, 3]);
  assert.equal(replaceGrade(p, 'writing', { d: today, lv: 5.9 }, 1), p);
});

test('la guía empieza por el simulacro y luego sigue los resultados', () => {
  assert.equal(studyAdvice(EMPTY_PROGRESS, today)[0].href, '/mock');
  const p = {
    ...EMPTY_PROGRESS,
    exams: [{ d: '2026-12-20', scores: {} }],
    mistakes: [{ id: 'm:1', before: '', original: 'go', after: '', correction: 'goes', why: '' }],
    writing: [{ d: today, lv: 3.8 }],
    speaking: [{ d: today, lv: 2.2 }],
    topics: Object.fromEntries(['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8'].map((t) => [t, { c: t === 't5' ? 2 : 9, n: 10 }])),
  };
  assert.deepEqual(studyAdvice(p, today).map((a) => a.href), ['/recall?deck=err', '/speaking', '/lesson/t5']);
  assert.ok(studyAdvice(p, '2027-01-03').some((a) => a.href === '/mock'), 'a las 2 semanas toca repetir');
});

test('la guía no inventa pendientes cuando todo va bien', () => {
  const p = {
    ...EMPTY_PROGRESS,
    exams: [{ d: today, scores: {} }],
    writing: [{ d: today, lv: 4 }],
    speaking: [{ d: today, lv: 4 }],
    practice: [{ d: today, m: 'read', c: 4, n: 4 }, { d: today, m: 'listen', c: 4, n: 4 }],
    topics: Object.fromEntries(['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8'].map((t) => [t, { c: 9, n: 10 }])),
  };
  assert.deepEqual(studyAdvice(p, today), []);
});
