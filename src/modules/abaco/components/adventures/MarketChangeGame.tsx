import { useCallback, useEffect, useRef, useState } from 'react';
import { prepareHiDpiCanvas } from '../../../../campus/canvasDpr';
import {
  Check,
  Coins,
  Lightbulb,
  Trash2,
  Undo2,
} from 'lucide-react';
import {
  GameFeedback,
  GameHUD,
  GameProgress,
  GameResults,
  GameShell,
  HintPanel,
  WorldTransition,
} from '../../../../guardians/game-ui/IkasiGameKit';
import { UNIFIED_WORLD_SCENES } from '../../../../guardians/game-ui/gameThemeRegistry';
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
import type { AdventureCompletionMetrics } from '../../math/progressStore';
import { buildAdventureMetricsSummary, getCanonicalAdventureMeta } from './adventureMeta';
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
  onComplete: (
    stars: 1 | 2 | 3,
    xpEarned: number,
    solvedCount: number,
    metrics?: AdventureCompletionMetrics
  ) => void;
}

const CANVAS_W = 540;
const CANVAS_H = 384;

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
  const meta = getCanonicalAdventureMeta('mercado-inventos');
  const chapter = meta.chapter;
  const [orderIndex, setOrderIndex] = useState(0);
  const [tray, setTray] = useState<TrayItem[]>([]);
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
  const [finished, setFinished] = useState(false);
  const [completedReported, setCompletedReported] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'idle' | 'ok' | 'hint'; text: string }>({
    kind: 'idle',
    text: 'Coloca monedas y billetes en la bandeja de cobre y lino hasta clavar el cambio exacto.',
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
        const ctx = prepareHiDpiCanvas(canvas, CANVAS_W, CANVAS_H);
        if (ctx) {
          const t = nowMs / 1000;
          ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

          // 1. 2.5D sculpted wood, limestone, ceramic & copper market workshop backdrop
          if (bgImageRef.current) {
            const iw = bgImageRef.current.naturalWidth || 1024;
            const ih = bgImageRef.current.naturalHeight || 576;
            const sx = iw * 0.03;
            const sy = ih * 0.03;
            const sw = iw * 0.94;
            const sh = ih * 0.94;
            ctx.drawImage(bgImageRef.current, sx, sy, sw, sh, 0, 0, CANVAS_W, CANVAS_H);

            // Soft sunlit atmospheric warmth (no dark moody veil)
            const warmMist = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
            warmMist.addColorStop(0, 'rgba(255, 250, 240, 0.14)');
            warmMist.addColorStop(0.56, 'rgba(255, 250, 240, 0.05)');
            warmMist.addColorStop(1, 'rgba(78, 52, 34, 0.24)');
            ctx.fillStyle = warmMist;
            ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
          } else {
            const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
            grad.addColorStop(0, '#FBF5EA');
            grad.addColorStop(1, '#E6D4BC');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
          }

          const ord = orderRef.current;

          // 2. Sculpted warm limestone & brushed copper hanging order plaque
          ctx.save();
          ctx.shadowColor = 'rgba(68, 48, 30, 0.16)';
          ctx.shadowBlur = 12;
          ctx.shadowOffsetY = 4;

          const plaqueGrad = ctx.createLinearGradient(18, 16, 18, 94);
          plaqueGrad.addColorStop(0, 'rgba(255, 253, 248, 0.96)');
          plaqueGrad.addColorStop(1, 'rgba(247, 240, 229, 0.94)');
          ctx.fillStyle = plaqueGrad;
          ctx.strokeStyle = '#C69A6B';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(18, 16, CANVAS_W - 36, 78, 16);
          ctx.fill();
          ctx.stroke();
          ctx.shadowColor = 'transparent';

          // Subtle copper top pin accents
          ctx.fillStyle = '#B87333';
          ctx.beginPath();
          ctx.arc(32, 26, 2.6, 0, Math.PI * 2);
          ctx.arc(CANVAS_W - 32, 26, 2.6, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#9A5B25';
          ctx.font = '700 11.5px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(`Encargo ${ord.orderNumber}/5 · ${ord.customer}`, 42, 38);

          ctx.fillStyle = '#2B2435';
          ctx.font = '800 17px "Bricolage Grotesque", system-ui, sans-serif';
          ctx.fillText(ord.itemName, 42, 60);

          ctx.fillStyle = '#57534E';
          ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.fillText(
            `Precio: ${formatEuros(ord.priceCents)}  ·  Entrega: ${formatEuros(ord.paidCents)}`,
            42,
            80
          );

          // Warm slate-violet mineral tag on the right of the plaque
          const tagGrad = ctx.createLinearGradient(CANVAS_W - 144, 28, CANVAS_W - 144, 80);
          tagGrad.addColorStop(0, '#58527A');
          tagGrad.addColorStop(1, '#443E63');
          ctx.fillStyle = tagGrad;
          ctx.beginPath();
          ctx.roundRect(CANVAS_W - 146, 28, 114, 52, 12);
          ctx.fill();
          ctx.fillStyle = '#E6E2F5';
          ctx.font = '700 10.5px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Paga con', CANVAS_W - 89, 46);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '800 18px "IBM Plex Mono", monospace';
          ctx.fillText(formatEuros(ord.paidCents), CANVAS_W - 89, 69);
          ctx.restore();

          // 3. Satin walnut shop counter & brushed copper / linen coin tray
          ctx.save();
          const counterGrad = ctx.createLinearGradient(0, 224, 0, CANVAS_H);
          counterGrad.addColorStop(0, '#A9784E');
          counterGrad.addColorStop(0.18, '#8E623D');
          counterGrad.addColorStop(1, '#684428');
          ctx.fillStyle = counterGrad;
          ctx.fillRect(0, 228, CANVAS_W, CANVAS_H - 228);

          // Chamfered warm oak counter lip
          ctx.fillStyle = '#C99B70';
          ctx.fillRect(0, 224, CANVAS_W, 6);
          ctx.fillStyle = 'rgba(255, 248, 236, 0.35)';
          ctx.fillRect(0, 224, CANVAS_W, 2);

          // Brushed copper tray frame with warm cream linen interior
          ctx.shadowColor = 'rgba(52, 34, 18, 0.24)';
          ctx.shadowBlur = 10;
          ctx.shadowOffsetY = 4;
          const trayFrameGrad = ctx.createLinearGradient(132, 244, 132, 366);
          trayFrameGrad.addColorStop(0, '#D49B6A');
          trayFrameGrad.addColorStop(1, '#A86B3D');
          ctx.fillStyle = trayFrameGrad;
          ctx.beginPath();
          ctx.roundRect(132, 244, 384, 122, 18);
          ctx.fill();
          ctx.shadowColor = 'transparent';

          // Warm woven linen inner dish
          const linenGrad = ctx.createLinearGradient(140, 252, 140, 358);
          linenGrad.addColorStop(0, '#FAF5EC');
          linenGrad.addColorStop(1, '#EFE5D5');
          ctx.fillStyle = linenGrad;
          ctx.strokeStyle = 'rgba(138, 93, 55, 0.26)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(140, 252, 368, 106, 12);
          ctx.fill();
          ctx.stroke();

          const items = trayRef.current;
          const totalInTray = items.reduce((s, it) => s + it.coin.cents, 0);

          if (items.length === 0) {
            ctx.fillStyle = '#78716C';
            ctx.font = '600 13.5px "Plus Jakarta Sans", system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Bandeja de lino y cobre · Toca monedas para añadir', 324, 308);
          } else {
            items.forEach((it) => {
              const age = Math.min(1, (nowMs - it.bornAt) / 220);
              const bounce = age < 1 ? Math.sin(age * Math.PI) * -12 : 0;
              const cx = it.dropX;
              const cy = it.dropY + bounce;

              ctx.save();
              ctx.translate(cx, cy);
              ctx.shadowColor = 'rgba(58, 42, 24, 0.2)';
              ctx.shadowBlur = 5;
              ctx.shadowOffsetY = 3;

              if (it.coin.kind === 'bill') {
                ctx.fillStyle = it.coin.colorHex;
                ctx.strokeStyle = '#FFFDF9';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.roundRect(-28, -16, 56, 32, 7);
                ctx.fill();
                ctx.stroke();
                ctx.shadowColor = 'transparent';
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
                ctx.shadowColor = 'transparent';
                ctx.fillStyle = '#3F2712';
                ctx.font = '800 11px "IBM Plex Mono", monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(it.coin.label, 0, 1);
              }
              ctx.restore();
            });
          }

          // Warm ceramic live total plaque on top-right of tray (no neon cyan)
          ctx.shadowColor = 'rgba(58, 42, 24, 0.16)';
          ctx.shadowBlur = 8;
          ctx.shadowOffsetY = 2;
          ctx.fillStyle = '#FFFDF9';
          ctx.strokeStyle = '#C69A6B';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(364, 202, 150, 34, 11);
          ctx.fill();
          ctx.stroke();
          ctx.shadowColor = 'transparent';
          ctx.fillStyle = '#4B456B';
          ctx.font = '800 13.5px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`Total: ${formatEuros(totalInTray)}`, 439, 219);
          ctx.restore();

          // 4. Ku standing naturally behind left wooden counter
          drawKiboMini(ctx, 74, 300, 1.06, t, moodRef.current);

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
    const dropX = 178 + col * 57 + ((tray.length * 7) % 9) - 4;
    const dropY = 282 + row * 46 + ((tray.length * 5) % 7) - 3;

    setTray((prev) => [...prev, { coin, dropX, dropY, bornAt: performance.now() }]);
    moodRef.current = 'happy';
    spawnFloatingText(popupsRef.current, dropX, dropY - 18, `+${coin.label}`, '#B4691E');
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
    setFeedback({ kind: 'idle', text: 'Bandeja vacía. Vuelve a preparar el cambio exacto.' });
  };

  const handleDeliverChange = () => {
    if (finished) return;
    const status = checkMarketChange(currentOrder, trayCents);
    if (status === 'exact') {
      gameSfx.success(muted);
      moodRef.current = 'cheer';
      spawnBurst(particlesRef.current, 324, 290, ['#D49B6A', '#6D6594', '#3E8E63', '#E7B96F'], 26);
      spawnFloatingText(
        popupsRef.current,
        324,
        242,
        `¡Cambio exacto ${formatEuros(currentOrder.changeCents)}!`,
        '#2E6F4E'
      );

      if (orderIndex + 1 >= MARKET_ORDERS.length) {
        gameSfx.victory(muted);
        setFinished(true);
        setFeedback({
          kind: 'ok',
          text: '¡Comercio completado! Todos los clientes salieron felices con su cambio exacto.',
        });
        if (!completedReported) {
          setCompletedReported(true);
          const stars = calculateAdventureStars(mistakes);
          const summary = buildAdventureMetricsSummary({
            chapterId: 'mercado-inventos',
            challengesCompleted: MARKET_ORDERS.length,
            totalChallenges: MARKET_ORDERS.length,
            mistakes,
            hintsUsed,
            stars,
          });
          onComplete(stars, chapter.xpReward, MARKET_ORDERS.length, summary.metrics);
        }
      } else {
        setFeedback({
          kind: 'ok',
          text: `¡Exacto! ${currentOrder.customer} recibe ${formatEuros(currentOrder.changeCents)}. Siguiente encargo.`,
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
    setHintsUsed(0);
    setShowHint(false);
    setFinished(false);
    setCompletedReported(false);
    moodRef.current = 'idle';
    particlesRef.current = [];
    popupsRef.current = [];
    setFeedback({
      kind: 'idle',
      text: '¡Nuevo turno en el comercio del valle! Prepara el cambio exacto para el primer cliente.',
    });
  };

  const earnedStars = calculateAdventureStars(mistakes);
  const victorySummary = buildAdventureMetricsSummary({
    chapterId: 'mercado-inventos',
    challengesCompleted: MARKET_ORDERS.length,
    totalChallenges: MARKET_ORDERS.length,
    mistakes,
    hintsUsed,
    stars: earnedStars,
  });

  return (
    <GameShell guardian="ku">
      {({ isFocusMode, toggleFocusMode }) => (
        <>
          <WorldTransition
            guardian="ku"
            regionName={meta.regionName}
            activityTitle={chapter.title}
            sceneSrc={UNIFIED_WORLD_SCENES.kuMarketStage}
          />

          <GameHUD
            guardian="ku"
            backLabel={meta.backLabel}
            eyebrow={meta.eyebrow}
            title={chapter.title}
            muted={muted}
            onToggleMute={handleToggleMute}
            onBack={onBackToMap}
            isFocusMode={isFocusMode}
            onToggleFocusMode={toggleFocusMode}
            statsSlot={
              <>
                <span className="text-slate-700">
                  Encargo <strong>{Math.min(orderIndex + 1, MARKET_ORDERS.length)}/{MARKET_ORDERS.length}</strong>
                </span>
                <span aria-hidden="true" className="text-stone-300">·</span>
                <span className="font-bold text-[#9A5B25]">
                  {formatEuros(trayCents)}
                </span>
                <span className="hidden sm:inline text-slate-500">
                  Ajustes: {mistakes}
                </span>
              </>
            }
          />

          <GameProgress
            guardian="ku"
            current={finished ? MARKET_ORDERS.length : orderIndex}
            total={MARKET_ORDERS.length}
            label="Encargos entregados"
          />

          {/* Main Split: 2.5D Artisanal Market Canvas + Warm Limestone & Copper Register */}
          <div className="ku-controls-first grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
            <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[#DCD4C6] bg-[#F7F1E7] shadow-sm">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                className="w-full h-auto block select-none touch-none"
                aria-label="Comercio de madera, piedra y cobre del Mercado de los Inventos con Ku y bandeja de monedas"
              />
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-[#DCD9EA] bg-[#FFFDF9] p-4 sm:p-5 space-y-3.5 shadow-2xs">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#9A5B25]">
                    {currentOrder.customer} compra · {currentOrder.itemName}
                  </div>
                  <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-sm text-slate-700 tabular-nums">
                    <span>
                      Precio: <strong className="text-slate-900">{formatEuros(currentOrder.priceCents)}</strong>
                    </span>
                    <span aria-hidden="true" className="text-stone-300">·</span>
                    <span>
                      Entrega: <strong className="text-slate-900">{formatEuros(currentOrder.paidCents)}</strong>
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowHint((h) => {
                      if (!h) setHintsUsed((c) => c + 1);
                      return !h;
                    });
                  }}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 text-xs font-bold text-[#4B456B] bg-[#F0EFF6] hover:bg-[#E4E1F0] border border-[#DCD9EA] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                  Pista
                </button>
              </div>

              {/* Warm Ceramic & Slate-Violet Balance Plaque (replaces dark slate-900 box) */}
              <div className="rounded-xl border border-[#DFD2BE] bg-[#FAF4EA] px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-[#7E6A52]">
                    Cambio en tu bandeja
                  </div>
                  <div className="text-xs font-medium text-slate-700 mt-0.5">
                    ¿Cuánto devolver? ({formatEuros(currentOrder.paidCents)} − {formatEuros(currentOrder.priceCents)})
                  </div>
                </div>
                <div className="font-mono text-xl sm:text-2xl font-extrabold text-[#4B456B] tabular-nums shrink-0">
                  {formatEuros(trayCents)}
                </div>
              </div>

              {/* Tactile Copper & Ceramic Coin Palette */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-[#B4691E]" aria-hidden="true" />
                  Toca billetes o monedas para echarlos a la bandeja:
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {MARKET_DENOMINATIONS.map((coin) => (
                    <button
                      key={coin.id}
                      type="button"
                      disabled={finished}
                      onClick={() => handleAddCoin(coin)}
                      className="min-h-[46px] px-2.5 py-2.5 rounded-xl border border-[#D8C5A8] bg-[#FBF6EE] hover:bg-[#F3E8D7] hover:border-[#B47B44] font-mono text-sm font-bold text-slate-900 border-b-[3px] border-b-[#C69A6B] active:border-b active:translate-y-[1px] transition-all tabular-nums cursor-pointer"
                    >
                      + {coin.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Controls */}
              <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={finished || tray.length === 0}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold text-slate-700 bg-stone-100 hover:bg-stone-200 border border-stone-200 disabled:opacity-40 rounded-xl transition-colors cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Deshacer
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={finished || tray.length === 0}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold text-slate-700 bg-stone-100 hover:bg-stone-200 border border-stone-200 disabled:opacity-40 rounded-xl transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Vaciar
                </button>
                <button
                  type="button"
                  disabled={finished}
                  onClick={handleDeliverChange}
                  className="col-span-2 sm:flex-1 min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white bg-[#58527A] hover:bg-[#484266] border-b-[3px] border-[#373250] active:border-b-0 active:translate-y-[1px] rounded-xl transition-all whitespace-nowrap cursor-pointer"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  Entregar cambio
                </button>
              </div>

              <HintPanel
                guardian="ku"
                open={showHint}
                title="Truco de Ku"
                hint={currentOrder.hint}
              />

              <GameFeedback
                guardian="ku"
                kind={feedback.kind === 'ok' ? 'success' : feedback.kind === 'hint' ? 'retry' : 'info'}
                text={feedback.text}
              />
            </div>
          </div>

          <GameResults
            guardian="ku"
            open={finished}
            eyebrow={`${meta.stepBadge} · ${meta.regionName}`}
            title={`¡${chapter.rewardTitle}!`}
            subtitle="Has calculado todos los cambios exactos en El valle de los números."
            stars={earnedStars}
            xpEarned={chapter.xpReward}
            rewardTitle={chapter.rewardTitle}
            challengesSummary={victorySummary.challengesSummary}
            accuracySummary={victorySummary.accuracySummary}
            guardianMessage={victorySummary.guardianMessage}
            onRestart={handleRestart}
            onBack={onBackToMap}
            backLabel={meta.backLabel}
          />
        </>
      )}
    </GameShell>
  );
}
