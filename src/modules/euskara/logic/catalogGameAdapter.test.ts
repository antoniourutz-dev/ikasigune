import assert from 'node:assert/strict';
import test from 'node:test';
import { buildCatalogGameRounds, buildCatalogSummitRounds, gamePool, type CatalogGameKind } from './catalogGameAdapter';
import { buildChoiceRounds } from './catalogChoiceCore.js';
import { AUXILIARY_FORMS, DECLENSION_MODELS, SYNTHETIC_FORMS, checkCatalogAnswer, normalizeAnswer, findAuxiliary, getDeclension } from './hitzbiraCatalog';
import { buildTximistaPrompt } from './memoryAndArcadeEngine';
import type { EuskaraLevelId, EuskaraWorldId } from '../types';

function seeded(seed:number) {
  return () => {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}

const cases: [EuskaraWorldId,CatalogGameKind,EuskaraLevelId][] = [
  ['kostaldea','declension','hasiberriak'],
  ['basoa','aux','hasiberriak'],
  ['basoa','aux','esploratzaileak'],
  ['basoa','aux','bidelariak'],
  ['plaza','declension','adituak'],
  ['plaza','aux','adituak'],
  ['gailurra','aux','maisuak'],
];

test('catalog source IDs are unique and known forms are retrieved rather than invented',()=>{
  assert.equal(AUXILIARY_FORMS.length,1867);
  assert.equal(new Set(AUXILIARY_FORMS.map(r=>r.id)).size,1867);
  assert.equal(SYNTHETIC_FORMS.length,144);
  assert.equal(new Set(SYNTHETIC_FORMS.map(r=>r.id)).size,144);
  assert.equal(DECLENSION_MODELS.length,60);
  assert.equal(getDeclension('etxe','NON','sg')?.answer,'etxean');
  assert.equal(getDeclension('Ane','NOR','sg'),undefined);
  assert.equal(getDeclension('Ane','NOR','fixed')?.answer,'Ane');
  assert.equal(findAuxiliary('3|0|hura|zuri|nik')?.form,'dizut');
});

for (const [world,kind,level] of cases) {
  test(world+' / '+kind+' / '+level+' produces distinct, source-backed questions only by explicit opt-in',()=>{
    assert.deepEqual(buildCatalogGameRounds(world,kind,6,{level}),[]);
    const pool=gamePool(world,kind,{allowPilot:true,level});
    const byPrompt=new Map<string,(typeof pool)[number]>();
    for(const item of pool) {
      const key=JSON.stringify([item.label,item.kind,item.promptParts]);
      const previous=byPrompt.get(key);
      if(previous) assert.ok(checkCatalogAnswer(previous,item.answer),'ambiguous source prompt: '+key);
      byPrompt.set(key,item);
    }
    const exhaustive=buildChoiceRounds(pool,pool.length,seeded(777),normalizeAnswer,checkCatalogAnswer);
    assert.ok(exhaustive.length>=6);
    function verify(r: (typeof exhaustive)[number]) {
      assert.equal(r.item.editorialState,'pilot_unreviewed');
      assert.ok(r.item.sourceCommit);
      assert.equal(r.options.length,4);
      assert.equal(new Set(r.options.map(normalizeAnswer)).size,4);
      assert.equal(r.options.filter(v=>checkCatalogAnswer(r.item,v)).length,1);
      assert.ok(r.options.includes(r.item.answer));
      for(const variant of r.item.variants) assert.ok(checkCatalogAnswer(r.item,variant));
    }
    exhaustive.forEach(verify);
    for(let i=0;i<100;i++){
      const rounds=buildCatalogGameRounds(world,kind,6,{allowPilot:true,level,rng:seeded(i)});
      assert.equal(rounds.length,6);
      assert.equal(new Set(rounds.map(r=>r.item.id)).size,6);
      rounds.forEach(verify);
      if(world==='gailurra') {
        const modes=rounds.map(r=>Number(findAuxiliary(r.item.id.slice(4))?.m));
        for(const family of [[2,3,4],[5,6,7],[8,9]]) {
          assert.equal(modes.filter(m=>family.includes(m)).length,2);
        }
      }
    }
  });
}

test('summit adapts shared answers to the existing game contract without losing provenance',()=>{
  const rounds=buildCatalogSummitRounds(6,{allowPilot:true,rng:seeded(42)});
  assert.equal(rounds.length,6);
  for (const r of rounds) {
    assert.equal(r.correctForm,r.catalogItem.answer);
    assert.equal(r.id,r.catalogItem.id);
    assert.equal(r.options.filter(o=>checkCatalogAnswer(r.catalogItem,o)).length,1);
  }
});

test('arcade uses the shared catalog for grammar buckets and respects recently asked IDs',()=>{
  for (const [bucket,prefix] of [[0,'decl:'],[1,'aux:']] as const) {
    const makeRng=()=>{const r=seeded(123);let first=true;return ()=>{if(first){first=false;return (bucket+0.1)/4;}return r();};};
    const first=buildTximistaPrompt('es',makeRng(),new Set(),true);
    assert.ok(first.id.startsWith(prefix));
    const second=buildTximistaPrompt('es',makeRng(),new Set([first.id]),true);
    assert.ok(second.id.startsWith(prefix));
    assert.notEqual(first.id,second.id);
    assert.equal(first.options.filter(o=>o===first.correctOption).length,1);
    const legacy=buildTximistaPrompt('es',makeRng());
    assert.ok(!legacy.id.startsWith('decl:')&&!legacy.id.startsWith('aux:'));
  }
});
