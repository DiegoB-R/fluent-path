import type { GradeKind } from '@/src/lib/api';
import type { GradeResult } from '@/src/lib/types';

/**
 * El mismo calificador gratuito de backend/src/providers/rubric.js, para que la app califique
 * sin servidor. Hay una prueba que compara los dos: si cambias uno, cambia el otro.
 */
const LT_URL = 'https://api.languagetool.org/v2/check';

const TARGETS: Record<GradeKind, Record<1 | 2, [number, number]>> = {
  writing: { 1: [50, 100], 2: [175, 250] },
  speaking: { 1: [70, 110], 2: [90, 150] },
};

const CONNECTORS = [
  'however', 'therefore', 'moreover', 'furthermore', 'in addition', 'on the other hand', 'for example',
  'for instance', 'in conclusion', 'to sum up', 'although', 'even though', 'whereas', 'while', 'because',
  'since', 'as a result', 'consequently', 'nevertheless', 'despite', 'in contrast', 'first', 'second',
  'finally', 'overall', 'in my opinion', 'unless', 'thus',
];

const COMPLEX = [
  /\b(which|who|whose|whom)\b/i,
  /\bif\b[^.]*\bwould\b/i,
  /\b(has|have|had) (been|\w+ed|\w+en)\b/i,
  /\b(although|even though|whereas)\b/i,
  /\b(not only|rarely|never have|had i|should you)\b/i,
  /\b(is|are|was|were|be|been) \w+ed\b/i,
];

/** Sin revisar la gramática no hay evidencia para dar B2, así que la nota se queda en B1 como máximo. */
const UNCHECKED_MAX = 3.4;

const words = (text: string): string[] => text.toLowerCase().match(/[a-z']+/g) ?? [];
const clampLevel = (n: number) => Math.round(Math.max(0, Math.min(6, n)) * 10) / 10;

type Metrics = ReturnType<typeof measure>;
type Scored = { kind: GradeKind; part: 1 | 2; metrics: Metrics; errorCount: number };
type LtMatch = { offset: number; length: number; message?: string; context?: { text?: string }; replacements?: { value: string }[] };

/** Mide el texto sin red: útil para pruebas y para cuando LanguageTool no responde. */
export function measure(text: string) {
  const w = words(text);
  const sentences = text.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
  const lower = ` ${text.toLowerCase()} `;
  const connectors = CONNECTORS.filter((c) => lower.includes(` ${c} `) || lower.includes(` ${c},`));
  return {
    words: w.length,
    sentences: sentences.length,
    avgSentence: sentences.length ? w.length / sentences.length : 0,
    diversity: w.length ? new Set(w).size / w.length : 0,
    connectors,
    complex: COMPLEX.filter((r) => r.test(text)).length,
  };
}

/** Calcula el nivel 0 a 6 a partir de las métricas y del número de errores. */
export function scoreText({ kind, part, metrics, errorCount }: Scored): number {
  if (metrics.words === 0) return 0;
  const [min, max] = TARGETS[kind][part];
  const density = (errorCount / Math.max(metrics.words, 1)) * 100;

  let level = 3.2;
  level -= Math.min(2.4, density * 0.45);
  level += Math.min(0.9, metrics.connectors.length * 0.18);
  level += Math.min(0.8, metrics.complex * 0.16);
  if (metrics.diversity > 0.6) level += 0.3;
  else if (metrics.diversity < 0.4 && metrics.words > 40) level -= 0.3;
  if (metrics.avgSentence > 0 && metrics.avgSentence < 7) level -= 0.3;

  if (metrics.words < min * 0.5) level = Math.min(level, 1.8);
  else if (metrics.words < min) level -= 0.6;
  else if (metrics.words > max * 1.3) level -= 0.2;

  return clampLevel(level);
}

export function tipsFor({ kind, part, metrics, errorCount }: Scored): string[] {
  const [min, max] = TARGETS[kind][part];
  const tips: string[] = [];
  if (metrics.words < min) tips.push(`Te faltó extensión: apunta a ${min} a ${max} palabras${kind === 'speaking' ? ' y usa todo el tiempo' : ''}.`);
  else if (kind === 'writing' && part === 2 && metrics.words < 200) tips.push('Cumples el mínimo, pero apunta a 200 a 250 palabras: agrega un ejemplo a tu segunda razón.');
  if (metrics.connectors.length < 3) tips.push('Usa más conectores para unir ideas: however, for example, as a result, in conclusion.');
  if (metrics.complex < 2) tips.push('Agrega estructuras más complejas: una cláusula con which o who, un condicional (if… would) o el present perfect.');
  if (errorCount / Math.max(metrics.words, 1) > 0.05) tips.push('Revisa los verbos antes de terminar: concordancia, tiempos y -ing o infinitivo.');
  if (metrics.diversity < 0.45) tips.push('Varía tu vocabulario: evita repetir las mismas palabras.');
  return tips.slice(0, 3);
}

/** Llama a LanguageTool. Si falla, devuelve null y se califica solo con la rúbrica. */
async function checkGrammar(text: string, fetchImpl: typeof fetch) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetchImpl(LT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `text=${encodeURIComponent(text)}&language=en-US`,
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    return ((data.matches ?? []) as LtMatch[]).map((m) => ({
      offset: m.offset,
      original: text.slice(m.offset, m.offset + m.length) || m.context?.text || '',
      correction: m.replacements?.[0]?.value ?? '(revisa esta parte)',
      why: m.message ?? 'Posible error.',
    }));
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function gradeWithRubric({ kind, part, text }: { kind: GradeKind; part: 1 | 2; text: string }, fetchImpl: typeof fetch = fetch): Promise<GradeResult> {
  const metrics = measure(text);
  const matches = await checkGrammar(text, fetchImpl);
  const errors = (matches ?? []).filter((e) => e.original.trim()).slice(0, 8);
  const errorCount = matches ? matches.length : 0;
  const score = scoreText({ kind, part, metrics, errorCount });
  const level = matches ? score : Math.min(score, UNCHECKED_MAX);
  const parts = [
    `${metrics.words} palabras`,
    matches ? `${errorCount} posibles errores` : null,
    `${metrics.connectors.length} conectores`,
  ].filter(Boolean);
  return {
    level,
    summary: `Calificación aproximada con el corrector gratuito: ${parts.join(', ')}.${matches ? '' : ' No se pudo revisar la gramática en línea, así que la nota es provisional.'}`,
    errors,
    tips: tipsFor({ kind, part, metrics, errorCount }),
    engine: 'rubric',
    provisional: !matches,
  };
}
