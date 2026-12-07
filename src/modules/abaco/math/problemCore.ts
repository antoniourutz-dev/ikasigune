import { Difficulty, TopicId } from './curriculum';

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
