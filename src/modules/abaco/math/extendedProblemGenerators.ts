import { Difficulty, TopicId } from './curriculum';
import {
  MathProblem,
  RngFn,
  buildFractionChoices,
  buildNumericChoices,
  formatCleanNumber,
  formatFraction,
  makeId,
  pick,
  randInt,
} from './problemGenerator';

export function generateExtendedProblem(
  topicId: TopicId,
  difficulty: Difficulty,
  rng: RngFn
): MathProblem | null {
  switch (topicId) {
    case 'razones-recetas-tablas':
      return generateRazonesRecetasTablas(difficulty, rng);
    case 'tablas-graficas-cambio':
      return generateTablasGraficasCambio(difficulty, rng);
    case 'azar-sucesos-experimentos':
      return generateAzarSucesosExperimentos(difficulty, rng);
    case 'logica-visual-patrones':
      return generateLogicaVisualPatrones(difficulty, rng);
    case 'dinero-ahorro-presupuesto':
      return generateDineroAhorroPresupuesto(difficulty, rng);
    case 'algoritmos-bucles-pasos':
      return generateAlgoritmosBuclesPasos(difficulty, rng);
    case 'modelizacion-cotidiana-viajes':
      return generateModelizacionCotidianaViajes(difficulty, rng);
    case 'estimacion-calculo-aproximado':
      return generateEstimacionCalculoAproximado(difficulty, rng);
    case 'graficas-reales-crecimiento':
      return generateGraficasRealesCrecimiento(difficulty, rng);
    case 'criptografia-juegos-estrategia':
      return generateCriptografiaJuegosEstrategia(difficulty, rng);
    case 'modelos-ciencia-ecologia':
      return generateModelosCienciaEcologia(difficulty, rng);
    case 'notacion-cientifica-magnitudes':
      return generateNotacionCientificaMagnitudes(difficulty, rng);
    case 'calculo-mental-porcentajes-decimales':
      return generateCalculoMentalPorcentajesDecimales(difficulty, rng);
    case 'escalas-mapas-no-proporcional':
      return generateEscalasMapasNoProporcional(difficulty, rng);
    case 'graficos-enganosos-variabilidad':
      return generateGraficosEnganososVariabilidad(difficulty, rng);
    case 'demostraciones-contraejemplos':
      return generateDemostracionesContraejemplos(difficulty, rng);
    case 'estrategias-invariantes-problemas':
      return generateEstrategiasInvariantesProblemas(difficulty, rng);
    case 'interes-compuesto-decisiones':
      return generateInteresCompuestoDecisiones(difficulty, rng);
    case 'logica-booleana-algoritmos':
      return generateLogicaBooleanaAlgoritmos(difficulty, rng);
    case 'grafos-paradojas-olimpiada':
      return generateGrafosParadojasOlimpiada(difficulty, rng);
    case 'trucos-calculo-magico':
      return generateTrucosCalculoMagico(difficulty, rng);
    case 'arquitectura-perimetros-planos':
      return generateArquitecturaPerimetrosPlanos(difficulty, rng);
    case 'geometria-teselaciones-movimientos':
      return generateGeometriaTeselacionesMovimientos(difficulty, rng);
    case 'estrategia-juegos-decisiones':
      return generateEstrategiaJuegosDecisiones(difficulty, rng);
    default:
      return null;
  }
}

