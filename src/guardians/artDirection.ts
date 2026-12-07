import type { GuardianId } from './guardianCatalog';
import type { WorldId } from './worldThemes';

/**
 * IkasiGune Phase-2 Unified Art Direction & Graphic Asset Inventory
 *
 * Defines the shared sculpted matte-organic artistic language derived from the
 * official designs of Kimu, Ku, Doinu, and Bira, and tracks the complete visual
 * inventory across Campus, Matemáticas, Música, and Euskara.
 */

export type AssetMigrationStatus =
  | 'guardian-native'
  | 'migrated-pilot'
  | 'legacy-needs-redesign';

export interface WorldArtSpec {
  worldId: Exclude<WorldId, 'ciencias'>;
  guardianId: GuardianId;
  titleEs: string;
  titleEu: string;
  silhouetteLanguage: string;
  materials: string[];
  lighting: string;
  paletteHex: {
    primary: string;
    secondary: string;
    mineralCream: string;
    ink: string;
    warmAccent: string;
  };
  perspective: string;
  ambientMotifs: string[];
}

export interface GraphicAssetInventoryItem {
  id: string;
  module: 'campus' | 'matematicas' | 'musica' | 'euskara';
  regionName: string;
  assetPath: string;
  status: AssetMigrationStatus;
  legacyStyleNotes: string;
  targetDirection: string;
}

export const GLOBAL_ART_CONSTITUTION = {
  targetAgeRange: '8–13 años',
  stylePillar:
    'Diorama arquitectónico táctil en arcilla mate suave, piedra caliza pulida y madera tallada; sin contornos de tinta negra ni marcos de pergamino.',
  perspective:
    'Perspectiva elevada tres cuartos / isométrica suave con horizonte sereno y profundidad atmosférica en capas.',
  lighting:
    'Luz natural difusa desde la parte superior izquierda, oclusión ambiental aterciopelada y rebotes cálidos controlados.',
  markerDiscipline:
    'Marcadores numerados de cerámica mate con base de anclaje discreta situados exclusivamente en explanadas abiertas, sin ocultar hitos arquitectónicos ni culturales.',
  motionBudget:
    'Microanimaciones naturales en compositor (opacity/transform) que respetan prefers-reduced-motion: brillo cálido de faro, reflejos de agua y pulso suave de estación activa.',
} as const;

export const WORLD_ART_SPECS: Record<Exclude<WorldId, 'ciencias'>, WorldArtSpec> = {
  campus: {
    worldId: 'campus',
    guardianId: 'kimu',
    titleEs: 'El bosque de Kimu',
    titleEu: 'Kimuren basoa',
    silhouetteLanguage:
      'Formas botánicas redondeadas, brotes curvos, claros de bosque y senderos orgánicos en terrazas.',
    materials: [
      'Arcilla mate verde salvia y musgo',
      'Piedra caliza cálida tallada',
      'Madera natural cepillada',
    ],
    lighting: 'Claridad matinal filtrada entre copas de árboles con sombras blandas.',
    paletteHex: {
      primary: '#4B6E2A',
      secondary: '#8CB45B',
      mineralCream: '#F3EBD8',
      ink: '#2C2A29',
      warmAccent: '#C99B53',
    },
    perspective: 'Claro elevado que conecta senderos visibles hacia los tres mundos.',
    ambientMotifs: ['Hojas mecidas', 'Senderos de piedra clara', 'Luz tamizada'],
  },
  matematicas: {
    worldId: 'matematicas',
    guardianId: 'ku',
    titleEs: 'Las montañas de Ku',
    titleEu: 'Kuren mendiak',
    silhouetteLanguage:
      'Aristas minerales facetadas, terrazas geométricas, cristales biselados y mecanismos precisos.',
    materials: [
      'Pizarra mineral mate violeta-lavanda',
      'Cuarzo esmerilado semitranslúcido',
      'Latón cepillado en mecanismos',
    ],
    lighting: 'Luz alpina limpia y direccional que define cada faceta mineral sin estridencias.',
    paletteHex: {
      primary: '#58527A',
      secondary: '#8F93B5',
      mineralCream: '#EAE8F2',
      ink: '#2A2838',
      warmAccent: '#D6A456',
    },
    perspective: 'Cordillera escalonada con miradores de cálculo, puentes geométricos y observatorios.',
    ambientMotifs: ['Reflejos cristalinos sutiles', 'Planos escalonados', 'Engranajes serenos'],
  },
  musica: {
    worldId: 'musica',
    guardianId: 'doinu',
    titleEs: 'El valle de los sonidos',
    titleEu: 'Soinuen harana',
    silhouetteLanguage:
      'Curvas acústicas en cinta, anfiteatros suaves, arcos resonantes y ondas concéntricas.',
    materials: [
      'Madera de abeto y nogal satinado',
      'Cobre cálido mate y cerámica ocre',
      'Piedra arenisca crema acústica',
    ],
    lighting: 'Luz dorada de tarde serena que resalta la calidez de la madera y el cobre.',
    paletteHex: {
      primary: '#B4691E',
      secondary: '#E6A84E',
      mineralCream: '#F6ECD8',
      ink: '#2E251D',
      warmAccent: '#D4833B',
    },
    perspective: 'Anfiteatro natural en terraza con pabellones de instrumentos y escenario abierto.',
    ambientMotifs: ['Ondas concéntricas tenues', 'Resonancia luminosa cálida', 'Curvas orgánicas'],
  },
  euskara: {
    worldId: 'euskara',
    guardianId: 'bira',
    titleEs: 'El río de las palabras',
    titleEu: 'Hitzen ibaia',
    silhouetteLanguage:
      'Cintas fluidas de agua en espiral, puentes de piedra y madera, arquitectura vasca estilizada.',
    materials: [
      'Cerámica y piedra caliza marfil mate',
      'Cintas esculpidas de agua turquesa y espuma marina',
      'Tejas de terracota suave y vigas de roble vasco',
    ],
    lighting: 'Luz atlántica matinal limpia con bruma suave en las colinas verdes vascas.',
    paletteHex: {
      primary: '#0F7E86',
      secondary: '#7CCFD1',
      mineralCream: '#F4EFE1',
      ink: '#2C2A29',
      warmAccent: '#C66E4E',
    },
    perspective: 'Vista tres cuartos sobre bahía, puente, caseríos costeros y plaza portuaria abierta.',
    ambientMotifs: ['Corrientes de agua en cintas', 'Destello cálido del faro', 'Brisa costera'],
  },
};

