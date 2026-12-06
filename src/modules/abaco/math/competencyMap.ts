import { isPracticeTargetMet } from '../../../campus/learningMetrics';
import { AgeTrackId, TOPICS, TopicId, getTopicById } from './curriculum';
import type { StudentProgress } from './progressStore';
import { EXTENDED_NODE_SPECS } from './extendedCompetencies';

export type KnowledgeAreaId =
  | 'M01'
  | 'M02'
  | 'M03'
  | 'M04'
  | 'M05'
  | 'M06'
  | 'M07'
  | 'M08'
  | 'M09'
  | 'M10'
  | 'M11'
  | 'M12'
  | 'M13'
  | 'M14'
  | 'M15'
  | 'M16'
  | 'M17'
  | 'M18';

export interface KnowledgeArea {
  id: KnowledgeAreaId;
  code: KnowledgeAreaId;
  name: string;
  shortName: string;
  description: string;
  subareas: string[];
  accentHex: string;
}

export interface WorkedExample {
  problem: string;
  steps: string[];
  answer: string;
}

export interface CompetencyNode {
  id: string;
  topicId: TopicId;
  areaId: KnowledgeAreaId;
  subarea: string;
  name: string;
  description: string;
  pedagogicalGoal: string;
  indicativeLevel: string;
  trackId: AgeTrackId;
  prerequisites: string[];
  relatedCompetencies: string[];
  nextCompetencies: string[];
  explanation: string;
  visualRepresentations: string[];
  workedExample: WorkedExample;
  guidedExercisePrompt: string;
  autonomousExercisePrompt: string;
  applicationProblem: string;
  commonErrors: string[];
  misconceptions: string[];
  progressiveHints: [string, string, string];
  evaluationCriteria: string[];
  masteryCriteria: string;
  recoveryActivities: string[];
  extensionActivities: string[];
  curriculumReferences: string[];
}

export interface CanonicalPath {
  id: string;
  title: string;
  description: string;
  nodeIds: string[];
}

export const KNOWLEDGE_AREAS: KnowledgeArea[] = [
  {
    id: 'M01',
    code: 'M01',
    name: 'Sentido numérico',
    shortName: 'Sentido numérico',
    description:
      'Números naturales, sistema decimal, valor posicional, comparación, recta numérica, redondeo, estimaciones, enteros, racionales y grandes magnitudes.',
    subareas: ['Naturales y valor posicional', 'Redondeo y estimación', 'Enteros y recta numérica', 'Números racionales y magnitudes'],
    accentHex: '#2563EB',
  },
  {
    id: 'M02',
    code: 'M02',
    name: 'Aritmética y operaciones',
    shortName: 'Aritmética',
    description:
      'Suma, resta, multiplicación, división, propiedades, inversas, jerarquía, múltiplos y divisores, divisibilidad, primos, factorización, m.c.d., m.c.m., potencias y raíces.',
    subareas: ['Sentido multiplicativo y tablas', 'Propiedades y jerarquía', 'Divisibilidad, primos, m.c.d. y m.c.m.', 'Potencias y raíces'],
    accentHex: '#1D4ED8',
  },
  {
    id: 'M03',
    code: 'M03',
    name: 'Cálculo mental',
    shortName: 'Cálculo mental',
    description:
      'Automatización comprensiva sin cronómetros obligatorios: dobles y mitades, complementos, descomposición, compensación, estimación y elección de estrategia eficiente.',
    subareas: ['Dobles, mitades y complementos', 'Descomposición y compensación', 'Estimación y flexibilidad estratégica'],
    accentHex: '#059669',
  },
  {
    id: 'M04',
    code: 'M04',
    name: 'Fracciones, decimales y porcentajes',
    shortName: 'Fracciones y %',
    description:
      'Fracción como parte, cociente y operador, equivalencias, simplificación, operaciones, decimales, conversiones entre representaciones y variaciones porcentuales.',
    subareas: ['Fracciones visuales y equivalentes', 'Operaciones con fracciones', 'Decimales y conversiones', 'Porcentajes'],
    accentHex: '#0284C7',
  },
  {
    id: 'M05',
    code: 'M05',
    name: 'Proporcionalidad',
    shortName: 'Proporcionalidad',
    description:
      'Razones, repartos, proporcionalidad directa e inversa, escalas, mapas, tasas unitarias, regla de tres razonada, situaciones no proporcionales y velocidad/consumo.',
    subareas: ['Razones y tasas unitarias', 'Proporcionalidad directa e inversa', 'Escalas y mapas', 'Situaciones no proporcionales'],
    accentHex: '#0D9488',
  },
  {
    id: 'M06',
    code: 'M06',
    name: 'Geometría plana',
    shortName: 'Geometría plana',
    description:
      'Puntos, rectas, ángulos, polígonos, circunferencia y círculo, perímetros, áreas justificadas visualmente, simetrías, transformaciones, congruencia, semejanza y Pitágoras.',
    subareas: ['Polígonos, perímetros y áreas', 'Ángulos, simetrías y transformaciones', 'Círculo y polígonos', 'Pitágoras y trigonometría'],
    accentHex: '#D97706',
  },
  {
    id: 'M07',
    code: 'M07',
    name: 'Geometría espacial',
    shortName: 'Geometría espacial',
    description:
      'Orientación espacial, coordenadas, prismas, pirámides, cilindros, conos, esferas, caras/aristas/vértices, desarrollos planos, superficies y volúmenes.',
    subareas: ['Coordenadas y orientación', 'Cuerpos 3D y desarrollos planos', 'Volúmenes y semejanza 3D'],
    accentHex: '#B45309',
  },
  {
    id: 'M08',
    code: 'M08',
    name: 'Magnitudes y medidas',
    shortName: 'Medidas',
    description:
      'Longitud, superficie, volumen, capacidad, masa, tiempo, temperatura, dinero, velocidad, sistema métrico decimal, conversiones, instrumentos, estimación y escalas.',
    subareas: ['Sistema métrico decimal', 'Tiempo y reloj', 'Superficie, volumen y velocidad'],
    accentHex: '#4F46E5',
  },
  {
    id: 'M09',
    code: 'M09',
    name: 'Pensamiento algebraico',
    shortName: 'Álgebra',
    description:
      'Patrones, regularidades, igualdades y balanzas desde Primaria, expresiones algebraicas, traducción al lenguaje matemático, ecuaciones, polinomios y sistemas.',
    subareas: ['Patrones y lenguaje algebraico', 'Balanza y ecuaciones de 1er grado', 'Polinomios e identidades', 'Sistemas y cuadráticas'],
    accentHex: '#7C3AED',
  },
  {
    id: 'M10',
    code: 'M10',
    name: 'Funciones y representación gráfica',
    shortName: 'Funciones',
    description:
      'Relaciones entre magnitudes, tablas de valores, coordenadas cartesianas, crecimiento/decrecimiento, variables dependientes e independientes y funciones lineales/cuadráticas.',
    subareas: ['Tablas y plano cartesiano', 'Funciones lineales y pendiente', 'Parábolas y modelización gráfica'],
    accentHex: '#6D28D9',
  },
  {
    id: 'M11',
    code: 'M11',
    name: 'Estadística y análisis de datos',
    shortName: 'Estadística',
    description:
      'Recogida, tablas, frecuencias, pictogramas, barras, sectores, líneas, media, mediana, moda, rango, variabilidad, representaciones engañosas y conclusiones.',
    subareas: ['Gráficos y lectura de datos', 'Media, mediana, moda y rango', 'Comparación e interpretación crítica'],
    accentHex: '#0891B2',
  },
  {
    id: 'M12',
    code: 'M12',
    name: 'Probabilidad y combinatoria',
    shortName: 'Azar y combinatoria',
    description:
      'Azar, sucesos seguros/posibles/imposibles, experimentos, espacios muestrales, frecuencia experimental vs teórica, diagramas de árbol y recuento sistemático.',
    subareas: ['Diagramas de árbol y combinaciones', 'Regla de Laplace', 'Frecuencia experimental y grandes números'],
    accentHex: '#0369A1',
  },
  {
    id: 'M13',
    code: 'M13',
    name: 'Lógica y razonamiento matemático',
    shortName: 'Lógica',
    description:
      'Clasificaciones, deducciones, inferencias, condiciones necesarias/suficientes, inducción, deducción, contraejemplos, contradicciones y primeras demostraciones.',
    subareas: ['Inducción y deducción', 'Contraejemplos y contradicciones', 'Argumentación y demostración'],
    accentHex: '#475569',
  },
  {
    id: 'M14',
    code: 'M14',
    name: 'Resolución de problemas',
    shortName: 'Problemas',
    description:
      'Competencia transversal: comprender enunciados, distinguir datos relevantes/irrelevantes, planificar, varios pasos, trabajar hacia atrás, problemas abiertos, sin solución o datos insuficientes.',
    subareas: ['Estrategias heurísticas y varios pasos', 'Datos insuficientes, varias soluciones y crear problemas', 'Problemas de álgebra y proporción'],
    accentHex: '#BE123C',
  },
  {
    id: 'M15',
    code: 'M15',
    name: 'Matemáticas financieras',
    shortName: 'Finanzas',
    description:
      'Dinero, compras, cambio, ahorro, presupuestos, comparación de precios por unidad, descuentos, ingresos y gastos, beneficios, interés simple y consumo responsable.',
    subareas: ['Dinero, cambio y ahorro', 'Precio unitario y descuentos', 'Presupuestos, beneficios e interés simple'],
    accentHex: '#047857',
  },
  {
    id: 'M16',
    code: 'M16',
    name: 'Pensamiento computacional',
    shortName: 'Computacional',
    description:
      'Algoritmos, secuencias de instrucciones, descomposición, patrones, condiciones SI/NO, bucles, diagramas de flujo, detección y corrección de errores y simulaciones.',
    subareas: ['Algoritmos y secuencias', 'Condiciones y bucles', 'Depuración y optimización'],
    accentHex: '#0F766E',
  },
  {
    id: 'M17',
    code: 'M17',
    name: 'Matemáticas recreativas y enriquecimiento',
    shortName: 'Recreativa',
    description:
      'Cuadrados mágicos, sudokus, tangram, acertijos, juegos de estrategia, criptografía elemental, Fibonacci, fractales, matemáticas en la naturaleza e historia sin acelerar currículo.',
    subareas: ['Cuadrados mágicos y tangram', 'Fibonacci, fractales y naturaleza', 'Criptografía y juegos de estrategia'],
    accentHex: '#C2410C',
  },
  {
    id: 'M18',
    code: 'M18',
    name: 'Modelización y matemáticas aplicadas',
    shortName: 'Modelización',
    description:
      'Traducción de fenómenos reales a modelos matemáticos, identificación de variables, hipótesis, estimaciones, simulaciones, interpretación y evaluación de limitaciones.',
    subareas: ['Variables y relaciones reales', 'Simulación y cinemática', 'Limitaciones del modelo y proyectos'],
    accentHex: '#1E293B',
  },
];

