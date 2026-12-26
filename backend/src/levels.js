/** Bandas oficiales de iTEP (escala 0 a 6) convertidas a MCER. */
export function cefr(level) {
  if (level >= 5.5) return 'C2';
  if (level >= 4.5) return 'C1';
  if (level >= 3.5) return 'B2';
  if (level >= 2.5) return 'B1';
  if (level >= 2) return 'A2';
  return 'A1';
}

export const clampLevel = (n) => Math.round(Math.max(0, Math.min(6, Number(n) || 0)) * 10) / 10;

/** Rango de palabras de cada tarea, igual que en el iTEP Academic-Plus. */
export const WORD_TARGETS = {
  writing: { 1: [50, 100], 2: [175, 250] },
  speaking: { 1: [70, 110], 2: [90, 150] },
};

/** Criterios propios basados en lo que evalúa el iTEP. Mantener igual que en mobile/src/lib/claudeChat.ts. */
export const CRITERIA = {
  writing:
    'What separates the levels: 6 = varied, almost error-free sentences, precise vocabulary and clear organization. 5 = small errors that never affect meaning, varied structures, good connectors. 4 = the message is clear despite regular mistakes, mostly simple sentences, basic connectors. 3 = answers the question but with frequent errors, limited vocabulary, gaps in the logic and little depth. 2 = errors even in simple sentences, hard to follow, often too short. 1 = very little correct English. 0 = no real answer, or a memorized text that is off topic. Check that every part of the question is answered.',
  speaking:
    'Relevance to the question comes first: a fluent answer to a different question scores low. Then consider reasons, details and examples, use of the available time, varied vocabulary and structures, natural transitions and a clear ending. Grammar matters when it affects clarity. The opinion itself is never right or wrong, and quick self-corrections are not errors. It is a transcript: do not rate pronunciation or punish obvious transcription errors.',
};
