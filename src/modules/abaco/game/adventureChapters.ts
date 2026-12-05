/**
 * Adventure chapter ids and metadata, without the game logic, so progress code
 * and the campus home can use them without loading every adventure.
 */
export type AdventureWorldId = 'exploradores' | 'constructores' | 'estrategas';

export type ExplorerChapterId =
  | 'puente-tablas'
  | 'laberinto-tesoro'
  | 'fabrica-pociones'
  | 'faro-isla'
  | 'mercado-inventos'
  | 'taller-simetrias';

export type ConstructorChapterId =
  | 'ascensor-enteros'
  | 'balanza-ecuaciones'
  | 'circuito-pemdas'
  | 'observatorio-proporciones'
  | 'boveda-primos'
  | 'radar-coordenadas';

export type StrategistChapterId =
  | 'canon-parabolico'
  | 'laser-pitagoras'
  | 'reactor-sistemas'
  | 'orbita-probabilidad'
  | 'esclusa-logica'
  | 'forja-identidades';

export type AdventureChapterId =
  | ExplorerChapterId
  | ConstructorChapterId
  | StrategistChapterId;

export interface AdventureChapterMeta {
  id: AdventureChapterId;
  worldId: AdventureWorldId;
  order: number;
  title: string;
  shortTitle: string;
  gameType: string;
  ageLabel: string;
  skills: string;
  storyIntro: string;
  controlsHint: string;
  rewardTitle: string;
  xpReward: number;
  accentHex: string;
  /** Percentage coordinates matching the landmark on Ku's sculpted mountain map */
  pinX: number;
  pinY: number;
}

