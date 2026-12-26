import { ACTS } from '@/src/data/acts';
import { TOPICS } from '@/src/data/grammar';
import { SKILL_KEYS } from '@/src/data/keys';
import { addDays } from '@/src/lib/dates';
import { weakKeys } from '@/src/lib/guide';
import { pickCards } from '@/src/lib/recall';
import { weakestTopics } from '@/src/lib/srs';
import { QUESTION_KINDS, RESPONSE_KEYS, type ActivityKind, type Progress, type SkillId, type TopicId } from '@/src/lib/types';

export type Phase = 'base' | 'practice' | 'final' | 'exam';
export type Week = { n: number; total: number; start: string; phase: Phase; topics: TopicId[]; keys: SkillId[]; mock: boolean };
export type Task = { act: ActivityKind; label: string; hint: string; href: string; min: number };
export type Goal = NonNullable<Progress['goal']>;

export const PHASES: Record<Phase, { title: string; text: string }> = {
  base: { title: 'Base', text: 'Gramática nueva cada semana y las partes cortas de cada sección.' },
  practice: { title: 'Práctica', text: 'Ensayos, clases largas y textos de 450 palabras, con el tiempo del examen.' },
  final: { title: 'Cierre', text: 'Un simulacro por semana y repaso de lo que más fallas.' },
  exam: { title: 'Semana del examen', text: 'Solo repaso ligero. Descansa el día anterior.' },
};

/** Orden de estudio: primero lo que más se repite en el iTEP y al final lo más avanzado. */
const TOPIC_ORDER: TopicId[] = ['t4', 't6', 't1', 't9', 't10', 't11', 't12', 't13', 't3', 't2', 't7', 't5', 't8'];

const parse = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const daysBetween = (a: string, b: string): number => Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000);
export const weekday = (key: string): number => parse(key).getDay();
export const mondayOf = (key: string): string => addDays(key, -((weekday(key) + 6) % 7));

/** Todas las semanas, de lunes a domingo, desde que empezaste hasta la del examen. */
export function buildWeeks(goal: Goal): Week[] {
  const first = mondayOf(goal.start);
  const total = Math.max(1, Math.floor(daysBetween(first, goal.exam) / 7) + 1);
  const study = total - 1;
  const closing = Math.min(study, Math.max(1, Math.round(total * 0.2)));
  const learning = study - closing;
  const base = Math.ceil(learning / 2);
  return Array.from({ length: total }, (_, i) => {
    const n = i + 1;
    const phase: Phase = n === total ? 'exam' : n > learning ? 'final' : n > base ? 'practice' : 'base';
    const learn = phase === 'base' || phase === 'practice';
    const from = learn ? Math.floor((i * TOPIC_ORDER.length) / learning) : 0;
    const to = learn ? Math.max(from + 1, Math.floor((n * TOPIC_ORDER.length) / learning)) : 0;
    return {
      n,
      total,
      start: addDays(first, i * 7),
      phase,
      topics: TOPIC_ORDER.slice(from, to),
      keys: learn ? [RESPONSE_KEYS[i % RESPONSE_KEYS.length], QUESTION_KINDS[i % QUESTION_KINDS.length]] : [],
      // Simulacro la primera semana para saber desde dónde partes, luego cada 2, y cada semana en el cierre.
      mock: phase === 'final' || (learn && i % 2 === 0),
    };
  });
}

/** Semana actual, o null si no hay fecha o el examen ya pasó. */
export function currentWeek(p: Progress, today: string): Week | null {
  if (!p.goal || today > p.goal.exam) return null;
  const weeks = buildWeeks(p.goal);
  return weeks[Math.max(0, Math.floor(daysBetween(weeks[0].start, today) / 7))] ?? null;
}

/** Temas y claves de la semana. En el cierre salen de lo que más fallas. */
export function weekFocus(p: Progress, week: Week | null): { topics: TopicId[]; keys: SkillId[] } {
  const weak = weakKeys(p).map((k) => k.id);
  return {
    topics: week?.topics.length ? week.topics : weakestTopics(p).slice(0, 2),
    keys: week?.keys.length ? week.keys : weak.length ? weak.slice(0, 2) : ['length', 'infer'],
  };
}

/** Qué toca un día. Si empiezas a media semana, el primer día incluye la lección que era del lunes. */
export function dayTasks(p: Progress, week: Week | null, day: string): Task[] {
  const tasks = regularTasks(p, week, day);
  const t = week?.topics[0];
  if (!t || day !== p.goal?.start || weekday(day) === 1) return tasks;
  return [lesson(t), ...tasks.filter((x) => x.act !== 'mix')];
}

