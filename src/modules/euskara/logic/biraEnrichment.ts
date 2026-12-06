import { bankCheckErrors } from './biraBank';
import { labSummary } from './biraLab';
import { BIRA_READING, BIRA_TOPICS, TOPIC_BY_STEP, getBiraTopic, matchesExerciseAnswer, type BiraTopicId, type BiraExercise } from '../data/biraEnrichment';
import { FIRST_BIRA_MISSION } from '../data/biraCurriculum';
import { normalizeBiraLearning, missionStatus, type BiraLearningState } from './biraLearning';

export type BiraReadingEvidence={version:number;records:{itemId:string;correct:boolean}[]};
export type BiraPracticeRecord={itemId:string;attempts:number;firstCorrect:boolean;passed:boolean};
export type BiraPracticeEvidence=Partial<Record<BiraTopicId,BiraPracticeRecord[]>>;

// Kept in a separately normalizable extension to preserve existing mission versions.
export function normalizeBiraReading(raw:unknown):BiraReadingEvidence|undefined {
  if(!raw||typeof raw!=='object')return undefined;
  const previous=raw as Partial<BiraReadingEvidence>;
  if(previous.version!==BIRA_READING.version||!Array.isArray(previous.records))return undefined;
  const records:BiraReadingEvidence['records']=[];
  for(let i=0;i<previous.records.length&&i<BIRA_READING.questions.length;i++){
    const row=previous.records[i];
    if(!row||row.itemId!==BIRA_READING.questions[i].id||typeof row.correct!=='boolean')break;
    records.push({itemId:row.itemId,correct:row.correct});
  }
  return {version:BIRA_READING.version,records};
}
export function normalizeBiraPractice(raw:unknown):BiraPracticeEvidence|undefined {
  if(!raw||typeof raw!=='object')return undefined;
  const clean:BiraPracticeEvidence={};
  for(const topic of BIRA_TOPICS){
    const value=(raw as BiraPracticeEvidence)[topic.id];
    if(!Array.isArray(value))continue;
    const records:BiraPracticeRecord[]=[];
    for(let i=0;i<value.length&&i<topic.exercises.length;i++){
      const row=value[i];
      if(!row||row.itemId!==topic.exercises[i].id||!Number.isSafeInteger(row.attempts)||row.attempts<1||row.attempts>999||typeof row.firstCorrect!=='boolean'||typeof row.passed!=='boolean'||(row.firstCorrect&&(!row.passed||row.attempts!==1))||(!row.firstCorrect&&row.passed&&row.attempts<2))break;
      records.push({itemId:row.itemId,attempts:row.attempts,firstCorrect:row.firstCorrect,passed:row.passed});
      if(!row.passed)break;
    }
    clean[topic.id]=records;
  }
  return clean;
}
function validResponse(item:BiraExercise,response:string){
  return typeof response==='string'&&response.trim().length>0&&response.length<=120&&(!item.options||item.options.includes(response));
}
const missionId=FIRST_BIRA_MISSION.id;
export function readingStatus(raw:unknown){
  const state=normalizeBiraLearning(raw), unlocked=missionStatus(state,missionId).complete;
  const records=state.reading?.records??[];
  const complete=unlocked&&records.length===BIRA_READING.questions.length;
  return {unlocked,complete,records,current:unlocked&&!complete?BIRA_READING.questions[records.length]:undefined};
}
export function submitBiraReading(raw:unknown,id:string,response:string):BiraLearningState{
  const state=normalizeBiraLearning(raw),s=readingStatus(state),item=s.current;
  if(!item||item.id!==id||!validResponse(item,response))return state;
  state.reading={version:BIRA_READING.version,records:[...s.records,{itemId:id,correct:matchesExerciseAnswer(item,response)}]};
  return state;
}
export function practiceStatus(raw:unknown,topicId:string){
  const state=normalizeBiraLearning(raw),topic=getBiraTopic(topicId);
  const records=topic?state.practice?.[topic.id]??[]:[];
  const index=records.filter(row=>row.passed).length;
  return {topic,records,index,complete:!!topic&&index===topic.exercises.length,current:topic?.exercises[index],evidence:records[index]};
}
export function submitBiraPractice(raw:unknown,topicId:string,id:string,response:string):BiraLearningState{
  const state=normalizeBiraLearning(raw),s=practiceStatus(state,topicId),item=s.current;
  if(!s.topic||!item||item.id!==id||!validResponse(item,response))return state;
  const passed=matchesExerciseAnswer(item,response),previous=s.evidence;
  state.practice={...state.practice,[s.topic.id]:[...s.records.slice(0,s.index),{itemId:id,attempts:Math.min(999,(previous?.attempts??0)+1),firstCorrect:previous?.firstCorrect??passed,passed}]};
  return state;
}
export function restartBiraPractice(raw:unknown,topicId:string):BiraLearningState{
  const state=normalizeBiraLearning(raw),topic=getBiraTopic(topicId);
  if(topic)state.practice={...state.practice,[topic.id]:[]};
  return state;
}
export function biraRecommendations(raw:unknown){
  const state=normalizeBiraLearning(raw),row=state.missions[missionId];
  const counts=Object.fromEntries(BIRA_TOPICS.map(topic=>[topic.id,{missionErrors:0,reviewErrors:0,help:0}])) as Record<BiraTopicId,{missionErrors:number;reviewErrors:number;help:number}>;
  for(const record of row?.records??[]){
    const id=TOPIC_BY_STEP[record.stepId];
    if(id&&record.firstCorrect===false)counts[id].missionErrors++;
  }
  for(const record of row?.review?.records??[]){
    const id=TOPIC_BY_STEP[record.itemId];
    if(id&&!record.correct)counts[id].reviewErrors++;
  }
  for(const key of [...(row?.helpStepIds??[]),...(row?.reviewHelpItemIds??[])]){
    const id=TOPIC_BY_STEP[key];if(id)counts[id].help++;
  }
  return BIRA_TOPICS.map(topic=>{
    const lab=labSummary(state.lab,topic.id);
    return {topic,...counts[topic.id],checkErrors:bankCheckErrors(state.checks,topic.id),labErrors:lab.errors,labNeedsReview:lab.needsReview,labHelp:lab.help,practiceComplete:practiceStatus(state,topic.id).complete};
  })
    .filter(r=>r.missionErrors+r.reviewErrors+r.help+r.labErrors+r.labHelp+r.checkErrors>0)
     .sort((a,b)=>(b.checkErrors-a.checkErrors)||Number(b.labNeedsReview>0)-Number(a.labNeedsReview>0)||Number(a.practiceComplete)-Number(b.practiceComplete)||(b.reviewErrors-a.reviewErrors)||(b.missionErrors-a.missionErrors)||(b.labErrors-a.labErrors)||(b.help+b.labHelp-a.help-a.labHelp));
}
