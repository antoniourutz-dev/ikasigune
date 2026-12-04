/**
 * Pure, deterministic & testable math-game engines for World 3:
 * La Estación Orbital (Estrategas · 14–16 años) — 4 high-craft 2D games:
 *   1. Cañón Parabólico (Funciones cuadráticas: vértice, abertura y raíces)
 *   2. Láser de Pitágoras (Pitágoras, catetos, hipotenusa y trigonometría básica)
 *   3. Reactor de Sistemas (Sistemas lineales 2×2, pendiente m, ordenada b e intersección)
 *   4. Órbita de Probabilidad (Probabilidad simple, compuesta, complementaria y combinatoria)
 */

// ---------------------------------------------------------------------------
// 1. Cañón Parabólico (Quadratic Trajectory Artillery)
//    y(x) = -a * (x - h)^2 + k   with x in [0, 10], y in [0, 8]
// ---------------------------------------------------------------------------

export interface ParabolicRing {
  x: number;
  y: number;
}

export interface ParabolicObstacle {
  x: number;
  yMin: number;
  yMax: number;
}

export interface ParabolicMission {
  id: string;
  sectorNumber: number;
  title: string;
  conceptTag: string;
  storyPrompt: string;
  launchX: number;
  launchY: number;
  targetX: number;
  targetY: number;
  /** Exact reference parabola that threads launch, rings, and target */
  solutionA: number; // positive opening magnitude in y = -a(x - h)^2 + k
  solutionH: number;
  solutionK: number;
  /** Initial slider/handle values so the player actively tunes the curve */
  initialA: number;
  initialH: number;
  initialK: number;
  /** Whether the player must also tune opening 'a' (false in early sectors) */
  allowAdjustA: boolean;
  rings: ParabolicRing[];
  obstacle?: ParabolicObstacle;
  hint: string;
}

export const PARABOLIC_A_OPTIONS = [0.125, 0.25, 0.5, 1] as const;

export function evaluateParabolaY(x: number, a: number, h: number, k: number): number {
  return -a * (x - h) * (x - h) + k;
}

export function formatParabolaFormula(a: number, h: number, k: number): string {
  const aStr =
    Math.abs(a - 1) < 1e-6
      ? '−'
      : Math.abs(a - 0.5) < 1e-6
      ? '−0.5'
      : Math.abs(a - 0.25) < 1e-6
      ? '−0.25'
      : `−${Number(a.toFixed(3))}`;
  const hPart = h === 0 ? 'x²' : `(x − ${h})²`;
  const kPart = k === 0 ? '' : k > 0 ? ` + ${k}` : ` − ${Math.abs(k)}`;
  return `y = ${aStr}${hPart}${kPart}`;
}

export interface ParabolaShotEvaluation {
  hitTarget: boolean;
  hitObstacle: boolean;
  ringsCollected: number;
  totalRings: number;
  missDistance: number;
  yAtTarget: number;
  yAtLaunch: number;
  feedback: string;
}

export function evaluateParabolaShot(
  mission: ParabolicMission,
  a: number,
  h: number,
  k: number
): ParabolaShotEvaluation {
  const yAtTarget = evaluateParabolaY(mission.targetX, a, h, k);
  const yAtLaunch = evaluateParabolaY(mission.launchX, a, h, k);
  const missDistance = Math.abs(yAtTarget - mission.targetY);

  // Check obstacle collision along trajectory from launchX to targetX
  let hitObstacle = false;
  if (mission.obstacle) {
    const obs = mission.obstacle;
    const yAtObs = evaluateParabolaY(obs.x, a, h, k);
    if (yAtObs >= obs.yMin && yAtObs <= obs.yMax) {
      hitObstacle = true;
    }
  }

  let ringsCollected = 0;
  for (const ring of mission.rings) {
    const yr = evaluateParabolaY(ring.x, a, h, k);
    if (Math.abs(yr - ring.y) <= 0.55) {
      ringsCollected += 1;
    }
  }

  const launchAligned = Math.abs(yAtLaunch - mission.launchY) <= 0.65;
  const hitTarget = !hitObstacle && launchAligned && missDistance <= 0.48;

  if (hitObstacle) {
    return {
      hitTarget: false,
      hitObstacle: true,
      ringsCollected,
      totalRings: mission.rings.length,
      missDistance,
      yAtTarget,
      yAtLaunch,
      feedback: `¡La sonda chocó con el escudo orbital en x = ${mission.obstacle!.x}! Sube el vértice k para pasar por encima.`,
    };
  }

  if (!launchAligned) {
    return {
      hitTarget: false,
      hitObstacle: false,
      ringsCollected,
      totalRings: mission.rings.length,
      missDistance,
      yAtTarget,
      yAtLaunch,
      feedback: `Tu curva no sale del cañón en (${mission.launchX}, ${mission.launchY}): pasa por y = ${yAtLaunch.toFixed(1)}. Ajusta h, k o la abertura a.`,
    };
  }

  if (!hitTarget) {
    const dir = yAtTarget > mission.targetY ? 'demasiado alta' : 'demasiado baja';
    return {
      hitTarget: false,
      hitObstacle: false,
      ringsCollected,
      totalRings: mission.rings.length,
      missDistance,
      yAtTarget,
      yAtLaunch,
      feedback: `La sonda pasó ${dir} sobre x = ${mission.targetX} (y = ${yAtTarget.toFixed(1)} frente a ${mission.targetY}). ${mission.hint}`,
    };
  }

  return {
    hitTarget: true,
    hitObstacle: false,
    ringsCollected,
    totalRings: mission.rings.length,
    missDistance,
    yAtTarget,
    yAtLaunch,
    feedback:
      ringsCollected === mission.rings.length
        ? `¡Impacto perfecto con ${ringsCollected}/${mission.rings.length} anillos orbitales! Fórmula exacta: ${formatParabolaFormula(a, h, k)}.`
        : `¡Objetivo alcanzado con ${formatParabolaFormula(a, h, k)}!`,
  };
}

