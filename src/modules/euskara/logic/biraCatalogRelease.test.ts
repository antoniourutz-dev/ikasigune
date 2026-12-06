import test from 'node:test';
import assert from 'node:assert/strict';
import { embeddedRuntimeRows, validateRelease, fetchApprovedRelease, CATALOG_CACHE_KEY, type CatalogRow, type CatalogRelease } from './biraCatalogRelease';

const make=(rev='a'.repeat(40)):CatalogRelease=>({schemaVersion:1,revision:rev,items:JSON.parse(JSON.stringify(embeddedRuntimeRows()))});
const addition=(r:CatalogRelease):CatalogRow=>{
 return {kind:'lab_practice',ordinal:r.items.filter(x=>x.kind==='lab_practice').length,id:'remote-test-reinforce',payload:{
  id:'remote-test-reinforce',version:1,mechanic:'cloze',topic:'izan',title:['Osatu','Completa','Complete'],prompt:['Osatu','Completa','Complete'],hint:['Gogoratu','Recuerda','Recall'],feedback:['Ni naiz','Ni naiz','Ni naiz'],cardId:'izan-singular',format:'fill',fields:[{id:'one',label:'Ni Ane ___.',accepted:['naiz']}],bank:{level:'A1',missionId:'kaixo-bira',role:'reinforce',difficulty:1,competency:'gramatika',concept:'izan',source:['bira:original-test']}
 }};
};
test('snapshot matches the 216 runtime items exported from BIRA-16',()=>{
 const release=make();assert.equal(release.items.length,216);assert.equal(validateRelease(release).items.length,216);
});
test('new optional exercises need no source-code changes; existing content cannot be altered or removed',()=>{
 const r=make();r.items.push(addition(r));assert.equal(validateRelease(r).items.length,217);
 const changed=make();changed.items[0].payload.version=999;assert.throws(()=>validateRelease(changed),/Incompatible/);
 assert.throws(()=>validateRelease(make(),r.items),/Incompatible/);
 const unsafe=make();const x=addition(unsafe);(x.payload.bank as any).role='check';unsafe.items.push(x);assert.throws(()=>validateRelease(unsafe),/Unsupported/);
 const malformed=make();const y=addition(malformed);y.payload.fields=[];malformed.items.push(y);assert.throws(()=>validateRelease(malformed),/Unsupported/);
});
test('remote fetch caches approved release, rejects unpublished/invalid catalog and retains an offline newer catalog',async()=>{
 const map=new Map<string,string>();const storage={getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>{map.set(k,v);}};
 const r=make();r.items.push(addition(r));const config={url:'https://example.supabase.co/',key:'sb_publishable_test',storage};
 const fetcher:typeof fetch=async()=>new Response(JSON.stringify([{revision:r.revision,payload:r}]));
 const approved=await fetchApprovedRelease({...config,fetcher});assert.equal(approved.items.length,217);assert.ok(map.has(CATALOG_CACHE_KEY));
 const offline:typeof fetch=async()=>{throw Error('offline');};
 assert.equal((await fetchApprovedRelease({...config,fetcher:offline})).items.length,217);
 const empty:typeof fetch=async()=>new Response('[]');
 map.clear();await assert.rejects(()=>fetchApprovedRelease({...config,fetcher:empty}),/No approved release/);
 map.set(CATALOG_CACHE_KEY,'invalid');await assert.rejects(()=>fetchApprovedRelease({...config,fetcher:offline}),/offline/);
 map.set(CATALOG_CACHE_KEY,JSON.stringify(r));await assert.rejects(()=>fetchApprovedRelease({...config,key:'sb_secret_example',fetcher:offline}),/Invalid public catalog configuration/);
});

test('approved library articles can extend the foundation release without a new client build',()=>{
 const r=make();const payload={id:'article-test',version:1,kind:'adapted',topic:'science',title:['Haziak','Semillas','Seeds'],summary:['Hazi bat','Una semilla','A seed'],paragraphs:['Hazi bat dugu.'],glosses:[{word:'hazi',meaning:['Landare berri baten hasiera','Semilla','Seed']}],grammarIds:['ukan-edutea']};
 const item:CatalogRow={kind:'library_reading',id:'article-test',ordinal:0,payload};
 r.items.push(item);assert.equal(validateRelease(r).items.length,217);
 for(const invalid of [{...payload,title:['B2 gaia','Tema B2','B2 topic']},{...payload,grammarIds:['unknown']},{...payload,paragraphs:[]},{...payload,sourceUrl:'https://docs.google.com/document/d/private'},{...payload,sourceUrl:'javascript:alert(1)'},{...payload,sourceUrl:'https://www.berria.eus.evil.example/iritzia/x'},{...payload,sourceUrl:'https://user:pass@www.berria.eus/iritzia/x'},{...payload,privateSource:'private-drive-id'}]){
  const other=make();other.items.push({...item,payload:invalid});assert.throws(()=>validateRelease(other),/Unsupported/);
 }
 const ext=make();ext.items.push({...item,payload:{...payload,kind:'external',paragraphs:[],sourceUrl:'https://www.berria.eus/iritzia/bira/example_1_102.html',sourceLabel:'Berria'}});assert.equal(validateRelease(ext).items.length,217);
});

test('grammar detail extends the immutable catalog with a checked model and self-practice',()=>{
 const r=make();const payload={id:'izan-singular',version:1,model:[{form:'Ni → naiz',meaning:['Ni naiz','Yo soy','I am']}],contrastPairs:[{avoid:'Ni da.',use:'Ni naiz.',reason:['Ni naiz','Yo soy','I am']}],practice:{prompt:['Osatu','Completa','Complete'],options:['naiz','da'],correct:0,feedback:['Ni naiz','Yo soy','I am']}};
 const item:CatalogRow={kind:'grammar_detail',id:'izan-singular',ordinal:0,payload};
 r.items.push(item);assert.equal(validateRelease(r).items.length,217);
 for(const invalid of [{...payload,practice:{...payload.practice,correct:9}},{...payload,practice:{...payload.practice,options:['naiz','naiz']}},{...payload,model:[{form:'B2',meaning:['Ni','Yo','I']}]},{...payload,private:'private-source'}]){
 const other=make();other.items.push({...item,payload:invalid});assert.throws(()=>validateRelease(other),/Unsupported/);
 }
 const orphan=make();orphan.items.push({...item,id:'unknown-card',payload:{...payload,id:'unknown-card'}});assert.throws(()=>validateRelease(orphan),/Unsupported/);
});
