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

export type CampusRoute = 'inicio' | 'panel' | ActiveSubjectId;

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
    const raw = window.localStorage.getItem(storageKey);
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
      es: 'Laboratorios visuales, rutas por etapas, práctica guiada y 18 aventuras matemáticas junto a Kibo.',
      eu: 'Laborategi bisualak, adin-ibilbideak, praktika gidatua eta 18 abentura matematiko Kiborekin.',
      en: 'Visual math labs, age-based pathways, guided practice, and 18 mathematical adventures with Kibo.',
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
      es: 'Lenguaje musical con partituras reales, entrenamiento auditivo, ritmo, piano virtual y biblioteca sonora.',
      eu: 'Musika-hizkuntza benetako partiturekin, entzumen-entrenamendua, erritmoa, piano birtuala eta soinu-liburutegia.',
      en: 'Real staff notation, ear training, rhythm performance, virtual instruments, and a full sound library.',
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
    subjectLabel: {
      es: 'Euskara',
      eu: 'Euskara',
      en: 'Basque (Euskara)',
    },
    ageRange: {
      es: 'A1 → B1',
      eu: 'A1 → B1',
      en: 'Levels A1–B1',
    },
    summary: {
      es: 'Ruta E01–E09 en Euskara Batua, constructor de frases SOV, taller de declinaciones en vivo, diccionario y lecturas con glosario.',
      eu: 'E01–E09 ibilbidea Euskara Batuan, SOV esaldi-eraikitzailea, deklinabide-tailer interaktiboa, hiztegia eta irakurmenak.',
      en: 'E01–E09 Basque pathway, SOV sentence builder, live declension workshop, 60-word dictionary, and interactive short readings.',
    },
    highlights: {
      es: ['5 juegos interactivos', 'Taller de declinaciones', 'Lecturas con glosario'],
      eu: ['5 jolas interaktibo', 'Deklinabide-tailerra', 'Irakurmen-txokoa'],
      en: ['5 interactive games', 'Declension workshop', 'Stories with glossary'],
    },
    supportedLanguages: ['eu', 'es', 'en'],
    storageKeys: ['euskara_gunea_progress_v1'],
    icon: BookOpen,
    image: CAMPUS_MEDIA.euskaraWorld,
    theme: SUBJECT_CHROMATIC_THEMES.euskara,
    loader: () => import('../modules/euskara/App'),
    readProgress: (todayKey, language) =>
      buildEuskaraSnapshot(safeReadLocalJson('euskara_gunea_progress_v1'), todayKey, language),
  },
  {
    id: 'ciencias',
    slug: 'ciencias',
    status: 'planned',
    appName: 'Zientzia Gunea',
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
  if (clean === 'panel' || clean === 'alumno' || clean === 'progreso') {
    return 'panel';
  }
  const active = getActiveSubjects().find((s) => s.slug === clean);
  if (active) {
    return active.slug as ActiveSubjectId;
  }
  return 'inicio';
}

export function routeToHref(route: CampusRoute): string {
  return route === 'inicio' ? '#/' : `#/${route}`;
}

export function readLastVisitedSubject(): ActiveSubjectId | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem('ikasigune_last_subject_v1');
    const active = getActiveSubjects().find((s) => s.slug === val);
    return active ? (active.slug as ActiveSubjectId) : null;
  } catch {
    return null;
  }
}
