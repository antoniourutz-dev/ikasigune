/**
 * Bridges the single campus profile (name + age band) into each subject module,
 * so no module asks again for what the campus already knows.
 */
import { type CampusAgeBand, loadCampusProfile, saveCampusProfile } from './i18n';

export type AbacoTrack = 'exploradores' | 'constructores' | 'estrategas';

const BAND_TO_ABACO_TRACK: Record<CampusAgeBand, AbacoTrack> = {
  '8-10': 'exploradores',
  '11-13': 'constructores',
  '14+': 'estrategas',
};

export function ageBandToAbacoTrack(band: CampusAgeBand): AbacoTrack {
  return BAND_TO_ABACO_TRACK[band];
}

export function abacoTrackToAgeBand(track: AbacoTrack): CampusAgeBand {
  return track === 'exploradores' ? '8-10' : track === 'constructores' ? '11-13' : '14+';
}

/** The learner's name from the campus profile, or undefined when not set. */
export function getCampusName(): string | undefined {
  return loadCampusProfile().displayName;
}

export function getCampusAgeBand(): CampusAgeBand | undefined {
  return loadCampusProfile().ageBand;
}

/**
 * Uses the campus name when the module still holds its placeholder name
 * (e.g. "Estudiante", "Ikaslea", "Músico").
 */
export function adoptCampusName(moduleName: string, placeholders: string[]): string {
  const campusName = getCampusName();
  if (campusName && (!moduleName.trim() || placeholders.includes(moduleName))) return campusName;
  return moduleName;
}

/** Saves a name typed inside a module back to the shared profile (and the other modules). */
export function shareNameWithCampus(name: string, placeholders: string[] = []): void {
  const clean = name.trim();
  if (!clean || placeholders.includes(clean)) return;
  saveCampusProfile({ displayName: clean, welcomeDone: true });
}

/** Records the age band only if the campus profile has none yet. */
export function shareAgeBandWithCampus(band: CampusAgeBand): void {
  if (!getCampusAgeBand()) saveCampusProfile({ ageBand: band });
}
