import { BIRA_BANK_CHECKS, bankChecks, bankPreparation, bankMeta } from '../data/biraBank';
import { BIRA_LAB, LAB_TOPICS, type LabTopic, type LabExercise } from '../data/biraLab';
import { evaluateLabExercise, normalizeLab } from './biraLab';

export type BankCheckRecord={itemId:string;itemVersion:number;correct:boolean};
export type BankCheckState={version:1;topics:Partial<Record<LabTopic,BankCheckRecord[]>>};
export function normalizeBankChecks(raw:unknown):BankCheckState|undefined{
  if(!raw||typeof raw!=='object')return undefined;
  const previous=raw as Partial<BankCheckState>;
  if(previous.version!==1||!previous.topics||typeof previous.topics!=='object'||Array.isArray(previous.topics))return undefined;
  const topics:BankCheckState['topics']={};
  for(const {id} of LAB_TOPICS){
    const value=previous.topics[id];
    if(!Array.isArray(value))continue;
    const items=bankChecks(id),records:BankCheckRecord[]=[];
    for(let i=0;i<items.length&&i<value.length;i++){
      const row=value[i],item=items[i];
      if(!row||row.itemId!==item.id||row.itemVersion!==item.version||typeof row.correct!=='boolean')break;
      records.push({itemId:item.id,itemVersion:item.version,correct:row.correct});
    }
    if(records.length)topics[id]=records;
  }
  return {version:1,topics};
}
const cleanChecks=(raw:unknown):BankCheckState=>normalizeBankChecks(raw)??{version:1,topics:{}};
export function bankCheckStatus(lab:unknown,checks:unknown,topic:LabTopic){
  const prep=bankPreparation(topic),state=normalizeLab(lab),items=bankChecks(topic),records=cleanChecks(checks).topics[topic]??[];
  const prepared=prep.filter(item=>state?.items[item.id]?.solved).length;
  const complete=items.length>0&&records.length===items.length;
  const unlocked=items.length>0&&(records.length>0||(prep.length>0&&prepared===prep.length));
  return {topic,prep,prepared,items,records,complete,unlocked,current:unlocked&&!complete?items[records.length]:undefined};
}
/** A separate, first-response-only self-check. No answer text or choices persist. */
export function submitBankCheck(lab:unknown,checks:unknown,topic:LabTopic,itemId:string,answer:unknown):BankCheckState{
  const state=cleanChecks(checks),status=bankCheckStatus(lab,state,topic),item=status.current;
  if(!item||item.id!==itemId)return state;
  const evaluation=evaluateLabExercise(item,answer);
  if(!evaluation)return state;
  state.topics[topic]=[...status.records,{itemId:item.id,itemVersion:item.version,correct:evaluation.correct}];
  return state;
}
export function bankCheckErrors(checks:unknown,topic:LabTopic){
  const rows=cleanChecks(checks).topics[topic]??[];
  // Keep the tutor from disclosing results of an unfinished check.
  return rows.length===bankChecks(topic).length?rows.filter(row=>!row.correct).length:0;
}
export function bankTopicCoverage(topic:LabTopic){
  const exercises=BIRA_LAB.filter(e=>e.topic===topic);
  const items=[...exercises,...BIRA_BANK_CHECKS.filter(e=>e.topic===topic)];
  const counts={discover:0,practice:0,reinforce:0,check:0};
  for(const item of items)counts[bankMeta(item).role]++;
  return counts;
}
export function nextBankPractice(lab:unknown,topic:LabTopic):LabExercise|undefined{
  const state=normalizeLab(lab);
  const items=BIRA_LAB.filter(e=>e.topic===topic&&state?.items[e.id]?.lastCorrect!==true);
  // Respect internal difficulty; support already-observed errors first, then discovery.
  const roleOrder={discover:0,practice:1,reinforce:2,check:3};
  return items.sort((a,b)=>{
    const am=bankMeta(a),bm=bankMeta(b);
    return Number(state?.items[b.id]?.lastCorrect===false)-Number(state?.items[a.id]?.lastCorrect===false)
      ||roleOrder[am.role]-roleOrder[bm.role]||am.difficulty-bm.difficulty;
  })[0];
}
