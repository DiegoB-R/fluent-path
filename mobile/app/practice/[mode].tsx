import * as Speech from 'expo-speech';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Body, Button, Card, Feedback, Heading, Note, Option, Row, Screen, Title, useTheme } from '@/src/components/ui';
import { PASSAGES } from '@/src/data/passages';
import { registerActivity } from '@/src/lib/activity';
import { generatePassage } from '@/src/lib/api';
import { dayKey } from '@/src/lib/dates';
import { useProgress } from '@/src/lib/progress';
import type { Passage } from '@/src/lib/types';

export default function Practice() {
  const { mode: raw } = useLocalSearchParams<{ mode: string }>();
  const mode: 'read' | 'listen' = raw === 'listen' ? 'listen' : 'read';
  const { update } = useProgress();
  const c = useTheme();
  const [passage, setPassage] = useState<Passage | null>(null);
  const [offline, setOffline] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [audio, setAudio] = useState<'idle' | 'playing' | 'done'>('idle');
  const saved = useRef(false);

  useEffect(() => {
    let alive = true;
    generatePassage(mode)
      .then((p) => alive && setPassage({ id: 'gen', mode, ...p }))
      .catch(() => {
        if (!alive) return;
        // Sin backend o sin IA: usa un texto del banco local.
        const pool = PASSAGES.filter((p) => p.mode === mode);
        setPassage(pool[Math.floor(Math.random() * pool.length)]);
        setOffline(true);
      });
    return () => {
      alive = false;
      Speech.stop();
    };
  }, [mode]);

  const qs = passage?.qs ?? [];
  const finished = qs.length > 0 && Object.keys(answers).length === qs.length;
  const correct = qs.filter((q, i) => answers[i] === q.a).length;

  useEffect(() => {
    if (!finished || saved.current) return;
    saved.current = true;
    update((p) =>
      registerActivity({ ...p, practice: [...p.practice, { d: dayKey(), m: mode, c: correct, n: qs.length }].slice(-40) }, mode),
    );
  }, [finished, correct, mode, qs.length, update]);

  if (!passage)
    return (
      <Screen>
        <ActivityIndicator style={{ marginTop: 40 }} />
        <Body muted style={{ textAlign: 'center', marginTop: 12 }}>
          Preparando tu {mode === 'read' ? 'lectura' : 'audio'}…
        </Body>
      </Screen>
    );

  const play = () => {
    setAudio('playing');
    Speech.stop();
    Speech.speak(passage.text, { language: 'en-US', rate: 0.95, onDone: () => setAudio('done'), onStopped: () => setAudio('done'), onError: () => setAudio('done') });
  };

  const showQuestions = mode === 'read' || audio === 'done';

  return (
    <Screen>
      <Stack.Screen options={{ title: mode === 'read' ? 'Reading' : 'Listening' }} />
      <Note>{mode === 'read' ? 'Lee y contesta. Busca en el texto la frase que justifica cada respuesta.' : 'Escucha una sola vez y contesta.'}</Note>
      {offline && <Note>Sin conexión con la IA: es un texto del banco de la app.</Note>}
      <Title>{passage.title}</Title>

      {mode === 'read' ? (
        <View style={{ backgroundColor: c.panel, padding: 14, borderRadius: 10 }}>
          {passage.text.split(/\n+/).map((p, i) => (
            <Body key={i} style={{ marginBottom: 10, fontFamily: 'serif', fontSize: 17, lineHeight: 26 }}>
              {p}
            </Body>
          ))}
        </View>
      ) : (
        <Row style={{ marginTop: 4 }}>
          <Button label={audio === 'playing' ? 'Reproduciendo…' : audio === 'done' ? 'Audio terminado' : 'Escuchar'} disabled={audio !== 'idle'} onPress={play} />
        </Row>
      )}

      {showQuestions &&
        qs.map((q, i) => {
          const picked = answers[i];
          return (
            <Card key={i}>
              <Body style={{ fontWeight: '600', marginBottom: 10 }}>
                {i + 1}. {q.q}
              </Body>
              {q.o.map((o, j) => (
                <Option
                  key={j}
                  index={j}
                  label={o}
                  state={picked == null ? 'idle' : j === q.a ? 'right' : j === picked ? 'wrong' : 'locked'}
                  onPress={() => setAnswers((a) => ({ ...a, [i]: j }))}
                />
              ))}
              {picked != null && <Feedback ok={picked === q.a} title={picked === q.a ? '¡Correcto!' : 'Casi.'} text={q.e} />}
            </Card>
          );
        })}

      {finished && (
        <Card highlight>
          <Heading>
            {correct}/{qs.length} correctas
          </Heading>
          {mode === 'listen' && (
            <>
              <Note>Transcripción del audio:</Note>
              <Body>{passage.text}</Body>
            </>
          )}
          <Row>
            <Button label={`Otro ${mode === 'read' ? 'texto' : 'audio'}`} onPress={() => router.replace({ pathname: '/practice/[mode]', params: { mode, r: String(Date.now()) } })} />
            <Button label="Volver" ghost onPress={() => router.back()} />
          </Row>
        </Card>
      )}
    </Screen>
  );
}
