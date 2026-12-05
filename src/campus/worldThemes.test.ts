import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PEDAGOGICAL_STATE_LABELS,
  PEDAGOGICAL_STATE_MOOD,
  WORLD_THEMES,
  getMoodForPedagogicalState,
  getPedagogicalMessage,
  getPedagogicalStateLabel,
  getWorldName,
  getWorldTheme,
  type PedagogicalState,
  type WorldId,
} from '../guardians/worldThemes';
import type { CampusLanguage } from './i18n';

const ALL_WORLDS: WorldId[] = ['campus', 'matematicas', 'musica', 'euskara', 'ciencias'];
const ALL_STATES: PedagogicalState[] = [
  'welcome',
  'explain',
  'reflect',
  'listen',
  'challenge',
  'hint',
  'corrective',
  'celebrate',
  'recommend',
];
const ALL_LANGS: CampusLanguage[] = ['es', 'eu', 'en'];

test('WORLD_THEMES defines all 4 active worlds plus extensible Ciencias world', () => {
  for (const worldId of ALL_WORLDS) {
    const def = getWorldTheme(worldId);
    assert.equal(def.id, worldId);
    assert.ok(def.palette.accentHex.startsWith('#'));
    assert.ok(def.palette.accentHoverHex.startsWith('#'));
    for (const lang of ALL_LANGS) {
      assert.ok(getWorldName(worldId, lang).trim().length > 0);
      assert.ok(def.worldSubtitle[lang].trim().length > 0);
      assert.ok(def.roleLabel[lang].trim().length > 0);
    }
  }
});

test('Guardian assignments match the official 4-guardian universe', () => {
  assert.equal(getWorldTheme('campus').guardianId, 'kimu');
  assert.equal(getWorldTheme('matematicas').guardianId, 'ku');
  assert.equal(getWorldTheme('musica').guardianId, 'doinu');
  assert.equal(getWorldTheme('euskara').guardianId, 'bira');
  assert.equal(getWorldName('campus', 'es'), 'El bosque de Kimu');
  assert.equal(getWorldName('matematicas', 'es'), 'Las montañas de Ku');
  assert.equal(getWorldName('musica', 'es'), 'El valle de los sonidos');
  assert.equal(getWorldName('euskara', 'es'), 'El río de las palabras');
});

test('All 9 pedagogical states have trilingual labels, visual moods, and world messages', () => {
  for (const state of ALL_STATES) {
    assert.ok(PEDAGOGICAL_STATE_MOOD[state]);
    assert.equal(getMoodForPedagogicalState(state), PEDAGOGICAL_STATE_MOOD[state]);
    for (const lang of ALL_LANGS) {
      assert.ok(PEDAGOGICAL_STATE_LABELS[state][lang].trim().length > 0);
      assert.ok(getPedagogicalStateLabel(state, lang).trim().length > 0);
      for (const worldId of ALL_WORLDS) {
        const msg = getPedagogicalMessage(worldId, state, lang);
        assert.ok(
          msg.trim().length > 10,
          `Expected non-empty pedagogical message for ${worldId}/${state}/${lang}`
        );
      }
    }
  }
});

test('Each active world maintains a distinct primary accent hex color', () => {
  const activeHexes = new Set(
    (['campus', 'matematicas', 'musica', 'euskara'] as WorldId[]).map(
      (id) => WORLD_THEMES[id].palette.accentHex
    )
  );
  assert.equal(activeHexes.size, 4);
});
