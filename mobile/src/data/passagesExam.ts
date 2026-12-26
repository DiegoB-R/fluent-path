import type { Passage, QuestionKind } from '@/src/lib/types';

/**
 * Audios y lecturas originales con el formato del iTEP. En las conversaciones cada línea empieza
 * con quién habla (W: mujer, M: hombre) para leerla con una voz distinta.
 */
type Q = [QuestionKind, string, [string, string, string, string], number, string];
const make = (id: string, mode: Passage['mode'], part: Passage['part'], title: string, text: string, qs: Q[]): Passage => ({
  id,
  mode,
  part,
  title,
  text,
  qs: qs.map(([k, q, o, a, e]) => ({ k, q, o, a, e })),
});

export const EXAM_PASSAGES: Passage[] = [
  make('c1', 'listen', 1, 'The Chemistry Report', `W: Did you finish the chemistry report?
M: Almost. I still need to add the graphs, but my laptop stopped working this morning.
W: You can use one of the computers in the library. They are open until ten.
M: Great. I'll go right after dinner.`, [
    ['infer', 'What will the man probably do this evening?', ['Buy a new laptop', 'Ask his teacher for more time', 'Finish his report at the library', 'Cook dinner for the woman'], 2, 'Le faltan las gráficas y dice que irá a la biblioteca después de cenar.'],
  ]),
  make('c2', 'listen', 1, 'Student Cards', `M: Excuse me, is this the line for student cards?
W: No, this one is for tuition payments. Student cards are on the second floor, next to the elevator.
M: Thanks. Do I need to bring a photo?
W: No, they take one there. But you do need your passport.`, [
    ['detail', 'What does the man need to bring?', ['A photo', 'His passport', 'A tuition receipt', 'His old card'], 1, 'La foto la toman ahí; lo que sí necesita es el pasaporte.'],
  ]),
  make('c3', 'listen', 1, 'The Art Class', `W: I'm thinking of dropping my art class.
M: Really? I thought you loved it.
W: I do, but it meets at seven in the evening, and I don't get home until ten. I'm too tired to study for my other classes.
M: There's another section on Saturday mornings.
W: I didn't know that. Let me check if there is still space.`, [
    ['main', 'What is the conversation mainly about?', ['A problem with a class schedule', 'The woman’s favorite artist', 'How to study when you are tired', 'Plans for Saturday night'], 0, 'Todo gira en torno al horario de la clase. Lo del cansancio es solo un detalle.'],
  ]),
  make('c4', 'listen', 1, 'The Study Room', `M: Are we still meeting on Thursday?
W: Actually, the study room is taken on Thursday. I booked it for Friday at three instead.
M: I work until three thirty on Fridays.
W: Then let's start at four. I'll change the booking.`, [
    ['detail', 'When will they meet?', ['Thursday at three', 'Friday at three', 'Friday at three thirty', 'Friday at four'], 3, 'Las otras horas se mencionan, pero al final quedan el viernes a las cuatro.'],
  ]),
  make('c5', 'listen', 1, 'The Headphones', `W: Good morning. I bought these headphones here last week, and the left side doesn't work.
M: I'm sorry about that. Do you have the receipt?
W: Yes, here it is.
M: Thank you. I can give you your money back or a new pair.
W: A new pair, please. I really like the model.`, [
    ['purpose', 'Why did the woman go to the store?', ['To ask about a discount', 'To replace a product that does not work', 'To look for a different model', 'To find a receipt she lost'], 1, 'Un lado no sirve y pide un par nuevo del mismo modelo.'],
  ]),
  make('c6', 'listen', 1, 'Good News', `M: You look happy today.
W: I just got an email from the exchange program. I'm spending next semester in Canada!
M: Congratulations! Weren't you worried about your interview?
W: Very. I thought I had ruined it when I forgot the answer to the last question.`, [
    ['infer', 'What can be inferred about the woman?', ['She did not expect to be accepted', 'She has lived in Canada before', 'She decided to cancel her interview', 'She prepared the interview with the man'], 0, 'Creía que había arruinado la entrevista, así que no esperaba el sí.'],
  ]),
  make('c7', 'listen', 1, 'The Late Bus', `W: The bus is late again.
M: They're repairing the bridge, so all the buses are taking the long way around.
W: For how long?
M: Until the end of the month. That's why I started riding my bike to campus.
W: Maybe I should do the same.`, [
    ['connect', 'Why did the man start riding his bike?', ['He wants to exercise more', 'The bus is too expensive', 'He lives near the bridge', 'The bridge repairs are delaying the buses'], 3, 'That’s why conecta la reparación del puente con su decisión.'],
  ]),
  make('c8', 'listen', 1, 'The New Exam Date', `M: Professor Adams moved the exam to Monday.
W: That's good news. Now we have the whole weekend to review.
M: Good for you. I'm visiting my grandparents this weekend, and there is no internet at their house.
W: Then download the slides before you go.`, [
    ['connect', 'Why is the new date a problem for the man?', ['He has another exam on Monday', 'He lost his class slides', 'He will not have internet while he should be studying', 'He wanted to study with the woman'], 2, 'Va a pasar el fin de semana en una casa sin internet.'],
  ]),
  make('l3', 'listen', 2, 'A Job on Campus', `W: Good afternoon. I saw a sign about part-time jobs, and I would like to know how to apply.
M: Sure, have a seat. Are you a full-time student?
W: Yes, I'm in my second year of architecture.
M: Good, because only full-time students can work on campus. At the moment we have two positions. One is at the library desk, and the other is in the sports center.
W: The library sounds perfect. I could study when it's quiet.
M: That's what everyone says, but the library is actually our busiest office. You would be answering questions and moving books most of the time. The sports center is much calmer in the mornings.
W: I didn't expect that. What are the hours?
M: The library needs someone from four to eight, Monday to Thursday. The sports center is from seven to ten in the morning, three days a week.
W: I have design classes every afternoon until six, so the library wouldn't work anyway.
M: Then the sports center may be the better choice. You would check student cards at the entrance and give out equipment. One thing to consider, though, is that you can't be late. The building can't open without you.
W: That's fine. I already get up early to take the train. Do I need any experience?
M: No, but you do need a first aid certificate. The nursing school offers a free course on the first Saturday of every month, so you could take it next week.
W: And if I take the course, when could I start?
M: The job begins on the fifteenth. Fill in this form today, and bring me the certificate as soon as you have it. If I don't receive it before the fifteenth, I'll have to offer the position to someone else.
W: I understand. Could I also ask about the pay?
M: Of course. It's the same for both positions, and you're paid every two weeks.
W: Great. I'll fill in the form right now.`, [
    ['purpose', 'Why does the student go to the office?', ['To change her class schedule', 'To register for a first aid course', 'To ask about working on campus', 'To complain about the library'], 2, 'Vio un anuncio de trabajos y quiere saber cómo aplicar.'],
    ['connect', 'Why is the library job not possible for her?', ['She has classes during those hours', 'She has no experience', 'She prefers a quiet place', 'She lives too far away'], 0, 'El turno es de cuatro a ocho y ella tiene clase hasta las seis.'],
    ['detail', 'What does she need before the fifteenth?', ['A letter from a professor', 'A train pass', 'A new student card', 'A first aid certificate'], 3, 'Si no entrega el certificado, le dan el puesto a otra persona.'],
    ['infer', 'What does the man imply about the library job?', ['It pays more than the other job', 'It is harder than students expect', 'It is only for architecture students', 'It is no longer available'], 1, 'Todos creen que es tranquila, pero dice que es la oficina con más trabajo.'],
  ]),
  make('l4', 'listen', 3, 'Why Cities Are Hotter', `Good morning, everyone. Today I want to talk about something you have probably noticed yourselves. If you leave a large city on a summer evening and drive to the countryside, the air becomes cooler, sometimes within a few kilometers. Scientists call this the urban heat island effect. In simple terms, a city can be several degrees warmer than the land around it, and the difference is usually greatest at night.
Why does this happen? There are three main reasons. The first one is materials. Asphalt, concrete and dark roofs absorb a great deal of sunlight during the day, and then they release that heat slowly after sunset. That is why the difference is easier to notice at night. The countryside cools down quickly, while the city keeps giving back the heat it stored.
The second reason is the lack of plants. Trees help in two ways. They give shade, of course, but they also release water through their leaves, and that process cools the air. When we replace a park with a parking lot, we lose both benefits at the same time.
The third reason is human activity. Cars, factories and air conditioners all produce heat. Air conditioning is an interesting case, because it cools the inside of a building by moving heat to the outside. So, on a very hot day, people turn on more machines, the streets become warmer, and then people need even more cooling. It is a circle that feeds itself.
Now, you might think that a couple of degrees is only a question of comfort. It isn't. During heat waves, warm nights are especially dangerous, because the body doesn't have a chance to recover. Older people and people who work outdoors are at the greatest risk. In addition, the hottest neighborhoods are often the ones with the fewest trees, and in many cities those are also the poorest areas.
So, what can be done? Some solutions are surprisingly simple. A roof painted white reflects sunlight instead of absorbing it, and it can be much cooler than a dark one on the same street. Planting trees is another option, although here we need to be patient, because a young tree takes many years to give good shade. Some cities are also testing lighter materials for their streets. The early results are promising, but there is a problem: light surfaces can reflect heat toward the people who are walking on them. In other words, a cooler street does not always mean a cooler pedestrian.
What I would like you to remember is this. No single solution is enough. The cities that have made real progress combine several measures, and they begin with the neighborhoods that need them most, not with the ones that look best in photographs.
For next class, please choose a street near your home and make a list of its surfaces: what is dark, what is light, and where there is shade. We'll use your notes to decide where a tree or a white roof would make the biggest difference.`, [
    ['main', 'What is the lecture mainly about?', ['How air conditioners work', 'Why cities are warmer than nearby areas and what can be done', 'The history of modern roofs', 'Why people prefer to live in the countryside'], 1, 'Explica causas, riesgos y soluciones. Las otras son muy limitadas o no se tratan.'],
    ['connect', 'Why is the difference in temperature easier to notice at night?', ['There are fewer cars at night', 'Trees release less water at night', 'City materials slowly release the heat they stored', 'People turn off their air conditioners'], 2, 'El asfalto y el concreto guardan calor de día y lo sueltan después.'],
    ['detail', 'According to the professor, how do trees cool the air?', ['They give shade and release water', 'They reflect sunlight like white roofs', 'They block the wind', 'They absorb heat from cars'], 0, 'Menciona dos beneficios: sombra y agua que sale por las hojas.'],
    ['purpose', 'Why does the professor call air conditioning “a circle that feeds itself”?', ['To recommend using it more often', 'To explain why buildings are round', 'To say that it uses recycled energy', 'To show that cooling buildings makes streets hotter and increases the need for cooling'], 3, 'Saca calor a la calle, sube la temperatura y la gente enfría aún más.'],
    ['detail', 'What problem do light street materials have?', ['They are too expensive', 'They can reflect heat toward pedestrians', 'They become dark after a few years', 'They are dangerous for cars'], 1, 'Una calle más fresca no siempre significa un peatón más fresco.'],
    ['infer', 'What does the professor imply about some city projects?', ['They choose places for appearance instead of need', 'They use too many trees', 'They are finished too quickly', 'They are paid for by poor neighborhoods'], 0, 'Dice que hay que empezar por quien más lo necesita, no por lo que sale bien en fotos.'],
  ]),
  make('r3', 'read', 1, 'How Coffee Traveled the World', `Coffee plants grew wild in the forests of Ethiopia long before anyone sold the drink. By the fifteenth century, people in Yemen, across the Red Sea, were growing coffee and preparing it in a way we would recognize today. Religious communities valued it because it helped them stay awake during long nights of prayer.

The drink soon spread to cities such as Mecca, Cairo and Istanbul, where coffeehouses became popular meeting places. People went there to play chess, listen to music and discuss the news. Some rulers were suspicious of these conversations and tried to close the coffeehouses, but the bans rarely lasted.

Merchants brought coffee to Europe in the seventeenth century. In London, a customer could buy a cup for a penny and spend hours reading newspapers and talking with strangers. Certain coffeehouses attracted particular professions, and some businesses even began at their tables.

For a long time, Yemen controlled the supply of coffee. That changed when the Dutch managed to obtain plants and grow them on the island of Java. Other European powers followed, and they established plantations in the Caribbean and South America. The industry expanded quickly, but at a terrible cost: much of the work was done by enslaved people.

Today, Brazil produces more coffee than any other country, and millions of families depend on the crop. Few drinkers think about this journey as they wait for their morning cup, yet it connects a forest in Africa with almost every city on Earth.`, [
    ['detail', 'According to paragraph 1, why did religious communities value coffee?', ['It was cheap to produce', 'It helped them stay awake', 'It was used as a medicine', 'It grew near their buildings'], 1, 'Les ayudaba a no dormirse durante las noches de oración.'],
    ['vocab', 'The word “bans” in paragraph 2 is closest in meaning to:', ['meetings', 'taxes', 'arguments', 'prohibitions'], 3, 'Los gobernantes intentaron cerrar los cafés: eran prohibiciones.'],
    ['sequence', 'Which of these happened last?', ['The Dutch grew coffee on Java', 'Coffee was grown in Yemen', 'Plantations were established in South America', 'Coffeehouses became popular in Cairo'], 2, 'Primero Yemen, luego El Cairo, después Java, y por último siguieron otras potencias.'],
    ['main', 'What is the passage mainly about?', ['How coffee spread from one region to the whole world', 'Why London had many coffeehouses', 'How to prepare traditional coffee', 'Why Brazil is a rich country'], 0, 'Londres y Brasil son solo partes del recorrido completo.'],
  ]),
  make('r4', 'read', 2, 'How Birds Find Their Way', `Every year, billions of birds leave the places where they were born and travel to regions they may never have seen. Some of these journeys are astonishing. The Arctic tern flies between the far north and the far south of the planet, and the bar-tailed godwit can cross the Pacific Ocean from Alaska to New Zealand without stopping to eat or rest. For centuries, people wondered not only why birds make such dangerous trips but also how they avoid getting lost.

The first question is easier to answer. Birds do not travel simply to escape the cold. Many species can survive low temperatures if they have enough to eat. What they follow is food. When winter arrives and insects disappear, they move to warmer areas; when spring returns, the north offers long days, plenty of food and space to raise their young.

The second question has required more creative research. Scientists have long known that caged birds become restless during the migration season and try to move in the direction they would normally fly. This behavior gives researchers a useful tool. In a well-known series of experiments in the 1960s, young birds were placed inside a planetarium, where the pattern of stars could be changed. When the artificial sky was turned around, the birds changed direction as well. The results suggested that they were using the stars as a guide, and later studies showed that birds learn this skill by watching how the night sky rotates.

Stars, however, cannot be the whole explanation, since birds also travel during the day and under cloudy skies. Many species use the position of the sun, and there is strong evidence that they can detect the magnetic field of the Earth. Exactly how they do this is still debated. Some birds also recognize rivers, coasts and even highways, and a few appear to rely on smell. Rather than depending on a single method, birds seem to compare several signals, much as a traveler might check a map, a compass and the street signs.

This flexible system has worked for millions of years, but it was not designed for modern cities. Birds that fly at night are attracted to bright buildings, where they may fly in circles until they are exhausted or crash into the glass. In response, a number of cities now ask the owners of tall buildings to turn off unnecessary lights during the weeks of heaviest migration. The measure costs almost nothing, and buildings that have adopted it have reported fewer dead birds. It is a rare case in which helping wildlife requires people to do less, not more.`, [
    ['detail', 'According to paragraph 2, what is the main reason birds migrate?', ['To escape low temperatures', 'To avoid other animals', 'To find food', 'To follow older birds'], 2, 'Muchas soportan el frío si tienen comida; lo que siguen es el alimento.'],
    ['vocab', 'The word “restless” in paragraph 3 is closest in meaning to:', ['unable to stay still', 'very tired', 'quiet', 'aggressive'], 0, 'Intentaban moverse en la dirección de su viaje: no podían estar quietas.'],
    ['sequence', 'What happened after researchers turned the artificial sky around?', ['The birds stopped moving', 'The birds changed direction', 'The birds were set free', 'The birds fell asleep'], 1, 'Al girar el cielo artificial, las aves también cambiaron de dirección.'],
    ['infer', 'Why does the author mention a map, a compass and street signs?', ['To explain how scientists travel', 'To describe the inside of a planetarium', 'To show that birds are less capable than people', 'To illustrate that birds combine several kinds of information'], 3, 'Es una comparación: las aves usan varias señales a la vez.'],
    ['infer', 'What can be inferred about the measure described in paragraph 5?', ['It is simple and effective', 'It is required in every country', 'It has made buildings more expensive', 'It works only during the day'], 0, 'Casi no cuesta y hay menos aves muertas.'],
    ['main', 'What is the main idea of the passage?', ['City lights are the greatest danger for animals', 'The Arctic tern has the longest journey', 'Birds navigate with several methods, and modern cities can interfere with them', 'Experiments with caged birds are no longer necessary'], 2, 'Las demás son detalles, exageran o no aparecen en el texto.'],
  ]),
];
