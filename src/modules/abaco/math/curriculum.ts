export type AgeTrackId = 'exploradores' | 'constructores' | 'estrategas';

export type Difficulty = 'inicial' | 'intermedio' | 'desafio';

export type BranchCategory =
  | 'numeros'
  | 'medidas-geometria'
  | 'algebra-funciones'
  | 'problemas';

export type LabId =
  | 'tablas-multiplicar'
  | 'base-diez-abaco'
  | 'fracciones-areas'
  | 'reloj-angulos'
  | 'tangram-simetrias'
  | 'mapa-coordenadas'
  | 'escalera-unidades'
  | 'maquina-operaciones'
  | 'recta-proporciones'
  | 'balanza-algebra'
  | 'potencias-polinomios'
  | 'pitagoras-geoplano'
  | 'cuerpos-3d-volumen'
  | 'graficador-funciones'
  | 'simulador-probabilidad'
  | 'finanzas-optimizacion';

export type TopicId =
  // Exploradores (8-10) — 25 módulos
  | 'tablas-multiplicar'
  | 'calculo-mental-estrategias'
  | 'aritmetica-visual'
  | 'numeros-romanos-posicional'
  | 'fracciones-porciones'
  | 'decimales-dinero'
  | 'razones-recetas-tablas'
  | 'medidas-unidades'
  | 'reloj-tiempo'
  | 'multiplos-divisores'
  | 'geometria-poligonos'
  | 'angulos-simetria'
  | 'cuerpos-espaciales-desarrollos'
  | 'coordenadas-mapas-primaria'
  | 'tablas-graficas-cambio'
  | 'graficos-datos-primaria'
  | 'azar-sucesos-experimentos'
  | 'logica-visual-patrones'
  | 'dinero-ahorro-presupuesto'
  | 'algoritmos-bucles-pasos'
  | 'matematicas-recreativas'
  | 'problemas-cotidianos'
  | 'modelizacion-cotidiana-viajes'
  | 'trucos-calculo-magico'
  | 'arquitectura-perimetros-planos'
  // Constructores (11-13) — 22 módulos
  | 'enteros-recta'
  | 'jerarquia-operaciones'
  | 'estimacion-calculo-aproximado'
  | 'fracciones-operaciones'
  | 'mcd-mcm-primos'
  | 'potencias-raices'
  | 'razones-porcentajes'
  | 'matematicas-financieras'
  | 'magnitudes-escalas'
  | 'angulos-poligonos-circulo'
  | 'lenguaje-algebraico'
  | 'ecuaciones-balanza'
  | 'graficas-reales-crecimiento'
  | 'estadistica-graficos-eso'
  | 'azar-combinatoria-constructores'
  | 'logica-razonamiento'
  | 'pensamiento-computacional'
  | 'criptografia-juegos-estrategia'
  | 'problemas-algebra-proporcion'
  | 'modelos-ciencia-ecologia'
  | 'geometria-teselaciones-movimientos'
  | 'estrategia-juegos-decisiones'
  // Estrategas (14-16) — 16 módulos
  | 'notacion-cientifica-magnitudes'
  | 'calculo-mental-porcentajes-decimales'
  | 'escalas-mapas-no-proporcional'
  | 'polinomios-identidades'
  | 'sistemas-cuadraticas'
  | 'funciones-cartesiano'
  | 'pitagoras-trigonometria'
  | 'geometria-3d-tales'
  | 'graficos-enganosos-variabilidad'
  | 'probabilidad-estadistica'
  | 'demostraciones-contraejemplos'
  | 'estrategias-invariantes-problemas'
  | 'interes-compuesto-decisiones'
  | 'logica-booleana-algoritmos'
  | 'grafos-paradojas-olimpiada'
  | 'problemas-modelizacion';

export interface AgeTrack {
  id: AgeTrackId;
  name: string;
  ageRange: string;
  stageLabel: string;
  tagline: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  accentHex: string;
  topicIds: TopicId[];
}

export interface TopicDefinition {
  id: TopicId;
  trackId: AgeTrackId;
  order: number;
  title: string;
  shortTitle: string;
  branch: string;
  category: BranchCategory;
  summary: string;
  realWorldHook: string;
  keyFormula: string;
  labId: LabId;
  labLabel: string;
  cpaStages: {
    concreto: string;
    pictorico: string;
    abstracto: string;
  };
}

export interface LabGuidedInquiry {
  hypothesisQuestion: string;
  hypothesisOptions: [string, string, string];
  correctHypothesisIndex: 0 | 1 | 2;
  experimentStep: string;
  conclusion: string;
}

export interface LabDefinition {
  id: LabId;
  title: string;
  shortTitle: string;
  recommendedAges: string;
  recommendedTracks: AgeTrackId[];
  branch: string;
  coveredTools: string[];
  summary: string;
  guidedInquiry: LabGuidedInquiry;
  missions: {
    id: string;
    prompt: string;
    goalHint: string;
  }[];
}

export const BRANCH_FILTERS: { id: 'todos' | BranchCategory; label: string }[] = [
  { id: 'todos', label: 'Todos los bloques' },
  { id: 'numeros', label: 'Números y cálculo' },
  { id: 'medidas-geometria', label: 'Medidas y geometría' },
  { id: 'algebra-funciones', label: 'Álgebra, datos, lógica y código' },
  { id: 'problemas', label: 'Problemas, finanzas y retos' },
];

export const HERO_IMAGE_URL = '/src/assets/images/matematicas_montanas_ku_1796489926891.webp';

export const AGE_TRACKS: AgeTrack[] = [
  {
    id: 'exploradores',
    name: 'Exploradores',
    ageRange: '8–10 años',
    stageLabel: '3º a 5º Primaria',
    tagline: 'Descubre las tablas, medidas, mapas y problemas jugando',
    description:
      'Currículo completo de Primaria: tablas de multiplicar con trucos, cálculo visual, números romanos, fracciones, decimales, unidades, reloj, ángulos, mapas de coordenadas, gráficos y problemas.',
    imageUrl: '/src/assets/images/track_exploradores_1796163093410.webp',
    imageAlt: 'Barras de fracciones de madera, piezas de tangram y cubos base diez sobre escritorio claro',
    accentHex: '#059669',
    topicIds: [
      'tablas-multiplicar',
      'calculo-mental-estrategias',
      'aritmetica-visual',
      'numeros-romanos-posicional',
      'fracciones-porciones',
      'decimales-dinero',
      'razones-recetas-tablas',
      'medidas-unidades',
      'reloj-tiempo',
      'multiplos-divisores',
      'geometria-poligonos',
      'angulos-simetria',
      'cuerpos-espaciales-desarrollos',
      'coordenadas-mapas-primaria',
      'tablas-graficas-cambio',
      'graficos-datos-primaria',
      'azar-sucesos-experimentos',
      'logica-visual-patrones',
      'dinero-ahorro-presupuesto',
      'algoritmos-bucles-pasos',
      'matematicas-recreativas',
      'problemas-cotidianos',
      'modelizacion-cotidiana-viajes',
      'trucos-calculo-magico',
      'arquitectura-perimetros-planos',
    ],
  },
  {
    id: 'constructores',
    name: 'Constructores',
    ageRange: '11–13 años',
    stageLabel: '6º Primaria a 2º ESO',
    tagline: 'Domina enteros, jerarquía, finanzas, lógica, código y álgebra',
    description:
      'Puente completo a Secundaria: enteros, PEMDAS, estimación mental, fracciones avanzadas, m.c.d./m.c.m., potencias, proporcionalidad, finanzas, círculo, álgebra, gráficas reales, estadística, combinatoria, lógica, código, criptografía, teselaciones, teoría de juegos y modelización científica.',
    imageUrl: '/src/assets/images/track_constructores_1796163093624.webp',
    imageAlt: 'Balanza de latón minimalista con pesas cúbicas junto a papel cuadriculado y regla metálica',
    accentHex: '#2563EB',
    topicIds: [
      'enteros-recta',
      'jerarquia-operaciones',
      'estimacion-calculo-aproximado',
      'fracciones-operaciones',
      'mcd-mcm-primos',
      'potencias-raices',
      'razones-porcentajes',
      'matematicas-financieras',
      'magnitudes-escalas',
      'angulos-poligonos-circulo',
      'lenguaje-algebraico',
      'ecuaciones-balanza',
      'graficas-reales-crecimiento',
      'estadistica-graficos-eso',
      'azar-combinatoria-constructores',
      'logica-razonamiento',
      'pensamiento-computacional',
      'criptografia-juegos-estrategia',
      'problemas-algebra-proporcion',
      'modelos-ciencia-ecologia',
      'geometria-teselaciones-movimientos',
      'estrategia-juegos-decisiones',
    ],
  },
  {
    id: 'estrategas',
    name: 'Estrategas',
    ageRange: '14–16 años',
    stageLabel: '3º y 4º ESO',
    tagline: 'Modela ciencia, finanzas, lógica deductiva, curvas y retos de olimpiada',
    description:
      'Secundaria avanzada completa: notación científica, cálculo mental con porcentajes, proporcionalidad inversa y escalas, polinomios, sistemas, funciones, Pitágoras, volúmenes 3D, gráficos críticos, probabilidad, demostraciones, interés compuesto, lógica booleana, grafos y modelización.',
    imageUrl: '/src/assets/images/track_estrategas_1796163093554.webp',
    imageAlt: 'Prismas de vidrio esmerilado, triángulos rectángulos de latón y modelo parabólico sobre plano azul',
    accentHex: '#D97706',
    topicIds: [
      'notacion-cientifica-magnitudes',
      'calculo-mental-porcentajes-decimales',
      'escalas-mapas-no-proporcional',
      'polinomios-identidades',
      'sistemas-cuadraticas',
      'funciones-cartesiano',
      'pitagoras-trigonometria',
      'geometria-3d-tales',
      'graficos-enganosos-variabilidad',
      'probabilidad-estadistica',
      'demostraciones-contraejemplos',
      'estrategias-invariantes-problemas',
      'interes-compuesto-decisiones',
      'logica-booleana-algoritmos',
      'grafos-paradojas-olimpiada',
      'problemas-modelizacion',
    ],
  },
];