// 1. M05 Exploradores: Razones, Recetas y Tablas
function generateRazonesRecetasTablas(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const eggsPerCake = randInt(2, 5, rng);
    const cakes = randInt(3, 6, rng);
    const total = eggsPerCake * cakes;
    return {
      id: makeId('razones-recetas-tablas', rng),
      topicId: 'razones-recetas-tablas',
      difficulty,
      prompt: `Una receta de bizcocho necesita ${eggsPerCake} huevos por molde. ¿Cuántos huevos necesitas para hornear ${cakes} bizcochos iguales?`,
      expression: `1 molde → ${eggsPerCake} huevos  |  ${cakes} moldes → ?`,
      answerType: 'number',
      expectedValue: total,
      expectedDisplay: `${total}`,
      unit: 'huevos',
      choices: buildNumericChoices(total, [eggsPerCake + cakes, total + eggsPerCake, total - eggsPerCake], rng),
      hints: [
        `Si multiplicas los moldes por ${cakes}, multiplica también los huevos por ${cakes}.`,
        `Calcula ${eggsPerCake} × ${cakes}.`,
      ],
      explanation: `Es una relación proporcional directa: ${eggsPerCake} huevos/molde × ${cakes} moldes = ${total} huevos.`,
      visual: {
        kind: 'ratio-bar',
        partA: eggsPerCake,
        partB: total,
        labelA: '1 molde',
        labelB: `${cakes} moldes`,
      },
    };
  }

  if (difficulty === 'intermedio') {
    const unitGrams = pick([40, 50, 60, 75], rng);
    const basePeople = 2;
    const baseGrams = unitGrams * basePeople;
    const targetPeople = pick([5, 6, 8], rng);
    const ans = unitGrams * targetPeople;
    return {
      id: makeId('razones-recetas-tablas', rng),
      topicId: 'razones-recetas-tablas',
      difficulty,
      prompt: `Una receta para ${basePeople} personas lleva ${baseGrams} g de harina. Usando reducción a la unidad, ¿cuántos gramos necesitas para ${targetPeople} personas?`,
      expression: `${basePeople} pers. → ${baseGrams} g  |  ${targetPeople} pers. → ?`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      unit: 'g',
      choices: buildNumericChoices(ans, [baseGrams * targetPeople, ans + unitGrams, ans - unitGrams], rng),
      hints: [
        `Primero halla cuánto necesita 1 persona: ${baseGrams} ÷ ${basePeople}.`,
        `1 persona necesita ${unitGrams} g; ahora multiplica ${unitGrams} × ${targetPeople}.`,
      ],
      explanation: `Por persona son ${baseGrams} ÷ ${basePeople} = ${unitGrams} g. Para ${targetPeople} personas: ${unitGrams} × ${targetPeople} = ${ans} g.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Tabla de proporcionalidad · Receta',
        datos: [`${basePeople} personas → ${baseGrams} g`, `1 persona → ${unitGrams} g`],
        incognita: `Gramos para ${targetPeople} personas`,
        estrategia: 'Reducir a 1 persona y multiplicar',
      },
    };
  }

  const unitPrice = randInt(3, 8, rng);
  const packA = randInt(3, 5, rng);
  const costA = unitPrice * packA;
  const packB = randInt(7, 11, rng);
  const ans = unitPrice * packB;
  return {
    id: makeId('razones-recetas-tablas', rng),
    topicId: 'razones-recetas-tablas',
    difficulty,
    prompt: `En una tabla de proporcionalidad, ${packA} entradas cuestan ${costA} € en total. ¿Cuánto costarán ${packB} entradas al mismo precio por unidad?`,
    expression: `${packA} entradas → ${costA} €  |  ${packB} entradas → ?`,
    answerType: 'number',
    expectedValue: ans,
    expectedDisplay: `${ans}`,
    unit: '€',
    choices: buildNumericChoices(ans, [costA + packB, ans + unitPrice, ans - unitPrice], rng),
    hints: [
      `Calcula el precio de 1 entrada dividiendo ${costA} ÷ ${packA}.`,
      `Cada entrada cuesta ${unitPrice} €, así que multiplica ${unitPrice} × ${packB}.`,
    ],
    explanation: `Precio unitario = ${costA} ÷ ${packA} = ${unitPrice} €/entrada. Luego ${packB} × ${unitPrice} = ${ans} €.`,
    visual: {
      kind: 'ratio-bar',
      partA: costA,
      partB: ans,
      labelA: `${packA} entradas`,
      labelB: `${packB} entradas`,
    },
  };
}

// 2. M10 Exploradores: Tablas de Valores y Gráficas de Cambio
function generateTablasGraficasCambio(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const start = randInt(4, 12, rng);
    const step = randInt(3, 6, rng);
    const v1 = start;
    const v2 = start + step;
    const v3 = start + 2 * step;
    const ans = start + 3 * step;
    return {
      id: makeId('tablas-graficas-cambio', rng),
      topicId: 'tablas-graficas-cambio',
      difficulty,
      prompt: `Una planta crece al mismo ritmo cada semana: Semana 1 → ${v1} cm, Semana 2 → ${v2} cm, Semana 3 → ${v3} cm. ¿Cuánto medirá en la Semana 4?`,
      expression: `S1: ${v1} → S2: ${v2} → S3: ${v3} → S4: ?`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      unit: 'cm',
      choices: buildNumericChoices(ans, [v3 + 1, ans + step, ans - 2], rng),
      hints: [
        `Mira cuánto sube la altura de una semana a la siguiente: ${v2} − ${v1}.`,
        `Cada semana crece +${step} cm, así que suma ${v3} + ${step}.`,
      ],
      explanation: `El crecimiento constante es +${step} cm/semana, por tanto en la Semana 4 mide ${v3} + ${step} = ${ans} cm.`,
      visual: {
        kind: 'bar-chart',
        title: 'Altura semanal (cm)',
        bars: [
          { label: 'S1', value: v1 },
          { label: 'S2', value: v2 },
          { label: 'S3', value: v3 },
        ],
      },
    };
  }

  if (difficulty === 'intermedio') {
    const t1 = randInt(10, 15, rng);
    const t2 = t1 + randInt(4, 8, rng);
    const t3 = t2 + randInt(2, 5, rng);
    const t4 = t3 - randInt(3, 6, rng);
    const diff = t3 - t1;
    return {
      id: makeId('tablas-graficas-cambio', rng),
      topicId: 'tablas-graficas-cambio',
      difficulty,
      prompt: `Una gráfica registra la temperatura durante una excursión: 9h → ${t1}°, 12h → ${t2}°, 15h → ${t3}°, 18h → ${t4}°. ¿Cuántos grados subió entre las 9h y las 15h?`,
      expression: `T(15h) − T(9h) = ${t3}° − ${t1}°`,
      answerType: 'number',
      expectedValue: diff,
      expectedDisplay: `${diff}`,
      unit: '°C',
      choices: buildNumericChoices(diff, [t2 - t1, t3 - t4, t3 + t1], rng),
      hints: [
        `Localiza el valor a las 9h (${t1}°) y el valor a las 15h (${t3}°).`,
        `Resta la temperatura final menos la inicial: ${t3} − ${t1}.`,
      ],
      explanation: `Entre las 9h (${t1}°) y el máximo de las 15h (${t3}°) la temperatura subió ${t3} − ${t1} = ${diff} °C.`,
      visual: {
        kind: 'bar-chart',
        title: 'Temperatura (°C)',
        bars: [
          { label: '9h', value: t1 },
          { label: '12h', value: t2 },
          { label: '15h', value: t3 },
          { label: '18h', value: t4 },
        ],
      },
    };
  }

  const rate = randInt(4, 9, rng);
  const init = randInt(5, 15, rng);
  const xTarget = randInt(5, 8, rng);
  const ans = init + rate * xTarget;
  return {
    id: makeId('tablas-graficas-cambio', rng),
    topicId: 'tablas-graficas-cambio',
    difficulty,
    prompt: `Una tabla de valores sigue la regla: salida = ${init} + ${rate} × entrada. ¿Qué salida corresponde a la entrada ${xTarget}?`,
    expression: `y = ${init} + ${rate} × ${xTarget}`,
    answerType: 'number',
    expectedValue: ans,
    expectedDisplay: `${ans}`,
    choices: buildNumericChoices(ans, [(init + rate) * xTarget, rate * xTarget, ans + rate], rng),
    hints: [
      `Recuerda multiplicar primero ${rate} × ${xTarget} antes de sumar ${init}.`,
      `${rate} × ${xTarget} = ${rate * xTarget}; ahora suma ${init}.`,
    ],
    explanation: `Sustituyendo entrada = ${xTarget}: ${init} + ${rate}×${xTarget} = ${init} + ${rate * xTarget} = ${ans}.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Regla de tabla de valores',
      datos: [`x=0 → ${init}`, `x=1 → ${init + rate}`, `x=2 → ${init + 2 * rate}`],
      incognita: `Salida para x = ${xTarget}`,
      estrategia: 'Multiplicar por la tasa y sumar el valor inicial',
    },
  };
}

