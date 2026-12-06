import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
const require=createRequire(import.meta.url);
const {chromium}=require(join(process.env.RUNNER_TEMP,'bira-browser','node_modules','playwright'));
const url='http://127.0.0.1:4173/#/euskara?view=hasiera';
const screenshots='test-results/bira';
await mkdir(screenshots,{recursive:true});
for(let i=0;i<60;i++){
  try{const response=await fetch(url.split('#')[0]);if(response.ok)break;}catch{}
  if(i===59)throw Error('Preview did not become ready');
  await new Promise(resolve=>setTimeout(resolve,500));
}
const browser=await chromium.launch({headless:true});
const forbidden=/\b(?:A1|A2|B1|B2|C1|C2|CEFR|MCER|EGA)\b/i;
try{
  for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
    const context=await browser.newContext({viewport,timezoneId:'Europe/Madrid',locale:'es-ES'});
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(String(error)));
    const button=(label)=>page.getByRole('button',{name:label,exact:true});
    const heading=(label)=>page.getByRole('heading',{name:label,exact:true});
    const check=async(label)=>{
      await heading(label).waitFor();
      const text=await page.locator('body').innerText();
      assert.doesNotMatch(text,forbidden,'Visible academic labels on '+label);
      const widths=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth}));
      assert.ok(widths.scroll<=widths.client+2,'Horizontal overflow on '+label+': '+JSON.stringify(widths));
    };
    const choose=async(answer)=>{
      await page.getByRole('radio',{name:answer,exact:true}).check();
      await button('Comprobar').click();
    };
    const write=async(answer)=>{
      await page.getByRole('textbox',{name:'Tu respuesta',exact:true}).fill(answer);
      await button('Comprobar').click();
    };
    const next=()=>button('Continuar').click();
    try{
      await page.clock.setFixedTime(new Date('2026-12-06T12:00:00Z'));
      await page.goto(url);
      await button('EU + ES').click();
      await check('Kaixo, Bira!');
      await page.screenshot({path:screenshots+'/'+name+'-home.png',fullPage:true});
      await button('Empezar aventura').click();
      await check('¡Bienvenido al puerto!');
      await page.getByRole('list',{name:'Fases de la aventura'}).getByText('Descubrir',{exact:true}).waitFor();
      await button('Ver traducción').click();
      await page.getByText('¡Buenos días! Soy Ane.',{exact:true}).waitFor();
      await button('Ocultar traducción').click();
      assert.equal(await page.getByText('¡Buenos días! Soy Ane.',{exact:true}).count(),0);
      await page.screenshot({path:screenshots+'/'+name+'-dialogue.png',fullPage:true});
      await next();
      await check('La clave de las frases');
      await next();
      await check('Saluda a Bira');
      await choose('Nor zara?');
      await page.getByText('Inténtalo otra vez.',{exact:true}).waitFor();
      await page.getByText('Bira te ha saludado. Busca la opción que devuelve ese saludo.',{exact:true}).waitFor();
      assert.equal(await page.getByText('Kaixo! se usa para saludar.',{exact:true}).count(),0);
      assert.equal(await button('Continuar').count(),0);
      await choose('Kaixo!');
      await page.getByText('¡Muy bien!',{exact:true}).waitFor();
      await next();
      await check('Completa la frase');
      await page.reload();
      await button('Continuar aprendiendo').click();
      await check('Completa la frase');
      await write('naiz');
      await next();
      await check('Conoce a otra persona');
      await next();
      await check('Una voz en el puerto');
      assert.equal(await button('Comprobar').isDisabled(),true);
      await button('Leer en su lugar').click();
      await page.reload();
      await button('Continuar aprendiendo').click();
      await check('Una voz en el puerto');
      await page.getByText('Kaixo! Unai naiz.',{exact:true}).waitFor();
      await choose('Unai');
      await next();
      await check('Habla con Bira');
      await choose('Ni Miren naiz.');
      await next();
      await check('Tu turno de hablar');
      await button('Terminar práctica oral').click();
      await check('Un nuevo personaje');
      await write('Nor zara?');
      await next();
      await check('Último reto');
      await button('Consultar mi gramática').click();
      await check('Mi cuaderno de gramática');
      await page.getByRole('textbox',{name:'Buscar',exact:true}).fill('nor');
      await page.getByRole('checkbox',{name:'Solo las trabajadas'}).check();
      await heading('Preguntar quién es alguien').waitFor();
      await page.screenshot({path:screenshots+'/'+name+'-grammar.png',fullPage:true});
      await button('Volver a la aventura').click();
      await check('Último reto');
      await write('Bera Maialen da!');
      await next();
      await check('¡Misión realizada!');
      await page.getByText('No se registró un acierto auditivo al primer intento.',{exact:true}).waitFor();
      await page.getByText('Mañana podrás repasar con situaciones nuevas.',{exact:true}).waitFor();
      const progress=await page.evaluate(()=>JSON.parse(localStorage.getItem('euskara_gunea_progress_v1')));
      const saved=progress.biraLearning.missions['kaixo-bira'];
      assert.equal(saved.records.filter(x=>x.confirmed).length,10);
      assert.equal(saved.records.find(x=>x.stepId==='hello').firstCorrect,false);
      assert.equal(saved.records.find(x=>x.stepId==='listen').mode,'reading');
      assert.ok(saved.helpStepIds.includes('transfer-other'));
      assert.equal(saved.completedOn,'2026-12-06');
      assert.equal(saved.review,undefined);
      await page.screenshot({path:screenshots+'/'+name+'-completed.png',fullPage:true});
      await page.clock.setFixedTime(new Date('2026-12-07T12:00:00Z'));
      await page.reload();
      await button('Repasar lo aprendido').click();
      await check('Repasa con Bira');
      await write('June naiz.');
      assert.equal(await page.getByText('June naiz. El pronombre ni es opcional.',{exact:true}).count(),0);
      await write('Nor da?');
      assert.equal(await page.getByText('Nor zara? Con zu usamos zara.',{exact:true}).count(),0);
      await write('Bera Xabier da.');
      await page.getByText('2/3 aciertos',{exact:true}).waitFor();
      await page.getByText('Nor zara? Con zu usamos zara.',{exact:true}).waitFor();
      await page.screenshot({path:screenshots+'/'+name+'-review.png',fullPage:true});
      const review=await page.evaluate(()=>JSON.parse(localStorage.getItem('euskara_gunea_progress_v1')).biraLearning.missions['kaixo-bira'].review);
      assert.deepEqual(review.records.map(x=>x.correct),[true,false,true]);
      assert.equal(errors.length,0,errors.join('\n'));
      console.log(name+': guided mission, persistence, grammar, delayed review and layout checks passed');
    }catch(error){
      await page.screenshot({path:screenshots+'/'+name+'-failure.png',fullPage:true}).catch(()=>{});
      throw error;
    }finally{await context.close();}
  }
}finally{await browser.close();}
