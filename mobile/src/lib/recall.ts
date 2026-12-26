import { addDays } from '@/src/lib/dates';
import type { Correction, Mistake, Progress, ReviewCard } from '@/src/lib/types';

/** Días de espera de cada caja al practicar escribiendo. La última se repite para no olvidar. */
export const RECALL_INTERVALS = [1, 3, 7, 14, 30];
const MAX_MISTAKES = 60;

/** Compara respuestas sin importar mayúsculas, puntuación ni tipo de apóstrofo. */
export const normalize = (s: string): string =>
  s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();

export const isAccepted = (typed: string, answers: string[]): boolean => {
  const t = normalize(typed);
  return t !== '' && answers.some((a) => normalize(a) === t);
};

/** Un error vuelve a la caja 0 y un acierto sube una caja. Una tarjeta nueva acertada empieza en la caja 1. */
export function scheduleCard(cards: ReviewCard[], id: string, ok: boolean, today: string): ReviewCard[] {
  const current = cards.find((c) => c.id === id);
  const box = ok ? Math.min((current?.box ?? 0) + 1, RECALL_INTERVALS.length - 1) : 0;
  return [...cards.filter((c) => c.id !== id), { id, box, due: addDays(today, RECALL_INTERVALS[box]) }];
}

/** Tarjetas de hoy: primero las vencidas y luego nuevas. Con `fill` completa con las menos dominadas. */
export function pickCards(ids: string[], cards: ReviewCard[], today: string, max: number, fill = false): string[] {
  const byId = new Map(cards.map((c) => [c.id, c]));
  const seen = ids.filter((id) => byId.has(id)).sort((a, b) => byId.get(a)!.box - byId.get(b)!.box);
  const due = seen.filter((id) => byId.get(id)!.due <= today);
  const fresh = ids.filter((id) => !byId.has(id));
  const rest = fill ? seen.filter((id) => !due.includes(id)) : [];
  return [...due, ...fresh, ...rest].slice(0, max);
}

/** Palabras iguales al inicio y al final de ambos textos ("She have" y "She has" comparten "She "). */
function sharedEdges(a: string, b: string): [number, number] {
  const x = a.split(/(?<=\s)/);
  const y = b.split(/(?<=\s)/);
  let start = 0;
  while (start < Math.min(x.length, y.length) - 1 && x[start] === y[start]) start++;
  let end = 0;
  while (end < Math.min(x.length, y.length) - start - 1 && x[x.length - 1 - end] === y[y.length - 1 - end]) end++;
  const size = (words: string[]) => words.join('').length;
  return [size(x.slice(0, start)), end ? size(x.slice(-end)) : 0];
}

/** Convierte las correcciones de un texto en ejercicios, con la oración donde estaba cada error. */
export function toMistakes(text: string, errors: Correction[]): Mistake[] {
  const out: Mistake[] = [];
  for (const e of errors) {
    let original = e.original.trim();
    let correction = e.correction.trim();
    // Sin una corrección concreta, o si solo cambian mayúsculas o puntuación, no hay nada que practicar.
    if (!original || !correction || correction.startsWith('(') || normalize(original) === normalize(correction)) continue;
    const first = text.indexOf(original);
    const unique = first >= 0 && text.indexOf(original, first + 1) < 0;
    const at = e.offset != null && text.startsWith(original, e.offset) ? e.offset : unique ? first : -1;
    let before = '';
    let after = '';
    if (at >= 0) {
      const end = at + original.length;
      before = text.slice(0, at).split(/[.!?\n]/).pop()!.trimStart();
      after = text.slice(end).match(/^[^.!?\n]*[.!?]?/)![0].trimEnd();
    }
    if (at >= 0) {
      // Deja solo lo que cambia: el ejercicio es más preciso y dos correctores no duplican el mismo error.
      const [head, tail] = sharedEdges(original, correction);
      before += original.slice(0, head);
      after = original.slice(original.length - tail) + after;
      original = original.slice(0, original.length - tail).slice(head).trimEnd();
      const gap = correction.slice(0, correction.length - tail).slice(head);
      if (gap !== gap.trimEnd()) after = ` ${after}`;
      correction = gap.trimEnd();
    }
    out.push({ id: `m:${normalize(`${before} ${original} ${after}`)}>${normalize(correction)}`, before, original, after, correction, why: e.why });
  }
  return out;
}

export function addMistakes(p: Progress, fresh: Mistake[]): Progress {
  const known = new Set(p.mistakes.map((m) => m.id));
  const added = fresh.filter((m) => !known.has(m.id) && known.add(m.id));
  if (!added.length) return p;
  const mistakes = [...p.mistakes, ...added].slice(-MAX_MISTAKES);
  const keep = new Set(mistakes.map((m) => m.id));
  return { ...p, mistakes, cards: p.cards.filter((c) => !c.id.startsWith('m:') || keep.has(c.id)) };
}

export type WordCheck = { word: string; ok: boolean };

/** Alinea lo escrito con la oración original (subsecuencia común más larga) y marca las palabras que faltaron. */
export function compareWords(expected: string, typed: string): { words: WordCheck[]; pct: number } {
  const shown = expected.split(/\s+/).filter((w) => normalize(w));
  const a = shown.map(normalize);
  const b = normalize(typed).split(' ').filter(Boolean);
  const len = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) len[i][j] = a[i] === b[j] ? len[i + 1][j + 1] + 1 : Math.max(len[i + 1][j], len[i][j + 1]);
  const ok = new Array<boolean>(a.length).fill(false);
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) {
      ok[i] = true;
      i++;
      j++;
    } else if (len[i + 1][j] >= len[i][j + 1]) i++;
    else j++;
  }
  return { words: shown.map((word, i) => ({ word, ok: ok[i] })), pct: len[0][0] / Math.max(a.length, b.length, 1) };
}
