import { useState } from 'react';
import { CheckCircle2, Compass, RotateCcw, Sparkles } from 'lucide-react';

interface ClockMission {
  id: string;
  story: string;
  startH: number;
  startM: number;
  targetH: number;
  targetM: number;
  hint: string;
}

const CLOCK_MISSIONS: ClockMission[] = [
  {
    id: 'cm-1',
    story: 'El tren espacial sale a las 3:20 y el viaje dura 55 minutos. Ajusta las agujas a la hora de llegada.',
    startH: 3,
    startM: 20,
    targetH: 4,
    targetM: 15,
    hint: 'De 3:20 a 4:00 van 40 minutos; aún te quedan 15 minutos más hasta las 4:15.',
  },
  {
    id: 'cm-2',
    story: 'La película empieza a las 6:45 y dura 1 hora y 30 minutos. ¿A qué hora se encienden las luces?',
    startH: 6,
    startM: 45,
    targetH: 8,
    targetM: 15,
    hint: 'Suma primero 1 hora (7:45) y luego 30 minutos (15 hasta las 8:00 y 15 más → 8:15).',
  },
  {
    id: 'cm-3',
    story: 'Metes una pizza al horno a las 11:35 durante 40 minutos. Pon el reloj en el momento de sacarla.',
    startH: 11,
    startM: 35,
    targetH: 12,
    targetM: 15,
    hint: 'De 11:35 a 12:00 pasan 25 minutos; suma los 15 minutos restantes para llegar a las 12:15.',
  },
  {
    id: 'cm-4',
    story: 'Tu partido de baloncesto acaba a las 5:10 y duró 45 minutos. Retrocede el reloj hasta la hora de inicio.',
    startH: 5,
    startM: 10,
    targetH: 4,
    targetM: 25,
    hint: 'Retrocede 10 min hasta las 5:00 y luego 35 min más hacia atrás (60 − 35 = 25 → 4:25).',
  },
];

interface AngleMission {
  id: string;
  prompt: string;
  targetDeg: number;
  hint: string;
}

const ANGLE_MISSIONS: AngleMission[] = [
  {
    id: 'am-1',
    prompt: 'Apunta el radar del robot exactamente a una esquina recta (90°).',
    targetDeg: 90,
    hint: 'Un ángulo recto equivale a un cuarto de vuelta completa: 90° exactos.',
  },
  {
    id: 'am-2',
    prompt: 'Gira el brazo hasta formar un ángulo obtuso exacto de 135°.',
    targetDeg: 135,
    hint: '135° está justo a mitad de camino entre 90° (recto) y 180° (llano).',
  },
  {
    id: 'am-3',
    prompt: 'Dos ángulos suman una línea recta (180°). Si uno mide 65°, apunta el radar al ángulo que falta.',
    targetDeg: 115,
    hint: 'Resta 180° − 65° = 115°.',
  },
  {
    id: 'am-4',
    prompt: 'Gira el robot tres cuartos de vuelta completa desde 0°.',
    targetDeg: 270,
    hint: 'Cada cuarto de vuelta vale 90°: 3 × 90° = 270°.',
  },
];

function describeTimeInSpanish(hour: number, minute: number): string {
  const h12 = ((hour - 1 + 12) % 12) + 1;
  const nextH = (h12 % 12) + 1;
  const prefix = (h: number) => (h === 1 ? 'La 1' : `Las ${h}`);
  if (minute === 0) return `${prefix(h12)} en punto`;
  if (minute === 15) return `${prefix(h12)} y cuarto`;
  if (minute === 30) return `${prefix(h12)} y media`;
  if (minute === 45) return `${prefix(nextH)} menos cuarto`;
  if (minute > 35) return `${prefix(nextH)} menos ${60 - minute}`;
  return `${prefix(h12)} y ${minute}`;
}

