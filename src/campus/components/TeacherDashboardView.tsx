import { lazy, Suspense, useState } from 'react';
const LazyContentMatrixView=lazy(()=>import('./ContentMatrixView').then(m=>({default:m.ContentMatrixView})));
import { PedagogicalOverview } from './PedagogicalOverview';
import { LearningProfilePanel } from './LearningProfilePanel';
import { CampusDisclosure } from '../ui/CampusDisclosure';
import { classroomPriorities, panelSubjectName, subjectCoverage, PANEL_SUBJECTS } from '../pedagogicalPanel';
import { downloadPedagogicalCsv } from '../teacherAnalytics';
import type { ActiveSubjectId } from '../studentAggregator';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Download,
  GraduationCap,
  Music,
  Printer,
  Users,
} from 'lucide-react';
import { CAMPUS_UI_CLASSES, SUBJECT_CHROMATIC_THEMES } from '../designTokens';
import type { CampusLanguage } from '../i18n';
import {
  downloadClassroomCsvReport,
  type TeacherStudentReport,
} from '../teacherAnalytics';

interface TeacherDashboardViewProps {
  language: CampusLanguage;
  reports: TeacherStudentReport[];
  activeProfileId: string;
  onSelectProfile: (profileId: string) => void;
}

const AVATAR_PALETTE = [
  'bg-[#4B6E2A]',
  'bg-[#58527A]',
  'bg-[#965414]',
  'bg-[#0F7E86]',
  'bg-indigo-700',
  'bg-rose-700',
] as const;

