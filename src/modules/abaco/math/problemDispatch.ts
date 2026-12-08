import { AgeTrackId, Difficulty, TopicId, getTopicsForTrack } from './curriculum';
import { generateExtendedProblem } from './extendedProblemGenerators';
import { MathProblem, RngFn } from './problemCore';
import { generateAngulosPoligonosCirculo, generateAzarCombinatoria, generateCalculoMentalEstrategias, generateCoordenadasMapas, generateCuerposEspaciales, generateEstadisticaEso, generateLenguajeAlgebraico, generateLogicaRazonamiento, generateMatematicasFinancieras, generateMatematicasRecreativas, generateNumerosRomanosPosicional, generatePensamientoComputacional, generateTablasMultiplicar } from './topicGeneratorsC';
import { generateAngulosSimetria, generateFraccionesOperaciones, generateFunciones, generateGeometria3DTales, generateGraficosDatos, generateJerarquiaOperaciones, generatePitagoras, generatePolinomios, generateProbabilidad, generateProblemasAlgebraProporcion, generateProblemasModelizacion, generateRelojTiempo, generateSistemasCuadraticas } from './topicGeneratorsB';
import { generateAritmetica, generateDecimales, generateEcuaciones, generateEnteros, generateFracciones, generateGeometria, generateMagnitudesEscalas, generateMcdMcm, generateMedidasUnidades, generateMultiplosDivisores, generatePotenciasRaices, generateProblemasCotidianos, generateRazones } from './topicGeneratorsA';

export function generateProblem(
  topicId: TopicId,
  difficulty: Difficulty,
  rng: RngFn = Math.random
): MathProblem {
  switch (topicId) {
    case 'tablas-multiplicar':
      return generateTablasMultiplicar(difficulty, rng);
    case 'calculo-mental-estrategias':
      return generateCalculoMentalEstrategias(difficulty, rng);
    case 'aritmetica-visual':
      return generateAritmetica(difficulty, rng);
    case 'numeros-romanos-posicional':
      return generateNumerosRomanosPosicional(difficulty, rng);
    case 'fracciones-porciones':
      return generateFracciones(difficulty, rng);
    case 'decimales-dinero':
      return generateDecimales(difficulty, rng);
    case 'medidas-unidades':
      return generateMedidasUnidades(difficulty, rng);
    case 'reloj-tiempo':
      return generateRelojTiempo(difficulty, rng);
    case 'multiplos-divisores':
      return generateMultiplosDivisores(difficulty, rng);
    case 'geometria-poligonos':
      return generateGeometria(difficulty, rng);
    case 'angulos-simetria':
      return generateAngulosSimetria(difficulty, rng);
    case 'cuerpos-espaciales-desarrollos':
      return generateCuerposEspaciales(difficulty, rng);
    case 'coordenadas-mapas-primaria':
      return generateCoordenadasMapas(difficulty, rng);
    case 'graficos-datos-primaria':
      return generateGraficosDatos(difficulty, rng);
    case 'matematicas-recreativas':
      return generateMatematicasRecreativas(difficulty, rng);
    case 'problemas-cotidianos':
      return generateProblemasCotidianos(difficulty, rng);
    case 'enteros-recta':
      return generateEnteros(difficulty, rng);
    case 'jerarquia-operaciones':
      return generateJerarquiaOperaciones(difficulty, rng);
    case 'fracciones-operaciones':
      return generateFraccionesOperaciones(difficulty, rng);
    case 'mcd-mcm-primos':
      return generateMcdMcm(difficulty, rng);
    case 'potencias-raices':
      return generatePotenciasRaices(difficulty, rng);
    case 'razones-porcentajes':
      return generateRazones(difficulty, rng);
    case 'matematicas-financieras':
      return generateMatematicasFinancieras(difficulty, rng);
    case 'magnitudes-escalas':
      return generateMagnitudesEscalas(difficulty, rng);
    case 'angulos-poligonos-circulo':
      return generateAngulosPoligonosCirculo(difficulty, rng);
    case 'lenguaje-algebraico':
      return generateLenguajeAlgebraico(difficulty, rng);
    case 'ecuaciones-balanza':
      return generateEcuaciones(difficulty, rng);
    case 'estadistica-graficos-eso':
      return generateEstadisticaEso(difficulty, rng);
    case 'azar-combinatoria-constructores':
      return generateAzarCombinatoria(difficulty, rng);
    case 'logica-razonamiento':
      return generateLogicaRazonamiento(difficulty, rng);
    case 'pensamiento-computacional':
      return generatePensamientoComputacional(difficulty, rng);
    case 'problemas-algebra-proporcion':
      return generateProblemasAlgebraProporcion(difficulty, rng);
    case 'polinomios-identidades':
      return generatePolinomios(difficulty, rng);
    case 'sistemas-cuadraticas':
      return generateSistemasCuadraticas(difficulty, rng);
    case 'funciones-cartesiano':
      return generateFunciones(difficulty, rng);
    case 'pitagoras-trigonometria':
      return generatePitagoras(difficulty, rng);
    case 'geometria-3d-tales':
      return generateGeometria3DTales(difficulty, rng);
    case 'probabilidad-estadistica':
      return generateProbabilidad(difficulty, rng);
    case 'problemas-modelizacion':
      return generateProblemasModelizacion(difficulty, rng);
    default: {
      const extended = generateExtendedProblem(topicId, difficulty, rng);
      if (extended) return extended;
      return generateAritmetica(difficulty, rng);
    }
  }
}

export function generateArcadeProblem(
  trackId: AgeTrackId,
  roundIndex: number,
  rng: RngFn = Math.random
): MathProblem {
  const topics = getTopicsForTrack(trackId);
  const chosenTopic = topics[Math.floor(rng() * topics.length)];
  const difficulty: Difficulty =
    roundIndex < 3 ? 'inicial' : roundIndex < 7 ? 'intermedio' : 'desafio';
  return generateProblem(chosenTopic.id, difficulty, rng);
}

export function generateTablesArcadeProblem(
  roundIndex: number,
  rng: RngFn = Math.random
): MathProblem {
  const difficulty: Difficulty =
    roundIndex < 3 ? 'inicial' : roundIndex < 8 ? 'intermedio' : 'desafio';
  return generateTablasMultiplicar(difficulty, rng);
}

export function generateMentalMathStrategyProblem(
  roundIndex: number,
  rng: RngFn = Math.random
): MathProblem {
  const difficulty: Difficulty =
    roundIndex < 3 ? 'inicial' : roundIndex < 7 ? 'intermedio' : 'desafio';
  const mentalTopics: TopicId[] = [
    'calculo-mental-estrategias',
    'estimacion-calculo-aproximado',
    'calculo-mental-porcentajes-decimales',
  ];
  const chosen = mentalTopics[roundIndex % mentalTopics.length];
  return generateProblem(chosen, difficulty, rng);
}
