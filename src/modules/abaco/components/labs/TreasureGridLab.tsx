import { useMemo, useState } from 'react';
import { CheckCircle2, Compass, Minus, Plus, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { computeStatsSummary, getTreasureRadarHint } from '../../math/labHelpers';

type LabTab = 'tesoro' | 'estadistica';
type GridMode = 'explorador' | 'completo';

interface TreasureMission {
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  targetX: number;
  targetY: number;
  clueMode: 'direct' | 'steps';
}

function generateTreasureMission(mode: GridMode): TreasureMission {
  const min = mode === 'explorador' ? 1 : -3;
  const max = mode === 'explorador' ? 7 : 3;
  const rand = (lo: number, hi: number) => Math.floor(Math.random() * (hi - lo + 1)) + lo;

  const clueMode = Math.random() < 0.5 ? 'direct' : 'steps';
  if (clueMode === 'direct') {
    const tx = rand(min, max);
    const ty = rand(min, max);
    return { startX: 0, startY: 0, dx: tx, dy: ty, targetX: tx, targetY: ty, clueMode };
  }

  const sx = rand(min, mode === 'explorador' ? 4 : 1);
  const sy = rand(min, mode === 'explorador' ? 4 : 1);
  const dx = rand(1, 3);
  const dy = rand(1, 3);
  return {
    startX: sx,
    startY: sy,
    dx,
    dy,
    targetX: Math.min(max, sx + dx),
    targetY: Math.min(max, sy + dy),
    clueMode,
  };
}

interface StatsChallenge {
  id: string;
  prompt: string;
  check: (summary: ReturnType<typeof computeStatsSummary>) => boolean;
}

const STATS_CHALLENGES: StatsChallenge[] = [
  {
    id: 'mean-8',
    prompt: 'Ajusta las 5 torres para que la MEDIA exacta sea 8 (pista: la suma debe ser 40).',
    check: (s) => s.mean === 8,
  },
  {
    id: 'median-9',
    prompt: 'Consigue que la MEDIANA sea 9 y el RANGO sea exactamente 6.',
    check: (s) => s.median === 9 && s.range === 6,
  },
  {
    id: 'mode-10',
    prompt: 'Haz que la MODA única sea 10 y que la MEDIA quede por debajo de 9.',
    check: (s) => s.modes.length === 1 && s.modes[0] === 10 && s.mean < 9,
  },
];

export function TreasureGridLab() {
  const [tab, setTab] = useState<LabTab>('tesoro');

  // Tab 1: Treasure Map state
  const [gridMode, setGridMode] = useState<GridMode>('explorador');
  const [mission, setMission] = useState<TreasureMission>(() => ({
    startX: 2,
    startY: 1,
    dx: 3,
    dy: 4,
    targetX: 5,
    targetY: 5,
    clueMode: 'steps',
  }));
  const [lastGuess, setLastGuess] = useState<{ x: number; y: number } | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [foundCount, setFoundCount] = useState(0);
  const [isFound, setIsFound] = useState(false);

  // Tab 2: Live Statistics state
  const [towers, setTowers] = useState<number[]>([4, 7, 10, 6, 8]);
  const [challengeIdx, setChallengeIdx] = useState(0);

  const coordsRange = gridMode === 'explorador' ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  const minC = coordsRange[0];
  const maxC = coordsRange[coordsRange.length - 1];
  const span = maxC - minC;

  const radar = useMemo(() => {
    if (!lastGuess) return null;
    return getTreasureRadarHint(lastGuess.x, lastGuess.y, mission.targetX, mission.targetY);
  }, [lastGuess, mission]);

  const stats = useMemo(() => computeStatsSummary(towers), [towers]);
  const activeChallenge = STATS_CHALLENGES[challengeIdx];
  const challengeSolved = activeChallenge.check(stats);

  const handleGridModeChange = (nextMode: GridMode) => {
    setGridMode(nextMode);
    setMission(generateTreasureMission(nextMode));
    setLastGuess(null);
    setAttempts(0);
    setIsFound(false);
  };

  const handleDig = (x: number, y: number) => {
    if (isFound) return;
    setLastGuess({ x, y });
    setAttempts((a) => a + 1);
    if (x === mission.targetX && y === mission.targetY) {
      setIsFound(true);
      setFoundCount((c) => c + 1);
    }
  };

  const handleNextTreasure = () => {
    setMission(generateTreasureMission(gridMode));
    setLastGuess(null);
    setAttempts(0);
    setIsFound(false);
  };

  const updateTower = (index: number, nextVal: number) => {
    const clamped = Math.max(1, Math.min(16, nextVal));
    setTowers((prev) => prev.map((v, i) => (i === index ? clamped : v)));
  };

  // SVG coordinate projection for Treasure Grid
  const svgSize = 360;
  const pad = 34;
  const inner = svgSize - pad * 2;
  const toSvgX = (x: number) => pad + ((x - minC) / span) * inner;
  const toSvgY = (y: number) => pad + ((maxC - y) / span) * inner;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div
          role="tablist"
          aria-label="Modos de Mapa del Tesoro y Estadística"
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'tesoro'}
            onClick={() => setTab('tesoro')}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
              tab === 'tesoro' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Caza del Tesoro (x, y)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'estadistica'}
            onClick={() => setTab('estadistica')}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
              tab === 'estadistica' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Taller de Estadística en Vivo
          </button>
        </div>

        <div className="text-xs font-mono text-slate-500 tabular-nums">
          {tab === 'tesoro'
            ? `Cofres hallados: ${foundCount} · Intentos: ${attempts}`
            : `Media: ${stats.mean} · Mediana: ${stats.median} · Rango: ${stats.range}`}
        </div>
      </div>

      {/* TAB 1: Interactive Coordinate Treasure Hunt */}
      {tab === 'tesoro' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Interactive SVG Map */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-semibold text-slate-900">
                Haz clic en una intersección del mapa para excavar
              </div>
              <div className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => handleGridModeChange('explorador')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    gridMode === 'explorador' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600'
                  }`}
                >
                  8–10 años (0 a 8)
                </button>
                <button
                  type="button"
                  onClick={() => handleGridModeChange('completo')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    gridMode === 'completo' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600'
                  }`}
                >
                  11–13 años (−4 a +4)
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex justify-center">
              <svg
                viewBox={`0 0 ${svgSize} ${svgSize}`}
                className="w-full max-w-[400px] h-auto select-none"
                role="img"
                aria-label="Mapa interactivo de coordenadas del tesoro"
              >
                <rect x={pad} y={pad} width={inner} height={inner} rx={6} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.5} />

                {/* Grid lines */}
                {coordsRange.map((val) => {
                  const isZero = val === 0;
                  const gx = toSvgX(val);
                  const gy = toSvgY(val);
                  return (
                    <g key={`grid-${val}`}>
                      <line
                        x1={gx}
                        y1={pad}
                        x2={gx}
                        y2={pad + inner}
                        stroke={isZero ? '#334155' : '#E2E8F0'}
                        strokeWidth={isZero ? 2 : 1}
                      />
                      <line
                        x1={pad}
                        y1={gy}
                        x2={pad + inner}
                        y2={gy}
                        stroke={isZero ? '#334155' : '#E2E8F0'}
                        strokeWidth={isZero ? 2 : 1}
                      />
                      <text
                        x={gx}
                        y={pad + inner + 16}
                        textAnchor="middle"
                        fontSize={10}
                        fontFamily="IBM Plex Mono, monospace"
                        fontWeight={isZero ? 700 : 500}
                        fill="#475569"
                      >
                        {val}
                      </text>
                      <text
                        x={pad - 12}
                        y={gy + 3.5}
                        textAnchor="end"
                        fontSize={10}
                        fontFamily="IBM Plex Mono, monospace"
                        fontWeight={isZero ? 700 : 500}
                        fill="#475569"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Axis labels */}
                <text x={pad + inner + 12} y={toSvgY(0) + 4} fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#1D4ED8">
                  X
                </text>
                <text x={toSvgX(0) - 4} y={pad - 10} fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#047857">
                  Y
                </text>

                {/* Start marker for step missions */}
                {mission.clueMode === 'steps' && (
                  <g>
                    <circle
                      cx={toSvgX(mission.startX)}
                      cy={toSvgY(mission.startY)}
                      r={7}
                      fill="#0F172A"
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    />
                    <text
                      x={toSvgX(mission.startX) + 10}
                      y={toSvgY(mission.startY) - 8}
                      fontSize={10}
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight={700}
                      fill="#0F172A"
                    >
                      Inicio ({mission.startX},{mission.startY})
                    </text>
                  </g>
                )}

                {/* Dotted guides for last guess */}
                {lastGuess && (
                  <g>
                    <line
                      x1={toSvgX(lastGuess.x)}
                      y1={toSvgY(0)}
                      x2={toSvgX(lastGuess.x)}
                      y2={toSvgY(lastGuess.y)}
                      stroke="#2563EB"
                      strokeWidth={1.6}
                      strokeDasharray="4 3"
                    />
                    <line
                      x1={toSvgX(0)}
                      y1={toSvgY(lastGuess.y)}
                      x2={toSvgX(lastGuess.x)}
                      y2={toSvgY(lastGuess.y)}
                      stroke="#059669"
                      strokeWidth={1.6}
                      strokeDasharray="4 3"
                    />
                  </g>
                )}

                {/* Clickable grid intersections */}
                {coordsRange.map((x) =>
                  coordsRange.map((y) => {
                    const cx = toSvgX(x);
                    const cy = toSvgY(y);
                    const isGuessed = lastGuess?.x === x && lastGuess?.y === y;
                    const isTreasureRevealed = isFound && x === mission.targetX && y === mission.targetY;
                    return (
                      <g
                        key={`pt-${x}-${y}`}
                        role="button"
                        tabIndex={0}
                        aria-label={`Excavar en coordenada (${x}, ${y})`}
                        onClick={() => handleDig(x, y)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleDig(x, y);
                          }
                        }}
                        className="cursor-pointer group"
                      >
                        <circle cx={cx} cy={cy} r={13} fill="transparent" />
                        {isTreasureRevealed ? (
                          <circle cx={cx} cy={cy} r={9} fill="#D97706" stroke="#FFFFFF" strokeWidth={2.5} />
                        ) : isGuessed ? (
                          <circle cx={cx} cy={cy} r={7} fill="#2563EB" stroke="#FFFFFF" strokeWidth={2} />
                        ) : (
                          <circle
                            cx={cx}
                            cy={cy}
                            r={3.2}
                            fill="#94A3B8"
                            className="group-hover:fill-[#2563EB] transition-colors"
                          />
                        )}
                      </g>
                    );
                  })
                )}
              </svg>
            </div>
          </div>

          {/* Right Mission & Radar Deck */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  Misión del Capitán
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-amber-700 tabular-nums">
                  <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                  {foundCount} {foundCount === 1 ? 'cofre' : 'cofres'}
                </span>
              </div>

              {mission.clueMode === 'direct' ? (
                <p className="text-base font-bold text-slate-900 leading-snug">
                  Encuentra el cofre enterrado exactamente en{' '}
                  <span className="font-mono text-[#2563EB]">
                    ({mission.targetX}, {mission.targetY})
                  </span>
                </p>
              ) : (
                <p className="text-base font-bold text-slate-900 leading-snug">
                  Sal desde{' '}
                  <span className="font-mono text-slate-700">
                    ({mission.startX}, {mission.startY})
                  </span>
                  , camina <span className="font-mono text-[#2563EB]">+{mission.dx} Este (derecha)</span> y sube{' '}
                  <span className="font-mono text-[#047857]">+{mission.dy} Norte (arriba)</span>.
                </p>
              )}

              <p className="text-xs text-slate-600 leading-relaxed">
                Regla infalible: el primer número (<strong className="text-[#1D4ED8]">X</strong>) es el pasillo horizontal; el segundo (<strong className="text-[#047857]">Y</strong>) es el ascensor vertical.
              </p>
            </div>

            {/* Live Radar Feedback */}
            {radar ? (
              <div
                className={`rounded-xl p-4 border space-y-2 ${
                  radar.found
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-amber-50/70 border-amber-200 text-amber-950'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-bold">
                  {radar.found ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    Última excavación: ({lastGuess?.x}, {lastGuess?.y})
                  </span>
                </div>
                <p className="text-xs leading-relaxed">{radar.message}</p>
                {radar.found && (
                  <button
                    type="button"
                    onClick={handleNextTreasure}
                    className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                  >
                    Buscar nuevo tesoro
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 leading-relaxed">
                Toca cualquier punto gris de la cuadrícula para excavar. Si no aciertas a la primera, el radar te dirá si estás caliente o frío.
              </div>
            )}

            <button
              type="button"
              onClick={handleNextTreasure}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Generar otro mapa
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: Live Interactive Statistics Sandbox */}
      {tab === 'estadistica' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Visual Towers + Mean Balance Line */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-900">Torres de puntuación del equipo</span>
                <span className="font-mono text-[#2563EB] font-semibold tabular-nums">
                  Línea azul = Media ({stats.mean})
                </span>
              </div>

              <svg
                viewBox="0 0 460 220"
                className="w-full h-auto"
                role="img"
                aria-label={`Gráfico interactivo con torres ${towers.join(', ')} y media ${stats.mean}`}
              >
                {/* Reference horizontal grid */}
                {[4, 8, 12, 16].map((mark) => {
                  const y = 186 - (mark / 16) * 156;
                  return (
                    <g key={mark}>
                      <line x1={38} y1={y} x2={440} y2={y} stroke="#E2E8F0" strokeWidth={1} />
                      <text x={30} y={y + 4} textAnchor="end" fontSize={10} fontFamily="IBM Plex Mono, monospace" fill="#64748B">
                        {mark}
                      </text>
                    </g>
                  );
                })}
                <line x1={38} y1={186} x2={440} y2={186} stroke="#334155" strokeWidth={2} />

                {/* Towers */}
                {towers.map((val, idx) => {
                  const x = 64 + idx * 76;
                  const h = (val / 16) * 156;
                  const y = 186 - h;
                  const isMode = stats.modes.includes(val);
                  return (
                    <g key={`tower-${idx}`}>
                      <rect
                        x={x}
                        y={y}
                        width={48}
                        height={h}
                        rx={6}
                        fill={isMode ? '#D97706' : '#059669'}
                        fillOpacity={0.82}
                      />
                      <text
                        x={x + 24}
                        y={y - 6}
                        textAnchor="middle"
                        fontSize={12}
                        fontFamily="IBM Plex Mono, monospace"
                        fontWeight={700}
                        fill="#0F172A"
                      >
                        {val}
                      </text>
                      <text
                        x={x + 24}
                        y={206}
                        textAnchor="middle"
                        fontSize={11}
                        fontFamily="Plus Jakarta Sans, sans-serif"
                        fontWeight={600}
                        fill="#475569"
                      >
                        Torre {idx + 1}
                      </text>
                    </g>
                  );
                })}

                {/* Mean balance dashed line */}
                {(() => {
                  const meanY = 186 - (stats.mean / 16) * 156;
                  return (
                    <g>
                      <line
                        x1={38}
                        y1={meanY}
                        x2={440}
                        y2={meanY}
                        stroke="#2563EB"
                        strokeWidth={2.5}
                        strokeDasharray="6 4"
                      />
                      <rect x={368} y={meanY - 12} width={72} height={20} rx={5} fill="#2563EB" />
                      <text
                        x={404}
                        y={meanY + 2}
                        textAnchor="middle"
                        fontSize={10}
                        fontFamily="IBM Plex Mono, monospace"
                        fontWeight={700}
                        fill="#FFFFFF"
                      >
                        Media {stats.mean}
                      </text>
                    </g>
                  );
                })()}
              </svg>

              {/* Sorted strip to visualize median */}
              <div className="pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-600 font-medium">Ordenados de menor a mayor (el centro es la Mediana):</span>
                <div className="flex items-center gap-1.5 font-mono tabular-nums">
                  {stats.sorted.map((v, i) => (
                    <span
                      key={`sort-${i}`}
                      className={`px-2 py-0.5 rounded-md font-bold ${
                        i === 2
                          ? 'bg-emerald-700 text-white'
                          : 'bg-white border border-slate-200 text-slate-700'
                      }`}
                    >
                      {v}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Controls for all 5 towers */}
            <div className="grid grid-cols-5 gap-2">
              {towers.map((val, idx) => (
                <div key={`ctrl-${idx}`} className="rounded-xl border border-slate-200 bg-white p-2.5 text-center space-y-2">
                  <div className="text-[11px] font-medium text-slate-500">Torre {idx + 1}</div>
                  <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">{val}</div>
                  <div className="flex items-center justify-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateTower(idx, val - 1)}
                      aria-label={`Bajar Torre ${idx + 1}`}
                      className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateTower(idx, val + 1)}
                      aria-label={`Subir Torre ${idx + 1}`}
                      className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Live Metrics & Mission Deck */}
          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-blue-50/70 border border-blue-200 p-4 space-y-1">
                <div className="text-xs font-medium text-[#1D4ED8]">Media (promedio)</div>
                <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">{stats.mean}</div>
                <div className="text-[11px] font-mono text-slate-600 tabular-nums">
                  Suma {stats.sum} ÷ 5
                </div>
              </div>
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-1">
                <div className="text-xs font-medium text-emerald-800">Mediana (centro)</div>
                <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">{stats.median}</div>
                <div className="text-[11px] text-slate-600">Posición 3 de 5</div>
              </div>
              <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-4 space-y-1">
                <div className="text-xs font-medium text-amber-800">Moda (más repetida)</div>
                <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {stats.modes.length > 0 ? stats.modes.join(', ') : 'Sin moda'}
                </div>
                <div className="text-[11px] text-slate-600">Valor más frecuente</div>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1">
                <div className="text-xs font-medium text-slate-600">Rango (amplitud)</div>
                <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">{stats.range}</div>
                <div className="text-[11px] font-mono text-slate-600 tabular-nums">
                  {stats.max} − {stats.min}
                </div>
              </div>
            </div>

            {/* Interactive Challenge Box */}
            <div
              className={`rounded-xl border p-5 space-y-3 ${
                challengeSolved ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-900">
                  Reto estadístico {challengeIdx + 1} de {STATS_CHALLENGES.length}
                </span>
                {challengeSolved && (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ¡Conseguido!
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{activeChallenge.prompt}</p>
              <button
                type="button"
                onClick={() => setChallengeIdx((i) => (i + 1) % STATS_CHALLENGES.length)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Siguiente reto
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
