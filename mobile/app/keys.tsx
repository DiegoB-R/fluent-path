import { router } from 'expo-router';
import { View } from 'react-native';

import { KeyList } from '@/src/components/Keys';
import { Bar, Body, Button, Card, Heading, Note, Screen, Title } from '@/src/components/ui';
import { SKILL_KEYS } from '@/src/data/keys';
import { EXAM, weakSections } from '@/src/lib/exam';
import { weakKeys } from '@/src/lib/guide';
import { useProgress } from '@/src/lib/progress';

/** Consejos para subir el score: primero lo que más fallas y luego las claves de cada sección. */
export default function Keys() {
  const { progress } = useProgress();
  const weak = weakKeys(progress).slice(0, 4);
  const exam = progress.exams.at(-1);
  const order = exam ? weakSections(exam) : [];
  const sections = [...EXAM].sort((a, b) => (order.indexOf(a.key) + 1 || 99) - (order.indexOf(b.key) + 1 || 99));

  return (
    <Screen>
      <Title>Claves para subir tu score</Title>
      <Card highlight>
        <Heading>Lo que más te falla</Heading>
        {weak.length ? (
          weak.map(({ id, pct }) => (
            <View key={id} style={{ marginVertical: 8 }}>
              <Body style={{ fontWeight: '700' }}>
                {SKILL_KEYS[id].title} · {Math.round(pct * 100)}%
              </Body>
              <Bar value={pct} />
              <Note>{SKILL_KEYS[id].tip}</Note>
              <Button label="Practicarlo" ghost onPress={() => router.push(SKILL_KEYS[id].href)} style={{ marginTop: 4 }} />
            </View>
          ))
        ) : (
          <Note>Aún no hay suficientes datos, o vas arriba de 75% en todo. Aparece aquí cuando practicas Reading, Listening, Writing o Speaking al menos 3 veces.</Note>
        )}
      </Card>
      {order.length > 0 && <Note>Las secciones van en orden: primero las más bajas de tu último simulacro.</Note>}
      {sections.map((s) => (
        <Card key={s.key}>
          <Heading>{s.title}</Heading>
          <Note>{s.info}</Note>
          <KeyList step={s.key} />
        </Card>
      ))}
    </Screen>
  );
}
