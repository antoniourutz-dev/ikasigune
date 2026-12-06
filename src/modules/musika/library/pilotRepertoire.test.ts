import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PILOT_REPERTOIRE } from './pilotRepertoire';
import { buildClassicalMidiBytes } from './classicalCatalog';
import { parseMusicXmlSummary } from './mediaValidators';

test('pilot score candidates contain the expected 30 measures and complete two-hand tracks', () => {
  assert.equal(PILOT_REPERTOIRE.length, 5);
  assert.equal(PILOT_REPERTOIRE.reduce((sum,w)=>sum+w.totalMeasures,0),30);
  for(const w of PILOT_REPERTOIRE){
    assert.equal(w.pilot,true);
    assert.equal(w.trackBlueprints?.length,2);
    assert.equal(w.musicXml.status,'bundled');
    assert.ok(w.sourceUrl.includes('mutopiaproject.org/cgibin/piece-info.cgi?id='));
    for(const hand of w.trackBlueprints!){
      assert.equal(hand.notes[0].startBeat,0);
      let cursor=0;
      for(const n of hand.notes){
        assert.equal(n.startBeat,cursor);
        assert.ok(n.midi>=21&&n.midi<=108);
        cursor+=n.durationBeats;
      }
      assert.equal(cursor,w.totalMeasures*w.timeSignature.numerator);
    }
    const xml=readFileSync('docs/musika/catalog/assets/legacy/'+w.id+'.musicxml','utf8');
    const summary=parseMusicXmlSummary(xml);
    assert.equal(summary.noteCount,w.trackBlueprints!.reduce((sum,t)=>sum+t.notes.length,0));
    assert.equal(summary.timeSignature,w.timeSignature.numerator+'/4');
    assert.equal((xml.match(/<measure number=/g)||[]).length,w.totalMeasures);
    assert.ok(buildClassicalMidiBytes(w)?.byteLength);
  }
});
