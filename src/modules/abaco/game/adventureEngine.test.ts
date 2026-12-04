import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADVENTURE_ASSETS,
  ADVENTURE_CHAPTERS,
  MAZE_GRID_SIZE,
  POTION_ORDERS,
  calculateAdventureStars,
  checkPotionMatch,
  formatBeakerLevel,
  generateBridgeStep,
  generateLighthouseWave,
  generateMazeQuest,
  getAdventureChaptersByWorld,
  getMazeManhattanDistance,
  getMazeRadarStatus,
} from './adventureEngine';
import {
  ELEVATOR_MAX_FLOOR,
  ELEVATOR_MIN_FLOOR,
  applyBalanceOp,
  formatBalanceEquation,
  generateBalanceEquation,
  generateElevatorMission,
  generateObservatoryMission,
  generatePemdasNode,
  isBalanceSolved,
} from './constructorAdventureEngine';

import {
  MARKET_ORDERS,
  PRIME_LEVERS,
  RADAR_MISSIONS,
  SYMMETRY_PUZZLES,
  VAULT_LOCKS,
  applyPrimeFactor,
  checkMarketChange,
  checkRadarPing,
  evaluateSymmetryBoard,
  formatCanonicalFactorization,
  formatEuros,
  getTargetMirrorKeys,
} from './expandedAdventureEngine';
import {
  BOOLEAN_AIRLOCK_MISSIONS,
  PARABOLIC_MISSIONS,
  POLYNOMIAL_FORGE_MISSIONS,
  PROBABILITY_MISSIONS,
  PYTHAGORAS_MISSIONS,
  SYSTEM_REACTOR_MISSIONS,
  checkReactorLock,
  evaluateBooleanCircuit,
  evaluateParabolaShot,
  evaluatePolynomialForge,
  formatExpandedQuadratic,
  formatFactoredProduct,
  formatLinearEquation,
  formatParabolaFormula,
  fractionsEqual,
} from './strategistAdventureEngine';

test('adventure worlds define 18 total games (6 Exploradores + 6 Constructores + 6 Estrategas) with valid map coordinates', () => {
  assert.equal(ADVENTURE_CHAPTERS.length, 18);
  assert.equal(getAdventureChaptersByWorld('exploradores').length, 6);
  assert.equal(getAdventureChaptersByWorld('constructores').length, 6);
  assert.equal(getAdventureChaptersByWorld('estrategas').length, 6);

  for (const ch of ADVENTURE_CHAPTERS) {
    assert.ok(ch.pinX >= 10 && ch.pinX <= 90);
    assert.ok(ch.pinY >= 10 && ch.pinY <= 90);
    assert.ok(ch.xpReward >= 70);
  }
  assert.ok(ADVENTURE_ASSETS.islandMap.startsWith('/src/assets/images/'));
  assert.ok(ADVENTURE_ASSETS.citadelMap.startsWith('/src/assets/images/'));
  assert.ok(ADVENTURE_ASSETS.orbitalMap.startsWith('/src/assets/images/'));
  assert.ok(ADVENTURE_ASSETS.orbitalCannonScene.startsWith('/src/assets/images/'));
  assert.ok(ADVENTURE_ASSETS.orbitalLaserScene.startsWith('/src/assets/images/'));
  assert.ok(ADVENTURE_ASSETS.orbitalLogicScene.startsWith('/src/assets/images/'));
  assert.ok(ADVENTURE_ASSETS.orbitalForgeScene.startsWith('/src/assets/images/'));
  assert.ok(ADVENTURE_ASSETS.elevatorScene.startsWith('/src/assets/images/'));
  assert.ok(ADVENTURE_ASSETS.circuitScene.startsWith('/src/assets/images/'));
  assert.ok(ADVENTURE_ASSETS.marketScene.startsWith('/src/assets/images/'));
  assert.ok(ADVENTURE_ASSETS.vaultScene.startsWith('/src/assets/images/'));
});

