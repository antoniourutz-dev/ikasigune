import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { GuardianAvatar } from '../../../guardians/GuardianAvatar';
import { getContextualGuardianFeedback } from '../../../guardians/guardianFeedback';
import { READING_PASSAGES } from '../data/grammarAndReadings';
import { EUSKARA_ASSETS, LEVEL_METADATA } from '../data/vocabulary';
import { euskaraSfx, speakBasqueText } from '../logic/soundFx';
import type {
  EuskaraProgress,
  ReadingGlossaryTerm,
  ReadingPassage,
} from '../types';
import { srcSetFor } from '../../../assets/images';

interface ReadingCornerViewProps {
  progress: EuskaraProgress;
  onCompleteReading: (params: {
    passageId: string;
    title: string;
    correct: number;
    total: number;
  }) => { xpEarned: number; stars: 0 | 1 | 2 | 3 };
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const ReadingCornerView: React.FC<ReadingCornerViewProps> = ({
  progress,
  onCompleteReading,
}) => {
  const [selectedPassage, setSelectedPassage] = useState<ReadingPassage | null>(null);
  const [levelFilter, setLevelFilter] = useState<'all' | 'a1-a2' | 'b1' | 'b2-c1'>('all');
  const [activeTerm, setActiveTerm] = useState<ReadingGlossaryTerm | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittedResult, setSubmittedResult] = useState<{
    correct: number;
    total: number;
    xpEarned: number;
  } | null>(null);

  const lang = progress.supportLanguage;
  const soundOn = progress.soundEnabled;
  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const openPassage = (passage: ReadingPassage) => {
    setSelectedPassage(passage);
    setActiveTerm(null);
    setAnswers({});
    setSubmittedResult(null);
  };

  const glossaryMap = useMemo(() => {
    const map = new Map<string, ReadingGlossaryTerm>();
    if (!selectedPassage) return map;
    for (const term of selectedPassage.glossary) {
      map.set(term.word.toLowerCase(), term);
    }
    return map;
  }, [selectedPassage]);

  const renderInteractiveParagraph = (paragraph: string) => {
    if (!selectedPassage || selectedPassage.glossary.length === 0) return paragraph;
    const words = selectedPassage.glossary
      .map((g) => g.word)
      .sort((a, b) => b.length - a.length);
    const regex = new RegExp(`(${words.map(escapeRegExp).join('|')})`, 'gi');
    const parts = paragraph.split(regex);

    return parts.map((part, idx) => {
      const term = glossaryMap.get(part.toLowerCase());
      if (!term) return <React.Fragment key={idx}>{part}</React.Fragment>;
      const isSelected = activeTerm?.word.toLowerCase() === term.word.toLowerCase();
      return (
        <button
          key={idx}
          type="button"
          onClick={() => {
            setActiveTerm(term);
            euskaraSfx.tap(soundOn);
            speakBasqueText(term.base, soundOn);
          }}
          className={`inline rounded px-0.5 font-semibold underline decoration-[#0F7E86] decoration-dotted underline-offset-4 transition-colors cursor-pointer ${
            isSelected
              ? 'bg-[#0F7E86] text-white no-underline'
              : 'text-[#0B666D] hover:bg-[#E9F5F4]'
          }`}
        >
          {part}
        </button>
      );
    });
  };

  const handleSubmitComprehension = () => {
    if (!selectedPassage || submittedResult) return;
    let correct = 0;
    for (const q of selectedPassage.questions) {
      if (answers[q.id] === q.correctIndex) correct += 1;
    }
    const res = onCompleteReading({
      passageId: selectedPassage.id,
      title: selectedPassage.titleEu,
      correct,
      total: selectedPassage.questions.length,
    });
    euskaraSfx.victory(soundOn);
    setSubmittedResult({
      correct,
      total: selectedPassage.questions.length,
      xpEarned: res.xpEarned,
    });
  };

  // ───────────────────────────────────────────────────────────────────────────
  // 1. PASSAGE CATALOG VIEW
  // ───────────────────────────────────────────────────────────────────────────
  if (!selectedPassage) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 pb-24 sm:px-6 md:pb-12">
        <section className="overflow-hidden rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] shadow-2xs">
          <div className="grid items-stretch md:grid-cols-12">
            <div className="flex flex-col justify-center space-y-2 p-6 md:col-span-8">
              <p className="text-xs font-bold tracking-wider text-[#0B666D] uppercase">
                {t('Irakurmena eta ulermena', 'Lecturas comprensivas en Euskara Batua', 'Basque reading comprehension')}
              </p>
              <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                Irakurmen-Txokoa
              </h1>
              <p className="text-sm leading-relaxed text-slate-600">
                {t(
                  'Irakurri Euskal Herriko istorio laburrak, sakatu azpimarratutako hitzak esanahia ikusteko eta erantzun ulermen-galderei.',
                  'Lee relatos breves ambientados en el País Vasco, pulsa las palabras subrayadas para ver su glosario al instante y completa las preguntas.',
                  'Read short stories set in the Basque Country, tap underlined words for instant glossary notes, and check your comprehension.'
                )}
              </p>
              <div className="pt-1 text-xs font-bold text-[#0B666D] tabular-nums">
                {progress.completedReadingIds.length} / {READING_PASSAGES.length}{' '}
                {t('irakurmen osatuta', 'lecturas completadas', 'stories completed')}
              </div>
            </div>

