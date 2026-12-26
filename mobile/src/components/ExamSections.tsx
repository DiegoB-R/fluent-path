import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Text, TextInput, View } from 'react-native';

import { KeyList } from '@/src/components/Keys';
import { Body, Button, Card, Heading, Note, Option, Row, Screen, styles, Title, useTheme } from '@/src/components/ui';
import { SPEAKING_PROMPTS, WRITING_PROMPTS } from '@/src/data/prompts';
import { recordGrade } from '@/src/lib/activity';
import { gradeResponse } from '@/src/lib/api';
import { checkResponse } from '@/src/lib/checks';
import { dayKey, formatClock, wordCount } from '@/src/lib/dates';
import { EXAM, examGrammar } from '@/src/lib/exam';
import { loadPassages, localExam, recordSkills } from '@/src/lib/passages';
import { useProgress } from '@/src/lib/progress';
import { addMistakes, toMistakes } from '@/src/lib/recall';
import { speak } from '@/src/lib/speak';
import { recordAnswer, shuffle } from '@/src/lib/srs';
import { optionsOf, type Passage, type Tally } from '@/src/lib/types';
import { useCountdown } from '@/src/lib/useCountdown';

type Step = (typeof EXAM)[number];
type Answers = Record<string, number>;

function Clock({ left }: { left: number }) {
  const c = useTheme();
  return <Text style={[styles.big, { fontSize: 36, color: left <= 30 ? c.red : c.text }]}>{formatClock(left)}</Text>;
}

/** Cronómetro de una sección: al terminar el tiempo entrega sola, con las respuestas más recientes. */
function useSection(seconds: number, submit: () => void) {
  const clock = useCountdown();
  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const sent = useRef(false);
  const finish = () => {
    if (sent.current) return;
    sent.current = true;
    clock.stop();
    submit();
  };
  useEffect(() => {
    if (over) finish();
  }, [over]);
  const start = () => {
    setStarted(true);
    clock.start(seconds, () => setOver(true));
  };
  return { left: clock.left, started, start, finish };
}

function Question({ n, text, options, value, onPick }: { n: number; text: ReactNode; options: string[]; value?: number; onPick: (v: number) => void }) {
  return (
    <Card>
      <Body style={{ fontWeight: '600', marginBottom: 10 }}>
        {n}. {text}
      </Body>
      {options.map((o, j) => (
        <Option key={j} index={j} label={o} state={value === j ? 'picked' : 'idle'} onPress={() => onPick(j)} />
      ))}
    </Card>
  );
}

function SectionIntro({ step, onStart, ready = true }: { step: Step; onStart: () => void; ready?: boolean }) {
  return (
    <Screen>
      <Title>{step.title}</Title>
      <Body muted>{step.info} Si no sabes una respuesta, elige la que te parezca mejor: los errores no restan.</Body>
      <Row>
        <Button label={ready ? 'Empezar sección' : 'Preparando…'} disabled={!ready} onPress={onStart} />
      </Row>
      {!ready && <ActivityIndicator style={{ marginTop: 16 }} />}
      <Card>
        <Heading>Claves para esta sección</Heading>
        <KeyList step={step.key} />
      </Card>
    </Screen>
  );
}

export function GrammarSection({ step, onDone }: { step: Step; onDone: (score: Tally) => void }) {
  const { update } = useProgress();
  const [items] = useState(examGrammar);
  const [answers, setAnswers] = useState<Answers>({});
  const section = useSection(step.seconds[0], () => {
    const today = dayKey();
    // Solo lo contestado cuenta para tus temas; lo que quedó en blanco sí baja el resultado del simulacro.
    update((p) => items.reduce((acc, x) => (answers[x.id] == null ? acc : recordAnswer(acc, x, answers[x.id] === x.a, today)), p));
    onDone({ c: items.filter((x) => answers[x.id] === x.a).length, n: items.length });
  });
  if (!section.started) return <SectionIntro step={step} onStart={section.start} />;
  return (
    <Screen top={<Clock left={section.left} />}>
      {items.map((x, i) => (
        <Question
          key={x.id}
          n={i + 1}
          text={x.k === 'c' ? x.q.replace('___', '______') : 'Elige la parte incorrecta.'}
          options={optionsOf(x)}
          value={answers[x.id]}
          onPick={(v) => setAnswers((a) => ({ ...a, [x.id]: v }))}
        />
      ))}
      <Note>
        {Object.keys(answers).length} de {items.length} contestadas
      </Note>
      <Button label="Entregar sección" onPress={section.finish} />
    </Screen>
  );
}

