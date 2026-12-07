import { AgeTrackId, Difficulty, TopicId, getTopicsForTrack } from './curriculum';
import { getTableTrickExplanation, toRomanNumeral } from './labHelpers';
import { generateExtendedProblem } from './extendedProblemGenerators';

export type RngFn = () => number;

export type ProblemVisualData =
  | {
      kind: 'area-grid';
      rows: number;
      colsA: number;
      colsB: number;
      highlightSplit: boolean;
    }
  | {
      kind: 'fraction-bars';
      numA: number;
      denA: number;
      numB?: number;
      denB?: number;
      operator?: '+' | '=';
    }
  | {
      kind: 'polygon';
      shape: 'rectangle' | 'triangle';
      base: number;
      height: number;
      askFor: 'area' | 'perimeter';
    }
  | {
      kind: 'number-line';
      start: number;
      delta: number;
      showTarget: boolean;
    }
  | {
      kind: 'ratio-bar';
      partA: number;
      partB: number;
      labelA: string;
      labelB: string;
      percentage?: number;
    }
  | {
      kind: 'balance-scale';
      a: number;
      b: number;
      c: number;
    }
  | {
      kind: 'cartesian-line';
      m: number;
      b: number;
      highlightX?: number;
    }
  | {
      kind: 'right-triangle';
      a: number;
      b: number;
      c: number;
      unknown: 'c' | 'a' | 'sin' | 'tan';
    }
  | {
      kind: 'spinner';
      favorable: number;
      total: number;
      label: string;
    }
  | {
      kind: 'unit-stairs';
      steps: string[];
      fromIndex: number;
      toIndex: number;
      stepFactor: string;
      inputValue: string;
    }
  | {
      kind: 'word-problem';
      contextLabel: string;
      datos: string[];
      incognita: string;
      estrategia: string;
    }
  | {
      kind: 'power-square';
      a: number;
      b: number;
      mode: 'identity' | 'power';
      label: string;
    }
  | {
      kind: 'solid-3d';
      shape: 'prism' | 'cylinder' | 'thales';
      dim1Label: string;
      dim2Label: string;
      dim3Label?: string;
    }
  | {
      kind: 'clock-face';
      hour: number;
      minute: number;
      deltaLabel?: string;
    }
  | {
      kind: 'angle-arc';
      degrees: number;
      label: string;
      secondLabel?: string;
      shape?: 'angle' | 'triangle' | 'circle';
    }
  | {
      kind: 'bar-chart';
      title: string;
      bars: { label: string; value: number }[];
    }
  | {
      kind: 'mult-array';
      rows: number;
      cols: number;
      hideProduct?: boolean;
      highlightSplitRow?: number;
      caption?: string;
    }
  | {
      kind: 'treasure-grid';
      maxCoord: number;
      startX: number;
      startY: number;
      dx?: number;
      dy?: number;
      caption: string;
    }
  | {
      kind: 'roman-plaque';
      roman: string;
      subtitle: string;
    };

export interface MathProblem {
  id: string;
  topicId: TopicId;
  difficulty: Difficulty;
  prompt: string;
  expression?: string;
  answerType: 'number' | 'fraction';
  expectedValue: number;
  expectedDisplay: string;
  unit?: string;
  choices: string[];
  hints: [string, string];
  explanation: string;
  visual: ProblemVisualData;
  contextTag?: string;
  strategyNote?: string;
}

export function randInt(min: number, max: number, rng: RngFn): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function pick<T>(arr: readonly T[], rng: RngFn): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x === 0 ? 1 : x;
}

export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(Math.round((a * b) / gcd(a, b)));
}

export function primeFactors(n: number): number[] {
  const factors: number[] = [];
  let rem = Math.max(2, Math.floor(Math.abs(n)));
  let d = 2;
  while (d * d <= rem) {
    while (rem % d === 0) {
      factors.push(d);
      rem /= d;
    }
    d++;
  }
  if (rem > 1) factors.push(rem);
  return factors;
}

export function simplifyFraction(num: number, den: number): [number, number] {
  if (den === 0) return [num, 1];
  const sign = den < 0 ? -1 : 1;
  const g = gcd(num, den);
  return [(sign * num) / g, Math.abs(den) / g];
}

export function formatFraction(num: number, den: number): string {
  const [n, d] = simplifyFraction(num, den);
  return d === 1 ? `${n}` : `${n}/${d}`;
}

export function formatCleanNumber(n: number, maxDecimals = 2): string {
  const rounded = Number(n.toFixed(maxDecimals));
  return Object.is(rounded, -0) ? '0' : `${rounded}`;
}

const UNIT_SUFFIX_RE =
  /(?:\s*(?:€|%|°|º|cm²|m²|km²|cm2|m2|km2|cm|mm|km|kg|ml|min|euros?|metros?|vasos?|l[áa]pices?|unidades?|[mgslh]))+$/i;

function normalizeSpanishNumberString(raw: string): string {
  const s = raw.trim().replace(/\s+/g, '');
  if (!s) return '';
  // Both dot and comma present: e.g. "1.200,50" (Spanish) or "1,200.50" (English)
  if (s.includes('.') && s.includes(',')) {
    const lastDot = s.lastIndexOf('.');
    const lastComma = s.lastIndexOf(',');
    if (lastComma > lastDot) {
      return s.replace(/\./g, '').replace(',', '.');
    }
    return s.replace(/,/g, '');
  }
  // Spanish thousands separator with dots only: e.g. "1.200", "25.000", "1.000.000"
  // Leading digit must be 1-9 so "0.125" remains a decimal.
  if (/^[+-]?[1-9]\d{0,2}(?:\.\d{3})+$/.test(s)) {
    return s.replace(/\./g, '');
  }
  // Single or decimal comma: "1,5" -> "1.5"
  return s.replace(',', '.');
}

export function parseNumericOrFraction(raw: string): number | null {
  if (typeof raw !== 'string') return null;
  let cleaned = raw
    .trim()
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/^[a-zA-Z]\s*=\s*/, '')
    .replace(UNIT_SUFFIX_RE, '')
    .trim();

  if (!cleaned) return null;

  // Mixed number: e.g. "1 1/2" or "-2 3/4" (MUST run before collapsing spaces!)
  const mixedMatch = cleaned.match(/^([+-]?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixedMatch) {
    const whole = Number(mixedMatch[1]);
    const num = Number(mixedMatch[2]);
    const den = Number(mixedMatch[3]);
    if (!Number.isFinite(whole) || !Number.isFinite(num) || !Number.isFinite(den) || den <= 0) {
      return null;
    }
    const sign = mixedMatch[1].startsWith('-') ? -1 : 1;
    return sign * (Math.abs(whole) + num / den);
  }

  // Strict simple fraction: rejects "/5" or "5/" (no empty numerator/denominator)
  if (cleaned.includes('/')) {
    const fracMatch = cleaned.match(
      /^([+-]?(?:\d+(?:[.,]\d+)?|\.\d+))\s*\/\s*([+-]?(?:\d+(?:[.,]\d+)?|\.\d+))$/
    );
    if (!fracMatch) return null;
    const num = Number(normalizeSpanishNumberString(fracMatch[1]));
    const den = Number(normalizeSpanishNumberString(fracMatch[2]));
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
    return num / den;
  }

  // Space-separated thousands: e.g. "1 200" or "12 500,5"
  if (/^[+-]?[1-9]\d{0,2}(?:\s\d{3})+(?:[.,]\d+)?$/.test(cleaned)) {
    cleaned = cleaned.replace(/\s+/g, '');
  }

  const normalized = normalizeSpanishNumberString(cleaned);
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(normalized)) return null;
  const val = Number(normalized);
  return Number.isFinite(val) ? val : null;
}

export function evaluateAnswer(problem: MathProblem, userInput: string): boolean {
  const parsed = parseNumericOrFraction(userInput);
  if (parsed === null) return false;
  if (Math.abs(parsed - problem.expectedValue) >= 1e-3) return false;

  // When the prompt explicitly asks for a simplified/irreducible fraction and the student
  // entered a fraction a/b, verify that gcd(|a|, |b|) === 1 (e.g. reject 6/12 when 1/2 is asked).
  const asksSimplified =
    /^\s*(?:simplifica|reduce)\b|\birreducible\b/i.test(problem.prompt) &&
    problem.expectedDisplay.includes('/');
  if (asksSimplified) {
    const trimmed = userInput.trim().replace(/[\u2212\u2013]/g, '-');
    const frac = trimmed.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
    if (frac) {
      const a = Math.abs(Number(frac[1]));
      const b = Math.abs(Number(frac[2]));
      if (b > 0 && gcd(a, b) > 1) {
        return false;
      }
    }
  }

  return true;
}

function shuffleWithRng<T>(items: T[], rng: RngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function buildNumericChoices(
  correct: number,
  candidates: number[],
  rng: RngFn,
  allowNegative = false,
  decimals = Number.isInteger(correct) ? 0 : 2
): string[] {
  const fmt = (n: number) => formatCleanNumber(n, decimals);
  const set = new Set<string>([fmt(correct)]);
  for (const c of candidates) {
    if (!allowNegative && c < 0) continue;
    if (Number.isFinite(c)) {
      set.add(fmt(c));
    }
    if (set.size === 4) break;
  }
  const step = decimals > 0 ? 0.5 : 1;
  let guard = 0;
  while (set.size < 4 && guard < 40) {
    guard++;
    const dir = guard % 2 === 0 ? 1 : -1;
    const candidate = correct + dir * step * Math.ceil(guard / 2);
    if (!allowNegative && candidate < 0) continue;
    set.add(fmt(candidate));
  }
  return shuffleWithRng(Array.from(set), rng);
}

export function buildFractionChoices(
  num: number,
  den: number,
  candidates: [number, number][],
  rng: RngFn
): string[] {
  const correctStr = formatFraction(num, den);
  const set = new Set<string>([correctStr]);
  for (const [cn, cd] of candidates) {
    if (cd <= 0 || cn <= 0) continue;
    set.add(formatFraction(cn, cd));
    if (set.size === 4) break;
  }
  let extra = 1;
  while (set.size < 4 && extra < 20) {
    set.add(formatFraction(num + extra, den + 1));
    extra++;
  }
  return shuffleWithRng(Array.from(set), rng);
}

export function makeId(topicId: TopicId, rng: RngFn): string {
  return `${topicId}_${Math.floor(rng() * 1e9).toString(36)}`;
}

// ============================================================================
// EXPLORADORES (8–10 años)
// ============================================================================

function generateAritmetica(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const rows = randInt(3, 7, rng);
    const colsA = 10;
    const colsB = randInt(2, 6, rng);
    const totalCols = colsA + colsB;
    const answer = rows * totalCols;
    return {
      id: makeId('aritmetica-visual', rng),
      topicId: 'aritmetica-visual',
      difficulty,
      prompt: `Descompón el rectángulo en decenas y unidades: ¿cuánto es ${rows} × ${totalCols}?`,
      expression: `${rows} × (${colsA} + ${colsB})`,
      answerType: 'number',
      expectedValue: answer,
      expectedDisplay: `${answer}`,
      choices: buildNumericChoices(answer, [answer + rows, answer - rows, rows * colsA + colsB, answer + 10], rng),
      hints: [
        `Separa ${totalCols} en ${colsA} + ${colsB} y multiplica cada parte por ${rows}.`,
        `Primero calcula ${rows} × ${colsA} = ${rows * colsA}, y luego súmale ${rows} × ${colsB} = ${rows * colsB}.`,
      ],
      explanation: `${rows} × ${totalCols} = (${rows} × ${colsA}) + (${rows} × ${colsB}) = ${rows * colsA} + ${rows * colsB} = ${answer}.`,
      visual: { kind: 'area-grid', rows, colsA, colsB, highlightSplit: true },
    };
  }

  if (difficulty === 'intermedio') {
    const rows = randInt(6, 9, rng);
    const colsA = randInt(10, 20, rng);
    const colsB = randInt(3, 8, rng);
    const totalCols = colsA + colsB;
    const answer = rows * totalCols;
    return {
      id: makeId('aritmetica-visual', rng),
      topicId: 'aritmetica-visual',
      difficulty,
      prompt: `Usa la propiedad distributiva para calcular mentalmente ${rows} × ${totalCols}.`,
      expression: `${rows} × ${totalCols}`,
      answerType: 'number',
      expectedValue: answer,
      expectedDisplay: `${answer}`,
      choices: buildNumericChoices(answer, [answer + rows, answer - 10, answer + 12, rows * colsA + colsB], rng),
      hints: [
        `Divide ${totalCols} en dos números cómodos: ${colsA} y ${colsB}.`,
        `Suma ${rows * colsA} + ${rows * colsB} para encontrar el área total.`,
      ],
      explanation: `Al descomponer ${totalCols} = ${colsA} + ${colsB}, obtenemos ${rows}×${colsA} = ${rows * colsA} y ${rows}×${colsB} = ${rows * colsB}. La suma es ${answer}.`,
      visual: { kind: 'area-grid', rows, colsA, colsB, highlightSplit: true },
    };
  }

  const a = randInt(4, 9, rng);
  const b = randInt(3, 8, rng);
  const c = randInt(2, 6, rng);
  const d = randInt(5, 14, rng);
  const answer = a * (b + c) - d;
  return {
    id: makeId('aritmetica-visual', rng),
    topicId: 'aritmetica-visual',
    difficulty,
    prompt: `Aplica la jerarquía de operaciones y calcula el resultado exacto.`,
    expression: `${a} × (${b} + ${c}) − ${d}`,
    answerType: 'number',
    expectedValue: answer,
    expectedDisplay: `${answer}`,
    choices: buildNumericChoices(answer, [a * b + c - d, a * (b + c) + d, answer + a, answer - c], rng),
    hints: [
      'Recuerda resolver primero lo que está dentro del paréntesis antes de multiplicar.',
      `Dentro del paréntesis: ${b} + ${c} = ${b + c}. Ahora multiplica por ${a} y luego resta ${d}.`,
    ],
    explanation: `Primero el paréntesis: ${b} + ${c} = ${b + c}. Después el producto: ${a} × ${b + c} = ${a * (b + c)}. Finalmente restamos ${d}: ${a * (b + c)} − ${d} = ${answer}.`,
    visual: { kind: 'area-grid', rows: a, colsA: b, colsB: c, highlightSplit: true },
  };
}

function generateFracciones(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const den = pick([4, 6, 8, 10], rng);
    const numA = randInt(1, Math.floor(den / 2), rng);
    const numB = randInt(1, den - numA, rng);
    const sumNum = numA + numB;
    const [sn, sd] = simplifyFraction(sumNum, den);
    const display = formatFraction(sn, sd);
    return {
      id: makeId('fracciones-porciones', rng),
      topicId: 'fracciones-porciones',
      difficulty,
      prompt: `Suma las dos barras con igual denominador y simplifica si es posible.`,
      expression: `${numA}/${den} + ${numB}/${den}`,
      answerType: 'fraction',
      expectedValue: sn / sd,
      expectedDisplay: display,
      choices: buildFractionChoices(
        sn,
        sd,
        [
          [sumNum, den * 2],
          [Math.max(1, sumNum - 1), den],
          [sumNum + 1, den],
          [numA * numB, den],
        ],
        rng
      ),
      hints: [
        'Cuando dos fracciones tienen el mismo denominador, solo sumas los numeradores y conservas el denominador.',
        `Suma ${numA} + ${numB} = ${sumNum} sobre ${den}${sn !== sumNum ? `, y luego simplifica dividiendo por ${sumNum / sn}` : ''}.`,
      ],
      explanation: `${numA}/${den} + ${numB}/${den} = ${sumNum}/${den}${sn !== sumNum || sd !== den ? ` = ${display}` : ''}.`,
      visual: { kind: 'fraction-bars', numA, denA: den, numB, denB: den, operator: '+' },
    };
  }

  if (difficulty === 'intermedio') {
    const basePairs: [number, number, number][] = [
      [1, 2, 3],
      [2, 3, 2],
      [3, 4, 2],
      [2, 5, 2],
      [3, 5, 2],
      [1, 3, 4],
    ];
    const [num, den, factor] = pick(basePairs, rng);
    const targetDen = den * factor;
    const answer = num * factor;
    return {
      id: makeId('fracciones-porciones', rng),
      topicId: 'fracciones-porciones',
      difficulty,
      prompt: `¿Qué numerador hace que estas dos fracciones sean equivalentes?`,
      expression: `${num}/${den} = ?/${targetDen}`,
      answerType: 'number',
      expectedValue: answer,
      expectedDisplay: `${answer}`,
      choices: buildNumericChoices(answer, [num + factor, answer + 1, Math.max(1, answer - 1), targetDen - num], rng),
      hints: [
        `Observa por cuánto se multiplicó el denominador para pasar de ${den} a ${targetDen}.`,
        `Como ${den} × ${factor} = ${targetDen}, multiplica también el numerador ${num} por ${factor}.`,
      ],
      explanation: `Al multiplicar numerador y denominador por ${factor}, la proporción no cambia: (${num}×${factor})/(${den}×${factor}) = ${answer}/${targetDen}.`,
      visual: { kind: 'fraction-bars', numA: num, denA: den, numB: answer, denB: targetDen, operator: '=' },
    };
  }

  const combos: [number, number, number, number][] = [
    [1, 2, 1, 4],
    [1, 2, 1, 3],
    [2, 3, 1, 6],
    [3, 4, 1, 8],
    [1, 3, 1, 6],
    [2, 5, 3, 10],
  ];
  const [n1, d1, n2, d2] = pick(combos, rng);
  const rawNum = n1 * d2 + n2 * d1;
  const rawDen = d1 * d2;
  const [sn, sd] = simplifyFraction(rawNum, rawDen);
  const display = formatFraction(sn, sd);
  const commonDen = (d1 * d2) / gcd(d1, d2);
  return {
    id: makeId('fracciones-porciones', rng),
    topicId: 'fracciones-porciones',
    difficulty,
    prompt: `Suma las dos fracciones convirtiéndolas primero a un denominador común.`,
    expression: `${n1}/${d1} + ${n2}/${d2}`,
    answerType: 'fraction',
    expectedValue: sn / sd,
    expectedDisplay: display,
    choices: buildFractionChoices(
      sn,
      sd,
      [
        [n1 + n2, d1 + d2],
        [sn + 1, sd],
        [Math.max(1, sn - 1), sd],
        [n1 + n2, commonDen],
      ],
      rng
    ),
    hints: [
      `Busca un denominador común para ${d1} y ${d2}: el mínimo común múltiplo es ${commonDen}.`,
      `Convierte ambas fracciones a denominador ${commonDen}: ${(n1 * commonDen) / d1}/${commonDen} + ${(n2 * commonDen) / d2}/${commonDen}.`,
    ],
    explanation: `Con denominador común ${commonDen}: ${(n1 * commonDen) / d1}/${commonDen} + ${(n2 * commonDen) / d2}/${commonDen} = ${((n1 * commonDen) / d1) + ((n2 * commonDen) / d2)}/${commonDen} = ${display}.`,
    visual: { kind: 'fraction-bars', numA: n1, denA: d1, numB: n2, denB: d2, operator: '+' },
  };
}

