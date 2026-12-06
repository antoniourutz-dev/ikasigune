import { FINAL_ADVENTURES } from '../src/modules/euskara/data/biraFinalFoundations.ts';
import { EVERYDAY_ADVENTURES } from '../src/modules/euskara/data/biraEverydayAdventures.ts';
import { EARLY_ADVENTURES } from '../src/modules/euskara/data/biraEarlyAdventures.ts';
import { STORY_CHAPTERS } from '../src/modules/euskara/data/biraStory.ts';
import { BIRA_BANK_PRACTICE, BIRA_BANK_CHECKS } from '../src/modules/euskara/data/biraBank.ts';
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
      // Library is independent of guided progression and exposes no assessment answers.
      await page.getByRole('button',{name:/Biblioteca de Bira Consulta gramática/}).click();
      await check('Biblioteca de Bira');
      const categories=page.getByRole('group',{name:'Categorías gramaticales'});
      await categories.getByRole('button',{name:/Verbos/}).click();
      assert.equal(await categories.getByRole('button',{name:/Verbos/}).getAttribute('aria-pressed'),'true');
      await categories.getByRole('button',{name:/Todos/}).click();
      await page.getByRole('button',{name:/Ver más \(/}).click();
      const libraryNav=page.getByRole('navigation',{name:'Secciones de la biblioteca'});
      await page.getByRole('textbox',{name:'Buscar en la biblioteca'}).fill('Nor zara');
      await page.getByRole('button',{name:/Nor zara\?/i}).click();
      await check('Mi cuaderno de gramática');
      await page.getByRole('heading',{name:'Ejemplos comparados'}).waitFor();
      await button('Volver').click();
      await check('Biblioteca de Bira');
      await page.getByRole('textbox',{name:'Buscar en la biblioteca'}).fill('izan singular');
      await page.getByRole('button',{name:/Izan: yo, tú, él\/ella/}).click();
      await check('Mi cuaderno de gramática');
      await page.getByRole('heading',{name:'Mapa de estructuras',exact:true}).waitFor();
      await page.getByRole('heading',{name:'Errores y contrastes de uso',exact:true}).waitFor();
      await page.getByRole('radio',{name:'naiz',exact:true}).check();
      await button('Comprobar respuesta').click();
      await page.getByText('Revisa el modelo',{exact:true}).waitFor();
      await button('Intentar de nuevo').click();
      await page.getByRole('radio',{name:'zara',exact:true}).check();
      await button('Comprobar respuesta').click();
      await page.getByText('¡Correcto!',{exact:true}).waitFor();
      await page.getByRole('heading',{name:'Practica esta estructura',exact:true}).waitFor();
      await page.getByRole('heading',{name:'Lecturas relacionadas',exact:true}).waitFor();
      await page.screenshot({path:screenshots+'/'+name+'-grammar-depth.png',fullPage:true});
      await button('Volver').click();
      await check('Biblioteca de Bira');
      await libraryNav.getByRole('button',{name:'Historias',exact:true}).click();
      await page.getByRole('button',{name:/La carta azul/}).click();
      await check('La carta azul');
      await page.getByText('Lide eta Peru portuan daude. Bira ere han dago.',{exact:true}).waitFor();
      await button('Aumentar letra').click();
      assert.equal(await button('Comprobar').count(),0);
      await page.screenshot({path:screenshots+'/'+name+'-library-reader.png',fullPage:true});
      await button('Volver a la lista').click();
      await libraryNav.getByRole('button',{name:'Artículos',exact:true}).click();
      await page.getByText('Todavía no hay artículos publicados. Puedes leer las historias.',{exact:true}).waitFor();
      await button('Volver a Bira').click();
      await check('Kaixo, Bira!');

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
      await button('Empezar lectura').click();
      await check('Mensajes del puerto');
      await page.getByText('Egun on! Ni Lide naiz. Bera Peru da.',{exact:true}).waitFor();
      await page.getByRole('radio',{name:'Peru',exact:true}).check();
      await button('Guardar respuesta').click();
      await page.getByText('¿A quién hace Peru la pregunta?',{exact:true}).waitFor();
      assert.equal(await page.getByText('El primer mensaje dice: Ni Lide naiz.',{exact:true}).count(),0);
      await page.reload();
      await button('Continuar lectura').click();
      await page.getByText('¿A quién hace Peru la pregunta?',{exact:true}).waitFor();
      await page.getByRole('radio',{name:'Bira',exact:true}).check();
      await button('Guardar respuesta').click();
      await page.getByRole('radio',{name:'Bira naiz.',exact:true}).check();
      await button('Guardar respuesta').click();
      await page.getByText('2/3 aciertos de lectura',{exact:true}).waitFor();
      await page.getByText('El primer mensaje dice: Ni Lide naiz.',{exact:true}).waitFor();
      await page.screenshot({path:screenshots+'/'+name+'-reading.png',fullPage:true});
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
      await button('Consultar esta regla').click();
      await check('Mi cuaderno de gramática');
      await heading('Preguntar quién es alguien').waitFor();
      assert.equal(await heading('Izan: yo, tú, él/ella').count(),0);
      await button('Volver').click();
      await check('Repasa con Bira');
      await button('Abrir tutor de Bira').click();
      await check('Refuerza con Bira');
      const target=page.locator('article').filter({has:heading('Preguntar quién es alguien')});
      await target.getByText('1 errores en repaso',{exact:true}).waitFor();
      await target.getByRole('button',{name:'Practicar este tema',exact:true}).click();
      await check('Preguntar quién es alguien');
      await choose('Nor da?');
      await page.getByText('Inténtalo otra vez.',{exact:true}).waitFor();
      await button('Consultar regla').click();
      await check('Mi cuaderno de gramática');
      await button('Volver').click();
      await check('Preguntar quién es alguien');
      await choose('Nor zara?');
      await choose('Nor da?');
      await write('Eta zu, nor zara?');
      await page.getByText('Refuerzo realizado',{exact:true}).waitFor();
      await page.screenshot({path:screenshots+'/'+name+'-targeted-practice.png',fullPage:true});
      const extension=await page.evaluate(()=>JSON.parse(localStorage.getItem('euskara_gunea_progress_v1')).biraLearning);
      assert.deepEqual(extension.reading.records.map(x=>x.correct),[false,true,true]);
      assert.deepEqual(extension.practice.nor.map(x=>x.firstCorrect),[false,true,true]);
      await button('Tutor de Bira').click();
      await check('Refuerza con Bira');
      await page.screenshot({path:screenshots+'/'+name+'-tutor.png',fullPage:true});
      // Laboratory: all twelve activities and ten mechanics, including incomplete,
      // invalid, assisted and corrected responses, over both viewport sizes.
      await button('Abrir laboratorio').click();
      await check('Laboratorio de ejercicios');
      await page.getByText('100 ejercicios',{exact:true}).waitFor();
      assert.equal(await page.getByRole('button',{name:/Ver más ejercicios/}).count(),1);
      await page.getByRole('button',{name:/Acciones y relaciones/}).click();
      await page.getByText('20 ejercicios',{exact:true}).waitFor();
      await page.getByRole('button',{name:/Acciones y relaciones/}).click();
      await page.getByText('100 ejercicios',{exact:true}).waitFor();
      await page.screenshot({path:screenshots+'/'+name+'-lab-catalog.png',fullPage:true});
      const card=title=>page.getByRole('button').filter({has:page.getByText(title,{exact:true})});
      const open=async(title)=>{await page.getByRole('searchbox',{name:'Buscar ejercicio',exact:true}).fill(title);await card(title).click();await check(title);};
      const backLab=async()=>{
        await button('Volver al laboratorio').click();
        await check('Laboratorio de ejercicios');
        await page.getByRole('combobox',{name:'Tema',exact:true}).selectOption('all');
      };
      const correct=async()=>{
        await button('Comprobar').click();
        await page.getByRole('status').getByText('¡Muy bien!',{exact:true}).waitFor();
      };
      const incorrect=async()=>{
        await button('Comprobar').click();
        await page.getByRole('status').getByText('Inténtalo otra vez.',{exact:true}).waitFor();
      };
      const field=label=>page.getByRole('textbox',{name:label,exact:true});
      const selectRow=(label,value)=>page.getByRole('combobox',{name:label,exact:true}).selectOption(value);
      const pieces=async(labels)=>{for(const label of labels)await button(label).click();};
      await page.getByRole('combobox',{name:'Tema',exact:true}).selectOption('nor');
      await button('Comprobar: Preguntas con nor').click();
      await check('Comprueba lo aprendido');
      await page.getByText('Completa primero estas dos actividades de preparación.',{exact:true}).waitFor();
      assert.equal(await button('Guardar respuesta').count(),0);
      await backLab();
      await page.getByRole('combobox',{name:'Objetivo',exact:true}).selectOption('discover');
      await page.getByText('22 ejercicios',{exact:true}).waitFor();
      await page.getByRole('combobox',{name:'Objetivo',exact:true}).selectOption('all');
      await page.getByRole('combobox',{name:'Tipo de ejercicio',exact:true}).selectOption('order');
      await page.getByText('1 ejercicios',{exact:true}).waitFor();
      await open('La presentación de Ane');
      assert.equal(await button('Comprobar').isDisabled(),true);
      await button('Consultar regla').click();
      await check('Mi cuaderno de gramática');
      await heading('Izan: yo, tú, él/ella').waitFor();
      assert.equal(await heading('Preguntar quién es alguien').count(),0);
      await button('Volver').click();
      await check('La presentación de Ane');
      await pieces(['Ane','Ni','naiz.']);
      await incorrect();
      await button('Subir Ni').click();
      await correct();
      await page.screenshot({path:screenshots+'/'+name+'-lab-order.png',fullPage:true});
      await backLab();
      await open('Tres personajes');
      await field('Ni Oier ___.').fill('naiz');
      await field('Zu Nerea ___.').fill('da');
      assert.equal(await button('Comprobar').isDisabled(),true);
      await field('Bera Lide ___.').fill('da');
      await incorrect();
      await page.getByText('Revisar',{exact:true}).waitFor();
      await field('Zu Nerea ___.').fill('zara');
      await correct();
      await backLab();
      await open('Pronombre y verbo');
      await selectRow('Ni','naiz');
      // Wait for React to commit the disabled option and assert its native HTML state.
      const duplicateOption=page.getByRole('combobox',{name:'Zu',exact:true}).locator('option[value="naiz"][disabled]');
      await duplicateOption.waitFor({state:'attached'});
      assert.equal(await duplicateOption.evaluate(option=>option.disabled),true);
      await selectRow('Zu','zara');
      await selectRow('Bera','da');
      await correct();
      await page.screenshot({path:screenshots+'/'+name+'-lab-match.png',fullPage:true});
      await backLab();
      await open('Repara la frase');
      await field('Tu respuesta').fill('Zu Jon zara.');
      await correct();
      await backLab();
      await open('Conversación en el puerto');
      await selectRow('Bira: Kaixo! ___','question');
      await selectRow('Nerea: ___','reply');
      await correct();
      await backLab();
      await open('El orden de los mensajes');
      await pieces(['Bira: Kaixo! Nor zara?','Peru: Peru naiz.','Bira: Agur, Peru!']);
      await correct();
      await backLab();
      await open('¿Quién es la otra persona?');
      await page.getByRole('radio',{name:'Maddi',exact:true}).check();
      await incorrect();
      await page.getByRole('radio',{name:'Unai',exact:true}).check();
      await correct();
      await backLab();
      await open('Presenta a otra persona');
      await field('Tu respuesta').fill('June da.');
      await correct();
      await backLab();
      await open('¿Para qué lo usamos?');
      await selectRow('Kaixo!','greet');
      await selectRow('Eskerrik asko!','thank');
      await selectRow('Egun on!','greet');
      await selectRow('Nor zara?','ask');
      await correct();
      await backLab();
      await open('Una pequeña presentación');
      await field('Irati →').fill('Ni Irati naiz.');
      await field('Mikel →').fill('Mikel da.');
      await correct();
      await page.screenshot({path:screenshots+'/'+name+'-lab-writing.png',fullPage:true});
      await backLab();
      await open('La pregunta de Bira');
      await page.getByRole('radio',{name:'Oier',exact:true}).check();
      await correct();
      await backLab();
      await open('Cambia la pregunta');
      await field('Tu respuesta').fill('Nor da?');
      await correct();
      await backLab();
      await page.getByText('12/100',{exact:true}).waitFor();
      await page.getByRole('checkbox',{name:'Solo pendientes o para reforzar',exact:true}).check();
      await page.getByText('88 ejercicios',{exact:true}).waitFor();
      await page.getByRole('checkbox',{name:'Solo pendientes o para reforzar',exact:true}).uncheck();
      const solveBank=async(item,wrong=false)=>{
        switch(item.format){
          case 'choice':{
            const option=item.options.find(o=>wrong?o.id!==item.correct:o.id===item.correct);
            await page.getByRole('radio',{name:option.label[1],exact:true}).check();break;
          }
          case 'write':await field('Tu respuesta').fill(wrong?'___':item.accepted[0]);break;
          case 'fill':for(const f of item.fields)await field(f.label).fill(wrong?'___':f.accepted[0]);break;
          case 'select':for(const row of item.rows)await selectRow(row.label,row.expected);break;
          case 'order':await pieces(item.solutions[0].map(id=>item.tokens.find(t=>t.id===id).label));break;
        }
      };
      // Exercise all additional learning items without changing the historical scores.
      for(const item of BIRA_BANK_PRACTICE){
        await open(item.title[1]);
        await solveBank(item);
        await correct();
        await backLab();
      }
      await page.getByText('100/100',{exact:true}).waitFor();
      await page.getByRole('checkbox',{name:'Solo pendientes o para reforzar',exact:true}).check();
      await page.getByText('No hay ejercicios con esos filtros.',{exact:true}).waitFor();
      await page.getByRole('checkbox',{name:'Solo pendientes o para reforzar',exact:true}).uncheck();
      // Independent checks, with one intentional wrong first response and resume.
      const topicLabels={agurrak:'Saludos',izan:'Izan: naiz, zara, da',nor:'Preguntas con nor',irakurmena:'Comprensión lectora','izan-plurala':'Izan en plural',non:'Non? — ¿Dónde?',nora:'Nora? — ¿Adónde?',"nondik":"Nondik? — ¿De dónde?","noren":"Nire, zure, haren — Pertenencia","artikulua":"Artículo: -a y -ak","erakusleak":"Hau, hori, hura — Demostrativos","ukan":"Ukan — Tener","zenbakiak":"Números del uno al diez","izenondoak":"Adjetivos — ¿Cómo es?","nor-nork":"Nor-Nork — Acciones","ezezkoa":"Oraciones negativas","zer-nork":"Zer? Nork? — Preguntar por acciones","norekin":"Norekin? — Compañía","nori":"Nori? — Destinatario","orainaldia":"Presente habitual","lehenaldia":"Pasado — Contar acontecimientos","lokailuak":"Eta, baina, edo — Conectar ideas"};
      for(const [topic,label] of Object.entries(topicLabels)){
        await page.getByRole('combobox',{name:'Tema',exact:true}).selectOption(topic);
        await button('Comprobar: '+label).click();
        await check('Comprueba lo aprendido');
        const items=BIRA_BANK_CHECKS.filter(item=>item.topic===topic);
        for(let i=0;i<items.length;i++){
          const item=items[i];
          await heading(item.title[1]).waitFor();
          await solveBank(item,topic==='nor'&&i===0);
          await button('Guardar respuesta').click();
          if(i===0){
            await heading(items[1].title[1]).waitFor();
            assert.equal(await page.getByText('aciertos en comprobación',{exact:false}).count(),0);
            if(topic==='nor'){
              await page.reload();
              await page.getByRole('button').filter({hasText:'Laboratorio de ejercicios'}).click();
              await page.getByRole('combobox',{name:'Tema',exact:true}).selectOption(topic);
              await button('Comprobar: '+label).click();
              await heading(items[1].title[1]).waitFor();
            }
          }
        }
        await page.getByText((topic==='nor'?'1':'2')+'/2 aciertos en comprobación',{exact:true}).waitFor();
        if(topic==='nor'){
          await button('Consultar regla').click();
          await check('Mi cuaderno de gramática');
          await heading('Preguntar quién es alguien').waitFor();
          await button('Volver').click();
          await check('Comprueba lo aprendido');
          await page.getByText('1/2 aciertos en comprobación',{exact:true}).waitFor();
          await page.screenshot({path:screenshots+'/'+name+'-bank-check.png',fullPage:true});
        }
        await backLab();
      }
      await button('Volver al tutor de Bira').click();
      await check('Refuerza con Bira');
      await page.getByText('Hay 1 ejercicios de lectura con errores registrados en el laboratorio.',{exact:true}).waitFor();
      await page.locator('article').filter({has:heading('Preguntar quién es alguien')}).getByText(/1 errores en comprobación/).waitFor();
      await button('Abrir laboratorio').click();
      await check('Laboratorio de ejercicios');
      await page.getByText('100/100',{exact:true}).waitFor();
      const labLearning=await page.evaluate(()=>JSON.parse(localStorage.getItem('euskara_gunea_progress_v1')).biraLearning);
      assert.equal(Object.keys(labLearning.lab.items).length,100);
      assert.deepEqual(labLearning.checks.topics.nor.map(row=>row.correct),[false,true]);
      assert.equal(Object.keys(labLearning.checks.topics).length,22);
      assert.deepEqual(labLearning.missions,extension.missions);
      assert.deepEqual(labLearning.reading,extension.reading);
      assert.deepEqual(labLearning.practice,extension.practice);
      assert.equal(labLearning.lab.items['lab-order-intro'].firstCorrect,false);
      assert.equal(labLearning.lab.items['lab-order-intro'].lastCorrect,true);
      assert.equal(labLearning.lab.items['lab-order-intro'].helpBeforeFirst,true);
      assert.equal(JSON.stringify(labLearning.lab).includes('Ni Irati'),false);
      await page.reload();
      await page.getByRole('button').filter({hasText:'Laboratorio de ejercicios'}).click();
      await check('Laboratorio de ejercicios');
      await page.getByText('100/100',{exact:true}).waitFor();
      await page.screenshot({path:screenshots+'/'+name+'-lab-completed.png',fullPage:true});
      // Serialized story: sequential chapters, support, incomplete reload,
      // text-based explanations, grammar return and preservation of old evidence.
      await page.reload();
      await button('Abrir historia').click();
      await check('La carta misteriosa del puerto');
      await page.getByText('Se abre al terminar el capítulo anterior.',{exact:true}).first().waitFor();
      await button('Continuar historia').click();
      await check('La carta azul');
      await page.getByText('Lidek gutun urdin bat aurkitu du. Gutunean izen bat dago: Ane.',{exact:true}).waitFor();
      await page.getByText('Vocabulario de ayuda',{exact:true}).click();
      await page.getByText('La carta',{exact:true}).waitFor();
      await page.getByRole('radio',{name:'Gorria',exact:true}).check();
      await button('Guardar respuesta').click();
      assert.equal(await page.getByText('La carta es azul.',{exact:true}).count(),0);
      await page.reload();
      await button('Abrir historia').click();
      await button('Continuar historia').click();
      await check('La carta azul');
      await field('Gutunean ___ izena dago.').fill('Ane');
      await button('Guardar respuesta').click();
      await page.getByRole('radio',{name:'Biraren laguna',exact:true}).check();
      await button('Guardar respuesta').click();
      await page.getByText('2/3 aciertos de comprensión',{exact:true}).waitFor();
      await page.getByText('La carta es azul.',{exact:true}).waitFor();
      await button('Localizar en el texto').first().click();
      assert.ok(await page.locator('[data-paragraph="p2"]').evaluate(el=>el.classList.contains('ring-2')));
      await button('Preguntar quién es alguien').click();
      await check('Mi cuaderno de gramática');
      await heading('Preguntar quién es alguien').waitFor();
      await button('Volver').click();
      await check('La carta azul');
      await page.screenshot({path:screenshots+'/'+name+'-story-first.png',fullPage:true});
      await button('Siguiente capítulo').click();
      await check('El mensaje de Ane');
      await page.getByRole('radio',{name:'Liburutegian',exact:true}).check();
      await button('Guardar respuesta').click();
      await page.getByRole('radio',{name:'Anek',exact:true}).check();
      await button('Guardar respuesta').click();
      await field('Hona hemen ___ bat.').fill('kutxa');
      await button('Guardar respuesta').click();
      await page.getByText('3/3 aciertos de comprensión',{exact:true}).waitFor();
      await button('Siguiente capítulo').click();
      await check('El secreto de la caja');
      await page.getByRole('radio',{name:'Mapa bat',exact:true}).check();
      await button('Guardar respuesta').click();
      await pieces(['Ikerrek kutxa ireki du.','Mapan Maddi izena dago.','Lide: Goazen basora!']);
      await button('Guardar respuesta').click();
      await page.getByRole('radio',{name:'Basora',exact:true}).check();
      await button('Guardar respuesta').click();
      await page.getByText('3/3 aciertos de comprensión',{exact:true}).waitFor();
      for(const chapter of STORY_CHAPTERS.slice(3)){
        await button('Siguiente capítulo').click();
        await check(chapter.title[1]);
        for(const question of chapter.questions){
          await solveBank(question.exercise);
          await button('Guardar respuesta').click();
        }
        await page.getByText('3/3 aciertos de comprensión',{exact:true}).waitFor();
      }
      await button('Eta, baina, edo — Conectar ideas').click();
      await check('Mi cuaderno de gramática');
      await heading('Eta, baina, edo — Conectar ideas').waitFor();
      await button('Volver').click();
      await check('La primera historia de Bira');
      await page.getByText('La continuación está en preparación.',{exact:true}).waitFor();
      await page.screenshot({path:screenshots+'/'+name+'-story-end.png',fullPage:true});
      const storyLearning=await page.evaluate(()=>JSON.parse(localStorage.getItem('euskara_gunea_progress_v1')).biraLearning);
      assert.deepEqual(storyLearning.story.chapters.gutuna.records.map(row=>row.correct),[false,true,true]);
      assert.equal(storyLearning.story.chapters.gutuna.records[0].helpBeforeAnswer,true);
      assert.equal(Object.keys(storyLearning.story.chapters).length,14);
      const {story:storyEvidence,...oldEvidence}=storyLearning;
      assert.deepEqual(oldEvidence,labLearning);
      await button('Volver a la historia').click();
      await check('La carta misteriosa del puerto');
      assert.equal(await button('Releer').count(),14);
      await page.reload();
      await button('Abrir tutor de Bira').click();
      await check('Refuerza con Bira');
      await button('Releer capítulo').click();
      await check('La carta azul');
      const review=await page.evaluate(()=>JSON.parse(localStorage.getItem('euskara_gunea_progress_v1')).biraLearning.missions['kaixo-bira'].review);
      assert.deepEqual(review.records.map(x=>x.correct),[true,false,true]);
      // New guided missions: preserve original records, read and respond, resume,
      // verify grammar return and finish all seven sequentially.
      const legacy=await page.evaluate(()=>JSON.parse(localStorage.getItem('euskara_gunea_progress_v1')).biraLearning);
      await page.reload();
      await check('Familia y amigos');
      await button('Empezar aventura').click();
      for(const [mi,mission] of [...EARLY_ADVENTURES,...EVERYDAY_ADVENTURES,...FINAL_ADVENTURES].entries()){
        for(const [si,step] of mission.steps.entries()){
          await check(step.title[1]);
          if(step.kind==='choice'){
            if(mi===0&&step.id==='family-pick'){
              await choose(step.options.find(option=>option!==step.correct));
              await button('Consultar esta regla').click();
              await check('Mi cuaderno de gramática');
              await heading('Hermanos y hermanas').waitFor();
              await button('Volver a la aventura').click();
              await check(step.title[1]);
            }
            if(step.reading){
              await page.getByText(step.reading.paragraphs[0],{exact:true}).waitFor();
              if(mi===0&&step.id==='family-read-1'){
                await choose(step.options.find(option=>option!==step.correct));
                assert.equal(await button('Continuar').count(),0);
                await page.reload();
                await button('Continuar aprendiendo').click();
                await check(step.title[1]);
              }
            }
            await choose(step.correct);
            if(step.reading)assert.ok(await page.getByText(step.reading.evidence,{exact:true}).evaluate(el=>el.classList.contains('ring-2')));
          }else if(step.kind==='write')await write(step.correct);
          await next();
        }
        await check('¡Misión realizada!');
        await page.getByRole('heading',{name:'Lecturas y correcciones',exact:true}).waitFor();
        await page.locator('summary').filter({hasText:mission.steps.find(step=>step.reading).title[1]}).click();
        await page.getByText(mission.steps.find(step=>step.reading).reading.paragraphs[0],{exact:true}).waitFor();
        await page.screenshot({path:screenshots+'/'+name+'-'+mission.id+'-complete.png',fullPage:true});
        const following=[...EARLY_ADVENTURES,...EVERYDAY_ADVENTURES,...FINAL_ADVENTURES][mi+1];
        if(following)await button('Siguiente aventura: '+following.title[1]).click();
      }
      const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('euskara_gunea_progress_v1')).biraLearning);
      assert.deepEqual(after.missions['kaixo-bira'],legacy.missions['kaixo-bira']);
      assert.deepEqual(after.story,legacy.story);
      assert.deepEqual(after.lab,legacy.lab);
      assert.equal(Object.keys(after.missions).length,11);
      for(const mission of [...EARLY_ADVENTURES,...EVERYDAY_ADVENTURES,...FINAL_ADVENTURES])assert.equal(after.missions[mission.id].records.filter(row=>row.confirmed).length,mission.steps.length);
      assert.equal(after.missions['familia-eta-lagunak'].records.find(row=>row.stepId==='family-read-1').mode,'reading');
      assert.equal(after.missions['familia-eta-lagunak'].records.find(row=>row.stepId==='family-read-1').firstCorrect,false);
      assert.ok(after.missions['familia-eta-lagunak'].helpStepIds.includes('family-pick'));
      await page.clock.setFixedTime(new Date('2026-12-08T12:00:00Z'));
      await page.reload();
      await button('Repasar lo aprendido').click();
      await check('Repasa con Bira');
      for(const task of EARLY_ADVENTURES[0].reviewItems)await write(task.correct);
      await page.getByText('3/3 aciertos',{exact:true}).waitFor();
      const last=await page.evaluate(()=>JSON.parse(localStorage.getItem('euskara_gunea_progress_v1')).biraLearning);
      assert.deepEqual(last.missions['kaixo-bira'],legacy.missions['kaixo-bira']);
      assert.deepEqual(last.missions['familia-eta-lagunak'].review.records.map(row=>row.correct),[true,true,true]);
      assert.equal(errors.length,0,errors.join('\n'));
      console.log(name+': guided mission, grammar, reading, tutor, all 100 learning activities, twenty-two independent checks, story chapters, all eleven guided missions, persistence and layout checks passed');
    }catch(error){
      await page.screenshot({path:screenshots+'/'+name+'-failure.png',fullPage:true}).catch(()=>{});
      throw error;
    }finally{await context.close();}
  }
}finally{await browser.close();}