test('calculateAdventureStars rewards 3 stars for flawless runs and always >= 1 star on completion', () => {
  assert.equal(calculateAdventureStars(0), 3);
  assert.equal(calculateAdventureStars(1), 2);
  assert.equal(calculateAdventureStars(2), 2);
  assert.equal(calculateAdventureStars(5), 1);
});

test('generateBridgeStep yields 3 unique positive choices containing exact answer in both aventura and desafio modes', () => {
  for (const mode of ['aventura', 'desafio'] as const) {
    for (let step = 0; step < 6; step++) {
      const ch = generateBridgeStep(step, mode);
      assert.equal(ch.choices.length, 3);
      assert.equal(new Set(ch.choices).size, 3);
      assert.ok(ch.choices.includes(ch.answer));
      assert.ok(ch.trick.length > 10);
    }
  }
});

test('generateMazeQuest produces in-bounds targets and accurate radar hints', () => {
  const start = { x: 2, y: 2 };
  for (let i = 0; i < 5; i++) {
    const q = generateMazeQuest(i, start);
    assert.ok(q.target.x >= 0 && q.target.x < MAZE_GRID_SIZE);
    assert.ok(q.target.y >= 0 && q.target.y < MAZE_GRID_SIZE);
    assert.ok(getMazeManhattanDistance(start, q.target) > 0);
    const radar = getMazeRadarStatus(start, q.target);
    assert.equal(radar.distance, getMazeManhattanDistance(start, q.target));
  }
});

test('POTION_ORDERS targets are exact, formattable, and matchable via valves', () => {
  assert.equal(POTION_ORDERS.length, 5);
  for (const order of POTION_ORDERS) {
    assert.equal(checkPotionMatch(order, order.targetUnits), 'exact');
    assert.equal(checkPotionMatch(order, order.targetUnits - 1), 'under');
    assert.equal(checkPotionMatch(order, order.targetUnits + 1), 'over');
    assert.ok(formatBeakerLevel(order, order.targetUnits).length > 0);
  }
});

test('generateLighthouseWave produces 4 unique choices with exact answer across all 6 waves', () => {
  for (let w = 0; w < 6; w++) {
    const wave = generateLighthouseWave(w);
    assert.equal(wave.choices.length, 4);
    assert.equal(new Set(wave.choices).size, 4);
    assert.ok(wave.choices.includes(wave.answer));
  }
});

test('Constructores Ch1: generateElevatorMission always produces in-bounds signed floors from -8 to +8', () => {
  let current = 2;
  for (let i = 0; i < 6; i++) {
    const m = generateElevatorMission(i, current);
    assert.ok(m.targetFloor >= ELEVATOR_MIN_FLOOR && m.targetFloor <= ELEVATOR_MAX_FLOOR);
    assert.ok(m.operationLabel.includes('= ?'));
    assert.ok(m.hint.length > 12);
    current = m.targetFloor;
  }
});

test('Constructores Ch2: Algebra balance equations solve cleanly to x = solutionX via equivalent operations', () => {
  const eq = generateBalanceEquation(3); // 2x + 4 = 14
  assert.equal(formatBalanceEquation(eq.initial), '2x + 4 = 14');
  assert.equal(isBalanceSolved(eq.initial), false);

  // Dividing before subtracting constant should be gently blocked
  const earlyDiv = applyBalanceOp(eq.initial, { id: 'd2', label: 'Dividir 2', kind: 'div', value: 2 });
  assert.equal(earlyDiv.ok, false);

  // Step 1: subtract 4
  const step1 = applyBalanceOp(eq.initial, { id: 's4', label: 'Restar 4', kind: 'sub', value: 4 });
  assert.equal(step1.ok, true);
  assert.equal(formatBalanceEquation(step1.next), '2x = 10');

  // Step 2: divide by 2
  const step2 = applyBalanceOp(step1.next, { id: 'd2', label: 'Dividir 2', kind: 'div', value: 2 });
  assert.equal(step2.ok, true);
  assert.equal(isBalanceSolved(step2.next), true);
  assert.equal(step2.next.rightConst, eq.solutionX);
});

