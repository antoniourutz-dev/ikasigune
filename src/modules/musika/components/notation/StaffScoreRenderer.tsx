import React, { useEffect, useRef, useState } from 'react';
import {
  Accidental,
  Beam,
  Dot,
  Formatter,
  Renderer,
  Stave,
  StaveNote,
  Voice,
} from 'vexflow';
import type { ClefType, MusicalNote, RhythmDuration, RhythmEvent } from '../../types/music';
import { noteToVexKey } from '../../music/theory';
import { useI18n } from '../../i18n';

export interface StaffScoreProps {
  clef?: ClefType;
  timeSignature?: '2/4' | '3/4' | '4/4' | '6/8';
  keySignature?: string;
  /** Pitch-based notes (melodic sequence or chord) */
  notes?: MusicalNote[];
  /** Render notes simultaneously as a chord */
  asChord?: boolean;
  /** Rhythm-only sequence rendered on the center line (B4) */
  rhythmEvents?: RhythmEvent[];
  /** Optional index of currently active/highlighted note or rhythm event */
  highlightIndex?: number;
  /** Optional per-note custom colors (overrides default ink) */
  noteColors?: (string | undefined)[];
  /** Optional normalized playback cursor position [0..1] across the measure (rendered via lightweight overlay, zero SVG rebuild!) */
  cursorProgress?: number | null;
  width?: number;
  height?: number;
  compact?: boolean;
  ariaLabel?: string;
}

function durationToVex(dur: RhythmDuration, isRest?: boolean): { vexDur: string; dotted: boolean } {
  const dotted = dur === 'hd' || dur === 'qd';
  const base = dur === 'hd' ? 'h' : dur === 'qd' ? 'q' : dur;
  return {
    vexDur: isRest ? `${base}r` : base,
    dotted,
  };
}

function parseTimeSignature(ts?: '2/4' | '3/4' | '4/4' | '6/8'): {
  numBeats: number;
  beatValue: number;
} {
  if (!ts) return { numBeats: 4, beatValue: 4 };
  const [n, d] = ts.split('/').map(Number);
  return {
    numBeats: Number.isFinite(n) ? n : 4,
    beatValue: Number.isFinite(d) ? d : 4,
  };
}

interface CursorBounds {
  startX: number;
  endX: number;
  topY: number;
  bottomY: number;
}

