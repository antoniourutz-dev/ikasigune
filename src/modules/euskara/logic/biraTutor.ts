import { profileStorage } from '../../../campus/localProfiles';
import { appendLearningObservation, normalizeLearningTrace, BIRA_MODES, type LearningTrace } from '../../../campus/learningTrace';
import { getTodayDateKey } from '../../abaco/math/dailyChallenge';
import { CATALOG_PROVENANCE, findAuxiliary, getDeclension, auxiliaryPractice, isHika, SYNTHETIC_FORMS, syntheticPractice } from './hitzbiraCatalog';
import { resolveCatalogItem } from './catalogContexts';
import type { CatalogPracticeItem, Determination } from './hitzbiraCatalogTypes';
import type { SupportLanguage } from '../types';

export const BIRA_TUTOR_KEY='ikasigune_bira_tutor_v2';
export const BIRA_TUTOR_EVENT='ikasigune:bira-tutor-updated';
const LEGACY_KEY='ikasigune_bira_pilot_review_v1';
export const REVIEW_INTERVALS=[0,1,3,7,14,30] as const;
export const DAILY_REVIEW_LIMIT=5;
const MAX_ENTRIES=1200;
type Stage=0|1|2|3|4|5;
export type TutorMode='choice'|'recall'|'guided';
export type TutorEntry={trace?:LearningTrace;id:string;stage:Stage;dueDay:string;lastDay:string;lastCreditDay:string|null;lastRecallDay:string|null;misses:number;choiceAttempts:number;choiceCorrect:number;recallAttempts:number;recallCorrect:number};
export type TutorState={version:2;sourceCommit:string;entries:TutorEntry[]};
export function emptyTutor():TutorState{return {version:2,sourceCommit:CATALOG_PROVENANCE.sourceCommit,entries:[]};}
export function validDay(value:unknown):value is string {
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const n=Date.parse(value+'T00:00:00Z');
  return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===value;
}
export function addReviewDays(day:string,days:number):string{
  return new Date(Date.parse(day+'T00:00:00Z')+days*86400000).toISOString().slice(0,10);
}
const count=(v:unknown)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?Math.min(v,99999):0;
function freshEntry(id:string,day:string):TutorEntry{return {id,stage:0,dueDay:day,lastDay:day,lastCreditDay:null,lastRecallDay:null,misses:0,choiceAttempts:0,choiceCorrect:0,recallAttempts:0,recallCorrect:0};}
export function normalizeTutor(raw:unknown):TutorState {
  const v=raw as Partial<TutorState>|null;
  if(!v||v.version!==2||v.sourceCommit!==CATALOG_PROVENANCE.sourceCommit||!Array.isArray(v.entries))return emptyTutor();
  const map=new Map<string,TutorEntry>();
  for(const e of v.entries.slice(0,MAX_ENTRIES*2)){
    if(!e||typeof e.id!=='string'||!resolveCatalogItem(e.id)||!validDay(e.lastDay)||!validDay(e.dueDay)||!Number.isInteger(e.stage)||e.stage<0||e.stage>5)continue;
    const recallAttempts=count(e.recallAttempts),recallCorrect=Math.min(count(e.recallCorrect),recallAttempts);
    const credit=validDay(e.lastCreditDay)&&e.lastCreditDay<=e.lastDay?e.lastCreditDay:null;
    const lastRecall=validDay(e.lastRecallDay)&&e.lastRecallDay<=e.lastDay?e.lastRecallDay:null;
    // Do not restore an advanced stage without corresponding recall evidence.
    const stage=(credit&&lastRecall&&lastRecall>=credit?Math.min(e.stage,recallCorrect):0) as Stage;
    const row:TutorEntry={id:e.id,stage,dueDay:stage===e.stage?e.dueDay:e.lastDay,lastDay:e.lastDay,lastCreditDay:credit,lastRecallDay:lastRecall,misses:count(e.misses),choiceAttempts:count(e.choiceAttempts),choiceCorrect:Math.min(count(e.choiceCorrect),count(e.choiceAttempts)),recallAttempts,recallCorrect};
    const trace=normalizeLearningTrace(e.trace,row.lastDay,BIRA_MODES);if(trace)row.trace=trace;
    const old=map.get(row.id);if(!old||row.lastDay>old.lastDay)map.set(row.id,row);
  }
  return {...emptyTutor(),entries:[...map.values()].slice(0,MAX_ENTRIES)};
}
/** Old quick-review evidence only records errors, not spaced retrieval.
 * Migrate unresolved forms conservatively to stage zero. */
