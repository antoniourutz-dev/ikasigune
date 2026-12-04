import { useState } from 'react';

type SolidKind = 'cubo' | 'prisma' | 'piramide' | 'cilindro';

interface SolidMeta {
  id: SolidKind;
  name: string;
  faces: number;
  vertices: number;
  edges: number;
  isPolyhedron: boolean;
  formulaV: string;
  formulaS: string;
}

const SOLIDS: SolidMeta[] = [
  {
    id: 'cubo',
    name: 'Cubo',
    faces: 6,
    vertices: 8,
    edges: 12,
    isPolyhedron: true,
    formulaV: 'V = a³',
    formulaS: 'S = 6·a²',
  },
  {
    id: 'prisma',
    name: 'Prisma rectangular',
    faces: 6,
    vertices: 8,
    edges: 12,
    isPolyhedron: true,
    formulaV: 'V = L · A · H',
    formulaS: 'S = 2·(LA + LH + AH)',
  },
  {
    id: 'piramide',
    name: 'Pirámide cuadrangular',
    faces: 5,
    vertices: 5,
    edges: 8,
    isPolyhedron: true,
    formulaV: 'V = (L² · H) ÷ 3',
    formulaS: 'S = L² + 2·L·ap',
  },
  {
    id: 'cilindro',
    name: 'Cilindro',
    faces: 3,
    vertices: 0,
    edges: 2,
    isPolyhedron: false,
    formulaV: 'V = π · r² · H',
    formulaS: 'S = 2πr² + 2πrH',
  },
];

