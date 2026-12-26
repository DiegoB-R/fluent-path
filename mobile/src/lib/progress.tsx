import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { addDays, dayKey } from '@/src/lib/dates';
import type { ActivityKind, Progress } from '@/src/lib/types';

const KEY = 'fluent-path/progress/v1';

export const EMPTY_PROGRESS: Progress = {
  streak: 0,
  last: '',
  days: {},
  topics: {},
  review: [],
  generated: [],
  writing: [],
  speaking: [],
  practice: [],
};

/** Suma un día a la racha si la actividad es de hoy y la última fue ayer. */
export function registerActivity(p: Progress, kind: ActivityKind, today = dayKey()): Progress {
  let { streak, last } = p;
  if (last !== today) {
    streak = last === addDays(today, -1) ? streak + 1 : 1;
    last = today;
  }
  const days = { ...p.days, [today]: [...(p.days[today] ?? []), kind].slice(-10) };
  const keys = Object.keys(days).sort();
  while (keys.length > 40) delete days[keys.shift() as string];
  return { ...p, streak, last, days };
}

/** Racha visible: si no estudiaste hoy ni ayer, ya se cortó. */
export function liveStreak(p: Progress, today = dayKey()): number {
  return p.last === today || p.last === addDays(today, -1) ? p.streak : 0;
}

type Ctx = {
  progress: Progress;
  ready: boolean;
  update: (fn: (p: Progress) => Progress) => void;
  reset: () => void;
};

const ProgressContext = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setProgress({ ...EMPTY_PROGRESS, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    // Nunca guardar antes de haber leído lo que ya estaba guardado.
    if (!loaded.current) return;
    AsyncStorage.setItem(KEY, JSON.stringify(progress)).catch(() => {});
  }, [progress]);

  const update = useCallback((fn: (p: Progress) => Progress) => setProgress((p) => fn(p)), []);
  const reset = useCallback(() => setProgress(EMPTY_PROGRESS), []);
  const value = useMemo(() => ({ progress, ready, update, reset }), [progress, ready, update, reset]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): Ctx {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress debe usarse dentro de ProgressProvider');
  return ctx;
}
