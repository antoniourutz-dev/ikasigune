import { Difficulty } from './curriculum';
import { MathProblem, RngFn, buildNumericChoices, formatCleanNumber, makeId, pick, randInt } from './problemCore';

// 13. M03 Estrategas: Cálculo Mental con Porcentajes, Fracciones y Decimales
export function generateCalculoMentalPorcentajesDecimales(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const base = pick([40, 60, 80, 120, 160], rng);
    const ans = Math.round(base * 0.15);
    return {
      id: makeId('calculo-mental-porcentajes-decimales', rng),
      topicId: 'calculo-mental-porcentajes-decimales',
      difficulty,
      prompt: `Calcula mentalmente el 15% de ${base} descomponiéndolo como 10% + 5% (la mitad del 10%):`,
      expression: `15% de ${base} = 10% + 5%`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      strategyNote: `10% de ${base} es ${base / 10}; su mitad (5%) es ${base / 20}. Súmalos.`,
      choices: buildNumericChoices(ans, [base / 10, ans + 5, Math.round(base * 0.2)], rng),
      hints: [
        `El 10% de ${base} es ${base / 10}.`,
        `El 5% es la mitad de ${base / 10}, es decir ${base / 20}. Suma ${base / 10} + ${base / 20}.`,
      ],
      explanation: `10% de ${base} = ${base / 10}; 5% = ${base / 20}. En total: ${base / 10} + ${base / 20} = ${ans}.`,
      visual: {
        kind: 'ratio-bar',
        partA: ans,
        partB: base - ans,
        labelA: '15%',
        labelB: '85%',
        percentage: 15,
      },
    };
  }

  if (difficulty === 'intermedio') {
    const n = pick([12, 16, 24, 32, 36], rng);
    const ans = n / 4; // 25% of n === n% of 25!
    return {
      id: makeId('calculo-mental-porcentajes-decimales', rng),
      topicId: 'calculo-mental-porcentajes-decimales',
      difficulty,
      prompt: `Usa la simetría porcentual (a% de b = b% de a): ¿cuánto es el ${n}% de 25?`,
      expression: `${n}% de 25 = 25% de ${n}`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      strategyNote: `Gira el porcentaje: ${n}% de 25 equivale a 25% de ${n} (dividir ${n} entre 4).`,
      choices: buildNumericChoices(ans, [n / 2, ans + 2, Math.max(1, ans - 2)], rng),
      hints: [
        `Dale la vuelta: calcular ${n}% de 25 es idéntico a calcular el 25% de ${n}.`,
        `El 25% es la cuarta parte: divide ${n} ÷ 4.`,
      ],
      explanation: `Como (a/100)·b = (b/100)·a, el ${n}% de 25 es igual al 25% de ${n} = ${n} ÷ 4 = ${ans}.`,
      visual: {
        kind: 'ratio-bar',
        partA: ans,
        partB: n - ans,
        labelA: '25% (1/4)',
        labelB: '75%',
        percentage: 25,
      },
    };
  }

  // desafio: Divide by 0.25 (== ×4) or divide by 0.5 (== ×2)
  const n = randInt(14, 35, rng);
  const ans = n * 4;
  return {
    id: makeId('calculo-mental-porcentajes-decimales', rng),
    topicId: 'calculo-mental-porcentajes-decimales',
    difficulty,
    prompt: `Calcula mentalmente ${n} ÷ 0,25 convirtiendo 0,25 en la fracción 1/4:`,
    expression: `${n} ÷ 0,25 = ${n} × 4`,
    answerType: 'number',
    expectedValue: ans,
    expectedDisplay: `${ans}`,
    strategyNote: `Dividir entre 0,25 (un cuarto) equivale a multiplicar por 4 (doble del doble).`,
    choices: buildNumericChoices(ans, [n * 2, Math.round(n / 4), ans + 4], rng),
    hints: [
      `0,25 = 1/4. ¿Cuántos cuartos caben en 1 unidad? 4 cuartos.`,
      `Por tanto ${n} ÷ 0,25 = ${n} × 4 (duplica ${n} dos veces).`,
    ],
    explanation: `Dividir por 1/4 es multiplicar por 4: ${n} → doble ${n * 2} → doble ${ans}.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'División mental con decimales · M03',
      datos: [`0,25 = 1/4`, `Dividir entre 1/4 = Multiplicar por 4`],
      incognita: `${n} ÷ 0,25`,
      estrategia: 'Doble del doble (×2 y ×2)',
    },
  };
}

// 14. M05 Estrategas: Proporcionalidad Inversa, Escalas y No Proporcionales
export function generateEscalasMapasNoProporcional(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const workers1 = pick([3, 4, 6], rng);
    const days1 = pick([8, 10, 12], rng);
    const totalWork = workers1 * days1;
    const workers2 = workers1 === 3 ? 6 : workers1 === 4 ? 8 : 12;
    const days2 = totalWork / workers2;
    return {
      id: makeId('escalas-mapas-no-proporcional', rng),
      topicId: 'escalas-mapas-no-proporcional',
      difficulty,
      prompt: `Proporcionalidad inversa: ${workers1} pintores terminan un mural en ${days1} días. Al mismo ritmo, ¿cuántos días tardarán ${workers2} pintores?`,
      expression: `${workers1} × ${days1} = ${workers2} × d`,
      answerType: 'number',
      expectedValue: days2,
      expectedDisplay: `${days2}`,
      unit: 'días',
      choices: buildNumericChoices(days2, [days1 * 2, days2 + 2, days1 - 2], rng),
      hints: [
        `Más pintores tardan MENOS días: el producto (pintores × días) se mantiene constante.`,
        `Calcula ${workers1} × ${days1} = ${totalWork} y divide entre ${workers2}.`,
      ],
      explanation: `Al duplicar los pintores (${workers1} → ${workers2}), el tiempo se reduce a la mitad: ${totalWork} ÷ ${workers2} = ${days2} días.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Proporcionalidad inversa · x·y = k',
        datos: [`${workers1} pintores → ${days1} días`, `Trabajo constante k = ${totalWork}`],
        incognita: `Días con ${workers2} pintores`,
        estrategia: 'Dividir la constante k entre el nuevo número de pintores',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const scaleKmPerCm = pick([2, 5, 10], rng);
    const scaleDen = scaleKmPerCm * 100000;
    const mapCm = randInt(3, 9, rng);
    const realKm = mapCm * scaleKmPerCm;
    return {
      id: makeId('escalas-mapas-no-proporcional', rng),
      topicId: 'escalas-mapas-no-proporcional',
      difficulty,
      prompt: `Un mapa tiene escala 1:${scaleDen.toLocaleString('es-ES')} (cada 1 cm equivale a ${scaleKmPerCm} km reales). Si dos ciudades están a ${mapCm} cm en el mapa, ¿a cuántos kilómetros reales están?`,
      expression: `${mapCm} cm × ${scaleKmPerCm} km/cm`,
      answerType: 'number',
      expectedValue: realKm,
      expectedDisplay: `${realKm}`,
      unit: 'km',
      choices: buildNumericChoices(realKm, [mapCm + scaleKmPerCm, realKm * 10, realKm + scaleKmPerCm], rng),
      hints: [
        `100 000 cm equivalen a 1 km, por eso cada cm del mapa son ${scaleKmPerCm} km reales.`,
        `Multiplica ${mapCm} × ${scaleKmPerCm}.`,
      ],
      explanation: `Distancia real = ${mapCm} × ${scaleKmPerCm} = ${realKm} km.`,
      visual: {
        kind: 'ratio-bar',
        partA: mapCm,
        partB: realKm,
        labelA: 'Mapa (cm)',
        labelB: 'Realidad (km)',
      },
    };
  }

  // desafio: Non-proportional tariff trap!
  const fixed = pick([5, 8, 10], rng);
  const perKm = pick([2, 3], rng);
  const d1 = 4;
  const cost1 = fixed + perKm * d1;
  const d2 = 8; // double distance, NOT double price!
  const cost2 = fixed + perKm * d2;
  return {
    id: makeId('escalas-mapas-no-proporcional', rng),
    topicId: 'escalas-mapas-no-proporcional',
    difficulty,
    prompt: `¡Cuidado, relación NO proporcional! Un taxi cobra ${fixed} € de bajada de bandera + ${perKm} €/km. Un viaje de ${d1} km cuesta ${cost1} €. ¿Cuánto cuesta un viaje del doble de distancia (${d2} km)?`,
    expression: `${fixed} + ${perKm} × ${d2}  (≠ 2 × ${cost1})`,
    answerType: 'number',
    expectedValue: cost2,
    expectedDisplay: `${cost2}`,
    unit: '€',
    choices: buildNumericChoices(cost2, [cost1 * 2, perKm * d2, cost2 + fixed], rng),
    hints: [
      `La bajada de bandera (${fixed} €) solo se paga UNA vez, no se duplica.`,
      `Calcula ${fixed} + (${perKm} × ${d2}).`,
    ],
    explanation: `Al haber cuota fija no es proporcional directa: ${fixed} + ${perKm}×${d2} = ${cost2} € (y no el doble, ${cost1 * 2} €).`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Situación NO proporcional (tarifa afín)',
      datos: [`Cuota fija: ${fixed} €`, `Variable: ${perKm} €/km`, `Distancia: ${d2} km`],
      incognita: 'Coste real del trayecto',
      estrategia: 'No multiplicar el precio por 2; usar la fórmula fija + variable',
    },
  };
}

