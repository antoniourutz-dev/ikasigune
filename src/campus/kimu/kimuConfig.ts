/**
 * Kimu — Transversal Learning Companion Configuration
 *
 * Centralizes Kimu's brand palette, emotional expressions, module accents,
 * asset paths under `/public/mascot/`, and localized starter messages so new
 * expressions and subjects scale cleanly from a single source of truth.
 */

import type { CampusLanguage } from '../i18n';

export type KimuMood = 'neutral' | 'happy' | 'thinking' | 'encourage';

export type KimuModuleId =
  | 'campus'
  | 'matematicas'
  | 'musica'
  | 'euskara'
  | 'ciencias';

export type KimuAssetExt = 'svg' | 'png';

/**
 * Base URL served from `/public/mascot/`.
 * To switch the entire platform to final PNG assets once placed in `/public/mascot/`,
 * update `KIMU_ASSET_EXT` from `'svg'` to `'png'`.
 */
export const KIMU_ASSET_BASE_PATH = '/mascot';
export const KIMU_ASSET_EXT: KimuAssetExt = 'svg';

export const KIMU_PALETTE = {
  teal: '#45B897',
  mint: '#C7E8DE',
  navy: '#253244',
  offWhite: '#F5F3EE',
  modules: {
    campus: '#45B897',
    matematicas: '#4B9CF5',
    musica: '#A981EE',
    euskara: '#EC7B67',
    ciencias: '#F8C943',
  },
} as const;

export const KIMU_MOODS: readonly KimuMood[] = [
  'neutral',
  'happy',
  'thinking',
  'encourage',
] as const;

export function getKimuAssetPath(
  mood: KimuMood = 'neutral',
  ext: KimuAssetExt = KIMU_ASSET_EXT
): string {
  const safeMood: KimuMood = KIMU_MOODS.includes(mood) ? mood : 'neutral';
  return `${KIMU_ASSET_BASE_PATH}/kimu-${safeMood}.${ext}`;
}

export interface KimuMoodMeta {
  id: KimuMood;
  label: Record<CampusLanguage, string>;
  alt: Record<CampusLanguage, string>;
  eyebrowClass: string;
}

export const KIMU_MOOD_META: Record<KimuMood, KimuMoodMeta> = {
  neutral: {
    id: 'neutral',
    label: { es: 'Neutral', eu: 'Lasai', en: 'Neutral' },
    alt: {
      es: 'Kimu observando con calma para acompañarte',
      eu: 'Kimu lasai begira zuri laguntzeko',
      en: 'Kimu calmly ready to guide you',
    },
    eyebrowClass: 'text-[#2C8E72] dark:text-[#6AD3B3]',
  },
  happy: {
    id: 'happy',
    label: { es: 'Feliz', eu: 'Pozik', en: 'Happy' },
    alt: {
      es: 'Kimu sonriendo feliz con chispa de bienvenida',
      eu: 'Kimu pozik irribarrez ongietorria ematen',
      en: 'Kimu smiling happily to welcome you',
    },
    eyebrowClass: 'text-[#2C8E72] dark:text-[#6AD3B3]',
  },
  thinking: {
    id: 'thinking',
    label: { es: 'Pensando', eu: 'Pentsatzen', en: 'Thinking' },
    alt: {
      es: 'Kimu pensando con curiosidad sobre el reto',
      eu: 'Kimu jakin-minez pentsatzen erronkari buruz',
      en: 'Kimu curiously thinking through the challenge',
    },
    eyebrowClass: 'text-[#1D4ED8] dark:text-sky-300',
  },
  encourage: {
    id: 'encourage',
    label: { es: 'Animando', eu: 'Animatzen', en: 'Encouraging' },
    alt: {
      es: 'Kimu animándote con energía para practicar',
      eu: 'Kimu energiaz animatzen praktikatzeko',
      en: 'Kimu cheering you on to practice',
    },
    eyebrowClass: 'text-[#6D28D9] dark:text-violet-300',
  },
};

export interface KimuModuleMeta {
  id: KimuModuleId;
  label: Record<CampusLanguage, string>;
  badgeBgClass: string;
  accentStripClass: string;
  avatarRingClass: string;
  accentTextClass: string;
}

