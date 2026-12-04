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
import {
  GameHudHeader,
  GameStageFrame,
  GameVictoryModal,
} from './GameResponsiveShell';

interface PotionFactoryGameProps {
  soundEnabled?: boolean;
  onToggleSound?: (enabled: boolean) => void;
  onBackToMap: () => void;
  onComplete: (stars: 1 | 2 | 3, xpEarned: number, solvedCount: number) => void;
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
}: PotionFactoryGameProps) {
  const chapter = getAdventureChapterById('fabrica-pociones');
  const [orderIndex, setOrderIndex] = useState(0);
  const [pours, setPours] = useState<PourEntry[]>([]);
  const [pouringColor, setPouringColor] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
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
    setShowHint(false);
    setStatus('PLAYING');
    setFeedback({
      kind: 'idle',
      text: '¡Taller listo de nuevo! Prepara las 5 pociones exactas junto a Kibo.',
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
      setShowHint(false);
      if (nextOrderIdx >= POTION_ORDERS.length) {
        const stars = calculateAdventureStars(mistakes);
        setStatus('VICTORY');
        gameSfx.victory(muted);
        setFeedback({
          kind: 'ok',
          text: '¡Las 5 pociones brillan listas! El faro de la isla tiene toda su energía.',
        });
        onComplete(stars, chapter.xpReward, POTION_ORDERS.length);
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
            backLabel="Mapa de la isla"
            eyebrow="Capítulo 3 · Simulador de mezclas 2D"
            eyebrowColorClass="text-[#7C3AED]"
            title={chapter.title}
            borderClass="border-2 border-[#EEDFC8]"
            muted={muted}
            onToggleMute={handleToggleMute}
            onBackToMap={onBackToMap}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                <span className="text-violet-900">
                  Pedido {Math.min(orderIndex + 1, POTION_ORDERS.length)}/{POTION_ORDERS.length}
                </span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="text-violet-900">Ajustes: {mistakes}</span>
              </>
            }
          />

          <div className="relative bg-white border-2 border-[#EEDFC8] rounded-2xl overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Animated Glass Beaker Workbench */}
              <div className="lg:col-span-5 bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 p-4 sm:p-6 flex flex-col items-center justify-between gap-3 sm:gap-4 text-white">
                <div className="w-full flex items-center justify-between text-xs">
                  <span className="font-semibold text-violet-300">
                    {order.mode === 'fraction' ? 'Jarra de fracciones' : 'Jarra de mililitros'}
                  </span>
                  <span className="font-mono font-bold text-amber-300 tabular-nums">
                    Meta: {order.targetLabel}
                  </span>
                </div>

                <div className="relative w-48 h-48 sm:w-52 sm:h-64 flex items-end justify-center my-1 sm:my-2">
                  {/* Animated Liquid Pour Stream */}
                  {pouringColor && (
                    <div
                      style={{ backgroundColor: pouringColor }}
                      className="absolute top-0 left-[66px] sm:left-[74px] w-3 h-28 sm:h-36 rounded-full opacity-90 animate-pulse z-20"
                    />
                  )}

                  <div className="relative w-32 h-44 sm:w-36 sm:h-56 rounded-b-3xl rounded-t-lg border-4 border-white/75 bg-white/10 overflow-hidden shadow-inner">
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
                        className="absolute left-0 translate-y-1/2 flex items-center gap-1 text-[11px] font-mono text-slate-300 whitespace-nowrap"
                      >
                        <span className="w-2 h-0.5 bg-slate-400" />
                        <span>{tk.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="w-full bg-white/10 border border-white/15 rounded-xl px-4 py-2 flex items-center justify-between">
                  <span className="text-xs text-slate-300">Nivel en la jarra</span>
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

              <div className="lg:col-span-7 p-4 sm:p-6 bg-[#FFFDF8] flex flex-col justify-between gap-4 sm:gap-5">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2.5">
                    <div className="space-y-1 min-w-0">
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7C3AED]">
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
                      onClick={() => setShowHint((v) => !v)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-xl transition-colors shrink-0 whitespace-nowrap"
                    >
                      <Lightbulb className="w-4 h-4 text-amber-700" aria-hidden="true" />
                      {showHint ? 'Ocultar truco' : 'Truco de Kibo'}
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
                          className="min-h-[50px] py-3 px-2 sm:px-3 rounded-xl text-white font-mono text-sm sm:text-lg font-extrabold border-b-[3px] border-black/25 hover:brightness-105 active:border-b-0 active:translate-y-[2px] transition-all tabular-nums whitespace-nowrap"
                        >
                          {valve.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Visual Proportional Fraction/Capacity Bar Strip */}
                  <div className="space-y-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                      <span className="font-semibold text-slate-700">Tu suma visual:</span>
                      <span className="font-mono font-bold text-slate-900 tabular-nums">
                        {pours.length === 0
                          ? 'Jarra vacía'
                          : `${pours.map((p) => p.label.replace('+ ', '')).join(' + ')} = ${formatBeakerLevel(order, currentUnits)}`}
                      </span>
                    </div>
                    <div className="relative h-5 w-full bg-slate-200/80 rounded-lg overflow-hidden flex">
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

                  {/* Serve, Undo Last & Empty Controls */}
                  <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5">
                    <button
                      type="button"
                      disabled={status !== 'PLAYING'}
                      onClick={handleServe}
                      className="col-span-2 sm:flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-white bg-[#7C3AED] hover:bg-[#6D28D9] border-b-[3px] border-[#5B21B6] active:border-b-0 active:translate-y-[2px] rounded-xl transition-all whitespace-nowrap"
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                      ¡Servir poción!
                    </button>
                    <button
                      type="button"
                      disabled={status !== 'PLAYING' || pours.length === 0}
                      onClick={handleUndoLast}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap"
                    >
                      <Undo2 className="w-4 h-4" aria-hidden="true" />
                      Deshacer
                    </button>
                    <button
                      type="button"
                      disabled={status !== 'PLAYING' || currentUnits === 0}
                      onClick={handleEmpty}
                      className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      Vaciar
                    </button>
                  </div>
                </div>

                <div
                  className={`rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-medium ${
                    feedback.kind === 'ok'
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : feedback.kind === 'retry'
                      ? 'bg-amber-50 text-amber-950 border border-amber-200'
                      : 'bg-violet-50 text-violet-950 border border-violet-200'
                  }`}
                >
                  <strong className="font-bold">Kibo Mini:</strong>{' '}
                  {showHint && feedback.kind === 'idle' ? order.hint : feedback.text}
                </div>
              </div>
            </div>
          </div>

          <GameVictoryModal
            open={status === 'VICTORY'}
            eyebrow="¡5 pociones exactas!"
            title="¡Maestro de la Fábrica de Pociones!"
            stars={earnedStars}
            xpEarned={chapter.xpReward}
            rewardTitle={chapter.rewardTitle}
            accentHex="#7C3AED"
            borderClass="border-violet-300"
            replayLabel="Mezclar otra vez"
            onRestart={handleRestart}
            onBackToMap={onBackToMap}
          />
        </>
      )}
    </GameStageFrame>
  );
}
