import { Difficulty } from './curriculum';
import { MathProblem, RngFn, buildFractionChoices, buildNumericChoices, formatCleanNumber, formatFraction, makeId, pick, randInt } from './problemCore';

// 1. M05 Exploradores: Razones, Recetas y Tablas
export function generateRazonesRecetasTablas(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateTablasGraficasCambio(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateAzarSucesosExperimentos(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateLogicaVisualPatrones(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateDineroAhorroPresupuesto(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateAlgoritmosBuclesPasos(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateModelizacionCotidianaViajes(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateEstimacionCalculoAproximado(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateGraficasRealesCrecimiento(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateCriptografiaJuegosEstrategia(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateModelosCienciaEcologia(difficulty: Difficulty, rng: RngFn): MathProblem {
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
export function generateNotacionCientificaMagnitudes(difficulty: Difficulty, rng: RngFn): MathProblem {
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
