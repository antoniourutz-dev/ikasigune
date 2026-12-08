import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { mkdir } from 'node:fs/promises';

const require=createRequire(import.meta.url);
const { chromium }=require(join(process.env.RUNNER_TEMP,'bira-browser','node_modules','playwright'));
const url='http://127.0.0.1:4173/';
const artifacts='test-results/ux';
await mkdir(artifacts,{recursive:true});
for(let i=0;i<60;i++){
  try{if((await fetch(url)).ok)break;}catch{}
  if(i===59)throw Error('Preview did not become ready');
  await new Promise(resolve=>setTimeout(resolve,500));
}
const browser=await chromium.launch({headless:true});
const viewports=[['narrow',{width:320,height:700}],['mobile',{width:390,height:844}],['tablet',{width:768,height:1024}],['landscape',{width:1024,height:768}],['desktop',{width:1440,height:900}]];
async function fits(page,label){
  const sizes=await page.evaluate(()=>({page:document.documentElement.scrollWidth, viewport:document.documentElement.clientWidth, headers:[...document.querySelectorAll('header')].filter(e=>e.getBoundingClientRect().width>0).map(e=>[e.scrollWidth,e.clientWidth])}));
  assert.ok(sizes.page<=sizes.viewport+2,label+' page overflow '+JSON.stringify(sizes));
  assert.ok(sizes.headers.every(([scroll,client])=>scroll<=client+2),label+' header overflow '+JSON.stringify(sizes));
}
try {
  for(const [name,viewport] of viewports){
    const context=await browser.newContext({viewport,locale:'es-ES',timezoneId:'Europe/Madrid',reducedMotion:'reduce'});
    const page=await context.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(String(e)));
    try {
      await page.goto(url);
      const home=page.getByTestId('campus-home');
      await home.getByRole('heading',{name:'Aprende a tu ritmo',exact:true}).waitFor();
      const next=page.getByTestId('kimu-next-action');
      await next.waitFor();
      const plan=page.getByTestId('kimu-plan-details');
      const map=page.getByTestId('campus-world-map');
      const week=page.getByTestId('kimu-week');
      const daily=page.getByTestId('campus-daily-challenges');
      for(const section of [plan,map,week,daily])assert.equal(await section.evaluate(e=>e.open),false);
      const first=await next.boundingBox();
      const subjects=await page.getByTestId('campus-subjects').boundingBox();
      assert.ok(first&&subjects&&first.y<subjects.y,'Primary action must precede exploration');
      assert.ok(first.y+first.height<=viewport.height,'The first learning action should fit in the initial viewport: '+JSON.stringify(first));
      await fits(page,name+' campus');
      await page.screenshot({path:artifacts+'/'+name+'-campus.png',fullPage:true});
      await plan.locator(':scope > summary').click();
      await plan.getByText('Tiempo disponible',{exact:true}).waitFor();
      const options=plan.locator('button[aria-pressed]');
      assert.ok(await options.count()>=2);
      await options.last().click();
      assert.equal(await options.last().getAttribute('aria-pressed'),'true');
      await plan.locator(':scope > summary').click();
      await week.locator(':scope > summary').click();
      await week.getByRole('heading',{name:'Mi semana con Kimu',exact:true}).waitFor();
      await week.locator(':scope > summary').click();
      await daily.locator(':scope > summary').click();
      assert.equal(await daily.locator('a').count(),3);
      await daily.locator(':scope > summary').click();
      if(name==='mobile'||name==='desktop'){
        await map.locator(':scope > summary').click();
        await map.locator('img').first().waitFor();
        await map.locator(':scope > summary').click();
      }
      if(viewport.width<1280){
        const menu=page.getByRole('button',{name:'Abrir menú',exact:true});
        await menu.click();
        await page.locator('#campus-mobile-navigation').getByRole('link',{name:'Arena',exact:true}).waitFor();
        await page.keyboard.press('Escape');
        assert.equal(await menu.getAttribute('aria-expanded'),'false');
        assert.ok(await menu.evaluate(e=>document.activeElement===e));
      }
      const href=await next.getAttribute('href');
      assert.ok(href?.startsWith('#/'));
      await next.click();
      await page.waitForFunction(h=>location.hash===h,href);
      assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('ikasigune_kimu_director_v1')??'null')?.blocks?.length>0));
      await page.goto(url+'#/');
      await page.getByTestId('kimu-next-action').getByText('Continuar con Kimu',{exact:true}).waitFor();

      // Every subject is reachable through a single stable entry and the
      // global header remains within the viewport.
      for(const [subject,hash] of [['matematicas','#/matematicas'],['musica','#/musica'],['euskara','#/euskara']]){
        await page.getByTestId('subject-entry-'+subject).click();
        await page.waitForFunction(h=>location.hash===h,hash);
        if(subject==='matematicas')await page.getByRole('button',{name:/Ábaco Vivo/}).first().waitFor();
        if(subject==='musica'){
          if(viewport.width<1024){
            const menu=page.getByRole('button',{name:'Abrir menú de MusikaLab',exact:true});
            await menu.waitFor();await menu.click();
            const nav=page.locator('#musika-mobile-navigation nav');
            await nav.waitFor();
            assert.ok(await nav.locator('[aria-current="page"]').count()===1);
            await page.keyboard.press('Escape');
            assert.equal(await menu.getAttribute('aria-expanded'),'false');
          }else await page.getByRole('navigation',{name:'Navegación de MusikaLab'}).waitFor();
        }
        if(subject==='euskara')await page.getByRole('button',{name:/Euskara Gunea/}).first().waitFor();
        // Header checks are independent of large lesson canvases or tables.
        const headerSizes=await page.locator('header').evaluateAll(nodes=>nodes.filter(e=>e.getBoundingClientRect().width>0).map(e=>[e.scrollWidth,e.clientWidth]));
        assert.ok(headerSizes.every(([scroll,client])=>scroll<=client+2),name+' '+subject+' header overflow '+JSON.stringify(headerSizes));
        await page.goto(url+'#/');
        await page.getByTestId('subject-entry-'+subject).waitFor();
      }

      await page.goto(url+'#/panel?tab=alumno');
      const audience=page.getByTestId('panel-audience');
      const local=audience.getByRole('link',{name:/Aula local/});
      const student=audience.locator('a[href="#/panel?tab=alumno"]');
      const family=audience.locator('a[href="#/panel?tab=familia"]');
      await student.waitFor();
      const continueLinks=page.getByRole('link',{name:'Continuar',exact:true});
      await continueLinks.first().waitFor();
      for(const link of await continueLinks.all()){
        const fitsCard=await link.evaluate(el=>{
          const button=el.getBoundingClientRect(),card=el.parentElement.getBoundingClientRect();
          return button.left>=card.left && button.right<=card.right && button.height>=44;
        });
        assert.ok(fitsCard,'Subject action must fit its card and allow touch input at '+viewport.width+'px');
      }
      assert.equal(await student.getAttribute('aria-current'),'page');
      await family.click();await page.waitForFunction(()=>document.querySelector('[data-testid="panel-audience"] a[href="#/panel?tab=familia"]')?.getAttribute('aria-current')==='page');
      await page.getByTestId('pedagogical-overview-family').waitFor();
      await fits(page,name+' family');
      assert.match(await page.getByTestId('panel-local-notice').innerText(),/no son cuentas protegidas ni aulas sincronizadas/);
      await local.click();await page.waitForFunction(()=>location.hash==='#/panel?tab=docente'&&document.querySelector('[data-testid="panel-audience"] a[href="#/panel?tab=docente"]')?.getAttribute('aria-current')==='page');
      assert.equal(await local.getAttribute('aria-current'),'page');
      await page.reload();await local.waitFor();
      assert.equal(await local.getAttribute('aria-current'),'page');
      await student.click();await page.waitForFunction(()=>location.hash==='#/panel?tab=alumno'&&document.querySelector('[data-testid="panel-audience"] a[href="#/panel?tab=alumno"]')?.getAttribute('aria-current')==='page');
      assert.equal(await student.getAttribute('aria-current'),'page');
      if(name==='mobile'||name==='desktop')await page.screenshot({path:artifacts+'/'+name+'-panel.png',fullPage:true});
      assert.deepEqual(errors,[]);
      console.log('PASS '+name+' · campus, itinerary, subject navigation and local panels');
    }catch(error){
      await page.screenshot({path:artifacts+'/'+name+'-failure.png',fullPage:true}).catch(()=>{});
      throw error;
    }finally{await context.close();}
  }
}finally{await browser.close();}
