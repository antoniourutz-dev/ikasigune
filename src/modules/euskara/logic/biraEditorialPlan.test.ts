import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BIRA_GRAMMAR, BIRA_MISSIONS } from '../data/biraCurriculum';
import { BIRA_LAB, LAB_TOPICS } from '../data/biraLab';
import { BIRA_BANK_CHECKS } from '../data/biraBank';
import { STORY_CHAPTERS } from '../data/biraStory';

type Unit = { id: string; internalStage: string; world: string; title: string; goal: string; targets: string[]; lexicon: string; readingGenre: string; existingTopics: string[]; existingChapters: string[]; coverage: string; missionId?: string; prerequisites: string[]; sourceIds: string[]; editorialState: string; publication: string };
type Source = {id:string; kind:string; locator:string; access:string; policy:string};
type Manifest = {schemaVersion:number;baseline:{revision:string;grammarCards:number;labPractice:number;labChecks:number;storyChapters:number;topics:number;guidedMissions:number};sources:Source[];units:Unit[];nextBatch:{unitId:string;state:string;sourceId:string;selectedLexemes:string[];reuseTopics:string[];gate:string};releaseGate:{mandatory:string[];forbidden:string[]}};
const raw = readFileSync(new URL('../../../../docs/bira-editorial/manifest.json',import.meta.url),'utf8');
const plan = JSON.parse(raw) as Manifest;

test('editorial plan covers all five provisional stages without treating planned units as released',()=>{
  assert.equal(plan.schemaVersion,1);
  assert.deepEqual(Object.fromEntries(['A1','A2','B1','B2','C1'].map(stage=>[stage,plan.units.filter(unit=>unit.internalStage===stage).length])),{A1:10,A2:10,B1:12,B2:14,C1:14});
  assert.equal(new Set(plan.units.map(unit=>unit.id)).size,plan.units.length);
  const known=new Set<string>();
  for(const unit of plan.units){
    assert.ok(unit.prerequisites.every(id=>known.has(id)),unit.id);
    assert.ok(unit.title&&unit.goal&&unit.targets.length&&unit.lexicon&&unit.readingGenre,unit.id);
    assert.equal(unit.editorialState,'planning');
    assert.equal(unit.publication,'not-approved');
    known.add(unit.id);
  }
  assert.deepEqual(plan.units.filter(unit=>unit.coverage==='guided').map(unit=>unit.missionId),BIRA_MISSIONS.filter(m=>m.id!=='gure-herriko-eguna').map(m=>m.id));
  assert.equal(plan.units.filter(unit=>unit.coverage==='practice-only').length,3);
  assert.equal(plan.units.filter(unit=>unit.coverage==='planned').length,47);
  for(const unit of plan.units.filter(unit=>unit.coverage==='planned'))assert.equal(unit.existingTopics.length,0);
});
test('editorial baseline and links reflect the actual guided catalog, not inflated counts',()=>{
  assert.equal(plan.baseline.grammarCards,BIRA_GRAMMAR.length);
  assert.equal(plan.baseline.labPractice,BIRA_LAB.length);
  assert.equal(plan.baseline.labChecks,BIRA_BANK_CHECKS.length);
  assert.equal(plan.baseline.storyChapters,STORY_CHAPTERS.length);
  assert.equal(plan.baseline.topics,LAB_TOPICS.length);
  assert.equal(plan.baseline.guidedMissions,BIRA_MISSIONS.length);
  assert.deepEqual(plan.units.flatMap(unit=>unit.existingTopics).sort(),LAB_TOPICS.map(topic=>topic.id).sort());
  assert.deepEqual(plan.units.flatMap(unit=>unit.existingChapters).sort(),STORY_CHAPTERS.map(chapter=>chapter.id).sort());
});
test('every editorial candidate references a known source and remains outside publication',()=>{
  const ids=new Set(plan.sources.map(source=>source.id));
  assert.equal(ids.size,plan.sources.length);
  for(const unit of plan.units)assert.ok(unit.sourceIds.length&&unit.sourceIds.every(id=>ids.has(id)),unit.id);
  assert.equal(plan.sources.find(source=>source.id==='db-smx')?.policy,'hold-draft');
  assert.equal(plan.sources.find(source=>source.id==='drive-bank')?.policy,'hold-draft');
  assert.equal(plan.sources.find(source=>source.id==='db-reading')?.policy,'reuse-method-only');
  assert.equal(plan.nextBatch.state,'implemented-candidate');
  assert.equal(plan.nextBatch.gate,'not-approved');
  assert.ok(ids.has(plan.nextBatch.sourceId));
  const next=plan.units.find(unit=>unit.id===plan.nextBatch.unitId);
  assert.equal(next?.coverage,'guided');
  assert.ok(plan.nextBatch.reuseTopics.every(topic=>next?.existingTopics.includes(topic)));
  assert.equal(new Set(plan.nextBatch.selectedLexemes).size,12);
  assert.ok(plan.releaseGate.mandatory.includes('separate-release-decision'));
  assert.doesNotMatch(raw,/docs\.google\.com|drive\.google\.com|service_role|awdajwrzxceqazmaorxc/i);
});

test('synthesis is additional to the 60 curricular units and all ten initial units have a guided candidate',()=>{
 assert.equal(plan.units.filter(unit=>unit.internalStage==='A1'&&unit.coverage==='guided').length,10);
 assert.equal(BIRA_MISSIONS.at(-1)?.id,'gure-herriko-eguna');
});
