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

export const ADVENTURE_ASSETS = {
  islandMap: '/src/assets/images/adventure_island_map_1796206861091.jpg',
  bridgeScene: '/src/assets/images/adventure_bridge_scene_1796206863509.jpg',
  lighthouseScene: '/src/assets/images/adventure_lighthouse_scene_1796206862674.jpg',
  marketScene: '/src/assets/images/explorer_market_scene_1796211698461.jpg',
  citadelMap: '/src/assets/images/constructor_citadel_map_1796208409887.jpg',
  elevatorScene: '/src/assets/images/constructor_elevator_scene_1796208411441.jpg',
  circuitScene: '/src/assets/images/constructor_circuit_scene_1796208414372.jpg',
  vaultScene: '/src/assets/images/constructor_vault_scene_1796211699279.jpg',
  orbitalMap: '/src/assets/images/estrategas_orbital_map_1796333281840.jpg',
  orbitalCannonScene: '/src/assets/images/orbital_cannon_scene_1796333284265.jpg',
  orbitalLaserScene: '/src/assets/images/orbital_laser_scene_1796333284619.jpg',
  orbitalLogicScene: '/src/assets/images/orbital_logic_scene_1796363394908.jpg',
  orbitalForgeScene: '/src/assets/images/orbital_forge_scene_1796363395835.jpg',
} as const;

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
      '¡El río turquesa separa a Kibo del bosque! Salta por 6 pilares de piedra eligiendo el resultado correcto para cruzar sin mojarte.',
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
      'En el templo verde se esconden 5 cristales de energía. Guía a Kibo paso a paso usando coordenadas y la brújula del radar.',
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
      'Nubes dormilonas flotan hacia el faro al atardecer. Ayuda a Kibo a lanzar rayos de luz resolviendo 6 retos para convertirlas en luciérnagas doradas.',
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
      '¡Atiende el puesto de inventos del puerto junto a Kibo! Coloca monedas y billetes en la bandeja para devolver el cambio exacto a 5 clientes.',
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
      'Pilota junto a Kibo Taller el ascensor de latón entre el mirador (+8) y las cavernas de cristal (-8), resolviendo saltos de plantas y signos.',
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
      'Calibra los 6 prismas estelares del observatorio de la bahía calculando porcentajes, descuentos, escalas y razones exactas con Kibo Taller.',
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
      'Maneja el radar del muelle junto a Kibo Taller para localizar balizas en los 4 cuadrantes, trazar simetrías y detectar puntos de funciones lineales.',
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
      'Calcula distancias exactas y alturas con Pitágoras y trigonometría para disparar el láser de Kibo Pro entre satélites espejo sin fallar.',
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
      'Calcula probabilidades exactas en la ruleta cuántica de Kibo Pro y activa simulaciones reales en vivo para encadenar combos orbitales.',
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

export function calculateAdventureStars(mistakes: number): 1 | 2 | 3 {
  if (mistakes <= 0) return 3;
  if (mistakes <= 2) return 2;
  return 1;
}

// ---------------------------------------------------------------------------
// Chapter 1 (8-10): Bridge Jump Game (Tablas + Cálculo mental)
// ---------------------------------------------------------------------------

export type BridgeDifficultyMode = 'aventura' | 'desafio';

