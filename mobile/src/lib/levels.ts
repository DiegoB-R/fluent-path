/** Bandas oficiales de iTEP (escala 0 a 6) convertidas a MCER. */
export function cefr(level: number): string {
  if (level >= 5.5) return 'C2';
  if (level >= 4.5) return 'C1';
  if (level >= 3.5) return 'B2';
  if (level >= 2.5) return 'B1';
  if (level >= 2) return 'A2';
  return 'A1';
}

export const B2_LEVEL = 3.5;

/** Promedio de los últimos intentos, o null si no hay datos. */
export function recentAverage(entries: { lv: number }[], last = 3): number | null {
  if (!entries.length) return null;
  const slice = entries.slice(-last);
  return slice.reduce((sum, e) => sum + e.lv, 0) / slice.length;
}
