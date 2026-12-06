import assert from 'node:assert/strict';
import test from 'node:test';
import { SOURCE_CONTEXTS, MATCHED_NOMINAL_CONTEXT_COUNT, contextFor, filledContext, transformationFor, constructionFor, resolveCatalogItem } from './catalogContexts';
import { buildCatalogGameRounds, buildCatalogSummitRounds, catalogPresentation } from './catalogGameAdapter';
import { checkCatalogAnswer, getDeclension, normalizeAnswer } from './hitzbiraCatalog';
import { applyReviewAttempt, emptyReview, normalizeReview, getRecommendations, reviewSkills } from './biraReviewStore';
import { buildTximistaPrompt } from './memoryAndArcadeEngine';

const known=(id:string)=>{const item=resolveCatalogItem(id);assert.ok(item,id);return item;};

test('all 462 original context templates are unique and resolve to the exact source form',()=>{
  assert.equal(SOURCE_CONTEXTS.length,462);
  assert.equal(new Set(SOURCE_CONTEXTS.map(c=>c.id)).size,462);
  assert.equal(SOURCE_CONTEXTS.filter(c=>c.id.startsWith('aux:')).length,438);
  assert.equal(SOURCE_CONTEXTS.filter(c=>c.id.startsWith('synthetic:')).length,24);
  for(const c of SOURCE_CONTEXTS){
    const item=known(c.id);
    assert.equal(item.answer,c.sourceForm);
    assert.equal(c.template.split('____').length,2);
    assert.equal(contextFor(item)?.template,c.template);
    assert.ok(!filledContext(item,c).includes('____'));
    const chunks=constructionFor(item);
    if(chunks)assert.equal(normalizeAnswer(chunks.join(' ')),normalizeAnswer(filledContext(item,c)));
  }
  assert.ok(MATCHED_NOMINAL_CONTEXT_COUNT>0);
  assert.equal(contextFor(known('decl:etxe:NON:sg'))?.template,'Aita ____ dago.');
});

test('transformations keep the same roles or case and use a recorded different form',()=>{
  const past=known('aux:0|1|ni');
  const pair=transformationFor(past);
  assert.equal(pair?.from.id,'aux:0|0|ni');
  assert.equal(pair?.from.answer,'naiz');
  assert.equal(pair?.to.answer,'nintzen');
  const noun=known('decl:etxe:NON:pl');
  const nominal=transformationFor(noun);
  assert.equal(nominal?.from.id,'decl:etxe:NON:sg');
  assert.equal(nominal?.from.answer,'etxean');
  assert.equal(nominal?.to.answer,'etxeetan');
  for(const c of SOURCE_CONTEXTS){
    const item=known(c.id),p=transformationFor(item);
    if(p){assert.equal(p.to.id,item.id);assert.ok(!checkCatalogAnswer(item,p.from.answer));assert.ok(resolveCatalogItem(p.from.id));}
  }
});

test('contextual games preserve single valid choices and keep grammatical cues',()=>{
  const scopes=[['kostaldea','declension'],['basoa','aux'],['plaza','declension'],['plaza','aux'],['gailurra','aux']] as const;
  for(const [world,kind] of scopes){
    const rounds=buildCatalogGameRounds(world,kind,6,{allowPilot:true,contextual:true,rng:()=>0.42});
    assert.equal(rounds.length,6);
    assert.ok(rounds.some(r=>contextFor(r.item)),world+' '+kind);
    for(const r of rounds){
      assert.equal(r.options.filter(o=>checkCatalogAnswer(r.item,o)).length,1);
      const view=catalogPresentation(r.item,'es');
      if(view.context)assert.equal(view.sentenceBefore+'____'+view.sentenceAfter,view.context.template);
    }
  }
  const summit=buildCatalogSummitRounds(6,{allowPilot:true,contextual:true,rng:()=>0.42});
  assert.equal(summit.length,6);
  assert.ok(summit.some(r=>contextFor(r.catalogItem)));
  const arcade=buildTximistaPrompt('es',()=>0.3,new Set(),true);
  assert.ok(arcade.catalogItem);
  assert.equal(arcade.correctOption,arcade.catalogItem.answer);
  assert.ok(contextFor(arcade.catalogItem));
});

test('errors create an exact source-form recommendation and require two later correct attempts',()=>{
  const item=known('aux:3|0|hura|zuri|nik');
  let s=emptyReview();
  s=applyReviewAttempt(s,item,true,'basoa',1);
  assert.equal(s.entries.length,0);
  s=applyReviewAttempt(s,item,false,'basoa',2);
  assert.equal(s.entries.length,1);
  assert.equal(s.entries[0].misses,1);
  assert.equal(getRecommendations(s)[0].item.answer,'dizut');
  assert.match(reviewSkills(s)[0].skill,/NOR-NORI-NORK/);
  s=applyReviewAttempt(s,item,true,'laboratory',3);
  assert.equal(s.entries[0].correctStreak,1);
  assert.equal(s.entries[0].origin,'basoa');
  s=applyReviewAttempt(s,item,false,'laboratory',4);
  assert.equal(s.entries[0].correctStreak,0);
  assert.equal(s.entries[0].misses,2);
  s=applyReviewAttempt(s,item,true,'laboratory',5);
  s=applyReviewAttempt(s,item,true,'laboratory',6);
  assert.equal(getRecommendations(s).length,0);
});

test('review storage rejects unknown IDs, old source revisions, and malformed entries',()=>{
  const item=known('decl:etxe:NON:sg');
  const s=applyReviewAttempt(emptyReview(),item,false,'kostaldea',1);
  assert.deepEqual(normalizeReview({...s,sourceCommit:'old'}),emptyReview());
  assert.equal(normalizeReview({...s,entries:[...s.entries,{...s.entries[0],id:'unknown'},{...s.entries[0],misses:-2}]}).entries.length,1);
  assert.equal(resolveCatalogItem('decl:%GG:NON:sg'),undefined);
  assert.equal(resolveCatalogItem('decl:etxe:NON:bogus'),undefined);
  assert.equal(getDeclension('etxe','NON','sg')?.id,item.id);
});
