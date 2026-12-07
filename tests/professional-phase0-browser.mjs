import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { mkdir } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const { chromium } = require(join(process.env.RUNNER_TEMP, 'bira-browser', 'node_modules', 'playwright'));
const url = 'http://127.0.0.1:4173/';
const artifacts = 'test-results/professional';
await mkdir(artifacts, { recursive: true });

for (let i = 0; i < 60; i++) {
  try { if ((await fetch(url)).ok) break; } catch {}
  if (i === 59) throw Error('Preview did not become ready');
  await new Promise(resolve => setTimeout(resolve, 500));
}

const browser = await chromium.launch({ headless: true });
const mathKey = 'abaco_vivo_progress_v1';
const musicKey = 'musikalab_progress_v1';
const waitStored = (page, key, predicate, expected) => page.waitForFunction(
  ({ key, predicate, expected }) => {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null');
    return data?.[predicate] === expected;
  }, { key, predicate, expected }
);
const readStored = (page, key) => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
const xpHeader = (page, xp) => page.getByRole('link', { name: 'Mi panel · ' + xp + ' XP', exact: true });
const button = (page, label) => page.getByRole('button', { name: label, exact: true });
const skipLink = page => page.getByRole('link', { name: 'Saltar al contenido principal', exact: true });

function solveMultiplication(expression) {
  const match = expression.trim().match(/^(\d+)\s*×\s*(\d+)\s*=\s*\?$/);
  assert.ok(match, 'Expected a visible multiplication expression, got: ' + expression);
  return Number(match[1]) * Number(match[2]);
}

async function scenario(viewportName, viewport, label, check) {
  const context = await browser.newContext({ viewport, locale: 'es-ES', timezoneId: 'Europe/Madrid' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  try {
    await check(page, viewportName);
    assert.deepEqual(errors, [], 'Uncaught browser errors');
    console.log('PASS ' + viewportName + ' · ' + label);
  } catch (error) {
    await page.screenshot({ path: artifacts + '/' + viewportName + '-' + label + '-failure.png', fullPage: true }).catch(() => {});
    throw error;
  } finally {
    await context.close();
  }
}

async function assertSkip(page, hash, keyboardStart = false) {
  if (keyboardStart) {
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('href')), '#ikasigune-main');
  } else {
    await skipLink(page).focus();
  }
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.activeElement?.id === 'ikasigune-main');
  assert.equal(new URL(page.url()).hash, hash);
  await page.keyboard.press('Tab');
  assert.ok(await page.evaluate(() => document.getElementById('ikasigune-main')?.contains(document.activeElement)),
    'The next Tab must stay inside the current content');
}

try {
  for (const [name, viewport] of [
    ['desktop', { width: 1440, height: 900 }],
    ['mobile', { width: 390, height: 844 }],
  ]) {
    await scenario(name, viewport, 'math', async (page, name) => {
      const hash = '#/matematicas?view=practica&topic=tablas-multiplicar';
      await page.goto(url + hash);
      const expression = page.getByTestId('math-practice-expression');
      await expression.waitFor();
      await button(page, 'Escribir').click();
      const input = page.locator('#practice-answer-input');
      for (let i = 0; i < 5; i++) {
        const answer = solveMultiplication(await expression.innerText());
        if (i === 0) {
          await input.fill('0');
          await button(page, 'Comprobar respuesta').click();
          await page.getByText('¡Tienes otra oportunidad!', { exact: true }).waitFor();
          await waitStored(page, mathKey, 'totalAttempted', 1);
          assert.equal((await readStored(page, mathKey)).totalMistakes, 1);
          await input.fill(String(answer));
          await button(page, 'Comprobar 2.º intento').click();
          await page.getByText('¡Lo clavaste en el 2.º intento!', { exact: true }).waitFor();
          await waitStored(page, mathKey, 'xp', 12);
          await xpHeader(page, 12).waitFor();
          // The global Enter shortcut must not steal native skip-link activation.
          await assertSkip(page, hash);
          await button(page, 'Siguiente ejercicio').waitFor();
        } else {
          await input.fill(String(answer));
          await button(page, 'Comprobar respuesta').click();
        }
        await button(page, i === 4 ? 'Ver resumen de la serie' : 'Siguiente ejercicio').click();
      }
      const summary = page.getByTestId('math-practice-summary');
      await summary.getByRole('heading', { name: 'Serie completada', exact: true }).waitFor();
      assert.match(await summary.innerText(), /83%/);
      assert.match(await summary.innerText(), /4\/5/);
      assert.match(await summary.innerText(), /5\/6 respuestas/);
      assert.match(await summary.innerText(), /\+112 XP/);
      await xpHeader(page, 112).waitFor();
      await page.waitForFunction(key => JSON.parse(localStorage.getItem(key) ?? 'null')?.recentSessions?.length === 1, mathKey);
      const p = await readStored(page, mathKey);
      assert.equal(p.totalSolved, 5);
      assert.equal(p.totalAttempted, 6);
      assert.equal(p.firstTrySolved, 4);
      assert.equal(p.totalMistakes, 1);
      const session = p.recentSessions[0];
      assert.deepEqual([session.correct, session.total, session.challengesCompleted, session.totalChallenges, session.firstTryCorrect, session.xpEarned], [5, 6, 5, 5, 4, 112]);
      await page.screenshot({ path: artifacts + '/' + name + '-math-summary.png', fullPage: true });
      await xpHeader(page, 112).click();
      const detail = page.getByText('5/5 retos · 83% (5/6 intentos)', { exact: true });
      await detail.waitFor();
      await page.reload();
      await detail.waitFor();
      assert.equal((await readStored(page, mathKey)).xp, 112);
      assert.equal((await readStored(page, mathKey)).recentSessions.length, 1);
    });

    await scenario(name, viewport, 'music', async (page, name) => {
      await page.goto(url + '#/musica?section=courses');
      const coverage = page.getByTestId('courses-mastery-bar');
      await coverage.getByText('Lecciones revisadas o practicadas', { exact: true }).waitFor();
      await button(page, 'Marcar lección vista').first().click();
      await waitStored(page, musicKey, 'xp', 25);
      await xpHeader(page, 25).waitFor();
      const progress = await readStored(page, musicKey);
      assert.equal(progress.completedLessonIds.length, 1);
      assert.equal(progress.attempts.length, 0);
      assert.equal(progress.doinuTutor.entries.length, 0);
      await page.screenshot({ path: artifacts + '/' + name + '-music-course.png', fullPage: true });
      await page.goto(url + '#/');
      const hoy = page.getByTestId('hoy-con-kimu');
      await hoy.getByText('Evidencias de aprendizaje', { exact: true }).waitFor();
      await hoy.getByText(/0\s+hitos registrados/).waitFor();
      await hoy.getByText(/25 XP/).waitFor();
      await page.reload();
      await hoy.getByText(/0\s+hitos registrados/).waitFor();
      assert.equal((await readStored(page, musicKey)).xp, 25);
    });

    await scenario(name, viewport, 'skip', async (page, name) => {
      const hash = '#/matematicas?view=laboratorios&lab=fracciones-areas';
      await page.goto(url + hash);
      await button(page, 'Barras de fracciones').waitFor();
      await assertSkip(page, hash, true);
      await button(page, 'Barras de fracciones').waitFor();
      await page.screenshot({ path: artifacts + '/' + name + '-skip-focus.png', fullPage: true });
    });
  }
} finally {
  await browser.close();
}
