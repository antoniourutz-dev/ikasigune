import type { GuardianId } from './guardianCatalog';

export type FeedbackLanguage = 'es' | 'eu' | 'en';

export type GuardianFeedbackOutcome = 'success' | 'partial' | 'retry' | 'hint';

export type MusicFeedbackSkill = 'rhythm' | 'ear' | 'theory' | 'culture';

export type MathFeedbackSkill =
  | 'tables'
  | 'symmetry'
  | 'coordinates'
  | 'money'
  | 'fractions'
  | 'mixed'
  | 'integers'
  | 'algebra'
  | 'primes'
  | 'pemdas'
  | 'proportions'
  | 'quadratics'
  | 'pythagoras'
  | 'logic'
  | 'polynomials'
  | 'systems'
  | 'probability';

export type EuskaraFeedbackSkill =
  | 'vocabulary'
  | 'declensions'
  | 'verbs'
  | 'connectors'
  | 'rewrites'
  | 'idioms'
  | 'reading';

export type GuardianFeedbackSkill =
  | MusicFeedbackSkill
  | MathFeedbackSkill
  | EuskaraFeedbackSkill
  | 'general';

export interface GuardianFeedbackInput {
  guardian: GuardianId;
  skill?: GuardianFeedbackSkill;
  outcome: GuardianFeedbackOutcome;
  usedHint?: boolean;
  language?: FeedbackLanguage;
}

type LocalizedOutcomeCopy = Record<FeedbackLanguage, Record<GuardianFeedbackOutcome, string>>;

const DOINU_SKILL_FEEDBACK: Record<MusicFeedbackSkill | 'general', LocalizedOutcomeCopy> = {
  rhythm: {
    es: {
      success: 'Pulso firme y constante. Has mantenido el tempo y las subdivisiones con precisión.',
      partial: 'Buen pulso general. Escucha primero el primer tiempo de cada compás para clavar las entradas.',
      retry: 'Marca el pulso con suavidad antes de responder: sentir el compás te dará precisión en el ritmo.',
      hint: 'Cuenta los tiempos en voz baja (1-2-3-4) y agrupa las figuras según cuánto dura cada pulso.',
    },
    eu: {
      success: 'Pultsu sendo eta egonkorra. Tempoa eta azpibanaketak zehaztasunez mantendu dituzu.',
      partial: 'Pultsu ona oro har. Entzun lehenik konpas bakoitzeko lehen pultsua sarrerak fintzeko.',
      retry: 'Markatu pultsua astiro erantzun aurretik: konpasa sentitzeak zehaztasuna emango dizu erritmoan.',
      hint: 'Zenbatu pultsuak ahots apalean (1-2-3-4) eta taldekatu irudiak haien iraupenaren arabera.',
    },
    en: {
      success: 'Steady, confident pulse. You kept the tempo and beat subdivisions right on target.',
      partial: 'Good groove overall. Lock onto beat one of each measure to tighten your entries.',
      retry: 'Tap the steady beat before answering: feeling the pulse will make the rhythm click.',
      hint: 'Count the beats quietly (1-2-3-4) and group each rhythmic figure by how many beats it fills.',
    },
  },
  ear: {
    es: {
      success: 'Oído muy afinado. Has distinguido las alturas, intervalos y matices sonoros con claridad.',
      partial: 'Vas muy cerca. Vuelve a escuchar el salto entre notas para notar si sube, baja o cambia de color.',
      retry: 'Escucha una vez más sin prisa y compara la segunda nota respecto a la primera antes de elegir.',
      hint: 'Canta mentalmente la primera nota y observa si el siguiente sonido queda cerca o lejos de ella.',
    },
    eu: {
      success: 'Belarri zorrotza. Altuera, tarte eta tinbre-ñabardurak argi bereizi dituzu.',
      partial: 'Oso gertu zaude. Entzun berriro noten arteko jauzia igotzen, jaisten edo kolorez aldatzen den sentitzeko.',
      retry: 'Entzun berriro presarik gabe eta alderatu bigarren nota lehenengoarekin aukeratu aurretik.',
      hint: 'Abestu buruz lehen nota eta erreparatu hurrengo soinua gertu ala urrun dagoen.',
    },
    en: {
      success: 'Sharp musical ear. You recognized the pitch relationships and tonal colors clearly.',
      partial: 'Very close. Replay the sound and compare whether the melody steps or leaps from the reference note.',
      retry: 'Listen once more calmly and compare the second sound directly against the first before choosing.',
      hint: 'Hum the opening pitch silently and feel whether the next note sits close or wide apart.',
    },
  },
  theory: {
    es: {
      success: 'Lectura impecable. Has ubicado notas, claves y estructuras musicales con mucha seguridad.',
      partial: 'Buena lectura. Usa la línea de referencia de la clave para comprobar la posición exacta en el pentagrama.',
      retry: 'Tómate un segundo para leer línea y espacio desde la nota de referencia: la partitura pronto será natural.',
      hint: 'En clave de Sol la segunda línea es Sol; cuenta hacia arriba o hacia abajo paso a paso.',
    },
    eu: {
      success: 'Irakurketa bikaina. Notak, klabeak eta egitura musikalak segurtasunez kokatu dituzu.',
      partial: 'Irakurketa ona. Erabili klabearen erreferentzia-lerroa pentagramako kokapena egiaztatzeko.',
      retry: 'Hartu segundo bat erreferentzia-notatik lerro eta tarteak zenbatzeko: laster berez aterako zaizu.',
      hint: 'Sol klabean bigarren lerroa Sol da; zenbatu gorantz edo beherantz urratsez urrats.',
    },
    en: {
      success: 'Crisp notation reading. You located notes, clefs, and musical structures with confidence.',
      partial: 'Solid reading. Anchor on the clef reference line to double-check each position on the staff.',
      retry: 'Take a moment to count lines and spaces from your anchor note—reading the staff will click fast.',
      hint: 'In treble clef, the second line is G; step up or down line by space from there.',
    },
  },
  culture: {
    es: {
      success: 'Excelente cultura musical. Has conectado instrumentos, familias y épocas con acierto.',
      partial: 'Buen recorrido cultural. Fíjate en cómo produce el sonido cada instrumento o qué época lo caracteriza.',
      retry: 'Cada instrumento y estilo deja pistas claras en su familia y su historia. ¡Inténtalo otra vez!',
      hint: 'Piensa si el sonido nace de cuerda, viento o percusión, o a qué periodo histórico pertenece.',
    },
    eu: {
      success: 'Kultura musikal bikaina. Instrumentuak, familiak eta garaiak ederki lotu dituzu.',
      partial: 'Ibilbide ona. Erreparatu instrumentu bakoitzak soinua nola sortzen duen edo zein garaitakoa den.',
      retry: 'Instrumentu eta estilo bakoitzak aztarna argiak ditu bere familian eta historian. Saiatu berriro!',
      hint: 'Pentsatu soinua haritik, haizetik edo perkusiotik datorren, edo zein garai historikori dagokion.',
    },
    en: {
      success: 'Great musical knowledge. You connected instruments, families, and eras accurately.',
      partial: 'Nice cultural instincts. Look closely at how each instrument produces sound or its historical era.',
      retry: 'Every instrument and era gives clear clues in its family and timbre. Give it another go!',
      hint: 'Consider whether the sound comes from strings, winds, or percussion, and its stylistic period.',
    },
  },
  general: {
    es: {
      success: '¡Gran interpretación! Tu escucha y concentración han hecho sonar el anfiteatro.',
      partial: 'Buen ensayo. Repite la ronda con calma para afianzar cada detalle musical.',
      retry: 'Cada ensayo suma. Respira, escucha con atención y vuelve a probar.',
      hint: 'Observa el patrón musical con calma antes de responder.',
    },
    eu: {
      success: 'Interpretazio bikaina! Zure entzumenak eta arretak anfiteatroa dardarazi dute.',
      partial: 'Entsegu ona. Errepikatu txanda lasai xehetasun musikal bakoitza finkatzeko.',
      retry: 'Entsegu bakoitzak balio du. Hartu arnasa, entzun arretaz eta saiatu berriro.',
      hint: 'Behatu eredu musikala lasai erantzun aurretik.',
    },
    en: {
      success: 'Great musical session! Your focus and listening brought the amphitheater to life.',
      partial: 'Good rehearsal. Try another round calmly to lock in every musical detail.',
      retry: 'Every rehearsal builds skill. Take a breath, listen closely, and try again.',
      hint: 'Inspect the musical pattern steadily before choosing your answer.',
    },
  },
};

