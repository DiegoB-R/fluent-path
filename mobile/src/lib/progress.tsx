import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { EMPTY_PROGRESS } from '@/src/lib/activity';
import type { Progress } from '@/src/lib/types';

const KEY = 'fluent-path/progress/v1';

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
