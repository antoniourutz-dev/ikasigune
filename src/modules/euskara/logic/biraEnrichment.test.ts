import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_BIRA_MISSION as m, BIRA_GRAMMAR } from '../data/biraCurriculum';
import { BIRA_READING, BIRA_TOPICS, TOPIC_BY_STEP } from '../data/biraEnrichment';
import { advanceBiraStep, emptyBiraLearning, isQuestion, submitBiraAnswer, submitBiraReview, normalizeBiraLearning, type BiraLearningState, type EvidenceMode } from './biraLearning';
import { readingStatus, submitBiraReading, practiceStatus, submitBiraPractice, restartBiraPractice, biraRecommendations } from './biraEnrichment';
function finish():BiraLearningState{
  let state=emptyBiraLearning();
  for(const step of m.steps){
    if(isQuestion(step)){
      const mode:EvidenceMode=step.kind==='write'?'recall':step.kind==='listen'?'reading':'recognition';
      if(step.id==='hello')state=submitBiraAnswer(state,m.id,step.id,'Nor zara?',mode);
      state=submitBiraAnswer(state,m.id,step.id,step.correct,mode);
    }
    state=advanceBiraStep(state,m.id,step.id,'2026-12-06');
  }
  return state;
}
test('content links valid grammar cards and keeps oral activities outside written recommendations',()=>{
  assert.equal(TOPIC_BY_STEP.listen,undefined);
  assert.equal(TOPIC_BY_STEP['oral-practice'],undefined);
  for(const topic of BIRA_TOPICS)if(topic.cardId)assert.ok(BIRA_GRAMMAR.some(card=>card.id===topic.cardId));
  assert.equal(new Set(BIRA_READING.questions.map(q=>q.id)).size,3);
  assert.ok(BIRA_READING.questions.every(q=>q.options?.includes(q.correct)));
});
test('reading unlocks after adventure; first answers and progress persist without changing the mission',()=>{
  assert.deepEqual(submitBiraReading(emptyBiraLearning(),'reading-lide','Lide'),emptyBiraLearning());
  let state=finish();
  const original=JSON.stringify(state.missions);
  assert.equal(readingStatus(state).current?.id,'reading-lide');
  assert.deepEqual(submitBiraReading(state,'reading-peru','Bira'),state);
  state=submitBiraReading(state,'reading-lide','Peru');
  state=normalizeBiraLearning(JSON.parse(JSON.stringify(state)));
  assert.equal(readingStatus(state).current?.id,'reading-peru');
  state=submitBiraReading(state,'reading-peru','Bira');
  state=submitBiraReading(state,'reading-answer','Bira naiz.');
  assert.equal(readingStatus(state).complete,true);
  assert.deepEqual(readingStatus(state).records.map(r=>r.correct),[false,true,true]);
  assert.equal(JSON.stringify(state.missions),original);
  assert.deepEqual(submitBiraReading(state,'reading-lide','Lide'),state);
});
test('recommendation uses observed errors, prioritizes review, and never rewrites first evidence',()=>{
  let state=finish();
  assert.equal(biraRecommendations(state)[0].topic.id,'agurrak');
  state=submitBiraReview(state,m.id,'review-self','June naiz.','2026-12-07');
  state=submitBiraReview(state,m.id,'review-question','Nor da?','2026-12-07');
  state=submitBiraReview(state,m.id,'review-other','Xabier da.','2026-12-07');
  assert.deepEqual(biraRecommendations(state).map(r=>r.topic.id),['nor','agurrak']);
  const initial=JSON.stringify(state.missions);
  state=submitBiraPractice(state,'nor','nor-direct','Nor da?');
  assert.equal(practiceStatus(state,'nor').evidence?.firstCorrect,false);
  state=normalizeBiraLearning(JSON.parse(JSON.stringify(state)));
  state=submitBiraPractice(state,'nor','nor-direct','Nor zara?');
  state=submitBiraPractice(state,'nor','nor-other','Nor da?');
  state=submitBiraPractice(state,'nor','nor-recall','Eta zu, nor zara?');
  assert.equal(practiceStatus(state,'nor').complete,true);
  assert.equal(biraRecommendations(state).find(r=>r.topic.id==='nor')?.practiceComplete,true);
  assert.equal(JSON.stringify(state.missions),initial);
  state=restartBiraPractice(state,'nor');
  assert.equal(practiceStatus(state,'nor').index,0);
  assert.equal(JSON.stringify(state.missions),initial);
});
test('invalid reading and practice evidence truncates safely',()=>{
  const state=normalizeBiraLearning({...finish(),reading:{version:1,records:[{itemId:'reading-peru',correct:true}]},practice:{izan:[{itemId:'izan-self',attempts:1,firstCorrect:false,passed:true}]}});
  assert.equal(readingStatus(state).records.length,0);
  assert.equal(practiceStatus(state,'izan').records.length,0);
});
