import { useBiraArena,biraRng } from '../../logic/biraSocial';
import React, { useRef,useState } from 'react';
import {
  ArrowRight,
  Award,
  Feather,
  GitBranch,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  AnswerOption,
  GameFeedback,
  GameHUD,
  GameProgress,
  GameResults,
  GameShell,
  WorldTransition,
} from '../../../../guardians/game-ui/IkasiGameKit';
import {
  getContextualGuardianFeedback,
  type EuskaraFeedbackSkill,
} from '../../../../guardians/guardianFeedback';
import { UNIFIED_WORLD_SCENES } from '../../../../guardians/game-ui/gameThemeRegistry';
import {
  buildBerridazketaRounds,
  buildBertsoRounds,
  buildC1VerbRounds,
  buildConnectorRounds,
  buildIdiomTowerRounds,
} from '../../logic/memoryAndArcadeEngine';
import { euskaraSfx, speakBasqueText } from '../../logic/soundFx';
import { buildCatalogSummitRounds, catalogPresentation, type PilotVerbDrill } from '../../logic/catalogGameAdapter';
import { checkCatalogAnswer } from '../../logic/hitzbiraCatalog';
import { recordReviewAttempt } from '../../logic/biraReviewStore';
import type {
  BerridazketaItem,
  BertsoChallenge,
  C1IdiomItem,
  ConnectorChallenge,
  EuskaraProgress,
  VerbDrill,
} from '../../types';
import type { EuskaraSessionResultPayload } from '../EuskaraGamesHub';

export type C1GameVariant =
  | 'bertso-errima'
  | 'plaza-konektoreak'
  | 'ega-berridazketa'
  | 'esapide-dorrea'
  | 'aditz-gailurra';

interface C1MasteryGamesProps {
  variant: C1GameVariant;
  catalogPilot?: boolean;
  progress: EuskaraProgress;
  onExit: () => void;
  onCompleteSession: (
    payload: EuskaraSessionResultPayload
  ) => { xpEarned: number; stars: 0 | 1 | 2 | 3; alreadyCompletedDaily: boolean };
}

