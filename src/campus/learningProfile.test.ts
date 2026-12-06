import assert from 'node:assert/strict';
import test from 'node:test';
import { appendLearningObservation, normalizeLearningTrace, TRACE_LIMIT, KU_MODES, BIRA_MODES } from './learningTrace';
import { buildLearningProfile } from './learningProfile';
import { normalizeAbacoProgress, normalizeMusikaProgress } from './studentAggregator';
import { normalizeEuskaraProgress } from '../modules/euskara/logic/progressStore';
import { emptyTutor, applyTutorAttempt, normalizeTutor } from '../modules/euskara/logic/biraTutor';
import { resolveCatalogItem } from '../modules/euskara/logic/catalogContexts';
import { applyKuObservation, normalizeKu } from '../modules/abaco/math/kuTutor';
import { getKuQuestions } from '../modules/abaco/math/kuCompetencies';
import { applyDoinuSession, normalizeDoinu } from '../modules/musika/logic/doinuTutor';
import { createCampusBackupPayload, parseCampusBackupJson, applyCampusBackupToStorage } from './backupManager';
import type { DirectorContext } from './kimuDirector';
import { shiftDay } from './kimuWeekly';
const D='2026-12-06';
function ctx(today=D):DirectorContext{return {today,math:normalizeAbacoProgress(null),music:normalizeMusikaProgress(null),basque:normalizeEuskaraProgress(null),tutor:emptyTutor()};}
const reading={gameId:'note-reading' as const,score:8,total:8,practicedConcepts:Array.from({length:8},()=>({conceptKey:'note:treble:C4'})),mistakes:[],doinuCapture:{level:1 as const}};
const dates=[D,'2026-12-07','2026-12-10','2026-12-17','2026-12-31'];
test('empty profiles and old aggregate counters never invent dates, outcomes or a global grade',()=>{
 const c=ctx();c.math.xp=12345;c.music.xp=500;c.basque.totalAttempted=100;
 const empty=buildLearningProfile(c,'es');
 assert.equal(empty.recordedDays,0);assert.ok(empty.subjects.every(s=>s.objectives.length===0));
 const item=resolveCatalogItem('aux:0|0|ni')!;
 c.tutor=applyTutorAttempt(c.tutor,item,true,'recall',D);
 c.tutor=normalizeTutor({...c.tutor,entries:c.tutor.entries.map(({trace,...e})=>e)});
 const p=buildLearningProfile(c,'es');
 assert.equal(p.subjects[2].initial,1);assert.equal(p.subjects[2].longVerified,0);
 assert.equal(p.subjects[2].modalities.length,0);assert.equal(p.recordedDays,0);
});
test('all three guardians record actual 14-day verifications only after successful scheduled checks',()=>{
 const c=ctx(dates.at(-1)!);
 const item=resolveCatalogItem('aux:0|0|ni')!;
 const questions=getKuQuestions('aritmetica-visual');
 for(const [i,day] of dates.entries()){
   c.tutor=applyTutorAttempt(c.tutor,item,true,'recall',day);
   for(const q of questions.slice(i*2,i*2+2))c.math.kuTutor=applyKuObservation(c.math.kuTutor,{topicId:q.topicId,day,mode:'tutor',questionId:q.id,correct:true,assisted:false});
   c.music.doinuTutor=applyDoinuSession(c.music.doinuTutor,reading,day);
 }
 const p=buildLearningProfile(c,'es');
 for(const s of p.subjects){
   assert.equal(s.retained,1);assert.equal(s.longVerified,1);
   assert.equal(s.objectives[0].lastVerification?.gap,14);
   assert.equal(s.objectives[0].longVerification?.day,'2026-12-31');
   assert.deepEqual(s.objectives[0].checks.map(d=>d.gap),[null,1,3,7,14]);
 }
 assert.equal(p.recordedDays,5);
 assert.equal(p.subjects[0].modalities.find(m=>m.mode==='retrieval')?.successful,10);
 assert.equal(p.subjects[1].modalities[0].unit,'blocks');
 assert.equal(p.subjects[1].modalities[0].successful,5);
 assert.deepEqual(normalizeKu(c.math.kuTutor),c.math.kuTutor);
 assert.deepEqual(normalizeDoinu(c.music.doinuTutor),c.music.doinuTutor);
 assert.deepEqual(normalizeTutor(c.tutor),c.tutor);
});
test('early practice shortens the actual gap; a later error reopens review without erasing a historical check',()=>{
 const c=ctx('2027-01-30');const item=resolveCatalogItem('aux:0|0|ni')!;
 for(const day of dates)c.tutor=applyTutorAttempt(c.tutor,item,true,'recall',day);
 c.tutor=applyTutorAttempt(c.tutor,item,true,'choice','2027-01-29');
 c.tutor=applyTutorAttempt(c.tutor,item,true,'recall','2027-01-30');
 let row=buildLearningProfile(c,'es').subjects[2].objectives[0];
 assert.equal(row.lastVerification?.gap,1);assert.equal(row.longVerification?.gap,14);
 c.tutor=applyTutorAttempt(c.tutor,item,false,'recall',c.today);
 row=buildLearningProfile(c,'es').subjects[2].objectives[0];
 assert.equal(row.status,'due');assert.equal(row.longVerification?.gap,14);
});
test('choice, guided practice and multiple failures on one date do not fabricate retention or recurring days',()=>{
 const c=ctx('2026-12-07'),item=resolveCatalogItem('aux:0|0|ni')!;
 for(let i=0;i<6;i++)c.tutor=applyTutorAttempt(c.tutor,item,false,'choice',D);
 const q=getKuQuestions('aritmetica-visual')[0];
 c.math.kuTutor=applyKuObservation(c.math.kuTutor,{topicId:q.topicId,day:D,mode:'tutor',questionId:q.id,correct:true,assisted:true});
 let p=buildLearningProfile(c,'es');
 assert.equal(p.subjects[2].recurrent.length,0);assert.equal(p.subjects[2].retained,0);
 assert.equal(p.subjects[0].modalities[0].mode,'guided');assert.equal(p.subjects[0].initial,0);
 assert.equal(p.subjects[2].modalities[0].limited,true);assert.equal(p.subjects[2].paired,null);
 c.tutor=applyTutorAttempt(c.tutor,item,false,'recall',c.today);
 p=buildLearningProfile(c,'es');assert.equal(p.subjects[2].recurrent[0].errorDays,2);
});
test('Bira comparisons only use forms with both modalities and enough observations on different dates',()=>{
 const c=ctx('2026-12-08'),item=resolveCatalogItem('aux:0|0|ni')!,other=resolveCatalogItem('aux:0|0|zu')!;
 for(const day of [D,'2026-12-07']){
  for(let i=0;i<3;i++){c.tutor=applyTutorAttempt(c.tutor,item,true,'choice',day);c.tutor=applyTutorAttempt(c.tutor,item,i!==2,'recall',day);}
 }
 for(let i=0;i<10;i++)c.tutor=applyTutorAttempt(c.tutor,other,true,'choice',c.today);
 const s=buildLearningProfile(c,'es').subjects[2];
 assert.equal(s.modalities.find(m=>m.mode==='choice')?.attempts,16);
 assert.equal(s.paired?.objectives,1);assert.equal(s.paired?.choice.attempts,6);
 assert.equal(s.paired?.retrieval.successful,4);
});
test('traces bound dates and reject incompatible modes, invalid counters and future records',()=>{
 let t:ReturnType<typeof appendLearningObservation>=undefined;
 for(let i=0;i<25;i++)t=appendLearningObservation(t,shiftDay(D,i),'retrieval',true,i===0,i?shiftDay(D,i-1):null,KU_MODES);
 assert.equal(t?.days.length,TRACE_LIMIT);
 assert.equal(t?.days[0].day,shiftDay(D,9));
 assert.equal(normalizeLearningTrace({version:1,days:[{day:D,modes:[['timing',2,1]]}]},D,BIRA_MODES),undefined);
 assert.equal(normalizeLearningTrace({version:1,days:[{day:D,modes:[['choice',1,2]]}]},D,BIRA_MODES),undefined);
 assert.equal(normalizeLearningTrace({version:1,days:[{day:'2026-12-07',modes:[['choice',1,1]]}]},D,BIRA_MODES),undefined);
 assert.equal(normalizeLearningTrace(t,'2028-01-01',KU_MODES),undefined);
});
test('backup v1 retains tutor traces and does not import orphan Bira or weekly history',()=>{
 const c=ctx();const item=resolveCatalogItem('aux:0|0|ni')!;
 c.tutor=applyTutorAttempt(c.tutor,item,true,'recall',D);
 c.music.doinuTutor=applyDoinuSession(undefined,reading,D);
 const q=getKuQuestions('aritmetica-visual')[0];
 c.math.kuTutor=applyKuObservation(undefined,{topicId:q.topicId,day:D,mode:'tutor',questionId:q.id,correct:true,assisted:false});
 const b=createCampusBackupPayload({matematicas:c.math,musica:c.music,euskara:c.basque,learning:{biraTutor:c.tutor}},'2026-12-06T12:00:00Z');
 const parsed=parseCampusBackupJson(JSON.stringify(b));assert.equal(parsed.ok,true);if(!parsed.ok)return;
 assert.deepEqual(parsed.backup.learning?.biraTutor,c.tutor);
 assert.deepEqual(parsed.backup.subjects.matematicas?.kuTutor,c.math.kuTutor);
 assert.deepEqual(parsed.backup.subjects.musica?.doinuTutor,c.music.doinuTutor);
 assert.equal(createCampusBackupPayload({matematicas:c.math,learning:{biraTutor:c.tutor}}).learning,undefined);
 const legacy=parseCampusBackupJson(JSON.stringify(createCampusBackupPayload({euskara:c.basque})));
 assert.equal(legacy.ok,true);
});
test('restoring an older Euskara backup removes unrelated local tutor evidence and invalid daily plan',()=>{
 const map=new Map<string,string>([['ikasigune_bira_tutor_v2','old'],['ikasigune_bira_pilot_review_v1','old'],['ikasigune_kimu_director_v1','old'],['ikasigune_kimu_week_v1','old']]);
 const old=Object.getOwnPropertyDescriptor(globalThis,'window');
 Object.defineProperty(globalThis,'window',{configurable:true,value:{localStorage:{getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>map.set(k,v),removeItem:(k:string)=>map.delete(k)},dispatchEvent:()=>true}});
 try{
   applyCampusBackupToStorage(createCampusBackupPayload({euskara:ctx().basque}));
   for(const k of ['ikasigune_bira_tutor_v2','ikasigune_bira_pilot_review_v1','ikasigune_kimu_director_v1','ikasigune_kimu_week_v1'])assert.equal(map.has(k),false);
   assert.ok(map.has('euskara_gunea_progress_v1'));
 }finally{if(old)Object.defineProperty(globalThis,'window',old);else Reflect.deleteProperty(globalThis,'window');}
});

test('a multi-answer credit cannot claim an interval if the previous source observation is missing',()=>{
 let t=appendLearningObservation(undefined,D,'retrieval',true,true,null,KU_MODES);
 t=appendLearningObservation(t,'2026-12-31','retrieval',true,false,'2026-12-30',KU_MODES);
 t=appendLearningObservation(t,'2026-12-31','retrieval',true,true,'2026-12-31',KU_MODES);
 assert.equal(t?.days.at(-1)?.gap,null);
});
