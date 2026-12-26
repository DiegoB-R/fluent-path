import { router } from 'expo-router';
import { Pressable } from 'react-native';

import { Bar, Body, Button, Note, Row, Screen, Title, useTheme } from '@/src/components/ui';
import { TOPICS } from '@/src/data/grammar';
import { dayKey } from '@/src/lib/dates';
import { useProgress } from '@/src/lib/progress';
import { accuracy, dueItems } from '@/src/lib/srs';
import type { TopicId } from '@/src/lib/types';

export default function Grammar() {
  const { progress } = useProgress();
  const c = useTheme();
  const due = dueItems(progress, dayKey()).length;

  return (
    <Screen>
      <Title>Grammar</Title>
      <Body muted>Elige un tema: primero la mini lección y luego sus preguntas. O haz la mezcla, que se enfoca en lo que más fallas.</Body>
      <Row>
        <Button label="Mezcla de 10" onPress={() => router.push('/drill?mode=mix')} />
        <Button label={`Repaso (${due})`} ghost onPress={() => router.push('/drill?mode=rev')} />
        <Button label="10 nuevas con IA" ghost onPress={() => router.push('/drill?mode=gen')} />
      </Row>
      {(Object.keys(TOPICS) as TopicId[]).map((t) => {
        const a = accuracy(progress, t);
        return (
          <Pressable
            key={t}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/lesson/[topic]', params: { topic: t } })}
            style={({ pressed }) => ({ borderWidth: 1.5, borderColor: c.line, borderRadius: 12, padding: 14, marginTop: 10, opacity: pressed ? 0.8 : 1 })}>
            <Body style={{ fontWeight: '700' }}>{TOPICS[t]}</Body>
            <Note>{a == null ? 'Sin practicar' : `${Math.round(a * 100)}% de aciertos`}</Note>
            <Bar value={a} good={a != null && a >= 0.75} />
          </Pressable>
        );
      })}
    </Screen>
  );
}