test('Constructores Ch3 & Ch4: PEMDAS circuit nodes and Observatory proportion missions yield 4 unique choices with exact answer', () => {
  for (let i = 0; i < 6; i++) {
    const node = generatePemdasNode(i);
    assert.equal(node.choices.length, 4);
    assert.equal(new Set(node.choices).size, 4);
    assert.ok(node.choices.includes(node.answer));

    const obs = generateObservatoryMission(i);
    assert.equal(obs.choices.length, 4);
    assert.equal(new Set(obs.choices).size, 4);
    assert.ok(obs.choices.includes(obs.answer));
    assert.ok(obs.barPercent > 0 && obs.barPercent <= 100);
  }
});

test('Exploradores Ch5 & Ch6: Market change orders and Symmetry mosaic mirror puzzles validate accurately', () => {
  assert.equal(MARKET_ORDERS.length, 5);
  for (const order of MARKET_ORDERS) {
    const change = order.paidCents - order.priceCents;
    assert.equal(change, order.changeCents);
    assert.equal(checkMarketChange(order, change), 'exact');
    assert.equal(checkMarketChange(order, change - 10), 'under');
    assert.equal(checkMarketChange(order, change + 10), 'over');
    assert.ok(formatEuros(change).endsWith('€'));
  }

  assert.equal(SYMMETRY_PUZZLES.length, 5);
  for (const puzzle of SYMMETRY_PUZZLES) {
    const targetKeys = getTargetMirrorKeys(puzzle);
    const check = evaluateSymmetryBoard(puzzle, targetKeys);
    assert.equal(check.isComplete, true);
    assert.equal(check.missing, 0);
    assert.equal(check.extra, 0);
  }
});

test('Constructores Ch5 & Ch6: Prime vault factorization and Cartesian radar missions resolve cleanly', () => {
  assert.equal(VAULT_LOCKS.length, 6);
  for (const lock of VAULT_LOCKS) {
    let rem = lock.startValue;
    const factors: number[] = [];
    for (const p of PRIME_LEVERS) {
      while (rem % p === 0) {
        const res = applyPrimeFactor(rem, p);
        assert.equal(res.ok, true);
        rem = res.next;
        factors.push(p);
      }
    }
    assert.equal(rem, 1);
    assert.equal(formatCanonicalFactorization(factors), lock.canonicalDisplay);
  }

  assert.equal(RADAR_MISSIONS.length, 6);
  for (const mission of RADAR_MISSIONS) {
    const exact = checkRadarPing(mission, mission.targetX, mission.targetY);
    assert.equal(exact.hit, true);
    assert.equal(exact.dx, 0);
    assert.equal(exact.dy, 0);
    const miss = checkRadarPing(
      mission,
      mission.targetX === 0 ? 1 : 0,
      mission.targetY
    );
    assert.equal(miss.hit, false);
    assert.notEqual(miss.dx, 0);
  }
});

