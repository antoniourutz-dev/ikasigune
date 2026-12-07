import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  PenTool,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { gameSfx } from '../game/soundFx';
import { computeNextAdaptiveDifficulty } from '../math/adaptiveEngine';
import { Difficulty, LabId, TopicId, getTopicById } from '../math/curriculum';
import { MathProblem, evaluateAnswer, generateProblem } from '../math/problemGenerator';
import {
  INTEREST_THEMES,
  InterestId,
  contextualizeProblem,
  getInterestById,
} from '../math/interests';
import { getStoryGuide } from '../math/storyGuides';
import { StudentProgress } from '../math/progressStore';
import { addPracticeResponse, emptyPracticeSession, type PracticeSessionMetrics } from '../math/practiceSession';
import { parseKuAnswer } from '../math/kuCompetencies';
import type { KuObservation } from '../math/kuTutor';
import { getTodayDateKey } from '../math/dailyChallenge';
import { ProblemVisual } from './ProblemVisual';
import { ActivityWorkshop } from './ActivityWorkshop';
import { MascotGuide } from './MascotGuide';
import { ScratchpadCanvas } from './ScratchpadCanvas';
import { getCompanionPracticeReaction, getStageTheme } from '../math/stageTheme';

interface PracticeViewProps {
  topicId: TopicId;
  progress: StudentProgress;
  selectedInterest: InterestId;
  onSelectInterest: (interestId: InterestId) => void;
  onToggleSound: (enabled: boolean) => void;
  onFirstAttempt?: (observation:KuObservation)=>void;
  onAnswerSubmitted: (topicId: TopicId, isCorrect: boolean, usedHint: boolean, usedSecondChance?: boolean) => { xpDelta: number };
  onSessionComplete: (topicTitle: string, session: PracticeSessionMetrics, totalChallenges: number) => void;
  onOpenLab: (labId: LabId) => void;
  onBackToCurriculum: () => void;
}

const SESSION_LENGTH = 5;

const DIFFICULTY_LABELS: { id: Difficulty; label: string }[] = [
  { id: 'inicial', label: 'Inicial' },
  { id: 'intermedio', label: 'Intermedio' },
  { id: 'desafio', label: 'Desafío' },
];

