import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as ToneMidiModule from '@tonejs/midi';
import { parseSharedCatalog, loadSharedCatalog, loadSharedResource, SHARED_LIBRARY_ROOT } from './sharedCatalog';
import { parseMusicXmlSummary, validateMediaFile } from './mediaValidators';
import { sharedLabels } from './sharedLabels';

const Midi = ToneMidiModule.Midi ?? (ToneMidiModule as unknown as { default: { Midi: typeof ToneMidiModule.Midi } }).default.Midi;
const root = new URL('../../../../public/musika/library/v1/', import.meta.url);
const raw = JSON.parse(readFileSync(new URL('catalog.json', root), 'utf8'));
const catalog = parseSharedCatalog(raw);

test('shared catalog has matching immutable files, formats, SHA256 and paired musical content', () => {
  const seedIds = new Set(['melody-steps', 'triple-beat']);
  assert.equal(catalog.collections.filter((c) => seedIds.has(c.id)).length, 2);
  for (const c of catalog.collections) {
    const counts: number[] = [];
    if (seedIds.has(c.id)) assert.ok(c.resources.length >= 3);
    for (const r of c.resources) {
      const bytes = readFileSync(new URL('assets/' + r.file, root));
      assert.equal(bytes.byteLength, r.sizeBytes);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), r.sha256);
      assert.ok(validateMediaFile(r.file, bytes).valid);
      if (r.format === 'mid') counts.push(new Midi(bytes).tracks.flatMap((tr) => tr.notes).length);
      if (r.format === 'musicxml') counts.push(parseMusicXmlSummary(bytes.toString('utf8')).noteCount);
      if (seedIds.has(c.id) && r.format === 'wav' && r.origin === 'synthetic_audio') {
        assert.equal(bytes.readUInt32LE(4), bytes.length - 8);
        assert.equal(bytes.readUInt32LE(40), bytes.length - 44);
        assert.equal(bytes.readUInt16LE(22), 1);
      }
    }
    if (seedIds.has(c.id)) {
      assert.ok(counts.length >= 2);
      assert.ok(counts[0] > 0);
      assert.equal(counts[0], counts[1]);
    }
  }
});

test('rejects invalid paths, IDs, license claims, duplicate resources, formats and hashes', () => {
  const bad = [
    (x: typeof raw) => { x.collections[0].resources[0].file = '../../outside.wav'; },
    (x: typeof raw) => { x.collections[0].resources[0].file = 'https://example.com/audio.wav'; },
    (x: typeof raw) => { x.collections[0].resources[0].sha256 = 'wrong'; },
    (x: typeof raw) => { x.collections[0].resources[0].origin = 'score'; },
    (x: typeof raw) => { x.collections[0].resources[0].rights = { kind: 'licensed', credit: 'x', license: 'CC BY-NC 4.0', sourceUrl: 'https://example.com', licenseUrl: 'https://creativecommons.org/licenses/by-nc/4.0/' }; },
    (x: typeof raw) => { x.collections[0].resources.push(x.collections[0].resources[0]); },
    (x: typeof raw) => { x.collections[0].title.eu = ''; },
    (x: typeof raw) => { x.collections[0].resources[0].sizeBytes = 999999999; },
  ];
  for (const mutate of bad) { const x = structuredClone(raw); mutate(x); assert.throws(() => parseSharedCatalog(x)); }
});

test('catalog loads metadata only; media is fetched on demand from the same origin and integrity checked', async () => {
  const calls: string[] = [];
  const fetcher: typeof fetch = async (url, init) => {
    calls.push(String(url));
    assert.equal(init?.credentials, 'omit');
    assert.equal(init?.redirect, 'error');
    if (String(url).endsWith('catalog.json')) return new Response(JSON.stringify(raw));
    const file = String(url).split('/').pop()!;
    return new Response(new Uint8Array(readFileSync(new URL('assets/' + file, root))));
  };
  const loaded = await loadSharedCatalog(undefined, fetcher);
  assert.deepEqual(calls, [SHARED_LIBRARY_ROOT + 'catalog.json']);
  const resource = loaded.collections[0].resources[0];
  const bytes = await loadSharedResource(resource, undefined, fetcher);
  assert.equal(bytes.byteLength, resource.sizeBytes);
  assert.equal(calls[1], SHARED_LIBRARY_ROOT + 'assets/' + resource.file);
  const badFetch: typeof fetch = async () => new Response(new Uint8Array(resource.sizeBytes));
  await assert.rejects(loadSharedResource(resource, undefined, badFetch), /integrity/);
  const tooLarge: typeof fetch = async () => new Response(new Uint8Array(resource.sizeBytes + 1));
  await assert.rejects(loadSharedResource(resource, undefined, tooLarge), /too large/);
});

test('shared labels cover the three campus languages', () => {
  for (const label of Object.values(sharedLabels)) for (const lang of ['es','eu','en'] as const) assert.ok(label[lang]);
});
