import { profileStorage } from '../../../campus/localProfiles';
import { recordTutorAttempt, clearTutor } from './biraTutor';
import { CATALOG_PROVENANCE } from './hitzbiraCatalog';
import { resolveCatalogItem } from './catalogContexts';
import type { CatalogPracticeItem } from './hitzbiraCatalogTypes';
import type { EuskaraWorldId } from '../types';

export const BIRA_REVIEW_KEY='ikasigune_bira_pilot_review_v1';
export type AttemptOrigin=EuskaraWorldId|'laboratory';
export type ReviewEntry={id:string; misses:number; correctStreak:number; lastAt:number; origin:AttemptOrigin};
export type ReviewState={version:1; sourceCommit:string; entries:ReviewEntry[]};
const origins:AttemptOrigin[]=['kostaldea','basoa','plaza','gailurra','laboratory'];
const LIMIT=400;
export function emptyReview():ReviewState{return {version:1,sourceCommit:CATALOG_PROVENANCE.sourceCommit,entries:[]};}
export function normalizeReview(value:unknown):ReviewState{
  const v=value as Partial<ReviewState>|null;
  if(!v||v.version!==1||v.sourceCommit!==CATALOG_PROVENANCE.sourceCommit||!Array.isArray(v.entries))return emptyReview();
  const valid=new Map<string,ReviewEntry>();
  for(const entry of v.entries.slice(0,LIMIT*2)){
    if(!entry||typeof entry.id!=='string'||!Number.isSafeInteger(entry.misses)||entry.misses<1||!Number.isSafeInteger(entry.correctStreak)||entry.correctStreak<0||entry.correctStreak>1||!Number.isFinite(entry.lastAt)||entry.lastAt<0||!origins.includes(entry.origin)||!resolveCatalogItem(entry.id))continue;
    const clean:ReviewEntry={id:entry.id,misses:Math.min(entry.misses,999),correctStreak:entry.correctStreak,lastAt:entry.lastAt,origin:entry.origin};
    if(!valid.has(clean.id)||valid.get(clean.id)!.lastAt<clean.lastAt)valid.set(clean.id,clean);
  }
  return {...emptyReview(),entries:[...valid.values()].sort((a,b)=>b.lastAt-a.lastAt).slice(0,LIMIT)};
}
/** Only failed catalog forms enter the local queue. Two later unaided correct
 * attempts retire an entry. Reveals and legacy questions never count. */
export function applyReviewAttempt(state:ReviewState,item:CatalogPracticeItem,correct:boolean,origin:AttemptOrigin,now=Date.now()):ReviewState{
  const clean=normalizeReview(state);
  if(item.sourceCommit!==clean.sourceCommit||!resolveCatalogItem(item.id)||!origins.includes(origin))return clean;
  const previous=clean.entries.find(e=>e.id===item.id);
  if(correct&&!previous)return clean;
  const rest=clean.entries.filter(e=>e.id!==item.id);
  if(correct&&previous&&previous.correctStreak>=1)return {...clean,entries:rest};
  const next:ReviewEntry={id:item.id,misses:correct?previous!.misses:Math.min(999,(previous?.misses??0)+1),correctStreak:correct?1:0,lastAt:now,origin:origin==='laboratory'&&previous?previous.origin:origin};
  return {...clean,entries:[next,...rest].slice(0,LIMIT)};
}
export function readReview():ReviewState{
  try{return normalizeReview(JSON.parse(profileStorage.getItem(BIRA_REVIEW_KEY)??'null'));}catch{return emptyReview();}
}
export function recordReviewAttempt(item:CatalogPracticeItem,correct:boolean,origin:AttemptOrigin):ReviewState{
  recordTutorAttempt(item,correct,origin==='laboratory'?'recall':'choice');
  const next=applyReviewAttempt(readReview(),item,correct,origin);
  try{profileStorage.setItem(BIRA_REVIEW_KEY,JSON.stringify(next));}catch{/* local storage optional */}
  return next;
}
export function clearReview():ReviewState{
  try{profileStorage.removeItem(BIRA_REVIEW_KEY);}catch{/* local storage optional */}
  clearTutor();
  return emptyReview();
}
export type ReviewRecommendation={entry:ReviewEntry;item:CatalogPracticeItem;skill:string};
export function getRecommendations(state:ReviewState):ReviewRecommendation[]{
  return normalizeReview(state).entries.flatMap(entry=>{
    const item=resolveCatalogItem(entry.id);if(!item)return [];
    const skill=item.kind==='declension'?item.promptParts[0]+' · '+item.promptParts[1]:item.kind==='aux'?item.label+' · '+item.promptParts[0]:item.label+' · '+item.promptParts[0];
    return [{entry,item,skill}];
  }).sort((a,b)=>b.entry.misses-a.entry.misses||a.entry.correctStreak-b.entry.correctStreak||b.entry.lastAt-a.entry.lastAt);
}
export function reviewSkills(state:ReviewState):{skill:string;pending:number;misses:number}[]{
  const groups=new Map<string,{skill:string;pending:number;misses:number}>();
  for(const r of getRecommendations(state)){
    const row=groups.get(r.skill)??{skill:r.skill,pending:0,misses:0};
    row.pending++;row.misses+=r.entry.misses;groups.set(row.skill,row);
  }
  return [...groups.values()].sort((a,b)=>b.misses-a.misses||b.pending-a.pending||a.skill.localeCompare(b.skill));
}
