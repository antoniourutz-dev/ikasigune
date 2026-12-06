import { Difficulty } from './curriculum';
import { MathProblem, RngFn, buildFractionChoices, buildNumericChoices, formatCleanNumber, formatFraction, gcd, lcm, makeId, pick, primeFactors, randInt, simplifyFraction } from './problemCore';

export function generateAritmetica(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generateFracciones(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generateDecimales(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generateMedidasUnidades(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generateMultiplosDivisores(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generateGeometria(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generateProblemasCotidianos(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generateEnteros(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generateMcdMcm(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generatePotenciasRaices(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generateRazones(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generateMagnitudesEscalas(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generateEcuaciones(difficulty: Difficulty, rng: RngFn): MathProblem {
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
