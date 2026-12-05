import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Coins,
  Lightbulb,
  Trash2,
  Undo2,
} from 'lucide-react';
import {
  ADVENTURE_ASSETS,
  calculateAdventureStars,
  getAdventureChapterById,
} from '../../game/adventureEngine';
import {
  MARKET_DENOMINATIONS,
  MARKET_ORDERS,
  MarketCoin,
  checkMarketChange,
  formatEuros,
} from '../../game/expandedAdventureEngine';
import { gameSfx } from '../../game/soundFx';
import {
  GameHudHeader,
  GameStageFrame,
  GameVictoryModal,
} from './GameResponsiveShell';
import {
  FloatingPopup,
  SparkParticle,
  drawKiboMini,
  spawnBurst,
  spawnFloatingText,
  updateAndDrawFloatingTexts,
  updateAndDrawParticles,
} from './kiboCanvasSprite';

interface MarketChangeGameProps {
  soundEnabled?: boolean;
  onToggleSound?: (enabled: boolean) => void;
  onBackToMap: () => void;
  onComplete: (stars: 1 | 2 | 3, xpEarned: number, solvedCount: number) => void;
}

const CANVAS_W = 520;
const CANVAS_H = 380;

interface TrayItem {
  coin: MarketCoin;
  dropX: number;
  dropY: number;
  bornAt: number;
}

