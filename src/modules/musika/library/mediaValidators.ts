import type { MusicalNote, PitchClass } from '../types/music';
import type { InstrumentFamilyKey } from '../audio/soundCatalog';

export type UploadedMediaKind = 'audio' | 'midi' | 'musicxml';

export interface MediaValidationResult {
  valid: boolean;
  kind?: UploadedMediaKind;
  format?: 'wav' | 'mp3' | 'ogg' | 'midi' | 'musicxml';
  error?: string;
}

export interface InstrumentManifestSchema {
  id: string;
  name: string;
  family: InstrumentFamilyKey;
  author: string;
  sourceUrl: string;
  license: string;
  samples: Record<string, string>; // e.g. { "C4": "https://..." or local asset ref }
}

export interface ManifestValidationResult {
  valid: boolean;
  manifest?: InstrumentManifestSchema;
  errors: string[];
}

export interface MusicXmlSummary {
  title: string;
  composer: string;
  clef: 'treble' | 'bass' | 'alto';
  timeSignature: string;
  notes: MusicalNote[];
  noteCount: number;
}

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB safety cap

function asciiSlice(bytes: Uint8Array, start: number, len: number): string {
  let out = '';
  const end = Math.min(bytes.length, start + len);
  for (let i = start; i < end; i++) {
    out += String.fromCharCode(bytes[i]);
  }
  return out;
}

/**
 * Strictly validates uploaded WAV, MP3, OGG, MIDI, and MusicXML files by extension,
 * size limit, AND binary magic headers (never trusting filename alone).
 */
export function validateMediaFile(
  fileName: string,
  bytes: Uint8Array
): MediaValidationResult {
  if (!fileName || bytes.byteLength === 0) {
    return { valid: false, error: 'El archivo está vacío o no tiene nombre válido.' };
  }
  if (bytes.byteLength > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: 'El archivo supera el límite de 25 MB permitido para almacenamiento local.',
    };
  }

  const ext = fileName.toLowerCase().split('.').pop() ?? '';

  if (ext === 'wav') {
    const riff = asciiSlice(bytes, 0, 4);
    const wave = asciiSlice(bytes, 8, 4);
    if (riff !== 'RIFF' || wave !== 'WAVE') {
      return { valid: false, error: 'Cabecera WAV inválida (se esperaba RIFF/WAVE).' };
    }
    return { valid: true, kind: 'audio', format: 'wav' };
  }

  if (ext === 'mp3') {
    const id3 = asciiSlice(bytes, 0, 3);
    const isSyncFrame = bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
    if (id3 !== 'ID3' && !isSyncFrame) {
      return { valid: false, error: 'Cabecera MP3 inválida (sin etiqueta ID3 ni trama MPEG).' };
    }
    return { valid: true, kind: 'audio', format: 'mp3' };
  }

  if (ext === 'ogg' || ext === 'oga') {
    if (asciiSlice(bytes, 0, 4) !== 'OggS') {
      return { valid: false, error: 'Cabecera OGG inválida (se esperaba OggS).' };
    }
    return { valid: true, kind: 'audio', format: 'ogg' };
  }

  if (ext === 'mid' || ext === 'midi') {
    if (asciiSlice(bytes, 0, 4) !== 'MThd') {
      return { valid: false, error: 'Archivo MIDI inválido (cabecera MThd no encontrada).' };
    }
    return { valid: true, kind: 'midi', format: 'midi' };
  }

  if (ext === 'musicxml' || ext === 'xml') {
    const head = new TextDecoder('utf-8', { fatal: false }).decode(
      bytes.slice(0, Math.min(bytes.length, 4096))
    );
    if (!head.includes('<score-partwise') && !head.includes('<score-timewise')) {
      return {
        valid: false,
        error: 'Archivo MusicXML inválido (no contiene <score-partwise> ni <score-timewise>).',
      };
    }
    return { valid: true, kind: 'musicxml', format: 'musicxml' };
  }

  return {
    valid: false,
    error: `Formato ".${ext}" no soportado. Formatos admitidos: WAV, MP3, OGG, MID/MIDI y MusicXML.`,
  };
}

/**
 * Deterministic fast content hash (64-bit FNV-1a hex + byte length) for reliable duplicate detection
 * across both browser and Node environments.
 */
