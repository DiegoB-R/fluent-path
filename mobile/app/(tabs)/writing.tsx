import { OpenResponse } from '@/src/components/OpenResponse';
import { WRITING_PROMPTS } from '@/src/data/prompts';

export default function Writing() {
  return (
    <OpenResponse
      cfg={{
        kind: 'writing',
        title: 'Writing',
        prompts: WRITING_PROMPTS,
        partLabels: ['Part 1 · nota', 'Part 2 · ensayo'],
        hints: [
          'Nota corta de 50 a 75 palabras en 5 minutos. Responde todo lo que pide la consigna.',
          'Ensayo de opinión de 175 a 225 palabras en 20 minutos. Estructura: postura, dos razones con ejemplo y conclusión.',
        ],
        times: [[300], [1200]],
        inputHint: 'El corrector del teclado está apagado, como en el examen.',
        placeholder: 'Write here…',
      }}
    />
  );
}
