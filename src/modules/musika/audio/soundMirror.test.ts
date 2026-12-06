import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SOUND_BASE_URL, toMirroredSoundUrl } from './soundMirror';

test('sample-bank URLs are rewritten to the EU mirror', () => {
  assert.equal(
    toMirroredSoundUrl('https://smpldsnds.github.io/drum-machines/LM-2/dm.json'),
    `${SOUND_BASE_URL}/smpldsnds.github.io/drum-machines/LM-2/dm.json`
  );
  assert.equal(
    toMirroredSoundUrl('https://gleitz.github.io/midi-js-soundfonts/MusyngKite/flute-ogg.js'),
    `${SOUND_BASE_URL}/gleitz.github.io/midi-js-soundfonts/MusyngKite/flute-ogg.js`
  );
  // Encoded paths are kept as-is.
  assert.equal(
    toMirroredSoundUrl('https://smpldsnds.github.io/sfzinstruments-splendid-grand-piano/samples/PP%20A0.ogg'),
    `${SOUND_BASE_URL}/smpldsnds.github.io/sfzinstruments-splendid-grand-piano/samples/PP%20A0.ogg`
  );
});

test('other URLs are left untouched', () => {
  assert.equal(toMirroredSoundUrl('/assets/a.webp'), '/assets/a.webp');
  assert.equal(toMirroredSoundUrl('https://example.org/x.ogg'), 'https://example.org/x.ogg');
});

test('every mirrored file has an ogg and a Safari-friendly alternative', () => {
  const manifest = new Set(
    readFileSync(new URL('../../../../scripts/sounds-manifest.txt', import.meta.url), 'utf8')
      .split('\n')
      .filter(Boolean)
  );
  for (const file of manifest) {
    if (file.endsWith('.ogg')) assert.ok(manifest.has(file.replace(/\.ogg$/, '.m4a')), file);
    if (file.endsWith('-ogg.js')) assert.ok(manifest.has(file.replace(/-ogg\.js$/, '-mp3.js')), file);
  }
});
