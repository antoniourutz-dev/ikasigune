/**
 * Minimal index of maths topics (id, age track, order and titles), in curriculum order.
 *
 * Progress code and the campus home use this instead of the full TOPICS
 * definitions so they do not pull the whole curriculum into the home bundle.
 * `topicIndex.test.ts` checks that it stays in sync with TOPICS.
 */
import type { AgeTrackId, TopicId } from './curriculum';

export interface TopicIndexEntry {
  id: TopicId;
  trackId: AgeTrackId;
  order: number;
  title: string;
  shortTitle: string;
}

export const TOPIC_INDEX: readonly TopicIndexEntry[] = [
  { id: 'tablas-multiplicar', trackId: 'exploradores', order: 1, title: 'Tablas de Multiplicar y sus Trucos Secretos', shortTitle: 'Tablas de multiplicar' },
  { id: 'calculo-mental-estrategias', trackId: 'exploradores', order: 2, title: 'Cálculo Mental Flexible y Estrategias (Sin Prisa)', shortTitle: 'Cálculo mental' },
  { id: 'aritmetica-visual', trackId: 'exploradores', order: 2, title: 'Aritmética y Sentido Numérico', shortTitle: 'Aritmética visual' },
  { id: 'numeros-romanos-posicional', trackId: 'exploradores', order: 3, title: 'Valor Posicional, Redondeo y Números Romanos', shortTitle: 'Romanos y redondeo' },
  { id: 'fracciones-porciones', trackId: 'exploradores', order: 4, title: 'Fracciones y Equivalencias', shortTitle: 'Fracciones' },
  { id: 'decimales-dinero', trackId: 'exploradores', order: 5, title: 'Números Decimales y Dinero', shortTitle: 'Decimales y dinero' },
  { id: 'medidas-unidades', trackId: 'exploradores', order: 6, title: 'Medidas y Cambios de Unidades', shortTitle: 'Cambios de unidades' },
  { id: 'reloj-tiempo', trackId: 'exploradores', order: 7, title: 'El Reloj y Viajes en el Tiempo', shortTitle: 'Reloj y tiempo' },
  { id: 'multiplos-divisores', trackId: 'exploradores', order: 8, title: 'División Exacta, Múltiplos y Divisores', shortTitle: 'Múltiplos y divisores' },
  { id: 'geometria-poligonos', trackId: 'exploradores', order: 9, title: 'Geometría de Polígonos y Áreas', shortTitle: 'Geometría y áreas' },
  { id: 'angulos-simetria', trackId: 'exploradores', order: 10, title: 'Ángulos, Giros y Simetría', shortTitle: 'Ángulos y giros' },
  { id: 'coordenadas-mapas-primaria', trackId: 'exploradores', order: 11, title: 'Coordenadas del Tesoro y Planos en Cuadrícula', shortTitle: 'Mapa y coordenadas' },
  { id: 'graficos-datos-primaria', trackId: 'exploradores', order: 12, title: 'Gráficos de Barras, Moda y Media', shortTitle: 'Gráficos y media' },
  { id: 'cuerpos-espaciales-desarrollos', trackId: 'exploradores', order: 11, title: 'Cuerpos 3D, Caras, Aristas, Vértices y Desarrollos', shortTitle: 'Cuerpos 3D y redes' },
  { id: 'matematicas-recreativas', trackId: 'exploradores', order: 15, title: 'Matemáticas Recreativas: Cuadrados Mágicos, Fibonacci y Códigos', shortTitle: 'Mate recreativa · M17' },
  { id: 'problemas-cotidianos', trackId: 'exploradores', order: 16, title: 'Resolución de Problemas Cotidianos y Especiales', shortTitle: 'Problemas (Primaria)' },
  { id: 'enteros-recta', trackId: 'constructores', order: 11, title: 'Números Enteros y Recta Numérica', shortTitle: 'Números enteros' },
  { id: 'jerarquia-operaciones', trackId: 'constructores', order: 12, title: 'Jerarquía de Operaciones y Paréntesis', shortTitle: 'Jerarquía (PEMDAS)' },
  { id: 'fracciones-operaciones', trackId: 'constructores', order: 13, title: 'Operaciones Avanzadas con Fracciones', shortTitle: 'Fracciones (×, ÷, de)' },
  { id: 'mcd-mcm-primos', trackId: 'constructores', order: 14, title: 'M.C.D., m.c.m. y Factorización Prima', shortTitle: 'M.C.D. y m.c.m.' },
  { id: 'potencias-raices', trackId: 'constructores', order: 15, title: 'Potencias, Raíces y Notación Científica', shortTitle: 'Potencias y raíces' },
  { id: 'razones-porcentajes', trackId: 'constructores', order: 16, title: 'Razones, Proporciones y Porcentajes', shortTitle: 'Proporciones y %' },
  { id: 'magnitudes-escalas', trackId: 'constructores', order: 17, title: 'Unidades de Superficie, Volumen y Velocidad', shortTitle: 'Unidades y escalas' },
  { id: 'angulos-poligonos-circulo', trackId: 'constructores', order: 18, title: 'Ángulos en Polígonos y el Círculo (π)', shortTitle: 'Polígonos y círculo' },
  { id: 'lenguaje-algebraico', trackId: 'constructores', order: 22, title: 'Lenguaje Algebraico y Expresiones con Letras', shortTitle: 'Lenguaje algebraico' },
  { id: 'ecuaciones-balanza', trackId: 'constructores', order: 23, title: 'Ecuaciones en Balanza', shortTitle: 'Álgebra en balanza' },
  { id: 'estadistica-graficos-eso', trackId: 'constructores', order: 24, title: 'Estadística: Media, Mediana, Moda y Rango', shortTitle: 'Media, mediana y moda' },
  { id: 'azar-combinatoria-constructores', trackId: 'constructores', order: 25, title: 'Combinatoria, Árboles y Probabilidad Básica', shortTitle: 'Combinatoria y azar' },
  { id: 'matematicas-financieras', trackId: 'constructores', order: 17, title: 'Matemáticas Financieras: Presupuestos, Precio Unitario e Interés', shortTitle: 'Finanzas y ahorro · M15' },
  { id: 'logica-razonamiento', trackId: 'constructores', order: 26, title: 'Lógica Matemática, Contraejemplos y Deducción', shortTitle: 'Lógica y deducción · M13' },
  { id: 'pensamiento-computacional', trackId: 'constructores', order: 27, title: 'Pensamiento Computacional: Algoritmos, Bucles y Depuración', shortTitle: 'Algoritmos y código · M16' },
  { id: 'problemas-algebra-proporcion', trackId: 'constructores', order: 28, title: 'Problemas de Álgebra y Proporcionalidad Inversa', shortTitle: 'Problemas (ESO inicial)' },
  { id: 'polinomios-identidades', trackId: 'estrategas', order: 15, title: 'Polinomios e Identidades Notables', shortTitle: 'Polinomios e identidades' },
  { id: 'sistemas-cuadraticas', trackId: 'estrategas', order: 16, title: 'Sistemas 2×2 y Ecuaciones de 2º Grado', shortTitle: 'Sistemas y cuadráticas' },
  { id: 'funciones-cartesiano', trackId: 'estrategas', order: 17, title: 'Funciones y Plano Cartesiano', shortTitle: 'Funciones y gráficas' },
  { id: 'pitagoras-trigonometria', trackId: 'estrategas', order: 18, title: 'Pitágoras y Trigonometría', shortTitle: 'Pitágoras y trig.' },
  { id: 'geometria-3d-tales', trackId: 'estrategas', order: 19, title: 'Teorema de Tales, Semejanza y Volúmenes 3D', shortTitle: 'Tales y volúmenes 3D' },
  { id: 'probabilidad-estadistica', trackId: 'estrategas', order: 20, title: 'Probabilidad y Estadística', shortTitle: 'Probabilidad y datos' },
  { id: 'problemas-modelizacion', trackId: 'estrategas', order: 21, title: 'Problemas de Modelización Real', shortTitle: 'Problemas (ESO avanzada)' },
  { id: 'razones-recetas-tablas', trackId: 'exploradores', order: 22, title: 'Razones, Recetas y Tablas de Proporcionalidad', shortTitle: 'Recetas y tablas · M05' },
  { id: 'tablas-graficas-cambio', trackId: 'exploradores', order: 23, title: 'Tablas de Valores y Gráficas de Cambio', shortTitle: 'Tablas y gráficas · M10' },
  { id: 'azar-sucesos-experimentos', trackId: 'exploradores', order: 24, title: 'Azar Cotidiano: Seguro, Posible e Imposible', shortTitle: 'Azar cotidiano · M12' },
  { id: 'logica-visual-patrones', trackId: 'exploradores', order: 25, title: 'Lógica Visual: Patrones, Clasificación y Deducción', shortTitle: 'Lógica visual · M13' },
  { id: 'dinero-ahorro-presupuesto', trackId: 'exploradores', order: 26, title: 'Dinero Responsable, Ahorro y Presupuesto Escolar', shortTitle: 'Ahorro y cambio · M15' },
  { id: 'algoritmos-bucles-pasos', trackId: 'exploradores', order: 27, title: 'Algoritmos Cotidianos, Secuencias y Repeticiones', shortTitle: 'Algoritmos y pasos · M16' },
  { id: 'modelizacion-cotidiana-viajes', trackId: 'exploradores', order: 28, title: 'Modelizar el Día a Día: Recetas, Viajes y Horarios', shortTitle: 'Modelos cotidianos · M18' },
  { id: 'estimacion-calculo-aproximado', trackId: 'constructores', order: 29, title: 'Estimación, Redondeo Estratégico y Cálculo Aproximado', shortTitle: 'Estimación mental · M03' },
  { id: 'graficas-reales-crecimiento', trackId: 'constructores', order: 30, title: 'Gráficas Reales, Crecimiento y Dependencia entre Variables', shortTitle: 'Gráficas y cambio · M10' },
  { id: 'criptografia-juegos-estrategia', trackId: 'constructores', order: 31, title: 'Criptografía, Torres de Hanói y Estrategia Ganadora', shortTitle: 'Criptografía y juegos · M17' },
  { id: 'modelos-ciencia-ecologia', trackId: 'constructores', order: 32, title: 'Modelos Matemáticos en Ciencia, Consumo y Ecología', shortTitle: 'Modelos y ecología · M18' },
  { id: 'notacion-cientifica-magnitudes', trackId: 'estrategas', order: 33, title: 'Notación Científica, Racionales y Grandes Magnitudes', shortTitle: 'Notación científica · M01' },
  { id: 'calculo-mental-porcentajes-decimales', trackId: 'estrategas', order: 34, title: 'Cálculo Mental con Porcentajes, Fracciones y Decimales', shortTitle: 'Cálculo mental % · M03' },
  { id: 'escalas-mapas-no-proporcional', trackId: 'estrategas', order: 35, title: 'Proporcionalidad Inversa, Escalas y Casos No Proporcionales', shortTitle: 'Inversa y escalas · M05' },
  { id: 'graficos-enganosos-variabilidad', trackId: 'estrategas', order: 36, title: 'Gráficos Engañosos, Variabilidad y Comparación Crítica', shortTitle: 'Datos críticos · M11' },
  { id: 'demostraciones-contraejemplos', trackId: 'estrategas', order: 37, title: 'Demostraciones, Contraejemplos y Razonamiento Deductivo', shortTitle: 'Demostraciones · M13' },
  { id: 'estrategias-invariantes-problemas', trackId: 'estrategas', order: 38, title: 'Estrategias Avanzadas: Casos Extremos e Invariantes', shortTitle: 'Invariantes y retos · M14' },
  { id: 'interes-compuesto-decisiones', trackId: 'estrategas', order: 39, title: 'Interés Compuesto, Inflación, Impuestos y Decisiones', shortTitle: 'Interés compuesto · M15' },
  { id: 'logica-booleana-algoritmos', trackId: 'estrategas', order: 40, title: 'Lógica Booleana, Eficiencia Algorítmica y Complejidad', shortTitle: 'Booleana y código · M16' },
  { id: 'grafos-paradojas-olimpiada', trackId: 'estrategas', order: 41, title: 'Teoría de Grafos, Paradojas y Retos de Olimpiada', shortTitle: 'Grafos y paradojas · M17' },
  { id: 'trucos-calculo-magico', trackId: 'exploradores', order: 42, title: 'Magia Numérica y Trucos de Detective', shortTitle: 'Magia numérica' },
  { id: 'arquitectura-perimetros-planos', trackId: 'exploradores', order: 43, title: 'Arquitectos de Planos, Áreas y Vallas', shortTitle: 'Planos y vallas' },
  { id: 'geometria-teselaciones-movimientos', trackId: 'constructores', order: 44, title: 'Arte Geométrico: Traslaciones, Giros y Teselaciones', shortTitle: 'Giros y teselaciones' },
  { id: 'estrategia-juegos-decisiones', trackId: 'constructores', order: 45, title: 'Teoría de Juegos, Probabilidad Justa y Trampas', shortTitle: 'Juegos y decisiones' },
];
