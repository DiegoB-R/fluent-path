// Banco de gramática estilo iTEP: lecciones cortas en español y preguntas de completar (c) o encontrar el error (e).
import { EXAM_ITEMS, EXAM_LESSONS } from '@/src/data/grammarExam';
import { EXTRA_ERRORS } from '@/src/data/grammarErrors';
import type { GrammarItem, TopicId } from '@/src/lib/types';

export const TOPICS: Record<TopicId, string> = {
  "t1": "Tiempos perfectos",
  "t2": "Condicionales",
  "t3": "Gerundio o infinitivo",
  "t4": "Concordancia sujeto-verbo",
  "t5": "Pronombres relativos",
  "t6": "Voz pasiva y participios",
  "t7": "Conectores de contraste y causa",
  "t8": "Inversión y estructuras avanzadas",
  "t9": "Preposiciones",
  "t10": "Artículos y demostrativos",
  "t11": "Cantidades",
  "t12": "Pronombres",
  "t13": "Formas de palabra"
};

/** Reglas de cada tema. **texto** se muestra en negritas. */
export const LESSONS: Record<TopicId, string[]> = {
  ...EXAM_LESSONS,
  "t1": [
    "**Present perfect** (have + participio): algo que empezó antes y sigue, o sin tiempo exacto. Con since (desde un punto) y for (duración).",
    "**Past simple** con tiempo terminado: yesterday, last week, in 2020. Nunca \"I have seen it yesterday\".",
    "**Past perfect** (had + participio): lo que pasó antes de otra acción pasada.",
    "**Future perfect** (will have + participio): terminado antes de un momento futuro, casi siempre con by.",
    "Trampa iTEP: since five years está mal, es for five years."
  ],
  "t2": [
    "**Zero**: if + presente, presente (verdades generales).",
    "**First**: if + presente, will + verbo. Después de if nunca va will.",
    "**Second**: if + pasado, would + verbo. Con be: if I were.",
    "**Third**: if + had + participio, would have + participio.",
    "Inversión formal: Had I known… = If I had known. Unless = if not, no lleva otra negación."
  ],
  "t3": [
    "Van con **infinitivo** (to + verbo): decide, want, plan, hope, agree, refuse, allow someone to.",
    "Van con **-ing**: enjoy, avoid, finish, suggest, consider, mind, keep, it’s worth.",
    "Después de **preposición** siempre -ing: look forward to meeting, be used to waking, interested in learning.",
    "Stop doing = dejar de hacerlo. Stop to do = parar para hacerlo."
  ],
  "t4": [
    "Singulares: each, every, everyone, nobody, neither of, the number of, una lista o un grupo (the list of… is).",
    "Plurales: a number of + plural, both.",
    "Either…or / neither…nor: el verbo concuerda con el sujeto más cercano.",
    "Busca el sustantivo núcleo: en the results of the study el núcleo es results (were).",
    "Materias y noticias son singulares: mathematics is, the news is.",
    "**has / was** con singular, **have / were** con plural: the children **have** been, there **were** problems. El iTEP lo pregunta mucho."
  ],
  "t5": [
    "**who** personas, **which** cosas, **whose** posesión, **where** lugares, **when** tiempos.",
    "Entre comas (información extra) se usa which, nunca that.",
    "The reason is that…, no \"the reason is what\".",
    "Si el relativo es objeto se puede omitir: the book (that) I borrowed."
  ],
  "t6": [
    "Pasiva = be + participio. El tiempo lo marca be: is made, was made, will be made, is being made, has been made.",
    "Participios irregulares: written, chosen, built, given, taken, done.",
    "Participio al inicio con sentido pasivo: Founded in 1998, the company…",
    "Después de un modal o de to va be: must **be** signed, has to **be** shared. Con have va been: have **been** given.",
    "Causativo: have/get something done (have my car repaired)."
  ],
  "t7": [
    "**Although / even though** + oración completa.",
    "**Despite / in spite of** + sustantivo o -ing (despite being tired).",
    "**However / nevertheless** inician una oración nueva, con coma.",
    "**Whereas / while** comparan dos ideas opuestas.",
    "**Because** + oración; **because of / due to** + sustantivo. Nunca although…but juntos."
  ],
  "t8": [
    "Adverbios negativos al inicio piden inversión (auxiliar + sujeto): Never have I seen, Rarely does she, Not only did it, Only after did we.",
    "Subjuntivo: suggest / insist / it is essential that + verbo base (that he **arrive**).",
    "It’s (high) time + pasado: it’s time we left.",
    "Would rather + otra persona + pasado: I’d rather you didn’t tell."
  ]
};

