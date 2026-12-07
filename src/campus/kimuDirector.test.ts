import { applyDoinuSession } from '../modules/musika/logic/doinuTutor';
import type { DoinuSessionInput } from '../modules/musika/logic/doinuCompetencies';
import assert from 'node:assert/strict';
import test from 'node:test';
import { getKuQuestions } from '../modules/abaco/math/kuCompetencies';
import { applyKuObservation } from '../modules/abaco/math/kuTutor';
import { TOPICS } from '../modules/abaco/math/curriculum';
import { normalizeAbacoProgress, normalizeMusikaProgress } from './studentAggregator';
import { normalizeEuskaraProgress } from '../modules/euskara/logic/progressStore';
import { emptyTutor, applyTutorAttempt } from '../modules/euskara/logic/biraTutor';
import { resolveCatalogItem } from '../modules/euskara/logic/catalogContexts';
import { blockEvidence, buildDirectorSession, describeBlock, normalizeDirectorSession, type DirectorContext } from './kimuDirector';

const D='2026-12-06';
const now=new Date(2026,11,6,12).getTime();
const topic=TOPICS.find(t=>t.trackId==='exploradores')!;
function ctx():DirectorContext{
  return {today:D,math:normalizeAbacoProgress(null),music:normalizeMusikaProgress(null),basque:normalizeEuskaraProgress(null),tutor:emptyTutor()};
}
function weakMath(c:DirectorContext){
  c.math.topics[topic.id]={attempted:6,solved:2,mastery:30,bestStreak:1};
  c.math.totalAttempted=6;c.math.totalSolved=2;c.math.lastActiveDate=D;
}
function weakMusic(c:DirectorContext){
  const key='ear:interval:P5';
  c.music.conceptStats[key]={conceptKey:key,labelKey:key,category:'ear',attempts:6,errors:4,lastPracticed:now};
  c.music.lastActiveDate=D;
}
function weakBira(c:DirectorContext){
  const item=resolveCatalogItem('aux:0|1|ni');assert.ok(item);
  c.tutor=applyTutorAttempt(c.tutor,item,false,'choice',D);
  return item;
}

test('fresh students receive exploration, not invented weaknesses, and budget limits cover different guardians',()=>{
  const c=ctx();
  for(const budget of [5,10,15] as const){
    const p=buildDirectorSession(c,budget);
    assert.equal(p.blocks.length,budget/5);
    assert.equal(new Set(p.blocks.map(b=>b.subject)).size,p.blocks.length);
    assert.equal(p.blocks.reduce((n,b)=>n+b.minutes,0),budget);
    assert.ok(p.blocks.every(b=>b.reason==='discover'));
    assert.ok(p.blocks.every(b=>blockEvidence(b,c)===0));
    assert.deepEqual(normalizeDirectorSession(p,c),p);
  }
  const p=buildDirectorSession(c);
  const math=p.blocks.find(b=>b.subject==='matematicas')!;
  assert.equal(math.kind,'math-topic');
  assert.equal(math.key,topic.id);
  assert.ok(describeBlock(math,c,'es').detail.includes('Aún no hay respuestas'));
});

test('each guardian exposes its real next learning need and Kimu gives a due review priority when equally recent',()=>{
  const c=ctx();weakMath(c);weakMusic(c);weakBira(c);
  const p=buildDirectorSession(c);
  assert.equal(p.blocks[0].subject,'euskara');
  assert.equal(p.blocks[0].reason,'scheduled');
  const math=p.blocks.find(b=>b.subject==='matematicas')!;
  assert.equal(math.kind,'math-topic');assert.equal(math.key,topic.id);
  const music=p.blocks.find(b=>b.subject==='musica')!;
  assert.equal(music.kind,'music-concept');assert.equal(music.key,'ear:interval:P5');
  for(const lang of ['es','eu','en'] as const){
    assert.ok(describeBlock(math,c,lang).href.includes('topic='+topic.id));
    assert.ok(describeBlock(music,c,lang).href.includes('game=ear-training'));
    assert.equal(describeBlock(p.blocks[0],c,lang).href,'#/euskara?view=tailerra&review=1');
  }
});

