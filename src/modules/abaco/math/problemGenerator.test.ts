import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateAnswer,
  formatFraction,
  generateArcadeProblem,
  generateMentalMathStrategyProblem,
  generateProblem,
  generateTablesArcadeProblem,
  lcm,
  parseNumericOrFraction,
  primeFactors,
  simplifyFraction,
} from './problemGenerator';
import { AGE_TRACKS, Difficulty, LABS, TOPICS, getTopicsForTrack } from './curriculum';
import { getStoryGuide } from './storyGuides';

function createSeededRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

test('curriculum covers 63 complete topics (25 Exploradores, 22 Constructores, 16 Estrategas), 16 labs with guided inquiry, and story guides', () => {
  assert.equal(TOPICS.length, 63);
  assert.equal(LABS.length, 16);
  assert.equal(getTopicsForTrack('exploradores').length, 25);
  assert.equal(getTopicsForTrack('constructores').length, 22);
  assert.equal(getTopicsForTrack('estrategas').length, 16);
  for (const lab of LABS) {
    assert.ok(lab.recommendedTracks.length >= 1, `recommendedTracks for ${lab.id}`);
    assert.ok(lab.coveredTools.length >= 2, `coveredTools for ${lab.id}`);
    assert.ok(lab.guidedInquiry.hypothesisQuestion.length > 10, `guidedInquiry for ${lab.id}`);
    assert.ok(lab.guidedInquiry.hypothesisOptions.length >= 2, `hypothesisOptions for ${lab.id}`);
    assert.ok(
      lab.guidedInquiry.correctHypothesisIndex >= 0 &&
        lab.guidedInquiry.correctHypothesisIndex < lab.guidedInquiry.hypothesisOptions.length
    );
  }
  for (const topic of TOPICS) {
    const guide = getStoryGuide(topic.id);
    assert.ok(guide.metaphorTitle.length > 4, `metaphorTitle for ${topic.id}`);
    assert.ok(guide.metaphorStory.length > 20, `metaphorStory for ${topic.id}`);
    assert.equal(guide.microChallenge.options.length, 2);
  }
});

test('tables arcade and M03 mental math generators produce valid problems across rounds', () => {
  const rng = createSeededRng(12345);
  for (let round = 0; round < 12; round++) {
    const p = generateTablesArcadeProblem(round, rng);
    assert.equal(p.topicId, 'tablas-multiplicar');
    assert.equal(p.choices.length, 4);
    assert.ok(p.choices.includes(p.expectedDisplay));
    assert.equal(evaluateAnswer(p, p.expectedDisplay), true);
  }
  const seenMentalTopics = new Set<string>();
  for (let round = 0; round < 9; round++) {
    const m = generateMentalMathStrategyProblem(round, rng);
    seenMentalTopics.add(m.topicId);
    assert.equal(m.choices.length, 4);
    assert.ok(m.choices.includes(m.expectedDisplay));
    assert.equal(evaluateAnswer(m, m.expectedDisplay), true);
    assert.ok(m.hints[0].length > 8);
  }
  assert.equal(seenMentalTopics.size, 3, 'M03 mental math arcade cycles through all 3 M03 topics');
});

test('lcm, primeFactors, simplifyFraction and formatFraction behave accurately', () => {
  assert.equal(lcm(12, 18), 36);
  assert.equal(lcm(8, 12), 24);
  assert.deepEqual(primeFactors(72), [2, 2, 2, 3, 3]);
  assert.deepEqual(primeFactors(60), [2, 2, 3, 5]);
  assert.deepEqual(simplifyFraction(6, 8), [3, 4]);
  assert.deepEqual(simplifyFraction(4, 2), [2, 1]);
  assert.equal(formatFraction(6, 8), '3/4');
  assert.equal(formatFraction(8, 4), '2');
});

