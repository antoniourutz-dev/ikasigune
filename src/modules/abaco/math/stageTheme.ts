import type { AgeTrackId, BranchCategory } from './curriculum';
import { GUARDIANS } from '../../../guardians/guardianCatalog';

export type MascotMood = 'happy' | 'celebrate' | 'thinking';
export type CompanionId = 'kibo-mini' | 'kibo-taller' | 'kibo-pro';

export interface CompanionProfile {
  id: CompanionId;
  defaultTrackId: AgeTrackId;
  name: string;
  stageName: string;
  shortLabel: string;
  speciesLabel: string;
  roleLabel: string;
  ageRange: string;
  accentHex: string;
  images: Record<MascotMood, string>;
  altText: Record<MascotMood, string>;
}

// Persisted IDs retain age-specific coaching and existing progress. Ku is one guardian.
const KU_IDENTITY = {
  name: GUARDIANS.ku.name,
  speciesLabel: 'Guardián de las matemáticas',
  accentHex: '#706887',
  images: {
    happy: GUARDIANS.ku.image,
    celebrate: GUARDIANS.ku.image,
    thinking: GUARDIANS.ku.image,
  },
  altText: {
    happy: 'Ku, el guardián de las matemáticas',
    celebrate: 'Ku acompaña tu avance',
    thinking: 'Ku te ayuda a pensar el siguiente paso',
  },
};

export const COMPANIONS: Record<CompanionId, CompanionProfile> = {
  'kibo-mini': {
    ...KU_IDENTITY,
    id: 'kibo-mini',
    defaultTrackId: 'exploradores',
    stageName: 'Ku · Exploración',
    shortLabel: 'Exploración',
    roleLabel: 'Descubrimos paso a paso',
    ageRange: '8–10 años',
  },
  'kibo-taller': {
    ...KU_IDENTITY,
    id: 'kibo-taller',
    defaultTrackId: 'constructores',
    stageName: 'Ku · Taller',
    shortLabel: 'Taller',
    roleLabel: 'Construimos ideas juntos',
    ageRange: '11–13 años',
  },
  'kibo-pro': {
    ...KU_IDENTITY,
    id: 'kibo-pro',
    defaultTrackId: 'estrategas',
    stageName: 'Ku · Estrategia',
    shortLabel: 'Estrategia',
    roleLabel: 'Buscamos nuevas estrategias',
    ageRange: '14–16 años',
  },
};

export const COMPANION_LIST: CompanionProfile[] = [
  COMPANIONS['kibo-mini'],
  COMPANIONS['kibo-taller'],
  COMPANIONS['kibo-pro'],
];

export function getDefaultCompanionForTrack(trackId: AgeTrackId): CompanionId {
  if (trackId === 'exploradores') return 'kibo-mini';
  if (trackId === 'constructores') return 'kibo-taller';
  return 'kibo-pro';
}

export function getCompanionById(companionId: CompanionId): CompanionProfile {
  return COMPANIONS[companionId] ?? COMPANIONS['kibo-mini'];
}

export interface StageTheme {
  trackId: AgeTrackId;
  modeLabel: string;
  pageBgClass: string;
  heroTitle: string;
  heroSubtitle: string;
  primaryBtnClass: string;
  secondaryBtnClass: string;
  cardSurfaceClass: string;
  cardHoverClass: string;
  useMissionGrid: boolean;
  tactileButtons: boolean;
  companionCompact: boolean;
  accentHex: string;
}

