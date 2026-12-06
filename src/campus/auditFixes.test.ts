import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ABACO_PROGRESS_SCHEMA_VERSION,
  STORAGE_KEY as ABACO_STORAGE_KEY,
  createInitialProgress,
  getOverallAccuracy,
  hasLegacyAbacoAccuracySessions,
  migrateAbacoProgress,
  recordAdventureComplete,
} from '../modules/abaco/math/progressStore';
import {
  STORAGE_KEYS,
  createCampusBackupPayload,
  parseCampusBackupJson,
} from './backupManager';
import { buildHoyConKimuPlan } from './hoyConKimuEngine';
import {
  aggregateCampusStudent,
  buildEuskaraSnapshot,
  buildMathSnapshot,
  buildMusicSnapshot,
} from './studentAggregator';
import {
  getMusicGameTitle,
  resolveMusicConcept,
} from '../modules/musika/logic/conceptCatalog';
import {
  getContextualGuardianFeedback,
  resolveMathChapterSkill,
  resolveMusicGameSkill,
} from '../guardians/guardianFeedback';
import { getCanonicalAdventureMeta, buildAdventureMetricsSummary } from '../modules/abaco/components/adventures/adventureMeta';
import { KU_REGIONS } from '../guardians/game-ui/gameThemeRegistry';
import { ADVENTURE_CHAPTERS } from '../modules/abaco/game/adventureEngine';

const FIXED_DATE = '2026-12-05';

test('Audit 1: Adventure completion separates challenges completed from real attempts & mistakes (6 solved + 1 mistake = 86%)', () => {
  const initial = createInitialProgress();
  const { next } = recordAdventureComplete(
    initial,
    'puente-tablas',
    2,
    85,
    6,
    {
      challengesCompleted: 6,
      totalChallenges: 6,
      mistakes: 1,
      hintsUsed: 0,
      firstTryCorrect: 5,
    }
  );

  assert.equal(next.totalSolved, 6);
  assert.equal(next.totalAttempted, 7);
  assert.equal(next.totalMistakes, 1);
  assert.equal(next.totalChallengesCompleted, 6);
  assert.equal(next.firstTrySolved, 5);
  assert.equal(getOverallAccuracy(next), 86);

  const session = next.recentSessions[0];
  assert.ok(session);
  assert.equal(session.challengesCompleted, 6);
  assert.equal(session.totalChallenges, 6);
  assert.equal(session.correct, 6);
  assert.equal(session.total, 7);
  assert.equal(session.mistakes, 1);
  assert.equal(session.starsEarned, 2);
  assert.equal(session.metricsLegacy, undefined);

  // Verify summary copy matches honest metrics
  const summary = buildAdventureMetricsSummary({
    chapterId: 'puente-tablas',
    challengesCompleted: 6,
    totalChallenges: 6,
    mistakes: 1,
    hintsUsed: 0,
    stars: 2,
  });
  assert.equal(summary.challengesSummary, '6 de 6 retos completados');
  assert.match(summary.accuracySummary, /86%/);
  assert.match(summary.accuracySummary, /6\/7 intentos/);
  assert.match(summary.accuracySummary, /1 fallo/);
});

test('Audit 1: v1 -> v2 migration is backwards-compatible, preserves legacy sessions without inventing mistakes, and is idempotent', () => {
  const legacyV1 = {
    studentName: 'Unai',
    onboardingCompleted: true,
    xp: 260,
    totalSolved: 6,
    totalAttempted: 6,
    selectedTrack: 'exploradores',
    adventureStars: {
      'puente-tablas': 2,
    },
    recentSessions: [
      {
        id: 'adv-legacy-1',
        dateIso: '2026-11-15T10:00:00.000Z',
        mode: 'desafio',
        topicTitle: 'Aventura: El Puente de las Tablas',
        correct: 6,
        total: 6,
        xpEarned: 85,
      },
    ],
  };

  const migrated = migrateAbacoProgress(legacyV1);
  assert.equal(migrated.schemaVersion, ABACO_PROGRESS_SCHEMA_VERSION);
  assert.equal(migrated.studentName, 'Unai');
  assert.equal(migrated.xp, 260);
  assert.equal(migrated.adventureStars['puente-tablas'], 2);
  // Does not fabricate mistakes on legacy sessions
  assert.equal(migrated.totalMistakes, 0);
  assert.equal(migrated.recentSessions[0]?.metricsLegacy, true);
  assert.equal(hasLegacyAbacoAccuracySessions(migrated), true);

  // Idempotent: migrating an already-migrated record produces identical output
  const migratedAgain = migrateAbacoProgress(migrated);
  assert.deepEqual(migratedAgain, migrated);
});

