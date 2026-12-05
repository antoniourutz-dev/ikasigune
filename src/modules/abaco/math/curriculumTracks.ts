import { IMAGES } from '../../../assets/images';
import { AgeTrack, AgeTrackId, BranchCategory, TopicDefinition, TopicId } from './curriculumTypes';
import { TOPICS } from './curriculumTopics';

export const BRANCH_FILTERS: { id: 'todos' | BranchCategory; label: string }[] = [
  { id: 'todos', label: 'Todos los bloques' },
  { id: 'numeros', label: 'Números y cálculo' },
  { id: 'medidas-geometria', label: 'Medidas y geometría' },
  { id: 'algebra-funciones', label: 'Álgebra, datos, lógica y código' },
  { id: 'problemas', label: 'Problemas, finanzas y retos' },
];

export const HERO_IMAGE_URL = IMAGES.matematicasMontanasKu.src;

export const AGE_TRACKS: AgeTrack[] = [
  {
    id: 'exploradores',
    name: 'Exploradores',
    ageRange: '8–10 años',
    stageLabel: '3º a 5º Primaria',
    tagline: 'Descubre las tablas, medidas, mapas y problemas jugando',
    description:
      'Currículo completo de Primaria: tablas de multiplicar con trucos, cálculo visual, números romanos, fracciones, decimales, unidades, reloj, ángulos, mapas de coordenadas, gráficos y problemas.',
    imageUrl: IMAGES.trackExploradores.src,
    imageAlt: 'Barras de fracciones de madera, piezas de tangram y cubos base diez sobre escritorio claro',
    accentHex: '#047857',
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
    imageUrl: IMAGES.trackConstructores.src,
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
    imageUrl: IMAGES.trackEstrategas.src,
    imageAlt: 'Prismas de vidrio esmerilado, triángulos rectángulos de latón y modelo parabólico sobre plano azul',
    accentHex: '#B45309',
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