const KU_SKILL_FEEDBACK: Record<MathFeedbackSkill | 'general', LocalizedOutcomeCopy> = {
  tables: {
    es: {
      success: 'Cálculo ágil y firme. Has cruzado las tablas de multiplicar con seguridad.',
      partial: 'Buen avance en las tablas. Apóyate en un producto cercano conocido para verificar el resultado.',
      retry: 'Si una multiplicación se resiste, suma o resta una vez el factor desde una tabla que ya domines.',
      hint: 'Descompón el producto en una tabla fácil (por ejemplo, ×5 o ×10) y ajusta el resto.',
    },
    eu: {
      success: 'Kalkulu bizkor eta sendoa. Biderketa-taulak segurtasunez zeharkatu dituzu.',
      partial: 'Aurrerapen ona tauletan. Oinarritu ezagutzen duzun biderkadura hurbil batean emaitza egiaztatzeko.',
      retry: 'Biderketa bat trabatzen bazaizu, gehitu edo kendu faktorea dakizun taula batetik abiatuta.',
      hint: 'Banatu biderkadura taula erraz batean (×5 edo ×10) eta doitu gainerakoa.',
    },
    en: {
      success: 'Sharp, steady recall. You crossed the multiplication tables with confidence.',
      partial: 'Good progress on your tables. Anchor on a nearby known product to double-check.',
      retry: 'If a product feels tricky, add or subtract one group from a fact you already know.',
      hint: 'Split the multiplication using an easy anchor like ×5 or ×10, then adjust.',
    },
  },
  symmetry: {
    es: {
      success: 'Ojo geométrico exacto. Cada cristal refleja su posición a la misma distancia del eje.',
      partial: 'Buen mosaico. Cuenta cuántas columnas separan cada celda del eje vertical de simetría.',
      retry: 'Imagina doblar el mosaico por la línea central: cada cristal debe caer justo sobre su pareja.',
      hint: 'Mide la distancia desde el eje central hacia la izquierda y repítela igual hacia la derecha.',
    },
    eu: {
      success: 'Begi geometriko zehatza. Kristal bakoitzak ardatzarekiko distantzia bera islatzen du.',
      partial: 'Mosaiko ona. Zenbatu zenbat zutabe dauden gelaxka bakoitzaren eta simetria-ardatzaren artean.',
      retry: 'Imajinatu mosaikoa erdiko lerrotik tolesten duzula: kristal bakoitzak bere bikotearen gainean erori behar du.',
      hint: 'Neurtu ardatzetik ezkerrerako distantzia eta errepikatu berdin eskuinera.',
    },
    en: {
      success: 'Exact geometric eye. Every crystal mirrors its partner at the same distance from the axis.',
      partial: 'Good mosaic work. Count how many columns separate each tile from the central symmetry axis.',
      retry: 'Picture folding the board along the center line—every crystal should land directly on its mirror.',
      hint: 'Count the columns from the axis to the left tile and step the same count to the right.',
    },
  },
  coordinates: {
    es: {
      success: 'Orientación precisa. Has leído los ejes y las coordenadas sin perder el rumbo.',
      partial: 'Buen trazado. Recuerda leer primero el eje horizontal (X) y después el eje vertical (Y).',
      retry: 'Separa el desplazamiento horizontal del vertical antes de marcar el punto.',
      hint: 'Primero avanza en horizontal (X) y después sube o baja en vertical (Y).',
    },
    eu: {
      success: 'Orientazio zehatza. Ardatzak eta koordenatuak bidea galdu gabe irakurri dituzu.',
      partial: 'Ibilbide ona. Gogoratu lehenik ardatz horizontala (X) eta gero bertikala (Y) irakurtzen.',
      retry: 'Bereizi mugimendu horizontala eta bertikala puntua markatu aurretik.',
      hint: 'Lehenik horizontalean mugitu (X) eta gero gora edo behera (Y).',
    },
    en: {
      success: 'Spot-on navigation. You read axes and coordinates without losing your bearings.',
      partial: 'Good plotting. Remember to read the horizontal axis (X) first and vertical (Y) second.',
      retry: 'Separate the horizontal move from the vertical move before locking in the point.',
      hint: 'Move along the horizontal axis (X) first, then go up or down along Y.',
    },
  },
  money: {
    es: {
      success: 'Cálculo exacto en el mercado. Has devuelto el cambio con decimales sin titubear.',
      partial: 'Buena compra. Completa primero los céntimos hasta el siguiente euro y luego suma los euros enteros.',
      retry: 'Cuenta hacia adelante desde el precio hasta el billete entregado: así el cambio sale limpio.',
      hint: 'Redondea los céntimos hasta el euro más cercano y suma después la diferencia de euros.',
    },
    eu: {
      success: 'Kalkulu zehatza merkatuan. Kanbioa dezimalekin zalantzarik gabe itzuli duzu.',
      partial: 'Erosketa ona. Osatu lehenik zentimoak hurrengo euroraino eta gehitu gero euro osoak.',
      retry: 'Zenbatu aurrerantz preziotik emandako billeteetaraino: horrela kanbioa garbi aterako da.',
      hint: 'Osatu zentimoak hurbileneko euroraino eta gehitu ondoren euroen aldea.',
    },
    en: {
      success: 'Exact market math. You counted decimal change cleanly and accurately.',
      partial: 'Good transaction. Count cents up to the next whole euro first, then add the remaining euros.',
      retry: 'Count forward from the item price to the amount paid to find the change reliably.',
      hint: 'Bridge the cents to the next whole euro, then add the leftover whole euros.',
    },
  },
  fractions: {
    es: {
      success: 'Proporciones equilibradas. Has manejado numeradores, denominadores y equivalencias con soltura.',
      partial: 'Buen equilibrio en la mezcla. Comprueba cuántas partes iguales forman la unidad completa.',
      retry: 'Recuerda que el denominador indica en cuántas partes se divide el total y el numerador cuántas tomas.',
      hint: 'Busca fracciones equivalentes multiplicando o dividiendo numerador y denominador por el mismo número.',
    },
    eu: {
      success: 'Proportzio orekatuak. Zenbakitzaileak, izendatzaileak eta baliokideak erraz maneiatu dituzu.',
      partial: 'Oreka ona nahasketan. Egiaztatu zenbat zati berdinek osatzen duten unitate osoa.',
      retry: 'Gogoratu izendatzaileak guztira zenbat zati dauden adierazten duela eta zenbakitzaileak zenbat hartzen dituzun.',
      hint: 'Bilatu zatiki baliokideak zenbakitzailea eta izendatzailea zenbaki berarekin biderkatuz edo zatituz.',
    },
    en: {
      success: 'Balanced proportions. You handled numerators, denominators, and equivalence smoothly.',
      partial: 'Good mix. Check how many equal parts make one full unit before adjusting.',
      retry: 'Remember: the denominator tells the total equal parts, and the numerator counts how many you take.',
      hint: 'Find equivalent fractions by multiplying or dividing top and bottom by the same number.',
    },
  },
  mixed: {
    es: {
      success: 'Cálculo combinado dominado. Has alternado operaciones con gran claridad mental.',
      partial: 'Buen ritmo. Revisa el signo de cada operación antes de confirmar tu resultado.',
      retry: 'Fíjate bien en si toca sumar, restar, multiplicar o dividir antes de calcular.',
      hint: 'Comprueba la operación y haz una estimación rápida para descartar opciones lejanas.',
    },
    eu: {
      success: 'Eragiketa konbinatuak menperatuta. Eragiketak argitasunez txandakatu dituzu.',
      partial: 'Erritmo ona. Egiaztatu eragiketa bakoitzaren ikurra emaitza baieztatu aurretik.',
      retry: 'Erreparatu ondo batu, kendu, biderkatu edo zatitu behar den kalkulatu aurretik.',
      hint: 'Egiaztatu ikurra eta egin gutxi gorabeherako kalkulu azkar bat.',
    },
    en: {
      success: 'Mixed operations mastered. You switched between operations with sharp clarity.',
      partial: 'Good pace. Double-check the operation symbol before locking in your answer.',
      retry: 'Check whether the step asks to add, subtract, multiply, or divide before calculating.',
      hint: 'Check the sign and make a quick mental estimate to rule out far-off choices.',
    },
  },
  integers: {
    es: {
      success: 'Dominio total de la recta numérica. Los números positivos y negativos ya no tienen misterio.',
      partial: 'Buen viaje en el ascensor. Visualiza el 0 como planta baja para no confundir el signo.',
      retry: 'Si bajas desde un número negativo, te alejas más del 0; si subes, te acercas hacia los positivos.',
      hint: 'Imagina la recta vertical: sumar sube plantas y restar baja plantas respecto al 0.',
    },
    eu: {
      success: 'Zuzen zenbakizkoaren kontrol osoa. Zenbaki positibo eta negatiboek ez dute sekreturik zuretzat.',
      partial: 'Bidaia ona igogailuan. Ikusi 0 beheko solairu gisa zeinua ez nahasteko.',
      retry: 'Zenbaki negatibo batetik jaistean 0tik urruntzen zara; igotzean positiboetara hurbiltzen zara.',
      hint: 'Imajinatu zuzen bertikala: batzeak solairuak igotzen ditu eta kentzeak jaisten.',
    },
    en: {
      success: 'Full command of the number line. Positive and negative integers are crystal clear.',
      partial: 'Good elevator run. Picture 0 as ground level so signs stay consistent.',
      retry: 'Moving down from a negative goes further below 0; moving up brings you closer to positive.',
      hint: 'Use a vertical line: adding climbs floors and subtracting moves down past 0.',
    },
  },
  algebra: {
    es: {
      success: 'Balanza en perfecto equilibrio. Has despejado la incógnita manteniendo la igualdad.',
      partial: 'Casi en equilibrio. Recuerda aplicar exactamente la misma operación en ambos platillos.',
      retry: 'Para aislar x, deshaz primero sumas o restas y después divide o multiplica en ambos lados.',
      hint: 'Lo que quites o añadas en un platillo debes repetirlo igual en el otro lado del «=».',
    },
    eu: {
      success: 'Balantza oreka ezin hobean. Ezezaguna askatu duzu berdintza mantenduz.',
      partial: 'Ia orekan. Gogoratu eragiketa bera aplikatu behar dela bi aldeetan.',
      retry: 'x bakartzeko, desegin lehenik batuketak edo kenketak, eta gero zatitu bi aldeak.',
      hint: 'Alde batean kendu edo gehitzen duzuna beste aldean ere berdin egin behar duzu.',
    },
    en: {
      success: 'Perfect balance. You isolated the unknown while keeping both sides equal.',
      partial: 'Nearly balanced. Apply the exact same operation to both sides of the equation.',
      retry: 'To isolate x, undo addition or subtraction first, then divide or multiply both sides.',
      hint: 'Whatever you add, subtract, or divide on one pan must happen on the other pan too.',
    },
  },
  primes: {
    es: {
      success: 'Cámara desbloqueada. Has identificado números primos y divisores con rigor.',
      partial: 'Buen análisis de divisibilidad. Comprueba si el número se divide exactamente por 2, 3, 5 o 7.',
      retry: 'Un número primo solo tiene dos divisores exactos: el 1 y él mismo.',
      hint: 'Prueba divisores pequeños (2, 3, 5, 7) antes de decidir si el número es primo o compuesto.',
    },
    eu: {
      success: 'Ganbera irekita. Zenbaki lehenak eta zatitzaileak zorroztasunez identifikatu dituzu.',
      partial: 'Zatigarritasun-analisi ona. Egiaztatu 2, 3, 5 edo 7rekin zehatz zatitzen den.',
      retry: 'Zenbaki lehen batek bi zatitzaile zehatz baino ez ditu: 1 eta bere burua.',
      hint: 'Probatu zatitzaile txikiak (2, 3, 5, 7) zenbakia lehena ala konposatua den jakiteko.',
    },
    en: {
      success: 'Vault unlocked. You spotted prime numbers and exact factors with precision.',
      partial: 'Good divisibility check. Test whether the number divides evenly by 2, 3, 5, or 7.',
      retry: 'A prime number has exactly two whole divisors: 1 and itself.',
      hint: 'Test small primes (2, 3, 5, 7) first to see whether the number splits into factors.',
    },
  },
  pemdas: {
    es: {
      success: 'Circuito resuelto en orden exacto. Paréntesis, potencias y jerarquía bajo control.',
      partial: 'Buen paso. Verifica si queda algún paréntesis o multiplicación antes de sumar o restar.',
      retry: 'Sigue la jerarquía paso a paso: paréntesis → potencias → × y ÷ → + y −.',
      hint: 'Resuelve primero lo que está dentro del paréntesis y luego multiplicaciones antes que sumas.',
    },
    eu: {
      success: 'Zirkuitua ordena zehatzean ebatzita. Parentesiak, berreketak eta hierarkia kontrolpean.',
      partial: 'Urrats ona. Egiaztatu parentesirik edo biderketarik geratzen den batu edo kendu aurretik.',
      retry: 'Jarraitu hierarkia urratsez urrats: parentesiak → berreketak → × eta ÷ → + eta −.',
      hint: 'Ebatzi lehenik parentesi barrukoa, eta gero biderketak batuketak baino lehen.',
    },
    en: {
      success: 'Circuit solved in exact order. Parentheses, powers, and precedence are locked in.',
      partial: 'Good step. Check for any remaining parentheses or multiplication before adding or subtracting.',
      retry: 'Follow the hierarchy step by step: parentheses → powers → × and ÷ → + and −.',
      hint: 'Evaluate inside parentheses first, then multiply/divide before adding or subtracting.',
    },
  },
  proportions: {
    es: {
      success: 'Escala exacta. Has calculado razones, proporciones y porcentajes con precisión.',
      partial: 'Buen ajuste de escala. Relaciona cuánto cambia una magnitud respecto a la otra.',
      retry: 'Halla primero el valor de una unidad (o del 10%) y construye desde ahí la proporción.',
      hint: 'Reduce a la unidad o usa el factor de escala entre ambos valores.',
    },
    eu: {
      success: 'Eskala zehatza. Arrazoiak, proportzioak eta ehunekoak zehaztasunez kalkulatu dituzu.',
      partial: 'Eskala-doikuntza ona. Lotu magnitude bat besteari dagokionez zenbat aldatzen den.',
      retry: 'Kalkulatu lehenik unitate baten (edo %10aren) balioa eta eraiki hortik proportzioa.',
      hint: 'Ekarri unitatera edo erabili bi balioen arteko eskala-faktorea.',
    },
    en: {
      success: 'Exact scaling. You computed ratios, proportions, and percentages accurately.',
      partial: 'Good scaling. Compare how much one quantity changes relative to the other.',
      retry: 'Find the unit rate (or 10%) first, then scale up to the target value.',
      hint: 'Reduce to a single unit or find the scale factor linking the two quantities.',
    },
  },
  quadratics: {
    es: {
      success: 'Trayectoria clavada. Has interpretado la parábola y sus valores con precisión.',
      partial: 'Buen ajuste parabólico. Comprueba el vértice o sustituye el valor de x paso a paso.',
      retry: 'Sustituye x con cuidado elevando primero al cuadrado antes de multiplicar por el coeficiente.',
      hint: 'Calcula primero x², luego multiplica por el coeficiente y al final suma los términos.',
    },
    eu: {
      success: 'Ibilbide zehatza. Parabola eta bere balioak zehaztasunez interpretatu dituzu.',
      partial: 'Doikuntza paraboliko ona. Egiaztatu erpina edo ordezkatu x-ren balioa urratsez urrats.',
      retry: 'Ordezkatu x kontuz: jaso lehenik karratura koefizientearekin biderkatu aurretik.',
      hint: 'Kalkulatu lehenik x², gero biderkatu koefizientearekin eta amaieran batu gaiak.',
    },
    en: {
      success: 'Trajectory locked on. You evaluated the parabola and its key points accurately.',
      partial: 'Good parabolic aim. Double-check the vertex or substitute x step by step.',
      retry: 'Substitute x carefully: square x first before multiplying by the leading coefficient.',
      hint: 'Compute x² first, multiply by its coefficient next, and combine the remaining terms last.',
    },
  },
  pythagoras: {
    es: {
      success: 'Triángulo rectángulo resuelto. Has aplicado a² + b² = c² con exactitud.',
      partial: 'Buen cálculo geométrico. Distingue bien los dos catetos de la hipotenusa (el lado más largo).',
      retry: 'Recuerda sumar los cuadrados de los catetos para hallar la hipotenusa, o restar si buscas un cateto.',
      hint: 'Identifica el ángulo recto: el lado opuesto es siempre la hipotenusa c en a² + b² = c².',
    },
    eu: {
      success: 'Triangelu zuzena ebatzita. a² + b² = c² zehaztasunez aplikatu duzu.',
      partial: 'Kalkulu geometriko ona. Bereizi ondo bi katetoak eta hipotenusa (alderik luzeena).',
      retry: 'Gogoratu katetoen karratuak batzen direla hipotenusa aurkitzeko, eta kentzen katetoa bilatzean.',
      hint: 'Identifikatu angelu zuzena: aurkako aldea da beti hipotenusa (c).',
    },
    en: {
      success: 'Right triangle solved. You applied a² + b² = c² with precision.',
      partial: 'Good geometry work. Make sure to distinguish the two legs from the longest side (hypotenuse).',
      retry: 'Add the squared legs to find the hypotenuse, or subtract when solving for a missing leg.',
      hint: 'Find the right angle: the side opposite it is always the hypotenuse c in a² + b² = c².',
    },
  },
  logic: {
    es: {
      success: 'Compuertas alineadas. Tu razonamiento lógico con AND, OR y NOT es muy sólido.',
      partial: 'Buen análisis lógico. Evalúa cada puerta desde las entradas hacia la salida.',
      retry: 'Recuerda: AND exige ambas verdaderas, OR solo una, y NOT invierte el valor.',
      hint: 'Sigue la señal puerta a puerta: AND = ambas 1, OR = al menos una 1, NOT = invierte.',
    },
    eu: {
      success: 'Ate logikoak lerrokatuta. AND, OR eta NOT bidezko arrazoiketa oso sendoa da.',
      partial: 'Analisi logiko ona. Ebaluatu ate bakoitza sarreretatik irteerara.',
      retry: 'Gogoratu: ANDek biak egiazko izatea eskatzen du, ORek bat gutxienez, eta NOTek alderantzikatzen du.',
      hint: 'Jarraitu seinalea atez ate: AND = biak 1, OR = gutxienez bat 1, NOT = alderantzikatu.',
    },
    en: {
      success: 'Gates aligned. Your logical reasoning with AND, OR, and NOT is rock solid.',
      partial: 'Good logic trace. Evaluate each gate cleanly from inputs to output.',
      retry: 'Remember: AND needs both true, OR needs at least one true, and NOT flips the value.',
      hint: 'Trace the signal gate by gate: AND = both 1, OR = at least one 1, NOT = flip.',
    },
  },
  polynomials: {
    es: {
      success: 'Expresión simplificada con rigor. Has agrupado términos semejantes sin errores de signo.',
      partial: 'Buen trabajo algebraico. Agrupa solo términos que compartan la misma variable y exponente.',
      retry: 'Revisa los signos al combinar coeficientes de términos con el mismo grado.',
      hint: 'Junta x² con x², x con x y números sueltos aparte, vigilando cada signo negativo.',
    },
    eu: {
      success: 'Adierazpena zorroztasunez sinplifikatuta. Gai antzekoak zeinu-akatsik gabe bildu dituzu.',
      partial: 'Lan aljebraiko ona. Bildu aldagai eta berretzaile bera duten gaiak soilik.',
      retry: 'Berrikusi zeinuak maila bereko gaien koefizienteak elkartzean.',
      hint: 'Elkartu x²-ak elkarrekin, x-ak elkarrekin eta zenbaki askeak aparte.',
    },
    en: {
      success: 'Clean polynomial simplification. You combined like terms with accurate signs.',
      partial: 'Good algebra work. Combine only terms sharing the same variable and exponent.',
      retry: 'Double-check every sign when combining coefficients of terms with the same degree.',
      hint: 'Group x² terms together, x terms together, and constants separately.',
    },
  },
  systems: {
    es: {
      success: 'Sistema estabilizado. Has encontrado el par (x, y) que cumple ambas ecuaciones.',
      partial: 'Casi estabilizado. Comprueba si tus valores de x e y verifican las dos ecuaciones a la vez.',
      retry: 'Prueba a sustituir el valor hallado en la segunda ecuación para verificar el sistema completo.',
      hint: 'Despeja una incógnita o suma/resta ambas ecuaciones para eliminar una variable.',
    },
    eu: {
      success: 'Sistema egonkortuta. Bi ekuazioak betetzen dituen (x, y) bikotea aurkitu duzu.',
      partial: 'Ia egonkortuta. Egiaztatu zure x eta y balioek bi ekuazioak aldi berean betetzen dituzten.',
      retry: 'Ordezkatu aurkitutako balioa bigarren ekuazioan sistema osoa egiaztatzeko.',
      hint: 'Askatu ezezagun bat edo batu/kendu bi ekuazioak aldagai bat ezabatzeko.',
    },
    en: {
      success: 'System stabilized. You found the (x, y) pair satisfying both equations.',
      partial: 'Nearly there. Verify that your x and y values satisfy both equations simultaneously.',
      retry: 'Plug your solution back into the second equation to confirm both constraints match.',
      hint: 'Isolate one variable or add/subtract the equations to eliminate a variable.',
    },
  },
  probability: {
    es: {
      success: 'Cálculo probabilístico fino. Has relacionado casos favorables y posibles con claridad.',
      partial: 'Buena estimación. Cuenta con calma todos los casos posibles antes de formar la fracción.',
      retry: 'Aplica la regla de Laplace: probabilidad = casos favorables / casos posibles.',
      hint: 'Cuenta primero el total de resultados posibles y luego cuántos cumplen la condición.',
    },
    eu: {
      success: 'Probabilitate-kalkulu zehatza. Aldeko eta kasu posibleak argi lotu dituzu.',
      partial: 'Estimazio ona. Zenbatu lasai kasu posible guztiak zatikia osatu aurretik.',
      retry: 'Aplikatu Laplaceren araua: probabilitatea = aldeko kasuak / kasu posibleak.',
      hint: 'Zenbatu lehenik emaitza posible guztiak eta gero baldintza betetzen dutenak.',
    },
    en: {
      success: 'Sharp probability reasoning. You linked favorable and total outcomes cleanly.',
      partial: 'Good estimate. Count every possible outcome carefully before building the ratio.',
      retry: 'Use probability = favorable outcomes divided by total equally likely outcomes.',
      hint: 'Count the total number of possible outcomes first, then count how many match the event.',
    },
  },
  general: {
    es: {
      success: 'Razonamiento claro y preciso. Has completado el reto matemático de Ku con soltura.',
      partial: 'Buen progreso. Revisa el paso donde dudaste para afianzar la estrategia.',
      retry: 'Cada intento te acerca a la solución. Descompón el problema en un paso más pequeño.',
      hint: 'Observa los datos clave del enunciado antes de operar.',
    },
    eu: {
      success: 'Arrazoiketa argi eta zehatza. Kuren erronka matematikoa erraz osatu duzu.',
      partial: 'Aurrerapen ona. Berrikusi zalantza izan duzun urratsa estrategia finkatzeko.',
      retry: 'Saiakera bakoitzak irtenbidera hurbiltzen zaitu. Banatu problema urrats txikiago batean.',
      hint: 'Behatu enuntziatuko datu nagusiak kalkulatu aurretik.',
    },
    en: {
      success: 'Clear, precise reasoning. You completed Ku’s math challenge with confidence.',
      partial: 'Good progress. Review the step that paused you to lock in the strategy.',
      retry: 'Every attempt builds clarity. Break the problem into one smaller step.',
      hint: 'Identify the key quantities in the prompt before computing.',
    },
  },
};