function generateDecimales(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const aTenths = randInt(12, 48, rng);
    const bTenths = randInt(11, 39, rng);
    const a = aTenths / 10;
    const b = bTenths / 10;
    const answer = Number(((aTenths + bTenths) / 10).toFixed(1));
    const display = formatCleanNumber(answer, 1);
    return {
      id: makeId('decimales-dinero', rng),
      topicId: 'decimales-dinero',
      difficulty,
      prompt: `Suma estas dos cantidades decimales alineando unidades y décimas.`,
      expression: `${a.toFixed(1)} + ${b.toFixed(1)}`,
      answerType: 'number',
      expectedValue: answer,
      expectedDisplay: display,
      choices: buildNumericChoices(answer, [answer + 1, answer - 0.1, answer + 0.2, Math.max(0.5, answer - 1)], rng, false, 1),
      hints: [
        'Suma primero las partes enteras y después las décimas (si pasan de 10 décimas, llevas 1 unidad).',
        `${Math.floor(a)} + ${Math.floor(b)} = ${Math.floor(a) + Math.floor(b)}, y las décimas suman ${((aTenths % 10) + (bTenths % 10)) / 10}.`,
      ],
      explanation: `Alineando la coma: ${a.toFixed(1)} + ${b.toFixed(1)} = ${display}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Valor posicional decimal',
        datos: [`Sumando 1: ${a.toFixed(1)}`, `Sumando 2: ${b.toFixed(1)}`],
        incognita: 'Suma total exacta',
        estrategia: 'Alinear coma con coma',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const bill = pick([10, 20], rng);
    const priceCents = pick([350, 425, 575, 640, 725, 860], rng);
    const price = priceCents / 100;
    const change = Number(((bill * 100 - priceCents) / 100).toFixed(2));
    const display = formatCleanNumber(change, 2);
    return {
      id: makeId('decimales-dinero', rng),
      topicId: 'decimales-dinero',
      difficulty,
      prompt: `Compras un libro que cuesta ${price.toFixed(2)} € y pagas con un billete de ${bill} €. ¿Cuánto cambio te devuelven?`,
      expression: `${bill}.00 € − ${price.toFixed(2)} €`,
      answerType: 'number',
      expectedValue: change,
      expectedDisplay: display,
      unit: '€',
      choices: buildNumericChoices(change, [change + 1, change - 0.5, bill - Math.floor(price), change + 0.25], rng, false, 2),
      hints: [
        `Completa primero los céntimos de ${price.toFixed(2)} € hasta el siguiente euro entero (${Math.ceil(price)} €).`,
        `Faltan ${(Math.ceil(price) - price).toFixed(2)} € hasta ${Math.ceil(price)} €, y de ahí faltan ${bill - Math.ceil(price)} € hasta ${bill} €.`,
      ],
      explanation: `${bill}.00 − ${price.toFixed(2)} = ${display} € de cambio exacto.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Compra en librería',
        datos: [`Billete entregado: ${bill} €`, `Precio del libro: ${price.toFixed(2)} €`],
        incognita: 'Cambio a devolver (€)',
        estrategia: 'Restar decimales o completar al euro',
      },
    };
  }

  const unitPriceCents = pick([125, 150, 225, 250, 320], rng);
  const qty = randInt(3, 6, rng);
  const total = Number(((unitPriceCents * qty) / 100).toFixed(2));
  const display = formatCleanNumber(total, 2);
  return {
    id: makeId('decimales-dinero', rng),
    topicId: 'decimales-dinero',
    difficulty,
    prompt: `Cada cuaderno cuesta ${(unitPriceCents / 100).toFixed(2)} €. ¿Cuánto cuestan ${qty} cuadernos iguales?`,
    expression: `${(unitPriceCents / 100).toFixed(2)} € × ${qty}`,
    answerType: 'number',
    expectedValue: total,
    expectedDisplay: display,
    unit: '€',
    choices: buildNumericChoices(total, [total + 1, total - 0.5, total + (unitPriceCents / 100), Math.max(1, total - 1.5)], rng, false, 2),
    hints: [
      `Multiplica primero los euros enteros por ${qty} y después los céntimos por ${qty}.`,
      `${Math.floor(unitPriceCents / 100)} € × ${qty} = ${Math.floor(unitPriceCents / 100) * qty} €, y ${unitPriceCents % 100} cént. × ${qty} = ${(unitPriceCents % 100) * qty} céntimos.`,
    ],
    explanation: `${(unitPriceCents / 100).toFixed(2)} × ${qty} = ${display} € en total.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Precio múltiple',
      datos: [`Precio por cuaderno: ${(unitPriceCents / 100).toFixed(2)} €`, `Cantidad: ${qty} cuadernos`],
      incognita: 'Coste total (€)',
      estrategia: 'Multiplicar euros y céntimos por separado',
    },
  };
}

function generateMedidasUnidades(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const scenarios = [
      { steps: ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'], from: 3, to: 5, val: randInt(2, 9, rng), mult: 100, label: 'metros a centímetros' },
      { steps: ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'], from: 0, to: 3, val: randInt(2, 7, rng), mult: 1000, label: 'kilómetros a metros' },
      { steps: ['kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg'], from: 0, to: 3, val: randInt(2, 6, rng), mult: 1000, label: 'kilogramos a gramos' },
      { steps: ['kL', 'hL', 'daL', 'L', 'dL', 'cL', 'mL'], from: 3, to: 6, val: randInt(2, 5, rng), mult: 1000, label: 'litros a mililitros' },
    ];
    const s = pick(scenarios, rng);
    const ans = s.val * s.mult;
    const fromU = s.steps[s.from];
    const toU = s.steps[s.to];
    const diff = s.to - s.from;
    return {
      id: makeId('medidas-unidades', rng),
      topicId: 'medidas-unidades',
      difficulty,
      prompt: `Convierte ${s.val} ${fromU} a ${toU} bajando por la escalera métrica (${s.label}).`,
      expression: `${s.val} ${fromU} = ? ${toU}`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      unit: toU,
      choices: buildNumericChoices(ans, [s.val * (s.mult / 10), s.val * s.mult * 10, s.val * 10, ans + s.mult], rng),
      hints: [
        `De ${fromU} a ${toU} bajas ${diff} peldaños: cada peldaño que bajas multiplica por 10.`,
        `Multiplica ${s.val} × ${s.mult} (añade ${diff} ceros).`,
      ],
      explanation: `Al bajar ${diff} peldaños multiplicamos por 10^${diff} = ${s.mult}: ${s.val} × ${s.mult} = ${ans} ${toU}.`,
      visual: {
        kind: 'unit-stairs',
        steps: s.steps,
        fromIndex: s.from,
        toIndex: s.to,
        stepFactor: '×10',
        inputValue: `${s.val} ${fromU}`,
      },
    };
  }

  if (difficulty === 'intermedio') {
    const goUp = rng() < 0.6;
    if (goUp) {
      const meters = pick([1500, 2400, 3500, 4200, 6500], rng);
      const ans = meters / 1000;
      const display = formatCleanNumber(ans, 2);
      return {
        id: makeId('medidas-unidades', rng),
        topicId: 'medidas-unidades',
        difficulty,
        prompt: `Una pista mide ${meters} metros. ¿A cuántos kilómetros equivale?`,
        expression: `${meters} m = ? km`,
        answerType: 'number',
        expectedValue: ans,
        expectedDisplay: display,
        unit: 'km',
        choices: buildNumericChoices(ans, [meters / 100, meters / 10, ans + 1, Math.max(0.5, ans - 0.5)], rng, false, 2),
        hints: [
          'Para subir de metros (m) a kilómetros (km) subes 3 peldaños, así que divides entre 1000.',
          `Desplaza la coma 3 posiciones hacia la izquierda en ${meters}.`,
        ],
        explanation: `Subir 3 peldaños divide entre 1000: ${meters} ÷ 1000 = ${display} km.`,
        visual: {
          kind: 'unit-stairs',
          steps: ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'],
          fromIndex: 3,
          toIndex: 0,
          stepFactor: '÷10',
          inputValue: `${meters} m`,
        },
      };
    } else {
      const hours = randInt(2, 4, rng);
      const extraMin = pick([15, 20, 30, 45], rng);
      const ans = hours * 60 + extraMin;
      return {
        id: makeId('medidas-unidades', rng),
        topicId: 'medidas-unidades',
        difficulty,
        prompt: `Una excursión dura ${hours} horas y ${extraMin} minutos. ¿Cuántos minutos son en total?`,
        expression: `${hours} h ${extraMin} min = ? min`,
        answerType: 'number',
        expectedValue: ans,
        expectedDisplay: `${ans}`,
        unit: 'min',
        choices: buildNumericChoices(ans, [hours * 100 + extraMin, hours * 60, ans + 15, ans - 15], rng),
        hints: [
          'Recuerda que el tiempo es sexagesimal: cada hora tiene 60 minutos (no 100).',
          `Multiplica ${hours} × 60 = ${hours * 60} minutos y luego suma los ${extraMin} minutos extra.`,
        ],
        explanation: `${hours} × 60 = ${hours * 60} min. Sumando ${extraMin} min obtenemos ${ans} minutos.`,
        visual: {
          kind: 'word-problem',
          contextLabel: 'Conversión de tiempo',
          datos: [`Horas: ${hours} h (1 h = 60 min)`, `Minutos extra: ${extraMin} min`],
          incognita: 'Duración total en minutos',
          estrategia: 'Horas × 60 + minutos',
        },
      };
    }
  }

  // desafio: mixed units comparison/sum
  const mPart = randInt(2, 5, rng);
  const cmPart = pick([35, 45, 60, 75, 80], rng);
  const ans = mPart * 100 + cmPart;
  return {
    id: makeId('medidas-unidades', rng),
    topicId: 'medidas-unidades',
    difficulty,
    prompt: `Una cuerda mide ${mPart} metros y ${cmPart} centímetros. ¿Cuál es su longitud total expresada en centímetros?`,
    expression: `${mPart} m + ${cmPart} cm = ? cm`,
    answerType: 'number',
    expectedValue: ans,
    expectedDisplay: `${ans}`,
    unit: 'cm',
    choices: buildNumericChoices(ans, [mPart * 10 + cmPart, mPart * 1000 + cmPart, ans + 100, ans - 10], rng),
    hints: [
      'Nunca sumes unidades distintas directamente: pasa primero los metros a centímetros.',
      `Como 1 m = 100 cm, ${mPart} m son ${mPart * 100} cm. Ahora suma ${cmPart} cm.`,
    ],
    explanation: `Convertimos ${mPart} m = ${mPart * 100} cm y sumamos: ${mPart * 100} + ${cmPart} = ${ans} cm.`,
    visual: {
      kind: 'unit-stairs',
      steps: ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'],
      fromIndex: 3,
      toIndex: 5,
      stepFactor: '×10',
      inputValue: `${mPart} m + ${cmPart} cm`,
    },
  };
}

function generateMultiplosDivisores(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const divisor = randInt(4, 9, rng);
    const quotient = randInt(4, 9, rng);
    const rem = randInt(1, divisor - 1, rng);
    const dividend = divisor * quotient + rem;
    return {
      id: makeId('multiplos-divisores', rng),
      topicId: 'multiplos-divisores',
      difficulty,
      prompt: `Al repartir ${dividend} cromos en sobres de ${divisor} unidades, ¿cuántos cromos sobran (cuál es el resto)?`,
      expression: `${dividend} ÷ ${divisor}  ⇒  resto = ?`,
      answerType: 'number',
      expectedValue: rem,
      expectedDisplay: `${rem}`,
      unit: 'cromos',
      choices: buildNumericChoices(rem, [quotient, rem + 1, Math.max(0, rem - 1), divisor - rem], rng),
      hints: [
        `Busca el mayor múltiplo de ${divisor} que sea menor o igual que ${dividend}.`,
        `${divisor} × ${quotient} = ${divisor * quotient}. Resta eso a ${dividend} para hallar el resto.`,
      ],
      explanation: `${dividend} = ${divisor} × ${quotient} + ${rem}. Por tanto, se llenan ${quotient} sobres y sobran ${rem} cromos.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'División con resto',
        datos: [`Total a repartir: ${dividend}`, `Tamaño de cada sobre: ${divisor}`],
        incognita: 'Resto (sobrantes)',
        estrategia: 'D = d × c + r',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const divisor = pick([3, 4, 6, 7, 8], rng);
    const mult = randInt(5, 11, rng);
    const target = divisor * mult;
    // Build 3 non-multiples + 1 multiple
    const wrong1 = target + 1;
    const wrong2 = target - 1;
    const wrong3 = target + 2;
    return {
      id: makeId('multiplos-divisores', rng),
      topicId: 'multiplos-divisores',
      difficulty,
      prompt: `¿Cuál de estos cuatro números es múltiplo exacto de ${divisor}?`,
      expression: `Divisible por ${divisor} (resto 0)`,
      answerType: 'number',
      expectedValue: target,
      expectedDisplay: `${target}`,
      choices: buildNumericChoices(target, [wrong1, wrong2, wrong3], rng),
      hints: [
        `Un número es múltiplo de ${divisor} cuando al dividirlo entre ${divisor} el resto es 0.`,
        `Prueba multiplicando ${divisor} por números cercanos a ${mult}: ${divisor} × ${mult - 1} = ${divisor * (mult - 1)}, ${divisor} × ${mult} = ?`,
      ],
      explanation: `${target} ÷ ${divisor} = ${mult} con resto 0, así que ${target} es el único múltiplo exacto de ${divisor}.`,
      visual: {
        kind: 'area-grid',
        rows: divisor,
        colsA: Math.floor(mult / 2),
        colsB: mult - Math.floor(mult / 2),
        highlightSplit: true,
      },
    };
  }

  const n = pick([12, 16, 18, 20, 24, 30], rng);
  let count = 0;
  const divs: number[] = [];
  for (let i = 1; i <= n; i++) {
    if (n % i === 0) {
      count++;
      divs.push(i);
    }
  }
  return {
    id: makeId('multiplos-divisores', rng),
    topicId: 'multiplos-divisores',
    difficulty,
    prompt: `¿Cuántos divisores positivos en total tiene el número ${n} (incluyendo el 1 y el ${n})?`,
    expression: `Divisores de ${n}`,
    answerType: 'number',
    expectedValue: count,
    expectedDisplay: `${count}`,
    unit: 'divisores',
    choices: buildNumericChoices(count, [count - 2, count + 1, count + 2, Math.max(2, count - 1)], rng),
    hints: [
      `Empareja divisores desde los extremos: 1 × ${n}, 2 × ..., hasta llegar al centro.`,
      `Los primeros divisores son ${divs.slice(0, Math.ceil(divs.length / 2)).join(', ')}... cuenta todas las parejas sin repetir.`,
    ],
    explanation: `Los divisores de ${n} son {${divs.join(', ')}}: en total son ${count} divisores.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Parejas de divisores',
      datos: [`Número analizado: ${n}`, `Siempre incluye 1 y ${n}`],
      incognita: 'Cantidad total de divisores',
      estrategia: 'Formar parejas a × b = ' + n,
    },
  };
}

function generateGeometria(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const base = randInt(4, 10, rng);
    const height = randInt(3, 8, rng);
    const askPerimeter = rng() < 0.5;
    const answer = askPerimeter ? 2 * (base + height) : base * height;
    return {
      id: makeId('geometria-poligonos', rng),
      topicId: 'geometria-poligonos',
      difficulty,
      prompt: askPerimeter
        ? `Un rectángulo mide ${base} cm de base y ${height} cm de altura. ¿Cuál es su perímetro?`
        : `Un rectángulo mide ${base} cm de base y ${height} cm de altura. ¿Cuál es su área?`,
      expression: askPerimeter ? `P = 2 × (${base} + ${height})` : `A = ${base} × ${height}`,
      answerType: 'number',
      expectedValue: answer,
      expectedDisplay: `${answer}`,
      unit: askPerimeter ? 'cm' : 'cm²',
      choices: buildNumericChoices(answer, [base * height, 2 * (base + height), base + height, answer + 2], rng),
      hints: [
        askPerimeter
          ? 'El perímetro es la suma de los cuatro lados que rodean la figura.'
          : 'El área cuenta cuántos cuadrados de 1 cm² caben en el interior.',
        askPerimeter
          ? `Suma dos bases y dos alturas: ${base} + ${base} + ${height} + ${height}.`
          : `Multiplica la base (${base}) por la altura (${height}).`,
      ],
      explanation: askPerimeter
        ? `El perímetro suma todos los bordes: 2 × (${base} + ${height}) = 2 × ${base + height} = ${answer} cm.`
        : `El área del rectángulo es base × altura: ${base} × ${height} = ${answer} cm².`,
      visual: { kind: 'polygon', shape: 'rectangle', base, height, askFor: askPerimeter ? 'perimeter' : 'area' },
    };
  }

  if (difficulty === 'intermedio') {
    const base = randInt(2, 7, rng) * 2;
    const height = randInt(3, 9, rng);
    const answer = (base * height) / 2;
    return {
      id: makeId('geometria-poligonos', rng),
      topicId: 'geometria-poligonos',
      difficulty,
      prompt: `Calcula el área de este triángulo de base ${base} cm y altura ${height} cm.`,
      expression: `A△ = (${base} × ${height}) / 2`,
      answerType: 'number',
      expectedValue: answer,
      expectedDisplay: `${answer}`,
      unit: 'cm²',
      choices: buildNumericChoices(answer, [base * height, base + height, answer + base / 2, Math.max(1, answer - 2)], rng),
      hints: [
        'Un triángulo ocupa exactamente la mitad de la superficie de un rectángulo con la misma base y altura.',
        `Primero calcula ${base} × ${height} = ${base * height} y luego divide el resultado entre 2.`,
      ],
      explanation: `Área del triángulo = (base × altura) / 2 = (${base} × ${height}) / 2 = ${base * height} / 2 = ${answer} cm².`,
      visual: { kind: 'polygon', shape: 'triangle', base, height, askFor: 'area' },
    };
  }

  const height = randInt(4, 9, rng);
  const base = randInt(5, 12, rng);
  const area = base * height;
  return {
    id: makeId('geometria-poligonos', rng),
    topicId: 'geometria-poligonos',
    difficulty,
    prompt: `Un rectángulo tiene un área total de ${area} cm² y una altura de ${height} cm. ¿Cuánto mide su perímetro?`,
    expression: `Área = ${area} cm², altura = ${height} cm`,
    answerType: 'number',
    expectedValue: 2 * (base + height),
    expectedDisplay: `${2 * (base + height)}`,
    unit: 'cm',
    choices: buildNumericChoices(
      2 * (base + height),
      [base, base + height, 2 * (base + height) + 4, area - height],
      rng
    ),
    hints: [
      `Primero halla la base desconocida dividiendo el área (${area}) entre la altura (${height}).`,
      `La base es ${area} ÷ ${height} = ${base} cm. Ahora suma los cuatro lados: 2 × (${base} + ${height}).`,
    ],
    explanation: `De Área = base × altura despejamos base = ${area} / ${height} = ${base} cm. Por tanto, el perímetro es 2 × (${base} + ${height}) = ${2 * (base + height)} cm.`,
    visual: { kind: 'polygon', shape: 'rectangle', base, height, askFor: 'perimeter' },
  };
}

function generateProblemasCotidianos(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const packs = randInt(4, 8, rng);
    const perPack = randInt(6, 12, rng);
    const gifted = randInt(5, 14, rng);
    const ans = packs * perPack - gifted;
    return {
      id: makeId('problemas-cotidianos', rng),
      topicId: 'problemas-cotidianos',
      difficulty,
      prompt: `Lucía compró ${packs} cajas con ${perPack} lápices cada una y regaló ${gifted} lápices a sus compañeros. ¿Cuántos lápices le quedan?`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      unit: 'lápices',
      choices: buildNumericChoices(ans, [packs * perPack + gifted, packs * perPack, ans + perPack, Math.max(1, ans - 4)], rng),
      hints: [
        'Resuélvelo en dos pasos: primero averigua cuántos lápices tenía al principio y luego resta los que regaló.',
        `Al principio tenía ${packs} × ${perPack} = ${packs * perPack} lápices. Ahora réstale ${gifted}.`,
      ],
      explanation: `Paso 1: ${packs} × ${perPack} = ${packs * perPack} lápices iniciales. Paso 2: ${packs * perPack} − ${gifted} = ${ans} lápices restantes.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Problema en 2 pasos',
        datos: [`${packs} cajas × ${perPack} lápices`, `Regala: ${gifted} lápices`],
        incognita: 'Lápices que le quedan',
        estrategia: 'Multiplicar y luego restar',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const buses = randInt(3, 5, rng);
    const seats = pick([28, 32, 36, 40], rng);
    const teachers = randInt(4, 8, rng);
    const students = buses * seats - teachers;
    return {
      id: makeId('problemas-cotidianos', rng),
      topicId: 'problemas-cotidianos',
      difficulty,
      prompt: `En una excursión se llenan por completo ${buses} autobuses de ${seats} plazas cada uno. Si viajan ${teachers} profesores, ¿cuántos alumnos van a la excursión?`,
      answerType: 'number',
      expectedValue: students,
      expectedDisplay: `${students}`,
      unit: 'alumnos',
      choices: buildNumericChoices(students, [buses * seats, buses * seats + teachers, students - seats, students + 4], rng),
      hints: [
        'Calcula primero cuántas plazas totales hay entre todos los autobuses.',
        `Plazas totales: ${buses} × ${seats} = ${buses * seats}. Ahora resta los ${teachers} profesores para saber los alumnos.`,
      ],
      explanation: `Total de plazas: ${buses} × ${seats} = ${buses * seats}. Al descontar ${teachers} profesores quedan ${students} alumnos.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Excursión escolar',
        datos: [`${buses} autobuses de ${seats} plazas`, `Profesores: ${teachers}`],
        incognita: 'Número de alumnos',
        estrategia: 'Plazas totales − profesores',
      },
    };
  }

  // desafio: budget + unit sharing
  const friends = pick([3, 4, 5], rng);
  const perFriend = randInt(6, 12, rng);
  const pizzaCost = randInt(12, 18, rng);
  const totalBudget = friends * perFriend;
  const drinksCost = totalBudget - pizzaCost;
  return {
    id: makeId('problemas-cotidianos', rng),
    topicId: 'problemas-cotidianos',
    difficulty,
    prompt: `${friends} amigos juntan dinero para una merienda. Si las pizzas cuestan ${pizzaCost} € y las bebidas cuestan ${drinksCost} €, ¿cuánto debe poner cada amigo a partes iguales?`,
    answerType: 'number',
    expectedValue: perFriend,
    expectedDisplay: `${perFriend}`,
    unit: '€',
    choices: buildNumericChoices(perFriend, [totalBudget, perFriend + 2, Math.max(1, perFriend - 2), pizzaCost], rng),
    hints: [
      'Primero suma el gasto total de pizzas y bebidas antes de repartirlo entre los amigos.',
      `Gasto total: ${pizzaCost} + ${drinksCost} = ${totalBudget} €. Ahora divide entre ${friends} amigos.`,
    ],
    explanation: `Coste total = ${pizzaCost} + ${drinksCost} = ${totalBudget} €. Repartido entre ${friends} amigos: ${totalBudget} ÷ ${friends} = ${perFriend} € cada uno.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Reparto de gastos',
      datos: [`Pizzas: ${pizzaCost} €`, `Bebidas: ${drinksCost} €`, `Amigos: ${friends}`],
      incognita: 'Aporte de cada amigo (€)',
      estrategia: 'Sumar el total y dividir',
    },
  };
}

// ============================================================================
// CONSTRUCTORES (11–13 años)
// ============================================================================

function generateEnteros(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const start = randInt(-6, 4, rng);
    const delta = pick([-5, -4, -3, 3, 4, 5, 6], rng);
    const answer = start + delta;
    const signStr = delta >= 0 ? `+ ${delta}` : `− ${Math.abs(delta)}`;
    return {
      id: makeId('enteros-recta', rng),
      topicId: 'enteros-recta',
      difficulty,
      prompt: `Empiezas en ${start} en la recta numérica y te desplazas ${delta >= 0 ? `${delta} unidades a la derecha` : `${Math.abs(delta)} unidades a la izquierda`}. ¿Dónde aterrizas?`,
      expression: `${start} ${signStr}`,
      answerType: 'number',
      expectedValue: answer,
      expectedDisplay: `${answer}`,
      choices: buildNumericChoices(answer, [start - delta, -answer, answer + 2, answer - 2], rng, true),
      hints: [
        delta >= 0
          ? 'Sumar un número positivo te mueve hacia la derecha en la recta numérica.'
          : 'Restar te mueve hacia la izquierda en la recta numérica, acercándote o entrando en los negativos.',
        `Parte desde ${start} y cuenta ${Math.abs(delta)} pasos ${delta >= 0 ? 'hacia la derecha' : 'hacia la izquierda'}.`,
      ],
      explanation: `Partiendo de ${start} y avanzando ${delta}, llegamos exactamente a ${answer}.`,
      visual: { kind: 'number-line', start, delta, showTarget: false },
    };
  }

  if (difficulty === 'intermedio') {
    const start = randInt(-7, 3, rng);
    const sub = randInt(2, 7, rng);
    const answer = start + sub;
    return {
      id: makeId('enteros-recta', rng),
      topicId: 'enteros-recta',
      difficulty,
      prompt: `Resuelve la resta de un número negativo usando la recta numérica.`,
      expression: `${start} − (−${sub})`,
      answerType: 'number',
      expectedValue: answer,
      expectedDisplay: `${answer}`,
      choices: buildNumericChoices(answer, [start - sub, -(start + sub), answer - 2, start], rng, true),
      hints: [
        'Restar un número negativo equivale a sumar su opuesto positivo.',
        `Reescribe ${start} − (−${sub}) como ${start} + ${sub}.`,
      ],
      explanation: `Como −(−${sub}) = +${sub}, tenemos ${start} + ${sub} = ${answer}.`,
      visual: { kind: 'number-line', start, delta: sub, showTarget: false },
    };
  }

  const a = -randInt(2, 6, rng);
  const b = -randInt(2, 5, rng);
  const c = randInt(3, 10, rng);
  const answer = a * b - c;
  return {
    id: makeId('enteros-recta', rng),
    topicId: 'enteros-recta',
    difficulty,
    prompt: `Aplica la regla de los signos y calcula el resultado final.`,
    expression: `(${a}) × (${b}) − ${c}`,
    answerType: 'number',
    expectedValue: answer,
    expectedDisplay: `${answer}`,
    choices: buildNumericChoices(answer, [-(a * b) - c, a * b + c, a + b - c, answer + 2], rng, true),
    hints: [
      'El producto de dos números negativos siempre es positivo: (−) × (−) = (+).',
      `Calcula (${a}) × (${b}) = ${a * b}, y después réstale ${c}.`,
    ],
    explanation: `Primero multiplicamos: (${a}) × (${b}) = +${a * b}. Luego restamos ${c}: ${a * b} − ${c} = ${answer}.`,
    visual: { kind: 'number-line', start: a * b, delta: -c, showTarget: false },
  };
}

