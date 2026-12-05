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
  /** Percentage coordinates matching the landmark on the world map */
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
      '¡El río turquesa separa a Ku del bosque! Salta por 6 pilares de piedra eligiendo el resultado correcto para cruzar sin mojarte.',
    controlsHint: 'Haz clic en la piedra correcta o pulsa 1, 2 o 3 en el teclado.',
    rewardTitle: 'Saltador de Tablas',
    xpReward: 70,
    accentHex: '#EA580C',
    pinX: 25,
    pinY: 75,
  },
  {
    id: 'laberinto-tesoro',
    worldId: 'exploradores',
    order: 2,
    title: 'El Laberinto del Tesoro',
    shortTitle: 'Laberinto',
    gameType: 'Exploración en mapa 2D',
    ageLabel: '8–10 años',
    skills: 'Coordenadas (x, y), puntos cardinales (N/S/E/O) y orientación',
    storyIntro:
      'En el templo verde se esconden 5 cristales de energía. Guía a Ku paso a paso usando coordenadas y la brújula del radar.',
    controlsHint: 'Usa las flechas, WASD, la cruceta o haz clic en las casillas vecinas.',
    rewardTitle: 'Cartógrafo del Templo',
    xpReward: 80,
    accentHex: '#059669',
    pinX: 38,
    pinY: 41,
  },
  {
    id: 'fabrica-pociones',
    worldId: 'exploradores',
    order: 3,
    title: 'La Fábrica de Pociones',
    shortTitle: 'Pociones',
    gameType: 'Simulador de mezclas 2D',
    ageLabel: '8–10 años',
    skills: 'Fracciones equivalentes, suma de fracciones y mililitros/litros',
    storyIntro:
      '¡El taller costero necesita 5 pociones exactas para cargar el faro! Abre las válvulas de fracciones y medidas hasta clavar la línea brillante.',
    controlsHint: 'Pulsa las válvulas para verter líquido y dale a «Servir poción» cuando encaje.',
    rewardTitle: 'Alquimista Exacto',
    xpReward: 85,
    accentHex: '#7C3AED',
    pinX: 72,
    pinY: 62,
  },
  {
    id: 'faro-isla',
    worldId: 'exploradores',
    order: 4,
    title: 'El Guardián del Faro',
    shortTitle: 'Faro',
    gameType: 'Defensa cooperativa 2D',
    ageLabel: '8–10 años',
    skills: 'Reto final mixto: tablas, mental, fracciones, reloj y medidas',
    storyIntro:
      'Nubes dormilonas flotan hacia el faro al atardecer. Ayuda a Ku a lanzar rayos de luz resolviendo 6 retos para convertirlas en luciérnagas doradas.',
    controlsHint: 'Elige la respuesta correcta (o pulsa 1–4) para activar el rayo de luz. Sin prisas.',
    rewardTitle: 'Héroe de la Isla',
    xpReward: 110,
    accentHex: '#2563EB',
    pinX: 81,
    pinY: 22,
  },
  {
    id: 'mercado-inventos',
    worldId: 'exploradores',
    order: 5,
    title: 'El Mercado de los Inventos',
    shortTitle: 'Mercado',
    gameType: 'Tienda táctil de monedas 2D',
    ageLabel: '8–10 años',
    skills: 'Euros, céntimos, decimales y cálculo mental del cambio exacto',
    storyIntro:
      '¡Atiende el puesto de inventos del puerto junto a Ku! Coloca monedas y billetes en la bandeja para devolver el cambio exacto a 5 clientes.',
    controlsHint: 'Toca monedas y billetes (5 €, 2 €, 1 €, 50 c, 20 c, 10 c) y pulsa «Entregar cambio».',
    rewardTitle: 'Tendero Brillante',
    xpReward: 95,
    accentHex: '#D97706',
    pinX: 50,
    pinY: 79,
  },
  {
    id: 'taller-simetrias',
    worldId: 'exploradores',
    order: 6,
    title: 'El Taller de Simetrías',
    shortTitle: 'Simetrías',
    gameType: 'Puzle de mosaicos espejo 2D',
    ageLabel: '8–10 años',
    skills: 'Simetría axial vertical y horizontal, reflexión y visión espacial',
    storyIntro:
      'Completa 5 vidrieras mágicas de la isla pintando las piezas reflejadas al otro lado del espejo brillante para encender cada mosaico.',
    controlsHint: 'Haz clic en las casillas del lado espejo para pintar o borrar cada cristal de color.',
    rewardTitle: 'Artista del Espejo',
    xpReward: 105,
    accentHex: '#0D9488',
    pinX: 19,
    pinY: 28,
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
      'Pilota junto a Ku el ascensor de latón entre el mirador (+8) y las cavernas de cristal (-8), resolviendo saltos de plantas y signos.',
    controlsHint: 'Usa ↑ / ↓ o los mandos de cabina para llegar a la planta exacta y pulsa Confirmar (Enter).',
    rewardTitle: 'Piloto de Signos',
    xpReward: 95,
    accentHex: '#0F766E',
    pinX: 23,
    pinY: 71,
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
      'Aplica la misma operación en ambos platillos de la gran balanza de bronce para despejar la caja misteriosa x sin perder el equilibrio.',
    controlsHint: 'Elige operaciones equilibradas (sumar, restar o dividir ambos lados) hasta despejar x.',
    rewardTitle: 'Maestro del Equilibrio',
    xpReward: 105,
    accentHex: '#D97706',
    pinX: 29,
    pinY: 24,
  },
  {
    id: 'circuito-pemdas',
    worldId: 'constructores',
    order: 3,
    title: 'El Circuito PEMDAS',
    shortTitle: 'Circuito',
    gameType: 'Ingeniería eléctrica 2D',
    ageLabel: '11–13 años',
    skills: 'Jerarquía de operaciones, paréntesis, potencias y operaciones combinadas',
    storyIntro:
      'Enciende los 6 nodos de la turbina hidroeléctrica resolviendo operaciones combinadas en el orden correcto para enviar corriente al taller.',
    controlsHint: 'Haz clic en la salida correcta o pulsa 1–4 en el teclado para activar cada nodo.',
    rewardTitle: 'Ingeniero PEMDAS',
    xpReward: 115,
    accentHex: '#2563EB',
    pinX: 74,
    pinY: 75,
  },
  {
    id: 'observatorio-proporciones',
    worldId: 'constructores',
    order: 4,
    title: 'El Observatorio de Proporciones',
    shortTitle: 'Observatorio',
    gameType: 'Reto óptico de precisión 2D',
    ageLabel: '11–13 años',
    skills: 'Porcentajes, descuentos, escalas de planos y proporcionalidad directa',
    storyIntro:
      'Calibra los 6 prismas estelares del observatorio de la bahía calculando porcentajes, descuentos, escalas y razones exactas con Ku.',
    controlsHint: 'Analiza el medidor proporcional y elige la calibración exacta (clic o teclas 1–4).',
    rewardTitle: 'Arquitecto de la Ciudadela',
    xpReward: 130,
    accentHex: '#7C3AED',
    pinX: 83,
    pinY: 25,
  },
  {
    id: 'boveda-primos',
    worldId: 'constructores',
    order: 5,
    title: 'La Bóveda de los Primos',
    shortTitle: 'Bóveda',
    gameType: 'Cerradura de engranajes 2D',
    ageLabel: '11–13 años',
    skills: 'Criterios de divisibilidad, números primos y descomposición factorial en potencias',
    storyIntro:
      'Abre 6 cámaras acorazadas del taller encajando palancas de factores primos (÷2, ÷3, ÷5, ÷7, ÷11) hasta reducir el código a 1.',
    controlsHint: 'Pulsa los engranajes primos exactos para descomponer el número hasta llegar a 1.',
    rewardTitle: 'Cerrajero de Primos',
    xpReward: 120,
    accentHex: '#B45309',
    pinX: 50,
    pinY: 56,
  },
  {
    id: 'radar-coordenadas',
    worldId: 'constructores',
    order: 6,
    title: 'El Radar de Coordenadas',
    shortTitle: 'Radar',
    gameType: 'Sonar cartesiano 2D',
    ageLabel: '11–13 años',
    skills: '4 cuadrantes negativos/positivos, reflejos en ejes, punto medio y rectas y = mx + b',
    storyIntro:
      'Maneja el radar del muelle junto a Ku para localizar balizas en los 4 cuadrantes, trazar simetrías y detectar puntos de funciones lineales.',
    controlsHint: 'Haz clic en la intersección (x, y) del radar o usa las flechas y pulsa Enter.',
    rewardTitle: 'Navegante Cartesiano',
    xpReward: 135,
    accentHex: '#059669',
    pinX: 60,
    pinY: 28,
  },

  // ---- WORLD 3: Estrategas (14-16 años) — 4 videojuegos de precisión y física 2D ----
  {
    id: 'canon-parabolico',
    worldId: 'estrategas',
    order: 1,
    title: 'El Cañón Parabólico',
    shortTitle: 'Parábolas',
    gameType: 'Artillería orbital 2D con física',
    ageLabel: '14–16 años',
    skills: 'Funciones cuadráticas y = −a(x − h)² + k, vértice, simetría y abertura',
    storyIntro:
      'Calibra la trayectoria parabólica de la sonda orbital moviendo el vértice y la curvatura para esquivar escudos, recoger anillos y acertar al núcleo.',
    controlsHint: 'Arrastra el vértice dorado en la pantalla o ajusta h, k y a, y pulsa «Lanzar sonda».',
    rewardTitle: 'Artillero Cuadrático',
    xpReward: 140,
    accentHex: '#2563EB',
    pinX: 24,
    pinY: 70,
  },
  {
    id: 'laser-pitagoras',
    worldId: 'estrategas',
    order: 2,
    title: 'El Láser de Pitágoras',
    shortTitle: 'Láser',
    gameType: 'Óptica geométrica 2D',
    ageLabel: '14–16 años',
    skills: 'Teorema de Pitágoras (hipotenusa y catetos) y razones trigonométricas (sen, cos, tan)',
    storyIntro:
      'Calcula distancias exactas y alturas con Pitágoras y trigonometría para disparar el láser de Ku entre satélites espejo sin fallar.',
    controlsHint: 'Calibra la medida exacta (botones o teclas 1–4) y dispara el haz óptico en cadena.',
    rewardTitle: 'Óptico de Pitágoras',
    xpReward: 145,
    accentHex: '#0EA5E9',
    pinX: 35,
    pinY: 28,
  },
  {
    id: 'reactor-sistemas',
    worldId: 'estrategas',
    order: 3,
    title: 'El Reactor de Sistemas',
    shortTitle: 'Reactor',
    gameType: 'Fusión de rectas 2×2 en vivo',
    ageLabel: '14–16 años',
    skills: 'Sistemas de ecuaciones lineales 2×2, pendiente m, ordenada b e intersección',
    storyIntro:
      'Alinea los haces lineales del reactor de fusión ajustando pendiente y corte, y bloquea el punto exacto donde ambas rectas se cruzan.',
    controlsHint: 'Ajusta m y b del Haz Ámbar, apunta al cruce (x, y) y pulsa «Estabilizar núcleo».',
    rewardTitle: 'Ingeniero de Sistemas',
    xpReward: 150,
    accentHex: '#7C3AED',
    pinX: 70,
    pinY: 67,
  },
  {
    id: 'orbita-probabilidad',
    worldId: 'estrategas',
    order: 4,
    title: 'Órbita de Probabilidad',
    shortTitle: 'Cuántica',
    gameType: 'Simulador cuántico 2D',
    ageLabel: '14–16 años',
    skills: 'Probabilidad simple, sucesos complementarios, independientes, sin reemplazo y permutaciones',
    storyIntro:
      'Calcula probabilidades exactas en la ruleta cuántica de Ku y activa simulaciones reales en vivo para encadenar combos orbitales.',
    controlsHint: 'Elige la fracción de probabilidad exacta (o teclas 1–4) y activa la simulación cuántica.',
    rewardTitle: 'Estratega del Azar',
    xpReward: 155,
    accentHex: '#D97706',
    pinX: 79,
    pinY: 28,
  },
  {
    id: 'esclusa-logica',
    worldId: 'estrategas',
    order: 5,
    title: 'La Esclusa Booleana',
    shortTitle: 'Lógica',
    gameType: 'Circuito de puertas lógicas 2D',
    ageLabel: '14–16 años',
    skills: 'Lógica booleana (AND, OR, NOT, XOR), tablas de verdad y depuración algorítmica',
    storyIntro:
      'Activa y combina interruptores de 0 y 1 en el núcleo de la estación para abrir 6 esclusas con puertas AND, OR, NOT y XOR en tiempo real.',
    controlsHint: 'Pulsa los interruptores A, B y C en el circuito o usa las teclas A/B/C y pulsa «Probar esclusa».',
    rewardTitle: 'Arquitecto Booleano',
    xpReward: 160,
    accentHex: '#059669',
    pinX: 52,
    pinY: 49,
  },
  {
    id: 'forja-identidades',
    worldId: 'estrategas',
    order: 6,
    title: 'La Forja de Polinomios',
    shortTitle: 'Forja',
    gameType: 'Puzle geométrico de áreas 2D',
    ageLabel: '14–16 años',
    skills: 'Identidades notables (x±a)², suma por diferencia, distributiva y factorización visual',
    storyIntro:
      'Construye y factoriza polinomios viendo sus 4 salas geométricas encenderse en vivo: descubre por qué (x + 4)² siempre tiene doble producto.',
    controlsHint: 'Ajusta los coeficientes o dimensiones en la consola y pulsa «Forjar polinomio».',
    rewardTitle: 'Maestro de Identidades',
    xpReward: 165,
    accentHex: '#E11D48',
    pinX: 48,
    pinY: 80,
  },
];

export function getAdventureChapterById(id: AdventureChapterId): AdventureChapterMeta {
  return ADVENTURE_CHAPTERS.find((c) => c.id === id) ?? ADVENTURE_CHAPTERS[0];
}

export function getAdventureChaptersByWorld(worldId: AdventureWorldId): AdventureChapterMeta[] {
  return ADVENTURE_CHAPTERS.filter((c) => c.worldId === worldId);
}
