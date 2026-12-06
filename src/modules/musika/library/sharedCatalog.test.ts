import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sha256 } from './repertoireImport';
import { validateSharedCatalog,loadSharedCatalog,loadSharedPiece,type SharedCatalogResource } from './sharedCatalog';

async function fixture(){
  const bytes=new Uint8Array(readFileSync('docs/musika/catalog/assets/legacy/groove-funk-138.mid'));
  const hash=await sha256(bytes);
  const r:SharedCatalogResource={id:'groove-test',revision:1,state:'released',format:'midi',title:{es:'Funk',eu:'Funk',en:'Funk'},creator:'Google LLC',collections:['modern'],suggestedDifficulty:2,measures:16,notes:410,source:{id:'groove',name:'Groove',url:'https://magenta.withgoogle.com/datasets/groove',revision:'96d298b5ec4b7c5dadcd498a3b50a0204b8c3a85',upstreamReview:'declared'},rights:{license:'CC-BY-4.0',licenseUrl:'https://creativecommons.org/licenses/by/4.0/',attribution:'Google LLC'},review:{rights:'passed',technical:'passed',pedagogical:'passed'},asset:{url:'/musika/catalog/v1/assets/groove-test/r1-'+hash+'.mid',sha256:hash,sizeBytes:bytes.length}};
  const manifest={schemaVersion:1,catalogVersion:'1.0.0',mode:'released',collections:[{id:'modern',name:{es:'Moderna',eu:'Modernoa',en:'Modern'}}],resources:[r]};
  return {bytes,r,manifest};
}
test('shared catalogue index is fetched independently from asset bytes',async()=>{
  const {manifest}=await fixture(),requests:string[]=[];
  const request:typeof fetch=async(input)=>{requests.push(String(input));return new Response(JSON.stringify(manifest));};
  const data=await loadSharedCatalog(false,undefined,request);
  assert.equal(data.resources.length,1);assert.deepEqual(requests,['/musika/catalog/v1/index.json']);
});
test('released index rejects draft content, incomplete review and external file URLs',async()=>{
  const {manifest,r}=await fixture();
  assert.throws(()=>validateSharedCatalog({...manifest,resources:[{...r,state:'candidate'}]}));
  assert.throws(()=>validateSharedCatalog({...manifest,resources:[{...r,review:{...r.review,rights:'pending'}}]}));
  assert.throws(()=>validateSharedCatalog({...manifest,resources:[{...r,asset:{...r.asset,url:'https://example.com/unsafe.mid'}}]}));
});
test('on-demand download verifies exact size and SHA-256 before parsing',async()=>{
  const {bytes,r}=await fixture();
  const request:typeof fetch=async(input)=>{assert.equal(String(input),r.asset.url);return new Response(new Uint8Array(bytes).buffer);};
  const piece=await loadSharedPiece(r,undefined,request);assert.equal(piece.metrics.notes,410);
  const changed=new Uint8Array(bytes);changed[30]^=1;
  await assert.rejects(loadSharedPiece(r,undefined,async()=>new Response(changed.buffer)),/integrity_failure/);
  await assert.rejects(loadSharedPiece(r,undefined,async()=>new Response(new Uint8Array(bytes.length+1).buffer)),/size_limit/);
});
