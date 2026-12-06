import type { LocalizedText } from '../types/music';
import { validateMediaFile } from './mediaValidators';

export const SHARED_LIBRARY_ROOT = '/musika/library/v1/';
const MAX_ASSET_BYTES = 25 * 1024 * 1024;
const MAX_MANIFEST_BYTES = 1024 * 1024;
export type SharedFormat = 'wav' | 'mp3' | 'ogg' | 'mid' | 'musicxml';
export type SharedOrigin = 'synthetic_audio' | 'recording' | 'sample' | 'midi' | 'score';
export interface SharedRights {
  kind: 'original' | 'licensed';
  credit: string;
  license: string;
  sourceUrl?: string;
  licenseUrl?: string;
}
export interface SharedResource {
  id: string;
  revision: number;
  file: string;
  format: SharedFormat;
  origin: SharedOrigin;
  title: LocalizedText;
  sizeBytes: number;
  sha256: string;
  rights: SharedRights;
}
export interface SharedCollection {
  id: string;
  title: LocalizedText;
  goal: LocalizedText;
  tags: string[];
  resources: SharedResource[];
}
export interface SharedCatalog {
  version: 1;
  revision: number;
  collections: SharedCollection[];
}

const record = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const id = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9][a-z0-9-]{1,79}$/.test(v);
const revision = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 1;
const nonempty = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= 1000;
const localized = (v: unknown): v is LocalizedText => record(v) && ['es', 'eu', 'en'].every((lang) => nonempty(v[lang]));
function httpsUrl(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && !u.username && !u.password;
  } catch { return false; }
}
const openLicenses: Record<string, string> = {
  'CC0 1.0': 'https://creativecommons.org/publicdomain/zero/1.0/',
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'Public Domain Mark 1.0': 'https://creativecommons.org/publicdomain/mark/1.0/',
};
function validRights(value: unknown): boolean {
  if (!record(value) || !nonempty(value.credit) || !nonempty(value.license)) return false;
  if (value.kind === 'original') return value.sourceUrl === undefined && value.licenseUrl === undefined;
  return value.kind === 'licensed' && httpsUrl(value.sourceUrl) &&
    typeof value.licenseUrl === 'string' && Object.hasOwn(openLicenses, value.license) &&
    openLicenses[value.license] === value.licenseUrl;
}
function validResource(value: unknown): value is SharedResource {
  if (!record(value) || !id(value.id) || !revision(value.revision) || !localized(value.title) ||
    !validRights(value.rights) || typeof value.sizeBytes !== 'number' ||
    !Number.isSafeInteger(value.sizeBytes) || value.sizeBytes <= 0 || value.sizeBytes > MAX_ASSET_BYTES ||
    typeof value.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(value.sha256)) return false;
  const format = value.format;
  const origin = value.origin;
  const isAudio = format === 'wav' || format === 'mp3' || format === 'ogg';
  if (!(isAudio && (origin === 'synthetic_audio' || origin === 'recording' || origin === 'sample')) &&
    !(format === 'mid' && origin === 'midi') && !(format === 'musicxml' && origin === 'score')) return false;
  return value.file === value.id + '-r' + value.revision + '.' + format;
}

/** All media paths are derived from validated filenames, never arbitrary URLs. */
export function parseSharedCatalog(raw: unknown): SharedCatalog {
  if (!record(raw) || raw.version !== 1 || !revision(raw.revision) || !Array.isArray(raw.collections) ||
      raw.collections.length === 0 || raw.collections.length > 2000) throw new Error('Invalid shared catalog');
  const ids = new Set<string>();
  const collectionIds = new Set<string>();
  for (const c of raw.collections) {
    if (!record(c) || !id(c.id) || collectionIds.has(c.id) || !localized(c.title) ||
      !localized(c.goal) || !Array.isArray(c.tags) || c.tags.length > 30 || !c.tags.every(id) ||
      !Array.isArray(c.resources) || !c.resources.length || c.resources.length > 100) throw new Error('Invalid collection');
    collectionIds.add(c.id);
    for (const r of c.resources) {
      if (!validResource(r) || ids.has(r.id)) throw new Error('Invalid or duplicate resource');
      ids.add(r.id);
    }
  }
  return raw as unknown as SharedCatalog;
}

async function boundedBytes(response: Response, maxBytes: number): Promise<ArrayBuffer> {
  if (!response.ok || response.redirected) throw new Error('Resource unavailable');
  const length = response.headers.get('content-length');
  if (length !== null && Number(length) > maxBytes) throw new Error('Resource too large');
  if (!response.body) {
    const result = await response.arrayBuffer();
    if (result.byteLength > maxBytes) throw new Error('Resource too large');
    return result;
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const next = await reader.read();
      if (next.done) break;
      total += next.value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error('Resource too large');
      }
      chunks.push(next.value);
    }
  } finally { reader.releaseLock(); }
  const output = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) { output.set(c, offset); offset += c.byteLength; }
  return output.buffer;
}

export async function loadSharedCatalog(signal?: AbortSignal, fetcher: typeof fetch = fetch): Promise<SharedCatalog> {
  const response = await fetcher(SHARED_LIBRARY_ROOT + 'catalog.json', {
    signal, credentials: 'omit', redirect: 'error', cache: 'no-cache',
  });
  const bytes = await boundedBytes(response, MAX_MANIFEST_BYTES);
  return parseSharedCatalog(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)));
}

export async function loadSharedResource(resource: SharedResource, signal?: AbortSignal, fetcher: typeof fetch = fetch): Promise<ArrayBuffer> {
  if (!validResource(resource)) throw new Error('Invalid resource');
  const response = await fetcher(SHARED_LIBRARY_ROOT + 'assets/' + resource.file, {
    signal, credentials: 'omit', redirect: 'error', cache: 'force-cache',
  });
  const bytes = await boundedBytes(response, resource.sizeBytes);
  if (bytes.byteLength !== resource.sizeBytes) throw new Error('Unexpected resource size');
  const hash = Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', bytes)),
    (n) => n.toString(16).padStart(2, '0')).join('');
  if (hash !== resource.sha256) throw new Error('Resource integrity failure');
  if (!validateMediaFile(resource.file, new Uint8Array(bytes)).valid) throw new Error('Invalid media format');
  return bytes;
}

export const sharedMime: Record<SharedFormat, string> = {
  wav: 'audio/wav', mp3: 'audio/mpeg', ogg: 'audio/ogg', mid: 'audio/midi', musicxml: 'application/vnd.recordare.musicxml+xml',
};
