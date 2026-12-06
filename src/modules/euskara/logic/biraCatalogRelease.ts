import { BIRA_GRAMMAR_DETAILS, type GrammarDetail } from '../data/biraGrammarDetails';
import { BIRA_LIBRARY_READINGS, LIBRARY_TOPICS, isAllowedPressUrl, type LibraryReading } from '../data/biraLibrary';
import { profileStorage } from '../../../campus/localProfiles';
import { BIRA_MISSIONS, BIRA_GRAMMAR, BIRA_CURRICULUM, type GrammarCard } from '../data/biraCurriculum';
import { BIRA_LAB, LAB_TOPICS, LAB_GROUPS, LAB_MECHANICS, type LabExercise } from '../data/biraLab';
import { BIRA_BANK, BIRA_BANK_PRACTICE, BIRA_BANK_CHECKS, bankMeta, type BankExercise } from '../data/biraBank';
import { BIRA_STORY, STORY_CHAPTERS } from '../data/biraStory';
import { BIRA_TOPICS, BIRA_READING, TOPIC_BY_STEP } from '../data/biraEnrichment';
import { FOUNDATION_SYNTHESIS_COVERAGE } from '../data/biraFinalFoundations';

export type CatalogKind='mission'|'grammar'|'lab_practice'|'lab_check'|'story_chapter'|'enrichment_topic'|'supplemental_reading'|'metadata'|'library_reading'|'grammar_detail';
export type CatalogRow={kind:CatalogKind;id:string;ordinal:number;payload:Record<string,unknown>};
export type CatalogRelease={schemaVersion:1;revision:string;items:CatalogRow[]};
const row=(kind:CatalogKind,id:string,ordinal:number,payload:object):CatalogRow=>({kind,id,ordinal,payload:payload as Record<string,unknown>});
export function embeddedRuntimeRows():CatalogRow[]{
 return [
  ...BIRA_MISSIONS.map((p,i)=>row('mission',p.id,i,p)),
  ...BIRA_GRAMMAR.map((p,i)=>row('grammar',p.id,i,p)),
  ...BIRA_LAB.map((p,i)=>row('lab_practice',p.id,i,{...p,bank:bankMeta(p)})),
  ...BIRA_BANK_CHECKS.map((p,i)=>row('lab_check',p.id,i,p)),
  ...STORY_CHAPTERS.map((p,i)=>row('story_chapter',p.id,i,p)),
  ...BIRA_TOPICS.map((p,i)=>row('enrichment_topic',p.id,i,p)),
  row('supplemental_reading',BIRA_READING.id,0,BIRA_READING),
  row('metadata','runtime',0,{curriculum:BIRA_CURRICULUM,labTopics:LAB_TOPICS,labGroups:LAB_GROUPS,labMechanics:LAB_MECHANICS,story:BIRA_STORY,topicByStep:TOPIC_BY_STEP,synthesisCoverage:FOUNDATION_SYNTHESIS_COVERAGE})
 ];
}
export function canonical(value:unknown):string{
 if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
 if(value!==null&&typeof value==='object')return '{'+Object.keys(value).sort().map(key=>JSON.stringify(key)+':'+canonical((value as Record<string,unknown>)[key])).join(',')+'}';
 return JSON.stringify(value)??'null';
}
const baseline:CatalogRow[]=JSON.parse(JSON.stringify(embeddedRuntimeRows()));
const kinds=new Set<CatalogKind>([...baseline.map(r=>r.kind),'library_reading','grammar_detail']);
const isObject=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const text=(v:unknown,max=1200):v is string=>typeof v==='string'&&v.trim().length>0&&v.length<=max&&!/https?:\/\/|<\/?script|sb_secret_|service_role/i.test(v);
const copy=(v:unknown)=>Array.isArray(v)&&v.length===3&&v.every(s=>text(s));
const id=(v:unknown):v is string=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{0,95}$/.test(v)&&!['constructor','prototype'].includes(v);
const arr=(v:unknown,min:number,max:number):v is unknown[]=>Array.isArray(v)&&v.length>=min&&v.length<=max;
const keys=(v:Record<string,unknown>,allowed:string[])=>Object.keys(v).every(k=>allowed.includes(k));
const strings=(v:unknown,min=1,max=40,len=240)=>arr(v,min,max)&&v.every(s=>text(s,len));
const uniqueIds=(v:Record<string,unknown>[])=>v.every(x=>id(x.id))&&new Set(v.map(x=>x.id)).size===v.length;
const noAcademicLabels=(value:unknown):boolean=>{
 if(typeof value==='string')return !/\b(?:MCER|CEFR|(?:A|B|C)[12])\b/i.test(value);
 if(Array.isArray(value))return value.every(noAcademicLabels);
 if(isObject(value))return Object.values(value).every(noAcademicLabels);
 return true;
};
const grammar=(p:Record<string,unknown>)=>noAcademicLabels([p.category,p.title,p.rule,p.examples,p.contrast])&&keys(p,['id','category','title','rule','examples','contrast'])&&id(p.id)&&[p.category,p.title,p.rule,p.contrast].every(copy)&&arr(p.examples,1,12)&&p.examples.every(x=>isObject(x)&&keys(x,['eu','translation'])&&text(x.eu)&&copy(x.translation));
function grammarDetail(p:Record<string,unknown>,grammarIds:Set<string>){
 if(!keys(p,['id','version','model','contrastPairs','practice'])||!id(p.id)||!grammarIds.has(p.id)||!Number.isSafeInteger(p.version)||Number(p.version)<1||!noAcademicLabels(p))return false;
 if(!arr(p.model,1,16)||!p.model.every(m=>isObject(m)&&keys(m,['form','meaning'])&&text(m.form,240)&&copy(m.meaning)))return false;
 if(!arr(p.contrastPairs,1,8)||!p.contrastPairs.every(m=>isObject(m)&&keys(m,['avoid','use','reason'])&&text(m.avoid,300)&&text(m.use,300)&&m.avoid!==m.use&&copy(m.reason)))return false;
 const q=p.practice;
 return isObject(q)&&keys(q,['prompt','options','correct','feedback'])&&copy(q.prompt)&&copy(q.feedback)&&strings(q.options,2,6,300)&&new Set(q.options).size===q.options.length&&Number.isSafeInteger(q.correct)&&Number(q.correct)>=0&&Number(q.correct)<q.options.length;
}
function libraryReading(p:Record<string,unknown>,grammarIds:Set<string>){
 if(!noAcademicLabels([p.title,p.summary,p.paragraphs,p.glosses,p.sourceLabel])||!keys(p,['id','version','kind','title','summary','topic','paragraphs','glosses','grammarIds','sourceUrl','sourceLabel'])||!id(p.id)||!Number.isSafeInteger(p.version)||Number(p.version)<1||!['original','adapted','licensed','external'].includes(String(p.kind))||!copy(p.title)||!copy(p.summary)||!LIBRARY_TOPICS.some(t=>t.id===p.topic))return false;
 if(!strings(p.paragraphs,p.kind==='external'?0:1,40,1200)||!arr(p.glosses,0,40)||!p.glosses.every(g=>isObject(g)&&keys(g,['word','meaning'])&&text(g.word,80)&&copy(g.meaning))||new Set((p.glosses as Record<string,unknown>[]).map(g=>g.word)).size!==p.glosses.length)return false;
 if(!arr(p.grammarIds,0,20)||!p.grammarIds.every(g=>typeof g==='string'&&grammarIds.has(g))||new Set(p.grammarIds).size!==p.grammarIds.length)return false;
 if(p.sourceUrl!==undefined&&!isAllowedPressUrl(p.sourceUrl)||p.sourceLabel!==undefined&&(!p.sourceUrl||!text(p.sourceLabel,120)))return false;
 return p.kind!=='external'||isAllowedPressUrl(p.sourceUrl)&&p.paragraphs.length===0;
}
function extraPractice(p:Record<string,unknown>,grammarIds:Set<string>){
 if(!id(p.id)||!Number.isSafeInteger(p.version)||Number(p.version)<1||!LAB_TOPICS.some(t=>t.id===p.topic)||!LAB_MECHANICS.some(m=>m.id===p.mechanic)||![p.title,p.prompt,p.hint,p.feedback].every(copy))return false;
 if(p.cardId!==undefined&&(typeof p.cardId!=='string'||!grammarIds.has(p.cardId)))return false;
 if(p.model!==undefined&&!text(p.model)||p.passage!==undefined&&!strings(p.passage,1,20,1200))return false;
 const b=p.bank;
 // Optional extra practice only: do not make a previously unlocked assessment require more tasks.
 if(!isObject(b)||!keys(b,['level','missionId','role','difficulty','competency','concept','source'])||!['A1','A2'].includes(String(b.level))||b.missionId!=='kaixo-bira'||b.role!=='reinforce'||![1,2,3].includes(Number(b.difficulty))||!['lexikoa','gramatika','irakurmena','idazmena'].includes(String(b.competency))||b.concept!==p.topic||!strings(b.source,1,8,180))return false;
 const base=['id','version','mechanic','topic','title','prompt','model','passage','hint','feedback','cardId','format','bank'];
 if(p.format==='write')return keys(p,[...base,'accepted'])&&strings(p.accepted);
 const choices=(v:unknown):v is Record<string,unknown>[]=>arr(v,2,24)&&v.every(x=>isObject(x)&&keys(x,['id','label'])&&copy(x.label))&&uniqueIds(v as Record<string,unknown>[]);
 if(p.format==='choice')return keys(p,[...base,'options','correct'])&&choices(p.options)&&p.options.some(o=>o.id===p.correct);
 if(p.format==='fill')return keys(p,[...base,'fields'])&&arr(p.fields,1,12)&&p.fields.every(x=>isObject(x)&&keys(x,['id','label','accepted'])&&text(x.label)&&strings(x.accepted))&&uniqueIds(p.fields as Record<string,unknown>[]);
 if(p.format==='order'){
  if(!keys(p,[...base,'tokens','solutions'])||!arr(p.tokens,2,20)||!p.tokens.every(x=>isObject(x)&&keys(x,['id','label'])&&text(x.label))||!uniqueIds(p.tokens as Record<string,unknown>[]))return false;
  const ids=new Set((p.tokens as Record<string,unknown>[]).map(x=>x.id));
  return arr(p.solutions,1,20)&&p.solutions.every(x=>Array.isArray(x)&&x.length===ids.size&&new Set(x).size===ids.size&&x.every(k=>ids.has(k)));
 }
 if(p.format==='select'){
  if(!keys(p,[...base,'rows','options','unique'])||!choices(p.options)||typeof p.unique!=='boolean'||!arr(p.rows,1,20))return false;
  const ids=new Set(p.options.map(o=>o.id));const rs=p.rows;
  if(!rs.every(x=>isObject(x)&&keys(x,['id','label','expected'])&&text(x.label)&&ids.has(x.expected))||!uniqueIds(rs as Record<string,unknown>[]))return false;
  return !p.unique||new Set((rs as Record<string,unknown>[]).map(x=>x.expected)).size===rs.length;
 }
 return false;
}
const rowKey=(r:CatalogRow)=>r.kind+':'+r.id;
/** Public schema v1: exact immutable baseline, plus append-only grammar and optional reinforcement. */
export function validateRelease(value:unknown,previous:CatalogRow[]=baseline):CatalogRelease{
 if(!isObject(value)||value.schemaVersion!==1||typeof value.revision!=='string'||!/^[a-f0-9]{40}$/.test(value.revision)||!arr(value.items,baseline.length,1500))throw Error('Invalid release envelope');
 const items=value.items as CatalogRow[];
 if(items.some(r=>!isObject(r)||!keys(r as unknown as Record<string,unknown>,['kind','id','ordinal','payload'])||!kinds.has(r.kind)||!id(r.id)||!Number.isSafeInteger(r.ordinal)||r.ordinal<0||!isObject(r.payload)||(r.kind!=='metadata'&&r.payload.id!==r.id)))throw Error('Invalid catalog row');
 const byKey=new Map(items.map(r=>[rowKey(r),r]));
 if(byKey.size!==items.length)throw Error('Duplicate catalog row');
 for(const k of kinds){
  const ords=items.filter(r=>r.kind===k).map(r=>r.ordinal).sort((a,b)=>a-b);
  if(ords.some((n,i)=>n!==i))throw Error('Noncontiguous ordinals');
 }
 for(const old of [...baseline,...previous]){
  const current=byKey.get(rowKey(old));
  if(!current||canonical(current)!==canonical(old))throw Error('Incompatible catalog revision');
 }
 const oldKeys=new Set(baseline.map(rowKey));
 const additional=items.filter(r=>!oldKeys.has(rowKey(r)));
 const grammarIds=new Set(items.filter(r=>r.kind==='grammar').map(r=>r.id));
 for(const r of additional){
  if(r.kind==='grammar'&&grammar(r.payload))continue;
  if(r.kind==='lab_practice'&&extraPractice(r.payload,grammarIds))continue;
  if(r.kind==='library_reading'&&libraryReading(r.payload,grammarIds))continue;
  if(r.kind==='grammar_detail'&&grammarDetail(r.payload,grammarIds))continue;
  throw Error('Unsupported or invalid catalog extension: '+r.kind+':'+r.id);
 }
 return {schemaVersion:1,revision:value.revision,items};
}
const originalBankIds=new Set(BIRA_BANK.map(x=>x.id));
const originalPracticeIds=new Set(BIRA_BANK_PRACTICE.map(x=>x.id));
let active:CatalogRelease|undefined;
const select=(release:CatalogRelease,kind:CatalogKind)=>release.items.filter(r=>r.kind===kind).sort((a,b)=>a.ordinal-b.ordinal).map(r=>r.payload);
function installRelease(release:CatalogRelease){
 // Validate everything before changing arrays. Existing item versions and IDs remain exact.
 const approved=validateRelease(release,active?.items);
 const grammar=select(approved,'grammar') as GrammarCard[];
 const labs=select(approved,'lab_practice') as unknown as BankExercise[];
 const checks=select(approved,'lab_check') as unknown as BankExercise[];
 const extraIds=new Set(approved.items.filter(r=>r.kind==='lab_practice'&&r.ordinal>=baseline.filter(b=>b.kind==='lab_practice').length).map(r=>r.id));
 const bankItems=[...labs.filter(p=>originalBankIds.has(p.id)||extraIds.has(p.id)),...checks];
 BIRA_GRAMMAR.splice(0,BIRA_GRAMMAR.length,...grammar);
 BIRA_LAB.splice(0,BIRA_LAB.length,...labs);
 BIRA_BANK.splice(0,BIRA_BANK.length,...bankItems);
 BIRA_BANK_PRACTICE.splice(0,BIRA_BANK_PRACTICE.length,...labs.filter(p=>originalPracticeIds.has(p.id)||extraIds.has(p.id)));
 BIRA_BANK_CHECKS.splice(0,BIRA_BANK_CHECKS.length,...checks);
 BIRA_MISSIONS.splice(0,BIRA_MISSIONS.length,...select(approved,'mission') as unknown as typeof BIRA_MISSIONS);
 STORY_CHAPTERS.splice(0,STORY_CHAPTERS.length,...select(approved,'story_chapter') as unknown as typeof STORY_CHAPTERS);
 BIRA_TOPICS.splice(0,BIRA_TOPICS.length,...select(approved,'enrichment_topic') as unknown as typeof BIRA_TOPICS);
 BIRA_LIBRARY_READINGS.splice(0,BIRA_LIBRARY_READINGS.length,...select(approved,'library_reading') as unknown as LibraryReading[]);
 BIRA_GRAMMAR_DETAILS.splice(0,BIRA_GRAMMAR_DETAILS.length,...select(approved,'grammar_detail') as unknown as GrammarDetail[]);
 active=approved;
}
export const CATALOG_CACHE_KEY='ikasigune:bira:approved-catalog:v1';
export type CatalogStorage=Pick<Storage,'getItem'|'setItem'>;
type RemoteOptions={url:string;key:string;storage:CatalogStorage;fetcher?:typeof fetch;timeoutMs?:number};
export async function fetchApprovedRelease(options:RemoteOptions):Promise<CatalogRelease>{
 const url=new URL(options.url);
 if(url.protocol!=='https:'||!url.hostname.endsWith('.supabase.co')||url.username||url.password||url.pathname!=='/'||url.search||url.hash||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(options.key))throw Error('Invalid public catalog configuration');
 let cached:CatalogRelease|undefined;
 try{const raw=options.storage.getItem(CATALOG_CACHE_KEY);if(raw)cached=validateRelease(JSON.parse(raw));}catch{/* Corrupt cache cannot be used. */}
 try{
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),options.timeoutMs??4500);
  try{
   const response=await (options.fetcher??fetch)(new URL('/rest/v1/bira_catalog_release?channel=eq.stable&select=revision,payload',url),{headers:{apikey:options.key,Accept:'application/json'},cache:'no-store',signal:controller.signal});
   if(!response.ok)throw Error('Catalog unavailable');
   const raw=await response.text();
   if(raw.length>4_000_000)throw Error('Catalog exceeds v1 size limit');
   const rows:unknown=JSON.parse(raw);
   if(!Array.isArray(rows)||rows.length!==1||!isObject(rows[0])||!isObject(rows[0].payload)||rows[0].revision!==rows[0].payload.revision)throw Error('No approved release');
   const release=validateRelease(rows[0].payload,cached?.items);
   // Persist before activation; no silent fallback to a smaller bundle after a restart.
   options.storage.setItem(CATALOG_CACHE_KEY,JSON.stringify(release));
   return release;
  }finally{clearTimeout(timer);}
 }catch(error){if(cached)return cached;throw error;}
}
export async function prepareBiraCatalog(){
 if(import.meta.env?.VITE_BIRA_CATALOG_MODE!=='remote')return;
 if(active)return;
 const release=await fetchApprovedRelease({url:import.meta.env.VITE_BIRA_SUPABASE_URL??'',key:import.meta.env.VITE_BIRA_SUPABASE_PUBLISHABLE_KEY??'',storage:profileStorage});
 // A cache from another device may be older than a restored progress record.
 // Block this load before the progress store normalizes and persists it.
 const saved=profileStorage.getItem('euskara_gunea_progress_v1');
 if(saved){
  let parsed:unknown;try{parsed=JSON.parse(saved);}catch{/* Existing progress recovery is unchanged. */}
  if(isObject(parsed)&&isObject(parsed.biraLearning)&&isObject(parsed.biraLearning.lab)&&isObject(parsed.biraLearning.lab.items)){
   const known=new Set(release.items.filter(r=>r.kind==='lab_practice').map(r=>r.id));
   if(Object.keys(parsed.biraLearning.lab.items).some(key=>!known.has(key)))throw Error('Matching catalog required to preserve saved exercises');
  }
 }
 installRelease(release);
}
export function currentBiraRelease(){return active?.revision;}