function classifyAngle(deg: number): { name: string; colorClass: string } {
  if (deg === 0) return { name: 'Nulo (0°)', colorClass: 'text-slate-600' };
  if (deg < 90) return { name: 'Agudo (< 90°)', colorClass: 'text-[#059669]' };
  if (deg === 90) return { name: 'Recto (90° exactos)', colorClass: 'text-[#2563EB]' };
  if (deg < 180) return { name: 'Obtuso (91°–179°)', colorClass: 'text-[#D97706]' };
  if (deg === 180) return { name: 'Llano (180° exactos)', colorClass: 'text-[#2563EB]' };
  if (deg < 360) return { name: 'Cóncavo (> 180°)', colorClass: 'text-purple-700' };
  return { name: 'Completo (360°)', colorClass: 'text-[#059669]' };
}

export function ClockAnglesLab() {
  const [subMode, setSubMode] = useState<'reloj' | 'angulos'>('reloj');

  // Clock state
  const [hour, setHour] = useState(3);
  const [minute, setMinute] = useState(20);
  const [clockMissionIdx, setClockMissionIdx] = useState(0);
  const [clockFeedback, setClockFeedback] = useState<null | { ok: boolean; msg: string }>(null);
  const [clockSolved, setClockSolved] = useState(0);

  // Angle state
  const [degrees, setDegrees] = useState(60);
  const [angleMissionIdx, setAngleMissionIdx] = useState(0);
  const [angleFeedback, setAngleFeedback] = useState<null | { ok: boolean; msg: string }>(null);
  const [angleSolved, setAngleSolved] = useState(0);

  const activeClockMission = CLOCK_MISSIONS[clockMissionIdx % CLOCK_MISSIONS.length];
  const activeAngleMission = ANGLE_MISSIONS[angleMissionIdx % ANGLE_MISSIONS.length];

  const adjustMinutes = (delta: number) => {
    const total = ((hour % 12) * 60 + minute + delta + 720) % 720;
    const nextH = Math.floor(total / 60) || 12;
    const nextM = total % 60;
    setHour(nextH);
    setMinute(nextM);
    setClockFeedback(null);
  };

  const handleCheckClockMission = () => {
    const hMatch = (hour % 12) === (activeClockMission.targetH % 12);
    const mMatch = minute === activeClockMission.targetM;
    if (hMatch && mMatch) {
      setClockSolved((s) => s + 1);
      setClockFeedback({
        ok: true,
        msg: `¡Misión cumplida! Exactamente ${activeClockMission.targetH}:${String(activeClockMission.targetM).padStart(2, '0')} (${describeTimeInSpanish(activeClockMission.targetH, activeClockMission.targetM)}).`,
      });
    } else {
      setClockFeedback({
        ok: false,
        msg: `Aún no coincide. Pista: ${activeClockMission.hint}`,
      });
    }
  };

  const handleNextClockMission = () => {
    const nextIdx = (clockMissionIdx + 1) % CLOCK_MISSIONS.length;
    setClockMissionIdx(nextIdx);
    setHour(CLOCK_MISSIONS[nextIdx].startH);
    setMinute(CLOCK_MISSIONS[nextIdx].startM);
    setClockFeedback(null);
  };

  const handleCheckAngleMission = () => {
    if (degrees === activeAngleMission.targetDeg) {
      setAngleSolved((s) => s + 1);
      setAngleFeedback({
        ok: true,
        msg: `¡Diana exacta en ${degrees}°! Radar calibrado con precisión.`,
      });
    } else {
      const diff = activeAngleMission.targetDeg - degrees;
      setAngleFeedback({
        ok: false,
        msg: `Estás en ${degrees}° (${diff > 0 ? `te faltan ${diff}°` : `te pasaste ${Math.abs(diff)}°`}). Pista: ${activeAngleMission.hint}`,
      });
    }
  };

  const handleNextAngleMission = () => {
    const nextIdx = (angleMissionIdx + 1) % ANGLE_MISSIONS.length;
    setAngleMissionIdx(nextIdx);
    setDegrees(30);
    setAngleFeedback(null);
  };

  // Clock hand geometry
  const cx = 140;
  const cy = 140;
  const minAngleRad = ((minute * 6 - 90) * Math.PI) / 180;
  const hourAngleRad = ((((hour % 12) + minute / 60) * 30 - 90) * Math.PI) / 180;
  const minX = cx + 82 * Math.cos(minAngleRad);
  const minY = cy + 82 * Math.sin(minAngleRad);
  const hourX = cx + 54 * Math.cos(hourAngleRad);
  const hourY = cy + 54 * Math.sin(hourAngleRad);

  // Protractor wedge geometry (0° points right, sweeping counter-clockwise for standard math angle)
  const px = 150;
  const py = 150;
  const pr = 98;
  const wedgeR = 54;
  const endRad = (-degrees * Math.PI) / 180;
  const rayX = px + pr * Math.cos(endRad);
  const rayY = py + pr * Math.sin(endRad);
  const arcX = px + wedgeR * Math.cos(endRad);
  const arcY = py + wedgeR * Math.sin(endRad);
  const largeArc = degrees > 180 ? 1 : 0;
  const angleClass = classifyAngle(degrees);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Stage (Left 7/12) */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSubMode('reloj')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subMode === 'reloj'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Reloj viajero
            </button>
            <button
              type="button"
              onClick={() => setSubMode('angulos')}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subMode === 'angulos'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Transportador y robot
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (subMode === 'reloj') {
                setHour(activeClockMission.startH);
                setMinute(activeClockMission.startM);
                setClockFeedback(null);
              } else {
                setDegrees(60);
                setAngleFeedback(null);
              }
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reiniciar
          </button>
        </div>

        {subMode === 'reloj' ? (
          <div className="space-y-5">
            {/* Digital + Spoken Readout */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <div className="text-xs text-slate-500">Cómo se dice en voz alta</div>
                <div className="font-display text-lg font-bold text-slate-900">
                  {describeTimeInSpanish(hour, minute)}
                </div>
              </div>
              <div className="font-mono text-2xl font-bold text-[#2563EB] tabular-nums">
                {hour}:{String(minute).padStart(2, '0')}
              </div>
            </div>

            {/* Interactive SVG Clock */}
            <div className="math-grid-bg rounded-xl border border-slate-200 p-4 flex justify-center">
              <svg
                viewBox="0 0 280 280"
                className="w-64 h-64"
                role="img"
                aria-label={`Reloj analógico marcando ${hour}:${String(minute).padStart(2, '0')}`}
              >
                <circle cx={cx} cy={cy} r={116} fill="#FFFFFF" stroke="#0F172A" strokeWidth={3} />
                <circle cx={cx} cy={cy} r={108} fill="none" stroke="#E2E8F0" strokeWidth={1.2} />

                {/* 60 minute ticks */}
                {Array.from({ length: 60 }).map((_, idx) => {
                  const a = ((idx * 6 - 90) * Math.PI) / 180;
                  const isMajor = idx % 5 === 0;
                  const r1 = isMajor ? 96 : 103;
                  const r2 = 109;
                  return (
                    <line
                      key={idx}
                      x1={cx + r1 * Math.cos(a)}
                      y1={cy + r1 * Math.sin(a)}
                      x2={cx + r2 * Math.cos(a)}
                      y2={cy + r2 * Math.sin(a)}
                      stroke={isMajor ? '#0F172A' : '#94A3B8'}
                      strokeWidth={isMajor ? 2.2 : 1}
                    />
                  );
                })}

                {/* 12 hour numerals */}
                {Array.from({ length: 12 }).map((_, i) => {
                  const num = i + 1;
                  const a = ((num * 30 - 90) * Math.PI) / 180;
                  return (
                    <text
                      key={num}
                      x={cx + 80 * Math.cos(a)}
                      y={cy + 80 * Math.sin(a) + 5}
                      textAnchor="middle"
                      fontSize={14}
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight={700}
                      fill="#1E293B"
                    >
                      {num}
                    </text>
                  );
                })}

                {/* Hour hand (short, dark) */}
                <line
                  x1={cx}
                  y1={cy}
                  x2={hourX}
                  y2={hourY}
                  stroke="#0F172A"
                  strokeWidth={6}
                  strokeLinecap="round"
                />

                {/* Minute hand (long, cobalt) */}
                <line
                  x1={cx}
                  y1={cy}
                  x2={minX}
                  y2={minY}
                  stroke="#2563EB"
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                <circle cx={cx} cy={cy} r={6} fill="#2563EB" stroke="#FFFFFF" strokeWidth={2} />
              </svg>
            </div>

            {/* Quick Time Jump Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {[
                { label: '−15 min', delta: -15 },
                { label: '−5 min', delta: -5 },
                { label: '+5 min', delta: 5 },
                { label: '+15 min', delta: 15 },
                { label: '+30 min', delta: 30 },
                { label: '+1 hora', delta: 60 },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => adjustMinutes(btn.delta)}
                  className="px-3 py-1.5 text-xs font-mono font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-800 transition-colors"
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <div className="text-xs text-slate-500">Tipo de ángulo</div>
                <div className={`font-display text-lg font-bold ${angleClass.colorClass}`}>
                  {angleClass.name}
                </div>
              </div>
              <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {degrees}°
              </div>
            </div>

            {/* Interactive 360 Protractor SVG */}
            <div className="math-grid-bg rounded-xl border border-slate-200 p-4 flex justify-center">
              <svg
                viewBox="0 0 300 300"
                className="w-72 h-72"
                role="img"
                aria-label={`Transportador circular midiendo ${degrees} grados`}
              >
                <circle cx={px} cy={py} r={pr} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.8} />

                {/* 15° ticks */}
                {Array.from({ length: 24 }).map((_, i) => {
                  const deg = i * 15;
                  const rad = (-deg * Math.PI) / 180;
                  const major = deg % 90 === 0;
                  return (
                    <line
                      key={deg}
                      x1={px + (major ? pr - 12 : pr - 6) * Math.cos(rad)}
                      y1={py + (major ? pr - 12 : pr - 6) * Math.sin(rad)}
                      x2={px + pr * Math.cos(rad)}
                      y2={py + pr * Math.sin(rad)}
                      stroke={major ? '#334155' : '#94A3B8'}
                      strokeWidth={major ? 2 : 1}
                    />
                  );
                })}

                {/* Cardinal labels */}
                <text x={px + pr + 14} y={py + 4} textAnchor="middle" fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#475569">0°</text>
                <text x={px} y={py - pr - 8} textAnchor="middle" fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#475569">90°</text>
                <text x={px - pr - 18} y={py + 4} textAnchor="middle" fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#475569">180°</text>
                <text x={px} y={py + pr + 16} textAnchor="middle" fontSize={11} fontFamily="IBM Plex Mono, monospace" fontWeight={700} fill="#475569">270°</text>

                {/* Filled Angle Sector */}
                {degrees > 0 && degrees < 360 && (
                  <path
                    d={`M ${px} ${py} L ${px + wedgeR} ${py} A ${wedgeR} ${wedgeR} 0 ${largeArc} 0 ${arcX} ${arcY} Z`}
                    fill="#DBEAFE"
                    stroke="#2563EB"
                    strokeWidth={1.6}
                  />
                )}
                {degrees === 360 && (
                  <circle cx={px} cy={py} r={wedgeR} fill="#D1FAE5" stroke="#059669" strokeWidth={2} />
                )}

                {/* Right angle square indicator */}
                {degrees === 90 && (
                  <polyline
                    points={`${px + 16},${py} ${px + 16},${py - 16} ${px},${py - 16}`}
                    fill="none"
                    stroke="#1D4ED8"
                    strokeWidth={2.2}
                  />
                )}

                {/* Base 0° ray */}
                <line x1={px} y1={py} x2={px + pr} y2={py} stroke="#0F172A" strokeWidth={2.4} />
                {/* Rotating Robot Radar Ray */}
                <line x1={px} y1={py} x2={rayX} y2={rayY} stroke="#2563EB" strokeWidth={3.5} strokeLinecap="round" />
                <circle cx={rayX} cy={rayY} r={5.5} fill="#2563EB" />
                <circle cx={px} cy={py} r={5} fill="#0F172A" />
              </svg>
            </div>

            {/* Live Complementary / Supplementary Info */}
            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Complementario (hasta 90°)</span>
                <strong className="text-slate-900 text-sm">
                  {degrees <= 90 ? `${90 - degrees}°` : 'Supera 90°'}
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500 block">Suplementario (hasta 180°)</span>
                <strong className="text-slate-900 text-sm">
                  {degrees <= 180 ? `${180 - degrees}°` : 'Supera 180°'}
                </strong>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls + Interactive Mission Game (Right 5/12) */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        {subMode === 'reloj' ? (
          <>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Mueve las agujas</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Ajusta horas y minutos y completa los viajes en el tiempo.
                </p>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <label htmlFor="clock-hour" className="text-slate-700 font-medium">Hora (aguja corta)</label>
                  <span className="font-mono tabular-nums text-slate-900">{hour} h</span>
                </div>
                <input
                  id="clock-hour"
                  type="range"
                  min={1}
                  max={12}
                  value={hour}
                  onChange={(e) => {
                    setHour(Number(e.target.value));
                    setClockFeedback(null);
                  }}
                  className="w-full accent-[#0F172A]"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <label htmlFor="clock-min" className="text-slate-700 font-medium">Minutos (aguja larga)</label>
                  <span className="font-mono tabular-nums text-[#2563EB]">{String(minute).padStart(2, '0')} min</span>
                </div>
                <input
                  id="clock-min"
                  type="range"
                  min={0}
                  max={55}
                  step={5}
                  value={minute}
                  onChange={(e) => {
                    setMinute(Number(e.target.value));
                    setClockFeedback(null);
                  }}
                  className="w-full accent-[#2563EB]"
                />
              </div>
            </div>

            {/* Interactive Clock Mission Card */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                  <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                  Misión Viaje en el Tiempo
                </span>
                <span className="font-mono text-slate-500 tabular-nums">
                  Superadas: {clockSolved}
                </span>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">{activeClockMission.story}</p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCheckClockMission}
                  className="flex-1 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors"
                >
                  Comprobar hora
                </button>
                <button
                  type="button"
                  onClick={handleNextClockMission}
                  className="px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Otra misión
                </button>
              </div>

              {clockFeedback && (
                <div
                  className={`p-3 rounded-lg text-xs leading-relaxed border ${
                    clockFeedback.ok
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  {clockFeedback.ok && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 inline mr-1.5 -mt-0.5" aria-hidden="true" />
                  )}
                  {clockFeedback.msg}
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Control del radar</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Gira el brazo de 0° a 360° o toca un ángulo notable para ver su abertura exacta.
                </p>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <label htmlFor="angle-slider" className="text-slate-700 font-medium">Abertura en grados</label>
                  <span className="font-mono tabular-nums text-[#2563EB] font-semibold">{degrees}°</span>
                </div>
                <input
                  id="angle-slider"
                  type="range"
                  min={0}
                  max={360}
                  step={5}
                  value={degrees}
                  onChange={(e) => {
                    setDegrees(Number(e.target.value));
                    setAngleFeedback(null);
                  }}
                  className="w-full accent-[#2563EB]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[30, 45, 90, 120, 135, 180, 270, 360].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setDegrees(d);
                      setAngleFeedback(null);
                    }}
                    className={`px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg border transition-colors ${
                      degrees === d
                        ? 'bg-[#2563EB] text-white border-[#1D4ED8]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {d}°
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Angle Radar Mission */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                  <Compass className="w-3.5 h-3.5 text-[#059669]" aria-hidden="true" />
                  Misión Apunta el Radar
                </span>
                <span className="font-mono text-slate-500 tabular-nums">
                  Superadas: {angleSolved}
                </span>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">{activeAngleMission.prompt}</p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCheckAngleMission}
                  className="flex-1 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-xl transition-colors"
                >
                  Comprobar ángulo
                </button>
                <button
                  type="button"
                  onClick={handleNextAngleMission}
                  className="px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Otra misión
                </button>
              </div>

              {angleFeedback && (
                <div
                  className={`p-3 rounded-lg text-xs leading-relaxed border ${
                    angleFeedback.ok
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  {angleFeedback.ok && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 inline mr-1.5 -mt-0.5" aria-hidden="true" />
                  )}
                  {angleFeedback.msg}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
