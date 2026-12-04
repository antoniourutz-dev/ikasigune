import { AgeTrackId, TopicId } from './curriculum';

export type ActivityFormatId =
  | 'multi-select'
  | 'order-items'
  | 'classify-buckets'
  | 'match-pairs'
  | 'order-steps'
  | 'spot-error'
  | 'choose-strategy'
  | 'special-problem';

export interface ActivityFormatMeta {
  id: ActivityFormatId;
  label: string;
  shortLabel: string;
  pedagogicalGoal: string;
}

export const ACTIVITY_FORMATS: ActivityFormatMeta[] = [
  {
    id: 'multi-select',
    label: 'Selección múltiple',
    shortLabel: 'Multi-selección',
    pedagogicalGoal: 'Reconocer propiedades y equivalencias identificando todas las respuestas válidas.',
  },
  {
    id: 'order-items',
    label: 'Ordenar elementos',
    shortLabel: 'Ordenar',
    pedagogicalGoal: 'Comparar magnitudes, fracciones, enteros o decimales de menor a mayor.',
  },
  {
    id: 'classify-buckets',
    label: 'Clasificar objetos',
    shortLabel: 'Clasificar',
    pedagogicalGoal: 'Agrupar números, ángulos, sucesos o relaciones según criterios matemáticos.',
  },
  {
    id: 'match-pairs',
    label: 'Emparejar conceptos',
    shortLabel: 'Emparejar',
    pedagogicalGoal: 'Conectar representaciones equivalentes (fracción↔% o frase↔álgebra).',
  },
  {
    id: 'order-steps',
    label: 'Ordenar pasos de resolución',
    shortLabel: 'Ordenar pasos',
    pedagogicalGoal: 'Estructurar procedimientos lógicos, algoritmos y demostraciones paso a paso.',
  },
  {
    id: 'spot-error',
    label: 'Detectar y corregir errores',
    shortLabel: 'Detectar error',
    pedagogicalGoal: 'Analizar razonamientos ajenos, detectar fallos conceptuales y justificar la corrección.',
  },
  {
    id: 'choose-strategy',
    label: 'Elegir estrategia mental',
    shortLabel: 'Estrategia',
    pedagogicalGoal: 'Seleccionar el atajo de cálculo mental más eficiente sin presión de cronómetro.',
  },
  {
    id: 'special-problem',
    label: 'Problemas especiales y crear',
    shortLabel: 'Problemas M14',
    pedagogicalGoal: 'Distinguir datos insuficientes, varias soluciones o problemas imposibles y formular preguntas.',
  },
];

export type InteractiveActivity =
  | {
      id: string;
      format: 'multi-select';
      trackId: AgeTrackId;
      topicId: TopicId;
      title: string;
      prompt: string;
      options: string[];
      correctIndices: number[];
      explanation: string;
      hint: string;
    }
  | {
      id: string;
      format: 'order-items';
      trackId: AgeTrackId;
      topicId: TopicId;
      title: string;
      prompt: string;
      initialItems: string[];
      correctOrder: string[];
      explanation: string;
      hint: string;
    }
  | {
      id: string;
      format: 'classify-buckets';
      trackId: AgeTrackId;
      topicId: TopicId;
      title: string;
      prompt: string;
      buckets: [string, string];
      items: { id: string; label: string; correctBucket: 0 | 1 }[];
      explanation: string;
      hint: string;
    }
  | {
      id: string;
      format: 'match-pairs';
      trackId: AgeTrackId;
      topicId: TopicId;
      title: string;
      prompt: string;
      pairs: { left: string; right: string }[];
      explanation: string;
      hint: string;
    }
  | {
      id: string;
      format: 'order-steps';
      trackId: AgeTrackId;
      topicId: TopicId;
      title: string;
      prompt: string;
      initialSteps: string[];
      correctOrder: string[];
      explanation: string;
      hint: string;
    }
  | {
      id: string;
      format: 'spot-error';
      trackId: AgeTrackId;
      topicId: TopicId;
      title: string;
      prompt: string;
      studentWorkSteps: string[];
      errorStepIndex: number;
      correctionOptions: string[];
      correctCorrectionIndex: number;
      explanation: string;
      hint: string;
    }
  | {
      id: string;
      format: 'choose-strategy';
      trackId: AgeTrackId;
      topicId: TopicId;
      title: string;
      prompt: string;
      expression: string;
      strategies: { label: string; detail: string; isMostEfficient: boolean }[];
      explanation: string;
      hint: string;
    }
  | {
      id: string;
      format: 'special-problem';
      trackId: AgeTrackId;
      topicId: TopicId;
      title: string;
      problemType: 'datos-insuficientes' | 'sin-solucion' | 'varias-soluciones' | 'crear-problema';
      prompt: string;
      givenData: string[];
      question: string;
      options: string[];
      correctIndex: number;
      explanation: string;
      hint: string;
    };