export const GRAPHIC_ASSET_INVENTORY: GraphicAssetInventoryItem[] = [
  // ── EUSKARA (Mundo de Bira) ────────────────────────────────────────────────
  {
    id: 'euskara-coast-pilot',
    module: 'euskara',
    regionName: 'Itsasaldeko Herria (A1–A2)',
    assetPath: '/src/assets/images/itsasaldeko_herria_bira_1796488250334.webp',
    status: 'migrated-pilot',
    legacyStyleNotes: 'Sustituye al antiguo mapa de pergamino con contornos negros.',
    targetDirection:
      'Diorama 3D en arcilla mate y piedra caliza con cintas de agua de Bira, faro vasco, puente, txalupak y plaza abierta.',
  },
  {
    id: 'euskara-forest',
    module: 'euskara',
    regionName: 'Harana eta Basoa (A2–B1)',
    assetPath: '/src/assets/images/euskara_basoa_bira_1796489917398.webp',
    status: 'migrated-pilot',
    legacyStyleNotes: 'Sustituye al antiguo mapa ilustrado en tinta negra.',
    targetDirection: 'Valle fluvial esculpido en arcilla verde-turquesa con robledal, erreka en cintas y baserri mate.',
  },
  {
    id: 'euskara-plaza',
    module: 'euskara',
    regionName: 'Hiriko Plaza eta Kultura (B2)',
    assetPath: '/src/assets/images/euskara_plaza_bira_1796489919697.webp',
    status: 'migrated-pilot',
    legacyStyleNotes: 'Sustituye al antiguo mapa con trazo cómic.',
    targetDirection: 'Plaza vasca luminosa en piedra caliza con frontón estilizado, torre del reloj y escenario de bertsolaritza.',
  },
  {
    id: 'euskara-summit',
    module: 'euskara',
    regionName: 'Gailur Akademikoa (C1 · EGA)',
    assetPath: '/src/assets/images/euskara_gailurra_bira_1796489922489.webp',
    status: 'migrated-pilot',
    legacyStyleNotes: 'Sustituye al antiguo mapa de pergamino medieval.',
    targetDirection: 'Mirador sereno de piedra clara y manantial turquesa en altura para dominio C1/EGA.',
  },

  // ── CAMPUS (Mundo de Kimu) ─────────────────────────────────────────────────
  {
    id: 'campus-hero',
    module: 'campus',
    regionName: 'El bosque del conocimiento (Campus principal)',
    assetPath: '/src/assets/images/campus_bosque_kimu_1796489924616.webp',
    status: 'migrated-pilot',
    legacyStyleNotes: 'Sustituye a la ilustración panorámica anterior previa a los guardianes.',
    targetDirection: 'Diorama 3D de claro de bosque en arcilla verde salvia y piedra caliza con miradores hacia Ku, Doinu y Bira.',
  },

  // ── MATEMÁTICAS (Mundo de Ku — 3 regiones + escenarios 2.5D interiores) ────
  {
    id: 'math-valley-ku',
    module: 'matematicas',
    regionName: 'El valle de los números (Exploradores · 8–10 años)',
    assetPath: '/src/assets/images/ku_valle_numeros_map_1796492083757.webp',
    status: 'migrated-pilot',
    legacyStyleNotes: 'Sustituye al antiguo mapa isleño por un valle mineral luminoso.',
    targetDirection: 'Valle soleado en arcilla mate y piedra caliza con puente, cristales de cuarzo, comercio y molino.',
  },
  {
    id: 'math-mountains-ku',
    module: 'matematicas',
    regionName: 'La ciudadela geométrica (Constructores · 11–13 años)',
    assetPath: '/src/assets/images/matematicas_montanas_ku_1796489926891.webp',
    status: 'migrated-pilot',
    legacyStyleNotes: 'Unifica las antiguas pantallas de ciudadela steampunk en el universo mineral de Ku.',
    targetDirection: 'Cordillera mineral facetada de pizarra violeta, cuarzo esmerilado, puente geométrico y ciudadela.',
  },
  {
    id: 'math-logic-domains-ku',
    module: 'matematicas',
    regionName: 'Los dominios de la lógica (Estrategas · 14–16 años)',
    assetPath: '/src/assets/images/ku_dominios_logica_map_1796492086611.webp',
    status: 'migrated-pilot',
    legacyStyleNotes: 'Sustituye a la antigua estación espacial por observatorios de latón y laberintos de pizarra.',
    targetDirection: 'Acropolis de pizarra violeta, laberinto concéntrico, torre óptica y observatorios gemelos de latón.',
  },
  {
    id: 'math-bridge-stage-25d',
    module: 'matematicas',
    regionName: 'El Puente de las Tablas (Escenario interior 2.5D)',
    assetPath: '/src/assets/images/ku_puente_mineral_scene_1796492087879.webp',
    status: 'migrated-pilot',
    legacyStyleNotes: 'Sustituye el fondo de puente de madera caricaturesco.',
    targetDirection: 'Desfiladero mineral 2.5D con pilares tallados y luz alpina.',
  },
  {
    id: 'math-market-stage-25d',
    module: 'matematicas',
    regionName: 'El Mercado de los Inventos (Escenario interior 2.5D)',
    assetPath: '/src/assets/images/ku_mercado_mineral_scene_1796492089605.webp',
    status: 'migrated-pilot',
    legacyStyleNotes: 'Sustituye la tienda oscura anterior por un comercio luminoso artesanal.',
    targetDirection: 'Comercio soleado de nogal, piedra caliza, cerámica y cobre.',
  },

  // ── MÚSICA (Mundo de Doinu) ────────────────────────────────────────────────
  {
    id: 'musika-valley-doinu',
    module: 'musica',
    regionName: 'El valle de la resonancia (Anfiteatro · Caverna · Taller · Torre)',
    assetPath: '/src/assets/images/musica_valle_doinu_1796489926876.webp',
    status: 'migrated-pilot',
    legacyStyleNotes: 'Sustituye a la portada anterior desconectada del universo táctil de Doinu.',
    targetDirection: 'Valle acústico esculpido en arenisca ocre, madera de nogal satinada y cobre mate con 4 hitos interactivos.',
  },
  {
    id: 'musika-amphitheater-stage-25d',
    module: 'musica',
    regionName: 'El anfiteatro del ritmo (Escenario interior 2.5D)',
    assetPath: '/src/assets/images/doinu_anfiteatro_escena_1796492090780.webp',
    status: 'migrated-pilot',
    legacyStyleNotes: 'Dota a los videojuegos musicales de un escenario acústico coherente.',
    targetDirection: 'Anfiteatro acústico 2.5D en arenisca crema, arcos de nogal y resonadores de cobre.',
  },
  {
    id: 'euskara-coast-stage-25d',
    module: 'euskara',
    regionName: 'Kaiako Zubia (Escenario costero interior 2.5D)',
    assetPath: '/src/assets/images/bira_puente_costa_scene_1796492090408.webp',
    status: 'migrated-pilot',
    legacyStyleNotes: 'Sustituye el puente vectorial plano de Kaiako Zubia.',
    targetDirection: 'Estuario costero vasco 2.5D en arcilla mate con faro, puente de piedra y cintas turquesa de Bira.',
  },

  // ── GUARDIANES OFICIALES ───────────────────────────────────────────────────
  {
    id: 'guardians-official-set',
    module: 'campus',
    regionName: 'Familia oficial de guardianes (Kimu, Ku, Doinu, Bira)',
    assetPath: '/src/assets/guardians/bira.webp',
    status: 'guardian-native',
    legacyStyleNotes: 'Referencia oficial base de toda la plataforma.',
    targetDirection: 'Mantener fieles siluetas, proporciones, materiales mate y expresividad.',
  },
];

export function getInventoryStats() {
  const total = GRAPHIC_ASSET_INVENTORY.length;
  const migratedPilot = GRAPHIC_ASSET_INVENTORY.filter((i) => i.status === 'migrated-pilot').length;
  const guardianNative = GRAPHIC_ASSET_INVENTORY.filter((i) => i.status === 'guardian-native').length;
  const legacyPending = GRAPHIC_ASSET_INVENTORY.filter((i) => i.status === 'legacy-needs-redesign').length;
  return { total, migratedPilot, guardianNative, legacyPending };
}
