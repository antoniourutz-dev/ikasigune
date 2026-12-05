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
  getTotalEuskaraChapterStars,
  markUnitCompleted,
  normalizeEuskaraProgress,
  recordCompanionInteraction,
  recordGameSession,
  recordReadingComplete,
  TOTAL_EUSKARA_CHAPTER_STARS,
} from './progressStore';
import {
  EUSKARA_WORLDS,
  WORD_SEARCH_THEMES,
} from '../data/c1AndWorldsContent';
import {
  EUSKARA_ACCESSORIES,
  EUSKARA_COMPANIONS,
  getCompanionWorldGreeting,
  getEuskaraCompanionById,
  getExpressMicroChallenge,
  getNextEuskaraAccessoryMilestone,
  getUnlockedEuskaraAccessories,
} from '../data/companions';
import {
  CURRICULUM_UNITS,
  VOCABULARY_BANK,
} from '../data/vocabulary';
import { READING_PASSAGES } from '../data/grammarAndReadings';
import {
  findMatchingPlacement,
  generateWordSearchGrid,
  getStraightLineCells,
} from './wordSearchEngine';
import {
  buildBerridazketaRounds,
  buildBertsoRounds,
  buildC1VerbRounds,
  buildConnectorRounds,
  buildIdiomTowerRounds,
  buildMemoryDeck,
  buildTximistaPrompt,
  computeComboMultiplier,
} from './memoryAndArcadeEngine';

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
    assert.equal(badges.length, 12);
    assert.equal(badges.find((b) => b.id === 'lehen-hitza')?.unlocked, true);
    assert.equal(badges.find((b) => b.id === 'irakurle-fina')?.unlocked, false);

    // Defensive normalization of malformed storage
    const normalized = normalizeEuskaraProgress({ xp: -50, selectedLevel: 'invalid' });
    assert.equal(normalized.xp, 0);
    assert.equal(normalized.selectedLevel, 'hasiberriak');
  });

  it('persists chapter stars (max 3 per chapter), Tximista best score, and C1 mastery metrics', () => {
    let prog = createInitialEuskaraProgress();
    const res1 = recordGameSession(prog, {
      mode: 'ega-berridazketa',
      chapterId: 'ega-berridazketa',
      title: 'EGA Berridazketa Forja',
      correct: 5,
      total: 6,
      c1SolvedAdded: 5,
      todayKey: '2026-05-12',
    });
    prog = res1.next;
    assert.equal(prog.chapterStars['ega-berridazketa'], 2);
    assert.equal(prog.c1ChallengesSolved, 5);
    assert.equal(getTotalEuskaraChapterStars(prog), 2);
    assert.equal(TOTAL_EUSKARA_CHAPTER_STARS, 36);

    // Never downgrades chapter stars on a lower replay, only upgrades
    const res2 = recordGameSession(prog, {
      mode: 'ega-berridazketa',
      chapterId: 'ega-berridazketa',
      title: 'EGA Berridazketa Forja',
      correct: 3,
      total: 6,
      todayKey: '2026-05-12',
    });
    assert.equal(res2.next.chapterStars['ega-berridazketa'], 2);

    const res3 = recordGameSession(res2.next, {
      mode: 'tximista-arcade',
      chapterId: 'erloju-tximista',
      title: 'Tximista 60s',
      correct: 14,
      total: 15,
      tximistaScore: 260,
      todayKey: '2026-05-12',
    });
    assert.equal(res3.next.tximistaBestScore, 260);
    assert.equal(res3.next.chapterStars['erloju-tximista'], 3);
    assert.equal(
      computeEuskaraAchievements(res3.next).find((a) => a.id === 'tximista-abiadura')?.unlocked,
      true
    );
  });
});

