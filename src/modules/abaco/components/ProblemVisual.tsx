import { ProblemVisualData } from '../math/problemGenerator';

interface ProblemVisualProps {
  visual: ProblemVisualData;
}

export function ProblemVisual({ visual }: ProblemVisualProps) {
  if (visual.kind === 'area-grid') {
    const totalCols = visual.colsA + visual.colsB;
    const ratioA = visual.colsA / totalCols;
    const widthA = Math.max(80, 320 * ratioA);
    const widthB = Math.max(56, 320 - widthA);
    return (
      <svg
        viewBox="0 0 420 150"
        className="w-full max-w-md mx-auto h-auto"
        role="img"
        aria-label={`Modelo de área de ${visual.rows} por ${visual.colsA} más ${visual.colsB}`}
      >
        <text x={32} y={88} textAnchor="middle" fontSize={14} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#0F172A">
          {visual.rows}
        </text>
        <text x={55 + widthA / 2} y={24} textAnchor="middle" fontSize={13} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#1D4ED8">
          {visual.colsA}
        </text>
        <text x={55 + widthA + 6 + widthB / 2} y={24} textAnchor="middle" fontSize={13} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#B45309">
          {visual.colsB}
        </text>
        <rect x={55} y={34} width={widthA} height={96} rx={8} fill="#DBEAFE" stroke="#2563EB" strokeWidth={1.8} />
        <text x={55 + widthA / 2} y={86} textAnchor="middle" fontSize={13} fontFamily="IBM Plex Mono, monospace" fontWeight={600} fill="#1E40AF">
          {visual.rows} × {visual.colsA}
        </text>
        <rect x={55 + widthA + 6} y={34} width={widthB} height={96} rx={8} fill="#FEF3C7" stroke="#D97706" strokeWidth={1.8} />
        <text x={55 + widthA + 6 + widthB / 2} y={86} textAnchor="middle" fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={600} fill="#92400E">
          {visual.rows} × {visual.colsB}
        </text>
      </svg>
    );
  }

  if (visual.kind === 'fraction-bars') {
    const renderBar = (num: number, den: number, y: number, color: string, stroke: string, hideFill?: boolean) => (
      <g>
        {Array.from({ length: den }).map((_, i) => {
          const w = 360 / den;
          const filled = !hideFill && i < num;
          return (
            <rect
              key={i}
              x={30 + i * w + 1}
              y={y}
              width={Math.max(4, w - 2)}
              height={32}
              rx={4}
              fill={filled ? color : '#F1F5F9'}
              stroke={filled ? stroke : '#CBD5E1'}
              strokeWidth={1.3}
            />
          );
        })}
      </g>
    );

    return (
      <svg
        viewBox="0 0 420 116"
        className="w-full max-w-md mx-auto h-auto"
        role="img"
        aria-label={`Diagrama de barras de fracciones ${visual.numA}/${visual.denA}`}
      >
        <text x={30} y={16} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={600} fill="#1D4ED8">
          {visual.numA}/{visual.denA}
        </text>
        {renderBar(visual.numA, visual.denA, 24, '#2563EB', '#1D4ED8')}
        {visual.denB && (
          <>
            <text x={30} y={72} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={600} fill="#047857">
              {visual.operator === '=' ? `? / ${visual.denB}` : `${visual.numB}/${visual.denB}`}
            </text>
            {renderBar(
              visual.numB ?? 0,
              visual.denB,
              80,
              '#059669',
              '#047857',
              visual.operator === '='
            )}
          </>
        )}
      </svg>
    );
  }

  if (visual.kind === 'polygon') {
    const isTri = visual.shape === 'triangle';
    return (
      <svg
        viewBox="0 0 380 155"
        className="w-full max-w-sm mx-auto h-auto"
        role="img"
        aria-label={`${isTri ? 'Triángulo' : 'Rectángulo'} de base ${visual.base} y altura ${visual.height}`}
      >
        {isTri ? (
          <>
            <polygon points="85,124 295,124 190,26" fill="#DBEAFE" fillOpacity={0.7} stroke="#2563EB" strokeWidth={2.2} />
            <line x1={190} y1={26} x2={190} y2={124} stroke="#D97706" strokeWidth={1.8} strokeDasharray="5 4" />
            <text x={198} y={82} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#B45309">
              h = {visual.height} cm
            </text>
            <text x={190} y={145} textAnchor="middle" fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#1D4ED8">
              base = {visual.base} cm
            </text>
          </>
        ) : (
          <>
            <rect
              x={95}
              y={26}
              width={190}
              height={92}
              rx={4}
              fill={visual.askFor === 'area' ? '#DBEAFE' : '#F8FAFC'}
              stroke="#2563EB"
              strokeWidth={visual.askFor === 'perimeter' ? 3.2 : 2}
            />
            <text x={190} y={140} textAnchor="middle" fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#1D4ED8">
              base = {visual.base} cm
            </text>
            <text x={302} y={76} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#0F172A">
              {visual.height} cm
            </text>
          </>
        )}
      </svg>
    );
  }

  if (visual.kind === 'number-line') {
    const minV = Math.min(-8, visual.start - 2, visual.start + visual.delta - 2);
    const maxV = Math.max(8, visual.start + 2, visual.start + visual.delta + 2);
    const toX = (v: number) => 30 + ((v - minV) / (maxV - minV)) * 360;
    const sx = toX(visual.start);
    const ex = toX(visual.start + visual.delta);
    const mid = (sx + ex) / 2;
    return (
      <svg
        viewBox="0 0 420 118"
        className="w-full max-w-md mx-auto h-auto"
        role="img"
        aria-label={`Recta numérica partiendo de ${visual.start} con salto ${visual.delta}`}
      >
        <line x1={20} y1={82} x2={400} y2={82} stroke="#334155" strokeWidth={2} />
        <line x1={toX(0)} y1={70} x2={toX(0)} y2={94} stroke="#0F172A" strokeWidth={2.5} />
        <text x={toX(0)} y={110} textAnchor="middle" fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#0F172A">
          0
        </text>
        <path
          d={`M ${sx} 76 Q ${mid} 22 ${ex} 76`}
          fill="none"
          stroke={visual.delta >= 0 ? '#2563EB' : '#DC2626'}
          strokeWidth={2.5}
          strokeDasharray="5 4"
        />
        <text x={mid} y={36} textAnchor="middle" fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill={visual.delta >= 0 ? '#1D4ED8' : '#B91C1C'}>
          {visual.delta >= 0 ? `+${visual.delta}` : `${visual.delta}`}
        </text>
        <circle cx={sx} cy={82} r={6} fill="#FFFFFF" stroke="#0F172A" strokeWidth={2.5} />
        <text x={sx} y={108} textAnchor="middle" fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={600} fill="#334155">
          {visual.start}
        </text>
        <circle cx={ex} cy={82} r={6} fill="#2563EB" stroke="#FFFFFF" strokeWidth={2} />
        <text x={ex} y={108} textAnchor="middle" fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#1D4ED8">
          ?
        </text>
      </svg>
    );
  }

  if (visual.kind === 'ratio-bar') {
    const sum = visual.partA + visual.partB;
    const pctA = (visual.partA / sum) * 100;
    return (
      <div className="max-w-md mx-auto space-y-2 py-2">
        <div className="flex justify-between text-xs font-mono text-slate-600">
          <span>{visual.labelA}</span>
          <span>{visual.labelB}</span>
        </div>
        <div className="h-9 w-full rounded-lg overflow-hidden flex border border-slate-200">
          <div
            style={{ width: `${pctA}%` }}
            className="bg-[#2563EB] text-white font-mono text-xs font-semibold flex items-center justify-center"
          >
            {Math.round(pctA)}%
          </div>
          <div
            style={{ width: `${100 - pctA}%` }}
            className="bg-slate-200 text-slate-700 font-mono text-xs font-semibold flex items-center justify-center"
          >
            {Math.round(100 - pctA)}%
          </div>
        </div>
      </div>
    );
  }

  if (visual.kind === 'balance-scale') {
    return (
      <svg
        viewBox="0 0 400 135"
        className="w-full max-w-md mx-auto h-auto"
        role="img"
        aria-label={`Balanza equilibrada con ${visual.a}x más ${visual.b} igual a ${visual.c}`}
      >
        <rect x={160} y={118} width={80} height={10} rx={4} fill="#334155" />
        <rect x={195} y={32} width={10} height={88} fill="#475569" />
        <rect x={60} y={28} width={280} height={7} rx={3.5} fill="#0F172A" />
        <line x1={110} y1={35} x2={85} y2={88} stroke="#94A3B8" strokeWidth={1.6} />
        <line x1={110} y1={35} x2={135} y2={88} stroke="#94A3B8" strokeWidth={1.6} />
        <rect x={66} y={88} width={88} height={8} rx={4} fill="#CBD5E1" />
        <line x1={290} y1={35} x2={265} y2={88} stroke="#94A3B8" strokeWidth={1.6} />
        <line x1={290} y1={35} x2={315} y2={88} stroke="#94A3B8" strokeWidth={1.6} />
        <rect x={246} y={88} width={88} height={8} rx={4} fill="#CBD5E1" />

        <rect x={76} y={60} width={34} height={26} rx={5} fill="#2563EB" />
        <text x={93} y={78} textAnchor="middle" fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#FFFFFF">
          {visual.a === 1 ? 'x' : `${visual.a}x`}
        </text>
        <rect x={115} y={64} width={30} height={22} rx={5} fill="#FEF3C7" stroke="#D97706" />
        <text x={130} y={79} textAnchor="middle" fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#92400E">
          +{visual.b}
        </text>
        <rect x={265} y={58} width={50} height={28} rx={5} fill="#FEF3C7" stroke="#D97706" />
        <text x={290} y={76} textAnchor="middle" fontSize={13} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#92400E">
          {visual.c}
        </text>
      </svg>
    );
  }

  if (visual.kind === 'cartesian-line') {
    const cx = 140;
    const cy = 78;
    const u = 14;
    const x1 = -6;
    const y1 = visual.m * x1 + visual.b;
    const x2 = 6;
    const y2 = visual.m * x2 + visual.b;
    return (
      <svg
        viewBox="0 0 280 156"
        className="w-full max-w-xs mx-auto h-auto"
        role="img"
        aria-label="Plano cartesiano de referencia"
      >
        <rect x={8} y={6} width={264} height={144} rx={8} fill="#FAFCFF" stroke="#E2E8F0" />
        <line x1={20} y1={cy} x2={260} y2={cy} stroke="#64748B" strokeWidth={1.5} />
        <line x1={cx} y1={14} x2={cx} y2={142} stroke="#64748B" strokeWidth={1.5} />
        <line
          x1={cx + x1 * u}
          y1={cy - y1 * u}
          x2={cx + x2 * u}
          y2={cy - y2 * u}
          stroke="#2563EB"
          strokeWidth={2.5}
          clipPath="inset(0)"
        />
        <circle cx={cx} cy={Math.max(18, Math.min(138, cy - visual.b * u))} r={4.5} fill="#059669" />
        <text x={252} y={cy - 6} fontSize={11} fontFamily="IBM Plex Mono, monospace" fill="#334155">x</text>
        <text x={cx + 6} y={24} fontSize={11} fontFamily="IBM Plex Mono, monospace" fill="#334155">y</text>
      </svg>
    );
  }

  if (visual.kind === 'right-triangle') {
    return (
      <svg
        viewBox="0 0 340 150"
        className="w-full max-w-xs mx-auto h-auto"
        role="img"
        aria-label={`Triángulo rectángulo con catetos ${visual.a} y ${visual.b}`}
      >
        <polygon points="85,124 255,124 85,30" fill="#DBEAFE" fillOpacity={0.55} stroke="#0F172A" strokeWidth={2.2} />
        <polyline points="99,124 99,110 85,110" fill="none" stroke="#0F172A" strokeWidth={1.6} />
        <text x={66} y={82} textAnchor="end" fontSize={13} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#1D4ED8">
          {visual.unknown === 'a' ? 'a = ?' : `a = ${visual.a}`}
        </text>
        <text x={170} y={144} textAnchor="middle" fontSize={13} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#047857">
          b = {visual.b}
        </text>
        <text x={182} y={66} fontSize={13} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#B45309">
          {visual.unknown === 'c' ? 'c = ?' : `c = ${visual.c}`}
        </text>
        {(visual.unknown === 'sin' || visual.unknown === 'tan') && (
          <text x={222} y={116} fontSize={13} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#DC2626">
            θ
          </text>
        )}
      </svg>
    );
  }

  if (visual.kind === 'unit-stairs') {
    const count = visual.steps.length;
    const goingDown = visual.toIndex >= visual.fromIndex;
    const minI = Math.min(visual.fromIndex, visual.toIndex);
    const maxI = Math.max(visual.fromIndex, visual.toIndex);
    const stepW = Math.min(54, 340 / Math.max(count, 1));
    const dx = count > 1 ? (360 - stepW) / (count - 1) : 0;
    const dy = count > 1 ? 82 / (count - 1) : 0;

    return (
      <svg
        viewBox="0 0 420 148"
        className="w-full max-w-md mx-auto h-auto"
        role="img"
        aria-label={`Escalera de conversión desde ${visual.steps[visual.fromIndex]} hacia ${visual.steps[visual.toIndex]}`}
      >
        <text x={24} y={18} fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#334155">
          {visual.inputValue} · {visual.stepFactor}
        </text>
        <text
          x={396}
          y={18}
          textAnchor="end"
          fontSize={11}
          fontFamily="IBM Plex Mono, monospace"
          fontWeight={700}
          fill={goingDown ? '#1D4ED8' : '#B45309'}
        >
          {goingDown ? 'Bajar peldaños (×)' : 'Subir peldaños (÷)'}
        </text>
        {visual.steps.map((step, i) => {
          const x = 24 + i * dx;
          const y = 30 + i * dy;
          const isFrom = i === visual.fromIndex;
          const isTo = i === visual.toIndex;
          const inPath = i >= minI && i <= maxI;
          return (
            <g key={step}>
              <rect
                x={x}
                y={y}
                width={stepW}
                height={26}
                rx={6}
                fill={isFrom ? '#2563EB' : isTo ? '#059669' : inPath ? '#DBEAFE' : '#F8FAFC'}
                stroke={isFrom ? '#1D4ED8' : isTo ? '#047857' : inPath ? '#60A5FA' : '#CBD5E1'}
                strokeWidth={isFrom || isTo ? 2 : 1.3}
              />
              <text
                x={x + stepW / 2}
                y={y + 17}
                textAnchor="middle"
                fontSize={11}
                fontFamily="IBM Plex Mono, monospace"
                fontWeight={700}
                fill={isFrom || isTo ? '#FFFFFF' : '#0F172A'}
              >
                {step}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  if (visual.kind === 'word-problem') {
    return (
      <div className="max-w-lg mx-auto rounded-xl bg-white border border-slate-200 p-4 text-left space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 text-xs">
          <span className="font-semibold text-slate-900">Esquema de resolución (Pólya)</span>
          <span className="font-mono text-slate-500">{visual.contextLabel}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <div className="font-semibold text-slate-700">Datos conocidos</div>
            <ul className="space-y-1 text-slate-600 font-mono">
              {visual.datos.map((dato, i) => (
                <li key={i}>· {dato}</li>
              ))}
            </ul>
          </div>
          <div className="space-y-2">
            <div>
              <div className="font-semibold text-[#1D4ED8]">Incógnita</div>
              <div className="text-slate-700 mt-0.5">{visual.incognita}</div>
            </div>
            <div>
              <div className="font-semibold text-[#047857]">Estrategia</div>
              <div className="text-slate-600 mt-0.5">{visual.estrategia}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (visual.kind === 'power-square') {
    if (visual.mode === 'identity') {
      const total = visual.a + visual.b;
      const box = 104;
      const wA = Math.max(30, Math.min(box - 26, (visual.a / Math.max(1, total)) * box));
      const wB = box - wA;
      return (
        <svg
          viewBox="0 0 360 144"
          className="w-full max-w-sm mx-auto h-auto"
          role="img"
          aria-label={`Diagrama geométrico de identidad ${visual.label}`}
        >
          <rect x={44} y={20} width={wA - 2} height={wA - 2} rx={4} fill="#DBEAFE" stroke="#2563EB" strokeWidth={1.6} />
          <text x={44 + (wA - 2) / 2} y={20 + (wA - 2) / 2 + 4} textAnchor="middle" fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#1E40AF">
            a²
          </text>
          <rect x={44 + wA + 1} y={20} width={wB - 1} height={wA - 2} rx={4} fill="#FEF3C7" stroke="#D97706" strokeWidth={1.6} />
          <text x={44 + wA + 1 + (wB - 1) / 2} y={20 + (wA - 2) / 2 + 4} textAnchor="middle" fontSize={10} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#92400E">
            ab
          </text>
          <rect x={44} y={20 + wA + 1} width={wA - 2} height={wB - 1} rx={4} fill="#FEF3C7" stroke="#D97706" strokeWidth={1.6} />
          <text x={44 + (wA - 2) / 2} y={20 + wA + 1 + (wB - 1) / 2 + 4} textAnchor="middle" fontSize={10} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#92400E">
            ab
          </text>
          <rect x={44 + wA + 1} y={20 + wA + 1} width={wB - 1} height={wB - 1} rx={4} fill="#D1FAE5" stroke="#059669" strokeWidth={1.6} />
          <text x={44 + wA + 1 + (wB - 1) / 2} y={20 + wA + 1 + (wB - 1) / 2 + 4} textAnchor="middle" fontSize={10} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#065F46">
            b²
          </text>
          <text x={175} y={62} fontSize={13} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#0F172A">
            {visual.label}
          </text>
          <text x={175} y={84} fontSize={11} fontFamily="IBM Plex Mono, monospace" fill="#475569">
            a = {visual.a}, b = {visual.b}
          </text>
          <text x={175} y={104} fontSize={11} fontFamily="Plus Jakarta Sans, sans-serif" fill="#64748B">
            Recuerda sumar las 4 regiones
          </text>
        </svg>
      );
    }

    return (
      <svg
        viewBox="0 0 360 132"
        className="w-full max-w-sm mx-auto h-auto"
        role="img"
        aria-label={`Representación de potencia ${visual.label}`}
      >
        <rect x={44} y={22} width={88} height={88} rx={8} fill="#DBEAFE" stroke="#2563EB" strokeWidth={2} />
        <text x={88} y={71} textAnchor="middle" fontSize={16} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#1D4ED8">
          {visual.a}^{visual.b}
        </text>
        <text x={156} y={56} fontSize={13} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#0F172A">
          {visual.label}
        </text>
        <text x={156} y={78} fontSize={11} fontFamily="IBM Plex Mono, monospace" fill="#475569">
          Base: {visual.a} · Exponente: {visual.b}
        </text>
      </svg>
    );
  }

  if (visual.kind === 'solid-3d') {
    if (visual.shape === 'cylinder') {
      return (
        <svg
          viewBox="0 0 360 152"
          className="w-full max-w-sm mx-auto h-auto"
          role="img"
          aria-label={`Cilindro con ${visual.dim1Label} y ${visual.dim2Label}`}
        >
          <ellipse cx={130} cy={38} rx={48} ry={16} fill="#DBEAFE" stroke="#2563EB" strokeWidth={2} />
          <line x1={82} y1={38} x2={82} y2={114} stroke="#2563EB" strokeWidth={2} />
          <line x1={178} y1={38} x2={178} y2={114} stroke="#2563EB" strokeWidth={2} />
          <path d="M 82 114 A 48 16 0 0 0 178 114" fill="#DBEAFE" fillOpacity={0.5} stroke="#2563EB" strokeWidth={2} />
          <path d="M 82 114 A 48 16 0 0 1 178 114" fill="none" stroke="#93C5FD" strokeWidth={1.4} strokeDasharray="4 3" />
          <line x1={130} y1={38} x2={178} y2={38} stroke="#D97706" strokeWidth={1.8} />
          <text x={204} y={64} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#B45309">
            {visual.dim1Label}
          </text>
          <text x={204} y={88} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#1D4ED8">
            {visual.dim2Label}
          </text>
        </svg>
      );
    }

    if (visual.shape === 'thales') {
      return (
        <svg
          viewBox="0 0 380 148"
          className="w-full max-w-sm mx-auto h-auto"
          role="img"
          aria-label="Triángulos semejantes del Teorema de Tales"
        >
          <line x1={30} y1={120} x2={350} y2={120} stroke="#334155" strokeWidth={2} />
          {/* Tall object */}
          <line x1={76} y1={26} x2={76} y2={120} stroke="#2563EB" strokeWidth={3} />
          <line x1={76} y1={26} x2={220} y2={120} stroke="#D97706" strokeWidth={1.6} strokeDasharray="5 4" />
          <text x={44} y={76} fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#1D4ED8">
            H = ?
          </text>
          <text x={148} y={138} textAnchor="middle" fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={600} fill="#334155">
            {visual.dim1Label}
          </text>
          {/* Small reference */}
          <line x1={264} y1={72} x2={264} y2={120} stroke="#059669" strokeWidth={3} />
          <line x1={264} y1={72} x2={336} y2={120} stroke="#D97706" strokeWidth={1.6} strokeDasharray="5 4" />
          <text x={256} y={96} textAnchor="end" fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#047857">
            {visual.dim2Label}
          </text>
          {visual.dim3Label && (
            <text x={300} y={138} textAnchor="middle" fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={600} fill="#334155">
              {visual.dim3Label}
            </text>
          )}
        </svg>
      );
    }

    // prism
    return (
      <svg
        viewBox="0 0 360 152"
        className="w-full max-w-sm mx-auto h-auto"
        role="img"
        aria-label={`Prisma rectangular con ${visual.dim1Label}, ${visual.dim2Label}`}
      >
        <polygon points="72,56 168,56 202,32 106,32" fill="#DBEAFE" stroke="#2563EB" strokeWidth={1.8} />
        <rect x={72} y={56} width={96} height={66} fill="#EFF6FF" stroke="#2563EB" strokeWidth={1.8} />
        <polygon points="168,56 202,32 202,98 168,122" fill="#BFDBFE" stroke="#2563EB" strokeWidth={1.8} />
        <text x={220} y={54} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#1D4ED8">
          {visual.dim1Label}
        </text>
        <text x={220} y={78} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#047857">
          {visual.dim2Label}
        </text>
        {visual.dim3Label && (
          <text x={220} y={102} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#B45309">
            {visual.dim3Label}
          </text>
        )}
      </svg>
    );
  }

  if (visual.kind === 'clock-face') {
    const cx = 84;
    const cy = 76;
    const r = 56;
    const minRad = ((visual.minute * 6 - 90) * Math.PI) / 180;
    const hrRad = ((((visual.hour % 12) + visual.minute / 60) * 30 - 90) * Math.PI) / 180;
    return (
      <div className="flex flex-wrap items-center justify-center gap-6 py-1">
        <svg
          viewBox="0 0 168 152"
          className="w-36 h-32 shrink-0"
          role="img"
          aria-label={`Reloj marcando ${visual.hour}:${String(visual.minute).padStart(2, '0')}`}
        >
          <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke="#0F172A" strokeWidth={2.4} />
          {[12, 3, 6, 9].map((n) => {
            const a = ((n * 30 - 90) * Math.PI) / 180;
            return (
              <text
                key={n}
                x={cx + 42 * Math.cos(a)}
                y={cy + 42 * Math.sin(a) + 4}
                textAnchor="middle"
                fontSize={10}
                fontFamily="IBM Plex Mono, monospace"
                fontWeight={700}
                fill="#475569"
              >
                {n}
              </text>
            );
          })}
          <line
            x1={cx}
            y1={cy}
            x2={cx + 28 * Math.cos(hrRad)}
            y2={cy + 28 * Math.sin(hrRad)}
            stroke="#0F172A"
            strokeWidth={4.5}
            strokeLinecap="round"
          />
          <line
            x1={cx}
            y1={cy}
            x2={cx + 42 * Math.cos(minRad)}
            y2={cy + 42 * Math.sin(minRad)}
            stroke="#2563EB"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <circle cx={cx} cy={cy} r={4} fill="#2563EB" />
        </svg>
        <div className="font-mono text-xs space-y-1.5 text-slate-700">
          <div className="text-slate-500">Referencia en el reloj</div>
          <div className="text-lg font-bold text-slate-900 tabular-nums">
            {visual.hour}:{String(visual.minute).padStart(2, '0')}
          </div>
          {visual.deltaLabel && (
            <div className="font-semibold text-[#2563EB]">{visual.deltaLabel}</div>
          )}
        </div>
      </div>
    );
  }

  if (visual.kind === 'angle-arc') {
    if (visual.shape === 'circle') {
      return (
        <svg
          viewBox="0 0 340 144"
          className="w-full max-w-xs mx-auto h-auto"
          role="img"
          aria-label={`Círculo con ${visual.label}`}
        >
          <circle cx={112} cy={72} r={52} fill="#DBEAFE" fillOpacity={0.55} stroke="#2563EB" strokeWidth={2.2} />
          <line x1={112} y1={72} x2={164} y2={72} stroke="#D97706" strokeWidth={2.4} />
          <circle cx={112} cy={72} r={3.5} fill="#0F172A" />
          <text x={186} y={64} fontSize={13} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#B45309">
            {visual.label}
          </text>
          {visual.secondLabel && (
            <text x={186} y={86} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={600} fill="#1D4ED8">
              {visual.secondLabel}
            </text>
          )}
        </svg>
      );
    }

    if (visual.shape === 'triangle') {
      return (
        <svg
          viewBox="0 0 360 144"
          className="w-full max-w-sm mx-auto h-auto"
          role="img"
          aria-label={`Ángulos en triángulo o polígono: ${visual.label}`}
        >
          <polygon points="62,118 194,118 122,26" fill="#DBEAFE" fillOpacity={0.6} stroke="#2563EB" strokeWidth={2.2} />
          <text x={218} y={60} fontSize={13} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#1D4ED8">
            {visual.label}
          </text>
          {visual.secondLabel && (
            <text x={218} y={84} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#047857">
              {visual.secondLabel}
            </text>
          )}
        </svg>
      );
    }

    const deg = Math.max(15, Math.min(355, visual.degrees));
    const ax = 122;
    const ay = 104;
    const rad = (-deg * Math.PI) / 180;
    const rLine = 68;
    const rArc = 34;
    const x2 = ax + rLine * Math.cos(rad);
    const y2 = ay + rLine * Math.sin(rad);
    const arcX = ax + rArc * Math.cos(rad);
    const arcY = ay + rArc * Math.sin(rad);
    const large = deg > 180 ? 1 : 0;

    return (
      <svg
        viewBox="0 0 360 146"
        className="w-full max-w-sm mx-auto h-auto"
        role="img"
        aria-label={`Diagrama de ángulo ${visual.label}`}
      >
        <path
          d={`M ${ax} ${ay} L ${ax + rArc} ${ay} A ${rArc} ${rArc} 0 ${large} 0 ${arcX} ${arcY} Z`}
          fill="#DBEAFE"
          stroke="#2563EB"
          strokeWidth={1.6}
        />
        <line x1={ax} y1={ay} x2={ax + rLine} y2={ay} stroke="#0F172A" strokeWidth={2.2} />
        <line x1={ax} y1={ay} x2={x2} y2={y2} stroke="#2563EB" strokeWidth={2.6} strokeLinecap="round" />
        <circle cx={ax} cy={ay} r={3.5} fill="#0F172A" />
        <text x={216} y={64} fontSize={13} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#1D4ED8">
          {visual.label}
        </text>
        {visual.secondLabel && (
          <text x={216} y={86} fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={600} fill="#475569">
            {visual.secondLabel}
          </text>
        )}
      </svg>
    );
  }

  if (visual.kind === 'bar-chart') {
    const maxVal = Math.max(1, ...visual.bars.map((b) => b.value));
    const colors = ['#2563EB', '#059669', '#D97706', '#6366F1'];
    return (
      <svg
        viewBox="0 0 400 156"
        className="w-full max-w-md mx-auto h-auto"
        role="img"
        aria-label={`Gráfico de barras: ${visual.title}`}
      >
        <text x={200} y={16} textAnchor="middle" fontSize={11} fontFamily="Plus Jakarta Sans, sans-serif" fontWeight={700} fill="#334155">
          {visual.title}
        </text>
        <line x1={32} y1={126} x2={368} y2={126} stroke="#334155" strokeWidth={1.8} />
        {visual.bars.map((bar, i) => {
          const barW = 54;
          const gap = 26;
          const totalW = visual.bars.length * barW + (visual.bars.length - 1) * gap;
          const startX = (400 - totalW) / 2;
          const x = startX + i * (barW + gap);
          const h = Math.max(14, (bar.value / maxVal) * 84);
          const y = 126 - h;
          return (
            <g key={bar.label}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={h}
                rx={6}
                fill={colors[i % colors.length]}
                fillOpacity={0.85}
              />
              <text
                x={x + barW / 2}
                y={y - 6}
                textAnchor="middle"
                fontSize={12}
                fontFamily="IBM Plex Mono, monospace"
                fontWeight={700}
                fill="#0F172A"
              >
                {bar.value}
              </text>
              <text
                x={x + barW / 2}
                y={144}
                textAnchor="middle"
                fontSize={11}
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight={600}
                fill="#475569"
              >
                {bar.label}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  if (visual.kind === 'mult-array') {
    const rows = Math.min(10, Math.max(1, visual.rows));
    const cols = Math.min(10, Math.max(1, visual.cols));
    const cell = Math.min(16, Math.floor(150 / Math.max(rows, cols)));
    const gap = 3;
    const gridW = cols * cell + (cols - 1) * gap;
    const gridH = rows * cell + (rows - 1) * gap;
    const startX = Math.max(46, (380 - gridW) / 2);
    const startY = Math.max(24, (148 - gridH) / 2);

    return (
      <svg
        viewBox="0 0 380 162"
        className="w-full max-w-md mx-auto h-auto"
        role="img"
        aria-label={`Matriz de multiplicación de ${rows} filas por ${cols} columnas`}
      >
        <text
          x={startX - 14}
          y={startY + gridH / 2 + 4}
          textAnchor="end"
          fontSize={12}
          fontFamily="IBM Plex Mono, monospace"
          fontWeight={700}
          fill="#1D4ED8"
        >
          {rows}
        </text>
        <text
          x={startX + gridW / 2}
          y={startY - 8}
          textAnchor="middle"
          fontSize={12}
          fontFamily="IBM Plex Mono, monospace"
          fontWeight={700}
          fill="#047857"
        >
          {cols}
        </text>
        {Array.from({ length: rows }).map((_, r) =>
          Array.from({ length: cols }).map((__, c) => {
            const isSecondBlock = visual.highlightSplitRow !== undefined && r >= visual.highlightSplitRow;
            return (
              <rect
                key={`${r}-${c}`}
                x={startX + c * (cell + gap)}
                y={startY + r * (cell + gap)}
                width={cell}
                height={cell}
                rx={Math.max(3, cell * 0.28)}
                fill={isSecondBlock ? '#F59E0B' : '#2563EB'}
                fillOpacity={0.85}
              />
            );
          })
        )}
        {visual.caption && (
          <text
            x={190}
            y={154}
            textAnchor="middle"
            fontSize={11}
            fontFamily="IBM Plex Mono, monospace"
            fontWeight={600}
            fill="#475569"
          >
            {visual.caption}
          </text>
        )}
      </svg>
    );
  }

  if (visual.kind === 'treasure-grid') {
    const maxC = visual.maxCoord;
    const padL = 36;
    const padB = 26;
    const padT = 16;
    const size = 112;
    const step = size / maxC;
    const toX = (x: number) => padL + x * step;
    const toY = (y: number) => padT + (maxC - y) * step;
    const endX = Math.min(maxC, Math.max(0, visual.startX + (visual.dx ?? 0)));
    const endY = Math.min(maxC, Math.max(0, visual.startY + (visual.dy ?? 0)));

    return (
      <svg
        viewBox="0 0 360 156"
        className="w-full max-w-sm mx-auto h-auto"
        role="img"
        aria-label={`Mapa de coordenadas: ${visual.caption}`}
      >
        <rect x={padL} y={padT} width={size} height={size} fill="#FAFCFF" stroke="#CBD5E1" strokeWidth={1.2} />
        {Array.from({ length: maxC + 1 }).map((_, i) => (
          <g key={i}>
            <line x1={toX(i)} y1={padT} x2={toX(i)} y2={padT + size} stroke="#E2E8F0" strokeWidth={1} />
            <line x1={padL} y1={toY(i)} x2={padL + size} y2={toY(i)} stroke="#E2E8F0" strokeWidth={1} />
            {i % 2 === 0 && (
              <>
                <text x={toX(i)} y={padT + size + 13} textAnchor="middle" fontSize={9} fontFamily="IBM Plex Mono, monospace" fill="#64748B">
                  {i}
                </text>
                <text x={padL - 8} y={toY(i) + 3} textAnchor="end" fontSize={9} fontFamily="IBM Plex Mono, monospace" fill="#64748B">
                  {i}
                </text>
              </>
            )}
          </g>
        ))}
        {/* Path L-route */}
        <polyline
          points={`${toX(visual.startX)},${toY(visual.startY)} ${toX(endX)},${toY(visual.startY)} ${toX(endX)},${toY(endY)}`}
          fill="none"
          stroke="#2563EB"
          strokeWidth={2.2}
          strokeDasharray="4 3"
        />
        <circle cx={toX(visual.startX)} cy={toY(visual.startY)} r={4.5} fill="#0F172A" />
        <circle cx={toX(endX)} cy={toY(endY)} r={5} fill="#D97706" stroke="#FFFFFF" strokeWidth={1.5} />
        <text x={172} y={56} fontSize={12} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#0F172A">
          {visual.caption}
        </text>
        <text x={172} y={78} fontSize={11} fontFamily="Plus Jakarta Sans, sans-serif" fill="#475569">
          1º Eje X (horizontal)
        </text>
        <text x={172} y={96} fontSize={11} fontFamily="Plus Jakarta Sans, sans-serif" fill="#475569">
          2º Eje Y (vertical)
        </text>
        <text x={172} y={118} fontSize={10} fontFamily="IBM Plex Mono, monospace" fill="#B45309" fontWeight={600}>
          Norte ↑ · Este →
        </text>
        <text x={padL + size + 6} y={padT + size + 4} fontSize={10} fontFamily="IBM Plex Mono, monospace" fill="#334155">
          X
        </text>
        <text x={padL - 4} y={padT - 4} fontSize={10} fontFamily="IBM Plex Mono, monospace" fill="#334155">
          Y
        </text>
        <title>{padB}</title>
      </svg>
    );
  }

  if (visual.kind === 'roman-plaque') {
    return (
      <div className="max-w-sm mx-auto rounded-xl border border-amber-200 bg-amber-50/60 px-6 py-4 text-center space-y-2">
        <div className="text-[11px] font-medium text-amber-800">Tabla de descifrado</div>
        <div className="font-display text-3xl font-bold tracking-widest text-slate-900 tabular-nums">
          {visual.roman}
        </div>
        <div className="text-xs font-mono text-slate-600">{visual.subtitle}</div>
      </div>
    );
  }

  // spinner
  const cx = 75;
  const cy = 75;
  const r = 58;
  const sweep = (visual.favorable / Math.max(1, visual.total)) * 360;
  const endRad = ((sweep - 90) * Math.PI) / 180;
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const large = sweep > 180 ? 1 : 0;

  return (
    <div className="flex items-center justify-center gap-6 py-1">
      <svg
        viewBox="0 0 150 150"
        className="w-32 h-32 shrink-0"
        role="img"
        aria-label={`Ruleta con ${visual.favorable} de ${visual.total} sectores favorables`}
      >
        <circle cx={cx} cy={cy} r={r} fill="#E2E8F0" stroke="#94A3B8" strokeWidth={1.8} />
        {visual.favorable > 0 && visual.favorable < visual.total && (
          <path
            d={`M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`}
            fill="#2563EB"
            stroke="#FFFFFF"
            strokeWidth={2}
          />
        )}
        <circle cx={cx} cy={cy} r={6} fill="#FFFFFF" stroke="#0F172A" strokeWidth={2.5} />
      </svg>
      <div className="text-xs space-y-1.5 font-mono text-slate-700">
        <div>
          <span className="text-slate-500">Favorables ({visual.label}):</span>{' '}
          <strong className="text-[#2563EB]">{visual.favorable}</strong>
        </div>
        <div>
          <span className="text-slate-500">Total de casos:</span> <strong>{visual.total}</strong>
        </div>
      </div>
    </div>
  );
}
