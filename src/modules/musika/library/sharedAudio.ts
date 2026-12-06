import type { LocalizedText } from '../types/music';
import { sha256 } from './repertoireImport';
import { MUSIKA_CATALOG_PREVIEW } from './sharedCatalog';
const ROOT='/musika/audio/v1';
const LIMIT=2*1024*1024;
const ID=/^[a-z0-9][a-z0-9-]{0,79}$/;
const HEX=/^[a-f0-9]{64}$/;
export interface SharedAudioResource {
 id:string; revision:number; state:'candidate'|'released'; group:string;
 category:'strings'|'woodwind'|'brass'|'percussion'|'environmental'|'listening'|'basque'|'keyboard';
 kind:'instrument_sample'|'field_recording'|'performance_excerpt';
 title:LocalizedText; format:'wav'|'flac'|'ogg'|'mp3';
 note?:string; midi?:number; articulation?:string; dynamic?:string; pitchLabel?:string; prompt?:LocalizedText;
 source:{url:string;creator:string;license:string;licenseUrl:string;evidence:string;changes:string};
 asset:{key:string;sha256:string;sizeBytes:number};
}
export interface SharedAudioCatalog {schemaVersion:1;catalogVersion:string;mode:'preview'|'released';resources:SharedAudioResource[]}
const err=(code:string):never=>{throw new Error('audio_catalog_'+code);};
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const text=(x:unknown):x is string=>typeof x==='string'&&x.trim().length>0;
const loc=(x:unknown)=>obj(x)&&['es','eu','en'].every(k=>text(x[k]));
const https=(x:unknown)=>{try{if(!text(x))return false;const u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}};
function validateEntry(r:SharedAudioResource,preview:boolean){
 if(!obj(r)||!text(r.id)||!ID.test(r.id)||!ID.test(r.group)||!Number.isSafeInteger(r.revision)||r.revision<1||!['candidate','released'].includes(r.state)||(!preview&&r.state!=='released')||!loc(r.title)||!['instrument_sample','field_recording','performance_excerpt'].includes(r.kind)||!['strings','woodwind','brass','percussion','environmental','listening','basque','keyboard'].includes(r.category)||!['wav','flac','ogg','mp3'].includes(r.format))err('invalid_entry');
 if(r.kind==='instrument_sample'&&(!text(r.articulation)||((r.note!==undefined||r.midi!==undefined)&&(!text(r.note)||!Number.isInteger(r.midi)||r.midi!<0||r.midi!>127))))err('invalid_sample');
 if(r.kind==='performance_excerpt'&&!loc(r.prompt))err('invalid_prompt');
 if(!obj(r.source)||!text(r.source.creator)||!text(r.source.changes)||!['CC0-1.0','CC-BY-4.0','Public-Domain'].includes(r.source.license)||!https(r.source.url)||!https(r.source.evidence)||!https(r.source.licenseUrl))err('invalid_source');
 if(!obj(r.asset)||!HEX.test(r.asset.sha256)||!Number.isSafeInteger(r.asset.sizeBytes)||r.asset.sizeBytes<1||r.asset.sizeBytes>LIMIT||r.asset.key!==(r.state==='released'?'assets':'preview-assets')+'/'+r.id+'/r'+r.revision+'-'+r.asset.sha256+'.'+r.format)err('invalid_asset');
}
export function validateAudioCatalog(raw:unknown,preview:boolean):SharedAudioCatalog{
 if(!obj(raw)||raw.schemaVersion!==1||raw.mode!==(preview?'preview':'released')||!text(raw.catalogVersion)||!/^\d+\.\d+\.\d+$/.test(raw.catalogVersion)||!Array.isArray(raw.resources)||raw.resources.length>2000)err('invalid_index');
 const c=raw as unknown as SharedAudioCatalog,ids=new Set<string>(),hashes=new Set<string>();
 for(const r of c.resources){validateEntry(r,preview);if(ids.has(r.id)||hashes.has(r.asset.sha256))err('duplicate');ids.add(r.id);hashes.add(r.asset.sha256);}
 return c;
}
export function sharedAudioUrl(r:SharedAudioResource,preview=MUSIKA_CATALOG_PREVIEW,externalBase=import.meta.env?.VITE_MUSIKA_AUDIO_BASE_URL||''){
 validateEntry(r,preview);
 if(preview||!externalBase)return ROOT+'/'+r.asset.key;
 const u=new URL(externalBase);
 if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)err('invalid_storage_base');
 return u.href.replace(/\/+$/,'')+'/'+r.asset.key;
}
async function readBytes(url:string,limit:number,signal?:AbortSignal,request:typeof fetch=fetch,cache:RequestCache='force-cache'){
 const c=new AbortController(),abort=()=>c.abort();
 if(signal?.aborted)c.abort();else signal?.addEventListener('abort',abort,{once:true});
 const timer=setTimeout(abort,20000);
 try{
  const res=await request(url,{signal:c.signal,redirect:'error',credentials:'omit',cache});
  if(!res.ok)err('http_'+res.status);
  if(Number(res.headers.get('Content-Length')||0)>limit)err('size_limit');
  if(!res.body){const b=new Uint8Array(await res.arrayBuffer());if(b.length>limit)err('size_limit');return b;}
  const reader=res.body.getReader(),chunks:Uint8Array[]=[];let total=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;if(!value)continue;total+=value.length;if(total>limit){await reader.cancel();err('size_limit');}chunks.push(value);}}finally{reader.releaseLock();}
  const b=new Uint8Array(total);let offset=0;for(const chunk of chunks){b.set(chunk,offset);offset+=chunk.length;}return b;
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
export async function loadSharedAudioCatalog(preview=MUSIKA_CATALOG_PREVIEW,signal?:AbortSignal,request:typeof fetch=fetch){
 const b=await readBytes(ROOT+(preview?'/preview.json':'/index.json'),LIMIT,signal,request,'no-cache');
 return validateAudioCatalog(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b)),preview);
}
export async function loadSharedAudioBytes(resource:SharedAudioResource,preview=MUSIKA_CATALOG_PREVIEW,signal?:AbortSignal,request:typeof fetch=fetch,externalBase=import.meta.env?.VITE_MUSIKA_AUDIO_BASE_URL||''):Promise<ArrayBuffer>{
 const url=sharedAudioUrl(resource,preview,externalBase);
 const b=await readBytes(url,resource.asset.sizeBytes,signal,request);
 if(b.length!==resource.asset.sizeBytes||await sha256(b)!==resource.asset.sha256)err('integrity_failure');
 if(signal?.aborted)throw new DOMException('Aborted','AbortError');
 return new Uint8Array(b).buffer;
}
/** Reusable by games/studios. Does not fabricate or transpose samples; only returns exact notes. */
export function findExactSample(c:SharedAudioCatalog,group:string,midi:number,articulation?:string){
 return c.resources.find(r=>r.kind==='instrument_sample'&&r.group===group&&r.midi===midi&&(!articulation||r.articulation===articulation));
}