export const PARABOLIC_MISSIONS: ParabolicMission[] = [
  {
    id: 'parab-1',
    sectorNumber: 1,
    title: 'Arco Simétrico de Calibración',
    conceptTag: 'Vértice (h, k)',
    storyPrompt:
      'Coloca el vértice (h, k) justo a mitad de camino entre el cañón (1, 1) y la baliza (7, 1) con abertura a = 0.5.',
    launchX: 1,
    launchY: 1,
    targetX: 7,
    targetY: 1,
    solutionA: 0.5,
    solutionH: 4,
    solutionK: 5.5,
    initialA: 0.5,
    initialH: 3,
    initialK: 4,
    allowAdjustA: false,
    rings: [{ x: 4, y: 5.5 }],
    hint: 'Por simetría, h está justo en el punto medio de 1 y 7: h = 4. Como y(1) = -0.5(1−4)² + k = 1, despeja k = 5.5.',
  },
  {
    id: 'parab-2',
    sectorNumber: 2,
    title: 'Salto sobre el Escudo de Basura Espacial',
    conceptTag: 'Altura máxima k',
    storyPrompt:
      'Un panel orbital bloquea x = 5 entre y = 0 y y = 4.5. Ajusta (h, k) con a = 0.25 para salir de (1, 2) e impactar en (9, 2).',
    launchX: 1,
    launchY: 2,
    targetX: 9,
    targetY: 2,
    solutionA: 0.25,
    solutionH: 5,
    solutionK: 6,
    initialA: 0.25,
    initialH: 4,
    initialK: 4,
    allowAdjustA: false,
    rings: [
      { x: 3, y: 5 },
      { x: 7, y: 5 },
    ],
    obstacle: { x: 5, yMin: 0, yMax: 4.5 },
    hint: 'El eje de simetría entre x = 1 y x = 9 es h = 5. En x = 1: −0.25·(−4)² + k = 2 → −4 + k = 2 → k = 6.',
  },
  {
    id: 'parab-3',
    sectorNumber: 3,
    title: 'Curvatura Cerrada (Abertura a)',
    conceptTag: 'Coeficiente cuadrático a',
    storyPrompt:
      'Ahora puedes cambiar la abertura a. Lanza desde (2, 1) pasando por el vértice en (4, 5) para impactar la cápsula en (6, 1).',
    launchX: 2,
    launchY: 1,
    targetX: 6,
    targetY: 1,
    solutionA: 1,
    solutionH: 4,
    solutionK: 5,
    initialA: 0.25,
    initialH: 4,
    initialK: 4,
    allowAdjustA: true,
    rings: [{ x: 4, y: 5 }],
    obstacle: { x: 4, yMin: 0, yMax: 3.5 },
    hint: 'Con vértice (4, 5), en x = 2 la distancia horizontal es 2: −a·2² + 5 = 1 → 4a = 4 → a = 1.',
  },
  {
    id: 'parab-4',
    sectorNumber: 4,
    title: 'Satélite en Órbita Elevada',
    conceptTag: 'Trayectoria asimétrica',
    storyPrompt:
      'El blanco está más alto que el cañón: dispara desde (1, 1) hasta (7, 4) con abertura a = 0.25.',
    launchX: 1,
    launchY: 1,
    targetX: 7,
    targetY: 4,
    solutionA: 0.25,
    solutionH: 5,
    solutionK: 5,
    initialA: 0.25,
    initialH: 4,
    initialK: 6,
    allowAdjustA: true,
    rings: [{ x: 5, y: 5 }],
    hint: 'Prueba vértice en (5, 5) con a = 0.25: en x = 1 da −0.25(16)+5 = 1, y en x = 7 da −0.25(4)+5 = 4.',
  },
  {
    id: 'parab-5',
    sectorNumber: 5,
    title: 'Órbita Larga de Bajo Impulso',
    conceptTag: 'Parábola ancha (a = 0.125)',
    storyPrompt:
      'Cruza todo el sector desde (1, 1) hasta (9, 1) sorteando un muro en x = 5 (altura 2.5) con la abertura más ancha posible.',
    launchX: 1,
    launchY: 1,
    targetX: 9,
    targetY: 1,
    solutionA: 0.125,
    solutionH: 5,
    solutionK: 3,
    initialA: 0.5,
    initialH: 5,
    initialK: 5,
    allowAdjustA: true,
    rings: [
      { x: 5, y: 3 },
      { x: 7, y: 2.5 },
    ],
    obstacle: { x: 5, yMin: 0, yMax: 2.2 },
    hint: 'Con a = 0.125 y h = 5: −0.125·(1−5)² + k = 1 → −2 + k = 1 → k = 3.',
  },
  {
    id: 'parab-6',
    sectorNumber: 6,
    title: 'Núcleo Maestro del Relé',
    conceptTag: 'Síntesis cuadrática',
    storyPrompt:
      'Desafío final del sector: dispara desde (2, 1.5) hasta (8, 1.5) rozando el techo del anillo en (5, 6).',
    launchX: 2,
    launchY: 1.5,
    targetX: 8,
    targetY: 1.5,
    solutionA: 0.5,
    solutionH: 5,
    solutionK: 6,
    initialA: 0.25,
    initialH: 4,
    initialK: 4.5,
    allowAdjustA: true,
    rings: [
      { x: 5, y: 6 },
      { x: 7, y: 4 },
    ],
    obstacle: { x: 5, yMin: 0, yMax: 4.8 },
    hint: 'El centro entre 2 y 8 es h = 5. Con k = 6 y a = 0.5: en x = 2 da −0.5·9 + 6 = 1.5 ¡y en x = 8 también!',
  },
];

// ---------------------------------------------------------------------------
// 2. Láser de Pitágoras (Optical Right-Triangle & Trigonometry Deflector)
// ---------------------------------------------------------------------------