const BIRA_SKILL_FEEDBACK: Record<EuskaraFeedbackSkill | 'general', LocalizedOutcomeCopy> = {
  vocabulary: {
    es: {
      success: '¡Oso ondo! Has ampliado tu vocabulario en euskara con mucha soltura.',
      partial: 'Buen avance léxico. Relaciona cada palabra con su escena cotidiana para recordarla mejor.',
      retry: 'Las palabras nuevas se fijan al usarlas en contexto. ¡Prueba una ronda más!',
      hint: 'Fíjate en la raíz de la palabra y en el contexto de la frase.',
    },
    eu: {
      success: 'Oso ondo! Euskarako hiztegia erraztasunez aberastu duzu.',
      partial: 'Aurrerapen ona hiztegian. Lotu hitz bakoitza eguneroko egoera batekin hobeto gogoratzeko.',
      retry: 'Hitz berriak testuinguruan erabiliz finkatzen dira. Saiatu beste txanda batean!',
      hint: 'Erreparatu hitzaren erroari eta esaldiaren testuinguruari.',
    },
    en: {
      success: 'Oso ondo! You strengthened your Basque vocabulary smoothly.',
      partial: 'Good lexical progress. Link each word to an everyday scene to remember it faster.',
      retry: 'New words stick when seen in context. Try one more round!',
      hint: 'Look at the word stem and surrounding sentence cues.',
    },
  },
  declensions: {
    es: {
      success: 'Declinaciones clavadas. Has elegido el sufijo correcto según la función en la frase.',
      partial: 'Buen pulso con la deklinabidea. Pregúntate quién hace la acción (NOR/NORK) o dónde ocurre (NON).',
      retry: 'Observa si el verbo es transitivo o intransitivo para decidir entre NOR y NORK.',
      hint: 'Recuerda: -k marca sujeto agente (NORK), -n lugar (NON) y -ra dirección (NORA).',
    },
    eu: {
      success: 'Deklinabide bikaina! Esaldiko funtzioaren araberako atzizki zuzena aukeratu duzu.',
      partial: 'Pultsu ona deklinabidean. Galdetu zeure buruari nork egiten duen ekintza (NOR/NORK) edo non gertatzen den (NON).',
      retry: 'Begiratu aditza iragankorra ala iragangaitza den NOR eta NORK bereizteko.',
      hint: 'Gogoratu: -k (NORK), -n (NON) eta -ra (NORA) atzizkiek funtzio argia dute.',
    },
    en: {
      success: 'Spot-on declensions. You chose the exact Basque case ending for the sentence.',
      partial: 'Good work on deklinabidea. Ask who performs the action (NOR/NORK) or where it happens (NON).',
      retry: 'Check whether the verb is transitive to decide between NOR and NORK.',
      hint: 'Remember: -k marks the agent (NORK), -n location (NON), and -ra direction (NORA).',
    },
  },
  verbs: {
    es: {
      success: 'Concordancia verbal impecable. Has elegido el auxiliar y la persona exactos.',
      partial: 'Buen dominio del verbo. Comprueba quién realiza la acción y a quién afecta antes de elegir el auxiliar.',
      retry: 'Fíjate en el sujeto y el complemento para distinguir entre izan, ukan y el sistema NOR-NORI-NORK.',
      hint: 'Identifica primero el sujeto (ni, zu, hura…) y después el auxiliar que concuerda con él.',
    },
    eu: {
      success: 'Aditz-komunztadura bikaina. Laguntzailea eta pertsona zehatz aukeratu dituzu.',
      partial: 'Aditz-kontrol ona. Egiaztatu nork egiten duen ekintza eta nori eragiten dion laguntzailea aukeratu aurretik.',
      retry: 'Begiratu subjektuari eta osagarriei izan, ukan eta NOR-NORI-NORK bereizteko.',
      hint: 'Identifikatu lehenik subjektua (ni, zu, hura…) eta ondoren berarekin bat datorren laguntzailea.',
    },
    en: {
      success: 'Flawless verb agreement. You picked the exact Basque auxiliary and person.',
      partial: 'Good verb control. Check both subject and object before selecting the auxiliary.',
      retry: 'Match the auxiliary to who does the action and who receives it (NOR / NORI / NORK).',
      hint: 'Identify the subject first, then match the auxiliary form that agrees with it.',
    },
  },
  connectors: {
    es: {
      success: 'Cohesión de nivel C1. Has enlazado las ideas con conectores precisos y naturales.',
      partial: 'Buena cohesión. Distingue si la segunda idea añade causa, contraste o consecuencia.',
      retry: 'Lee las dos partes de la oración y comprueba qué relación lógica las une antes de elegir el conector.',
      hint: 'Comprueba si necesitas contraste (ordea, hala ere), causa (bait-, -lako) o consecuencia (beraz).',
    },
    eu: {
      success: 'C1 mailako kohesioa. Ideiak lokailu zehatz eta naturalekin lotu dituzu.',
      partial: 'Kohesio ona. Bereizi bigarren ideiak kausa, kontrasterik edo ondoriorik adierazten duen.',
      retry: 'Irakurri esaldiaren bi zatiak eta aztertu zein harreman logikok lotzen dituen lokailua aukeratu aurretik.',
      hint: 'Aztertu kontrastea (ordea, hala ere), kausa (bait-, -lako) edo ondorioa (beraz) behar duzun.',
    },
    en: {
      success: 'C1-grade cohesion. You linked the clauses with natural, accurate Basque connectors.',
      partial: 'Good cohesion. Check whether the second clause adds cause, contrast, or consequence.',
      retry: 'Read both halves of the sentence and check their logical link before picking the connector.',
      hint: 'Check if the link is contrast (ordea, hala ere), cause (bait-, -lako), or result (beraz).',
    },
  },
  rewrites: {
    es: {
      success: 'Berridazketa excelente. Has conservado el significado exacto cambiando la estructura.',
      partial: 'Muy buena aproximación. Verifica que no cambie el tiempo verbal ni el matiz de la oración original.',
      retry: 'Mantén intacta la idea principal y observa qué sufijo o subordinada exige el nuevo comienzo.',
      hint: 'Compara el sentido de la frase original con la estructura pedida antes de confirmar.',
    },
    eu: {
      success: 'Berridazketa bikaina! Esanahi zehatza gorde duzu egitura aldatuta.',
      partial: 'Hurbilketa oso ona. Egiaztatu aditz-denbora eta ñabardura berdin mantentzen direla.',
      retry: 'Gorde ideia nagusia ukitu gabe eta begiratu hasiera berriak zein menderagailu eskatzen duen.',
      hint: 'Alderatu jatorrizko esaldiaren zentzua eskatutako egiturarekin baieztatu aurretik.',
    },
    en: {
      success: 'Excellent rewrite. You preserved the exact meaning while transforming the structure.',
      partial: 'Very close. Verify that tense and nuance stay faithful to the original sentence.',
      retry: 'Keep the core meaning intact and check which subordinator fits the target pattern.',
      hint: 'Compare the original sentence meaning with the required clause pattern before submitting.',
    },
  },
  idioms: {
    es: {
      success: '¡Dominio de esamoldeak! Has captado el sentido idiomático más allá de la traducción literal.',
      partial: 'Buen oído para las expresiones hechas. Piensa en la imagen cultural que evocan, no solo palabra por palabra.',
      retry: 'Los modismos en euskara tienen sentido figurado: relacionalos con la situación comunicativa.',
      hint: 'Evita traducir palabra por palabra; busca la intención o emoción de la expresión.',
    },
    eu: {
      success: 'Esamoldeen kontrol bikaina! Zentzu idiomatikoa literalki itzuli gabe harrapatu duzu.',
      partial: 'Belarri ona esamoldeetarako. Pentsatu irudi kulturalean, ez hitzez hitzeko itzulpenean.',
      retry: 'Euskarazko esamoldeek zentzu figuratua dute: lotu komunikazio-egoerarekin.',
      hint: 'Ez itzuli hitzez hitz; bilatu esamoldearen benetako asmoa edo ñabardura.',
    },
    en: {
      success: 'Strong idiom sense! You caught the figurative meaning beyond literal translation.',
      partial: 'Good instinct for Basque idioms. Think of the everyday situation rather than word-for-word meaning.',
      retry: 'Idioms carry figurative meaning—connect the phrase to the real-life context.',
      hint: 'Avoid literal word-by-word translation and look for the speaker’s intent.',
    },
  },
  reading: {
    es: {
      success: 'Comprensión muy atenta. Has localizado las ideas clave y el vocabulario del texto.',
      partial: 'Buena lectura. Relee la frase del texto donde aparece el detalle clave para confirmarlo.',
      retry: 'Vuelve al párrafo con calma y busca las palabras clave antes de contestar.',
      hint: 'Localiza en el texto el verbo o el dato concreto que responde a la pregunta.',
    },
    eu: {
      success: 'Ulermen oso arretatsua. Testuko ideia nagusiak eta hiztegia ederki kokatu dituzu.',
      partial: 'Irakurketa ona. Berrirakurri xehetasun nagusia agertzen den esaldia egiaztatzeko.',
      retry: 'Itzuli paragrafora lasai eta bilatu hitz gakoak erantzun aurretik.',
      hint: 'Kokatu testuan galderari erantzuten dion datu edo aditz zehatza.',
    },
    en: {
      success: 'Attentive reading. You spotted the key ideas and vocabulary in the passage.',
      partial: 'Good reading. Re-read the sentence holding the key detail to confirm your choice.',
      retry: 'Return to the paragraph calmly and scan for the key phrase before answering.',
      hint: 'Locate the specific verb or detail in the passage that answers the question.',
    },
  },
  general: {
    es: {
      success: '¡Bikain! Has avanzado con confianza por el mundo del euskara con Bira.',
      partial: 'Buen paso adelante. Repite la ronda para que la expresión salga todavía más natural.',
      retry: 'Poco a poco se hace camino: lee con calma y vuelve a intentarlo.',
      hint: 'Escucha o lee la frase completa para apoyarte en el contexto.',
    },
    eu: {
      success: 'Bikain! Konfiantzaz egin duzu aurrera Birarekin euskararen munduan.',
      partial: 'Aurrerapauso ona. Errepikatu txanda espresioa are naturalago ateratzeko.',
      retry: 'Pixkanaka egiten da bidea: irakurri lasai eta saiatu berriro.',
      hint: 'Irakurri edo entzun esaldi osoa testuinguruan oinarritzeko.',
    },
    en: {
      success: 'Bikain! You moved confidently through Bira’s Basque world.',
      partial: 'Good step forward. Replay once to make the structure feel even more natural.',
      retry: 'Step by step builds fluency—read calmly and try again.',
      hint: 'Read or listen to the full sentence to use context clues.',
    },
  },
};

