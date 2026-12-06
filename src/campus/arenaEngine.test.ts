import test from 'node:test';
import assert from 'node:assert/strict';
import { activeArenaPlayer,arenaStandings,arenaWinners,beginArenaHeat,createArenaSession,finishArenaHeat,validArenaScore,type ArenaScore } from './arena/arenaEngine';
import { arenaMathQuestion } from './arena/mathArcadeAdapter';
import { ARENA_CATALOG } from './arena/arenaCatalog';
import { evaluateAnswer } from '../modules/abaco/math/problemGenerator';
const players=[{name:'A',avatarId:1},{name:'B',avatarId:2},{name:'C',avatarId:3},{name:'D',avatarId:4}];
const result:ArenaScore={score:80,correct:3,total:4,bestCombo:3};
const duel=()=>createArenaSession({gameId:'ku-tablas',mode:'duel',seed:42,players:players.slice(0,2)})!;
test('math catalog exposes only supported arcade modes; tables need no stage',()=>{
 assert.deepEqual(ARENA_CATALOG.filter(g=>g.kind==='arcade').map(g=>g.id),['ku-contrarreloj','ku-tablas']);
 assert.equal(duel().track,'exploradores');
 assert.equal(createArenaSession({gameId:'ku-contrarreloj',mode:'duel',seed:42,players:players.slice(0,2)}),null);
 assert.equal(createArenaSession({gameId:'ku-tablas',mode:'duel',seed:42,players:[players[0],{name:' ',avatarId:17}]}),null);
});
test('only active heat accepts valid results; stale or duplicate events are ignored',()=>{
 const s=duel();assert.equal(s.phase,'ready');assert.equal(finishArenaHeat(s,'p1',0,result),s);
 const playing=beginArenaHeat(s);assert.equal(activeArenaPlayer(playing)?.id,'p1');
 assert.equal(finishArenaHeat(playing,'p2',0,result),playing);
 assert.equal(finishArenaHeat(playing,'p1',0,{...result,correct:5}),playing);
 const next=finishArenaHeat(playing,'p1',0,result);
 assert.equal(next.phase,'ready');assert.equal(activeArenaPlayer(next)?.id,'p2');
 assert.equal(finishArenaHeat(next,'p1',0,result),next);
 const playing2=beginArenaHeat(next);assert.equal(finishArenaHeat(playing2,'p1',0,result),playing2);
 const end=finishArenaHeat(playing2,'p2',1,{score:20,correct:1,total:2,bestCombo:1});
 assert.equal(end.phase,'complete');assert.deepEqual(arenaWinners(end),['p1']);assert.equal(finishArenaHeat(end,'p2',1,result),end);
 assert.deepEqual(s.results,{});
});
test('team seats alternate; scores aggregate; equal scores produce a tie',()=>{
 let s=createArenaSession({gameId:'ku-tablas',mode:'teams',seed:42,players})!;
 assert.deepEqual(s.players.map(p=>p.team),[0,1,0,1]);
 for(let i=0;i<4;i++){s=beginArenaHeat(s);s=finishArenaHeat(s,s.players[i].id,i,result);}
 assert.equal(s.phase,'complete');assert.deepEqual(arenaStandings(s).map(x=>x.score),[160,160]);
 assert.equal(arenaWinners(s).length,2);
});
test('seeded question streams are reproducible and contain correct native answers',()=>{
 for(const gameId of ['ku-tablas','ku-contrarreloj'] as const){
  const s=createArenaSession({gameId,mode:'duel',track:'exploradores',seed:921,players:players.slice(0,2)})!;
  const s2={...s,heatIndex:1};
  for(let i=0;i<30;i++){
   const a=arenaMathQuestion(s,i),b=arenaMathQuestion(s2,i);
   assert.equal(a.id,b.id);assert.equal(a.prompt,b.prompt);assert.deepEqual(a.choices,b.choices);
   assert.equal(a.expectedDisplay,b.expectedDisplay);
   assert.ok(a.choices.some(c=>evaluateAnswer(a,c)));
  }
 }
 assert.equal(validArenaScore({score:-1,correct:0,total:0,bestCombo:0}),false);
});
