import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {mkdir} from 'node:fs/promises';
import {getKuQuestions} from '../src/modules/abaco/math/kuCompetencies.ts';
import {normalizeMusikaProgress} from '../src/campus/studentAggregator.ts';
import {applyDoinuSession} from '../src/modules/musika/logic/doinuTutor.ts';
import {nextBiraExplore} from '../src/modules/euskara/logic/biraExploration.ts';
import {emptyTutor,BIRA_TUTOR_KEY} from '../src/modules/euskara/logic/biraTutor.ts';
import {normalizeEuskaraProgress} from '../src/modules/euskara/logic/progressStore.ts';
const require=createRequire(import.meta.url);
const {chromium}=require(join(process.env.RUNNER_TEMP,'bira-browser','node_modules','playwright'));
const url='http://127.0.0.1:4173/',artifacts='test-results/tutors';
await mkdir(artifacts,{recursive:true});
for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}if(i===59)throw Error('Preview did not become ready');await new Promise(r=>setTimeout(r,500));}
const D='2026-12-06',E='2026-12-07';
const music=normalizeMusikaProgress(null);
const reading={gameId:'note-reading',score:8,total:8,practicedConcepts:Array.from({length:8},()=>({conceptKey:'note:treble:C4'})),mistakes:[],doinuCapture:{level:1}};
for(const day of [D,E])music.doinuTutor=applyDoinuSession(music.doinuTutor,reading,day);
// Euskara Gunea starts in Basque; these checks read its Spanish support UI.
const euskara=normalizeEuskaraProgress(null);euskara.supportLanguage='es';
const item=nextBiraExplore('hasiberriak',emptyTutor(),E);assert.ok(item);
const browser=await chromium.launch({headless:true});
const button=(page,name)=>page.getByRole('button',{name,exact:true});
try{
 for(const [name,viewport] of [['mobile',{width:390,height:844}],['desktop',{width:1440,height:900}]]){
  const context=await browser.newContext({viewport,locale:'es-ES',timezoneId:'Europe/Madrid',reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const snap=label=>page.screenshot({path:artifacts+'/'+name+'-'+label+'.png',fullPage:true});
  try{
   await page.clock.setFixedTime(new Date(E+'T12:00:00Z'));
   await page.addInitScript(seed=>{if(!sessionStorage.getItem('tutor-test-seed')){localStorage.setItem('ikasigune_lang_v1','es');localStorage.setItem('musikalab_progress_v1',JSON.stringify(seed.music));localStorage.setItem('euskara_gunea_progress_v1',JSON.stringify(seed.euskara));sessionStorage.setItem('tutor-test-seed','1');}},{music,euskara});
   await page.goto(url+'#/matematicas?view=tutor&topic=tablas-multiplicar');
   const goal=page.getByTestId('learning-goal');await goal.waitFor();assert.match(await goal.innerText(),/Resolver multiplicaciones/);
   await button(page,'Empezar 3 ejercicios').click();
   await button(page,'Pedir pista 1').click();await page.getByText('Pista 1 · Orientación',{exact:true}).waitFor();
   await button(page,'Pedir pista 2').click();await page.getByText('Pista 2 · Estrategia:',{exact:true}).waitFor();
   const input=page.locator('#ku-tutor-input');
   const question=await page.locator('p').filter({hasText:/^Calcula \d+ × \d+\.$/}).first().innerText();
   const q=getKuQuestions('tablas-multiplicar').find(x=>x.prompt===question);assert.ok(q,question);
   await input.fill(q.display);await button(page,'Comprobar').click();
   const feedback=page.locator('[data-activity-ui="feedback"]');await feedback.getByText('Correcto con ayuda',{exact:true}).waitFor();
   assert.equal(await feedback.getAttribute('data-outcome'),'assisted');
   const ku=await page.evaluate(()=>JSON.parse(localStorage.getItem('abaco_vivo_progress_v1')).kuTutor.entries.find(e=>e.topicId==='tablas-multiplicar'));
   assert.equal(ku.tutorCorrect,0);assert.equal(ku.assisted,1);assert.equal(ku.stage,0);await snap('ku');
   await page.goto(url+'#/matematicas?view=practica&topic=tablas-multiplicar');
   const expr=page.getByTestId('math-practice-expression');await expr.waitFor();
   await button(page,'Intermedio').click();await button(page,'Escribir').click();
   for(let i=0;i<2;i++){
    await button(page,'Pedir pista 1').click();
    const m=(await expr.innerText()).match(/(\d+)\s*×\s*(\d+)/);assert.ok(m);
    await page.locator('#practice-answer-input').fill(String(Number(m[1])*Number(m[2])));
    await button(page,'Comprobar respuesta').click();await feedback.waitFor();
    assert.equal(await feedback.getAttribute('data-outcome'),'assisted');
    await button(page,'Siguiente ejercicio').click();
   }
   await page.getByText('Dos ejercicios seguidos necesitaron ayuda o quedaron sin resolver. Volvemos a Inicial.',{exact:true}).waitFor();
   await snap('ku-adaptive');
   await page.goto(url+'#/musica?section=tutor&skill=read%3Atreble%3A1');
   await goal.waitFor();assert.match(await goal.innerText(),/7 de 8 respuestas correctas/);
   const next=page.getByTestId('doinu-next-skill');await next.waitFor();
   await next.getByRole('button',{name:'Explorar objetivo',exact:true}).click();
   assert.match(await goal.innerText(),/nivel 2/);await snap('doinu');
   await page.goto(url+'#/euskara?view=tailerra&review=1&form='+encodeURIComponent(item.id));
   await page.locator('#bira-practice-answer').waitFor();
   await goal.waitFor();assert.match(await goal.innerText(),/Recuperar la forma indicada/);
   await button(page,'Pedir pista 1').click();await button(page,'Pedir pista 2').click();
   await page.locator('#bira-practice-answer').fill(item.answer);
   await button(page,'Comprobar').click();await feedback.getByText('Correcto con ayuda',{exact:true}).waitFor();
   assert.equal(await feedback.getAttribute('data-outcome'),'assisted');
   const getRow=()=>page.evaluate(({key,id})=>JSON.parse(localStorage.getItem(key)).entries.find(e=>e.id===id),{key:BIRA_TUTOR_KEY,id:item.id});
   const guided=await getRow();assert.equal(guided.stage,0);assert.equal(guided.recallAttempts,0);assert.deepEqual(guided.trace.days[0].modes,[['guided',1,1]]);
   await snap('bira');
   await button(page,'Siguiente').click();await button(page,'Practicar forma').click();
   await button(page,'Ver solución').click();await feedback.getByText('Solución consultada',{exact:true}).waitFor();assert.deepEqual(await getRow(),guided);
   await button(page,'Siguiente').click();await button(page,'Practicar forma').click();
   await page.locator('#bira-practice-answer').fill(item.answer);await button(page,'Comprobar').click();await feedback.getByText('¡Correcto!',{exact:true}).waitFor();
   const independent=await getRow();assert.equal(independent.stage,1);assert.equal(independent.recallAttempts,1);
   await page.goto(url+'#/');await page.getByTestId('kimu-next-objective').waitFor();
   assert.deepEqual(errors,[]);
   console.log('PASS '+name+' · goals, guided practice, adaptation and tutor coordination');
  }catch(e){await snap('failure').catch(()=>{});throw e;}finally{await context.close();}
 }
}finally{await browser.close();}