export const STAGE_THEMES: Record<AgeTrackId, StageTheme> = {
  exploradores: {
    trackId: 'exploradores',
    modeLabel: 'Las montañas de Ku · Exploración (8–10 años)',
    pageBgClass: 'bg-[#F6F5F9] paper-dots-bg',
    heroTitle: 'Aprende matemáticas jugando, descubriendo trucos y superando misiones',
    heroSubtitle:
      'Explora laboratorios visuales, domina las tablas con atajos claros y resuelve misiones paso a paso junto a Ku.',
    primaryBtnClass:
      'bg-[#58527A] hover:bg-[#454063] text-white border-b-[3px] border-[#35304D] active:border-b-0 active:translate-y-[2px]',
    secondaryBtnClass:
      'bg-white hover:bg-[#F0EFF6] text-[#454063] border border-[#DCD9EA] border-b-[3px] border-b-[#B8B2D1] active:border-b active:translate-y-[2px]',
    cardSurfaceClass: 'bg-white border border-[#DCD9EA]',
    cardHoverClass: 'hover:border-[#58527A] hover:-translate-y-0.5',
    useMissionGrid: true,
    tactileButtons: true,
    companionCompact: false,
    accentHex: '#58527A',
  },
  constructores: {
    trackId: 'constructores',
    modeLabel: 'Las montañas de Ku · Taller (11–13 años)',
    pageBgClass: 'bg-[#F5F4F8] blueprint-subtle-bg',
    heroTitle: 'Construye ideas matemáticas tocándolas, no memorizándolas',
    heroSubtitle:
      'Trastea en el taller interactivo, conecta álgebra, geometría y finanzas con retos reales y sube de nivel codo a codo con Ku.',
    primaryBtnClass:
      'bg-[#58527A] hover:bg-[#454063] text-white border-b-[3px] border-[#35304D] active:border-b-0 active:translate-y-[2px]',
    secondaryBtnClass:
      'bg-white hover:bg-[#F0EFF6] text-slate-800 border border-[#DCD9EA] border-b-[3px] border-b-[#B8B2D1] active:border-b active:translate-y-[2px]',
    cardSurfaceClass: 'bg-white border border-[#DCD9EA]',
    cardHoverClass: 'hover:border-[#58527A] hover:-translate-y-0.5',
    useMissionGrid: true,
    tactileButtons: true,
    companionCompact: false,
    accentHex: '#58527A',
  },
  estrategas: {
    trackId: 'estrategas',
    modeLabel: 'Las montañas de Ku · Laboratorio (14–16 años)',
    pageBgClass: 'bg-[#F6F5F9] math-grid-bg',
    heroTitle: 'Entiende las matemáticas tocándolas, no memorizándolas',
    heroSubtitle:
      'Experimenta en laboratorios visuales, entrena con ejercicios infinitos sin presión y desmonta retos avanzados junto a Ku.',
    primaryBtnClass: 'bg-[#58527A] hover:bg-[#454063] text-white',
    secondaryBtnClass:
      'bg-white hover:bg-[#F0EFF6] text-slate-700 hover:text-slate-900 border border-[#DCD9EA]',
    cardSurfaceClass: 'bg-white border border-[#DCD9EA]',
    cardHoverClass: 'hover:border-[#58527A]',
    useMissionGrid: false,
    tactileButtons: false,
    companionCompact: true,
    accentHex: '#58527A',
  },
};

export function getStageTheme(trackId: AgeTrackId): StageTheme {
  return STAGE_THEMES[trackId];
}

export interface BranchVisual {
  category: BranchCategory;
  iconBgClass: string;
  iconColorClass: string;
  barClass: string;
  ctaClass: string;
  softTintClass: string;
  label: string;
}

