import { SUMMIT_BANK, SUMMIT_SOURCE_NOTES } from './biraSummit';
import { PLAZA_BANK, PLAZA_SOURCE_NOTES } from './biraPlaza';
import { FOREST_BANK, FOREST_SOURCE, FOREST_SOURCE_NOTE } from './biraForest';
import type { Copy } from './biraCurriculum';
import type { LabExercise, LabTopic } from './biraLab';

export type BankRole='discover'|'practice'|'reinforce'|'check';
export type BankCompetency='lexikoa'|'gramatika'|'irakurmena'|'idazmena';
export type BankMeta={level:'A1'|'A2';missionId:'kaixo-bira';role:BankRole;difficulty:1|2|3;competency:BankCompetency;concept:LabTopic;source:string[]};
export type BankExercise=LabExercise&{bank:BankMeta};
export const BANK_ROLE_LABELS:{id:Exclude<BankRole,'check'>;title:Copy}[]=[
  {id:'discover',title:['Ezagutu','Descubrir','Discover']},
  {id:'practice',title:['Praktikatu','Practicar','Practise']},
  {id:'reinforce',title:['Indartu','Reforzar','Reinforce']},
];
const bi=(s:string):Copy=>[s,s,s];
const lexical='lexikoa:editorial_lexical_groups/ez-a1a2-a1-nor-naiz';
const h='hitzbira@93036f47061585dad697f52430173b064ea61186:bidea/data.js#P1,a1a2-k2-i1';
const r='sustrai-irakurmena@80706d8ad161a30a529158e64234bd7f0777ca85:reading-kit.js,app.js';
const z='sustrai-irakurmena@80706d8ad161a30a529158e64234bd7f0777ca85:jokoak/zinok/core.js';
const m='sustrai-irakurmena@80706d8ad161a30a529158e64234bd7f0777ca85:jokoak/mintzakats/core.js,jokoak/teusk/core.js';
export const BANK_SOURCE_NOTES={
  [FOREST_SOURCE]:FOREST_SOURCE_NOTE,
  ...PLAZA_SOURCE_NOTES,
  ...SUMMIT_SOURCE_NOTES,
  [lexical]:'Reviewed draft vocabulary selection only; no draft definitions or examples exported.',
  [h]:'Internal source pattern: person and izan; independent original activities.',
  [r]:'Reading context, separated practice and assessment; independent original passages.',
  [z]:'Distractor exclusion and matching pattern; no adult lexical items copied.',
  [m]:'Error correction and grammar-question pattern; no speed score or adult items copied.',
};
function authored(exercise:LabExercise,role:BankRole,difficulty:1|2|3,competency:BankCompetency,source:string[]):BankExercise{
  return {...exercise,bank:{level:'A1',missionId:'kaixo-bira',role,difficulty,competency,concept:exercise.topic,source}};
}
type ChoiceInput={id:string;topic:LabTopic;title:Copy;prompt:Copy;model?:string;passage?:string[];choices:string[];correct:number;hint:Copy;feedback:Copy;cardId?:string};
function choice(x:ChoiceInput,role:BankRole,difficulty:1|2|3,competency:BankCompetency,source:string[]):BankExercise{
  const {choices,correct,...rest}=x;
  return authored({...rest,version:1,mechanic:x.topic==='irakurmena'?'reading':'dialogue',format:'choice',options:choices.map((label,i)=>({id:'o'+i,label:bi(label)})),correct:'o'+correct},role,difficulty,competency,source);
}
type WriteInput={id:string;topic:LabTopic;title:Copy;prompt:Copy;model?:string;passage?:string[];accepted:string[];hint:Copy;feedback:Copy;cardId?:string;mechanic:'correct'|'transform'|'guided'};
function write(x:WriteInput,role:BankRole,difficulty:1|2|3,competency:BankCompetency,source:string[]):BankExercise{
  return authored({...x,version:1,format:'write'},role,difficulty,competency,source);
}
// All dialogue, examples, prompts and passages below are original. Sources identify
// the lexical selection or a reusable teaching pattern, never editorial publication.
const greetings:BankExercise[]=[
  choice({id:'bank-agur-discover',topic:'agurrak',title:['Eguneko agurrak','Saludos a lo largo del día','Greetings through the day'],
    model:'Goizean: Egun on! · Arratsaldean: Arratsalde on! · Gauean: Gabon!',
    prompt:['Arratsaldea da. Aukeratu arratsaldeko agurra.','Es por la tarde. Elige el saludo específico de la tarde.','It is afternoon. Choose the specific afternoon greeting.'],
    choices:['Gabon!','Arratsalde on!','Egun on!'],correct:1,
    hint:['Begiratu ereduko bigarren agurrari.','Mira el segundo saludo del modelo.','Look at the second greeting in the model.'],
    feedback:['Arratsalde on! Arratsaldeko agurra da.','Arratsalde on! Es el saludo de la tarde.','Arratsalde on! An afternoon greeting.']},'discover',1,'lexikoa',[lexical,z]),
  authored({id:'bank-agur-practice',version:1,topic:'agurrak',mechanic:'match',format:'select',unique:true,
    title:['Goiza, arratsaldea, gaua','Mañana, tarde y noche','Morning, afternoon and night'],
    prompt:['Lotu eguneko unea dagokion agurrarekin.','Relaciona cada momento del día con su saludo específico.','Match each time of day to its specific greeting.'],
    rows:[{id:'morning',label:'Goiza',expected:'morning'},{id:'evening',label:'Arratsaldea',expected:'evening'},{id:'night',label:'Gaua',expected:'night'}],
    options:[{id:'night',label:bi('Gabon!')},{id:'morning',label:bi('Egun on!')},{id:'evening',label:bi('Arratsalde on!')}],
    hint:['Egun on goizean, arratsalde on arratsaldean.','Egun on por la mañana, arratsalde on por la tarde.','Egun on in the morning, arratsalde on in the afternoon.'],
    feedback:['Goiza: egun on; arratsaldea: arratsalde on; gaua: gabon.','Mañana: egun on; tarde: arratsalde on; noche: gabon.','Morning: egun on; afternoon: arratsalde on; night: gabon.']},'practice',1,'lexikoa',[lexical,z]),
  write({id:'bank-agur-ref-night',topic:'agurrak',mechanic:'guided',title:['Gaueko agurra','El saludo de la noche','A nighttime greeting'],
    prompt:['Gaua da. Idatzi landu dugun gaueko agurra.','Es de noche. Escribe el saludo específico de la noche que has aprendido.','It is nighttime. Write the specific greeting you learned.'],
    accepted:['Gabon!'],hint:['Hitz bakarra da.','Es una sola palabra.','It is one word.'],
    feedback:['Gabon!','Gabon! Buenas noches.','Gabon! Good night.']},'reinforce',2,'lexikoa',[lexical]),
  choice({id:'bank-agur-ref-help',topic:'agurrak',title:['Laguntza eskertzea','Dar las gracias por la ayuda','Thanking someone for help'],
    model:'Ane: Hona hemen zure liburua.',prompt:['Anek liburua eman dizu. Eman eskerrak.','Ane te entrega tu libro. Dale las gracias.','Ane hands you your book. Thank her.'],
    choices:['Nor da?','Eskerrik asko!','Arratsalde on!'],correct:1,
    hint:['Eskerrak eman nahi dituzu.','Quieres expresar agradecimiento.','You want to express thanks.'],
    feedback:['Eskerrik asko! Eskerrak emateko.','Eskerrik asko! Para agradecer.','Eskerrik asko! To thank someone.']},'reinforce',2,'lexikoa',[lexical,z]),
  write({id:'bank-agur-check-afternoon',topic:'agurrak',mechanic:'guided',title:['Liburutegiko agurra','Saludo en la biblioteca','Greeting at the library'],
    prompt:['Arratsaldea da. Idatzi arratsaldeko agurra, bi hitzetan.','Llegas a la biblioteca por la tarde. Escribe el saludo específico de la tarde, en dos palabras.','You arrive at the library in the afternoon. Write the specific two-word afternoon greeting.'],
    accepted:['Arratsalde on!'],hint:['Arratsaldeko agurra.','Saludo de la tarde.','Afternoon greeting.'],
    feedback:['Arratsalde on!','Arratsalde on! Buenas tardes.','Arratsalde on! Good afternoon.']},'check',3,'lexikoa',[lexical]),
  choice({id:'bank-agur-check-thanks',topic:'agurrak',title:['Eskerrak portuan','Agradecimiento en el puerto','Thanks at the harbour'],
    model:'Bira: Hona hemen zure poltsa.',prompt:['Birak poltsa itzuli dizu. Aukeratu eskerrak emateko esaldia.','Bira te devuelve tu bolsa. Elige la expresión de agradecimiento.','Bira returns your bag. Choose the expression of thanks.'],
    choices:['Egun on!','Nor zara?','Eskerrik asko!'],correct:2,
    hint:['Eskerrak emateko esaldia.','La expresión de agradecimiento.','Expression of thanks.'],
    feedback:['Eskerrik asko!','Eskerrik asko! Muchas gracias.','Eskerrik asko! Thank you.']},'check',2,'lexikoa',[lexical,z]),
];
const izan:BankExercise[]=[
  choice({id:'bank-izan-discover',topic:'izan',cardId:'izan-singular',title:['Nork hitz egiten du?','¿Quién está hablando?','Who is speaking?'],
    model:'Ni naiz · Zu zara · Bera da',prompt:['Aukeratu Anek bere burua aurkezteko esaldia.','Elige la frase con la que Ane se presenta a sí misma.','Choose the sentence Ane uses to introduce herself.'],
    choices:['Ane da.','Ane naiz.','Ane zara.'],correct:1,
    hint:['Anek bere buruaz hitz egiten du.','Ane habla de sí misma.','Ane is talking about herself.'],
    feedback:['Ane naiz. Lehen pertsona.','Ane naiz. Primera persona.','Ane naiz. First person.']},'discover',1,'gramatika',[lexical,h]),
  authored({id:'bank-izan-practice',version:1,topic:'izan',cardId:'izan-singular',mechanic:'cloze',format:'fill',
    title:['Portuko izenak','Los nombres del puerto','Names at the harbour'],prompt:['Osatu adizkiak.','Completa las formas de izan.','Complete the forms of izan.'],
    fields:[{id:'a',label:'Ni Beñat ___.',accepted:['naiz']},{id:'b',label:'Bera Uxue ___.',accepted:['da']},{id:'c',label:'Zu June ___.',accepted:['zara']}],
    hint:['Ni, bera, zu: hiru pertsona desberdin.','Ni, bera, zu: tres personas diferentes.','Ni, bera, zu: three different persons.'],
    feedback:['Ni Beñat naiz. Bera Uxue da. Zu June zara.','Ni Beñat naiz. Bera Uxue da. Zu June zara.','Ni Beñat naiz. Bera Uxue da. Zu June zara.']},'practice',2,'gramatika',[h,m]),
  write({id:'bank-izan-ref-error',topic:'izan',cardId:'izan-singular',mechanic:'correct',title:['Aditz okerra','El verbo equivocado','The wrong verb'],
    model:'Ni Uxue zara.',prompt:['Aldatu adizkia bakarrik. Idatzi esaldi osoa.','Corrige únicamente el verbo y escribe la frase completa.','Correct only the verb and write the full sentence.'],
    accepted:['Ni Uxue naiz.'],hint:['Ni izenordaina lehen pertsonakoa da.','Ni es la primera persona.','Ni is first person.'],
    feedback:['Ni Uxue naiz.','Ni Uxue naiz. Con ni usamos naiz.','Ni Uxue naiz. Use naiz with ni.']},'reinforce',2,'gramatika',[h,m]),
  write({id:'bank-izan-ref-intro',topic:'izan',cardId:'izan-singular',mechanic:'guided',title:['Pertsonaia berria','Un personaje nuevo','A new character'],
    prompt:['Irudikatu Olatz zarela. Aurkeztu zeure burua esaldi oso batean; ni aukerakoa da.','Imagina que eres Olatz. Preséntate en una frase completa; ni es opcional.','Imagine you are Olatz. Introduce yourself in a complete sentence; ni is optional.'],
    accepted:['Olatz naiz.','Ni Olatz naiz.'],hint:['Zure buruaz ari zara.','Hablas de ti.','You are talking about yourself.'],
    feedback:['Olatz naiz edo Ni Olatz naiz.','Olatz naiz o Ni Olatz naiz.','Olatz naiz or Ni Olatz naiz.']},'reinforce',3,'idazmena',[h]),
  write({id:'bank-izan-check-transform',topic:'izan',cardId:'izan-singular',mechanic:'transform',title:['Maddiren aurkezpena','Presentar a Maddi','Introduce Maddi'],
    model:'Ni Maddi naiz.',prompt:['Aldatu esaldia beste pertsona bati Maddi aurkezteko; bera aukerakoa da.','Transforma la frase para presentar a Maddi a otra persona; bera es opcional.','Change the sentence to introduce Maddi to someone else; bera is optional.'],
    accepted:['Maddi da.','Bera Maddi da.'],hint:['Hirugarren pertsona.','Tercera persona.','Third person.'],
    feedback:['Maddi da edo Bera Maddi da.','Maddi da o Bera Maddi da.','Maddi da or Bera Maddi da.']},'check',3,'idazmena',[h]),
  authored({id:'bank-izan-check-fill',version:1,topic:'izan',cardId:'izan-singular',mechanic:'cloze',format:'fill',
    title:['Bi aurkezpen','Dos presentaciones','Two introductions'],prompt:['Idatzi falta diren adizkiak.','Escribe las formas verbales que faltan.','Write the missing verb forms.'],
    fields:[{id:'a',label:'Zu Peru ___.',accepted:['zara']},{id:'b',label:'Ni Arantza ___.',accepted:['naiz']}],
    hint:['Pertsonari erreparatu.','Fíjate en la persona.','Look at the person.'],
    feedback:['Zu Peru zara. Ni Arantza naiz.','Zu Peru zara. Ni Arantza naiz.','Zu Peru zara. Ni Arantza naiz.']},'check',2,'gramatika',[h,m]),
];
const questions:BankExercise[]=[
  choice({id:'bank-nor-discover',topic:'nor',cardId:'nor-galdera',title:['Nori galdetzen diozu?','¿A quién estás hablando?','Who are you speaking to?'],
    model:'Zuzenean: Nor zara? · Beste pertsona bati buruz: Nor da?',
    prompt:['Aukeratu zure solaskideari nor den galdetzeko galdera.','Elige la pregunta que haces directamente a tu interlocutor para saber quién es.','Choose the question you ask someone directly to find out who they are.'],
    choices:['Nor da?','Nor zara?','Bira naiz.'],correct:1,
    hint:['Zuzenean ari zara.','Hablas directamente con esa persona.','You are speaking directly to the person.'],
    feedback:['Nor zara? Zuzenean galdetzeko.','Nor zara? Para preguntar directamente.','Nor zara? When asking directly.']},'discover',1,'gramatika',[lexical,m]),
  authored({id:'bank-nor-practice',version:1,topic:'nor',cardId:'nor-galdera',mechanic:'dialogue',format:'select',unique:false,
    title:['Galderaren erantzuna','La respuesta a la pregunta','Answering the question'],
    prompt:['Aukeratu galdera bakoitzari dagokion erantzuna.','Elige la respuesta correspondiente a cada pregunta, según el personaje indicado.','Choose the answer to each question using the indicated character.'],
    rows:[{id:'self',label:'Nor zara? (Iratxe) — ___',expected:'self'},{id:'other',label:'Nor da? (Oier) — ___',expected:'other'}],
    options:[{id:'other',label:bi('Oier da.')},{id:'self',label:bi('Iratxe naiz.')},{id:'distractor',label:bi('Oier zara.')}],
    hint:['Nor zara? Zeure buruaz. Nor da? Beste pertsona batez.','Nor zara? Hablas de ti. Nor da? Hablas de otra persona.','Nor zara? About yourself. Nor da? About someone else.'],
    feedback:['Nor zara? Iratxe naiz. Nor da? Oier da.','Nor zara? Iratxe naiz. Nor da? Oier da.','Nor zara? Iratxe naiz. Nor da? Oier da.']},'practice',2,'gramatika',[h,m]),
  write({id:'bank-nor-ref-direct',topic:'nor',cardId:'nor-galdera',mechanic:'guided',title:['Galdera zuzena','Una pregunta directa','A direct question'],
    prompt:['Pertsona berri bati zuzenean galdetu nor den. Idatzi nor erabiliz landu dugun galdera.','Pregunta directamente a una persona nueva quién es. Escribe la pregunta que hemos trabajado con nor.','Ask a new person directly who they are. Write the question with nor that we practised.'],
    accepted:['Nor zara?','Zu nor zara?','Eta zu, nor zara?','Eta zu nor zara?'],hint:['Bigarren pertsona.','Segunda persona.','Second person.'],
    feedback:['Nor zara?','Nor zara? ¿Quién eres?','Nor zara? Who are you?']},'reinforce',3,'idazmena',[lexical,m]),
  write({id:'bank-nor-ref-third',topic:'nor',cardId:'nor-galdera',mechanic:'correct',title:['Hirugarren pertsona','La tercera persona','The third person'],
    model:'Nor zara?',prompt:['Beste pertsona bati buruz galdetu nahi duzu. Aldatu adizkia bakarrik.','Quieres preguntar por una tercera persona. Cambia únicamente el verbo.','You want to ask about a third person. Change only the verb.'],
    accepted:['Nor da?'],hint:['Bera: da.','Bera: da.','Bera: da.'],
    feedback:['Nor da?','Nor da? ¿Quién es?','Nor da? Who is it?']},'reinforce',2,'gramatika',[h,m]),
  choice({id:'bank-nor-check-context',topic:'nor',cardId:'nor-galdera',title:['Pertsona baten izena','La identidad de una persona','A person’s identity'],
    model:'Ane: Bera Unai da.',prompt:['Anek beste pertsona bat aurkeztu du. Zein galderari erantzun dio?','Ane ha presentado a otra persona. ¿A qué pregunta ha respondido?','Ane introduced another person. Which question did she answer?'],
    choices:['Nor zara?','Egun on!','Nor da?'],correct:2,
    hint:['Beste pertsona bati buruz.','Sobre otra persona.','About another person.'],
    feedback:['Nor da? Bera Unai da.','Nor da? Bera Unai da.','Nor da? Bera Unai da.']},'check',2,'gramatika',[m]),
  write({id:'bank-nor-check-question',topic:'nor',cardId:'nor-galdera',mechanic:'guided',title:['Bisitaria','El visitante','The visitor'],
    prompt:['Bisitaria zure aurrean dago. Galdetu zuzenean nor den, nor erabiliz.','El visitante está delante de ti. Pregúntale directamente quién es usando nor.','A visitor is standing in front of you. Ask them directly who they are using nor.'],
    accepted:['Nor zara?','Zu nor zara?','Eta zu, nor zara?','Eta zu nor zara?'],hint:['Zuzenean.','Directamente.','Directly.'],
    feedback:['Nor zara?','Nor zara?','Nor zara?']},'check',3,'idazmena',[m]),
];
const reading:BankExercise[]=[
  choice({id:'bank-read-discover',topic:'irakurmena',title:['Txartel bat','Una tarjeta','A card'],
    passage:['Kaixo! Ni Uxue naiz. Bera Mikel da. Agur!'],
    prompt:['Nor da beste pertsona? Bilatu bera hitzaren ondoko izena.','¿Quién es la otra persona? Busca el nombre después de Bera.','Who is the other person? Find the name after Bera.'],
    choices:['Mikel','Uxue','Bira'],correct:0,hint:['Bera Mikel da.','Bera Mikel da.','Bera Mikel da.'],
    feedback:['Testuan: Bera Mikel da.','En el texto: Bera Mikel da.','The text says: Bera Mikel da.']},'discover',1,'irakurmena',[r]),
  choice({id:'bank-read-practice',topic:'irakurmena',title:['Harrerako mezua','El mensaje de recepción','The welcome message'],
    passage:['Egun on! Ni Eneko naiz. Bera Garazi da.','Garazi: Pozten naiz!'],
    prompt:['Nork idatzi du lehen mezua?','¿Quién ha escrito el primer mensaje?','Who wrote the first message?'],
    choices:['Garazi','Eneko','Ane'],correct:1,hint:['Lehen mezuan ni hitzaren ondoren dagoen izena bilatu.','Busca el nombre que sigue a ni en el primer mensaje.','Find the name after ni in the first message.'],
    feedback:['Lehen mezuak dio: Ni Eneko naiz.','El primer mensaje dice: Ni Eneko naiz.','The first message says: Ni Eneko naiz.']},'practice',2,'irakurmena',[r]),
  authored({id:'bank-read-ref-order',version:1,topic:'irakurmena',mechanic:'rebuild',format:'order',
    title:['Mezuen segida','La secuencia de mensajes','The message sequence'],
    prompt:['Lehenik, Anek bere burua aurkezten du; gero, Ikerrek erantzuten du; azkenik, Anek agur esaten du. Ordenatu mezuak.','Primero Ane se presenta, luego Iker responde y al final Ane se despide. Ordena los mensajes.','First Ane introduces herself, then Iker replies, then Ane says goodbye. Order the messages.'],
    tokens:[{id:'end',label:'Ane: Agur, Iker!'},{id:'self',label:'Ane: Kaixo! Ane naiz.'},{id:'reply',label:'Iker: Iker naiz.'}],solutions:[['self','reply','end']],
    hint:['Aneren aurkezpena lehenik.','Empieza por la presentación de Ane.','Start with Ane’s introduction.'],
    feedback:['Ane naiz → Iker naiz → Agur, Iker.','Ane naiz → Iker naiz → Agur, Iker.','Ane naiz → Iker naiz → Agur, Iker.']},'reinforce',2,'irakurmena',[r]),
  authored({id:'bank-read-ref-turn',version:1,topic:'irakurmena',mechanic:'cloze',format:'fill',
    title:['Testuaren laburpena','Completa el resumen','Complete the summary'],
    passage:['Bira: Egun on! Nor zara?','Alaia: Alaia naiz. Bera Markel da.','Bira: Pozten naiz!'],
    prompt:['Osatu laburpeneko izena, testuan oinarrituta.','Completa el nombre que falta en el resumen, basándote en el texto.','Fill in the missing name in the summary, using the text.'],
    fields:[{id:'person',label:'Alaiak bere burua eta ___ aurkeztu ditu.',accepted:['Markel']}],
    hint:['Bigarren mezuko bigarren esaldia irakurri.','Lee la segunda frase del segundo mensaje.','Read the second sentence of the second message.'],
    feedback:['Alaiak dio: Bera Markel da.','Alaia dice: Bera Markel da.','Alaia says: Bera Markel da.']},'reinforce',3,'irakurmena',[r]),
  choice({id:'bank-read-check-note',topic:'irakurmena',title:['Eskolako oharra','Una nota de la escuela','A note from school'],
    passage:['Arratsalde on! Ni Naia naiz. Bera Iñaki da.','Iñaki: Kaixo, Naia!'],
    prompt:['Nor da Naiak aurkezten duen pertsona?','¿A quién presenta Naia?','Who does Naia introduce?'],
    choices:['Iñaki','Naia','Bira'],correct:0,hint:['Irakurri lehen mezua.','Lee el primer mensaje.','Read the first message.'],
    feedback:['Testuan: Bera Iñaki da.','El texto dice: Bera Iñaki da.','The text says: Bera Iñaki da.']},'check',2,'irakurmena',[r]),
  choice({id:'bank-read-check-exchange',topic:'irakurmena',title:['Itsasoko etxola','La caseta junto al mar','The hut by the sea'],
    passage:['Naroa: Kaixo! Naroa naiz. Nor zara?','Ander: Ander naiz. Bera Lur da.','Naroa: Pozten naiz!'],
    prompt:['Nork egin du galdera?','¿Quién ha formulado la pregunta?','Who asked the question?'],
    choices:['Ander','Lur','Naroa'],correct:2,hint:['Bilatu galdera-ikurra.','Busca el signo de interrogación.','Find the question mark.'],
    feedback:['Naroak galdetu du: Nor zara?','Naroa pregunta: Nor zara?','Naroa asks: Nor zara?']},'check',3,'irakurmena',[r]),
];
export const BIRA_BANK:BankExercise[]=[...greetings,...izan,...questions,...reading,...FOREST_BANK,...PLAZA_BANK,...SUMMIT_BANK];
export const BIRA_BANK_PRACTICE=BIRA_BANK.filter(e=>e.bank.role!=='check');
export const BIRA_BANK_CHECKS=BIRA_BANK.filter(e=>e.bank.role==='check');
export function bankChecks(topic:LabTopic){return BIRA_BANK_CHECKS.filter(e=>e.topic===topic);}
export function bankPreparation(topic:LabTopic){return BIRA_BANK_PRACTICE.filter(e=>e.topic===topic&&(e.bank.role==='discover'||e.bank.role==='practice'));}
export function bankMeta(exercise:LabExercise):BankMeta{
  const newItem=BIRA_BANK.find(e=>e.id===exercise.id);
  if(newItem)return newItem.bank;
  const competency:BankCompetency=exercise.topic==='irakurmena'?'irakurmena':exercise.topic==='agurrak'?'lexikoa':exercise.mechanic==='guided'?'idazmena':'gramatika';
  const role:BankRole=exercise.mechanic==='correct'||exercise.mechanic==='transform'||exercise.mechanic==='guided'?'reinforce':'practice';
  return {level:'A1',missionId:'kaixo-bira',role,difficulty:role==='reinforce'?2:1,competency,concept:exercise.topic,source:['bira-07:original']};
}
