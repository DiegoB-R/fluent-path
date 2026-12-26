/** Frase con hueco: se escribe la parte que falta. `a` lista todas las respuestas aceptadas; la primera es la modelo. */
export type Phrase = { id: string; q: string; es: string; a: string[]; n: string };

type Row = [q: string, es: string, a: string[], n: string];

const ROWS: Row[] = [
  // Contraste
  ['___ the high cost, many families choose private schools.', 'A pesar del alto costo, muchas familias eligen escuelas privadas.', ['Despite', 'In spite of'], 'Despite + sustantivo o -ing. Nunca "despite of".'],
  ['___ online classes are cheaper, some students prefer going to school.', 'Aunque las clases en línea son más baratas, algunos prefieren ir a la escuela.', ['Although', 'Even though', 'Though', 'While'], 'Although + sujeto + verbo, sin but después.'],
  ['The city is expensive. ___, it offers better jobs.', 'La ciudad es cara. Sin embargo, ofrece mejores empleos.', ['However', 'Nevertheless', 'Nonetheless'], 'However va al inicio de otra oración, seguido de coma.'],
  ['On the one hand, cars are convenient. ___, they pollute the air.', 'Por un lado, los autos son cómodos. Por otro lado, contaminan el aire.', ['On the other hand'], 'Úsalo para presentar el lado contrario.'],
  ['My brother loves sports, ___ I prefer reading.', 'A mi hermano le encantan los deportes, mientras que yo prefiero leer.', ['whereas', 'while'], 'Whereas compara dos hechos en una sola oración.'],
  // Causa y resultado
  ['Many people work from home ___ the pandemic.', 'Mucha gente trabaja desde casa debido a la pandemia.', ['because of', 'due to', 'owing to', 'as a result of'], 'Because of + sustantivo. Because + sujeto + verbo.'],
  ['The company lost money. ___, it closed two offices.', 'La empresa perdió dinero. Como resultado, cerró dos oficinas.', ['As a result', 'Therefore', 'Consequently', 'As a consequence'], 'Conecta una causa con su efecto.'],
  ['She studies every day ___ pass the exam.', 'Estudia todos los días para pasar el examen.', ['in order to', 'to', 'so as to'], 'Propósito: to + verbo. Nunca "for pass".'],
  // Agregar ideas y dar ejemplos
  ['Exercise improves your health. ___, it reduces stress.', 'El ejercicio mejora tu salud. Además, reduce el estrés.', ['In addition', 'Moreover', 'Furthermore', 'Additionally', 'Besides'], 'Sirve para sumar una segunda razón en tu ensayo.'],
  ['Technology saves time. ___, I can pay my bills on my phone.', 'La tecnología ahorra tiempo. Por ejemplo, puedo pagar mis cuentas en el celular.', ['For example', 'For instance'], 'Cada razón de tu ensayo necesita un ejemplo.'],
  ['Big cities have many problems, ___ traffic and noise.', 'Las ciudades grandes tienen muchos problemas, como el tráfico y el ruido.', ['such as', 'like', 'including'], 'Such as + ejemplos cortos.'],
  // Opinión y cierre
  ['___, students should learn to cook at school.', 'En mi opinión, los estudiantes deberían aprender a cocinar en la escuela.', ['In my opinion', 'In my view'], 'Declara tu postura en la primera oración.'],
  ['I strongly ___ that education should be free.', 'Creo firmemente que la educación debería ser gratuita.', ['believe'], 'I strongly believe that… es una buena tesis.'],
  ['I ___ with this statement for two reasons.', 'Estoy de acuerdo con esta afirmación por dos razones.', ['agree', 'completely agree', 'strongly agree', 'totally agree'], 'Agree es un verbo: nunca "I am agree".'],
  ['___, the benefits are greater than the risks.', 'En conclusión, los beneficios son mayores que los riesgos.', ['In conclusion', 'To conclude', 'To sum up', 'In summary'], 'Cierra repitiendo tu postura con otras palabras.'],
  ['The advantages ___ the disadvantages.', 'Las ventajas superan a las desventajas.', ['outweigh'], 'Outweigh = pesar más que. Muy útil en ensayos.'],
  // Hablar con más fluidez
  ["I'd ___ live in a small town than in a big city.", 'Preferiría vivir en un pueblo pequeño que en una ciudad grande.', ['rather'], 'Would rather + verbo base… than.'],
  ['The main ___ I like it is that it is easy to use.', 'La razón principal por la que me gusta es que es fácil de usar.', ['reason', 'reason why', 'reason that'], 'Sirve para empezar cualquier explicación en Speaking.'],
  ['One thing I really enjoy is ___ time with my family.', 'Algo que disfruto mucho es pasar tiempo con mi familia.', ['spending'], 'El tiempo se gasta: spend time. No "pass time".'],
  ['It ___ me about an hour to get to school.', 'Me toma como una hora llegar a la escuela.', ['takes'], 'It takes me + tiempo + to + verbo.'],
  ['When I was a child, I ___ to play soccer every day.', 'Cuando era niño, jugaba futbol todos los días.', ['used'], 'Used to + verbo = hábito del pasado.'],
  // Tiempos verbales
  ['I ___ studied English for five years.', 'He estudiado inglés por cinco años.', ['have', "'ve"], 'Empezó antes y sigue: have + participio.'],
  ['She has lived here ___ 2015.', 'Ha vivido aquí desde 2015.', ['since'], 'Since + punto de inicio. For + duración.'],
  ['When I arrived, the class ___ already started.', 'Cuando llegué, la clase ya había empezado.', ['had'], 'Had + participio: pasó antes de otra acción pasada.'],
  ['I ___ my homework yesterday.', 'Hice mi tarea ayer.', ['did', 'finished', 'completed'], 'Con yesterday va past simple. Homework usa do, no make.'],
  // Condicionales
  ['If I ___ more time, I would learn another language.', 'Si tuviera más tiempo, aprendería otro idioma.', ['had'], 'Segundo condicional: if + pasado, would + verbo.'],
  ['If I had known, I ___ have helped you.', 'Si lo hubiera sabido, te habría ayudado.', ['would', 'could', "'d"], 'Tercer condicional: would have + participio.'],
  ['You will not improve ___ you practice.', 'No vas a mejorar a menos que practiques.', ['unless'], 'Unless = if not. No lleva otra negación.'],
  // Gerundio o infinitivo
  ['I look forward to ___ from you.', 'Espero tener noticias tuyas.', ['hearing'], 'Look forward to + -ing. Ideal para cerrar un correo.'],
  ['She is interested in ___ a business.', 'Le interesa empezar un negocio.', ['starting', 'opening', 'beginning'], 'Después de preposición va -ing.'],
  ['My parents want me ___ a doctor.', 'Mis papás quieren que yo sea doctor.', ['to be', 'to become'], 'Want + persona + to + verbo. Nunca "want that I".'],
  ['You should avoid ___ mistakes like this.', 'Deberías evitar cometer errores como este.', ['making'], 'Avoid + -ing, y los errores se hacen: make mistakes.'],
  // Concordancia y estructuras
  ['Everyone ___ to feel safe.', 'Todos necesitan sentirse seguros.', ['needs', 'wants', 'has'], 'Everyone es singular: verbo con -s.'],
  ['___ are many reasons to learn English.', 'Hay muchas razones para aprender inglés.', ['There'], 'Hay = there is o there are. Nunca "have many reasons".'],
  ['___ is important to sleep well.', 'Es importante dormir bien.', ['It'], 'En inglés siempre va el sujeto: It is important.'],
  ['The person ___ helped me was very kind.', 'La persona que me ayudó fue muy amable.', ['who', 'that'], 'Who para personas, which para cosas.'],
  ['This phone is ___ than my old one.', 'Este teléfono es mejor que el anterior.', ['better', 'much better'], 'Good, better, the best. Nunca "more better".'],
  ['The more you practice, ___ better you speak.', 'Entre más practicas, mejor hablas.', ['the'], 'The more…, the better…'],
  // Notas y correos (Writing Part 1)
  ['I am ___ to ask you for a favor.', 'Te escribo para pedirte un favor.', ['writing'], 'I am writing to… abre bien una nota o un correo.'],
  ['I would ___ it if you could send me your notes.', 'Te agradecería si pudieras mandarme tus apuntes.', ['appreciate'], 'I would appreciate it if you could… suena amable y formal.'],
  ['I ___ for arriving late to class.', 'Me disculpo por llegar tarde a clase.', ['apologize', 'apologise'], 'Apologize for + -ing.'],
  ['Please ___ me know if you have any questions.', 'Por favor avísame si tienes alguna pregunta.', ['let'], 'Let me know = avísame.'],
];

export const PHRASES: Phrase[] = ROWS.map(([q, es, a, n], i) => ({ id: `p${i + 1}`, q, es, a, n }));
