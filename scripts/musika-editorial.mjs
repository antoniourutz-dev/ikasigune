import { readFileSync, writeFileSync, renameSync, unlinkSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { planCatalog, isReleased } from './build-musika-catalog.mjs';

const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const REGISTRY='docs/musika/catalog/editorial-v1.json';
const KEYS=['rights','technical','pedagogical'];
const assert=(condition,message)=>{if(!condition)throw new Error(message);};
const nonempty=v=>typeof v==='string'&&v.trim().length>0;
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const parseVersion=v=>{assert(typeof v==='string'&&/^\d+\.\d+\.\d+$/.test(v),'Invalid semantic catalogue version');return v.split('.').map(Number);};
function bump(previous,next){
  const a=parseVersion(previous),b=parseVersion(next);
  const index=a.findIndex((v,i)=>v!==b[i]);
  assert(index>=0&&b[index]>a[index],'Catalogue version must increase');
  return next;
}
export function summary(data){
  const counts={candidate:0,released:0,withdrawn:0,ready:0,formats:{musicxml:0,midi:0},pending:{rights:0,technical:0,pedagogical:0},collections:{}};
  for(const r of data.resources){
    counts[r.state]++;
    if(r.state==='withdrawn')continue;
    counts.formats[r.format]++;
    if(r.state==='candidate'){
      for(const k of KEYS)if(r.review[k].status!=='passed')counts.pending[k]++;
      if(isReleased({...r,state:'released'}))counts.ready++;
    }
    for(const c of r.collections)counts.collections[c]=(counts.collections[c]||0)+1;
  }
  return {catalogVersion:data.catalogVersion,total:data.resources.length,...counts};
}
function targets(data,items){
  assert(Array.isArray(items)&&items.length>0&&items.length<=500,'Expected 1–500 explicit resource decisions');
  const seen=new Set();
  return items.map(decision=>{
    assert(decision&&nonempty(decision.id)&&!seen.has(decision.id),'Duplicate or invalid decision ID');
    seen.add(decision.id);
    const resource=data.resources.find(r=>r.id===decision.id);
    assert(resource,'Unknown resource '+decision.id);
    assert(resource.revision===decision.revision&&resource.assetBlob===decision.assetBlob,'Stale resource revision or bytes: '+decision.id);
    return {resource,decision};
  });
}
export function applyEditorialChange(current,command,input){
  const data=structuredClone(current);
  if(command==='intake'){
    assert(Array.isArray(input.resources)&&input.resources.length>0&&input.resources.length<=500,'Expected candidate batch');
    data.catalogVersion=bump(data.catalogVersion,input.catalogVersion);
    const ids=new Set(data.resources.map(r=>r.id));
    for(const item of input.resources){
      assert(item&&nonempty(item.id)&&!ids.has(item.id),'Duplicate or invalid intake ID');
      assert(item.revision===1&&item.state==='candidate'&&KEYS.every(k=>item.review?.[k]?.status==='pending'),'Intake cannot approve resources');
      assert(['commercialUse','redistribution','adaptations'].every(k=>item.rights?.[k]===null),'New rights decisions must start pending');
      ids.add(item.id);data.resources.push(structuredClone(item));
    }
  }else if(command==='review'){
    for(const {resource,decision} of targets(data,input.resources)){
      assert(resource.state==='candidate','Only candidates can be reviewed');
      assert(decision.review&&typeof decision.review==='object','Review missing: '+resource.id);
      for(const [key,value] of Object.entries(decision.review)){
        assert(KEYS.includes(key)&&['passed','failed','pending'].includes(value?.status),'Invalid QA category or decision');
        if(value.status!=='pending')assert(nonempty(value.reviewer)&&date(value.date)&&nonempty(value.evidence),'Reviewer, real ISO date and evidence required');
        resource.review[key]=value.status==='pending'?{status:'pending'}:{status:value.status,reviewer:value.reviewer,date:value.date,evidence:value.evidence,assetBlob:resource.assetBlob,revision:resource.revision};
      }
      if(decision.review.rights){
        const passed=decision.review.rights.status==='passed';
        if(passed){
          const rights=decision.rights;
          assert(rights&&rights.commercialUse===true&&rights.redistribution===true&&rights.adaptations===true&&rights.territory==='ES/EU','Explicit compatible rights required');
          Object.assign(resource.rights,{commercialUse:true,redistribution:true,adaptations:true,territory:'ES/EU'});
        }else Object.assign(resource.rights,{commercialUse:null,redistribution:null,adaptations:null});
      }else assert(!decision.rights,'Rights cannot change without a rights review');
    }
  }else if(command==='release'||command==='withdraw'){
    data.catalogVersion=bump(data.catalogVersion,input.catalogVersion);
    for(const {resource,decision} of targets(data,input.resources)){
      if(command==='release'){
        assert(resource.state==='candidate','Only candidates can be released');
        resource.state='released';
        assert(isReleased(resource),'Release blocked by QA or rights: '+resource.id);
      }else{
        assert(resource.state!=='withdrawn'&&nonempty(decision.reason)&&nonempty(decision.reviewer)&&date(decision.date),'Withdrawal requires reason, reviewer and date');
        resource.state='withdrawn';
        resource.withdrawal={reason:decision.reason,reviewer:decision.reviewer,date:decision.date,revision:resource.revision,assetBlob:resource.assetBlob};
      }
    }
  }else throw new Error('Unsupported editorial command');
  return data;
}
function main(){
  const [command,file]=process.argv.slice(2);
  const path=resolve(ROOT,REGISTRY),current=JSON.parse(readFileSync(path,'utf8'));
  planCatalog(ROOT,current);
  if(command==='status'){console.log(JSON.stringify(summary(current),null,2));return;}
  assert(['intake','review','release','withdraw'].includes(command)&&nonempty(file),'Usage: node scripts/musika-editorial.mjs status | intake/review/release/withdraw <decision.json>');
  const input=JSON.parse(readFileSync(resolve(file),'utf8'));
  const next=applyEditorialChange(current,command,input);
  planCatalog(ROOT,next);
  const temp=path+'.tmp-'+process.pid;
  try{writeFileSync(temp,JSON.stringify(next,null,2)+'\n',{flag:'wx'});renameSync(temp,path);}finally{try{unlinkSync(temp);}catch{}}
  console.log(JSON.stringify(summary(next),null,2));
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{main();}catch(e){console.error(e instanceof Error?e.message:e);process.exitCode=1;}
}
