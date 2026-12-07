import * as ToneMidiModule from '@tonejs/midi';
import type { MusicalNote, PitchClass } from '../types/music';
import {
  gmProgramToInstrumentId,
  musikaAudioEngine,
  type AudioInstrumentId,
} from '../audio/audioEngine';

const Midi =
  ToneMidiModule.Midi ??
  (ToneMidiModule as unknown as { default: { Midi: typeof ToneMidiModule.Midi } }).default.Midi;

export interface MidiTrackControlState {
  index: number;
  name: string;
  gmProgram: number;
  instrumentId: AudioInstrumentId;
  muted: boolean;
  solo: boolean;
  volume: number; // 0..1
  noteCount: number;
  isPercussion: boolean;
}

export interface ParsedMidiNote {
  trackIndex: number;
  midi: number;
  timeSec: number; // at original MIDI tempo
  durationSec: number;
  velocity: number; // 0..1
  measure: number; // 1-indexed
}

export interface MidiEngineSnapshot {
  loaded: boolean;
  title: string;
  isPlaying: boolean;
  isPreloading: boolean;
  originalBpm: number;
  bpm: number;
  transposeSemitones: number;
  timeSignature: { numerator: number; denominator: number };
  totalMeasures: number;
  durationSec: number;
  currentTimeSec: number;
  currentMeasure: number;
  loopEnabled: boolean;
  loopStartMeasure: number;
  loopEndMeasure: number;
  tracks: MidiTrackControlState[];
  /** Currently active or current-measure notes of the lead melodic track for VexFlow sync */
  syncScoreNotes: MusicalNote[];
  syncHighlightIndex: number;
}

type MidiSnapshotListener = (snapshot: MidiEngineSnapshot) => void;

const CHROMATIC_SPELLING: { pc: PitchClass; acc: '' | '#' }[] = [
  { pc: 'C', acc: '' },
  { pc: 'C', acc: '#' },
  { pc: 'D', acc: '' },
  { pc: 'D', acc: '#' },
  { pc: 'E', acc: '' },
  { pc: 'F', acc: '' },
  { pc: 'F', acc: '#' },
  { pc: 'G', acc: '' },
  { pc: 'G', acc: '#' },
  { pc: 'A', acc: '' },
  { pc: 'A', acc: '#' },
  { pc: 'B', acc: '' },
];

export function midiNumberToMusicalNote(midi: number): MusicalNote {
  const clamped = Math.max(21, Math.min(108, Math.round(midi)));
  const octave = Math.floor(clamped / 12) - 1;
  const spec = CHROMATIC_SPELLING[clamped % 12];
  return { pitchClass: spec.pc, accidental: spec.acc, octave };
}

/**
 * Multi-track Standard MIDI playback engine backed by `@tonejs/midi` and `MusikaAudioEngine`.
 * Supports tempo scaling, key transposition, per-track mute/solo/volume/instrument swap,
 * measure range selection & looping, lazy preloading of active track instruments,
 * and live VexFlow score synchronization.
 */
export class MusikaMidiEngine {
  private parsedNotes: ParsedMidiNote[] = [];
  private tracks: MidiTrackControlState[] = [];
  private title = '';
  private originalBpm = 100;
  private sourceBpm = 100;
  private bpm = 100;
  private transposeSemitones = 0;
  private timeSignature = { numerator: 4, denominator: 4 };
  private totalMeasures = 4;
  private durationSec = 0;

  private cancelSubscription: (() => void) | null = null;
  private audioContext: AudioContext | null = null;
  private requestId = 0;
  private isPlaying = false;
  private isPreloading = false;
  private currentTimeSec = 0;
  private currentMeasure = 1;
  private loopEnabled = false;
  private loopStartMeasure = 1;
  private loopEndMeasure = 4;

  private syncScoreNotes: MusicalNote[] = [];
  private syncHighlightIndex = -1;

  private schedulerTimer: number | null = null;
  private rafId: number | null = null;
  private playOriginAudioTime = 0;
  private playOriginSongSec = 0;
  private lastScheduledSongSec = -0.001;

  private listeners = new Set<MidiSnapshotListener>();

