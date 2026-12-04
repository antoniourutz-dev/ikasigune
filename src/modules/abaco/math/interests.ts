import type { MathProblem } from './problemGenerator';

export type InterestId =
  | 'variado'
  | 'futbol'
  | 'animales'
  | 'naturaleza'
  | 'astronomia'
  | 'videojuegos'
  | 'musica'
  | 'cocina'
  | 'arquitectura'
  | 'automoviles'
  | 'tecnologia'
  | 'ciencia'
  | 'viajes'
  | 'dibujo'
  | 'construccion'
  | 'comercio';

export interface InterestTheme {
  id: InterestId;
  name: string;
  shortName: string;
  category: string;
  protagonist: string;
  itemPlural: string;
  groupContainer: string;
  venue: string;
  currencyItem: string;
  measureExample: string;
  contextBanner: string;
}

export const INTEREST_THEMES: InterestTheme[] = [
  {
    id: 'variado',
    name: 'Variado (todos los contextos)',
    shortName: 'Variado',
    category: 'General',
    protagonist: 'un grupo de estudiantes',
    itemPlural: 'fichas',
    groupContainer: 'cajas',
    venue: 'el aula taller',
    currencyItem: 'cuadernos',
    measureExample: 'un recorrido escolar',
    contextBanner: 'Ejemplos combinados de la vida cotidiana y la ciencia',
  },
  {
    id: 'futbol',
    name: 'Fútbol y deportes',
    shortName: 'Fútbol y deportes',
    category: 'Deporte',
    protagonist: 'un equipo de fútbol juvenil',
    itemPlural: 'balones',
    groupContainer: 'entrenamientos',
    venue: 'el estadio',
    currencyItem: 'camisetas de equipo',
    measureExample: 'la longitud del campo de juego',
    contextBanner: 'Estadísticas de liga, marcadores, distancias en pista y táctica deportiva',
  },
  {
    id: 'animales',
    name: 'Animales y fauna',
    shortName: 'Animales',
    category: 'Vida silvestre',
    protagonist: 'un refugio de fauna',
    itemPlural: 'raciones para cachorros',
    groupContainer: 'hábitats',
    venue: 'la reserva natural',
    currencyItem: 'sacos de alimento',
    measureExample: 'la migración de aves',
    contextBanner: 'Hábitats, velocidades de animales, cuidados veterinarios y conservación',
  },
  {
    id: 'naturaleza',
    name: 'Naturaleza y ecología',
    shortName: 'Naturaleza',
    category: 'Entorno',
    protagonist: 'una brigada forestal',
    itemPlural: 'árboles jóvenes',
    groupContainer: 'parcelas',
    venue: 'el parque natural',
    currencyItem: 'semillas autóctonas',
    measureExample: 'un sendero de montaña',
    contextBanner: 'Reforestación, climas, agua, patrones botánicos y senderismo',
  },
  {
    id: 'astronomia',
    name: 'Astronomía y espacio',
    shortName: 'Astronomía',
    category: 'Espacio',
    protagonist: 'una misión espacial',
    itemPlural: 'paneles solares',
    groupContainer: 'módulos orbitales',
    venue: 'el observatorio astronómico',
    currencyItem: 'sensores de satélite',
    measureExample: 'una órbita planetaria',
    contextBanner: 'Órbitas, telescopios, misiones a Marte y escalas del sistema solar',
  },
  {
    id: 'videojuegos',
    name: 'Videojuegos y diseño',
    shortName: 'Videojuegos',
    category: 'Ocio digital',
    protagonist: 'un equipo de desarrolladores indie',
    itemPlural: 'monedas de nivel',
    groupContainer: 'niveles del juego',
    venue: 'la arena virtual',
    currencyItem: 'mejoras de inventario',
    measureExample: 'el mapa de un mundo abierto',
    contextBanner: 'Puntos de experiencia, probabilidad de botín, mapas por coordenadas y físicas',
  },
  {
    id: 'musica',
    name: 'Música y ritmo',
    shortName: 'Música',
    category: 'Arte',
    protagonist: 'una banda escolar',
    itemPlural: 'compases musicales',
    groupContainer: 'ensayos',
    venue: 'el estudio de grabación',
    currencyItem: 'partituras',
    measureExample: 'la duración de una sinfonía',
    contextBanner: 'Fracciones en compases, tempos, frecuencias y conciertos',
  },
  {
    id: 'cocina',
    name: 'Cocina y repostería',
    shortName: 'Cocina',
    category: 'Gastronomía',
    protagonist: 'un taller de repostería',
    itemPlural: 'magdalenas',
    groupContainer: 'bandejas de horno',
    venue: 'la cocina profesional',
    currencyItem: 'frascos de ingredientes',
    measureExample: 'las proporciones de una receta',
    contextBanner: 'Escalar recetas, fracciones de ingredientes, gramos, tiempos y presupuestos',
  },
  {
    id: 'arquitectura',
    name: 'Arquitectura y diseño',
    shortName: 'Arquitectura',
    category: 'Diseño',
    protagonist: 'un estudio de arquitectura',
    itemPlural: 'ventanales',
    groupContainer: 'plantas del edificio',
    venue: 'la maqueta urbana',
    currencyItem: 'planos a escala',
    measureExample: 'la fachada de un museo',
    contextBanner: 'Escalas de planos, simetrías, ángulos, superficies y volúmenes',
  },
  {
    id: 'automoviles',
    name: 'Automóviles y motor',
    shortName: 'Automóviles',
    category: 'Movilidad',
    protagonist: 'una escudería de coches eléctricos',
    itemPlural: 'vueltas al circuito',
    groupContainer: 'tandas de prueba',
    venue: 'el circuito de pruebas',
    currencyItem: 'neumáticos de recambio',
    measureExample: 'la autonomía de una batería',
    contextBanner: 'Velocidades medias, consumo energético, tiempos por vuelta y telemetría',
  },
  {
    id: 'tecnologia',
    name: 'Tecnología y robótica',
    shortName: 'Tecnología',
    category: 'Ingeniería',
    protagonist: 'un club de robótica',
    itemPlural: 'microchips',
    groupContainer: 'placas electrónicas',
    venue: 'el laboratorio maker',
    currencyItem: 'motores paso a paso',
    measureExample: 'un código de sensores',
    contextBanner: 'Algoritmos, potencias de 2, lógica booleana y programación de robots',
  },
  {
    id: 'ciencia',
    name: 'Ciencia y experimentos',
    shortName: 'Ciencia',
    category: 'Laboratorio',
    protagonist: 'un equipo científico',
    itemPlural: 'muestras de laboratorio',
    groupContainer: 'tubos de ensayo',
    venue: 'el centro de investigación',
    currencyItem: 'lentes ópticas',
    measureExample: 'una disolución experimental',
    contextBanner: 'Mezclas, temperaturas, notación científica, mediciones y análisis de datos',
  },
  {
    id: 'viajes',
    name: 'Viajes y geografía',
    shortName: 'Viajes',
    category: 'Mundo',
    protagonist: 'un grupo de viajeros',
    itemPlural: 'etapas de ruta',
    groupContainer: 'días de expedición',
    venue: 'la estación central',
    currencyItem: 'billetes de tren',
    measureExample: 'un mapa de carreteras',
    contextBanner: 'Escalas cartográficas, husos horarios, presupuestos de viaje y distancias',
  },
  {
    id: 'dibujo',
    name: 'Dibujo y artes visuales',
    shortName: 'Dibujo',
    category: 'Creatividad',
    protagonist: 'un taller de ilustración',
    itemPlural: 'láminas de boceto',
    groupContainer: 'carpetas de color',
    venue: 'el estudio de arte',
    currencyItem: 'cajas de lápices',
    measureExample: 'las proporciones de un mural',
    contextBanner: 'Perspectiva, simetrías, mezclas de pigmentos, polígonos y teselaciones',
  },
  {
    id: 'construccion',
    name: 'Construcción e ingeniería',
    shortName: 'Construcción',
    category: 'Obras',
    protagonist: 'un equipo de ingeniería civil',
    itemPlural: 'bloques estructurales',
    groupContainer: 'pilares',
    venue: 'la obra del puente',
    currencyItem: 'vigas de madera',
    measureExample: 'la superficie de una plaza',
    contextBanner: 'Cálculo de áreas, volúmenes, cargas, presupuestos de obra y escalas',
  },
  {
    id: 'comercio',
    name: 'Comercio y emprendimiento',
    shortName: 'Comercio',
    category: 'Economía',
    protagonist: 'una cooperativa escolar',
    itemPlural: 'paquetes de venta',
    groupContainer: 'estanterías',
    venue: 'la tienda local',
    currencyItem: 'artículos artesanales',
    measureExample: 'el precio por kilogramo',
    contextBanner: 'Precio unitario, descuentos, presupuestos, ahorro, ingresos y beneficios',
  },
];

