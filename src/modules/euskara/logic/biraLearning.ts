import { BIRA_MISSIONS, BIRA_GRAMMAR, type BiraStep } from '../data/biraCurriculum';

export type EvidenceMode = 'instruction'|'grammar'|'recognition'|'recall'|'listening'|'reading'|'oral-self-practice';
export type StepEvidence = { stepId: string; attempts: number; firstCorrect: boolean|null; passed: boolean; confirmed: boolean; mode: EvidenceMode };
export type MissionEvidence = { version: number; records: StepEvidence[] };
export type BiraLearningState = { version: 1; missions: Record<string,MissionEvidence> };
export function emptyBiraLearning(): BiraLearningState { return {version:1,missions:{}}; }
export function isQuestion(step: BiraStep): step is Extract<BiraStep,{kind:'choice'|'write'|'listen'}> {
  return step.kind==='choice'||step.kind==='write'||step.kind==='listen';
}
function modes(step: BiraStep): EvidenceMode[] {
  switch(step.kind){
    case 'learn': return ['instruction'];
    case 'grammar': return ['grammar'];
    case 'speak': return ['oral-self-practice'];
    case 'choice': return ['recognition'];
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
    const previous=value.missions[mission.id];
    if(!previous||previous.version!==mission.version||!Array.isArray(previous.records))continue;
    const records: StepEvidence[]=[];
    for(let i=0;i<mission.steps.length&&i<previous.records.length;i++){
      const row=normalizeRecord(previous.records[i],mission.steps[i]);
      if(!row)break;
      records.push(row);
      if(!row.confirmed)break;
    }
    clean.missions[mission.id]={version:mission.version,records};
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
  state.missions[missionId]={version:status.mission.version,records:[...status.records.slice(0,status.index),row]};
  return state;
}
export function advanceBiraStep(raw:unknown, missionId:string, stepId:string): BiraLearningState {
  const status=missionStatus(raw,missionId);
  const step=status.current;
  if(!status.unlocked||!step||step.id!==stepId)return normalizeBiraLearning(raw);
  if(isQuestion(step)){
    const row=status.currentEvidence;
    return row?.passed?put(raw,missionId,{...row,confirmed:true}):normalizeBiraLearning(raw);
  }
  return put(raw,missionId,{stepId,attempts:0,firstCorrect:null,passed:true,confirmed:true,mode:modes(step)[0]});
}
const answerKey=(value:string)=>value.normalize('NFC').trim().toLocaleLowerCase('eu').replace(/[.!?]+$/u,'').trim();
export function submitBiraAnswer(raw:unknown, missionId:string, stepId:string, response:string, mode:EvidenceMode): BiraLearningState {
  const status=missionStatus(raw,missionId);
  const step=status.current;
  if(!status.unlocked||!step||step.id!==stepId||!isQuestion(step)||!modes(step).includes(mode)||
    status.currentEvidence?.passed||typeof response!=='string'||!response.trim()||response.length>120)return normalizeBiraLearning(raw);
  if(step.kind!=='write'&&!step.options.includes(response))return normalizeBiraLearning(raw);
  const correct=answerKey(response)===answerKey(step.correct);
  const previous=status.currentEvidence;
  return put(raw,missionId,{stepId,attempts:Math.min(999,(previous?.attempts??0)+1),firstCorrect:previous?.firstCorrect??correct,
    passed:correct,confirmed:false,mode:step.kind==='listen'&&(previous?.mode==='reading'||mode==='reading')?'reading':mode});
}
export function notebookCards(raw:unknown) {
  const state=normalizeBiraLearning(raw);
  const studied=new Set<string>();
  for(const mission of BIRA_MISSIONS){
    const records=state.missions[mission.id]?.records??[];
    mission.steps.forEach((s,i)=>{if(s.kind==='grammar'&&records[i]?.confirmed)studied.add(s.cardId);});
  }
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
