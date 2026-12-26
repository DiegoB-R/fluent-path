export type TopicId = 't1' | 't2' | 't3' | 't4' | 't5' | 't6' | 't7' | 't8' | 't9' | 't10' | 't11' | 't12' | 't13';

/** Pregunta de completar la oración: una opción correcta entre cuatro. */
export type CompletionItem = { id: string; t: TopicId; k: 'c'; q: string; o: string[]; a: number; e: string };
/** Pregunta de encontrar el error: la oración viene en 4 partes y una está mal. */
export type ErrorItem = { id: string; t: TopicId; k: 'e'; p: string[]; a: number; e: string };
export type GrammarItem = CompletionItem | ErrorItem;

export const optionsOf = (item: GrammarItem): string[] => (item.k === 'e' ? item.p : item.o);

/** Tipos de pregunta de Reading y Listening en el iTEP. */
export const QUESTION_KINDS = ['main', 'detail', 'connect', 'infer', 'purpose', 'vocab', 'sequence'] as const;
export type QuestionKind = (typeof QUESTION_KINDS)[number];
export type MCQuestion = { k?: QuestionKind; q: string; o: string[]; a: number; e: string };
/** part: en Listening 1 = conversación corta, 2 = conversación larga, 3 = clase. En Reading 1 = 250 palabras, 2 = 450. */
export type Passage = { id: string; mode: 'read' | 'listen'; part: 1 | 2 | 3; title: string; text: string; qs: MCQuestion[] };

/** Claves que la app revisa en tus respuestas de Writing y Speaking. */
export const RESPONSE_KEYS = ['length', 'opinion', 'reason', 'example', 'linkers', 'variety', 'closing'] as const;
export type ResponseKey = (typeof RESPONSE_KEYS)[number];
export type SkillId = QuestionKind | ResponseKey;

export type ReviewCard = { id: string; box: number; due: string };
export type LevelEntry = { d: string; lv: number };
export type PracticeEntry = { d: string; m: 'read' | 'listen'; c: number; n: number };

export type ActivityKind = 'mix' | 'rev' | 'w' | 's' | 'read' | 'listen' | 'phr' | 'err' | 'dict' | 'mock';

export const SKILLS = ['Grammar', 'Listening', 'Reading', 'Writing', 'Speaking'] as const;
export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
/** Niveles de partida que captura cada persona. */
export type Baseline = { d: string; levels: Partial<Record<(typeof SKILLS)[number], (typeof CEFR_LEVELS)[number]>> };

/** Un error propio con la oración donde estaba, para practicarlo. */
export type Mistake = { id: string; before: string; original: string; after: string; correction: string; why: string };

export type Tally = { c: number; n: number };
/** Resultado por sección: aciertos, o nivel 0 a 6 (null = sin calificar). */
export type ExamScores = {
  grammar?: Tally;
  listening?: Tally;
  reading?: Tally;
  w1?: number | null;
  w2?: number | null;
  s1?: number | null;
  s2?: number | null;
};
export type ExamResult = { d: string; scores: ExamScores };

export type Progress = {
  /** Fecha del examen y el día en que empezó el plan. */
  goal: { start: string; exam: string } | null;
  baseline: Baseline | null;
  streak: number;
  last: string;
  days: Record<string, ActivityKind[]>;
  topics: Partial<Record<TopicId, { c: number; n: number }>>;
  review: ReviewCard[];
  generated: GrammarItem[];
  writing: LevelEntry[];
  speaking: LevelEntry[];
  practice: PracticeEntry[];
  /** Repaso de frases clave y de errores propios. */
  cards: ReviewCard[];
  mistakes: Mistake[];
  dictation: { d: string; pct: number }[];
  /** Aciertos por tipo de pregunta y por clave de respuesta: de aquí salen los consejos. */
  skills: Partial<Record<SkillId, Tally>>;
  /** Simulacro en curso: sección que sigue y resultados hasta ahora. */
  exam: { i: number; scores: ExamScores } | null;
  exams: ExamResult[];
};

export type Correction = { original: string; correction: string; why: string; offset?: number };
export type GradeResult = {
  level: number;
  summary: string;
  errors: Correction[];
  tips: string[];
  improved?: string;
  engine: 'claude' | 'chat' | 'rubric';
  /** No se pudo revisar la gramática: la nota es orientativa y no cuenta para el promedio. */
  provisional?: boolean;
};
