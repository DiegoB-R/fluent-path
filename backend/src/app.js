import cors from 'cors';
import express from 'express';

import { cefr } from './levels.js';
import {
  claudeEnabled,
  generateGrammarWithClaude,
  generatePassageWithClaude,
  gradeWithClaude,
} from './providers/claude.js';
import { gradeWithRubric } from './providers/rubric.js';

/** Límite simple por IP para que nadie gaste tu saldo de la API: 30 solicitudes por minuto. */
function rateLimit({ max = 30, windowMs = 60000 } = {}) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip ?? 'local';
    const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (list.length >= max) return res.status(429).json({ error: 'Demasiadas solicitudes. Espera un minuto.' });
    list.push(now);
    hits.set(key, list);
    next();
  };
}

const badRequest = (res, error) => res.status(400).json({ error });

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '50kb' }));
  app.use('/api', rateLimit());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, engine: claudeEnabled() ? 'claude' : 'rubric' });
  });

  app.post('/api/grade', async (req, res) => {
    const { kind, part, prompt, text } = req.body ?? {};
    if (!['writing', 'speaking'].includes(kind)) return badRequest(res, 'kind debe ser writing o speaking');
    if (![1, 2].includes(part)) return badRequest(res, 'part debe ser 1 o 2');
    if (typeof text !== 'string' || !text.trim()) return badRequest(res, 'Falta el texto de la respuesta');
    if (text.length > 5000 || String(prompt ?? '').length > 1000) return badRequest(res, 'El texto es demasiado largo');

    const input = { kind, part, prompt: String(prompt ?? ''), text };
    try {
      const result = claudeEnabled() ? await gradeWithClaude(input) : await gradeWithRubric(input);
      return res.json({ ...result, cefr: cefr(result.level) });
    } catch (err) {
      // Si la IA falla (sin saldo, sin red), califica con el corrector gratuito para no dejarte sin resultado.
      console.error('[grade] IA falló, usando rúbrica:', err?.status ?? '', err?.message ?? err);
      const result = await gradeWithRubric(input);
      return res.json({ ...result, cefr: cefr(result.level) });
    }
  });

  app.post('/api/generate/grammar', async (req, res) => {
    if (!claudeEnabled()) return res.status(501).json({ error: 'La IA no está configurada en el servidor.' });
    const topics = Array.isArray(req.body?.topics) ? req.body.topics.filter((t) => typeof t === 'string' && /^t([1-9]|1[0-3])$/.test(t)).slice(0, 13) : [];
    const count = Math.min(Math.max(Number(req.body?.count) || 10, 1), 15);
    if (!topics.length) return badRequest(res, 'Faltan los temas');
    try {
      const items = await generateGrammarWithClaude({ topics, count });
      if (!items.length) return res.status(502).json({ error: 'La IA no generó preguntas válidas. Intenta otra vez.' });
      return res.json({ items });
    } catch (err) {
      console.error('[generate/grammar]', err?.status ?? '', err?.message ?? err);
      return res.status(502).json({ error: 'No se pudieron generar preguntas. Intenta otra vez.' });
    }
  });

  app.post('/api/generate/passage', async (req, res) => {
    if (!claudeEnabled()) return res.status(501).json({ error: 'La IA no está configurada en el servidor.' });
    const mode = req.body?.mode === 'listen' ? 'listen' : 'read';
    const part = req.body?.part ?? 2;
    if (!(mode === 'listen' ? [1, 2, 3] : [1, 2]).includes(part)) return badRequest(res, 'part no es válida');
    try {
      return res.json(await generatePassageWithClaude({ mode, part }));
    } catch (err) {
      console.error('[generate/passage]', err?.status ?? '', err?.message ?? err);
      return res.status(502).json({ error: 'No se pudo generar el texto.' });
    }
  });

  app.use((_req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
  return app;
}
