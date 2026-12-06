import { SOUND_CATALOG, type AudioInstrumentId, type SoundCatalogEntry } from '../audio/soundCatalog';

export type MusicSourceKind = 'samples' | 'recordings' | 'scores' | 'rhythm' | 'loops' | 'heritage' | 'discovery';
export type SourceReview = 'open' | 'item_review' | 'permission_required' | 'blocked';
export interface MusicSource {
  id: string;
  name: string;
  kind: MusicSourceKind;
  url: string;
  declaredLicense: string;
  review: SourceReview;
  editorialUse: string;
}
/** Editorial discovery registry; NOT a publication or bulk-download allowlist. */
export const MUSIC_SOURCES: readonly MusicSource[] = [
  { id: 'opentiles', name: 'OpenTiles score catalogue', kind: 'scores', url: 'https://github.com/KunalGehlot/OpenTiles/tree/main/catalogue', declaredLicense: 'CC0-1.0 (catalogue scores only)', review: 'item_review', editorialUse: 'Original simplified public-domain arrangements with per-piece provenance and upstream review; verify Spanish rights, exact asset and local music QA. Application code has a separate license.' },
  {
    "id": "vcsl",
    "name": "Versilian Community Sample Library",
    "kind": "samples",
    "url": "https://versilian-studios.com/vcsl/",
    "declaredLicense": "CC0-1.0",
    "review": "open",
    "editorialUse": "Acoustic and world instruments, keyboards, mallets, percussion."
  },
  {
    "id": "vsco",
    "name": "VS Chamber Orchestra 2 Community Edition",
    "kind": "samples",
    "url": "https://versilian-studios.com/",
    "declaredLicense": "CC0-1.0 (community edition)",
    "review": "open",
    "editorialUse": "Orchestral acoustic instruments; check release provenance."
  },
  {
    "id": "karoryfer",
    "name": "Karoryfer free sample libraries",
    "kind": "samples",
    "url": "https://shop.karoryfer.com/pages/free-samples",
    "declaredLicense": "CC0-1.0 (free libraries; Marie Ork excluded)",
    "review": "open",
    "editorialUse": "Electric guitars, basses and drums."
  },
  {
    "id": "freepats",
    "name": "FreePats",
    "kind": "samples",
    "url": "https://freepats.zenvoid.org/",
    "declaredLicense": "Per bank; CC0 preferred",
    "review": "item_review",
    "editorialUse": "Accordion, ukulele, guitars, wind and percussion."
  },
  {
    "id": "freepats_guitar",
    "name": "FreePats Spanish classical guitar",
    "kind": "samples",
    "url": "https://freepats.zenvoid.org/Guitar/acoustic-guitar.html",
    "declaredLicense": "CC0-1.0",
    "review": "open",
    "editorialUse": "Compact nylon-string guitar, SFZ and SF2."
  },
  {
    "id": "freepats_world",
    "name": "FreePats world percussion",
    "kind": "samples",
    "url": "https://freepats.zenvoid.org/Percussion/world-and-rare-percussion.html",
    "declaredLicense": "CC0-1.0",
    "review": "open",
    "editorialUse": "Cajon, bongos, tambourine, hand claps, claves, maracas, castanets."
  },
  {
    "id": "salamander",
    "name": "Salamander Grand Piano V3",
    "kind": "samples",
    "url": "https://sfzinstruments.github.io/pianos/",
    "declaredLicense": "CC-BY 3.0 (listed version)",
    "review": "item_review",
    "editorialUse": "Alternative piano; check exact archive edition."
  },
  {
    "id": "greg",
    "name": "Greg Sullivan E-Pianos",
    "kind": "samples",
    "url": "https://github.com/smpldsnds/sfzinstruments-greg-sullivan-e-pianos",
    "declaredLicense": "CC-BY-3.0",
    "review": "open",
    "editorialUse": "CP80, Wurlitzer EP200 and PianetT; credit kinwie mapping."
  },
  {
    "id": "musyngkite",
    "name": "MIDI.js Musyng Kite",
    "kind": "samples",
    "url": "https://gleitz.github.io/midi-js-soundfonts/",
    "declaredLicense": "CC-BY-SA-3.0",
    "review": "item_review",
    "editorialUse": "General MIDI approximation; verify provenance and ShareAlike obligations."
  },
  {
    "id": "splendid",
    "name": "Splendid Grand Piano browser port",
    "kind": "samples",
    "url": "https://github.com/smpldsnds/sfzinstruments-splendid-grand-piano",
    "declaredLicense": "Public Domain (distributor declaration)",
    "review": "item_review",
    "editorialUse": "AKAI samples; mirror README has inconsistent source link."
  },
  {
    "id": "smolken",
    "name": "D. Smolken double bass",
    "kind": "samples",
    "url": "https://shop.karoryfer.com/pages/d-smolkens-double-bass",
    "declaredLicense": "CC0-1.0 (publisher free-bank policy)",
    "review": "open",
    "editorialUse": "Arco and pizzicato; retain exact converted-bank provenance."
  },
  {
    "id": "drum_machine",
    "name": "smpldsnds drum machines",
    "kind": "samples",
    "url": "https://github.com/smpldsnds/drum-machines",
    "declaredLicense": "Public Domain (distributor declaration)",
    "review": "item_review",
    "editorialUse": "LM-2 source chain needs confirmation."
  },
  {
    "id": "mellotron",
    "name": "Mellotron archive mirror",
    "kind": "samples",
    "url": "https://github.com/smpldsnds/archiveorg-mellotron",
    "declaredLicense": "Unknown",
    "review": "blocked",
    "editorialUse": "Mirror organization explicitly lists license unknown; do not load or distribute."
  },
  {
    "id": "philharmonia",
    "name": "Philharmonia orchestral samples",
    "kind": "samples",
    "url": "https://philharmonia.co.uk/resources/sound-samples/",
    "declaredLicense": "Custom: commercial works allowed; as-is sampler distribution restricted",
    "review": "permission_required",
    "editorialUse": "Do not use as a public sampler without permission."
  },
  {
    "id": "freesound",
    "name": "Freesound",
    "kind": "recordings",
    "url": "https://freesound.org/docs/api/terms_of_use.html",
    "declaredLicense": "Per file; commercial API requires separate agreement",
    "review": "item_review",
    "editorialUse": "Curate CC0 or CC BY manually; no bulk commercial API without agreement."
  },
  {
    "id": "openverse",
    "name": "Openverse Audio",
    "kind": "discovery",
    "url": "https://api.openverse.org/v1/",
    "declaredLicense": "Per asset; service terms apply",
    "review": "item_review",
    "editorialUse": "Verify original landing page, creator and license."
  },
  {
    "id": "commons",
    "name": "Wikimedia Commons",
    "kind": "recordings",
    "url": "https://commons.wikimedia.org/wiki/Commons:Free_media_resources/Music/en",
    "declaredLicense": "Per file and territory",
    "review": "item_review",
    "editorialUse": "Audio, performances, images and videos; verify underlying rights."
  },
  {
    "id": "openscore",
    "name": "OpenScore",
    "kind": "scores",
    "url": "https://fourscoreandmore.org/openscore/",
    "declaredLicense": "CC0-1.0",
    "review": "open",
    "editorialUse": "Lieder, orchestra and quartets; convert to MusicXML/MIDI/PDF."
  },
  {
    "id": "mutopia",
    "name": "Mutopia Project",
    "kind": "scores",
    "url": "https://www.mutopiaproject.org/",
    "declaredLicense": "Per edition: public domain or Creative Commons",
    "review": "item_review",
    "editorialUse": "PDF, MIDI and LilyPond."
  },
  {
    "id": "imslp",
    "name": "IMSLP / Petrucci Music Library",
    "kind": "scores",
    "url": "https://imslp.org/wiki/IMSLP:General_disclaimer",
    "declaredLicense": "Per score and territory",
    "review": "item_review",
    "editorialUse": "Historic editions; check composer, editor and territory."
  },
  {
    "id": "musopen",
    "name": "Musopen",
    "kind": "recordings",
    "url": "https://musopen.org/en/faq/",
    "declaredLicense": "Per recording; site terms apply",
    "review": "item_review",
    "editorialUse": "Classical interpretations; verify actual rights and access terms; no wholesale mirror."
  },
  {
    "id": "bach_chorales",
    "name": "DCML Bach Chorales v2.0",
    "kind": "scores",
    "url": "https://doi.org/10.5281/zenodo.8364931",
    "declaredLicense": "CC0-1.0",
    "review": "open",
    "editorialUse": "Annotated harmony and chorales."
  },
  {
    "id": "groove",
    "name": "Google Magenta Groove MIDI Dataset",
    "kind": "rhythm",
    "url": "https://magenta.withgoogle.com/datasets/groove",
    "declaredLicense": "CC-BY-4.0",
    "review": "open",
    "editorialUse": "1,150 MIDI drum performances; 22,000+ measures. Credit Google LLC."
  },
  {
    "id": "oga",
    "name": "OpenGameArt CC0 music loops",
    "kind": "loops",
    "url": "https://opengameart.org/content/music-loops",
    "declaredLicense": "CC0-1.0 (linked pack)",
    "review": "item_review",
    "editorialUse": "Inspect individual tracks, suitability and provenance."
  },
  {
    "id": "pdmx",
    "name": "PDMX MusicXML dataset",
    "kind": "scores",
    "url": "https://github.com/pnlong/PDMX",
    "declaredLicense": "Per work; conflicting licenses reported",
    "review": "item_review",
    "editorialUse": "Use no_license_conflict subset only for discovery; independently verify."
  },
  {
    "id": "soinuenea",
    "name": "Soinuenea - Herri Musikaren Txokoa",
    "kind": "heritage",
    "url": "https://www.soinuenea.eus/index.php?id=es",
    "declaredLicense": "Reuse permission not established",
    "review": "permission_required",
    "editorialUse": "Authentic Basque instruments; negotiate samples, images and recording use."
  },
  {
    "id": "cancionero",
    "name": "Eusko Ikaskuntza - Cancionero Vasco",
    "kind": "heritage",
    "url": "https://eusko-ikaskuntza.eus/es/fondo-documental/cancionero-vasco/",
    "declaredLicense": "Reuse permission not established",
    "review": "permission_required",
    "editorialUse": "5,000+ scores and MIDI; request authorized educational selection."
  },
  {
    "id": "eresbil",
    "name": "ERESBIL - Cancioneros de música popular",
    "kind": "heritage",
    "url": "https://www.eresbil.eus/sites/fondos/es/a081-eresbil-cancioneros-musica-popular/",
    "declaredLicense": "Collection reproduction on request for private/research use",
    "review": "permission_required",
    "editorialUse": "Consultation and partnership until explicit rights."
  },
  {
    "id": "euskariana",
    "name": "Euskariana - Fondo digital Eresbil",
    "kind": "heritage",
    "url": "https://www.euskariana.euskadi.eus/euskadibib/es/content/IC/SS-R-ERESBIL.do",
    "declaredLicense": "Per record",
    "review": "item_review",
    "editorialUse": "Historical scores, recordings and illustrations."
  },
  {
    "id": "commons_txalaparta",
    "name": "Txalaparta performance - José María Mateos",
    "kind": "recordings",
    "url": "https://commons.wikimedia.org/wiki/File:Txalaparta_0002.ogv",
    "declaredLicense": "CC-BY-2.0 (file declaration)",
    "review": "item_review",
    "editorialUse": "Authentic performance footage; not a playable bank."
  },
  {
    "id": "commons_triki",
    "name": "Baserritarrak Guera Gu (1924)",
    "kind": "recordings",
    "url": "https://commons.wikimedia.org/wiki/File:Baserritarrak_Guera_Gu.ogg",
    "declaredLicense": "Public Domain (file declaration)",
    "review": "item_review",
    "editorialUse": "Historical trikitixa recording; verify work, recording and territory."
  }
];

