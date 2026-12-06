import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { HERITAGE_CATALOG_VERSION, HERITAGE_RECORDINGS, heritageText } from './heritageCatalog';

test('Heritage catalog is shared, versioned and fully localized', () => {
  assert.equal(HERITAGE_CATALOG_VERSION, 2);
  assert.equal(new Set(HERITAGE_RECORDINGS.map((r) => r.id)).size, HERITAGE_RECORDINGS.length);
  assert.ok(HERITAGE_RECORDINGS.length >= 4);
  assert.ok(HERITAGE_RECORDINGS.some((r) => r.family === 'wind'));
  assert.ok(HERITAGE_RECORDINGS.some((r) => r.family === 'percussion'));
  for (const recording of HERITAGE_RECORDINGS) {
    for (const lang of ['es', 'eu', 'en'] as const) {
      for (const localized of [recording.name, recording.description, recording.prompt, recording.reflection]) assert.ok(localized[lang].trim());
    }
  }
  for (const label of Object.values(heritageText)) for (const lang of ['es', 'eu', 'en'] as const) assert.ok(label[lang].trim());
});

test('Published recordings have canonical original media paths, credits and verified license metadata; pending entries cannot play', () => {
  const licenses = {'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/', 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/'};
  assert.ok(HERITAGE_RECORDINGS.filter(r => r.delivery === 'external_preview').length >= 3);
  assert.equal(HERITAGE_RECORDINGS.find(r => r.id === 'kaskamelan-1999')?.delivery, 'pending_review');
  for (const r of HERITAGE_RECORDINGS) {
    assert.equal(new URL(r.sourceUrl).hostname, 'commons.wikimedia.org');
    assert.ok(r.durationSec > 0 && r.durationSec <= 120);
    if (r.delivery === 'pending_review') {
      assert.equal(r.mediaUrl, undefined);
      assert.equal(r.licenseUrl, undefined);
      assert.equal(r.license, undefined);
      continue;
    }
    assert.ok(r.mediaUrl && r.license && r.licenseUrl && r.credit && r.sourceTitle);
    const url = new URL(r.mediaUrl);
    const file = r.sourceTitle.replaceAll(' ', '_');
    const hash = createHash('md5').update(file).digest('hex');
    assert.equal(url.hostname, 'upload.wikimedia.org');
    assert.equal(decodeURIComponent(url.pathname), '/wikipedia/commons/' + hash[0] + '/' + hash.slice(0,2) + '/' + file);
    assert.ok(url.pathname.endsWith('.' + r.format));
    assert.equal(r.licenseUrl, licenses[r.license]);
    assert.equal(r.kind, r.format === 'mp3' || r.format === 'ogg' ? 'audio' : 'video');
  }
});