// 15. M11 Estrategas: Gráficos Engañosos, Variabilidad y Comparación Crítica
export function generateGraficosEnganososVariabilidad(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const base = pick([10, 12, 14], rng);
    const outlier = base + 30;
    const data = [base - 2, base, base, base + 2, outlier];
    const median = base;
    const mean = Math.round(data.reduce((a, b) => a + b, 0) / data.length);
    return {
      id: makeId('graficos-enganosos-variabilidad', rng),
      topicId: 'graficos-enganosos-variabilidad',
      difficulty,
      prompt: `En un equipo de 5 personas los sueldos (en cientos de €) son [${data.join(', ')}]. Un dato extremo (${outlier}) dispara la media hasta ${mean}. ¿Cuál es la MEDIANA, que representa mejor al grupo?`,
      expression: `Ordenados: [${data.join(', ')}]`,
      answerType: 'number',
      expectedValue: median,
      expectedDisplay: `${median}`,
      choices: buildNumericChoices(median, [mean, outlier, base + 2], rng),
      hints: [
        `Los 5 datos ya están ordenados de menor a mayor.`,
        `La mediana es el valor central exacto (el 3º de 5).`,
      ],
      explanation: `La mediana es ${median} y no se ve distorsionada por el valor atípico ${outlier}, a diferencia de la media (${mean}).`,
      visual: {
        kind: 'bar-chart',
        title: 'Efecto de un valor atípico',
        bars: data.map((v, i) => ({ label: `P${i + 1}`, value: v })),
      },
    };
  }

  if (difficulty === 'intermedio') {
    // Truncated axis distortion ratio
    const yStart = 80;
    const valA = 85;
    const valB = 95;
    const visualRatio = (valB - yStart) / (valA - yStart); // 15 / 5 = 3x visual height!
    return {
      id: makeId('graficos-enganosos-variabilidad', rng),
      topicId: 'graficos-enganosos-variabilidad',
      difficulty,
      prompt: `Un gráfico engañoso recorta el eje vertical empezando en ${yStart} en vez de 0. La barra A marca ${valA} y la barra B marca ${valB}. Aunque B solo supera a A en un ~12%, ¿cuántas veces más alta PARECE visualmente la barra B que la A?`,
      expression: `Altura visual = (${valB} − ${yStart}) ÷ (${valA} − ${yStart})`,
      answerType: 'number',
      expectedValue: visualRatio,
      expectedDisplay: `${visualRatio}`,
      unit: 'veces',
      choices: buildNumericChoices(visualRatio, [2, 4, 10], rng),
      hints: [
        `Mide la altura visible sobre la base ${yStart}: barra A mide ${valA - yStart} y barra B mide ${valB - yStart}.`,
        `Divide ${valB - yStart} ÷ ${valA - yStart}.`,
      ],
      explanation: `Al empezar el eje en ${yStart}, la barra A mide ${valA - yStart} unidades visuales y B mide ${valB - yStart}, pareciendo ${visualRatio} veces mayor.`,
      visual: {
        kind: 'bar-chart',
        title: `Gráfico con eje real (${valA} vs ${valB})`,
        bars: [
          { label: 'A', value: valA },
          { label: 'B', value: valB },
        ],
      },
    };
  }

  // desafio: Mean Absolute Deviation (Desviación media)
  const mean = pick([10, 12, 15], rng);
  const d1 = pick([2, 3, 4], rng);
  const d2 = pick([0, 2], rng);
  const data = [mean - d1, mean - d2, mean + d2, mean + d1];
  const mad = (d1 + d2 + d2 + d1) / 4;
  return {
    id: makeId('graficos-enganosos-variabilidad', rng),
    topicId: 'graficos-enganosos-variabilidad',
    difficulty,
    prompt: `Los datos [${data.join(', ')}] tienen media igual a ${mean}. Calcula su desviación media (promedio de las distancias absolutas |x − ${mean}|):`,
    expression: `DM = (|${data[0]}−${mean}| + |${data[1]}−${mean}| + |${data[2]}−${mean}| + |${data[3]}−${mean}|) ÷ 4`,
    answerType: 'number',
    expectedValue: mad,
    expectedDisplay: formatCleanNumber(mad, 1),
    choices: buildNumericChoices(mad, [d1 * 2, mad + 1, mean], rng, false, 1),
    hints: [
      `Calcula las distancias positivas a ${mean}: ${d1}, ${d2}, ${d2} y ${d1}.`,
      `Súmalas (${2 * (d1 + d2)}) y divide entre 4 datos.`,
    ],
    explanation: `Suma de distancias absolutas = ${d1} + ${d2} + ${d2} + ${d1} = ${2 * (d1 + d2)}. Dividiendo entre 4: DM = ${formatCleanNumber(mad, 1)}.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Variabilidad · Desviación media',
      datos: [`Datos: ${data.join(', ')}`, `Media = ${mean}`],
      incognita: 'Desviación media (DM)',
      estrategia: 'Promediar las distancias absolutas a la media',
    },
  };
}

// 16. M13 Estrategas: Demostraciones, Contraejemplos y Razonamiento Deductivo
export function generateDemostracionesContraejemplos(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const k = randInt(4, 9, rng);
    const n1 = k;
    const n2 = k + 1;
    const n3 = k + 2;
    const sum = n1 + n2 + n3;
    return {
      id: makeId('demostraciones-contraejemplos', rng),
      topicId: 'demostraciones-contraejemplos',
      difficulty,
      prompt: `Demostración algebraica: la suma de 3 enteros consecutivos es n + (n+1) + (n+2) = 3n + 3 = 3(n+1), así que SIEMPRE es múltiplo de 3. Si el número central es ${n2}, ¿cuánto vale la suma de los tres?`,
      expression: `3 × ${n2} = ${n1} + ${n2} + ${n3}`,
      answerType: 'number',
      expectedValue: sum,
      expectedDisplay: `${sum}`,
      choices: buildNumericChoices(sum, [3 * n1, 3 * n3, sum + 1], rng),
      hints: [
        `Como (n−1) + n + (n+1) = 3n, basta multiplicar el número central por 3.`,
        `Calcula 3 × ${n2}.`,
      ],
      explanation: `Al agrupar (${n2}−1) + ${n2} + (${n2}+1) los ±1 se cancelan y queda exactamente 3 × ${n2} = ${sum}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Demostración algebraica · Consecutivos',
        datos: ['(m − 1) + m + (m + 1) = 3m', `Número central m = ${n2}`],
        incognita: 'Suma de los 3 consecutivos',
        estrategia: 'Aplicar la identidad demostrada 3m',
      },
    };
  }

  if (difficulty === 'intermedio') {
    // Counterexample to Euler's prime-like polynomial or n^2 + n + 11 (fails at n = 10 or 11)
    const c = pick([5, 7, 11], rng);
    const failN = c;
    return {
      id: makeId('demostraciones-contraejemplos', rng),
      topicId: 'demostraciones-contraejemplos',
      difficulty,
      prompt: `Un alumno afirma: «La fórmula n² + n + ${c} produce SIEMPRE un número primo para cualquier entero positivo n». ¿Qué valor de n sirve como contraejemplo inmediato porque hace toda la expresión divisible entre ${c}?`,
      expression: `n² + n + ${c} divisible entre ${c}`,
      answerType: 'number',
      expectedValue: failN,
      expectedDisplay: `${failN}`,
      choices: buildNumericChoices(failN, [1, 2, c - 2], rng),
      hints: [
        `Si n = ${c}, cada término (${c}², ${c} y ${c}) tiene factor común ${c}.`,
        `Comprueba cuánto da cuando n = ${c}: ${c}×(${c} + 1 + 1), compuesto.`,
      ],
      explanation: `Con n = ${c} obtenemos ${c}² + ${c} + ${c} = ${c}·(${c + 2}), que es compuesto: un solo contraejemplo refuta la conjetura.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Refutación por contraejemplo',
        datos: [`Fórmula: n² + n + ${c}`, 'Factor común cuando n es múltiplo de la constante'],
        incognita: 'Contraejemplo n',
        estrategia: 'Elegir n igual al término independiente para sacar factor común',
      },
    };
  }

  // desafio: Parity / sum of first k odd numbers = k^2
  const k = randInt(7, 12, rng);
  const ans = k * k;
  return {
    id: makeId('demostraciones-contraejemplos', rng),
    topicId: 'demostraciones-contraejemplos',
    difficulty,
    prompt: `Demostración visual: al encajar escuadras impares (1 + 3 + 5 + ...), la suma de los primeros n números impares siempre forma un cuadrado n². ¿Cuánto suman los primeros ${k} números impares?`,
    expression: `1 + 3 + 5 + ... (${k} términos) = ${k}²`,
    answerType: 'number',
    expectedValue: ans,
    expectedDisplay: `${ans}`,
    choices: buildNumericChoices(ans, [k * (k + 1), 2 * k - 1, ans - k], rng),
    hints: [
      `No hace falta sumarlos uno por uno: 1 = 1², 1+3 = 2², 1+3+5 = 3²...`,
      `Aplica el teorema demostrado: ${k}² = ${k} × ${k}.`,
    ],
    explanation: `Por inducción visual, la suma de los primeros ${k} impares es exactamente ${k}² = ${ans}.`,
    visual: {
      kind: 'power-square',
      a: k,
      b: 2,
      mode: 'power',
      label: `Suma de ${k} impares = ${k}²`,
    },
  };
}

// 17. M14 Estrategas: Estrategias Avanzadas, Casos Extremos e Invariantes
export function generateEstrategiasInvariantesProblemas(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const colors = randInt(3, 6, rng);
    const ans = colors + 1; // Pigeonhole principle!
    return {
      id: makeId('estrategias-invariantes-problemas', rng),
      topicId: 'estrategias-invariantes-problemas',
      difficulty,
      prompt: `Principio del palomar (caso extremo): en un cajón oscuro hay calcetines de ${colors} colores distintos. ¿Cuántos calcetines debes sacar SIN mirar como mínimo para estar 100% seguro de tener al menos una pareja del mismo color?`,
      expression: `Peor caso: ${colors} distintos + 1`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      unit: 'calcetines',
      choices: buildNumericChoices(ans, [colors, colors * 2, colors + 2], rng),
      hints: [
        `Piensa en la peor suerte posible: sacas 1 de cada uno de los ${colors} colores.`,
        `Con el siguiente calcetín (${colors} + 1) obligatoriamente repites algún color.`,
      ],
      explanation: `Por el principio del palomar, con ${colors} colores basta sacar ${colors} + 1 = ${ans} calcetines para garantizar una pareja.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Principio del palomar · Caso extremo',
        datos: [`Colores disponibles: ${colors}`, 'Objetivo: 2 del mismo color con certeza'],
        incognita: 'Mínimo de extracciones',
        estrategia: 'Analizar el peor escenario posible y sumar 1',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const perim = pick([20, 24, 28, 32], rng);
    const side = perim / 4;
    const maxArea = side * side;
    return {
      id: makeId('estrategias-invariantes-problemas', rng),
      topicId: 'estrategias-invariantes-problemas',
      difficulty,
      prompt: `Optimización geométrica: tienes ${perim} m de cuerda para cercar un jardín rectangular. ¿Cuál es el ÁREA MÁXIMA (en m²) que puedes encerrar?`,
      expression: `2(b + h) = ${perim}  →  máx(b · h)`,
      answerType: 'number',
      expectedValue: maxArea,
      expectedDisplay: `${maxArea}`,
      unit: 'm²',
      choices: buildNumericChoices(maxArea, [perim, (side - 1) * (side + 1), maxArea + side], rng),
      hints: [
        `De todos los rectángulos con igual perímetro, el de área máxima siempre es el cuadrado.`,
        `El lado del cuadrado es ${perim} ÷ 4 = ${side} m; calcula ${side} × ${side}.`,
      ],
      explanation: `Al repartir ${perim} m en 4 lados iguales (${side} m), el cuadrado alcanza el área máxima: ${side}² = ${maxArea} m².`,
      visual: {
        kind: 'polygon',
        shape: 'rectangle',
        base: side,
        height: side,
        askFor: 'area',
      },
    };
  }

  // desafio: Knock-out tournament invariant (N teams → N - 1 matches!)
  const teams = pick([16, 24, 32, 48, 64], rng);
  const matches = teams - 1;
  return {
    id: makeId('estrategias-invariantes-problemas', rng),
    topicId: 'estrategias-invariantes-problemas',
    difficulty,
    prompt: `Truco del invariante: un torneo de tenis por eliminación directa tiene ${teams} jugadores (quien pierde queda eliminado). ¿Cuántos partidos en total deben jugarse hasta coronar al único campeón?`,
    expression: `1 partido = 1 eliminado  →  ${teams} − 1`,
    answerType: 'number',
    expectedValue: matches,
    expectedDisplay: `${matches}`,
    unit: 'partidos',
    choices: buildNumericChoices(matches, [teams, teams / 2, matches - 1], rng),
    hints: [
      `No cuentes ronda por ronda: fíjate en que cada partido elimina exactamente a 1 jugador.`,
      `Para que quede 1 campeón hay que eliminar a ${teams} − 1 jugadores.`,
    ],
    explanation: `Invariante: cada partido produce 1 eliminado. Como deben quedar eliminados ${teams} − 1 = ${matches} jugadores, se juegan exactamente ${matches} partidos.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Invariante en torneos · Conteo inteligente',
      datos: [`Jugadores iniciales: ${teams}`, 'Campeones finales: 1', '1 partido elimina a 1 jugador'],
      incognita: 'Partidos totales',
      estrategia: 'Contar eliminados en vez de sumar rondas',
    },
  };
}

// 18. M15 Estrategas: Interés Compuesto, Inflación, Impuestos y Decisiones
export function generateInteresCompuestoDecisiones(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const capital = pick([1000, 2000, 5000], rng);
    const rate = 10;
    const after2 = Math.round(capital * 1.1 * 1.1);
    return {
      id: makeId('interes-compuesto-decisiones', rng),
      topicId: 'interes-compuesto-decisiones',
      difficulty,
      prompt: `Depositas ${capital} € al ${rate}% de interés COMPUESTO anual durante 2 años. ¿Cuál será el saldo final al terminar el segundo año?`,
      expression: `${capital} × 1,10²`,
      answerType: 'number',
      expectedValue: after2,
      expectedDisplay: `${after2}`,
      unit: '€',
      choices: buildNumericChoices(after2, [capital * 1.2, capital * 1.1, after2 + 100], rng),
      hints: [
        `Año 1: suma el 10% → ${capital * 1.1} €.`,
        `Año 2: calcula el 10% sobre el NUEVO saldo (${capital * 1.1} €), que son ${capital * 0.11} € más.`,
      ],
      explanation: `Año 1: ${capital * 1.1} €. Año 2: ${capital * 1.1} × 1,10 = ${after2} € (son ${after2 - capital * 1.2} € más que el interés simple).`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Interés compuesto · 2 años',
        datos: [`Capital inicial: ${capital} €`, `Tasa anual: ${rate}%`, `Factor anual: ×1,10`],
        incognita: 'Saldo final tras 2 años',
        estrategia: 'Multiplicar por 1,10 dos veces seguidas',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const rate = pick([4, 6, 8, 9, 12], rng);
    const years = 72 / rate;
    return {
      id: makeId('interes-compuesto-decisiones', rng),
      topicId: 'interes-compuesto-decisiones',
      difficulty,
      prompt: `Según la Regla del 72 (años para duplicar ≈ 72 ÷ tasa%), ¿en cuántos años aproximados se duplica un ahorro invertido al ${rate}% anual compuesto?`,
      expression: `t ≈ 72 ÷ ${rate}`,
      answerType: 'number',
      expectedValue: years,
      expectedDisplay: `${years}`,
      unit: 'años',
      choices: buildNumericChoices(years, [100 / rate, years + 2, Math.max(2, years - 2)], rng),
      hints: [
        `La regla financiera del 72 estima el tiempo de duplicación dividiendo 72 entre el porcentaje anual.`,
        `Divide 72 ÷ ${rate}.`,
      ],
      explanation: `72 ÷ ${rate} = ${years} años aproximadamente para duplicar el capital.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Regla del 72 · Crecimiento financiero',
        datos: [`Tasa compuesta: ${rate}% anual`, 'Fórmula: t ≈ 72 ÷ r'],
        incognita: 'Años para duplicar capital',
        estrategia: 'Dividir 72 entre la tasa anual',
      },
    };
  }

  // desafio: Financing total cost vs cash price
  const cashPrice = pick([600, 800, 900], rng);
  const months = 12;
  const monthlyFee = Math.round(cashPrice / 10); // e.g., 60 * 12 = 720 → +120 extra
  const totalFinanced = months * monthlyFee;
  const extraCost = totalFinanced - cashPrice;
  return {
    id: makeId('interes-compuesto-decisiones', rng),
    topicId: 'interes-compuesto-decisiones',
    difficulty,
    prompt: `Un portátil cuesta ${cashPrice} € al contado o bien ${months} cuotas mensuales de ${monthlyFee} €. ¿Cuántos euros EXTRA de intereses pagas en total si eliges financiarlo?`,
    expression: `(${months} × ${monthlyFee}) − ${cashPrice}`,
    answerType: 'number',
    expectedValue: extraCost,
    expectedDisplay: `${extraCost}`,
    unit: '€',
    choices: buildNumericChoices(extraCost, [totalFinanced, monthlyFee, extraCost + 40], rng),
    hints: [
      `Calcula primero el total financiado multiplicando ${months} × ${monthlyFee}.`,
      `Resta el precio al contado (${cashPrice} €) al total financiado (${totalFinanced} €).`,
    ],
    explanation: `Financiado cuesta ${months}×${monthlyFee} = ${totalFinanced} €. El sobrecoste real es ${totalFinanced} − ${cashPrice} = ${extraCost} €.`,
    visual: {
      kind: 'ratio-bar',
      partA: cashPrice,
      partB: extraCost,
      labelA: 'Precio contado',
      labelB: 'Intereses extra',
    },
  };
}

