import test from 'node:test';
import assert from 'node:assert/strict';
import { BIRA_BANK,BIRA_BANK_CHECKS,BIRA_BANK_PRACTICE,bankMeta,BANK_SOURCE_NOTES,bankPreparation } from '../data/biraBank';
import { BIRA_LAB,LAB_TOPICS,getLabExercise,type LabExercise } from '../data/biraLab';
import { evaluateLabExercise,submitLab,type LabAnswer,type LabState } from './biraLab';
import { bankCheckStatus,submitBankCheck,normalizeBankChecks,bankCheckErrors,bankTopicCoverage,nextBankPractice } from './biraBank';
import { emptyBiraLearning,normalizeBiraLearning,notebookCards } from './biraLearning';
import { biraRecommendations } from './biraEnrichment';
function solution(e:LabExercise):LabAnswer{
  switch(e.format){
    case 'choice':return e.correct;
    case 'write':return e.accepted[0];
    case 'fill':return Object.fromEntries(e.fields.map(f=>[f.id,f.accepted[0]]));
    case 'select':return Object.fromEntries(e.rows.map(r=>[r.id,r.expected]));
    case 'order':return e.solutions[0];
  }
}
function prepared(topic:typeof LAB_TOPICS[number]['id']){
  let lab:LabState|undefined;
  for(const item of bankPreparation(topic))lab=submitLab(lab,item.id,solution(item)).state;
  return lab!;
}
test('bank covers all twenty-two concepts with source-linked discovery, practice, reinforcement and separate checks',()=>{
  assert.equal(BIRA_BANK.length,132);
  assert.equal(BIRA_BANK_PRACTICE.length,88);
  assert.equal(BIRA_BANK_CHECKS.length,44);
  assert.equal(BIRA_LAB.length,100);
  assert.equal(new Set([...BIRA_LAB,...BIRA_BANK_CHECKS].map(e=>e.id)).size,144);
  for(const item of BIRA_BANK){
    const meta=bankMeta(item);
    assert.equal(meta.concept,item.topic);
    assert.equal(meta.level,item.id.startsWith('summit-')&&['nori','lehenaldia','lokailuak'].includes(item.topic)?'A2':'A1');
    assert.ok(meta.source.every(source=>Object.hasOwn(BANK_SOURCE_NOTES,source)));
    assert.equal(evaluateLabExercise(item,solution(item))?.correct,true,item.id);
    assert.equal(evaluateLabExercise(item,null),null);
  }
  for(const {id} of LAB_TOPICS){
    const coverage=bankTopicCoverage(id);
    assert.equal(coverage.discover,1);assert.ok(coverage.practice>=1);assert.ok(coverage.reinforce>=2);assert.equal(coverage.check,2);
  }
  for(const item of BIRA_BANK_CHECKS){
    assert.equal(getLabExercise(item.id),undefined);
    assert.equal(submitLab(undefined,item.id,solution(item)).evaluation,null);
  }
});
test('checks open after both preparations and cannot skip or overwrite initial responses',()=>{
  const topic='nor',locked=bankCheckStatus(undefined,undefined,topic);
  assert.equal(locked.unlocked,false);
  assert.deepEqual(submitBankCheck(undefined,undefined,topic,locked.items[0].id,solution(locked.items[0])).topics,{});
  const lab=prepared(topic),ready=bankCheckStatus(lab,undefined,topic);
  assert.equal(ready.unlocked,true);
  assert.equal(ready.prepared,2);
  assert.deepEqual(submitBankCheck(lab,undefined,topic,ready.items[1].id,solution(ready.items[1])).topics,{});
  let state=submitBankCheck(lab,undefined,topic,ready.items[0].id,'o0');
  assert.equal(state.topics.nor?.[0].correct,false);
  assert.equal(bankCheckErrors(state,topic),0);
  state=normalizeBankChecks(JSON.parse(JSON.stringify(state)))!;
  const after=bankCheckStatus(lab,state,topic);
  assert.equal(after.current?.id,ready.items[1].id);
  assert.deepEqual(submitBankCheck(lab,state,topic,ready.items[0].id,solution(ready.items[0])),state);
  state=submitBankCheck(lab,state,topic,ready.items[1].id,'Eta zu, nor zara?');
  assert.equal(bankCheckStatus(lab,state,topic).complete,true);
  assert.equal(bankCheckErrors(state,topic),1);
  assert.deepEqual(state.topics.nor?.map(row=>row.correct),[false,true]);
  assert.equal(JSON.stringify(state).includes('Eta zu'),false);
  const learning=normalizeBiraLearning({...emptyBiraLearning(),lab,checks:state});
  assert.equal(biraRecommendations(learning)[0].topic.id,'nor');
  assert.equal(biraRecommendations(learning)[0].checkErrors,1);
  assert.deepEqual(learning.lab,lab);
});
test('all twenty-two checks finish using versioned records; invalid and stale records do not count',()=>{
  let checks:ReturnType<typeof submitBankCheck>|undefined;
  for(const {id} of LAB_TOPICS){
    const lab=prepared(id);
    for(const item of bankCheckStatus(lab,checks,id).items)checks=submitBankCheck(lab,checks,id,item.id,solution(item));
    assert.equal(bankCheckStatus(lab,checks,id).complete,true);
    assert.equal(bankCheckErrors(checks,id),0);
  }
  assert.equal(Object.keys(checks!.topics).length,22);
  const malformed=normalizeBankChecks({version:1,topics:{nor:[{itemId:'bank-nor-check-context',itemVersion:0,correct:true}]}});
  assert.deepEqual(malformed?.topics,{});
  assert.deepEqual(normalizeBankChecks({version:0,topics:{}}),undefined);
});
test('next practice begins with discovery, prioritizes recorded errors and never returns check items',()=>{
  assert.equal(nextBankPractice(undefined,'agurrak')?.id,'bank-agur-discover');
  const lab=submitLab(undefined,'bank-agur-ref-night','Egun on!').state;
  assert.equal(nextBankPractice(lab,'agurrak')?.id,'bank-agur-ref-night');
  const correct=submitLab(lab,'bank-agur-ref-night','Gabon!').state;
  assert.equal(nextBankPractice(correct,'agurrak')?.id,'bank-agur-discover');
});

test('plaza grammar cards accumulate after practice without changing old evidence',()=>{
  let lab:LabState|undefined;
  const ids=['plaza-origin-discover','plaza-poss-discover','plaza-article-discover','plaza-demo-discover','plaza-have-discover','plaza-number-discover','plaza-adj-discover'];
  for(const id of ids){const item=getLabExercise(id)!;lab=submitLab(lab,id,solution(item)).state;}
  const state=normalizeBiraLearning({...emptyBiraLearning(),lab});
  const cards=notebookCards(state);
  assert.equal(cards.length,42);
  assert.equal(cards.filter(card=>card.studied).length,7);
  assert.equal(Object.keys(state.missions).length,0);
  assert.equal(new Set(BIRA_LAB.map(item=>item.title[1])).size,BIRA_LAB.length);
});

test('all eight summit rules accumulate from successful practice, independently of prior missions',()=>{
 let lab:LabState|undefined;
 for(const id of ["summit-agent-discover","summit-neg-discover","summit-question-discover","summit-company-discover","summit-recipient-discover","summit-habit-discover","summit-past-discover","summit-link-discover"]){const item=getLabExercise(id)!;lab=submitLab(lab,id,solution(item)).state;}
 const state=normalizeBiraLearning({...emptyBiraLearning(),lab});
 assert.equal(notebookCards(state).filter(card=>card.studied).length,8);
 assert.equal(Object.keys(state.missions).length,0);
});