// 3. M12 Exploradores: Azar Cotidiano
function generateAzarSucesosExperimentos(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const red = randInt(2, 5, rng);
    const blue = randInt(1, 4, rng);
    const total = red + blue;
    return {
      id: makeId('azar-sucesos-experimentos', rng),
      topicId: 'azar-sucesos-experimentos',
      difficulty,
      prompt: `En una bolsa hay ${red} bolas rojas y ${blue} azules. ¿Cuál es la probabilidad de sacar una bola roja sin mirar?`,
      expression: `P(roja) = favorables / total`,
      answerType: 'fraction',
      expectedValue: red / total,
      expectedDisplay: formatFraction(red, total),
      choices: buildFractionChoices(red, total, [[blue, total], [red, blue], [1, total]], rng),
      hints: [
        `Cuenta primero el total de bolas en la bolsa: ${red} + ${blue} = ${total}.`,
        `La fracción es bolas rojas (${red}) partido por el total (${total}).`,
      ],
      explanation: `Hay ${red} casos favorables de ${total} bolas posibles: P(roja) = ${red}/${total}${formatFraction(red, total) !== `${red}/${total}` ? ` = ${formatFraction(red, total)}` : ''}.`,
      visual: {
        kind: 'spinner',
        favorable: red,
        total,
        label: 'Bolas rojas',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const total = pick([8, 10, 12], rng);
    const fav = randInt(2, total - 2, rng);
    const comp = total - fav;
    return {
      id: makeId('azar-sucesos-experimentos', rng),
      topicId: 'azar-sucesos-experimentos',
      difficulty,
      prompt: `Una ruleta tiene ${total} sectores iguales y ${fav} son verdes. ¿Cuál es la probabilidad de que NO salga verde?`,
      expression: `P(no verde) = (${total} − ${fav}) / ${total}`,
      answerType: 'fraction',
      expectedValue: comp / total,
      expectedDisplay: formatFraction(comp, total),
      choices: buildFractionChoices(comp, total, [[fav, total], [1, total], [comp, fav]], rng),
      hints: [
        `Cuenta cuántos sectores NO son verdes restando ${total} − ${fav}.`,
        `Hay ${comp} sectores no verdes de ${total} en total.`,
      ],
      explanation: `Los casos favorables a «no verde» son ${total} − ${fav} = ${comp} de ${total}, es decir ${formatFraction(comp, total)}.`,
      visual: {
        kind: 'spinner',
        favorable: comp,
        total,
        label: 'No verde',
      },
    };
  }

  const spins = pick([40, 60, 80], rng);
  const sectors = pick([4, 5, 8], rng);
  const fav = randInt(1, sectors - 1, rng);
  const expectedHits = (spins * fav) / sectors;
  return {
    id: makeId('azar-sucesos-experimentos', rng),
    topicId: 'azar-sucesos-experimentos',
    difficulty,
    prompt: `Una ruleta tiene ${fav} sectores premiados de ${sectors} iguales. Si la giras ${spins} veces, ¿cuántas veces es esperable ganar aproximadamente?`,
    expression: `${spins} × (${fav}/${sectors})`,
    answerType: 'number',
    expectedValue: expectedHits,
    expectedDisplay: `${expectedHits}`,
    unit: 'veces',
    choices: buildNumericChoices(expectedHits, [spins / sectors, expectedHits + 5, spins - expectedHits], rng),
    hints: [
      `Divide ${spins} giros entre ${sectors} sectores iguales.`,
      `Cada sector saldría unas ${spins / sectors} veces; multiplícalo por ${fav} sectores premiados.`,
    ],
    explanation: `Frecuencia esperada = ${spins} × ${fav}/${sectors} = ${expectedHits} veces.`,
    visual: {
      kind: 'spinner',
      favorable: fav,
      total: sectors,
      label: 'Premio',
    },
  };
}

// 4. M13 Exploradores: Lógica Visual y Patrones
function generateLogicaVisualPatrones(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const base = randInt(12, 24, rng);
    const c1 = base * 2; // even
    const candidates = [c1 - 3, c1 - 1, c1, c1 + 5];
    return {
      id: makeId('logica-visual-patrones', rng),
      topicId: 'logica-visual-patrones',
      difficulty,
      prompt: `Acertijo de pistas: busco un número entre ${c1 - 4} y ${c1 + 6} que es PAR y además es menor que ${c1 + 2}. ¿Cuál es?`,
      expression: `PAR  Y  ${c1 - 4} < n < ${c1 + 2}`,
      answerType: 'number',
      expectedValue: c1,
      expectedDisplay: `${c1}`,
      choices: buildNumericChoices(c1, candidates, rng),
      hints: [
        `Descarta primero los números impares (los que no terminan en 0, 2, 4, 6 u 8).`,
        `Comprueba cuál de las opciones pares está entre ${c1 - 4} y ${c1 + 2}.`,
      ],
      explanation: `Solo ${c1} cumple ambas condiciones simultáneamente: es par y está dentro del rango indicado.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Deducción por descarte · 2 pistas',
        datos: ['Pista 1: Es un número PAR', `Pista 2: Es mayor que ${c1 - 4} y menor que ${c1 + 2}`],
        incognita: 'Número secreto',
        estrategia: 'Eliminar candidatos que incumplen alguna pista',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const a = randInt(2, 5, rng);
    const diff1 = randInt(2, 4, rng);
    // Pattern: +d, +2d, +3d, +4d
    const s1 = a;
    const s2 = s1 + diff1;
    const s3 = s2 + 2 * diff1;
    const s4 = s3 + 3 * diff1;
    const ans = s4 + 4 * diff1;
    return {
      id: makeId('logica-visual-patrones', rng),
      topicId: 'logica-visual-patrones',
      difficulty,
      prompt: `Descubre la regla oculta de esta serie: ${s1}, ${s2}, ${s3}, ${s4}, ___. ¿Qué número sigue?`,
      expression: `${s1} → ${s2} → ${s3} → ${s4} → ?`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      choices: buildNumericChoices(ans, [s4 + 3 * diff1, s4 + diff1, ans + diff1], rng),
      hints: [
        `Calcula los saltos entre cada pareja: +${diff1}, +${2 * diff1}, +${3 * diff1}.`,
        `El siguiente salto crece igual: suma +${4 * diff1} a ${s4}.`,
      ],
      explanation: `Los saltos crecen de ${diff1} en ${diff1} (+${diff1}, +${2 * diff1}, +${3 * diff1}, +${4 * diff1}), así que ${s4} + ${4 * diff1} = ${ans}.`,
      visual: {
        kind: 'bar-chart',
        title: 'Serie de saltos crecientes',
        bars: [
          { label: '1º', value: s1 },
          { label: '2º', value: s2 },
          { label: '3º', value: s3 },
          { label: '4º', value: s4 },
        ],
      },
    };
  }

  // desafio: Venn inclusion-exclusion
  const both = randInt(4, 8, rng);
  const onlyA = randInt(5, 10, rng);
  const onlyB = randInt(4, 9, rng);
  const totalA = onlyA + both;
  const totalB = onlyB + both;
  const union = onlyA + onlyB + both;
  return {
    id: makeId('logica-visual-patrones', rng),
    topicId: 'logica-visual-patrones',
    difficulty,
    prompt: `En clase, ${totalA} niños juegan al ajedrez, ${totalB} tocan música y ${both} hacen AMBAS actividades. ¿Cuántos niños distintos practican al menos una de las dos?`,
    expression: `${totalA} + ${totalB} − ${both} = ?`,
    answerType: 'number',
    expectedValue: union,
    expectedDisplay: `${union}`,
    unit: 'niños',
    choices: buildNumericChoices(union, [totalA + totalB, totalA + totalB + both, onlyA + onlyB], rng),
    hints: [
      `Si sumas ${totalA} + ${totalB}, has contado dos veces a los ${both} niños que hacen ambas cosas.`,
      `Resta los repetidos una vez: (${totalA} + ${totalB}) − ${both}.`,
    ],
    explanation: `Al sumar ${totalA} + ${totalB} = ${totalA + totalB} contamos dos veces a los ${both} comunes. Restándolos: ${totalA + totalB} − ${both} = ${union} niños.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Diagrama de Venn · Conjuntos',
      datos: [`Ajedrez: ${totalA}`, `Música: ${totalB}`, `Ambas a la vez: ${both}`],
      incognita: 'Total de niños distintos',
      estrategia: 'Sumar ambos grupos y restar los contados dos veces',
    },
  };
}

