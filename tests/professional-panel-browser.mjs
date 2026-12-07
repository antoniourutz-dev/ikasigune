import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {mkdir} from 'node:fs/promises';
import {applyKuObservation} from '../src/modules/abaco/math/kuTutor.ts';
import {getKuQuestions} from '../src/modules/abaco/math/kuCompetencies.ts';
import {normalizeAbacoProgress,normalizeMusikaProgress} from '../src/campus/studentAggregator.ts';
import {applyDoinuSession} from '../src/modules/musika/logic/doinuTutor.ts';
import {emptyTutor,applyTutorAttempt,BIRA_TUTOR_KEY} from '../src/modules/euskara/logic/biraTutor.ts';
import {resolveCatalogItem} from '../src/modules/euskara/logic/catalogContexts.ts';
import {normalizeEuskaraProgress} from '../src/modules/euskara/logic/progressStore.ts';
import {FIRST_BIRA_MISSION} from '../src/modules/euskara/data/biraCurriculum.ts';
import {emptyBiraLearning,isQuestion,advanceBiraStep,submitBiraAnswer,markBiraTranscript,submitBiraReview} from '../src/modules/euskara/logic/biraLearning.ts';
const require=createRequire(import.meta.url);
const {chromium}=require(join(process.env.RUNNER_TEMP,'bira-browser','node_modules','playwright'));
const url='http://127.0.0.1:4173/';
const artifacts='test-results/panels';await mkdir(artifacts,{recursive:true});
for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}if(i===59)throw Error('Preview did not become ready');await new Promise(r=>setTimeout(r,500));}
const D='2026-12-06',E='2026-12-07',other='p_'+'a'.repeat(32);
const math=normalizeAbacoProgress(null),q=getKuQuestions('aritmetica-visual')[0];
for(const day of [D,E])math.kuTutor=applyKuObservation(math.kuTutor,{topicId:q.topicId,day,mode:'tutor',questionId:q.id,correct:false,assisted:false});
const music=normalizeMusikaProgress(null);
for(const day of ['2026-11-12','2026-11-13','2026-11-16','2026-11-23',E])music.doinuTutor=applyDoinuSession(music.doinuTutor,{gameId:'note-reading',score:8,total:8,practicedConcepts:Array.from({length:8},()=>({conceptKey:'note:treble:C4'})),mistakes:[],doinuCapture:{level:1}},day);
let tutor=emptyTutor();const item=resolveCatalogItem('aux:0|0|ni');
for(const day of [D,E])tutor=applyTutorAttempt(tutor,item,false,'recall',day);
let mission=emptyBiraLearning(),m=FIRST_BIRA_MISSION;
for(const step of m.steps){
 if(isQuestion(step)){if(step.kind==='listen')mission=markBiraTranscript(mission,m.id);mission=submitBiraAnswer(mission,m.id,step.id,step.correct,step.kind==='listen'?'reading':step.kind==='write'?'recall':step.reading?'reading':'recognition');}
 mission=advanceBiraStep(mission,m.id,step.id,D);
}
for(const item of m.reviewItems)mission=submitBiraReview(mission,m.id,item.id,item.correct,E);
// Euskara Gunea starts in Basque; these checks read its Spanish support UI.
const euskara=normalizeEuskaraProgress(null);euskara.supportLanguage='es';euskara.biraLearning=mission;
const seed={
 'ikasigune_local_profiles_v1':JSON.stringify({version:1,ids:['principal',other]}),
 'ikasigune_profile_v1':JSON.stringify({displayName:'Ane prueba'}),
 'ikasigune_lang_v1':'es',
 'abaco_vivo_progress_v1':JSON.stringify(math),
 'musikalab_progress_v1':JSON.stringify(music),
 'euskara_gunea_progress_v1':JSON.stringify(euskara),
 ['ikasigune_pupil:'+other+':ikasigune_profile_v1']:JSON.stringify({displayName:'Iker prueba'}),
 ['ikasigune_pupil:'+other+':'+BIRA_TUTOR_KEY]:JSON.stringify(tutor),
};
const browser=await chromium.launch({headless:true});
try{
 for(const [name,viewport] of [['mobile',{width:390,height:844}],['desktop',{width:1440,height:900}]]){
  const context=await browser.newContext({viewport,locale:'es-ES',timezoneId:'Europe/Madrid',reducedMotion:'reduce',acceptDownloads:true});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const snap=label=>page.screenshot({path:artifacts+'/'+name+'-'+label+'.png',fullPage:true});
  try{
   await page.clock.setFixedTime(new Date(E+'T12:00:00Z'));
   await page.addInitScript(seed=>{if(!sessionStorage.getItem('pedagogy-seeded')){for(const [k,v] of Object.entries(seed))localStorage.setItem(k,v);sessionStorage.setItem('pedagogy-seeded','1');}},seed);
   await page.goto(url+'#/panel?tab=alumno');
   await page.getByTestId('student-next-step').waitFor();
   const student=page.getByTestId('pedagogical-overview-student');await student.waitFor();
   assert.match(await student.getByTestId('pedagogy-subject-matematicas').innerText(),/dificultad en dos o más fechas/);
   assert.match(await student.getByTestId('pedagogy-subject-musica').innerText(),/Comprobación histórica ≥14 días/);
   const bira=student.getByTestId('bira-mission-kaixo-bira');await bira.locator('summary').click();
   await bira.getByText('Práctica oral personal, sin evaluación automática.',{exact:true}).waitFor();
   assert.match(await bira.innerText(),/sin evidencia auditiva registrada/);
   assert.match(await bira.getByTestId('bira-delayed-review').innerText(),/3\/3 aciertos registrados/);
   await snap('student');
   const familyLink=page.locator('[data-testid="panel-audience"] a[href="#/panel?tab=familia"]');
   await familyLink.click();const family=page.getByTestId('pedagogical-overview-family');await family.waitFor();
   assert.match(await family.innerText(),/Cómo ayudar esta semana/);
   assert.equal(await familyLink.getAttribute('aria-current'),'page');
   await page.reload();await family.waitFor();
   const familyDetails=page.getByTestId('family-detailed-evidence');await familyDetails.locator(':scope > summary').click();await familyDetails.getByRole('heading',{name:'Historial de aprendizaje',exact:true}).waitFor();
   await snap('family');
   await page.locator('[data-testid="panel-audience"] a[href="#/panel?tab=docente"]').click();
   const teacher=page.getByTestId('teacher-pedagogy');await teacher.waitFor();
   const priorities=teacher.getByTestId('classroom-priorities');
   assert.match(await priorities.innerText(),/1\/2/);
   await priorities.getByRole('button',{name:'Euskara',exact:true}).click();
   assert.match(await priorities.getByTestId('classroom-priority-row').innerText(),/1\/1/);
   const selected=teacher.getByTestId('pedagogical-overview-teacher');
   await teacher.getByTestId('teacher-inspect-'+other).click();
   await selected.getByRole('heading',{name:/Iker prueba/}).waitFor();
   await selected.getByTestId('pedagogy-subject-matematicas').getByTestId('pedagogy-no-evidence').waitFor();
   assert.equal(await selected.locator('a[href^="#/euskara"]').count(),0);
   assert.equal(await page.evaluate(()=>sessionStorage.getItem('ikasigune_active_profile_v1')),null);
   const downloadPromise=page.waitForEvent('download');await teacher.getByRole('button',{name:'Exportar seguimiento CSV',exact:true}).click();
   const download=await downloadPromise;assert.match(download.suggestedFilename(),/^ikasigune-seguimiento-local-/);
   await download.saveAs(artifacts+'/'+name+'-report.csv');
   const {readFile}=await import('node:fs/promises');const csv=await readFile(artifacts+'/'+name+'-report.csv','utf8');
   assert.match(csv,/Ane prueba/);assert.match(csv,/Iker prueba/);assert.doesNotMatch(csv,/Nivel Euskara CEFR|XP Total/);
   await snap('teacher');
   await teacher.getByTestId('teacher-inspect-principal').click();await selected.getByRole('heading',{name:/Ane prueba/}).waitFor();
   await page.locator('[data-testid="panel-audience"] a[href="#/panel?tab=familia"]').click();
   await family.waitFor();await family.getByTestId('bira-mission-kaixo-bira').locator('summary').click();
   await family.getByRole('link',{name:'Ver aventura',exact:true}).click();
   await page.getByRole('heading',{name:'¡Misión realizada!',exact:true}).waitFor();
   assert.match(new URL(page.url()).hash,/mission=kaixo-bira/);
   assert.deepEqual(errors,[]);
   console.log('PASS '+name+' · learner, family, scoped classroom, evidence and CSV');
  }catch(error){await snap('failure').catch(()=>{});throw error;}finally{await context.close();}
 }
}finally{await browser.close();}