function generateMcdMcm(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const pairs: [number, number][] = [
      [12, 18],
      [16, 24],
      [15, 25],
      [18, 27],
      [20, 30],
      [14, 21],
    ];
    const [a, b] = pick(pairs, rng);
    const ans = gcd(a, b);
    return {
      id: makeId('mcd-mcm-primos', rng),
      topicId: 'mcd-mcm-primos',
      difficulty,
      prompt: `¿Cuál es el Máximo Común Divisor (M.C.D.) de ${a} y ${b}?`,
      expression: `M.C.D.(${a}, ${b})`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      choices: buildNumericChoices(ans, [ans * 2, Math.max(1, Math.floor(ans / 2)), lcm(a, b), ans + 2], rng),
      hints: [
        `Factoriza en primos: ${a} = ${primeFactors(a).join('×')} y ${b} = ${primeFactors(b).join('×')}.`,
        'Multiplica únicamente los factores primos que se repiten en ambos números con el menor exponente.',
      ],
      explanation: `Como ${a} = ${primeFactors(a).join('·')} y ${b} = ${primeFactors(b).join('·')}, el mayor divisor común es ${ans}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Factorización prima',
        datos: [`${a} = ${primeFactors(a).join(' × ')}`, `${b} = ${primeFactors(b).join(' × ')}`],
        incognita: `M.C.D.(${a}, ${b})`,
        estrategia: 'Factores comunes al menor exponente',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const pairs: [number, number][] = [
      [6, 8],
      [8, 12],
      [10, 15],
      [9, 12],
      [6, 15],
      [12, 18],
    ];
    const [a, b] = pick(pairs, rng);
    const ans = lcm(a, b);
    return {
      id: makeId('mcd-mcm-primos', rng),
      topicId: 'mcd-mcm-primos',
      difficulty,
      prompt: `Dos autobuses salen juntos a las 8:00. La línea A pasa cada ${a} minutos y la línea B cada ${b} minutos. ¿Cada cuántos minutos vuelven a coincidir?`,
      expression: `m.c.m.(${a}, ${b})`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      unit: 'min',
      choices: buildNumericChoices(ans, [a * b, gcd(a, b), ans + a, a + b], rng),
      hints: [
        'Cuando dos eventos periódicos coinciden de nuevo, necesitas el mínimo común múltiplo (m.c.m.).',
        `Anota múltiplos de ${Math.max(a, b)} (${Math.max(a, b)}, ${Math.max(a, b) * 2}, ${Math.max(a, b) * 3}...) hasta encontrar el primero divisible por ${Math.min(a, b)}.`,
      ],
      explanation: `El mínimo común múltiplo de ${a} y ${b} es ${ans}, por lo que coinciden exactamente cada ${ans} minutos.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Encuentro periódico',
        datos: [`Línea A: cada ${a} min`, `Línea B: cada ${b} min`],
        incognita: 'Minutos hasta coincidir de nuevo',
        estrategia: 'Calcular m.c.m.(a, b)',
      },
    };
  }

  const pairs: [number, number][] = [
    [24, 36],
    [30, 45],
    [28, 42],
    [36, 48],
  ];
  const [a, b] = pick(pairs, rng);
  const g = gcd(a, b);
  return {
    id: makeId('mcd-mcm-primos', rng),
    topicId: 'mcd-mcm-primos',
    difficulty,
    prompt: `Tenemos dos cuerdas de ${a} cm y ${b} cm y queremos cortarlas en trozos iguales lo más largos posible sin que sobre nada. ¿Cuánto medirá cada trozo?`,
    expression: `M.C.D.(${a}, ${b})`,
    answerType: 'number',
    expectedValue: g,
    expectedDisplay: `${g}`,
    unit: 'cm',
    choices: buildNumericChoices(g, [g / 2, g * 2, b - a + 2, g + 3], rng),
    hints: [
      'Dividir en trozos iguales del mayor tamaño posible es un problema clásico de M.C.D.',
      `Descompón ${a} = ${primeFactors(a).join('·')} y ${b} = ${primeFactors(b).join('·')} y toma los factores comunes.`,
    ],
    explanation: `El M.C.D.(${a}, ${b}) = ${g} cm. Así obtenemos ${a / g} trozos de la primera cuerda y ${b / g} de la segunda sin sobrante.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Reparto máximo exacto',
      datos: [`Cuerda 1: ${a} cm`, `Cuerda 2: ${b} cm`],
      incognita: 'Longitud máxima de cada trozo (cm)',
      estrategia: 'Calcular M.C.D.(a, b)',
    },
  };
}

function generatePotenciasRaices(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const askRoot = rng() < 0.5;
    if (askRoot) {
      const n = randInt(5, 13, rng);
      const sq = n * n;
      return {
        id: makeId('potencias-raices', rng),
        topicId: 'potencias-raices',
        difficulty,
        prompt: `Un tablero cuadrado tiene un área exacta de ${sq} cuadraditos. ¿Cuánto mide cada lado (√${sq})?`,
        expression: `√${sq}`,
        answerType: 'number',
        expectedValue: n,
        expectedDisplay: `${n}`,
        choices: buildNumericChoices(n, [n + 1, n - 1, Math.round(sq / 2), n + 2], rng),
        hints: [
          `Busca qué número entero multiplicado por sí mismo da exactamente ${sq}.`,
          `Prueba con números cercanos: ${n - 1}² = ${(n - 1) * (n - 1)} y ${n + 1}² = ${(n + 1) * (n + 1)}.`,
        ],
        explanation: `Como ${n} × ${n} = ${sq}, la raíz cuadrada exacta es √${sq} = ${n}.`,
        visual: { kind: 'power-square', a: n, b: 0, mode: 'power', label: `${n}² = ${sq}` },
      };
    } else {
      const base = pick([2, 3, 4, 5], rng);
      const exp = base === 2 ? randInt(3, 5, rng) : randInt(2, 3, rng);
      const ans = Math.pow(base, exp);
      return {
        id: makeId('potencias-raices', rng),
        topicId: 'potencias-raices',
        difficulty,
        prompt: `Calcula el valor exacto de la potencia ${base}^${exp}.`,
        expression: `${base}^${exp} = ${Array(exp).fill(base).join(' × ')}`,
        answerType: 'number',
        expectedValue: ans,
        expectedDisplay: `${ans}`,
        choices: buildNumericChoices(ans, [base * exp, ans + base, Math.max(1, ans - base), Math.pow(base, exp - 1)], rng),
        hints: [
          `Cuidado: una potencia no es multiplicar base × exponente, sino multiplicar la base ${base} por sí misma ${exp} veces.`,
          `Multiplica paso a paso: ${Array(exp).fill(base).join(' × ')}.`,
        ],
        explanation: `${base}^${exp} = ${Array(exp).fill(base).join(' × ')} = ${ans}.`,
        visual: { kind: 'power-square', a: base, b: exp, mode: 'power', label: `${base}^${exp}` },
      };
    }
  }

  if (difficulty === 'intermedio') {
    const base = pick([2, 3, 5, 10], rng);
    const m = randInt(3, 6, rng);
    const n = randInt(2, 5, rng);
    const k = randInt(2, m + n - 2, rng);
    const ansExp = m + n - k;
    return {
      id: makeId('potencias-raices', rng),
      topicId: 'potencias-raices',
      difficulty,
      prompt: `Aplica las leyes de potencias de igual base. ¿Cuál es el exponente final?`,
      expression: `(${base}^${m} · ${base}^${n}) / ${base}^${k} = ${base}^?`,
      answerType: 'number',
      expectedValue: ansExp,
      expectedDisplay: `${ansExp}`,
      choices: buildNumericChoices(ansExp, [m * n - k, m + n + k, ansExp + 1, Math.max(1, ansExp - 1)], rng),
      hints: [
        'Al multiplicar potencias de la misma base se suman los exponentes; al dividir se restan.',
        `Primero suma ${m} + ${n} = ${m + n} y luego resta ${k}.`,
      ],
      explanation: `(${base}^${m} · ${base}^${n}) / ${base}^${k} = ${base}^(${m}+${n}−${k}) = ${base}^${ansExp}. El exponente es ${ansExp}.`,
      visual: { kind: 'power-square', a: m, b: n, mode: 'power', label: `${base}^(${m}+${n}−${k})` },
    };
  }

  // desafio: scientific notation value
  const coeff = pick([1.5, 2.4, 3.5, 4.2, 6.5], rng);
  const exp = pick([3, 4], rng);
  const ans = Math.round(coeff * Math.pow(10, exp));
  return {
    id: makeId('potencias-raices', rng),
    topicId: 'potencias-raices',
    difficulty,
    prompt: `Convierte este número expresado en notación científica a su forma decimal estándar.`,
    expression: `${coeff} × 10^${exp}`,
    answerType: 'number',
    expectedValue: ans,
    expectedDisplay: `${ans}`,
    choices: buildNumericChoices(ans, [ans / 10, ans * 10, Math.round(coeff * 100), ans + 1000], rng),
    hints: [
      `Multiplicar por 10^${exp} desplaza la coma decimal ${exp} lugares hacia la derecha.`,
      `El primer salto elimina la coma (${coeff * 10}); luego añade ${exp - 1} ceros más.`,
    ],
    explanation: `${coeff} × 10^${exp} = ${coeff} × ${Math.pow(10, exp)} = ${ans}.`,
    visual: {
      kind: 'unit-stairs',
      steps: ['10⁰', '10¹', '10²', '10³', '10⁴'],
      fromIndex: 0,
      toIndex: exp,
      stepFactor: '×10',
      inputValue: `${coeff}`,
    },
  };
}

function generateRazones(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const pct = pick([10, 20, 25, 50], rng);
    const total = pick([40, 60, 80, 100, 120, 200], rng);
    const answer = (total * pct) / 100;
    return {
      id: makeId('razones-porcentajes', rng),
      topicId: 'razones-porcentajes',
      difficulty,
      prompt: `¿Cuánto es el ${pct}% de ${total}?`,
      expression: `${pct}% de ${total}`,
      answerType: 'number',
      expectedValue: answer,
      expectedDisplay: `${answer}`,
      choices: buildNumericChoices(answer, [answer * 2, Math.max(1, answer / 2), total - answer, answer + 10], rng),
      hints: [
        `${pct}% significa ${pct} partes de cada 100 (${formatFraction(pct, 100)} del total).`,
        `Multiplica ${total} × ${pct} y divide el resultado entre 100.`,
      ],
      explanation: `${pct}% de ${total} = (${pct} / 100) × ${total} = ${answer}.`,
      visual: { kind: 'ratio-bar', partA: pct, partB: 100 - pct, labelA: `${pct}%`, labelB: `${100 - pct}%`, percentage: pct },
    };
  }

  if (difficulty === 'intermedio') {
    const partA = randInt(2, 5, rng);
    const partB = randInt(3, 6, rng);
    const mult = randInt(3, 6, rng);
    const scaledA = partA * mult;
    const answer = partB * mult;
    return {
      id: makeId('razones-porcentajes', rng),
      topicId: 'razones-porcentajes',
      difficulty,
      prompt: `Para preparar pintura celeste se mezclan ${partA} litros de azul por cada ${partB} litros de blanco. Si usas ${scaledA} litros de azul, ¿cuántos litros de blanco necesitas?`,
      expression: `${partA} : ${partB}  =  ${scaledA} : ?`,
      answerType: 'number',
      expectedValue: answer,
      expectedDisplay: `${answer}`,
      unit: 'L',
      choices: buildNumericChoices(answer, [partB + (scaledA - partA), answer + partB, Math.max(1, answer - partB), scaledA + partB], rng),
      hints: [
        `Descubre por qué factor se multiplicó la cantidad de azul: ${scaledA} ÷ ${partA}.`,
        `El factor de escala es ${mult}. Multiplica los ${partB} litros de blanco también por ${mult}.`,
      ],
      explanation: `Como ${scaledA} = ${partA} × ${mult}, multiplicamos la parte blanca por el mismo factor: ${partB} × ${mult} = ${answer} litros.`,
      visual: { kind: 'ratio-bar', partA, partB, labelA: `Azul (${partA})`, labelB: `Blanco (${partB})` },
    };
  }

  const price = pick([80, 120, 160, 200, 240], rng);
  const discount = pick([15, 20, 25, 30], rng);
  const saved = (price * discount) / 100;
  const answer = price - saved;
  return {
    id: makeId('razones-porcentajes', rng),
    topicId: 'razones-porcentajes',
    difficulty,
    prompt: `Una bicicleta cuesta ${price} € y tiene un ${discount}% de descuento. ¿Cuál es el precio final que pagarás?`,
    expression: `${price} € − ${discount}%`,
    answerType: 'number',
    expectedValue: answer,
    expectedDisplay: `${answer}`,
    unit: '€',
    choices: buildNumericChoices(answer, [saved, price - discount, answer + 10, price + saved], rng),
    hints: [
      `Primero calcula el ahorro (${discount}% de ${price} €) o multiplica directamente por el ${100 - discount}% restante.`,
      `El ${discount}% de ${price} es ${saved} €. Ahora réstalo al precio original: ${price} − ${saved}.`,
    ],
    explanation: `El descuento equivale a ${saved} € (${discount}% de ${price}). Precio final: ${price} − ${saved} = ${answer} €.`,
    visual: {
      kind: 'ratio-bar',
      partA: 100 - discount,
      partB: discount,
      labelA: `Pagas (${100 - discount}%)`,
      labelB: `Ahorro (${discount}%)`,
      percentage: 100 - discount,
    },
  };
}

function generateMagnitudesEscalas(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const val = randInt(2, 8, rng);
    const ans = val * 100;
    return {
      id: makeId('magnitudes-escalas', rng),
      topicId: 'magnitudes-escalas',
      difficulty,
      prompt: `Recuerda que en unidades de superficie cada peldaño va de 100 en 100. Convierte ${val} m² a dm².`,
      expression: `${val} m² = ? dm²`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      unit: 'dm²',
      choices: buildNumericChoices(ans, [val * 10, val * 1000, val * 10000, ans + 100], rng),
      hints: [
        'Como 1 m = 10 dm, un cuadrado de 1 m × 1 m tiene 10 × 10 = 100 dm².',
        `Multiplica ${val} × 100 para bajar un peldaño en superficie.`,
      ],
      explanation: `En superficie cada peldaño multiplica por 100: ${val} m² × 100 = ${ans} dm².`,
      visual: {
        kind: 'unit-stairs',
        steps: ['km²', 'hm²', 'dam²', 'm²', 'dm²', 'cm²'],
        fromIndex: 3,
        toIndex: 4,
        stepFactor: '×100',
        inputValue: `${val} m²`,
      },
    };
  }

  if (difficulty === 'intermedio') {
    const kmh = pick([36, 54, 72, 90, 108], rng);
    const ms = kmh / 3.6;
    return {
      id: makeId('magnitudes-escalas', rng),
      topicId: 'magnitudes-escalas',
      difficulty,
      prompt: `Un ciclista en descenso alcanza ${kmh} km/h. ¿Cuál es su velocidad en metros por segundo (m/s)?`,
      expression: `${kmh} km/h = ? m/s`,
      answerType: 'number',
      expectedValue: ms,
      expectedDisplay: `${ms}`,
      unit: 'm/s',
      choices: buildNumericChoices(ms, [Math.round(kmh * 3.6), ms * 2, ms + 5, Math.max(1, ms - 5)], rng),
      hints: [
        'Para pasar de km/h a m/s multiplicas por 1000 m y divides entre 3600 s, lo que equivale a dividir entre 3,6.',
        `Calcula ${kmh} ÷ 3,6 (o ${kmh * 10} ÷ 36).`,
      ],
      explanation: `${kmh} km/h = (${kmh} × 1000 m) / 3600 s = ${kmh} ÷ 3,6 = ${ms} m/s.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Conversión de velocidad',
        datos: [`Velocidad: ${kmh} km/h`, `1 km = 1000 m · 1 h = 3600 s`],
        incognita: 'Velocidad en m/s',
        estrategia: 'Dividir entre 3,6',
      },
    };
  }

  // desafio: map scale
  const scaleK = pick([10000, 25000, 50000], rng);
  const cmMap = randInt(4, 12, rng);
  const realMeters = (cmMap * scaleK) / 100;
  return {
    id: makeId('magnitudes-escalas', rng),
    topicId: 'magnitudes-escalas',
    difficulty,
    prompt: `En un mapa a escala 1:${scaleK.toLocaleString('es-ES')}, la distancia entre dos refugios mide ${cmMap} cm. ¿Cuántos metros los separan en la realidad?`,
    expression: `${cmMap} cm × ${scaleK} → metros`,
    answerType: 'number',
    expectedValue: realMeters,
    expectedDisplay: `${realMeters}`,
    unit: 'm',
    choices: buildNumericChoices(realMeters, [realMeters * 10, realMeters / 10, realMeters + 500, cmMap * 100], rng),
    hints: [
      `Primero multiplica ${cmMap} cm por ${scaleK} para obtener la distancia real en centímetros.`,
      `Obtienes ${cmMap * scaleK} cm. Ahora sube 2 peldaños (÷100) para expresarlo en metros.`,
    ],
    explanation: `Distancia real = ${cmMap} × ${scaleK} = ${cmMap * scaleK} cm = ${realMeters} metros.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Escala cartográfica',
      datos: [`Escala del mapa: 1:${scaleK}`, `Medida en el plano: ${cmMap} cm`],
      incognita: 'Distancia real en metros',
      estrategia: 'Multiplicar por escala y pasar cm → m',
    },
  };
}

function generateEcuaciones(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const x = randInt(2, 12, rng);
    const b = randInt(3, 14, rng);
    const c = x + b;
    return {
      id: makeId('ecuaciones-balanza', rng),
      topicId: 'ecuaciones-balanza',
      difficulty,
      prompt: `La balanza está en equilibrio perfecto. ¿Cuánto pesa la caja misteriosa x?`,
      expression: `x + ${b} = ${c}`,
      answerType: 'number',
      expectedValue: x,
      expectedDisplay: `${x}`,
      choices: buildNumericChoices(x, [c + b, x + 1, Math.max(1, x - 2), b], rng),
      hints: [
        `Retira ${b} unidades de ambos platos para dejar la caja x sola.`,
        `Calcula ${c} − ${b} para descubrir el valor de x.`,
      ],
      explanation: `Restando ${b} en ambos lados: x = ${c} − ${b} = ${x}. Verificación: ${x} + ${b} = ${c}.`,
      visual: { kind: 'balance-scale', a: 1, b, c },
    };
  }

  if (difficulty === 'intermedio') {
    const a = randInt(2, 5, rng);
    const x = randInt(2, 9, rng);
    const b = randInt(2, 10, rng);
    const c = a * x + b;
    return {
      id: makeId('ecuaciones-balanza', rng),
      topicId: 'ecuaciones-balanza',
      difficulty,
      prompt: `Despeja x manteniendo la balanza equilibrada en dos pasos.`,
      expression: `${a}x + ${b} = ${c}`,
      answerType: 'number',
      expectedValue: x,
      expectedDisplay: `${x}`,
      choices: buildNumericChoices(x, [c - b, Math.round((c + b) / a), x + 2, Math.max(1, x - 1)], rng),
      hints: [
        `Paso 1: resta ${b} en ambos lados para que queden solo las ${a} cajas x.`,
        `Queda ${a}x = ${c - b}. Ahora divide ambos lados entre ${a}.`,
      ],
      explanation: `Restamos ${b}: ${a}x = ${c - b}. Dividimos entre ${a}: x = ${c - b} / ${a} = ${x}.`,
      visual: { kind: 'balance-scale', a, b, c },
    };
  }

  const a = randInt(3, 6, rng);
  const d = randInt(1, a - 1, rng);
  const x = randInt(2, 8, rng);
  const b = randInt(2, 9, rng);
  const rightConst = (a - d) * x + b;
  return {
    id: makeId('ecuaciones-balanza', rng),
    topicId: 'ecuaciones-balanza',
    difficulty,
    prompt: `Agrupa los términos con x en un plato y los números en el otro para resolver la ecuación.`,
    expression: `${a}x + ${b} = ${d}x + ${rightConst}`,
    answerType: 'number',
    expectedValue: x,
    expectedDisplay: `${x}`,
    choices: buildNumericChoices(x, [x + 1, Math.max(1, x - 1), rightConst - b, x + 3], rng),
    hints: [
      `Resta ${d}x en ambos lados para agrupar las incógnitas a la izquierda.`,
      `Obtienes ${a - d}x + ${b} = ${rightConst}. Ahora resta ${b} y divide entre ${a - d}.`,
    ],
    explanation: `Restamos ${d}x: ${a - d}x + ${b} = ${rightConst}. Restamos ${b}: ${a - d}x = ${rightConst - b}. Dividimos entre ${a - d}: x = ${x}.`,
    visual: { kind: 'balance-scale', a: a - d, b, c: rightConst },
  };
}

function generateProblemasAlgebraProporcion(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const x = randInt(7, 16, rng);
    const diff = randInt(4, 10, rng);
    const sum = 2 * x + diff;
    return {
      id: makeId('problemas-algebra-proporcion', rng),
      topicId: 'problemas-algebra-proporcion',
      difficulty,
      prompt: `Entre Ana y Marcos suman ${sum} años. Si Marcos tiene ${diff} años más que Ana, ¿cuántos años tiene Ana?`,
      expression: `x + (x + ${diff}) = ${sum}`,
      answerType: 'number',
      expectedValue: x,
      expectedDisplay: `${x}`,
      unit: 'años',
      choices: buildNumericChoices(x, [x + diff, Math.round(sum / 2), x + 2, Math.max(1, x - 2)], rng),
      hints: [
        `Llama x a la edad de Ana; entonces Marcos tiene x + ${diff}. La suma es 2x + ${diff} = ${sum}.`,
        `Resta ${diff} a ${sum} (da ${sum - diff}) y divide el resultado entre 2.`,
      ],
      explanation: `2x + ${diff} = ${sum} ⇒ 2x = ${sum - diff} ⇒ x = ${x} años (Ana tiene ${x} y Marcos ${x + diff}).`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Problema de edades',
        datos: [`Ana = x`, `Marcos = x + ${diff}`, `Suma = ${sum} años`],
        incognita: 'Edad de Ana (x)',
        estrategia: 'Plantear 2x + diferencia = total',
      },
    };
  }

  if (difficulty === 'intermedio') {
    // Inverse proportionality: workers & days
    const presets: [number, number, number][] = [
      [4, 6, 8],
      [3, 8, 6],
      [6, 4, 8],
      [5, 6, 10],
      [4, 9, 6],
    ];
    const [w1, d1, w2] = pick(presets, rng);
    const ans = (w1 * d1) / w2;
    return {
      id: makeId('problemas-algebra-proporcion', rng),
      topicId: 'problemas-algebra-proporcion',
      difficulty,
      prompt: `${w1} pintores tardan ${d1} días en pintar un polideportivo. Si trabajan ${w2} pintores al mismo ritmo, ¿cuántos días tardarán?`,
      expression: `${w1} × ${d1} = ${w2} × d`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      unit: 'días',
      choices: buildNumericChoices(ans, [Math.round((d1 * w2) / w1), ans + 2, Math.max(1, ans - 1), w1 + d1], rng),
      hints: [
        '¡Atención! A más pintores, MENOS días tardan: es proporcionalidad inversa (el producto es constante).',
        `Calcula el trabajo total en días-pintor: ${w1} × ${d1} = ${w1 * d1}, y divídelo entre ${w2}.`,
      ],
      explanation: `Por proporcionalidad inversa: ${w1} × ${d1} = ${w1 * d1}. Dividiendo entre ${w2} pintores: ${w1 * d1} ÷ ${w2} = ${ans} días.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Proporcionalidad inversa',
        datos: [`${w1} pintores → ${d1} días`, `Nuevo equipo: ${w2} pintores`],
        incognita: 'Días necesarios',
        estrategia: 'Producto constante (x · y = k)',
      },
    };
  }

  // desafio: algebraic rectangle perimeter
  const width = randInt(5, 11, rng);
  const extra = randInt(3, 7, rng);
  const length = width + extra;
  const perimeter = 2 * (width + length);
  return {
    id: makeId('problemas-algebra-proporcion', rng),
    topicId: 'problemas-algebra-proporcion',
    difficulty,
    prompt: `Un huerto rectangular tiene un perímetro de ${perimeter} m. Si el largo mide ${extra} m más que el ancho, ¿cuánto mide el ancho?`,
    expression: `2(x + x + ${extra}) = ${perimeter}`,
    answerType: 'number',
    expectedValue: width,
    expectedDisplay: `${width}`,
    unit: 'm',
    choices: buildNumericChoices(width, [length, width + 2, Math.max(1, width - 2), perimeter / 4], rng),
    hints: [
      `La mitad del perímetro (${perimeter / 2} m) equivale a sumar un ancho (x) más un largo (x + ${extra}).`,
      `Resuelve 2x + ${extra} = ${perimeter / 2}: resta ${extra} y divide entre 2.`,
    ],
    explanation: `Semiperímetro = ${perimeter / 2} m. Así 2x + ${extra} = ${perimeter / 2} ⇒ 2x = ${perimeter / 2 - extra} ⇒ ancho x = ${width} m.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Álgebra geométrica',
      datos: [`Perímetro = ${perimeter} m`, `Largo = ancho + ${extra} m`],
      incognita: 'Ancho del huerto (m)',
      estrategia: 'Ancho + largo = mitad del perímetro',
    },
  };
}

// ============================================================================
// ESTRATEGAS (14–16 años)
// ============================================================================

function generatePolinomios(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const a = randInt(2, 4, rng);
    const b = randInt(-3, 4, rng);
    const c = randInt(-5, 6, rng);
    const x = pick([-2, 2, 3], rng);
    const val = a * x * x + b * x + c;
    const bStr = b === 0 ? '' : b > 0 ? ` + ${b}x` : ` − ${Math.abs(b)}x`;
    const cStr = c === 0 ? '' : c > 0 ? ` + ${c}` : ` − ${Math.abs(c)}`;
    return {
      id: makeId('polinomios-identidades', rng),
      topicId: 'polinomios-identidades',
      difficulty,
      prompt: `Calcula el valor numérico del polinomio P(x) = ${a}x²${bStr}${cStr} para x = ${x}.`,
      expression: `P(${x})`,
      answerType: 'number',
      expectedValue: val,
      expectedDisplay: `${val}`,
      choices: buildNumericChoices(val, [val + 4, val - 4, a * x + b * x + c, -val], rng, true),
      hints: [
        `Eleva primero x = ${x} al cuadrado (${x}² = ${x * x}) antes de multiplicar por ${a}.`,
        `Calcula ${a}·(${x * x}) + (${b})·(${x}) + (${c}).`,
      ],
      explanation: `P(${x}) = ${a}(${x * x}) + (${b * x}) + (${c}) = ${a * x * x} + (${b * x}) + (${c}) = ${val}.`,
      visual: { kind: 'power-square', a: Math.abs(x), b: a, mode: 'power', label: `P(${x})` },
    };
  }

  if (difficulty === 'intermedio') {
    const a = randInt(2, 6, rng);
    const b = randInt(2, 5, rng);
    const middleCoeff = 2 * a * b;
    return {
      id: makeId('polinomios-identidades', rng),
      topicId: 'polinomios-identidades',
      difficulty,
      prompt: `Al desarrollar la identidad notable (${a}x + ${b})² = ${a * a}x² + ?x + ${b * b}, ¿cuál es el coeficiente central que falta?`,
      expression: `(${a}x + ${b})²`,
      answerType: 'number',
      expectedValue: middleCoeff,
      expectedDisplay: `${middleCoeff}`,
      choices: buildNumericChoices(middleCoeff, [a * b, a + b, 2 * (a + b), middleCoeff + 2], rng),
      hints: [
        'Recuerda la identidad (A + B)² = A² + 2·A·B + B². ¡Nunca olvides el doble producto 2AB!',
        `Multiplica 2 × ${a} × ${b} para obtener el coeficiente de x.`,
      ],
      explanation: `El término central es 2 · (${a}x) · ${b} = ${middleCoeff}x. El coeficiente buscado es ${middleCoeff}.`,
      visual: { kind: 'power-square', a, b, mode: 'identity', label: `(${a}x + ${b})²` },
    };
  }

  // desafio: difference of squares mental calculation
  const base = pick([20, 30, 40, 50], rng);
  const d = pick([1, 2, 3], rng);
  const ans = base * base - d * d;
  return {
    id: makeId('polinomios-identidades', rng),
    topicId: 'polinomios-identidades',
    difficulty,
    prompt: `Usa la identidad suma por diferencia (a + b)(a − b) = a² − b² para calcular mentalmente ${base + d} × ${base - d}.`,
    expression: `(${base} + ${d})(${base} − ${d})`,
    answerType: 'number',
    expectedValue: ans,
    expectedDisplay: `${ans}`,
    choices: buildNumericChoices(ans, [base * base + d * d, base * base - d, ans + 10, ans - 10], rng),
    hints: [
      `Escribe ${base + d} × ${base - d} como (${base} + ${d})(${base} − ${d}) = ${base}² − ${d}².`,
      `Calcula ${base}² = ${base * base} y réstale ${d}² = ${d * d}.`,
    ],
    explanation: `(${base} + ${d})(${base} − ${d}) = ${base}² − ${d}² = ${base * base} − ${d * d} = ${ans}.`,
    visual: { kind: 'power-square', a: base, b: d, mode: 'identity', label: `${base}² − ${d}²` },
  };
}

function generateSistemasCuadraticas(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const x = randInt(4, 10, rng);
    const y = randInt(1, x - 1, rng);
    const sum = x + y;
    const diff = x - y;
    return {
      id: makeId('sistemas-cuadraticas', rng),
      topicId: 'sistemas-cuadraticas',
      difficulty,
      prompt: `Resuelve este sistema 2×2 por reducción y encuentra el valor de x.`,
      expression: `x + y = ${sum}   |   x − y = ${diff}`,
      answerType: 'number',
      expectedValue: x,
      expectedDisplay: `${x}`,
      choices: buildNumericChoices(x, [y, sum - 1, x + 2, Math.max(1, x - 1)], rng),
      hints: [
        'Suma ambas ecuaciones verticalmente: +y y −y se cancelan al instante.',
        `Obtienes 2x = ${sum} + ${diff} = ${sum + diff}. Ahora divide entre 2.`,
      ],
      explanation: `Sumando las ecuaciones: 2x = ${sum + diff} ⇒ x = ${x} (y además y = ${y}).`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Sistema lineal 2×2',
        datos: [`Ecuación 1: x + y = ${sum}`, `Ecuación 2: x − y = ${diff}`],
        incognita: 'Valor de x',
        estrategia: 'Sumar ecuaciones (método de reducción)',
      },
    };
  }

  if (difficulty === 'intermedio') {
    // Factorable quadratic x^2 - (r1+r2)x + r1*r2 = 0, ask for larger root
    const r1 = randInt(1, 4, rng);
    const r2 = randInt(r1 + 1, 8, rng);
    const b = -(r1 + r2);
    const c = r1 * r2;
    return {
      id: makeId('sistemas-cuadraticas', rng),
      topicId: 'sistemas-cuadraticas',
      difficulty,
      prompt: `Encuentra la mayor de las dos soluciones reales de esta ecuación de segundo grado.`,
      expression: `x² − ${r1 + r2}x + ${c} = 0`,
      answerType: 'number',
      expectedValue: r2,
      expectedDisplay: `${r2}`,
      choices: buildNumericChoices(r2, [r1, r1 + r2, r2 + 1, Math.max(1, r2 - 1)], rng),
      hints: [
        `Busca dos números que sumados den ${r1 + r2} y multiplicados den ${c} (o usa la fórmula cuadrática).`,
        `La factorización es (x − ${r1})(x − ${r2}) = 0. ¿Cuál de las dos raíces es mayor?`,
      ],
      explanation: `Factorizando: (x − ${r1})(x − ${r2}) = 0 ⇒ raíces x₁ = ${r1} y x₂ = ${r2} (discriminante Δ = ${b * b - 4 * c}). La mayor es ${r2}.`,
      visual: { kind: 'cartesian-line', m: 1, b: -r2, highlightX: r2 },
    };
  }

  // desafio: 2x + y = C1, x + y = C2
  const x = randInt(3, 9, rng);
  const y = randInt(2, 8, rng);
  const c1 = 2 * x + y;
  const c2 = x + y;
  return {
    id: makeId('sistemas-cuadraticas', rng),
    topicId: 'sistemas-cuadraticas',
    difficulty,
    prompt: `En una papelería, 2 bolígrafos y 1 cuaderno cuestan ${c1} €, mientras que 1 bolígrafo y 1 cuaderno cuestan ${c2} €. ¿Cuánto cuesta el cuaderno (y)?`,
    expression: `2x + y = ${c1}   |   x + y = ${c2}`,
    answerType: 'number',
    expectedValue: y,
    expectedDisplay: `${y}`,
    unit: '€',
    choices: buildNumericChoices(y, [x, c1 - c2, y + 2, Math.max(1, y - 1)], rng),
    hints: [
      `Resta la segunda ecuación a la primera para despejar el bolígrafo (x): x = ${c1} − ${c2}.`,
      `Como el bolígrafo cuesta x = ${x} €, sustituye en x + y = ${c2} para hallar el cuaderno y.`,
    ],
    explanation: `Restando ecuaciones: x = ${c1} − ${c2} = ${x} €. Sustituyendo: ${x} + y = ${c2} ⇒ y = ${y} €.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Sistema aplicado',
      datos: [`2 boli + 1 cuaderno = ${c1} €`, `1 boli + 1 cuaderno = ${c2} €`],
      incognita: 'Precio del cuaderno (y)',
      estrategia: 'Restar ecuaciones y sustituir',
    },
  };
}