export type AudioOrigin = 'recorded_sample_bank' | 'general_midi_sample_bank' | 'recorded_performance' | 'midi_render' | 'synthesized' | 'unavailable';
export interface InstrumentAudit {
  id: AudioInstrumentId;
  sourceId: string;
  origin: AudioOrigin;
  sourceReview: SourceReview;
  audioQa: 'not_auditioned';
  upgradeCandidateIds: readonly string[];
}
function auditEntry(entry: SoundCatalogEntry): InstrumentAudit {
  let sourceId: string;
  let origin: AudioOrigin = 'recorded_sample_bank';
  let upgradeCandidateIds: string[] = [];
  if (entry.id === 'mellotron_choir' || entry.id === 'mellotron_strings') {
    sourceId = 'mellotron'; origin = 'unavailable';
  } else if (entry.availability === 'unavailable') {
    sourceId = 'soinuenea'; origin = 'unavailable';
  } else if (entry.driver === 'Soundfont') {
    sourceId = 'musyngkite'; origin = 'general_midi_sample_bank';
    upgradeCandidateIds = entry.id === 'guitar' ? ['freepats_guitar'] :
      ['strings','woodwind','brass'].includes(entry.family) ? ['vsco','vcsl','freepats'] :
      entry.family === 'percussion' ? ['vcsl','freepats_world'] : ['vcsl','freepats'];
  } else if (entry.driver === 'Mallet') sourceId = 'vcsl';
  else if (entry.driver === 'ElectricPiano') sourceId = 'greg';
  else if (entry.driver === 'SplendidGrandPiano') { sourceId = 'splendid'; upgradeCandidateIds = ['vcsl','salamander']; }
  else if (entry.driver === 'Smolken') sourceId = 'smolken';
  else if (entry.driver === 'DrumMachine') { sourceId = 'drum_machine'; upgradeCandidateIds = ['karoryfer','freepats_world']; }
  else throw new Error('Unclassified instrument source: ' + entry.id);
  const source = MUSIC_SOURCES.find(s => s.id === sourceId);
  if (!source) throw new Error('Missing source: ' + sourceId);
  return { id: entry.id, sourceId, origin, sourceReview: source.review, audioQa: 'not_auditioned', upgradeCandidateIds };
}
export const INSTRUMENT_AUDIT: readonly InstrumentAudit[] = SOUND_CATALOG.map(auditEntry);
export function getInstrumentAudit(id: AudioInstrumentId): InstrumentAudit | undefined {
  return INSTRUMENT_AUDIT.find(row => row.id === id);
}

