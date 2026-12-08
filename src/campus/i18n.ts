import { profileStorage } from './localProfiles';
/**
 * Trilingual Campus I18n & Language Preference Sync
 *
 * Supports ES, EU, and EN across the IkasiGune Campus shell, Home, and Student Panel.
 * Synchronizes language cleanly with MusikaLab's existing `musikalab_prefs_v1` storage
 * without altering any progress records.
 */

export type CampusLanguage = 'es' | 'eu' | 'en';
export type CampusTheme = 'light' | 'dark';

export const CAMPUS_LANG_KEY = 'ikasigune_lang_v1';
export const CAMPUS_THEME_KEY = 'ikasigune_theme_v1';
export const MUSIKA_PREFS_KEY = 'musikalab_prefs_v1';
export const CAMPUS_PROFILE_KEY = 'ikasigune_profile_v1';
export const CAMPUS_LAST_SUBJECT_KEY = 'ikasigune_last_subject_v1';

/** Age band chosen once on the campus; each module maps it to its own levels. */
export type CampusAgeBand = '8-10' | '11-13' | '14+';

export interface CampusProfileStorage {
  displayName?: string;
  ageBand?: CampusAgeBand;
  /** The campus welcome was completed or skipped. */
  welcomeDone?: boolean;
}

export function isValidCampusAgeBand(value: unknown): value is CampusAgeBand {
  return value === '8-10' || value === '11-13' || value === '14+';
}

export function isValidCampusLanguage(value: unknown): value is CampusLanguage {
  return value === 'es' || value === 'eu' || value === 'en';
}

export function loadCampusTheme(): CampusTheme {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored = profileStorage.getItem(CAMPUS_THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
    const musikaRaw = profileStorage.getItem(MUSIKA_PREFS_KEY);
    if (musikaRaw) {
      const parsed = JSON.parse(musikaRaw) as { theme?: unknown };
      if (parsed.theme === 'dark' || parsed.theme === 'light') return parsed.theme;
    }
  } catch {
    // Storage unavailable
  }
  return 'light';
}

export function saveCampusTheme(theme: CampusTheme): void {
  if (typeof window === 'undefined') return;
  try {
    profileStorage.setItem(CAMPUS_THEME_KEY, theme);
    const musikaRaw = profileStorage.getItem(MUSIKA_PREFS_KEY);
    const parsed = musikaRaw ? (JSON.parse(musikaRaw) as Record<string, unknown>) : {};
    const nextPrefs = {
      language: isValidCampusLanguage(parsed.language) ? parsed.language : loadCampusLanguage(),
      notation: parsed.notation === 'anglo' ? 'anglo' : 'latin',
      ...parsed,
      theme,
    };
    profileStorage.setItem(MUSIKA_PREFS_KEY, JSON.stringify(nextPrefs));
    window.dispatchEvent(new Event('ikasigune:prefs-changed'));
  } catch {
    // Ignore storage quota/privacy failures
  }
}

export function loadCampusLanguage(): CampusLanguage {
  if (typeof window === 'undefined') return 'es';
  try {
    const stored = profileStorage.getItem(CAMPUS_LANG_KEY);
    if (isValidCampusLanguage(stored)) return stored;

    const musikaRaw = profileStorage.getItem(MUSIKA_PREFS_KEY);
    if (musikaRaw) {
      const parsed = JSON.parse(musikaRaw) as { language?: unknown };
      if (isValidCampusLanguage(parsed.language)) return parsed.language;
    }
  } catch {
    // Storage unavailable
  }
  return 'es';
}

/** Fired on window whenever the campus language changes, so mounted subjects follow it. */
export const CAMPUS_LANGUAGE_EVENT = 'ikasigune:language';

export function saveCampusLanguage(lang: CampusLanguage): void {
  if (typeof window === 'undefined') return;
  let previous: string | null = null;
  try {
    previous = profileStorage.getItem(CAMPUS_LANG_KEY);
  } catch {
    // Storage unavailable
  }
  try {
    profileStorage.setItem(CAMPUS_LANG_KEY, lang);
    // Keep MusikaLab's language preference in sync without overwriting notation or theme
    const musikaRaw = profileStorage.getItem(MUSIKA_PREFS_KEY);
    const parsed = musikaRaw ? (JSON.parse(musikaRaw) as Record<string, unknown>) : {};
    const nextPrefs = {
      notation: parsed.notation === 'anglo' ? 'anglo' : 'latin',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      ...parsed,
      language: lang,
    };
    profileStorage.setItem(MUSIKA_PREFS_KEY, JSON.stringify(nextPrefs));
  } catch {
    // Ignore quota / privacy mode failures
  }
  document.documentElement.lang = lang;
  if (previous !== lang) {
    window.dispatchEvent(new CustomEvent<CampusLanguage>(CAMPUS_LANGUAGE_EVENT, { detail: lang }));
  }
}