export function MarketChangeGame({
  soundEnabled,
  onToggleSound,
  onBackToMap,
  onComplete,
}: MarketChangeGameProps) {
  const chapter = getAdventureChapterById('mercado-inventos');
  const [orderIndex, setOrderIndex] = useState(0);
  const [tray, setTray] = useState<TrayItem[]>([]);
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
  const [finished, setFinished] = useState(false);
  const [completedReported, setCompletedReported] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'idle' | 'ok' | 'hint'; text: string }>({
    kind: 'idle',
    text: 'Coloca monedas y billetes en la bandeja de latón hasta clavar el cambio exacto.',
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImageRef = useRef<HTMLImageElement | null>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const moodRef = useRef<'idle' | 'happy' | 'cheer' | 'oops'>('idle');
  const trayRef = useRef<TrayItem[]>([]);
  const orderRef = useRef(MARKET_ORDERS[0]);

  const currentOrder = MARKET_ORDERS[orderIndex] ?? MARKET_ORDERS[MARKET_ORDERS.length - 1];
  const trayCents = tray.reduce((sum, item) => sum + item.coin.cents, 0);

  useEffect(() => {
    trayRef.current = tray;
  }, [tray]);

  useEffect(() => {
    orderRef.current = currentOrder;
  }, [currentOrder]);

  useEffect(() => {
    const img = new Image();
    img.src = ADVENTURE_ASSETS.marketScene;
    img.onload = () => {
      bgImageRef.current = img;
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    const render = (nowMs: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const t = nowMs / 1000;
          ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

          // 1. Hand-painted market stall backdrop
          if (bgImageRef.current) {
            ctx.drawImage(bgImageRef.current, 0, 0, CANVAS_W, CANVAS_H);
            const scrim = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
            scrim.addColorStop(0, 'rgba(15, 23, 42, 0.25)');
            scrim.addColorStop(0.55, 'rgba(15, 23, 42, 0.14)');
            scrim.addColorStop(1, 'rgba(15, 23, 42, 0.65)');
            ctx.fillStyle = scrim;
            ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
          } else {
            const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
            grad.addColorStop(0, '#FEF3C7');
            grad.addColorStop(1, '#D97706');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
          }

          const ord = orderRef.current;

          // 2. Top hanging chalkboard order sign
          ctx.save();
          ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(18, 16, CANVAS_W - 36, 78, 14);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#FDE68A';
          ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(`Cliente ${ord.orderNumber}/5 · ${ord.customer}`, 34, 38);

          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 17px "Bricolage Grotesque", system-ui, sans-serif';
          ctx.fillText(ord.itemName, 34, 62);

          ctx.fillStyle = '#94A3B8';
          ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.fillText(`Precio: ${formatEuros(ord.priceCents)}  ·  Paga con: ${formatEuros(ord.paidCents)}`, 34, 82);

          // Price tag pill on right of chalkboard
          ctx.fillStyle = ord.accentHex;
          ctx.beginPath();
          ctx.roundRect(CANVAS_W - 142, 28, 110, 52, 10);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Paga con', CANVAS_W - 87, 46);
          ctx.font = '800 19px "IBM Plex Mono", monospace';
          ctx.fillText(formatEuros(ord.paidCents), CANVAS_W - 87, 70);
          ctx.restore();

          // 3. Wooden shop counter & brass coin tray
          ctx.save();
          const counterGrad = ctx.createLinearGradient(0, 214, 0, CANVAS_H);
          counterGrad.addColorStop(0, '#92400E');
          counterGrad.addColorStop(0.2, '#78350F');
          counterGrad.addColorStop(1, '#451A03');
          ctx.fillStyle = counterGrad;
          ctx.fillRect(0, 224, CANVAS_W, CANVAS_H - 224);
          ctx.fillStyle = '#B45309';
          ctx.fillRect(0, 220, CANVAS_W, 8);

          // Brass velvet coin tray
          ctx.fillStyle = '#1E293B';
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.roundRect(128, 240, 366, 122, 16);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.roundRect(136, 248, 350, 106, 11);
          ctx.fill();

          const items = trayRef.current;
          const totalInTray = items.reduce((s, it) => s + it.coin.cents, 0);

          if (items.length === 0) {
            ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
            ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Bandeja de cambio vacía · Toca monedas para añadir', 311, 304);
          } else {
            items.forEach((it) => {
              const age = Math.min(1, (nowMs - it.bornAt) / 220);
              const bounce = age < 1 ? Math.sin(age * Math.PI) * -14 : 0;
              const cx = it.dropX;
              const cy = it.dropY + bounce;

              ctx.save();
              ctx.translate(cx, cy);
              if (it.coin.kind === 'bill') {
                ctx.fillStyle = it.coin.colorHex;
                ctx.strokeStyle = '#E2E8F0';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.roundRect(-28, -16, 56, 32, 6);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = '#FFFFFF';
                ctx.font = '800 13px "IBM Plex Mono", monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(it.coin.label, 0, 1);
              } else {
                const radius = it.coin.cents >= 100 ? 21 : 18;
                ctx.fillStyle = it.coin.colorHex;
                ctx.strokeStyle = it.coin.borderHex;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(0, 0, radius, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = '#451A03';
                ctx.font = '800 11px "IBM Plex Mono", monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(it.coin.label, 0, 1);
              }
              ctx.restore();
            });
          }

          // Live total counter plate on top-right of tray
          ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(354, 198, 138, 34, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#38BDF8';
          ctx.font = '700 14px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`Total: ${formatEuros(totalInTray)}`, 423, 215);
          ctx.restore();

          // 4. Ku shopkeeper standing behind left counter
          drawKiboMini(ctx, 72, 294, 1.05, t, moodRef.current);

          updateAndDrawParticles(ctx, particlesRef.current);
          updateAndDrawFloatingTexts(ctx, popupsRef.current);
        }
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleAddCoin = (coin: MarketCoin) => {
    if (finished || tray.length >= 16) return;
    gameSfx.pour(muted);
    const col = tray.length % 6;
    const row = Math.floor(tray.length / 6) % 2;
    const dropX = 172 + col * 55 + ((tray.length * 7) % 9) - 4;
    const dropY = 278 + row * 46 + ((tray.length * 5) % 7) - 3;

    setTray((prev) => [...prev, { coin, dropX, dropY, bornAt: performance.now() }]);
    moodRef.current = 'happy';
    spawnFloatingText(popupsRef.current, dropX, dropY - 18, `+${coin.label}`, '#FDE047');
    setFeedback({
      kind: 'idle',
      text: `Has añadido ${coin.label}. Cambio actual en la bandeja: ${formatEuros(trayCents + coin.cents)}.`,
    });
  };

  const handleUndo = () => {
    if (finished || tray.length === 0) return;
    gameSfx.step(muted);
    setTray((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (finished || tray.length === 0) return;
    gameSfx.step(muted);
    setTray([]);
    setFeedback({ kind: 'idle', text: 'Bandeja vacía. ¡Vuelve a preparar el cambio!' });
  };

  const handleDeliverChange = () => {
    if (finished) return;
    const status = checkMarketChange(currentOrder, trayCents);
    if (status === 'exact') {
      gameSfx.success(muted);
      moodRef.current = 'cheer';
      spawnBurst(particlesRef.current, 310, 285, ['#FBBF24', '#34D399', '#38BDF8', '#FB7185'], 26);
      spawnFloatingText(
        popupsRef.current,
        310,
        240,
        `¡Cambio exacto ${formatEuros(currentOrder.changeCents)}!`,
        '#4ADE80'
      );

      if (orderIndex + 1 >= MARKET_ORDERS.length) {
        gameSfx.victory(muted);
        setFinished(true);
        setFeedback({
          kind: 'ok',
          text: '¡Mercado completado! Todos los clientes salieron felices con su cambio exacto.',
        });
        if (!completedReported) {
          setCompletedReported(true);
          onComplete(calculateAdventureStars(mistakes), chapter.xpReward, MARKET_ORDERS.length);
        }
      } else {
        setFeedback({
          kind: 'ok',
          text: `¡Genial! ${currentOrder.customer} recibe ${formatEuros(currentOrder.changeCents)} exactos. ¡Siguiente cliente!`,
        });
        window.setTimeout(() => {
          setOrderIndex((idx) => idx + 1);
          setTray([]);
          setShowHint(false);
          moodRef.current = 'idle';
        }, 700);
      }
    } else {
      gameSfx.gentleRetry(muted);
      moodRef.current = 'oops';
      setMistakes((m) => m + 1);
      setShowHint(true);
      const diff = Math.abs(currentOrder.changeCents - trayCents);
      setFeedback({
        kind: 'hint',
        text:
          status === 'under'
            ? `Te faltan todavía ${formatEuros(diff)} en la bandeja. Añade alguna moneda más.`
            : `Te has pasado por ${formatEuros(diff)}. Pulsa «Deshacer» o vacía la bandeja para ajustar.`,
      });
    }
  };

  const handleRestart = () => {
    setOrderIndex(0);
    setTray([]);
    setMistakes(0);
    setShowHint(false);
    setFinished(false);
    setCompletedReported(false);
    moodRef.current = 'idle';
    particlesRef.current = [];
    popupsRef.current = [];
    setFeedback({
      kind: 'idle',
      text: '¡Nuevo día en el puerto! Prepara el cambio exacto para el primer cliente.',
    });
  };

  const earnedStars = calculateAdventureStars(mistakes);

  return (
    <GameStageFrame>
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <GameHudHeader
            backLabel="Mapa de la Isla"
            eyebrow="Capítulo 5 · Tienda táctil 2D"
            eyebrowColorClass="text-[#D97706]"
            title={chapter.title}
            borderClass="border-2 border-[#EEDFC8]"
            muted={muted}
            onToggleMute={handleToggleMute}
            onBackToMap={onBackToMap}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                <span className="text-slate-700">
                  Cliente <strong>{Math.min(orderIndex + 1, MARKET_ORDERS.length)}/{MARKET_ORDERS.length}</strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="text-[#D97706] font-bold">
                  {formatEuros(trayCents)}
                </span>
                <span className="hidden sm:inline text-slate-500">
                  Ajustes: {mistakes}
                </span>
              </>
            }
          />

          {/* Main Split: 2D Canvas Stall + Interactive Register Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
            <div className="lg:col-span-7 bg-slate-900 rounded-2xl overflow-hidden border-2 border-[#EEDFC8] shadow-sm">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                className="w-full h-auto block select-none touch-none"
                aria-label="Puesto del Mercado de los Inventos con Ku y bandeja de monedas"
              />
            </div>

            <div className="lg:col-span-5 bg-white border-2 border-[#EEDFC8] rounded-2xl p-4 sm:p-5 space-y-3.5 sm:space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#D97706]">
                    {currentOrder.customer} compra · {currentOrder.itemName}
                  </div>
                  <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-sm text-slate-700 tabular-nums">
                    <span>
                      Precio: <strong className="text-slate-900">{formatEuros(currentOrder.priceCents)}</strong>
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span>
                      Entrega: <strong className="text-slate-900">{formatEuros(currentOrder.paidCents)}</strong>
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                  Truco
                </button>
              </div>

              <div className="bg-slate-900 text-white rounded-xl px-4 py-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Cambio en tu bandeja</div>
                  <div className="text-xs text-amber-300 font-medium">
                    ¿Cuánto devolver? ({formatEuros(currentOrder.paidCents)} − {formatEuros(currentOrder.priceCents)})
                  </div>
                </div>
                <div className="font-mono text-xl sm:text-2xl font-extrabold text-amber-300 tabular-nums shrink-0">
                  {formatEuros(trayCents)}
                </div>
              </div>

              {/* Coin & Bill Palette */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
                  Toca billetes o monedas para echarlos a la bandeja:
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {MARKET_DENOMINATIONS.map((coin) => (
                    <button
                      key={coin.id}
                      type="button"
                      disabled={finished}
                      onClick={() => handleAddCoin(coin)}
                      className="min-h-[46px] px-2.5 py-2.5 rounded-xl border-2 border-amber-300 bg-amber-50/70 hover:bg-amber-100 font-mono text-sm font-bold text-slate-900 border-b-[3px] border-b-amber-500 active:border-b active:translate-y-[2px] transition-all tabular-nums"
                    >
                      + {coin.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Responsive Action Row (never overflows on 360px-390px phones) */}
              <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={finished || tray.length === 0}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-xl transition-colors"
                >
                  <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Deshacer
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={finished || tray.length === 0}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-xl transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Vaciar
                </button>
                <button
                  type="button"
                  disabled={finished}
                  onClick={handleDeliverChange}
                  className="col-span-2 sm:flex-1 min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white bg-[#D97706] hover:bg-[#B45309] border-b-[3px] border-[#92400E] active:border-b-0 active:translate-y-[2px] rounded-xl transition-all whitespace-nowrap"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  Entregar cambio
                </button>
              </div>

              {showHint && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 leading-relaxed">
                  <strong>Truco de Ku:</strong> {currentOrder.hint}
                </div>
              )}

              <div
                className={`rounded-xl p-3 text-xs leading-relaxed border ${
                  feedback.kind === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : feedback.kind === 'hint'
                    ? 'bg-amber-50 border-amber-200 text-amber-950'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <strong>Ku:</strong> {feedback.text}
              </div>
            </div>
          </div>

          <GameVictoryModal
            open={finished}
            eyebrow="¡Mercado completado!"
            title={`¡${chapter.rewardTitle}!`}
            stars={earnedStars}
            xpEarned={chapter.xpReward}
            rewardTitle={chapter.rewardTitle}
            accentHex="#D97706"
            borderClass="border-amber-300"
            onRestart={handleRestart}
            onBackToMap={onBackToMap}
          />
        </>
      )}
    </GameStageFrame>
  );
}