test('Audit 1: Backup export/import preserves existing storage keys and v2 metrics round-trip', () => {
  assert.equal(STORAGE_KEYS.abaco, ABACO_STORAGE_KEY);
  assert.equal(STORAGE_KEYS.abaco, 'abaco_vivo_progress_v1');
  assert.equal(STORAGE_KEYS.musika, 'musikalab_progress_v1');
  assert.equal(STORAGE_KEYS.euskara, 'euskara_gunea_progress_v1');

  const initial = createInitialProgress();
  const { next: abacoV2 } = recordAdventureComplete(initial, 'puente-tablas', 2, 85, 6, {
    challengesCompleted: 6,
    totalChallenges: 6,
    mistakes: 1,
    hintsUsed: 1,
    firstTryCorrect: 5,
  });

  const payload = createCampusBackupPayload({
    language: 'es',
    profile: { displayName: 'June' },
    matematicas: abacoV2,
    musica: { xp: 140, completedLessonIds: ['l1'] },
    euskara: { xp: 90, totalAttempted: 10, totalCorrect: 8 },
  });

  const serialized = JSON.stringify(payload);
  const parsed = parseCampusBackupJson(serialized);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    const restoredMath = parsed.backup.subjects.matematicas as Record<string, unknown>;
    assert.equal(restoredMath.schemaVersion, 2);
    assert.equal(restoredMath.totalSolved, 6);
    assert.equal(restoredMath.totalAttempted, 7);
    assert.equal(restoredMath.totalMistakes, 1);
    assert.equal(restoredMath.totalHintsUsed, 1);
  }
});

test('Audit 2: Hoy con Kimu emits zero raw keys and produces direct deep-links', () => {
  const rawAbaco = {
    schemaVersion: 2,
    xp: 220,
    totalSolved: 6,
    totalAttempted: 12,
    selectedTrack: 'exploradores',
    topics: {
      'tablas-multiplicar': { attempted: 10, solved: 5, mastery: 50, bestStreak: 2 },
    },
    completedDailyDates: [],
  };
  const rawMusika = {
    xp: 180,
    attempts: [{ gameId: 'rhythm-highway', score: 5, total: 10, stars: 1, date: Date.now() }],
    conceptStats: {
      'rhythm:pulse-sync': {
        conceptKey: 'rhythm:pulse-sync',
        labelKey: 'games.catalog.rhythm_highway',
        category: 'rhythm',
        attempts: 10,
        errors: 5,
        lastPracticed: Date.now(),
      },
    },
  };
  const rawEuskara = {
    xp: 150,
    selectedLevel: 'esploratzaileak',
    totalAttempted: 8,
    totalCorrect: 4,
  };

  const snapshots = [
    buildMathSnapshot(rawAbaco, FIXED_DATE, 'es'),
    buildMusicSnapshot(rawMusika, FIXED_DATE, 'es'),
    buildEuskaraSnapshot(rawEuskara, FIXED_DATE, 'es'),
  ];
  const summary = aggregateCampusStudent({
    snapshots,
    profile: { displayName: 'Mikel' },
    language: 'es',
    defaultStudentName: 'Estudiante',
    todayKey: FIXED_DATE,
  });

  const plan = buildHoyConKimuPlan({
    summary,
    rawAbaco,
    rawMusika,
    rawEuskara,
    language: 'es',
    todayKey: FIXED_DATE,
  });

  const visibleTexts = [
    plan.studyToday.title,
    plan.studyToday.reason,
    plan.studyToday.worldName,
    plan.studyToday.ctaLabel,
    ...plan.reinforceItems.flatMap((i) => [i.title, i.detail, i.durationLabel]),
    plan.recommendedGame.gameTitle,
    plan.recommendedGame.description,
    plan.recommendedGame.worldName,
    plan.nextGoal.title,
    plan.nextGoal.detail,
    ...plan.guidedSessionSteps.flatMap((s) => [s.label, s.prompt, s.actionLabel]),
  ].join('\n');

  assert.doesNotMatch(visibleTexts, /rhythm:pulse-sync/);
  assert.doesNotMatch(visibleTexts, /games\.catalog\./);
  assert.doesNotMatch(visibleTexts, /Tema matemático ·/);
  assert.match(visibleTexts, /Sincronización de pulso y ritmo/);
  assert.match(visibleTexts, /Tablas de Multiplicar/);

  // Every reinforce item and primary recommendation has a concrete deep link
  for (const item of plan.reinforceItems) {
    assert.ok(item.href.startsWith('#/'), `Expected hash href, got ${item.href}`);
    assert.ok(
      item.href.includes('?') && (item.href.includes('topic=') || item.href.includes('game=') || item.href.includes('view=')),
      `Expected concrete deep link, got ${item.href}`
    );
  }
  assert.ok(plan.recommendedGame.href.includes('?'));
  assert.ok(plan.studyToday.href.includes('?'));
});

