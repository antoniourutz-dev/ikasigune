import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {join} from 'node:path';
// Static dependencies of the HTML entry only; no async chunks, external
// resources or claim about network transfer/real-user Core Web Vitals.
const root='dist',manifest=JSON.parse(await readFile(join(root,'.vite/manifest.json'),'utf8'));
const entry=Object.keys(manifest).find(k=>manifest[k].isEntry&&k==='index.html');
assert.ok(entry,'Missing index.html manifest entry');
const visited=new Set(),files=new Set();
function visit(id){
 if(visited.has(id))return;visited.add(id);
 const chunk=manifest[id];assert.ok(chunk,'Unknown manifest entry '+id);
 files.add(chunk.file);for(const file of chunk.css??[])files.add(file);
 for(const dep of chunk.imports??[])visit(dep);
}
visit(entry);
const rows=await Promise.all([...files].sort().map(async file=>{
 const data=await readFile(join(root,file));
 return {file,bytes:data.length,gzipBytes:gzipSync(data).length};
}));
const entryBytes=rows.find(x=>x.file===manifest[entry].file).bytes;
const staticGzip=rows.reduce((n,x)=>n+x.gzipBytes,0);
const budgets={entryBytes:600000,staticGzipBytes:650*1024};
const report={entryBytes,staticGzipBytes:staticGzip,budgets,files:rows};
await mkdir('test-results/performance',{recursive:true});
await writeFile('test-results/performance/startup.json',JSON.stringify(report,null,2));
console.log('STARTUP_BUDGET '+JSON.stringify(report));
assert.ok(entryBytes<=budgets.entryBytes,'Startup entry exceeds budget');
assert.ok(staticGzip<=budgets.staticGzipBytes,'Static startup JS/CSS exceeds compressed budget');