export const BRANCH_VISUALS: Record<BranchCategory, BranchVisual> = {
  numeros: {
    category: 'numeros',
    iconBgClass: 'bg-[#F0EFF6]',
    iconColorClass: 'text-[#4B456B]',
    barClass: 'bg-[#58527A]',
    ctaClass: 'bg-[#58527A] hover:bg-[#454063] border-b-[3px] border-[#35304D]',
    softTintClass: 'bg-[#F0EFF6]/65',
    label: 'Números',
  },
  'medidas-geometria': {
    category: 'medidas-geometria',
    iconBgClass: 'bg-[#FAF3E6]',
    iconColorClass: 'text-[#965414]',
    barClass: 'bg-[#B4691E]',
    ctaClass: 'bg-[#B4691E] hover:bg-[#945414] border-b-[3px] border-[#73410F]',
    softTintClass: 'bg-[#FAF3E6]/65',
    label: 'Medidas y geometría',
  },
  'algebra-funciones': {
    category: 'algebra-funciones',
    iconBgClass: 'bg-[#EBF6F6]',
    iconColorClass: 'text-[#0B6870]',
    barClass: 'bg-[#0F7E86]',
    ctaClass: 'bg-[#0F7E86] hover:bg-[#0B636A] border-b-[3px] border-[#07484D]',
    softTintClass: 'bg-[#EBF6F6]/65',
    label: 'Álgebra, datos y código',
  },
  problemas: {
    category: 'problemas',
    iconBgClass: 'bg-[#F2F5EA]',
    iconColorClass: 'text-[#3F5F22]',
    barClass: 'bg-[#4B6E2A]',
    ctaClass: 'bg-[#4B6E2A] hover:bg-[#3B5720] border-b-[3px] border-[#2C4217]',
    softTintClass: 'bg-[#F2F5EA]/65',
    label: 'Problemas y retos',
  },
};

export function getBranchVisual(category: BranchCategory): BranchVisual {
  return BRANCH_VISUALS[category];
}

export function getMasteryStars(mastery: number): 0 | 1 | 2 | 3 {
  if (mastery >= 95) return 3;
  if (mastery >= 70) return 2;
  if (mastery >= 35) return 1;
  return 0;
}

export function getCompanionHomeLines(companionId: CompanionId, studentName: string): string[] {
  const who = studentName.trim() && studentName.trim() !== 'Estudiante' ? `, ${studentName.trim()}` : '';
  if (companionId === 'kibo-mini') {
    return [
      `¡Hola${who}! Soy Ku, tu guardián de las matemáticas. Elige una misión y la descubrimos paso a paso.`,
      '¡Oye, qué truco descubrí! Para hacer 7 × 8 sin liarte, piensa en 5 × 8 (40) y súmale 2 × 8 (16). ¡Da 56 al vuelo!',
      'Si una idea todavía no encaja, podemos probarla en el laboratorio y mirar qué cambia.',
      '¿Probamos hoy el Mapa del Tesoro o vamos a por 3 estrellas en las tablas? ¡Tú mandas!',
    ];
  }
  if (companionId === 'kibo-taller') {
    return [
      `¡Hola${who}! Soy Ku. El taller está listo: ¿probamos la balanza, las proporciones o la criptografía?`,
      'Truco que siempre me salva: antes de echar cuentas, calcula a ojo por dónde debería andar el resultado.',
      'Si un problema parece un lío, saca cuánto vale 1 unidad primero. Casi siempre desbloquea todo el circuito.',
      'Cuando algo no me cuadra, me meto al laboratorio visual a mover piezas hasta que hace clic.',
    ];
  }
  return [
    `Qué tal${who}, soy Ku. Vamos a explorar estos retos y comprobar cada estrategia con calma.`,
    'Un buen atajo en álgebra y funciones es probar con un caso límite o un contraejemplo rápido antes de darlo por bueno.',
    'Si te apetece cambiar de ritmo, el Taller de 8 formatos tiene retos de detectar fallos y modelizar casos reales.',
    'Puedes abrir el Mapa M01–M18 para ir directo al tema que te interese sin rodeos.',
  ];
}

export interface CompanionPracticeReaction {
  mood: MascotMood;
  headline: string;
  message: string;
}

