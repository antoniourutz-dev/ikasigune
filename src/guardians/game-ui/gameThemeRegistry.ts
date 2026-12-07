import type { GuardianId } from '../guardianCatalog';

/**
 * Official 2.5D / 3D artisanal sculpted scenes consolidated across all 4 guardian worlds.
 * Every map region and interior game stage draws exclusively from these cohesive assets.
 */
export const UNIFIED_WORLD_SCENES = {
  // Kimu — Campus
  campusForest: '/src/assets/images/campus_bosque_kimu_1796489924616.webp',

  // Ku — Matemáticas (3 distinct regions + dedicated 2.5D interior game backdrops)
  kuValleyMap: '/src/assets/images/ku_valle_numeros_map_1796492083757.webp',
  kuCitadelMap: '/src/assets/images/matematicas_montanas_ku_1796489926891.webp',
  kuLogicDomainsMap: '/src/assets/images/ku_dominios_logica_map_1796492086611.webp',
  kuBridgeStage: '/src/assets/images/ku_puente_mineral_scene_1796492087879.webp',
  kuMarketStage: '/src/assets/images/ku_mercado_mineral_scene_1796492089605.webp',

  // Doinu — Música (valley map + acoustic amphitheater interior)
  doinuValleyMap: '/src/assets/images/musica_valle_doinu_1796489926876.webp',
  doinuAmphitheaterStage: '/src/assets/images/doinu_anfiteatro_escena_1796492090780.webp',

  // Bira — Euskara (4 regional maps + 2.5D coastal estuary stage)
  biraCoastMap: '/src/assets/images/itsasaldeko_herria_bira_1796488250334.webp',
  biraForestMap: '/src/assets/images/euskara_basoa_bira_1796489917398.webp',
  biraPlazaMap: '/src/assets/images/euskara_plaza_bira_1796489919697.webp',
  biraSummitMap: '/src/assets/images/euskara_gailurra_bira_1796489922489.webp',
  biraCoastStage: '/src/assets/images/bira_puente_costa_scene_1796492090408.webp',
} as const;

export interface GuardianGameTheme {
  guardianId: GuardianId;
  worldLabel: string;
  accentHex: string;
  accentHoverHex: string;
  accentDeepHex: string;
  surfaceBgClass: string;
  cardBgClass: string;
  borderClass: string;
  softSurfaceClass: string;
  textAccentClass: string;
  progressFillClass: string;
  focusBgClass: string;
  hintBgClass: string;
  hintBorderClass: string;
  hintTextClass: string;
  defaultBackdropSrc: string;
}