// 5. M15 Exploradores: Dinero Responsable, Ahorro y Presupuesto
function generateDineroAhorroPresupuesto(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const itemA = randInt(4, 9, rng);
    const itemB = randInt(3, 8, rng);
    const paid = 20;
    const change = paid - (itemA + itemB);
    return {
      id: makeId('dinero-ahorro-presupuesto', rng),
      topicId: 'dinero-ahorro-presupuesto',
      difficulty,
      prompt: `Compras un libro de ${itemA} € y una caja de rotuladores de ${itemB} €. Si pagas con un billete de ${paid} €, ¿cuánto cambio deben devolverte?`,
      expression: `${paid} − (${itemA} + ${itemB})`,
      answerType: 'number',
      expectedValue: change,
      expectedDisplay: `${change}`,
      unit: '€',
      choices: buildNumericChoices(change, [itemA + itemB, paid - itemA, change + 2], rng),
      hints: [
        `Suma primero el coste total de los dos artículos: ${itemA} + ${itemB}.`,
        `Resta ese total (${itemA + itemB} €) al billete de ${paid} €.`,
      ],
      explanation: `Gasto total = ${itemA} + ${itemB} = ${itemA + itemB} €. Cambio = ${paid} − ${itemA + itemB} = ${change} €.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Compra y cambio exacto',
        datos: [`Libro: ${itemA} €`, `Rotuladores: ${itemB} €`, `Billete entregado: ${paid} €`],
        incognita: 'Cambio a devolver (€)',
        estrategia: 'Sumar el gasto y restarlo al billete',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const saved = randInt(10, 25, rng);
    const weekly = pick([4, 5, 6, 8], rng);
    const weeks = randInt(4, 7, rng);
    const goal = saved + weekly * weeks;
    return {
      id: makeId('dinero-ahorro-presupuesto', rng),
      topicId: 'dinero-ahorro-presupuesto',
      difficulty,
      prompt: `Quieres comprar unos patines de ${goal} €. Ya tienes ${saved} € ahorrados y guardas ${weekly} € cada semana. ¿Cuántas semanas necesitas para reunir el resto?`,
      expression: `(${goal} − ${saved}) ÷ ${weekly}`,
      answerType: 'number',
      expectedValue: weeks,
      expectedDisplay: `${weeks}`,
      unit: 'semanas',
      choices: buildNumericChoices(weeks, [Math.ceil(goal / weekly), weeks + 1, weeks + 2], rng),
      hints: [
        `Calcula cuánto dinero te falta todavía: ${goal} − ${saved}.`,
        `Te faltan ${goal - saved} €. Divide entre ${weekly} € por semana.`,
      ],
      explanation: `Faltan ${goal} − ${saved} = ${goal - saved} €. A ${weekly} €/semana necesitas ${goal - saved} ÷ ${weekly} = ${weeks} semanas.`,
      visual: {
        kind: 'ratio-bar',
        partA: saved,
        partB: goal - saved,
        labelA: 'Ahorrado',
        labelB: 'Falta reunir',
      },
    };
  }

  const budget = pick([30, 40, 50], rng);
  const qty = randInt(3, 5, rng);
  const price = randInt(4, 7, rng);
  const fixed = randInt(4, 9, rng);
  const left = budget - (qty * price + fixed);
  return {
    id: makeId('dinero-ahorro-presupuesto', rng),
    topicId: 'dinero-ahorro-presupuesto',
    difficulty,
    prompt: `Para una fiesta escolar tienes un presupuesto de ${budget} €. Compras ${qty} paquetes de zumo a ${price} € cada uno y una tarta de ${fixed} €. ¿Cuánto dinero sobra en el presupuesto?`,
    expression: `${budget} − (${qty} × ${price} + ${fixed})`,
    answerType: 'number',
    expectedValue: left,
    expectedDisplay: `${left}`,
    unit: '€',
    choices: buildNumericChoices(left, [qty * price + fixed, left + price, budget - price - fixed], rng),
    hints: [
      `Calcula los zumos (${qty} × ${price}) y súmales la tarta (${fixed} €).`,
      `Gasto total = ${qty * price + fixed} €. Réstalo al presupuesto de ${budget} €.`,
    ],
    explanation: `Zumos: ${qty}×${price} = ${qty * price} €. Más tarta (${fixed} €) = ${qty * price + fixed} €. Sobran ${budget} − ${qty * price + fixed} = ${left} €.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Presupuesto escolar',
      datos: [`Presupuesto: ${budget} €`, `Zumos: ${qty} × ${price} €`, `Tarta: ${fixed} €`],
      incognita: 'Dinero sobrante (€)',
      estrategia: 'Calcular gasto total y restar al presupuesto',
    },
  };
}

// 6. M16 Exploradores: Algoritmos Cotidianos y Bucles
function generateAlgoritmosBuclesPasos(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const startX = randInt(1, 3, rng);
    const reps = randInt(3, 5, rng);
    const step = randInt(1, 2, rng);
    const finalX = startX + reps * step;
    return {
      id: makeId('algoritmos-bucles-pasos', rng),
      topicId: 'algoritmos-bucles-pasos',
      difficulty,
      prompt: `Un robot está en la casilla x = ${startX} y ejecuta: «REPETIR ${reps} veces { avanzar ${step} casillas a la derecha }». ¿En qué casilla x termina?`,
      expression: `${startX} + ${reps} × ${step}`,
      answerType: 'number',
      expectedValue: finalX,
      expectedDisplay: `${finalX}`,
      choices: buildNumericChoices(finalX, [reps * step, startX + reps + step, finalX + step], rng),
      hints: [
        `El bucle repite avanzar ${step} casillas un total de ${reps} veces: ${reps} × ${step}.`,
        `Suma ese avance (${reps * step}) a la casilla inicial ${startX}.`,
      ],
      explanation: `Avanza ${reps} × ${step} = ${reps * step} casillas desde ${startX}, llegando a x = ${finalX}.`,
      visual: {
        kind: 'treasure-grid',
        maxCoord: Math.max(10, finalX + 1),
        startX,
        startY: 2,
        dx: reps * step,
        dy: 0,
        caption: `Bucle: REPETIR ${reps}× avanzar +${step}`,
      },
    };
  }

  if (difficulty === 'intermedio') {
    const reps = randInt(3, 5, rng);
    const forward = randInt(4, 6, rng);
    const back = randInt(1, 2, rng);
    const net = reps * (forward - back);
    return {
      id: makeId('algoritmos-bucles-pasos', rng),
      topicId: 'algoritmos-bucles-pasos',
      difficulty,
      prompt: `Un robot parte de 0 y repite ${reps} veces este bloque: { avanzar ${forward} pasos, retroceder ${back} pasos }. ¿A cuántos pasos del inicio queda?`,
      expression: `${reps} × (${forward} − ${back})`,
      answerType: 'number',
      expectedValue: net,
      expectedDisplay: `${net}`,
      unit: 'pasos',
      choices: buildNumericChoices(net, [reps * forward, reps * (forward + back), reps * forward - back], rng),
      hints: [
        `Calcula primero cuánto avanza en 1 sola vuelta del bucle: ${forward} − ${back}.`,
        `En cada vuelta avanza ${forward - back} pasos; ahora multiplica por ${reps} vueltas.`,
      ],
      explanation: `Cada ciclo avanza neto ${forward} − ${back} = ${forward - back} pasos. Tras ${reps} ciclos: ${reps} × ${forward - back} = ${net} pasos.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Algoritmo con bucle compuesto',
        datos: [`Inicio: 0`, `Ciclo: +${forward} y luego −${back}`, `Repeticiones: ${reps}`],
        incognita: 'Posición final',
        estrategia: 'Calcular el efecto de 1 vuelta y multiplicar por n',
      },
    };
  }

  // desafio: Debug a sequence of instructions
  const target = randInt(24, 40, rng);
  const start = randInt(4, 10, rng);
  const mult = 2;
  const afterMult = start * mult;
  const neededAdd = target - afterMult;
  return {
    id: makeId('algoritmos-bucles-pasos', rng),
    topicId: 'algoritmos-bucles-pasos',
    difficulty,
    prompt: `Depura el algoritmo: empieza con n = ${start}, Paso 1: «duplica n», Paso 2: «suma ___». ¿Qué número debes poner en el Paso 2 para que la salida sea exactamente ${target}?`,
    expression: `(${start} × 2) + ? = ${target}`,
    answerType: 'number',
    expectedValue: neededAdd,
    expectedDisplay: `${neededAdd}`,
    choices: buildNumericChoices(neededAdd, [target - start, neededAdd + 2, neededAdd - 2], rng),
    hints: [
      `Ejecuta primero el Paso 1: ${start} × 2 = ${afterMult}.`,
      `Ahora mira cuánto falta desde ${afterMult} hasta ${target}: ${target} − ${afterMult}.`,
    ],
    explanation: `Tras duplicar obtenemos ${afterMult}. Para alcanzar ${target} debemos sumar ${target} − ${afterMult} = ${neededAdd}.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Depuración de algoritmos (Debug)',
      datos: [`Entrada: n = ${start}`, `Paso 1: n = n × 2 → ${afterMult}`, `Meta final: ${target}`],
      incognita: 'Valor del Paso 2 (+ ?)',
      estrategia: 'Ejecutar hasta el punto faltante y despejar',
    },
  };
}

