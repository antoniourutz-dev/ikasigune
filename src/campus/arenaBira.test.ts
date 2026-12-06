import test from 'node:test';
import assert from 'node:assert/strict';
import { BIRA_RULES,BIRA_LEVELS,applyBiraEvent,beginBiraHeat,biraOperator,biraWinners,createBiraSession,finishBiraHeat,compareBiraReports,type BiraArenaId } from './arena/biraSession';
import { ARENA_CATALOG } from './arena/arenaCatalog';
import { buildDeclensionRounds,buildVerbRounds,buildSentenceRounds,buildVocabQuizRounds,atOrBelowBiraLevel,createSeededRng } from '../modules/euskara/logic/euskaraEngine';
import { buildMemoryDeck,buildTximistaPrompt,buildBertsoRounds } from '../modules/euskara/logic/memoryAndArcadeEngine';
import { VOCABULARY_BANK } from '../modules/euskara/data/vocabulary';
import { DECLENSION_CHALLENGES,VERB_DRILLS } from '../modules/euskara/data/grammarAndReadings';
import { ADVANCED_VERB_DRILLS,BERTSO_CHALLENGES,CONNECTOR_CHALLENGES,C1_IDIOMS_AND_SYNONYMS,WORD_SEARCH_THEMES } from '../modules/euskara/data/c1AndWorldsContent';
import { generateWordSearchGrid } from '../modules/euskara/logic/wordSearchEngine';
const players=[{name:'A',avatarId:1},{name:'B',avatarId:2},{name:'C',avatarId:3},{name:'D',avatarId:4}];
const create=(gameId:BiraArenaId,n=2,level:typeof BIRA_LEVELS[number]='hasiberriak')=>createBiraSession({gameId,seed:42,level,language:'es',players:players.slice(0,n)})!;
const rng=(tag='test')=>createSeededRng('arena-test:'+tag);
test('Bira exposes eight original games with compatible levels and participants',()=>{
 assert.deepEqual(ARENA_CATALOG.filter(g=>g.kind==='basque').map(g=>g.id),Object.keys(BIRA_RULES));
 assert.equal(create('bira-rhyme',2,'hasiberriak'),null);
 assert.ok(create('bira-rhyme',2,'bidelariak'));
 assert.equal(create('bira-sentence',2,'maisuak'),null);
 assert.equal(create('bira-lightning',4),null);
 assert.ok(create('bira-river',4));
});
test('shared boards rotate after each attempt and credit only the active participant',()=>{
 for(const id of ['bira-memory','bira-search'] as const){
  let s=beginBiraHeat(create(id,3),100);
  s=applyBiraEvent(s,42,0,{kind:'attempt',index:1,success:true});
  assert.equal(s.points.p1,1);assert.equal(biraOperator(s)?.id,'p2');
  assert.equal(applyBiraEvent(s,42,0,{kind:'attempt',index:1,success:true}),s);
  s=applyBiraEvent(s,42,0,{kind:'attempt',index:2,success:false});
  assert.equal(biraOperator(s)?.id,'p3');
  const report={mode:BIRA_RULES[id].game,correct:6,total:6};
  assert.equal(finishBiraHeat(s,42,0,report,200),s);
  for(let i=3;i<=7;i++)s=applyBiraEvent(s,42,0,{kind:'attempt',index:i,success:true});
  s=finishBiraHeat(s,42,0,report,200);
  assert.equal(s.phase,'complete');assert.equal(Object.values(s.points).reduce((a,b)=>a+b,0),6);
  assert.deepEqual(biraWinners(s),['p1']);
 }
});
test('co-op sentence and verb relay rotate without individual academic result',()=>{
 for(const id of ['bira-sentence','bira-river'] as const){
  let s=beginBiraHeat(create(id,4),100);
  for(let i=1;i<=5;i++){s=applyBiraEvent(s,42,0,{kind:'round',index:i});assert.equal(biraOperator(s)?.id,'p'+(i%4+1));}
  assert.equal(applyBiraEvent(s,99,0,{kind:'round',index:6}),s);
  s=finishBiraHeat(s,42,0,{mode:BIRA_RULES[id].game,correct:4,total:5},200);
  assert.equal(s.phase,'complete');assert.deepEqual(biraWinners(s),[]);
 }
});
test('duel heat isolation and fair ranking: accuracy before speed, original sprint points',()=>{
 let s=beginBiraHeat(create('bira-bridge'),100);
 const report={mode:'kaia-zubia' as const,correct:4,total:5};
 assert.equal(finishBiraHeat(s,99,0,report,200),s);
 s=finishBiraHeat(s,42,0,report,400);
 assert.equal(s.phase,'ready');assert.equal(biraOperator(s)?.id,'p2');
 s=beginBiraHeat(s,500);
 assert.equal(finishBiraHeat(s,42,0,report,600),s);
 s=finishBiraHeat(s,42,1,{...report,correct:3},600);
 assert.deepEqual(biraWinners(s),['p1']);
 assert.ok(compareBiraReports('bira-lightning',{mode:'tximista-arcade',correct:5,total:7,tximistaScore:140,elapsedMs:60000},{mode:'tximista-arcade',correct:6,total:8,tximistaScore:120,elapsedMs:60000})<0);
});
test('all Arena vocabulary targets and distractors respect the level ceiling and use native IDs',()=>{
 for(const level of BIRA_LEVELS){
  const ids=new Set(atOrBelowBiraLevel(VOCABULARY_BANK,level).map(v=>v.id));
  const rounds=buildVocabQuizRounds({level,count:6,rng:rng(level),strictLevel:true});
  assert.equal(rounds.length,6);
  assert.equal(rounds[0].entry.level,level);
  for(const round of rounds){assert.ok(ids.has(round.entry.id));assert.equal(round.options.length,4);assert.ok(round.options.every(v=>ids.has(v.id)));assert.equal(new Set(round.options.map(v=>v.es)).size,4);assert.equal(new Set(round.options.map(v=>v.eu)).size,4);}
  for(const lang of ['es','en'] as const){
   const deck=buildMemoryDeck(level,lang,6,rng(level),true);
   assert.equal(deck.length,12);assert.equal(new Set(deck.map(c=>c.pairId)).size,6);
   assert.ok(deck.every(c=>ids.has(c.pairId)));
   assert.deepEqual(deck,buildMemoryDeck(level,lang,6,rng(level),true));
  }
 }
});
test('seeded declensions, verbs, sentences and rhymes never exceed selected level',()=>{
 for(const level of BIRA_LEVELS){
  for(const rounds of [buildDeclensionRounds(level,6,rng(level),true),buildVerbRounds(level,6,rng(level),true),buildSentenceRounds(level,5,rng(level),true)]){
   assert.ok(rounds.length>=4);
   assert.ok(rounds.every(r=>BIRA_LEVELS.indexOf(r.level)<=BIRA_LEVELS.indexOf(level)));
  }
  const b=buildBertsoRounds(5,rng(level),level);
  assert.equal(b.length,Math.min(5,atOrBelowBiraLevel(BERTSO_CHALLENGES,level).length));
  assert.deepEqual(b,buildBertsoRounds(5,rng(level),level));
 }
});
test('Tximista has reproducible level-safe sequences even when content is exhausted',()=>{
 for(const level of BIRA_LEVELS){
  const eligible=new Set(atOrBelowBiraLevel([...DECLENSION_CHALLENGES,...VERB_DRILLS,...ADVANCED_VERB_DRILLS,...CONNECTOR_CHALLENGES,...(level==='maisuak'?C1_IDIOMS_AND_SYNONYMS:[])],level).map(x=>x.id));
  const seen=new Set<string>();
  for(let i=0;i<60;i++){
   const a=buildTximistaPrompt('es',rng(level+':'+i),seen,false,level);
   assert.ok(eligible.has(a.id),a.id+' above '+level);assert.ok(a.options.includes(a.correctOption));
   assert.deepEqual(a,buildTximistaPrompt('es',rng(level+':'+i),seen,false,level));
   assert.equal(a.catalogItem,undefined);
   if(seen.size<eligible.size)assert.ok(!seen.has(a.id));
   seen.add(a.id);
  }
 }
});
test('native word search themes have six complete reproducible placements',()=>{
 for(const theme of WORD_SEARCH_THEMES){
  const board=generateWordSearchGrid(theme,9,rng(theme.id));
  assert.equal(board.placements.length,6);
  assert.deepEqual(board,generateWordSearchGrid(theme,9,rng(theme.id)));
  for(const p of board.placements)assert.equal(p.cells.map(c=>board.grid[c.r][c.c]).join(''),p.word);
 }
});
