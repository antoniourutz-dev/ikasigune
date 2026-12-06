import test from 'node:test';
import assert from 'node:assert/strict';
import { audioResourcePolicy, idleEvictionKeys, LoadQueue, NoteBudget, ReliableSampleStorage } from './audioResources';

test('bank queue bounds concurrent loads and recovers after a rejection', async () => {
  const queue = new LoadQueue(2);
  let active = 0, peak = 0;
  const jobs = Array.from({ length: 7 }, (_, index) => queue.run(async () => {
    active++;
    peak = Math.max(peak, active);
    await Promise.resolve();
    active--;
    if (index === 2) throw new Error('failed sample');
    return index;
  }));
  const result = await Promise.allSettled(jobs);
  assert.equal(peak, 2);
  assert.equal(result.filter(x => x.status === 'fulfilled').length, 6);
});

test('note budget rejects overlap even when the existing note starts later', () => {
  const budget = new NoteBudget(2);
  assert.ok(budget.reserve(0, 5, 2));
  assert.ok(budget.reserve(0, 6, 2));
  assert.equal(budget.reserve(0, 4, 3), null);
  assert.ok(budget.reserve(0, 0, 4));
  assert.ok(budget.reserve(8, 8, 1));
  budget.clear();
  assert.ok(budget.reserve(8, 8, 1));
  budget.setLimit(1);
  assert.equal(budget.reserve(8, 8, 1), null);
});

test('idle LRU keeps pinned banks and most recently used instruments', () => {
  assert.deepEqual(idleEvictionKeys(['piano','violin','flute','drums','cello'], 3, new Set(['piano','drums'])), ['violin','flute']);
  assert.ok(audioResourcePolicy(4).idleBanks < audioResourcePolicy().idleBanks);
  assert.ok(audioResourcePolicy(2).notes < audioResourcePolicy().notes);
});

test('sample fetches share a single HTTP request and receive independent bodies', async () => {
  let calls = 0;
  const storage = new ReliableSampleStorage(2, 1000, async () => {
    calls++;
    return new Response('sample');
  }, async () => null);
  const [a,b] = await Promise.all([storage.fetch('https://example.test/a'),storage.fetch('https://example.test/a')]);
  assert.equal(calls, 1);
  assert.equal(await a.text(), 'sample');
  assert.equal(await b.text(), 'sample');
});

test('transient HTTP failure is retried once, a permanent error never enters cache', async () => {
  let calls = 0, writes = 0;
  const cache = { match: async () => undefined, put: async () => { writes++; } } as unknown as Cache;
  const storage = new ReliableSampleStorage(2, 1000, async () => {
    calls++;
    return calls === 1 ? new Response(null, {status:503}) : new Response('sample');
  }, async () => cache);
  assert.equal(await (await storage.fetch('https://example.test/a')).text(), 'sample');
  assert.equal(calls, 2);
  assert.equal(writes, 1);
  const missing = new ReliableSampleStorage(2, 1000, async () => new Response(null,{status:404}), async () => cache);
  await assert.rejects(missing.fetch('https://example.test/missing'), /404/);
  assert.equal(writes, 1);
});

test('cache reset aborts in-flight HTTP and rejects queued requests', async () => {
  let started = 0, notify!: () => void;
  const firstStarted = new Promise<void>(resolve => { notify = resolve; });
  const storage = new ReliableSampleStorage(1, 1000, async (_url, init) => {
    started++;
    notify();
    return new Promise<Response>((_, reject) => {
      if (init?.signal?.aborted) reject(new Error('aborted'));
      else init?.signal?.addEventListener('abort', () => reject(new Error('aborted')), {once:true});
    });
  }, async () => null);
  const a = storage.fetch('https://example.test/a');
  const b = storage.fetch('https://example.test/b');
  const settled = Promise.allSettled([a,b]);
  await firstStarted;
  await storage.close();
  assert.equal(started, 1);
  assert.deepEqual((await settled).map(x => x.status), ['rejected','rejected']);
  await assert.rejects(storage.fetch('https://example.test/c'), /reset/);
});
