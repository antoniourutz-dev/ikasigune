import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {mkdir} from 'node:fs/promises';
const require=createRequire(import.meta.url);
const {chromium}=require(join(process.env.RUNNER_TEMP,'bira-browser','node_modules','playwright'));
const url='http://127.0.0.1:4173/';
const artifacts='test-results/activity';
await mkdir(artifacts,{recursive:true});
for(let i=0;i<60;i++){
  try{if((await fetch(url)).ok)break;}catch{}
  if(i===59)throw Error('Preview did not become ready');
  await new Promise(resolve=>setTimeout(resolve,500));
}
const browser=await chromium.launch({headless:true});
const viewports=[['mobile',{width:390,height:844}],['desktop',{width:1440,height:900}]];
const button=(page,name)=>page.getByRole('button',{name,exact:true});
const feedback=page=>page.locator('[data-activity-ui="feedback"]');
const screenshot=(page,name)=>page.screenshot({path:artifacts+'/'+name+'.png',fullPage:true});
const progress=(page,subject)=>page.locator('[data-activity-ui="progress"][data-activity-subject="'+subject+'"] [role="progressbar"]');
const assertProgress=async(page,subject,now,total)=>{
  const p=progress(page,subject);await p.waitFor();
  assert.equal(await p.getAttribute('aria-valuenow'),String(now));
  assert.equal(await p.getAttribute('aria-valuemax'),String(total));
};
const assertTarget=async locator=>{
  const box=await locator.boundingBox();assert.ok(box&&box.height>=44,'Touch target shorter than 44px '+JSON.stringify(box));
};
async function scenario(name,viewport,subject,check){
  const context=await browser.newContext({viewport,locale:'es-ES',timezoneId:'Europe/Madrid',reducedMotion:'reduce'});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{await check(page);assert.deepEqual(errors,[]);console.log('PASS '+name+' · '+subject);}
  catch(e){await screenshot(page,name+'-'+subject+'-failure').catch(()=>{});throw e;}
  finally{await context.close();}
}
try{
  for(const [name,viewport] of viewports){
    await scenario(name,viewport,'ku',async page=>{
      await page.goto(url+'#/matematicas?view=practica&topic=tablas-multiplicar');
      const expr=page.getByTestId('math-practice-expression');await expr.waitFor();
      await assertProgress(page,'matematicas',0,5);
      const hint=button(page,'Pedir pista 1');await assertTarget(hint);await hint.click();
      await page.locator('[data-activity-ui="hint"]').waitFor();
      await button(page,'Escribir').click();
      const answer=page.locator('#practice-answer-input');
      const m=(await expr.innerText()).match(/(\d+)\s*×\s*(\d+)/);assert.ok(m);
      await answer.fill('0');await button(page,'Comprobar respuesta').click();
      await feedback(page).getByText('¡Tienes otra oportunidad!',{exact:true}).waitFor();
      assert.equal(await feedback(page).getAttribute('data-outcome'),'retry');
      await answer.fill(String(Number(m[1])*Number(m[2])));
      await button(page,'Comprobar 2.º intento').click();
      await feedback(page).getByText('¡Lo clavaste en el 2.º intento!',{exact:true}).waitFor();
      assert.equal(await feedback(page).getAttribute('data-outcome'),'assisted');
      await feedback(page).getByText('Con ayuda registrada',{exact:true}).waitFor();
      await assertProgress(page,'matematicas',1,5);
      assert.equal(await feedback(page).getByRole('status').count(),1);
      await assertTarget(button(page,'Siguiente ejercicio'));
      await screenshot(page,name+'-ku-assisted');
      for(let i=1;i<5;i++){
        await button(page,'Siguiente ejercicio').click();
        const match=(await expr.innerText()).match(/(\d+)\s*×\s*(\d+)/);assert.ok(match);
        await answer.fill(String(Number(match[1])*Number(match[2])));
        await button(page,'Comprobar respuesta').click();
        await feedback(page).waitFor();
      }
      await button(page,'Ver resumen de la serie').click();
      const metrics=page.getByTestId('math-practice-summary').locator('[data-activity-ui="metrics"]');
      await metrics.waitFor();assert.match(await metrics.innerText(),/4\/5/);assert.match(await metrics.innerText(),/83%/);
      assert.equal(await metrics.locator('[data-metric-kind="reward"]').count(),1);
      await screenshot(page,name+'-ku-results');
    });
    await scenario(name,viewport,'doinu',async page=>{
      const hash='#/musica?game=note-reading&level=1&clef=treble';
      await page.goto(url+hash);
      const shell=page.getByTestId('music-activity-shell');await shell.waitFor();
      await shell.getByRole('heading',{name:'¿Qué nota aparece en el pentagrama?',exact:true}).waitFor();
      await assertProgress(page,'musica',0,8);
      const choices=shell.locator('[data-activity-ui="answer"] button');
      assert.equal(await choices.count(),7);await assertTarget(choices.first());
      for(let i=0;i<8;i++){
        await choices.first().click();
        await feedback(page).waitFor();
        assert.ok(['correct','incorrect'].includes(await feedback(page).getAttribute('data-outcome')));
        assert.equal(await feedback(page).getByRole('status').count(),1);
        const next=button(page,'Siguiente');await assertTarget(next);
        if(i===0){
          await screenshot(page,name+'-doinu-feedback');
          const skip=page.getByRole('link',{name:'Saltar al contenido principal',exact:true});
          await skip.focus();await page.keyboard.press('Enter');
          await page.waitForFunction(()=>document.activeElement?.id==='ikasigune-main');
          assert.equal(new URL(page.url()).hash,hash);
          assert.equal(await progress(page,'musica').getAttribute('aria-valuenow'),'0');
          await next.focus();await page.keyboard.press('Enter');
        }else await next.click();
      }
      const result=shell.locator('[data-activity-ui="result"]');
      await result.getByRole('heading',{name:'Actividad completada',exact:true}).waitFor();
      const metrics=result.locator('[data-activity-ui="metrics"]');
      assert.equal(await metrics.locator('[data-metric-kind="evidence"]').count(),1);
      assert.equal(await metrics.locator('[data-metric-kind="reward"]').count(),1);
      assert.match(await metrics.innerText(),/XP/);
      await screenshot(page,name+'-doinu-results');
    });
    await scenario(name,viewport,'bira',async page=>{
      await page.clock.setFixedTime(new Date('2026-12-06T12:00:00Z'));
      await page.goto(url+'#/euskara?view=hasiera');
      await button(page,'EU + ES').click();
      await button(page,'Empezar aventura').click();
      await button(page,'Continuar').click();await button(page,'Continuar').click();
      await page.getByRole('heading',{name:'Saluda a Bira',exact:true}).waitFor();
      await assertProgress(page,'euskara',2,10);
      await page.getByRole('radio',{name:'Nor zara?',exact:true}).check();
      await button(page,'Comprobar').click();
      await feedback(page).getByText('Inténtalo otra vez.',{exact:true}).waitFor();
      assert.equal(await feedback(page).getAttribute('data-outcome'),'retry');
      assert.equal(await page.getByText('Kaixo! se usa para saludar.',{exact:true}).count(),0);
      assert.equal(await button(page,'Continuar').count(),0);
      await page.getByRole('radio',{name:'Kaixo!',exact:true}).check();
      await button(page,'Comprobar').click();await feedback(page).getByText('¡Muy bien!',{exact:true}).waitFor();
      assert.equal(await feedback(page).getAttribute('data-outcome'),'assisted');
      await feedback(page).getByText('Tras un reintento',{exact:true}).waitFor();
      await screenshot(page,name+'-bira-assisted');
      await button(page,'Continuar').click();
      const write=async value=>{await page.getByRole('textbox',{name:'Tu respuesta',exact:true}).fill(value);await button(page,'Comprobar').click();await button(page,'Continuar').click();};
      const choose=async value=>{await page.getByRole('radio',{name:value,exact:true}).check();await button(page,'Comprobar').click();await button(page,'Continuar').click();};
      await write('naiz');await button(page,'Continuar').click();
      assert.equal(await button(page,'Comprobar').isDisabled(),true);
      await button(page,'Leer en su lugar').click();await choose('Unai');
      await choose('Ni Miren naiz.');await button(page,'Terminar práctica oral').click();
      await write('Nor zara?');await write('Bera Maialen da!');
      const result=page.locator('[data-activity-ui="result"][data-activity-subject="euskara"]');
      await result.getByRole('heading',{name:'¡Misión realizada!',exact:true}).waitFor();
      const metrics=result.locator('[data-activity-ui="metrics"]');
      assert.match(await metrics.innerText(),/6\/6/);
      assert.match(await metrics.innerText(),/5\/6/);
      const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('euskara_gunea_progress_v1')));
      const records=stored.biraLearning.missions['kaixo-bira'].records;
      assert.equal(records.find(x=>x.stepId==='hello').firstCorrect,false);
      assert.equal(records.find(x=>x.stepId==='listen').mode,'reading');
      await result.getByText('No se registró un acierto auditivo al primer intento.',{exact:true}).waitFor();
      await screenshot(page,name+'-bira-results');
      await page.clock.setFixedTime(new Date('2026-12-07T12:00:00Z'));
      await page.goto(url+'#/euskara?view=hasiera');await page.reload();
      await button(page,'Repasar lo aprendido').click();
      await assertProgress(page,'euskara',0,3);
      const reviewWrite=async value=>{await page.getByRole('textbox',{name:'Tu respuesta',exact:true}).fill(value);await button(page,'Comprobar').click();};
      await reviewWrite('June naiz.');
      assert.equal(await page.getByText('June naiz. El pronombre ni es opcional.',{exact:true}).count(),0);
      await assertProgress(page,'euskara',1,3);
      await reviewWrite('Nor da?');
      assert.equal(await page.getByText('Nor zara? Con zu usamos zara.',{exact:true}).count(),0);
      await reviewWrite('Bera Xabier da.');
      await page.getByText('2/3 aciertos',{exact:true}).waitFor();
      await page.getByText('Nor zara? Con zu usamos zara.',{exact:true}).waitFor();
      await screenshot(page,name+'-bira-review');
    });
  }
}finally{await browser.close();}
