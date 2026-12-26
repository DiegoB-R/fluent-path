import { BANK, TOPIC_IDS } from '@/src/data/grammar';
import { addDays } from '@/src/lib/dates';
import type { GrammarItem, Progress, ReviewCard, TopicId } from '@/src/lib/types';

/** Días de espera de cada caja del repaso espaciado. Al pasar la última caja, la pregunta sale del repaso. */
export const INTERVALS = [1, 3, 7, 14];
const MAX_REVIEW = 80;

export function accuracy(p: Progress, t: TopicId): number | null {
  const x = p.topics[t];
  return x && x.n ? x.c / x.n : null;
}

/** Actualiza el repaso después de contestar: un error vuelve a la caja 0, un acierto sube de caja. */
export function scheduleReview(review: ReviewCard[], id: string, correct: boolean, today: string): ReviewCard[] {
  const current = review.find((r) => r.id === id);
  if (!correct) {
    const reset = { id, box: 0, due: addDays(today, INTERVALS[0]) };
    const rest = review.filter((r) => r.id !== id);
    return [...rest, reset].slice(-MAX_REVIEW);
  }
  if (!current) return review;
  const box = current.box + 1;
  if (box >= INTERVALS.length) return review.filter((r) => r.id !== id);
  return review.map((r) => (r.id === id ? { id, box, due: addDays(today, INTERVALS[box]) } : r));
}

/** Guarda una respuesta de gramática: aciertos del tema y repaso. */
export function recordAnswer(p: Progress, item: GrammarItem, ok: boolean, today: string): Progress {
  const t = p.topics[item.t] ?? { c: 0, n: 0 };
  return {
    ...p,
    topics: { ...p.topics, [item.t]: { c: t.c + (ok ? 1 : 0), n: t.n + 1 } },
    review: scheduleReview(p.review, item.id, ok, today),
  };
}

export const dueCards = (p: Progress, today: string) => p.review.filter((r) => r.due <= today);

export const allItems = (p: Progress): GrammarItem[] => [...BANK, ...p.generated];

/** Preguntas pendientes de hoy. Omite las tarjetas cuya pregunta generada ya no está guardada. */
export function dueItems(p: Progress, today: string): GrammarItem[] {
  const items = allItems(p);
  return dueCards(p, today)
    .map((r) => items.find((x) => x.id === r.id))
    .filter((x): x is GrammarItem => Boolean(x));
}

/** Temas ordenados del más débil al más fuerte. Los que no se han practicado cuentan como 30%. */
export function weakestTopics(p: Progress): TopicId[] {
  return [...TOPIC_IDS].sort((a, b) => (accuracy(p, a) ?? 0.3) - (accuracy(p, b) ?? 0.3));
}

export const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Mezcla las opciones para que nunca aprendas la posición en vez de la respuesta. */
export function shuffleOptions<T extends { o: string[]; a: number }>(q: T): T {
  const order = shuffle(q.o.map((_, i) => i));
  return { ...q, o: order.map((i) => q.o[i]), a: order.indexOf(q.a) };
}

const shuffled = (items: GrammarItem[]) => items.map((x) => (x.k === 'c' ? shuffleOptions(x) : x));

/** Arma una sesión: 'mix' (temas débiles + repasos), 'rev' (solo repasos) o un tema concreto. */
export const buildSession = (p: Progress, mode: string, today: string): GrammarItem[] => shuffled(pickSession(p, mode, today));

function pickSession(p: Progress, mode: string, today: string): GrammarItem[] {
  const due = dueItems(p, today);
  if (mode === 'rev') return due.slice(0, 10);
  if (mode === 'mix') {
    const picked: GrammarItem[] = due.slice(0, 3);
    weakestTopics(p).forEach((t, i) => {
      const n = i < 3 ? 3 : 1;
      shuffle(BANK.filter((x) => x.t === t && !picked.includes(x)))
        .slice(0, n)
        .forEach((x) => picked.push(x));
    });
    return shuffle(picked.slice(0, 10));
  }
  return shuffle(BANK.filter((x) => x.t === mode));
}
