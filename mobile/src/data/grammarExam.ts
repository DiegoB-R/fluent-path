import type { GrammarItem, TopicId } from '@/src/lib/types';

/** Lecciones de los temas que el iTEP evalúa y que faltaban en el banco. */
export const EXAM_LESSONS = {
  t9: [
    '**at** para horas y puntos (at 8:00, at the airport), **on** para días y superficies (on Monday), **in** para meses, años y lugares cerrados (in May, in the box).',
    '**between** dos cosas, **among** un grupo. **through** es atravesar, **during** es mientras pasa algo.',
    'Muchas van pegadas a su palabra: depend **on**, interested **in**, responsible **for**, famous **for**, arrive **at** o **in** (nunca arrive to).',
    'Estrategia: busca la palabra que manda (verbo, adjetivo o lugar) y pregúntate qué preposición pide.',
  ],
  t10: [
    '**a / an** para algo que se menciona por primera vez. **the** cuando ya se sabe cuál es o solo existe uno.',
    'Decide el sonido, no la letra: **an** hour, **an** honest person, **a** university, **a** European city.',
    'En general, sin artículo: Happiness is important. Nunca "the happiness".',
    '**this / that** con singular, **these / those** con plural. this y these cerca, that y those lejos.',
    'Las profesiones llevan artículo: she is **an** engineer.',
  ],
  t11: [
    'Contables: **many, few, a few, fewer, several**. Incontables: **much, little, a little, less**.',
    'Son incontables en inglés: information, money, advice, homework, research, equipment.',
    '**a few / a little** es algo positivo (hay algunos). **few / little** es casi nada.',
    '**a lot of** y **most of** sirven para los dos tipos.',
  ],
  t12: [
    'Antes del verbo: **I, he, she, we, they**. Después del verbo o de una preposición: **me, him, her, us, them**.',
    'Truco: quita a la otra persona. "My sister and me went" suena mal porque dirías "I went".',
    '**its** es posesivo; **it’s** es it is. **hers, ours, theirs** no llevan sustantivo después.',
    'Reflexivos: myself, himself, **themselves**. No existen hisself ni theirselves.',
  ],
  t13: [
    'Sustantivo: a **decision**. Verbo: to **decide**. Adjetivo: a **decisive** moment. Adverbio: act **decisively**.',
    'El **adjetivo** describe un sustantivo o va después de be. El **adverbio** (casi siempre -ly) describe un verbo o un adjetivo.',
    '**good** es adjetivo y **well** es adverbio: she works well.',
    'Pistas: -tion, -ment, -ness son sustantivos; -ful, -ous, -ive son adjetivos; -ify, -ize son verbos.',
  ],
} satisfies Partial<Record<TopicId, string[]>>;

type Complete = [TopicId, string, [string, string, string, string], number, string];
type Error = [TopicId, [string, string, string, string], number, string];

const COMPLETE: Complete[] = [
  ['t9', 'The meeting will take place ___ Monday morning.', ['in', 'at', 'on', 'for'], 2, 'Con días va on, aunque digas morning.'],
  ['t9', 'She has been interested ___ biology since she was a child.', ['in', 'on', 'for', 'about'], 0, 'Interested siempre pide in.'],
  ['t9', 'The bank is located ___ the library and the post office.', ['among', 'through', 'during', 'between'], 3, 'Son dos lugares: between.'],
  ['t9', 'The results depend ___ the quality of the data.', ['of', 'on', 'from', 'in'], 1, 'Depend on, no "depend of".'],
  ['t9', 'We walked ___ the park to get to the station.', ['during', 'among', 'through', 'since'], 2, 'Atravesar un lugar: through.'],
  ['t10', 'She wants to become ___ engineer after university.', ['a', 'an', 'the', 'some'], 1, 'Las profesiones llevan artículo, y engineer empieza con sonido de vocal.'],
  ['t10', '___ moon was so bright that we did not need a flashlight.', ['A', 'An', 'Some', 'The'], 3, 'Solo hay una luna: the.'],
  ['t10', 'Could you bring me ___ books on the shelf over there?', ['those', 'that', 'this', 'them'], 0, 'Books es plural y están lejos: those.'],
  ['t10', 'He is ___ honest person, so everyone trusts him.', ['a', 'the', 'an', 'some'], 2, 'La h de honest no suena: an.'],
  ['t10', 'I bought a jacket and a hat, but ___ jacket was too small.', ['a', 'the', 'an', 'these'], 1, 'Ya se mencionó la chamarra: the.'],
  ['t11', 'There isn’t ___ milk left in the refrigerator.', ['many', 'few', 'several', 'much'], 3, 'Milk es incontable: much.'],
  ['t11', 'Only ___ students passed, so the professor repeated the test.', ['a few', 'a little', 'much', 'less'], 0, 'Students es contable: a few.'],
  ['t11', 'The city has ___ parks than it had ten years ago.', ['less', 'little', 'fewer', 'least'], 2, 'Parks es contable: fewer, no less.'],
  ['t11', 'We received ___ information about the scholarship.', ['many', 'a lot of', 'several', 'a few'], 1, 'Information es incontable, así que no va con many ni several.'],
  ['t11', '___ of the work was finished before lunch.', ['Most', 'Many', 'Few', 'Several'], 0, 'Work es incontable aquí: most of the work.'],
  ['t12', 'My parents and ___ are planning a trip to Oaxaca.', ['me', 'my', 'I', 'mine'], 2, 'Es sujeto: I. Sin los papás dirías "I am planning".'],
  ['t12', 'The teacher gave ___ extra time because the computers failed.', ['we', 'us', 'our', 'ours'], 1, 'Va después del verbo: us.'],
  ['t12', 'This laptop is mine, and that one is ___.', ['her', 'she', 'herself', 'hers'], 3, 'Sin sustantivo después va hers.'],
  ['t12', 'Each department has ___ own budget.', ['its', 'it’s', 'them', 'it'], 0, 'Posesivo sin apóstrofo: its. It’s significa it is.'],
  ['t12', 'The children prepared breakfast by ___.', ['theirselves', 'them', 'themselves', 'their'], 2, 'By themselves = solos.'],
  ['t13', 'She speaks very ___ in meetings.', ['confident', 'confidently', 'confidence', 'confide'], 1, 'Describe cómo habla: adverbio.'],
  ['t13', 'The ___ of the new hospital took three years.', ['construct', 'constructive', 'constructed', 'construction'], 3, 'Después de the y antes de of va un sustantivo.'],
  ['t13', 'It was a ___ decision, and everyone supported it.', ['wise', 'wisely', 'wisdom', 'wisest'], 0, 'Describe a decision: adjetivo.'],
  ['t13', 'The new app is ___ easy to use.', ['surprising', 'surprise', 'surprisingly', 'surprised'], 2, 'Describe al adjetivo easy: adverbio.'],
  ['t13', 'We need to ___ the process before next year.', ['simple', 'simplify', 'simplicity', 'simply'], 1, 'Después de need to va un verbo.'],
  ['t4', 'The students in this group ___ already submitted their reports.', ['has', 'is', 'have', 'was'], 2, 'El sujeto es students, plural: have.'],
  ['t4', 'There ___ several problems with the first version of the app.', ['were', 'was', 'has', 'is'], 0, 'There concuerda con lo que sigue: several problems, plural.'],
  ['t6', 'The reports have to ___ reviewed before Friday.', ['been', 'being', 'are', 'be'], 3, 'Después de to va el verbo base: to be reviewed.'],
  ['t6', 'The new students have ___ given a tour of the campus.', ['be', 'been', 'being', 'was'], 1, 'Have + been + participio.'],
];

