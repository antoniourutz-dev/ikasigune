import test from 'node:test';
import assert from 'node:assert/strict';
import * as ToneMidiModule from '@tonejs/midi';
import { buildClassicalMidiBytes, CLASSICAL_WORKS } from './classicalCatalog';
import { ENVIRONMENTAL_SOUND_CATALOG } from './environmentalCatalog';
import {
  computeContentHash,
  parseMusicXmlSummary,
  validateInstrumentManifestJson,
  validateMediaFile,
} from './mediaValidators';

const Midi =
  ToneMidiModule.Midi ??
  (ToneMidiModule as unknown as { default: { Midi: typeof ToneMidiModule.Midi } }).default.Midi;

test('CLASSICAL_WORKS compiles into valid binary Standard MIDI Files parsed by @tonejs/midi', () => {
  assert.ok(CLASSICAL_WORKS.length >= 6, 'Expected at least 6 classical works');

  for (const work of CLASSICAL_WORKS) {
    assert.ok(work.title.es && work.title.eu && work.title.en);
    assert.ok(work.composer.length > 0);
    assert.ok(work.licenses.composition && work.licenses.edition && work.licenses.recording);
    assert.equal(work.audioRecording.status, 'not_bundled');
    assert.equal(work.musicXml.status, work.pilot ? 'bundled' : 'not_bundled');
    assert.ok(work.fragments.length >= 2);
    assert.ok(work.musicogram.length >= 2);
    assert.ok(work.trackBlueprints && work.trackBlueprints.length > 0);

    const bytes = buildClassicalMidiBytes(work);
    assert.ok(bytes && bytes.byteLength > 0, `Expected non-empty MIDI bytes for ${work.id}`);
    const header = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    assert.equal(header, 'MThd', `Expected valid MThd MIDI header for ${work.id}`);

    const parsed = new Midi(bytes);
    assert.equal(parsed.tracks.length, work.trackBlueprints.length);
    for (let i = 0; i < work.trackBlueprints.length; i++) {
      assert.equal(
        parsed.tracks[i].notes.length,
        work.trackBlueprints[i].notes.length,
        `Track note count mismatch in ${work.id} track ${i}`
      );
    }
  }
});

test('ENVIRONMENTAL_SOUND_CATALOG covers all 6 categories with honest availability', () => {
  const categories = new Set(ENVIRONMENTAL_SOUND_CATALOG.map((e) => e.category));
  for (const cat of ['natural', 'animal', 'urban', 'body', 'everyday', 'educational'] as const) {
    assert.ok(categories.has(cat), `Missing environmental category: ${cat}`);
  }

  for (const entry of ENVIRONMENTAL_SOUND_CATALOG) {
    assert.ok(entry.name.es && entry.name.eu && entry.name.en);
    assert.ok(entry.sourceUrl.startsWith('https://'));
    if (entry.availability === 'available') {
      assert.ok(entry.smplrSoundfontName && entry.smplrSoundfontName.length > 0);
    }
  }
});

test('validateMediaFile strictly verifies binary magic headers for WAV, MP3, OGG, MIDI, MusicXML', () => {
  // Valid WAV
  const wav = new Uint8Array([
    0x52, 0x49, 0x46, 0x46, // RIFF
    0x24, 0x00, 0x00, 0x00,
    0x57, 0x41, 0x56, 0x45, // WAVE
  ]);
  assert.equal(validateMediaFile('sample.wav', wav).valid, true);
  assert.equal(validateMediaFile('sample.wav', wav).format, 'wav');

  // Fake WAV (plain text renamed .wav) must be rejected
  const fakeWav = new TextEncoder().encode('not a real wave file');
  assert.equal(validateMediaFile('fake.wav', fakeWav).valid, false);

  // Valid MP3 (ID3)
  const mp3 = new Uint8Array([0x49, 0x44, 0x33, 0x03, 0x00, 0x00]);
  assert.equal(validateMediaFile('track.mp3', mp3).valid, true);

  // Valid OGG
  const ogg = new Uint8Array([0x4f, 0x67, 0x67, 0x53, 0x00, 0x02]);
  assert.equal(validateMediaFile('bird.ogg', ogg).valid, true);

  // Valid MIDI
  const midiBytes = buildClassicalMidiBytes(CLASSICAL_WORKS[0]);
  assert.ok(midiBytes);
  assert.equal(validateMediaFile('minuet.mid', midiBytes).valid, true);
  assert.equal(validateMediaFile('minuet.mid', midiBytes).kind, 'midi');

  // Valid MusicXML
  const xml = new TextEncoder().encode(
    '<?xml version="1.0"?><score-partwise><work><work-title>Estudio</work-title></work></score-partwise>'
  );
  assert.equal(validateMediaFile('score.musicxml', xml).valid, true);

  // Unsupported format
  assert.equal(validateMediaFile('malware.exe', new Uint8Array([0x4d, 0x5a])).valid, false);
});

test('computeContentHash produces deterministic hashes for duplicate detection', () => {
  const a = new Uint8Array([1, 2, 3, 4, 5, 6]);
  const b = new Uint8Array([1, 2, 3, 4, 5, 6]);
  const c = new Uint8Array([1, 2, 3, 4, 5, 7]);
  assert.equal(computeContentHash(a), computeContentHash(b));
  assert.notEqual(computeContentHash(a), computeContentHash(c));
});

test('validateInstrumentManifestJson accepts valid schema and rejects incomplete payloads', () => {
  const validJson = JSON.stringify({
    id: 'txistu_cc0',
    name: 'Txistu Tradicional',
    family: 'traditional',
    author: 'Freepats',
    sourceUrl: 'https://freepats.zenvoid.org/',
    license: 'CC0 1.0',
    samples: { C5: 'https://freepats.zenvoid.org/c5.ogg' },
  });
  const ok = validateInstrumentManifestJson(validJson);
  assert.equal(ok.valid, true);
  assert.equal(ok.manifest?.id, 'txistu_cc0');

  const bad = validateInstrumentManifestJson('{"id":"x","family":"invalid"}');
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.length >= 3);
});

test('parseMusicXmlSummary extracts title, composer, clef, time signature, and notes', () => {
  const xml = `
    <score-partwise>
      <work><work-title>Preludio en Do</work-title></work>
      <identification><creator type="composer">J. S. Bach</creator></identification>
      <part id="P1"><measure number="1">
        <attributes>
          <time><beats>3</beats><beat-type>4</beat-type></time>
          <clef><sign>G</sign><line>2</line></clef>
        </attributes>
        <note><pitch><step>C</step><octave>4</octave></pitch></note>
        <note><pitch><step>F</step><alter>1</alter><octave>4</octave></pitch></note>
        <note><pitch><step>B</step><alter>-1</alter><octave>4</octave></pitch></note>
      </measure></part>
    </score-partwise>
  `;
  const summary = parseMusicXmlSummary(xml);
  assert.equal(summary.title, 'Preludio en Do');
  assert.equal(summary.composer, 'J. S. Bach');
  assert.equal(summary.clef, 'treble');
  assert.equal(summary.timeSignature, '3/4');
  assert.equal(summary.noteCount, 3);
  assert.deepEqual(summary.notes, [
    { pitchClass: 'C', accidental: '', octave: 4 },
    { pitchClass: 'F', accidental: '#', octave: 4 },
    { pitchClass: 'B', accidental: 'b', octave: 4 },
  ]);
});
