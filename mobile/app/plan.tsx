import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Bar, Body, Button, Card, Heading, Note, Row, Screen, styles, Title, useTheme } from '@/src/components/ui';
import { ACTS } from '@/src/data/acts';
import { TOPICS } from '@/src/data/grammar';
import { SKILL_KEYS } from '@/src/data/keys';
import { addDays, dayKey } from '@/src/lib/dates';
import { buildWeeks, currentWeek, dayTasks, daysBetween, parseExamDate, PHASES, showDate, weekFocus, weekTargets } from '@/src/lib/plan';
import { useProgress } from '@/src/lib/progress';

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

/** Los próximos 6 meses. Se usa el día 1 para que sobre tiempo en vez de faltar. */
function nextMonths(today: string) {
  const [y, m] = today.split('-').map(Number);
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(y, m + i, 1);
    return { key: dayKey(d), label: MONTHS[d.getMonth()] };
  });
}

export default function Plan() {
  const { progress, update } = useProgress();
  const c = useTheme();
  const today = dayKey();
  const { goal } = progress;
  const [editing, setEditing] = useState(!goal || today > goal.exam);
  const [typed, setTyped] = useState('');
  const [error, setError] = useState('');

  const save = (exam: string) => {
    // Cambiar la fecha conserva el inicio, salvo que el examen anterior ya haya pasado.
    update((p) => ({ ...p, goal: { start: p.goal && today <= p.goal.exam ? p.goal.start : today, exam } }));
    setEditing(false);
    setTyped('');
    setError('');
  };
  const saveTyped = () => {
    const date = parseExamDate(typed, today);
    if (date) save(date);
    else setError('Escribe una fecha futura, máximo a un año, como 15/04/2027.');
  };

  const week = currentWeek(progress, today);
  const focus = weekFocus(progress, week);
  const left = goal ? daysBetween(today, goal.exam) : 0;

  return (
    <Screen>
      <Title>Mi plan</Title>
      {editing ? (
        <Card highlight>
          <Heading>¿Cuándo es tu examen?</Heading>
          <Note>Si aún no sabes el día, elige el mes. El plan usa el día 1 para que te sobre tiempo.</Note>
          <Row>
            {nextMonths(today).map((m) => (
              <Button key={m.key} label={m.label} ghost onPress={() => save(m.key)} />
            ))}
          </Row>
          <Note style={{ marginTop: 14 }}>O escribe el día exacto:</Note>
          <TextInput
            value={typed}
            onChangeText={setTyped}
            onSubmitEditing={saveTyped}
            accessibilityLabel="Fecha del examen"
            placeholder="DD/MM/AAAA"
            placeholderTextColor={c.muted}
            keyboardType="numbers-and-punctuation"
            style={[styles.input, { color: c.text, borderColor: c.line, marginVertical: 8 }]}
          />
          {error ? <Body style={{ color: c.red, marginBottom: 8 }}>{error}</Body> : null}
          <Row style={{ marginTop: 0 }}>
            <Button label="Guardar fecha" disabled={!typed.trim()} onPress={saveTyped} />
            {goal && week ? <Button label="Cancelar" ghost onPress={() => setEditing(false)} /> : null}
          </Row>
        </Card>
      ) : (
        <Card highlight>
          <Heading>{left === 0 ? '¡Hoy es tu examen!' : left === 1 ? 'Falta 1 día' : `Faltan ${left} días`}</Heading>
          <Note>Examen: {showDate(goal!.exam)}</Note>
          <Button label="Cambiar fecha" ghost onPress={() => setEditing(true)} style={{ marginTop: 8 }} />
        </Card>
      )}

      {week && goal && (
        <>
          <Card>
            <Heading>
              Semana {week.n} de {week.total}: {PHASES[week.phase].title}
            </Heading>
            <Bar value={week.n / week.total} good />
            <Note>{PHASES[week.phase].text}</Note>
            <Body style={{ fontWeight: '700', marginTop: 8 }}>Grammar de la semana</Body>
            {focus.topics.map((t) => (
              <Body key={t}>• {TOPICS[t]}</Body>
            ))}
            <Body style={{ fontWeight: '700', marginTop: 8 }}>Claves de la semana</Body>
            {focus.keys.map((k) => (
              <View key={k} style={{ marginBottom: 4 }}>
                <Body>• {SKILL_KEYS[k].title}</Body>
                <Note>{SKILL_KEYS[k].tip}</Note>
              </View>
            ))}
          </Card>

          <Heading style={{ marginTop: 14 }}>Esta semana, día por día</Heading>
          {DAYS.map((name, i) => {
            const day = addDays(week.start, i);
            if (day < goal.start) return null;
            const tasks = dayTasks(progress, week, day);
            const done = progress.days[day] ?? [];
            const isToday = day === today;
            return (
              <Card key={day} highlight={isToday}>
                <Body style={{ fontWeight: '700' }}>
                  {name} {Number(day.slice(8))}
                  {isToday ? ' · hoy' : ''}
                  {tasks.length ? ` · ${tasks.reduce((n, t) => n + t.min, 0)} min` : ''}
                </Body>
                {!tasks.length && <Note>{day === goal.exam ? 'Tu examen. ¡Éxito!' : day > goal.exam ? 'Ya terminaste.' : 'Descansa.'}</Note>}
                {tasks.map((t) => (
                  <Pressable key={t.act} accessibilityRole="button" onPress={() => router.push(t.href as Href)} style={{ paddingVertical: 6 }}>
                    <Body style={done.includes(t.act) ? { color: c.slate } : undefined}>
                      {done.includes(t.act) ? '✓' : '○'} {t.label}
                    </Body>
                  </Pressable>
                ))}
              </Card>
            );
          })}

          <Card>
            <Heading>Avance de la semana</Heading>
            {weekTargets(progress, week).map((x) => (
              <View key={x.act} style={{ marginVertical: 6 }}>
                <Body>
                  {x.act === 'mix' ? 'Grammar' : ACTS[x.act].label} · {x.done} de {x.goal}
                </Body>
                <Bar value={x.done / x.goal} good={x.done >= x.goal} />
              </View>
            ))}
          </Card>

          <Card>
            <Heading>Todas las semanas</Heading>
            {buildWeeks(goal).map((w) => (
              <View key={w.n} style={{ paddingVertical: 8, borderTopWidth: w.n > 1 ? 1 : 0, borderTopColor: c.line }}>
                <Body style={{ fontWeight: '700', color: w.n < week.n ? c.muted : c.text }}>
                  {w.n}. {showDate(w.start).slice(0, 5)} al {showDate(addDays(w.start, 6)).slice(0, 5)} · {PHASES[w.phase].title}
                  {w.n === week.n ? ' · ahora' : ''}
                </Body>
                <Note>
                  {w.topics.length ? w.topics.map((t) => TOPICS[t]).join(', ') : w.phase === 'final' ? 'Tus 2 temas más débiles' : 'Repaso ligero y examen'}
                  {w.mock ? ' · Simulacro el sábado' : ''}
                </Note>
              </View>
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}
