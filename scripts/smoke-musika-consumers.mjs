// Vite-only integration regressions. Sample loading is deliberately delayed;
// this verifies React consumers, not the sound quality of external recordings.
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const base = process.env.MUSIKA_BASE_URL ?? 'http://localhost:3000';
const browser = await chromium.launch({ headless: true,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
try {
  for (const [section, tab, playId] of [
    ['lab', 'rhythmLab', 'rhythm-play-btn'],
    ['instruments', 'orkestra', 'orkestra-play-btn'],
    ['instruments', 'piano', 'piano-play-btn'],
  ]) {
    await page.goto(`${base}/#/musica?section=${section}&tab=${tab}`);
    await page.getByTestId(playId).waitFor();
    await page.evaluate(async () => {
      const { musikaAudioEngine: engine } = await import('/src/modules/musika/audio/MusikaAudioEngine.ts');
      window.__engine = engine;
      window.__loads = 0;
      window.__starts = 0;
      window.__sample = { start: () => { window.__starts++; }, stop() {} };
      const pending = new Promise((resolve) => { window.__resolveLoad = resolve; });
      engine.preloadInstrument = () => { window.__loads++; return pending; };
    });
    await page.getByTestId(playId).click();
    await page.getByTestId('countdown-skip-btn').click();
    await page.waitForFunction(() => window.__loads > 0);
    await page.getByTestId('exit-focus-btn').click();
    await page.evaluate(() => window.__resolveLoad(window.__sample));
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => window.__starts), 0);
    assert.equal(await page.getByTestId('play-focus-overlay').count(), 0);
    // The control remains available for another attempt after cancellation.
    await page.getByTestId(playId).waitFor();
    console.log(`PASS ${tab}: exit during delayed sample load never starts playback`);

    // Start with a ready fake bank, then replace playback from the common engine.
    await page.getByTestId(playId).click();
    await page.getByTestId('countdown-skip-btn').click();
    await page.waitForTimeout(150);
    await page.evaluate(() => window.__engine.stopAll());
    await page.waitForTimeout(100);
    const starts = await page.evaluate(() => window.__starts);
    await page.waitForTimeout(450);
    assert.equal(await page.evaluate(() => window.__starts), starts);
    console.log(`PASS ${tab}: common cancellation stops the consumer scheduler`);
  }
  for (const [game, label] of [
    ['melody-detective', 'Escuchar melodía (con error)'],
    ['rhythm-dictation', 'Escuchar dictado'],
    ['measure-surgeon', 'Escuchar frase rítmica'],
  ]) {
    await page.goto(`${base}/#/musica?game=${game}`);
    const listen = page.getByRole('button', { name: label, exact: true });
    await listen.waitFor();
    await page.evaluate(async () => {
      const { musikaAudioEngine: engine } = await import('/src/modules/musika/audio/MusikaAudioEngine.ts');
      engine.preloadInstrument = async () => {
        await engine.ensureStarted();
        return { start() {}, stop() {} };
      };
    });
    await listen.click();
    assert.equal(await listen.isDisabled(), true);
    await page.getByRole('button', { name: 'Sonido activado', exact: true }).click();
    assert.equal(await listen.isEnabled(), true);
    await page.getByRole('button', { name: 'Sonido silenciado', exact: true }).click();
    assert.equal(await listen.isEnabled(), true);
    console.log(`PASS ${game}: mute releases the listening control for replay`);
  }
  assert.equal(errors.length, 0, errors.join('\n'));
} finally {
  await browser.close();
}
