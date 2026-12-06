import test from 'node:test';
import assert from 'node:assert/strict';
import { BIRA_GRAMMAR } from '../data/biraCurriculum';
import { BIRA_GRAMMAR_DETAILS } from '../data/biraGrammarDetails';
import { grammarResources,checkGrammarPractice } from './biraGrammarStudy';
test('all ten original starter details resolve to existing cards and have a unique valid answer',()=>{
 assert.equal(BIRA_GRAMMAR_DETAILS.length,10);
 assert.equal(new Set(BIRA_GRAMMAR_DETAILS.map(d=>d.id)).size,10);
 for(const d of BIRA_GRAMMAR_DETAILS){assert.ok(BIRA_GRAMMAR.some(g=>g.id===d.id));assert.equal(checkGrammarPractice(d,null),null);assert.equal(checkGrammarPractice(d,-1),null);assert.equal(checkGrammarPractice(d,d.practice.correct),true);assert.equal(checkGrammarPractice(d,(d.practice.correct+1)%d.practice.options.length),false);assert.equal(new Set(d.practice.options).size,d.practice.options.length);}
});
test('related learning resources match exact grammar IDs without changing missions or including checks',()=>{
 const r=grammarResources('izan-singular');assert.ok(r.exercises.length>0);assert.ok(r.readings.length>0);
 assert.ok(r.exercises.every(e=>e.cardId==='izan-singular'));assert.ok(r.readings.every(e=>e.grammarIds.includes('izan-singular')));
 assert.deepEqual(grammarResources('unknown'),{exercises:[],readings:[]});
});
