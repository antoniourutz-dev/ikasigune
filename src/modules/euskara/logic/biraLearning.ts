import { BIRA_LAB } from '../data/biraLab';
import { normalizeStory, type StoryState } from './biraStory';
import { BIRA_READING } from '../data/biraEnrichment';
import { normalizeBankChecks, type BankCheckState } from './biraBank';
import { normalizeLab, type LabState } from './biraLab';
import { normalizeBiraReading, normalizeBiraPractice, type BiraReadingEvidence, type BiraPracticeEvidence } from './biraEnrichment';
import { BIRA_MISSIONS, BIRA_GRAMMAR, type BiraStep } from '../data/biraCurriculum';

export type EvidenceMode = 'instruction'|'grammar'|'recognition'|'recall'|'listening'|'reading'|'oral-self-practice';
export type StepEvidence = { stepId: string; attempts: number; firstCorrect: boolean|null; passed: boolean; confirmed: boolean; mode: EvidenceMode };
export type ReviewEvidence = { day: string; records: { itemId: string; correct: boolean }[] };
export type MissionEvidence = { version: number; records: StepEvidence[]; completedOn?: string; helpStepIds?: string[]; transcriptStepIds?: string[]; reviewHelpItemIds?: string[]; review?: ReviewEvidence };
export type BiraLearningState = { version: 1; missions: Record<string,MissionEvidence>; reading?:BiraReadingEvidence; practice?:BiraPracticeEvidence; lab?:LabState; checks?:BankCheckState; story?:StoryState };
export function localBiraDay(now=new Date()):string {
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
}
function validBiraDay(day:unknown):day is string {
  if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
  const n=Date.parse(day+'T00:00:00Z');
  return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===day;
}
function followingDay(day:string):string {
  return new Date(Date.parse(day+'T00:00:00Z')+86400000).toISOString().slice(0,10);
}
export function emptyBiraLearning(): BiraLearningState { return {version:1,missions:{}}; }
export function isQuestion(step: BiraStep): step is Extract<BiraStep,{kind:'choice'|'write'|'listen'}> {
  return step.kind==='choice'||step.kind==='write'||step.kind==='listen';
}
function modes(step: BiraStep): EvidenceMode[] {
  switch(step.kind){
    case 'learn': return ['instruction'];
    case 'grammar': return ['grammar'];
    case 'speak': return ['oral-self-practice'];
    case 'choice': return [step.reading?'reading':'recognition'];
    case 'write': return ['recall'];
    case 'listen': return ['listening','reading'];
  }
}
function normalizeRecord(value: unknown, step: BiraStep): StepEvidence|null {
  if(!value||typeof value!=='object')return null;
  const r=value as Partial<StepEvidence>;
  if(r.stepId!==step.id||!r.mode||!modes(step).includes(r.mode))return null;
  if(!isQuestion(step)){
    if(r.attempts!==0||r.firstCorrect!==null||r.passed!==true||r.confirmed!==true)return null;
    return {stepId:step.id,attempts:0,firstCorrect:null,passed:true,confirmed:true,mode:r.mode};
  }
  if(typeof r.attempts!=='number'||!Number.isSafeInteger(r.attempts)||r.attempts<1||r.attempts>999||
    typeof r.firstCorrect!=='boolean'||typeof r.passed!=='boolean'||typeof r.confirmed!=='boolean'||
    (r.confirmed&&!r.passed)||(r.firstCorrect&&(!r.passed||r.attempts!==1))||(!r.firstCorrect&&r.passed&&r.attempts<2))return null;
  return {stepId:step.id,attempts:r.attempts,firstCorrect:r.firstCorrect,passed:r.passed,confirmed:r.confirmed,mode:r.mode};
}
export function normalizeBiraLearning(raw: unknown): BiraLearningState {
  const clean=emptyBiraLearning();
  if(!raw||typeof raw!=='object')return clean;
  const value=raw as Partial<BiraLearningState>;
  if(value.version!==1||!value.missions||typeof value.missions!=='object')return clean;
  for(const mission of BIRA_MISSIONS){
    // Retain a later mission only when its prerequisites are completed.
    if(!mission.prerequisites.every(id=>{const p=BIRA_MISSIONS.find(m=>m.id===id);return !!p&&clean.missions[id]?.records.filter(row=>row.confirmed).length===p.steps.length;}))continue;
    const previous=value.missions[mission.id];
    if(!previous||previous.version!==mission.version||!Array.isArray(previous.records))continue;
    const records: StepEvidence[]=[];
    for(let i=0;i<mission.steps.length&&i<previous.records.length;i++){
      const row=normalizeRecord(previous.records[i],mission.steps[i]);
      if(!row)break;
      records.push(row);
      if(!row.confirmed)break;
    }
    const row:MissionEvidence={version:mission.version,records};
    const confirmed=records.filter(r=>r.confirmed).length;
    if(Array.isArray(previous.helpStepIds)){
      const permitted=new Set(mission.steps.slice(0,confirmed+1).filter(isQuestion).map(s=>s.id));
      const ids=[...new Set(previous.helpStepIds.filter(id=>typeof id==='string'&&permitted.has(id)))];
      if(ids.length)row.helpStepIds=ids;
    }
    if(Array.isArray(previous.transcriptStepIds)){
      const permitted=new Set(mission.steps.slice(0,confirmed+1).filter(s=>s.kind==='listen').map(s=>s.id));
      const ids=[...new Set(previous.transcriptStepIds.filter(id=>typeof id==='string'&&permitted.has(id)))];
      if(ids.length)row.transcriptStepIds=ids;
    }
    if(confirmed===mission.steps.length&&validBiraDay(previous.completedOn)){
      row.completedOn=previous.completedOn;
      const review=previous.review;
      if(review&&validBiraDay(review.day)&&review.day>=followingDay(row.completedOn)&&Array.isArray(review.records)){
        const attempts:ReviewEvidence['records']=[];
        for(let i=0;i<mission.reviewItems.length&&i<review.records.length;i++){
          const item=review.records[i];
          if(!item||item.itemId!==mission.reviewItems[i].id||typeof item.correct!=='boolean')break;
          attempts.push({itemId:item.itemId,correct:item.correct});
        }
        if(attempts.length)row.review={day:review.day,records:attempts};
      }
      if(Array.isArray(previous.reviewHelpItemIds)){
        const allowed=new Set(mission.reviewItems.slice(0,(row.review?.records.length??0)+1).map(item=>item.id));
        const ids=[...new Set(previous.reviewHelpItemIds.filter(id=>typeof id==='string'&&allowed.has(id)))];
        if(ids.length)row.reviewHelpItemIds=ids;
      }
    }
    clean.missions[mission.id]=row;
  }
  const lab=normalizeLab(value.lab);
  if(lab)clean.lab=lab;
  const checks=normalizeBankChecks(value.checks);
  if(checks)clean.checks=checks;
  const practice=normalizeBiraPractice(value.practice);
  if(practice)clean.practice=practice;
  // Reading is an extension of the completed first adventure, not another mission.
  if(BIRA_MISSIONS[0]&&clean.missions[BIRA_MISSIONS[0].id]?.records.filter(row=>row.confirmed).length===BIRA_MISSIONS[0].steps.length){
    const reading=normalizeBiraReading(value.reading);
    if(reading)clean.reading=reading;
    const story=normalizeStory(value.story,reading?.records.length===BIRA_READING.questions.length);
    if(story)clean.story=story;
  }
  return clean;
}
export function missionStatus(raw: unknown, missionId: string) {
  const mission=BIRA_MISSIONS.find(m=>m.id===missionId);
  const clean=normalizeBiraLearning(raw);
  const records=clean.missions[missionId]?.records??[];
  const confirmed=records.filter(r=>r.confirmed).length;
  return { mission, records, index:confirmed, current:mission?.steps[confirmed], currentEvidence:records[confirmed],
    complete:!!mission&&confirmed===mission.steps.length,
    unlocked:!!mission&&mission.prerequisites.every(id=>{
      const prerequisite=BIRA_MISSIONS.find(m=>m.id===id);
      return !!prerequisite&&clean.missions[id]?.records.filter(r=>r.confirmed).length===prerequisite.steps.length;
    }) };
}
function put(raw:unknown, missionId:string, row:StepEvidence):BiraLearningState {
  const state=normalizeBiraLearning(raw);
  const status=missionStatus(state,missionId);
  if(!status.mission)return state;
  state.missions[missionId]={...state.missions[missionId],version:status.mission.version,records:[...status.records.slice(0,status.index),row]};
  return state;
}
export function advanceBiraStep(raw:unknown, missionId:string, stepId:string, day=localBiraDay()): BiraLearningState {
  const status=missionStatus(raw,missionId);
  const step=status.current;
  if(!status.unlocked||!step||step.id!==stepId)return normalizeBiraLearning(raw);
  if(isQuestion(step)){
    const row=status.currentEvidence;
    if(!row?.passed)return normalizeBiraLearning(raw);
    const next=put(raw,missionId,{...row,confirmed:true});
    if(status.index===status.mission!.steps.length-1&&validBiraDay(day))next.missions[missionId].completedOn=day;
    return next;
  }
  return put(raw,missionId,{stepId,attempts:0,firstCorrect:null,passed:true,confirmed:true,mode:modes(step)[0]});
}
const answerKey=(value:string)=>value.normalize('NFC').trim().toLocaleLowerCase('eu').replace(/[.!?]+$/u,'').replace(/\s+/gu,' ').trim();
export function submitBiraAnswer(raw:unknown, missionId:string, stepId:string, response:string, mode:EvidenceMode): BiraLearningState {
  const status=missionStatus(raw,missionId);
  const step=status.current;
  if(!status.unlocked||!step||step.id!==stepId||!isQuestion(step)||!modes(step).includes(mode)||
    status.currentEvidence?.passed||typeof response!=='string'||!response.trim()||response.length>120)return normalizeBiraLearning(raw);
  if(step.kind!=='write'&&!step.options.includes(response))return normalizeBiraLearning(raw);
  const correct=[step.correct,...(step.accepted??[])].some(value=>answerKey(response)===answerKey(value));
  const previous=status.currentEvidence;
  return put(raw,missionId,{stepId,attempts:Math.min(999,(previous?.attempts??0)+1),firstCorrect:previous?.firstCorrect??correct,
    passed:correct,confirmed:false,mode:step.kind==='listen'&&(previous?.mode==='reading'||mode==='reading'||normalizeBiraLearning(raw).missions[missionId]?.transcriptStepIds?.includes(step.id))?'reading':mode});
}
export function notebookCards(raw:unknown) {
  const state=normalizeBiraLearning(raw);
  const studied=new Set<string>();
  for(const mission of BIRA_MISSIONS){
    const records=state.missions[mission.id]?.records??[];
    mission.steps.forEach((s,i)=>{if(s.kind==='grammar'&&records[i]?.confirmed)studied.add(s.cardId);});
  }
  const lab=normalizeBiraLearning(raw).lab;
  for(const item of BIRA_LAB)if(item.cardId&&lab?.items[item.id]?.solved)studied.add(item.cardId);
  return BIRA_GRAMMAR.map(card=>({...card,studied:studied.has(card.id)}));
}
export function missionSummary(raw:unknown,id:string) {
  const records=missionStatus(raw,id).records;
  const questions=records.filter(r=>r.attempts>0);
  return {correct:questions.filter(r=>r.passed).length,firstCorrect:questions.filter(r=>r.firstCorrect).length,
    questions:questions.length,recall:questions.filter(r=>r.passed&&r.mode==='recall').length,
    listeningFirstAttempt:questions.some(r=>r.mode==='listening'&&r.firstCorrect===true),
    oralPractice:records.some(r=>r.mode==='oral-self-practice'&&r.confirmed)};
}

