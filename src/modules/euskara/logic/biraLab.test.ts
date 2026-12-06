import { LAB_GROUPS,LAB_TOPICS as catalogTopics,labGroupFor,matchesLabSearch } from '../data/biraLab';
import test from 'node:test';
import assert from 'node:assert/strict';
import { BIRA_GRAMMAR } from '../data/biraCurriculum';
import { BIRA_LAB, LAB_MECHANICS, getLabExercise, type LabExercise } from '../data/biraLab';
import { evaluateLabExercise, submitLab, normalizeLab, markLabHelp, labSummary, type LabAnswer } from './biraLab';
import { emptyBiraLearning, normalizeBiraLearning } from './biraLearning';
import { biraRecommendations } from './biraEnrichment';

function solution(exercise:LabExercise):LabAnswer{
  switch(exercise.format){
    case 'order':return exercise.solutions[0];
    case 'fill':return Object.fromEntries(exercise.fields.map(f=>[f.id,f.accepted[0]]));
    case 'select':return Object.fromEntries(exercise.rows.map(r=>[r.id,r.expected]));
    case 'write':return exercise.accepted[0];
    case 'choice':return exercise.correct;
  }
}
test('all ten mechanics have unique exercises, valid model solutions and existing grammar links',()=>{
  assert.equal(new Set(BIRA_LAB.map(e=>e.id)).size,BIRA_LAB.length);
  assert.deepEqual(new Set(BIRA_LAB.map(e=>e.mechanic)),new Set(LAB_MECHANICS.map(m=>m.id)));
  for(const exercise of BIRA_LAB){
    assert.equal(evaluateLabExercise(exercise,solution(exercise))?.correct,true,exercise.id);
    assert.equal(evaluateLabExercise(exercise,null),null);
    if(exercise.cardId)assert.ok(BIRA_GRAMMAR.some(card=>card.id===exercise.cardId));
    assert.ok(exercise.prompt.every(Boolean)&&exercise.hint.every(Boolean)&&exercise.feedback.every(Boolean));
  }
});
test('ordering and matching reject missing, duplicate, extra and foreign IDs',()=>{
  const order=getLabExercise('lab-order-intro')!;
  assert.equal(evaluateLabExercise(order,['p','p','v']),null);
  assert.equal(evaluateLabExercise(order,['p','n']),null);
  assert.equal(evaluateLabExercise(order,['n','p','v'])?.correct,false);
  const match=getLabExercise('lab-match-izan')!;
  assert.equal(evaluateLabExercise(match,{ni:'naiz',zu:'naiz',bera:'da'}),null);
  assert.equal(evaluateLabExercise(match,{ni:'naiz',zu:'zara',bera:'da',extra:'da'}),null);
  assert.equal(evaluateLabExercise(match,{ni:'zara',zu:'naiz',bera:'da'})?.correct,false);
});
test('cloze reports each field separately, and accepts controlled writing variants',()=>{
  const fill=getLabExercise('lab-cloze-izan')!;
  assert.deepEqual(evaluateLabExercise(fill,{self:' NAIZ ',you:'da',other:'da'})?.parts,[{id:'self',correct:true},{id:'you',correct:false},{id:'other',correct:true}]);
  assert.equal(evaluateLabExercise(fill,{self:'naiz',you:'',other:'da'}),null);
  const guided=getLabExercise('lab-guided-intro')!;
  assert.equal(evaluateLabExercise(guided,{'intro-self':'Ni Irati naiz!','intro-other':'Mikel da'})?.correct,true);
  assert.equal(evaluateLabExercise(getLabExercise('lab-transform-izan')!,' June   da. ')?.correct,true);
});
test('help and first attempt survive retries and reload; raw answers never persist',()=>{
  const id='lab-correct-izan';
  let state=markLabHelp(undefined,id);
  assert.equal(state.items[id].helpBeforeFirst,true);
  state=submitLab(state,id,'Zu Jon naiz.').state;
  state=submitLab(state,id,'Zu Jon zara.').state;
  state=normalizeLab(JSON.parse(JSON.stringify(state)))!;
  assert.deepEqual(state.items[id],{version:1,attempts:2,firstCorrect:false,lastCorrect:true,solved:true,consulted:true,helpBeforeFirst:true});
  assert.equal(JSON.stringify(state).includes('Zu Jon'),false);
  state=submitLab(state,id,'Zu Jon da.').state;
  assert.equal(state.items[id].firstCorrect,false);
  assert.equal(state.items[id].solved,true);
  assert.equal(state.items[id].lastCorrect,false);
  assert.deepEqual(submitLab(state,id,{}).state,state);
});
test('all completed items count independently of main mission; malformed/stale records do not count',()=>{
  let lab=normalizeLab({version:1,items:{'lab-correct-izan':{version:0,attempts:1,firstCorrect:true,lastCorrect:true,solved:true,consulted:false,helpBeforeFirst:false}}});
  assert.equal(labSummary(lab).solved,0);
  for(const exercise of BIRA_LAB)lab=submitLab(lab,exercise.id,solution(exercise)).state;
  assert.equal(labSummary(lab).solved,BIRA_LAB.length);
  const learning=normalizeBiraLearning({...emptyBiraLearning(),lab});
  assert.equal(Object.keys(learning.missions).length,0);
  assert.equal(labSummary(learning.lab).attempted,BIRA_LAB.length);
});
test('laboratory errors lead to linked topic recommendations, not fictional grammar errors from reading',()=>{
  let lab=submitLab(undefined,'lab-transform-question','Nor zara?').state;
  lab=submitLab(lab,'lab-reading-name','maddi').state;
  const learning=normalizeBiraLearning({...emptyBiraLearning(),lab});
  const recs=biraRecommendations(learning);
  assert.equal(recs[0].topic.id,'nor');
  assert.equal(recs[0].labErrors,1);
  assert.equal(labSummary(learning.lab,'irakurmena').needsReview,1);
  assert.equal(recs.length,1);
});


test('catalog groups cover each topic exactly once and search ignores accents',()=>{
 const ids=LAB_GROUPS.flatMap(g=>g.topics);
 assert.equal(ids.length,catalogTopics.length);assert.equal(new Set(ids).size,catalogTopics.length);
 for(const t of catalogTopics)assert.ok(labGroupFor(t.id));
 const item=BIRA_LAB.find(exercise=>exercise.id==='summit-past-discover')!;
 assert.equal(matchesLabSearch(item,'  VIAJE DE AYER '),true);
 assert.equal(matchesLabSearch(item,'pasado'),true);
 assert.equal(matchesLabSearch(item,'zzzz'),false);
});