function generateFunciones(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const m = pick([-2, -1, 1, 2, 3], rng);
    const b = randInt(-3, 4, rng);
    const xVal = randInt(1, 4, rng);
    const yVal = m * xVal + b;
    const bStr = b === 0 ? '' : b > 0 ? ` + ${b}` : ` − ${Math.abs(b)}`;
    return {
      id: makeId('funciones-cartesiano', rng),
      topicId: 'funciones-cartesiano',
      difficulty,
      prompt: `Dada la función lineal f(x) = ${m === 1 ? '' : m === -1 ? '−' : m}x${bStr}, ¿cuál es el valor de f(${xVal})?`,
      expression: `f(${xVal}) = ${m}(${xVal})${bStr}`,
      answerType: 'number',
      expectedValue: yVal,
      expectedDisplay: `${yVal}`,
      choices: buildNumericChoices(yVal, [m + xVal + b, m * xVal - b, yVal + m, yVal - 1], rng, true),
      hints: [
        `Sustituye la variable x por el número ${xVal} en la regla de la función.`,
        `Primero multiplica ${m} × ${xVal} = ${m * xVal}, y después suma ${b}.`,
      ],
      explanation: `Evaluando en x = ${xVal}: f(${xVal}) = ${m} × ${xVal} + (${b}) = ${m * xVal} + (${b}) = ${yVal}.`,
      visual: { kind: 'cartesian-line', m, b, highlightX: xVal },
    };
  }

  if (difficulty === 'intermedio') {
    const m = pick([-3, -2, -1, 1, 2, 3], rng);
    const b = randInt(-3, 3, rng);
    const x1 = 0;
    const y1 = b;
    const x2 = randInt(2, 4, rng);
    const y2 = m * x2 + b;
    return {
      id: makeId('funciones-cartesiano', rng),
      topicId: 'funciones-cartesiano',
      difficulty,
      prompt: `Una recta pasa por los puntos A(${x1}, ${y1}) y B(${x2}, ${y2}). ¿Cuál es su pendiente m?`,
      expression: `m = (y₂ − y₁) / (x₂ − x₁)`,
      answerType: 'number',
      expectedValue: m,
      expectedDisplay: `${m}`,
      choices: buildNumericChoices(m, [-m, b, y2 - y1, m + 1], rng, true),
      hints: [
        'La pendiente mide cuánto sube o baja la recta por cada 1 unidad que avanzas hacia la derecha.',
        `Calcula el cambio vertical (${y2} − (${y1}) = ${y2 - y1}) y divídelo entre el cambio horizontal (${x2} − ${x1} = ${x2}).`,
      ],
      explanation: `m = (${y2} − ${y1}) / (${x2} − ${x1}) = ${y2 - y1} / ${x2} = ${m}.`,
      visual: { kind: 'cartesian-line', m, b, highlightX: x2 },
    };
  }

  const h = randInt(-3, 3, rng);
  const a = pick([1, 2], rng);
  const bCoeff = -2 * a * h;
  const cCoeff = a * h * h - 2;
  const bStr = bCoeff === 0 ? '' : bCoeff > 0 ? ` + ${bCoeff}x` : ` − ${Math.abs(bCoeff)}x`;
  const cStr = cCoeff === 0 ? '' : cCoeff > 0 ? ` + ${cCoeff}` : ` − ${Math.abs(cCoeff)}`;
  return {
    id: makeId('funciones-cartesiano', rng),
    topicId: 'funciones-cartesiano',
    difficulty,
    prompt: `¿En qué coordenada x se encuentra el vértice (eje de simetría) de esta parábola?`,
    expression: `y = ${a === 1 ? '' : a}x²${bStr}${cStr}`,
    answerType: 'number',
    expectedValue: h,
    expectedDisplay: `${h}`,
    choices: buildNumericChoices(h, [-h, bCoeff, h + 1, h - 2], rng, true),
    hints: [
      'El vértice de toda parábola y = ax² + bx + c tiene coordenada x = −b / (2a).',
      `Aquí a = ${a} y b = ${bCoeff}, así que calcula −(${bCoeff}) / (2 × ${a}).`,
    ],
    explanation: `Aplicando xᵥ = −b / (2a) = −(${bCoeff}) / (2·${a}) = ${-bCoeff} / ${2 * a} = ${h}.`,
    visual: { kind: 'cartesian-line', m: a, b: h, highlightX: h },
  };
}

function generatePitagoras(difficulty: Difficulty, rng: RngFn): MathProblem {
  const triples: [number, number, number][] = [
    [3, 4, 5],
    [6, 8, 10],
    [5, 12, 13],
    [8, 15, 17],
    [9, 12, 15],
  ];

  if (difficulty === 'inicial') {
    const [a, b, c] = pick(triples.slice(0, 3), rng);
    return {
      id: makeId('pitagoras-trigonometria', rng),
      topicId: 'pitagoras-trigonometria',
      difficulty,
      prompt: `Un triángulo rectángulo tiene catetos a = ${a} cm y b = ${b} cm. ¿Cuánto mide su hipotenusa c?`,
      expression: `c = √(${a}² + ${b}²)`,
      answerType: 'number',
      expectedValue: c,
      expectedDisplay: `${c}`,
      unit: 'cm',
      choices: buildNumericChoices(c, [a + b, c + 1, Math.max(1, c - 1), a * b], rng),
      hints: [
        'Eleva al cuadrado cada cateto y suma ambas áreas cuadradas: a² + b² = c².',
        `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}. Ahora halla la raíz cuadrada de ${c * c}.`,
      ],
      explanation: `Por el teorema de Pitágoras: c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, entonces c = √${c * c} = ${c} cm.`,
      visual: { kind: 'right-triangle', a, b, c, unknown: 'c' },
    };
  }

  if (difficulty === 'intermedio') {
    const [a, b, c] = pick(triples, rng);
    return {
      id: makeId('pitagoras-trigonometria', rng),
      topicId: 'pitagoras-trigonometria',
      difficulty,
      prompt: `La hipotenusa mide c = ${c} cm y un cateto mide b = ${b} cm. ¿Cuánto mide el cateto faltante a?`,
      expression: `a² + ${b}² = ${c}²`,
      answerType: 'number',
      expectedValue: a,
      expectedDisplay: `${a}`,
      unit: 'cm',
      choices: buildNumericChoices(a, [c - b, a + 2, Math.max(1, a - 1), b - 1], rng),
      hints: [
        'Cuando falta un cateto, resta el cuadrado del cateto conocido al cuadrado de la hipotenusa.',
        `Calcula ${c}² − ${b}² = ${c * c} − ${b * b} = ${a * a}, y obtén su raíz cuadrada.`,
      ],
      explanation: `Despejando a² = c² − b² = ${c * c} − ${b * b} = ${a * a}, luego a = √${a * a} = ${a} cm.`,
      visual: { kind: 'right-triangle', a, b, c, unknown: 'a' },
    };
  }

  const [a, b, c] = pick(triples.slice(0, 4), rng);
  const askSin = rng() < 0.5;
  const num = a;
  const den = askSin ? c : b;
  const [sn, sd] = simplifyFraction(num, den);
  const display = formatFraction(sn, sd);
  return {
    id: makeId('pitagoras-trigonometria', rng),
    topicId: 'pitagoras-trigonometria',
    difficulty,
    prompt: askSin
      ? `En este triángulo rectángulo (opuesto = ${a}, adyacente = ${b}, hipotenusa = ${c}), ¿cuál es la razón exacta sin(θ)?`
      : `En este triángulo rectángulo (opuesto = ${a}, adyacente = ${b}, hipotenusa = ${c}), ¿cuál es la razón exacta tan(θ)?`,
    expression: askSin ? 'sin(θ) = cateto opuesto / hipotenusa' : 'tan(θ) = cateto opuesto / cateto adyacente',
    answerType: 'fraction',
    expectedValue: sn / sd,
    expectedDisplay: display,
    choices: buildFractionChoices(
      sn,
      sd,
      [
        [b, c],
        [a, askSin ? b : c],
        [b, a],
        [c, a],
      ],
      rng
    ),
    hints: [
      askSin
        ? 'Recuerda SOH-CAH-TOA: el seno divide el cateto opuesto entre la hipotenusa.'
        : 'Recuerda SOH-CAH-TOA: la tangente divide el cateto opuesto entre el cateto adyacente.',
      `Divide ${num} entre ${den} y simplifica la fracción si comparten algún divisor.`,
    ],
    explanation: askSin
      ? `sin(θ) = opuesto / hipotenusa = ${a}/${c}${sn !== a ? ` = ${display}` : ''}.`
      : `tan(θ) = opuesto / adyacente = ${a}/${b}${sn !== a ? ` = ${display}` : ''}.`,
    visual: { kind: 'right-triangle', a, b, c, unknown: askSin ? 'sin' : 'tan' },
  };
}

function generateGeometria3DTales(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const l = randInt(4, 9, rng);
    const w = randInt(3, 6, rng);
    const h = randInt(4, 8, rng);
    const vol = l * w * h;
    return {
      id: makeId('geometria-3d-tales', rng),
      topicId: 'geometria-3d-tales',
      difficulty,
      prompt: `Calcula el volumen de un prisma rectangular de ${l} cm de largo, ${w} cm de ancho y ${h} cm de altura.`,
      expression: `V = ${l} × ${w} × ${h}`,
      answerType: 'number',
      expectedValue: vol,
      expectedDisplay: `${vol}`,
      unit: 'cm³',
      choices: buildNumericChoices(vol, [l * w + h, 2 * (l * w + l * h + w * h), vol + l * w, Math.max(10, vol - w * h)], rng),
      hints: [
        'El volumen de un prisma es el área de su base multiplicada por su altura.',
        `Área de la base = ${l} × ${w} = ${l * w} cm². Ahora multiplica por la altura ${h} cm.`,
      ],
      explanation: `V = largo × ancho × alto = ${l} × ${w} × ${h} = ${vol} cm³.`,
      visual: { kind: 'solid-3d', shape: 'prism', dim1Label: `${l} cm`, dim2Label: `${w} cm`, dim3Label: `${h} cm` },
    };
  }

  if (difficulty === 'intermedio') {
    // Thales shadow similarity
    const poleH = pick([1.5, 2], rng);
    const poleShadow = pick([2, 3], rng);
    const factor = randInt(3, 6, rng);
    const treeShadow = poleShadow * factor;
    const treeH = poleH * factor;
    const display = formatCleanNumber(treeH, 1);
    return {
      id: makeId('geometria-3d-tales', rng),
      topicId: 'geometria-3d-tales',
      difficulty,
      prompt: `A la misma hora del día, un poste de ${poleH} m proyecta una sombra de ${poleShadow} m, mientras un árbol proyecta una sombra de ${treeShadow} m. Por el teorema de Tales, ¿cuánto mide el árbol?`,
      expression: `h / ${treeShadow} = ${poleH} / ${poleShadow}`,
      answerType: 'number',
      expectedValue: treeH,
      expectedDisplay: display,
      unit: 'm',
      choices: buildNumericChoices(treeH, [treeShadow - poleShadow, treeH + poleH, Math.max(1, treeH - 2), poleH * treeShadow], rng, false, Number.isInteger(treeH) ? 0 : 1),
      hints: [
        'Los rayos del sol son paralelos, así que ambos triángulos son semejantes y mantienen la misma razón de escala.',
        `La sombra del árbol es ${factor} veces mayor (${treeShadow} ÷ ${poleShadow} = ${factor}). Multiplica ${poleH} m × ${factor}.`,
      ],
      explanation: `Por semejanza de Tales: h = (${poleH} / ${poleShadow}) × ${treeShadow} = ${poleH} × ${factor} = ${display} m.`,
      visual: { kind: 'solid-3d', shape: 'thales', dim1Label: `Poste ${poleH}m`, dim2Label: `Sombra ${poleShadow}m`, dim3Label: `Sombra ${treeShadow}m` },
    };
  }

  // desafio: Cylinder volume with pi ≈ 3.14
  const r = pick([2, 3, 5], rng);
  const h = pick([5, 10], rng);
  const vol = Number((3.14 * r * r * h).toFixed(1));
  const display = formatCleanNumber(vol, 1);
  return {
    id: makeId('geometria-3d-tales', rng),
    topicId: 'geometria-3d-tales',
    difficulty,
    prompt: `Un depósito cilíndrico tiene radio r = ${r} m y altura h = ${h} m. Usando π ≈ 3,14, ¿cuál es su volumen?`,
    expression: `V = 3,14 × ${r}² × ${h}`,
    answerType: 'number',
    expectedValue: vol,
    expectedDisplay: display,
    unit: 'm³',
    choices: buildNumericChoices(vol, [Number((3.14 * r * h).toFixed(1)), Number((3.14 * 2 * r * h).toFixed(1)), vol + 10, Math.max(1, vol - 15)], rng, false, Number.isInteger(vol) ? 0 : 1),
    hints: [
      'Recuerda que la base es un círculo de área π · r² (¡no olvides elevar el radio al cuadrado!).',
      `Calcula r² × h = ${r * r} × ${h} = ${r * r * h}, y multiplica ese valor por 3,14.`,
    ],
    explanation: `V = π · r² · h ≈ 3,14 × ${r * r} × ${h} = 3,14 × ${r * r * h} = ${display} m³.`,
    visual: { kind: 'solid-3d', shape: 'cylinder', dim1Label: `r = ${r} m`, dim2Label: `h = ${h} m` },
  };
}

function generateProbabilidad(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const total = pick([6, 8, 10, 12], rng);
    const fav = randInt(1, total - 1, rng);
    const [sn, sd] = simplifyFraction(fav, total);
    const display = formatFraction(sn, sd);
    return {
      id: makeId('probabilidad-estadistica', rng),
      topicId: 'probabilidad-estadistica',
      difficulty,
      prompt: `Una ruleta tiene ${total} sectores iguales y ${fav} son de color azul. ¿Cuál es la probabilidad de que salga azul?`,
      expression: `P(Azul) = favorables / totales`,
      answerType: 'fraction',
      expectedValue: sn / sd,
      expectedDisplay: display,
      choices: buildFractionChoices(
        sn,
        sd,
        [
          [total - fav, total],
          [fav, total - fav],
          [fav + 1, total],
          [1, total],
        ],
        rng
      ),
      hints: [
        'Divide el número de sectores azules (casos favorables) entre el total de sectores.',
        `La fracción inicial es ${fav}/${total}${sn !== fav ? `; simplifícala dividiendo arriba y abajo entre ${fav / sn}` : ''}.`,
      ],
      explanation: `P(Azul) = ${fav}/${total}${sn !== fav ? ` = ${display}` : ''}.`,
      visual: { kind: 'spinner', favorable: fav, total, label: 'Azul' },
    };
  }

  if (difficulty === 'intermedio') {
    const mean = randInt(6, 16, rng);
    const d1 = randInt(1, 4, rng);
    const d2 = randInt(1, 3, rng);
    const nums = [mean - d1, mean - d2, mean + d2, mean + d1];
    const sum = nums.reduce((acc, v) => acc + v, 0);
    return {
      id: makeId('probabilidad-estadistica', rng),
      topicId: 'probabilidad-estadistica',
      difficulty,
      prompt: `Calcula la media aritmética (promedio) de estas 4 calificaciones: ${nums.join(', ')}.`,
      expression: `Media = (${nums.join(' + ')}) / 4`,
      answerType: 'number',
      expectedValue: mean,
      expectedDisplay: `${mean}`,
      choices: buildNumericChoices(mean, [mean + 1, mean - 1, mean + 2, sum], rng),
      hints: [
        'La media se obtiene sumando todos los datos y dividiendo entre la cantidad total de valores (4).',
        `La suma total es ${sum}. Ahora divide ${sum} ÷ 4.`,
      ],
      explanation: `Suma: ${nums.join(' + ')} = ${sum}. Dividiendo entre 4 datos: ${sum} / 4 = ${mean}.`,
      visual: { kind: 'spinner', favorable: mean, total: 20, label: 'Media' },
    };
  }

  const total = pick([8, 10, 12], rng);
  const fav = pick([2, 3, 4], rng);
  const trials = total * randInt(4, 8, rng);
  const expected = (fav * trials) / total;
  return {
    id: makeId('probabilidad-estadistica', rng),
    topicId: 'probabilidad-estadistica',
    difficulty,
    prompt: `En una ruleta de ${total} sectores iguales, ${fav} son dorados. Si giras la ruleta ${trials} veces, ¿cuántas veces esperas que salga dorado?`,
    expression: `E = (${fav}/${total}) × ${trials}`,
    answerType: 'number',
    expectedValue: expected,
    expectedDisplay: `${expected}`,
    unit: 'veces',
    choices: buildNumericChoices(expected, [trials - expected, expected + fav, Math.max(1, expected - fav), fav * 10], rng),
    hints: [
      `Multiplica la probabilidad de un giro (${fav}/${total}) por el número total de lanzamientos (${trials}).`,
      `Como ${trials} ÷ ${total} = ${trials / total}, multiplica ${fav} × ${trials / total}.`,
    ],
    explanation: `Valor esperado = (${fav}/${total}) × ${trials} = ${fav} × ${trials / total} = ${expected} veces.`,
    visual: { kind: 'spinner', favorable: fav, total, label: 'Dorado' },
  };
}

