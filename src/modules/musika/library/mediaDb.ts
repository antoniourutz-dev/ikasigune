import { profileDbName } from '../../../campus/localProfiles';
import type { InstrumentManifestSchema, UploadedMediaKind } from './mediaValidators';

export type MediaCategory =
  | 'instrument_sample'
  | 'classical_recording'
  | 'classical_midi'
  | 'classical_score'
  | 'environmental'
  | 'educational';

export type AssociatedActivity =
  | 'instrument_bank'
  | 'classical_library'
  | 'listening_lab'
  | 'environmental_bank'
  | 'ear_training';

export interface MediaFragmentMarker {
  id: string;
  label: string;
  startSec: number;
  endSec: number;
}

export interface StoredMediaAsset {
  id: string;
  fileName: string;
  title: string;
  kind: UploadedMediaKind;
  format: 'wav' | 'mp3' | 'ogg' | 'midi' | 'musicxml';
  sizeBytes: number;
  contentHash: string;
  category: MediaCategory;
  tags: string[];
  author: string;
  sourceUrl: string;
  license: string;
  /** Optional linked ClassicalWork ID or EnvironmentalSound ID */
  linkedTargetId?: string;
  activities: AssociatedActivity[];
  fragments: MediaFragmentMarker[];
  published: boolean;
  createdAt: number;
  /** Raw binary content kept exclusively in IndexedDB (never inside app code or localStorage) */
  bytes: ArrayBuffer;
}

export interface StoredInstrumentManifest {
  id: string;
  manifest: InstrumentManifestSchema;
  published: boolean;
  createdAt: number;
}

const DB_NAME = 'musikalab-sound-library-v1';
const DB_VERSION = 1;
const ASSETS_STORE = 'media_assets';
const MANIFESTS_STORE = 'instrument_manifests';

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB no disponible en este navegador.'));
      return;
    }
    const req = indexedDB.open(profileDbName(DB_NAME), DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(ASSETS_STORE)) {
        const store = db.createObjectStore(ASSETS_STORE, { keyPath: 'id' });
        store.createIndex('contentHash', 'contentHash', { unique: false });
      }
      if (!db.objectStoreNames.contains(MANIFESTS_STORE)) {
        db.createObjectStore(MANIFESTS_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Error abriendo IndexedDB.'));
  });
}

export async function listMediaAssets(): Promise<StoredMediaAsset[]> {
  try {
    const db = await openMediaDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(ASSETS_STORE, 'readonly');
      const req = tx.objectStore(ASSETS_STORE).getAll();
      req.onsuccess = () => {
        const list = (req.result as StoredMediaAsset[]) ?? [];
        list.sort((a, b) => b.createdAt - a.createdAt);
        resolve(list);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveMediaAsset(asset: StoredMediaAsset): Promise<void> {
  const db = await openMediaDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(ASSETS_STORE, 'readwrite');
    tx.objectStore(ASSETS_STORE).put(asset);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteMediaAsset(id: string): Promise<void> {
  const db = await openMediaDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(ASSETS_STORE, 'readwrite');
    tx.objectStore(ASSETS_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function findDuplicateByHash(
  contentHash: string
): Promise<StoredMediaAsset | null> {
  const all = await listMediaAssets();
  return all.find((a) => a.contentHash === contentHash) ?? null;
}

export async function listInstrumentManifests(): Promise<StoredInstrumentManifest[]> {
  try {
    const db = await openMediaDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(MANIFESTS_STORE, 'readonly');
      const req = tx.objectStore(MANIFESTS_STORE).getAll();
      req.onsuccess = () => {
        const list = (req.result as StoredInstrumentManifest[]) ?? [];
        list.sort((a, b) => b.createdAt - a.createdAt);
        resolve(list);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveInstrumentManifest(
  entry: StoredInstrumentManifest
): Promise<void> {
  const db = await openMediaDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(MANIFESTS_STORE, 'readwrite');
    tx.objectStore(MANIFESTS_STORE).put(entry);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteInstrumentManifest(id: string): Promise<void> {
  const db = await openMediaDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(MANIFESTS_STORE, 'readwrite');
    tx.objectStore(MANIFESTS_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function formatBytesHuman(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
