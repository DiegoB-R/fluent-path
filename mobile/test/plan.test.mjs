import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as server from '../../backend/src/providers/rubric.js';
import { TOPIC_IDS } from '../src/data/grammar.ts';
import { EMPTY_PROGRESS } from '../src/lib/activity.ts';
import { addDays } from '../src/lib/dates.ts';
import { buildWeeks, currentWeek, dayTasks, openTasks, parseExamDate, weekday, weekTargets } from '../src/lib/plan.ts';
import * as phone from '../src/lib/rubric.ts';

const today = '2026-12-25';
const goal = { start: today, exam: '2027-04-01' };
const p = { ...EMPTY_PROGRESS, goal };

test('el plan a abril cubre los 13 temas, tres etapas y simulacros periódicos', () => {
  const weeks = buildWeeks(goal);
  assert.equal(weeks.length, 15);
  assert.equal(weekday(weeks[0].start), 1);
  assert.deepEqual(new Set(weeks.flatMap((w) => w.topics)), new Set(TOPIC_IDS));
  assert.deepEqual([...new Set(weeks.map((w) => w.phase))], ['base', 'practice', 'final', 'exam']);
  assert.ok(weeks[0].mock && !weeks.at(-1).mock);
  assert.ok(weeks.filter((w) => w.phase === 'final').every((w) => w.mock));
});

test('cualquier fecha da un plan válido que incluye el día del examen', () => {
  for (let n = 1; n <= 366; n++) {
    const g = { start: today, exam: addDays(today, n) };
    const weeks = buildWeeks(g);
    const last = weeks.at(-1);
    assert.ok(last.start <= g.exam && g.exam <= addDays(last.start, 6), `día ${n}`);
    assert.ok(weeks.every((w) => w.phase === 'final' || w.phase === 'exam' || w.topics.length), `día ${n}`);
    if (n > 60) assert.equal(new Set(weeks.flatMap((w) => w.topics)).size, 13, `día ${n}`);
    const q = { ...EMPTY_PROGRESS, goal: g };
    assert.equal(currentWeek(q, g.exam).n, weeks.length);
    assert.deepEqual(dayTasks(q, last, g.exam), []);
    assert.equal(currentWeek(q, addDays(g.exam, 1)), null);
  }
});

test('cada semana de estudio toca todas las secciones sin repetir actividad en un día', () => {
  for (const w of buildWeeks(goal).slice(1, -1)) {
    const goals = Object.fromEntries(weekTargets(p, w).map((x) => [x.act, x.goal]));
    assert.ok(goals.mix >= 4 && goals.w >= 2 && goals.s >= 2 && goals.listen >= 2 && goals.read >= 1, `semana ${w.n}`);
    for (let i = 0; i < 7; i++) {
      const tasks = dayTasks(p, w, addDays(w.start, i));
      assert.equal(new Set(tasks.map((t) => t.act)).size, tasks.length);
      if (!tasks.some((t) => t.act === 'mock')) assert.ok(tasks.reduce((n, t) => n + t.min, 0) <= 45, `semana ${w.n} día ${i}`);
    }
  }
  assert.equal(dayTasks(EMPTY_PROGRESS, null, today).length, 2, 'sin fecha también hay plan diario');
});

test('empezar a media semana no pierde la primera lección', () => {
  const w = buildWeeks(goal)[0];
  const first = dayTasks(p, w, today);
  assert.deepEqual(first.map((t) => t.href), ['/lesson/t4', '/writing?part=1']);
  assert.equal(weekTargets(p, w).find((x) => x.act === 'mock').goal, 1);
  assert.equal(weekTargets(p, w).find((x) => x.act === 'listen'), undefined, 'los días anteriores no cuentan');
  const monday = { ...EMPTY_PROGRESS, goal: { start: '2026-12-28', exam: goal.exam } };
  assert.equal(dayTasks(monday, buildWeeks(monday.goal)[0], '2026-12-28').length, 3);
});

test('lo que no tiene pendientes se cambia por algo que sí se puede completar', () => {
  const sunday = '2026-12-27';
  const tasks = dayTasks(p, currentWeek(p, sunday), sunday);
  assert.deepEqual(tasks.map((t) => t.act), ['rev', 'err']);
  assert.deepEqual(openTasks(p, tasks, sunday, 0).map((t) => t.act), ['mix', 'phr']);
  assert.deepEqual(openTasks({ ...p, days: { [sunday]: ['rev', 'err'] } }, tasks, sunday, 0).map((t) => t.act), ['rev', 'err']);
  assert.equal(openTasks(p, tasks, sunday, 3)[0].act, 'rev');
});

test('solo acepta fechas reales y futuras', () => {
  assert.equal(parseExamDate('5/4/2027', today), '2027-04-05');
  for (const bad of ['31/02/2027', '25/12/2026', '01/04/2030', '2027-04-05', 'abril', '']) assert.equal(parseExamDate(bad, today), null, bad);
});

test('el teléfono califica igual que el servidor', async () => {
  const text = 'I believe that she have a good idea because it is useful. However, if I had time, I would explain more. In conclusion, I agree.';
  const online = async () => ({ ok: true, json: async () => ({ matches: [{ offset: 19, length: 4, message: 'x', replacements: [{ value: 'has' }] }] }) });
  const offline = async () => { throw new Error('sin red'); };
  for (const fetch of [online, offline])
    for (const kind of ['writing', 'speaking'])
      for (const part of [1, 2])
        for (const t of [text, `${text} `.repeat(5), `${text} `.repeat(12)])
          assert.deepEqual(await phone.gradeWithRubric({ kind, part, text: t }, fetch), await server.gradeWithRubric({ kind, part, text: t }, { fetch }));
});