function generateProblemasModelizacion(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    // Kinematics with unit check: speed in km/h, time in minutes
    const speed = pick([60, 80, 90, 120], rng);
    const mins = pick([15, 30, 45], rng);
    const dist = (speed * mins) / 60;
    return {
      id: makeId('problemas-modelizacion', rng),
      topicId: 'problemas-modelizacion',
      difficulty,
      prompt: `Un tren circula a velocidad constante de ${speed} km/h. ¿Cuántos kilómetros recorre en ${mins} minutos?`,
      expression: `d = ${speed} km/h × (${mins}/60 h)`,
      answerType: 'number',
      expectedValue: dist,
      expectedDisplay: `${dist}`,
      unit: 'km',
      choices: buildNumericChoices(dist, [speed * mins, dist * 2, Math.max(5, dist - 10), speed - mins], rng),
      hints: [
        'Primero unifica unidades: convierte los minutos a fracción de hora dividiendo entre 60.',
        `${mins} minutos equivalen a ${formatFraction(mins, 60)} de hora. Multiplica ${speed} × ${formatFraction(mins, 60)}.`,
      ],
      explanation: `t = ${mins}/60 = ${formatFraction(mins, 60)} h. Distancia = ${speed} × ${formatFraction(mins, 60)} = ${dist} km.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Cinemática y unidades',
        datos: [`Velocidad: ${speed} km/h`, `Tiempo: ${mins} min (${formatFraction(mins, 60)} h)`],
        incognita: 'Distancia recorrida (km)',
        estrategia: 'Pasar minutos a horas y usar d = v · t',
      },
    };
  }

  if (difficulty === 'intermedio') {
    // Chained percentages (compound growth / sequential discount)
    const c0 = pick([100, 200, 400, 500], rng);
    const r = pick([10, 20], rng);
    const after1 = c0 * (1 + r / 100);
    const after2 = Math.round(after1 * (1 + r / 100));
    return {
      id: makeId('problemas-modelizacion', rng),
      topicId: 'problemas-modelizacion',
      difficulty,
      prompt: `Una cuenta de ahorro empieza con ${c0} € y crece un ${r}% compuesto cada año durante 2 años. ¿Cuál es el saldo final?`,
      expression: `C = ${c0} × (1 + ${r / 100})²`,
      answerType: 'number',
      expectedValue: after2,
      expectedDisplay: `${after2}`,
      unit: '€',
      choices: buildNumericChoices(after2, [c0 + 2 * ((c0 * r) / 100), after1, after2 + 10, after2 - 5], rng),
      hints: [
        `En interés compuesto, el segundo año aplica el ${r}% sobre el saldo acumulado del primer año (no sobre el inicial).`,
        `Año 1: ${c0} + ${r}% = ${after1} €. Ahora súmale el ${r}% de ${after1} €.`,
      ],
      explanation: `Año 1: ${c0} × ${(1 + r / 100).toFixed(1)} = ${after1} €. Año 2: ${after1} × ${(1 + r / 100).toFixed(1)} = ${after2} €.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Interés compuesto',
        datos: [`Capital inicial: ${c0} €`, `Crecimiento: +${r}% anual`, `Tiempo: 2 años`],
        incognita: 'Saldo tras 2 años (€)',
        estrategia: 'Aplicar el factor ×' + (1 + r / 100).toFixed(1) + ' dos veces',
      },
    };
  }

  // desafio: Quadratic projectile max height h(t) = -5t^2 + v0*t
  const tPeak = randInt(2, 5, rng);
  const v0 = 10 * tPeak;
  const maxHeight = -5 * tPeak * tPeak + v0 * tPeak;
  return {
    id: makeId('problemas-modelizacion', rng),
    topicId: 'problemas-modelizacion',
    difficulty,
    prompt: `La altura (en metros) de un cohete de agua sigue el modelo h(t) = −5t² + ${v0}t. ¿Qué altura máxima alcanza el cohete?`,
    expression: `h(t) = −5t² + ${v0}t`,
    answerType: 'number',
    expectedValue: maxHeight,
    expectedDisplay: `${maxHeight}`,
    unit: 'm',
    choices: buildNumericChoices(maxHeight, [tPeak, v0, maxHeight + 10, Math.max(5, maxHeight - 15)], rng),
    hints: [
      'El punto más alto de una parábola es su vértice: primero halla el instante tᵥ = −b / (2a).',
      `tᵥ = −${v0} / (2·(−5)) = ${tPeak} segundos. Ahora evalúa h(${tPeak}) = −5(${tPeak})² + ${v0}(${tPeak}).`,
    ],
    explanation: `El vértice ocurre en t = ${tPeak} s. Sustituyendo: h(${tPeak}) = −5(${tPeak * tPeak}) + ${v0 * tPeak} = ${maxHeight} metros.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Optimización cuadrática',
      datos: [`Modelo: h(t) = −5t² + ${v0}t`, `a = −5, b = ${v0}`],
      incognita: 'Altura máxima h(tᵥ) en metros',
      estrategia: 'Hallar tᵥ = −b/(2a) y evaluar h(tᵥ)',
    },
  };
}

// 22. Exploradores — El Reloj y Viajes en el Tiempo
function generateRelojTiempo(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const quarters = pick([1, 2, 3, 4, 5, 6], rng);
    const mins = quarters * 15;
    const h = randInt(2, 10, rng);
    const desc =
      quarters === 1
        ? '1 cuarto de hora'
        : quarters === 2
        ? 'media hora (2 cuartos)'
        : quarters === 3
        ? '3 cuartos de hora'
        : `${quarters} cuartos de hora`;
    return {
      id: makeId('reloj-tiempo', rng),
      topicId: 'reloj-tiempo',
      difficulty,
      prompt: `Tu clase de robótica dura exactamente ${desc}. ¿Cuántos minutos en total pasarán en el reloj?`,
      expression: `${quarters} × 15 min = ?`,
      answerType: 'number',
      expectedValue: mins,
      expectedDisplay: `${mins}`,
      unit: 'min',
      choices: buildNumericChoices(mins, [mins + 15, Math.max(5, mins - 15), quarters * 10, quarters * 20], rng),
      hints: [
        'Recuerda la regla del reloj: 1 cuarto de hora son exactamente 15 minutos.',
        `Multiplica ${quarters} × 15 (o cuenta de 15 en 15 sobre el reloj).`,
      ],
      explanation: `Cada cuarto de hora son 15 minutos, así que ${quarters} × 15 = ${mins} minutos.`,
      visual: { kind: 'clock-face', hour: h, minute: mins % 60, deltaLabel: `+${mins} min` },
    };
  }

  if (difficulty === 'intermedio') {
    const startH = randInt(10, 17, rng);
    const startM = pick([10, 15, 20, 25, 30, 40, 45], rng);
    const durM = pick([25, 35, 45, 50, 75, 85, 95], rng);
    const endTotal = startH * 60 + startM + durM;
    const endH = Math.floor(endTotal / 60);
    const endM = endTotal % 60;
    const fmt = (h: number, m: number) => `${h}:${String(m).padStart(2, '0')}`;
    const toHourMin = 60 - startM;
    return {
      id: makeId('reloj-tiempo', rng),
      topicId: 'reloj-tiempo',
      difficulty,
      prompt: `El cohete despega a las ${fmt(startH, startM)} y aterriza a las ${fmt(endH, endM)}. ¿Cuántos minutos duró el viaje espacial?`,
      expression: `${fmt(startH, startM)} → ${fmt(endH, endM)}`,
      answerType: 'number',
      expectedValue: durM,
      expectedDisplay: `${durM}`,
      unit: 'min',
      choices: buildNumericChoices(durM, [durM + 10, Math.max(10, durM - 10), durM + 15, durM - 5], rng),
      hints: [
        `Usa el truco de saltar hasta la hora en punto: de ${fmt(startH, startM)} a las ${startH + 1}:00 hay ${toHourMin} min.`,
        endTotal >= (startH + 1) * 60
          ? `Desde las ${startH + 1}:00 hasta las ${fmt(endH, endM)} faltan ${endTotal - (startH + 1) * 60} min. Ahora súmalos.`
          : `Como no cambia la hora, resta los minutos: ${endM} − ${startM}.`,
      ],
      explanation: `Desde las ${fmt(startH, startM)} hasta las ${fmt(endH, endM)} transcurren exactamente ${durM} minutos.`,
      visual: { kind: 'clock-face', hour: startH % 12 || 12, minute: startM, deltaLabel: `→ ${fmt(endH, endM)}` },
    };
  }

  // desafio: Multi-episode schedule
  const eps = randInt(2, 4, rng);
  const epMin = pick([20, 25, 35, 40], rng);
  const breaks = eps - 1;
  const breakMin = pick([5, 10], rng);
  const total = eps * epMin + breaks * breakMin;
  return {
    id: makeId('reloj-tiempo', rng),
    topicId: 'reloj-tiempo',
    difficulty,
    prompt: `Una maratón de aventuras tiene ${eps} capítulos de ${epMin} min cada uno, con ${breaks} ${breaks === 1 ? 'descanso' : 'descansos'} de ${breakMin} min entre medias. ¿Cuántos minutos dura en total?`,
    expression: `${eps} × ${epMin} + ${breaks} × ${breakMin}`,
    answerType: 'number',
    expectedValue: total,
    expectedDisplay: `${total}`,
    unit: 'min',
    choices: buildNumericChoices(total, [eps * epMin, total + breakMin, total - breakMin, total + 10], rng),
    hints: [
      `Calcula primero el tiempo total de los capítulos: ${eps} × ${epMin} min.`,
      `Capítulos: ${eps * epMin} min. Ahora súmale los ${breaks * breakMin} min de descansos.`,
    ],
    explanation: `Capítulos: ${eps} × ${epMin} = ${eps * epMin} min. Descansos: ${breaks} × ${breakMin} = ${breaks * breakMin} min. Total = ${total} min.`,
    visual: { kind: 'clock-face', hour: 4, minute: 15, deltaLabel: `${eps} cap. + descansos` },
  };
}

// 23. Exploradores — Ángulos, Giros y Simetría
function generateAngulosSimetria(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const turns = pick([
      { desc: 'un cuarto de vuelta (esquina exacta)', deg: 90 },
      { desc: 'media vuelta completa', deg: 180 },
      { desc: 'tres cuartos de vuelta', deg: 270 },
      { desc: 'una vuelta completa (pirueta entera)', deg: 360 },
    ], rng);
    return {
      id: makeId('angulos-simetria', rng),
      topicId: 'angulos-simetria',
      difficulty,
      prompt: `Un robot explorador gira exactamente ${turns.desc}. ¿Cuántos grados ha girado?`,
      expression: `${turns.desc} = ?°`,
      answerType: 'number',
      expectedValue: turns.deg,
      expectedDisplay: `${turns.deg}`,
      unit: '°',
      choices: buildNumericChoices(turns.deg, [90, 180, 270, 360, 45], rng),
      hints: [
        'Recuerda la brújula del pirata: cada cuarto de vuelta son 90° (una esquina de cuaderno).',
        'Multiplica el número de cuartos de vuelta por 90°.',
      ],
      explanation: `Un cuarto de vuelta es 90°, media vuelta 180°, tres cuartos 270° y la vuelta entera 360°. Respuesta: ${turns.deg}°.`,
      visual: { kind: 'angle-arc', degrees: turns.deg, label: '?°', shape: 'angle' },
    };
  }

  if (difficulty === 'intermedio') {
    const isRight = rng() < 0.5;
    const totalDeg = isRight ? 90 : 180;
    const given = isRight ? pick([25, 30, 35, 40, 50, 55, 65], rng) : pick([40, 55, 60, 75, 110, 125, 135], rng);
    const missing = totalDeg - given;
    return {
      id: makeId('angulos-simetria', rng),
      topicId: 'angulos-simetria',
      difficulty,
      prompt: isRight
        ? `Dos ángulos encajan juntos formando una esquina recta de 90°. Si el primero mide ${given}°, ¿cuánto mide el ángulo restante?`
        : `Dos ángulos juntos forman una línea recta (ángulo llano de 180°). Si uno mide ${given}°, ¿cuánto mide el otro?`,
      expression: `${given}° + ? = ${totalDeg}°`,
      answerType: 'number',
      expectedValue: missing,
      expectedDisplay: `${missing}`,
      unit: '°',
      choices: buildNumericChoices(missing, [missing + 10, Math.max(5, missing - 10), totalDeg + given, Math.abs(90 - given) + 5], rng),
      hints: [
        isRight
          ? 'Los ángulos complementarios suman exactamente 90°.'
          : 'Los ángulos suplementarios forman una línea plana y suman exactamente 180°.',
        `Resta el ángulo conocido al total: ${totalDeg}° − ${given}°.`,
      ],
      explanation: `Como juntos forman ${totalDeg}°, el ángulo que falta es ${totalDeg}° − ${given}° = ${missing}°.`,
      visual: {
        kind: 'angle-arc',
        degrees: given,
        label: `${given}°`,
        secondLabel: `Total ${totalDeg}°`,
        shape: 'angle',
      },
    };
  }

  // desafio: Symmetry axes or compound robot turn
  if (rng() < 0.5) {
    const poly = pick([
      { name: 'cuadrado', axes: 4 },
      { name: 'triángulo equilátero', axes: 3 },
      { name: 'pentágono regular', axes: 5 },
      { name: 'hexágono regular', axes: 6 },
      { name: 'octógono regular', axes: 8 },
    ], rng);
    return {
      id: makeId('angulos-simetria', rng),
      topicId: 'angulos-simetria',
      difficulty,
      prompt: `Si doblas un ${poly.name} por la mitad de todas las formas posibles para que coincida exactamente, ¿cuántos ejes de simetría tiene?`,
      expression: `Ejes de simetría del ${poly.name}`,
      answerType: 'number',
      expectedValue: poly.axes,
      expectedDisplay: `${poly.axes}`,
      unit: 'ejes',
      choices: buildNumericChoices(poly.axes, [poly.axes + 1, Math.max(1, poly.axes - 1), poly.axes * 2, 2], rng),
      hints: [
        'En cualquier polígono regular (todos los lados y ángulos iguales), los ejes de simetría siguen una regla súper elegante.',
        'Un polígono regular siempre tiene tantos ejes de simetría como lados.',
      ],
      explanation: `Un ${poly.name} tiene ${poly.axes} lados iguales, por lo que posee exactamente ${poly.axes} ejes de simetría.`,
      visual: { kind: 'angle-arc', degrees: Math.round(360 / poly.axes), label: `${poly.name}`, secondLabel: 'Simetría', shape: 'angle' },
    };
  }

  const g1 = pick([90, 120, 135, 180], rng);
  const g2 = pick([45, 60, 90], rng);
  const back = pick([30, 45, 60], rng);
  const finalDeg = g1 + g2 - back;
  return {
    id: makeId('angulos-simetria', rng),
    topicId: 'angulos-simetria',
    difficulty,
    prompt: `Un dron parte apuntando a 0°. Gira +${g1}° a la derecha, luego +${g2}° más a la derecha y después retrocede −${back}° a la izquierda. ¿En qué ángulo queda apuntando?`,
    expression: `0° + ${g1}° + ${g2}° − ${back}°`,
    answerType: 'number',
    expectedValue: finalDeg,
    expectedDisplay: `${finalDeg}`,
    unit: '°',
    choices: buildNumericChoices(finalDeg, [g1 + g2 + back, g1 + g2, finalDeg - 15, finalDeg + 15], rng),
    hints: [
      `Suma primero los dos giros hacia la derecha: ${g1}° + ${g2}°.`,
      `Tienes ${g1 + g2}°. Ahora réstale el retroceso de ${back}° hacia la izquierda.`,
    ],
    explanation: `Suma hacia la derecha: ${g1} + ${g2} = ${g1 + g2}°. Al retroceder ${back}°: ${g1 + g2} − ${back} = ${finalDeg}°.`,
    visual: { kind: 'angle-arc', degrees: Math.min(350, finalDeg), label: '?°', secondLabel: `+${g1}° +${g2}° −${back}°`, shape: 'angle' },
  };
}

// 24. Exploradores — Gráficos de Barras, Moda y Media
function generateGraficosDatos(difficulty: Difficulty, rng: RngFn): MathProblem {
  const labels = pick(
    [
      { title: 'Libros leídos en clase', unit: 'libros', names: ['Ana', 'Leo', 'Mía', 'Pau'] },
      { title: 'Puntos del torneo escolar', unit: 'pts', names: ['Rojo', 'Azul', 'Verde', 'Oro'] },
      { title: 'Árboles plantados', unit: 'árboles', names: ['Lun', 'Mar', 'Mié', 'Jue'] },
    ],
    rng
  );

  if (difficulty === 'inicial') {
    const v0 = randInt(4, 14, rng);
    const v1 = randInt(16, 26, rng);
    const v2 = randInt(6, 15, rng);
    const v3 = randInt(8, 20, rng);
    const diff = v1 - v0;
    return {
      id: makeId('graficos-datos-primaria', rng),
      topicId: 'graficos-datos-primaria',
      difficulty,
      prompt: `Observa el gráfico "${labels.title}". ¿Cuántos ${labels.unit} más consiguió ${labels.names[1]} que ${labels.names[0]}?`,
      expression: `${labels.names[1]} − ${labels.names[0]} = ?`,
      answerType: 'number',
      expectedValue: diff,
      expectedDisplay: `${diff}`,
      unit: labels.unit,
      choices: buildNumericChoices(diff, [v1 + v0, diff + 2, Math.max(1, diff - 2), v1], rng),
      hints: [
        `Lee en el gráfico la altura de ${labels.names[1]} (${v1}) y la de ${labels.names[0]} (${v0}).`,
        `Para saber cuántos más tiene uno que el otro, resta: ${v1} − ${v0}.`,
      ],
      explanation: `${labels.names[1]} tiene ${v1} y ${labels.names[0]} tiene ${v0}. La diferencia es ${v1} − ${v0} = ${diff} ${labels.unit}.`,
      visual: {
        kind: 'bar-chart',
        title: labels.title,
        bars: [
          { label: labels.names[0], value: v0 },
          { label: labels.names[1], value: v1 },
          { label: labels.names[2], value: v2 },
          { label: labels.names[3], value: v3 },
        ],
      },
    };
  }

  if (difficulty === 'intermedio') {
    const vals = [randInt(5, 14, rng), randInt(6, 16, rng), randInt(4, 15, rng), randInt(7, 15, rng)];
    const total = vals[0] + vals[1] + vals[2] + vals[3];
    return {
      id: makeId('graficos-datos-primaria', rng),
      topicId: 'graficos-datos-primaria',
      difficulty,
      prompt: `¿Cuál es la suma total entre las 4 barras del gráfico "${labels.title}"?`,
      expression: `${vals.join(' + ')} = ?`,
      answerType: 'number',
      expectedValue: total,
      expectedDisplay: `${total}`,
      unit: labels.unit,
      choices: buildNumericChoices(total, [total + 4, total - 3, total + 10, vals[0] + vals[1] + vals[2]], rng),
      hints: [
        'Suma las barras de dos en dos para hacerlo más fácil y sin despistes.',
        `Primer par: ${vals[0]} + ${vals[1]} = ${vals[0] + vals[1]}. Segundo par: ${vals[2]} + ${vals[3]} = ${vals[2] + vals[3]}.`,
      ],
      explanation: `Sumando las cuatro barras: ${vals[0]} + ${vals[1]} + ${vals[2]} + ${vals[3]} = ${total} ${labels.unit}.`,
      visual: {
        kind: 'bar-chart',
        title: labels.title,
        bars: labels.names.map((name, i) => ({ label: name, value: vals[i] })),
      },
    };
  }

  // desafio: Clean exact arithmetic mean (reparto equitativo)
  const mean = randInt(8, 18, rng);
  const d1 = randInt(2, 5, rng);
  const d2 = randInt(1, 4, rng);
  const vals = [mean - d1, mean + d2, mean + d1, mean - d2];
  const total = vals.reduce((a, b) => a + b, 0);
  return {
    id: makeId('graficos-datos-primaria', rng),
    topicId: 'graficos-datos-primaria',
    difficulty,
    prompt: `Si nivelamos las 4 torres del gráfico "${labels.title}" para que todas midan igual, ¿cuál es la media aritmética?`,
    expression: `Media = (${vals.join(' + ')}) ÷ 4`,
    answerType: 'number',
    expectedValue: mean,
    expectedDisplay: `${mean}`,
    unit: labels.unit,
    choices: buildNumericChoices(mean, [total, mean + 2, Math.max(2, mean - 2), mean + 4], rng),
    hints: [
      'Para hallar la media, suma primero los 4 valores y luego reparte el total entre 4.',
      `La suma total es ${total}. Ahora divide ${total} ÷ 4.`,
    ],
    explanation: `Suma total: ${vals.join(' + ')} = ${total}. Repartido entre 4 barras iguales: ${total} ÷ 4 = ${mean}.`,
    visual: {
      kind: 'bar-chart',
      title: labels.title,
      bars: labels.names.map((name, i) => ({ label: name, value: vals[i] })),
    },
  };
}

// 25. Constructores — Jerarquía de Operaciones y Paréntesis (PEMDAS)
function generateJerarquiaOperaciones(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const a = randInt(4, 18, rng);
    const b = randInt(2, 7, rng);
    const c = randInt(2, 6, rng);
    const isPlus = rng() < 0.55;
    const ans = isPlus ? a + b * c : a + b * c + 4 - b * c;
    if (isPlus) {
      const trap = (a + b) * c;
      return {
        id: makeId('jerarquia-operaciones', rng),
        topicId: 'jerarquia-operaciones',
        difficulty,
        prompt: 'Aplica la jerarquía VIP de operaciones sin caer en la trampa de operar de izquierda a derecha:',
        expression: `${a} + ${b} × ${c}`,
        answerType: 'number',
        expectedValue: ans,
        expectedDisplay: `${ans}`,
        choices: buildNumericChoices(ans, [trap, ans + b, Math.max(1, ans - c), a + b + c], rng),
        hints: [
          'La multiplicación tiene prioridad VIP sobre la suma: ¡nunca sumes antes de multiplicar!',
          `Primero calcula ${b} × ${c} = ${b * c}. Luego súmale ${a}.`,
        ],
        explanation: `Respetando la jerarquía: primero ${b} × ${c} = ${b * c}, y después ${a} + ${b * c} = ${ans} (si hubieras sumado primero daría ${trap}, que es incorrecto).`,
        visual: {
          kind: 'word-problem',
          contextLabel: 'Orden VIP · PEMDAS',
          datos: [`Expresión: ${a} + ${b} × ${c}`, 'Prioridad 1º: Multiplicación (×)', 'Prioridad 2º: Suma (+)'],
          incognita: 'Resultado exacto',
          estrategia: `Resolver (${b} × ${c}) antes de sumar ${a}`,
        },
      };
    } else {
      const start = b * c + randInt(3, 14, rng);
      const res = start - b * c;
      const trap = (start - b) * c;
      return {
        id: makeId('jerarquia-operaciones', rng),
        topicId: 'jerarquia-operaciones',
        difficulty,
        prompt: 'Resuelve respetando la prioridad entre multiplicación y resta:',
        expression: `${start} − ${b} × ${c}`,
        answerType: 'number',
        expectedValue: res,
        expectedDisplay: `${res}`,
        choices: buildNumericChoices(res, [trap, res + c, res + b, start - b - c], rng),
        hints: [
          '¡Cuidado con la trampa! La multiplicación siempre va antes que la resta.',
          `Calcula primero ${b} × ${c} = ${b * c}, y luego resta ${start} − ${b * c}.`,
        ],
        explanation: `Primero multiplicamos ${b} × ${c} = ${b * c}. Luego restamos: ${start} − ${b * c} = ${res}.`,
        visual: {
          kind: 'word-problem',
          contextLabel: 'Orden VIP · PEMDAS',
          datos: [`Expresión: ${start} − ${b} × ${c}`, 'Prioridad 1º: Multiplicación (×)', 'Prioridad 2º: Resta (−)'],
          incognita: 'Resultado exacto',
          estrategia: `Calcular ${b} × ${c} primero y restárselo a ${start}`,
        },
      };
    }
  }

  if (difficulty === 'intermedio') {
    const a = randInt(2, 8, rng);
    const b = randInt(3, 9, rng);
    const c = randInt(2, 5, rng);
    const d = randInt(4, 12, rng);
    const ans = (a + b) * c - d;
    const trap = a + b * c - d;
    return {
      id: makeId('jerarquia-operaciones', rng),
      topicId: 'jerarquia-operaciones',
      difficulty,
      prompt: 'Los paréntesis abren la sala VIP. Calcula paso a paso el valor de esta expresión:',
      expression: `(${a} + ${b}) × ${c} − ${d}`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      choices: buildNumericChoices(ans, [trap, ans + d, (a + b) * (c - 1), ans - 4], rng),
      hints: [
        '1º Paréntesis, 2º Multiplicación, 3º Resta.',
        `Dentro del paréntesis: ${a} + ${b} = ${a + b}. Ahora multiplica ${a + b} × ${c} y resta ${d}.`,
      ],
      explanation: `1º Paréntesis: (${a} + ${b}) = ${a + b}. 2º Producto: ${a + b} × ${c} = ${(a + b) * c}. 3º Resta: ${(a + b) * c} − ${d} = ${ans}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Paréntesis y jerarquía',
        datos: [`1º Paréntesis: (${a} + ${b})`, `2º Producto: × ${c}`, `3º Resta final: − ${d}`],
        incognita: 'Valor final',
        estrategia: 'Vaciar el paréntesis, multiplicar y restar',
      },
    };
  }

  // desafio: Powers + parentheses + multiplication
  const base = randInt(2, 4, rng);
  const mult = randInt(2, 4, rng);
  const p1 = randInt(3, 8, rng);
  const p2 = randInt(2, 6, rng);
  const ans = base * base * mult - (p1 + p2);
  const trap = base * 2 * mult - (p1 + p2);
  return {
    id: makeId('jerarquia-operaciones', rng),
    topicId: 'jerarquia-operaciones',
    difficulty,
    prompt: 'Desafío completo PEMDAS (paréntesis, potencias, productos y restas):',
    expression: `${base}² × ${mult} − (${p1} + ${p2})`,
    answerType: 'number',
    expectedValue: ans,
    expectedDisplay: `${ans}`,
    choices: buildNumericChoices(ans, [trap, base * base * mult - p1 + p2, ans + 4, ans - 3], rng),
    hints: [
      `Primero calcula el paréntesis (${p1} + ${p2}) y la potencia ${base}² = ${base} × ${base}.`,
      `Te queda ${base * base} × ${mult} − ${p1 + p2}. Multiplica antes de restar.`,
    ],
    explanation: `Paréntesis: ${p1 + p2}. Potencia: ${base}² = ${base * base}. Producto: ${base * base} × ${mult} = ${base * base * mult}. Resta: ${base * base * mult} − ${p1 + p2} = ${ans}.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'PEMDAS completo',
      datos: [`Paréntesis: (${p1} + ${p2})`, `Potencia: ${base}²`, `Producto: × ${mult}`],
      incognita: 'Resultado combinado',
      estrategia: '1º ( ) → 2º a² → 3º × → 4º −',
    },
  };
}

// 26. Constructores — Operaciones Avanzadas con Fracciones
function generateFraccionesOperaciones(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const den = pick([3, 4, 5, 6, 8], rng);
    const num = randInt(2, den - 1, rng);
    const unitPart = randInt(4, 12, rng);
    const total = den * unitPart;
    const ans = num * unitPart;
    return {
      id: makeId('fracciones-operaciones', rng),
      topicId: 'fracciones-operaciones',
      difficulty,
      prompt: `Un depósito contiene ${total} litros de agua y gastamos los ${num}/${den} del total. ¿Cuántos litros hemos gastado?`,
      expression: `${num}/${den} de ${total}`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      unit: 'L',
      choices: buildNumericChoices(ans, [total - ans, unitPart, ans + unitPart, Math.max(2, ans - num)], rng),
      hints: [
        `Truco ninja: divide primero ${total} entre el denominador ${den} para saber cuánto vale 1/${den}.`,
        `1/${den} de ${total} = ${unitPart}. Ahora multiplica por ${num} partes.`,
      ],
      explanation: `Dividimos ${total} ÷ ${den} = ${unitPart} (valor de 1/${den}). Multiplicamos por ${num}: ${unitPart} × ${num} = ${ans} litros.`,
      visual: { kind: 'fraction-bars', numA: num, denA: den },
    };
  }

  if (difficulty === 'intermedio') {
    const pair = pick(
      [
        { n1: 2, d1: 3, n2: 3, d2: 4 },
        { n1: 3, d1: 5, n2: 5, d2: 6 },
        { n1: 2, d1: 5, n2: 3, d2: 4 },
        { n1: 4, d1: 5, n2: 1, d2: 2 },
        { n1: 3, d1: 4, n2: 2, d2: 5 },
      ],
      rng
    );
    const prodN = pair.n1 * pair.n2;
    const prodD = pair.d1 * pair.d2;
    const [sn, sd] = simplifyFraction(prodN, prodD);
    const display = formatFraction(sn, sd);
    return {
      id: makeId('fracciones-operaciones', rng),
      topicId: 'fracciones-operaciones',
      difficulty,
      prompt: 'Multiplica estas dos fracciones y expresa el resultado simplificado:',
      expression: `(${pair.n1}/${pair.d1}) × (${pair.n2}/${pair.d2})`,
      answerType: 'fraction',
      expectedValue: sn / sd,
      expectedDisplay: display,
      choices: buildFractionChoices(
        sn,
        sd,
        [
          [pair.n1 * pair.d2, pair.d1 * pair.n2],
          [pair.n1 + pair.n2, pair.d1 + pair.d2],
          [sn + 1, sd],
          [sn, sd + 1],
        ],
        rng
      ),
      hints: [
        'Para multiplicar fracciones no hace falta común denominador: multiplica numerador × numerador y denominador × denominador.',
        `En línea sale ${prodN}/${prodD}. Ahora simplifica dividiendo arriba y abajo entre su M.C.D.`,
      ],
      explanation: `Multiplicando en línea: (${pair.n1}×${pair.n2}) / (${pair.d1}×${pair.d2}) = ${prodN}/${prodD}, que simplificado es ${display}.`,
      visual: { kind: 'fraction-bars', numA: pair.n1, denA: pair.d1, numB: pair.n2, denB: pair.d2 },
    };
  }

  // desafio: Dividing fractions (invert & multiply)
  const pair = pick(
    [
      { n1: 3, d1: 4, n2: 1, d2: 2 },
      { n1: 2, d1: 3, n2: 4, d2: 5 },
      { n1: 3, d1: 5, n2: 3, d2: 10 },
      { n1: 5, d1: 6, n2: 5, d2: 3 },
      { n1: 4, d1: 5, n2: 2, d2: 5 },
    ],
    rng
  );
  const resN = pair.n1 * pair.d2;
  const resD = pair.d1 * pair.n2;
  const [sn, sd] = simplifyFraction(resN, resD);
  const display = formatFraction(sn, sd);
  return {
    id: makeId('fracciones-operaciones', rng),
    topicId: 'fracciones-operaciones',
    difficulty,
    prompt: 'Divide estas fracciones (truco del espejo: multiplica por la segunda fracción invertida) y simplifica:',
    expression: `(${pair.n1}/${pair.d1}) ÷ (${pair.n2}/${pair.d2})`,
    answerType: 'fraction',
    expectedValue: sn / sd,
    expectedDisplay: display,
    choices: buildFractionChoices(
      sn,
      sd,
      [
        [pair.n1 * pair.n2, pair.d1 * pair.d2],
        [sd, sn === 0 ? 1 : sn],
        [sn + 1, sd],
        [sn, sd + 2],
      ],
      rng
    ),
    hints: [
      `Dividir entre ${pair.n2}/${pair.d2} es exactamente lo mismo que multiplicar por ${pair.d2}/${pair.n2}.`,
      `Multiplica (${pair.n1} × ${pair.d2}) / (${pair.d1} × ${pair.n2}) = ${resN}/${resD} y simplifica.`,
    ],
    explanation: `Invertimos la segunda fracción: (${pair.n1}/${pair.d1}) × (${pair.d2}/${pair.n2}) = ${resN}/${resD} = ${display}.`,
    visual: { kind: 'fraction-bars', numA: pair.n1, denA: pair.d1, numB: pair.n2, denB: pair.d2 },
  };
}

// 27. Constructores — Ángulos en Polígonos y el Círculo (π)
function generateAngulosPoligonosCirculo(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const a = pick([35, 40, 45, 50, 55, 65, 70], rng);
    const b = pick([40, 50, 55, 60, 65, 75], rng);
    const c = 180 - a - b;
    return {
      id: makeId('angulos-poligonos-circulo', rng),
      topicId: 'angulos-poligonos-circulo',
      difficulty,
      prompt: `En un triángulo dos ángulos interiores miden ${a}° y ${b}°. ¿Cuánto mide el tercer ángulo?`,
      expression: `${a}° + ${b}° + ? = 180°`,
      answerType: 'number',
      expectedValue: c,
      expectedDisplay: `${c}`,
      unit: '°',
      choices: buildNumericChoices(c, [c + 10, Math.max(10, c - 10), 360 - a - b, a + b], rng),
      hints: [
        'Recuerda el secreto universal: los 3 ángulos interiores de cualquier triángulo siempre suman 180°.',
        `Primero suma ${a}° + ${b}° = ${a + b}°. Ahora réstalo a 180°.`,
      ],
      explanation: `La suma interior del triángulo es 180°. Por tanto, el tercer ángulo mide 180° − (${a}° + ${b}°) = ${c}°.`,
      visual: {
        kind: 'angle-arc',
        degrees: a,
        label: `${a}° y ${b}°`,
        secondLabel: '3º ángulo = ?',
        shape: 'triangle',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const poly = pick(
      [
        { n: 4, name: 'cuadrilátero (4 lados)' },
        { n: 5, name: 'pentágono (5 lados)' },
        { n: 6, name: 'hexágono (6 lados)' },
        { n: 8, name: 'octógono (8 lados)' },
      ],
      rng
    );
    const sum = (poly.n - 2) * 180;
    return {
      id: makeId('angulos-poligonos-circulo', rng),
      topicId: 'angulos-poligonos-circulo',
      difficulty,
      prompt: `¿Cuánto suman en total todos los ángulos interiores de un ${poly.name}?`,
      expression: `Σ∠ = (${poly.n} − 2) × 180°`,
      answerType: 'number',
      expectedValue: sum,
      expectedDisplay: `${sum}`,
      unit: '°',
      choices: buildNumericChoices(sum, [poly.n * 180, (poly.n - 1) * 180, sum - 180, poly.n * 90], rng),
      hints: [
        `Divide el polígono desde un vértice en triángulos: en un polígono de ${poly.n} lados caben (${poly.n} − 2) triángulos.`,
        `Multiplica ${poly.n - 2} triángulos × 180° cada uno.`,
      ],
      explanation: `Un polígono de ${poly.n} lados se descompone en ${poly.n - 2} triángulos: ${poly.n - 2} × 180° = ${sum}°.`,
      visual: {
        kind: 'angle-arc',
        degrees: Math.round(sum / poly.n),
        label: `${poly.n} lados`,
        secondLabel: `${poly.n - 2} triángulos`,
        shape: 'triangle',
      },
    };
  }

  // desafio: Circle circumference or area using pi = 3.14
  const isArea = rng() < 0.5;
  const r = pick([2, 3, 4, 5, 10], rng);
  if (isArea) {
    const area = Number((3.14 * r * r).toFixed(2));
    const display = formatCleanNumber(area, 2);
    return {
      id: makeId('angulos-poligonos-circulo', rng),
      topicId: 'angulos-poligonos-circulo',
      difficulty,
      prompt: `Una pista circular tiene un radio r = ${r} m. Usando π = 3,14, ¿cuál es el área del círculo?`,
      expression: `A = π · r² = 3,14 × ${r}²`,
      answerType: 'number',
      expectedValue: area,
      expectedDisplay: display,
      unit: 'm²',
      choices: buildNumericChoices(
        area,
        [Number((2 * 3.14 * r).toFixed(2)), Number((3.14 * r).toFixed(2)), Number((area + 3.14).toFixed(2)), Number((area + 10).toFixed(2))],
        rng
      ),
      hints: [
        'Primero eleva el radio al cuadrado (r² = r × r), ¡no lo multipliques por 2!',
        `r² = ${r * r}. Ahora calcula 3,14 × ${r * r}.`,
      ],
      explanation: `A = π · r² = 3,14 × ${r}² = 3,14 × ${r * r} = ${display} m².`,
      visual: { kind: 'angle-arc', degrees: 360, label: `r = ${r} m`, secondLabel: 'A = π·r²', shape: 'circle' },
    };
  }

  const circ = Number((2 * 3.14 * r).toFixed(2));
  const display = formatCleanNumber(circ, 2);
  return {
    id: makeId('angulos-poligonos-circulo', rng),
    topicId: 'angulos-poligonos-circulo',
    difficulty,
    prompt: `Una noria circular tiene un radio r = ${r} m. Usando π = 3,14, ¿cuánto mide una vuelta completa (circunferencia)?`,
    expression: `L = 2 · π · r = 2 × 3,14 × ${r}`,
    answerType: 'number',
    expectedValue: circ,
    expectedDisplay: display,
    unit: 'm',
    choices: buildNumericChoices(
      circ,
      [Number((3.14 * r).toFixed(2)), Number((3.14 * r * r).toFixed(2)), Number((circ + 3.14).toFixed(2)), Number((circ + 6.28).toFixed(2))],
      rng
    ),
    hints: [
      `El diámetro de la noria es el doble del radio: d = 2 × ${r} = ${2 * r} m.`,
      `Ahora multiplica el diámetro por π: ${2 * r} × 3,14.`,
    ],
    explanation: `L = 2 · π · r = 2 × ${r} × 3,14 = ${2 * r} × 3,14 = ${display} m.`,
    visual: { kind: 'angle-arc', degrees: 360, label: `r = ${r} m`, secondLabel: 'L = 2πr', shape: 'circle' },
  };
}

// 28. Exploradores — Tablas de Multiplicar y sus Trucos Secretos
function generateTablasMultiplicar(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const a = pick([2, 3, 4, 5, 10], rng);
    const b = randInt(2, 9, rng);
    const prod = a * b;
    const trick = getTableTrickExplanation(a, b);
    return {
      id: makeId('tablas-multiplicar', rng),
      topicId: 'tablas-multiplicar',
      difficulty,
      prompt: `En un tablero hay ${a} filas con ${b} fichas en cada fila. ¿Cuántas fichas hay en total?`,
      expression: `${a} × ${b} = ?`,
      answerType: 'number',
      expectedValue: prod,
      expectedDisplay: `${prod}`,
      unit: 'fichas',
      choices: buildNumericChoices(prod, [prod + a, Math.max(2, prod - a), a + b, prod + b], rng),
      hints: [
        `Multiplicar ${a} × ${b} es sumar ${b} un total de ${a} veces (o contar de ${b} en ${b}).`,
        trick,
      ],
      explanation: `${a} × ${b} = ${prod}. ${trick}`,
      visual: {
        kind: 'mult-array',
        rows: a,
        cols: b,
        hideProduct: true,
        caption: `${a} filas × ${b} columnas`,
      },
    };
  }

  if (difficulty === 'intermedio') {
    const a = pick([6, 7, 8, 9], rng);
    const b = pick([4, 6, 7, 8, 9], rng);
    const prod = a * b;
    const trick = getTableTrickExplanation(a, b);
    return {
      id: makeId('tablas-multiplicar', rng),
      topicId: 'tablas-multiplicar',
      difficulty,
      prompt: `¡Reto de tablas ninja! Usa el truco mental de la tabla del ${a} para calcular ${a} × ${b}.`,
      expression: `${a} × ${b} = ?`,
      answerType: 'number',
      expectedValue: prod,
      expectedDisplay: `${prod}`,
      choices: buildNumericChoices(prod, [prod + a, prod - a, prod + b, prod - 2], rng),
      hints: [
        a === 9
          ? `Truco mágico del 9: haz 10 × ${b} = ${10 * b} y réstale una vez ${b}.`
          : `Divide ${a} en 5 + ${a - 5}: calcula primero 5 × ${b} = ${5 * b}.`,
        trick,
      ],
      explanation: `${a} × ${b} = ${prod}. ${trick}`,
      visual: {
        kind: 'mult-array',
        rows: a,
        cols: b,
        hideProduct: true,
        highlightSplitRow: a > 5 ? 5 : undefined,
        caption: a > 5 ? `Parte en 5 filas + ${a - 5} filas` : `${a} × ${b}`,
      },
    };
  }

  // desafio: missing factor detective or step-from-known-fact
  if (rng() < 0.55) {
    const a = pick([6, 7, 8, 9], rng);
    const missing = pick([4, 6, 7, 8, 9], rng);
    const prod = a * missing;
    return {
      id: makeId('tablas-multiplicar', rng),
      topicId: 'tablas-multiplicar',
      difficulty,
      prompt: `Detective de tablas: ¿qué número secreto debe ir en la casilla para que la multiplicación sea exacta?`,
      expression: `${a} × ? = ${prod}`,
      answerType: 'number',
      expectedValue: missing,
      expectedDisplay: `${missing}`,
      choices: buildNumericChoices(missing, [missing + 1, Math.max(2, missing - 1), missing + 2, a], rng),
      hints: [
        `Busca en la tabla del ${a} qué número multiplicado por ${a} da ${prod}.`,
        `Comprueba con el ancla 5: ${a} × 5 = ${a * 5}. ¿Cuántos pasos de ${a} faltan o sobran hasta ${prod}?`,
      ],
      explanation: `Como ${a} × ${missing} = ${prod} (es decir, ${prod} ÷ ${a} = ${missing}), el factor secreto es ${missing}.`,
      visual: {
        kind: 'mult-array',
        rows: a,
        cols: missing,
        hideProduct: false,
        caption: `${a} filas · Total = ${prod}`,
      },
    };
  }

  const base = pick([6, 7, 8, 9], rng);
  const k = randInt(4, 8, rng);
  const known = base * k;
  const ans = base * (k + 1);
  return {
    id: makeId('tablas-multiplicar', rng),
    topicId: 'tablas-multiplicar',
    difficulty,
    prompt: `Truco de vecino: sabes que ${base} × ${k} = ${known}. Sin empezar desde cero, ¿cuánto vale ${base} × ${k + 1}?`,
    expression: `${base} × ${k} = ${known}  ⇒  ${base} × ${k + 1} = ?`,
    answerType: 'number',
    expectedValue: ans,
    expectedDisplay: `${ans}`,
    choices: buildNumericChoices(ans, [known + k, known + 1, ans + base, known + k + 1], rng),
    hints: [
      `Pasar de ${base} × ${k} a ${base} × ${k + 1} significa añadir UN grupo más de ${base}.`,
      `Suma ${known} + ${base}.`,
    ],
    explanation: `Añadimos un grupo de ${base} al resultado conocido: ${known} + ${base} = ${ans}.`,
    visual: {
      kind: 'mult-array',
      rows: base,
      cols: k + 1,
      hideProduct: true,
      caption: `${base} × ${k} más 1 columna de ${base}`,
    },
  };
}

// 29. Exploradores — Valor Posicional, Redondeo y Números Romanos
function generateNumerosRomanosPosicional(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const num = pick([14, 19, 24, 27, 34, 39, 42, 46, 58, 64, 73, 89], rng);
    const roman = toRomanNumeral(num);
    return {
      id: makeId('numeros-romanos-posicional', rng),
      topicId: 'numeros-romanos-posicional',
      difficulty,
      prompt: `Descifra el código secreto de esta inscripción romana: ¿qué número representa ${roman}?`,
      expression: `${roman} = ?`,
      answerType: 'number',
      expectedValue: num,
      expectedDisplay: `${num}`,
      choices: buildNumericChoices(num, [num + 10, Math.max(4, num - 10), num + 2, Math.max(2, num - 2)], rng),
      hints: [
        'Recuerda los valores: I = 1, V = 5, X = 10, L = 50. Una letra menor a la izquierda RESTA (IV = 4, IX = 9, XL = 40).',
        `Separa las decenas y las unidades de ${roman} y suma sus valores.`,
      ],
      explanation: `Al decodificar ${roman} respetando las reglas de suma y resta romana, obtenemos exactamente ${num}.`,
      visual: {
        kind: 'roman-plaque',
        roman,
        subtitle: 'I=1 · V=5 · X=10 · L=50 · C=100',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const thousands = randInt(1, 7, rng);
    const hundreds = randInt(1, 8, rng);
    const tens = randInt(1, 9, rng);
    const ones = randInt(1, 9, rng);
    const n = thousands * 1000 + hundreds * 100 + tens * 10 + ones;
    const rounded = Math.round(n / 100) * 100;
    const wrongAlt = tens >= 5 ? rounded - 100 : rounded + 100;
    return {
      id: makeId('numeros-romanos-posicional', rng),
      topicId: 'numeros-romanos-posicional',
      difficulty,
      prompt: `Redondea el número ${n} a la CENTENA más cercana.`,
      expression: `Redondeo a centenas: ${n} ≈ ?`,
      answerType: 'number',
      expectedValue: rounded,
      expectedDisplay: `${rounded}`,
      choices: buildNumericChoices(rounded, [wrongAlt, rounded + 200, Math.max(100, rounded - 200), thousands * 1000], rng),
      hints: [
        `Mira la cifra de las decenas en ${n}: es un ${tens}.`,
        tens >= 5
          ? `Como ${tens} es 5 o mayor, subimos a la siguiente centena (${rounded}).`
          : `Como ${tens} es menor que 5, mantenemos la centena actual (${rounded}).`,
      ],
      explanation: `Las decenas son ${tens} (${tens >= 5 ? '≥ 5, sube' : '< 5, se mantiene'}), por lo que ${n} redondeado a la centena más cercana es ${rounded}.`,
      visual: {
        kind: 'roman-plaque',
        roman: `${n}`,
        subtitle: `UM=${thousands} · C=${hundreds} · D=${tens} · U=${ones}`,
      },
    };
  }

  // desafio: Larger Roman numerals with C, D, M (centuries / monuments)
  const num = pick([149, 194, 245, 390, 440, 580, 645, 920, 1492, 1990, 2026], rng);
  const roman = toRomanNumeral(num);
  return {
    id: makeId('numeros-romanos-posicional', rng),
    topicId: 'numeros-romanos-posicional',
    difficulty,
    prompt: `En la puerta de un castillo antiguo aparece grabado el código romano ${roman}. ¿Qué número es?`,
    expression: `${roman} = ?`,
    answerType: 'number',
    expectedValue: num,
    expectedDisplay: `${num}`,
    choices: buildNumericChoices(num, [num + 100, Math.max(50, num - 100), num + 20, Math.max(20, num - 10)], rng),
    hints: [
      'Recuerda las letras grandes: C = 100, D = 500, M = 1000 (CD = 400, CM = 900, XC = 90).',
      `Descompón ${roman} por bloques (millares, centenas, decenas y unidades) y suma cada bloque.`,
    ],
    explanation: `Traduciendo cada bloque de ${roman} al sistema decimal obtenemos exactamente ${num}.`,
    visual: {
      kind: 'roman-plaque',
      roman,
      subtitle: 'C=100 · D=500 · M=1000 · CD=400 · CM=900',
    },
  };
}

// 30. Exploradores — Coordenadas del Tesoro y Planos en Cuadrícula
function generateCoordenadasMapas(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const sx = randInt(1, 4, rng);
    const sy = randInt(1, 5, rng);
    const stepsEast = randInt(2, 4, rng);
    const targetX = sx + stepsEast;
    return {
      id: makeId('coordenadas-mapas-primaria', rng),
      topicId: 'coordenadas-mapas-primaria',
      difficulty,
      prompt: `Tu barco pirata está en la coordenada (${sx}, ${sy}) y navega ${stepsEast} pasos hacia el Este (derecha). ¿Cuál es la nueva coordenada X?`,
      expression: `(${sx}, ${sy}) + ${stepsEast} Este → (?, ${sy})`,
      answerType: 'number',
      expectedValue: targetX,
      expectedDisplay: `${targetX}`,
      choices: buildNumericChoices(targetX, [sy + stepsEast, Math.max(0, sx - stepsEast), targetX + 1, Math.max(1, targetX - 1)], rng),
      hints: [
        'Recuerda: la primera coordenada (X) controla el movimiento horizontal (izquierda / derecha).',
        `Al moverte ${stepsEast} pasos a la derecha (Este), suma ${sx} + ${stepsEast}.`,
      ],
      explanation: `Moverse al Este suma a la coordenada X: ${sx} + ${stepsEast} = ${targetX}. La nueva posición es (${targetX}, ${sy}).`,
      visual: {
        kind: 'treasure-grid',
        maxCoord: 8,
        startX: sx,
        startY: sy,
        dx: stepsEast,
        dy: 0,
        caption: `Inicio (${sx}, ${sy}) · +${stepsEast} Este`,
      },
    };
  }

  if (difficulty === 'intermedio') {
    const sx = randInt(1, 4, rng);
    const sy = randInt(1, 4, rng);
    const dx = randInt(2, 3, rng);
    const dy = randInt(2, 4, rng);
    const tx = sx + dx;
    const ty = sy + dy;
    const sumCoords = tx + ty;
    return {
      id: makeId('coordenadas-mapas-primaria', rng),
      topicId: 'coordenadas-mapas-primaria',
      difficulty,
      prompt: `Un explorador sale de (${sx}, ${sy}), camina ${dx} pasos al Este y luego ${dy} pasos al Norte para llegar al tesoro (x, y). ¿Cuánto suman sus nuevas coordenadas x + y?`,
      expression: `(${sx} + ${dx}, ${sy} + ${dy})  ⇒  x + y = ?`,
      answerType: 'number',
      expectedValue: sumCoords,
      expectedDisplay: `${sumCoords}`,
      choices: buildNumericChoices(sumCoords, [tx, ty, sumCoords + 2, Math.max(2, sumCoords - 2)], rng),
      hints: [
        `Calcula primero la nueva posición: x = ${sx} + ${dx} = ${tx}, y = ${sy} + ${dy} = ${ty}.`,
        `Ahora suma las dos coordenadas del tesoro: ${tx} + ${ty}.`,
      ],
      explanation: `El tesoro está en (${tx}, ${ty}). La suma de sus coordenadas es ${tx} + ${ty} = ${sumCoords}.`,
      visual: {
        kind: 'treasure-grid',
        maxCoord: 8,
        startX: sx,
        startY: sy,
        dx,
        dy,
        caption: `(${sx}, ${sy}) → +${dx}E, +${dy}N`,
      },
    };
  }

  // desafio: Manhattan grid distance between two islands
  const x1 = randInt(1, 3, rng);
  const y1 = randInt(1, 3, rng);
  const dx = randInt(3, 5, rng);
  const dy = randInt(2, 5, rng);
  const x2 = x1 + dx;
  const y2 = y1 + dy;
  const dist = dx + dy;
  return {
    id: makeId('coordenadas-mapas-primaria', rng),
    topicId: 'coordenadas-mapas-primaria',
    difficulty,
    prompt: `En el mapa solo puedes caminar por las calles horizontales y verticales. ¿Cuántos pasos mínimos hay desde la base (${x1}, ${y1}) hasta el cofre en (${x2}, ${y2})?`,
    expression: `(${x1}, ${y1}) → (${x2}, ${y2})`,
    answerType: 'number',
    expectedValue: dist,
    expectedDisplay: `${dist}`,
    unit: 'pasos',
    choices: buildNumericChoices(dist, [dx, dy, dist + 2, Math.max(2, dist - 2)], rng),
    hints: [
      `Calcula los pasos horizontales: ${x2} − ${x1} = ${dx}.`,
      `Calcula los pasos verticales: ${y2} − ${y1} = ${dy}, y suma ambos trayectos.`,
    ],
    explanation: `Avanzas ${dx} pasos al Este (${x2} − ${x1}) y ${dy} pasos al Norte (${y2} − ${y1}). En total: ${dx} + ${dy} = ${dist} pasos.`,
    visual: {
      kind: 'treasure-grid',
      maxCoord: 8,
      startX: x1,
      startY: y1,
      dx,
      dy,
      caption: `Ruta de (${x1}, ${y1}) a (${x2}, ${y2})`,
    },
  };
}

// 31. Constructores — Lenguaje Algebraico y Expresiones con Letras
function generateLenguajeAlgebraico(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const a = randInt(2, 5, rng);
    const b = randInt(2, 9, rng);
    const x = randInt(3, 8, rng);
    const val = a * x + b;
    const multWord = a === 2 ? 'el doble' : a === 3 ? 'el triple' : a === 4 ? 'el cuádruple' : 'cinco veces';
    return {
      id: makeId('lenguaje-algebraico', rng),
      topicId: 'lenguaje-algebraico',
      difficulty,
      prompt: `Traduce a álgebra "${multWord} de un número x más ${b}" (${a}x + ${b}) y calcula su valor cuando x = ${x}.`,
      expression: `${a}x + ${b}   (con x = ${x})`,
      answerType: 'number',
      expectedValue: val,
      expectedDisplay: `${val}`,
      choices: buildNumericChoices(val, [a + x + b, a * (x + b), val + a, Math.max(2, val - b)], rng),
      hints: [
        `Sustituye la mochila x por ${x}: recuerda que ${a}x significa ${a} × ${x}.`,
        `Primero multiplica ${a} × ${x} = ${a * x}, y luego suma ${b}.`,
      ],
      explanation: `Al evaluar ${a}x + ${b} en x = ${x}: ${a} × ${x} + ${b} = ${a * x} + ${b} = ${val}.`,
      visual: { kind: 'balance-scale', a, b, c: val },
    };
  }

  if (difficulty === 'intermedio') {
    const c1 = randInt(3, 8, rng);
    const c2 = randInt(2, 6, rng);
    const c3 = randInt(1, c1 + c2 - 2, rng);
    const netCoeff = c1 + c2 - c3;
    return {
      id: makeId('lenguaje-algebraico', rng),
      topicId: 'lenguaje-algebraico',
      difficulty,
      prompt: `Agrupa los términos semejantes en la expresión ${c1}x + ${c2}x − ${c3}x. ¿Cuál es el coeficiente final que acompaña a la x?`,
      expression: `${c1}x + ${c2}x − ${c3}x = ?x`,
      answerType: 'number',
      expectedValue: netCoeff,
      expectedDisplay: `${netCoeff}`,
      choices: buildNumericChoices(netCoeff, [c1 + c2 + c3, c1 + c2, netCoeff + 2, Math.max(1, netCoeff - 1)], rng),
      hints: [
        'Todos los términos llevan la misma letra x, así que puedes sumar y restar sus números directamente.',
        `Calcula ${c1} + ${c2} = ${c1 + c2}, y después resta ${c3}.`,
      ],
      explanation: `(${c1} + ${c2} − ${c3})x = ${netCoeff}x. El coeficiente final es ${netCoeff}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Reducción de monomios',
        datos: [`+${c1}x`, `+${c2}x`, `−${c3}x`],
        incognita: 'Coeficiente total de x',
        estrategia: 'Sumar y restar coeficientes semejantes',
      },
    };
  }

  // desafio: evaluate 2-variable expression 3a + 2b - c or perimeter expression
  const k1 = randInt(2, 4, rng);
  const k2 = randInt(2, 5, rng);
  const a = randInt(3, 7, rng);
  const b = randInt(2, 6, rng);
  const sub = randInt(2, 8, rng);
  const val = k1 * a + k2 * b - sub;
  return {
    id: makeId('lenguaje-algebraico', rng),
    topicId: 'lenguaje-algebraico',
    difficulty,
    prompt: `En un videojuego tu puntuación sigue la fórmula P = ${k1}a + ${k2}b − ${sub}, donde a son monedas y b son estrellas. ¿Cuántos puntos obtienes con a = ${a} y b = ${b}?`,
    expression: `P = ${k1}(${a}) + ${k2}(${b}) − ${sub}`,
    answerType: 'number',
    expectedValue: val,
    expectedDisplay: `${val}`,
    unit: 'pts',
    choices: buildNumericChoices(val, [k1 * a + k2 * b + sub, (k1 + k2) * (a + b) - sub, val + 4, Math.max(2, val - 3)], rng),
    hints: [
      `Calcula cada producto por separado: ${k1} × ${a} = ${k1 * a} y ${k2} × ${b} = ${k2 * b}.`,
      `Suma ${k1 * a} + ${k2 * b} = ${k1 * a + k2 * b} y réstale ${sub}.`,
    ],
    explanation: `P = ${k1 * a} + ${k2 * b} − ${sub} = ${k1 * a + k2 * b} − ${sub} = ${val} pts.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Fórmula con 2 variables',
      datos: [`a = ${a} monedas (×${k1})`, `b = ${b} estrellas (×${k2})`, `Penalización: −${sub}`],
      incognita: 'Puntuación total P',
      estrategia: 'Sustituir a y b respetando PEMDAS',
    },
  };
}

// 32. Constructores — Estadística: Media, Mediana, Moda y Rango
function generateEstadisticaEso(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const low = randInt(4, 10, rng);
    const span = randInt(6, 15, rng);
    const high = low + span;
    const mid1 = low + randInt(1, Math.max(2, span - 2), rng);
    const mid2 = low + randInt(1, Math.max(2, span - 1), rng);
    const data = [mid1, high, low, mid2];
    return {
      id: makeId('estadistica-graficos-eso', rng),
      topicId: 'estadistica-graficos-eso',
      difficulty,
      prompt: `Las temperaturas máximas (en °C) durante 4 días fueron: ${data.join(', ')}. ¿Cuál es el RANGO de los datos?`,
      expression: `Rango = Máximo − Mínimo`,
      answerType: 'number',
      expectedValue: span,
      expectedDisplay: `${span}`,
      unit: '°C',
      choices: buildNumericChoices(span, [high + low, high, low, span + 2], rng),
      hints: [
        `Identifica el valor más grande (${high}) y el valor más pequeño (${low}).`,
        `El rango es la diferencia entre ambos: ${high} − ${low}.`,
      ],
      explanation: `Máximo = ${high} y mínimo = ${low}. Rango = ${high} − ${low} = ${span} °C.`,
      visual: {
        kind: 'bar-chart',
        title: 'Temperaturas semanales (°C)',
        bars: data.map((v, i) => ({ label: `Día ${i + 1}`, value: v })),
      },
    };
  }

  if (difficulty === 'intermedio') {
    // Unsorted 5 values -> ask for exact median
    const v1 = randInt(3, 7, rng);
    const v2 = v1 + randInt(1, 3, rng);
    const med = v2 + randInt(1, 4, rng);
    const v4 = med + randInt(1, 4, rng);
    const v5 = v4 + randInt(2, 6, rng);
    const scrambled = [v4, v1, v5, med, v2];
    return {
      id: makeId('estadistica-graficos-eso', rng),
      topicId: 'estadistica-graficos-eso',
      difficulty,
      prompt: `Calcula la MEDIANA de estas 5 puntuaciones de un torneo (¡cuidado, están desordenadas!): ${scrambled.join(', ')}.`,
      expression: `Ordenar de menor a mayor → valor central`,
      answerType: 'number',
      expectedValue: med,
      expectedDisplay: `${med}`,
      unit: 'pts',
      choices: buildNumericChoices(med, [v5, v2, v4, Math.round((v1 + v2 + med + v4 + v5) / 5) + 1], rng),
      hints: [
        '¡Regla de oro! Nunca elijas el del medio sin ordenar antes la lista de pequeño a grande.',
        `Ordenados quedan: ${v1}, ${v2}, ${med}, ${v4}, ${v5}. ¿Cuál ocupa exactamente la 3ª posición?`,
      ],
      explanation: `Al ordenar los 5 datos (${v1}, ${v2}, ${med}, ${v4}, ${v5}), el valor central exacto es la mediana = ${med}.`,
      visual: {
        kind: 'bar-chart',
        title: 'Puntuaciones del torneo',
        bars: scrambled.slice(0, 4).map((v, i) => ({ label: `P${i + 1}`, value: v })),
      },
    };
  }

  // desafio: Find the 4th score needed to reach a target exact mean
  const targetMean = randInt(7, 12, rng);
  const totalNeeded = targetMean * 4;
  const s1 = targetMean - randInt(1, 3, rng);
  const s2 = targetMean + randInt(0, 2, rng);
  const s3 = targetMean - randInt(0, 2, rng);
  const needed = totalNeeded - (s1 + s2 + s3);
  return {
    id: makeId('estadistica-graficos-eso', rng),
    topicId: 'estadistica-graficos-eso',
    difficulty,
    prompt: `Llevas 3 partidas con ${s1}, ${s2} y ${s3} puntos. ¿Cuántos puntos necesitas en la 4ª partida para que tu MEDIA exacta sea ${targetMean}?`,
    expression: `(${s1} + ${s2} + ${s3} + ?) ÷ 4 = ${targetMean}`,
    answerType: 'number',
    expectedValue: needed,
    expectedDisplay: `${needed}`,
    unit: 'pts',
    choices: buildNumericChoices(needed, [targetMean, needed + 2, Math.max(1, needed - 2), totalNeeded - s1 - s2], rng),
    hints: [
      `Para que 4 partidas tengan una media de ${targetMean}, la suma total debe ser 4 × ${targetMean} = ${totalNeeded}.`,
      `Ya llevas ${s1} + ${s2} + ${s3} = ${s1 + s2 + s3} puntos. Resta ${totalNeeded} − ${s1 + s2 + s3}.`,
    ],
    explanation: `Total necesario = 4 × ${targetMean} = ${totalNeeded}. Llevas ${s1 + s2 + s3}, así que necesitas ${totalNeeded} − ${s1 + s2 + s3} = ${needed} puntos.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Media objetivo',
      datos: [`Partidas: ${s1}, ${s2}, ${s3}`, `Meta: media ${targetMean} en 4 partidas`],
      incognita: 'Puntos en la 4ª partida',
      estrategia: 'Suma objetivo (4 × media) menos suma actual',
    },
  };
}