export interface NodeSpec {
  id: string;
  topicId: TopicId;
  areaId: KnowledgeAreaId;
  subarea: string;
  prerequisites: string[];
  related: string[];
  workedExample: WorkedExample;
  commonErrors: string[];
  misconceptions: string[];
  progressiveHints: [string, string, string];
  recovery: string[];
  extension: string[];
  refs: string[];
}

const BASE_NODE_SPECS: NodeSpec[] = [
  {
    id: 'COMP-M02-01',
    topicId: 'tablas-multiplicar',
    areaId: 'M02',
    subarea: 'Sentido multiplicativo y tablas',
    prerequisites: ['COMP-M01-01'],
    related: ['COMP-M03-01', 'COMP-M02-02'],
    workedExample: {
      problem: 'Calcula 7 × 8 sin memorizar a ciegas.',
      steps: [
        'Descomponemos 7 como 5 + 2 para usar la tabla amigable del 5.',
        'Calculamos 5 × 8 = 40 y 2 × 8 = 16.',
        'Sumamos las dos áreas: 40 + 16 = 56.',
      ],
      answer: '56',
    },
    commonErrors: ['Confundir 7 × 8 con 7 + 8 = 15.', 'Equivocarse al sumar un grupo adicional en tablas del 6 al 9.'],
    misconceptions: ['Creer que 4 × 7 y 7 × 4 son hechos distintos sin relación geométrica.'],
    progressiveHints: [
      'Imagina filas y columnas formando un rectángulo.',
      'Parte el factor difícil en 5 + resto (por ejemplo 7 = 5 + 2).',
      'Calcula el bloque de ×5 primero y suma el bloque pequeño restante.',
    ],
    recovery: ['Construir rectángulos de fichas en el Dojo de Tablas para tablas del 2, 5 y 10.'],
    extension: ['Descubrir patrones diagonales de números cuadrados (n²) en la tabla pitagórica.'],
    refs: ['LOMLOE Primaria · Bloque Sentido Numérico', 'NCTM Number & Operations 3–5'],
  },
  {
    id: 'COMP-M03-01',
    topicId: 'calculo-mental-estrategias',
    areaId: 'M03',
    subarea: 'Descomposición y compensación',
    prerequisites: ['COMP-M01-01'],
    related: ['COMP-M02-01', 'COMP-M02-02'],
    workedExample: {
      problem: 'Calcula mentalmente 49 + 27 usando compensación.',
      steps: [
        'Observamos que 49 está a solo 1 unidad del número redondo 50.',
        'Transferimos 1 unidad desde 27 hacia 49: (49 + 1) + (27 − 1) = 50 + 26.',
        'Sumamos 50 + 26 = 76 sin esfuerzo ni prisas.',
      ],
      answer: '76',
    },
    commonErrors: ['Sumar 1 al primer sumando y olvidar restar 1 al segundo.', 'Aplicar algoritmo vertical mentalmente cuando hay un atajo más limpio.'],
    misconceptions: ['Pensar que calcular bien significa calcular rápido con cronómetro en vez de elegir una estrategia inteligente.'],
    progressiveHints: [
      'Busca si algún número está muy cerca de una decena o centena redonda.',
      'Prueba a transformar la operación en otra equivalente más sencilla.',
      'Estima antes el orden de magnitud para comprobar que tu resultado tiene sentido.',
    ],
    recovery: ['Practicar complementos a 10 y a 100 manipulando Bloques Base Diez.'],
    extension: ['Comparar dos estrategias distintas (doble/mitad vs distributiva) para 16 × 25 y justificar cuál es más corta.'],
    refs: ['LOMLOE Primaria · Cálculo mental flexible', 'Boaler — Number Talks & Fluency Without Fear'],
  },
  {
    id: 'COMP-M02-02',
    topicId: 'aritmetica-visual',
    areaId: 'M02',
    subarea: 'Propiedades y estrategias',
    prerequisites: ['COMP-M02-01', 'COMP-M03-01'],
    related: ['COMP-M02-04'],
    workedExample: {
      problem: 'Calcula 6 × 14 usando el modelo de área.',
      steps: [
        'Descomponemos 14 en decenas y unidades: 10 + 4.',
        'Multiplicamos 6 × 10 = 60 y 6 × 4 = 24.',
        'Sumamos ambas regiones: 60 + 24 = 84.',
      ],
      answer: '84',
    },
    commonErrors: ['Multiplicar solo las decenas (6 × 10) y sumar 4 sin multiplicar por 6.'],
    misconceptions: ['No reconocer que la propiedad distributiva es la base del algoritmo tradicional de multiplicar.'],
    progressiveHints: [
      'Divide el número de dos cifras en decenas + unidades.',
      'Aplica el factor exterior a CADA trozo del paréntesis.',
      'Suma los dos productos parciales obtenidos.',
    ],
    recovery: ['Manipular el Modelo de Área en el laboratorio de Fracciones y Áreas.'],
    extension: ['Aplicar descomposición a productos de dos cifras por dos cifras (14 × 12) con 4 rectángulos.'],
    refs: ['LOMLOE Primaria · Propiedades de operaciones', 'Método Singapur CPA'],
  },
  {
    id: 'COMP-M01-01',
    topicId: 'numeros-romanos-posicional',
    areaId: 'M01',
    subarea: 'Naturales, valor posicional y redondeo',
    prerequisites: [],
    related: ['COMP-M03-01', 'COMP-M04-02'],
    workedExample: {
      problem: 'Descifra XLIV y redondea 3 472 a la centena más cercana.',
      steps: [
        'En XLIV: XL = 50 − 10 = 40 y IV = 5 − 1 = 4 → total 44.',
        'En 3 472 miramos la cifra de decenas (7). Como 7 ≥ 5, subimos la centena de 4 a 5.',
        'Resultado redondeado: 3 500.',
      ],
      answer: 'XLIV = 44 · Redondeo = 3 500',
    },
    commonErrors: ['Sumar en vez de restar cuando una letra menor precede a una mayor (leer XL como 60).', 'Olvidar poner ceros a la derecha al redondear.'],
    misconceptions: ['Creer que el valor de una cifra no cambia al desplazarse de columna en el sistema decimal.'],
    progressiveHints: [
      'Recuerda el valor de cada posición: UM, C, D, U.',
      'Para redondear a un orden, observa exclusivamente la cifra inmediatamente a su derecha.',
      'En romanos, una letra pequeña a la izquierda resta; a la derecha suma.',
    ],
    recovery: ['Construir números de 3 y 4 cifras en el laboratorio de Bloques Base Diez y Ábaco.'],
    extension: ['Investigar por qué el sistema decimal posicional con cero superó al sistema aditivo romano para calcular.'],
    refs: ['LOMLOE 3º–5º Primaria · Sistema decimal y valor posicional'],
  },
  {
    id: 'COMP-M04-01',
    topicId: 'fracciones-porciones',
    areaId: 'M04',
    subarea: 'Fracciones visuales y equivalentes',
    prerequisites: ['COMP-M02-03'],
    related: ['COMP-M04-02', 'COMP-M04-03'],
    workedExample: {
      problem: 'Comprueba por qué 2/3 y 4/6 son equivalentes.',
      steps: [
        'Partimos una unidad en 3 partes iguales y tomamos 2.',
        'Si cortamos cada tercio por la mitad (×2), la unidad queda en 6 sextos y las 2 partes se convierten en 4 sextos.',
        'La longitud cubierta es idéntica: 2/3 = 4/6.',
      ],
      answer: '2/3 = 4/6',
    },
    commonErrors: ['Creer que 1/8 es mayor que 1/4 porque 8 > 4.', 'Sumar numeradores y denominadores en línea al sumar fracciones.'],
    misconceptions: ['Confundir numerador y denominador o tratar la fracción como dos números independientes.'],
    progressiveHints: [
      'Cuanto mayor es el denominador, más pequeñas son las porciones de la misma unidad.',
      'Multiplica o divide arriba y abajo por el mismo número para hallar equivalentes.',
      'Para sumar fracciones, asegúrate de que hablen en el mismo tamaño de trozo (igual denominador).',
    ],
    recovery: ['Alinear tiras de fracciones equivalentes en el laboratorio Fracciones y Áreas.'],
    extension: ['Ubicar fracciones impropias y números mixtos entre 0 y 3 en la recta numérica.'],
    refs: ['LOMLOE Primaria · Fracciones como parte y cociente', 'CCSS 4.NF'],
  },
  {
    id: 'COMP-M04-02',
    topicId: 'decimales-dinero',
    areaId: 'M04',
    subarea: 'Decimales y conversiones',
    prerequisites: ['COMP-M01-01', 'COMP-M04-01'],
    related: ['COMP-M15-01'],
    workedExample: {
      problem: 'Compras un cuaderno de 3,45 € con un billete de 10 €. ¿Cuánto cambio recibes?',
      steps: [
        'Completamos los céntimos de 3,45 € hasta 4,00 €: faltan 0,55 €.',
        'Desde 4,00 € hasta 10,00 € faltan exactamente 6,00 €.',
        'Sumamos ambos saltos: 6,00 + 0,55 = 6,55 €.',
      ],
      answer: '6,55 €',
    },
    commonErrors: ['Pensar que 0,25 > 0,5 porque 25 > 5.', 'No alinear las comas decimales al sumar o restar.'],
    misconceptions: ['Separar la parte entera y decimal como si fueran dos números naturales desconectados.'],
    progressiveHints: [
      'Añade un cero final si ayuda a comparar (0,5 = 0,50 frente a 0,25).',
      'Alinea siempre las décimas con décimas y centésimas con centésimas.',
      'En compras, cuenta hacia adelante desde el precio hasta el billete entregado.',
    ],
    recovery: ['Relacionar décimas con monedas de 10 céntimos y centésimas con monedas de 1 céntimo.'],
    extension: ['Convertir mentalmente cuartos y quintos (3/4 = 0,75; 2/5 = 0,4) a decimal y porcentaje.'],
    refs: ['LOMLOE Primaria · Números decimales y uso monetario'],
  },
  {
    id: 'COMP-M08-01',
    topicId: 'medidas-unidades',
    areaId: 'M08',
    subarea: 'Sistema métrico decimal',
    prerequisites: ['COMP-M01-01', 'COMP-M04-02'],
    related: ['COMP-M08-02', 'COMP-M08-03'],
    workedExample: {
      problem: 'Convierte 2,4 km a metros.',
      steps: [
        'De km a m bajamos 3 peldaños (km → hm → dam → m).',
        'Cada peldaño de longitud multiplica por 10, así que ×10 ×10 ×10 = ×1 000.',
        '2,4 × 1 000 = 2 400 m.',
      ],
      answer: '2 400 m',
    },
    commonErrors: ['Dividir en vez de multiplicar al pasar a una unidad más pequeña.', 'Contar el peldaño inicial como un salto.'],
    misconceptions: ['Creer que si la unidad es más pequeña, el número que la mide también debe ser más pequeño.'],
    progressiveHints: [
      'Una unidad más pequeña cabe MÁS veces: bajar peldaños multiplica.',
      'Cuenta los saltos entre la unidad origen y la destino.',
      'Desplaza la coma decimal tantos lugares como saltos hayas contado.',
    ],
    recovery: ['Recorrer peldaño a peldaño el laboratorio Escalera de Unidades en Longitud, Masa y Capacidad.'],
    extension: ['Estimar medidas reales del aula y calcular el error absoluto frente a la medición con cinta métrica.'],
    refs: ['LOMLOE Primaria · Sentido de la medida y SMD'],
  },
  {
    id: 'COMP-M08-02',
    topicId: 'reloj-tiempo',
    areaId: 'M08',
    subarea: 'Tiempo y reloj',
    prerequisites: ['COMP-M01-01'],
    related: ['COMP-M08-01', 'COMP-M06-02'],
    workedExample: {
      problem: 'Una película empieza a las 17:40 y dura 1 h 35 min. ¿A qué hora termina?',
      steps: [
        'Sumamos primero 1 hora: 17:40 → 18:40.',
        'De los 35 min, usamos 20 min para llegar a la hora en punto (19:00).',
        'Añadimos los 15 min restantes: termina a las 19:15.',
      ],
      answer: '19:15',
    },
    commonErrors: ['Tratar las horas como base 100 (escribir 17:75 en vez de 18:15).'],
    misconceptions: ['Confundir la aguja corta (horas) con la larga (minutos) en relojes analógicos.'],
    progressiveHints: [
      'Recuerda que el tiempo funciona en base 60: 60 minutos = 1 hora.',
      'Salta primero hasta la siguiente hora en punto y luego suma los minutos sobrantes.',
      'Comprueba que los minutos finales estén siempre entre 00 y 59.',
    ],
    recovery: ['Completar misiones de viaje en el tiempo en el Taller de Relojes y Ángulos.'],
    extension: ['Calcular diferencias horarias entre países con distintos husos horarios.'],
    refs: ['LOMLOE Primaria · Sistema sexagesimal de tiempo'],
  },
  {
    id: 'COMP-M02-03',
    topicId: 'multiplos-divisores',
    areaId: 'M02',
    subarea: 'Divisibilidad, múltiplos y divisores',
    prerequisites: ['COMP-M02-01'],
    related: ['COMP-M04-01', 'COMP-M02-05'],
    workedExample: {
      problem: 'Repartimos 38 cromos en sobres de 6. ¿Cuántos sobres llenamos y cuántos sobran?',
      steps: [
        'Buscamos el múltiplo de 6 más cercano a 38 sin pasarse: 6 × 6 = 36.',
        'Restamos para hallar el resto: 38 − 36 = 2.',
        'Comprobamos la prueba: D = d × c + r → 6 × 6 + 2 = 38 (y 2 < 6).',
      ],
      answer: '6 sobres y sobran 2 cromos',
    },
    commonErrors: ['Confundir múltiplo con divisor.', 'Dejar un resto mayor o igual que el divisor.'],
    misconceptions: ['Pensar que un número solo tiene tantos divisores como grande sea.'],
    progressiveHints: [
      'Un divisor divide exactamente (resto = 0). Un múltiplo sale en la tabla del número.',
      'Usa criterios rápidos: par (÷2), suma de cifras múltiplo de 3 (÷3), acaba en 0 o 5 (÷5).',
      'Verifica siempre que el resto sea estrictamente menor que el divisor.',
    ],
    recovery: ['Experimentar con el reparto visual en el laboratorio Base 10, Ábaco y Reparto.'],
    extension: ['Encontrar todos los pares de divisores de 36 formando todos los rectángulos posibles de área 36.'],
    refs: ['LOMLOE Primaria · Divisibilidad y prueba de la división'],
  },
  {
    id: 'COMP-M06-01',
    topicId: 'geometria-poligonos',
    areaId: 'M06',
    subarea: 'Polígonos, perímetros y áreas',
    prerequisites: ['COMP-M02-01', 'COMP-M08-01'],
    related: ['COMP-M06-02', 'COMP-M06-03'],
    workedExample: {
      problem: 'Halla el área de un triángulo de base 10 cm y altura 6 cm.',
      steps: [
        'Un rectángulo de 10 cm × 6 cm tendría área 60 cm².',
        'Todo triángulo es exactamente la mitad de un rectángulo con igual base y altura.',
        'Dividimos entre 2: 60 ÷ 2 = 30 cm².',
      ],
      answer: '30 cm²',
    },
    commonErrors: ['Confundir perímetro (contorno en cm) con área (superficie en cm²).', 'Olvidar dividir entre 2 en triángulos.'],
    misconceptions: ['Creer que figuras con el mismo perímetro siempre tienen la misma área.'],
    progressiveHints: [
      'Perímetro = suma de todos los bordes exteriores. Área = cuadraditos que caben dentro.',
      'En triángulos, piensa siempre en la mitad del rectángulo que lo encierra.',
      'Para figuras compuestas, pártelas en rectángulos o triángulos simples y suma sus áreas.',
    ],
    recovery: ['Contar cuadrículas y construir figuras en el Geoplano interactivo.'],
    extension: ['Investigar en el laboratorio de Optimización qué rectángulo de perímetro 24 tiene mayor área.'],
    refs: ['LOMLOE Primaria · Sentido espacial y área justificada visualmente'],
  },
  {
    id: 'COMP-M06-02',
    topicId: 'angulos-simetria',
    areaId: 'M06',
    subarea: 'Ángulos, simetrías y transformaciones',
    prerequisites: ['COMP-M06-01'],
    related: ['COMP-M06-03', 'COMP-M17-01'],
    workedExample: {
      problem: 'Dos ángulos forman un ángulo llano (180°). Si uno mide 55°, ¿cuánto mide el otro?',
      steps: [
        'Un ángulo llano equivale a media vuelta completa = 180°.',
        'Restamos el ángulo conocido: 180° − 55° = 125°.',
        'Comprobamos: 55° + 125° = 180°.',
      ],
      answer: '125° (ángulo obtuso)',
    },
    commonErrors: ['Creer que un ángulo con lados más largos mide más grados.', 'Confundir complementarios (90°) con suplementarios (180°).'],
    misconceptions: ['No reconocer que una simetría axial invierte la orientación izquierda-derecha pero conserva el tamaño.'],
    progressiveHints: [
      'El tamaño de un ángulo depende de la abertura del giro, no de lo largos que sean sus lados.',
      'Usa 90° (esquina) y 180° (línea recta) como referencias visuales.',
      'En polígonos regulares, hay tantos ejes de simetría como lados.',
    ],
    recovery: ['Girar brazos en el Transportador y probar espejos en el laboratorio Tangram y Simetrías.'],
    extension: ['Combinar una traslación y una rotación de 90° y predecir las nuevas coordenadas de cada vértice.'],
    refs: ['LOMLOE Primaria · Ángulos, giros e isometrías'],
  },
  {
    id: 'COMP-M07-01',
    topicId: 'cuerpos-espaciales-desarrollos',
    areaId: 'M07',
    subarea: 'Cuerpos 3D y desarrollos planos',
    prerequisites: ['COMP-M06-01'],
    related: ['COMP-M07-02', 'COMP-M07-03'],
    workedExample: {
      problem: 'Un prisma pentagonal tiene 7 caras y 10 vértices. ¿Cuántas aristas tiene según Euler?',
      steps: [
        'Aplicamos la relación de Euler para poliedros convexos: Caras + Vértices − Aristas = 2.',
        'Sustituimos: 7 + 10 − A = 2 → 17 − A = 2.',
        'Despejamos A = 15 aristas (5 abajo, 5 arriba y 5 verticales).',
      ],
      answer: '15 aristas',
    },
    commonErrors: ['Confundir prisma (dos bases paralelas) con pirámide (una base y cúspide).', 'Contar dos veces una arista compartida por dos caras.'],
    misconceptions: ['Creer que solo existe un único desarrollo plano válido para formar un cubo (existen 11).'],
    progressiveHints: [
      'Un prisma tiene 2 bases iguales y caras laterales rectangulares; una pirámide tiene 1 base y triángulos.',
      'Comprueba siempre la fórmula mágica de Euler: C + V − A = 2.',
      'Imagina doblar mentalmente las pestañas del desarrollo plano para ver qué caras se tocan.',
    ],
    recovery: ['Plegar y desplegar cuerpos en el laboratorio Cuerpos 3D, Desarrollos Planos y Volúmenes.'],
    extension: ['Descubrir cuántos desarrollos planos distintos de 6 cuadrados forman un cubo cerrado.'],
    refs: ['LOMLOE Primaria/ESO · Geometría del espacio y Euler'],
  },
  {
    id: 'COMP-M07-02',
    topicId: 'coordenadas-mapas-primaria',
    areaId: 'M07',
    subarea: 'Coordenadas y orientación',
    prerequisites: ['COMP-M01-01'],
    related: ['COMP-M01-02', 'COMP-M10-01'],
    workedExample: {
      problem: 'Sales de (2, 3), caminas 4 pasos al Este y 2 al Norte. ¿Dónde llegas?',
      steps: [
        'Moverse al Este suma a la primera coordenada (x): 2 + 4 = 6.',
        'Moverse al Norte suma a la segunda coordenada (y): 3 + 2 = 5.',
        'Posición final: (6, 5).',
      ],
      answer: '(6, 5)',
    },
    commonErrors: ['Invertir el orden y leer (y, x) en vez de (x, y).'],
    misconceptions: ['Confundir el origen (0, 0) con el punto (1, 1).'],
    progressiveHints: [
      'Regla de oro: primero caminas por el pasillo horizontal (x) y luego subes en el ascensor vertical (y).',
      'Este suma en x, Oeste resta en x; Norte suma en y, Sur resta en y.',
      'La distancia en cuadrícula suma pasos horizontales + pasos verticales.',
    ],
    recovery: ['Jugar a la Caza del Tesoro (0 a 8) en el laboratorio Coordenadas y Datos.'],
    extension: ['Explorar los 4 cuadrantes con coordenadas negativas (−4 a +4) en modo Constructores.'],
    refs: ['LOMLOE Primaria · Localización y sistemas de referencia'],
  },
  {
    id: 'COMP-M11-01',
    topicId: 'graficos-datos-primaria',
    areaId: 'M11',
    subarea: 'Gráficos y lectura de datos',
    prerequisites: ['COMP-M02-01'],
    related: ['COMP-M11-02'],
    workedExample: {
      problem: 'Las alturas de 4 torres son 6, 8, 10 y 12. ¿Cuál es la media aritmética?',
      steps: [
        'Sumamos todos los datos: 6 + 8 + 10 + 12 = 36.',
        'Repartimos el total en 4 torres iguales: 36 ÷ 4 = 9.',
        'Niveladas, todas miden 9.',
      ],
      answer: '9',
    },
    commonErrors: ['Olvidar dividir la suma entre el número de datos.', 'Leer mal la escala del eje vertical cuando va de 2 en 2 o de 5 en 5.'],
    misconceptions: ['Creer que la media tiene que coincidir necesariamente con uno de los datos de la lista.'],
    progressiveHints: [
      'Revisa primero qué valor tiene cada línea horizontal de la escala del gráfico.',
      'La media equivale a repartir equitativamente para que todas las barras midan igual.',
      'La moda es simplemente el valor que aparece más veces.',
    ],
    recovery: ['Nivelar torres manualmente en el Taller de Estadística en Vivo.'],
    extension: ['Detectar un gráfico engañoso cuyo eje vertical no empieza en 0 y exagerar la diferencia visual.'],
    refs: ['LOMLOE Primaria · Sentido estocástico y gráficos'],
  },
  {
    id: 'COMP-M17-01',
    topicId: 'matematicas-recreativas',
    areaId: 'M17',
    subarea: 'Cuadrados mágicos, Fibonacci y criptografía',
    prerequisites: ['COMP-M03-01'],
    related: ['COMP-M13-01', 'COMP-M06-02'],
    workedExample: {
      problem: 'En un cuadrado mágico 3×3 con constante mágica 15, una fila tiene [8, ?, 6]. ¿Qué número falta?',
      steps: [
        'En un cuadrado mágico todas las filas, columnas y diagonales suman la constante mágica (15).',
        'Sumamos los conocidos: 8 + 6 = 14.',
        'El número faltante es 15 − 14 = 1.',
      ],
      answer: '1',
    },
    commonErrors: ['Probar números al azar sin usar la constante mágica o la regla recursiva de Fibonacci.'],
    misconceptions: ['Creer que las matemáticas recreativas son solo pasatiempos sin estructura matemática profunda.'],
    progressiveHints: [
      'Identifica primero la regla o constante invariante del rompecabezas.',
      'En Fibonacci, cada término es la suma exacta de los dos anteriores.',
      'En cifrado César, desplaza cada letra el mismo número de posiciones en el alfabeto.',
    ],
    recovery: ['Armar figuras con conservación de área en el laboratorio Tangram y Simetrías.'],
    extension: ['Descubrir la estrategia ganadora del juego de Nim (quitar 1 o 2 fichas hasta llegar a 15).'],
    refs: ['Enriquecimiento curricular · Martín Gardner & Olimpiadas Matemáticas Juveniles'],
  },
  {
    id: 'COMP-M14-01',
    topicId: 'problemas-cotidianos',
    areaId: 'M14',
    subarea: 'Estrategias heurísticas y problemas especiales',
    prerequisites: ['COMP-M02-01', 'COMP-M03-01'],
    related: ['COMP-M14-02', 'COMP-M15-01'],
    workedExample: {
      problem: 'Un cine vende entradas a 6 € y palomitas a 4 €. Compras 3 entradas y 2 palomitas con 30 €. ¿Cuánto sobra?',
      steps: [
        'Comprendemos y listamos datos: 3 × 6 € (entradas) y 2 × 4 € (palomitas).',
        'Calculamos gasto total: 18 + 8 = 26 €.',
        'Restamos del dinero inicial: 30 − 26 = 4 € (comprobación: 26 + 4 = 30 €).',
      ],
      answer: 'Sobran 4 €',
    },
    commonErrors: ['Operar con todos los números que aparecen aunque alguno sea un dato distractor irrelevante.', 'Responder un paso intermedio en vez de lo que pregunta el enunciado.'],
    misconceptions: ['Pensar que todo problema matemático tiene siempre una única operación y una única solución.'],
    progressiveHints: [
      'Subraya primero cuál es exactamente la pregunta final.',
      'Descarta datos que no necesites o detecta si falta algún dato imprescindible.',
      'Al terminar, pregúntate: ¿este número tiene sentido en la vida real?',
    ],
    recovery: ['Representar los datos con barras antes de elegir la operación.'],
    extension: ['Inventar un problema propio con dos pasos y un dato distractor para retar a un compañero.'],
    refs: ['Polya — Cómo plantear y resolver problemas', 'LOMLOE Competencia STEM'],
  },
  // ===================== CONSTRUCTORES (11–13) =====================
  {
    id: 'COMP-M01-02',
    topicId: 'enteros-recta',
    areaId: 'M01',
    subarea: 'Enteros y recta numérica',
    prerequisites: ['COMP-M01-01'],
    related: ['COMP-M07-02', 'COMP-M02-04'],
    workedExample: {
      problem: 'La temperatura está a −4 °C y sube 9 °C. ¿Cuál es la temperatura final?',
      steps: [
        'Partimos en −4 en la recta numérica.',
        'Subir 4 grados nos lleva exactamente a 0 °C.',
        'Los 5 grados restantes nos dejan en +5 °C.',
      ],
      answer: '+5 °C',
    },
    commonErrors: ['Creer que −8 es mayor que −3 porque 8 > 3.', 'Restar en el sentido equivocado al calcular a − (−b).'],
    misconceptions: ['Pensar que el signo menos siempre indica «quitar» en vez de «opuesto» o «dirección izquierda».'],
    progressiveHints: [
      'En la recta numérica, cualquier número a la derecha siempre es mayor.',
      'Restar un número negativo equivale a sumar su opuesto positivo: a − (−b) = a + b.',
      'Usa el 0 como estación intermedia para calcular saltos entre negativos y positivos.',
    ],
    recovery: ['Simular saltos positivos y negativos en el laboratorio Recta Numérica y Proporciones.'],
    extension: ['Resolver expresiones combinadas con valor absoluto y productos de varios enteros negativos.'],
    refs: ['LOMLOE 1º ESO · Números enteros y orden'],
  },
  {
    id: 'COMP-M02-04',
    topicId: 'jerarquia-operaciones',
    areaId: 'M02',
    subarea: 'Jerarquía y operaciones combinadas',
    prerequisites: ['COMP-M02-02', 'COMP-M01-02'],
    related: ['COMP-M09-01', 'COMP-M16-01'],
    workedExample: {
      problem: 'Evalúa 3 + 4 × (5 − 2)².',
      steps: [
        '1º Paréntesis: 5 − 2 = 3.',
        '2º Potencia: 3² = 9.',
        '3º Producto: 4 × 9 = 36. 4º Suma: 3 + 36 = 39.',
      ],
      answer: '39',
    },
    commonErrors: ['Sumar 3 + 4 = 7 antes de multiplicar por el paréntesis.', 'Calcular 3² como 3 × 2 = 6.'],
    misconceptions: ['Creer que la multiplicación siempre va antes que la división (tienen igual prioridad y van de izquierda a derecha).'],
    progressiveHints: [
      'Sigue el pase VIP: 1º ( ) → 2º potencias → 3º × y ÷ → 4º + y −.',
      'Reescribe la línea completa en cada paso sustituyendo solo la operación prioritaria.',
      'Ante igual prioridad (× y ÷), avanza siempre de izquierda a derecha.',
    ],
    recovery: ['Desactivar trampas haciendo clic paso a paso en Detective PEMDAS (Fábrica de Operaciones).'],
    extension: ['Colocar paréntesis en 2 + 3 × 4 − 1 para lograr 3 resultados distintos posibles.'],
    refs: ['LOMLOE 6º Primaria–1º ESO · Operaciones combinadas'],
  },
  {
    id: 'COMP-M04-03',
    topicId: 'fracciones-operaciones',
    areaId: 'M04',
    subarea: 'Operaciones con fracciones',
    prerequisites: ['COMP-M04-01', 'COMP-M02-05'],
    related: ['COMP-M05-01'],
    workedExample: {
      problem: 'Calcula (2/3) ÷ (4/5) y simplifica.',
      steps: [
        'Dividir por una fracción equivale a multiplicar por su inversa: (2/3) × (5/4).',
        'Multiplicamos en línea: (2 × 5) / (3 × 4) = 10/12.',
        'Simplificamos dividiendo numerador y denominador entre 2: 5/6.',
      ],
      answer: '5/6',
    },
    commonErrors: ['Invertir la primera fracción en vez de la segunda al dividir.', 'Buscar m.c.m. innecesariamente al multiplicar fracciones.'],
    misconceptions: ['Creer que multiplicar siempre agranda el número (multiplicar por 1/2 reduce a la mitad).'],
    progressiveHints: [
      'Fracción de una cantidad: divide entre el denominador y multiplica por el numerador.',
      'Multiplicar fracciones = en línea. Dividir = multiplicar por la segunda fracción invertida.',
      'Simplifica siempre dividiendo arriba y abajo entre su M.C.D.',
    ],
    recovery: ['Visualizar partes de partes con el laboratorio Fracciones y Áreas.'],
    extension: ['Resolver operaciones combinadas con fracciones y paréntesis respetando PEMDAS.'],
    refs: ['LOMLOE 1º–2º ESO · Números racionales y operaciones'],
  },
  {
    id: 'COMP-M02-05',
    topicId: 'mcd-mcm-primos',
    areaId: 'M02',
    subarea: 'Primos, factorización, m.c.d. y m.c.m.',
    prerequisites: ['COMP-M02-03'],
    related: ['COMP-M04-03', 'COMP-M02-06'],
    workedExample: {
      problem: 'Calcula M.C.D.(24, 36) y m.c.m.(24, 36).',
      steps: [
        'Factorizamos en primos: 24 = 2³ × 3 y 36 = 2² × 3².',
        'M.C.D. (comunes al menor exponente) = 2² × 3 = 12.',
        'm.c.m. (comunes y no comunes al mayor exponente) = 2³ × 3² = 72.',
      ],
      answer: 'M.C.D. = 12 · m.c.m. = 72',
    },
    commonErrors: ['Intercambiar la regla de M.C.D. con la de m.c.m.', 'Considerar que el 1 es número primo.'],
    misconceptions: ['Creer que el m.c.m. es más pequeño que el M.C.D. por la palabra "mínimo".'],
    progressiveHints: [
      'M.C.D. divide a ambos (es ≤ los dos números). m.c.m. es múltiplo de ambos (es ≥ los dos números).',
      'Descompón primero ambos números dividiendo por 2, 3, 5, 7...',
      'Comprueba la identidad de oro: a × b = M.C.D.(a,b) × m.c.m.(a,b).',
    ],
    recovery: ['Explorar la factorización prima visual en el laboratorio Potencias y Factores.'],
    extension: ['Usar el algoritmo de Euclides para calcular el M.C.D. de números grandes rápidamente.'],
    refs: ['LOMLOE 1º ESO · Teorema Fundamental de la Aritmética'],
  },
  {
    id: 'COMP-M02-06',
    topicId: 'potencias-raices',
    areaId: 'M02',
    subarea: 'Potencias y raíces',
    prerequisites: ['COMP-M02-05'],
    related: ['COMP-M09-03', 'COMP-M06-04'],
    workedExample: {
      problem: 'Simplifica (2³ × 2⁴) ÷ 2⁵.',
      steps: [
        'Producto de igual base: sumamos exponentes → 2³⁺⁴ = 2⁷.',
        'Cociente de igual base: restamos exponentes → 2⁷⁻⁵ = 2².',
        'Evaluamos: 2² = 4.',
      ],
      answer: '2² = 4',
    },
    commonErrors: ['Multiplicar base por exponente (3⁴ = 12 en lugar de 81).', 'Sumar exponentes cuando las bases son diferentes.'],
    misconceptions: ['Pensar que a⁰ vale 0 (para a ≠ 0 siempre vale 1).'],
    progressiveHints: [
      'Una potencia aⁿ multiplica la base a consigo misma n veces.',
      'Con misma base: multiplicar suma exponentes, dividir resta exponentes, potencia de potencia los multiplica.',
      'La raíz cuadrada √N busca el lado de un cuadrado de área N.',
    ],
    recovery: ['Construir cuadrados perfectos y revisar bases repetidas en Potencias y Factores.'],
    extension: ['Expresar distancias astronómicas (1,5 × 10⁸ km) y tamaños microscópicos en notación científica.'],
    refs: ['LOMLOE 1º–2º ESO · Potencias, raíces y notación científica'],
  },
  {
    id: 'COMP-M05-01',
    topicId: 'razones-porcentajes',
    areaId: 'M05',
    subarea: 'Razones, proporcionalidad directa y porcentajes',
    prerequisites: ['COMP-M04-03'],
    related: ['COMP-M15-01', 'COMP-M08-03', 'COMP-M14-02'],
    workedExample: {
      problem: 'Una chaqueta de 60 € tiene un 25% de descuento. ¿Cuánto pagas?',
      steps: [
        '25% equivale a 1/4 del precio original: 60 ÷ 4 = 15 € de descuento.',
        'Restamos el descuento: 60 − 15 = 45 €.',
        'Alternativa rápida: pagar el 75% → 60 × 0,75 = 45 €.',
      ],
      answer: '45 €',
    },
    commonErrors: ['Creer que subir un 20% y luego bajar un 20% vuelve al precio inicial.', 'Aplicar regla de tres a situaciones que NO son proporcionales (como la edad y la estatura).'],
    misconceptions: ['Confundir la cantidad descontada con el precio final a pagar.'],
    progressiveHints: [
      'Calcula primero el 10% (dividiendo entre 10) o el valor de 1 unidad (reducción a la unidad).',
      'Comprueba si al duplicar una magnitud se duplica exactamente la otra antes de aplicar proporción directa.',
      'Un descuento del p% significa pagar el (100 − p)% del total.',
    ],
    recovery: ['Experimentar en el Mezclador Proporcional de Recta y Proporciones.'],
    extension: ['Resolver encadenamientos de IVA (+21%) y descuento (−15%) analizando si importa el orden.'],
    refs: ['LOMLOE 1º–2º ESO · Proporcionalidad y porcentajes'],
  },
  {
    id: 'COMP-M15-01',
    topicId: 'matematicas-financieras',
    areaId: 'M15',
    subarea: 'Presupuestos, precio unitario e interés simple',
    prerequisites: ['COMP-M04-02', 'COMP-M05-01'],
    related: ['COMP-M18-01'],
    workedExample: {
      problem: 'Pack A: 4 yogures por 2,40 €. Pack B: 6 yogures por 3,30 €. ¿Cuál conviene más por unidad?',
      steps: [
        'Calculamos precio por unidad en A: 2,40 ÷ 4 = 0,60 €/yogur.',
        'Calculamos precio por unidad en B: 3,30 ÷ 6 = 0,55 €/yogur.',
        'El Pack B ahorra 0,05 € en cada unidad.',
      ],
      answer: 'Pack B (0,55 € por unidad)',
    },
    commonErrors: ['Comparar solo el precio total del envase sin dividir entre la cantidad.', 'Olvidar convertir la tasa de porcentaje a decimal en I = C · r · t.'],
    misconceptions: ['Creer que el envase más grande es siempre automáticamente más económico por unidad.'],
    progressiveHints: [
      'Divide siempre Precio Total ÷ Cantidad para obtener el precio unitario comparable.',
      'En un presupuesto: Ahorro = Ingresos − Gastos.',
      'En interés simple anual: I = Capital × (tasa / 100) × años.',
    ],
    recovery: ['Gestionar una compra con límite de dinero en el laboratorio Presupuestos y Optimización.'],
    extension: ['Comparar el interés simple frente al interés compuesto a 5 años para entender el crecimiento exponencial.'],
    refs: ['OCDE PISA Competencia Financiera', 'LOMLOE Educación Económica y Financiera'],
  },
  {
    id: 'COMP-M08-03',
    topicId: 'magnitudes-escalas',
    areaId: 'M08',
    subarea: 'Superficie, volumen, escalas y velocidad',
    prerequisites: ['COMP-M08-01', 'COMP-M05-01'],
    related: ['COMP-M07-03', 'COMP-M18-01'],
    workedExample: {
      problem: 'En un mapa a escala 1:50 000 dos pueblos están a 4 cm. ¿Cuántos km los separan en realidad?',
      steps: [
        '1 cm en el mapa equivale a 50 000 cm reales.',
        '4 cm × 50 000 = 200 000 cm reales.',
        'Convertimos a km (÷100 000): 200 000 cm = 2 km.',
      ],
      answer: '2 km',
    },
    commonErrors: ['Usar saltos de ×10 en vez de ×100 en unidades cuadradas (m² ↔ cm²).', 'Olvidar que 1 dm³ = 1 litro.'],
    misconceptions: ['Confundir una escala 1:100 con 1:1 000 al pensar cuál muestra más detalle.'],
    progressiveHints: [
      'Superficie salta de ×100 en ×100; volumen salta de ×1 000 en ×1 000.',
      'Para pasar de km/h a m/s divide entre 3,6 (y multiplica por 3,6 al revés).',
      'En escala 1:N, multiplica la medida del plano por N y convierte a metros o kilómetros.',
    ],
    recovery: ['Practicar saltos ×100 en Escalera de Unidades y escalas 1:N en Presupuestos y Escalas.'],
    extension: ['Dibujar el plano a escala 1:50 de tu habitación incluyendo muebles reales.'],
    refs: ['LOMLOE 1º–2º ESO · Magnitudes derivadas y escalas'],
  },
  {
    id: 'COMP-M06-03',
    topicId: 'angulos-poligonos-circulo',
    areaId: 'M06',
    subarea: 'Círculo y polígonos',
    prerequisites: ['COMP-M06-01', 'COMP-M06-02'],
    related: ['COMP-M06-04', 'COMP-M07-03'],
    workedExample: {
      problem: 'Halla la suma de ángulos interiores de un hexágono (6 lados) y el área de un círculo de radio 5 cm.',
      steps: [
        'Un hexágono se triangula en (6 − 2) = 4 triángulos → 4 × 180° = 720°.',
        'Para el círculo: A = π · r² = 3,14 × 5² = 3,14 × 25 = 78,5 cm².',
      ],
      answer: '720° y 78,5 cm²',
    },
    commonErrors: ['Confundir L = 2πr con A = πr².', 'Usar el diámetro en lugar del radio dentro de πr².'],
    misconceptions: ['Creer que π vale exactamente 3,14 en vez de ser una razón irracional circunferencia/diámetro.'],
    progressiveHints: [
      'Suma de ángulos de un polígono de n lados: (n − 2) × 180°.',
      'Comprueba siempre si el dato es el radio (r) o el diámetro (d = 2r).',
      'Área siempre lleva radio al cuadrado (r²); longitud lleva 2r.',
    ],
    recovery: ['Explorar ángulos en el Taller de Relojes y Ángulos.'],
    extension: ['Calcular el área de una corona circular restando el círculo interior al exterior.'],
    refs: ['LOMLOE 1º–2º ESO · Polígonos regulares y circunferencia'],
  },
  {
    id: 'COMP-M09-01',
    topicId: 'lenguaje-algebraico',
    areaId: 'M09',
    subarea: 'Patrones y lenguaje algebraico',
    prerequisites: ['COMP-M02-04'],
    related: ['COMP-M09-02', 'COMP-M16-01'],
    workedExample: {
      problem: 'Simplifica 5x + 3 + 2x − 1 y evalúa para x = 4.',
      steps: [
        'Agrupamos términos con x: 5x + 2x = 7x.',
        'Agrupamos números independientes: 3 − 1 = 2 → expresión 7x + 2.',
        'Evaluamos en x = 4: 7(4) + 2 = 28 + 2 = 30.',
      ],
      answer: '7x + 2 (valor 30)',
    },
    commonErrors: ['Sumar términos no semejantes (escribir 3x + 2 = 5x).', 'Leer 2x cuando x = 4 como "24" en lugar de 2 × 4 = 8.'],
    misconceptions: ['Creer que una letra representa siempre una etiqueta de objeto ("m de manzanas") en lugar de un número variable.'],
    progressiveHints: [
      'La letra x representa una cantidad desconocida o variable, como una caja cerrada.',
      'Solo puedes sumar o restar términos con exactamente la misma parte literal.',
      'Al evaluar, sustituye la letra con paréntesis y respeta PEMDAS.',
    ],
    recovery: ['Descubrir reglas de entrada/salida en la Máquina Misteriosa (Fábrica de Operaciones).'],
    extension: ['Generalizar la fórmula del término n-ésimo de una sucesión geométrica de palillos.'],
    refs: ['LOMLOE 1º ESO · Sentido algebraico y generalización'],
  },
  {
    id: 'COMP-M09-02',
    topicId: 'ecuaciones-balanza',
    areaId: 'M09',
    subarea: 'Balanza y ecuaciones de 1er grado',
    prerequisites: ['COMP-M09-01', 'COMP-M01-02'],
    related: ['COMP-M14-02', 'COMP-M09-04'],
    workedExample: {
      problem: 'Resuelve 3x + 5 = 20 y comprueba la solución.',
      steps: [
        'Restamos 5 en ambos miembros para mantener la balanza equilibrada: 3x = 15.',
        'Dividimos ambos miembros entre 3: x = 5.',
        'Comprobación: 3(5) + 5 = 15 + 5 = 20 ✓.',
      ],
      answer: 'x = 5',
    },
    commonErrors: ['Pasar un término sumando sin cambiar el signo.', 'Dividir solo un término del miembro contrario.'],
    misconceptions: ['Ver el signo "=" como "aquí viene la respuesta" en lugar de una relación de equivalencia simétrica.'],
    progressiveHints: [
      'Piensa en dos platos en equilibrio: lo que hagas a la izquierda, hazlo igual a la derecha.',
      'Elimina primero las sumas o restas sueltas, y por último divide entre el coeficiente de x.',
      'Sustituye siempre tu valor de x en la ecuación original para comprobarlo.',
    ],
    recovery: ['Resolver paso a paso manipulando cajas y pesas en la Balanza Algebraica.'],
    extension: ['Resolver ecuaciones con incógnita en ambos miembros (5x − 3 = 2x + 9) y desigualdades sencillas.'],
    refs: ['LOMLOE 1º–2º ESO · Ecuaciones lineales y equivalencia'],
  },
  {
    id: 'COMP-M11-02',
    topicId: 'estadistica-graficos-eso',
    areaId: 'M11',
    subarea: 'Media, mediana, moda y rango',
    prerequisites: ['COMP-M11-01'],
    related: ['COMP-M12-01', 'COMP-M12-02'],
    workedExample: {
      problem: 'Halla la mediana y el rango de [12, 4, 9, 4, 21].',
      steps: [
        'Ordenamos de menor a mayor: [4, 4, 9, 12, 21].',
        'El valor exactamente central es 9 → Mediana = 9.',
        'Rango = Máx − Mín = 21 − 4 = 17.',
      ],
      answer: 'Mediana = 9 · Rango = 17',
    },
    commonErrors: ['Elegir el dato del medio SIN ordenar primero la lista.', 'Confundir mediana con media.'],
    misconceptions: ['Creer que la media siempre representa bien al grupo aunque exista un valor extremo gigante.'],
    progressiveHints: [
      'Paso 1 obligatorio: ordena siempre los datos de menor a mayor.',
      'Si hay cantidad par de datos, la mediana es el promedio de los dos valores centrales.',
      'El rango mide la dispersión total: Máximo menos Mínimo.',
    ],
    recovery: ['Experimentar con valores atípicos en el Taller de Estadística en Vivo.'],
    extension: ['Analizar dos conjuntos con igual media pero distinto rango para explicar la variabilidad.'],
    refs: ['LOMLOE 1º–2º ESO · Parámetros de centralización y dispersión'],
  },
  {
    id: 'COMP-M12-01',
    topicId: 'azar-combinatoria-constructores',
    areaId: 'M12',
    subarea: 'Diagramas de árbol y Laplace',
    prerequisites: ['COMP-M02-01', 'COMP-M04-01'],
    related: ['COMP-M12-02', 'COMP-M11-02'],
    workedExample: {
      problem: 'Tienes 3 camisetas y 4 pantalones. ¿Cuántos conjuntos distintos puedes formar?',
      steps: [
        'Cada una de las 3 camisetas abre un árbol de 4 ramas de pantalones.',
        'Aplicamos el principio multiplicativo: 3 × 4 = 12 conjuntos.',
      ],
      answer: '12 combinaciones',
    },
    commonErrors: ['Sumar las opciones (3 + 4 = 7) en vez de multiplicarlas.', 'Contar dos veces parejas desordenadas o olvidar simplificar probabilidades.'],
    misconceptions: ['Creer que los sucesos aleatorios tienen memoria ("ya toca que salga 6").'],
    progressiveHints: [
      'Dibuja mentalmente las ramas de un diagrama de árbol para cada elección independiente.',
      'Multiplica el número de opciones de cada etapa del árbol.',
      'Para la regla de Laplace divide casos favorables entre casos totales posibles.',
    ],
    recovery: ['Lanzar experimentos y comparar frecuencias en el Simulador de Probabilidad.'],
    extension: ['Construir el espacio muestral completo de sumar dos dados (36 casos) y hallar la suma más probable (7).'],
    refs: ['LOMLOE 1º–2º ESO · Recuento sistemático y probabilidad elemental'],
  },
  {
    id: 'COMP-M13-01',
    topicId: 'logica-razonamiento',
    areaId: 'M13',
    subarea: 'Contraejemplos, inducción y deducción',
    prerequisites: ['COMP-M02-03'],
    related: ['COMP-M16-01', 'COMP-M17-01'],
    workedExample: {
      problem: 'Alguien afirma: "Todos los números impares mayores que 1 son primos". ¿Es verdad?',
      steps: [
        'Probamos los primeros: 3 (primo), 5 (primo), 7 (primo). ¡Cuidado con precipitarse!',
        'Probamos el siguiente impar: 9 = 3 × 3 (es compuesto).',
        'Un solo contraejemplo (9) refuta por completo una afirmación universal.',
      ],
      answer: 'Falso · Contraejemplos: 9, 15, 21...',
    },
    commonErrors: ['Creer que comprobar 3 ejemplos demuestra que una regla vale para todos los números.'],
    misconceptions: ['Confundir "si A entonces B" con su recíproco "si B entonces A" (ej. todo cuadrado es rectángulo, pero no al revés).'],
    progressiveHints: [
      'Para probar que un "siempre" es falso, solo necesitas encontrar UN contraejemplo.',
      'Comprueba casos frontera: 0, 1, 2 (el único primo par) y números negativos.',
      'Organiza las pistas en una tabla de descarte para detectar contradicciones.',
    ],
    recovery: ['Clasificar afirmaciones matemáticas en Verdaderas siempre / Falsas con contraejemplo.'],
    extension: ['Demostrar deductivamente por qué la suma de dos números impares (2a+1)+(2b+1) siempre es par.'],
    refs: ['NCTM Reasoning & Proof Standards', 'LOMLOE Razonamiento y Argumentación'],
  },
  {
    id: 'COMP-M16-01',
    topicId: 'pensamiento-computacional',
    areaId: 'M16',
    subarea: 'Algoritmos, condiciones, bucles y depuración',
    prerequisites: ['COMP-M02-04', 'COMP-M09-01'],
    related: ['COMP-M13-01'],
    workedExample: {
      problem: 'Traza: x = 2. REPETIR 3 veces: { x = x × 2 + 1 }. ¿Qué valor final tiene x?',
      steps: [
        'Iteración 1: x = 2 × 2 + 1 = 5.',
        'Iteración 2: x = 5 × 2 + 1 = 11.',
        'Iteración 3: x = 11 × 2 + 1 = 23.',
      ],
      answer: '23',
    },
    commonErrors: ['Evaluar el bucle una vez de más o una de menos.', 'Olvidar actualizar el valor de la variable entre iteraciones.'],
    misconceptions: ['Confundir la asignación informática x = x + 1 con una ecuación algebraica imposible.'],
    progressiveHints: [
      'Haz una tabla de seguimiento paso a paso anotando el valor actual de la variable en cada vuelta.',
      'En una condición SI/SINO, ejecuta solo la rama que se cumple y salta la otra.',
      'Para depurar un error (bug), compara tu salida esperada con la que produce el algoritmo en un caso pequeño.',
    ],
    recovery: ['Experimentar reglas entrada → salida en la Máquina Misteriosa (Fábrica de Operaciones).'],
    extension: ['Optimizar un algoritmo de búsqueda comparando búsqueda lineal frente a búsqueda binaria en 100 elementos.'],
    refs: ['LOMLOE Pensamiento Computacional', 'Wing — Computational Thinking Framework'],
  },
  {
    id: 'COMP-M14-02',
    topicId: 'problemas-algebra-proporcion',
    areaId: 'M14',
    subarea: 'Problemas de álgebra y proporcionalidad inversa',
    prerequisites: ['COMP-M09-02', 'COMP-M05-01'],
    related: ['COMP-M14-01', 'COMP-M18-01'],
    workedExample: {
      problem: '4 pintores tardan 6 días en pintar un colegio. ¿Cuánto tardarán 6 pintores al mismo ritmo?',
      steps: [
        'Más pintores tardan MENOS días → proporcionalidad inversa (x · y = k).',
        'El trabajo total constante es 4 × 6 = 24 días-pintor.',
        'Con 6 pintores: 24 ÷ 6 = 4 días.',
      ],
      answer: '4 días',
    },
    commonErrors: ['Aplicar proporcionalidad directa cuando la relación es inversa (concluir que más obreros tardan más días).'],
    misconceptions: ['Creer que cualquier tabla de dos columnas se resuelve con regla de tres directa.'],
    progressiveHints: [
      'Pregúntate primero: si duplico una cantidad, ¿la otra se duplica (directa) o se reduce a la mitad (inversa)?',
      'En proporcionalidad inversa, el producto (personas × tiempo) permanece constante.',
      'Comprueba siempre que tu respuesta tenga lógica real.',
    ],
    recovery: ['Practicar traducciones de enunciados sencillos a ecuaciones de un paso.'],
    extension: ['Resolver problemas donde dos grifos llenan un depósito a ritmos distintos sumando caudales.'],
    refs: ['LOMLOE 2º ESO · Modelización algebraica y proporcionalidad'],
  },
  // ===================== ESTRATEGAS (14–16) =====================
  {
    id: 'COMP-M09-03',
    topicId: 'polinomios-identidades',
    areaId: 'M09',
    subarea: 'Polinomios e identidades notables',
    prerequisites: ['COMP-M09-01', 'COMP-M02-06'],
    related: ['COMP-M09-04'],
    workedExample: {
      problem: 'Desarrolla (x + 5)².',
      steps: [
        'Aplicamos (a + b)² = a² + 2ab + b² con a = x y b = 5.',
        'Obtenemos x² + 2·x·5 + 5² = x² + 10x + 25.',
      ],
      answer: 'x² + 10x + 25',
    },
    commonErrors: ['Olvidar el doble producto 2ab y escribir (x + 5)² = x² + 25.'],
    misconceptions: ['Creer que la potenciación se distribuye sobre la suma.'],
    progressiveHints: [
      'Recuerda el cuadrado de lado (a + b) dividido en 4 zonas: a², b² y dos rectángulos ab.',
      'En (a − b)², el término central es negativo (−2ab) pero b² siempre es positivo.',
      'Suma por diferencia (a + b)(a − b) cancela los términos cruzados y deja a² − b².',
    ],
    recovery: ['Manipular el demostrador geométrico de (a + b)² en Potencias y Factores.'],
    extension: ['Usar (a+b)(a−b) = a² − b² para calcular mentalmente 48 × 52 = 50² − 2² = 2 496.'],
    refs: ['LOMLOE 3º ESO · Polinomios e identidades notables'],
  },
  {
    id: 'COMP-M09-04',
    topicId: 'sistemas-cuadraticas',
    areaId: 'M09',
    subarea: 'Sistemas 2×2 y ecuaciones cuadráticas',
    prerequisites: ['COMP-M09-02', 'COMP-M09-03'],
    related: ['COMP-M10-01'],
    workedExample: {
      problem: 'Resuelve x² − 5x + 6 = 0.',
      steps: [
        'Identificamos a = 1, b = −5, c = 6. Discriminante Δ = (−5)² − 4(1)(6) = 1.',
        'x = (5 ± 1) / 2 → x₁ = 3 y x₂ = 2.',
        'Factorización comprobada: (x − 2)(x − 3) = 0.',
      ],
      answer: 'x₁ = 2, x₂ = 3',
    },
    commonErrors: ['Olvidar el signo ± y dar una sola raíz.', 'Cambiar el signo de −b incorrectamente cuando b es negativo.'],
    misconceptions: ['Creer que toda ecuación de 2º grado tiene siempre dos soluciones reales (depende del discriminante Δ).'],
    progressiveHints: [
      'En sistemas 2×2, busca si sumar o restar las dos ecuaciones elimina una incógnita al instante.',
      'En cuadráticas, calcula primero el discriminante Δ = b² − 4ac.',
      'Comprueba tus raíces sustituyendo o verificando suma = −b/a y producto = c/a.',
    ],
    recovery: ['Visualizar el corte de dos rectas o las raíces de una parábola en el Graficador de Funciones.'],
    extension: ['Interpretar geométricamente sistemas compatibles determinados, indeterminados e incompatibles.'],
    refs: ['LOMLOE 3º–4º ESO · Sistemas lineales y ecuaciones de segundo grado'],
  },
  {
    id: 'COMP-M10-01',
    topicId: 'funciones-cartesiano',
    areaId: 'M10',
    subarea: 'Funciones lineales, cuadráticas y gráficas',
    prerequisites: ['COMP-M07-02', 'COMP-M09-02'],
    related: ['COMP-M09-04', 'COMP-M18-01'],
    workedExample: {
      problem: 'Para f(x) = 2x − 3, halla pendiente, corte con el eje Y y f(5).',
      steps: [
        'La pendiente es m = 2 (crece 2 unidades en y por cada +1 en x).',
        'El corte con el eje Y ocurre en x = 0: (0, −3).',
        'f(5) = 2(5) − 3 = 7.',
      ],
      answer: 'm = 2 · corte (0, −3) · f(5) = 7',
    },
    commonErrors: ['Confundir la pendiente m con la ordenada en el origen b.', 'Invertir Δx/Δy al calcular la pendiente entre dos puntos.'],
    misconceptions: ['Creer que toda gráfica lineal pasa por el origen (0, 0).'],
    progressiveHints: [
      'Pendiente m = cambio vertical (Δy) dividido entre cambio horizontal (Δx).',
      'En parábolas y = ax² + bx + c, el vértice siempre está en xᵥ = −b / (2a).',
      'Construye una tabla de 3 valores sencillos (x = −1, 0, 1) para verificar tu gráfica.',
    ],
    recovery: ['Deslizar m, b, a y c en vivo en el Graficador de Funciones.'],
    extension: ['Modelar el punto de equilibrio donde dos tarifas de móvil (fija vs por GB) cuestan exactamente igual.'],
    refs: ['LOMLOE 3º–4º ESO · Funciones y representación gráfica'],
  },
  {
    id: 'COMP-M06-04',
    topicId: 'pitagoras-trigonometria',
    areaId: 'M06',
    subarea: 'Pitágoras y trigonometría',
    prerequisites: ['COMP-M06-03', 'COMP-M02-06'],
    related: ['COMP-M07-03'],
    workedExample: {
      problem: 'Un triángulo rectángulo tiene catetos 6 cm y 8 cm. Halla la hipotenusa c.',
      steps: [
        'Aplicamos a² + b² = c²: 6² + 8² = 36 + 64 = 100.',
        'Calculamos la raíz cuadrada: c = √100 = 10 cm.',
      ],
      answer: '10 cm',
    },
    commonErrors: ['Sumar en vez de restar cuando la incógnita es un cateto.', 'Olvidar extraer la raíz cuadrada al final.'],
    misconceptions: ['Aplicar Pitágoras a triángulos que no tienen un ángulo recto de 90°.'],
    progressiveHints: [
      'Identifica siempre primero la hipotenusa (el lado más largo, opuesto al ángulo de 90°).',
      'Si buscas hipotenusa, suma cuadrados; si buscas cateto, resta c² − cateto².',
      'En trigonometría usa SOH-CAH-TOA según la posición respecto al ángulo θ.',
    ],
    recovery: ['Comprobar áreas cuadradas a² + b² = c² en el laboratorio Geoplano y Pitágoras.'],
    extension: ['Calcular la altura de un edificio midiendo la distancia a su base y el ángulo de elevación con tangente.'],
    refs: ['LOMLOE 3º–4º ESO · Teorema de Pitágoras y trigonometría'],
  },
  {
    id: 'COMP-M07-03',
    topicId: 'geometria-3d-tales',
    areaId: 'M07',
    subarea: 'Volúmenes y semejanza 3D (Tales)',
    prerequisites: ['COMP-M07-01', 'COMP-M06-03', 'COMP-M08-03'],
    related: ['COMP-M06-04'],
    workedExample: {
      problem: 'Un cilindro tiene radio r = 3 cm y altura h = 10 cm. Halla su volumen (π = 3,14).',
      steps: [
        'Área de la base circular: A = 3,14 × 3² = 28,26 cm².',
        'Multiplicamos por la altura de la pila: V = 28,26 × 10 = 282,6 cm³.',
      ],
      answer: '282,6 cm³',
    },
    commonErrors: ['Olvidar dividir entre 3 en pirámides y conos.', 'Aplicar factor k en vez de k³ al escalar volúmenes.'],
    misconceptions: ['Creer que duplicar el radio de un envase cilíndrico solo duplica su capacidad (la cuadruplica porque r²).'],
    progressiveHints: [
      'Prismas y cilindros: V = Área_base × altura. Pirámides y conos: divide entre 3.',
      'En el Teorema de Tales, la razón entre altura y sombra es igual en objetos paralelos.',
      'Escala k: longitudes ×k, áreas ×k², volúmenes ×k³.',
    ],
    recovery: ['Manipular dimensiones y desarrollos en el laboratorio Cuerpos 3D y Volúmenes.'],
    extension: ['Diseñar un envase cilíndrico de 1 litro (1 000 cm³) minimizando el cartón superficial usado.'],
    refs: ['LOMLOE 3º–4º ESO · Semejanza, Tales y cuerpos de revolución'],
  },
  {
    id: 'COMP-M12-02',
    topicId: 'probabilidad-estadistica',
    areaId: 'M12',
    subarea: 'Probabilidad compuesta y grandes números',
    prerequisites: ['COMP-M12-01', 'COMP-M11-02'],
    related: ['COMP-M18-01'],
    workedExample: {
      problem: 'Lanzas dos monedas equilibradas. ¿Cuál es la probabilidad de obtener al menos una cara?',
      steps: [
        'Espacio muestral equiprobable: {CC, CX, XC, XX} (4 casos).',
        'Suceso complementario ("ninguna cara") = {XX} → P = 1/4.',
        'P(al menos una cara) = 1 − 1/4 = 3/4 (75%).',
      ],
      answer: '3/4 (75%)',
    },
    commonErrors: ['Sumar probabilidades de sucesos independientes en lugar de multiplicarlas.', 'Creer que {CX} y {XC} son un único resultado equiprobable con {CC}.'],
    misconceptions: ['Falacia del jugador: pensar que tras 5 cruces seguidas la siguiente moneda "debe" salir cara.'],
    progressiveHints: [
      'Usa el suceso complementario P(A) = 1 − P(no A) cuando aparezca "al menos uno".',
      'Para sucesos independientes simultáneos, multiplica sus probabilidades a lo largo de la rama del árbol.',
      'Recuerda que toda probabilidad está siempre comprendida entre 0 y 1.',
    ],
    recovery: ['Ejecutar simulaciones de 100 giros en el Simulador de Probabilidad.'],
    extension: ['Analizar la paradoja del cumpleaños o comparar apuestas usando esperanza matemática.'],
    refs: ['LOMLOE 3º–4º ESO · Probabilidad compuesta y condicionada'],
  },
  {
    id: 'COMP-M18-01',
    topicId: 'problemas-modelizacion',
    areaId: 'M18',
    subarea: 'Modelización, simulación y limitaciones',
    prerequisites: ['COMP-M15-01', 'COMP-M10-01', 'COMP-M14-02'],
    related: ['COMP-M12-02', 'COMP-M08-03'],
    workedExample: {
      problem: 'Dos trenes salen a la vez separados por 300 km, a 70 km/h y 80 km/h uno hacia el otro. ¿Cuándo se cruzan?',
      steps: [
        'Definimos variable t (horas) y modelo de acercamiento: velocidad relativa = 70 + 80 = 150 km/h.',
        'Planteamos 150 · t = 300 → t = 2 horas.',
        'Interpretación y limitación: se cruzan a las 2 h suponiendo velocidad constante sin paradas.',
      ],
      answer: 'En 2 horas (a 140 km del primero)',
    },
    commonErrors: ['Mezclar unidades incompatibles (km/h con minutos) dentro de la misma fórmula.', 'Aceptar resultados matemáticamente válidos pero físicamente imposibles (tiempos negativos).'],
    misconceptions: ['Creer que un modelo matemático es idéntico a la realidad en vez de una aproximación con supuestos explícitos.'],
    progressiveHints: [
      'Identifica variables, fija las mismas unidades y explícita qué supuestos simplificas.',
      'Traduce la relación a una ecuación, función o simulación numérica.',
      'Evalúa la solución en el contexto real y pregúntate qué limitaciones tiene tu modelo.',
    ],
    recovery: ['Explorar optimización con restricciones en Presupuestos, Escalas y Optimización.'],
    extension: ['Diseñar un proyecto de eficiencia energética modelando el ahorro mensual de paneles solares.'],
    refs: ['OCDE PISA Ciclo de Modelización Matemática', 'LOMLOE 4º ESO · Modelización STEM'],
  },
];