const AUDIO_NAMES = { 1: 'Conversación corta', 2: 'Conversación larga', 3: 'Clase' };

export function PassageSection({ step, mode, onDone }: { step: Step; mode: 'read' | 'listen'; onDone: (score: Tally) => void }) {
  const c = useTheme();
  const { progress, update } = useProgress();
  // Cada simulacro usa los siguientes textos del banco.
  const [round] = useState(progress.exams.length);
  const cancel = useRef<(() => void) | null>(null);
  const [passages, setPassages] = useState<Passage[] | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [audio, setAudio] = useState<Record<number, 'playing' | 'done' | 'failed'>>({});

  useEffect(() => {
    let alive = true;
    loadPassages(localExam(mode, round), 35000).then((r) => alive && setPassages(r.list));
    return () => {
      alive = false;
      cancel.current?.();
    };
  }, [mode, round]);

  const list = passages ?? [];
  const section = useSection(step.seconds[0], () => {
    cancel.current?.();
    const all = list.flatMap((p, i) => p.qs.map((q, j) => ({ id: q.k, picked: answers[`${i}-${j}`], ok: answers[`${i}-${j}`] === q.a })));
    update((p) => recordSkills(p, all.filter((x) => x.picked != null)));
    onDone({ c: all.filter((x) => x.ok).length, n: all.length });
  });
  if (!section.started) return <SectionIntro step={step} ready={passages != null} onStart={section.start} />;

  const play = (i: number) => {
    setAudio((a) => ({ ...a, [i]: 'playing' }));
    cancel.current = speak(list[i].text, (ok) => setAudio((a) => ({ ...a, [i]: ok ? 'done' : 'failed' })));
  };
  const busy = Object.values(audio).includes('playing');

  return (
    <Screen top={<Clock left={section.left} />}>
      {list.map((p, i) => (
        <View key={i} style={{ marginBottom: 20 }}>
          <Heading>{mode === 'listen' ? `${i + 1}. ${AUDIO_NAMES[p.part]}` : p.title}</Heading>
          {mode === 'read' ? (
            <View style={{ backgroundColor: c.panel, padding: 14, borderRadius: 10 }}>
              {p.text.split(/\n+/).map((x, k) => (
                <Body key={k} style={{ marginBottom: 10, fontFamily: 'serif', fontSize: 17, lineHeight: 26 }}>
                  {x}
                </Body>
              ))}
            </View>
          ) : (
            <Row style={{ marginTop: 0 }}>
              <Button label={audio[i] === 'playing' ? 'Reproduciendo…' : audio[i] === 'done' ? 'Audio terminado' : audio[i] === 'failed' ? 'No sonó: intentar otra vez' : 'Escuchar'} disabled={busy || audio[i] === 'done'} onPress={() => play(i)} />
            </Row>
          )}
          {(mode === 'read' || audio[i] === 'playing' || audio[i] === 'done') &&
            p.qs.map((q, j) => (
              <Question key={j} n={j + 1} text={q.q} options={q.o} value={answers[`${i}-${j}`]} onPick={(v) => setAnswers((a) => ({ ...a, [`${i}-${j}`]: v }))} />
            ))}
        </View>
      ))}
      <Button label="Entregar sección" onPress={section.finish} />
    </Screen>
  );
}

