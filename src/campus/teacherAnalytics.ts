import { TRANSFER_CHECKS } from './transferChecks';
import { buildPedagogicalPanel, readPedagogicalContext, PANEL_SUBJECTS, panelSubjectName, type PedagogicalPanelData } from './pedagogicalPanel';
/**
 * IkasiGune Unified Teacher Analytics & CSV Export Engine
 *
 * Reads all local student profiles natively via `localProfiles.ts` (`listLocalProfiles`
 * + `createScopedStorage`) and aggregates LOMLOE / CEFR indicators across Ábaco Vivo,
 * MusikaLab, and Euskara Gunea. Generates RFC 4180 UTF-8 CSV reports with formula-injection protection.
 */

import {
  ACTIVE_PROFILE_ID,
  readDeviceProfilesWithStorage,
} from './localProfiles';
import { STORAGE_KEYS } from './storageKeys';
import type { CampusLanguage } from './i18n';
import {
  CAMPUS_SRS_KEY,
  formatTopicSlugLabel,
  getDueSrsCards,
  normalizeSrsDeck,
  syncSrsDeckFromProgress,
} from './srsEngine';
import {
  computeCampusRank,
  normalizeAbacoProgress,
  normalizeMusikaProgress,
} from './studentAggregator';
import { getTodayDateKey } from './dateUtils';
import {
  getOverallAccuracy as getAbacoAccuracy,
  getTotalAdventureStars,
} from '../modules/abaco/math/progressStore';
import { resolveMusicConcept } from '../modules/musika/logic/conceptCatalog';
import {
  getBiraCompletedMissionsCount,
  getBiraConfirmedStepsCount,
  getTotalEuskaraChapterStars,
  normalizeEuskaraProgressLite as normalizeEuskaraProgress,
  TOTAL_EUSKARA_CHAPTER_STARS,
} from '../modules/euskara/logic/euskaraSummaryStore';

export interface TeacherWeakSpot {
  label: string;
  detail: string;
  href: string;
}

export interface TeacherStudentReport {
  pedagogy: PedagogicalPanelData;
  profileId: string;
  studentName: string;
  isActive: boolean;
  totalXp: number;
  campusRankNumber: number;
  campusRankTitle: string;
  bestStreakDays: number;
  srsDueCount: number;
  math: {
    xp: number;
    trackLabel: string;
    solved: number;
    attempted: number;
    accuracyPercent: number;
    adventureStars: number;
    totalAdventureStars: number;
    labsExplored: number;
    labInquiriesCompleted: number;
    studiedTopicsCount: number;
    weakTopics: TeacherWeakSpot[];
  };
  music: {
    xp: number;
    lessonsCompleted: number;
    attemptsCount: number;
    accuracyPercent: number;
    totalStars: number;
    savedCompositions: number;
    weakConcepts: TeacherWeakSpot[];
  };
  euskara: {
    xp: number;
    cefrCode: string;
    selectedLevel: string;
    accuracyPercent: number;
    chapterStars: number;
    totalChapterStars: number;
    completedUnits: number;
    completedReadings: number;
    masteredVocab: number;
    biraMissionsCompleted: number;
    biraStepsCompleted: number;
    c1ChallengesSolved: number;
    tximistaBestScore: number;
    weakChapters: TeacherWeakSpot[];
  };
}

const ABACO_TRACK_LABELS: Record<string, Record<CampusLanguage, string>> = {
  exploradores: { es: 'Exploradores (8–10)', eu: 'Esploratzaileak (8–10)', en: 'Explorers (8–10)' },
  constructores: { es: 'Constructores (11–13)', eu: 'Eraikitzaileak (11–13)', en: 'Builders (11–13)' },
  estrategas: { es: 'Estrategas (14–16)', eu: 'Estrategak (14–16)', en: 'Strategists (14–16)' },
};

const EUSKARA_CEFR_BY_LEVEL: Record<string, string> = {
  hasiberriak: 'A1',
  esploratzaileak: 'A2',
  bidelariak: 'B1',
  adituak: 'B2',
  maisuak: 'C1/EGA',
};

