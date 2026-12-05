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
    surface: 'bg-[#F2F5EA] dark:bg-[#172118]',
    ink: 'text-[#3F5F22] dark:text-[#A9CE7A]',
  },
  ku: {
    name: 'Ku',
    image: new URL('../assets/guardians/ku.webp', import.meta.url).href,
    surface: 'bg-[#F0EFF6] dark:bg-[#1D1B2B]',
    ink: 'text-[#4B456B] dark:text-[#C0B9E0]',
  },
  doinu: {
    name: 'Doinu',
    image: new URL('../assets/guardians/doinu.webp', import.meta.url).href,
    surface: 'bg-[#FAF3E6] dark:bg-[#1E1812]',
    ink: 'text-[#965414] dark:text-[#F0B469]',
  },
  bira: {
    name: 'Bira',
    image: new URL('../assets/guardians/bira.webp', import.meta.url).href,
    surface: 'bg-[#EBF6F6] dark:bg-[#122427]',
    ink: 'text-[#0B6870] dark:text-[#6FD3D8]',
  },
} as const;

export const SUBJECT_GUARDIANS = {
  matematicas: 'ku',
  musica: 'doinu',
  euskara: 'bira',
} as const satisfies Record<string, GuardianId>;
