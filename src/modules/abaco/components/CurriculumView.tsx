import { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Cpu,
  Flame,
  FlaskConical,
  Gamepad2,
  GitBranch,
  GraduationCap,
  Lightbulb,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ADVENTURE_ASSETS,
  AdventureChapterId,
  AdventureWorldId,
  getAdventureChaptersByWorld,
} from '../game/adventureEngine';
import { buildProgressReportText } from '../math/adaptiveEngine';
import {
  AGE_TRACKS,
  AgeTrackId,
  BRANCH_FILTERS,
  BranchCategory,
  HERO_IMAGE_URL,
  LabId,
  TopicId,
  getTopicById,
  getTopicsForTrack,
  getTrackById,
} from '../math/curriculum';
import {
  INTEREST_THEMES,
  InterestId,
  getInterestById,
} from '../math/interests';
import {
  StudentProgress,
  ViewMode,
  getKiboFriendshipPoints,
  getLevelInfo,
  getOverallAccuracy,
  getTrackMasteryAverage,
  getUnlockedKiboAccessories,
} from '../math/progressStore';
import {
  CompanionId,
  KiboAccessoryId,
  getBranchVisual,
  getCompanionById,
  getCompanionHomeLines,
  getMasteryStars,
  getStageTheme,
} from '../math/stageTheme';
import { DailyChallengeCard } from './DailyChallengeCard';
import { KiboOnboardingCard } from './KiboOnboardingCard';
import { MascotGuide } from './MascotGuide';
import { srcSetFor } from '../../../assets/images';

interface CurriculumViewProps {
  progress: StudentProgress;
  onSelectTrack: (trackId: AgeTrackId) => void;
  onSelectCompanion: (companionId: CompanionId) => void;
  onSelectInterest: (interestId: InterestId) => void;
  onStartTopic: (topicId: TopicId) => void;
  onOpenLab: (labId: LabId) => void;
  onOpenMap: () => void;
  onStartArcade: () => void;
  onLaunchAdventure?: (world: AdventureWorldId, chapterId?: AdventureChapterId) => void;
  onKiboHighFive?: () => void;
  onKiboRiddleSolved?: () => void;
  onSelectKiboAccessory?: (accessoryId: KiboAccessoryId) => void;
  onUpdateStudentName?: (name: string) => void;
  onCompleteOnboarding: (payload: {
    studentName: string;
    trackId: AgeTrackId;
    interestId: InterestId;
  }) => void;
  onSkipOnboarding: () => void;
  onReopenOnboarding: () => void;
  onSetViewMode: (mode: ViewMode) => void;
  onToggleSound: (enabled: boolean) => void;
  onTopicMissedInDaily?: (topicId: TopicId) => void;
  onCompleteDailyChallenge: (correct: number, total: number) => {
    xpEarned: number;
    alreadyCompletedToday: boolean;
  };
  autoStartDaily?: boolean;
}

function BranchIcon({ category, className }: { category: BranchCategory; className?: string }) {
  switch (category) {
    case 'numeros':
      return <Calculator className={className} aria-hidden="true" />;
    case 'medidas-geometria':
      return <Compass className={className} aria-hidden="true" />;
    case 'algebra-funciones':
      return <Cpu className={className} aria-hidden="true" />;
    case 'problemas':
      return <Lightbulb className={className} aria-hidden="true" />;
  }
}