// 7. M18 Exploradores: Modelizar el Día a Día
function generateModelizacionCotidianaViajes(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const seats = pick([6, 8, 10], rng);
    const fullVans = randInt(3, 5, rng);
    const extraKids = randInt(1, seats - 1, rng);
    const kids = fullVans * seats + extraKids;
    const ans = fullVans + 1; // ceil division real-world modeling!
    return {
      id: makeId('modelizacion-cotidiana-viajes', rng),
      topicId: 'modelizacion-cotidiana-viajes',
      difficulty,
      prompt: `Para una excursión van ${kids} estudiantes y cada furgoneta tiene ${seats} plazas. ¿Cuántas furgonetas se necesitan COMO MÍNIMO para que nadie se quede en tierra?`,
      expression: `${kids} ÷ ${seats} = ${fullVans} y sobran ${extraKids}`,
      answerType: 'number',
      expectedValue: ans,
      expectedDisplay: `${ans}`,
      unit: 'furgonetas',
      choices: buildNumericChoices(ans, [fullVans, extraKids, ans + 1], rng),
      hints: [
        `Divide ${kids} ÷ ${seats}: se llenan ${fullVans} furgonetas pero todavía quedan ${extraKids} niños sin plaza.`,
        `Como ningún estudiante puede quedarse fuera, necesitas 1 furgoneta adicional.`,
      ],
      explanation: `Al modelizar la realidad, el resto (${extraKids} niños) obliga a redondear hacia arriba: ${fullVans} + 1 = ${ans} furgonetas.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Modelización real · Interpretar el resto',
        datos: [`Estudiantes: ${kids}`, `Plazas por vehículo: ${seats}`, `Resto: ${extraKids} niños`],
        incognita: 'Mínimo de furgonetas',
        estrategia: 'Dividir e interpretar el resto según la realidad',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const startH = randInt(8, 11, rng);
    const travelMin = pick([35, 45, 50], rng);
    const prepMin = pick([15, 20, 25], rng);
    const totalMin = travelMin + prepMin;
    return {
      id: makeId('modelizacion-cotidiana-viajes', rng),
      topicId: 'modelizacion-cotidiana-viajes',
      difficulty,
      prompt: `Tu tren sale a las ${startH}:00. El viaje en bus a la estación dura ${travelMin} min y quieres llegar ${prepMin} min antes para sacar billete. ¿Cuántos minutos antes de la salida debes salir de casa?`,
      expression: `${travelMin} min + ${prepMin} min`,
      answerType: 'number',
      expectedValue: totalMin,
      expectedDisplay: `${totalMin}`,
      unit: 'min',
      choices: buildNumericChoices(totalMin, [travelMin, Math.abs(travelMin - prepMin), totalMin + 15], rng),
      hints: [
        `Debes incluir tanto el trayecto (${travelMin} min) como el margen de seguridad (${prepMin} min).`,
        `Suma ${travelMin} + ${prepMin}.`,
      ],
      explanation: `Tiempo total de antelación = ${travelMin} + ${prepMin} = ${totalMin} minutos.`,
      visual: {
        kind: 'clock-face',
        hour: startH,
        minute: 0,
        deltaLabel: `−${totalMin} min`,
      },
    };
  }

  const slicesPerPizza = 8;
  const friends = randInt(6, 9, rng);
  const slicesEach = 3;
  const needed = friends * slicesEach;
  const pizzas = Math.ceil(needed / slicesPerPizza);
  return {
    id: makeId('modelizacion-cotidiana-viajes', rng),
    topicId: 'modelizacion-cotidiana-viajes',
    difficulty,
    prompt: `Organizas una cena para ${friends} amigos y calculas ${slicesEach} porciones de pizza por persona. Si cada pizza trae ${slicesPerPizza} porciones, ¿cuántas pizzas enteras debes pedir como mínimo?`,
    expression: `(${friends} × ${slicesEach}) ÷ ${slicesPerPizza}`,
    answerType: 'number',
    expectedValue: pizzas,
    expectedDisplay: `${pizzas}`,
    unit: 'pizzas',
    choices: buildNumericChoices(pizzas, [Math.floor(needed / slicesPerPizza), pizzas + 1, friends], rng),
    hints: [
      `Calcula el total de porciones necesarias: ${friends} × ${slicesEach} = ${needed}.`,
      `Comprueba cuántos múltiplos de ${slicesPerPizza} cubren al menos ${needed} porciones.`,
    ],
    explanation: `Necesitas ${needed} porciones. Con ${pizzas - 1} pizzas solo tendrías ${(pizzas - 1) * 8}; con ${pizzas} pizzas tienes ${pizzas * 8} porciones (suficiente).`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Modelización de evento escolar',
      datos: [`${friends} personas × ${slicesEach} porciones = ${needed}`, `1 pizza = ${slicesPerPizza} porciones`],
      incognita: 'Número mínimo de pizzas',
      estrategia: 'Calcular demanda total y redondear al entero superior',
    },
  };
}

// 8. M03 Constructores: Estimación y Cálculo Aproximado
function generateEstimacionCalculoAproximado(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const hundredsA = randInt(2, 6, rng);
    const hundredsB = randInt(2, 5, rng);
    const a = hundredsA * 100 - randInt(1, 3, rng);
    const b = hundredsB * 100 + randInt(1, 3, rng);
    const est = (hundredsA + hundredsB) * 100;
    return {
      id: makeId('estimacion-calculo-aproximado', rng),
      topicId: 'estimacion-calculo-aproximado',
      difficulty,
      prompt: `Estima el resultado de ${a} + ${b} redondeando ambos sumandos a la centena más cercana:`,
      expression: `${a} + ${b} ≈ ${hundredsA * 100} + ${hundredsB * 100}`,
      answerType: 'number',
      expectedValue: est,
      expectedDisplay: `${est}`,
      strategyNote: `Redondeo a centenas: ${a} ≈ ${hundredsA * 100} y ${b} ≈ ${hundredsB * 100}.`,
      choices: buildNumericChoices(est, [est - 100, est + 100, est + 200], rng),
      hints: [
        `Redondea ${a} a ${hundredsA * 100} y ${b} a ${hundredsB * 100}.`,
        `Suma mentalmente ${hundredsA * 100} + ${hundredsB * 100}.`,
      ],
      explanation: `${a} está muy cerca de ${hundredsA * 100} y ${b} de ${hundredsB * 100}, por lo que su suma se estima en ${est}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Estimación rápida · Centenas',
        datos: [`${a} ≈ ${hundredsA * 100}`, `${b} ≈ ${hundredsB * 100}`],
        incognita: 'Suma estimada',
        estrategia: 'Redondear a centenas exactas antes de sumar',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const tensA = randInt(3, 8, rng);
    const tensB = randInt(2, 6, rng);
    const a = tensA * 10 - 1;
    const b = tensB * 10 + 1;
    const est = tensA * tensB * 100;
    return {
      id: makeId('estimacion-calculo-aproximado', rng),
      topicId: 'estimacion-calculo-aproximado',
      difficulty,
      prompt: `¿Cuál es la mejor estimación del producto ${a} × ${b} redondeando ambos factores a la decena más cercana?`,
      expression: `${a} × ${b} ≈ ${tensA * 10} × ${tensB * 10}`,
      answerType: 'number',
      expectedValue: est,
      expectedDisplay: `${est}`,
      strategyNote: `Aproxima ${a} → ${tensA * 10} y ${b} → ${tensB * 10}, luego añade dos ceros.`,
      choices: buildNumericChoices(est, [est / 10, est + 100, est - 100], rng),
      hints: [
        `Redondea ${a} a ${tensA * 10} y ${b} a ${tensB * 10}.`,
        `Multiplica ${tensA} × ${tensB} = ${tensA * tensB} y añade dos ceros.`,
      ],
      explanation: `${tensA * 10} × ${tensB * 10} = ${est} (el valor exacto es ${a * b}, ¡muy cercano!).`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Orden de magnitud · Producto estimado',
        datos: [`${a} ≈ ${tensA * 10}`, `${b} ≈ ${tensB * 10}`],
        incognita: 'Producto aproximado',
        estrategia: 'Redondear factores a decenas y multiplicar',
      },
    };
  }

  // desafio: Compatible numbers division estimation
  const divisor = pick([6, 7, 8, 9], rng);
  const q = pick([30, 40, 50, 60], rng);
  const exactCompat = divisor * q;
  const dividend = exactCompat + pick([-2, -1, 1, 2], rng);
  return {
    id: makeId('estimacion-calculo-aproximado', rng),
    topicId: 'estimacion-calculo-aproximado',
    difficulty,
    prompt: `Usando números compatibles, estima el cociente entero más cercano de ${dividend} ÷ ${divisor}:`,
    expression: `${dividend} ÷ ${divisor} ≈ ${exactCompat} ÷ ${divisor}`,
    answerType: 'number',
    expectedValue: q,
    expectedDisplay: `${q}`,
    strategyNote: `Números compatibles: cambia ${dividend} por ${exactCompat}, que es múltiplo exacto de ${divisor}.`,
    choices: buildNumericChoices(q, [q - 10, q + 10, q * 2], rng),
    hints: [
      `Busca un múltiplo de ${divisor} muy cercano a ${dividend}: ${exactCompat}.`,
      `Divide mentalmente ${exactCompat} ÷ ${divisor}.`,
    ],
    explanation: `Como ${dividend} ≈ ${exactCompat} y ${exactCompat} ÷ ${divisor} = ${q}, el cociente aproximado es ${q}.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Números compatibles · División mental',
      datos: [`Dividendo: ${dividend} ≈ ${exactCompat}`, `Divisor: ${divisor}`],
      incognita: 'Cociente estimado',
      estrategia: 'Sustituir por un múltiplo exacto cercano',
    },
  };
}

// 9. M10 Constructores: Gráficas Reales, Crecimiento y Dependencia
function generateGraficasRealesCrecimiento(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const speed = pick([15, 20, 25, 30], rng);
    const hours = randInt(2, 5, rng);
    const dist = speed * hours;
    return {
      id: makeId('graficas-reales-crecimiento', rng),
      topicId: 'graficas-reales-crecimiento',
      difficulty,
      prompt: `En una gráfica distancia-tiempo, una ciclista pasa de 0 km a ${dist} km en ${hours} horas a ritmo constante. ¿Cuál es su tasa de crecimiento (velocidad media) en km/h?`,
      expression: `Δd / Δt = ${dist} / ${hours}`,
      answerType: 'number',
      expectedValue: speed,
      expectedDisplay: `${speed}`,
      unit: 'km/h',
      choices: buildNumericChoices(speed, [dist, speed + 5, speed - 5], rng),
      hints: [
        `La tasa de cambio en una recta es variación vertical (distancia) dividida entre variación horizontal (tiempo).`,
        `Divide ${dist} ÷ ${hours}.`,
      ],
      explanation: `Velocidad media = ${dist} km ÷ ${hours} h = ${speed} km/h (pendiente de la recta).`,
      visual: {
        kind: 'cartesian-line',
        m: Math.min(4, Math.max(1, Math.round(speed / 10))),
        b: 0,
        highlightX: hours,
      },
    };
  }

  if (difficulty === 'intermedio') {
    const x1 = randInt(1, 3, rng);
    const x2 = x1 + randInt(2, 4, rng);
    const slope = randInt(2, 6, rng);
    const y1 = randInt(4, 10, rng);
    const y2 = y1 + slope * (x2 - x1);
    return {
      id: makeId('graficas-reales-crecimiento', rng),
      topicId: 'graficas-reales-crecimiento',
      difficulty,
      prompt: `Una gráfica lineal pasa por los puntos (${x1}, ${y1}) y (${x2}, ${y2}). ¿Cuál es su tasa de variación media (pendiente)?`,
      expression: `m = (${y2} − ${y1}) / (${x2} − ${x1})`,
      answerType: 'number',
      expectedValue: slope,
      expectedDisplay: `${slope}`,
      choices: buildNumericChoices(slope, [y2 - y1, x2 - x1, slope + 1], rng),
      hints: [
        `Resta las ordenadas: Δy = ${y2} − ${y1} = ${y2 - y1}.`,
        `Divide Δy entre Δx = ${x2} − ${x1} = ${x2 - x1}.`,
      ],
      explanation: `m = (${y2} − ${y1}) / (${x2} − ${x1}) = ${y2 - y1} / ${x2 - x1} = ${slope}.`,
      visual: {
        kind: 'cartesian-line',
        m: Math.min(4, slope),
        b: 1,
        highlightX: x2,
      },
    };
  }

  // desafio: Compare two linear tariff plans (break-even point)
  const fixedA = pick([10, 12, 16, 20], rng);
  const perUnitA = randInt(2, 4, rng);
  const perUnitB = perUnitA + pick([2, 4], rng);
  const breakEven = fixedA / (perUnitB - perUnitA);
  return {
    id: makeId('graficas-reales-crecimiento', rng),
    topicId: 'graficas-reales-crecimiento',
    difficulty,
    prompt: `Dos tarifas de alquiler se representan como rectas: Plan A cuesta ${fixedA} € fijos + ${perUnitA} €/hora; Plan B cuesta ${perUnitB} €/hora sin cuota fija. ¿A cuántas horas cuestan exactamente lo mismo?`,
    expression: `${fixedA} + ${perUnitA}x = ${perUnitB}x`,
    answerType: 'number',
    expectedValue: breakEven,
    expectedDisplay: `${breakEven}`,
    unit: 'horas',
    choices: buildNumericChoices(breakEven, [fixedA / perUnitA, breakEven + 2, breakEven - 1], rng),
    hints: [
      `Iguala ambas funciones: ${fixedA} + ${perUnitA}x = ${perUnitB}x.`,
      `Resta ${perUnitA}x en ambos lados: ${fixedA} = ${perUnitB - perUnitA}x.`,
    ],
    explanation: `El punto de corte ocurre cuando ${fixedA} = (${perUnitB} − ${perUnitA})x → x = ${fixedA} ÷ ${perUnitB - perUnitA} = ${breakEven} horas.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Intersección de dos gráficas lineales',
      datos: [`Plan A: y = ${fixedA} + ${perUnitA}x`, `Plan B: y = ${perUnitB}x`],
      incognita: 'Horas donde Plan A = Plan B',
      estrategia: 'Igualar las dos expresiones y despejar x',
    },
  };
}