export const C1MasteryGames: React.FC<C1MasteryGamesProps> = ({
  variant,
  catalogPilot = false,
  progress,
  onExit,
  onCompleteSession,
}) => {
  const arena=useBiraArena();
  const lang = progress.supportLanguage;
  const soundOn = progress.soundEnabled;
  const t = (eu: string, es: string, en: string) =>
    lang === 'eu' ? eu : lang === 'en' ? en : es;

  const [bertsos, setBertsos] = useState<BertsoChallenge[]>(() =>
    variant === 'bertso-errima' ? buildBertsoRounds(5,arena?biraRng(arena.seed,'rhyme'):Math.random,arena?progress.selectedLevel:undefined) : []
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
  const buildSummit = (): (VerbDrill | PilotVerbDrill)[] => {
    if (catalogPilot) {
      const rounds = buildCatalogSummitRounds(6,{allowPilot:true,contextual:true});
      if (rounds.length === 6) return rounds;
    }
    return buildC1VerbRounds(6);
  };
  const [c1Verbs, setC1Verbs] = useState<(VerbDrill | PilotVerbDrill)[]>(() =>
    variant === 'aditz-gailurra' ? buildSummit() : []
  );

  const answeredRef=useRef(false),advancedRef=useRef(-1);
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
    if(arena)return;
    answeredRef.current=false;advancedRef.current=-1;
    euskaraSfx.tap(soundOn);
    if (variant === 'bertso-errima') setBertsos(buildBertsoRounds(5));
    if (variant === 'plaza-konektoreak') setConnectors(buildConnectorRounds(6));
    if (variant === 'ega-berridazketa') setRewrites(buildBerridazketaRounds(6));
    if (variant === 'esapide-dorrea') setIdioms(buildIdiomTowerRounds(8));
    if (variant === 'aditz-gailurra') setC1Verbs(buildSummit());
    setIdx(0);
    setSelected(null);
    setCorrectCount(0);
    setTowerFloor(0);
    setSummary(null);
  };

  const titles: Record<
    C1GameVariant,
    { eu: string; es: string; en: string; badge: string; region: string; sceneSrc: string }
  > = {
    'bertso-errima': {
      eu: 'Bertso-Errima Tailerra',
      es: 'Taller de Bertsolaritza (Oinak)',
      en: 'Bertsolaritza Rhyme Stage',
      badge: 'B1 – B2 · Oholtza',
      region: 'Hiriko Plaza eta Kultura · Oholtza',
      sceneSrc: UNIFIED_WORLD_SCENES.biraPlazaMap,
    },
    'plaza-konektoreak': {
      eu: 'Konektoreen Labirintoa',
      es: 'Laberinto de Conectores (B2–C1)',
      en: 'Connectors Labyrinth (B2–C1)',
      badge: 'B2 – C1 · Lokailuak',
      region: 'Hiriko Plaza eta Kultura · Plaza',
      sceneSrc: UNIFIED_WORLD_SCENES.biraPlazaMap,
    },
    'ega-berridazketa': {
      eu: 'EGA Berridazketa Forja',
      es: 'Forja de Berridazketak (C1 · EGA)',
      en: 'EGA Sentence Rewrite Forge (C1)',
      badge: 'C1 · EGA Ofiziala',
      region: 'Gailur Akademikoa · EGA Forja',
      sceneSrc: UNIFIED_WORLD_SCENES.biraSummitMap,
    },
    'esapide-dorrea': {
      eu: 'Esapideen eta Sinonimoen Dorrea',
      es: 'Torre de Modismos y Sinónimos (C1)',
      en: 'C1 Idioms & Synonyms Tower',
      badge: 'C1 · 8 Solairu',
      region: 'Gailur Akademikoa · Dorrea',
      sceneSrc: UNIFIED_WORLD_SCENES.biraSummitMap,
    },
    'aditz-gailurra': {
      eu: 'Aditz-Gailurra (Baldintza · Ahalera · Subjuntiboa)',
      es: 'Cumbre Verbal C1 (Hipotético · Potencial · Subjuntivo)',
      en: 'C1 Verb Summit (Conditional · Potential · Subjunctive)',
      badge: 'C1 · Aditz Sistemak',
      region: 'Gailur Akademikoa · Aditzak',
      sceneSrc: UNIFIED_WORLD_SCENES.biraSummitMap,
    },
  };

  const activeMeta = titles[variant];

  const handleChoose = (choice: string, expected: string, speakText?: string) => {
    if (selected !== null || answeredRef.current) return;
    answeredRef.current=true;setSelected(choice);
    const verb=variant==='aditz-gailurra'?c1Verbs[idx]:undefined;
    const item=verb&&'catalogItem' in verb?(verb as PilotVerbDrill).catalogItem:undefined;
    const hit=item?checkCatalogAnswer(item,choice):choice===expected;
    if(!arena&&item)recordReviewAttempt(item,hit,'gailurra');
    if (hit) {
      euskaraSfx.correct(soundOn);
      if (speakText) speakBasqueText(speakText, soundOn);
      setCorrectCount((c) => c + 1);
      if (variant === 'esapide-dorrea') setTowerFloor((f) => f + 1);
    } else {
      euskaraSfx.retry(soundOn);
    }
  };

  const handleNext = () => {
    if(selected===null||summary||advancedRef.current===idx)return;
    advancedRef.current=idx;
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
    answeredRef.current=false;
    setIdx((i) => i + 1);
    setSelected(null);
  };

  const renderOptions = (
    options: readonly string[],
    expected: string,
    speakFactory?: (opt: string) => string,
    stacked = false
  ) => {
    const answered = selected !== null;
    return (
      <div className={`mt-5 grid grid-cols-1 gap-2.5 ${stacked ? '' : 'sm:grid-cols-2'}`}>
        {options.map((opt, optIdx) => {
          const isChosen = selected === opt;
          const isRight = opt === expected;
          const optState = !answered
            ? 'idle'
            : isRight
              ? 'correct'
              : isChosen
                ? 'incorrect'
                : 'idle';

          return (
            <AnswerOption
              key={opt}
              guardian="bira"
              indexLabel={String(optIdx + 1)}
              label={opt}
              state={optState}
              disabled={answered}
              onClick={() =>
                handleChoose(opt, expected, speakFactory ? speakFactory(opt) : undefined)
              }
            />
          );
        })}
      </div>
    );
  };

  const renderFeedbackBar = (isHit: boolean, explanation: string, extraSub?: string) => (
    <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex-1">
        <GameFeedback
          guardian="bira"
          kind={isHit ? 'success' : 'retry'}
          title={
            isHit
              ? t('Zuzen! Maila bikaina!', '¡Exacto! ¡Dominio impecable!', 'Spot on! Brilliant mastery!')
              : t('Azalpena:', 'Explicación clave:', 'Key explanation:')
          }
          text={extraSub ? `${explanation} · ${extraSub}` : explanation}
        />
      </div>
      <button
        type="button"
        onClick={handleNext}
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0F7E86] hover:bg-[#0B666D] px-5 py-3 text-sm font-bold text-white shadow-xs transition cursor-pointer"
      >
        {idx + 1 >= total
          ? t('Emaitza ikusi', 'Ver resultado', 'View results')
          : t('Hurrengoa', 'Siguiente', 'Next')}
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );

  const title = t(activeMeta.eu, activeMeta.es, activeMeta.en);

  return (
    <GameShell guardian="bira">
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <WorldTransition
            guardian="bira"
            regionName={activeMeta.region}
            activityTitle={title}
            sceneSrc={activeMeta.sceneSrc}
          />

          <GameHUD
            guardian="bira"
            backLabel={t('Mapara', 'Al mapa', 'To map')}
            eyebrow={catalogPilot ? activeMeta.region + ' · HitzBira / ' + t('Proba','Piloto','Pilot') : `${activeMeta.region} · ${activeMeta.badge}`}
            title={title}
            onBack={onExit}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <span className="text-slate-700">
                {t('Asmatuak', 'Aciertos', 'Correct')}:{' '}
                <strong className="text-[#0B666D]">
                  {correctCount}/{total}
                </strong>
              </span>
            }
          />

          <GameProgress
            guardian="bira"
            current={summary ? total : idx}
            total={total}
            label={t('Erronkaren aurrerapena', 'Progreso del reto', 'Challenge progress')}
          />

          {!summary && (
            <>
              {/* 1. BERTSO-ERRIMA STAGE (Warm Sculpted Limestone & Oak Plinth) */}
              {variant === 'bertso-errima' && bertsos[idx] && (() => {
                const b = bertsos[idx];
                const fullVerse = [...b.linesBefore, `${b.blankLinePrefix} ${b.correctWord}`].join('. ');
                const isHit = selected === b.correctWord;
                return (
                  <div className="rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-5 sm:p-7 shadow-2xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#9A5B25]">
                        <Feather className="h-4 w-4 text-[#B4691E]" />
                        <span>{b.titleEu}</span>
                        <span className="text-stone-300">·</span>
                        <span>{b.meterLabel}</span>
                        <span className="text-stone-300">·</span>
                        <span className="text-[#0B666D]">Errima: {b.rhymeFamily}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakBasqueText(fullVerse, soundOn)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#CFE7E6] bg-[#E9F5F4] px-3 py-1.5 text-xs font-bold text-[#0B666D] hover:bg-[#D8EEEC] cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        {t('Entzun bertsoa', 'Escuchar', 'Listen')}
                      </button>
                    </div>

                    {/* Warm Ceramic & Basque Oak Bertso Stage Card */}
                    <div className="mt-4 rounded-2xl border border-[#DFD2BE] bg-gradient-to-b from-[#FAF4E8] to-[#F3E9D6] px-5 py-5 text-slate-900">
                      <div className="space-y-2 font-serif text-lg sm:text-xl leading-relaxed">
                        {b.linesBefore.map((line, lIdx) => (
                          <p key={lIdx} className="text-slate-800">
                            {line}
                          </p>
                        ))}
                        <p className="text-slate-950 font-bold">
                          {b.blankLinePrefix}{' '}
                          <span
                            className={`inline-block rounded-lg border-b-2 px-2.5 py-0.5 ${
                              selected
                                ? isHit
                                  ? 'border-emerald-600 bg-emerald-100/80 text-emerald-900'
                                  : 'border-rose-500 bg-rose-100/80 text-rose-900'
                                : 'border-[#0F7E86] bg-[#E9F5F4] text-[#0B666D]'
                            }`}
                          >
                            {selected ? b.correctWord : '________'}
                          </span>
                        </p>
                      </div>
                      <p className="mt-3 text-xs font-medium text-[#7B6244]">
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
                  <div className="rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-5 sm:p-7 shadow-2xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B666D]">
                        <GitBranch className="h-4 w-4" />
                        {lang === 'eu' ? c.relationEu : lang === 'en' ? c.relationEn : c.relationEs}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakBasqueText(fullSentence, soundOn)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#CFE7E6] bg-[#E9F5F4] px-3 py-1.5 text-xs font-bold text-[#0B666D] cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        EU
                      </button>
                    </div>

                    <p className="mt-4 text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                      {c.sentenceBefore}
                      <span className="mx-1.5 inline-block rounded-lg border-b-2 border-[#0F7E86] bg-[#E9F5F4] px-2.5 py-0.5 text-[#0B666D]">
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
                  <div className="rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-5 sm:p-7 shadow-2xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B666D]">
                        <Sparkles className="h-4 w-4 text-[#0F7E86]" />
                        {rw.structureLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakBasqueText(rw.originalEu, soundOn)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#CFE7E6] bg-[#E9F5F4] px-3 py-1.5 text-xs font-bold text-[#0B666D] cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        {t('Entzun', 'Escuchar', 'Listen')}
                      </button>
                    </div>

                    <div className="mt-3 rounded-2xl border border-[#DFD7C8] bg-[#FAF6EE] p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        {t('Jatorrizko esaldia', 'Frase original', 'Original sentence')}
                      </p>
                      <p className="mt-1 text-lg sm:text-xl font-extrabold text-slate-900">
                        «{rw.originalEu}»
                      </p>
                      <p className="mt-2 text-sm font-semibold text-[#0B666D]">
                        {lang === 'eu' ? rw.promptEu : lang === 'en' ? rw.promptEn : rw.promptEs}
                      </p>
                    </div>

                    {renderOptions(rw.options, rw.correctRewrite, () => rw.correctRewrite, true)}

                    {selected &&
                      renderFeedbackBar(
                        isHit,
                        lang === 'eu' ? rw.explanationEu : lang === 'en' ? rw.explanationEn : rw.explanationEs
                      )}
                  </div>
                );
              })()}

              {/* 4. ESAPIDEEN ETA SINONIMOEN DORREA (Warm Limestone & Teal Stepped Tower) */}
              {variant === 'esapide-dorrea' && idioms[idx] && (() => {
                const item = idioms[idx];
                const isHit = selected === item.correctMeaningEu;
                return (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Sculpted Stone Tower Ladder */}
                    <div className="lg:col-span-4 rounded-2xl border border-[#CFE7E6] bg-gradient-to-b from-[#E9F5F4] to-[#F7F3EA] p-5 shadow-2xs">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B666D]">
                          {t('C1 Dorrea', 'Torre C1', 'C1 Tower')}
                        </span>
                        <span className="text-xs font-bold tabular-nums text-[#9A5B25]">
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
                                  ? 'border-[#0F7E86] bg-[#0F7E86] text-white'
                                  : currentFloor
                                    ? 'border-[#C66E4E] bg-[#FFFDF9] text-[#9A4E2F] ring-2 ring-[#C66E4E]/25'
                                    : 'border-[#DCE6E5] bg-white/75 text-slate-500'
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
                    <div className="lg:col-span-8 rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-5 sm:p-7 shadow-2xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B666D]">
                          <Award className="h-4 w-4" />
                          {item.kind === 'esapidea'
                            ? t('Esapidea · C1', 'Modismo vasco · C1', 'Basque idiom · C1')
                            : t('Sinonimo jasoa · C1', 'Sinónimo culto · C1', 'Formal synonym · C1')}
                        </span>
                        <button
                          type="button"
                          onClick={() => speakBasqueText(item.contextEu, soundOn)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#CFE7E6] bg-[#E9F5F4] px-3 py-1.5 text-xs font-bold text-[#0B666D] cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          EU
                        </button>
                      </div>

                      <h3 className="mt-3 font-display text-2xl sm:text-3xl font-black text-slate-900">
                        «{item.expressionEu}»
                      </h3>
                      <p className="mt-2 rounded-xl border border-[#DFD7C8] bg-[#FAF6EE] px-4 py-3 text-sm italic text-slate-700">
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
                const fullSentence = 'catalogItem' in v ? catalogPresentation(v.catalogItem,lang).fullSentence : `${v.sentenceBefore}${v.correctForm}${v.sentenceAfter}`;
                const isHit = selected === v.correctForm;
                return (
                  <div className="rounded-2xl border border-[#CFE7E6] bg-[#FFFDF9] p-5 sm:p-7 shadow-2xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B666D]">
                        {v.verbGroup} · {v.subjectPronoun}
                      </span>
                      <button
                        type="button"
                        disabled={'catalogItem' in v && selected === null}
                        onClick={() => speakBasqueText(fullSentence, soundOn)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#CFE7E6] bg-[#E9F5F4] px-3 py-1.5 text-xs font-bold text-[#0B666D] cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        EU
                      </button>
                    </div>

                    <p className="mt-4 text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                      {v.sentenceBefore}
                      <span className="mx-1.5 inline-block rounded-lg border-b-2 border-[#0F7E86] bg-[#E9F5F4] px-2.5 py-0.5 text-[#0B666D]">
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

          <GameResults
            guardian="bira"
            open={!arena&&Boolean(summary)}
            eyebrow={activeMeta.region}
            title={
              (summary?.stars ?? 0) >= 2
                ? t('Gailurrera heldu zara!', '¡Reto superado con nota!', 'Challenge mastered!')
                : t('Entrenamendu bikaina!', '¡Buen entrenamiento!', 'Great practice run!')
            }
            subtitle={summary ? `${summary.correct}/${summary.total}` : undefined}
            stars={summary?.stars ?? 0}
            xpEarned={summary?.xpEarned ?? 0}
            guardianMessage={
              summary
                ? getContextualGuardianFeedback({
                    guardian: 'bira',
                    skill: (
                      {
                        'bertso-errima': 'idioms',
                        'plaza-konektoreak': 'connectors',
                        'ega-berridazketa': 'rewrites',
                        'esapide-dorrea': 'idioms',
                        'aditz-gailurra': 'verbs',
                      } satisfies Record<C1GameVariant, EuskaraFeedbackSkill>
                    )[variant],
                    outcome:
                      summary.stars >= 3
                        ? 'success'
                        : summary.stars >= 2
                          ? 'partial'
                          : 'retry',
                    language: lang,
                  })
                : undefined
            }
            onRestart={restart}
            onBack={onExit}
            restartLabel={t('Berriro jokatu', 'Repetir reto', 'Play again')}
            backLabel={t('Munduetara itzuli', 'Volver a los mundos', 'Back to worlds')}
          />
        </>
      )}
    </GameShell>
  );
};
