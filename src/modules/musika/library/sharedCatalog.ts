import type { Language, LocalizedText } from '../types/music';
import { importRepertoire, IMPORT_LIMITS, sha256, type RepertoirePiece } from './repertoireImport';

export const SHARED_CATALOG_ROOT='/musika/catalog/v1';
/** Preview is a build choice, not authentication. Never use it to publish restricted content. */
export const MUSIKA_CATALOG_PREVIEW=Boolean(import.meta.env?.DEV || import.meta.env?.VITE_MUSIKA_CATALOG_PREVIEW==='1');
export type SharedCatalogCollection={id:string;name:LocalizedText};
type ReviewState='pending'|'passed'|'failed';
export interface SharedCatalogResource {
  id:string; revision:number; state:'released'|'candidate'; format:'musicxml'|'midi';
  title:LocalizedText; creator:string; collections:string[];
  suggestedDifficulty:1|2|3; measures:number; notes:number; style?:string; bpm?:number;
  source:{id:string;name:string;url:string;revision:string;upstreamReview:'declared'|'verified'};
  rights:{license:'CC0-1.0'|'Public-Domain'|'CC-BY-4.0';licenseUrl:string;attribution:string};
  review:{rights:ReviewState;technical:ReviewState;pedagogical:ReviewState};
  asset:{url:string;sha256:string;sizeBytes:number};
}
export interface SharedCatalog {
  schemaVersion:1; catalogVersion:string; mode:'released'|'preview';
  collections:SharedCatalogCollection[]; resources:SharedCatalogResource[];
}
const validId=(x:unknown):x is string=>typeof x==='string'&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(x);
const object=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const text=(x:unknown):x is string=>typeof x==='string'&&x.trim().length>0&&x.length<=4000;
const localized=(x:unknown)=>object(x)&&(['es','eu','en'] as Language[]).every(k=>text(x[k]));
const https=(x:unknown)=>{try{return text(x)&&new URL(x).protocol==='https:';}catch{return false;}};
const int=(x:unknown,min:number,max:number)=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=min&&x<=max;
const digest=(x:unknown)=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const reviewState=(x:unknown)=>x==='pending'||x==='passed'||x==='failed';
function bad(reason:string):never{throw new Error('catalog_'+reason);}
export function validateSharedCatalog(raw:unknown,preview=false):SharedCatalog{
  if(!object(raw)||raw.schemaVersion!==1||typeof raw.catalogVersion!=='string'||!/^\d+\.\d+\.\d+$/.test(raw.catalogVersion)||raw.mode!==(preview?'preview':'released')||!Array.isArray(raw.collections)||!Array.isArray(raw.resources)||raw.resources.length>5000||raw.collections.length>100)bad('invalid_index');
  const data=raw as unknown as SharedCatalog;
  const ids=new Set<string>(),collections=new Set<string>(),hashes=new Set<string>();
  for(const c of data.collections){
    if(!object(c)||!validId(c.id)||collections.has(c.id)||!localized(c.name))bad('invalid_collection');
    collections.add(c.id);
  }
  for(const r of data.resources){
    if(!object(r)||!validId(r.id)||ids.has(r.id)||!int(r.revision,1,1e9)||!['released','candidate'].includes(r.state)||(!preview&&r.state!=='released')||!['musicxml','midi'].includes(r.format)||!localized(r.title)||!text(r.creator)||!Array.isArray(r.collections)||!r.collections.length||r.collections.some(c=>!collections.has(c))||![1,2,3].includes(r.suggestedDifficulty)||!int(r.measures,1,10000)||!int(r.notes,1,100000))bad('invalid_resource');
    ids.add(r.id);
    if((r.style!==undefined||r.bpm!==undefined)&&(r.format!=='midi'||typeof r.style!=='string'||!/^[a-z0-9/-]{1,60}$/.test(r.style)||!int(r.bpm,50,180)))bad('invalid_rhythm_metadata');
    if(!object(r.source)||!validId(r.source.id)||!text(r.source.name)||!https(r.source.url)||!(/^[a-f0-9]{40}$/.test(r.source.revision))||!['declared','verified'].includes(r.source.upstreamReview))bad('invalid_source');
    if(!object(r.rights)||!['CC0-1.0','Public-Domain','CC-BY-4.0'].includes(r.rights.license)||!https(r.rights.licenseUrl)||!text(r.rights.attribution))bad('invalid_rights');
    if(!object(r.review)||!reviewState(r.review.rights)||!reviewState(r.review.technical)||!reviewState(r.review.pedagogical)||r.state==='released'&&Object.values(r.review).some(s=>s!=='passed'))bad('review_required');
    if(!object(r.asset)||!digest(r.asset.sha256)||hashes.has(r.asset.sha256)||!int(r.asset.sizeBytes,1,IMPORT_LIMITS.fileBytes))bad('invalid_asset');
    hashes.add(r.asset.sha256);
    const prefix=r.state==='released'?'assets':'preview-assets';
    const ext=r.format==='midi'?'mid':'musicxml';
    if(r.asset.url!==SHARED_CATALOG_ROOT+'/'+prefix+'/'+r.id+'/r'+r.revision+'-'+r.asset.sha256+'.'+ext)bad('invalid_asset_path');
  }
  return data;
}
async function readBounded(response:Response,limit:number):Promise<Uint8Array>{
  if(!response.ok)bad('http_'+response.status);
  const declared=Number(response.headers.get('Content-Length')||0);
  if(declared>limit)bad('size_limit');
  if(!response.body){const bytes=new Uint8Array(await response.arrayBuffer());if(bytes.length>limit)bad('size_limit');return bytes;}
  const reader=response.body.getReader(),chunks:Uint8Array[]=[];let total=0;
  try{
    while(true){const {done,value}=await reader.read();if(done)break;if(!value)continue;total+=value.length;if(total>limit){await reader.cancel();bad('size_limit');}chunks.push(value);}
  }finally{reader.releaseLock();}
  const out=new Uint8Array(total);let offset=0;for(const c of chunks){out.set(c,offset);offset+=c.length;}return out;
}
async function withTimeout<T>(signal:AbortSignal|undefined,fn:(signal:AbortSignal)=>Promise<T>):Promise<T>{
  const controller=new AbortController(),abort=()=>controller.abort();
  if(signal?.aborted)controller.abort();else signal?.addEventListener('abort',abort,{once:true});
  const timer=setTimeout(abort,20000);
  try{return await fn(controller.signal);}finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
export async function loadSharedCatalog(preview=MUSIKA_CATALOG_PREVIEW,signal?:AbortSignal,request:typeof fetch=fetch):Promise<SharedCatalog>{
  return withTimeout(signal,async s=>{
    const response=await request(SHARED_CATALOG_ROOT+(preview?'/preview.json':'/index.json'),{signal:s,cache:'no-cache',credentials:'same-origin',redirect:'error'});
    const bytes=await readBounded(response,2*1024*1024);
    return validateSharedCatalog(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)),preview);
  });
}
export async function loadSharedPiece(resource:SharedCatalogResource,signal?:AbortSignal,request:typeof fetch=fetch):Promise<RepertoirePiece>{
  // Recheck the selected file path before any network request; no arbitrary URLs.
  const prefix=resource.state==='released'?'assets':'preview-assets';
  const ext=resource.format==='midi'?'mid':'musicxml';
  if(!validId(resource.id)||!int(resource.revision,1,1e9)||!digest(resource.asset.sha256)||!int(resource.asset.sizeBytes,1,IMPORT_LIMITS.fileBytes)||resource.asset.url!==SHARED_CATALOG_ROOT+'/'+prefix+'/'+resource.id+'/r'+resource.revision+'-'+resource.asset.sha256+'.'+ext)bad('invalid_asset_path');
  return withTimeout(signal,async s=>{
    const response=await request(resource.asset.url,{signal:s,cache:'force-cache',credentials:'same-origin',redirect:'error'});
    const bytes=await readBounded(response,resource.asset.sizeBytes);
    if(bytes.length!==resource.asset.sizeBytes||await sha256(bytes)!==resource.asset.sha256)bad('integrity_failure');
    const piece=importRepertoire(resource.id+'.'+ext,bytes);
    return piece;
  });
}