export function loadCampusProfile(): CampusProfileStorage {
  if (typeof window === 'undefined') return {};
  try {
    const raw = profileStorage.getItem(CAMPUS_PROFILE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<CampusProfileStorage>;
    const displayName =
      typeof parsed.displayName === 'string' && parsed.displayName.trim()
        ? parsed.displayName.trim()
        : undefined;
    return {
      displayName,
      ageBand: isValidCampusAgeBand(parsed.ageBand) ? parsed.ageBand : undefined,
      // Profiles saved before the welcome existed already had a name.
      welcomeDone: parsed.welcomeDone === true || Boolean(displayName),
    };
  } catch {
    return {};
  }
}

/**
 * Updates the student's display name in the campus profile and gently mirrors it
 * into existing subject stores ONLY if they already exist or on update,
 * strictly preserving every other field of both apps' progress records.
 */
export function saveStudentDisplayName(rawName: string): string {
  const clean = rawName.trim().slice(0, 32);
  if (typeof window === 'undefined' || !clean) return clean;
  try {
    profileStorage.setItem(
      CAMPUS_PROFILE_KEY,
      JSON.stringify({ ...loadCampusProfile(), displayName: clean, welcomeDone: true })
    );

    const abacoRaw = profileStorage.getItem('abaco_vivo_progress_v1');
    if (abacoRaw) {
      const parsed = JSON.parse(abacoRaw) as Record<string, unknown>;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        profileStorage.setItem(
          'abaco_vivo_progress_v1',
          JSON.stringify({ ...parsed, studentName: clean })
        );
      }
    }

    const musikaRaw = profileStorage.getItem('musikalab_progress_v1');
    if (musikaRaw) {
      const parsed = JSON.parse(musikaRaw) as Record<string, unknown>;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        profileStorage.setItem(
          'musikalab_progress_v1',
          JSON.stringify({ ...parsed, displayName: clean })
        );
      }
    }

    const euskaraRaw = profileStorage.getItem('euskara_gunea_progress_v1');
    if (euskaraRaw) {
      const parsed = JSON.parse(euskaraRaw) as Record<string, unknown>;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        profileStorage.setItem(
          'euskara_gunea_progress_v1',
          JSON.stringify({ ...parsed, studentName: clean })
        );
      }
    }
  } catch {
    // Ignore storage quota errors
  }
  return clean;
}

/**
 * Saves the shared campus profile (the single place where name and age are asked).
 * The name is mirrored into each subject's progress through saveStudentDisplayName.
 */
export function saveCampusProfile(update: {
  displayName?: string;
  ageBand?: CampusAgeBand;
  welcomeDone?: boolean;
}): CampusProfileStorage {
  if (typeof window === 'undefined') return {};
  if (update.displayName !== undefined && update.displayName.trim()) {
    saveStudentDisplayName(update.displayName);
  }
  try {
    const next: CampusProfileStorage = { ...loadCampusProfile() };
    if (update.ageBand !== undefined) next.ageBand = update.ageBand;
    if (update.welcomeDone !== undefined) next.welcomeDone = update.welcomeDone;
    profileStorage.setItem(CAMPUS_PROFILE_KEY, JSON.stringify(next));
    return next;
  } catch {
    return loadCampusProfile();
  }
}

