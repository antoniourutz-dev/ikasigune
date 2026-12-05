import type { CampusLanguage } from '../campus/i18n';
import type { GuardianId, GuardianMood } from './guardianCatalog';

/**
 * IkasiGune Unified World & Pedagogical Guardian Architecture
 *
 * Centralizes the 4 active worlds (plus extensible future worlds like Ciencias),
 * their guardian identities, chromatic systems, and 9 pedagogical states.
 */

export type WorldId = 'campus' | 'matematicas' | 'musica' | 'euskara' | 'ciencias';

export type PedagogicalState =
  | 'welcome'
  | 'explain'
  | 'reflect'
  | 'listen'
  | 'challenge'
  | 'hint'
  | 'corrective'
  | 'celebrate'
  | 'recommend';

export interface LocalizedString {
  es: string;
  eu: string;
  en: string;
}

export interface WorldPalette {
  accentHex: string;
  accentHoverHex: string;
  canvasBgClass: string;
  surfaceTintClass: string;
  surfaceBorderClass: string;
  accentBgClass: string;
  accentHoverBgClass: string;
  accentTextClass: string;
  progressBarClass: string;
  topStripClass: string;
  focusRingClass: string;
}

export interface WorldDefinition {
  id: WorldId;
  guardianId: GuardianId;
  worldName: LocalizedString;
  worldSubtitle: LocalizedString;
  elementMotif: LocalizedString;
  personality: LocalizedString;
  roleLabel: LocalizedString;
  palette: WorldPalette;
  stateMessages: Record<PedagogicalState, LocalizedString>;
}

/** Maps each of the 9 pedagogical states to a natural guardian visual pose. */
export const PEDAGOGICAL_STATE_MOOD: Record<PedagogicalState, GuardianMood> = {
  welcome: 'wave',
  explain: 'idle',
  reflect: 'thinking',
  listen: 'idle',
  challenge: 'encourage',
  hint: 'thinking',
  corrective: 'encourage',
  celebrate: 'celebrate',
  recommend: 'wave',
};

export const PEDAGOGICAL_STATE_LABELS: Record<PedagogicalState, LocalizedString> = {
  welcome: { es: 'Bienvenida', eu: 'Ongi etorri', en: 'Welcome' },
  explain: { es: 'Explicación', eu: 'Azalpena', en: 'Explanation' },
  reflect: { es: 'Reflexión', eu: 'Gogoeta', en: 'Reflection' },
  listen: { es: 'Escucha activa', eu: 'Entzute aktiboa', en: 'Active listening' },
  challenge: { es: 'Reto', eu: 'Erronka', en: 'Challenge' },
  hint: { es: 'Pista guiada', eu: 'Pista gidatua', en: 'Guided hint' },
  corrective: { es: 'Acompañamiento', eu: 'Laguntza', en: 'Constructive tip' },
  celebrate: { es: 'Logro', eu: 'Lorpena', en: 'Milestone' },
  recommend: { es: 'Siguiente paso', eu: 'Hurrengo pausoa', en: 'Next step' },
};

