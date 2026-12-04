import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CANONICAL_PATHS,
  COMPETENCY_NODES,
  KNOWLEDGE_AREAS,
  getAreaMasterySummary,
  getCompetenciesByArea,
  getCompetencyById,
  getDependencyNeighborhood,
  getRecommendedNextNodes,
  getUnmappedTopics,
} from './competencyMap';
import { INTEREST_THEMES, contextualizeProblem, getInterestById } from './interests';
import {
  ACTIVITY_FORMATS,
  INTERACTIVE_ACTIVITY_BANK,
  evaluateInteractiveActivity,
  getActivityOriginalInsight,
} from './activityCatalog';
import { evaluateAnswer, generateProblem } from './problemGenerator';
import { createInitialProgress, markLabInquiryCompleted } from './progressStore';

test('competencyMap covers all 18 M01-M18 knowledge areas (>= 3 topics each) and maps all 63 topics with 22 metadata fields', () => {
  assert.equal(KNOWLEDGE_AREAS.length, 18);
  assert.equal(COMPETENCY_NODES.length, 63);
  assert.deepEqual(getUnmappedTopics(), []);

  for (const area of KNOWLEDGE_AREAS) {
    const nodes = getCompetenciesByArea(area.id);
    assert.ok(
      nodes.length >= 3,
      `Area ${area.id} (${area.shortName}) must have at least 3 competency nodes, got ${nodes.length}`
    );
  }

  for (const node of COMPETENCY_NODES) {
    assert.ok(node.id.startsWith('COMP-'), `id format for ${node.id}`);
    assert.ok(node.name.length > 3);
    assert.ok(node.description.length > 10);
    assert.ok(node.pedagogicalGoal.length > 10);
    assert.ok(node.explanation.length > 15);
    assert.ok(node.visualRepresentations.length >= 1);
    assert.ok(node.workedExample.steps.length >= 2);
    assert.ok(node.workedExample.answer.length >= 1);
    assert.ok(node.guidedExercisePrompt.length > 10);
    assert.ok(node.autonomousExercisePrompt.length > 10);
    assert.ok(node.applicationProblem.length > 10);
    assert.ok(node.commonErrors.length >= 1);
    assert.ok(node.misconceptions.length >= 1);
    assert.equal(node.progressiveHints.length, 3);
    assert.ok(node.evaluationCriteria.length >= 1);
    assert.ok(node.masteryCriteria.length > 5);
    assert.ok(node.recoveryActivities.length >= 1);
    assert.ok(node.extensionActivities.length >= 1);
    assert.ok(node.curriculumReferences.length >= 1);

    // All prerequisite IDs must resolve to valid nodes
    for (const preId of node.prerequisites) {
      assert.ok(getCompetencyById(preId), `Prerequisite ${preId} of ${node.id} must exist`);
    }
  }
});

test('canonical dependency chains resolve cleanly and multiplicative chain is wired', () => {
  assert.ok(CANONICAL_PATHS.length >= 4);
  for (const path of CANONICAL_PATHS) {
    assert.ok(path.nodeIds.length >= 5);
    for (const nodeId of path.nodeIds) {
      assert.ok(getCompetencyById(nodeId), `Path ${path.id} node ${nodeId} must exist`);
    }
  }
  const multNeighborhood = getDependencyNeighborhood('COMP-M02-01');
  assert.ok(multNeighborhood.next.length >= 1, 'Multiplicative sense unlocks next competencies');

  const progress = createInitialProgress();
  const summary = getAreaMasterySummary(progress, 'M01');
  assert.equal(summary.averageMastery, 0);
  assert.ok(summary.count >= 1);
  assert.ok(getRecommendedNextNodes(progress, 3).length >= 1);
});

test('interests module provides 15 real-world themes plus variado and contextualizeProblem preserves math', () => {
  assert.equal(INTEREST_THEMES.length, 16); // variado + 15 concrete interests
  const problem = generateProblem('tablas-multiplicar', 'inicial', () => 0.42);
  for (const theme of INTEREST_THEMES) {
    assert.equal(getInterestById(theme.id).id, theme.id);
    const adapted = contextualizeProblem(problem, theme.id);
    assert.equal(adapted.expectedDisplay, problem.expectedDisplay);
    assert.deepEqual(adapted.choices, problem.choices);
    assert.equal(evaluateAnswer(adapted, adapted.expectedDisplay), true);
    if (theme.id !== 'variado') {
      assert.equal(adapted.contextTag, theme.shortName);
    }
  }
});

