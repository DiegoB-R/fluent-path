import { addDays, dayKey } from '@/src/lib/dates';
import type { ActivityKind, GradeResult, LevelEntry, Progress } from '@/src/lib/types';

export const EMPTY_PROGRESS: Progress = {
  baseline: null,
  streak: 0,
  last: '',
  days: {},
  topics: {},
  review: [],
  generated: [],
  writing: [],
  speaking: [],
  practice: [],
  cards: [],
  mistakes: [],
  dictation: [],
  skills: {},
  exam: null,
  exams: [],
};

/** Suma un día a la racha si la actividad es de hoy y la última fue ayer. */
export function registerActivity(p: Progress, kind: ActivityKind, today = dayKey()): Progress {
  let { streak, last } = p;
  if (last !== today) {
    streak = last === addDays(today, -1) ? streak + 1 : 1;
    last = today;
  }
  const days = { ...p.days, [today]: [...(p.days[today] ?? []), kind].slice(-10) };
  const keys = Object.keys(days).sort();
  while (keys.length > 40) delete days[keys.shift() as string];
  return { ...p, streak, last, days };
}

/** Racha visible: si no estudiaste hoy ni ayer, ya se cortó. */
export function liveStreak(p: Progress, today = dayKey()): number {
  return p.last === today || p.last === addDays(today, -1) ? p.streak : 0;
}

/** Guarda un intento de Writing o Speaking. Una nota provisional cuenta como actividad, pero no entra al promedio. */
export function recordGrade(p: Progress, kind: 'writing' | 'speaking', result: GradeResult, today = dayKey()): Progress {
  const next = result.provisional ? p : { ...p, [kind]: [...p[kind], { d: today, lv: result.level }].slice(-30) };
  return registerActivity(next, kind === 'writing' ? 'w' : 's', today);
}

/** Cambia una nota ya guardada por una mejor del mismo texto, sin contar otro intento. */
export function replaceGrade(p: Progress, kind: 'writing' | 'speaking', old: LevelEntry, level: number): Progress {
  const i = p[kind].findLastIndex((e) => e.d === old.d && e.lv === old.lv);
  return i < 0 ? p : { ...p, [kind]: p[kind].map((e, j) => (j === i ? { ...e, lv: level } : e)) };
}

/** Si toca repaso y no hay nada pendiente, lo cambia por la mezcla para que el día se pueda completar. */
export function planActivities(acts: ActivityKind[], done: ActivityKind[], due: number): ActivityKind[] {
  return acts.map((k) => (k === 'rev' && due === 0 && !done.includes('rev') ? 'mix' : k));
}