const NODE_SPECS: NodeSpec[] = [...BASE_NODE_SPECS, ...EXTENDED_NODE_SPECS];

// Build full CompetencyNode objects with auto-wired downstream `nextCompetencies`
const rawMap = new Map<string, NodeSpec>(NODE_SPECS.map((s) => [s.id, s]));

export const COMPETENCY_NODES: CompetencyNode[] = NODE_SPECS.map((spec) => {
  const topic = getTopicById(spec.topicId);
  const nextCompetencies = NODE_SPECS.filter((other) => other.prerequisites.includes(spec.id)).map(
    (other) => other.id
  );
  const levelText =
    topic.trackId === 'exploradores'
      ? 'Exploradores · 8–10 años (3º–5º Primaria)'
      : topic.trackId === 'constructores'
      ? 'Constructores · 11–13 años (6º Primaria–2º ESO)'
      : 'Estrategas · 14–16 años (3º–4º ESO)';

  const cleanShort = topic.shortTitle.replace(/\s*·\s*M\d+/gi, '').trim();

  return {
    id: spec.id,
    topicId: spec.topicId,
    areaId: spec.areaId,
    subarea: spec.subarea,
    name: topic.title,
    description: topic.summary,
    pedagogicalGoal: `Comprender, representar visualmente y aplicar ${cleanShort.toLowerCase()} en situaciones cotidianas y científicas.`,
    indicativeLevel: levelText,
    trackId: topic.trackId,
    prerequisites: spec.prerequisites,
    relatedCompetencies: spec.related,
    nextCompetencies,
    explanation: `${topic.summary} Fórmula o principio clave: ${topic.keyFormula}.`,
    visualRepresentations: [
      `Concreto: ${topic.cpaStages.concreto}`,
      `Pictórico: ${topic.cpaStages.pictorico}`,
      `Laboratorio interactivo: ${topic.labLabel}`,
    ],
    workedExample: spec.workedExample,
    guidedExercisePrompt: `Resuelve 3 ejercicios en nivel Inicial usando pistas socráticas progresivas sobre ${cleanShort}.`,
    autonomousExercisePrompt: `Completa una serie de 5 ejercicios en nivel Intermedio o Desafío sin ayuda y comprueba cada resultado.`,
    applicationProblem: `Contexto real: ${topic.realWorldHook}`,
    commonErrors: spec.commonErrors,
    misconceptions: spec.misconceptions,
    progressiveHints: spec.progressiveHints,
    evaluationCriteria: [
      `Explica con sus propias palabras el porqué del procedimiento en ${cleanShort}.`,
      'Aplica representaciones visuales o esquemas para comprobar la coherencia de la respuesta.',
      'Resuelve ejercicios variados y problemas contextualizados en distintos intereses.',
    ],
    masteryCriteria: 'Alcanzar ≥ 80% de dominio en práctica adaptativa y completar el descubrimiento guiado en su laboratorio.',
    recoveryActivities: spec.recovery,
    extensionActivities: spec.extension,
    curriculumReferences: spec.refs,
  };
});

