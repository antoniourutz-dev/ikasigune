import type {
  ClefType,
  GameId,
  GameLaunchConfig,
  Language,
  LearningCategory,
  MusicalNote,
} from '../types/music';

export interface GameCatalogItem {
  id: GameId;
  category: LearningCategory;
  isArcade?: boolean;
  accentBg: string;
  accentText: string;
  defaultConfig: GameLaunchConfig;
}

export const GAME_CATALOG: GameCatalogItem[] = [
  {
    id: 'rhythm-highway',
    category: 'rhythm',
    isArcade: true,
    accentBg: 'bg-amber-50 dark:bg-amber-950/40',
    accentText: 'text-amber-700 dark:text-amber-300',
    defaultConfig: { gameId: 'rhythm-highway', level: 1 },
  },
  {
    id: 'pitch-runner',
    category: 'theory',
    isArcade: true,
    accentBg: 'bg-sky-50 dark:bg-sky-950/40',
    accentText: 'text-sky-700 dark:text-sky-300',
    defaultConfig: { gameId: 'pitch-runner', level: 1 },
  },
  {
    id: 'interval-invaders',
    category: 'ear',
    isArcade: true,
    accentBg: 'bg-emerald-50 dark:bg-emerald-950/40',
    accentText: 'text-emerald-700 dark:text-emerald-300',
    defaultConfig: { gameId: 'interval-invaders', level: 1 },
  },
  {
    id: 'note-reading',
    category: 'theory',
    accentBg: 'bg-sky-50 dark:bg-sky-950/40',
    accentText: 'text-sky-700 dark:text-sky-300',
    defaultConfig: { gameId: 'note-reading', clef: 'treble', level: 1 },
  },
  {
    id: 'falling-notes',
    category: 'theory',
    isArcade: true,
    accentBg: 'bg-blue-50 dark:bg-blue-950/40',
    accentText: 'text-blue-700 dark:text-blue-300',
    defaultConfig: { gameId: 'falling-notes', clef: 'treble', level: 1 },
  },
  {
    id: 'note-placement',
    category: 'theory',
    accentBg: 'bg-indigo-50 dark:bg-indigo-950/40',
    accentText: 'text-indigo-700 dark:text-indigo-300',
    defaultConfig: { gameId: 'note-placement', clef: 'treble', level: 1 },
  },
  {
    id: 'chord-scale-lab',
    category: 'theory',
    accentBg: 'bg-violet-50 dark:bg-violet-950/40',
    accentText: 'text-violet-700 dark:text-violet-300',
    defaultConfig: { gameId: 'chord-scale-lab', architectMode: 'chord', level: 1 },
  },
  {
    id: 'musical-memory',
    category: 'theory',
    accentBg: 'bg-cyan-50 dark:bg-cyan-950/40',
    accentText: 'text-cyan-700 dark:text-cyan-300',
    defaultConfig: { gameId: 'musical-memory', clef: 'treble', level: 1 },
  },
  {
    id: 'rhythm-dictation',
    category: 'rhythm',
    accentBg: 'bg-amber-50 dark:bg-amber-950/40',
    accentText: 'text-amber-700 dark:text-amber-300',
    defaultConfig: { gameId: 'rhythm-dictation', level: 1 },
  },
  {
    id: 'measure-surgeon',
    category: 'rhythm',
    accentBg: 'bg-yellow-50 dark:bg-yellow-950/40',
    accentText: 'text-yellow-700 dark:text-yellow-300',
    defaultConfig: { gameId: 'measure-surgeon', surgeonMode: 'complete-bar', level: 1 },
  },
  {
    id: 'rhythm-performance',
    category: 'rhythm',
    accentBg: 'bg-orange-50 dark:bg-orange-950/40',
    accentText: 'text-orange-700 dark:text-orange-300',
    defaultConfig: { gameId: 'rhythm-performance', level: 1 },
  },
  {
    id: 'ear-training',
    category: 'ear',
    accentBg: 'bg-emerald-50 dark:bg-emerald-950/40',
    accentText: 'text-emerald-700 dark:text-emerald-300',
    defaultConfig: { gameId: 'ear-training', earMode: 'pitch-compare', level: 1 },
  },
  {
    id: 'melody-detective',
    category: 'ear',
    accentBg: 'bg-teal-50 dark:bg-teal-950/40',
    accentText: 'text-teal-700 dark:text-teal-300',
    defaultConfig: { gameId: 'melody-detective', clef: 'treble', level: 1 },
  },
  {
    id: 'music-trivia',
    category: 'culture',
    accentBg: 'bg-rose-50 dark:bg-rose-950/40',
    accentText: 'text-rose-700 dark:text-rose-300',
    defaultConfig: { gameId: 'music-trivia', triviaCategory: 'all' },
  },
];

export type LocalizedText = Record<Language, string>;

export interface LessonQuickCheck {
  question: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
}

export interface CourseLesson {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  keyTakeaway: LocalizedText;
  exampleClef?: ClefType;
  exampleNotes?: MusicalNote[];
  quickCheck?: LessonQuickCheck;
  practiceConfig: GameLaunchConfig;
}

export interface CourseLevel {
  levelIndex: 0 | 1 | 2 | 3 | 4 | 5;
  titleKey: string;
  descKey: string;
  accentColor: string;
  lessons: CourseLesson[];
}