test('activityCatalog covers all 8 formats with >= 43 activities, original visual insights, and accurate scoring', () => {
  assert.equal(ACTIVITY_FORMATS.length, 8);
  assert.ok(
    INTERACTIVE_ACTIVITY_BANK.length >= 43,
    `Expected >= 43 activities, got ${INTERACTIVE_ACTIVITY_BANK.length}`
  );
  for (const fmt of ACTIVITY_FORMATS) {
    const acts = INTERACTIVE_ACTIVITY_BANK.filter((a) => a.format === fmt.id);
    assert.ok(acts.length >= 3, `Format ${fmt.id} must have at least 3 activities`);
  }

  for (const act of INTERACTIVE_ACTIVITY_BANK) {
    const insight = getActivityOriginalInsight(act);
    assert.ok(insight.analogyTitle.length > 5, `Insight title missing for ${act.id}`);
    assert.ok(insight.analogyStory.length > 25, `Insight story missing for ${act.id}`);
    assert.ok(insight.secretRule.length > 15, `Insight rule missing for ${act.id}`);
    switch (act.format) {
      case 'multi-select':
        assert.equal(
          evaluateInteractiveActivity(act, {
            format: 'multi-select',
            selectedIndices: act.correctIndices,
          }),
          true
        );
        assert.equal(
          evaluateInteractiveActivity(act, { format: 'multi-select', selectedIndices: [] }),
          false
        );
        break;
      case 'order-items':
        assert.equal(
          evaluateInteractiveActivity(act, {
            format: 'order-items',
            orderedItems: act.correctOrder,
          }),
          true
        );
        assert.equal(
          evaluateInteractiveActivity(act, {
            format: 'order-items',
            orderedItems: [...act.correctOrder].reverse(),
          }),
          false
        );
        break;
      case 'classify-buckets': {
        const rightMap: Record<string, 0 | 1> = {};
        const wrongMap: Record<string, 0 | 1> = {};
        for (const item of act.items) {
          rightMap[item.id] = item.correctBucket;
          wrongMap[item.id] = item.correctBucket === 0 ? 1 : 0;
        }
        assert.equal(
          evaluateInteractiveActivity(act, { format: 'classify-buckets', assignments: rightMap }),
          true
        );
        assert.equal(
          evaluateInteractiveActivity(act, { format: 'classify-buckets', assignments: wrongMap }),
          false
        );
        break;
      }
      case 'match-pairs': {
        const rightMatches: Record<string, string> = {};
        for (const p of act.pairs) rightMatches[p.left] = p.right;
        assert.equal(
          evaluateInteractiveActivity(act, { format: 'match-pairs', matches: rightMatches }),
          true
        );
        assert.equal(
          evaluateInteractiveActivity(act, { format: 'match-pairs', matches: {} }),
          false
        );
        break;
      }
      case 'order-steps':
        assert.equal(
          evaluateInteractiveActivity(act, {
            format: 'order-steps',
            orderedSteps: act.correctOrder,
          }),
          true
        );
        assert.equal(
          evaluateInteractiveActivity(act, {
            format: 'order-steps',
            orderedSteps: [...act.correctOrder].reverse(),
          }),
          false
        );
        break;
      case 'spot-error':
        assert.equal(
          evaluateInteractiveActivity(act, {
            format: 'spot-error',
            pickedStepIndex: act.errorStepIndex,
            pickedCorrectionIndex: act.correctCorrectionIndex,
          }),
          true
        );
        assert.equal(
          evaluateInteractiveActivity(act, {
            format: 'spot-error',
            pickedStepIndex: (act.errorStepIndex + 1) % act.studentWorkSteps.length,
            pickedCorrectionIndex: act.correctCorrectionIndex,
          }),
          false
        );
        break;
      case 'choose-strategy': {
        const bestIdx = act.strategies.findIndex((s) => s.isMostEfficient);
        const worstIdx = act.strategies.findIndex((s) => !s.isMostEfficient);
        assert.equal(
          evaluateInteractiveActivity(act, {
            format: 'choose-strategy',
            pickedStrategyIndex: bestIdx,
          }),
          true
        );
        assert.equal(
          evaluateInteractiveActivity(act, {
            format: 'choose-strategy',
            pickedStrategyIndex: worstIdx,
          }),
          false
        );
        break;
      }
      case 'special-problem':
        assert.equal(
          evaluateInteractiveActivity(act, {
            format: 'special-problem',
            pickedOptionIndex: act.correctIndex,
          }),
          true
        );
        assert.equal(
          evaluateInteractiveActivity(act, {
            format: 'special-problem',
            pickedOptionIndex: (act.correctIndex + 1) % act.options.length,
          }),
          false
        );
        break;
    }
  }
});

test('markLabInquiryCompleted awards 25 XP once per lab', () => {
  const initial = createInitialProgress();
  const afterFirst = markLabInquiryCompleted(initial, 'cuerpos-3d-volumen');
  assert.equal(afterFirst.xp, initial.xp + 25);
  assert.ok(afterFirst.completedLabInquiries.includes('cuerpos-3d-volumen'));
  const afterSecond = markLabInquiryCompleted(afterFirst, 'cuerpos-3d-volumen');
  assert.equal(afterSecond.xp, afterFirst.xp);
});
