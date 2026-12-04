// Pure engines for the 4 expanded 2D games:
// - Exploradores Ch5: El Mercado de los Inventos (decimales, euros y cambio exacto)
// - Exploradores Ch6: El Taller de Simetrías (simetría axial en mosaicos 6x6)
// - Constructores Ch5: La Bóveda de los Primos (criterios de divisibilidad y factorización prima)
// - Constructores Ch6: El Radar de Coordenadas (4 cuadrantes, reflejos, punto medio y rectas)

// ---------------------------------------------------------------------------
// Exploradores Ch5: El Mercado de los Inventos
// ---------------------------------------------------------------------------

export interface MarketCoin {
  id: string;
  label: string;
  cents: number;
  kind: 'bill' | 'coin';
  colorHex: string;
  borderHex: string;
}

export const MARKET_DENOMINATIONS: MarketCoin[] = [
  { id: 'c-500', label: '5 €', cents: 500, kind: 'bill', colorHex: '#64748B', borderHex: '#334155' },
  { id: 'c-200', label: '2 €', cents: 200, kind: 'coin', colorHex: '#F59E0B', borderHex: '#B45309' },
  { id: 'c-100', label: '1 €', cents: 100, kind: 'coin', colorHex: '#FBBF24', borderHex: '#D97706' },
  { id: 'c-50', label: '50 c', cents: 50, kind: 'coin', colorHex: '#EAB308', borderHex: '#A16207' },
  { id: 'c-20', label: '20 c', cents: 20, kind: 'coin', colorHex: '#FACC15', borderHex: '#CA8A04' },
  { id: 'c-10', label: '10 c', cents: 10, kind: 'coin', colorHex: '#FDE047', borderHex: '#CA8A04' },
];

export interface MarketOrder {
  id: string;
  orderNumber: number;
  customer: string;
  itemName: string;
  priceCents: number;
  paidCents: number;
  changeCents: number;
  accentHex: string;
  hint: string;
}

export const MARKET_ORDERS: MarketOrder[] = [
  {
    id: 'mkt-1',
    orderNumber: 1,
    customer: 'Tortuga Marina',
    itemName: 'Brújula solar de bolsillo',
    priceCents: 350,
    paidCents: 500,
    changeCents: 150,
    accentHex: '#0EA5E9',
    hint: 'De 3,50 € hasta 4,00 € van 50 céntimos; de 4 € a 5 € va 1 €. Total: 1,50 €.',
  },
  {
    id: 'mkt-2',
    orderNumber: 2,
    customer: 'Zorro del Bosque',
    itemName: 'Cometa estrella veloz',
    priceCents: 420,
    paidCents: 500,
    changeCents: 80,
    accentHex: '#EA580C',
    hint: '¿Cuánto falta desde 20 céntimos hasta 100 céntimos (1 €)? Faltan 80 céntimos (50c + 20c + 10c).',
  },
  {
    id: 'mkt-3',
    orderNumber: 3,
    customer: 'Búho Sabio',
    itemName: 'Catalejo de latón',
    priceCents: 640,
    paidCents: 1000,
    changeCents: 360,
    accentHex: '#7C3AED',
    hint: 'Sube primero al euro exacto: de 6,40 € a 7,00 € son 60 céntimos, y de 7 € a 10 € son 3 €. Total: 3,60 €.',
  },
  {
    id: 'mkt-4',
    orderNumber: 4,
    customer: 'Gaviota Mensajera',
    itemName: 'Linterna de luciérnagas',
    priceCents: 230,
    paidCents: 500,
    changeCents: 270,
    accentHex: '#059669',
    hint: 'De 2,30 € a 3,00 € faltan 70 céntimos (50c + 20c), y de 3 € a 5 € faltan 2 €. Total: 2,70 €.',
  },
  {
    id: 'mkt-5',
    orderNumber: 5,
    customer: 'Capitán Coral',
    itemName: 'Kit de navegante completo',
    priceCents: 1280,
    paidCents: 2000,
    changeCents: 720,
    accentHex: '#2563EB',
    hint: 'De 12,80 € a 13,00 € van 20 céntimos, y de 13 € a 20 € van 7 € (5 € + 2 €). Total: 7,20 €.',
  },
];

export function formatEuros(cents: number): string {
  const safe = Math.max(0, Math.round(cents));
  const euros = Math.floor(safe / 100);
  const rem = safe % 100;
  return `${euros},${String(rem).padStart(2, '0')} €`;
}

export function checkMarketChange(
  order: MarketOrder,
  trayCents: number
): 'under' | 'exact' | 'over' {
  if (trayCents === order.changeCents) return 'exact';
  if (trayCents < order.changeCents) return 'under';
  return 'over';
}