export const ADVENTURE_CHAPTERS: AdventureChapterMeta[] = [
  // ---- WORLD 1: Exploradores (8-10 años) — 6 videojuegos ----
  {
    id: 'puente-tablas',
    worldId: 'exploradores',
    order: 1,
    title: 'El Puente de las Tablas',
    shortTitle: 'Puente',
    gameType: 'Videojuego de saltos 2D',
    ageLabel: '8–10 años',
    skills: 'Tablas del 2 al 10, factores ocultos y cálculo mental',
    storyIntro:
      'Cruza el puente de piedra caliza junto a Ku eligiendo el producto exacto en 6 pilares suspendidos sobre el valle.',
    controlsHint: 'Haz clic en la piedra correcta o pulsa 1, 2 o 3 en el teclado.',
    rewardTitle: 'Saltador de Tablas',
    xpReward: 70,
    accentHex: '#58527A',
    pinX: 27,
    pinY: 64,
  },
  {
    id: 'taller-simetrias',
    worldId: 'exploradores',
    order: 2,
    title: 'El Taller de Simetrías',
    shortTitle: 'Cristales',
    gameType: 'Puzle de mosaicos espejo 2D',
    ageLabel: '8–10 años',
    skills: 'Simetría axial vertical y horizontal, reflexión y visión espacial',
    storyIntro:
      'Completa 5 mosaicos de cuarzo en la terraza de cristales reflejando cada pieza al otro lado del eje de simetría.',
    controlsHint: 'Haz clic en las casillas del lado espejo para pintar o borrar cada cristal de color.',
    rewardTitle: 'Artista del Espejo',
    xpReward: 105,
    accentHex: '#58527A',
    pinX: 33,
    pinY: 31,
  },
  {
    id: 'laberinto-tesoro',
    worldId: 'exploradores',
    order: 3,
    title: 'El Laberinto del Tesoro',
    shortTitle: 'Santuario',
    gameType: 'Exploración en mapa 2D',
    ageLabel: '8–10 años',
    skills: 'Coordenadas (x, y), puntos cardinales (N/S/E/O) y orientación',
    storyIntro:
      'En el santuario tallado del valle se esconden 5 cristales. Guía a Ku paso a paso usando coordenadas y brújula.',
    controlsHint: 'Usa las flechas, WASD, la cruceta o haz clic en las casillas vecinas.',
    rewardTitle: 'Cartógrafo del Templo',
    xpReward: 80,
    accentHex: '#58527A',
    pinX: 60,
    pinY: 34,
  },
  {
    id: 'mercado-inventos',
    worldId: 'exploradores',
    order: 4,
    title: 'El Mercado de los Inventos',
    shortTitle: 'Comercio',
    gameType: 'Tienda táctil de monedas 2D',
    ageLabel: '8–10 años',
    skills: 'Euros, céntimos, decimales y cálculo mental del cambio exacto',
    storyIntro:
      'Atiende el comercio de madera, piedra y cobre junto a Ku colocando monedas y billetes para devolver el cambio exacto.',
    controlsHint: 'Toca monedas y billetes (5 €, 2 €, 1 €, 50 c, 20 c, 10 c) y pulsa «Entregar cambio».',
    rewardTitle: 'Tendero Brillante',
    xpReward: 95,
    accentHex: '#58527A',
    pinX: 46,
    pinY: 53,
  },
  {
    id: 'fabrica-pociones',
    worldId: 'exploradores',
    order: 5,
    title: 'La Fábrica de Pociones',
    shortTitle: 'Molino',
    gameType: 'Simulador de mezclas 2D',
    ageLabel: '8–10 años',
    skills: 'Fracciones equivalentes, suma de fracciones y mililitros/litros',
    storyIntro:
      'Abre las válvulas de fracciones y medidas en el molino mineral para clavar la cantidad exacta de cada mezcla.',
    controlsHint: 'Pulsa las válvulas para verter líquido y dale a «Servir poción» cuando encaje.',
    rewardTitle: 'Alquimista Exacto',
    xpReward: 85,
    accentHex: '#58527A',
    pinX: 73,
    pinY: 69,
  },
  {
    id: 'faro-isla',
    worldId: 'exploradores',
    order: 6,
    title: 'El Guardián del Faro',
    shortTitle: 'Mirador',
    gameType: 'Defensa cooperativa 2D',
    ageLabel: '8–10 años',
    skills: 'Reto final mixto: tablas, mental, fracciones, reloj y medidas',
    storyIntro:
      'Desde el mirador de piedras del valle, resuelve 6 retos variados para proyectar haces de luz y despejar la cumbre.',
    controlsHint: 'Elige la respuesta correcta (o pulsa 1–4) para activar el rayo de luz. Sin prisas.',
    rewardTitle: 'Héroe de la Cumbre',
    xpReward: 110,
    accentHex: '#58527A',
    pinX: 86,
    pinY: 32,
  },

  // ---- WORLD 2: Constructores (11-13 años) — 6 videojuegos ----
  {
    id: 'ascensor-enteros',
    worldId: 'constructores',
    order: 1,
    title: 'El Ascensor de los Enteros',
    shortTitle: 'Ascensor',
    gameType: 'Simulador vertical 2D',
    ageLabel: '11–13 años',
    skills: 'Números enteros positivos y negativos, paso por cero y restas con signos',
    storyIntro:
      'Pilota junto a Ku el elevador de latón entre el mirador (+8) y las galerías subterráneas (-8) resolviendo saltos con signos.',
    controlsHint: 'Usa ↑ / ↓ o los mandos de cabina para llegar a la planta exacta y pulsa Confirmar (Enter).',
    rewardTitle: 'Piloto de Signos',
    xpReward: 95,
    accentHex: '#58527A',
    pinX: 21,
    pinY: 55,
  },
  {
    id: 'balanza-ecuaciones',
    worldId: 'constructores',
    order: 2,
    title: 'La Balanza de Ecuaciones',
    shortTitle: 'Balanza',
    gameType: 'Puzle físico 2D de álgebra',
    ageLabel: '11–13 años',
    skills: 'Ecuaciones de primer grado (ax + b = c) y principio de equivalencia',
    storyIntro:
      'Aplica la misma operación en ambos platillos de la balanza de cuarzo para despejar x manteniendo el equilibrio.',
    controlsHint: 'Elige operaciones equilibradas (sumar, restar o dividir ambos lados) hasta despejar x.',
    rewardTitle: 'Maestro del Equilibrio',
    xpReward: 105,
    accentHex: '#58527A',
    pinX: 35,
    pinY: 43,
  },
  {
    id: 'boveda-primos',
    worldId: 'constructores',
    order: 3,
    title: 'La Bóveda de los Primos',
    shortTitle: 'Bóveda',
    gameType: 'Cerradura de engranajes 2D',
    ageLabel: '11–13 años',
    skills: 'Criterios de divisibilidad, números primos y descomposición factorial en potencias',
    storyIntro:
      'Abre 6 cámaras de la ciudadela de Ku encajando engranajes de factores primos (÷2, ÷3, ÷5, ÷7, ÷11) hasta llegar a 1.',
    controlsHint: 'Pulsa los engranajes primos exactos para descomponer el número hasta llegar a 1.',
    rewardTitle: 'Cerrajero de Primos',
    xpReward: 120,
    accentHex: '#58527A',
    pinX: 53,
    pinY: 59,
  },
  {
    id: 'circuito-pemdas',
    worldId: 'constructores',
    order: 4,
    title: 'El Circuito PEMDAS',
    shortTitle: 'Circuito',
    gameType: 'Ingeniería lógica 2D',
    ageLabel: '11–13 años',
    skills: 'Jerarquía de operaciones, paréntesis, potencias y operaciones combinadas',
    storyIntro:
      'Enciende los 6 nodos del patio de mecanismos resolviendo operaciones combinadas en el orden exacto.',
    controlsHint: 'Haz clic en la salida correcta o pulsa 1–4 en el teclado para activar cada nodo.',
    rewardTitle: 'Ingeniero PEMDAS',
    xpReward: 115,
    accentHex: '#58527A',
    pinX: 55,
    pinY: 79,
  },
  {
    id: 'radar-coordenadas',
    worldId: 'constructores',
    order: 5,
    title: 'El Radar de Coordenadas',
    shortTitle: 'Radar',
    gameType: 'Sonar cartesiano 2D',
    ageLabel: '11–13 años',
    skills: '4 cuadrantes negativos/positivos, reflejos en ejes, punto medio y rectas y = mx + b',
    storyIntro:
      'Localiza balizas en los 4 cuadrantes desde el conducto de cuarzo, traza simetrías y detecta puntos de rectas.',
    controlsHint: 'Haz clic en la intersección (x, y) del radar o usa las flechas y pulsa Enter.',
    rewardTitle: 'Navegante Cartesiano',
    xpReward: 135,
    accentHex: '#58527A',
    pinX: 76,
    pinY: 63,
  },
  {
    id: 'observatorio-proporciones',
    worldId: 'constructores',
    order: 6,
    title: 'El Observatorio de Proporciones',
    shortTitle: 'Observatorio',
    gameType: 'Reto óptico de precisión 2D',
    ageLabel: '11–13 años',
    skills: 'Porcentajes, descuentos, escalas de planos y proporcionalidad directa',
    storyIntro:
      'Calibra los 6 prismas del observatorio alpino de Ku calculando porcentajes, escalas y razones exactas.',
    controlsHint: 'Analiza el medidor proporcional y elige la calibración exacta (clic o teclas 1–4).',
    rewardTitle: 'Arquitecto de la Ciudadela',
    xpReward: 130,
    accentHex: '#58527A',
    pinX: 78,
    pinY: 37,
  },

  // ---- WORLD 3: Estrategas (14-16 años) — 6 videojuegos de precisión y física 2D ----
  {
    id: 'canon-parabolico',
    worldId: 'estrategas',
    order: 1,
    title: 'El Cañón Parabólico',
    shortTitle: 'Parábolas',
    gameType: 'Trayectoria física 2D',
    ageLabel: '14–16 años',
    skills: 'Funciones cuadráticas y = −a(x − h)² + k, vértice, simetría y abertura',
    storyIntro:
      'Calibra el arco parabólico sobre el puente geométrico ajustando vértice y curvatura para recoger anillos y acertar al núcleo.',
    controlsHint: 'Arrastra el vértice dorado en la pantalla o ajusta h, k y a, y pulsa «Lanzar sonda».',
    rewardTitle: 'Artillero Cuadrático',
    xpReward: 140,
    accentHex: '#58527A',
    pinX: 27,
    pinY: 67,
  },
  {
    id: 'laser-pitagoras',
    worldId: 'estrategas',
    order: 2,
    title: 'El Láser de Pitágoras',
    shortTitle: 'Prismas',
    gameType: 'Óptica geométrica 2D',
    ageLabel: '14–16 años',
    skills: 'Teorema de Pitágoras (hipotenusa y catetos) y razones trigonométricas (sen, cos, tan)',
    storyIntro:
      'Calcula distancias exactas entre prismas de cuarzo usando Pitágoras y trigonometría para proyectar el haz óptico.',
    controlsHint: 'Calibra la medida exacta (botones o teclas 1–4) y dispara el haz óptico en cadena.',
    rewardTitle: 'Óptico de Pitágoras',
    xpReward: 145,
    accentHex: '#58527A',
    pinX: 36,
    pinY: 33,
  },
  {
    id: 'esclusa-logica',
    worldId: 'estrategas',
    order: 3,
    title: 'La Esclusa Booleana',
    shortTitle: 'Laberinto',
    gameType: 'Circuito de puertas lógicas 2D',
    ageLabel: '14–16 años',
    skills: 'Lógica booleana (AND, OR, NOT, XOR), tablas de verdad y depuración algorítmica',
    storyIntro:
      'Combina interruptores de 0 y 1 en el laberinto concéntrico de Ku para abrir 6 compuertas con lógica AND, OR, NOT y XOR.',
    controlsHint: 'Pulsa los interruptores A, B y C en el circuito o usa las teclas A/B/C y pulsa «Probar esclusa».',
    rewardTitle: 'Arquitecto Booleano',
    xpReward: 160,
    accentHex: '#58527A',
    pinX: 49,
    pinY: 56,
  },
  {
    id: 'forja-identidades',
    worldId: 'estrategas',
    order: 4,
    title: 'La Forja de Polinomios',
    shortTitle: 'Forja',
    gameType: 'Puzle geométrico de áreas 2D',
    ageLabel: '14–16 años',
    skills: 'Identidades notables (x±a)², suma por diferencia, distributiva y factorización visual',
    storyIntro:
      'Construye y factoriza polinomios viendo sus 4 salas geométricas encenderse en vivo en la forja de cuarzo.',
    controlsHint: 'Ajusta los coeficientes o dimensiones en la consola y pulsa «Forjar polinomio».',
    rewardTitle: 'Maestro de Identidades',
    xpReward: 165,
    accentHex: '#58527A',
    pinX: 77,
    pinY: 62,
  },
  {
    id: 'reactor-sistemas',
    worldId: 'estrategas',
    order: 5,
    title: 'El Reactor de Sistemas',
    shortTitle: 'Mecanismos',
    gameType: 'Intersección de rectas 2×2',
    ageLabel: '14–16 años',
    skills: 'Sistemas de ecuaciones lineales 2×2, pendiente m, ordenada b e intersección',
    storyIntro:
      'Alinea los haces lineales en el patio de mecanismos ajustando pendiente y corte hasta fijar la intersección exacta.',
    controlsHint: 'Ajusta m y b del Haz Ámbar, apunta al cruce (x, y) y pulsa «Estabilizar núcleo».',
    rewardTitle: 'Ingeniero de Sistemas',
    xpReward: 150,
    accentHex: '#58527A',
    pinX: 60,
    pinY: 39,
  },
  {
    id: 'orbita-probabilidad',
    worldId: 'estrategas',
    order: 6,
    title: 'Órbita de Probabilidad',
    shortTitle: 'Observatorio',
    gameType: 'Simulador estocástico 2D',
    ageLabel: '14–16 años',
    skills: 'Probabilidad simple, sucesos complementarios, independientes, sin reemplazo y permutaciones',
    storyIntro:
      'Calcula probabilidades exactas en los observatorios gemelos de latón de Ku y ejecuta simulaciones reales en vivo.',
    controlsHint: 'Elige la fracción de probabilidad exacta (o teclas 1–4) y activa la simulación.',
    rewardTitle: 'Estratega del Azar',
    xpReward: 155,
    accentHex: '#58527A',
    pinX: 70,
    pinY: 24,
  },
];

export function getAdventureChapterById(id: AdventureChapterId): AdventureChapterMeta {
  return ADVENTURE_CHAPTERS.find((c) => c.id === id) ?? ADVENTURE_CHAPTERS[0];
}

export function getAdventureChaptersByWorld(worldId: AdventureWorldId): AdventureChapterMeta[] {
  return ADVENTURE_CHAPTERS.filter((c) => c.worldId === worldId);
}