describe('Euskara Gunea — 4 Worlds, Word Search, Memory, Tximista & C1/EGA Engines', () => {
  it('provides 100 vocabulary words, 15 curriculum units (A1–C1), 7 readings, and 4 worlds × 3 chapters', () => {
    assert.equal(VOCABULARY_BANK.length, 100);
    assert.equal(CURRICULUM_UNITS.length, 15);
    assert.equal(CURRICULUM_UNITS[0].code, 'E01');
    assert.equal(CURRICULUM_UNITS[14].code, 'E15');
    assert.equal(READING_PASSAGES.length, 7);
    assert.equal(EUSKARA_WORLDS.length, 4);
    const totalChapters = EUSKARA_WORLDS.reduce((acc, w) => acc + w.chapters.length, 0);
    assert.equal(totalChapters, 12);
    assert.ok(VOCABULARY_BANK.some((v) => v.level === 'maisuak'));
    assert.ok(READING_PASSAGES.some((r) => r.level === 'maisuak'));
  });

  it('generates a valid 9x9 Word Search grid where all 6 words are placed and matchable forward & reverse', () => {
    for (const theme of WORD_SEARCH_THEMES) {
      const puzzle = generateWordSearchGrid(theme, 9, createSeededRng(`ws-${theme.id}`));
      assert.equal(puzzle.size, 9);
      assert.equal(puzzle.grid.length, 9);
      assert.equal(puzzle.placements.length, theme.words.length);

      for (const p of puzzle.placements) {
        const start = p.cells[0];
        const end = p.cells[p.cells.length - 1];
        const forward = getStraightLineCells(start, end);
        const reverse = getStraightLineCells(end, start);
        assert.ok(forward && forward.length === p.word.length);
        assert.equal(
          findMatchingPlacement(forward, puzzle.placements, new Set())?.word,
          p.word
        );
        assert.equal(
          findMatchingPlacement(reverse ?? [], puzzle.placements, new Set())?.word,
          p.word
        );

        const spelled = p.cells.map((cell) => puzzle.grid[cell.r][cell.c]).join('');
        assert.equal(spelled, p.word);
      }
    }
  });

  it('builds balanced Memory decks, Tximista prompts with combo multipliers, and all B2–C1 challenge rounds', () => {
    const rng = createSeededRng('c1-arcade-seed');

    const deck = buildMemoryDeck('maisuak', 'es', 6, rng);
    assert.equal(deck.length, 12);
    const euCards = deck.filter((c) => c.side === 'eu');
    const trCards = deck.filter((c) => c.side === 'target');
    assert.equal(euCards.length, 6);
    assert.equal(trCards.length, 6);

    assert.equal(computeComboMultiplier(0), 1);
    assert.equal(computeComboMultiplier(3), 2);
    assert.equal(computeComboMultiplier(6), 3);
    assert.equal(computeComboMultiplier(10), 4);

    const prompt = buildTximistaPrompt('es', rng);
    assert.equal(prompt.options.length, 4);
    assert.ok(prompt.options.includes(prompt.correctOption));

    const bertsos = buildBertsoRounds(5, rng);
    assert.equal(bertsos.length, 5);
    assert.ok(bertsos.every((b) => b.options.includes(b.correctWord)));

    const connectors = buildConnectorRounds(6, rng);
    assert.equal(connectors.length, 6);
    assert.ok(connectors.every((c) => c.options.includes(c.correctConnector)));

    const rewrites = buildBerridazketaRounds(6, rng);
    assert.equal(rewrites.length, 6);
    assert.ok(rewrites.every((r) => r.options.includes(r.correctRewrite)));

    const idioms = buildIdiomTowerRounds(8, rng);
    assert.equal(idioms.length, 8);
    assert.ok(idioms.every((i) => i.optionsEu.includes(i.correctMeaningEu)));

    const c1Verbs = buildC1VerbRounds(6, rng);
    assert.equal(c1Verbs.length, 6);
    assert.ok(c1Verbs.every((v) => v.options.includes(v.correctForm)));
  });

  it('supports Bira with 3 saved coaching profiles, 6 unlockable accessories, adaptive Express drills, and legacy normalization', () => {
    assert.equal(EUSKARA_COMPANIONS.length, 3);
    assert.deepEqual(
      EUSKARA_COMPANIONS.map((c) => c.id),
      ['lur', 'axeri', 'mendi']
    );
    assert.equal(EUSKARA_ACCESSORIES.length, 6);
    assert.equal(new Set(EUSKARA_COMPANIONS.map((c) => c.styleEu)).size, 3);

    for (const comp of EUSKARA_COMPANIONS) {
      assert.equal(getEuskaraCompanionById(comp.id).name, 'Bira');
      assert.ok(comp.happyImg.endsWith('/guardians/bira.webp'));
      assert.equal(comp.celebrateImg, comp.happyImg);
      for (const world of EUSKARA_WORLDS) {
        const greeting = getCompanionWorldGreeting(comp.id, world, 'es');
        assert.ok(greeting.length > 12);
      }
    }

    // Initial learner starts with only 'ninguno' unlocked; high-five unlocks 'txapela-gorria'
    const fresh = createInitialEuskaraProgress();
    assert.deepEqual(getUnlockedEuskaraAccessories(fresh), ['ninguno']);
    assert.equal(getNextEuskaraAccessoryMilestone(fresh)?.id, 'txapela-gorria');

    const { next: afterHiFive, xpEarned } = recordCompanionInteraction(fresh, {
      bonusXp: 10,
      todayKey: '2026-05-12',
    });
    assert.equal(xpEarned, 10);
    assert.equal(afterHiFive.companionInteractions, 1);
    assert.equal(afterHiFive.dailyStreak, 1);
    assert.ok(getUnlockedEuskaraAccessories(afterHiFive).includes('txapela-gorria'));

    // C1 solver unlocks the golden C1 laurel crown
    const c1Master = normalizeEuskaraProgress({
      xp: 400,
      c1ChallengesSolved: 6,
      masteredVocabIds: ['kaixo', 'agur', 'etxea', 'ura', 'mendia', 'basoa'],
      completedUnitIds: ['e01', 'e02'],
    });
    const unlockedC1 = getUnlockedEuskaraAccessories(c1Master);
    assert.equal(unlockedC1.length, 6);
    assert.equal(getNextEuskaraAccessoryMilestone(c1Master), null);
    assert.equal(c1Master.onboardingCompleted, true);

    // Invalid companion/accessory gracefully fallback
    const sanitized = normalizeEuskaraProgress({
      selectedCompanion: 'robot' as never,
      equippedAccessory: 'fake' as never,
    });
    assert.equal(sanitized.selectedCompanion, 'lur');
    assert.equal(sanitized.equippedAccessory, 'ninguno');
    assert.equal(sanitized.onboardingCompleted, false);

    // Express micro-challenges adapt from A1 through C1
    for (const lvl of ['hasiberriak', 'bidelariak', 'maisuak'] as const) {
      const challenge = getExpressMicroChallenge(1, lvl);
      assert.equal(challenge.options.length, 4);
      assert.ok(challenge.options.includes(challenge.correct));
    }
  });
});
