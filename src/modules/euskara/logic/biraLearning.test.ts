import { FOUNDATION_SYNTHESIS_COVERAGE } from '../data/biraFinalFoundations';
import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_BIRA_MISSION, BIRA_GRAMMAR, BIRA_CURRICULUM, BIRA_MISSIONS } from '../data/biraCurriculum';
import { recommendedBiraAction, newMissionRecommendations, advanceBiraStep, emptyBiraLearning, missionStatus, missionSummary, normalizeBiraLearning, notebookCards, submitBiraAnswer, isQuestion, markBiraHelp, guidedRecallEvidence, biraReviewStatus, submitBiraReview, markBiraTranscript, biraTranscriptRevealed, markBiraReviewHelp, biraReviewHelpIds, type EvidenceMode } from './biraLearning';
const m=FIRST_BIRA_MISSION;
test('curriculum retains internal metadata and first mission has grammar and all core activity modes',()=>{
  assert.equal(BIRA_CURRICULUM.length,5);
  assert.equal(BIRA_CURRICULUM[0].themes.length,11);
  assert.equal(m.world,'kostaldea');
  for(const step of m.steps)if(step.kind==='grammar')assert.ok(BIRA_GRAMMAR.some(card=>card.id===step.cardId));
  assert.equal(new Set(m.steps.map(s=>s.id)).size,m.steps.length);
  assert.ok(m.steps.some(s=>s.kind==='listen'));
  assert.ok(m.steps.some(s=>s.kind==='speak'));
});
test('cannot skip or mark a question complete without a valid answer',()=>{
  let state=emptyBiraLearning();
  state=advanceBiraStep(state,m.id,'transfer-other');
  assert.equal(missionStatus(state,m.id).index,0);
  state=advanceBiraStep(state,m.id,'arrival');
  state=advanceBiraStep(state,m.id,'izan');
  assert.equal(notebookCards(state).filter(c=>c.studied).length,1);
  state=advanceBiraStep(state,m.id,'hello');
  assert.equal(missionStatus(state,m.id).index,2);
  state=submitBiraAnswer(state,m.id,'hello','Kaixo!','recall');
  assert.equal(missionStatus(state,m.id).currentEvidence,undefined);
  state=submitBiraAnswer(state,m.id,'hello','Nor zara?','recognition');
  assert.equal(missionStatus(state,m.id).currentEvidence?.passed,false);
  state=advanceBiraStep(state,m.id,'hello');
  assert.equal(missionStatus(state,m.id).index,2);
  state=submitBiraAnswer(state,m.id,'hello','Kaixo!','recognition');
  assert.equal(missionStatus(state,m.id).currentEvidence?.firstCorrect,false);
  state=advanceBiraStep(state,m.id,'hello');
  assert.equal(missionStatus(state,m.id).index,3);
  assert.deepEqual(normalizeBiraLearning(JSON.parse(JSON.stringify(state))),state);
});
test('end to end mission persists; transcript alternative is not listening evidence; oral is practice only',()=>{
  let state=emptyBiraLearning();
  for(const step of m.steps){
    if(isQuestion(step)){
      const mode:EvidenceMode=step.kind==='write'?'recall':step.kind==='listen'?'reading':'recognition';
      state=submitBiraAnswer(state,m.id,step.id,step.correct,mode);
    }
    state=advanceBiraStep(state,m.id,step.id);
    state=normalizeBiraLearning(JSON.parse(JSON.stringify(state)));
  }
  assert.equal(missionStatus(state,m.id).complete,true);
  assert.equal(notebookCards(state).filter(c=>c.studied).length,2);
  assert.deepEqual(missionSummary(state,m.id),{correct:6,firstCorrect:6,questions:6,recall:3,listeningFirstAttempt:false,oralPractice:true});
});
test('malformed, stale and out-of-order state cannot count as completion',()=>{
  assert.equal(missionStatus({version:1,missions:{[m.id]:{version:0,records:[]}}},m.id).index,0);
  assert.equal(missionStatus({version:1,missions:{[m.id]:{version:m.version,records:[{stepId:'transfer-other',attempts:1,firstCorrect:true,passed:true,confirmed:true,mode:'recall'}]}}},m.id).index,0);
});