// 19. M16 Estrategas: Lógica Booleana y Eficiencia Algorítmica
export function generateLogicaBooleanaAlgoritmos(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const exp = pick([5, 6, 7, 8, 10], rng);
    const n = Math.pow(2, exp);
    return {
      id: makeId('logica-booleana-algoritmos', rng),
      topicId: 'logica-booleana-algoritmos',
      difficulty,
      prompt: `Búsqueda binaria: tienes una lista ordenada de ${n} nombres y en cada pregunta descartas exactamente la mitad. ¿Cuál es el máximo de preguntas (log₂ ${n}) necesarias para encontrar cualquier nombre?`,
      expression: `2^? = ${n}`,
      answerType: 'number',
      expectedValue: exp,
      expectedDisplay: `${exp}`,
      unit: 'preguntas',
      choices: buildNumericChoices(exp, [n / 2, exp + 2, exp - 1], rng),
      hints: [
        `Cuenta cuántas veces puedes dividir ${n} entre 2 hasta llegar a 1.`,
        `Busca qué potencia de 2 da exactamente ${n}.`,
      ],
      explanation: `Como 2^${exp} = ${n}, la búsqueda binaria necesita como máximo ${exp} pasos (frente a ${n} pasos de la búsqueda lineal).`,
      visual: {
        kind: 'power-square',
        a: 2,
        b: exp,
        mode: 'power',
        label: `log₂(${n}) = ${exp} pasos`,
      },
    };
  }

  if (difficulty === 'intermedio') {
    const bits = pick([4, 5, 6, 7], rng);
    const combos = Math.pow(2, bits);
    return {
      id: makeId('logica-booleana-algoritmos', rng),
      topicId: 'logica-booleana-algoritmos',
      difficulty,
      prompt: `Cada bit de memoria tiene 2 estados posibles (0 o 1). ¿Cuántos códigos binarios distintos se pueden formar con ${bits} bits?`,
      expression: `2^${bits} = ?`,
      answerType: 'number',
      expectedValue: combos,
      expectedDisplay: `${combos}`,
      unit: 'códigos',
      choices: buildNumericChoices(combos, [bits * 2, combos / 2, combos * 2], rng),
      hints: [
        `Por cada bit nuevo el total de combinaciones se duplica (×2).`,
        `Calcula 2^${bits}.`,
      ],
      explanation: `Con ${bits} bits existen 2^${bits} = ${combos} combinaciones binarias distintas.`,
      visual: {
        kind: 'power-square',
        a: 2,
        b: bits,
        mode: 'power',
        label: `${bits} bits → 2^${bits}`,
      },
    };
  }

  // desafio: Filter counting with boolean AND/NOT condition
  const limit = pick([20, 24, 30], rng);
  let count = 0;
  for (let i = 1; i <= limit; i++) {
    if (i % 2 === 0 && i % 3 !== 0) count++;
  }
  return {
    id: makeId('logica-booleana-algoritmos', rng),
    topicId: 'logica-booleana-algoritmos',
    difficulty,
    prompt: `Un filtro de código recorre los enteros del 1 al ${limit} y selecciona los que cumplen: (x es PAR) AND (NOT (x es múltiplo de 3)). ¿Cuántos números pasan el filtro?`,
    expression: `1 ≤ x ≤ ${limit}: (x % 2 == 0) && (x % 3 != 0)`,
    answerType: 'number',
    expectedValue: count,
    expectedDisplay: `${count}`,
    choices: buildNumericChoices(count, [limit / 2, limit / 6, count + 2], rng),
    hints: [
      `Del 1 al ${limit} hay ${limit / 2} números pares.`,
      `Ahora resta los que además son múltiplos de 3 (es decir, múltiplos de 6: hay ${limit / 6}).`,
    ],
    explanation: `Hay ${limit / 2} pares y ${limit / 6} múltiplos de 6 entre 1 y ${limit}. Pasan el filtro ${limit / 2} − ${limit / 6} = ${count} números.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Condición booleana AND / NOT',
      datos: [`Rango: 1 a ${limit}`, `Pares: ${limit / 2}`, `Múltiplos de 6 excluidos: ${limit / 6}`],
      incognita: 'Cantidad que cumple la condición',
      estrategia: 'Contar los pares y restar los múltiplos de 6',
    },
  };
}

// 20. M17 Estrategas: Teoría de Grafos, Paradojas y Retos de Olimpiada
export function generateGrafosParadojasOlimpiada(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const n = randInt(5, 9, rng);
    const edges = (n * (n - 1)) / 2;
    return {
      id: makeId('grafos-paradojas-olimpiada', rng),
      topicId: 'grafos-paradojas-olimpiada',
      difficulty,
      prompt: `En una liga todos contra todos (grafo completo K_${n}) participan ${n} equipos y cada pareja se enfrenta una sola vez. ¿Cuántos partidos (aristas) se juegan en total?`,
      expression: `A = ${n} × (${n} − 1) ÷ 2`,
      answerType: 'number',
      expectedValue: edges,
      expectedDisplay: `${edges}`,
      unit: 'partidos',
      choices: buildNumericChoices(edges, [n * (n - 1), n * n, edges + n], rng),
      hints: [
        `Cada uno de los ${n} equipos juega contra otros ${n - 1} rivales.`,
        `Como el partido A vs B es el mismo que B vs A, divide ${n} × ${n - 1} entre 2.`,
      ],
      explanation: `En el grafo completo K_${n} hay ${n}×${n - 1} ÷ 2 = ${edges} aristas (partidos).`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Teoría de grafos · Grafo completo Kₙ',
        datos: [`Vértices (equipos): n = ${n}`, 'Cada par conectado por 1 arista'],
        incognita: 'Total de aristas',
        estrategia: 'Usar n(n−1)/2 para no contar cada partido dos veces',
      },
    };
  }

  if (difficulty === 'intermedio') {
    // Handshaking lemma: sum of degrees = 2 * edges
    const edges = randInt(7, 15, rng);
    const sumDegrees = edges * 2;
    return {
      id: makeId('grafos-paradojas-olimpiada', rng),
      topicId: 'grafos-paradojas-olimpiada',
      difficulty,
      prompt: `Lema del apretón de manos: una red de telecomunicaciones tiene exactamente ${edges} cables (aristas) conectando sus nodos. ¿Cuánto vale la SUMA de los grados (conexiones) de todos sus nodos?`,
      expression: `∑ grados = 2 × Aristas = 2 × ${edges}`,
      answerType: 'number',
      expectedValue: sumDegrees,
      expectedDisplay: `${sumDegrees}`,
      choices: buildNumericChoices(sumDegrees, [edges, edges + 2, edges * 3], rng),
      hints: [
        `Cada cable (arista) tiene exactamente 2 extremos, así que aporta +1 al grado de dos nodos.`,
        `Multiplica el número de aristas (${edges}) por 2.`,
      ],
      explanation: `En todo grafo la suma de grados es siempre el doble de las aristas: 2 × ${edges} = ${sumDegrees}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Lema del apretón de manos (Euler)',
        datos: [`Número de aristas: ${edges}`, 'Cada arista aporta 2 extremos'],
        incognita: 'Suma de todos los grados',
        estrategia: 'Multiplicar el número de aristas por 2',
      },
    };
  }

  // desafio: Euler planar graph formula V - E + F = 2 (find Faces F)
  const v = randInt(6, 10, rng);
  const e = v + randInt(3, 6, rng);
  const faces = 2 - v + e;
  return {
    id: makeId('grafos-paradojas-olimpiada', rng),
    topicId: 'grafos-paradojas-olimpiada',
    difficulty,
    prompt: `Fórmula de Euler para grafos planos conexos (V − A + R = 2): un mapa conectado tiene ${v} vértices y ${e} aristas que no se cruzan. ¿En cuántas regiones R (incluyendo la exterior) divide el plano?`,
    expression: `${v} − ${e} + R = 2`,
    answerType: 'number',
    expectedValue: faces,
    expectedDisplay: `${faces}`,
    unit: 'regiones',
    choices: buildNumericChoices(faces, [e - v, faces + 2, Math.max(2, faces - 1)], rng),
    hints: [
      `Despeja R en la fórmula de Euler: R = 2 + A − V.`,
      `Calcula 2 + ${e} − ${v}.`,
    ],
    explanation: `Por Euler, R = 2 + ${e} − ${v} = ${faces} regiones.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Grafos planos · Fórmula de Euler',
      datos: [`Vértices V = ${v}`, `Aristas A = ${e}`, 'Relación: V − A + R = 2'],
      incognita: 'Regiones del plano (R)',
      estrategia: 'Despejar R = 2 + A − V',
    },
  };
}

// 21. M03 Exploradores: Magia Numérica y Trucos de Detective
export function generateTrucosCalculoMagico(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    // Trick ×11 without carry: a + b <= 9
    const a = randInt(2, 7, rng);
    const b = randInt(1, 9 - a, rng);
    const n = a * 10 + b;
    const ans = n * 11;
    return {
      id: makeId('trucos-calculo-magico', rng),
      topicId: 'trucos-calculo-magico',
      difficulty,
      prompt: `Truco de magia del ×11: para multiplicar ${n} × 11 de cabeza, separa sus cifras (${a} y ${b}) y coloca su suma en el centro. ¿Qué número aparece?`,
      expression: `${n} × 11 = ${a}(${a}+${b})${b}`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      choices: buildNumericChoices(ans, [n * 10 + b, ans + 10, ans - 10], rng),
      hints: [
        `Suma las dos cifras de ${n}: ${a} + ${b} = ${a + b}.`,
        `Coloca ${a + b} entre el ${a} y el ${b} → ${ans}.`,
      ],
      explanation: `${n} × 11 = ${n} × 10 + ${n} = ${n * 10} + ${n} = ${ans}. ¡El atajo coloca ${a}+${b}=${a + b} justo en medio!`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Atajo mágico del ×11',
        datos: [`Número original: ${n}`, `Cifras separadas: ${a} _ ${b}`, `Suma central: ${a} + ${b} = ${a + b}`],
        incognita: 'Resultado exacto de ×11',
        estrategia: 'Separar las dos cifras y meter su suma en el centro',
      },
    };
  }

  if (difficulty === 'intermedio') {
    // Gauss staircase sum 1 + 2 + ... + n (even n so n/2 pairs)
    const n = pick([6, 8, 10, 12, 14], rng);
    const pairs = n / 2;
    const pairSum = n + 1;
    const total = pairs * pairSum;
    return {
      id: makeId('trucos-calculo-magico', rng),
      topicId: 'trucos-calculo-magico',
      difficulty,
      prompt: `El truco del pequeño Gauss: suma todos los números seguidos del 1 al ${n} (1 + 2 + 3 + … + ${n}) emparejando el primero con el último.`,
      expression: `1 + 2 + … + ${n} = ${pairs} parejas × ${pairSum}`,
      answerType: 'number',
      expectedValue: total,
      expectedDisplay: `${total}`,
      choices: buildNumericChoices(total, [total + n, total - pairs, n * n], rng),
      hints: [
        `Cada pareja (1+${n}, 2+${n - 1}...) suma exactamente ${pairSum}.`,
        `Con ${n} números formas ${pairs} parejas: multiplica ${pairs} × ${pairSum}.`,
      ],
      explanation: `Al emparejar extremos salen ${pairs} parejas de suma ${pairSum}: ${pairs} × ${pairSum} = ${total}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Escalera de Gauss',
        datos: [`Serie: 1 + 2 + … + ${n}`, `Cada pareja suma: 1 + ${n} = ${pairSum}`, `Número de parejas: ${n} ÷ 2 = ${pairs}`],
        incognita: 'Suma total de la escalera',
        estrategia: 'Multiplicar parejas × suma de cada pareja',
      },
    };
  }

  // desafio: 3-level additive pyramid (a, b, c at base -> top = a + 2b + c)
  const a = randInt(4, 12, rng);
  const b = randInt(5, 14, rng);
  const c = randInt(4, 12, rng);
  const midL = a + b;
  const midR = b + c;
  const top = midL + midR;
  return {
    id: makeId('trucos-calculo-magico', rng),
    topicId: 'trucos-calculo-magico',
    difficulty,
    prompt: `Pirámide numérica secreta: cada ladrillo vale la suma de los dos que tiene debajo. Si la base tiene [${a}, ${b}, ${c}], ¿qué número corona la cima?`,
    expression: `Base: [${a}, ${b}, ${c}] → Nivel 2 → Cima = ?`,
    answerType: 'number',
    expectedValue: top,
    expectedDisplay: `${top}`,
    choices: buildNumericChoices(top, [a + b + c, top + b, top - a], rng),
    hints: [
      `Calcula primero el nivel intermedio: izquierda = ${a} + ${b} = ${midL}, derecha = ${b} + ${c} = ${midR}.`,
      `Ahora suma los dos bloques intermedios: ${midL} + ${midR}. (Truco: el centro ${b} cuenta doble).`,
    ],
    explanation: `Nivel medio: ${midL} y ${midR}. Cima: ${midL} + ${midR} = ${top} (equivale a ${a} + 2×${b} + ${c}).`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Pirámide aditiva (3 pisos)',
      datos: [`Base: ${a} | ${b} | ${c}`, `Piso 2: (${a}+${b}) y (${b}+${c})`],
      incognita: 'Número en la cima',
      estrategia: 'Sumar parejas adyacentes subiendo nivel a nivel',
    },
  };
}