// 33. Constructores — Combinatoria, Árboles y Probabilidad Básica
function generateAzarCombinatoria(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const m = randInt(3, 6, rng);
    const n = randInt(2, 5, rng);
    const total = m * n;
    const scenario = pick(
      [
        { a: 'sabores de helado', b: 'toppings crujientes', res: 'helados distintos' },
        { a: 'camisetas de equipo', b: 'pantalones deportivos', res: 'equipaciones distintas' },
        { a: 'tipos de pan', b: 'rellenos', res: 'bocadillos distintos' },
      ],
      rng
    );
    return {
      id: makeId('azar-combinatoria-constructores', rng),
      topicId: 'azar-combinatoria-constructores',
      difficulty,
      prompt: `Tienes ${m} ${scenario.a} y ${n} ${scenario.b}. ¿Cuántos ${scenario.res} puedes combinar eligiendo uno de cada?`,
      expression: `${m} × ${n} = ?`,
      answerType: 'number',
      expectedValue: total,
      expectedDisplay: `${total}`,
      choices: buildNumericChoices(total, [m + n, total + m, Math.max(2, total - n), m * m], rng),
      hints: [
        'Dibuja un árbol en tu cabeza: cada primera opción abre todas las segundas opciones.',
        `Por el principio multiplicativo, multiplica ${m} × ${n} (¡no los sumes!).`,
      ],
      explanation: `Cada una de las ${m} opciones iniciales se combina con ${n} opciones secundarias: ${m} × ${n} = ${total}.`,
      visual: { kind: 'mult-array', rows: m, cols: n, hideProduct: true, caption: `${m} opciones × ${n} opciones` },
    };
  }

  if (difficulty === 'intermedio') {
    const a = randInt(2, 4, rng);
    const b = randInt(2, 4, rng);
    const c = randInt(2, 3, rng);
    const total = a * b * c;
    return {
      id: makeId('azar-combinatoria-constructores', rng),
      topicId: 'azar-combinatoria-constructores',
      difficulty,
      prompt: `Al personalizar un avatar eliges entre ${a} peinados, ${b} chaquetas y ${c} mascotas. ¿Cuántos avatares completamente distintos existen?`,
      expression: `${a} × ${b} × ${c} = ?`,
      answerType: 'number',
      expectedValue: total,
      expectedDisplay: `${total}`,
      choices: buildNumericChoices(total, [a + b + c, a * b + c, total + a, Math.max(2, total - b)], rng),
      hints: [
        'Cuando encadenas 3 elecciones independientes (peinado Y chaqueta Y mascota), multiplica las tres cantidades.',
        `Calcula primero ${a} × ${b} = ${a * b}, y después multiplica ese resultado por ${c}.`,
      ],
      explanation: `Principio de multiplicación: ${a} × ${b} × ${c} = ${total} avatares posibles.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Árbol de 3 decisiones',
        datos: [`${a} peinados`, `${b} chaquetas`, `${c} mascotas`],
        incognita: 'Total de combinaciones',
        estrategia: 'Multiplicar ramas: a × b × c',
      },
    };
  }

  // desafio: Laplace probability with colored balls in a bag (simplified fraction)
  const total = pick([8, 10, 12, 15], rng);
  const fav = randInt(2, total - 2, rng);
  const [sn, sd] = simplifyFraction(fav, total);
  const display = formatFraction(sn, sd);
  return {
    id: makeId('azar-combinatoria-constructores', rng),
    topicId: 'azar-combinatoria-constructores',
    difficulty,
    prompt: `Una bolsa tiene ${total} canicas iguales y exactamente ${fav} son de color verde esmeralda. Si sacas una sin mirar, ¿cuál es la probabilidad (simplificada) de sacar verde?`,
    expression: `P(Verde) = ${fav} / ${total}`,
    answerType: 'fraction',
    expectedValue: sn / sd,
    expectedDisplay: display,
    choices: buildFractionChoices(
      sn,
      sd,
      [
        [total - fav, total],
        [fav, total - fav],
        [1, total],
        [fav + 1, total],
      ],
      rng
    ),
    hints: [
      'Aplica la regla de Laplace: casos favorables arriba, casos totales abajo.',
      `Parte de ${fav}/${total}${sn !== fav ? ` y simplifica dividiendo numerador y denominador entre ${fav / sn}` : ''}.`,
    ],
    explanation: `P(Verde) = ${fav}/${total}${sn !== fav ? ` = ${display}` : ''}.`,
    visual: { kind: 'spinner', favorable: fav, total, label: 'Verde' },
  };
}

// 34. Exploradores — Cálculo Mental Flexible y Estrategias (M03)
function generateCalculoMentalEstrategias(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const tens = pick([20, 30, 40, 50, 60, 70], rng);
    const a = tens - 1; // e.g. 29, 39, 49
    const b = randInt(14, 38, rng);
    const ans = a + b;
    return {
      id: makeId('calculo-mental-estrategias', rng),
      topicId: 'calculo-mental-estrategias',
      difficulty,
      prompt: `Calcula sin prisa usando el truco de compensación (redondea ${a} a ${tens} quitando 1 a ${b}):`,
      expression: `${a} + ${b} = ${tens} + ${b - 1} = ?`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      choices: buildNumericChoices(ans, [ans + 1, ans - 1, ans + 10, Math.max(10, ans - 10)], rng),
      hints: [
        `Pasa 1 unidad desde ${b} hasta ${a} para convertir la suma en ${tens} + ${b - 1}.`,
        `Sumar ${tens} + ${b - 1} no tiene llevadas: suma las decenas y deja las unidades.`,
      ],
      explanation: `Por compensación: ${a} + ${b} = (${a} + 1) + (${b} − 1) = ${tens} + ${b - 1} = ${ans}.`,
      strategyNote: `Compensación: redondea ${a} → ${tens} y ajusta ${b} → ${b - 1}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Cálculo mental · Compensación',
        datos: [`Original: ${a} + ${b}`, `Ajuste amigo: +1 y −1`, `Equivalente: ${tens} + ${b - 1}`],
        incognita: 'Suma exacta sin llevadas',
        estrategia: 'Completar una decena exacta',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const half = randInt(6, 18, rng);
    const a = half * 2;
    const ans = a * 5;
    return {
      id: makeId('calculo-mental-estrategias', rng),
      topicId: 'calculo-mental-estrategias',
      difficulty,
      prompt: `Usa la estrategia de Doble y Mitad para calcular mentalmente ${a} × 5 sin papel:`,
      expression: `${a} × 5 = (${a} ÷ 2) × 10`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      choices: buildNumericChoices(ans, [ans + 10, Math.max(10, ans - 10), half * 5, ans + 5], rng),
      hints: [
        `Dividir ${a} por la mitad y duplicar 5 a 10 mantiene el mismo resultado.`,
        `La mitad de ${a} es ${half}. Ahora multiplica ${half} × 10.`,
      ],
      explanation: `Doble y mitad: ${a} × 5 = ${half} × 10 = ${ans}.`,
      strategyNote: `Doble y mitad: mitad de ${a} es ${half}; por 10 da ${ans}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Cálculo mental · Doble y mitad',
        datos: [`Mitad de ${a} = ${half}`, 'Doble de 5 = 10', `Producto equivalente: ${half} × 10`],
        incognita: `Resultado de ${a} × 5`,
        estrategia: 'Transformar ×5 en ÷2 y ×10',
      },
    };
  }

  // desafio: Complement to 100 or strategic ×25
  if (rng() < 0.5) {
    const q = randInt(3, 12, rng);
    const a = q * 4;
    const ans = a * 25;
    return {
      id: makeId('calculo-mental-estrategias', rng),
      topicId: 'calculo-mental-estrategias',
      difficulty,
      prompt: `Atajo ninja para multiplicar por 25 (recuerda que 4 × 25 = 100): calcula ${a} × 25.`,
      expression: `${a} × 25 = (${a} ÷ 4) × 100`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      choices: buildNumericChoices(ans, [ans + 100, Math.max(100, ans - 100), ans + 25, q * 25], rng),
      hints: [
        `Divide ${a} entre 4 (mitad de la mitad) para agrupar paquetes de 4 × 25 = 100.`,
        `${a} ÷ 4 = ${q}. Ahora multiplica ${q} × 100.`,
      ],
      explanation: `Agrupando de 4 en 4: ${a} × 25 = (${a} ÷ 4) × (4 × 25) = ${q} × 100 = ${ans}.`,
      strategyNote: `Atajo ×25: divide entre 4 (${q}) y multiplica por 100.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Cálculo mental · Atajo ×25',
        datos: [`${a} ÷ 4 = ${q}`, '4 × 25 = 100', `Cálculo rápido: ${q} × 100`],
        incognita: `${a} × 25`,
        estrategia: 'Dividir entre 4 y multiplicar por 100',
      },
    };
  }

  const start = pick([198, 297, 396, 495], rng);
  const gap = 100 - (start % 100);
  const rounded = start + gap;
  const add = randInt(45, 95, rng);
  const ans = start + add;
  return {
    id: makeId('calculo-mental-estrategias', rng),
    topicId: 'calculo-mental-estrategias',
    difficulty,
    prompt: `Aplica compensación con centenas exactas para sumar mentalmente ${start} + ${add}:`,
    expression: `${start} + ${add} = ${rounded} + ${add - gap}`,
    answerType: 'number',
    expectedValue: ans,
    expectedDisplay: `${ans}`,
    choices: buildNumericChoices(ans, [ans + gap, ans - gap, ans + 10, ans - 10], rng),
    hints: [
      `A ${start} le faltan solo ${gap} unidades para llegar a ${rounded}.`,
      `Quita ${gap} a ${add} (queda ${add - gap}) y suma ${rounded} + ${add - gap}.`,
    ],
    explanation: `Compensando ${gap} unidades: ${start} + ${add} = ${rounded} + ${add - gap} = ${ans}.`,
    strategyNote: `Compensación de centena: ${rounded} + ${add - gap} = ${ans}.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Cálculo mental · Centena amiga',
      datos: [`${start} + ${gap} = ${rounded}`, `${add} − ${gap} = ${add - gap}`],
      incognita: 'Suma total exacta',
      estrategia: `Transferir ${gap} para llegar a ${rounded}`,
    },
  };
}

// 35. Exploradores — Cuerpos 3D, Caras, Aristas, Vértices y Desarrollos (M07)
function generateCuerposEspaciales(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const poly = pick(
      [
        { name: 'cubo', faces: 6, verts: 8, edges: 12, ask: 'caras' as const },
        { name: 'prisma triangular', faces: 5, verts: 6, edges: 9, ask: 'caras' as const },
        { name: 'pirámide cuadrangular', faces: 5, verts: 5, edges: 8, ask: 'vértices' as const },
        { name: 'prisma hexagonal', faces: 8, verts: 12, edges: 18, ask: 'caras' as const },
      ],
      rng
    );
    const ans = poly.ask === 'caras' ? poly.faces : poly.verts;
    return {
      id: makeId('cuerpos-espaciales-desarrollos', rng),
      topicId: 'cuerpos-espaciales-desarrollos',
      difficulty,
      prompt: `Imagina desplegar un ${poly.name} sobre la mesa. ¿Cuántas ${poly.ask} tiene en total?`,
      expression: `${poly.name} → ¿${poly.ask}?`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      unit: poly.ask,
      choices: buildNumericChoices(ans, [ans + 1, Math.max(3, ans - 1), ans + 2, poly.edges], rng),
      hints: [
        'En un prisma cuenta las 2 bases paralelas + las paredes laterales. En una pirámide cuenta la base + la cúspide.',
        `Recuerda que en un ${poly.name}: Caras = ${poly.faces}, Vértices = ${poly.verts}, Aristas = ${poly.edges}.`,
      ],
      explanation: `Un ${poly.name} tiene exactamente ${ans} ${poly.ask} (y cumple Euler: ${poly.faces} + ${poly.verts} − ${poly.edges} = 2).`,
      visual: {
        kind: 'solid-3d',
        shape: 'prism',
        dim1Label: poly.name,
        dim2Label: `¿${poly.ask}?`,
        dim3Label: 'C + V − A = 2',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const poly = pick(
      [
        { name: 'prisma pentagonal', c: 7, v: 10, a: 15 },
        { name: 'prisma octagonal', c: 10, v: 16, a: 24 },
        { name: 'pirámide pentagonal', c: 6, v: 6, a: 10 },
        { name: 'octaedro regular', c: 8, v: 6, a: 12 },
        { name: 'dodecaedro regular', c: 12, v: 20, a: 30 },
      ],
      rng
    );
    return {
      id: makeId('cuerpos-espaciales-desarrollos', rng),
      topicId: 'cuerpos-espaciales-desarrollos',
      difficulty,
      prompt: `Un ${poly.name} tiene ${poly.c} caras y ${poly.v} vértices. Usando la fórmula de Euler (C + V − A = 2), ¿cuántas aristas (A) tiene?`,
      expression: `${poly.c} + ${poly.v} − A = 2`,
      answerType: 'number',
      expectedValue: poly.a,
      expectedDisplay: `${poly.a}`,
      unit: 'aristas',
      choices: buildNumericChoices(poly.a, [poly.a + 2, poly.a - 2, poly.c + poly.v, poly.a + 4], rng),
      hints: [
        `Suma primero Caras + Vértices: ${poly.c} + ${poly.v} = ${poly.c + poly.v}.`,
        `Para que al restar A quede 2, calcula A = ${poly.c + poly.v} − 2.`,
      ],
      explanation: `Según Euler: A = C + V − 2 = ${poly.c} + ${poly.v} − 2 = ${poly.a} aristas.`,
      visual: {
        kind: 'solid-3d',
        shape: 'prism',
        dim1Label: `C = ${poly.c}`,
        dim2Label: `V = ${poly.v}`,
        dim3Label: 'A = ?',
      },
    };
  }

  // desafio: Surface area of unfolded rectangular prism net
  const l = randInt(3, 6, rng);
  const w = randInt(2, 5, rng);
  const h = randInt(2, 4, rng);
  const area = 2 * (l * w + l * h + w * h);
  return {
    id: makeId('cuerpos-espaciales-desarrollos', rng),
    topicId: 'cuerpos-espaciales-desarrollos',
    difficulty,
    prompt: `Desplegamos una caja rectangular de ${l} cm × ${w} cm × ${h} cm en su desarrollo plano. ¿Cuántos cm² de cartón ocupa su superficie total?`,
    expression: `S = 2·(${l}×${w} + ${l}×${h} + ${w}×${h})`,
    answerType: 'number',
    expectedValue: area,
    expectedDisplay: `${area}`,
    unit: 'cm²',
    choices: buildNumericChoices(area, [l * w * h, area / 2, area + 6, Math.max(10, area - 6)], rng),
    hints: [
      `La caja tiene 3 parejas de caras opuestas iguales: ${l}×${w}, ${l}×${h} y ${w}×${h}.`,
      `Suma una cara de cada pareja (${l * w} + ${l * h} + ${w * h} = ${l * w + l * h + w * h}) y multiplica por 2.`,
    ],
    explanation: `Área de 3 caras distintas = ${l * w} + ${l * h} + ${w * h} = ${l * w + l * h + w * h}. Como cada una aparece dos veces: 2 × ${l * w + l * h + w * h} = ${area} cm².`,
    visual: {
      kind: 'solid-3d',
      shape: 'prism',
      dim1Label: `L = ${l} cm`,
      dim2Label: `A = ${w} cm`,
      dim3Label: `H = ${h} cm`,
    },
  };
}

// 36. Exploradores — Matemáticas Recreativas: Cuadrados Mágicos, Fibonacci y Códigos (M17)
function generateMatematicasRecreativas(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const fibs = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
    const idx = randInt(4, 8, rng);
    const seq = fibs.slice(idx - 4, idx);
    const ans = fibs[idx];
    return {
      id: makeId('matematicas-recreativas', rng),
      topicId: 'matematicas-recreativas',
      difficulty,
      prompt: `En las espirales de un girasol aparece la famosa sucesión de Fibonacci: ${seq.join(', ')}, ?. ¿Qué número sigue?`,
      expression: `${seq[seq.length - 2]} + ${seq[seq.length - 1]} = ?`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      choices: buildNumericChoices(ans, [ans + 2, Math.max(2, ans - 2), seq[seq.length - 1] * 2, ans + seq[seq.length - 2]], rng),
      hints: [
        'En Fibonacci cada término nace sumando exactamente los DOS números que van justo delante.',
        `Suma ${seq[seq.length - 2]} + ${seq[seq.length - 1]}.`,
      ],
      explanation: `Regla de Fibonacci: ${seq[seq.length - 2]} + ${seq[seq.length - 1]} = ${ans}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Sucesión de Fibonacci · Naturaleza',
        datos: [`Secuencia: ${seq.join(', ')}`, 'Regla: Fₙ = Fₙ₋₁ + Fₙ₋₂'],
        incognita: 'Siguiente término',
        estrategia: 'Sumar los dos últimos números',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const scale = pick([1, 2, 3], rng);
    const magicSum = 15 * scale;
    const row = pick(
      [
        [8 * scale, 1 * scale, 6 * scale],
        [3 * scale, 5 * scale, 7 * scale],
        [4 * scale, 9 * scale, 2 * scale],
      ],
      rng
    );
    const ans = row[1];
    return {
      id: makeId('matematicas-recreativas', rng),
      topicId: 'matematicas-recreativas',
      difficulty,
      prompt: `En un cuadrado mágico 3×3 todas las filas, columnas y diagonales suman exactamente ${magicSum}. Una fila tiene [${row[0]}, ?, ${row[2]}]. ¿Qué número falta en el centro?`,
      expression: `${row[0]} + ? + ${row[2]} = ${magicSum}`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      choices: buildNumericChoices(ans, [ans + 2, Math.max(1, ans - 1), row[0] + row[2], magicSum - row[0]], rng),
      hints: [
        `Suma los dos números que ya conoces en esa fila: ${row[0]} + ${row[2]} = ${row[0] + row[2]}.`,
        `Resta esa suma a la constante mágica: ${magicSum} − ${row[0] + row[2]}.`,
      ],
      explanation: `Como la fila debe sumar ${magicSum}, el número secreto es ${magicSum} − (${row[0]} + ${row[2]}) = ${ans}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Cuadrado Mágico 3×3',
        datos: [`Constante mágica = ${magicSum}`, `Fila incompleta: [ ${row[0]} | ? | ${row[2]} ]`],
        incognita: 'Casilla faltante',
        estrategia: `Restar (${row[0]} + ${row[2]}) a ${magicSum}`,
      },
    };
  }

  // desafio: Elementary Caesar shift cipher with numbers (A=1..Z=26) or handshake puzzle
  if (rng() < 0.5) {
    const n = randInt(5, 9, rng);
    const handshakes = (n * (n - 1)) / 2;
    return {
      id: makeId('matematicas-recreativas', rng),
      topicId: 'matematicas-recreativas',
      difficulty,
      prompt: `En un torneo de ajedrez hay ${n} jugadores y todos juegan exactamente una partida contra cada uno de los demás. ¿Cuántas partidas se juegan en total?`,
      expression: `${n} × (${n} − 1) ÷ 2 = ?`,
      answerType: 'number',
      expectedValue: handshakes,
      expectedDisplay: `${handshakes}`,
      unit: 'partidas',
      choices: buildNumericChoices(handshakes, [n * (n - 1), n * 2, handshakes + n, Math.max(3, handshakes - 3)], rng),
      hints: [
        `Cada uno de los ${n} jugadores se enfrenta a ${n - 1} rivales (${n} × ${n - 1} = ${n * (n - 1)}).`,
        'Como cada partida involucra a 2 jugadores, divide entre 2 para no contar cada partida doble.',
      ],
      explanation: `Total de partidas = ${n} × ${n - 1} ÷ 2 = ${handshakes} (es el número triangular de ${n - 1}).`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Enigma de olimpiada · Estrategia',
        datos: [`${n} jugadores`, `Cada uno juega contra ${n - 1} rivales`, 'Cada partida une a 2 personas'],
        incognita: 'Total de partidas distintas',
        estrategia: 'n × (n − 1) ÷ 2',
      },
    };
  }

  const code = randInt(11, 20, rng);
  const shift = randInt(3, 6, rng);
  const encoded = code + shift;
  return {
    id: makeId('matematicas-recreativas', rng),
    topicId: 'matematicas-recreativas',
    difficulty,
    prompt: `Criptografía César: un mensaje numérico se cifró sumando una clave secreta de +${shift} a cada número. Si recibes el número cifrado ${encoded}, ¿cuál era el número original?`,
    expression: `Original + ${shift} = ${encoded}`,
    answerType: 'number',
    expectedValue: code,
    expectedDisplay: `${code}`,
    choices: buildNumericChoices(code, [encoded + shift, code + 1, Math.max(1, code - 1), code - shift], rng),
    hints: [
      'Para descifrar un código César aplicas la operación inversa a la clave.',
      `Si al cifrar se sumó ${shift}, para descifrar resta ${encoded} − ${shift}.`,
    ],
    explanation: `Operación inversa del cifrado César: ${encoded} − ${shift} = ${code}.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Criptografía elemental · Cifrado César',
      datos: [`Número recibido: ${encoded}`, `Clave de cifrado: +${shift}`],
      incognita: 'Número original descifrado',
      estrategia: `Aplicar desplazamiento inverso (−${shift})`,
    },
  };
}

