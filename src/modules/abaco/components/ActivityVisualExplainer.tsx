import { Lightbulb, Sparkles } from 'lucide-react';
import {
  ActivityVisualKind,
  getActivityOriginalInsight,
  InteractiveActivity,
} from '../math/activityCatalog';

interface ActivityVisualExplainerProps {
  activity: InteractiveActivity;
}

function VisualConceptSvg({ kind }: { kind: ActivityVisualKind }) {
  switch (kind) {
    case 'number-line':
      return (
        <svg viewBox="0 0 320 96" className="w-full h-24" role="img" aria-label="Recta numérica con saltos positivos y negativos">
          <line x1="20" y1="62" x2="300" y2="62" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
          {[-4, -2, 0, 2, 4, 6].map((val, idx) => {
            const x = 36 + idx * 48;
            const isZero = val === 0;
            return (
              <g key={val}>
                <line
                  x1={x}
                  y1={isZero ? 52 : 56}
                  x2={x}
                  y2={isZero ? 72 : 68}
                  stroke={isZero ? '#0F766E' : '#64748B'}
                  strokeWidth={isZero ? 3 : 2}
                />
                <text
                  x={x}
                  y="86"
                  textAnchor="middle"
                  className="fill-slate-700 font-mono text-[11px] font-bold"
                >
                  {val > 0 ? `+${val}` : val}
                </text>
              </g>
            );
          })}
          {/* Positive jump arc */}
          <path
            d="M 36 54 Q 144 10 252 54"
            fill="none"
            stroke="#0EA5E9"
            strokeWidth="2.5"
            strokeDasharray="5 3"
          />
          <circle cx="36" cy="62" r="5" fill="#F43F5E" />
          <circle cx="252" cy="62" r="5.5" fill="#10B981" />
          <text x="144" y="22" textAnchor="middle" className="fill-sky-700 font-mono text-[11px] font-bold">
            +9 pasos a la derecha →
          </text>
        </svg>
      );

    case 'area-split':
      return (
        <svg viewBox="0 0 320 112" className="w-full h-28" role="img" aria-label="Modelo visual de áreas en 4 habitaciones">
          <text x="116" y="14" textAnchor="middle" className="fill-blue-700 font-mono text-[11px] font-bold">x</text>
          <text x="206" y="14" textAnchor="middle" className="fill-amber-700 font-mono text-[11px] font-bold">+a</text>
          <text x="64" y="48" textAnchor="end" className="fill-blue-700 font-mono text-[11px] font-bold">x</text>
          <text x="64" y="90" textAnchor="end" className="fill-teal-700 font-mono text-[11px] font-bold">+a</text>

          <rect x="74" y="22" width="84" height="46" rx="6" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="116" y="49" textAnchor="middle" className="fill-blue-900 font-mono text-[13px] font-bold">x²</text>

          <rect x="164" y="22" width="84" height="46" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <text x="206" y="49" textAnchor="middle" className="fill-amber-900 font-mono text-[12px] font-bold">+ax</text>

          <rect x="74" y="74" width="84" height="30" rx="6" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2" />
          <text x="116" y="93" textAnchor="middle" className="fill-teal-900 font-mono text-[12px] font-bold">+ax</text>

          <rect x="164" y="74" width="84" height="30" rx="6" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2" />
          <text x="206" y="93" textAnchor="middle" className="fill-emerald-900 font-mono text-[12px] font-bold">+a²</text>
        </svg>
      );

    case 'fraction-bars':
      return (
        <svg viewBox="0 0 320 96" className="w-full h-24" role="img" aria-label="Barras de fracciones equivalentes">
          {/* Bar 1: 1/2 */}
          <text x="16" y="28" className="fill-slate-700 font-mono text-[11px] font-bold">1/2</text>
          <rect x="52" y="14" width="116" height="22" rx="5" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.5" />
          <rect x="168" y="14" width="116" height="22" rx="5" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />

          {/* Bar 2: 2/4 */}
          <text x="16" y="60" className="fill-slate-700 font-mono text-[11px] font-bold">2/4</text>
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={52 + i * 58}
              y="46"
              width="58"
              height="22"
              rx="4"
              fill={i < 2 ? '#34D399' : '#F1F5F9'}
              stroke={i < 2 ? '#059669' : '#CBD5E1'}
              strokeWidth="1.5"
            />
          ))}
          <text x="168" y="88" textAnchor="middle" className="fill-emerald-700 text-[11px] font-bold">
            Misma longitud total · solo cambian los cortes
          </text>
        </svg>
      );

    case 'balance-scale':
      return (
        <svg viewBox="0 0 320 100" className="w-full h-24" role="img" aria-label="Balanza equilibrada de ecuaciones">
          <polygon points="160,64 142,88 178,88" fill="#475569" />
          <line x1="68" y1="60" x2="252" y2="60" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="52" y="34" width="76" height="24" rx="6" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
          <text x="90" y="50" textAnchor="middle" className="fill-blue-900 font-mono text-[12px] font-bold">2x + 6</text>

          <rect x="192" y="34" width="76" height="24" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <text x="230" y="50" textAnchor="middle" className="fill-amber-900 font-mono text-[12px] font-bold">18</text>

          <text x="160" y="22" textAnchor="middle" className="fill-emerald-700 font-mono text-[11px] font-bold">
            −6 a ambos lados → equilibrio intacto
          </text>
        </svg>
      );

    case 'pemdas-pyramid':
      return (
        <svg viewBox="0 0 320 104" className="w-full h-26" role="img" aria-label="Pirámide de prioridades de operaciones">
          <rect x="108" y="6" width="104" height="20" rx="5" fill="#7C3AED" />
          <text x="160" y="20" textAnchor="middle" className="fill-white text-[10px] font-bold">1. Paréntesis ( )</text>

          <rect x="86" y="30" width="148" height="20" rx="5" fill="#2563EB" />
          <text x="160" y="44" textAnchor="middle" className="fill-white text-[10px] font-bold">2. Potencias y Raíces x²</text>

          <rect x="64" y="54" width="192" height="20" rx="5" fill="#0D9488" />
          <text x="160" y="68" textAnchor="middle" className="fill-white text-[10px] font-bold">3. Multiplicar × y Dividir ÷</text>

          <rect x="42" y="78" width="236" height="20" rx="5" fill="#D97706" />
          <text x="160" y="92" textAnchor="middle" className="fill-white text-[10px] font-bold">4. Sumar + y Restar − (al final)</text>
        </svg>
      );

    case 'proportion-arrows':
      return (
        <svg viewBox="0 0 320 96" className="w-full h-24" role="img" aria-label="Flechas de proporcionalidad directa e inversa">
          <rect x="14" y="14" width="136" height="68" rx="10" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.5" />
          <text x="82" y="34" textAnchor="middle" className="fill-emerald-900 text-[11px] font-bold">Directa (juntas)</text>
          <text x="82" y="56" textAnchor="middle" className="fill-emerald-700 font-mono text-[13px] font-bold">↑ ×2   →   ↑ ×2</text>
          <text x="82" y="72" textAnchor="middle" className="fill-slate-600 text-[10px]">Más kilos → más €</text>

          <rect x="170" y="14" width="136" height="68" rx="10" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
          <text x="238" y="34" textAnchor="middle" className="fill-amber-900 text-[11px] font-bold">Inversa (opuestas)</text>
          <text x="238" y="56" textAnchor="middle" className="fill-amber-700 font-mono text-[13px] font-bold">↑ ×2   →   ↓ ÷2</text>
          <text x="238" y="72" textAnchor="middle" className="fill-slate-600 text-[10px]">Más rápido → menos h</text>
        </svg>
      );

    case 'graph-slope':
      return (
        <svg viewBox="0 0 320 98" className="w-full h-24" role="img" aria-label="Gráfica de pendiente y triángulo rectángulo">
          <line x1="36" y1="78" x2="292" y2="78" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="68" y1="12" x2="68" y2="88" stroke="#94A3B8" strokeWidth="1.5" />
          <polygon points="88,78 232,78 232,26" fill="#DBEAFE" fillOpacity="0.65" stroke="#2563EB" strokeWidth="2.2" />
          <rect x="220" y="66" width="12" height="12" fill="none" stroke="#2563EB" strokeWidth="1.8" />
          <text x="160" y="92" textAnchor="middle" className="fill-slate-700 font-mono text-[11px] font-bold">Base (Δx)</text>
          <text x="242" y="54" className="fill-emerald-700 font-mono text-[11px] font-bold">Altura (Δy)</text>
          <text x="148" y="44" textAnchor="middle" className="fill-blue-700 font-mono text-[11px] font-bold">Diagonal c</text>
        </svg>
      );

    case 'probability-wheel':
      return (
        <svg viewBox="0 0 320 98" className="w-full h-24" role="img" aria-label="Ruleta de sectores de probabilidad">
          <circle cx="88" cy="50" r="36" fill="#E2E8F0" stroke="#334155" strokeWidth="2" />
          <path d="M 88 50 L 88 14 A 36 36 0 0 1 124 50 Z" fill="#38BDF8" />
          <path d="M 88 50 L 124 50 A 36 36 0 0 1 88 86 Z" fill="#34D399" />
          <line x1="88" y1="14" x2="88" y2="86" stroke="#FFFFFF" strokeWidth="2" />
          <line x1="52" y1="50" x2="124" y2="50" stroke="#FFFFFF" strokeWidth="2" />
          <text x="150" y="38" className="fill-slate-900 font-mono text-[12px] font-bold">P = Favorables / Totales</text>
          <text x="150" y="58" className="fill-sky-700 text-[11px] font-semibold">2 sectores de color ÷ 4 = 1/2</text>
          <text x="150" y="76" className="fill-slate-600 text-[10px]">Complemento: P(no) = 1 − P(sí)</text>
        </svg>
      );

    case 'logic-check':
    default:
      return (
        <svg viewBox="0 0 320 92" className="w-full h-24" role="img" aria-label="Proceso de detective matemático en 3 pasos">
          {[
            { x: 16, label: '1. Prueba', sub: 'Ejemplo fácil', bg: '#EFF6FF', border: '#2563EB', text: '#1D4ED8' },
            { x: 116, label: '2. Revisa', sub: 'Cada condición', bg: '#ECFDF5', border: '#059669', text: '#047857' },
            { x: 216, label: '3. Descarta', sub: 'Sin trampas', bg: '#FEF3C7', border: '#D97706', text: '#B45309' },
          ].map((box) => (
            <g key={box.label}>
              <rect x={box.x} y="18" width="88" height="54" rx="10" fill={box.bg} stroke={box.border} strokeWidth="1.8" />
              <text x={box.x + 44} y="41" textAnchor="middle" fill={box.text} className="text-[11px] font-bold">
                {box.label}
              </text>
              <text x={box.x + 44} y="58" textAnchor="middle" className="fill-slate-600 text-[10px]">
                {box.sub}
              </text>
            </g>
          ))}
        </svg>
      );
  }
}

export function ActivityVisualExplainer({ activity }: ActivityVisualExplainerProps) {
  const insight = getActivityOriginalInsight(activity);

  return (
    <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-3">
      <div className="flex items-center gap-2 text-xs font-bold text-[#1D4ED8]">
        <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Explicación visual · {insight.analogyTitle}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-5 bg-white border border-slate-200 rounded-xl p-2.5 flex items-center justify-center">
          <VisualConceptSvg kind={insight.visualKind} />
        </div>

        <div className="md:col-span-7 space-y-2.5">
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {insight.analogyStory}
          </p>
          <div className="rounded-xl bg-amber-50/80 border border-amber-200 px-3 py-2 flex items-start gap-2 text-xs text-amber-950">
            <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Regla secreta de Kibo:</strong> {insight.secretRule}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
