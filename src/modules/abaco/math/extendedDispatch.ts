import { Difficulty, TopicId } from './curriculum';
import { MathProblem, RngFn } from './problemCore';
import { generateAlgoritmosBuclesPasos, generateAzarSucesosExperimentos, generateCriptografiaJuegosEstrategia, generateDineroAhorroPresupuesto, generateEstimacionCalculoAproximado, generateGraficasRealesCrecimiento, generateLogicaVisualPatrones, generateModelizacionCotidianaViajes, generateModelosCienciaEcologia, generateNotacionCientificaMagnitudes, generateRazonesRecetasTablas, generateTablasGraficasCambio } from './extendedGeneratorsA';
import { generateArquitecturaPerimetrosPlanos, generateCalculoMentalPorcentajesDecimales, generateDemostracionesContraejemplos, generateEscalasMapasNoProporcional, generateEstrategiaJuegosDecisiones, generateEstrategiasInvariantesProblemas, generateGeometriaTeselacionesMovimientos, generateGraficosEnganososVariabilidad, generateGrafosParadojasOlimpiada, generateInteresCompuestoDecisiones, generateLogicaBooleanaAlgoritmos, generateTrucosCalculoMagico } from './extendedGeneratorsB';

export function generateExtendedProblem(
  topicId: TopicId,
  difficulty: Difficulty,
  rng: RngFn
): MathProblem | null {
  switch (topicId) {
    case 'razones-recetas-tablas':
      return generateRazonesRecetasTablas(difficulty, rng);
    case 'tablas-graficas-cambio':
      return generateTablasGraficasCambio(difficulty, rng);
    case 'azar-sucesos-experimentos':
      return generateAzarSucesosExperimentos(difficulty, rng);
    case 'logica-visual-patrones':
      return generateLogicaVisualPatrones(difficulty, rng);
    case 'dinero-ahorro-presupuesto':
      return generateDineroAhorroPresupuesto(difficulty, rng);
    case 'algoritmos-bucles-pasos':
      return generateAlgoritmosBuclesPasos(difficulty, rng);
    case 'modelizacion-cotidiana-viajes':
      return generateModelizacionCotidianaViajes(difficulty, rng);
    case 'estimacion-calculo-aproximado':
      return generateEstimacionCalculoAproximado(difficulty, rng);
    case 'graficas-reales-crecimiento':
      return generateGraficasRealesCrecimiento(difficulty, rng);
    case 'criptografia-juegos-estrategia':
      return generateCriptografiaJuegosEstrategia(difficulty, rng);
    case 'modelos-ciencia-ecologia':
      return generateModelosCienciaEcologia(difficulty, rng);
    case 'notacion-cientifica-magnitudes':
      return generateNotacionCientificaMagnitudes(difficulty, rng);
    case 'calculo-mental-porcentajes-decimales':
      return generateCalculoMentalPorcentajesDecimales(difficulty, rng);
    case 'escalas-mapas-no-proporcional':
      return generateEscalasMapasNoProporcional(difficulty, rng);
    case 'graficos-enganosos-variabilidad':
      return generateGraficosEnganososVariabilidad(difficulty, rng);
    case 'demostraciones-contraejemplos':
      return generateDemostracionesContraejemplos(difficulty, rng);
    case 'estrategias-invariantes-problemas':
      return generateEstrategiasInvariantesProblemas(difficulty, rng);
    case 'interes-compuesto-decisiones':
      return generateInteresCompuestoDecisiones(difficulty, rng);
    case 'logica-booleana-algoritmos':
      return generateLogicaBooleanaAlgoritmos(difficulty, rng);
    case 'grafos-paradojas-olimpiada':
      return generateGrafosParadojasOlimpiada(difficulty, rng);
    case 'trucos-calculo-magico':
      return generateTrucosCalculoMagico(difficulty, rng);
    case 'arquitectura-perimetros-planos':
      return generateArquitecturaPerimetrosPlanos(difficulty, rng);
    case 'geometria-teselaciones-movimientos':
      return generateGeometriaTeselacionesMovimientos(difficulty, rng);
    case 'estrategia-juegos-decisiones':
      return generateEstrategiaJuegosDecisiones(difficulty, rng);
    default:
      return null;
  }
}
