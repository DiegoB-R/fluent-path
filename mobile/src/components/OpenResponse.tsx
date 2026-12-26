import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, TextInput, View } from 'react-native';

import { ClaudeChat } from '@/src/components/ClaudeChat';
import { GradeCard } from '@/src/components/GradeCard';
import { KeyChecklist, KeyList } from '@/src/components/Keys';
import { Body, Button, Card, Heading, Note, Row, Screen, styles, Title, useTheme } from '@/src/components/ui';
import { recordGrade, replaceGrade } from '@/src/lib/activity';
import { gradeResponse, type GradeKind } from '@/src/lib/api';
import { checkResponse, type KeyCheck } from '@/src/lib/checks';
import { dayKey, formatClock, wordCount } from '@/src/lib/dates';
import { recordSkills } from '@/src/lib/passages';
import { useProgress } from '@/src/lib/progress';
import { addMistakes, toMistakes } from '@/src/lib/recall';
import { speak } from '@/src/lib/speak';
import type { GradeResult, LevelEntry } from '@/src/lib/types';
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
export function OpenResponse({ cfg, initialPart }: { cfg: Config; initialPart?: 0 | 1 }) {
  const c = useTheme();
  const { update } = useProgress();
  const [part, setPart] = useState<0 | 1>(initialPart ?? (cfg.kind === 'writing' ? 1 : 0));
  const [prompt, setPrompt] = useState(() => pick(cfg.prompts[part]));
  const [text, setText] = useState('');
  const [phase, setPhase] = useState<'idle' | 'listen' | 'prep' | 'go' | 'done'>('idle');
  const [showPrompt, setShowPrompt] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const [checks, setChecks] = useState<KeyCheck[]>([]);
  const keysCounted = useRef(false);
  const cancelAudio = useRef<(() => void) | null>(null);
  useEffect(() => () => cancelAudio.current?.(), []);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // Solo cuenta la primera nota de cada consigna: volver a calificar tras ver las correcciones inflaría el promedio.
  // La excepción es pasar del corrector gratuito a Claude con el mismo texto: esa nota es mejor y la reemplaza.
  const [repeat, setRepeat] = useState(false);
  const counted = useRef<{ entry: LevelEntry; text: string; rubric: boolean } | null>(null);
  const clock = useCountdown();
  const times = cfg.times[part];
  const hidden = cfg.kind === 'speaking' && part === 1 && !showPrompt && !result;
  const stopAll = () => {
    cancelAudio.current?.();
    clock.stop();
  };

  const reset = (p: 0 | 1, keepPrompt = false) => {
    stopAll();
    counted.current = null;
    keysCounted.current = false;
    setChecks([]);
    setShowPrompt(false);
    setRepeat(false);
    setPart(p);
    if (!keepPrompt) setPrompt(pick(cfg.prompts[p], prompt));
    setText('');
    setResult(null);
    setError('');
    setPhase('idle');
  };

  const startTimer = () => {
    if (times.length === 2) {
      stopAll();
      setPhase('listen');
      cancelAudio.current = speak(prompt, (ok) => {
        if (!ok) setShowPrompt(true);
        setPhase('prep');
        clock.start(times[0], () => {
          setPhase('go');
          clock.start(times[1], () => setPhase('done'));
        });
      });
    } else {
      setPhase('go');
      clock.start(times[0], () => setPhase('done'));
    }
  };

  const applyResult = (r: GradeResult) => {
    setResult(r);
    setError('');
    setPhase((x) => (x === 'listen' ? 'idle' : x));
    const found = checkResponse(cfg.kind, (part + 1) as 1 | 2, text);
    setChecks(found);
    if (!keysCounted.current) {
      keysCounted.current = true;
      update((p) => recordSkills(p, found));
    }
    const mistakes = toMistakes(text, r.errors);
    const prev = counted.current;
    if (!prev) {
      const today = dayKey();
      if (!r.provisional) counted.current = { entry: { d: today, lv: r.level }, text, rubric: r.engine === 'rubric' };
      setRepeat(false);
      update((p) => addMistakes(recordGrade(p, cfg.kind, r, today), mistakes));
    } else if (prev.rubric && r.engine !== 'rubric' && prev.text === text) {
      counted.current = { entry: { ...prev.entry, lv: r.level }, text, rubric: false };
      setRepeat(false);
      update((p) => addMistakes(replaceGrade(p, cfg.kind, prev.entry, r.level), mistakes));
    } else setRepeat(true);
  };

  const grade = async () => {
    if (!text.trim()) {
      setError('Escribe o dicta tu respuesta primero.');
      return;
    }
    stopAll();
    setBusy(true);
    setError('');
    try {
      const r = await gradeResponse(cfg.kind, (part + 1) as 1 | 2, prompt, text);
      applyResult(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo calificar.');
    } finally {
      setBusy(false);
    }
  };

  const phaseText = {
    idle: 'Toca empezar cuando estés listo.',
    listen: 'Escucha con atención. El tiempo empieza al terminar el audio.',
    prep: 'Prepara tu respuesta: anota palabras clave, no oraciones.',
    go: cfg.kind === 'speaking' ? '¡Habla ahora!' : 'Escribiendo…',
    done: 'Se acabó el tiempo. Revisa y califica.',
  }[phase];

  return (
    <Screen>
      <Title>{cfg.title}</Title>
      <Row style={{ marginTop: 0 }}>
        <Button label={cfg.partLabels[0]} ghost={part !== 0} disabled={busy} onPress={() => reset(0)} />
        <Button label={cfg.partLabels[1]} ghost={part !== 1} disabled={busy} onPress={() => reset(1)} />
      </Row>
      <Body muted style={{ marginTop: 10 }}>
        {cfg.hints[part]}
      </Body>
      <Row>
        <Button label={showKeys ? 'Ocultar claves' : 'Ver claves para esta parte'} ghost onPress={() => setShowKeys((x) => !x)} />
      </Row>
      {showKeys && (
        <Card>
          <Heading>Claves</Heading>
          <KeyList step={cfg.kind === 'writing' ? (part ? 'w2' : 'w1') : part ? 's2' : 's1'} />
        </Card>
      )}
      <View style={{ borderLeftWidth: 4, borderLeftColor: c.red, paddingLeft: 14, marginVertical: 14 }}>
        <Text style={{ color: c.text, fontSize: 18, lineHeight: 26, fontFamily: 'serif' }}>{hidden ? 'En el examen esta consigna solo se escucha. Toca Empezar y anota las dos opiniones.' : prompt}</Text>
        {hidden && <Button label="Ver el texto" ghost onPress={() => setShowPrompt(true)} style={{ marginTop: 10, alignSelf: 'flex-start' }} />}
      </View>

      <Text style={[styles.big, { color: phase === 'go' && clock.left <= 15 ? c.red : c.text, fontSize: 44 }]}>
        {formatClock(phase === 'idle' || phase === 'listen' ? times[0] : clock.left)}
      </Text>
      <Note>{phaseText}</Note>
      <Row>
        <Button label={phase === 'idle' ? 'Empezar' : 'Reiniciar tiempo'} ghost={phase !== 'idle'} disabled={busy} onPress={startTimer} />
      </Row>

      <Note style={{ marginTop: 14 }}>{cfg.inputHint}</Note>
      <TextInput
        multiline
        editable={!busy}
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
        <Button label="Otra consigna" ghost disabled={busy} onPress={() => reset(part)} />
      </Row>
      {busy && <ActivityIndicator style={{ marginTop: 16 }} />}
      {error ? <Body style={{ color: c.red, marginTop: 12 }}>{error}</Body> : null}
      {text.trim() ? (
        <ClaudeChat
          task={{ kind: cfg.kind, part: (part + 1) as 1 | 2, prompt, text }}
          disabled={busy}
          onResult={(r) => {
            stopAll();
            applyResult(r);
          }}
        />
      ) : null}
      {result && repeat ? <Note>Solo tu primera nota de esta consigna cuenta para tu promedio. Para sumar otra, usa Otra consigna.</Note> : null}
      {result && <GradeCard result={result} />}
      {result && checks.length > 0 && <KeyChecklist checks={checks} />}
      {result && result.errors.length > 0 ? <Button label="Practicar mis errores" ghost onPress={() => router.push('/recall?deck=err')} style={{ marginTop: 8 }} /> : null}
    </Screen>
  );
}
