import { useCallback, useEffect, useRef, useState } from 'react';

/** Cronómetro regresivo en segundos. `start(seg, alTerminar)` lo arranca y `stop()` lo detiene. */
export function useCountdown() {
  const [left, setLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setRunning(false);
  }, []);

  const start = useCallback(
    (seconds: number, onEnd?: () => void) => {
      stop();
      const end = Date.now() + seconds * 1000;
      setLeft(seconds);
      setRunning(true);
      timer.current = setInterval(() => {
        const l = (end - Date.now()) / 1000;
        if (l <= 0) {
          stop();
          setLeft(0);
          onEnd?.();
        } else setLeft(l);
      }, 250);
    },
    [stop],
  );

  useEffect(() => stop, [stop]);
  return { left, running, start, stop };
}