// ---------------------------------------------------------------------------
// Exploradores Ch6: El Taller de Simetrías (Mosaicos 6×6)
// ---------------------------------------------------------------------------

export type SymmetryAxis = 'vertical' | 'horizontal';

export interface SymmetryPuzzle {
  id: string;
  puzzleNumber: number;
  title: string;
  axis: SymmetryAxis;
  size: number; // always 6
  colorHex: string;
  secondaryHex: string;
  /** Pre-filled coordinates on the source side (cols 0..2 for vertical, rows 0..2 for horizontal) */
  sourceCells: [number, number][]; // [row, col]
  hint: string;
}

export const SYMMETRY_PUZZLES: SymmetryPuzzle[] = [
  {
    id: 'sym-1',
    puzzleNumber: 1,
    title: 'Mariposa Solar',
    axis: 'vertical',
    size: 6,
    colorHex: '#F59E0B',
    secondaryHex: '#EA580C',
    sourceCells: [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, 2],
      [2, 1],
      [2, 2],
      [3, 2],
      [4, 1],
      [4, 2],
      [5, 1],
    ],
    hint: 'Cuenta cuántos cuadros separan cada pieza del eje central brillante y pinta la misma distancia al otro lado.',
  },
  {
    id: 'sym-2',
    puzzleNumber: 2,
    title: 'Cohete de Kibo',
    axis: 'vertical',
    size: 6,
    colorHex: '#2563EB',
    secondaryHex: '#0EA5E9',
    sourceCells: [
      [0, 2],
      [1, 1],
      [1, 2],
      [2, 1],
      [2, 2],
      [3, 1],
      [3, 2],
      [4, 0],
      [4, 1],
      [5, 0],
    ],
    hint: 'La punta está pegada al espejo (columna 3), mientras que las aletas del cohete quedan en los bordes exteriores.',
  },
  {
    id: 'sym-3',
    puzzleNumber: 3,
    title: 'Corona del Faro',
    axis: 'vertical',
    size: 6,
    colorHex: '#7C3AED',
    secondaryHex: '#A855F7',
    sourceCells: [
      [1, 0],
      [1, 2],
      [2, 0],
      [2, 1],
      [2, 2],
      [3, 0],
      [3, 1],
      [3, 2],
      [4, 1],
      [4, 2],
    ],
    hint: 'Refleja cada fila de izquierda a derecha: columna 0 ↔ columna 5, columna 1 ↔ columna 4, columna 2 ↔ columna 3.',
  },
  {
    id: 'sym-4',
    puzzleNumber: 4,
    title: 'Reflejo en el Lago',
    axis: 'horizontal',
    size: 6,
    colorHex: '#059669',
    secondaryHex: '#10B981',
    sourceCells: [
      [0, 2],
      [0, 3],
      [1, 1],
      [1, 2],
      [1, 3],
      [1, 4],
      [2, 0],
      [2, 2],
      [2, 3],
      [2, 5],
    ],
    hint: '¡Ojo, ahora el espejo es horizontal! Lo que toca la línea del agua (fila 2) se refleja justo debajo (fila 3).',
  },
  {
    id: 'sym-5',
    puzzleNumber: 5,
    title: 'Retrato de Kibo Mini',
    axis: 'vertical',
    size: 6,
    colorHex: '#0D9488',
    secondaryHex: '#F59E0B',
    sourceCells: [
      [0, 1],
      [1, 1],
      [1, 2],
      [2, 0],
      [2, 2],
      [3, 0],
      [3, 1],
      [3, 2],
      [4, 1],
      [4, 2],
      [5, 1],
    ],
    hint: 'Antena arriba (fila 0), cara simétrica en el medio y patitas en la fila 5. ¡Comprueba cada fila con el espejo!',
  },
];

export function getMirrorCell(
  axis: SymmetryAxis,
  size: number,
  row: number,
  col: number
): [number, number] {
  if (axis === 'vertical') {
    return [row, size - 1 - col];
  }
  return [size - 1 - row, col];
}

export function getTargetMirrorKeys(puzzle: SymmetryPuzzle): Set<string> {
  const keys = new Set<string>();
  for (const [r, c] of puzzle.sourceCells) {
    const [mr, mc] = getMirrorCell(puzzle.axis, puzzle.size, r, c);
    keys.add(`${mr},${mc}`);
  }
  return keys;
}

export function evaluateSymmetryBoard(
  puzzle: SymmetryPuzzle,
  selectedKeys: Set<string>
): { matched: number; missing: number; extra: number; totalTarget: number; isComplete: boolean } {
  const target = getTargetMirrorKeys(puzzle);
  let matched = 0;
  let extra = 0;
  for (const k of selectedKeys) {
    if (target.has(k)) matched += 1;
    else extra += 1;
  }
  const missing = target.size - matched;
  return {
    matched,
    missing,
    extra,
    totalTarget: target.size,
    isComplete: missing === 0 && extra === 0,
  };
}

