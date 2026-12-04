/**
 * Trilingual Campus I18n & Language Preference Sync
 *
 * Supports ES, EU, and EN across the IkasiGune Campus shell, Home, and Student Panel.
 * Synchronizes language cleanly with MusikaLab's existing `musikalab_prefs_v1` storage
 * without altering any progress records.
 */

export type CampusLanguage = 'es' | 'eu' | 'en';

export const CAMPUS_LANG_KEY = 'ikasigune_lang_v1';
export const MUSIKA_PREFS_KEY = 'musikalab_prefs_v1';
export const CAMPUS_PROFILE_KEY = 'ikasigune_profile_v1';
export const CAMPUS_LAST_SUBJECT_KEY = 'ikasigune_last_subject_v1';

export interface CampusProfileStorage {
  displayName?: string;
}

export function isValidCampusLanguage(value: unknown): value is CampusLanguage {
  return value === 'es' || value === 'eu' || value === 'en';
}

export function loadCampusLanguage(): CampusLanguage {
  if (typeof window === 'undefined') return 'es';
  try {
    const stored = window.localStorage.getItem(CAMPUS_LANG_KEY);
    if (isValidCampusLanguage(stored)) return stored;

    const musikaRaw = window.localStorage.getItem(MUSIKA_PREFS_KEY);
    if (musikaRaw) {
      const parsed = JSON.parse(musikaRaw) as { language?: unknown };
      if (isValidCampusLanguage(parsed.language)) return parsed.language;
    }
  } catch {
    // Storage unavailable
  }
  return 'es';
}

export function saveCampusLanguage(lang: CampusLanguage): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CAMPUS_LANG_KEY, lang);
    // Keep MusikaLab's language preference in sync without overwriting notation or theme
    const musikaRaw = window.localStorage.getItem(MUSIKA_PREFS_KEY);
    const parsed = musikaRaw ? (JSON.parse(musikaRaw) as Record<string, unknown>) : {};
    const nextPrefs = {
      notation: parsed.notation === 'anglo' ? 'anglo' : 'latin',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      ...parsed,
      language: lang,
    };
    window.localStorage.setItem(MUSIKA_PREFS_KEY, JSON.stringify(nextPrefs));
  } catch {
    // Ignore quota / privacy mode failures
  }
}

