import { useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';

interface SectorConfig {
  id: string;
  label: string;
  color: string;
  weight: number;
}

const INITIAL_SECTORS: SectorConfig[] = [
  { id: 'cobalto', label: 'Cobalto', color: '#2563EB', weight: 4 },
  { id: 'esmeralda', label: 'Esmeralda', color: '#059669', weight: 2 },
  { id: 'ambar', label: 'Ámbar', color: '#D97706', weight: 1 },
  { id: 'coral', label: 'Coral', color: '#DC2626', weight: 1 },
];

export function ProbabilityLab() {
  const [sectors, setSectors] = useState<SectorConfig[]>(INITIAL_SECTORS);
  const [counts, setCounts] = useState<Record<string, number>>({
    cobalto: 0,
    esmeralda: 0,
    ambar: 0,
    coral: 0,
  });
  const [lastHit, setLastHit] = useState<string | null>(null);
  const [pointerAngle, setPointerAngle] = useState<number>(0);

  const totalWeight = sectors.reduce((sum, s) => sum + s.weight, 0);
  const totalSpins = Object.values(counts).reduce((sum, c) => sum + c, 0);

  const updateWeight = (id: string, weight: number) => {
    setSectors((prev) => prev.map((s) => (s.id === id ? { ...s, weight } : s)));
  };

  const resetExperiment = () => {
    setCounts({ cobalto: 0, esmeralda: 0, ambar: 0, coral: 0 });
    setLastHit(null);
    setPointerAngle(0);
  };

  const runTrials = (n: number) => {
    const nextCounts = { ...counts };
    let finalHit = lastHit;
    let finalAngle = pointerAngle;

    for (let i = 0; i < n; i++) {
      const r = Math.random() * totalWeight;
      let accum = 0;
      for (const s of sectors) {
        accum += s.weight;
        if (r <= accum) {
          nextCounts[s.id] = (nextCounts[s.id] ?? 0) + 1;
          finalHit = s.label;
          finalAngle = (r / totalWeight) * 360;
          break;
        }
      }
    }

    setCounts(nextCounts);
    setLastHit(finalHit);
    setPointerAngle(finalAngle);
  };

  // Precompute SVG pie arcs
  let currentDeg = 0;
  const cx = 130;
  const cy = 130;
  const radius = 104;

  const describeArc = (startDeg: number, endDeg: number) => {
    const startRad = ((startDeg - 90) * Math.PI) / 180;
    const endRad = ((endDeg - 90) * Math.PI) / 180;
    const x1 = cx + radius * Math.cos(startRad);
    const y1 = cy + radius * Math.sin(startRad);
    const x2 = cx + radius * Math.cos(endRad);
    const y2 = cy + radius * Math.sin(endRad);
    const largeArc = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  };

  const needleRad = ((pointerAngle - 90) * Math.PI) / 180;
  const needleX = cx + (radius - 18) * Math.cos(needleRad);
  const needleY = cy + (radius - 18) * Math.sin(needleRad);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Stage: Spinner + Live Theoretical vs Experimental Chart */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <span className="text-xs text-slate-500">Experimento de Monte Carlo</span>
            <div className="font-mono text-lg font-bold text-slate-900 tabular-nums mt-0.5">
              {totalSpins} lanzamientos realizados
              {lastHit ? ` · Último: ${lastHit}` : ''}
            </div>
          </div>
          <button
            type="button"
            onClick={resetExperiment}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Limpiar conteo
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
          {/* Spinner SVG */}
          <div className="sm:col-span-5 flex flex-col items-center">
            <svg
              viewBox="0 0 260 260"
              className="w-56 h-56"
              role="img"
              aria-label={`Ruleta de probabilidad con ${totalWeight} sectores`}
            >
              {sectors.map((sector) => {
                if (sector.weight <= 0) return null;
                const sweep = (sector.weight / totalWeight) * 360;
                const pathD =
                  sweep >= 359.9
                    ? `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 1 ${cx - 0.01} ${cy - radius} Z`
                    : describeArc(currentDeg, currentDeg + sweep);
                currentDeg += sweep;
                return (
                  <path
                    key={sector.id}
                    d={pathD}
                    fill={sector.color}
                    stroke="#FFFFFF"
                    strokeWidth={2.5}
                  />
                );
              })}

              {/* Center hub + needle */}
              <line
                x1={cx}
                y1={cy}
                x2={needleX}
                y2={needleY}
                stroke="#0F172A"
                strokeWidth={4}
                strokeLinecap="round"
              />
              <circle cx={cx} cy={cy} r={11} fill="#FFFFFF" stroke="#0F172A" strokeWidth={3} />
            </svg>

            <div className="flex flex-wrap justify-center gap-2 mt-4">
              <button
                type="button"
                onClick={() => runTrials(1)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                Girar ×1
              </button>
              <button
                type="button"
                onClick={() => runTrials(20)}
                className="px-3 py-2 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white transition-colors whitespace-nowrap shrink-0"
              >
                Girar ×20
              </button>
              <button
                type="button"
                onClick={() => runTrials(100)}
                className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                Girar ×100
              </button>
            </div>
          </div>

          {/* Comparison bars */}
          <div className="sm:col-span-7 space-y-4">
            <div className="text-xs font-medium text-slate-500">
              Probabilidad teórica vs. frecuencia experimental
            </div>
            {sectors.map((s) => {
              const theo = (s.weight / totalWeight) * 100;
              const exp = totalSpins > 0 ? ((counts[s.id] ?? 0) / totalSpins) * 100 : 0;
              return (
                <div key={s.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">{s.label}</span>
                    <span className="font-mono tabular-nums text-slate-600">
                      Teórica {theo.toFixed(1)}% · Real {exp.toFixed(1)}% ({counts[s.id] ?? 0})
                    </span>
                  </div>
                  <div className="relative h-5 bg-slate-100 rounded-md overflow-hidden border border-slate-200">
                    {/* Experimental bar */}
                    <div
                      style={{ width: `${exp}%`, backgroundColor: s.color }}
                      className="h-full transition-all duration-200"
                    />
                    {/* Theoretical vertical marker */}
                    <div
                      style={{ left: `${theo}%` }}
                      className="absolute top-0 bottom-0 w-0.5 bg-slate-900"
                      title={`Probabilidad teórica: ${theo.toFixed(1)}%`}
                    />
                  </div>
                </div>
              );
            })}
            <p className="text-xs text-slate-500 pt-1">
              La línea negra vertical marca la probabilidad teórica exacta. Ejecuta 100 giros y observa cómo las barras se acercan a ella.
            </p>
          </div>
        </div>
      </div>

      {/* Sector Configuration Deck */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Diseña tu ruleta</h3>
          <p className="text-sm text-slate-600 mt-1">
            Modifica el número de sectores de cada color (total actual: <strong className="font-mono">{totalWeight}</strong> sectores).
          </p>
        </div>

        <div className="space-y-4">
          {sectors.map((s) => (
            <div key={s.id}>
              <div className="flex justify-between text-sm mb-1">
                <label htmlFor={`sector-${s.id}`} className="text-slate-700 font-medium">
                  Sectores {s.label}
                </label>
                <span className="font-mono tabular-nums text-slate-900">
                  {s.weight}/{totalWeight} ({((s.weight / totalWeight) * 100).toFixed(0)}%)
                </span>
              </div>
              <input
                id={`sector-${s.id}`}
                type="range"
                min={1}
                max={8}
                value={s.weight}
                onChange={(e) => updateWeight(s.id, Number(e.target.value))}
                className="w-full"
                style={{ accentColor: s.color }}
              />
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
          <strong className="text-slate-900">Ley de los Grandes Números:</strong> En pocos giros el azar puede sorprenderte, pero al repetir cientos de pruebas la frecuencia real converge a la probabilidad teórica.
        </div>
      </div>
    </div>
  );
}