test('Audit 2: Musika conceptCatalog resolves all concept prefixes into clean human copy in ES/EU/EN', () => {
  const sampleKeys = [
    'rhythm:pulse-sync',
    'rhythm-dict:4/4:L1',
    'rhythm-perf:4/4:L2',
    'surgeon:identify-meter:3/4',
    'note:treble:C4',
    'place:bass:F3',
    'falling:treble:G4',
    'detective:treble:L1',
    'architect:scale',
    'architect:keysig',
    'ear:interval:P5',
    'ear:chord',
    'ear:instrument',
    'ear:melody',
    'trivia:basque',
    'orkestra:strings',
    'piano:ode',
    'unknown:raw:key',
  ];

  for (const lang of ['es', 'eu', 'en'] as const) {
    for (const key of sampleKeys) {
      const resolved = resolveMusicConcept(key, lang);
      assert.ok(resolved.title.length >= 6, `Empty title for ${key} (${lang})`);
      assert.doesNotMatch(resolved.title, /:/, `Raw colon leaked in ${resolved.title}`);
      assert.doesNotMatch(resolved.title, /games\.catalog\./);
      assert.ok(resolved.href.startsWith('#/musica?'), `Expected deep link for ${key}, got ${resolved.href}`);
    }
  }

  assert.equal(getMusicGameTitle('rhythm-highway', 'es'), 'Autopista Rítmica');
  assert.equal(getMusicGameTitle('ear-training', 'en'), 'Ear Training');
});

test('Audit 3: Contextual guardian feedback is skill-specific and never gives interval feedback to rhythm games', () => {
  assert.equal(resolveMusicGameSkill('rhythm-highway'), 'rhythm');
  assert.equal(resolveMusicGameSkill('rhythm-dictation'), 'rhythm');
  assert.equal(resolveMusicGameSkill('ear-training'), 'ear');
  assert.equal(resolveMusicGameSkill('music-trivia'), 'culture');
  assert.equal(resolveMusicGameSkill('note-reading'), 'theory');

  for (const outcome of ['success', 'partial', 'retry', 'hint'] as const) {
    const rhythmMsgEs = getContextualGuardianFeedback({
      guardian: 'doinu',
      skill: 'rhythm',
      outcome,
      language: 'es',
    });
    assert.doesNotMatch(rhythmMsgEs, /intervalo/i, `Rhythm feedback mentioned interval: ${rhythmMsgEs}`);
    assert.match(rhythmMsgEs, /pulso|compás|ritmo|tempo/i);

    const earMsgEs = getContextualGuardianFeedback({
      guardian: 'doinu',
      skill: 'ear',
      outcome,
      language: 'es',
    });
    assert.match(earMsgEs, /oído|escucha|nota|intervalo|sonido/i);
  }

  // Ku skill-specific feedback
  assert.equal(resolveMathChapterSkill('puente-tablas'), 'tables');
  assert.equal(resolveMathChapterSkill('taller-simetrias'), 'symmetry');
  assert.equal(resolveMathChapterSkill('canon-parabolico'), 'quadratics');
  const tablesMsg = getContextualGuardianFeedback({
    guardian: 'ku',
    skill: 'tables',
    outcome: 'success',
    usedHint: true,
    language: 'es',
  });
  assert.match(tablesMsg, /tablas/i);
  assert.match(tablesMsg, /pista/i);

  // Bira skill-specific feedback
  const biraDecl = getContextualGuardianFeedback({
    guardian: 'bira',
    skill: 'declensions',
    outcome: 'partial',
    language: 'es',
  });
  assert.match(biraDecl, /deklinabidea|NOR|NON/i);

  const biraReading = getContextualGuardianFeedback({
    guardian: 'bira',
    skill: 'reading',
    outcome: 'success',
    language: 'eu',
  });
  assert.match(biraReading, /ulermen|testu/i);
});

test('Audit 4: Canonical Ku region names and Reto X/6 numbering across all 18 chapters', () => {
  const regionNames = KU_REGIONS.map((r) => r.regionName);
  assert.deepEqual(regionNames, [
    'El valle de los números',
    'La ciudadela geométrica',
    'Los dominios de la lógica',
  ]);

  assert.equal(ADVENTURE_CHAPTERS.length, 18);
  for (const ch of ADVENTURE_CHAPTERS) {
    const meta = getCanonicalAdventureMeta(ch.id);
    assert.equal(meta.backLabel, 'Mapa de Ku');
    assert.equal(meta.stepBadge, `Reto ${ch.order}/6`);
    assert.ok(regionNames.includes(meta.regionName));
    assert.doesNotMatch(meta.eyebrow, /Isla|Archipiélago|Estación/);
  }
});
