import {
  CAMPUS_LANG_KEY,
  CAMPUS_LAST_SUBJECT_KEY,
  CAMPUS_PROFILE_KEY,
  MUSIKA_PREFS_KEY,
} from './i18n';

export const CAMPUS_SRS_STORAGE_KEY = 'ikasigune_srs_v1';

export const STORAGE_KEYS = {
  abaco: 'abaco_vivo_progress_v1',
  musika: 'musikalab_progress_v1',
  musikaPrefs: MUSIKA_PREFS_KEY,
  euskara: 'euskara_gunea_progress_v1',
  campusProfile: CAMPUS_PROFILE_KEY,
  campusLang: CAMPUS_LANG_KEY,
  lastSubject: CAMPUS_LAST_SUBJECT_KEY,
  srs: CAMPUS_SRS_STORAGE_KEY,
} as const;