// 37. Constructores — Matemáticas Financieras (M15)
function generateMatematicasFinancieras(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const qty = pick([4, 5, 6, 8], rng);
    const unitCents = pick([50, 60, 75, 80, 120, 150], rng);
    const totalEur = Number(((qty * unitCents) / 100).toFixed(2));
    const unitEur = Number((unitCents / 100).toFixed(2));
    const display = formatCleanNumber(unitEur, 2);
    return {
      id: makeId('matematicas-financieras', rng),
      topicId: 'matematicas-financieras',
      difficulty,
      prompt: `Un paquete de ${qty} cuadernos cuesta ${formatCleanNumber(totalEur, 2)} € en total. ¿Cuál es el precio por unidad (1 cuaderno)?`,
      expression: `${formatCleanNumber(totalEur, 2)} € ÷ ${qty} = ? €`,
      answerType: 'number',
      expectedValue: unitEur,
      expectedDisplay: display,
      unit: '€',
      choices: buildNumericChoices(
        unitEur,
        [Number((unitEur + 0.25).toFixed(2)), Number((unitEur + 0.5).toFixed(2)), Math.max(0.2, Number((unitEur - 0.2).toFixed(2))), totalEur],
        rng
      ),
      hints: [
        'El precio unitario se halla dividiendo el precio total entre el número de unidades.',
        `Divide ${formatCleanNumber(totalEur, 2)} ÷ ${qty}.`,
      ],
      explanation: `Precio unitario = ${formatCleanNumber(totalEur, 2)} ÷ ${qty} = ${display} € por unidad.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Consumo inteligente · Precio unitario',
        datos: [`Precio del pack: ${formatCleanNumber(totalEur, 2)} €`, `Unidades: ${qty}`],
        incognita: 'Precio de 1 unidad',
        estrategia: 'Dividir Total ÷ Cantidad',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const income = pick([40, 50, 60, 80], rng);
    const exp1 = randInt(8, 16, rng);
    const exp2 = randInt(7, 15, rng);
    const saved = income - (exp1 + exp2);
    return {
      id: makeId('matematicas-financieras', rng),
      topicId: 'matematicas-financieras',
      difficulty,
      prompt: `Tu presupuesto mensual es de ${income} €. Destinas ${exp1} € a material deportivo y ${exp2} € a libros. ¿Cuánto dinero consigues ahorrar ese mes?`,
      expression: `Ahorro = ${income} − (${exp1} + ${exp2})`,
      answerType: 'number',
      expectedValue: saved,
      expectedDisplay: `${saved}`,
      unit: '€',
      choices: buildNumericChoices(saved, [exp1 + exp2, income - exp1, saved + 4, Math.max(1, saved - 4)], rng),
      hints: [
        `Suma primero todos los gastos del mes: ${exp1} + ${exp2} = ${exp1 + exp2} €.`,
        `Resta el gasto total a tus ingresos: ${income} − ${exp1 + exp2}.`,
      ],
      explanation: `Gastos totales: ${exp1} + ${exp2} = ${exp1 + exp2} €. Ahorro = ${income} − ${exp1 + exp2} = ${saved} €.`,
      visual: {
        kind: 'ratio-bar',
        partA: saved,
        partB: exp1 + exp2,
        labelA: 'Ahorro',
        labelB: 'Gastos',
        percentage: Math.round((saved / income) * 100),
      },
    };
  }

  // desafio: Simple interest I = C * r * t
  const capital = pick([200, 300, 400, 500, 600], rng);
  const rate = pick([3, 4, 5, 6], rng);
  const years = pick([2, 3, 4], rng);
  const interest = (capital * rate * years) / 100;
  return {
    id: makeId('matematicas-financieras', rng),
    topicId: 'matematicas-financieras',
    difficulty,
    prompt: `Ahorras ${capital} € en una cuenta con un interés simple del ${rate}% anual durante ${years} años. ¿Cuánto dinero de interés (I) generas en total?`,
    expression: `I = ${capital} × (${rate}/100) × ${years}`,
    answerType: 'number',
    expectedValue: interest,
    expectedDisplay: `${interest}`,
    unit: '€',
    choices: buildNumericChoices(interest, [(capital * rate) / 100, interest + capital, interest + 10, Math.max(5, interest - 8)], rng),
    hints: [
      `Calcula primero el interés de 1 año: el ${rate}% de ${capital} € es ${(capital * rate) / 100} €.`,
      `Multiplica el interés de 1 año por ${years} años.`,
    ],
    explanation: `En 1 año genera ${capital} × ${rate}% = ${(capital * rate) / 100} €. En ${years} años: ${(capital * rate) / 100} × ${years} = ${interest} €.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Interés simple · I = C · r · t',
      datos: [`Capital C = ${capital} €`, `Tasa r = ${rate}% anual`, `Tiempo t = ${years} años`],
      incognita: 'Interés ganado I',
      estrategia: 'Calcular el interés de 1 año y multiplicar por t',
    },
  };
}

