import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SUBJECT_REGISTRY,
  getActiveSubjects,
  getPlannedSubjects,
  isActiveSubjectRoute,
  parseCampusHashParams,
  parseCampusRoute,
  routeToHref,
} from './subjectRegistry';
import {
  aggregateCampusStudent,
  buildEuskaraSnapshot,
  buildMathSnapshot,
  buildMusicSnapshot,
  buildWeeklyCampusActivity,
  computeCampusRank,
} from './studentAggregator';
import {
  createCampusBackupPayload,
  parseCampusBackupJson,
} from './backupManager';
import { CAMPUS_CATALOG, searchCampusCatalog } from './campusCatalog';

test('parseCampusRoute resolves active subjects, panel aliases, and safe fallbacks', () => {
  assert.equal(parseCampusRoute(''), 'inicio');
  assert.equal(parseCampusRoute('#/'), 'inicio');
  assert.equal(parseCampusRoute('#/matematicas'), 'matematicas');
  assert.equal(parseCampusRoute('#/matematicas/?autostart=1'), 'matematicas');
  assert.equal(parseCampusRoute('#/musica'), 'musica');
  assert.equal(parseCampusRoute('#/euskara'), 'euskara');
  assert.equal(parseCampusRoute('#/euskara/?autostart=1'), 'euskara');
  assert.equal(parseCampusRoute('#/panel'), 'panel');
  assert.equal(parseCampusRoute('#/arena'), 'arena');
  assert.equal(parseCampusRoute('#/ARENA/?source=menu'), 'arena');
  assert.equal(parseCampusRoute('#/alumno'), 'panel');
  assert.equal(parseCampusRoute('#/ciencias'), 'inicio'); // planned subject is not routed yet
  assert.equal(parseCampusRoute('#/desconocido'), 'inicio');

  assert.equal(routeToHref('inicio'), '#/');
  assert.equal(routeToHref('panel'), '#/panel');
  assert.equal(routeToHref('arena'), '#/arena');
  assert.equal(routeToHref('matematicas'), '#/matematicas');
  assert.equal(routeToHref('musica'), '#/musica');
  assert.equal(routeToHref('euskara'), '#/euskara');
});

test('Arena is a standalone social route, never an academic subject',()=>{
 assert.equal(isActiveSubjectRoute('arena'),false);
 assert.equal(isActiveSubjectRoute('inicio'),false);
 assert.equal(isActiveSubjectRoute('panel'),false);
 for(const subject of getActiveSubjects())assert.equal(isActiveSubjectRoute(parseCampusRoute('#/'+subject.slug)),true);
 assert.ok(!SUBJECT_REGISTRY.some(s=>s.slug==='arena'));
});

test('SUBJECT_REGISTRY registers active modules with loaders and keeps planned modules honest', () => {
  const active = getActiveSubjects();
  const planned = getPlannedSubjects();

  assert.equal(active.length, 3);
  assert.ok(active.every((s) => typeof s.loader === 'function' && typeof s.readProgress === 'function'));
  const accentSet = new Set(active.map((s) => s.theme.accentHex));
  assert.equal(accentSet.size, 3);

  assert.ok(planned.length >= 1);
  assert.ok(planned.every((s) => s.loader === undefined));
  assert.equal(SUBJECT_REGISTRY.length, active.length + planned.length);
});

test('buildMathSnapshot, buildMusicSnapshot, and buildEuskaraSnapshot tolerate empty or malformed storage safely', () => {
  const math = buildMathSnapshot(null, '2026-05-10', 'es');
  const music = buildMusicSnapshot({ xp: 'invalid', attempts: 'bad' }, '2026-05-10', 'eu');
  const euskara = buildEuskaraSnapshot({ xp: -10, completedUnitIds: 'bad' }, '2026-05-10', 'en');

  assert.equal(math.xp, 0);
  assert.equal(math.level, 1);
  assert.equal(math.hasActivity, false);
  assert.equal(math.dailyMission.completedToday, false);
  assert.equal(math.achievements.length, 13);

  assert.equal(music.xp, 0);
  assert.equal(music.level, 1);
  assert.equal(music.subjectLabel, 'Musika');
  assert.equal(music.achievements.length, 8);

  assert.equal(euskara.xp, 0);
  assert.equal(euskara.level, 1);
  assert.equal(euskara.subjectLabel, 'Basque (Euskara)');
  assert.equal(euskara.achievements.length, 12);
});

