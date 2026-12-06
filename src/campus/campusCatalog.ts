/**
 * IkasiGune Unified Campus Activity Catalog & Search Engine
 *
 * Powers the universal Ctrl/Cmd+K Campus Explorer so learners, families,
 * and teachers can jump directly to any math lab, 2D adventure, music studio,
 * Basque world, C1 challenge, or daily mission in a single step.
 */

import type { CampusLanguage } from './i18n';
import type { ActiveSubjectId } from './studentAggregator';
import { routeToHref } from './subjectRegistry';

export type CatalogKind = 'daily' | 'lab' | 'game' | 'world' | 'course';

export interface CampusCatalogItem {
  id: string;
  subjectId: ActiveSubjectId;
  kind: CatalogKind;
  levelTag: string;
  href: string;
  title: Record<CampusLanguage, string>;
  subtitle: Record<CampusLanguage, string>;
  keywords: string[];
}

export const CAMPUS_CATALOG: CampusCatalogItem[] = [
  // ── DAILY MISSIONS ────────────────────────────────────────────────────────
  {
    id: 'daily-math',
    subjectId: 'matematicas',
    kind: 'daily',
    levelTag: '3 min',
    href: routeToHref('matematicas', { daily: '1' }),
    title: {
      es: 'Reto del Día · Matemáticas con Ku',
      eu: 'Gaurko Erronka · Matematika Kurekin',
      en: 'Daily Math Spark with Ku',
    },
    subtitle: {
      es: '3 retos adaptativos para mantener tu racha diaria en Ábaco Vivo',
      eu: '3 erronka moldakor zure eguneroko bolada bizirik mantentzeko',
      en: '3 adaptive math challenges to keep your daily streak alive',
    },
    keywords: ['reto', 'diario', 'daily', 'kibo', 'racha', 'chispa', 'matematicas'],
  },
  {
    id: 'daily-music',
    subjectId: 'musica',
    kind: 'daily',
    levelTag: '+75 XP',
    href: routeToHref('musica', { daily: '1' }),
    title: {
      es: 'Reto Musical Diario · MusikaLab',
      eu: 'Eguneroko Musika Erronka · MusikaLab',
      en: 'Daily Music Challenge · MusikaLab',
    },
    subtitle: {
      es: 'Lanza directamente la misión musical de hoy con bonificación XP',
      eu: 'Abiarazi zuzenean gaurko musika-misioa XP bonusarekin',
      en: 'Jump straight into today’s musical mission with bonus XP',
    },
    keywords: ['reto', 'diario', 'daily', 'musica', 'oido', 'ritmo', 'partitura'],
  },
  {
    id: 'daily-euskara',
    subjectId: 'euskara',
    kind: 'daily',
    levelTag: '+55 XP',
    href: routeToHref('euskara', { daily: '1' }),
    title: {
      es: 'Eguneko Erronka · Viaje Diario en Euskera',
      eu: 'Eguneko Erronka · Euskara Gunea',
      en: 'Daily Basque Journey · Euskara Gunea',
    },
    subtitle: {
      es: '4 retos cortos de vocabulario, declinación, verbo y frase',
      eu: '4 erronka labur: hiztegia, deklinabidea, aditza eta esaldia',
      en: '4 quick challenges covering vocabulary, cases, verbs, and sentences',
    },
    keywords: ['eguneko', 'erronka', 'reto', 'diario', 'euskara', 'euskera', 'basque'],
  },

  // ── MATEMÁTICAS · ÁBACO VIVO ──────────────────────────────────────────────
  {
    id: 'math-lab-fracciones',
    subjectId: 'matematicas',
    kind: 'lab',
    levelTag: 'Lab visual',
    href: routeToHref('matematicas', { view: 'laboratorios', lab: 'fracciones-areas' }),
    title: {
      es: 'Laboratorio de Fracciones y Áreas',
      eu: 'Zatikien eta Azaleren Laborategia',
      en: 'Fraction Area Lab',
    },
    subtitle: {
      es: 'Visualiza equivalencias, porciones y operaciones con fracciones',
      eu: 'Ikusi baliokidetasunak eta zatikien eragiketak modu bisualean',
      en: 'Explore equivalent fractions and visual area models',
    },
    keywords: ['fracciones', 'zatikia', 'fractions', 'porcentajes', 'areas', 'laboratorio'],
  },
  {
    id: 'math-lab-algebra',
    subjectId: 'matematicas',
    kind: 'lab',
    levelTag: 'Lab visual',
    href: routeToHref('matematicas', { view: 'laboratorios', lab: 'balanza-algebra' }),
    title: {
      es: 'Balanza de Álgebra y Ecuaciones',
      eu: 'Aljebrako eta Ekuazioen Balantza',
      en: 'Algebra Balance Scale Lab',
    },
    subtitle: {
      es: 'Despeja incógnitas equilibrando pesas en ambos platos',
      eu: 'Askatu ezezagunak balantzako bi platerak orekatuz',
      en: 'Solve equations visually by keeping both scale pans balanced',
    },
    keywords: ['algebra', 'ecuaciones', 'balanza', 'x', 'incognita', 'equilibrio'],
  },
  {
    id: 'math-lab-tablas',
    subjectId: 'matematicas',
    kind: 'lab',
    levelTag: '8–10 años',
    href: routeToHref('matematicas', { view: 'laboratorios', lab: 'tablas-multiplicar' }),
    title: {
      es: 'Tablas de Multiplicar Interactivas',
      eu: 'Biderketa-taulen Laborategia',
      en: 'Interactive Multiplication Tables Lab',
    },
    subtitle: {
      es: 'Descubre patrones geométricos y domina todas las tablas',
      eu: 'Ezagutu patroi geometrikoak eta menderatu biderketak',
      en: 'Discover grid patterns and master multiplication tables',
    },
    keywords: ['tablas', 'multiplicar', 'biderketa', 'multiplication', 'numeros'],
  },
  {
    id: 'math-lab-funciones',
    subjectId: 'matematicas',
    kind: 'lab',
    levelTag: '13–16 años',
    href: routeToHref('matematicas', { view: 'laboratorios', lab: 'graficador-funciones' }),
    title: {
      es: 'Graficador de Funciones y Parábolas',
      eu: 'Funtzioen eta Parabolen Grafikatzailea',
      en: 'Function & Parabola Graph Lab',
    },
    subtitle: {
      es: 'Explora rectas, pendientes y funciones cuadráticas en vivo',
      eu: 'Aztertu zuzenak, maldak eta funtzio koadratikoak zuzenean',
      en: 'Inspect linear slopes and quadratic parabolas live',
    },
    keywords: ['funciones', 'graficas', 'parabola', 'pendiente', 'recta', 'coordenadas'],
  },
  {
    id: 'math-lab-pitagoras',
    subjectId: 'matematicas',
    kind: 'lab',
    levelTag: 'Geometría',
    href: routeToHref('matematicas', { view: 'laboratorios', lab: 'pitagoras-geoplano' }),
    title: {
      es: 'Laboratorio de Pitágoras y Triángulos',
      eu: 'Pitagoras eta Triangeluen Laborategia',
      en: 'Pythagoras Geometry Lab',
    },
    subtitle: {
      es: 'Comprueba a² + b² = c² manipulando catetos e hipotenusa',
      eu: 'Egiaztatu a² + b² = c² katetoak eta hipotenusa mugituz',
      en: 'Verify a² + b² = c² with interactive triangle squares',
    },
    keywords: ['pitagoras', 'geometria', 'triangulos', 'hipotenusa', 'catetos', 'teorema'],
  },
  {
    id: 'math-lab-solidos',
    subjectId: 'matematicas',
    kind: 'lab',
    levelTag: '3D',
    href: routeToHref('matematicas', { view: 'laboratorios', lab: 'cuerpos-3d-volumen' }),
    title: {
      es: 'Laboratorio de Sólidos 3D y Volúmenes',
      eu: '3D Solidoen eta Bolumenen Laborategia',
      en: '3D Solids & Volume Lab',
    },
    subtitle: {
      es: 'Rota prismas, cilindros, conos y esferas calculando su volumen',
      eu: 'Biratu prismak, zilindroak, konoak eta esferak bolumena kalkulatzeko',
      en: 'Rotate prisms, cylinders, cones, and spheres to inspect volume',
    },
    keywords: ['3d', 'solidos', 'volumen', 'geometria', 'esfera', 'prisma', 'cilindro'],
  },
  {
    id: 'math-adventures-hub',
    subjectId: 'matematicas',
    kind: 'world',
    levelTag: '18 juegos 2D',
    href: routeToHref('matematicas', { view: 'desafio' }),
    title: {
      es: 'Aventuras Matemáticas 2D (3 Regiones de Ku)',
      eu: '2D Abentura Matematikoak (Kuren 3 Eskualdeak)',
      en: '2D Math Adventures (Ku’s 3 Regions)',
    },
    subtitle: {
      es: 'El valle de los números, La ciudadela geométrica y Los dominios de la lógica',
      eu: 'Zenbakien harana, Zitadela geometrikoa eta Logikaren domeinuak',
      en: 'Valley of Numbers, Geometric Citadel, and Domains of Logic',
    },
    keywords: ['aventuras', 'juegos', '2d', 'ku', 'valle', 'ciudadela', 'logica'],
  },
  {
    id: 'math-map-m01-m18',
    subjectId: 'matematicas',
    kind: 'course',
    levelTag: 'M01–M18',
    href: routeToHref('matematicas', { view: 'mapa' }),
    title: {
      es: 'Mapa de Competencias M01–M18',
      eu: 'M01–M18 Gaitasunen Mapa',
      en: 'M01–M18 Competency Map',
    },
    subtitle: {
      es: 'Árbol visual de dominio matemático de 8 a 16 años',
      eu: '8tik 16 urtera bitarteko gaitasun matematikoen zuhaitza',
      en: 'Visual mastery map across ages 8 to 16',
    },
    keywords: ['mapa', 'competencias', 'm01', 'm18', 'ruta', 'curriculo'],
  },

  // ── MÚSICA · MUSIKALAB ────────────────────────────────────────────────────
  {
    id: 'music-instruments',
    subjectId: 'musica',
    kind: 'lab',
    levelTag: 'Audio real',
    href: routeToHref('musica', { section: 'instruments' }),
    title: {
      es: 'Instrumentos Virtuales (Piano, Xilófono, Percusión)',
      eu: 'Instrumentu Birtualak (Pianoa, Xilofonoa, Perkusioa)',
      en: 'Virtual Instruments Studio (Piano, Xylophone, Percussion)',
    },
    subtitle: {
      es: 'Toca con sonido real Soundfont/WebAudio desde teclado o pantalla',
      eu: 'Jo benetako Soundfont/WebAudio soinuarekin teklatu edo pantailatik',
      en: 'Play realistic Soundfont/WebAudio instruments on keyboard or touch',
    },
    keywords: ['piano', 'instrumentos', 'xilofono', 'percusion', 'tocar', 'teclado', 'audio'],
  },
  {
    id: 'music-lab-sequencer',
    subjectId: 'musica',
    kind: 'lab',
    levelTag: 'Estudio',
    href: routeToHref('musica', { section: 'lab' }),
    title: {
      es: 'Laboratorio Musical y Secuenciador',
      eu: 'Musika Laborategia eta Sekuentziadorea',
      en: 'Music Creation Lab & Sequencer',
    },
    subtitle: {
      es: 'Compón ritmos y melodías, ajusta BPM y guarda tus creaciones',
      eu: 'Konposatu erritmoak eta melodiak, doitu BPM eta gorde sorkuntzak',
      en: 'Compose beats and melodies, control BPM, and save your tracks',
    },
    keywords: ['secuenciador', 'componer', 'bpm', 'ritmo', 'laboratorio', 'melodia', 'beats'],
  },
  {
    id: 'music-games-theory',
    subjectId: 'musica',
    kind: 'game',
    levelTag: 'VexFlow',
    href: routeToHref('musica', { section: 'games', filter: 'theory' }),
    title: {
      es: 'Lectura de Partituras y Lenguaje Musical',
      eu: 'Partitura-irakurketa eta Musika-hizkuntza',
      en: 'Staff Reading & Music Theory Games',
    },
    subtitle: {
      es: 'Lee notas reales en clave de Sol/Fa, intervalos y acordes',
      eu: 'Irakurri benetako notak Sol/Fa klabean, tarteak eta akordeak',
      en: 'Read real treble/bass staff notes, intervals, and chords',
    },
    keywords: ['partituras', 'notas', 'solfeo', 'vexflow', 'acordes', 'intervalos', 'teoria'],
  },
  {
    id: 'music-games-rhythm',
    subjectId: 'musica',
    kind: 'game',
    levelTag: 'Pulso',
    href: routeToHref('musica', { section: 'games', filter: 'rhythm' }),
    title: {
      es: 'Juegos de Ritmo y Compás',
      eu: 'Erritmo eta Konpas Jolasak',
      en: 'Rhythm & Meter Training Games',
    },
    subtitle: {
      es: 'Entrena figuras musicales, pulso estable y dictados rítmicos',
      eu: 'Entrenatu figura musikalak, pultsua eta diktaketa erritmikoak',
      en: 'Practice note values, steady pulse, and rhythmic dictation',
    },
    keywords: ['ritmo', 'compas', 'pulso', 'metronomo', 'figuras', 'rhythm'],
  },
  {
    id: 'music-games-ear',
    subjectId: 'musica',
    kind: 'game',
    levelTag: 'Oído',
    href: routeToHref('musica', { section: 'games', filter: 'ear' }),
    title: {
      es: 'Entrenamiento Auditivo Musical',
      eu: 'Entzumen Musikalaren Entrenamendua',
      en: 'Musical Ear Training',
    },
    subtitle: {
      es: 'Reconoce melodías, intervalos, escalas e instrumentos de oído',
      eu: 'Identifikatu melodiak, tarteak, eskalak eta instrumentuak belarriz',
      en: 'Identify melodies, intervals, scales, and timbres by ear',
    },
    keywords: ['oido', 'ear', 'auditivo', 'entzumena', 'escalas', 'melodia', 'timbre'],
  },
  {
    id: 'music-courses',
    subjectId: 'musica',
    kind: 'course',
    levelTag: 'Rutas',
    href: routeToHref('musica', { section: 'courses' }),
    title: {
      es: 'Cursos Guiados de Música',
      eu: 'Musika Ikastaro Gidatuak',
      en: 'Guided Music Courses',
    },
    subtitle: {
      es: 'Lecciones progresivas paso a paso desde iniciación a armonía',
      eu: 'Urratsez urratseko ikasgaiak hasieratik armoniaraino',
      en: 'Step-by-step lessons from basics to harmony',
    },
    keywords: ['cursos', 'lecciones', 'armonia', 'ikastaroak', 'courses', 'musica'],
  },
  {
    id: 'music-library',
    subjectId: 'musica',
    kind: 'lab',
    levelTag: 'Timbres',
    href: routeToHref('musica', { section: 'library' }),
    title: {
      es: 'Biblioteca Sonora de Instrumentos',
      eu: 'Instrumentuen Soinu-liburutegia',
      en: 'Instrument Sound Library',
    },
    subtitle: {
      es: 'Escucha y compara familias de cuerda, viento y percusión',
      eu: 'Entzun eta alderatu hari, haize eta perkusio familiak',
      en: 'Listen and compare string, wind, and percussion families',
    },
    keywords: ['biblioteca', 'sonora', 'orquesta', 'cuerda', 'viento', 'percusion'],
  },

  // ── EUSKARA · EUSKARA GUNEA ───────────────────────────────────────────────
  {
    id: 'eu-world-1',
    subjectId: 'euskara',
    kind: 'world',
    levelTag: 'Lehen hitzak',
    href: routeToHref('euskara', { view: 'munduak', world: 'kostaldea' }),
    title: {
      es: 'Mundo 1 · Itsasaldeko Herria',
      eu: '1. Mundua · Itsasaldeko Herria',
      en: 'World 1 · Coastal Village',
    },
    subtitle: {
      es: 'Puente del puerto, parejas de palabras y primeros diálogos con Bira',
      eu: 'Kaiko zubia, hitz-bikoteak eta lehen elkarrizketak Birarekin',
      en: 'Harbor bridge, word pairs, and beginner Basque foundations',
    },
    keywords: ['kostaldea', 'itsasaldeko', 'a1', 'euskara', 'euskera', 'principiante', 'vocabulario'],
  },
  {
    id: 'eu-game-bridge',
    subjectId: 'euskara',
    kind: 'game',
    levelTag: 'Juego 2D',
    href: routeToHref('euskara', { view: 'munduak', world: 'kostaldea', chapter: 'kaia-zubia' }),
    title: {
      es: 'Kaiko Zubia · Aventura 2D en Euskera',
      eu: 'Kaiko Zubia · 2D Abentura',
      en: 'Kaiko Zubia · 2D Bridge Crossing Game',
    },
    subtitle: {
      es: 'Cruza el puente saltando sobre las palabras correctas con Bira',
      eu: 'Zeharkatu zubia hitz zuzenen gainetik salto eginez',
      en: 'Cross the river bridge by jumping onto the matching Basque words',
    },
    keywords: ['puente', 'zubia', 'kaia', '2d', 'juego', 'bira', 'euskara'],
  },
  {
    id: 'eu-game-tximista',
    subjectId: 'euskara',
    kind: 'game',
    levelTag: '60s Arcade',
    href: routeToHref('euskara', { view: 'munduak', world: 'plaza', chapter: 'erloju-tximista' }),
    title: {
      es: 'Tximista 60s · Desafío Relámpago',
      eu: 'Tximista 60s · Abiadura Erronka',
      en: 'Tximista 60s · Lightning Arcade',
    },
    subtitle: {
      es: 'Responde a toda velocidad en 60 segundos y encadena combos',
      eu: 'Erantzun abiadura bizian 60 segundotan eta kateatu konboak',
      en: '60-second rapid-fire Basque combo challenge',
    },
    keywords: ['tximista', '60s', 'arcade', 'rapido', 'velocidad', 'combo', 'euskara'],
  },
  {
    id: 'eu-world-2',
    subjectId: 'euskara',
    kind: 'world',
    levelTag: 'Istorioak',
    href: routeToHref('euskara', { view: 'munduak', world: 'basoa' }),
    title: {
      es: 'Mundo 2 · Haritz Basoa',
      eu: '2. Mundua · Haritz Basoa',
      en: 'World 2 · Oak Forest',
    },
    subtitle: {
      es: 'Sopa de letras, declinación (Nork/Non/Nora) y verbos en acción',
      eu: 'Hitz-zopa, deklinabidea eta aditzak ekintzan',
      en: 'Word search, Basque cases, and verbs in action',
    },
    keywords: ['basoa', 'haritz', 'a2', 'b1', 'declinacion', 'nor-nori-nork', 'ergativo', 'nork'],
  },
  {
    id: 'eu-world-3',
    subjectId: 'euskara',
    kind: 'world',
    levelTag: 'Kultura eta ideiak',
    href: routeToHref('euskara', { view: 'munduak', world: 'plaza' }),
    title: {
      es: 'Mundo 3 · Herriko Plaza',
      eu: '3. Mundua · Herriko Plaza',
      en: 'World 3 · Town Plaza',
    },
    subtitle: {
      es: 'Conectores textuales, sinónimos y caza-gazapos en euskera',
      eu: 'Antolatzaileak, sinonimoak eta akats-ehiztaria',
      en: 'Text connectors, synonyms, and error hunter',
    },
    keywords: ['plaza', 'herriko', 'b2', 'conectores', 'sinonimos', 'gazapos', 'errores', 'euskara'],
  },
  {
    id: 'eu-world-4-c1',
    subjectId: 'euskara',
    kind: 'world',
    levelTag: 'Esamoldeak',
    href: routeToHref('euskara', { view: 'munduak', world: 'gailurra' }),
    title: {
      es: 'Mundo 4 · Gailur Akademikoa',
      eu: '4. Mundua · Gailur Akademikoa',
      en: 'World 4 · Academic Summit',
    },
    subtitle: {
      es: 'Berridazketak, bertsolaritza, modismos y precisión',
      eu: 'Berridazketak, bertsolaritza, esamoldeak eta zehaztasuna',
      en: 'Sentence rewrites, bertsolaritza rhyme, idioms, and mastery',
    },
    keywords: ['c1', 'ega', 'gailurra', 'berridazketak', 'bertsolaritza', 'modismos', 'refranes'],
  },
  {
    id: 'eu-grammar-notebook',
    subjectId: 'euskara',
    kind: 'lab',
    levelTag: 'Koadernoa',
    href: routeToHref('euskara', { view: 'gramatika' }),
    title: { es: 'Mi cuaderno de gramática', eu: 'Nire gramatika', en: 'My grammar notebook' },
    subtitle: { es: 'Consulta las reglas trabajadas con Bira', eu: 'Kontsultatu Birarekin landutako arauak', en: 'Look up rules practised with Bira' },
    keywords: ['gramatica','gramatika','cuaderno','koadernoa','reglas','grammar'],
  },
  {
    id: 'eu-workshop',
    subjectId: 'euskara',
    kind: 'lab',
    levelTag: 'Taller + Audio',
    href: routeToHref('euskara', { view: 'tailerra' }),
    title: {
      es: 'Taller de Gramática y Diccionario Hablado (100 palabras)',
      eu: 'Gramatika Tailerra eta Hiztegi Ahozkatua (100 hitz)',
      en: 'Basque Grammar Lab & Spoken Dictionary (100 words)',
    },
    subtitle: {
      es: 'Conjuga Nor-Nori-Nork, declina sustantivos y escucha pronunciación',
      eu: 'Jokatu Nor-Nori-Nork, deklinatu izenak eta entzun ahoskera',
      en: 'Interactive Nor-Nori-Nork & case laboratory with audio pronunciation',
    },
    keywords: ['taller', 'tailerra', 'gramatica', 'diccionario', 'hiztegia', 'aditza', 'pronunciacion'],
  },
  {
    id: 'eu-readings',
    subjectId: 'euskara',
    kind: 'course',
    levelTag: '7 lecturas',
    href: routeToHref('euskara', { view: 'irakurmena' }),
    title: {
      es: 'Rincón de Lectura en Euskera',
      eu: 'Irakurmen Txokoa',
      en: 'Basque Reading Corner',
    },
    subtitle: {
      es: '7 textos culturales con vocabulario interactivo y comprensión',
      eu: '7 irakurgai kultural hiztegi interaktiboarekin eta galderekin',
      en: '7 cultural passages with clickable glossary and comprehension checks',
    },
    keywords: ['lectura', 'irakurmena', 'textos', 'comprension', 'cultura', 'reading'],
  },
  {
    id: 'eu-curriculum',
    subjectId: 'euskara',
    kind: 'course',
    levelTag: 'Abenturak',
    href: routeToHref('euskara', { view: 'ibilbidea' }),
    title: {
      es: 'Aprender euskera con Bira',
      eu: 'Birarekin ikasteko ibilbidea',
      en: 'Learn Basque with Bira',
    },
    subtitle: {
      es: 'Recorrido guiado de misiones comunicativas',
      eu: 'Komunikazio-egoeretan oinarritutako ibilbidea',
      en: 'Guided pathway of communicative missions',
    },
    keywords: ['ruta', 'ibilbidea', 'unidades', 'mcer', 'cefr', 'curso', 'euskara'],
  },
];

function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function searchCampusCatalog(
  query: string,
  subjectFilter: 'all' | ActiveSubjectId = 'all',
  language: CampusLanguage = 'es'
): CampusCatalogItem[] {
  const normalizedQuery = normalizeSearchText(query);
  const tokens = normalizedQuery ? normalizedQuery.split(/\s+/).filter(Boolean) : [];

  return CAMPUS_CATALOG.filter((item) => {
    if (subjectFilter !== 'all' && item.subjectId !== subjectFilter) {
      return false;
    }
    if (tokens.length === 0) return true;

    const haystack = normalizeSearchText(
      [
        item.title[language],
        item.title.es,
        item.title.eu,
        item.title.en,
        item.subtitle[language],
        item.levelTag,
        item.subjectId,
        ...item.keywords,
      ].join(' ')
    );

    return tokens.every((token) => haystack.includes(token));
  });
}
