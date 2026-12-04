import { getAdventureChapterById } from './adventureEngine';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildUniqueFourStrings(answer: number, wrongs: number[], suffix = ''): string[] {
  const set = new Set<number>([answer]);
  for (const w of wrongs) {
    if (Number.isFinite(w)) set.add(w);
    if (set.size >= 4) break;
  }
  let delta = 2;
  while (set.size < 4) {
    set.add(answer + delta);
    delta = delta > 0 ? -delta : -delta + 2;
  }
  return shuffle(Array.from(set).slice(0, 4).map((n) => `${n}${suffix}`));
}

// ---------------------------------------------------------------------------
// World 2 · Chapter 1 (11-13): El Ascensor de los Enteros (-8 to +8)
// ---------------------------------------------------------------------------

export const ELEVATOR_MIN_FLOOR = -8;
export const ELEVATOR_MAX_FLOOR = 8;

export interface ElevatorMission {
  id: string;
  missionNumber: number;
  startFloor: number;
  targetFloor: number;
  tag: string;
  storyPrompt: string;
  operationLabel: string;
  hint: string;
}

export function formatFloor(floor: number): string {
  if (floor > 0) return `+${floor}`;
  return String(floor);
}

export function getFloorZoneName(floor: number): string {
  if (floor >= 5) return 'Mirador Solar';
  if (floor >= 1) return 'Terrazas del Taller';
  if (floor === 0) return 'Planta Cero (Nivel del suelo)';
  if (floor >= -4) return 'Bóveda de Piedra';
  return 'Cavernas de Cristal';
}

export function generateElevatorMission(missionIndex: number, startFloor: number): ElevatorMission {
  const missionNumber = missionIndex + 1;

  // Ensure target is always inside [-8, +8] and different from startFloor
  const pickTarget = (min: number, max: number, avoid: number): number => {
    for (let i = 0; i < 20; i++) {
      const candidate = randInt(min, max);
      if (candidate !== avoid && Math.abs(candidate - avoid) >= 3) return candidate;
    }
    return avoid >= 0 ? Math.max(ELEVATOR_MIN_FLOOR, avoid - 4) : Math.min(ELEVATOR_MAX_FLOOR, avoid + 4);
  };

  if (missionIndex <= 1) {
    // Crossing zero from positive to negative or negative to positive
    const target = startFloor >= 0 ? pickTarget(-6, -2, startFloor) : pickTarget(2, 6, startFloor);
    const delta = target - startFloor;
    const verb = delta > 0 ? `sube ${delta} plantas` : `baja ${Math.abs(delta)} plantas`;
    return {
      id: `elev-${missionIndex}-${Date.now()}`,
      missionNumber,
      startFloor,
      targetFloor: target,
      tag: 'Cruce por el cero',
      storyPrompt: `Estás en la planta ${formatFloor(startFloor)} y el pedido ${verb}. ¿A qué planta debes llevar la cabina?`,
      operationLabel: `(${formatFloor(startFloor)}) ${delta >= 0 ? '+' : '−'} ${Math.abs(delta)} = ?`,
      hint: `Pasa primero por la planta 0: desde ${formatFloor(startFloor)} hasta 0 hay ${Math.abs(startFloor)} pisos, y luego continúa ${Math.abs(target)} pisos más hasta ${formatFloor(target)}.`,
    };
  }

  if (missionIndex <= 3) {
    // Adding a negative or subtracting a negative: a - (-b) = a + b
    const subtractNeg = missionIndex === 3;
    if (subtractNeg) {
      const target = pickTarget(1, 7, startFloor);
      const b = Math.max(2, Math.min(6, target - startFloor > 0 ? target - startFloor : 4));
      const base = target - b;
      return {
        id: `elev-${missionIndex}-${Date.now()}`,
        missionNumber,
        startFloor,
        targetFloor: target,
        tag: 'Doble signo (− −)',
        storyPrompt: `El panel marca la señal de destino (${formatFloor(base)}) − (−${b}). ¡Lleva a Kibo Taller a esa planta!`,
        operationLabel: `(${formatFloor(base)}) − (−${b}) = ?`,
        hint: `Restar un número negativo equivale a sumar: (${formatFloor(base)}) + ${b} = ${formatFloor(target)}.`,
      };
    }

    const target = pickTarget(-7, -1, startFloor);
    const addNeg = randInt(3, 6);
    const base = Math.min(ELEVATOR_MAX_FLOOR, target + addNeg);
    const actualTarget = base - addNeg;
    return {
      id: `elev-${missionIndex}-${Date.now()}`,
      missionNumber,
      startFloor,
      targetFloor: actualTarget,
      tag: 'Suma con negativo',
      storyPrompt: `Un sensor térmico registra (${formatFloor(base)}) + (−${addNeg}). Conduce el ascensor hasta la planta exacta.`,
      operationLabel: `(${formatFloor(base)}) + (−${addNeg}) = ?`,
      hint: `Sumar un negativo baja pisos: desde ${formatFloor(base)} desciende ${addNeg} plantas hasta ${formatFloor(actualTarget)}.`,
    };
  }

  // Final 2 missions: two-step signed jump (e.g. -2 + 7 - 9)
  const step1 = randInt(4, 7);
  const step2 = randInt(5, 8);
  const rawBase = missionIndex === 4 ? randInt(-4, -1) : randInt(1, 4);
  const mid = rawBase + (missionIndex === 4 ? step1 : -step1);
  const finalTarget = Math.max(
    ELEVATOR_MIN_FLOOR,
    Math.min(ELEVATOR_MAX_FLOOR, mid + (missionIndex === 4 ? -step2 : step2))
  );
  const adjStep2 = Math.abs(finalTarget - mid);
  const opStr =
    missionIndex === 4
      ? `(${formatFloor(rawBase)}) + ${step1} − ${adjStep2} = ?`
      : `(${formatFloor(rawBase)}) − ${step1} + ${adjStep2} = ?`;

  return {
    id: `elev-${missionIndex}-${Date.now()}`,
    missionNumber,
    startFloor,
    targetFloor: finalTarget,
    tag: 'Ruta combinada de signos',
    storyPrompt: `Calcula el destino final de la carga de cristales y detén la cabina en la planta correcta:`,
    operationLabel: opStr,
    hint: `Hazlo en dos pasos: primero llegas a ${formatFloor(mid)}, y con el segundo tramo aterrizas justo en ${formatFloor(finalTarget)}.`,
  };
}

