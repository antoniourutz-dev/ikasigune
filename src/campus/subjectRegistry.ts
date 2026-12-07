import { profileStorage } from './localProfiles';
/**
 * IkasiGune Modular Subject Registry
 *
 * Single declarative registry for all campus subjects (active and planned).
 * Adding a new subject requires only adding a definition here and pointing
 * `loader` to its lazy module entry — existing modules remain untouched.
 */

import type { ComponentType } from 'react';
import { BookOpen, Calculator, FlaskConical, Music, type LucideIcon } from 'lucide-react';
import {
  CAMPUS_MEDIA,
  SUBJECT_CHROMATIC_THEMES,
  type SubjectChromaticTheme,
} from './designTokens';
import type { CampusLanguage } from './i18n';
import {
  type ActiveSubjectId,
  type SubjectProgressSnapshot,
  buildEuskaraSnapshot,
  buildMathSnapshot,
  buildMusicSnapshot,
} from './studentAggregator';

export type SubjectStatus = 'active' | 'planned';

export type CampusRoute = 'inicio' | 'panel' | 'arena' | ActiveSubjectId;

/** Arena is a social campus destination, not an academic subject. */
export function isActiveSubjectRoute(route:CampusRoute):route is ActiveSubjectId {
  return getActiveSubjects().some(subject=>subject.slug===route);
}

export interface LocalizedText {
  es: string;
  eu: string;
  en: string;
}

export interface SubjectModuleDefinition {
  id: string;
  slug: string;
  status: SubjectStatus;
  appName: string;
  worldName: LocalizedText;
  guardianId: 'kimu' | 'ku' | 'doinu' | 'bira';
  subjectLabel: LocalizedText;
  ageRange: LocalizedText;
  summary: LocalizedText;
  highlights: Record<CampusLanguage, string[]>;
  supportedLanguages: CampusLanguage[];
  storageKeys: string[];
  icon: LucideIcon;
  image?: string;
  theme: SubjectChromaticTheme;
  loader?: () => Promise<{ default: ComponentType }>;
  readProgress?: (todayKey: string, language: CampusLanguage) => SubjectProgressSnapshot;
}

