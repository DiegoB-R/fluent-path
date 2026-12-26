import type { ErrorItem, TopicId } from '@/src/lib/types';

/** [tema, cuatro partes de la oración, índice de la parte incorrecta, explicación] */
type Row = [TopicId, [string, string, string, string], number, string];

const ROWS: Row[] = [
  ['t1', ['My sister', 'has moved', 'to Canada', 'three years ago.'], 1, 'Con ago va past simple: moved.'],
  ['t1', ['We have been', 'working on', 'this project', 'since six months.'], 3, 'Con una duración va for: for six months.'],
  ['t1', ['By the time', 'the police arrived,', 'the thief', 'has escaped.'], 3, 'Pasó antes de otra acción pasada: had escaped.'],
  ['t2', ['If I would have', 'more money,', 'I would travel', 'around the world.'], 0, 'Después de if no va would: If I had.'],
  ['t2', ['If she had studied', 'harder,', 'she would pass', 'the exam last week.'], 2, 'Tercer condicional: would have passed.'],
  ['t2', ['We will miss', 'the train', 'unless we', "don't leave now."], 3, 'Unless ya es negativo: unless we leave now.'],
  ['t3', ['He suggested', 'to take', 'a short break', 'before the meeting.'], 1, 'Suggest va con -ing: suggested taking.'],
  ['t3', ['They are', 'looking forward', 'to visit', 'their grandparents.'], 2, 'Look forward to va con -ing: to visiting.'],
  ['t3', ['She decided', 'studying engineering', 'because she', 'enjoys solving problems.'], 1, 'Decide va con infinitivo: to study engineering.'],
  ['t4', ['Each of the students', 'have to submit', 'a report', 'by Friday.'], 1, 'Each es singular: has to submit.'],
  ['t4', ['The number of', 'online courses', 'are growing', 'every year.'], 2, 'The number of es singular: is growing.'],
  ['t4', ['People', 'who works at night', 'often have', 'trouble sleeping.'], 1, 'People es plural: who work at night.'],
  ['t5', ['The engineer', 'which designed', 'this bridge', 'won an award.'], 1, 'Para personas va who: who designed.'],
  ['t5', ['My laptop,', 'that I bought', 'last month,', 'has already stopped working.'], 1, 'Entre comas no va that: which I bought.'],
  ['t5', ['I met a woman', 'who her brother', 'works at', 'my company.'], 1, 'Para posesión va whose: whose brother.'],
  ['t6', ['The new library', 'was build', 'by a local company', 'in 2019.'], 1, 'Voz pasiva con participio: was built.'],
  ['t6', ['The results', 'will be publish', 'on the website', 'next Monday.'], 1, 'Will be más participio: will be published.'],
  ['t6', ['Students were', 'boring because', 'the lecture', 'was too long.'], 1, 'Para lo que siente alguien va -ed: bored.'],
  ['t7', ['Despite', 'it was raining,', 'they continued', 'playing outside.'], 0, 'Antes de sujeto y verbo va although: Although it was raining.'],
  ['t7', ['The flight', 'was cancelled', 'because', 'the storm.'], 2, 'Antes de un sustantivo va because of.'],
  ['t7', ['Although the test', 'was difficult,', 'but most students', 'passed it.'], 2, 'Although ya marca el contraste: sobra but.'],
  ['t8', ['Not only', 'she speaks French,', 'but she also', 'speaks German.'], 1, 'Not only al inicio pide inversión: does she speak French.'],
  ['t8', ['Rarely', 'we have seen', 'such an impressive', 'performance.'], 1, 'Rarely al inicio pide inversión: have we seen.'],
  ['t8', ['The professor', 'recommended that', 'he studies', 'more vocabulary.'], 2, 'Recommend that va con verbo base: he study.'],
];

/** Preguntas extra de encontrar el error, el formato que menos tenía el banco. */
export const EXTRA_ERRORS: ErrorItem[] = ROWS.map(([t, p, a, e], i) => ({ id: `ex${i + 1}`, t, k: 'e', p, a, e }));
