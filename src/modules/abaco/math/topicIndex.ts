/**
 * Minimal index of maths topics (id, age track and title), in curriculum order.
 *
 * Progress code and the campus home use this instead of the full TOPICS
 * definitions so they do not pull the whole curriculum into the home bundle.
 * `topicIndex.test.ts` checks that it stays in sync with TOPICS.
 */
import type { AgeTrackId, TopicId } from './curriculum';

export interface TopicIndexEntry {
  id: TopicId;
  trackId: AgeTrackId;
  title: string;
}

export const TOPIC_INDEX: readonly TopicIndexEntry[] = [
  { id: 'tablas-multiplicar', trackId: 'exploradores', title: 'Tablas de Multiplicar y sus Trucos Secretos' },
  { id: 'calculo-mental-estrategias', trackId: 'exploradores', title: 'Cálculo Mental Flexible y Estrategias (Sin Prisa)' },
  { id: 'aritmetica-visual', trackId: 'exploradores', title: 'Aritmética y Sentido Numérico' },
  { id: 'numeros-romanos-posicional', trackId: 'exploradores', title: 'Valor Posicional, Redondeo y Números Romanos' },
  { id: 'fracciones-porciones', trackId: 'exploradores', title: 'Fracciones y Equivalencias' },
  { id: 'decimales-dinero', trackId: 'exploradores', title: 'Números Decimales y Dinero' },
  { id: 'medidas-unidades', trackId: 'exploradores', title: 'Medidas y Cambios de Unidades' },
  { id: 'reloj-tiempo', trackId: 'exploradores', title: 'El Reloj y Viajes en el Tiempo' },
  { id: 'multiplos-divisores', trackId: 'exploradores', title: 'División Exacta, Múltiplos y Divisores' },
  { id: 'geometria-poligonos', trackId: 'exploradores', title: 'Geometría de Polígonos y Áreas' },
  { id: 'angulos-simetria', trackId: 'exploradores', title: 'Ángulos, Giros y Simetría' },
  { id: 'coordenadas-mapas-primaria', trackId: 'exploradores', title: 'Coordenadas del Tesoro y Planos en Cuadrícula' },
  { id: 'graficos-datos-primaria', trackId: 'exploradores', title: 'Gráficos de Barras, Moda y Media' },
  { id: 'cuerpos-espaciales-desarrollos', trackId: 'exploradores', title: 'Cuerpos 3D, Caras, Aristas, Vértices y Desarrollos' },
  { id: 'matematicas-recreativas', trackId: 'exploradores', title: 'Matemáticas Recreativas: Cuadrados Mágicos, Fibonacci y Códigos' },
  { id: 'problemas-cotidianos', trackId: 'exploradores', title: 'Resolución de Problemas Cotidianos y Especiales' },
  { id: 'enteros-recta', trackId: 'constructores', title: 'Números Enteros y Recta Numérica' },
  { id: 'jerarquia-operaciones', trackId: 'constructores', title: 'Jerarquía de Operaciones y Paréntesis' },
  { id: 'fracciones-operaciones', trackId: 'constructores', title: 'Operaciones Avanzadas con Fracciones' },
  { id: 'mcd-mcm-primos', trackId: 'constructores', title: 'M.C.D., m.c.m. y Factorización Prima' },
  { id: 'potencias-raices', trackId: 'constructores', title: 'Potencias, Raíces y Notación Científica' },
  { id: 'razones-porcentajes', trackId: 'constructores', title: 'Razones, Proporciones y Porcentajes' },
  { id: 'magnitudes-escalas', trackId: 'constructores', title: 'Unidades de Superficie, Volumen y Velocidad' },
  { id: 'angulos-poligonos-circulo', trackId: 'constructores', title: 'Ángulos en Polígonos y el Círculo (π)' },
  { id: 'lenguaje-algebraico', trackId: 'constructores', title: 'Lenguaje Algebraico y Expresiones con Letras' },
  { id: 'ecuaciones-balanza', trackId: 'constructores', title: 'Ecuaciones en Balanza' },
  { id: 'estadistica-graficos-eso', trackId: 'constructores', title: 'Estadística: Media, Mediana, Moda y Rango' },
  { id: 'azar-combinatoria-constructores', trackId: 'constructores', title: 'Combinatoria, Árboles y Probabilidad Básica' },
  { id: 'matematicas-financieras', trackId: 'constructores', title: 'Matemáticas Financieras: Presupuestos, Precio Unitario e Interés' },
  { id: 'logica-razonamiento', trackId: 'constructores', title: 'Lógica Matemática, Contraejemplos y Deducción' },
  { id: 'pensamiento-computacional', trackId: 'constructores', title: 'Pensamiento Computacional: Algoritmos, Bucles y Depuración' },
  { id: 'problemas-algebra-proporcion', trackId: 'constructores', title: 'Problemas de Álgebra y Proporcionalidad Inversa' },
  { id: 'polinomios-identidades', trackId: 'estrategas', title: 'Polinomios e Identidades Notables' },
  { id: 'sistemas-cuadraticas', trackId: 'estrategas', title: 'Sistemas 2×2 y Ecuaciones de 2º Grado' },
  { id: 'funciones-cartesiano', trackId: 'estrategas', title: 'Funciones y Plano Cartesiano' },
  { id: 'pitagoras-trigonometria', trackId: 'estrategas', title: 'Pitágoras y Trigonometría' },
  { id: 'geometria-3d-tales', trackId: 'estrategas', title: 'Teorema de Tales, Semejanza y Volúmenes 3D' },
  { id: 'probabilidad-estadistica', trackId: 'estrategas', title: 'Probabilidad y Estadística' },
  { id: 'problemas-modelizacion', trackId: 'estrategas', title: 'Problemas de Modelización Real' },
  { id: 'razones-recetas-tablas', trackId: 'exploradores', title: 'Razones, Recetas y Tablas de Proporcionalidad' },
  { id: 'tablas-graficas-cambio', trackId: 'exploradores', title: 'Tablas de Valores y Gráficas de Cambio' },
  { id: 'azar-sucesos-experimentos', trackId: 'exploradores', title: 'Azar Cotidiano: Seguro, Posible e Imposible' },
  { id: 'logica-visual-patrones', trackId: 'exploradores', title: 'Lógica Visual: Patrones, Clasificación y Deducción' },
  { id: 'dinero-ahorro-presupuesto', trackId: 'exploradores', title: 'Dinero Responsable, Ahorro y Presupuesto Escolar' },
  { id: 'algoritmos-bucles-pasos', trackId: 'exploradores', title: 'Algoritmos Cotidianos, Secuencias y Repeticiones' },
  { id: 'modelizacion-cotidiana-viajes', trackId: 'exploradores', title: 'Modelizar el Día a Día: Recetas, Viajes y Horarios' },
  { id: 'estimacion-calculo-aproximado', trackId: 'constructores', title: 'Estimación, Redondeo Estratégico y Cálculo Aproximado' },
  { id: 'graficas-reales-crecimiento', trackId: 'constructores', title: 'Gráficas Reales, Crecimiento y Dependencia entre Variables' },
  { id: 'criptografia-juegos-estrategia', trackId: 'constructores', title: 'Criptografía, Torres de Hanói y Estrategia Ganadora' },
  { id: 'modelos-ciencia-ecologia', trackId: 'constructores', title: 'Modelos Matemáticos en Ciencia, Consumo y Ecología' },
  { id: 'notacion-cientifica-magnitudes', trackId: 'estrategas', title: 'Notación Científica, Racionales y Grandes Magnitudes' },
  { id: 'calculo-mental-porcentajes-decimales', trackId: 'estrategas', title: 'Cálculo Mental con Porcentajes, Fracciones y Decimales' },
  { id: 'escalas-mapas-no-proporcional', trackId: 'estrategas', title: 'Proporcionalidad Inversa, Escalas y Casos No Proporcionales' },
  { id: 'graficos-enganosos-variabilidad', trackId: 'estrategas', title: 'Gráficos Engañosos, Variabilidad y Comparación Crítica' },
  { id: 'demostraciones-contraejemplos', trackId: 'estrategas', title: 'Demostraciones, Contraejemplos y Razonamiento Deductivo' },
  { id: 'estrategias-invariantes-problemas', trackId: 'estrategas', title: 'Estrategias Avanzadas: Casos Extremos e Invariantes' },
  { id: 'interes-compuesto-decisiones', trackId: 'estrategas', title: 'Interés Compuesto, Inflación, Impuestos y Decisiones' },
  { id: 'logica-booleana-algoritmos', trackId: 'estrategas', title: 'Lógica Booleana, Eficiencia Algorítmica y Complejidad' },
  { id: 'grafos-paradojas-olimpiada', trackId: 'estrategas', title: 'Teoría de Grafos, Paradojas y Retos de Olimpiada' },
  { id: 'trucos-calculo-magico', trackId: 'exploradores', title: 'Magia Numérica y Trucos de Detective' },
  { id: 'arquitectura-perimetros-planos', trackId: 'exploradores', title: 'Arquitectos de Planos, Áreas y Vallas' },
  { id: 'geometria-teselaciones-movimientos', trackId: 'constructores', title: 'Arte Geométrico: Traslaciones, Giros y Teselaciones' },
  { id: 'estrategia-juegos-decisiones', trackId: 'constructores', title: 'Teoría de Juegos, Probabilidad Justa y Trampas' },
];
