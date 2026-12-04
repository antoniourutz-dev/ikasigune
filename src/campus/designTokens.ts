/**
 * IkasiGune Global Design System Tokens
 *
 * Defines unified brand styling, surface hierarchy, and differentiated
 * chromatic identities per subject so new worlds integrate coherently.
 */

export type SubjectThemeKey = 'matematicas' | 'musica' | 'euskara' | 'ciencias' | 'campus';

export interface SubjectChromaticTheme {
  id: SubjectThemeKey;
  accentHex: string;
  accentBgClass: string;
  accentHoverBgClass: string;
  accentTextClass: string;
  softSurfaceClass: string;
  softBorderClass: string;
  progressBarClass: string;
  activeNavClass: string;
  topStripClass: string;
}

export const SUBJECT_CHROMATIC_THEMES: Record<SubjectThemeKey, SubjectChromaticTheme> = {
  campus: {
    id: 'campus',
    accentHex: '#3730A3',
    accentBgClass: 'bg-indigo-700',
    accentHoverBgClass: 'hover:bg-indigo-800',
    accentTextClass: 'text-indigo-700 dark:text-indigo-300',
    softSurfaceClass: 'bg-indigo-50 dark:bg-indigo-950/60',
    softBorderClass: 'border-indigo-200 dark:border-indigo-800/80',
    progressBarClass: 'bg-indigo-600 dark:bg-indigo-400',
    activeNavClass: 'text-indigo-700 dark:text-indigo-300',
    topStripClass: 'bg-indigo-700',
  },
  matematicas: {
    id: 'matematicas',
    accentHex: '#2563EB',
    accentBgClass: 'bg-[#2563EB]',
    accentHoverBgClass: 'hover:bg-[#1D4ED8]',
    accentTextClass: 'text-[#1D4ED8] dark:text-blue-300',
    softSurfaceClass: 'bg-blue-50 dark:bg-blue-950/60',
    softBorderClass: 'border-blue-200 dark:border-blue-800/80',
    progressBarClass: 'bg-[#2563EB] dark:bg-blue-400',
    activeNavClass: 'text-[#1D4ED8] dark:text-blue-300',
    topStripClass: 'bg-[#2563EB]',
  },
  musica: {
    id: 'musica',
    accentHex: '#7C3AED',
    accentBgClass: 'bg-[#7C3AED]',
    accentHoverBgClass: 'hover:bg-[#6D28D9]',
    accentTextClass: 'text-[#6D28D9] dark:text-violet-300',
    softSurfaceClass: 'bg-violet-50 dark:bg-violet-950/60',
    softBorderClass: 'border-violet-200 dark:border-violet-800/80',
    progressBarClass: 'bg-[#7C3AED] dark:bg-violet-400',
    activeNavClass: 'text-[#6D28D9] dark:text-violet-300',
    topStripClass: 'bg-[#7C3AED]',
  },
  euskara: {
    id: 'euskara',
    accentHex: '#059669',
    accentBgClass: 'bg-emerald-600',
    accentHoverBgClass: 'hover:bg-emerald-700',
    accentTextClass: 'text-emerald-700 dark:text-emerald-300',
    softSurfaceClass: 'bg-emerald-50 dark:bg-emerald-950/60',
    softBorderClass: 'border-emerald-200 dark:border-emerald-800/80',
    progressBarClass: 'bg-emerald-600 dark:bg-emerald-400',
    activeNavClass: 'text-emerald-700 dark:text-emerald-300',
    topStripClass: 'bg-emerald-600',
  },
  ciencias: {
    id: 'ciencias',
    accentHex: '#0D9488',
    accentBgClass: 'bg-teal-600',
    accentHoverBgClass: 'hover:bg-teal-700',
    accentTextClass: 'text-teal-700 dark:text-teal-300',
    softSurfaceClass: 'bg-teal-50 dark:bg-teal-950/60',
    softBorderClass: 'border-teal-200 dark:border-teal-800/80',
    progressBarClass: 'bg-teal-600 dark:bg-teal-400',
    activeNavClass: 'text-teal-700 dark:text-teal-300',
    topStripClass: 'bg-teal-600',
  },
};

export const CAMPUS_MEDIA = {
  heroCampus: '/src/assets/images/hero_ikasigune_campus_1796369205460.jpg',
  mathWorld: '/src/assets/images/hero_math_atelier_1796163091962.jpg',
  musicWorld: '/src/assets/images/hero_musikalab_studio_1796325790196.jpg',
  euskaraWorld: '/src/assets/images/hero_euskara_gunea_1796383013205.jpg',
} as const;

export const CAMPUS_UI_CLASSES = {
  container: 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8',
  surfaceCard:
    'rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900',
  interactiveCard:
    'rounded-2xl border border-slate-200/90 bg-white transition-all duration-200 hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700',
  buttonBase:
    'inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
  buttonPrimary:
    'bg-indigo-700 text-white hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500',
  buttonSecondary:
    'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800',
  buttonGhost:
    'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white',
} as const;