const KIMU_GENERAL_FEEDBACK: LocalizedOutcomeCopy = {
  es: {
    success: '¡Gran avance hoy! Cada reto completado fortalece tu camino en IkasiGune.',
    partial: 'Buen progreso. Has dado un paso sólido; una ronda más lo dejará dominado.',
    retry: 'Aprender es intentarlo con curiosidad. Revisa el paso y vuelve a probar.',
    hint: 'Observa con calma los datos del reto antes de dar el siguiente paso.',
  },
  eu: {
    success: 'Aurrerapen bikaina gaur! Osatutako erronka bakoitzak zure bidea sendotzen du IkasiGunen.',
    partial: 'Aurrerapen ona. Urrats sendoa eman duzu; beste txanda batekin menperatuko duzu.',
    retry: 'Ikastea jakin-minez saiatzea da. Berrikusi urratsa eta saiatu berriro.',
    hint: 'Behatu lasai erronkaren datuak hurrengo urratsa eman aurretik.',
  },
  en: {
    success: 'Great progress today! Every completed challenge strengthens your IkasiGune journey.',
    partial: 'Solid step forward. One more quick round will make it feel effortless.',
    retry: 'Learning grows through curiosity. Review the step and give it another try.',
    hint: 'Look calmly at the challenge details before making your next move.',
  },
};

