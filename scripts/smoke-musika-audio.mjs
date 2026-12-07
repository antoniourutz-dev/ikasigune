// Runs against Vite, a built preview, or production. Requires Playwright/Chrome.
// Example: MUSIKA_BASE_URL=http://localhost:3000 node scripts/smoke-musika-audio.mjs
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const base = process.env.MUSIKA_BASE_URL ?? 'http://localhost:3000';
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
});
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await page.addInitScript(() => {
  window.__musikaProbe = { clicks: [], contexts: [] };
  const Native = window.AudioContext;
  window.AudioContext = class extends Native {
    constructor(options) {
      super(options);
      window.__musikaProbe.contexts.push(this);
    }
    createOscillator() {
      const osc = super.createOscillator();
      const start = osc.start.bind(osc);
      const stop = osc.stop.bind(osc);
      let record;
      osc.start = (time = 0) => {
        if (osc.type === 'triangle') {
          record = { time, now: this.currentTime, frequency: osc.frequency.value, ended: false, stops: [] };
          window.__musikaProbe.clicks.push(record);
          osc.addEventListener('ended', () => { record.ended = true; });
        }
        start(time);
      };
      osc.stop = (time = 0) => { record?.stops.push(time); stop(time); };
      return osc;
    }
  };
});
const counts = () => page.evaluate(() => ({
  total: window.__musikaProbe.clicks.length,
  live: window.__musikaProbe.clicks.filter((c) => !c.ended).length,
}));
const play = () => page.getByRole('button', { name: 'Reproducir', exact: true });
const stop = () => page.getByRole('button', { name: 'Detener', exact: true });
try {
  await page.goto(`${base}/#/musica?section=lab&tab=metronome`);
  await page.getByTestId('metronome-bpm').waitFor();
  await play().click();
  // Cancel the initial context/Tone startup too, not only an established loop.
  await stop().click();
  await page.waitForTimeout(500);
  assert.equal((await counts()).live, 0);
  const cancelled = (await counts()).total;
  await page.waitForTimeout(200);
  assert.equal((await counts()).total, cancelled);
  console.log('PASS rapid start/stop, no late clicks');

  await play().click();
  await page.waitForTimeout(1450);
  const timing = await page.evaluate(() => window.__musikaProbe.clicks.slice(-3));
  assert.equal(timing.length, 3);
  assert.ok(Math.abs(timing[1].time - timing[0].time - 0.625) < 0.002);
  assert.ok(Math.abs(timing[2].time - timing[1].time - 0.625) < 0.002);
  assert.ok(timing.every((c) => c.time > c.now));
  assert.ok(await page.evaluate(() => window.__musikaProbe.contexts.some((c) => c.state === 'running')));
  console.log('PASS real Web Audio context, 96 BPM grid, clicks scheduled ahead');

  await page.getByRole('button', { name: '+5 BPM', exact: true }).click();
  await page.getByRole('button', { name: '3/4', exact: true }).click();
  await page.getByRole('button', { name: 'Tresillos', exact: true }).click();
  await page.waitForTimeout(900);
  assert.equal(await page.getByTestId('metronome-bpm').textContent(), '101');
  await stop().click();
  await page.waitForTimeout(120);
  assert.equal((await counts()).live, 0);
  const stopped = (await counts()).total;
  await page.waitForTimeout(300);
  assert.equal((await counts()).total, stopped);
  console.log('PASS tempo/meter/subdivision changes and cancellation of future clicks');

  await play().click();
  await page.waitForTimeout(150);
  await page.getByRole('button', { name: 'Sonido activado', exact: true }).click();
  await play().waitFor();
  await page.waitForTimeout(100);
  assert.equal((await counts()).live, 0);
  const muted = (await counts()).total;
  await page.getByRole('button', { name: 'Sonido silenciado', exact: true }).click();
  await page.waitForTimeout(200);
  assert.equal((await counts()).total, muted);
  console.log('PASS mute stops the transport; unmute does not restart it');
  await play().click();
  await page.waitForTimeout(100);
  await page.getByRole('button', { name: 'Pruebas de audio', exact: true }).click();
  await page.waitForTimeout(150);
  assert.equal((await counts()).live, 0);
  const unmounted = (await counts()).total;
  await page.waitForTimeout(250);
  assert.equal((await counts()).total, unmounted);
  console.log('PASS metronome unmount');

  await page.getByRole('button', { name: 'Metrónomo interactivo', exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await play().click();
  await page.waitForTimeout(200);
  await page.getByRole('link', { name: 'Arena', exact: true }).filter({ visible: true }).first().click();
  await page.waitForTimeout(300);
  assert.equal((await counts()).live, 0);
  await page.waitForFunction(() => document.body.innerText.includes('Arena'));
  assert.ok((await page.locator('body').innerText()).includes('Arena'));
  assert.equal(errors.length, 0, errors.join('\n'));
  if (process.env.MUSIKA_SCREENSHOT_DIR) {
    await mkdir(process.env.MUSIKA_SCREENSHOT_DIR, { recursive: true });
    await page.screenshot({ path: resolve(process.env.MUSIKA_SCREENSHOT_DIR, 'arena-mobile.png') });
  }
  console.log('PASS mobile navigation to Arena; no page exceptions');
} finally {
  await browser.close();
}
