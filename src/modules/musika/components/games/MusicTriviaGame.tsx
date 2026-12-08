import React, { useCallback, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Volume2, XCircle } from 'lucide-react';
import type { GameLaunchConfig } from '../../types/music';
import { TRIVIA_BANK, type TriviaQuestion } from '../../data/curriculum';
import { audioEngine } from '../../audio/audioEngine';
import { GameShell } from './GameShell';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';

type TriviaFilter = 'all' | 'instruments' | 'history' | 'basque' | 'sound';

function pickQuestions(category: TriviaFilter): TriviaQuestion[] {
  const filtered =
    category === 'all'
      ? TRIVIA_BANK
      : TRIVIA_BANK.filter((q) => q.category === category);
  return [...filtered].sort(() => Math.random() - 0.5).slice(0, 6);
}

export const MusicTriviaGame: React.FC<{
  config: GameLaunchConfig;
  onExit: () => void;
}> = ({ config, onExit }) => {
  const { t, language } = useI18n();
  const { recordActivity } = useProgress();

  const [category, setCategory] = useState<TriviaFilter>(config.triviaCategory ?? 'all');
  const [questions, setQuestions] = useState<TriviaQuestion[]>(() =>
    pickQuestions(config.triviaCategory ?? 'all')
  );
  const [idx, setIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [summary, setSummary] = useState<{
    score: number;
    total: number;
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
  } | null>(null);

  const mistakesRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);
  const practicedRef = useRef<{ conceptKey: string; labelKey: string }[]>([]);

  const current = questions[idx];
  const isAnswered = selectedIdx !== null;
  const isCorrect = current ? selectedIdx === current.correctIndex : false;

  const restart = useCallback((nextCat: TriviaFilter) => {
    audioEngine.stopAll();
    setQuestions(pickQuestions(nextCat));
    setIdx(0);
    setSelectedIdx(null);
    setScore(0);
    setSummary(null);
    mistakesRef.current = [];
    practicedRef.current = [];
  }, []);

  const handleSelect = (optIdx: number) => {
    if (isAnswered || !current) return;
    setSelectedIdx(optIdx);
    const concept = {
      conceptKey: `trivia:${current.category}`,
      labelKey: t(
        current.category === 'instruments'
          ? 'trivia.categoryInstruments'
          : current.category === 'history'
            ? 'trivia.categoryHistory'
            : current.category === 'basque'
              ? 'trivia.categoryBasque'
              : 'trivia.categorySound'
      ),
    };
    practicedRef.current.push(concept);
    if (optIdx === current.correctIndex) {
      setScore((s) => s + 1);
      audioEngine.playFeedback(true);
    } else {
      mistakesRef.current.push(concept);
      audioEngine.playFeedback(false);
    }
  };

  const handleNext = () => {
    audioEngine.stopAll();
    if (idx + 1 >= questions.length) {
      const res = recordActivity({
        gameId: 'music-trivia',
        category: 'culture',
        score,
        total: questions.length,
        mistakes: mistakesRef.current,
        practicedConcepts: practicedRef.current,
        isDailyChallenge: config.isDailyChallenge,
        sourceLessonId: config.sourceLessonId,
      });
      setSummary({
        score,
        total: questions.length,
        xpEarned: res.xpEarned,
        stars: res.stars,
      });
    } else {
      setIdx((i) => i + 1);
      setSelectedIdx(null);
    }
  };

  React.useEffect(() => () => audioEngine.stopAll(), []);

  const playAudioClue = () => {
    if (!current?.audioClueNotes?.length) return;
    if (current.audioClueNotes.length === 2 && !current.audioClueHarmonic) {
      audioEngine.playInterval(current.audioClueNotes[0], current.audioClueNotes[1], false);
    } else if (current.audioClueHarmonic) {
      audioEngine.playChord(current.audioClueNotes, '2n', 'piano');
    } else {
      audioEngine.playSequence(current.audioClueNotes, 380, 'piano');
    }
  };

  return (
    <GameShell
      title={t('games.catalog.music-trivia.title')}
      subtitle={t('games.catalog.music-trivia.desc')}
      skill="culture"
      currentStep={idx}
      totalSteps={questions.length}
      score={score}
      isDailyChallenge={config.isDailyChallenge}
      onExit={onExit}
      onRestart={() => restart(category)}
      summary={summary}
      controls={
        <div className="inline-flex flex-wrap rounded-lg bg-[#FAF1DF] dark:bg-[#2F2319] p-0.5 border border-[#E6D3B3] dark:border-[#4A3726]">
          {([
            { id: 'all' as const, label: t('trivia.categoryAll') },
            { id: 'instruments' as const, label: t('trivia.categoryInstruments') },
            { id: 'history' as const, label: t('trivia.categoryHistory') },
            { id: 'basque' as const, label: t('trivia.categoryBasque') },
            { id: 'sound' as const, label: t('trivia.categorySound') },
          ]).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.id);
                restart(cat.id);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                category === cat.id
                  ? 'bg-[#A25E18] text-white shadow-xs'
                  : 'text-[#5B3C1C] dark:text-[#EAD8BC]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      }
    >
      {current && (
        <div className="music-question-layout">
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-[#2F1E12] dark:text-[#FDF6E9] leading-snug">
              {current.question[language]}
            </h2>

            {current.audioClueNotes && (
              <button
                type="button"
                onClick={playAudioClue}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#A25E18] hover:bg-[#965414] text-white cursor-pointer"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                <span>{t('trivia.playAudioClue')}</span>
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {current.options.map((opt, optIdx) => {
              const isSel = selectedIdx === optIdx;
              const isRight = optIdx === current.correctIndex;
              let cls =
                'bg-[#FFFDF9] dark:bg-[#241A12] border-[#E6D3B3] dark:border-[#4A3726] text-[#3B2616] dark:text-[#FDF6E9] hover:border-[#A25E18]';
              if (isAnswered) {
                if (isRight) {
                  cls =
                    'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-100';
                } else if (isSel) {
                  cls =
                    'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-900 dark:text-rose-100';
                } else {
                  cls =
                    'bg-[#FAF5EB] dark:bg-[#1E1711] border-[#E6D3B3]/60 dark:border-[#3A2B1D] text-[#9A7A58]';
                }
              }
              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelect(optIdx)}
                  className={`p-4 text-left rounded-xl border-2 text-sm font-semibold transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                >
                  {opt[language]}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="flex flex-wrap items-start justify-between gap-4 p-4 rounded-xl bg-[#FAF1DF]/75 dark:bg-[#2A1F16] border border-[#E6D3B3] dark:border-[#4A3726]">
              <div className="flex items-start gap-3 max-w-xl">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#2F1E12] dark:text-[#FDF6E9]">
                    {isCorrect
                      ? t('games.correctFeedback')
                      : t('games.incorrectFeedback', {
                          answer: current.options[current.correctIndex][language],
                        })}
                  </p>
                  <p className="text-xs text-[#6B543F] dark:text-[#D9C6AA] leading-relaxed">
                    {current.explanation[language]}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#A25E18] hover:bg-[#965414] text-white cursor-pointer"
              >
                <span>{t('games.nextQuestion')}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </GameShell>
  );
};
