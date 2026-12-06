import type { Copy } from './biraCurriculum';
import type { LabExercise } from './biraLab';

export type StoryParagraph={id:string;text:string};
export type StoryQuestion={exercise:LabExercise;evidence:string[];skill:'detail'|'speaker'|'sequence'|'context'};
export type StoryChapter={id:string;version:number;missionId:'kaixo-bira';title:Copy;genre:Copy;teaser:Copy;paragraphs:StoryParagraph[];glosses:{word:string;meaning:Copy}[];questions:StoryQuestion[];ending:Copy;grammarIds:string[];practiceTopic:'izan'|'nor'|'irakurmena';internalDifficulty:1|2|3};
const bi=(s:string):Copy=>[s,s,s];
const base=(id:string,prompt:Copy,feedback:Copy)=>({id,version:1,topic:'irakurmena' as const,title:prompt,prompt,hint:feedback,feedback});
function choice(id:string,prompt:Copy,options:string[],correct:number,evidence:string[],feedback:Copy,skill:StoryQuestion['skill']='detail'):StoryQuestion{
  return {exercise:{...base(id,prompt,feedback),mechanic:'reading',format:'choice',options:options.map((label,i)=>({id:'o'+i,label:bi(label)})),correct:'o'+correct},evidence,skill};
}
function fill(id:string,prompt:Copy,label:string,accepted:string[],evidence:string[],feedback:Copy):StoryQuestion{
  return {exercise:{...base(id,prompt,feedback),mechanic:'cloze',format:'fill',fields:[{id:'gap',label,accepted}]},evidence,skill:'context'};
}
export const BIRA_STORY={
  id:'portuko-gutuna',
  title:['Portuko gutun misteriotsua','La carta misteriosa del puerto','The mysterious harbour letter'] as Copy,
  description:['Lidek, Peruk eta Birak gutun bat aurkitu dute. Nork idatzi du?','Lide, Peru y Bira encuentran una carta. ¿Quién la ha escrito?','Lide, Peru and Bira find a letter. Who wrote it?'] as Copy,
  source:{pattern:'Sustrai Irakurmena: reading-kit.js, app.js',commit:'80706d8ad161a30a529158e64234bd7f0777ca85',content:'original',editorial:'independent-review-pending'},
};
export const STORY_CHAPTERS:StoryChapter[]=[
  {id:'gutuna',version:1,missionId:'kaixo-bira',title:['Gutun urdina','La carta azul','The blue letter'],genre:['Ipuina','Relato','Story'],internalDifficulty:1,
    teaser:['Portuan zerbait berezia dago.','Algo especial aparece en el puerto.','Something unusual appears at the harbour.'],
    paragraphs:[
      {id:'p1',text:'Lide eta Peru portuan daude. Bira ere han dago.'},
      {id:'p2',text:'Lidek gutun urdin bat aurkitu du. Gutunean izen bat dago: Ane.'},
      {id:'p3',text:'Peru: Nor da Ane? Bira: Ane nire laguna da.'},
    ],
    glosses:[{word:'gutuna',meaning:['Idatzizko mezua','La carta','The letter']},{word:'urdina',meaning:['Kolore bat','Azul','Blue']},{word:'laguna',meaning:['Lagun bat','Amigo/a','Friend']},{word:'aurkitu du',meaning:['Orain badaki non dagoen','Ha encontrado','Has found']}],
    questions:[
      choice('gutuna-color',['Zer koloretakoa da gutuna?','¿De qué color es la carta?','What colour is the letter?'],['Gorria','Urdina','Berdea'],1,['p2'],['Gutuna urdina da.','La carta es azul.','The letter is blue.']),
      fill('gutuna-name',['Osatu gutuneko izena.','Completa el nombre que aparece en la carta.','Fill in the name on the letter.'],'Gutunean ___ izena dago.',['Ane'],['p2'],['Gutunean Ane izena dago.','En la carta aparece el nombre Ane.','The name Ane appears on the letter.']),
      choice('gutuna-person',['Nor da Ane?','¿Quién es Ane?','Who is Ane?'],['Biraren laguna','Peru','Lide'],0,['p3'],['Ane Biraren laguna da.','Ane es amiga de Bira.','Ane is Bira’s friend.'],'speaker'),
    ],
    ending:['Ane bilatu behar dute. Non dago?','Ahora tienen que buscar a Ane. ¿Dónde estará?','Now they must find Ane. Where is she?'],
    grammarIds:['nor-galdera'],practiceTopic:'nor'},
  {id:'ane',version:1,missionId:'kaixo-bira',title:['Aneren mezua','El mensaje de Ane','Ane’s message'],genre:['Elkarrizketa','Diálogo','Dialogue'],internalDifficulty:2,
    teaser:['Gutunak beste mezu bat dauka.','La carta contiene otro mensaje.','The letter contains another message.'],
    paragraphs:[
      {id:'p1',text:'Gutunean beste mezu bat dago: «Kaixo! Ni Ane naiz. Liburutegian nago. Zatozte!»'},
      {id:'p2',text:'Lide: Bira, non dago liburutegia? Bira: Portutik gertu dago.'},
      {id:'p3',text:'Liburutegian, Ane eta Iker daude. Ane: Ongi etorri! Bera Iker da.'},
      {id:'p4',text:'Iker: Kaixo! Iker naiz. Hona hemen kutxa bat.'},
    ],
    glosses:[{word:'liburutegian',meaning:['Liburuak dauden lekuan','En la biblioteca','At the library']},{word:'zatozte',meaning:['Etorri hona','Venid','Come here']},{word:'gertu',meaning:['Ez urrun','Cerca','Near']},{word:'kutxa',meaning:['Gauzak gordetzeko ontzia','Caja','Box']}],
    questions:[
      choice('ane-place',['Non dago Ane?','¿Dónde está Ane?','Where is Ane?'],['Portuan','Liburutegian','Etxean'],1,['p1'],['Anek dio: Liburutegian nago.','Ane dice: estoy en la biblioteca.','Ane says: I am at the library.']),
      choice('ane-intro',['Nork aurkezten du Iker?','¿Quién presenta a Iker?','Who introduces Iker?'],['Peruk','Anek','Lidek'],1,['p3'],['Anek dio: Bera Iker da.','Ane dice: Bera Iker da.','Ane says: Bera Iker da.'],'speaker'),
      fill('ane-box',['Zer erakusten du Ikerrek? Osatu izena.','¿Qué muestra Iker? Completa la palabra.','What does Iker show? Fill in the word.'],'Hona hemen ___ bat.',['kutxa'],['p4'],['Ikerrek kutxa bat erakusten du.','Iker muestra una caja.','Iker shows a box.']),
    ],
    ending:['Kutxa itxita dago. Zer dago barruan?','La caja está cerrada. ¿Qué habrá dentro?','The box is closed. What is inside?'],
    grammarIds:['izan-singular'],practiceTopic:'izan'},
  {id:'kutxa',version:1,missionId:'kaixo-bira',title:['Kutxaren sekretua','El secreto de la caja','The secret of the box'],genre:['Ipuina','Relato','Story'],internalDifficulty:3,
    teaser:['Ikerrek kutxa ireki nahi du.','Iker quiere abrir la caja.','Iker wants to open the box.'],
    paragraphs:[
      {id:'p1',text:'Ikerrek kutxa ireki du. Barruan mapa bat dago.'},
      {id:'p2',text:'Mapan zuhaitz handi bat dago, eta zuhaitzaren ondoan etxe txiki bat.'},
      {id:'p3',text:'Ane: Begira! Mapan beste izen bat dago: Maddi. Peru: Nor da Maddi?'},
      {id:'p4',text:'Bira: Maddi basoan bizi da. Nire laguna da. Lide: Goazen basora!'},
    ],
    glosses:[{word:'barruan',meaning:['Barnean','Dentro','Inside']},{word:'mapa',meaning:['Lekuak erakusten dituen irudia','Mapa','Map']},{word:'zuhaitza',meaning:['Landare handi bat','Árbol','Tree']},{word:'basoan',meaning:['Zuhaitz asko dauden lekuan','En el bosque','In the forest']},{word:'goazen',meaning:['Joan gaitezen','Vamos','Let’s go']}],
    questions:[
      choice('kutxa-object',['Zer dago kutxaren barruan?','¿Qué hay dentro de la caja?','What is inside the box?'],['Gutun bat','Mapa bat','Liburu bat'],1,['p1'],['Barruan mapa bat dago.','Dentro hay un mapa.','There is a map inside.']),
      {exercise:{...base('kutxa-order',['Ordenatu gertakariak testuaren arabera.','Ordena los hechos según el texto.','Order the events according to the text.'],['Kutxa ireki, mapa ikusi eta basora joatea erabaki dute.','Abren la caja, miran el mapa y deciden ir al bosque.','They open the box, look at the map and decide to go to the forest.']),mechanic:'rebuild',format:'order',tokens:[{id:'forest',label:'Lide: Goazen basora!'},{id:'map',label:'Mapan Maddi izena dago.'},{id:'box',label:'Ikerrek kutxa ireki du.'}],solutions:[['box','map','forest']]},evidence:['p1','p3','p4'],skill:'sequence'},
      choice('kutxa-next',['Nora joan nahi dute?','¿Adónde quieren ir?','Where do they want to go?'],['Liburutegira','Portura','Basora'],2,['p4'],['Lidek dio: Goazen basora!','Lide dice: ¡Vamos al bosque!','Lide says: Let’s go to the forest!'],'context'),
    ],
    ending:['Mapako lehen pista argitu dute. Hurrengo istorioa basoan hasiko da.','Han resuelto la primera pista del mapa. La siguiente historia comenzará en el bosque.','They have solved the first clue on the map. The next story will begin in the forest.'],
    grammarIds:['nor-galdera'],practiceTopic:'irakurmena'},
];
export function getStoryChapter(id:string|undefined){return STORY_CHAPTERS.find(c=>c.id===id);}