test('parseNumericOrFraction parses integers, decimals, commas, negatives, and fractions', () => {
  assert.equal(parseNumericOrFraction('42'), 42);
  assert.equal(parseNumericOrFraction('-7'), -7);
  assert.equal(parseNumericOrFraction('−5'), -5);
  assert.equal(parseNumericOrFraction('3/4'), 0.75);
  assert.equal(parseNumericOrFraction('1,5'), 1.5);
  assert.equal(parseNumericOrFraction('5/0'), null);
  assert.equal(parseNumericOrFraction('abc'), null);
});

test('every topic and difficulty generates valid problems with exact matching choice and hints', () => {
  const difficulties: Difficulty[] = ['inicial', 'intermedio', 'desafio'];
  const rng = createSeededRng(20261201);

  for (const topic of TOPICS) {
    for (const diff of difficulties) {
      for (let i = 0; i < 6; i++) {
        const problem = generateProblem(topic.id, diff, rng);
        assert.equal(problem.topicId, topic.id);
        assert.equal(problem.difficulty, diff);
        assert.equal(problem.choices.length, 4, `4 choices for ${topic.id}/${diff}`);
        assert.equal(
          new Set(problem.choices).size,
          4,
          `unique choices for ${topic.id}/${diff}: ${problem.choices.join(', ')}`
        );
        assert.ok(
          problem.choices.includes(problem.expectedDisplay),
          `expectedDisplay ${problem.expectedDisplay} must be in choices ${problem.choices.join(', ')}`
        );
        assert.equal(
          evaluateAnswer(problem, problem.expectedDisplay),
          true,
          `expectedDisplay must evaluate true for ${topic.id}/${diff}`
        );
        assert.equal(problem.hints.length, 2);
        assert.ok(problem.hints[0].length > 10);
        assert.ok(problem.hints[1].length > 10);
        assert.ok(problem.explanation.length > 10);
      }
    }
  }
});

test('equivalent unsimplified fractions are accepted by evaluateAnswer', () => {
  const rng = createSeededRng(99);
  const prob = generateProblem('fracciones-porciones', 'desafio', rng);
  const [n, d] = prob.expectedDisplay.includes('/')
    ? prob.expectedDisplay.split('/').map(Number)
    : [Number(prob.expectedDisplay), 1];
  assert.equal(evaluateAnswer(prob, `${n * 2}/${d * 2}`), true);
  assert.equal(evaluateAnswer(prob, `${n * 3}/${d * 3}`), true);
  assert.equal(evaluateAnswer(prob, '999/1'), false);
});

test('arcade generator escalates difficulty and stays within the selected age track', () => {
  const rng = createSeededRng(777);
  for (const track of AGE_TRACKS) {
    const pEasy = generateArcadeProblem(track.id, 1, rng);
    const pMid = generateArcadeProblem(track.id, 4, rng);
    const pHard = generateArcadeProblem(track.id, 8, rng);
    assert.ok(track.topicIds.includes(pEasy.topicId));
    assert.ok(track.topicIds.includes(pMid.topicId));
    assert.ok(track.topicIds.includes(pHard.topicId));
    assert.equal(pEasy.difficulty, 'inicial');
    assert.equal(pMid.difficulty, 'intermedio');
    assert.equal(pHard.difficulty, 'desafio');
  }
});

test('explicit simplified fractions require the requested representation, including integer results',()=>{
 const rng=createSeededRng(418);
 for(const [id,difficulty] of [['fracciones-porciones','inicial'],['fracciones-operaciones','intermedio'],['fracciones-operaciones','desafio'],['azar-combinatoria-constructores','desafio']] as const){
  for(let i=0;i<32;i++){
   const p=generateProblem(id,difficulty,rng);
   const [n,d]=p.expectedDisplay.includes('/')?p.expectedDisplay.split('/').map(Number):[Number(p.expectedDisplay),1];
   assert.ok(evaluateAnswer(p,p.expectedDisplay),p.prompt);
   assert.equal(evaluateAnswer(p,`${n*2}/${d*2}`),false,p.prompt);
   if(d!==1)assert.equal(evaluateAnswer(p,String(n/d)),false,p.prompt);
  }
 }
 assert.deepEqual(primeFactors(1),[]);assert.deepEqual(primeFactors(0),[]);assert.deepEqual(primeFactors(-12),[2,2,3]);
});
