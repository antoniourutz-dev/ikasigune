import type { LabTopic } from './biraLab';
import type { Copy } from './biraCurriculum';
import type { LabExercise } from './biraLab';

export type StoryParagraph={id:string;text:string};
export type StoryQuestion={exercise:LabExercise;evidence:string[];skill:'detail'|'speaker'|'sequence'|'context'};
export type StoryChapter={id:string;version:number;missionId:'kaixo-bira';world?:'kostaldea'|'basoa'|'plaza';title:Copy;genre:Copy;teaser:Copy;paragraphs:StoryParagraph[];glosses:{word:string;meaning:Copy}[];questions:StoryQuestion[];ending:Copy;grammarIds:string[];practiceTopic:LabTopic;internalDifficulty:1|2|3};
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
    glosses:[{word:'gutuna',meaning:['Idatzizko mezua','La carta','The letter']},{word:'urdina',meaning:['Kolore bat','Azul','Blue']},{word:'laguna',meaning:['Adiskidea','Amigo/a','Friend']},{word:'aurkitu du',meaning:['Topatu du','Ha encontrado','Has found']}],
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
    ending:['Mapako lehen pista argitu dute. Hurrengo atala basoan hasiko da.','Han resuelto la primera pista del mapa. El siguiente capítulo comenzará en el bosque.','They have solved the first clue on the map. The next chapter will begin in the forest.'],
    grammarIds:['nor-galdera'],practiceTopic:'irakurmena'},

  {id:'bidegurutzea',version:1,missionId:'kaixo-bira',world:'basoa',title:['Bidegurutzea','El cruce de caminos','The crossroads'],genre:['Ipuina','Relato','Story'],internalDifficulty:2,
    teaser:['Basoko mapak bi bide erakusten ditu.','El mapa del bosque muestra dos caminos.','The forest map shows two paths.'],
    paragraphs:[
      {id:'p1',text:'Lide, Peru eta Bira basoan daude. Aurrean bi bide daude: ezkerrekoa eta eskuinekoa.'},
      {id:'p2',text:'Peru: Non dago etxe txikia? Lide: Begira mapa! Etxea zuhaitz handiaren ondoan dago.'},
      {id:'p3',text:'Ezkerreko bidean zuhaitz handi bat dago. Eskuineko bidean zubi bat dago.'},
      {id:'p4',text:'Bira: Ezkerreko bidetik goaz! Zuhaitzaren atzean, etxe txiki bat ikusten dute.'},
    ],
    glosses:[{word:'bidegurutzea',meaning:['Bi bide elkartzen diren lekua','Cruce de caminos','Crossroads']},{word:'ezkerrekoa',meaning:['Ezker aldekoa','El de la izquierda','The one on the left']},{word:'eskuinekoa',meaning:['Eskuin aldekoa','El de la derecha','The one on the right']},{word:'ondoan',meaning:['Alboan','Al lado','Next to']},{word:'atzean',meaning:['Gibelean','Detrás','Behind']}],
    questions:[
      choice('cross-where',['Non daude Lide, Peru eta Bira?','¿Dónde están Lide, Peru y Bira?','Where are Lide, Peru and Bira?'],['Portuan','Basoan','Liburutegian'],1,['p1'],['Hirurak basoan daude.','Los tres están en el bosque.','All three are in the forest.']),
      choice('cross-path',['Zein bidetan dago zuhaitz handia?','¿En qué camino está el árbol grande?','Which path has the big tree?'],['Eskuineko bidean','Ezkerreko bidean','Portuan'],1,['p3'],['Ezkerreko bidean dago zuhaitz handia.','El árbol grande está en el camino de la izquierda.','The big tree is on the left path.']),
      fill('cross-place',['Osatu esaldia maparen informazioarekin.','Completa la frase con la información del mapa.','Complete the sentence using the map.'],'Etxea zuhaitz handiaren ___ dago.',['ondoan'],['p2'],['Etxea zuhaitz handiaren ondoan dago.','La casa está al lado del árbol grande.','The house is next to the big tree.']),
    ],
    ending:['Atea irekita dago. Nor dago etxe barruan?','La puerta está abierta. ¿Quién está dentro de la casa?','The door is open. Who is inside?'],
    grammarIds:['non-egon','nora-helmuga'],practiceTopic:'non'},
  {id:'etxe-txikia',version:1,missionId:'kaixo-bira',world:'basoa',title:['Etxe txikia','La casa pequeña','The little house'],genre:['Elkarrizketa','Diálogo','Dialogue'],internalDifficulty:2,
    teaser:['Etxe barrutik norbaitek agurtu ditu.','Alguien los saluda desde el interior.','Someone greets them from inside.'],
    paragraphs:[
      {id:'p1',text:'Maddi: Kaixo! Nor zarete?'},
      {id:'p2',text:'Lide: Gu Lide, Peru eta Bira gara. Eta zu, Maddi zara?'},
      {id:'p3',text:'Maddi: Bai, Maddi naiz. Zuek Biraren lagunak zarete, ezta? Bira: Bai!'},
      {id:'p4',text:'Maddi: Hemen bi txori daude. Haiek ere nire lagunak dira. Mahai gainean beste gutun bat dago.'},
    ],
    glosses:[{word:'nor zarete?',meaning:['Talde bati galdetzeko','¿Quiénes sois?','Who are you (plural)?']},{word:'gu gara',meaning:['Gure burua talde gisa aurkezteko','Nosotros somos','We are']},{word:'haiek dira',meaning:['Beste pertsona batzuei buruz esateko','Ellos/ellas son','They are']},{word:'txoriak',meaning:['Hegaztiak','Pájaros','Birds']},{word:'mahai gainean',meaning:['Mahaiaren gainean','Encima de la mesa','On the table']}],
    questions:[
      choice('house-group',['Nortzuk dira bisitariak?','¿Quiénes son los visitantes?','Who are the visitors?'],['Ane eta Iker','Lide, Peru eta Bira','Maddi eta bi txori'],1,['p2'],['Lidek dio: Gu Lide, Peru eta Bira gara.','Lide dice: somos Lide, Peru y Bira.','Lide says: we are Lide, Peru and Bira.'],'speaker'),
      fill('house-friends',['Osatu txoriei buruzko esaldia.','Completa la frase sobre los pájaros.','Complete the sentence about the birds.'],'Haiek ere nire lagunak ___.',['dira'],['p4'],['Maddik dio: Haiek ere nire lagunak dira.','Maddi dice: ellos también son mis amigos.','Maddi says: they are my friends too.']),
      choice('house-letter',['Non dago beste gutuna?','¿Dónde está la otra carta?','Where is the other letter?'],['Kutxan','Mahai gainean','Zubiaren azpian'],1,['p4'],['Beste gutun bat dago mahai gainean.','Hay otra carta encima de la mesa.','There is another letter on the table.']),
    ],
    ending:['Gutunean herriko plaza ageri da. Zergatik?','En la carta aparece la plaza del pueblo. ¿Por qué?','The village square appears in the letter. Why?'],
    grammarIds:['izan-plural','non-egon'],practiceTopic:'izan-plurala'},
  {id:'bigarren-pista',version:1,missionId:'kaixo-bira',world:'basoa',title:['Bigarren pista','La segunda pista','The second clue'],genre:['Mezua eta ipuina','Mensaje y relato','Message and story'],internalDifficulty:3,
    teaser:['Maddik gutunaren sekretua azalduko du.','Maddi explica el secreto de la carta.','Maddi explains the secret of the letter.'],
    paragraphs:[
      {id:'p1',text:'Maddik gutuna ireki du. Barruan marrazki bat dago: herriko plaza eta erloju handi bat.'},
      {id:'p2',text:'Gutunean hau dago idatzita: «Plazara joan. Han, erlojuaren ondoan, hurrengo pista dago».'},
      {id:'p3',text:'Peru: Nora goaz orain? Lide: Plazara goaz. Maddi: Ni ere plazara noa.'},
      {id:'p4',text:'Bira pozik dago. Lau lagunak etxetik atera dira, maparekin eta gutunarekin.'},
    ],
    glosses:[{word:'marrazkia',meaning:['Irudi bat','Dibujo','Drawing']},{word:'erlojua',meaning:['Ordua adierazten duen tresna','Reloj','Clock']},{word:'pista',meaning:['Zerbait aurkitzeko laguntza','Pista','Clue']},{word:'plazara',meaning:['Plaza aldera, helmuga plaza da','A la plaza','To the square']},{word:'atera dira',meaning:['Kanpora joan dira','Han salido','They have gone out']}],
    questions:[
      choice('clue-clock',['Zer ageri da marrazkian plazarekin batera?','¿Qué aparece en el dibujo junto a la plaza?','What appears in the drawing along with the square?'],['Zuhaitz bat','Erloju handi bat','Kutxa bat'],1,['p1'],['Marrazkian plaza eta erloju handi bat daude.','En el dibujo aparecen la plaza y un reloj grande.','The drawing shows the square and a big clock.']),
      fill('clue-destination',['Osatu Lideren erantzuna.','Completa la respuesta de Lide.','Complete Lide’s answer.'],'___ goaz.',['Plazara'],['p3'],['Lidek dio: Plazara goaz.','Lide dice: vamos a la plaza.','Lide says: we are going to the square.']),
      {exercise:{...base('clue-sequence',['Ordenatu gertakariak testuaren arabera.','Ordena los hechos según el texto.','Order the events according to the text.'],['Gutuna ireki, marrazkia ikusi eta plazara joatea erabaki dute.','Abren la carta, ven el dibujo y deciden ir a la plaza.','They open the letter, see the drawing and decide to go to the square.']),mechanic:'rebuild',format:'order',tokens:[{id:'destination',label:'Lide: Plazara goaz.'},{id:'drawing',label:'Marrazkian erloju bat dago.'},{id:'open',label:'Maddik gutuna ireki du.'}],solutions:[['open','drawing','destination']]},evidence:['p1','p3'],skill:'sequence'},
    ],
    ending:['Zergatik dago pista erlojuaren ondoan? Herriko plazak erantzuna gordetzen du.','¿Por qué está la pista junto al reloj? La plaza guarda la respuesta.','Why is the clue next to the clock? The village square holds the answer.'],
    grammarIds:['nora-helmuga','non-egon'],practiceTopic:'nora'},

  {id:'erloju-handia',version:1,missionId:'kaixo-bira',world:'plaza',title:['Erloju handia','El gran reloj','The big clock'],genre:['Ipuina eta elkarrizketa','Relato y diálogo','Story and dialogue'],internalDifficulty:2,
    teaser:['Lau lagunak herriko plazara iritsi dira.','Los cuatro amigos llegan a la plaza del pueblo.','The four friends arrive at the village square.'],
    paragraphs:[
      {id:'p1',text:'Lide, Peru, Bira eta Maddi plazan daude. Erloju handi bat dago plazaren erdian.'},
      {id:'p2',text:'Emakume bat dago erlojuaren ondoan. Emakumea: Egun on! Nondik zatozte? Bira: Basotik gatoz.'},
      {id:'p3',text:'Emakumea: Maite naiz. Ni portutik nator. Zuen gutuna ikusi nahi dut.'},
      {id:'p4',text:'Maitek gutuneko marrazkia ikusi du. Maite: Begira, mapa hau ez da osoa. Azokan beste mapa bat dago.'},
    ],
    glosses:[{word:'erdian',meaning:['Erdiko lekuan','En el centro','In the middle']},{word:'nondik zatozte?',meaning:['Abiapuntuari buruz galdetzeko','¿De dónde venís?','Where do you come from?']},{word:'basotik',meaning:['Basoa da abiapuntua','Del bosque','From the forest']},{word:'osoa',meaning:['Zati guztiak dituena','Completo/a','Complete']},{word:'azokan',meaning:['Azoka egiten den lekuan','En el mercado','At the market']}],
    questions:[
      choice('clock-origin',['Nondik datoz lau lagunak?','¿De dónde vienen los cuatro amigos?','Where do the four friends come from?'],['Portutik','Basotik','Liburutegitik'],1,['p2'],['Birak dio: Basotik gatoz.','Bira dice: venimos del bosque.','Bira says: we come from the forest.']),
      fill('clock-maite',['Osatu Maiteren erantzuna.','Completa la frase de Maite.','Complete Maite’s sentence.'],'Ni ___ nator.',['portutik'],['p3'],['Maitek dio: Ni portutik nator.','Maite dice: vengo del puerto.','Maite says: I come from the harbour.']),
      choice('clock-missing',['Non dago beste mapa?','¿Dónde está el otro mapa?','Where is the other map?'],['Etxean','Kutxan','Azokan'],2,['p4'],['Maitek dio: Azokan beste mapa bat dago.','Maite dice: hay otro mapa en el mercado.','Maite says: there is another map at the market.']),
    ],
    ending:['Azokako mahai batean hainbat gauza daude. Zein mapa bilatu behar dute?','En una mesa del mercado hay varios objetos. ¿Qué mapa tienen que encontrar?','Several objects lie on a market table. Which map must they find?'],
    grammarIds:['nondik-jatorria','erakusleak-hau'],practiceTopic:'nondik'},
  {id:'azokako-mahaia',version:1,missionId:'kaixo-bira',world:'plaza',title:['Azokako mahaia','La mesa del mercado','The market table'],genre:['Elkarrizketa','Diálogo','Dialogue'],internalDifficulty:2,
    teaser:['Azokan, Jon saltzailea laguntzeko prest dago.','Jon, el vendedor del mercado, está dispuesto a ayudar.','Jon, the market seller, is ready to help.'],
    paragraphs:[
      {id:'p1',text:'Jon: Kaixo! Hemen daude mapak eta liburuak. Gutunak beste mahaian daude.'},
      {id:'p2',text:'Lide: Nire poltsa hemen dago. Peru, zure mapa poltsan dago.'},
      {id:'p3',text:'Maddi: Maite plazan dago. Haren liburua hemen dago, mahai gainean.'},
      {id:'p4',text:'Jon: Mapa hau berria da. Beste mapa zahar bat ere badago. Bira: Mapa zaharra bilatzen dugu!'},
    ],
    glosses:[{word:'saltzailea',meaning:['Gauzak saltzen dituen pertsona','Vendedor/a','Seller']},{word:'mapak',meaning:['Mapa bat baino gehiago','Los mapas','The maps']},{word:'poltsa',meaning:['Gauzak eramateko ontzia','Bolsa','Bag']},{word:'zahar',meaning:['Ez berria','Antiguo/a','Old']},{word:'bilatu',meaning:['Aurkitu nahian ibili','Buscar','Look for']}],
    questions:[
      choice('market-books',['Zer dago lehen mahaian?','¿Qué hay en la primera mesa?','What is on the first table?'],['Mapak eta liburuak','Gutunak bakarrik','Giltzak eta erlojuak'],0,['p1'],['Jonek dio: Hemen daude mapak eta liburuak.','Jon dice: aquí están los mapas y los libros.','Jon says: the maps and books are here.']),
      choice('market-owner',['Norena da poltsa?','¿De quién es la bolsa?','Whose bag is it?'],['Maddirena','Perurena','Liderena'],2,['p2'],['Lidek dio: Nire poltsa hemen dago.','Lide dice: mi bolsa está aquí.','Lide says: my bag is here.'],'speaker'),
      fill('market-book',['Osatu Maddiren esaldia.','Completa la frase de Maddi.','Complete Maddi’s sentence.'],'___ liburua hemen dago.',['Haren'],['p3'],['Maddik Maiteri buruz dio: Haren liburua hemen dago.','Maddi dice sobre Maite: su libro está aquí.','Maddi says about Maite: her book is here.']),
    ],
    ending:['Mapa zaharrean hiru giltza marraztuta daude. Zertarako dira?','En el mapa antiguo aparecen tres llaves dibujadas. ¿Para qué sirven?','Three keys are drawn on the old map. What are they for?'],
    grammarIds:['noren-izenlagunak','artikulua-nor','izenondoak-deskribatu'],practiceTopic:'noren'},
  {id:'hiru-giltzak',version:1,missionId:'kaixo-bira',world:'plaza',title:['Hiru giltzak','Las tres llaves','The three keys'],genre:['Mezua eta elkarrizketa','Mensaje y diálogo','Message and dialogue'],internalDifficulty:3,
    teaser:['Mapak hiru giltzen sekretua gordetzen du.','El mapa guarda el secreto de tres llaves.','The map holds the secret of three keys.'],
    paragraphs:[
      {id:'p1',text:'Mapan hau dago idatzita: «Hiru giltza daude: giltza urdin bat eta bi giltza gorri».'},
      {id:'p2',text:'Jon: Nik giltza urdin bat dut. Begira, giltza hau txikia da.'},
      {id:'p3',text:'Maite: Nik bi giltza gorri ditut. Peru, giltza hori hartu dezakezu.'},
      {id:'p4',text:'Lide: Begira, han, erloju-dorrean, ate bat dago. Ate hura handia da. Bira: Giltza urdina probatuko dugu.'},
    ],
    glosses:[{word:'giltza',meaning:['Atea irekitzeko tresna','Llave','Key']},{word:'hiru',meaning:['3','Tres','Three']},{word:'ditut',meaning:['Nik, gauza bat baino gehiago','Tengo (varios objetos)','I have (plural objects)']},{word:'gorri',meaning:['Kolore bat','Rojo','Red']},{word:'probatu',meaning:['Saiatu ea balio duen','Probar','Try']}],
    questions:[
      choice('keys-number',['Zenbat giltza ageri dira mapan?','¿Cuántas llaves aparecen en el mapa?','How many keys appear on the map?'],['Bi','Hiru','Lau'],1,['p1'],['Mapan: hiru giltza daude.','En el mapa: hay tres llaves.','On the map: there are three keys.']),
      fill('keys-maite',['Osatu Maiteren esaldia.','Completa la frase de Maite.','Complete Maite’s sentence.'],'Nik bi giltza gorri ___.',['ditut'],['p3'],['Maitek dio: Nik bi giltza gorri ditut.','Maite dice: tengo dos llaves rojas.','Maite says: I have two red keys.']),
      choice('keys-door',['Nolakoa da urruneko atea?','¿Cómo es la puerta que está lejos?','What is the door in the distance like?'],['Txikia','Berria','Handia'],2,['p4'],['Lidek dio: Ate hura handia da.','Lide dice: aquella puerta es grande.','Lide says: that door over there is big.']),
    ],
    ending:['Giltza urdinarekin atea ireki dute. Barruan eskutitz bat dago.','Han abierto la puerta con la llave azul. Dentro hay una carta.','They opened the door with the blue key. Inside there is a letter.'],
    grammarIds:['ukan-edutea','zenbakiak-bat-hamar','erakusleak-hau'],practiceTopic:'ukan'},
  {id:'dorrea-sekretua',version:1,missionId:'kaixo-bira',world:'plaza',title:['Dorreko sekretua','El secreto de la torre','The secret of the tower'],genre:['Ipuina eta oharra','Relato y nota','Story and note'],internalDifficulty:3,
    teaser:['Atearen atzean, azken mapa aurki dezakete.','Tras la puerta pueden encontrar el último mapa.','Behind the door they may find the final map.'],
    paragraphs:[
      {id:'p1',text:'Atearen atzean gela txiki bat dago. Gelan mahai zahar bat eta bi aulki daude.'},
      {id:'p2',text:'Mahai gainean kutxa berde bat dago. Lide: Kutxa hau ez da handia, baina polita da.'},
      {id:'p3',text:'Kutxan ohar bat eta mapa berri bat daude. Oharrean hau dago: «Mendiko dorre zaharrera joan. Han, Bira, zure istorioa hasiko da».'},
      {id:'p4',text:'Bira: Nire istorioa? Peru: Bai! Gu zure lagunak gara. Elkarrekin mendira goaz!'},
    ],
    glosses:[{word:'gela',meaning:['Etxe bateko barruko lekua','Habitación','Room']},{word:'aulki',meaning:['Esertzeko tresna','Silla','Chair']},{word:'berde',meaning:['Kolore bat','Verde','Green']},{word:'oharra',meaning:['Mezu laburra','Nota','Note']},{word:'dorre',meaning:['Eraikin garaia','Torre','Tower']},{word:'elkarrekin',meaning:['Batera','Juntos','Together']}],
    questions:[
      choice('tower-room',['Zer dago gelan?','¿Qué hay en la habitación?','What is in the room?'],['Mahai zahar bat eta bi aulki','Hiru aulki eta erloju bat','Mapa bat eta zuhaitz bat'],0,['p1'],['Gelan mahai zahar bat eta bi aulki daude.','En la habitación hay una mesa antigua y dos sillas.','There is an old table and two chairs in the room.']),
      fill('tower-box',['Osatu kutxaren deskribapena.','Completa la descripción de la caja.','Complete the description of the box.'],'Mahai gainean kutxa ___ bat dago.',['berde'],['p2'],['Kutxa berde bat dago.','Hay una caja verde.','There is a green box.']),
      {exercise:{...base('tower-order',['Ordenatu gertakariak testuaren arabera.','Ordena los hechos según el texto.','Order the events according to the text.'],['Gela ikusi, oharra aurkitu eta mendira joatea erabaki dute.','Ven la habitación, encuentran la nota y deciden ir a la montaña.','They see the room, find the note and decide to go to the mountain.']),mechanic:'rebuild',format:'order',tokens:[{id:'decision',label:'Peru: Elkarrekin mendira goaz!'},{id:'room',label:'Atearen atzean gela txiki bat dago.'},{id:'note',label:'Kutxan ohar bat dago.'}],solutions:[['room','note','decision']]},evidence:['p1','p3','p4'],skill:'sequence'},
    ],
    ending:['Zergatik dio oharrak Biraren istorioa mendian hasiko dela? Lagunek gailurrera joan nahi dute.','¿Por qué dice la nota que la historia de Bira comienza en la montaña? Los amigos quieren llegar a la cima.','Why does the note say Bira’s story begins in the mountains? The friends want to reach the summit.'],
    grammarIds:['izenondoak-deskribatu','artikulua-nor','zenbakiak-bat-hamar'],practiceTopic:'izenondoak'},
];
export function getStoryChapter(id:string|undefined){return STORY_CHAPTERS.find(c=>c.id===id);}
