import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeAbacoProgress, normalizeMusikaProgress } from './studentAggregator';
import { normalizeEuskaraProgress } from '../modules/euskara/logic/progressStore';
import { emptyTutor, applyTutorAttempt } from '../modules/euskara/logic/biraTutor';
import { resolveCatalogItem } from '../modules/euskara/logic/catalogContexts';
import { biraExploreItem } from '../modules/euskara/logic/biraExploration';
import { applyKuObservation } from '../modules/abaco/math/kuTutor';
import { getKuQuestions } from '../modules/abaco/math/kuCompetencies';
import { applyDoinuSession } from '../modules/musika/logic/doinuTutor';
import { getDoinuSkill } from '../modules/musika/logic/doinuCompetencies';
import { blockEvidence, buildDirectorSession, describeBlock, normalizeDirectorSession, type DirectorContext, type DirectorPolicy } from './kimuDirector';
import { buildWeeklyPlan, defaultWeek, normalizeWeek, plannedStudyDay, recordWeeklySession, shiftDay, suggestedBudget, weekMonday, weeklyCoverage, type WeeklyRecord } from './kimuWeekly';
const D='2026-12-07';
function ctx(today=D):DirectorContext{return {today,math:normalizeAbacoProgress(null),music:normalizeMusikaProgress(null),basque:normalizeEuskaraProgress(null),tutor:emptyTutor()};}
const reading={gameId:'note-reading' as const,score:8,total:8,practicedConcepts:Array.from({length:8},()=>({conceptKey:'note:treble:C4'})),mistakes:[],doinuCapture:{level:1 as const}};
function record(day:string,partial:boolean):WeeklyRecord{
 return {day,blocks:[{subject:'matematicas',minutes:6,target:3,evidence:3},{subject:'musica',minutes:4,target:1,evidence:partial?0:1}]};
}
test('local Monday-based weeks and configured study days handle Sunday, month and year boundaries',()=>{
 assert.equal(weekMonday('2026-12-06'),'2026-11-30');
 assert.equal(weekMonday(D),D);
 assert.equal(weekMonday('2027-01-01'),'2026-12-28');
 assert.equal(shiftDay('2028-02-28',1),'2028-02-29');
 for(const days of [3,5,7] as const)assert.equal(Array.from({length:7},(_,i)=>plannedStudyDay(shiftDay(D,i),days)).filter(Boolean).length,days);
 const sunday=buildWeeklyPlan(defaultWeek(),ctx('2026-12-06'));
 assert.equal(sunday.today.optional,true);assert.equal(sunday.recommendedBudget,5);
 assert.equal(sunday.policy.allowNew,false);assert.equal(sunday.nextWeek[0].day,D);
 assert.equal(sunday.nextWeek[6].day,'2026-12-13');
});
test('calendar reads actual guardian dates, carries overdue items to today once, and previews next week without altering the tutors',()=>{
 const c=ctx();
 const item=resolveCatalogItem('aux:0|1|ni');assert.ok(item);
 c.tutor=applyTutorAttempt(c.tutor,item,false,'choice','2026-12-05');
 const second=resolveCatalogItem('aux:0|0|ni');assert.ok(second);
 c.tutor=applyTutorAttempt(c.tutor,second,true,'recall',D);
 const q=getKuQuestions('aritmetica-visual');
 for(const x of q.slice(0,2))c.math.kuTutor=applyKuObservation(c.math.kuTutor,{topicId:x.topicId,day:D,mode:'tutor',questionId:x.id,correct:true,assisted:false});
 c.music.doinuTutor=applyDoinuSession(c.music.doinuTutor,reading,D);
 const before=JSON.stringify(c);
 const p=buildWeeklyPlan(defaultWeek(),c);
 assert.equal(p.today.due.euskara,1);assert.equal(p.today.targets[0].id,item.id);
 assert.deepEqual(p.days[1].due,{matematicas:1,musica:1,euskara:1});
 assert.ok(p.days.slice(2).every(d=>Object.values(d.due).every(n=>n===0)));
 assert.equal(p.policy.allowNew,false);
 assert.equal(JSON.stringify(c),before);
 // The same calendar exposes a next-week due date on Sunday.
 const sunday=ctx('2026-12-06');
 sunday.music.doinuTutor=applyDoinuSession(undefined,reading,sunday.today);
 assert.equal(buildWeeklyPlan(defaultWeek(),sunday).nextWeek[0].due.musica,1);
});
test('weekly coverage is balanced using completed blocks, not XP or unverified days; forecast respects the budget',()=>{
 const c=ctx('2026-12-09');
 const state={...defaultWeek(),settings:{days:5 as const,budget:5 as const},records:[record(D,false),record('2026-12-08',false)]};
 const p=buildWeeklyPlan(state,c);
 assert.deepEqual(p.coverage,{matematicas:2,musica:2,euskara:0});
 assert.deepEqual(p.today.focus,['euskara']);
 const plan=buildDirectorSession(c,5,p.policy);
 assert.equal(plan.blocks[0].subject,'euskara');
 for(const d of [...p.days,...p.nextWeek])assert.ok(d.focus.length<=d.budget/5||d.day<c.today);
 assert.equal(p.completedBlocks,4);
 c.math.xp=999999;c.music.xp=999999;
 assert.equal(buildDirectorSession(c,5,p.policy).blocks[0].subject,'euskara');
});
test('weekly policy gives scheduled review priority even when a neglected subject has higher legacy score',()=>{
 const c=ctx();
 c.tutor=applyTutorAttempt(c.tutor,resolveCatalogItem('aux:0|0|ni')!,false,'choice',D);
 const p=buildWeeklyPlan(defaultWeek(),c);
 assert.equal(buildDirectorSession(c,5,p.policy).blocks[0].kind,'bira-review');
});
test('shorten only after repeated partly observed sessions, never from unobserved days or same-day attempts',()=>{
 const today='2026-12-10';
 const state={...defaultWeek(),records:[record(D,true),record('2026-12-08',true),{day:'2026-12-09',blocks:[{subject:'matematicas' as const,minutes:5,target:3,evidence:0}]}]};
 assert.deepEqual(suggestedBudget(state,today),{budget:10,shortened:true});
 assert.equal(buildWeeklyPlan(state,ctx(today)).policy.allowNew,false);
 assert.deepEqual(suggestedBudget({...state,records:[record(D,true),record(today,true)]},today),{budget:15,shortened:false});
 assert.deepEqual(suggestedBudget({...state,records:[record('2026-11-01',true),record('2026-11-02',true)]},today),{budget:15,shortened:false});
 assert.deepEqual(suggestedBudget({...state,settings:{days:5,budget:5}},today),{budget:5,shortened:false});
});
test('recorded weekly completion is derived from real same-day daily evidence and repeated observations do not double count',()=>{
 const c=ctx(),plan=buildDirectorSession(c);
 let state=recordWeeklySession(defaultWeek(),plan,c);
 assert.equal(state.records.length,1);assert.ok(state.records[0].blocks.every(b=>b.evidence===0));
 const music=plan.blocks.find(b=>b.subject==='musica')!;
 assert.equal(music.kind,'mission');c.music.completedDailyDates=[D];
 state=recordWeeklySession(state,plan,c);assert.equal(state.records[0].blocks.find(b=>b.subject==='musica')?.evidence,1);
 assert.deepEqual(recordWeeklySession(state,plan,c),state);
 const next=ctx('2026-12-08');
 assert.deepEqual(recordWeeklySession(state,plan,next),state);
 assert.equal(weeklyCoverage(state,next.today).musica,1);
 const invalid=normalizeWeek({...state,records:[...state.records,{day:'2026-12-11',blocks:state.records[0].blocks}]},D);
 assert.equal(invalid.records.length,1);
});
test('at most one explicit new tutor goal is selected and its exact route and zero baseline are valid',()=>{
 for(const subject of ['matematicas','musica','euskara'] as const){
  const c=ctx(),coverage={matematicas:10,musica:10,euskara:10};coverage[subject]=0;
  const policy:DirectorPolicy={coverage,allowNew:true,preferredSubjects:[subject]};
  const plan=buildDirectorSession(c,5,policy),b=plan.blocks[0];assert.equal(b.subject,subject);assert.equal(b.reason,'discover');
  assert.equal(blockEvidence(b,c),0);assert.deepEqual(normalizeDirectorSession(plan,c),plan);
  if(subject==='matematicas'){assert.equal(b.kind,'ku-review');assert.ok(describeBlock(b,c,'es').href.includes('view=tutor&topic='));}
  if(subject==='musica'){assert.equal(b.kind,'doinu-review');assert.ok(getDoinuSkill(b.key));assert.ok(describeBlock(b,c,'es').href.includes('section=tutor&skill='));}
  if(subject==='euskara'){
   assert.equal(b.kind,'bira-explore');const item=biraExploreItem(c.basque.selectedLevel,b.key);assert.ok(item);
   assert.ok(describeBlock(b,c,'es').href.includes('form='+encodeURIComponent(b.key)));
   c.tutor=applyTutorAttempt(c.tutor,item,false,'choice',D);assert.equal(blockEvidence(b,c),0);
   c.tutor=applyTutorAttempt(c.tutor,item,false,'recall',D);assert.equal(blockEvidence(b,c),1);
  }
  const all=buildDirectorSession(ctx(),15,policy);assert.equal(all.blocks.filter(x=>['ku-review','doinu-review','bira-explore'].includes(x.kind)).length,1);
 }
});
test('saved daily plan survives weekly settings changes; invalid or stale sessions do not fabricate new completion',()=>{
 const c=ctx();const state=defaultWeek();
 const p=buildDirectorSession(c,15,buildWeeklyPlan(state,c).policy);
 assert.equal(p.budget,15);
 const smaller={...state,settings:{days:3 as const,budget:5 as const}};
 assert.equal(buildWeeklyPlan(smaller,c).recommendedBudget,5);
 assert.deepEqual(normalizeDirectorSession(p,c),p);
 assert.equal(normalizeDirectorSession(p,ctx('2026-12-08')),null);
});
