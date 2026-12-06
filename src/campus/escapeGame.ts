/** Cooperative escape mission. Pure state; no student identity, progress or XP. */
import { createTeamGame, normalizeTeamSettings, shuffle, type TeamQuestion, type TeamSettings } from './teamGame';
import { checkKuQuestion, parseKuAnswer } from '../modules/abaco/math/kuCompetencies';
import { RHYTHM_BLOCKS } from '../modules/musika/music/theory';
import type { CampusLanguage } from './i18n';
import type { ActiveSubjectId } from './studentAggregator';

export const ESCAPE_ROOMS=[
 {focus:'matematicas',order:['matematicas','musica','euskara','matematicas']},
 {focus:'musica',order:['musica','euskara','matematicas','musica']},
 {focus:'euskara',order:['euskara','matematicas','musica','euskara']},
] as const;
export type EscapeAnswer={attempts:number;help:boolean;resolved:boolean};
export type EscapeDoor={id:string;parts:[string,string,string]};
export type EscapeClue={subject:ActiveSubjectId;answer:string;questionId:string};
export type EscapeState={settings:TeamSettings;questions:TeamQuestion[];outcomes:EscapeAnswer[];index:number;phase:'rooms'|'door'|'escaped';doors:EscapeDoor[];clues:EscapeClue[];correctDoor:string;doorAttempts:number;lastDoor:string|null};
export type EscapeEvent={type:'answer';answer:string|number}|{type:'hint'}|{type:'use-solution'}|{type:'next'}|{type:'door';id:string};
const tr=(lang:CampusLanguage,es:string,eu:string,en:string)=>lang==='eu'?eu:lang==='en'?en:es;
const zero=():EscapeAnswer=>({attempts:0,help:false,resolved:false});

