import type { Storage } from 'smplr';

/** Bound work before it starts, not just the number of awaiting callers. */
export class LoadQueue {
  private active = 0;
  private waiting: (() => void)[] = [];

  constructor(private readonly limit: number) {
    if (!Number.isInteger(limit) || limit < 1) throw new Error('Invalid load limit');
  }

  run<T>(task: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const start = () => {
        this.active++;
        Promise.resolve().then(task).then(resolve, reject).finally(() => {
          this.active--;
          this.waiting.shift()?.();
        });
      };
      if (this.active < this.limit) start();
      else this.waiting.push(start);
    });
  }
}

export const SAMPLE_CACHE_NAME = 'musikalab-samples-v1';

class HttpSampleError extends Error {
  constructor(readonly status: number) {
    super('Audio sample HTTP ' + status);
  }
}

/**
 * Shared HTTP pool and persistent cache for real samples.
 * Only complete, successful responses enter the cache. A cache failure is
 * non-fatal; HTTP failures are surfaced instead of substituting sounds.
 */
export class ReliableSampleStorage implements Storage {
  private readonly queue: LoadQueue;
  private readonly pending = new Map<string, Promise<Response>>();
  private readonly controllers = new Set<AbortController>();
  private closed = false;

  constructor(
    concurrency = 6,
    private readonly timeoutMs = 20000,
    private readonly request: typeof fetch = (...args) => fetch(...args),
    private readonly openCache: () => Promise<Cache | null> = async () => {
      try {
        return typeof caches !== 'undefined' ? await caches.open(SAMPLE_CACHE_NAME) : null;
      } catch {
        return null;
      }
    },
  ) {
    this.queue = new LoadQueue(concurrency);
  }

  async fetch(url: string): Promise<Response> {
    if (this.closed) throw new Error('Audio cache reset');
    let task = this.pending.get(url);
    if (!task) {
      task = this.queue.run(() => this.load(url));
      this.pending.set(url, task);
      const cleanup = () => { if (this.pending.get(url) === task) this.pending.delete(url); };
      void task.then(cleanup, cleanup);
    }
    const response = await task;
    return response.clone();
  }

  private assertOpen(): void {
    if (this.closed) throw new Error('Audio cache reset');
  }

  private async load(url: string): Promise<Response> {
    this.assertOpen();
    let cache: Cache | null = null;
    try {
      cache = await this.openCache();
      const saved = await cache?.match(url);
      if (saved?.status === 200) {
        this.assertOpen();
        return saved;
      }
    } catch { /* Private browsing/quota/cache errors must not block HTTP. */ }
    this.assertOpen();

    // A single retry for transient server, timeout or network failures.
    for (let attempt = 0; ; attempt++) {
      const controller = new AbortController();
      this.controllers.add(controller);
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      try {
        this.assertOpen();
        const response = await this.request(url, { signal: controller.signal });
        if (response.status !== 200) {
          void response.body?.cancel().catch(() => {});
          throw new HttpSampleError(response.status);
        }
        // Keep the timeout active until the entire body has arrived.
        const bytes = await response.arrayBuffer();
        this.assertOpen();
        if (!bytes.byteLength) throw new Error('Empty audio sample');
        const complete = new Response(bytes, {
          status: 200,
          headers: { 'Content-Type': response.headers.get('Content-Type') || 'application/octet-stream' },
        });
        try { await cache?.put(url, complete.clone()); } catch { /* Cache optional. */ }
        this.assertOpen();
        return complete;
      } catch (error) {
        this.assertOpen();
        const transient = !(error instanceof HttpSampleError) ||
          error.status === 408 || error.status === 429 || error.status >= 500;
        if (attempt >= 1 || !transient) throw error;
      } finally {
        clearTimeout(timer);
        this.controllers.delete(controller);
      }
    }
  }

  /** Abort active requests and reject queued requests before deleting disk cache. */
  async close(): Promise<void> {
    this.closed = true;
    for (const controller of this.controllers) controller.abort();
    await Promise.allSettled([...this.pending.values()]);
  }
}

/** Limits overlapping requested notes, including notes scheduled in advance. */
export class NoteBudget {
  private reservations: { start: number; end: number }[] = [];

  constructor(private limit: number) {}

  setLimit(limit: number): void { this.limit = limit; }

  reserve(now: number, start: number, duration: number): object | null {
    if (![now, start, duration].every(Number.isFinite) || duration <= 0) return null;
    this.reservations = this.reservations.filter(note => note.end > now);
    start = Math.max(now, start);
    const end = start + duration;
    const overlapping = this.reservations.filter(note => note.start < end && note.end > start);
    // An overlap at any point in the new interval counts, not merely at its start.
    const checkpoints = [start, ...overlapping.map(note => Math.max(start, note.start))];
    for (const point of checkpoints) {
      if (overlapping.filter(note => note.start <= point && note.end > point).length >= this.limit) return null;
    }
    const reservation = { start, end };
    this.reservations.push(reservation);
    return reservation;
  }

  release(token: object): void {
    this.reservations = this.reservations.filter(note => note !== token);
  }

  clear(): void { this.reservations = []; }
}

/** Map iteration order acts as an LRU list; pinned banks are retained first. */
export function idleEvictionKeys<K>(keys: Iterable<K>, limit: number, pinned: ReadonlySet<K>): K[] {
  const oldestFirst = [...keys];
  let excess = Math.max(0, oldestFirst.length - limit);
  const evict: K[] = [];
  for (const key of oldestFirst) {
    if (!excess) break;
    if (!pinned.has(key)) { evict.push(key); excess--; }
  }
  return evict;
}

export function audioResourcePolicy(deviceMemory?: number) {
  const modest = typeof deviceMemory === 'number' && deviceMemory > 0 && deviceMemory <= 4;
  return modest
    ? { banksAtOnce: 2, requestsAtOnce: 4, idleBanks: 6, idleEffects: 2, notes: 20, voicesPerBank: 24 }
    : { banksAtOnce: 3, requestsAtOnce: 6, idleBanks: 8, idleEffects: 3, notes: 32, voicesPerBank: 40 };
}
