import { FINAL_ADVENTURES, FINAL_GRAMMAR } from './biraFinalFoundations';
import { EVERYDAY_ADVENTURES, EVERYDAY_GRAMMAR } from './biraEverydayAdventures';
import { EARLY_ADVENTURES, EARLY_GRAMMAR } from './biraEarlyAdventures';
import { SUMMIT_GRAMMAR } from './biraSummit';
import { PLAZA_GRAMMAR } from './biraPlaza';
import { FOREST_GRAMMAR } from './biraForest';
import type { SupportLanguage, EuskaraWorldId } from '../types';

export type Copy = readonly [eu: string, es: string, en: string];
export const copy = (value: Copy, lang: SupportLanguage) => value[lang === 'eu' ? 0 : lang === 'es' ? 1 : 2];
export type GrammarCard = {
  id: string; category: Copy; title: Copy; rule: Copy;
  examples: { eu: string; translation: Copy }[]; contrast: Copy;
};
export const BIRA_GRAMMAR: GrammarCard[] = [
  {
    id: 'izan-singular', category: ['Aditzak', 'Verbos', 'Verbs'],
    title: ['Izan: ni, zu, bera', 'Izan: yo, tú, él/ella', 'Izan: I, you, he/she'],
    rule: ['Nor garen esateko, izan aditza erabil dezakegu: ni naiz, zu zara, bera da.', 'Para decir quiénes somos usamos izan: ni naiz, zu zara, bera da.', 'Use izan to say who someone is: ni naiz, zu zara, bera da.'],
    examples: [
      { eu: 'Ni Ane naiz.', translation: ['Ane naiz.', 'Yo soy Ane.', 'I am Ane.'] },
      { eu: 'Zu Iker zara.', translation: ['Iker zara.', 'Tú eres Iker.', 'You are Iker.'] },
      { eu: 'Bera Leire da.', translation: ['Leire da.', 'Ella es Leire.', 'She is Leire.'] },
    ],
    contrast: ['Ni naiz; zu zara. Pertsona aldatzen denean, adizkia ere aldatzen da.', 'Ni va con naiz; zu con zara. La forma cambia con la persona.', 'Ni takes naiz; zu takes zara. The form changes with the person.'],
  },
  {
    id: 'nor-galdera', category: ['Galderak', 'Preguntas', 'Questions'],
    title: ['Nor zara?', 'Preguntar quién es alguien', 'Asking who someone is'],
    rule: ['Nor galde-hitza pertsona bat nor den galdetzeko erabiltzen dugu. Nor zara? — Ane naiz.', 'Nor pregunta por una persona. Nor zara? significa «¿Quién eres?». Puedes responder «Ane naiz».', 'Nor asks about a person. Nor zara? means “Who are you?”. You can reply “Ane naiz”.'],
    examples: [
      { eu: 'Nor zara? — Iker naiz.', translation: ['Nor zara? — Iker naiz.', '¿Quién eres? — Soy Iker.', 'Who are you? — I am Iker.'] },
      { eu: 'Nor da? — Bera Ane da.', translation: ['Nor da? — Ane da.', '¿Quién es? — Es Ane.', 'Who is it? — It is Ane.'] },
    ],
    contrast: ['Nor zara? zuri galdetzeko; nor da? beste pertsona bati buruz galdetzeko.', 'Nor zara? para hablar con alguien; nor da? para preguntar por otra persona.', 'Nor zara? when addressing someone; nor da? when asking about another person.'],
  },
  ...FOREST_GRAMMAR,
  ...PLAZA_GRAMMAR,
  ...SUMMIT_GRAMMAR,
  ...EARLY_GRAMMAR,
  ...EVERYDAY_GRAMMAR,
  ...FINAL_GRAMMAR,
];
export type BiraPhase = 'discover'|'practice'|'apply';
export const BIRA_PHASES: {id:BiraPhase;title:Copy}[] = [
  {id:'discover',title:['Ezagutu','Descubrir','Discover']},
  {id:'practice',title:['Praktikatu','Practicar','Practise']},
  {id:'apply',title:['Erabili','Utilizar','Use']},
];
type BaseStep = { id: string; title: Copy; phase: BiraPhase };
export type DialogueLine = {speaker:string;eu:string;translation:Copy};
type QuestionBase = BaseStep & { prompt: Copy; sentence: string; correct: string; accepted?: string[]; hint: Copy; feedback: Copy; cardId?: string };
export type BiraStep =
  | (BaseStep & { kind: 'learn'; story: DialogueLine[]; help: Copy; vocab: { eu: string; gloss: Copy }[] })
  | (BaseStep & { kind: 'grammar'; cardId: string })
  | (QuestionBase & { kind: 'choice'; options: string[]; reading?: { paragraphs:string[]; evidence:string } })
  | (QuestionBase & { kind: 'write' })
  | (QuestionBase & { kind: 'listen'; audioText: string; options: string[] })
  | (BaseStep & { kind: 'speak'; prompt: Copy; model: string });
