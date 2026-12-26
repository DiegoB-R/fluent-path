import { EMPTY_PROGRESS } from '@/src/lib/activity';
import { QUESTION_KINDS, RESPONSE_KEYS, type Progress } from '@/src/lib/types';

const APP = 'fluent-path';
export const MAX_BACKUP_CHARS = 2_000_000;

type Check = (x: any) => boolean;
const str: Check = (x) => typeof x === 'string';
const num: Check = (x) => typeof x === 'number' && Number.isFinite(x);
const obj: Check = (x) => typeof x === 'object' && x !== null && !Array.isArray(x);
const day: Check = (x) => str(x) && /^\d{4}-\d{2}-\d{2}$/.test(x);
const list = (item: Check): Check => (x) => Array.isArray(x) && x.every(item);
const four: Check = (x) => list(str)(x) && x.length === 4;
const card: Check = (x) => obj(x) && str(x.id) && Number.isInteger(x.box) && x.box >= 0 && x.box < 5 && day(x.due);
const level: Check = (x) => obj(x) && day(x.d) && num(x.lv);
const tally: Check = (x) => obj(x) && num(x.c) && num(x.n);
const topic: Check = (x) => /^t([1-9]|1[0-3])$/.test(x);
const skill: Check = (x) => ([...QUESTION_KINDS, ...RESPONSE_KEYS] as string[]).includes(x);
const scores: Check = (x) =>
  obj(x) && Object.entries(x).every(([k, v]) => (['grammar', 'listening', 'reading'].includes(k) ? tally(v) : ['w1', 'w2', 's1', 's2'].includes(k) && (v === null || num(v))));

/** Forma válida de cada campo: un archivo dañado no debe poder romper la app al abrirla. */
const CHECKS: Record<keyof Progress, Check> = {
  goal: (x) => x === null || (obj(x) && day(x.start) && day(x.exam) && x.start <= x.exam),
  baseline: (x) => x === null || (obj(x) && day(x.d) && obj(x.levels) && Object.values(x.levels).every(str)),
  streak: (x) => Number.isInteger(x) && x >= 0,
  last: (x) => x === '' || day(x),
  days: (x) => obj(x) && Object.entries(x).every(([k, v]) => day(k) && list(str)(v)),
  topics: (x) => obj(x) && Object.entries(x).every(([k, v]) => topic(k) && tally(v)),
  review: list(card),
  generated: list((x) => obj(x) && str(x.id) && topic(x.t) && num(x.a) && str(x.e) && (x.k === 'c' ? str(x.q) && four(x.o) : x.k === 'e' && four(x.p))),
  writing: list(level),
  speaking: list(level),
  practice: list((x) => tally(x) && day(x.d) && (x.m === 'read' || x.m === 'listen')),
  cards: list(card),
  mistakes: list((x) => obj(x) && [x.id, x.before, x.original, x.after, x.correction, x.why].every(str)),
  dictation: list((x) => obj(x) && day(x.d) && num(x.pct)),
  skills: (x) => obj(x) && Object.entries(x).every(([k, v]) => skill(k) && tally(v)),
  exam: (x) => x === null || (obj(x) && Number.isInteger(x.i) && x.i >= 0 && x.i < 7 && scores(x.scores)),
  exams: list((x) => obj(x) && day(x.d) && scores(x.scores)),
};

export const serializeBackup = (progress: Progress, date: string): string => JSON.stringify({ app: APP, version: 1, date, progress });

/** Lee un respaldo. Los campos que falten (de una versión anterior) quedan vacíos; uno con forma inválida lo rechaza. */
export function parseBackup(text: string): { date: string; progress: Progress } {
  let data: any;
  try {
    if (text.length > MAX_BACKUP_CHARS) throw new Error();
    data = JSON.parse(text);
  } catch {
    throw new Error('El archivo no es un respaldo válido.');
  }
  if (!obj(data) || data.app !== APP || !obj(data.progress)) throw new Error('El archivo no es un respaldo de Fluent Path.');
  if (data.version !== 1) throw new Error('El respaldo es de una versión más nueva. Actualiza la app.');
  const progress: any = { ...EMPTY_PROGRESS };
  for (const key of Object.keys(CHECKS) as (keyof Progress)[]) {
    if (data.progress[key] === undefined) continue;
    if (!CHECKS[key](data.progress[key])) throw new Error('El respaldo está dañado. No se cambió nada.');
    progress[key] = data.progress[key];
  }
  return { date: day(data.date) ? data.date : '', progress };
}
