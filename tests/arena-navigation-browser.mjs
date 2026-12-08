import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
const require=createRequire(import.meta.url);
const {chromium}=require(join(process.env.RUNNER_TEMP,'bira-browser','node_modules','playwright'));
const url='http://127.0.0.1:4173/';
for(let i=0;i<60;i++){
  try{const response=await fetch(url);if(response.ok)break;}catch{}
  if(i===59)throw Error('Preview did not become ready');
  await new Promise(resolve=>setTimeout(resolve,500));
}
const browser=await chromium.launch({headless:true});
try{
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:700}]){
  const page=await browser.newPage({viewport,hasTouch:viewport.width<600,isMobile:viewport.width<600,locale:'es-ES'});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const arena=page.getByTestId('campus-arena');
  await page.goto(url);
  const link=page.getByRole('link',{name:'Arena',exact:true});
  await link.waitFor({state:'visible'});
  assert.equal(await page.locator('#team-play-title').count(),0,'Arena catalog must not mount on the landing');
  const headerFits=async()=>assert.ok(await page.locator('header').first().evaluate(h=>h.scrollWidth<=h.clientWidth+2),'Header overflows at '+viewport.width);
  await headerFits();
  await link.click();
  await arena.waitFor();
  assert.equal(new URL(page.url()).hash,'#/arena');
  await headerFits();
  await arena.getByRole('heading',{name:'IkasiGune Arena',exact:true}).waitFor();
  assert.equal(await arena.locator('article').count(),25);
  const playTables=arena.getByRole('button',{name:'Jugar · Rayo de Tablas',exact:true});
  if(viewport.width<600) await playTables.tap();
  else await playTables.click();
  const names=arena.getByRole('textbox');
  await names.nth(0).fill('Ane');
  await names.nth(1).fill('Iker');
  await arena.getByRole('button',{name:'Preparar partida',exact:true}).click();
  await arena.getByRole('button',{name:'Jugar manga · 60 s',exact:true}).click();
  await arena.getByRole('button',{name:'Salir',exact:true}).click();
  await arena.getByRole('button',{name:'Abandonar',exact:true}).click();
  await playTables.waitFor();
  await arena.getByRole('button',{name:'Música',exact:true}).click();
  assert.equal(await arena.locator('article').count(),7);
  await arena.getByRole('button',{name:'Euskera',exact:true}).click();
  assert.equal(await arena.locator('article').count(),8);
  await arena.getByRole('link',{name:'Volver al campus'}).click();
  await arena.waitFor({state:'detached'});
  assert.equal(await page.locator('#team-play-title').count(),0);
  await page.goBack();
  await arena.waitFor();
  await page.reload();
  await arena.waitFor();
  assert.equal(await arena.locator('article').count(),25);
  assert.deepEqual(errors,[]);
  await page.close();
 }
}finally{await browser.close();}
