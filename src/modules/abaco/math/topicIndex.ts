/**
 * Minimal index of maths topics (id and age track), in curriculum order.
 *
 * Progress code and the campus home use this instead of the full TOPICS
 * definitions so they do not pull the whole curriculum into the home bundle.
 * `topicIndex.test.ts` checks that it stays in sync with TOPICS.
 */
import type { AgeTrackId, TopicId } from './curriculum';

export interface TopicIndexEntry {
  id: TopicId;
  trackId: AgeTrackId;
}

export const TOPIC_INDEX: readonly TopicIndexEntry[] = [
  { id: 'tablas-multiplicar', trackId: 'exploradores' },
  { id: 'calculo-mental-estrategias', trackId: 'exploradores' },
  { id: 'aritmetica-visual', trackId: 'exploradores' },
  { id: 'numeros-romanos-posicional', trackId: 'exploradores' },
  { id: 'fracciones-porciones', trackId: 'exploradores' },
  { id: 'decimales-dinero', trackId: 'exploradores' },
  { id: 'medidas-unidades', trackId: 'exploradores' },
  { id: 'reloj-tiempo', trackId: 'exploradores' },
  { id: 'multiplos-divisores', trackId: 'exploradores' },
  { id: 'geometria-poligonos', trackId: 'exploradores' },
  { id: 'angulos-simetria', trackId: 'exploradores' },
  { id: 'coordenadas-mapas-primaria', trackId: 'exploradores' },
  { id: 'graficos-datos-primaria', trackId: 'exploradores' },
  { id: 'cuerpos-espaciales-desarrollos', trackId: 'exploradores' },
  { id: 'matematicas-recreativas', trackId: 'exploradores' },
  { id: 'problemas-cotidianos', trackId: 'exploradores' },
  { id: 'enteros-recta', trackId: 'constructores' },
  { id: 'jerarquia-operaciones', trackId: 'constructores' },
  { id: 'fracciones-operaciones', trackId: 'constructores' },
  { id: 'mcd-mcm-primos', trackId: 'constructores' },
  { id: 'potencias-raices', trackId: 'constructores' },
  { id: 'razones-porcentajes', trackId: 'constructores' },
  { id: 'magnitudes-escalas', trackId: 'constructores' },
  { id: 'angulos-poligonos-circulo', trackId: 'constructores' },
  { id: 'lenguaje-algebraico', trackId: 'constructores' },
  { id: 'ecuaciones-balanza', trackId: 'constructores' },
  { id: 'estadistica-graficos-eso', trackId: 'constructores' },
  { id: 'azar-combinatoria-constructores', trackId: 'constructores' },
  { id: 'matematicas-financieras', trackId: 'constructores' },
  { id: 'logica-razonamiento', trackId: 'constructores' },
  { id: 'pensamiento-computacional', trackId: 'constructores' },
  { id: 'problemas-algebra-proporcion', trackId: 'constructores' },
  { id: 'polinomios-identidades', trackId: 'estrategas' },
  { id: 'sistemas-cuadraticas', trackId: 'estrategas' },
  { id: 'funciones-cartesiano', trackId: 'estrategas' },
  { id: 'pitagoras-trigonometria', trackId: 'estrategas' },
  { id: 'geometria-3d-tales', trackId: 'estrategas' },
  { id: 'probabilidad-estadistica', trackId: 'estrategas' },
  { id: 'problemas-modelizacion', trackId: 'estrategas' },
  { id: 'razones-recetas-tablas', trackId: 'exploradores' },
  { id: 'tablas-graficas-cambio', trackId: 'exploradores' },
  { id: 'azar-sucesos-experimentos', trackId: 'exploradores' },
  { id: 'logica-visual-patrones', trackId: 'exploradores' },
  { id: 'dinero-ahorro-presupuesto', trackId: 'exploradores' },
  { id: 'algoritmos-bucles-pasos', trackId: 'exploradores' },
  { id: 'modelizacion-cotidiana-viajes', trackId: 'exploradores' },
  { id: 'estimacion-calculo-aproximado', trackId: 'constructores' },
  { id: 'graficas-reales-crecimiento', trackId: 'constructores' },
  { id: 'criptografia-juegos-estrategia', trackId: 'constructores' },
  { id: 'modelos-ciencia-ecologia', trackId: 'constructores' },
  { id: 'notacion-cientifica-magnitudes', trackId: 'estrategas' },
  { id: 'calculo-mental-porcentajes-decimales', trackId: 'estrategas' },
  { id: 'escalas-mapas-no-proporcional', trackId: 'estrategas' },
  { id: 'graficos-enganosos-variabilidad', trackId: 'estrategas' },
  { id: 'demostraciones-contraejemplos', trackId: 'estrategas' },
  { id: 'estrategias-invariantes-problemas', trackId: 'estrategas' },
  { id: 'interes-compuesto-decisiones', trackId: 'estrategas' },
  { id: 'logica-booleana-algoritmos', trackId: 'estrategas' },
  { id: 'grafos-paradojas-olimpiada', trackId: 'estrategas' },
  { id: 'trucos-calculo-magico', trackId: 'exploradores' },
  { id: 'arquitectura-perimetros-planos', trackId: 'exploradores' },
  { id: 'geometria-teselaciones-movimientos', trackId: 'constructores' },
  { id: 'estrategia-juegos-decisiones', trackId: 'constructores' },
];