test('transcript fallback after an incorrect listening attempt is reading evidence, including after reload',()=>{
  let state=emptyBiraLearning();
  for(const step of m.steps){
    if(step.kind==='listen')break;
    if(isQuestion(step))state=submitBiraAnswer(state,m.id,step.id,step.correct,step.kind==='write'?'recall':'recognition');
    state=advanceBiraStep(state,m.id,step.id);
  }
  state=submitBiraAnswer(state,m.id,'listen','Ane','listening');
  state=normalizeBiraLearning(JSON.parse(JSON.stringify(state)));
  state=submitBiraAnswer(state,m.id,'listen','Unai','reading');
  const current=missionStatus(state,m.id).currentEvidence;
  assert.equal(current?.mode,'reading');
  assert.equal(current?.firstCorrect,false);
  assert.equal(current?.attempts,2);
  assert.equal(current?.passed,true);
  assert.equal(missionSummary(state,m.id).listeningFirstAttempt,false);
});
test('a first transcript attempt cannot be upgraded by later audio',()=>{
  let state=emptyBiraLearning();
  for(const step of m.steps){
    if(step.kind==='listen')break;
    if(isQuestion(step))state=submitBiraAnswer(state,m.id,step.id,step.correct,step.kind==='write'?'recall':'recognition');
    state=advanceBiraStep(state,m.id,step.id);
  }
  state=submitBiraAnswer(state,m.id,'listen','Ane','reading');
  state=submitBiraAnswer(state,m.id,'listen','Unai','listening');
  assert.equal(missionStatus(state,m.id).currentEvidence?.mode,'reading');
});

function completeMission(day:string) {
  let state=emptyBiraLearning();
  for(const step of m.steps){
    if(isQuestion(step))state=submitBiraAnswer(state,m.id,step.id,step.correct,step.kind==='write'?'recall':step.kind==='listen'?'reading':'recognition');
    state=advanceBiraStep(state,m.id,step.id,day);
  }
  return state;
}
test('notebook assistance persists, and alternative full-sentence answers are accepted',()=>{
  let state=emptyBiraLearning();
  for(const step of m.steps){
    if(step.id==='transfer-other')break;
    if(isQuestion(step))state=submitBiraAnswer(state,m.id,step.id,step.correct,step.kind==='write'?'recall':step.kind==='listen'?'reading':'recognition');
    state=advanceBiraStep(state,m.id,step.id,'2026-12-06');
  }
  state=markBiraHelp(state,m.id);
  state=normalizeBiraLearning(JSON.parse(JSON.stringify(state)));
  state=submitBiraAnswer(state,m.id,'transfer-other','Bera Maialen da!','recall');
  state=advanceBiraStep(state,m.id,'transfer-other','2026-12-06');
  assert.equal(missionStatus(state,m.id).complete,true);
  assert.deepEqual(guidedRecallEvidence(state,m.id),{firstTryWithoutNotebook:2,total:3,notebookVisits:1});
});
test('delayed review unlocks next local day, accepts variants and preserves only first answers',()=>{
  let state=completeMission('2026-12-06');
  assert.equal(biraReviewStatus(state,m.id,'2026-12-06').available,false);
  assert.equal(biraReviewStatus(state,m.id,'2026-12-07').available,true);
  assert.deepEqual(submitBiraReview(state,m.id,'review-other','Xabier da.','2026-12-07'),normalizeBiraLearning(state));
  state=submitBiraReview(state,m.id,'review-self','Ni June naiz.','2026-12-07');
  state=submitBiraReview(state,m.id,'review-question','Nor da?','2026-12-07');
  state=submitBiraReview(state,m.id,'review-other','Xabier da.','2026-12-07');
  state=normalizeBiraLearning(JSON.parse(JSON.stringify(state)));
  const result=biraReviewStatus(state,m.id,'2026-12-07');
  assert.equal(result.complete,true);
  assert.deepEqual(result.records.map(x=>x.correct),[true,false,true]);
  assert.deepEqual(submitBiraReview(state,m.id,'review-question','Nor zara?','2026-12-08'),state);
});

test('opening transcript before any answer and reloading permanently prevents listening credit',()=>{
  let state=emptyBiraLearning();
  for(const step of m.steps){
    if(step.kind==='listen')break;
    if(isQuestion(step))state=submitBiraAnswer(state,m.id,step.id,step.correct,step.kind==='write'?'recall':'recognition');
    state=advanceBiraStep(state,m.id,step.id);
  }
  state=markBiraTranscript(state,m.id);
  state=normalizeBiraLearning(JSON.parse(JSON.stringify(state)));
  assert.equal(biraTranscriptRevealed(state,m.id,'listen'),true);
  state=submitBiraAnswer(state,m.id,'listen','Unai','listening');
  assert.equal(missionStatus(state,m.id).currentEvidence?.mode,'reading');
  assert.equal(missionSummary(state,m.id).listeningFirstAttempt,false);
});