export function getCompanionPracticeReaction(params: {
  companionId: CompanionId;
  feedbackStatus: 'correct' | 'incorrect' | null;
  hintLevel: 0 | 1 | 2;
  currentStreak: number;
  sessionFinished: boolean;
  sessionCorrect: number;
  sessionTotal: number;
}): CompanionPracticeReaction {
  const {
    companionId,
    feedbackStatus,
    hintLevel,
    currentStreak,
    sessionFinished,
    sessionCorrect,
    sessionTotal,
  } = params;

  if (sessionFinished) {
    if (sessionCorrect >= sessionTotal - 1) {
      if (companionId === 'kibo-mini') {
        return {
          mood: 'celebrate',
          headline: '¡Choca esos cinco!',
          message: `¡Qué pasada! Acertaste ${sessionCorrect} de ${sessionTotal}. ¡Hacemos un equipazo! ¿Subimos el nivel o vamos al laboratorio?`,
        };
      }
      if (companionId === 'kibo-taller') {
        return {
          mood: 'celebrate',
          headline: '¡Circuito superado!',
          message: `¡Brutal! ${sessionCorrect} de ${sessionTotal} resueltos con soltura. Cuando quieras subimos la dificultad.`,
        };
      }
      return {
        mood: 'celebrate',
        headline: 'Buena partida',
        message: `${sessionCorrect} de ${sessionTotal} limpios y al grano. Si quieres más caña, sube de nivel en la siguiente.`,
      };
    }

    if (companionId === 'kibo-mini') {
      return {
        mood: 'happy',
        headline: '¡Buen calentamiento juntos!',
        message: `Sacamos ${sessionCorrect} de ${sessionTotal}. En la siguiente tanda nos salen todos aún más fácil, ya verás.`,
      };
    }
    if (companionId === 'kibo-taller') {
      return {
        mood: 'happy',
        headline: 'Buen rodaje en el taller',
        message: `Resolvimos ${sessionCorrect} de ${sessionTotal}. Otra tanda corta y los trucos se quedan grabados.`,
      };
    }
    return {
      mood: 'happy',
      headline: 'Buen entrenamiento',
      message: `${sessionCorrect} de ${sessionTotal}. Ya tienes calados los fallos típicos; la próxima ronda cae entera.`,
    };
  }

  if (feedbackStatus === 'correct') {
    if (currentStreak >= 5) {
      if (companionId === 'kibo-mini') {
        return {
          mood: 'celebrate',
          headline: `¡${currentStreak} seguidas! ¡Qué racha!`,
          message: 'Has conectado muy bien los pasos. Puedes seguir o hacer una pausa cuando quieras.',
        };
      }
      if (companionId === 'kibo-taller') {
        return {
          mood: 'celebrate',
          headline: `¡Racha x${currentStreak} a tope!`,
          message: 'Tus cálculos van como un reloj. ¡A ver hasta dónde llevamos esta racha!',
        };
      }
      return {
        mood: 'celebrate',
        headline: `Racha de ${currentStreak} · Imparable`,
        message: 'Vas con el pulso fino. Sin bajar el ritmo, a por el siguiente.',
      };
    }

    if (companionId === 'kibo-mini') {
      return {
        mood: 'celebrate',
        headline: '¡Boom! ¡Acertaste!',
        message: '¡Qué buena! Lo pillaste enseguida. ¿Vamos a por el siguiente reto?',
      };
    }
    if (companionId === 'kibo-taller') {
      return {
        mood: 'celebrate',
        headline: '¡Pieza encajada!',
        message: 'Clavado a la primera. Échale un ojo rápido al porqué y seguimos.',
      };
    }
    return {
      mood: 'celebrate',
      headline: 'Buena jugada',
      message: 'Exacto y sin rodeos. Vamos a por el siguiente.',
    };
  }

  if (feedbackStatus === 'incorrect') {
    if (companionId === 'kibo-mini') {
      return {
        mood: 'thinking',
        headline: '¡Uff, casi!',
        message: 'Vamos a revisar el paso de abajo. Equivocarse también nos ayuda a descubrir cómo funciona.',
      };
    }
    if (companionId === 'kibo-taller') {
      return {
        mood: 'thinking',
        headline: 'Pequeño bug detectado',
        message: 'No pasa nada, depurarlo es parte del juego. Mira dónde cambió el resultado y a por el próximo.',
      };
    }
    return {
      mood: 'thinking',
      headline: 'Este tenía trampa',
      message: 'Fíjate en el paso clave de abajo para cazar el giro; el siguiente ya no se escapa.',
    };
  }

  if (hintLevel >= 1) {
    if (companionId === 'kibo-mini') {
      return {
        mood: 'thinking',
        headline: `¡Pista ${hintLevel} al rescate!`,
        message: '¡Buena idea! Vamos a mirar el dibujo con esta pista a ver si cazamos el número.',
      };
    }
    if (companionId === 'kibo-taller') {
      return {
        mood: 'thinking',
        headline: `Pista ${hintLevel} en pantalla`,
        message: 'Con este dato ya tenemos medio montaje hecho. Pruébalo sin prisa.',
      };
    }
    return {
      mood: 'thinking',
      headline: `Pista ${hintLevel} abierta`,
      message: 'Usa esa idea como palanca sobre el esquema y lánzate a por la respuesta.',
    };
  }

  if (companionId === 'kibo-mini') {
    return {
      mood: 'happy',
      headline: 'Ku está contigo',
      message: 'Mira el dibujo conmigo sin prisa. Si se complica, pedimos una pista y listo.',
    };
  }
  if (companionId === 'kibo-taller') {
    return {
      mood: 'happy',
      headline: 'Ku en modo equipo',
      message: 'Echa un vistazo al diagrama y prueba tu idea. Si se atasca, tiramos de pista.',
    };
  }
  return {
    mood: 'happy',
    headline: 'A tu ritmo · Ku',
    message: 'Analiza el esquema con calma; si hace falta, abrimos una pista y lo sacamos.',
  };
}