export interface PythagorasMission {
  id: string;
  sectorNumber: number;
  title: string;
  category: 'Hipotenusa' | 'Cateto oculto' | 'Trigonometría';
  prompt: string;
  /** Visual right triangle legs (normalized positive values for canvas scale) */
  legA: number; // horizontal base
  legB: number; // vertical height
  hypotenuse: number;
  labelA: string;
  labelB: string;
  labelC: string;
  angleLabel?: string;
  unknownSide: 'c' | 'b' | 'a';
  answer: number;
  unit: string;
  choices: number[];
  formulaNote: string;
  hint: string;
}

export const PYTHAGORAS_MISSIONS: PythagorasMission[] = [
  {
    id: 'pit-1',
    sectorNumber: 1,
    title: 'Relé Ternario 3–4–?',
    category: 'Hipotenusa',
    prompt:
      'El láser viaja 6 km al Este y 8 km al Norte hasta el prisma. ¿Cuál es la distancia directa (hipotenusa c) para el disparo directo?',
    legA: 6,
    legB: 8,
    hypotenuse: 10,
    labelA: '6 km',
    labelB: '8 km',
    labelC: 'c = ?',
    unknownSide: 'c',
    answer: 10,
    unit: 'km',
    choices: [10, 12, 14, 9],
    formulaNote: 'c = √(6² + 8²) = √(36 + 64) = √100 = 10 km',
    hint: 'Eleva ambos catetos al cuadrado (36 + 64 = 100) y calcula su raíz cuadrada.',
  },
  {
    id: 'pit-2',
    sectorNumber: 2,
    title: 'Corredor Óptico 5–12–?',
    category: 'Hipotenusa',
    prompt:
      'El espejo satélite está a 12 km en horizontal y 5 km de altura. Calcula la longitud exacta del haz diagonal.',
    legA: 12,
    legB: 5,
    hypotenuse: 13,
    labelA: '12 km',
    labelB: '5 km',
    labelC: 'c = ?',
    unknownSide: 'c',
    answer: 13,
    unit: 'km',
    choices: [13, 15, 17, 11],
    formulaNote: 'c = √(12² + 5²) = √(144 + 25) = √169 = 13 km',
    hint: '12² = 144 y 5² = 25. ¿Qué número multiplicado por sí mismo da 169?',
  },
  {
    id: 'pit-3',
    sectorNumber: 3,
    title: 'Despeje de Cateto Vertical',
    category: 'Cateto oculto',
    prompt:
      'El láser directo mide 15 km y la distancia horizontal al relé es de 9 km. ¿A qué altura (cateto b) flota el prisma?',
    legA: 9,
    legB: 12,
    hypotenuse: 15,
    labelA: '9 km',
    labelB: 'b = ?',
    labelC: '15 km',
    unknownSide: 'b',
    answer: 12,
    unit: 'km',
    choices: [12, 6, 10, 14],
    formulaNote: 'b = √(15² − 9²) = √(225 − 81) = √144 = 12 km',
    hint: 'Cuando buscas un cateto, RESTA los cuadrados: 15² − 9² = 225 − 81 = 144.',
  },
  {
    id: 'pit-4',
    sectorNumber: 4,
    title: 'Ángulo de 30° con Seno',
    category: 'Trigonometría',
    prompt:
      'El emisor apunta con un ángulo de 30° y dispara un haz de 20 km. Sabiendo que sen(30°) = 0.5, ¿qué altura alcanza el satélite?',
    legA: 17.3,
    legB: 10,
    hypotenuse: 20,
    labelA: 'Base',
    labelB: 'h = ?',
    labelC: '20 km',
    angleLabel: '30°',
    unknownSide: 'b',
    answer: 10,
    unit: 'km',
    choices: [10, 15, 5, 12],
    formulaNote: 'sen(30°) = opuesto / hipotenusa → h = 20 × 0.5 = 10 km',
    hint: 'El cateto opuesto es hipotenusa × sen(30°): la mitad de 20 km.',
  },
  {
    id: 'pit-5',
    sectorNumber: 5,
    title: 'Torre Óptica a 45° (Tangente)',
    category: 'Trigonometría',
    prompt:
      'Detectas un satélite a 14 km de base con elevación de 45° (tan 45° = 1). ¿Cuál es su altura exacta?',
    legA: 14,
    legB: 14,
    hypotenuse: 19.8,
    labelA: '14 km',
    labelB: 'h = ?',
    labelC: 'Haz',
    angleLabel: '45°',
    unknownSide: 'b',
    answer: 14,
    unit: 'km',
    choices: [14, 7, 28, 10],
    formulaNote: 'tan(45°) = opuesto / adyacente = 1 → h = 14 × 1 = 14 km',
    hint: 'Un triángulo rectángulo con ángulo de 45° es isósceles: sus dos catetos miden exactamente lo mismo.',
  },
  {
    id: 'pit-6',
    sectorNumber: 6,
    title: 'Escudo Largo 8–15–?',
    category: 'Cateto oculto',
    prompt:
      'Último relé de alta potencia: hipotenusa de 17 km y altura de 8 km. Calcula la base horizontal exacta (a) para cerrar el circuito.',
    legA: 15,
    legB: 8,
    hypotenuse: 17,
    labelA: 'a = ?',
    labelB: '8 km',
    labelC: '17 km',
    unknownSide: 'a',
    answer: 15,
    unit: 'km',
    choices: [15, 13, 14, 9],
    formulaNote: 'a = √(17² − 8²) = √(289 − 64) = √225 = 15 km',
    hint: '17² = 289 y 8² = 64. Su diferencia es 225, cuya raíz cuadrada exacta es 15.',
  },
];

// ---------------------------------------------------------------------------
// 3. Reactor de Sistemas (Twin-Beam Linear Systems 2×2)
//    y = m1*x + b1   and   y = m2*x + b2   on [-6..6] × [-6..6]
// ---------------------------------------------------------------------------

