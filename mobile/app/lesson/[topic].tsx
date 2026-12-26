import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Body, Button, Card, RichText, Screen, Title } from '@/src/components/ui';
import { LESSONS, TOPICS } from '@/src/data/grammar';
import type { TopicId } from '@/src/lib/types';

export default function Lesson() {
  const { topic } = useLocalSearchParams<{ topic: TopicId }>();
  const rules = LESSONS[topic];
  if (!rules) return <Screen><Body>Tema no encontrado.</Body></Screen>;

  return (
    <Screen>
      <Stack.Screen options={{ title: TOPICS[topic] }} />
      <Title>{TOPICS[topic]}</Title>
      <Card highlight>
        {rules.map((r, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 8, marginVertical: 5 }}>
            <Body>•</Body>
            <RichText text={r} style={{ flex: 1 }} />
          </View>
        ))}
      </Card>
      <Button label="Practicar este tema" onPress={() => router.replace({ pathname: '/drill', params: { mode: topic } })} />
    </Screen>
  );
}
