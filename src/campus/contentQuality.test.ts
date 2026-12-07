import test from 'node:test';
import assert from 'node:assert/strict';
import { buildContentMatrix,contentMatrixCsv } from './contentMatrix';
import { TOPICS,LABS } from '../modules/abaco/math/curriculum';
import { COURSE_LEVELS,GAME_CATALOG } from '../modules/musika/data/curriculum';
import { DOINU_SKILLS } from '../modules/musika/logic/doinuCompetencies';
import { BIRA_MISSIONS,BIRA_GRAMMAR } from '../modules/euskara/data/biraCurriculum';
import { LAB_TOPICS } from '../modules/euskara/data/biraLab';
import { BIRA_BANK_CHECKS } from '../modules/euskara/data/biraBank';
import { getKuQuestions,KU_DIAGNOSTIC_TOPICS,checkKuQuestion } from '../modules/abaco/math/kuCompetencies';
import { normalizeAbacoProgress,normalizeMusikaProgress } from './studentAggregator';
import { normalizeEuskaraProgress } from '../modules/euskara/logic/progressStore';
import { emptyTutor } from '../modules/euskara/logic/biraTutor';
import { buildLearningProfile } from './learningProfile';
import { applyKuObservation } from '../modules/abaco/math/kuTutor';
import { applyDoinuSession } from '../modules/musika/logic/doinuTutor';
import { TRANSFER_CHECKS,TRANSFER_KEY,submitTransfer,readTransfer,normalizeTransfer,clearTransferForSubject,evaluateTransfer } from './transferChecks';
import { createScopedStorage } from './localProfiles';
import { createCampusBackupPayload,parseCampusBackupJson } from './backupManager';
import { buildPedagogicalPanel,readPedagogicalContext } from './pedagogicalPanel';
const D='2026-12-07';
const ctx=()=>({today:D,math:normalizeAbacoProgress(null),music:normalizeMusikaProgress(null),basque:normalizeEuskaraProgress(null),tutor:emptyTutor()});
test('matrix follows actual content IDs and never silently approves editorial or academic alignment',()=>{
 for(const lang of ['es','eu','en'] as const){
  const rows=buildContentMatrix(lang),ids=new Set(rows.map(r=>r.id));
  assert.equal(ids.size,rows.length);
  assert.equal(rows.filter(r=>r.subject==='matematicas').length,TOPICS.length+LABS.length);
  assert.equal(rows.filter(r=>r.subject==='musica').length,COURSE_LEVELS.flatMap(l=>l.lessons).length+GAME_CATALOG.length+DOINU_SKILLS.length);
  assert.equal(rows.filter(r=>r.subject==='euskara').length,BIRA_MISSIONS.length+BIRA_GRAMMAR.length+LAB_TOPICS.length);
  for(const row of rows){assert.equal(row.review,'pending-human-review');for(const v of Object.values(row))assert.ok(typeof v==='string'&&v.trim(),row.id);assert.ok(row.href.startsWith('#/'));}
  assert.match(contentMatrixCsv(rows),/pending-human-review/);
  const csv=contentMatrixCsv([{...rows[0],title:'=SUM(1,2)'}]);assert.match(csv,/"'=SUM/);
 }
});
test('focused Ku diagnostic bank review: correct display, unique numerical responses and ambiguous pattern handling',()=>{
 let checked=0;
 for(const topic of KU_DIAGNOSTIC_TOPICS)for(const q of getKuQuestions(topic)){
  assert.deepEqual(checkKuQuestion(q,q.display),{correct:true,pattern:null},q.id);
  for(const pattern of q.patterns){
   const value=String(pattern.value);
   // Decimal representation of a computed distractor must not be a
   // correct answer. The engine is allowed to withhold an ambiguous label.
   const result=checkKuQuestion(q,value);
   if(result)assert.equal(result.correct,false,q.id+' '+value);
  }
  checked++;
 }
 assert.ok(checked>100);
 for(const q of getKuQuestions('tablas-multiplicar')){
  const m=q.prompt.match(/(\d+) × (\d+)/)!;assert.equal(q.answer,Number(m[1])*Number(m[2]));
 }
 for(const q of getKuQuestions('fracciones-porciones')){
  const m=q.prompt.match(/(\d+)\/(\d+) de (\d+)/)!;assert.equal(q.answer,Number(m[3])*Number(m[1])/Number(m[2]));
 }
});
test('music course quick checks and game links have a single well-formed answer in all support languages',()=>{
 for(const lesson of COURSE_LEVELS.flatMap(l=>l.lessons)){
  assert.ok(GAME_CATALOG.some(g=>g.id===lesson.practiceConfig.gameId));
  const q=lesson.quickCheck;if(!q)continue;
  assert.ok(q.correctIndex>=0&&q.correctIndex<q.options.length);
  for(const lang of ['es','eu','en'] as const){
   assert.ok(q.question[lang].trim()&&q.explanation[lang].trim());
   assert.equal(new Set(q.options.map(o=>o[lang].trim().toLocaleLowerCase())).size,q.options.length);
  }
 }
 const pitch=COURSE_LEVELS.flatMap(l=>l.lessons).find(l=>l.id==='l0-pitch')!;
 assert.match(pitch.quickCheck!.question.es,/misma clave/);
 const dotted=COURSE_LEVELS.flatMap(l=>l.lessons).find(l=>l.id==='l4-dotted-rhythm')!;
 assert.match(dotted.quickCheck!.question.es,/negra vale un tiempo/);
});
test('Bira guided questions retain accepted forms, valid options, referenced grammar and distinct review item IDs',()=>{
 for(const mission of BIRA_MISSIONS){
  assert.equal(new Set(mission.steps.map(s=>s.id)).size,mission.steps.length);
  assert.equal(new Set(mission.reviewItems.map(s=>s.id)).size,mission.reviewItems.length);
  for(const step of mission.steps){
   if(step.kind==='grammar')assert.ok(BIRA_GRAMMAR.some(c=>c.id===step.cardId),mission.id+':'+step.id);
   if(step.kind==='choice'||step.kind==='listen'){
    assert.equal(step.options.filter(o=>o===step.correct).length,1,mission.id+':'+step.id);
    assert.equal(new Set(step.options).size,step.options.length,mission.id+':'+step.id);
   }
   if(step.kind==='listen')assert.ok(step.audioText.trim());
  }
 }
 assert.ok(BIRA_BANK_CHECKS.every(x=>LAB_TOPICS.some(t=>t.id===x.topic)));
});
test('pilot application checks require actual prior criterion or completed adventure and preserve the first result',()=>{
 const c=ctx(),empty=buildLearningProfile(c,'es'),[math,music,bira]=TRANSFER_CHECKS;
 assert.deepEqual(submitTransfer(null,math.id,'15',empty,[]).records,[]);
 for(const q of getKuQuestions('fracciones-porciones').slice(0,2))c.math.kuTutor=applyKuObservation(c.math.kuTutor,{topicId:q.topicId,day:D,mode:'tutor',questionId:q.id,correct:true,assisted:false});
 c.music.doinuTutor=applyDoinuSession(c.music.doinuTutor,{gameId:'measure-surgeon',score:6,total:6,practicedConcepts:Array.from({length:6},()=>({conceptKey:'surgeon:complete-bar:4/4'})),mistakes:[],doinuCapture:{level:1}},D);
 const profile=buildLearningProfile(c,'es'),before=JSON.stringify(c);
 let state=submitTransfer(null,math.id,'9',profile,[]);assert.equal(state.records[0].correct,false);
 assert.deepEqual(submitTransfer(state,math.id,'15',profile,[]),state);
 state=submitTransfer(state,music.id,'2',profile,[]);
 assert.equal(state.records.find(r=>r.id===music.id)?.correct,true);
 assert.deepEqual(submitTransfer(state,bira.id,'naiz zara',profile,[]),state);
 state=submitTransfer(state,bira.id,' NAIZ   ZARA ',profile,['kaixo-bira']);
 assert.equal(state.records.length,3);assert.equal(state.records.find(r=>r.id===bira.id)?.correct,true);
 assert.equal(JSON.stringify(c),before);assert.doesNotMatch(JSON.stringify(state),/naiz|zara|response|answer/);
 assert.equal(evaluateTransfer(math,'15%'),false);assert.equal(evaluateTransfer(music,'2.1'),false);
});
test('transfer records are bounded, scoped, included in subject backups and reset only for the corresponding subject',()=>{
 const values=new Map<string,string>(),root={getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>{values.set(k,v);},removeItem:(k:string)=>{values.delete(k);}};
 const a=createScopedStorage(root,'principal'),b=createScopedStorage(root,'p_'+'a'.repeat(32));
 const records=TRANSFER_CHECKS.map(item=>({id:item.id,day:D,correct:true}));
 const clean=normalizeTransfer({version:1,records:[...records,{id:'unknown',day:D,correct:true},{id:records[0].id,day:'2027-01-01',correct:false}]},D);
 assert.equal(clean.records.length,3);
 a.setItem(TRANSFER_KEY,JSON.stringify(clean));assert.equal(readTransfer(b,D).records.length,0);
 assert.equal(buildPedagogicalPanel(readPedagogicalContext(a,D),'es',a).transfer.records.length,3);
 const backup=createCampusBackupPayload({matematicas:ctx().math,learning:{transfer:clean}},D+'T12:00:00Z');
 assert.equal(backup.learning?.transfer?.records.length,1);
 const parsed=parseCampusBackupJson(JSON.stringify(backup));assert.ok(parsed.ok);
 if(parsed.ok)assert.equal(parsed.backup.learning?.transfer?.records[0].id,TRANSFER_CHECKS[0].id);
 clearTransferForSubject(a,'matematicas');assert.equal(readTransfer(a,D).records.length,2);
 assert.equal(readTransfer(b,D).records.length,0);
});
