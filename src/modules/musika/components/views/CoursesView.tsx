import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, Play, Volume2, XCircle } from 'lucide-react';
import type { GameLaunchConfig } from '../../types/music';
import { COURSE_LEVELS, type CourseLesson } from '../../data/curriculum';
import { audioEngine, type AudioInstrumentId } from '../../audio/audioEngine';
import { StaffScore } from '../notation/StaffScore';
import { useI18n } from '../../i18n';
import { useProgress } from '../../store/progressContext';

const LESSON_INSTRUMENTS: { id: AudioInstrumentId; label: string }[] = [
  { id: 'piano', label: 'Piano Steinway' },
  { id: 'violin', label: 'Violín' },
  { id: 'flute', label: 'Flauta' },
  { id: 'marimba', label: 'Marimba' },
  { id: 'cp80_electric_grand', label: 'CP-80 Eléctrico' },
];

export const CoursesView: React.FC<{
  onLaunchGame: (config: GameLaunchConfig) => void;
}> = ({ onLaunchGame }) => {
  const { t, language } = useI18n();
  const { progress, markLessonCompleted } = useProgress();
  const [selectedLevel, setSelectedLevel] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);
  const [exampleInstrument, setExampleInstrument] = useState<AudioInstrumentId>('piano');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const currentLevel =
    COURSE_LEVELS.find((l) => l.levelIndex === selectedLevel) ?? COURSE_LEVELS[0];

  const allLessons = COURSE_LEVELS.flatMap((lvl) => lvl.lessons);
  const totalLessons = allLessons.length;
  const totalDone = allLessons.filter((ls) =>
    progress.completedLessonIds.includes(ls.id)
  ).length;
  const overallPercent = totalLessons > 0 ? Math.round((totalDone / totalLessons) * 100) : 0;

  React.useEffect(() => () => audioEngine.stopAll(), []);

  const playLessonExample = (lesson: CourseLesson) => {
    if (!lesson.exampleNotes?.length) return;
    audioEngine.playSequence(lesson.exampleNotes, 420, exampleInstrument);
  };

  const handleQuickCheckAnswer = (lesson: CourseLesson, optionIdx: number) => {
    if (!lesson.quickCheck) return;
    setQuizAnswers((prev) => ({ ...prev, [lesson.id]: optionIdx }));
    const isCorrect = optionIdx === lesson.quickCheck.correctIndex;
    audioEngine.playFeedback(isCorrect);
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
            {t('courses.title')}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
            {t('courses.subtitle')}
          </p>
        </div>

        {/* Playback Instrument Selector */}
        <div className="flex items-center gap-2 text-xs">
          <label
            htmlFor="course-example-instrument"
            className="font-medium text-slate-600 dark:text-slate-400"
          >
            {t('courses.exampleInstrument')}:
          </label>
          <select
            id="course-example-instrument"
            data-testid="course-instrument-select"
            value={exampleInstrument}
            onChange={(e) => {
              const next = e.target.value as AudioInstrumentId;
              setExampleInstrument(next);
              void audioEngine.preloadInstrument(next);
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-semibold cursor-pointer"
          >
            {LESSON_INSTRUMENTS.map((inst) => (
              <option key={inst.id} value={inst.id}>
                {inst.label}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Overall Mastery Progress Bar */}
      <div
        data-testid="courses-mastery-bar"
        className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2"
      >
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-slate-700 dark:text-slate-200">
            {t('courses.overallProgress')}
          </span>
          <span className="font-mono tabular-nums text-violet-700 dark:text-violet-400">
            {totalDone}/{totalLessons} ({overallPercent}%)
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${overallPercent}%` }}
          />
        </div>
      </div>

      {/* Level Selector Tabs (0 - 5) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {COURSE_LEVELS.map((lvl) => {
          const doneCount = lvl.lessons.filter((ls) =>
            progress.completedLessonIds.includes(ls.id)
          ).length;
          const isSelected = lvl.levelIndex === selectedLevel;
          return (
            <button
              key={lvl.levelIndex}
              type="button"
              data-testid={`course-level-${lvl.levelIndex}`}
              onClick={() => setSelectedLevel(lvl.levelIndex)}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-violet-700 border-violet-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-violet-400'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono opacity-90">
                <span>{t('courses.levelPrefix', { n: lvl.levelIndex })}</span>
                <span>
                  {doneCount}/{lvl.lessons.length}
                </span>
              </div>
              <p className="text-sm font-bold mt-1 leading-snug line-clamp-2">
                {t(lvl.titleKey)}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Level Header + Lessons */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p className={`text-xs font-semibold ${currentLevel.accentColor}`}>
              {t('courses.levelPrefix', { n: currentLevel.levelIndex })}
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {t(currentLevel.titleKey)}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t(currentLevel.descKey)}
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            {t('courses.lessonsCompleted', {
              done: currentLevel.lessons.filter((l) =>
                progress.completedLessonIds.includes(l.id)
              ).length,
              total: currentLevel.lessons.length,
            })}
          </span>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {currentLevel.lessons.map((lesson, idx) => {
            const isCompleted = progress.completedLessonIds.includes(lesson.id);
            const selectedOption = quizAnswers[lesson.id];
            const hasAnswered = selectedOption !== undefined;
            const isQuizCorrect =
              lesson.quickCheck !== undefined &&
              selectedOption === lesson.quickCheck.correctIndex;

            return (
              <article
                key={lesson.id}
                data-testid={`lesson-card-${lesson.id}`}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        0{idx + 1}.
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        {lesson.title[language]}
                      </h3>
                    </div>
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>{t('courses.completedBadge')}</span>
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {lesson.summary[language]}
                  </p>

                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200 p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
                    {lesson.keyTakeaway[language]}
                  </p>

                  {lesson.exampleNotes && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 flex flex-col items-center gap-2">
                      <div className="w-full max-w-xs">
                        <StaffScore
                          clef={lesson.exampleClef ?? 'treble'}
                          notes={lesson.exampleNotes}
                          width={300}
                          height={120}
                          compact
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => playLessonExample(lesson)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t('courses.listenExample')}</span>
                      </button>
                    </div>
                  )}

                  {/* Interactive Lesson Quick-Check Micro-Quiz */}
                  {lesson.quickCheck && (
                    <div
                      data-testid={`quickcheck-${lesson.id}`}
                      className="p-3.5 rounded-xl bg-violet-50/60 dark:bg-violet-950/25 border border-violet-200/70 dark:border-violet-900/60 space-y-2.5"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold text-violet-800 dark:text-violet-300">
                        <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{t('courses.quickCheckTitle')}</span>
                      </div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                        {lesson.quickCheck.question[language]}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {lesson.quickCheck.options.map((opt, optIdx) => {
                          const isChosen = selectedOption === optIdx;
                          const isRightOption = optIdx === lesson.quickCheck?.correctIndex;
                          let btnStyle =
                            'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-violet-400';
                          if (hasAnswered) {
                            if (isRightOption) {
                              btnStyle =
                                'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-800 dark:text-emerald-200';
                            } else if (isChosen) {
                              btnStyle =
                                'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-800 dark:text-rose-200';
                            }
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              data-testid={`quickcheck-${lesson.id}-opt-${optIdx}`}
                              onClick={() => handleQuickCheckAnswer(lesson, optIdx)}
                              className={`px-2.5 py-2 text-xs font-semibold rounded-lg border text-left transition-colors cursor-pointer ${btnStyle}`}
                            >
                              {opt[language]}
                            </button>
                          );
                        })}
                      </div>
                      {hasAnswered && (
                        <p
                          data-testid={`quickcheck-feedback-${lesson.id}`}
                          className={`flex items-start gap-1.5 text-xs font-medium pt-1 ${
                            isQuizCorrect
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {isQuizCorrect ? (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          )}
                          <span>
                            {isQuizCorrect
                              ? `${t('courses.quickCheckCorrect')} `
                              : `${t('courses.quickCheckWrong')} `}
                            {lesson.quickCheck.explanation[language]}
                          </span>
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => onLaunchGame(lesson.practiceConfig)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-violet-700 hover:bg-violet-800 text-white transition-colors cursor-pointer"
                  >
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>{t('courses.practiceNow')}</span>
                  </button>

                  {!isCompleted && (
                    <button
                      type="button"
                      onClick={() => markLessonCompleted(lesson.id)}
                      className="px-3.5 py-2.5 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      {t('courses.markRead')}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
