export interface TableSecretGuide {
  table: number;
  nickname: string;
  rule: string;
  example: string;
  kidTip: string;
}

export const TABLE_SECRETS: Record<number, TableSecretGuide> = {
  1: {
    table: 1,
    nickname: 'El espejo fiel',
    rule: 'Cualquier número multiplicado por 1 se queda exactamente igual.',
    example: '1 × 8 = 8',
    kidTip: '¡Esta tabla ya te la sabes entera en 1 segundo!',
  },
  2: {
    table: 2,
    nickname: 'La tabla de los gemelos',
    rule: 'Multiplicar por 2 es sumar el número consigo mismo (el doble).',
    example: '2 × 7 = 7 + 7 = 14',
    kidTip: 'Todos los resultados son pares: terminan en 0, 2, 4, 6 u 8.',
  },
  3: {
    table: 3,
    nickname: 'El doble más uno',
    rule: 'Haz el doble del número y súmale ese mismo número una vez más.',
    example: '3 × 6 = (2 × 6) + 6 = 12 + 6 = 18',
    kidTip: 'Truco mágico: si sumas las cifras del resultado (ej. 27 → 2+7=9), siempre sale 3, 6 o 9.',
  },
  4: {
    table: 4,
    nickname: 'Doble del doble',
    rule: 'Multiplica por 2 y vuelve a multiplicar por 2.',
    example: '4 × 7 → doble de 7 es 14 → doble de 14 es 28',
    kidTip: 'Piensa en 4 patas de una mesa: dos pares de patas juntas.',
  },
  5: {
    table: 5,
    nickname: 'La mano del reloj',
    rule: 'Multiplica por 10 y parte por la mitad (o cuenta de 5 en 5 como los minutos del reloj).',
    example: '5 × 8 → mitad de 80 = 40',
    kidTip: 'Siempre termina en 0 (si es par) o en 5 (si es impar).',
  },
  6: {
    table: 6,
    nickname: 'El 5 más uno (y el rima-par)',
    rule: 'Calcula primero por 5 y suma una vez el otro número.',
    example: '6 × 7 = (5 × 7) + 7 = 35 + 7 = 42',
    kidTip: 'Con números pares rima el final: 6×2=12, 6×4=24, 6×6=36, 6×8=48.',
  },
  7: {
    table: 7,
    nickname: 'La semana de 7 días',
    rule: 'Divide el 7 en 5 + 2: multiplica por 5, luego por 2, y suma ambos.',
    example: '7 × 8 = (5 × 8) + (2 × 8) = 40 + 16 = 56',
    kidTip: 'Recuerda la escalera secreta 5-6-7-8: ¡56 = 7 × 8!',
  },
  8: {
    table: 8,
    nickname: 'El triple salto doble',
    rule: 'Duplica tres veces seguidas (×2, ×2, ×2) o haz ×10 menos ×2.',
    example: '8 × 6 → 12 → 24 → 48',
    kidTip: 'Fíjate en las últimas cifras: bajan de 2 en 2 (8, 6, 4, 2, 0, 8, 6, 4, 2, 0).',
  },
  9: {
    table: 9,
    nickname: 'La tabla mágica del 9',
    rule: 'Multiplica por 10 y resta el mismo número una vez.',
    example: '9 × 7 = (10 × 7) − 7 = 70 − 7 = 63',
    kidTip: 'Truco ninja: la decena es uno menos (7−1=6) y las dos cifras SIEMPRE suman 9 (6+3=9).',
  },
  10: {
    table: 10,
    nickname: 'El turbo del cero',
    rule: 'Solo tienes que añadir un 0 a la derecha del número.',
    example: '10 × 7 = 70',
    kidTip: 'Sirve de trampolín para calcular fácil las tablas del 5 y del 9.',
  },
};

