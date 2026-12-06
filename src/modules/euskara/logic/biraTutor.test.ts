import assert from 'node:assert/strict';
import test from 'node:test';
import { addReviewDays, applyTutorAttempt, buildTutorPlan, DAILY_REVIEW_LIMIT, emptyTutor, migrateTutor, normalizeTutor, prerequisiteItems, tutorSkills, validDay } from './biraTutor';
import { resolveCatalogItem } from './catalogContexts';
import type { CatalogPracticeItem } from './hitzbiraCatalogTypes';
const D='2026-12-06';
function item(id:string):CatalogPracticeItem{const found=resolveCatalogItem(id);assert.ok(found,id);return found;}
const nor=item('aux:0|0|ni');

test('successful multiple choice is evidence of recognition but never advances a recall stage',()=>{
  let s=applyTutorAttempt(emptyTutor(),nor,true,'choice',D);
  assert.equal(s.entries[0].stage,0);
  assert.equal(s.entries[0].dueDay,D);
  assert.equal(s.entries[0].choiceCorrect,1);
  s=applyTutorAttempt(s,nor,true,'choice','2026-12-08');
  assert.equal(normalizeTutor(s).entries[0].dueDay,D);
  assert.equal(buildTutorPlan(s,'2026-12-08').dueCount,1);
});

test('retrieval intervals advance on distinct scheduled days, not repetitions or early recall',()=>{
  let s=applyTutorAttempt(emptyTutor(),nor,true,'recall',D);
  assert.equal(s.entries[0].dueDay,'2026-12-07');
  assert.equal(s.entries[0].stage,1);
  s=applyTutorAttempt(s,nor,true,'recall',D);
  assert.equal(s.entries[0].stage,1);
  s=applyTutorAttempt(s,nor,true,'recall','2026-12-07');
  assert.equal(s.entries[0].stage,2);
  assert.equal(s.entries[0].dueDay,'2026-12-10');
  s=applyTutorAttempt(s,nor,true,'recall','2026-12-08');
  assert.equal(s.entries[0].dueDay,'2026-12-10');
  for(const [day,next,stage] of [['2026-12-10','2026-12-17',3],['2026-12-17','2026-12-31',4],['2026-12-31','2027-01-30',5],['2027-01-30','2027-03-01',5]] as const){
    s=applyTutorAttempt(s,nor,true,'recall',day);
    assert.equal(s.entries[0].dueDay,next);
    assert.equal(s.entries[0].stage,stage);
  }
  assert.equal(s.entries[0].recallAttempts,8);
});

test('a mistake reopens the form without giving multiple stage credits on a day',()=>{
  let s=applyTutorAttempt(emptyTutor(),nor,true,'recall',D);
  s=applyTutorAttempt(s,nor,false,'choice',D);
  assert.equal(s.entries[0].stage,0);
  assert.equal(s.entries[0].dueDay,D);
  s=applyTutorAttempt(s,nor,true,'recall',D);
  assert.equal(s.entries[0].stage,0);
  assert.equal(s.entries[0].dueDay,'2026-12-07');
  assert.equal(s.entries[0].misses,1);
  assert.equal(buildTutorPlan(s,D).dueCount,0);
  assert.equal(buildTutorPlan(s,'2026-12-07').dueCount,1);
});

test('known prerequisites precede related due tasks, with no hard gate and a bounded unique block',()=>{
  const past=item('aux:0|1|ni');
  let s=applyTutorAttempt(emptyTutor(),past,false,'choice',D);
  assert.equal(prerequisiteItems(past)[0].id,nor.id);
  let p=buildTutorPlan(s,D);
  assert.equal(p.tasks[0].item.id,nor.id);
  assert.equal(p.tasks[0].reason,'prerequisite');
  assert.equal(p.tasks[1].item.id,past.id);
  assert.equal(p.tasks[1].reason,'due');
  assert.equal(p.dueCount,1);
  for(const id of ['aux:0|0|zu','aux:0|0|hura','aux:0|0|gu','aux:0|0|zuek','aux:0|0|haiek','decl:etxe:NON:sg'])s=applyTutorAttempt(s,item(id),false,'choice',D);
  p=buildTutorPlan(s,D);
  assert.equal(p.dueCount,7);
  assert.equal(p.tasks.length,DAILY_REVIEW_LIMIT);
  assert.equal(new Set(p.tasks.map(t=>t.item.id)).size,p.tasks.length);
});

test('competence signals need several distinct forms with recall on separate due days',()=>{
  const zu=item('aux:0|0|zu');
  let s=emptyTutor();
  for(const r of [nor,zu]){
    s=applyTutorAttempt(s,r,true,'recall',D);
    s=applyTutorAttempt(s,r,true,'recall','2026-12-07');
  }
  const skills=tutorSkills(s,'2026-12-07');
  assert.equal(skills.length,1);
  assert.equal(skills[0].retained,2);
  assert.equal(skills[0].status,'retention-evidence');
  assert.equal(tutorSkills(s,'2026-12-10')[0].status,'learning');
});

test('migration and invalid storage never invent recall credit; calendar arithmetic handles boundaries',()=>{
  const sourceCommit=emptyTutor().sourceCommit;
  const old={version:1,sourceCommit,entries:[{id:nor.id,misses:2,correctStreak:1,lastAt:0},{id:'unknown',misses:3}]};
  const s=migrateTutor(old,D);
  assert.equal(s.entries.length,1);
  assert.equal(s.entries[0].stage,0);
  assert.equal(s.entries[0].recallCorrect,0);
  assert.equal(s.entries[0].dueDay,D);
  assert.deepEqual(normalizeTutor({...s,sourceCommit:'wrong'}),emptyTutor());
  assert.equal(normalizeTutor({...s,entries:[{...s.entries[0],id:'unknown'}]}).entries.length,0);
  assert.equal(validDay('2026-02-30'),false);
  assert.equal(addReviewDays('2028-02-28',1),'2028-02-29');
  assert.equal(addReviewDays('2026-12-31',1),'2027-01-01');
  assert.equal(addReviewDays('2026-10-25',1),'2026-10-26');
});