// 10. M17 Constructores: Criptografía, Torres de Hanói y Juegos de Estrategia
function generateCriptografiaJuegosEstrategia(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const n = pick([3, 4, 5], rng);
    const moves = Math.pow(2, n) - 1;
    return {
      id: makeId('criptografia-juegos-estrategia', rng),
      topicId: 'criptografia-juegos-estrategia',
      difficulty,
      prompt: `En las Torres de Hanói el número mínimo de movimientos para n discos es 2ⁿ − 1. ¿Cuántos movimientos mínimos se necesitan para trasladar ${n} discos?`,
      expression: `2^${n} − 1 = ?`,
      answerType: 'number',
      expectedValue: moves,
      expectedDisplay: `${moves}`,
      unit: 'movimientos',
      choices: buildNumericChoices(moves, [Math.pow(2, n), n * 2 + 1, moves - 2], rng),
      hints: [
        `Calcula primero la potencia 2^${n} multiplicando 2 por sí mismo ${n} veces.`,
        `2^${n} = ${Math.pow(2, n)}; ahora resta 1.`,
      ],
      explanation: `2^${n} − 1 = ${Math.pow(2, n)} − 1 = ${moves} movimientos mínimos.`,
      visual: {
        kind: 'power-square',
        a: 2,
        b: n,
        mode: 'power',
        label: `Hanói: 2^${n} − 1`,
      },
    };
  }

  if (difficulty === 'intermedio') {
    // Caesar cipher position modular arithmetic (A=1..Z=26)
    const pos = randInt(15, 22, rng);
    const shift = randInt(6, 10, rng);
    const raw = pos + shift;
    const wrapped = raw > 26 ? raw - 26 : raw;
    return {
      id: makeId('criptografia-juegos-estrategia', rng),
      topicId: 'criptografia-juegos-estrategia',
      difficulty,
      prompt: `En un cifrado César circular (alfabeto de 26 letras numeradas del 1 al 26), una letra está en la posición ${pos} y se desplaza +${shift} lugares (después del 26 vuelve al 1). ¿En qué posición queda?`,
      expression: `(${pos} + ${shift}) en reloj de 26`,
      answerType: 'number',
      expectedValue: wrapped,
      expectedDisplay: `${wrapped}`,
      choices: buildNumericChoices(wrapped, [raw, wrapped + 1, Math.max(1, pos - shift)], rng),
      hints: [
        `Suma ${pos} + ${shift} = ${raw}.`,
        raw > 26 ? `Como supera 26, da la vuelta restando 26: ${raw} − 26.` : `Como no supera 26, se queda en ${raw}.`,
      ],
      explanation: `${pos} + ${shift} = ${raw}${raw > 26 ? ` → ${raw} − 26 = ${wrapped}` : ''}. Así funciona la aritmética modular en criptografía.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Cifrado César · Aritmética modular (26)',
        datos: [`Posición inicial: ${pos}`, `Desplazamiento: +${shift}`, `Ciclo del alfabeto: 26`],
        incognita: 'Nueva posición cifrada',
        estrategia: 'Sumar y restar 26 si se sobrepasa el final',
      },
    };
  }

  // desafio: Winning move in subtraction game (take 1, 2, or 3 stones; last stone wins → leave multiple of 4)
  const mult4 = randInt(3, 6, rng);
  const rem = randInt(1, 3, rng);
  const stones = mult4 * 4 + rem;
  return {
    id: makeId('criptografia-juegos-estrategia', rng),
    topicId: 'criptografia-juegos-estrategia',
    difficulty,
    prompt: `Juego de estrategia: hay ${stones} piedras y por turnos cada jugador retira 1, 2 o 3 piedras. Gana quien retire la última. ¿Cuántas piedras debes quitar ahora para dejar un múltiplo de 4 y asegurar la victoria?`,
    expression: `${stones} − ? = múltiplo de 4`,
    answerType: 'number',
    expectedValue: rem,
    expectedDisplay: `${rem}`,
    unit: 'piedras',
    choices: buildNumericChoices(rem, [1, 2, 3, 4], rng),
    hints: [
      `Si dejas a tu rival un múltiplo de 4 (4, 8, 12, 16...), a cada jugada suya k puedes responder con 4 − k.`,
      `Divide ${stones} ÷ 4 y mira cuál es el resto.`,
    ],
    explanation: `El múltiplo de 4 más cercano por debajo de ${stones} es ${mult4 * 4}. Quitando ${rem} piedra${rem === 1 ? '' : 's'} aseguras la estrategia ganadora.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Teoría de juegos · Estrategia ganadora',
      datos: [`Piedras actuales: ${stones}`, 'Jugadas permitidas: 1, 2 o 3', 'Posiciones ganadoras: múltiplos de 4'],
      incognita: 'Jugada ganadora ahora',
      estrategia: 'Calcular el resto al dividir entre 4',
    },
  };
}