// ---------------------------------------------------------------------------
// World 2 · Chapter 2 (11-13): La Balanza de Ecuaciones (ax + b = c)
// ---------------------------------------------------------------------------

export interface BalanceState {
  coeffX: number; // e.g., 2 for 2x
  leftConst: number; // e.g., +4 or -3
  rightConst: number; // e.g., 14
}

export interface BalanceOp {
  id: string;
  label: string;
  kind: 'add' | 'sub' | 'div';
  value: number;
}

export interface BalanceEquationChallenge {
  id: string;
  levelNumber: number;
  initial: BalanceState;
  solutionX: number;
  title: string;
  hint: string;
  ops: BalanceOp[];
}

export function formatBalanceEquation(state: BalanceState): string {
  const xPart = state.coeffX === 1 ? 'x' : `${state.coeffX}x`;
  if (state.leftConst === 0) {
    return `${xPart} = ${state.rightConst}`;
  }
  const sign = state.leftConst > 0 ? '+' : '−';
  return `${xPart} ${sign} ${Math.abs(state.leftConst)} = ${state.rightConst}`;
}

export function isBalanceSolved(state: BalanceState): boolean {
  return state.coeffX === 1 && state.leftConst === 0;
}

export function applyBalanceOp(
  state: BalanceState,
  op: BalanceOp
): { ok: boolean; next: BalanceState; message: string } {
  if (op.kind === 'add') {
    const next = {
      coeffX: state.coeffX,
      leftConst: state.leftConst + op.value,
      rightConst: state.rightConst + op.value,
    };
    const helpful = state.leftConst < 0 && op.value === Math.abs(state.leftConst);
    return {
      ok: true,
      next,
      message: helpful
        ? `¡Perfecto! Al sumar ${op.value} en ambos platillos eliminaste el −${op.value} y la balanza sigue nivelada.`
        : `Sumaste ${op.value} en ambos platillos: ahora tienes ${formatBalanceEquation(next)}.`,
    };
  }

  if (op.kind === 'sub') {
    const next = {
      coeffX: state.coeffX,
      leftConst: state.leftConst - op.value,
      rightConst: state.rightConst - op.value,
    };
    const helpful = state.leftConst > 0 && op.value === state.leftConst;
    return {
      ok: true,
      next,
      message: helpful
        ? `¡Genial! Restaste ${op.value} en los dos lados para dejar las cajas x solas.`
        : `Restaste ${op.value} en ambos lados: ahora tienes ${formatBalanceEquation(next)}.`,
    };
  }

  // Division requires leftConst === 0 and exact integer divisibility so algebra stays clean
  if (state.leftConst !== 0) {
    return {
      ok: false,
      next: state,
      message: `Primero quita las unidades sueltas (${state.leftConst > 0 ? `+${state.leftConst}` : state.leftConst}) antes de dividir ambos lados entre ${op.value}.`,
    };
  }

  if (state.coeffX % op.value !== 0 || state.rightConst % op.value !== 0) {
    return {
      ok: false,
      next: state,
      message: `Dividir entre ${op.value} no reparte las ${state.coeffX} cajas en partes iguales. Prueba dividiendo entre ${state.coeffX}.`,
    };
  }

  const next = {
    coeffX: state.coeffX / op.value,
    leftConst: 0,
    rightConst: state.rightConst / op.value,
  };
  return {
    ok: true,
    next,
    message: `¡Balanza despejada! Dividiste ambos platillos entre ${op.value} y descubriste que x = ${next.rightConst}.`,
  };
}

