import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(join(process.env.RUNNER_TEMP, 'bira-browser/node_modules/playwright'));
const origin = process.argv[2] ?? 'http://127.0.0.1:4173';
const browser = await chromium.launch();
const failures = [];
const wide = process.argv.includes('--wide');
const formats = wide ? [[390,844], [1280,1080], [1440,1080], [1920,1080], [2560,1080], [3440,1080]] : [[320,700], [390,844], [768,1024], [844,390], [1024,768], [1440,900]];
const actions = {
  'note-reading': 'Do', 'note-placement': 'Subir', 'falling-notes': 'Iniciar cascada',
  'rhythm-highway': 'Jugar ahora', 'interval-invaders': 'Jugar ahora', 'pitch-runner': 'Jugar ahora',
  'chord-scale-lab': /^Do4$/, 'musical-memory': '#1', 'ear-training': 'Más agudo',
  'melody-detective': /^Nota #1/, 'rhythm-dictation': 'Negra (1)', 'measure-surgeon': null,
  'rhythm-performance': 'Iniciar interpretación', 'music-trivia': null,
};

async function checkLayout(container, columns) {
  const size = await container.evaluate(el => ({
    width: el.getBoundingClientRect().width,
    columns: getComputedStyle(el).gridTemplateColumns.split(' ').length,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  assert.ok(size.overflow <= 0, 'Desbordamiento horizontal: '+size.overflow);
  if (columns) {
    assert.ok(size.width > 1024, 'Contenedor limitado: '+size.width);
    assert.equal(size.columns, 2);
  }
  return Math.round(size.width);
}

async function activate(page, target, touch) {
  await target.waitFor();
  const bounds = await target.evaluate(el => {
    const { top, bottom, left, right } = el.getBoundingClientRect();
    const x = (left + right) / 2;
    const reachable = [0.5, 0.85].some(f => el.contains(document.elementFromPoint(x, top + (bottom - top) * f)));
    return { top, bottom, left, right, width: innerWidth, height: innerHeight, scroll: scrollY, reachable };
  });
  assert.ok(bounds.scroll === 0 && bounds.top >= 0 && bounds.bottom <= bounds.height &&
    bounds.left >= 0 && bounds.right <= bounds.width && bounds.reachable, JSON.stringify(bounds));
  assert.ok(await target.isEnabled());
  if (touch) await target.tap(); else await target.click();
}

async function runFormat([width,height]) {
  const touch = width < 1024;
  const page = await browser.newPage({ viewport: {width,height}, isMobile: touch, hasTouch: touch, reducedMotion:'reduce' });
  page.setDefaultTimeout(30000);
  const label = width+'×'+height;
  const button = name => page.getByRole('button',{name,exact:typeof name==='string'});
  let passed = 0;
  const widths = {};
  const check = async (id, task) => {
    try { await task(); passed++; } catch(error) {
      const problem = label+' '+id+' '+String(error).slice(0,320);
      failures.push(problem); console.error(problem);
    }
  };
  try {
    for(const [id,name] of Object.entries(actions)) await check(id,async()=>{
      await page.goto(origin+'/?viewportGame='+id+'#/musica?game='+id);
      const stage=page.locator('[data-activity-ui="question"]').first();
      await stage.waitFor(); await page.evaluate(()=>document.fonts.ready);
      if(wide) widths.music = await checkLayout(page.getByTestId('music-activity-shell'),width>=1600);
      const action=name===null ? stage.locator('.grid button').first() : stage.getByRole('button',{name,exact:typeof name==='string'});
      const pressed = await action.getAttribute('aria-pressed');
      await activate(page,action,touch);
      if(id==='note-placement') await activate(page,button('Comprobar'),touch);
      if(id==='chord-scale-lab') assert.equal(await action.getAttribute('aria-pressed'),pressed === 'true' ? 'false' : 'true');
      if(id==='rhythm-dictation') assert.ok(await button('Deshacer').isEnabled());
      if(['music-trivia','measure-surgeon','ear-training','melody-detective','note-reading'].includes(id)) assert.ok(await action.isDisabled());
      if(['rhythm-highway','pitch-runner','interval-invaders','falling-notes','musical-memory','rhythm-performance'].includes(id))
        await action.waitFor({state:'hidden'});
    });
    await page.goto(origin+'/#/arena');
    const select=page.getByRole('combobox',{name:'Partida rápida'});
    await select.waitFor();
    const ids=await select.locator('option').evaluateAll(options=>options.map(o=>o.value));
    assert.equal(ids.length,25);
    for(const id of ids) await check(id,async()=>{
      await page.reload({waitUntil:'domcontentloaded'});
      await select.selectOption(id);
      await activate(page,button('Abrir juego'),touch);
      const setup=button(/^(Preparar partida|Preparar aventura|Iniciar misión|Empezar partida)$/);
      await setup.waitFor();
      if(wide) widths.arena = await checkLayout(page.getByTestId('arena-game-setup'),width>=1600);
      await activate(page,setup,touch);
      if(id==='challenge') await page.getByText(/^Ronda 1\//).waitFor();
      else if(id==='escape') await page.getByLabel('Progreso de las salas').waitFor();
      else {
        await activate(page,button(/^(Comenzar|Jugar manga · 60 s)$/),touch);
        await page.locator('.abaco-module-root,.euskara-module-root,[data-testid="music-activity-shell"]').first().waitFor();
      }
    });
    console.log(label+' · '+passed+'/'+(Object.keys(actions).length+ids.length)+' juegos superados',widths);
  } finally { await page.close(); }
}
try {
  for(let i=0;i<formats.length;i+=2) await Promise.all(formats.slice(i,i+2).map(runFormat));
  assert.equal(failures.length,0,'Fallos: '+failures.length);
} finally { await browser.close(); }