/** A notebook visit is an observed form of help, not a proof of all outside help. */
export function markBiraHelp(raw:unknown,missionId:string):BiraLearningState {
  const clean=normalizeBiraLearning(raw),status=missionStatus(clean,missionId),step=status.current;
  if(!step||!isQuestion(step)||status.currentEvidence?.passed||!status.unlocked||!status.mission)return clean;
  const previous=clean.missions[missionId]??{version:status.mission.version,records:[]};
  clean.missions[missionId]={...previous,helpStepIds:[...new Set([...(previous.helpStepIds??[]),step.id])]};
  return clean;
}
export function guidedRecallEvidence(raw:unknown,missionId:string) {
  const clean=normalizeBiraLearning(raw),row=clean.missions[missionId];
  const writes=(row?.records??[]).filter(r=>r.mode==='recall'&&r.passed);
  return {firstTryWithoutNotebook:writes.filter(r=>r.firstCorrect&&!row?.helpStepIds?.includes(r.stepId)).length,
    total:writes.length,notebookVisits:row?.helpStepIds?.length??0};
}
export function biraReviewStatus(raw:unknown,missionId:string,today=localBiraDay()){
  const clean=normalizeBiraLearning(raw),status=missionStatus(clean,missionId),row=clean.missions[missionId];
  const dueDay=status.complete&&row?.completedOn?followingDay(row.completedOn):null;
  const records=row?.review?.records??[];
  const items=status.mission?.reviewItems??[];
  const complete=!!dueDay&&items.length>0&&records.length===items.length;
  const available=!!dueDay&&validBiraDay(today)&&today>=dueDay&&!complete&&(!row?.review||today>=row.review.day);
  return {dueDay,available,complete,records,items,current:available?items[records.length]:undefined};
}
/** A delayed review records only the first response to each novel prompt. */
export function submitBiraReview(raw:unknown,missionId:string,itemId:string,response:string,today=localBiraDay()):BiraLearningState {
  const clean=normalizeBiraLearning(raw),review=biraReviewStatus(clean,missionId,today),item=review.current;
  if(!item||item.id!==itemId||typeof response!=='string'||!response.trim()||response.length>120)return clean;
  const row=clean.missions[missionId];
  const correct=[item.correct,...(item.accepted??[])].some(value=>answerKey(value)===answerKey(response));
  row.review={day:today,records:[...review.records,{itemId,correct}]};
  return clean;
}

