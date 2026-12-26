import * as Speech from 'expo-speech';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { Bar, Body, Button, Heading, Note, Row, Screen, styles, Title, useTheme } from '@/src/components/ui';
import { BANK } from '@/src/data/grammar';
import { PHRASES } from '@/src/data/phrases';
import { registerActivity } from '@/src/lib/activity';
import { dayKey } from '@/src/lib/dates';
import { useProgress } from '@/src/lib/progress';
import { compareWords } from '@/src/lib/recall';
import { shuffle } from '@/src/lib/srs';

const SESSION = 5;

/** Oraciones completas de las frases clave y del banco. Sin números, porque se pueden escribir de dos formas. */
const SENTENCES = [
  ...PHRASES.map((x) => x.q.replace('___', x.a[0])),
  ...BANK.flatMap((x) => (x.k === 'c' && x.q.split('___').length === 2 ? [x.q.replace('___', x.o[x.a])] : [])),
].filter((s) => !/\d/.test(s));

export default function Dictation() {
  const c = useTheme();
  const { update } = useProgress();
  const [items] = useState(() => shuffle(SENTENCES).slice(0, SESSION));
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState(false);
  const [total, setTotal] = useState(0);

  useEffect(() => () => void Speech.stop(), []);

  if (i >= items.length)
    return (
      <Screen>
        <Title>Dictado terminado</Title>
        <Text style={[styles.big, { color: c.text }]}>{Math.round((total / items.length) * 100)}%</Text>
        <Body muted>de las palabras. Las que más se escapan suelen ser cortas: a, the, to, -s y -ed. Son justo las que baja el Grammar.</Body>
        <Row>
          <Button label="Volver" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        </Row>
      </Screen>
    );

  const sentence = items[i];
  const result = compareWords(sentence, typed);
  const play = (rate: number) => {
    Speech.stop();
    Speech.speak(sentence, { language: 'en-US', rate });
  };

  const next = () => {
    Speech.stop();
    const sum = total + result.pct;
    setTotal(sum);
    if (i === items.length - 1) {
      const today = dayKey();
      update((p) => registerActivity({ ...p, dictation: [...p.dictation, { d: today, pct: sum / items.length }].slice(-30) }, 'dict', today));
    }
    setTyped('');
    setChecked(false);
    setI((n) => n + 1);
  };

  return (
    <Screen>
      <Note>
        {i + 1} de {items.length}
      </Note>
      <Bar value={i / items.length} good />
      <Title style={{ marginTop: 14 }}>Escucha y escribe</Title>
      <Body muted>Repite el audio las veces que necesites. No importan las mayúsculas ni la puntuación.</Body>
      <Row>
        <Button label="Escuchar" onPress={() => play(0.95)} />
        <Button label="Más lento" ghost onPress={() => play(0.6)} />
      </Row>
      <TextInput
        key={i}
        multiline
        value={typed}
        onChangeText={setTyped}
        editable={!checked}
        accessibilityLabel="Lo que escuchaste"
        placeholder="Write what you hear"
        placeholderTextColor={c.muted}
        autoCorrect={false}
        spellCheck={false}
        style={[styles.input, { color: c.text, borderColor: c.line, minHeight: 90, marginVertical: 14 }]}
      />
      {!checked ? (
        <Button label="Revisar" disabled={!typed.trim()} onPress={() => setChecked(true)} />
      ) : (
        <View>
          <Heading>{result.pct === 1 ? '¡Perfecto!' : `${Math.round(result.pct * 100)}%`}</Heading>
          <Text style={{ fontSize: 18, lineHeight: 28, color: c.text }}>
            {result.words.map((w, k) => (
              <Text key={k} style={w.ok ? undefined : { color: c.red, fontWeight: '700', textDecorationLine: 'underline' }}>
                {w.word}{' '}
              </Text>
            ))}
          </Text>
          {result.pct < 1 && <Note>En rojo, lo que faltó o escribiste distinto. Escúchala otra vez mientras la lees.</Note>}
          <Button label={i + 1 < items.length ? 'Siguiente' : 'Ver resultado'} onPress={next} style={{ marginTop: 12 }} />
        </View>
      )}
    </Screen>
  );
}
