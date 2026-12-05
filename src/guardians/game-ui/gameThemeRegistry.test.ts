import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DOINU_REGIONS,
  GAME_ADAPTATION_REGISTRY,
  GUARDIAN_GAME_THEMES,
  KU_REGIONS,
  UNIFIED_WORLD_SCENES,
  getAdaptationStats,
  getGuardianGameTheme,
} from './gameThemeRegistry';

const LEGACY_TOKENS = [
  'adventure_island_map',
  'adventure_bridge_scene',
  'adventure_lighthouse_scene',
  'constructor_citadel_map',
  'constructor_elevator_scene',
  'constructor_circuit_scene',
  'constructor_vault_scene',
  'explorer_market_scene',
  'estrategas_orbital_map',
  'orbital_cannon_scene',
  'orbital_laser_scene',
  'orbital_logic_scene',
  'orbital_forge_scene',
  'euskara_world_coast',
  'euskara_world_forest',
  'euskara_world_plaza',
  'euskara_world_summit',
];

test('all 4 guardians expose cohesive theme tokens with sculpted default backdrops', () => {
  for (const id of ['kimu', 'ku', 'doinu', 'bira'] as const) {
    const theme = getGuardianGameTheme(id);
    assert.equal(theme.guardianId, id);
    assert.ok(theme.accentHex.startsWith('#'));
    assert.ok(theme.defaultBackdropSrc.startsWith('/src/assets/images/'));
  }
  assert.equal(Object.keys(GUARDIAN_GAME_THEMES).length, 4);
});

test('Ku universe defines 3 distinct regions with unique sculpted 3D dioramas', () => {
  assert.equal(KU_REGIONS.length, 3);
  assert.deepEqual(
    KU_REGIONS.map((r) => r.id),
    ['exploradores', 'constructores', 'estrategas']
  );
  const uniqueMaps = new Set(KU_REGIONS.map((r) => r.mapImage));
  assert.equal(uniqueMaps.size, 3);
  assert.ok(KU_REGIONS[0].regionName.includes('valle'));
  assert.ok(KU_REGIONS[1].regionName.includes('ciudadela'));
  assert.ok(KU_REGIONS[2].regionName.includes('dominios'));
});

test('Doinu universe defines all 4 recognizable acoustic regions', () => {
  assert.equal(DOINU_REGIONS.length, 4);
  assert.deepEqual(
    DOINU_REGIONS.map((r) => r.id),
    ['rhythm', 'ear', 'theory', 'instruments']
  );
  for (const region of DOINU_REGIONS) {
    assert.ok(region.backdropSrc.startsWith('/src/assets/images/'));
    assert.ok(region.nameEs.length > 5 && region.nameEu.length > 5 && region.nameEn.length > 5);
  }
});

test('unified scenes and adaptation registry contain zero legacy pre-guardian assets', () => {
  const allPaths = [
    ...Object.values(UNIFIED_WORLD_SCENES),
    ...GAME_ADAPTATION_REGISTRY.map((item) => item.sceneSrc),
  ];

  for (const p of allPaths) {
    assert.ok(p.startsWith('/src/assets/images/'), `Expected local asset path, got ${p}`);
    for (const legacy of LEGACY_TOKENS) {
      assert.ok(!p.includes(legacy), `Legacy asset detected: ${p}`);
    }
  }

  const stats = getAdaptationStats();
  assert.equal(stats.byGuardian.ku, 18);
  assert.equal(stats.byGuardian.bira, 6);
  assert.equal(stats.byGuardian.doinu, 4);
  assert.equal(stats.total, 28);
  assert.ok(stats.unified25D >= 6);
});