export const TOPIC_IDS = Object.keys(TOPICS) as TopicId[];

export const BANK: GrammarItem[] = [
 ...EXTRA_ERRORS,
 {
  "t": "t1",
  "k": "c",
  "q": "I ___ three projects since January.",
  "o": [
   "finished",
   "have finished",
   "had finished",
   "finish"
  ],
  "a": 1,
  "e": "Since + present perfect.",
  "id": "b0"
 },
 {
  "t": "t1",
  "k": "c",
  "q": "When we arrived at the station, the train ___.",
  "o": [
   "already left",
   "has already left",
   "had already left",
   "was already leaving"
  ],
  "a": 2,
  "e": "Acción anterior a otra en pasado: past perfect.",
  "id": "b1"
 },
 {
  "t": "t1",
  "k": "c",
  "q": "By the end of this year, she ___ her degree.",
  "o": [
   "will finish",
   "will have finished",
   "finishes",
   "has finished"
  ],
  "a": 1,
  "e": "By + momento futuro: future perfect.",
  "id": "b2"
 },
 {
  "t": "t1",
  "k": "e",
  "p": [
   "I have seen",
   "that movie",
   "last weekend",
   "with my friends."
  ],
  "a": 0,
  "e": "Con un tiempo terminado (last weekend) va pasado simple: I saw.",
  "id": "b3"
 },
 {
  "t": "t1",
  "k": "e",
  "p": [
   "She has worked",
   "here",
   "since",
   "three years."
  ],
  "a": 2,
  "e": "Con duración va for: for three years.",
  "id": "b4"
 },
 {
  "t": "t1",
  "k": "c",
  "q": "How long ___ English before you moved to Canada?",
  "o": [
   "have you studied",
   "had you been studying",
   "do you study",
   "are you studying"
  ],
  "a": 1,
  "e": "Duración antes de un momento pasado: past perfect continuous.",
  "id": "b5"
 },
 {
  "t": "t2",
  "k": "c",
  "q": "If you heat ice, it ___.",
  "o": [
   "melts",
   "melted",
   "would melt",
   "will have melted"
  ],
  "a": 0,
  "e": "Verdad general: zero conditional.",
  "id": "b6"
 },
 {
  "t": "t2",
  "k": "c",
  "q": "If I ___ you, I would accept the offer.",
  "o": [
   "am",
   "were",
   "will be",
   "had been"
  ],
  "a": 1,
  "e": "Segundo condicional con be: if I were.",
  "id": "b7"
 },
 {
  "t": "t2",
  "k": "c",
  "q": "If she had left earlier, she ___ the bus.",
  "o": [
   "would catch",
   "will catch",
   "would have caught",
   "caught"
  ],
  "a": 2,
  "e": "Tercer condicional: would have + participio.",
  "id": "b8"
 },
 {
  "t": "t2",
  "k": "e",
  "p": [
   "If it will rain",
   "tomorrow,",
   "we will stay",
   "at home."
  ],
  "a": 0,
  "e": "Después de if no va will: If it rains.",
  "id": "b9"
 },
 {
  "t": "t2",
  "k": "c",
  "q": "___ I known about the meeting, I would have attended.",
  "o": [
   "If",
   "Had",
   "Have",
   "Should"
  ],
  "a": 1,
  "e": "Inversión del tercer condicional: Had + sujeto + participio.",
  "id": "b10"
 },
 {
  "t": "t2",
  "k": "e",
  "p": [
   "Unless you",
   "don’t study,",
   "you will",
   "fail the exam."
  ],
  "a": 1,
  "e": "Unless ya significa if not: Unless you study.",
  "id": "b11"
 },
 {
  "t": "t3",
  "k": "c",
  "q": "He decided ___ abroad next year.",
  "o": [
   "study",
   "studying",
   "to study",
   "studied"
  ],
  "a": 2,
  "e": "Decide + to + verbo.",
  "id": "b12"
 },
 {
  "t": "t3",
  "k": "c",
  "q": "I enjoy ___ in the morning.",
  "o": [
   "run",
   "to run",
   "running",
   "ran"
  ],
  "a": 2,
  "e": "Enjoy + -ing.",
  "id": "b13"
 },
 {
  "t": "t3",
  "k": "c",
  "q": "She stopped ___ coffee because it kept her awake.",
  "o": [
   "drink",
   "drinking",
   "to drink",
   "drank"
  ],
  "a": 1,
  "e": "Stop + -ing = dejar de hacerlo.",
  "id": "b14"
 },
 {
  "t": "t3",
  "k": "e",
  "p": [
   "We are",
   "looking forward",
   "to meet",
   "you next week."
  ],
  "a": 2,
  "e": "Look forward to + -ing: to meeting.",
  "id": "b15"
 },
 {
  "t": "t3",
  "k": "e",
  "p": [
   "The manager",
   "suggested",
   "to postpone",
   "the meeting."
  ],
  "a": 2,
  "e": "Suggest + -ing: suggested postponing.",
  "id": "b16"
 },
 {
  "t": "t3",
  "k": "c",
  "q": "It is not worth ___ about things you cannot change.",
  "o": [
   "worry",
   "to worry",
   "worrying",
   "worried"
  ],
  "a": 2,
  "e": "It’s worth + -ing.",
  "id": "b17"
 },
 {
  "t": "t4",
  "k": "c",
  "q": "Everyone in the class ___ the answer.",
  "o": [
   "know",
   "knows",
   "are knowing",
   "have known"
  ],
  "a": 1,
  "e": "Everyone es singular.",
  "id": "b18"
 },
 {
  "t": "t4",
  "k": "c",
  "q": "The list of requirements ___ on the website.",
  "o": [
   "are",
   "is",
   "were",
   "have been"
  ],
  "a": 1,
  "e": "El núcleo es list (singular).",
  "id": "b19"
 },
 {
  "t": "t4",
  "k": "e",
  "p": [
   "Mathematics",
   "are",
   "my favorite",
   "subject."
  ],
  "a": 1,
  "e": "Mathematics es singular: is.",
  "id": "b20"
 },
 {
  "t": "t4",
  "k": "c",
  "q": "Either the students or the teacher ___ responsible.",
  "o": [
   "are",
   "is",
   "were",
   "have been"
  ],
  "a": 1,
  "e": "Either…or concuerda con el más cercano: teacher.",
  "id": "b21"
 },
 {
  "t": "t4",
  "k": "e",
  "p": [
   "A number of",
   "students",
   "has complained",
   "about the schedule."
  ],
  "a": 2,
  "e": "A number of + plural: have complained.",
  "id": "b22"
 },
 {
  "t": "t4",
  "k": "c",
  "q": "Neither of the solutions ___ perfect.",
  "o": [
   "are",
   "is",
   "were",
   "have"
  ],
  "a": 1,
  "e": "Neither of es singular en inglés formal.",
  "id": "b23"
 },
 {
  "t": "t5",
  "k": "c",
  "q": "The engineer ___ designed the app won an award.",
  "o": [
   "which",
   "who",
   "whose",
   "where"
  ],
  "a": 1,
  "e": "Who para personas.",
  "id": "b24"
 },
 {
  "t": "t5",
  "k": "c",
  "q": "This is the city ___ I was born.",
  "o": [
   "which",
   "that",
   "where",
   "who"
  ],
  "a": 2,
  "e": "Where para lugares con oración completa.",
  "id": "b25"
 },
 {
  "t": "t5",
  "k": "c",
  "q": "The student ___ laptop was stolen reported it to security.",
  "o": [
   "who",
   "whose",
   "which",
   "whom"
  ],
  "a": 1,
  "e": "Whose = posesión.",
  "id": "b26"
 },
 {
  "t": "t5",
  "k": "e",
  "p": [
   "The book",
   "who",
   "I borrowed",
   "was very useful."
  ],
  "a": 1,
  "e": "Para cosas: which o that.",
  "id": "b27"
 },
 {
  "t": "t5",
  "k": "c",
  "q": "My phone, ___ I bought last year, already has problems.",
  "o": [
   "that",
   "which",
   "what",
   "who"
  ],
  "a": 1,
  "e": "Entre comas va which, no that.",
  "id": "b28"
 },
 {
  "t": "t5",
  "k": "e",
  "p": [
   "The reason",
   "why he left",
   "is what",
   "he got a better offer."
  ],
  "a": 2,
  "e": "The reason… is that.",
  "id": "b29"
 },
 {
  "t": "t6",
  "k": "c",
  "q": "The new bridge ___ next year.",
  "o": [
   "will build",
   "will be built",
   "is building",
   "builds"
  ],
  "a": 1,
  "e": "Pasiva en futuro: will be + participio.",
  "id": "b30"
 },
 {
  "t": "t6",
  "k": "c",
  "q": "The results ___ yesterday.",
  "o": [
   "announced",
   "were announced",
   "have announced",
   "announcing"
  ],
  "a": 1,
  "e": "Pasiva en pasado: were + participio.",
  "id": "b31"
 },
 {
  "t": "t6",
  "k": "c",
  "q": "The software ___ by our team at the moment.",
  "o": [
   "is tested",
   "is being tested",
   "has tested",
   "tests"
  ],
  "a": 1,
  "e": "Pasiva en progreso: is being + participio.",
  "id": "b32"
 },
 {
  "t": "t6",
  "k": "e",
  "p": [
   "The letter",
   "was wrote",
   "by the director",
   "last week."
  ],
  "a": 1,
  "e": "Participio de write: written.",
  "id": "b33"
 },
 {
  "t": "t6",
  "k": "c",
  "q": "___ by the noise, the baby started crying.",
  "o": [
   "Frightening",
   "Frightened",
   "To frighten",
   "Having frightened"
  ],
  "a": 1,
  "e": "Participio pasado con sentido pasivo.",
  "id": "b34"
 },
 {
  "t": "t6",
  "k": "c",
  "q": "She had her car ___ last week.",
  "o": [
   "repair",
   "repaired",
   "repairing",
   "to repair"
  ],
  "a": 1,
  "e": "Causativo: have + objeto + participio.",
  "id": "b35"
 },
 {
  "t": "t7",
  "k": "c",
  "q": "___ it was raining, they went for a run.",
  "o": [
   "Despite",
   "Although",
   "However",
   "Because of"
  ],
  "a": 1,
  "e": "Although + oración completa.",
  "id": "b36"
 },
 {
  "t": "t7",
  "k": "c",
  "q": "He was tired. ___, he finished the report.",
  "o": [
   "Although",
   "Despite",
   "Nevertheless",
   "Because"
  ],
  "a": 2,
  "e": "Nevertheless inicia oración nueva con coma.",
  "id": "b37"
 },
 {
  "t": "t7",
  "k": "c",
  "q": "___ the bad weather, the flight left on time.",
  "o": [
   "Although",
   "Despite",
   "Even though",
   "However"
  ],
  "a": 1,
  "e": "Despite + sustantivo.",
  "id": "b38"
 },
 {
  "t": "t7",
  "k": "e",
  "p": [
   "Despite",
   "he was sick,",
   "he went",
   "to work."
  ],
  "a": 1,
  "e": "Despite no va con oración: despite being sick.",
  "id": "b39"
 },
 {
  "t": "t7",
  "k": "c",
  "q": "Some students prefer online classes, ___ others prefer in-person learning.",
  "o": [
   "whereas",
   "despite",
   "therefore",
   "unless"
  ],
  "a": 0,
  "e": "Whereas compara ideas opuestas.",
  "id": "b40"
 },
 {
  "t": "t7",
  "k": "c",
  "q": "The project was delayed ___ a lack of funding.",
  "o": [
   "because",
   "due to",
   "although",
   "so"
  ],
  "a": 1,
  "e": "Due to + sustantivo.",
  "id": "b41"
 },
 {
  "t": "t8",
  "k": "c",
  "q": "Never ___ such a beautiful sunset.",
  "o": [
   "I have seen",
   "have I seen",
   "I saw",
   "did I saw"
  ],
  "a": 1,
  "e": "Never al inicio: inversión.",
  "id": "b42"
 },
 {
  "t": "t8",
  "k": "c",
  "q": "Not until he left ___ how much he loved the city.",
  "o": [
   "he realized",
   "did he realize",
   "he did realize",
   "realized he"
  ],
  "a": 1,
  "e": "Not until… pide inversión: did he realize.",
  "id": "b43"
 },
 {
  "t": "t8",
  "k": "c",
  "q": "The professor insisted that each student ___ on time.",
  "o": [
   "arrives",
   "arrive",
   "arrived",
   "will arrive"
  ],
  "a": 1,
  "e": "Insist that + verbo base.",
  "id": "b44"
 },
 {
  "t": "t8",
  "k": "e",
  "p": [
   "Only after",
   "the meeting",
   "we understood",
   "the problem."
  ],
  "a": 2,
  "e": "Only after… al inicio pide inversión: did we understand.",
  "id": "b45"
 },
 {
  "t": "t8",
  "k": "c",
  "q": "It’s high time we ___ a decision.",
  "o": [
   "make",
   "made",
   "will make",
   "are making"
  ],
  "a": 1,
  "e": "It’s high time + pasado.",
  "id": "b46"
 },
 {
  "t": "t8",
  "k": "c",
  "q": "I would rather you ___ this to anyone.",
  "o": [
   "don’t tell",
   "didn’t tell",
   "won’t tell",
   "not tell"
  ],
  "a": 1,
  "e": "Would rather + otra persona + pasado.",
  "id": "b47"
 },
 ...EXAM_ITEMS,
] as GrammarItem[];
