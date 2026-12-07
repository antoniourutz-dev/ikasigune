import test from 'node:test';
import assert from 'node:assert/strict';
import { applyTutorAttempt, emptyTutor } from '../modules/euskara/logic/biraTutor';
import { resolveCatalogItem } from '../modules/euskara/logic/catalogContexts';
import {
  buildHoyConKimuPlan,
  normalizeHoySessionStorage,
  toggleGuidedSessionStep,
  type HoySessionStorage,
} from './hoyConKimuEngine';
import {
  aggregateCampusStudent,
  buildEuskaraSnapshot,
  buildMathSnapshot,
  buildMusicSnapshot,
} from './studentAggregator';

const FIXED_DATE = '2026-12-05';

function makeSummary(params: {
  rawAbaco?: unknown;
  rawMusika?: unknown;
  rawEuskara?: unknown;
  language?: 'es' | 'eu' | 'en';
}) {
  const language = params.language ?? 'es';
  const snapshots = [
    buildMathSnapshot(params.rawAbaco ?? null, FIXED_DATE, language),
    buildMusicSnapshot(params.rawMusika ?? null, FIXED_DATE, language),
    buildEuskaraSnapshot(params.rawEuskara ?? null, FIXED_DATE, language),
  ];
  return aggregateCampusStudent({
    snapshots,
    profile: { displayName: 'Ane' },
    language,
    defaultStudentName: 'Estudiante',
    todayKey: FIXED_DATE,
  });
}

test('Fresh student plan does not fabricate accuracy or reinforcement alerts', () => {
  const summary = makeSummary({});
  const plan = buildHoyConKimuPlan({
    summary,
    rawAbaco: null,
    rawMusika: null,
    rawEuskara: null,
    language: 'es',
    todayKey: FIXED_DATE,
  });

  assert.equal(plan.masteryEvidence.hasRealEvidence, false);
  assert.equal(plan.masteryEvidence.overallAccuracyPercent, null);
  assert.equal(plan.masteryEvidence.totalMasteredMilestones, 0);
  assert.equal(plan.reinforceItems.length, 0);
  assert.equal(plan.gameRewards.totalXp, 0);
  assert.deepEqual(
    plan.guidedSessionSteps.map((s) => s.id),
    ['situarse', 'descubrir', 'comprender', 'practicar', 'jugar', 'comprobar']
  );
  assert.equal(plan.guidedSessionSteps[0].guardianId, 'kimu');
  assert.equal(plan.guidedSessionSteps[5].guardianId, 'kimu');
});

