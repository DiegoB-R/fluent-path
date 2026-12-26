import { TOPICS } from '@/src/data/grammar';
import { SKILL_KEYS } from '@/src/data/keys';
import { addDays } from '@/src/lib/dates';
import { B2_LEVEL, cefr, recentAverage } from '@/src/lib/levels';
import { pickCards } from '@/src/lib/recall';
import { accuracy, weakestTopics } from '@/src/lib/srs';
import type { Progress, SkillId } from '@/src/lib/types';

export type Advice = { title: string; why: string; href: string };

const EXAM_EVERY = 14;
const STALE_AFTER = 7;

/** Claves que más fallas: al menos 3 intentos y menos de 75% de aciertos, de la más baja a la más alta. */
export function weakKeys(p: Progress): { id: SkillId; pct: number }[] {
  return (Object.keys(SKILL_KEYS) as SkillId[])
    .flatMap((id) => {
      const t = p.skills[id];
      return t && t.n >= 3 && t.c / t.n < 0.75 ? [{ id, pct: t.c / t.n }] : [];
    })
    .sort((a, b) => a.pct - b.pct);
}

/** Las 3 cosas que más conviene estudiar ahora, de la más urgente a la menos, según los resultados. */
export function studyAdvice(p: Progress, today: string): Advice[] {
  const out: Advice[] = [];

  if (p.exam) out.push({ title: 'Termina tu simulacro', why: 'Lo dejaste a medias y ya guardaste parte del resultado.', href: '/mock' });

  const mistakes = pickCards(p.mistakes.map((m) => m.id), p.cards, today, 60).length;
  if (mistakes) out.push({ title: 'Corrige tus propios errores', why: mistakes === 1 ? 'Tienes 1 error tuyo por practicar.' : `Tienes ${mistakes} errores tuyos por practicar.`, href: '/recall?deck=err' });

  const lastExam = p.exams.at(-1);
  if (!p.exam && !lastExam) out.push({ title: 'Haz tu primer simulacro', why: 'Así sabes desde dónde partes. Puedes hacerlo por secciones.', href: '/mock' });
  else if (!p.exam && lastExam && lastExam.d <= addDays(today, -EXAM_EVERY)) out.push({ title: 'Repite el simulacro', why: 'Ya pasaron 2 semanas: compara tu avance.', href: '/mock' });

  // La habilidad abierta más baja; una sin intentos va primero porque no hay forma de saber su nivel.
  const open = [
    { name: 'Writing', href: '/writing', avg: recentAverage(p.writing) },
    { name: 'Speaking', href: '/speaking', avg: recentAverage(p.speaking) },
  ].sort((a, b) => (a.avg ?? -1) - (b.avg ?? -1))[0];
  if (open.avg == null) out.push({ title: `Practica ${open.name}`, why: 'Todavía no tienes ninguna calificación.', href: open.href });
  else if (open.avg < B2_LEVEL) out.push({ title: `Sube tu ${open.name}`, why: `Vas en ${open.avg.toFixed(1)} (${cefr(open.avg)}). El B2 empieza en ${B2_LEVEL}.`, href: open.href });

  const key = weakKeys(p)[0];
  if (key) out.push({ title: `Tu clave más débil: ${SKILL_KEYS[key.id].title}`, why: `La logras ${Math.round(key.pct * 100)}% de las veces. Mira cómo mejorarla.`, href: '/keys' });

  const topic = weakestTopics(p)[0];
  const acc = accuracy(p, topic);
  if (acc == null || acc < 0.75) out.push({ title: `Repasa: ${TOPICS[topic]}`, why: acc == null ? 'Aún no practicas este tema.' : `Llevas ${Math.round(acc * 100)}% de aciertos. La meta es 75%.`, href: `/lesson/${topic}` });

  for (const [m, name] of [['listen', 'Listening'], ['read', 'Reading']] as const) {
    const last = p.practice.filter((x) => x.m === m).at(-1);
    if (!last || last.d <= addDays(today, -STALE_AFTER)) out.push({ title: `Practica ${name}`, why: last ? 'Llevas una semana o más sin practicarlo.' : 'Todavía no lo practicas.', href: `/practice/${m}` });
  }
  return out.slice(0, 3);
}
