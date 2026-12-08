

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
