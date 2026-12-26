// Textos y audios de respaldo para practicar Reading y Listening sin conexión al backend.
import { EXAM_PASSAGES } from '@/src/data/passagesExam';
import type { Passage } from '@/src/lib/types';

export const PASSAGES: Passage[] = [
 ...EXAM_PASSAGES,
 {
  "id": "r1",
  "mode": "read",
  "part": 1,
  "title": "The History of the Bicycle",
  "text": "The bicycle is so common today that it is easy to forget how recently it was invented. The first widely known version appeared in Germany in 1817, when Karl Drais built a wooden machine that riders pushed along with their feet. It had no pedals and was nicknamed the “running machine.” Although it was a clever idea, it was expensive and hard to steer, so it remained a novelty for wealthy young men.\n\nIn the 1860s, French inventors attached pedals directly to the front wheel. These machines, known as “boneshakers,” were heavy and uncomfortable, since their iron tires transmitted every bump in the road to the rider. Designers later enlarged the front wheel to increase speed, producing the penny-farthing. It was fast but dangerous: riders sat high above the ground and could easily be thrown forward.\n\nThe real turning point came in the 1880s with the “safety bicycle,” which had two wheels of similar size and a chain that powered the rear wheel. Combined with air-filled rubber tires, this design made cycling smoother, safer and far more accessible.\n\nThe social effects were considerable. Workers could live farther from factories, and many women gained a new degree of independence, as they could travel alone without relying on a carriage. Cycling clubs also spread across Europe and North America, and their members campaigned for better roads years before cars became common. Today, as cities invest in bike lanes to reduce traffic and pollution, a two-hundred-year-old invention is being rediscovered as a modern solution.",
  "qs": [
   {
    "k": "detail",
    "q": "Why were boneshakers uncomfortable?",
    "o": [
     "They had no pedals",
     "Their iron tires transmitted every bump to the rider",
     "Their front wheel was too large",
     "They were made of wood"
    ],
    "a": 1,
    "e": "Las llantas de hierro transmitían cada golpe del camino."
   },
   {
    "k": "vocab",
    "q": "In paragraph 3, the phrase “turning point” is closest in meaning to:",
    "o": [
     "a decisive change",
     "a sharp curve",
     "a mechanical part",
     "a minor problem"
    ],
    "a": 0,
    "e": "Turning point = cambio decisivo."
   },
   {
    "k": "infer",
    "q": "What can be inferred about the safety bicycle?",
    "o": [
     "It was faster than the penny-farthing",
     "It allowed many more people to ride bicycles",
     "It was designed only for women",
     "It did not use a chain"
    ],
    "a": 1,
    "e": "“Far more accessible”: más gente podía usarla."
   },
   {
    "k": "main",
    "q": "What is the passage mainly about?",
    "o": [
     "Why bike lanes reduce pollution",
     "How the bicycle developed and how it affected society",
     "The life of Karl Drais",
     "The dangers of the penny-farthing"
    ],
    "a": 1,
    "e": "Recorre la evolución de la bici y su impacto social."
   }
  ]
 },
 {
  "id": "r2",
  "mode": "read",
  "part": 2,
  "title": "Why We Forget",
  "text": "Most students are familiar with a frustrating experience: after hours of studying, much of the material seems to vanish within days. Although this may feel like a personal failure, forgetting is a normal and, in some ways, useful feature of human memory.\n\nThe first systematic study of forgetting was conducted in the 1880s by the German psychologist Hermann Ebbinghaus. To avoid the influence of prior knowledge, he memorized lists of nonsense syllables, such as “DAX” or “BOK,” and then measured how much he could recall after different intervals. His results produced what is now known as the forgetting curve: retention drops sharply in the first hours and days after learning and then declines more gradually. His method had obvious limitations, since he was both the researcher and the only participant, but later studies with large groups of people have largely confirmed his findings.\n\nEbbinghaus also discovered a way to counteract this decline. When he reviewed the material at progressively longer intervals, each review required less effort than the previous one, and the information was retained for longer. This principle, now called spaced repetition, underlies many contemporary flashcard applications.\n\nSubsequent research has identified other effective strategies. Perhaps the most robust is retrieval practice, which involves actively recalling information rather than passively reviewing it, for instance by answering practice questions or explaining a concept without notes. One reason it works is that the act of retrieval itself strengthens the memory, making it easier to access the next time. Rereading, by contrast, tends to produce an illusion of competence: because the material looks familiar, learners assume they know it, yet familiarity is not the same as the ability to reproduce information under exam conditions.\n\nSleep appears to play a complementary role. During certain stages of sleep, the brain seems to consolidate memories formed during the day, strengthening some connections and weakening others. Experiments in which participants learned a task and then either slept or stayed awake have generally found better recall in the group that slept. Consequently, students who sacrifice sleep to study all night may perform worse than peers who study for less time but rest adequately.\n\nSome researchers argue that forgetting is not merely a failure of memory but an adaptive process. By discarding information that is rarely used, the brain may make it easier to retrieve information that matters. A memory system that stored everything with equal strength would quickly be overwhelmed by irrelevant details. From this perspective, the goal of effective studying is not to prevent forgetting altogether, but to signal to the brain which information deserves to be kept.",
  "qs": [
   {
    "k": "detail",
    "q": "Why did Ebbinghaus use nonsense syllables?",
    "o": [
     "They were easier to pronounce",
     "To avoid the influence of prior knowledge",
     "They were common in German",
     "To test his students"
    ],
    "a": 1,
    "e": "Para que su conocimiento previo no influyera."
   },
   {
    "k": "detail",
    "q": "According to paragraph 2, what does the forgetting curve show?",
    "o": [
     "Memory improves over time",
     "Memory declines quickly at first and then more slowly",
     "Memory declines at a constant rate",
     "Nonsense syllables are never forgotten"
    ],
    "a": 1,
    "e": "Cae rápido al principio y luego más despacio."
   },
   {
    "k": "vocab",
    "q": "The word “robust” in paragraph 4 is closest in meaning to:",
    "o": [
     "reliable",
     "complicated",
     "recent",
     "physical"
    ],
    "a": 0,
    "e": "Robust aquí significa sólido o confiable."
   },
   {
    "k": "infer",
    "q": "What can be inferred about students who only reread their notes?",
    "o": [
     "They study for less time",
     "They may overestimate how well they know the material",
     "They sleep better",
     "They forget less than others"
    ],
    "a": 1,
    "e": "La familiaridad les hace creer que ya lo saben."
   },
   {
    "k": "sequence",
    "q": "According to the passage, what did Ebbinghaus do right after memorizing the lists?",
    "o": [
     "He taught them to his students",
     "He slept for several hours",
     "He invented flashcards",
     "He measured how much he remembered after different intervals"
    ],
    "a": 3,
    "e": "Párrafo 2: memorizó las listas y luego (and then) midió cuánto recordaba."
   },
   {
    "k": "main",
    "q": "What is the author’s main point?",
    "o": [
     "Ebbinghaus was the most important psychologist",
     "Sleep matters more than studying",
     "Forgetting is natural and can be managed with the right strategies",
     "Flashcard apps are the best way to learn"
    ],
    "a": 2,
    "e": "El olvido es normal y hay estrategias para manejarlo."
   }
  ]
 },
 {
  "id": "l1",
  "mode": "listen",
  "part": 3,
  "title": "The Tragedy of the Commons",
  "text": "Good morning, everyone. Today we’re going to look at one of the most influential ideas in environmental economics: the tragedy of the commons. The term was made popular in 1968 by the ecologist Garrett Hardin, in an essay published in the journal Science. Hardin asked his readers to imagine a pasture that is open to everyone in a village. Each farmer can let his cows graze there for free. Now, from the point of view of an individual farmer, adding one more cow makes perfect sense. He receives all the benefit of that extra animal: the milk, the meat, the profit. But the cost, which is the damage to the grass, is shared by everyone who uses the pasture. So each farmer has an incentive to keep adding cows. And if every farmer thinks the same way, the pasture is eventually destroyed, and everyone loses. That’s the tragedy: individuals acting rationally produce a result that is bad for the whole group. Hardin’s example was a pasture, but the same logic applies to many modern problems. Think about fishing in international waters. No single country owns the ocean, so each fishing fleet has a reason to catch as much as possible before others do. The result, in many regions, has been the collapse of fish populations. Or think about air pollution. A factory that releases smoke saves money, while the health costs are spread across an entire city. Economists call resources like these common-pool resources. They have two key features. First, it’s difficult to exclude people from using them. Second, one person’s use reduces what is available for everyone else. So, what’s the solution? Hardin himself was rather pessimistic. He argued that there were basically two options: either the government regulates the resource, or the resource is divided into private property, so that each owner has a reason to protect his own piece. For a long time, this was the dominant view. However, this view was seriously challenged by the political economist Elinor Ostrom. Ostrom spent decades studying real communities, fishing villages in Turkey, irrigation systems in Nepal, forests in Switzerland, and she found that many of them had managed shared resources successfully for centuries, without either privatization or control from a central government. How did they do it? Ostrom identified several conditions that these communities had in common. The users themselves helped create the rules. The boundaries of the resource were clearly defined. There was a system for monitoring how much each person used. And, importantly, there were gradual penalties for people who broke the rules: a small fine at first, and larger ones later. In 2009, Ostrom received the Nobel Prize in Economics for this work, and she was the first woman to win it. Now, I don’t want you to conclude that Hardin was simply wrong. In situations where users don’t know each other, don’t communicate, or can easily leave, like the open ocean, his warning is still very relevant. What Ostrom showed is that the tragedy is not inevitable. It depends on whether people have the institutions to cooperate. For next week, I’d like you to read the chapter on fisheries management and think about which of Ostrom’s conditions are missing in that case.",
  "qs": [
   {
    "k": "main",
    "q": "What is the lecture mainly about?",
    "o": [
     "The history of farming in small villages",
     "A theory about shared resources and a later challenge to it",
     "Why fish populations have collapsed",
     "How the Nobel Prize in Economics is awarded"
    ],
    "a": 1,
    "e": "Presenta la idea de Hardin y luego cómo Ostrom la cuestionó."
   },
   {
    "k": "connect",
    "q": "According to the professor, why does each farmer keep adding cows?",
    "o": [
     "The village requires it",
     "He receives all the benefit, while the cost is shared",
     "The grass grows back quickly",
     "He wants to damage other farmers"
    ],
    "a": 1,
    "e": "Se queda con todo el beneficio y el costo se reparte entre todos."
   },
   {
    "k": "detail",
    "q": "Which of the following is a feature of common-pool resources?",
    "o": [
     "They are owned by the government",
     "It is difficult to stop people from using them",
     "They cannot be damaged",
     "Only one person can use them"
    ],
    "a": 1,
    "e": "Es difícil excluir a la gente de usarlos."
   },
   {
    "k": "detail",
    "q": "What solutions did Hardin propose?",
    "o": [
     "Cooperation between users",
     "Government regulation or private property",
     "Gradual penalties",
     "International agreements"
    ],
    "a": 1,
    "e": "Regulación del gobierno o dividirlo en propiedad privada."
   },
   {
    "k": "detail",
    "q": "Which of the following was NOT one of the conditions Ostrom identified?",
    "o": [
     "Users helped create the rules",
     "The boundaries were clearly defined",
     "Rule breakers received gradual penalties",
     "The resource was controlled by a central government"
    ],
    "a": 3,
    "e": "Justo encontró comunidades que lo lograron sin control central."
   },
   {
    "k": "infer",
    "q": "What is the professor’s attitude toward Hardin’s idea?",
    "o": [
     "It is completely wrong",
     "It is still relevant in some situations, but the tragedy is not inevitable",
     "It only applies to farming",
     "It is more important than Ostrom’s work"
    ],
    "a": 1,
    "e": "Dice que su advertencia sigue siendo válida en ciertos casos, pero no es inevitable."
   }
  ]
 },
 {
  "id": "l2",
  "mode": "listen",
  "part": 2,
  "title": "Office Hours: Research Proposal",
  "text": "W: Hi, Professor Chen. Do you have a few minutes? I wanted to talk about the feedback on my research proposal.\nM: Of course, Laura. Come in. I think your topic is interesting, but the proposal still needs some work.\nW: Yes, you wrote that my research question is too broad. I’m not really sure how to narrow it down.\nM: Right now, your question is about how social media affects students. That could include sleep, grades, friendships, mental health. It’s simply too much for a twelve-week project. I’d suggest choosing one specific effect and one specific group of students.\nW: So maybe something like the relationship between social media use at night and sleep quality among first-year students?\nM: That’s much better. It’s specific, and you can actually measure it. You could use a short survey and ask students to keep a sleep diary for two weeks.\nW: A sleep diary sounds like a lot of work for the participants. What if they don’t complete it?\nM: That’s a valid concern. Some participants always drop out, so you should recruit more people than you need. If you want forty complete responses, I’d aim for around sixty participants. You could also offer a small incentive, like extra credit, if the department approves it.\nW: Okay. You also mentioned my literature review. You said I relied too much on websites.\nM: Yes. Blogs and news articles can give you ideas, but your review should be based mainly on peer-reviewed studies. The university library is running a workshop on searching academic databases next Thursday. I strongly recommend it.\nW: I’ll sign up. When do you need the revised proposal?\nM: Normally it would be due next Monday, but since you’re attending the workshop, you can submit it by Wednesday.\nW: Thank you. That really helps.",
  "qs": [
   {
    "k": "purpose",
    "q": "Why does the student visit the professor?",
    "o": [
     "To ask for an extension on an exam",
     "To discuss feedback on her research proposal",
     "To sign up for a workshop",
     "To recruit participants for a study"
    ],
    "a": 1,
    "e": "Va a hablar de los comentarios a su propuesta de investigación."
   },
   {
    "k": "detail",
    "q": "What was the main problem with her research question?",
    "o": [
     "It was too broad",
     "It was not original",
     "It was too difficult to measure",
     "It focused on the wrong students"
    ],
    "a": 0,
    "e": "El profesor dice que era demasiado amplia."
   },
   {
    "k": "connect",
    "q": "Why does the professor recommend recruiting about sixty participants?",
    "o": [
     "The department requires it",
     "Some participants will not complete the study",
     "Sixty is the size of a first-year class",
     "It makes the survey shorter"
    ],
    "a": 1,
    "e": "Siempre hay quien abandona, por eso reclutas de más."
   },
   {
    "k": "connect",
    "q": "Why does the professor give her more time for the revised proposal?",
    "o": [
     "She has other exams",
     "The library is closed on Monday",
     "She will attend the database workshop",
     "Her sleep diary needs two weeks"
    ],
    "a": 2,
    "e": "Le da hasta el miércoles porque va a ir al taller."
   }
  ]
 }
];
