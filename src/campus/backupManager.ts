import { isValidSubjectBackup } from './backupValidation';
/**
 * IkasiGune Local Progress Backup & Restore Engine
 *
 * Enables students, families, and teachers to export and import their complete
 * campus progress (Ábaco Vivo, MusikaLab, Euskara Gunea, and Campus profile)
 * as a portable, validated JSON file — 100% client-side with zero external servers.
 */

import {
  CAMPUS_LANG_KEY,
  CAMPUS_LAST_SUBJECT_KEY,
  CAMPUS_PROFILE_KEY,
  MUSIKA_PREFS_KEY,
  type CampusLanguage,
  type CampusProfileStorage,
  isValidCampusLanguage,
} from './i18n';
import {
  normalizeAbacoProgress,
  normalizeMusikaProgress,
} from './studentAggregator';
import { normalizeEuskaraProgress } from '../modules/euskara/logic/progressStore';

export const BACKUP_FORMAT_ID = 'ikasigune-backup' as const;
export const BACKUP_SCHEMA_VERSION = 1 as const;
export const MAX_BACKUP_CHARS = 2_000_000;
export const RESTORE_JOURNAL_KEY = 'ikasigune_restore_journal_v1';

export const STORAGE_KEYS = {
  abaco: 'abaco_vivo_progress_v1',
  musika: 'musikalab_progress_v1',
  musikaPrefs: MUSIKA_PREFS_KEY,
  euskara: 'euskara_gunea_progress_v1',
  campusProfile: CAMPUS_PROFILE_KEY,
  campusLang: CAMPUS_LANG_KEY,
  lastSubject: CAMPUS_LAST_SUBJECT_KEY,
} as const;

export interface IkasiGuneBackupV1 {
  format: typeof BACKUP_FORMAT_ID;
  version: typeof BACKUP_SCHEMA_VERSION;
  exportedAt: string;
  language: CampusLanguage;
  profile: CampusProfileStorage;
  lastSubject?: string;
  subjects: {
    matematicas?: Record<string, unknown>;
    musica?: Record<string, unknown>;
    musikaPrefs?: Record<string, unknown>;
    euskara?: Record<string, unknown>;
  };
}

export interface BackupInspectionSummary {
  subjectsIncluded: ('matematicas' | 'musica' | 'euskara')[];
  totalXpEstimate: number;
  displayName: string | null;
  exportedAt: string;
}

