import assert from 'node:assert/strict';
import test from 'node:test';
import { createEscapeGame, escapeCheck, escapeSummary, reduceEscape, solutionText, visibleEscapeClues, type EscapeState } from './escapeGame';
import { defaultTeamSettings, TEAM_SUBJECTS, type TeamQuestion } from './teamGame';
import { normalizeReport, normalizeRemoteReport, syncProfessionalReport, buildProfessionalReports, type RemoteReport, type ReportPayload, type ReportTransport } from './professionalReport';
import { buildLearningProfile } from './learningProfile';
import { normalizeAbacoProgress, normalizeMusikaProgress } from './studentAggregator';
import { normalizeEuskaraProgress } from '../modules/euskara/logic/progressStore';
import { emptyTutor, applyTutorAttempt } from '../modules/euskara/logic/biraTutor';
import { resolveCatalogItem } from '../modules/euskara/logic/catalogContexts';
import { applyDoinuSession } from '../modules/musika/logic/doinuTutor';
import { applyKuObservation } from '../modules/abaco/math/kuTutor';
import { getKuQuestions } from '../modules/abaco/math/kuCompetencies';
import type { DirectorContext } from './kimuDirector';

function rng(seed:number){let n=seed;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
const D='2026-12-06';
function correct(q:TeamQuestion):string|number{return q.kind==='number'?q.item.display:q.correctIndex;}
test('escape room: twelve distinct questions, all three guardians in each room, and exactly one matching door',()=>{
 for(const seats of [2,3,4] as const)for(const mathTrack of ['exploradores','constructores'] as const)for(const biraLevel of ['hasiberriak','esploratzaileak','bidelariak'] as const)for(const lang of ['es','eu','en'] as const){
  const g=createEscapeGame({...defaultTeamSettings(),seats,mathTrack,biraLevel},lang,rng(42));assert.ok(g);
  assert.equal(g.questions.length,12);assert.equal(new Set(g.questions.map(q=>q.id)).size,12);
  for(const s of TEAM_SUBJECTS)assert.equal(g.questions.filter(q=>q.subject===s).length,4);
  for(let i=0;i<3;i++)assert.equal(new Set(g.questions.slice(i*4,i*4+4).map(q=>q.subject)).size,3);
  assert.ok(g.questions[7].id.startsWith('escape:rhythm:'));
  assert.equal(g.doors.length,8);assert.equal(new Set(g.doors.map(d=>JSON.stringify(d.parts))).size,8);
  assert.equal(g.doors.filter(d=>d.parts.every((p,i)=>p===g.clues[i].answer)).length,1);
  assert.deepEqual(g.doors.find(d=>d.id===g.correctDoor)?.parts,g.clues.map(c=>c.answer));
  for(let i=0;i<3;i++)assert.equal(g.doors.filter(d=>d.parts[i]===g.clues[i].answer).length,4);
  assert.equal(visibleEscapeClues(g).length,0);
 }
});
test('escape room: locks advance only when solved; wrong answers and assistance never masquerade as first-try success',()=>{
 let game:EscapeState=createEscapeGame(defaultTeamSettings(),'es',rng(17))!;
 assert.ok(game);assert.equal(reduceEscape(game,{type:'next'}),game);assert.equal(reduceEscape(game,{type:'door',id:game.correctDoor}),game);
 assert.equal(reduceEscape(game,{type:'use-solution'}),game);assert.equal(reduceEscape(game,{type:'answer',answer:'invalid'}),game);
 for(let i=0;i<12;i++){
  const q:TeamQuestion=game.questions[game.index];
  if(i===0){game=reduceEscape(game,{type:'answer',answer:String(q.kind==='number'?q.item.answer+1:999)});assert.equal(game.outcomes[i].resolved,false);assert.equal(reduceEscape(game,{type:'next'}),game);}
  if(i===1){game=reduceEscape(game,{type:'hint'});assert.equal(game.outcomes[i].help,true);game=reduceEscape(game,{type:'use-solution'});}
  else game=reduceEscape(game,{type:'answer',answer:correct(q)});
  assert.equal(game.outcomes[i].resolved,true);
  assert.equal(reduceEscape(game,{type:'answer',answer:correct(q)}),game);
  assert.equal(visibleEscapeClues(game).length,Math.floor((i+1)/4));
  game=reduceEscape(game,{type:'next'});
 }
 assert.equal(game.phase,'door');assert.deepEqual(escapeSummary(game),{solved:12,total:12,independent:10,assisted:1,clues:3,doorAttempts:0,escaped:false});
 const wrong=game.doors.find(d=>d.id!==game.correctDoor)!;
 game=reduceEscape(game,{type:'door',id:wrong.id});assert.equal(game.phase,'door');assert.equal(game.doorAttempts,1);
 game=reduceEscape(game,{type:'door',id:game.correctDoor});assert.equal(game.phase,'escaped');assert.equal(game.doorAttempts,2);
 assert.equal(reduceEscape(game,{type:'door',id:wrong.id}),game);
});
test('escape room never uses storage, including a complete round with a consulted solution',()=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'window');
 Object.defineProperty(globalThis,'window',{configurable:true,value:{get localStorage(){throw Error('must not read or write pupil data');}}});
 try{
  let g:EscapeState=createEscapeGame(defaultTeamSettings(),'eu',rng(2))!;
  for(let i=0;i<12;i++){
   const q:TeamQuestion=g.questions[g.index];assert.ok(solutionText(q));assert.equal(escapeCheck(q,correct(q)),true);
   g=reduceEscape(g,{type:'answer',answer:correct(q)});g=reduceEscape(g,{type:'next'});
  }
  g=reduceEscape(g,{type:'door',id:g.correctDoor});assert.equal(escapeSummary(g).escaped,true);
 }finally{if(original)Object.defineProperty(globalThis,'window',original);else Reflect.deleteProperty(globalThis,'window');}
});
const P='10000000-0000-0000-0000-000000000001',OTHER='10000000-0000-0000-0000-000000000002';
const payload:ReportPayload={subject:'matematicas',source_day:D,observed:6,initial:4,retained:2,due:2,long_verified:1,recurrent:1,with_trace:5,evidence_days:4};
test('professional reports whitelist aggregate fields and reject impossible counters and malformed identity',()=>{
 assert.deepEqual(normalizeReport({...payload,name:'private',xp:900,rawAnswers:['test'],audio:'private'}),payload);
 assert.equal(normalizeReport({...payload,retained:5}),null);
 assert.equal(normalizeReport({...payload,due:5}),null);
 assert.equal(normalizeReport({...payload,source_day:'2026-02-30'}),null);
 assert.equal(normalizeReport({...payload,evidence_days:0}),null);
 assert.equal(normalizeReport({...payload,with_trace:0}),null);
 assert.equal(normalizeReport({...payload,subject:'unrelated'}),null);
 assert.equal(normalizeRemoteReport({...payload,pupil_id:'unknown',revision:1}),null);
 assert.equal(normalizeRemoteReport({...payload,pupil_id:P,revision:0}),null);
});
test('professional reports use real tutor evidence and never pool units across the three subjects',()=>{
 const c:DirectorContext={today:D,math:normalizeAbacoProgress(null),music:normalizeMusikaProgress(null),basque:normalizeEuskaraProgress(null),tutor:emptyTutor()};
 const q=getKuQuestions('aritmetica-visual')[0];c.math.kuTutor=applyKuObservation(c.math.kuTutor,{topicId:q.topicId,day:D,mode:'tutor',questionId:q.id,correct:true,assisted:false});
 c.tutor=applyTutorAttempt(c.tutor,resolveCatalogItem('aux:0|0|ni')!,true,'recall',D);
 c.music.doinuTutor=applyDoinuSession(c.music.doinuTutor,{gameId:'note-reading',score:8,total:8,practicedConcepts:Array.from({length:8},()=>({conceptKey:'note:treble:C4'})),mistakes:[],doinuCapture:{level:1}},D);
 const reports=buildProfessionalReports(buildLearningProfile(c,'es'));assert.equal(reports.length,3);
 assert.deepEqual(reports.map(r=>r.subject),[...TEAM_SUBJECTS]);
 for(const r of reports){assert.equal(r.observed,1);assert.equal(r.with_trace,1);assert.equal(r.evidence_days,1);}
 assert.ok(reports.every(r=>normalizeReport(r)!==null));
});
test('sync appends a first revision, is idempotent on equal reports, and refuses stale or cross-pupil data',async()=>{
 let remote:RemoteReport|null=null;let writes=0;
 const t:ReportTransport={latest:async()=>remote,append:async(r)=>{writes++;remote=r;return 'written';}};
 assert.deepEqual(await syncProfessionalReport(t,P,0,payload),{status:'written',revision:1});
 assert.deepEqual(await syncProfessionalReport(t,P,0,payload),{status:'unchanged',revision:1});
 assert.deepEqual(await syncProfessionalReport(t,P,0,{...payload,due:3}),{status:'conflict',remoteRevision:1});
 assert.equal(writes,1);
 assert.deepEqual(await syncProfessionalReport(t,P,1,{...payload,due:3}),{status:'written',revision:2});
 await assert.rejects(syncProfessionalReport(t,OTHER,2,payload),/identity/);
 const competing:ReportTransport={latest:async()=>remote,append:async()=> 'conflict'};
 assert.deepEqual(await syncProfessionalReport(competing,P,2,payload),{status:'conflict',remoteRevision:null});
 assert.equal(writes,2);
});
