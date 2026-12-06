import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as ToneMidiModule from '@tonejs/midi';
import { importRepertoire, parseMusicXmlRepertoire, normalizePiece } from './repertoireImport';
import { getPianoPractice, getRhythmPractices, getReadingPractice } from './repertoirePractice';
const Midi=ToneMidiModule.Midi??(ToneMidiModule as unknown as {default:{Midi:typeof ToneMidiModule.Midi}}).default.Midi;

test('MIDI import preserves ticks, note duration and velocity and rejects unsupported formats',()=>{
  const midi=new Midi();midi.header.setTempo(90);midi.header.timeSignatures=[{ticks:0,timeSignature:[3,4]}];
  const t=midi.addTrack();t.name='Right hand';t.instrument.number=0;
  t.addNote({midi:60,ticks:0,durationTicks:midi.header.ppq,velocity:0.5});
  t.addNote({midi:64,ticks:midi.header.ppq,durationTicks:midi.header.ppq,velocity:0.8});
  t.addNote({midi:67,ticks:2*midi.header.ppq,durationTicks:midi.header.ppq,velocity:1});
  const piece=importRepertoire('test.mid',midi.toArray());
  assert.equal(piece.tracks[0].notes[1].beat,1);
  assert.equal(piece.tracks[0].notes[1].duration,1);
  assert.ok(Math.abs(piece.tracks[0].notes[0].velocity-63.5)<=0.5); // MIDI encoding rounds or truncates to an integer.
  assert.equal(piece.meters[0].numerator,3);
  assert.equal(getPianoPractice(piece,'test')?.notes.length,3);
  assert.equal(getReadingPractice(piece)?.notes.length,3);
  assert.throws(()=>importRepertoire('test.mxl',new Uint8Array([1])));
});
test('real Groove fixture retains percussion and produces explicitly simplified grids',()=>{
  const bytes=readFileSync('docs/musika/catalog/assets/legacy/groove-funk-138.mid');
  const p=importRepertoire('groove-funk-138.mid',new Uint8Array(bytes));
  assert.equal(p.tracks.filter(t=>t.percussion).length,1);
  assert.equal(p.metrics.notes,410);
  assert.ok(Math.abs(p.tempos[0].bpm-138)<0.01);
  assert.equal(getPianoPractice(p,'groove'),null);
  const bars=getRhythmPractices(p,'groove');
  assert.equal(bars.length,16);
  assert.equal(bars.reduce((sum,b)=>sum+b.sourceHits,0),410);
  assert.equal(bars.reduce((sum,b)=>sum+b.mappedHits,0),264);
  assert.equal(bars.reduce((sum,b)=>sum+b.omittedHits,0),133);
  assert.equal(bars.reduce((sum,b)=>sum+b.mergedHits,0),13);
  assert.ok(bars.some(b=>b.shiftedHits>0));
  for(const b of bars){
    assert.equal(b.preset.grid.length,6);
    assert.ok(b.preset.grid.every(row=>row.length===16));
    assert.equal(b.sourceHits,b.mappedHits+b.omittedHits+b.mergedHits);
  }
});
test('invalid note bounds fail instead of silently inventing or clipping notes',()=>{
  assert.throws(()=>normalizePiece({format:'midi',title:'bad',composer:'',tracks:[{id:'p',name:'Piano',program:0,percussion:false,notes:[{midi:130,beat:0,duration:1,velocity:90}]}],meters:[{beat:0,numerator:4,denominator:4}],tempos:[{beat:0,bpm:120}],totalQuarters:4,warnings:[]}),/invalid_note/);
});
// Native DOMParser is a browser dependency. Run this case in a browser test environment.
test('MusicXML reads two staves, backup, rest and chord without shifting the timeline',{skip:typeof DOMParser==='undefined'},()=>{
  const xml='<score-partwise><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>2</divisions><time><beats>2</beats><beat-type>4</beat-type></time><staves>2</staves></attributes><note><pitch><step>C</step><octave>4</octave></pitch><duration>2</duration><staff>1</staff></note><note><chord/><pitch><step>E</step><octave>4</octave></pitch><duration>2</duration><staff>1</staff></note><note><rest/><duration>2</duration><staff>1</staff></note><backup><duration>4</duration></backup><note><pitch><step>C</step><octave>3</octave></pitch><duration>4</duration><staff>2</staff></note></measure></part></score-partwise>';
  const p=parseMusicXmlRepertoire(xml,'test');
  assert.equal(p.tracks.length,2);
  assert.deepEqual(p.tracks[0].notes.map(n=>n.beat),[0,0]);
  assert.equal(p.tracks[1].notes[0].duration,2);
  assert.equal(p.totalQuarters,2);
  assert.equal(getPianoPractice(p,'x'),null); // polyphonic hand is not supported by the current teaching UI
  assert.throws(()=>parseMusicXmlRepertoire('<!DOCTYPE score-partwise [<!ENTITY x SYSTEM "file:///etc/passwd">]><score-partwise/>','bad'),/unsafe_xml_declaration/);
});
