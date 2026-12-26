import assert from 'node:assert/strict';
import { test } from 'node:test';

import { EMPTY_PROGRESS, liveStreak, planActivities, recordGrade, registerActivity } from '../src/lib/activity.ts';
import { BANK } from '../src/data/grammar.ts';
import { addDays } from '../src/lib/dates.ts';
import { buildSession, dueItems, scheduleReview } from '../src/lib/srs.ts';

const today = '2026-12-27';
const grade = (extra = {}) => ({ level: 3, summary: '', errors: [], tips: [], engine: 'rubric', ...extra });

test('la racha sube en días seguidos, no se duplica el mismo día y se reinicia tras un hueco', () => {
  let p = registerActivity(EMPTY_PROGRESS, 'mix', '2026-12-31');
  p = registerActivity(p, 'w', '2026-12-31');
  assert.equal(p.streak, 1);
  p = registerActivity(p, 'mix', '2027-01-01');
  assert.equal(p.streak, 2);
  assert.equal(liveStreak(p, '2027-01-02'), 2);
  assert.equal(liveStreak(p, '2027-01-03'), 0);
  assert.equal(registerActivity(p, 'mix', '2027-01-03').streak, 1);
});

test('sin repasos pendientes, el plan cambia el repaso por la mezcla', () => {
  assert.deepEqual(planActivities(['rev'], [], 0), ['mix']);
  assert.deepEqual(planActivities(['rev'], [], 4), ['rev']);
  assert.deepEqual(planActivities(['rev'], ['rev'], 0), ['rev'], 'un repaso ya hecho se sigue viendo como hecho');
  assert.deepEqual(planActivities(['mix', 'w'], [], 0), ['mix', 'w']);
});

test('una nota normal entra al promedio y una provisional solo cuenta como actividad', () => {
  const normal = recordGrade(EMPTY_PROGRESS, 'writing', grade(), today);
  assert.deepEqual(normal.writing, [{ d: today, lv: 3 }]);
  assert.deepEqual(normal.days[today], ['w']);

  const provisional = recordGrade(EMPTY_PROGRESS, 'speaking', grade({ provisional: true }), today);
  assert.deepEqual(provisional.speaking, []);
  assert.deepEqual(provisional.days[today], ['s']);
  assert.equal(provisional.streak, 1);
});

test('el repaso espacia los aciertos a 1, 3, 7 y 14 días y un error vuelve al inicio', () => {
  let r = scheduleReview([], 'x', false, today);
  assert.deepEqual(r, [{ id: 'x', box: 0, due: addDays(today, 1) }]);
  for (const days of [3, 7, 14]) {
    r = scheduleReview(r, 'x', true, today);
    assert.equal(r[0].due, addDays(today, days));
  }
  assert.equal(scheduleReview(r, 'x', false, today)[0].box, 0);
  assert.deepEqual(scheduleReview(r, 'x', true, today), []);
});

test('los pendientes omiten preguntas que ya no existen y las que aún no tocan', () => {
  const review = [
    { id: BANK[0].id, box: 0, due: today },
    { id: 'generada-borrada', box: 0, due: today },
    { id: BANK[1].id, box: 0, due: addDays(today, 1) },
  ];
  const p = { ...EMPTY_PROGRESS, review };
  assert.deepEqual(dueItems(p, today), [BANK[0]]);
  assert.deepEqual(buildSession(p, 'rev', today), [BANK[0]]);
});

test('la mezcla trae 10 preguntas sin repetir', () => {
  const ids = buildSession(EMPTY_PROGRESS, 'mix', today).map((x) => x.id);
  assert.equal(ids.length, 10);
  assert.equal(new Set(ids).size, 10);
});

test('una instalación nueva empieza sin niveles ni resultados de nadie', () => {
  assert.equal(EMPTY_PROGRESS.baseline, null);
  assert.deepEqual([EMPTY_PROGRESS.writing, EMPTY_PROGRESS.speaking, EMPTY_PROGRESS.practice], [[], [], []]);
});
