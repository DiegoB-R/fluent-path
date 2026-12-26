import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Bar, Body, Button, Feedback, Note, Option, Row, Screen, styles, Title, useTheme } from '@/src/components/ui';
import { TOPICS } from '@/src/data/grammar';
import { registerActivity } from '@/src/lib/activity';
import { ApiError, generateGrammar } from '@/src/lib/api';
import { dayKey } from '@/src/lib/dates';
import { useProgress } from '@/src/lib/progress';
import { buildSession, scheduleReview, weakestTopics } from '@/src/lib/srs';
import { optionsOf, type GrammarItem } from '@/src/lib/types';

const LETTERS = 'ABCD';

export default function Drill() {
  const { mode = 'mix' } = useLocalSearchParams<{ mode?: string }>();
  const { progress, update } = useProgress();
  const c = useTheme();
  const [items, setItems] = useState<GrammarItem[] | null>(null);
  const [error, setError] = useState('');
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const started = useRef(false);

  // La sesión se arma una sola vez al abrir la pantalla, para que no cambie mientras contestas.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (mode !== 'gen') {
      setItems(buildSession(progress, mode, dayKey()));
      return;
    }
    generateGrammar(weakestTopics(progress).slice(0, 3))
      .then((generated) => {
        update((p) => ({ ...p, generated: [...p.generated, ...generated].slice(-60) }));
        setItems(generated);
      })
      .catch((e: unknown) => {
        const status = e instanceof ApiError ? e.status : 0;
        setError(
          status === 501
            ? 'La IA no está configurada en el servidor. Mientras tanto, practica con la mezcla del banco.'
            : e instanceof Error
              ? e.message
              : 'No se pudieron generar preguntas.',
        );
      });
  }, [mode, progress, update]);

  if (error)
    return (
      <Screen>
        <Title>No se pudieron generar</Title>
        <Body muted>{error}</Body>
        <Button label="Hacer la mezcla" onPress={() => router.replace('/drill?mode=mix')} style={{ marginTop: 14 }} />
      </Screen>
    );

  if (!items)
    return (
      <Screen>
        <ActivityIndicator style={{ marginTop: 40 }} />
        <Body muted style={{ textAlign: 'center', marginTop: 12 }}>
          Preparando tus preguntas…
        </Body>
      </Screen>
    );

  if (!items.length)
    return (
      <Screen>
        <Title>Nada pendiente</Title>
        <Body muted>No tienes errores por repasar hoy. Haz la mezcla para seguir avanzando.</Body>
        <Button label="Hacer la mezcla" onPress={() => router.replace('/drill?mode=mix')} style={{ marginTop: 14 }} />
      </Screen>
    );

  if (i >= items.length) {
    const pct = Math.round((score / items.length) * 100);
    return (
      <Screen>
        <Title>{pct >= 80 ? '¡Muy bien!' : pct >= 60 ? 'Vas bien' : 'A seguir practicando'}</Title>
        <Text style={[styles.big, { color: c.text }]}>
          {score}/{items.length}
        </Text>
        <Body muted>{pct}% de aciertos. Las que fallaste se guardaron en tu repaso y te van a volver a salir mañana.</Body>
        <Row>
          <Button label="Otra mezcla" onPress={() => router.replace(`/drill?mode=mix&r=${Date.now()}`)} />
          <Button label="Volver" ghost onPress={() => router.back()} />
        </Row>
      </Screen>
    );
  }

  const item = items[i];
  const options = optionsOf(item);

  const answer = (v: number) => {
    const ok = v === item.a;
    setPicked(v);
    if (ok) setScore((s) => s + 1);
    const today = dayKey();
    update((p) => {
      const t = p.topics[item.t] ?? { c: 0, n: 0 };
      const next = {
        ...p,
        topics: { ...p.topics, [item.t]: { c: t.c + (ok ? 1 : 0), n: t.n + 1 } },
        review: scheduleReview(p.review, item.id, ok, today),
      };
      return i === items.length - 1 ? registerActivity(next, mode === 'rev' ? 'rev' : 'mix', today) : next;
    });
  };

  const next = () => {
    setPicked(null);
    setI((n) => n + 1);
  };

  const state = (idx: number) =>
    picked == null ? 'idle' : idx === item.a ? 'right' : idx === picked ? 'wrong' : 'locked';

  return (
    <Screen>
      <Note>
        {i + 1} de {items.length} · {TOPICS[item.t] ?? 'Grammar'}
      </Note>
      <Bar value={i / items.length} good />
      <View style={{ marginVertical: 14 }}>
        {item.k === 'e' ? (
          <>
            <Note>Toca la parte subrayada que está mal.</Note>
            <Text style={{ color: c.text, fontSize: 18, lineHeight: 28 }}>
              {item.p.map((seg, j) => (
                <Text key={j}>
                  <Text style={{ textDecorationLine: 'underline' }}>{seg}</Text>
                  <Text style={{ color: c.slate, fontWeight: '700', fontSize: 13 }}> {LETTERS[j]} </Text>
                </Text>
              ))}
            </Text>
          </>
        ) : (
          <Text style={{ color: c.text, fontSize: 18, lineHeight: 28 }}>{item.q.replace('___', '______')}</Text>
        )}
      </View>
      {options.map((o, idx) => (
        <Option key={idx} index={idx} label={o} state={state(idx)} onPress={() => answer(idx)} />
      ))}
      {picked != null && (
        <>
          <Feedback
            ok={picked === item.a}
            title={picked === item.a ? '¡Correcto!' : `Casi. La correcta es ${LETTERS[item.a]}) ${options[item.a]}`}
            text={item.e}
          />
          <Button label={i + 1 < items.length ? 'Siguiente' : 'Ver resultado'} onPress={next} style={{ marginTop: 14 }} />
        </>
      )}
    </Screen>
  );
}
