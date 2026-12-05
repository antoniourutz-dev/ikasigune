import { LabDefinition } from './curriculumTypes';

export const LABS: LabDefinition[] = [
  {
    id: 'tablas-multiplicar',
    title: 'Dojo de Tablas de Multiplicar',
    shortTitle: 'Tablas y áreas',
    recommendedAges: '8–10 años',
    recommendedTracks: ['exploradores'],
    branch: 'Números y cálculo',
    coveredTools: ['Multiplicación mediante áreas', 'Mapa pitagórico', 'Saltos numéricos'],
    summary:
      'Descubre los secretos de cada tabla en el Mapa Pitagórico, visualiza multiplicaciones como rectángulos de fichas y entrena con trucos mentales.',
    guidedInquiry: {
      hypothesisQuestion:
        'Antes de pulsar: si giras un rectángulo de 7 filas × 4 columnas para convertirlo en 4 filas × 7 columnas, ¿qué ocurre con el total de fichas?',
      hypothesisOptions: [
        'Cambia porque ahora hay menos filas',
        'Se mantiene exactamente igual (28 fichas)',
        'Aumenta en 3 fichas',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'Pulsa 7 × 4 en el Mapa Pitagórico y activa «Ver espejo conmutativo» para comparar ambos rectángulos.',
      conclusion:
        'La multiplicación es conmutativa (a × b = b × a): solo necesitas aprender la mitad de la tabla pitagórica porque el espejo te regala la otra mitad.',
    },
    missions: [
      {
        id: 'm-tables-mirror',
        prompt: 'Pulsa 7 × 8 en el Mapa Pitagórico y activa el espejo conmutativo para ver por qué 8 × 7 da exactamente las mismas 56 fichas.',
        goalHint: 'Fíjate en la regla del 7×8 = 56 ("5, 6, 7, 8") y en cómo al girar el rectángulo no cambia el total.',
      },
      {
        id: 'm-tables-ninja',
        prompt: 'Entra al Reto Ninja, selecciona las tablas difíciles (6, 7, 8 y 9) y consigue una racha de 5 aciertos seguidos.',
        goalHint: 'Si dudas en una multiplicación, usa el botón de truco mental para dividir el problema en ×5 + resto.',
      },
    ],
  },
  {
    id: 'base-diez-abaco',
    title: 'Bloques Base Diez, Ábaco y Reparto (División)',
    shortTitle: 'Base 10 y ábaco',
    recommendedAges: '8–11 años',
    recommendedTracks: ['exploradores', 'constructores'],
    branch: 'Sentido numérico · M01–M02',
    coveredTools: ['Bloques de base diez', 'Ábaco interactivo', 'Reparto y división con resto'],
    summary:
      'Construye números con placas de centenas, barras de decenas y cubos de unidades, desliza cuentas en un ábaco posicional y reparte fichas para comprender la división exacta y entera.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si tienes 10 barras de decenas (10 × 10) y las reagrupas, ¿qué pieza exacta de Base Diez forman?',
      hypothesisOptions: [
        '1 placa de Centena (100)',
        '10 cubitos de Unidad (10)',
        '1 cubo de Millar (1 000)',
      ],
      correctHypothesisIndex: 0,
      experimentStep:
        'En la pestaña Bloques Base Diez, añade decenas hasta llegar a 10 y pulsa «Reagrupar automáticamente» para ver el cambio de orden.',
      conclusion:
        'Nuestro sistema decimal es posicional en base 10: cada 10 unidades de un orden se transforman en 1 unidad del orden inmediatamente superior.',
    },
    missions: [
      {
        id: 'm-b10-build',
        prompt: 'Construye el número 347 en los Bloques Base Diez y comprueba su descomposición polinómica (300 + 40 + 7).',
        goalHint: 'Usa 3 centenas, 4 decenas y 7 unidades, o cambia las varillas del Ábaco.',
      },
      {
        id: 'm-div-rem',
        prompt: 'En la pestaña Reparto y División, reparte 29 fichas entre 4 cajas iguales y comprueba que D = d × c + r.',
        goalHint: 'Cada caja recibirá 7 fichas y sobrará exactamente 1 ficha de resto (29 = 4 × 7 + 1).',
      },
    ],
  },
  {
    id: 'fracciones-areas',
    title: 'Fracciones Visuales, Equivalencias y Modelo de Área',
    shortTitle: 'Fracciones y áreas',
    recommendedAges: '8–12 años',
    recommendedTracks: ['exploradores', 'constructores'],
    branch: 'Números · M04',
    coveredTools: ['Fracciones visuales', 'Fracciones equivalentes', 'Multiplicación mediante áreas'],
    summary:
      'Manipula barras de fracciones para comprobar equivalencias, conversiones a decimal y porcentaje, y descompón multiplicaciones en rectángulos visuales.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si multiplicas por 2 tanto el numerador como el denominador de 3/4 (obteniendo 6/8), ¿qué ocurre con el tamaño total de la barra pintada?',
      hypothesisOptions: [
        'La barra se hace el doble de larga',
        'La longitud pintada es idéntica, solo se corta en trozos más finos',
        'La barra se reduce a la mitad',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'Fija la barra A en 3/4 y ajusta la barra B a 6/8 para comprobar si ambas terminan en la misma línea vertical.',
      conclusion:
        'Multiplicar numerador y denominador por el mismo número no cambia el valor de la fracción: genera fracciones equivalentes.',
    },
    missions: [
      {
        id: 'm-frac-equiv',
        prompt: 'Encuentra una fracción con denominador 8 que mida exactamente lo mismo que 3/4.',
        goalHint: 'Fija la barra A en 3/4 y ajusta la barra B con denominador 8 hasta alinear ambas marcas.',
      },
      {
        id: 'm-area-split',
        prompt: 'En el modo Área, descompón 14 × 6 en (10 × 6) + (4 × 6) y verifica la suma total.',
        goalHint: 'Cambia a la pestaña Modelo de Área y desliza los factores hasta 14 y 6.',
      },
    ],
  },
  {
    id: 'reloj-angulos',
    title: 'Taller de Relojes, Ángulos y Giros',
    shortTitle: 'Reloj y ángulos',
    recommendedAges: '8–13 años',
    recommendedTracks: ['exploradores', 'constructores'],
    branch: 'Tiempo y geometría · M06–M08',
    coveredTools: ['Medición de ángulos', 'Reloj analógico', 'Giros y rumbos'],
    summary:
      'Mueve las agujas del reloj para superar misiones de viaje en el tiempo y gira el transportador interactivo para dominar ángulos y rumbos.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si dos ángulos juntos forman una línea recta perfecta (180°) y uno de ellos mide 65°, ¿cuánto medirá el otro?',
      hypothesisOptions: ['25° (lo que falta para 90°)', '115° (lo que falta para 180°)', '295° (lo que falta para 360°)'],
      correctHypothesisIndex: 1,
      experimentStep:
        'Abre el Transportador y coloca el brazo en 65° para observar cuánto queda hasta la marca llana de 180°.',
      conclusion:
        'Dos ángulos suplementarios siempre suman 180°, formando un ángulo llano.',
    },
    missions: [
      {
        id: 'm-clock-mission',
        prompt: 'Completa 2 misiones seguidas del Reloj Viajero ajustando exactamente la hora de llegada.',
        goalHint: 'Usa los botones rápidos (+15 min, +30 min, +1 h) para saltar hasta la hora exacta y pulsa Comprobar.',
      },
      {
        id: 'm-angle-radar',
        prompt: 'En el Transportador y Robot, supera una misión apuntando el radar exactamente al ángulo objetivo.',
        goalHint: 'Fíjate si el ángulo pedido es agudo (<90°), recto (90°) u obtuso (>90°) mientras deslizas el control.',
      },
    ],
  },
  {
    id: 'tangram-simetrias',
    title: 'Tangram, Simetrías y Transformaciones',
    shortTitle: 'Tangram y simetría',
    recommendedAges: '8–14 años',
    recommendedTracks: ['exploradores', 'constructores'],
    branch: 'Geometría plana · M06 y M17',
    coveredTools: ['Tangram interactivo', 'Simetrías axiales', 'Traslaciones y rotaciones', 'Constructor de polígonos'],
    summary:
      'Aplica traslaciones, rotaciones y simetrías a polígonos en el plano comprobando que conservan área y forma (congruencia), y arma figuras con piezas de Tangram.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si trasladas un triángulo 4 casillas a la derecha y luego lo reflejas respecto al eje vertical, ¿cambia su área o la longitud de sus lados?',
      hypothesisOptions: [
        'Sí, al reflejarlo se hace más estrecho',
        'No, las traslaciones, rotaciones y simetrías conservan exactamente forma y tamaño',
        'Solo cambia el perímetro, no el área',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'En el modo Simetrías y Transformaciones, activa la simetría vertical y rota la figura 90° comparando los lados y el área original vs transformada.',
      conclusion:
        'Traslaciones, rotaciones y simetrías son isometrías: producen figuras congruentes con idéntico perímetro y área.',
    },
    missions: [
      {
        id: 'm-sym-mirror',
        prompt: 'Refleja la figura respecto al eje vertical y comprueba cómo cambia el signo de cada coordenada x → −x.',
        goalHint: 'Pulsa «Simetría vertical (Eje Y)» y observa la tabla de vértices reflejados.',
      },
      {
        id: 'm-tangram-area',
        prompt: 'En la pestaña Tangram y Polígonos, arma un rompecabezas verificando que las 7 piezas siempre suman la misma área total (16 u²).',
        goalHint: 'Cambia entre las siluetas (Cuadrado, Casa, Cohete, Pez) y observa la conservación del área.',
      },
    ],
  },
  {
    id: 'mapa-coordenadas',
    title: 'Coordenadas Cartesianas y Estadística Interactiva',
    shortTitle: 'Coordenadas y datos',
    recommendedAges: '8–14 años',
    recommendedTracks: ['exploradores', 'constructores'],
    branch: 'Coordenadas y estadística · M07 y M11',
    coveredTools: ['Coordenadas cartesianas', 'Estadística interactiva', 'Media, mediana, moda y rango'],
    summary:
      'Encuentra cofres ocultos haciendo clic en coordenadas (x, y) con radar caliente/frío y nivela torres de datos para ver cómo cambian la media, la mediana y la moda.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si en un conjunto de 5 notas [6, 7, 7, 8, 9] subes solo la nota más alta de 9 a 20, ¿qué medida cambia mucho y cuál permanece intacta?',
      hypothesisOptions: [
        'Cambian igual la media y la mediana',
        'La media sube bastante, pero la mediana (el dato central 7) no cambia nada',
        'La mediana sube y la media no cambia',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'Abre «Taller de Estadística en Vivo», sube al máximo una sola torre y observa la línea discontinua de Media frente a la Mediana central.',
      conclusion:
        'La media es sensible a valores extremos (atípicos), mientras que la mediana es resistente porque solo depende de la posición central ordenada.',
    },
    missions: [
      {
        id: 'm-treasure-dig',
        prompt: 'En la Caza del Tesoro, encuentra 2 cofres usando las pistas de coordenadas (x, y) y el radar de distancia.',
        goalHint: 'Recuerda siempre: primero caminas por el pasillo horizontal (x) y después subes en el ascensor vertical (y).',
      },
      {
        id: 'm-stats-balance',
        prompt: 'En el Taller de Estadística, ajusta las 5 torres de datos para lograr exactamente una media de 8.',
        goalHint: 'Para que 5 torres tengan media 8, la suma total de sus alturas debe ser 5 × 8 = 40.',
      },
    ],
  },
  {
    id: 'escalera-unidades',
    title: 'Escalera de Unidades, Magnitudes y Escalas',
    shortTitle: 'Escalera de unidades',
    recommendedAges: '8–14 años',
    recommendedTracks: ['exploradores', 'constructores'],
    branch: 'Medida · M08',
    coveredTools: ['Sistema métrico decimal', 'Conversión de unidades', 'Superficie (×100) y tiempo'],
    summary:
      'Visualiza cada peldaño del sistema métrico decimal (longitud, masa, capacidad, superficie ×100 y tiempo) para convertir unidades sin dudar.',
    guidedInquiry: {
      hypothesisQuestion:
        'En unidades de longitud bajar 1 peldaño (de m a dm) multiplica por 10. ¿Por cuánto multiplica bajar 1 peldaño en SUPERFICIE (de m² a dm²)?',
      hypothesisOptions: ['También por 10', 'Por 100 (10 × 10 cuadraditos)', 'Por 1 000'],
      correctHypothesisIndex: 1,
      experimentStep:
        'Selecciona la magnitud «Superficie (m²)», fija 1 m² y baja un peldaño hasta dm² para comprobar el salto.',
      conclusion:
        'Al tener dos dimensiones (largo y ancho), un cuadrado de 10 dm × 10 dm contiene 100 dm²: cada peldaño de área vale ×100 o ÷100.',
    },
    missions: [
      {
        id: 'm-unit-km',
        prompt: 'En Longitud, convierte 2,5 km a metros bajando 3 peldaños y comprueba el factor ×1000.',
        goalHint: 'Selecciona km como origen, m como destino y escribe 2.5 en el valor inicial.',
      },
      {
        id: 'm-unit-area',
        prompt: 'Cambia a Superficie (m²) y comprueba cuántos cm² caben exactamente en 1 m².',
        goalHint: 'En áreas cada peldaño multiplica por 100: bajar 2 peldaños (m² → dm² → cm²) multiplica por 10 000.',
      },
    ],
  },
  {
    id: 'maquina-operaciones',
    title: 'Fábrica de Operaciones, Patrones y Algoritmos',
    shortTitle: 'Fábrica y patrones',
    recommendedAges: '9–13 años',
    recommendedTracks: ['exploradores', 'constructores'],
    branch: 'Cálculo, álgebra y código · M02, M09 y M16',
    coveredTools: ['Jerarquía PEMDAS paso a paso', 'Máquina de funciones y patrones', 'Algoritmos entrada → salida'],
    summary:
      'Desactiva trampas de jerarquía haciendo clic en la operación con pase VIP y descubre la regla algebraica secreta oculta dentro de la máquina numérica.',
    guidedInquiry: {
      hypothesisQuestion:
        'En la expresión 4 + 3 × 5, ¿por qué da 19 en vez de 35?',
      hypothesisOptions: [
        'Porque la multiplicación (3 × 5) equivale a repetir 5 tres veces y tiene prioridad sobre la suma',
        'Porque siempre se opera de derecha a izquierda',
        'Porque el 4 no se suma nunca',
      ],
      correctHypothesisIndex: 0,
      experimentStep:
        'Prueba en «Detective PEMDAS» tocar primero el producto antes que la suma y observa cómo la expresión se contrae sin errores.',
      conclusion:
        'La jerarquía de operaciones (paréntesis → potencias → productos/divisiones → sumas/restas) garantiza que todo el mundo obtenga el mismo resultado.',
    },
    missions: [
      {
        id: 'm-pemdas-click',
        prompt: 'En Detective PEMDAS, resuelve 2 expresiones combinadas tocando siempre la operación prioritaria en orden.',
        goalHint: 'Recuerda el orden VIP: paréntesis primero, luego potencias, después × / ÷ y por último + / −.',
      },
      {
        id: 'm-mystery-machine',
        prompt: 'En la Máquina Misteriosa, prueba 3 números de entrada y adivina la regla matemática secreta.',
        goalHint: 'Introduce 1, 2 y 3 en la tolva y observa cuánto crece la salida cada vez que la entrada sube 1.',
      },
    ],
  },
  {
    id: 'recta-proporciones',
    title: 'Recta Numérica, Decimales, Proporcionalidad y Porcentajes',
    shortTitle: 'Recta y proporciones',
    recommendedAges: '10–14 años',
    recommendedTracks: ['exploradores', 'constructores'],
    branch: 'Enteros, proporcionalidad y % · M01, M04 y M05',
    coveredTools: ['Recta numérica', 'Proporcionalidad directa', 'Decimales y porcentajes'],
    summary:
      'Visualiza saltos positivos y negativos sobre la recta numérica y mezcla cantidades proporcionales observando fracciones, decimales y porcentajes en tiempo real.',
    guidedInquiry: {
      hypothesisQuestion:
        'En el mezclador proporcional, si tienes 2 partes azules y 6 neutras (25% azul) y DUPLICAS ambas cantidades a 4 y 12, ¿qué pasa con el porcentaje azul?',
      hypothesisOptions: [
        'Se duplica al 50%',
        'Permanece exactamente en el 25%',
        'Baja al 12,5%',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'Cambia a «Mezclador Proporcional», prueba (2, 6) y luego sube a (4, 12) observando la razón y el porcentaje.',
      conclusion:
        'Multiplicar ambas magnitudes de una razón por el mismo factor k conserva intacta la proporción y el porcentaje.',
    },
    missions: [
      {
        id: 'm-recta-zero',
        prompt: 'Empieza en −4 y elige un salto que te haga aterrizar exactamente en +3.',
        goalHint: 'Ajusta el punto inicial en −4 y mueve el desplazamiento hasta +7.',
      },
      {
        id: 'm-ratio-25',
        prompt: 'En Mezclador Proporcional, logra una concentración exacta del 25% de pigmento azul.',
        goalHint: 'Usa 1 parte azul por cada 3 partes neutras (1 de 4 en total).',
      },
    ],
  },
  {
    id: 'balanza-algebra',
    title: 'Balanza Algebraica',
    shortTitle: 'Balanza algebraica',
    recommendedAges: '10–14 años',
    recommendedTracks: ['exploradores', 'constructores', 'estrategas'],
    branch: 'Pensamiento algebraico · M09',
    coveredTools: ['Balanza algebraica', 'Equivalencias e igualdades', 'Despeje paso a paso'],
    summary:
      'Despeja la incógnita x aplicando la misma operación en ambos platos para conservar el equilibrio matemático sin memorizar trucos mecánicos.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si una balanza equilibrada muestra 2x + 4 = 14 y quitas 4 pesas del plato izquierdo, ¿qué debes hacer en el plato derecho para no romper la igualdad?',
      hypothesisOptions: [
        'Sumar 4 pesas al plato derecho',
        'Quitar también 4 pesas del plato derecho (quedando 2x = 10)',
        'No hacer nada en el plato derecho',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'Usa los controles de la Balanza Algebraica para restar unidades en ambos platos a la vez y después dividir ambos platos entre el número de cajas x.',
      conclusion:
        'Una ecuación es una igualdad en equilibrio: toda operación que apliques en un miembro debes aplicarla exactamente igual en el otro.',
    },
    missions: [
      {
        id: 'm-scale-solve',
        prompt: 'Aísla una sola caja x en el plato izquierdo para descubrir su valor oculto.',
        goalHint: 'Primero elimina las pesas sueltas restando en ambos lados; luego divide entre el número de cajas x.',
      },
    ],
  },
  {
    id: 'potencias-polinomios',
    title: 'Potencias, Factorización Prima e Identidades Notables',
    shortTitle: 'Potencias y factores',
    recommendedAges: '10–16 años',
    recommendedTracks: ['exploradores', 'constructores', 'estrategas'],
    branch: 'Aritmética y álgebra · M02 y M09',
    coveredTools: ['Descomposición factorial', 'Potencias visuales', 'Demostración geométrica (a+b)²'],
    summary:
      'Demuestra geométricamente por qué (a + b)² = a² + 2ab + b² y descompón cualquier número en sus bloques primos indivisibles.',
    guidedInquiry: {
      hypothesisQuestion:
        'Mucha gente cree que (a + b)² es igual a a² + b². Al dibujar un cuadrado de lado (a + b), ¿qué piezas faltan si solo cuentas a² y b²?',
      hypothesisOptions: [
        'No falta nada, es exacto',
        'Faltan DOS rectángulos de área a·b (en total +2ab)',
        'Falta un cuadrado pequeño de área a·b',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'Fija a = 5 y b = 3 en la identidad visual y comprueba las 4 áreas coloreadas dentro del cuadrado de 8 × 8 = 64.',
      conclusion:
        'Geométricamente (a + b)² se compone de 4 piezas: a² + b² más dos rectángulos iguales ab, por eso siempre vale a² + 2ab + b².',
    },
    missions: [
      {
        id: 'm-ident-sq',
        prompt: 'En Identidad (a+b)², fija a = 5 y b = 3 para comprobar que 8² = 25 + 30 + 9 = 64.',
        goalHint: 'Observa las dos piezas rectangulares a·b de color ámbar que juntas forman 2ab = 30.',
      },
      {
        id: 'm-prime-72',
        prompt: 'En Factorización Prima, selecciona el número 72 y lee su descomposición en potencias de 2 y 3.',
        goalHint: 'Cambia a la pestaña Factorización Prima y desliza el valor hasta 72 (2³ × 3²).',
      },
    ],
  },
  {
    id: 'pitagoras-geoplano',
    title: 'Geoplano, Perímetros, Áreas y Teorema de Pitágoras',
    shortTitle: 'Geoplano y Pitágoras',
    recommendedAges: '9–16 años',
    recommendedTracks: ['exploradores', 'constructores', 'estrategas'],
    branch: 'Geometría plana · M06',
    coveredTools: ['Geoplano', 'Perímetros y áreas', 'Teorema de Pitágoras visual'],
    summary:
      'Ajusta los catetos de un triángulo rectángulo sobre el geoplano y comprueba visualmente cómo a² + b² = c², junto a su área, perímetro y razones trigonométricas.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si los catetos de un triángulo rectángulo miden a = 3 y b = 4, el área de sus cuadrados suma 9 + 16 = 25. ¿Cuánto mide la hipotenusa c?',
      hypothesisOptions: ['25 unidades', '7 unidades (3 + 4)', '5 unidades (porque 5² = 25)'],
      correctHypothesisIndex: 2,
      experimentStep:
        'Desliza a = 3 y b = 4 en el Geoplano y verifica los tres cuadrados coloreados y la medida de c.',
      conclusion:
        'El Teorema de Pitágoras relaciona áreas (a² + b² = c²): para hallar la longitud c debes calcular la raíz cuadrada de la suma.',
    },
    missions: [
      {
        id: 'm-pyth-triple',
        prompt: 'Construye la terna pitagórica clásica donde la hipotenusa c sea un número entero igual a 5.',
        goalHint: 'Coloca los catetos en a = 3 y b = 4 (9 + 16 = 25 = 5²).',
      },
      {
        id: 'm-pyth-45',
        prompt: 'Haz que los dos ángulos agudos midan exactamente 45° cada uno.',
        goalHint: 'Iguala la longitud de ambos catetos (a = b) para que tan(α) = 1.',
      },
    ],
  },
  {
    id: 'cuerpos-3d-volumen',
    title: 'Cuerpos 3D, Desarrollos Planos y Volúmenes',
    shortTitle: 'Cuerpos 3D y volumen',
    recommendedAges: '9–16 años',
    recommendedTracks: ['exploradores', 'constructores', 'estrategas'],
    branch: 'Geometría espacial · M07',
    coveredTools: ['Volúmenes 3D', 'Desarrollo plano plegable', 'Fórmula de Euler (C + V − A = 2)'],
    summary:
      'Pliega y despliega en directo desarrollos planos de cubos, prismas, pirámides y cilindros, verifica la fórmula de Euler y calcula superficies y volúmenes manipulando dimensiones.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si duplicas el largo, el ancho Y el alto de un prisma rectangular (×2 cada arista), ¿cuántas veces aumenta su volumen?',
      hypothesisOptions: [
        'El doble (×2)',
        'Cuatro veces (×4)',
        'Ocho veces (2 × 2 × 2 = ×8)',
      ],
      correctHypothesisIndex: 2,
      experimentStep:
        'Elige el Prisma Rectangular con 2×2×2 (volumen 8 u³) y luego cambia todas sus aristas a 4×4×4 para comprobar el nuevo volumen.',
      conclusion:
        'El volumen depende de 3 dimensiones (largo × ancho × alto): escalar una figura por k multiplica su superficie por k² y su volumen por k³.',
    },
    missions: [
      {
        id: 'm-3d-unfold',
        prompt: 'Desliza el control de Plegado al 0% en el Cubo y cuenta las 6 caras cuadradas de su desarrollo plano.',
        goalHint: 'Mueve el deslizador «Desarrollo plano ↔ Cuerpo 3D» hasta 0% y luego pliégalo hasta 100%.',
      },
      {
        id: 'm-3d-euler',
        prompt: 'Compara Cubo, Prisma Triangular y Pirámide Cuadrangular para verificar que Caras + Vértices − Aristas siempre da 2.',
        goalHint: 'Cambia de cuerpo geométrico y revisa la tarjeta en vivo de la fórmula de Euler.',
      },
    ],
  },
  {
    id: 'graficador-funciones',
    title: 'Graficador de Funciones',
    shortTitle: 'Funciones',
    recommendedAges: '12–16 años',
    recommendedTracks: ['constructores', 'estrategas'],
    branch: 'Funciones y gráficas · M10',
    coveredTools: ['Funciones lineales y cuadráticas', 'Tablas de valores', 'Pendiente e intersecciones'],
    summary:
      'Explora cómo los coeficientes transforman rectas (y = mx + b) y parábolas (y = ax² + bx + c) en tiempo real sobre el plano cartesiano.',
    guidedInquiry: {
      hypothesisQuestion:
        'En una recta y = mx + b, si cambias el parámetro m de positivo (+2) a negativo (−2) manteniendo b = 1, ¿qué le sucede a la recta?',
      hypothesisOptions: [
        'Sube más arriba pero sigue creciendo',
        'Pasa de ser creciente a decreciente girando sobre el punto (0, 1)',
        'Se convierte en una línea horizontal',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'En modo Lineal, fija b = 1 y desliza la pendiente m desde +2 hasta −2 observando qué punto del eje Y permanece fijo.',
      conclusion:
        'La pendiente m controla inclinación y crecimiento (m > 0 sube, m < 0 baja), mientras que b fija el corte con el eje Y en (0, b).',
    },
    missions: [
      {
        id: 'm-func-desc',
        prompt: 'Crea una recta decreciente que cruce el eje Y en +2 y el eje X en +1.',
        goalHint: 'En modo Lineal, configura pendiente m = −2 y ordenada b = 2.',
      },
      {
        id: 'm-func-parab',
        prompt: 'En modo Cuadrática, construye una parábola que corte al eje X en x = −2 y x = 2.',
        goalHint: 'Ajusta a = 1, b = 0 y c = −4 para obtener y = x² − 4.',
      },
    ],
  },
  {
    id: 'simulador-probabilidad',
    title: 'Simulador de Probabilidad y Azar',
    shortTitle: 'Probabilidad',
    recommendedAges: '10–16 años',
    recommendedTracks: ['exploradores', 'constructores', 'estrategas'],
    branch: 'Probabilidad y combinatoria · M12',
    coveredTools: ['Probabilidad mediante simulaciones', 'Frecuencia experimental vs teórica', 'Ley de los Grandes Números'],
    summary:
      'Diseña tu propia ruleta y ejecuta hasta 100 lanzamientos para comprobar cómo la frecuencia experimental converge a la probabilidad teórica.',
    guidedInquiry: {
      hypothesisQuestion:
        'Si una ruleta tiene un 50% de color Cobalto, ¿cuándo es más probable que el porcentaje real esté muy cerca del 50%: tras 5 giros o tras 200 giros?',
      hypothesisOptions: [
        'Tras 5 giros porque hay menos margen de error',
        'Tras 200 giros (Ley de los Grandes Números)',
        'Es exactamente igual con 5 que con 200',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'Ajusta Cobalto al 50%, pulsa primero 5 giros individuales y luego pulsa «Girar ×100» dos veces comparando la barra experimental con la línea teórica.',
      conclusion:
        'A mayor número de repeticiones de un experimento aleatorio, más se estabiliza la frecuencia relativa alrededor de la probabilidad teórica.',
    },
    missions: [
      {
        id: 'm-prob-lln',
        prompt: 'Configura el sector Cobalto al 50% y ejecuta 100 giros para ver cuánto se acerca la frecuencia real al 50%.',
        goalHint: 'Ajusta los sectores para que Cobalto tenga la mitad del total y pulsa "Girar ×100".',
      },
    ],
  },
  {
    id: 'finanzas-optimizacion',
    title: 'Presupuestos, Compras, Escalas y Optimización',
    shortTitle: 'Finanzas y optimización',
    recommendedAges: '10–16 años',
    recommendedTracks: ['exploradores', 'constructores', 'estrategas'],
    branch: 'Finanzas, escalas y modelización · M05, M15 y M18',
    coveredTools: ['Presupuestos y compras', 'Precio por unidad e interés', 'Escalas y mapas', 'Optimización matemática'],
    summary:
      'Gestiona un presupuesto real comparando precios por unidad y descuentos, calcula distancias reales con escalas 1:N y descubre qué rectángulo encierra máxima área con un perímetro fijo.',
    guidedInquiry: {
      hypothesisQuestion:
        'Tienes exactamente 24 metros de valla para cercar un huerto rectangular. ¿Qué forma encierra la MAYOR superficie posible?',
      hypothesisOptions: [
        'Un rectángulo muy largo y estrecho (11 m × 1 m)',
        'Un cuadrado perfecto (6 m × 6 m = 36 m²)',
        'Todos los rectángulos de perímetro 24 m tienen la misma área',
      ],
      correctHypothesisIndex: 1,
      experimentStep:
        'Abre la pestaña «Optimización de Área», desliza el ancho desde 1 m hasta 11 m con perímetro fijo de 24 m y observa la gráfica del área.',
      conclusion:
        'Entre todos los rectángulos con igual perímetro, el cuadrado siempre maximiza el área: ¡optimizar consiste en encontrar el mejor valor posible bajo una restricción!',
    },
    missions: [
      {
        id: 'm-fin-budget',
        prompt: 'En Presupuestos y Compras, arma una cesta con un límite de 30 € dejando al menos un 20% de ahorro.',
        goalHint: 'Ajusta cantidades, aplica un cupón de descuento y comprueba que el saldo ahorrado supere 6 €.',
      },
      {
        id: 'm-opt-max',
        prompt: 'En Optimización, halla las dimensiones exactas que maximizan el área con 32 m de valla.',
        goalHint: 'Prueba un cuadrado: 32 ÷ 4 = 8 m de lado → área máxima de 64 m².',
      },
    ],
  },
];