export const GUARDIAN_GAME_THEMES: Record<GuardianId, GuardianGameTheme> = {
  kimu: {
    guardianId: 'kimu',
    worldLabel: 'El bosque del conocimiento',
    accentHex: '#4B6E2A',
    accentHoverHex: '#3D5B21',
    accentDeepHex: '#2F4818',
    surfaceBgClass: 'bg-[#F5F7F0] dark:bg-[#111912]',
    cardBgClass: 'bg-[#FFFDF8] dark:bg-[#172118]',
    borderClass: 'border-[#DCE4CE] dark:border-[#2C3E2D]',
    softSurfaceClass: 'bg-[#EEF3E4] dark:bg-[#1D2A1E]',
    textAccentClass: 'text-[#3F5F22] dark:text-[#A9CE7A]',
    progressFillClass: 'bg-[#4B6E2A] dark:bg-[#84B354]',
    focusBgClass: 'bg-[#F5F7F0] dark:bg-[#0D130E]',
    hintBgClass: 'bg-[#F2F6EA] dark:bg-[#1A271B]',
    hintBorderClass: 'border-[#D1DFBA] dark:border-[#314A32]',
    hintTextClass: 'text-[#2F4818] dark:text-[#D9ECC5]',
    defaultBackdropSrc: UNIFIED_WORLD_SCENES.campusForest,
  },
  ku: {
    guardianId: 'ku',
    worldLabel: 'Las montañas de Ku',
    accentHex: '#58527A',
    accentHoverHex: '#484266',
    accentDeepHex: '#373250',
    surfaceBgClass: 'bg-[#F6F5FA] dark:bg-[#13121C]',
    cardBgClass: 'bg-[#FFFDF9] dark:bg-[#1B1926]',
    borderClass: 'border-[#DCD9EA] dark:border-[#34304A]',
    softSurfaceClass: 'bg-[#F0EFF6] dark:bg-[#232032]',
    textAccentClass: 'text-[#4B456B] dark:text-[#C4B5FD]',
    progressFillClass: 'bg-[#58527A] dark:bg-[#9E95C8]',
    focusBgClass: 'bg-[#F4F3F8] dark:bg-[#0F0E17]',
    hintBgClass: 'bg-[#F4F2FA] dark:bg-[#211E30]',
    hintBorderClass: 'border-[#D7D2E8] dark:border-[#3D3759]',
    hintTextClass: 'text-[#373250] dark:text-[#E4DFF8]',
    defaultBackdropSrc: UNIFIED_WORLD_SCENES.kuValleyMap,
  },
  doinu: {
    guardianId: 'doinu',
    worldLabel: 'El valle de los sonidos',
    accentHex: '#B4691E',
    accentHoverHex: '#965414',
    accentDeepHex: '#7A420E',
    surfaceBgClass: 'bg-[#FBF6EC] dark:bg-[#17120D]',
    cardBgClass: 'bg-[#FFFDF9] dark:bg-[#1F1812]',
    borderClass: 'border-[#EBDCB8] dark:border-[#3B2E1E]',
    softSurfaceClass: 'bg-[#FAF1DF] dark:bg-[#271E15]',
    textAccentClass: 'text-[#965414] dark:text-[#F0B469]',
    progressFillClass: 'bg-[#B4691E] dark:bg-[#E6A84E]',
    focusBgClass: 'bg-[#FBF6EC] dark:bg-[#110E0B]',
    hintBgClass: 'bg-[#FBF3E4] dark:bg-[#261D13]',
    hintBorderClass: 'border-[#E7D4AF] dark:border-[#493823]',
    hintTextClass: 'text-[#6D3B0C] dark:text-[#F7D7A8]',
    defaultBackdropSrc: UNIFIED_WORLD_SCENES.doinuAmphitheaterStage,
  },
  bira: {
    guardianId: 'bira',
    worldLabel: 'El río de las palabras',
    accentHex: '#0F7E86',
    accentHoverHex: '#0B666D',
    accentDeepHex: '#095257',
    surfaceBgClass: 'bg-[#F2F9F8] dark:bg-[#0E191A]',
    cardBgClass: 'bg-[#FFFDF9] dark:bg-[#142224]',
    borderClass: 'border-[#CFE7E6] dark:border-[#264244]',
    softSurfaceClass: 'bg-[#E9F5F4] dark:bg-[#1A2D2F]',
    textAccentClass: 'text-[#0B666D] dark:text-[#7DD3CF]',
    progressFillClass: 'bg-[#0F7E86] dark:bg-[#2EB8C0]',
    focusBgClass: 'bg-[#F2F9F8] dark:bg-[#0B1415]',
    hintBgClass: 'bg-[#EBF6F5] dark:bg-[#16292B]',
    hintBorderClass: 'border-[#C1E2E0] dark:border-[#2B4E50]',
    hintTextClass: 'text-[#0A4F54] dark:text-[#C5F0EE]',
    defaultBackdropSrc: UNIFIED_WORLD_SCENES.biraCoastStage,
  },
};

export function getGuardianGameTheme(guardianId: GuardianId): GuardianGameTheme {
  return GUARDIAN_GAME_THEMES[guardianId];
}

export interface KuRegionDefinition {
  id: 'exploradores' | 'constructores' | 'estrategas';
  regionName: string;
  stageLabel: string;
  ageOrientation: string;
  tagline: string;
  mapImage: string;
  guardianGreeting: string;
  architecturalMotifs: string[];
}