function safeParseJson(raw: string | null | undefined): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function buildTeacherStudentReportFromStorage(input: {
  profileId: string;
  studentName: string;
  isActive: boolean;
  storage: Pick<Storage, 'getItem'>;
  todayKey?: string;
  language?: CampusLanguage;
}): TeacherStudentReport {
  const todayKey = input.todayKey ?? getTodayDateKey();
  const language = input.language ?? 'es';
  const mathRaw = safeParseJson(input.storage.getItem(STORAGE_KEYS.abaco));
  const musicRaw = safeParseJson(input.storage.getItem(STORAGE_KEYS.musika));
  const euskaraRaw = safeParseJson(input.storage.getItem(STORAGE_KEYS.euskara));
  const srsRaw = safeParseJson(input.storage.getItem(CAMPUS_SRS_KEY));

  const math = normalizeAbacoProgress(mathRaw);
  const music = normalizeMusikaProgress(musicRaw);
  const euskara = normalizeEuskaraProgress(euskaraRaw);

  const totalXp = math.xp + music.xp + euskara.xp;
  const rank = computeCampusRank(totalXp, language);
  const bestStreakDays = Math.max(
    math.bestDailyStreak,
    math.dailyStreak,
    music.streakDays,
    euskara.bestDailyStreak,
    euskara.dailyStreak
  );

  const syncedDeck = syncSrsDeckFromProgress({
    mathRaw,
    musicRaw,
    euskaraRaw,
    existingDeck: normalizeSrsDeck(srsRaw),
    todayKey,
    language,
  });
  const dueCards = getDueSrsCards(syncedDeck, todayKey);

  const mathWeakIds = new Set<string>(math.reviewTopics);
  for (const [topicId, stats] of Object.entries(math.topics)) {
    if (stats.attempted >= 3 && stats.mastery < 75) {
      mathWeakIds.add(topicId);
    }
  }
  const mathWeakTopics: TeacherWeakSpot[] = Array.from(mathWeakIds).map((topicId) => {
    const rec = math.topics[topicId as keyof typeof math.topics];
    const mastery = rec ? Math.round(rec.mastery) : 0;
    return {
      label: formatTopicSlugLabel(topicId),
      detail: `${mastery}%`,
      href: `#/matematicas?view=practica&topic=${encodeURIComponent(topicId)}`,
    };
  });

  const musicTotalQuestions = music.attempts.reduce((s, a) => s + a.total, 0);
  const musicTotalCorrect = music.attempts.reduce((s, a) => s + a.score, 0);
  const musicAccuracy =
    musicTotalQuestions > 0 ? Math.round((musicTotalCorrect / musicTotalQuestions) * 100) : 0;
  const musicTotalStars = music.attempts.reduce((s, a) => s + (a.stars ?? 0), 0);

  const musicWeakConcepts: TeacherWeakSpot[] = Object.values(music.conceptStats)
    .filter((stat) => stat.errors > 0)
    .sort((a, b) => b.errors - a.errors)
    .slice(0, 6)
    .map((stat) => {
      const acc =
        stat.attempts > 0 ? Math.round(((stat.attempts - stat.errors) / stat.attempts) * 100) : 0;
      const resolved = resolveMusicConcept(stat.conceptKey, language);
      return {
        label: resolved.title,
        detail: `${acc}% (${stat.errors}✗)`,
        href: resolved.href,
      };
    });

  const euskaraAccuracy =
    euskara.totalAttempted > 0
      ? Math.round((euskara.totalCorrect / euskara.totalAttempted) * 100)
      : 0;
  const euskaraWeakChapters: TeacherWeakSpot[] = Object.entries(euskara.chapterStars)
    .filter(([, stars]) => stars === 1)
    .map(([chapterId]) => ({
      label: formatTopicSlugLabel(chapterId),
      detail: '1/3 ★',
      href: `#/euskara?chapter=${encodeURIComponent(chapterId)}`,
    }));

  return {
    pedagogy: buildPedagogicalPanel(readPedagogicalContext(input.storage,todayKey),language,input.storage),
    profileId: input.profileId,
    studentName: input.studentName,
    isActive: input.isActive,
    totalXp,
    campusRankNumber: rank.rankNumber,
    campusRankTitle: rank.title,
    bestStreakDays,
    srsDueCount: dueCards.length,
    math: {
      xp: math.xp,
      trackLabel:
        ABACO_TRACK_LABELS[math.selectedTrack]?.[language] ??
        ABACO_TRACK_LABELS.exploradores[language],
      solved: math.totalSolved,
      attempted: math.totalAttempted,
      accuracyPercent: getAbacoAccuracy(math),
      adventureStars: getTotalAdventureStars(math),
      totalAdventureStars: 54,
      labsExplored: math.labsExplored.length,
      labInquiriesCompleted: math.completedLabInquiries.length,
      studiedTopicsCount: Object.values(math.topics).filter((t) => (t?.attempted ?? 0) > 0).length,
      weakTopics: mathWeakTopics,
    },
    music: {
      xp: music.xp,
      lessonsCompleted: music.completedLessonIds.length,
      attemptsCount: music.attempts.length,
      accuracyPercent: musicAccuracy,
      totalStars: musicTotalStars,
      savedCompositions: music.savedCompositions.length,
      weakConcepts: musicWeakConcepts,
    },
    euskara: {
      xp: euskara.xp,
      cefrCode: EUSKARA_CEFR_BY_LEVEL[euskara.selectedLevel] ?? 'A1',
      selectedLevel: euskara.selectedLevel,
      accuracyPercent: euskaraAccuracy,
      chapterStars: getTotalEuskaraChapterStars(euskara),
      totalChapterStars: TOTAL_EUSKARA_CHAPTER_STARS,
      completedUnits: euskara.completedUnitIds.length,
      completedReadings: euskara.completedReadingIds.length,
      masteredVocab: euskara.masteredVocabIds.length,
      biraMissionsCompleted: getBiraCompletedMissionsCount(euskara),
      biraStepsCompleted: getBiraConfirmedStepsCount(euskara),
      c1ChallengesSolved: euskara.c1ChallengesSolved,
      tximistaBestScore: euskara.tximistaBestScore,
      weakChapters: euskaraWeakChapters,
    },
  };
}