const ERRORS: Error[] = [
  ['t9', ['My brother', 'arrived to', 'the airport', 'two hours early.'], 1, 'Arrive va con at: arrived at the airport.'],
  ['t9', ['The concert starts', 'in 8:00 p.m.,', 'so we should leave', 'before seven.'], 1, 'Con horas va at: at 8:00 p.m.'],
  ['t9', ['The company', 'has offices', 'in Mexico and', 'is famous of its service.'], 3, 'Famous va con for: famous for its service.'],
  ['t10', ['My cousin', 'is studying at', 'an university', 'near the coast.'], 2, 'University empieza con sonido "yu": a university.'],
  ['t10', ['This books', 'belong to', 'the teacher who', 'works upstairs.'], 0, 'Books es plural: these books.'],
  ['t10', ['The happiness', 'is more important', 'than money', 'for many people.'], 0, 'Hablando en general va sin artículo: Happiness.'],
  ['t11', ['How many money', 'do you need', 'to finish', 'the project?'], 0, 'Money es incontable: how much money.'],
  ['t11', ['The researchers', 'collected', 'too much samples', 'in one week.'], 2, 'Samples es contable: too many samples.'],
  ['t11', ['We have', 'a little time left,', 'so there are', 'less questions today.'], 3, 'Questions es contable: fewer questions.'],
  ['t12', ['Between you', 'and I,', 'the second proposal', 'is much stronger.'], 1, 'Después de preposición: between you and me.'],
  ['t12', ['The company', 'changed', 'it’s logo', 'after the merger.'], 2, 'Posesivo sin apóstrofo: its logo.'],
  ['t12', ['My sister and me', 'took', 'the same course', 'last summer.'], 0, 'Es sujeto: my sister and I.'],
  ['t13', ['The team worked', 'very good', 'under pressure', 'during the final.'], 1, 'Describe cómo trabajó: very well.'],
  ['t13', ['His explanation', 'was clearly', 'and helped us', 'understand the problem.'], 1, 'Después de was va adjetivo: was clear.'],
  ['t13', ['The scientist', 'made an', 'importance discovery', 'in 1998.'], 2, 'Antes de discovery va adjetivo: important discovery.'],
  ['t4', ['There was', 'many people', 'waiting outside', 'when the doors opened.'], 0, 'Many people es plural: there were.'],
  ['t6', ['The documents', 'must been signed', 'by the director', 'before noon.'], 1, 'Después de must va el verbo base: must be signed.'],
];

// El id guarda el repaso de cada persona: agrega preguntas solo al final de cada lista.
export const EXAM_ITEMS: GrammarItem[] = [
  ...COMPLETE.map(([t, q, o, a, e], i): GrammarItem => ({ id: `nc${i + 1}`, t, k: 'c', q, o, a, e })),
  ...ERRORS.map(([t, p, a, e], i): GrammarItem => ({ id: `ne${i + 1}`, t, k: 'e', p, a, e })),
];
