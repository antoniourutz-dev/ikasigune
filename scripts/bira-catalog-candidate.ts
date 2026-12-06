/**
 * Generate an idempotent SQL candidate import from a private JSON intake.
 * Usage: node --import tsx scripts/bira-catalog-candidate.ts base-release.json intake.json > candidate.sql
 * Never commit private intake files or database credentials.
 */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { canonical, validateRelease, type CatalogRow } from '../src/modules/euskara/logic/biraCatalogRelease';
const [baseFile,intakeFile]=process.argv.slice(2);
if(!baseFile||!intakeFile)throw Error('Expected base-release.json and intake.json');
const base=validateRelease(JSON.parse(readFileSync(baseFile,'utf8')));
const intake:unknown=JSON.parse(readFileSync(intakeFile,'utf8'));
if(!Array.isArray(intake)||intake.length===0||intake.length>250)throw Error('Expected 1–250 candidate records');
const items=[...base.items];const notes:{kind:string;id:string;note:string}[]=[];
for(const entry of intake){
 if(!entry||!['grammar','lab_practice','library_reading','grammar_detail'].includes(entry.kind)||!entry.payload||typeof entry.payload.id!=='string'||!entry.source||!['drive','hitzbira','sustrai','original'].includes(entry.source.type)||typeof entry.source.locator!=='string'||!entry.source.locator.trim()||entry.source.locator.length>2000||typeof entry.source.rights!=='string'||!entry.source.rights.trim()||entry.source.rights.length>2000)throw Error('Missing candidate payload or source/rights declaration');
 const row:CatalogRow={kind:entry.kind,id:entry.payload.id,ordinal:items.filter(i=>i.kind===entry.kind).length,payload:entry.payload};
 items.push(row);
 notes.push({kind:row.kind,id:row.id,note:JSON.stringify(entry.source)});
}
const digest=createHash('sha256').update(canonical({items,notes})).digest('hex');
const revision=digest.slice(0,40);
validateRelease({schemaVersion:1,revision,items},base.items);
const q=(v:string)=>"'"+v.replaceAll("'","''")+"'";
const json=(v:unknown)=>q(JSON.stringify(v))+'::jsonb';
const manifest={schemaVersion:1,parentRevision:base.revision,digest,source:'private editorial intake',review:'pending'};
console.log('begin; set local standard_conforming_strings=on;');
console.log(`insert into bira_editorial.catalog_revisions(revision,phase,state,manifest) values (${q(revision)},'editorial-intake','candidate',${json(manifest)}) on conflict(revision) do nothing;`);
console.log(`insert into bira_editorial.catalog_items(revision,kind,item_id,ordinal,payload) select ${q(revision)},x.kind,x.id,x.ordinal,x.payload from jsonb_to_recordset(${json(items)}) x(kind text,id text,ordinal integer,payload jsonb) on conflict(revision,kind,item_id) do nothing;`);
console.log(`do $guard$ begin if (select count(*) from bira_editorial.catalog_items where revision=${q(revision)})<>${items.length} or exists(select 1 from jsonb_to_recordset(${json(items)}) x(kind text,id text,ordinal integer,payload jsonb) left join bira_editorial.catalog_items c on c.revision=${q(revision)} and c.kind=x.kind and c.item_id=x.id where c.payload is distinct from x.payload or c.ordinal is distinct from x.ordinal) then raise exception 'Candidate import conflict'; end if; end $guard$;`);
console.log(`update bira_editorial.item_reviews v set note=x.note from jsonb_to_recordset(${json(notes)}) x(kind text,id text,note text) where v.revision=${q(revision)} and v.kind=x.kind and v.item_id=x.id and v.state='pending';`);
// Carry forward existing approval only for identical payloads from the actual published parent.
// The new items remain pending and require independent editorial review.
console.log(`update bira_editorial.item_reviews target set state='approved',source_ok=old.source_ok,rights_ok=old.rights_ok,linguistic_ok=old.linguistic_ok,age_ok=old.age_ok,technical_ok=old.technical_ok,public_safe=old.public_safe,reviewer=old.reviewer,reviewed_at=old.reviewed_at,note=old.note from bira_editorial.item_reviews old join bira_editorial.catalog_items prior using(revision,kind,item_id) join bira_editorial.release_history published on published.revision=old.revision join bira_editorial.catalog_items next on next.revision=${q(revision)} and next.kind=prior.kind and next.item_id=prior.item_id and next.ordinal=prior.ordinal and next.payload=prior.payload where old.revision=${q(base.revision)} and old.state='approved' and target.revision=next.revision and target.kind=next.kind and target.item_id=next.item_id and target.state='pending';`);
console.log('commit;');
