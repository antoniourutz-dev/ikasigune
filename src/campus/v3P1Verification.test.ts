import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isSafeHttpsUrl,
  parseMusicXmlSummary,
  validateInstrumentManifestJson,
} from '../modules/musika/library/mediaValidators';
import {
  applyCampusBackupToStorage,
  createCampusBackupPayload,
} from './backupManager';
import { STORAGE_KEYS } from './storageKeys';
import {
  BIRA_TUTOR_KEY,
  KIMU_DIRECTOR_KEY,
  sanitizeBiraTutorSnapshotForBackup,
} from './kimuDirectorKeys';
import { getAbacoDailyChallengeMeta } from '../modules/abaco/math/dailyChallengeMeta';
import { getEuskaraDailyMeta } from '../modules/euskara/logic/euskaraDailyMeta';
import {
  computeEuskaraAchievements as computeEuskaraAchievementsLite,
  getBiraCompletedMissionsCount,
  getBiraConfirmedStepsCount,
  normalizeEuskaraProgressLite,
} from '../modules/euskara/logic/euskaraSummaryStore';
import {
  applyBiraLearningDelta,
  createInitialEuskaraProgress,
} from '../modules/euskara/logic/progressStore';
import {
  advanceBiraStep,
  emptyBiraLearning,
  submitBiraAnswer,
} from '../modules/euskara/logic/biraLearning';
import { FIRST_BIRA_MISSION } from '../modules/euskara/data/biraCurriculum';
import {
  buildClassroomCsvReport,
  buildTeacherStudentReportFromStorage,
} from './teacherAnalytics';

function createMemoryStorage(initial: Record<string, string> = {}) {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
    removeItem(key: string) {
      map.delete(key);
    },
  };
}

test('V3-P1 Security: isSafeHttpsUrl and validateInstrumentManifestJson enforce https:// strictly', () => {
  assert.equal(isSafeHttpsUrl('https://freesound.org/s/12345'), true);
  assert.equal(isSafeHttpsUrl('http://freesound.org/s/12345'), false);
  assert.equal(isSafeHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpsUrl('data:audio/wav;base64,AAAA'), false);
  assert.equal(isSafeHttpsUrl('not a url'), false);

  const valid = validateInstrumentManifestJson(
    JSON.stringify({
      id: 'txistu-cc0',
      name: 'Txistu Tradicional',
      family: 'woodwind',
      author: 'IkasiGune',
      sourceUrl: 'https://freesound.org/people/demo/sounds/1/',
      license: 'CC0',
      samples: { C4: 'https://cdn.example.org/txistu-c4.wav' },
    })
  );
  assert.equal(valid.valid, true);

  const badSource = validateInstrumentManifestJson(
    JSON.stringify({
      id: 'txistu-bad',
      name: 'Txistu Bad',
      family: 'woodwind',
      author: 'Test',
      sourceUrl: 'javascript:alert(1)',
      license: 'CC0',
      samples: { C4: 'https://cdn.example.org/txistu-c4.wav' },
    })
  );
  assert.equal(badSource.valid, false);
  assert.ok(badSource.errors.some((e) => e.includes('sourceUrl')));

  const badSample = validateInstrumentManifestJson(
    JSON.stringify({
      id: 'txistu-bad-sample',
      name: 'Txistu Bad Sample',
      family: 'woodwind',
      author: 'Test',
      sourceUrl: 'https://freesound.org/s/1',
      license: 'CC0',
      samples: { C4: 'http://insecure.example.org/c4.wav' },
    })
  );
  assert.equal(badSample.valid, false);
  assert.ok(badSample.errors.some((e) => e.includes('C4')));
});

