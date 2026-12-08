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
    accentHex: '#4B6E2A',
    accentBgClass: 'bg-[#4B6E2A]',
    accentHoverBgClass: 'hover:bg-[#3B5720]',
    accentTextClass: 'text-[#3F5F22] dark:text-[#A9CE7A]',
    softSurfaceClass: 'bg-[#F2F5EA] dark:bg-[#172118]',
    softBorderClass: 'border-[#DCE4CE] dark:border-[#2A3B2B]',
    progressBarClass: 'bg-[#4B6E2A] dark:bg-[#84B354]',
    activeNavClass: 'text-[#3F5F22] dark:text-[#A9CE7A]',
    topStripClass: 'bg-[#4B6E2A]',
  },
  matematicas: {
    id: 'matematicas',
    accentHex: '#58527A',
    accentBgClass: 'bg-[#58527A]',
    accentHoverBgClass: 'hover:bg-[#454063]',
    accentTextClass: 'text-[#4B456B] dark:text-[#C0B9E0]',
    softSurfaceClass: 'bg-[#F0EFF6] dark:bg-[#1D1B2B]',
    softBorderClass: 'border-[#DCD9EA] dark:border-[#322F48]',
    progressBarClass: 'bg-[#58527A] dark:bg-[#958EC2]',
    activeNavClass: 'text-[#4B456B] dark:text-[#C0B9E0]',
    topStripClass: 'bg-[#58527A]',
  },
  musica: {
    id: 'musica',
    accentHex: '#B4691E',
    accentBgClass: 'bg-[#B4691E]',
    accentHoverBgClass: 'hover:bg-[#945414]',
    accentTextClass: 'text-[#965414] dark:text-[#F0B469]',
    softSurfaceClass: 'bg-[#FAF3E6] dark:bg-[#1E1812]',
    softBorderClass: 'border-[#EBDCB8] dark:border-[#3B2E1E]',
    progressBarClass: 'bg-[#B4691E] dark:bg-[#E09B4B]',
    activeNavClass: 'text-[#965414] dark:text-[#F0B469]',
    topStripClass: 'bg-[#B4691E]',
  },
  euskara: {
    id: 'euskara',
    accentHex: '#0F7E86',
    accentBgClass: 'bg-[#0F7E86]',
    accentHoverBgClass: 'hover:bg-[#0B636A]',
    accentTextClass: 'text-[#0B6870] dark:text-[#6FD3D8]',
    softSurfaceClass: 'bg-[#EBF6F6] dark:bg-[#122427]',
    softBorderClass: 'border-[#CCE6E7] dark:border-[#1E3B40]',
    progressBarClass: 'bg-[#0F7E86] dark:bg-[#38BDC3]',
    activeNavClass: 'text-[#0B6870] dark:text-[#6FD3D8]',
    topStripClass: 'bg-[#0F7E86]',
  },
  ciencias: {
    id: 'ciencias',
    accentHex: '#2F6F5E',
    accentBgClass: 'bg-[#2F6F5E]',
    accentHoverBgClass: 'hover:bg-[#24584A]',
    accentTextClass: 'text-[#245C4D] dark:text-[#84CCB8]',
    softSurfaceClass: 'bg-[#EAF3EF] dark:bg-[#152420]',
    softBorderClass: 'border-[#CDE2DA] dark:border-[#243D35]',
    progressBarClass: 'bg-[#2F6F5E] dark:bg-[#52A890]',
    activeNavClass: 'text-[#245C4D] dark:text-[#84CCB8]',
    topStripClass: 'bg-[#2F6F5E]',
  },
};

export const CAMPUS_MEDIA = {
  heroCampus: '/src/assets/images/campus_bosque_kimu_1796489924616.webp',
  mathWorld: '/src/assets/images/matematicas_montanas_ku_1796489926891.webp',
  musicWorld: '/src/assets/images/musica_valle_doinu_1796489926876.webp',
  euskaraWorld: '/src/assets/images/itsasaldeko_herria_bira_1796488250334.webp',
} as const;

export const CAMPUS_UI_CLASSES = {
  focusRing: 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
  navigationControl: 'min-h-[44px] rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
  container: 'mx-auto w-full max-w-campus px-4 sm:px-6 lg:px-8',
  surfaceCard:
    'rounded-2xl border border-stone-200/90 bg-white dark:border-slate-800 dark:bg-slate-900',
  interactiveCard:
    'rounded-2xl border border-stone-200/90 bg-white transition-all duration-200 hover:border-stone-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700',
  buttonBase:
    'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B6E2A]',
  buttonPrimary:
    'bg-[#4B6E2A] text-white hover:bg-[#3B5720] dark:bg-[#4B6E2A] dark:hover:bg-[#3B5720]',
  buttonSecondary:
    'border border-stone-200 bg-white text-slate-800 hover:bg-stone-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800',
  buttonGhost:
    'text-slate-600 hover:bg-stone-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white',
} as const;
