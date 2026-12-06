import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { planCatalog, buildCatalog, isReleased } from './build-musika-catalog.mjs';
const root=resolve(import.meta.dirname,'..');
const registry=()=>JSON.parse(readFileSync(join(root,'docs/musika/catalog/editorial-v1.json'),'utf8'));
const tempRoot=()=>{const r=mkdtempSync(join(tmpdir(),'musika-catalog-'));cpSync(join(root,'docs/musika'),join(r,'docs/musika'),{recursive:true});return r;};
const readJson=(root,path)=>JSON.parse(readFileSync(join(root,path),'utf8'));

test('editorial sources, original bytes and versioned catalogue resources validate',()=>{
  const plan=planCatalog(root);
  assert.ok(plan.resources.length>=14);
  assert.equal(new Set(plan.resources.map(x=>x.resource.id)).size,plan.resources.length);
  for(const item of plan.resources){
    const r=item.resource;
    assert.equal(r.asset.sha256,createHash('sha256').update(item.bytes).digest('hex'));
    assert.equal(r.asset.sizeBytes,item.bytes.length);
    assert.ok(r.asset.url.includes('/r'+r.revision+'-'+r.asset.sha256));
  }
  assert.ok(plan.resources.filter(x=>x.resource.source.upstreamReview==='verified').length>=8);
});
test('release requires documented QA and explicit commercial rights',()=>{
  const data=registry(),item=data.resources.find(x=>x.state==='candidate');
  assert.ok(item);assert.equal(isReleased(item),false);
  item.state='released';assert.throws(()=>planCatalog(root,data),/release blocked/);
  const review={status:'passed',reviewer:'test-fixture',date:'2026-12-06',evidence:'Synthetic gate test; not an actual review',assetBlob:item.assetBlob,revision:item.revision};
  item.review={rights:review,technical:review,pedagogical:review};
  assert.equal(isReleased(item),false);
  Object.assign(item.rights,{commercialUse:true,redistribution:true,adaptations:true});
  assert.equal(isReleased(item),true);
  assert.equal(planCatalog(root,data).resources.find(x=>x.resource.id===item.id).resource.state,'released');
  item.review.technical={status:'pending'};
  assert.throws(()=>planCatalog(root,data),/release blocked/);
});
test('release build excludes candidate files even after a preview build',()=>{
  const temp=tempRoot();
  try{
    const preview=buildCatalog(temp,{preview:true});
    const p=readJson(temp,'public/musika/catalog/v1/preview.json');
    assert.equal(p.mode,'preview');assert.equal(p.resources.length,preview.released+preview.candidates);
    const candidate=p.resources.find(x=>x.state==='candidate');assert.ok(candidate);
    assert.ok(existsSync(join(temp,'public'+candidate.asset.url)));
    const released=buildCatalog(temp,{preview:false}),m=readJson(temp,'public/musika/catalog/v1/index.json');
    assert.equal(m.mode,'released');assert.equal(m.resources.length,released.released);assert.ok(m.resources.every(x=>x.state==='released'));
    assert.equal(existsSync(join(temp,'public'+candidate.asset.url)),false);
    assert.equal(existsSync(join(temp,'public/musika/catalog/v1/preview.json')),false);
    assert.equal(existsSync(join(temp,'public/musika/pilot')),false);
  }finally{rmSync(temp,{recursive:true,force:true});}
});
test('changed bytes and duplicate identifiers fail closed',()=>{
  const temp=tempRoot();
  try{
    const data=registry(),item=data.resources[0];
    writeFileSync(join(temp,item.assetPath),Buffer.from('altered bytes'));
    assert.throws(()=>planCatalog(temp,data),/checksum/);
    const duplicate=registry();duplicate.resources.push({...duplicate.resources[0]});
    assert.throws(()=>planCatalog(root,duplicate),/duplicate resource/);
  }finally{rmSync(temp,{recursive:true,force:true});}
});
