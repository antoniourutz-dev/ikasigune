import { TRANSFER_KEY, normalizeTransfer, type TransferState } from './transferChecks';
import { profileStorageForRestore, profileStorage } from './localProfiles';
import { replaceStorage, type ReplaceResult } from './storageTransaction';
/**
 * IkasiGune Local Progress Backup & Restore Engine
 *
 * Enables students, families, and teachers to export and import their complete
 * campus progress (Ábaco Vivo, MusikaLab, Euskara Gunea, and Campus profile)
 * as a portable, validated JSON file — 100% client-side with zero external servers.
 */

import {
  type CampusLanguage,
  type CampusProfileStorage,
  isValidCampusAgeBand,
  isValidCampusLanguage,
} from './i18n';
import {
  normalizeAbacoProgress,
  normalizeMusikaProgress,
} from './studentAggregator';
import {
  normalizeSrsDeck,
  type SrsDeckState,
} from './srsEngine';
import { normalizeEuskaraProgress } from '../modules/euskara/logic/progressStore';
import { BIRA_TUTOR_KEY, normalizeTutor, readTutor, type TutorState } from '../modules/euskara/logic/biraTutor';
import { BIRA_REVIEW_KEY } from '../modules/euskara/logic/biraReviewStore';
import { KIMU_WEEK_KEY, normalizeWeek, type WeeklyState } from './kimuWeekly';
import { KIMU_DIRECTOR_KEY } from './kimuDirectorKeys';
import { getTodayDateKey } from './dateUtils';
import { STORAGE_KEYS } from './storageKeys';

export { STORAGE_KEYS };
export const BACKUP_FORMAT_ID = 'ikasigune-backup' as const;
export const BACKUP_SCHEMA_VERSION = 1 as const;
export const MAX_BACKUP_FILE_BYTES=5*1024*1024;

export interface IkasiGuneBackupV1 {
  format: typeof BACKUP_FORMAT_ID;
  version: typeof BACKUP_SCHEMA_VERSION;
  exportedAt: string;
  language: CampusLanguage;
  profile: CampusProfileStorage;
  lastSubject?: string;
  srs?: SrsDeckState;
  learning?: {biraTutor?:TutorState;weekly?:WeeklyState;transfer?:TransferState};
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
      errorCode: 'invalid_json' | 'invalid_format' | 'empty_backup';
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
    srs?: unknown;
    matematicas?: unknown;
    musica?: unknown;
    musikaPrefs?: unknown;
    euskara?: unknown;
    learning?: unknown;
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
  if (isPlainRecord(input.profile) && isValidCampusAgeBand(input.profile.ageBand)) {
    profile.ageBand = input.profile.ageBand;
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

  // Optional additive fields keep v1 backups readable. Never carry Bira's
  // memory without its subject or the weekly history without all three.
  if(isPlainRecord(input.learning)){
    const learning:NonNullable<IkasiGuneBackupV1['learning']>={};
    if(subjects.euskara&&isPlainRecord(input.learning.biraTutor))learning.biraTutor=normalizeTutor(input.learning.biraTutor);
    if(subjects.euskara&&subjects.matematicas&&subjects.musica&&isPlainRecord(input.learning.weekly))learning.weekly=normalizeWeek(input.learning.weekly,getTodayDateKey());
    if(isPlainRecord(input.learning.transfer)){
      const included=(['matematicas','musica','euskara'] as const).filter(subject=>subjects[subject]);
      const transfer=normalizeTransfer(input.learning.transfer,getTodayDateKey(),included);
      if(transfer.records.length)learning.transfer=transfer;
    }
    if(Object.keys(learning).length)backup.learning=learning;
  }
  if (typeof input.lastSubject === 'string' && input.lastSubject.trim()) {
    backup.lastSubject = input.lastSubject.trim();
  }
  if (isPlainRecord(input.srs)) {
    const normalizedSrs = normalizeSrsDeck(input.srs);
    if (Object.keys(normalizedSrs.cards).length > 0) {
      backup.srs = normalizedSrs;
    }
  }

  return backup;
}

/**
 * Pure parser and validator for imported JSON backup text.
 * Rejects malformed JSON, non-IkasiGune files, and empty backups safely.
 */
export function parseCampusBackupJson(rawText: string): BackupParseResult {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return { ok: false, errorCode: 'invalid_json' };
  }

