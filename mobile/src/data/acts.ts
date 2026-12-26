import type { ActivityKind } from '@/src/lib/types';

export const ACTS: Record<ActivityKind, { label: string; hint: string; href: string; min: number }> = {
  mix: { label: 'Mezcla de Grammar', hint: '10 preguntas en tus temas más débiles', href: '/drill?mode=mix', min: 8 },
  rev: { label: 'Repaso', hint: 'Tus errores pendientes', href: '/drill?mode=rev', min: 8 },
  w: { label: 'Writing', hint: 'Escribe y recibe correcciones', href: '/writing', min: 15 },
  s: { label: 'Speaking', hint: 'Habla con cronómetro', href: '/speaking', min: 5 },
  read: { label: 'Reading', hint: 'Un texto con preguntas', href: '/practice/read', min: 10 },
  listen: { label: 'Listening', hint: 'Audios con preguntas', href: '/practice/listen', min: 10 },
  phr: { label: 'Frases clave', hint: 'Conectores y estructuras: escríbelos tú', href: '/recall?deck=phr', min: 5 },
  err: { label: 'Mis errores', hint: 'Corrige lo que fallaste al escribir o hablar', href: '/recall?deck=err', min: 5 },
  dict: { label: 'Dictado', hint: 'Escucha y escribe 5 oraciones', href: '/dictation', min: 5 },
  mock: { label: 'Simulacro', hint: 'Examen completo, unos 80 minutos', href: '/mock', min: 80 },
};