export function PracticeView({
  topicId,
  progress,
  selectedInterest,
  onSelectInterest,
  onToggleSound,
  onAnswerSubmitted,
  onFirstAttempt,
  onSessionComplete,
  onOpenLab,
  onBackToCurriculum,
}: PracticeViewProps) {
  const topic = getTopicById(topicId);
  const storyGuide = getStoryGuide(topicId);
  const topicProgress = progress.topics[topicId];
  const activeInterest = getInterestById(selectedInterest);
  const stageTheme = getStageTheme(topic.trackId);

  const [practiceTab, setPracticeTab] = useState<'adaptativa' | 'taller'>('adaptativa');
  const [difficulty, setDifficulty] = useState<Difficulty>('inicial');
  const [rawProblem, setRawProblem] = useState<MathProblem>(() => generateProblem(topicId, 'inicial'));
  const problem = useMemo(
    () => contextualizeProblem(rawProblem, selectedInterest),
    [rawProblem, selectedInterest]
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [sessionMetrics, setSessionMetrics] = useState(emptyPracticeSession);
  const { correct: sessionCorrect, xpEarned: sessionXp } = sessionMetrics;
  const sessionRecorded = useRef(false);
  const submissionGuard = useRef<{ problem: MathProblem; firstWrong: string | null; finished: boolean } | null>(null);
  const [sessionFinished, setSessionFinished] = useState(false);

  // Real adaptive difficulty counters & subtle notice
  const [cleanStreak, setCleanStreak] = useState(0);
  const [missStreak, setMissStreak] = useState(0);
  const [adaptiveNotice, setAdaptiveNotice] = useState<string | null>(null);

  // Guided Second-Chance state
  const [triedWrongValues, setTriedWrongValues] = useState<string[]>([]);
  const [secondChancePrompt, setSecondChancePrompt] = useState<string | null>(null);

  const [inputMode, setInputMode] = useState<'opciones' | 'teclado'>('opciones');
  const [typedAnswer, setTypedAnswer] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [showConceptGuide, setShowConceptGuide] = useState(progress.viewMode === 'docente');
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [scratchpadNonce, setScratchpadNonce] = useState(0);
  const [guideTab, setGuideTab] = useState<'historia' | 'cpa' | 'reto'>('historia');
  const [microChoice, setMicroChoice] = useState<number | null>(null);

  const observedProblem=useRef<MathProblem|null>(null);
  const [feedback, setFeedback] = useState<null | {
    status: 'correct' | 'incorrect';
    xpDelta: number;
    submitted: string;
    secondTrySuccess?: boolean;
  }>(null);

  // Reset session when topicId changes
  useEffect(() => {
    setDifficulty('inicial');
    setRawProblem(generateProblem(topicId, 'inicial'));
    setQuestionIndex(0);
    setSessionMetrics(emptyPracticeSession());
    sessionRecorded.current = false;
    setSessionFinished(false);
    setCleanStreak(0);
    setMissStreak(0);
    setAdaptiveNotice(null);
    setTriedWrongValues([]);
    setSecondChancePrompt(null);
    setTypedAnswer('');
    setSelectedChoice(null);
    setHintLevel(0);
    setFeedback(null);
    setGuideTab('historia');
    setMicroChoice(null);
    setScratchpadNonce((n) => n + 1);
  }, [topicId]);

  const handleChangeDifficulty = (nextDiff: Difficulty) => {
    // Don't replace an already answered exercise in the middle of a series.
    if (feedback !== null || triedWrongValues.length > 0 || sessionFinished) return;
    if (nextDiff === difficulty) return;
    setDifficulty(nextDiff);
    setRawProblem(generateProblem(topicId, nextDiff));
    setCleanStreak(0);
    setMissStreak(0);
    setAdaptiveNotice(null);
    setTriedWrongValues([]);
    setSecondChancePrompt(null);
    setTypedAnswer('');
    setSelectedChoice(null);
    setHintLevel(0);
    setFeedback(null);
    setScratchpadNonce((n) => n + 1);
  };

  const submitAnswerValue = useCallback(
    (value: string) => {
      if (feedback !== null) return;
      const trimmed = value.trim();
      if (!trimmed) return;
      if (triedWrongValues.includes(trimmed)) return;
      if (submissionGuard.current?.problem !== rawProblem) {
        submissionGuard.current = { problem: rawProblem, firstWrong: null, finished: false };
      }
      const guard = submissionGuard.current;
      if (guard.finished || guard.firstWrong === trimmed) return;

      const isCorrect = evaluateAnswer(problem, trimmed);
      // Record the initial numeric response, before guided second chance hides the error.
      // Ordinary practice never advances spaced retrieval stages, even in writing mode.
      if(observedProblem.current!==rawProblem){
        observedProblem.current=rawProblem;
        if(problem.topicId===topicId&&parseKuAnswer(trimmed)!==null)onFirstAttempt?.({topicId,day:getTodayDateKey(),mode:inputMode==='teclado'?'written':'choice',correct:isCorrect,assisted:hintLevel>0});
      }

      // Guided Second Chance: on the first mistake, unlock Hint 1 and let the student retry!
      if (!isCorrect && guard.firstWrong === null) {
        guard.firstWrong = trimmed;
        const assisted = hintLevel > 0;
        const { xpDelta } = onAnswerSubmitted(topicId, false, assisted);
        setSessionMetrics((session) => addPracticeResponse(session, false, assisted, xpDelta));
        setCleanStreak(0);
        gameSfx.gentleRetry(progress.soundEnabled);
        setTriedWrongValues([trimmed]);
        setHintLevel((lvl) => (lvl < 1 ? 1 : lvl));
        setSecondChancePrompt(
          '¡Casi! Prueba otra oportunidad usando la pista de Ku que acaba de abrirse.'
        );
        setTypedAnswer('');
        return;
      }

      const usedSecondChance = guard.firstWrong !== null;
      const usedAnyHint = hintLevel > 0 || usedSecondChance;
      guard.finished = true;
      const { xpDelta } = onAnswerSubmitted(topicId, isCorrect, usedAnyHint, usedSecondChance);
      setSessionMetrics((session) => addPracticeResponse(session, isCorrect, usedAnyHint, xpDelta));

      setSelectedChoice(trimmed);
      setSecondChancePrompt(null);
      setFeedback({
        status: isCorrect ? 'correct' : 'incorrect',
        xpDelta,
        submitted: trimmed,
        secondTrySuccess: isCorrect && usedSecondChance,
      });

      if (isCorrect) {
        gameSfx.success(progress.soundEnabled);
        setMissStreak(0);
        setCleanStreak((s) => (usedAnyHint ? 0 : s + 1));
      } else {
        gameSfx.gentleRetry(progress.soundEnabled);
        setCleanStreak(0);
        setMissStreak((m) => m + 1);
      }
    },
    [feedback, hintLevel, inputMode, onFirstAttempt, onAnswerSubmitted, problem, rawProblem, progress.soundEnabled, topicId, triedWrongValues]
  );

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitAnswerValue(typedAnswer);
  };

  const handleNextQuestion = useCallback(() => {
    if (questionIndex + 1 >= SESSION_LENGTH) {
      if (sessionRecorded.current) return;
      sessionRecorded.current = true;
      gameSfx.victory(progress.soundEnabled);
      setSessionFinished(true);
      onSessionComplete(topic.title, sessionMetrics, SESSION_LENGTH);
      return;
    }

    // Automatic difficulty adaptation based on recent mastery rhythm
    const adaptive = computeNextAdaptiveDifficulty(difficulty, cleanStreak, missStreak);
    const nextDiff = adaptive.next;
    if (adaptive.shifted !== 'none') {
      setDifficulty(nextDiff);
      setCleanStreak(0);
      setMissStreak(0);
      setAdaptiveNotice(adaptive.notice);
    } else {
      setAdaptiveNotice(null);
    }

    setQuestionIndex((idx) => idx + 1);
    setRawProblem(generateProblem(topicId, nextDiff));
    setTriedWrongValues([]);
    setSecondChancePrompt(null);
    setTypedAnswer('');
    setSelectedChoice(null);
    setHintLevel(0);
    setFeedback(null);
    setScratchpadNonce((n) => n + 1);
  }, [
    cleanStreak,
    difficulty,
    missStreak,
    onSessionComplete,
    progress.soundEnabled,
    questionIndex,
    sessionMetrics,
    topic.title,
    topicId,
  ]);

  // Snappy keyboard shortcuts (1-4 to pick option, Enter to continue after feedback)
  useEffect(() => {
    if (practiceTab !== 'adaptativa' || sessionFinished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.repeat) return;
      const target = e.target instanceof Element ? e.target : null;
      // Preserve native keyboard activation of links and buttons (especially
      // the campus skip link), and never steal keystrokes from input fields.
      if (target?.closest('a[href], button, input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="button"], [role="link"]')) return;

      if (feedback !== null && e.key === 'Enter') {
        e.preventDefault();
        handleNextQuestion();
        return;
      }

      if (feedback === null && inputMode === 'opciones') {
        const digit = Number(e.key);
        if (digit >= 1 && digit <= problem.choices.length) {
          e.preventDefault();
          submitAnswerValue(problem.choices[digit - 1]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    feedback,
    handleNextQuestion,
    inputMode,
    practiceTab,
    problem.choices,
    sessionFinished,
    submitAnswerValue,
  ]);

  const handleRestartSession = () => {
    setQuestionIndex(0);
    setSessionMetrics(emptyPracticeSession());
    sessionRecorded.current = false;
    setSessionFinished(false);
    setCleanStreak(0);
    setMissStreak(0);
    setAdaptiveNotice(null);
    setTriedWrongValues([]);
    setSecondChancePrompt(null);
    setRawProblem(generateProblem(topicId, difficulty));
    setTypedAnswer('');
    setSelectedChoice(null);
    setHintLevel(0);
    setFeedback(null);
    setScratchpadNonce((n) => n + 1);
  };

  const companionReaction = getCompanionPracticeReaction({
    companionId: progress.selectedCompanion,
    feedbackStatus: feedback?.status ?? null,
    hintLevel,
    currentStreak: progress.currentStreak,
    sessionFinished,
    sessionCorrect,
    sessionTotal: SESSION_LENGTH,
  });

  const mascotHeadline = secondChancePrompt
    ? '¡Segunda oportunidad con pista!'
    : feedback?.secondTrySuccess
    ? '¡Remontada genial!'
    : companionReaction.headline;

  const mascotMessage = secondChancePrompt
    ? secondChancePrompt
    : feedback?.secondTrySuccess
    ? '¡Eso es! Usar la pista y probar otra vez hace que el truco se quede para siempre.'
    : companionReaction.message;

  const mascotMood = secondChancePrompt ? 'thinking' : companionReaction.mood;

  return (
    <section className="max-w-5xl mx-auto px-3.5 sm:px-6 py-5 sm:py-7 space-y-5 sm:space-y-6">
      {/* Top Breadcrumb & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onBackToCurriculum}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-2 -ml-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Volver a la ruta
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Practice mode toggle: Adaptive series vs 8-format Activity Workshop */}
          <div
            role="tablist"
            aria-label="Modalidad de práctica"
            className="inline-flex items-center gap-1 p-1 bg-[#F0EFF6] rounded-lg border border-[#DCD9EA]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={practiceTab === 'adaptativa'}
              onClick={() => setPracticeTab('adaptativa')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                practiceTab === 'adaptativa'
                  ? 'bg-[#58527A] text-white shadow-xs font-semibold'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Práctica adaptativa
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={practiceTab === 'taller'}
              onClick={() => setPracticeTab('taller')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                practiceTab === 'taller'
                  ? 'bg-[#58527A] text-white shadow-xs font-semibold'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Taller (8 formatos)
            </button>
          </div>

          {/* 15-Interest Personalization Selector */}
          <div className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
            <label htmlFor="practice-interest-select" className="text-xs font-medium text-slate-600 whitespace-nowrap">
              Tema:
            </label>
            <select
              id="practice-interest-select"
              value={selectedInterest}
              onChange={(e) => onSelectInterest(e.target.value as InterestId)}
              className="text-xs font-semibold text-slate-900 bg-transparent focus:outline-none"
            >
              {INTEREST_THEMES.map((theme) => (
                <option key={theme.id} value={theme.id}>
                  {theme.shortName}
                </option>
              ))}
            </select>
          </div>

          {practiceTab === 'adaptativa' && (
            <div
              role="group"
              aria-label="Nivel de dificultad"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80"
            >
              {DIFFICULTY_LABELS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => handleChangeDifficulty(d.id)}
                  disabled={feedback !== null || triedWrongValues.length > 0 || sessionFinished}
                  aria-pressed={difficulty === d.id}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    difficulty === d.id
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          )}

          {/* Scratchpad Toggle */}
          {practiceTab === 'adaptativa' && !sessionFinished && (
            <button
              type="button"
              onClick={() => setShowScratchpad((v) => !v)}
              aria-pressed={showScratchpad}
              className={`inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                showScratchpad
                  ? 'bg-amber-50 text-amber-900 border-amber-300'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <PenTool className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
              Borrador
            </button>
          )}

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => onToggleSound(!progress.soundEnabled)}
            aria-label={progress.soundEnabled ? 'Silenciar efectos de sonido' : 'Activar efectos de sonido'}
            title={progress.soundEnabled ? 'Sonido activado' : 'Sonido silenciado'}
            className="inline-flex items-center justify-center w-10 h-10 sm:w-8 sm:h-8 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors shrink-0"
          >
            {progress.soundEnabled ? (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenLab(topic.labId)}
            className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <FlaskConical className="w-3.5 h-3.5 text-[#58527A]" aria-hidden="true" />
            Laboratorio
          </button>
        </div>
      </div>

      {/* Topic Header + Session Progress */}
      <div className="bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs text-slate-500">
              <span>{topic.branch}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Dominio {topicProgress?.mastery ?? 0}%</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Racha {progress.currentStreak}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">
              {topic.title}
            </h1>
          </div>

          {practiceTab === 'adaptativa' && (
            <button
              type="button"
              onClick={() => setShowConceptGuide((v) => !v)}
              aria-expanded={showConceptGuide}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              {showConceptGuide ? 'Ocultar guía rápida' : 'Cómo pensarlo'}
            </button>
          )}
        </div>

        {/* Session Progress Bar (Adaptive mode only) */}
        {practiceTab === 'adaptativa' && (
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                {sessionFinished
                  ? 'Serie completada'
                  : `Ejercicio ${questionIndex + 1} de ${SESSION_LENGTH}`}
              </span>
              <span className="font-mono tabular-nums">
                {sessionCorrect} {sessionCorrect === 1 ? 'acierto' : 'aciertos'} · +{sessionXp} XP en esta serie
              </span>
            </div>
            <div className="h-2 w-full bg-[#ECEAF4] rounded-full overflow-hidden">
              <div
                style={{
                  width: `${((sessionFinished ? SESSION_LENGTH : questionIndex + (feedback ? 1 : 0)) / SESSION_LENGTH) * 100}%`,
                }}
                className="h-full bg-[#58527A] transition-all duration-200 rounded-full"
              />
            </div>

            {adaptiveNotice && !sessionFinished && (
              <div className="pt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
                <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{adaptiveNotice}</span>
              </div>
            )}
          </div>
        )}

        {/* Collapsible Original Concept Guide (Story Metaphor + CPA + Interactive Micro-Challenge) */}
        {practiceTab === 'adaptativa' && showConceptGuide && (
          <div className="pt-4 border-t border-[#ECEAF4] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#232033]">
                <Sparkles className="w-4 h-4 text-[#58527A] shrink-0" aria-hidden="true" />
                <span>{storyGuide.metaphorTitle}</span>
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    ['historia', 'Idea y truco'],
                    ['cpa', 'Pasos CPA'],
                    ['reto', 'Mini-reto rápido'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setGuideTab(id)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      guideTab === id
                        ? 'bg-white text-slate-900 shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {guideTab === 'historia' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-100 space-y-1">
                  <div className="font-semibold text-[#1D4ED8]">Imagínalo así</div>
                  <p className="text-slate-700 leading-relaxed">{storyGuide.metaphorStory}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-100 space-y-1">
                  <div className="font-semibold text-[#047857] inline-flex items-center gap-1">
                    <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                    Truco ninja mental
                  </div>
                  <p className="text-slate-700 leading-relaxed">{storyGuide.mentalTrick}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/70 space-y-1">
                  <div className="font-semibold text-amber-900">¡Ojo con la trampa!</div>
                  <p className="text-amber-950/90 leading-relaxed">{storyGuide.commonTrap}</p>
                </div>
              </div>
            )}

            {guideTab === 'cpa' && (
              <div className="space-y-2.5 text-xs text-slate-600">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <div className="font-semibold text-slate-900">1. Concreto</div>
                    <p className="leading-relaxed">{topic.cpaStages.concreto}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <div className="font-semibold text-slate-900">2. Pictórico</div>
                    <p className="leading-relaxed">{topic.cpaStages.pictorico}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <div className="font-semibold text-slate-900">3. Abstracto · {topic.keyFormula}</div>
                    <p className="leading-relaxed">{topic.cpaStages.abstracto}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-600">
                  <strong className="text-slate-900">En la vida real:</strong> {topic.realWorldHook}
                </p>
              </div>
            )}

            {guideTab === 'reto' && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                <p className="text-sm font-semibold text-slate-900">
                  {storyGuide.microChallenge.question}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {storyGuide.microChallenge.options.map((opt, idx) => {
                    const isPicked = microChoice === idx;
                    const isRight = idx === storyGuide.microChallenge.correctIndex;
                    let cls = 'bg-white border-slate-200 text-slate-800 hover:border-[#2563EB]';
                    if (microChoice !== null) {
                      if (isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
                      else if (isPicked) cls = 'bg-red-50 border-red-400 text-red-950';
                      else cls = 'bg-white border-slate-200 text-slate-400';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setMicroChoice(idx)}
                        className={`p-3 text-left text-xs sm:text-sm rounded-xl border-2 transition-colors ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {microChoice !== null && (
                  <p className="text-xs text-slate-700 leading-relaxed pt-1">
                    <strong className={microChoice === storyGuide.microChallenge.correctIndex ? 'text-emerald-700' : 'text-amber-800'}>
                      {microChoice === storyGuide.microChallenge.correctIndex ? '¡Exacto! ' : 'Buen intento: '}
                    </strong>
                    {storyGuide.microChallenge.why}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Area: 8-Format Activity Workshop OR Adaptive Practice Session */}
      {practiceTab === 'taller' ? (
        <ActivityWorkshop
          trackId={topic.trackId}
          companionId={progress.selectedCompanion}
          accessoryId={progress.kiboAccessoryId}
          soundEnabled={progress.soundEnabled}
          onActivitySolved={onAnswerSubmitted}
        />
      ) : sessionFinished ? (
        <div data-testid="math-practice-summary" className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-6">
          <div className="max-w-lg mx-auto text-left">
            <MascotGuide
              companionId={progress.selectedCompanion}
              mood={companionReaction.mood}
              trackId={topic.trackId}
              headline={companionReaction.headline}
              message={companionReaction.message}
              compact={stageTheme.companionCompact}
              equippedAccessoryId={progress.kiboAccessoryId}
            />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="font-display text-3xl font-bold text-slate-900">
              Serie completada
            </h2>
            <p className="text-sm text-[#58536B]">
              Resolviste <strong className="font-mono text-[#232033]">{sessionCorrect} de {SESSION_LENGTH}</strong> ejercicios y ganaste <strong className="font-mono text-[#58527A]">+{sessionXp} XP</strong>.
              {' '}De ellos, <strong>{sessionCorrect - sessionMetrics.firstTryCorrect}</strong> con ayuda o en el segundo intento.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto py-4 border-y border-[#ECEAF4]">
            <div>
              <div className="text-xs text-[#6E6A85]">Precisión por intento</div>
              <div className="font-mono text-xl font-bold text-[#232033] tabular-nums mt-0.5">
                {sessionMetrics.attempts > 0 ? Math.round((sessionCorrect / sessionMetrics.attempts) * 100) : 0}%
              </div>
              <div className="text-xs text-[#6E6A85]">{sessionCorrect}/{sessionMetrics.attempts} respuestas</div>
            </div>
            <div>
              <div className="text-xs text-[#6E6A85]">A la primera sin ayuda</div>
              <div className="font-mono text-xl font-bold text-[#059669] tabular-nums mt-0.5">
                {sessionMetrics.firstTryCorrect}/{SESSION_LENGTH}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6E6A85]">XP ganados</div>
              <div className="font-mono text-xl font-bold text-[#58527A] tabular-nums mt-0.5">
                +{sessionXp}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRestartSession}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#58527A] hover:bg-[#484366] rounded-xl transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Nueva serie de 5 ejercicios
            </button>
            {difficulty !== 'desafio' && (
              <button
                type="button"
                onClick={() => {
                  const nextDiff = difficulty === 'inicial' ? 'intermedio' : 'desafio';
                  setDifficulty(nextDiff);
                  setQuestionIndex(0);
                  setSessionMetrics(emptyPracticeSession());
                  sessionRecorded.current = false;
                  setSessionFinished(false);
                  setCleanStreak(0);
                  setMissStreak(0);
                  setAdaptiveNotice(null);
                  setTriedWrongValues([]);
                  setSecondChancePrompt(null);
                  setRawProblem(generateProblem(topicId, nextDiff));
                  setTypedAnswer('');
                  setSelectedChoice(null);
                  setHintLevel(0);
                  setFeedback(null);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Subir a nivel {difficulty === 'inicial' ? 'Intermedio' : 'Desafío'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={onBackToCurriculum}
              className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              Elegir otro tema
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Visual Diagram + Question Prompt + Optional Scratchpad */}
          <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-medium text-[#6E6A85]">
                Problema {questionIndex + 1} · Nivel {difficulty}
                {selectedInterest !== 'variado' && (
                  <>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="text-[#58527A] font-semibold">Interés: {activeInterest.shortName}</span>
                  </>
                )}
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#232033] leading-snug">
                {problem.prompt}
              </h2>
              {problem.expression && (
                <div data-testid="math-practice-expression" className="inline-block font-mono text-lg sm:text-xl font-semibold text-[#433E61] bg-[#F5F4FA] border border-[#DCD9EA] px-3.5 py-2 rounded-xl tabular-nums mt-1">
                  {problem.expression}
                </div>
              )}
              {problem.strategyNote && (
                <div className="text-xs text-emerald-900 bg-emerald-50/70 border border-emerald-200/80 rounded-xl px-3.5 py-2">
                  <strong>Estrategia mental:</strong> {problem.strategyNote}
                </div>
              )}
            </div>

            {/* Live Problem SVG Diagram */}
            <div className="math-grid-bg rounded-xl border border-slate-200 p-4">
              <ProblemVisual visual={problem.visual} />
            </div>

            {/* Optional Tactile Math Scratchpad */}
            {showScratchpad && <ScratchpadCanvas resetNonce={scratchpadNonce} />}

            {/* Socratic Hints Panel */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">
                  ¿Necesitas orientación sin revelar la respuesta?
                </span>
                <button
                  type="button"
                  disabled={hintLevel >= 2 || feedback !== null}
                  onClick={() => setHintLevel((lvl) => (lvl < 2 ? ((lvl + 1) as 1 | 2) : 2))}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 disabled:opacity-45 disabled:cursor-not-allowed border border-amber-200 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  {hintLevel === 0
                    ? 'Pedir pista 1'
                    : hintLevel === 1
                    ? 'Pedir pista 2'
                    : 'Todas las pistas visibles'}
                </button>
              </div>

              {hintLevel >= 1 && (
                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/80 text-sm text-amber-950 space-y-2">
                  <p>
                    <strong>Pista 1 (Estrategia):</strong> {problem.hints[0]}
                  </p>
                  {hintLevel >= 2 && (
                    <p className="pt-2 border-t border-amber-200/70">
                      <strong>Pista 2 (Primer paso):</strong> {problem.hints[1]}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Reactive Peer Companion + Answer Deck & Feedback */}
          <div className="lg:col-span-5 space-y-4">
            <MascotGuide
              companionId={progress.selectedCompanion}
              mood={mascotMood}
              trackId={topic.trackId}
              headline={mascotHeadline}
              message={mascotMessage}
              compact={true}
              equippedAccessoryId={progress.kiboAccessoryId}
            />

            <div className={`rounded-2xl p-5 sm:p-6 space-y-5 ${stageTheme.cardSurfaceClass}`}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900">Tu respuesta</h3>
                <div className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setInputMode('opciones')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                      inputMode === 'opciones'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Opciones
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('teclado')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                      inputMode === 'teclado'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Escribir
                  </button>
                </div>
              </div>

              {inputMode === 'opciones' ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-3">
                    {problem.choices.map((choice, idx) => {
                      const isExpected = choice === problem.expectedDisplay;
                      const isChosen = choice === selectedChoice;
                      const wasTriedWrong = triedWrongValues.includes(choice);
                      let btnStyle = stageTheme.tactileButtons
                        ? 'bg-[#FFFDF9] hover:bg-[#F5F4FA] border-[#DCD9EA] border-b-[3px] border-b-[#C6C1DE] hover:border-[#58527A] text-[#232033] active:translate-y-[1px]'
                        : 'bg-[#F5F4FA] hover:bg-[#EBE8F7] border-[#DCD9EA] text-[#232033]';

                      if (feedback !== null) {
                        if (isExpected) {
                          btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                        } else if (isChosen && !isExpected) {
                          btnStyle = 'bg-red-50 border-red-400 text-red-950';
                        } else {
                          btnStyle = 'bg-slate-50 border-slate-200 text-slate-400';
                        }
                      } else if (wasTriedWrong) {
                        btnStyle =
                          'bg-amber-50/70 border-amber-300 text-amber-800/70 line-through cursor-not-allowed';
                      }

                      return (
                        <button
                          key={choice}
                          type="button"
                          disabled={feedback !== null || wasTriedWrong}
                          onClick={() => submitAnswerValue(choice)}
                          className={`relative min-h-[58px] px-4 py-3 rounded-xl border-2 font-mono text-lg font-bold tabular-nums transition-all disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#58527A] ${btnStyle}`}
                        >
                          <span
                            aria-hidden="true"
                            className="hidden sm:inline absolute top-1.5 left-2 text-[10px] font-sans font-semibold text-slate-400"
                          >
                            {idx + 1}
                          </span>
                          {choice}
                          {problem.unit ? ` ${problem.unit}` : ''}
                        </button>
                      );
                    })}
                  </div>
                  <div className="hidden sm:block text-[11px] text-slate-400 text-right">
                    Atajo: teclas 1–4 para elegir · Enter para seguir
                  </div>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-3">
                  <label htmlFor="practice-answer-input" className="block text-xs text-slate-600">
                    {problem.answerType === 'fraction'
                      ? 'Escribe un número entero o una fracción (ejemplo: 3/4)'
                      : 'Escribe el valor numérico exacto (puedes usar signo − para negativos)'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="practice-answer-input"
                      type="text"
                      value={typedAnswer}
                      disabled={feedback !== null}
                      onChange={(e) => setTypedAnswer(e.target.value)}
                      placeholder={problem.answerType === 'fraction' ? 'Ej. 3/4' : 'Ej. 12'}
                      className="flex-1 px-4 py-3 text-lg font-mono font-semibold text-[#232033] bg-[#F5F4FA] border border-[#DCD9EA] rounded-xl focus:outline-none focus:border-[#58527A] focus:bg-white"
                    />
                    {problem.unit && (
                      <span className="font-mono text-sm font-semibold text-slate-600">
                        {problem.unit}
                      </span>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={feedback !== null || typedAnswer.trim().length === 0}
                    className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#58527A] hover:bg-[#484366] disabled:bg-slate-200 disabled:text-slate-500 rounded-xl transition-colors"
                  >
                    {triedWrongValues.length > 0 ? 'Comprobar 2.º intento' : 'Comprobar respuesta'}
                  </button>
                </form>
              )}

              {/* Gentle Second-Chance Banner (1st miss) */}
              {secondChancePrompt && !feedback && (
                <div
                  role="status"
                  aria-live="polite"
                  className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2"
                >
                  <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong className="font-bold">¡Tienes otra oportunidad!</strong> Mira la Pista 1 en el panel izquierdo y prueba de nuevo.
                  </span>
                </div>
              )}

              {/* Immediate Dual-Coded Feedback & Worked Solution */}
              {feedback && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`p-4 rounded-xl border space-y-3 ${
                    feedback.status === 'correct'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-red-50 border-red-200 text-red-950'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold text-sm">
                      {feedback.status === 'correct' ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                          <span>
                            {feedback.secondTrySuccess
                              ? '¡Lo clavaste en el 2.º intento!'
                              : progress.currentStreak >= 5
                              ? '¡Racha legendaria! Imparable'
                              : progress.currentStreak >= 3
                              ? `¡En racha de ${progress.currentStreak}! Mente afilada`
                              : '¡Correcto!'}
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-5 h-5 text-red-600 shrink-0" aria-hidden="true" />
                          <span>
                            Respuesta esperada: <span className="font-mono">{problem.expectedDisplay}{problem.unit ? ` ${problem.unit}` : ''}</span>
                          </span>
                        </>
                      )}
                    </div>
                    {feedback.xpDelta > 0 && (
                      <span className="font-mono text-xs font-bold text-emerald-700 tabular-nums">
                        +{feedback.xpDelta} XP
                      </span>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed text-slate-800">
                    <strong>Explicación:</strong> {problem.explanation}
                  </p>

                  <div className="rounded-xl bg-white/85 border border-slate-200/80 px-3 py-2.5 space-y-1 text-xs text-slate-700">
                    <div className="font-bold text-[#1D4ED8] inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Truco de Ku · {storyGuide.metaphorTitle}</span>
                    </div>
                    {feedback.status === 'correct' ? (
                      <p className="leading-relaxed">{storyGuide.mentalTrick}</p>
                    ) : (
                      <>
                        <p className="leading-relaxed">
                          <strong className="text-amber-800">Ojo con la trampa:</strong>{' '}
                          {storyGuide.commonTrap}
                        </p>
                        <p className="leading-relaxed">
                          <strong className="text-emerald-800">Truco rápido:</strong>{' '}
                          {storyGuide.mentalTrick}
                        </p>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors"
                  >
                    {questionIndex + 1 >= SESSION_LENGTH ? 'Ver resumen de la serie' : 'Siguiente ejercicio'}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