export function generateBalanceEquation(levelIndex: number): BalanceEquationChallenge {
  const levelNumber = levelIndex + 1;

  const presets: Omit<BalanceEquationChallenge, 'id' | 'levelNumber'>[] = [
    {
      title: 'Equilibrio directo (suma)',
      initial: { coeffX: 1, leftConst: 5, rightConst: 12 },
      solutionX: 7,
      hint: 'Para dejar sola a x, resta 5 en ambos platillos.',
      ops: [
        { id: 'sub-5', label: 'Restar 5 a ambos lados', kind: 'sub', value: 5 },
        { id: 'add-5', label: 'Sumar 5 a ambos lados', kind: 'add', value: 5 },
        { id: 'div-2', label: 'Dividir entre 2', kind: 'div', value: 2 },
      ],
    },
    {
      title: 'Equilibrio directo (resta)',
      initial: { coeffX: 1, leftConst: -4, rightConst: 9 },
      solutionX: 13,
      hint: 'El −4 se cancela sumando 4 en los dos platillos.',
      ops: [
        { id: 'add-4', label: 'Sumar 4 a ambos lados', kind: 'add', value: 4 },
        { id: 'sub-4', label: 'Restar 4 a ambos lados', kind: 'sub', value: 4 },
        { id: 'div-3', label: 'Dividir entre 3', kind: 'div', value: 3 },
      ],
    },
    {
      title: 'Cajas idénticas (división)',
      initial: { coeffX: 3, leftConst: 0, rightConst: 18 },
      solutionX: 6,
      hint: 'Hay 3 cajas x iguales pesando 18 en total: divide ambos platillos entre 3.',
      ops: [
        { id: 'div-3', label: 'Dividir entre 3 ambos lados', kind: 'div', value: 3 },
        { id: 'div-2', label: 'Dividir entre 2 ambos lados', kind: 'div', value: 2 },
        { id: 'sub-3', label: 'Restar 3 a ambos lados', kind: 'sub', value: 3 },
      ],
    },
    {
      title: 'Ecuación en 2 pasos (2x + 4 = 14)',
      initial: { coeffX: 2, leftConst: 4, rightConst: 14 },
      solutionX: 5,
      hint: 'Paso 1: resta 4 a ambos lados (2x = 10). Paso 2: divide ambos lados entre 2.',
      ops: [
        { id: 'sub-4', label: 'Restar 4 a ambos lados', kind: 'sub', value: 4 },
        { id: 'add-4', label: 'Sumar 4 a ambos lados', kind: 'add', value: 4 },
        { id: 'div-2', label: 'Dividir entre 2 ambos lados', kind: 'div', value: 2 },
        { id: 'div-4', label: 'Dividir entre 4 ambos lados', kind: 'div', value: 4 },
      ],
    },
    {
      title: 'Ecuación en 2 pasos (3x − 6 = 15)',
      initial: { coeffX: 3, leftConst: -6, rightConst: 15 },
      solutionX: 7,
      hint: 'Paso 1: suma 6 en ambos platillos (3x = 21). Paso 2: divide entre 3.',
      ops: [
        { id: 'add-6', label: 'Sumar 6 a ambos lados', kind: 'add', value: 6 },
        { id: 'sub-6', label: 'Restar 6 a ambos lados', kind: 'sub', value: 6 },
        { id: 'div-3', label: 'Dividir entre 3 ambos lados', kind: 'div', value: 3 },
        { id: 'div-2', label: 'Dividir entre 2 ambos lados', kind: 'div', value: 2 },
      ],
    },
    {
      title: 'Desafío del Taller (4x + 5 = 29)',
      initial: { coeffX: 4, leftConst: 5, rightConst: 29 },
      solutionX: 6,
      hint: 'Paso 1: resta 5 a ambos lados (4x = 24). Paso 2: divide ambos lados entre 4.',
      ops: [
        { id: 'sub-5', label: 'Restar 5 a ambos lados', kind: 'sub', value: 5 },
        { id: 'add-5', label: 'Sumar 5 a ambos lados', kind: 'add', value: 5 },
        { id: 'div-4', label: 'Dividir entre 4 ambos lados', kind: 'div', value: 4 },
        { id: 'div-2', label: 'Dividir entre 2 ambos lados', kind: 'div', value: 2 },
      ],
    },
  ];

  const chosen = presets[levelIndex % presets.length];
  return {
    ...chosen,
    id: `bal-${levelIndex}-${Date.now()}`,
    levelNumber,
  };
}

