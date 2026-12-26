import { useLocalSearchParams } from 'expo-router';

import { OpenResponse } from '@/src/components/OpenResponse';
import { SPEAKING_PROMPTS } from '@/src/data/prompts';

export default function Speaking() {
  // El plan abre la parte que toca; al cambiar de parte se empieza una consigna nueva.
  const { part } = useLocalSearchParams<{ part?: string }>();
  return (
    <OpenResponse
      key={part}
      initialPart={part === '1' ? 0 : part === '2' ? 1 : undefined}
      cfg={{
        kind: 'speaking',
        title: 'Speaking',
        prompts: SPEAKING_PROMPTS,
        partLabels: ['Part 1 · 45 s', 'Part 2 · 60 s'],
        hints: [
          'Escuchas la pregunta y tienes 30 s para preparar y 45 s para hablar. Estructura: idea, razón, ejemplo y cierre. Usa todo el tiempo.',
          'Escuchas la consigna y tienes 45 s para preparar y 60 s para hablar. Da tu opinión, dos razones y un ejemplo.',
        ],
        times: [
          [30, 45],
          [45, 60],
        ],
        inputHint: 'Cuando empiece el tiempo de hablar, toca el micrófono de tu teclado dentro del cuadro y habla en inglés: el teclado lo escribe por ti.',
        placeholder: 'Lo que digas aparece aquí.',
      }}
    />
  );
}