// 11. M18 Constructores: Modelos en Ciencia, Consumo y Ecología
function generateModelosCienciaEcologia(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const vol = pick([20, 25, 40, 50], rng);
    const density = pick([2, 3, 4, 8], rng);
    const mass = vol * density;
    return {
      id: makeId('modelos-ciencia-ecologia', rng),
      topicId: 'modelos-ciencia-ecologia',
      difficulty,
      prompt: `En el laboratorio de ciencias, un bloque metálico tiene una masa de ${mass} g y un volumen de ${vol} cm³. ¿Cuál es su densidad (d = m ÷ V) en g/cm³?`,
      expression: `d = ${mass} g ÷ ${vol} cm³`,
      answerType: 'number',
      expectedValue: density,
      expectedDisplay: `${density}`,
      unit: 'g/cm³',
      choices: buildNumericChoices(density, [mass - vol, density * 2, density + 1], rng),
      hints: [
        `La densidad relaciona masa por cada unidad de volumen: d = masa ÷ volumen.`,
        `Divide ${mass} ÷ ${vol}.`,
      ],
      explanation: `d = ${mass} ÷ ${vol} = ${density} g/cm³.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Modelo físico · Densidad',
        datos: [`Masa (m) = ${mass} g`, `Volumen (V) = ${vol} cm³`],
        incognita: 'Densidad (g/cm³)',
        estrategia: 'Dividir masa entre volumen',
      },
    };
  }

  if (difficulty === 'intermedio') {
    const litersSavedPerDay = pick([12, 15, 20, 25], rng);
    const days = 30;
    const total = litersSavedPerDay * days;
    return {
      id: makeId('modelos-ciencia-ecologia', rng),
      topicId: 'modelos-ciencia-ecologia',
      difficulty,
      prompt: `Instalar un aireador en un grifo ahorra ${litersSavedPerDay} litros de agua cada día. ¿Cuántos litros ahorra en un mes de ${days} días?`,
      expression: `${litersSavedPerDay} L/día × ${days} días`,
      answerType: 'number',
      expectedValue: total,
      expectedDisplay: `${total}`,
      unit: 'L',
      choices: buildNumericChoices(total, [litersSavedPerDay * 10, total + 100, total - 50], rng),
      hints: [
        `Multiplica el ahorro diario (${litersSavedPerDay} L) por 3 y añade un cero (×30).`,
        `${litersSavedPerDay} × 3 = ${litersSavedPerDay * 3} → ×10 = ${total}.`,
      ],
      explanation: `Ahorro mensual = ${litersSavedPerDay} × ${days} = ${total} litros de agua.`,
      visual: {
        kind: 'ratio-bar',
        partA: litersSavedPerDay,
        partB: total,
        labelA: '1 día',
        labelB: '30 días',
      },
    };
  }

  // desafio: Energy model (kWh = kW * hours * days)
  const watts = pick([200, 400, 500, 600], rng);
  const hoursPerDay = pick([3, 4, 5], rng);
  const days = 10;
  const kwh = (watts / 1000) * hoursPerDay * days;
  return {
    id: makeId('modelos-ciencia-ecologia', rng),
    topicId: 'modelos-ciencia-ecologia',
    difficulty,
    prompt: `Un panel solar genera ${watts} W (es decir, ${watts / 1000} kW) durante ${hoursPerDay} horas al día. ¿Cuántos kWh produce en ${days} días?`,
    expression: `${watts / 1000} kW × ${hoursPerDay} h × ${days} días`,
    answerType: 'number',
    expectedValue: kwh,
    expectedDisplay: formatCleanNumber(kwh, 1),
    unit: 'kWh',
    choices: buildNumericChoices(kwh, [watts * hoursPerDay, kwh * 2, kwh + 4], rng),
    hints: [
      `Primero multiplica potencia en kW (${watts / 1000}) por ${days} días → ${watts / 100} kW·días.`,
      `Ahora multiplica por ${hoursPerDay} horas/día.`,
    ],
    explanation: `Energía = ${watts / 1000} kW × ${hoursPerDay} h/día × ${days} días = ${formatCleanNumber(kwh, 1)} kWh.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Modelo energético · Energía solar',
      datos: [`Potencia: ${watts} W = ${watts / 1000} kW`, `Horas/día: ${hoursPerDay} h`, `Periodo: ${days} días`],
      incognita: 'Energía total (kWh)',
      estrategia: 'Convertir W a kW y multiplicar por tiempo total',
    },
  };
}