// ---------------------------------------------------------------------------
// Constructores Ch5: La Bóveda de los Primos (Descomposición Factorial)
// ---------------------------------------------------------------------------

export const PRIME_LEVERS = [2, 3, 5, 7, 11] as const;
export type PrimeLever = (typeof PRIME_LEVERS)[number];

export interface VaultLockMission {
  id: string;
  lockNumber: number;
  title: string;
  startValue: number;
  canonicalDisplay: string;
  hint: string;
}

export const VAULT_LOCKS: VaultLockMission[] = [
  {
    id: 'vault-1',
    lockNumber: 1,
    title: 'Compuerta de Bronce',
    startValue: 36,
    canonicalDisplay: '2² × 3²',
    hint: '36 es par (÷2 → 18 → ÷2 → 9). Después 9 se divide entre 3 dos veces.',
  },
  {
    id: 'vault-2',
    lockNumber: 2,
    title: 'Cámara del Reloj',
    startValue: 60,
    canonicalDisplay: '2² × 3 × 5',
    hint: 'Acaba en 0, así que es divisible por 2 y por 5. ¡Desmonta 60 hasta llegar a 1!',
  },
  {
    id: 'vault-3',
    lockNumber: 3,
    title: 'Engranaje Séptimo',
    startValue: 84,
    canonicalDisplay: '2² × 3 × 7',
    hint: 'Divide entre 2 dos veces (84 → 42 → 21) y luego 21 = 3 × 7.',
  },
  {
    id: 'vault-4',
    lockNumber: 4,
    title: 'Arca del Taller',
    startValue: 90,
    canonicalDisplay: '2 × 3² × 5',
    hint: 'Empieza sacando 2 y 5 (90 ÷ 2 = 45; 45 ÷ 5 = 9) y remata con el primo 3.',
  },
  {
    id: 'vault-5',
    lockNumber: 5,
    title: 'Cerradura Once',
    startValue: 110,
    canonicalDisplay: '2 × 5 × 11',
    hint: '110 acaba en 0: saca un 2 y un 5 (queda 11, ¡que ya es primo!).',
  },
  {
    id: 'vault-6',
    lockNumber: 6,
    title: 'Bóveda Maestra',
    startValue: 126,
    canonicalDisplay: '2 × 3² × 7',
    hint: '126 es par (÷2 → 63). En 63, la suma 6 + 3 = 9 es múltiplo de 3.',
  },
];

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

function toSuperscript(n: number): string {
  return String(n)
    .split('')
    .map((ch) => SUPERSCRIPTS[ch] ?? ch)
    .join('');
}

