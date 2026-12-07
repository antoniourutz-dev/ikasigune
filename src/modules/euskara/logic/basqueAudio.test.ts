import test from 'node:test';
import assert from 'node:assert/strict';
import { APPROVED_BASQUE_RECORDINGS,recordingFor,selectBasqueVoice,playbackGate,type AudioOutcome } from './basqueAudio';
test('Basque speech never falls back to Spanish and only uses a declared local Basque voice',()=>{
 const es={lang:'es-ES',localService:true},eu={lang:'eu-ES',localService:false},local={lang:'eu_ES',localService:true};
 assert.equal(selectBasqueVoice([es]),undefined);
 assert.equal(selectBasqueVoice([es,eu]),undefined);
 assert.equal(selectBasqueVoice([eu,local]),local);
 assert.equal(selectBasqueVoice([{lang:'european'}]),undefined);
});
test('only exact reviewed local recordings are eligible; no approved recording is invented',()=>{
 const valid={text:'Kaixo! Unai naiz.',path:'/euskara/audio/v1/kaixo-unai.mp3',language:'eu' as const,license:'permission',source:'recorded locally',reviewedBy:'reviewer',reviewedOn:'2026-12-07'};
 assert.equal(APPROVED_BASQUE_RECORDINGS.length,0);
 assert.equal(recordingFor(valid.text),undefined);
 assert.equal(recordingFor(valid.text,[valid]),valid);
 assert.equal(recordingFor('Kaixo!',[valid]),undefined);
 assert.equal(recordingFor(valid.text,[{...valid,path:'https://remote.example/audio.mp3'}]),undefined);
 assert.equal(recordingFor(valid.text,[{...valid,license:''}]),undefined);
});
test('end without start, error and cancelled callbacks never create completed playback',()=>{
 const outcomes:AudioOutcome[]=[],make=()=>playbackGate(r=>outcomes.push(r));
 let gate=make();gate.finish();assert.deepEqual(outcomes,['failed']);
 gate=make();gate.start();gate.fail();gate.finish();assert.deepEqual(outcomes,['failed','failed']);
 gate=make();gate.start();gate.cancel();gate.finish();assert.deepEqual(outcomes,['failed','failed']);
 gate=make();gate.start();gate.finish();gate.finish();assert.deepEqual(outcomes,['failed','failed','completed']);
});