/** Record exposure as soon as the transcript is revealed, before an answer or reload. */
export function markBiraTranscript(raw:unknown,missionId:string):BiraLearningState {
  const clean=normalizeBiraLearning(raw),status=missionStatus(clean,missionId),step=status.current;
  if(!step||step.kind!=='listen'||status.currentEvidence?.passed||!status.unlocked||!status.mission)return clean;
  const previous=clean.missions[missionId]??{version:status.mission.version,records:[]};
  clean.missions[missionId]={...previous,transcriptStepIds:[...new Set([...(previous.transcriptStepIds??[]),step.id])]};
  return clean;
}
export function biraTranscriptRevealed(raw:unknown,missionId:string,stepId:string):boolean {
  return normalizeBiraLearning(raw).missions[missionId]?.transcriptStepIds?.includes(stepId)??false;
}

/** Review assistance is separate from the first-answer result. */
export function markBiraReviewHelp(raw:unknown,missionId:string,today=localBiraDay()):BiraLearningState {
  const clean=normalizeBiraLearning(raw),status=biraReviewStatus(clean,missionId,today);
  const item=status.current,row=clean.missions[missionId];
  if(!item||!row)return clean;
  row.reviewHelpItemIds=[...new Set([...(row.reviewHelpItemIds??[]),item.id])];
  return clean;
}
export function biraReviewHelpIds(raw:unknown,missionId:string):string[] {
  return normalizeBiraLearning(raw).missions[missionId]?.reviewHelpItemIds??[];
}

export function recommendedBiraAction(raw:unknown,today=localBiraDay()){
  const review=BIRA_MISSIONS.find(m=>biraReviewStatus(raw,m.id,today).available);
  if(review)return {mission:review,view:'gogoratu' as const};
  const next=BIRA_MISSIONS.find(m=>{const s=missionStatus(raw,m.id);return s.unlocked&&!s.complete;})??BIRA_MISSIONS[BIRA_MISSIONS.length-1];
  return {mission:next,view:'abentura' as const};
}
export function newMissionRecommendations(raw:unknown){
 const state=normalizeBiraLearning(raw);
 return BIRA_MISSIONS.slice(1).flatMap(m=>{
  const row=state.missions[m.id];if(!row)return [];
  const cards=new Set<string>();let errors=0;
  for(const record of row.records){const step=m.steps.find(s=>s.id===record.stepId);if(record.firstCorrect===false){errors++;if(step&&isQuestion(step)&&step.cardId)cards.add(step.cardId);}}
  for(const record of row.review?.records??[]){const item=m.reviewItems.find(s=>s.id===record.itemId);if(!record.correct){errors++;if(item?.cardId)cards.add(item.cardId);}}
  return errors?[{mission:m,errors,cardIds:[...cards]}]:[];
 });
}