export const CANONICAL_PATHS: CanonicalPath[] = [
  {
    id: 'ruta-numerica-proporcional',
    title: 'Cadena Maestra: Sentido multiplicativo → Divisibilidad → Fracciones → Proporcionalidad → Finanzas → Modelización',
    description:
      'La columna vertebral del pensamiento cuantitativo desde 8 hasta 16 años: cada competencia desbloquea directamente la siguiente.',
    nodeIds: [
      'COMP-M02-01',
      'COMP-M02-03',
      'COMP-M04-01',
      'COMP-M04-03',
      'COMP-M05-01',
      'COMP-M15-01',
      'COMP-M18-01',
    ],
  },
  {
    id: 'ruta-algebra-computacion',
    title: 'Cadena Algebraica y Computacional: Cálculo mental → Jerarquía → Álgebra → Balanza → Algoritmos → Funciones',
    description:
      'Construye el pensamiento algebraico sin memorización ciega, conectando patrones numéricos con código y gráficas.',
    nodeIds: [
      'COMP-M03-01',
      'COMP-M02-04',
      'COMP-M09-01',
      'COMP-M09-02',
      'COMP-M16-01',
      'COMP-M09-04',
      'COMP-M10-01',
    ],
  },
  {
    id: 'ruta-geometria-espacio',
    title: 'Cadena Geométrica y Espacial: Polígonos → Ángulos y simetría → Cuerpos 3D → Círculo → Pitágoras → Volúmenes 3D',
    description:
      'Justifica visualmente áreas, giros, desarrollos planos, teorema de Pitágoras y semejanza tridimensional.',
    nodeIds: [
      'COMP-M06-01',
      'COMP-M06-02',
      'COMP-M07-01',
      'COMP-M06-03',
      'COMP-M06-04',
      'COMP-M07-03',
    ],
  },
  {
    id: 'ruta-datos-azar-logica',
    title: 'Cadena de Datos, Azar y Lógica: Gráficos → Estadística → Combinatoria → Lógica y contraejemplos → Probabilidad',
    description:
      'Aprende a leer datos con espíritu crítico, argumentar con contraejemplos y tomar decisiones bajo incertidumbre.',
    nodeIds: [
      'COMP-M11-01',
      'COMP-M11-02',
      'COMP-M12-01',
      'COMP-M13-01',
      'COMP-M12-02',
    ],
  },
];

