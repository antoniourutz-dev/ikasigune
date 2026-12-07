import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {mkdir,writeFile} from 'node:fs/promises';
const require=createRequire(import.meta.url),prefix=join(process.env.RUNNER_TEMP,'bira-browser','node_modules');
const engines=require(join(prefix,'playwright')),engine=process.argv[2]??'chromium';
assert.ok(['chromium','firefox','webkit'].includes(engine));
const url='http://127.0.0.1:4173/',artifacts='test-results/compatibility';
await mkdir(artifacts,{recursive:true});
for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}if(i===59)throw Error('Preview did not become ready');await new Promise(r=>setTimeout(r,500));}
const browser=await engines[engine].launch({headless:true}),reports=[];
try{
 for(const [name,viewport] of [['mobile',{width:390,height:844}],['desktop',{width:1440,height:900}]]){
  const context=await browser.newContext({viewport,locale:'es-ES',timezoneId:'Europe/Madrid',reducedMotion:'reduce'});
  await context.addInitScript({path:join(prefix,'axe-core','axe.min.js')});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const measure=async(label)=>{
   const sizes=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
   assert.ok(sizes.scroll<=sizes.width+2,engine+' '+name+' '+label+' page overflow '+JSON.stringify(sizes));
  };
  const audit=async(label)=>{
   const result=await page.evaluate(async()=>{const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.length}))};});
   reports.push({name,route:label,...result});
   console.log('A11Y_SAMPLE '+JSON.stringify({engine,name,route:label,violations:result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length,targets:v.nodes.map(n=>n.target)}))}));
   // Initial report, not a claim of conformance. Gate route-independent
   // essentials and measured contrast; remaining findings must be triaged before release.
   const blocking=new Set(['document-title','html-has-lang','html-lang-valid','color-contrast']);
   assert.deepEqual(result.violations.filter(v=>blocking.has(v.id)),[]);
  };
  try{
   await page.goto(url+'#/');await page.getByTestId('campus-home').waitFor();await page.getByTestId('kimu-next-action').waitFor();
   await measure('campus');await audit('campus');
   const perf=await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return {domContentLoadedMs:Math.round(n.domContentLoadedEventEnd),durationMs:Math.round(n.duration),localResourceBytes:performance.getEntriesByType('resource').filter(r=>r.name.startsWith(location.origin)).reduce((n,r)=>n+(r.encodedBodySize||0),0)};});
   console.log('LOCAL_LOAD_SAMPLE '+JSON.stringify({engine,name,...perf}));
   // Open a deferred disclosure and verify its lazy content actually mounts.
   const map=page.getByTestId('campus-world-map');await map.locator(':scope > summary').click();await map.locator('img').first().waitFor();await measure('map');
   await page.goto(url+'#/matematicas?view=tutor&topic=tablas-multiplicar');await page.getByTestId('learning-goal').filter({hasText:'Resolver multiplicaciones'}).waitFor();await measure('math');
   await page.goto(url+'#/musica?section=tutor&skill=read%3Atreble%3A1');await page.getByTestId('learning-goal').filter({hasText:'7 de 8 respuestas correctas'}).waitFor();await measure('music');
   await page.goto(url+'#/euskara?view=tailerra&review=1');await page.locator('h1,h2').first().waitFor();await measure('euskara');
   await page.goto(url+'#/panel?tab=familia');await page.getByTestId('pedagogical-overview-family').waitFor();await measure('family');await audit('family');
   await page.screenshot({path:artifacts+'/'+engine+'-'+name+'.png',fullPage:true});
   assert.deepEqual(errors,[]);
   console.log('PASS '+engine+' '+name+' · navigation, responsive layout and accessibility sample');
  }finally{await context.close();}
 }
}finally{await writeFile(artifacts+'/'+engine+'-axe.json',JSON.stringify(reports,null,2));await browser.close();}
