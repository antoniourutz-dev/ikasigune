import { createHash } from 'node:crypto';
import { readFileSync, mkdirSync, rmSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { resolve, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const EDITORIAL='docs/musika/catalog/editorial-v1.json';
const ID=/^[a-z0-9][a-z0-9-]{0,79}$/;
const HEX40=/^[a-f0-9]{40}$/;
const MAX_FILE=2*1024*1024,MAX_INDEX=2*1024*1024;
const hash=(algorithm,b)=>createHash(algorithm).update(b).digest('hex');
const gitBlob=b=>hash('sha1',Buffer.concat([Buffer.from('blob '+b.length+'\0'),b]));
const ensure=(condition,message)=>{if(!condition)throw new Error(message);};
const string=v=>typeof v==='string'&&v.trim().length>0;
const https=v=>{try{return new URL(v).protocol==='https:';}catch{return false;}};
const localized=v=>v&&['es','eu','en'].every(k=>string(v[k]));
const reviewKeys=['rights','technical','pedagogical'];
export function isReleased(resource) {
  return resource.state==='released'&&reviewKeys.every(k=>resource.review?.[k]?.status==='passed'&&string(resource.review[k].reviewer)&&/^\d{4}-\d{2}-\d{2}$/.test(resource.review[k].date||'')&&string(resource.review[k].evidence)&&resource.review[k].assetBlob===resource.assetBlob&&resource.review[k].revision===resource.revision)
    &&['CC0-1.0','Public-Domain','CC-BY-4.0'].includes(resource.rights?.license)
    &&resource.rights?.commercialUse===true&&resource.rights?.redistribution===true&&resource.rights?.adaptations===true&&resource.rights?.territory==='ES/EU';
}
function readSafe(root,path){
  ensure(typeof path==='string'&&path.startsWith('docs/musika/')&&!path.includes('\\'),'Unsafe source path: '+path);
  const target=resolve(root,path),rel=relative(resolve(root,'docs/musika'),target);
  ensure(rel!==''&&rel!=='..'&&!rel.startsWith('..'+sep)&&!rel.startsWith(sep),'Source outside editorial directory');
  return readFileSync(target);
}
export function planCatalog(root=ROOT,registry=JSON.parse(readFileSync(resolve(root,EDITORIAL),'utf8'))){
  ensure(registry.schemaVersion===1&&/^\d+\.\d+\.\d+$/.test(registry.catalogVersion),'Invalid catalogue version');
  ensure(Array.isArray(registry.collections)&&Array.isArray(registry.resources)&&registry.resources.length<=5000,'Invalid registry bounds');
  const collections=new Set(),ids=new Set(),assets=new Set();
  for(const c of registry.collections){ensure(ID.test(c.id)&&localized(c.name)&&!collections.has(c.id),'Invalid collection '+c.id);collections.add(c.id);}
  const resources=[];
  for(const r of registry.resources){
    const tag=r.id+': ';
    ensure(ID.test(r.id)&&!ids.has(r.id)&&Number.isSafeInteger(r.revision)&&r.revision>=1,'Invalid or duplicate resource '+r.id);ids.add(r.id);
    ensure(['candidate','released','withdrawn'].includes(r.state)&&['musicxml','midi'].includes(r.format)&&localized(r.title)&&string(r.creator),tag+'invalid metadata');
    ensure(Array.isArray(r.collections)&&r.collections.length&&r.collections.every(c=>collections.has(c))&&new Set(r.collections).size===r.collections.length,tag+'invalid collections');
    ensure([1,2,3].includes(r.suggestedDifficulty)&&Number.isInteger(r.measures)&&r.measures>=1&&Number.isInteger(r.notes)&&r.notes>0,tag+'invalid score metrics');
    ensure(r.source&&ID.test(r.source.id)&&string(r.source.name)&&https(r.source.url)&&HEX40.test(r.source.revision)&&HEX40.test(r.source.originalBlob)&&['verified','declared'].includes(r.source.upstreamReview),tag+'invalid source');
    ensure(r.rights&&['CC0-1.0','Public-Domain','CC-BY-4.0'].includes(r.rights.license)&&https(r.rights.licenseUrl)&&['attribution','composition','edition','recording','territory'].every(k=>string(r.rights[k])),tag+'invalid rights record');
    for(const k of reviewKeys){
      const review=r.review?.[k];ensure(review&&['pending','passed','failed'].includes(review.status),tag+'invalid '+k+' QA');
      if(review.status!=='pending')ensure(string(review.reviewer)&&/^\d{4}-\d{2}-\d{2}$/.test(review.date||'')&&string(review.evidence),tag+'QA requires reviewer, date and evidence');
    }
    if(r.state==='released')ensure(isReleased(r),tag+'release blocked by QA or rights');
    if(r.style!==undefined||r.bpm!==undefined)ensure(r.format==='midi'&&typeof r.style==='string'&&/^[a-z0-9/-]{1,60}$/.test(r.style)&&Number.isInteger(r.bpm)&&r.bpm>=50&&r.bpm<=180,tag+'invalid rhythm metadata');
    const original=readSafe(root,r.source.originalPath);
    ensure(gitBlob(original)===r.source.originalBlob,tag+'original source checksum mismatch');
    if(r.source.upstreamReview==='verified'){
      ensure(r.source.provenancePath&&HEX40.test(r.source.provenanceBlob),tag+'missing source provenance');
      const p=readSafe(root,r.source.provenancePath);
      ensure(gitBlob(p)===r.source.provenanceBlob,tag+'provenance checksum mismatch');
      const record=JSON.parse(p.toString('utf8'));
      ensure(record.verified===true&&record.source_licence===r.rights.license&&record.reviewed_by===r.source.upstreamReviewer&&record.reviewed_on===r.source.upstreamReviewedOn,tag+'upstream review discrepancy');
    }
    const bytes=readSafe(root,r.assetPath),digest=hash('sha256',bytes);
    ensure(bytes.length>0&&bytes.length<=MAX_FILE&&HEX40.test(r.assetBlob)&&gitBlob(bytes)===r.assetBlob,tag+'asset checksum or size mismatch');
    ensure(r.format==='midi'?bytes.subarray(0,4).toString('ascii')==='MThd':/<score-partwise(?:\s|>)/.test(bytes.toString('utf8')),tag+'asset format mismatch');
    ensure(!assets.has(digest),tag+'duplicate asset content');assets.add(digest);
    if(r.legacyAlias)ensure(/^[a-z0-9-]+\.(musicxml|mid)$/.test(r.legacyAlias),tag+'unsafe legacy alias');
    const extension=r.format==='midi'?'mid':'musicxml';
    const prefix=isReleased(r)?'assets':'preview-assets';
    const url='/musika/catalog/v1/'+prefix+'/'+r.id+'/r'+r.revision+'-'+digest+'.'+extension;
    const {id,revision,state,format,title,creator,suggestedDifficulty,measures,notes,source,rights,review}=r;
    resources.push({resource:{id,revision,state,format,title,creator,collections:r.collections,suggestedDifficulty,measures,notes,...(r.style?{style:r.style,bpm:r.bpm}:{}),source:{id:source.id,name:source.name,url:source.url,revision:source.revision,upstreamReview:source.upstreamReview},rights:{license:rights.license,licenseUrl:rights.licenseUrl,attribution:rights.attribution},review:Object.fromEntries(reviewKeys.map(k=>[k,review[k].status])),asset:{url,sha256:digest,sizeBytes:bytes.length}},bytes,legacyAlias:r.legacyAlias});
  }
  return {version:registry.catalogVersion,collections:registry.collections,resources};
}
export function buildCatalog(root=ROOT,{preview=false}={}){
  const plan=planCatalog(root);
  const output=resolve(root,'public/musika/catalog/v1'),legacy=resolve(root,'public/musika/pilot');
  // Replace only generated directories. All checked-in originals remain in docs.
  rmSync(output,{recursive:true,force:true});rmSync(legacy,{recursive:true,force:true});mkdirSync(output,{recursive:true});
  const published=plan.resources.filter(r=>r.resource.state==='released');
  const candidates=plan.resources.filter(r=>r.resource.state==='candidate');
  function emitIndex(mode,items,filename){
    const json=JSON.stringify({schemaVersion:1,catalogVersion:plan.version,mode,collections:plan.collections,resources:items.map(x=>x.resource)});
    ensure(Buffer.byteLength(json)<=MAX_INDEX,'Index too large; paginate before publishing');
    writeFileSync(resolve(output,filename),json+'\n');
  }
  function emitAsset(item){
    const path=resolve(root,'public'+item.resource.asset.url);
    mkdirSync(dirname(path),{recursive:true});writeFileSync(path,item.bytes);
  }
  for(const item of published)emitAsset(item);
  emitIndex('released',published,'index.json');
  if(preview){
    for(const item of candidates)emitAsset(item);
    emitIndex('preview',[...published,...candidates],'preview.json');
    for(const item of candidates){if(item.legacyAlias){mkdirSync(legacy,{recursive:true});writeFileSync(resolve(legacy,item.legacyAlias),item.bytes);}}
  }
  return {released:published.length,candidates:candidates.length,withdrawn:plan.resources.length-published.length-candidates.length,assetBytes:plan.resources.reduce((s,r)=>s+r.bytes.length,0),preview};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    if(process.argv.includes('--check')){
      const p=planCatalog();console.log('Musika catalogue validated:',p.version,p.resources.length,'resources');
    }else console.log('Musika catalogue generated:',buildCatalog(ROOT,{preview:process.argv.includes('--preview')||process.env.VITE_MUSIKA_CATALOG_PREVIEW==='1'}));
  }catch(error){console.error(error);process.exitCode=1;}
}
