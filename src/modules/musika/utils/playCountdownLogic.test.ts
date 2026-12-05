import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_COUNTDOWN_SECONDS,
  beginFocusCountdown,
  createInitialCountdownState,
  exitFocusState,
  getCountdownSubtitle,
  skipToLiveState,
  stepCountdownState,
} from './playCountdownLogic';
import {
  GLOBAL_ART_CONSTITUTION,
  GRAPHIC_ASSET_INVENTORY,
  WORLD_ART_SPECS,
  getInventoryStats,
} from '../../../guardians/artDirection';

test('playCountdownLogic transitions cleanly through 3-2-1 focus countdown into live play', () => {
  const initial = createInitialCountdownState();
  assert.equal(initial.phase, 'idle');
  assert.equal(initial.focused, false);
  assert.equal(initial.remaining, 0);

  const s3 = beginFocusCountdown(DEFAULT_COUNTDOWN_SECONDS);
  assert.deepEqual(s3, { phase: 'counting', remaining: 3, focused: true });

  const s2 = stepCountdownState(s3);
  assert.deepEqual(s2, { phase: 'counting', remaining: 2, focused: true });

  const s1 = stepCountdownState(s2);
  assert.deepEqual(s1, { phase: 'counting', remaining: 1, focused: true });

  const live = stepCountdownState(s1);
  assert.deepEqual(live, { phase: 'live', remaining: 0, focused: true });

  // Stepping once live stays live
  assert.deepEqual(stepCountdownState(live), live);
});

test('playCountdownLogic supports skipping directly to live and exiting focus cleanly', () => {
  const counting = beginFocusCountdown(3);
  const skipped = skipToLiveState(counting);
  assert.equal(skipped.phase, 'live');
  assert.equal(skipped.focused, true);

  const exited = exitFocusState();
  assert.equal(exited.phase, 'idle');
  assert.equal(exited.focused, false);
  assert.equal(exited.remaining, 0);

  assert.ok(getCountdownSubtitle(3, 'es').length > 0);
  assert.ok(getCountdownSubtitle(2, 'eu').length > 0);
  assert.ok(getCountdownSubtitle(1, 'en').length > 0);
});

test('artDirection defines all 4 guardian worlds and consolidates all 13 sculpted world dioramas', () => {
  assert.ok(GLOBAL_ART_CONSTITUTION.targetAgeRange.includes('8'));
  assert.deepEqual(Object.keys(WORLD_ART_SPECS).sort(), [
    'campus',
    'euskara',
    'matematicas',
    'musica',
  ]);
  const pilot = GRAPHIC_ASSET_INVENTORY.find((i) => i.id === 'euskara-coast-pilot');
  assert.ok(pilot);
  assert.equal(pilot.status, 'migrated-pilot');
  assert.ok(pilot.assetPath.includes('itsasaldeko_herria_bira'));

  const stats = getInventoryStats();
  assert.equal(stats.migratedPilot, 13);
  assert.equal(stats.legacyPending, 0);
  assert.equal(stats.guardianNative, 1);
});