export function getTableTrickExplanation(a: number, b: number): string {
  const prod = a * b;
  if (a === 9 || b === 9) {
    const other = a === 9 ? b : a;
    return `Truco del 9: 10 × ${other} − ${other} = ${other * 10} − ${other} = ${prod} (y sus cifras suman 9).`;
  }
  if (a === 5 || b === 5) {
    const other = a === 5 ? b : a;
    return `Truco del 5: la mitad de (${other} × 10 = ${other * 10}) es ${prod}.`;
  }
  if (a === 4 || b === 4) {
    const other = a === 4 ? b : a;
    return `Doble del doble: el doble de ${other} es ${other * 2}, y el doble de ${other * 2} es ${prod}.`;
  }
  if ((a === 7 && b === 8) || (a === 8 && b === 7)) {
    return `Truco 5-6-7-8: 56 = 7 × 8. También (5 × 8) + (2 × 8) = 40 + 16 = 56.`;
  }
  if (a > 5) {
    return `Parte el ${a} en 5 + ${a - 5}: (5 × ${b}) + (${a - 5} × ${b}) = ${5 * b} + ${(a - 5) * b} = ${prod}.`;
  }
  return `Suma repetida: ${a} grupos de ${b} = ${Array.from({ length: a }, () => b).join(' + ')} = ${prod}.`;
}

export function toRomanNumeral(num: number): string {
  if (num <= 0 || num > 3999 || !Number.isInteger(num)) return '';
  const pairs: [number, string][] = [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let rem = num;
  let out = '';
  for (const [val, sym] of pairs) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return out;
}

export interface StatsSummary {
  sorted: number[];
  sum: number;
  mean: number;
  median: number;
  modes: number[];
  range: number;
  min: number;
  max: number;
}

export function computeStatsSummary(values: number[]): StatsSummary {
  if (values.length === 0) {
    return { sorted: [], sum: 0, mean: 0, median: 0, modes: [], range: 0, min: 0, max: 0 };
  }
  const sorted = [...values].sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = Number((sum / sorted.length).toFixed(2));
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 1
      ? sorted[mid]
      : Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(2));

  const counts = new Map<number, number>();
  let maxFreq = 0;
  for (const v of sorted) {
    const next = (counts.get(v) ?? 0) + 1;
    counts.set(v, next);
    if (next > maxFreq) maxFreq = next;
  }
  const modes =
    maxFreq <= 1
      ? []
      : Array.from(counts.entries())
          .filter(([, freq]) => freq === maxFreq)
          .map(([v]) => v);

  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  return {
    sorted,
    sum,
    mean,
    median,
    modes,
    range: max - min,
    min,
    max,
  };
}

export function getTreasureRadarHint(
  guessX: number,
  guessY: number,
  targetX: number,
  targetY: number
): { found: boolean; distance: number; message: string } {
  const dx = targetX - guessX;
  const dy = targetY - guessY;
  const distance = Math.abs(dx) + Math.abs(dy);
  if (dx === 0 && dy === 0) {
    return {
      found: true,
      distance: 0,
      message: `¡Tesoro encontrado exactamente en (${targetX}, ${targetY})!`,
    };
  }
  const parts: string[] = [];
  if (dx > 0) parts.push(`${dx} ${dx === 1 ? 'paso' : 'pasos'} a la derecha (Este)`);
  if (dx < 0) parts.push(`${Math.abs(dx)} ${Math.abs(dx) === 1 ? 'paso' : 'pasos'} a la izquierda (Oeste)`);
  if (dy > 0) parts.push(`${dy} ${dy === 1 ? 'paso' : 'pasos'} hacia arriba (Norte)`);
  if (dy < 0) parts.push(`${Math.abs(dy)} ${Math.abs(dy) === 1 ? 'paso' : 'pasos'} hacia abajo (Sur)`);

  const warmth = distance <= 2 ? '¡Muy caliente!' : distance <= 4 ? 'Tibio...' : 'Frío...';
  return {
    found: false,
    distance,
    message: `${warmth} Prueba moviéndote ${parts.join(' y ')}.`,
  };
}