// ===================== INTERACTIVE KIBO BONDING SYSTEM =====================

export type KiboAccessoryId =
  | 'ninguno'
  | 'panuelo-explorador'
  | 'gafas-taller'
  | 'banda-ninja'
  | 'corona-estelar'
  | 'capa-polimata';

export interface KiboAccessory {
  id: KiboAccessoryId;
  name: string;
  shortTag: string;
  unlockHint: string;
  badgeBgClass: string;
  badgeTextClass: string;
}

export const KIBO_ACCESSORIES: KiboAccessory[] = [
  {
    id: 'ninguno',
    name: 'Estilo Clásico',
    shortTag: 'Original',
    unlockHint: 'Disponible desde el primer día',
    badgeBgClass: 'bg-slate-100',
    badgeTextClass: 'text-slate-700',
  },
  {
    id: 'panuelo-explorador',
    name: 'Pañuelo Explorador',
    shortTag: 'Explorador',
    unlockHint: 'Choca los cinco con Ku 2 veces o supera 1 juego',
    badgeBgClass: 'bg-amber-100',
    badgeTextClass: 'text-amber-900',
  },
  {
    id: 'gafas-taller',
    name: 'Gafas de Inventor',
    shortTag: 'Inventor',
    unlockHint: 'Resuelve 1 reto express de Ku o explora 2 laboratorios',
    badgeBgClass: 'bg-teal-100',
    badgeTextClass: 'text-teal-900',
  },
  {
    id: 'banda-ninja',
    name: 'Cinta Ninja Mental',
    shortTag: 'Ninja',
    unlockHint: 'Resuelve 5 ejercicios o alcanza 100 XP',
    badgeBgClass: 'bg-blue-100',
    badgeTextClass: 'text-blue-900',
  },
  {
    id: 'corona-estelar',
    name: 'Corona de Estrellas',
    shortTag: 'Estelar',
    unlockHint: 'Consigue al menos 6 estrellas en videojuegos 2D',
    badgeBgClass: 'bg-violet-100',
    badgeTextClass: 'text-violet-900',
  },
  {
    id: 'capa-polimata',
    name: 'Capa de Polímata',
    shortTag: 'Polímata',
    unlockHint: 'Alcanza 350 XP en Ábaco Vivo',
    badgeBgClass: 'bg-emerald-100',
    badgeTextClass: 'text-emerald-900',
  },
];

export interface KiboQuickRiddle {
  id: string;
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  celebration: string;
  nudge: string;
}

