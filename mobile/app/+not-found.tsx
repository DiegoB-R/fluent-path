import { router, Stack } from 'expo-router';

import { Body, Button, Screen, Title } from '@/src/components/ui';

export default function NotFoundScreen() {
  return (
    <Screen>
      <Stack.Screen options={{ title: 'No encontrada' }} />
      <Title>Esta pantalla no existe</Title>
      <Body muted>Regresa al inicio para seguir estudiando.</Body>
      <Button label="Ir a Hoy" onPress={() => router.replace('/')} style={{ marginTop: 14 }} />
    </Screen>
  );
}