// 12. M01 Estrategas: Notación Científica y Grandes Magnitudes
function generateNotacionCientificaMagnitudes(difficulty: Difficulty, rng: RngFn): MathProblem {
  if (difficulty === 'inicial') {
    const mantissa = pick([2, 3, 4, 5, 6, 7], rng);
    const exp = randInt(3, 5, rng);
    const val = mantissa * Math.pow(10, exp);
    return {
      id: makeId('notacion-cientifica-magnitudes', rng),
      topicId: 'notacion-cientifica-magnitudes',
      difficulty,
      prompt: `Expresa el número científico ${mantissa} × 10^${exp} en notación decimal estándar:`,
      expression: `${mantissa} × 10^${exp}`,
      answerType: 'number',
      expectedValue: val,
      expectedDisplay: `${val}`,
      choices: buildNumericChoices(val, [val / 10, val * 10, mantissa * exp * 10], rng),
      hints: [
        `El exponente ${exp} indica cuántos ceros (o saltos de coma a la derecha) acompañan al ${mantissa}.`,
        `Escribe ${mantissa} seguido de ${exp} ceros.`,
      ],
      explanation: `${mantissa} × 10^${exp} = ${val}.`,
      visual: {
        kind: 'power-square',
        a: 10,
        b: exp,
        mode: 'power',
        label: `${mantissa} × 10^${exp}`,
      },
    };
  }

  if (difficulty === 'intermedio') {
    const a = pick([2, 3, 4], rng);
    const b = pick([2, 3], rng);
    const e1 = randInt(3, 6, rng);
    const e2 = randInt(2, 5, rng);
    const sumExp = e1 + e2;
    return {
      id: makeId('notacion-cientifica-magnitudes', rng),
      topicId: 'notacion-cientifica-magnitudes',
      difficulty,
      prompt: `Al multiplicar (${a} × 10^${e1}) · (${b} × 10^${e2}) se obtiene ${a * b} × 10ⁿ. ¿Cuál es el valor del exponente n?`,
      expression: `10^${e1} · 10^${e2} = 10ⁿ`,
      answerType: 'number',
      expectedValue: sumExp,
      expectedDisplay: `${sumExp}`,
      choices: buildNumericChoices(sumExp, [e1 * e2, Math.abs(e1 - e2), sumExp + 1], rng),
      hints: [
        `Al multiplicar potencias de la misma base 10, los exponentes se suman.`,
        `Suma ${e1} + ${e2}.`,
      ],
      explanation: `(${a}·${b}) × 10^(${e1}+${e2}) = ${a * b} × 10^${sumExp}, luego n = ${sumExp}.`,
      visual: {
        kind: 'word-problem',
        contextLabel: 'Producto en notación científica',
        datos: [`Factor 1: ${a} × 10^${e1}`, `Factor 2: ${b} × 10^${e2}`],
        incognita: 'Exponente n de 10ⁿ',
        estrategia: 'Sumar los exponentes de base 10',
      },
    };
  }

  // desafio: Division of scientific notation orders of magnitude
  const coef = pick([6, 8, 9], rng);
  const div = coef === 9 ? 3 : 2;
  const eTop = randInt(7, 10, rng);
  const eBot = randInt(3, 5, rng);
  const ansExp = eTop - eBot;
  return {
    id: makeId('notacion-cientifica-magnitudes', rng),
    topicId: 'notacion-cientifica-magnitudes',
    difficulty,
    prompt: `Al dividir (${coef} × 10^${eTop}) ÷ (${div} × 10^${eBot}) resulta ${coef / div} × 10ⁿ. ¿Cuál es el exponente n?`,
    expression: `(${coef} × 10^${eTop}) ÷ (${div} × 10^${eBot})`,
    answerType: 'number',
    expectedValue: ansExp,
    expectedDisplay: `${ansExp}`,
    choices: buildNumericChoices(ansExp, [eTop + eBot, ansExp + 1, ansExp - 1], rng),
    hints: [
      `Al dividir potencias de base 10, se resta el exponente del denominador al del numerador.`,
      `Calcula ${eTop} − ${eBot}.`,
    ],
    explanation: `(${coef}÷${div}) × 10^(${eTop}−${eBot}) = ${coef / div} × 10^${ansExp}, así que n = ${ansExp}.`,
    visual: {
      kind: 'word-problem',
      contextLabel: 'Cociente de grandes magnitudes',
      datos: [`Numerador: ${coef} × 10^${eTop}`, `Denominador: ${div} × 10^${eBot}`],
      incognita: 'Exponente resultante n',
      estrategia: 'Dividir mantisas y restar exponentes',
    },
  };
}

// 13. M03 Estrategas: Cálculo Mental con Porcentajes, Fracciones y Decimales
function generateCalculoMentalPorcentajesDecimales(difficulty: Difficulty, rng: RngFn): MathProblem {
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
function generateEscalasMapasNoProporcional(difficulty: Difficulty, rng: RngFn): MathProblem {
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
function generateGraficosEnganososVariabilidad(difficulty: Difficulty, rng: RngFn): MathProblem {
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
function generateDemostracionesContraejemplos(difficulty: Difficulty, rng: RngFn): MathProblem {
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
function generateEstrategiasInvariantesProblemas(difficulty: Difficulty, rng: RngFn): MathProblem {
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
function generateInteresCompuestoDecisiones(difficulty: Difficulty, rng: RngFn): MathProblem {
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
function generateLogicaBooleanaAlgoritmos(difficulty: Difficulty, rng: RngFn): MathProblem {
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
function generateGrafosParadojasOlimpiada(difficulty: Difficulty, rng: RngFn): MathProblem {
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
function generateTrucosCalculoMagico(difficulty: Difficulty, rng: RngFn): MathProblem {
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
function generateArquitecturaPerimetrosPlanos(difficulty: Difficulty, rng: RngFn): MathProblem {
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
function generateGeometriaTeselacionesMovimientos(difficulty: Difficulty, rng: RngFn): MathProblem {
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
function generateEstrategiaJuegosDecisiones(difficulty: Difficulty, rng: RngFn): MathProblem {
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
