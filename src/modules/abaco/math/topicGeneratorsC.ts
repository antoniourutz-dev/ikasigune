import { Difficulty } from './curriculum';
import { getTableTrickExplanation, toRomanNumeral } from './labHelpers';
import { MathProblem, RngFn, buildFractionChoices, buildNumericChoices, formatCleanNumber, formatFraction, makeId, pick, randInt, simplifyFraction } from './problemCore';

// 27. Constructores — Ángulos en Polígonos y el Círculo (π)
export function generateAngulosPoligonosCirculo(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateTablasMultiplicar(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateNumerosRomanosPosicional(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateCoordenadasMapas(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateLenguajeAlgebraico(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateEstadisticaEso(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateAzarCombinatoria(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateCalculoMentalEstrategias(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateCuerposEspaciales(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateMatematicasRecreativas(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateMatematicasFinancieras(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateLogicaRazonamiento(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generatePensamientoComputacional(difficulty: Difficulty, rng: RngFn): MathProblem {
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