function LegacyActivityDashboard({
  language,
  reports,
  activeProfileId,
  onSelectProfile,
}: TeacherDashboardViewProps) {
  const t = (es: string, eu: string, en: string) =>
    language === 'eu' ? eu : language === 'en' ? en : es;

  const activeReport =
    reports.find((r) => r.profileId === activeProfileId) ?? reports[0];

  if (!activeReport) return null;

  const avgClassXp = Math.round(
    reports.reduce((sum, r) => sum + r.totalXp, 0) / Math.max(1, reports.length)
  );
  const totalSrsDueClass = reports.reduce((sum, r) => sum + r.srsDueCount, 0);

  return (
    <div className="space-y-8">
      {/* Teacher Mode Header Banner */}
      <section className={`${CAMPUS_UI_CLASSES.surfaceCard} p-6 sm:p-7`}>
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#4B6E2A] uppercase dark:text-[#A9CE7A]">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              <span>{t('Modo Docente · Visión de Aula', 'Irakasle Modua · Gelako Ikuspegia', 'Teacher Mode · Classroom View')}</span>
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
              {t(
                'Actividad y recompensas registradas',
                'Erregistratutako jarduerak eta sariak',
                'Recorded activity and rewards'
              )}
            </h2>
            <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              {t(
                'Consulta métricas unificadas de Matemáticas, Música y Euskara para todos los perfiles locales de este equipo y exporta el informe de aula en CSV o papel.',
                'Ikusi Matematika, Musika eta Euskarako adierazle bateratuak gailu honetako profil guztietarako eta esportatu txostena CSV edo paperean.',
                'Inspect unified Mathematics, Music, and Basque indicators across all local student profiles on this device and export a CSV or printable report.'
              )}
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => downloadClassroomCsvReport(reports, language)}
              className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonPrimary} min-h-[40px] px-4 text-xs`}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{t('Exportar CSV de actividad', 'Jarduera-CSV esportatu', 'Export activity CSV')}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonSecondary} min-h-[40px] px-4 text-xs`}
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>{t('Imprimir ficha', 'Inprimatu fitxa', 'Print Summary')}</span>
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3 border-t border-slate-200/80 pt-5 dark:border-slate-800">
          <div className="rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-950/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('Perfiles en este dispositivo', 'Gailuko ikasle-profilak', 'Profiles on this device')}
            </p>
            <p className="mt-0.5 font-display text-xl font-bold text-slate-950 tabular-nums dark:text-white">
              {reports.length}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-950/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('Media de XP del grupo', 'Taldearen batez besteko XP', 'Group average XP')}
            </p>
            <p className="mt-0.5 font-display text-xl font-bold text-slate-950 tabular-nums dark:text-white">
              {avgClassXp} XP
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-950/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('Repasos SRS pendientes hoy', 'Gaurko SRS errepasoak', 'SRS reviews due today')}
            </p>
            <p className="mt-0.5 font-display text-xl font-bold text-slate-950 tabular-nums dark:text-white">
              {totalSrsDueClass}
            </p>
          </div>
        </div>
      </section>

      {/* Classroom Roster Table */}
      <section className={`${CAMPUS_UI_CLASSES.surfaceCard} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 px-6 py-4 dark:border-slate-800">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-950 dark:text-white">
            <Users className="h-4.5 w-4.5 text-[#4B6E2A] dark:text-[#A9CE7A]" aria-hidden="true" />
            <span>{t('Listado de alumnado local', 'Gailuko ikasleen zerrenda', 'Local Classroom Roster')}</span>
          </h3>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t(
              'Selecciona un estudiante para abrir su sesión',
              'Aukeratu ikasle bat bere saioa irekitzeko',
              'Select any student to inspect their session'
            )}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                <th className="px-5 py-3">{t('Estudiante', 'Ikaslea', 'Student')}</th>
                <th className="px-4 py-3 text-right">XP</th>
                <th className="px-4 py-3 text-right">{t('Matemáticas', 'Matematika', 'Math')}</th>
                <th className="px-4 py-3 text-right">{t('Música', 'Musika', 'Music')}</th>
                <th className="px-4 py-3 text-right">Euskara</th>
                <th className="px-4 py-3 text-right">SRS</th>
                <th className="no-print px-5 py-3 text-right">{t('Acción', 'Ekintza', 'Action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {reports.map((rep, idx) => {
                const selected = rep.profileId === activeReport.profileId;
                const avatarBg = AVATAR_PALETTE[idx % AVATAR_PALETTE.length];
                return (
                  <tr
                    key={rep.profileId}
                    className={
                      selected
                        ? 'bg-[#F0F6E9]/70 dark:bg-[#1D2B1B]/60'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                    }
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold text-white ${avatarBg}`}
                        >
                          {rep.studentName.slice(0, 2).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900 dark:text-white">
                            {rep.studentName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {t('Rango', 'Maila', 'Rank')} {rep.campusRankNumber} · {rep.campusRankTitle}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                      {rep.totalXp}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                      {rep.math.accuracyPercent}% · {rep.math.adventureStars}★
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                      {rep.music.accuracyPercent}% · {rep.music.lessonsCompleted} {t('lec.', 'ik.', 'les.')}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                      {t('Itinerario','Ibilbidea','Path')} {rep.euskara.cefrCode} · {rep.euskara.accuracyPercent}%
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold tabular-nums">
                      <span
                        className={
                          rep.srsDueCount > 0
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }
                      >
                        {rep.srsDueCount}
                      </span>
                    </td>
                    <td className="no-print px-5 py-3.5 text-right">
                      {selected ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#E4F0D7] px-2.5 py-1 text-xs font-semibold text-[#334F1B] dark:bg-[#243822] dark:text-[#A9CE7A]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('Activo', 'Aktiboa', 'Active')}</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectProfile(rep.profileId)}
                          className="inline-flex min-h-[32px] items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          {t('Abrir perfil', 'Ireki profila', 'Open profile')}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Detailed 3-Subject Pedagogical Breakdown */}
      <section className="grid gap-6 lg:grid-cols-3">
        {/* Ábaco Vivo */}
        <article className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div aria-hidden="true" className={`h-1.5 w-full ${SUBJECT_CHROMATIC_THEMES.matematicas.topStripClass}`} />
          <div className="space-y-4 p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className={`grid h-9 w-9 place-items-center rounded-xl ${SUBJECT_CHROMATIC_THEMES.matematicas.softSurfaceClass} ${SUBJECT_CHROMATIC_THEMES.matematicas.accentTextClass}`}>
                  <Calculator className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">Ábaco Vivo</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{activeReport.math.trackLabel}</p>
                </div>
              </div>
              <span className={`font-mono text-xs font-bold ${SUBJECT_CHROMATIC_THEMES.matematicas.accentTextClass}`}>{activeReport.math.xp} XP</span>
            </div>

            <dl className="grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-950/60">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t('Precisión', 'Zehaztasuna', 'Accuracy')}</dt>
                <dd className="font-display text-base font-bold text-slate-950 tabular-nums dark:text-white">{activeReport.math.accuracyPercent}%</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t('Aventuras', 'Abenturak', 'Adventures')}</dt>
                <dd className="font-display text-base font-bold text-slate-950 tabular-nums dark:text-white">{activeReport.math.adventureStars}/{activeReport.math.totalAdventureStars}★</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t('Temas activos', 'Gai aktiboak', 'Studied topics')}</dt>
                <dd className="font-display text-base font-bold text-slate-950 tabular-nums dark:text-white">{activeReport.math.studiedTopicsCount}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t('Laboratorios', 'Laborategiak', 'Labs')}</dt>
                <dd className="font-display text-base font-bold text-slate-950 tabular-nums dark:text-white">{activeReport.math.labsExplored} ({activeReport.math.labInquiriesCompleted})</dd>
              </div>
            </dl>

            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                <span>{t('Indicadores históricos de práctica', 'Praktikaren adierazle historikoak', 'Historical practice indicators')}</span>
              </p>
              {activeReport.math.weakTopics.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t('No hay temas señalados en estos contadores de actividad.', 'Jarduera-kontagailu hauetan ez dago gai seinalaturik.', 'No topics flagged by these activity counters.')}
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {activeReport.math.weakTopics.slice(0, 5).map((item) => (
                    <li key={item.href}>
                      <a href={item.href} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 px-2.5 py-1.5 text-xs transition-colors hover:border-indigo-300 dark:border-slate-800 dark:hover:border-indigo-700">
                        <span className="truncate font-medium text-slate-800 dark:text-slate-200">{item.label}</span>
                        <span className="inline-flex shrink-0 items-center gap-1 font-mono font-semibold text-amber-700 dark:text-amber-400">
                          <span>{item.detail}</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </article>

        {/* MusikaLab */}
        <article className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div aria-hidden="true" className={`h-1.5 w-full ${SUBJECT_CHROMATIC_THEMES.musica.topStripClass}`} />
          <div className="space-y-4 p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className={`grid h-9 w-9 place-items-center rounded-xl ${SUBJECT_CHROMATIC_THEMES.musica.softSurfaceClass} ${SUBJECT_CHROMATIC_THEMES.musica.accentTextClass}`}>
                  <Music className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">MusikaLab</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t('Lenguaje musical y oído', 'Musika-hizkuntza eta entzumena', 'Music theory & ear')}</p>
                </div>
              </div>
              <span className={`font-mono text-xs font-bold ${SUBJECT_CHROMATIC_THEMES.musica.accentTextClass}`}>{activeReport.music.xp} XP</span>
            </div>

            <dl className="grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-950/60">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t('Precisión', 'Zehaztasuna', 'Accuracy')}</dt>
                <dd className="font-display text-base font-bold text-slate-950 tabular-nums dark:text-white">{activeReport.music.accuracyPercent}%</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t('Lecciones', 'Ikasgaiak', 'Lessons')}</dt>
                <dd className="font-display text-base font-bold text-slate-950 tabular-nums dark:text-white">{activeReport.music.lessonsCompleted}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t('Partidas / ★', 'Partidak / ★', 'Sessions / ★')}</dt>
                <dd className="font-display text-base font-bold text-slate-950 tabular-nums dark:text-white">{activeReport.music.attemptsCount} · {activeReport.music.totalStars}★</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t('Composiciones', 'Konposizioak', 'Compositions')}</dt>
                <dd className="font-display text-base font-bold text-slate-950 tabular-nums dark:text-white">{activeReport.music.savedCompositions}</dd>
              </div>
            </dl>

            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                <span>{t('Conceptos con más errores', 'Akats gehieneko kontzeptuak', 'Concepts to reinforce')}</span>
              </p>
              {activeReport.music.weakConcepts.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t('Sin conceptos con fallos registrados.', 'Ez dago akatsik erregistratutako kontzepturik.', 'No musical error hotspots recorded yet.')}
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {activeReport.music.weakConcepts.slice(0, 5).map((item) => (
                    <li key={`${item.label}-${item.href}`}>
                      <a href={item.href} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 px-2.5 py-1.5 text-xs transition-colors hover:border-amber-300 dark:border-slate-800 dark:hover:border-amber-700">
                        <span className="truncate font-medium text-slate-800 dark:text-slate-200">{item.label}</span>
                        <span className="inline-flex shrink-0 items-center gap-1 font-mono font-semibold text-amber-700 dark:text-amber-400">
                          <span>{item.detail}</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </article>

        {/* Euskara Gunea */}
        <article className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div aria-hidden="true" className={`h-1.5 w-full ${SUBJECT_CHROMATIC_THEMES.euskara.topStripClass}`} />
          <div className="space-y-4 p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className={`grid h-9 w-9 place-items-center rounded-xl ${SUBJECT_CHROMATIC_THEMES.euskara.softSurfaceClass} ${SUBJECT_CHROMATIC_THEMES.euskara.accentTextClass}`}>
                  <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">Euskara Gunea</h3>
                  <p className={`text-xs font-semibold ${SUBJECT_CHROMATIC_THEMES.euskara.accentTextClass}`}>
                    {t('Itinerario elegido (no acreditación)','Hautatutako ibilbidea (ez egiaztagiria)','Selected path (not certification)')} {activeReport.euskara.cefrCode}
                    {activeReport.euskara.biraStepsCompleted > 0
                      ? ` · BIRA ${activeReport.euskara.biraMissionsCompleted}m/${activeReport.euskara.biraStepsCompleted}u`
                      : ''}
                  </p>
                </div>
              </div>
              <span className={`font-mono text-xs font-bold ${SUBJECT_CHROMATIC_THEMES.euskara.accentTextClass}`}>{activeReport.euskara.xp} XP</span>
            </div>

            <dl className="grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-950/60">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t('Precisión', 'Zehaztasuna', 'Accuracy')}</dt>
                <dd className="font-display text-base font-bold text-slate-950 tabular-nums dark:text-white">{activeReport.euskara.accuracyPercent}%</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t('Mundos / ★', 'Munduak / ★', 'Worlds / ★')}</dt>
                <dd className="font-display text-base font-bold text-slate-950 tabular-nums dark:text-white">{activeReport.euskara.chapterStars}/{activeReport.euskara.totalChapterStars}★</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t('Lecturas / Unid.', 'Irakur. / Unit.', 'Reads / Units')}</dt>
                <dd className="font-display text-base font-bold text-slate-950 tabular-nums dark:text-white">{activeReport.euskara.completedReadings} · {activeReport.euskara.completedUnits}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t('C1 / Tximista', 'C1 / Tximista', 'C1 / Sprint')}</dt>
                <dd className="font-display text-base font-bold text-slate-950 tabular-nums dark:text-white">{activeReport.euskara.c1ChallengesSolved} · {activeReport.euskara.tximistaBestScore}p</dd>
              </div>
            </dl>

            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                <span>{t('Capítulos con una estrella', 'Izar bateko kapituluak', 'Chapters with one star')}</span>
              </p>
              {activeReport.euskara.weakChapters.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t('Sin capítulos con baja puntuación (1★).', 'Ez dago puntuazio baxuko (1★) kapitulurik.', 'No low-star (1★) Basque chapters detected.')}
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {activeReport.euskara.weakChapters.slice(0, 5).map((item) => (
                    <li key={item.href}>
                      <a href={item.href} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 px-2.5 py-1.5 text-xs transition-colors hover:border-teal-300 dark:border-slate-800 dark:hover:border-teal-700">
                        <span className="truncate font-medium text-slate-800 dark:text-slate-200">{item.label}</span>
                        <span className="inline-flex shrink-0 items-center gap-1 font-mono font-semibold text-amber-700 dark:text-amber-400">
                          <span>{item.detail}</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}


/** Inspect a local profile without changing the active session. Opening a
 * different pupil remains an explicit separate action and is not authorization. */
export function TeacherDashboardView(props:TeacherDashboardViewProps){
  const {language,reports,activeProfileId,onSelectProfile}=props;
  const t=(es:string,eu:string,en:string)=>language==='eu'?eu:language==='en'?en:es;
  const [selectedId,setSelectedId]=useState(activeProfileId);
  const [subject,setSubject]=useState<ActiveSubjectId>('matematicas');
  const selected=reports.find(r=>r.profileId===selectedId)??reports[0];
  const coverage=subjectCoverage(reports,subject),priorities=classroomPriorities(reports,subject);
  const card=CAMPUS_UI_CLASSES.surfaceCard+' min-w-0 space-y-3 p-4 sm:p-5';
  const btn=CAMPUS_UI_CLASSES.buttonBase+' '+CAMPUS_UI_CLASSES.buttonSecondary;
  if(!selected)return <p className={card}>{t('No hay perfiles locales disponibles.','Ez dago tokiko profilik.','No local profiles available.')}</p>;
  return <div data-testid="teacher-pedagogy" className="space-y-5">
    <section className={card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1"><h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">{t('Seguimiento del aula local','Tokiko ikasgelaren jarraipena','Local classroom progress')}</h2><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t('Consulta los perfiles de este navegador. No es una evaluación oficial, una clasificación del alumnado ni un aula sincronizada.','Ikusi nabigatzaile honetako profilak. Ez da ebaluazio ofiziala, ikasleen sailkapena edo ikasgela sinkronizatua.','Inspect this browser’s profiles. Not an official assessment, student ranking or synchronized classroom.')}</p></div>
        <div className="no-print flex flex-wrap gap-2"><button type="button" className={CAMPUS_UI_CLASSES.buttonBase+' '+CAMPUS_UI_CLASSES.buttonPrimary} onClick={()=>downloadPedagogicalCsv(reports,language)}><Download size={16} aria-hidden="true"/>{t('Exportar seguimiento CSV','Jarraipena CSV esportatu','Export progress CSV')}</button><button type="button" className={btn} onClick={()=>window.print()}><Printer size={16} aria-hidden="true"/>{t('Imprimir','Inprimatu','Print')}</button></div>
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-300">{t('El CSV incluye alias locales y resúmenes de evidencias. Guárdalo y compártelo solo con las personas autorizadas.','CSVak tokiko ezizenak eta ebidentzien laburpenak ditu. Gorde eta partekatu baimendutako pertsonekin soilik.','The CSV includes local aliases and evidence summaries. Keep and share it only with authorized people.')}</p>
    </section>
    <section className={card} data-testid="classroom-priorities">
      <h3 className="font-display text-lg font-bold">{t('Prioridades de intervención por materia','Esku-hartze lehentasunak ikasgaika','Intervention priorities by subject')}</h3>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">{PANEL_SUBJECTS.map(id=><button type="button" key={id} aria-pressed={subject===id} className={btn+' '+(subject===id?'ring-2 ring-[#4B6E2A]':'')} onClick={()=>setSubject(id)}>{panelSubjectName(id,language)}</button>)}</div>
      <dl className="grid gap-2 sm:grid-cols-3">
        {[[coverage.observed+'/'+coverage.total,t('Perfiles con observaciones de tutor','Tutorearen behaketak dituzten profilak','Profiles with tutor observations')],[coverage.due,t('Perfiles con repasos pendientes','Errepasoak egiteke dituzten profilak','Profiles with reviews due')],[coverage.recurrent,t('Perfiles con dificultades repetidas','Zailtasun errepikatuak dituzten profilak','Profiles with recurring difficulties')]].map(([v,label])=><div key={label} className="rounded-xl bg-stone-50 p-3 dark:bg-slate-800"><dt className="text-xs text-slate-600 dark:text-slate-300">{label}</dt><dd className="text-2xl font-bold tabular-nums">{v}</dd></div>)}
      </dl>
      <p className="text-xs text-slate-600 dark:text-slate-300">{t('La cobertura indica cuántos perfiles tienen registros, no el nivel del grupo. Una dificultad repetida requiere resultados no satisfactorios en dos fechas o más.','Estaldurak erregistroak dituzten profilak adierazten ditu, ez taldearen maila. Zailtasun errepikatuak bi data edo gehiagotan emaitza desegokiak behar ditu.','Coverage counts profiles with records, not the group’s level. Recurring difficulty requires unsuccessful results on two or more dates.')}</p>
      {!priorities.length?<p className="text-sm text-slate-600 dark:text-slate-300">{coverage.observed?t('Sin prioridades pendientes según estos registros.','Erregistro hauen arabera ez dago lehentasunik egiteke.','No outstanding priorities in these records.'):t('Todavía no hay evidencia de tutor en esta materia.','Oraindik ez dago tutorearen ebidentziarik ikasgai honetan.','No tutor evidence in this subject yet.')}</p>:<div className="space-y-2">{priorities.slice(0,10).map(p=><article key={p.id} data-testid="classroom-priority-row" className="rounded-xl border border-stone-200 p-3 dark:border-slate-700">
        <p className="font-semibold">{p.title}</p><p className="text-sm text-slate-600 dark:text-slate-300">{p.affected}/{p.observed} {t('perfiles observados con señal de refuerzo o repaso','behatutako profil, indartze- edo errepaso-seinalearekin','observed profiles with a review or reinforcement signal')}</p><p className="text-xs">{p.due} {t('con repaso pendiente','errepasoa egiteke','with review due')} · {p.recurrent} {t('con dificultades en ≥2 fechas','zailtasunak ≥2 datatan','with difficulties on ≥2 dates')}</p>
      </article>)}{priorities.length>10&&<p className="text-xs">{t('Se muestran las 10 primeras prioridades; consulta cada historial o exporta el informe para el resto.','Lehen 10 lehentasunak erakusten dira; ikusi historiak edo esportatu txostena gainerakoetarako.','Showing the first 10 priorities; inspect individual histories or export the report for the rest.')}</p>}</div>}
    </section>
    <section className={card} data-testid="teacher-profile-picker"><h3 className="font-display text-lg font-bold">{t('Consultar un perfil','Profil bat kontsultatu','Inspect a profile')}</h3><p className="text-sm text-slate-600 dark:text-slate-300">{t('Seleccionar un perfil aquí solo consulta su informe; no cambia el alumno activo.','Hemen profil bat hautatzeak txostena soilik kontsultatzen du; ez du ikasle aktiboa aldatzen.','Selecting a profile here only inspects its report; it does not switch the active learner.')}</p>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{reports.map(r=><button key={r.profileId} type="button" data-testid={'teacher-inspect-'+r.profileId} aria-pressed={selected.profileId===r.profileId} onClick={()=>setSelectedId(r.profileId)} className={btn+' min-w-0 justify-start text-left '+(selected.profileId===r.profileId?'ring-2 ring-[#4B6E2A]':'')}><span className="min-w-0 break-words">{r.studentName}{r.isActive?' · '+t('Perfil activo','Profil aktiboa','Active profile'):''}</span></button>)}</div>
      {selected.profileId!==activeProfileId&&<button type="button" className={'no-print '+btn} onClick={()=>onSelectProfile(selected.profileId)}>{t('Abrir sesión de este perfil','Profil honen saioa ireki','Open this profile’s session')}<ArrowRight size={16} aria-hidden="true"/></button>}
    </section>
    <PedagogicalOverview key={selected.profileId} data={selected.pedagogy} language={language} audience="teacher" name={selected.studentName}/>
    <CampusDisclosure key={'history-'+selected.profileId} testId="teacher-detailed-evidence" title={t('Historial por objetivos y fechas del perfil consultado','Kontsultatutako profilaren helburu eta daten historia','Dated goal history for the selected profile')}>
      <LearningProfilePanel profile={selected.pedagogy.profile} language={language}/>
    </CampusDisclosure>
    <CampusDisclosure testId="teacher-content-matrix" defer title={t('Matriz curricular y revisión de contenidos','Curriculum-matrizea eta edukien berrikuspena','Curriculum matrix and content review')} description={t('Inventario de objetivos, actividades y criterios. No contiene datos personales.','Helburuen, jardueren eta irizpideen inbentarioa. Ez du datu pertsonalik.','Inventory of goals, activities and criteria. No personal data.')}>
      <Suspense fallback={<p role="status" className="text-sm">{t('Cargando matriz…','Matrizea kargatzen…','Loading matrix…')}</p>}><LazyContentMatrixView language={language}/></Suspense>
    </CampusDisclosure>
    <CampusDisclosure testId="teacher-legacy-activity" defer title={t('Actividad y recompensas (informe anterior)','Jarduerak eta sariak (aurreko txostena)','Activity and rewards (previous report)')} description={t('Contadores de participación, estrellas e itinerarios elegidos. No equivalen a competencias ni acreditaciones.','Parte-hartzearen kontagailuak, izarrak eta hautatutako ibilbideak. Ez dira gaitasunak edo egiaztagiriak.','Participation counters, stars and selected paths. Not competencies or certifications.')}>
      <LegacyActivityDashboard {...props}/>
    </CampusDisclosure>
  </div>;
}
