import { PedagogicalOverview, NextLearningStep } from './PedagogicalOverview';
import { CampusDisclosure } from '../ui/CampusDisclosure';
import { buildPedagogicalPanel } from '../pedagogicalPanel';
import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BarChart3,
  BookOpenCheck,
  Brain,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Flame,
  GraduationCap,
  HardDrive,
  Lock,
  Pencil,
  PieChart,
  Printer,
  Target,
  Trophy,
  Upload,
  User,
  Users,
} from 'lucide-react';
import {
  STORAGE_KEYS,
  applyCampusBackupToStorage,
  MAX_BACKUP_FILE_BYTES,
  downloadCampusBackupFile,
  exportCampusBackupFromStorage,
  parseCampusBackupJson,
} from '../backupManager';
import {
  CAMPUS_UI_CLASSES,
  SUBJECT_CHROMATIC_THEMES,
} from '../designTokens';
import type { CampusCopy, CampusLanguage } from '../i18n';
import {
  ACTIVE_PROFILE_ID,
  profileStorage,
  reloadForProfile,
} from '../localProfiles';
import {
  getDueSrsCards,
  loadSrsDeck,
  previewNextIntervalDays,
  reviewSrsCard,
  saveSrsDeck,
  syncSrsDeckFromProgress,
  type SrsDeckState,
  type SrsReviewQuality,
} from '../srsEngine';
import type {
  ActiveSubjectId,
  AggregatedStudentSummary,
} from '../studentAggregator';
import {
  getSubjectBySlug,
  parseCampusHashParams,
  routeToHref,
} from '../subjectRegistry';
import { buildClassroomReportsFromDevice } from '../teacherAnalytics';
import {
  CampusProgressBar,
  CampusSectionHeader,
  LanguageSwitcher,
} from '../ui/Primitives';
import { getTodayDateKey } from '../../modules/abaco/math/dailyBasics';
import { GuardianAvatar } from '../../guardians/GuardianAvatar';
import { SUBJECT_GUARDIANS } from '../../guardians/guardianCatalog';
import { GUARDIAN_COPY } from '../../guardians/guardianCopy';
import { buildHoyConKimuFromStorage } from '../hoyConKimuEngine';
import { LearningProfilePanel } from './LearningProfilePanel';
import { ProfessionalCampusPreview } from './ProfessionalCampusPreview';
import { BIRA_TUTOR_EVENT } from '../../modules/euskara/logic/biraTutor';
import { scrollBehavior } from '../motion';

const LazyTeacherDashboardView = lazy(() =>
  import('./TeacherDashboardView').then((m) => ({ default: m.TeacherDashboardView }))
);


interface StudentPanelViewProps {
  language: CampusLanguage;
  onChangeLanguage: (lang: CampusLanguage) => void;
  copy: CampusCopy;
  summary: AggregatedStudentSummary;
  onSaveDisplayName: (name: string) => void;
  onBackupRestored: () => void;
}

type AchievementFilter = 'all' | ActiveSubjectId | 'unlocked';
type PanelTab = 'alumno' | 'familia' | 'docente';

function resolveInitialPanelTab(): PanelTab {
  if (typeof window === 'undefined') return 'alumno';
  const hash = window.location.hash || '';
  const cleanPath = hash.replace(/^#\/?/, '').split('?')[0].toLowerCase();
  if (cleanPath === 'docente' || cleanPath === 'profesor') return 'docente';
  const params = parseCampusHashParams(hash);
  const tab=params.get('tab');
  return params.get('focus')==='srs'?'alumno':tab==='docente'?'docente':tab==='familia'?'familia':'alumno';
}

function readSyncedSrsDeck(language: CampusLanguage, todayKey: string): SrsDeckState {
  if (typeof window === 'undefined') return loadSrsDeck();
  const safeRead = (k: string) => {
    try {
      const raw = profileStorage.getItem(k);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };
  return syncSrsDeckFromProgress({
    mathRaw: safeRead(STORAGE_KEYS.abaco),
    musicRaw: safeRead(STORAGE_KEYS.musika),
    euskaraRaw: safeRead(STORAGE_KEYS.euskara),
    existingDeck: loadSrsDeck(),
    todayKey,
    language,
  });
}

function formatShortDate(timestampMs: number, language: CampusLanguage): string {
  if (!timestampMs) return '';
  try {
    const locale = language === 'eu' ? 'eu-ES' : language === 'en' ? 'en-US' : 'es-ES';
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
    }).format(new Date(timestampMs));
  } catch {
    return '';
  }
}

