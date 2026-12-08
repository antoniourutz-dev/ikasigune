import { useCallback, useState } from 'react';
import { Beaker, Check, Lightbulb, Trash2, Undo2 } from 'lucide-react';
import {
  POTION_ORDERS,
  PotionValve,
  calculateAdventureStars,
  checkPotionMatch,
  formatBeakerLevel,
  getAdventureChapterById,
} from '../../game/adventureEngine';
import { gameSfx } from '../../game/soundFx';
import type { AdventureCompletionMetrics } from '../../math/progressStore';
import {
  GameFeedback,
  GameProgress,
  HintPanel,
} from '../../../../guardians/game-ui/IkasiGameKit';
import {
  GameHudHeader,
  GameStageFrame,
  GameVictoryModal,
} from './GameResponsiveShell';
import { buildAdventureMetricsSummary, getCanonicalAdventureMeta } from './adventureMeta';

import { type AdventureSocialRun } from './adventureSocial';

interface PotionFactoryGameProps {
  arena?: AdventureSocialRun;
  soundEnabled?: boolean;
  onToggleSound?: (enabled: boolean) => void;
  onBackToMap: () => void;
  onComplete: (
    stars: 1 | 2 | 3,
    xpEarned: number,
    solvedCount: number,
    metrics?: AdventureCompletionMetrics
  ) => void;
}

interface PourEntry {
  label: string;
  units: number;
  colorHex: string;
}

