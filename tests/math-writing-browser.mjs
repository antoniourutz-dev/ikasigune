import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(join(process.env.RUNNER_TEMP, 'bira-browser/node_modules/playwright'));
const origin = process.argv[2] ?? 'http://127.0.0.1:4173';
const browser = await chromium.launch();

try {
  for (const [width, height] of [[320,700], [390,844], [768,1024], [844,390], [1024,768], [1440,900]]) {
    const mobile = width < 1024;
    const page = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
    try {
      await page.goto(origin + '/#/matematicas?view=practica&topic=tablas-multiplicar');
      await page.getByTestId('math-practice-expression').waitFor();
      await page.evaluate(() => document.fonts.ready);
      const write = page.getByRole('button', { name: 'Escribir', exact: true });
      const position = await write.evaluate(el => {
        const { top, bottom, left, right } = el.getBoundingClientRect();
        const reachable = [left + 6, right - 6].every(x =>
          [top + 6, bottom - 6].every(y => el.contains(document.elementFromPoint(x, y))));
        return { scroll: scrollY, top, bottom, left, right, reachable };
      });
      const label = width + '×' + height;
      assert.ok(position.scroll === 0 && position.top >= 0 && position.bottom <= height &&
        position.left >= 0 && position.right <= width && position.reachable, label + ' ' + JSON.stringify(position));
      if (mobile) await write.tap(); else await write.click();
      const answer = page.locator('#practice-answer-input');
      assert.ok(await answer.evaluate(el => document.activeElement === el), label + ' input focus');
      await page.keyboard.type('0');
      await page.keyboard.press('Enter');
      await page.getByText('¡Tienes otra oportunidad!', { exact: true }).waitFor();
      console.log(label + ' · 0 px · visible, reachable and answer submitted');
    } finally { await page.close(); }
  }
} finally { await browser.close(); }
