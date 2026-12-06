import test from 'node:test';
import assert from 'node:assert/strict';
import { SOUND_CATALOG, getCatalogEntry } from '../audio/soundCatalog';
import { ENVIRONMENTAL_SOUND_CATALOG } from './environmentalCatalog';
import { MUSIC_SOURCES, INSTRUMENT_AUDIT, canPublishMusicAsset, type MusicAssetReview } from './musicSourceRegistry';

test('52 catalog instruments have one source review and pending acoustic QA', () => {
  assert.equal(INSTRUMENT_AUDIT.length, 52);
  assert.equal(new Set(INSTRUMENT_AUDIT.map(x=>x.id)).size, SOUND_CATALOG.length);
  const ids = new Set(MUSIC_SOURCES.map(x=>x.id));
  assert.equal(ids.size, MUSIC_SOURCES.length);
  for (const row of INSTRUMENT_AUDIT) {
    assert.ok(ids.has(row.sourceId));
    assert.ok(row.upgradeCandidateIds.every(id=>ids.has(id)));
    assert.equal(row.audioQa, 'not_auditioned');
  }
  assert.equal(INSTRUMENT_AUDIT.filter(x=>x.origin==='unavailable').length, 5);
});
test('correct sample attribution and distinct electric pianos', () => {
  for (const entry of SOUND_CATALOG.filter(x=>x.driver==='Soundfont')) {
    assert.equal(entry.license, 'CC-BY-SA 3.0');
    assert.equal(entry.sourceUrl, 'https://gleitz.github.io/midi-js-soundfonts/');
  }
  for (const effect of ENVIRONMENTAL_SOUND_CATALOG.filter(x=>x.availability==='available')) assert.equal(effect.license, 'CC-BY-SA 3.0');
  assert.equal(getCatalogEntry('mellotron_choir').availability, 'unavailable');
  assert.equal(getCatalogEntry('mellotron_strings').availability, 'unavailable');
  assert.equal(getCatalogEntry('cp80_electric_grand').smplrInstrument, 'CP80');
  assert.equal(getCatalogEntry('wurlitzer_ep200').smplrInstrument, 'WurlitzerEP200');
  assert.notEqual(getCatalogEntry('wurlitzer_ep200').smplrInstrument,getCatalogEntry('electric_piano').smplrInstrument);
});
test('publication requires all three reviews and explicit rights', () => {
  const good: MusicAssetReview = {
    id:'test-score', sourceId:'openscore', sourceUrl:'https://example.test/score', creator:'Example',
    kind:'score', rights:{composition:'PD',editionOrArrangement:'CC0',recordingOrSamples:'N/A',
      commercialUse:true,redistribution:true,adaptations:true,territory:'EU',
      licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',attribution:'Example source'},
    technicalQa:'passed', editorialQa:'passed',rightsQa:'passed',contentHash:'example',
  };
  assert.ok(canPublishMusicAsset(good));
  assert.ok(!canPublishMusicAsset({...good,rightsQa:'pending'}));
  assert.ok(!canPublishMusicAsset({...good,sourceId:'mellotron'}));
  assert.ok(!canPublishMusicAsset({...good,rights:{...good.rights,redistribution:false}}));
});