export const KU_REGIONS: KuRegionDefinition[] = [
  {
    id: 'exploradores',
    regionName: 'El valle de los números',
    stageLabel: 'Exploradores',
    ageOrientation: 'Orientación: 8–10 años',
    tagline: 'Puentes minerales, jardín de cristales, comercio de monedas, molino y senderos numéricos.',
    mapImage: UNIFIED_WORLD_SCENES.kuValleyMap,
    guardianGreeting:
      'Bienvenido al valle de los números. Elige un puente, taller o comercio para practicar cálculo, tablas y medidas.',
    architecturalMotifs: ['Puente de piedra caliza', 'Cristales de cuarzo', 'Comercio de madera y cobre', 'Molino mineral'],
  },
  {
    id: 'constructores',
    regionName: 'La ciudadela geométrica',
    stageLabel: 'Constructores',
    ageOrientation: 'Orientación: 11–13 años',
    tagline: 'Arquitectura modular, talleres de ecuaciones, canteras de primos, circuitos y bóvedas geométricas.',
    mapImage: UNIFIED_WORLD_SCENES.kuCitadelMap,
    guardianGreeting:
      'Estás en la ciudadela geométrica. Explora sus talleres de fracciones, enteros, balanzas y proporcionalidad.',
    architecturalMotifs: ['Ciudadela de engranajes', 'Terraza de balanzas', 'Cantera de primos', 'Conducto de precisión'],
  },
  {
    id: 'estrategas',
    regionName: 'Los dominios de la lógica',
    stageLabel: 'Estrategas',
    ageOrientation: 'Orientación: 14–16 años',
    tagline: 'Observatorios de latón, laberintos concéntricos, torres ópticas y forja algebraica avanzada.',
    mapImage: UNIFIED_WORLD_SCENES.kuLogicDomainsMap,
    guardianGreeting:
      'Has llegado a los dominios de la lógica. Cada enclave abre un simulador de funciones, geometría, lógica y azar.',
    architecturalMotifs: ['Observatorio doble de latón', 'Laberinto concéntrico', 'Torre de prismas', 'Forja de cuarzo'],
  },
];

export interface DoinuRegionDefinition {
  id: 'rhythm' | 'ear' | 'theory' | 'instruments';
  nameEs: string;
  nameEu: string;
  nameEn: string;
  summaryEs: string;
  summaryEu: string;
  summaryEn: string;
  backdropSrc: string;
}

export const DOINU_REGIONS: DoinuRegionDefinition[] = [
  {
    id: 'rhythm',
    nameEs: 'El anfiteatro del ritmo',
    nameEu: 'Erritmoaren anfiteatroa',
    nameEn: 'The Rhythm Amphitheater',
    summaryEs: 'Compases, pulso, dictado rítmico y laboratorio de percusión sobre gradas de arenisca.',
    summaryEu: 'Konpasak, pultsua, erritmo-diktaketa eta perkusio laborategia hareharrizko harmailetan.',
    summaryEn: 'Measures, pulse control, rhythmic dictation, and percussion studio in the sandstone amphitheater.',
    backdropSrc: UNIFIED_WORLD_SCENES.doinuAmphitheaterStage,
  },
  {
    id: 'ear',
    nameEs: 'La caverna del oído',
    nameEu: 'Entzumenaren kobazuloa',
    nameEn: 'The Echo Cavern',
    summaryEs: 'Intervalos, reconocimiento tímbrico, memoria sonora y detective de melodías.',
    summaryEu: 'Tarteak, tinbre-ezagutza, soinu-memoria eta melodia-detektibea.',
    summaryEn: 'Intervals, instrument timbre recognition, ear training, and melodic ear challenges.',
    backdropSrc: UNIFIED_WORLD_SCENES.doinuValleyMap,
  },
  {
    id: 'theory',
    nameEs: 'La torre de las melodías',
    nameEu: 'Melodien dorrea',
    nameEn: 'The Melodic Tower',
    summaryEs: 'Lectura en pentagrama, claves, escalas, acordes y construcción armónica.',
    summaryEu: 'Pentagrama-irakurketa, klabeak, eskalak, akordeak eta harmonia-eraikuntza.',
    summaryEn: 'Staff reading, clefs, scales, triads, and harmonic construction games.',
    backdropSrc: UNIFIED_WORLD_SCENES.doinuValleyMap,
  },
  {
    id: 'instruments',
    nameEs: 'El taller de los instrumentos',
    nameEu: 'Instrumentuen tailerra',
    nameEn: 'The Luthier Workshop',
    summaryEs: 'Piano interactivo, orquesta virtual y práctica con muestras reales de instrumentos.',
    summaryEu: 'Piano interaktiboa, orkestra birtuala eta benetako instrumentuen laginekin praktika.',
    summaryEn: 'Interactive piano, virtual orchestra, and real sampled instrument studios.',
    backdropSrc: UNIFIED_WORLD_SCENES.doinuAmphitheaterStage,
  },
];

export type AdaptationStatus = 'unified-2.5d' | 'adapted-shell';

export interface ActivityAdaptationRecord {
  id: string;
  guardian: GuardianId;
  regionName: string;
  title: string;
  sceneSrc: string;
  status: AdaptationStatus;
}

