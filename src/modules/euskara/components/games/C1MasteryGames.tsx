import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Feather,
  GitBranch,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  buildBerridazketaRounds,
  buildBertsoRounds,
  buildC1VerbRounds,
  buildConnectorRounds,
  buildIdiomTowerRounds,
} from '../../logic/memoryAndArcadeEngine';
import { euskaraSfx, speakBasqueText } from '../../logic/soundFx';
import type {
  BerridazketaItem,
  BertsoChallenge,
  C1IdiomItem,
  ConnectorChallenge,
  EuskaraProgress,
  VerbDrill,
} from '../../types';
import { EuskaraCompanionAvatar } from '../EuskaraCompanionAvatar';
import type { EuskaraSessionResultPayload } from '../EuskaraGamesHub';

export type C1GameVariant =
  | 'bertso-errima'
  | 'plaza-konektoreak'
  | 'ega-berridazketa'
  | 'esapide-dorrea'
  | 'aditz-gailurra';

interface C1MasteryGamesProps {
  variant: C1GameVariant;
  progress: EuskaraProgress;
  onExit: () => void;
  onCompleteSession: (
    payload: EuskaraSessionResultPayload
  ) => { xpEarned: number; stars: 0 | 1 | 2 | 3; alreadyCompletedDaily: boolean };
}

