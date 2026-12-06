import { SUMMIT_TOPICS, type SummitTopic } from './biraSummit';
import { PLAZA_TOPICS, type PlazaTopic } from './biraPlaza';
import { FOREST_TOPICS, type ForestTopic } from './biraForest';
import { BIRA_BANK_PRACTICE } from './biraBank';
import type { Copy } from './biraCurriculum';
import type { BiraTopicId } from './biraEnrichment';

export type LabTopic = BiraTopicId|'irakurmena'|ForestTopic|PlazaTopic|SummitTopic;
export const LAB_MECHANICS = [
  {id:'order',title:['Esaldiak ordenatu','Ordenar frases','Order sentences'] as Copy},
  {id:'cloze',title:['Hutsuneak bete','Completar huecos','Fill in the blanks'] as Copy},
  {id:'match',title:['Bikoteak lotu','Relacionar parejas','Match pairs'] as Copy},
  {id:'correct',title:['Akatsak zuzendu','Corregir errores','Correct mistakes'] as Copy},
  {id:'dialogue',title:['Elkarrizketak osatu','Completar diálogos','Complete dialogues'] as Copy},
  {id:'rebuild',title:['Testua berreraiki','Reconstruir textos','Reconstruct texts'] as Copy},
  {id:'reading',title:['Irakurri eta ulertu','Leer y comprender','Read and understand'] as Copy},
  {id:'transform',title:['Esaldiak eraldatu','Transformar frases','Transform sentences'] as Copy},
  {id:'classify',title:['Hitzak sailkatu','Clasificar palabras','Classify words'] as Copy},
  {id:'guided',title:['Idazketa gidatua','Escritura guiada','Guided writing'] as Copy},
] as const;
export type LabMechanic = typeof LAB_MECHANICS[number]['id'];
export const LAB_TOPICS:{id:LabTopic;title:Copy}[]=[
  {id:'agurrak',title:['Agurrak','Saludos','Greetings']},
  {id:'izan',title:['Izan: ni, zu, bera','Izan: naiz, zara, da','Izan: naiz, zara, da']},
  {id:'nor',title:['Nor zara? / Nor da?','Preguntas con nor','Questions with nor']},
  {id:'irakurmena',title:['Irakurmena','Comprensión lectora','Reading comprehension']},
  ...FOREST_TOPICS,
  ...PLAZA_TOPICS,
  ...SUMMIT_TOPICS,
];
export const LAB_GROUPS:{id:string;title:Copy;topics:LabTopic[]}[]=[
  {
    "id": "first",
    "title": [
      "Lehen urratsak",
      "Primeros pasos",
      "First steps"
    ],
    "topics": [
      "agurrak",
      "izan",
      "nor",
      "irakurmena"
    ]
  },
  {
    "id": "places",
    "title": [
      "Pertsonak, lekuak eta gauzak",
      "Personas, lugares y objetos",
      "People, places and objects"
    ],
    "topics": [
      "izan-plurala",
      "non",
      "nora",
      "nondik",
      "noren",
      "artikulua",
      "erakusleak",
      "ukan",
      "zenbakiak",
      "izenondoak"
    ]
  },
  {
    "id": "actions",
    "title": [
      "Ekintzak eta harremanak",
      "Acciones y relaciones",
      "Actions and relationships"
    ],
    "topics": [
      "nor-nork",
      "ezezkoa",
      "zer-nork",
      "norekin",
      "nori"
    ]
  },
  {
    "id": "stories",
    "title": [
      "Istorioak kontatu",
      "Contar historias",
      "Tell stories"
    ],
    "topics": [
      "orainaldia",
      "lehenaldia",
      "lokailuak"
    ]
  }
];
export const labGroupFor=(topic:LabTopic)=>LAB_GROUPS.find(group=>group.topics.includes(topic));
export const matchesLabSearch=(exercise:LabExercise,query:string)=>{
 const clean=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const value=clean(query);return !value||[...exercise.title,...(LAB_TOPICS.find(topic=>topic.id===exercise.topic)?.title??[])].some(label=>clean(label).includes(value));
};
type Base={id:string;version:number;mechanic:LabMechanic;topic:LabTopic;title:Copy;prompt:Copy;model?:string;passage?:string[];hint:Copy;feedback:Copy;cardId?:string};
type Token={id:string;label:string};
type Field={id:string;label:string;accepted:string[]};
type Option={id:string;label:Copy};
type Row={id:string;label:string;expected:string};
export type LabExercise=
  |(Base&{format:'order';tokens:Token[];solutions:string[][]})
  |(Base&{format:'fill';fields:Field[]})
  |(Base&{format:'select';rows:Row[];options:Option[];unique:boolean})
  |(Base&{format:'write';accepted:string[]})
  |(Base&{format:'choice';options:Option[];correct:string});
