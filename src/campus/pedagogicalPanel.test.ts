import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPedagogicalPanel, classroomPriorities, competencyGroups, readPedagogicalContext, subjectCoverage, subjectPriority } from './pedagogicalPanel';
import { buildTeacherStudentReportFromStorage, buildPedagogicalCsv } from './teacherAnalytics';
import { createScopedStorage } from './localProfiles';
import { normalizeAbacoProgress } from './studentAggregator';
import { applyTutorAttempt, BIRA_TUTOR_KEY, emptyTutor } from '../modules/euskara/logic/biraTutor';
import { resolveCatalogItem } from '../modules/euskara/logic/catalogContexts';
import { applyKuObservation } from '../modules/abaco/math/kuTutor';
import { getKuQuestions } from '../modules/abaco/math/kuCompetencies';
import { advanceBiraStep, submitBiraAnswer, submitBiraReview, markBiraTranscript, markBiraHelp, emptyBiraLearning, isQuestion } from '../modules/euskara/logic/biraLearning';
import { FIRST_BIRA_MISSION } from '../modules/euskara/data/biraCurriculum';
const D='2026-12-06',E='2026-12-07';
const blank={getItem:()=>null};
test('empty profiles and reward counters do not become low performance or priority evidence',()=>{
 const ctx=readPedagogicalContext(blank,D);ctx.math.xp=500;ctx.music.xp=900;ctx.basque.totalAttempted=100;
 const p=buildPedagogicalPanel(ctx,'es');assert.equal(p.profile.recordedDays,0);assert.equal(p.missions.length,0);
 for(const s of p.profile.subjects){assert.equal(s.objectives.length,0);assert.equal(subjectPriority(s),null);assert.deepEqual(competencyGroups(s,'es'),[]);}
});
test('competency grouping and due priority preserve distinct topics and historical checks',()=>{
 const ctx=readPedagogicalContext(blank,E);
 const q=getKuQuestions('aritmetica-visual')[0];
 ctx.math.kuTutor=applyKuObservation(ctx.math.kuTutor,{topicId:q.topicId,day:D,mode:'tutor',questionId:q.id,correct:false,assisted:false});
 ctx.math.kuTutor=applyKuObservation(ctx.math.kuTutor,{topicId:q.topicId,day:E,mode:'tutor',questionId:q.id,correct:false,assisted:false});
 const s=buildPedagogicalPanel(ctx,'es').profile.subjects[0],groups=competencyGroups(s,'es');
 assert.equal(groups.length,1);assert.equal(groups[0].observed,1);assert.equal(groups[0].recurrent,1);
 assert.equal(subjectPriority(s)?.objective.id,q.topicId);assert.equal(subjectPriority(s)?.objective.errorDays,2);
});
test('guided Bira records are separated from tutor retention, including reading fallback and delayed recall',()=>{
 const ctx=readPedagogicalContext(blank,E),m=FIRST_BIRA_MISSION;let state=emptyBiraLearning();
 for(const step of m.steps){
   if(isQuestion(step)){
     if(step.kind==='listen')state=markBiraTranscript(state,m.id);
     if(step.kind==='write')state=markBiraHelp(state,m.id);
     state=submitBiraAnswer(state,m.id,step.id,step.correct,step.kind==='listen'?'reading':step.kind==='write'?'recall':step.reading?'reading':'recognition');
   }
   state=advanceBiraStep(state,m.id,step.id,D);
 }
 for(const item of m.reviewItems)state=submitBiraReview(state,m.id,item.id,item.correct,E);
 ctx.basque.biraLearning=state;
 const p=buildPedagogicalPanel(ctx,'es'),r=p.missions[0];assert.ok(r);
 assert.equal(r.stepsConfirmed,m.steps.length);assert.equal(r.solved,6);assert.equal(r.firstCorrect,6);
 assert.equal(r.written.firstWithoutNotebook,0);assert.equal(r.listening.attempted,0);assert.equal(r.fallbackReading,1);assert.equal(r.oralSelfPractice,true);
 assert.equal(r.review?.correct,3);assert.equal(r.review?.gap,1);assert.equal(p.profile.subjects[2].retained,0);
});
test('teacher data reads scoped pupils independently, counts coverage and exports no false CEFR grade',()=>{
 const values=new Map<string,string>(),storage={getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>{values.set(k,v);},removeItem:(k:string)=>{values.delete(k);}};
 const id='p_'+ 'a'.repeat(32),other='p_'+ 'b'.repeat(32),a=createScopedStorage(storage,id),b=createScopedStorage(storage,other);
 const item=resolveCatalogItem('aux:0|0|ni')!;
 let tutor=applyTutorAttempt(emptyTutor(),item,false,'recall',D);tutor=applyTutorAttempt(tutor,item,false,'recall',E);
 a.setItem(BIRA_TUTOR_KEY,JSON.stringify(tutor));b.setItem(BIRA_TUTOR_KEY,JSON.stringify(emptyTutor()));
 const report=(profileId:string,studentName:string,storage:Pick<Storage,'getItem'>)=>buildTeacherStudentReportFromStorage({profileId,studentName,isActive:false,storage,todayKey:E,language:'es'});
 const before=[...values];const reports=[report(id,'=SUM(1,2)',a),report(other,'Sin datos',b)];
 assert.deepEqual([...values],before);assert.equal(reports[0].pedagogy.profile.subjects[2].due,1);assert.equal(reports[1].pedagogy.profile.subjects[2].due,0);
 assert.deepEqual(subjectCoverage(reports,'euskara'),{total:2,observed:1,due:1,recurrent:1});
 assert.deepEqual(classroomPriorities(reports,'euskara').map(x=>[x.observed,x.affected,x.due,x.recurrent]),[[1,1,1,1]]);
 const csv=buildPedagogicalCsv(reports,'es');assert.match(csv,/'=SUM/);assert.doesNotMatch(csv,/CEFR|XP Total/);assert.equal(csv.split('\r\n').length,7);
});
