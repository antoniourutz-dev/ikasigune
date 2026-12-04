import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildDeclensionRounds,
  buildSentenceRounds,
  buildVerbRounds,
  buildVocabQuizRounds,
  createSeededRng,
  evaluateSentenceOrder,
  EUSKARA_DAILY_XP,
  generateEuskaraDailyChallenge,
  inflectBasqueNoun,
  shuffleSentenceTokens,
  WORKSHOP_NOUN_STEMS,
} from './euskaraEngine';
import {
  calculateEuskaraStars,
  computeEuskaraAchievements,
  createInitialEuskaraProgress,
  getEuskaraLevelInfo,
  markUnitCompleted,
  normalizeEuskaraProgress,
  recordGameSession,
  recordReadingComplete,
} from './progressStore';

describe('Euskara Gunea — Morphophonology & Game Engines', () => {
  it('inflects vowel stems, consonant stems, and organic-a stems accurately in Euskara Batua', () => {
    const etxe = WORKSHOP_NOUN_STEMS.find((n) => n.stem === 'etxe')!;
    const eskola = WORKSHOP_NOUN_STEMS.find((n) => n.stem === 'eskola')!;
    const tren = WORKSHOP_NOUN_STEMS.find((n) => n.stem === 'tren')!;

    // Vowel stem: etxe
    assert.equal(inflectBasqueNoun(etxe, 'nor').form, 'etxea');
    assert.equal(inflectBasqueNoun(etxe, 'nork').form, 'etxeak');
    assert.equal(inflectBasqueNoun(etxe, 'non').form, 'etxean');
    assert.equal(inflectBasqueNoun(etxe, 'nora').form, 'etxera');
    assert.equal(inflectBasqueNoun(etxe, 'nondik').form, 'etxetik');
    assert.equal(inflectBasqueNoun(etxe, 'norekin').form, 'etxearekin');

    // Organic -a stem: eskola (must not double -a)
    assert.equal(inflectBasqueNoun(eskola, 'nor').form, 'eskola');
    assert.equal(inflectBasqueNoun(eskola, 'nork').form, 'eskolak');
    assert.equal(inflectBasqueNoun(eskola, 'non').form, 'eskolan');
    assert.equal(inflectBasqueNoun(eskola, 'nora').form, 'eskolara');
    assert.equal(inflectBasqueNoun(eskola, 'norekin').form, 'eskolarekin');

    // Consonant stem: tren (requires epenthetic -e-)
    assert.equal(inflectBasqueNoun(tren, 'nor').form, 'trena');
    assert.equal(inflectBasqueNoun(tren, 'non').form, 'trenean');
    assert.equal(inflectBasqueNoun(tren, 'nora').form, 'trenera');
    assert.equal(inflectBasqueNoun(tren, 'nondik').form, 'trenetik');
  });

  it('scrambles sentence tokens away from solved order and evaluates SOV order strictly', () => {
    const tokens = ['Nik', 'sagar', 'gorri', 'bat', 'jaten', 'dut'];
    const rng = createSeededRng('sov-test');
    const scrambled = shuffleSentenceTokens(tokens, rng);

    assert.equal(scrambled.length, tokens.length);
    assert.deepEqual([...scrambled].sort(), [...tokens].sort());
    assert.equal(evaluateSentenceOrder(scrambled, tokens), false);
    assert.equal(evaluateSentenceOrder(tokens, tokens), true);
    assert.equal(evaluateSentenceOrder(['Nik', 'dut'], tokens), false);
  });

  it('builds valid 4-option vocabulary, declension, verb, and sentence rounds', () => {
    const rng = createSeededRng('rounds-seed');
    const vocabRounds = buildVocabQuizRounds({ category: 'natura', count: 5, rng });
    assert.equal(vocabRounds.length, 5);
    for (const r of vocabRounds) {
      assert.equal(r.options.length, 4);
      assert.ok(r.options.some((o) => o.id === r.entry.id));
    }

    const declensions = buildDeclensionRounds('all', 6, rng);
    assert.equal(declensions.length, 6);
    for (const d of declensions) {
      assert.equal(d.options.length, 4);
      assert.ok(d.options.includes(d.correctForm));
    }

    const verbs = buildVerbRounds('all', 6, rng);
    assert.equal(verbs.length, 6);
    for (const v of verbs) {
      assert.equal(v.options.length, 4);
      assert.ok(v.options.includes(v.correctForm));
    }

    const sentences = buildSentenceRounds('hasiberriak', 4, rng);
    assert.equal(sentences.length, 4);
  });

  it('generates a deterministic 4-step daily challenge per date key', () => {
    const dayA1 = generateEuskaraDailyChallenge('2026-05-12');
    const dayA2 = generateEuskaraDailyChallenge('2026-05-12');
    const dayB = generateEuskaraDailyChallenge('2026-05-13');

    assert.equal(dayA1.rewardXp, EUSKARA_DAILY_XP);
    assert.equal(dayA1.steps.length, 4);
    assert.deepEqual(
      dayA1.steps.map((s) => s.kind),
      ['vocab', 'declension', 'verb', 'sentence']
    );
    assert.equal(dayA1.steps[0].vocabRound?.entry.id, dayA2.steps[0].vocabRound?.entry.id);
    assert.equal(dayA1.steps[3].sentence?.id, dayA2.steps[3].sentence?.id);
    assert.notEqual(
      `${dayA1.steps[0].vocabRound?.entry.id}:${dayA1.steps[1].declension?.id}:${dayA1.steps[3].sentence?.id}`,
      `${dayB.steps[0].vocabRound?.entry.id}:${dayB.steps[1].declension?.id}:${dayB.steps[3].sentence?.id}`
    );
  });
});