export type BackupParseResult =
  | {
      ok: true;
      backup: IkasiGuneBackupV1;
      summary: BackupInspectionSummary;
    }
  | {
      ok: false;
      errorCode: 'invalid_json' | 'invalid_format' | 'empty_backup' | 'too_large';
    };

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function safeParseJson(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Pure builder for a versioned IkasiGune backup object.
 */
export function createCampusBackupPayload(
  input: {
    language?: unknown;
    profile?: unknown;
    lastSubject?: unknown;
    matematicas?: unknown;
    musica?: unknown;
    musikaPrefs?: unknown;
    euskara?: unknown;
  },
  nowIso: string = new Date().toISOString()
): IkasiGuneBackupV1 {
  const language: CampusLanguage = isValidCampusLanguage(input.language)
    ? input.language
    : 'es';

  const profile: CampusProfileStorage = {};
  if (isPlainRecord(input.profile) && typeof input.profile.displayName === 'string') {
    const clean = input.profile.displayName.trim().slice(0, 32);
    if (clean) profile.displayName = clean;
  }

  const subjects: IkasiGuneBackupV1['subjects'] = {};
  if (isPlainRecord(input.matematicas)) subjects.matematicas = input.matematicas;
  if (isPlainRecord(input.musica)) subjects.musica = input.musica;
  if (isPlainRecord(input.musikaPrefs)) subjects.musikaPrefs = input.musikaPrefs;
  if (isPlainRecord(input.euskara)) subjects.euskara = input.euskara;

  const backup: IkasiGuneBackupV1 = {
    format: BACKUP_FORMAT_ID,
    version: BACKUP_SCHEMA_VERSION,
    exportedAt: nowIso,
    language,
    profile,
    subjects,
  };

  if (typeof input.lastSubject === 'string' && input.lastSubject.trim()) {
    backup.lastSubject = input.lastSubject.trim();
  }

  return backup;
}

/**
 * Pure parser and validator for imported JSON backup text.
 * Rejects malformed JSON, non-IkasiGune files, and empty backups safely.
 */
export function parseCampusBackupJson(rawText: string): BackupParseResult {
  if (typeof rawText === 'string' && (rawText.length > MAX_BACKUP_CHARS || new TextEncoder().encode(rawText).byteLength > MAX_BACKUP_CHARS)) return { ok: false, errorCode: 'too_large' };
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return { ok: false, errorCode: 'invalid_json' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, errorCode: 'invalid_json' };
  }

  if (!isPlainRecord(parsed)) {
    return { ok: false, errorCode: 'invalid_format' };
  }

  if (parsed.format !== BACKUP_FORMAT_ID || parsed.version !== BACKUP_SCHEMA_VERSION) {
    return { ok: false, errorCode: 'invalid_format' };
  }

  if (!isPlainRecord(parsed.subjects)) {
    return { ok: false, errorCode: 'invalid_format' };
  }

  const rawSubjects = parsed.subjects;
  if (['matematicas', 'musica', 'musikaPrefs', 'euskara'].some(
    (key) => key in rawSubjects && (!isPlainRecord(rawSubjects[key]) || !isValidSubjectBackup(key, rawSubjects[key]))
  )) return { ok: false, errorCode: 'invalid_format' };
  if (parsed.lastSubject !== undefined && !['matematicas', 'musica', 'euskara'].includes(String(parsed.lastSubject))) {
    return { ok: false, errorCode: 'invalid_format' };
  }
  const subjectsIncluded: ('matematicas' | 'musica' | 'euskara')[] = [];
  let totalXpEstimate = 0;

  const cleanSubjects: IkasiGuneBackupV1['subjects'] = {};

  if (isPlainRecord(rawSubjects.matematicas)) {
    const normalized = normalizeAbacoProgress(rawSubjects.matematicas);
    cleanSubjects.matematicas = normalized as unknown as Record<string, unknown>;
    subjectsIncluded.push('matematicas');
    totalXpEstimate += normalized.xp;
  }

  if (isPlainRecord(rawSubjects.musica)) {
    const normalized = normalizeMusikaProgress(rawSubjects.musica);
    cleanSubjects.musica = normalized as unknown as Record<string, unknown>;
    subjectsIncluded.push('musica');
    totalXpEstimate += normalized.xp;
  }

  if (isPlainRecord(rawSubjects.musikaPrefs)) {
    cleanSubjects.musikaPrefs = {
      language: isValidCampusLanguage(rawSubjects.musikaPrefs.language)
        ? rawSubjects.musikaPrefs.language
        : 'es',
      notation: rawSubjects.musikaPrefs.notation === 'anglo' ? 'anglo' : 'latin',
      theme: rawSubjects.musikaPrefs.theme === 'dark' ? 'dark' : 'light',
    };
  }

  if (isPlainRecord(rawSubjects.euskara)) {
    const normalized = normalizeEuskaraProgress(rawSubjects.euskara);
    cleanSubjects.euskara = normalized as unknown as Record<string, unknown>;
    subjectsIncluded.push('euskara');
    totalXpEstimate += normalized.xp;
  }

  const profileName =
    isPlainRecord(parsed.profile) && typeof parsed.profile.displayName === 'string'
      ? parsed.profile.displayName.trim().slice(0, 32) || null
      : null;

  if (subjectsIncluded.length === 0 && !profileName) {
    return { ok: false, errorCode: 'empty_backup' };
  }

  const backup = createCampusBackupPayload(
    {
      language: parsed.language,
      profile: profileName ? { displayName: profileName } : {},
      lastSubject: parsed.lastSubject,
      matematicas: cleanSubjects.matematicas,
      musica: cleanSubjects.musica,
      musikaPrefs: cleanSubjects.musikaPrefs,
      euskara: cleanSubjects.euskara,
    },
    typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString()
  );

  return {
    ok: true,
    backup,
    summary: {
      subjectsIncluded,
      totalXpEstimate,
      displayName: profileName,
      exportedAt: backup.exportedAt,
    },
  };
}

/**
 * Browser helper: reads all IkasiGune keys from localStorage into a backup payload.
 */
export function exportCampusBackupFromStorage(): IkasiGuneBackupV1 {
  if (typeof window === 'undefined') {
    return createCampusBackupPayload({});
  }
  const ls = window.localStorage;
  return createCampusBackupPayload({
    language: ls.getItem(STORAGE_KEYS.campusLang),
    profile: safeParseJson(ls.getItem(STORAGE_KEYS.campusProfile)),
    lastSubject: ls.getItem(STORAGE_KEYS.lastSubject),
    matematicas: safeParseJson(ls.getItem(STORAGE_KEYS.abaco)),
    musica: safeParseJson(ls.getItem(STORAGE_KEYS.musika)),
    musikaPrefs: safeParseJson(ls.getItem(STORAGE_KEYS.musikaPrefs)),
    euskara: safeParseJson(ls.getItem(STORAGE_KEYS.euskara)),
  });
}

/**
 * Browser helper: applies a validated backup safely to localStorage and notifies Campus & modules.
 */
