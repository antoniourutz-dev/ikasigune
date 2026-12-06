/**
 * Human-readable trilingual resolver for MusikaLab concept keys & game titles.
 *
 * Eliminates raw internal keys (e.g., `rhythm:pulse-sync`, `ear:interval:P5`,
 * `note:treble:C4`) from «Hoy con Kimu» and the MusikaLab Progress View,
 * and maps every concept to a concrete GameLaunchConfig and deep-link URL.
 */

import type {
  ClefType,
  GameId,
  GameLaunchConfig,
  Language,
  LearningCategory,
} from '../types/music';

export interface ResolvedMusicConcept {
  conceptKey: string;
  title: string;
  skill: LearningCategory;
  durationLabel: string;
  launchConfig: GameLaunchConfig;
  href: string;
}

export const VALID_MUSIKA_GAME_IDS: readonly GameId[] = [
  'note-reading',
  'note-placement',
  'falling-notes',
  'rhythm-highway',
  'interval-invaders',
  'pitch-runner',
  'musical-memory',
  'chord-scale-lab',
  'rhythm-dictation',
  'measure-surgeon',
  'rhythm-performance',
  'ear-training',
  'melody-detective',
  'music-trivia',
] as const;

const GAME_TITLES: Record<GameId, Record<Language, string>> = {
  'note-reading': {
    es: 'Lectura de notas',
    eu: 'Noten irakurketa',
    en: 'Note Reading',
  },
  'note-placement': {
    es: 'Colocar notas en el pentagrama',
    eu: 'Notak pentagraman kokatu',
    en: 'Staff Note Placement',
  },
  'falling-notes': {
    es: 'Lluvia de notas',
    eu: 'Nota euria',
    en: 'Falling Notes',
  },
  'rhythm-highway': {
    es: 'Autopista Rítmica',
    eu: 'Erritmo Autobidea',
    en: 'Rhythm Highway',
  },
  'interval-invaders': {
    es: 'Guardianes de Intervalos',
    eu: 'Tarte Zaindariak',
    en: 'Interval Defenders',
  },
  'pitch-runner': {
    es: 'Sendero de Alturas',
    eu: 'Altuera Bidea',
    en: 'Pitch Runner',
  },
  'musical-memory': {
    es: 'Memoria Musical',
    eu: 'Musika Memoria',
    en: 'Musical Memory',
  },
  'chord-scale-lab': {
    es: 'Constructor de Escalas y Acordes',
    eu: 'Eskala eta Akordeen Eraikitzailea',
    en: 'Scale & Chord Architect',
  },
  'rhythm-dictation': {
    es: 'Dictado Rítmico',
    eu: 'Diktaketa Erritmikoa',
    en: 'Rhythm Dictation',
  },
  'measure-surgeon': {
    es: 'Taller de Compases',
    eu: 'Konpas Tailerra',
    en: 'Measure Workshop',
  },
  'rhythm-performance': {
    es: 'Interpretación de Pulso',
    eu: 'Pultsu Interpretazioa',
    en: 'Rhythm Performance',
  },
  'ear-training': {
    es: 'Entrenamiento Auditivo',
    eu: 'Entzumen Entrenamendua',
    en: 'Ear Training',
  },
  'melody-detective': {
    es: 'Detective Melódico',
    eu: 'Doinu Detektibea',
    en: 'Melody Detective',
  },
  'music-trivia': {
    es: 'Trivial Musical',
    eu: 'Musika Tribiala',
    en: 'Music Trivia',
  },
};

export function getMusicGameTitle(gameId: GameId, language: Language = 'es'): string {
  return GAME_TITLES[gameId]?.[language] ?? GAME_TITLES[gameId]?.es ?? 'Actividad musical';
}

export function buildMusikaGameHref(config: GameLaunchConfig): string {
  const params = new URLSearchParams();
  params.set('game', config.gameId);
  if (config.level) params.set('level', String(config.level));
  if(config.timeSignature)params.set('timeSignature',config.timeSignature);
  if(config.performancePatternId)params.set('performancePatternId',config.performancePatternId);
  if (config.clef) params.set('clef', config.clef);
  if (config.earMode) params.set('earMode', config.earMode);
  if (config.architectMode) params.set('architectMode', config.architectMode);
  if (config.surgeonMode) params.set('surgeonMode', config.surgeonMode);
  if (config.triviaCategory) params.set('triviaCategory', config.triviaCategory);
  return `#/musica?${params.toString()}`;
}