export const StaffScore: React.FC<StaffScoreProps> = ({
  clef = 'treble',
  timeSignature,
  keySignature,
  notes,
  asChord = false,
  rhythmEvents,
  highlightIndex = -1,
  noteColors,
  cursorProgress = null,
  width = 460,
  height = 148,
  compact = false,
  ariaLabel = 'Partitura musical',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme } = useI18n();
  const [cursorBounds, setCursorBounds] = useState<CursorBounds | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.innerHTML = '';

    const ink = theme === 'dark' ? '#e2e8f0' : '#0f172a';
    const accent = '#0284c7';

    const renderer = new Renderer(el, Renderer.Backends.SVG);
    renderer.resize(width, height);
    const context = renderer.getContext();
    context.setFillStyle(ink);
    context.setStrokeStyle(ink);

    const padX = compact ? 10 : 20;
    const staveY = compact ? 4 : 26;
    const staveWidth = width - padX * 2;

    const stave = new Stave(padX, staveY, staveWidth);
    stave.setStyle({ fillStyle: ink, strokeStyle: ink });

    if (rhythmEvents) {
      stave.addClef('percussion');
      if (timeSignature) stave.addTimeSignature(timeSignature);
    } else {
      stave.addClef(clef);
      if (keySignature && keySignature !== 'C') {
        stave.addKeySignature(keySignature);
      }
      if (timeSignature) stave.addTimeSignature(timeSignature);
    }
    stave.setContext(context).draw();

    const staveNotes: StaveNote[] = [];
    const beamBuckets = new Map<number, StaveNote[]>();

    if (rhythmEvents && rhythmEvents.length > 0) {
      rhythmEvents.forEach((ev, idx) => {
        const { vexDur, dotted } = durationToVex(ev.duration, ev.isRest);
        const sn = new StaveNote({
          clef: 'percussion',
          keys: [ev.isRest ? 'b/4' : 'b/4'],
          duration: dotted ? `${vexDur}d` : vexDur,
          autoStem: true,
        });
        if (dotted) {
          Dot.buildAndAttach([sn], { all: true });
        }
        const customColor = noteColors?.[idx];
        const color = customColor ?? (idx === highlightIndex ? accent : ink);
        sn.setStyle({ fillStyle: color, strokeStyle: color });
        staveNotes.push(sn);

        if (ev.beamGroup && !ev.isRest && ev.duration === '8') {
          const list = beamBuckets.get(ev.beamGroup) ?? [];
          list.push(sn);
          beamBuckets.set(ev.beamGroup, list);
        }
      });
    } else if (notes && notes.length > 0) {
      if (asChord) {
        const keys = notes.map((n) => noteToVexKey(n));
        const sn = new StaveNote({
          clef,
          keys,
          duration: 'w',
        });
        notes.forEach((n, idx) => {
          if (n.accidental) {
            sn.addModifier(new Accidental(n.accidental), idx);
          }
        });
        sn.setStyle({ fillStyle: ink, strokeStyle: ink });
        staveNotes.push(sn);
      } else {
        const dur = notes.length === 1 ? 'w' : notes.length <= 4 ? 'q' : '8';
        notes.forEach((n, idx) => {
          const sn = new StaveNote({
            clef,
            keys: [noteToVexKey(n)],
            duration: dur,
            autoStem: dur !== 'w',
          });
          if (n.accidental) {
            sn.addModifier(new Accidental(n.accidental), 0);
          }
          const customColor = noteColors?.[idx];
          const color = customColor ?? (idx === highlightIndex ? accent : ink);
          sn.setStyle({ fillStyle: color, strokeStyle: color });
          staveNotes.push(sn);
        });
      }
    }

    if (staveNotes.length > 0) {
      const { numBeats, beatValue } = parseTimeSignature(timeSignature);
      const voice = new Voice({ numBeats, beatValue });
      voice.setMode(Voice.Mode.SOFT);
      voice.addTickables(staveNotes);

      const beams: Beam[] = [];
      beamBuckets.forEach((group) => {
        if (group.length >= 2) {
          const b = new Beam(group);
          b.setStyle({ fillStyle: ink, strokeStyle: ink });
          beams.push(b);
        }
      });

      const formatWidth = Math.max(80, staveWidth - (stave.getNoteStartX() - padX) - 22);
      new Formatter().joinVoices([voice]).format([voice], formatWidth);
      voice.draw(context, stave);
      beams.forEach((b) => b.setContext(context).draw());
    }

    // Store stave geometry for smooth overlay cursor without re-running VexFlow
    setCursorBounds({
      startX: stave.getNoteStartX() + 6,
      endX: padX + staveWidth - 14,
      topY: staveY + 4,
      bottomY: Math.min(height - 4, staveY + 86),
    });

    const svg = el.querySelector('svg');
    if (svg) {
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      svg.style.width = '100%';
      svg.style.height = 'auto';
      svg.style.display = 'block';
    }
  }, [
    clef,
    timeSignature,
    keySignature,
    notes,
    asChord,
    rhythmEvents,
    highlightIndex,
    noteColors,
    width,
    height,
    compact,
    theme,
  ]);

  const clampedCursor =
    cursorProgress !== null && cursorProgress >= 0 && cursorProgress <= 1
      ? cursorProgress
      : null;

  const cursorX =
    clampedCursor !== null && cursorBounds
      ? cursorBounds.startX + (cursorBounds.endX - cursorBounds.startX) * clampedCursor
      : null;

  return (
    <div
      className="relative w-full flex items-center justify-center overflow-hidden"
      role="img"
      aria-label={ariaLabel}
    >
      <div ref={containerRef} className="w-full" />
      {cursorX !== null && cursorBounds && (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="pointer-events-none absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          <line
            x1={cursorX}
            y1={cursorBounds.topY}
            x2={cursorX}
            y2={cursorBounds.bottomY}
            stroke="#f59e0b"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <circle cx={cursorX} cy={cursorBounds.topY} r={4} fill="#f59e0b" />
        </svg>
      )}
    </div>
  );
};