export const INTERACTIVE_ACTIVITY_BANK: InteractiveActivity[] = [
  // 1. MULTI-SELECT
  {
    id: 'act-ms-equiv',
    format: 'multi-select',
    trackId: 'exploradores',
    topicId: 'fracciones-porciones',
    title: 'Cazador de fracciones equivalentes',
    prompt: 'Marca TODAS las fracciones que representan exactamente la misma cantidad que 2/3:',
    options: ['4/6', '3/4', '6/9', '20/30', '5/6'],
    correctIndices: [0, 2, 3],
    hint: 'Multiplica numerador y denominador de 2/3 por el mismo número (×2, ×3, ×10).',
    explanation: '4/6 (×2), 6/9 (×3) y 20/30 (×10) son equivalentes a 2/3; en cambio 3/4 y 5/6 representan cantidades mayores.',
  },
  {
    id: 'act-ms-mult6',
    format: 'multi-select',
    trackId: 'exploradores',
    topicId: 'multiplos-divisores',
    title: 'Filtro de divisibilidad por 6',
    prompt: 'Un número es múltiplo de 6 cuando es divisible por 2 y por 3 a la vez. Marca TODOS los múltiplos de 6:',
    options: ['18', '21', '30', '42', '50'],
    correctIndices: [0, 2, 3],
    hint: 'Descarta primero los impares (como 21) y comprueba si la suma de cifras es múltiplo de 3.',
    explanation: '18 (6×3), 30 (6×5) y 42 (6×7) son pares y sus cifras suman múltiplos de 3.',
  },
  {
    id: 'act-ms-primos',
    format: 'multi-select',
    trackId: 'constructores',
    topicId: 'mcd-mcm-primos',
    title: 'Identificación de números primos',
    prompt: 'Recuerda: un número primo tiene exactamente dos divisores (1 y él mismo). Marca TODOS los primos:',
    options: ['2', '9', '13', '21', '29'],
    correctIndices: [0, 2, 4],
    hint: '¡Ojo! El 2 es el único número primo par. Comprueba si 9 y 21 están en la tabla del 3.',
    explanation: '2, 13 y 29 son primos. En cambio 9 = 3×3 y 21 = 3×7 son compuestos.',
  },
  // 2. ORDER ITEMS
  {
    id: 'act-ord-enteros',
    format: 'order-items',
    trackId: 'constructores',
    topicId: 'enteros-recta',
    title: 'Termómetro polar de menor a mayor',
    prompt: 'Ordena estas temperaturas de la MÁS FRÍA (menor) a la MÁS CÁLIDA (mayor):',
    initialItems: ['+2 °C', '−7 °C', '0 °C', '−3 °C', '+5 °C'],
    correctOrder: ['−7 °C', '−3 °C', '0 °C', '+2 °C', '+5 °C'],
    hint: 'En los negativos, cuanto más lejos del cero hacia la izquierda, más frío (menor) es el número.',
    explanation: 'En la recta numérica de izquierda a derecha: −7 < −3 < 0 < +2 < +5.',
  },
  {
    id: 'act-ord-frac',
    format: 'order-items',
    trackId: 'exploradores',
    topicId: 'fracciones-porciones',
    title: 'De la porción más pequeña a la más grande',
    prompt: 'Ordena estas fracciones y decimales de MENOR a MAYOR:',
    initialItems: ['3/4', '1/4', '0,5', '1'],
    correctOrder: ['1/4', '0,5', '3/4', '1'],
    hint: 'Convierte todo a cuartos o a decimales: 1/4 = 0,25; 0,5 = 2/4; 3/4 = 0,75.',
    explanation: '0,25 (1/4) < 0,50 (1/2) < 0,75 (3/4) < 1.',
  },
  // 3. CLASSIFY BUCKETS
  {
    id: 'act-cls-prop',
    format: 'classify-buckets',
    trackId: 'constructores',
    topicId: 'razones-porcentajes',
    title: '¿Proporcional o NO proporcional?',
    prompt: 'Clasifica cada situación cotidiana según exista proporcionalidad directa o NO exista proporcionalidad:',
    buckets: ['Proporcionalidad directa', 'NO proporcional'],
    items: [
      { id: 'c1', label: 'Kilogramos de manzanas y precio total', correctBucket: 0 },
      { id: 'c2', label: 'Edad de una persona y su estatura', correctBucket: 1 },
      { id: 'c3', label: 'Número de entradas de cine y coste total', correctBucket: 0 },
      { id: 'c4', label: 'Lado de un cuadrado y su área (L²)', correctBucket: 1 },
    ],
    hint: 'Pregúntate: si duplico la primera magnitud, ¿se duplica SIEMPRE exactamente la segunda?',
    explanation: 'El precio por kg o entrada es lineal (doble cantidad = doble precio). La estatura no se duplica al doblar la edad y el área de un cuadrado se cuadruplica (×4), no se duplica.',
  },
  {
    id: 'act-cls-angulos',
    format: 'classify-buckets',
    trackId: 'exploradores',
    topicId: 'angulos-simetria',
    title: 'Clasificador de ángulos',
    prompt: 'Clasifica cada medida de ángulo en Agudo (< 90°) u Obtuso (> 90° y < 180°):',
    buckets: ['Ángulo agudo (< 90°)', 'Ángulo obtuso (90° a 180°)'],
    items: [
      { id: 'a1', label: '35°', correctBucket: 0 },
      { id: 'a2', label: '125°', correctBucket: 1 },
      { id: 'a3', label: '88°', correctBucket: 0 },
      { id: 'a4', label: '140°', correctBucket: 1 },
    ],
    hint: 'Compara cada medida con la esquina exacta de 90°.',
    explanation: '35° y 88° son menores que 90° (agudos); 125° y 140° superan 90° sin llegar a 180° (obtusos).',
  },
  // 4. MATCH PAIRS
  {
    id: 'act-match-fdp',
    format: 'match-pairs',
    trackId: 'exploradores',
    topicId: 'decimales-dinero',
    title: 'Traductor Fracción ↔ Porcentaje',
    prompt: 'Empareja cada fracción de la izquierda con su porcentaje equivalente de la derecha:',
    pairs: [
      { left: '1/2', right: '50%' },
      { left: '1/4', right: '25%' },
      { left: '3/4', right: '75%' },
      { left: '1/5', right: '20%' },
    ],
    hint: 'Recuerda que el porcentaje equivale a una fracción con denominador 100 (ej. 1/5 = 20/100 = 20%).',
    explanation: '1/2 = 50%, 1/4 = 25%, 3/4 = 75% y 1/5 = 20%. Dominar estas equivalencias agiliza todo el cálculo.',
  },
  {
    id: 'act-match-alg',
    format: 'match-pairs',
    trackId: 'constructores',
    topicId: 'lenguaje-algebraico',
    title: 'Diccionario Español ↔ Álgebra',
    prompt: 'Conecta cada frase cotidiana con la expresión algebraica correcta:',
    pairs: [
      { left: 'El doble de un número más 3', right: '2x + 3' },
      { left: 'La mitad de un número menos 4', right: 'x/2 − 4' },
      { left: 'El cuadrado de un número', right: 'x²' },
      { left: 'El triple de (un número más 1)', right: '3(x + 1)' },
    ],
    hint: 'Fíjate en los paréntesis: "el triple de (un número más 1)" multiplica a toda la suma.',
    explanation: 'Traducir al lenguaje algebraico permite transformar problemas verbales en ecuaciones resolubles.',
  },
  // 5. ORDER STEPS
  {
    id: 'act-steps-eq',
    format: 'order-steps',
    trackId: 'constructores',
    topicId: 'ecuaciones-balanza',
    title: 'Ordena los pasos del despeje',
    prompt: 'Ordena correctamente los 4 pasos para resolver y comprobar la ecuación 2x + 6 = 18:',
    initialSteps: [
      'Dividir ambos miembros entre 2 para obtener x = 6',
      'Comprobar sustituyendo: 2(6) + 6 = 18 ✓',
      'Partir de la igualdad equilibrada: 2x + 6 = 18',
      'Restar 6 en ambos platos para obtener 2x = 12',
    ],
    correctOrder: [
      'Partir de la igualdad equilibrada: 2x + 6 = 18',
      'Restar 6 en ambos platos para obtener 2x = 12',
      'Dividir ambos miembros entre 2 para obtener x = 6',
      'Comprobar sustituyendo: 2(6) + 6 = 18 ✓',
    ],
    hint: 'Primero quitas las pesas sueltas (+6), luego repartes entre las cajas (÷2) y siempre compruebas al final.',
    explanation: 'La secuencia lógica es: ecuación inicial → aislar 2x restando 6 → dividir entre 2 → verificar en la ecuación original.',
  },
  {
    id: 'act-steps-algo',
    format: 'order-steps',
    trackId: 'constructores',
    topicId: 'pensamiento-computacional',
    title: 'Ordena el algoritmo del robot',
    prompt: 'Ordena los pasos de este algoritmo para calcular la media de 3 notas sin errores:',
    initialSteps: [
      'Mostrar en pantalla el resultado de la media',
      'Leer las tres notas: a, b y c',
      'Dividir la suma total entre 3',
      'Calcular suma = a + b + c',
    ],
    correctOrder: [
      'Leer las tres notas: a, b y c',
      'Calcular suma = a + b + c',
      'Dividir la suma total entre 3',
      'Mostrar en pantalla el resultado de la media',
    ],
    hint: 'Todo algoritmo sigue el flujo: Entrada de datos → Proceso paso a paso → Salida.',
    explanation: 'Un algoritmo solo puede sumar tras leer los datos, y solo puede dividir tras obtener la suma total.',
  },
  // 6. SPOT ERROR
  {
    id: 'act-err-pemdas',
    format: 'spot-error',
    trackId: 'constructores',
    topicId: 'jerarquia-operaciones',
    title: 'Detective de errores: PEMDAS',
    prompt: 'Un alumno resolvió 5 + 3 × 4 así. Selecciona en qué paso cometió el error y cómo corregirlo:',
    studentWorkSteps: [
      'Paso 1: Expresión original → 5 + 3 × 4',
      'Paso 2: Sumó primero de izquierda a derecha → 8 × 4',
      'Paso 3: Multiplicó el resultado → 32',
    ],
    errorStepIndex: 1,
    correctionOptions: [
      'En el Paso 2 debía multiplicar primero 3 × 4 = 12 y luego sumar 5 + 12 = 17',
      'En el Paso 3 debía sumar 8 + 4 = 12',
      'No hay ningún error, 32 es correcto',
    ],
    correctCorrectionIndex: 0,
    hint: 'Recuerda quién tiene pase VIP: la multiplicación (×) siempre se ejecuta antes que la suma (+).',
    explanation: 'El error está en el Paso 2: por jerarquía de operaciones primero se calcula 3 × 4 = 12 y después 5 + 12 = 17.',
  },
  {
    id: 'act-err-ident',
    format: 'spot-error',
    trackId: 'estrategas',
    topicId: 'polinomios-identidades',
    title: 'Detective de errores: Identidad notable',
    prompt: 'Revisa este desarrollo de (x + 4)². ¿Dónde está el fallo conceptual y cuál es la corrección?',
    studentWorkSteps: [
      'Paso 1: Expresión → (x + 4)²',
      'Paso 2: Elevó cada sumando por separado → x² + 4²',
      'Paso 3: Simplificó → x² + 16',
    ],
    errorStepIndex: 1,
    correctionOptions: [
      'En el Paso 2 olvidó el doble producto 2·x·4 = 8x; el resultado correcto es x² + 8x + 16',
      'En el Paso 3 debía escribir 4² = 8',
      'Debía restar 16 en vez de sumar 16',
    ],
    correctCorrectionIndex: 0,
    hint: 'Comprueba con x = 1: (1 + 4)² = 25, pero 1² + 16 solo da 17. ¡Faltan 8!',
    explanation: 'Geométricamente (x + 4)² incluye dos rectángulos de área 4x, es decir +8x. Por eso (x + 4)² = x² + 8x + 16.',
  },
  // 7. CHOOSE STRATEGY (M03)
  {
    id: 'act-strat-comp',
    format: 'choose-strategy',
    trackId: 'exploradores',
    topicId: 'calculo-mental-estrategias',
    title: 'Elige la estrategia mental más inteligente',
    prompt: 'Sin cronómetro ni papel, ¿qué estrategia mental hace más fácil y segura esta multiplicación?',
    expression: '18 × 5',
    strategies: [
      {
        label: 'Doble y mitad: 9 × 10 = 90',
        detail: 'Partir 18 por la mitad (9) y duplicar 5 (10) mantiene el producto idéntico y lo deja instantáneo.',
        isMostEfficient: true,
      },
      {
        label: 'Sumar 18 cinco veces seguidas',
        detail: '18 + 18 + 18 + 18 + 18 exige muchas llevadas mentales y facilita despistes.',
        isMostEfficient: false,
      },
      {
        label: 'Aproximar a 20 × 10 = 200',
        detail: 'Cambia demasiado ambos factores y no da el resultado exacto.',
        isMostEfficient: false,
      },
    ],
    hint: 'Multiplicar por 5 es exactamente igual que multiplicar por 10 y dividir entre 2.',
    explanation: 'La estrategia de doble y mitad transforma 18 × 5 en (18 ÷ 2) × (5 × 2) = 9 × 10 = 90 con cero esfuerzo.',
  },
  {
    id: 'act-strat-add',
    format: 'choose-strategy',
    trackId: 'exploradores',
    topicId: 'calculo-mental-estrategias',
    title: 'Compensación en sumas mentales',
    prompt: '¿Qué estrategia mental evita llevadas difíciles al calcular esta suma?',
    expression: '198 + 65',
    strategies: [
      {
        label: 'Compensación: 200 + 63 = 263',
        detail: 'Pasas 2 unidades del 65 al 198 para redondearlo a 200 y sumas 200 + 63 de golpe.',
        isMostEfficient: true,
      },
      {
        label: 'Contar de 1 en 1 desde 198',
        detail: 'Muy lento y fácil perder la cuenta tras 65 pasos.',
        isMostEfficient: false,
      },
      {
        label: 'Redondear ambos a 200 + 70 = 270 y dejarlo así',
        detail: 'Solo sirve como estimación aproximada, pero no compensa los 7 añadidos.',
        isMostEfficient: false,
      },
    ],
    hint: 'Observa que 198 está a solo 2 unidades de 200.',
    explanation: 'Transferir 2 unidades de un sumando al otro conserva la suma total intacta: 198 + 65 = 200 + 63 = 263.',
  },
  // 8. SPECIAL PROBLEMS (M14: datos insuficientes, sin solución, varias soluciones)
  {
    id: 'act-spec-insuf',
    format: 'special-problem',
    trackId: 'exploradores',
    topicId: 'problemas-cotidianos',
    title: 'Problema especial M14: Detector de datos',
    problemType: 'datos-insuficientes',
    prompt: 'Lee atentamente este enunciado antes de lanzarte a calcular:',
    givenData: [
      'Lucía compró 4 cuadernos iguales y una mochila.',
      'Pagó con un billete de 50 € y le devolvieron 14 €.',
    ],
    question: '¿Cuánto costó cada cuaderno?',
    options: [
      'Cada cuaderno costó 9 € (36 ÷ 4)',
      'Faltan datos: sabemos que todo costó 36 €, pero no sabemos el precio de la mochila',
      'Cada cuaderno costó 14 €',
    ],
    correctIndex: 1,
    hint: 'Gasto total = 50 − 14 = 36 €. Ese dinero incluye TANTO los 4 cuadernos COMO la mochila.',
    explanation: '¡Gran ojo crítico! Aunque sabemos que 4 cuadernos + 1 mochila = 36 €, sin conocer el precio de la mochila existen infinitas combinaciones posibles: faltan datos.',
  },
  {
    id: 'act-spec-multi',
    format: 'special-problem',
    trackId: 'constructores',
    topicId: 'problemas-algebra-proporcion',
    title: 'Problema abierto M14: Múltiples soluciones',
    problemType: 'varias-soluciones',
    prompt: 'Analiza este problema de diseño de huertos rectangulares con lados enteros:',
    givenData: [
      'Un colegio tiene 20 metros exactos de valla para cerrar un huerto rectangular.',
      'La base y la altura deben ser números enteros en metros.',
    ],
    question: '¿Qué afirmación describe correctamente las soluciones posibles?',
    options: [
      'Solo existe un rectángulo posible (5 m × 5 m)',
      'Existen 5 rectángulos distintos (9×1, 8×2, 7×3, 6×4 y 5×5) porque base + altura = 10',
      'No tiene solución porque 20 no es divisible entre 3',
    ],
    correctIndex: 1,
    hint: 'El perímetro es 2·(base + altura) = 20, así que base + altura = 10.',
    explanation: 'Muchos problemas reales admiten varias soluciones válidas: todos los pares enteros que suman 10 sirven, y entre ellos 5×5 maximiza el área (25 m²).',
  },
  // EXPANDED BANK ACROSS ALL 8 FORMATS & NEW TOPICS (M01–M18)
  {
    id: 'act-ms-proportional',
    format: 'multi-select',
    trackId: 'estrategas',
    topicId: 'escalas-mapas-no-proporcional',
    title: 'Detector de situaciones NO proporcionales (M05)',
    prompt: 'Marca TODAS las situaciones que son proporcionales DIRECTAS (si duplicas x, se duplica y):',
    options: [
      'Coste de n kilos de manzanas a 2 €/kg sin cuota fija',
      'Tarifa de taxi: 4 € de bajada de bandera + 1,5 €/km',
      'Distancia recorrida a velocidad constante de 60 km/h',
      'Tiempo que tardan n pintores en pintar una misma fachada',
    ],
    correctIndices: [0, 2],
    hint: 'Haz la prueba del cero: para x = 0 debe dar y = 0, y al duplicar x debe duplicarse y.',
    explanation: 'Manzanas (y = 2x) y distancia a velocidad constante (d = 60t) son directas; el taxi tiene cuota fija (no proporcional) y los pintores siguen proporcionalidad inversa.',
  },
  {
    id: 'act-ord-sci',
    format: 'order-items',
    trackId: 'estrategas',
    topicId: 'notacion-cientifica-magnitudes',
    title: 'Ordena grandes magnitudes científicas (M01)',
    prompt: 'Ordena estos números en notación científica de MENOR a MAYOR:',
    initialItems: ['3 × 10⁵', '9 × 10³', '1,5 × 10⁶', '4 × 10⁴'],
    correctOrder: ['9 × 10³', '4 × 10⁴', '3 × 10⁵', '1,5 × 10⁶'],
    hint: 'Cuando la mantisa está entre 1 y 10, manda primero el exponente de 10.',
    explanation: 'Comparando exponentes: 10³ (9 000) < 10⁴ (40 000) < 10⁵ (300 000) < 10⁶ (1 500 000).',
  },
  {
    id: 'act-cls-azar',
    format: 'classify-buckets',
    trackId: 'exploradores',
    topicId: 'azar-sucesos-experimentos',
    title: 'Clasifica sucesos del azar (M12)',
    prompt: 'Al lanzar un dado normal de 6 caras (1 al 6), clasifica cada suceso:',
    buckets: ['Posible (0 < P ≤ 1)', 'Imposible (P = 0)'],
    items: [
      { id: 'd1', label: 'Sacar un número menor que 7', correctBucket: 0 },
      { id: 'd2', label: 'Sacar un 8', correctBucket: 1 },
      { id: 'd3', label: 'Sacar un número par', correctBucket: 0 },
      { id: 'd4', label: 'Sacar un número negativo', correctBucket: 1 },
    ],
    hint: 'Un dado clásico solo tiene los resultados {1, 2, 3, 4, 5, 6}.',
    explanation: 'Sacar < 7 es seguro (P = 1) y sacar par tiene P = 3/6; sacar 8 o un negativo no existe en el dado (P = 0).',
  },
  {
    id: 'act-mp-logic',
    format: 'match-pairs',
    trackId: 'estrategas',
    topicId: 'logica-booleana-algoritmos',
    title: 'Empareja concepto computacional y coste (M16)',
    prompt: 'Conecta cada concepto de informática matemática con su expresión equivalente:',
    pairs: [
      { left: 'Búsqueda binaria en 1 024 datos', right: '10 pasos (log₂ 1024)' },
      { left: 'Códigos posibles con 6 bits', right: '64 combinaciones (2⁶)' },
      { left: 'Torres de Hanói con 4 discos', right: '15 movimientos (2⁴ − 1)' },
      { left: 'Liga todos contra todos de 6 equipos', right: '15 partidos (6×5 ÷ 2)' },
    ],
    hint: 'Recuerda potencias de 2: 2⁴ = 16, 2⁶ = 64, 2¹⁰ = 1 024.',
    explanation: 'Conectar potencias de 2, logaritmos y combinatoria permite analizar algoritmos y grafos de forma exacta.',
  },
  {
    id: 'act-os-finance',
    format: 'order-steps',
    trackId: 'estrategas',
    topicId: 'interes-compuesto-decisiones',
    title: 'Ordena los pasos del interés compuesto (M15)',
    prompt: 'Ordena los pasos para calcular 1 000 € al 10% compuesto durante 2 años:',
    initialSteps: [
      'Aplicar el 10% del Año 2 sobre los 1 100 € → 1 210 €',
      'Identificar el capital inicial C₀ = 1 000 € y factor anual ×1,10',
      'Calcular el saldo tras el Año 1: 1 000 × 1,10 = 1 100 €',
      'Concluir que el beneficio total compuesto es 210 €',
    ],
    correctOrder: [
      'Identificar el capital inicial C₀ = 1 000 € y factor anual ×1,10',
      'Calcular el saldo tras el Año 1: 1 000 × 1,10 = 1 100 €',
      'Aplicar el 10% del Año 2 sobre los 1 100 € → 1 210 €',
      'Concluir que el beneficio total compuesto es 210 €',
    ],
    hint: 'Empieza siempre definiendo capital y tasa, luego Año 1, luego Año 2 y al final la conclusión.',
    explanation: 'En interés compuesto el segundo año se aplica sobre el saldo acumulado del primero (1 100 €), generando 110 € nuevos.',
  },
  {
    id: 'act-se-stats',
    format: 'spot-error',
    trackId: 'estrategas',
    topicId: 'graficos-enganosos-variabilidad',
    title: 'Caza el fallo en el análisis de datos (M11)',
    prompt: 'Un estudiante analiza los sueldos [10, 12, 12, 14, 102] y comete un error conceptual:',
    studentWorkSteps: [
      'Paso 1: Ordena los 5 datos de menor a mayor: 10, 12, 12, 14, 102.',
      'Paso 2: Calcula la media: (10 + 12 + 12 + 14 + 102) ÷ 5 = 30.',
      'Paso 3: Concluye que 30 es el valor más representativo porque es la media.',
    ],
    errorStepIndex: 2,
    correctionOptions: [
      'El dato extremo 102 distorsiona la media; la MEDIANA (12) representa mucho mejor al grupo.',
      'La media está mal sumada, debería dar 50.',
      'Los datos no debían ordenarse antes de calcular la mediana.',
    ],
    correctCorrectionIndex: 0,
    hint: 'Compara el valor 30 con las 4 primeras personas del grupo (10, 12, 12, 14).',
    explanation: '¡Exacto! Cuando existe un valor atípico extremo (102), la mediana (12) es resistente y describe la realidad típica mucho mejor que la media (30).',
  },
  {
    id: 'act-cs-pct',
    format: 'choose-strategy',
    trackId: 'estrategas',
    topicId: 'calculo-mental-porcentajes-decimales',
    title: 'Atajo mental de porcentajes (M03)',
    prompt: '¿Qué estrategia mental es más rápida y segura para calcular el 28% de 50 sin calculadora?',
    expression: '28% de 50',
    strategies: [
      {
        label: 'Multiplicar 28 × 50 en vertical y dividir entre 100',
        detail: '28 × 50 = 1 400 → ÷ 100 = 14',
        isMostEfficient: false,
      },
      {
        label: 'Simetría porcentual: girar a 50% de 28',
        detail: '28% de 50 = 50% de 28 = mitad de 28 = 14',
        isMostEfficient: true,
      },
      {
        label: 'Calcular el 1% de 50 y sumarlo 28 veces',
        detail: '0,5 + 0,5 + ... (28 veces)',
        isMostEfficient: false,
      },
    ],
    hint: 'Recuerda que a% de b siempre coincide con b% de a.',
    explanation: 'Girar el porcentaje convierte 28% de 50 en la mitad de 28 (= 14) en un solo paso mental.',
  },
  {
    id: 'act-spec-imposible',
    format: 'special-problem',
    trackId: 'exploradores',
    topicId: 'modelizacion-cotidiana-viajes',
    title: 'Problema especial M14/M18: Sin solución real',
    problemType: 'sin-solucion',
    prompt: 'Analiza si este problema de reparto tiene solución entera:',
    givenData: [
      'Tienes 15 monedas y quieres repartirlas en 2 huchas de modo que ambas reciban la MISMA cantidad exacta sin partir ninguna moneda.',
    ],
    question: '¿Qué ocurre al intentar resolverlo?',
    options: [
      'Cada hucha recibe 8 monedas exactas',
      'No tiene solución entera exacta porque 15 es impar (siempre sobrará 1 moneda)',
      'Faltan datos porque no sabemos el color de las huchas',
    ],
    correctIndex: 1,
    hint: 'Un número impar nunca es divisible exactamente entre 2.',
    explanation: 'Reconocer cuándo un problema no tiene solución entera (por paridad) es una destreza clave de modelización y lógica.',
  },
  // --- NUEVO MATERIAL AMPLIADO (12 actividades originales: 4 por etapa) ---
  {
    id: 'act-ms-multiplos-exploradores',
    format: 'multi-select',
    trackId: 'exploradores',
    topicId: 'multiplos-divisores',
    title: 'Detectives de múltiplos de 6',
    prompt: 'Selecciona TODOS los números que son múltiplos exactos de 6 (divisibles entre 2 y entre 3 a la vez):',
    options: ['18', '21', '30', '42', '28'],
    correctIndices: [0, 2, 3],
    hint: 'Un múltiplo de 6 tiene que ser par y además la suma de sus cifras debe estar en la tabla del 3.',
    explanation: '18 (6×3), 30 (6×5) y 42 (6×7) son pares y múltiplos de 3. En cambio 21 es impar y 28 no es divisible entre 3.',
  },
  {
    id: 'act-ord-medidas-exploradores',
    format: 'order-items',
    trackId: 'exploradores',
    topicId: 'medidas-unidades',
    title: 'Carrera de longitudes equivalentes',
    prompt: 'Ordena estas cuatro distancias de MENOR a MAYOR longitud real:',
    initialItems: ['1,2 m', '85 cm', '150 mm', '1 m y 5 cm'],
    correctOrder: ['150 mm', '85 cm', '1 m y 5 cm', '1,2 m'],
    hint: 'Pasa todo mentalmente a centímetros: 150 mm = 15 cm, 1 m y 5 cm = 105 cm y 1,2 m = 120 cm.',
    explanation: 'En centímetros quedan ordenadas claramente: 15 cm < 85 cm < 105 cm < 120 cm.',
  },
  {
    id: 'act-match-reloj-exploradores',
    format: 'match-pairs',
    trackId: 'exploradores',
    topicId: 'reloj-tiempo',
    title: 'Fracciones de hora en el reloj',
    prompt: 'Empareja cada expresión de tiempo con su duración exacta en minutos:',
    pairs: [
      { left: 'Un cuarto de hora', right: '15 minutos' },
      { left: 'Tres cuartos de hora', right: '45 minutos' },
      { left: 'Una hora y media', right: '90 minutos' },
      { left: 'Media hora menos 5 min', right: '25 minutos' },
    ],
    hint: 'Una hora son 60 minutos: divide 60 entre 4 para obtener un cuarto (= 15 min).',
    explanation: 'Dominar 15, 30, 45 y 90 minutos te permite calcular viajes y horarios mentalmente sin dudar.',
  },
  {
    id: 'act-strat-trucos-exploradores',
    format: 'choose-strategy',
    trackId: 'exploradores',
    topicId: 'trucos-calculo-magico',
    title: 'Multiplicar por 25 sin sudar',
    prompt: '¿Qué atajo mental calcula 25 × 16 con menos esfuerzo y menos riesgo de fallo?',
    expression: '25 × 16',
    strategies: [
      {
        label: 'Dividir 16 entre 4 y multiplicar por 100',
        detail: '25 × 16 = (25 × 4) × 4 = 100 × 4 = 400',
        isMostEfficient: true,
      },
      {
        label: 'Sumar 25 dieciséis veces seguidas',
        detail: '25 + 25 + 25 + ...',
        isMostEfficient: false,
      },
      {
        label: 'Hacer 20 × 10 + 5 × 6',
        detail: '200 + 30 = 230 (¡incompleto!)',
        isMostEfficient: false,
      },
    ],
    hint: 'Recuerda que 25 × 4 = 100, así que puedes descomponer 16 como 4 × 4.',
    explanation: 'Agrupar 25 × 4 = 100 convierte cualquier múltiplo de 4 por 25 en un cálculo instantáneo.',
  },
  {
    id: 'act-cls-proporcionalidad-constructores',
    format: 'classify-buckets',
    trackId: 'constructores',
    topicId: 'razones-porcentajes',
    title: '¿Proporcionalidad directa o inversa?',
    prompt: 'Clasifica cada situación cotidiana según si al duplicar la primera magnitud la segunda se duplica o se divide a la mitad:',
    buckets: ['Proporcionalidad directa', 'Proporcionalidad inversa'],
    items: [
      { id: 'prop-1', label: 'Kilos de naranjas y precio total a pagar', correctBucket: 0 },
      { id: 'prop-2', label: 'Velocidad del tren y tiempo en recorrer 300 km', correctBucket: 1 },
      { id: 'prop-3', label: 'Número de pintores y días en pintar un mural', correctBucket: 1 },
      { id: 'prop-4', label: 'Litros de agua y botellas iguales que llenas', correctBucket: 0 },
    ],
    hint: 'Pregúntate: si hay el DOBLE de la primera cantidad, ¿la segunda crece al doble (directa) o tarda la mitad (inversa)?',
    explanation: 'Más velocidad o más trabajadores reducen el tiempo (inversa), mientras que más kilos o litros suben el total al mismo ritmo (directa).',
  },
  {
    id: 'act-err-pemdas-constructores',
    format: 'spot-error',
    trackId: 'constructores',
    topicId: 'jerarquia-operaciones',
    title: 'Caza el error de signos y jerarquía',
    prompt: 'Un alumno resolvió 20 − 3 × (4 + 2). Detecta en qué paso rompió la jerarquía:',
    studentWorkSteps: [
      'Paso 1: Calculo el paréntesis → 4 + 2 = 6',
      'Paso 2: Resto primero 20 − 3 = 17',
      'Paso 3: Multiplico 17 × 6 = 102',
    ],
    errorStepIndex: 1,
    correctionOptions: [
      'En el paso 2 debía multiplicar primero 3 × 6 = 18 y luego restar 20 − 18 = 2',
      'En el paso 1 debía multiplicar 3 × 4 antes de sumar 2',
      'El resultado correcto es 20 − 6 = 14',
    ],
    correctCorrectionIndex: 0,
    hint: 'Tras resolver el paréntesis queda 20 − 3 × 6: la multiplicación siempre tiene prioridad sobre la resta.',
    explanation: 'El fallo clásico es operar de izquierda a derecha ignorando el producto: 20 − (3 × 6) = 20 − 18 = 2.',
  },
  {
    id: 'act-steps-ecuacion-constructores',
    format: 'order-steps',
    trackId: 'constructores',
    topicId: 'ecuaciones-balanza',
    title: 'Despeje limpio con paréntesis',
    prompt: 'Ordena los pasos para resolver la ecuación 2(x + 3) = 18 sin saltarte ninguno:',
    initialSteps: [
      'Dividir entre 2 ambos lados: x = 6',
      'Aplicar distributiva: 2x + 6 = 18',
      'Restar 6 en ambos lados: 2x = 12',
      'Comprobar en la original: 2(6 + 3) = 18 ✓',
    ],
    correctOrder: [
      'Aplicar distributiva: 2x + 6 = 18',
      'Restar 6 en ambos lados: 2x = 12',
      'Dividir entre 2 ambos lados: x = 6',
      'Comprobar en la original: 2(6 + 3) = 18 ✓',
    ],
    hint: 'Primero abre el paréntesis, luego aísla el término con x, divide por su coeficiente y verifica al final.',
    explanation: 'Mantener la balanza equilibrada en cada paso evita errores de signo y la comprobación final garantiza el 100%.',
  },
  {
    id: 'act-spec-descuento-constructores',
    format: 'special-problem',
    trackId: 'constructores',
    topicId: 'matematicas-financieras',
    title: 'Trampa real: ¿subir 20% y bajar 20% vuelve al principio?',
    problemType: 'varias-soluciones',
    prompt: 'Un videojuego cuesta 50 €. En noviembre sube un 20% y en rebajas de enero baja un 20% sobre el nuevo precio.',
    givenData: [
      'Precio inicial: 50 €',
      'Subida de noviembre: +20% → 60 €',
      'Rebaja de enero: −20% aplicado sobre 60 €',
    ],
    question: '¿Cuánto cuesta el videojuego en enero?',
    options: [
      '50 € exactos porque +20% y −20% se cancelan',
      '48 €, porque el 20% de descuento se calcula sobre 60 € (12 € menos)',
      '52 €, porque primero subió más de lo que bajó',
    ],
    correctIndex: 1,
    hint: 'Calcula el 20% de 60 €: son 12 €, no 10 €.',
    explanation: 'Los porcentajes encadenados se multiplican: 1,20 × 0,80 = 0,96 (siempre acaba un 4% más barato: 48 €).',
  },
  {
    id: 'act-ms-identidades-estrategas',
    format: 'multi-select',
    trackId: 'estrategas',
    topicId: 'polinomios-identidades',
    title: 'Radar de identidades notables',
    prompt: 'Marca TODAS las igualdades algebraicas que son matemáticamente verdaderas para cualquier valor de x:',
    options: [
      '(x + 4)² = x² + 8x + 16',
      '(x + 3)² = x² + 9',
      '(x − 5)(x + 5) = x² − 25',
      '(2x − 1)² = 4x² − 4x + 1',
      '(x − 2)² = x² − 4',
    ],
    correctIndices: [0, 2, 3],
    hint: 'Recuerda el doble producto 2ab en el cuadrado de una suma o resta, y que suma por diferencia sí da a² − b².',
    explanation: 'Las opciones 1, 3 y 4 aplican bien (a±b)² = a² ± 2ab + b² y (a−b)(a+b) = a² − b². Las otras olvidan el término cruzado.',
  },
  {
    id: 'act-ord-notacion-estrategas',
    format: 'order-items',
    trackId: 'estrategas',
    topicId: 'notacion-cientifica-magnitudes',
    title: 'Escala cósmica en notación científica',
    prompt: 'Ordena estas magnitudes científicas de la MÁS PEQUEÑA a la MÁS GRANDE:',
    initialItems: ['4,5 × 10⁴', '9,2 × 10⁻³', '1,8 × 10⁵', '3,1 × 10⁻²'],
    correctOrder: ['9,2 × 10⁻³', '3,1 × 10⁻²', '4,5 × 10⁴', '1,8 × 10⁵'],
    hint: 'Compara primero el exponente de 10: un exponente −3 (0,0092) es diez veces más pequeño que −2 (0,031).',
    explanation: 'El exponente manda el orden de magnitud: 10⁻³ < 10⁻² < 10⁴ < 10⁵.',
  },
  {
    id: 'act-err-cuadratica-estrategas',
    format: 'spot-error',
    trackId: 'estrategas',
    topicId: 'polinomios-identidades',
    title: 'El fallo más famoso del álgebra',
    prompt: 'Un estudiante desarrolla (x + 5)² − x² y obtiene 25. Encuentra el paso incorrecto:',
    studentWorkSteps: [
      'Paso 1: Escribe la expresión original (x + 5)² − x²',
      'Paso 2: Desarrolla (x + 5)² como x² + 25',
      'Paso 3: Cancela x² − x² y deja 25',
    ],
    errorStepIndex: 1,
    correctionOptions: [
      'En el paso 2 faltó el doble producto: (x + 5)² = x² + 10x + 25, así que el resultado es 10x + 25',
      'En el paso 3 no se puede restar x² − x²',
      'En el paso 2 debería dar x² + 5x + 10',
    ],
    correctCorrectionIndex: 0,
    hint: 'Comprueba con x = 1: (1 + 5)² − 1² = 36 − 1 = 35, no 25.',
    explanation: 'El cuadrado de una suma nunca reparte el exponente sin más: (x + 5)² = x² + 10x + 25.',
  },
  {
    id: 'act-match-funciones-estrategas',
    format: 'match-pairs',
    trackId: 'estrategas',
    topicId: 'funciones-cartesiano',
    title: 'Fórmula ↔ Comportamiento gráfico',
    prompt: 'Conecta cada función con la propiedad clave que ves instantáneamente en su gráfica:',
    pairs: [
      { left: 'y = 3x − 2', right: 'Recta creciente que corta el eje Y en −2' },
      { left: 'y = −2x + 5', right: 'Recta decreciente con pendiente −2' },
      { left: 'y = (x − 3)² + 1', right: 'Parábola abierta hacia arriba con vértice (3, 1)' },
      { left: 'y = −x² + 4', right: 'Parábola abierta hacia abajo con máximo en (0, 4)' },
    ],
    hint: 'En una recta y = mx + b, el signo de m indica si sube o baja; en y = a(x − h)² + k, el vértice es (h, k).',
    explanation: 'Leer pendiente, corte con Y y vértice directamente desde la fórmula permite predecir cualquier gráfica en segundos.',
  },
  // ── 6 nuevas actividades originales (2 Exploradores · 2 Constructores · 2 Estrategas) ──
  {
    id: 'act-cls-simetria-exploradores',
    format: 'classify-buckets',
    trackId: 'exploradores',
    topicId: 'angulos-simetria',
    title: 'Espejo mágico: ¿simétrica o no simétrica?',
    prompt: 'Clasifica cada figura o letra según si puedes doblarla por la mitad para que sus dos mitades coincidan exactamente:',
    buckets: ['Tiene eje de simetría', 'No tiene eje de simetría'],
    items: [
      { id: 'sim-1', label: 'Letra mayúscula A (eje vertical)', correctBucket: 0 },
      { id: 'sim-2', label: 'Letra mayúscula F', correctBucket: 1 },
      { id: 'sim-3', label: 'Un corazón perfecto', correctBucket: 0 },
      { id: 'sim-4', label: 'Letra mayúscula S', correctBucket: 1 },
    ],
    hint: 'Imagina doblar un papel por la mitad con tinta fresca: si al abrirlo queda igual, tiene eje de simetría.',
    explanation: 'La A y el corazón se pliegan en dos mitades espejo exactas; la F y la S no coinciden al doblarlas por ninguna recta.',
  },
  {
    id: 'act-err-fracciones-exploradores',
    format: 'spot-error',
    trackId: 'exploradores',
    topicId: 'fracciones-porciones',
    title: '¡Cuidado al sumar porciones de pizza!',
    prompt: 'Un explorador sumó 1/4 + 1/4 y obtuvo 2/8. Descubre exactamente en qué paso cometió el error:',
    studentWorkSteps: [
      'Paso 1: Dibuja dos pizzas divididas en 4 porciones iguales',
      'Paso 2: Suma los numeradores (1 + 1 = 2) y también suma los denominadores (4 + 4 = 8)',
      'Paso 3: Concluye que tiene 2/8 de pizza',
    ],
    errorStepIndex: 1,
    correctionOptions: [
      'En el paso 2 solo se suman los numeradores: el tamaño de cada porción sigue siendo cuartos (1/4 + 1/4 = 2/4 = 1/2)',
      'En el paso 1 debía cortar la pizza en 8 porciones desde el principio',
      'El resultado correcto es 1/8 porque las fracciones se dividen',
    ],
    correctCorrectionIndex: 0,
    hint: 'El denominador dice de qué tamaño es cada trozo: al juntar dos cuartos, los trozos siguen siendo cuartos.',
    explanation: '2/8 equivale a 1/4, ¡menos que dos cuartos! Al sumar fracciones con igual denominador, el denominador se mantiene: 2/4 = 1/2.',
  },
  {
    id: 'act-ms-primos-constructores',
    format: 'multi-select',
    trackId: 'constructores',
    topicId: 'mcd-mcm-primos',
    title: 'Detector de átomos numéricos (números primos)',
    prompt: 'Selecciona TODOS los números que son PRIMOS (solo divisibles entre 1 y sí mismos):',
    options: ['29', '39', '41', '51', '53'],
    correctIndices: [0, 2, 4],
    hint: 'Prueba la regla del 3 sumando las cifras: 3+9 = 12 y 5+1 = 6, así que ambos tienen un divisor escondido.',
    explanation: '29, 41 y 53 son primos auténticos. En cambio 39 = 3 × 13 y 51 = 3 × 17 son compuestos disfrazados.',
  },
  {
    id: 'act-match-enteros-constructores',
    format: 'match-pairs',
    trackId: 'constructores',
    topicId: 'enteros-recta',
    title: 'Ascensor térmico de números enteros',
    prompt: 'Une cada situación de temperatura o altura con la operación de enteros que la describe exactamente:',
    pairs: [
      { left: 'Estás a −4 °C y la temperatura sube 9 °C', right: '−4 + 9 = +5 °C' },
      { left: 'Estás en la planta 2 y bajas 6 plantas al sótano', right: '2 − 6 = −4' },
      { left: 'Debes 7 € y te perdonan una deuda de 4 €', right: '−7 − (−4) = −3 €' },
      { left: 'Bajas 3 metros cada segundo durante 4 segundos', right: '(−3) × 4 = −12 m' },
    ],
    hint: 'Restar una deuda (restar un negativo) te hace avanzar hacia la derecha: −(−4) = +4.',
    explanation: 'Traducir subidas, bajadas y deudas perdonadas a la recta numérica vuelve los signos completamente intuitivos.',
  },
  {
    id: 'act-cls-booleana-estrategas',
    format: 'classify-buckets',
    trackId: 'estrategas',
    topicId: 'logica-booleana-algoritmos',
    title: 'Simulador mental de puertas lógicas',
    prompt: 'Clasifica cada expresión booleana según si su salida final es VERDADERO (1) o FALSO (0):',
    buckets: ['Salida = 1 (Verdadero)', 'Salida = 0 (Falso)'],
    items: [
      { id: 'bool-act-1', label: '1 AND (NOT 0)', correctBucket: 0 },
      { id: 'bool-act-2', label: '1 XOR 1', correctBucket: 1 },
      { id: 'bool-act-3', label: '(0 OR 1) AND 1', correctBucket: 0 },
      { id: 'bool-act-4', label: 'NOT (1 OR 0)', correctBucket: 1 },
    ],
    hint: 'Resuelve siempre lo de dentro del paréntesis primero y recuerda: XOR solo da 1 cuando las entradas son distintas.',
    explanation: '1 AND 1 = 1 y (1) AND 1 = 1 dan salida 1; en cambio 1 XOR 1 = 0 y NOT(1) = 0 cierran la compuerta.',
  },
  {
    id: 'act-strat-pitagoras-estrategas',
    format: 'choose-strategy',
    trackId: 'estrategas',
    topicId: 'pitagoras-trigonometria',
    title: 'Ternas pitagóricas en 3 segundos',
    prompt: 'Un dron vuela 15 km al Este y 20 km al Norte. ¿Qué estrategia encuentra la diagonal directa más rápido sin calculadora?',
    expression: '√(15² + 20²)',
    strategies: [
      {
        label: 'Reconocer la terna 3–4–5 escalada por 5',
        detail: '15 = 3×5 y 20 = 4×5 → hipotenusa = 5×5 = 25 km',
        isMostEfficient: true,
      },
      {
        label: 'Sumar los dos catetos directamente',
        detail: '15 + 20 = 35 km (¡incorrecto, nunca es igual a la diagonal!)',
        isMostEfficient: false,
      },
      {
        label: 'Aproximar probando números al azar hasta acercarse a 625',
        detail: '22² = 484, 23² = 529, 24² = 576...',
        isMostEfficient: false,
      },
    ],
    hint: 'Divide ambos catetos entre 5: obtienes 3 y 4, ¡la terna pitagórica más famosa del universo!',
    explanation: 'Reconocer múltiplos de la terna 3–4–5 (como 6–8–10 o 15–20–25) ahorra cuentas largas y evita errores de cálculo.',
  },
];