            <div className="relative hidden min-h-[180px] bg-[#0B3B40] md:col-span-4 md:block">
              <img
                src={EUSKARA_ASSETS.reading}
                srcSet={srcSetFor(EUSKARA_ASSETS.reading)}
                sizes="(min-width: 1024px) 33vw, 100vw"
                alt="Irakurmen-Txokoa"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          </div>
        </section>

        {/* CEFR Reading Filter */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: t(`Guztiak (${READING_PASSAGES.length})`, `Todas (${READING_PASSAGES.length})`, `All (${READING_PASSAGES.length})`) },
              { id: 'a1-a2', label: t('Egunerokoa','Vida cotidiana','Everyday life') },
              { id: 'b1', label: t('Istorioak','Historias','Stories') },
              { id: 'b2-c1', label: t('Kultura eta ideiak','Cultura e ideas','Culture and ideas') },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLevelFilter(tab.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                levelFilter === tab.id
                  ? 'bg-[#0F7E86] text-white shadow-xs'
                  : 'border border-[#CFE7E6] bg-[#FFFDF9] text-slate-700 hover:border-[#0F7E86] hover:text-[#0B666D]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {READING_PASSAGES.filter((p) => {
            if (levelFilter === 'all') return true;
            if (levelFilter === 'a1-a2') return p.level === 'hasiberriak' || p.level === 'esploratzaileak';
            if (levelFilter === 'b1') return p.level === 'bidelariak';
            return p.level === 'adituak' || p.level === 'maisuak';
          }).map((passage) => {
            const done = progress.completedReadingIds.includes(passage.id);
            const lvl = LEVEL_METADATA[passage.level];
            return (
              <button
                key={passage.id}
                type="button"
                onClick={() => openPassage(passage)}
                className="group flex flex-col justify-between rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-5 text-left shadow-2xs transition-all hover:border-[#0F7E86] hover:shadow-xs cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500">
                    <span className="font-bold text-[#0B666D]">
                      {lvl.labelEu} · {passage.location}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-[#0F7E86]">
                        <CheckCircle2 className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 font-display text-xl font-bold text-slate-900 group-hover:text-[#0B666D]">
                    {passage.titleEu}
                  </h2>
                  {lang !== 'eu' && (
                    <p className="mt-1 text-sm text-slate-600">
                      {lang === 'en' ? passage.subtitleEn : passage.subtitleEs}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#E6F1F0] pt-3 text-xs font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {passage.readingMinutes} min · {passage.questions.length}{' '}
                    {t('galdera', 'preguntas', 'questions')}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#0B666D]">
                    <BookOpen className="h-3.5 w-3.5" />
                    {t('Irakurri', 'Leer', 'Read')}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────────
  // 2. ACTIVE PASSAGE READER + COMPREHENSION QUIZ
  // ───────────────────────────────────────────────────────────────────────────
  const allAnswered = selectedPassage.questions.every(
    (q) => typeof answers[q.id] === 'number'
  );
  const readingOutcome = submittedResult
    ? submittedResult.correct === submittedResult.total
      ? 'success'
      : submittedResult.correct >= Math.ceil(submittedResult.total / 2)
        ? 'partial'
        : 'retry'
    : 'success';
  const biraReadingFeedback = submittedResult
    ? getContextualGuardianFeedback({
        guardian: 'bira',
        skill: 'reading',
        outcome: readingOutcome,
        language: lang,
      })
    : '';

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 pb-24 sm:px-6 md:pb-12">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setSelectedPassage(null)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE7E6] bg-[#FFFDF9] px-3 py-1.5 text-xs font-bold text-[#0B666D] hover:bg-[#E9F5F4] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t('Irakurmen guztiak', 'Todas las lecturas', 'All stories')}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            speakBasqueText(selectedPassage.paragraphs.join(' '), soundOn)
          }
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#CFE7E6] bg-[#E9F5F4] px-3 py-1.5 text-xs font-bold text-[#0B666D] hover:bg-[#D6EFEF] cursor-pointer"
        >
          <Volume2 className="h-3.5 w-3.5" />
          <span>{t('Entzun testua', 'Escuchar relato', 'Listen to story')}</span>
        </button>
      </div>

      {/* Story Card */}
      <article className="space-y-5 rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-6 shadow-2xs sm:p-8">
        <div className="space-y-1.5 border-b border-[#E6F1F0] pb-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#0B666D]">
            <span>{LEVEL_METADATA[selectedPassage.level].labelEu}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {selectedPassage.location}
            </span>
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {selectedPassage.titleEu}
          </h1>
          {lang !== 'eu' && (
            <p className="text-sm text-slate-500">
              {lang === 'en' ? selectedPassage.subtitleEn : selectedPassage.subtitleEs}
            </p>
          )}
          <p className="pt-1 text-xs text-slate-500">
            {t(
              'Aholkua: sakatu azpimarratutako hitzak glosarioa ikusteko.',
              'Consejo: pulsa cualquier palabra subrayada en turquesa para abrir su significado.',
              'Tip: tap any turquoise underlined word to inspect its glossary entry.'
            )}
          </p>
        </div>

        {/* Inline Glossary Popover Card */}
        {activeTerm && (
          <div className="flex items-start justify-between gap-3 rounded-xl border border-[#7CCFD1] bg-[#E9F5F4] p-3.5 text-sm">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-[#0A4F54]">
                  {activeTerm.word}
                </span>
                <span className="font-mono text-xs text-[#0B666D]">
                  ({activeTerm.base})
                </span>
              </div>
              <p className="text-xs font-medium text-slate-700">
                ES: {activeTerm.es} · EN: {activeTerm.en}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => speakBasqueText(activeTerm.base, soundOn)}
                className="rounded-lg bg-[#FFFDF9] p-1.5 text-[#0B666D] hover:bg-[#0F7E86] hover:text-white cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveTerm(null)}
                aria-label="Itxi glosarioa"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-[#FFFDF9] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Story Paragraphs */}
        <div className="space-y-4 text-base leading-relaxed text-slate-800 sm:text-lg sm:leading-8">
          {selectedPassage.paragraphs.map((p, idx) => (
            <p key={idx}>{renderInteractiveParagraph(p)}</p>
          ))}
        </div>
      </article>

      {/* Comprehension Questions */}
      <section className="space-y-4 rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-6 shadow-2xs">
        <div className="space-y-0.5">
          <p className="text-xs font-bold tracking-wider text-[#0B666D] uppercase">
            {t('Ulermen-galderak', 'Comprueba tu comprensión', 'Check your understanding')}
          </p>
          <h2 className="font-display text-lg font-bold text-slate-900">
            {t('Erantzun 3 galderei', 'Responde a las 3 preguntas', 'Answer the 3 questions')}
          </h2>
        </div>

        <div className="space-y-5">
          {selectedPassage.questions.map((q, qIdx) => {
            const chosen = answers[q.id];
            return (
              <div
                key={q.id}
                className="space-y-2.5 border-b border-[#E6F1F0] pb-5 last:border-b-0 last:pb-0"
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {qIdx + 1}. {q.questionEu}
                  </h3>
                  {lang !== 'eu' && (
                    <p className="text-xs text-slate-500">
                      {lang === 'en' ? q.questionEn : q.questionEs}
                    </p>
                  )}
                </div>

                <div className="grid gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const isCorrect = optIdx === q.correctIndex;

                    let style =
                      'border-[#DCEAE9] bg-[#FFFDF9] text-slate-800 hover:border-[#0F7E86]';
                    if (submittedResult) {
                      if (isCorrect) {
                        style = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold';
                      } else if (isSelected) {
                        style = 'border-red-400 bg-red-50 text-red-900';
                      } else {
                        style = 'border-stone-200 bg-stone-50 text-slate-400';
                      }
                    } else if (isSelected) {
                      style = 'border-[#0F7E86] bg-[#E9F5F4] text-[#0A4F54] font-semibold';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={Boolean(submittedResult)}
                        onClick={() => {
                          euskaraSfx.tap(soundOn);
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                        }}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer disabled:cursor-default ${style}`}
                      >
                        <span>{opt}</span>
                        {submittedResult && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        )}
                        {submittedResult && isSelected && !isCorrect && (
                          <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submittedResult && (
                  <p className="text-xs text-slate-600">
                    {t(q.explanationEu, q.explanationEs, q.explanationEn)}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {!submittedResult ? (
          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleSubmitComprehension}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F7E86] px-5 py-2.5 text-sm font-bold text-white shadow-[0_2px_0_#084D52] transition-colors hover:bg-[#0B666D] disabled:bg-stone-300 disabled:shadow-none cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>{t('Zuzendu galderak', 'Comprobar respuestas', 'Check answers')}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3 rounded-2xl border border-[#7CCFD1] bg-[#E9F5F4] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-bold text-[#0A4F54] tabular-nums">
                {t('Emaitza:', 'Resultado:', 'Result:')} {submittedResult.correct}/
                {submittedResult.total} ·{' '}
                <span className="text-[#0B666D]">+{submittedResult.xpEarned} XP</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPassage(null)}
                className="rounded-xl bg-[#0F7E86] px-4 py-2 text-xs font-bold text-white shadow-[0_2px_0_#084D52] hover:bg-[#0B666D] cursor-pointer"
              >
                {t('Beste ipuin bat irakurri', 'Leer otra historia', 'Read another story')}
              </button>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-[#CFE7E6] bg-[#FFFDF9]/90 p-3">
              <GuardianAvatar
                guardian="bira"
                mood={readingOutcome === 'success' ? 'celebrate' : 'encourage'}
                size={42}
                className="shrink-0"
              />
              <p className="text-xs font-medium leading-relaxed text-[#0A4F54]">
                {biraReadingFeedback}
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