function safeReadLocalJson(storageKey: string): unknown {
  if (typeof window === 'undefined') return null;
  try {
    const raw = profileStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const SUBJECT_REGISTRY: SubjectModuleDefinition[] = [
  {
    id: 'matematicas',
    slug: 'matematicas',
    status: 'active',
    appName: 'Ábaco Vivo',
    worldName: {
      es: 'Las montañas de Ku',
      eu: 'Kuren mendiak',
      en: 'Ku’s Mountains',
    },
    guardianId: 'ku',
    subjectLabel: {
      es: 'Matemáticas',
      eu: 'Matematika',
      en: 'Mathematics',
    },
    ageRange: {
      es: '8–16 años',
      eu: '8–16 urte',
      en: 'Ages 8–16',
    },
    summary: {
      es: 'Laboratorios visuales, rutas por etapas, práctica guiada y 18 aventuras matemáticas junto a Ku.',
      eu: 'Laborategi bisualak, adin-ibilbideak, praktika gidatua eta 18 abentura matematiko Kurekin.',
      en: 'Visual math labs, age-based pathways, guided practice, and 18 mathematical adventures with Ku.',
    },
    highlights: {
      es: ['15 laboratorios visuales', '18 aventuras 2D', 'Mapa M01–M18'],
      eu: ['15 laborategi bisual', '18 abentura 2D', 'M01–M18 mapa'],
      en: ['15 visual labs', '18 2D adventures', 'M01–M18 curriculum map'],
    },
    supportedLanguages: ['es'],
    storageKeys: ['abaco_vivo_progress_v1'],
    icon: Calculator,
    image: CAMPUS_MEDIA.mathWorld,
    theme: SUBJECT_CHROMATIC_THEMES.matematicas,
    loader: () => import('../modules/abaco/App'),
    readProgress: (todayKey, language) =>
      buildMathSnapshot(safeReadLocalJson('abaco_vivo_progress_v1'), todayKey, language),
  },
  {
    id: 'musica',
    slug: 'musica',
    status: 'active',
    appName: 'MusikaLab',
    worldName: {
      es: 'El valle de los sonidos',
      eu: 'Soinuen harana',
      en: 'Valley of Sounds',
    },
    guardianId: 'doinu',
    subjectLabel: {
      es: 'Música',
      eu: 'Musika',
      en: 'Music',
    },
    ageRange: {
      es: 'Todos los niveles',
      eu: 'Maila guztiak',
      en: 'All levels',
    },
    summary: {
      es: 'Lenguaje musical con partituras reales, entrenamiento auditivo, ritmo, piano virtual y biblioteca sonora junto a Doinu.',
      eu: 'Musika-hizkuntza benetako partiturekin, entzumen-entrenamendua, erritmoa, piano birtuala eta soinu-liburutegia Doinurekin.',
      en: 'Real staff notation, ear training, rhythm performance, virtual instruments, and a full sound library with Doinu.',
    },
    highlights: {
      es: ['Instrumentos reales', 'Partituras VexFlow', 'Juegos y secuenciador'],
      eu: ['Benetako instrumentuak', 'VexFlow partiturak', 'Jolasak eta sekuentziadorea'],
      en: ['Real instruments', 'VexFlow notation', 'Games & sequencer'],
    },
    supportedLanguages: ['es', 'eu', 'en'],
    storageKeys: ['musikalab_progress_v1', 'musikalab_prefs_v1'],
    icon: Music,
    image: CAMPUS_MEDIA.musicWorld,
    theme: SUBJECT_CHROMATIC_THEMES.musica,
    loader: () => import('../modules/musika/App'),
    readProgress: (todayKey, language) =>
      buildMusicSnapshot(safeReadLocalJson('musikalab_progress_v1'), todayKey, language),
  },
  {
    id: 'euskara',
    slug: 'euskara',
    status: 'active',
    appName: 'Euskara Gunea',
    worldName: {
      es: 'El río de las palabras',
      eu: 'Hitzen ibaia',
      en: 'River of Words',
    },
    guardianId: 'bira',
    subjectLabel: {
      es: 'Euskara',
      eu: 'Euskara',
      en: 'Basque (Euskara)',
    },
    ageRange: {
      es: 'Aprende con Bira',
      eu: 'Ikasi Birarekin',
      en: 'Learn with Bira',
    },
    summary: {
      es: 'Aprende euskera con Bira en aventuras guiadas, cuatro mundos, juegos, lecturas y un cuaderno de gramática.',
      eu: 'Ikasi euskara Birarekin: abentura gidatuak, lau mundu, jolasak, irakurgaiak eta gramatika-koadernoa.',
      en: 'Learn Basque with Bira through guided adventures, four worlds, games, readings and a grammar notebook.',
    },
    highlights: {
      es: ['4 mundos · 12 juegos', 'Recorrido guiado', 'Taller y 7 lecturas'],
      eu: ['4 mundu · 12 jolas', 'Ibilbide gidatua', 'Tailerra eta 7 irakurmen'],
      en: ['4 worlds · 12 games', 'Guided pathway', 'Lab & 7 readings'],
    },
    supportedLanguages: ['eu', 'es', 'en'],
    storageKeys: ['euskara_gunea_progress_v1'],
    icon: BookOpen,
    image: CAMPUS_MEDIA.euskaraWorld,
    theme: SUBJECT_CHROMATIC_THEMES.euskara,
    loader: async () => {
      if(import.meta.env.VITE_BIRA_CATALOG_MODE==='remote'){
        const {prepareBiraCatalog}=await import('../modules/euskara/logic/biraCatalogRelease');
        try{await prepareBiraCatalog();}
        catch{return import('../modules/euskara/components/BiraCatalogUnavailable');}
      }
      return import('../modules/euskara/App');
    },
    readProgress: (todayKey, language) =>
      buildEuskaraSnapshot(safeReadLocalJson('euskara_gunea_progress_v1'), todayKey, language),
  },
  {
    id: 'ciencias',
    slug: 'ciencias',
    status: 'planned',
    appName: 'Zientzia Gunea',
    worldName: {
      es: 'El jardín de las semillas',
      eu: 'Hazien lorategia',
      en: 'Garden of Seeds',
    },
    guardianId: 'kimu',
    subjectLabel: {
      es: 'Ciencias',
      eu: 'Zientziak',
      en: 'Science',
    },
    ageRange: {
      es: 'Próximamente',
      eu: 'Laster',
      en: 'Planned',
    },
    summary: {
      es: 'Experimentos interactivos de naturaleza, ecosistemas y método científico. En fase de diseño.',
      eu: 'Natura, ekosistemak eta metodo zientifikoko esperimentu interaktiboak. Diseinu-fasean.',
      en: 'Interactive experiments in nature, ecosystems, and scientific thinking. Currently planned.',
    },
    highlights: {
      es: ['Simulaciones naturales', 'Cuaderno de campo', 'Retos de laboratorio'],
      eu: ['Simulazio naturalak', 'Landa-koadernoa', 'Laborategiko erronkak'],
      en: ['Nature simulations', 'Field notebook', 'Lab challenges'],
    },
    supportedLanguages: ['es', 'eu', 'en'],
    storageKeys: [],
    icon: FlaskConical,
    theme: SUBJECT_CHROMATIC_THEMES.ciencias,
  },
];

export function getActiveSubjects(): SubjectModuleDefinition[] {
  return SUBJECT_REGISTRY.filter((s) => s.status === 'active');
}

export function getPlannedSubjects(): SubjectModuleDefinition[] {
  return SUBJECT_REGISTRY.filter((s) => s.status === 'planned');
}

export function getSubjectBySlug(slug: string): SubjectModuleDefinition | undefined {
  return SUBJECT_REGISTRY.find((s) => s.slug === slug);
}

export function parseCampusRoute(hash: string): CampusRoute {
  const clean = hash.replace(/^#\/?/, '').split('?')[0].replace(/\/$/, '').toLowerCase();
  if (
    clean === 'panel' ||
    clean === 'alumno' ||
    clean === 'progreso' ||
    clean === 'docente' ||
    clean === 'profesor'
  ) {
    return 'panel';
  }
  if (clean === 'arena') return 'arena';
  const active = getActiveSubjects().find((s) => s.slug === clean);
  if (active) {
    return active.slug as ActiveSubjectId;
  }
  return 'inicio';
}

export function parseCampusHashParams(hash: string): URLSearchParams {
  const queryIndex = hash.indexOf('?');
  if (queryIndex === -1) return new URLSearchParams();
  return new URLSearchParams(hash.slice(queryIndex + 1));
}

export function routeToHref(
  route: CampusRoute,
  params?: Record<string, string | undefined>
): string {
  const base = route === 'inicio' ? '#/' : `#/${route}`;
  if (!params) return base;
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      search.set(key, value);
    }
  }
  const qs = search.toString();
  return qs ? `${base}?${qs}` : base;
}

export function readLastVisitedSubject(): ActiveSubjectId | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = profileStorage.getItem('ikasigune_last_subject_v1');
    const active = getActiveSubjects().find((s) => s.slug === val);
    return active ? (active.slug as ActiveSubjectId) : null;
  } catch {
    return null;
  }
}