// ---------------------------------------------------------------------------
// World 2 · Chapter 3 (11-13): El Circuito PEMDAS (Jerarquía y potencias)
// ---------------------------------------------------------------------------

export interface PemdasCircuitNode {
  id: string;
  nodeNumber: number;
  ruleBadge: string;
  expression: string;
  firstStepLabel: string;
  answer: string;
  choices: string[]; // 4 unique choices
  hint: string;
}

export function generatePemdasNode(nodeIndex: number): PemdasCircuitNode {
  const nodeNumber = nodeIndex + 1;

  if (nodeIndex === 0) {
    const a = randInt(3, 8);
    const b = randInt(2, 5);
    const c = randInt(3, 6);
    const ans = a + b * c;
    const trapLeftToRight = (a + b) * c;
    return {
      id: `pemdas-0-${Date.now()}`,
      nodeNumber,
      ruleBadge: 'Multiplicación antes que suma',
      expression: `${a} + ${b} × ${c}`,
      firstStepLabel: `Primero: ${b} × ${c} = ${b * c}`,
      answer: String(ans),
      choices: buildUniqueFourStrings(ans, [trapLeftToRight, ans + b, Math.max(1, ans - c)]),
      hint: `Recuerda PEMDAS: multiplica primero (${b} × ${c} = ${b * c}) y luego suma ${a} → ${ans}.`,
    };
  }

  if (nodeIndex === 1) {
    const a = randInt(2, 5);
    const b = randInt(4, 9);
    const c = randInt(1, 3);
    const ans = a * (b - c);
    const trapNoParen = a * b - c;
    return {
      id: `pemdas-1-${Date.now()}`,
      nodeNumber,
      ruleBadge: 'Paréntesis primero',
      expression: `${a} × (${b} − ${c})`,
      firstStepLabel: `Primero el paréntesis: ${b} − ${c} = ${b - c}`,
      answer: String(ans),
      choices: buildUniqueFourStrings(ans, [trapNoParen, ans + a, Math.max(1, ans - a)]),
      hint: `Resuelve antes lo de dentro del paréntesis: ${b} − ${c} = ${b - c}, y luego multiplica por ${a} → ${ans}.`,
    };
  }

  if (nodeIndex === 2) {
    const base = shuffle([2, 3, 4, 5])[0];
    const exp = base <= 3 ? 3 : 2;
    const powVal = Math.pow(base, exp);
    const add = randInt(4, 12);
    const ans = powVal + add;
    const trapMult = base * exp + add;
    const sup = exp === 3 ? '³' : '²';
    return {
      id: `pemdas-2-${Date.now()}`,
      nodeNumber,
      ruleBadge: 'Potencias antes que sumas',
      expression: `${base}${sup} + ${add}`,
      firstStepLabel: `Primero la potencia: ${base}${sup} = ${powVal}`,
      answer: String(ans),
      choices: buildUniqueFourStrings(ans, [trapMult, ans + base, Math.max(1, ans - 2)]),
      hint: `Una potencia multiplica la base por sí misma: ${base}${sup} = ${powVal}. Luego suma ${add} → ${ans}.`,
    };
  }

  if (nodeIndex === 3) {
    const q = randInt(3, 6);
    const d = randInt(2, 4);
    const dividend = q * d;
    const base = randInt(15, 25);
    const ans = base - q;
    return {
      id: `pemdas-3-${Date.now()}`,
      nodeNumber,
      ruleBadge: 'División antes que resta',
      expression: `${base} − ${dividend} ÷ ${d}`,
      firstStepLabel: `Primero la división: ${dividend} ÷ ${d} = ${q}`,
      answer: String(ans),
      choices: buildUniqueFourStrings(ans, [base + q, ans - d, Math.max(1, Math.round((base - dividend) / d))]),
      hint: `Divide primero: ${dividend} ÷ ${d} = ${q}. Después haz ${base} − ${q} = ${ans}.`,
    };
  }

  if (nodeIndex === 4) {
    const x = randInt(2, 4);
    const y = randInt(2, 4);
    const p = randInt(2, 3);
    const sum = x + y;
    const ans = Math.pow(sum, 2) - p * 3;
    return {
      id: `pemdas-4-${Date.now()}`,
      nodeNumber,
      ruleBadge: 'Paréntesis + Potencia + Producto',
      expression: `(${x} + ${y})² − ${p} × 3`,
      firstStepLabel: `Paréntesis (${sum}) → cuadrado (${sum * sum}) − producto (${p * 3})`,
      answer: String(ans),
      choices: buildUniqueFourStrings(ans, [sum * 2 - p * 3, sum * sum + p * 3, ans + 4]),
      hint: `1) (${x}+${y}) = ${sum}. 2) ${sum}² = ${sum * sum}. 3) ${p}×3 = ${p * 3}. 4) ${sum * sum} − ${p * 3} = ${ans}.`,
    };
  }

  // Final Node 6: Full generator overdrive
  const a = randInt(2, 4);
  const b = randInt(3, 5);
  const c = randInt(2, 3);
  const ans = Math.pow(2, 3) + a * (b + c);
  return {
    id: `pemdas-5-${Date.now()}`,
    nodeNumber,
    ruleBadge: 'Circuito Maestro PEMDAS',
    expression: `2³ + ${a} × (${b} + ${c})`,
    firstStepLabel: `2³ = 8 y (${b} + ${c}) = ${b + c}`,
    answer: String(ans),
    choices: buildUniqueFourStrings(ans, [6 + a * (b + c), 8 + a * b + c, ans + a]),
    hint: `Calcula 2³ = 8 y el paréntesis (${b}+${c}) = ${b + c}. Luego ${a} × ${b + c} = ${a * (b + c)}, y suma 8 → ${ans}.`,
  };
}

