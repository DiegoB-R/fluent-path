import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Body, Button, Card, Feedback, Heading, Note, Option, Row, Screen, Title, useTheme } from '@/src/components/ui';
import { SKILL_KEYS } from '@/src/data/keys';
import { registerActivity } from '@/src/lib/activity';
import { dayKey } from '@/src/lib/dates';
import { transcript } from '@/src/lib/lines';
import { loadPassages, localPassages, PARTS, recordSkills } from '@/src/lib/passages';
import { useProgress } from '@/src/lib/progress';
import { speak } from '@/src/lib/speak';
import type { Passage } from '@/src/lib/types';

type Audio = 'playing' | 'done' | 'failed';

export default function Practice() {
  const params = useLocalSearchParams<{ mode: string; part?: string }>();
  const mode: 'read' | 'listen' = params.mode === 'listen' ? 'listen' : 'read';
  const { progress, update } = useProgress();
  const c = useTheme();
  // Cada práctica avanza al siguiente texto y, si no eliges, a la siguiente parte.
  const [round] = useState(() => progress.practice.filter((x) => x.m === mode).length);
  const parts = PARTS[mode];
  const current = parts.find((x) => String(x.part) === params.part) ?? parts[round % parts.length];
  const [list, setList] = useState<Passage[] | null>(null);
  const [offline, setOffline] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [audio, setAudio] = useState<Record<number, Audio>>({});
  const saved = useRef(false);
  const cancel = useRef<(() => void) | null>(null);

  useEffect(() => {
    let alive = true;
    // Se divide entre las partes para que al rotar solo no se salte textos.
    loadPassages(localPassages(mode, current.part, params.part ? round : Math.floor(round / parts.length))).then((r) => {
      if (!alive) return;
      setList(r.list);
      setOffline(r.offline);
    });
    return () => {
      alive = false;
      cancel.current?.();
    };
  }, [mode, current.part]);

  const all = (list ?? []).flatMap((p, i) => p.qs.map((q, j) => ({ q, picked: answers[`${i}-${j}`] })));
  const finished = all.length > 0 && all.every((x) => x.picked != null);
  const correct = all.filter((x) => x.picked === x.q.a).length;

  useEffect(() => {
    if (!finished || saved.current) return;
    saved.current = true;
    update((p) =>
      registerActivity(
        recordSkills({ ...p, practice: [...p.practice, { d: dayKey(), m: mode, c: correct, n: all.length }].slice(-40) }, all.map((x) => ({ id: x.q.k, ok: x.picked === x.q.a }))),
        mode,
      ),
    );
  }, [finished]);

  const open = (part: number) => router.replace({ pathname: '/practice/[mode]', params: { mode, part: String(part), r: String(Date.now()) } });
  const play = (i: number) => {
    setAudio((a) => ({ ...a, [i]: 'playing' }));
    cancel.current = speak(list![i].text, (ok) => setAudio((a) => ({ ...a, [i]: ok ? 'done' : 'failed' })));
  };
  const busy = Object.values(audio).includes('playing');

  return (
    <Screen>
      <Stack.Screen options={{ title: mode === 'read' ? 'Reading' : 'Listening' }} />
      <Row style={{ marginTop: 0 }}>
        {parts.map((x) => (
          <Button key={x.part} label={x.label} ghost={x.part !== current.part} onPress={() => open(x.part)} />
        ))}
      </Row>
      {!list ? (
        <>
          <ActivityIndicator style={{ marginTop: 40 }} />
          <Body muted style={{ textAlign: 'center', marginTop: 12 }}>
            Preparando tu {mode === 'read' ? 'lectura' : 'audio'}…
          </Body>
        </>
      ) : (
        <>
          <Note>
            {mode === 'read'
              ? 'Antes de contestar, pregúntate: de qué habla, quién aparece y qué problema o cambio hay.'
              : 'Toma notas: quién habla, qué relación tienen y qué problema hay. Cada audio suena una sola vez.'}
          </Note>
          {offline && <Note>Sin conexión con la IA: es contenido del banco de la app.</Note>}
          {list.map((p, i) => {
            const state = audio[i];
            const answered = p.qs.every((_, j) => answers[`${i}-${j}`] != null);
            return (
              <View key={i} style={{ marginBottom: 18 }}>
                <Title>{p.title}</Title>
                {mode === 'read' ? (
                  <View style={{ backgroundColor: c.panel, padding: 14, borderRadius: 10 }}>
                    {p.text.split(/\n+/).map((x, k) => (
                      <Body key={k} style={{ marginBottom: 10, fontFamily: 'serif', fontSize: 17, lineHeight: 26 }}>
                        {x}
                      </Body>
                    ))}
                  </View>
                ) : (
                  <Row style={{ marginTop: 4 }}>
                    <Button
                      label={state === 'playing' ? 'Reproduciendo…' : state === 'done' ? 'Audio terminado' : state === 'failed' ? 'Intentar otra vez' : 'Escuchar'}
                      disabled={busy || state === 'done'}
                      onPress={() => play(i)}
                    />
                  </Row>
                )}
                {state === 'failed' && <Note>No se pudo reproducir. Revisa que tu dispositivo tenga una voz en inglés.</Note>}
                {(mode === 'read' || state === 'done') &&
                  p.qs.map((q, j) => {
                    const picked = answers[`${i}-${j}`];
                    const ok = picked === q.a;
                    return (
                      <Card key={j}>
                        <Body style={{ fontWeight: '600', marginBottom: 10 }}>
                          {j + 1}. {q.q}
                        </Body>
                        {q.o.map((o, n) => (
                          <Option
                            key={n}
                            index={n}
                            label={o}
                            state={picked == null ? 'idle' : n === q.a ? 'right' : n === picked ? 'wrong' : 'locked'}
                            onPress={() => setAnswers((a) => ({ ...a, [`${i}-${j}`]: n }))}
                          />
                        ))}
                        {picked != null && <Feedback ok={ok} title={ok ? '¡Correcto!' : 'Casi.'} text={q.e} />}
                        {picked != null && !ok && q.k ? (
                          <Note>
                            Clave para {SKILL_KEYS[q.k].title.toLowerCase()}: {SKILL_KEYS[q.k].tip}
                          </Note>
                        ) : null}
                      </Card>
                    );
                  })}
                {mode === 'listen' && answered && (
                  <Card>
                    <Note>Transcripción</Note>
                    <Body>{transcript(p.text)}</Body>
                  </Card>
                )}
              </View>
            );
          })}
          {finished && (
            <Card highlight>
              <Heading>
                {correct}/{all.length} correctas
              </Heading>
              <Row>
                <Button label={`Otro ${mode === 'read' ? 'texto' : 'audio'}`} onPress={() => open(current.part)} />
                <Button label="Volver" ghost onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
              </Row>
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}