export interface SystemReactorMission {
  id: string;
  sectorNumber: number;
  title: string;
  mode: 'locate' | 'align-and-locate';
  eq1Label: string;
  eq2Label: string;
  m1: number;
  b1: number;
  m2: number;
  b2: number;
  /** Starting dial values for beam 2 in 'align-and-locate' missions */
  initialM2: number;
  initialB2: number;
  solutionX: number;
  solutionY: number;
  hint: string;
}

export const REACTOR_GRID_RANGE = 6;

export function formatLinearEquation(m: number, b: number): string {
  const mPart =
    m === 0
      ? ''
      : m === 1
      ? 'x'
      : m === -1
      ? '−x'
      : m < 0
      ? `−${Math.abs(m)}x`
      : `${m}x`;
  if (m === 0) return `y = ${b}`;
  if (b === 0) return `y = ${mPart}`;
  return b > 0 ? `y = ${mPart} + ${b}` : `y = ${mPart} − ${Math.abs(b)}`;
}

export function checkReactorLock(
  mission: SystemReactorMission,
  userM2: number,
  userB2: number,
  cursorX: number,
  cursorY: number
): { aligned: boolean; hit: boolean; feedback: string } {
  const aligned =
    mission.mode === 'locate' || (userM2 === mission.m2 && userB2 === mission.b2);
  if (!aligned) {
    return {
      aligned: false,
      hit: false,
      feedback: `Primero alinea el Haz Ámbar a ${mission.eq2Label} (ahora marca ${formatLinearEquation(userM2, userB2)}).`,
    };
  }
  const hit = cursorX === mission.solutionX && cursorY === mission.solutionY;
  if (hit) {
    return {
      aligned: true,
      hit: true,
      feedback: `¡Fusión estable en (${cursorX}, ${cursorY})! Ese punto cumple ambas ecuaciones a la vez.`,
    };
  }
  const y1 = mission.m1 * cursorX + mission.b1;
  const y2 = mission.m2 * cursorX + mission.b2;
  return {
    aligned: true,
    hit: false,
    feedback: `En x = ${cursorX}, el Haz Cian vale y = ${y1} y el Haz Ámbar vale y = ${y2}. Busca donde coinciden exactamente.`,
  };
}

export const SYSTEM_REACTOR_MISSIONS: SystemReactorMission[] = [
  {
    id: 'sys-1',
    sectorNumber: 1,
    title: 'Cruce Simétrico en Cuadrante I',
    mode: 'locate',
    eq1Label: 'y = x + 1',
    eq2Label: 'y = −x + 5',
    m1: 1,
    b1: 1,
    m2: -1,
    b2: 5,
    initialM2: -1,
    initialB2: 5,
    solutionX: 2,
    solutionY: 3,
    hint: 'Iguala ambas expresiones: x + 1 = −x + 5 → 2x = 4 → x = 2, y = 3.',
  },
  {
    id: 'sys-2',
    sectorNumber: 2,
    title: 'Intersección con Pendiente Doble',
    mode: 'locate',
    eq1Label: 'y = 2x − 1',
    eq2Label: 'y = −x + 5',
    m1: 2,
    b1: -1,
    m2: -1,
    b2: 5,
    initialM2: -1,
    initialB2: 5,
    solutionX: 2,
    solutionY: 3,
    hint: 'Resuelve 2x − 1 = −x + 5 → 3x = 6 → x = 2. Luego sustituye: y = 2(2) − 1 = 3.',
  },
  {
    id: 'sys-3',
    sectorNumber: 3,
    title: 'Cruce en Coordenadas Negativas',
    mode: 'locate',
    eq1Label: 'y = x − 2',
    eq2Label: 'y = −2x − 5',
    m1: 1,
    b1: -2,
    m2: -2,
    b2: -5,
    initialM2: -2,
    initialB2: -5,
    solutionX: -1,
    solutionY: -3,
    hint: 'x − 2 = −2x − 5 → 3x = −3 → x = −1. Entonces y = −1 − 2 = −3.',
  },
  {
    id: 'sys-4',
    sectorNumber: 4,
    title: 'Calibrar Haz Ámbar + Fusión',
    mode: 'align-and-locate',
    eq1Label: 'y = x + 2',
    eq2Label: 'y = −x + 4',
    m1: 1,
    b1: 2,
    m2: -1,
    b2: 4,
    initialM2: 1,
    initialB2: 0,
    solutionX: 1,
    solutionY: 3,
    hint: 'Ajusta el Haz Ámbar a pendiente m = −1 y corte b = 4; se cruza con y = x + 2 en (1, 3).',
  },
  {
    id: 'sys-5',
    sectorNumber: 5,
    title: 'Inyección de Pendiente Negativa',
    mode: 'align-and-locate',
    eq1Label: 'y = 2x + 1',
    eq2Label: 'y = −x − 2',
    m1: 2,
    b1: 1,
    m2: -1,
    b2: -2,
    initialM2: 0,
    initialB2: 2,
    solutionX: -1,
    solutionY: -1,
    hint: 'Pon m = −1 y b = −2 en el Haz Ámbar. Luego resuelve 2x + 1 = −x − 2 → x = −1, y = −1.',
  },
  {
    id: 'sys-6',
    sectorNumber: 6,
    title: 'Núcleo Sincronizado de Máxima Potencia',
    mode: 'align-and-locate',
    eq1Label: 'y = −x + 1',
    eq2Label: 'y = 2x − 5',
    m1: -1,
    b1: 1,
    m2: 2,
    b2: -5,
    initialM2: 1,
    initialB2: 1,
    solutionX: 2,
    solutionY: -1,
    hint: 'Calibra el Haz Ámbar a m = 2 y b = −5. El cruce cumple −x + 1 = 2x − 5 → 3x = 6 → (2, −1).',
  },
];

// ---------------------------------------------------------------------------
// 4. Órbita de Probabilidad (Quantum Wheel & Compound Probability Strategy)
// ---------------------------------------------------------------------------

export interface ProbabilitySector {
  label: string;
  colorHex: string;
  count: number;
}

