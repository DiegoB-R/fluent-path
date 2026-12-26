import * as Speech from 'expo-speech';

import { toLines } from '@/src/lib/lines';

const PITCH = { W: 1.2, M: 0.8 };

/**
 * Lee un audio completo y avisa al terminar. `ok` es false si el dispositivo no pudo reproducirlo.
 * Devuelve una función para cancelarlo sin avisar.
 */
export function speak(text: string, onEnd: (ok: boolean) => void): () => void {
  const lines = toLines(text);
  let ended = false;
  const finish = (ok: boolean) => {
    if (ended) return;
    ended = true;
    clearTimeout(timer);
    if (!ok) Speech.stop();
    onEnd(ok);
  };
  // Algunos dispositivos sin voz en inglés nunca avisan: a este tiempo ya debió terminar de sobra.
  const timer = setTimeout(() => finish(false), text.split(/\s+/).length * 900 + 10000);
  Speech.stop();
  lines.forEach((line, i) =>
    Speech.speak(line.text, {
      language: 'en-US',
      rate: 0.95,
      pitch: line.who ? PITCH[line.who] : 1,
      onDone: i === lines.length - 1 ? () => finish(true) : undefined,
      onError: () => finish(false),
    }),
  );
  return () => {
    if (ended) return;
    ended = true;
    clearTimeout(timer);
    Speech.stop();
  };
}
