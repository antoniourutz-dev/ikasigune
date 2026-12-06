import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialProgress, recordPracticeAnswer, getPracticeAccuracy, migrateAbacoProgress } from '../modules/abaco/math/progressStore';
import { submitPracticeResponse } from '../modules/abaco/math/practiceSubmission';
import { isPracticeTargetMet, accuracy, formatSubjectAccuracy } from './learningMetrics';
import { buildHoyConKimuPlan } from './hoyConKimuEngine';
import { aggregateCampusStudent } from './studentAggregator';
import { applyCampusBackupToStorage, recoverPendingRestore, createCampusBackupPayload, parseCampusBackupJson, RESTORE_JOURNAL_KEY, STORAGE_KEYS, MAX_BACKUP_CHARS } from './backupManager';

function memoryStorage(initial: Record<string, string> = {}, fail?: (key: string, value: string | null, count: number) => boolean) {
  const data = new Map(Object.entries(initial)); let count = 0;
  return { data, getItem: (key: string) => data.get(key) ?? null,
    setItem(key: string, value: string) { if (fail?.(key, value, ++count)) throw Error('quota'); data.set(key, value); },
    removeItem(key: string) { if (fail?.(key, null, ++count)) throw Error('quota'); data.delete(key); } };
}
const backup = () => createCampusBackupPayload({ language: 'eu', profile: { displayName: 'June' }, matematicas: { xp: 7 } });