export function PotionFactoryGame({
  soundEnabled,
  onToggleSound,
  onBackToMap,
  onComplete,
  arena,
}: PotionFactoryGameProps) {
  const meta = getCanonicalAdventureMeta('fabrica-pociones');
  const chapter = meta.chapter;
  const [orderIndex, setOrderIndex] = useState(0);
  const [pours, setPours] = useState<PourEntry[]>([]);
  const [pouringColor, setPouringColor] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [localMuted, setLocalMuted] = useState(false);
  const muted = soundEnabled !== undefined ? !soundEnabled : localMuted;
  const handleToggleMute = useCallback(() => {
    if (onToggleSound) {
      onToggleSound(muted);
    } else {
      setLocalMuted((m) => !m);
    }
  }, [onToggleSound, muted]);
  const [status, setStatus] = useState<'PLAYING' | 'VICTORY'>('PLAYING');
  const [feedback, setFeedback] = useState<{
    kind: 'idle' | 'ok' | 'retry';
    text: string;
  }>({
    kind: 'idle',
    text: 'Abre las válvulas de fracciones o mililitros hasta clavar la línea brillante y luego pulsa «¡Servir poción!».',
  });

  const order = POTION_ORDERS[Math.min(orderIndex, POTION_ORDERS.length - 1)];
  const currentUnits = pours.reduce((acc, p) => acc + p.units, 0);
  const liquidColor = pours[pours.length - 1]?.colorHex ?? order.valves[0]?.colorHex ?? '#7C3AED';
  const fillPercent = Math.min(100, Math.round((currentUnits / order.maxUnits) * 100));
  const targetPercent = Math.round((order.targetUnits / order.maxUnits) * 100);
  const matchState = checkPotionMatch(order, currentUnits);

  const handleRestart = useCallback(() => {
    setOrderIndex(0);
    setPours([]);
    setPouringColor(null);
    setMistakes(0);
    setHintsUsed(0);
    setShowHint(false);
    setStatus('PLAYING');
    setFeedback({
      kind: 'idle',
      text: '¡Taller listo de nuevo! Prepara las 5 pociones exactas junto a Ku.',
    });
  }, []);

  const handlePour = (valve: PotionValve) => {
    if (status !== 'PLAYING') return;
    const nextUnits = currentUnits + valve.units;
    if (nextUnits > order.maxUnits) {
      setMistakes((m) => m + 1);
      gameSfx.gentleRetry(muted);
      setFeedback({
        kind: 'retry',
        text: '¡Uy, rebosaría la jarra! Usa «Deshacer último» o «Vaciar» para ajustar tu mezcla.',
      });
      return;
    }

    setPours((prev) => [...prev, { label: valve.label, units: valve.units, colorHex: valve.colorHex }]);
    setPouringColor(valve.colorHex);
    window.setTimeout(() => setPouringColor(null), 260);
    gameSfx.pour(muted);

    const nextMatch = checkPotionMatch(order, nextUnits);
    if (nextMatch === 'exact') {
      setFeedback({
        kind: 'ok',
        text: `¡Clavado en ${formatBeakerLevel(order, nextUnits)}! Pulsa «¡Servir poción!» para entregarla.`,
      });
    } else if (nextMatch === 'over') {
      setFeedback({
        kind: 'retry',
        text: `Te pasaste un poquito (${formatBeakerLevel(order, nextUnits)}). Puedes pulsar «Deshacer último» sin vaciar todo.`,
      });
    } else {
      setFeedback({
        kind: 'idle',
        text: `Llevas ${formatBeakerLevel(order, nextUnits)}. Sigue añadiendo hasta llegar a ${order.targetLabel}.`,
      });
    }
  };

  const handleUndoLast = () => {
    if (status !== 'PLAYING' || pours.length === 0) return;
    const nextPours = pours.slice(0, -1);
    const nextUnits = nextPours.reduce((acc, p) => acc + p.units, 0);
    setPours(nextPours);
    gameSfx.step(muted);
    setFeedback({
      kind: 'idle',
      text: `Quitaste el último chorro. Ahora llevas ${formatBeakerLevel(order, nextUnits)}.`,
    });
  };

  const handleEmpty = () => {
    if (status !== 'PLAYING') return;
    setPours([]);
    gameSfx.step(muted);
    setFeedback({
      kind: 'idle',
      text: 'Jarra limpia y lista. ¡Prueba tu nueva combinación!',
    });
  };

  const handleServe = () => {
    if (status !== 'PLAYING') return;
    const check = checkPotionMatch(order, currentUnits);

    if (check === 'exact') {
      const nextOrderIdx = orderIndex + 1;
      arena?.onStep(nextOrderIdx);
      setShowHint(false);
      if (nextOrderIdx >= POTION_ORDERS.length) {
        const stars = calculateAdventureStars(mistakes);
        const summary = buildAdventureMetricsSummary({
          chapterId: 'fabrica-pociones',
          challengesCompleted: POTION_ORDERS.length,
          totalChallenges: POTION_ORDERS.length,
          mistakes,
          hintsUsed,
          stars,
        });
        setStatus('VICTORY');
        gameSfx.victory(muted);
        setFeedback({
          kind: 'ok',
          text: '¡Las 5 mezclas minerales están listas! El faro del valle tiene toda su energía.',
        });
        onComplete(stars, chapter.xpReward, POTION_ORDERS.length, summary.metrics);
      } else {
        gameSfx.success(muted);
        setOrderIndex(nextOrderIdx);
        setPours([]);
        setFeedback({
          kind: 'ok',
          text: `¡${order.customerName} está feliz con su ${order.potionTitle}! Siguiente pedido listo.`,
        });
      }
      return;
    }

    setMistakes((m) => m + 1);
    setShowHint(true);
    gameSfx.gentleRetry(muted);
    if (check === 'under') {
      setFeedback({
        kind: 'retry',
        text: `Aún falta un poco: llevas ${formatBeakerLevel(order, currentUnits)} y el pedido pide ${order.targetLabel}. ${order.hint}`,
      });
    } else {
      setFeedback({
        kind: 'retry',
        text: `Se pasó de la marca (${formatBeakerLevel(order, currentUnits)}). Prueba «Deshacer último» y recuerda: ${order.hint}`,
      });
    }
  };

  const earnedStars = calculateAdventureStars(mistakes);
  const ticks =
    order.mode === 'metric'
      ? [
          { pct: 25, label: '250 ml' },
          { pct: 50, label: '500 ml' },
          { pct: 75, label: '750 ml' },
          { pct: 100, label: '1 L' },
        ]
      : [
          { pct: 25, label: '1/4' },
          { pct: 50, label: '1/2' },
          { pct: 75, label: '3/4' },
          { pct: 100, label: '1' },
        ];

  return (
    <GameStageFrame>
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <GameHudHeader
            chapterId="fabrica-pociones"
            title={chapter.title}
            muted={muted}
            onToggleMute={handleToggleMute}
            onBackToMap={onBackToMap}
            onRestart={handleRestart}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                <span className="text-[#4B456B]">
                  Pedido {Math.min(orderIndex + 1, POTION_ORDERS.length)}/{POTION_ORDERS.length}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-[#4B456B]">Ajustes: {mistakes}</span>
              </>
            }
          />

          <GameProgress
            guardian="ku"
            current={status === 'VICTORY' ? POTION_ORDERS.length : orderIndex}
            total={POTION_ORDERS.length}
            label="Pedidos servidos"
            rightText={`${Math.min(orderIndex + 1, POTION_ORDERS.length)}/${POTION_ORDERS.length}`}
          />

          <div className="relative bg-[#FFFDF9] border border-[#DCD9EA] rounded-2xl overflow-hidden shadow-2xs">
            <div className="ku-controls-first grid grid-cols-1 lg:grid-cols-12">
              {/* Sculpted Mineral Quartz Beaker Bench */}
              <div className="lg:col-span-5 bg-gradient-to-b from-[#2E2946] via-[#3C365C] to-[#28233C] p-4 sm:p-6 flex flex-col items-center justify-between gap-3 sm:gap-4 text-white">
                <div className="w-full flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#DCD9EA]">
                    {order.mode === 'fraction' ? 'Jarra de fracciones' : 'Jarra de mililitros'}
                  </span>
                  <span className="font-mono font-bold text-amber-300 tabular-nums">
                    Meta: {order.targetLabel}
                  </span>
                </div>

                <div className="relative w-48 h-48 sm:w-52 sm:h-64 flex items-end justify-center my-1 sm:my-2">
                  {pouringColor && (
                    <div
                      style={{ backgroundColor: pouringColor }}
                      className="absolute top-0 left-[66px] sm:left-[74px] w-3 h-28 sm:h-36 rounded-full opacity-90 animate-pulse z-20"
                    />
                  )}

                  <div className="relative w-32 h-44 sm:w-36 sm:h-56 rounded-b-3xl rounded-t-lg border-4 border-[#EFEBF7]/80 bg-white/10 overflow-hidden shadow-inner">
                    <div
                      style={{
                        height: `${fillPercent}%`,
                        backgroundColor: liquidColor,
                      }}
                      className="absolute bottom-0 left-0 right-0 transition-all duration-300 ease-out"
                    >
                      <div className="h-2.5 w-full bg-white/35" />
                      {fillPercent > 8 && (
                        <>
                          <span className="absolute bottom-3 left-5 w-2.5 h-2.5 rounded-full bg-white/45 animate-bounce" />
                          <span className="absolute bottom-8 right-6 w-2 h-2 rounded-full bg-white/35 animate-pulse" />
                          <span className="absolute bottom-14 left-12 w-3 h-3 rounded-full bg-white/30 animate-bounce" />
                        </>
                      )}
                    </div>

                    <div
                      style={{ bottom: `${targetPercent}%` }}
                      className="absolute left-0 right-0 border-t-2 border-dashed border-amber-300 z-10 flex items-center justify-end pr-1.5"
                    >
                      <span className="-mt-5 px-1.5 py-0.5 rounded-xs bg-amber-400 text-slate-950 font-mono text-[10px] font-extrabold">
                        META
                      </span>
                    </div>
                  </div>

                  <div className="relative h-44 sm:h-56 w-14 ml-2">
                    {ticks.map((tk) => (
                      <div
                        key={tk.label}
                        style={{ bottom: `${tk.pct}%` }}
                        className="absolute left-0 translate-y-1/2 flex items-center gap-1 text-[11px] font-mono text-[#DCD9EA] whitespace-nowrap"
                      >
                        <span className="w-2 h-0.5 bg-[#B9B3D4]" />
                        <span>{tk.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="w-full bg-white/10 border border-white/15 rounded-xl px-4 py-2 flex items-center justify-between">
                  <span className="text-xs text-[#DCD9EA]">Nivel en la jarra</span>
                  <span
                    className={`font-mono text-base sm:text-lg font-extrabold tabular-nums ${
                      matchState === 'exact'
                        ? 'text-emerald-300'
                        : matchState === 'over'
                          ? 'text-rose-300'
                          : 'text-white'
                    }`}
                  >
                    {formatBeakerLevel(order, currentUnits)}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-7 p-4 sm:p-6 bg-[#FFFDF9] flex flex-col justify-between gap-4 sm:gap-5">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2.5">
                    <div className="space-y-1 min-w-0">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#58527A]">
                        <Beaker className="w-4 h-4" aria-hidden="true" />
                        Pedido de {order.customerName}
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                        {order.potionTitle}
                      </h3>
                      <p className="text-sm text-slate-600">
                        Llena la jarra hasta exactamente{' '}
                        <strong className="text-slate-900 font-mono">{order.targetLabel}</strong>.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowHint((v) => {
                          if (!v) setHintsUsed((h) => h + 1);
                          return !v;
                        });
                      }}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-bold text-[#4B456B] bg-[#F0EFF6] hover:bg-[#E4E1F0] border border-[#DCD9EA] rounded-xl transition-colors shrink-0 whitespace-nowrap cursor-pointer"
                    >
                      <Lightbulb className="w-4 h-4 text-[#58527A]" aria-hidden="true" />
                      {showHint ? 'Ocultar pista' : 'Pista de Ku'}
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-500">
                      1. Pulsa las válvulas para verter chorros en la jarra:
                    </div>
                    <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                      {order.valves.map((valve) => (
                        <button
                          key={valve.id}
                          type="button"
                          disabled={status !== 'PLAYING'}
                          onClick={() => handlePour(valve)}
                          style={{ backgroundColor: valve.colorHex }}
                          className="min-h-[50px] py-3 px-2 sm:px-3 rounded-xl text-white font-mono text-sm sm:text-lg font-extrabold border-b-[3px] border-black/25 hover:brightness-105 active:border-b-0 active:translate-y-[2px] transition-all tabular-nums whitespace-nowrap cursor-pointer"
                        >
                          {valve.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 bg-[#F5F4FA] border border-[#DCD9EA] rounded-xl p-3">
                    <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                      <span className="font-semibold text-slate-700">Tu suma visual:</span>
                      <span className="font-mono font-bold text-[#373250] tabular-nums">
                        {pours.length === 0
                          ? 'Jarra vacía'
                          : `${pours.map((p) => p.label.replace('+ ', '')).join(' + ')} = ${formatBeakerLevel(order, currentUnits)}`}
                      </span>
                    </div>
                    <div className="relative h-5 w-full bg-[#E5E2F1] rounded-lg overflow-hidden flex">
                      {pours.map((p, idx) => (
                        <div
                          key={`${p.label}-${idx}`}
                          style={{
                            width: `${(p.units / order.maxUnits) * 100}%`,
                            backgroundColor: p.colorHex,
                          }}
                          className="h-full border-r border-white/60 flex items-center justify-center text-[10px] font-mono font-bold text-white truncate px-1"
                        >
                          {p.label.replace('+ ', '')}
                        </div>
                      ))}
                      <div
                        style={{ left: `${targetPercent}%` }}
                        aria-hidden="true"
                        className="absolute top-0 bottom-0 w-0.5 bg-amber-500 z-10"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5">
                    <button
                      type="button"
                      disabled={status !== 'PLAYING'}
                      onClick={handleServe}
                      className="col-span-2 sm:flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-white bg-[#58527A] hover:bg-[#484266] border-b-[3px] border-[#373250] active:border-b-0 active:translate-y-[2px] rounded-xl transition-all whitespace-nowrap cursor-pointer"
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                      ¡Servir poción!
                    </button>
                    <button
                      type="button"
                      disabled={status !== 'PLAYING' || pours.length === 0}
                      onClick={handleUndoLast}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-bold text-slate-700 bg-stone-100 hover:bg-stone-200 border border-stone-200 disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Undo2 className="w-4 h-4" aria-hidden="true" />
                      Deshacer
                    </button>
                    <button
                      type="button"
                      disabled={status !== 'PLAYING' || currentUnits === 0}
                      onClick={handleEmpty}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-bold text-slate-700 bg-stone-100 hover:bg-stone-200 border border-stone-200 disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      Vaciar
                    </button>
                  </div>

                  <HintPanel guardian="ku" open={showHint} hint={order.hint} />
                </div>

                <GameFeedback
                  guardian="ku"
                  kind={feedback.kind === 'ok' ? 'success' : feedback.kind === 'retry' ? 'retry' : 'info'}
                  text={feedback.text}
                />
              </div>
            </div>
          </div>

          <GameVictoryModal
            chapterId="fabrica-pociones"
            open={!arena && status === 'VICTORY'}
            eyebrow={`${meta.stepBadge} · ${meta.regionName}`}
            title="¡Maestro de la Fábrica de Pociones!"
            stars={earnedStars}
            xpEarned={chapter.xpReward}
            rewardTitle={chapter.rewardTitle}
            challengesCompleted={POTION_ORDERS.length}
            totalChallenges={POTION_ORDERS.length}
            mistakes={mistakes}
            hintsUsed={hintsUsed}
            replayLabel="Mezclar otra vez"
            onRestart={handleRestart}
            onBackToMap={onBackToMap}
          />
        </>
      )}
    </GameStageFrame>
  );
}
