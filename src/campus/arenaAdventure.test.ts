import test from 'node:test';
import assert from 'node:assert/strict';
import { ADVENTURE_RULES,activeAdventureGroup,advanceAdventureStep,adventureOperator,adventureWinners,beginAdventureGroup,compareAdventureResults,createAdventureSession,finishAdventureGroup,type AdventureArenaId,type AdventureSession } from './arena/adventureSession';
import { ARENA_CATALOG } from './arena/arenaCatalog';
import { arenaRng } from './arena/mathArcadeAdapter';
import { generateBridgeStep,POTION_ORDERS } from '../modules/abaco/game/adventureEngine';
import { RADAR_MISSIONS } from '../modules/abaco/game/expandedAdventureEngine';
import { PARABOLIC_MISSIONS } from '../modules/abaco/game/strategistAdventureEngine';
const players=[{name:'A',avatarId:1},{name:'B',avatarId:2},{name:'C',avatarId:3},{name:'D',avatarId:4}];
const create=(gameId:AdventureArenaId,n:number=2)=>createAdventureSession({gameId,seed:42,players:players.slice(0,n)})!;
function finish(s:AdventureSession,errors=0,hints=0,elapsed=10000){
 const total=ADVENTURE_RULES[s.gameId].total;
 s=beginAdventureGroup(s,100);
 for(let i=1;i<=total;i++)s=advanceAdventureStep(s,s.seed,s.groupIndex,i);
 return finishAdventureGroup(s,s.seed,s.groupIndex,{challengesCompleted:total,totalChallenges:total,mistakes:errors,hintsUsed:hints},100+elapsed);
}
test('six adventure routes are registered with the native mission counts',()=>{
 assert.deepEqual(ARENA_CATALOG.filter(g=>g.kind==='adventure').map(g=>g.id),Object.keys(ADVENTURE_RULES));
 assert.equal(ADVENTURE_RULES['ku-potions'].total,POTION_ORDERS.length);
 assert.equal(ADVENTURE_RULES['ku-radar'].total,RADAR_MISSIONS.length);
 assert.equal(ADVENTURE_RULES['ku-cannon'].total,PARABOLIC_MISSIONS.length);
 assert.equal(create('ku-potions',2),null);assert.equal(create('ku-maze',1),null);assert.equal(create('ku-bridge',4),null);
});
test('cooperative objectives rotate control without resetting the shared scenario',()=>{
 let s=beginAdventureGroup(create('ku-maze',3),100);
 assert.equal(activeAdventureGroup(s)?.playerIds.length,3);
 assert.equal(adventureOperator(s)?.id,'p1');
 for(const [step,expected] of [[1,'p2'],[2,'p3'],[3,'p1'],[4,'p2']] as const){
  s=advanceAdventureStep(s,42,0,step);
  assert.equal(adventureOperator(s)?.id,expected);
 }
 assert.equal(advanceAdventureStep(s,42,0,4),s);
 assert.equal(advanceAdventureStep(s,99,0,5),s);
 assert.equal(finishAdventureGroup(s,42,0,{challengesCompleted:5,totalChallenges:5},200),s);
 s=advanceAdventureStep(s,42,0,5);
 s=finishAdventureGroup(s,42,0,{challengesCompleted:5,totalChallenges:5,hintsUsed:1},200);
 assert.equal(s.phase,'complete');assert.equal(s.results.coop.completed,5);assert.deepEqual(adventureWinners(s),[]);
});
test('two teams share separate five-order runs with rotating operators and fair ranking',()=>{
 let s=create('ku-potions',4);
 assert.deepEqual(s.groups.map(g=>g.playerIds),[['p1','p3'],['p2','p4']]);
 s=finish(s,1,1);assert.equal(s.groupIndex,1);assert.equal(s.phase,'ready');assert.equal(s.step,0);
 assert.equal(advanceAdventureStep(s,42,0,1),s);
 s=finish(s,1,0);assert.deepEqual(adventureWinners(s),['team-1']);
});
test('bridge race adds transparent penalties; precision ignores speed and allows ties',()=>{
 let s=finish(create('ku-bridge'),1,1,10000);
 assert.equal(s.results.p1.penaltyMs,25000);
 s=finish(s,0,0,20000);assert.deepEqual(adventureWinners(s),['p2']);
 let p=finish(create('ku-radar'),0,1,90000);p=finish(p,0,1,10000);
 assert.equal(compareAdventureResults('ku-radar',p.results.p1,p.results.p2),0);assert.equal(adventureWinners(p).length,2);
});
test('same seed and bridge mode reproduce choices, values and challenge identity',()=>{
 for(let i=0;i<6;i++)for(const mode of ['aventura','desafio'] as const){
  const a=generateBridgeStep(i,mode,arenaRng(42+i)),b=generateBridgeStep(i,mode,arenaRng(42+i));
  assert.deepEqual(a,b);assert.equal(new Set(a.choices).size,3);assert.ok(a.choices.includes(a.answer));
 }
});