test('Actual guided submission records wrong → hint → correct, with no first-try credit', () => {
  let progress = createInitialProgress(); let previousWrong: string[] = []; let hintLevel = 0;
  const submit = (value: string, closed = false) => submitPracticeResponse({ value, closed, previousWrong, hintLevel,
    evaluate: (answer) => answer === '35', record: (correct, assisted) => {
      const result = recordPracticeAnswer(progress, 'tablas-multiplicar', correct, assisted);
      progress = result.next; return result;
    } });
  assert.equal(submit('12')?.retry, true); previousWrong = ['12']; hintLevel = 1;
  assert.equal(submit('12'), null); assert.equal(submit(' '), null);
  assert.equal(submit('35')?.assisted, true);
  assert.equal(submit('35', true), null);
  assert.equal(progress.totalAttempted, 2); assert.equal(progress.totalSolved, 1);
  assert.equal(progress.totalMistakes, 1); assert.equal(progress.firstTrySolved, 0);
  assert.equal(progress.practiceEvidence?.assistedResponses, 1);
  assert.equal(getPracticeAccuracy(progress), 50);
});
test('Unassisted success and assisted success have different evidence', () => {
  const clean = recordPracticeAnswer(createInitialProgress(), 'tablas-multiplicar', true, false).next;
  const helped = recordPracticeAnswer(createInitialProgress(), 'tablas-multiplicar', true, true).next;
  assert.equal(clean.practiceEvidence?.firstTryCorrect, 1);
  assert.equal(helped.practiceEvidence?.firstTryCorrect, 0);
  assert.equal(getPracticeAccuracy(clean), 100);
});
test('Legacy counters are preserved but never manufactured into new practice evidence', () => {
  const migrated = migrateAbacoProgress({ totalSolved: 10, totalAttempted: 10, xp: 99 });
  assert.equal(migrated.totalSolved, 10); assert.equal(migrated.xp, 99);
  assert.equal(getPracticeAccuracy(migrated), null);
  const next = recordPracticeAnswer(migrated, 'tablas-multiplicar', false, false).next;
  assert.equal(getPracticeAccuracy(next), 0);
  assert.deepEqual(migrateAbacoProgress(next).practiceEvidence, next.practiceEvidence);
});
test('Shared target boundary is 80 with at least three recorded responses', () => {
  assert.equal(isPracticeTargetMet({ mastery: 79, attempted: 20 }), false);
  assert.equal(isPracticeTargetMet({ mastery: 80, attempted: 2 }), false);
  assert.equal(isPracticeTargetMet({ mastery: 80, attempted: 3 }), true);
  assert.equal(accuracy(0, 0), null); assert.equal(accuracy(2, 1), null);
  assert.equal(accuracy(1, 2), 50);
});
test('Completed lessons and readings do not become mastery, nor a campus accuracy', () => {
  const summary = aggregateCampusStudent({ snapshots: [], profile: {}, language: 'es', defaultStudentName: 'Estudiante', todayKey: '2026-12-06' });
  const plan = buildHoyConKimuPlan({ summary, rawAbaco: createInitialProgress(), rawMusika: { completedLessonIds: ['a'], attempts: [{gameId:'note-reading',score:1,total:2,stars:1,timestamp:1}] }, rawEuskara: { completedUnitIds:['b'],completedReadingIds:['c'] }, language:'es',todayKey:'2026-12-06' });
  assert.equal(plan.masteryEvidence.totalMasteredMilestones, 0);
  assert.equal(plan.masteryEvidence.overallAccuracyPercent, null);
  assert.equal(plan.masteryEvidence.musicAccuracyPercent, 50);
  for (const language of ['es','eu','en'] as const) assert.match(formatSubjectAccuracy(plan.masteryEvidence, language), /80/);
});
test('Successful restore replaces selected scope, preserves other subjects and removes journal', () => {
  const storage = memoryStorage({ [STORAGE_KEYS.euskara]: 'untouched' });
  assert.deepEqual(applyCampusBackupToStorage(backup(), storage), { ok:true });
  assert.equal(JSON.parse(storage.getItem(STORAGE_KEYS.abaco)!).xp, 7);
  assert.equal(storage.getItem(STORAGE_KEYS.euskara), 'untouched');
  assert.equal(storage.getItem(RESTORE_JOURNAL_KEY), null);
});
for (let failedWrite = 1; failedWrite <= 5; failedWrite++) test(`Restore failure at write ${failedWrite} retains original data`, () => {
  const initial = { [STORAGE_KEYS.campusLang]:'es', [STORAGE_KEYS.abaco]:'original', unrelated:'preserve' };
  const storage = memoryStorage(initial, (_key,_value,count) => count === failedWrite);
  assert.equal(applyCampusBackupToStorage(backup(), storage).ok, false);
  assert.deepEqual(Object.fromEntries(storage.data), initial);
});
test('Persistent storage failure retains durable undo journal and can recover later', () => {
  let blocked = true;
  const storage = memoryStorage({[STORAGE_KEYS.campusLang]:'es'}, (key,_value,count) => blocked && key !== RESTORE_JOURNAL_KEY && count >= 3);
  assert.deepEqual(applyCampusBackupToStorage(backup(),storage), {ok:false,errorCode:'recovery_required'});
  assert.ok(storage.getItem(RESTORE_JOURNAL_KEY)); blocked = false;
  assert.deepEqual(recoverPendingRestore(storage), {ok:true});
  assert.equal(storage.getItem(STORAGE_KEYS.campusLang),'es');
  assert.equal(storage.getItem(STORAGE_KEYS.campusProfile),null);
});
test('Recovery after interruption happens before a new transaction', () => {
  const storage = memoryStorage({[STORAGE_KEYS.campusLang]:'eu', [RESTORE_JOURNAL_KEY]:JSON.stringify({[STORAGE_KEYS.campusLang]:'es'})});
  assert.deepEqual(recoverPendingRestore(storage), {ok:true});
  assert.equal(storage.getItem(STORAGE_KEYS.campusLang),'es');
});
test('Corrupt recovery journal blocks mutation and is retained', () => {
  const storage = memoryStorage({[RESTORE_JOURNAL_KEY]:'{', unrelated:'preserve'});
  assert.equal(applyCampusBackupToStorage(backup(),storage).ok,false);
  assert.equal(storage.getItem('unrelated'),'preserve');
  assert.equal(storage.getItem(RESTORE_JOURNAL_KEY),'{');
});
test('Oversized and malformed backups fail before writes; future versions are rejected', () => {
  assert.equal(parseCampusBackupJson(' '.repeat(MAX_BACKUP_CHARS+1)).ok,false);
  for (const value of [{...backup(), version:99},{...backup(), subjects:{musica:[]}},{...backup(), lastSubject:'unknown'}]) {
    const storage = memoryStorage();
    assert.equal(applyCampusBackupToStorage(value as ReturnType<typeof backup>,storage).ok,false);
    assert.equal(storage.data.size,0);
  }
});
test('Backup round trip retains new practice evidence', () => {
  const progress = recordPracticeAnswer(createInitialProgress(),'tablas-multiplicar',false,false).next;
  const parsed = parseCampusBackupJson(JSON.stringify(createCampusBackupPayload({matematicas:progress})));
  assert.equal(parsed.ok,true);
  if (parsed.ok) assert.deepEqual(parsed.backup.subjects.matematicas?.practiceEvidence,progress.practiceEvidence);
});

test('Two wrong responses are two attempts and no solved challenge', () => {
  let progress = createInitialProgress();
  for (const assisted of [false,true]) progress = recordPracticeAnswer(progress,'tablas-multiplicar',false,assisted).next;
  assert.equal(progress.practiceEvidence?.attempted,2);
  assert.equal(progress.totalMistakes,2);
  assert.equal(progress.totalChallengesCompleted,0);
  assert.equal(getPracticeAccuracy(progress),0);
});
test('Invalid imported practice counts cannot produce an impossible accuracy', () => {
  const progress = migrateAbacoProgress({practiceEvidence:{correct:5,attempted:1,firstTryCorrect:5,assistedResponses:0}});
  assert.equal(getPracticeAccuracy(progress),null);
});
test('Readback detects silently ignored writes and rolls back', () => {
  const storage = memoryStorage({[STORAGE_KEYS.campusLang]:'es'});
  const set = storage.setItem.bind(storage); let ignored = false;
  storage.setItem = (key,value) => { if (!ignored && key === STORAGE_KEYS.abaco) { ignored = true; return; } set(key,value); };
  assert.deepEqual(applyCampusBackupToStorage(backup(),storage), {ok:false,errorCode:'write_failed'});
  assert.equal(storage.getItem(STORAGE_KEYS.campusLang),'es');
  assert.equal(storage.getItem(STORAGE_KEYS.abaco),null);
});