export const KIBO_QUICK_RIDDLES: Record<CompanionId, KiboQuickRiddle[]> = {
  'kibo-mini': [
    {
      id: 'mini-r1',
      question: 'Truco de mago: ¿cuánto da 24 × 11 sin usar papel? (Mete 2+4 en medio)',
      options: ['264', '244', '284'],
      correctIndex: 0,
      celebration: '¡BOOM! 2 y 4 con el 6 en medio → 264. ¡Eres rapidísimo!',
      nudge: 'Pista de Ku: separa el 2 y el 4 y coloca su suma (2 + 4 = 6) justo en el centro.',
    },
    {
      id: 'mini-r2',
      question: 'Compro una brújula de 3,50 € y pago con un billete de 5 €. ¿Cuánto cambio me devuelven?',
      options: ['1,50 €', '2,50 €', '1,20 €'],
      correctIndex: 0,
      celebration: '¡Clavado! De 3,50 € a 4 € van 0,50 €, y hasta 5 € va 1 € más → 1,50 €.',
      nudge: 'Cuenta hacia arriba desde 3,50 €: +0,50 € llegas a 4 €, y +1 € llegas a 5 €.',
    },
    {
      id: 'mini-r3',
      question: 'Si 7 × 8 cuesta recordarlo, usa el truco «5, 6, 7, 8». ¿Cuánto es 7 × 8?',
      options: ['54', '56', '64'],
      correctIndex: 1,
      celebration: '¡Sííí! 56 = 7 × 8 (¡5, 6, 7, 8!). ¡Choca esos cinco!',
      nudge: 'Piensa en 5 × 8 = 40 y súmale 2 × 8 = 16 → 40 + 16 = 56.',
    },
    {
      id: 'mini-r4',
      question: 'Un jardín cuadrado tiene 6 m de lado. ¿Cuántos metros de valla (perímetro) necesita?',
      options: ['24 m', '36 m', '12 m'],
      correctIndex: 0,
      celebration: '¡Arquitecto top! 4 lados × 6 m = 24 m de valla (y 36 m² de césped dentro).',
      nudge: 'El perímetro rodea los 4 lados iguales: 6 + 6 + 6 + 6.',
    },
  ],
  'kibo-taller': [
    {
      id: 'taller-r1',
      question: 'Estás en la planta −3 del ascensor y subes 7 pisos. ¿En qué planta bajas?',
      options: ['Planta +4', 'Planta −10', 'Planta +3'],
      correctIndex: 0,
      celebration: '¡Circuito limpio! De −3 a 0 subes 3 pisos, y los 4 restantes te llevan a +4.',
      nudge: 'Visualiza la recta vertical: desde −3 necesitas 3 pisos para llegar al 0 y aún te quedan 4.',
    },
    {
      id: 'taller-r2',
      question: 'En la balanza tienes 2x + 4 = 18. ¿Cuánto pesa cada caja x?',
      options: ['x = 7', 'x = 11', 'x = 9'],
      correctIndex: 0,
      celebration: '¡Exacto! Quitas 4 en ambos platillos (2x = 14) y divides entre 2 → x = 7.',
      nudge: 'Primero resta 4 a los dos lados (queda 2x = 14) y luego reparte en 2 partes iguales.',
    },
    {
      id: 'taller-r3',
      question: '¿Qué número es el ÚNICO primo que también es par?',
      options: ['El 2', 'El 4', 'Ninguno'],
      correctIndex: 0,
      celebration: '¡Bien cazado! El 2 solo se divide entre 1 y 2; todos los demás pares son múltiplos de 2.',
      nudge: 'Comprueba los divisores de 2: únicamente 1 y 2.',
    },
    {
      id: 'taller-r4',
      question: 'Jerarquía PEMDAS: ¿cuánto vale 3 + 4 × 5?',
      options: ['35', '23', '27'],
      correctIndex: 1,
      celebration: '¡Sin caer en la trampa! Primero 4 × 5 = 20, y después 3 + 20 = 23.',
      nudge: 'La multiplicación tiene prioridad sobre la suma: calcula primero 4 × 5.',
    },
  ],
  'kibo-pro': [
    {
      id: 'pro-r1',
      question: 'Cálculo mental veloz: ¿cuánto es el 16% de 25? (Truco: gíralo a 25% de 16)',
      options: ['4', '6', '2,5'],
      correctIndex: 0,
      celebration: '¡Limpio! Por simetría porcentual, 16% de 25 = 25% de 16 = 16 ÷ 4 = 4.',
      nudge: 'Recuerda que a% de b siempre equivale a b% de a: calcula un cuarto (25%) de 16.',
    },
    {
      id: 'pro-r2',
      question: 'En una lista ordenada de 64 nombres, ¿cuántos pasos máximos tarda la búsqueda binaria?',
      options: ['6 pasos (2⁶ = 64)', '32 pasos', '16 pasos'],
      correctIndex: 0,
      celebration: '¡Potencias de 2 al mando! Dividiendo por la mitad: 64→32→16→8→4→2→1 en 6 pasos.',
      nudge: 'Cuenta cuántas veces puedes dividir 64 entre 2 hasta llegar a 1.',
    },
    {
      id: 'pro-r3',
      question: 'Si 1 000 € crecen un 10% anual compuesto durante 2 años, ¿cuánto tienes al final?',
      options: ['1 200 €', '1 210 €', '1 110 €'],
      correctIndex: 1,
      celebration: '¡Preciso! Año 1: 1 100 €; Año 2: 1 100 × 1,10 = 1 210 €.',
      nudge: 'El segundo año el 10% se aplica sobre 1 100 €, no sobre los 1 000 € iniciales.',
    },
  ],
};

