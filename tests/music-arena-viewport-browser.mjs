import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(join(process.env.RUNNER_TEMP, 'bira-browser/node_modules/playwright'));
const origin = process.argv[2] ?? 'http://127.0.0.1:4173';
const browser = await chromium.launch();

async function visibleWithoutScroll(locator, label) {
  await locator.waitFor();
  const bounds = await locator.evaluate(el => {
    const { top, bottom, left, right } = el.getBoundingClientRect();
    const reachable = [left + 6, right - 6].every(x =>
      [top + 6, bottom - 6].every(y => el.contains(document.elementFromPoint(x, y))));
    return { top, bottom, left, right, scroll: scrollY, width: innerWidth, height: innerHeight, reachable };
  });
  assert.ok(bounds.scroll === 0 && bounds.top >= 0 && bounds.bottom <= bounds.height &&
    bounds.left >= 0 && bounds.right <= bounds.width && bounds.reachable, label + ' ' + JSON.stringify(bounds));
}

try {
  for (const [width, height] of [[320,700], [390,844], [768,1024], [844,390], [1024,768], [1440,900]]) {
    const mobile = width < 1024;
    const page = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion:'reduce' });
    const button = name => page.getByRole('button', { name, exact:true });
    const activate = el => mobile ? el.tap() : el.click();
    try {
      await page.goto(origin + '/#/musica?game=note-reading&level=1&clef=treble');
      const staff = page.getByRole('img', {name:'¿Qué nota aparece en el pentagrama?'});
      await staff.locator('svg').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      await visibleWithoutScroll(staff, 'pentagrama');
      const answers = page.locator('[data-activity-ui="answer"] button');
      assert.equal(await answers.count(), 7);
      for (const answer of await answers.all()) await visibleWithoutScroll(answer, 'nota');
      await activate(answers.last());
      await page.locator('[data-activity-ui="feedback"]').waitFor();

      await page.goto(origin + '/#/arena');
      const select = page.getByRole('combobox', {name:'Partida rápida'});
      await visibleWithoutScroll(select, 'selector');
      assert.equal(await select.inputValue(), 'ku-tablas');
      for (const name of ['Abrir juego', 'Preparar partida', 'Jugar manga · 60 s']) {
        await visibleWithoutScroll(button(name), name);
        await activate(button(name));
      }
      await page.locator('.abaco-module-root').waitFor();
      console.log(width+'×'+height+' · Música 0 px · Arena 0 px');
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
