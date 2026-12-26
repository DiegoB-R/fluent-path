import { useState } from 'react';
import { ActivityIndicator, Text, TextInput, View } from 'react-native';

import { GradeCard } from '@/src/components/GradeCard';
import { Body, Button, Note, Row, Screen, styles, Title, useTheme } from '@/src/components/ui';
import { gradeResponse, type GradeKind } from '@/src/lib/api';
import { dayKey, formatClock, wordCount } from '@/src/lib/dates';
import { registerActivity, useProgress } from '@/src/lib/progress';
import type { GradeResult } from '@/src/lib/types';
import { useCountdown } from '@/src/lib/useCountdown';

type Config = {
  kind: GradeKind;
  title: string;
  prompts: [string[], string[]];
  partLabels: [string, string];
  hints: [string, string];
  /** Writing: un solo tiempo. Speaking: preparación y respuesta. */
  times: [number[], number[]];
  inputHint: string;
  placeholder: string;
};

const pick = (arr: string[], not?: string) => {
  const pool = arr.filter((x) => x !== not);
  return pool[Math.floor(Math.random() * pool.length)] ?? arr[0];
};

/** Pantalla compartida de Writing y Speaking: consigna, cronómetro, respuesta y calificación. */
export function OpenResponse({ cfg }: { cfg: Config }) {
  const c = useTheme();
  const { update } = useProgress();
  const [part, setPart] = useState<0 | 1>(cfg.kind === 'writing' ? 1 : 0);
  const [prompt, setPrompt] = useState(() => pick(cfg.prompts[part]));
  const [text, setText] = useState('');
  const [phase, setPhase] = useState<'idle' | 'prep' | 'go' | 'done'>('idle');
  const [result, setResult] = useState<GradeResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const clock = useCountdown();
  const times = cfg.times[part];

  const reset = (p: 0 | 1, keepPrompt = false) => {
    clock.stop();
    setPart(p);
    if (!keepPrompt) setPrompt(pick(cfg.prompts[p], prompt));
    setText('');
    setResult(null);
    setError('');
    setPhase('idle');
  };

  const startTimer = () => {
    if (times.length === 2) {
      setPhase('prep');
      clock.start(times[0], () => {
        setPhase('go');
        clock.start(times[1], () => setPhase('done'));
      });
    } else {
      setPhase('go');
      clock.start(times[0], () => setPhase('done'));
    }
  };

  const grade = async () => {
    if (!text.trim()) {
      setError('Escribe o dicta tu respuesta primero.');
      return;
    }
    clock.stop();
    setBusy(true);
    setError('');
    try {
      const r = await gradeResponse(cfg.kind, (part + 1) as 1 | 2, prompt, text);
      setResult(r);
      update((p) => {
        const key = cfg.kind === 'writing' ? 'writing' : 'speaking';
        const next = { ...p, [key]: [...p[key], { d: dayKey(), lv: r.level }].slice(-30) };
        return registerActivity(next, cfg.kind === 'writing' ? 'w' : 's');
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo calificar.');
    } finally {
      setBusy(false);
    }
  };

  const phaseText = {
    idle: 'Toca empezar cuando estés listo.',
    prep: 'Prepara tu respuesta.',
    go: cfg.kind === 'speaking' ? '¡Habla ahora!' : 'Escribiendo…',
    done: 'Se acabó el tiempo. Revisa y califica.',
  }[phase];

  return (
    <Screen>
      <Title>{cfg.title}</Title>
      <Row style={{ marginTop: 0 }}>
        <Button label={cfg.partLabels[0]} ghost={part !== 0} onPress={() => reset(0)} />
        <Button label={cfg.partLabels[1]} ghost={part !== 1} onPress={() => reset(1)} />
      </Row>
      <Body muted style={{ marginTop: 10 }}>
        {cfg.hints[part]}
      </Body>
      <View style={{ borderLeftWidth: 4, borderLeftColor: c.red, paddingLeft: 14, marginVertical: 14 }}>
        <Text style={{ color: c.text, fontSize: 18, lineHeight: 26, fontFamily: 'serif' }}>{prompt}</Text>
      </View>

      <Text style={[styles.big, { color: phase === 'go' && clock.left <= 15 ? c.red : c.text, fontSize: 44 }]}>
        {formatClock(phase === 'idle' ? times[0] : clock.left)}
      </Text>
      <Note>{phaseText}</Note>
      <Row>
        <Button label={phase === 'idle' ? 'Empezar' : 'Reiniciar tiempo'} ghost={phase !== 'idle'} onPress={startTimer} />
      </Row>

      <Note style={{ marginTop: 14 }}>{cfg.inputHint}</Note>
      <TextInput
        multiline
        value={text}
        onChangeText={setText}
        placeholder={cfg.placeholder}
        placeholderTextColor={c.muted}
        autoCorrect={false}
        spellCheck={false}
        style={[styles.input, { color: c.text, borderColor: c.line, minHeight: cfg.kind === 'writing' ? 220 : 140 }]}
      />
      <Note>{wordCount(text)} palabras</Note>

      <Row>
        <Button label={busy ? 'Calificando…' : 'Calificar y corregir'} disabled={busy} onPress={grade} />
        <Button label="Otra consigna" ghost onPress={() => reset(part)} />
      </Row>
      {busy && <ActivityIndicator style={{ marginTop: 16 }} />}
      {error ? <Body style={{ color: c.red, marginTop: 12 }}>{error}</Body> : null}
      {result && <GradeCard result={result} />}
    </Screen>
  );
}