export function getKnowledgeAreaById(areaId: KnowledgeAreaId): KnowledgeArea {
  return KNOWLEDGE_AREAS.find((a) => a.id === areaId) ?? KNOWLEDGE_AREAS[0];
}

export function getCompetencyById(id: string): CompetencyNode | undefined {
  return COMPETENCY_NODES.find((c) => c.id === id);
}

export function getCompetencyByTopicId(topicId: TopicId): CompetencyNode | undefined {
  return COMPETENCY_NODES.find((c) => c.topicId === topicId);
}

export function getCompetenciesByArea(areaId: KnowledgeAreaId): CompetencyNode[] {
  return COMPETENCY_NODES.filter((c) => c.areaId === areaId);
}

export function getDependencyNeighborhood(id: string): {
  prerequisites: CompetencyNode[];
  related: CompetencyNode[];
  next: CompetencyNode[];
} {
  const node = getCompetencyById(id);
  if (!node) {
    return { prerequisites: [], related: [], next: [] };
  }
  return {
    prerequisites: node.prerequisites
      .map((pid) => getCompetencyById(pid))
      .filter((n): n is CompetencyNode => Boolean(n)),
    related: node.relatedCompetencies
      .map((rid) => getCompetencyById(rid))
      .filter((n): n is CompetencyNode => Boolean(n)),
    next: node.nextCompetencies
      .map((nid) => getCompetencyById(nid))
      .filter((n): n is CompetencyNode => Boolean(n)),
  };
}

