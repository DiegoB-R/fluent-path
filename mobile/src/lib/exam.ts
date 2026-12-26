import { BANK, TOPIC_IDS } from '@/src/data/grammar';
import { registerActivity } from '@/src/lib/activity';
import { B2_LEVEL } from '@/src/lib/levels';
import { shuffle, shuffleOptions } from '@/src/lib/srs';
import type { ExamResult, ExamScores, GrammarItem, Progress } from '@/src/lib/types';

export type ExamStep = keyof ExamScores;

/** Secciones y tiempos del iTEP Academic-Plus. En Speaking: preparación y respuesta. */
export const EXAM: { key: ExamStep; title: string; seconds: number[]; info: string }[] = [
  { key: 'grammar', title: 'Grammar', seconds: [600], info: '25 preguntas en 10 minutos: 13 de completar y 12 de encontrar el error.' },
  { key: 'listening', title: 'Listening', seconds: [1200], info: '14 preguntas en 20 minutos: 4 conversaciones cortas, 1 larga y 1 clase. Cada audio suena una sola vez.' },
  { key: 'reading', title: 'Reading', seconds: [1200], info: '10 preguntas en 20 minutos: un texto de 250 palabras y otro de 450.' },
  { key: 'w1', title: 'Writing Part 1', seconds: [300], info: 'Nota o carta de 50 a 100 palabras en 5 minutos.' },
  { key: 'w2', title: 'Writing Part 2', seconds: [1200], info: 'Ensayo de opinión de 175 a 250 palabras en 20 minutos.' },
  { key: 's1', title: 'Speaking Part 1', seconds: [30, 45], info: 'Escuchas y lees la pregunta. Luego tienes 30 segundos para preparar y 45 para hablar.' },
  { key: 's2', title: 'Speaking Part 2', seconds: [45, 60], info: 'Solo escuchas la consigna, no aparece escrita. Luego tienes 45 segundos para preparar y 60 para hablar.' },
];

export const EXAM_COMPLETE = 13;
export const EXAM_ERRORS = 12;

/** 13 de completar y luego 12 de encontrar el error, repartidas entre todos los temas. */
export function examGrammar(): GrammarItem[] {
  const pick = (k: GrammarItem['k'], count: number) => {
    const pools = shuffle(TOPIC_IDS).map((t) => shuffle(BANK.filter((x) => x.t === t && x.k === k)));
    const out: GrammarItem[] = [];
    for (let round = 0; out.length < count && round < BANK.length; round++) for (const pool of pools) if (pool[round] && out.length < count) out.push(pool[round]);
    return out;
  };
  return [...pick('c', EXAM_COMPLETE).map((x) => (x.k === 'c' ? shuffleOptions(x) : x)), ...pick('e', EXAM_ERRORS)];
}

/** Guarda la sección terminada y avanza. Al terminar la última, archiva el simulacro. */
export function completeStep(p: Progress, step: ExamStep, score: ExamScores[ExamStep], today: string): Progress {
  const run = p.exam;
  // Ignora una sección que ya se guardó (por ejemplo, si el tiempo se acaba justo al tocar el botón).
  if (!run || EXAM[run.i].key !== step) return p;
  const scores = { ...run.scores, [step]: score };
  if (run.i + 1 < EXAM.length) return { ...p, exam: { i: run.i + 1, scores } };
  return registerActivity({ ...p, exam: null, exams: [...p.exams, { d: today, scores }].slice(-20) }, 'mock', today);
}

/** Secciones por debajo de la meta (75% o B2), de la más lejana a la más cercana. */
export function weakSections(exam: ExamResult): ExamStep[] {
  const reached = (s: ExamScores[ExamStep]) => (s == null ? null : typeof s === 'number' ? s / B2_LEVEL : s.n ? s.c / s.n / 0.75 : null);
  return EXAM.map((s) => ({ key: s.key, v: reached(exam.scores[s.key]) }))
    .filter((x): x is { key: ExamStep; v: number } => x.v != null && x.v < 1)
    .sort((a, b) => a.v - b.v)
    .map((x) => x.key);
}
