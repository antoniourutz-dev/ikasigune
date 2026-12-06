import test from 'node:test';
import assert from 'node:assert/strict';
import { MUSIC_RULES,applyMusicEvent,beginMusicHeat,compareMusicReports,createMusicSession,defaultMusicSettings,finishMusicHeat,musicLaunchConfig,musicOperator,musicWinners,type MusicArenaId,type MusicReport } from './arena/musicSession';
import { ARENA_CATALOG } from './arena/arenaCatalog';
import { musicRng,shuffleMusic } from '../modules/musika/games/musicSocial';
import { generateMelodyDetectiveRound } from '../modules/musika/music/theory';
import { createHighwayNotes,createRunnerCourse } from '../modules/musika/games/arcadeEngines';
const players=[{name:'A',avatarId:1},{name:'B',avatarId:2},{name:'C',avatarId:3},{name:'D',avatarId:4}];
const create=(gameId:MusicArenaId,n=2)=>createMusicSession({gameId,seed:42,settings:defaultMusicSettings,players:players.slice(0,n)})!;
test('all seven native music games have only compatible group settings',()=>{
 assert.deepEqual(ARENA_CATALOG.filter(g=>g.kind==='music').map(g=>g.id),Object.keys(MUSIC_RULES));
 assert.equal(create('doinu-highway',4),null);assert.equal(create('doinu-detective',2),null);assert.equal(create('doinu-memory',1),null);
 assert.deepEqual(musicLaunchConfig(create('doinu-highway')),{gameId:'rhythm-highway',level:1,clef:'treble',earMode:'pitch-compare'});
});
test('rhythm heats compare real arcade points; stale reports do not advance a match',()=>{
 let s=beginMusicHeat(create('doinu-highway'));
 const a:MusicReport={gameId:'rhythm-highway',score:8,total:10,arenaPoints:1200};
 const b:MusicReport={...a,score:9,arenaPoints:1100};
 assert.ok(compareMusicReports('doinu-highway',a,b)<0);
 assert.equal(finishMusicHeat(s,1,0,a),s);
 s=finishMusicHeat(s,42,0,a);assert.equal(s.phase,'ready');assert.equal(musicOperator(s)?.id,'p2');
 s=beginMusicHeat(s);assert.equal(finishMusicHeat(s,42,0,a),s);
 s=finishMusicHeat(s,42,1,b);assert.equal(s.phase,'complete');assert.deepEqual(musicWinners(s),['p1']);
});
test('shared memory awards pairs to the active player, rotates after each attempt, and rejects duplicate events',()=>{
 let s=beginMusicHeat(create('doinu-memory',3));
 s=applyMusicEvent(s,42,0,{kind:'pair',index:1,success:true});
 assert.equal(s.pairScores.p1,1);assert.equal(musicOperator(s)?.id,'p2');
 assert.equal(applyMusicEvent(s,42,0,{kind:'pair',index:1,success:true}),s);
 s=applyMusicEvent(s,42,0,{kind:'pair',index:2,success:false});
 assert.equal(musicOperator(s)?.id,'p3');
 const report:MusicReport={gameId:'musical-memory',score:8,total:10};
 assert.equal(finishMusicHeat(s,42,0,report),s);
 for(let i=3;i<=5;i++)s=applyMusicEvent(s,42,0,{kind:'pair',index:i,success:true});
 s=finishMusicHeat(s,42,0,report);
 assert.equal(s.phase,'complete');assert.deepEqual(s.pairScores,{p1:2,p3:1,p2:1});assert.deepEqual(musicWinners(s),['p1']);
});
test('co-op rotates operators and distinguishes defeat from successful defense',()=>{
 let s=beginMusicHeat(create('doinu-invaders',4));
 s=applyMusicEvent(s,42,0,{kind:'enemy',index:1});
 assert.equal(musicOperator(s)?.id,'p2');
 s=finishMusicHeat(s,42,0,{gameId:'interval-invaders',score:1,total:4,arenaVictory:false});
 assert.equal(s.phase,'complete');assert.equal(s.results.shared.arenaVictory,false);assert.deepEqual(musicWinners(s),[]);
});
test('detective teams share six cases and rotate within each group; ties are retained',()=>{
 let s=create('doinu-detective',4);
 assert.deepEqual(s.groups.map(g=>g.playerIds),[['p1','p3'],['p2','p4']]);
 const r:MusicReport={gameId:'melody-detective',score:5,total:6};
 for(let g=0;g<2;g++){
  s=beginMusicHeat(s);
  assert.equal(finishMusicHeat(s,42,g,r),s);
  for(let i=1;i<=6;i++)s=applyMusicEvent(s,42,g,{kind:'round',index:i});
  s=finishMusicHeat(s,42,g,r);
 }
 assert.equal(s.phase,'complete');assert.equal(musicWinners(s).length,2);
});
test('ear results require audible playback evidence for every question',()=>{
 let s=beginMusicHeat(create('doinu-ear'));
 const r:MusicReport={gameId:'ear-training',score:5,total:6,arenaAudioQuestions:5};
 assert.equal(finishMusicHeat(s,42,0,r),s);
 s=finishMusicHeat(s,42,0,{...r,arenaAudioQuestions:6});
 assert.equal(s.phase,'ready');
});
test('seeded melody generation and shuffled decks repeat; native tracks and courses are deterministic',()=>{
 for(const level of [1,2,3] as const)for(let i=0;i<6;i++)assert.deepEqual(generateMelodyDetectiveRound('treble',level,musicRng(42,i)),generateMelodyDetectiveRound('treble',level,musicRng(42,i)));
 assert.deepEqual(shuffleMusic([1,2,3,4,5],musicRng(42)),shuffleMusic([1,2,3,4,5],musicRng(42)));
 assert.deepEqual(createHighwayNotes('highway-march'),createHighwayNotes('highway-march'));
 assert.deepEqual(createRunnerCourse('runner-scale'),createRunnerCourse('runner-scale'));
});