export interface CampusCopy {
  nav: {
    home: string;
    math: string;
    music: string;
    euskara: string;
    arena: string;
    studentPanel: string;
    openPanelCta: string;
    resumePrefix: string;
    campusNavLabel: string;
  };
  titles: {
    home: string;
    panel: string;
    arena: string;
    matematicas: string;
    musica: string;
    euskara: string;
  };
  home: {
    eyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    primaryCtaExplore: string;
    primaryCtaResume: string;
    secondaryCtaPanel: string;
    campusCaption: string;
    statsTotalXp: string;
    statsRank: string;
    statsStreak: string;
    statsMissions: string;
    statsAchievements: string;
    daysUnit: string;
    subjectsKicker: string;
    subjectsTitle: string;
    subjectsCount: string;
    enterPrefix: string;
    levelLabel: string;
    languagesLabel: string;
    dailyPending: string;
    dailyDone: string;
    roadmapKicker: string;
    roadmapTitle: string;
    plannedStatus: string;
    plannedTitle: string;
    plannedDescription: string;
    plannedNote: string;
    studentBannerTitle: string;
    studentBannerBody: string;
    studentBannerAction: string;
    dailyCircuitKicker: string;
    dailyCircuitTitle: string;
    dailyCircuitAllDone: string;
    dailyCircuitCta: string;
    dailyCircuitDoneCta: string;
    quickSearchCta: string;
    companionsLabel: string;
  };
  search: {
    openLabel: string;
    title: string;
    placeholder: string;
    allSubjects: string;
    empty: string;
    closeLabel: string;
    resultsCount: string;
    kindDaily: string;
    kindLab: string;
    kindGame: string;
    kindWorld: string;
    kindCourse: string;
  };
  panel: {
    kicker: string;
    title: string;
    subtitle: string;
    editNameLabel: string;
    editNamePlaceholder: string;
    saveName: string;
    savedName: string;
    changeName: string;
    campusRankLabel: string;
    nextRankXp: string;
    totalXpLabel: string;
    bestStreakLabel: string;
    missionsTodayLabel: string;
    achievementsLabel: string;
    missionsSectionTitle: string;
    missionsSectionSub: string;
    missionDoneLabel: string;
    missionPendingLabel: string;
    missionGoCta: string;
    subjectsSectionTitle: string;
    subjectsSectionSub: string;
    openSubjectCta: string;
    achievementsSectionTitle: string;
    achievementsSectionSub: string;
    filterAll: string;
    filterUnlocked: string;
    unlockedStatus: string;
    lockedStatus: string;
    recentSectionTitle: string;
    recentSectionSub: string;
    recentEmpty: string;
    storageNoticeTitle: string;
    storageNoticeBody: string;
    defaultStudentName: string;
    weeklyTitle: string;
    weeklySub: string;
    weeklyEmpty: string;
    weeklyToday: string;
    weeklySessionsUnit: string;
    balanceTitle: string;
    balanceSub: string;
    balanceEmpty: string;
    companionsTitle: string;
    backupExportCta: string;
    backupImportCta: string;
    backupPrintCta: string;
    backupExportedMsg: string;
    backupImportedMsg: string;
    backupErrorInvalidJson: string;
    backupErrorInvalidFormat: string;
    backupErrorEmpty: string;
  };
  footer: {
    tagline: string;
    languageLabel: string;
    localStorageNote: string;
  };
  loading: {
    subject: string;
  };
  a11y: {
    skipToContent: string;
  };
  welcome: {
    kicker: string;
    title: string;
    body: string;
    nameLabel: string;
    namePlaceholder: string;
    ageLabel: string;
    ageOptions: Record<CampusAgeBand, string>;
    save: string;
    skip: string;
  };
}

