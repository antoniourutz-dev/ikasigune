import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  PencilLine,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { gameSfx } from '../game/soundFx';
import { AgeTrackId, TopicId } from '../math/curriculum';
import {
  ACTIVITY_FORMATS,
  ActivityFormatId,
  ActivitySubmission,
  INTERACTIVE_ACTIVITY_BANK,
  InteractiveActivity,
  evaluateInteractiveActivity,
  getActivitiesForContext,
} from '../math/activityCatalog';
import { CompanionId, KiboAccessoryId } from '../math/stageTheme';
import { ActivityVisualExplainer } from './ActivityVisualExplainer';
import { KiboAvatar } from './KiboAvatar';

interface ActivityWorkshopProps {
  trackId: AgeTrackId;
  companionId?: CompanionId;
  accessoryId?: KiboAccessoryId;
  soundEnabled?: boolean;
  onActivitySolved: (topicId: TopicId, isCorrect: boolean, usedHint: boolean) => { xpDelta: number };
}

export function ActivityWorkshop({
  trackId,
  companionId,
  accessoryId = 'ninguno',
  soundEnabled = true,
  onActivitySolved,
}: ActivityWorkshopProps) {
  const [selectedFormat, setSelectedFormat] = useState<ActivityFormatId>('multi-select');
  const activities = useMemo(
    () => getActivitiesForContext(trackId, selectedFormat),
    [trackId, selectedFormat]
  );
  const [activityIdx, setActivityIdx] = useState(0);

  const activeActivity: InteractiveActivity =
    activities[activityIdx % activities.length] ?? INTERACTIVE_ACTIVITY_BANK[0];

  const resolvedCompanion: CompanionId =
    companionId ??
    (trackId === 'exploradores'
      ? 'kibo-mini'
      : trackId === 'constructores'
      ? 'kibo-taller'
      : 'kibo-pro');

  // Format-specific interactive state
  const [multiSelected, setMultiSelected] = useState<number[]>([]);
  const [orderedList, setOrderedList] = useState<string[]>([]);
  const [bucketAssignments, setBucketAssignments] = useState<Record<string, 0 | 1>>({});
  const [activeLeftPair, setActiveLeftPair] = useState<string | null>(null);
  const [pairMatches, setPairMatches] = useState<Record<string, string>>({});
  const [spotStepIdx, setSpotStepIdx] = useState<number | null>(null);
  const [spotFixIdx, setSpotFixIdx] = useState<number | null>(null);
  const [pickedOption, setPickedOption] = useState<number | null>(null);

  const [showHint, setShowHint] = useState(false);
  const [showVisualExplainer, setShowVisualExplainer] = useState(false);
  const [result, setResult] = useState<null | { ok: boolean; xpDelta: number }>(null);
  const [solvedCount, setSolvedCount] = useState(0);
  const [workshopStreak, setWorkshopStreak] = useState(0);

  // Interactive M14 "Crea tu propio problema" mini-builder
  const [creatorContext, setCreatorContext] = useState('un equipo de fútbol');
  const [creatorQtyA, setCreatorQtyA] = useState(12);
  const [creatorQtyB, setCreatorQtyB] = useState(4);
  const [creatorOp, setCreatorOp] = useState<'repartir' | 'multiplicar' | 'descuento'>('repartir');
  const [creatorVerified, setCreatorVerified] = useState(false);

  const resetActivityState = (nextAct: InteractiveActivity) => {
    setMultiSelected([]);
    if (nextAct.format === 'order-items') {
      setOrderedList([...nextAct.initialItems]);
    } else if (nextAct.format === 'order-steps') {
      setOrderedList([...nextAct.initialSteps]);
    } else {
      setOrderedList([]);
    }
    setBucketAssignments({});
    setActiveLeftPair(null);
    setPairMatches({});
    setSpotStepIdx(null);
    setSpotFixIdx(null);
    setPickedOption(null);
    setShowHint(false);
    setShowVisualExplainer(false);
    setResult(null);
  };

  // Ensure orderedList is initialized when rendering order-items / order-steps
  const effectiveOrderedList = useMemo(() => {
    if (activeActivity.format === 'order-items') {
      return orderedList.length === activeActivity.initialItems.length
        ? orderedList
        : activeActivity.initialItems;
    }
    if (activeActivity.format === 'order-steps') {
      return orderedList.length === activeActivity.initialSteps.length
        ? orderedList
        : activeActivity.initialSteps;
    }
    return [];
  }, [activeActivity, orderedList]);

  const shuffledRightPairs = useMemo(() => {
    if (activeActivity.format !== 'match-pairs') return [];
    const rights = activeActivity.pairs.map((p) => p.right);
    // Deterministic reversal/rotation so right side doesn't trivially line up with left
    return rights.length > 1 ? [...rights.slice(1), rights[0]] : rights;
  }, [activeActivity]);

  const handleSelectFormat = (fmt: ActivityFormatId) => {
    setSelectedFormat(fmt);
    setActivityIdx(0);
    const list = getActivitiesForContext(trackId, fmt);
    resetActivityState(list[0] ?? INTERACTIVE_ACTIVITY_BANK[0]);
  };

  const handleNextActivity = () => {
    const nextIdx = (activityIdx + 1) % activities.length;
    setActivityIdx(nextIdx);
    resetActivityState(activities[nextIdx] ?? INTERACTIVE_ACTIVITY_BANK[0]);
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    if (result !== null) return;
    const target = index + direction;
    if (target < 0 || target >= effectiveOrderedList.length) return;
    const copy = [...effectiveOrderedList];
    const tmp = copy[index];
    copy[index] = copy[target];
    copy[target] = tmp;
    setOrderedList(copy);
  };

  const buildSubmission = (): ActivitySubmission | null => {
    switch (activeActivity.format) {
      case 'multi-select':
        if (multiSelected.length === 0) return null;
        return { format: 'multi-select', selectedIndices: multiSelected };
      case 'order-items':
        return { format: 'order-items', orderedItems: effectiveOrderedList };
      case 'classify-buckets':
        if (Object.keys(bucketAssignments).length < activeActivity.items.length) return null;
        return { format: 'classify-buckets', assignments: bucketAssignments };
      case 'match-pairs':
        if (Object.keys(pairMatches).length < activeActivity.pairs.length) return null;
        return { format: 'match-pairs', matches: pairMatches };
      case 'order-steps':
        return { format: 'order-steps', orderedSteps: effectiveOrderedList };
      case 'spot-error':
        if (spotStepIdx === null || spotFixIdx === null) return null;
        return {
          format: 'spot-error',
          pickedStepIndex: spotStepIdx,
          pickedCorrectionIndex: spotFixIdx,
        };
      case 'choose-strategy':
        if (pickedOption === null) return null;
        return { format: 'choose-strategy', pickedStrategyIndex: pickedOption };
      case 'special-problem':
        if (pickedOption === null) return null;
        return { format: 'special-problem', pickedOptionIndex: pickedOption };
    }
  };

  const handleCheck = () => {
    if (result !== null) return;
    const submission = buildSubmission();
    if (!submission) return;
    const ok = evaluateInteractiveActivity(activeActivity, submission);
    const { xpDelta } = onActivitySolved(activeActivity.topicId, ok, showHint);
    if (ok) {
      const nextStreak = workshopStreak + 1;
      setSolvedCount((c) => c + 1);
      setWorkshopStreak(nextStreak);
      gameSfx.combo(nextStreak, !soundEnabled);
    } else {
      setWorkshopStreak(0);
      gameSfx.gentleRetry(!soundEnabled);
    }
    setResult({ ok, xpDelta });
  };

  const canCheck = buildSubmission() !== null;
  const activeFormatMeta =
    ACTIVITY_FORMATS.find((f) => f.id === selectedFormat) ?? ACTIVITY_FORMATS[0];

  const creatorPreview = useMemo(() => {
    if (creatorOp === 'repartir') {
      const exact = creatorQtyB > 0 ? Math.floor(creatorQtyA / creatorQtyB) : 0;
      const rem = creatorQtyB > 0 ? creatorQtyA % creatorQtyB : 0;
      return {
        statement: `En ${creatorContext} hay ${creatorQtyA} unidades para repartir a partes iguales entre ${creatorQtyB} grupos. ¿Cuántas recibe cada grupo y cuántas sobran?`,
        answer: `${exact} por grupo${rem > 0 ? ` y sobran ${rem}` : ' (reparto exacto)'}`,
      };
    }
    if (creatorOp === 'multiplicar') {
      return {
        statement: `En ${creatorContext} se preparan ${creatorQtyA} lotes con ${creatorQtyB} elementos en cada uno. ¿Cuántos elementos hay en total?`,
        answer: `${creatorQtyA * creatorQtyB} elementos`,
      };
    }
    const discountPct = Math.min(50, Math.max(5, creatorQtyB * 5));
    const finalPrice = Number((creatorQtyA * (1 - discountPct / 100)).toFixed(2));
    return {
      statement: `Un artículo de ${creatorContext} cuesta ${creatorQtyA} € y tiene un ${discountPct}% de descuento. ¿Cuál es el precio final?`,
      answer: `${finalPrice} €`,
    };
  }, [creatorContext, creatorQtyA, creatorQtyB, creatorOp]);

  const kiboMood = result
    ? result.ok
      ? 'celebrate'
      : 'thinking'
    : showVisualExplainer
    ? 'happy'
    : 'thinking';

  const kiboLine = result
    ? result.ok
      ? workshopStreak >= 2
        ? `¡Racha de ${workshopStreak} seguidas! Estás razonando como un experto.`
        : '¡Brillante razonamiento! Mira abajo el esquema visual para fijarlo para siempre.'
      : '¡Buen intento! Revisa la explicación visual de abajo y vuelve a probar.'
    : showVisualExplainer
    ? 'Usa este dibujo mental para resolver el reto sin memorizar a ciegas.'
    : 'Elige tu estrategia con calma. Si quieres ver el truco dibujado, toca «¿Cómo se entiende?».';

  return (
    <div className="space-y-6">
      {/* 8-Format Selector */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Taller de actividades variadas (8 formatos)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {activeFormatMeta.label}: {activeFormatMeta.pedagogicalGoal}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
            <span>
              Actividad {(activityIdx % activities.length) + 1}/{activities.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-700 font-semibold">Resueltas {solvedCount}</span>
            {workshopStreak > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#2563EB] font-semibold">Racha {workshopStreak}</span>
              </>
            )}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Seleccionar formato de actividad interactiva"
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl border border-slate-200/80"
        >
          {ACTIVITY_FORMATS.map((fmt) => {
            const active = fmt.id === selectedFormat;
            return (
              <button
                key={fmt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectFormat(fmt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {fmt.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Kibo Micro-Coach Strip */}
      <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex items-center gap-3.5">
        <KiboAvatar
          companionId={resolvedCompanion}
          mood={kiboMood}
          accessoryId={accessoryId}
          size="sm"
          surfaceBgClass="bg-blue-50"
        />
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{kiboLine}</p>
      </div>

      {/* Active Activity Stage */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-mono text-slate-500">
              {activeFormatMeta.label} · {INTERACTIVE_ACTIVITY_BANK.length} retos en el banco
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              {activeActivity.title}
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">{activeActivity.prompt}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowVisualExplainer((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                showVisualExplainer
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-blue-50 hover:bg-blue-100 text-[#1D4ED8] border-blue-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              {showVisualExplainer ? 'Ocultar explicación visual' : '¿Cómo se entiende?'}
            </button>

            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              {showHint ? 'Ocultar pista' : 'Ver pista'}
            </button>
          </div>
        </div>

        {showVisualExplainer && <ActivityVisualExplainer activity={activeActivity} />}

        {showHint && (
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs sm:text-sm text-amber-950">
            <strong>Pista:</strong> {activeActivity.hint}
          </div>
        )}

        {/* Format 1: Multi-select */}
        {activeActivity.format === 'multi-select' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeActivity.options.map((opt, idx) => {
              const checked = multiSelected.includes(idx);
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={result !== null}
                  aria-pressed={checked}
                  onClick={() =>
                    setMultiSelected((prev) =>
                      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
                    )
                  }
                  className={`p-4 text-left rounded-xl border-2 font-mono text-sm sm:text-base font-semibold transition-colors flex items-center justify-between ${
                    checked
                      ? 'bg-blue-50 border-[#2563EB] text-slate-900'
                      : 'bg-slate-50 hover:bg-white border-slate-200 text-slate-800'
                  }`}
                >
                  <span>{opt}</span>
                  <span className="text-xs font-sans font-medium text-slate-500">
                    {checked ? 'Marcada' : 'Seleccionar'}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Format 2 & 5: Order Items or Order Steps */}
        {(activeActivity.format === 'order-items' || activeActivity.format === 'order-steps') && (
          <div className="space-y-2.5">
            {effectiveOrderedList.map((item, idx) => (
              <div
                key={item}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs font-bold text-[#2563EB] w-6 shrink-0">
                    {idx + 1}.
                  </span>
                  <span className="text-sm font-medium text-slate-900">{item}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={result !== null || idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    aria-label={`Subir ${item}`}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ArrowUp className="w-4 h-4 text-slate-700" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={result !== null || idx === effectiveOrderedList.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    aria-label={`Bajar ${item}`}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ArrowDown className="w-4 h-4 text-slate-700" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Format 3: Classify Buckets */}
        {activeActivity.format === 'classify-buckets' && (
          <div className="space-y-3">
            {activeActivity.items.map((item) => {
              const assigned = bucketAssignments[item.id];
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <span className="text-sm font-semibold text-slate-900">{item.label}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    {activeActivity.buckets.map((bucketLabel, bIdx) => {
                      const active = assigned === bIdx;
                      return (
                        <button
                          key={bucketLabel}
                          type="button"
                          disabled={result !== null}
                          aria-pressed={active}
                          onClick={() =>
                            setBucketAssignments((prev) => ({
                              ...prev,
                              [item.id]: bIdx as 0 | 1,
                            }))
                          }
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                            active
                              ? 'bg-[#2563EB] text-white border-[#2563EB]'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {bucketLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Format 4: Match Pairs */}
        {activeActivity.format === 'match-pairs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-500">
                1. Pulsa un elemento de la izquierda
              </div>
              {activeActivity.pairs.map((pair) => {
                const isSelected = activeLeftPair === pair.left;
                const matchedRight = pairMatches[pair.left];
                return (
                  <button
                    key={pair.left}
                    type="button"
                    disabled={result !== null}
                    onClick={() => setActiveLeftPair(pair.left)}
                    className={`w-full text-left p-3.5 rounded-xl border-2 transition-colors ${
                      isSelected
                        ? 'bg-blue-50 border-[#2563EB] text-slate-900'
                        : matchedRight
                        ? 'bg-emerald-50/60 border-emerald-400 text-slate-900'
                        : 'bg-slate-50 border-slate-200 hover:bg-white text-slate-800'
                    }`}
                  >
                    <div className="text-sm font-semibold">{pair.left}</div>
                    {matchedRight && (
                      <div className="text-xs font-mono text-emerald-700 mt-1">
                        ↔ {matchedRight}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-500">
                2. Pulsa su pareja equivalente a la derecha
              </div>
              {shuffledRightPairs.map((rightVal) => {
                const alreadyUsed = Object.values(pairMatches).includes(rightVal);
                return (
                  <button
                    key={rightVal}
                    type="button"
                    disabled={result !== null || !activeLeftPair}
                    onClick={() => {
                      if (!activeLeftPair) return;
                      setPairMatches((prev) => ({ ...prev, [activeLeftPair]: rightVal }));
                      setActiveLeftPair(null);
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border-2 transition-colors disabled:opacity-60 ${
                      alreadyUsed
                        ? 'bg-slate-100 border-slate-300 text-slate-600'
                        : 'bg-white border-slate-200 hover:border-[#2563EB] text-slate-900'
                    }`}
                  >
                    <div className="text-sm font-mono font-semibold">{rightVal}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Format 6: Spot Error & Fix */}
        {activeActivity.format === 'spot-error' && (
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700">
                Paso A: Pulsa el paso donde está el error
              </div>
              <div className="space-y-2">
                {activeActivity.studentWorkSteps.map((step, idx) => {
                  const picked = spotStepIdx === idx;
                  return (
                    <button
                      key={step}
                      type="button"
                      disabled={result !== null}
                      aria-pressed={picked}
                      onClick={() => setSpotStepIdx(idx)}
                      className={`w-full text-left p-3.5 rounded-xl border-2 text-sm font-medium transition-colors ${
                        picked
                          ? 'bg-amber-50 border-amber-500 text-slate-900'
                          : 'bg-slate-50 border-slate-200 hover:bg-white text-slate-800'
                      }`}
                    >
                      {step}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700">
                Paso B: Elige la corrección adecuada
              </div>
              <div className="space-y-2">
                {activeActivity.correctionOptions.map((opt, idx) => {
                  const picked = spotFixIdx === idx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={result !== null}
                      aria-pressed={picked}
                      onClick={() => setSpotFixIdx(idx)}
                      className={`w-full text-left p-3.5 rounded-xl border-2 text-sm transition-colors ${
                        picked
                          ? 'bg-blue-50 border-[#2563EB] text-slate-900 font-semibold'
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Format 7: Choose Strategy (M03) */}
        {activeActivity.format === 'choose-strategy' && (
          <div className="space-y-4">
            <div className="inline-block font-mono text-2xl font-bold text-[#2563EB] bg-blue-50 border border-blue-100 px-5 py-2.5 rounded-xl tabular-nums">
              {activeActivity.expression}
            </div>
            <div className="grid grid-cols-1 gap-3">
              {activeActivity.strategies.map((strat, idx) => {
                const picked = pickedOption === idx;
                return (
                  <button
                    key={strat.label}
                    type="button"
                    disabled={result !== null}
                    aria-pressed={picked}
                    onClick={() => setPickedOption(idx)}
                    className={`text-left p-4 rounded-xl border-2 transition-colors ${
                      picked
                        ? 'bg-blue-50 border-[#2563EB] text-slate-900'
                        : 'bg-slate-50 border-slate-200 hover:bg-white text-slate-800'
                    }`}
                  >
                    <div className="text-sm font-bold text-slate-900">{strat.label}</div>
                    <div className="text-xs font-mono text-slate-600 mt-1">{strat.detail}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Format 8: Special Problem M14 */}
        {activeActivity.format === 'special-problem' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-xs font-semibold text-slate-500">
                Datos proporcionados ({activeActivity.problemType.replace('-', ' ')})
              </div>
              <ul className="list-disc list-inside text-sm text-slate-800 space-y-1">
                {activeActivity.givenData.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <p className="text-sm font-bold text-slate-900 pt-1">{activeActivity.question}</p>
            </div>
            <div className="space-y-2">
              {activeActivity.options.map((opt, idx) => {
                const picked = pickedOption === idx;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={result !== null}
                    aria-pressed={picked}
                    onClick={() => setPickedOption(idx)}
                    className={`w-full text-left p-3.5 rounded-xl border-2 text-sm transition-colors ${
                      picked
                        ? 'bg-blue-50 border-[#2563EB] text-slate-900 font-semibold'
                        : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Action Buttons & Feedback */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          {result === null ? (
            <button
              type="button"
              disabled={!canCheck}
              onClick={handleCheck}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-200 disabled:text-slate-500 rounded-xl transition-colors"
            >
              Comprobar actividad
            </button>
          ) : (
            <button
              type="button"
              onClick={() => resetActivityState(activeActivity)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reintentar esta actividad
            </button>
          )}

          {activities.length > 1 && (
            <button
              type="button"
              onClick={handleNextActivity}
              className="px-4 py-2 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Otra actividad de este formato
            </button>
          )}
        </div>

        {result && (
          <div
            role="status"
            aria-live="polite"
            className={`p-4 rounded-xl border space-y-2 ${
              result.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-red-50 border-red-200 text-red-950'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-sm font-bold">
              <div className="flex items-center gap-2">
                {result.ok ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
                    <span>¡Razonamiento excelente!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-600" aria-hidden="true" />
                    <span>Revisa el detalle y vuelve a intentarlo</span>
                  </>
                )}
              </div>
              {result.xpDelta > 0 && (
                <span className="font-mono text-xs text-emerald-700">+{result.xpDelta} XP</span>
              )}
            </div>
            <p className="text-xs leading-relaxed text-slate-800">{activeActivity.explanation}</p>
            {!showVisualExplainer && (
              <div className="pt-2">
                <ActivityVisualExplainer activity={activeActivity} />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bonus Interactive M14 Mini-Builder: Create Your Own Problem */}
      {selectedFormat === 'special-problem' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <PencilLine className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-slate-900">
              Laboratorio M14: Crea tu propio problema matemático
            </h3>
          </div>
          <p className="text-xs text-slate-600">
            Inventar problemas reales te ayuda a comprender qué datos son necesarios y cómo se conectan las operaciones.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 block">Escenario</span>
              <select
                value={creatorContext}
                onChange={(e) => {
                  setCreatorContext(e.target.value);
                  setCreatorVerified(false);
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900"
              >
                <option value="un equipo de fútbol">Fútbol</option>
                <option value="una pastelería">Cocina</option>
                <option value="una misión a Marte">Astronomía</option>
                <option value="un taller de robótica">Tecnología</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-slate-700 block">Estructura</span>
              <select
                value={creatorOp}
                onChange={(e) => {
                  setCreatorOp(e.target.value as 'repartir' | 'multiplicar' | 'descuento');
                  setCreatorVerified(false);
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-900"
              >
                <option value="repartir">División con resto</option>
                <option value="multiplicar">Multiplicación por lotes</option>
                <option value="descuento">Porcentaje de descuento</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-slate-700 block">Dato 1 ({creatorQtyA})</span>
              <input
                type="range"
                min={6}
                max={60}
                value={creatorQtyA}
                onChange={(e) => {
                  setCreatorQtyA(Number(e.target.value));
                  setCreatorVerified(false);
                }}
                className="w-full accent-[#2563EB]"
              />
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-slate-700 block">Dato 2 ({creatorQtyB})</span>
              <input
                type="range"
                min={2}
                max={10}
                value={creatorQtyB}
                onChange={(e) => {
                  setCreatorQtyB(Number(e.target.value));
                  setCreatorVerified(false);
                }}
                className="w-full accent-[#2563EB]"
              />
            </label>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-xs font-semibold text-slate-500">Enunciado generado por ti</div>
            <p className="text-sm font-semibold text-slate-900">{creatorPreview.statement}</p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => setCreatorVerified(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Verificar solución del problema
              </button>
              {creatorVerified && (
                <span className="text-xs font-mono font-bold text-[#059669]">
                  Solución verificada: {creatorPreview.answer}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