export interface BridgeStepChallenge {
  id: string;
  stepNumber: number;
  prompt: string;
  expression: string;
  answer: number;
  choices: number[]; // always 3 unique numbers
  trick: string;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildUniqueThreeChoices(answer: number, candidates: number[]): number[] {
  const set = new Set<number>([answer]);
  for (const c of candidates) {
    if (c > 0 && Number.isInteger(c)) {
      set.add(c);
    }
    if (set.size >= 3) break;
  }
  let offset = 2;
  while (set.size < 3) {
    const cand = answer + offset;
    if (cand > 0) set.add(cand);
    offset = offset > 0 ? -offset : -offset + 2;
  }
  return shuffle(Array.from(set).slice(0, 3));
}

export function generateBridgeStep(
  stepIndex: number,
  mode: BridgeDifficultyMode = 'aventura'
): BridgeStepChallenge {
  const stepNumber = stepIndex + 1;

  if (mode === 'desafio') {
    if (stepIndex % 2 === 0) {
      // Missing factor or 11/12 mental multiplication
      const a = shuffle([6, 7, 8, 9, 12])[0];
      const b = randInt(4, 9);
      const product = a * b;
      return {
        id: `bridge-des-${stepIndex}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        stepNumber,
        prompt: '¡Modo Desafío! Descubre el factor oculto:',
        expression: `${a} × ? = ${product}`,
        answer: b,
        choices: buildUniqueThreeChoices(b, [b + 1, Math.max(1, b - 1), b + 2]),
        trick: `Divide ${product} entre ${a} o busca qué número por ${a} da ${product}: es ${b}.`,
      };
    }
    const base = shuffle([12, 14, 15, 16, 18])[0];
    const mult = shuffle([4, 5, 6])[0];
    const ans = base * mult;
    return {
      id: `bridge-des-${stepIndex}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      stepNumber,
      prompt: '¡Modo Desafío! Descompón para multiplicar mentalmente:',
      expression: `${base} × ${mult} = ?`,
      answer: ans,
      choices: buildUniqueThreeChoices(ans, [ans + mult, Math.max(1, ans - base), ans + 10]),
      trick: `Separa ${base} en 10 + ${base - 10}: (10 × ${mult} = ${10 * mult}) + (${base - 10} × ${mult} = ${(base - 10) * mult}) = ${ans}.`,
    };
  }

  // Gentle progressive curve across 6 bridge pillars (Modo Aventura)
  if (stepIndex <= 1) {
    const a = shuffle([2, 3, 4, 5, 10])[0];
    const b = randInt(3, 9);
    const ans = a * b;
    const trick =
      a === 5
        ? `Truco del 5: la mitad de ${b} × 10 (${b * 10}) es ${ans}.`
        : a === 10
        ? `Truco del 10: añade un cero a ${b} → ${ans}.`
        : `Cuenta de ${a} en ${a} un total de ${b} veces: ${a} × ${b} = ${ans}.`;
    return {
      id: `bridge-${stepIndex}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      stepNumber,
      prompt: '¿Qué piedra tiene el resultado exacto?',
      expression: `${a} × ${b} = ?`,
      answer: ans,
      choices: buildUniqueThreeChoices(ans, [ans + a, Math.max(1, ans - a), a + b]),
      trick,
    };
  }

  if (stepIndex <= 3) {
    const a = shuffle([6, 7, 8, 9])[0];
    const b = randInt(3, 8);
    const ans = a * b;
    const trick =
      a === 9
        ? `Truco del 9: haz 10 × ${b} (${10 * b}) y réstale ${b} → ${ans}.`
        : `Descompón: 5 × ${b} (${5 * b}) + ${a - 5} × ${b} (${(a - 5) * b}) = ${ans}.`;
    return {
      id: `bridge-${stepIndex}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      stepNumber,
      prompt: '¡Salto de tablas intermedias!',
      expression: `${a} × ${b} = ?`,
      answer: ans,
      choices: buildUniqueThreeChoices(ans, [ans + b, Math.max(1, ans - b), ans + 10]),
      trick,
    };
  }

  if (stepIndex === 4) {
    // Missing factor challenge
    const a = randInt(4, 9);
    const b = randInt(3, 9);
    const product = a * b;
    return {
      id: `bridge-${stepIndex}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      stepNumber,
      prompt: '¡Factor oculto en el puente!',
      expression: `${a} × ? = ${product}`,
      answer: b,
      choices: buildUniqueThreeChoices(b, [b + 1, Math.max(1, b - 1), b + 2]),
      trick: `Piensa: ¿qué número multiplicado por ${a} llega justo a ${product}? Es ${b}.`,
    };
  }

  // Final pillar: smart mental compensation or big table
  const a = shuffle([7, 8, 9])[0];
  const b = randInt(6, 9);
  const ans = a * b;
  return {
    id: `bridge-${stepIndex}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    stepNumber,
    prompt: '¡Último salto para cruzar el cañón!',
    expression: `${a} × ${b} = ?`,
    answer: ans,
    choices: buildUniqueThreeChoices(ans, [ans + a, Math.max(1, ans - b), ans - a]),
    trick: `Divide el salto: 5 × ${b} (${5 * b}) + ${a - 5} × ${b} (${(a - 5) * b}) = ${ans}.`,
  };
}

// ---------------------------------------------------------------------------
// Chapter 2: Maze Treasure Explorer (Coordenadas & Brújula 6×6)
// ---------------------------------------------------------------------------

export interface GridPoint {
  x: number; // 0..5 (Este aumenta x)
  y: number; // 0..5 (Norte aumenta y)
}

export const MAZE_GRID_SIZE = 6;

export interface MazeCrystalQuest {
  id: string;
  questNumber: number;
  kind: 'coordenada' | 'brujula';
  clue: string;
  hint: string;
  target: GridPoint;
}

export function getMazeManhattanDistance(a: GridPoint, b: GridPoint): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function getMazeRadarStatus(current: GridPoint, target: GridPoint): {
  distance: number;
  label: string;
  directionHint: string;
} {
  const distance = getMazeManhattanDistance(current, target);
  const dirs: string[] = [];
  if (target.y > current.y) dirs.push('Norte (↑)');
  if (target.y < current.y) dirs.push('Sur (↓)');
  if (target.x > current.x) dirs.push('Este (→)');
  if (target.x < current.x) dirs.push('Oeste (←)');

  const label =
    distance === 0
      ? '¡Encima del cristal!'
      : distance === 1
      ? '¡Ardiendo! Estás a 1 paso'
      : distance <= 2
      ? `Muy cerca · ${distance} pasos`
      : distance <= 4
      ? `Tibio · ${distance} pasos`
      : `Lejos · ${distance} pasos`;

  return {
    distance,
    label,
    directionHint: dirs.length > 0 ? `Prueba hacia ${dirs.join(' y ')}` : '¡Lo encontraste!',
  };
}

export function generateMazeQuest(questIndex: number, current: GridPoint): MazeCrystalQuest {
  const questNumber = questIndex + 1;
  const isCompass = questIndex % 2 === 1;

  let tx = current.x;
  let ty = current.y;
  for (let tries = 0; tries < 25; tries++) {
    tx = randInt(0, MAZE_GRID_SIZE - 1);
    ty = randInt(0, MAZE_GRID_SIZE - 1);
    const dist = Math.abs(tx - current.x) + Math.abs(ty - current.y);
    if (dist >= 2 && dist <= 5) break;
  }
  if (tx === current.x && ty === current.y) {
    tx = current.x < 3 ? current.x + 2 : current.x - 2;
  }

  if (!isCompass) {
    return {
      id: `maze-${questIndex}-${tx}-${ty}`,
      questNumber,
      kind: 'coordenada',
      clue: `Encuentra el cristal escondido en la casilla (${tx}, ${ty}).`,
      hint: `Recuerda: el primer número (${tx}) es la columna horizontal →, y el segundo (${ty}) es la altura vertical ↑.`,
      target: { x: tx, y: ty },
    };
  }

  const dx = tx - current.x;
  const dy = ty - current.y;
  const steps: string[] = [];
  if (dx > 0) steps.push(`${dx} ${dx === 1 ? 'paso' : 'pasos'} al Este (→)`);
  if (dx < 0) steps.push(`${Math.abs(dx)} ${Math.abs(dx) === 1 ? 'paso' : 'pasos'} al Oeste (←)`);
  if (dy > 0) steps.push(`${dy} ${dy === 1 ? 'paso' : 'pasos'} al Norte (↑)`);
  if (dy < 0) steps.push(`${Math.abs(dy)} ${Math.abs(dy) === 1 ? 'paso' : 'pasos'} al Sur (↓)`);

  return {
    id: `maze-${questIndex}-${tx}-${ty}`,
    questNumber,
    kind: 'brujula',
    clue: `Desde tu posición actual (${current.x}, ${current.y}), camina ${steps.join(' y ')}.`,
    hint: `Cuenta casilla a casilla desde (${current.x}, ${current.y}) siguiendo la brújula: llegarás a (${tx}, ${ty}).`,
    target: { x: tx, y: ty },
  };
}

// ---------------------------------------------------------------------------
// Chapter 3: Potion Factory Game (Fracciones + Capacidad ml/L)
// ---------------------------------------------------------------------------

export interface PotionValve {
  id: string;
  label: string;
  /** Value expressed in common base units: 24 units = 1 full fraction jar, OR ml for metric orders */
  units: number;
  colorHex: string;
}

export interface PotionOrder {
  id: string;
  orderNumber: number;
  mode: 'fraction' | 'metric';
  customerName: string;
  potionTitle: string;
  targetLabel: string;
  targetUnits: number;
  maxUnits: number;
  unitSuffix: string;
  hint: string;
  valves: PotionValve[];
}

export const POTION_ORDERS: PotionOrder[] = [
  {
    id: 'potion-1',
    orderNumber: 1,
    mode: 'fraction',
    customerName: 'Tortuga Marina',
    potionTitle: 'Poción de Brisa Azul',
    targetLabel: '3/4 de jarra',
    targetUnits: 18, // 3/4 of 24
    maxUnits: 24,
    unitSuffix: 'de jarra',
    hint: '1/2 equivale a 2/4. Así que 1/2 + 1/4 completa justo 3/4.',
    valves: [
      { id: 'v-half', label: '+ 1/2', units: 12, colorHex: '#2563EB' },
      { id: 'v-quarter', label: '+ 1/4', units: 6, colorHex: '#0EA5E9' },
      { id: 'v-eighth', label: '+ 1/8', units: 3, colorHex: '#38BDF8' },
    ],
  },
  {
    id: 'potion-2',
    orderNumber: 2,
    mode: 'fraction',
    customerName: 'Zorro del Bosque',
    potionTitle: 'Elixir de Estrella',
    targetLabel: '5/8 de jarra',
    targetUnits: 15, // 5/8 of 24
    maxUnits: 24,
    unitSuffix: 'de jarra',
    hint: 'Como 1/2 = 4/8, solo tienes que echar 1/2 y añadir 1/8 más.',
    valves: [
      { id: 'v-half', label: '+ 1/2', units: 12, colorHex: '#7C3AED' },
      { id: 'v-quarter', label: '+ 1/4', units: 6, colorHex: '#8B5CF6' },
      { id: 'v-eighth', label: '+ 1/8', units: 3, colorHex: '#A78BFA' },
    ],
  },
  {
    id: 'potion-3',
    orderNumber: 3,
    mode: 'fraction',
    customerName: 'Gaviota Mensajera',
    potionTitle: 'Néctar de Sol',
    targetLabel: '5/6 de jarra',
    targetUnits: 20, // 5/6 of 24
    maxUnits: 24,
    unitSuffix: 'de jarra',
    hint: 'Prueba 1/2 (= 3/6) + 1/3 (= 2/6) = 5/6, ¡o suma cinco veces 1/6!',
    valves: [
      { id: 'v-half', label: '+ 1/2', units: 12, colorHex: '#EA580C' },
      { id: 'v-third', label: '+ 1/3', units: 8, colorHex: '#F59E0B' },
      { id: 'v-sixth', label: '+ 1/6', units: 4, colorHex: '#FBBF24' },
    ],
  },
  {
    id: 'potion-4',
    orderNumber: 4,
    mode: 'metric',
    customerName: 'Farero de la Isla',
    potionTitle: 'Energía Líquida (3/4 L)',
    targetLabel: '750 ml (3/4 de litro)',
    targetUnits: 750,
    maxUnits: 1000,
    unitSuffix: 'ml',
    hint: '1 litro son 1000 ml. Medio litro (500 ml) + un cuarto (250 ml) suman 750 ml.',
    valves: [
      { id: 'v-500', label: '+ 500 ml', units: 500, colorHex: '#059669' },
      { id: 'v-250', label: '+ 250 ml', units: 250, colorHex: '#10B981' },
      { id: 'v-100', label: '+ 100 ml', units: 100, colorHex: '#34D399' },
    ],
  },
  {
    id: 'potion-5',
    orderNumber: 5,
    mode: 'metric',
    customerName: 'Batería del Faro',
    potionTitle: 'Carga Maestra (850 ml)',
    targetLabel: '850 ml',
    targetUnits: 850,
    maxUnits: 1000,
    unitSuffix: 'ml',
    hint: 'Combina 500 ml + 250 ml (= 750 ml) y añade 100 ml para clavar 850 ml.',
    valves: [
      { id: 'v-500', label: '+ 500 ml', units: 500, colorHex: '#2563EB' },
      { id: 'v-250', label: '+ 250 ml', units: 250, colorHex: '#0F766E' },
      { id: 'v-100', label: '+ 100 ml', units: 100, colorHex: '#0EA5E9' },
    ],
  },
];

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function formatBeakerLevel(order: PotionOrder, currentUnits: number): string {
  if (order.mode === 'metric') {
    return `${currentUnits} ml`;
  }
  if (currentUnits === 0) return '0';
  if (currentUnits === order.maxUnits) return '1 entera';
  const g = gcd(currentUnits, order.maxUnits);
  return `${currentUnits / g}/${order.maxUnits / g}`;
}

export function checkPotionMatch(order: PotionOrder, currentUnits: number): 'under' | 'exact' | 'over' {
  if (currentUnits === order.targetUnits) return 'exact';
  if (currentUnits < order.targetUnits) return 'under';
  return 'over';
}

// ---------------------------------------------------------------------------
// Chapter 4: Lighthouse Beacon Cooperative Boss (Reto final mixto 8–10 años)
// ---------------------------------------------------------------------------

export interface LighthouseWave {
  id: string;
  waveNumber: number;
  cloudTag: string;
  prompt: string;
  expression: string;
  answer: string;
  choices: string[]; // 4 unique choices
  hint: string;
}

export function generateLighthouseWave(waveIndex: number): LighthouseWave {
  const waveNumber = waveIndex + 1;

  if (waveIndex === 0) {
    const a = randInt(6, 9);
    const b = randInt(4, 8);
    const ans = a * b;
    const optSet = new Set<number>([ans, ans + a, Math.max(1, ans - b), ans + b]);
    let pad = 2;
    while (optSet.size < 4) {
      optSet.add(ans + pad);
      pad += 1;
    }
    const opts = Array.from(optSet).slice(0, 4);
    return {
      id: `wave-${waveIndex}-${Date.now()}`,
      waveNumber,
      cloudTag: 'Nube de Tablas',
      prompt: 'Carga el foco con el producto exacto:',
      expression: `${a} × ${b}`,
      answer: String(ans),
      choices: shuffle(opts.map(String)),
      hint: `Piensa en 5 × ${b} (${5 * b}) y suma ${a - 5} × ${b} (${(a - 5) * b}).`,
    };
  }

  if (waveIndex === 1) {
    // Mental math compensation
    const base = shuffle([29, 39, 49, 59])[0];
    const add = randInt(14, 28);
    const ans = base + add;
    const opts = Array.from(new Set([ans, ans + 10, ans - 1, ans + 2]));
    return {
      id: `wave-${waveIndex}-${Date.now()}`,
      waveNumber,
      cloudTag: 'Nube Mental',
      prompt: 'Suma mentalmente usando el truco de redondear:',
      expression: `${base} + ${add}`,
      answer: String(ans),
      choices: shuffle(opts.slice(0, 4).map(String)),
      hint: `Suma 1 a ${base} para llegar a ${base + 1}, suma ${add} (${base + 1 + add}) y quita 1.`,
    };
  }

  if (waveIndex === 2) {
    // Time & clock
    const mins = shuffle([
      { label: '1 h 15 min', ans: '75 min', wrong: ['65 min', '85 min', '115 min'], hint: '1 hora = 60 minutos. Suma 60 + 15.' },
      { label: '1 h 30 min', ans: '90 min', wrong: ['80 min', '100 min', '130 min'], hint: '1 hora = 60 minutos. Suma 60 + 30.' },
      { label: '2 h 10 min', ans: '130 min', wrong: ['120 min', '110 min', '210 min'], hint: '2 horas = 120 minutos. Suma 120 + 10.' },
    ])[0];
    return {
      id: `wave-${waveIndex}-${Date.now()}`,
      waveNumber,
      cloudTag: 'Nube del Reloj',
      prompt: '¿Cuántos minutos son en total?',
      expression: mins.label,
      answer: mins.ans,
      choices: shuffle([mins.ans, ...mins.wrong]),
      hint: mins.hint,
    };
  }

  if (waveIndex === 3) {
    // Metric conversion
    const conv = shuffle([
      { expr: '3 metros = ? cm', ans: '300 cm', wrong: ['30 cm', '3000 cm', '33 cm'], hint: '1 metro son 100 cm. Baja dos escalones (×100).' },
      { expr: '2 kg = ? gramos', ans: '2000 g', wrong: ['200 g', '20 g', '1200 g'], hint: '1 kilogramo equivale a 1000 gramos.' },
      { expr: '4 litros = ? ml', ans: '4000 ml', wrong: ['400 ml', '40 ml', '40000 ml'], hint: '1 litro equivale a 1000 mililitros.' },
    ])[0];
    return {
      id: `wave-${waveIndex}-${Date.now()}`,
      waveNumber,
      cloudTag: 'Nube Métrica',
      prompt: 'Convierte la unidad para despejar el cielo:',
      expression: conv.expr,
      answer: conv.ans,
      choices: shuffle([conv.ans, ...conv.wrong]),
      hint: conv.hint,
    };
  }

  if (waveIndex === 4) {
    // Equivalent fractions
    const frac = shuffle([
      { expr: '¿Cuál equivale a 1/2?', ans: '3/6', wrong: ['2/5', '3/8', '1/4'], hint: 'Busca la fracción cuyo numerador es justo la mitad del denominador.' },
      { expr: '¿Cuál equivale a 2/3?', ans: '4/6', wrong: ['3/5', '4/8', '2/6'], hint: 'Multiplica arriba y abajo por 2: (2×2)/(3×2) = 4/6.' },
      { expr: '¿Cuánto es 1/4 + 2/4?', ans: '3/4', wrong: ['3/8', '2/4', '4/4'], hint: 'Con el mismo denominador, suma solo los numeradores: 1 + 2 = 3.' },
    ])[0];
    return {
      id: `wave-${waveIndex}-${Date.now()}`,
      waveNumber,
      cloudTag: 'Nube Fraccionaria',
      prompt: 'Alinea las fracciones para encender el rayo:',
      expression: frac.expr,
      answer: frac.ans,
      choices: shuffle([frac.ans, ...frac.wrong]),
      hint: frac.hint,
    };
  }

  // Final wave (wave 6): 2-step fun island problem
  const boxes = randInt(4, 6);
  const perBox = randInt(5, 8);
  const extra = randInt(3, 7);
  const ans = boxes * perBox + extra;
  const optSet = new Set<number>([ans, boxes * perBox, ans + perBox, ans + extra]);
  let pad = 2;
  while (optSet.size < 4) {
    optSet.add(ans + pad);
    pad += 1;
  }
  const opts = Array.from(optSet).slice(0, 4);

  return {
    id: `wave-${waveIndex}-${Date.now()}`,
    waveNumber,
    cloudTag: '¡Gran Nube Final!',
    prompt: `Kibo guardó ${boxes} cajas con ${perBox} luciérnagas cada una y ${extra} sueltas. ¿Cuántas hay en total?`,
    expression: `${boxes} × ${perBox} + ${extra}`,
    answer: String(ans),
    choices: shuffle(opts.map(String)),
    hint: `Primero multiplica las cajas (${boxes} × ${perBox} = ${boxes * perBox}) y luego suma las ${extra} sueltas.`,
  };
}