function rhythmClue(lang:CampusLanguage,rng:()=>number):TeamQuestion{
 const a=RHYTHM_BLOCKS.find(b=>b.id==='quarter')!,b=RHYTHM_BLOCKS.find(b=>b.id==='two-eighths')!,c=RHYTHM_BLOCKS.find(b=>b.id==='half')!;
 const blocks=rng()<.5?[a,b]:[c,b,a];
 const labels=blocks.map(v=>v.id==='quarter'?tr(lang,'negra','beltza','quarter note'):v.id==='half'?tr(lang,'blanca','zuria','half note'):tr(lang,'dos corcheas','bi kortxea','two eighth notes'));
 const total=blocks.reduce((n,x)=>n+x.beats,0);
 const values=shuffle([1,2,3,4],rng);
 return {id:'escape:rhythm:'+blocks.map(x=>x.id).join('-'),subject:'musica',kind:'choice',prompt:tr(lang,'Cada negra vale un pulso. ¿Cuántos pulsos duran estas figuras juntas?','Beltz bakoitzak pultsu bat balio du. Zenbat pultsu irauten dute figura hauek guztira?','Each quarter note lasts one beat. How many beats do these figures last together?')+' '+labels.join(' + ')+'.',options:values.map(n=>n+' '+tr(lang,n===1?'pulso':'pulsos','pultsu',n===1?'beat':'beats')),correctIndex:values.indexOf(total),explanation:blocks.map(x=>x.beats).join(' + ')+' = '+total+' '+tr(lang,'pulsos','pultsu','beats')};
}
export function solutionText(question:TeamQuestion):string{
 return question.kind==='number'?question.item.display:question.options[question.correctIndex];
}
function alternative(question:TeamQuestion):string{
 return question.kind==='number'?String(question.item.answer+1):question.options.find((_,i)=>i!==question.correctIndex)!;
}
export function createEscapeGame(raw:TeamSettings,lang:CampusLanguage,rng:()=>number=Math.random):EscapeState|null{
 const settings=normalizeTeamSettings({...raw,mode:'cooperative'});
 const base=createTeamGame(settings,lang,rng);if(!base)return null;
 const pools={matematicas:base.rounds.filter(r=>r.question.subject==='matematicas').map(r=>r.question),musica:base.rounds.filter(r=>r.question.subject==='musica').map(r=>r.question),euskara:base.rounds.filter(r=>r.question.subject==='euskara').map(r=>r.question)};
 const questions:TeamQuestion[]=[];
 for(const room of ESCAPE_ROOMS)for(const s of room.order){
  const q=pools[s].shift();if(!q)return null;questions.push(q);
 }
 // The music seal is a genuine beat-count problem using existing rhythmic blocks.
 questions[7]=rhythmClue(lang,rng);
 const keys=[questions[3],questions[7],questions[11]] as const;
 const clues:EscapeClue[]=keys.map(q=>({subject:q.subject,answer:solutionText(q),questionId:q.id}));
 const doors:EscapeDoor[]=[];
 for(let mask=0;mask<8;mask++){
  const parts=keys.map((q,i)=>(mask&(1<<i))?alternative(q):solutionText(q)) as [string,string,string];
  doors.push({id:'door-'+mask,parts});
 }
 if(new Set(doors.map(d=>JSON.stringify(d.parts))).size!==8)return null;
 // Randomized opaque ids avoid the visual ordering of a fixed winning option.
 const ordered=shuffle(doors,rng).map((d,i)=>({...d,id:'door-'+(i+1),winning:d.id==='door-0'}));
 const correctDoor=ordered.find(d=>d.winning)!.id;
 return {settings,questions,outcomes:questions.map(zero),index:0,phase:'rooms',doors:ordered.map(({id,parts})=>({id,parts})),clues,correctDoor,doorAttempts:0,lastDoor:null};
}
export function escapeCheck(q:TeamQuestion,answer:string|number):boolean|null{
 if(q.kind==='number')return typeof answer==='string'?checkKuQuestion(q.item,answer)?.correct??null:null;
 return typeof answer==='number'&&Number.isInteger(answer)&&answer>=0&&answer<q.options.length?answer===q.correctIndex:null;
}
export function reduceEscape(state:EscapeState,event:EscapeEvent):EscapeState{
 if(state.phase==='escaped')return state;
 if(event.type==='door'){
  if(state.phase!=='door'||!state.doors.some(d=>d.id===event.id))return state;
  return {...state,doorAttempts:state.doorAttempts+1,lastDoor:event.id,phase:event.id===state.correctDoor?'escaped':'door'};
 }
 if(state.phase!=='rooms')return state;
 const current=state.outcomes[state.index],q=state.questions[state.index];if(!current||!q)return state;
 if(event.type==='next'){
  if(!current.resolved)return state;
  return state.index===state.questions.length-1?{...state,phase:'door'}:{...state,index:state.index+1};
 }
 if(current.resolved)return state;
 let next:EscapeAnswer;
 if(event.type==='answer'){
  const correct=escapeCheck(q,event.answer);if(correct===null)return state;
  next={...current,attempts:current.attempts+1,resolved:correct};
 }else if(event.type==='hint')next={...current,help:true};
 else if(event.type==='use-solution'){
  if(!current.help)return state;
  next={...current,resolved:true};
 }else return state;
 return {...state,outcomes:state.outcomes.map((o,i)=>i===state.index?next:o)};
}
export function visibleEscapeClues(state:EscapeState){
 return state.clues.filter((_,i)=>state.outcomes.slice(i*4,i*4+4).every(o=>o.resolved));
}
export function escapeSummary(state:EscapeState){
 const solved=state.outcomes.filter(o=>o.resolved).length;
 return {solved,total:state.questions.length,independent:state.outcomes.filter(o=>o.resolved&&!o.help&&o.attempts===1).length,assisted:state.outcomes.filter(o=>o.resolved&&o.help).length,clues:visibleEscapeClues(state).length,doorAttempts:state.doorAttempts,escaped:state.phase==='escaped'};
}
export {parseKuAnswer};