test('math requires new answers in the assigned topic today and does not infer completion from XP',()=>{
  const c=ctx();weakMath(c);
  const b=buildDirectorSession(c).blocks.find(b=>b.subject==='matematicas')!;
  c.math.xp+=10000;assert.equal(blockEvidence(b,c),0);
  c.math.topics[topic.id].attempted+=b.target;
  assert.equal(blockEvidence(b,c),b.target);
  c.math.lastActiveDate='2026-12-05';assert.equal(blockEvidence(b,c),0);
});

test('Doinu counts a new related game attempt with questions, not a click, stale attempt or unrelated game',()=>{
  const c=ctx();weakMusic(c);
  const attempt={id:'before',gameId:'ear-training' as const,timestamp:now,score:2,total:5,xpEarned:0,stars:0 as const,mistakes:[]};
  c.music.attempts=[attempt];
  const b=buildDirectorSession(c).blocks.find(b=>b.subject==='musica')!;
  assert.equal(blockEvidence(b,c),0);
  c.music.attempts.push({...attempt,id:'wrong-game',gameId:'note-reading'}, {...attempt,id:'old',timestamp:now-86400000},{...attempt,id:'empty',total:0});
  assert.equal(blockEvidence(b,c),0);
  c.music.attempts.push({...attempt,id:'new-legacy',score:0},{...attempt,id:'wrong-mode',practicedConceptKeys:['ear:chord:major']});
  assert.equal(blockEvidence(b,c),0);
  c.music.attempts.push({...attempt,id:'new',score:0,practicedConceptKeys:['ear:interval:P5']});
  assert.equal(blockEvidence(b,c),1); // matching practice, not certified learning
});

test('Bira requires new written attempts on the originally due forms, not multiple choice',()=>{
  const c=ctx();const item=weakBira(c);
  const b=buildDirectorSession(c).blocks.find(b=>b.subject==='euskara')!;
  c.tutor=applyTutorAttempt(c.tutor,item,true,'choice',D);
  assert.equal(blockEvidence(b,c),0);
  c.tutor=applyTutorAttempt(c.tutor,item,false,'recall',D);
  assert.equal(blockEvidence(b,c),1); // an attempted recall is practice, not retention
  assert.ok(normalizeDirectorSession(buildDirectorSession(c),c));
});

test('saved path remains stable on progress changes; stale dates, invalid targets, duplicate subjects and reset counters are rejected',()=>{
  const c=ctx();weakMath(c);weakMusic(c);weakBira(c);
  const p=buildDirectorSession(c);
  c.math.topics[topic.id].attempted+=4;
  assert.deepEqual(normalizeDirectorSession(JSON.parse(JSON.stringify(p)),c),p);
  assert.equal(normalizeDirectorSession({...p,day:'2026-12-05'},c),null);
  assert.equal(normalizeDirectorSession({...p,blocks:[p.blocks[0],p.blocks[0]]},c),null);
  const math=p.blocks.find(b=>b.subject==='matematicas')!;
  assert.equal(normalizeDirectorSession({...p,blocks:[{...math,key:'https://invalid.example'}]},c),null);
  c.math.topics[topic.id].attempted=0;
  assert.equal(normalizeDirectorSession(p,c),null);
});

test('a short plan rotates ties by date and considers neglected subjects without using XP',()=>{
  const c=ctx();const days=['2026-12-06','2026-12-07','2026-12-08'];
  const subjects=new Set(days.map(day=>buildDirectorSession({...c,today:day},5).blocks[0].subject));
  assert.equal(subjects.size,3);
  weakBira(c);c.math.lastActiveDate='2026-11-15';c.music.lastActiveDate=D;
  const p=buildDirectorSession(c,5);
  assert.equal(p.blocks[0].subject,'euskara'); // a due review takes precedence over coverage
  c.math.xp=9999999;c.music.xp=500000;
  assert.equal(buildDirectorSession(c,5).blocks[0].subject,'euskara');
});