test('Estrategas World 3: Parabolic Cannon, Pythagoras Laser, Systems Reactor, and Probability Orbit engines validate accurately', () => {
  assert.equal(PARABOLIC_MISSIONS.length, 6);
  for (const m of PARABOLIC_MISSIONS) {
    const exact = evaluateParabolaShot(m, m.solutionA, m.solutionH, m.solutionK);
    assert.equal(exact.hitTarget, true, `Parabolic mission ${m.id} solution must hit target`);
    assert.equal(exact.hitObstacle, false, `Parabolic mission ${m.id} solution must clear obstacle`);
    assert.equal(exact.ringsCollected, m.rings.length);
    assert.ok(formatParabolaFormula(m.solutionA, m.solutionH, m.solutionK).startsWith('y = '));
  }

  assert.equal(PYTHAGORAS_MISSIONS.length, 6);
  for (const m of PYTHAGORAS_MISSIONS) {
    assert.equal(m.choices.length, 4);
    assert.equal(new Set(m.choices).size, 4);
    assert.ok(m.choices.includes(m.answer));
  }

  assert.equal(SYSTEM_REACTOR_MISSIONS.length, 6);
  for (const m of SYSTEM_REACTOR_MISSIONS) {
    assert.equal(m.m1 * m.solutionX + m.b1, m.solutionY);
    assert.equal(m.m2 * m.solutionX + m.b2, m.solutionY);
    assert.equal(formatLinearEquation(m.m1, m.b1), m.eq1Label);
    assert.equal(formatLinearEquation(m.m2, m.b2), m.eq2Label);
    const lock = checkReactorLock(m, m.m2, m.b2, m.solutionX, m.solutionY);
    assert.equal(lock.aligned, true);
    assert.equal(lock.hit, true);
    if (m.mode === 'align-and-locate') {
      const unaligned = checkReactorLock(m, m.initialM2, m.initialB2, m.solutionX, m.solutionY);
      assert.equal(unaligned.aligned, false);
      assert.equal(unaligned.hit, false);
    }
  }

  assert.equal(PROBABILITY_MISSIONS.length, 6);
  for (const m of PROBABILITY_MISSIONS) {
    assert.equal(m.choiceLabels.length, 4);
    assert.equal(new Set(m.choiceLabels).size, 4);
    assert.ok(m.choiceLabels.includes(m.correctLabel));
    const [numStr, denStr] = m.correctLabel.split('/');
    assert.equal(fractionsEqual(Number(numStr), Number(denStr), m.targetNum, m.targetDen), true);
  }
});

test('Estrategas Ch5 & Ch6: Boolean Airlock logic circuits and Polynomial Forge area-model identities validate accurately', () => {
  assert.equal(BOOLEAN_AIRLOCK_MISSIONS.length, 6);
  const solutions: (0 | 1)[][] = [
    [1, 1],
    [1, 0],
    [1, 0],
    [1, 0, 0],
    [1, 1, 1],
    [1, 0, 0],
  ];
  BOOLEAN_AIRLOCK_MISSIONS.forEach((m, idx) => {
    // Initial configuration starts locked
    assert.equal(evaluateBooleanCircuit(m, m.initialInputs).unlocked, false);
    // Exact solution unlocks airlock
    const solved = evaluateBooleanCircuit(m, solutions[idx]);
    assert.equal(solved.unlocked, true, `Boolean mission ${m.id} should unlock with valid inputs`);
  });

  // Energy constraint check on mission 4: [1, 1, 0] outputs 1 but violates maxOnes = 1
  const energyBreach = evaluateBooleanCircuit(BOOLEAN_AIRLOCK_MISSIONS[3], [1, 1, 0]);
  assert.equal(energyBreach.finalOutput, 1);
  assert.equal(energyBreach.constraintOk, false);
  assert.equal(energyBreach.unlocked, false);

  assert.equal(POLYNOMIAL_FORGE_MISSIONS.length, 6);
  for (const m of POLYNOMIAL_FORGE_MISSIONS) {
    const trueB = m.p + m.q;
    const trueC = m.p * m.q;
    assert.ok(formatFactoredProduct(m.p, m.q).includes('x'));
    assert.ok(formatExpandedQuadratic(trueB, trueC).startsWith('x²'));
    if (m.mode === 'expand') {
      assert.equal(evaluatePolynomialForge(m, trueB, trueC).hit, true);
      assert.equal(evaluatePolynomialForge(m, trueB + 1, trueC).hit, false);
    } else {
      assert.equal(evaluatePolynomialForge(m, m.p, m.q).hit, true);
      // Factoring order (q, p) is equally valid!
      assert.equal(evaluatePolynomialForge(m, m.q, m.p).hit, true);
      assert.equal(evaluatePolynomialForge(m, m.p + 1, m.q).hit, false);
    }
  }
});


