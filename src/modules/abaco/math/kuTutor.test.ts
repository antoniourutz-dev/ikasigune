import assert from 'node:assert/strict';
import test from 'node:test';
import { TOPICS } from './curriculum';
import { KU_DIAGNOSTIC_TOPICS, KU_MAP, KU_PREREQUISITES, getKuQuestions, checkKuQuestion, parseKuAnswer } from './kuCompetencies';
import { emptyKu, applyKuObservation, normalizeKu, kuDueTopics, kuPrerequisite, kuTopicStatus, kuAddDays, nextKuQuestion } from './kuTutor';
import { createInitialProgress, migrateAbacoProgress } from './progressStore';
import type { TopicId } from './curriculum';

const D='2026-12-06',topic='jerarquia-operaciones' as const;
const bank=getKuQuestions(topic);
const attempt=(state:unknown,index:number,day=D,correct=true,assisted=false)=>applyKuObservation(state,{topicId:topic,day,mode:'tutor',questionId:bank[index].id,correct,assisted});
test('Ku maps every actual curriculum topic and prerequisites have valid IDs with no cycles',()=>{
  assert.equal(KU_MAP.length,TOPICS.length);
  assert.equal(new Set(KU_MAP.map(r=>r.topic.id)).size,TOPICS.length);
  const known=new Set(TOPICS.map(t=>t.id));
  const check=(id:TopicId,seen:Set<TopicId>)=>{
    assert.ok(known.has(id));assert.ok(!seen.has(id),'cyclic prerequisite '+id);
    const path=new Set([...seen,id]);for(const p of KU_PREREQUISITES[id]??[])check(p,path);
  };
  for(const t of TOPICS)check(t.id,new Set());
  assert.equal(KU_DIAGNOSTIC_TOPICS.length,21);
});
test('every diagnostic variant has a unique ID, valid displayed solution, and no correct distractor pattern',()=>{
  for(const id of KU_DIAGNOSTIC_TOPICS){
    const qs=getKuQuestions(id);
    assert.ok(qs.length>24,id+' enough variants');
    assert.equal(new Set(qs.map(q=>q.id)).size,qs.length);
    for(const q of qs){
      assert.deepEqual(checkKuQuestion(q,q.display),{correct:true,pattern:null},q.prompt);
      assert.equal(q.topicId,id);
      for(const p of q.patterns)assert.equal(checkKuQuestion(q,String(p.value))?.correct,false,q.prompt);
    }
  }
  assert.equal(parseKuAnswer('3/0'),null);
  assert.equal(parseKuAnswer('1/'),null);
  assert.equal(parseKuAnswer('0x10'),null);
  assert.equal(parseKuAnswer('2,5'),2.5);
  assert.equal(parseKuAnswer(' 6 / 8 '),0.75);
});
test('targeted examples distinguish plausible patterns from unclassified mistakes',()=>{
  const area=getKuQuestions('geometria-poligonos')[0];
  assert.equal(area.answer,12);
  assert.deepEqual(checkKuQuestion(area,'14'),{correct:false,pattern:'area-perimeter'});
  const order=bank[0];assert.equal(order.answer,8);
  assert.deepEqual(checkKuQuestion(order,'10'),{correct:false,pattern:'precedence'});
  assert.deepEqual(checkKuQuestion(order,'99'),{correct:false,pattern:null});
  const price=getKuQuestions('razones-porcentajes')[0];
  assert.equal(price.answer,18);
  assert.deepEqual(checkKuQuestion(price,'2'),{correct:false,pattern:'percent-amount'});
  const fraction=getKuQuestions('fracciones-operaciones')[0];
  assert.deepEqual(checkKuQuestion(fraction,'2/15'),{correct:true,pattern:null});
});
test('only two distinct unassisted written tutor questions on a due date advance a stage',()=>{
  let s=applyKuObservation(emptyKu(),{topicId:topic,day:D,mode:'choice',correct:true,assisted:false});
  assert.equal(s.entries[0].stage,0);
  s=attempt(s,0,D,true,true);assert.equal(s.entries[0].stage,0);
  s=attempt(s,1);s=attempt(s,1);assert.equal(s.entries[0].stage,0);
  s=attempt(s,2);assert.equal(s.entries[0].stage,1);assert.equal(s.entries[0].dueDay,'2026-12-07');
  s=attempt(s,3);s=attempt(s,4);assert.equal(s.entries[0].stage,1);
  s=attempt(s,5,'2026-12-07');s=attempt(s,6,'2026-12-07');
  assert.equal(s.entries[0].stage,2);assert.equal(s.entries[0].dueDay,'2026-12-10');
  assert.equal(kuTopicStatus(s.entries[0],'2026-12-08'),'retention');
  assert.equal(kuTopicStatus(s.entries[0],'2026-12-10'),'due');
  s=attempt(s,7,'2026-12-08',false);
  assert.equal(s.entries[0].stage,0);assert.equal(s.entries[0].dueDay,'2026-12-08');
});
test('patterns require distinct controlled exercises and no hints; ordinary responses do not fabricate diagnosis',()=>{
  let s=emptyKu();
  const o={topicId:topic,day:D,mode:'tutor' as const,correct:false,assisted:false,pattern:'precedence' as const,questionId:bank[0].id};
  s=applyKuObservation(s,o);s=applyKuObservation(s,o);
  assert.equal(s.entries[0].patterns.precedence?.length,1);
  s=applyKuObservation(s,{...o,questionId:bank[1].id,assisted:true});
  assert.equal(s.entries[0].patterns.precedence?.length,1);
  s=applyKuObservation(s,{...o,questionId:bank[2].id});
  assert.equal(s.entries[0].patterns.precedence?.length,2);
  s=applyKuObservation(s,{...o,mode:'written',questionId:bank[3].id});
  assert.equal(s.entries[0].patterns.precedence?.length,2);
  assert.notEqual(nextKuQuestion(topic,s,[],()=>0)?.id,bank[0].id);
});
test('legacy history remains official evidence only; Ku data round-trips and does not change official progress',()=>{
  const p=migrateAbacoProgress({totalAttempted:10,totalSolved:8,xp:200});
  assert.deepEqual(normalizeKu(p.kuTutor),emptyKu());
  const s=attempt(emptyKu(),0,D,false);
  const restored=migrateAbacoProgress({...p,kuTutor:s});
  assert.deepEqual(restored.kuTutor,s);
  assert.equal(restored.xp,200);
  assert.equal(restored.totalAttempted,10);
  restored.selectedTrack='constructores';
  assert.equal(kuDueTopics(restored,D)[0].topicId,topic);
  assert.equal(kuPrerequisite(topic,restored,D),'enteros-recta');
  restored.selectedTrack='exploradores';
  assert.equal(kuDueTopics(restored,D).length,0);
  assert.deepEqual(normalizeKu({version:2,entries:s.entries}),emptyKu());
  assert.deepEqual(createInitialProgress().kuTutor,emptyKu());
  assert.equal(kuAddDays('2028-02-28',1),'2028-02-29');
});