test('finished daily missions do not create compulsory extra work; a mission needs today’s recorded completion',()=>{
  const c=ctx();
  const b=buildDirectorSession(c).blocks.find(b=>b.subject==='musica')!;
  assert.equal(b.kind,'mission');assert.equal(blockEvidence(b,c),0);
  c.music.completedDailyDates=[D];assert.equal(blockEvidence(b,c),1);
  c.math.completedDailyDates=[D];c.basque.completedDailyDates=[D];
  assert.deepEqual(buildDirectorSession(c).blocks,[]);
});

test('Kimu schedules Ku reviews, completes them from new written tutor attempts and avoids early repetition',()=>{
  const c=ctx();weakMath(c);
  const items=getKuQuestions(topic.id);assert.ok(items.length>=4);
  c.math.kuTutor=applyKuObservation(c.math.kuTutor,{topicId:topic.id,day:D,mode:'choice',correct:false,assisted:false});
  const p=buildDirectorSession(c);
  const b=p.blocks.find(b=>b.subject==='matematicas')!;
  assert.equal(b.kind,'ku-review');assert.equal(b.reason,'scheduled');assert.equal(b.target,3);
  assert.equal(describeBlock(b,c,'es').href,'#/matematicas?view=tutor&topic='+topic.id);
  c.math.topics[topic.id].attempted+=10;
  assert.equal(blockEvidence(b,c),0);
  for(const item of items.slice(0,3))c.math.kuTutor=applyKuObservation(c.math.kuTutor,{topicId:topic.id,day:D,mode:'tutor',questionId:item.id,correct:true,assisted:false});
  assert.equal(blockEvidence(b,c),3);
  assert.deepEqual(normalizeDirectorSession(p,c),p);
  assert.equal(buildDirectorSession(c).blocks.find(b=>b.subject==='matematicas')?.kind,'mission');
  const tomorrow={...c,today:'2026-12-07'};
  assert.equal(blockEvidence(b,tomorrow),0);
  assert.equal(buildDirectorSession(tomorrow).blocks.find(b=>b.subject==='matematicas')?.kind,'ku-review');
});

test('Kimu launches the actual Doinu scope and counts a new matching completed block, not a game visit or other mode',()=>{
 const c=ctx();weakMusic(c);
 const bad:DoinuSessionInput={gameId:'ear-training',total:6,score:2,practicedConcepts:Array.from({length:6},()=>({conceptKey:'ear:interval:P5'})),mistakes:Array.from({length:4},()=>({conceptKey:'ear:interval:P5'})),doinuCapture:{audioQuestions:6}};
 c.music.doinuTutor=applyDoinuSession(c.music.doinuTutor,bad,D);
 const plan=buildDirectorSession(c),b=plan.blocks.find(b=>b.subject==='musica')!;
 assert.equal(b.kind,'doinu-review');assert.equal(b.reason,'scheduled');assert.equal(b.key,'ear:interval');
 assert.equal(describeBlock(b,c,'es').href,'#/musica?section=tutor&skill=ear%3Ainterval');
 assert.equal(blockEvidence(b,c),0);
 const other={...bad,practicedConcepts:Array.from({length:6},()=>({conceptKey:'ear:chord:major'})),mistakes:Array.from({length:4},()=>({conceptKey:'ear:chord:major'}))};
 c.music.doinuTutor=applyDoinuSession(c.music.doinuTutor,other,D);
 assert.equal(blockEvidence(b,c),0);
 c.music.doinuTutor=applyDoinuSession(c.music.doinuTutor,{...bad,score:6,mistakes:[],doinuCapture:{audioQuestions:5}},D);
 assert.equal(blockEvidence(b,c),0);
 c.music.doinuTutor=applyDoinuSession(c.music.doinuTutor,{...bad,score:6,mistakes:[]},D);
 assert.equal(blockEvidence(b,c),1);
 assert.deepEqual(normalizeDirectorSession(plan,c),plan);
 const noOverlap=buildDirectorSession(c);
 assert.notEqual(noOverlap.blocks.find(b=>b.subject==='musica')?.key,'ear:interval:P5');
 const tomorrow={...c,today:'2026-12-07'};
 assert.equal(blockEvidence(b,tomorrow),0);
});