export const C1MasteryGames: React.FC<C1MasteryGamesProps> = ({
  variant,
  progress,
  onExit,
  onCompleteSession,
}) => {
  const lang = progress.supportLanguage;
  const soundOn = progress.soundEnabled;
  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const [bertsos, setBertsos] = useState<BertsoChallenge[]>(() =>
    variant === 'bertso-errima' ? buildBertsoRounds(5) : []
  );
  const [connectors, setConnectors] = useState<ConnectorChallenge[]>(() =>
    variant === 'plaza-konektoreak' ? buildConnectorRounds(6) : []
  );
  const [rewrites, setRewrites] = useState<BerridazketaItem[]>(() =>
    variant === 'ega-berridazketa' ? buildBerridazketaRounds(6) : []
  );
  const [idioms, setIdioms] = useState<C1IdiomItem[]>(() =>
    variant === 'esapide-dorrea' ? buildIdiomTowerRounds(8) : []
  );
  const [c1Verbs, setC1Verbs] = useState<VerbDrill[]>(() =>
    variant === 'aditz-gailurra' ? buildC1VerbRounds(6) : []
  );

  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [towerFloor, setTowerFloor] = useState(0);
  const [summary, setSummary] = useState<{
    xpEarned: number;
    stars: 0 | 1 | 2 | 3;
    correct: number;
    total: number;
  } | null>(null);

  const total =
    variant === 'bertso-errima'
      ? bertsos.length
      : variant === 'plaza-konektoreak'
        ? connectors.length
        : variant === 'ega-berridazketa'
          ? rewrites.length
          : variant === 'esapide-dorrea'
            ? idioms.length
            : c1Verbs.length;

  const restart = () => {
    euskaraSfx.tap(soundOn);
    if (variant === 'bertso-errima') setBertsos(buildBertsoRounds(5));
    if (variant === 'plaza-konektoreak') setConnectors(buildConnectorRounds(6));
    if (variant === 'ega-berridazketa') setRewrites(buildBerridazketaRounds(6));
    if (variant === 'esapide-dorrea') setIdioms(buildIdiomTowerRounds(8));
    if (variant === 'aditz-gailurra') setC1Verbs(buildC1VerbRounds(6));
    setIdx(0);
    setSelected(null);
    setCorrectCount(0);
    setTowerFloor(0);
    setSummary(null);
  };

  const titles: Record<C1GameVariant, { eu: string; es: string; en: string; badge: string }> = {
    'bertso-errima': {
      eu: 'Bertso-Errima Tailerra',
      es: 'Taller de Bertsolaritza (Oinak)',
      en: 'Bertsolaritza Rhyme Stage',
      badge: 'B1 – B2 · Oholtza',
    },
    'plaza-konektoreak': {
      eu: 'Konektoreen Labirintoa',
      es: 'Laberinto de Conectores (B2–C1)',
      en: 'Connectors Labyrinth (B2–C1)',
      badge: 'B2 – C1 · Lokailuak',
    },
    'ega-berridazketa': {
      eu: 'EGA Berridazketa Forja',
      es: 'Forja de Berridazketak (C1 · EGA)',
      en: 'EGA Sentence Rewrite Forge (C1)',
      badge: 'C1 · EGA Ofiziala',
    },
    'esapide-dorrea': {
      eu: 'Esapideen eta Sinonimoen Dorrea',
      es: 'Torre de Modismos y Sinónimos (C1)',
      en: 'C1 Idioms & Synonyms Tower',
      badge: 'C1 · 8 Solairu',
    },
    'aditz-gailurra': {
      eu: 'Aditz-Gailurra (Baldintza · Ahalera · Subjuntiboa)',
      es: 'Cumbre Verbal C1 (Hipotético · Potencial · Subjuntivo)',
      en: 'C1 Verb Summit (Conditional · Potential · Subjunctive)',
      badge: 'C1 · Aditz Sistemak',
    },
  };

  const activeMeta = titles[variant];

  const handleChoose = (choice: string, expected: string, speakText?: string) => {
    if (selected !== null) return;
    setSelected(choice);
    if (choice === expected) {
      euskaraSfx.correct(soundOn);
      if (speakText) speakBasqueText(speakText, soundOn);
      setCorrectCount((c) => c + 1);
      if (variant === 'esapide-dorrea') setTowerFloor((f) => f + 1);
    } else {
      euskaraSfx.retry(soundOn);
    }
  };

  const handleNext = () => {
    euskaraSfx.tap(soundOn);
    if (idx + 1 >= total) {
      const isC1Mode =
        variant === 'ega-berridazketa' ||
        variant === 'esapide-dorrea' ||
        variant === 'aditz-gailurra';
      const res = onCompleteSession({
        mode: variant,
        chapterId: variant,
        title: activeMeta.eu,
        correct: correctCount,
        total,
        grammarAdded: correctCount,
        c1SolvedAdded: isC1Mode ? correctCount : Math.floor(correctCount / 2),
        bertsosAdded: variant === 'bertso-errima' ? 1 : 0,
      });
      euskaraSfx.victory(soundOn);
      setSummary({
        xpEarned: res.xpEarned,
        stars: res.stars,
        correct: correctCount,
        total,
      });
      return;
    }
    setIdx((i) => i + 1);
    setSelected(null);
  };

  const renderOptions = (
    options: readonly string[],
    expected: string,
    speakFactory?: (opt: string) => string
  ) => {
    const answered = selected !== null;
    return (
      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {options.map((opt) => {
          const isChosen = selected === opt;
          const isRight = opt === expected;
          let cls =
            'border-slate-200 bg-slate-50/75 text-slate-900 hover:border-emerald-500 hover:bg-emerald-50/60';
          if (answered) {
            if (isRight) {
              cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/20';
            } else if (isChosen) {
              cls = 'border-rose-400 bg-rose-50 text-rose-900';
            } else {
              cls = 'border-slate-100 bg-slate-50 text-slate-400';
            }
          }
          return (
            <button
              key={opt}
              type="button"
              disabled={answered}
              onClick={() => handleChoose(opt, expected, speakFactory ? speakFactory(opt) : undefined)}
              className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3.5 text-left text-sm sm:text-base font-bold transition ${cls}`}
            >
              <span className="leading-snug">{opt}</span>
              {answered && isRight && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />}
              {answered && isChosen && !isRight && <XCircle className="h-5 w-5 shrink-0 text-rose-500" />}
            </button>
          );
        })}
      </div>
    );
  };

  const renderFeedbackBar = (isHit: boolean, explanation: string, extraSub?: string) => (
    <div
      className={`mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-4 ${
        isHit
          ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
          : 'border-amber-200 bg-amber-50/80 text-amber-950'
      }`}
    >
      <div className="flex items-start gap-3 text-sm leading-relaxed">
        <EuskaraCompanionAvatar
          companionId={progress.selectedCompanion}
          mood={isHit ? 'celebrate' : 'happy'}
          accessory={progress.equippedAccessory}
          size="xs"
        />
        <div>
          <strong className="block font-extrabold">
            {isHit
              ? t('Zuzen! Maila bikaina!', '¡Exacto! ¡Dominio impecable!', 'Spot on! Brilliant mastery!')
              : t('Azalpena:', 'Explicación clave:', 'Key explanation:')}
          </strong>
          <p className="text-slate-700">{explanation}</p>
          {extraSub && <p className="mt-1 text-xs font-semibold text-slate-500">{extraSub}</p>}
        </div>
      </div>
      <button
        type="button"
        onClick={handleNext}
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-800"
      >
        {idx + 1 >= total
          ? t('Emaitza ikusi', 'Ver resultado', 'View results')
          : t('Hurrengoa', 'Siguiente', 'Next')}
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Header HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            {t('Mapara', 'Al mapa', 'To map')}
          </button>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              {t(activeMeta.eu, activeMeta.es, activeMeta.en)}
            </h2>
            <p className="text-xs text-slate-500">
              {activeMeta.badge} ·{' '}
              <strong className="tabular-nums text-emerald-700">
                {Math.min(idx + 1, total)}/{total}
              </strong>
            </p>
          </div>
        </div>
        <span className="text-xs font-extrabold text-emerald-700 tabular-nums">
          {t('Asmatuak', 'Aciertos', 'Correct')}: {correctCount}/{total}
        </span>
      </div>

      {/* Summary Card */}
      {summary ? (
        <div className="rounded-3xl border border-emerald-200 bg-white p-7 sm:p-9 text-center shadow-sm">
          <div className="mx-auto mb-4 flex justify-center">
            <EuskaraCompanionAvatar
              companionId={progress.selectedCompanion}
              mood={summary.stars >= 2 ? 'celebrate' : 'happy'}
              accessory={progress.equippedAccessory}
              size="lg"
              animated={summary.stars >= 2}
            />
          </div>
          <div className="mx-auto mb-3 flex items-center justify-center gap-1.5">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`h-9 w-9 ${
                  n <= summary.stars ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                }`}
              />
            ))}
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900">
            {summary.stars >= 2
              ? t('Gailurrera heldu zara!', '¡Reto superado con nota!', 'Challenge mastered!')
              : t('Entrenamendu bikaina!', '¡Buen entrenamiento!', 'Great practice run!')}
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            <strong className="tabular-nums text-slate-900">
              {summary.correct}/{summary.total}
            </strong>{' '}
            · <strong className="tabular-nums text-emerald-700">+{summary.xpEarned} XP</strong>
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={restart}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              <RotateCcw className="h-4 w-4" />
              {t('Berriro jokatu', 'Repetir reto', 'Play again')}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              {t('Munduetara itzuli', 'Volver a los mundos', 'Back to worlds')}
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* 1. BERTSO-ERRIMA STAGE */}
          {variant === 'bertso-errima' && bertsos[idx] && (() => {
            const b = bertsos[idx];
            const fullVerse = [...b.linesBefore, `${b.blankLinePrefix} ${b.correctWord}`].join('. ');
            const isHit = selected === b.correctWord;
            return (
              <div className="rounded-3xl border border-amber-200 bg-gradient-to-b from-amber-50/60 to-white p-5 sm:p-7 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
                    <Feather className="h-4 w-4 text-amber-700" />
                    <span>{b.titleEu}</span>
                    <span className="text-slate-500 dark:text-slate-400">·</span>
                    <span>{b.meterLabel}</span>
                    <span className="text-slate-500 dark:text-slate-400">·</span>
                    <span className="text-emerald-700">Errima: {b.rhymeFamily}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakBasqueText(fullVerse, soundOn)}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-xs font-bold text-amber-900 hover:bg-amber-50"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    {t('Entzun bertsoa', 'Escuchar', 'Listen')}
                  </button>
                </div>

                {/* Illuminated Stage Card */}
                <div className="mt-4 rounded-2xl border border-amber-200/80 bg-slate-900 px-5 py-5 text-amber-50 shadow-inner">
                  <div className="space-y-2 font-serif text-lg sm:text-xl leading-relaxed">
                    {b.linesBefore.map((line, lIdx) => (
                      <p key={lIdx} className="text-amber-100/95">
                        {line}
                      </p>
                    ))}
                    <p className="text-white font-bold">
                      {b.blankLinePrefix}{' '}
                      <span
                        className={`inline-block rounded-lg border-b-2 px-2.5 py-0.5 ${
                          selected
                            ? isHit
                              ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                              : 'border-rose-400 bg-rose-500/20 text-rose-200'
                            : 'border-amber-400 bg-amber-400/15 text-amber-300'
                        }`}
                      >
                        {selected ? b.correctWord : '________'}
                      </span>
                    </p>
                  </div>
                  <p className="mt-3 text-xs text-amber-200/75">
                    {lang === 'en' ? b.meaningEn : b.meaningEs}
                  </p>
                </div>

                {renderOptions(b.options, b.correctWord, () => fullVerse)}
                {selected &&
                  renderFeedbackBar(
                    isHit,
                    lang === 'eu' ? b.noteEu : lang === 'en' ? b.noteEn : b.noteEs
                  )}
              </div>
            );
          })()}

          {/* 2. PLAZA KONEKTOREAK (B2-C1) */}
          {variant === 'plaza-konektoreak' && connectors[idx] && (() => {
            const c = connectors[idx];
            const fullSentence = `${c.sentenceBefore}${c.correctConnector}${c.sentenceAfter}`;
            const isHit = selected === c.correctConnector;
            return (
              <div className="rounded-3xl border border-teal-200 bg-white p-5 sm:p-7 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-700">
                    <GitBranch className="h-4 w-4" />
                    {lang === 'eu' ? c.relationEu : lang === 'en' ? c.relationEn : c.relationEs}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakBasqueText(fullSentence, soundOn)}
                    className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    EU
                  </button>
                </div>

                <p className="mt-4 text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                  {c.sentenceBefore}
                  <span className="mx-1.5 inline-block rounded-lg border-b-2 border-teal-600 bg-teal-50 px-2.5 py-0.5 text-teal-800">
                    {selected ? c.correctConnector : '________'}
                  </span>
                  {c.sentenceAfter}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  {lang === 'en' ? c.translationEn : c.translationEs}
                </p>

                {renderOptions(c.options, c.correctConnector, () => fullSentence)}
                {selected &&
                  renderFeedbackBar(
                    isHit,
                    lang === 'eu' ? c.explanationEu : lang === 'en' ? c.explanationEn : c.explanationEs
                  )}
              </div>
            );
          })()}

          {/* 3. EGA BERRIDAZKETA FORJA (C1) */}
          {variant === 'ega-berridazketa' && rewrites[idx] && (() => {
            const rw = rewrites[idx];
            const isHit = selected === rw.correctRewrite;
            return (
              <div className="rounded-3xl border border-emerald-200 bg-white p-5 sm:p-7 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                    <Sparkles className="h-4 w-4 text-emerald-600" />
                    {rw.structureLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakBasqueText(rw.originalEu, soundOn)}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    {t('Entzun', 'Escuchar', 'Listen')}
                  </button>
                </div>

                <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t('Jatorrizko esaldia', 'Frase original', 'Original sentence')}
                  </p>
                  <p className="mt-1 text-lg sm:text-xl font-extrabold text-slate-900">
                    «{rw.originalEu}»
                  </p>
                  <p className="mt-2 text-sm font-semibold text-emerald-800">
                    {lang === 'eu' ? rw.promptEu : lang === 'en' ? rw.promptEn : rw.promptEs}
                  </p>
                </div>

                <div className="mt-5 space-y-2.5">
                  {rw.options.map((opt) => {
                    const answered = selected !== null;
                    const isChosen = selected === opt;
                    const isRight = opt === rw.correctRewrite;
                    let cls =
                      'border-slate-200 bg-white text-slate-900 hover:border-emerald-500 hover:bg-emerald-50/60';
                    if (answered) {
                      if (isRight) {
                        cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-500/20';
                      } else if (isChosen) {
                        cls = 'border-rose-400 bg-rose-50 text-rose-900';
                      } else {
                        cls = 'border-slate-100 bg-slate-50 text-slate-400';
                      }
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={answered}
                        onClick={() => handleChoose(opt, rw.correctRewrite, rw.correctRewrite)}
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-sm sm:text-base font-bold transition ${cls}`}
                      >
                        <span>{opt}</span>
                        {answered && isRight && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />}
                        {answered && isChosen && !isRight && <XCircle className="h-5 w-5 shrink-0 text-rose-500" />}
                      </button>
                    );
                  })}
                </div>

                {selected &&
                  renderFeedbackBar(
                    isHit,
                    lang === 'eu' ? rw.explanationEu : lang === 'en' ? rw.explanationEn : rw.explanationEs
                  )}
              </div>
            );
          })()}

          {/* 4. ESAPIDEEN ETA SINONIMOEN DORREA (C1 8-FLOOR TOWER) */}
          {variant === 'esapide-dorrea' && idioms[idx] && (() => {
            const item = idioms[idx];
            const isHit = selected === item.correctMeaningEu;
            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Tower Ladder Visualization */}
                <div className="lg:col-span-4 rounded-3xl border border-emerald-200 bg-gradient-to-b from-emerald-900 to-slate-900 p-5 text-white shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                      {t('C1 Dorrea', 'Torre C1', 'C1 Tower')}
                    </span>
                    <span className="text-xs font-bold tabular-nums text-amber-300">
                      {towerFloor}/{idioms.length} ★
                    </span>
                  </div>
                  <div className="mt-4 flex flex-col-reverse gap-1.5">
                    {idioms.map((_, floorIdx) => {
                      const lit = floorIdx < towerFloor;
                      const currentFloor = floorIdx === idx;
                      return (
                        <div
                          key={floorIdx}
                          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold transition ${
                            lit
                              ? 'border-emerald-400 bg-emerald-500/30 text-emerald-100'
                              : currentFloor
                                ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                                : 'border-white/10 bg-white/5 text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          <span>
                            {t(`${floorIdx + 1}. solairua`, `Planta ${floorIdx + 1}`, `Floor ${floorIdx + 1}`)}
                          </span>
                          <span>{lit ? '★' : currentFloor ? '▲' : '·'}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Idiom Question Card */}
                <div className="lg:col-span-8 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                      <Award className="h-4 w-4" />
                      {item.kind === 'esapidea'
                        ? t('Esapidea · C1', 'Modismo vasco · C1', 'Basque idiom · C1')
                        : t('Sinonimo jasoa · C1', 'Sinónimo culto · C1', 'Formal synonym · C1')}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakBasqueText(item.contextEu, soundOn)}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      EU
                    </button>
                  </div>

                  <h3 className="mt-3 text-2xl sm:text-3xl font-black text-slate-900">
                    «{item.expressionEu}»
                  </h3>
                  <p className="mt-2 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm italic text-slate-700">
                    {item.contextEu}
                  </p>
                  <p className="mt-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t('Aukeratu esanahi zehatzena:', 'Elige el significado exacto en euskera:', 'Choose the exact meaning in Basque:')}
                  </p>

                  {renderOptions(item.optionsEu, item.correctMeaningEu, () => item.contextEu)}
                  {selected &&
                    renderFeedbackBar(
                      isHit,
                      lang === 'eu' ? item.noteEu : lang === 'en' ? item.noteEn : item.noteEs,
                      lang === 'en'
                        ? `Equivalent: ${item.equivalentEn}`
                        : `Equivalencia: ${item.equivalentEs}`
                    )}
                </div>
              </div>
            );
          })()}

          {/* 5. ADITZ-GAILURRA (C1 BALDINTZA / AHALERA / SUBJUNTIBOA) */}
          {variant === 'aditz-gailurra' && c1Verbs[idx] && (() => {
            const v = c1Verbs[idx];
            const fullSentence = `${v.sentenceBefore}${v.correctForm}${v.sentenceAfter}`;
            const isHit = selected === v.correctForm;
            return (
              <div className="rounded-3xl border border-emerald-200 bg-white p-5 sm:p-7 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                    {v.verbGroup} · {v.subjectPronoun}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakBasqueText(fullSentence, soundOn)}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    EU
                  </button>
                </div>

                <p className="mt-4 text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                  {v.sentenceBefore}
                  <span className="mx-1.5 inline-block rounded-lg border-b-2 border-emerald-600 bg-emerald-50 px-2.5 py-0.5 text-emerald-800">
                    {selected ? v.correctForm : '________'}
                  </span>
                  {v.sentenceAfter}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  {lang === 'en' ? v.translationEn : v.translationEs}
                </p>

                {renderOptions(v.options, v.correctForm, () => fullSentence)}
                {selected &&
                  renderFeedbackBar(
                    isHit,
                    lang === 'eu' ? v.tipEu : lang === 'en' ? v.tipEn : v.tipEs
                  )}
              </div>
            );
          })()}
        </>
      )}
    </div>
  );
};