export function computeContentHash(bytes: Uint8Array): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    h1 ^= b;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= b ^ (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const hex1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const hex2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${hex1}${hex2}-${bytes.byteLength}`;
}

const VALID_FAMILIES: InstrumentFamilyKey[] = [
  'keyboard',
  'strings',
  'woodwind',
  'brass',
  'percussion',
  'traditional',
];

/**
 * Returns true only for syntactically valid https:// URLs (blocks http://, javascript:, data:, etc.).
 */
export function isSafeHttpsUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validates an imported JSON instrument bank manifest before registering it in the library.
 */
export function validateInstrumentManifestJson(jsonText: string): ManifestValidationResult {
  const errors: string[] = [];
  let raw: unknown;
  try {
    raw = JSON.parse(jsonText);
  } catch {
    return { valid: false, errors: ['JSON mal formado: no se pudo analizar el manifiesto.'] };
  }

  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { valid: false, errors: ['El manifiesto debe ser un objeto JSON.'] };
  }

  const obj = raw as Record<string, unknown>;
  if (typeof obj.id !== 'string' || !/^[a-z0-9_-]{2,48}$/i.test(obj.id)) {
    errors.push('Campo "id" obligatorio (2-48 caracteres alfanuméricos, guiones o guiones bajos).');
  }
  if (typeof obj.name !== 'string' || obj.name.trim().length < 2) {
    errors.push('Campo "name" obligatorio (nombre del instrumento).');
  }
  if (
    typeof obj.family !== 'string' ||
    !VALID_FAMILIES.includes(obj.family as InstrumentFamilyKey)
  ) {
    errors.push(`Campo "family" inválido. Valores permitidos: ${VALID_FAMILIES.join(', ')}.`);
  }
  if (typeof obj.author !== 'string' || obj.author.trim().length < 1) {
    errors.push('Campo "author" obligatorio.');
  }
  if (typeof obj.license !== 'string' || obj.license.trim().length < 2) {
    errors.push('Campo "license" obligatorio (ej. CC0 1.0, CC-BY 4.0, MIT).');
  }
  if (!isSafeHttpsUrl(obj.sourceUrl)) {
    errors.push('Campo "sourceUrl" debe ser una URL segura con https://.');
  }
  if (
    typeof obj.samples !== 'object' ||
    obj.samples === null ||
    Array.isArray(obj.samples) ||
    Object.keys(obj.samples).length === 0
  ) {
    errors.push('Campo "samples" debe mapear al menos una nota (ej. {"C4": "https://..."}).');
  } else {
    const sampleEntries = Object.entries(obj.samples as Record<string, unknown>);
    const invalidSample = sampleEntries.find(
      ([noteKey, url]) => !/^[A-G][#b]?\d$/i.test(noteKey.trim()) || !isSafeHttpsUrl(url)
    );
    if (invalidSample) {
      errors.push(
        `Muestra inválida en "samples" para "${invalidSample[0]}": usa notas como C4 y URLs https:// verificadas.`
      );
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const sanitizedSamples: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj.samples as Record<string, string>)) {
    sanitizedSamples[k.trim()] = v.trim();
  }

  return {
    valid: true,
    errors: [],
    manifest: {
      id: (obj.id as string).trim(),
      name: (obj.name as string).trim(),
      family: obj.family as InstrumentFamilyKey,
      author: (obj.author as string).trim(),
      sourceUrl: (obj.sourceUrl as string).trim(),
      license: (obj.license as string).trim(),
      samples: sanitizedSamples,
    },
  };
}

/**
 * Pure regex-safe / DOM-free MusicXML summary parser (works in both Node tests and Browser)
 * extracting title, composer, clef, time signature, and the opening pitched notes for VexFlow preview.
 */
export function parseMusicXmlSummary(xmlText: string): MusicXmlSummary {
  const getTag = (pattern: RegExp, fallback: string): string => {
    const m = xmlText.match(pattern);
    const captured = m ? m.slice(1).find((group) => typeof group === 'string' && group.trim().length > 0) : undefined;
    return captured ? captured.trim() : fallback;
  };

  const title = getTag(
    /<work-title[^>]*>([^<]+)<\/work-title>|<movement-title[^>]*>([^<]+)<\/movement-title>/i,
    'Partitura MusicXML'
  );
  const composer = getTag(
    /<creator[^>]*type=["']composer["'][^>]*>([^<]+)<\/creator>/i,
    'Autor desconocido'
  );

  const beats = getTag(/<beats>(\d+)<\/beats>/i, '4');
  const beatType = getTag(/<beat-type>(\d+)<\/beat-type>/i, '4');
  const clefSign = getTag(/<sign>([GFC])<\/sign>/i, 'G').toUpperCase();
  const clef: 'treble' | 'bass' | 'alto' =
    clefSign === 'F' ? 'bass' : clefSign === 'C' ? 'alto' : 'treble';

  const pitchBlockRegex = /<pitch>([\s\S]*?)<\/pitch>/gi;

  const notes: MusicalNote[] = [];
  let match: RegExpExecArray | null;
  while ((match = pitchBlockRegex.exec(xmlText)) !== null) {
    const block = match[1];
    const stepMatch = block.match(/<step>([A-G])<\/step>/i);
    const octaveMatch = block.match(/<octave>(\d)<\/octave>/i);
    if (!stepMatch || !octaveMatch) continue;
    const alterMatch = block.match(/<alter>(-?1)<\/alter>/i);
    const step = stepMatch[1].toUpperCase() as PitchClass;
    const alter = alterMatch?.[1];
    const octave = Number(octaveMatch[1]);
    notes.push({
      pitchClass: step,
      accidental: alter === '1' ? '#' : alter === '-1' ? 'b' : '',
      octave: Number.isFinite(octave) ? octave : 4,
    });
  }

  return {
    title,
    composer,
    clef,
    timeSignature: `${beats}/${beatType}`,
    notes: notes.slice(0, 12),
    noteCount: notes.length,
  };
}
