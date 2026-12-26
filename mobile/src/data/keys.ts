import type { ExamScores, SkillId } from '@/src/lib/types';

/** Estrategias por sección, escritas con palabras propias a partir de lo que evalúa el iTEP. */
export const SECTION_KEYS: Record<keyof ExamScores, string[]> = {
  grammar: [
    'Tienes unos **24 segundos por pregunta**. Si dudas, descarta dos opciones, elige y sigue.',
    'Busca primero la **pista de tiempo**: every day pide presente, last week pasado, for o since present perfect, now -ing.',
    'Revisa si el sujeto es **singular o plural** antes de elegir el verbo. Es una trampa muy común.',
    'En encontrar el error, revisa en orden: **verbo, preposición, artículo o cantidad, forma de la palabra**.',
  ],
  listening: [
    'Ten **papel y pluma**. Anota nombres, fechas, números y razones, no oraciones completas.',
    'Mientras escuchas, contesta tres cosas: **quién habla, qué relación tienen y qué problema hay**.',
    'Cuando oigas **actually, but o instead**, viene un cambio: la respuesta suele ser lo que sigue.',
    'Contesta **por descarte**: quita lo que no se mencionó y lo que contradice el audio.',
  ],
  reading: [
    'Lee el **título** y la primera oración de cada párrafo antes que las preguntas: ya sabrás de qué trata.',
    'Pregúntate **de qué habla, quién aparece y qué problema o cambio hay**.',
    'En idea principal, descarta la que es **solo un detalle** y la que **contradice** el texto.',
    'Reparte el tiempo: unos **7 minutos** para el texto corto y **13** para el largo.',
  ],
  w1: [
    'Lee la consigna completa y **responde cada parte**. Si pide describir y decir por qué, van las dos.',
    'Apunta a **50 a 100 palabras**: saludo, idea, uno o dos detalles y cierre.',
    'Guarda **1 minuto** para revisar verbos, plurales y mayúsculas. Al dar Next ya no puedes regresar.',
  ],
  w2: [
    'Usa **3 minutos para planear**: tu postura, dos razones y un ejemplo para cada una.',
    'Escribe tu **postura en la primera o segunda oración**, para que se entienda sin adivinar.',
    'Apunta a **200 a 250 palabras**. Con menos de 200 suele leerse como respuesta corta.',
    'Un conector al inicio de cada párrafo y una **conclusión** que repita tu postura con otras palabras.',
    'No uses un texto memorizado: si no responde al tema, la nota puede quedar **en cero**.',
  ],
  s1: [
    'Contesta **justo lo que preguntan**. Hablar bien de otro tema baja la nota.',
    'En los 30 segundos anota **5 o 6 palabras clave**, no oraciones.',
    'Empieza **usando la pregunta**: "A place that visitors should see in my city is…".',
    'Habla **casi los 45 segundos**. Si te equivocas, corrígete rápido y sigue: eso cuenta a favor.',
  ],
  s2: [
    'La consigna **solo se escucha**. Anota las dos opiniones en dos columnas mientras suena.',
    'Elige **una** postura. No hay respuesta correcta: se evalúa cómo la explicas.',
    'Usa este orden: **opinión, razón, ejemplo, segunda razón, cierre**.',
    'Termina fuerte con una oración que resuma tu idea: "For these reasons, I believe…".',
  ],
};

type Key = { title: string; tip: string; href: '/practice/listen' | '/practice/read' | '/writing' | '/speaking' | '/recall?deck=phr' };

/** Qué hacer con cada tipo de pregunta o clave que más fallas. */
export const SKILL_KEYS: Record<SkillId, Key> = {
  main: { title: 'Idea principal', tip: 'Resume el texto o audio en 10 palabras antes de ver las opciones. Descarta la que solo cubre una parte.', href: '/practice/read' },
  detail: { title: 'Captar detalles', tip: 'Anota números, fechas y nombres. Regresa a la oración exacta: una opción puede usar palabras del texto y aun así ser falsa.', href: '/practice/listen' },
  connect: { title: 'Conectar información', tip: 'Fíjate en because, so y that’s why. Une la causa con su resultado antes de contestar.', href: '/practice/listen' },
  infer: { title: 'Inferir lo que no se dice', tip: 'La respuesta no aparece literal, pero debe tener una prueba. Pregúntate qué frase la demuestra.', href: '/practice/read' },
  purpose: { title: 'Propósito', tip: 'Pregúntate para qué lo dijo o para qué fue. En conversaciones, casi siempre está en las primeras dos líneas.', href: '/practice/listen' },
  vocab: { title: 'Vocabulario en contexto', tip: 'Cambia la palabra por cada opción y lee la oración completa. Quédate con la que conserva el sentido.', href: '/practice/read' },
  sequence: { title: 'Orden de los hechos', tip: 'Marca fechas y palabras como then, later y after. El orden del texto no siempre es el orden real.', href: '/practice/read' },
  length: { title: 'Extensión', tip: 'Agrega un detalle o un ejemplo por cada razón. Meta: 50 a 100 palabras en Writing 1, 200 a 250 en Writing 2, y casi todo el tiempo al hablar.', href: '/writing' },
  opinion: { title: 'Postura clara', tip: 'Di tu opinión al principio: "I believe that…" o "In my opinion, …".', href: '/writing' },
  reason: { title: 'Dar razones', tip: 'Después de cada idea contesta ¿por qué? con because, the main reason is o since.', href: '/speaking' },
  example: { title: 'Dar ejemplos', tip: 'Agrega un caso concreto, aunque sea sencillo: "For example, last year I…".', href: '/speaking' },
  linkers: { title: 'Conectores', tip: 'Une tus ideas con however, in addition, as a result. Apunta a 3 distintos en Part 2.', href: '/recall?deck=phr' },
  variety: { title: 'Variedad de estructuras', tip: 'Mezcla oraciones: una con which o who, una con if y una con although.', href: '/recall?deck=phr' },
  closing: { title: 'Cierre', tip: 'Guarda la última oración para resumir: "In conclusion, …" o "For these reasons, …".', href: '/speaking' },
};