export const TOPICS: TopicDefinition[] = [
  // ===================== EXPLORADORES (8–10 años) =====================
  {
    id: 'tablas-multiplicar',
    trackId: 'exploradores',
    order: 1,
    title: 'Tablas de Multiplicar y sus Trucos Secretos',
    shortTitle: 'Tablas de multiplicar',
    branch: 'Números',
    category: 'numeros',
    summary:
      'Aprende las tablas del 1 al 10 entendiendo sus patrones visuales, la simetría conmutativa (3×7 = 7×3) y atajos mentales divertidos sin aburrirte.',
    realWorldHook: 'Contar filas de cromos, calcular puntos en videojuegos o repartir piezas de Lego en segundos.',
    keyFormula: 'a × b = b × a   |   9×n = 10×n − n',
    labId: 'tablas-multiplicar',
    labLabel: 'Dojo de Tablas de Multiplicar',
    cpaStages: {
      concreto: 'Construye rectángulos de fichas en filas y columnas para ver qué significa multiplicar.',
      pictorico: 'Explora el mapa pitagórico y los saltos iguales para descubrir patrones ocultos.',
      abstracto: 'Domina cualquier multiplicación y factor faltante con trucos mentales rápidos.',
    },
  },
  {
    id: 'calculo-mental-estrategias',
    trackId: 'exploradores',
    order: 2,
    title: 'Cálculo Mental Flexible y Estrategias (Sin Prisa)',
    shortTitle: 'Cálculo mental',
    branch: 'Cálculo mental · M03',
    category: 'numeros',
    summary:
      'Calcula con agilidad sin cronómetros ni memorización ciega usando dobles y mitades, complementos a 10 y 100, compensación y estimación inteligente.',
    realWorldHook: 'Estimar el coste de la compra antes de pasar por caja o sumar puntuaciones al instante.',
    keyFormula: '49 + 27 = 50 + 26   |   18 × 5 = 9 × 10',
    labId: 'base-diez-abaco',
    labLabel: 'Base 10, Ábaco y Reparto',
    cpaStages: {
      concreto: 'Completa decenas exactas moviendo unidades entre grupos con bloques base diez.',
      pictorico: 'Usa saltos redondos y compensación en la recta mental (sumar 50 y restar 1).',
      abstracto: 'Elige la estrategia más eficiente para cada operación y estima si tu resultado es razonable.',
    },
  },
  {
    id: 'aritmetica-visual',
    trackId: 'exploradores',
    order: 2,
    title: 'Aritmética y Sentido Numérico',
    shortTitle: 'Aritmética visual',
    branch: 'Números',
    category: 'numeros',
    summary:
      'Descompón multiplicaciones grandes en rectángulos simples y agiliza el cálculo mental usando la propiedad distributiva y paréntesis.',
    realWorldHook: 'Calcular cuántas baldosas caben en un patio o repartir puntajes en un torneo.',
    keyFormula: 'a × (b + c) = a×b + a×c',
    labId: 'fracciones-areas',
    labLabel: 'Fracciones y Modelo de Área',
    cpaStages: {
      concreto: 'Agrupa filas y columnas en bloques de decenas y unidades.',
      pictorico: 'Divide un rectángulo grande en dos áreas más fáciles de multiplicar.',
      abstracto: 'Aplica la propiedad distributiva y jerarquía de operaciones sin calculadora.',
    },
  },
  {
    id: 'numeros-romanos-posicional',
    trackId: 'exploradores',
    order: 3,
    title: 'Valor Posicional, Redondeo y Números Romanos',
    shortTitle: 'Romanos y redondeo',
    branch: 'Números',
    category: 'numeros',
    summary:
      'Descifra el código secreto de los números romanos (I, V, X, L, C, D, M), descompón cifras por valor posicional y redondea números grandes sin dudar.',
    realWorldHook: 'Leer siglos en monumentos, relojes antiguos, capítulos de libros y estimar precios rápido.',
    keyFormula: 'I=1 · V=5 · X=10 · L=50 · C=100 · D=500 · M=1000',
    labId: 'tablas-multiplicar',
    labLabel: 'Dojo de Tablas y Patrones',
    cpaStages: {
      concreto: 'Agrupa unidades, decenas, centenas y millares como monedas de distinto valor.',
      pictorico: 'Aplica la regla de la izquierda (resta) y derecha (suma) en lápidas romanas.',
      abstracto: 'Convierte cualquier número romano y redondea mentalmente a decenas, centenas o millares.',
    },
  },
  {
    id: 'fracciones-porciones',
    trackId: 'exploradores',
    order: 4,
    title: 'Fracciones y Equivalencias',
    shortTitle: 'Fracciones',
    branch: 'Números',
    category: 'numeros',
    summary:
      'Visualiza por qué 2/4 y 3/6 representan la misma cantidad y suma fracciones comparando barras alineadas.',
    realWorldHook: 'Ajustar recetas de cocina, compases musicales o repartir pizzas con justicia.',
    keyFormula: 'a/b = (a·k)/(b·k)',
    labId: 'fracciones-areas',
    labLabel: 'Fracciones y Modelo de Área',
    cpaStages: {
      concreto: 'Compara longitudes de tiras divididas en mitades, tercios, cuartos y sextos.',
      pictorico: 'Alinea dos barras de fracciones para descubrir denominadores comunes.',
      abstracto: 'Simplifica y suma fracciones transformándolas a un denominador compartido.',
    },
  },
  {
    id: 'decimales-dinero',
    trackId: 'exploradores',
    order: 5,
    title: 'Números Decimales y Dinero',
    shortTitle: 'Decimales y dinero',
    branch: 'Números',
    category: 'numeros',
    summary:
      'Comprende décimas y centésimas alineando la coma decimal, suma y resta precios reales y calcula cambios exactos.',
    realWorldHook: 'Comprobar cuánto cambio te devuelven en una librería o medir marcas en atletismo.',
    keyFormula: '1 unidad = 10 décimas = 100 centésimas',
    labId: 'fracciones-areas',
    labLabel: 'Fracciones y Modelo de Área',
    cpaStages: {
      concreto: 'Relaciona euros con monedas de 10 céntimos (décimas) y 1 céntimo (centésimas).',
      pictorico: 'Divide una unidad en 10 o 100 partes iguales para ver el valor posicional.',
      abstracto: 'Opera con decimales alineando columnas y multiplicando mentalmente por 10 y 100.',
    },
  },
  {
    id: 'medidas-unidades',
    trackId: 'exploradores',
    order: 6,
    title: 'Medidas y Cambios de Unidades',
    shortTitle: 'Cambios de unidades',
    branch: 'Medida',
    category: 'medidas-geometria',
    summary:
      'Sube y baja la escalera del sistema métrico decimal (longitud, masa y capacidad) y convierte horas y minutos con soltura.',
    realWorldHook: 'Pasar una ruta de kilómetros a metros, pesar ingredientes en gramos o calcular la duración de una película.',
    keyFormula: 'Bajar ×10 · Subir ÷10 · 1 h = 60 min',
    labId: 'escalera-unidades',
    labLabel: 'Escalera de Unidades',
    cpaStages: {
      concreto: 'Mide objetos cotidianos comparando metros, centímetros y milímetros.',
      pictorico: 'Recorre los peldaños de la escalera métrica contando saltos de ×10 o ÷10.',
      abstracto: 'Convierte cualquier magnitud del sistema métrico y sistema sexagesimal de tiempo.',
    },
  },
  {
    id: 'reloj-tiempo',
    trackId: 'exploradores',
    order: 7,
    title: 'El Reloj y Viajes en el Tiempo',
    shortTitle: 'Reloj y tiempo',
    branch: 'Medida',
    category: 'medidas-geometria',
    summary:
      'Lee relojes analógicos, calcula cuánto dura una película o un trayecto y domina cuartos de hora, medias horas y minutos.',
    realWorldHook: 'Saber a qué hora acaba un entrenamiento, planificar un viaje en tren o medir un récord.',
    keyFormula: '1 h = 60 min · 1/4 h = 15 min · 1/2 h = 30 min',
    labId: 'reloj-angulos',
    labLabel: 'Reloj y Transportador',
    cpaStages: {
      concreto: 'Mueve las agujas de un reloj para sentir cómo 60 pasos de minutos avanzan 1 hora.',
      pictorico: 'Salta en la esfera de 5 en 5 minutos hasta la hora en punto y suma el resto.',
      abstracto: 'Calcula horas de llegada, duraciones totales y conversiones entre horas y minutos.',
    },
  },
  {
    id: 'multiplos-divisores',
    trackId: 'exploradores',
    order: 8,
    title: 'División Exacta, Múltiplos y Divisores',
    shortTitle: 'Múltiplos y divisores',
    branch: 'Números',
    category: 'numeros',
    summary:
      'Domina la relación Dividendo = divisor × cociente + resto, detecta múltiplos rápidamente y descubre divisores exactos.',
    realWorldHook: 'Repartir cromos en sobres iguales sin que sobre ninguno o formar equipos equilibrados.',
    keyFormula: 'D = d × c + r   (r < d)',
    labId: 'potencias-polinomios',
    labLabel: 'Potencias y Factores',
    cpaStages: {
      concreto: 'Reparte fichas en grupos iguales y observa cuántas quedan como resto.',
      pictorico: 'Construye rectángulos de área exacta para visualizar todos los divisores de un número.',
      abstracto: 'Aplica criterios de divisibilidad (2, 3, 5, 10) y la prueba de la división.',
    },
  },
  {
    id: 'geometria-poligonos',
    trackId: 'exploradores',
    order: 9,
    title: 'Geometría de Polígonos y Áreas',
    shortTitle: 'Geometría y áreas',
    branch: 'Geometría',
    category: 'medidas-geometria',
    summary:
      'Distingue contorno (perímetro) de superficie (área) en rectángulos y triángulos, y razona con dimensiones faltantes.',
    realWorldHook: 'Medir cuánta valla necesita un jardín y cuánta pintura cubre una pared.',
    keyFormula: 'A△ = (base × altura) / 2',
    labId: 'pitagoras-geoplano',
    labLabel: 'Geoplano y Pitágoras',
    cpaStages: {
      concreto: 'Cuenta cuadrículas enteras dentro de figuras sobre un geoplano.',
      pictorico: 'Observa que todo triángulo rectángulo es exactamente la mitad de un rectángulo.',
      abstracto: 'Calcula perímetros, áreas y lados desconocidos con fórmulas generales.',
    },
  },
  {
    id: 'angulos-simetria',
    trackId: 'exploradores',
    order: 10,
    title: 'Ángulos, Giros y Simetría',
    shortTitle: 'Ángulos y giros',
    branch: 'Geometría',
    category: 'medidas-geometria',
    summary:
      'Mide aberturas con transportador, distingue ángulos agudos, rectos, obtusos y llanos, calcula giros de robots y ejes de simetría.',
    realWorldHook: 'Programar giros de un robot, orientarse con brújula o diseñar figuras simétricas.',
    keyFormula: 'Recto = 90° · Llano = 180° · Completo = 360°',
    labId: 'reloj-angulos',
    labLabel: 'Reloj y Transportador',
    cpaStages: {
      concreto: 'Gira un brazo sobre un transportador circular y compáralo con la esquina de 90°.',
      pictorico: 'Identifica ángulos complementarios (suman 90°) y suplementarios (suman 180°).',
      abstracto: 'Calcula ángulos faltantes, giros acumulados y ejes de simetría en polígonos.',
    },
  },
  {
    id: 'coordenadas-mapas-primaria',
    trackId: 'exploradores',
    order: 11,
    title: 'Coordenadas del Tesoro y Planos en Cuadrícula',
    shortTitle: 'Mapa y coordenadas',
    branch: 'Geometría',
    category: 'medidas-geometria',
    summary:
      'Localiza tesoros con pares ordenados (x, y) siguiendo la regla "primero pasillo, luego ascensor" y calcula rutas usando Norte, Sur, Este y Oeste.',
    realWorldHook: 'Usar mapas de parques, videojuegos de bloques, tableros de ajedrez y GPS.',
    keyFormula: 'Punto (x, y) → x horizontal, y vertical',
    labId: 'mapa-coordenadas',
    labLabel: 'Mapa del Tesoro y Datos',
    cpaStages: {
      concreto: 'Camina en cuadrícula contando pasos horizontales primero y verticales después.',
      pictorico: 'Marca cofres en el Mapa del Tesoro y sigue pistas de distancia cardinal.',
      abstracto: 'Calcula nuevas coordenadas tras desplazamientos combinados y distancias en cuadrícula.',
    },
  },
  {
    id: 'graficos-datos-primaria',
    trackId: 'exploradores',
    order: 12,
    title: 'Gráficos de Barras, Moda y Media',
    shortTitle: 'Gráficos y media',
    branch: 'Datos y azar',
    category: 'algebra-funciones',
    summary:
      'Interpreta gráficos de barras reales, compara cantidades, identifica la moda y calcula la media aritmética como reparto equitativo.',
    realWorldHook: 'Analizar puntuaciones de un torneo escolar, encuestas de clase o goles por partido.',
    keyFormula: 'Media = Suma de todos los datos / Nº de datos',
    labId: 'mapa-coordenadas',
    labLabel: 'Mapa del Tesoro y Datos',
    cpaStages: {
      concreto: 'Nivela torres de bloques de distinta altura hasta que todas midan igual.',
      pictorico: 'Lee máximos, mínimos y diferencias directamente sobre barras verticales.',
      abstracto: 'Calcula totales, rangos, moda y media aritmética exacta.',
    },
  },
  {
    id: 'cuerpos-espaciales-desarrollos',
    trackId: 'exploradores',
    order: 11,
    title: 'Cuerpos 3D, Caras, Aristas, Vértices y Desarrollos',
    shortTitle: 'Cuerpos 3D y redes',
    branch: 'Geometría espacial · M07',
    category: 'medidas-geometria',
    summary:
      'Descubre prismas, pirámides, cilindros, conos y esferas, cuenta caras, aristas y vértices (fórmula de Euler) y despliega cuerpos en desarrollos planos.',
    realWorldHook: 'Diseñar cajas de cartón, reconocer arquitectura geométrica y construir maquetas 3D.',
    keyFormula: 'Caras + Vértices − Aristas = 2 (Euler)',
    labId: 'cuerpos-3d-volumen',
    labLabel: 'Cuerpos 3D, Desarrollos y Volúmenes',
    cpaStages: {
      concreto: 'Identifica caras planas, aristas y vértices en objetos cotidianos y poliedros.',
      pictorico: 'Pliega y despliega desarrollos planos en el laboratorio 3D para ver cómo nacen las caras.',
      abstracto: 'Deduce caras, aristas y vértices de prismas y pirámides y verifica la relación de Euler.',
    },
  },
  {
    id: 'matematicas-recreativas',
    trackId: 'exploradores',
    order: 15,
    title: 'Matemáticas Recreativas: Cuadrados Mágicos, Fibonacci y Códigos',
    shortTitle: 'Mate recreativa · M17',
    branch: 'Enriquecimiento · M17',
    category: 'problemas',
    summary:
      'Amplía tu ingenio sin adelantar temario: resuelve cuadrados mágicos, descifra mensajes con cifrado César, explora Fibonacci en la naturaleza y juegos de estrategia.',
    realWorldHook: 'Descubrir espirales en girasoles y piñas, enviar códigos secretos y ganar en juegos lógicos.',
    keyFormula: 'Fₙ = Fₙ₋₁ + Fₙ₋₂ (1, 1, 2, 3, 5, 8, 13...)',
    labId: 'tangram-simetrias',
    labLabel: 'Tangram, Simetrías y Transformaciones',
    cpaStages: {
      concreto: 'Experimenta con piezas de tangram, fichas de estrategias y sumas mágicas.',
      pictorico: 'Observa patrones en cuadrados mágicos, espirales de Fibonacci y giros simétricos.',
      abstracto: 'Formula reglas ganadoras, decodifica cifrados por desplazamiento y resuelve acertijos de olimpiada.',
    },
  },
  {
    id: 'problemas-cotidianos',
    trackId: 'exploradores',
    order: 16,
    title: 'Resolución de Problemas Cotidianos y Especiales',
    shortTitle: 'Problemas (Primaria)',
    branch: 'Problemas · M14',
    category: 'problemas',
    summary:
      'Aprende a leer, distinguir datos relevantes e irrelevantes, resolver problemas de varios pasos e identificar retos con datos insuficientes o varias soluciones.',
    realWorldHook: 'Planificar el presupuesto de una excursión escolar o repartir el tiempo de estudio y juego.',
    keyFormula: 'Comprender → Plan → Resolver → Comprobar',
    labId: 'maquina-operaciones',
    labLabel: 'Fábrica de Operaciones',
    cpaStages: {
      concreto: 'Identifica qué cantidades conoces, cuáles sobran y qué pregunta exactamente el enunciado.',
      pictorico: 'Representa las partes y el total con barras o esquemas antes de escribir números.',
      abstracto: 'Encadena operaciones, trabaja hacia atrás y verifica si el resultado tiene coherencia real.',
    },
  },

  // ===================== CONSTRUCTORES (11–13 años) =====================
  {
    id: 'enteros-recta',
    trackId: 'constructores',
    order: 11,
    title: 'Números Enteros y Recta Numérica',
    shortTitle: 'Números enteros',
    branch: 'Aritmética avanzada',
    category: 'numeros',
    summary:
      'Domina operaciones con números negativos interpretándolos como desplazamientos a la izquierda o derecha desde el cero.',
    realWorldHook: 'Cambios de temperatura bajo cero, profundidades marinas y saldos bancarios.',
    keyFormula: 'a − (−b) = a + b',
    labId: 'recta-proporciones',
    labLabel: 'Recta Numérica y Proporciones',
    cpaStages: {
      concreto: 'Sube y baja plantas de un edificio con sótanos debajo del nivel 0.',
      pictorico: 'Traza arcos de salto hacia la derecha (+) o hacia la izquierda (−) en la recta.',
      abstracto: 'Resuelve sumas, restas y productos con reglas de signos y valor absoluto.',
    },
  },
  {
    id: 'jerarquia-operaciones',
    trackId: 'constructores',
    order: 12,
    title: 'Jerarquía de Operaciones y Paréntesis',
    shortTitle: 'Jerarquía (PEMDAS)',
    branch: 'Cálculo',
    category: 'numeros',
    summary:
      'Evita la trampa clásica del orden de cálculo resolviendo paso a paso paréntesis, potencias, productos/divisiones y sumas/restas.',
    realWorldHook: 'Escribir fórmulas sin errores en hojas de cálculo, programación y calculadoras científicas.',
    keyFormula: '1º ( ) → 2º aⁿ → 3º × ÷ → 4º + −',
    labId: 'maquina-operaciones',
    labLabel: 'Fábrica de Operaciones',
    cpaStages: {
      concreto: 'Agrupa primero las operaciones VIP en la Fábrica de Operaciones interactiva.',
      pictorico: 'Contrae cada sub-operación paso a paso como un árbol que se reduce a un número.',
      abstracto: 'Evalúa expresiones combinadas con paréntesis, potencias y números enteros.',
    },
  },
  {
    id: 'fracciones-operaciones',
    trackId: 'constructores',
    order: 13,
    title: 'Operaciones Avanzadas con Fracciones',
    shortTitle: 'Fracciones (×, ÷, de)',
    branch: 'Números',
    category: 'numeros',
    summary:
      'Calcula fracciones de una cantidad, multiplica y divide fracciones simplificando y opera con denominadores distintos usando el m.c.m.',
    realWorldHook: 'Dividir ingredientes en porciones fraccionarias, repartir presupuestos o herencias.',
    keyFormula: '(a/b) × (c/d) = (ac)/(bd)  |  (a/b) ÷ (c/d) = (ad)/(bc)',
    labId: 'fracciones-areas',
    labLabel: 'Fracciones y Modelo de Área',
    cpaStages: {
      concreto: 'Toma una fracción de un grupo real dividiendo primero en partes iguales.',
      pictorico: 'Visualiza el producto de fracciones como una sub-región dentro de un rectángulo.',
      abstracto: 'Multiplica en línea, invierte la segunda fracción para dividir y simplifica siempre.',
    },
  },
  {
    id: 'mcd-mcm-primos',
    trackId: 'constructores',
    order: 14,
    title: 'M.C.D., m.c.m. y Factorización Prima',
    shortTitle: 'M.C.D. y m.c.m.',
    branch: 'Teoría de números',
    category: 'numeros',
    summary:
      'Descompón cualquier número en factores primos y usa el M.C.D. y el m.c.m. para resolver encuentros cíclicos y repartos máximos.',
    realWorldHook: 'Saber cada cuántos minutos coinciden dos líneas de metro o cortar telas en cuadrados máximos sin desperdicio.',
    keyFormula: 'a × b = M.C.D.(a,b) × m.c.m.(a,b)',
    labId: 'potencias-polinomios',
    labLabel: 'Potencias y Factores',
    cpaStages: {
      concreto: 'Divide un número paso a paso entre sus bloques primos indivisibles (2, 3, 5, 7...).',
      pictorico: 'Compara los árboles de factores para distinguir divisores comunes de múltiplos comunes.',
      abstracto: 'Calcula M.C.D. (comunes al menor exponente) y m.c.m. (todos al mayor exponente).',
    },
  },
  {
    id: 'potencias-raices',
    trackId: 'constructores',
    order: 15,
    title: 'Potencias, Raíces y Notación Científica',
    shortTitle: 'Potencias y raíces',
    branch: 'Cálculo',
    category: 'numeros',
    summary:
      'Opera con leyes de exponentes, calcula raíces cuadradas exactas y expresa distancias astronómicas en potencias de 10.',
    realWorldHook: 'Medir memoria digital (potencias de 2), crecimiento bacteriano y distancias entre planetas.',
    keyFormula: 'aᵐ · aⁿ = aᵐ⁺ⁿ   |   √(n²) = n',
    labId: 'potencias-polinomios',
    labLabel: 'Potencias y Factores',
    cpaStages: {
      concreto: 'Forma cuadrados perfectos de lado n para ver por qué 5² = 25 y √25 = 5.',
      pictorico: 'Agrupa multiplicaciones repetidas de la misma base para deducir las leyes de exponentes.',
      abstracto: 'Simplifica productos, cocientes y potencias de potencias y usa notación científica.',
    },
  },
  {
    id: 'razones-porcentajes',
    trackId: 'constructores',
    order: 16,
    title: 'Razones, Proporciones y Porcentajes',
    shortTitle: 'Proporciones y %',
    branch: 'Proporcionalidad',
    category: 'numeros',
    summary:
      'Comprende el porcentaje como una razón sobre 100 y escala mezclas, mapas y descuentos manteniendo la proporción constante.',
    realWorldHook: 'Calcular descuentos en tiendas, IVA, mezclas de colores y porcentajes de batería.',
    keyFormula: 'parte / total = p / 100',
    labId: 'recta-proporciones',
    labLabel: 'Recta Numérica y Proporciones',
    cpaStages: {
      concreto: 'Combina dosis de dos ingredientes manteniendo el mismo sabor al duplicar.',
      pictorico: 'Escala barras proporcionales y observa cómo el porcentaje permanece constante.',
      abstracto: 'Aplica regla de tres directa, factores de escala y variaciones porcentuales.',
    },
  },
  {
    id: 'magnitudes-escalas',
    trackId: 'constructores',
    order: 17,
    title: 'Unidades de Superficie, Volumen y Velocidad',
    shortTitle: 'Unidades y escalas',
    branch: 'Medida avanzada',
    category: 'medidas-geometria',
    summary:
      'Convierte áreas (×100 por peldaño), volúmenes y litros (1 dm³ = 1 L), escalas de planos y velocidades entre km/h y m/s.',
    realWorldHook: 'Leer mapas topográficos, calcular cuántos litros caben en una piscina o comparar velocidades de trenes.',
    keyFormula: '1 m² = 10 000 cm² · 1 dm³ = 1 L · ÷3,6 (km/h→m/s)',
    labId: 'escalera-unidades',
    labLabel: 'Escalera de Unidades',
    cpaStages: {
      concreto: 'Comprueba que un cuadrado de 10 cm × 10 cm contiene 100 cuadraditos de 1 cm².',
      pictorico: 'Usa la escalera métrica en modo Superficie (saltos de ×100) y Velocidad.',
      abstracto: 'Aplica factores de conversión encadenados y escalas 1:N en planos y mapas.',
    },
  },
  {
    id: 'angulos-poligonos-circulo',
    trackId: 'constructores',
    order: 18,
    title: 'Ángulos en Polígonos y el Círculo (π)',
    shortTitle: 'Polígonos y círculo',
    branch: 'Geometría',
    category: 'medidas-geometria',
    summary:
      'Calcula ángulos desconocidos en triángulos y polígonos de n lados, y domina la longitud de la circunferencia y el área del círculo con π.',
    realWorldHook: 'Diseñar pistas circulares, calcular el giro de engranajes o construir techos triangulares.',
    keyFormula: 'Σ∠ = (n−2)·180°  |  L = 2πr  |  A = πr²',
    labId: 'reloj-angulos',
    labLabel: 'Reloj y Transportador',
    cpaStages: {
      concreto: 'Comprueba cómo los 3 ángulos de cualquier triángulo forman un ángulo llano (180°).',
      pictorico: 'Divide polígonos en triángulos y visualiza radio vs. diámetro en un círculo.',
      abstracto: 'Aplica (n − 2) × 180°, L = 2πr y A = πr² con π ≈ 3,14.',
    },
  },
  {
    id: 'lenguaje-algebraico',
    trackId: 'constructores',
    order: 22,
    title: 'Lenguaje Algebraico y Expresiones con Letras',
    shortTitle: 'Lenguaje algebraico',
    branch: 'Álgebra',
    category: 'algebra-funciones',
    summary:
      'Traduce frases cotidianas a expresiones con x, agrupa términos semejantes (monomios) y evalúa fórmulas como si usaras un traductor secreto.',
    realWorldHook: 'Crear reglas de puntuación en videojuegos, fórmulas de física y hojas de cálculo.',
    keyFormula: 'ax + bx = (a + b)x   |   "el doble más 3" → 2x + 3',
    labId: 'maquina-operaciones',
    labLabel: 'Fábrica de Operaciones',
    cpaStages: {
      concreto: 'Piensa en la letra x como una mochila cerrada que guarda un número secreto.',
      pictorico: 'Agrupa mochilas iguales (3x + 2x = 5x) sin mezclarlas con monedas sueltas.',
      abstracto: 'Reduce expresiones algebraicas y calcula su valor numérico para cualquier x.',
    },
  },
  {
    id: 'ecuaciones-balanza',
    trackId: 'constructores',
    order: 23,
    title: 'Ecuaciones en Balanza',
    shortTitle: 'Álgebra en balanza',
    branch: 'Álgebra',
    category: 'algebra-funciones',
    summary:
      'Resuelve ecuaciones lineales despejando la incógnita x mediante operaciones simétricas que mantienen la igualdad en equilibrio.',
    realWorldHook: 'Averiguar el precio unitario desconocido o el punto exacto de equilibrio en un presupuesto.',
    keyFormula: 'ax + b = c  ⇒  x = (c − b) / a',
    labId: 'balanza-algebra',
    labLabel: 'Balanza Algebraica',
    cpaStages: {
      concreto: 'Equilibra cajas misteriosas x y pesas unitarias en dos platos.',
      pictorico: 'Retira el mismo peso en ambos lados sin inclinar la balanza.',
      abstracto: 'Aísla la incógnita x en ecuaciones de uno y dos pasos con verificación.',
    },
  },
  {
    id: 'estadistica-graficos-eso',
    trackId: 'constructores',
    order: 24,
    title: 'Estadística: Media, Mediana, Moda y Rango',
    shortTitle: 'Media, mediana y moda',
    branch: 'Datos y estadística',
    category: 'algebra-funciones',
    summary:
      'Ordena conjuntos de datos reales para distinguir media, mediana, moda y rango, y descubre cómo un dato extremo puede engañar al promedio.',
    realWorldHook: 'Comparar puntuaciones de e-sports, temperaturas semanales o tiempos de carreras.',
    keyFormula: 'Rango = Máx − Mín  |  Mediana = valor central ordenado',
    labId: 'mapa-coordenadas',
    labLabel: 'Mapa del Tesoro y Datos',
    cpaStages: {
      concreto: 'Ordena barras de menor a mayor para ver al instante cuál queda justo en el centro.',
      pictorico: 'Manipula torres en el Taller de Estadística y observa cómo se mueven media y mediana.',
      abstracto: 'Calcula los cuatro parámetros estadísticos e identifica el valor necesario para alcanzar una media objetivo.',
    },
  },
  {
    id: 'azar-combinatoria-constructores',
    trackId: 'constructores',
    order: 25,
    title: 'Combinatoria, Árboles y Probabilidad Básica',
    shortTitle: 'Combinatoria y azar',
    branch: 'Datos y azar',
    category: 'algebra-funciones',
    summary:
      'Cuenta cuántas combinaciones distintas puedes crear (helados, equipaciones, códigos) con diagramas de árbol y calcula probabilidades con la regla de Laplace.',
    realWorldHook: 'Diseñar contraseñas seguras, combinar ropa o calcular tus opciones al lanzar dos dados.',
    keyFormula: 'Combinaciones = m × n   |   P(A) = favorables / posibles',
    labId: 'simulador-probabilidad',
    labLabel: 'Simulador de Probabilidad',
    cpaStages: {
      concreto: 'Combina camisetas y pantalones formando parejas reales sin repetir.',
      pictorico: 'Dibuja ramas de un árbol de decisión para ver por qué las opciones se multiplican.',
      abstracto: 'Aplica el principio de multiplicación y calcula probabilidades simplificadas en dados y urnas.',
    },
  },
  {
    id: 'matematicas-financieras',
    trackId: 'constructores',
    order: 17,
    title: 'Matemáticas Financieras: Presupuestos, Precio Unitario e Interés',
    shortTitle: 'Finanzas y ahorro · M15',
    branch: 'Finanzas · M15',
    category: 'problemas',
    summary:
      'Compara precios por unidad para comprar con inteligencia, diseña presupuestos, calcula descuentos reales, beneficios e interés simple.',
    realWorldHook: 'Elegir la oferta más barata en el supermercado, planificar un ahorro o gestionar un presupuesto.',
    keyFormula: 'Precio/ud = Total ÷ Cantidad  |  I = C · r · t',
    labId: 'finanzas-optimizacion',
    labLabel: 'Presupuestos, Compras y Optimización',
    cpaStages: {
      concreto: 'Compara dos envases de distinto tamaño calculando cuánto cuesta cada 100 g o cada unidad.',
      pictorico: 'Visualiza ingresos, gastos, ahorro y descuentos en barras de presupuesto.',
      abstracto: 'Calcula precios finales tras descuentos, márgenes de beneficio e interés simple anual.',
    },
  },
  {
    id: 'logica-razonamiento',
    trackId: 'constructores',
    order: 26,
    title: 'Lógica Matemática, Contraejemplos y Deducción',
    shortTitle: 'Lógica y deducción · M13',
    branch: 'Lógica · M13',
    category: 'algebra-funciones',
    summary:
      'Entrena tu razonamiento inductivo y deductivo, detecta afirmaciones falsas encontrando un solo contraejemplo y argumenta con rigor.',
    realWorldHook: 'Detectar falacias en noticias, resolver acertijos de detectives y justificar teoremas.',
    keyFormula: '1 contraejemplo basta para refutar "siempre"',
    labId: 'maquina-operaciones',
    labLabel: 'Fábrica de Operaciones y Patrones',
    cpaStages: {
      concreto: 'Pon a prueba afirmaciones numéricas con ejemplos pequeños para ver si fallan.',
      pictorico: 'Organiza pistas en tablas de verdad, conjuntos y diagramas de descarte.',
      abstracto: 'Distingue condiciones necesarias y suficientes, detecta contradicciones y construye pruebas sencillas.',
    },
  },
  {
    id: 'pensamiento-computacional',
    trackId: 'constructores',
    order: 27,
    title: 'Pensamiento Computacional: Algoritmos, Bucles y Depuración',
    shortTitle: 'Algoritmos y código · M16',
    branch: 'Computación · M16',
    category: 'algebra-funciones',
    summary:
      'Traza secuencias de instrucciones, evalúa condiciones SI/ENTONCES, cuenta iteraciones de bucles y detecta errores (bugs) en algoritmos.',
    realWorldHook: 'Programar robots, diseñar mecánicas de videojuegos y automatizar tareas paso a paso.',
    keyFormula: 'Inicio → Condición (SI) → Bucle (REPETIR) → Salida',
    labId: 'maquina-operaciones',
    labLabel: 'Fábrica de Operaciones y Algoritmos',
    cpaStages: {
      concreto: 'Sigue instrucciones paso a paso actualizando el valor de una variable en cada línea.',
      pictorico: 'Recorre diagramas de flujo ramificados con condiciones y repeticiones.',
      abstracto: 'Optimiza algoritmos, predice resultados de bucles y corrige errores lógicos.',
    },
  },
  {
    id: 'problemas-algebra-proporcion',
    trackId: 'constructores',
    order: 28,
    title: 'Problemas de Álgebra y Proporcionalidad Inversa',
    shortTitle: 'Problemas (ESO inicial)',
    branch: 'Problemas · M14',
    category: 'problemas',
    summary:
      'Traduce situaciones reales de edades, perímetros, repartos y proporcionalidad inversa (obreros/días, velocidad/tiempo) a ecuaciones.',
    realWorldHook: 'Estimar cuánto tardan más personas en completar un proyecto o descifrar problemas de edades.',
    keyFormula: 'Directa: y/x = k   |   Inversa: x · y = k',
    labId: 'finanzas-optimizacion',
    labLabel: 'Presupuestos, Escalas y Optimización',
    cpaStages: {
      concreto: 'Distingue si al duplicar una magnitud la otra también se duplica o se reduce a la mitad.',
      pictorico: 'Asigna la etiqueta x a la cantidad desconocida y dibuja la relación del enunciado.',
      abstracto: 'Plantea y resuelve la ecuación o proporción inversa comprobando las unidades finales.',
    },
  },

  // ===================== ESTRATEGAS (14–16 años) =====================
  {
    id: 'polinomios-identidades',
    trackId: 'estrategas',
    order: 15,
    title: 'Polinomios e Identidades Notables',
    shortTitle: 'Polinomios e identidades',
    branch: 'Álgebra avanzada',
    category: 'algebra-funciones',
    summary:
      'Evalúa polinomios, aplica identidades notables (a+b)², (a−b)² y (a+b)(a−b) y comprende su demostración geométrica por áreas.',
    realWorldHook: 'Simplificar fórmulas de física, cálculo mental ultrarrápido de cuadrados y factorización algebraica.',
    keyFormula: '(a + b)² = a² + 2ab + b²  |  (a+b)(a−b) = a² − b²',
    labId: 'potencias-polinomios',
    labLabel: 'Potencias y Polinomios',
    cpaStages: {
      concreto: 'Construye un cuadrado de lado (a + b) y observa sus cuatro regiones interiores.',
      pictorico: 'Comprueba visualmente por qué falta el término 2ab si escribes solo a² + b².',
      abstracto: 'Expande, evalúa y factoriza expresiones polinómicas con identidades notables.',
    },
  },
  {
    id: 'sistemas-cuadraticas',
    trackId: 'estrategas',
    order: 16,
    title: 'Sistemas 2×2 y Ecuaciones de 2º Grado',
    shortTitle: 'Sistemas y cuadráticas',
    branch: 'Álgebra avanzada',
    category: 'algebra-funciones',
    summary:
      'Resuelve sistemas de dos ecuaciones lineales con dos incógnitas y halla las raíces reales de ecuaciones cuadráticas.',
    realWorldHook: 'Calcular tarifas óptimas comparando dos planes o determinar cuándo cae al suelo un objeto lanzado.',
    keyFormula: 'x = (−b ± √(b² − 4ac)) / 2a',
    labId: 'graficador-funciones',
    labLabel: 'Graficador de Funciones',
    cpaStages: {
      concreto: 'Combina dos condiciones simultáneas (suma y diferencia de dos cantidades).',
      pictorico: 'Visualiza la solución de un sistema como el punto donde se cruzan dos rectas.',
      abstracto: 'Resuelve por reducción, sustitución y fórmula general analizando el discriminante Δ.',
    },
  },
  {
    id: 'funciones-cartesiano',
    trackId: 'estrategas',
    order: 17,
    title: 'Funciones y Plano Cartesiano',
    shortTitle: 'Funciones y gráficas',
    branch: 'Análisis',
    category: 'algebra-funciones',
    summary:
      'Conecta expresiones algebraicas con su forma geométrica: pendiente, ordenada al origen, vértice y raíces de parábolas.',
    realWorldHook: 'Modelar trayectorias parabólicas, velocidad constante y tendencias de datos.',
    keyFormula: 'y = mx + b  |  xᵥ = −b / (2a)',
    labId: 'graficador-funciones',
    labLabel: 'Graficador de Funciones',
    cpaStages: {
      concreto: 'Registra tablas de entrada (x) y salida (y) a partir de patrones visuales.',
      pictorico: 'Desliza los parámetros m, b y a para ver cómo gira la recta o se abre la parábola.',
      abstracto: 'Calcula pendientes, intersecciones con ejes y vértices algebraicamente.',
    },
  },
  {
    id: 'pitagoras-trigonometria',
    trackId: 'estrategas',
    order: 18,
    title: 'Pitágoras y Trigonometría',
    shortTitle: 'Pitágoras y trig.',
    branch: 'Geometría y trig.',
    category: 'medidas-geometria',
    summary:
      'Relaciona los lados y ángulos de cualquier triángulo rectángulo mediante áreas cuadradas y razones seno, coseno y tangente.',
    realWorldHook: 'Medir la altura de un edificio usando su ángulo de elevación o diseñar rampas accesibles.',
    keyFormula: 'a² + b² = c²  |  tan(θ) = op / ady',
    labId: 'pitagoras-geoplano',
    labLabel: 'Geoplano y Pitágoras',
    cpaStages: {
      concreto: 'Construye cuadrados sobre los tres lados de un triángulo rectángulo.',
      pictorico: 'Comprueba que el área de los dos cuadrados menores suma el cuadrado mayor.',
      abstracto: 'Calcula hipotenusas, catetos faltantes y razones trigonométricas exactas.',
    },
  },
  {
    id: 'geometria-3d-tales',
    trackId: 'estrategas',
    order: 19,
    title: 'Teorema de Tales, Semejanza y Volúmenes 3D',
    shortTitle: 'Tales y volúmenes 3D',
    branch: 'Geometría espacial',
    category: 'medidas-geometria',
    summary:
      'Aplica semejanza de triángulos (Tales) para medir alturas inaccesibles y calcula volúmenes de prismas, cilindros y conos.',
    realWorldHook: 'Estimar la altura de un árbol por su sombra o diseñar envases cilíndricos con una capacidad exacta.',
    keyFormula: 'V_prisma = A_base · h  |  V_cilindro = π·r²·h',
    labId: 'pitagoras-geoplano',
    labLabel: 'Geoplano y Pitágoras',
    cpaStages: {
      concreto: 'Apila capas horizontales de igual base para intuir el volumen como área × altura.',
      pictorico: 'Compara triángulos semejantes proyectados por rayos paralelos de sol (Tales).',
      abstracto: 'Calcula volúmenes de cuerpos geométricos y factores de escala en áreas (k²) y volúmenes (k³).',
    },
  },
  {
    id: 'probabilidad-estadistica',
    trackId: 'estrategas',
    order: 20,
    title: 'Probabilidad y Estadística',
    shortTitle: 'Probabilidad y datos',
    branch: 'Azar y datos',
    category: 'algebra-funciones',
    summary:
      'Calcula probabilidades exactas, media y valor esperado, y observa cómo la frecuencia experimental converge a la teoría.',
    realWorldHook: 'Analizar probabilidades en juegos de mesa, pronósticos meteorológicos y encuestas.',
    keyFormula: 'P(A) = casos favorables / casos posibles',
    labId: 'simulador-probabilidad',
    labLabel: 'Simulador de Probabilidad',
    cpaStages: {
      concreto: 'Gira una ruleta configurable y registra los resultados reales paso a paso.',
      pictorico: 'Compara las barras experimentales con la línea teórica tras 100 intentos.',
      abstracto: 'Resuelve eventos compuestos, probabilidad complementaria y medidas de tendencia.',
    },
  },
  {
    id: 'problemas-modelizacion',
    trackId: 'estrategas',
    order: 21,
    title: 'Problemas de Modelización Real',
    shortTitle: 'Problemas (ESO avanzada)',
    branch: 'Problemas',
    category: 'problemas',
    summary:
      'Integra álgebra, cambios de unidades físicas, porcentajes encadenados, cinemática y optimización en problemas del mundo real.',
    realWorldHook: 'Calcular encuentros de trenes, interés financiero compuesto o la altura máxima de un cohete de agua.',
    keyFormula: 'd = v · t  |  C_f = C_0 · (1 + r)ⁿ',
    labId: 'graficador-funciones',
    labLabel: 'Graficador de Funciones',
    cpaStages: {
      concreto: 'Verifica la coherencia de unidades físicas (m, s, km, h, €) antes de operar.',
      pictorico: 'Esquematiza la situación como una gráfica, tabla o diagrama de trayectoria.',
      abstracto: 'Traduce el fenómeno a un modelo matemático, resuelve e interpreta la respuesta.',
    },
  },

  // ===================== NUEVOS MÓDULOS DE PROFUNDIZACIÓN (M01–M18 ≥ 3 TEMAS) =====================
  {
    id: 'razones-recetas-tablas',
    trackId: 'exploradores',
    order: 22,
    title: 'Razones, Recetas y Tablas de Proporcionalidad',
    shortTitle: 'Recetas y tablas · M05',
    branch: 'Proporcionalidad · M05',
    category: 'numeros',
    summary:
      'Adapta recetas de cocina al doble, triple o mitad, calcula valores por unidad y completa tablas donde dos cantidades crecen al mismo ritmo.',
    realWorldHook: 'Ajustar una receta de bizcocho de 4 a 12 personas o calcular el precio de 5 entradas sabiendo cuánto cuesta una.',
    keyFormula: 'Valor unitario = Total ÷ Cantidad  |  ×2, ×3, ÷2',
    labId: 'recta-proporciones',
    labLabel: 'Recta Numérica y Proporciones',
    cpaStages: {
      concreto: 'Agrupa ingredientes en porciones iguales y cuenta cuántos packs necesitas para más invitados.',
      pictorico: 'Completa una tabla de dos filas viendo cómo multiplicar arriba obliga a multiplicar igual abajo.',
      abstracto: 'Resuelve por reducción a la unidad y detecta relaciones proporcionales en tablas sencillas.',
    },
  },
  {
    id: 'tablas-graficas-cambio',
    trackId: 'exploradores',
    order: 23,
    title: 'Tablas de Valores y Gráficas de Cambio',
    shortTitle: 'Tablas y gráficas · M10',
    branch: 'Funciones · M10',
    category: 'algebra-funciones',
    summary:
      'Observa cómo cambia una magnitud al variar otra (temperatura a lo largo del día, crecimiento de una planta o distancia recorrida) en tablas y gráficas de líneas.',
    realWorldHook: 'Seguir la evolución de la temperatura en una excursión o los puntos ganados en cada nivel de un juego.',
    keyFormula: 'Entrada (x) → Regla de cambio → Salida (y)',
    labId: 'mapa-coordenadas',
    labLabel: 'Coordenadas Cartesianas y Estadística',
    cpaStages: {
      concreto: 'Registra paso a paso dos cantidades relacionadas en una tabla ordenada.',
      pictorico: 'Une puntos en una gráfica de líneas para ver cuándo la curva sube, baja o se mantiene igual.',
      abstracto: 'Predice el siguiente valor de la tabla y calcula diferencias entre instantes.',
    },
  },
  {
    id: 'azar-sucesos-experimentos',
    trackId: 'exploradores',
    order: 24,
    title: 'Azar Cotidiano: Seguro, Posible e Imposible',
    shortTitle: 'Azar cotidiano · M12',
    branch: 'Probabilidad · M12',
    category: 'algebra-funciones',
    summary:
      'Clasifica sucesos en seguros, muy probables, poco probables o imposibles, y compara cuántas bolas o sectores favorables tiene un juego justo.',
    realWorldHook: 'Saber si una ruleta de feria es justa o qué color tiene más opciones al sacar una canica sin mirar.',
    keyFormula: 'Más casos favorables → Mayor probabilidad (0 a 1)',
    labId: 'simulador-probabilidad',
    labLabel: 'Simulador de Probabilidad',
    cpaStages: {
      concreto: 'Extrae bolas de una bolsa opaca y cuenta cuántas hay de cada color.',
      pictorico: 'Compara el tamaño de cada sector en una ruleta para anticipar el resultado más frecuente.',
      abstracto: 'Expresa probabilidades simples como fracción de casos favorables sobre el total.',
    },
  },
  {
    id: 'logica-visual-patrones',
    trackId: 'exploradores',
    order: 25,
    title: 'Lógica Visual: Patrones, Clasificación y Deducción',
    shortTitle: 'Lógica visual · M13',
    branch: 'Lógica · M13',
    category: 'algebra-funciones',
    summary:
      'Resuelve acertijos de clasificación con pistas «Y / O / NO», descubre reglas escondidas en series visuales y descarta opciones paso a paso.',
    realWorldHook: 'Resolver enigmas de detectives escolares, juegos de mesa de deducción y filtros de búsqueda.',
    keyFormula: 'Descarte lógico · Pista 1 Y Pista 2 → Solución única',
    labId: 'maquina-operaciones',
    labLabel: 'Fábrica de Patrones y Operaciones',
    cpaStages: {
      concreto: 'Ordena fichas por color, tamaño y forma cumpliendo dos reglas a la vez.',
      pictorico: 'Tacha en una tabla de pistas los candidatos imposibles hasta aislar la respuesta.',
      abstracto: 'Aplica deducción por eliminación y reglas condicionales sencillas.',
    },
  },
  {
    id: 'dinero-ahorro-presupuesto',
    trackId: 'exploradores',
    order: 26,
    title: 'Dinero Responsable, Ahorro y Presupuesto Escolar',
    shortTitle: 'Ahorro y cambio · M15',
    branch: 'Finanzas · M15',
    category: 'problemas',
    summary:
      'Calcula el cambio exacto al comprar, planifica cuántas semanas necesitas ahorrar para alcanzar una meta y ajusta una lista de compras a un presupuesto.',
    realWorldHook: 'Administrar tu paga semanal, reunir dinero para una bicicleta o preparar la merienda de una fiesta sin pasarte.',
    keyFormula: 'Ahorro total = Paga × semanas  |  Cambio = Pagado − Coste',
    labId: 'finanzas-optimizacion',
    labLabel: 'Finanzas, Escalas y Optimización',
    cpaStages: {
      concreto: 'Combina billetes y monedas para pagar exactamente o comprobar el cambio devuelto.',
      pictorico: 'Visualiza una barra de presupuesto que se llena con cada artículo elegido.',
      abstracto: 'Calcula metas de ahorro, sobrantes y diferencias entre gastos planificados y reales.',
    },
  },
  {
    id: 'algoritmos-bucles-pasos',
    trackId: 'exploradores',
    order: 27,
    title: 'Algoritmos Cotidianos, Secuencias y Repeticiones',
    shortTitle: 'Algoritmos y pasos · M16',
    branch: 'Computacional · M16',
    category: 'algebra-funciones',
    summary:
      'Da instrucciones precisas a un robot en una cuadrícula, usa repeticiones (bucles) para acortar órdenes largas y corrige errores en secuencias de pasos.',
    realWorldHook: 'Programar un robot de juguete, seguir los pasos de una receta o crear rutas en un videojuego.',
    keyFormula: 'REPETIR n veces { paso } = n × paso',
    labId: 'mapa-coordenadas',
    labLabel: 'Coordenadas Cartesianas y Estadística',
    cpaStages: {
      concreto: 'Camina paso a paso siguiendo flechas (avanza, gira, repite) en un tablero.',
      pictorico: 'Agrupa instrucciones repetidas dentro de un bloque «REPETIR × n».',
      abstracto: 'Calcula la posición o resultado final de una secuencia de instrucciones y detecta fallos.',
    },
  },
  {
    id: 'modelizacion-cotidiana-viajes',
    trackId: 'exploradores',
    order: 28,
    title: 'Modelizar el Día a Día: Recetas, Viajes y Horarios',
    shortTitle: 'Modelos cotidianos · M18',
    branch: 'Modelización · M18',
    category: 'problemas',
    summary:
      'Convierte situaciones reales de excursiones, billetes, horarios y reparto de materiales en un plan matemático claro comprobando si el resultado tiene sentido.',
    realWorldHook: 'Organizar los autobuses de una excursión escolar (redondeando siempre hacia arriba) o planificar la hora de salida.',
    keyFormula: 'Realidad → Modelo numérico → Interpretación sensata',
    labId: 'reloj-angulos',
    labLabel: 'Taller de Relojes, Ángulos y Giros',
    cpaStages: {
      concreto: 'Identifica qué restricción real importa (por ejemplo, nadie puede quedarse fuera del autobús).',
      pictorico: 'Dibuja un esquema de etapas, tiempos o grupos antes de calcular.',
      abstracto: 'Resuelve el cálculo e interpreta el resto según la situación real.',
    },
  },
  {
    id: 'estimacion-calculo-aproximado',
    trackId: 'constructores',
    order: 29,
    title: 'Estimación, Redondeo Estratégico y Cálculo Aproximado',
    shortTitle: 'Estimación mental · M03',
    branch: 'Cálculo mental · M03',
    category: 'numeros',
    summary:
      'Anticipa órdenes de magnitud antes de calcular, detecta errores absurdos de calculadora y estima sumas, productos y divisiones con redondeo inteligente.',
    realWorldHook: 'Comprobar en segundos si la cuenta del supermercado es razonable o detectar un error de coma en una factura.',
    keyFormula: 'Redondeo compensado · Orden de magnitud',
    labId: 'base-diez-abaco',
    labLabel: 'Bloques Base Diez, Ábaco y Reparto',
    cpaStages: {
      concreto: 'Agrupa cantidades en decenas, centenas o millares cercanos para hacer una estimación rápida.',
      pictorico: 'Sitúa el cálculo aproximado en un intervalo [mínimo, máximo] para acotar la respuesta.',
      abstracto: 'Usa números compatibles y compensación para estimar productos y cocientes con alta precisión.',
    },
  },
  {
    id: 'graficas-reales-crecimiento',
    trackId: 'constructores',
    order: 30,
    title: 'Gráficas Reales, Crecimiento y Dependencia entre Variables',
    shortTitle: 'Gráficas y cambio · M10',
    branch: 'Funciones · M10',
    category: 'algebra-funciones',
    summary:
      'Interpreta gráficas distancia-tiempo y tarifas, identifica intervalos de crecimiento, decrecimiento y tramos constantes, y calcula tasas medias de cambio.',
    realWorldHook: 'Leer la gráfica de carga de una batería, el ritmo de un ciclista o comparar dos tarifas de móvil.',
    keyFormula: 'Tasa de cambio = Δy / Δx  |  Tramo plano → Δy = 0',
    labId: 'graficador-funciones',
    labLabel: 'Graficador de Funciones',
    cpaStages: {
      concreto: 'Relaciona cada eje con su magnitud física (tiempo en X, distancia o coste en Y).',
      pictorico: 'Distingue inclinaciones fuertes (cambio rápido), suaves (lento) y horizontales (parada).',
      abstracto: 'Calcula tasas de variación media y modela relaciones lineales directas y afines.',
    },
  },
  {
    id: 'criptografia-juegos-estrategia',
    trackId: 'constructores',
    order: 31,
    title: 'Criptografía, Torres de Hanói y Estrategia Ganadora',
    shortTitle: 'Criptografía y juegos · M17',
    branch: 'Enriquecimiento · M17',
    category: 'problemas',
    summary:
      'Descubre la matemática detrás de los juegos de estrategia (Nim, Torres de Hanói con 2ⁿ − 1 movimientos), códigos modulares y teselaciones del plano.',
    realWorldHook: 'Entender cómo viajan cifrados los mensajes de internet y cómo ganar siempre en juegos de turnos.',
    keyFormula: 'Hanói(n) = 2ⁿ − 1  |  Cifrado modular (mod 26)',
    labId: 'tangram-simetrias',
    labLabel: 'Tangram, Simetrías y Transformaciones',
    cpaStages: {
      concreto: 'Prueba casos pequeños (1, 2 y 3 fichas o discos) para descubrir el patrón escondido.',
      pictorico: 'Representa posiciones ganadoras y perdedoras en un diagrama hacia atrás.',
      abstracto: 'Formula la expresión general (2ⁿ − 1, múltiplos clave) para resolver cualquier tamaño.',
    },
  },
  {
    id: 'modelos-ciencia-ecologia',
    trackId: 'constructores',
    order: 32,
    title: 'Modelos Matemáticos en Ciencia, Consumo y Ecología',
    shortTitle: 'Modelos y ecología · M18',
    branch: 'Modelización · M18',
    category: 'problemas',
    summary:
      'Aplica densidad, consumo energético, huella hídrica y mezclas para modelar fenómenos científicos y tomar decisiones sostenibles basadas en datos.',
    realWorldHook: 'Calcular cuántos litros de agua ahorra un grifo eficiente al año o cuánta energía genera una placa solar.',
    keyFormula: 'Densidad = m / V  |  Consumo = Potencia × tiempo',
    labId: 'finanzas-optimizacion',
    labLabel: 'Finanzas, Escalas y Optimización',
    cpaStages: {
      concreto: 'Identifica las variables medibles del fenómeno científico y sus unidades.',
      pictorico: 'Organiza tasas y proporciones en una tabla comparativa entre escenarios.',
      abstracto: 'Calcula acumulados anuales, densidades y porcentajes de ahorro energético o ecológico.',
    },
  },
  {
    id: 'notacion-cientifica-magnitudes',
    trackId: 'estrategas',
    order: 33,
    title: 'Notación Científica, Racionales y Grandes Magnitudes',
    shortTitle: 'Notación científica · M01',
    branch: 'Sentido numérico · M01',
    category: 'numeros',
    summary:
      'Expresa y opera con distancias astronómicas y tamaños microscópicos en notación científica a × 10ⁿ, comparando órdenes de magnitud con precisión.',
    realWorldHook: 'Medir la distancia Tierra-Sol (1,5 × 10⁸ km) o el tamaño de un virus (1,2 × 10⁻⁷ m).',
    keyFormula: 'a × 10ⁿ (1 ≤ a < 10)  |  10ᵃ · 10ᵇ = 10ᵃ⁺ᵇ',
    labId: 'potencias-polinomios',
    labLabel: 'Potencias, Factores y Polinomios',
    cpaStages: {
      concreto: 'Observa cuántos ceros ahorra agrupar factores de 10 en potencias.',
      pictorico: 'Compara escalas desde nanómetros hasta años luz mediante saltos de potencia de 10.',
      abstracto: 'Multiplica, divide y normaliza números en notación científica con exponentes positivos y negativos.',
    },
  },
  {
    id: 'calculo-mental-porcentajes-decimales',
    trackId: 'estrategas',
    order: 34,
    title: 'Cálculo Mental con Porcentajes, Fracciones y Decimales',
    shortTitle: 'Cálculo mental % · M03',
    branch: 'Cálculo mental · M03',
    category: 'numeros',
    summary:
      'Calcula porcentajes compuestos, recíprocos (a% de b = b% de a) y divisiones rápidas entre 0,25, 0,5 o 5 usando equivalencias con fracciones sin calculadora.',
    realWorldHook: 'Calcular mentalmente un 15% de propina, un 35% de rebaja o un 21% de IVA en segundos.',
    keyFormula: 'a% de b = b% de a  |  ÷0,25 = ×4  |  15% = 10% + 5%',
    labId: 'recta-proporciones',
    labLabel: 'Recta Numérica y Proporciones',
    cpaStages: {
      concreto: 'Descompón cualquier porcentaje en bloques fáciles: 50%, 25%, 10%, 5% y 1%.',
      pictorico: 'Usa la simetría porcentual (16% de 25 = 25% de 16 = 4) para girar cálculos difíciles.',
      abstracto: 'Encadena variaciones porcentuales y convierte divisiones decimales en multiplicaciones exactas.',
    },
  },
  {
    id: 'escalas-mapas-no-proporcional',
    trackId: 'estrategas',
    order: 35,
    title: 'Proporcionalidad Inversa, Escalas y Casos No Proporcionales',
    shortTitle: 'Inversa y escalas · M05',
    branch: 'Proporcionalidad · M05',
    category: 'numeros',
    summary:
      'Distingue cuándo una situación es directamente proporcional, inversamente proporcional (x·y = k) o no proporcional (cuota fija + variable), y domina escalas de planos.',
    realWorldHook: 'Calcular cuántos días tardan más obreros en una obra, leer un mapa 1:50 000 o no confundir tarifas con coste fijo.',
    keyFormula: 'Inversa: x₁·y₁ = x₂·y₂  |  Escala 1:N → Real = Plano × N',
    labId: 'finanzas-optimizacion',
    labLabel: 'Finanzas, Escalas y Optimización',
    cpaStages: {
      concreto: 'Comprueba si al duplicar una magnitud la otra se duplica, se divide a la mitad o cambia distinto.',
      pictorico: 'Usa el conversor de escalas 1:N y compara tablas directas frente a inversas.',
      abstracto: 'Resuelve problemas de velocidad-tiempo, caudales, escalas cartográficas y tarifas afines.',
    },
  },
  {
    id: 'graficos-enganosos-variabilidad',
    trackId: 'estrategas',
    order: 36,
    title: 'Gráficos Engañosos, Variabilidad y Comparación Crítica',
    shortTitle: 'Datos críticos · M11',
    branch: 'Estadística · M11',
    category: 'algebra-funciones',
    summary:
      'Detecta ejes truncados que exageran diferencias, analiza cómo los valores atípicos distorsionan la media frente a la mediana y mide dispersión con rango y desviación media.',
    realWorldHook: 'Leer noticias, encuestas y gráficos de redes sociales sin caer en manipulaciones visuales.',
    keyFormula: 'Mediana resiste extremos · Eje sin 0 distorsiona proporciones',
    labId: 'mapa-coordenadas',
    labLabel: 'Coordenadas Cartesianas y Estadística',
    cpaStages: {
      concreto: 'Añade un dato extremo a un grupo pequeño y observa cuánto salta la media frente a la mediana.',
      pictorico: 'Compara el mismo gráfico con eje desde 0 y con eje recortado para ver el efecto visual.',
      abstracto: 'Calcula desviación media, identifica sesgos muestrales y elige el estadístico más representativo.',
    },
  },
  {
    id: 'demostraciones-contraejemplos',
    trackId: 'estrategas',
    order: 37,
    title: 'Demostraciones, Contraejemplos y Razonamiento Deductivo',
    shortTitle: 'Demostraciones · M13',
    branch: 'Lógica · M13',
    category: 'algebra-funciones',
    summary:
      'Construye demostraciones algebraicas sencillas (paridad, múltiplos consecutivos), distingue condición necesaria vs suficiente y utiliza el contrarrecíproco y la reducción al absurdo.',
    realWorldHook: 'Justificar por qué una propiedad vale para TODOS los infinitos números sin tener que probarlos uno a uno.',
    keyFormula: 'Par = 2k  |  Impar = 2k + 1  |  (P → Q) ⇔ (¬Q → ¬P)',
    labId: 'balanza-algebra',
    labLabel: 'Balanza Algebraica',
    cpaStages: {
      concreto: 'Explora ejemplos numéricos para formular una conjetura clara.',
      pictorico: 'Representa números pares e impares como bloques de 2k y 2k + 1.',
      abstracto: 'Demuestra propiedades generales algebraicamente o refuta enunciados falsos con un contraejemplo.',
    },
  },
  {
    id: 'estrategias-invariantes-problemas',
    trackId: 'estrategas',
    order: 38,
    title: 'Estrategias Avanzadas: Casos Extremos e Invariantes',
    shortTitle: 'Invariantes y retos · M14',
    branch: 'Problemas · M14',
    category: 'problemas',
    summary:
      'Aborda problemas no rutinarios reduciéndolos a casos pequeños, detectando cantidades invariantes (paridad, suma constante) y aplicando el principio del palomar.',
    realWorldHook: 'Resolver retos de ingeniería y olimpiadas donde probar por fuerza bruta llevaría horas.',
    keyFormula: 'Principio del palomar: n+1 objetos en n cajas → ≥ 2 en una caja',
    labId: 'finanzas-optimizacion',
    labLabel: 'Finanzas, Escalas y Optimización',
    cpaStages: {
      concreto: 'Simplifica el problema a n = 2, 3 y 4 para observar qué cambia y qué permanece fijo.',
      pictorico: 'Identifica un invariante (suma, paridad o área) que prohíbe o garantiza un estado final.',
      abstracto: 'Aplica el principio del palomar, conteo doble y optimización para cerrar el argumento.',
    },
  },
  {
    id: 'interes-compuesto-decisiones',
    trackId: 'estrategas',
    order: 39,
    title: 'Interés Compuesto, Inflación, Impuestos y Decisiones',
    shortTitle: 'Interés compuesto · M15',
    branch: 'Finanzas · M15',
    category: 'problemas',
    summary:
      'Compara crecimiento lineal (interés simple) frente a exponencial (interés compuesto), entiende el impacto real de la inflación y el IVA, y evalúa ofertas de financiación.',
    realWorldHook: 'Planificar ahorros a largo plazo, entender la letra pequeña de una financiación a plazos o el efecto de la inflación.',
    keyFormula: 'C_f = C_0 · (1 + r)ⁿ  |  Regla del 72 ≈ 72 / r%',
    labId: 'finanzas-optimizacion',
    labLabel: 'Finanzas, Escalas y Optimización',
    cpaStages: {
      concreto: 'Calcula año a año cómo el interés del año 1 genera nuevos intereses en el año 2.',
      pictorico: 'Compara la recta del interés simple con la curva ascendente del interés compuesto.',
      abstracto: 'Aplica C_0·(1+r)ⁿ, calcula el coste total de cuotas e interpreta poder adquisitivo tras inflación.',
    },
  },
  {
    id: 'logica-booleana-algoritmos',
    trackId: 'estrategas',
    order: 40,
    title: 'Lógica Booleana, Eficiencia Algorítmica y Complejidad',
    shortTitle: 'Booleana y código · M16',
    branch: 'Computacional · M16',
    category: 'algebra-funciones',
    summary:
      'Evalúa expresiones lógicas con AND, OR, NOT y tablas de verdad, entiende cómo la búsqueda binaria divide el problema a la mitad (log₂ n) y compara costes de algoritmos.',
    realWorldHook: 'Entender cómo un buscador encuentra un nombre entre 1 millón en solo 20 pasos y cómo operan los circuitos digitales.',
    keyFormula: 'Búsqueda binaria: ⌈log₂(N)⌉ pasos  |  De Morgan: ¬(A∧B) = ¬A∨¬B',
    labId: 'maquina-operaciones',
    labLabel: 'Fábrica de Patrones y Operaciones',
    cpaStages: {
      concreto: 'Juega a adivinar un número del 1 al 100 partiendo siempre por la mitad.',
      pictorico: 'Construye tablas de verdad para compuertas AND, OR y NOT y árboles de decisión.',
      abstracto: 'Compara búsqueda lineal (N pasos) frente a binaria (log₂ N) y evalúa condiciones compuestas.',
    },
  },
  {
    id: 'grafos-paradojas-olimpiada',
    trackId: 'estrategas',
    order: 41,
    title: 'Teoría de Grafos, Paradojas y Retos de Olimpiada',
    shortTitle: 'Grafos y paradojas · M17',
    branch: 'Enriquecimiento · M17',
    category: 'problemas',
    summary:
      'Explora los puentes de Königsberg (caminos eulerianos), cuenta aristas con el lema del apretón de manos (∑ grados = 2A) y desentraña paradojas probabilísticas.',
    realWorldHook: 'Diseñar redes de metro, rutas de reparto sin repetir calles o entender la paradoja del cumpleaños.',
    keyFormula: '∑ grados = 2·Aristas  |  Grafo completo Kₙ: n(n−1)/2 aristas',
    labId: 'tangram-simetrias',
    labLabel: 'Tangram, Simetrías y Transformaciones',
    cpaStages: {
      concreto: 'Dibuja vértices y aristas tratando de recorrer una red de un solo trazo sin levantar el lápiz.',
      pictorico: 'Cuenta el grado (número de caminos) de cada vértice para saber si existe un recorrido euleriano.',
      abstracto: 'Aplica n(n−1)/2 y el lema del apretón de manos para resolver problemas de redes y torneos.',
    },
  },
  {
    id: 'trucos-calculo-magico',
    trackId: 'exploradores',
    order: 42,
    title: 'Magia Numérica y Trucos de Detective',
    shortTitle: 'Magia numérica',
    branch: 'Cálculo creativo · M03',
    category: 'numeros',
    summary:
      'Sorprende a tus amigos multiplicando por 11 de cabeza, sumando escaleras de números como el pequeño Gauss y completando pirámides numéricas secretas.',
    realWorldHook: 'Hacer trucos de “adivino tu número” en familia y resolver cuentas gigantes en dos segundos sin papel.',
    keyFormula: 'ab × 11 = a(a+b)b  |  1+2+…+n = n(n+1)÷2',
    labId: 'tablas-multiplicar',
    labLabel: 'Dojo de Tablas de Multiplicar',
    cpaStages: {
      concreto: 'Empareja fichas del principio y del final de una escalera (1+10, 2+9...) para ver que todas suman igual.',
      pictorico: 'Visualiza pirámides aditivas donde cada bloque sostiene la suma de los dos ladrillos inferiores.',
      abstracto: 'Aplica atajos de ×11, ×9, ×5 y parejas de Gauss para resolver retos mentales al instante.',
    },
  },
  {
    id: 'arquitectura-perimetros-planos',
    trackId: 'exploradores',
    order: 43,
    title: 'Arquitectos de Planos, Áreas y Vallas',
    shortTitle: 'Planos y vallas',
    branch: 'Geometría práctica · M07',
    category: 'medidas-geometria',
    summary:
      'Diseña jardines, patios y habitaciones comparando perímetro (valla exterior) y área (baldosas interiores), descubriendo por qué dos planos con igual valla encierran distinta superficie.',
    realWorldHook: 'Diseñar tu dormitorio ideal, calcular cuántas baldosas caben en un patio o rodear un huerto con valla justa.',
    keyFormula: 'Perímetro = 2·(b + h)  |  Área = b × h',
    labId: 'tangram-simetrias',
    labLabel: 'Tangram, Simetrías y Transformaciones',
    cpaStages: {
      concreto: 'Recorre el borde de un plano contando metros de valla y rellena el interior contando cuadrados de 1 m².',
      pictorico: 'Divide habitaciones en forma de L en dos rectángulos limpios para sumar sus áreas sin equivocarte.',
      abstracto: 'Optimiza dimensiones para conseguir la mayor superficie posible con una longitud fija de valla.',
    },
  },
  {
    id: 'geometria-teselaciones-movimientos',
    trackId: 'constructores',
    order: 44,
    title: 'Arte Geométrico: Traslaciones, Giros y Teselaciones',
    shortTitle: 'Giros y teselaciones',
    branch: 'Transformaciones · M08',
    category: 'medidas-geometria',
    summary:
      'Mueve figuras por el plano cartesiano con vectores de traslación (Δx, Δy), simetrías en los ejes y giros de 90°/180°, y descubre qué polígonos regulares encajan sin huecos como los mosaicos de la Alhambra.',
    realWorldHook: 'Animar sprites de videojuegos 2D, diseñar mosaicos artísticos sin huecos y crear gráficos vectoriales.',
    keyFormula: 'T(x,y) = (x+Δx, y+Δy)  |  Tesela: ∑ ángulos = 360°',
    labId: 'tangram-simetrias',
    labLabel: 'Tangram, Simetrías y Transformaciones',
    cpaStages: {
      concreto: 'Desliza, refleja y gira una pieza sobre cuadrícula observando que su tamaño y forma nunca cambian.',
      pictorico: 'Comprueba en un vértice si los ángulos de polígonos regulares (60°, 90°, 120°) suman exactamente 360°.',
      abstracto: 'Calcula coordenadas imagen bajo vectores, reflexiones respecto a los ejes X/Y y giros centrados en el origen.',
    },
  },
  {
    id: 'estrategia-juegos-decisiones',
    trackId: 'constructores',
    order: 45,
    title: 'Teoría de Juegos, Probabilidad Justa y Trampas',
    shortTitle: 'Juegos y decisiones',
    branch: 'Estrategia y azar · M12',
    category: 'problemas',
    summary:
      'Analiza si un juego de dados o ruleta es realmente justo, calcula ganancias esperadas sencillas y detecta trampas en ofertas y torneos usando matemáticas de decisión.',
    realWorldHook: 'Descubrir por qué ciertos juegos de feria siempre favorecen a la banca o elegir la jugada más inteligente en juegos de mesa.',
    keyFormula: 'Juego justo: P(ganar)·Premio = Coste  |  Estrategia óptima',
    labId: 'simulador-probabilidad',
    labLabel: 'Simulador de Probabilidad',
    cpaStages: {
      concreto: 'Compara dos juegos de dados o cartas contando exactamente cuántas combinaciones te hacen ganar.',
      pictorico: 'Construye tablas de resultados (como la suma de 2 dados) para ver por qué el 7 sale mucho más que el 12.',
      abstracto: 'Evalúa el valor esperado medio por partida y detecta sesgos en reglas o promociones engañosas.',
    },
  },
];