// 38. Constructores — Lógica y Razonamiento Matemático (M13)
function generateLogicaRazonamiento(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const cases = [
      {
        claim: 'Todos los números impares mayores que 1 son primos',
        counter: 9,
        distractors: [3, 5, 7, 11],
        why: '9 es impar y mayor que 1, pero 9 = 3 × 3 (no es primo), por lo que refuta la frase.',
      },
      {
        claim: 'Todos los números primos son impares',
        counter: 2,
        distractors: [3, 5, 7, 13],
        why: '2 es el único número primo par (solo se divide entre 1 y 2), refutando la afirmación.',
      },
      {
        claim: 'Todo número divisible por 2 también es divisible por 4',
        counter: 6,
        distractors: [4, 8, 12, 16],
        why: '6 es divisible por 2 (6 ÷ 2 = 3), pero 6 ÷ 4 no es exacto: es un contraejemplo.',
      },
    ];
    const item = pick(cases, rng);
    return {
      id: makeId('logica-razonamiento', rng),
      topicId: 'logica-razonamiento',
      difficulty,
      prompt: `Alguien afirma: «${item.claim}». ¿Qué número sirve como CONTRAEJEMPLO para demostrar que esa afirmación es FALSA?`,
      expression: 'Busca 1 caso que rompa la regla',
      answerType: 'number',
      expectedValue: item.counter,
      expectedDisplay: `${item.counter}`,
      choices: buildNumericChoices(item.counter, item.distractors, rng),
      hints: [
        'Un contraejemplo cumple la condición inicial pero falla en la conclusión.',
        'Comprueba cuál de las opciones NO cumple lo que promete la frase.',
      ],
      explanation: item.why,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Lógica · Refutar con contraejemplo',
        datos: [`Afirmación: "${item.claim}"`, 'Regla lógica: 1 fallo basta para refutar "todos"'],
        incognita: 'Número contraejemplo',
        estrategia: 'Probar cada candidato contra la afirmación',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const start = randInt(2, 6, rng);
    const mult = pick([2, 3], rng);
    const add = randInt(1, 3, rng);
    const n1 = start;
    const n2 = n1 * mult + add;
    const n3 = n2 * mult + add;
    const n4 = n3 * mult + add;
    return {
      id: makeId('logica-razonamiento', rng),
      topicId: 'logica-razonamiento',
      difficulty,
      prompt: `Razonamiento inductivo: descubre la regla oculta de esta sucesión (${n1}, ${n2}, ${n3}, ?) y deduce el 4º término:`,
      expression: `${n1} → ${n2} → ${n3} → ?`,
      answerType: 'number',
      expectedValue: n4,
      expectedDisplay: `${n4}`,
      choices: buildNumericChoices(n4, [n3 * mult, n3 + (n3 - n2), n4 + add, Math.max(5, n4 - mult)], rng),
      hints: [
        `Observa cómo pasas de ${n1} a ${n2} y de ${n2} a ${n3}: ¿multiplicas y sumas una cantidad fija?`,
        `La regla es multiplicar por ${mult} y sumar ${add}: aplica ${n3} × ${mult} + ${add}.`,
      ],
      explanation: `Regla detectada: término siguiente = anterior × ${mult} + ${add}. Así: ${n3} × ${mult} + ${add} = ${n4}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Deducción de patrón lógico',
        datos: [`1º = ${n1}`, `2º = ${n2}`, `3º = ${n3}`],
        incognita: '4º término lógico',
        estrategia: `Verificar la regla ×${mult} + ${add}`,
      },
    };
  }

  // desafio: Deductive age/sum constraint puzzle
  const b = randInt(8, 16, rng);
  const a = b + 4;
  const c = b - 3;
  const sum = a + b + c;
  return {
    id: makeId('logica-razonamiento', rng),
    topicId: 'logica-razonamiento',
    difficulty,
    prompt: `Acertijo deductivo: tres números cumplen que A es 4 unidades mayor que B, C es 3 unidades menor que B, y la suma A + B + C vale ${sum}. ¿Cuánto vale B?`,
    expression: `(B + 4) + B + (B − 3) = ${sum}`,
    answerType: 'number',
    expectedValue: b,
    expectedDisplay: `${b}`,
    choices: buildNumericChoices(b, [a, c, b + 2, Math.max(2, b - 2)], rng),
    hints: [
      'Expresa A y C usando B: (B + 4) + B + (B − 3) = 3B + 1.',
      `Resuelve 3B + 1 = ${sum}: resta 1 y divide entre 3.`,
    ],
    explanation: `Al sumar: 3B + 1 = ${sum} ⇒ 3B = ${sum - 1} ⇒ B = ${b} (comprobación: ${a} + ${b} + ${c} = ${sum}).`,
    visual: {
      kind: 'balance-scale',
      a: 3,
      b: 1,
      c: sum,
    },
  };
}

// 39. Constructores — Pensamiento Computacional: Algoritmos, Bucles y Depuración (M16)
function generatePensamientoComputacional(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const x0 = randInt(3, 10, rng);
    const mult = randInt(2, 4, rng);
    const add = randInt(2, 9, rng);
    const res = x0 * mult + add;
    return {
      id: makeId('pensamiento-computacional', rng),
      topicId: 'pensamiento-computacional',
      difficulty,
      prompt: `Traza esta secuencia de instrucciones de un robot: 1) x = ${x0}   2) x = x × ${mult}   3) x = x + ${add}. ¿Qué valor muestra al final?`,
      expression: `x₀=${x0} → ×${mult} → +${add}`,
      answerType: 'number',
      expectedValue: res,
      expectedDisplay: `${res}`,
      choices: buildNumericChoices(res, [(x0 + add) * mult, res + mult, Math.max(2, res - add), x0 + mult + add], rng),
      hints: [
        'Ejecuta cada línea en orden estricto actualizando el valor guardado en la variable x.',
        `Tras el paso 2, x vale ${x0 * mult}. Ahora ejecutas el paso 3 sumando ${add}.`,
      ],
      explanation: `Paso 1: x = ${x0}. Paso 2: x = ${x0} × ${mult} = ${x0 * mult}. Paso 3: x = ${x0 * mult} + ${add} = ${res}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Algoritmo secuencial · M16',
        datos: [`Línea 1: x = ${x0}`, `Línea 2: x = x × ${mult}`, `Línea 3: x = x + ${add}`],
        incognita: 'Valor final de la variable x',
        estrategia: 'Ejecutar línea a línea en orden',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const x0 = randInt(4, 15, rng);
    const threshold = 10;
    const isGreater = x0 >= threshold;
    const res = isGreater ? x0 * 2 - 4 : x0 + 12;
    return {
      id: makeId('pensamiento-computacional', rng),
      topicId: 'pensamiento-computacional',
      difficulty,
      prompt: `Evalúa este algoritmo con condición SI/SINO para la entrada x = ${x0}: «SI x ≥ 10 ENTONCES salida = 2x − 4; SINO salida = x + 12». ¿Cuál es la salida?`,
      expression: `Entrada x = ${x0}  |  ¿x ≥ 10?`,
      answerType: 'number',
      expectedValue: res,
      expectedDisplay: `${res}`,
      choices: buildNumericChoices(res, [isGreater ? x0 + 12 : x0 * 2 - 4, res + 4, Math.max(2, res - 2), x0 * 2], rng),
      hints: [
        `Comprueba primero la condición: ¿es ${x0} ≥ 10? Respuesta: ${isGreater ? 'SÍ (verdadero)' : 'NO (falso)'}.`,
        isGreater
          ? `Sigue la rama ENTONCES: calcula 2 × ${x0} − 4.`
          : `Sigue la rama SINO: calcula ${x0} + 12.`,
      ],
      explanation: `Como ${x0} ${isGreater ? '≥ 10 (verdadero)' : '< 10 (falso)'}, ejecutamos ${isGreater ? `2(${x0}) − 4 = ${res}` : `${x0} + 12 = ${res}`}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Diagrama de flujo · Condición SI/SINO',
        datos: [`Entrada: x = ${x0}`, 'SI x ≥ 10 → 2x − 4', 'SINO → x + 12'],
        incognita: 'Salida del algoritmo',
        estrategia: 'Evaluar la condición y elegir una sola rama',
      },
    };
  }

  // desafio: Loop trace (REPETIR k veces)
  const start = randInt(1, 4, rng);
  const loops = pick([3, 4], rng);
  const stepAdd = randInt(2, 5, rng);
  let acc = start;
  const trace: string[] = [`Inicio: total = ${acc}`];
  for (let i = 1; i <= loops; i++) {
    acc = acc * 2 + stepAdd;
    trace.push(`Vuelta ${i}: ${acc}`);
  }
  return {
    id: makeId('pensamiento-computacional', rng),
    topicId: 'pensamiento-computacional',
    difficulty,
    prompt: `Traza este bucle: «total = ${start}. REPETIR ${loops} veces: { total = total × 2 + ${stepAdd} }». ¿Qué valor tiene total al terminar el bucle?`,
    expression: `REPETIR ${loops}×: total = 2·total + ${stepAdd}`,
    answerType: 'number',
    expectedValue: acc,
    expectedDisplay: `${acc}`,
    choices: buildNumericChoices(acc, [start + loops * stepAdd, Math.round(acc / 2), acc + stepAdd, acc * 2], rng),
    hints: [
      `Haz una tabla de seguimiento vuelta a vuelta desde total = ${start}.`,
      `Vuelta 1: ${start}×2 + ${stepAdd} = ${start * 2 + stepAdd}. Sigue aplicando la misma regla hasta la vuelta ${loops}.`,
    ],
    explanation: `Seguimiento del bucle: ${trace.join(' → ')}.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Bucle iterativo · Tabla de traza',
      datos: [`Inicio: total = ${start}`, `Repeticiones: ${loops} vueltas`, `Regla: total = total × 2 + ${stepAdd}`],
      incognita: `Valor tras ${loops} vueltas`,
      estrategia: 'Actualizar la variable al final de cada iteración',
    },
  };
}

export function generateProblem(
  topicId: TopicId,
  difficulty: Difficulty,
  rng: RngFn = Math.random
): MathProblem {
  switch (topicId) {
    case 'tablas-multiplicar':
      return generateTablasMultiplicar(difficulty, rng);
    case 'calculo-mental-estrategias':
      return generateCalculoMentalEstrategias(difficulty, rng);
    case 'aritmetica-visual':
      return generateAritmetica(difficulty, rng);
    case 'numeros-romanos-posicional':
      return generateNumerosRomanosPosicional(difficulty, rng);
    case 'fracciones-porciones':
      return generateFracciones(difficulty, rng);
    case 'decimales-dinero':
      return generateDecimales(difficulty, rng);
    case 'medidas-unidades':
      return generateMedidasUnidades(difficulty, rng);
    case 'reloj-tiempo':
      return generateRelojTiempo(difficulty, rng);
    case 'multiplos-divisores':
      return generateMultiplosDivisores(difficulty, rng);
    case 'geometria-poligonos':
      return generateGeometria(difficulty, rng);
    case 'angulos-simetria':
      return generateAngulosSimetria(difficulty, rng);
    case 'cuerpos-espaciales-desarrollos':
      return generateCuerposEspaciales(difficulty, rng);
    case 'coordenadas-mapas-primaria':
      return generateCoordenadasMapas(difficulty, rng);
    case 'graficos-datos-primaria':
      return generateGraficosDatos(difficulty, rng);
    case 'matematicas-recreativas':
      return generateMatematicasRecreativas(difficulty, rng);
    case 'problemas-cotidianos':
      return generateProblemasCotidianos(difficulty, rng);
    case 'enteros-recta':
      return generateEnteros(difficulty, rng);
    case 'jerarquia-operaciones':
      return generateJerarquiaOperaciones(difficulty, rng);
    case 'fracciones-operaciones':
      return generateFraccionesOperaciones(difficulty, rng);
    case 'mcd-mcm-primos':
      return generateMcdMcm(difficulty, rng);
    case 'potencias-raices':
      return generatePotenciasRaices(difficulty, rng);
    case 'razones-porcentajes':
      return generateRazones(difficulty, rng);
    case 'matematicas-financieras':
      return generateMatematicasFinancieras(difficulty, rng);
    case 'magnitudes-escalas':
      return generateMagnitudesEscalas(difficulty, rng);
    case 'angulos-poligonos-circulo':
      return generateAngulosPoligonosCirculo(difficulty, rng);
    case 'lenguaje-algebraico':
      return generateLenguajeAlgebraico(difficulty, rng);
    case 'ecuaciones-balanza':
      return generateEcuaciones(difficulty, rng);
    case 'estadistica-graficos-eso':
      return generateEstadisticaEso(difficulty, rng);
    case 'azar-combinatoria-constructores':
      return generateAzarCombinatoria(difficulty, rng);
    case 'logica-razonamiento':
      return generateLogicaRazonamiento(difficulty, rng);
    case 'pensamiento-computacional':
      return generatePensamientoComputacional(difficulty, rng);
    case 'problemas-algebra-proporcion':
      return generateProblemasAlgebraProporcion(difficulty, rng);
    case 'polinomios-identidades':
      return generatePolinomios(difficulty, rng);
    case 'sistemas-cuadraticas':
      return generateSistemasCuadraticas(difficulty, rng);
    case 'funciones-cartesiano':
      return generateFunciones(difficulty, rng);
    case 'pitagoras-trigonometria':
      return generatePitagoras(difficulty, rng);
    case 'geometria-3d-tales':
      return generateGeometria3DTales(difficulty, rng);
    case 'probabilidad-estadistica':
      return generateProbabilidad(difficulty, rng);
    case 'problemas-modelizacion':
      return generateProblemasModelizacion(difficulty, rng);
    default: {
      const extended = generateExtendedProblem(topicId, difficulty, rng);
      if (extended) return extended;
      return generateAritmetica(difficulty, rng);
    }
  }
}

export function generateArcadeProblem(
  trackId: AgeTrackId,
  roundIndex: number,
  rng: RngFn = Math.random
): MathProblem {
  const topics = getTopicsForTrack(trackId);
  const chosenTopic = topics[Math.floor(rng() * topics.length)];
  const difficulty: Difficulty =
    roundIndex < 3 ? 'inicial' : roundIndex < 7 ? 'intermedio' : 'desafio';
  return generateProblem(chosenTopic.id, difficulty, rng);
}

export function generateTablesArcadeProblem(
  roundIndex: number,
  rng: RngFn = Math.random
): MathProblem {
  const difficulty: Difficulty =
    roundIndex < 3 ? 'inicial' : roundIndex < 8 ? 'intermedio' : 'desafio';
  return generateTablasMultiplicar(difficulty, rng);
}

export function generateMentalMathStrategyProblem(
  roundIndex: number,
  rng: RngFn = Math.random
): MathProblem {
  const difficulty: Difficulty =
    roundIndex < 3 ? 'inicial' : roundIndex < 7 ? 'intermedio' : 'desafio';
  const mentalTopics: TopicId[] = [
    'calculo-mental-estrategias',
    'estimacion-calculo-aproximado',
    'calculo-mental-porcentajes-decimales',
  ];
  const chosen = mentalTopics[roundIndex % mentalTopics.length];
  return generateProblem(chosen, difficulty, rng);
}