export function OpenSection({ step, onDone }: { step: Step; onDone: (level: number | null) => void }) {
  const c = useTheme();
  const { update } = useProgress();
  const kind = step.key.startsWith('w') ? 'writing' : 'speaking';
  const part = step.key.endsWith('1') ? 1 : 2;
  const [prompt] = useState(() => shuffle((kind === 'writing' ? WRITING_PROMPTS : SPEAKING_PROMPTS)[part - 1])[0]);
  const [text, setText] = useState('');
  const [phase, setPhase] = useState<'idle' | 'listen' | 'prep' | 'go' | 'done'>('idle');
  const [audioOk, setAudioOk] = useState(true);
  const cancel = useRef<(() => void) | null>(null);
  useEffect(() => () => cancel.current?.(), []);
  // Speaking Part 2 solo se escucha, como en el examen. Si el audio falla, se muestra escrita.
  const hidden = kind === 'speaking' && part === 2 && audioOk;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const clock = useCountdown();

  const answer = () => {
    setPhase('go');
    clock.start(step.seconds[step.seconds.length - 1], () => setPhase('done'));
  };
  const start = () => {
    if (kind === 'writing') return answer();
    setPhase('listen');
    cancel.current = speak(prompt, (ok) => {
      setAudioOk(ok);
      setPhase('prep');
      clock.start(step.seconds[0], answer);
    });
  };

  const submit = async () => {
    clock.stop();
    setPhase('done');
    if (!text.trim()) return onDone(0);
    setBusy(true);
    setError('');
    try {
      const r = await gradeResponse(kind, part, prompt, text);
      update((p) => recordSkills(addMistakes(recordGrade(p, kind, r), toMistakes(text, r.errors)), checkResponse(kind, part, text)));
      onDone(r.provisional ? null : r.level);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo calificar.');
      setBusy(false);
    }
  };

  if (phase === 'idle') return <SectionIntro step={step} onStart={start} />;
  // En Speaking se puede corregir la transcripción del dictado después del tiempo; en Writing ya no se escribe.
  const locked = busy || phase === 'listen' || phase === 'prep' || (kind === 'writing' && phase === 'done');
  return (
    <Screen top={<Clock left={phase === 'listen' ? step.seconds[0] : clock.left} />}>
      <View style={{ borderLeftWidth: 4, borderLeftColor: c.red, paddingLeft: 14, marginBottom: 14 }}>
        <Text style={{ color: c.text, fontSize: 18, lineHeight: 26, fontFamily: 'serif' }}>{hidden ? 'La consigna solo se escucha. Anota las dos opiniones.' : prompt}</Text>
      </View>
      <Note>
        {phase === 'listen'
          ? 'Escucha con atención. El tiempo de preparar empieza al terminar el audio.'
          : phase === 'prep'
          ? 'Prepara tu respuesta: anota palabras clave, no oraciones.'
          : phase === 'done'
            ? 'Se acabó el tiempo. Entrega tu respuesta.'
            : kind === 'speaking'
              ? '¡Habla ahora! Toca el micrófono de tu teclado dentro del cuadro.'
              : 'Escribe tu respuesta.'}
      </Note>
      <TextInput
        multiline
        value={text}
        onChangeText={setText}
        editable={!locked}
        accessibilityLabel="Tu respuesta"
        placeholder={kind === 'writing' ? 'Write here…' : 'Lo que digas aparece aquí.'}
        placeholderTextColor={c.muted}
        autoCorrect={false}
        spellCheck={false}
        style={[styles.input, { color: c.text, borderColor: c.line, minHeight: kind === 'writing' ? 220 : 140 }]}
      />
      <Note>{wordCount(text)} palabras</Note>
      <Row>
        <Button label={busy ? 'Calificando…' : error ? 'Reintentar' : 'Entregar sección'} disabled={busy || phase === 'listen' || phase === 'prep'} onPress={submit} />
        {error ? <Button label="Seguir sin calificar" ghost onPress={() => onDone(null)} /> : null}
      </Row>
      {error ? <Body style={{ color: c.red, marginTop: 12 }}>{error}</Body> : null}
    </Screen>
  );
}