  if(new TextEncoder().encode(rawText).byteLength>MAX_BACKUP_FILE_BYTES)return {ok:false,errorCode:'invalid_format'};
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
  for(const key of ['matematicas','musica','musikaPrefs','euskara']){
    if(Object.hasOwn(rawSubjects,key)&&!isPlainRecord(rawSubjects[key]))return {ok:false,errorCode:'invalid_format'};
  }
  for(const key of ['profile','srs','learning']){
    if(Object.hasOwn(parsed,key)&&!isPlainRecord(parsed[key]))return {ok:false,errorCode:'invalid_format'};
  }
  if(isPlainRecord(parsed.learning))for(const key of ['biraTutor','weekly','transfer']){
    if(Object.hasOwn(parsed.learning,key)&&!isPlainRecord(parsed.learning[key]))return {ok:false,errorCode:'invalid_format'};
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
      profile: {
        ...(profileName ? { displayName: profileName } : {}),
        ...(isPlainRecord(parsed.profile) && isValidCampusAgeBand(parsed.profile.ageBand)
          ? { ageBand: parsed.profile.ageBand }
          : {}),
      },
      lastSubject: parsed.lastSubject,
      srs: parsed.srs,
      matematicas: cleanSubjects.matematicas,
      musica: cleanSubjects.musica,
      musikaPrefs: cleanSubjects.musikaPrefs,
      euskara: cleanSubjects.euskara,
      learning:parsed.learning,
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
  const ls = profileStorage;
  return createCampusBackupPayload({
    language: ls.getItem(STORAGE_KEYS.campusLang),
    profile: safeParseJson(ls.getItem(STORAGE_KEYS.campusProfile)),
    lastSubject: ls.getItem(STORAGE_KEYS.lastSubject),
    srs: safeParseJson(ls.getItem(STORAGE_KEYS.srs)),
    matematicas: safeParseJson(ls.getItem(STORAGE_KEYS.abaco)),
    musica: safeParseJson(ls.getItem(STORAGE_KEYS.musika)),
    musikaPrefs: safeParseJson(ls.getItem(STORAGE_KEYS.musikaPrefs)),
    euskara: safeParseJson(ls.getItem(STORAGE_KEYS.euskara)),
    learning:{biraTutor:readTutor(),weekly:safeParseJson(ls.getItem(KIMU_WEEK_KEY)),transfer:safeParseJson(ls.getItem(TRANSFER_KEY))},
  });
}

/**
 * Browser helper: applies a validated backup safely to localStorage and notifies Campus & modules.
 */
export function applyCampusBackupToStorage(
  backup: IkasiGuneBackupV1,
  storageOverride?: Pick<Storage,'getItem'|'setItem'|'removeItem'>
): ReplaceResult {
  try{
    if(!storageOverride&&typeof window==='undefined')return {ok:false,reason:'read',rolledBack:true};
    // Bypass per-key progress notifications during replacement. Notify
    // only after the whole scoped restore succeeds; no account keys touched.
    const ls=storageOverride??profileStorageForRestore();
    const json=(value:unknown):string|null=>value===undefined||value===null?null:JSON.stringify(value)??null;
    const included=(['matematicas','musica','euskara'] as const).filter(subject=>backup.subjects[subject]);
    const transfer=normalizeTransfer(backup.learning?.transfer,getTodayDateKey(),included);
    const writes=new Map<string,string|null>([
      [STORAGE_KEYS.campusLang,backup.language],
      [STORAGE_KEYS.campusProfile,backup.profile.displayName||backup.profile.ageBand?json({...backup.profile,welcomeDone:true}):null],
      [STORAGE_KEYS.lastSubject,backup.lastSubject??null],
      [STORAGE_KEYS.srs,json(backup.srs)],
      [STORAGE_KEYS.abaco,json(backup.subjects.matematicas)],
      [STORAGE_KEYS.musika,json(backup.subjects.musica)],
      [STORAGE_KEYS.musikaPrefs,json(backup.subjects.musikaPrefs)],
      [STORAGE_KEYS.euskara,json(backup.subjects.euskara)],
      [BIRA_REVIEW_KEY,null],
      [BIRA_TUTOR_KEY,backup.subjects.euskara&&backup.learning?.biraTutor?json(normalizeTutor(backup.learning.biraTutor)):null],
      ['ikasigune_hoy_session_v1',null],
      [KIMU_DIRECTOR_KEY,null],
      [KIMU_WEEK_KEY,included.length===3&&backup.learning?.weekly?json(normalizeWeek(backup.learning.weekly,getTodayDateKey())):null],
      [TRANSFER_KEY,transfer.records.length?json(transfer):null],
    ]);
    const result=replaceStorage(ls,writes);
    if(!storageOverride&&typeof window!=='undefined'&&(result.ok||!result.rolledBack)){
      window.dispatchEvent(new Event('ikasigune:backup-restored'));
      window.dispatchEvent(new Event('ikasigune:prefs-changed'));
    }
    return result;
  }catch{return {ok:false,reason:'read',rolledBack:true};}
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