export function loadCampusProfile(): CampusProfileStorage {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CAMPUS_PROFILE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<CampusProfileStorage>;
    return {
      displayName: typeof parsed.displayName === 'string' ? parsed.displayName : undefined,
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
    window.localStorage.setItem(CAMPUS_PROFILE_KEY, JSON.stringify({ displayName: clean }));

    const abacoRaw = window.localStorage.getItem('abaco_vivo_progress_v1');
    if (abacoRaw) {
      const parsed = JSON.parse(abacoRaw) as Record<string, unknown>;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        window.localStorage.setItem(
          'abaco_vivo_progress_v1',
          JSON.stringify({ ...parsed, studentName: clean })
        );
      }
    }

    const musikaRaw = window.localStorage.getItem('musikalab_progress_v1');
    if (musikaRaw) {
      const parsed = JSON.parse(musikaRaw) as Record<string, unknown>;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        window.localStorage.setItem(
          'musikalab_progress_v1',
          JSON.stringify({ ...parsed, displayName: clean })
        );
      }
    }

    const euskaraRaw = window.localStorage.getItem('euskara_gunea_progress_v1');
    if (euskaraRaw) {
      const parsed = JSON.parse(euskaraRaw) as Record<string, unknown>;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        window.localStorage.setItem(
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

export interface CampusCopy {
  nav: {
    home: string;
    math: string;
    music: string;
    euskara: string;
    studentPanel: string;
    openPanelCta: string;
    resumePrefix: string;
    campusNavLabel: string;
  };
  titles: {
    home: string;
    panel: string;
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
  };
  footer: {
    tagline: string;
    languageLabel: string;
    localStorageNote: string;
  };
  loading: {
    subject: string;
  };
}

export const CAMPUS_COPY: Record<CampusLanguage, CampusCopy> = {
  es: {
    nav: {
      home: 'Campus',
      math: 'Matemáticas',
      music: 'Música',
      euskara: 'Euskara',
      studentPanel: 'Mi panel',
      openPanelCta: 'Mi panel',
      resumePrefix: 'Volver a',
      campusNavLabel: 'Navegación principal de IkasiGune',
    },
    titles: {
      home: 'IkasiGune | Campus de aprendizaje',
      panel: 'Mi panel | IkasiGune',
      matematicas: 'Ábaco Vivo · Matemáticas | IkasiGune',
      musica: 'MusikaLab · Música | IkasiGune',
      euskara: 'Euskara Gunea · Euskara | IkasiGune',
    },
    home: {
      eyebrow: 'Campus educativo interactivo',
      heroTitle: 'Un campus vivo para experimentar, jugar y aprender a tu ritmo.',
      heroSubtitle:
        'Explora laboratorios visuales de matemáticas, un estudio musical con instrumentos reales y un aula viva de euskera. Tu progreso, misiones y logros se guardan en cada aventura.',
      primaryCtaExplore: 'Explorar asignaturas',
      primaryCtaResume: 'Seguir en',
      secondaryCtaPanel: 'Abrir mi panel',
      campusCaption: 'Aulas activas: Ábaco Vivo (Matemáticas), MusikaLab (Música) y Euskara Gunea (Euskara)',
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
      studentBannerTitle: 'Sigue tu evolución en un solo lugar',
      studentBannerBody:
        'Consulta tu experiencia acumulada, las misiones diarias de cada aula y los 29 logros reales desbloqueables en este dispositivo.',
      studentBannerAction: 'Ir al panel del alumno',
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
      missionGoCta: 'Abrir aula',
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
      storageNoticeTitle: 'Progreso guardado en este navegador',
      storageNoticeBody:
        'Los datos de Ábaco Vivo, MusikaLab y Euskara Gunea se almacenan localmente en tu dispositivo. Sin cuentas ni sincronización externa en esta fase.',
      defaultStudentName: 'Estudiante',
    },
    footer: {
      tagline: 'IkasiGune · Campus modular de aprendizaje activo',
      languageLabel: 'Idioma del campus',
      localStorageNote: 'Progreso local por asignatura',
    },
    loading: {
      subject: 'Abriendo aula…',
    },
  },
  eu: {
    nav: {
      home: 'Kanpusa',
      math: 'Matematika',
      music: 'Musika',
      euskara: 'Euskara',
      studentPanel: 'Nire panela',
      openPanelCta: 'Nire panela',
      resumePrefix: 'Itzuli hona:',
      campusNavLabel: 'IkasiGune nabigazio nagusia',
    },
    titles: {
      home: 'IkasiGune | Ikaskuntza-kanpusa',
      panel: 'Nire panela | IkasiGune',
      matematicas: 'Ábaco Vivo · Matematika | IkasiGune',
      musica: 'MusikaLab · Musika | IkasiGune',
      euskara: 'Euskara Gunea · Euskara | IkasiGune',
    },
    home: {
      eyebrow: 'Ikaskuntza-kanpus interaktiboa',
      heroTitle: 'Esperimentatzeko, jolasteko eta zure erritmoan ikasteko kanpus bizia.',
      heroSubtitle:
        'Arakatu matematikako laborategi bisualak, benetako instrumentuak dituen musika-estudioa eta euskara gela bizia. Zure aurrerapena, misioak eta lorpenak abentura bakoitzean gordetzen dira.',
      primaryCtaExplore: 'Ikasgaiak arakatu',
      primaryCtaResume: 'Jarraitu hemen:',
      secondaryCtaPanel: 'Nire panela ireki',
      campusCaption: 'Gela aktiboak: Ábaco Vivo (Matematika), MusikaLab (Musika) eta Euskara Gunea (Euskara)',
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
      studentBannerTitle: 'Jarraitu zure bilakaera leku bakarrean',
      studentBannerBody:
        'Ikusi pilatutako esperientzia, gela bakoitzeko eguneroko misioak eta gailu honetan desblokea daitezkeen 29 lorpen errealak.',
      studentBannerAction: 'Ikaslearen panelera joan',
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
      missionGoCta: 'Gela ireki',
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
      storageNoticeTitle: 'Aurrerapena nabigatzaile honetan gordeta',
      storageNoticeBody:
        'Ábaco Vivo, MusikaLab eta Euskara Guneko datuak lokalean gordetzen dira gailu honetan. Fase honetan ez dago kanpoko konturik.',
      defaultStudentName: 'Ikaslea',
    },
    footer: {
      tagline: 'IkasiGune · Ikaskuntza aktiborako kanpus modularra',
      languageLabel: 'Kanpusaren hizkuntza',
      localStorageNote: 'Tokiko aurrerapena ikasgaika',
    },
    loading: {
      subject: 'Gela irekitzen…',
    },
  },
  en: {
    nav: {
      home: 'Campus',
      math: 'Mathematics',
      music: 'Music',
      euskara: 'Basque',
      studentPanel: 'My panel',
      openPanelCta: 'My panel',
      resumePrefix: 'Back to',
      campusNavLabel: 'IkasiGune primary navigation',
    },
    titles: {
      home: 'IkasiGune | Learning Campus',
      panel: 'Student Panel | IkasiGune',
      matematicas: 'Ábaco Vivo · Mathematics | IkasiGune',
      musica: 'MusikaLab · Music | IkasiGune',
      euskara: 'Euskara Gunea · Basque | IkasiGune',
    },
    home: {
      eyebrow: 'Interactive learning campus',
      heroTitle: 'A living campus to experiment, play, and learn at your own pace.',
      heroSubtitle:
        'Explore visual mathematics laboratories, an interactive music studio with real instruments, and a living Basque language space. Your progress, missions, and achievements are saved along the way.',
      primaryCtaExplore: 'Explore subjects',
      primaryCtaResume: 'Continue in',
      secondaryCtaPanel: 'Open student panel',
      campusCaption: 'Active studios: Ábaco Vivo (Mathematics), MusikaLab (Music), and Euskara Gunea (Basque)',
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
      studentBannerTitle: 'Track your journey in one place',
      studentBannerBody:
        'Review your combined experience, daily missions from each studio, and all 29 real unlockable achievements saved on this device.',
      studentBannerAction: 'Open student panel',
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
      missionGoCta: 'Open studio',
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
      storageNoticeTitle: 'Saved locally in this browser',
      storageNoticeBody:
        'Ábaco Vivo, MusikaLab, and Euskara Gunea progress stays safely in local device storage. No external accounts or cloud sync in this phase.',
      defaultStudentName: 'Student',
    },
    footer: {
      tagline: 'IkasiGune · Modular active learning campus',
      languageLabel: 'Campus language',
      localStorageNote: 'Local progress per subject',
    },
    loading: {
      subject: 'Opening studio…',
    },
  },
};
