import type { GradeKind } from '@/src/lib/api';
import { wordCount } from '@/src/lib/dates';
import type { ResponseKey } from '@/src/lib/types';

/** Palabras a las que conviene apuntar. En Writing Part 2 el mínimo es 175, pero menos de 200 suele leerse como respuesta corta. */
export const AIM: Record<GradeKind, Record<1 | 2, [number, number]>> = {
  writing: { 1: [50, 100], 2: [200, 250] },
  speaking: { 1: [70, 110], 2: [90, 150] },
};

const OPINION = /\b(i (strongly |really |firmly )?(think|believe|agree|disagree|prefer|would (choose|say|prefer|recommend))|in my (opinion|view)|from my point of view)\b/;
const REASON = /\b(because|since|due to|that is why|that's why|so that|the (main )?reason|one reason|first of all|firstly)\b/;
const EXAMPLE = /\b(for example|for instance|such as|in my case|in my experience|one time|once|last (year|month|week|summer)|when i (was|started|had|went))\b/;
const CLOSING = /\b(in conclusion|to conclude|to sum up|in short|in summary|overall|for (these|this|all these) reasons?|that is why|that's why|all in all)\b/;
const LINKERS = ['however', 'therefore', 'moreover', 'in addition', 'also', 'on the other hand', 'for example', 'for instance', 'as a result', 'although', 'even though', 'while', 'because', 'first', 'second', 'finally', 'besides', 'in contrast', 'in conclusion', 'after that', 'then'];
const VARIETY = [/\b(who|which|whose|where)\b/, /\bif\b/, /\b(although|even though|whereas|unless)\b/, /\b(have|has|had) (\w+ )?(been|\w+ed|\w+en)\b/, /\b(is|are|was|were|be|been) \w+(ed|en)\b/, /\b(would|could|might|should)\b/];

export type KeyCheck = { id: ResponseKey; ok: boolean };

/** Revisa en el dispositivo si tu respuesta cumple las claves de cada tarea. Son señales, no una calificación. */
export function checkResponse(kind: GradeKind, part: 1 | 2, text: string): KeyCheck[] {
  const t = text.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
  const has = (phrase: string) => new RegExp(`\\b${phrase}\\b`).test(t);
  const linkers = LINKERS.filter(has).length;
  const variety = VARIETY.filter((r) => r.test(t)).length;
  const ending = t.split(' ').slice(-40).join(' ');
  const checks: KeyCheck[] = [{ id: 'length', ok: wordCount(text) >= AIM[kind][part][0] }];
  if (part === 2) checks.push({ id: 'opinion', ok: OPINION.test(t) });
  checks.push({ id: 'reason', ok: REASON.test(t) });
  // Una nota corta de Writing Part 1 no siempre necesita un ejemplo ni un cierre formal.
  if (kind === 'speaking' || part === 2) checks.push({ id: 'example', ok: EXAMPLE.test(t) });
  checks.push({ id: 'linkers', ok: linkers >= (part === 2 ? 3 : 2) }, { id: 'variety', ok: variety >= (part === 2 ? 3 : 2) });
  if (kind === 'speaking' || part === 2) checks.push({ id: 'closing', ok: CLOSING.test(ending) });
  return checks;
}
