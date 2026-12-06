import assert from 'node:assert/strict';
import test from 'node:test';
import { DOINU_SKILLS, DOINU_DOMAINS, DOINU_TOLERANCE, getDoinuSkill, extractDoinuEvidence, legacyMatchesDoinu, type DoinuSessionInput } from './doinuCompetencies';
import { applyDoinuSession, emptyDoinu, normalizeDoinu, doinuDueSkills, doinuPrerequisite, doinuStatus, addMusicDays } from './doinuTutor';
import { PERFORMANCE_PATTERNS } from '../music/theory';
import { createInitialProgress, applyActivityResult } from '../store/progressLogic';
import { buildMusikaGameHref } from './conceptCatalog';
const D='2026-12-06';
function block(gameId:DoinuSessionInput['gameId'],key:string,total:number,score:number,capture:DoinuSessionInput['doinuCapture']):DoinuSessionInput{
 return {gameId,total,score,doinuCapture:capture,practicedConcepts:Array.from({length:total},()=>({conceptKey:key})),mistakes:Array.from({length:total-score},()=>({conceptKey:key}))};
}
const reading=block('note-reading','note:treble:C4',8,7,{level:1});
const ear=block('ear-training','ear:interval:P5',6,5,{audioQuestions:6});
test('Doinu has 44 launchable scopes across five domains, with acyclic advisory prerequisites',()=>{
 assert.equal(DOINU_SKILLS.length,44);
 assert.equal(new Set(DOINU_SKILLS.map(s=>s.id)).size,44);
 const counts=Object.fromEntries(Object.keys(DOINU_DOMAINS).map(d=>[d,DOINU_SKILLS.filter(s=>s.domain===d).length]));
 assert.deepEqual(counts,{reading:15,ear:6,rhythm:9,theory:9,performance:5});
 function check(id:string,seen:Set<string>){const s=getDoinuSkill(id);assert.ok(s);assert.ok(!seen.has(id));for(const p of s.prerequisites)check(p,new Set([...seen,id]));}
 for(const s of DOINU_SKILLS){check(s.id,new Set());assert.ok(buildMusikaGameHref(s.config).startsWith('#/musica?game='));}
 assert.ok(buildMusikaGameHref(getDoinuSkill('dict:3/4:2')!.config).includes('timeSignature=3%2F4'));
 assert.ok(buildMusikaGameHref(getDoinuSkill('perform:perf-4-4-rests')!.config).includes('performancePatternId=perf-4-4-rests'));
});
test('only exact completed blocks qualify; reading, listening, dictation and theory remain separate',()=>{
 assert.equal(extractDoinuEvidence(reading)?.skillId,'read:treble:1');
 assert.equal(extractDoinuEvidence(ear)?.skillId,'ear:interval');
 assert.equal(extractDoinuEvidence({...ear,doinuCapture:{audioQuestions:5}}),undefined);
 assert.equal(extractDoinuEvidence({...reading,doinuCapture:undefined}),undefined);
 assert.equal(extractDoinuEvidence({...reading,score:8}),undefined);
 assert.equal(extractDoinuEvidence({...reading,mistakes:[{conceptKey:'note:treble:D4'}]}),undefined);
 assert.equal(extractDoinuEvidence({...reading,practicedConcepts:[...reading.practicedConcepts!.slice(0,7),{conceptKey:'note:bass:C4'}]}),undefined);
 assert.equal(extractDoinuEvidence(block('rhythm-highway','rhythm:highway',8,8,{})),undefined);
 assert.equal(extractDoinuEvidence(block('rhythm-dictation','rhythm-dict:3/4:L2',5,4,{level:2,audioQuestions:5}))?.skillId,'dict:3/4:2');
 assert.equal(extractDoinuEvidence(block('measure-surgeon','surgeon:complete-bar:3/4',6,5,{level:2}))?.skillId,'meter:complete-bar:2');
 assert.equal(extractDoinuEvidence(block('chord-scale-lab','architect:keysig:G',6,6,{}))?.skillId,'architect:key-signature');
 assert.equal(extractDoinuEvidence(block('note-placement','place:bass:C3',6,5,{level:3}))?.skillId,'place:bass:2');
});
test('auditory progress cannot advance from visual reading or a different ear mode',()=>{
 let s=applyDoinuSession(emptyDoinu(),ear,D);
 s=applyDoinuSession(s,reading,D);
 s=applyDoinuSession(s,block('ear-training','ear:chord:major',6,6,{audioQuestions:6}),D);
 assert.equal(s.entries.length,3);
 assert.equal(s.entries.find(e=>e.skillId==='ear:interval')?.sessions,1);
 assert.equal(s.entries.find(e=>e.skillId==='read:treble:1')?.stage,1);
 assert.equal(doinuPrerequisite('ear:chord',{...createInitialProgress(),doinuTutor:s},D)?.id,'ear:interval');
 assert.ok(legacyMatchesDoinu('ear:interval:P5','ear:interval'));
 assert.ok(!legacyMatchesDoinu('ear:chord:major','ear:interval'));
});
test('spacing uses at most one successful block per day; early practice does not postpone and failure reopens review',()=>{
 let s=applyDoinuSession(emptyDoinu(),reading,D);
 assert.equal(s.entries[0].stage,1);assert.equal(s.entries[0].dueDay,'2026-12-07');
 s=applyDoinuSession(s,reading,D);assert.equal(s.entries[0].stage,1);
 s=applyDoinuSession(s,reading,'2026-12-07');assert.equal(s.entries[0].stage,2);assert.equal(s.entries[0].dueDay,'2026-12-10');
 s=applyDoinuSession(s,reading,'2026-12-08');assert.equal(s.entries[0].dueDay,'2026-12-10');
 assert.equal(doinuStatus(s.entries[0],'2026-12-08'),'retention');
 const bad=block('note-reading','note:treble:C4',8,4,{level:1});
 s=applyDoinuSession(s,bad,'2026-12-08');
 assert.equal(s.entries[0].stage,0);assert.equal(doinuDueSkills({...createInitialProgress(),doinuTutor:s},'2026-12-08').length,1);
 assert.equal(addMusicDays('2028-02-28',1),'2028-02-29');
 assert.deepEqual(normalizeDoinu({...s,version:2}),emptyDoinu());
});
test('performance compares actual on-time taps only at the reference tempo and tolerance, and penalises extra taps',()=>{
 for(const pattern of PERFORMANCE_PATTERNS){
   const n=pattern.events.filter(e=>!e.isRest).length;
   const timing={patternId:pattern.id,bpm:80,toleranceMs:DOINU_TOLERANCE[pattern.level],correct:n,early:0,late:0,missed:0,extra:0,offsetMs:0,latencyOffsetMs:0};
   const input=block('rhythm-performance','rhythm-perf:'+pattern.id,1,1,{timing});
   const e=extractDoinuEvidence(input);assert.ok(e);assert.equal(e.questions,n);assert.equal(e.correct,n);assert.equal(e.success,true);
   assert.equal(extractDoinuEvidence({...input,doinuCapture:{timing:{...timing,bpm:100}}}),undefined);
   assert.equal(extractDoinuEvidence({...input,doinuCapture:{timing:{...timing,correct:n+1}}}),undefined);
   const extra=extractDoinuEvidence({...input,doinuCapture:{timing:{...timing,extra:1}}});assert.equal(extra?.success,false);
   const state=applyDoinuSession(emptyDoinu(),input,D);assert.equal(normalizeDoinu(state).entries[0].timing?.patternId,pattern.id);
 }
});
test('official scores and rewards are unchanged; legacy history does not fabricate spaced retrieval',()=>{
 const p=createInitialProgress();
 const args={gameId:'note-reading' as const,category:'theory' as const,score:7,total:8,practicedConcepts:reading.practicedConcepts!.map(x=>({...x,labelKey:x.conceptKey})),mistakes:reading.mistakes!.map(x=>({...x,labelKey:x.conceptKey})),todayStr:D};
 const old=applyActivityResult(p,args);
 const withTutor=applyActivityResult(p,{...args,doinuCapture:{level:1}});
 assert.deepEqual(old.next.doinuTutor,emptyDoinu());
 assert.equal(withTutor.next.doinuTutor?.entries[0].stage,1);
 assert.equal(withTutor.next.xp,old.next.xp);
 assert.equal(withTutor.attempt.score,old.attempt.score);
 assert.deepEqual(withTutor.next.conceptStats['note:treble:C4']?.attempts,old.next.conceptStats['note:treble:C4']?.attempts);
 assert.deepEqual(normalizeDoinu(undefined),emptyDoinu());
});