export function formatCanonicalFactorization(factors: number[]): string {
  if (factors.length === 0) return '—';
  const counts = new Map<number, number>();
  for (const f of factors) {
    counts.set(f, (counts.get(f) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([prime, exp]) => (exp === 1 ? String(prime) : `${prime}${toSuperscript(exp)}`))
    .join(' × ');
}

export function getDivisibilityFeedback(current: number, triedPrime: PrimeLever): string {
  if (triedPrime === 2) {
    return `${current} es impar, así que no es divisible entre 2. Prueba un primo impar.`;
  }
  if (triedPrime === 3) {
    const sumDigits = String(current)
      .split('')
      .reduce((acc, d) => acc + Number(d), 0);
    return `La suma de cifras de ${current} es ${sumDigits}, que no es múltiplo de 3.`;
  }
  if (triedPrime === 5) {
    return `${current} no termina en 0 ni en 5, así que el engranaje ÷5 no encaja.`;
  }
  return `${current} no es múltiplo exacto de ${triedPrime}. Comprueba con otro factor primo.`;
}

export function applyPrimeFactor(
  current: number,
  prime: PrimeLever
): { ok: boolean; next: number; message: string } {
  if (current <= 1) {
    return { ok: false, next: current, message: 'La bóveda ya está abierta en 1.' };
  }
  if (current % prime === 0) {
    const next = current / prime;
    return {
      ok: true,
      next,
      message:
        next === 1
          ? `¡Clic final! ${current} ÷ ${prime} = 1. ¡Bóveda desbloqueada!`
          : `¡Engranaje ÷${prime} encajado! ${current} ÷ ${prime} = ${next}.`,
    };
  }
  return {
    ok: false,
    next: current,
    message: getDivisibilityFeedback(current, prime),
  };
}

// ---------------------------------------------------------------------------
// Constructores Ch6: El Radar de Coordenadas (4 Cuadrantes y Funciones)
// ---------------------------------------------------------------------------

export const RADAR_RANGE = 5; // -5..+5

export interface RadarMission {
  id: string;
  missionNumber: number;
  category: string;
  prompt: string;
  targetX: number;
  targetY: number;
  /** Optional reference points drawn on the radar (e.g. for symmetry or midpoint) */
  referencePoints?: { x: number; y: number; label: string; color: string }[];
  hint: string;
}

export const RADAR_MISSIONS: RadarMission[] = [
  {
    id: 'rad-1',
    missionNumber: 1,
    category: 'Cuadrante II',
    prompt: 'Fija el sonar en la baliza de coordenadas (−3, 4).',
    targetX: -3,
    targetY: 4,
    hint: 'El primer número (−3) mueve 3 unidades a la izquierda del 0; el segundo (+4) sube 4 hacia arriba.',
  },
  {
    id: 'rad-2',
    missionNumber: 2,
    category: 'Cuadrante III',
    prompt: 'Detecta el cristal sumergido en (−4, −2).',
    targetX: -4,
    targetY: -2,
    hint: 'Ambos son negativos: 4 a la izquierda en el eje X y 2 hacia abajo en el eje Y (Cuadrante III).',
  },
  {
    id: 'rad-3',
    missionNumber: 3,
    category: 'Cuadrante IV',
    prompt: 'Apunta a la boya del Cuadrante IV en (3, −4).',
    targetX: 3,
    targetY: -4,
    hint: 'Avanza +3 a la derecha en el eje X y baja −4 en el eje Y.',
  },
  {
    id: 'rad-4',
    missionNumber: 4,
    category: 'Simetría eje Y',
    prompt: 'Marca el punto simétrico de A(4, 2) reflejado al otro lado del eje vertical Y.',
    targetX: -4,
    targetY: 2,
    referencePoints: [{ x: 4, y: 2, label: 'A(4, 2)', color: '#F59E0B' }],
    hint: 'Al reflejar respecto al eje Y, la altura y = 2 se mantiene igual y la x cambia de signo: (−4, 2).',
  },
  {
    id: 'rad-5',
    missionNumber: 5,
    category: 'Punto medio',
    prompt: 'Encuentra el punto medio exacto entre P(−4, 1) y Q(2, 5).',
    targetX: -1,
    targetY: 3,
    referencePoints: [
      { x: -4, y: 1, label: 'P(−4, 1)', color: '#38BDF8' },
      { x: 2, y: 5, label: 'Q(2, 5)', color: '#38BDF8' },
    ],
    hint: 'Promedia cada coordenada: x = (−4 + 2) ÷ 2 = −1, y = (1 + 5) ÷ 2 = 3 → (−1, 3).',
  },
  {
    id: 'rad-6',
    missionNumber: 6,
    category: 'Recta lineal',
    prompt: 'Marca el punto de la recta y = 2x − 1 que corresponde a x = −2.',
    targetX: -2,
    targetY: -5,
    referencePoints: [
      { x: 0, y: -1, label: '(0, −1)', color: '#A78BFA' },
      { x: 2, y: 3, label: '(2, 3)', color: '#A78BFA' },
    ],
    hint: 'Sustituye x = −2 en y = 2x − 1 → y = 2·(−2) − 1 = −4 − 1 = −5. El punto es (−2, −5).',
  },
];

export function getQuadrantLabel(x: number, y: number): string {
  if (x === 0 && y === 0) return 'Origen (0, 0)';
  if (x === 0) return 'Eje Y';
  if (y === 0) return 'Eje X';
  if (x > 0 && y > 0) return 'Cuadrante I (+, +)';
  if (x < 0 && y > 0) return 'Cuadrante II (−, +)';
  if (x < 0 && y < 0) return 'Cuadrante III (−, −)';
  return 'Cuadrante IV (+, −)';
}

export function checkRadarPing(
  mission: RadarMission,
  x: number,
  y: number
): { hit: boolean; dx: number; dy: number; feedback: string } {
  const dx = mission.targetX - x;
  const dy = mission.targetY - y;
  if (dx === 0 && dy === 0) {
    return {
      hit: true,
      dx: 0,
      dy: 0,
      feedback: `¡Blanco exacto en (${x}, ${y})! Señal capturada.`,
    };
  }
  const hints: string[] = [];
  if (dx > 0) hints.push(`${dx} a la derecha (+X)`);
  if (dx < 0) hints.push(`${Math.abs(dx)} a la izquierda (−X)`);
  if (dy > 0) hints.push(`${dy} hacia arriba (+Y)`);
  if (dy < 0) hints.push(`${Math.abs(dy)} hacia abajo (−Y)`);
  return {
    hit: false,
    dx,
    dy,
    feedback: `Tu sonar marcó (${x}, ${y}). Ajusta ${hints.join(' y ')}.`,
  };
}