export interface ProbabilityMission {
  id: string;
  sectorNumber: number;
  title: string;
  category: 'Simple' | 'Complementario' | 'Independiente' | 'Sin reemplazo' | 'Combinatoria';
  prompt: string;
  sectors: ProbabilitySector[];
  /** Exact probability expressed as simplified fraction num/den */
  targetNum: number;
  targetDen: number;
  /** Quick preset options (including exact answer) OR player can dial num/den directly */
  choiceLabels: string[];
  correctLabel: string;
  /** Which sector index triggers a glowing win visual when simulated */
  highlightColorHex: string;
  explanation: string;
  hint: string;
}

export function fractionsEqual(n1: number, d1: number, n2: number, d2: number): boolean {
  if (d1 === 0 || d2 === 0) return false;
  return n1 * d2 === n2 * d1;
}

export const PROBABILITY_MISSIONS: ProbabilityMission[] = [
  {
    id: 'prob-1',
    sectorNumber: 1,
    title: 'Escudo de Ruleta Cuántica',
    category: 'Simple',
    prompt:
      'El anillo orbital tiene 8 sectores iguales: 3 Azules, 3 Ámbar y 2 Esmeralda. ¿Cuál es la probabilidad de caer en un sector AZUL?',
    sectors: [
      { label: 'Azul', colorHex: '#38BDF8', count: 3 },
      { label: 'Ámbar', colorHex: '#F59E0B', count: 3 },
      { label: 'Esmeralda', colorHex: '#10B981', count: 2 },
    ],
    targetNum: 3,
    targetDen: 8,
    choiceLabels: ['3/8', '3/5', '1/3', '5/8'],
    correctLabel: '3/8',
    highlightColorHex: '#38BDF8',
    explanation: 'Regla de Laplace: casos favorables (3) ÷ casos totales (8) = 3/8 (37.5%).',
    hint: 'Cuenta cuántos sectores son azules y divídelo entre el total de 8 sectores.',
  },
  {
    id: 'prob-2',
    sectorNumber: 2,
    title: 'Suceso Complementario (NO rojo)',
    category: 'Complementario',
    prompt:
      'De 10 cápsulas en órbita, 3 son de alerta Roja y 7 son Seguras (Cian). ¿Cuál es la probabilidad de NO sacar una cápsula Roja?',
    sectors: [
      { label: 'Segura', colorHex: '#2DD4BF', count: 7 },
      { label: 'Roja', colorHex: '#F43F5E', count: 3 },
    ],
    targetNum: 7,
    targetDen: 10,
    choiceLabels: ['7/10', '3/10', '3/7', '1/2'],
    correctLabel: '7/10',
    highlightColorHex: '#2DD4BF',
    explanation: 'P(no Roja) = 1 − P(Roja) = 1 − 3/10 = 7/10 (70%).',
    hint: 'Usa el complemento: resta a 1 (10/10) la probabilidad de Roja (3/10).',
  },
  {
    id: 'prob-3',
    sectorNumber: 3,
    title: 'Doble Lanzamiento Independiente',
    category: 'Independiente',
    prompt:
      'El anillo tiene 4 sectores (1 Dorado y 3 Índigo). Giras DOS veces seguidas con reposición. ¿Probabilidad de sacar Dorado LAS DOS veces?',
    sectors: [
      { label: 'Dorado', colorHex: '#FBBF24', count: 1 },
      { label: 'Índigo', colorHex: '#6366F1', count: 3 },
    ],
    targetNum: 1,
    targetDen: 16,
    choiceLabels: ['1/16', '2/4', '1/8', '1/4'],
    correctLabel: '1/16',
    highlightColorHex: '#FBBF24',
    explanation: 'Sucesos independientes: P(D y D) = (1/4) × (1/4) = 1/16.',
    hint: 'Cuando dos giros son independientes, MULTIPLICA sus probabilidades: (1/4) × (1/4).',
  },
  {
    id: 'prob-4',
    sectorNumber: 4,
    title: 'Cápsulas Sin Reemplazo',
    category: 'Sin reemplazo',
    prompt:
      'Hay 5 núcleos: 2 Verdes y 3 Violeta. Extraes 2 núcleos uno tras otro SIN devolver el primero. ¿Probabilidad de que AMBOS sean Verdes?',
    sectors: [
      { label: 'Verde', colorHex: '#34D399', count: 2 },
      { label: 'Violeta', colorHex: '#A78BFA', count: 3 },
    ],
    targetNum: 1,
    targetDen: 10,
    choiceLabels: ['1/10', '4/25', '2/5', '1/5'],
    correctLabel: '1/10',
    highlightColorHex: '#34D399',
    explanation: 'Primero 2/5; al quedar 1 Verde de 4 totales, el segundo es 1/4. Producto: (2/5)×(1/4) = 2/20 = 1/10.',
    hint: 'En la segunda extracción ya solo quedan 4 núcleos y solo 1 verde: multiplica (2/5) × (1/4) y simplifica.',
  },
  {
    id: 'prob-5',
    sectorNumber: 5,
    title: 'Al Menos un Acierto',
    category: 'Complementario',
    prompt:
      'Un escudo tiene probabilidad 1/2 de bloquear un meteorito en cada intento. Si lanzas 2 escudos independientes, ¿probabilidad de bloquear AL MENOS uno?',
    sectors: [
      { label: 'Bloqueo', colorHex: '#38BDF8', count: 3 },
      { label: 'Fallo doble', colorHex: '#475569', count: 1 },
    ],
    targetNum: 3,
    targetDen: 4,
    choiceLabels: ['3/4', '1/4', '1/2', '2/3'],
    correctLabel: '3/4',
    highlightColorHex: '#38BDF8',
    explanation: 'Más rápido por el contrario: P(fallar los dos) = (1/2)×(1/2) = 1/4, así que P(al menos uno) = 1 − 1/4 = 3/4.',
    hint: 'Calcula primero la probabilidad de que fallen los dos (1/4) y réstasela a 1.',
  },
  {
    id: 'prob-6',
    sectorNumber: 6,
    title: 'Código Orbital de 3 Ranuras',
    category: 'Combinatoria',
    prompt:
      'Un acceso orbital usa 3 letras distintas elegidas de {A, B, C} sin repetir. Si pruebas una clave al azar, ¿cuál es la probabilidad de acertar a la primera?',
    sectors: [
      { label: 'Clave exacta', colorHex: '#FBBF24', count: 1 },
      { label: 'Otras permutaciones', colorHex: '#334155', count: 5 },
    ],
    targetNum: 1,
    targetDen: 6,
    choiceLabels: ['1/6', '1/3', '1/9', '1/27'],
    correctLabel: '1/6',
    highlightColorHex: '#FBBF24',
    explanation: 'Hay 3! = 3 × 2 × 1 = 6 permutaciones posibles (ABC, ACB, BAC, BCA, CAB, CBA). Solo 1 es correcta: 1/6.',
    hint: 'Cuenta las ordenaciones posibles sin repetir: 3 opciones para la primera letra × 2 para la segunda × 1 para la tercera.',
  },
];