/**
 * Exhaustive Phase 1 → Phase 10 audit ledger tracking all games and interactive studios
 * across Ku (18 math games), Bira (12 euskara chapter modes), and Doinu (12 games + 4 studios).
 */
export const GAME_ADAPTATION_REGISTRY: ActivityAdaptationRecord[] = [
  // Ku — El valle de los números (6)
  { id: 'puente-tablas', guardian: 'ku', regionName: 'El valle de los números', title: 'El Puente de las Tablas', sceneSrc: UNIFIED_WORLD_SCENES.kuBridgeStage, status: 'unified-2.5d' },
  { id: 'taller-simetrias', guardian: 'ku', regionName: 'El valle de los números', title: 'El Taller de Simetrías', sceneSrc: UNIFIED_WORLD_SCENES.kuValleyMap, status: 'adapted-shell' },
  { id: 'laberinto-tesoro', guardian: 'ku', regionName: 'El valle de los números', title: 'El Laberinto del Tesoro', sceneSrc: UNIFIED_WORLD_SCENES.kuValleyMap, status: 'adapted-shell' },
  { id: 'mercado-inventos', guardian: 'ku', regionName: 'El valle de los números', title: 'El Mercado de los Inventos', sceneSrc: UNIFIED_WORLD_SCENES.kuMarketStage, status: 'unified-2.5d' },
  { id: 'fabrica-pociones', guardian: 'ku', regionName: 'El valle de los números', title: 'La Fábrica de Pociones', sceneSrc: UNIFIED_WORLD_SCENES.kuValleyMap, status: 'adapted-shell' },
  { id: 'faro-isla', guardian: 'ku', regionName: 'El valle de los números', title: 'El Guardián del Faro', sceneSrc: UNIFIED_WORLD_SCENES.kuValleyMap, status: 'adapted-shell' },

  // Ku — La ciudadela geométrica (6)
  { id: 'ascensor-enteros', guardian: 'ku', regionName: 'La ciudadela geométrica', title: 'El Ascensor de los Enteros', sceneSrc: UNIFIED_WORLD_SCENES.kuCitadelMap, status: 'adapted-shell' },
  { id: 'balanza-algebra', guardian: 'ku', regionName: 'La ciudadela geométrica', title: 'La Balanza de las Ecuaciones', sceneSrc: UNIFIED_WORLD_SCENES.kuCitadelMap, status: 'adapted-shell' },
  { id: 'boveda-primos', guardian: 'ku', regionName: 'La ciudadela geométrica', title: 'La Bóveda de los Primos', sceneSrc: UNIFIED_WORLD_SCENES.kuCitadelMap, status: 'adapted-shell' },
  { id: 'circuito-pemdas', guardian: 'ku', regionName: 'La ciudadela geométrica', title: 'El Circuito PEMDAS', sceneSrc: UNIFIED_WORLD_SCENES.kuCitadelMap, status: 'adapted-shell' },
  { id: 'radar-cartesiano', guardian: 'ku', regionName: 'La ciudadela geométrica', title: 'Radar Cartesiano', sceneSrc: UNIFIED_WORLD_SCENES.kuCitadelMap, status: 'adapted-shell' },
  { id: 'observatorio-proporcion', guardian: 'ku', regionName: 'La ciudadela geométrica', title: 'El Observatorio de Proporciones', sceneSrc: UNIFIED_WORLD_SCENES.kuCitadelMap, status: 'adapted-shell' },

  // Ku — Los dominios de la lógica (6)
  { id: 'canon-parabolico', guardian: 'ku', regionName: 'Los dominios de la lógica', title: 'El Cañón Parabólico', sceneSrc: UNIFIED_WORLD_SCENES.kuLogicDomainsMap, status: 'adapted-shell' },
  { id: 'laser-pitagoras', guardian: 'ku', regionName: 'Los dominios de la lógica', title: 'El Láser de Pitágoras', sceneSrc: UNIFIED_WORLD_SCENES.kuLogicDomainsMap, status: 'adapted-shell' },
  { id: 'esclusa-logica', guardian: 'ku', regionName: 'Los dominios de la lógica', title: 'La Esclusa Lógica', sceneSrc: UNIFIED_WORLD_SCENES.kuLogicDomainsMap, status: 'adapted-shell' },
  { id: 'forja-polinomios', guardian: 'ku', regionName: 'Los dominios de la lógica', title: 'La Forja de Identidades', sceneSrc: UNIFIED_WORLD_SCENES.kuLogicDomainsMap, status: 'adapted-shell' },
  { id: 'reactor-sistemas', guardian: 'ku', regionName: 'Los dominios de la lógica', title: 'El Reactor de Sistemas', sceneSrc: UNIFIED_WORLD_SCENES.kuLogicDomainsMap, status: 'adapted-shell' },
  { id: 'orbita-probabilidad', guardian: 'ku', regionName: 'Los dominios de la lógica', title: 'Órbita del Azar', sceneSrc: UNIFIED_WORLD_SCENES.kuLogicDomainsMap, status: 'adapted-shell' },

  // Bira — Euskara Gunea (5 core game engines covering all 12 world chapters)
  { id: 'euskara-bridge-coast', guardian: 'bira', regionName: 'Itsasaldeko Herria', title: 'Kaiako Zubia', sceneSrc: UNIFIED_WORLD_SCENES.biraCoastStage, status: 'unified-2.5d' },
  { id: 'euskara-bridge-river', guardian: 'bira', regionName: 'Harana eta Basoa', title: 'Errekako Aditz-Jauzia', sceneSrc: UNIFIED_WORLD_SCENES.biraForestMap, status: 'unified-2.5d' },
  { id: 'euskara-memory-pairs', guardian: 'bira', regionName: 'Itsasaldeko Herria', title: 'Azokako Bikoteak', sceneSrc: UNIFIED_WORLD_SCENES.biraCoastMap, status: 'adapted-shell' },
  { id: 'euskara-word-search', guardian: 'bira', regionName: 'Harana eta Basoa', title: 'Haritzeko Hitz-Zopa', sceneSrc: UNIFIED_WORLD_SCENES.biraForestMap, status: 'adapted-shell' },
  { id: 'euskara-tximista', guardian: 'bira', regionName: 'Hiriko Plaza eta Kultura', title: 'Tximista Arcade 60s', sceneSrc: UNIFIED_WORLD_SCENES.biraPlazaMap, status: 'adapted-shell' },
  { id: 'euskara-c1-mastery', guardian: 'bira', regionName: 'Gailur Akademikoa', title: 'Bertso, Lokailuak y Sinonimoak (B2–C1)', sceneSrc: UNIFIED_WORLD_SCENES.biraSummitMap, status: 'adapted-shell' },

  // Doinu — MusikaLab (4 acoustic areas wrapping all 12 games + 4 interactive studios)
  { id: 'doinu-rhythm-area', guardian: 'doinu', regionName: 'El anfiteatro del ritmo', title: 'Laboratorio de ritmos y juegos rítmicos', sceneSrc: UNIFIED_WORLD_SCENES.doinuAmphitheaterStage, status: 'unified-2.5d' },
  { id: 'doinu-ear-area', guardian: 'doinu', regionName: 'La caverna del oído', title: 'Entrenamiento auditivo e intervalos', sceneSrc: UNIFIED_WORLD_SCENES.doinuValleyMap, status: 'adapted-shell' },
  { id: 'doinu-theory-area', guardian: 'doinu', regionName: 'La torre de las melodías', title: 'Lectura, escalas y armonía', sceneSrc: UNIFIED_WORLD_SCENES.doinuValleyMap, status: 'adapted-shell' },
  { id: 'doinu-instruments-area', guardian: 'doinu', regionName: 'El taller de los instrumentos', title: 'Piano interactivo y Orkestra', sceneSrc: UNIFIED_WORLD_SCENES.doinuAmphitheaterStage, status: 'unified-2.5d' },
];

export function getAdaptationStats() {
  const total = GAME_ADAPTATION_REGISTRY.length;
  const unified25D = GAME_ADAPTATION_REGISTRY.filter((r) => r.status === 'unified-2.5d').length;
  const adaptedShell = GAME_ADAPTATION_REGISTRY.filter((r) => r.status === 'adapted-shell').length;
  const byGuardian = {
    ku: GAME_ADAPTATION_REGISTRY.filter((r) => r.guardian === 'ku').length,
    bira: GAME_ADAPTATION_REGISTRY.filter((r) => r.guardian === 'bira').length,
    doinu: GAME_ADAPTATION_REGISTRY.filter((r) => r.guardian === 'doinu').length,
  };
  return { total, unified25D, adaptedShell, byGuardian };
}