export function getInterestById(id: InterestId): InterestTheme {
  return INTEREST_THEMES.find((t) => t.id === id) ?? INTEREST_THEMES[0];
}

/**
 * Adapts a generated math problem to the student's chosen real-world interest
 * without altering any numbers, mathematical structure, or expected answers.
 */
export function contextualizeProblem(problem: MathProblem, interestId: InterestId): MathProblem {
  if (interestId === 'variado') {
    return problem;
  }
  const theme = getInterestById(interestId);
  const tag = `[Contexto: ${theme.shortName}] `;

  // Replace generic classroom placeholders smoothly while preserving all numeric math
  let adaptedPrompt = problem.prompt;
  const replacements: [RegExp, string][] = [
    [/\bfichas\b/g, theme.itemPlural],
    [/\bcanicas\b/g, theme.itemPlural],
    [/\bcajas\b/g, theme.groupContainer],
    [/\bun tablero\b/g, theme.venue],
    [/\bun grupo de estudiantes\b/gi, theme.protagonist],
    [/\bun explorador\b/gi, theme.protagonist],
  ];

  let replaced = false;
  for (const [pattern, replacement] of replacements) {
    if (pattern.test(adaptedPrompt)) {
      adaptedPrompt = adaptedPrompt.replace(pattern, replacement);
      replaced = true;
    }
  }

  // If the original prompt didn't contain generic tokens, frame it with the interest's natural scenario lead-in
  if (!replaced && !adaptedPrompt.startsWith(tag)) {
    adaptedPrompt = `En ${theme.venue} (${theme.shortName}): ${adaptedPrompt.charAt(0).toLowerCase()}${adaptedPrompt.slice(1)}`;
  }

  let adaptedUnit = problem.unit;
  if (adaptedUnit === 'fichas') {
    adaptedUnit = theme.itemPlural.split(' ')[0];
  }

  return {
    ...problem,
    prompt: adaptedPrompt,
    unit: adaptedUnit,
    contextTag: theme.shortName,
  };
}