test('mission teaching phases follow a contiguous discover-practise-use path and each assessed step has a hint',()=>{
  const rank={discover:0,practice:1,apply:2};
  assert.deepEqual([...new Set(m.steps.map(s=>s.phase))],['discover','practice','apply']);
  assert.ok(m.steps.every((s,i)=>i===0||rank[s.phase]>=rank[m.steps[i-1].phase]));
  for(const step of m.steps)if(isQuestion(step))assert.equal(step.hint.filter(Boolean).length,3);
  const first=m.steps[0];
  assert.equal(first.kind,'learn');
  if(first.kind==='learn')assert.ok(first.story.every(line=>line.speaker&&line.eu&&line.translation.every(Boolean)));
});
test('review notebook visits are recorded separately and survive reload without changing first answers',()=>{
  let state=completeMission('2026-12-06');
  assert.deepEqual(markBiraReviewHelp(state,m.id,'2026-12-06'),normalizeBiraLearning(state));
  state=markBiraReviewHelp(state,m.id,'2026-12-07');
  state=normalizeBiraLearning(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(biraReviewHelpIds(state,m.id),['review-self']);
  state=submitBiraReview(state,m.id,'review-self','June naiz.','2026-12-07');
  state=submitBiraReview(state,m.id,'review-question','Nor da?','2026-12-07');
  state=submitBiraReview(state,m.id,'review-other','Xabier da.','2026-12-07');
  assert.deepEqual(biraReviewHelpIds(state,m.id),['review-self']);
  assert.deepEqual(biraReviewStatus(state,m.id,'2026-12-07').records.map(x=>x.correct),[true,false,true]);
  assert.deepEqual(markBiraReviewHelp(state,m.id,'2026-12-07'),normalizeBiraLearning(state));
});

test('foundation missions and synthesis teach reading and transfer without new oral/listening steps',()=>{
  assert.equal(BIRA_MISSIONS.length,11);
  const known=new Set<string>([m.id]);
  for(const mission of BIRA_MISSIONS.slice(1)){
    assert.ok(mission.prerequisites.every(id=>known.has(id)));
    const expected=({'eguneroko-bizimodua':16,'janaria-eta-edaria':16,'herria-eta-garraioa':17,'denbora-eta-eguraldia':17,'gorputza-eta-osasuna':15,'zaletasunak-eta-aisialdia':15,'gure-herriko-eguna':16} as Record<string,number>)[mission.id]??14;
    assert.equal(mission.steps.length,expected);
    assert.equal(new Set(mission.steps.map(step=>step.id)).size,expected);
    assert.ok(mission.steps.filter(step=>step.kind==='learn').length>=1);
    assert.ok(mission.steps.filter(step=>step.kind==='grammar').length>=(mission.id==='gure-herriko-eguna'?0:4));
    assert.equal(mission.steps.filter(step=>step.kind==='choice'&&step.reading).length,3);
    assert.equal(mission.steps.filter(step=>step.phase==='apply'&&isQuestion(step)).length,2);
    assert.equal(mission.reviewItems.length,3);
    assert.ok(mission.steps.every(step=>step.kind!=='listen'&&step.kind!=='speak'));
    for(const step of mission.steps){
      if(step.kind==='grammar')assert.ok(BIRA_GRAMMAR.some(card=>card.id===step.cardId));
      if(isQuestion(step)&&step.cardId)assert.ok(BIRA_GRAMMAR.some(card=>card.id===step.cardId));
      if(step.kind==='choice'&&step.reading){
        assert.ok(step.reading.paragraphs.includes(step.reading.evidence));
        assert.ok(step.options.includes(step.correct));
      }
    }
    for(const item of mission.reviewItems)assert.ok(BIRA_GRAMMAR.some(card=>card.id===item.cardId));
    known.add(mission.id);
  }
});
test('new missions preserve completed prefixes, reject locked progress and classify reading separately',()=>{
  let state=emptyBiraLearning();
  const day='2026-12-06';
  const family=BIRA_MISSIONS[1];
  assert.equal(missionStatus(state,family.id).unlocked,false);
  assert.deepEqual(advanceBiraStep(state,family.id,family.steps[0].id),state);
  const forged={version:1,missions:{[family.id]:{version:family.version,records:[{stepId:family.steps[0].id,attempts:0,firstCorrect:null,passed:true,confirmed:true,mode:'instruction'}]}}};
  assert.equal(normalizeBiraLearning(forged).missions[family.id],undefined);
  const complete=(mission:typeof m)=>{
    for(const step of mission.steps){
      if(isQuestion(step)){
        const mode:EvidenceMode=step.kind==='listen'?'reading':step.kind==='write'?'recall':step.reading?'reading':'recognition';
        if(step.kind==='choice'&&step.reading){
          const wrong=step.options.find(option=>option!==step.correct)!;
          assert.equal(missionStatus(submitBiraAnswer(state,mission.id,step.id,step.correct,'recognition'),mission.id).currentEvidence,undefined);
          state=submitBiraAnswer(state,mission.id,step.id,wrong,mode);
        }
        state=submitBiraAnswer(state,mission.id,step.id,step.correct,mode);
      }
      state=advanceBiraStep(state,mission.id,step.id,day);
      state=normalizeBiraLearning(JSON.parse(JSON.stringify(state)));
    }
    assert.equal(missionStatus(state,mission.id).complete,true,mission.id);
  };
  complete(m);
  const initial=JSON.parse(JSON.stringify(state.missions[m.id]));
  for(const mission of BIRA_MISSIONS.slice(1)){
    assert.equal(recommendedBiraAction(state,day).mission.id,mission.id);
    assert.equal(missionStatus(state,mission.id).unlocked,true);
    complete(mission);
    const records=state.missions[mission.id].records;
    assert.equal(records.filter(row=>row.mode==='reading'&&row.firstCorrect===false).length,3);
    assert.equal(biraReviewStatus(state,mission.id,day).available,false);
    assert.equal(biraReviewStatus(state,mission.id,'2026-12-07').available,true);
    assert.equal(newMissionRecommendations(state).find(row=>row.mission.id===mission.id)?.errors,3);
  }
  assert.deepEqual(state.missions[m.id],initial);
  assert.equal(Object.keys(state.missions).length,11);
  const studied=new Set(BIRA_MISSIONS.flatMap(mission=>mission.steps.flatMap(step=>step.kind==='grammar'?[step.cardId]:[])));
  assert.equal(notebookCards(state).filter(card=>card.studied).length,studied.size);
  assert.equal(recommendedBiraAction(state,'2026-12-07').view,'gogoratu');
  const review=biraReviewStatus(state,family.id,'2026-12-07');
  state=submitBiraReview(state,family.id,review.current!.id,review.current!.correct,'2026-12-07');
  assert.equal(state.missions[family.id].review?.records[0].correct,true);
  assert.deepEqual(state.missions[m.id],initial);
});

test('BIRA-15 lexical discovery and three novel delayed checks per mission remain distinct from lab statistics',()=>{
 const missions=BIRA_MISSIONS.slice(4,8);
 assert.equal(missions.length,4);
 for(const mission of missions){
  const terms=mission.steps.flatMap(step=>step.kind==='learn'?step.vocab.map(v=>v.eu):[]);
  assert.ok(terms.length>=16);
  assert.equal(new Set(terms).size,terms.length);
  assert.ok(mission.source.terms.every(term=>terms.includes(term)));
  assert.equal(mission.reviewItems.length,3);
  assert.ok(mission.reviewItems.every(item=>!mission.steps.some(step=>isQuestion(step)&&step.sentence===item.sentence)));
 }
});

test('BIRA-16 synthesis maps ten distinct questions to the ten foundation units and includes guided application',()=>{
 const cap=BIRA_MISSIONS.at(-1)!;
 assert.equal(cap.id,'gure-herriko-eguna');
 assert.equal(cap.prerequisites[0],'zaletasunak-eta-aisialdia');
 assert.equal(FOUNDATION_SYNTHESIS_COVERAGE.length,10);
 assert.equal(new Set(FOUNDATION_SYNTHESIS_COVERAGE.map(([,unit])=>unit)).size,10);
 for(const [id] of FOUNDATION_SYNTHESIS_COVERAGE)assert.ok(cap.steps.some(s=>s.id===id&&isQuestion(s)));
 assert.equal(cap.steps.filter(s=>s.kind==='grammar').length,0);
 assert.equal(cap.steps.filter(s=>s.phase==='apply'&&s.kind==='write').length,2);
 for(const m of BIRA_MISSIONS.slice(8,10))assert.equal(m.source.terms.length,new Set(m.source.terms).size);
});
