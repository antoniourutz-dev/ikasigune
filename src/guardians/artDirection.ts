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
    regionName: 'Itsasaldeko Herria (Piloto Fase 2)',
    assetPath: '/src/assets/images/itsasaldeko_herria_bira_1796488250334.jpg',
    status: 'migrated-pilot',
    legacyStyleNotes: 'Sustituye al antiguo mapa de pergamino con contornos negros (euskara_world_coast).',
    targetDirection:
      'Estándar piloto de IkasiGune: diorama táctil en arcilla mate y piedra caliza con cintas de agua de Bira, faro vasco, puente, txalupak y plaza abierta.',
  },
  {
    id: 'euskara-forest',
    module: 'euskara',
    regionName: 'Harana eta Basoa (A2–B1)',
    assetPath: '/src/assets/images/euskara_world_forest_1796384506836.jpg',
    status: 'legacy-needs-redesign',
    legacyStyleNotes: 'Mapa ilustrado en tinta negra con marco de pergamino antiguo.',
    targetDirection: 'Valle fluvial esculpido en arcilla verde-turquesa con robledal, erreka en cintas y baserri mate.',
  },
  {
    id: 'euskara-plaza',
    module: 'euskara',
    regionName: 'Hiriko Plaza eta Kultura (B2)',
    assetPath: '/src/assets/images/euskara_world_plaza_1796384506863.jpg',
    status: 'legacy-needs-redesign',
    legacyStyleNotes: 'Mapa ilustrado con trazo cómic y perspectiva antigua.',
    targetDirection: 'Plaza vasca luminosa en piedra caliza con frontón estilizado, torre del reloj y escenario de bertsolaritza.',
  },
  {
    id: 'euskara-summit',
    module: 'euskara',
    regionName: 'Gailur Akademikoa (C1 · EGA)',
    assetPath: '/src/assets/images/euskara_world_summit_1796384508899.jpg',
    status: 'legacy-needs-redesign',
    legacyStyleNotes: 'Mapa ilustrado con estética de pergamino medieval.',
    targetDirection: 'Mirador sereno de piedra clara y manantial turquesa en altura para dominio C1/EGA.',
  },
  {
    id: 'euskara-hero-workshops',
    module: 'euskara',
    regionName: 'Portada y talleres de Euskara Gunea',
    assetPath: '/src/assets/images/hero_euskara_gunea_1796383013205.jpg',
    status: 'legacy-needs-redesign',
    legacyStyleNotes: 'Ilustración plana editorial anterior junto a talleres de morfología y lectura.',
    targetDirection: 'Alinear con el universo costero y fluvial esculpido de Bira.',
  },

  // ── CAMPUS (Mundo de Kimu) ─────────────────────────────────────────────────
  {
    id: 'campus-hero',
    module: 'campus',
    regionName: 'El bosque de Kimu (Campus principal)',
    assetPath: '/src/assets/images/hero_ikasigune_campus_1796369205460.jpg',
    status: 'legacy-needs-redesign',
    legacyStyleNotes: 'Ilustración panorámica anterior previa a la familia de guardianes.',
    targetDirection: 'Diorama de claro de bosque en arcilla verde salvia y piedra caliza con senderos hacia Ku, Doinu y Bira.',
  },

  // ── MATEMÁTICAS (Mundo de Ku) ──────────────────────────────────────────────
  {
    id: 'math-exploradores-map',
    module: 'matematicas',
    regionName: 'Mapa Exploradores + Puente + Faro + Mercado',
    assetPath: '/src/assets/images/adventure_island_map_1796206861091.jpg',
    status: 'legacy-needs-redesign',
    legacyStyleNotes: 'Escenarios pictóricos de aventura insular anteriores (sin estética mineral de Ku).',
    targetDirection: 'Rediseñar como laderas minerales y senderos de cuarzo con puentes geométricos de Ku.',
  },
  {
    id: 'math-constructores-map',
    module: 'matematicas',
    regionName: 'Ciudadela de Constructores + Ascensor + Circuito + Bóveda',
    assetPath: '/src/assets/images/constructor_citadel_map_1796208409887.jpg',
    status: 'legacy-needs-redesign',
    legacyStyleNotes: 'Estética steampunk/industrial previa desconectada de Ku.',
    targetDirection: 'Ciudadela escalonada de piedra pizarra violeta, mecanismos de latón mate y geometría limpia.',
  },
  {
    id: 'math-estrategas-map',
    module: 'matematicas',
    regionName: 'Mapa Estrategas + Cañón + Láser + Lógica + Forja',
    assetPath: '/src/assets/images/estrategas_orbital_map_1796333281840.jpg',
    status: 'legacy-needs-redesign',
    legacyStyleNotes: 'Estética sci-fi espacial oscura heredada de la primera versión.',
    targetDirection: 'Observatorio astronómico-mineral de alta montaña en el universo de Ku.',
  },
  {
    id: 'math-hero-tracks',
    module: 'matematicas',
    regionName: 'Portada Ábaco y tarjetas de rutas',
    assetPath: '/src/assets/images/hero_math_atelier_1796163091962.jpg',
    status: 'legacy-needs-redesign',
    legacyStyleNotes: 'Ilustración anterior de taller + mascotas heredadas (Bibi, Kibo, Tico, Vega) en desuso.',
    targetDirection: 'Reemplazar por paisajes minerales facetados de Ku y retirar recursos heredados no usados.',
  },

  // ── MÚSICA (Mundo de Doinu) ────────────────────────────────────────────────
  {
    id: 'musika-hero-cards',
    module: 'musica',
    regionName: 'El valle de los sonidos (Portada y 4 tarjetas de área)',
    assetPath: '/src/assets/images/hero_musikalab_studio_1796325790196.jpg',
    status: 'legacy-needs-redesign',
    legacyStyleNotes: 'Tarjetas de teoría, ritmo, oído e instrumentos con estética fotográfica/editorial previa.',
    targetDirection: 'Escenarios acústicos esculpidos en madera satinada, cobre mate y piedra ocre de Doinu.',
  },

  // ── GUARDIANES OFICIALES ───────────────────────────────────────────────────
  {
    id: 'guardians-official-set',
    module: 'campus',
    regionName: 'Familia oficial de guardianes (Kimu, Ku, Doinu, Bira)',
    assetPath: '/src/assets/guardians/bira.webp',
    status: 'guardian-native',
    legacyStyleNotes: 'Referencia oficial base de toda la Fase 2.',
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
