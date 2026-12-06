import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_BIRA_MISSION, BIRA_GRAMMAR, BIRA_CURRICULUM } from '../data/biraCurriculum';
import { advanceBiraStep, emptyBiraLearning, missionStatus, missionSummary, normalizeBiraLearning, notebookCards, submitBiraAnswer, isQuestion, type EvidenceMode } from './biraLearning';
const m=FIRST_BIRA_MISSION;
test('curriculum retains internal metadata and first mission has grammar and all core activity modes',()=>{
  assert.equal(BIRA_CURRICULUM.length,5);
  assert.equal(BIRA_CURRICULUM[0].themes.length,10);
  assert.equal(m.world,'kostaldea');
  for(const step of m.steps)if(step.kind==='grammar')assert.ok(BIRA_GRAMMAR.some(card=>card.id===step.cardId));
  assert.equal(new Set(m.steps.map(s=>s.id)).size,m.steps.length);
  assert.ok(m.steps.some(s=>s.kind==='listen'));
  assert.ok(m.steps.some(s=>s.kind==='speak'));
});
test('cannot skip or mark a question complete without a valid answer',()=>{
  let state=emptyBiraLearning();
  state=advanceBiraStep(state,m.id,'transfer-other');
  assert.equal(missionStatus(state,m.id).index,0);
  state=advanceBiraStep(state,m.id,'arrival');
  state=advanceBiraStep(state,m.id,'izan');
  assert.equal(notebookCards(state).filter(c=>c.studied).length,1);
  state=advanceBiraStep(state,m.id,'hello');
  assert.equal(missionStatus(state,m.id).index,2);
  state=submitBiraAnswer(state,m.id,'hello','Kaixo!','recall');
  assert.equal(missionStatus(state,m.id).currentEvidence,undefined);
  state=submitBiraAnswer(state,m.id,'hello','Agur!','recognition');
  assert.equal(missionStatus(state,m.id).currentEvidence?.passed,false);
  state=advanceBiraStep(state,m.id,'hello');
  assert.equal(missionStatus(state,m.id).index,2);
  state=submitBiraAnswer(state,m.id,'hello','Kaixo!','recognition');
  assert.equal(missionStatus(state,m.id).currentEvidence?.firstCorrect,false);
  state=advanceBiraStep(state,m.id,'hello');
  assert.equal(missionStatus(state,m.id).index,3);
  assert.deepEqual(normalizeBiraLearning(JSON.parse(JSON.stringify(state))),state);
});
test('end to end mission persists; transcript alternative is not listening evidence; oral is practice only',()=>{
  let state=emptyBiraLearning();
  for(const step of m.steps){
    if(isQuestion(step)){
      const mode:EvidenceMode=step.kind==='write'?'recall':step.kind==='listen'?'reading':'recognition';
      state=submitBiraAnswer(state,m.id,step.id,step.correct,mode);
    }
    state=advanceBiraStep(state,m.id,step.id);
    state=normalizeBiraLearning(JSON.parse(JSON.stringify(state)));
  }
  assert.equal(missionStatus(state,m.id).complete,true);
  assert.equal(notebookCards(state).filter(c=>c.studied).length,2);
  assert.deepEqual(missionSummary(state,m.id),{correct:6,firstCorrect:6,questions:6,recall:3,listeningFirstAttempt:false,oralPractice:true});
});
test('malformed, stale and out-of-order state cannot count as completion',()=>{
  assert.equal(missionStatus({version:1,missions:{[m.id]:{version:0,records:[]}}},m.id).index,0);
  assert.equal(missionStatus({version:1,missions:{[m.id]:{version:m.version,records:[{stepId:'transfer-other',attempts:1,firstCorrect:true,passed:true,confirmed:true,mode:'recall'}]}}},m.id).index,0);
});

test('transcript fallback after an incorrect listening attempt is reading evidence, including after reload',()=>{
  let state=emptyBiraLearning();
  for(const step of m.steps){
    if(step.kind==='listen')break;
    if(isQuestion(step))state=submitBiraAnswer(state,m.id,step.id,step.correct,step.kind==='write'?'recall':'recognition');
    state=advanceBiraStep(state,m.id,step.id);
  }
  state=submitBiraAnswer(state,m.id,'listen','Ane','listening');
  state=normalizeBiraLearning(JSON.parse(JSON.stringify(state)));
  state=submitBiraAnswer(state,m.id,'listen','Unai','reading');
  const current=missionStatus(state,m.id).currentEvidence;
  assert.equal(current?.mode,'reading');
  assert.equal(current?.firstCorrect,false);
  assert.equal(current?.attempts,2);
  assert.equal(current?.passed,true);
  assert.equal(missionSummary(state,m.id).listeningFirstAttempt,false);
});
test('a first transcript attempt cannot be upgraded by later audio',()=>{
  let state=emptyBiraLearning();
  for(const step of m.steps){
    if(step.kind==='listen')break;
    if(isQuestion(step))state=submitBiraAnswer(state,m.id,step.id,step.correct,step.kind==='write'?'recall':'recognition');
    state=advanceBiraStep(state,m.id,step.id);
  }
  state=submitBiraAnswer(state,m.id,'listen','Ane','reading');
  state=submitBiraAnswer(state,m.id,'listen','Unai','listening');
  assert.equal(missionStatus(state,m.id).currentEvidence?.mode,'reading');
});
