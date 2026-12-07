import test from 'node:test';
import assert from 'node:assert/strict';
import { KU_GOALS, mathLearningGoal, musicLearningGoal, biraLearningGoal, biraHintSteps } from './learningGoals';
import { KU_DIAGNOSTIC_TOPICS, getKuQuestions, checkKuQuestion, type KuQuestion } from '../modules/abaco/math/kuCompetencies';
import { TOPICS } from '../modules/abaco/math/curriculum';
import { computeNextAdaptiveDifficulty, nextAdaptiveStreak } from '../modules/abaco/math/adaptiveEngine';
import { DOINU_SKILLS, DOINU_BLOCK_QUESTIONS, getDoinuSkill } from '../modules/musika/logic/doinuCompetencies';
import { applyDoinuSession, doinuNextSkill, doinuDueSkills } from '../modules/musika/logic/doinuTutor';
import { applyKuObservation, kuDueTopics } from '../modules/abaco/math/kuTutor';
import { normalizeAbacoProgress, normalizeMusikaProgress } from './studentAggregator';
import { normalizeEuskaraProgress } from '../modules/euskara/logic/progressStore';
import { resolveCatalogItem } from '../modules/euskara/logic/catalogContexts';
import { applyTutorAttempt, emptyTutor, normalizeTutor, buildTutorPlan, tutorSkills } from '../modules/euskara/logic/biraTutor';
import { buildLearningProfile } from './learningProfile';
import { buildDirectorSession, blockEvidence, describeBlock, type DirectorContext } from './kimuDirector';
import { weeklyDueItems } from './kimuWeekly';
import { applyActivityResult, createInitialProgress } from '../modules/musika/store/progressLogic';
const D='2026-12-06',E='2026-12-07';
const reading={gameId:'note-reading' as const,score:8,total:8,practicedConcepts:Array.from({length:8},()=>({conceptKey:'note:treble:C4'})),mistakes:[],doinuCapture:{level:1 as const}};
const ctx=(today=D):DirectorContext=>({today,math:normalizeAbacoProgress(null),music:normalizeMusikaProgress(null),basque:normalizeEuskaraProgress(null),tutor:emptyTutor()});
test('all supported Ku banks have specific goals and all 44 Doinu scopes expose their actual criteria',()=>{
 assert.deepEqual(Object.keys(KU_GOALS).sort(),[...KU_DIAGNOSTIC_TOPICS].sort());
 for(const id of KU_DIAGNOSTIC_TOPICS){const goal=mathLearningGoal(id,true);assert.ok(goal.objective.length>20);assert.match(goal.criterion,/Dos ejercicios distintos/);}
 for(const topic of TOPICS)assert.ok(mathLearningGoal(topic.id).criterion.length>20);
 for(const skill of DOINU_SKILLS)for(const lang of ['es','eu','en'] as const){
  const goal=musicLearningGoal(skill,lang);assert.equal(goal.objective,skill.title[lang]);assert.doesNotMatch(goal.criterion,/undefined/);
  const n=DOINU_BLOCK_QUESTIONS[skill.config.gameId];if(n)assert.ok(goal.criterion.includes(String(Math.ceil(.8*n))));
  else assert.match(goal.criterion,/80 BPM/);
 }
 assert.match(musicLearningGoal(getDoinuSkill('read:treble:1')!,'es').criterion,/7 de 8/);
 assert.match(musicLearningGoal(getDoinuSkill('ear:interval')!,'es').criterion,/5 de 6.*Reproducción/);
});
test('two aided correct exercises lower support demand without relabeling the final answers as wrong',()=>{
 let streak=nextAdaptiveStreak(0,0,true,true);
 assert.deepEqual(streak,{clean:0,support:1});
 streak=nextAdaptiveStreak(streak.clean,streak.support,true,true);
 assert.equal(computeNextAdaptiveDifficulty('intermedio',streak.clean,streak.support).next,'inicial');
 streak=nextAdaptiveStreak(streak.clean,streak.support,true,false);
 assert.deepEqual(streak,{clean:1,support:0});
 streak=nextAdaptiveStreak(streak.clean,streak.support,true,false);
 assert.equal(computeNextAdaptiveDifficulty('inicial',streak.clean,streak.support).next,'intermedio');
});
test('ambiguous wrong answers are not attributed to one conceptual pattern',()=>{
 const original=getKuQuestions('tablas-multiplicar')[0];
 const q:KuQuestion={...original,patterns:[{id:'sign',value:-1},{id:'precedence',value:-1}]};
 assert.deepEqual(checkKuQuestion(q,'-1'),{correct:false,pattern:null});
 assert.deepEqual(checkKuQuestion(q,q.display),{correct:true,pattern:null});
});
test('Bira hints register guided practice without credit, independent recall attempts or completion of assigned Kimu recovery',()=>{
 const c=ctx(),item=resolveCatalogItem('aux:0|0|ni')!;
 c.tutor=applyTutorAttempt(c.tutor,item,false,'choice',D);
 const block=buildDirectorSession(c,5).blocks[0];assert.equal(block.kind,'bira-review');
 c.tutor=applyTutorAttempt(c.tutor,item,true,'guided',D);
 let row=c.tutor.entries[0];assert.equal(row.stage,0);assert.equal(row.recallAttempts,0);assert.equal(row.dueDay,D);
 assert.equal(blockEvidence(block,c),0);assert.equal(row.lastCreditDay,null);
 assert.deepEqual(row.trace?.days[0].modes.find(m=>m[0]==='guided'),['guided',1,1]);
 assert.deepEqual(normalizeTutor(c.tutor),c.tutor);
 const profile=buildLearningProfile(c,'es').subjects[2];assert.equal(profile.retained,0);assert.equal(profile.modalities.find(m=>m.mode==='guided')?.successful,1);
 c.tutor=applyTutorAttempt(c.tutor,item,true,'recall',D);row=c.tutor.entries[0];assert.equal(row.stage,1);assert.equal(blockEvidence(block,c),1);
 c.tutor=applyTutorAttempt(c.tutor,item,true,'guided',E);row=c.tutor.entries[0];assert.equal(row.stage,1);assert.equal(row.dueDay,E);assert.equal(row.recallAttempts,1);
 c.tutor=applyTutorAttempt(c.tutor,item,true,'recall',E);assert.equal(c.tutor.entries[0].stage,2);
 assert.equal(tutorSkills(c.tutor,'2026-12-10')[0].retained,0);
 for(const lang of ['es','eu','en'] as const){assert.equal(biraHintSteps(item,lang).length,2);assert.ok(biraLearningGoal(item,'write',lang).criterion);assert.notEqual(biraLearningGoal(item,'build',lang).criterion,biraLearningGoal(item,'write',lang).criterion);}
});
test('Doinu suggests a related unobserved skill only after current retention and retained prerequisites',()=>{
 const c=ctx();c.music.doinuTutor=applyDoinuSession(undefined,reading,D);
 assert.equal(doinuNextSkill('read:treble:1',c.music,D),undefined);
 c.music.doinuTutor=applyDoinuSession(c.music.doinuTutor,reading,E);
 assert.equal(doinuNextSkill('read:treble:1',c.music,E)?.id,'read:treble:2');
 assert.equal(doinuNextSkill('read:treble:1',c.music,'2026-12-10'),undefined);
});
test('future-dated records do not populate the current calendar or due queues',()=>{
 const c=ctx(),q=getKuQuestions('aritmetica-visual')[0],item=resolveCatalogItem('aux:0|0|ni')!;
 c.math.kuTutor=applyKuObservation(undefined,{topicId:q.topicId,day:E,mode:'tutor',questionId:q.id,correct:false,assisted:false});
 c.music.doinuTutor=applyDoinuSession(undefined,reading,E);
 c.tutor=applyTutorAttempt(c.tutor,item,false,'recall',E);
 assert.equal(kuDueTopics(c.math,D).length,0);assert.equal(doinuDueSkills(c.music,D).length,0);
 assert.equal(buildTutorPlan(c.tutor,D).trackedCount,0);assert.deepEqual(weeklyDueItems(c),[]);
 assert.ok(buildDirectorSession(c).blocks.every(b=>b.reason!=='scheduled'));
});
test('new music rounds retain encountered concepts and Kimu only accepts a related scope, not XP',()=>{
 const c=ctx();
 const key='ear:interval:P5';
 c.music.conceptStats[key]={conceptKey:key,labelKey:key,category:'ear',attempts:6,errors:4,lastPracticed:new Date(D+'T12:00:00Z').getTime()};
 const b=buildDirectorSession(c).blocks.find(b=>b.kind==='music-concept')!;assert.ok(b);
 const a=applyActivityResult(createInitialProgress(),{gameId:'ear-training',category:'ear',score:6,total:6,practicedConcepts:Array.from({length:6},()=>({conceptKey:'ear:chord:major',labelKey:'chord'})),todayStr:D});
 assert.deepEqual(a.attempt.practicedConceptKeys,['ear:chord:major']);
 c.music.attempts=[{...a.attempt,timestamp:new Date(D+'T12:00:00Z').getTime()}];assert.equal(blockEvidence(b,c),0);
 c.music.attempts.push({...c.music.attempts[0],id:'related',practicedConceptKeys:['ear:interval:P5']});
 assert.equal(blockEvidence(b,c),1);assert.ok(describeBlock(b,c,'es').goal.objective);
});
