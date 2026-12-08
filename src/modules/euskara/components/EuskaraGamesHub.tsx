import { useBiraArena,biraRng } from '../logic/biraSocial';
import { GameSocialHudContext } from '../../../guardians/game-ui/IkasiGameKit';
import React, { useContext,useEffect,useMemo,useRef,useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import { getTodayDateKey } from '../../abaco/math/dailyChallenge';
import { GuardianAvatar } from '../../../guardians/GuardianAvatar';
import {
  getContextualGuardianFeedback,
  type EuskaraFeedbackSkill,
} from '../../../guardians/guardianFeedback';
import { LEVEL_METADATA, VOCAB_CATEGORIES } from '../data/vocabulary';
import {
  buildDeclensionRounds,
  buildSentenceRounds,
  buildVerbRounds,
  buildVocabQuizRounds,
  evaluateSentenceOrder,
  generateEuskaraDailyChallenge,
  shuffleSentenceTokens,
  type EuskaraDailySet,
  type VocabQuizRound,
} from '../logic/euskaraEngine';
import { euskaraSfx, speakBasqueText } from '../logic/soundFx';
import type {
  DeclensionChallenge,
  EuskaraChapterId,
  EuskaraGameMode,
  EuskaraLevelId,
  EuskaraProgress,
  SentencePuzzle,
  VerbDrill,
  VocabCategoryId,
} from '../types';

export interface EuskaraSessionResultPayload {
  mode: EuskaraGameMode;
  chapterId?: EuskaraChapterId;
  title: string;
  correct: number;
  total: number;
  overrideStars?: 0 | 1 | 2 | 3;
  masteredVocabIds?: string[];
  sentencesAdded?: number;
  grammarAdded?: number;
  tximistaScore?: number;
  c1SolvedAdded?: number;
  bertsosAdded?: number;
  wordSearchAdded?: number;
  memoryAdded?: number;
}

interface EuskaraGamesHubProps {
  progress: EuskaraProgress;
  initialMode: EuskaraGameMode | null;
  initialCategory?: VocabCategoryId | 'all';
  chapterId?: EuskaraChapterId;
  onClearInitialMode: () => void;
  onExitToMap?: () => void;
  onCompleteSession: (
    payload: EuskaraSessionResultPayload
  ) => { xpEarned: number; stars: 0 | 1 | 2 | 3; alreadyCompletedDaily: boolean };
}

interface SessionSummary {
  mode: EuskaraGameMode;
  title: string;
  correct: number;
  total: number;
  xpEarned: number;
  stars: 0 | 1 | 2 | 3;
  alreadyCompletedDaily: boolean;
}

export const EuskaraGamesHub: React.FC<EuskaraGamesHubProps> = ({
  progress,
  initialMode,
  initialCategory = 'all',
  chapterId,
  onClearInitialMode,
  onExitToMap,
  onCompleteSession,
}) => {
  const arena=useBiraArena();
  const socialHud=useContext(GameSocialHudContext);
  const answeredRef=useRef(false),advancedRef=useRef(-1),finishedRef=useRef(false);
  const [activeMode, setActiveMode] = useState<EuskaraGameMode | null>(initialMode);
  const [vocabCategory, setVocabCategory] = useState<VocabCategoryId | 'all'>(initialCategory);
  const [levelScope, setLevelScope] = useState<EuskaraLevelId | 'all'>(progress.selectedLevel);

  // Active game state
  const [vocabRounds, setVocabRounds] = useState<VocabQuizRound[]>([]);
  const [sentenceRounds, setSentenceRounds] = useState<SentencePuzzle[]>([]);
  const [declensionRounds, setDeclensionRounds] = useState<DeclensionChallenge[]>([]);
  const [verbRounds, setVerbRounds] = useState<VerbDrill[]>([]);
  const [dailySet, setDailySet] = useState<EuskaraDailySet | null>(null);

  const [roundIdx, setRoundIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [sentencesAdded, setSentencesAdded] = useState(0);
  const [grammarAdded, setGrammarAdded] = useState(0);

  // Per-round interaction state
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState<boolean | null>(null);

  // Sentence builder token state
  const [poolTokens, setPoolTokens] = useState<{ id: number; text: string }[]>([]);
  const [placedTokens, setPlacedTokens] = useState<{ id: number; text: string }[]>([]);
  const [showHint, setShowHint] = useState(false);

  const [summary, setSummary] = useState<SessionSummary | null>(null);

  const lang = progress.supportLanguage;
  const soundOn = progress.soundEnabled;
  const todayKey = getTodayDateKey();
  const dailyDoneToday = progress.completedDailyDates.includes(todayKey);

  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const initSentencePuzzle = (puzzle: SentencePuzzle | undefined) => {
    if (!puzzle) return;
    const scrambled = shuffleSentenceTokens(puzzle.tokens,arena?biraRng(arena.seed,'sentence-tokens:'+puzzle.id):Math.random);
    setPoolTokens(scrambled.map((text, idx) => ({ id: idx, text })));
    setPlacedTokens([]);
    setShowHint(false);
  };

  const resetRoundUi = () => {
    answeredRef.current=false;
    setSelectedChoice(null);
    setAnswered(false);
    setLastAnswerCorrect(null);
    setShowHint(false);
  };

  const startGame = (
    mode: EuskaraGameMode,
    overrideCat: VocabCategoryId | 'all' = vocabCategory,
    overrideLevel: EuskaraLevelId | 'all' = levelScope
  ) => {
    advancedRef.current=-1;finishedRef.current=false;
    setActiveMode(mode);
    setRoundIdx(0);
    setCorrectCount(0);
    setMasteredIds([]);
    setSentencesAdded(0);
    setGrammarAdded(0);
    setSummary(null);
    resetRoundUi();

    if (mode === 'hitz-ehiza') {
      setVocabRounds(
        buildVocabQuizRounds({category:overrideCat,level:overrideLevel,count:6,rng:arena?biraRng(arena.seed,'hunt'):Math.random,strictLevel:!!arena})
      );
    } else if (mode === 'esaldi-eraikitzailea') {
      const rounds=buildSentenceRounds(overrideLevel,5,arena?biraRng(arena.seed,'sentence'):Math.random,!!arena);
      setSentenceRounds(rounds);
      initSentencePuzzle(rounds[0]);
    } else if (mode === 'deklinabide-erronka') {
      setDeclensionRounds(buildDeclensionRounds(overrideLevel, 6));
    } else if (mode === 'aditz-erronka') {
      setVerbRounds(buildVerbRounds(overrideLevel, 6));
    } else if (mode === 'eguneko-erronka') {
      const set = generateEuskaraDailyChallenge(todayKey);
      setDailySet(set);
    }
  };

  // Launch immediately if parent requested a specific mode
  useEffect(() => {
    if (initialMode) {
      setVocabCategory(initialCategory);
      startGame(initialMode, initialCategory, progress.selectedLevel);
      onClearInitialMode();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMode, initialCategory]);

  const totalRounds = useMemo(() => {
    if (activeMode === 'hitz-ehiza') return vocabRounds.length;
    if (activeMode === 'esaldi-eraikitzailea') return sentenceRounds.length;
    if (activeMode === 'deklinabide-erronka') return declensionRounds.length;
    if (activeMode === 'aditz-erronka') return verbRounds.length;
    if (activeMode === 'eguneko-erronka') return dailySet?.steps.length ?? 4;
    return 0;
  }, [activeMode, vocabRounds, sentenceRounds, declensionRounds, verbRounds, dailySet]);

  const finishGame = (
    finalCorrect: number,
    finalTotal: number,
    finalMastered: string[],
    finalSentences: number,
    finalGrammar: number
  ) => {
    if (!activeMode||finishedRef.current) return;
    finishedRef.current=true;
    const modeTitles: Partial<Record<EuskaraGameMode, string>> = {
      'hitz-ehiza': 'Portuko Hitz-Ehiza',
      'esaldi-eraikitzailea': 'Baserriko Esaldi-Zubia',
      'deklinabide-erronka': 'Deklinabide-Erronka',
      'aditz-erronka': 'Aditz-Erronka',
      'eguneko-erronka': 'Eguneko Erronka',
    };
    const resolvedTitle = modeTitles[activeMode] ?? activeMode;
    const res = onCompleteSession({
      mode: activeMode,
      chapterId,
      title: resolvedTitle,
      correct: finalCorrect,
      total: finalTotal,
      masteredVocabIds: finalMastered,
      sentencesAdded: finalSentences,
      grammarAdded: finalGrammar,
    });
    euskaraSfx.victory(soundOn);
    setSummary({
      mode: activeMode,
      title: resolvedTitle,
      correct: finalCorrect,
      total: finalTotal,
      ...res,
    });
  };

  const handleAdvance = () => {
    if(!answered||summary||advancedRef.current===roundIdx)return;
    advancedRef.current=roundIdx;
    arena?.event({kind:'round',index:roundIdx+1});
    const nextIdx = roundIdx + 1;
    if (nextIdx >= totalRounds) {
      finishGame(correctCount, totalRounds, masteredIds, sentencesAdded, grammarAdded);
      return;
    }
    setRoundIdx(nextIdx);
    resetRoundUi();
    if (activeMode === 'esaldi-eraikitzailea') {
      initSentencePuzzle(sentenceRounds[nextIdx]);
    } else if (activeMode === 'eguneko-erronka' && dailySet) {
      const nextStep = dailySet.steps[nextIdx];
      if (nextStep?.kind === 'sentence' && nextStep.sentence) {
        initSentencePuzzle(nextStep.sentence);
      }
    }
  };

  // Option selection for Vocab, Declension, Verb, and Daily steps 1-3
  const handleSelectOption = (
    choiceId: string,
    isCorrect: boolean,
    meta?: { vocabId?: string; isGrammar?: boolean; speakText?: string }
  ) => {
    if (answered||answeredRef.current) return;
    answeredRef.current=true;
    setSelectedChoice(choiceId);
    setAnswered(true);
    setLastAnswerCorrect(isCorrect);
    if (isCorrect) {
      euskaraSfx.correct(soundOn);
      setCorrectCount((c) => c + 1);
      if (meta?.vocabId) {
        setMasteredIds((prev) =>
          prev.includes(meta.vocabId!) ? prev : [...prev, meta.vocabId!]
        );
      }
      if (meta?.isGrammar) {
        setGrammarAdded((g) => g + 1);
      }
    } else {
      euskaraSfx.retry(soundOn);
    }
    if (meta?.speakText) {
      speakBasqueText(meta.speakText, soundOn);
    }
  };

  // Sentence builder interactions
  const handlePickToken = (tok: { id: number; text: string }) => {
    if (answered) return;
    euskaraSfx.tap(soundOn);
    setPoolTokens((prev) => prev.filter((item) => item.id !== tok.id));
    setPlacedTokens((prev) => [...prev, tok]);
  };

  const handleRemoveToken = (tok: { id: number; text: string }) => {
    if (answered) return;
    euskaraSfx.tap(soundOn);
    setPlacedTokens((prev) => prev.filter((item) => item.id !== tok.id));
    setPoolTokens((prev) => [...prev, tok]);
  };

  const handleCheckSentence = (puzzle: SentencePuzzle) => {
    if (answered||answeredRef.current||placedTokens.length !== puzzle.tokens.length) return;
    answeredRef.current=true;
    const ok = evaluateSentenceOrder(
      placedTokens.map((tItem) => tItem.text),
      puzzle.tokens
    );
    setAnswered(true);
    setLastAnswerCorrect(ok);
    if (ok) {
      euskaraSfx.correct(soundOn);
      setCorrectCount((c) => c + 1);
      setSentencesAdded((s) => s + 1);
    } else {
      euskaraSfx.retry(soundOn);
    }
    speakBasqueText(puzzle.tokens.join(' '), soundOn);
  };

  // ───────────────────────────────────────────────────────────────────────────
  // 1. HUB SELECTION SCREEN (when no game is active)
  // ───────────────────────────────────────────────────────────────────────────
  if (!activeMode) {
    const gamesList: {
      mode: EuskaraGameMode;
      eyebrow: string;
      title: string;
      desc: string;
      best?: number;
      featured?: boolean;
    }[] = [
      {
        mode: 'eguneko-erronka',
        eyebrow: dailyDoneToday
          ? t('Gaur osatuta · +15 XP errepikatzean', 'Completado hoy · +15 XP al repetir', 'Done today · +15 XP replay')
          : t('Eguneko misioa · 4 urrats · +55 XP', 'Misión diaria · 4 pasos · +55 XP', 'Daily mission · 4 steps · +55 XP'),
        title: 'Eguneko Erronka',
        desc: t(
          'Hiztegia, deklinabidea, aditza eta SOV esaldia erronka labur bakarrean.',
          'Vocabulario, declinación, verbo y frase SOV combinados en un reto diario.',
          'Vocabulary, declension, verb, and SOV sentence combined in one daily run.'
        ),
        best: progress.bestScores['eguneko-erronka'],
        featured: true,
      },
      {
        mode: 'hitz-ehiza',
        eyebrow: t('Hiztegia · 6 galdera', 'Vocabulario · 6 rondas', 'Vocabulary · 6 rounds'),
        title: 'Hitz-Ehiza',
        desc: t(
          'Lotu euskarazko hitzak esanahiarekin, entzun ahoskera eta ikasi adibide biziak.',
          'Asocia palabras en euskera con su significado, escucha la pronunciación y lee notas de uso.',
          'Match Basque words with meanings, hear pronunciation, and learn usage notes.'
        ),
        best: progress.bestScores['hitz-ehiza'],
      },
      {
        mode: 'esaldi-eraikitzailea',
        eyebrow: t('Sintaxia · 5 esaldi', 'Sintaxis SOV · 5 frases', 'SOV Syntax · 5 sentences'),
        title: 'Esaldi-Eraikitzailea',
        desc: t(
          'Sakatu hitz-fitxak ordena egokian esaldi zuzenak eraikitzeko (aditza amaieran).',
          'Pulsa las fichas en el orden correcto para construir frases naturales con el verbo al final.',
          'Tap scrambled word tiles into natural Basque SOV sentences with verb-final order.'
        ),
        best: progress.bestScores['esaldi-eraikitzailea'],
      },
      {
        mode: 'deklinabide-erronka',
        eyebrow: t('Atzizkiak · 6 ariketa', 'Declinación · 6 retos', 'Declensions · 6 drills'),
        title: 'Deklinabide-Erronka',
        desc: t(
          'Aukeratu kasu egokia (NOR, NORK, NON, NORA, NONDIK, NOREKIN) esaldi errealetan.',
          'Elige el sufijo correcto (NOR, NORK, NON, NORA, NONDIK, NOREKIN) dentro de frases reales.',
          'Pick the right case suffix (NOR, NORK, NON, NORA, NONDIK, NOREKIN) in real sentences.'
        ),
        best: progress.bestScores['deklinabide-erronka'],
      },
      {
        mode: 'aditz-erronka',
        eyebrow: t('Aditzak · 6 ariketa', 'Verbos · 6 retos', 'Verbs · 6 drills'),
        title: 'Aditz-Erronka',
        desc: t(
          'Menperatu IZAN, UKAN, EGON eta JOAN laguntzaile eta aditz trinkoak testuinguruan.',
          'Domina IZAN, UKAN, EGON y JOAN en contexto con pistas inmediatas de concordancia.',
          'Master IZAN, UKAN, EGON, and JOAN conjugations in context with agreement tips.'
        ),
        best: progress.bestScores['aditz-erronka'],
      },
    ];

    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 pb-24 sm:px-6 md:pb-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wider text-[#0B666D] uppercase">
              {t('Praktika aktiboa', 'Práctica gamificada', 'Interactive games')}
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              {t('Euskara Jolasak', 'Juegos de Euskara Gunea', 'Euskara Gunea Games')}
            </h1>
            <p className="text-sm text-slate-600">
              {t(
                'Aukeratu maila eta gaia, eta lortu XP eta izarrak jolas bakoitzean.',
                'Ajusta tu nivel o categoría y gana XP y estrellas completando rondas reales.',
                'Pick your level or category and earn XP and stars across 5 interactive modes.'
              )}
            </p>
          </div>

          {/* Level scope selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: t('Guztiak', 'Todos', 'All') },
                { id: 'hasiberriak', label: t('Lehen hitzak','Primeras palabras','First words') },
                { id: 'esploratzaileak', label: t('Egunerokoa','Vida cotidiana','Everyday life') },
                { id: 'bidelariak', label: t('Istorioak','Historias','Stories') },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLevelScope(opt.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  levelScope === opt.id
                    ? 'bg-[#0F7E86] text-white shadow-xs'
                    : 'border border-[#CFE7E6] bg-[#FFFDF9] text-slate-700 hover:border-[#0F7E86] hover:text-[#0B666D]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Vocabulary category selector for Hitz-Ehiza */}
        <div className="rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-4 shadow-2xs">
          <div className="mb-2.5 text-xs font-bold text-[#0B666D]">
            {t('Hitz-Ehizarako gaia:', 'Tema para Hitz-Ehiza:', 'Topic filter for Hitz-Ehiza:')}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setVocabCategory('all')}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                vocabCategory === 'all'
                  ? 'bg-[#0F7E86] text-white shadow-xs'
                  : 'bg-[#F2F9F8] text-slate-700 hover:bg-[#E9F5F4] hover:text-[#0B666D]'
              }`}
            >
              {t('Gai guztiak (60)', 'Todos los temas (60)', 'All topics (60)')}
            </button>
            {VOCAB_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setVocabCategory(cat.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  vocabCategory === cat.id
                    ? 'bg-[#0F7E86] text-white shadow-xs'
                    : 'bg-[#F2F9F8] text-slate-700 hover:bg-[#E9F5F4] hover:text-[#0B666D]'
                }`}
              >
                {t(cat.labelEu, cat.labelEs, cat.labelEn)}
              </button>
            ))}
          </div>
        </div>

        {/* Game Cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          {gamesList.map((game) => (
            <div
              key={game.mode}
              className={`flex flex-col justify-between rounded-2xl border p-5 shadow-2xs transition-colors ${
                game.featured
                  ? 'border-[#7CCFD1] bg-[#E9F5F4]/80 sm:col-span-2'
                  : 'border-[#CFE7E6] bg-[#FFFDF9] hover:border-[#0F7E86]/60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0B666D]">
                  <span>{game.eyebrow}</span>
                  {typeof game.best === 'number' && (
                    <span className="font-mono text-slate-500 tabular-nums">
                      {t('Onena:', 'Mejor:', 'Best:')} {game.best}%
                    </span>
                  )}
                </div>
                <h2 className="mt-2 font-display text-xl font-bold text-slate-900">
                  {game.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600">{game.desc}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#DCEAE9] pt-3.5">
                <span className="text-xs font-medium text-slate-500">
                  {levelScope === 'all'
                    ? t('Maila guztiak', 'Todos los niveles', 'All levels')
                    : LEVEL_METADATA[levelScope].labelEu}
                </span>
                <button
                  type="button"
                  onClick={() => startGame(game.mode)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F7E86] px-4 py-2 text-xs font-bold text-white shadow-[0_2px_0_#084D52] transition-colors hover:bg-[#0B666D] cursor-pointer"
                >
                  <span>{t('Jokatu', 'Jugar', 'Play')}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────────
  // 2. SESSION SUMMARY SCREEN
  // ───────────────────────────────────────────────────────────────────────────
  if (summary) {
    const pct = summary.total > 0 ? Math.round((summary.correct / summary.total) * 100) : 0;
    const summarySkill: EuskaraFeedbackSkill | 'general' =
      summary.mode === 'hitz-ehiza'
        ? 'vocabulary'
        : summary.mode === 'deklinabide-erronka'
          ? 'declensions'
          : summary.mode === 'aditz-erronka'
            ? 'verbs'
            : summary.mode === 'esaldi-eraikitzailea'
              ? 'connectors'
              : 'general';
    const summaryOutcome = pct >= 80 ? 'success' : pct >= 50 ? 'partial' : 'retry';
    const biraMessage = getContextualGuardianFeedback({
      guardian: 'bira',
      skill: summarySkill,
      outcome: summaryOutcome,
      language: lang,
    });

    return (
      <div className="mx-auto max-w-2xl px-4 py-8 pb-24 sm:px-6 md:pb-12">
        <div className="rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-6 text-center shadow-sm sm:p-8">
          <div className="mx-auto flex justify-center gap-2">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`h-8 w-8 ${
                  n <= summary.stars
                    ? 'fill-amber-400 text-amber-500'
                    : 'text-stone-200'
                }`}
              />
            ))}
          </div>
          <p className="mt-3 text-xs font-bold tracking-wider text-[#0B666D] uppercase">
            {summary.title} · {t('Saioa osatuta', 'Sesión completada', 'Session complete')}
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold text-slate-900">
            {pct >= 80
              ? t('Bikain! Oso lan ona!', '¡Excelente trabajo!', 'Outstanding work!')
              : pct >= 50
                ? t('Oso ondo! Jarraitu horrela!', '¡Muy bien! Sigue así', 'Great job! Keep going')
                : t('Ondo saiatu zara! Berriz probatu?', '¡Buen intento! ¿Repetimos?', 'Good try! Want another go?')}
          </h2>

          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#CFE7E6] bg-[#E9F5F4]/80 p-3.5 text-left">
            <GuardianAvatar
              guardian="bira"
              mood={summaryOutcome === 'success' ? 'celebrate' : 'encourage'}
              size={48}
              className="shrink-0"
            />
            <p className="text-sm font-medium leading-relaxed text-[#0A4F54]">
              {biraMessage}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-[#DCEAE9] bg-[#FAF6EE] p-4 tabular-nums">
            <div>
              <div className="text-xs font-semibold text-slate-500">
                {t('Zuzenak', 'Aciertos', 'Correct')}
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-slate-900">
                {summary.correct}/{summary.total}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">
                {t('Zehaztasuna', 'Precisión', 'Accuracy')}
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-slate-900">
                {pct}%
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">XP</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#0B666D]">
                +{summary.xpEarned}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => startGame(summary.mode)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F7E86] px-5 py-2.5 text-sm font-bold text-white shadow-[0_2px_0_#084D52] transition-colors hover:bg-[#0B666D] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t('Berriz jokatu', 'Jugar otra vez', 'Play again')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSummary(null);
                if (onExitToMap) {
                  onExitToMap();
                } else {
                  setActiveMode(null);
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-[#CFE7E6] bg-[#FFFDF9] px-5 py-2.5 text-sm font-bold text-[#0B666D] hover:bg-[#E9F5F4] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>
                {onExitToMap
                  ? t('Munduetara itzuli', 'Volver al mapa', 'Back to map')
                  : t('Jolasen zerrendara', 'Volver a juegos', 'All games')}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────────
  // 3. ACTIVE GAME RENDERERS
  // ───────────────────────────────────────────────────────────────────────────
  const renderVocabRound = (round: VocabQuizRound) => {
    const isEuPrompt = round.direction === 'eu-to-target';
    const targetLang = lang === 'en' ? 'en' : 'es';
    const promptWord = isEuPrompt
      ? round.entry.eu
      : targetLang === 'en'
        ? round.entry.en
        : round.entry.es;

    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#CFE7E6] bg-[#E9F5F4]/65 p-6 text-center">
          <p className="text-xs font-bold tracking-wider text-[#0B666D] uppercase">
            {isEuPrompt
              ? t(
                  'Zer esan nahi du hitz honek?',
                  '¿Qué significa esta palabra en euskera?',
                  'What does this Basque word mean?'
                )
              : t(
                  'Nola esaten da euskaraz?',
                  '¿Cómo se dice en euskera?',
                  'How do you say this in Basque?'
                )}
          </p>
          <div className="mt-3 flex items-center justify-center gap-3">
            <h2 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
              {promptWord}
            </h2>
            {isEuPrompt && (
              <button
                type="button"
                onClick={() => speakBasqueText(round.entry.eu, soundOn)}
                aria-label="Entzun ahoskera"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#CFE7E6] bg-[#FFFDF9] text-[#0B666D] hover:bg-[#0F7E86] hover:text-white transition-colors cursor-pointer"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {round.options.map((opt) => {
            const label = isEuPrompt
              ? targetLang === 'en'
                ? opt.en
                : opt.es
              : opt.eu;
            const isCorrectOpt = opt.id === round.entry.id;
            const isPicked = selectedChoice === opt.id;

            let btnStyle =
              'border-[#CFE7E6] bg-[#FFFDF9] text-slate-900 hover:border-[#0F7E86] hover:bg-[#E9F5F4]/60';
            if (answered) {
              if (isCorrectOpt) {
                btnStyle = 'border-emerald-600 bg-emerald-50 text-emerald-950';
              } else if (isPicked) {
                btnStyle = 'border-red-400 bg-red-50 text-red-900';
              } else {
                btnStyle = 'border-stone-200 bg-stone-50 text-slate-400';
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={answered}
                onClick={() =>
                  handleSelectOption(opt.id, isCorrectOpt, {
                    vocabId: round.entry.id,
                    speakText: round.entry.eu,
                  })
                }
                className={`flex items-center justify-between rounded-xl border p-4 text-left text-base font-semibold transition-all cursor-pointer disabled:cursor-default ${btnStyle}`}
              >
                <span>{label}</span>
                {answered && isCorrectOpt && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                )}
                {answered && isPicked && !isCorrectOpt && (
                  <XCircle className="h-5 w-5 shrink-0 text-red-500" />
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="rounded-xl border border-[#DFD7C8] bg-[#FAF6EE] p-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="font-semibold text-slate-900">
                  {round.entry.eu} —{' '}
                  <span className="text-[#0B666D]">
                    {lang === 'en' ? round.entry.en : round.entry.es}
                  </span>
                </p>
                <p className="text-slate-700">“{round.entry.exampleEu}”</p>
                {lang !== 'eu' && (
                  <p className="text-xs text-slate-500">
                    {lang === 'en' ? round.entry.exampleEn : round.entry.exampleEs} ·{' '}
                    {lang === 'en' ? round.entry.noteEn : round.entry.noteEs}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => speakBasqueText(round.entry.exampleEu, soundOn)}
                className="shrink-0 rounded-lg border border-[#CFE7E6] bg-[#FFFDF9] p-2 text-[#0B666D] hover:bg-[#E9F5F4] cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderDeclensionRound = (item: DeclensionChallenge) => {
    const filledSentence = `${item.sentenceBefore}${item.correctForm}${item.sentenceAfter}`;
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#CFE7E6] bg-[#E9F5F4]/65 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#0B666D]">
            <span>
              {item.caseLabel} · {t('Oina:', 'Raíz:', 'Stem:')} <strong>{item.stem}</strong>
            </span>
          </div>
          <p className="mt-3 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {item.sentenceBefore}
            <span className="mx-1 inline-block min-w-[96px] border-b-2 border-[#0F7E86] px-2 text-center text-[#0B666D]">
              {answered ? item.correctForm : '____'}
            </span>
            {item.sentenceAfter}
          </p>
          {lang !== 'eu' && (
            <p className="mt-2 text-sm text-slate-600">
              {lang === 'en' ? item.translationEn : item.translationEs}
            </p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {item.options.map((opt) => {
            const isCorrectOpt = opt === item.correctForm;
            const isPicked = selectedChoice === opt;
            let btnStyle =
              'border-[#CFE7E6] bg-[#FFFDF9] text-slate-900 hover:border-[#0F7E86] hover:bg-[#E9F5F4]/60';
            if (answered) {
              if (isCorrectOpt) btnStyle = 'border-emerald-600 bg-emerald-50 text-emerald-950';
              else if (isPicked) btnStyle = 'border-red-400 bg-red-50 text-red-900';
              else btnStyle = 'border-stone-200 bg-stone-50 text-slate-400';
            }

            return (
              <button
                key={opt}
                type="button"
                disabled={answered}
                onClick={() =>
                  handleSelectOption(opt, isCorrectOpt, {
                    isGrammar: true,
                    speakText: filledSentence,
                  })
                }
                className={`flex items-center justify-between rounded-xl border p-4 text-left text-base font-semibold transition-all cursor-pointer disabled:cursor-default ${btnStyle}`}
              >
                <span>{opt}</span>
                {answered && isCorrectOpt && (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                )}
                {answered && isPicked && !isCorrectOpt && (
                  <XCircle className="h-5 w-5 text-red-500" />
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="rounded-xl border border-[#DFD7C8] bg-[#FAF6EE] p-4 text-sm text-slate-700">
            <strong className="text-slate-900">{item.caseLabel}: </strong>
            {t(item.explanationEu, item.explanationEs, item.explanationEn)}
          </div>
        )}
      </div>
    );
  };

  const renderVerbRound = (item: VerbDrill) => {
    const filledSentence = `${item.sentenceBefore}${item.correctForm}${item.sentenceAfter}`;
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#CFE7E6] bg-[#E9F5F4]/65 p-6">
          <div className="text-xs font-bold text-[#0B666D]">
            {item.verbGroup.replace(/\s*\(C1\)$/,'')} · {t('Subjektua:', 'Sujeto:', 'Subject:')}{' '}
            <strong>{item.subjectPronoun}</strong>
          </div>
          <p className="mt-3 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {item.sentenceBefore}
            <span className="mx-1 inline-block min-w-[84px] border-b-2 border-[#0F7E86] px-2 text-center text-[#0B666D]">
              {answered ? item.correctForm : '____'}
            </span>
            {item.sentenceAfter}
          </p>
          {lang !== 'eu' && (
            <p className="mt-2 text-sm text-slate-600">
              {lang === 'en' ? item.translationEn : item.translationEs}
            </p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {item.options.map((opt) => {
            const isCorrectOpt = opt === item.correctForm;
            const isPicked = selectedChoice === opt;
            let btnStyle =
              'border-[#CFE7E6] bg-[#FFFDF9] text-slate-900 hover:border-[#0F7E86] hover:bg-[#E9F5F4]/60';
            if (answered) {
              if (isCorrectOpt) btnStyle = 'border-emerald-600 bg-emerald-50 text-emerald-950';
              else if (isPicked) btnStyle = 'border-red-400 bg-red-50 text-red-900';
              else btnStyle = 'border-stone-200 bg-stone-50 text-slate-400';
            }

            return (
              <button
                key={opt}
                type="button"
                disabled={answered}
                onClick={() =>
                  handleSelectOption(opt, isCorrectOpt, {
                    isGrammar: true,
                    speakText: filledSentence,
                  })
                }
                className={`flex items-center justify-between rounded-xl border p-4 text-left text-base font-semibold transition-all cursor-pointer disabled:cursor-default ${btnStyle}`}
              >
                <span>{opt}</span>
                {answered && isCorrectOpt && (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                )}
                {answered && isPicked && !isCorrectOpt && (
                  <XCircle className="h-5 w-5 text-red-500" />
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="rounded-xl border border-[#DFD7C8] bg-[#FAF6EE] p-4 text-sm text-slate-700">
            <strong className="text-slate-900">{item.verbGroup.replace(/\s*\(C1\)$/,'')}: </strong>
            {t(item.tipEu, item.tipEs, item.tipEn)}
          </div>
        )}
      </div>
    );
  };

  const renderSentenceRound = (puzzle: SentencePuzzle) => {
    const canCheck = placedTokens.length === puzzle.tokens.length && !answered;

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-[#CFE7E6] bg-[#E9F5F4]/65 p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0B666D]">
            <span>
              {t(
                'Ordenatu hitzak euskarazko esaldia eraikitzeko',
                'Ordena las piezas para construir la frase en euskera',
                'Arrange the tiles into a natural Basque sentence'
              )}
            </span>
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1 text-[#0B666D] hover:underline cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>{t('Pista', 'Pista', 'Hint')}</span>
            </button>
          </div>
          <p className="mt-2 font-display text-xl font-bold text-slate-900 sm:text-2xl">
            “{lang === 'en' ? puzzle.translationEn : puzzle.translationEs}”
          </p>
          {showHint && (
            <p className="mt-2 text-xs font-medium text-[#0A4F54]">
              {t(puzzle.hintEu, puzzle.hintEs, puzzle.hintEn)}
            </p>
          )}
        </div>

        {/* Construction Slot */}
        <div
          className={`min-h-[76px] rounded-2xl border-2 border-dashed p-4 transition-colors ${
            answered
              ? lastAnswerCorrect
                ? 'border-emerald-500 bg-emerald-50/60'
                : 'border-red-400 bg-red-50/50'
              : 'border-[#9CCFD1] bg-[#FFFDF9]'
          }`}
        >
          {placedTokens.length === 0 ? (
            <p className="py-2 text-center text-sm text-slate-400">
              {t(
                'Sakatu beheko hitzak hemen ordenatzeko...',
                'Pulsa las palabras de abajo para ir formando la frase...',
                'Tap the word tiles below to build the sentence here...'
              )}
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {placedTokens.map((tok) => (
                <button
                  key={tok.id}
                  type="button"
                  disabled={answered}
                  onClick={() => handleRemoveToken(tok)}
                  className="rounded-xl border border-[#0B666D] bg-[#0F7E86] px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition-transform hover:bg-[#0B666D] active:scale-95 cursor-pointer"
                >
                  {tok.text}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Scrambled Word Bank */}
        <div className="flex flex-wrap justify-center gap-2.5 py-1">
          {poolTokens.map((tok) => (
            <button
              key={tok.id}
              type="button"
              disabled={answered}
              onClick={() => handlePickToken(tok)}
              className="rounded-xl border border-[#CFE7E6] bg-[#FFFDF9] px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-xs transition-all hover:border-[#0F7E86] hover:bg-[#E9F5F4] active:scale-95 cursor-pointer"
            >
              {tok.text}
            </button>
          ))}
        </div>

        {/* Actions */}
        {!answered ? (
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => initSentencePuzzle(puzzle)}
              disabled={placedTokens.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE7E6] bg-[#FFFDF9] px-3.5 py-2 text-xs font-semibold text-slate-600 disabled:opacity-40 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t('Garbitu', 'Limpiar', 'Clear')}</span>
            </button>
            <button
              type="button"
              disabled={!canCheck}
              onClick={() => handleCheckSentence(puzzle)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F7E86] px-5 py-2.5 text-sm font-bold text-white shadow-[0_2px_0_#084D52] transition-colors hover:bg-[#0B666D] disabled:bg-stone-300 disabled:shadow-none cursor-pointer"
            >
              <span>{t('Egiaztatu esaldia', 'Comprobar frase', 'Check sentence')}</span>
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-[#DFD7C8] bg-[#FAF6EE] p-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                  {lastAnswerCorrect ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500" />
                  )}
                  <span>{puzzle.tokens.join(' ')}.</span>
                </div>
                <p className="text-xs text-slate-600">
                  {t(puzzle.hintEu, puzzle.hintEs, puzzle.hintEn)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => speakBasqueText(puzzle.tokens.join(' '), soundOn)}
                className="shrink-0 rounded-lg border border-[#CFE7E6] bg-[#FFFDF9] p-2 text-[#0B666D] hover:bg-[#E9F5F4] cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Resolve current round content
  let roundContent: React.ReactNode = null;
  if (activeMode === 'hitz-ehiza' && vocabRounds[roundIdx]) {
    roundContent = renderVocabRound(vocabRounds[roundIdx]);
  } else if (activeMode === 'esaldi-eraikitzailea' && sentenceRounds[roundIdx]) {
    roundContent = renderSentenceRound(sentenceRounds[roundIdx]);
  } else if (activeMode === 'deklinabide-erronka' && declensionRounds[roundIdx]) {
    roundContent = renderDeclensionRound(declensionRounds[roundIdx]);
  } else if (activeMode === 'aditz-erronka' && verbRounds[roundIdx]) {
    roundContent = renderVerbRound(verbRounds[roundIdx]);
  } else if (activeMode === 'eguneko-erronka' && dailySet) {
    const step = dailySet.steps[roundIdx];
    if (step?.kind === 'vocab' && step.vocabRound) {
      roundContent = renderVocabRound(step.vocabRound);
    } else if (step?.kind === 'declension' && step.declension) {
      roundContent = renderDeclensionRound(step.declension);
    } else if (step?.kind === 'verb' && step.verb) {
      roundContent = renderVerbRound(step.verb);
    } else if (step?.kind === 'sentence' && step.sentence) {
      roundContent = renderSentenceRound(step.sentence);
    }
  }

  const progressPct = totalRounds > 0 ? Math.round(((roundIdx + (answered ? 1 : 0)) / totalRounds) * 100) : 0;

  return (
    <div className="mx-auto max-w-practice space-y-5 px-4 py-6 pb-24 sm:px-6 md:pb-12">
      {arena&&socialHud}
      {/* Top Game Status Strip */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (onExitToMap) {
              onExitToMap();
            } else {
              setActiveMode(null);
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE7E6] bg-[#FFFDF9] px-3 py-1.5 text-xs font-bold text-[#0B666D] hover:bg-[#E9F5F4] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>
            {onExitToMap
              ? (arena?'Arena':t('Mapara', 'Al mapa', 'To map'))
              : t('Jolasak', 'Juegos', 'Games')}
          </span>
        </button>

        <div className="flex items-center gap-3 text-xs font-bold text-slate-600 tabular-nums">
          <span className="inline-flex items-center gap-1 text-[#0B666D]">
            <Sparkles className="h-3.5 w-3.5" />
            {correctCount} {t('zuzen', 'aciertos', 'correct')}
          </span>
          <span>
            {roundIdx + 1} / {totalRounds}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 overflow-hidden rounded-full bg-[#DCEAE9]">
        <div
          className="h-full rounded-full bg-[#0F7E86] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Round Surface */}
      <div data-game-round="bira" className="rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-5 shadow-2xs sm:p-7">
        {roundContent}

        {answered && (
          <div className="mt-6 flex justify-end border-t border-[#E6F1F0] pt-4">
            <button
              type="button"
              data-game-advance onClick={handleAdvance}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F7E86] px-5 py-2.5 text-sm font-bold text-white shadow-[0_2px_0_#084D52] transition-colors hover:bg-[#0B666D] cursor-pointer"
            >
              <span>
                {roundIdx + 1 >= totalRounds
                  ? t('Ikusi emaitza', 'Ver resultado', 'See results')
                  : t('Hurrengoa', 'Siguiente', 'Next')}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