// ---------------------------------------------------------------------------
// 5. La Esclusa Booleana (2D Interactive Logic Gates & Algorithmic Circuits)
// ---------------------------------------------------------------------------

export type BooleanGateType = 'AND' | 'OR' | 'XOR' | 'NOT';

export type BooleanCircuitId =
  | 'and-2'
  | 'and-not-2'
  | 'xor-2'
  | 'or-and-not-3'
  | 'and-or-not-3'
  | 'xor-and-not-3';

export interface BooleanAirlockMission {
  id: string;
  sectorNumber: number;
  title: string;
  circuitId: BooleanCircuitId;
  formulaLabel: string;
  storyPrompt: string;
  inputCount: 2 | 3;
  initialInputs: (0 | 1)[];
  /** Optional hardware-locked switch so player must deduce the remaining switches */
  lockedSwitch?: { index: number; value: 0 | 1; reason: string };
  /** Optional maximum number of switches allowed to be ON (1) */
  maxOnes?: number;
  hint: string;
  explanation: string;
}

export interface BooleanCircuitEvaluation {
  stage1Value: 0 | 1;
  notValue?: 0 | 1;
  finalOutput: 0 | 1;
  constraintOk: boolean;
  unlocked: boolean;
  feedback: string;
}

export function evaluateBooleanCircuit(
  mission: BooleanAirlockMission,
  inputs: (0 | 1)[]
): BooleanCircuitEvaluation {
  const a: 0 | 1 = inputs[0] ? 1 : 0;
  const b: 0 | 1 = inputs[1] ? 1 : 0;
  const c: 0 | 1 = inputs[2] ? 1 : 0;

  let stage1Value: 0 | 1 = 0;
  let notValue: 0 | 1 | undefined;
  let finalOutput: 0 | 1 = 0;

  switch (mission.circuitId) {
    case 'and-2':
      stage1Value = a && b ? 1 : 0;
      finalOutput = stage1Value;
      break;
    case 'and-not-2':
      notValue = b === 1 ? 0 : 1;
      stage1Value = a && notValue ? 1 : 0;
      finalOutput = stage1Value;
      break;
    case 'xor-2':
      stage1Value = a !== b ? 1 : 0;
      finalOutput = stage1Value;
      break;
    case 'or-and-not-3':
      stage1Value = a || b ? 1 : 0;
      notValue = c === 1 ? 0 : 1;
      finalOutput = stage1Value && notValue ? 1 : 0;
      break;
    case 'and-or-not-3':
      stage1Value = a && b ? 1 : 0;
      notValue = c === 1 ? 0 : 1;
      finalOutput = stage1Value || notValue ? 1 : 0;
      break;
    case 'xor-and-not-3':
      stage1Value = a !== b ? 1 : 0;
      notValue = c === 1 ? 0 : 1;
      finalOutput = stage1Value && notValue ? 1 : 0;
      break;
  }

  const onesCount = inputs.slice(0, mission.inputCount).filter((v) => v === 1).length;
  const lockOk =
    !mission.lockedSwitch ||
    inputs[mission.lockedSwitch.index] === mission.lockedSwitch.value;
  const maxOnesOk =
    mission.maxOnes === undefined || onesCount <= mission.maxOnes;
  const constraintOk = lockOk && maxOnesOk;
  const unlocked = finalOutput === 1 && constraintOk;

  if (unlocked) {
    return {
      stage1Value,
      notValue,
      finalOutput,
      constraintOk: true,
      unlocked: true,
      feedback: `¡Esclusa desbloqueada! ${mission.explanation}`,
    };
  }

  if (finalOutput === 1 && !maxOnesOk) {
    return {
      stage1Value,
      notValue,
      finalOutput,
      constraintOk: false,
      unlocked: false,
      feedback: `La salida da 1, pero tienes ${onesCount} interruptores en 1 y el límite de energía es máximo ${mission.maxOnes}.`,
    };
  }

  return {
    stage1Value,
    notValue,
    finalOutput,
    constraintOk,
    unlocked: false,
    feedback: `La salida actual es 0 (esclusa cerrada). ${mission.hint}`,
  };
}

