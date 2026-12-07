/**
 * Lightweight MusikaLab Campus Summary Labels (achievements + daily missions only)
 *
 * Prevents Campus Shell (`studentAggregator.ts`) from pulling all three full
 * MusikaLab i18n dictionaries (~95.4 KB) into the initial bundle.
 */

export type CampusSummaryLang = 'es' | 'eu' | 'en';

export const MUSIKA_CAMPUS_SUMMARY_DICTS: Record<CampusSummaryLang, Record<string, unknown>> = {
  es: {
    achievements: {
      firstActivity: {
        title: 'Primera nota',
        desc: 'Completa tu primera actividad musical.',
      },
      perfectRound: {
        title: 'Lectura impecable',
        desc: 'Logra el 100% de aciertos en un ejercicio.',
      },
      rhythmKeeper: {
        title: 'Pulso firme',
        desc: 'Obtén 2 o más estrellas en un ejercicio de ritmo.',
      },
      sharpEar: {
        title: 'Oído afinado',
        desc: 'Supera una ronda de entrenamiento auditivo con 2+ estrellas.',
      },
      composerSpark: {
        title: 'Chispa creativa',
        desc: 'Guarda tu primera composición en el laboratorio.',
      },
      dailyChallenger: {
        title: 'Constancia diaria',
        desc: 'Completa un reto musical diario.',
      },
      explorerFive: {
        title: 'Músico polifacético',
        desc: 'Prueba al menos 4 juegos diferentes.',
      },
      levelThree: {
        title: 'Nivel 3 alcanzado',
        desc: 'Acumula experiencia hasta llegar al nivel 3.',
      },
    },
    daily: {
      noteSprint: {
        title: 'Lectura ágil en clave de Sol',
        desc: 'Identifica 8 notas en el pentagrama completo con respuesta inmediata.',
      },
      rhythmPulse: {
        title: 'Pulso de precisión',
        desc: 'Interpreta un patrón rítmico siguiendo el cursor sincronizado.',
      },
      earIntervals: {
        title: 'Desafío de intervalos',
        desc: 'Escucha intervalos melódicos y armónicos e identifica la distancia.',
      },
      bassClef: {
        title: 'Lectura en clave de Fa',
        desc: 'Domina las notas graves en el pentagrama en clave de Fa.',
      },
      dictation: {
        title: 'Dictado rítmico exprés',
        desc: 'Escucha el compás y reconstruye las figuras rítmicas exactas.',
      },
      triviaCulture: {
        title: 'Trivial de cultura musical',
        desc: 'Pon a prueba tus conocimientos de historia, instrumentos y música tradicional.',
      },
    },
  },
  eu: {
    achievements: {
      firstActivity: {
        title: 'Lehen nota',
        desc: 'Osatu zure lehen musika-jarduera.',
      },
      perfectRound: {
        title: 'Irakurketa bikaina',
        desc: 'Lortu %100eko asmatze-tasa ariketa batean.',
      },
      rhythmKeeper: {
        title: 'Pultsu sendoa',
        desc: 'Lortu 2 izar edo gehiago erritmo-ariketa batean.',
      },
      sharpEar: {
        title: 'Entzumen zorrotza',
        desc: 'Gainditu entzumen-txanda bat 2+ izarrekin.',
      },
      composerSpark: {
        title: 'Txinparta sortzailea',
        desc: 'Gorde zure lehen konposizioa laborategian.',
      },
      dailyChallenger: {
        title: 'Eguneroko jarraitutasuna',
        desc: 'Osatu eguneko musika-erronka bat.',
      },
      explorerFive: {
        title: 'Musikari polifazetikoa',
        desc: 'Probatu gutxienez 4 jolas ezberdin.',
      },
      levelThree: {
        title: '3. maila lortuta',
        desc: 'Bildu esperientzia 3. mailara iritsi arte.',
      },
    },
    daily: {
      noteSprint: {
        title: 'Irakurketa azkarra Sol klabean',
        desc: 'Identifikatu 8 nota pentagrama osoan berehalako zuzenketarekin.',
      },
      rhythmPulse: {
        title: 'Zehaztasun-pultsua',
        desc: 'Interpretatu eredu erritmikoa kurtsore sinkronizatuari jarraituz.',
      },
      earIntervals: {
        title: 'Bitarteen erronka',
        desc: 'Entzun bitarte melodikoak eta harmonikoak eta asmatu distantzia.',
      },
      bassClef: {
        title: 'Irakurketa Fa klabean',
        desc: 'Menderatu nota baxuak Fa klabearen pentagraman.',
      },
      dictation: {
        title: 'Diktaketa erritmiko azkarra',
        desc: 'Entzun konpasa eta berreraiki figura erritmiko zehatzak.',
      },
      triviaCulture: {
        title: 'Musika-kulturako triviala',
        desc: 'Probatu historia, instrumentu eta euskal musikari buruzko ezagutza.',
      },
    },
  },
  en: {
    achievements: {
      firstActivity: {
        title: 'First Note',
        desc: 'Complete your first musical activity.',
      },
      perfectRound: {
        title: 'Flawless Reading',
        desc: 'Score 100% accuracy in an exercise.',
      },
      rhythmKeeper: {
        title: 'Steady Pulse',
        desc: 'Earn 2+ stars in a rhythm activity.',
      },
      sharpEar: {
        title: 'Sharp Ear',
        desc: 'Finish an ear training round with 2+ stars.',
      },
      composerSpark: {
        title: 'Creative Spark',
        desc: 'Save your first composition in the Music Lab.',
      },
      dailyChallenger: {
        title: 'Daily Streak',
        desc: 'Complete a daily musical challenge.',
      },
      explorerFive: {
        title: 'Versatile Musician',
        desc: 'Try at least 4 different games.',
      },
      levelThree: {
        title: 'Level 3 Reached',
        desc: 'Earn enough experience to reach level 3.',
      },
    },
    daily: {
      noteSprint: {
        title: 'Treble Clef Sight-Reading',
        desc: 'Identify 8 notes across the full treble staff with instant feedback.',
      },
      rhythmPulse: {
        title: 'Precision Rhythm Pulse',
        desc: 'Perform a rhythm pattern synced with the live moving playhead.',
      },
      earIntervals: {
        title: 'Interval Ear Challenge',
        desc: 'Listen to melodic and harmonic intervals and identify the distance.',
      },
      bassClef: {
        title: 'Bass Clef Reading',
        desc: 'Build fluency with low register notes on the bass staff.',
      },
      dictation: {
        title: 'Express Rhythm Dictation',
        desc: 'Hear the measure and assemble the exact rhythmic values.',
      },
      triviaCulture: {
        title: 'Music Culture Trivia',
        desc: 'Test your knowledge of music history, instruments, and world traditions.',
      },
    },
  },
};