test('Unavailable storage allows callers to distinguish volatile mode from pending recovery', () => {
  const storage = { getItem() { throw Error('SecurityError'); }, setItem() {}, removeItem() {} };
  assert.deepEqual(recoverPendingRestore(storage), {ok:false,errorCode:'storage_unavailable'});
});
test('A silently ignored journal write never permits subject mutation', () => {
  const storage = memoryStorage({[STORAGE_KEYS.campusLang]:'es'});
  const set = storage.setItem.bind(storage);
  storage.setItem = (key,value) => { if (key !== RESTORE_JOURNAL_KEY) set(key,value); };
  assert.equal(applyCampusBackupToStorage(backup(),storage).ok,false);
  assert.deepEqual(Object.fromEntries(storage.data), {[STORAGE_KEYS.campusLang]:'es'});
});
test('Ignored journal removal cannot report successful commit or recovery', () => {
  const storage = memoryStorage({[STORAGE_KEYS.campusLang]:'es'});
  const remove = storage.removeItem.bind(storage);
  storage.removeItem = (key) => { if (key !== RESTORE_JOURNAL_KEY) remove(key); };
  assert.deepEqual(applyCampusBackupToStorage(backup(),storage), {ok:false,errorCode:'recovery_required'});
  assert.equal(storage.getItem(STORAGE_KEYS.campusLang),'es');
  assert.ok(storage.getItem(RESTORE_JOURNAL_KEY));
});
test('Malformed nested backups are rejected without replacing the existing student', () => {
  const subjects = [
    {musica:{attempts:[null]}}, {musica:{attempts:[{gameId:'note-reading',score:'2',total:4}]}},
    {matematicas:{topics:{bad:null}}}, {euskara:{recentSessions:[null]}},
    {matematicas:{selectedTrack:'invalid'}}, {matematicas:{schemaVersion:99}},
    {musica:{xp:'oops'}}, {matematicas:{labsExplored:[{}]}},
    {musica:{savedCompositions:[{id:'bad',melodyGrid:null}]}},
  ];
  for (const data of subjects) {
    const storage = memoryStorage({[STORAGE_KEYS.campusProfile]:'original'});
    const result = applyCampusBackupToStorage({...backup(),subjects:data},storage);
    assert.equal(result.ok,false,JSON.stringify(data));
    assert.deepEqual(Object.fromEntries(storage.data), {[STORAGE_KEYS.campusProfile]:'original'});
  }
});
test('Real musical compositions and Basque sessions survive backup round trips', () => {
  const composition = {id:'c1',name:'Song',bpm:100,scale:'major',melodyGrid:[[true,false]],drumGrid:[[false,true]],updatedAt:123};
  const session = {id:'s1',dateIso:'2026-12-06',mode:'irakurmena',title:'Reading',correct:1,total:2,xpEarned:5,stars:1};
  const parsed = parseCampusBackupJson(JSON.stringify(createCampusBackupPayload({
    musica:{savedCompositions:[composition]},euskara:{recentSessions:[session]}
  })));
  assert.equal(parsed.ok,true);
  if (parsed.ok) {
    assert.deepEqual(parsed.backup.subjects.musica?.savedCompositions,[composition]);
    assert.deepEqual(parsed.backup.subjects.euskara?.recentSessions,[session]);
  }
});
test('Impossible practice targets are never marked complete', () => {
  assert.equal(isPracticeTargetMet({mastery:200,attempted:3}),false);
  assert.equal(isPracticeTargetMet({mastery:80,attempted:3.5}),false);
});

test('UTF-8 backup limit matches the file picker limit', () => {
  const oversized = JSON.stringify({...backup(), note:'界'.repeat(700_000)});
  assert.ok(oversized.length < MAX_BACKUP_CHARS);
  const result = parseCampusBackupJson(oversized);
  assert.equal(result.ok,false);
  if (result.ok === false) assert.equal(result.errorCode,'too_large');
});
test('Nested metric fields must be numeric before restoration', () => {
  for (const subjects of [{matematicas:{topics:{bad:{mastery:'80',attempted:3,solved:3}}}},
    {musica:{conceptStats:{bad:{attempts:'2',errors:0}}}},
    {euskara:{recentSessions:[{title:'Bad',correct:'x',total:3,xpEarned:5}]}}]) {
    assert.equal(parseCampusBackupJson(JSON.stringify({...backup(),subjects})).ok,false);
  }
});
