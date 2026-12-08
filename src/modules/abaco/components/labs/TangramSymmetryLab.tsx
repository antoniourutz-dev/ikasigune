import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

type Mode = 'simetria' | 'tangram';

interface Point {
  x: number;
  y: number;
}

const BASE_SHAPE: Point[] = [
  { x: 1, y: 1 },
  { x: 4, y: 1 },
  { x: 4, y: 2 },
  { x: 2, y: 2 },
  { x: 2, y: 4 },
  { x: 1, y: 4 },
];

type TangramPreset = 'cuadrado' | 'casa' | 'cohete' | 'pez';

interface TangramPiece {
  id: string;
  name: string;
  area: number;
  color: string;
  points: Record<TangramPreset, string>;
}

const TANGRAM_PIECES: TangramPiece[] = [
  {
    id: 'tg1',
    name: 'Triángulo grande A',
    area: 4,
    color: '#2563EB',
    points: {
      cuadrado: '40,40 200,40 120,120',
      casa: '60,110 140,30 220,110',
      cohete: '120,25 170,95 70,95',
      pez: '65,110 145,50 145,170',
    },
  },
  {
    id: 'tg2',
    name: 'Triángulo grande B',
    area: 4,
    color: '#059669',
    points: {
      cuadrado: '40,40 120,120 40,200',
      casa: '75,110 155,110 75,190',
      cohete: '70,95 170,95 120,165',
      pez: '145,50 205,110 145,170',
    },
  },
  {
    id: 'tg3',
    name: 'Triángulo mediano',
    area: 2,
    color: '#D97706',
    points: {
      cuadrado: '200,120 200,200 120,200',
      casa: '155,110 205,110 205,160',
      cohete: '70,130 70,190 35,190',
      pez: '205,110 245,75 245,145',
    },
  },
  {
    id: 'tg4',
    name: 'Cuadrado',
    area: 2,
    color: '#7C3AED',
    points: {
      cuadrado: '120,120 160,80 200,120 160,160',
      casa: '155,160 205,160 205,190 155,190',
      cohete: '95,165 145,165 145,195 95,195',
      pez: '110,90 145,90 145,125 110,125',
    },
  },
  {
    id: 'tg5',
    name: 'Romboide',
    area: 2,
    color: '#0891B2',
    points: {
      cuadrado: '40,200 80,160 160,160 120,200',
      casa: '75,190 155,190 155,150 115,150',
      cohete: '170,130 205,190 170,190 145,155',
      pez: '95,150 145,150 130,185 80,185',
    },
  },
  {
    id: 'tg6',
    name: 'Triángulo pequeño A',
    area: 1,
    color: '#DC2626',
    points: {
      cuadrado: '200,40 200,120 160,80',
      casa: '165,45 190,45 190,80',
      cohete: '95,195 120,215 70,215',
      pez: '110,55 145,55 145,90',
    },
  },
  {
    id: 'tg7',
    name: 'Triángulo pequeño B',
    area: 1,
    color: '#EA580C',
    points: {
      cuadrado: '120,120 160,160 80,160',
      casa: '75,110 115,150 75,150',
      cohete: '145,195 170,215 120,215',
      pez: '245,75 265,65 245,110',
    },
  },
];

function transformPoint(
  p: Point,
  dx: number,
  dy: number,
  rotDeg: number,
  reflectY: boolean,
  reflectX: boolean
): Point {
  let x = p.x;
  let y = p.y;

  // Rotation around origin (multiples of 90°)
  const r = ((rotDeg % 360) + 360) % 360;
  if (r === 90) {
    [x, y] = [-y, x];
  } else if (r === 180) {
    [x, y] = [-x, -y];
  } else if (r === 270) {
    [x, y] = [y, -x];
  }

  if (reflectY) x = -x;
  if (reflectX) y = -y;

  return { x: x + dx, y: y + dy };
}