export const BOOLEAN_AIRLOCK_MISSIONS: BooleanAirlockMission[] = [
  {
    id: 'bool-1',
    sectorNumber: 1,
    title: 'Puerta AND de Seguridad Doble',
    circuitId: 'and-2',
    formulaLabel: 'A AND B',
    storyPrompt:
      'La puerta AND solo deja pasar corriente (1) cuando TODAS sus entradas valen 1. Activa los interruptores correctos para abrir la compuerta.',
    inputCount: 2,
    initialInputs: [0, 0],
    hint: 'En una puerta AND (Y), necesitas A = 1 y B = 1 a la vez.',
    explanation: 'A AND B = 1 únicamente cuando tanto A como B están encendidos (1 · 1 = 1).',
  },
  {
    id: 'bool-2',
    sectorNumber: 2,
    title: 'Inversor NOT + Compuerta AND',
    circuitId: 'and-not-2',
    formulaLabel: 'A AND (NOT B)',
    storyPrompt:
      'La línea B pasa por un inversor NOT (convierte 0 en 1 y 1 en 0) antes de entrar a la puerta AND. Consigue salida 1.',
    inputCount: 2,
    initialInputs: [0, 1],
    hint: 'Para que NOT B valga 1, el interruptor B debe estar APAGADO (0). ¡Y A debe estar en 1!',
    explanation: 'Con A = 1 y B = 0, el inversor transforma B en 1 y la puerta AND recibe (1, 1) → salida 1.',
  },
  {
    id: 'bool-3',
    sectorNumber: 3,
    title: 'Compuerta XOR (O Exclusiva)',
    circuitId: 'xor-2',
    formulaLabel: 'A XOR B',
    storyPrompt:
      '¡Sobrecarga! Los dos interruptores están en 1, pero una puerta XOR solo se activa cuando A y B son DISTINTOS entre sí.',
    inputCount: 2,
    initialInputs: [1, 1],
    hint: 'XOR devuelve 1 si exactamente UNA entrada es 1 y la otra es 0. Apaga uno de los dos interruptores.',
    explanation: 'XOR (O exclusiva) significa «uno u otro, pero no los dos a la vez»: (1,0) y (0,1) dan 1; (1,1) da 0.',
  },
  {
    id: 'bool-4',
    sectorNumber: 4,
    title: 'Ahorro Energético: (A OR B) AND NOT C',
    circuitId: 'or-and-not-3',
    formulaLabel: '(A OR B) AND (NOT C)',
    storyPrompt:
      'Abre la esclusa de 3 líneas usando como máximo 1 interruptor encendido (1) para no agotar la batería de reserva.',
    inputCount: 3,
    initialInputs: [0, 0, 1],
    maxOnes: 1,
    hint: 'Apaga C (para que NOT C = 1) y enciende solo A o solo B (con la puerta OR basta con uno).',
    explanation: 'Con C = 0 y solo A = 1 (o B = 1), la rama OR vale 1 y NOT C vale 1, gastando solo 1 unidad de energía.',
  },
  {
    id: 'bool-5',
    sectorNumber: 5,
    title: 'Sensor Bloqueado: (A AND B) OR NOT C',
    circuitId: 'and-or-not-3',
    formulaLabel: '(A AND B) OR (NOT C)',
    storyPrompt:
      'El interruptor C está atascado en 1 (así que NOT C siempre vale 0). Activa la rama superior para que la puerta OR final devuelva 1.',
    inputCount: 3,
    initialInputs: [0, 1, 1],
    lockedSwitch: { index: 2, value: 1, reason: 'C atascado en 1' },
    hint: 'Como NOT C = 0, la única forma de que la puerta OR final dé 1 es conseguir que (A AND B) = 1.',
    explanation: 'Al estar C = 1 fijo, NOT C = 0; activar A = 1 y B = 1 hace que la rama superior aporte 1 a la puerta OR.',
  },
  {
    id: 'bool-6',
    sectorNumber: 6,
    title: 'Esclusa Maestra: (A XOR B) AND NOT C',
    circuitId: 'xor-and-not-3',
    formulaLabel: '(A XOR B) AND (NOT C)',
    storyPrompt:
      'Desafío final de Kibo Pro: la línea A está fija en 1. Deduce los valores exactos de B y C para desbloquear la compuerta maestra.',
    inputCount: 3,
    initialInputs: [1, 1, 1],
    lockedSwitch: { index: 0, value: 1, reason: 'A fijado en 1' },
    hint: 'Si A = 1, para que A XOR B dé 1 necesitas que B sea distinto (B = 0). Y para que NOT C dé 1, pon C = 0.',
    explanation: 'Con A = 1, B = 0 y C = 0: (1 XOR 0) = 1 y (NOT 0) = 1 → 1 AND 1 = 1. ¡Circuito maestro resuelto!',
  },
];

// ---------------------------------------------------------------------------
// 6. La Forja de Polinomios (2D Geometric Area-Model Identities & Factoring)
//    (x + p)(x + q) = x^2 + (p + q)x + p*q
// ---------------------------------------------------------------------------

export interface PolynomialForgeMission {
  id: string;
  sectorNumber: number;
  mode: 'expand' | 'factor';
  title: string;
  conceptTag: string;
  storyPrompt: string;
  /** True binomial constants in (x + p)(x + q) */
  p: number;
  q: number;
  /** Starting dials for expand mode (userB, userC) or factor mode (userP, userQ) */
  initialFirst: number;
  initialSecond: number;
  hint: string;
  visualRule: string;
}

export function formatSignedTerm(coeff: number, variable = ''): string {
  if (coeff === 0) return '';
  const sign = coeff > 0 ? ' + ' : ' − ';
  const abs = Math.abs(coeff);
  if (variable && abs === 1) return `${sign}${variable}`;
  return `${sign}${abs}${variable}`;
}

export function formatBinomialFactor(val: number): string {
  if (val === 0) return 'x';
  return val > 0 ? `(x + ${val})` : `(x − ${Math.abs(val)})`;
}

export function formatFactoredProduct(p: number, q: number): string {
  if (p === q) return `${formatBinomialFactor(p)}²`;
  return `${formatBinomialFactor(p)}${formatBinomialFactor(q)}`;
}

export function formatExpandedQuadratic(b: number, c: number): string {
  return `x²${formatSignedTerm(b, 'x')}${formatSignedTerm(c)}`;
}

