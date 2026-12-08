/** In-memory same-device play. No dependency on progress, tutor, XP or persistence.
 * The seats represent turn-taking, not identified pupils. */
import type { TopicId } from '../modules/abaco/math/curriculum';
import { TOPIC_INDEX as TOPICS } from '../modules/abaco/math/topicIndex';
import { getKuQuestions, checkKuQuestion, hasKuDiagnostic, type KuQuestion } from '../modules/abaco/math/kuCompetencies';
import { buildCatalogGameRounds, catalogPrompt, catalogFeedback, catalogPresentation } from '../modules/euskara/logic/catalogGameAdapter';
import { checkCatalogAnswer } from '../modules/euskara/logic/hitzbiraCatalog';
import { TRIVIA_BANK } from '../modules/musika/data/curriculum';
import type { CampusLanguage } from './i18n';
import type { ActiveSubjectId } from './studentAggregator';

export type TeamSettings={mode:'cooperative'|'duel';seats:2|3|4;mathTrack:'exploradores'|'constructores';biraLevel:'hasiberriak'|'esploratzaileak'|'bidelariak'};
export type TeamQuestion={id:string;subject:ActiveSubjectId;prompt:string;explanation:string}&(
 {kind:'number';item:KuQuestion}|
 {kind:'choice';options:string[];correctIndex:number}
);
export type TeamRound={seat:number;question:TeamQuestion};
export type TeamState={settings:TeamSettings;rounds:TeamRound[];index:number;answers:(boolean|null)[];finished:boolean};
export const TEAM_ROUNDS=12;
export const TEAM_SUBJECTS=['matematicas','musica','euskara'] as const;
export const defaultTeamSettings=():TeamSettings=>({mode:'cooperative',seats:2,mathTrack:'exploradores',biraLevel:'hasiberriak'});
export function shuffle<T>(items:readonly T[],rng:()=>number=Math.random):T[]{
 const result=[...items];for(let i=result.length-1;i>0;i--){const j=Math.min(i,Math.max(0,Math.floor(rng()*(i+1))));[result[i],result[j]]=[result[j],result[i]];}return result;
}
export function normalizeTeamSettings(raw:Partial<TeamSettings>):TeamSettings{
 return {mode:raw.mode==='duel'?'duel':'cooperative',seats:raw.mode==='duel'?2:raw.seats===3||raw.seats===4?raw.seats:2,mathTrack:raw.mathTrack==='constructores'?'constructores':'exploradores',biraLevel:raw.biraLevel==='bidelariak'||raw.biraLevel==='esploratzaileak'?raw.biraLevel:'hasiberriak'};
}
function mathQuestions(settings:TeamSettings,rng:()=>number):TeamQuestion[]{
 const topics=shuffle(TOPICS.filter(t=>t.trackId===settings.mathTrack&&hasKuDiagnostic(t.id)),rng);
 const picks:KuQuestion[]=[];
 for(const topic of topics){const item=shuffle(getKuQuestions(topic.id),rng)[0];if(item)picks.push(item);if(picks.length===4)break;}
 if(picks.length<4){
  const pool=shuffle(topics.flatMap(t=>getKuQuestions(t.id as TopicId)),rng);
  for(const item of pool)if(!picks.some(x=>x.id===item.id)){picks.push(item);if(picks.length===4)break;}
 }
 return picks.map(item=>({id:'ku:'+item.id,subject:'matematicas',kind:'number',prompt:item.prompt,explanation:item.explanation,item}));
}
function biraQuestions(settings:TeamSettings,lang:CampusLanguage,rng:()=>number):TeamQuestion[]{
 const level=settings.biraLevel;
 const options={level,allowPilot:true,contextual:true,rng};
 const decl=buildCatalogGameRounds(level==='hasiberriak'?'kostaldea':'basoa','declension',2,options);
 const aux=buildCatalogGameRounds('basoa','aux',2,options);
 return shuffle([...decl,...aux],rng).flatMap(({item,options:answers})=>{
  const matches=answers.flatMap((v,i)=>checkCatalogAnswer(item,v)?[i]:[]);
  if(matches.length!==1)return [];
  const presentation=catalogPresentation(item,lang);
  const prompt=presentation.context?presentation.sentenceBefore+'___'+presentation.sentenceAfter+' ('+catalogPrompt(item,lang)+')':catalogPrompt(item,lang);
  return [{id:'bira:'+item.id,subject:'euskara' as const,kind:'choice' as const,prompt,options:[...answers],correctIndex:matches[0],explanation:catalogFeedback(item,lang)}];
 });
}
function musicQuestions(lang:CampusLanguage,rng:()=>number):TeamQuestion[]{
 // Reuse text-only trivia: do not convert questions that require audio into guesses.
 return shuffle(TRIVIA_BANK.filter(q=>!q.audioClueNotes?.length&&q.options.length>=2&&q.correctIndex>=0&&q.correctIndex<q.options.length),rng).slice(0,4).map(q=>{
  const opts=shuffle(q.options.map((o,i)=>({text:o[lang],correct:i===q.correctIndex})),rng);
  return {id:'doinu:'+q.id,subject:'musica',kind:'choice',prompt:q.question[lang],explanation:q.explanation[lang],options:opts.map(o=>o.text),correctIndex:opts.findIndex(o=>o.correct)};
 });
}
export function createTeamGame(raw:TeamSettings,lang:CampusLanguage,rng:()=>number=Math.random):TeamState|null{
 const settings=normalizeTeamSettings(raw);
 const pools={matematicas:mathQuestions(settings,rng),musica:musicQuestions(lang,rng),euskara:biraQuestions(settings,lang,rng)};
 if(Object.values(pools).some(p=>p.length!==4||new Set(p.map(q=>q.id)).size!==4))return null;
 const rounds:TeamRound[]=[];
 // 12 turns: equal seats and four questions from each world; each seat sees
 // different subjects rather than being permanently assigned one world.
 for(let i=0;i<TEAM_ROUNDS;i++){
  const seat=i%settings.seats,cycle=Math.floor(i/settings.seats),subject=TEAM_SUBJECTS[(seat+cycle)%3];
  const question=pools[subject].shift();if(!question)return null;
  rounds.push({seat,question});
 }
 return {settings,rounds,index:0,answers:Array(TEAM_ROUNDS).fill(null),finished:false};
}
export function answerTeam(state:TeamState,answer:string|number|'pass'):TeamState{
 if(state.finished||state.answers[state.index]!==null)return state;
 const q=state.rounds[state.index]?.question;if(!q)return state;
 let correct=false;
 if(answer!=='pass'){
  if(q.kind==='number'){
   if(typeof answer!=='string')return state;
   const check=checkKuQuestion(q.item,answer);if(!check)return state;correct=check.correct;
  }else{
   if(typeof answer!=='number'||!Number.isInteger(answer)||answer<0||answer>=q.options.length)return state;
   correct=answer===q.correctIndex;
  }
 }
 const answers=[...state.answers];answers[state.index]=correct;return {...state,answers};
}
export function nextTeamRound(state:TeamState):TeamState{
 if(state.finished||state.answers[state.index]===null)return state;
 return state.index===state.rounds.length-1?{...state,finished:true}:{...state,index:state.index+1};
}
export function teamSummary(state:TeamState){
 const points=state.answers.filter(a=>a===true).length;
 const seats=Array.from({length:state.settings.seats},(_,seat)=>{
  const indices=state.rounds.flatMap((r,i)=>r.seat===seat?[i]:[]);
  return {seat,points:indices.filter(i=>state.answers[i]===true).length,total:indices.length,answered:indices.filter(i=>state.answers[i]!==null).length};
 });
 const subjects=TEAM_SUBJECTS.map(subject=>{
  const indices=state.rounds.flatMap((r,i)=>r.question.subject===subject?[i]:[]);
  return {subject,points:indices.filter(i=>state.answers[i]===true).length,total:indices.length};
 });
 return {points,total:state.rounds.length,answered:state.answers.filter(a=>a!==null).length,seats,subjects};
}
