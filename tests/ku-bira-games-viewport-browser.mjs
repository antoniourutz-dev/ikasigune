import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)(join(process.env.RUNNER_TEMP, 'bira-browser/node_modules/playwright'));
const origin = process.argv[2] ?? 'http://127.0.0.1:4173';
const formats = [[390,844],[1280,1080],[1440,1080],[1920,1080],[2560,1080],[3440,1080]];
// Each selector identifies a move, answer or editable board in the first round.
const math = {
  'puente-tablas': '.grid-cols-3 button', 'taller-simetrias': 'canvas',
  'laberinto-tesoro': /^Mover al Norte$/, 'mercado-inventos': /^\+ 5 €$/, 'fabrica-pociones': /^\+ 1\/2$/,
  'faro-isla': '.grid-cols-2 button', 'ascensor-enteros': /^Subir 1 planta/, 'balanza-ecuaciones': '.grid button:not([aria-label]):has(span.font-mono)',
  'boveda-primos': /^÷2$/, 'circuito-pemdas': '.grid-cols-2 button', 'radar-coordenadas': /^Mover mira a la izquierda/,
  'observatorio-proporciones': '.grid-cols-2 button', 'canon-parabolico': /Aumentar h/,
  'laser-pitagoras': '.grid-cols-2 button', 'esclusa-logica': /^Entrada A/, 'forja-identidades': /Aumentar B/,
  'reactor-sistemas': /^Mover mira a la izquierda/, 'orbita-probabilidad': '.grid-cols-2 button',
};
const option = 'button.min-h-\\[52px\\]';
const basque = {
  'kaia-zubia':option,'erreka-aditzak':option,'azoka-bikoteak':'.grid button','baso-zopa':'.grid-cols-9 button',
  'erloju-tximista':option,'bertso-errima':option,'plaza-konektoreak':option,'ega-berridazketa':option,
  'esapide-dorrea':option,'aditz-gailurra':option,'portu-hitzak':'.grid button',
  'baserri-esaldiak':'.justify-center button','eguneko-erronka':'.grid button',
};
const arcade = ['Cálculo Mental','Contrarreloj opcional','Supervivencia','Rayo de Tablas'];
const browser = await chromium.launch();
const failures = [];
async function activate(page, target) {
  await target.waitFor();
  const bounds = await target.evaluate(el => {
    const {x,y,width,height} = el.getBoundingClientRect();
    const cx=x+width/2, cy=y+height/2;
    return { top:y, bottom:y+height, hit:el.contains(document.elementFromPoint(cx,cy)), scroll:scrollY, height:innerHeight };
  });
  assert.ok(bounds.top>=0 && bounds.bottom<=bounds.height && bounds.scroll===0 && bounds.hit, JSON.stringify(bounds));
  await target.click();
}
async function run([width,height]) {
  const page=await browser.newPage({viewport:{width,height}, isMobile:width===390, hasTouch:width===390, reducedMotion:'reduce'});
  page.setDefaultTimeout(15000);
  const widths={};
  let passed=0;
  try {
    for(const [id,selector] of [...Object.entries(math),...Object.entries(basque),...arcade.map(mode=>[mode,'.grid-cols-2 button'])]) {
      try {
        const subject=id in basque?'euskara':'matematicas';
        const timed=arcade.includes(id);
        const hash=subject+(timed?'?view=desafio':'?chapter='+id);
        await page.goto(origin+'/?viewportGame='+encodeURIComponent(id)+'#/'+hash,{waitUntil:'domcontentloaded',timeout:30000});
        if(timed) {
          await page.getByRole('button',{name:'Desafío Relámpago',exact:true}).click();
          await page.getByRole('button',{name:new RegExp(id)}).click();
          await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
          await activate(page,page.getByRole('button',{name:'Empezar Desafío'}));
        }
        const shell=page.locator(timed?'[data-ku-arcade="playing"]':'[data-game-shell], [data-game-round]').first();
        await shell.waitFor({timeout:60000});
        // Euskara Gunea starts in Basque ("Hasi"); Spanish support reads "Empezar".
        if(id==='erloju-tximista') await activate(page,shell.getByRole('button',{name:/Empezar|Hasi/}));
        await page.evaluate(()=>document.fonts.ready);
        const measure=await shell.evaluate(el=>({width:Math.round(el.getBoundingClientRect().width), overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}));
        assert.equal(measure.overflow,0);
        if(width>=1920) assert.ok(measure.width>1152,JSON.stringify(measure));
        (widths[subject]??=[]).push(measure.width);
        const target=selector instanceof RegExp?shell.getByRole('button',{name:selector}):shell.locator(selector);
        await activate(page,target.first());
        passed++;
      } catch(error) { const failure=width+' '+id+' '+String(error).slice(0,240); failures.push(failure); console.error(failure); }
    }
    console.log(width+'×'+height,passed+'/35',Object.fromEntries(Object.entries(widths).map(([k,v])=>[k,[Math.min(...v),Math.max(...v)]])));
  } finally { await page.close(); }
}
try {
  for(let i=0;i<formats.length;i+=2) await Promise.all(formats.slice(i,i+2).map(run));
  assert.equal(failures.length,0);
} finally { await browser.close(); }
