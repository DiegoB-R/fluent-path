import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { KeyList } from '@/src/components/Keys';
import { GrammarSection, OpenSection, PassageSection } from '@/src/components/ExamSections';
import { Bar, Body, Button, Card, Heading, Note, Row, Screen, Title } from '@/src/components/ui';
import { confirmDestructive } from '@/src/lib/confirm';
import { dayKey } from '@/src/lib/dates';
import { completeStep, EXAM, weakSections, type ExamStep } from '@/src/lib/exam';
import { B2_LEVEL, cefr } from '@/src/lib/levels';
import { useProgress } from '@/src/lib/progress';
import type { ExamResult, ExamScores } from '@/src/lib/types';

function ScoreRow({ title, score }: { title: string; score: ExamScores[keyof ExamScores] }) {
  const isLevel = typeof score === 'number';
  const value = score == null ? null : isLevel ? score / 6 : score.n ? score.c / score.n : null;
  const label = score == null ? 'sin calificar' : isLevel ? `${score.toFixed(1)} (${cefr(score)})` : `${score.c}/${score.n} (${Math.round((value ?? 0) * 100)}%)`;
  return (
    <View style={{ marginVertical: 6 }}>
      <Body>
        <Body style={{ fontWeight: '700' }}>{title}</Body> · {label}
      </Body>
      <Bar value={value} good={isLevel ? score >= B2_LEVEL : (value ?? 0) >= 0.75} marker={isLevel ? B2_LEVEL / 6 : undefined} />
    </View>
  );
}

function ExamCard({ exam, latest }: { exam: ExamResult; latest: boolean }) {
  return (
    <Card highlight={latest}>
      <Heading>{exam.d.split('-').reverse().join('/')}</Heading>
      {EXAM.map((s) => (
        <ScoreRow key={s.key} title={s.title} score={exam.scores[s.key]} />
      ))}
    </Card>
  );
}

const PRACTICE = {
  grammar: '/drill?mode=mix',
  listening: '/practice/listen',
  reading: '/practice/read',
  w1: '/writing',
  w2: '/writing',
  s1: '/speaking',
  s2: '/speaking',
} as const satisfies Record<ExamStep, string>;

/** Las 3 secciones más lejos de la meta, con sus claves y dónde practicarlas. */
function ExamAdvice({ exam }: { exam: ExamResult }) {
  const weak = weakSections(exam).slice(0, 3);
  return (
    <Card highlight>
      <Heading>Cómo subir tu score</Heading>
      {weak.length ? <Note>Empieza por aquí: son tus secciones más lejos de la meta (75% o B2).</Note> : <Body>Llegaste a la meta en todas las secciones calificadas. Repite el simulacro en 2 semanas para confirmarlo.</Body>}
      {weak.map((key) => (
        <View key={key} style={{ marginTop: 12 }}>
          <Body style={{ fontWeight: '700' }}>{EXAM.find((s) => s.key === key)!.title}</Body>
          <KeyList step={key} max={3} />
          <Button label="Practicar esta sección" ghost onPress={() => router.push(PRACTICE[key])} style={{ marginTop: 4 }} />
        </View>
      ))}
      <Button label="Ver todas las claves" onPress={() => router.push('/keys')} style={{ marginTop: 14 }} />
    </Card>
  );
}

export default function Mock() {
  const { progress, update } = useProgress();
  const [active, setActive] = useState(false);
  const run = progress.exam;

  if (active && run) {
    const step = EXAM[run.i];
    const done = (score: ExamScores[keyof ExamScores]) => update((p) => completeStep(p, step.key, score, dayKey()));
    if (step.key === 'grammar') return <GrammarSection key={step.key} step={step} onDone={done} />;
    if (step.key === 'listening' || step.key === 'reading') return <PassageSection key={step.key} step={step} mode={step.key === 'reading' ? 'read' : 'listen'} onDone={done} />;
    return <OpenSection key={step.key} step={step} onDone={done} />;
  }

  const begin = () => {
    update((p) => ({ ...p, exam: { i: 0, scores: {} } }));
    setActive(true);
  };

  return (
    <Screen>
      <Title>Simulacro</Title>
      <Body muted>Las 5 secciones del iTEP Academic-Plus con sus tiempos: unos 80 minutos. Se guarda al terminar cada sección, así que puedes seguir después. Las respuestas no se muestran durante el examen.</Body>
      {run ? (
        <Card highlight>
          <Heading>Tienes un simulacro a medias</Heading>
          <Note>
            Sigue {EXAM[run.i].title} ({run.i + 1} de {EXAM.length}). Se guarda al terminar cada sección.
          </Note>
          <Row>
            <Button label="Continuar" onPress={() => setActive(true)} />
            <Button
              label="Empezar de nuevo"
              ghost
              onPress={() => confirmDestructive('¿Empezar de nuevo?', 'Se pierde lo que llevas de este simulacro.', 'Empezar de nuevo', begin)}
            />
          </Row>
        </Card>
      ) : (
        <Row>
          <Button label={progress.exams.length ? 'Hacer otro simulacro' : 'Empezar simulacro'} onPress={begin} />
        </Row>
      )}
      {!run && progress.exams.length > 0 && <ExamAdvice exam={progress.exams[progress.exams.length - 1]} />}
      {progress.exams.length > 0 && <Heading style={{ marginTop: 20 }}>Tus resultados</Heading>}
      {[...progress.exams]
        .reverse()
        .slice(0, 5)
        .map((exam, i) => (
          <ExamCard key={i} exam={exam} latest={i === 0} />
        ))}
      <Note>Es una estimación para practicar, no un resultado oficial. Tiene las mismas partes, preguntas y tiempos que describe la guía de iTEP de 2019.</Note>
    </Screen>
  );
}
