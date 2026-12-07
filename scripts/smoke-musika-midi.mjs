// Real MIDI UI and samples in Chrome. Works against Vite, preview or production.
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const browser = await chromium.launch({ headless: true,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
const page = await browser.newPage(); page.setDefaultTimeout(60000);
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('requestfailed', (r) => console.log('Request failed:', new URL(r.url()).hostname, r.failure()?.errorText));
await page.addInitScript(() => {
  window.__notes = [];
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function(time, ...rest) {
    window.__notes.push({ time, now: this.context.currentTime });
    return start.call(this, time, ...rest);
  };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (fn) => raf(function tick(time) {
    if (window.__freezeFrames) raf(tick); else fn(time);
  });
});
const root = page.getByTestId('classical-library-panel');
const playing = () => root.getAttribute('data-playing');
const position = async () => Number(await root.getAttribute('data-time'));
const setTempo = (value) => root.locator('input[type="range"]').first().evaluate((el, value) => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(value));
  el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
}, value);
try {
  await page.goto(`${process.env.MUSIKA_BASE_URL ?? 'http://localhost:3000'}/#/musica?section=library`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('tab', { name: 'Biblioteca clásica y MIDI', exact: true }).click();
  await page.getByRole('button', { name: /Semifrase consecuente/ }).click();
  await setTempo(180);
  await page.getByTestId('midi-play-btn').click();
  await page.waitForFunction(() => window.__notes.length > 0, null, { polling: 50 });
  await page.evaluate(() => { window.__freezeFrames = true; });
  // Four measures of 3/4 at 180 BPM: exactly four seconds between downbeats.
  await page.waitForFunction(() => window.__notes.some((n) => Math.abs(n.time - window.__notes[0].time - 4) < 0.006), null, { polling: 50 });
  await page.waitForTimeout(300);
  assert.equal(await playing(), 'true');
  assert.ok(await position() >= 4 && await position() < 5);
  const ahead = await page.evaluate(() => window.__notes.some((n) => n.time - n.now > 0.02));
  assert.ok(ahead);
  console.log('PASS MIDI: real-sample loop seam scheduled ahead without RAF; nonzero loop position');

  await page.getByTestId('midi-play-btn').click();
  const paused = await position();
  await page.waitForTimeout(200); assert.equal(await position(), paused);
  await setTempo(120);
  assert.ok(Math.abs(await position() - paused * 1.5) < 0.01);
  await page.getByTestId('midi-play-btn').click();
  await page.waitForFunction(() => document.querySelector('[data-testid="classical-library-panel"]').getAttribute('data-playing') === 'true', null, { polling: 50 });
  await page.waitForTimeout(200);
  await page.getByTestId('midi-loop-toggle').click();
  assert.equal(await root.getAttribute('data-loop'), 'false');
  await page.waitForFunction(() => document.querySelector('[data-testid="classical-library-panel"]').getAttribute('data-playing') === 'false', null, { polling: 50 });
  assert.equal(await position(), 0);
  const ended = await page.evaluate(() => window.__notes.length);
  await page.waitForTimeout(250); assert.equal(await page.evaluate(() => window.__notes.length), ended);
  console.log('PASS MIDI: pause after wrap, tempo scaling, disable loop and natural end without RAF');

  await page.getByTestId('midi-play-btn').click();
  await page.waitForFunction((ended) => window.__notes.length > ended, ended, { polling: 50 });
  await root.getByRole('button', { name: 'Detener', exact: true }).click();
  assert.equal(await position(), 0); assert.equal(await playing(), 'false');
  const stopped = await page.evaluate(() => window.__notes.length);
  await page.waitForTimeout(250); assert.equal(await page.evaluate(() => window.__notes.length), stopped);
  assert.deepEqual(errors, []);
  console.log('PASS MIDI: replay, manual stop, no page exceptions');
} catch (error) {
  console.log('Failure state:', await root.evaluate((el) => ({ playing: el.dataset.playing, time: el.dataset.time, loop: el.dataset.loop })).catch(() => null));
  throw error;
} finally { await browser.close(); }
