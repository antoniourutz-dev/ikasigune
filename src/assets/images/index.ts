/**
 * Responsive illustrations: a full-size WebP plus a 640 px variant for small screens.
 *
 * Images are referenced with `new URL(..., import.meta.url)` so Vite fingerprints and
 * bundles them (and Node-based tests can still import the modules that use them).
 * Regenerate the variants from a source image with
 * `cwebp -q 74 in.png -o name.webp && cwebp -q 72 -resize 640 0 in.png -o name-640.webp`.
 */

export interface ResponsiveImage {
  src: string;
  srcSet: string;
}

function responsive(full: URL, small: URL, fullWidth: number): ResponsiveImage {
  return { src: full.href, srcSet: `${small.href} 640w, ${full.href} ${fullWidth}w` };
}

export const IMAGES = {
  biraPuenteCostaScene: responsive(
    new URL('./bira_puente_costa_scene.webp', import.meta.url),
    new URL('./bira_puente_costa_scene-640.webp', import.meta.url),
    1376
  ),
  doinuAnfiteatroEscena: responsive(
    new URL('./doinu_anfiteatro_escena.webp', import.meta.url),
    new URL('./doinu_anfiteatro_escena-640.webp', import.meta.url),
    1376
  ),
  kuDominiosLogicaMap: responsive(
    new URL('./ku_dominios_logica_map.webp', import.meta.url),
    new URL('./ku_dominios_logica_map-640.webp', import.meta.url),
    1376
  ),
  kuMercadoMineralScene: responsive(
    new URL('./ku_mercado_mineral_scene.webp', import.meta.url),
    new URL('./ku_mercado_mineral_scene-640.webp', import.meta.url),
    1376
  ),
  kuPuenteMineralScene: responsive(
    new URL('./ku_puente_mineral_scene.webp', import.meta.url),
    new URL('./ku_puente_mineral_scene-640.webp', import.meta.url),
    1376
  ),
  kuValleNumerosMap: responsive(
    new URL('./ku_valle_numeros_map.webp', import.meta.url),
    new URL('./ku_valle_numeros_map-640.webp', import.meta.url),
    1376
  ),
  campusBosqueKimu: responsive(
    new URL('./campus_bosque_kimu.webp', import.meta.url),
    new URL('./campus_bosque_kimu-640.webp', import.meta.url),
    1376
  ),
  euskaraBasoaBira: responsive(
    new URL('./euskara_basoa_bira.webp', import.meta.url),
    new URL('./euskara_basoa_bira-640.webp', import.meta.url),
    1376
  ),
  euskaraGailurraBira: responsive(
    new URL('./euskara_gailurra_bira.webp', import.meta.url),
    new URL('./euskara_gailurra_bira-640.webp', import.meta.url),
    1376
  ),
  euskaraPlazaBira: responsive(
    new URL('./euskara_plaza_bira.webp', import.meta.url),
    new URL('./euskara_plaza_bira-640.webp', import.meta.url),
    1376
  ),
  matematicasMontanasKu: responsive(
    new URL('./matematicas_montanas_ku.webp', import.meta.url),
    new URL('./matematicas_montanas_ku-640.webp', import.meta.url),
    1376
  ),
  musicaValleDoinu: responsive(
    new URL('./musica_valle_doinu.webp', import.meta.url),
    new URL('./musica_valle_doinu-640.webp', import.meta.url),
    1376
  ),
  adventureBridgeScene: responsive(
    new URL('./adventure_bridge_scene.webp', import.meta.url),
    new URL('./adventure_bridge_scene-640.webp', import.meta.url),
    1376
  ),
  adventureIslandMap: responsive(
    new URL('./adventure_island_map.webp', import.meta.url),
    new URL('./adventure_island_map-640.webp', import.meta.url),
    1376
  ),
  adventureLighthouseScene: responsive(
    new URL('./adventure_lighthouse_scene.webp', import.meta.url),
    new URL('./adventure_lighthouse_scene-640.webp', import.meta.url),
    1376
  ),
  cardEarTraining: responsive(
    new URL('./card_ear_training.webp', import.meta.url),
    new URL('./card_ear_training-640.webp', import.meta.url),
    1200
  ),
  cardInstrumentsLab: responsive(
    new URL('./card_instruments_lab.webp', import.meta.url),
    new URL('./card_instruments_lab-640.webp', import.meta.url),
    1200
  ),
  cardMusicTheory: responsive(
    new URL('./card_music_theory.webp', import.meta.url),
    new URL('./card_music_theory-640.webp', import.meta.url),
    1200
  ),
  cardRhythmLab: responsive(
    new URL('./card_rhythm_lab.webp', import.meta.url),
    new URL('./card_rhythm_lab-640.webp', import.meta.url),
    1200
  ),
  constructorCircuitScene: responsive(
    new URL('./constructor_circuit_scene.webp', import.meta.url),
    new URL('./constructor_circuit_scene-640.webp', import.meta.url),
    1376
  ),
  constructorCitadelMap: responsive(
    new URL('./constructor_citadel_map.webp', import.meta.url),
    new URL('./constructor_citadel_map-640.webp', import.meta.url),
    1376
  ),
  constructorElevatorScene: responsive(
    new URL('./constructor_elevator_scene.webp', import.meta.url),
    new URL('./constructor_elevator_scene-640.webp', import.meta.url),
    1376
  ),
  constructorVaultScene: responsive(
    new URL('./constructor_vault_scene.webp', import.meta.url),
    new URL('./constructor_vault_scene-640.webp', import.meta.url),
    1376
  ),
  estrategasOrbitalMap: responsive(
    new URL('./estrategas_orbital_map.webp', import.meta.url),
    new URL('./estrategas_orbital_map-640.webp', import.meta.url),
    1376
  ),
  euskaraMorphologyWorkshop: responsive(
    new URL('./euskara_morphology_workshop.webp', import.meta.url),
    new URL('./euskara_morphology_workshop-640.webp', import.meta.url),
    1200
  ),
  euskaraReadingCorner: responsive(
    new URL('./euskara_reading_corner.webp', import.meta.url),
    new URL('./euskara_reading_corner-640.webp', import.meta.url),
    1200
  ),
  euskaraWorldCoast: responsive(
    new URL('./itsasaldeko_herria_bira.webp', import.meta.url),
    new URL('./itsasaldeko_herria_bira-640.webp', import.meta.url),
    1376
  ),
  euskaraWorldForest: responsive(
    new URL('./euskara_world_forest.webp', import.meta.url),
    new URL('./euskara_world_forest-640.webp', import.meta.url),
    1376
  ),
  euskaraWorldPlaza: responsive(
    new URL('./euskara_world_plaza.webp', import.meta.url),
    new URL('./euskara_world_plaza-640.webp', import.meta.url),
    1376
  ),
  euskaraWorldSummit: responsive(
    new URL('./euskara_world_summit.webp', import.meta.url),
    new URL('./euskara_world_summit-640.webp', import.meta.url),
    1376
  ),
  explorerMarketScene: responsive(
    new URL('./explorer_market_scene.webp', import.meta.url),
    new URL('./explorer_market_scene-640.webp', import.meta.url),
    1376
  ),
  heroEuskaraGunea: responsive(
    new URL('./hero_euskara_gunea.webp', import.meta.url),
    new URL('./hero_euskara_gunea-640.webp', import.meta.url),
    1376
  ),
  heroIkasiguneCampus: responsive(
    new URL('./hero_ikasigune_campus.webp', import.meta.url),
    new URL('./hero_ikasigune_campus-640.webp', import.meta.url),
    1376
  ),
  heroMathAtelier: responsive(
    new URL('./hero_math_atelier.webp', import.meta.url),
    new URL('./hero_math_atelier-640.webp', import.meta.url),
    1376
  ),
  heroMusikalabStudio: responsive(
    new URL('./hero_musikalab_studio.webp', import.meta.url),
    new URL('./hero_musikalab_studio-640.webp', import.meta.url),
    1376
  ),
  orbitalCannonScene: responsive(
    new URL('./orbital_cannon_scene.webp', import.meta.url),
    new URL('./orbital_cannon_scene-640.webp', import.meta.url),
    1376
  ),
  orbitalForgeScene: responsive(
    new URL('./orbital_forge_scene.webp', import.meta.url),
    new URL('./orbital_forge_scene-640.webp', import.meta.url),
    1376
  ),
  orbitalLaserScene: responsive(
    new URL('./orbital_laser_scene.webp', import.meta.url),
    new URL('./orbital_laser_scene-640.webp', import.meta.url),
    1376
  ),
  orbitalLogicScene: responsive(
    new URL('./orbital_logic_scene.webp', import.meta.url),
    new URL('./orbital_logic_scene-640.webp', import.meta.url),
    1376
  ),
  trackConstructores: responsive(
    new URL('./track_constructores.webp', import.meta.url),
    new URL('./track_constructores-640.webp', import.meta.url),
    1200
  ),
  trackEstrategas: responsive(
    new URL('./track_estrategas.webp', import.meta.url),
    new URL('./track_estrategas-640.webp', import.meta.url),
    1200
  ),
  trackExploradores: responsive(
    new URL('./track_exploradores.webp', import.meta.url),
    new URL('./track_exploradores-640.webp', import.meta.url),
    1200
  ),
} satisfies Record<string, ResponsiveImage>;

const SRC_SETS = new Map<string, string>(
  Object.values(IMAGES).map((image) => [image.src, image.srcSet])
);

/** `srcSet` for an image URL from IMAGES, or undefined for any other URL. */
export function srcSetFor(src: string | undefined): string | undefined {
  return src ? SRC_SETS.get(src) : undefined;
}
