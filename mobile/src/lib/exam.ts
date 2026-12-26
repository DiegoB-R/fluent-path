import { BANK } from '@/src/data/grammar';
import { registerActivity } from '@/src/lib/activity';
import { shuffle } from '@/src/lib/srs';
import type { ExamScores, GrammarItem, Progress, TopicId } from '@/src/lib/types';

export type ExamStep = keyof ExamScores;

/** Secciones y tiempos del iTEP Academic-Plus. En Speaking: preparación y respuesta. */
export const EXAM: { key: ExamStep; title: string; seconds: number[]; info: string }[] = [
  { key: 'grammar', title: 'Grammar', seconds: [600], info: '25 preguntas en 10 minutos.' },
  { key: 'listening', title: 'Listening', seconds: [1200], info: 'Dos audios en 20 minutos. Cada uno suena una sola vez.' },
  { key: 'reading', title: 'Reading', seconds: [1200], info: 'Dos textos en 20 minutos.' },
  { key: 'w1', title: 'Writing Part 1', seconds: [300], info: 'Nota de 50 a 75 palabras en 5 minutos.' },
  { key: 'w2', title: 'Writing Part 2', seconds: [1200], info: 'Ensayo de 175 a 225 palabras en 20 minutos.' },
  { key: 's1', title: 'Speaking Part 1', seconds: [30, 45], info: '30 segundos para preparar y 45 para hablar.' },
  { key: 's2', title: 'Speaking Part 2', seconds: [45, 60], info: '45 segundos para preparar y 60 para hablar.' },
];

export const EXAM_GRAMMAR_COUNT = 25;

/** 25 preguntas repartidas entre los 8 temas, primero las de completar y luego las de encontrar el error. */
export function examGrammar(): GrammarItem[] {
  const topics = shuffle(['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8'] as TopicId[]);
  const pools = topics.map((t) => {
    const c = shuffle(BANK.filter((x) => x.t === t && x.k === 'c'));
    const e = shuffle(BANK.filter((x) => x.t === t && x.k === 'e'));
    return [c[0], e[0], c[1], e[1]].filter(Boolean);
  });
  const picked: GrammarItem[] = [];
  for (let round = 0; picked.length < EXAM_GRAMMAR_COUNT && round < 4; round++) for (const pool of pools) if (pool[round] && picked.length < EXAM_GRAMMAR_COUNT) picked.push(pool[round]);
  return [...picked.filter((x) => x.k === 'c'), ...picked.filter((x) => x.k === 'e')];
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