const HINT_ACKNOWLEDGMENT: Record<FeedbackLanguage, string> = {
  es: ' Usar una pista a tiempo también es una gran estrategia de aprendizaje.',
  eu: ' Pista bat garaiz erabiltzea ere ikasteko estrategia bikaina da.',
  en: ' Using a hint at the right moment is a smart learning strategy too.',
};

export function getContextualGuardianFeedback(input: GuardianFeedbackInput): string {
  const language: FeedbackLanguage = input.language ?? 'es';
  const skill = input.skill ?? 'general';
  const outcome = input.outcome;

  let base: string;
  if (input.guardian === 'doinu') {
    const entry =
      DOINU_SKILL_FEEDBACK[skill as MusicFeedbackSkill | 'general'] ??
      DOINU_SKILL_FEEDBACK.general;
    base = entry[language][outcome];
  } else if (input.guardian === 'ku') {
    const entry =
      KU_SKILL_FEEDBACK[skill as MathFeedbackSkill | 'general'] ?? KU_SKILL_FEEDBACK.general;
    base = entry[language][outcome];
  } else if (input.guardian === 'bira') {
    const entry =
      BIRA_SKILL_FEEDBACK[skill as EuskaraFeedbackSkill | 'general'] ??
      BIRA_SKILL_FEEDBACK.general;
    base = entry[language][outcome];
  } else {
    base = KIMU_GENERAL_FEEDBACK[language][outcome];
  }

  if (input.usedHint && outcome === 'success') {
    return `${base}${HINT_ACKNOWLEDGMENT[language]}`;
  }
  return base;
}

