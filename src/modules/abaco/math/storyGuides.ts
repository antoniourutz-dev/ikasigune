import { TopicId } from './curriculum';

export interface TopicStoryGuide {
  metaphorTitle: string;
  metaphorStory: string;
  mentalTrick: string;
  commonTrap: string;
  microChallenge: {
    question: string;
    options: [string, string];
    correctIndex: 0 | 1;
    why: string;
  };
}

export const TOPIC_STORY_GUIDES: Record<TopicId, TopicStoryGuide> = {
  // ===================== EXPLORADORES (8–10 años) =====================
  'tablas-multiplicar': {
    metaphorTitle: 'El superpoder del atajo (¡y el truco del espejo!)',
    metaphorStory:
      'Mucha gente cree que las tablas son 100 operaciones para memorizar, ¡pero es mentira! Como 4 × 7 es lo mismo que 7 × 4 (solo giras el rectángulo de fichas), cuando aprendes la mitad de la tabla, el espejo te regala la otra mitad gratis.',
    mentalTrick: 'En la tabla del 9, baja 1 al número para las decenas y busca cuánto falta para 9 en las unidades (9 × 7 → 6 y 3 = 63). ¡Y recuerda 5-6-7-8 → 56 = 7 × 8!',
    commonTrap: 'Confundir multiplicar con sumar: 6 × 3 significa sumar 6 tres veces (6 + 6 + 6 = 18), nunca 6 + 3 = 9.',
    microChallenge: {
      question: 'Si ya sabes que 7 × 5 = 35, ¿cómo sacas 7 × 6 sin empezar desde cero?',
      options: ['Sumo un 7 más: 35 + 7 = 42', 'Sumo un 6 más: 35 + 6 = 41'],
      correctIndex: 0,
      why: '¡Exacto! 7 × 6 es tener un grupo más de 7 que 7 × 5: 35 + 7 = 42.',
    },
  },
  'aritmetica-visual': {
    metaphorTitle: 'El truco del rompecabezas de rectángulos',
    metaphorStory:
      'Multiplicar 7 × 14 de golpe parece una montaña, pero si partes el 14 en dos bloques amigos (10 y 4), solo tienes dos mini-rectángulos súper fáciles: 7 × 10 = 70 y 7 × 4 = 28.',
    mentalTrick: 'Para multiplicar por 5, multiplica por 10 y parte por la mitad (ej. 18 × 5 → 180 ÷ 2 = 90).',
    commonTrap: 'Olvidar multiplicar el número de fuera por los DOS trozos dentro del paréntesis.',
    microChallenge: {
      question: '¿Cómo partirías 6 × 13 para hacerlo mentalmente en 2 segundos?',
      options: ['(6 × 10) + (6 × 3) = 60 + 18', '(6 × 10) + 3 = 63'],
      correctIndex: 0,
      why: '¡Exacto! El 6 multiplica tanto a las decenas (10) como a las unidades (3), dando 78.',
    },
  },
  'numeros-romanos-posicional': {
    metaphorTitle: 'El código secreto de los emperadores romanos',
    metaphorStory:
      'Los romanos usaban 7 letras como monedas de oro: I(1), V(5), X(10), L(50), C(100), D(500) y M(1000). Si una moneda pequeña está a la DERECHA de una grande, se suman (VI = 6). Si se cuela a la IZQUIERDA, ¡le resta valor (IV = 4)!',
    mentalTrick: 'Para redondear a la centena más cercana, mira las decenas: si es 5 o más (50..99) sube al siguiente piso; si es menos de 5 (00..49) quédate en el piso actual.',
    commonTrap: 'Escribir IIII o XXXX: en el código romano una letra nunca puede repetirse más de 3 veces seguidas (4 es IV y 40 es XL).',
    microChallenge: {
      question: '¿Qué número se esconde en el código romano XLII?',
      options: ['42 (XL = 50 − 10 = 40, más II = 2)', '62 (50 + 10 + 2)'],
      correctIndex: 0,
      why: '¡Bien descifrado! Como la X (10) está a la izquierda de la L (50), resta: 50 − 10 = 40, y con II suma 42.',
    },
  },
  'fracciones-porciones': {
    metaphorTitle: 'La pizzería de los cortes justos',
    metaphorStory:
      'El número de abajo (denominador) es el tamaño de las porciones: cuantas más partes cortes, más pequeñas son. El número de arriba (numerador) son las porciones que te sirves en el plato.',
    mentalTrick: 'Si el numerador es exactamente la mitad del denominador (3/6, 4/8, 5/10), la fracción siempre vale 1/2.',
    commonTrap: 'Creer que 1/5 es más grande que 1/3 porque 5 > 3. ¡Repartir una pizza entre 5 deja trozos más pequeños que entre 3!',
    microChallenge: {
      question: '¿Qué porción de pizza es más grande: 1/4 o 1/8?',
      options: ['1/4 (cuatro trozos grandes)', '1/8 (ocho trozos pequeños)'],
      correctIndex: 0,
      why: 'Al dividir entre menos personas, cada trozo mide el doble: 1/4 = 2/8.',
    },
  },
  'decimales-dinero': {
    metaphorTitle: 'La fila india de las comas',
    metaphorStory:
      'Imagina monedas de 1 €, monedas de 10 céntimos (décimas) y de 1 céntimo (centésimas). Al sumar o restar, cada moneda debe ir en su propia columna: ¡la coma decimal es el muro que alinea todo!',
    mentalTrick: 'Cuando veas 3,4 y quieras sumarlo con 1,25, añade un cero invisible al final (3,40 + 1,25) para ver los céntimos claros.',
    commonTrap: 'Pensar que 2,45 es mayor que 2,7 porque 45 > 7. En realidad 2,7 = 2,70, que es mayor que 2,45.',
    microChallenge: {
      question: '¿Qué precio es más barato: 4,6 € o 4,55 €?',
      options: ['4,55 € (4 € y 55 céntimos)', '4,6 € (4 € y 6 céntimos)'],
      correctIndex: 0,
      why: '¡Buen ojo! 4,6 € son 4,60 € (60 céntimos), así que 4,55 € es 5 céntimos más barato.',
    },
  },
  'medidas-unidades': {
    metaphorTitle: 'El tobogán de los ceros',
    metaphorStory:
      'La escalera métrica funciona como un tobogán: bajar peldaños es fácil y te hace ganar ceros (×10 cada salto); subir cuesta esfuerzo y te quita ceros o mueve la coma a la izquierda (÷10 cada salto).',
    mentalTrick: 'Cuenta con los dedos los saltos entre peldaños (de km a m hay 3 saltos: hm, dam, m → ×1000).',
    commonTrap: 'Confundir el tiempo con el sistema métrico: en el reloj no saltamos de 10 en 10, ¡sino de 60 en 60!',
    microChallenge: {
      question: 'Para pasar de metros (m) a centímetros (cm), ¿subes o bajas en la escalera?',
      options: ['Bajo 2 peldaños (×100)', 'Subo 2 peldaños (÷100)'],
      correctIndex: 0,
      why: 'Un centímetro es más pequeño que un metro, así que caben 100 cm dentro de cada metro.',
    },
  },
  'reloj-tiempo': {
    metaphorTitle: 'La carrera de las dos agujas',
    metaphorStory:
      'La aguja corta camina tranquila visitando 12 estaciones (las horas), mientras la aguja larga corre 60 pasos rápidos en cada vuelta (los minutos). Cada número del reloj vale 5 minutos para la aguja larga.',
    mentalTrick: 'Para sumar minutos (ej. 14:40 + 35 min), salta primero hasta la hora en punto (+20 min → 15:00) y luego suma lo que sobra (+15 min → 15:15).',
    commonTrap: 'Creer que 1,5 horas son 1 hora y 50 minutos. ¡Media hora son 30 minutos, no 50!',
    microChallenge: {
      question: 'Si son las 16:45 y faltan 25 minutos para cenar, ¿a qué hora cenamos?',
      options: ['A las 17:10', 'A las 16:70'],
      correctIndex: 0,
      why: '¡Genial! Con 15 minutos llegamos a las 17:00 y los 10 minutos restantes nos llevan a las 17:10.',
    },
  },
  'multiplos-divisores': {
    metaphorTitle: 'Las cajas exactas sin sobras',
    metaphorStory:
      'Los múltiplos son los saltos de rana de un número (la tabla de multiplicar infinita). Los divisores son los tamaños de caja en los que puedes repartir un número sin que quede ni una ficha suelta.',
    mentalTrick: '¿Es divisible entre 3? Suma sus cifras: si la suma está en la tabla del 3 (ej. 42 → 4+2=6), ¡sí se puede dividir exacto!',
    commonTrap: 'Confundir múltiplo con divisor: los múltiplos son iguales o mayores que el número; los divisores son iguales o menores.',
    microChallenge: {
      question: '¿Cuál de estos números es un divisor exacto de 24?',
      options: ['6 (porque 24 ÷ 6 = 4 exacto)', '48 (porque es el doble de 24)'],
      correctIndex: 0,
      why: '6 divide a 24 sin dejar resto; 48 es un múltiplo de 24, no un divisor.',
    },
  },
  'geometria-poligonos': {
    metaphorTitle: 'La valla y el césped del jardín',
    metaphorStory:
      'El perímetro es la valla que rodea el jardín (se mide sumando los lados en cm o m). El área es el césped que cubre todo el suelo de dentro (se mide contando cuadraditos en cm² o m²).',
    mentalTrick: 'Todo triángulo es exactamente la mitad de un rectángulo con su misma base y altura: por eso siempre dividimos entre 2.',
    commonTrap: 'Calcular el perímetro multiplicando base × altura, o olvidar dividir entre 2 al calcular el área de un triángulo.',
    microChallenge: {
      question: 'Si quieres poner una cinta alrededor de un marco de fotos, ¿qué necesitas calcular?',
      options: ['El perímetro (el borde)', 'El área (la superficie interior)'],
      correctIndex: 0,
      why: '¡Correcto! La cinta rodea los bordes, así que sumamos los 4 lados del marco.',
    },
  },
  'angulos-simetria': {
    metaphorTitle: 'El compás del pirata y la puerta',
    metaphorStory:
      'Un ángulo mide cuánto abres una puerta, sin importar si la puerta es gigante o diminuta. Una esquina de cuaderno es un ángulo recto (90°), abrirla plana es 180° y dar una vuelta entera en monopatín es 360°.',
    mentalTrick: 'Usa la esquina de una hoja de papel como detector de 90°: si cabe más pequeño es agudo; si se abre más grande es obtuso.',
    commonTrap: 'Pensar que un ángulo con lados más largos mide más grados. ¡Los grados solo miden la abertura!',
    microChallenge: {
      question: 'Si un robot gira media vuelta completa (dándose la vuelta), ¿cuántos grados giró?',
      options: ['180° (ángulo llano)', '90° (ángulo recto)'],
      correctIndex: 0,
      why: 'Media vuelta equivale a 2 giros de 90°, es decir, 180° exactos.',
    },
  },
  'coordenadas-mapas-primaria': {
    metaphorTitle: 'Primero el pasillo, después el ascensor',
    metaphorStory:
      'Cuando entras a un hotel en busca de un tesoro en (4, 6), primero caminas por el pasillo horizontal hasta la puerta 4 (eje X) y después subes en ascensor hasta la planta 6 (eje Y). ¡Nunca puedes subir al ascensor antes de llegar a él!',
    mentalTrick: 'Piensa en el orden del abecedario: la X va antes que la Y, así que (horizontal, vertical) siempre va en ese orden.',
    commonTrap: 'Intercambiar los dos números: (2, 5) y (5, 2) son dos islas completamente distintas en el mapa.',
    microChallenge: {
      question: 'Estás en (2, 3) y caminas 3 pasos al Este (derecha) y 2 al Norte (arriba). ¿Dónde llegas?',
      options: ['Al punto (5, 5)', 'Al punto (4, 6)'],
      correctIndex: 0,
      why: '¡Rumbo perfecto! Este suma a la X (2 + 3 = 5) y Norte suma a la Y (3 + 2 = 5).',
    },
  },
  'graficos-datos-primaria': {
    metaphorTitle: 'El reparto justo de torres de Lego',
    metaphorStory:
      'Un gráfico de barras convierte números en torres fáciles de comparar a simple vista. Y la media aritmética es el juego del reparto justo: nivelar todas las torres pasando bloques de las altas a las bajas hasta que midan igual.',
    mentalTrick: 'Para hallar la media rápido: suma todos los datos y reparte el total entre cuántos datos había.',
    commonTrap: 'Confundir la moda (el dato que más se repite) con la media (el promedio nivelado).',
    microChallenge: {
      question: 'Si tienes tres torres de 4, 6 y 8 bloques y las igualas todas, ¿cuántos bloques tendrá cada torre?',
      options: ['6 bloques (la media)', '18 bloques (la suma total)'],
      correctIndex: 0,
      why: '¡Exacto! Le pasas 2 bloques de la torre de 8 a la de 4 y las tres quedan en 6.',
    },
  },
  'problemas-cotidianos': {
    metaphorTitle: 'El método del detective Pólya',
    metaphorStory:
      'Antes de tocar un solo número, un buen detective responde 3 preguntas: ¿Qué pistas me dan? ¿Qué me piden averiguar? ¿Qué operación conecta mis pistas con la pregunta?',
    mentalTrick: 'Subraya la pregunta final y haz un dibujo rápido con barras; tu cerebro ve la operación al instante.',
    commonTrap: 'Hacer solo el primer paso de un problema de 2 pasos y olvidar restar el cambio o sumar la segunda parte.',
    microChallenge: {
      question: 'Si compras 3 entradas a 8 € y pagas con 30 €, ¿qué debes calcular PRIMERO?',
      options: ['Cuánto cuestan las 3 entradas (3 × 8)', 'Restar 30 − 8 directamente'],
      correctIndex: 0,
      why: 'Primero averiguas el gasto total (24 €) y en el segundo paso calculas el cambio (30 − 24 = 6 €).',
    },
  },

  // ===================== CONSTRUCTORES (11–13 años) =====================
  'enteros-recta': {
    metaphorTitle: 'El ascensor del rascacielos submarino',
    metaphorStory:
      'El 0 es la planta calle. Los números positivos suben a las nubes y los negativos bajan al acuario subterráneo. Restar un número negativo (− (−4)) es como soltar 4 bolsas de arena de un globo: ¡al quitar peso, subes +4!',
    mentalTrick: 'Dos signos iguales juntos (++ o −−) siempre empujan hacia lo positivo (+). Dos signos distintos (+− o −+) empujan hacia lo negativo (−).',
    commonTrap: 'Pensar que −8 es mayor que −3 porque 8 > 3. ¡En el termómetro, −3 °C es más cálido (mayor) que −8 °C!',
    microChallenge: {
      question: 'Si estás en el sótano −4 y subes 7 pisos, ¿en qué planta terminas?',
      options: ['En la planta +3', 'En el sótano −11'],
      correctIndex: 0,
      why: 'Subes 4 pisos para llegar a la calle (0) y aún te quedan 3 pisos más hasta el +3.',
    },
  },
  'jerarquia-operaciones': {
    metaphorTitle: 'El orden VIP de la cocina matemática',
    metaphorStory:
      'Las operaciones tienen pase VIP para no crear caos: 1º Paréntesis (sala VIP), 2º Potencias y raíces (modo turbo), 3º Multiplicaciones y divisiones (de izquierda a derecha), 4º Sumas y restas (el postre final).',
    mentalTrick: 'Rodea mentalmente las multiplicaciones con un círculo invisible antes de sumar nada: en 5 + 3 × 4 ves 5 + (12) = 17.',
    commonTrap: 'Leer de izquierda a derecha sin respetar prioridades: hacer 5 + 3 = 8 y luego 8 × 4 = 32 es la trampa más famosa de Internet.',
    microChallenge: {
      question: 'En la expresión 10 − 2 × 3, ¿qué operación tiene pase VIP primero?',
      options: ['La multiplicación (2 × 3 = 6)', 'La resta (10 − 2 = 8)'],
      correctIndex: 0,
      why: '¡Bravo! Primero multiplicamos 2 × 3 = 6 y después restamos 10 − 6 = 4.',
    },
  },
  'fracciones-operaciones': {
    metaphorTitle: 'Traducir al mismo idioma (y el truco del espejo)',
    metaphorStory:
      'Para sumar o restar fracciones necesitas el mismo denominador (hablar el mismo idioma). Pero multiplicar es súper directo: arriba con arriba y abajo con abajo. Y dividir es multiplicar por la segunda fracción dada la vuelta como en un espejo.',
    mentalTrick: 'Para calcular "los 3/5 de 40", divide primero (40 ÷ 5 = 8) y luego multiplica (8 × 3 = 24): manejas números mucho más pequeños.',
    commonTrap: 'Sumar denominadores con denominadores (1/2 + 1/2 NO es 2/4, ¡dos mitades hacen 2/2 = 1 entero!).',
    microChallenge: {
      question: '¿Cuánto es 2/3 × 3/4 sin complicarte?',
      options: ['6/12 = 1/2 (multiplicar en línea)', '8/9 (multiplicar en cruz)'],
      correctIndex: 0,
      why: 'En multiplicación se opera en línea (2×3 arriba, 3×4 abajo). En cruz solo se usa al dividir.',
    },
  },
  'mcd-mcm-primos': {
    metaphorTitle: 'Faros sincronizados vs. Corte sin desperdicio',
    metaphorStory:
      'Todo número tiene un ADN único hecho de números primos. Con ese ADN, el m.c.m. predice cuándo volverán a parpadear juntos dos faros; el M.C.D. halla el trozo más grande para cortar dos cuerdas sin que sobre nada.',
    mentalTrick: 'M.C.D. = solo los primos comunes al menor exponente. m.c.m. = todos los primos (comunes y no comunes) al mayor exponente.',
    commonTrap: 'Usar M.C.D. cuando el problema pregunta cuándo vuelven a coincidir dos autobuses (coincidir en el futuro siempre pide un múltiplo → m.c.m.).',
    microChallenge: {
      question: 'Un tren pasa cada 6 min y otro cada 8 min. Si salen juntos ahora, ¿qué calculas para saber cuándo vuelven a coincidir?',
      options: ['El m.c.m.(6, 8) = 24 min', 'El M.C.D.(6, 8) = 2 min'],
      correctIndex: 0,
      why: 'Buscamos un tiempo futuro múltiplo de ambos horarios: a los 24 minutos coinciden de nuevo.',
    },
  },
  'potencias-raices': {
    metaphorTitle: 'El botón de multiplicación turbo',
    metaphorStory:
      'Una potencia 2⁵ es un atajo para no escribir 2 × 2 × 2 × 2 × 2. Y la raíz cuadrada √36 es su máquina del tiempo inversa: te pregunta «¿qué lado debe tener un cuadrado para que su área sea 36?».',
    mentalTrick: 'Al multiplicar potencias de la misma base, los exponentes se SUMAN (2³ · 2⁴ = 2⁷); al dividir, se RESTAN.',
    commonTrap: 'Calcular 3⁴ como 3 × 4 = 12. ¡Error! 3⁴ significa multiplicar el 3 cuatro veces: 3 × 3 × 3 × 3 = 81.',
    microChallenge: {
      question: '¿Cuánto vale 2³ + 3²?',
      options: ['8 + 9 = 17', '6 + 6 = 12'],
      correctIndex: 0,
      why: '2³ = 2×2×2 = 8 y 3² = 3×3 = 9; juntos suman 17.',
    },
  },
  'razones-porcentajes': {
    metaphorTitle: 'El truco del 10% mágico',
    metaphorStory:
      'Un porcentaje no es ningún misterio: "25%" solo significa "25 de cada 100". Si aprendes a calcular el 10% (correr la coma un lugar) y el 50% (la mitad), puedes construir casi cualquier descuento en tu cabeza.',
    mentalTrick: '¿Quieres el 15% de 80 €? Saca el 10% (8 €), luego la mitad que es el 5% (4 €), y súmalos: 8 + 4 = 12 €.',
    commonTrap: 'En un problema de "precio final con 20% de descuento", dar como respuesta el descuento (12 €) en lugar de restárselo al precio original.',
    microChallenge: {
      question: 'Un videojuego de 60 € tiene un 25% de descuento. ¿Cuánto ahorras?',
      options: ['15 € (la cuarta parte de 60)', '25 € (se resta 25 directamente)'],
      correctIndex: 0,
      why: '25% equivale siempre a dividir entre 4: 60 ÷ 4 = 15 € de ahorro (pagarías 45 €).',
    },
  },
  'magnitudes-escalas': {
    metaphorTitle: 'Saltos dobles en 2D y la regla del 3,6',
    metaphorStory:
      'Un cuadrado de 1 m × 1 m tiene 10 dm de largo y 10 dm de ancho: ¡caben 10 × 10 = 100 dm²! Por eso en superficies cada peldaño vale ×100. Y para pasar velocidades de km/h a m/s, recuerda la constante mágica: ÷ 3,6.',
    mentalTrick: 'Memoriza un ancla: 36 km/h = 10 m/s. Así sabrás al vuelo que 72 km/h = 20 m/s y 108 km/h = 30 m/s.',
    commonTrap: 'Pasar de m² a cm² multiplicando por 100 en lugar de por 10 000 (son 2 peldaños × 2 ceros por peldaño = 4 ceros).',
    microChallenge: {
      question: 'Un coche circula a 72 km/h. ¿Cuántos metros avanza en 1 segundo?',
      options: ['20 m/s (72 ÷ 3,6)', '720 m/s'],
      correctIndex: 0,
      why: '¡Exacto! Dividir entre 3,6 transforma km/h directamente a metros por segundo.',
    },
  },
  'angulos-poligonos-circulo': {
    metaphorTitle: 'El secreto de los 180° y el número π',
    metaphorStory:
      'Si recortas las 3 esquinas de cualquier triángulo del mundo y las juntas, SIEMPRE forman una línea recta de 180°. Y en cualquier círculo, el borde mide siempre un poco más de 3 veces su diámetro: exactamente π ≈ 3,14.',
    mentalTrick: 'Para cualquier polígono de n lados, córtalo desde un vértice en (n − 2) triángulos: sus ángulos siempre suman (n − 2) × 180°.',
    commonTrap: 'Confundir radio (del centro al borde) con diámetro (de borde a borde): recuerda que el diámetro es el doble del radio (d = 2r).',
    microChallenge: {
      question: 'En un triángulo dos ángulos miden 50° y 60°. ¿Cuánto mide el tercer ángulo?',
      options: ['70° (porque 50 + 60 + 70 = 180°)', '90°'],
      correctIndex: 0,
      why: 'La suma interior de todo triángulo es 180°: 180 − 110 = 70°.',
    },
  },
  'lenguaje-algebraico': {
    metaphorTitle: 'El traductor secreto Español ↔ Álgebra',
    metaphorStory:
      'Imagina que la letra x es una mochila misteriosa que puede guardar cualquier número. Solo puedes juntar mochilas con mochilas (3x + 2x = 5x), pero nunca mezclarlas con monedas sueltas (5x + 4 se queda así).',
    mentalTrick: 'Lee la frase como una receta: "el doble" = 2x, "la mitad" = x/2, "el siguiente número" = x + 1, "hace 4 años" = x − 4.',
    commonTrap: 'Sumar 3x + 2 y escribir 5x. ¡Cuidado! El 2 no lleva x, así que son cosas distintas y no se pueden fusionar.',
    microChallenge: {
      question: 'Si simplificas la expresión 5x + 3 + 2x − 1, ¿qué queda?',
      options: ['7x + 2', '9x'],
      correctIndex: 0,
      why: '¡Exacto! Juntamos las x con las x (5x + 2x = 7x) y los números sueltos aparte (3 − 1 = 2).',
    },
  },
  'ecuaciones-balanza': {
    metaphorTitle: 'El detective de la caja misteriosa',
    metaphorStory:
      'Una ecuación es una balanza perfectamente equilibrada con cajas cerradas llamadas x. Tu misión es dejar una sola caja x en un plato haciendo siempre exactamente lo mismo en ambos lados para no romper el equilibrio.',
    mentalTrick: 'Al despejar ax + b = c, quita primero lo que está más lejos de la x (el término +b) y al final divide entre el coeficiente a.',
    commonTrap: 'Cambiar un término de lado sin invertir su operación (si estaba sumando +5, al despejar se resta −5 en ambos lados).',
    microChallenge: {
      question: 'En 3x + 4 = 19, ¿cuál es el primer paso más limpio para equilibrar la balanza?',
      options: ['Restar 4 en ambos lados (3x = 15)', 'Dividir 19 entre 3 primero'],
      correctIndex: 0,
      why: 'Quitar las 4 pesas sueltas deja 3x = 15, y al repartir en 3 grupos descubres x = 5.',
    },
  },
  'estadistica-graficos-eso': {
    metaphorTitle: 'La fila de estaturas y el intruso gigante',
    metaphorStory:
      'La MEDIA es repartir todo a partes iguales; la MEDIANA es poner los datos en fila de menor a mayor y señalar al que queda justo en medio; la MODA es el que más se repite; y el RANGO es la distancia del más bajo al más alto.',
    mentalTrick: '¡Truco de examen! Antes de buscar la mediana, ORDENA siempre los números de pequeño a grande; si no los ordenas, caerás en la trampa.',
    commonTrap: 'Tomar el número del centro de una lista desordenada como si fuera la mediana.',
    microChallenge: {
      question: '¿Cuál es la mediana de los datos desordenados: 9, 2, 7, 4, 15?',
      options: ['7 (al ordenar: 2, 4, 7, 9, 15)', '7,4 (la media)'],
      correctIndex: 0,
      why: '¡Muy bien! Ordenados quedan 2, 4, [7], 9, 15: el valor justo en el centro es 7.',
    },
  },
  'azar-combinatoria-constructores': {
    metaphorTitle: 'El armario infinito y el árbol de caminos',
    metaphorStory:
      'Si tienes 3 camisetas y 4 pantalones, no sumes 3 + 4: ¡cada camiseta abre 4 ramas distintas en un árbol! Por eso el total de conjuntos se MULTIPLICA (3 × 4 = 12). Y en probabilidad, cuentas cuántas ramas ganan entre todas las posibles.',
    mentalTrick: 'Cuando eliges una cosa Y luego otra (camiseta Y pantalón Y gorra), las opciones siempre se multiplican.',
    commonTrap: 'Sumar las opciones en lugar de multiplicarlas (creer que 3 sabores y 2 toppings dan 5 helados en vez de 6).',
    microChallenge: {
      question: 'Una heladería tiene 4 sabores y 3 toppings distintos. ¿Cuántos helados de 1 sabor + 1 topping puedes crear?',
      options: ['12 helados (4 × 3)', '7 helados (4 + 3)'],
      correctIndex: 0,
      why: 'Cada uno de los 4 sabores puede combinarse con 3 toppings: 4 × 3 = 12 combinaciones.',
    },
  },
  'problemas-algebra-proporcion': {
    metaphorTitle: '¿Más es más, o más es menos?',
    metaphorStory:
      'En la vida real hay dos bailes proporcionales: en la directa, el doble de entradas cuesta el doble. En la inversa, el doble de pintores tarda la MITAD de horas: aquí lo que permanece constante es el producto (x · y = k).',
    mentalTrick: 'Pregúntate siempre antes de operar: «Si duplico la primera cantidad, ¿la respuesta debería ser más grande o más pequeña?»',
    commonTrap: 'Usar regla de tres directa cuando más trabajadores deberían tardar menos tiempo.',
    microChallenge: {
      question: '4 robots tardan 6 horas en montar un pedido. ¿Cuánto tardarán 8 robots al mismo ritmo?',
      options: ['3 horas (el doble de robots → mitad de tiempo)', '12 horas'],
      correctIndex: 0,
      why: '¡Proporcionalidad inversa! El trabajo total es 4 × 6 = 24 horas-robot; entre 8 robots son 3 horas.',
    },
  },

  // ===================== ESTRATEGAS (14–16 años) =====================
  'polinomios-identidades': {
    metaphorTitle: 'El cuadrado con cuatro habitaciones',
    metaphorStory:
      'Elevar (a + b)² es calcular el área de un cuadrado de lado a + b. Al cortarlo, salen 4 piezas: un cuadrado a², un cuadrado b² y DOS rectángulos iguales a·b que juntos forman el famoso 2ab.',
    mentalTrick: 'Usa (a+b)(a−b) = a² − b² para cálculos mentales pro: 21 × 19 = (20+1)(20−1) = 400 − 1 = 399.',
    commonTrap: 'Escribir (a + b)² = a² + b² y matar al pobre término central 2ab.',
    microChallenge: {
      question: '¿Cuánto vale (x + 4)² expandido completamente?',
      options: ['x² + 8x + 16', 'x² + 16'],
      correctIndex: 0,
      why: 'El doble producto 2 · x · 4 = 8x completa el desarrollo exacto.',
    },
  },
  'sistemas-cuadraticas': {
    metaphorTitle: 'El punto de encuentro de dos caminos',
    metaphorStory:
      'Resolver un sistema 2×2 es encontrar la única coordenada (x, y) donde se cruzan dos rectas. Y resolver ax² + bx + c = 0 es encontrar dónde una parábola aterriza exactamente sobre el eje horizontal.',
    mentalTrick: 'Si en un sistema ves +y arriba y −y abajo, ¡suma ambas ecuaciones directamente! La y desaparece en 1 segundo.',
    commonTrap: 'Olvidar el signo negativo en −b dentro de la fórmula cuadrática cuando b ya era negativo.',
    microChallenge: {
      question: 'Si x + y = 10 y x − y = 4, ¿qué pasa si sumas las dos ecuaciones?',
      options: ['2x = 14 ⇒ x = 7', '2y = 14 ⇒ y = 7'],
      correctIndex: 0,
      why: 'Las y se cancelan (+y − y = 0), dejando 2x = 14 → x = 7 y por tanto y = 3.',
    },
  },
  'funciones-cartesiano': {
    metaphorTitle: 'La pendiente es la rampa; b es la altura de salida',
    metaphorStory:
      'En y = mx + b, la b te dice en qué piso arranca la línea al cruzar el eje vertical, y la m es cuánto subes (o bajas si es negativa) por cada paso que das a la derecha.',
    mentalTrick: 'Para el vértice de una parábola y = ax² + bx + c, usa siempre xᵥ = −b / (2a): ahí está el punto más alto o más bajo.',
    commonTrap: 'Invertir la fórmula de la pendiente calculando Δx / Δy en vez de subida entre avance (Δy / Δx).',
    microChallenge: {
      question: 'En la recta y = −3x + 5, ¿la recta sube o baja al avanzar hacia la derecha?',
      options: ['Baja 3 unidades por cada paso (pendiente negativa)', 'Sube 5 unidades por cada paso'],
      correctIndex: 0,
      why: 'La pendiente es m = −3 (decreciente); el +5 solo indica que corta al eje Y en (0, 5).',
    },
  },
  'pitagoras-trigonometria': {
    metaphorTitle: 'Tres cuadrados que encajan a la perfección',
    metaphorStory:
      'Pitágoras descubrió que si construyes un cuadrado sobre cada lado de un triángulo rectángulo, el agua que cabe en los dos cuadrados pequeños llena exactamente el cuadrado gigante de la hipotenusa.',
    mentalTrick: 'Memoriza la regla SOH-CAH-TOA: Seno = Opuesto/Hipotenusa, Coseno = Adyacente/Hipotenusa, Tangente = Opuesto/Adyacente.',
    commonTrap: 'Sumar a² + b² cuando la incógnita es un cateto en vez de la hipotenusa (para un cateto debes RESTAR c² − b²).',
    microChallenge: {
      question: '¿Cuál es siempre el lado más largo de un triángulo rectángulo?',
      options: ['La hipotenusa (frente al ángulo de 90°)', 'El cateto vertical'],
      correctIndex: 0,
      why: 'La hipotenusa siempre se opone al ángulo recto y satisface c = √(a² + b²).',
    },
  },
  'geometria-3d-tales': {
    metaphorTitle: 'Rebanadas apiladas y sombras gemelas',
    metaphorStory:
      'El volumen de un prisma o cilindro es tan simple como calcular el área de una sola rebanada de la base y multiplicarla por la altura de la pila. Y el Teorema de Tales usa los rayos paralelos del sol para medir árboles gigantes comparando sombras.',
    mentalTrick: 'Cuando escalas una figura por un factor k, sus longitudes se multiplican por k, sus áreas por k² y sus volúmenes por k³.',
    commonTrap: 'Usar el diámetro en lugar del radio dentro de π·r²·h al calcular el volumen de un cilindro.',
    microChallenge: {
      question: 'Si duplicas todas las aristas de un cubo (×2), ¿cuánto crece su volumen?',
      options: ['8 veces (2³ = 8)', '2 veces'],
      correctIndex: 0,
      why: 'Al duplicar largo, ancho y alto a la vez, caben 2 × 2 × 2 = 8 cubos pequeños dentro.',
    },
  },
  'probabilidad-estadistica': {
    metaphorTitle: 'El radar del azar honesto',
    metaphorStory:
      'La probabilidad mide qué fracción de todos los resultados posibles juega a tu favor. En pocos intentos el azar parece caprichoso, pero tras cientos de giros la realidad siempre abraza a la teoría.',
    mentalTrick: 'A veces es más fácil calcular la probabilidad de que NO ocurra y restársela a 1: P(A) = 1 − P(no A).',
    commonTrap: 'Creer que si una moneda salió 4 veces cara, la 5ª tiene «más probabilidad» de salir cruz (los lanzamientos son independientes).',
    microChallenge: {
      question: 'Si la probabilidad de lluvia es 3/10, ¿cuál es la probabilidad de que NO llueva?',
      options: ['7/10 (el complemento hasta 1)', '3/7'],
      correctIndex: 0,
      why: 'Un suceso y su contrario siempre suman 1 entero: 1 − 3/10 = 7/10.',
    },
  },
  'calculo-mental-estrategias': {
    metaphorTitle: 'El taller de atajos sin prisas (¡adiós al estrés!)',
    metaphorStory:
      'Calcular bien en la cabeza no consiste en correr contra un reloj, sino en transformar números incómodos en números amigos. Si tienes 49 + 27, le regalas 1 al 49 para hacerlo 50 y el 27 baja a 26: ¡50 + 26 = 76 al instante!',
    mentalTrick: 'Truco de doble y mitad: en una multiplicación puedes dividir un número entre 2 y duplicar el otro sin cambiar el resultado (18 × 5 = 9 × 10 = 90).',
    commonTrap: 'Sumar 1 a un número para redondearlo y olvidar restárselo después (o quitarle 1 al otro sumando).',
    microChallenge: {
      question: '¿Qué atajo convierte 24 × 5 en una cuenta instantánea?',
      options: ['Mitad y doble: 12 × 10 = 120', 'Redondear 24 a 20 y multiplicar 20 × 5'],
      correctIndex: 0,
      why: '¡Exacto! Dividir 24 ÷ 2 = 12 y multiplicar 5 × 2 = 10 conserva el mismo producto: 120.',
    },
  },
  'cuerpos-espaciales-desarrollos': {
    metaphorTitle: 'Cajas de cartón que se despliegan en plano',
    metaphorStory:
      'Todo cuerpo 3D de caras planas (poliedro) puede abrirse con unas tijeras imaginarias hasta quedar plano como una plantilla de cartón. Y pase lo que pase, en cualquier poliedro cerrado se cumple la magia de Euler: Caras + Vértices − Aristas = 2.',
    mentalTrick: 'Prisma = 2 bases iguales + paredes rectangulares. Pirámide = 1 base + triángulos que se abrazan en la punta.',
    commonTrap: 'Confundir el número de caras de un cubo (6) con sus aristas (12) o sus vértices (8).',
    microChallenge: {
      question: 'En un cubo hay 6 caras y 8 vértices. Según Euler (C + V − A = 2), ¿cuántas aristas tiene?',
      options: ['12 aristas (6 + 8 − 12 = 2)', '10 aristas'],
      correctIndex: 0,
      why: '¡Genial! 6 + 8 = 14, y 14 − 12 = 2. Puedes contarlas: 4 arriba, 4 abajo y 4 columnas verticales.',
    },
  },
  'matematicas-recreativas': {
    metaphorTitle: 'El club secreto de enigmas, espirales y códigos',
    metaphorStory:
      'Las matemáticas no son solo cuentas del cole: están en las espirales de los girasoles (Fibonacci: 1, 1, 2, 3, 5, 8, 13...), en los mensajes secretos del emperador César y en los cuadrados mágicos donde todas las filas y diagonales suman lo mismo.',
    mentalTrick: 'En un cuadrado mágico 3×3 con números del 1 al 9, el 5 siempre vive en el centro y la constante mágica es 15.',
    commonTrap: 'Probar números a ciegas en un acertijo en vez de buscar primero la regla invariante.',
    microChallenge: {
      question: 'En la sucesión de Fibonacci (1, 1, 2, 3, 5, 8, 13...), ¿qué número sigue al 13?',
      options: ['21 (porque 8 + 13 = 21)', '19 (porque sube de 6 en 6)'],
      correctIndex: 0,
      why: '¡Correcto! Cada número de Fibonacci nace sumando los dos anteriores: 8 + 13 = 21.',
    },
  },
  'matematicas-financieras': {
    metaphorTitle: 'Tu brújula para comprar y ahorrar con cabeza',
    metaphorStory:
      'En los supermercados los envases tienen tamaños distintos para confundirnos. El precio por unidad es tu lupa de rayos X: divides el precio total entre la cantidad y descubres al instante qué oferta ahorra dinero de verdad.',
    mentalTrick: 'Para calcular un interés simple anual I = C · r · t, halla primero el interés de 1 año y multiplícalo por los años.',
    commonTrap: 'Pensar que un envase más grande es siempre más barato por unidad sin dividir precio ÷ cantidad.',
    microChallenge: {
      question: '¿Qué sale más económico: 4 zumos por 2,40 € o 6 zumos por 3,30 €?',
      options: ['6 zumos por 3,30 € (0,55 €/ud frente a 0,60 €/ud)', '4 zumos por 2,40 € porque pagas menos en total'],
      correctIndex: 0,
      why: '¡Exacto! 3,30 ÷ 6 = 0,55 € por zumo, más barato que 2,40 ÷ 4 = 0,60 €.',
    },
  },
  'logica-razonamiento': {
    metaphorTitle: 'El poder destructor de UN solo contraejemplo',
    metaphorStory:
      'En matemáticas, comprobar 100 casos no basta para demostrar que algo ocurre "siempre", pero encontrar UN solo caso donde falla (un contraejemplo) derrumba la afirmación al instante como una ficha de dominó.',
    mentalTrick: 'Para poner a prueba una frase universal, intenta romperla con casos especiales: 0, 1, 2 (único primo par) y negativos.',
    commonTrap: 'Creer que «si llueve el suelo está mojado» significa lo mismo que «si el suelo está mojado entonces llovió».',
    microChallenge: {
      question: 'Alguien dice: «Todos los números primos son impares». ¿Qué contraejemplo lo refuta?',
      options: ['El número 2 (es primo y es par)', 'El número 9 (es impar)'],
      correctIndex: 0,
      why: '¡Impecable! El 2 solo se divide entre 1 y 2, así que es primo y demuestra que la frase es falsa.',
    },
  },
  'pensamiento-computacional': {
    metaphorTitle: 'Pensar como el arquitecto de un robot',
    metaphorStory:
      'Un ordenador no adivina nada: sigue tu algoritmo línea a línea. Con solo tres piezas —secuencias, decisiones SI/SINO y bucles REPETIR— puedes resolver problemas gigantes y cazar bugs (errores) haciendo una tabla de seguimiento.',
    mentalTrick: 'Cuando un bucle cambia una variable varias veces, anota el valor al final de cada vuelta (Vuelta 1, Vuelta 2...) para no perderte.',
    commonTrap: 'Confundir la asignación informática «x = x + 3» (súmale 3 al valor actual de x) con una ecuación imposible.',
    microChallenge: {
      question: 'Si x empieza en 3 y repites 2 veces «x = x × 2», ¿qué valor queda al final?',
      options: ['12 (vuelta 1: 6 → vuelta 2: 12)', '9 (3 × 2 + 3)'],
      correctIndex: 0,
      why: '¡Exacto! Tras la 1ª vuelta x vale 6, y en la 2ª vuelta se duplica de nuevo a 12.',
    },
  },
  'problemas-modelizacion': {
    metaphorTitle: 'El traductor del mundo real a ecuaciones',
    metaphorStory:
      'Modelizar es ponerse unas gafas matemáticas para ver la fórmula escondida detrás de un cohete, un tren o una cuenta bancaria. El secreto profesional: comprueba las unidades antes de calcular e interpreta el resultado al terminar.',
    mentalTrick: 'En interés compuesto, cada año multiplicas por (1 + r) acumulado sobre el saldo nuevo, no sumando siempre el mismo interés inicial.',
    commonTrap: 'Multiplicar km/h por minutos sin convertir antes los minutos a horas.',
    microChallenge: {
      question: 'Un coche viaja a 80 km/h durante 30 minutos. ¿Qué distancia recorre?',
      options: ['40 km (30 min = 0,5 h)', '2 400 km (80 × 30)'],
      correctIndex: 0,
      why: '¡Coherencia de unidades primero! 30 min es media hora, así que 80 × 0,5 = 40 km.',
    },
  },
  'razones-recetas-tablas': {
    metaphorTitle: 'El chef que escala recetas con superpoderes',
    metaphorStory:
      'Si una receta de tortitas para 2 personas pide 100 g de harina, encontrar cuánto necesita 1 persona (50 g) es tu llave maestra: con el valor unitario puedes cocinar para 3, 7 o 100 invitados sin fallar.',
    mentalTrick: 'Pasa siempre por el 1: divide para saber cuánto corresponde a 1 unidad y multiplica luego por la cantidad nueva.',
    commonTrap: 'Sumar el mismo número arriba y abajo en vez de multiplicar (si doblas los invitados, multiplicas por 2, no sumas 2).',
    microChallenge: {
      question: 'Si 3 cuadernos cuestan 6 €, ¿cuánto cuestan 5 cuadernos iguales?',
      options: ['10 € (cada uno cuesta 2 €)', '8 € (sumando 2 €)'],
      correctIndex: 0,
      why: '¡Exacto! 1 cuaderno cuesta 6 ÷ 3 = 2 €, así que 5 cuadernos cuestan 5 × 2 = 10 €.',
    },
  },
  'tablas-graficas-cambio': {
    metaphorTitle: 'La película del cambio dibujada en una línea',
    metaphorStory:
      'Una gráfica de líneas es como una película acelerada: cuando la línea sube la magnitud crece, cuando baja disminuye y cuando queda completamente plana nada cambia.',
    mentalTrick: 'Para predecir el siguiente dato de una tabla regular, mira cuánto salta la salida cada vez que la entrada avanza +1.',
    commonTrap: 'Mirar solo el número más alto sin comprobar en qué eje está el tiempo y en cuál la cantidad.',
    microChallenge: {
      question: 'En una tabla la planta mide 5 cm (S1), 8 cm (S2) y 11 cm (S3). ¿Qué mide en S4?',
      options: ['14 cm (crece +3 cm cada semana)', '13 cm'],
      correctIndex: 0,
      why: '¡Muy bien! El ritmo constante es +3 cm por semana: 11 + 3 = 14 cm.',
    },
  },
  'azar-sucesos-experimentos': {
    metaphorTitle: 'El termómetro de la suerte (de 0 a 1)',
    metaphorStory:
      'La probabilidad mide cuántas oportunidades tiene un suceso de ocurrir: 0 es imposible (sacar un 7 en un dado normal), 1 es seguro, y entre medias ganan los sucesos con más casos favorables.',
    mentalTrick: 'Para hallar la probabilidad de que NO ocurra algo, cuenta todo lo que queda fuera y divídelo entre el total.',
    commonTrap: 'Olvidar sumar TODOS los elementos al calcular el denominador de la fracción.',
    microChallenge: {
      question: 'En una bolsa hay 3 bolas rojas y 1 azul. ¿Cuál es la probabilidad de sacar roja?',
      options: ['3/4 (3 favorables de 4 totales)', '3/1'],
      correctIndex: 0,
      why: '¡Exacto! El total son 3 + 1 = 4 bolas, así que P(roja) = 3/4.',
    },
  },
  'logica-visual-patrones': {
    metaphorTitle: 'La lupa del detective que tacha imposibles',
    metaphorStory:
      'Resolver un acertijo lógico no consiste en adivinar a lo loco, sino en usar cada pista como un colador: descartas lo que NO encaja hasta que solo sobrevive la solución verdadera.',
    mentalTrick: 'En problemas de dos grupos (diagramas de Venn), resta una vez a quienes pertenecen a ambos grupos para no contarlos doble.',
    commonTrap: 'Sumar los dos círculos de un diagrama de Venn olvidando que la zona central se contó dos veces.',
    microChallenge: {
      question: '10 niños juegan al fútbol, 8 al baloncesto y 3 a ambos. ¿Cuántos niños distintos hay?',
      options: ['15 (10 + 8 − 3)', '18 (10 + 8)'],
      correctIndex: 0,
      why: '¡Bingo! Al sumar 10 + 8 contamos doble a los 3 que hacen ambos deportes: 18 − 3 = 15.',
    },
  },
  'dinero-ahorro-presupuesto': {
    metaphorTitle: 'El mapa de tu hucha inteligente',
    metaphorStory:
      'Un presupuesto es un plan de vuelo para tu dinero: primero decides cuánto tienes, restas los gastos necesarios y calculas cuántas semanas de ahorro te separan de tu meta.',
    mentalTrick: 'Para comprobar el cambio rápido, cuenta hacia arriba desde el precio hasta el billete con el que pagaste.',
    commonTrap: 'Olvidar restar lo que ya tenías ahorrado antes de dividir entre la paga semanal.',
    microChallenge: {
      question: 'Un juego cuesta 25 €, ya tienes 10 € y ahorras 5 €/semana. ¿Cuántas semanas faltan?',
      options: ['3 semanas (faltan 15 €)', '5 semanas (25 ÷ 5)'],
      correctIndex: 0,
      why: '¡Correcto! Solo te faltan 25 − 10 = 15 €, que a 5 €/semana son 3 semanas.',
    },
  },
  'algoritmos-bucles-pasos': {
    metaphorTitle: 'El mando a distancia de tu propio robot',
    metaphorStory:
      'Si tu robot tiene que dar 20 pasos iguales, no escribas la orden 20 veces: enciérrala en un bucle REPETIR. Así piensan los programadores para escribir instrucciones cortas y sin errores.',
    mentalTrick: 'Cuando un bucle tiene dos pasos dentro (avanza y retrocede), calcula el efecto neto de 1 vuelta y multiplícalo por el número de vueltas.',
    commonTrap: 'Aplicar la repetición solo al primer paso del bucle y olvidar el segundo.',
    microChallenge: {
      question: 'Un robot parte de 0 y repite 3 veces { avanza 5, retrocede 1 }. ¿Dónde acaba?',
      options: ['En la casilla 12 (3 × 4)', 'En la casilla 14 (3 × 5 − 1)'],
      correctIndex: 0,
      why: '¡Genial! Cada vuelta avanza neto 5 − 1 = 4 casillas; en 3 vueltas llega a 12.',
    },
  },
  'modelizacion-cotidiana-viajes': {
    metaphorTitle: 'Cuando el resto de la división manda en la vida real',
    metaphorStory:
      'En el papel, 25 ÷ 6 = 4 con resto 1. Pero si son 25 estudiantes en coches de 6 plazas, ¡ese estudiante del resto no puede ir corriendo detrás! La realidad manda interpretar siempre la respuesta.',
    mentalTrick: 'Pregúntate al final: ¿en esta historia debo redondear hacia arriba (vehículos, pizzas) o hacia abajo (lotes completos)?',
    commonTrap: 'Escribir el cociente exacto de la división ignorando que el resto exige una unidad más.',
    microChallenge: {
      question: 'Van 19 niños en furgonetas de 6 plazas. ¿Cuántas furgonetas hacen falta como mínimo?',
      options: ['4 furgonetas (3 llenas + 1 para el niño restante)', '3 furgonetas'],
      correctIndex: 0,
      why: '¡Exacto! 3 furgonetas solo llevan 18 niños; necesitas la 4ª para que nadie se quede fuera.',
    },
  },
  'estimacion-calculo-aproximado': {
    metaphorTitle: 'Tu radar anti-errores de calculadora',
    metaphorStory:
      'Estimar no es hacerlo mal, ¡es tener superpoderes! Antes de pulsar una tecla, redondea mentalmente y sabrás en 2 segundos si la respuesta debe rondar 400 o 4 000.',
    mentalTrick: 'En divisiones aproximadas, busca un «número compatible» (múltiplo exacto del divisor muy cercano al dividendo).',
    commonTrap: 'Redondear un factor hacia arriba y dejar el otro muy lejos, perdiendo precisión.',
    microChallenge: {
      question: '¿Cuál es la mejor estimación de 49 × 61?',
      options: ['3 000 (50 × 60)', '300 (5 × 60)'],
      correctIndex: 0,
      why: '¡Exacto! 50 × 60 = 3 000 (el valor exacto es 2 989, ¡a menos de medio punto porcentual!).',
    },
  },
  'graficas-reales-crecimiento': {
    metaphorTitle: 'Leer pendientes como un comentarista deportivo',
    metaphorStory:
      'En una gráfica distancia-tiempo, una cuesta empinada significa sprint rápido, un tramo horizontal significa que te paraste a beber agua y el cruce de dos rectas marca el instante exacto del adelantamiento.',
    mentalTrick: 'Calcula la pendiente dividiendo «cuánto sube» (Δy) entre «cuánto avanza» (Δx).',
    commonTrap: 'Pensar que un tramo horizontal en una gráfica distancia-tiempo significa velocidad constante en vez de estar quieto.',
    microChallenge: {
      question: 'Si una gráfica distancia-tiempo está completamente horizontal durante 10 min, ¿qué ocurre?',
      options: ['El objeto está parado (velocidad 0)', 'Va muy rápido cuesta abajo'],
      correctIndex: 0,
      why: '¡Perfecto! El tiempo pasa pero la distancia no cambia (Δd = 0), así que está detenido.',
    },
  },
  'criptografia-juegos-estrategia': {
    metaphorTitle: 'Ganar cualquier partida mirando desde el final',
    metaphorStory:
      'Los grandes matemáticos vencen en juegos de turnos pensando hacia atrás: descubren qué posiciones garantizan ganar (como los múltiplos de 4 en Nim) y obligan al rival a caer en ellas.',
    mentalTrick: 'En cifrado César sobre 26 letras, si la suma pasa de 26 simplemente resta 26 como en un reloj.',
    commonTrap: 'Intentar resolver Torres de Hanói con 6 discos a ciegas sin probar antes n = 1, 2 y 3 (1, 3, 7 → 2ⁿ − 1).',
    microChallenge: {
      question: '¿Cuántos movimientos mínimos requieren 4 discos en las Torres de Hanói (2⁴ − 1)?',
      options: ['15 movimientos', '8 movimientos'],
      correctIndex: 0,
      why: '¡Exacto! 2⁴ − 1 = 16 − 1 = 15 movimientos.',
    },
  },
  'modelos-ciencia-ecologia': {
    metaphorTitle: 'Las matemáticas como brújula del planeta',
    metaphorStory:
      'Desde la densidad de un mineral (m ÷ V) hasta los kWh que genera un panel solar, las fórmulas científicas convierten mediciones pequeñas en decisiones enormes para ahorrar agua y energía.',
    mentalTrick: 'Comprueba siempre las unidades: pasa W a kW dividiendo entre 1 000 antes de multiplicar por las horas.',
    commonTrap: 'Mezclar vatios (W) con kilovatios (kW) o litros/día con litros/mes sin convertir.',
    microChallenge: {
      question: 'Un bloque de 120 g ocupa 40 cm³. ¿Cuál es su densidad?',
      options: ['3 g/cm³ (120 ÷ 40)', '4 800 g/cm³'],
      correctIndex: 0,
      why: '¡Correcto! Densidad = masa ÷ volumen = 120 ÷ 40 = 3 g/cm³.',
    },
  },
  'notacion-cientifica-magnitudes': {
    metaphorTitle: 'El compresor de ceros del universo',
    metaphorStory:
      'Escribir 150 000 000 km cada vez invita a equivocarse contando ceros. La notación científica (1,5 × 10⁸) empaqueta la magnitud exacta y te permite multiplicar distancias cósmicas sumando exponentes.',
    mentalTrick: 'Al multiplicar potencias de 10 suma exponentes; al dividir réstalos; y deja siempre la mantisa entre 1 y 10.',
    commonTrap: 'Multiplicar los exponentes de 10 en vez de sumarlos (10³ · 10⁴ es 10⁷, NO 10¹²).',
    microChallenge: {
      question: '¿Cuánto es (2 × 10⁴) · (3 × 10⁵)?',
      options: ['6 × 10⁹ (los exponentes se suman)', '6 × 10²⁰'],
      correctIndex: 0,
      why: '¡Impecable! 2×3 = 6 y 10⁴·10⁵ = 10⁴⁺⁵ = 10⁹.',
    },
  },
  'calculo-mental-porcentajes-decimales': {
    metaphorTitle: 'El truco espejo que hace fáciles los porcentajes',
    metaphorStory:
      '¿Cuánto es el 16% de 25? Parece difícil... ¡hasta que descubres que el a% de b es SIEMPRE igual al b% de a! Así que 16% de 25 es simplemente el 25% de 16 = 4.',
    mentalTrick: 'Descompón 15% = 10% + mitad del 10%, y recuerda que dividir entre 0,25 es multiplicar por 4.',
    commonTrap: 'Creer que dividir por un número menor que 1 (como 0,25) da un resultado más pequeño, cuando en realidad lo agranda.',
    microChallenge: {
      question: 'Usando el espejo porcentual, ¿cuánto es el 24% de 50?',
      options: ['12 (es el 50% de 24)', '6'],
      correctIndex: 0,
      why: '¡Brillante! 24% de 50 = 50% de 24 = la mitad de 24 = 12.',
    },
  },
  'escalas-mapas-no-proporcional': {
    metaphorTitle: 'El detector de trampas proporcionales',
    metaphorStory:
      'No todo en la vida es regla de tres directa: si hay más pintores tardan MENOS tiempo (inversa), y si un taxi tiene cuota fija de entrada, recorrer el doble de km NO cuesta el doble.',
    mentalTrick: 'Haz la prueba del cero: si para 0 unidades el coste NO es 0 € (hay cuota fija), entonces NO es proporcional directa.',
    commonTrap: 'Aplicar regla de tres directa a problemas de obreros/velocidad (inversa) o tarifas con cuota fija.',
    microChallenge: {
      question: '4 amigos pintan una valla en 6 h. ¿Cuánto tardarán 8 amigos al mismo ritmo?',
      options: ['3 horas (el doble de gente tarda la mitad)', '12 horas'],
      correctIndex: 0,
      why: '¡Exacto! Es proporcionalidad inversa: 4 × 6 = 24 horas-persona ÷ 8 = 3 horas.',
    },
  },
  'graficos-enganosos-variabilidad': {
    metaphorTitle: 'Gafas de rayos X contra gráficos manipulados',
    metaphorStory:
      'Cortar el eje vertical para que empiece en 80 en lugar de 0 puede hacer que una subida del 5% parezca una montaña gigante. Aprender a leer ejes y comparar media vs mediana te vuelve inmune al engaño.',
    mentalTrick: 'Si un conjunto de datos tiene un valor extremo altísimo, confía en la MEDIANA antes que en la media.',
    commonTrap: 'Juzgar el tamaño de dos barras solo por su altura visual sin leer en qué número empieza el eje vertical.',
    microChallenge: {
      question: 'En los datos [10, 11, 12, 12, 100], ¿qué medida representa mejor al grupo típico?',
      options: ['La mediana (12), porque no la distorsiona el 100', 'La media (29)'],
      correctIndex: 0,
      why: '¡Exacto! La media salta a 29 por culpa de un solo dato atípico, mientras la mediana refleja fielmente el centro (12).',
    },
  },
  'demostraciones-contraejemplos': {
    metaphorTitle: 'De probar casos a demostrar para el infinito',
    metaphorStory:
      'Escribir un par como 2k y un impar como 2k + 1 te permite demostrar verdades para infinitos números en dos líneas. Y si sospechas que una frase es falsa, un único contraejemplo basta para derribarla.',
    mentalTrick: 'La suma de 3 consecutivos (m−1)+m+(m+1) siempre cancela los ±1 y vale exactamente 3m.',
    commonTrap: 'Creer que verificar 3 o 4 ejemplos numéricos demuestra una propiedad para todos los números.',
    microChallenge: {
      question: 'Si sumas dos números impares (2a + 1) + (2b + 1), ¿el resultado es siempre...?',
      options: ['Par, porque 2(a + b + 1) es múltiplo de 2', 'Impar'],
      correctIndex: 0,
      why: '¡Demostración completa! Al sacar factor común 2 queda 2(a + b + 1), siempre par.',
    },
  },
  'estrategias-invariantes-problemas': {
    metaphorTitle: 'Buscar lo que nunca cambia para resolver lo imposible',
    metaphorStory:
      'En problemas de olimpiada, contar paso a paso agota. Un invariante —como saber que en un torneo eliminatorio cada partido elimina exactamente a 1 jugador— resuelve el reto de 1 000 participantes en un segundo.',
    mentalTrick: 'Para problemas de «certeza mínima» (calcetines, bolas), imagina siempre el peor caso posible y suma 1.',
    commonTrap: 'Intentar simular todos los partidos ronda por ronda en vez de contar eliminados.',
    microChallenge: {
      question: 'En un torneo eliminatorio de 50 jugadores, ¿cuántos partidos se juegan para tener 1 campeón?',
      options: ['49 partidos (hay que eliminar a 49)', '50 partidos'],
      correctIndex: 0,
      why: '¡Genial! Cada partido elimina a 1 jugador, así que hacen falta exactamente 50 − 1 = 49 partidos.',
    },
  },
  'interes-compuesto-decisiones': {
    metaphorTitle: 'La bola de nieve financiera',
    metaphorStory:
      'En el interés compuesto, los intereses ganados se quedan dentro y el año siguiente generan nuevos intereses sobre sí mismos. Con el tiempo, esa curva exponencial supera con creces al ahorro lineal.',
    mentalTrick: 'Usa la Regla del 72: divide 72 entre el porcentaje anual para saber en cuántos años se duplica un capital.',
    commonTrap: 'Confundir interés compuesto de 2 años al 10% con sumar 20% (en realidad es 1,10 × 1,10 = 1,21 → +21%).',
    microChallenge: {
      question: '1 000 € al 10% compuesto durante 2 años se convierten en...',
      options: ['1 210 € (1 000 × 1,1 × 1,1)', '1 200 €'],
      correctIndex: 0,
      why: '¡Exacto! El 2º año el 10% se calcula sobre 1 100 €, sumando 110 € hasta llegar a 1 210 €.',
    },
  },
  'logica-booleana-algoritmos': {
    metaphorTitle: 'Partir por la mitad para conquistar millones',
    metaphorStory:
      'Si buscas un nombre en una guía de 1 000 páginas abriendo siempre justo por la mitad (búsqueda binaria), cada paso elimina 500, 250, 125... ¡en solo 10 pasos lo encuentras!',
    mentalTrick: 'Con n bits hay 2ⁿ combinaciones, y la búsqueda binaria sobre N elementos tarda como máximo log₂(N) pasos.',
    commonTrap: 'Pensar que duplicar el tamaño de una lista ordenada duplica el tiempo de búsqueda binaria (en realidad solo añade +1 paso).',
    microChallenge: {
      question: 'Si pasas de 64 a 128 elementos ordenados, ¿cuántos pasos extra necesita la búsqueda binaria?',
      options: ['Solo 1 paso más (de 6 a 7 pasos)', 'El doble (de 6 a 12 pasos)'],
      correctIndex: 0,
      why: '¡Magia logarítmica! 2⁶ = 64 y 2⁷ = 128: duplicar los datos solo cuesta 1 pregunta adicional.',
    },
  },
  'grafos-paradojas-olimpiada': {
    metaphorTitle: 'El mapa secreto de puentes, redes y apretones de manos',
    metaphorStory:
      'Euler inventó la teoría de grafos intentando cruzar los 7 puentes de Königsberg sin repetir ninguno. Al simplificar mapas en puntos (vértices) y líneas (aristas), nacieron las matemáticas de internet y GPS.',
    mentalTrick: 'Cada arista tiene dos puntas, así que la suma de grados de un grafo es SIEMPRE el doble de sus aristas (par).',
    commonTrap: 'Multiplicar n × (n − 1) para contar saludos o partidos sin dividir entre 2 (contando cada pareja doble).',
    microChallenge: {
      question: 'Si 6 personas se dan la mano todas con todas una vez, ¿cuántos apretones hay?',
      options: ['15 (6 × 5 ÷ 2)', '30 (6 × 5)'],
      correctIndex: 0,
      why: '¡Exacto! Cada una saluda a 5, y dividiendo entre 2 para no duplicar salen 30 ÷ 2 = 15 apretones.',
    },
  },
  'trucos-calculo-magico': {
    metaphorTitle: 'El sombrero de mago de los números',
    metaphorStory:
      'Cuando Gauss tenía solo 9 años sumó del 1 al 100 en pocos segundos emparejando el primero con el último (1+100=101, 2+99=101...). Con unos pocos atajos así, el cálculo mental parece magia de verdad.',
    mentalTrick: 'Para multiplicar un número de 2 cifras por 11 (como 34 × 11), separa el 3 y el 4 y mete su suma en medio: 3(3+4)4 = 374.',
    commonTrap: 'Olvidar llevar 1 a las centenas cuando la suma de las dos cifras al multiplicar por 11 pasa de 9.',
    microChallenge: {
      question: 'Usando el truco del ×11 sin papel, ¿cuánto da 45 × 11?',
      options: ['495 (pones 4+5=9 entre el 4 y el 5)', '455'],
      correctIndex: 0,
      why: '¡Tachán! Separas 4 y 5, metes 4 + 5 = 9 en el centro y sale 495 al instante.',
    },
  },
  'arquitectura-perimetros-planos': {
    metaphorTitle: 'Vallas por fuera, baldosas por dentro',
    metaphorStory:
      'Piensa en un huerto escolar: el perímetro es la cuerda o valla que rodea todo el borde, mientras que el área son las baldosas o parcelas cuadradas que caben dentro. ¡Dos huertos con la misma valla pueden tener áreas muy distintas!',
    mentalTrick: 'Con un mismo perímetro fijo, el rectángulo que encierra el área más grande siempre es el que más se acerca a un cuadrado.',
    commonTrap: 'Confundir perímetro (sumar los 4 lados) con área (multiplicar base × altura).',
    microChallenge: {
      question: 'Tienes 20 m de valla para un jardín rectangular. ¿Cuál encierra más área: 5×5 m o 8×2 m?',
      options: ['5×5 m (25 m² frente a 16 m²)', 'Los dos tienen el mismo área'],
      correctIndex: 0,
      why: '¡Arquitecto estrella! Ambos usan 20 m de valla, pero el cuadrado 5×5 encierra 25 m², 9 m² más que el alargado 8×2.',
    },
  },
  'geometria-teselaciones-movimientos': {
    metaphorTitle: 'El taller de mosaicos y videojuegos 2D',
    metaphorStory:
      'Cada vez que un personaje se mueve en un videojuego se aplica una traslación (x + Δx, y + Δy), una simetría o un giro. Y cuando los artistas de la Alhambra cubrían paredes sin huecos, elegían polígonos cuyos ángulos sumaran exactamente 360° en cada vértice.',
    mentalTrick: 'Al reflejar un punto (x, y) respecto al eje Y solo cambia el signo de x → (−x, y); respecto al eje X solo cambia y → (x, −y).',
    commonTrap: 'Cambiar el signo de ambas coordenadas en una reflexión simple (eso en realidad es un giro de 180°).',
    microChallenge: {
      question: '¿Qué polígono regular NO puede teselar el plano por sí solo porque su ángulo (108°) no divide a 360°?',
      options: ['El pentágono regular', 'El hexágono regular (120° × 3 = 360°)'],
      correctIndex: 0,
      why: '¡Exacto! 360 ÷ 108 no da exacto (3 pentágonos suman 324° y dejan una rendija de 36°).',
    },
  },
  'estrategia-juegos-decisiones': {
    metaphorTitle: 'Radiografía matemática de los juegos de azar',
    metaphorStory:
      'No todos los juegos con dados o ruletas son justos aunque lo parezcan. Contando los casos favorables y calculando el premio medio esperado descubres en segundos si te conviene jugar o cambiar de estrategia.',
    mentalTrick: 'Al lanzar 2 dados hay 36 parejas posibles; la suma más probable es el 7 (6 formas de sacarlo: 6/36 = 1/6).',
    commonTrap: 'Creer que al tirar 2 dados todas las sumas del 2 al 12 tienen la misma probabilidad.',
    microChallenge: {
      question: 'Al lanzar 2 dados, ¿qué suma es más probable: sacar 7 o sacar 12?',
      options: ['Sacar 7 (tiene 6 combinaciones frente a solo 1 para el 12)', 'Tienen la misma probabilidad'],
      correctIndex: 0,
      why: '¡Estrategia pura! El 12 solo sale con (6,6), mientras que el 7 sale con (1,6), (2,5), (3,4), (4,3), (5,2) y (6,1).',
    },
  },
};

export function getStoryGuide(topicId: TopicId): TopicStoryGuide {
  return TOPIC_STORY_GUIDES[topicId];
}