export const COURSE_LEVELS: CourseLevel[] = [
  {
    levelIndex: 0,
    titleKey: 'courses.levels.l0Title',
    descKey: 'courses.levels.l0Desc',
    accentColor: 'text-emerald-700 dark:text-emerald-300',
    lessons: [
      {
        id: 'l0-pitch',
        title: {
          es: 'Sonidos graves y agudos',
          eu: 'Soinu baxuak eta altuak',
          en: 'Low and high pitches',
        },
        summary: {
          es: 'La altura nos permite distinguir si un sonido vibra más lento (grave) o más rápido (agudo). En el pentagrama, cuanto más arriba está la nota, más aguda suena.',
          eu: 'Altuerak soinu bat motelago (baxua) edo azkarrago (altua) bibratzen duen bereizten laguntzen digu. Pentagraman, nota zenbat eta gorago egon, orduan eta altuago entzuten da.',
          en: 'Pitch tells us whether a sound vibrates slower (low) or faster (high). On the staff, the higher a note sits, the higher it sounds.',
        },
        keyTakeaway: {
          es: 'Escucha la dirección melódica antes de nombrar la nota.',
          eu: 'Entzun norabide melodikoa nota izendatu aurretik.',
          en: 'Listen for melodic direction before naming the pitch.',
        },
        exampleClef: 'treble',
        exampleNotes: [
          { pitchClass: 'C', accidental: '', octave: 4 },
          { pitchClass: 'G', accidental: '', octave: 4 },
          { pitchClass: 'C', accidental: '', octave: 5 },
        ],
        quickCheck: {
          question: {
            es: 'En la misma clave, sin alteraciones, ¿qué ocurre con la altura al subir de una posición del pentagrama a otra?',
            eu: 'Klabe berean, alteraziorik gabe, zer gertatzen da altuerarekin pentagraman goragoko posizio batera igotzean?',
            en: 'In the same clef, without accidentals, what happens to pitch as you move higher on the staff?',
          },
          options: [
            { es: 'Más aguda', eu: 'Altuagoa (zorrotzagoa)', en: 'Higher in pitch' },
            { es: 'Más grave', eu: 'Baxuagoa', en: 'Lower in pitch' },
            { es: 'Más fuerte', eu: 'Ozenagoa', en: 'Louder' },
          ],
          correctIndex: 0,
          explanation: {
            es: 'La posición vertical en el pentagrama representa la altura (frecuencia), no el volumen.',
            eu: 'Pentagramako posizio bertikalak altuera (maiztasuna) adierazten du, ez bolumena.',
            en: 'Vertical staff position represents pitch (frequency), not loudness.',
          },
        },
        practiceConfig: {
          gameId: 'ear-training',
          earMode: 'pitch-compare',
          level: 1,
          sourceLessonId: 'l0-pitch',
        },
      },
      {
        id: 'l0-pulse',
        title: {
          es: 'El pulso y el compás de 4/4',
          eu: 'Pultsua eta 4/4 konpasa',
          en: 'Steady beat and 4/4 meter',
        },
        summary: {
          es: 'El pulso es el latido constante de la música. En un compás de 4/4 agrupamos cuatro tiempos de negra por compás, con un acento natural en el primer tiempo.',
          eu: 'Pultsua musikaren taupada konstantea da. 4/4 konpasean lau beltz-pultsu biltzen ditugu konpas bakoitzean, lehen pultsuan azentu naturala jarriz.',
          en: 'The beat is music’s steady pulse. In 4/4 meter we group four quarter-note beats per measure, with a natural accent on beat one.',
        },
        keyTakeaway: {
          es: 'Mantén un pulso estable antes de acelerar el tempo.',
          eu: 'Mantendu pultsu egonkorra tenpoa azkartu aurretik.',
          en: 'Keep a steady beat before increasing tempo.',
        },
        quickCheck: {
          question: {
            es: '¿Cuántos pulsos de negra caben exactamente en un compás de 4/4?',
            eu: 'Zenbat beltz-pultsu sartzen dira zehatz-mehatz 4/4 konpas batean?',
            en: 'How many quarter-note beats fit inside one 4/4 measure?',
          },
          options: [
            { es: '2 negras', eu: '2 beltz', en: '2 quarters' },
            { es: '4 negras', eu: '4 beltz', en: '4 quarters' },
            { es: '6 negras', eu: '6 beltz', en: '6 quarters' },
          ],
          correctIndex: 1,
          explanation: {
            es: 'El número superior (4) indica 4 tiempos; el inferior (4) indica que cada tiempo vale una negra.',
            eu: 'Goiko zenbakiak (4) 4 pultsu adierazten ditu; behekoak (4), pultsu bakoitza beltz bat dela.',
            en: 'The top 4 means 4 beats per bar, and the bottom 4 indicates quarter-note beats.',
          },
        },
        practiceConfig: {
          gameId: 'rhythm-performance',
          level: 1,
          sourceLessonId: 'l0-pulse',
        },
      },
    ],
  },
  {
    levelIndex: 1,
    titleKey: 'courses.levels.l1Title',
    descKey: 'courses.levels.l1Desc',
    accentColor: 'text-sky-700 dark:text-sky-300',
    lessons: [
      {
        id: 'l1-five-notes',
        title: {
          es: 'Las cinco primeras notas en clave de Sol',
          eu: 'Lehen bost notak Sol klabean',
          en: 'First five notes in Treble Clef',
        },
        summary: {
          es: 'La clave de Sol señala la segunda línea del pentagrama como Sol 4. Desde Do 4 (con línea adicional) hasta Sol 4 podemos leer cientos de melodías iniciales.',
          eu: 'Sol klabeak pentagramako bigarren lerroa Sol 4 gisa markatzen du. Do 4tik (lerro gehigarriarekin) Sol 4ra hasierako ehunka melodia irakur ditzakegu.',
          en: 'The Treble Clef anchors G4 on the second staff line. Spanning middle C (with one ledger line) up to G4 unlocks hundreds of starter melodies.',
        },
        keyTakeaway: {
          es: 'Sol se apoya siempre en la 2ª línea; Mi en la 1ª línea.',
          eu: 'Sol beti 2. lerroan dago; Mi, berriz, 1. lerroan.',
          en: 'G4 always sits on line 2; E4 rests on line 1.',
        },
        exampleClef: 'treble',
        exampleNotes: [
          { pitchClass: 'C', accidental: '', octave: 4 },
          { pitchClass: 'D', accidental: '', octave: 4 },
          { pitchClass: 'E', accidental: '', octave: 4 },
          { pitchClass: 'F', accidental: '', octave: 4 },
          { pitchClass: 'G', accidental: '', octave: 4 },
        ],
        practiceConfig: {
          gameId: 'note-reading',
          clef: 'treble',
          level: 1,
          sourceLessonId: 'l1-five-notes',
        },
      },
      {
        id: 'l1-placement',
        title: {
          es: 'Líneas y espacios del pentagrama',
          eu: 'Pentagramako lerroak eta tarteak',
          en: 'Staff lines and spaces',
        },
        summary: {
          es: 'Las notas alternan siempre entre línea y espacio. Escribir una nota en su altura exacta refuerza la memoria visual de la lectura.',
          eu: 'Notak beti lerro eta tarte artean txandakatzen dira. Nota bat bere altuera zehatzean idazteak irakurketaren memoria bisuala indartzen du.',
          en: 'Notes always alternate between lines and spaces. Placing a note accurately reinforces visual sight-reading memory.',
        },
        keyTakeaway: {
          es: 'Si una nota está en línea, la siguiente estará en espacio.',
          eu: 'Nota bat lerroan badago, hurrengoa tartean egongo da.',
          en: 'If a note sits on a line, its neighbor sits in a space.',
        },
        exampleClef: 'treble',
        exampleNotes: [
          { pitchClass: 'E', accidental: '', octave: 4 },
          { pitchClass: 'F', accidental: '', octave: 4 },
          { pitchClass: 'G', accidental: '', octave: 4 },
          { pitchClass: 'A', accidental: '', octave: 4 },
        ],
        quickCheck: {
          question: {
            es: 'En clave de Sol, ¿en qué línea se apoya siempre la nota Sol 4?',
            eu: 'Sol klabean, zein lerrotan kokatzen da beti Sol 4 nota?',
            en: 'In Treble Clef, which staff line anchors G4?',
          },
          options: [
            { es: '1ª línea', eu: '1. lerroan', en: '1st line' },
            { es: '2ª línea', eu: '2. lerroan', en: '2nd line' },
            { es: '3ª línea', eu: '3. lerroan', en: '3rd line' },
          ],
          correctIndex: 1,
          explanation: {
            es: 'El bucle principal de la clave de Sol rodea la segunda línea del pentagrama.',
            eu: 'Sol klabearen kiribil nagusiak pentagramako bigarren lerroa inguratzen du.',
            en: 'The spiral curl of the treble clef wraps directly around line 2 (G4).',
          },
        },
        practiceConfig: {
          gameId: 'note-placement',
          clef: 'treble',
          level: 1,
          sourceLessonId: 'l1-placement',
        },
      },
      {
        id: 'l1-melody-runner',
        title: {
          es: 'Lectura melódica en movimiento (Videojuego)',
          eu: 'Irakurketa melodikoa mugimenduan (Bideo-jokoa)',
          en: 'Melodic Reading in Motion (Arcade)',
        },
        summary: {
          es: 'Entrena la vista anticipada (lectura a primera vista) guiando un corredor musical por las líneas y espacios de la escala de Do mayor mientras esquivas silencios.',
          eu: 'Trebatu aurreratutako begirada korrikalari musikala Do maiorreko eskalako lerro eta tarteetatik gidatuz isiluneak saihesten dituzun bitartean.',
          en: 'Build sight-reading anticipation by steering a musical runner across the C-major staff lines and spaces while dodging rest barriers.',
        },
        keyTakeaway: {
          es: 'Mira siempre una o dos notas por delante de la nota que estás tocando.',
          eu: 'Begiratu beti jotzen ari zaren nota baino nota bat edo bi aurrerago.',
          en: 'Always read one or two notes ahead of where you currently are.',
        },
        exampleClef: 'treble',
        exampleNotes: [
          { pitchClass: 'C', accidental: '', octave: 4 },
          { pitchClass: 'E', accidental: '', octave: 4 },
          { pitchClass: 'G', accidental: '', octave: 4 },
          { pitchClass: 'C', accidental: '', octave: 5 },
        ],
        practiceConfig: {
          gameId: 'pitch-runner',
          level: 1,
          sourceLessonId: 'l1-melody-runner',
        },
      },
    ],
  },
  {
    levelIndex: 2,
    titleKey: 'courses.levels.l2Title',
    descKey: 'courses.levels.l2Desc',
    accentColor: 'text-amber-700 dark:text-amber-300',
    lessons: [
      {
        id: 'l2-full-treble',
        title: {
          es: 'Pentagrama completo en clave de Sol',
          eu: 'Pentagrama osoa Sol klabean',
          en: 'Full Treble Staff Fluency',
        },
        summary: {
          es: 'Ampliamos la lectura desde Do 4 hasta Sol 5, dominando las cinco líneas (Mi, Sol, Si, Re, Fa) y los cuatro espacios (Fa, La, Do, Mi).',
          eu: 'Irakurketa Do 4tik Sol 5era zabaltzen dugu, bost lerroak (Mi, Sol, Si, Re, Fa) eta lau tarteak (Fa, La, Do, Mi) menderatuz.',
          en: 'Expand reading from C4 to G5, mastering the five lines (E, G, B, D, F) and four spaces (F, A, C, E).',
        },
        keyTakeaway: {
          es: 'Usa los espacios Fa-La-Do-Mi (FACE) como anclas visuales.',
          eu: 'Erabili Fa-La-Do-Mi tarteak erreferentzia bisual gisa.',
          en: 'Use the spaces F-A-C-E as quick visual anchors.',
        },
        exampleClef: 'treble',
        exampleNotes: [
          { pitchClass: 'F', accidental: '', octave: 4 },
          { pitchClass: 'A', accidental: '', octave: 4 },
          { pitchClass: 'C', accidental: '', octave: 5 },
          { pitchClass: 'E', accidental: '', octave: 5 },
        ],
        practiceConfig: {
          gameId: 'note-reading',
          clef: 'treble',
          level: 2,
          sourceLessonId: 'l2-full-treble',
        },
      },
      {
        id: 'l2-dictation',
        title: {
          es: 'Negras, corcheas y silencios',
          eu: 'Beltzak, kortxeak eta isiluneak',
          en: 'Quarter notes, paired eighths, and rests',
        },
        summary: {
          es: 'Dos corcheas unidas equivalen exactamente a una negra (1 tiempo). El silencio de negra mantiene el pulso en silencio durante un tiempo completo.',
          eu: 'Lotutako bi kortxea beltz baten baliokide zehatzak dira (pultsu 1). Beltzaren isiluneak pultsua isilean mantentzen du denbora oso batez.',
          en: 'Two beamed eighth notes equal exactly one quarter beat. A quarter rest keeps the pulse silent for one full beat.',
        },
        keyTakeaway: {
          es: 'Cuenta los tiempos en voz baja mientras escuchas el dictado.',
          eu: 'Zenbatu pultsuak ahopeka diktaketa entzuten duzun bitartean.',
          en: 'Subdivide the beat quietly while listening to the dictation.',
        },
        quickCheck: {
          question: {
            es: '¿A cuántas corcheas equivale exactamente una figura blanca (2 tiempos)?',
            eu: 'Zenbat kortxearen baliokidea da zuri bat (2 pultsu)?',
            en: 'How many eighth notes equal one half note (2 beats)?',
          },
          options: [
            { es: '2 corcheas', eu: '2 kortxea', en: '2 eighths' },
            { es: '4 corcheas', eu: '4 kortxea', en: '4 eighths' },
            { es: '8 corcheas', eu: '8 kortxea', en: '8 eighths' },
          ],
          correctIndex: 1,
          explanation: {
            es: 'Cada negra contiene 2 corcheas, por lo que una blanca (2 negras) contiene 4 corcheas.',
            eu: 'Beltz bakoitzak 2 kortxea ditu; beraz, zuri batek (2 beltz) 4 kortxea ditu.',
            en: 'Each quarter holds 2 eighths, so a 2-beat half note equals 4 eighth notes.',
          },
        },
        practiceConfig: {
          gameId: 'rhythm-dictation',
          level: 2,
          sourceLessonId: 'l2-dictation',
        },
      },
      {
        id: 'l2-rhythm-highway',
        title: {
          es: 'Reflejos y pulso en pista rítmica (Videojuego)',
          eu: 'Erreflexuak eta pultsua pista erritmikoan (Bideo-jokoa)',
          en: 'Pulse & Reflexes on the Rhythm Highway (Arcade)',
        },
        summary: {
          es: 'Interioriza el tempo constante y la coordinación de cuatro carriles golpeando cada nota en la línea de impacto exacta al ritmo de instrumentos reales.',
          eu: 'Barneratu tenpo konstantea eta lau erraileko koordinazioa, nota bakoitza talka-lerro zehatzean joz benetako instrumentuen erritmoan.',
          en: 'Lock in steady tempo and 4-lane hand coordination by hitting every note on the strike bar in sync with real sampled instruments.',
        },
        keyTakeaway: {
          es: 'Siente el pulso con el cuerpo: la precisión importa más que pulsar rápido.',
          eu: 'Sentitu pultsua gorputzarekin: zehaztasuna azkar sakatzea baino garrantzitsuagoa da.',
          en: 'Feel the groove physically—timing accuracy beats frantic tapping.',
        },
        practiceConfig: {
          gameId: 'rhythm-highway',
          level: 1,
          sourceLessonId: 'l2-rhythm-highway',
        },
      },
    ],
  },
  {
    levelIndex: 3,
    titleKey: 'courses.levels.l3Title',
    descKey: 'courses.levels.l3Desc',
    accentColor: 'text-indigo-700 dark:text-indigo-300',
    lessons: [
      {
        id: 'l3-bass-clef',
        title: {
          es: 'Lectura en clave de Fa',
          eu: 'Irakurketa Fa klabean',
          en: 'Reading Bass Clef',
        },
        summary: {
          es: 'Los dos puntos de la clave de Fa enmarcan la 4ª línea, indicando Fa 3. Es esencial para la mano izquierda del piano, violonchelo, fagot y bajo eléctrico.',
          eu: 'Fa klabearen bi puntuek 4. lerroa inguratzen dute, Fa 3 adieraziz. Ezinbestekoa da pianoaren ezkerreko eskurako, biolontxelorako eta baxurako.',
          en: 'The Bass Clef’s two dots frame the fourth line as F3—essential for piano left hand, cello, bassoon, and bass.',
        },
        keyTakeaway: {
          es: 'Recuerda el punto de anclaje: la 4ª línea es Fa 3.',
          eu: 'Gogoratu erreferentzia nagusia: 4. lerroa Fa 3 da.',
          en: 'Remember the anchor: the 4th line is always F3.',
        },
        exampleClef: 'bass',
        exampleNotes: [
          { pitchClass: 'G', accidental: '', octave: 2 },
          { pitchClass: 'C', accidental: '', octave: 3 },
          { pitchClass: 'F', accidental: '', octave: 3 },
          { pitchClass: 'A', accidental: '', octave: 3 },
        ],
        practiceConfig: {
          gameId: 'note-reading',
          clef: 'bass',
          level: 2,
          sourceLessonId: 'l3-bass-clef',
        },
      },
      {
        id: 'l3-intervals',
        title: {
          es: 'Intervalos y acordes mayores y menores',
          eu: 'Bitarteak eta akorde maior zein minorrak',
          en: 'Intervals and Major/Minor Triads',
        },
        summary: {
          es: 'La distancia entre dos notas se mide en intervalos (2ª, 3ª, 4ª, 5ª, 8ª). Una tríada mayor combina una 3ª mayor y una 5ª justa; la menor reduce la 3ª un semitono.',
          eu: 'Bi notaren arteko distantzia bitartetan neurtzen da (2., 3., 4., 5., 8.). Triada maiorrak 3. maiorra eta 5. justua ditu; minorrak 3.a tonuerdi bat jaisten du.',
          en: 'Distance between two pitches forms an interval. A major triad stacks a major 3rd + perfect 5th; a minor triad lowers the 3rd by one semitone.',
        },
        keyTakeaway: {
          es: 'Escucha el carácter luminoso (mayor) frente al íntimo (menor).',
          eu: 'Entzun izaera argitsua (maiorra) eta barnekoia (minorra) alderatuz.',
          en: 'Contrast the bright quality of major triads against darker minor triads.',
        },
        exampleClef: 'treble',
        exampleNotes: [
          { pitchClass: 'C', accidental: '', octave: 4 },
          { pitchClass: 'E', accidental: '', octave: 4 },
          { pitchClass: 'G', accidental: '', octave: 4 },
        ],
        quickCheck: {
          question: {
            es: '¿Qué diferencia a una tríada mayor de una tríada menor con la misma fundamental?',
            eu: 'Zerk bereizten ditu oinarri bereko triada maior bat eta minor bat?',
            en: 'What differentiates a major triad from a minor triad on the same root?',
          },
          options: [
            { es: 'La 3ª baja un semitono', eu: '3.a tonuerdi bat jaisten da', en: 'The 3rd is lowered by a semitone' },
            { es: 'La 5ª sube un tono', eu: '5.a tonu bat igotzen da', en: 'The 5th is raised a whole tone' },
            { es: 'Tiene 4 notas', eu: '4 nota ditu', en: 'It has 4 notes' },
          ],
          correctIndex: 0,
          explanation: {
            es: 'En Do mayor tenemos Do-Mi-Sol; bajando Mi a Mi♭ obtenemos Do menor (Do-Mi♭-Sol).',
            eu: 'Do maiorrean Do-Mi-Sol dugu; Mi nota Mi♭-ra jaitsiz Do minorra (Do-Mi♭-Sol) lortzen dugu.',
            en: 'C major is C-E-G; lowering E by one semitone to E♭ creates C minor (C-E♭-G).',
          },
        },
        practiceConfig: {
          gameId: 'ear-training',
          earMode: 'chord',
          level: 2,
          sourceLessonId: 'l3-intervals',
        },
      },
    ],
  },
  {
    levelIndex: 4,
    titleKey: 'courses.levels.l4Title',
    descKey: 'courses.levels.l4Desc',
    accentColor: 'text-rose-700 dark:text-rose-300',
    lessons: [
      {
        id: 'l4-alto-clef',
        title: {
          es: 'Clave de Do en 3ª línea y alteraciones',
          eu: 'Do klabea 3. lerroan eta alterazioak',
          en: 'Alto Clef and Accidentals',
        },
        summary: {
          es: 'En la clave de Do en tercera, el Do central (Do 4) se sitúa exactamente en la línea central del pentagrama. Los sostenidos (#) suben un semitono y los bemoles (♭) lo bajan.',
          eu: 'Hirugarren lerroko Do klabean, erdiko Do (Do 4) pentagramako erdiko lerroan kokatzen da. Sostengatuek (#) tonuerdi bat igotzen dute eta bemolek (♭) jaisten dute.',
          en: 'In Alto Clef, middle C (C4) rests directly on the center line. Sharps (#) raise pitch by one semitone and flats (♭) lower it by one semitone.',
        },
        keyTakeaway: {
          es: 'La 3ª línea es Do 4: referencia usada habitualmente por la viola.',
          eu: '3. lerroa Do 4 da: biolak ohikoan erabiltzen duen klabea.',
          en: 'Line 3 is Middle C—the signature clef of the viola.',
        },
        exampleClef: 'alto',
        exampleNotes: [
          { pitchClass: 'A', accidental: '', octave: 3 },
          { pitchClass: 'C', accidental: '', octave: 4 },
          { pitchClass: 'F', accidental: '#', octave: 4 },
        ],
        practiceConfig: {
          gameId: 'note-reading',
          clef: 'alto',
          level: 3,
          sourceLessonId: 'l4-alto-clef',
        },
      },
      {
        id: 'l4-dotted-rhythm',
        title: {
          es: 'Puntillo y precisión rítmica',
          eu: 'Puntua eta zehaztasun erritmikoa',
          en: 'Dotted Rhythms and Timing Precision',
        },
        summary: {
          es: 'El puntillo añade a una figura la mitad de su valor. Así, una negra con puntillo dura 1,5 tiempos y suele completarse con una corchea para sumar 2 tiempos exactos.',
          eu: 'Puntuak figurari bere balioaren erdia gehitzen dio. Horrela, puntuadun beltzak 1,5 pultsu irauten du, eta kortxea batekin 2 pultsu zehatz osatzen ditu.',
          en: 'A dot adds half of a note’s value. A dotted quarter lasts 1.5 beats and pairs with an eighth note to span exactly 2 beats.',
        },
        keyTakeaway: {
          es: 'Siente la subdivisión de corchea durante la negra con puntillo.',
          eu: 'Sentitu kortxeen azpizatiketa puntuadun beltzaren barruan.',
          en: 'Feel the internal eighth-note subdivision across the dotted quarter.',
        },
        quickCheck: {
          question: {
            es: 'Si la negra vale un tiempo, ¿cuánto dura una negra con puntillo?',
            eu: 'Beltzak pultsu bat balio badu, zenbat irauten du puntudun beltz batek?',
            en: 'When a quarter note is one beat, how many beats does a dotted quarter note last?',
          },
          options: [
            { es: '1,5 tiempos', eu: '1,5 pultsu', en: '1.5 beats' },
            { es: '2 tiempos', eu: '2 pultsu', en: '2 beats' },
            { es: '3 tiempos', eu: '3 pultsu', en: '3 beats' },
          ],
          correctIndex: 0,
          explanation: {
            es: 'Una negra (1) más la mitad de su valor (0,5) suman exactamente 1,5 tiempos.',
            eu: 'Beltz batek (1) gehi bere balioaren erdiak (0,5) 1,5 pultsu osatzen dute.',
            en: 'One quarter (1 beat) plus half its value (0.5) equals 1.5 beats.',
          },
        },
        practiceConfig: {
          gameId: 'rhythm-performance',
          level: 3,
          sourceLessonId: 'l4-dotted-rhythm',
        },
      },
      {
        id: 'l4-interval-invaders',
        title: {
          es: 'Defensa auditiva de intervalos (Videojuego)',
          eu: 'Bitarteen entzumen-defentsa (Bideo-jokoa)',
          en: 'Interval Ear Defense (Arcade)',
        },
        summary: {
          es: 'Identifica intervalos reales bajo presión arcade: escucha la señal acústica de cada nave enemiga y dispara el intervalo exacto antes de que alcance tu pentagrama.',
          eu: 'Identifikatu benetako bitarteak arcade erritmoan: entzun etsaiaren ontzi bakoitzaren seinalea eta tiro egin bitarte zehatzarekin pentagramara iritsi aurretik.',
          en: 'Identify real sampled intervals under arcade pressure: listen to each incoming vessel’s pitch signal and fire the matching interval before breach.',
        },
        keyTakeaway: {
          es: 'Activa el modo Solo Oído cuando te sientas seguro para un entrenamiento puro.',
          eu: 'Aktibatu Entzumena Bakarrik modua seguru sentitzen zarenean trebakuntza hutserako.',
          en: 'Toggle Ear-Only mode once confident for pure relative-pitch training.',
        },
        practiceConfig: {
          gameId: 'interval-invaders',
          level: 2,
          sourceLessonId: 'l4-interval-invaders',
        },
      },
    ],
  },
  {
    levelIndex: 5,
    titleKey: 'courses.levels.l5Title',
    descKey: 'courses.levels.l5Desc',
    accentColor: 'text-teal-700 dark:text-teal-300',
    lessons: [
      {
        id: 'l5-ear-mastery',
        title: {
          es: 'Oído relativo y reconocimiento de intervalos',
          eu: 'Entzumen erlatiboa eta bitarteen ezagutza',
          en: 'Relative Pitch & Interval Recognition',
        },
        summary: {
          es: 'Identificar con seguridad intervalos desde 2ª mayor hasta la octava justa permite transcribir melodías, afinar en conjunto y analizar armonía de oído.',
          eu: '2. maiorretik zortzidun justura bitarteko distantziak segurtasunez ezagutzeak melodiak transkribatzen eta taldean afinatzen laguntzen du.',
          en: 'Reliably recognizing intervals from Major 2nd to Perfect Octave enables melody transcription, ensemble tuning, and harmonic analysis by ear.',
        },
        keyTakeaway: {
          es: 'Asocia cada intervalo a un comienzo melódico que ya conozcas.',
          eu: 'Lotu bitarte bakoitza ezagutzen duzun melodia baten hasierarekin.',
          en: 'Anchor each interval to a familiar melody opening.',
        },
        exampleClef: 'treble',
        exampleNotes: [
          { pitchClass: 'C', accidental: '', octave: 4 },
          { pitchClass: 'G', accidental: '', octave: 4 },
          { pitchClass: 'C', accidental: '', octave: 5 },
        ],
        practiceConfig: {
          gameId: 'ear-training',
          earMode: 'interval',
          level: 3,
          sourceLessonId: 'l5-ear-mastery',
        },
      },
      {
        id: 'l5-culture',
        title: {
          es: 'Cultura musical, orquesta y música vasca',
          eu: 'Musika-kultura, orkestra eta euskal musika',
          en: 'Music Culture, Orchestra & Basque Heritage',
        },
        summary: {
          es: 'Conoce la evolución de las formas musicales, la disposición de la orquesta sinfónica y el patrimonio sonoro tradicional como el txistu, la txalaparta y la trikitixa.',
          eu: 'Ezagutu musika-formen bilakaera, orkestra sinfonikoaren egitura eta euskal ondare tradizionala: txistua, txalaparta, alboka eta trikitixa.',
          en: 'Explore musical forms, symphony orchestra acoustics, and living folk heritage including the Basque txistu, txalaparta, and trikitixa.',
        },
        keyTakeaway: {
          es: 'La historia musical explica por qué suenan así nuestros instrumentos.',
          eu: 'Musikaren historiak gure instrumentuek zergatik jotzen duten horrela azaltzen du.',
          en: 'Music history reveals how instruments and styles evolved together.',
        },
        practiceConfig: {
          gameId: 'music-trivia',
          triviaCategory: 'all',
          sourceLessonId: 'l5-culture',
        },
      },
    ],
  },
];