export function evaluatePolynomialForge(
  mission: PolynomialForgeMission,
  firstDial: number,
  secondDial: number
): { hit: boolean; feedback: string } {
  const trueB = mission.p + mission.q;
  const trueC = mission.p * mission.q;

  if (mission.mode === 'expand') {
    const hit = firstDial === trueB && secondDial === trueC;
    if (hit) {
      return {
        hit: true,
        feedback: `¡Forja completada! ${formatFactoredProduct(mission.p, mission.q)} = ${formatExpandedQuadratic(trueB, trueC)}. ${mission.visualRule}`,
      };
    }
    if (firstDial !== trueB && secondDial === trueC) {
      return {
        hit: false,
        feedback: `¡El término independiente (${trueC}) es exacto! Pero revisa los dos rectángulos con x: (${mission.p}x) + (${mission.q}x) = ${trueB}x.`,
      };
    }
    if (firstDial === trueB && secondDial !== trueC) {
      return {
        hit: false,
        feedback: `El término en x (${trueB}x) encaja perfecto, pero la esquina numérica es el PRODUCTO (${mission.p}) × (${mission.q}).`,
      };
    }
    return {
      hit: false,
      feedback: `Suma las áreas de las 4 salas: x², ${mission.p}x, ${mission.q}x y (${mission.p})·(${mission.q}). ${mission.hint}`,
    };
  }

  // Factor mode: order of p and q does not matter!
  const hit =
    (firstDial === mission.p && secondDial === mission.q) ||
    (firstDial === mission.q && secondDial === mission.p);
  if (hit) {
    return {
      hit: true,
      feedback: `¡Factorización exacta! ${formatExpandedQuadratic(trueB, trueC)} = ${formatFactoredProduct(mission.p, mission.q)}.`,
    };
  }
  const curSum = firstDial + secondDial;
  const curProd = firstDial * secondDial;
  return {
    hit: false,
    feedback: `Tus dimensiones (${firstDial} y ${secondDial}) dan suma ${curSum}x y esquina ${curProd}. Buscamos suma ${trueB}x y producto ${trueC}.`,
  };
}

export const POLYNOMIAL_FORGE_MISSIONS: PolynomialForgeMission[] = [
  {
    id: 'forge-1',
    sectorNumber: 1,
    mode: 'expand',
    title: 'Plano de 4 Salas: (x + 3)(x + 2)',
    conceptTag: 'Propiedad distributiva',
    storyPrompt:
      'Observa las 4 salas de la forja: x², 3x, 2x y 6. Ajusta los coeficientes B y C para escribir el polinomio total x² + Bx + C.',
    p: 3,
    q: 2,
    initialFirst: 2,
    initialSecond: 5,
    hint: 'Las dos salas rectangulares suman 3x + 2x = 5x, y la esquina pequeña mide 3 × 2 = 6.',
    visualRule: 'El coeficiente B es siempre la SUMA (p + q) y C es el PRODUCTO (p · q).',
  },
  {
    id: 'forge-2',
    sectorNumber: 2,
    mode: 'expand',
    title: 'Identidad Notable: El Cuadrado (x + 4)²',
    conceptTag: 'Cuadrado de una suma',
    storyPrompt:
      '¡Atención al fallo más famoso del álgebra! Mira el plano de (x + 4)²: además de x² y 16, hay DOS salas laterales de 4x cada una.',
    p: 4,
    q: 4,
    initialFirst: 0,
    initialSecond: 16,
    hint: 'Suma las dos salas iguales: 4x + 4x = 8x (ese es el doble producto 2ab que nunca debes olvidar).',
    visualRule: 'En (x + a)², las dos salas ax siempre crean el término central +2ax.',
  },
  {
    id: 'forge-3',
    sectorNumber: 3,
    mode: 'expand',
    title: 'Diferencia de Cuadrados: (x + 4)(x − 4)',
    conceptTag: 'Suma por diferencia',
    storyPrompt:
      'Una sala aporta +4x y la otra resta −4x: ¡se anulan mutuamente en el reactor! Ajusta B y C para sellar la identidad.',
    p: 4,
    q: -4,
    initialFirst: 4,
    initialSecond: -8,
    hint: '+4x − 4x = 0x (así que B = 0), y en la esquina (+4) × (−4) = −16.',
    visualRule: 'En (x + a)(x − a), los términos cruzados se cancelan y solo queda x² − a².',
  },
  {
    id: 'forge-4',
    sectorNumber: 4,
    mode: 'expand',
    title: 'Cuadrado de una Resta: (x − 3)²',
    conceptTag: 'Cuadrado de una diferencia',
    storyPrompt:
      'Expande (x − 3)(x − 3). Fíjate bien en el signo de la esquina inferior derecha: menos por menos da MÁS.',
    p: -3,
    q: -3,
    initialFirst: -3,
    initialSecond: -9,
    hint: '−3x + (−3x) = −6x, y (−3) × (−3) = +9 positivo.',
    visualRule: 'En (x − a)², el término central es negativo (−2ax) pero el último es siempre positivo (+a²).',
  },
  {
    id: 'forge-5',
    sectorNumber: 5,
    mode: 'factor',
    title: 'Ingeniería Inversa: Factoriza x² + 7x + 12',
    conceptTag: 'Factorización visual',
    storyPrompt:
      '¡Ahora al revés! La forja te da el área total x² + 7x + 12. Encuentra las dimensiones p y q en (x + p)(x + q) para reconstruir el plano.',
    p: 3,
    q: 4,
    initialFirst: 1,
    initialSecond: 2,
    hint: 'Busca dos números que SUMEN 7 y MULTIPLIQUEN 12 (prueba 3 y 4).',
    visualRule: 'Factorizar es reconstruir los lados del rectángulo a partir de su área total.',
  },
  {
    id: 'forge-6',
    sectorNumber: 6,
    mode: 'factor',
    title: 'Factorización Maestra con Signos: x² + 2x − 15',
    conceptTag: 'Trinomio con signo negativo',
    storyPrompt:
      'Última cámara de la forja: reconstruye (x + p)(x + q) para obtener exactamente x² + 2x − 15.',
    p: 5,
    q: -3,
    initialFirst: 2,
    initialSecond: -2,
    hint: 'El producto es −15 (uno positivo y uno negativo) y su suma es +2 → piensa en +5 y −3.',
    visualRule: 'Cuando C es negativo, p y q tienen signos opuestos y gana el signo del mayor.',
  },
];