export function buildClassroomReportsFromDevice(
  storageOverride?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>,
  activeId: string = ACTIVE_PROFILE_ID,
  todayKey: string = getTodayDateKey(),
  language: CampusLanguage = 'es',
  defaultName: string = 'Estudiante'
): TeacherStudentReport[] {
  const entries = readDeviceProfilesWithStorage(storageOverride, activeId);
  return entries.map(({ profile: prof, storage: scoped }) => {
    const label = prof.alias || (prof.id === 'principal' ? defaultName : `${defaultName} ${prof.id.slice(0, 6)}`);
    return buildTeacherStudentReportFromStorage({
      profileId: prof.id,
      studentName: label,
      isActive: prof.id === activeId,
      storage: scoped,
      todayKey,
      language,
    });
  });
}

/**
 * RFC 4180 CSV field escaping (neutralizes formula injection if a student name starts with =, +, -, @).
 */
export function escapeCsvCell(value: string | number): string {
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildClassroomCsvReport(
  reports: TeacherStudentReport[],
  language: CampusLanguage = 'es'
): string {
  const headers =
    language === 'eu'
      ? [
          'Ikaslea',
          'Maila Kanpusa',
          'XP Guztira',
          'Bolada (egunak)',
          'SRS Errepasoak Gaur',
          'Matematika Ibilbidea',
          'Matematika XP',
          'Matematika Zehaztasuna (%)',
          'Matematika Izarrak',
          'Matematika Indartzeko Gaiak',
          'Musika XP',
          'Musika Ikasgaiak',
          'Musika Zehaztasuna (%)',
          'Musika Indartzeko Kontzeptuak',
          'Euskara hautatutako ibilbidea (ez egiaztagiria)',
          'Euskara XP',
          'Euskara Zehaztasuna (%)',
          'Euskara Izarrak',
          'Euskara BIRA-20 (Misioak/Urratsak)',
          'Euskara C1 Erronkak',
        ]
      : language === 'en'
      ? [
          'Student',
          'Campus Rank',
          'Total XP',
          'Best Streak (days)',
          'SRS Due Today',
          'Math Track',
          'Math XP',
          'Math Accuracy (%)',
          'Math Stars',
          'Math Weak Topics',
          'Music XP',
          'Music Lessons',
          'Music Accuracy (%)',
          'Music Weak Concepts',
          'Basque selected path (not certification)',
          'Basque XP',
          'Basque Accuracy (%)',
          'Basque Stars',
          'Basque BIRA-20 (Missions/Steps)',
          'Basque C1 Solved',
        ]
      : [
          'Estudiante',
          'Rango Campus',
          'XP Total',
          'Mejor Racha (días)',
          'Repasos SRS Hoy',
          'Etapa Matemáticas',
          'XP Matemáticas',
          'Precisión Matemáticas (%)',
          'Estrellas Matemáticas',
          'Temas a Reforzar (Mat)',
          'XP Música',
          'Lecciones Música',
          'Precisión Música (%)',
          'Conceptos a Reforzar (Mús)',
          'Itinerario Euskara elegido (no acreditación)',
          'XP Euskara',
          'Precisión Euskara (%)',
          'Estrellas Euskara',
          'Euskara BIRA-20 (Misiones/Pasos)',
          'Retos C1/EGA',
        ];

  const rows = reports.map((r) => [
    r.studentName,
    `${r.campusRankNumber} - ${r.campusRankTitle}`,
    r.totalXp,
    r.bestStreakDays,
    r.srsDueCount,
    r.math.trackLabel,
    r.math.xp,
    r.math.accuracyPercent,
    `${r.math.adventureStars}/${r.math.totalAdventureStars}`,
    r.math.weakTopics.map((w) => w.label).join('; ') || '-',
    r.music.xp,
    r.music.lessonsCompleted,
    r.music.accuracyPercent,
    r.music.weakConcepts.map((w) => w.label).join('; ') || '-',
    r.euskara.cefrCode,
    r.euskara.xp,
    r.euskara.accuracyPercent,
    `${r.euskara.chapterStars}/${r.euskara.totalChapterStars}`,
    `${r.euskara.biraMissionsCompleted}m/${r.euskara.biraStepsCompleted}u`,
    r.euskara.c1ChallengesSolved,
  ]);

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];

  return `\uFEFF${lines.join('\r\n')}`;
}