// 22. M07 Exploradores: Arquitectos de Planos, Áreas y Vallas
export function generateArquitecturaPerimetrosPlanos(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const w = randInt(4, 9, rng);
    const h = randInt(3, 7, rng);
    const perimeter = 2 * (w + h);
    return {
      id: makeId('arquitectura-perimetros-planos', rng),
      topicId: 'arquitectura-perimetros-planos',
      difficulty,
      prompt: `Estás diseñando un huerto rectangular de ${w} m de largo y ${h} m de ancho. ¿Cuántos metros de valla necesitas para rodear todo su perímetro exterior?`,
      expression: `Perímetro = 2 × (${w} + ${h})`,
      answerType: 'number',
      expectedValue: perimeter,
      expectedDisplay: `${perimeter}`,
      unit: 'm',
      choices: buildNumericChoices(perimeter, [w * h, w + h, perimeter + 4], rng),
      hints: [
        `El perímetro suma los 4 bordes del rectángulo: dos lados de ${w} m y dos de ${h} m.`,
        `Calcula ${w} + ${h} = ${w + h} y multiplícalo por 2.`,
      ],
      explanation: `La valla rodea todo el borde: ${w} + ${h} + ${w} + ${h} = ${perimeter} metros (mientras que el área sería ${w * h} m²).`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Plano de huerto rectangular',
        datos: [`Largo: ${w} m`, `Ancho: ${h} m`, '4 lados (2 largos + 2 anchos)'],
        incognita: 'Perímetro exterior (m de valla)',
        estrategia: 'Sumar todos los bordes: 2 × (largo + ancho)',
      },
    };
  }

  if (difficulty === 'intermedio') {
    // Compare two gardens with identical perimeter: square vs elongated rectangle -> difference in area
    const halfP = pick([10, 12, 14], rng);
    const sideSq = halfP / 2;
    const sqArea = sideSq * sideSq;
    const rectH = 2;
    const rectW = halfP - rectH;
    const rectArea = rectW * rectH;
    const diff = sqArea - rectArea;
    return {
      id: makeId('arquitectura-perimetros-planos', rng),
      topicId: 'arquitectura-perimetros-planos',
      difficulty,
      prompt: `Dos patios usan exactamente ${halfP * 2} m de valla: el Patio A es un cuadrado de ${sideSq}×${sideSq} m y el Patio B mide ${rectW}×${rectH} m. ¿Cuántos m² más de área tiene el Patio A que el B?`,
      expression: `Área(${sideSq}×${sideSq}) − Área(${rectW}×${rectH})`,
      answerType: 'number',
      expectedValue: diff,
      expectedDisplay: `${diff}`,
      unit: 'm²',
      choices: buildNumericChoices(diff, [sqArea, rectArea, Math.max(1, diff - 3)], rng),
      hints: [
        `Calcula cada área por separado: Patio A = ${sideSq} × ${sideSq} = ${sqArea} m²; Patio B = ${rectW} × ${rectH} = ${rectArea} m².`,
        `Resta ${sqArea} − ${rectArea} para hallar cuántos m² gana el diseño cuadrado.`,
      ],
      explanation: `Aunque comparten ${halfP * 2} m de valla, el cuadrado tiene ${sqArea} m² y el alargado ${rectArea} m²: una diferencia de ${diff} m².`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Mismo perímetro, distinta área',
        datos: [`Valla fija: ${halfP * 2} m`, `Patio A: ${sideSq}×${sideSq} m`, `Patio B: ${rectW}×${rectH} m`],
        incognita: 'Diferencia de áreas (m²)',
        estrategia: 'Calcular ambas áreas (b × h) y restarlas',
      },
    };
  }

  // desafio: L-shaped room split into two non-overlapping rectangles
  const r1W = randInt(4, 7, rng);
  const r1H = randInt(3, 5, rng);
  const r2W = randInt(3, 6, rng);
  const r2H = randInt(2, 4, rng);
  const totalArea = r1W * r1H + r2W * r2H;
  return {
    id: makeId('arquitectura-perimetros-planos', rng),
    topicId: 'arquitectura-perimetros-planos',
    difficulty,
    prompt: `Una sala de juegos en forma de L se divide exactamente en dos rectángulos pegados: la zona de lectura mide ${r1W}×${r1H} m y la zona de construcción mide ${r2W}×${r2H} m. ¿Cuántos m² de suelo hay que embaldosar en total?`,
    expression: `Área total = (${r1W} × ${r1H}) + (${r2W} × ${r2H})`,
    answerType: 'number',
    expectedValue: totalArea,
    expectedDisplay: `${totalArea}`,
    unit: 'm²',
    choices: buildNumericChoices(totalArea, [r1W * r1H, totalArea + r2W, Math.max(6, totalArea - r1H)], rng),
    hints: [
      `Calcula el área de cada rectángulo por separado: ${r1W} × ${r1H} = ${r1W * r1H} m² y ${r2W} × ${r2H} = ${r2W * r2H} m².`,
      `Suma ambas superficies sin solaparlas: ${r1W * r1H} + ${r2W * r2H}.`,
    ],
    explanation: `Al descomponer la figura en L en dos rectángulos limpios obtenemos ${r1W * r1H} + ${r2W * r2H} = ${totalArea} m².`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Plano compuesto en forma de L',
      datos: [`Zona 1: ${r1W} m × ${r1H} m`, `Zona 2: ${r2W} m × ${r2H} m`],
      incognita: 'Superficie total (m²)',
      estrategia: 'Hallar el área de cada rectángulo y sumarlas',
    },
  };
}