export function CurriculumView({
  progress,
  onSelectTrack,
  onSelectCompanion,
  onSelectInterest,
  onStartTopic,
  onOpenLab,
  onOpenMap,
  onStartArcade,
  onLaunchAdventure,
  onKiboHighFive,
  onKiboRiddleSolved,
  onSelectKiboAccessory,
  onUpdateStudentName,
  onCompleteOnboarding,
  onSkipOnboarding,
  onReopenOnboarding,
  onSetViewMode,
  onToggleSound,
  onTopicMissedInDaily,
  onCompleteDailyChallenge,
  autoStartDaily,
}: CurriculumViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState<Record<string, boolean>>({});
  const [failedTracks, setFailedTracks] = useState<Record<string, boolean>>({});
  const [branchFilter, setBranchFilter] = useState<'todos' | BranchCategory>('todos');
  const [showAllStudentMissions, setShowAllStudentMissions] = useState(false);
  const [companionLineIndex, setCompanionLineIndex] = useState(0);
  const [expandedCpa, setExpandedCpa] = useState<Record<string, boolean>>({});
  const [reportCopied, setReportCopied] = useState(false);

  const handleCopyReport = async () => {
    const text = buildProgressReportText(progress);
    try {
      await navigator.clipboard.writeText(text);
      setReportCopied(true);
      window.setTimeout(() => setReportCopied(false), 2600);
    } catch {
      // Fallback ignored safely in restricted iframe
    }
  };

  const isTeacherMode = progress.viewMode === 'docente';

  const handleSelectTrack = (trackId: AgeTrackId) => {
    setBranchFilter('todos');
    setShowAllStudentMissions(false);
    setCompanionLineIndex(0);
    onSelectTrack(trackId);
  };

  const handleSelectCompanion = (companionId: CompanionId) => {
    setCompanionLineIndex(0);
    onSelectCompanion(companionId);
  };

  const activeTrack = getTrackById(progress.selectedTrack);
  const stageTheme = getStageTheme(progress.selectedTrack);
  const activeCompanion = getCompanionById(progress.selectedCompanion);
  const companionLines = getCompanionHomeLines(progress.selectedCompanion, progress.studentName);
  const activeCompanionLine = companionLines[companionLineIndex % companionLines.length];
  const activeTopics = getTopicsForTrack(progress.selectedTrack);
  const filteredTopics =
    branchFilter === 'todos'
      ? activeTopics
      : activeTopics.filter((t) => t.category === branchFilter);
  const levelInfo = getLevelInfo(progress.xp);
  const accuracy = getOverallAccuracy(progress);
  const activeTrackMastery = getTrackMasteryAverage(progress, progress.selectedTrack);

  // Recommend the first topic in the active track below 80% mastery
  const recommendedTopic =
    activeTopics.find((t) => (progress.topics[t.id]?.mastery ?? 0) < 80) ?? activeTopics[0];

  const hasCustomName =
    progress.studentName.trim().length > 0 && progress.studentName.trim() !== 'Estudiante';

  // Age-adaptive hero media: illustrated world map in Student Mode for all 3 age worlds
  const heroMedia =
    !isTeacherMode && progress.selectedTrack === 'exploradores'
      ? {
          key: 'island',
          src: ADVENTURE_ASSETS.islandMap,
          alt: 'Diorama 3D de El valle de los números con 6 videojuegos interactivos para 8–10 años',
          caption: 'El valle de los números · 6 videojuegos 2D',
          clickableWorld: 'exploradores' as AdventureWorldId,
        }
      : !isTeacherMode && progress.selectedTrack === 'constructores'
      ? {
          key: 'citadel',
          src: ADVENTURE_ASSETS.citadelMap,
          alt: 'Diorama 3D de La ciudadela geométrica con 6 videojuegos interactivos para 11–13 años',
          caption: 'La ciudadela geométrica · 6 videojuegos 2D',
          clickableWorld: 'constructores' as AdventureWorldId,
        }
      : !isTeacherMode && progress.selectedTrack === 'estrategas'
      ? {
          key: 'orbital',
          src: ADVENTURE_ASSETS.orbitalMap,
          alt: 'Diorama 3D de Los dominios de la lógica con 6 videojuegos interactivos para 14–16 años',
          caption: 'Los dominios de la lógica · 6 videojuegos 2D',
          clickableWorld: 'estrategas' as AdventureWorldId,
        }
      : {
          key: 'studio',
          src: HERO_IMAGE_URL,
          alt: 'Poliedros geométricos, compás de latón, escuadras acrílicas y cuadrícula sobre mesa de estudio luminosa',
          caption: null,
          clickableWorld: null,
        };

  // In Student Mode, avoid dumping 25 cards at once when viewing "Todos"
  const visibleTopics =
    !isTeacherMode &&
    stageTheme.useMissionGrid &&
    branchFilter === 'todos' &&
    !showAllStudentMissions
      ? filteredTopics.slice(0, 6)
      : filteredTopics;

  const hiddenMissionCount = filteredTopics.length - visibleTopics.length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-9 space-y-8 sm:space-y-10">
      {/* 0. Workspace Audience & Stage Bar (keeps TopBar 3-zone contract untouched) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Cambiar entre Modo Alumno y Vista Familias y Docentes"
          className="inline-flex items-center gap-1 p-1 bg-white/90 border border-slate-200 rounded-xl shadow-2xs self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isTeacherMode}
            onClick={() => onSetViewMode('alumno')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              !isTeacherMode
                ? 'bg-[#58527A] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Modo Alumno
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isTeacherMode}
            onClick={() => onSetViewMode('docente')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              isTeacherMode
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
            Familias y Docentes
          </button>
        </div>

        {/* Fast Age-Stage Switcher always 1 tap away */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto max-w-full">
          <span className="text-xs font-medium text-slate-500 hidden md:inline">Etapa:</span>
          <div
            role="tablist"
            aria-label="Selector rápido de etapa de edad"
            className="inline-flex items-center gap-1 p-1 bg-white/90 border border-slate-200 rounded-xl shadow-2xs max-w-full overflow-x-auto no-scrollbar"
          >
            {AGE_TRACKS.map((track) => {
              const selected = track.id === progress.selectedTrack;
              return (
                <button
                  key={track.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleSelectTrack(track.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {track.ageRange}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onToggleSound(!progress.soundEnabled)}
            aria-label={progress.soundEnabled ? 'Silenciar efectos de sonido' : 'Activar efectos de sonido'}
            title={progress.soundEnabled ? 'Sonido activado' : 'Sonido silenciado'}
            className="no-print inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/90 border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 shadow-2xs transition-colors shrink-0"
          >
            {progress.soundEnabled ? (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* 0b. Guided 30-Second Inline Welcome Card with Ku (first visit in Student Mode) */}
      {!isTeacherMode && !progress.onboardingCompleted && (
        <KiboOnboardingCard
          initialName={progress.studentName}
          initialTrack={progress.selectedTrack}
          initialInterest={progress.selectedInterest}
          onComplete={onCompleteOnboarding}
          onSkip={onSkipOnboarding}
        />
      )}

      {/* ===================== MODO ALUMNO (KID-FIRST, ZERO JARGON) ===================== */}
      {!isTeacherMode ? (
        <>
          {/* 1. Age-Adaptive Visual Hero */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-4">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-slate-600">
                <span style={{ color: stageTheme.accentHex }}>
                  {hasCustomName ? `¡Hola, ${progress.studentName}!` : stageTheme.modeLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Nivel {levelInfo.level}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[#58527A] tabular-nums">{progress.xp} XP</span>
                {progress.dailyStreak > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[#A25E18] tabular-nums">
                      <Flame className="w-3.5 h-3.5 fill-amber-400" aria-hidden="true" />
                      {progress.dailyStreak} {progress.dailyStreak === 1 ? 'día' : 'días'}
                    </span>
                  </>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.08] [text-wrap:balance]">
                {stageTheme.heroTitle}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                {stageTheme.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onLaunchAdventure
                      ? onLaunchAdventure(progress.selectedTrack as AdventureWorldId)
                      : onStartArcade()
                  }
                  className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-bold rounded-xl transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${stageTheme.primaryBtnClass}`}
                >
                  <Gamepad2 className="w-4 h-4" aria-hidden="true" />
                  {progress.selectedTrack === 'exploradores'
                    ? 'Jugar en La Isla con Ku'
                    : progress.selectedTrack === 'constructores'
                    ? 'Jugar en La Ciudadela con Ku'
                    : 'Jugar en La Estación Orbital'}
                </button>
                <button
                  type="button"
                  onClick={() => onStartTopic(recommendedTopic.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold rounded-xl transition-all whitespace-nowrap shrink-0 ${stageTheme.secondaryBtnClass}`}
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  Practicar {recommendedTopic.shortTitle}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div
                className={`relative h-full min-h-[250px] rounded-2xl overflow-hidden bg-slate-100 ${
                  progress.selectedTrack === 'exploradores'
                    ? 'border-2 border-[#EEDFC8]'
                    : 'border border-slate-200'
                }`}
              >
                {!heroImgFailed[heroMedia.key] ? (
                  <img
                    src={heroMedia.src}
                    srcSet={srcSetFor(heroMedia.src)}
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    alt={heroMedia.alt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setHeroImgFailed((prev) => ({ ...prev, [heroMedia.key]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full math-grid-bg flex flex-col items-center justify-center p-8 text-center">
                    <span className="font-display text-2xl font-bold text-slate-900">Ábaco Vivo</span>
                    <span className="text-sm text-slate-600 mt-1">Taller visual de matemáticas</span>
                  </div>
                )}

                {heroMedia.caption && heroMedia.clickableWorld && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/70 to-transparent"
                    />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-display font-bold text-white drop-shadow-xs">
                        {heroMedia.caption}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onLaunchAdventure
                            ? onLaunchAdventure(heroMedia.clickableWorld!)
                            : onStartArcade()
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-900 bg-white/95 hover:bg-white rounded-lg shadow-xs whitespace-nowrap shrink-0"
                      >
                        Abrir mapa
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* One main guardian presentation; onboarding takes its place on the first visit. */}
          {progress.onboardingCompleted && (
            <MascotGuide
              companionId={progress.selectedCompanion}
              mood={progress.currentStreak >= 3 ? 'celebrate' : 'happy'}
              trackId={progress.selectedTrack}
              headline={`${activeCompanion.stageName} · ${activeCompanion.roleLabel}`}
              message={activeCompanionLine}
              compact={false}
              actionLabel={
                progress.selectedCompanion === 'kibo-mini'
                  ? '¡Otro truco!'
                  : 'Otro comentario'
              }
              onAction={() => setCompanionLineIndex((i) => i + 1)}
              showFriendSwitcher={false}
              onSelectCompanion={handleSelectCompanion}
              enableBonding={true}
              soundEnabled={progress.soundEnabled}
              studentName={progress.studentName}
              friendshipPoints={getKiboFriendshipPoints(progress)}
              highFives={progress.kiboHighFives ?? 0}
              riddlesSolved={progress.kiboRiddlesSolved ?? 0}
              equippedAccessoryId={progress.kiboAccessoryId ?? 'ninguno'}
              unlockedAccessoryIds={getUnlockedKiboAccessories(progress)}
              onHighFive={onKiboHighFive}
              onRiddleSolved={onKiboRiddleSolved}
              onSelectAccessory={onSelectKiboAccessory}
              onUpdateStudentName={onUpdateStudentName}
            />
          )}

          {/* 3. Reto del Día (3 minutos) + 7-Day Flame Streak */}
          <div id="abaco-daily-challenge" className="scroll-mt-24">
            <DailyChallengeCard
              progress={progress}
              onCompleteDaily={onCompleteDailyChallenge}
              onTopicMissed={onTopicMissedInDaily}
              autoStartDaily={autoStartDaily}
            />
          </div>

          {/* 3b. Friendly Rematch Strip (Repaso exprés con Ku) when topics need another try */}
          {progress.reviewTopics.length > 0 && (
            <section
              aria-label="Repaso exprés con Ku"
              className="rounded-2xl bg-[#FFFBEB] border border-amber-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800">
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    Revancha con Ku · {progress.reviewTopics.length}{' '}
                    {progress.reviewTopics.length === 1 ? 'reto guardado' : 'retos guardados'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-amber-950/90">
                  Estos temas se resistieron un poco antes. Consigue 2 aciertos limpios y Ku los marcará como conquistados.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {progress.reviewTopics.slice(0, 3).map((tid) => {
                  const t = getTopicById(tid);
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => onStartTopic(tid)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-amber-950 bg-white border border-amber-300 hover:border-amber-500 rounded-xl transition-colors whitespace-nowrap"
                    >
                      <span>{t.shortTitle}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* 4. Direct 2D Videogames Strip (8-10, 11-13 & 14-16) */}
          <section
            aria-label="Videojuegos 2D con Ku para esta etapa"
            className={`rounded-2xl p-5 sm:p-6 space-y-4 ${
              progress.selectedTrack === 'estrategas'
                ? 'bg-blue-50/60 border border-blue-200'
                : progress.selectedTrack === 'constructores'
                ? 'bg-teal-50/60 border border-teal-200'
                : 'bg-[#FFF9F0] border-2 border-[#EEDFC8]'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <div
                  className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                    progress.selectedTrack === 'estrategas'
                      ? 'text-[#2563EB]'
                      : progress.selectedTrack === 'constructores'
                      ? 'text-[#0F766E]'
                      : 'text-[#C2410C]'
                  }`}
                >
                  <Gamepad2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {progress.selectedTrack === 'estrategas'
                      ? '6 videojuegos · 14–16 años'
                      : progress.selectedTrack === 'constructores'
                      ? '6 videojuegos · 11–13 años'
                      : '6 videojuegos · 8–10 años'}
                  </span>
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  {progress.selectedTrack === 'estrategas'
                    ? 'Aventuras de La Estación Orbital'
                    : progress.selectedTrack === 'constructores'
                    ? 'Aventuras de La Ciudadela del Taller'
                    : 'Aventuras de La Isla de los Números'}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  onLaunchAdventure
                    ? onLaunchAdventure(progress.selectedTrack as AdventureWorldId)
                    : onStartArcade()
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-900 bg-white border border-slate-200 hover:border-slate-300 rounded-xl transition-colors self-start whitespace-nowrap shrink-0"
              >
                {progress.selectedTrack === 'exploradores'
                  ? 'Ver mapa de la Isla'
                  : 'Ver mapa completo'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {getAdventureChaptersByWorld(progress.selectedTrack as AdventureWorldId).map((ch) => {
                const stars = progress.adventureStars[ch.id] ?? 0;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() =>
                      onLaunchAdventure
                        ? onLaunchAdventure(ch.worldId, ch.id)
                        : onStartArcade()
                    }
                    className="text-left bg-white border border-slate-200 hover:border-slate-400 rounded-xl p-4 flex flex-col justify-between gap-3 transition-all group"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          style={{ color: ch.accentHex }}
                          className="text-[11px] font-bold"
                        >
                          Cap. {ch.order} · {ch.gameType}
                        </span>
                        <span className="flex items-center gap-0.5 shrink-0">
                          {[1, 2, 3].map((n) => (
                            <Star
                              key={n}
                              className={`w-3 h-3 ${
                                n <= stars
                                  ? 'text-amber-500 fill-amber-400'
                                  : 'text-slate-200 fill-slate-100'
                              }`}
                              aria-hidden="true"
                            />
                          ))}
                        </span>
                      </div>
                      <div className="font-display text-base font-bold text-slate-900 leading-snug">
                        {ch.title}
                      </div>
                      <div className="text-xs text-slate-600 line-clamp-2">{ch.skills}</div>
                    </div>
                    <div
                      style={{ color: ch.accentHex }}
                      className="inline-flex items-center gap-1 text-xs font-bold group-hover:translate-x-0.5 transition-transform"
                    >
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      Jugar ahora
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 5. Simplified Mission Board (No formulas or CPA jargon in Student Mode) */}
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                  {stageTheme.useMissionGrid
                    ? `Misiones de ${activeTrack.name}`
                    : `Ruta de ${activeTrack.name} (${activeTrack.ageRange})`}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Elige una misión, consigue 3 estrellas con Ku o entra a trastear en su laboratorio.
                </p>
              </div>
              <div className="text-xs text-slate-500 whitespace-nowrap font-mono tabular-nums">
                Mostrando {visibleTopics.length} de {filteredTopics.length} misiones
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Filtrar misiones por bloque"
              className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl border border-slate-200/80"
            >
              {BRANCH_FILTERS.map((filter) => {
                const count =
                  filter.id === 'todos'
                    ? activeTopics.length
                    : activeTopics.filter((t) => t.category === filter.id).length;
                if (filter.id !== 'todos' && count === 0) return null;
                const isActive = branchFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setBranchFilter(filter.id);
                      setShowAllStudentMissions(false);
                    }}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {filter.label} ({count})
                  </button>
                );
              })}
            </div>

            {stageTheme.useMissionGrid ? (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {visibleTopics.map((topic, idx) => {
                    const tp = progress.topics[topic.id];
                    const mastery = tp?.mastery ?? 0;
                    const stars = getMasteryStars(mastery);
                    const branchVis = getBranchVisual(topic.category);

                    return (
                      <article
                        key={topic.id}
                        className={`rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all ${stageTheme.cardSurfaceClass} ${stageTheme.cardHoverClass}`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${branchVis.iconBgClass} ${branchVis.iconColorClass}`}
                              >
                                <BranchIcon category={topic.category} className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs text-slate-500 truncate">
                                  <span className="font-mono font-bold text-slate-700">
                                    Misión {String(idx + 1).padStart(2, '0')}
                                  </span>
                                  <span className="mx-1.5" aria-hidden="true">·</span>
                                  <span>{branchVis.label}</span>
                                </div>
                                <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                                  {topic.shortTitle}
                                </h3>
                              </div>
                            </div>

                            <div
                              className="flex items-center gap-0.5 shrink-0 pt-0.5"
                              role="img"
                              aria-label={`${stars} de 3 estrellas conseguidas`}
                            >
                              {[1, 2, 3].map((n) => (
                                <Star
                                  key={n}
                                  className={`w-4 h-4 ${
                                    n <= stars
                                      ? 'text-amber-500 fill-amber-400'
                                      : 'text-slate-200 fill-slate-100'
                                  }`}
                                  aria-hidden="true"
                                />
                              ))}
                            </div>
                          </div>

                          <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                            {topic.summary}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 space-y-3">
                          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${mastery}%` }}
                              className={`h-full rounded-full transition-all ${
                                mastery >= 80 ? 'bg-[#047857]' : branchVis.barClass
                              }`}
                            />
                          </div>

                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => onStartTopic(topic.id)}
                              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white rounded-xl transition-all active:border-b-0 active:translate-y-[2px] whitespace-nowrap ${branchVis.ctaClass}`}
                            >
                              {progress.selectedTrack === 'exploradores'
                                ? '¡Jugar misión!'
                                : 'Practicar reto'}
                              <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenLab(topic.labId)}
                              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border-b-[3px] border-slate-300 active:border-b-0 active:translate-y-[2px] rounded-xl transition-all whitespace-nowrap"
                            >
                              <FlaskConical className="w-4 h-4" aria-hidden="true" />
                              Laboratorio
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {hiddenMissionCount > 0 && (
                  <div className="flex justify-center pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAllStudentMissions(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-400 rounded-xl transition-colors"
                    >
                      Ver las {hiddenMissionCount} misiones más de {activeTrack.name}
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Clean Editorial List for Estrategas (14-16) */
              <div className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-2xl overflow-hidden">
                {visibleTopics.map((topic, idx) => {
                  const tp = progress.topics[topic.id];
                  const mastery = tp?.mastery ?? 0;
                  const solved = tp?.solved ?? 0;
                  return (
                    <article
                      key={topic.id}
                      className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
                    >
                      <div className="lg:col-span-8 space-y-2">
                        <div className="text-xs text-slate-500">
                          <span className="font-mono font-semibold text-slate-700">
                            {String(idx + 1).padStart(2, '0')}.
                          </span>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span>{topic.branch}</span>
                        </div>
                        <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                          {topic.title}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                          {topic.summary}
                        </p>
                      </div>

                      <div className="lg:col-span-4 flex flex-col justify-between gap-3 lg:border-l lg:border-slate-100 lg:pl-6">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">Dominio</span>
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            {mastery}% · {solved} {solved === 1 ? 'acierto' : 'aciertos'}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${mastery}%` }}
                            className={`h-full rounded-full transition-all ${
                              mastery >= 80 ? 'bg-[#047857]' : 'bg-[#2563EB]'
                            }`}
                          />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => onStartTopic(topic.id)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap"
                          >
                            Practicar
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenLab(topic.labId)}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
                          >
                            <FlaskConical className="w-4 h-4" aria-hidden="true" />
                            Laboratorio
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      ) : (
        /* ===================== VISTA FAMILIAS Y DOCENTES (PEDAGOGICAL CONTROL DECK) ===================== */
        <>
          {/* 1. Pedagogical Header + Quick Actions */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-slate-600">
                  <span className="text-[#2563EB]">Vista Familias y Docentes</span>
                  <span aria-hidden="true">·</span>
                  <span>Enfoque Concreto → Pictórico → Abstracto (CPA)</span>
                  <span aria-hidden="true">·</span>
                  <span>Currículo 8 a 16 años</span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                  Seguimiento curricular y personalización de {progress.studentName}
                </h1>
                <p className="text-sm text-slate-600 max-w-2xl">
                  Configura la etapa de edad, personaliza los enunciados con los 15 contextos de interés, revisa la progresión CPA y accede al mapa completo M01–M18 sin sobrecargar la vista del alumno.
                </p>
              </div>

              <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyReport}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
                >
                  {reportCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      ¡Informe copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copiar informe
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  Imprimir
                </button>
                <button
                  type="button"
                  onClick={onReopenOnboarding}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Asistente inicial
                </button>
                <button
                  type="button"
                  onClick={onOpenMap}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap"
                >
                  <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
                  Mapa M01–M18
                </button>
              </div>
            </div>

            {/* 4-Column KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-slate-200 pt-5">
              <div className="space-y-1">
                <div className="text-xs text-slate-500">Nivel y experiencia</div>
                <div className="font-display text-xl font-bold text-slate-900 tabular-nums">
                  Nivel {levelInfo.level} · <span className="font-mono text-[#2563EB]">{progress.xp} XP</span>
                </div>
                <div className="text-xs text-slate-600 truncate">{levelInfo.title}</div>
              </div>

              <div className="space-y-1">
                <div className="text-xs text-slate-500">Hábito y racha diaria</div>
                <div className="font-mono text-xl font-bold text-[#C2410C] tabular-nums inline-flex items-center gap-1">
                  <Flame className="w-5 h-5 fill-orange-400" aria-hidden="true" />
                  {progress.dailyStreak} {progress.dailyStreak === 1 ? 'día' : 'días'}
                </div>
                <div className="text-xs text-slate-600 tabular-nums">
                  {progress.completedDailyDates.length} Retos del Día completados
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-xs text-slate-500">Precisión y ejercicios</div>
                <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {progress.totalAttempted > 0 ? `${accuracy}%` : '—'}
                </div>
                <div className="text-xs text-slate-600 tabular-nums">
                  {progress.totalSolved} aciertos de {progress.totalAttempted} intentos
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-xs text-slate-500">Dominio en {activeTrack.name}</div>
                <div className="font-mono text-xl font-bold text-[#047857] tabular-nums">
                  {activeTrackMastery}%
                </div>
                <div className="text-xs text-slate-600">
                  {activeTrack.ageRange} · {activeTrack.stageLabel}
                </div>
              </div>
            </div>
          </section>

          {/* 2. 15 Real-World Contexts + Ku Evolution Selector */}
          <section
            aria-label="Personalización por intereses y etapa de Ku"
            className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Sparkles className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                <span>Contexto de enunciados (15 intereses reales)</span>
              </div>
              <p className="text-xs text-slate-600">
                Activo:{' '}
                <strong className="text-slate-900">{getInterestById(progress.selectedInterest).name}</strong>
                {' · '}
                {getInterestById(progress.selectedInterest).contextBanner}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <label
                  htmlFor="curriculum-interest-select"
                  className="text-xs font-medium text-slate-600 whitespace-nowrap"
                >
                  Elegir interés:
                </label>
                <select
                  id="curriculum-interest-select"
                  value={progress.selectedInterest}
                  onChange={(e) => onSelectInterest(e.target.value as InterestId)}
                  className="text-xs font-semibold text-slate-900 bg-transparent focus:outline-none"
                >
                  {INTEREST_THEMES.map((theme) => (
                    <option key={theme.id} value={theme.id}>
                      {theme.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* 3. Three-Stage Curricular Comparison (8-10, 11-13, 14-16) */}
          <section className="space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Etapas curriculares (8 a 16 años)
              </h2>
              <p className="text-sm text-slate-600">
                Selecciona una etapa para inspeccionar todos sus módulos, fórmulas clave y secuencia Concreto → Pictórico → Abstracto.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {AGE_TRACKS.map((track) => {
                const isSelected = track.id === progress.selectedTrack;
                const avgMastery = getTrackMasteryAverage(progress, track.id);
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => handleSelectTrack(track.id)}
                    aria-pressed={isSelected}
                    className={`text-left group rounded-2xl bg-white overflow-hidden transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] flex flex-col ${
                      isSelected
                        ? 'border-2 border-[#2563EB] shadow-sm'
                        : 'border border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                      {!failedTracks[track.id] ? (
                        <img
                          src={track.imageUrl}
                          srcSet={srcSetFor(track.imageUrl)}
                          sizes="(min-width: 768px) 33vw, 100vw"
                          alt={track.imageAlt}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedTracks((prev) => ({ ...prev, [track.id]: true }))
                          }
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                        />
                      ) : (
                        <div className="w-full h-full math-grid-bg flex items-center justify-center font-display text-lg font-bold text-slate-700">
                          {track.name}
                        </div>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1.5">
                        <div className="text-xs text-slate-500">
                          <span>{track.ageRange}</span>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span>{track.stageLabel}</span>
                          {isSelected && (
                            <>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span className="text-[#2563EB] font-semibold">Activa</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-display text-xl font-bold text-slate-900">
                          {track.name}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {track.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">Dominio medio</span>
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            {avgMastery}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${avgMastery}%`, backgroundColor: track.accentHex }}
                            className="h-full rounded-full transition-all"
                          />
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Full Pedagogical Curriculum Matrix with Formulas & CPA Breakdown */}
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Currículo completo CPA · {activeTrack.name} ({activeTrack.ageRange})
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Incluye fórmulas de referencia, secuencia Concreto → Pictórico → Abstracto y acceso directo a cada laboratorio.
                </p>
              </div>
              <div className="text-xs text-slate-500 whitespace-nowrap font-mono tabular-nums">
                {filteredTopics.length} de {activeTopics.length} módulos
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Filtrar currículo por bloque"
              className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl border border-slate-200/80"
            >
              {BRANCH_FILTERS.map((filter) => {
                const count =
                  filter.id === 'todos'
                    ? activeTopics.length
                    : activeTopics.filter((t) => t.category === filter.id).length;
                if (filter.id !== 'todos' && count === 0) return null;
                const isActive = branchFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setBranchFilter(filter.id)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {filter.label} ({count})
                  </button>
                );
              })}
            </div>

            <div className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-2xl overflow-hidden">
              {filteredTopics.map((topic, idx) => {
                const tp = progress.topics[topic.id];
                const mastery = tp?.mastery ?? 0;
                const solved = tp?.solved ?? 0;
                const isCpaOpen = Boolean(expandedCpa[topic.id]);
                const branchVis = getBranchVisual(topic.category);
                return (
                  <article
                    key={topic.id}
                    className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
                  >
                    <div className="lg:col-span-8 space-y-2.5">
                      <div className="text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-700">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{topic.branch}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-slate-700">
                          {topic.keyFormula}
                        </span>
                      </div>

                      <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                        {topic.title}
                      </h3>

                      <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                        {topic.summary}
                      </p>

                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCpa((prev) => ({
                              ...prev,
                              [topic.id]: !prev[topic.id],
                            }))
                          }
                          aria-expanded={isCpaOpen}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                        >
                          {isCpaOpen ? (
                            <>
                              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                              Ocultar secuencia CPA
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                              Ver secuencia Concreto → Pictórico → Abstracto
                            </>
                          )}
                        </button>

                        {isCpaOpen && (
                          <div
                            className={`mt-2.5 p-3.5 rounded-xl grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-700 ${branchVis.softTintClass}`}
                          >
                            <div>
                              <strong className="text-slate-900">1. Concreto:</strong>{' '}
                              {topic.cpaStages.concreto}
                            </div>
                            <div>
                              <strong className="text-slate-900">2. Pictórico:</strong>{' '}
                              {topic.cpaStages.pictorico}
                            </div>
                            <div>
                              <strong className="text-slate-900">3. Abstracto:</strong>{' '}
                              {topic.cpaStages.abstracto}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="lg:col-span-4 flex flex-col justify-between gap-3.5 lg:border-l lg:border-slate-100 lg:pl-6">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">Dominio del alumno</span>
                          <span className="font-mono font-semibold text-slate-900 tabular-nums">
                            {mastery}% · {solved} {solved === 1 ? 'acierto' : 'aciertos'}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${mastery}%` }}
                            className={`h-full rounded-full transition-all ${
                              mastery >= 80 ? 'bg-[#047857]' : 'bg-[#2563EB]'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onStartTopic(topic.id)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap"
                        >
                          Practicar tema
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenLab(topic.labId)}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
                        >
                          <FlaskConical className="w-4 h-4" aria-hidden="true" />
                          Laboratorio
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
