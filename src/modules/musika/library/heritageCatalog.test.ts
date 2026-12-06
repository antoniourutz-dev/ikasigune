import test from 'node:test';
import assert from 'node:assert/strict';
import { HERITAGE_CATALOG_VERSION, HERITAGE_RECORDINGS, heritageText } from './heritageCatalog';

test('Heritage catalog is shared, versioned and fully localized', () => {
  assert.equal(HERITAGE_CATALOG_VERSION, 1);
  assert.equal(new Set(HERITAGE_RECORDINGS.map((r) => r.id)).size, HERITAGE_RECORDINGS.length);
  assert.ok(HERITAGE_RECORDINGS.length >= 4);
  assert.ok(HERITAGE_RECORDINGS.some((r) => r.family === 'wind'));
  assert.ok(HERITAGE_RECORDINGS.some((r) => r.family === 'percussion'));
  for (const recording of HERITAGE_RECORDINGS) {
    for (const lang of ['es', 'eu', 'en'] as const) {
      for (const localized of [recording.name, recording.description, recording.prompt, recording.reflection]) {
        assert.ok(localized[lang].trim());
      }
    }
  }
  for (const label of Object.values(heritageText)) {
    for (const lang of ['es', 'eu', 'en'] as const) assert.ok(label[lang].trim());
  }
});

test('Original recordings have explicit external delivery, attribution and license metadata', () => {
  for (const r of HERITAGE_RECORDINGS) {
    assert.equal(r.delivery, 'external_preview');
    assert.equal(new URL(r.sourceUrl).hostname, 'commons.wikimedia.org');
    assert.equal(new URL(r.mediaUrl).hostname, 'upload.wikimedia.org');
    assert.ok(new URL(r.mediaUrl).pathname.endsWith('.' + r.format));
    assert.ok(r.durationSec > 0 && r.durationSec <= 120);
    assert.ok(r.sourceTitle && r.credit && r.license);
    assert.equal(r.licenseUrl, r.license === 'CC BY-SA 4.0' ? 'https://creativecommons.org/licenses/by-sa/4.0/' : 'https://creativecommons.org/licenses/by/2.0/');
    assert.equal(r.kind, r.format === 'mp3' || r.format === 'ogg' ? 'audio' : 'video');
  }
});
