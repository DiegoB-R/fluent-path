import { Text, View } from 'react-native';

import { Body, Card, Heading, Note, styles, useTheme } from '@/src/components/ui';
import { cefr } from '@/src/lib/levels';
import type { GradeResult } from '@/src/lib/types';

/** Resultado de Writing o Speaking: nivel, correcciones, consejos y versión mejorada. */
export function GradeCard({ result }: { result: GradeResult }) {
  const c = useTheme();
  return (
    <Card highlight>
      <Note>Nivel estimado {result.engine === 'rubric' ? '(corrector gratuito)' : result.engine === 'chat' ? '(chat de Claude)' : '(IA)'}</Note>
      <Text style={[styles.big, { color: c.text }]}>
        {result.level.toFixed(1)} · {cefr(result.level)}
      </Text>
      <Body>{result.summary}</Body>
      {result.provisional ? <Note>Nota provisional: no cuenta para tu promedio. Vuelve a calificar en un rato.</Note> : null}
      {result.errors.length > 0 && (
        <View style={{ marginTop: 14 }}>
          <Heading>Correcciones</Heading>
          {result.errors.map((e, i) => (
            <View key={i} style={{ marginBottom: 10 }}>
              <Body>
                <Text style={{ textDecorationLine: 'line-through', color: c.red }}>{e.original}</Text>
                {'  →  '}
                <Text style={{ color: c.slate, fontWeight: '700' }}>{e.correction}</Text>
              </Body>
              <Note>{e.why}</Note>
            </View>
          ))}
        </View>
      )}
      {result.tips.length > 0 && (
        <View style={{ marginTop: 10 }}>
          <Heading>Para subir de nivel</Heading>
          {result.tips.map((t, i) => (
            <Body key={i}>• {t}</Body>
          ))}
        </View>
      )}
      {result.improved ? (
        <View style={{ marginTop: 14 }}>
          <Heading>Versión mejorada</Heading>
          <View style={{ backgroundColor: c.panel, padding: 12, borderRadius: 10 }}>
            <Body>{result.improved}</Body>
          </View>
          <Note>Léela en voz alta y fíjate en los conectores y los tiempos verbales.</Note>
        </View>
      ) : null}
    </Card>
  );
}