test('aggregateCampusStudent combines XP, missions, achievements, and chronological activity across all 3 subjects', () => {
  const today = '2026-05-10';
  const mathSnap = buildMathSnapshot(
    {
      studentName: 'Ane',
      xp: 220,
      totalSolved: 12,
      totalAttempted: 15,
      dailyStreak: 4,
      bestDailyStreak: 5,
      completedDailyDates: [today],
      labsExplored: ['tablas-multiplicar', 'fracciones', 'balanza-algebra'],
      recentSessions: [
        {
          id: 's1',
          dateIso: '2026-05-10T10:00:00.000Z',
          mode: 'practica',
          topicTitle: 'Tablas de multiplicar',
          correct: 8,
          total: 10,
          xpEarned: 60,
        },
      ],
    },
    today,
    'es'
  );

  const musicSnap = buildMusicSnapshot(
    {
      displayName: 'Músico',
      xp: 180,
      streakDays: 2,
      completedDailyDates: [],
      completedLessonIds: ['l1', 'l2'],
      unlockedAchievements: ['first-activity'],
      attempts: [
        {
          id: 'a1',
          gameId: 'note-reading',
          timestamp: Date.parse('2026-05-10T12:30:00.000Z'),
          score: 8,
          total: 8,
          xpEarned: 120,
          stars: 3,
          mistakes: [],
        },
      ],
    },
    today,
    'es'
  );

  const euskaraSnap = buildEuskaraSnapshot(
    {
      studentName: 'Ikaslea',
      xp: 110,
      dailyStreak: 3,
      bestDailyStreak: 3,
      completedDailyDates: [today],
      masteredVocabIds: ['kaixo', 'etxea'],
      sentencesBuilt: 2,
      recentSessions: [
        {
          id: 'eu1',
          dateIso: '2026-05-10T14:00:00.000Z',
          mode: 'eguneko-erronka',
          title: 'Eguneko Erronka',
          correct: 4,
          total: 4,
          xpEarned: 55,
          stars: 3,
        },
      ],
    },
    today,
    'es'
  );

  const summary = aggregateCampusStudent({
    snapshots: [mathSnap, musicSnap, euskaraSnap],
    profile: {},
    language: 'es',
    defaultStudentName: 'Estudiante',
  });

  assert.equal(summary.displayName, 'Ane');
  assert.equal(summary.totalXp, 510);
  assert.equal(summary.campusRank.rankNumber, 2);
  assert.equal(summary.activeStreakDays, 4);
  assert.equal(summary.completedDailyMissionsCount, 2);
  assert.equal(summary.totalDailyMissionsCount, 3);
  assert.equal(summary.totalAchievementsCount, 33);
  assert.ok(summary.unlockedAchievementsCount >= 5);
  assert.equal(summary.recommendedSubjectId, 'musica'); // music daily mission is still pending
  assert.equal(summary.recentActivities.length, 3);
  assert.equal(summary.recentActivities[0].subjectId, 'euskara'); // newest timestamp first
});

test('computeCampusRank calculates deterministic level and next-rank threshold across languages', () => {
  const rank1 = computeCampusRank(0, 'en');
  assert.equal(rank1.rankNumber, 1);
  assert.equal(rank1.xpToNextRank, 300);
  assert.equal(rank1.progressPercent, 0);

  const rank3 = computeCampusRank(750, 'eu');
  assert.equal(rank3.rankNumber, 3);
  assert.equal(rank3.xpIntoRank, 150);
  assert.equal(rank3.progressPercent, 50);
  assert.equal(rank3.title, 'Ikasle Polibalentea');
});

test('routeToHref and parseCampusHashParams build and parse deep links cleanly', () => {
  const labHref = routeToHref('matematicas', { view: 'laboratorios', lab: 'fracciones' });
  assert.equal(labHref, '#/matematicas?view=laboratorios&lab=fracciones');
  assert.equal(parseCampusRoute(labHref), 'matematicas');

  const params = parseCampusHashParams(labHref);
  assert.equal(params.get('view'), 'laboratorios');
  assert.equal(params.get('lab'), 'fracciones');
  assert.equal(parseCampusHashParams('#/panel').toString(), '');
});

