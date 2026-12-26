import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Body, Button, Card, Heading, Note, Pill, Screen, Title, useTheme } from '@/src/components/ui';
import { ACTS } from '@/src/data/acts';
import { liveStreak } from '@/src/lib/activity';
import { dayKey } from '@/src/lib/dates';
import { studyAdvice } from '@/src/lib/guide';
import { currentWeek, dayTasks, daysBetween, openTasks, PHASES, showDate } from '@/src/lib/plan';
import { useProgress } from '@/src/lib/progress';
import { dueItems } from '@/src/lib/srs';
import { SKILLS, type ActivityKind } from '@/src/lib/types';

export default function Today() {
  const { progress } = useProgress();
  const c = useTheme();
  const { baseline } = progress;
  const today = dayKey();
  const doneToday = progress.days[today] ?? [];
  const due = dueItems(progress, today).length;
  const { goal } = progress;
  const left = goal ? daysBetween(today, goal.exam) : null;
  const week = currentWeek(progress, today);
  const tasks = openTasks(progress, dayTasks(progress, week, today), today, due);
  const minutes = tasks.reduce((n, t) => n + t.min, 0);
  const advice = studyAdvice(progress, today);
  const streak = liveStreak(progress, today);
  const others = (Object.keys(ACTS) as ActivityKind[]).filter((k) => !tasks.some((t) => t.act === k));

  return (
    <Screen>
      <Note>
        Racha: {streak} {streak === 1 ? 'día' : 'días'}
      </Note>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/plan')}
        style={({ pressed }) => ({ borderWidth: 1.5, borderColor: c.line, borderRadius: 12, padding: 14, marginVertical: 8, opacity: pressed ? 0.7 : 1 })}>
        <Body style={{ fontWeight: '700' }}>
          {left == null ? '¿Cuándo es tu examen? →' : left > 0 ? `${left === 1 ? 'Falta 1 día' : `Faltan ${left} días`} para tu examen →` : left === 0 ? '¡Hoy es tu examen! →' : 'Tu examen ya pasó →'}
        </Body>
        <Note>
          {week
            ? `Semana ${week.n} de ${week.total} · ${PHASES[week.phase].title} · ${showDate(goal!.exam)}`
            : left == null
              ? 'Pon la fecha y te armo un plan semana por semana.'
              : 'Pon una fecha nueva para armar otro plan.'}
        </Note>
      </Pressable>
      <Title>{tasks.length ? 'Hoy toca' : left === 0 ? '¡Mucho éxito!' : 'Hoy descansa'}</Title>
      <Body muted>{tasks.length ? `Unos ${minutes} minutos.` : 'Ya hiciste el trabajo. Duerme bien, y lleva tu identificación, papel y pluma si te los permiten.'}</Body>

      {tasks.map((t) => {
        const done = doneToday.includes(t.act);
        return (
          <Card key={t.act} highlight={!done}>
            <Heading>
              {done ? '✓ ' : ''}
              {t.label}
            </Heading>
            <Note>{t.hint}</Note>
            <Button label={done ? 'Hacer otra vez' : 'Empezar'} ghost={done} onPress={() => router.push(t.href as Href)} style={{ marginTop: 10 }} />
          </Card>
        );
      })}

      <Card>
          <Heading>{advice.length ? 'Tu guía: lo que más te conviene' : 'Vas al día'}</Heading>
          {advice.map((a, i) => (
            <Pressable
              key={a.title}
              accessibilityRole="button"
              onPress={() => router.push(a.href as Href)}
              style={({ pressed }) => ({ paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: c.line, opacity: pressed ? 0.7 : 1 })}>
              <Body style={{ fontWeight: '700' }}>
                {i + 1}. {a.title} →
              </Body>
              <Note>{a.why}</Note>
            </Pressable>
          ))}
          <Button label="Claves para subir tu score" ghost onPress={() => router.push('/keys')} style={{ marginTop: 10 }} />
        </Card>

      <Heading style={{ marginTop: 18 }}>También puedes</Heading>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {others.map((k) => (
          <Pressable
            key={k}
            accessibilityRole="button"
            onPress={() => router.push(ACTS[k].href as Href)}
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
          Meta: B2 en todo (3.5 o más).
        </Note>
      </Card>
    </Screen>
  );
}
