import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { writeFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const root=resolve(import.meta.dirname,'..');
const packageRoot=process.env.MUSIKA_PLAYWRIGHT_ROOT;
if(!packageRoot)throw new Error('Set MUSIKA_PLAYWRIGHT_ROOT to an isolated Playwright installation');
const {chromium}=createRequire(join(packageRoot,'package.json'))('playwright');
execFileSync(process.execPath,['scripts/build-musika-catalog.mjs','--preview'],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,['scripts/build-musika-audio.mjs','--preview'],{cwd:root,stdio:'inherit'});
const html=join(root,'public/musika/catalog/v1/smoke.html');
writeFileSync(html,'<!doctype html><meta charset="utf-8"><title>Musika catalogue smoke</title>');
const origin='http://127.0.0.1:4179';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','4179','--strictPort'],{cwd:root,stdio:'inherit'});
let browser;
try{
  let ready=false;
  for(let i=0;i<60;i++){
    if(server.exitCode!==null)throw new Error('Vite exited before smoke');
    try{if((await fetch(origin+'/musika/catalog/v1/smoke.html')).ok){ready=true;break;}}catch{}
    await sleep(500);
  }
  assert.ok(ready,'Vite did not start');
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage();
  await page.goto(origin+'/musika/catalog/v1/smoke.html');
  const results=await page.evaluate(async()=>{
    const {loadSharedCatalog,loadSharedPiece}=await import('/src/modules/musika/library/sharedCatalog.ts');
    const {getPianoPractice,getReadingPractice,getRhythmPractices}=await import('/src/modules/musika/library/repertoirePractice.ts');
    const requests=[];
    const request=(input,init)=>{requests.push(String(input));return fetch(input,init);};
    const catalog=await loadSharedCatalog(true,undefined,request);
    const indexRequests=[...requests];
    const resources=[];
    for(const entry of catalog.resources){
      try{
        const piece=await loadSharedPiece(entry,undefined,request);
        const bars=getRhythmPractices(piece,entry.id);
        const rhythmTotals=bars.reduce((s,b)=>({source:s.source+b.sourceHits,mapped:s.mapped+b.mappedHits,omitted:s.omitted+b.omittedHits,merged:s.merged+b.mergedHits,shifted:s.shifted+b.shiftedHits,approximate:s.approximate+b.approximateHits}),{source:0,mapped:0,omitted:0,merged:0,shifted:0,approximate:0});
        resources.push({id:entry.id,revision:entry.revision,sha256:entry.asset.sha256,format:entry.format,style:entry.style,notes:piece.metrics.notes,expected:entry.notes,difficulty:piece.difficulty,piano:!!getPianoPractice(piece,entry.id),reading:!!getReadingPractice(piece),rhythms:bars.length,rhythmTotals,warnings:piece.warnings});
      }catch(error){resources.push({id:entry.id,error:String(error)});}
    }
    return {indexRequests,requests,resources};
  });
  if(process.env.MUSIKA_CATALOG_REPORT)writeFileSync(process.env.MUSIKA_CATALOG_REPORT,JSON.stringify({scope:'Automated browser parse and adapter compatibility; not acoustic or pedagogical approval',...results},null,2)+'\n');
  console.log('Musika browser smoke:',JSON.stringify(results,null,2));
  assert.deepEqual(results.indexRequests,['/musika/catalog/v1/preview.json']);
  assert.ok(results.resources.length>=14);
  assert.equal(results.requests.length,results.resources.length+1);
  assert.ok(results.resources.every(r=>!r.error),results.resources.filter(r=>r.error).map(r=>r.id+': '+r.error).join('; '));
  assert.ok(results.resources.every(r=>r.notes>0&&r.notes<=r.expected),'invalid normalized note count');
  assert.equal(results.resources.find(r=>r.id==='groove-funk-138')?.rhythms,16);
  assert.ok(results.resources.some(r=>r.piano));
  assert.ok(results.resources.filter(r=>r.format==='musicxml').every(r=>r.reading||r.piano),'Every score must support at least one teaching activity');
  assert.ok(results.resources.filter(r=>r.format==='midi').every(r=>r.rhythms>0),'Every drum MIDI must project to a rhythm activity');
  const audio=await page.evaluate(async()=>{
    const {loadSharedAudioCatalog,loadSharedAudioBytes}=await import('/src/modules/musika/library/sharedAudio.ts');
    const requests=[];const request=(input,init)=>{requests.push(String(input));return fetch(input,init);};
    const index=await loadSharedAudioCatalog(true,undefined,request),indexRequests=[...requests],ctx=new AudioContext(),resources=[];
    try{for(const r of index.resources){try{const bytes=await loadSharedAudioBytes(r,true,undefined,request);const buffer=await ctx.decodeAudioData(bytes);resources.push({id:r.id,format:r.format,duration:buffer.duration,channels:buffer.numberOfChannels,sampleRate:buffer.sampleRate});}catch(e){resources.push({id:r.id,error:String(e)});}}}finally{await ctx.close();}
    return {indexRequests,requests,resources};
  });
  console.log('Musika audio smoke:',JSON.stringify(audio,null,2));
  if(process.env.MUSIKA_AUDIO_REPORT)writeFileSync(process.env.MUSIKA_AUDIO_REPORT,JSON.stringify(audio,null,2)+'\n');
  assert.deepEqual(audio.indexRequests,['/musika/audio/v1/preview.json']);
  assert.equal(audio.resources.length,31);
  assert.equal(audio.requests.length,32);
  assert.ok(audio.resources.every(r=>!r.error&&r.duration>0&&r.duration<=90&&r.channels<=2),audio.resources.filter(r=>r.error||r.duration>90||r.channels>2).map(r=>r.id+': '+(r.error||r.duration)).join('; '));
}finally{
  if(browser)await browser.close();
  server.kill();
  rmSync(html,{force:true});
}