export function StudentPanelView({
  language,
  onChangeLanguage,
  copy,
  summary,
  onSaveDisplayName,
  onBackupRestored,
}: StudentPanelViewProps) {
  const guardianCopy = GUARDIAN_COPY[language];
  const [panelTab, setPanelTab] = useState<PanelTab>(() => resolveInitialPanelTab());
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(summary.displayName);
  const [nameSavedFeedback, setNameSavedFeedback] = useState(false);
  const [achievementFilter, setAchievementFilter] = useState<AchievementFilter>('all');
  const [backupFeedback, setBackupFeedback] = useState<{
    kind: 'success' | 'error';
    message: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingBackup,setPendingBackup]=useState<Extract<ReturnType<typeof parseCampusBackupJson>,{ok:true}>|null>(null);
  const backupReadGeneration=useRef(0);

  const t = (es: string, eu: string, en: string) =>
    language === 'eu' ? eu : language === 'en' ? en : es;

  const [day,setDay]=useState(getTodayDateKey);
  const [evidenceRevision,setEvidenceRevision]=useState(0);
  const [srsDeck, setSrsDeck] = useState<SrsDeckState>(() => readSyncedSrsDeck(language, day));

  useEffect(()=>{
    const refresh=()=>{setDay(getTodayDateKey());setEvidenceRevision(n=>n+1);};
    const onHash = () => {
      backupReadGeneration.current++;setPendingBackup(null);
      setPanelTab(resolveInitialPanelTab());
      const params = parseCampusHashParams(window.location.hash || '');
      if (params.get('focus') === 'srs') {
        window.setTimeout(() => {
          document.getElementById('srs-review')?.scrollIntoView({ behavior: scrollBehavior() });
        }, 60);
      }
    };
    window.addEventListener('focus',refresh);
    window.addEventListener('storage',refresh);
    window.addEventListener('ikasigune:progress-changed',refresh);
    window.addEventListener('ikasigune:backup-restored',refresh);
    window.addEventListener(BIRA_TUTOR_EVENT,refresh);
    window.addEventListener('hashchange', onHash);
    const timer=window.setInterval(()=>setDay(getTodayDateKey()),60000);
    return()=>{
      window.removeEventListener('focus',refresh);
      window.removeEventListener('storage',refresh);
      window.removeEventListener('ikasigune:progress-changed',refresh);
      window.removeEventListener('ikasigune:backup-restored',refresh);
      window.removeEventListener(BIRA_TUTOR_EVENT,refresh);
      window.removeEventListener('hashchange', onHash);
      window.clearInterval(timer);
    };
  },[]);

  useEffect(() => {
    const synced = readSyncedSrsDeck(language, day);
    setSrsDeck(synced);
    if (Object.keys(synced.cards).length > 0) {
      saveSrsDeck(synced);
    }
  }, [language, day, summary.totalXp, evidenceRevision]);

  const dueSrsCards = useMemo(() => getDueSrsCards(srsDeck, day), [srsDeck, day]);
  const totalSrsCards = Object.keys(srsDeck.cards).length;

  const teacherReports = useMemo(() => {
    if (panelTab !== 'docente') return [];
    return buildClassroomReportsFromDevice(
      undefined,
      ACTIVE_PROFILE_ID,
      day,
      language,
      copy.panel.defaultStudentName
    );
  }, [panelTab, day, language, copy.panel.defaultStudentName, summary.totalXp, evidenceRevision]);

  const handleGradeSrsCard = (cardId: string, quality: SrsReviewQuality) => {
    const target = srsDeck.cards[cardId];
    if (!target) return;
    const updatedCard = reviewSrsCard(target, quality, day);
    const nextDeck: SrsDeckState = {
      version: 1,
      cards: {
        ...srsDeck.cards,
        [cardId]: updatedCard,
      },
    };
    setSrsDeck(nextDeck);
    saveSrsDeck(nextDeck);
  };

  const hoyPlan = useMemo(
    () => buildHoyConKimuFromStorage(summary, language,day),
    [summary, language,day,evidenceRevision]
  );

  const pedagogy=useMemo(()=>buildPedagogicalPanel(hoyPlan.director,language,profileStorage),[hoyPlan.director,language,evidenceRevision]);

  const handleSubmitName = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = nameDraft.trim();
    if (!trimmed) return;
    onSaveDisplayName(trimmed);
    setEditingName(false);
    setNameSavedFeedback(true);
    window.setTimeout(() => setNameSavedFeedback(false), 2200);
  };

  const handleExportBackup = () => {
    try{
      const payload=exportCampusBackupFromStorage();
      downloadCampusBackupFile(payload,getTodayDateKey());
      setBackupFeedback({kind:'success',message:copy.panel.backupExportedMsg});
    }catch{setBackupFeedback({kind:'error',message:t('No se pudo leer o exportar el progreso local.','Ezin izan da tokiko aurrerapena irakurri edo esportatu.','Could not read or export local progress.')});}
  };
  const handleImportFileChange=async(event:ChangeEvent<HTMLInputElement>)=>{
    const generation=++backupReadGeneration.current;
    const file=event.target.files?.[0];event.target.value='';
    setPendingBackup(null);setBackupFeedback(null);
    if(!file)return;
    if(file.size>MAX_BACKUP_FILE_BYTES){setBackupFeedback({kind:'error',message:copy.panel.backupErrorInvalidFormat});return;}
    try{
      const text=await file.text();if(generation!==backupReadGeneration.current)return;
      const parsed=parseCampusBackupJson(text);
      if(parsed.ok===false){
        setBackupFeedback({kind:'error',message:parsed.errorCode==='invalid_json'?copy.panel.backupErrorInvalidJson:parsed.errorCode==='empty_backup'?copy.panel.backupErrorEmpty:copy.panel.backupErrorInvalidFormat});return;
      }
      setPendingBackup(parsed);
    }catch{if(generation===backupReadGeneration.current)setBackupFeedback({kind:'error',message:copy.panel.backupErrorInvalidJson});}
  };
  const confirmBackup=()=>{
    if(!pendingBackup)return;
    const result=applyCampusBackupToStorage(pendingBackup.backup);
    setPendingBackup(null);
    if(result.ok){onBackupRestored();setBackupFeedback({kind:'success',message:copy.panel.backupImportedMsg});}
    else setBackupFeedback({kind:'error',message:result.rolledBack?
      t('No se pudo restaurar la copia. Los datos anteriores se han conservado. Comprueba el espacio y los permisos del navegador.','Ezin izan da kopia leheneratu. Aurreko datuak gorde dira. Egiaztatu nabigatzailearen lekua eta baimenak.','Restore failed. Previous data was preserved. Check browser space and permissions.'):
      t('La restauración falló y no se pudo recuperar todo el estado anterior. No continúes practicando hasta revisar tus copias.','Leheneratzeak huts egin du eta ezin izan da aurreko egoera osoa berreskuratu. Ez jarraitu praktikatzen kopiak berrikusi arte.','Restore failed and not all previous state could be recovered. Check your backups before continuing practice.')});
  };

  const maxWeeklySessions = Math.max(
    1,
    ...summary.weeklyActivity.map((d) => d.sessionsCount)
  );
  const hasAnyWeeklyActivity = summary.weeklyActivity.some((d) => d.sessionsCount > 0);

  const filteredAchievements = summary.achievements.filter((ach) => {
    if (achievementFilter === 'all') return true;
    if (achievementFilter === 'unlocked') return ach.unlocked;
    return ach.subjectId === achievementFilter;
  });

  const initials = summary.displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'IK';

  return (
    <main className={`${CAMPUS_UI_CLASSES.container} space-y-7 py-5 sm:space-y-10 sm:py-8`}>
      <section data-testid="panel-audience" aria-labelledby="panel-audience-title" className="space-y-3">
        <h1 id="panel-audience-title" className="font-display text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">{t('Seguimiento del aprendizaje','Ikaskuntzaren jarraipena','Learning progress')}</h1>
        {panelTab === 'alumno' && (
          <nav aria-label={copy.panel.subjectsSectionTitle} className="grid gap-2 sm:grid-cols-3">
            {summary.subjects.map(snap => (
              <div key={snap.subjectId} className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 px-3 dark:border-slate-700">
                <span className="text-sm font-bold">{snap.subjectLabel}</span>
                <a href={routeToHref(snap.subjectId)} className={CAMPUS_UI_CLASSES.buttonBase + ' min-h-[44px] text-sm'} title={snap.appName}>
                  {copy.panel.openSubjectCta}<ArrowRight size={16} aria-hidden="true"/>
                </a>
              </div>
            ))}
          </nav>
        )}
        {panelTab === 'alumno' && <NextLearningStep context={hoyPlan.director} language={language}/>}
        <p className="text-sm text-slate-600 dark:text-slate-300">{t('Consulta el aprendizaje del perfil activo o los registros del aula local. Los XP son recompensas, no una calificación.','Ikusi profil aktiboaren ebidentziak edo alderatu nabigatzaile honetako profilak. XPak sariak dira, ez kalifikazioak.','View evidence for the active profile or compare profiles in this browser. XP is a reward, not a grade.')}</p>
        <nav aria-label={t('Vistas de seguimiento','Jarraipenaren ikuspegiak','Progress views')} className="grid gap-2 sm:grid-cols-3">
          {([
            { id:'alumno', Icon:User, title:t('Alumno','Ikaslea','Student'), detail:t('Mi siguiente objetivo y práctica.','Nire hurrengo helburua eta praktika.','My next goal and practice.') },
            { id:'familia', Icon:Users, title:t('Familia','Familia','Family'), detail:t('Evidencias y orientaciones para acompañar.','Ebidentziak eta laguntzeko orientabideak.','Evidence and guidance to support learning.') },
            { id:'docente', Icon:GraduationCap, title:t('Aula local','Tokiko ikasgela','Local classroom'), detail:t('Perfiles de este equipo e informes de aula.','Gailu honetako profilak eta ikasgelako txostenak.','Profiles on this device and classroom reports.') },
          ] as const).map(({id,Icon,title,detail})=><a key={id} href={`#/panel?tab=${id}`} aria-current={panelTab===id?'page':undefined} className={`flex min-h-[64px] items-start gap-3 rounded-xl border p-3 ${CAMPUS_UI_CLASSES.focusRing} ${panelTab===id?'border-[#4B6E2A] bg-[#F0F6E9] dark:border-[#84B354] dark:bg-[#243023]':'border-stone-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}><Icon className="mt-1 size-5 shrink-0 text-[#4B6E2A] dark:text-[#A9CE7A]" aria-hidden="true"/><span className="min-w-0"><span className="block text-sm font-bold text-slate-950 dark:text-white">{title}</span><span className="mt-1 block text-xs text-slate-600 dark:text-slate-300">{detail}</span></span></a>)}
        </nav>
        <p data-testid="panel-local-notice" className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">{t('Los datos de aprendizaje se guardan en este navegador. Los perfiles locales no son cuentas protegidas ni aulas sincronizadas.','Ikaskuntzaren datuak nabigatzaile honetan gordetzen dira. Tokiko profilak ez dira babestutako kontuak, ezta ikasgela sinkronizatuak ere.','Learning data stays in this browser. Local profiles are not protected accounts or synchronized classrooms.')}</p>
      </section>

      {panelTab === 'docente' ? (
        <Suspense
          fallback={
            <div role="status" className="grid min-h-[45vh] place-items-center p-8">
              <div
                aria-hidden="true"
                className="h-8 w-8 animate-spin rounded-full border-4 border-[#DCE4CE] border-t-[#4B6E2A]"
              />
            </div>
          }
        >
          <LazyTeacherDashboardView
            language={language}
            reports={teacherReports}
            activeProfileId={ACTIVE_PROFILE_ID}
            onSelectProfile={(id) => reloadForProfile(id)}
          />
        </Suspense>
      ) : panelTab==='familia' ? (
        <>
          <PedagogicalOverview data={pedagogy} language={language} audience="family" name={summary.displayName}/>
          <CampusDisclosure testId="family-detailed-evidence" title={t('Evolución por fechas y objetivos','Bilakaera daten eta helburuen arabera','Dated progress and goals')}>
            <LearningProfilePanel profile={pedagogy.profile} language={language}/>
          </CampusDisclosure>
          <a href="#/panel?tab=alumno" className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonSecondary}`}>{t('Ver actividades y copias de seguridad','Jarduerak eta segurtasun-kopiak ikusi','View activities and backups')}<ArrowRight size={16} aria-hidden="true"/></a>
        </>
      ) : (
        <>
      <PedagogicalOverview data={pedagogy} language={language} audience="student"/>
      <CampusDisclosure testId="student-detailed-evidence" title={t('Mi historial por objetivos y fechas','Nire historia helburuen eta daten arabera','My history by goal and date')}>
        <LearningProfilePanel context={hoyPlan.director} profile={pedagogy.profile} language={language}/>
      </CampusDisclosure>
      {/* 1. Student Identity & Campus Rank Hero Card */}
      <section className={`${CAMPUS_UI_CLASSES.surfaceCard} p-6 sm:p-8`}>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div
              aria-hidden="true"
              className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[#4B6E2A] font-display text-2xl font-bold text-white"
            >
              {initials}
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold tracking-wide text-[#3F5F22] dark:text-[#A9CE7A]">
                {copy.panel.kicker}
              </p>

              {editingName ? (
                <form
                  onSubmit={handleSubmitName}
                  className="flex flex-wrap items-center gap-2 pt-0.5"
                >
                  <label htmlFor="campus-student-name" className="sr-only">
                    {copy.panel.editNameLabel}
                  </label>
                  <input
                    id="campus-student-name"
                    type="text"
                    maxLength={32}
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    placeholder={copy.panel.editNamePlaceholder}
                    autoFocus
                    className="min-h-[40px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm font-semibold text-slate-900 focus:border-[#4B6E2A] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  <button
                    type="submit"
                    className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonPrimary} min-h-[40px] py-1.5 text-xs`}
                  >
                    {copy.panel.saveName}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(summary.displayName);
                      setEditingName(false);
                    }}
                    className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonSecondary} min-h-[40px] py-1.5 text-xs`}
                  >
                    ✕
                  </button>
                </form>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                    {summary.displayName}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(summary.displayName);
                      setEditingName(true);
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {nameSavedFeedback ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        <span>{copy.panel.savedName}</span>
                      </>
                    ) : (
                      <>
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.panel.changeName}</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <p className="max-w-xl text-sm text-slate-600 dark:text-slate-400">
                {copy.panel.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start">
            {summary.activeCompanions.length > 0 && (
              <div
                aria-label={copy.panel.companionsTitle}
                className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="flex gap-0.5">
                  {summary.activeCompanions.map((comp) => (
                    <GuardianAvatar
                      key={`${comp.subjectId}-${comp.name}`}
                      guardian={SUBJECT_GUARDIANS[comp.subjectId]}
                      size={36}
                    />
                  ))}
                </div>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {summary.activeCompanions.map((c) => c.name).join(' · ')}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.panel.backupPrintCta}</span>
            </button>

            <div className="no-print">
              <LanguageSwitcher
                language={language}
                onChange={onChangeLanguage}
                ariaLabel={copy.footer.languageLabel}
              />
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-4 rounded-xl border border-[#DCE4CE] bg-[#F2F5EA] px-4 py-3 dark:border-[#2A3B2B] dark:bg-[#172118]">
          <GuardianAvatar guardian="kimu" mood="thinking" size={64} />
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold text-[#3F5F22] dark:text-[#A9CE7A]">
              Kimu · {guardianCopy.roles.kimu}
            </p>
            <h2 className="text-sm font-bold text-slate-950 dark:text-white">{guardianCopy.panelTitle}</h2>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{guardianCopy.panelBody}</p>
          </div>
        </div>

        {/* Activity counters are not evidence of mastery. */}
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-[#DCE4CE] bg-[#F7F9F2] p-4 dark:border-[#2A3B2B] dark:bg-[#141D15]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#3F5F22] dark:text-[#A9CE7A]">
              <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
              <span>
                {language === 'eu'
                  ? 'Jardueren aurrerapen-erregistroa'
                  : language === 'en'
                  ? 'Recorded activity progress'
                  : 'Progreso registrado en actividades'}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  {language === 'eu' ? 'Mat. gaiak' : language === 'en' ? 'Math topics' : 'Temas mat.'}
                </p>
                <p className="font-display text-lg font-bold text-slate-950 tabular-nums dark:text-white">
                  {hoyPlan.masteryEvidence.mathTopicsMastered}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  {language === 'eu' ? 'Mus. ikasgaiak' : language === 'en' ? 'Music lessons' : 'Lecc. música'}
                </p>
                <p className="font-display text-lg font-bold text-slate-950 tabular-nums dark:text-white">
                  {hoyPlan.masteryEvidence.musicLessonsCompleted}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  {language === 'eu' ? 'Eusk. unitateak' : language === 'en' ? 'Basque units' : 'Unid. euskara'}
                </p>
                <p className="font-display text-lg font-bold text-slate-950 tabular-nums dark:text-white">
                  {hoyPlan.masteryEvidence.euskaraUnitsCompleted + hoyPlan.masteryEvidence.euskaraReadingsCompleted}
                </p>
              </div>
            </div>
            {summary.hasLegacyMathAccuracy && (
              <p className="mt-2.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                {language === 'eu'
                  ? 'Aurreko saio batzuek ez zituzten tarteko hutsak jasotzen; saio berriek benetako saiakera bakoitza neurtzen dute.'
                  : language === 'en'
                  ? 'Some earlier adventure records did not track intermediate mistakes; new sessions measure every attempt accurately.'
                  : 'Algunas aventuras guardadas antes no medían fallos intermedios; las nuevas sesiones registran cada intento real.'}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-stone-200/90 bg-stone-50/75 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Trophy className="h-4 w-4 text-[#A25E18] dark:text-[#F0B469]" aria-hidden="true" />
              <span>
                {language === 'eu'
                  ? 'Puntuak, izarrak eta motibazioa'
                  : language === 'en'
                  ? 'Points, stars & playful rewards'
                  : 'Puntos, estrellas y constancia'}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">XP</p>
                <p className="font-display text-lg font-bold text-slate-950 tabular-nums dark:text-white">
                  {summary.totalXp}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {language === 'eu' ? 'Izarrak' : language === 'en' ? 'Stars' : 'Estrellas'}
                </p>
                <p className="font-display text-lg font-bold text-slate-950 tabular-nums dark:text-white">
                  {hoyPlan.gameRewards.totalStars} ★
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {copy.panel.bestStreakLabel}
                </p>
                <p className="font-display text-lg font-bold text-slate-950 tabular-nums dark:text-white">
                  {summary.activeStreakDays} {copy.home.daysUnit}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {copy.panel.achievementsLabel}
                </p>
                <p className="font-display text-lg font-bold text-slate-950 tabular-nums dark:text-white">
                  {summary.unlockedAchievementsCount}/{summary.totalAchievementsCount}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Campus Rank Progress */}
        <div className="mt-7 space-y-2.5 border-t border-stone-200/80 pt-6 dark:border-slate-800">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <span className="font-display font-bold text-slate-950 dark:text-white">
              {copy.panel.campusRankLabel} {summary.campusRank.rankNumber} ·{' '}
              {summary.campusRank.title}
            </span>
            <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
              {summary.campusRank.xpToNextRank} {copy.panel.nextRankXp}
            </span>
          </div>
          <CampusProgressBar
            percent={summary.campusRank.progressPercent}
            barClass="bg-[#4B6E2A] dark:bg-[#84B354]"
            label={`${copy.panel.campusRankLabel} ${summary.campusRank.rankNumber}`}
          />
        </div>

        {/* 4 Summary Metrics */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-stone-50 p-4 dark:bg-slate-950/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {copy.panel.totalXpLabel}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-slate-950 tabular-nums dark:text-white">
              {summary.totalXp} XP
            </p>
          </div>
          <div className="rounded-xl bg-stone-50 p-4 dark:bg-slate-950/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {copy.panel.bestStreakLabel}
            </p>
            <p className="mt-1 flex items-center gap-1.5 font-display text-2xl font-bold text-slate-950 tabular-nums dark:text-white">
              <Flame className="h-5 w-5 text-[#A25E18]" aria-hidden="true" />
              <span>
                {summary.activeStreakDays} {copy.home.daysUnit}
              </span>
            </p>
          </div>
          <div className="rounded-xl bg-stone-50 p-4 dark:bg-slate-950/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {copy.panel.missionsTodayLabel}
            </p>
            <p className="mt-1 flex items-center gap-1.5 font-display text-2xl font-bold text-slate-950 tabular-nums dark:text-white">
              <Target className="h-5 w-5 text-[#0F7E86]" aria-hidden="true" />
              <span>
                {summary.completedDailyMissionsCount} / {summary.totalDailyMissionsCount}
              </span>
            </p>
          </div>
          <div className="rounded-xl bg-stone-50 p-4 dark:bg-slate-950/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {copy.panel.achievementsLabel}
            </p>
            <p className="mt-1 flex items-center gap-1.5 font-display text-2xl font-bold text-slate-950 tabular-nums dark:text-white">
              <Trophy className="h-5 w-5 text-[#4B6E2A] dark:text-[#A9CE7A]" aria-hidden="true" />
              <span>
                {summary.unlockedAchievementsCount} / {summary.totalAchievementsCount}
              </span>
            </p>
          </div>
        </div>
      </section>

      {import.meta.env.VITE_CAMPUS_PROFESSIONAL_DEMO === 'true' && <ProfessionalCampusPreview language={language}/>}

      {/* 1b. Visual Learning Insights: 7-Day Activity Chart + Subject XP Balance */}
      <section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]" aria-label={copy.panel.weeklyTitle}>
        {/* 7-Day Activity Bar Chart */}
        <div className={`${CAMPUS_UI_CLASSES.surfaceCard} flex flex-col justify-between gap-5 p-6`}>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-950 dark:text-white">
                <BarChart3 className="h-4.5 w-4.5 text-[#4B6E2A] dark:text-[#A9CE7A]" aria-hidden="true" />
                <span>{copy.panel.weeklyTitle}</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {copy.panel.weeklySub}
              </p>
            </div>
          </div>

          <div
            role="list"
            aria-label={copy.panel.weeklyTitle}
            className="grid grid-cols-7 items-end gap-2 pt-2 sm:gap-3"
          >
            {summary.weeklyActivity.map((day) => {
              const barPct =
                day.sessionsCount > 0
                  ? Math.max(18, Math.round((day.sessionsCount / maxWeeklySessions) * 100))
                  : 8;
              return (
                <div
                  key={day.dateKey}
                  role="listitem"
                  aria-label={`${day.shortLabel}: ${day.sessionsCount} ${copy.panel.weeklySessionsUnit}`}
                  className="flex flex-col items-center gap-2"
                >
                  <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                    {day.sessionsCount > 0 ? day.sessionsCount : '·'}
                  </span>
                  <div className="flex h-24 w-full items-end justify-center rounded-xl bg-stone-100/90 p-1.5 dark:bg-slate-800/60">
                    <div
                      style={{ height: `${barPct}%` }}
                      className={`w-full rounded-lg transition-all duration-300 ${
                        day.sessionsCount > 0
                          ? day.isToday
                            ? 'bg-[#4B6E2A] dark:bg-[#84B354]'
                            : 'bg-[#7A9C57] dark:bg-[#5E8636]'
                          : 'bg-stone-200 dark:bg-slate-700/70'
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-semibold ${
                      day.isToday
                        ? 'text-[#3F5F22] dark:text-[#A9CE7A]'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {day.isToday ? copy.panel.weeklyToday : day.shortLabel}
                  </span>
                </div>
              );
            })}
          </div>

          {!hasAnyWeeklyActivity && (
            <p className="rounded-xl bg-stone-50 px-3.5 py-2.5 text-xs text-slate-600 dark:bg-slate-950/60 dark:text-slate-400">
              {copy.panel.weeklyEmpty}
            </p>
          )}
        </div>

        {/* 3-Subject XP Balance Visual */}
        <div className={`${CAMPUS_UI_CLASSES.surfaceCard} flex flex-col justify-between gap-5 p-6`}>
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-950 dark:text-white">
                <PieChart className="h-4.5 w-4.5 text-[#4B6E2A] dark:text-[#A9CE7A]" aria-hidden="true" />
                <span>{copy.panel.balanceTitle}</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {copy.panel.balanceSub}
              </p>
            </div>

            <div className="space-y-4">
              {/* Segmented proportional bar */}
              <div
                role="img"
                aria-label={copy.panel.balanceTitle}
                className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              >
                {summary.totalXp > 0 ? (
                  summary.subjectXpShares.map((share) => {
                    const theme = SUBJECT_CHROMATIC_THEMES[share.themeKey];
                    if (share.xp <= 0) return null;
                    return (
                      <div
                        key={share.subjectId}
                        style={{ width: `${Math.max(4, share.percent)}%` }}
                        className={`h-full transition-all duration-300 ${theme.progressBarClass}`}
                        title={`${share.subjectLabel}: ${share.xp} XP (${share.percent}%)`}
                      />
                    );
                  })
                ) : (
                  <div className="h-full w-full bg-slate-200/80 dark:bg-slate-700/60" />
                )}
              </div>

              {/* Subject share legend */}
              <ul className="space-y-2.5">
                {summary.subjectXpShares.map((share) => {
                  const theme = SUBJECT_CHROMATIC_THEMES[share.themeKey];
                  return (
                    <li
                      key={share.subjectId}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`h-3 w-3 shrink-0 rounded-sm ${theme.progressBarClass}`}
                        />
                        <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
                          {share.subjectLabel}
                        </span>
                        <span className="hidden text-xs text-slate-600 dark:text-slate-400 sm:inline">
                          {share.appName}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums dark:text-slate-300">
                        {share.xp} XP · {share.percent}%
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {summary.totalXp === 0 ? (
            <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:bg-slate-950/60 dark:text-slate-400">
              {copy.panel.balanceEmpty}
            </p>
          ) : (
            (() => {
              const recMission =
                summary.dailyMissions.find((m) => m.subjectId === summary.recommendedSubjectId) ??
                summary.dailyMissions[0];
              if (!recMission) return null;
              const recTheme = SUBJECT_CHROMATIC_THEMES[recMission.themeKey];
              return (
                <a
                  href={recMission.dailyHref}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/75 px-3.5 py-2.5 text-xs transition-colors hover:border-slate-300 hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700"
                >
                  <div className="min-w-0">
                    <span className={`font-semibold ${recTheme.accentTextClass}`}>
                      {recMission.subjectLabel}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400"> · </span>
                    <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                      {recMission.title}
                    </span>
                  </div>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-900 dark:group-hover:text-white"
                    aria-hidden="true"
                  />
                </a>
              );
            })()
          )}
        </div>
      </section>

      {/* 2. Daily Missions across Active Subjects */}
      <section className="space-y-5" aria-labelledby="panel-missions-heading">
        <CampusSectionHeader
          titleId="panel-missions-heading"
          kicker={copy.panel.missionsTodayLabel}
          title={copy.panel.missionsSectionTitle}
          subtitle={copy.panel.missionsSectionSub}
        />

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {summary.dailyMissions.map((mission) => {
            const theme = SUBJECT_CHROMATIC_THEMES[mission.themeKey];
            const subjectDef = getSubjectBySlug(mission.subjectId);
            const SubjectIcon = subjectDef?.icon ?? Target;

            return (
              <article
                key={mission.id}
                className="flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div aria-hidden="true" className={`h-1 w-full ${theme.topStripClass}`} />
                <div className="flex flex-1 flex-col justify-between gap-5 px-6 pb-6 pt-2">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className={`inline-flex items-center gap-1.5 ${theme.accentTextClass}`}>
                        <SubjectIcon className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {mission.subjectLabel} · {mission.appName}
                        </span>
                      </span>
                      <span className="font-mono font-semibold text-slate-600 tabular-nums dark:text-slate-300">
                        +{mission.rewardXp} XP
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                      {mission.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {mission.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        mission.completedToday
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {mission.completedToday ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Clock className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>
                        {mission.completedToday
                          ? copy.panel.missionDoneLabel
                          : copy.panel.missionPendingLabel}
                      </span>
                    </span>

                    <a
                      href={mission.dailyHref}
                      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 ${theme.accentBgClass} ${theme.accentHoverBgClass}`}
                    >
                      <span>{copy.panel.missionGoCta}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. Progress by Subject */}
      <section className="space-y-5" aria-labelledby="panel-subjects-heading">
        <CampusSectionHeader
          titleId="panel-subjects-heading"
          kicker={copy.home.subjectsKicker}
          title={copy.panel.subjectsSectionTitle}
          subtitle={copy.panel.subjectsSectionSub}
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {summary.subjects.map((snap) => {
            const theme = SUBJECT_CHROMATIC_THEMES[snap.themeKey];
            const subjectDef = getSubjectBySlug(snap.subjectId);
            const Icon = subjectDef?.icon ?? Trophy;

            return (
              <div
                key={snap.subjectId}
                className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div aria-hidden="true" className={`h-1.5 w-full ${theme.topStripClass}`} />
                <div className="space-y-5 p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${theme.softSurfaceClass} ${theme.accentTextClass}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className={`text-xs font-semibold ${theme.accentTextClass}`}>
                          {snap.subjectLabel}
                        </p>
                        <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                          {snap.appName}
                        </h3>
                      </div>
                    </div>


                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                      <span className="text-slate-700 dark:text-slate-200">
                        {copy.home.levelLabel} {snap.level} · {snap.levelTitle}
                      </span>
                      <span className={theme.accentTextClass}>{snap.xp} XP</span>
                    </div>
                    <CampusProgressBar
                      percent={snap.levelPercent}
                      barClass={theme.progressBarClass}
                      label={`${snap.appName} ${copy.home.levelLabel} ${snap.level}`}
                    />
                  </div>

                  <dl className="grid grid-cols-2 gap-3 border-t border-slate-200/80 pt-4 sm:grid-cols-4 dark:border-slate-800">
                    {snap.metrics.map((metric) => (
                      <div key={metric.label}>
                        <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {metric.label}
                        </dt>
                        <dd className="mt-0.5 font-display text-lg font-bold text-slate-950 tabular-nums dark:text-white">
                          {metric.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Real Achievements Catalog with Functional Filter Tabs */}
      <section className="space-y-5" aria-labelledby="panel-achievements-heading">
        <CampusSectionHeader
          titleId="panel-achievements-heading"
          kicker={`${summary.unlockedAchievementsCount} / ${summary.totalAchievementsCount}`}
          title={copy.panel.achievementsSectionTitle}
          subtitle={copy.panel.achievementsSectionSub}
          rightSlot={
            <div
              role="group"
              aria-label={copy.panel.achievementsSectionTitle}
              className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
            >
              {(
                [
                  { id: 'all', label: copy.panel.filterAll },
                  { id: 'matematicas', label: copy.nav.math },
                  { id: 'musica', label: copy.nav.music },
                  { id: 'euskara', label: copy.nav.euskara },
                  { id: 'unlocked', label: copy.panel.filterUnlocked },
                ] as { id: AchievementFilter; label: string }[]
              ).map((tab) => {
                const active = achievementFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAchievementFilter(tab.id)}
                    aria-pressed={active}
                    className={`min-h-[34px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-950 shadow-xs dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          }
        />

        {filteredAchievements.length === 0 ? (
          <div className={`${CAMPUS_UI_CLASSES.surfaceCard} p-8 text-center text-sm text-slate-600 dark:text-slate-400`}>
            {copy.panel.recentEmpty}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAchievements.map((ach) => {
              const theme = SUBJECT_CHROMATIC_THEMES[ach.themeKey];
              return (
                <article
                  key={ach.id}
                  className={`flex flex-col justify-between gap-3 rounded-2xl border p-5 transition-colors ${
                    ach.unlocked
                      ? 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                      : 'border-slate-200/70 bg-slate-50/70 dark:border-slate-800/80 dark:bg-slate-900/50'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-semibold ${theme.accentTextClass}`}>
                        {ach.subjectLabel}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          ach.unlocked
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {ach.unlocked ? (
                          <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {ach.unlocked
                            ? copy.panel.unlockedStatus
                            : copy.panel.lockedStatus}
                        </span>
                      </span>
                    </div>

                    <h3
                      className={`font-display text-base font-bold ${
                        ach.unlocked
                          ? 'text-slate-950 dark:text-white'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {ach.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {ach.description}
                    </p>
                  </div>

                  <p className="border-t border-slate-200/70 pt-2.5 font-mono text-[11px] font-medium text-slate-500 tabular-nums dark:border-slate-800 dark:text-slate-400">
                    {ach.progressLabel}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Recent Activity + Local Storage Transparency */}
      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]" aria-labelledby="panel-recent-heading">
        <div className={`${CAMPUS_UI_CLASSES.surfaceCard} p-6`}>
          <div className="mb-4 space-y-1">
            <h2
              id="panel-recent-heading"
              className="font-display text-xl font-bold text-slate-950 dark:text-white"
            >
              {copy.panel.recentSectionTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {copy.panel.recentSectionSub}
            </p>
          </div>

          {summary.recentActivities.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-600 dark:bg-slate-950/60 dark:text-slate-400">
              {copy.panel.recentEmpty}
            </p>
          ) : (
            <ul className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {summary.recentActivities.map((item) => {
                const theme = SUBJECT_CHROMATIC_THEMES[item.themeKey];
                return (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <span className={`font-semibold ${theme.accentTextClass}`}>
                          {item.subjectLabel}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">{item.detail}</span>
                        {item.timestampMs > 0 && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span>{formatShortDate(item.timestampMs, language)}</span>
                          </>
                        )}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                      +{item.xpEarned} XP
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className={`${CAMPUS_UI_CLASSES.surfaceCard} flex flex-col justify-between gap-5 p-6`}>
          <div className="space-y-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#F2F5EA] text-[#3F5F22] dark:bg-[#172118] dark:text-[#A9CE7A]">
              <HardDrive className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              {copy.panel.storageNoticeTitle}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {copy.panel.storageNoticeBody}
            </p>
          </div>

          <div className="no-print space-y-3">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleExportBackup}
                className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonPrimary} min-h-[40px] flex-1 px-3.5 py-2 text-xs`}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{copy.panel.backupExportCta}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`${CAMPUS_UI_CLASSES.buttonBase} ${CAMPUS_UI_CLASSES.buttonSecondary} min-h-[40px] flex-1 px-3.5 py-2 text-xs`}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>{copy.panel.backupImportCta}</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFileChange}
                aria-label={copy.panel.backupImportCta}
                tabIndex={-1}
                className="sr-only"
              />
            </div>
            {pendingBackup&&<section data-testid="backup-confirmation" className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100" aria-label={t('Confirmar restauración','Berretsi leheneratzea','Confirm restore')}>
              <h3 className="font-bold">{t('Revisar antes de restaurar','Berrikusi leheneratu aurretik','Review before restoring')}</h3>
              <p>{t('La copia sustituirá el progreso del perfil activo, incluidas las materias no presentes en el archivo. No modifica la cuenta remota ni otros perfiles locales. Exporta antes la copia actual.','Kopiak profil aktiboaren aurrerapena ordeztuko du, fitxategian falta diren ikasgaiak barne. Ez du urruneko kontua edo beste tokiko profilak aldatuko. Esportatu uneko kopia lehenik.','This backup replaces the active profile’s progress, including subjects absent from the file. It does not change the remote account or other local profiles. Export the current backup first.')}</p>
              <p className="break-words">{t('Alias de la copia','Kopiaren izengoitia','Backup nickname')}: {pendingBackup.summary.displayName??'—'} · {t('Materias incluidas','Barneko ikasgaiak','Included subjects')}: {pendingBackup.summary.subjectsIncluded.join(', ')||'—'}</p>
              <div className="flex flex-wrap gap-2"><button type="button" className={CAMPUS_UI_CLASSES.buttonBase+' '+CAMPUS_UI_CLASSES.buttonSecondary} onClick={()=>setPendingBackup(null)}>{t('Cancelar','Utzi','Cancel')}</button><button type="button" className={CAMPUS_UI_CLASSES.buttonBase+' '+CAMPUS_UI_CLASSES.buttonPrimary} onClick={confirmBackup}>{t('Sustituir progreso local','Ordeztu tokiko aurrerapena','Replace local progress')}</button></div>
            </section>}

            {backupFeedback && (
              <div
                role={backupFeedback.kind==='error'?'alert':'status'}
                className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                  backupFeedback.kind === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300'
                }`}
              >
                {backupFeedback.kind === 'success' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{backupFeedback.message}</span>
              </div>
            )}
          </div>

          <div className="space-y-1.5 border-t border-slate-200/80 pt-3.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <p className="leading-relaxed">
              {t(
                'Nota: los audios o archivos MIDI propios subidos a la Biblioteca de MusikaLab se guardan localmente en IndexedDB y no se incrustan en el archivo JSON ligero.',
                'Oharra: MusikaLab liburutegira igotako audio edo MIDI propioak nabigatzaileko IndexedDB-n gordetzen dira eta ez dira JSON arinean sartzen.',
                'Note: custom audio/MIDI files uploaded to MusikaLab Sound Library stay locally in browser IndexedDB and are not embedded in the lightweight JSON backup.'
              )}
            </p>
            <p className="font-medium">Ábaco Vivo · MusikaLab · Euskara Gunea · SRS</p>
          </div>
        </div>
      </section>

      {/* 6. Unified Spaced-Repetition Review Queue (Leitner + SM-2) */}
      <section id="srs-review" className="space-y-5" aria-labelledby="panel-srs-heading">
        <CampusSectionHeader
          titleId="panel-srs-heading"
          kicker={t('Repetición espaciada · Leitner / SM-2', 'Tarte-errepasoa · Leitner / SM-2', 'Spaced Repetition · Leitner / SM-2')}
          title={t('Repaso Inteligente Hoy (SRS)', 'Gaurko Errepaso Adimenduna (SRS)', 'Smart Review Today (SRS)')}
          subtitle={t(
            'Detecta automáticamente los temas, conceptos musicales y capítulos con fallos y programa cuándo repasarlos para consolidarlos en memoria a largo plazo.',
            'Akatsak izandako gaiak, musika-kontzeptuak eta kapituluak automatikoki detektatzen ditu eta epe luzeko memorian finkatzeko programatzen ditu.',
            'Automatically gathers weak math topics, musical concepts, and Basque chapters and schedules optimal long-term memory reviews.'
          )}
        />

        {dueSrsCards.length === 0 ? (
          <div className={`${CAMPUS_UI_CLASSES.surfaceCard} flex flex-wrap items-center justify-between gap-4 p-6`}>
            <div className="flex items-center gap-3.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                <Brain className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-base font-bold text-slate-950 dark:text-white">
                  {totalSrsCards === 0
                    ? t('Sin conceptos pendientes todavía', 'Oraindik ez dago errepaso-txartelik', 'No weak spots queued yet')
                    : t('¡Todo el repaso de hoy completado!', 'Gaurko errepaso guztiak osatuta!', 'All reviews due today are complete!')}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {totalSrsCards === 0
                    ? t(
                        'Cuando aparezca algún fallo en Ábaco Vivo, MusikaLab o Euskara Gunea, se añadirá aquí automáticamente.',
                        'Ábaco Vivo, MusikaLab edo Euskara Gunean akats bat sortzean, automatikoki gehituko da hemen.',
                        'Whenever you miss items in Ábaco Vivo, MusikaLab, or Euskara Gunea, they will automatically appear here.'
                      )
                    : t(
                        `Tienes ${totalSrsCards} tarjetas programadas para próximos días.`,
                        `${totalSrsCards} txartel dituzu datozen egunetarako programatuta.`,
                        `You have ${totalSrsCards} scheduled review cards coming up in future days.`
                      )}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {dueSrsCards.slice(0, 9).map((card) => {
              const theme = SUBJECT_CHROMATIC_THEMES[card.subjectId];
              const goodDays = previewNextIntervalDays(card, 'good');
              const easyDays = previewNextIntervalDays(card, 'easy');
              const subjectName =
                card.subjectId === 'matematicas'
                  ? copy.nav.math
                  : card.subjectId === 'musica'
                  ? copy.nav.music
                  : copy.nav.euskara;

              return (
                <article
                  key={card.id}
                  className="flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900"
                >
                  <div aria-hidden="true" className={`h-1 w-full ${theme.topStripClass}`} />
                  <div className="space-y-3 px-5 pb-5 pt-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-semibold ${theme.accentTextClass}`}>
                        {subjectName}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {t('Caja', 'Kutxa', 'Box')} {card.box}/5
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                        {card.label}
                      </h3>
                      {card.detail && (
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {card.detail}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 border-t border-slate-200/80 pt-3 dark:border-slate-800">
                      <a
                        href={card.href}
                        className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-white transition-colors ${theme.accentBgClass} ${theme.accentHoverBgClass}`}
                      >
                        <span>{t('Practicar ahora', 'Praktikatu orain', 'Practice now')}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>

                      <div className="no-print grid grid-cols-3 gap-1.5" role="group" aria-label={t('Autoevaluación SRS', 'SRS autoebaluazioa', 'SRS self-grade')}>
                        <button
                          type="button"
                          onClick={() => handleGradeSrsCard(card.id, 'again')}
                          className="min-h-[34px] rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-800 transition-colors hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200 cursor-pointer"
                        >
                          {t('Difícil · 1d', 'Zaila · 1e', 'Again · 1d')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGradeSrsCard(card.id, 'good')}
                          className="min-h-[34px] rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-800 transition-colors hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200 cursor-pointer"
                        >
                          {t(`Bien · +${goodDays}d`, `Ondo · +${goodDays}e`, `Good · +${goodDays}d`)}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGradeSrsCard(card.id, 'easy')}
                          className="min-h-[34px] rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200 cursor-pointer"
                        >
                          {t(`Fácil · +${easyDays}d`, `Erraza · +${easyDays}e`, `Easy · +${easyDays}d`)}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
        </>
      )}
    </main>
  );
}
