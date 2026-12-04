import { PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, Trash2, Undo2 } from 'lucide-react';

interface Stroke {
  color: string;
  width: number;
  isEraser: boolean;
  points: { x: number; y: number }[];
}

interface ScratchpadCanvasProps {
  resetNonce?: number;
}

const INK_COLORS = [
  { id: 'slate', label: 'Grafito', hex: '#0F172A' },
  { id: 'blue', label: 'Azul', hex: '#2563EB' },
  { id: 'orange', label: 'Naranja', hex: '#EA580C' },
] as const;

export function ScratchpadCanvas({ resetNonce = 0 }: ScratchpadCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const activeStrokeRef = useRef<Stroke | null>(null);

  const [inkColor, setInkColor] = useState<string>('#2563EB');
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [strokeCount, setStrokeCount] = useState(0);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const targetW = Math.max(1, Math.round(rect.width * dpr));
    const targetH = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);

    // Subtle squared notebook grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1;
    const step = 22;
    for (let x = step; x < rect.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, rect.height);
      ctx.stroke();
    }
    for (let y = step; y < rect.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(rect.width, y);
      ctx.stroke();
    }

    // Draw all stored strokes
    const allStrokes = activeStrokeRef.current
      ? [...strokesRef.current, activeStrokeRef.current]
      : strokesRef.current;

    for (const stroke of allStrokes) {
      if (stroke.points.length === 0) continue;
      ctx.beginPath();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = stroke.isEraser ? '#FFFDF8' : stroke.color;
      ctx.lineWidth = stroke.width;

      if (stroke.points.length === 1) {
        ctx.arc(stroke.points[0].x, stroke.points[0].y, stroke.width / 2, 0, Math.PI * 2);
        ctx.fillStyle = stroke.isEraser ? '#FFFDF8' : stroke.color;
        ctx.fill();
      } else {
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
        }
        ctx.stroke();
      }
    }

    ctx.restore();
  }, []);

  // Auto-clear when advancing to next question
  useEffect(() => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    redraw();
  }, [resetNonce, redraw]);

  useEffect(() => {
    redraw();
    const onResize = () => redraw();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [redraw]);

  const getRelativePoint = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getRelativePoint(e);
    activeStrokeRef.current = {
      color: inkColor,
      width: tool === 'eraser' ? 16 : 2.8,
      isEraser: tool === 'eraser',
      points: [pt],
    };
    redraw();
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!activeStrokeRef.current) return;
    activeStrokeRef.current.points.push(getRelativePoint(e));
    redraw();
  };

  const finishStroke = () => {
    if (!activeStrokeRef.current) return;
    strokesRef.current = [...strokesRef.current, activeStrokeRef.current];
    activeStrokeRef.current = null;
    setStrokeCount(strokesRef.current.length);
    redraw();
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current = strokesRef.current.slice(0, -1);
    setStrokeCount(strokesRef.current.length);
    redraw();
  };

  const handleClear = () => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    redraw();
  };

  return (
    <div className="rounded-xl border border-amber-200/90 bg-[#FFFDF8] overflow-hidden">
      <div className="px-3.5 py-2 bg-amber-50/70 border-b border-amber-200/80 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
          <PenTool className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
          <span>Cuaderno de borrador</span>
          <span className="text-[11px] font-normal text-slate-500 hidden sm:inline">
            · Dibuja tus cálculos con ratón o dedo
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {INK_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setInkColor(c.hex);
                setTool('pen');
              }}
              aria-label={`Color ${c.label}`}
              aria-pressed={tool === 'pen' && inkColor === c.hex}
              className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-transform ${
                tool === 'pen' && inkColor === c.hex
                  ? 'border-slate-900 scale-110'
                  : 'border-white shadow-2xs'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}

          <div className="w-px h-4 bg-amber-200 mx-0.5" aria-hidden="true" />

          <button
            type="button"
            onClick={() => setTool((t) => (t === 'eraser' ? 'pen' : 'eraser'))}
            aria-pressed={tool === 'eraser'}
            className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md transition-colors ${
              tool === 'eraser'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Eraser className="w-3 h-3" aria-hidden="true" />
            Goma
          </button>

          <button
            type="button"
            disabled={strokeCount === 0}
            onClick={handleUndo}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
          >
            <Undo2 className="w-3 h-3" aria-hidden="true" />
            Deshacer
          </button>

          <button
            type="button"
            disabled={strokeCount === 0}
            onClick={handleClear}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md bg-white text-slate-700 border border-slate-200 hover:text-red-700 disabled:opacity-40"
          >
            <Trash2 className="w-3 h-3" aria-hidden="true" />
            Limpiar
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishStroke}
        onPointerCancel={finishStroke}
        aria-label="Lienzo de borrador para apuntar cuentas"
        className="w-full h-40 sm:h-44 block touch-none cursor-crosshair bg-[#FFFDF8]"
      />
    </div>
  );
}