export function Solids3DLab() {
  const [solidId, setSolidId] = useState<SolidKind>('cubo');
  const [foldPercent, setFoldPercent] = useState(100); // 0 = desarrollo plano, 100 = 3D
  const [dimL, setDimL] = useState(4);
  const [dimW, setDimW] = useState(3);
  const [dimH, setDimH] = useState(5);

  const meta = SOLIDS.find((s) => s.id === solidId) ?? SOLIDS[0];

  let volume = 0;
  let surface = 0;
  if (solidId === 'cubo') {
    volume = dimL * dimL * dimL;
    surface = 6 * dimL * dimL;
  } else if (solidId === 'prisma') {
    volume = dimL * dimW * dimH;
    surface = 2 * (dimL * dimW + dimL * dimH + dimW * dimH);
  } else if (solidId === 'piramide') {
    volume = Number(((dimL * dimL * dimH) / 3).toFixed(2));
    const ap = Math.sqrt((dimL / 2) ** 2 + dimH ** 2);
    surface = Number((dimL * dimL + 2 * dimL * ap).toFixed(2));
  } else {
    // cilindro: dimL = radius, dimH = height
    volume = Number((3.14 * dimL * dimL * dimH).toFixed(2));
    surface = Number((2 * 3.14 * dimL * dimL + 2 * 3.14 * dimL * dimH).toFixed(2));
  }

  const isFlat = foldPercent < 50;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
      {/* Solid selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Seleccionar cuerpo geométrico 3D"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl"
        >
          {SOLIDS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={solidId === s.id}
              onClick={() => setSolidId(s.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap ${
                solidId === s.id
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-mono text-slate-600">
          <button
            type="button"
            onClick={() => setFoldPercent(0)}
            className={`px-2.5 py-1.5 rounded-lg border ${
              isFlat
                ? 'bg-[#2563EB] text-white border-[#2563EB] font-semibold'
                : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            Desarrollo plano (0%)
          </button>
          <button
            type="button"
            onClick={() => setFoldPercent(100)}
            className={`px-2.5 py-1.5 rounded-lg border ${
              !isFlat
                ? 'bg-[#2563EB] text-white border-[#2563EB] font-semibold'
                : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            Cuerpo 3D (100%)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Interactive Stage */}
        <div className="lg:col-span-7 math-grid-bg rounded-xl border border-slate-200 p-5 flex flex-col items-center space-y-4">
          <div className="w-full flex items-center justify-between text-xs text-slate-600">
            <span className="font-semibold text-slate-800">
              {isFlat ? `Desarrollo plano de ${meta.name}` : `Proyección 3D de ${meta.name}`}
            </span>
            <span className="font-mono tabular-nums">Plegado: {foldPercent}%</span>
          </div>

          <svg viewBox="0 0 360 230" className="w-full max-w-[420px] h-auto">
            {isFlat ? (
              /* UNFOLDED NETS (0% - 49%) */
              <>
                {(solidId === 'cubo' || solidId === 'prisma') && (
                  <g>
                    {/* Cross net of 6 faces */}
                    <rect x="140" y="20" width="52" height="46" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
                    <text x="166" y="47" textAnchor="middle" fontSize="11" fill="#1E3A8A" fontWeight="600">Tapa</text>

                    <rect x="88" y="66" width="52" height="58" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                    <text x="114" y="99" textAnchor="middle" fontSize="11" fill="#1E3A8A">Izq</text>

                    <rect x="140" y="66" width="52" height="58" fill="#BFDBFE" stroke="#1D4ED8" strokeWidth="2.2" />
                    <text x="166" y="99" textAnchor="middle" fontSize="11" fill="#1E3A8A" fontWeight="700">Base</text>

                    <rect x="192" y="66" width="52" height="58" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
                    <text x="218" y="99" textAnchor="middle" fontSize="11" fill="#1E3A8A">Der</text>

                    <rect x="244" y="66" width="52" height="58" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
                    <text x="270" y="99" textAnchor="middle" fontSize="11" fill="#1E3A8A">Frente</text>

                    <rect x="140" y="124" width="52" height="46" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
                    <text x="166" y="151" textAnchor="middle" fontSize="11" fill="#1E3A8A" fontWeight="600">Atrás</text>

                    <text x="180" y="205" textAnchor="middle" fontSize="12" fill="#334155">
                      6 caras planas · Al doblar las aristas azules se cierra el {meta.name.toLowerCase()}
                    </text>
                  </g>
                )}

                {solidId === 'piramide' && (
                  <g>
                    <rect x="145" y="80" width="70" height="70" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.2" />
                    <text x="180" y="119" textAnchor="middle" fontSize="11" fill="#92400E" fontWeight="700">Base L²</text>
                    <polygon points="145,80 215,80 180,22" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
                    <polygon points="215,80 215,150 273,115" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
                    <polygon points="145,150 215,150 180,208" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
                    <polygon points="145,80 145,150 87,115" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
                    <text x="180" y="224" textAnchor="middle" fontSize="11" fill="#334155">
                      1 base cuadrada + 4 triángulos laterales = 5 caras
                    </text>
                  </g>
                )}

                {solidId === 'cilindro' && (
                  <g>
                    <circle cx="180" cy="40" r="24" fill="#D1FAE5" stroke="#059669" strokeWidth="2" />
                    <text x="180" y="44" textAnchor="middle" fontSize="10" fill="#065F46">πr²</text>
                    <rect x="85" y="68" width="190" height="84" fill="#ECFDF5" stroke="#059669" strokeWidth="2.2" />
                    <text x="180" y="106" textAnchor="middle" fontSize="12" fill="#065F46" fontWeight="700">
                      Rectángulo lateral: (2πr) × H
                    </text>
                    <text x="180" y="124" textAnchor="middle" fontSize="11" fill="#047857">
                      {(2 * 3.14 * dimL).toFixed(1)} cm × {dimH} cm
                    </text>
                    <circle cx="180" cy="180" r="24" fill="#D1FAE5" stroke="#059669" strokeWidth="2" />
                    <text x="180" y="184" textAnchor="middle" fontSize="10" fill="#065F46">πr²</text>
                  </g>
                )}
              </>
            ) : (
              /* 3D ISOMETRIC PROJECTIONS (50% - 100%) */
              <>
                {(solidId === 'cubo' || solidId === 'prisma') && (() => {
                  const sL = solidId === 'cubo' ? dimL : dimL;
                  const sW = solidId === 'cubo' ? dimL : dimW;
                  const sH = solidId === 'cubo' ? dimL : dimH;
                  const bw = 60 + sL * 14;
                  const bh = 45 + sH * 13;
                  const dx = 18 + sW * 7;
                  const dy = 14 + sW * 5;
                  const x0 = 155 - bw / 2;
                  const y0 = 185 - bh;
                  return (
                    <g>
                      {/* Back dashed edges */}
                      <line x1={x0 + dx} y1={y0 - dy} x2={x0 + dx} y2={y0 + bh - dy} stroke="#94A3B8" strokeDasharray="4 3" />
                      <line x1={x0} y1={y0 + bh} x2={x0 + dx} y2={y0 + bh - dy} stroke="#94A3B8" strokeDasharray="4 3" />
                      <line x1={x0 + dx} y1={y0 + bh - dy} x2={x0 + bw + dx} y2={y0 + bh - dy} stroke="#94A3B8" strokeDasharray="4 3" />
                      {/* Top face */}
                      <polygon
                        points={`${x0},${y0} ${x0 + dx},${y0 - dy} ${x0 + bw + dx},${y0 - dy} ${x0 + bw},${y0}`}
                        fill="#DBEAFE"
                        stroke="#2563EB"
                        strokeWidth="2"
                      />
                      {/* Right face */}
                      <polygon
                        points={`${x0 + bw},${y0} ${x0 + bw + dx},${y0 - dy} ${x0 + bw + dx},${y0 + bh - dy} ${x0 + bw},${y0 + bh}`}
                        fill="#93C5FD"
                        stroke="#1D4ED8"
                        strokeWidth="2"
                      />
                      {/* Front face */}
                      <rect
                        x={x0}
                        y={y0}
                        width={bw}
                        height={bh}
                        fill="#EFF6FF"
                        stroke="#2563EB"
                        strokeWidth="2.2"
                      />
                      <text x={x0 + bw / 2} y={y0 + bh + 18} textAnchor="middle" fontSize="12" fill="#1E293B" fontWeight="600">
                        L = {sL} u
                      </text>
                      <text x={x0 - 12} y={y0 + bh / 2} textAnchor="end" fontSize="12" fill="#1E293B" fontWeight="600">
                        H = {sH} u
                      </text>
                      <text x={x0 + bw + dx + 10} y={y0 + bh - dy / 2} fontSize="12" fill="#1E293B" fontWeight="600">
                        A = {sW} u
                      </text>
                    </g>
                  );
                })()}

                {solidId === 'piramide' && (() => {
                  const base = 70 + dimL * 14;
                  const hPx = 55 + dimH * 14;
                  const cx = 180;
                  const by = 185;
                  return (
                    <g>
                      <polygon
                        points={`${cx - base / 2},${by} ${cx + base / 2 - 20},${by} ${cx + base / 2 + 15},${by - 28} ${cx - base / 2 + 35},${by - 28}`}
                        fill="#FEF3C7"
                        stroke="#D97706"
                        strokeWidth="2"
                      />
                      <polygon
                        points={`${cx - base / 2},${by} ${cx + base / 2 - 20},${by} ${cx},${by - hPx}`}
                        fill="#FDE68A"
                        fillOpacity="0.8"
                        stroke="#D97706"
                        strokeWidth="2.2"
                      />
                      <polygon
                        points={`${cx + base / 2 - 20},${by} ${cx + base / 2 + 15},${by - 28} ${cx},${by - hPx}`}
                        fill="#F59E0B"
                        fillOpacity="0.55"
                        stroke="#B45309"
                        strokeWidth="2"
                      />
                      <line x1={cx} y1={by - hPx} x2={cx} y2={by - 14} stroke="#92400E" strokeDasharray="4 3" strokeWidth="1.5" />
                      <text x={cx + 8} y={by - hPx / 2} fontSize="12" fill="#92400E" fontWeight="700">
                        H = {dimH} u
                      </text>
                      <text x={cx - 10} y={by + 18} textAnchor="middle" fontSize="12" fill="#1E293B" fontWeight="600">
                        Base L = {dimL} u
                      </text>
                    </g>
                  );
                })()}

                {solidId === 'cilindro' && (() => {
                  const rx = 32 + dimL * 10;
                  const hPx = 50 + dimH * 15;
                  const cx = 180;
                  const topY = 185 - hPx;
                  return (
                    <g>
                      <path
                        d={`M ${cx - rx} ${topY} L ${cx - rx} 185 A ${rx} 18 0 0 0 ${cx + rx} 185 L ${cx + rx} ${topY} Z`}
                        fill="#D1FAE5"
                        stroke="#059669"
                        strokeWidth="2.2"
                      />
                      <ellipse cx={cx} cy={topY} rx={rx} ry={18} fill="#A7F3D0" stroke="#047857" strokeWidth="2.2" />
                      <line x1={cx} y1={topY} x2={cx + rx} y2={topY} stroke="#065F46" strokeWidth="2" />
                      <text x={cx + rx / 2} y={topY - 6} textAnchor="middle" fontSize="12" fill="#065F46" fontWeight="700">
                        r = {dimL}
                      </text>
                      <text x={cx + rx + 12} y={topY + hPx / 2} fontSize="12" fill="#1E293B" fontWeight="600">
                        H = {dimH}
                      </text>
                    </g>
                  );
                })()}
              </>
            )}
          </svg>

          {/* Fold / Unfold slider */}
          <div className="w-full max-w-md space-y-1">
            <label
              htmlFor="fold-slider"
              className="flex items-center justify-between text-xs font-semibold text-slate-700"
            >
              <span>Desarrollo plano (0%) ↔ Cuerpo 3D (100%)</span>
              <span className="font-mono text-[#2563EB] tabular-nums">{foldPercent}%</span>
            </label>
            <input
              id="fold-slider"
              type="range"
              min={0}
              max={100}
              step={10}
              value={foldPercent}
              onChange={(e) => setFoldPercent(Number(e.target.value))}
              className="w-full accent-[#2563EB]"
            />
          </div>
        </div>

        {/* Right Controls & Formulas */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="text-sm font-bold text-slate-900">Dimensiones del cuerpo</div>

            <div className="space-y-1">
              <label htmlFor="s3d-l" className="flex justify-between text-xs font-semibold text-slate-700">
                <span>{solidId === 'cilindro' ? 'Radio (r)' : solidId === 'cubo' ? 'Arista (a)' : 'Largo / Base (L)'}</span>
                <span className="font-mono tabular-nums">{dimL} u</span>
              </label>
              <input
                id="s3d-l"
                type="range"
                min={1}
                max={6}
                value={dimL}
                onChange={(e) => setDimL(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>

            {solidId === 'prisma' && (
              <div className="space-y-1">
                <label htmlFor="s3d-w" className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>Ancho (A)</span>
                  <span className="font-mono tabular-nums">{dimW} u</span>
                </label>
                <input
                  id="s3d-w"
                  type="range"
                  min={1}
                  max={6}
                  value={dimW}
                  onChange={(e) => setDimW(Number(e.target.value))}
                  className="w-full accent-[#059669]"
                />
              </div>
            )}

            {solidId !== 'cubo' && (
              <div className="space-y-1">
                <label htmlFor="s3d-h" className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>Altura (H)</span>
                  <span className="font-mono tabular-nums">{dimH} u</span>
                </label>
                <input
                  id="s3d-h"
                  type="range"
                  min={2}
                  max={8}
                  value={dimH}
                  onChange={(e) => setDimH(Number(e.target.value))}
                  className="w-full accent-[#D97706]"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100">
              <div className="text-xs text-slate-600">Volumen ({meta.formulaV})</div>
              <div className="font-mono text-xl font-bold text-[#1D4ED8] tabular-nums mt-0.5">
                {volume} u³
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
              <div className="text-xs text-slate-600">Superficie ({meta.formulaS})</div>
              <div className="font-mono text-xl font-bold text-[#047857] tabular-nums mt-0.5">
                {surface} u²
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2 text-xs text-slate-700">
            <div className="font-semibold text-slate-900">Elementos geométricos y Fórmula de Euler</div>
            <div className="grid grid-cols-3 gap-2 font-mono text-center pt-1">
              <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">Caras (C)</div>
                <div className="text-base font-bold text-slate-900">{meta.faces}</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">Vértices (V)</div>
                <div className="text-base font-bold text-slate-900">{meta.vertices}</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">Aristas (A)</div>
                <div className="text-base font-bold text-slate-900">{meta.edges}</div>
              </div>
            </div>
            <p className="font-mono text-xs text-[#2563EB] pt-1">
              {meta.isPolyhedron
                ? `Euler: ${meta.faces} + ${meta.vertices} − ${meta.edges} = ${meta.faces + meta.vertices - meta.edges} ✓`
                : 'Cuerpo de revolución: tiene 2 bases circulares y 1 superficie curva.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