export const WORLD_THEMES: Record<WorldId, WorldDefinition> = {
  campus: {
    id: 'campus',
    guardianId: 'kimu',
    worldName: {
      es: 'El bosque de Kimu',
      eu: 'Kimuren basoa',
      en: 'Kimu’s Forest',
    },
    worldSubtitle: {
      es: 'Crecimiento, curiosidad y aprendizaje compartido',
      eu: 'Hazkundea, jakin-mina eta ikaskuntza partekatua',
      en: 'Growth, curiosity, and shared learning',
    },
    elementMotif: {
      es: 'Bosque vivo, piedra y brotes naturales',
      eu: 'Baso bizia, harria eta kimu naturalak',
      en: 'Living forest, stone, and natural sprouts',
    },
    personality: {
      es: 'Cercano, sereno y curioso; coordina tu camino y te conecta con cada guardián.',
      eu: 'Hurbila, lasaia eta jakin-mintsua; zure ibilbidea antolatzen du.',
      en: 'Warm, calm, and curious; coordinates your path and connects you with each guardian.',
    },
    roleLabel: {
      es: 'Guardián principal de IkasiGune',
      eu: 'IkasiGuneko zaindari nagusia',
      en: 'Lead guardian of IkasiGune',
    },
    palette: {
      accentHex: '#4B6E2A',
      accentHoverHex: '#3B5720',
      canvasBgClass: 'bg-[#F7F8F4] dark:bg-[#0D130E]',
      surfaceTintClass: 'bg-[#F2F5EA] dark:bg-[#172118]',
      surfaceBorderClass: 'border-[#DCE4CE] dark:border-[#2A3B2B]',
      accentBgClass: 'bg-[#4B6E2A] dark:bg-[#5E8636]',
      accentHoverBgClass: 'hover:bg-[#3B5720] dark:hover:bg-[#4E722B]',
      accentTextClass: 'text-[#3F5F22] dark:text-[#A9CE7A]',
      progressBarClass: 'bg-[#4B6E2A] dark:bg-[#84B354]',
      topStripClass: 'bg-[#4B6E2A]',
      focusRingClass: 'focus-visible:outline-[#4B6E2A]',
    },
    stateMessages: {
      welcome: {
        es: 'Bienvenido al bosque de Kimu. Hoy vamos a avanzar con calma y curiosidad.',
        eu: 'Ongi etorri Kimuren basora. Gaur lasai eta jakin-minez egingo dugu aurrera.',
        en: 'Welcome to Kimu’s Forest. Today we move forward with calm curiosity.',
      },
      explain: {
        es: 'Cada sesión combina comprender una idea, practicarla y comprobar lo que ya dominas.',
        eu: 'Saio bakoitzak ideia bat ulertzea, praktikatzea eta ikasitakoa egiaztatzea uztartzen ditu.',
        en: 'Each session blends understanding an idea, practising it, and checking what you master.',
      },
      reflect: {
        es: 'Mira con calma lo que ya has consolidado y elige qué quieres fortalecer hoy.',
        eu: 'Begiratu lasai zer sendotu duzun eta aukeratu gaur zer indartu nahi duzun.',
        en: 'Take a moment to look at what you have consolidated and pick what to strengthen today.',
      },
      listen: {
        es: 'Tomarse unos segundos para observar y escuchar marca la diferencia.',
        eu: 'Segundo batzuk hartzea behatzeko eta entzuteko funtsezkoa da.',
        en: 'Taking a few seconds to observe and listen makes all the difference.',
      },
      challenge: {
        es: 'Tienes una ruta lista para hoy. Un paso claro vale más que diez con prisa.',
        eu: 'Gaurko ibilbidea prest duzu. Pauso argi batek presazko hamarrek baino gehiago balio du.',
        en: 'Your route for today is ready. One clear step beats ten rushed ones.',
      },
      hint: {
        es: 'Si dudas por dónde empezar, sigue el orden sugerido en «Hoy con Kimu».',
        eu: 'Nondik hasi zalantza baduzu, jarraitu «Gaur Kimurekin» ataleko ordenari.',
        en: 'If you are unsure where to start, follow the suggested order in “Today with Kimu”.',
      },
      corrective: {
        es: 'Equivocarse forma parte del camino: nos muestra exactamente qué conviene repasar.',
        eu: 'Akatsak bidearen parte dira: zehazki zer berrikusi behar den erakusten digute.',
        en: 'Mistakes are part of the path: they show us exactly what is worth reviewing.',
      },
      celebrate: {
        es: 'Gran trabajo constante. Cada paso real deja huella en lo que sabes hacer.',
        eu: 'Lan bikaina eta jarraitua. Benetako pauso bakoitzak arrastoa uzten du.',
        en: 'Steady, meaningful work. Every real step builds lasting mastery.',
      },
      recommend: {
        es: 'Te he preparado el siguiente paso teniendo en cuenta tu actividad real.',
        eu: 'Zure benetako jarduera kontuan hartuta prestatu dut hurrengo pausoa.',
        en: 'I prepared your next step based on your actual learning activity.',
      },
    },
  },

  matematicas: {
    id: 'matematicas',
    guardianId: 'ku',
    worldName: {
      es: 'Las montañas de Ku',
      eu: 'Kuren mendiak',
      en: 'Ku’s Mountains',
    },
    worldSubtitle: {
      es: 'Lógica, precisión, geometría y razonamiento visual',
      eu: 'Logika, zehaztasuna, geometria eta arrazoiketa bisuala',
      en: 'Logic, precision, geometry, and visual reasoning',
    },
    elementMotif: {
      es: 'Formaciones minerales, cristales y aristas geométricas',
      eu: 'Mineral-formazioak, kristalak eta ertz geometrikoak',
      en: 'Mineral ridges, crystals, and geometric facets',
    },
    personality: {
      es: 'Observador, sereno y metódico; te ayuda a descomponer problemas en pasos claros.',
      eu: 'Behatzailea, lasaia eta metodikoa; problemak pauso argietan zatitzen laguntzen dizu.',
      en: 'Observant, calm, and methodical; helps you break problems into clear steps.',
    },
    roleLabel: {
      es: 'Guardián de las matemáticas',
      eu: 'Matematikaren zaindaria',
      en: 'Guardian of mathematics',
    },
    palette: {
      accentHex: '#58527A',
      accentHoverHex: '#454063',
      canvasBgClass: 'bg-[#F6F5F9] dark:bg-[#111018]',
      surfaceTintClass: 'bg-[#F0EFF6] dark:bg-[#1D1B2B]',
      surfaceBorderClass: 'border-[#DCD9EA] dark:border-[#322F48]',
      accentBgClass: 'bg-[#58527A] dark:bg-[#6E6796]',
      accentHoverBgClass: 'hover:bg-[#454063] dark:hover:bg-[#5E5784]',
      accentTextClass: 'text-[#4B456B] dark:text-[#C0B9E0]',
      progressBarClass: 'bg-[#58527A] dark:bg-[#958EC2]',
      topStripClass: 'bg-[#58527A]',
      focusRingClass: 'focus-visible:outline-[#58527A]',
    },
    stateMessages: {
      welcome: {
        es: 'Bienvenido a las montañas de Ku. Observa el patrón antes de calcular.',
        eu: 'Ongi etorri Kuren mendietara. Behatu eredua kalkulatu aurretik.',
        en: 'Welcome to Ku’s Mountains. Observe the pattern before calculating.',
      },
      explain: {
        es: 'Descompón el problema en partes pequeñas: verás la relación con claridad.',
        eu: 'Zatitu problema zati txikietan: harremana argi ikusiko duzu.',
        en: 'Break the problem into smaller parts so the relationship becomes clear.',
      },
      reflect: {
        es: '¿Por qué funciona este resultado? Comprobar el razonamiento fija la idea.',
        eu: 'Zergatik funtzionatzen du emaitza honek? Arrazoiketa egiaztatzeak ideia finkatzen du.',
        en: 'Why does this result work? Checking the reasoning locks in the concept.',
      },
      listen: {
        es: 'Lee despacio cada dato del enunciado y separa lo que sabes de lo que buscas.',
        eu: 'Irakurri poliki enuntziatuko datu bakoitza eta bereizi dakizuna eta bilatzen duzuna.',
        en: 'Read each detail carefully and separate what you know from what you need.',
      },
      challenge: {
        es: 'Nuevo reto en la cumbre: aplica tu estrategia con precisión.',
        eu: 'Erronka berria gailurrean: aplikatu zure estrategia zehaztasunez.',
        en: 'New ridge challenge: apply your strategy with precision.',
      },
      hint: {
        es: 'Prueba a visualizar el cálculo o simplificar los números primero.',
        eu: 'Saiatu kalkulua irudikatzen edo zenbakiak lehenengo sinplifikatzen.',
        en: 'Try visualizing the operation or simplifying the numbers first.',
      },
      corrective: {
        es: 'Buen intento. Revisa el paso intermedio: el error señala dónde ajustar tu método.',
        eu: 'Saiakera ona. Berrikusi tarteko pausoa: akatsak metodoa non doitu erakusten du.',
        en: 'Good attempt. Check the middle step: the mismatch shows where to adjust your method.',
      },
      celebrate: {
        es: 'Razonamiento sólido. Has resuelto el desafío con precisión.',
        eu: 'Arrazoiketa sendoa. Erronka zehaztasunez ebatzi duzu.',
        en: 'Solid reasoning. You solved the challenge with precision.',
      },
      recommend: {
        es: 'Te sugiero practicar un tema clave o consolidar lo que necesita refuerzo.',
        eu: 'Gai nagusi bat praktikatzea edo indartu beharrekoa lantzea proposatzen dizut.',
        en: 'I suggest practising a core topic or reinforcing what needs a closer look.',
      },
    },
  },

  musica: {
    id: 'musica',
    guardianId: 'doinu',
    worldName: {
      es: 'El valle de los sonidos',
      eu: 'Soinuen harana',
      en: 'Valley of Sounds',
    },
    worldSubtitle: {
      es: 'Ritmo, armonía, escucha activa y creatividad musical',
      eu: 'Erritmoa, harmonia, entzute aktiboa eta sormen musikala',
      en: 'Rhythm, harmony, active listening, and musical creativity',
    },
    elementMotif: {
      es: 'Ondas sonoras, resonancia y luz cálida de valle',
      eu: 'Soinu-uhinak, erresonantzia eta haraneko argi beroa',
      en: 'Sound waves, resonance, and warm valley light',
    },
    personality: {
      es: 'Expresivo, atento y cálido; te invita a escuchar antes de responder y a crear música.',
      eu: 'Adierazkorra, adi eta beroa; erantzun aurretik entzutera eta musika sortzera gonbidatzen zaitu.',
      en: 'Expressive, attentive, and warm; invites you to listen before answering and create.',
    },
    roleLabel: {
      es: 'Guardián de la música',
      eu: 'Musikaren zaindaria',
      en: 'Guardian of music',
    },
    palette: {
      accentHex: '#B4691E',
      accentHoverHex: '#945414',
      canvasBgClass: 'bg-[#FBF8F3] dark:bg-[#120F0C]',
      surfaceTintClass: 'bg-[#FAF3E6] dark:bg-[#1E1812]',
      surfaceBorderClass: 'border-[#EBDCB8] dark:border-[#3B2E1E]',
      accentBgClass: 'bg-[#B4691E] dark:bg-[#D28534]',
      accentHoverBgClass: 'hover:bg-[#945414] dark:hover:bg-[#B86E22]',
      accentTextClass: 'text-[#965414] dark:text-[#F0B469]',
      progressBarClass: 'bg-[#B4691E] dark:bg-[#E09B4B]',
      topStripClass: 'bg-[#B4691E]',
      focusRingClass: 'focus-visible:outline-[#B4691E]',
    },
    stateMessages: {
      welcome: {
        es: 'Bienvenido al valle de los sonidos. Escucha el pulso y deja que guíe tu oído.',
        eu: 'Ongi etorri soinuen haranera. Entzun pultsua eta utzi zure belarria gidatzen.',
        en: 'Welcome to the Valley of Sounds. Listen to the pulse and let it guide your ear.',
      },
      explain: {
        es: 'En música, altura y duración trabajan juntas: observa el pentagrama y escucha.',
        eu: 'Musikan altuerak eta iraupenak batera lan egiten dute: begiratu pentagrama eta entzun.',
        en: 'In music, pitch and duration work together: look at the staff and listen.',
      },
      reflect: {
        es: 'Compara cómo suena una frase cuando cambias el tempo o el matiz.',
        eu: 'Konparatu nola entzuten den esaldi bat tempoa edo ñabardura aldatzean.',
        en: 'Compare how a phrase sounds when you shift tempo or dynamics.',
      },
      listen: {
        es: 'Escucha primero con atención. Puedes repetir el sonido tantas veces como necesites.',
        eu: 'Entzun lehenengo arretaz. Behar adina aldiz errepika dezakezu soinua.',
        en: 'Listen closely first. You can replay the sound as many times as you need.',
      },
      challenge: {
        es: 'Mantén el pulso estable y confía en tu oído musical.',
        eu: 'Mantendu pultsu egonkorra eta fidatu zure musika-belarriaz.',
        en: 'Keep a steady pulse and trust your musical ear.',
      },
      hint: {
        es: 'Canta mentalmente la primera nota de referencia antes de elegir.',
        eu: 'Abestu buruan lehenengo erreferentzia-nota aukeratu aurretik.',
        en: 'Sing the first reference note in your head before choosing.',
      },
      corrective: {
        es: 'Casi afinado. Vuelve a escuchar el intervalo: tu oído se entrena comparando.',
        eu: 'Ia afinatuta. Entzun berriro tartea: belarria alderatuz trebatzen da.',
        en: 'Almost in tune. Replay the interval: your ear sharpens by comparing.',
      },
      celebrate: {
        es: 'Excelente oído y sentido del ritmo. Esa frase sonó con claridad.',
        eu: 'Belarri eta erritmo bikaina. Esaldi horrek argi jo du.',
        en: 'Sharp ear and steady rhythm. That phrase came through clearly.',
      },
      recommend: {
        es: 'Combina un juego auditivo con unos minutos en el instrumento virtual.',
        eu: 'Uztartu entzumen-jolas bat eta minutu batzuk instrumentu birtualean.',
        en: 'Pair an ear-training game with a few minutes on the virtual instrument.',
      },
    },
  },

  euskara: {
    id: 'euskara',
    guardianId: 'bira',
    worldName: {
      es: 'El río de las palabras',
      eu: 'Hitzen ibaia',
      en: 'River of Words',
    },
    worldSubtitle: {
      es: 'Comunicación, vocabulario vivo y fluidez en euskera',
      eu: 'Komunikazioa, hiztegi bizia eta euskararen jariotasuna',
      en: 'Communication, living vocabulary, and Basque fluency',
    },
    elementMotif: {
      es: 'Agua clara, corrientes fluidas y puentes de conversación',
      eu: 'Ur garbia, korronte biziak eta elkarrizketa-zubiak',
      en: 'Clear water, flowing currents, and conversation bridges',
    },
    personality: {
      es: 'Fluida, comunicativa y alentadora; convierte cada palabra en una herramienta real.',
      eu: 'Jariotsua, komunikatiboa eta animatzailea; hitz bakoitza benetako tresna bihurtzen du.',
      en: 'Fluent, communicative, and encouraging; turns every word into a real-world tool.',
    },
    roleLabel: {
      es: 'Guardiana del euskera',
      eu: 'Euskararen zaindaria',
      en: 'Guardian of Basque',
    },
    palette: {
      accentHex: '#0F7E86',
      accentHoverHex: '#0B636A',
      canvasBgClass: 'bg-[#F4F9F9] dark:bg-[#0B1517]',
      surfaceTintClass: 'bg-[#EBF6F6] dark:bg-[#122427]',
      surfaceBorderClass: 'border-[#CCE6E7] dark:border-[#1E3B40]',
      accentBgClass: 'bg-[#0F7E86] dark:bg-[#1999A2]',
      accentHoverBgClass: 'hover:bg-[#0B636A] dark:hover:bg-[#147E86]',
      accentTextClass: 'text-[#0B6870] dark:text-[#6FD3D8]',
      progressBarClass: 'bg-[#0F7E86] dark:bg-[#38BDC3]',
      topStripClass: 'bg-[#0F7E86]',
      focusRingClass: 'focus-visible:outline-[#0F7E86]',
    },
    stateMessages: {
      welcome: {
        es: 'Ongi etorri al río de las palabras. Cada frase abre un puente nuevo.',
        eu: 'Ongi etorri hitzen ibaira. Esaldi bakoitzak zubi berri bat irekitzen du.',
        en: 'Ongi etorri to the River of Words. Every phrase opens a new bridge.',
      },
      explain: {
        es: 'Fíjate en la terminación (deklinabidea) y en el orden natural de la frase.',
        eu: 'Erreparatu atzizkiari (deklinabideari) eta esaldiaren ordena naturalari.',
        en: 'Notice the suffix (declension) and the natural word order of the sentence.',
      },
      reflect: {
        es: 'Intenta decir la frase en voz alta: el ritmo del euskera te ayuda a recordarla.',
        eu: 'Saiatu esaldia ozen esaten: euskararen erritmoak gogoratzen laguntzen du.',
        en: 'Try saying the phrase out loud: the rhythm of Basque helps it stick.',
      },
      listen: {
        es: 'Escucha la pronunciación con calma antes de construir tu respuesta.',
        eu: 'Entzun ahoskera lasai zure erantzuna eraiki aurretik.',
        en: 'Listen calmly to the pronunciation before building your answer.',
      },
      challenge: {
        es: 'Cruza la corriente usando el vocabulario y el verbo adecuados.',
        eu: 'Zeharkatu korrontea hiztegi eta aditz egokiak erabiliz.',
        en: 'Cross the current using the right vocabulary and verb form.',
      },
      hint: {
        es: 'Observa quién realiza la acción (Nor / Nork) antes de elegir el auxiliar.',
        eu: 'Begiratu nork egiten duen ekintza (Nor / Nork) laguntzailea aukeratu aurretik.',
        en: 'Look at who performs the action (Nor / Nork) before picking the auxiliary verb.',
      },
      corrective: {
        es: 'Muy cerca. Compara la forma correcta con tu respuesta y verás el matiz enseguida.',
        eu: 'Oso hurbil. Alderatu forma zuzena zure erantzunarekin eta berehala ikusiko duzu ñabardura.',
        en: 'Very close. Compare the target form with your answer to spot the nuance right away.',
      },
      celebrate: {
        es: 'Bikain! Tus palabras fluyen con cada vez más seguridad.',
        eu: 'Bikain! Zure hitzak gero eta segurtasun handiagoz isurtzen dira.',
        en: 'Bikain! Your words are flowing with growing confidence.',
      },
      recommend: {
        es: 'Alterna un capítulo de mundo con una lectura breve para afianzar expresiones.',
        eu: 'Txandakatu munduko kapitulu bat eta irakurmen labur bat esamoldeak finkatzeko.',
        en: 'Alternate a world chapter with a short reading to reinforce expressions.',
      },
    },
  },

  ciencias: {
    id: 'ciencias',
    guardianId: 'kimu',
    worldName: {
      es: 'El jardín de las semillas',
      eu: 'Hazien lorategia',
      en: 'Garden of Seeds',
    },
    worldSubtitle: {
      es: 'Observación científica, naturaleza y experimentos (próximamente)',
      eu: 'Behaketa zientifikoa, natura eta esperimentuak (laster)',
      en: 'Scientific observation, nature, and experiments (planned)',
    },
    elementMotif: {
      es: 'Hojas botánicas, lupa y cuaderno de campo',
      eu: 'Hosto botanikoak, lupa eta landa-koadernoa',
      en: 'Botanical leaves, lens, and field notebook',
    },
    personality: {
      es: 'Próximo mundo en preparación dentro de la familia de guardianes.',
      eu: 'Prestaketa-fasean dagoen hurrengo mundua zaindarien familian.',
      en: 'Upcoming world currently in design within the guardian family.',
    },
    roleLabel: {
      es: 'Próxima asignatura de IkasiGune',
      eu: 'IkasiGuneko hurrengo ikasgaia',
      en: 'Upcoming IkasiGune subject',
    },
    palette: {
      accentHex: '#2F6F5E',
      accentHoverHex: '#24584A',
      canvasBgClass: 'bg-[#F4F8F6] dark:bg-[#0D1513]',
      surfaceTintClass: 'bg-[#EAF3EF] dark:bg-[#152420]',
      surfaceBorderClass: 'border-[#CDE2DA] dark:border-[#243D35]',
      accentBgClass: 'bg-[#2F6F5E] dark:bg-[#3F8E79]',
      accentHoverBgClass: 'hover:bg-[#24584A] dark:hover:bg-[#317563]',
      accentTextClass: 'text-[#245C4D] dark:text-[#84CCB8]',
      progressBarClass: 'bg-[#2F6F5E] dark:bg-[#52A890]',
      topStripClass: 'bg-[#2F6F5E]',
      focusRingClass: 'focus-visible:outline-[#2F6F5E]',
    },
    stateMessages: {
      welcome: {
        es: 'Este mundo de ciencias está en diseño para futuras versiones de IkasiGune.',
        eu: 'Zientzien mundu hau diseinu-fasean dago IkasiGuneren hurrengo bertsioetarako.',
        en: 'This science world is currently being designed for future IkasiGune releases.',
      },
      explain: {
        es: 'Observar, formular hipótesis y comprobar serán sus pilares.',
        eu: 'Behatzea, hipotesiak egitea eta egiaztatzea izango dira bere zutabeak.',
        en: 'Observing, hypothesizing, and testing will be its core pillars.',
      },
      reflect: {
        es: '¿Qué fenómenos naturales te gustaría experimentar primero?',
        eu: 'Zein fenomeno natural esperimentatu nahiko zenuke lehenengo?',
        en: 'Which natural phenomena would you like to experiment with first?',
      },
      listen: {
        es: 'La ciencia empieza escuchando preguntas curiosas.',
        eu: 'Zientzia galdera jakin-mintsuak entzunez hasten da.',
        en: 'Science begins by listening to curious questions.',
      },
      challenge: {
        es: 'Próximamente podrás resolver retos de laboratorio.',
        eu: 'Laster laborategiko erronkak ebatzi ahal izango dituzu.',
        en: 'Soon you will be able to solve lab challenges here.',
      },
      hint: {
        es: 'Mientras llega Ciencias, sigue entrenando lógica con Ku.',
        eu: 'Zientziak iritsi bitartean, jarraitu logika entrenatzen Kurekin.',
        en: 'While Science arrives, keep training logic with Ku.',
      },
      corrective: {
        es: 'En ciencia cada experimento fallido aporta información valiosa.',
        eu: 'Zientzian huts egindako esperimentu bakoitzak informazio baliotsua ematen du.',
        en: 'In science, every failed experiment provides valuable evidence.',
      },
      celebrate: {
        es: '¡Gran espíritu investigador!',
        eu: 'Ikertzaile espiritu bikaina!',
        en: 'Great scientific curiosity!',
      },
      recommend: {
        es: 'Explora los tres mundos activos mientras preparamos Ciencias.',
        eu: 'Arakatu aktibo dauden hiru munduak Zientziak prestatzen ditugun bitartean.',
        en: 'Explore the three active worlds while we prepare Science.',
      },
    },
  },
};

export function getWorldTheme(worldId: WorldId): WorldDefinition {
  return WORLD_THEMES[worldId];
}

export function getWorldName(worldId: WorldId, lang: CampusLanguage): string {
  return WORLD_THEMES[worldId].worldName[lang] ?? WORLD_THEMES[worldId].worldName.es;
}

export function getPedagogicalMessage(
  worldId: WorldId,
  state: PedagogicalState,
  lang: CampusLanguage
): string {
  const def = WORLD_THEMES[worldId];
  return def.stateMessages[state][lang] ?? def.stateMessages[state].es;
}

export function getPedagogicalStateLabel(
  state: PedagogicalState,
  lang: CampusLanguage
): string {
  return PEDAGOGICAL_STATE_LABELS[state][lang] ?? PEDAGOGICAL_STATE_LABELS[state].es;
}

export function getMoodForPedagogicalState(state: PedagogicalState): GuardianMood {
  return PEDAGOGICAL_STATE_MOOD[state];
}
