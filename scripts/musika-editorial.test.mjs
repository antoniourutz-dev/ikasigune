import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { applyEditorialChange, summary } from './musika-editorial.mjs';
import { isReleased, planCatalog } from './build-musika-catalog.mjs';
const root=resolve(import.meta.dirname,'..');
const registry=()=>JSON.parse(readFileSync(resolve(root,'docs/musika/catalog/editorial-v1.json'),'utf8'));
const idOf=r=>({id:r.id,revision:r.revision,assetBlob:r.assetBlob});
const review={status:'passed',reviewer:'test-fixture',date:'2026-12-06',evidence:'Synthetic workflow test, not a real decision'};
const fullReview=r=>({...idOf(r),review:{rights:review,technical:review,pedagogical:review},rights:{commercialUse:true,redistribution:true,adaptations:true,territory:'ES/EU'}});
function nextVersion(data){const parts=data.catalogVersion.split('.').map(Number);return parts[0]+'.'+parts[1]+'.'+(parts[2]+1);}
test('editorial intake cannot release or overwrite entries',()=>{
 const data=registry(),r=data.resources[0],entry={...r,id:'test-new',state:'released'};
 assert.throws(()=>applyEditorialChange(data,'intake',{catalogVersion:nextVersion(data),resources:[entry]}),/cannot approve/);
 assert.throws(()=>applyEditorialChange(data,'intake',{catalogVersion:nextVersion(data),resources:[r]}),/Duplicate/);
});
test('review is revision-bound and release is explicit, versioned and all-or-nothing',()=>{
 const data=registry(),r=data.resources.find(r=>r.state==='candidate'),version=nextVersion(data);
 assert.ok(r);
 assert.throws(()=>applyEditorialChange(data,'release',{catalogVersion:version,resources:[idOf(r)]}),/blocked/);
 assert.throws(()=>applyEditorialChange(data,'review',{resources:[{...fullReview(r),revision:r.revision+1}]}),/Stale/);
 assert.throws(()=>applyEditorialChange(data,'review',{resources:[{...fullReview(r),rights:{commercialUse:true}}]}),/Explicit compatible rights/);
 const reviewed=applyEditorialChange(data,'review',{resources:[fullReview(r)]});
 assert.equal(reviewed.resources.find(x=>x.id===r.id).state,'candidate');
 assert.equal(summary(reviewed).ready,summary(data).ready+1);
 const released=applyEditorialChange(reviewed,'release',{catalogVersion:version,resources:[idOf(r)]});
 const approved=released.resources.find(x=>x.id===r.id);
 assert.ok(isReleased(approved));assert.equal(data.resources.find(x=>x.id===r.id).state,'candidate');
 planCatalog(root,released);
 approved.assetBlob='0'.repeat(40);
 assert.equal(isReleased(approved),false);
});
test('withdrawal removes release eligibility and retains explicit reason',()=>{
 const data=registry(),r=data.resources.find(r=>r.state==='candidate');
 const out=applyEditorialChange(data,'withdraw',{catalogVersion:nextVersion(data),resources:[{...idOf(r),reason:'Test only',reviewer:'test-fixture',date:'2026-12-06'}]});
 const removed=out.resources.find(x=>x.id===r.id);
 assert.equal(removed.state,'withdrawn');assert.equal(removed.withdrawal.assetBlob,r.assetBlob);
 assert.throws(()=>applyEditorialChange(out,'release',{catalogVersion:nextVersion(out),resources:[idOf(r)]}),/Only candidates/);
});