describe('Euskara Gunea — Progress Store & Achievements', () => {
  it('calculates stars, levels, daily bonus XP, and prevents duplicate daily full rewards', () => {
    assert.equal(calculateEuskaraStars(6, 6), 3);
    assert.equal(calculateEuskaraStars(4, 6), 2);
    assert.equal(calculateEuskaraStars(3, 6), 1);
    assert.equal(calculateEuskaraStars(1, 6), 0);

    const init = createInitialEuskaraProgress();
    const firstDaily = recordGameSession(init, {
      mode: 'eguneko-erronka',
      title: 'Eguneko Erronka',
      correct: 4,
      total: 4,
      masteredVocabIds: ['kaixo'],
      sentencesAdded: 1,
      grammarAdded: 2,
      todayKey: '2026-05-12',
    });

    assert.equal(firstDaily.xpEarned, EUSKARA_DAILY_XP);
    assert.equal(firstDaily.alreadyCompletedDaily, false);
    assert.equal(firstDaily.next.dailyStreak, 1);
    assert.deepEqual(firstDaily.next.completedDailyDates, ['2026-05-12']);

    const repeatDaily = recordGameSession(firstDaily.next, {
      mode: 'eguneko-erronka',
      title: 'Eguneko Erronka',
      correct: 4,
      total: 4,
      todayKey: '2026-05-12',
    });
    assert.equal(repeatDaily.alreadyCompletedDaily, true);
    assert.equal(repeatDaily.xpEarned, 15);
    assert.equal(repeatDaily.next.completedDailyDates.length, 1);

    const lvl = getEuskaraLevelInfo(330);
    assert.equal(lvl.level, 3);
    assert.equal(lvl.currentLevelXp, 10);
  });

  it('tracks reading completions, curriculum units, and unlocks achievements cleanly', () => {
    let prog = createInitialEuskaraProgress();
    prog = markUnitCompleted(prog, 'e01', 'E01 · Agurrak', '2026-05-12');
    prog = markUnitCompleted(prog, 'e01', 'E01 · Agurrak', '2026-05-12'); // idempotent
    assert.equal(prog.completedUnitIds.length, 1);
    assert.equal(prog.xp, 25);

    const read1 = recordReadingComplete(prog, {
      passageId: 'r-1',
      title: 'Goiza Donostiako portuan',
      correct: 3,
      total: 3,
      todayKey: '2026-05-12',
    });
    assert.equal(read1.stars, 3);
    assert.equal(read1.xpEarned, 54); // 30 first time + 3*8
    assert.equal(read1.next.completedReadingIds.length, 1);

    const badges = computeEuskaraAchievements(read1.next);
    assert.equal(badges.length, 8);
    assert.equal(badges.find((b) => b.id === 'lehen-hitza')?.unlocked, true);
    assert.equal(badges.find((b) => b.id === 'irakurle-fina')?.unlocked, false);

    // Defensive normalization of malformed storage
    const normalized = normalizeEuskaraProgress({ xp: -50, selectedLevel: 'invalid' });
    assert.equal(normalized.xp, 0);
    assert.equal(normalized.selectedLevel, 'hasiberriak');
  });
});