const task = (act: ActivityKind, extra: Partial<Task> = {}): Task => ({ act, ...ACTS[act], ...extra });
const lesson = (t?: TopicId): Task => (t ? task('mix', { label: `Grammar: ${TOPICS[t]}`, hint: 'Lección corta y sus preguntas', href: `/lesson/${t}` }) : task('mix'));

/** Horario fijo de la semana. Sin fecha de examen usa el mismo horario con las partes cortas. */
function regularTasks(p: Progress, week: Week | null, day: string): Task[] {
  const { topics, keys } = weekFocus(p, week);
  const d = weekday(day);
  const phase = week?.phase ?? 'base';
  // En la base van las partes cortas; después las largas; en el cierre se alternan.
  const late = (even: boolean) => phase === 'practice' || (phase === 'final' && even);
  const key = keys.find((k) => (RESPONSE_KEYS as readonly string[]).includes(k));
  const tip = key ? `Clave de la semana: ${SKILL_KEYS[key].title.toLowerCase()}` : '';
  const write = (even: boolean) =>
    late(even)
      ? task('w', { label: 'Writing Part 2', hint: `Ensayo de 200 a 250 palabras. ${tip}`.trim(), href: '/writing?part=2', min: 25 })
      : task('w', { label: 'Writing Part 1', hint: `Nota de 50 a 100 palabras. ${tip}`.trim(), href: '/writing?part=1', min: 10 });
  const talk = (even: boolean) =>
    late(even)
      ? task('s', { label: 'Speaking Part 2', hint: 'Escucha dos opiniones y da la tuya en 60 segundos', href: '/speaking?part=2' })
      : task('s', { label: 'Speaking Part 1', hint: 'Responde una pregunta en 45 segundos', href: '/speaking?part=1' });
  const listen = (part: 1 | 2 | 3) => task('listen', { label: ['', 'Listening: conversaciones cortas', 'Listening: conversación larga', 'Listening: clase'][part], href: `/practice/listen?part=${part}` });
  const read = (part: 1 | 2) => task('read', { label: `Reading: texto de ${part === 1 ? 250 : 450} palabras`, href: `/practice/read?part=${part}`, min: part === 1 ? 8 : 14 });

  if (phase === 'exam' && p.goal) {
    const left = daysBetween(day, p.goal.exam);
    if (left <= 1) return [];
    return d % 2 ? [task('rev'), task('phr')] : [task('mix'), talk(true)];
  }
  switch (d) {
    case 1:
      return [lesson(topics[0]), task('phr'), write(false)];
    case 2:
      return [listen(late(true) ? 3 : 1), task('dict'), talk(false)];
    case 3:
      return [lesson(topics[1]), read(late(true) ? 2 : 1)];
    case 4:
      return [task('mix'), listen(2), talk(true)];
    case 5:
      return [task('mix'), write(true)];
    case 6:
      return week?.mock ? [task('mock')] : [read(late(false) ? 2 : 1), listen(late(false) ? 3 : 1), task('phr')];
    default:
      return [task('rev'), task('err')];
  }
}

/** Cambia lo que hoy no se puede completar: un repaso vacío por la mezcla y "mis errores" vacío por frases clave. */
export function openTasks(p: Progress, tasks: Task[], day: string, due: number): Task[] {
  const done = p.days[day] ?? [];
  const mistakes = pickCards(p.mistakes.map((m) => m.id), p.cards, day, 1).length;
  return tasks.map((t) => {
    if (done.includes(t.act)) return t;
    if (t.act === 'rev' && !due) return { act: 'mix', ...ACTS.mix };
    if (t.act === 'err' && !mistakes) return { act: 'phr', ...ACTS.phr };
    return t;
  });
}

/** Avance de la semana por habilidad: días en los que ya se hizo y cuántos pide el plan. */
export function weekTargets(p: Progress, week: Week): { act: ActivityKind; done: number; goal: number }[] {
  const days = Array.from({ length: 7 }, (_, i) => addDays(week.start, i)).filter((d) => !p.goal || d >= p.goal.start);
  const planned = days.map((d) => dayTasks(p, week, d).map((t) => t.act));
  return (['mix', 'listen', 'read', 'w', 's', 'phr', 'dict', 'rev', 'err', 'mock'] as ActivityKind[])
    .map((act) => ({ act, goal: planned.filter((x) => x.includes(act)).length, done: days.filter((d) => p.days[d]?.includes(act)).length }))
    .filter((x) => x.goal > 0);
}

/** Lee DD/MM/AAAA. Devuelve null si no es una fecha real, ya pasó o falta más de un año. */
export function parseExamDate(text: string, today: string): string | null {
  const m = text.trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (!m) return null;
  const key = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return addDays(key, 0) === key && key > today && daysBetween(today, key) <= 366 ? key : null;
}

export const showDate = (key: string): string => key.split('-').reverse().join('/');
