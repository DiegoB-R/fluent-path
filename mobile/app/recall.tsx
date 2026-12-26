import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { Bar, Body, Button, Feedback, Note, Row, Screen, styles, Title, useTheme } from '@/src/components/ui';
import { PHRASES } from '@/src/data/phrases';
import { registerActivity } from '@/src/lib/activity';
import { dayKey } from '@/src/lib/dates';
import { useProgress } from '@/src/lib/progress';
import { isAccepted, pickCards, scheduleCard } from '@/src/lib/recall';
import type { Progress } from '@/src/lib/types';

type Item = { id: string; before: string; wrong: string; after: string; hint: string; answers: string[]; note: string };

const SESSION = 8;

function buildItems(p: Progress, deck: 'phr' | 'err'): Item[] {
  const today = dayKey();
  if (deck === 'err') {
    const ids = pickCards(p.mistakes.map((m) => m.id), p.cards, today, SESSION);
    return p.mistakes
      .filter((m) => ids.includes(m.id))
      .map((m) => ({ id: m.id, before: m.before, wrong: m.original, after: m.after, hint: '', answers: [m.correction], note: m.why }));
  }
  return pickCards(PHRASES.map((x) => x.id), p.cards, today, SESSION, true).map((id) => {
    const x = PHRASES.find((y) => y.id === id)!;
    const [before, after] = x.q.split('___');
    return { id, before, wrong: '', after, hint: x.es, answers: x.a, note: x.n };
  });
}

/** Práctica escribiendo la respuesta: frases clave ('phr') o tus propios errores ('err'). */
export default function Recall() {
  const { deck: raw } = useLocalSearchParams<{ deck?: string }>();
  const deck = raw === 'err' ? 'err' : 'phr';
  const { progress, update } = useProgress();
  const c = useTheme();
  // La sesión se arma una sola vez para que no cambie mientras contestas.
  const [items] = useState(() => buildItems(progress, deck));
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const header = <Stack.Screen options={{ title: deck === 'err' ? 'Mis errores' : 'Frases clave' }} />;

  if (!items.length)
    return (
      <Screen>
        {header}
        <Title>Nada por corregir hoy</Title>
        <Body muted>
          {progress.mistakes.length
            ? 'Ya repasaste tus errores. Te van a volver a salir en unos días.'
            : 'Cuando califiques un Writing o Speaking, tus errores aparecen aquí para que los practiques.'}
        </Body>
        <Row>
          <Button label="Practicar frases" onPress={() => router.replace('/recall?deck=phr')} />
          <Button label="Escribir un texto" ghost onPress={() => router.replace('/writing')} />
        </Row>
      </Screen>
    );

  if (i >= items.length)
    return (
      <Screen>
        {header}
        <Title>Sesión terminada</Title>
        <Text style={[styles.big, { color: c.text }]}>
          {score}/{items.length}
        </Text>
        <Body muted>Las que fallaste vuelven mañana. Las que acertaste vuelven cada vez más espaciadas.</Body>
        <Row>
          <Button label="Volver" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        </Row>
      </Screen>
    );

  const item = items[i];
  const ok = isAccepted(typed, item.answers);

  const next = (correct: boolean) => {
    const today = dayKey();
    update((p) => {
      const saved = { ...p, cards: scheduleCard(p.cards, item.id, correct, today) };
      return i === items.length - 1 ? registerActivity(saved, deck, today) : saved;
    });
    if (correct) setScore((s) => s + 1);
    setTyped('');
    setChecked(false);
    setI((n) => n + 1);
  };

  return (
    <Screen>
      {header}
      <Note>
        {i + 1} de {items.length}
      </Note>
      <Bar value={i / items.length} good />
      <Note style={{ marginTop: 14 }}>{deck === 'err' ? 'Tú escribiste esto. Corrige la parte en rojo.' : 'Escribe en inglés lo que falta.'}</Note>
      <Text style={{ color: c.text, fontSize: 19, lineHeight: 30 }}>
        {item.before}
        <Text style={{ color: c.red, fontWeight: '700' }}>{item.wrong || '______'}</Text>
        {item.after}
      </Text>
      {item.hint ? <Note>{item.hint}</Note> : null}
      <TextInput
        key={item.id}
        autoFocus
        value={typed}
        onChangeText={setTyped}
        editable={!checked}
        onSubmitEditing={() => typed.trim() && setChecked(true)}
        accessibilityLabel="Tu respuesta"
        placeholder="Tu respuesta"
        placeholderTextColor={c.muted}
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        style={[styles.input, { color: c.text, borderColor: c.line, marginVertical: 12 }]}
      />
      {!checked ? (
        <Row style={{ marginTop: 0 }}>
          <Button label="Revisar" disabled={!typed.trim()} onPress={() => setChecked(true)} />
          <Button label="No sé" ghost onPress={() => setChecked(true)} />
        </Row>
      ) : (
        <View>
          <Feedback ok={ok} title={ok ? '¡Correcto!' : `Respuesta: ${item.answers[0]}`} text={item.note} />
          {item.answers.length > 1 && <Note>También se acepta: {item.answers.slice(1).join(', ')}</Note>}
          <Row>
            <Button label="Siguiente" onPress={() => next(ok)} />
            {!ok && typed.trim() ? <Button label="La mía también es válida" ghost onPress={() => next(true)} /> : null}
          </Row>
        </View>
      )}
    </Screen>
  );
}