  subscribe(listener: MidiSnapshotListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSnapshot(): MidiEngineSnapshot {
    return {
      loaded: this.tracks.length > 0,
      title: this.title,
      isPlaying: this.isPlaying,
      isPreloading: this.isPreloading,
      originalBpm: this.originalBpm,
      bpm: this.bpm,
      transposeSemitones: this.transposeSemitones,
      timeSignature: { ...this.timeSignature },
      totalMeasures: this.totalMeasures,
      durationSec: this.getScaledDurationSec(),
      currentTimeSec: this.currentTimeSec,
      currentMeasure: this.currentMeasure,
      loopEnabled: this.loopEnabled,
      loopStartMeasure: this.loopStartMeasure,
      loopEndMeasure: this.loopEndMeasure,
      tracks: this.tracks.map((tr) => ({ ...tr })),
      syncScoreNotes: this.syncScoreNotes,
      syncHighlightIndex: this.syncHighlightIndex,
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  private getTempoScale(): number {
    return this.sourceBpm > 0 ? this.sourceBpm / Math.max(30, this.bpm) : 1;
  }

  private getMeasureDurationOriginalSec(): number {
    const beatsPerBar =
      this.timeSignature.denominator === 8
        ? this.timeSignature.numerator / 2
        : this.timeSignature.numerator;
    return beatsPerBar * (60 / Math.max(30, this.sourceBpm));
  }

  private getScaledDurationSec(): number {
    return this.durationSec * this.getTempoScale();
  }

  /**
   * Loads and parses any binary Standard MIDI File (built-in or user uploaded `.mid`).
   */
  loadMidiBytes(
    bytes: Uint8Array | ArrayBuffer,
    options?: {
      title?: string;
      overrideInstruments?: AudioInstrumentId[];
    }
  ): { trackCount: number; noteCount: number; totalMeasures: number } {
    this.stop();

    const midi = new Midi(bytes);
    const tempoEvent = midi.header.tempos[0];
    // MIDI stores microseconds per beat: retain its exact value for note/range alignment.
    this.sourceBpm = tempoEvent ? tempoEvent.bpm : 100;
    this.originalBpm = Math.round(this.sourceBpm);
    this.bpm = this.originalBpm;

    const tsEvent = midi.header.timeSignatures[0];
    this.timeSignature = tsEvent
      ? { numerator: tsEvent.timeSignature[0], denominator: tsEvent.timeSignature[1] }
      : { numerator: 4, denominator: 4 };

    this.title = options?.title ?? (midi.header.name || 'MIDI Composition');
    this.transposeSemitones = 0;

    const measureSec = this.getMeasureDurationOriginalSec();
    const notes: ParsedMidiNote[] = [];
    const trackStates: MidiTrackControlState[] = [];

    let trackIdx = 0;
    for (const tr of midi.tracks) {
      if (tr.notes.length === 0) continue;
      const isPerc = tr.channel === 9 || tr.instrument.percussion;
      const defaultInst =
        options?.overrideInstruments?.[trackIdx] ??
        gmProgramToInstrumentId(tr.instrument.number, isPerc);

      trackStates.push({
        index: trackIdx,
        name: tr.name || tr.instrument.name || `Track ${trackIdx + 1}`,
        gmProgram: tr.instrument.number,
        instrumentId: defaultInst,
        muted: false,
        solo: false,
        volume: 0.9,
        noteCount: tr.notes.length,
        isPercussion: isPerc,
      });

      for (const n of tr.notes) {
        notes.push({
          trackIndex: trackIdx,
          midi: n.midi,
          timeSec: n.time,
          durationSec: Math.max(0.06, n.duration),
          velocity: n.velocity,
          measure: Math.floor(n.time / measureSec) + 1,
        });
      }
      trackIdx++;
    }

    notes.sort((a, b) => a.timeSec - b.timeSec);
    this.parsedNotes = notes;
    this.tracks = trackStates;

    const maxEnd = notes.reduce((m, n) => Math.max(m, n.timeSec + n.durationSec), 0);
    this.totalMeasures = Math.max(1, Math.ceil(maxEnd / measureSec));
    this.durationSec = Math.max(maxEnd, this.totalMeasures * measureSec);
    this.currentTimeSec = 0;
    this.currentMeasure = 1;
    this.loopEnabled = false;
    this.loopStartMeasure = 1;
    this.loopEndMeasure = this.totalMeasures;

    this.updateSyncScoreForMeasure(1, -1);
    this.emit();

    return {
      trackCount: this.tracks.length,
      noteCount: this.parsedNotes.length,
      totalMeasures: this.totalMeasures,
    };
  }

  private getLeadMelodicTrackIndex(): number {
    const soloed = this.tracks.find((tr) => tr.solo && !tr.isPercussion);
    if (soloed) return soloed.index;
    const unmuted = this.tracks.find((tr) => !tr.muted && !tr.isPercussion);
    return unmuted ? unmuted.index : 0;
  }

  private updateSyncScoreForMeasure(measure: number, songSecOriginal: number): void {
    const leadIdx = this.getLeadMelodicTrackIndex();
    const barNotes = this.parsedNotes
      .filter((n) => n.trackIndex === leadIdx && n.measure === measure)
      .slice(0, 8);

    if (barNotes.length === 0) {
      // Fallback: show first notes of lead track
      const fallback = this.parsedNotes
        .filter((n) => n.trackIndex === leadIdx)
        .slice(0, 6);
      this.syncScoreNotes = fallback.map((n) =>
        midiNumberToMusicalNote(n.midi + this.transposeSemitones)
      );
      this.syncHighlightIndex = -1;
      return;
    }

    this.syncScoreNotes = barNotes.map((n) =>
      midiNumberToMusicalNote(n.midi + this.transposeSemitones)
    );

    if (songSecOriginal < 0) {
      this.syncHighlightIndex = -1;
      return;
    }

    let hi = -1;
    for (let i = 0; i < barNotes.length; i++) {
      if (songSecOriginal >= barNotes[i].timeSec - 0.04) {
        hi = i;
      }
    }
    this.syncHighlightIndex = hi;
  }

  /**
   * Preloads all real sampled instruments used by the active tracks before playback begins.
   */
  private async preloadActiveTracks(): Promise<boolean> {
    const hasSolo = this.tracks.some((tr) => tr.solo);
    const activeIds = new Set(this.tracks
      .filter((tr) => hasSolo ? tr.solo : !tr.muted)
      .map((tr) => tr.instrumentId));
    const instruments = await Promise.all(Array.from(activeIds)
      .map((id) => musikaAudioEngine.preloadInstrument(id)));
    return instruments.every(Boolean);
  }

  async play(): Promise<void> {
    if (this.tracks.length === 0 || musikaAudioEngine.getMuted()) return;
    if (this.isPlaying || this.isPreloading) return;

    musikaAudioEngine.stopAll();
    const requestId = ++this.requestId;
    const epoch = musikaAudioEngine.getPlaybackEpoch();
    this.cancelSubscription = musikaAudioEngine.onPlaybackCancelled(() => this.cancelPlayback());
    this.isPreloading = true;
    this.emit();
    try {
      const ready = await this.preloadActiveTracks();
      if (!ready) {
        if (requestId === this.requestId) this.pause();
        return;
      }
      if (requestId !== this.requestId || !musikaAudioEngine.isPlaybackCurrent(epoch)) return;
      const ctx = await musikaAudioEngine.ensureStarted();
      if (requestId !== this.requestId || !musikaAudioEngine.isPlaybackCurrent(epoch)) return;
      this.audioContext = ctx;

      const scale = this.getTempoScale();
      const measureOrigSec = this.getMeasureDurationOriginalSec();
      const startOrigSec = this.loopEnabled
        ? Math.max(
            (this.loopStartMeasure - 1) * measureOrigSec,
            Math.min(
              this.currentTimeSec / scale,
              this.loopEndMeasure * measureOrigSec - 0.05
            )
          )
        : this.currentTimeSec >= this.getScaledDurationSec() - 0.05
          ? 0
          : this.currentTimeSec / scale;

      this.playOriginSongSec = startOrigSec;
      this.playOriginAudioTime = ctx.currentTime + 0.05;
      this.lastScheduledSongSec = startOrigSec - 1e-7;
      this.isPreloading = false;
      this.isPlaying = true;
      this.emit();

      this.scheduleLookahead(ctx);
      if (!this.isPlaying || requestId !== this.requestId) return;
      this.schedulerTimer = window.setInterval(() => {
        this.scheduleLookahead(ctx);
      }, 35);

      const tickVisual = () => {
        if (!this.isPlaying) return;
        this.updatePosition(ctx);
        this.emit();
        if (this.isPlaying && requestId === this.requestId) {
          this.rafId = window.requestAnimationFrame(tickVisual);
        }
      };
      this.rafId = window.requestAnimationFrame(tickVisual);
    } catch (error) {
      if (requestId === this.requestId) this.pause();
      throw error;
    }
  }

  /** Unwrapped original-song seconds; never reset the origin at loop boundaries. */
  private unwrappedPosition(ctx: AudioContext): number {
    return this.playOriginSongSec +
      Math.max(0, ctx.currentTime - this.playOriginAudioTime) / this.getTempoScale();
  }

  private loopBounds(): { start: number; end: number; length: number } {
    const measure = this.getMeasureDurationOriginalSec();
    const start = (this.loopStartMeasure - 1) * measure;
    const end = this.loopEndMeasure * measure;
    return { start, end, length: end - start };
  }

  private updatePosition(ctx: AudioContext): void {
    const raw = this.unwrappedPosition(ctx);
    const bounds = this.loopBounds();
    const song = this.loopEnabled && raw >= bounds.end
      ? bounds.start + (raw - bounds.end) % bounds.length
      : Math.min(raw, this.durationSec);
    this.currentTimeSec = song * this.getTempoScale();
    this.currentMeasure = Math.max(1, Math.min(this.totalMeasures,
      Math.floor(song / this.getMeasureDurationOriginalSec()) + 1));
    this.updateSyncScoreForMeasure(this.currentMeasure, song);
  }

  private scheduleLookahead(ctx: AudioContext): void {
    if (!this.isPlaying || ctx.state !== 'running') return;
    const current = this.unwrappedPosition(ctx);
    // Completion is independent of requestAnimationFrame, retaining stop/reset semantics.
    if (!this.loopEnabled && current >= this.durationSec) {
      this.stop();
      return;
    }
    this.updatePosition(ctx);
    this.emit();
    if (!this.isPlaying) return;
    const scale = this.getTempoScale();
    const bounds = this.loopBounds();
    const windowEnd = this.loopEnabled ? current + 0.22 / scale
      : Math.min(this.durationSec, current + 0.22 / scale);
    const firstCycle = this.loopEnabled
      ? Math.max(0, Math.floor((Math.max(current, this.lastScheduledSongSec) - bounds.start) / bounds.length)) : 0;
    const lastCycle = this.loopEnabled
      ? Math.max(0, Math.floor((windowEnd - bounds.start) / bounds.length)) : 0;
    const hasSolo = this.tracks.some((tr) => tr.solo);

    for (let cycle = firstCycle; cycle <= lastCycle; cycle++) {
      for (const note of this.parsedNotes) {
        if (this.loopEnabled && (note.timeSec < bounds.start || note.timeSec >= bounds.end)) continue;
        const absolute = note.timeSec + (this.loopEnabled ? cycle * bounds.length : 0);
        if (absolute <= this.lastScheduledSongSec || absolute > windowEnd) continue;
        const audioTime = this.playOriginAudioTime + (absolute - this.playOriginSongSec) * scale;
        // Skip missed onsets after a long stall instead of bursting them at currentTime.
        if (audioTime < ctx.currentTime) continue;
        const track = this.tracks[note.trackIndex];
        if (!track || !(hasSolo ? track.solo : !track.muted)) continue;
        const duration = this.loopEnabled
          ? Math.min(note.durationSec, bounds.end - note.timeSec) : note.durationSec;
        const velocity = Math.max(10, Math.min(127, Math.round(note.velocity * 127 * track.volume)));
        if (track.isPercussion) {
          const drum = note.midi <= 37 ? 'kick' : note.midi <= 40 ? 'snare' : note.midi <= 46 ? 'hihat' : 'clave';
          void musikaAudioEngine.playDrum(drum, audioTime);
        } else {
          musikaAudioEngine.scheduleMidiNote(track.instrumentId, note.midi + this.transposeSemitones, {
            time: audioTime, durationSec: Math.max(0.06, duration * scale), velocity,
          });
        }
      }
    }
    this.lastScheduledSongSec = Math.max(this.lastScheduledSongSec, windowEnd);
  }

  private cancelPlayback(): void {
    // Capture position from the audio clock even if rendering was delayed.
    if (this.isPlaying && this.audioContext) {
      this.updatePosition(this.audioContext);
    }
    this.requestId++;
    this.isPlaying = false;
    this.isPreloading = false;
    this.cancelSubscription?.();
    this.cancelSubscription = null;
    if (this.schedulerTimer !== null) window.clearInterval(this.schedulerTimer);
    if (this.rafId !== null) window.cancelAnimationFrame(this.rafId);
    this.schedulerTimer = null;
    this.rafId = null;
    this.emit();
  }

  pause(): void {
    this.cancelPlayback();
    musikaAudioEngine.stopAll();
  }

  stop(): void {
    this.cancelPlayback();
    musikaAudioEngine.stopAll();
    const startMeasure = this.loopEnabled ? this.loopStartMeasure : 1;
    this.currentMeasure = startMeasure;
    this.currentTimeSec =
      (startMeasure - 1) * this.getMeasureDurationOriginalSec() * this.getTempoScale();
    this.updateSyncScoreForMeasure(startMeasure, -1);
    this.emit();
  }

  seekToMeasure(measure: number): void {
    const clamped = Math.max(1, Math.min(this.totalMeasures, Math.round(measure)));
    const wasPlaying = this.isPlaying;
    if (wasPlaying || this.isPreloading) this.pause();
    this.currentMeasure = clamped;
    this.currentTimeSec =
      (clamped - 1) * this.getMeasureDurationOriginalSec() * this.getTempoScale();
    this.updateSyncScoreForMeasure(clamped, -1);
    this.emit();
    if (wasPlaying) void this.play();
  }

  setBpm(nextBpm: number): void {
    const wasPlaying = this.isPlaying;
    const prevScale = this.getTempoScale();
    if (wasPlaying || this.isPreloading) this.pause();
    const origPos = this.currentTimeSec / prevScale;

    this.bpm = Math.max(40, Math.min(208, Math.round(nextBpm)));
    this.currentTimeSec = origPos * this.getTempoScale();
    this.emit();
    if (wasPlaying) void this.play();
  }

  setTranspose(semitones: number): void {
    const wasPlaying = this.isPlaying;
    if (wasPlaying || this.isPreloading) this.pause();
    this.transposeSemitones = Math.max(-12, Math.min(12, Math.round(semitones)));
    this.updateSyncScoreForMeasure(this.currentMeasure, -1);
    this.emit();
    if (wasPlaying) void this.play();
  }

  setLoopRange(startMeasure: number, endMeasure: number, enabled = true): void {
    const wasPlaying = this.isPlaying;
    if (wasPlaying || this.isPreloading) this.pause();
    const s = Math.max(1, Math.min(this.totalMeasures, Math.round(startMeasure)));
    const e = Math.max(s, Math.min(this.totalMeasures, Math.round(endMeasure)));
    this.loopStartMeasure = s;
    this.loopEndMeasure = e;
    this.loopEnabled = enabled;
    if (enabled && (this.currentMeasure < s || this.currentMeasure > e)) {
      this.currentMeasure = s;
      this.currentTimeSec = (s - 1) * this.getMeasureDurationOriginalSec() * this.getTempoScale();
    }
    this.updateSyncScoreForMeasure(this.currentMeasure, -1);
    this.emit();
    if (wasPlaying) void this.play();
  }

  setLoopEnabled(enabled: boolean): void {
    this.setLoopRange(this.loopStartMeasure, this.loopEndMeasure, enabled);
  }

  toggleTrackMute(trackIndex: number): void {
    const tr = this.tracks[trackIndex];
    if (!tr) return;
    const wasPlaying = this.isPlaying;
    if (wasPlaying || this.isPreloading) this.pause();
    tr.muted = !tr.muted;
    this.updateSyncScoreForMeasure(this.currentMeasure, -1);
    this.emit();
    if (wasPlaying) void this.play();
  }

  toggleTrackSolo(trackIndex: number): void {
    const tr = this.tracks[trackIndex];
    if (!tr) return;
    const wasPlaying = this.isPlaying;
    if (wasPlaying || this.isPreloading) this.pause();
    tr.solo = !tr.solo;
    this.updateSyncScoreForMeasure(this.currentMeasure, -1);
    this.emit();
    if (wasPlaying) void this.play();
  }

  setTrackVolume(trackIndex: number, vol01: number): void {
    const tr = this.tracks[trackIndex];
    if (!tr) return;
    const wasPlaying = this.isPlaying;
    if (wasPlaying || this.isPreloading) this.pause();
    tr.volume = Math.max(0, Math.min(1, vol01));
    this.emit();
    if (wasPlaying) void this.play();
  }

  async setTrackInstrument(
    trackIndex: number,
    instrumentId: AudioInstrumentId
  ): Promise<void> {
    const tr = this.tracks[trackIndex];
    if (!tr) return;
    const wasPlaying = this.isPlaying;
    if (wasPlaying || this.isPreloading) this.pause();
    tr.instrumentId = instrumentId;
    this.emit();
    if (wasPlaying) await this.play();
    else await musikaAudioEngine.preloadInstrument(instrumentId);
  }
}

export const musikaMidiEngine = new MusikaMidiEngine();