test('backupManager creates, validates, and rejects malformed JSON backups safely', () => {
  const payload = createCampusBackupPayload(
    {
      language: 'eu',
      profile: { displayName: 'Miren' },
      lastSubject: 'euskara',
      matematicas: { xp: 140, studentName: 'Miren' },
      musica: { xp: 90, displayName: 'Miren' },
      euskara: { xp: 210, studentName: 'Miren' },
    },
    '2026-05-10T10:00:00.000Z'
  );

  const parsed = parseCampusBackupJson(JSON.stringify(payload));
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.backup.language, 'eu');
    assert.equal(parsed.summary.displayName, 'Miren');
    assert.deepEqual(parsed.summary.subjectsIncluded, ['matematicas', 'musica', 'euskara']);
    assert.equal(parsed.summary.totalXpEstimate, 440);
  }

  const badJson = parseCampusBackupJson('{not-json');
  assert.equal(badJson.ok, false);
  if (!badJson.ok) assert.equal(badJson.errorCode, 'invalid_json');

  const wrongFormat = parseCampusBackupJson(JSON.stringify({ format: 'other', version: 1, subjects: {} }));
  assert.equal(wrongFormat.ok, false);
  if (!wrongFormat.ok) assert.equal(wrongFormat.errorCode, 'invalid_format');

  const emptyBackup = parseCampusBackupJson(
    JSON.stringify({ format: 'ikasigune-backup', version: 1, subjects: {} })
  );
  assert.equal(emptyBackup.ok, false);
  if (!emptyBackup.ok) assert.equal(emptyBackup.errorCode, 'empty_backup');
});

test('searchCampusCatalog performs accent-insensitive trilingual search and subject filtering', () => {
  assert.ok(CAMPUS_CATALOG.length >= 20);

  const mathFractions = searchCampusCatalog('fracciones', 'all', 'es');
  assert.ok(mathFractions.some((item) => item.id === 'math-lab-fracciones'));

  const basqueC1 = searchCampusCatalog('berridazketak', 'euskara', 'eu');
  assert.ok(basqueC1.some((item) => item.id === 'eu-world-4-c1'));
  assert.ok(basqueC1.every((item) => item.subjectId === 'euskara'));

  const musicPiano = searchCampusCatalog('piano', 'musica', 'en');
  assert.ok(musicPiano.some((item) => item.id === 'music-instruments'));

  const noMatch = searchCampusCatalog('xyz-inexistente-999', 'all', 'es');
  assert.equal(noMatch.length, 0);
});

test('weeklyActivity, subjectXpShares, activeCompanions, and dailyHref aggregate real data accurately', () => {
  const today = '2026-05-10';
  const mathSnap = buildMathSnapshot(
    {
      xp: 300,
      completedDailyDates: ['2026-05-08', '2026-05-10'],
      recentSessions: [
        {
          id: 's1',
          dateIso: '2026-05-10T09:00:00.000Z',
          mode: 'practica',
          topicTitle: 'Fracciones',
          correct: 5,
          total: 5,
          xpEarned: 60,
        },
      ],
    },
    today,
    'es'
  );
  const musicSnap = buildMusicSnapshot({ xp: 100 }, today, 'es');
  const euskaraSnap = buildEuskaraSnapshot(
    {
      xp: 100,
      selectedCompanion: 'axeri',
      completedDailyDates: ['2026-05-10'],
    },
    today,
    'es'
  );

  const summary = aggregateCampusStudent({
    snapshots: [mathSnap, musicSnap, euskaraSnap],
    profile: {},
    language: 'es',
    defaultStudentName: 'Estudiante',
    todayKey: today,
  });

  assert.equal(summary.weeklyActivity.length, 7);
  const todayBucket = summary.weeklyActivity[6];
  assert.equal(todayBucket.dateKey, today);
  assert.equal(todayBucket.isToday, true);
  assert.equal(todayBucket.hasDailyCompletion, true);
  assert.ok(todayBucket.sessionsCount >= 1);

  const may8Bucket = summary.weeklyActivity.find((d) => d.dateKey === '2026-05-08');
  assert.ok(may8Bucket && may8Bucket.hasDailyCompletion);

  const mathShare = summary.subjectXpShares.find((s) => s.subjectId === 'matematicas');
  assert.equal(mathShare?.percent, 60);

  assert.deepEqual(
    summary.activeCompanions.map(({ subjectId, name }) => ({ subjectId, name })),
    [
      { subjectId: 'matematicas', name: 'Ku' },
      { subjectId: 'musica', name: 'Doinu' },
      { subjectId: 'euskara', name: 'Bira' },
    ],
  );
  assert.equal(summary.dailyMissions[0].dailyHref, '#/matematicas?daily=1');
  assert.equal(summary.dailyMissions[1].dailyHref, '#/musica?daily=1');
  assert.equal(summary.dailyMissions[2].dailyHref, '#/euskara?daily=1');

  const directWeekly = buildWeeklyCampusActivity([mathSnap], today, 'eu');
  assert.equal(directWeekly.length, 7);
});