export type InstrumentFamily = 'strings' | 'woodwind' | 'brass' | 'percussion' | 'basque';

export interface EducationalInstrument {
  id: string;
  family: InstrumentFamily;
  name: LocalizedText;
  origin: LocalizedText;
  description: LocalizedText;
  characteristics: LocalizedText;
  rangeText: string;
  referencePitch: MusicalNote;
  /** Verified real sampled instrument ID in SOUND_CATALOG, or null if no real open-license recording is bundled */
  audioInstrument: 'piano' | 'violin' | 'flute' | 'trumpet' | 'marimba' | 'txistu' | null;
}

export const INSTRUMENT_CATALOG: EducationalInstrument[] = [
  {
    id: 'piano',
    family: 'strings',
    name: { es: 'Piano', eu: 'Pianoa', en: 'Piano' },
    origin: { es: 'Italia, c. 1700 (Bartolomeo Cristofori)', eu: 'Italia, 1700 inguru (B. Cristofori)', en: 'Italy, c. 1700 (B. Cristofori)' },
    description: {
      es: 'Instrumento de cuerda percutida capaz de producir matices suaves (piano) y fuertes (forte) según la velocidad de pulsación.',
      eu: 'Hari kolpatuko instrumentua, tekla sakatzeko abiaduraren arabera intentsitate leunak (piano) eta indartsuak (forte) sortzeko gai dena.',
      en: 'Struck-string keyboard instrument capable of wide dynamic contrast from soft (piano) to loud (forte).',
    },
    characteristics: {
      es: '88 teclas, amplio registro polifónico y tres pedales de resonancia.',
      eu: '88 tekla, erregistro polifoniko zabala eta hiru erresonantzia-pedal.',
      en: '88 keys, full polyphonic range, and expressive sustain pedals.',
    },
    rangeText: 'A0 – C8',
    referencePitch: { pitchClass: 'C', accidental: '', octave: 4 },
    audioInstrument: 'piano',
  },
  {
    id: 'violin',
    family: 'strings',
    name: { es: 'Violín', eu: 'Biolina', en: 'Violin' },
    origin: { es: 'Norte de Italia, siglo XVI', eu: 'Italiako iparraldea, XVI. mendea', en: 'Northern Italy, 16th century' },
    description: {
      es: 'El miembro más agudo y ágil de la familia de cuerda frotada en la orquesta sinfónica.',
      eu: 'Orkestra sinfonikoko hari igurtziko familiako instrumenturik altuena eta arinena.',
      en: 'The highest-pitched and most agile bowed string instrument in the orchestra.',
    },
    characteristics: {
      es: '4 cuerdas afinadas por quintas (Sol-Re-La-Mi), caja resonante de abeto y arce.',
      eu: 'Bostunetan afinatutako 4 hari (Sol-Re-La-Mi), izei eta astigarrezko kaxa.',
      en: '4 strings tuned in fifths (G-D-A-E) with spruce and maple soundbox.',
    },
    rangeText: 'G3 – A7',
    referencePitch: { pitchClass: 'A', accidental: '', octave: 4 },
    audioInstrument: 'violin',
  },
  {
    id: 'flute',
    family: 'woodwind',
    name: { es: 'Flauta travesera', eu: 'Zeharkako txirula', en: 'Concert Flute' },
    origin: { es: 'Europa (sistema moderno Boehm, s. XIX)', eu: 'Europa (Boehm sistema modernoa, XIX. m.)', en: 'Europe (Boehm system, 19th c.)' },
    description: {
      es: 'Instrumento de viento madera sin lengüeta: el sonido se genera al dirigir un chorro de aire contra el bisel de la embocadura.',
      eu: 'Mihirik gabeko zurezko haize-instrumentua: soinua aire-zurrusta ahoaren ertzaren kontra zuzenduz sortzen da.',
      en: 'Reedless woodwind producing sound when air splits across the embouchure edge.',
    },
    characteristics: {
      es: 'Timbre luminoso, gran agilidad técnica y lectura en clave de Sol.',
      eu: 'Tinbre argitsua, arintasun tekniko handia eta Sol klabean irakurtzen da.',
      en: 'Bright clear tone, high agility, notated in treble clef.',
    },
    rangeText: 'C4 – D7',
    referencePitch: { pitchClass: 'G', accidental: '', octave: 5 },
    audioInstrument: 'flute',
  },
  {
    id: 'trumpet',
    family: 'brass',
    name: { es: 'Trompeta', eu: 'Tronpeta', en: 'Trumpet' },
    origin: { es: 'Antigüedad; pistones en Europa, s. XIX', eu: 'Antzinaroa; pistoiak Europan, XIX. m.', en: 'Antiquity; valved form 19th c.' },
    description: {
      es: 'Instrumento de viento metal cuyo sonido brillante nace de la vibración de los labios en la boquilla.',
      eu: 'Metalezko haize-instrumentua; soinu distiratsua ezpainen bibraziotik sortzen da ahoan.',
      en: 'Bright brass instrument whose tone originates from lip vibration in a cupped mouthpiece.',
    },
    characteristics: {
      es: '3 pistones que combinan longitudes de tubo para obtener toda la escala cromática.',
      eu: '3 pistoi hodiaren luzera aldatzeko eta eskala kromatiko osoa lortzeko.',
      en: '3 valves alter tubing length to cover the full chromatic scale.',
    },
    rangeText: 'F♯3 – C6',
    referencePitch: { pitchClass: 'C', accidental: '', octave: 5 },
    audioInstrument: 'trumpet',
  },
  {
    id: 'marimba',
    family: 'percussion',
    name: { es: 'Xilófono / Marimba', eu: 'Xilofonoa / Marinba', en: 'Xylophone / Marimba' },
    origin: { es: 'África y Mesoamérica', eu: 'Afrika eta Mesoamerika', en: 'Africa & Mesoamerica' },
    description: {
      es: 'Percusión de altura determinada compuesta por láminas de madera dispuestas como un teclado y golpeadas con baquetas.',
      eu: 'Altuera zehatzeko perkusioa, teklatu baten moduan jarritako zurezko xaflez osatua.',
      en: 'Pitched percussion instrument with tuned wooden bars struck by mallets.',
    },
    characteristics: {
      es: 'Tubos resonadores metálicos bajo cada lámina que amplifican los armónicos.',
      eu: 'Xafla bakoitzaren azpian harmonikoak anplifikatzen dituzten hodi erresonatzaileak.',
      en: 'Resonator tubes beneath each bar project warm pitched resonance.',
    },
    rangeText: 'C3 – C7',
    referencePitch: { pitchClass: 'E', accidental: '', octave: 4 },
    audioInstrument: 'marimba',
  },
  {
    id: 'txistu',
    family: 'basque',
    name: { es: 'Txistu', eu: 'Txistua', en: 'Txistu (Basque Flute)' },
    origin: { es: 'País Vasco / Euskal Herria', eu: 'Euskal Herria', en: 'Basque Country' },
    description: {
      es: 'Flauta recta tradicional de tres agujeros que se toca con una sola mano (la izquierda), permitiendo acompañar simultáneamente con el tamboril (danbolina).',
      eu: 'Hiru zuloko txirula tradizionala, esku bakarrarekin (ezkerrarekin) jotzen dena, eskuinekoarekin danbolina aldi berean jotzeko.',
      en: 'Traditional three-hole Basque vertical flute played with the left hand while the right beats the accompanying tabor drum (danbolin).',
    },
    characteristics: {
      es: 'Afinación habitual en Fa♯; protagonista de danzas, alboradas y repertorio tradicional.',
      eu: 'Ohiko afinazioa Fa♯-n; dantza, diana eta errepertorio tradizionalaren protagonista.',
      en: 'Typically pitched in F♯; central to Basque folk dances and ceremonial repertoire.',
    },
    rangeText: 'F♯4 – A6',
    referencePitch: { pitchClass: 'F', accidental: '#', octave: 5 },
    audioInstrument: 'txistu',
  },
  {
    id: 'txalaparta',
    family: 'basque',
    name: { es: 'Txalaparta', eu: 'Txalaparta', en: 'Txalaparta' },
    origin: { es: 'País Vasco / Euskal Herria', eu: 'Euskal Herria', en: 'Basque Country' },
    description: {
      es: 'Instrumento de percusión de tablones de madera (o piedra) tocado entre dos intérpretes que dialogan rítmicamente con makilak verticales.',
      eu: 'Zurezko (edo harrizko) oholez osatutako perkusio-instrumentua, bi jotzailek makilekin elkarrizketa erritmikoan jotzen dutena.',
      en: 'Percussion instrument of wooden (or stone) planks played collaboratively by two players interlocking vertical strikes (makilak).',
    },
    characteristics: {
      es: 'Basada en la alternancia rítmica (ttakun y herrena) y la improvisación compartida.',
      eu: 'Txandakatze erritmikoan (ttakun eta herrena) eta inprobisazio partekatuan oinarritua.',
      en: 'Built on rhythmic dialogue (ttakun and herrena) and shared improvisation.',
    },
    rangeText: 'Percusión afinable / Tunable planks',
    referencePitch: { pitchClass: 'D', accidental: '', octave: 4 },
    audioInstrument: null,
  },
  {
    id: 'trikitixa',
    family: 'basque',
    name: { es: 'Trikitixa', eu: 'Trikitixa', en: 'Trikitixa (Basque Diatonic Accordion)' },
    origin: { es: 'País Vasco, finales del s. XIX', eu: 'Euskal Herria, XIX. mendearen amaiera', en: 'Basque Country, late 19th c.' },
    description: {
      es: 'Acordeón diatónico de botones que cambia de nota al abrir y cerrar el fuelle; forma pareja inseparable con el pandero.',
      eu: 'Botoizko akordeoi diatonikoa, hauspoa ireki eta ixtean nota aldatzen duena; panderoarekin bikote banaezina osatzen du.',
      en: 'Bisonoric diatonic button accordion traditionally paired with the pandero tambourine in fandangos and arin-arin.',
    },
    characteristics: {
      es: 'Base del fandango, arin-arin y kalejiras de romerías vascas.',
      eu: 'Fandango, arin-arin eta erromerietako kalejiren oinarria.',
      en: 'Drives lively Basque fandango, arin-arin, and festive street melodies.',
    },
    rangeText: 'G3 – G6',
    referencePitch: { pitchClass: 'G', accidental: '', octave: 4 },
    audioInstrument: null,
  },
];