export function downloadClassroomCsvReport(
  reports: TeacherStudentReport[],
  language: CampusLanguage,
  dateKey: string = getTodayDateKey()
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const csv = buildClassroomCsvReport(reports, language);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `ikasigune-informe-aula-${dateKey}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}


/** Separate local evidence report. Legacy activity CSV remains available. */
export function buildPedagogicalCsv(reports:TeacherStudentReport[],language:CampusLanguage='es'):string{
  const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
  const headers=[
    t('Perfil local','Tokiko profila','Local profile'),t('Materia','Ikasgaia','Subject'),
    t('Fecha del informe','Txostenaren data','Report date'),t('Unidad','Unitatea','Unit'),
    t('Objetivos observados','Behatutako helburuak','Observed goals'),t('Criterio inicial','Hasierako irizpidea','Initial criterion'),
    t('Retención actual (tutor)','Uneko atxikipena (tutorea)','Current tutor retention'),
    t('Repasos pendientes','Egiteke dauden errepasoak','Reviews due'),
    t('Comprobación histórica >=14 días','>=14 eguneko egiaztapena','Historical check >=14 days'),
    t('Dificultades en >=2 fechas','Zailtasunak >=2 datatan','Difficulties on >=2 dates'),
    t('Fechas con evidencia','Ebidentziadun datak','Evidence dates'),
    t('Objetivos pendientes','Egiteke dauden helburuak','Due goals'),
    t('Objetivos con dificultad repetida','Zailtasun errepikatuko helburuak','Recurring difficulty goals'),
    t('Aventuras Bira observadas (fuente separada)','Behatutako Biraren abenturak (iturri bereizia)','Observed Bira adventures (separate source)'),
    t('Repasos guiados Bira completos (no retención de tutor)','Biraren errepaso gidatu osatuak (ez tutorearen atxikipena)','Completed Bira guided reviews (not tutor retention)'),
    t('Aplicación piloto: primeras respuestas','Aplikazio-proba: lehen erantzunak','Pilot application: first responses'),
    t('Aplicación piloto: primeras respuestas correctas','Aplikazio-proba: lehen erantzun zuzenak','Pilot application: correct first responses'),
  ];
  const rows=reports.flatMap(r=>PANEL_SUBJECTS.map(subject=>{
    const s=r.pedagogy.profile.subjects.find(x=>x.subject===subject)!;
    const dates=new Set(s.objectives.flatMap(x=>x.checks.map(d=>d.day))).size;
    const unit=subject==='matematicas'?t('temas','gaiak','topics'):subject==='musica'?t('objetivos','helburuak','goals'):t('formas','formak','forms');
    const transfer=r.pedagogy.transfer.records.filter(row=>TRANSFER_CHECKS.some(item=>item.id===row.id&&item.subject===subject));
    return [r.studentName,panelSubjectName(subject,language),r.pedagogy.profile.today,unit,
      s.objectives.length,s.initial,s.retained,s.due,s.longVerified,s.recurrent.length,dates,
      s.objectives.filter(x=>x.status==='due').map(x=>x.title).join('; '),
      s.recurrent.map(x=>x.title).join('; '),
      subject==='euskara'?r.pedagogy.missions.length:'',
      subject==='euskara'?r.pedagogy.missions.filter(m=>m.review&&m.review.answered===m.review.total).length:'',
      transfer.length,transfer.filter(x=>x.correct).length];
  }));
  // Defend against spreadsheet formula interpretation, including leading whitespace.
  const safe=(v:string|number)=>escapeCsvCell(typeof v==='string'&&/^\s+[=+\-@]/.test(v)?"'"+v:v);
  return '\uFEFF'+[headers,...rows].map(row=>row.map(safe).join(',')).join('\r\n');
}
export function downloadPedagogicalCsv(reports:TeacherStudentReport[],language:CampusLanguage,dateKey:string=getTodayDateKey()):void{
  if(typeof document==='undefined')return;
  const url=URL.createObjectURL(new Blob([buildPedagogicalCsv(reports,language)],{type:'text/csv;charset=utf-8'}));
  const anchor=document.createElement('a');anchor.href=url;anchor.download='ikasigune-seguimiento-local-'+dateKey+'.csv';
  document.body.appendChild(anchor);anchor.click();anchor.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
