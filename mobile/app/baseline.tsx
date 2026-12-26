import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Body, Button, Heading, Note, Row, Screen, Title, useTheme } from '@/src/components/ui';
import { dayKey } from '@/src/lib/dates';
import { useProgress } from '@/src/lib/progress';
import { CEFR_LEVELS, SKILLS, type Baseline } from '@/src/lib/types';

/** Cada persona captura sus propios niveles de partida. Se guardan solo en su dispositivo. */
export default function BaselineScreen() {
  const c = useTheme();
  const { progress, update } = useProgress();
  const [levels, setLevels] = useState<Baseline['levels']>(progress.baseline?.levels ?? {});
  const empty = !Object.values(levels).some(Boolean);

  const save = () => {
    update((p) => ({ ...p, baseline: empty ? null : { d: dayKey(), levels } }));
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <Screen>
      <Title>Tu punto de partida</Title>
      <Body muted>Elige los niveles de tu último examen o simulacro. Deja en blanco los que no sepas y toca otra vez un nivel para quitarlo.</Body>
      {SKILLS.map((skill) => (
        <View key={skill} style={{ marginTop: 16 }}>
          <Heading>{skill}</Heading>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {CEFR_LEVELS.map((level) => {
              const selected = levels[skill] === level;
              return (
                <Pressable
                  key={level}
                  accessibilityRole="button"
                  accessibilityLabel={`${skill} ${level}`}
                  accessibilityState={{ selected }}
                  onPress={() => setLevels((prev) => ({ ...prev, [skill]: selected ? undefined : level }))}
                  style={{ flex: 1, minHeight: 46, borderWidth: 1.5, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderColor: selected ? c.text : c.line, backgroundColor: selected ? c.text : 'transparent' }}>
                  <Text style={{ color: selected ? c.background : c.text, fontWeight: '600' }}>{level}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
      <Note style={{ marginTop: 16 }}>Tus niveles se guardan solo en este dispositivo. Nadie más los ve.</Note>
      <Row>
        <Button label="Guardar" disabled={empty && !progress.baseline} onPress={save} />
      </Row>
    </Screen>
  );
}
