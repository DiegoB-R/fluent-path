export type TopicId = 't1' | 't2' | 't3' | 't4' | 't5' | 't6' | 't7' | 't8';

/** Pregunta de completar la oración: una opción correcta entre cuatro. */
export type CompletionItem = { id: string; t: TopicId; k: 'c'; q: string; o: string[]; a: number; e: string };
/** Pregunta de encontrar el error: la oración viene en 4 partes y una está mal. */
export type ErrorItem = { id: string; t: TopicId; k: 'e'; p: string[]; a: number; e: string };
export type GrammarItem = CompletionItem | ErrorItem;

export const optionsOf = (item: GrammarItem): string[] => (item.k === 'e' ? item.p : item.o);

export type MCQuestion = { q: string; o: string[]; a: number; e: string };
export type Passage = { id: string; mode: 'read' | 'listen'; title: string; text: string; qs: MCQuestion[] };

export type ReviewCard = { id: string; box: number; due: string };
export type LevelEntry = { d: string; lv: number };
export type PracticeEntry = { d: string; m: 'read' | 'listen'; c: number; n: number };

export type ActivityKind = 'mix' | 'rev' | 'w' | 's' | 'read' | 'listen';

export const SKILLS = ['Grammar', 'Listening', 'Reading', 'Writing', 'Speaking'] as const;
export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
/** Niveles de partida que captura cada persona. */
export type Baseline = { d: string; levels: Partial<Record<(typeof SKILLS)[number], (typeof CEFR_LEVELS)[number]>> };

export type Progress = {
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
};

export type Correction = { original: string; correction: string; why: string };
export type GradeResult = {
  level: number;
  summary: string;
  errors: Correction[];
  tips: string[];
  improved?: string;
  engine: 'claude' | 'rubric';
  /** No se pudo revisar la gramática: la nota es orientativa y no cuenta para el promedio. */
  provisional?: boolean;
};
