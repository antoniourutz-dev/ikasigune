import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { MARKET_ORDERS, MARKET_DENOMINATIONS, SYMMETRY_PUZZLES, VAULT_LOCKS, RADAR_MISSIONS } from '../src/modules/abaco/game/expandedAdventureEngine.ts';
import { POTION_ORDERS } from '../src/modules/abaco/game/adventureEngine.ts';
import { generateBalanceEquation } from '../src/modules/abaco/game/constructorAdventureEngine.ts';
import { PARABOLIC_MISSIONS, PYTHAGORAS_MISSIONS, PROBABILITY_MISSIONS, BOOLEAN_AIRLOCK_MISSIONS, evaluateBooleanCircuit, POLYNOMIAL_FORGE_MISSIONS, SYSTEM_REACTOR_MISSIONS } from '../src/modules/abaco/game/strategistAdventureEngine.ts';

const chromium = createRequire(import.meta.url)(join(process.env.RUNNER_TEMP,'bira-browser/node_modules/playwright')).chromium;
const origin = process.argv[2] ?? 'http://127.0.0.1:4173';
const formats = [[390,844],[1280,1080],[1440,1080],[1920,1080],[2560,1080],[3440,1080]];
const math = ['puente-tablas','taller-simetrias','laberinto-tesoro','mercado-inventos','fabrica-pociones','faro-isla','ascensor-enteros','balanza-ecuaciones','boveda-primos','circuito-pemdas','radar-coordenadas','observatorio-proporciones','canon-parabolico','laser-pitagoras','esclusa-logica','forja-identidades','reactor-sistemas','orbita-probabilidad'];
const basque = ['kaia-zubia','erreka-aditzak','azoka-bikoteak','baso-zopa','erloju-tximista','bertso-errima','plaza-konektoreak','ega-berridazketa','esapide-dorrea','aditz-gailurra','portu-hitzak','baserri-esaldiak','eguneko-erronka'];
const arcade = ['Cálculo Mental','Contrarreloj opcional','Supervivencia','Rayo de Tablas'];
const browser = await chromium.launch();
const failures = [];
// Read the generated puzzle to choose an answer. All actions go through pointer events.
async function puzzleState(page, field) {
  return page.locator('[data-game-shell]').evaluate((el,key)=>{
    let f=el[Object.keys(el).find(k=>k.startsWith('__reactFiber$'))];
    for(;f;f=f.return) {
      for(let hook=f.memoizedState;hook;hook=hook.next) {
        const value=hook.queue?.lastRenderedState;
        if(value && typeof value==='object' && (key in value || Array.isArray(value) && value[0] && typeof value[0]==='object' && key in value[0])) return value;
      }
    }
    throw Error('Missing puzzle field '+key);
  },field);
}
async function play(page,id) {
  const button = name=>page.getByRole('button',{name,exact:typeof name==='string'});
  const results=page.locator('[data-testid="game-results-ku"],[data-testid="game-results-bira"],[data-ku-arcade="results"]').or(page.getByText(/Sesión completada/));
  let actions=0;
  async function press(target, point) {
    await target.waitFor();
    const pos=await target.evaluate((el,p)=>{
      const r=el.getBoundingClientRect(), x=r.x+r.width*(p?.[0]??.5), y=r.y+r.height*(p?.[1]??.5);
      return {x,y,hit:el.contains(document.elementFromPoint(x,y)),scroll:window.scrollY,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth, label:(el.getAttribute('aria-label')||el.textContent).trim().slice(0,55)};
    },point);
    assert.ok(pos.hit && pos.scroll===0 && pos.overflow===0,JSON.stringify(pos));
    assert.ok(await target.isEnabled(),pos.label+' disabled');
    await page.mouse.click(pos.x,pos.y);
    actions++;
  }
  async function adjust(n,up,down) {
    for(let i=0;i<Math.abs(n);i++) await press(button(n>0?up:down));
  }
  const tick=async()=>{ for(let i=0;i<3;i++) await page.clock.fastForward(2500); };
  const timed=arcade.includes(id);
  await page.goto(origin+'/?partida='+encodeURIComponent(id)+'#/'+(basque.includes(id)?'euskara':'matematicas')+(timed?'?view=desafio':'?chapter='+id),{waitUntil:'domcontentloaded',timeout:60000});
  if(timed) {
    await button('Desafío Relámpago').click();
    await button(new RegExp(id)).click();
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    await press(button('Empezar Desafío'));
    const choices=page.locator('[data-ku-arcade="playing"] .grid-cols-2 button');
    for(let i=0;i<90 && !await results.count();i++) {
      await press(choices.nth(i%4));
      if(id==='Cálculo Mental' && i===4) await press(button('Terminar'));
      await page.clock.fastForward(1000);
    }
  } else {
    await page.locator('[data-game-shell],[data-game-round]').first().waitFor({timeout:60000});
    if(id==='erloju-tximista') await press(button(/Empezar/));
    for(let round=0;round<45 && !await results.count();round++) {
      if(basque.includes(id)) {
        const shell=page.locator('[data-game-shell],[data-game-round]').first();
        if(id==='azoka-bikoteak') {
          const deck=await puzzleState(page,'pairId');
          for(const pair of new Set(deck.map(c=>c.pairId))) {
            for(const card of deck.filter(c=>c.pairId===pair)) await press(shell.locator('button[aria-label]').filter({}).and(page.locator('.grid button')).nth(deck.indexOf(card)));
            await tick();
          }
        } else if(id==='baso-zopa') {
          const board=await puzzleState(page,'placements');
          for(const word of board.placements) for(const cell of [word.cells[0],word.cells.at(-1)]) await press(shell.locator('.grid-cols-9 button').nth(cell.r*9+cell.c));
        } else {
          const bank=shell.locator('.flex-wrap.justify-center button:enabled');
          if(await button('Comprobar frase').count()) {
            while(await bank.count()) await press(bank.first());
            await press(button('Comprobar frase'));
          } else {
            const choices=await shell.getAttribute('data-game-round') ? shell.locator('.grid button') : shell.locator('button.min-h-\\[52px\\], [data-game-round] .grid button');
            await press(choices.first());
          }
          if(id==='erloju-tximista') await page.clock.fastForward(15000);
          else await press(page.locator('[data-game-advance]'));
        }
      } else {
        const shell=page.locator('[data-game-shell="ku"]');
        if(['puente-tablas','faro-isla','circuito-pemdas','observatorio-proporciones','laser-pitagoras','orbita-probabilidad'].includes(id)) {
          const options=shell.locator(id==='puente-tablas'?'.grid-cols-3 button':'.grid-cols-2 button');
          const q=id==='laser-pitagoras'?PYTHAGORAS_MISSIONS[round]:id==='orbita-probabilidad'?PROBABILITY_MISSIONS[round]:await puzzleState(page,'answer');
          const labels=await options.allTextContents();
          const answer=String(q.correctLabel??q.answer);
          const idx=labels.findIndex(l=>l.trim().replace(/^\[\d\]\s*/,'').replace(id==='laser-pitagoras'||id==='orbita-probabilidad'?/^\d/:/^$/,'').trim().split(id==='laser-pitagoras'?/\s/:/\x00/)[0]===answer);
          assert.ok(idx>=0,JSON.stringify({labels,answer})); await press(options.nth(idx));
        } else if(id==='mercado-inventos'||id==='fabrica-pociones') {
          const pot=id==='fabrica-pociones',q=(pot?POTION_ORDERS:MARKET_ORDERS)[round];
          let amount=pot?q.targetUnits:q.changeCents;
          const coins=pot?q.valves.map(v=>[v.units,v.label]):MARKET_DENOMINATIONS.map(c=>[c.cents,'+ '+c.label]);
          const plan=Array(amount+1);plan[0]=[];
          for(let n=1;n<=amount;n++) for(const [value,name] of coins) if(plan[n-value]) {plan[n]=[...plan[n-value],name];break;}
          for(const name of plan[amount]) await press(button(name));
          await press(button(pot?/Servir poción/:/Entregar cambio/));
        } else if(id==='taller-simetrias') {
          const q=SYMMETRY_PUZZLES[round];
          for(let [r,c] of q.sourceCells) {if(q.axis==='vertical') c=5-c;else r=5-r;await press(shell.locator('canvas'),[(34+(c+.5)*54)/500,(58+(r+.5)*54)/420]);}
          await press(button(/Comprobar espejo/));
        } else if(id==='boveda-primos') {
          let n=VAULT_LOCKS[round].startValue;
          for(const prime of [2,3,5,7,11]) while(n%prime===0) {await press(button('÷'+prime));n/=prime;}
        } else if(id==='balanza-ecuaciones') {
          const q=generateBalanceEquation(round);
          for(const [kind,value] of [[q.initial.leftConst>0?'sub':'add',Math.abs(q.initial.leftConst)],['div',q.initial.coeffX]]) {
            if(value===0 || kind==='div'&&value===1) continue;
            const op=q.ops.find(op=>op.kind===kind && op.value===value);await press(button(new RegExp(op.label)));
          }
        } else if(id==='ascensor-enteros') {
          const q=await puzzleState(page,'targetFloor');await adjust(q.targetFloor-q.startFloor,'Subir 1 planta','Bajar 1 planta');await press(button(/Confirmar planta/));
        } else if(id==='laberinto-tesoro') {
          const {target}=await puzzleState(page,'questNumber');const pos=await puzzleState(page,'x');
          await adjust(target.x-pos.x,'Mover al Este','Mover al Oeste');await adjust(target.y-pos.y,'Mover al Norte','Mover al Sur');
        } else if(id==='esclusa-logica') {
          const q=BOOLEAN_AIRLOCK_MISSIONS[round];
          const target=Array.from({length:2**q.inputCount},(_,mask)=>q.initialInputs.map((_,i)=>mask>>i&1)).find(inputs=>evaluateBooleanCircuit(q,inputs).unlocked && (!q.lockedSwitch||inputs[q.lockedSwitch.index]===q.lockedSwitch.value));
          for(let i=0;i<q.inputCount;i++) if(target[i]!==q.initialInputs[i]) await press(button(new RegExp('Entrada '+String.fromCharCode(65+i))));
          await press(button(/Probar esclusa/));
        } else if(id==='forja-identidades') {
          const q=POLYNOMIAL_FORGE_MISSIONS[round],expand=q.mode==='expand';
          for(const [delta,label] of [[(expand?q.p+q.q:q.p)-q.initialFirst,expand?'B':'p'],[(expand?q.p*q.q:q.q)-q.initialSecond,expand?'C':'q']]) await adjust(delta,'Aumentar '+label,'Reducir '+label);
          await press(button(/Forjar|Ensamblar|Validar factor/i).last());
        } else if(id==='canon-parabolico') {
          const q=PARABOLIC_MISSIONS[round];
          await adjust(2*(q.solutionH-q.initialH),'Aumentar h en 0.5','Disminuir h en 0.5');
          await adjust(2*(q.solutionK-q.initialK),'Aumentar k en 0.5','Disminuir k en 0.5');
          if(q.allowAdjustA) await press(button(String(q.solutionA)));await press(button(/Lanzar sonda/));
        } else {
          const radar=id==='radar-coordenadas',q=(radar?RADAR_MISSIONS:SYSTEM_REACTOR_MISSIONS)[round];
          if(q.mode==='align-and-locate') {
            await adjust(q.m2-q.initialM2,'Aumentar pendiente m','Disminuir pendiente m');
            await adjust(q.b2-q.initialB2,'Aumentar corte b','Disminuir corte b');
          }
          const prev=radar && round>0?RADAR_MISSIONS[round-1]:null;
          await adjust((q.targetX??q.solutionX)-(prev?.targetX??0),/Mover mira a la derecha/,/Mover mira a la izquierda/);
          await adjust((q.targetY??q.solutionY)-(prev?.targetY??0),/Mover mira (hacia )?arriba/,/Mover mira (hacia )?abajo/);
          await press(button(radar?/Lanzar pulso/:/Estabilizar núcleo/));
        }
      }
      await tick();
    }
  }
  await results.first().waitFor();
  const card=page.locator('[data-testid="game-results-ku"],[data-testid="game-results-bira"]');
  const exit=timed?button('Cambiar modo o edad'):await card.count()?card.getByRole('button').last():button(/Volver al mapa/);
  await press(exit);await results.first().waitFor({state:'hidden'});return actions;
}
async function run([width,height]) {
  const context=await browser.newContext({viewport:{width,height},isMobile:width===390,hasTouch:width===390,reducedMotion:'reduce'});
  const games=[...math,...basque,...arcade].filter(id=>!process.env.GAME_FILTER||new RegExp(process.env.GAME_FILTER).test(id));
  let passed=0;
  for(const id of games) {
    const page=await context.newPage();page.setDefaultTimeout(5000);
    try {await page.clock.install();await play(page,id);passed++;}
    catch(error) {console.error(width,id,String(error).slice(0,330));failures.push([width,id]);}
    finally {await page.close();}
  }
  console.log(width+'×'+height,passed+'/'+games.length);
  await context.close();
}
try {
  const selected=formats.filter(([w])=>!process.env.WIDTH_FILTER||process.env.WIDTH_FILTER.split(',').includes(String(w)));
  for(let i=0;i<selected.length;i+=2) await Promise.all(selected.slice(i,i+2).map(run));
  assert.equal(failures.length,0);
} finally {await browser.close();}