// ---------------------------------------------------------------------------
// World 2 · Chapter 4 (11-13): El Observatorio de Proporciones
// ---------------------------------------------------------------------------

export interface ObservatoryMission {
  id: string;
  missionNumber: number;
  category: string;
  prompt: string;
  formulaNote: string;
  barPercent: number; // 0..100 for visual canvas gauge
  barLabel: string;
  answer: string;
  choices: string[]; // 4 unique choices
  hint: string;
}

export function generateObservatoryMission(missionIndex: number): ObservatoryMission {
  const missionNumber = missionIndex + 1;

  const bank: Omit<ObservatoryMission, 'id' | 'missionNumber'>[] = [
    {
      category: 'Porcentaje directo',
      prompt: 'La lente solar capta el 25% de 160 vatios de luz. ¿Cuántos vatios llegan al prisma?',
      formulaNote: '25% de 160 = 160 ÷ 4',
      barPercent: 25,
      barLabel: '25% de 160 W',
      answer: '40 W',
      choices: shuffle(['40 W', '25 W', '80 W', '32 W']),
      hint: 'El 25% equivale a un cuarto (1/4). Divide 160 entre 4 → 40 W.',
    },
    {
      category: 'Descuento comercial',
      prompt: 'Un telescopio portátil cuesta 80 € pero hoy tiene un 20% de descuento. ¿Cuánto cuesta al final?',
      formulaNote: '80 € − 20% de 80 €',
      barPercent: 80,
      barLabel: 'Pagas el 80% de 80 €',
      answer: '64 €',
      choices: shuffle(['64 €', '60 €', '72 €', '16 €']),
      hint: 'El 10% de 80 € son 8 €, así que el 20% son 16 €. Resta 80 − 16 = 64 €.',
    },
    {
      category: 'Proporcionalidad directa',
      prompt: 'Si 3 paneles solares cargan 45 celdas de energía, ¿cuántas celdas cargarán 5 paneles iguales?',
      formulaNote: 'Valor unitario: 45 ÷ 3 = 15 por panel',
      barPercent: 60,
      barLabel: '3 paneles → 45 | 5 paneles → ?',
      answer: '75 celdas',
      choices: shuffle(['75 celdas', '60 celdas', '90 celdas', '50 celdas']),
      hint: 'Cada panel carga 45 ÷ 3 = 15 celdas. Entonces 5 paneles cargan 5 × 15 = 75 celdas.',
    },
    {
      category: 'Escala de planos',
      prompt: 'En el mapa de la bahía a escala 1 : 500, el muelle mide 4 cm dibujados. ¿Cuántos metros mide en la realidad?',
      formulaNote: '4 cm × 500 = 2000 cm → metros',
      barPercent: 50,
      barLabel: 'Escala 1 : 500 · 4 cm en plano',
      answer: '20 m',
      choices: shuffle(['20 m', '200 m', '2 m', '50 m']),
      hint: '4 × 500 = 2000 cm. Como 100 cm son 1 metro, divide 2000 ÷ 100 = 20 metros.',
    },
    {
      category: 'Incremento porcentual',
      prompt: 'Una batería almacena 200 kJ y con la mejora de Kibo aumenta un 15%. ¿Cuál es la nueva capacidad?',
      formulaNote: '200 + 15% de 200',
      barPercent: 85,
      barLabel: '200 kJ + 15% extra',
      answer: '230 kJ',
      choices: shuffle(['230 kJ', '215 kJ', '240 kJ', '170 kJ']),
      hint: 'El 10% de 200 es 20 y el 5% es 10 → el 15% son 30 kJ. Suma 200 + 30 = 230 kJ.',
    },
    {
      category: 'Razón de mezcla óptica',
      prompt: 'Para el cristal azul usamos una razón 2 : 3 de cuarzo y sal marina. Si ponemos 10 kg de cuarzo, ¿cuánta sal marina hace falta?',
      formulaNote: '2 / 3 = 10 / ?',
      barPercent: 67,
      barLabel: 'Razón 2 : 3 → 10 kg : ? kg',
      answer: '15 kg',
      choices: shuffle(['15 kg', '12 kg', '18 kg', '20 kg']),
      hint: 'Para pasar de 2 a 10 multiplicamos por 5. Multiplica también el 3 por 5 → 15 kg.',
    },
  ];

  const item = bank[missionIndex % bank.length];
  return {
    ...item,
    id: `obs-${missionIndex}-${Date.now()}`,
    missionNumber,
  };
}

export function getConstructorChapterMeta(id: 'ascensor-enteros' | 'balanza-ecuaciones' | 'circuito-pemdas' | 'observatorio-proporciones') {
  return getAdventureChapterById(id);
}