export function migrateTutor(legacy:unknown,today:string):TutorState {
  const raw=legacy as {version?:number;sourceCommit?:string;entries?:unknown[]}|null;
  if(!raw||raw.version!==1||raw.sourceCommit!==CATALOG_PROVENANCE.sourceCommit||!Array.isArray(raw.entries)||!validDay(today))return emptyTutor();
  const rows=new Map<string,TutorEntry>();
  for(const value of raw.entries.slice(0,400)){
    const e=value as {id?:unknown;misses?:unknown;lastAt?:unknown}|null;
    if(!e||typeof e.id!=='string'||!resolveCatalogItem(e.id)||!count(e.misses))continue;
    const d=typeof e.lastAt==='number'&&Number.isFinite(e.lastAt)?new Date(e.lastAt):null;
    const key=d&&Number.isFinite(d.getTime())?getTodayDateKey(d):today;
    const day=validDay(key)&&key<=today?key:today;
    if(!rows.has(e.id))rows.set(e.id,{...freshEntry(e.id,day),misses:count(e.misses),dueDay:today});
  }
  return {...emptyTutor(),entries:[...rows.values()]};
}
export function applyTutorAttempt(state:TutorState,item:CatalogPracticeItem,correct:boolean,mode:TutorMode,day:string):TutorState {
  const clean=normalizeTutor(state);
  if(!validDay(day)||item.sourceCommit!==clean.sourceCommit||!resolveCatalogItem(item.id)||(mode!=='recall'&&mode!=='choice'&&mode!=='guided'))return clean;
  const previous=clean.entries.find(e=>e.id===item.id)??freshEntry(item.id,day);
  if(day<previous.lastDay)return clean; // no time-travel credit
  const next={...previous,lastDay:day};
  if(mode==='choice'){next.choiceAttempts=count(next.choiceAttempts+1);if(correct)next.choiceCorrect=count(next.choiceCorrect+1);}
  else if(mode==='recall'){next.recallAttempts=count(next.recallAttempts+1);next.lastRecallDay=day;if(correct)next.recallCorrect=count(next.recallCorrect+1);}
  if(!correct){
    next.misses=count(next.misses+1);next.stage=0;next.dueDay=day;
  }else if(mode==='recall'&&previous.dueDay<=day){
    if(previous.lastCreditDay!==day){
      next.stage=Math.min(5,previous.stage+1) as Stage;
      next.lastCreditDay=day;next.dueDay=addReviewDays(day,REVIEW_INTERVALS[next.stage]);
    }else{
      // Recovery after a mistake on a day already credited: defer, no extra stage.
      next.dueDay=addReviewDays(day,1);
    }
  }
  // An early recall or successful multiple-choice does not postpone a scheduled review.
  next.trace=appendLearningObservation(previous.trace,day,mode==='recall'?'retrieval':mode==='guided'?'guided':'choice',correct,mode==='recall'&&next.stage>0&&next.lastCreditDay===day&&previous.lastCreditDay!==day,(previous.choiceAttempts||previous.recallAttempts||previous.trace?.days.length)?previous.lastDay:null,BIRA_MODES);
  const entries=[next,...clean.entries.filter(e=>e.id!==item.id)];
  // Prefer keeping due/weak items and most recently seen evidence if capacity is reached.
  if(entries.length>MAX_ENTRIES)entries.sort((a,b)=>a.dueDay.localeCompare(b.dueDay)||b.lastDay.localeCompare(a.lastDay));
  return {...clean,entries:entries.slice(0,MAX_ENTRIES)};
}

