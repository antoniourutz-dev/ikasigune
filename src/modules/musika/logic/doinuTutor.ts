import { appendLearningObservation, normalizeLearningTrace, type LearningMode, type LearningTrace } from '../../../campus/learningTrace';
import { DOINU_SKILLS, getDoinuSkill, normalizeDoinuTiming, extractDoinuEvidence, type DoinuTiming, type DoinuSessionInput } from './doinuCompetencies';
import type { UserProgress } from '../types/music';
export const DOINU_INTERVALS=[0,1,3,7,14,30] as const;
export type DoinuStage=0|1|2|3|4|5;
export type DoinuEntry={trace?:LearningTrace;skillId:string;sessions:number;successfulSessions:number;questions:number;correct:number;lastScore:number;lastDay:string;lastCreditDay:string|null;stage:DoinuStage;dueDay:string;timing?:DoinuTiming};
export type DoinuState={version:1;entries:DoinuEntry[]};
const count=(v:unknown)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?Math.min(v,999999):0;
export function validMusicDay(v:unknown):v is string{
 if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
 const n=Date.parse(v+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===v;
}
export function addMusicDays(day:string,n:number){return new Date(Date.parse(day+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);}
export const emptyDoinu=():DoinuState=>({version:1,entries:[]});
export function normalizeDoinu(raw:unknown):DoinuState{
 const s=raw as Partial<DoinuState>|null;if(!s||s.version!==1||!Array.isArray(s.entries))return emptyDoinu();
 const rows=new Map<string,DoinuEntry>();
 for(const e of s.entries.slice(0,DOINU_SKILLS.length*2)){
   const skill=e&&getDoinuSkill(e.skillId);
   if(!skill||!validMusicDay(e.lastDay)||!validMusicDay(e.dueDay)||!count(e.sessions)||!count(e.questions))continue;
   const sessions=count(e.sessions),successfulSessions=Math.min(sessions,count(e.successfulSessions));
   const lastCreditDay=validMusicDay(e.lastCreditDay)&&e.lastCreditDay<=e.lastDay?e.lastCreditDay:null;
   const stage=(lastCreditDay?Math.min(5,count(e.stage),successfulSessions):0) as DoinuStage;
   const timing=skill.domain==='performance'?normalizeDoinuTiming(e.timing):undefined;
   const validTiming=timing&&'perform:'+timing.patternId===e.skillId?timing:undefined;
   if(skill.domain==='performance'&&!validTiming)continue;
   const entry:DoinuEntry={skillId:e.skillId,sessions,successfulSessions,questions:count(e.questions),correct:Math.min(count(e.questions),count(e.correct)),lastScore:Math.min(100,count(e.lastScore)),lastDay:e.lastDay,lastCreditDay,stage,dueDay:e.dueDay,...(validTiming?{timing:validTiming}:{})};
   const trace=normalizeLearningTrace(e.trace,entry.lastDay,[modeForSkill(entry.skillId)]);if(trace)entry.trace=trace;
   const old=rows.get(e.skillId);if(!old||entry.lastDay>old.lastDay)rows.set(e.skillId,entry);
 }
 return {version:1,entries:[...rows.values()]};
}
function modeForSkill(id:string):LearningMode{
 const d=getDoinuSkill(id)?.domain;
 return d==='ear'?'listening':d==='rhythm'?'dictation':d==='performance'?'timing':d==='theory'?'theory':'reading';
}
export function applyDoinuSession(raw:unknown,input:DoinuSessionInput,day:string):DoinuState{
 const state=normalizeDoinu(raw);
 const evidence=extractDoinuEvidence(input);if(!evidence||!validMusicDay(day))return state;
 const old=state.entries.find(e=>e.skillId===evidence.skillId);
 if(old&&day<old.lastDay)return state;
 const e:DoinuEntry={
  skillId:evidence.skillId,sessions:count((old?.sessions??0)+1),successfulSessions:count((old?.successfulSessions??0)+(evidence.success?1:0)),
  questions:count((old?.questions??0)+evidence.questions),correct:count((old?.correct??0)+evidence.correct),lastScore:Math.round(evidence.correct/evidence.questions*100),
  lastDay:day,lastCreditDay:old?.lastCreditDay??null,stage:old?.stage??0,dueDay:old?.dueDay??day,...(evidence.timing?{timing:evidence.timing}:{})
 };
 // Failure reopens the scope; a clean, scheduled block advances at most once per local day.
 if(!evidence.success){e.stage=0;e.dueDay=day;}
 else if(e.dueDay<=day){
   if(e.lastCreditDay!==day){e.stage=Math.min(5,e.stage+1) as DoinuStage;e.lastCreditDay=day;e.dueDay=addMusicDays(day,DOINU_INTERVALS[e.stage]);}
   else e.dueDay=addMusicDays(day,1);
 }
 e.trace=appendLearningObservation(old?.trace,day,modeForSkill(e.skillId),evidence.success,e.stage>0&&e.lastCreditDay===day&&old?.lastCreditDay!==day,old?.lastDay??null,[modeForSkill(e.skillId)]);
 return {version:1,entries:[e,...state.entries.filter(x=>x.skillId!==e.skillId)]};
}
export function doinuDueSkills(progress:UserProgress,day:string){
 return normalizeDoinu(progress.doinuTutor).entries.filter(e=>e.lastDay<=day&&e.dueDay<=day)
   .sort((a,b)=>a.dueDay.localeCompare(b.dueDay)||a.stage-b.stage||a.lastScore-b.lastScore||a.skillId.localeCompare(b.skillId));
}
export function doinuPrerequisite(skillId:string,progress:UserProgress,day:string){
 const skill=getDoinuSkill(skillId);if(!skill)return undefined;
 const state=normalizeDoinu(progress.doinuTutor);
 return skill.prerequisites.map(getDoinuSkill).find(s=>s&&!state.entries.some(e=>e.skillId===s.id&&e.lastDay<=day&&e.stage>=2&&e.dueDay>day));
}
export function doinuStatus(row:DoinuEntry|undefined,day:string):'unobserved'|'learning'|'due'|'retention'{
 if(!row||row.lastDay>day)return 'unobserved';if(row.dueDay<=day)return 'due';return row.stage>=2?'retention':'learning';
}
export function doinuTutorHref(skillId?:string){return '#/musica?section=tutor'+(getDoinuSkill(skillId)?'&skill='+encodeURIComponent(skillId!):'');}

/** Advisory progression on a related scope only after current retention
 * evidence and retained prerequisites. Never treat a single game as mastery. */
export function doinuNextSkill(skillId:string,progress:UserProgress,day:string){
 const rows=normalizeDoinu(progress.doinuTutor).entries.filter(e=>e.lastDay<=day);
 if(doinuStatus(rows.find(e=>e.skillId===skillId),day)!=='retention')return undefined;
 return DOINU_SKILLS.find(s=>s.prerequisites.includes(skillId)&&!rows.some(r=>r.skillId===s.id)&&
  s.prerequisites.every(id=>doinuStatus(rows.find(r=>r.skillId===id),day)==='retention'));
}
