import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  KIMU_ASSET_BASE_PATH,
  KIMU_MOODS,
  KIMU_MOOD_META,
  KIMU_MODULE_META,
  KIMU_PALETTE,
  getKimuAssetPath,
  getKimuPresetMessage,
  type KimuModuleId,
  type KimuMood,
} from './kimu/kimuConfig';
import type { CampusLanguage } from './i18n';

const LANGUAGES: CampusLanguage[] = ['es', 'eu', 'en'];
const MODULES: KimuModuleId[] = ['campus', 'matematicas', 'musica', 'euskara', 'ciencias'];

describe('Kimu mascot configuration and helpers', () => {
  it('resolves asset paths under /mascot/ for every emotional variant in svg and png', () => {
    assert.equal(KIMU_ASSET_BASE_PATH, '/mascot');
    for (const mood of KIMU_MOODS) {
      assert.equal(getKimuAssetPath(mood, 'svg'), `/mascot/kimu-${mood}.svg`);
      assert.equal(getKimuAssetPath(mood, 'png'), `/mascot/kimu-${mood}.png`);
    }
  });

  it('falls back safely to neutral asset when given an unknown mood', () => {
    const fallback = getKimuAssetPath('unknown' as KimuMood, 'png');
    assert.equal(fallback, '/mascot/kimu-neutral.png');
  });

  it('defines complete trilingual labels and alt text for all four emotional moods', () => {
    assert.deepEqual([...KIMU_MOODS], ['neutral', 'happy', 'thinking', 'encourage']);
    for (const mood of KIMU_MOODS) {
      const meta = KIMU_MOOD_META[mood];
      assert.equal(meta.id, mood);
      for (const lang of LANGUAGES) {
        assert.ok(meta.label[lang].trim().length > 0, `Missing label for ${mood}/${lang}`);
        assert.ok(meta.alt[lang].trim().length > 0, `Missing alt for ${mood}/${lang}`);
      }
    }
  });

  it('provides module accents, palette entries, and preset messages across all modules and languages', () => {
    for (const mod of MODULES) {
      const meta = KIMU_MODULE_META[mod];
      assert.equal(meta.id, mod);
      assert.ok(KIMU_PALETTE.modules[mod].startsWith('#'));

      for (const lang of LANGUAGES) {
        assert.ok(meta.label[lang].trim().length > 0);
        const preset = getKimuPresetMessage(mod, lang);
        assert.ok(KIMU_MOODS.includes(preset.mood));
        assert.ok(preset.title.trim().length > 0);
        assert.ok(preset.message.trim().length > 0);
      }
    }
  });

  it('maps initial integration screens to distinct contextual emotional moods', () => {
    assert.equal(getKimuPresetMessage('campus', 'es').mood, 'happy');
    assert.equal(getKimuPresetMessage('matematicas', 'es').mood, 'thinking');
    assert.equal(getKimuPresetMessage('musica', 'es').mood, 'encourage');
  });
});