export type BiraReviewItem = { id: string; prompt: Copy; sentence: string; correct: string; accepted?: string[]; feedback: Copy; cardId?: string };
export type BiraMission = {
  id: string; version: number; level: 'A1'|'A2'|'B1'|'B2'|'C1'; world: EuskaraWorldId;
  title: Copy; goal: Copy; prerequisites: string[];
  source: { catalog: string; state: string; terms: string[] };
  steps: BiraStep[];
  reviewItems: BiraReviewItem[];
};
// Source alignment only: common lexical items selected from a reviewed but unpublished
// group. All explanations, fictional dialogues and activities below are newly authored.
// No private draft definitions, account data, keys or records are exposed.
export const BIRA_MISSIONS: BiraMission[] = [{
  id: 'kaixo-bira', version: 4, level: 'A1', world: 'kostaldea',
  title: ['Kaixo, Bira!', 'Kaixo, Bira!', 'Kaixo, Bira!'],
  goal: ['Agurtu, zeure burua aurkeztu eta nor den galdetu.', 'Saludar, presentarte y preguntar quién es alguien.', 'Greet someone, introduce yourself and ask who they are.'],
  prerequisites: [],
  source: {
    catalog: 'editorial_lexical_groups/ez-a1a2-a1-nor-naiz',
    state: 'reviewed-draft-source-selection-only',
    terms: ['kaixo','agur','egun on','eskerrik asko','ni','zu','bera','izan','nor','izen'],
  },
  steps: [
    { id: 'arrival', phase:'discover',kind: 'learn', title: ['Ongi etorri!', '¡Bienvenido al puerto!', 'Welcome to the harbour!'],
      story: [
        {speaker:'Bira',eu:'Kaixo! Bira naiz. Eta zu, nor zara?',translation:['Kaixo! Bira naiz. Eta zu, nor zara?','¡Hola! Soy Bira. Y tú, ¿quién eres?','Hello! I am Bira. And you, who are you?']},
        {speaker:'Ane',eu:'Egun on! Ane naiz.',translation:['Egun on! Ane naiz.','¡Buenos días! Soy Ane.','Good morning! I am Ane.']},
        {speaker:'Bira',eu:'Pozten naiz, Ane!',translation:['Pozten naiz, Ane!','¡Encantado, Ane!','Nice to meet you, Ane!']},
        {speaker:'Ane',eu:'Agur, Bira!',translation:['Agur, Bira!','¡Adiós, Bira!','Goodbye, Bira!']},
      ],
      help: ['Irakurri elkarrizketa eta begiratu hitz berriei.','Lee el diálogo. Hoy conoceremos a los personajes del puerto.','Read the dialogue. Today we will meet the harbour characters.'],
      vocab: [
        {eu:'Kaixo!',gloss:['Agurra','¡Hola!','Hello!']},
        {eu:'Egun on!',gloss:['Goizeko agurra','¡Buenos días!','Good morning!']},
        {eu:'Agur!',gloss:['Agurra (hemen, agurtzean alde egiteko)','¡Adiós! (en esta escena)','Goodbye! (in this scene)']},
        {eu:'Eskerrik asko!',gloss:['Eskerrak emateko','¡Gracias!','Thank you!']},
        {eu:'ni / zu',gloss:['Izenordainak','yo / tú','I / you']},
      ] },
    {id:'izan',phase:'discover',kind:'grammar',title:['Hizkuntzaren giltza','La clave de las frases','The key to the sentences'],cardId:'izan-singular'},
    {id:'hello',phase:'practice',kind:'choice',title:['Agurtu Bira','Saluda a Bira','Greet Bira'],
      prompt:['Bira iritsi da eta «Kaixo!» esan dizu. Zein aukerarekin itzuliko diozu agurra?','Bira acaba de llegar y te dice «Kaixo!». ¿Con qué opción le devuelves el saludo?','Bira has just arrived and says “Kaixo!”. Which option returns the greeting?'],sentence:'Bira: Kaixo!',
      options:['Nor zara?','Kaixo!','Eskerrik asko!'],correct:'Kaixo!',
      hint:["Beste pertsonak agurtu zaitu. Bilatu agur bera.","Bira te ha saludado. Busca la opción que devuelve ese saludo.","Bira greeted you. Look for the option that returns the greeting."],
      feedback:['Kaixo! agurtzeko erabiltzen dugu.','Kaixo! se usa para saludar.','Kaixo! is used to greet someone.']},
    {id:'first-recall',phase:'practice',kind:'write',title:['Osatu esaldia','Completa la frase','Complete the sentence'],
      prompt:['Idatzi falta den adizkia.','Escribe la forma verbal que falta.','Write the missing verb form.'],sentence:'Ni Leire ___.',correct:'naiz',
      hint:["Begiratu ni izenordainari: lehen pertsonako adizkia behar duzu.","Fíjate en ni: necesitas la forma de primera persona de izan.","Look at ni: you need the first-person form of izan."],
      feedback:['Ni izenordainarekin naiz erabiltzen dugu.','Con ni utilizamos naiz.','With ni we use naiz.']},
    {id:'who',phase:'practice',kind:'grammar',title:['Beste norbait ezagutu','Conoce a otra persona','Meet someone else'],cardId:'nor-galdera'},
    {id:'listen',phase:'practice',kind:'listen',title:['Portuko ahotsa','Una voz en el puerto','A voice in the harbour'],
      prompt:['Zein da pertsonaiaren izena?','¿Cómo se llama el personaje?','What is the character called?'],sentence:'Nor da?',
      audioText:'Kaixo! Unai naiz.',options:['Ane','Unai','Miren'],correct:'Unai',
      hint:["Erreparatu naiz hitzaren aurretik dagoen izenari.","Fíjate en el nombre que aparece antes de naiz.","Listen or look for the name immediately before naiz."],
      feedback:['Unai da: «Unai naiz» esan du.','Es Unai: ha dicho «Unai naiz».','It is Unai: the character said “Unai naiz”.']},
    {id:'dialogue',phase:'practice',kind:'choice',title:['Elkarrizketa','Habla con Bira','Talk with Bira'],
      prompt:['Miren zara istorioan. Aukeratu erantzuna.','Imagina que eres Miren. Elige cómo responder.','Imagine you are Miren. Choose your reply.'],sentence:'Bira: Nor zara?',
      options:['Zu Miren zara.','Ni Miren naiz.','Bera Miren da.'],correct:'Ni Miren naiz.',
      hint:["Miren zara. Zeure buruaz hitz egiten ari zara.","Eres Miren. Estás hablando de ti, no de otra persona.","You are Miren. You are talking about yourself, not another person."],
      feedback:['Zeure burua aurkezteko naiz erabiltzen dugu.','Para presentarte a ti mismo, usa naiz.','To introduce yourself, use naiz.']},
    {id:'oral-practice',phase:'practice',kind:'speak',title:['Zure txanda','Tu turno de hablar','Your turn to speak'],
      prompt:['Irakurri eredua ozen. Aukeratu fikziozko beste izen bat eta esan berriro.','Di el modelo en voz alta. Elige otro nombre ficticio y repítelo. No hace falta grabar ni introducir tus datos.','Say the model out loud. Pick another fictional name and repeat it. No recording or personal details are needed.'],
      model:'Kaixo! Ni Ane naiz. Eta zu, nor zara?'},
    {id:'transfer-you',phase:'apply',kind:'write',title:['Beste pertsona bat','Un nuevo personaje','A new character'],
      prompt:['Pertsona berri bat ezagutu duzu. Galdetu nor den, zuzenean hari hitz eginez.','Acabas de conocer a alguien. Pregúntale quién es, hablándole directamente.','You meet someone new. Ask who they are, speaking directly to them.'],sentence:'Kaixo! …',correct:'Nor zara?',accepted:['Eta zu, nor zara?','Eta zu nor zara?','Zu nor zara?'],
      hint:["Erabili nor galde-hitza eta bigarren pertsonako adizkia.","Usa la palabra interrogativa nor y la forma de segunda persona.","Use the question word nor and the second-person form."],
      feedback:['Nor zara? Zuzenean beste pertsonari galdetzeko.','Nor zara? Sirve para preguntar directamente a otra persona.','Nor zara? asks the other person directly.']},
    {id:'transfer-other',phase:'apply',kind:'write',title:['Azken erronka','Último reto','Final challenge'],
      prompt:['Aurkeztu Maialen esaldi oso batean. Bera erabil dezakezu, edo izena bakarrik.','Presenta a Maialen en una frase completa. Puedes usar bera o empezar por su nombre.','Introduce Maialen in a complete sentence. You can use bera or start with her name.'],sentence:'Nor da? — …',correct:'Maialen da.',accepted:['Bera Maialen da.'],
      hint:["Maialen beste pertsona bat da. Erabili hirugarren pertsonako adizkia.","Maialen es otra persona. Utiliza la forma de tercera persona.","Maialen is someone else. Use the third-person form."],
      feedback:['Maialen da edo Bera Maialen da. Hirugarren pertsonan da erabiltzen dugu.','Maialen da o Bera Maialen da. Para la tercera persona usamos da.','Maialen da or Bera Maialen da. Use da for the third person.']},
  ],
  reviewItems:[
    {id:'review-self',prompt:['Aurkeztu zeure burua pertsonaia hau bazina.','Preséntate como si fueras este personaje.','Introduce yourself as this character.'],sentence:'June → …',correct:'June naiz.',accepted:['Ni June naiz.'],feedback:['June naiz. Ni izenordaina ez da beharrezkoa.','June naiz. El pronombre ni es opcional.','June naiz. The pronoun ni is optional.']},
    {id:'review-question',prompt:['Galdetu zuzenean nor den beste pertsona.','Pregunta directamente a la otra persona quién es.','Ask the other person directly who they are.'],sentence:'Egun on! …',correct:'Nor zara?',accepted:['Eta zu, nor zara?','Eta zu nor zara?','Zu nor zara?'],feedback:['Nor zara? Zu izenordainarekin zara erabiltzen dugu.','Nor zara? Con zu usamos zara.','Nor zara? With zu we use zara.']},
    {id:'review-other',prompt:['Erantzun esaldi oso batean. Pertsonaiaren izena Xabier da.','Responde con una frase completa. El personaje se llama Xabier.','Answer with a complete sentence. The character is called Xabier.'],sentence:'Nor da? — …',correct:'Xabier da.',accepted:['Bera Xabier da.'],feedback:['Xabier da. Hirugarren pertsonan da.','Xabier da. Tercera persona: da.','Xabier da. Third person: da.']},
  ],
},...EARLY_ADVENTURES,...EVERYDAY_ADVENTURES,...FINAL_ADVENTURES];
export const FIRST_BIRA_MISSION = BIRA_MISSIONS[0];
// Internal curricular metadata. Only titles and availability are rendered.
export const BIRA_CURRICULUM = [
  {level:'A1',themes:[
    {title:['Nor naiz?', 'Quién soy', 'Who I am'] as Copy, missionId:'kaixo-bira'},
    {title:['Familia eta lagunak','Familia y amigos','Family and friends'] as Copy, missionId:'familia-eta-lagunak'},
    {title:['Etxea','La casa','Home'] as Copy, missionId:'etxea'},
    {title:['Eskola','La escuela','School'] as Copy, missionId:'eskola'},
    {title:['Eguneroko bizimodua','Vida cotidiana','Everyday life'] as Copy, missionId:'eguneroko-bizimodua'},
    {title:['Janaria eta edaria','Comida y bebida','Food and drink'] as Copy, missionId:'janaria-eta-edaria'},
    {title:['Herria eta garraioa','Pueblo y transporte','Town and transport'] as Copy, missionId:'herria-eta-garraioa'},
    {title:['Denbora eta eguraldia','Tiempo y clima','Time and weather'] as Copy, missionId:'denbora-eta-eguraldia'},
    {title:['Gorputza eta osasuna','Cuerpo y salud','Body and health'] as Copy, missionId:'gorputza-eta-osasuna'},
    {title:['Zaletasunak eta aisialdia','Aficiones y ocio','Hobbies and leisure'] as Copy, missionId:'zaletasunak-eta-aisialdia'},
    {title:['Gure herriko eguna','El día de nuestro pueblo','Our town day'] as Copy, missionId:'gure-herriko-eguna'},
  ]},
  {level:'A2',themes:[]},
  {level:'B1',themes:[]},
  {level:'B2',themes:[]},
  {level:'C1',themes:[]},
] as const;
