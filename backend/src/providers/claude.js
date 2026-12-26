import Anthropic from '@anthropic-ai/sdk';

import { clampLevel, WORD_TARGETS } from '../levels.js';

const MODEL = process.env.CLAUDE_MODEL ?? 'claude-haiku-5-5';
let client = null;
const getClient = () => (client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY }));

export const claudeEnabled = () => Boolean(process.env.ANTHROPIC_API_KEY);

/** Extrae el primer objeto JSON de la respuesta del modelo. */
export function parseJson(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('La IA no devolvió JSON');
  return JSON.parse(text.slice(start, end + 1));
}

async function ask(prompt, maxTokens = 1600) {
  const msg = await getClient().messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    messages: [{ role: 'user', content: prompt }],
  });
  const text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  return parseJson(text);
}

const STYLE = 'Feedback in Mexican Spanish, informal "tú", short and direct, no em dashes.';

export async function gradeWithClaude({ kind, part, prompt, text }) {
  const [min, max] = WORD_TARGETS[kind][part];
  const task =
    kind === 'writing'
      ? part === 1
        ? `iTEP Writing Part 1: short note, ${min}-${max} words, 5 minutes`
        : `iTEP Writing Part 2: opinion essay, ${min}-${max} words, 20 minutes`
      : `iTEP Speaking Part ${part}: ${part === 1 ? 45 : 60}-second answer, speech-to-text transcript`;
  const r = await ask(`You are a strict, realistic iTEP Academic rater and a kind English tutor for a Mexican student aiming at B2 (iTEP 3.5+).
Rate the response on the iTEP 0.0-6.0 scale with one decimal (A1 0-1.9, A2 2.0-2.4, B1 2.5-3.4, B2 3.5-4.4, C1 4.5-5.4, C2 5.5-6.0) using grammar accuracy and range, vocabulary, organization and cohesion, and task completion including length.${kind === 'speaking' ? ' It is a transcript: do not rate pronunciation and do not punish obvious transcription errors.' : ''}
Task: ${task}
Prompt: ${prompt}
Response: ${text}
${STYLE} Quote his exact words in "original". Then write an improved version in English that keeps his ideas and shows B2-C1 grammar and connectors, within the same length range.
Return only JSON: {"level":3.0,"summary":"...","errors":[{"original":"...","correction":"...","why":"..."}],"tips":["..."],"improved":"..."} with at most 6 errors and 3 tips.`);
  return {
    level: clampLevel(r.level),
    summary: String(r.summary ?? ''),
    errors: (Array.isArray(r.errors) ? r.errors : []).slice(0, 6).map((e) => ({
      original: String(e.original ?? ''),
      correction: String(e.correction ?? ''),
      why: String(e.why ?? ''),
    })),
    tips: (Array.isArray(r.tips) ? r.tips : []).slice(0, 3).map(String),
    improved: r.improved ? String(r.improved) : undefined,
    engine: 'claude',
  };
}

const TOPIC_NAMES = {
  t1: 'perfect tenses', t2: 'conditionals', t3: 'gerund vs infinitive', t4: 'subject-verb agreement',
  t5: 'relative pronouns', t6: 'passive voice and participles', t7: 'contrast and cause connectors', t8: 'inversion and advanced structures',
};

/** Valida cada pregunta generada: si no tiene la forma correcta, se descarta. */
export function validateItems(items, now = Date.now()) {
  return (Array.isArray(items) ? items : [])
    .filter((x) => TOPIC_NAMES[x.t] && Number.isInteger(x.a) && x.a >= 0 && x.a < 4 && typeof x.e === 'string')
    .filter((x) => (x.k === 'c' ? typeof x.q === 'string' && x.q.includes('___') && Array.isArray(x.o) && x.o.length === 4 : x.k === 'e' && Array.isArray(x.p) && x.p.length === 4))
    .map((x, i) =>
      x.k === 'c'
        ? { id: `g${now}_${i}`, t: x.t, k: 'c', q: x.q, o: x.o.map(String), a: x.a, e: x.e }
        : { id: `g${now}_${i}`, t: x.t, k: 'e', p: x.p.map(String), a: x.a, e: x.e },
    );
}

export async function generateGrammarWithClaude({ topics, count }) {
  const list = topics.filter((t) => TOPIC_NAMES[t]);
  const r = await ask(`Write ${count} NEW iTEP-style grammar questions for a Spanish-speaking student aiming at B2. Topics (id = name): ${list.map((t) => `${t} = ${TOPIC_NAMES[t]}`).join('; ')}.
Mix two formats like the iTEP: "c" = sentence completion with ___ and 4 options; "e" = error identification, a sentence split into exactly 4 segments where exactly one is incorrect. Intermediate to upper-intermediate difficulty, exactly one correct answer. Explanation "e" in Mexican Spanish, one short sentence, no em dashes.
Return only JSON: {"items":[{"t":"t1","k":"c","q":"... ___ ...","o":["","","",""],"a":0,"e":"..."},{"t":"t3","k":"e","p":["","","",""],"a":2,"e":"..."}]}`, 2500);
  return validateItems(r.items);
}

export async function generatePassageWithClaude({ mode }) {
  const r = await ask(`Create one iTEP-style ${mode === 'read' ? 'reading passage of about 300 words' : 'academic mini-lecture of about 230 words in spoken style'} at upper-intermediate (B2) level on a varied academic topic, plus 4 multiple-choice questions with 4 options: one main idea, two details, one inference or vocabulary. Explanations "e" in Mexican Spanish, one short sentence, no em dashes.
Return only JSON: {"title":"...","text":"...","qs":[{"q":"...","o":["","","",""],"a":0,"e":"..."}]}`, 2000);
  const qs = (Array.isArray(r.qs) ? r.qs : []).filter((q) => Array.isArray(q.o) && q.o.length === 4 && Number.isInteger(q.a) && q.a >= 0 && q.a < 4);
  if (!r.text || !qs.length) throw new Error('Texto generado incompleto');
  return { title: String(r.title ?? 'Practice'), text: String(r.text), qs };
}
