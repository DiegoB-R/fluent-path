import type { GradeResult, GrammarItem, Passage, TopicId } from '@/src/lib/types';

/**
 * URL del backend. En el celular no sirve "localhost": usa la IP de tu computadora en la red,
 * por ejemplo EXPO_PUBLIC_API_URL=http://192.168.1.50:4000 en mobile/.env
 */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function post<T>(path: string, body: unknown, timeoutMs = 45000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(data.error ?? `Error ${res.status}`, res.status);
    return data as T;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError('No se pudo conectar con el servidor. Revisa que el backend esté corriendo y la URL.', 0);
  } finally {
    clearTimeout(timer);
  }
}

export type GradeKind = 'writing' | 'speaking';

export const gradeResponse = (kind: GradeKind, part: 1 | 2, prompt: string, text: string) =>
  post<GradeResult>('/api/grade', { kind, part, prompt, text });

export const generateGrammar = (topics: TopicId[], count = 10) =>
  post<{ items: GrammarItem[] }>('/api/generate/grammar', { topics, count }).then((r) => r.items);

export const generatePassage = (mode: Passage['mode'], part: Passage['part'], timeoutMs?: number) =>
  post<Omit<Passage, 'id' | 'mode' | 'part'>>('/api/generate/passage', { mode, part }, timeoutMs);
