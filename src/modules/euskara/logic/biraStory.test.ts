import test from 'node:test';
import assert from 'node:assert/strict';
import { STORY_CHAPTERS } from '../data/biraStory';
import { BIRA_GRAMMAR, FIRST_BIRA_MISSION as m } from '../data/biraCurriculum';
import { evaluateLabExercise, type LabAnswer } from './biraLab';
import { storyStatus,nextStoryChapter,markStoryHelp,submitStoryAnswer,normalizeStory,storyRecommendations } from './biraStory';
import { emptyBiraLearning,normalizeBiraLearning,advanceBiraStep,isQuestion,submitBiraAnswer } from './biraLearning';
import { BIRA_READING } from '../data/biraEnrichment';
import { submitBiraReading } from './biraEnrichment';
function solution(item:typeof STORY_CHAPTERS[number]['questions'][number]['exercise']):LabAnswer{
  switch(item.format){
    case 'choice':return item.correct;
    case 'fill':return Object.fromEntries(item.fields.map(f=>[f.id,f.accepted[0]]));
    case 'order':return item.solutions[0];
    case 'write':return item.accepted[0];
    case 'select':return Object.fromEntries(item.rows.map(r=>[r.id,r.expected]));
  }
}
test('story has unique chapter and question ids, linked source evidence, valid model solutions and grammar',()=>{
  assert.equal(STORY_CHAPTERS.length,14);
  assert.equal(new Set(STORY_CHAPTERS.flatMap(c=>c.questions.map(q=>q.exercise.id))).size,42);
  for(const chapter of STORY_CHAPTERS){
    assert.ok(chapter.grammarIds.every(id=>BIRA_GRAMMAR.some(card=>card.id===id)));
    for(const q of chapter.questions){
      assert.ok(q.evidence.length>0&&q.evidence.every(id=>chapter.paragraphs.some(p=>p.id===id)));
      assert.equal(evaluateLabExercise(q.exercise,solution(q.exercise))?.correct,true);
    }
  }
});
test('chapters unlock in order after the prologue, even with mistakes; first response is immutable',()=>{
  const [first,second,third]=STORY_CHAPTERS;
  assert.equal(nextStoryChapter(undefined,false),undefined);
  assert.equal(storyStatus(undefined,true,second.id).unlocked,false);
  assert.deepEqual(submitStoryAnswer(undefined,false,first.id,first.questions[0].exercise.id,'o1').chapters,{});
  let state=markStoryHelp(undefined,true,first.id);
  state=submitStoryAnswer(state,true,first.id,first.questions[0].exercise.id,'o0');
  assert.equal(storyRecommendations(state,true).length,0);
  state=normalizeStory(JSON.parse(JSON.stringify(state)),true)!;
  assert.equal(storyStatus(state,true,first.id).records[0].helpBeforeAnswer,true);
  assert.equal(storyStatus(state,true,first.id).records[0].correct,false);
  assert.deepEqual(submitStoryAnswer(state,true,first.id,first.questions[0].exercise.id,'o1'),state);
  for(const chapter of STORY_CHAPTERS){
    for(const q of chapter.questions.slice(chapter===first?1:0))state=submitStoryAnswer(state,true,chapter.id,q.exercise.id,solution(q.exercise));
    assert.equal(storyStatus(state,true,chapter.id).complete,true);
  }
  assert.equal(nextStoryChapter(state,true),undefined);
  assert.equal(storyRecommendations(state,true)[0].errors,1);
  assert.equal(storyStatus(state,true,third.id).records.length,3);
  assert.equal(JSON.stringify(state).includes('Ane'),false);
});
test('story normalization preserves legacy prologue, adventure, review and other extensions',()=>{
  let learning=emptyBiraLearning();
  for(const step of m.steps){
    if(isQuestion(step))learning=submitBiraAnswer(learning,m.id,step.id,step.correct,step.kind==='write'?'recall':step.kind==='listen'?'reading':'recognition');
    learning=advanceBiraStep(learning,m.id,step.id,'2026-12-06');
  }
  for(const item of BIRA_READING.questions)learning=submitBiraReading(learning,item.id,item.correct);
  const before=JSON.stringify(learning);
  const first=STORY_CHAPTERS[0],story=submitStoryAnswer(undefined,true,first.id,first.questions[0].exercise.id,'o1');
  const restored=normalizeBiraLearning(JSON.parse(JSON.stringify({...learning,story})));
  assert.equal(restored.story?.chapters[first.id].records[0].correct,true);
  const {story:_,...legacy}=restored;
  assert.equal(JSON.stringify(legacy),before);
  assert.equal(normalizeBiraLearning({...emptyBiraLearning(),story}).story,undefined);
  assert.equal(normalizeStory({version:1,chapters:{[STORY_CHAPTERS[1].id]:{version:1,records:[],help:false}}},true)?.chapters[STORY_CHAPTERS[1].id],undefined);
});

test('appending plaza chapters preserves the completed forest prefix and opens the first plaza chapter',()=>{
  let state:ReturnType<typeof submitStoryAnswer>|undefined;
  for(const chapter of STORY_CHAPTERS.slice(0,6)){
    for(const question of chapter.questions)state=submitStoryAnswer(state,true,chapter.id,question.exercise.id,solution(question.exercise));
  }
  const old=JSON.parse(JSON.stringify(state));
  const restored=normalizeStory(old,true);
  assert.deepEqual(restored,old);
  assert.equal(nextStoryChapter(restored,true)?.id,'erloju-handia');
  assert.equal(storyStatus(restored,true,'azokako-mahaia').unlocked,false);
  assert.equal(storyStatus(restored,true,'erloju-handia').unlocked,true);
});

test('summit continuation preserves the ten preceding chapters and unlocks the next chapter',()=>{
 let state:ReturnType<typeof submitStoryAnswer>|undefined;
 for(const chapter of STORY_CHAPTERS.slice(0,10))for(const question of chapter.questions)state=submitStoryAnswer(state,true,chapter.id,question.exercise.id,solution(question.exercise));
 const old=JSON.parse(JSON.stringify(state));const restored=normalizeStory(old,true);
 assert.deepEqual(restored,old);assert.equal(nextStoryChapter(restored,true)?.id,'mendiko-bidea');assert.equal(storyStatus(restored,true,'koaderno-zaharra').unlocked,false);
});
