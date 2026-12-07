/** Small, explicitly pilot application tasks in contexts not used by the
 * associated diagnostic. One first response per version, no rewards, stage
 * credit, stored answer text or claim of retention/independent outside help. */
import { evidenceDay } from './learningTrace';
import type { LearningProfile } from './learningProfile';
import type { CampusLanguage } from './i18n';
import type { ActiveSubjectId } from './studentAggregator';
export const TRANSFER_KEY='ikasigune_transfer_v1';
type Text=Record<CampusLanguage,string>;
const tx=(es:string,eu:string,en:string):Text=>({es,eu,en});
type Check={id:string;subject:ActiveSubjectId;prerequisite:string;title:Text;prompt:Text;instruction:Text;answer:string;explanation:Text;format:'integer'|'forms';};
export const TRANSFER_CHECKS:readonly Check[]=[
 {id:'ku-library-frac-v1',subject:'matematicas',prerequisite:'fracciones-porciones',
 title:tx('Préstamo en la biblioteca','Liburutegiko mailegua','Library loans'),
 prompt:tx('En una biblioteca hay 24 libros en una estantería. Se prestan 3/8 de ellos. ¿Cuántos libros quedan?','Liburutegiko apal batean 24 liburu daude. Horien 3/8 maileguan hartu dituzte. Zenbat liburu geratzen dira?','A library has 24 books on a shelf. Three eighths are borrowed. How many books remain?'),
 instruction:tx('Escribe un número entero, sin unidad.','Idatzi zenbaki osoa, unitaterik gabe.','Write a whole number, without units.'),
 answer:'15',format:'integer',explanation:tx('24 ÷ 8 × 3 = 9 libros prestados; 24 − 9 = 15 libros que quedan.','24 ÷ 8 × 3 = 9 liburu maileguan; 24 − 9 = 15 liburu geratzen dira.','24 ÷ 8 × 3 = 9 borrowed; 24 − 9 = 15 remaining.')},
 {id:'doinu-silence-meter-v1',subject:'musica',prerequisite:'meter:complete-bar:1',
 title:tx('Preparar un acompañamiento','Erritmo-laguntza prestatu','Plan an accompaniment'),
 prompt:tx('En una marcha de 4/4, una percusionista toca una negra y dos corcheas en un compás. Quiere completar el compás con un silencio. ¿Cuántos tiempos de negra debe durar el silencio?','4/4ko martxa batean, perkusionista batek beltz bat eta bi kortxea jotzen ditu konpas batean. Konpasa isilune batez osatu nahi du. Zenbat beltz-pultsu iraun behar du isiluneak?','In a 4/4 march, a percussionist plays one quarter note and two eighth notes in a bar. They want to fill the rest of the bar with a rest. How many quarter-note beats must the rest last?'),
 instruction:tx('Escribe un número entero; es una comprobación de teoría, no de escucha.','Idatzi zenbaki osoa; teoria-egiaztapena da, ez entzumena.','Write a whole number; this checks theory, not listening.'),
 answer:'2',format:'integer',explanation:tx('Una negra más dos corcheas suman dos tiempos. Quedan dos tiempos de negra hasta completar los cuatro del compás.','Beltz batek eta bi kortxeak bi pultsu osatzen dituzte. Bi beltz-pultsu geratzen dira lauak osatzeko.','One quarter plus two eighths equals two beats. Two quarter-note beats remain to make four.')},
 {id:'bira-library-intro-v1',subject:'euskara',prerequisite:'kaixo-bira',
 title:tx('Presentación en la biblioteca','Liburutegiko aurkezpena','Library introduction'),
 prompt:tx('En una biblioteca, interpreta a Irati y pregunta directamente quién es la otra persona: «Egun on. Ni Irati ___, eta zu, nor ___?»','Liburutegi batean, Irati zara eta zuzenean galdetzen diozu beste pertsonari nor den: «Egun on. Ni Irati ___, eta zu, nor ___?»','In a library, play Irati and ask the other person who they are: “Egun on. Ni Irati ___, eta zu, nor ___?”'),
 instruction:tx('Escribe las dos formas de izan en ese orden, separadas por un espacio.','Idatzi izan aditzaren bi formak ordena horretan, zuriune batez bereizita.','Write the two forms of izan in that order, separated by a space.'),
 answer:'naiz zara',format:'forms',explanation:tx('Ni Irati naiz, eta zu, nor zara? Usamos naiz con ni y zara al hablar directamente a zu.','Ni Irati naiz, eta zu, nor zara? Ni izenordainarekin naiz; zu izenordainarekin zara.','Ni Irati naiz, eta zu, nor zara? Use naiz with ni, and zara when addressing zu.')},
];
export type TransferRecord={id:string;day:string;correct:boolean};
export type TransferState={version:1;records:TransferRecord[]};
export function normalizeTransfer(raw:unknown,today?:string,subjects?:readonly ActiveSubjectId[]):TransferState{
 const r=raw as Partial<TransferState>|null,records:TransferRecord[]=[];
 if(r?.version!==1||!Array.isArray(r.records))return {version:1,records};
 for(const item of TRANSFER_CHECKS){
  if(subjects&&!subjects.includes(item.subject))continue;
  const row=r.records.slice(0,128).filter(x=>x&&x.id===item.id&&typeof x.correct==='boolean'&&evidenceDay(x.day)&&(!today||x.day<=today)).sort((a,b)=>a.day.localeCompare(b.day))[0];
  if(row)records.push({id:item.id,day:row.day,correct:row.correct});
 }
 return {version:1,records};
}
export function readTransfer(storage?:Pick<Storage,'getItem'>,today?:string):TransferState{
 try{return normalizeTransfer(JSON.parse(storage?.getItem(TRANSFER_KEY)??'null'),today);}catch{return normalizeTransfer(null);}
}
export function eligibleTransfer(item:Check,profile:LearningProfile,completedMissions:readonly string[]):boolean{
 if(item.subject==='euskara')return completedMissions.includes(item.prerequisite);
 return !!profile.subjects.find(s=>s.subject===item.subject)?.objectives.some(o=>o.id===item.prerequisite&&o.stage>=1&&o.lastDay<=profile.today);
}
export function evaluateTransfer(item:Check,response:string):boolean{
 const text=response.normalize('NFC').trim().toLocaleLowerCase('eu').replace(/\s+/gu,' ');
 if(item.format==='integer')return /^[+-]?\d+$/.test(text)&&Number(text)===Number(item.answer);
 return text===item.answer;
}
/** Persist only the outcome, after the prerequisite and first-attempt checks. */
export function submitTransfer(raw:unknown,id:string,response:string,profile:LearningProfile,completedMissions:readonly string[]):TransferState{
 const state=normalizeTransfer(raw,profile.today);
 const item=TRANSFER_CHECKS.find(c=>c.id===id);
 if(!item||!evidenceDay(profile.today)||typeof response!=='string'||!response.trim()||response.length>120||state.records.some(r=>r.id===id)||!eligibleTransfer(item,profile,completedMissions))return state;
 return normalizeTransfer({version:1,records:[...state.records,{id,day:profile.today,correct:evaluateTransfer(item,response)}]},profile.today);
}

/** Subject resets also clear the corresponding pilot result, not other subjects. */
export function clearTransferForSubject(storage:Pick<Storage,'getItem'|'setItem'|'removeItem'>,subject:ActiveSubjectId){
 try{
  const prior=readTransfer(storage);
  const records=prior.records.filter(r=>!TRANSFER_CHECKS.some(c=>c.id===r.id&&c.subject===subject));
  if(records.length===prior.records.length)return;
  if(records.length)storage.setItem(TRANSFER_KEY,JSON.stringify({version:1,records}));
  else storage.removeItem(TRANSFER_KEY);
 }catch{/* Same local storage limitations as ordinary progress. */}
}