test('Low real mastery surfaces genuine reinforcement items and separates mastery from XP', () => {
  const rawAbaco = {
    xp: 420,
    totalSolved: 8,
    totalAttempted: 15,
    selectedTrack: 'constructores',
    topics: {
      fracciones: { attempted: 10, solved: 5, mastery: 50, lastPracticed: FIXED_DATE },
      sumas: { attempted: 5, solved: 5, mastery: 92, lastPracticed: FIXED_DATE },
    },
    labsExplored: ['fracciones'],
    completedDailyDates: [],
  };
  const rawMusika = {
    xp: 310,
    completedLessonIds: ['l1', 'l2'],
    savedCompositions: [{ id: 'c1', name: 'Melodía 1', createdAt: Date.now(), notes: [] }],
    attempts: [{ gameId: 'notes', score: 6, total: 10, stars: 2, date: Date.now() }],
    conceptStats: {
      intervalos: {
        conceptKey: 'intervalos',
        labelKey: 'intervalos',
        category: 'ear',
        attempts: 8,
        errors: 4,
        lastPracticed: Date.now(),
      },
    },
  };
  const rawEuskara = {
    xp: 180,
    selectedLevel: 'maisuak',
    totalAttempted: 10,
    totalCorrect: 8,
    completedUnitIds: ['u1'],
    completedReadingIds: ['r1'],
    masteredVocabIds: ['v1', 'v2', 'v3'],
  };

  const summary = makeSummary({ rawAbaco, rawMusika, rawEuskara, language: 'es' });
  const plan = buildHoyConKimuPlan({
    summary,
    rawAbaco,
    rawMusika,
    rawEuskara,
    language: 'es',
    todayKey: FIXED_DATE,
  });

  // Real mastery evidence is explicitly distinct from total XP / stars
  assert.equal(plan.masteryEvidence.hasRealEvidence, true);
  assert.equal(plan.masteryEvidence.mathTopicsMastered, 1);
  assert.equal(plan.masteryEvidence.musicLessonsCompleted, 2);
  assert.equal(plan.masteryEvidence.euskaraUnitsCompleted, 1);
  assert.equal(plan.masteryEvidence.euskaraReadingsCompleted, 1);
  assert.equal(plan.masteryEvidence.musicGoalsRetained, 0);
  assert.equal(plan.masteryEvidence.totalMasteredMilestones, 3);
  assert.equal(plan.gameRewards.totalXp, 420 + 310 + 180);

  // Real reinforcement detected for both math and music, not euskara (80% accuracy)
  const reinforceIds = plan.reinforceItems.map((item) => item.id);
  assert.ok(reinforceIds.includes('math:fracciones'));
  assert.ok(reinforceIds.includes('music:intervalos'));
  assert.ok(!reinforceIds.includes('euskara:precision'));

  // Primary focus prioritizes first reinforcement item (Ku / matematicas)
  assert.equal(plan.focusSubjectId, 'matematicas');
  assert.equal(plan.studyToday.guardianId, 'ku');
  assert.equal(plan.recommendedGame.levelLabel, 'Etapa: Constructores');
});

test('Euskara internal advanced track recommends the summit without exposing CEFR', () => {
  const rawAbaco = { xp: 500, completedDailyDates: [FIXED_DATE] };
  const rawMusika = { xp: 500, dailyCompletedDates: [FIXED_DATE] };
  const rawEuskara = {
    xp: 120,
    selectedLevel: 'maisuak',
    totalAttempted: 10,
    totalCorrect: 9,
    completedDailyDates: [],
  };

  const summary = makeSummary({ rawAbaco, rawMusika, rawEuskara, language: 'es' });
  const plan = buildHoyConKimuPlan({
    summary,
    rawAbaco,
    rawMusika,
    rawEuskara,
    language: 'es',
    todayKey: FIXED_DATE,
  });

  assert.equal(plan.focusSubjectId, 'euskara');
  assert.equal(plan.recommendedGame.guardianId, 'bira');
  assert.equal(plan.recommendedGame.levelLabel, 'Mundo de Bira');
  assert.match(plan.recommendedGame.gameTitle, /Gailur Akademikoa/i);
  assert.doesNotMatch(plan.recommendedGame.gameTitle, /\b(?:A1|A2|B1|B2|C1|EGA)\b/);
  assert.equal(plan.recommendedGame.href, '#/euskara?view=munduak&world=gailurra');
});

test('Guided session storage normalizes stale dates, filters invalid IDs, and toggles steps immutably', () => {
  const stale = normalizeHoySessionStorage(
    { dateKey: '2026-12-04', completedSteps: ['situarse'] },
    FIXED_DATE
  );
  assert.deepEqual(stale, { dateKey: FIXED_DATE, completedSteps: [] });

  const noisy = normalizeHoySessionStorage(
    { dateKey: FIXED_DATE, completedSteps: ['situarse', 'situarse', 'invalid_step', 'jugar'] },
    FIXED_DATE
  );
  assert.deepEqual(noisy, { dateKey: FIXED_DATE, completedSteps: ['situarse', 'jugar'] });

  const initial: HoySessionStorage = { dateKey: FIXED_DATE, completedSteps: ['situarse'] };
  const added = toggleGuidedSessionStep(initial, 'descubrir');
  assert.deepEqual(added.completedSteps, ['situarse', 'descubrir']);
  assert.deepEqual(initial.completedSteps, ['situarse']);

  const removed = toggleGuidedSessionStep(added, 'situarse');
  assert.deepEqual(removed.completedSteps, ['descubrir']);
});