export type ActivityVisualKind =
  | 'number-line'
  | 'area-split'
  | 'fraction-bars'
  | 'balance-scale'
  | 'pemdas-pyramid'
  | 'proportion-arrows'
  | 'graph-slope'
  | 'probability-wheel'
  | 'logic-check';

export interface ActivityOriginalInsight {
  analogyTitle: string;
  analogyStory: string;
  secretRule: string;
  visualKind: ActivityVisualKind;
}

export function getActivityOriginalInsight(
  activity: InteractiveActivity
): ActivityOriginalInsight {
  const topic = activity.topicId;

  if (topic === 'enteros-recta') {
    return {
      analogyTitle: 'El ascensor con sótanos y azotea',
      analogyStory:
        'Imagina la recta numérica como un rascacielos con planta 0 a nivel de calle: sumar te sube pisos y restar te baja hacia los sótanos negativos. ¡Quitar una deuda (− −) es como soltar un lastre y subir!',
      secretRule: 'Sumar avanza a la derecha; restar un negativo equivale a sumar.',
      visualKind: 'number-line',
    };
  }

  if (topic === 'polinomios-identidades' || topic === 'trucos-calculo-magico' || topic === 'calculo-mental-estrategias' || topic === 'tablas-multiplicar') {
    return {
      analogyTitle: 'El plano de habitaciones que se suman',
      analogyStory:
        'Multiplicar expresiones (o descomponer números grandes) es igual que dibujar una casa en habitaciones rectangulares: cada pieza aporta su propia área y al final las sumas todas sin olvidar ninguna esquina.',
      secretRule: 'En (x + a)² siempre aparecen DOS habitaciones laterales (+2ax), nunca solo x² + a².',
      visualKind: 'area-split',
    };
  }

  if (topic === 'fracciones-porciones' || topic === 'fracciones-operaciones' || topic === 'decimales-dinero' || topic === 'reloj-tiempo') {
    return {
      analogyTitle: 'Barras cortadas al mismo tamaño',
      analogyStory:
        'Una fracción tiene dos trabajos distintos: el número de abajo dice en cuántos trozos cortaste el chocolate y el de arriba cuántos te comes. Si cortas cada trozo por la mitad, tienes el doble de trozos pero la misma cantidad total.',
      secretRule: 'Para sumar o comparar fracciones, primero iguala el tamaño de las porciones (denominador).',
      visualKind: 'fraction-bars',
    };
  }

  if (topic === 'ecuaciones-balanza' || topic === 'lenguaje-algebraico' || topic === 'sistemas-cuadraticas') {
    return {
      analogyTitle: 'La balanza de precisión de Kibo',
      analogyStory:
        'El signo «=» es el pivote central de una balanza perfectamente nivelada. Lo que añadas, quites o dividas en el platillo izquierdo debes hacerlo idéntico en el derecho para que no se incline.',
      secretRule: 'Deshaz las operaciones desde fuera hacia la x y comprueba siempre sustituyendo al final.',
      visualKind: 'balance-scale',
    };
  }

  if (topic === 'jerarquia-operaciones' || topic === 'potencias-raices' || topic === 'notacion-cientifica-magnitudes') {
    return {
      analogyTitle: 'La pirámide VIP de prioridades',
      analogyStory:
        'En una operación combinada los signos hacen cola por rango VIP: primero mandan los paréntesis, luego potencias, después multiplicaciones y divisiones, y solo al final entran sumas y restas.',
      secretRule: 'Nunca sumes ni restes un número que está pegado a una multiplicación antes de multiplicar.',
      visualKind: 'pemdas-pyramid',
    };
  }

  if (
    topic === 'razones-porcentajes' ||
    topic === 'matematicas-financieras' ||
    topic === 'magnitudes-escalas' ||
    topic === 'medidas-unidades' ||
    topic === 'escalas-mapas-no-proporcional'
  ) {
    return {
      analogyTitle: 'Flechas gemelas o flechas opuestas',
      analogyStory:
        'Haz la prueba del «doble»: si al duplicar una cantidad la otra también se duplica (más kilos → más euros), las flechas van juntas (directa). Si al duplicar una la otra se reduce a la mitad (doble velocidad → mitad de tiempo), son inversas.',
      secretRule: 'En porcentajes encadenados, cada cambio se aplica sobre el NUEVO total, no sobre el inicial.',
      visualKind: 'proportion-arrows',
    };
  }

  if (topic === 'funciones-cartesiano' || topic === 'pitagoras-trigonometria' || topic === 'graficas-reales-crecimiento' || topic === 'coordenadas-mapas-primaria') {
    return {
      analogyTitle: 'La rampa y el mapa de coordenadas',
      analogyStory:
        'Una fórmula es como el GPS de una curva: la pendiente te dice si la rampa sube o baja cada paso a la derecha, y en Pitágoras la diagonal siempre forma el lado más largo frente al ángulo recto.',
      secretRule: 'Lee primero los signos: m > 0 sube, m < 0 baja; en Pitágoras c² = a² + b² siempre.',
      visualKind: 'graph-slope',
    };
  }

  if (topic === 'probabilidad-estadistica' || topic === 'azar-sucesos-experimentos' || topic === 'azar-combinatoria-constructores') {
    return {
      analogyTitle: 'La ruleta justa de Laplace',
      analogyStory:
        'Medir el azar es contar porciones iguales de una ruleta: tus casos ganadores arriba y todos los posibles abajo. Si ocurren dos giros seguidos independientes, las opciones se multiplican.',
      secretRule: 'P = favorables / totales, y «al menos uno» se resuelve rapidísimo con 1 − P(ninguno).',
      visualKind: 'probability-wheel',
    };
  }

  return {
    analogyTitle: 'Lupa de detective matemático',
    analogyStory:
      'Antes de elegir, prueba tu idea con un número sencillo o un contraejemplo rápido. Los grandes matemáticos no adivinan: comprueban reglas, buscan patrones y descartan trampas paso a paso.',
    secretRule: 'Un solo contraejemplo basta para descartar una afirmación falsa; verifica siempre cada condición.',
    visualKind: 'logic-check',
  };
}

