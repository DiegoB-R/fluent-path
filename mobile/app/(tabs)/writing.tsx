import { useLocalSearchParams } from 'expo-router';

import { OpenResponse } from '@/src/components/OpenResponse';
import { WRITING_PROMPTS } from '@/src/data/prompts';

export default function Writing() {
  // El plan abre la parte que toca; al cambiar de parte se empieza una consigna nueva.
  const { part } = useLocalSearchParams<{ part?: string }>();
  return (
    <OpenResponse
      key={part}
      initialPart={part === '1' ? 0 : part === '2' ? 1 : undefined}
      cfg={{
        kind: 'writing',
        title: 'Writing',
        prompts: WRITING_PROMPTS,
        partLabels: ['Part 1 · nota', 'Part 2 · ensayo'],
        hints: [
          'Nota o carta de 50 a 100 palabras en 5 minutos. Responde todo lo que pide la consigna.',
          'Ensayo de opinión de 175 a 250 palabras en 20 minutos. Apunta a más de 200. Estructura: postura, dos razones con ejemplo y conclusión.',
        ],
        times: [[300], [1200]],
        inputHint: 'El corrector del teclado está apagado, como en el examen.',
        placeholder: 'Write here…',
      }}
    />
  );
}