export interface TriviaQuestion {
  id: string;
  category: 'instruments' | 'history' | 'basque' | 'sound';
  question: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
  audioClueNotes?: MusicalNote[];
  audioClueHarmonic?: boolean;
}

export const TRIVIA_BANK: TriviaQuestion[] = [
  {
    id: 'tr-1',
    category: 'sound',
    question: {
      es: '¿Qué cualidad del sonido nos permite distinguir una flauta de un violín tocando exactamente la misma nota?',
      eu: 'Soinuaren zein ezaugarrik bereizten ditu nota bera jotzen duten txirula eta biolina?',
      en: 'Which quality of sound lets us tell a flute apart from a violin playing the exact same pitch?',
    },
    options: [
      { es: 'Timbre', eu: 'Tinbrea', en: 'Timbre' },
      { es: 'Duración', eu: 'Iraupena', en: 'Duration' },
      { es: 'Intensidad', eu: 'Intentsitatea', en: 'Loudness' },
      { es: 'Altura', eu: 'Altuera', en: 'Pitch' },
    ],
    correctIndex: 0,
    explanation: {
      es: 'El timbre depende de los armónicos propios de cada instrumento o voz, dándole su color sonoro único.',
      eu: 'Tinbrea instrumentu edo ahots bakoitzaren harmonikoen araberakoa da, bere soinu-kolore berezia emanez.',
      en: 'Timbre is shaped by each instrument’s overtone spectrum, giving it a unique tone color.',
    },
  },
  {
    id: 'tr-2',
    category: 'basque',
    question: {
      es: '¿Con cuántas manos se toca el txistu tradicional vasco para poder acompañarlo a la vez con el danbolin?',
      eu: 'Zenbat eskurekin jotzen da euskal txistu tradizionala aldi berean danbolinarekin laguntzeko?',
      en: 'How many hands are used to finger the traditional Basque txistu so the player can also beat the drum?',
    },
    options: [
      { es: 'Con una mano (la izquierda)', eu: 'Esku bakarrarekin (ezkerrarekin)', en: 'One hand (left hand)' },
      { es: 'Con las dos manos siempre', eu: 'Beti bi eskuekin', en: 'Always both hands' },
      { es: 'Solo con la mano derecha', eu: 'Eskuineko eskuarekin bakarrik', en: 'Right hand only' },
      { es: 'Con pedales y dos manos', eu: 'Pedalekin eta bi eskuekin', en: 'Pedals and two hands' },
    ],
    correctIndex: 0,
    explanation: {
      es: 'El txistulari sostiene y digita los tres agujeros del txistu con la mano izquierda mientras percute el danbolin con la derecha.',
      eu: 'Txistulariak ezkerreko eskuarekin jotzen ditu txistuaren hiru zuloak, eta eskuinekoarekin danbolina jotzen du.',
      en: 'A txistulari fingers the three holes with the left hand while playing the tabor drum with the right.',
    },
  },
  {
    id: 'tr-3',
    category: 'instruments',
    question: {
      es: '¿A qué familia de la orquesta pertenece el fagot?',
      eu: 'Orkestrako zein familiatakoa da fagota?',
      en: 'Which orchestra family does the bassoon belong to?',
    },
    options: [
      { es: 'Viento metal', eu: 'Metalezko haizea', en: 'Brass' },
      { es: 'Viento madera (lengüeta doble)', eu: 'Zurezko haizea (mihi bikoitza)', en: 'Woodwind (double reed)' },
      { es: 'Cuerda pulsada', eu: 'Hari pultsatua', en: 'Plucked strings' },
      { es: 'Percusión afinada', eu: 'Perkusio afinatua', en: 'Pitched percussion' },
    ],
    correctIndex: 1,
    explanation: {
      es: 'El fagot es un instrumento de viento madera de registro grave que produce sonido mediante una doble lengüeta de caña.',
      eu: 'Fagota erregistro baxuko zurezko haize-instrumentua da, kanaberazko mihi bikoitzarekin jotzen dena.',
      en: 'The bassoon is a low woodwind instrument sounded through a double cane reed.',
    },
  },
  {
    id: 'tr-4',
    category: 'history',
    question: {
      es: '¿Qué compositor del periodo Barroco escribió "Los conciertos de Brandeburgo" y "El clave bien temperado"?',
      eu: 'Barroko garaiko zein musikagilek idatzi zituen "Brandenburgoko kontzertuak" eta "Klabe ondo tenperatua"?',
      en: 'Which Baroque composer wrote the Brandenburg Concertos and The Well-Tempered Clavier?',
    },
    options: [
      { es: 'Wolfgang Amadeus Mozart', eu: 'Wolfgang Amadeus Mozart', en: 'Wolfgang Amadeus Mozart' },
      { es: 'Johann Sebastian Bach', eu: 'Johann Sebastian Bach', en: 'Johann Sebastian Bach' },
      { es: 'Frédéric Chopin', eu: 'Frédéric Chopin', en: 'Frédéric Chopin' },
      { es: 'Claude Debussy', eu: 'Claude Debussy', en: 'Claude Debussy' },
    ],
    correctIndex: 1,
    explanation: {
      es: 'Johann Sebastian Bach (1685–1750) llevó el contrapunto barroco a su máxima expresión.',
      eu: 'Johann Sebastian Bachek (1685–1750) kontrapuntu barrokoa gailurrera eraman zuen.',
      en: 'Johann Sebastian Bach (1685–1750) brought Baroque counterpoint to its summit.',
    },
  },
  {
    id: 'tr-5',
    category: 'basque',
    question: {
      es: '¿Cómo se llama el instrumento vasco de tablones de madera que se interpreta entre dos personas en diálogo rítmico?',
      eu: 'Nola deitzen da bi pertsonaren artean elkarrizketa erritmikoan jotzen den zurezko oholezko euskal instrumentua?',
      en: 'What is the Basque wooden-plank percussion instrument played in rhythmic dialogue by two players?',
    },
    options: [
      { es: 'Alboka', eu: 'Alboka', en: 'Alboka' },
      { es: 'Txalaparta', eu: 'Txalaparta', en: 'Txalaparta' },
      { es: 'Zarrabetea', eu: 'Zarrabetea', en: 'Hurdy-gurdy' },
      { es: 'Atabala', eu: 'Atabala', en: 'Atabal' },
    ],
    correctIndex: 1,
    explanation: {
      es: 'La txalaparta se basa en la alternancia entre los golpes de ambos intérpretes (ttakun y herrena).',
      eu: 'Txalaparta bi jotzaileen kolpeen txandakatzean (ttakun eta herrena) oinarritzen da.',
      en: 'The txalaparta relies on two players interlocking rhythmic patterns together.',
    },
  },
  {
    id: 'tr-6',
    category: 'sound',
    question: {
      es: '¿Qué indica el término dinámico "pianissimo" (pp) en una partitura?',
      eu: 'Zer adierazten du "pianissimo" (pp) dinamika-terminoak partitura batean?',
      en: 'What does the dynamic marking "pianissimo" (pp) instruct musicians to do?',
    },
    options: [
      { es: 'Tocar muy suave', eu: 'Oso leun jotzea', en: 'Play very softly' },
      { es: 'Tocar muy rápido', eu: 'Oso azkar jotzea', en: 'Play very fast' },
      { es: 'Tocar muy fuerte', eu: 'Oso indartsu jotzea', en: 'Play very loudly' },
      { es: 'Acelerar progresivamente', eu: 'Pixkanaka azkartzea', en: 'Speed up gradually' },
    ],
    correctIndex: 0,
    explanation: {
      es: 'La dinámica regula la intensidad del sonido: pp significa muy suave, mientras que ff (fortissimo) indica muy fuerte.',
      eu: 'Dinamikak soinuaren intentsitatea arautzen du: pp oso leun da, eta ff (fortissimo) oso indartsu.',
      en: 'Dynamics control volume: pp means very soft, while ff (fortissimo) means very loud.',
    },
  },
  {
    id: 'tr-7',
    category: 'history',
    question: {
      es: '¿Qué compositora y pianista del Romanticismo fue una de las concertistas más célebres de la Europa del siglo XIX?',
      eu: 'Erromantizismoko zein emakume musikagile eta piano-jotzaile izan zen XIX. mendeko Europako ospetsuenetakoa?',
      en: 'Which Romantic-era composer and pianist was among the most celebrated concert artists of 19th-century Europe?',
    },
    options: [
      { es: 'Clara Schumann', eu: 'Clara Schumann', en: 'Clara Schumann' },
      { es: 'Hildegard von Bingen', eu: 'Hildegard von Bingen', en: 'Hildegard von Bingen' },
      { es: 'Barbara Strozzi', eu: 'Barbara Strozzi', en: 'Barbara Strozzi' },
      { es: 'Nadia Boulanger', eu: 'Nadia Boulanger', en: 'Nadia Boulanger' },
    ],
    correctIndex: 0,
    explanation: {
      es: 'Clara Wieck Schumann (1819–1896) compuso conciertos, lieder y música de cámara y transformó el recital moderno de piano.',
      eu: 'Clara Wieck Schumannek (1819–1896) kontzertuak eta ganbera-musika konposatu zituen eta piano-errezital modernoa eraldatu zuen.',
      en: 'Clara Wieck Schumann (1819–1896) composed piano works, chamber music, and Lieder, shaping the modern recital.',
    },
  },
  {
    id: 'tr-8',
    category: 'instruments',
    question: {
      es: '¿Qué instrumento de la familia de la cuerda frotada lee habitualmente en clave de Do en 3ª línea?',
      eu: 'Hari igurtziko zein instrumentuk irakurtzen du ohikoan 3. lerroko Do klabean?',
      en: 'Which bowed string instrument reads primarily in Alto Clef (C clef on the 3rd line)?',
    },
    options: [
      { es: 'Violín', eu: 'Biolina', en: 'Violin' },
      { es: 'Viola', eu: 'Biola', en: 'Viola' },
      { es: 'Contrabajo', eu: 'Kontrabaxua', en: 'Double bass' },
      { es: 'Arpa', eu: 'Harpa', en: 'Harp' },
    ],
    correctIndex: 1,
    explanation: {
      es: 'La viola tiene un registro intermedio entre el violín y el violonchelo, por lo que la clave de Do en 3ª evita demasiadas líneas adicionales.',
      eu: 'Biolak biolinaren eta biolontxeloaren arteko erregistroa du, eta 3. lerroko Do klabeak lerro gehigarri gehiegi saihesten ditu.',
      en: 'The viola sits between violin and cello in register, so Alto Clef keeps its notes neatly centered on the staff.',
    },
    audioClueNotes: [
      { pitchClass: 'C', accidental: '', octave: 3 },
      { pitchClass: 'G', accidental: '', octave: 3 },
      { pitchClass: 'D', accidental: '', octave: 4 },
      { pitchClass: 'A', accidental: '', octave: 4 },
    ],
  },
  {
    id: 'tr-9',
    category: 'sound',
    question: {
      es: 'Escucha la pista sonora: ¿corresponde a un intervalo ascendente o descendente?',
      eu: 'Entzun soinu-pista: goranzko ala beheranzko bitartea da?',
      en: 'Listen to the audio clue: is this interval ascending or descending?',
    },
    options: [
      { es: 'Ascendente (de grave a agudo)', eu: 'Goranzkoa (baxutik altuera)', en: 'Ascending (low to high)' },
      { es: 'Descendente (de agudo a grave)', eu: 'Beheranzkoa (altutik baxura)', en: 'Descending (high to low)' },
      { es: 'Unísono (misma nota)', eu: 'Unisonoa (nota bera)', en: 'Unison (same pitch)' },
      { es: 'Acorde simultáneo', eu: 'Aldibereko akordea', en: 'Simultaneous chord' },
    ],
    correctIndex: 0,
    explanation: {
      es: 'La primera nota es Do 4 y la segunda es Sol 4 (una 5ª justa ascendente).',
      eu: 'Lehen nota Do 4 da eta bigarrena Sol 4 (goranzko 5. justua).',
      en: 'The first pitch is C4 rising up to G4—an ascending perfect fifth.',
    },
    audioClueNotes: [
      { pitchClass: 'C', accidental: '', octave: 4 },
      { pitchClass: 'G', accidental: '', octave: 4 },
    ],
  },
  {
    id: 'tr-10',
    category: 'basque',
    question: {
      es: '¿Qué ritmo tradicional vasco suele acompañar a la trikitixa junto al fandango en las romerías?',
      eu: 'Zein euskal erritmo tradizional jotzen da ohikoan trikitixarekin fandangoaren ondoren erromerietan?',
      en: 'Which lively Basque dance traditionally follows the fandango with trikitixa and pandero?',
    },
    options: [
      { es: 'Arin-arin', eu: 'Arin-arina', en: 'Arin-arin' },
      { es: 'Sardana', eu: 'Sardana', en: 'Sardana' },
      { es: 'Minueto', eu: 'Minuetoa', en: 'Minuet' },
      { es: 'Bossa nova', eu: 'Bossa nova', en: 'Bossa nova' },
    ],
    correctIndex: 0,
    explanation: {
      es: 'El fandango (en compás ternario) y el arin-arin (en compás binario rápido) forman el emparejamiento clásico de baile vasco.',
      eu: 'Fandangoak (konpas hirutarra) eta arin-arinak (konpas bitar azkarra) euskal dantza-bikote klasikoa osatzen dute.',
      en: 'The triple-meter fandango paired with the brisk duple-meter arin-arin forms a signature Basque folk set.',
    },
  },
];
