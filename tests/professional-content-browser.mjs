import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {mkdir,readFile} from 'node:fs/promises';
import {getKuQuestions} from '../src/modules/abaco/math/kuCompetencies.ts';
import {applyKuObservation} from '../src/modules/abaco/math/kuTutor.ts';
import {normalizeAbacoProgress,normalizeMusikaProgress} from '../src/campus/studentAggregator.ts';
import {applyDoinuSession} from '../src/modules/musika/logic/doinuTutor.ts';
import {normalizeEuskaraProgress} from '../src/modules/euskara/logic/progressStore.ts';
import {FIRST_BIRA_MISSION} from '../src/modules/euskara/data/biraCurriculum.ts';
import {emptyBiraLearning,isQuestion,advanceBiraStep,submitBiraAnswer,markBiraTranscript} from '../src/modules/euskara/logic/biraLearning.ts';
const require=createRequire(import.meta.url);
const {chromium}=require(join(process.env.RUNNER_TEMP,'bira-browser','node_modules','playwright'));
const url='http://127.0.0.1:4173/',artifacts='test-results/content';
await mkdir(artifacts,{recursive:true});
for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}if(i===59)throw Error('Preview did not become ready');await new Promise(r=>setTimeout(r,500));}
const D='2026-12-07',m=FIRST_BIRA_MISSION,math=normalizeAbacoProgress(null),music=normalizeMusikaProgress(null);
for(const q of getKuQuestions('fracciones-porciones').slice(0,2))math.kuTutor=applyKuObservation(math.kuTutor,{topicId:q.topicId,day:D,mode:'tutor',questionId:q.id,correct:true,assisted:false});
music.doinuTutor=applyDoinuSession(music.doinuTutor,{gameId:'measure-surgeon',score:6,total:6,practicedConcepts:Array.from({length:6},()=>({conceptKey:'surgeon:complete-bar:4/4'})),mistakes:[],doinuCapture:{level:1}},D);
let mission=emptyBiraLearning(),beforeListen;
for(const step of m.steps){
 if(step.kind==='listen'){beforeListen=mission;mission=markBiraTranscript(mission,m.id);}
 if(isQuestion(step))mission=submitBiraAnswer(mission,m.id,step.id,step.correct,step.kind==='listen'?'reading':step.kind==='write'?'recall':step.reading?'reading':'recognition');
 mission=advanceBiraStep(mission,m.id,step.id,D);
}
// Euskara Gunea starts in Basque; these checks read its Spanish support UI.
const euskara=normalizeEuskaraProgress(null);euskara.supportLanguage='es';euskara.biraLearning=mission;
const seed={'ikasigune_lang_v1':'es','ikasigune_profile_v1':JSON.stringify({displayName:'Ane prueba'}),'abaco_vivo_progress_v1':JSON.stringify(math),'musikalab_progress_v1':JSON.stringify(music),'euskara_gunea_progress_v1':JSON.stringify(euskara)};
const browser=await chromium.launch({headless:true});
try{
 for(const [name,viewport] of [['mobile',{width:390,height:844}],['desktop',{width:1440,height:900}]]){
  const context=await browser.newContext({viewport,locale:'es-ES',timezoneId:'Europe/Madrid',reducedMotion:'reduce',acceptDownloads:true});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const snap=label=>page.screenshot({path:artifacts+'/'+name+'-'+label+'.png',fullPage:true});
  try{
   await page.clock.setFixedTime(new Date(D+'T12:00:00Z'));
   await page.addInitScript(seed=>{if(!sessionStorage.getItem('content-seeded')){for(const [k,v] of Object.entries(seed))localStorage.setItem(k,v);sessionStorage.setItem('content-seeded','1');}},seed);
   await page.goto(url+'#/panel?tab=alumno');
   await page.getByTestId('pedagogical-overview-student').waitFor();
   const disclosure=page.getByTestId('transfer-disclosure');await disclosure.locator(':scope > summary').click();
   for(const [id,value] of [['ku-library-frac-v1','9'],['doinu-silence-meter-v1','2'],['bira-library-intro-v1','naiz zara']]){
    const card=page.getByTestId('transfer-'+id);await card.locator('input').fill(value);
    await card.getByRole('button',{name:'Registrar primera respuesta',exact:true}).click();
    await card.locator('[data-activity-ui="feedback"]').waitFor();
   }
   const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('ikasigune_transfer_v1')));
   assert.deepEqual(state.records.map(r=>r.correct),[false,true,true]);assert.doesNotMatch(JSON.stringify(state),/naiz|zara/);
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('abaco_vivo_progress_v1')).xp),math.xp);
   await snap('transfer');
   await page.reload();await disclosure.locator(':scope > summary').click();
   await page.getByTestId('transfer-ku-library-frac-v1').locator('[data-activity-ui="feedback"]').waitFor();
   assert.equal(await page.getByTestId('transfer-ku-library-frac-v1').locator('input').count(),0);
   await page.locator('[data-testid="panel-audience"] a[href="#/panel?tab=docente"]').click();
   await page.getByTestId('teacher-pedagogy').waitFor();
   const matrix=page.getByTestId('teacher-content-matrix');await matrix.locator(':scope > summary').click();
   const content=matrix.getByTestId('content-matrix');await content.waitFor();
   await content.getByLabel('Buscar objetivo o contenido').fill('fracciones-porciones');
   const row=content.locator('details').filter({hasText:/fracciones/i}).first();await row.locator('summary').click();await row.getByText('Comprobar',{exact:true}).waitFor();
   await snap('matrix');
   const p=page.waitForEvent('download');await content.getByRole('button',{name:'Exportar matriz CSV',exact:true}).click();const dl=await p;
   assert.equal(dl.suggestedFilename(),'ikasigune-matriz-curricular.csv');await dl.saveAs(artifacts+'/'+name+'-matrix.csv');
   const csv=await readFile(artifacts+'/'+name+'-matrix.csv','utf8');assert.match(csv,/math-topic:fracciones-porciones/);assert.match(csv,/pending-human-review/);assert.doesNotMatch(csv,/Ane prueba/);
   assert.deepEqual(errors,[]);
   console.log('PASS '+name+' · curriculum matrix, first application response and local evidence');
  }catch(e){await snap('failure').catch(()=>{});throw e;}finally{await context.close();}
 }
 // Synthetic browser voice: no physical audio claim. End without start must
 // fail; the reading fallback remains usable and conservatively classified.
 const context=await browser.newContext({locale:'es-ES',timezoneId:'Europe/Madrid',viewport:{width:390,height:844}});
 const page=await context.newPage();
 try{
  await page.addInitScript(seed=>{
   localStorage.setItem('ikasigune_lang_v1','es');localStorage.setItem('euskara_gunea_progress_v1',JSON.stringify(seed));
   class VoiceUtterance{constructor(text){this.text=text;}}
   const fake=new EventTarget();
   fake.getVoices=()=>[{lang:'es-ES',localService:true},{lang:'eu-ES',localService:true}];
   fake.speak=u=>queueMicrotask(()=>u.onend?.());fake.cancel=()=>{};
   Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:VoiceUtterance,configurable:true});
  },{...euskara,biraLearning:beforeListen});
  await page.goto(url+'#/euskara?view=abentura&mission=kaixo-bira');
  const listen=page.getByRole('button',{name:'Escuchar',exact:true});await listen.click();
  await page.getByText(/No hay audio vasco disponible o la reproducción ha fallado/).waitFor();
  assert.equal(await page.getByRole('radio',{name:'Unai',exact:true}).isEnabled(),false);
  await page.getByRole('button',{name:'Leer en su lugar',exact:true}).click();
  await page.getByRole('radio',{name:'Unai',exact:true}).check();
  await page.getByRole('button',{name:'Comprobar',exact:true}).click();
  await page.getByText('Lectura, no escucha',{exact:true}).waitFor();
  await page.screenshot({path:artifacts+'/audio-fallback.png',fullPage:true});
  console.log('PASS synthetic audio failure · no false listening credit');
 }finally{await context.close();}
}finally{await browser.close();}
