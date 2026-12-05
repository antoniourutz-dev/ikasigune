export type GuardianId = 'kimu' | 'ku' | 'doinu' | 'bira';
export type GuardianMood = 'idle' | 'thinking' | 'celebrate' | 'encourage' | 'wave';

/** Three equal cells: greeting, reflection, celebration. Originals remain the idle pose. */
export const GUARDIAN_POSES = {
  kimu: new URL('../assets/guardians/kimu-poses.webp', import.meta.url).href,
  ku: new URL('../assets/guardians/ku-poses.webp', import.meta.url).href,
  doinu: new URL('../assets/guardians/doinu-poses.webp', import.meta.url).href,
  bira: new URL('../assets/guardians/bira-poses.webp', import.meta.url).href,
} as const;

export const GUARDIAN_POSE_CELL: Record<Exclude<GuardianMood, 'idle'>, number> = {
  wave: 0, thinking: 1, encourage: 0, celebrate: 2,
};

/** Static URLs work in Vite builds and in the Node-based progress tests. */
export const GUARDIANS = {
  kimu: {
    name: 'Kimu',
    image: new URL('../assets/guardians/kimu.webp', import.meta.url).href,
    surface: 'bg-lime-50 dark:bg-lime-950/30',
    ink: 'text-lime-900 dark:text-lime-200',
  },
  ku: {
    name: 'Ku',
    image: new URL('../assets/guardians/ku.webp', import.meta.url).href,
    surface: 'bg-slate-100 dark:bg-slate-800/70',
    ink: 'text-slate-700 dark:text-slate-200',
  },
  doinu: {
    name: 'Doinu',
    image: new URL('../assets/guardians/doinu.webp', import.meta.url).href,
    surface: 'bg-amber-50 dark:bg-amber-950/30',
    ink: 'text-amber-900 dark:text-amber-200',
  },
  bira: {
    name: 'Bira',
    image: new URL('../assets/guardians/bira.webp', import.meta.url).href,
    surface: 'bg-teal-50 dark:bg-teal-950/30',
    ink: 'text-teal-900 dark:text-teal-200',
  },
} as const;

export const SUBJECT_GUARDIANS = {
  matematicas: 'ku',
  musica: 'doinu',
  euskara: 'bira',
} as const satisfies Record<string, GuardianId>;
