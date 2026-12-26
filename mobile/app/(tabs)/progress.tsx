import { useState } from 'react';
import { View } from 'react-native';

import { Bar, Body, Button, Card, Heading, Note, Row, Screen, Title, useTheme } from '@/src/components/ui';
import { TOPICS } from '@/src/data/grammar';
import { liveStreak } from '@/src/lib/activity';
import { parseBackup, serializeBackup } from '@/src/lib/backup';
import { openBackup, saveBackup } from '@/src/lib/backupFile';
import { confirmDestructive } from '@/src/lib/confirm';
import { addDays, dayKey } from '@/src/lib/dates';
import { B2_LEVEL, cefr, recentAverage } from '@/src/lib/levels';
import { useProgress } from '@/src/lib/progress';
import { accuracy } from '@/src/lib/srs';
import { PHRASES } from '@/src/data/phrases';
import type { TopicId } from '@/src/lib/types';

function LevelRow({ label, value }: { label: string; value: number | null }) {
  return (
    <View style={{ marginVertical: 8 }}>
      <Body>
        <Body style={{ fontWeight: '700' }}>{label}</Body> · {value == null ? 'sin datos' : `${value.toFixed(1)} (${cefr(value)})`}
      </Body>
      <Bar value={value == null ? null : value / 6} good={value != null && value >= B2_LEVEL} marker={B2_LEVEL / 6} />
    </View>
  );
}

function PctRow({ label, value }: { label: string; value: number | null }) {
  return (
    <View style={{ marginVertical: 8 }}>
      <Body>
        <Body style={{ fontWeight: '700' }}>{label}</Body> · {value == null ? 'sin datos' : `${Math.round(value * 100)}%`}
      </Body>
      <Bar value={value} good={value != null && value >= 0.75} />
    </View>
  );
}

export default function ProgressScreen() {
  const { progress, reset, update } = useProgress();
  const c = useTheme();
  const today = dayKey();
  const streak = liveStreak(progress, today);
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13));
  const practice = (m: 'read' | 'listen') => {
    const last = progress.practice.filter((p) => p.m === m).slice(-5);
    const n = last.reduce((s, p) => s + p.n, 0);
    return n ? last.reduce((s, p) => s + p.c, 0) / n : null;
  };

  const [backupMsg, setBackupMsg] = useState('');
  const dictation = progress.dictation.slice(-5);
  const learned = PHRASES.filter((x) => progress.cards.some((k) => k.id === x.id && k.box >= 3)).length;

  const exportProgress = async () => {
    setBackupMsg('');
    try {
      await saveBackup(`fluent-path-${today}.json`, serializeBackup(progress, today));
    } catch (e) {
      setBackupMsg(e instanceof Error ? e.message : 'No se pudo exportar.');
    }
  };

  const importProgress = async () => {
    setBackupMsg('');
    try {
      const text = await openBackup();
      if (text == null) return;
      const backup = parseBackup(text);
      const from = backup.date ? ` del ${backup.date.split('-').reverse().join('/')}` : '';
      confirmDestructive('¿Importar este respaldo?', `Tu progreso actual se reemplaza por el respaldo${from}. No se puede deshacer.`, 'Importar', () => {
        update(() => backup.progress);
        setBackupMsg('Listo, tu progreso se importó.');
      });
    } catch (e) {
      setBackupMsg(e instanceof Error ? e.message : 'No se pudo importar.');
    }
  };

  return (
    <Screen>
      <Title>Tu progreso</Title>
      <Card>
        <Heading>
          Racha: {streak} {streak === 1 ? 'día' : 'días'}
        </Heading>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {days.map((k) => (
            <View key={k} style={{ flex: 1, height: 22, borderRadius: 4, backgroundColor: progress.days[k] ? c.slate : c.line }} />
          ))}
        </View>
        <Note>Últimos 14 días</Note>
      </Card>
      <Card>
        <Heading>Writing y Speaking</Heading>
        <Note>Promedio de tus últimos 3 intentos. La línea marca el B2.</Note>
        <LevelRow label="Writing" value={recentAverage(progress.writing)} />
        <LevelRow label="Speaking" value={recentAverage(progress.speaking)} />
      </Card>
      <Card>
        <Heading>Grammar por tema</Heading>
        {(Object.keys(TOPICS) as TopicId[]).map((t) => (
          <PctRow key={t} label={TOPICS[t]} value={accuracy(progress, t)} />
        ))}
        <Note>{progress.review.length} preguntas en tu repaso.</Note>
      </Card>
      <Card>
        <Heading>Reading y Listening</Heading>
        <PctRow label="Reading" value={practice('read')} />
        <PctRow label="Listening" value={practice('listen')} />
        <PctRow label="Dictado" value={dictation.length ? dictation.reduce((s, x) => s + x.pct, 0) / dictation.length : null} />
      </Card>
      <Card>
        <Heading>Frases y errores</Heading>
        <PctRow label={`Frases dominadas (${learned} de ${PHRASES.length})`} value={learned / PHRASES.length} />
        <Note>{progress.mistakes.length} errores tuyos guardados para practicar.</Note>
      </Card>
      <Card>
        <Heading>Respaldo</Heading>
        <Note>Guarda una copia por si cambias de celular o borras la app. Importar reemplaza lo que tengas aquí.</Note>
        <Row>
          <Button label="Exportar" ghost onPress={exportProgress} />
          <Button label="Importar" ghost onPress={importProgress} />
        </Row>
        {backupMsg ? <Body style={{ marginTop: 10 }}>{backupMsg}</Body> : null}
      </Card>
      <Note>Tus niveles y resultados se guardan solo en este dispositivo. Nadie más los ve.</Note>
      <Button
        label="Borrar mi progreso"
        ghost
        style={{ marginTop: 12 }}
        onPress={() =>
          confirmDestructive('¿Borrar tu progreso?', 'Se borran tu racha, tu punto de partida, tus resultados y tu repaso. No se puede deshacer.', 'Borrar', reset)
        }
      />
    </Screen>
  );
}
