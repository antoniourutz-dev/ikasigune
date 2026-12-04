export {
  MusikaAudioEngine,
  musikaAudioEngine,
  musikaAudioEngine as audioEngine,
  type AudioEngineSnapshot,
  type InstrumentLoadStatus,
  type InstrumentRuntimeState,
  type PlayNoteOptions,
  type ScoreNoteEvent,
} from './MusikaAudioEngine';

export {
  DEFAULT_A4_HZ,
  SOUND_CATALOG,
  computeTuningDetuneCents,
  getAvailableMelodicInstruments,
  getCatalogEntry,
  gmProgramToInstrumentId,
  midiToTunedFrequency,
  type AudioInstrumentId,
  type InstrumentFamilyKey,
  type ResourceOriginKind,
  type SampleDriver,
  type SoundCatalogEntry,
} from './soundCatalog';

export type InstrumentTimbre = 'piano' | 'xylophone' | 'metallophone' | 'carillon';
