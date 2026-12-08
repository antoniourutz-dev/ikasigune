import { profileStorage } from './localProfiles';
/** Weekly planning is a forecast, not an alternative mastery system.
 * Only observed daily blocks count. Guardian calendars are never changed here. */
import { TOPIC_INDEX as TOPICS } from '../modules/abaco/math/topicIndex';
import { normalizeKu } from '../modules/abaco/math/kuTutor';
import { normalizeDoinu } from '../modules/musika/logic/doinuTutor';
import { normalizeTutor, validDay } from '../modules/euskara/logic/biraTutor';
import { DIRECTOR_BUDGETS, DIRECTOR_SUBJECTS, blockEvidence, normalizeDirectorSession, type DirectorBlock, type DirectorBudget, type DirectorContext, type DirectorPolicy, type DirectorSession } from './kimuDirector';
import type { ActiveSubjectId } from './studentAggregator';

export const KIMU_WEEK_KEY='ikasigune_kimu_week_v1';
export const WEEKLY_DAYS=[3,5,7] as const;
export type StudyDays=typeof WEEKLY_DAYS[number];
export type WeeklySettings={days:StudyDays;budget:DirectorBudget};
export type WeeklyBlock={subject:ActiveSubjectId;minutes:number;target:number;evidence:number};
export type WeeklyRecord={day:string;blocks:WeeklyBlock[]};
export type WeeklyState={version:1;settings:WeeklySettings;records:WeeklyRecord[]};
export type SubjectCounts=Record<ActiveSubjectId,number>;
const zero=():SubjectCounts=>({matematicas:0,musica:0,euskara:0});
const count=(v:unknown)=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=100000?v:0;
const bounded=(n:number,min:number,max:number)=>Number.isInteger(n)&&n>=min&&n<=max;
export function defaultWeek():WeeklyState{return {version:1,settings:{days:5,budget:15},records:[]};}
export function shiftDay(day:string,n:number){return new Date(Date.parse(day+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);}
export function weekMonday(day:string){const d=new Date(day+'T00:00:00Z');return shiftDay(day,-((d.getUTCDay()+6)%7));}
export function plannedStudyDay(day:string,days:StudyDays){const d=new Date(day+'T00:00:00Z').getUTCDay();return days===7||(days===5?d>=1&&d<=5:[1,3,5].includes(d));}
export function normalizeWeek(raw:unknown,today:string):WeeklyState{
 const s=raw as Partial<WeeklyState>|null;if(!s||s.version!==1||!validDay(today))return defaultWeek();
 const settings:WeeklySettings={days:WEEKLY_DAYS.includes(s.settings?.days as StudyDays)?s.settings!.days:5,budget:DIRECTOR_BUDGETS.includes(s.settings?.budget as DirectorBudget)?s.settings!.budget:15};
 const map=new Map<string,WeeklyRecord>();
 const floor=shiftDay(today,-41);
 for(const r of Array.isArray(s.records)?s.records.slice(0,90):[]){
  if(!r||!validDay(r.day)||r.day<floor||r.day>today||!Array.isArray(r.blocks)||!r.blocks.length||r.blocks.length>3||map.has(r.day))continue;
  const seen=new Set<string>();let minutes=0;const blocks:WeeklyBlock[]=[];
  for(const b of r.blocks){
   if(!b||!DIRECTOR_SUBJECTS.includes(b.subject)||seen.has(b.subject)||!bounded(b.minutes,4,6)||!bounded(b.target,1,5)||!bounded(b.evidence,0,b.target))break;
   seen.add(b.subject);minutes+=b.minutes;blocks.push({subject:b.subject,minutes:b.minutes,target:b.target,evidence:b.evidence});
  }
  if(blocks.length===r.blocks.length&&minutes<=15)map.set(r.day,{day:r.day,blocks});
 }
 return {version:1,settings,records:[...map.values()].sort((a,b)=>a.day.localeCompare(b.day))};
}
export function readWeeklyState(today:string):WeeklyState{
 try{return normalizeWeek(JSON.parse(profileStorage.getItem(KIMU_WEEK_KEY)??'null'),today);}catch{return defaultWeek();}
}
export function saveWeeklyState(state:WeeklyState):boolean{
 try{profileStorage.setItem(KIMU_WEEK_KEY,JSON.stringify(state));return true;}catch{return false;}
}
export function recordWeeklySession(raw:unknown,session:DirectorSession,ctx:DirectorContext):WeeklyState{
 const state=normalizeWeek(raw,ctx.today);
 const valid=normalizeDirectorSession(session,ctx);if(!valid)return state;
 const blocks=valid.blocks.map((b:DirectorBlock)=>({subject:b.subject,minutes:b.minutes,target:b.target,evidence:Math.min(b.target,count(blockEvidence(b,ctx)))}));
 return normalizeWeek({...state,records:[{day:ctx.today,blocks},...state.records.filter(r=>r.day!==ctx.today)]},ctx.today);
}
export function weeklyCoverage(state:WeeklyState,today:string):SubjectCounts{
 const monday=weekMonday(today),result=zero();
 for(const row of state.records)if(row.day>=monday&&row.day<today)for(const b of row.blocks)if(b.evidence>=b.target)result[b.subject]++;
 return result;
}
export function suggestedBudget(state:WeeklyState,today:string):{budget:DirectorBudget;shortened:boolean}{
 const recent=state.records.filter(r=>r.day<today&&r.day>=shiftDay(today,-14)&&r.blocks.length>=2&&r.blocks.some(b=>b.evidence>0)).slice(-3);
 const partial=recent.filter(r=>r.blocks.some(b=>b.evidence<b.target)).length;
 const base=state.settings.budget;
 return partial>=2&&base>5?{budget:(base-5) as DirectorBudget,shortened:true}:{budget:base,shortened:false};
}
export type DueItem={subject:ActiveSubjectId;id:string;day:string};
export function weeklyDueItems(ctx:DirectorContext):DueItem[]{
 const math=normalizeKu(ctx.math.kuTutor).entries.filter(e=>e.lastDay<=ctx.today&&e.dueDay&&TOPICS.some(t=>t.id===e.topicId&&t.trackId===ctx.math.selectedTrack))
  .map(e=>({subject:'matematicas' as const,id:e.topicId,day:e.dueDay!}));
 const music=normalizeDoinu(ctx.music.doinuTutor).entries.filter(e=>e.lastDay<=ctx.today).map(e=>({subject:'musica' as const,id:e.skillId,day:e.dueDay}));
 const basque=normalizeTutor(ctx.tutor).entries.filter(e=>e.lastDay<=ctx.today).map(e=>({subject:'euskara' as const,id:e.id,day:e.dueDay}));
 return [...math,...music,...basque];
}
export type WeeklyDay={day:string;study:boolean;optional:boolean;budget:DirectorBudget;due:SubjectCounts;targets:DueItem[];focus:ActiveSubjectId[];record?:WeeklyRecord};
export type WeeklyPlan={start:string;end:string;days:WeeklyDay[];nextWeek:WeeklyDay[];coverage:SubjectCounts;recommendedBudget:DirectorBudget;shortened:boolean;plannedDays:number;completedBlocks:number;observedDays:number;today:WeeklyDay;policy:DirectorPolicy};
export function buildWeeklyPlan(raw:unknown,ctx:DirectorContext):WeeklyPlan{
 const state=normalizeWeek(raw,ctx.today),start=weekMonday(ctx.today),end=shiftDay(start,6);
 const {budget,shortened}=suggestedBudget(state,ctx.today),coverage=weeklyCoverage(state,ctx.today),projected={...coverage};
 const due=weeklyDueItems(ctx);
 const records=state.records.filter(r=>r.day>=start&&r.day<=ctx.today);
 const days:WeeklyDay[]=[];
 for(let i=0;i<14;i++){
  if(i===7)for(const subject of DIRECTOR_SUBJECTS)projected[subject]=0;
  const day=shiftDay(start,i),study=plannedStudyDay(day,state.settings.days),review=zero();
  // Only current calendar dates, never guessed future successes or failures.
  const scheduled=day>=ctx.today?due.filter(item=>day===ctx.today?item.day<=day:item.day===day):[];
  for(const item of scheduled)review[item.subject]++;
  const targets=DIRECTOR_SUBJECTS.flatMap(s=>scheduled.filter(item=>item.subject===s).sort((a,b)=>a.day.localeCompare(b.day)||a.id.localeCompare(b.id)).slice(0,1));
  const optional=!study,dayBudget=study?budget:5;
  const record=records.find(r=>r.day===day);
  const rotation=Math.floor(Date.parse(day+'T00:00:00Z')/86400000)%3;
  const ranked=[...DIRECTOR_SUBJECTS].sort((a,b)=>Number(review[b]>0)-Number(review[a]>0)||projected[a]-projected[b]||((DIRECTOR_SUBJECTS.indexOf(a)-rotation+3)%3)-((DIRECTOR_SUBJECTS.indexOf(b)-rotation+3)%3));
  const focus=day<ctx.today?record?.blocks.map(b=>b.subject)??[]:optional?ranked.filter(s=>review[s]>0).slice(0,1):ranked.slice(0,dayBudget/5);
  if(day>=ctx.today&&study)for(const subject of focus)projected[subject]++;
  days.push({day,study,optional,budget:dayBudget,due:review,targets,focus,record});
 }
 const today=days.find(d=>d.day===ctx.today)!;
 const completedBlocks=records.reduce((n,r)=>n+r.blocks.filter(b=>b.evidence>=b.target).length,0);
 const observedDays=records.filter(r=>r.blocks.some(b=>b.evidence>0)).length;
 return {start,end,days:days.slice(0,7),nextWeek:days.slice(7),coverage,recommendedBudget:today.budget,shortened,plannedDays:state.settings.days,completedBlocks,observedDays,today,
  policy:{coverage,allowNew:today.study&&!shortened&&Object.values(today.due).every(n=>n===0),preferredSubjects:today.focus}};
}