export function getActivitiesForContext(
  trackId: AgeTrackId,
  format?: ActivityFormatId
): InteractiveActivity[] {
  const byFormat = format
    ? INTERACTIVE_ACTIVITY_BANK.filter((a) => a.format === format)
    : INTERACTIVE_ACTIVITY_BANK;
  const preferred = byFormat.filter((a) => a.trackId === trackId);
  return preferred.length > 0 ? preferred : byFormat;
}

export type ActivitySubmission =
  | { format: 'multi-select'; selectedIndices: number[] }
  | { format: 'order-items'; orderedItems: string[] }
  | { format: 'classify-buckets'; assignments: Record<string, 0 | 1> }
  | { format: 'match-pairs'; matches: Record<string, string> }
  | { format: 'order-steps'; orderedSteps: string[] }
  | { format: 'spot-error'; pickedStepIndex: number; pickedCorrectionIndex: number }
  | { format: 'choose-strategy'; pickedStrategyIndex: number }
  | { format: 'special-problem'; pickedOptionIndex: number };

export function evaluateInteractiveActivity(
  activity: InteractiveActivity,
  submission: ActivitySubmission
): boolean {
  if (activity.format !== submission.format) return false;

  switch (activity.format) {
    case 'multi-select': {
      const sub = submission as Extract<ActivitySubmission, { format: 'multi-select' }>;
      const a = [...activity.correctIndices].sort((x, y) => x - y);
      const b = [...new Set(sub.selectedIndices)].sort((x, y) => x - y);
      return a.length === b.length && a.every((v, idx) => v === b[idx]);
    }
    case 'order-items': {
      const sub = submission as Extract<ActivitySubmission, { format: 'order-items' }>;
      return (
        sub.orderedItems.length === activity.correctOrder.length &&
        sub.orderedItems.every((v, idx) => v === activity.correctOrder[idx])
      );
    }
    case 'classify-buckets': {
      const sub = submission as Extract<ActivitySubmission, { format: 'classify-buckets' }>;
      return activity.items.every((item) => sub.assignments[item.id] === item.correctBucket);
    }
    case 'match-pairs': {
      const sub = submission as Extract<ActivitySubmission, { format: 'match-pairs' }>;
      return activity.pairs.every((pair) => sub.matches[pair.left] === pair.right);
    }
    case 'order-steps': {
      const sub = submission as Extract<ActivitySubmission, { format: 'order-steps' }>;
      return (
        sub.orderedSteps.length === activity.correctOrder.length &&
        sub.orderedSteps.every((v, idx) => v === activity.correctOrder[idx])
      );
    }
    case 'spot-error': {
      const sub = submission as Extract<ActivitySubmission, { format: 'spot-error' }>;
      return (
        sub.pickedStepIndex === activity.errorStepIndex &&
        sub.pickedCorrectionIndex === activity.correctCorrectionIndex
      );
    }
    case 'choose-strategy': {
      const sub = submission as Extract<ActivitySubmission, { format: 'choose-strategy' }>;
      return Boolean(activity.strategies[sub.pickedStrategyIndex]?.isMostEfficient);
    }
    case 'special-problem': {
      const sub = submission as Extract<ActivitySubmission, { format: 'special-problem' }>;
      return sub.pickedOptionIndex === activity.correctIndex;
    }
  }
}