// 23. M08 Constructores: Arte Geométrico: Traslaciones, Giros y Teselaciones
export function generateGeometriaTeselacionesMovimientos(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    // Translation vector T(x, y) -> ask for new X or Y coordinate
    const x = randInt(-4, 5, rng);
    const y = randInt(-3, 5, rng);
    const dx = pick([-4, -3, -2, 3, 4, 5], rng);
    const dy = pick([-3, -2, 2, 3, 4], rng);
    const newX = x + dx;
    const newY = y + dy;
    return {
      id: makeId('geometria-teselaciones-movimientos', rng),
      topicId: 'geometria-teselaciones-movimientos',
      difficulty,
      prompt: `En un videojuego 2D, un personaje está en P(${x}, ${y}) y se traslada según el vector v = (${dx >= 0 ? '+' : ''}${dx}, ${dy >= 0 ? '+' : ''}${dy}). ¿Cuál es la nueva coordenada X tras la traslación?`,
      expression: `x′ = ${x} + (${dx})`,
      answerType: 'number',
      expectedValue: newX,
      expectedDisplay: `${newX}`,
      choices: buildNumericChoices(newX, [x - dx, newY, newX + 2], rng),
      hints: [
        `Para trasladar un punto con un vector (Δx, Δy), suma Δx a la coordenada X original.`,
        `Calcula ${x} + (${dx}) respetando los signos.`,
      ],
      explanation: `La imagen es P′(${x} + (${dx}), ${y} + (${dy})) = (${newX}, ${newY}), así que la nueva coordenada X es ${newX}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Traslación por vector en el plano',
        datos: [`Punto inicial: P(${x}, ${y})`, `Vector desplazamiento: (${dx}, ${dy})`],
        incognita: 'Nueva coordenada X (x′)',
        estrategia: 'Sumar la componente Δx a la coordenada x inicial',
      },
    };
  }

  if (difficulty === 'intermedio') {
    // Regular polygon tessellation vertex angle check: how many fit around 360°
    const poly = pick(
      [
        { name: 'triángulos equiláteros', angle: 60, count: 6 },
        { name: 'cuadrados', angle: 90, count: 4 },
        { name: 'hexágonos regulares', angle: 120, count: 3 },
      ],
      rng
    );
    return {
      id: makeId('geometria-teselaciones-movimientos', rng),
      topicId: 'geometria-teselaciones-movimientos',
      difficulty,
      prompt: `Para diseñar un mosaico tipo Alhambra sin huecos ni solapamientos, los ángulos alrededor de cada vértice deben sumar 360°. Si cada pieza es un ${poly.name.slice(0, -1)} cuyo ángulo interior mide ${poly.angle}°, ¿cuántas piezas encajan en un vértice?`,
      expression: `360° ÷ ${poly.angle}° = ?`,
      answerType: 'number',
      expectedValue: poly.count,
      expectedDisplay: `${poly.count}`,
      unit: 'piezas',
      choices: buildNumericChoices(poly.count, [poly.count + 1, poly.count + 2, Math.max(2, poly.count - 1)], rng),
      hints: [
        `Una vuelta completa alrededor de un punto suma siempre 360°.`,
        `Divide 360° entre ${poly.angle}° para saber cuántas piezas cierran el círculo sin dejar rendijas.`,
      ],
      explanation: `360° ÷ ${poly.angle}° = ${poly.count} piezas exactas alrededor de cada vértice: por eso los ${poly.name} teselan el plano.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Teselación regular en un vértice',
        datos: [`Vuelta completa: 360°`, `Ángulo interior de cada pieza: ${poly.angle}°`],
        incognita: 'Número de piezas por vértice',
        estrategia: 'Dividir 360° entre el ángulo interior del polígono',
      },
    };
  }

  // desafio: 180° rotation + reflection across Y axis
  const x = pick([-5, -4, -3, -2, 2, 3, 4, 5], rng);
  const y = pick([-4, -3, -2, 2, 3, 4], rng);
  // First reflect across Y -> (-x, y), then translate by (+2, -1) -> ask sum x'' + y'' or new y after 180° rotation
  const rotX = -x;
  const rotY = -y;
  const deltaSum = rotX + rotY;
  return {
    id: makeId('geometria-teselaciones-movimientos', rng),
    topicId: 'geometria-teselaciones-movimientos',
    difficulty,
    prompt: `Un dron situado en A(${x}, ${y}) realiza un giro de 180° alrededor del origen (0, 0), llegando a A′(x′, y′). ¿Cuánto vale la suma x′ + y′ de sus nuevas coordenadas?`,
    expression: `Giro 180°: (${x}, ${y}) → (−x, −y) → x′ + y′`,
    answerType: 'number',
    expectedValue: deltaSum,
    expectedDisplay: `${deltaSum}`,
    choices: buildNumericChoices(deltaSum, [x + y, -x + y, x - y], rng),
    hints: [
      `Un giro de 180° respecto al origen cambia el signo de ambas coordenadas: (x, y) → (−x, −y).`,
      `Por tanto A′ = (${rotX}, ${rotY}). Ahora suma ${rotX} + (${rotY}).`,
    ],
    explanation: `Al girar 180° respecto a (0,0), A(${x}, ${y}) pasa a A′(${rotX}, ${rotY}), y su suma es ${rotX} + (${rotY}) = ${deltaSum}.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Giro de 180° respecto al origen',
      datos: [`Punto inicial: A(${x}, ${y})`, `Regla giro 180°: (x, y) → (−x, −y)`],
      incognita: 'Suma de las nuevas coordenadas (x′ + y′)',
      estrategia: 'Invertir ambos signos y sumar las nuevas coordenadas',
    },
  };
}

// 24. M12 Constructores: Teoría de Juegos, Probabilidad Justa y Trampas
export function generateEstrategiaJuegosDecisiones(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    // Fair game prize calculation: ticket costs C, prob = 1/k -> fair prize = C * k
    const cost = randInt(2, 5, rng);
    const sectors = pick([4, 5, 6, 8], rng);
    const fairPrize = cost * sectors;
    return {
      id: makeId('estrategia-juegos-decisiones', rng),
      topicId: 'estrategia-juegos-decisiones',
      difficulty,
      prompt: `En una ruleta justa de ${sectors} sectores iguales, jugar una tirada cuesta ${cost} € y solo 1 sector tiene premio. ¿De cuántos euros debería ser el premio para que el juego sea matemáticamente justo?`,
      expression: `(1 / ${sectors}) × Premio = ${cost} €`,
      answerType: 'number',
      expectedValue: fairPrize,
      expectedDisplay: `${fairPrize}`,
      unit: '€',
      choices: buildNumericChoices(fairPrize, [cost + sectors, fairPrize - cost, fairPrize + cost], rng),
      hints: [
        `Un juego es justo cuando el premio esperado medio (probabilidad × premio) iguala al coste de jugar.`,
        `Si ganas 1 de cada ${sectors} veces y cada partida cuesta ${cost} €, el premio debe cubrir ${sectors} partidas: ${sectors} × ${cost}.`,
      ],
      explanation: `Con P(ganar) = 1/${sectors}, el premio justo es ${sectors} × ${cost} € = ${fairPrize} €, así en promedio ni banca ni jugador tienen ventaja.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Equilibrio de un juego justo',
        datos: [`Sectores iguales: ${sectors}`, `Coste por tirada: ${cost} €`, `Probabilidad de ganar: 1/${sectors}`],
        incognita: 'Premio justo (€)',
        estrategia: 'Multiplicar el coste por el denominador de la probabilidad',
      },
    };
  }

  if (difficulty === 'intermedio') {
    // Two dice sum favorable outcomes out of 36
    const target = pick(
      [
        { sum: 7, ways: 6 },
        { sum: 6, ways: 5 },
        { sum: 8, ways: 5 },
        { sum: 5, ways: 4 },
        { sum: 9, ways: 4 },
      ],
      rng
    );
    return {
      id: makeId('estrategia-juegos-decisiones', rng),
      topicId: 'estrategia-juegos-decisiones',
      difficulty,
      prompt: `Al lanzar dos dados normales (36 parejas ordenadas posibles), ¿cuántas combinaciones distintas de los dos dados suman exactamente ${target.sum}?`,
      expression: `Parejas (d₁, d₂) con d₁ + d₂ = ${target.sum}`,
      answerType: 'number',
      expectedValue: target.ways,
      expectedDisplay: `${target.ways}`,
      unit: 'combinaciones',
      choices: buildNumericChoices(target.ways, [target.ways + 1, target.ways + 2, Math.max(1, target.ways - 2)], rng),
      hints: [
        `Recuerda que (2, 5) y (5, 2) cuentan como dos resultados distintos (dado 1 y dado 2).`,
        `Empieza probando d₁ = 1, 2, 3... y cuenta cuántas parejas válidas entre 1 y 6 suman ${target.sum}.`,
      ],
      explanation: `Hay exactamente ${target.ways} parejas ordenadas que suman ${target.sum} sobre 36 posibles (probabilidad ${target.ways}/36).`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Espacio muestral de 2 dados (36 casos)',
        datos: [`Dado 1: del 1 al 6`, `Dado 2: del 1 al 6`, `Suma objetivo: ${target.sum}`],
        incognita: 'Número de combinaciones favorables',
        estrategia: 'Listar sistemáticamente (d₁, d₂) con 1 ≤ d₁, d₂ ≤ 6',
      },
    };
  }

  // desafio: Expected value in points of a spinner game
  const k = pick([4, 6, 8], rng);
  const winPts = k * randInt(3, 6, rng);
  const otherPts = randInt(2, 5, rng);
  // Make sure expected value is exact integer: (1 * winPts + (k-1)*otherPts) divisible by k -> adjust winPts = otherPts + k * step
  const step = randInt(2, 5, rng);
  const exactWinPts = otherPts + k * step;
  const expected = otherPts + step;
  void winPts;
  return {
    id: makeId('estrategia-juegos-decisiones', rng),
    topicId: 'estrategia-juegos-decisiones',
    difficulty,
    prompt: `Una ruleta de ${k} sectores iguales da ${exactWinPts} puntos si caes en el sector dorado (1/${k}) y ${otherPts} puntos en cualquiera de los otros ${k - 1} sectores. ¿Cuál es la ganancia media esperada (valor esperado) por tirada?`,
    expression: `E = (1/${k})·${exactWinPts} + (${k - 1}/${k})·${otherPts}`,
    answerType: 'number',
    expectedValue: expected,
    expectedDisplay: `${expected}`,
    unit: 'puntos',
    choices: buildNumericChoices(expected, [Math.round((exactWinPts + otherPts) / 2), otherPts, expected + step], rng),
    hints: [
      `Suma los puntos de los ${k} sectores iguales: 1 × ${exactWinPts} + ${k - 1} × ${otherPts} = ${exactWinPts + (k - 1) * otherPts}.`,
      `Divide el total entre los ${k} sectores equiprobables para hallar la media por tirada.`,
    ],
    explanation: `Suma de los ${k} sectores = ${exactWinPts} + ${(k - 1) * otherPts} = ${k * expected}. Al dividir entre ${k} sale un valor esperado de ${expected} puntos por tirada.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Valor esperado en un juego de ruleta',
      datos: [`1 sector dorado: ${exactWinPts} pts`, `${k - 1} sectores normales: ${otherPts} pts`, `Total sectores: ${k}`],
      incognita: 'Valor esperado (media por tirada)',
      estrategia: 'Sumar todos los premios de la ruleta y dividir entre el total de sectores',
    },
  };
}
