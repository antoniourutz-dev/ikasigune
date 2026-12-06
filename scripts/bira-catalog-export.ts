import { BIRA_MISSIONS, BIRA_GRAMMAR, BIRA_CURRICULUM } from '../src/modules/euskara/data/biraCurriculum';
import { BIRA_LAB, LAB_TOPICS, LAB_GROUPS, LAB_MECHANICS } from '../src/modules/euskara/data/biraLab';
import { BIRA_BANK_CHECKS, BANK_SOURCE_NOTES, bankMeta } from '../src/modules/euskara/data/biraBank';
import { BIRA_STORY, STORY_CHAPTERS } from '../src/modules/euskara/data/biraStory';
import { BIRA_TOPICS, BIRA_READING, TOPIC_BY_STEP } from '../src/modules/euskara/data/biraEnrichment';
import { FOUNDATION_SYNTHESIS_COVERAGE } from '../src/modules/euskara/data/biraFinalFoundations';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const rows = [
 ...BIRA_MISSIONS.map((payload,ordinal)=>({kind:'mission',id:payload.id,ordinal,payload})),
 ...BIRA_GRAMMAR.map((payload,ordinal)=>({kind:'grammar',id:payload.id,ordinal,payload})),
 ...BIRA_LAB.map((exercise,ordinal)=>({kind:'lab_practice',id:exercise.id,ordinal,payload:{...exercise,bank:bankMeta(exercise)}})),
 ...BIRA_BANK_CHECKS.map((payload,ordinal)=>({kind:'lab_check',id:payload.id,ordinal,payload})),
 ...STORY_CHAPTERS.map((payload,ordinal)=>({kind:'story_chapter',id:payload.id,ordinal,payload})),
 ...BIRA_TOPICS.map((payload,ordinal)=>({kind:'enrichment_topic',id:payload.id,ordinal,payload})),
 {kind:'supplemental_reading',id:BIRA_READING.id,ordinal:0,payload:BIRA_READING},
 {kind:'metadata',id:'runtime',ordinal:0,payload:{curriculum:BIRA_CURRICULUM,labTopics:LAB_TOPICS,labGroups:LAB_GROUPS,labMechanics:LAB_MECHANICS,story:BIRA_STORY,topicByStep:TOPIC_BY_STEP,synthesisCoverage:FOUNDATION_SYNTHESIS_COVERAGE}},
 {kind:'metadata',id:'editorial',ordinal:1,payload:{sourceNotes:BANK_SOURCE_NOTES,plan:JSON.parse(readFileSync('docs/bira-editorial/manifest.json','utf8'))}}
];
const unique=new Set(rows.map(r=>r.kind+':'+r.id));
if(unique.size!==rows.length)throw Error('Duplicate catalog ID');
const chunk=process.argv[2]??'summary';
if(chunk==='runtime-json'){
 const revision=process.argv[3];
 if(!revision||!/^[a-f0-9]{40}$/.test(revision))throw Error('Runtime export requires a 40-character revision ID');
 console.log(JSON.stringify({schemaVersion:1,revision,items:rows.filter(r=>!(r.kind==='metadata'&&r.id==='editorial'))}));
 process.exit(0);
}
if(chunk==='summary'){
 const counts=Object.fromEntries([...new Set(rows.map(r=>r.kind))].map(kind=>[kind,rows.filter(r=>r.kind===kind).length]));
 console.log(JSON.stringify({count:rows.length,counts,sha256:createHash('sha256').update(JSON.stringify(rows)).digest('hex')}));
 process.exit(0);
}
const selects=(r:typeof rows[number])=>chunk==='all'||chunk==='small'&&!['mission','grammar','lab_practice','lab_check','story_chapter','metadata'].includes(r.kind)||chunk==='grammar'&&r.kind==='grammar'||chunk==='metadata'&&r.kind==='metadata'||chunk==='checks'&&r.kind==='lab_check'||chunk==='story'&&r.kind==='story_chapter'||/^mission[0-5]$/.test(chunk)&&r.kind==='mission'&&Math.floor(r.ordinal/2)===Number(chunk.slice(7))||/^practice[0-3]$/.test(chunk)&&r.kind==='lab_practice'&&Math.floor(r.ordinal/25)===Number(chunk.slice(8));
const selected=rows.filter(selects);
if(!selected.length)throw Error('Empty export partition');
// Explicit local-only partition export. CI only prints summary counts.
if(process.env.CI)throw Error('Use summary mode in CI; do not emit catalog content to logs');
for(const row of selected)console.log('BIRA_ROW '+JSON.stringify(row));
console.log('BIRA_SUMMARY '+JSON.stringify({chunk,count:selected.length,sha256:createHash('sha256').update(JSON.stringify(selected)).digest('hex')}));