export type RestoreResult = { ok: true } | {
  ok: false; errorCode: 'invalid_backup' | 'storage_unavailable' | 'write_failed' | 'recovery_required';
};
type RestoreStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** A durable undo journal prevents a failed/interrupted restore from becoming silent data loss.
 * localStorage is not transactional across tabs; recovery is attempted before app providers mount.
 */
export function recoverPendingRestore(storage?: RestoreStorage): RestoreResult {
  try {
    let ls: RestoreStorage;
    let raw: string | null;
    try {
      ls = storage ?? window.localStorage;
      raw = ls.getItem(RESTORE_JOURNAL_KEY);
    } catch { return { ok: false, errorCode: 'storage_unavailable' }; }
    if (!raw) return { ok: true };
    const before: unknown = JSON.parse(raw);
    if (!isPlainRecord(before) || Object.entries(before).some(([key, value]) =>
      !Object.values(STORAGE_KEYS).includes(key as typeof STORAGE_KEYS[keyof typeof STORAGE_KEYS])
      || (value !== null && typeof value !== 'string'))) {
      return { ok: false, errorCode: 'recovery_required' };
    }
    for (const [key, value] of Object.entries(before)) {
      if (ls.getItem(key) === value) continue;
      if (value === null) ls.removeItem(key); else ls.setItem(key, value as string);
      if (ls.getItem(key) !== value) return { ok: false, errorCode: 'recovery_required' };
    }
    ls.removeItem(RESTORE_JOURNAL_KEY);
    if (ls.getItem(RESTORE_JOURNAL_KEY) !== null) return { ok: false, errorCode: 'recovery_required' };
    return { ok: true };
  } catch { return { ok: false, errorCode: 'recovery_required' }; }
}

export function applyCampusBackupToStorage(backup: IkasiGuneBackupV1, storage?: RestoreStorage): RestoreResult {
  let ls: RestoreStorage;
  try { ls = storage ?? window.localStorage; }
  catch { return { ok: false, errorCode: 'storage_unavailable' }; }
  // Validate again at the mutation boundary, including callers other than the file picker.
  let parsed: BackupParseResult;
  try { parsed = parseCampusBackupJson(JSON.stringify(backup)); }
  catch { return { ok: false, errorCode: 'invalid_backup' }; }
  if (parsed.ok === false) return { ok: false, errorCode: 'invalid_backup' };
  const recovered = recoverPendingRestore(ls);
  if (!recovered.ok) return recovered;
  const clean = parsed.backup;
  const entries: [string, string | null][] = [
    [STORAGE_KEYS.campusLang, clean.language],
    [STORAGE_KEYS.campusProfile, JSON.stringify(clean.profile)],
    [STORAGE_KEYS.lastSubject, clean.lastSubject ?? null],
  ];
  for (const [field, key] of [
    ['matematicas', STORAGE_KEYS.abaco], ['musica', STORAGE_KEYS.musika],
    ['musikaPrefs', STORAGE_KEYS.musikaPrefs], ['euskara', STORAGE_KEYS.euskara],
  ] as const) {
    if (clean.subjects[field]) entries.push([key, JSON.stringify(clean.subjects[field])]);
  }
  // Absent subjects are deliberately preserved. Profile and preference scope is explicit in the preview.
  try {
    const before = Object.fromEntries(entries.map(([key]) => [key, ls.getItem(key)]));
    const journal = JSON.stringify(before);
    ls.setItem(RESTORE_JOURNAL_KEY, journal);
    if (ls.getItem(RESTORE_JOURNAL_KEY) !== journal) return { ok: false, errorCode: 'storage_unavailable' };
  } catch { return { ok: false, errorCode: 'storage_unavailable' }; }
  try {
    for (const [key, value] of entries) {
      if (value === null) ls.removeItem(key); else ls.setItem(key, value);
      if (ls.getItem(key) !== value) throw new Error('Storage readback failed');
    }
    ls.removeItem(RESTORE_JOURNAL_KEY);
    if (ls.getItem(RESTORE_JOURNAL_KEY) !== null) throw new Error('Journal commit failed');
  } catch {
    const rollback = recoverPendingRestore(ls);
    return { ok: false, errorCode: rollback.ok ? 'write_failed' : 'recovery_required' };
  }
  // Notifications are emitted only after commit. Injected storage is used by isolated tests.
  if (!storage && typeof window !== 'undefined') {
    window.dispatchEvent(new Event('ikasigune:backup-restored'));
    window.dispatchEvent(new Event('ikasigune:prefs-changed'));
  }
  return { ok: true };
}

/**
 * Browser helper: triggers download of a clean JSON backup file.
 */
export function downloadCampusBackupFile(backup: IkasiGuneBackupV1, dateKey: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const json = JSON.stringify(backup, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `ikasigune-backup-${dateKey}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
