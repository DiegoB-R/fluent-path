import { PASSAGES } from '@/src/data/passages';
import { generatePassage } from '@/src/lib/api';
import { shuffleOptions } from '@/src/lib/srs';
import type { Passage, Progress, SkillId } from '@/src/lib/types';

type Mode = Passage['mode'];
type Part = Passage['part'];

/** Partes de cada sección, como en el iTEP Academic: Listening tiene 14 preguntas y Reading 10. */
export const PARTS: Record<Mode, { part: Part; label: string; count: number }[]> = {
  listen: [
    { part: 1, label: 'Cortas', count: 4 },
    { part: 2, label: 'Larga', count: 1 },
    { part: 3, label: 'Clase', count: 1 },
  ],
  read: [
    { part: 1, label: '250 palabras', count: 1 },
    { part: 2, label: '450 palabras', count: 1 },
  ],
};

/** Textos del banco para una parte. `round` avanza para no repetir los mismos la siguiente vez. */
export function localPassages(mode: Mode, part: Part, round: number): Passage[] {
  const pool = PASSAGES.filter((p) => p.mode === mode && p.part === part);
  const count = PARTS[mode].find((x) => x.part === part)!.count;
  return Array.from({ length: count }, (_, i) => pool[(round * count + i) % pool.length]);
}

export const localExam = (mode: Mode, round: number): Passage[] => PARTS[mode].flatMap(({ part }) => localPassages(mode, part, round));

/** Con IA los textos son nuevos; el que no se pueda generar se toma del banco. */
export async function loadPassages(local: Passage[], timeoutMs?: number): Promise<{ list: Passage[]; offline: boolean }> {
  let offline = false;
  const list = await Promise.all(
    local.map((base, i) =>
      generatePassage(base.mode, base.part, timeoutMs)
        .then((p): Passage => ({ ...p, id: `gen${i}`, mode: base.mode, part: base.part }))
        .catch(() => {
          offline = true;
          return base;
        }),
    ),
  );
  return { list: list.map((p) => ({ ...p, qs: p.qs.map(shuffleOptions) })), offline };
}

/** Suma aciertos por tipo de pregunta o por clave de respuesta. */
export function recordSkills(p: Progress, results: { id?: SkillId; ok: boolean }[]): Progress {
  const skills = { ...p.skills };
  for (const { id, ok } of results) {
    if (!id) continue;
    const t = skills[id] ?? { c: 0, n: 0 };
    skills[id] = { c: t.c + (ok ? 1 : 0), n: t.n + 1 };
  }
  return { ...p, skills };
}
