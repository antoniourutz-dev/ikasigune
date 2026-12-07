/** Common, bounded longitudinal evidence. No answers, names, recordings or XP.
 * Tutor stages are owned by the originating guardian, never derived here. */
export const TRACE_LIMIT=16;
export const TRACE_WINDOW=180;
export const LEARNING_MODES=['choice','written','guided','retrieval','reading','listening','dictation','theory','timing'] as const;
export type LearningMode=typeof LEARNING_MODES[number];
export type ModeCount=[LearningMode,number,number]; // mode, attempts (or blocks), successful attempts (or blocks)
export type EvidenceDay={day:string;modes:ModeCount[];gap?:number|null;previousDay?:string};
export type LearningTrace={version:1;days:EvidenceDay[]};
export const KU_MODES=['choice','written','guided','retrieval'] as const;
export const BIRA_MODES=['choice','retrieval','guided'] as const;
export const DOINU_MODES=['reading','listening','dictation','theory','timing'] as const;
export function evidenceDay(value:unknown):value is string{
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const n=Date.parse(value+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===value;
}
export function daysBetween(a:string,b:string){return (Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000;}
const positive=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>0&&v<=99999;
const nonnegative=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=99999;
export function normalizeLearningTrace(raw:unknown,lastDay:string,allowed:readonly LearningMode[]):LearningTrace|undefined{
 const t=raw as Partial<LearningTrace>|null;
 if(!t||t.version!==1||!evidenceDay(lastDay)||!Array.isArray(t.days))return;
 const rows=new Map<string,EvidenceDay>();
 for(const d of t.days.slice(0,TRACE_LIMIT*2)){
  if(!d||!evidenceDay(d.day)||d.day>lastDay||daysBetween(d.day,lastDay)>=TRACE_WINDOW||rows.has(d.day)||!Array.isArray(d.modes)||d.modes.length>allowed.length)continue;
  const seen=new Set<LearningMode>();const modes:ModeCount[]=[];
  for(const m of d.modes){
   if(!Array.isArray(m)||m.length!==3||!allowed.includes(m[0])||seen.has(m[0])||!positive(m[1])||!nonnegative(m[2])||m[2]>m[1])break;
   seen.add(m[0]);modes.push([m[0],m[1],m[2]]);
  }
  if(!modes.length||modes.length!==d.modes.length)continue;
  const qualified=modes.some(m=>m[0]!=='choice'&&m[0]!=='written'&&m[0]!=='guided'&&m[2]>0);
  const gap=d.gap===null||typeof d.gap==='number'&&Number.isInteger(d.gap)&&d.gap>=1&&d.gap<TRACE_WINDOW?d.gap:undefined;
  const previousDay=evidenceDay(d.previousDay)&&d.previousDay<d.day&&daysBetween(d.previousDay,d.day)<TRACE_WINDOW?d.previousDay:undefined;
  rows.set(d.day,{day:d.day,modes,...(previousDay?{previousDay}:{}),...(qualified&&gap!==undefined?{gap}:{})});
 }
 const days=[...rows.values()].sort((a,b)=>a.day.localeCompare(b.day)).slice(-TRACE_LIMIT);
 return days.length?{version:1,days}:undefined;
}
/** A verified gap is the interval since the last recorded practice day, not
 * the planned delay. It requires a preceding recorded verification in this
 * trace, no missing last-day observation, and an actual stage credit today.
 * Historical aggregate counters are deliberately not backfilled. */
export function appendLearningObservation(raw:unknown,day:string,mode:LearningMode,success:boolean,credit:boolean,previousObservedDay:string|null,allowed:readonly LearningMode[]):LearningTrace|undefined{
 if(!evidenceDay(day)||!allowed.includes(mode)||typeof success!=='boolean')return normalizeLearningTrace(raw,day,allowed);
 const trace=normalizeLearningTrace(raw,day,allowed);
 const rows=trace?.days??[];
 const same=rows.find(d=>d.day===day);
 const before=rows.filter(d=>d.day<day);
 const prior=before.at(-1);
 const modes:ModeCount[]=(same?.modes??[]).map(m=>[...m]);
 const old=modes.find(m=>m[0]===mode);
 if(old){if(old[1]<99999){old[1]++;old[2]+=success?1:0;}}else modes.push([mode,1,success?1:0]);
 const previousDay=same?same.previousDay:prior&&previousObservedDay===prior.day?prior.day:undefined;
 let gap=same?.gap;
 if(credit&&success&&gap===undefined){
  const hasPriorCredit=before.some(d=>d.gap!==undefined);
  // For a multi-answer check, previousObservedDay can be today. The first
  // observation of today already established continuity with the prior day.
  const continuous=!!prior&&previousDay===prior.day&&(same?previousObservedDay===day:previousObservedDay===prior.day);
  const delay=prior?daysBetween(prior.day,day):0;
  gap=hasPriorCredit&&continuous&&delay>0&&delay<TRACE_WINDOW?delay:null;
 }
 return normalizeLearningTrace({version:1,days:[...before,{day,modes,...(previousDay?{previousDay}:{}),...(gap!==undefined?{gap}:{})}]},day,allowed);
}
export function traceAt(raw:unknown,lastDay:string,today:string,allowed:readonly LearningMode[]){
 const trace=normalizeLearningTrace(raw,lastDay,allowed);
 return (trace?.days??[]).filter(d=>d.day<=today&&daysBetween(d.day,today)<TRACE_WINDOW);
}