/** Asset review is independent of source discovery. */
export interface MusicAssetReview {
  id: string;
  sourceId: string;
  sourceUrl: string;
  creator: string;
  kind: 'sample_bank' | 'recording' | 'score' | 'midi' | 'loop' | 'illustration';
  rights: {
    composition: string; editionOrArrangement: string; recordingOrSamples: string;
    commercialUse: boolean; redistribution: boolean; adaptations: boolean;
    territory: string; licenseUrl: string; attribution: string;
  };
  technicalQa: 'pending' | 'passed' | 'failed';
  editorialQa: 'pending' | 'passed' | 'failed';
  rightsQa: 'pending' | 'passed' | 'failed';
  contentHash: string;
}
export function canPublishMusicAsset(asset: MusicAssetReview): boolean {
  return !!MUSIC_SOURCES.find(s => s.id === asset.sourceId && s.review !== 'blocked') &&
    /^https:\/\//.test(asset.sourceUrl) && /^https:\/\//.test(asset.rights.licenseUrl) &&
    [asset.creator, asset.rights.composition, asset.rights.editionOrArrangement, asset.rights.recordingOrSamples,
      asset.rights.territory, asset.rights.attribution, asset.contentHash].every(v => v.trim().length > 0) &&
    asset.rights.commercialUse && asset.rights.redistribution && asset.rights.adaptations &&
    asset.technicalQa === 'passed' && asset.editorialQa === 'passed' && asset.rightsQa === 'passed';
}
