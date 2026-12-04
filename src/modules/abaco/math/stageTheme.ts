import { AgeTrackId, BranchCategory } from './curriculum';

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

export const COMPANIONS: Record<CompanionId, CompanionProfile> = {
  'kibo-mini': {
    id: 'kibo-mini',
    defaultTrackId: 'exploradores',
    name: 'Kibo',
    stageName: 'Kibo Mini',
    shortLabel: 'Mini',
    speciesLabel: 'Etapa Explorador',
    roleLabel: 'Tu amigo de aventuras',
    ageRange: '8–10 años',
    accentHex: '#EA580C',
    images: {
      happy: '/src/assets/images/kibo_mini_happy_1796197372072.jpg',
      celebrate: '/src/assets/images/kibo_mini_celebrate_1796197371774.jpg',
      thinking: '/src/assets/images/kibo_mini_happy_1796197372072.jpg',
    },
    altText: {
      happy: 'Kibo Mini, versión pequeña y redondita del robot Kibo con pañuelo amarillo saludando con una gran sonrisa',
      celebrate: 'Kibo Mini saltando de alegría con pañuelo amarillo y estrellas de colores a su alrededor',
      thinking: 'Kibo Mini atento y curioso mirando el reto contigo para buscar una pista juntos',
    },
  },
  'kibo-taller': {
    id: 'kibo-taller',
    defaultTrackId: 'constructores',
    name: 'Kibo',
    stageName: 'Kibo Taller',
    shortLabel: 'Taller',
    speciesLabel: 'Etapa Taller',
    roleLabel: 'Tu compa de taller',
    ageRange: '11–13 años',
    accentHex: '#0F766E',
    images: {
      happy: '/src/assets/images/companion_kibo_happy_1796196631809.jpg',
      celebrate: '/src/assets/images/companion_kibo_celebrate_1796196635019.jpg',
      thinking: '/src/assets/images/companion_kibo_happy_1796196631809.jpg',
    },
    altText: {
      happy: 'Kibo Taller, versión intermedia del robot Kibo con acabado verde azulado, ojos sonrientes y lápiz de taller',
      celebrate: 'Kibo Taller celebrando con las manos en alto y chispas doradas sobre sus antenas',
      thinking: 'Kibo Taller analizando el problema a tu lado para depurar el siguiente paso',
    },
  },
  'kibo-pro': {
    id: 'kibo-pro',
    defaultTrackId: 'estrategas',
    name: 'Kibo',
    stageName: 'Kibo Pro',
    shortLabel: 'Pro',
    speciesLabel: 'Etapa Estratega',
    roleLabel: 'Tu compi de retos',
    ageRange: '14–16 años',
    accentHex: '#2563EB',
    images: {
      happy: '/src/assets/images/kibo_pro_happy_1796197374204.jpg',
      celebrate: '/src/assets/images/kibo_pro_happy_1796197374204.jpg',
      thinking: '/src/assets/images/kibo_pro_happy_1796197374204.jpg',
    },
    altText: {
      happy: 'Kibo Pro, versión más mayor y estilizada del robot Kibo con visor moderno y media sonrisa relajada',
      celebrate: 'Kibo Pro celebrando contigo el reto resuelto con energía positiva',
      thinking: 'Kibo Pro observando el esquema contigo para detectar el paso clave',
    },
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
    modeLabel: 'Modo Aventura · 8–10 años',
    pageBgClass: 'bg-[#FFFBF2] paper-dots-bg',
    heroTitle: 'Aprende matemáticas jugando, descubriendo trucos y superando misiones',
    heroSubtitle:
      'Explora laboratorios coloridos, domina las tablas con atajos divertidos y resuelve misiones paso a paso junto a Kibo.',
    primaryBtnClass:
      'bg-[#2563EB] hover:bg-[#1D4ED8] text-white border-b-[3px] border-[#1E40AF] active:border-b-0 active:translate-y-[2px]',
    secondaryBtnClass:
      'bg-[#FFF7ED] hover:bg-[#FFEDD5] text-[#9A3412] border border-[#FDBA74] border-b-[3px] border-b-[#EA580C] active:border-b active:translate-y-[2px]',
    cardSurfaceClass: 'bg-white border-2 border-[#EEDFC8]',
    cardHoverClass: 'hover:border-[#F59E0B] hover:-translate-y-0.5',
    useMissionGrid: true,
    tactileButtons: true,
    companionCompact: false,
    accentHex: '#EA580C',
  },
  constructores: {
    trackId: 'constructores',
    modeLabel: 'Modo Taller · 11–13 años',
    pageBgClass: 'bg-[#F4F8FC] blueprint-subtle-bg',
    heroTitle: 'Construye ideas matemáticas tocándolas, no memorizándolas',
    heroSubtitle:
      'Trastea en el taller interactivo, conecta álgebra, geometría y finanzas con retos reales y sube de nivel codo a codo con Kibo.',
    primaryBtnClass:
      'bg-[#0F766E] hover:bg-[#115E59] text-white border-b-[3px] border-[#134E4A] active:border-b-0 active:translate-y-[2px]',
    secondaryBtnClass:
      'bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 border-b-[3px] border-b-slate-400 active:border-b active:translate-y-[2px]',
    cardSurfaceClass: 'bg-white border border-slate-200/90',
    cardHoverClass: 'hover:border-[#0F766E] hover:-translate-y-0.5',
    useMissionGrid: true,
    tactileButtons: true,
    companionCompact: false,
    accentHex: '#0F766E',
  },
  estrategas: {
    trackId: 'estrategas',
    modeLabel: 'Modo Laboratorio · 14–16 años',
    pageBgClass: 'bg-[#F8FAFC]',
    heroTitle: 'Entiende las matemáticas tocándolas, no memorizándolas',
    heroSubtitle:
      'Experimenta en laboratorios visuales, entrena con ejercicios infinitos sin presión y desmonta retos avanzados junto a Kibo.',
    primaryBtnClass: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white',
    secondaryBtnClass:
      'bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200',
    cardSurfaceClass: 'bg-white border border-slate-200',
    cardHoverClass: 'hover:border-slate-300',
    useMissionGrid: false,
    tactileButtons: false,
    companionCompact: true,
    accentHex: '#2563EB',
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
    iconBgClass: 'bg-blue-100/90',
    iconColorClass: 'text-[#1D4ED8]',
    barClass: 'bg-[#2563EB]',
    ctaClass: 'bg-[#2563EB] hover:bg-[#1D4ED8] border-b-[3px] border-[#1E40AF]',
    softTintClass: 'bg-blue-50/55',
    label: 'Números',
  },
  'medidas-geometria': {
    category: 'medidas-geometria',
    iconBgClass: 'bg-orange-100/90',
    iconColorClass: 'text-[#C2410C]',
    barClass: 'bg-[#EA580C]',
    ctaClass: 'bg-[#EA580C] hover:bg-[#C2410C] border-b-[3px] border-[#9A3412]',
    softTintClass: 'bg-orange-50/55',
    label: 'Medidas y geometría',
  },
  'algebra-funciones': {
    category: 'algebra-funciones',
    iconBgClass: 'bg-violet-100/90',
    iconColorClass: 'text-[#6D28D9]',
    barClass: 'bg-[#7C3AED]',
    ctaClass: 'bg-[#7C3AED] hover:bg-[#6D28D9] border-b-[3px] border-[#5B21B6]',
    softTintClass: 'bg-violet-50/55',
    label: 'Álgebra, datos y código',
  },
  problemas: {
    category: 'problemas',
    iconBgClass: 'bg-emerald-100/90',
    iconColorClass: 'text-[#047857]',
    barClass: 'bg-[#059669]',
    ctaClass: 'bg-[#059669] hover:bg-[#047857] border-b-[3px] border-[#065F46]',
    softTintClass: 'bg-emerald-50/55',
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
      `¡Eh${who}! Soy Kibo. ¿Nos echamos una misión juntos? Si algún reto se atasca, lo desciframos a medias.`,
      '¡Oye, qué truco descubrí! Para hacer 7 × 8 sin liarte, piensa en 5 × 8 (40) y súmale 2 × 8 (16). ¡Da 56 al vuelo!',
      'A mí también se me cruzan los cables a veces, ¿eh? Lo guay es trastear en el laboratorio hasta ver cómo encaja todo.',
      '¿Probamos hoy el Mapa del Tesoro o vamos a por 3 estrellas en las tablas? ¡Tú mandas!',
    ];
  }
  if (companionId === 'kibo-taller') {
    return [
      `¡Ey${who}! Ya crecimos un poco y tengo el taller encendido: ¿trasteamos con la balanza, proporciones o criptografía?`,
      'Truco que siempre me salva: antes de echar cuentas, calcula a ojo por dónde debería andar el resultado.',
      'Si un problema parece un lío, saca cuánto vale 1 unidad primero. Casi siempre desbloquea todo el circuito.',
      'Cuando algo no me cuadra, me meto al laboratorio visual a mover piezas hasta que hace clic.',
    ];
  }
  return [
    `Qué tal${who}, soy Kibo en modo Pro. Cero sermones: vamos a desmontar estos retos como si fueran acertijos de ingeniería.`,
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
          message: '¡Uau, mis antenas echan chispas! No fallas ni una, ¡sigue así!',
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
        message: 'A mí este también me habría liado los cables. Mira el truco aquí abajo conmigo y en el siguiente nos desquitamos.',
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
      headline: 'Kibo está contigo',
      message: 'Mira el dibujo conmigo sin prisa. Si se complica, pedimos una pista y listo.',
    };
  }
  if (companionId === 'kibo-taller') {
    return {
      mood: 'happy',
      headline: 'Kibo en modo equipo',
      message: 'Echa un vistazo al diagrama y prueba tu idea. Si se atasca, tiramos de pista.',
    };
  }
  return {
    mood: 'happy',
    headline: 'A tu ritmo · Kibo Pro',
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
    unlockHint: 'Choca los cinco con Kibo 2 veces o supera 1 juego',
    badgeBgClass: 'bg-amber-100',
    badgeTextClass: 'text-amber-900',
  },
  {
    id: 'gafas-taller',
    name: 'Gafas de Inventor',
    shortTag: 'Inventor',
    unlockHint: 'Resuelve 1 reto express de Kibo o explora 2 laboratorios',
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
      nudge: 'Pista de Kibo: separa el 2 y el 4 y coloca su suma (2 + 4 = 6) justo en el centro.',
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
    `¡PLAF! ¡Choca esos cinco${who}! Mis antenas ya brillan al 100%.`,
    `¡Choque #${highFives}! Contigo las mates parecen un videojuego.`,
    `¡Bip-bop de alegría${who}! ¿Vamos a por una misión o un reto express?`,
  ];
  const tallerLines = [
    `¡Choque de taller #${highFives}${who}! Engranajes calibrados y listos.`,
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