test('V3-P1 MusicXML: parseMusicXmlSummary extracts <movement-title> when <work-title> is absent', () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
  <score-partwise version="3.1">
    <movement-title>Txoria Txori</movement-title>
    <identification><creator type="composer">Mikel Laboa</creator></identification>
    <part id="P1">
      <measure number="1">
        <attributes>
          <divisions>1</divisions>
          <time><beats>3</beats><beat-type>4</beat-type></time>
          <clef><sign>G</sign><line>2</line></clef>
        </attributes>
        <note><pitch><step>C</step><octave>4</octave></pitch><duration>1</duration><type>quarter</type></note>
      </measure>
    </part>
  </score-partwise>`;

  const summary = parseMusicXmlSummary(xml);
  assert.equal(summary.title, 'Txoria Txori');
  assert.equal(summary.composer, 'Mikel Laboa');
  assert.equal(summary.timeSignature, '3/4');
  assert.equal(summary.noteCount, 1);
});

test('V3-P1 Backup Restore: applyCampusBackupToStorage clears omitted subjects and stale Hoy/Director sessions', () => {
  const mem = createMemoryStorage({
    [STORAGE_KEYS.abaco]: JSON.stringify({ xp: 999 }),
    [STORAGE_KEYS.musika]: JSON.stringify({ xp: 888 }),
    [STORAGE_KEYS.euskara]: JSON.stringify({ xp: 777 }),
    [BIRA_TUTOR_KEY]: JSON.stringify({ version: 1 }),
    ikasigune_bira_pilot_review_v1: JSON.stringify([{ form: 'naiz' }]),
    ikasigune_hoy_session_v1: JSON.stringify({ day: '2026-05-10' }),
    [KIMU_DIRECTOR_KEY]: JSON.stringify({ day: '2026-05-10' }),
  });

  // Restore a backup that ONLY includes Matematicas
  const backup = createCampusBackupPayload({
    language: 'eu',
    profile: { displayName: 'Ane' },
    matematicas: { xp: 120 },
  });

  applyCampusBackupToStorage(backup, mem);

  assert.ok(mem.getItem(STORAGE_KEYS.abaco));
  assert.equal(mem.getItem(STORAGE_KEYS.musika), null);
  assert.equal(mem.getItem(STORAGE_KEYS.euskara), null);
  assert.equal(mem.getItem(BIRA_TUTOR_KEY), null);
  assert.equal(mem.getItem('ikasigune_bira_pilot_review_v1'), null);
  assert.equal(mem.getItem('ikasigune_hoy_session_v1'), null);
  assert.equal(mem.getItem(KIMU_DIRECTOR_KEY), null);
});

test('V3-P1 BIRA-20 Coherence: applyBiraLearningDelta credits XP, streak, and mission sessions without duplicates', () => {
  const initial = createInitialEuskaraProgress();
  assert.equal(initial.xp, 0);
  assert.equal(initial.dailyStreak, 0);

  // Confirm first learn step of FIRST_BIRA_MISSION
  const firstStep = FIRST_BIRA_MISSION.steps[0];
  const afterStep1 = advanceBiraStep(emptyBiraLearning(), FIRST_BIRA_MISSION.id, firstStep.id, '2026-05-12');
  const p1 = applyBiraLearningDelta(initial, afterStep1, '2026-05-12');
  assert.equal(p1.xp, 10);
  assert.equal(p1.dailyStreak, 1);
  assert.equal(p1.lastActiveDate, '2026-05-12');

  // Re-applying same state must NOT grant extra XP
  const p1Repeat = applyBiraLearningDelta(p1, afterStep1, '2026-05-12');
  assert.equal(p1Repeat.xp, 10);

  // Complete entire first mission sequentially
  let bira = afterStep1;
  for (let i = 1; i < FIRST_BIRA_MISSION.steps.length; i++) {
    const step = FIRST_BIRA_MISSION.steps[i];
    if (step.kind === 'choice' || step.kind === 'write' || step.kind === 'listen') {
      const mode =
        step.kind === 'write'
          ? 'recall'
          : step.kind === 'listen'
            ? 'listening'
            : step.reading
              ? 'reading'
              : 'recognition';
      bira = submitBiraAnswer(bira, FIRST_BIRA_MISSION.id, step.id, step.correct, mode);
    }
    bira = advanceBiraStep(bira, FIRST_BIRA_MISSION.id, step.id, '2026-05-12');
  }

  const pDone = applyBiraLearningDelta(p1, bira, '2026-05-12');
  assert.ok(pDone.xp >= 10 * FIRST_BIRA_MISSION.steps.length + 35);
  assert.equal(pDone.recentSessions.length, 1);
  assert.equal(pDone.recentSessions[0].mode, 'ibilbidea');
  assert.ok(pDone.recentSessions[0].title.startsWith('Bira ·'));

  // Lite normalizer & Teacher analytics reflect BIRA-20 accurately
  const lite = normalizeEuskaraProgressLite(pDone);
  assert.equal(getBiraCompletedMissionsCount(lite), 1);
  assert.equal(getBiraConfirmedStepsCount(lite), FIRST_BIRA_MISSION.steps.length);
  const firstWord = computeEuskaraAchievementsLite(lite).find((a) => a.id === 'lehen-hitza');
  assert.equal(firstWord?.unlocked, true);

  const mem = createMemoryStorage({
    [STORAGE_KEYS.euskara]: JSON.stringify(pDone),
  });
  const report = buildTeacherStudentReportFromStorage({
    profileId: 'p1',
    studentName: 'Jon',
    isActive: true,
    storage: mem,
    todayKey: '2026-05-12',
    language: 'es',
  });
  assert.equal(report.euskara.biraMissionsCompleted, 1);
  assert.equal(report.euskara.biraStepsCompleted, FIRST_BIRA_MISSION.steps.length);

  const csv = buildClassroomCsvReport([report], 'es');
  assert.ok(csv.includes('Euskara BIRA-20'));
  assert.ok(csv.includes(`1m/${FIRST_BIRA_MISSION.steps.length}u`));
});

test('V3-P1 Lightweight Campus Helpers: daily challenge metadata and tutor snapshot sanitization work without heavy imports', () => {
  const abacoMeta = getAbacoDailyChallengeMeta('exploradores', '2026-05-12');
  assert.equal(abacoMeta.dateKey, '2026-05-12');
  assert.ok(abacoMeta.title.length > 0);

  const euskaraMeta = getEuskaraDailyMeta('2026-05-12');
  assert.equal(euskaraMeta.dateKey, '2026-05-12');
  assert.ok(euskaraMeta.titleEu.length > 0);

  const sanitized = sanitizeBiraTutorSnapshotForBackup({
    version: 2,
    sourceCommit: 'abc123',
    entries: [
      { id: 'item-1', lastDay: '2026-05-11', dueDay: '2026-05-12', stage: 2 },
      { id: '', lastDay: 'bad', dueDay: 'bad', stage: 99 },
    ],
  });
  assert.ok(sanitized);
  assert.equal((sanitized.entries as unknown[]).length, 1);
  assert.equal(sanitizeBiraTutorSnapshotForBackup({ version: 1 }), null);
});
