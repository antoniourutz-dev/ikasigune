import { appendLearningObservation, normalizeLearningTrace, KU_MODES, type LearningTrace } from '../../../campus/learningTrace';
/** Versioned, browser-local topic evidence. Official XP and mastery stay separate. */
import type { TopicId, AgeTrackId } from './curriculum';
import { TOPIC_INDEX as TOPICS } from './topicIndex';
import { KU_PATTERN_LABELS, KU_PREREQUISITES, getKuQuestions, hasKuDiagnostic, type KuPattern } from './kuCompetencies';
import type { StudentProgress } from './progressStore';

export const KU_INTERVALS=[0,1,3,7,14,30] as const;
export type KuStage=0|1|2|3|4|5;
type PatternEvidence=Partial<Record<KuPattern,string[]>>;
export type KuEntry={trace?:LearningTrace;topicId:TopicId;attempts:number;firstCorrect:number;assisted:number;written:number;tutorAttempts:number;tutorCorrect:number;lastDay:string;lastTutorDay:string|null;stage:KuStage;dueDay:string|null;lastCreditDay:string|null;cleanDay:string|null;cleanIds:string[];recentIds:string[];patterns:PatternEvidence};
export type KuState={version:1;entries:KuEntry[]};
export type KuObservation={topicId:TopicId;day:string;mode:'choice'|'written'|'tutor';correct:boolean;assisted:boolean;questionId?:string;pattern?:KuPattern|null};
const ids=new Set(TOPICS.map(t=>t.id));
const count=(n:unknown)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0?Math.min(n,99999):0;
export function kuValidDay(s:unknown):s is string{
  if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
  const n=Date.parse(s+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===s;
}
export function kuAddDays(day:string,n:number){return new Date(Date.parse(day+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);}
export const emptyKu=():KuState=>({version:1,entries:[]});
function fresh(topicId:TopicId,day:string):KuEntry{return {topicId,attempts:0,firstCorrect:0,assisted:0,written:0,tutorAttempts:0,tutorCorrect:0,lastDay:day,lastTutorDay:null,stage:0,dueDay:null,lastCreditDay:null,cleanDay:null,cleanIds:[],recentIds:[],patterns:{}};}
export function normalizeKu(raw:unknown):KuState{
  const s=raw as Partial<KuState>|null;if(!s||s.version!==1||!Array.isArray(s.entries))return emptyKu();
  const map=new Map<TopicId,KuEntry>();
  for(const v of s.entries.slice(0,TOPICS.length*2)){
    if(!v||!ids.has(v.topicId)||!kuValidDay(v.lastDay)||!count(v.attempts))continue;
    const base=fresh(v.topicId,v.lastDay),n=count(v.attempts),bank=new Set(getKuQuestions(v.topicId).map(q=>q.id));
    const validIds=(raw:unknown,max:number):string[]=>Array.isArray(raw)?[...new Set(raw.filter((x):x is string=>typeof x==='string'&&bank.has(x)))].slice(0,max):[];
    const tutorAttempts=Math.min(n,count(v.tutorAttempts)),tutorCorrect=Math.min(tutorAttempts,count(v.tutorCorrect));
    const past=(d:unknown)=>kuValidDay(d)&&d<=v.lastDay?d:null;
    const credit=past(v.lastCreditDay),lastTutor=past(v.lastTutorDay),cleanDay=past(v.cleanDay);
    const stage=(credit&&lastTutor&&lastTutor>=credit?Math.min(5,count(v.stage),Math.floor(tutorCorrect/2)):0) as KuStage;
    const patterns:PatternEvidence={};
    for(const key of Object.keys(KU_PATTERN_LABELS) as KuPattern[]){const matches=validIds(v.patterns?.[key],8);if(matches.length)patterns[key]=matches;}
    const e:KuEntry={...base,attempts:n,firstCorrect:Math.min(n,count(v.firstCorrect)),assisted:Math.min(n,count(v.assisted)),written:Math.min(n,count(v.written)),tutorAttempts,tutorCorrect,lastTutorDay:lastTutor,stage,
      dueDay:hasKuDiagnostic(v.topicId)?(kuValidDay(v.dueDay)?v.dueDay:v.lastDay):null,lastCreditDay:credit,cleanDay,cleanIds:cleanDay?validIds(v.cleanIds,2):[],recentIds:validIds(v.recentIds,24),patterns};
    const trace=normalizeLearningTrace(v.trace,e.lastDay,KU_MODES);if(trace)e.trace=trace;
    if(!map.has(e.topicId)||map.get(e.topicId)!.lastDay<e.lastDay)map.set(e.topicId,e);
  }
  return {version:1,entries:[...map.values()]};
}
export function applyKuObservation(raw:unknown,o:KuObservation):KuState{
  const s=normalizeKu(raw);
  if(!ids.has(o.topicId)||!kuValidDay(o.day)||!['choice','written','tutor'].includes(o.mode)||typeof o.correct!=='boolean'||typeof o.assisted!=='boolean')return s;
  const item=o.mode==='tutor'?getKuQuestions(o.topicId).find(q=>q.id===o.questionId):undefined;
  if(o.mode==='tutor'&&!item)return s;
  const old=s.entries.find(e=>e.topicId===o.topicId)??fresh(o.topicId,o.day);
  if(o.day<old.lastDay)return s;
  const e:KuEntry={...old,lastDay:o.day,attempts:count(old.attempts+1),firstCorrect:count(old.firstCorrect+(o.correct&&!o.assisted?1:0)),assisted:count(old.assisted+(o.assisted?1:0)),written:count(old.written+(o.mode==='choice'?0:1)),patterns:{...old.patterns}};
  const supported=hasKuDiagnostic(o.topicId);
  if(supported&&e.dueDay===null)e.dueDay=o.day;
  if(e.cleanDay!==o.day){e.cleanDay=o.day;e.cleanIds=[];}
  const novel=Boolean(item&&!old.recentIds.includes(item.id));
  if(item){
    e.tutorAttempts=count(old.tutorAttempts+1);e.lastTutorDay=o.day;
    if(o.correct&&!o.assisted)e.tutorCorrect=count(old.tutorCorrect+1);
    e.recentIds=[item.id,...old.recentIds.filter(id=>id!==item.id)].slice(0,24);
    if(!o.correct&&!o.assisted&&o.pattern&&item.patterns.some(p=>p.id===o.pattern)){
      const previous=e.patterns[o.pattern]??[];
      e.patterns[o.pattern]=[item.id,...previous.filter(id=>id!==item.id)].slice(0,8);
    }
  }
  if(!o.correct){
    e.stage=0;e.cleanIds=[];if(supported)e.dueDay=o.day;
  }else if(o.assisted){
    e.cleanIds=[];
  }else if(item&&novel&&e.dueDay!==null&&e.dueDay<=o.day){
    e.cleanIds=[...new Set([...e.cleanIds,item.id])].slice(0,2);
    if(e.cleanIds.length===2){
      if(e.lastCreditDay!==o.day){e.stage=Math.min(5,e.stage+1) as KuStage;e.lastCreditDay=o.day;e.dueDay=kuAddDays(o.day,KU_INTERVALS[e.stage]);}
      else e.dueDay=kuAddDays(o.day,1);
      e.cleanIds=[];
    }
  }
  e.trace=appendLearningObservation(old.trace,o.day,o.assisted?'guided':o.mode==='tutor'?'retrieval':o.mode,o.correct,e.stage>0&&e.lastCreditDay===o.day&&old.lastCreditDay!==o.day,old.attempts?old.lastDay:null,KU_MODES);
  return {version:1,entries:[e,...s.entries.filter(x=>x.topicId!==e.topicId)]};
}
export function kuDueTopics(progress:StudentProgress,day:string):KuEntry[]{
  const track=progress.selectedTrack;
  return normalizeKu(progress.kuTutor).entries.filter(e=>e.lastDay<=day&&e.dueDay!==null&&e.dueDay<=day&&TOPICS.some(t=>t.id===e.topicId&&t.trackId===track))
    .sort((a,b)=>a.dueDay!.localeCompare(b.dueDay!)||a.stage-b.stage||(b.attempts-b.firstCorrect)-(a.attempts-a.firstCorrect)||a.topicId.localeCompare(b.topicId));
}
export function kuPrerequisite(topicId:TopicId,progress:StudentProgress,day:string):TopicId|undefined{
  const state=normalizeKu(progress.kuTutor);
  return (KU_PREREQUISITES[topicId]??[]).find(id=>{
    const row=state.entries.find(e=>e.topicId===id);
    return !row||row.lastDay>day||row.stage<2||row.dueDay!==null&&row.dueDay<=day;
  });
}
export function kuTopicStatus(row:KuEntry|undefined,day:string):'unobserved'|'learning'|'due'|'retention'{
  if(!row||row.lastDay>day)return 'unobserved';
  if(row.dueDay!==null&&row.dueDay<=day)return 'due';
  return row.stage>=2?'retention':'learning';
}
export function nextKuQuestion(topicId:TopicId,raw:unknown,exclude:readonly string[]=[],rng=Math.random){
  const row=normalizeKu(raw).entries.find(e=>e.topicId===topicId),seen=new Set([...(row?.recentIds??[]),...exclude]);
  const pool=getKuQuestions(topicId).filter(q=>!seen.has(q.id));
  return pool.length?pool[Math.min(pool.length-1,Math.max(0,Math.floor(rng()*pool.length)))]:undefined;
}
export function kuInitialTopic(track:AgeTrackId):TopicId|undefined{
  return TOPICS.filter(t=>t.trackId===track&&hasKuDiagnostic(t.id)).sort((a,b)=>a.order-b.order)[0]?.id;
}
