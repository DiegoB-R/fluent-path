import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Body, Button, Card, Heading, Note, Pill, Screen, Title, useTheme } from '@/src/components/ui';
import { TOPICS } from '@/src/data/grammar';
import { liveStreak, planActivities } from '@/src/lib/activity';
import { dayKey } from '@/src/lib/dates';
import { useProgress } from '@/src/lib/progress';
import { accuracy, dueItems, weakestTopics } from '@/src/lib/srs';
import { SKILLS, type ActivityKind } from '@/src/lib/types';

/** Plan semanal: domingo = 0. Grammar casi diario porque es el punto más débil. */
const PLAN: { title: string; text: string; acts: ActivityKind[] }[] = [
  { title: 'Repaso', text: 'Repasa tus errores de la semana.', acts: ['rev'] },
  { title: 'Grammar + Writing', text: 'Gramática y un texto corto.', acts: ['mix', 'phr', 'w'] },
  { title: 'Grammar + Speaking', text: 'Gramática y una respuesta hablada.', acts: ['mix', 'phr', 's'] },
  { title: 'Grammar + Writing', text: 'Gramática y un ensayo.', acts: ['mix', 'phr', 'w'] },
  { title: 'Grammar + Speaking', text: 'Gramática y una respuesta hablada.', acts: ['mix', 'phr', 's'] },
  { title: 'Grammar + Writing', text: 'Gramática y un texto corto.', acts: ['mix', 'phr', 'w'] },
  { title: 'Reading + Listening', text: 'Mantén tus secciones fuertes.', acts: ['read', 'listen', 'dict'] },
];

const ACTS: Record<ActivityKind, { label: string; hint: string; href: Href }> = {
  mix: { label: 'Mezcla de Grammar', hint: '10 preguntas en tus temas más débiles', href: '/drill?mode=mix' },
  rev: { label: 'Repaso', hint: 'Tus errores pendientes', href: '/drill?mode=rev' },
  w: { label: 'Writing', hint: 'Escribe y recibe correcciones', href: '/writing' },
  s: { label: 'Speaking', hint: 'Habla con cronómetro', href: '/speaking' },
  read: { label: 'Reading', hint: 'Un texto con preguntas', href: '/practice/read' },
  listen: { label: 'Listening', hint: 'Un audio con preguntas', href: '/practice/listen' },
  phr: { label: 'Frases clave', hint: 'Conectores y estructuras: escríbelos tú', href: '/recall?deck=phr' },
  err: { label: 'Mis errores', hint: 'Corrige lo que fallaste al escribir o hablar', href: '/recall?deck=err' },
  dict: { label: 'Dictado', hint: 'Escucha y escribe 5 oraciones', href: '/dictation' },
  mock: { label: 'Simulacro', hint: 'Examen completo, unos 80 minutos', href: '/mock' },
};

export default function Today() {
  const { progress } = useProgress();
  const c = useTheme();
  const { baseline } = progress;
  const today = dayKey();
  const plan = PLAN[new Date().getDay()];
  const doneToday = progress.days[today] ?? [];
  const due = dueItems(progress, today).length;
  const acts = planActivities(plan.acts, doneToday, due);
  const noReview = plan.acts.includes('rev') && !acts.includes('rev');
  const weak = weakestTopics(progress).slice(0, 2);
  const streak = liveStreak(progress, today);
  const others = (Object.keys(ACTS) as ActivityKind[]).filter((k) => !acts.includes(k));

  return (
    <Screen>
      <Note>
        Racha: {streak} {streak === 1 ? 'día' : 'días'}
      </Note>
      <Title>Hoy toca: {plan.title}</Title>
      <Body muted>{noReview ? 'No tienes errores pendientes, así que hoy haz la mezcla.' : plan.text} Unos 30 minutos.</Body>

      {acts.map((k) => {
        const done = doneToday.includes(k);
        return (
          <Card key={k} highlight={!done}>
            <Heading>
              {done ? '✓ ' : ''}
              {ACTS[k].label}
            </Heading>
            <Note>{ACTS[k].hint}</Note>
            <Button label={done ? 'Hacer otra vez' : 'Empezar'} ghost={done} onPress={() => router.push(ACTS[k].href)} style={{ marginTop: 10 }} />
          </Card>
        );
      })}

      <Heading style={{ marginTop: 18 }}>También puedes</Heading>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {others.map((k) => (
          <Pressable
            key={k}
            accessibilityRole="button"
            onPress={() => router.push(ACTS[k].href)}
            style={{ flexBasis: '47%', flexGrow: 1, borderWidth: 1.5, borderColor: c.line, borderRadius: 12, padding: 14, minHeight: 84 }}>
            <Body style={{ fontWeight: '700' }}>{ACTS[k].label}</Body>
            <Note>{k === 'rev' ? `${due} pendientes` : ACTS[k].hint}</Note>
          </Pressable>
        ))}
      </View>

      <Card>
        <Heading>Tu punto de partida</Heading>
        {baseline ? (
          <>
            <Note>Actualizado el {baseline.d.split('-').reverse().join('/')}</Note>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>
              {SKILLS.filter((s) => baseline.levels[s]).map((s) => (
                <Pill key={s}>
                  {s}: {baseline.levels[s]}
                </Pill>
              ))}
            </View>
          </>
        ) : (
          <Note>¿Ya hiciste un examen o simulacro? Agrega tus niveles. Solo tú los ves.</Note>
        )}
        <Button label={baseline ? 'Editar mis niveles' : 'Agregar mis niveles'} ghost onPress={() => router.push('/baseline')} style={{ marginVertical: 8 }} />
        <Note>
          Meta: B2 en todo (3.5 o más). Temas a reforzar:{' '}
          {weak.map((t) => {
            const a = accuracy(progress, t);
            return `${TOPICS[t]} (${a == null ? 'sin practicar' : Math.round(a * 100) + '%'})`;
          }).join(' y ')}
          .
        </Note>
      </Card>
    </Screen>
  );
}
