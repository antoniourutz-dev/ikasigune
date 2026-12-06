import { createInitialProgress } from '../modules/abaco/math/progressStore';
import { createInitialProgress as createMusicProgress } from '../modules/musika/store/progressLogic';
import { createInitialEuskaraProgress } from '../modules/euskara/logic/progressStore';

const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const finite = (value: unknown) => typeof value === 'number' && Number.isFinite(value);

/** Validate provided fields before normalization; missing fields remain compatible with older backups. */
function matchesShape(value: unknown, example: unknown): boolean {
  if (example === null) return value === null || typeof value === 'string';
  if (typeof example === 'number') return finite(value);
  if (Array.isArray(example)) return Array.isArray(value);
  if (record(example)) return record(value) && Object.entries(example).every(
    ([key, shape]) => !(key in value) || matchesShape(value[key], shape)
  );
  return typeof value === typeof example;
}

export function isValidSubjectBackup(subject: string, value: unknown): boolean {
  if (!record(value)) return false;
  const example = subject === 'matematicas' ? createInitialProgress()
    : subject === 'musica' ? createMusicProgress()
    : subject === 'euskara' ? createInitialEuskaraProgress()
    : { language: 'es', notation: 'latin', theme: 'light' };
  if (!matchesShape(value, example)) return false;
  if (subject === 'matematicas' && value.schemaVersion !== undefined &&
      ![1, 2].includes(value.schemaVersion as number)) return false;
  if (subject === 'matematicas' && value.selectedTrack !== undefined &&
      !['exploradores', 'constructores', 'estrategas'].includes(value.selectedTrack as string)) return false;
  // String lists and structured lists must never contain null/primitives with unsafe consumers.
  for (const [key, items] of Object.entries(value)) {
    if (!Array.isArray(items)) continue;
    if (['attempts', 'recentSessions', 'savedCompositions'].includes(key)) {
      if (!items.every(record)) return false;
      if (key === 'attempts' && !items.every((item) =>
        typeof item.gameId === 'string' && finite(item.score) && finite(item.total) &&
        (item.score as number) >= 0 && (item.total as number) >= (item.score as number))) return false;
      if (key === 'recentSessions' && !items.every((item) =>
        (typeof item.topicTitle === 'string' || typeof item.title === 'string') &&
        finite(item.correct) && finite(item.total) && finite(item.xpEarned))) return false;
      if (key === 'savedCompositions' && !items.every((item) =>
        typeof item.id === 'string' && typeof item.name === 'string' && finite(item.bpm) &&
        Array.isArray(item.melodyGrid) && Array.isArray(item.drumGrid) &&
        [item.melodyGrid, item.drumGrid].every((grid) => grid.every((row) =>
          Array.isArray(row) && row.every((cell) => typeof cell === 'boolean'))))) return false;
    } else if (!items.every((item) => typeof item === 'string')) return false;
  }
  for (const key of ['topics', 'conceptStats']) {
    if (!(key in value)) continue;
    if (!record(value[key]) || !Object.values(value[key]).every((item) => record(item) &&
      (key === 'topics' ? ['mastery', 'attempted', 'solved'] : ['attempts', 'errors']).every((field) =>
        finite(item[field]) && (item[field] as number) >= 0) &&
      Object.values(item).every((field) => typeof field === 'string' || finite(field)))) return false;
  }
  for (const key of ['adventureStars', 'chapterStars', 'arcadeBestScore', 'bestScores']) {
    if (key in value && (!record(value[key]) || !Object.values(value[key]).every(finite))) return false;
  }
  return true;
}