export const LABS: LabDefinition[] = [
  {
    id: 'tablas-multiplicar',
    title: 'Dojo de Tablas de Multiplicar',
    shortTitle: 'Tablas y áreas',
    recommendedAges: '8–10 años',
    recommendedTracks: ['exploradores'],
    branch: 'Números y cálculo',
    coveredTools: ['Multiplicación mediante áreas', 'Mapa pitagórico', 'Saltos numéricos'],
    summary:
      'Descubre los secretos de cada tabla en el Mapa Pitagórico, visualiza multiplicaciones como rectángulos de fichas y entrena con trucos mentales.',
    guidedInquiry: {
      hypothesisQuestion:
        'Antes de pulsar: si giras un rectángulo de 7 filas × 4 columnas para convertirlo en 4 filas × 7 columnas, ¿qué ocurre con el total de fichas?',
      hypothesisOptions: [
        'Cambia porque ahora hay menos filas',
        'Se mantiene exactamente igual (28 fichas)',
        'Aumenta en 3 fichas',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'Pulsa 7 × 4 en el Mapa Pitagórico y activa «Ver espejo conmutativo» para comparar ambos rectángulos.',
      conclusion:
        'La multiplicación es conmutativa (a × b = b × a): solo necesitas aprender la mitad de la tabla pitagórica porque el espejo te regala la otra mitad.',
    },
    missions: [
      {
        id: 'm-tables-mirror',
        prompt: 'Pulsa 7 × 8 en el Mapa Pitagórico y activa el espejo conmutativo para ver por qué 8 × 7 da exactamente las mismas 56 fichas.',
        goalHint: 'Fíjate en la regla del 7×8 = 56 ("5, 6, 7, 8") y en cómo al girar el rectángulo no cambia el total.',
      },
      {
        id: 'm-tables-ninja',
        prompt: 'Entra al Reto Ninja, selecciona las tablas difíciles (6, 7, 8 y 9) y consigue una racha de 5 aciertos seguidos.',
        goalHint: 'Si dudas en una multiplicación, usa el botón de truco mental para dividir el problema en ×5 + resto.',
      },
    ],
  },
  {
    id: 'base-diez-abaco',
    title: 'Bloques Base Diez, Ábaco y Reparto (División)',
    shortTitle: 'Base 10 y ábaco',
    recommendedAges: '8–11 años',
    recommendedTracks: ['exploradores', 'constructores'],
    branch: 'Sentido numérico · M01–M02',
    coveredTools: ['Bloques de base diez', 'Ábaco interactivo', 'Reparto y división con resto'],
    summary:
      'Construye números con placas de centenas, barras de decenas y cubos de unidades, desliza cuentas en un ábaco posicional y reparte fichas para comprender la división exacta y entera.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si tienes 10 barras de decenas (10 × 10) y las reagrupas, ¿qué pieza exacta de Base Diez forman?',
      hypothesisOptions: [
        '1 placa de Centena (100)',
        '10 cubitos de Unidad (10)',
        '1 cubo de Millar (1 000)',
      ],
      correctHypothesisIndex: 0,
      experimentStep:
        'En la pestaña Bloques Base Diez, añade decenas hasta llegar a 10 y pulsa «Reagrupar automáticamente» para ver el cambio de orden.',
      conclusion:
        'Nuestro sistema decimal es posicional en base 10: cada 10 unidades de un orden se transforman en 1 unidad del orden inmediatamente superior.',
    },
    missions: [
      {
        id: 'm-b10-build',
        prompt: 'Construye el número 347 en los Bloques Base Diez y comprueba su descomposición polinómica (300 + 40 + 7).',
        goalHint: 'Usa 3 centenas, 4 decenas y 7 unidades, o cambia las varillas del Ábaco.',
      },
      {
        id: 'm-div-rem',
        prompt: 'En la pestaña Reparto y División, reparte 29 fichas entre 4 cajas iguales y comprueba que D = d × c + r.',
        goalHint: 'Cada caja recibirá 7 fichas y sobrará exactamente 1 ficha de resto (29 = 4 × 7 + 1).',
      },
    ],
  },
  {
    id: 'fracciones-areas',
    title: 'Fracciones Visuales, Equivalencias y Modelo de Área',
    shortTitle: 'Fracciones y áreas',
    recommendedAges: '8–12 años',
    recommendedTracks: ['exploradores', 'constructores'],
    branch: 'Números · M04',
    coveredTools: ['Fracciones visuales', 'Fracciones equivalentes', 'Multiplicación mediante áreas'],
    summary:
      'Manipula barras de fracciones para comprobar equivalencias, conversiones a decimal y porcentaje, y descompón multiplicaciones en rectángulos visuales.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si multiplicas por 2 tanto el numerador como el denominador de 3/4 (obteniendo 6/8), ¿qué ocurre con el tamaño total de la barra pintada?',
      hypothesisOptions: [
        'La barra se hace el doble de larga',
        'La longitud pintada es idéntica, solo se corta en trozos más finos',
        'La barra se reduce a la mitad',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'Fija la barra A en 3/4 y ajusta la barra B a 6/8 para comprobar si ambas terminan en la misma línea vertical.',
      conclusion:
        'Multiplicar numerador y denominador por el mismo número no cambia el valor de la fracción: genera fracciones equivalentes.',
    },
    missions: [
      {
        id: 'm-frac-equiv',
        prompt: 'Encuentra una fracción con denominador 8 que mida exactamente lo mismo que 3/4.',
        goalHint: 'Fija la barra A en 3/4 y ajusta la barra B con denominador 8 hasta alinear ambas marcas.',
      },
      {
        id: 'm-area-split',
        prompt: 'En el modo Área, descompón 14 × 6 en (10 × 6) + (4 × 6) y verifica la suma total.',
        goalHint: 'Cambia a la pestaña Modelo de Área y desliza los factores hasta 14 y 6.',
      },
    ],
  },
  {
    id: 'reloj-angulos',
    title: 'Taller de Relojes, Ángulos y Giros',
    shortTitle: 'Reloj y ángulos',
    recommendedAges: '8–13 años',
    recommendedTracks: ['exploradores', 'constructores'],
    branch: 'Tiempo y geometría · M06–M08',
    coveredTools: ['Medición de ángulos', 'Reloj analógico', 'Giros y rumbos'],
    summary:
      'Mueve las agujas del reloj para superar misiones de viaje en el tiempo y gira el transportador interactivo para dominar ángulos y rumbos.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si dos ángulos juntos forman una línea recta perfecta (180°) y uno de ellos mide 65°, ¿cuánto medirá el otro?',
      hypothesisOptions: ['25° (lo que falta para 90°)', '115° (lo que falta para 180°)', '295° (lo que falta para 360°)'],
      correctHypothesisIndex: 1,
      experimentStep:
        'Abre el Transportador y coloca el brazo en 65° para observar cuánto queda hasta la marca llana de 180°.',
      conclusion:
        'Dos ángulos suplementarios siempre suman 180°, formando un ángulo llano.',
    },
    missions: [
      {
        id: 'm-clock-mission',
        prompt: 'Completa 2 misiones seguidas del Reloj Viajero ajustando exactamente la hora de llegada.',
        goalHint: 'Usa los botones rápidos (+15 min, +30 min, +1 h) para saltar hasta la hora exacta y pulsa Comprobar.',
      },
      {
        id: 'm-angle-radar',
        prompt: 'En el Transportador y Robot, supera una misión apuntando el radar exactamente al ángulo objetivo.',
        goalHint: 'Fíjate si el ángulo pedido es agudo (<90°), recto (90°) u obtuso (>90°) mientras deslizas el control.',
      },
    ],
  },
  {
    id: 'tangram-simetrias',
    title: 'Tangram, Simetrías y Transformaciones',
    shortTitle: 'Tangram y simetría',
    recommendedAges: '8–14 años',
    recommendedTracks: ['exploradores', 'constructores'],
    branch: 'Geometría plana · M06 y M17',
    coveredTools: ['Tangram interactivo', 'Simetrías axiales', 'Traslaciones y rotaciones', 'Constructor de polígonos'],
    summary:
      'Aplica traslaciones, rotaciones y simetrías a polígonos en el plano comprobando que conservan área y forma (congruencia), y arma figuras con piezas de Tangram.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si trasladas un triángulo 4 casillas a la derecha y luego lo reflejas respecto al eje vertical, ¿cambia su área o la longitud de sus lados?',
      hypothesisOptions: [
        'Sí, al reflejarlo se hace más estrecho',
        'No, las traslaciones, rotaciones y simetrías conservan exactamente forma y tamaño',
        'Solo cambia el perímetro, no el área',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'En el modo Simetrías y Transformaciones, activa la simetría vertical y rota la figura 90° comparando los lados y el área original vs transformada.',
      conclusion:
        'Traslaciones, rotaciones y simetrías son isometrías: producen figuras congruentes con idéntico perímetro y área.',
    },
    missions: [
      {
        id: 'm-sym-mirror',
        prompt: 'Refleja la figura respecto al eje vertical y comprueba cómo cambia el signo de cada coordenada x → −x.',
        goalHint: 'Pulsa «Simetría vertical (Eje Y)» y observa la tabla de vértices reflejados.',
      },
      {
        id: 'm-tangram-area',
        prompt: 'En la pestaña Tangram y Polígonos, arma un rompecabezas verificando que las 7 piezas siempre suman la misma área total (16 u²).',
        goalHint: 'Cambia entre las siluetas (Cuadrado, Casa, Cohete, Pez) y observa la conservación del área.',
      },
    ],
  },
  {
    id: 'mapa-coordenadas',
    title: 'Coordenadas Cartesianas y Estadística Interactiva',
    shortTitle: 'Coordenadas y datos',
    recommendedAges: '8–14 años',
    recommendedTracks: ['exploradores', 'constructores'],
    branch: 'Coordenadas y estadística · M07 y M11',
    coveredTools: ['Coordenadas cartesianas', 'Estadística interactiva', 'Media, mediana, moda y rango'],
    summary:
      'Encuentra cofres ocultos haciendo clic en coordenadas (x, y) con radar caliente/frío y nivela torres de datos para ver cómo cambian la media, la mediana y la moda.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si en un conjunto de 5 notas [6, 7, 7, 8, 9] subes solo la nota más alta de 9 a 20, ¿qué medida cambia mucho y cuál permanece intacta?',
      hypothesisOptions: [
        'Cambian igual la media y la mediana',
        'La media sube bastante, pero la mediana (el dato central 7) no cambia nada',
        'La mediana sube y la media no cambia',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'Abre «Taller de Estadística en Vivo», sube al máximo una sola torre y observa la línea discontinua de Media frente a la Mediana central.',
      conclusion:
        'La media es sensible a valores extremos (atípicos), mientras que la mediana es resistente porque solo depende de la posición central ordenada.',
    },
    missions: [
      {
        id: 'm-treasure-dig',
        prompt: 'En la Caza del Tesoro, encuentra 2 cofres usando las pistas de coordenadas (x, y) y el radar de distancia.',
        goalHint: 'Recuerda siempre: primero caminas por el pasillo horizontal (x) y después subes en el ascensor vertical (y).',
      },
      {
        id: 'm-stats-balance',
        prompt: 'En el Taller de Estadística, ajusta las 5 torres de datos para lograr exactamente una media de 8.',
        goalHint: 'Para que 5 torres tengan media 8, la suma total de sus alturas debe ser 5 × 8 = 40.',
      },
    ],
  },
  {
    id: 'escalera-unidades',
    title: 'Escalera de Unidades, Magnitudes y Escalas',
    shortTitle: 'Escalera de unidades',
    recommendedAges: '8–14 años',
    recommendedTracks: ['exploradores', 'constructores'],
    branch: 'Medida · M08',
    coveredTools: ['Sistema métrico decimal', 'Conversión de unidades', 'Superficie (×100) y tiempo'],
    summary:
      'Visualiza cada peldaño del sistema métrico decimal (longitud, masa, capacidad, superficie ×100 y tiempo) para convertir unidades sin dudar.',
    guidedInquiry: {
      hypothesisQuestion:
        'En unidades de longitud bajar 1 peldaño (de m a dm) multiplica por 10. ¿Por cuánto multiplica bajar 1 peldaño en SUPERFICIE (de m² a dm²)?',
      hypothesisOptions: ['También por 10', 'Por 100 (10 × 10 cuadraditos)', 'Por 1 000'],
      correctHypothesisIndex: 1,
      experimentStep:
        'Selecciona la magnitud «Superficie (m²)», fija 1 m² y baja un peldaño hasta dm² para comprobar el salto.',
      conclusion:
        'Al tener dos dimensiones (largo y ancho), un cuadrado de 10 dm × 10 dm contiene 100 dm²: cada peldaño de área vale ×100 o ÷100.',
    },
    missions: [
      {
        id: 'm-unit-km',
        prompt: 'En Longitud, convierte 2,5 km a metros bajando 3 peldaños y comprueba el factor ×1000.',
        goalHint: 'Selecciona km como origen, m como destino y escribe 2.5 en el valor inicial.',
      },
      {
        id: 'm-unit-area',
        prompt: 'Cambia a Superficie (m²) y comprueba cuántos cm² caben exactamente en 1 m².',
        goalHint: 'En áreas cada peldaño multiplica por 100: bajar 2 peldaños (m² → dm² → cm²) multiplica por 10 000.',
      },
    ],
  },
  {
    id: 'maquina-operaciones',
    title: 'Fábrica de Operaciones, Patrones y Algoritmos',
    shortTitle: 'Fábrica y patrones',
    recommendedAges: '9–13 años',
    recommendedTracks: ['exploradores', 'constructores'],
    branch: 'Cálculo, álgebra y código · M02, M09 y M16',
    coveredTools: ['Jerarquía PEMDAS paso a paso', 'Máquina de funciones y patrones', 'Algoritmos entrada → salida'],
    summary:
      'Desactiva trampas de jerarquía haciendo clic en la operación con pase VIP y descubre la regla algebraica secreta oculta dentro de la máquina numérica.',
    guidedInquiry: {
      hypothesisQuestion:
        'En la expresión 4 + 3 × 5, ¿por qué da 19 en vez de 35?',
      hypothesisOptions: [
        'Porque la multiplicación (3 × 5) equivale a repetir 5 tres veces y tiene prioridad sobre la suma',
        'Porque siempre se opera de derecha a izquierda',
        'Porque el 4 no se suma nunca',
      ],
      correctHypothesisIndex: 0,
      experimentStep:
        'Prueba en «Detective PEMDAS» tocar primero el producto antes que la suma y observa cómo la expresión se contrae sin errores.',
      conclusion:
        'La jerarquía de operaciones (paréntesis → potencias → productos/divisiones → sumas/restas) garantiza que todo el mundo obtenga el mismo resultado.',
    },
    missions: [
      {
        id: 'm-pemdas-click',
        prompt: 'En Detective PEMDAS, resuelve 2 expresiones combinadas tocando siempre la operación prioritaria en orden.',
        goalHint: 'Recuerda el orden VIP: paréntesis primero, luego potencias, después × / ÷ y por último + / −.',
      },
      {
        id: 'm-mystery-machine',
        prompt: 'En la Máquina Misteriosa, prueba 3 números de entrada y adivina la regla matemática secreta.',
        goalHint: 'Introduce 1, 2 y 3 en la tolva y observa cuánto crece la salida cada vez que la entrada sube 1.',
      },
    ],
  },
  {
    id: 'recta-proporciones',
    title: 'Recta Numérica, Decimales, Proporcionalidad y Porcentajes',
    shortTitle: 'Recta y proporciones',
    recommendedAges: '10–14 años',
    recommendedTracks: ['exploradores', 'constructores'],
    branch: 'Enteros, proporcionalidad y % · M01, M04 y M05',
    coveredTools: ['Recta numérica', 'Proporcionalidad directa', 'Decimales y porcentajes'],
    summary:
      'Visualiza saltos positivos y negativos sobre la recta numérica y mezcla cantidades proporcionales observando fracciones, decimales y porcentajes en tiempo real.',
    guidedInquiry: {
      hypothesisQuestion:
        'En el mezclador proporcional, si tienes 2 partes azules y 6 neutras (25% azul) y DUPLICAS ambas cantidades a 4 y 12, ¿qué pasa con el porcentaje azul?',
      hypothesisOptions: [
        'Se duplica al 50%',
        'Permanece exactamente en el 25%',
        'Baja al 12,5%',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'Cambia a «Mezclador Proporcional», prueba (2, 6) y luego sube a (4, 12) observando la razón y el porcentaje.',
      conclusion:
        'Multiplicar ambas magnitudes de una razón por el mismo factor k conserva intacta la proporción y el porcentaje.',
    },
    missions: [
      {
        id: 'm-recta-zero',
        prompt: 'Empieza en −4 y elige un salto que te haga aterrizar exactamente en +3.',
        goalHint: 'Ajusta el punto inicial en −4 y mueve el desplazamiento hasta +7.',
      },
      {
        id: 'm-ratio-25',
        prompt: 'En Mezclador Proporcional, logra una concentración exacta del 25% de pigmento azul.',
        goalHint: 'Usa 1 parte azul por cada 3 partes neutras (1 de 4 en total).',
      },
    ],
  },
  {
    id: 'balanza-algebra',
    title: 'Balanza Algebraica',
    shortTitle: 'Balanza algebraica',
    recommendedAges: '10–14 años',
    recommendedTracks: ['exploradores', 'constructores', 'estrategas'],
    branch: 'Pensamiento algebraico · M09',
    coveredTools: ['Balanza algebraica', 'Equivalencias e igualdades', 'Despeje paso a paso'],
    summary:
      'Despeja la incógnita x aplicando la misma operación en ambos platos para conservar el equilibrio matemático sin memorizar trucos mecánicos.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si una balanza equilibrada muestra 2x + 4 = 14 y quitas 4 pesas del plato izquierdo, ¿qué debes hacer en el plato derecho para no romper la igualdad?',
      hypothesisOptions: [
        'Sumar 4 pesas al plato derecho',
        'Quitar también 4 pesas del plato derecho (quedando 2x = 10)',
        'No hacer nada en el plato derecho',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'Usa los controles de la Balanza Algebraica para restar unidades en ambos platos a la vez y después dividir ambos platos entre el número de cajas x.',
      conclusion:
        'Una ecuación es una igualdad en equilibrio: toda operación que apliques en un miembro debes aplicarla exactamente igual en el otro.',
    },
    missions: [
      {
        id: 'm-scale-solve',
        prompt: 'Aísla una sola caja x en el plato izquierdo para descubrir su valor oculto.',
        goalHint: 'Primero elimina las pesas sueltas restando en ambos lados; luego divide entre el número de cajas x.',
      },
    ],
  },
  {
    id: 'potencias-polinomios',
    title: 'Potencias, Factorización Prima e Identidades Notables',
    shortTitle: 'Potencias y factores',
    recommendedAges: '10–16 años',
    recommendedTracks: ['exploradores', 'constructores', 'estrategas'],
    branch: 'Aritmética y álgebra · M02 y M09',
    coveredTools: ['Descomposición factorial', 'Potencias visuales', 'Demostración geométrica (a+b)²'],
    summary:
      'Demuestra geométricamente por qué (a + b)² = a² + 2ab + b² y descompón cualquier número en sus bloques primos indivisibles.',
    guidedInquiry: {
      hypothesisQuestion:
        'Mucha gente cree que (a + b)² es igual a a² + b². Al dibujar un cuadrado de lado (a + b), ¿qué piezas faltan si solo cuentas a² y b²?',
      hypothesisOptions: [
        'No falta nada, es exacto',
        'Faltan DOS rectángulos de área a·b (en total +2ab)',
        'Falta un cuadrado pequeño de área a·b',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'Fija a = 5 y b = 3 en la identidad visual y comprueba las 4 áreas coloreadas dentro del cuadrado de 8 × 8 = 64.',
      conclusion:
        'Geométricamente (a + b)² se compone de 4 piezas: a² + b² más dos rectángulos iguales ab, por eso siempre vale a² + 2ab + b².',
    },
    missions: [
      {
        id: 'm-ident-sq',
        prompt: 'En Identidad (a+b)², fija a = 5 y b = 3 para comprobar que 8² = 25 + 30 + 9 = 64.',
        goalHint: 'Observa las dos piezas rectangulares a·b de color ámbar que juntas forman 2ab = 30.',
      },
      {
        id: 'm-prime-72',
        prompt: 'En Factorización Prima, selecciona el número 72 y lee su descomposición en potencias de 2 y 3.',
        goalHint: 'Cambia a la pestaña Factorización Prima y desliza el valor hasta 72 (2³ × 3²).',
      },
    ],
  },
  {
    id: 'pitagoras-geoplano',
    title: 'Geoplano, Perímetros, Áreas y Teorema de Pitágoras',
    shortTitle: 'Geoplano y Pitágoras',
    recommendedAges: '9–16 años',
    recommendedTracks: ['exploradores', 'constructores', 'estrategas'],
    branch: 'Geometría plana · M06',
    coveredTools: ['Geoplano', 'Perímetros y áreas', 'Teorema de Pitágoras visual'],
    summary:
      'Ajusta los catetos de un triángulo rectángulo sobre el geoplano y comprueba visualmente cómo a² + b² = c², junto a su área, perímetro y razones trigonométricas.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si los catetos de un triángulo rectángulo miden a = 3 y b = 4, el área de sus cuadrados suma 9 + 16 = 25. ¿Cuánto mide la hipotenusa c?',
      hypothesisOptions: ['25 unidades', '7 unidades (3 + 4)', '5 unidades (porque 5² = 25)'],
      correctHypothesisIndex: 2,
      experimentStep:
        'Desliza a = 3 y b = 4 en el Geoplano y verifica los tres cuadrados coloreados y la medida de c.',
      conclusion:
        'El Teorema de Pitágoras relaciona áreas (a² + b² = c²): para hallar la longitud c debes calcular la raíz cuadrada de la suma.',
    },
    missions: [
      {
        id: 'm-pyth-triple',
        prompt: 'Construye la terna pitagórica clásica donde la hipotenusa c sea un número entero igual a 5.',
        goalHint: 'Coloca los catetos en a = 3 y b = 4 (9 + 16 = 25 = 5²).',
      },
      {
        id: 'm-pyth-45',
        prompt: 'Haz que los dos ángulos agudos midan exactamente 45° cada uno.',
        goalHint: 'Iguala la longitud de ambos catetos (a = b) para que tan(α) = 1.',
      },
    ],
  },
  {
    id: 'cuerpos-3d-volumen',
    title: 'Cuerpos 3D, Desarrollos Planos y Volúmenes',
    shortTitle: 'Cuerpos 3D y volumen',
    recommendedAges: '9–16 años',
    recommendedTracks: ['exploradores', 'constructores', 'estrategas'],
    branch: 'Geometría espacial · M07',
    coveredTools: ['Volúmenes 3D', 'Desarrollo plano plegable', 'Fórmula de Euler (C + V − A = 2)'],
    summary:
      'Pliega y despliega en directo desarrollos planos de cubos, prismas, pirámides y cilindros, verifica la fórmula de Euler y calcula superficies y volúmenes manipulando dimensiones.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si duplicas el largo, el ancho Y el alto de un prisma rectangular (×2 cada arista), ¿cuántas veces aumenta su volumen?',
      hypothesisOptions: [
        'El doble (×2)',
        'Cuatro veces (×4)',
        'Ocho veces (2 × 2 × 2 = ×8)',
      ],
      correctHypothesisIndex: 2,
      experimentStep:
        'Elige el Prisma Rectangular con 2×2×2 (volumen 8 u³) y luego cambia todas sus aristas a 4×4×4 para comprobar el nuevo volumen.',
      conclusion:
        'El volumen depende de 3 dimensiones (largo × ancho × alto): escalar una figura por k multiplica su superficie por k² y su volumen por k³.',
    },
    missions: [
      {
        id: 'm-3d-unfold',
        prompt: 'Desliza el control de Plegado al 0% en el Cubo y cuenta las 6 caras cuadradas de su desarrollo plano.',
        goalHint: 'Mueve el deslizador «Desarrollo plano ↔ Cuerpo 3D» hasta 0% y luego pliégalo hasta 100%.',
      },
      {
        id: 'm-3d-euler',
        prompt: 'Compara Cubo, Prisma Triangular y Pirámide Cuadrangular para verificar que Caras + Vértices − Aristas siempre da 2.',
        goalHint: 'Cambia de cuerpo geométrico y revisa la tarjeta en vivo de la fórmula de Euler.',
      },
    ],
  },
  {
    id: 'graficador-funciones',
    title: 'Graficador de Funciones',
    shortTitle: 'Funciones',
    recommendedAges: '12–16 años',
    recommendedTracks: ['constructores', 'estrategas'],
    branch: 'Funciones y gráficas · M10',
    coveredTools: ['Funciones lineales y cuadráticas', 'Tablas de valores', 'Pendiente e intersecciones'],
    summary:
      'Explora cómo los coeficientes transforman rectas (y = mx + b) y parábolas (y = ax² + bx + c) en tiempo real sobre el plano cartesiano.',
    guidedInquiry: {
      hypothesisQuestion:
        'En una recta y = mx + b, si cambias el parámetro m de positivo (+2) a negativo (−2) manteniendo b = 1, ¿qué le sucede a la recta?',
      hypothesisOptions: [
        'Sube más arriba pero sigue creciendo',
        'Pasa de ser creciente a decreciente girando sobre el punto (0, 1)',
        'Se convierte en una línea horizontal',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'En modo Lineal, fija b = 1 y desliza la pendiente m desde +2 hasta −2 observando qué punto del eje Y permanece fijo.',
      conclusion:
        'La pendiente m controla inclinación y crecimiento (m > 0 sube, m < 0 baja), mientras que b fija el corte con el eje Y en (0, b).',
    },
    missions: [
      {
        id: 'm-func-desc',
        prompt: 'Crea una recta decreciente que cruce el eje Y en +2 y el eje X en +1.',
        goalHint: 'En modo Lineal, configura pendiente m = −2 y ordenada b = 2.',
      },
      {
        id: 'm-func-parab',
        prompt: 'En modo Cuadrática, construye una parábola que corte al eje X en x = −2 y x = 2.',
        goalHint: 'Ajusta a = 1, b = 0 y c = −4 para obtener y = x² − 4.',
      },
    ],
  },
  {
    id: 'simulador-probabilidad',
    title: 'Simulador de Probabilidad y Azar',
    shortTitle: 'Probabilidad',
    recommendedAges: '10–16 años',
    recommendedTracks: ['exploradores', 'constructores', 'estrategas'],
    branch: 'Probabilidad y combinatoria · M12',
    coveredTools: ['Probabilidad mediante simulaciones', 'Frecuencia experimental vs teórica', 'Ley de los Grandes Números'],
    summary:
      'Diseña tu propia ruleta y ejecuta hasta 100 lanzamientos para comprobar cómo la frecuencia experimental converge a la probabilidad teórica.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si una ruleta tiene un 50% de color Cobalto, ¿cuándo es más probable que el porcentaje real esté muy cerca del 50%: tras 5 giros o tras 200 giros?',
      hypothesisOptions: [
        'Tras 5 giros porque hay menos margen de error',
        'Tras 200 giros (Ley de los Grandes Números)',
        'Es exactamente igual con 5 que con 200',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'Ajusta Cobalto al 50%, pulsa primero 5 giros individuales y luego pulsa «Girar ×100» dos veces comparando la barra experimental con la línea teórica.',
      conclusion:
        'A mayor número de repeticiones de un experimento aleatorio, más se estabiliza la frecuencia relativa alrededor de la probabilidad teórica.',
    },
    missions: [
      {
        id: 'm-prob-lln',
        prompt: 'Configura el sector Cobalto al 50% y ejecuta 100 giros para ver cuánto se acerca la frecuencia real al 50%.',
        goalHint: 'Ajusta los sectores para que Cobalto tenga la mitad del total y pulsa "Girar ×100".',
      },
    ],
  },
  {
    id: 'finanzas-optimizacion',
    title: 'Presupuestos, Compras, Escalas y Optimización',
    shortTitle: 'Finanzas y optimización',
    recommendedAges: '10–16 años',
    recommendedTracks: ['exploradores', 'constructores', 'estrategas'],
    branch: 'Finanzas, escalas y modelización · M05, M15 y M18',
    coveredTools: ['Presupuestos y compras', 'Precio por unidad e interés', 'Escalas y mapas', 'Optimización matemática'],
    summary:
      'Gestiona un presupuesto real comparando precios por unidad y descuentos, calcula distancias reales con escalas 1:N y descubre qué rectángulo encierra máxima área con un perímetro fijo.',
    guidedInquiry: {
      hypothesisQuestion:
        'Tienes exactamente 24 metros de valla para cercar un huerto rectangular. ¿Qué forma encierra la MAYOR superficie posible?',
      hypothesisOptions: [
        'Un rectángulo muy largo y estrecho (11 m × 1 m)',
        'Un cuadrado perfecto (6 m × 6 m = 36 m²)',
        'Todos los rectángulos de perímetro 24 m tienen la misma área',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'Abre la pestaña «Optimización de Área», desliza el ancho desde 1 m hasta 11 m con perímetro fijo de 24 m y observa la gráfica del área.',
      conclusion:
        'Entre todos los rectángulos con igual perímetro, el cuadrado siempre maximiza el área: ¡optimizar consiste en encontrar el mejor valor posible bajo una restricción!',
    },
    missions: [
      {
        id: 'm-fin-budget',
        prompt: 'En Presupuestos y Compras, arma una cesta con un límite de 30 € dejando al menos un 20% de ahorro.',
        goalHint: 'Ajusta cantidades, aplica un cupón de descuento y comprueba que el saldo ahorrado supere 6 €.',
      },
      {
        id: 'm-opt-max',
        prompt: 'En Optimización, halla las dimensiones exactas que maximizan el área con 32 m de valla.',
        goalHint: 'Prueba un cuadrado: 32 ÷ 4 = 8 m de lado → área máxima de 64 m².',
      },
    ],
  },
];

export function getTopicById(id: TopicId): TopicDefinition {
  const found = TOPICS.find((t) => t.id === id);
  if (!found) {
    return TOPICS[0];
  }
  return found;
}

export function getTrackById(id: AgeTrackId): AgeTrack {
  const found = AGE_TRACKS.find((t) => t.id === id);
  if (!found) {
    return AGE_TRACKS[0];
  }
  return found;
}

export function getTopicsForTrack(trackId: AgeTrackId): TopicDefinition[] {
  return TOPICS.filter((t) => t.trackId === trackId).sort((a, b) => a.order - b.order);
}
