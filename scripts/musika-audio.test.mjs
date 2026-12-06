import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { planAudio,buildAudio,exportAudio,validateExternalBase } from './build-musika-audio.mjs';
const root=resolve(import.meta.dirname,'..');
test('audio editorial bytes and sources are validated',()=>{
 const p=planAudio(root);assert.equal(p.assets.length,31);
 assert.equal(p.assets.filter(x=>x.entry.kind==='instrument_sample').length,24);
 assert.equal(p.assets.filter(x=>x.entry.kind==='field_recording').length,5);
 assert.equal(p.assets.filter(x=>x.entry.kind==='performance_excerpt').length,2);
});
test('audio release fails closed and external export excludes candidates',()=>{
 const r=JSON.parse(readFileSync(join(root,'docs/musika/audio/editorial-v1.json'),'utf8'));r.resources[0].state='released';
 assert.throws(()=>planAudio(root,r),/release blocked/);
 const temp=mkdtempSync(join(tmpdir(),'musika-audio-'));
 try{cpSync(join(root,'docs/musika/audio'),join(temp,'docs/musika/audio'),{recursive:true});
  const p=buildAudio(temp,{preview:true});assert.equal(p.candidates,31);
  assert.ok(existsSync(join(temp,'public/musika/audio/v1/preview.json')));
  const release=buildAudio(temp,{preview:false,externalBase:'https://example.com/bucket'});assert.equal(release.released,0);
  assert.equal(existsSync(join(temp,'public/musika/audio/v1/preview-assets')),false);
  assert.equal(exportAudio(temp).exported,0);
 }finally{rmSync(temp,{recursive:true,force:true});}
 assert.throws(()=>validateExternalBase('http://example.com'));
 assert.throws(()=>validateExternalBase('https://example.com/?secret=1'));
});