const bi=(s:string):Copy=>[s,s,s];
// Original, constrained tasks linked to the communication goals of Kaixo, Bira!.
// The mechanics are independent of the internal academic classification.
export const BIRA_LAB:LabExercise[]=[
  {id:'lab-order-intro',version:1,mechanic:'order',topic:'izan',cardId:'izan-singular',
    title:['Aneren aurkezpena','La presentación de Ane','Ane introduces herself'],
    prompt:['Osatu landu dugun eredua: izenordaina, izena eta adizkia.','Reconstruye el modelo trabajado: pronombre, nombre y forma verbal.','Rebuild the model: pronoun, name, verb form.'],
    format:'order',tokens:[{id:'v',label:'naiz.'},{id:'n',label:'Ane'},{id:'p',label:'Ni'}],solutions:[['p','n','v']],
    hint:['Hasi Ni hitzarekin.','Empieza por Ni.','Start with Ni.'],
    feedback:['Eredua: Ni Ane naiz. Beste testuinguru batzuetan hitzen ordena alda daiteke.','Modelo: Ni Ane naiz. En otros contextos el orden de palabras puede variar.','Model: Ni Ane naiz. Word order can vary in other contexts.']},
  {id:'lab-cloze-izan',version:1,mechanic:'cloze',topic:'izan',cardId:'izan-singular',
    title:['Hiru pertsona','Tres personajes','Three characters'],
    prompt:['Idatzi falta diren adizkiak.','Escribe las tres formas verbales que faltan.','Write the three missing verb forms.'],format:'fill',
    fields:[{id:'self',label:'Ni Oier ___.',accepted:['naiz']},{id:'you',label:'Zu Nerea ___.',accepted:['zara']},{id:'other',label:'Bera Lide ___.',accepted:['da']}],
    hint:['Begiratu esaldi bakoitzaren hasierako izenordainari.','Fíjate en el pronombre inicial de cada frase.','Look at the pronoun at the beginning of each sentence.'],
    feedback:['Ni naiz, zu zara, bera da.','Ni naiz, zu zara, bera da.','Ni naiz, zu zara, bera da.']},
  {id:'lab-match-izan',version:1,mechanic:'match',topic:'izan',cardId:'izan-singular',
    title:['Izenordaina eta adizkia','Pronombre y verbo','Pronoun and verb'],
    prompt:['Lotu izenordain bakoitza dagokion adizkiarekin.','Relaciona cada pronombre con su forma de izan.','Match each pronoun with its form of izan.'],format:'select',unique:true,
    rows:[{id:'ni',label:'Ni',expected:'naiz'},{id:'zu',label:'Zu',expected:'zara'},{id:'bera',label:'Bera',expected:'da'}],
    options:[{id:'da',label:bi('da')},{id:'naiz',label:bi('naiz')},{id:'zara',label:bi('zara')}],
    hint:['Bereizi lehen, bigarren eta hirugarren pertsonak.','Distingue primera, segunda y tercera persona.','Distinguish first, second and third person.'],
    feedback:['Ni → naiz; zu → zara; bera → da.','Ni → naiz; zu → zara; bera → da.','Ni → naiz; zu → zara; bera → da.']},
  {id:'lab-correct-izan',version:1,mechanic:'correct',topic:'izan',cardId:'izan-singular',
    title:['Konpondu esaldia','Repara la frase','Fix the sentence'],
    prompt:['Aldatu adizkia bakarrik, esaldia zuzena izan dadin.','Corrige únicamente el verbo de la frase. Escribe la frase completa.','Correct only the verb. Write the full sentence.'],
    model:'Zu Jon da.',format:'write',accepted:['Zu Jon zara.'],
    hint:['Zu izenordaina bigarren pertsonakoa da.','Zu es la segunda persona.','Zu is second person.'],
    feedback:['Zu Jon zara. Zu izenordainarekin zara erabiltzen dugu.','Zu Jon zara. Con zu usamos zara.','Zu Jon zara. Use zara with zu.']},
  {id:'lab-dialogue-nor',version:1,mechanic:'dialogue',topic:'nor',cardId:'nor-galdera',
    title:['Portuko elkarrizketa','Conversación en el puerto','Harbour conversation'],
    prompt:['Aukeratu hutsune bakoitzerako esaldia.','Escoge la frase que encaja en cada intervención.','Choose the sentence for each missing turn.'],format:'select',unique:false,
    rows:[{id:'ask',label:'Bira: Kaixo! ___',expected:'question'},{id:'reply',label:'Nerea: ___',expected:'reply'}],
    options:[{id:'reply',label:bi('Nerea naiz.')},{id:'third',label:bi('Nor da?')},{id:'question',label:bi('Nor zara?')}],
    hint:['Birak Nereari zuzenean galdetzen dio; Nereak bere burua aurkezten du.','Bira pregunta directamente a Nerea; ella se presenta.','Bira addresses Nerea directly; she introduces herself.'],
    feedback:['Bira: Nor zara? — Nerea: Nerea naiz.','Bira: Nor zara? — Nerea: Nerea naiz.','Bira: Nor zara? — Nerea: Nerea naiz.']},
  {id:'lab-rebuild-message',version:1,mechanic:'rebuild',topic:'irakurmena',
    title:['Mezuen ordena','El orden de los mensajes','Message order'],
    prompt:['Lehenik, Birak galdetzen du; gero, Peruk erantzuten du; azkenik, Birak agur esaten du. Ordenatu mezuak.','Primero Bira pregunta, después Peru responde y, finalmente, Bira se despide. Ordena los mensajes.','First Bira asks, then Peru replies and finally Bira says goodbye. Order the messages.'],
    format:'order',tokens:[{id:'end',label:'Bira: Agur, Peru!'},{id:'answer',label:'Peru: Peru naiz.'},{id:'question',label:'Bira: Kaixo! Nor zara?'}],solutions:[['question','answer','end']],
    hint:['Galderaren ondoren dator erantzuna.','La respuesta va después de la pregunta.','The answer comes after the question.'],
    feedback:['Kaixo! Nor zara? → Peru naiz. → Agur, Peru!','Kaixo! Nor zara? → Peru naiz. → Agur, Peru!','Kaixo! Nor zara? → Peru naiz. → Agur, Peru!']},
  {id:'lab-reading-name',version:1,mechanic:'reading',topic:'irakurmena',
    title:['Nor da beste pertsona?','¿Quién es la otra persona?','Who is the other person?'],
    passage:['Egun on! Ni Maddi naiz. Bera Unai da.','Unai: Kaixo!'],
    prompt:['Nor da Maddik aurkezten duen pertsona?','¿A quién presenta Maddi?','Who does Maddi introduce?'],format:'choice',
    options:[{id:'maddi',label:bi('Maddi')},{id:'unai',label:bi('Unai')},{id:'bira',label:bi('Bira')}],correct:'unai',
    hint:['Bilatu Bera hitzaren ondoren dagoen izena.','Busca el nombre que sigue a Bera.','Find the name after Bera.'],
    feedback:['Testuan: Bera Unai da.','El texto dice: Bera Unai da.','The text says: Bera Unai da.']},
  {id:'lab-transform-izan',version:1,mechanic:'transform',topic:'izan',cardId:'izan-singular',
    title:['Beste pertsona bat aurkeztu','Presenta a otra persona','Introduce someone else'],
    prompt:['Aldatu eredua Juneri buruz hitz egiteko. Erabili bera edo utzi izenordaina kanpoan.','Transforma el modelo para presentar a June como otra persona. Usa bera u omite el pronombre.','Change the model to introduce June as another person. Use bera or omit the pronoun.'],
    model:'Ni June naiz.',format:'write',accepted:['Bera June da.','June da.'],
    hint:['Jada ez zara June: hirugarren pertsona behar duzu.','Ya no hablas como June: necesitas la tercera persona.','You are no longer speaking as June: use the third person.'],
    feedback:['June da. Bera June da ere erabil dezakezu.','June da. También puedes usar Bera June da.','June da. You can also use Bera June da.']},
  {id:'lab-classify-functions',version:1,mechanic:'classify',topic:'agurrak',
    title:['Zertarako erabiltzen dugu?','¿Para qué lo usamos?','What is it used for?'],
    prompt:['Sailkatu adierazpenak komunikazio-helburuaren arabera.','Clasifica las expresiones por su función comunicativa.','Classify the expressions by communicative purpose.'],format:'select',unique:false,
    rows:[{id:'hello',label:'Kaixo!',expected:'greet'},{id:'thanks',label:'Eskerrik asko!',expected:'thank'},{id:'morning',label:'Egun on!',expected:'greet'},{id:'who',label:'Nor zara?',expected:'ask'}],
    options:[{id:'ask',label:['Galdetu','Preguntar','Ask']},{id:'greet',label:['Agurtu','Saludar','Greet']},{id:'thank',label:['Eskerrak eman','Agradecer','Thank']}],
    hint:['Bereizi agurrak, galderak eta eskerrak.','Distingue saludar, preguntar y dar las gracias.','Distinguish greeting, asking and thanking.'],
    feedback:['Kaixo eta egun on: agurrak; eskerrik asko: eskerrak; nor zara: galdera.','Kaixo y egun on son saludos; eskerrik asko expresa agradecimiento; nor zara es una pregunta.','Kaixo and egun on greet; eskerrik asko thanks; nor zara asks a question.']},
  {id:'lab-guided-intro',version:1,mechanic:'guided',topic:'izan',cardId:'izan-singular',
    title:['Aurkezpen txiki bat','Una pequeña presentación','A short introduction'],
    prompt:['Idatzi bi esaldi ereduaren arabera: zu zara Irati eta beste pertsona Mikel da. Erabili edo ez ni eta bera izenordainak.','Escribe las dos presentaciones del modelo: tú eres Irati y la otra persona es Mikel. Los pronombres ni y bera son opcionales.','Write two introductions using the model: you are Irati and the other person is Mikel. Ni and bera are optional.'],
    model:'Ane naiz. Bera Jon da.',format:'fill',
    fields:[{id:'intro-self',label:'Irati →',accepted:['Irati naiz.','Ni Irati naiz.']},{id:'intro-other',label:'Mikel →',accepted:['Mikel da.','Bera Mikel da.']}],
    hint:['Zeure burua: naiz. Beste pertsona: da.','Para presentarte: naiz. Para presentar a otra persona: da.','Introduce yourself with naiz; another person with da.'],
    feedback:['Irati naiz. Mikel da. Izenordainak ez dira beharrezkoak hemen.','Irati naiz. Mikel da. Los pronombres no son necesarios aquí.','Irati naiz. Mikel da. Pronouns are optional here.']},
  {id:'lab-reading-question',version:1,mechanic:'reading',topic:'irakurmena',
    title:['Biraren galdera','La pregunta de Bira','Bira’s question'],
    passage:['Bira: Kaixo! Nor zara?','Nerea: Nerea naiz. Bera Oier da.','Bira: Pozten naiz!'],
    prompt:['Nor aurkezten du Nereak, bere buruaz gain?','Además de presentarse, ¿a quién presenta Nerea?','Besides herself, who does Nerea introduce?'],format:'choice',
    options:[{id:'oier',label:bi('Oier')},{id:'bira',label:bi('Bira')},{id:'nerea',label:bi('Nerea')}],correct:'oier',
    hint:['Bilatu Nerearen mezuan bigarren esaldia.','Lee la segunda frase del mensaje de Nerea.','Read the second sentence of Nerea’s message.'],
    feedback:['Nereak dio: Bera Oier da.','Nerea dice: Bera Oier da.','Nerea says: Bera Oier da.']},
  {id:'lab-transform-question',version:1,mechanic:'transform',topic:'nor',cardId:'nor-galdera',
    title:['Aldatu galdera','Cambia la pregunta','Change the question'],
    model:'Nor zara?',prompt:['Orain galdetu beste pertsona bat nor den, ez zure solaskidea.','Ahora pregunta quién es otra persona, no tu interlocutor. Usa el modelo con nor.','Now ask who another person is, not the person you are speaking to. Use nor.'],
    format:'write',accepted:['Nor da?','Bera nor da?','Nor da bera?'],
    hint:['Beste pertsona batez ari zara.','Hablas de una tercera persona.','You are talking about a third person.'],
    feedback:['Nor da? Horrela galdetzen dugu beste pertsona bati buruz.','Nor da? Así preguntamos por otra persona.','Nor da? This asks about another person.']},
  ...BIRA_BANK_PRACTICE,
];
export function getLabExercise(id:string|undefined){return BIRA_LAB.find(exercise=>exercise.id===id);}
export function labMechanicTitle(id:LabMechanic){return LAB_MECHANICS.find(mechanic=>mechanic.id===id)!.title;}