export function TangramSymmetryLab() {
  const [mode, setMode] = useState<Mode>('simetria');
  const [dx, setDx] = useState(0);
  const [dy, setDy] = useState(0);
  const [rotDeg, setRotDeg] = useState(0);
  const [reflectY, setReflectY] = useState(true);
  const [reflectX, setReflectX] = useState(false);

  const [tangramPreset, setTangramPreset] = useState<TangramPreset>('cuadrado');
  const [selectedPieceId, setSelectedPieceId] = useState<string>('tg1');

  const transformed = BASE_SHAPE.map((p) =>
    transformPoint(p, dx, dy, rotDeg, reflectY, reflectX)
  );

  // Map math coords [-6..6] to SVG [20..280]
  const toSvg = (val: number, invert = false) => {
    const norm = (val + 6) / 12;
    return invert ? 280 - norm * 260 : 20 + norm * 260;
  };

  const toPolyStr = (pts: Point[]) =>
    pts.map((p) => `${toSvg(p.x).toFixed(1)},${toSvg(p.y, true).toFixed(1)}`).join(' ');

  const selectedPiece = TANGRAM_PIECES.find((p) => p.id === selectedPieceId) ?? TANGRAM_PIECES[0];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Modo de geometría y transformaciones"
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'simetria'}
            onClick={() => setMode('simetria')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap ${
              mode === 'simetria'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Simetrías y Transformaciones
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'tangram'}
            onClick={() => setMode('tangram')}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap ${
              mode === 'tangram'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tangram y Conservación de Área
          </button>
        </div>

        {mode === 'simetria' && (
          <button
            type="button"
            onClick={() => {
              setDx(0);
              setDy(0);
              setRotDeg(0);
              setReflectY(false);
              setReflectX(false);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Restablecer figura
          </button>
        )}
      </div>

      {mode === 'simetria' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 math-grid-bg rounded-xl border border-slate-200 p-4 flex flex-col items-center">
            <svg viewBox="0 0 300 300" className="w-full max-w-[340px] h-auto">
              {/* Grid lines */}
              {Array.from({ length: 13 }).map((_, idx) => {
                const v = idx - 6;
                const x = toSvg(v);
                const y = toSvg(v, true);
                return (
                  <g key={v}>
                    <line
                      x1={x}
                      y1={20}
                      x2={x}
                      y2={280}
                      stroke={v === 0 ? '#475569' : '#CBD5E1'}
                      strokeWidth={v === 0 ? 1.8 : 0.7}
                    />
                    <line
                      x1={20}
                      y1={y}
                      x2={280}
                      y2={y}
                      stroke={v === 0 ? '#475569' : '#CBD5E1'}
                      strokeWidth={v === 0 ? 1.8 : 0.7}
                    />
                  </g>
                );
              })}

              {/* Highlight active symmetry mirror axis */}
              {reflectY && (
                <line
                  x1={150}
                  y1={14}
                  x2={150}
                  y2={286}
                  stroke="#DC2626"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                />
              )}
              {reflectX && (
                <line
                  x1={14}
                  y1={150}
                  x2={286}
                  y2={150}
                  stroke="#D97706"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                />
              )}

              {/* Original shape */}
              <polygon
                points={toPolyStr(BASE_SHAPE)}
                fill="#2563EB"
                fillOpacity={0.22}
                stroke="#2563EB"
                strokeWidth={2.2}
              />

              {/* Transformed shape */}
              <polygon
                points={toPolyStr(transformed)}
                fill="#059669"
                fillOpacity={0.28}
                stroke="#059669"
                strokeWidth={2.4}
              />

              <text x="275" y="144" fontSize="10" fill="#475569" textAnchor="end">
                Eje X
              </text>
              <text x="155" y="28" fontSize="10" fill="#475569">
                Eje Y
              </text>
            </svg>

            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600 mt-2">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#2563EB]/30 border border-[#2563EB]" />
                Figura original (Área = 5 u² · Perímetro = 12 u)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#047857]/30 border border-[#059669]" />
                Imagen congruente (Área = 5 u² · Perímetro = 12 u)
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="text-sm font-bold text-slate-900">Transformaciones isométricas</div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setReflectY((v) => !v)}
                  aria-pressed={reflectY}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg border ${
                    reflectY
                      ? 'bg-red-50 border-red-400 text-red-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Simetría vertical (Eje Y)
                </button>
                <button
                  type="button"
                  onClick={() => setReflectX((v) => !v)}
                  aria-pressed={reflectX}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg border ${
                    reflectX
                      ? 'bg-amber-50 border-amber-400 text-amber-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Simetría horizontal (Eje X)
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-700">Rotación respecto al origen</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[0, 90, 180, 270].map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => setRotDeg(deg)}
                      aria-pressed={rotDeg === deg}
                      className={`py-1.5 text-xs font-mono font-semibold rounded-lg border ${
                        rotDeg === deg
                          ? 'bg-[#2563EB] text-white border-[#2563EB]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {deg}°
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="sym-dx"
                  className="flex items-center justify-between text-xs font-semibold text-slate-700"
                >
                  <span>Traslación horizontal (Δx)</span>
                  <span className="font-mono tabular-nums">{dx >= 0 ? `+${dx}` : dx}</span>
                </label>
                <input
                  id="sym-dx"
                  type="range"
                  min={-2}
                  max={2}
                  value={dx}
                  onChange={(e) => setDx(Number(e.target.value))}
                  className="w-full accent-[#2563EB]"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="sym-dy"
                  className="flex items-center justify-between text-xs font-semibold text-slate-700"
                >
                  <span>Traslación vertical (Δy)</span>
                  <span className="font-mono tabular-nums">{dy >= 0 ? `+${dy}` : dy}</span>
                </label>
                <input
                  id="sym-dy"
                  type="range"
                  min={-2}
                  max={2}
                  value={dy}
                  onChange={(e) => setDy(Number(e.target.value))}
                  className="w-full accent-[#059669]"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-slate-700 space-y-1.5">
              <div className="font-semibold text-emerald-900">Coordenadas del vértice A (1, 1)</div>
              <p className="font-mono text-sm text-slate-900 tabular-nums">
                A(1, 1) → A&apos;({transformed[0].x}, {transformed[0].y})
              </p>
              <p>
                Aunque la posición u orientación cambien, los ángulos y longitudes se conservan: ambas figuras son <strong>congruentes</strong>.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 math-grid-bg rounded-xl border border-slate-200 p-4 flex flex-col items-center space-y-3">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {(
                [
                  ['cuadrado', 'Cuadrado maestro'],
                  ['casa', 'Casa geométrica'],
                  ['cohete', 'Cohete espacial'],
                  ['pez', 'Pez nadador'],
                ] as const
              ).map(([presetId, label]) => (
                <button
                  key={presetId}
                  type="button"
                  onClick={() => setTangramPreset(presetId)}
                  aria-pressed={tangramPreset === presetId}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                    tangramPreset === presetId
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <svg viewBox="0 0 300 240" className="w-full max-w-[360px] h-auto">
              {TANGRAM_PIECES.map((piece) => {
                const isSelected = piece.id === selectedPieceId;
                return (
                  <polygon
                    key={piece.id}
                    points={piece.points[tangramPreset]}
                    fill={piece.color}
                    fillOpacity={isSelected ? 0.92 : 0.72}
                    stroke={isSelected ? '#0F172A' : '#FFFFFF'}
                    strokeWidth={isSelected ? 2.5 : 1.5}
                    onClick={() => setSelectedPieceId(piece.id)}
                    className="cursor-pointer"
                  />
                );
              })}
            </svg>
            <div className="text-xs text-slate-600">
              Pulsa cualquier pieza del Tangram para inspeccionar su fracción del área total (16 u²).
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="text-sm font-bold text-slate-900">Pieza seleccionada</div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">{selectedPiece.name}</span>
                <span className="font-mono text-sm font-bold text-[#2563EB] tabular-nums">
                  {selectedPiece.area} u² ({Math.round((selectedPiece.area / 16) * 100)}%)
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Fracción exacta del cuadrado completo: <strong className="font-mono">{selectedPiece.area}/16</strong>.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
              <div className="text-xs font-semibold text-slate-700">
                Suma constante de las 7 piezas (Principio de conservación de área)
              </div>
              <div className="font-mono text-xs text-slate-800 tabular-nums">
                4 + 4 + 2 + 2 + 2 + 1 + 1 = 16 u² (100%)
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Sin importar si construyes un cuadrado, una casa, un cohete o un pez, si usas las 7 piezas sin solaparlas, el área total es siempre exactamente 16 u².
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