export function resolveMusicGameSkill(gameId: string): MusicFeedbackSkill {
  switch (gameId) {
    case 'rhythm-highway':
    case 'rhythm-dictation':
    case 'rhythm-performance':
    case 'measure-surgeon':
      return 'rhythm';
    case 'ear-training':
    case 'interval-invaders':
      return 'ear';
    case 'music-trivia':
      return 'culture';
    case 'note-reading':
    case 'note-placement':
    case 'falling-notes':
    case 'melody-detective':
    case 'pitch-runner':
    case 'scale-chord-architect':
    case 'musical-memory':
    default:
      return 'theory';
  }
}

export function resolveMathChapterSkill(chapterId: string): MathFeedbackSkill {
  switch (chapterId) {
    case 'puente-tablas':
      return 'tables';
    case 'taller-simetrias':
    case 'mosaico-simetrias':
      return 'symmetry';
    case 'laberinto-tesoro':
    case 'radar-coordenadas':
    case 'radar-cartesiano':
      return 'coordinates';
    case 'mercado-inventos':
    case 'mercado-monedas':
      return 'money';
    case 'fabrica-pociones':
      return 'fractions';
    case 'faro-isla':
    case 'faro-relampago':
      return 'mixed';
    case 'ascensor-enteros':
      return 'integers';
    case 'balanza-ecuaciones':
      return 'algebra';
    case 'boveda-primos':
      return 'primes';
    case 'circuito-pemdas':
      return 'pemdas';
    case 'observatorio-proporciones':
      return 'proportions';
    case 'canon-parabolico':
      return 'quadratics';
    case 'laser-pitagoras':
      return 'pythagoras';
    case 'esclusa-logica':
      return 'logic';
    case 'forja-identidades':
    case 'forja-polinomios':
      return 'polynomials';
    case 'reactor-sistemas':
      return 'systems';
    case 'orbita-probabilidad':
      return 'probability';
    default:
      return 'mixed';
  }
}
