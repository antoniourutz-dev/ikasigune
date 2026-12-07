// Real samples and Web Audio in Chrome; supports Vite, preview and production.
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const base = process.env.MUSIKA_BASE_URL ?? 'http://localhost:3000';
const browser = await chromium.launch({ headless: true,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
const page = await browser.newPage();
page.setDefaultTimeout(60000);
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
  window.requestAnimationFrame = (fn) => raf((t) => {
    if (window.__freezeFrames) raf(() => {});
    else fn(t);
  });
});
const count = () => page.evaluate(() => window.__notes.length);
async function begin(id) {
  await page.getByTestId(id).click();
  await page.getByTestId('countdown-skip-btn').click();
}
try {
  for (const [section, tab, id] of [
    ['lab', 'rhythmLab', 'rhythm-play-btn'],
    ['lab', 'sequencer', null],
    ['instruments', 'orkestra', 'orkestra-play-btn'],
    ['instruments', 'piano', 'piano-play-btn'],
  ]) {
    await page.goto("about:blank");
    await page.goto(`${base}/#/musica?section=${section}&tab=${tab}`);
    let rhythmBpm;
    if (tab === 'rhythmLab') {
      await page.getByRole('button', { name: 'Swing: OFF', exact: true }).click();
      const pad = page.getByTestId('drum-pad-hihat-1');
      if (await pad.getAttribute('aria-pressed') !== 'true') {
        await pad.click();
        await page.waitForFunction(() => window.__notes.length > 0);
      }
      rhythmBpm = Number(await page.locator('[data-testid="rhythm-lab-studio"] input[type="range"]').inputValue());
      await page.evaluate(() => { window.__notes = []; });
    }
    if (id) await begin(id);
    else await page.getByRole('button', { name: 'Reproducir', exact: true }).click();
    await page.waitForFunction(() => window.__notes.length > 2);
    const before = await count();
    await page.evaluate(() => { window.__freezeFrames = true; });
    await page.waitForTimeout(2900);
    assert.ok(await count() > before, `${tab}: audio must continue without RAF`);
    const times = await page.evaluate(() => window.__notes);
    assert.ok(times.some((n) => n.time - n.now > 0.02), `${tab}: schedule ahead`);
    if (tab === 'rhythmLab') {
      const onsets = [...new Set(times.map((n) => n.time))].sort((a,b) => a-b);
      assert.ok(onsets.some((t) => Math.abs(t - onsets[0] - 0.295 * 60 / rhythmBpm) < 0.006), 'swing odd step');
      assert.ok(onsets.some((t) => Math.abs(t - onsets[0] - 4 * 60 / rhythmBpm) < 0.006), 'swing loop length');
    }
    if (tab === 'piano') await page.getByTestId(id).click();
    else if (tab === 'sequencer') await page.getByRole('button', { name: 'Detener', exact: true }).click();
    else await page.getByTestId('exit-focus-btn').click();
    await page.waitForTimeout(150);
    const stopped = await count();
    await page.waitForTimeout(350);
    assert.equal(await count(), stopped, `${tab}: no late starts after stop`);
    console.log(`PASS ${tab}: real samples, lookahead without RAF, stop`);
  }

  // A complete real piano loop, pause/resume and a speed change.
  await page.goto('about:blank');
  await page.goto(`${base}/#/musica?section=instruments&tab=piano`);
  await page.getByRole('button', { name: 'Bucle', exact: true }).click();
  await page.getByTestId('piano-speed-125').click();
  await begin('piano-play-btn');
  await page.waitForFunction(() => window.__notes.length > 0);
  await page.waitForFunction(() => window.__notes.some((n) => Math.abs(n.time - window.__notes[0].time - 7.68) < 0.006));
  await page.waitForTimeout(300);
  await page.getByTestId('piano-play-btn').click();
  const autoPiano = page.getByTestId('interactive-piano-studio');
  const saved = Number(await autoPiano.getAttribute('data-audio-position'));
  await page.waitForTimeout(150);
  assert.equal(Number(await autoPiano.getAttribute('data-audio-position')), saved);
  await begin('piano-play-btn');
  await page.waitForTimeout(200);
  assert.ok(Number(await autoPiano.getAttribute('data-audio-position')) > saved);
  await page.getByTestId('piano-speed-75').click();
  await page.waitForTimeout(150);
  await page.getByTestId('piano-restart-btn').click();
  assert.equal(Number(await autoPiano.getAttribute('data-audio-position')), 0);
  console.log('PASS piano: complete real loop, pause/resume, speed and restart');

  // Piano wait barriers and chord input.
  await page.goto("about:blank");
  await page.goto(`${base}/#/musica?section=instruments&tab=piano`);
  await page.getByTestId('piano-wait-toggle').click();
  await begin('piano-play-btn');
  const piano = page.getByTestId('interactive-piano-studio');
  await page.waitForFunction(() => document.querySelector('[data-testid="interactive-piano-studio"]')?.getAttribute('data-waiting'));
  const beat = await piano.getAttribute('data-audio-position');
  await page.waitForTimeout(700);
  assert.equal(await piano.getAttribute('data-audio-position'), beat);
  await page.getByTestId('piano-key-64').click();
  assert.ok(await piano.getAttribute('data-waiting')); // left hand still required
  await page.getByTestId('piano-key-48').click();
  await page.waitForTimeout(150);
  assert.ok(Number(await piano.getAttribute('data-audio-position')) > Number(beat));
  await page.getByTestId('piano-play-btn').click();
  const paused = Number(await piano.getAttribute('data-audio-position'));
  await page.waitForTimeout(150);
  assert.equal(Number(await piano.getAttribute('data-audio-position')), paused);
  await page.getByTestId('piano-restart-btn').click();
  assert.equal(Number(await piano.getAttribute('data-audio-position')), 0);
  console.log('PASS piano: wait chord, release, pause and restart');
  assert.deepEqual(errors, []);
} catch (error) {
  console.log('Failure state:', await page.locator('[data-playing]').evaluateAll(els => els.map(el => ({tool:el.getAttribute('data-testid'),playing:el.getAttribute('data-playing'),position:el.getAttribute('data-audio-position')}))));
  console.log('Page exceptions:', errors);
  throw error;
} finally { await browser.close(); }