const CLEF_LABELS: Record<ClefType, Record<Language, string>> = {
  treble: { es: 'clave de Sol', eu: 'Sol klabean', en: 'treble clef' },
  bass: { es: 'clave de Fa', eu: 'Fa klabean', en: 'bass clef' },
  alto: { es: 'clave de Do', eu: 'Do klabean', en: 'alto clef' },
};

const NOTE_LATIN: Record<string, string> = {
  C: 'Do',
  D: 'Re',
  E: 'Mi',
  F: 'Fa',
  G: 'Sol',
  A: 'La',
  B: 'Si',
};

function formatNoteToken(raw: string | undefined, language: Language): string {
  if (!raw) return '';
  const cleaned = raw.replace('/', '').trim();
  const match = /^([A-Ga-g])([#b]?)(-?\d)?$/.exec(cleaned);
  if (!match) return '';
  const letter = match[1].toUpperCase();
  const acc = match[2] === '#' ? '♯' : match[2] === 'b' ? '♭' : '';
  const base = language === 'en' ? letter : NOTE_LATIN[letter] ?? letter;
  return `${base}${acc}`;
}

const INTERVAL_LABELS: Record<string, Record<Language, string>> = {
  m2: { es: 'segunda menor', eu: 'bigarren minorra', en: 'minor 2nd' },
  M2: { es: 'segunda mayor', eu: 'bigarren maiorra', en: 'major 2nd' },
  m3: { es: 'tercera menor', eu: 'hirugarren minorra', en: 'minor 3rd' },
  M3: { es: 'tercera mayor', eu: 'hirugarren maiorra', en: 'major 3rd' },
  P4: { es: 'cuarta justa', eu: 'laugarren justua', en: 'perfect 4th' },
  TT: { es: 'tritono', eu: 'tritonoa', en: 'tritone' },
  P5: { es: 'quinta justa', eu: 'bosgarren justua', en: 'perfect 5th' },
  m6: { es: 'sexta menor', eu: 'seigarren minorra', en: 'minor 6th' },
  M6: { es: 'sexta mayor', eu: 'seigarren maiorra', en: 'major 6th' },
  m7: { es: 'séptima menor', eu: 'zazpigarren minorra', en: 'minor 7th' },
  M7: { es: 'séptima mayor', eu: 'zazpigarren maiorra', en: 'major 7th' },
  P8: { es: 'octava justa', eu: 'zortzidun justua', en: 'perfect octave' },
};

const TRIVIA_CATEGORY_LABELS: Record<string, Record<Language, string>> = {
  instruments: {
    es: 'Familias e instrumentos musicales',
    eu: 'Musika-tresnak eta familiak',
    en: 'Musical Instruments & Families',
  },
  history: {
    es: 'Historia de la música y compositores',
    eu: 'Musikaren historia eta konpositoreak',
    en: 'Music History & Composers',
  },
  basque: {
    es: 'Cultura musical vasca',
    eu: 'Euskal musika kultura',
    en: 'Basque Musical Culture',
  },
  sound: {
    es: 'Acústica y cualidades del sonido',
    eu: 'Akustika eta soinuaren ezaugarriak',
    en: 'Sound & Acoustics',
  },
  all: {
    es: 'Cultura musical general',
    eu: 'Musika kultura orokorra',
    en: 'General Music Culture',
  },
};

function parseLevel(token: string | undefined): 1 | 2 | 3 {
  if (!token) return 1;
  const n = Number(token.replace(/^L/i, ''));
  if (n === 2) return 2;
  if (n === 3) return 3;
  return 1;
}

function parseClef(token: string | undefined): ClefType {
  if (token === 'bass' || token === 'alto') return token;
  return 'treble';
}

/**
 * Resolves any stored MusikaLab `conceptKey` into a clear localized title,
 * skill category, duration estimate, and direct deep-link launch config.
 * Never returns raw colon-separated or dot-separated internal keys.
 */
export function resolveMusicConcept(
  conceptKey: string,
  language: Language = 'es'
): ResolvedMusicConcept {
  const key = (conceptKey || '').trim();
  const parts = key.split(':');
  const head = parts[0] || '';

  // 1. Rhythm Highway & Pulse Sync
  if (key === 'rhythm:pulse-sync' || key === 'rhythm:highway' || head === 'rhythm') {
    const config: GameLaunchConfig = { gameId: 'rhythm-highway', level: 1 };
    return {
      conceptKey: key,
      title:
        language === 'eu'
          ? 'Pultsu-sinkronizazioa eta erritmo-autobidea'
          : language === 'en'
          ? 'Steady Pulse & Rhythm Timing'
          : 'Sincronización de pulso y ritmo',
      skill: 'rhythm',
      durationLabel: '~3 min',
      launchConfig: config,
      href: buildMusikaGameHref(config),
    };
  }

  // 2. Rhythm Dictation
  if (head === 'rhythm-dict') {
    const sig = parts[1] || '4/4';
    const level = parseLevel(parts[2]);
    const config: GameLaunchConfig = { gameId: 'rhythm-dictation', level };
    return {
      conceptKey: key,
      title:
        language === 'eu'
          ? `Diktaketa erritmikoa (${sig})`
          : language === 'en'
          ? `Rhythm Dictation (${sig})`
          : `Dictado rítmico en compás ${sig}`,
      skill: 'rhythm',
      durationLabel: '~4 min',
      launchConfig: config,
      href: buildMusikaGameHref(config),
    };
  }

  // 3. Rhythm Performance
  if (head === 'rhythm-perf') {
    const level = parseLevel(parts[2]);
    const config: GameLaunchConfig = { gameId: 'rhythm-performance', level };
    return {
      conceptKey: key,
      title:
        language === 'eu'
          ? 'Pultsuaren interpretazio zehatza'
          : language === 'en'
          ? 'Rhythmic Pulse Performance'
          : 'Interpretación de pulso y figuras',
      skill: 'rhythm',
      durationLabel: '~4 min',
      launchConfig: config,
      href: buildMusikaGameHref(config),
    };
  }

  // 4. Rhythm Lab Studio
  if (head === 'rhythm-lab') {
    const sig = parts[1] || '4/4';
    const config: GameLaunchConfig = { gameId: 'rhythm-highway', level: 1 };
    return {
      conceptKey: key,
      title:
        language === 'eu'
          ? `Erritmo-laborategia (${sig})`
          : language === 'en'
          ? `Rhythm Studio Patterns (${sig})`
          : `Patrones rítmicos en ${sig}`,
      skill: 'rhythm',
      durationLabel: '~4 min',
      launchConfig: config,
      href: '#/musica?section=lab&tab=rhythmLab',
    };
  }

  // 5. Measure Surgeon
  if (head === 'surgeon') {
    const mode = parts[1] === 'identify-meter' ? 'identify-meter' : 'complete-bar';
    const sig = parts[2] || '4/4';
    const config: GameLaunchConfig = { gameId: 'measure-surgeon', surgeonMode: mode, level: 1 };
    return {
      conceptKey: key,
      title:
        mode === 'identify-meter'
          ? language === 'eu'
            ? `Konpasaren identifikazioa (${sig})`
            : language === 'en'
            ? `Identifying Meter (${sig})`
            : `Identificación de compás (${sig})`
          : language === 'eu'
          ? `Konpasak osatzea (${sig})`
          : language === 'en'
          ? `Completing Measures (${sig})`
          : `Completar compases en ${sig}`,
      skill: 'rhythm',
      durationLabel: '~4 min',
      launchConfig: config,
      href: buildMusikaGameHref(config),
    };
  }

  // 6. Note Reading / Note Placement / Falling Notes
  if (head === 'note' || head === 'place' || head === 'falling') {
    const clef = parseClef(parts[1]);
    const noteLabel = formatNoteToken(parts[2], language);
    const clefText = CLEF_LABELS[clef][language];
    const gameId: GameId =
      head === 'place'
        ? 'note-placement'
        : head === 'falling'
        ? 'falling-notes'
        : 'note-reading';
    const config: GameLaunchConfig = { gameId, clef, level: 1 };
    const title =
      language === 'eu'
        ? noteLabel
          ? `${noteLabel} nota irakurtzea (${clefText})`
          : `Noten irakurketa (${clefText})`
        : language === 'en'
        ? noteLabel
          ? `Reading note ${noteLabel} (${clefText})`
          : `Staff note reading (${clefText})`
        : noteLabel
        ? `Nota ${noteLabel} en ${clefText}`
        : `Lectura de notas en ${clefText}`;
    return {
      conceptKey: key,
      title,
      skill: 'theory',
      durationLabel: '~3 min',
      launchConfig: config,
      href: buildMusikaGameHref(config),
    };
  }

  // 7. Melody Detective
  if (head === 'detective') {
    const clef = parseClef(parts[1]);
    const level = parseLevel(parts[2]);
    const config: GameLaunchConfig = { gameId: 'melody-detective', clef, level };
    return {
      conceptKey: key,
      title:
        language === 'eu'
          ? `Doinu-irakurketa eta akats-bilaketa (${CLEF_LABELS[clef].eu})`
          : language === 'en'
          ? `Melody Detective (${CLEF_LABELS[clef].en})`
          : `Lectura melódica en ${CLEF_LABELS[clef].es}`,
      skill: 'theory',
      durationLabel: '~4 min',
      launchConfig: config,
      href: buildMusikaGameHref(config),
    };
  }

  // 8. Pitch Runner / Staff Contour
  if (head === 'theory') {
    const config: GameLaunchConfig = { gameId: 'pitch-runner', level: 1 };
    return {
      conceptKey: key,
      title:
        language === 'eu'
          ? 'Pentagramako altuera eta norabidea'
          : language === 'en'
          ? 'Staff Contour & Pitch Direction'
          : 'Altura y dirección en el pentagrama',
      skill: 'theory',
      durationLabel: '~3 min',
      launchConfig: config,
      href: buildMusikaGameHref(config),
    };
  }

  // 9. Scale & Chord Architect
  if (head === 'architect') {
    const rawMode = parts[1];
    const architectMode: 'chord' | 'scale' | 'key-signature' =
      rawMode === 'scale'
        ? 'scale'
        : rawMode === 'keysig' || rawMode === 'key-signature'
        ? 'key-signature'
        : 'chord';
    const config: GameLaunchConfig = { gameId: 'chord-scale-lab', architectMode, level: 1 };
    return {
      conceptKey: key,
      title:
        architectMode === 'scale'
          ? language === 'eu'
            ? 'Eskalen eraikuntza'
            : language === 'en'
            ? 'Building Musical Scales'
            : 'Construcción de escalas musicales'
          : architectMode === 'key-signature'
          ? language === 'eu'
            ? 'Armadurak eta tonalitateak'
            : language === 'en'
            ? 'Key Signatures & Tonality'
            : 'Armaduras y tonalidades'
          : language === 'eu'
          ? 'Akordeen eraikuntza'
          : language === 'en'
          ? 'Chord Construction'
          : 'Construcción de acordes',
      skill: 'theory',
      durationLabel: '~4 min',
      launchConfig: config,
      href: buildMusikaGameHref(config),
    };
  }

  // 10. Ear Training & Interval Invaders
  if (head === 'ear') {
    const sub = parts[1] || '';
    if (sub === 'invaders-intervals' || sub === 'invaders-defense') {
      const config: GameLaunchConfig = { gameId: 'interval-invaders', level: 1 };
      return {
        conceptKey: key,
        title:
          language === 'eu'
            ? 'Entzumen-tarteak (Tarte Zaindariak)'
            : language === 'en'
            ? 'Ear Interval Recognition'
            : 'Reconocimiento auditivo de intervalos',
        skill: 'ear',
        durationLabel: '~3 min',
        launchConfig: config,
        href: buildMusikaGameHref(config),
      };
    }
    if (sub === 'interval') {
      const intervalName = INTERVAL_LABELS[parts[2] ?? '']?.[language];
      const config: GameLaunchConfig = { gameId: 'ear-training', earMode: 'interval', level: 2 };
      return {
        conceptKey: key,
        title: intervalName
          ? language === 'eu'
            ? `Entzumena · ${intervalName}`
            : language === 'en'
            ? `Ear Training · ${intervalName}`
            : `Oído musical · ${intervalName}`
          : language === 'eu'
          ? 'Entzumen-tarteak bereiztea'
          : language === 'en'
          ? 'Interval Ear Training'
          : 'Entrenamiento auditivo de intervalos',
        skill: 'ear',
        durationLabel: '~4 min',
        launchConfig: config,
        href: buildMusikaGameHref(config),
      };
    }
    if (sub === 'chord') {
      const config: GameLaunchConfig = { gameId: 'ear-training', earMode: 'chord', level: 2 };
      return {
        conceptKey: key,
        title:
          language === 'eu'
            ? 'Akordeak belarriz bereiztea'
            : language === 'en'
            ? 'Chord Quality Ear Training'
            : 'Reconocimiento auditivo de acordes',
        skill: 'ear',
        durationLabel: '~4 min',
        launchConfig: config,
        href: buildMusikaGameHref(config),
      };
    }
    if (sub === 'instrument') {
      const config: GameLaunchConfig = { gameId: 'ear-training', earMode: 'instrument', level: 1 };
      return {
        conceptKey: key,
        title:
          language === 'eu'
            ? 'Instrumentuen tinbrea ezagutzea'
            : language === 'en'
            ? 'Instrument Timbre Recognition'
            : 'Identificación de timbres e instrumentos',
        skill: 'ear',
        durationLabel: '~3 min',
        launchConfig: config,
        href: buildMusikaGameHref(config),
      };
    }
    if (sub === 'melody') {
      const config: GameLaunchConfig = { gameId: 'ear-training', earMode: 'melody', level: 1 };
      return {
        conceptKey: key,
        title:
          language === 'eu'
            ? 'Doinu laburrak belarriz ezagutzea'
            : language === 'en'
            ? 'Short Melody Recognition'
            : 'Reconocimiento auditivo de melodías',
        skill: 'ear',
        durationLabel: '~4 min',
        launchConfig: config,
        href: buildMusikaGameHref(config),
      };
    }
    if (sub === 'note') {
      const noteLabel = formatNoteToken(parts[2], language);
      const config: GameLaunchConfig = { gameId: 'ear-training', earMode: 'note-id', level: 1 };
      return {
        conceptKey: key,
        title: noteLabel
          ? language === 'eu'
            ? `Entzumena · ${noteLabel} nota`
            : language === 'en'
            ? `Ear Training · Note ${noteLabel}`
            : `Oído musical · Nota ${noteLabel}`
          : language === 'eu'
          ? 'Notak belarriz ezagutzea'
          : language === 'en'
          ? 'Pitch Identification by Ear'
          : 'Reconocimiento auditivo de notas',
        skill: 'ear',
        durationLabel: '~3 min',
        launchConfig: config,
        href: buildMusikaGameHref(config),
      };
    }
    const config: GameLaunchConfig = { gameId: 'ear-training', earMode: 'pitch-compare', level: 1 };
    return {
      conceptKey: key,
      title:
        language === 'eu'
          ? 'Altuera alderaketa (baxuagoa / altuagoa)'
          : language === 'en'
          ? 'Pitch Comparison (Higher / Lower)'
          : 'Comparación auditiva de alturas',
      skill: 'ear',
      durationLabel: '~3 min',
      launchConfig: config,
      href: buildMusikaGameHref(config),
    };
  }

  // 11. Trivia
  if (head === 'trivia') {
    const rawCat = parts[1] || 'all';
    const validCat: NonNullable<GameLaunchConfig['triviaCategory']> =
      rawCat === 'instruments' ||
      rawCat === 'history' ||
      rawCat === 'basque' ||
      rawCat === 'sound'
        ? rawCat
        : 'all';
    const config: GameLaunchConfig = { gameId: 'music-trivia', triviaCategory: validCat };
    return {
      conceptKey: key,
      title: TRIVIA_CATEGORY_LABELS[validCat][language],
      skill: 'culture',
      durationLabel: '~3 min',
      launchConfig: config,
      href: buildMusikaGameHref(config),
    };
  }

  // 12. Studios (Orkestra & Interactive Piano)
  if (head === 'orkestra') {
    const config: GameLaunchConfig = { gameId: 'ear-training', earMode: 'instrument', level: 1 };
    return {
      conceptKey: key,
      title:
        language === 'eu'
          ? 'Orkestra birtuala eta familiak'
          : language === 'en'
          ? 'Virtual Orchestra & Instrument Families'
          : 'Orquesta virtual y familias de instrumentos',
      skill: 'culture',
      durationLabel: '~4 min',
      launchConfig: config,
      href: '#/musica?section=instruments&tab=orkestra',
    };
  }

  if (head === 'piano') {
    const config: GameLaunchConfig = { gameId: 'note-reading', clef: 'treble', level: 1 };
    return {
      conceptKey: key,
      title:
        language === 'eu'
          ? 'Piano interaktiboaren praktika'
          : language === 'en'
          ? 'Interactive Piano Practice'
          : 'Práctica en el piano interactivo',
      skill: 'theory',
      durationLabel: '~4 min',
      launchConfig: config,
      href: '#/musica?section=instruments&tab=piano',
    };
  }

  // Safe human-readable fallback (never exposes raw keys)
  const fallbackConfig: GameLaunchConfig = { gameId: 'note-reading', clef: 'treble', level: 1 };
  return {
    conceptKey: key,
    title:
      language === 'eu'
        ? 'Musika-hizkuntzaren praktika gidatua'
        : language === 'en'
        ? 'Guided Music Practice'
        : 'Práctica musical guiada',
    skill: 'theory',
    durationLabel: '~4 min',
    launchConfig: fallbackConfig,
    href: buildMusikaGameHref(fallbackConfig),
  };
}
