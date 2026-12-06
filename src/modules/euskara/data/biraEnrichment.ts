import type { Copy } from './biraCurriculum';

export type BiraTopicId = 'agurrak'|'izan'|'nor';
export type BiraExercise = {id:string;prompt:Copy;sentence:string;options?:string[];correct:string;accepted?:string[];feedback:Copy};
export type BiraTopic = {id:BiraTopicId;title:Copy;description:Copy;cardId?:string;exercises:BiraExercise[]};
export const BIRA_TOPICS:BiraTopic[]=[
  {id:'agurrak',title:['Agurrak','Saludos','Greetings'],description:['Agur egokia egoeraren arabera aukeratu.','Escoge el saludo adecuado para cada situación.','Choose a greeting for the situation.'],exercises:[
    {id:'greeting-morning',prompt:['Goiza da. Zein da goizeko agur zehatza?','Es por la mañana. ¿Cuál es el saludo específico de la mañana?','It is morning. Which greeting specifically refers to the morning?'],sentence:'…',options:['Egun on!','Gabon!','Eskerrik asko!'],correct:'Egun on!',feedback:['Egun on goizean erabiltzen dugu.','Egun on es el saludo de la mañana.','Egun on is a morning greeting.']},
    {id:'greeting-thanks',prompt:['Norbaitek lagundu dizu. Eman eskerrak.','Alguien te ha ayudado. Dale las gracias.','Someone helped you. Thank them.'],sentence:'…',options:['Nor zara?','Eskerrik asko!','Egun on!'],correct:'Eskerrik asko!',feedback:['Eskerrak emateko: eskerrik asko.','Para dar las gracias: eskerrik asko.','To say thank you: eskerrik asko.']},
  ]},
  {id:'izan',title:['Izan: ni, zu, bera','Izan: naiz, zara, da','Izan: naiz, zara, da'],description:['Pertsonaren arabera adizkia aukeratu.','Practica la forma verbal según quién habla o de quién se habla.','Choose the verb form for the person speaking or being described.'],cardId:'izan-singular',exercises:[
    {id:'izan-self',prompt:['Osatu adizkia.','Completa la forma verbal.','Complete the verb form.'],sentence:'Ni Nerea ___.',correct:'naiz',feedback:['Ni naiz.','Con ni: naiz.','With ni: naiz.']},
    {id:'izan-other',prompt:['Osatu adizkia.','Completa la forma verbal.','Complete the verb form.'],sentence:'Bera Oier ___.',correct:'da',feedback:['Bera da.','Con bera: da.','With bera: da.']},
    {id:'izan-you',prompt:['Osatu adizkia.','Completa la forma verbal.','Complete the verb form.'],sentence:'Zu Ainhoa ___.',correct:'zara',feedback:['Zu zara.','Con zu: zara.','With zu: zara.']},
  ]},
  {id:'nor',title:['Nor zara? / Nor da?','Preguntar quién es alguien','Asking who someone is'],description:['Zuzenean edo beste pertsona bati buruz galdetu.','Distingue si preguntas directamente a alguien o por otra persona.','Distinguish addressing someone from asking about another person.'],cardId:'nor-galdera',exercises:[
    {id:'nor-direct',prompt:['Zure aurrean dagoen pertsonari galdetu nor den.','Pregunta a la persona que tienes delante quién es.','Ask the person in front of you who they are.'],sentence:'Kaixo! …',options:['Nor da?','Nor zara?','Ane naiz.'],correct:'Nor zara?',feedback:['Nor zara? Zuzenean galdetzeko.','Nor zara? para preguntar directamente.','Nor zara? when addressing someone directly.']},
    {id:'nor-other',prompt:['Galdetu nor den beste pertsona bat.','Pregunta a alguien quién es una tercera persona.','Ask who another person is.'],sentence:'… — Bera Jon da.',options:['Nor zara?','Nor da?','Ni Jon naiz.'],correct:'Nor da?',feedback:['Nor da? Beste pertsona bati buruz galdetzeko.','Nor da? para preguntar por otra persona.','Nor da? when asking about another person.']},
    {id:'nor-recall',prompt:['Idatzi galdera, zuzenean pertsonari hitz eginez.','Escribe la pregunta para saber quién es la persona a la que hablas.','Write the question asking who the person you are speaking to is.'],sentence:'Egun on! …',correct:'Nor zara?',accepted:['Eta zu, nor zara?','Eta zu nor zara?','Zu nor zara?'],feedback:['Nor zara?','Nor zara? ¿Quién eres?','Nor zara? Who are you?']},
  ]},
];
export const TOPIC_BY_STEP:Record<string,BiraTopicId>={
  hello:'agurrak','first-recall':'izan',dialogue:'izan','transfer-you':'nor','transfer-other':'izan',
  'review-self':'izan','review-question':'nor','review-other':'izan',
};
export const BIRA_READING={
  id:'portuko-mezua',
  version:1,
  title:['Portuko mezua','Un mensaje del puerto','A message from the harbour'] as Copy,
  intro:['Irakurri mezua. Ondoren, erantzun hiru galderei.','Lee el mensaje. Después responde a tres preguntas; puedes volver al texto.','Read the message. Then answer three questions; you can return to the text.'] as Copy,
  paragraphs:['Egun on! Ni Lide naiz. Bera Peru da.','Kaixo! Ni Peru naiz. Bira, nor zara?','Bira naiz. Pozten naiz!'],
  glosses:[
    {eu:'Egun on!',meaning:['Goizeko agurra','¡Buenos días!','Good morning!'] as Copy},
    {eu:'Pozten naiz!',meaning:['Norbait ezagutzean esateko','¡Encantado/a! (al conocer a alguien)','Nice to meet you!'] as Copy},
  ],
  questions:[
    {id:'reading-lide',prompt:['Nor da lehenengo mezua idatzi duena?','¿Quién escribe el primer mensaje?','Who writes the first message?'],sentence:'',options:['Peru','Bira','Lide'],correct:'Lide',feedback:['Lehenengo mezuan: Ni Lide naiz.','El primer mensaje dice: Ni Lide naiz.','The first message says: Ni Lide naiz.']},
    {id:'reading-peru',prompt:['Nori galdetzen dio Peruk nor den?','¿A quién pregunta Peru quién es?','Who does Peru ask about their identity?'],sentence:'',options:['Bira','Lide','Peru'],correct:'Bira',feedback:['Peruk hau idatzi du: Bira, nor zara?','Peru escribe: Bira, nor zara?','Peru writes: Bira, nor zara?']},
    {id:'reading-answer',prompt:['Zer erantzuten du Birak?','¿Qué responde Bira a Peru?','What does Bira answer Peru?'],sentence:'',options:['Ni Peru naiz.','Bira naiz.','Ni Lide naiz.'],correct:'Bira naiz.',feedback:['Biraren mezua: Bira naiz. Pozten naiz!','El mensaje de Bira: Bira naiz. Pozten naiz!','Bira’s message: Bira naiz. Pozten naiz!']},
  ] as BiraExercise[],
};
export function getBiraTopic(id:string|undefined){return BIRA_TOPICS.find(topic=>topic.id===id);}
export function normalizeExerciseAnswer(value:string){return value.normalize('NFC').trim().toLocaleLowerCase('eu').replace(/[.!?]+$/u,'').replace(/\s+/gu,' ').trim();}
export function matchesExerciseAnswer(item:BiraExercise,response:string){
  return typeof response==='string'&&response.trim().length>0&&response.length<=120&&(!item.options||item.options.includes(response))&&
    [item.correct,...(item.accepted??[])].some(value=>normalizeExerciseAnswer(value)===normalizeExerciseAnswer(response));
}
