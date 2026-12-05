import { Difficulty } from './curriculum';
import { MathProblem, RngFn, buildFractionChoices, buildNumericChoices, formatCleanNumber, formatFraction, makeId, pick, randInt, simplifyFraction } from './problemCore';

export function generateProblemasAlgebraProporcion(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generatePolinomios(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generateSistemasCuadraticas(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generateFunciones(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generatePitagoras(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generateGeometria3DTales(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generateProbabilidad(difficulty: Difficulty, rng: RngFn): MathProblem {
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

export function generateProblemasModelizacion(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateRelojTiempo(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateAngulosSimetria(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateGraficosDatos(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateJerarquiaOperaciones(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateFraccionesOperaciones(difficulty: Difficulty, rng: RngFn): MathProblem {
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