export interface KiboFriendshipInfo {
  level: number;
  title: string;
  points: number;
  nextThreshold: number;
  progressPercent: number;
}

const FRIENDSHIP_TITLES = [
  'Recién conocidos',
  'Compis de mesa',
  'Dúo curioso',
  'Equipo de expedición',
  'Socios del taller',
  'Alianza imbatible',
  'Mejores amigos del Ábaco',
];

export function getKiboFriendshipInfo(points: number): KiboFriendshipInfo {
  const safe = Math.max(0, Math.floor(points));
  const step = 12;
  const level = Math.min(FRIENDSHIP_TITLES.length, Math.floor(safe / step) + 1);
  const base = (level - 1) * step;
  const nextThreshold = level * step;
  const progressPercent =
    level >= FRIENDSHIP_TITLES.length
      ? 100
      : Math.min(100, Math.round(((safe - base) / step) * 100));
  return {
    level,
    title: FRIENDSHIP_TITLES[level - 1],
    points: safe,
    nextThreshold,
    progressPercent,
  };
}

export function getKiboHighFiveReaction(
  companionId: CompanionId,
  highFives: number,
  studentName: string
): string {
  const who = studentName.trim() && studentName.trim() !== 'Estudiante' ? `, ${studentName.trim()}` : '';
  const miniLines = [
    `¡Choca esos cinco${who}! Un paso más en el camino.`,
    `¡Choque #${highFives}! Contigo las mates parecen un videojuego.`,
    `¡Buen equipo${who}! ¿Vamos a por una misión o un reto express?`,
  ];
  const tallerLines = [
    `¡Choque de taller #${highFives}${who}! Listos para descubrir algo nuevo.`,
    `¡Bien ahí${who}! Entre los dos no se resiste ni una ecuación.`,
    `¡Choca esos cinco! Si te atreves, prueba el reto express de aquí abajo.`,
  ];
  const proLines = [
    `Choque #${highFives}${who}. Buena energía para desmontar el siguiente bloque.`,
    `¡Puño arriba${who}! Ritmo constante y cabeza fría.`,
    `Equipo sincronizado${who}. ¿Le damos a un reto rápido o abrimos un tema?`,
  ];
  const pool =
    companionId === 'kibo-mini'
      ? miniLines
      : companionId === 'kibo-taller'
      ? tallerLines
      : proLines;
  return pool[(Math.max(1, highFives) - 1) % pool.length];
}
