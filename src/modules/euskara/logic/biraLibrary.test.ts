import test from 'node:test';
import assert from 'node:assert/strict';
import { libraryReadings, grammarMatches, readingMatches, readingWordCount, grammarSection, GRAMMAR_SECTIONS, LIBRARY_PAGE_SIZE } from './biraLibrary';
import { isAllowedPressUrl, BIRA_LIBRARY_READINGS } from '../data/biraLibrary';
import { BIRA_GRAMMAR } from '../data/biraCurriculum';

test('library reuses 45 existing passages without copying solutions or changing evidence',()=>{
 const readings=libraryReadings();
 assert.equal(readings.length,45);
 assert.equal(readings.filter(r=>r.kind==='story').length,14);
 assert.equal(readings.filter(r=>r.kind==='adventure').length,31);
 assert.equal(new Set(readings.map(r=>r.id)).size,45);
 assert.equal(BIRA_GRAMMAR.length,42);
 assert.equal(BIRA_LIBRARY_READINGS.length,0);
 assert.ok(readings.every(r=>readingWordCount(r)>0&&!('questions' in r)&&!('correct' in r)));
 assert.ok(readings.every(r=>r.grammarIds.every(id=>BIRA_GRAMMAR.some(g=>g.id===id))));
});
test('search finds grammar and stories in the supported languages; URLs are publisher-only',()=>{
 assert.ok(grammarMatches('NOR ZARA').some(g=>g.id==='nor-galdera'));
 const story=libraryReadings().find(r=>r.id==='story:gutuna')!;
 assert.ok(readingMatches(story,'carta azul'));assert.ok(readingMatches(story,'gutun urdina'));assert.equal(readingMatches(story,'zzxyz'),false);
 assert.ok(isAllowedPressUrl('https://www.berria.eus/iritzia/bira/test_1_102.html'));
 assert.ok(isAllowedPressUrl('https://www.deia.eus/opinion/example.html'));
 for(const url of ['https://www.berria.eus.evil.example/iritzia/x','https://docs.google.com/document/d/private','javascript:alert(1)','http://www.berria.eus/iritzia/x','https://x@www.deia.eus/opinion/x','https://www.deia.eus/opinion/x?tracking=1'])assert.equal(isAllowedPressUrl(url),false);
});

test('encyclopedia uses eight stable public sections and preserves distinct cards',()=>{
 assert.equal(GRAMMAR_SECTIONS.length,8);
 assert.equal(new Set(GRAMMAR_SECTIONS.map(s=>s.id)).size,8);
 assert.equal(grammarSection({category:['Galderak','Preguntas','Questions']}),'sentences');
 assert.equal(grammarSection({category:['Juntagailuak','Conjunciones','Conjunctions']}),'connectors');
 assert.equal(grammarSection({category:['Determinatzaileak','Determinantes','Determiners']}),'nouns');
 assert.ok(BIRA_GRAMMAR.every(g=>GRAMMAR_SECTIONS.some(s=>s.id===grammarSection(g))));
 assert.equal(grammarMatches('VERBOS').filter(g=>grammarSection(g)==='verbs').length,BIRA_GRAMMAR.filter(g=>grammarSection(g)==='verbs').length);
 assert.ok(grammarMatches('quien').some(g=>g.id==='nor-galdera'));
 assert.ok(grammarMatches('nor galdera').some(g=>g.id==='nor-galdera'));
 assert.equal(LIBRARY_PAGE_SIZE,12);
});