export const CAMPUS_COPY: Record<CampusLanguage, CampusCopy> = {
  es: {
    nav: {
      home: 'Campus',
      math: 'Matemáticas',
      music: 'Música',
      euskara: 'Euskara',
      arena: 'Arena',
      studentPanel: 'Mi panel',
      openPanelCta: 'Mi panel',
      resumePrefix: 'Volver a',
      campusNavLabel: 'Navegación principal de IkasiGune',
    },
    titles: {
      home: 'IkasiGune | Campus de aprendizaje',
      panel: 'Mi panel | IkasiGune',
      arena: 'IkasiGune Arena | IkasiGune',
      matematicas: 'Ábaco Vivo · Matemáticas | IkasiGune',
      musica: 'MusikaLab · Música | IkasiGune',
      euskara: 'Euskara Gunea · Euskara | IkasiGune',
    },
    home: {
      eyebrow: 'Para chicas y chicos de 8 a 14 años',
      heroTitle: 'Matemáticas, música y euskera jugando, a tu ritmo.',
      heroSubtitle:
        'Retos cortos, laboratorios visuales y aventuras ilustradas para practicar cada día en casa o en clase. Pensado para familias y centros de modelo D: el progreso se guarda en este dispositivo, sin cuentas ni anuncios.',
      primaryCtaExplore: 'Explorar asignaturas',
      primaryCtaResume: 'Seguir en',
      secondaryCtaPanel: 'Abrir mi panel',
      campusCaption: 'Tres aulas: Ábaco Vivo (matemáticas), MusikaLab (música) y Euskara Gunea (euskera)',
      statsTotalXp: 'Experiencia total',
      statsRank: 'Rango del campus',
      statsStreak: 'Racha activa',
      statsMissions: 'Misiones de hoy',
      statsAchievements: 'Logros',
      daysUnit: 'días',
      subjectsKicker: 'Aulas del campus',
      subjectsTitle: 'Elige tu asignatura de hoy',
      subjectsCount: '3 aulas activas',
      enterPrefix: 'Entrar en',
      levelLabel: 'Nivel',
      languagesLabel: 'Idiomas',
      dailyPending: 'Reto de hoy pendiente',
      dailyDone: 'Reto de hoy completado',
      roadmapKicker: 'Campus modular',
      roadmapTitle: 'Un espacio preparado para crecer',
      plannedStatus: 'En preparación',
      plannedTitle: 'Zientzia Gunea · Próxima asignatura',
      plannedDescription:
        'Experimentos interactivos de ciencias naturales, ecosistemas y método científico. Todavía no está disponible.',
      plannedNote: 'La arquitectura modular permite incorporar nuevas áreas sin alterar tu progreso actual.',
      studentBannerTitle: 'Familias y docentes: todo el progreso en un panel',
      studentBannerBody:
        'Consulta la experiencia, las misiones diarias y los logros de cada aula, exporta una copia o imprime el boletín para compartirlo.',
      studentBannerAction: 'Ir al panel del alumno',
      dailyCircuitKicker: 'Plan de hoy',
      dailyCircuitTitle: 'Circuito diario del campus',
      dailyCircuitAllDone: '¡Has completado las 3 misiones diarias de hoy!',
      dailyCircuitCta: 'Ir al reto',
      dailyCircuitDoneCta: 'Repasar',
      quickSearchCta: 'Buscar actividad',
      companionsLabel: 'Tus compañeros activos',
    },
    search: {
      openLabel: 'Buscar en el campus',
      title: 'Explorador rápido de IkasiGune',
      placeholder: 'Busca laboratorios, piano, fracciones, C1, bertsolaritza, juegos…',
      allSubjects: 'Todo el campus',
      empty: 'No encontramos actividades con esa búsqueda. Prueba con «fracciones», «piano», «ritmo» o «C1».',
      closeLabel: 'Cerrar buscador',
      resultsCount: 'actividades',
      kindDaily: 'Reto diario',
      kindLab: 'Laboratorio',
      kindGame: 'Juego',
      kindWorld: 'Mundo',
      kindCourse: 'Ruta / Curso',
    },
    panel: {
      kicker: 'Panel del alumno',
      title: 'Tu cuaderno de progreso',
      subtitle:
        'Resumen en tiempo real de tu experiencia, misiones diarias y logros en las aulas activas de IkasiGune.',
      editNameLabel: 'Nombre del estudiante',
      editNamePlaceholder: 'Tu nombre o apodo',
      saveName: 'Guardar',
      savedName: 'Guardado',
      changeName: 'Editar nombre',
      campusRankLabel: 'Rango en IkasiGune',
      nextRankXp: 'XP para el siguiente rango',
      totalXpLabel: 'XP acumulados',
      bestStreakLabel: 'Mejor racha',
      missionsTodayLabel: 'Misiones de hoy',
      achievementsLabel: 'Logros conseguidos',
      missionsSectionTitle: 'Misiones de hoy',
      missionsSectionSub: 'Retos diarios reales de cada asignatura. Completa uno para encender tu racha.',
      missionDoneLabel: 'Completada hoy',
      missionPendingLabel: 'Disponible hoy',
      missionGoCta: 'Ir al reto',
      subjectsSectionTitle: 'Progreso por asignatura',
      subjectsSectionSub: 'Cada mundo conserva sus propias reglas de nivel, puntuación y contenido.',
      openSubjectCta: 'Continuar',
      achievementsSectionTitle: 'Logros del campus',
      achievementsSectionSub: 'Insignias calculadas a partir de tu actividad real en Matemáticas, Música y Euskara.',
      filterAll: 'Todos',
      filterUnlocked: 'Desbloqueados',
      unlockedStatus: 'Desbloqueado',
      lockedStatus: 'En progreso',
      recentSectionTitle: 'Actividad reciente',
      recentSectionSub: 'Últimas sesiones, retos diarios y partidas registradas en este navegador.',
      recentEmpty:
        'Todavía no hay sesiones registradas. Entra en Matemáticas, Música o Euskara y completa tu primer reto.',
      storageNoticeTitle: 'Copia de seguridad e informe',
      storageNoticeBody:
        'Tu progreso de Ábaco Vivo, MusikaLab y Euskara Gunea se guarda localmente. Exporta una copia JSON para llevarlo a otro ordenador o tableta, o imprime tu boletín.',
      defaultStudentName: 'Estudiante',
      weeklyTitle: 'Actividad de los últimos 7 días',
      weeklySub: 'Sesiones y retos diarios registrados en las tres aulas.',
      weeklyEmpty: 'Completa hoy tu primer reto para empezar a iluminar tu semana.',
      weeklyToday: 'Hoy',
      weeklySessionsUnit: 'sesiones',
      balanceTitle: 'Equilibrio del campus',
      balanceSub: 'Distribución real de tu experiencia acumulada por asignatura.',
      balanceEmpty: 'Tu distribución por materias aparecerá aquí en cuanto sumes tus primeros XP.',
      companionsTitle: 'Compañeros activos',
      backupExportCta: 'Exportar copia (.json)',
      backupImportCta: 'Importar copia',
      backupPrintCta: 'Imprimir boletín',
      backupExportedMsg: 'Copia de seguridad descargada correctamente.',
      backupImportedMsg: 'Progreso restaurado correctamente desde tu copia de seguridad.',
      backupErrorInvalidJson: 'El archivo seleccionado no es un JSON válido.',
      backupErrorInvalidFormat: 'Este archivo no corresponde a una copia de seguridad de IkasiGune.',
      backupErrorEmpty: 'La copia de seguridad no contiene datos de progreso para restaurar.',
    },
    footer: {
      tagline: 'IkasiGune · Aprender jugando, de 8 a 14 años',
      languageLabel: 'Idioma del campus',
      localStorageNote: 'Progreso local por asignatura',
    },
    loading: {
      subject: 'Abriendo aula…',
    },
    a11y: {
      skipToContent: 'Saltar al contenido',
    },
    welcome: {
      kicker: 'Bienvenida',
      title: '¡Hola! Antes de empezar, cuéntanos un poco sobre ti',
      body: 'Te lo preguntamos una sola vez y lo usan las tres aulas. Se guarda solo en este dispositivo.',
      nameLabel: 'Tu nombre o apodo',
      namePlaceholder: 'Ej. Ane, Jon, Irati…',
      ageLabel: '¿Cuántos años tienes?',
      ageOptions: { '8-10': '8–10 años', '11-13': '11–13 años', '14+': '14 años o más' },
      save: 'Empezar',
      skip: 'Ahora no',
    },
  },
  eu: {
    nav: {
      home: 'Kanpusa',
      math: 'Matematika',
      music: 'Musika',
      euskara: 'Euskara',
      arena: 'Arena',
      studentPanel: 'Nire panela',
      openPanelCta: 'Nire panela',
      resumePrefix: 'Itzuli hona:',
      campusNavLabel: 'IkasiGune nabigazio nagusia',
    },
    titles: {
      home: 'IkasiGune | Ikaskuntza-kanpusa',
      panel: 'Nire panela | IkasiGune',
      arena: 'IkasiGune Arena | IkasiGune',
      matematicas: 'Ábaco Vivo · Matematika | IkasiGune',
      musica: 'MusikaLab · Musika | IkasiGune',
      euskara: 'Euskara Gunea · Euskara | IkasiGune',
    },
    home: {
      eyebrow: '8 eta 14 urte bitarteko neska-mutilentzat',
      heroTitle: 'Matematika, musika eta euskara jolasean, zure erritmoan.',
      heroSubtitle:
        'Erronka laburrak, laborategi bisualak eta abentura irudidunak, egunero etxean edo ikasgelan praktikatzeko. Familientzat eta D ereduko ikastetxeentzat pentsatua: aurrerapena gailu honetan gordetzen da, konturik eta iragarkirik gabe.',
      primaryCtaExplore: 'Ikasgaiak arakatu',
      primaryCtaResume: 'Jarraitu hemen:',
      secondaryCtaPanel: 'Nire panela ireki',
      campusCaption: 'Hiru gela: Ábaco Vivo (matematika), MusikaLab (musika) eta Euskara Gunea (euskara)',
      statsTotalXp: 'Esperientzia osoa',
      statsRank: 'Kanpus-maila',
      statsStreak: 'Bolada aktiboa',
      statsMissions: 'Gaurko misioak',
      statsAchievements: 'Lorpenak',
      daysUnit: 'egun',
      subjectsKicker: 'Kanpuseko gelak',
      subjectsTitle: 'Aukeratu gaurko ikasgaia',
      subjectsCount: '3 gela aktibo',
      enterPrefix: 'Sartu:',
      levelLabel: 'Maila',
      languagesLabel: 'Hizkuntzak',
      dailyPending: 'Gaurko erronka egiteko',
      dailyDone: 'Gaurko erronka osatuta',
      roadmapKicker: 'Kanpus modularra',
      roadmapTitle: 'Hazteko prest dagoen gunea',
      plannedStatus: 'Prestatzen',
      plannedTitle: 'Zientzia Gunea · Hurrengo ikasgaia',
      plannedDescription:
        'Natura, ekosistemak eta metodo zientifikoko esperimentu interaktiboak. Oraindik ez dago erabilgarri.',
      plannedNote: 'Arkitektura modularrak arlo berriak gehitzeko aukera ematen du zure aurrerapena aldatu gabe.',
      studentBannerTitle: 'Familiak eta irakasleak: aurrerapen guztia panel bakarrean',
      studentBannerBody:
        'Ikusi gela bakoitzeko esperientzia, eguneroko misioak eta lorpenak, esportatu kopia bat edo inprimatu buletina partekatzeko.',
      studentBannerAction: 'Ikaslearen panelera joan',
      dailyCircuitKicker: 'Gaurko plana',
      dailyCircuitTitle: 'Kanpuseko eguneroko zirkuitua',
      dailyCircuitAllDone: 'Gaurko 3 eguneroko misioak osatu dituzu!',
      dailyCircuitCta: 'Erronkara joan',
      dailyCircuitDoneCta: 'Berrikusi',
      quickSearchCta: 'Jarduera bilatu',
      companionsLabel: 'Zure bidailagun aktiboak',
    },
    search: {
      openLabel: 'Kanpusean bilatu',
      title: 'IkasiGune bilatzaile azkarra',
      placeholder: 'Bilatu laborategiak, pianoa, zatikiak, C1, bertsolaritza, jolasak…',
      allSubjects: 'Kanpus osoa',
      empty: 'Ez da jarduerarik aurkitu. Probatu «zatikiak», «pianoa», «erritmoa» edo «C1» hitzekin.',
      closeLabel: 'Bilatzailea itxi',
      resultsCount: 'jarduera',
      kindDaily: 'Eguneko erronka',
      kindLab: 'Laborategia',
      kindGame: 'Jolasa',
      kindWorld: 'Mundua',
      kindCourse: 'Ibilbidea',
    },
    panel: {
      kicker: 'Ikaslearen panela',
      title: 'Zure aurrerapen-koadernoa',
      subtitle:
        'IkasiGuneko gela aktiboetan lortutako esperientziaren, eguneroko misioen eta lorpenen laburpen erreala.',
      editNameLabel: 'Ikaslearen izena',
      editNamePlaceholder: 'Zure izena edo ezizena',
      saveName: 'Gorde',
      savedName: 'Gordeta',
      changeName: 'Izena editatu',
      campusRankLabel: 'IkasiGune maila',
      nextRankXp: 'XP hurrengo mailarako',
      totalXpLabel: 'Pilatutako XP',
      bestStreakLabel: 'Bolada onena',
      missionsTodayLabel: 'Gaurko misioak',
      achievementsLabel: 'Lortutako lorpenak',
      missionsSectionTitle: 'Gaurko misioak',
      missionsSectionSub: 'Ikasgai bakoitzeko benetako eguneroko erronkak. Osatu bat zure bolada pizteko.',
      missionDoneLabel: 'Gaur osatuta',
      missionPendingLabel: 'Gaur erabilgarri',
      missionGoCta: 'Erronkara joan',
      subjectsSectionTitle: 'Aurrerapena ikasgaika',
      subjectsSectionSub: 'Mundu bakoitzak bere maila-arauak, puntuazioa eta edukia mantentzen ditu.',
      openSubjectCta: 'Jarraitu',
      achievementsSectionTitle: 'Kanpuseko lorpenak',
      achievementsSectionSub: 'Matematikan, Musikan eta Euskaran egindako benetako jardueratik kalkulatutako dominak.',
      filterAll: 'Guztiak',
      filterUnlocked: 'Desblokeatuak',
      unlockedStatus: 'Desblokeatuta',
      lockedStatus: 'Abian',
      recentSectionTitle: 'Azken jarduera',
      recentSectionSub: 'Nabigatzaile honetan erregistratutako azken saioak, erronkak eta partidak.',
      recentEmpty:
        'Oraindik ez dago saiorik erregistratuta. Sartu Matematikan, Musikan edo Euskaran eta osatu lehen erronka.',
      storageNoticeTitle: 'Segurtasun-kopia eta txostena',
      storageNoticeBody:
        'Ábaco Vivo, MusikaLab eta Euskara Guneko aurrerapena lokalean gordetzen da. Esportatu JSON kopia beste gailu batera eramateko edo inprimatu zure txostena.',
      defaultStudentName: 'Ikaslea',
      weeklyTitle: 'Azken 7 egunetako jarduera',
      weeklySub: 'Hiru geletan erregistratutako saioak eta eguneroko erronkak.',
      weeklyEmpty: 'Osatu gaur zure lehen erronka astea argitzen hasteko.',
      weeklyToday: 'Gaur',
      weeklySessionsUnit: 'saio',
      balanceTitle: 'Kanpusaren oreka',
      balanceSub: 'Ikasgai bakoitzean pilatutako esperientziaren banaketa erreala.',
      balanceEmpty: 'Zure lehen XPak lortzean ikusiko duzu ikasgaien arteko oreka hemen.',
      companionsTitle: 'Bidailagun aktiboak',
      backupExportCta: 'Kopia esportatu (.json)',
      backupImportCta: 'Kopia inportatu',
      backupPrintCta: 'Txostena inprimatu',
      backupExportedMsg: 'Segurtasun-kopia behar bezala deskargatu da.',
      backupImportedMsg: 'Aurrerapena behar bezala berreskuratu da segurtasun-kopiatik.',
      backupErrorInvalidJson: 'Aukeratutako fitxategia ez da baliozko JSON bat.',
      backupErrorInvalidFormat: 'Fitxategi hau ez da IkasiGuneko segurtasun-kopia bat.',
      backupErrorEmpty: 'Segurtasun-kopiak ez du berreskuratzeko aurrerapen-daturik.',
    },
    footer: {
      tagline: 'IkasiGune · Jolasean ikasi, 8 eta 14 urte bitartean',
      languageLabel: 'Kanpusaren hizkuntza',
      localStorageNote: 'Tokiko aurrerapena ikasgaika',
    },
    loading: {
      subject: 'Gela irekitzen…',
    },
    a11y: {
      skipToContent: 'Joan edukira',
    },
    welcome: {
      kicker: 'Ongi etorri',
      title: 'Kaixo! Hasi aurretik, kontatu apur bat zuri buruz',
      body: 'Behin bakarrik galdetzen dugu eta hiru gelek erabiltzen dute. Gailu honetan bakarrik gordetzen da.',
      nameLabel: 'Zure izena edo ezizena',
      namePlaceholder: 'Adib. Ane, Jon, Irati…',
      ageLabel: 'Zenbat urte dituzu?',
      ageOptions: { '8-10': '8–10 urte', '11-13': '11–13 urte', '14+': '14 urte edo gehiago' },
      save: 'Hasi',
      skip: 'Orain ez',
    },
  },
  en: {
    nav: {
      home: 'Campus',
      math: 'Mathematics',
      music: 'Music',
      euskara: 'Basque',
      arena: 'Arena',
      studentPanel: 'My panel',
      openPanelCta: 'My panel',
      resumePrefix: 'Back to',
      campusNavLabel: 'IkasiGune primary navigation',
    },
    titles: {
      home: 'IkasiGune | Learning Campus',
      panel: 'Student Panel | IkasiGune',
      arena: 'IkasiGune Arena | IkasiGune',
      matematicas: 'Ábaco Vivo · Mathematics | IkasiGune',
      musica: 'MusikaLab · Music | IkasiGune',
      euskara: 'Euskara Gunea · Basque | IkasiGune',
    },
    home: {
      eyebrow: 'For kids aged 8 to 14',
      heroTitle: 'Maths, music and Basque through play, at your own pace.',
      heroSubtitle:
        'Short challenges, visual labs and illustrated adventures to practise every day at home or in class. Designed for families and Basque-medium (model D) schools: progress stays on this device, with no accounts and no ads.',
      primaryCtaExplore: 'Explore subjects',
      primaryCtaResume: 'Continue in',
      secondaryCtaPanel: 'Open student panel',
      campusCaption: 'Three classrooms: Ábaco Vivo (maths), MusikaLab (music) and Euskara Gunea (Basque)',
      statsTotalXp: 'Total XP',
      statsRank: 'Campus rank',
      statsStreak: 'Active streak',
      statsMissions: 'Today’s missions',
      statsAchievements: 'Achievements',
      daysUnit: 'days',
      subjectsKicker: 'Campus studios',
      subjectsTitle: 'Choose your subject today',
      subjectsCount: '3 active studios',
      enterPrefix: 'Enter',
      levelLabel: 'Level',
      languagesLabel: 'Languages',
      dailyPending: 'Daily challenge ready',
      dailyDone: 'Daily challenge completed',
      roadmapKicker: 'Modular campus',
      roadmapTitle: 'Built to grow with new subjects',
      plannedStatus: 'Planned',
      plannedTitle: 'Zientzia Gunea · Next subject',
      plannedDescription:
        'Interactive experiments in nature, ecosystems, and scientific inquiry. Not available yet.',
      plannedNote: 'The modular architecture welcomes new subjects without altering existing progress.',
      studentBannerTitle: 'Families and teachers: all progress in one panel',
      studentBannerBody:
        'See XP, daily missions and achievements for each classroom, export a backup or print the report to share it.',
      studentBannerAction: 'Open student panel',
      dailyCircuitKicker: 'Today’s plan',
      dailyCircuitTitle: 'Daily campus circuit',
      dailyCircuitAllDone: 'You completed all 3 daily missions today!',
      dailyCircuitCta: 'Start challenge',
      dailyCircuitDoneCta: 'Review',
      quickSearchCta: 'Find activity',
      companionsLabel: 'Your active companions',
    },
    search: {
      openLabel: 'Search campus',
      title: 'IkasiGune Quick Explorer',
      placeholder: 'Search labs, piano, fractions, C1, bertsolaritza, games…',
      allSubjects: 'All subjects',
      empty: 'No matching activities found. Try “fractions”, “piano”, “rhythm”, or “C1”.',
      closeLabel: 'Close search',
      resultsCount: 'activities',
      kindDaily: 'Daily challenge',
      kindLab: 'Interactive lab',
      kindGame: 'Game',
      kindWorld: 'World',
      kindCourse: 'Path / Course',
    },
    panel: {
      kicker: 'Student panel',
      title: 'Your learning notebook',
      subtitle:
        'Real-time summary of your experience, daily missions, and achievements across active IkasiGune studios.',
      editNameLabel: 'Student name',
      editNamePlaceholder: 'Your name or nickname',
      saveName: 'Save',
      savedName: 'Saved',
      changeName: 'Edit name',
      campusRankLabel: 'IkasiGune Rank',
      nextRankXp: 'XP to next rank',
      totalXpLabel: 'Combined XP',
      bestStreakLabel: 'Best streak',
      missionsTodayLabel: 'Today’s missions',
      achievementsLabel: 'Unlocked badges',
      missionsSectionTitle: 'Today’s missions',
      missionsSectionSub: 'Real daily challenges from each subject. Complete one to keep your streak alive.',
      missionDoneLabel: 'Completed today',
      missionPendingLabel: 'Available today',
      missionGoCta: 'Start challenge',
      subjectsSectionTitle: 'Progress by subject',
      subjectsSectionSub: 'Each studio keeps its own leveling curve, scoring rules, and local data.',
      openSubjectCta: 'Continue',
      achievementsSectionTitle: 'Campus achievements',
      achievementsSectionSub: 'Badges computed directly from your real activity in Mathematics, Music, and Basque.',
      filterAll: 'All',
      filterUnlocked: 'Unlocked',
      unlockedStatus: 'Unlocked',
      lockedStatus: 'In progress',
      recentSectionTitle: 'Recent activity',
      recentSectionSub: 'Latest practice sessions, daily challenges, and games saved in this browser.',
      recentEmpty:
        'No activity recorded yet. Enter Mathematics, Music, or Basque to complete your first challenge.',
      storageNoticeTitle: 'Backup & printable report',
      storageNoticeBody:
        'Your Ábaco Vivo, MusikaLab, and Euskara Gunea progress is stored locally. Export a JSON backup to move between devices, or print your progress report.',
      defaultStudentName: 'Student',
      weeklyTitle: 'Last 7 days activity',
      weeklySub: 'Sessions and daily challenges completed across all three studios.',
      weeklyEmpty: 'Complete your first challenge today to light up your weekly chart.',
      weeklyToday: 'Today',
      weeklySessionsUnit: 'sessions',
      balanceTitle: 'Campus balance',
      balanceSub: 'Real share of your accumulated XP across subjects.',
      balanceEmpty: 'Your subject balance will appear here as soon as you earn your first XP.',
      companionsTitle: 'Active companions',
      backupExportCta: 'Export backup (.json)',
      backupImportCta: 'Import backup',
      backupPrintCta: 'Print report',
      backupExportedMsg: 'Backup file downloaded successfully.',
      backupImportedMsg: 'Progress restored cleanly from your backup file.',
      backupErrorInvalidJson: 'The selected file is not valid JSON.',
      backupErrorInvalidFormat: 'This file is not a valid IkasiGune backup.',
      backupErrorEmpty: 'This backup contains no progress data to restore.',
    },
    footer: {
      tagline: 'IkasiGune · Learning through play, ages 8–14',
      languageLabel: 'Campus language',
      localStorageNote: 'Local progress per subject',
    },
    loading: {
      subject: 'Opening studio…',
    },
    a11y: {
      skipToContent: 'Skip to content',
    },
    welcome: {
      kicker: 'Welcome',
      title: 'Hi! Before you start, tell us a little about yourself',
      body: 'We only ask once and all three classrooms use it. It stays on this device.',
      nameLabel: 'Your name or nickname',
      namePlaceholder: 'e.g. Ane, Jon, Irati…',
      ageLabel: 'How old are you?',
      ageOptions: { '8-10': '8–10', '11-13': '11–13', '14+': '14 or older' },
      save: 'Start',
      skip: 'Not now',
    },
  },
};