export const KIMU_MODULE_META: Record<KimuModuleId, KimuModuleMeta> = {
  campus: {
    id: 'campus',
    label: { es: 'Campus', eu: 'Kanpusa', en: 'Campus' },
    badgeBgClass: 'bg-[#45B897] text-white',
    accentStripClass: 'bg-[#45B897]',
    avatarRingClass: 'border-[#C7E8DE] bg-[#F5F3EE] dark:border-teal-900/70 dark:bg-slate-800/80',
    accentTextClass: 'text-[#288469] dark:text-[#6AD3B3]',
  },
  matematicas: {
    id: 'matematicas',
    label: { es: 'Matemáticas', eu: 'Matematika', en: 'Mathematics' },
    badgeBgClass: 'bg-[#4B9CF5] text-white',
    accentStripClass: 'bg-[#4B9CF5]',
    avatarRingClass: 'border-sky-200 bg-[#F5F3EE] dark:border-sky-900/70 dark:bg-slate-800/80',
    accentTextClass: 'text-[#1D4ED8] dark:text-sky-300',
  },
  musica: {
    id: 'musica',
    label: { es: 'Música', eu: 'Musika', en: 'Music' },
    badgeBgClass: 'bg-[#A981EE] text-white',
    accentStripClass: 'bg-[#A981EE]',
    avatarRingClass: 'border-violet-200 bg-[#F5F3EE] dark:border-violet-900/70 dark:bg-slate-800/80',
    accentTextClass: 'text-[#6D28D9] dark:text-violet-300',
  },
  euskara: {
    id: 'euskara',
    label: { es: 'Euskara', eu: 'Euskara', en: 'Basque' },
    badgeBgClass: 'bg-[#EC7B67] text-white',
    accentStripClass: 'bg-[#EC7B67]',
    avatarRingClass: 'border-orange-200 bg-[#F5F3EE] dark:border-orange-900/70 dark:bg-slate-800/80',
    accentTextClass: 'text-emerald-700 dark:text-emerald-300',
  },
  ciencias: {
    id: 'ciencias',
    label: { es: 'Ciencias', eu: 'Zientziak', en: 'Science' },
    badgeBgClass: 'bg-[#F8C943] text-slate-900',
    accentStripClass: 'bg-[#F8C943]',
    avatarRingClass: 'border-amber-200 bg-[#F5F3EE] dark:border-amber-900/70 dark:bg-slate-800/80',
    accentTextClass: 'text-amber-700 dark:text-amber-300',
  },
};

export interface KimuPresetMessage {
  mood: KimuMood;
  title: string;
  message: string;
}

const KIMU_PRESET_TABLE: Record<KimuModuleId, Record<CampusLanguage, KimuPresetMessage>> = {
  campus: {
    es: {
      mood: 'happy',
      title: '¡Hola! Soy Kimu, tu compañero en IkasiGune',
      message:
        'Elige un aula, completa un reto diario o usa el buscador rápido. Paso a paso haremos crecer tu progreso.',
    },
    eu: {
      mood: 'happy',
      title: 'Kaixo! Kimu naiz, zure bidailaguna IkasiGunen',
      message:
        'Aukeratu gela bat, osatu eguneroko erronka edo erabili bilatzaile azkarra. Urratsez urrats haziko da zure aurrerapena.',
    },
    en: {
      mood: 'happy',
      title: 'Hi! I’m Kimu, your IkasiGune companion',
      message:
        'Pick a studio, try a daily challenge, or jump anywhere with quick search. Step by step, your progress grows.',
    },
  },
  matematicas: {
    es: {
      mood: 'thinking',
      title: 'Kimu en Matemáticas · Explora sin prisa',
      message:
        'Prueba los laboratorios visuales para ver cada idea con claridad y apoya a Kibo en tus retos diarios.',
    },
    eu: {
      mood: 'thinking',
      title: 'Kimu Matematikan · Arakatu lasai',
      message:
        'Erabili laborategi bisualak ideia bakoitza argi ikusteko eta lagundu Kibori zure eguneroko erronketan.',
    },
    en: {
      mood: 'thinking',
      title: 'Kimu in Mathematics · Explore visually',
      message:
        'Test ideas in the visual labs to see how numbers work and team up with Kibo on your daily sparks.',
    },
  },
  musica: {
    es: {
      mood: 'encourage',
      title: 'Kimu en Música · ¡Vamos a afinar el oído!',
      message:
        'Empieza por un reto breve de ritmo o prueba los instrumentos reales: cada nota suma experiencia.',
    },
    eu: {
      mood: 'encourage',
      title: 'Kimu Musikan · Goazen belarria fintzera!',
      message:
        'Hasi erritmo-erronka labur batekin edo probatu benetako instrumentuak: nota bakoitzak esperientzia batzen du.',
    },
    en: {
      mood: 'encourage',
      title: 'Kimu in Music · Let’s tune your ear!',
      message:
        'Start with a short rhythm challenge or try the real instruments — every note builds your skill.',
    },
  },
  euskara: {
    es: {
      mood: 'happy',
      title: 'Kimu en Euskara · Cada palabra cuenta',
      message:
        'Descubre expresiones nuevas en los cuatro mundos ilustrados y escucha cómo suenan en el taller.',
    },
    eu: {
      mood: 'happy',
      title: 'Kimu Euskaran · Hitz bakoitzak balio du',
      message:
        'Deskubritu esapide berriak lau mundu ilustratuetan eta entzun nola ahoskatzen diren tailerrean.',
    },
    en: {
      mood: 'happy',
      title: 'Kimu in Basque · Every word counts',
      message:
        'Explore new expressions across the four illustrated worlds and listen to pronunciations in the lab.',
    },
  },
  ciencias: {
    es: {
      mood: 'thinking',
      title: 'Kimu en Ciencias · Pregunta y experimenta',
      message:
        'Observa, formula hipótesis y comprueba resultados paso a paso.',
    },
    eu: {
      mood: 'thinking',
      title: 'Kimu Zientzietan · Galdetu eta esperimentatu',
      message:
        'Behatu, hipotesiak egin eta emaitzak urratsez urrats egiaztatu.',
    },
    en: {
      mood: 'thinking',
      title: 'Kimu in Science · Observe and test',
      message:
        'Ask questions, form a hypothesis, and verify results step by step.',
    },
  },
};

export function getKimuPresetMessage(
  moduleId: KimuModuleId,
  language: CampusLanguage = 'es'
): KimuPresetMessage {
  const byModule = KIMU_PRESET_TABLE[moduleId] ?? KIMU_PRESET_TABLE.campus;
  return byModule[language] ?? byModule.es;
}