export function getAreaMasterySummary(
  progress: StudentProgress,
  areaId: KnowledgeAreaId
): { averageMastery: number; count: number; masteredCount: number } {
  const nodes = getCompetenciesByArea(areaId);
  if (nodes.length === 0) return { averageMastery: 0, count: 0, masteredCount: 0 };
  let total = 0;
  let mastered = 0;
  for (const node of nodes) {
    const m = progress.topics[node.topicId]?.mastery ?? 0;
    total += m;
    if (isPracticeTargetMet(progress.topics[node.topicId])) mastered += 1;
  }
  return {
    averageMastery: Math.round(total / nodes.length),
    count: nodes.length,
    masteredCount: mastered,
  };
}

export function getRecommendedNextNodes(progress: StudentProgress, limit = 3): CompetencyNode[] {
  const unmastered = COMPETENCY_NODES.filter(
    (node) => !isPracticeTargetMet(progress.topics[node.topicId])
  );

  // Prefer nodes whose prerequisites are satisfied (>= 40% or no prerequisites)
  const ready = unmastered.filter((node) =>
    node.prerequisites.every((pid) => {
      const pre = rawMap.get(pid);
      if (!pre) return true;
      return (progress.topics[pre.topicId]?.mastery ?? 0) >= 40;
    })
  );

  const sortByRelevance = (list: CompetencyNode[]) =>
    [...list].sort((a, b) => {
      const aMatch = a.trackId === progress.selectedTrack ? 0 : 1;
      const bMatch = b.trackId === progress.selectedTrack ? 0 : 1;
      if (aMatch !== bMatch) return aMatch - bMatch;
      if (a.prerequisites.length !== b.prerequisites.length) {
        return a.prerequisites.length - b.prerequisites.length;
      }
      return (progress.topics[b.topicId]?.mastery ?? 0) - (progress.topics[a.topicId]?.mastery ?? 0);
    });

  const picked = sortByRelevance(ready).slice(0, limit);
  if (picked.length < limit) {
    const pickedIds = new Set(picked.map((n) => n.id));
    const fallback = sortByRelevance(unmastered.filter((n) => !pickedIds.has(n.id)));
    picked.push(...fallback.slice(0, limit - picked.length));
  }
  return picked;
}

// Sanity invariant check helper for tests
export function getUnmappedTopics(): TopicId[] {
  const mapped = new Set(COMPETENCY_NODES.map((n) => n.topicId));
  return TOPICS.filter((t) => !mapped.has(t.id)).map((t) => t.id);
}
