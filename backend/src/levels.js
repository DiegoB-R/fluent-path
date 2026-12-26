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
  writing: { 1: [50, 75], 2: [175, 225] },
  speaking: { 1: [70, 110], 2: [90, 150] },
};