export function skillId(item:CatalogPracticeItem):string{
  if(item.kind==='declension')return 'decl:'+item.promptParts.join(':');
  if(item.kind==='aux'){const row=findAuxiliary(item.id.slice(4));return row?'aux:'+row.s+':'+row.m:item.id;}
  return 'synthetic:'+item.label+':'+item.promptParts[0];
}
export function skillLabel(item:CatalogPracticeItem,lang:SupportLanguage):string {
  if(item.kind!=='declension')return item.label+' · '+item.promptParts[0];
  const labels={sg:['singular mugatua','singular determinado','definite singular'],pl:['plural mugatua','plural determinado','definite plural'],ind:['mugagabea','indeterminado','indefinite'],fixed:['forma berezia','forma especial','special form']} as const;
  const d=labels[item.promptParts[1] as keyof typeof labels];
  return item.promptParts[0]+' · '+(d?.[lang==='eu'?0:lang==='es'?1:2]??item.promptParts[1]);
}
export type SkillEvidence={id:string;item:CatalogPracticeItem;observed:number;retained:number;due:number;misses:number;choiceAttempts:number;recallAttempts:number;recallCorrect:number;status:'learning'|'retention-evidence'};
export function tutorSkills(state:TutorState,today:string):SkillEvidence[]{
  const groups=new Map<string,SkillEvidence>();
  for(const entry of normalizeTutor(state).entries){
    const item=resolveCatalogItem(entry.id);if(!item||entry.lastDay>today)continue;
    const id=skillId(item);
    const g=groups.get(id)??{id,item,observed:0,retained:0,due:0,misses:0,choiceAttempts:0,recallAttempts:0,recallCorrect:0,status:'learning'};
    g.observed++;if(entry.stage>=2&&entry.dueDay>today)g.retained++;
    if(entry.dueDay<=today)g.due++;
    g.misses+=entry.misses;g.choiceAttempts+=entry.choiceAttempts;g.recallAttempts+=entry.recallAttempts;g.recallCorrect+=entry.recallCorrect;
    groups.set(id,g);
  }
  return [...groups.values()].map(g=>({...g,status:(g.retained>=2&&g.retained/g.observed>=0.6&&!g.due?'retention-evidence':'learning') as SkillEvidence['status']})).sort((a,b)=>b.due-a.due||b.misses-a.misses||a.id.localeCompare(b.id));
}
/** Advisory prerequisites, not a curriculum certification or a hard gate. */
export function prerequisiteItems(item:CatalogPracticeItem):CatalogPracticeItem[]{
  const out:CatalogPracticeItem[]=[];
  if(item.kind==='declension'){
    const c=item.promptParts[0],d=item.promptParts[1] as Determination;
    if(d!=='fixed'){
      const pair=d!=='sg'?[c,'sg']:['NORA','NONDIK','NONGO','NORAINO','NORANTZ','NORAKO'].includes(c)?['NON','sg']:null;
      if(pair){const r=getDeclension(item.label,pair[0],pair[1] as Determination);if(r)out.push(r);}
    }
  }else if(item.kind==='aux'){
    const r=findAuxiliary(item.id.slice(4));
    if(r){
      const ids:string[]=[];
      if(r.m!==0)ids.push([r.s,0,...r.roles].join('|'));
      else if(r.s===1||r.s===2)ids.push([0,0,r.roles[0]].join('|'));
      else if(r.s===3){ids.push([1,0,r.roles[0],r.roles[1]].join('|'),[2,0,r.roles[0],r.roles[2]].join('|'));}
      for(const id of ids){const row=findAuxiliary(id);if(row&&!isHika(row))out.push(auxiliaryPractice(row));}
    }
  }else{
    const r=SYNTHETIC_FORMS.find(r=>'synthetic:'+r.id===item.id);
    if(r?.mode===1){const base=SYNTHETIC_FORMS.find(s=>s.lemma===r.lemma&&s.mode===0&&s.person===r.person&&s.obj===r.obj);if(base)out.push(syntheticPractice(base));}
  }
  return out.filter(r=>r.id!==item.id);
}
export type TutorTask={item:CatalogPracticeItem;reason:'due'|'prerequisite';forId?:string};
export type TutorPlan={today:string;dueCount:number;trackedCount:number;futureCount:number;nextDay:string|null;tasks:TutorTask[];skills:SkillEvidence[]};
export function buildTutorPlan(state:TutorState,today:string):TutorPlan {
  const clean=normalizeTutor(state);
  clean.entries=clean.entries.filter(e=>e.lastDay<=today);
  const skills=tutorSkills(clean,today);
  const known=new Map(clean.entries.map(e=>[e.id,e]));
  const skillMap=new Map(skills.map(s=>[s.id,s]));
  const due=clean.entries.filter(e=>e.dueDay<=today).sort((a,b)=>a.dueDay.localeCompare(b.dueDay)||b.misses-a.misses||a.stage-b.stage||a.id.localeCompare(b.id));
  const future=clean.entries.filter(e=>e.dueDay>today).map(e=>e.dueDay).sort();
  const tasks:TutorTask[]=[];const used=new Set<string>();
  for(const entry of due){
    if(tasks.length>=DAILY_REVIEW_LIMIT)break;
    if(used.has(entry.id))continue;
    const item=resolveCatalogItem(entry.id);if(!item)continue;
    if(tasks.length<DAILY_REVIEW_LIMIT-1){
      // At most one targeted prerequisite per main task; never delay the main task
      // merely because evidence is absent.
      const prerequisite=prerequisiteItems(item).find(p=>!used.has(p.id)&&known.get(p.id)?.lastRecallDay!==today&&(!known.has(p.id)||known.get(p.id)!.dueDay<=today)&&skillMap.get(skillId(p))?.status!=='retention-evidence');
      if(prerequisite){tasks.push({item:prerequisite,reason:'prerequisite',forId:item.id});used.add(prerequisite.id);}
    }
    tasks.push({item,reason:'due'});used.add(item.id);
  }
  return {today,dueCount:due.length,trackedCount:clean.entries.length,futureCount:future.length,nextDay:future[0]??null,tasks,skills};
}
export function readTutor(today=getTodayDateKey()):TutorState{
  try{
    const raw=profileStorage.getItem(BIRA_TUTOR_KEY);
    if(raw!==null)return normalizeTutor(JSON.parse(raw));
    return migrateTutor(JSON.parse(profileStorage.getItem(LEGACY_KEY)??'null'),today);
  }catch{return emptyTutor();}
}
export function recordTutorAttempt(item:CatalogPracticeItem,correct:boolean,mode:TutorMode,today=getTodayDateKey()):TutorState{
  const next=applyTutorAttempt(readTutor(today),item,correct,mode,today);
  try{profileStorage.setItem(BIRA_TUTOR_KEY,JSON.stringify(next));window.dispatchEvent(new Event(BIRA_TUTOR_EVENT));}catch{/* optional local storage */}
  return next;
}
export function clearTutor():TutorState{
  try{profileStorage.removeItem(BIRA_TUTOR_KEY);window.dispatchEvent(new Event(BIRA_TUTOR_EVENT));}catch{/* optional local storage */}
  return emptyTutor();
}
