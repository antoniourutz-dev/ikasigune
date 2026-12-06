import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, rmSync, realpathSync } from 'node:fs';
import { resolve, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const ROOT_PATH='/musika/audio/v1';
const MAX_BYTES=2*1024*1024;
const ID=/^[a-z0-9][a-z0-9-]{0,79}$/;
const HEX=/^[a-f0-9]{40}$/;
const QA=['rights','technical','pedagogical'];
const check=(x,m)=>{if(!x)throw new Error(m);};
const str=x=>typeof x==='string'&&x.trim().length>0;
const https=x=>{try{const u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}};
const loc=x=>x&&['es','eu','en'].every(k=>str(x[k]));
const hash=(a,b)=>createHash(a).update(b).digest('hex');
const git=b=>hash('sha1',Buffer.concat([Buffer.from('blob '+b.length+'\0'),b]));
export function releasedAudio(r){
 return r.state==='released'&&QA.every(k=>r.review?.[k]?.status==='passed'&&str(r.review[k].reviewer)&&/^\d{4}-\d\d-\d\d$/.test(r.review[k].date||'')&&str(r.review[k].evidence)&&r.review[k].assetBlob===r.assetBlob&&r.review[k].revision===r.revision)&&['CC0-1.0','CC-BY-4.0','Public-Domain'].includes(r.rights?.license)&&r.rights.commercialUse===true&&r.rights.redistribution===true&&r.rights.adaptations===true&&r.rights.territory==='ES/EU';
}
function validHeader(bytes,format){
 const head=bytes.subarray(0,4).toString('ascii');
 if(format==='wav')return head==='RIFF'&&bytes.subarray(8,12).toString('ascii')==='WAVE';
 if(format==='flac')return head==='fLaC';
 if(format==='ogg')return head==='OggS';
 return format==='mp3'&&(bytes.subarray(0,3).toString('ascii')==='ID3'||bytes[0]===255&&(bytes[1]&224)===224);
}
export function planAudio(root=ROOT,registry=JSON.parse(readFileSync(resolve(root,'docs/musika/audio/editorial-v1.json'),'utf8'))){
 check(registry.schemaVersion===1&&/^\d+\.\d+\.\d+$/.test(registry.catalogVersion)&&Array.isArray(registry.resources)&&registry.resources.length<=2000,'Invalid audio registry');
 const ids=new Set(),digests=new Set();
 const assets=registry.resources.map(r=>{
  const tag=r.id+': ';
  check(ID.test(r.id)&&ID.test(r.group)&&!ids.has(r.id)&&Number.isSafeInteger(r.revision)&&r.revision>=1&&['candidate','released','withdrawn'].includes(r.state),tag+'invalid identity');ids.add(r.id);
  check(loc(r.title)&&['strings','woodwind','brass','percussion','environmental','listening','basque','keyboard'].includes(r.category)&&['instrument_sample','field_recording','performance_excerpt'].includes(r.kind)&&['wav','ogg','mp3','flac'].includes(r.format),tag+'invalid audio metadata');
  if(r.kind==='instrument_sample')check(str(r.articulation)&&((r.note===undefined&&r.midi===undefined)||(str(r.note)&&Number.isInteger(r.midi)&&r.midi>=0&&r.midi<=127)),tag+'invalid sample metadata');
  if(r.kind==='performance_excerpt')check(loc(r.prompt),tag+'missing listening prompt');
  check(r.assetPath==='docs/musika/audio/assets/'+r.id+'.'+r.format&&HEX.test(r.assetBlob)&&r.source?.blob===r.assetBlob&&HEX.test(r.source.revision)&&str(r.source.repository)&&str(r.source.path)&&https(r.source.url),tag+'invalid source');
  check(r.rights&&['CC0-1.0','CC-BY-4.0','Public-Domain'].includes(r.rights.license)&&str(r.rights.creator)&&str(r.rights.changes)&&https(r.rights.evidence)&&https(r.rights.licenseUrl),tag+'invalid rights');
  for(const k of QA){const v=r.review?.[k];check(v&&['pending','passed','failed'].includes(v.status),tag+'invalid review');if(v.status!=='pending')check(str(v.reviewer)&&str(v.evidence)&&/^\d{4}-\d\d-\d\d$/.test(v.date||'')&&v.assetBlob===r.assetBlob&&v.revision===r.revision,tag+'stale review');}
  if(r.state==='released')check(releasedAudio(r),tag+'release blocked');
  const path=realpathSync(resolve(root,r.assetPath)),rel=relative(realpathSync(resolve(root,'docs/musika/audio/assets')),path);
  check(rel!==''&&rel!=='..'&&!rel.startsWith('..'+sep)&&!rel.startsWith(sep),tag+'unsafe path');
  const bytes=readFileSync(path),sha256=hash('sha256',bytes);
  check(bytes.length>0&&bytes.length<=MAX_BYTES&&git(bytes)===r.assetBlob&&validHeader(bytes,r.format),tag+'invalid audio bytes or checksum');
  check(!digests.has(sha256),tag+'duplicate asset');digests.add(sha256);
  const assetKey=(r.state==='released'?'assets':'preview-assets')+'/'+r.id+'/r'+r.revision+'-'+sha256+'.'+r.format;
  const {id,revision,state,group,category,kind,title,format,note,midi,articulation,dynamic,pitchLabel,prompt}=r;
  return {bytes,entry:{id,revision,state,group,category,kind,title,format,note,midi,articulation,dynamic,pitchLabel,prompt,source:{url:r.source.url,creator:r.rights.creator,license:r.rights.license,licenseUrl:r.rights.licenseUrl,evidence:r.rights.evidence,changes:r.rights.changes},asset:{key:assetKey,sha256,sizeBytes:bytes.length}}};
 });
 return {catalogVersion:registry.catalogVersion,assets};
}
export function validateExternalBase(value){
 if(!value)return '';
 const u=new URL(value);
 check(u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!u.hash,'Audio storage requires a clean HTTPS base URL');
 return u.href.replace(/\/+$/,'');
}
function emitFiles(root,items){for(const item of items){const p=resolve(root,item.entry.asset.key);mkdirSync(dirname(p),{recursive:true});writeFileSync(p,item.bytes);}}
export function buildAudio(root=ROOT,{preview=false,externalBase=''}={}){
 const plan=planAudio(root),base=validateExternalBase(externalBase),out=resolve(root,'public'+ROOT_PATH);
 const published=plan.assets.filter(a=>a.entry.state==='released'),candidates=plan.assets.filter(a=>a.entry.state==='candidate');
 rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
 // The public manifest contains no candidate paths. Preview candidates always stay same-origin.
 const index=(mode,items,name)=>writeFileSync(resolve(out,name),JSON.stringify({schemaVersion:1,catalogVersion:plan.catalogVersion,mode,resources:items.map(x=>x.entry)})+'\n');
 index('released',published,'index.json');
 if(!base||preview)emitFiles(out,published);
 if(preview){emitFiles(out,candidates);index('preview',[...published,...candidates],'preview.json');}
 return {released:published.length,candidates:candidates.length,bytes:plan.assets.reduce((n,a)=>n+a.bytes.length,0),external:!!base,preview};
}
export function exportAudio(root=ROOT){
 const p=planAudio(root),released=p.assets.filter(a=>a.entry.state==='released'),dir=resolve(root,'dist-musika-audio');
 // Dedicated generated output only; do not upload or mutate an external account here.
 rmSync(dir,{recursive:true,force:true});mkdirSync(dir,{recursive:true});emitFiles(dir,released);
 writeFileSync(resolve(dir,'upload-manifest.json'),JSON.stringify({version:p.catalogVersion,files:released.map(x=>({key:x.entry.asset.key,sha256:x.entry.asset.sha256,sizeBytes:x.bytes.length,format:x.entry.format,cacheControl:'public, max-age=31536000, immutable'}))},null,2)+'\n');
 return {exported:released.length,folder:dir};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{console.log('Musika audio:',process.argv.includes('--export')?exportAudio():process.argv.includes('--check')?{validated:planAudio().assets.length}:buildAudio(ROOT,{preview:process.argv.includes('--preview')||process.env.VITE_MUSIKA_CATALOG_PREVIEW==='1',externalBase:process.env.VITE_MUSIKA_AUDIO_BASE_URL||''}));}catch(e){console.error(e);process.exitCode=1;}
}