test('Hoy con Kimu recommends scheduled Bira practice without altering official mastery or rewards',()=>{
  const summary=makeSummary({});
  const item=resolveCatalogItem('aux:0|1|ni');assert.ok(item);
  const state=applyTutorAttempt(emptyTutor(),item,false,'choice',FIXED_DATE);
  const params={summary,language:'es' as const,todayKey:FIXED_DATE};
  const base=buildHoyConKimuPlan(params);
  const plan=buildHoyConKimuPlan({...params,rawBiraTutor:state});
  assert.equal(plan.focusSubjectId,'euskara');
  assert.equal(plan.studyToday.href,'#/euskara?view=tailerra&review=1');
  assert.ok(plan.reinforceItems.some(r=>r.id==='euskara:bira-due'&&r.detail.includes('1 formas pendientes')));
  assert.equal(plan.guidedSessionSteps.find(s=>s.id==='practicar')?.href,plan.studyToday.href);
  assert.deepEqual(plan.masteryEvidence,base.masteryEvidence);
  assert.deepEqual(plan.gameRewards,base.gameRewards);
  assert.equal(plan.pendingMissionsCount,base.pendingMissionsCount);
  const recovered=applyTutorAttempt(state,item,true,'recall',FIXED_DATE);
  assert.ok(!buildHoyConKimuPlan({...params,rawBiraTutor:recovered}).reinforceItems.some(r=>r.id==='euskara:bira-due'));
  assert.ok(buildHoyConKimuPlan({...params,todayKey:'2026-12-06',rawBiraTutor:recovered}).reinforceItems.some(r=>r.id==='euskara:bira-due'));
});

test('Bira review has a guaranteed recommendation slot without crowding out other subjects',()=>{
  const rawAbaco={totalAttempted:9,totalSolved:3,topics:{fracciones:{attempted:3,solved:1,mastery:30},sumas:{attempted:3,solved:1,mastery:30},restas:{attempted:3,solved:1,mastery:30}}};
  const summary=makeSummary({rawAbaco});
  const item=resolveCatalogItem('decl:etxe:NON:sg');assert.ok(item);
  const tutor=applyTutorAttempt(emptyTutor(),item,false,'choice',FIXED_DATE);
  const plan=buildHoyConKimuPlan({summary,rawAbaco,rawBiraTutor:tutor,language:'es',todayKey:FIXED_DATE});
  assert.equal(plan.focusSubjectId,'matematicas');
  assert.equal(plan.reinforceItems.length,3);
  assert.equal(plan.reinforceItems[2].id,'euskara:bira-due');
  const legacy={version:1,sourceCommit:tutor.sourceCommit,entries:[{id:item.id,misses:1,lastAt:0}]};
  const migrated=buildHoyConKimuPlan({summary,rawAbaco,rawBiraReview:legacy,language:'es',todayKey:FIXED_DATE});
  assert.ok(migrated.reinforceItems.some(r=>r.id==='euskara:bira-due'));
});


test('Marking a music lesson as seen cannot create mastery evidence', () => {
  const rawMusika = { xp: 25, completedLessonIds: ['lesson-read-only'] };
  const plan = buildHoyConKimuPlan({
    summary: makeSummary({ rawMusika }), rawMusika, language: 'es', todayKey: FIXED_DATE,
  });
  assert.equal(plan.gameRewards.totalXp, 25);
  assert.equal(plan.masteryEvidence.musicLessonsCompleted, 1);
  assert.equal(plan.masteryEvidence.musicGoalsRetained, 0);
  assert.equal(plan.masteryEvidence.totalMasteredMilestones, 0);
  assert.equal(plan.masteryEvidence.hasRealEvidence, false);
  assert.equal(plan.masteryEvidence.overallAccuracyPercent, null);
});
