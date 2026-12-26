import { View } from 'react-native';

import { Body, Card, Heading, Note, RichText, useTheme } from '@/src/components/ui';
import { SECTION_KEYS, SKILL_KEYS } from '@/src/data/keys';
import type { KeyCheck } from '@/src/lib/checks';
import type { ExamScores } from '@/src/lib/types';

/** Lista de claves de una sección. */
export function KeyList({ step, max }: { step: keyof ExamScores; max?: number }) {
  return (
    <>
      {SECTION_KEYS[step].slice(0, max).map((k, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 8, marginVertical: 5 }}>
          <Body>{i + 1}.</Body>
          <RichText text={k} style={{ flex: 1 }} />
        </View>
      ))}
    </>
  );
}

/** Qué claves cumplió tu respuesta y cómo lograr las que faltaron. */
export function KeyChecklist({ checks }: { checks: KeyCheck[] }) {
  const c = useTheme();
  return (
    <Card>
      <Heading>
        Claves del iTEP: {checks.filter((x) => x.ok).length} de {checks.length}
      </Heading>
      {[...checks].sort((a, b) => Number(a.ok) - Number(b.ok)).map(({ id, ok }) => (
        <View key={id} style={{ marginVertical: 5 }}>
          <Body style={{ fontWeight: '700', color: ok ? c.slate : c.red }}>
            {ok ? '✓' : '✗'} {SKILL_KEYS[id].title}
          </Body>
          {!ok && <Note>{SKILL_KEYS[id].tip}</Note>}
        </View>
      ))}
      <Note>La app busca palabras clave en tu texto, así que puede equivocarse. Tú revisa que contestaste todo lo que pedía la consigna.</Note>
    </Card>
  );
}
