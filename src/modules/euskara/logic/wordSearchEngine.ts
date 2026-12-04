import type { WordSearchTheme } from '../types';

export interface GridCoord {
  r: number;
  c: number;
}

export interface WordSearchPlacement {
  word: string;
  es: string;
  en: string;
  cells: GridCoord[];
  direction: 'H' | 'V';
}

export interface WordSearchBoard {
  size: number;
  grid: string[][];
  placements: WordSearchPlacement[];
}

// Weighted towards authentic Basque orthography (frequent vowels + K, T, R, N, Z, S, L, B, G, H, D, M, P, X)
const BASQUE_FILLER_LETTERS = 'AEIOUAEIOUKTRNZSLBGHDMPXAEIOURKZN';

function canPlaceWord(
  grid: (string | null)[][],
  word: string,
  startR: number,
  startC: number,
  dR: number,
  dC: number
): boolean {
  const size = grid.length;
  for (let i = 0; i < word.length; i++) {
    const r = startR + dR * i;
    const c = startC + dC * i;
    if (r < 0 || r >= size || c < 0 || c >= size) return false;
    const existing = grid[r][c];
    if (existing !== null && existing !== word[i]) return false;
  }
  return true;
}

/**
 * Generates an interactive Basque word search board (default 9x9) placing all words
 * horizontally (left-to-right) or vertically (top-to-bottom) for crystal-clear touch/click play.
 */
export function generateWordSearchGrid(
  theme: WordSearchTheme,
  size = 9,
  rng: () => number = Math.random
): WordSearchBoard {
  const sortedWords = [...theme.words].sort((a, b) => b.word.length - a.word.length);

  for (let boardAttempt = 0; boardAttempt < 12; boardAttempt++) {
    const grid: (string | null)[][] = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => null)
    );
    const placements: WordSearchPlacement[] = [];
    let allPlaced = true;

    for (let wIdx = 0; wIdx < sortedWords.length; wIdx++) {
      const entry = sortedWords[wIdx];
      const upper = entry.word.toUpperCase();
      let placed = false;

      // Alternate preferred orientation to create satisfying intersections
      const preferredDirs: ('H' | 'V')[] =
        (wIdx + boardAttempt) % 2 === 0 ? ['H', 'V'] : ['V', 'H'];

      for (let attempt = 0; attempt < 90 && !placed; attempt++) {
        const dir = preferredDirs[attempt < 55 ? 0 : 1];
        const dR = dir === 'V' ? 1 : 0;
        const dC = dir === 'H' ? 1 : 0;
        const maxR = dir === 'V' ? size - upper.length : size - 1;
        const maxC = dir === 'H' ? size - upper.length : size - 1;
        if (maxR < 0 || maxC < 0) continue;

        const r0 = Math.floor(rng() * (maxR + 1));
        const c0 = Math.floor(rng() * (maxC + 1));

        if (canPlaceWord(grid, upper, r0, c0, dR, dC)) {
          const cells: GridCoord[] = [];
          for (let i = 0; i < upper.length; i++) {
            const r = r0 + dR * i;
            const c = c0 + dC * i;
            grid[r][c] = upper[i];
            cells.push({ r, c });
          }
          placements.push({
            word: upper,
            es: entry.es,
            en: entry.en,
            cells,
            direction: dir,
          });
          placed = true;
        }
      }

      // Deterministic scan fallback if random tries missed an open slot
      if (!placed) {
        outer: for (const dir of preferredDirs) {
          const dR = dir === 'V' ? 1 : 0;
          const dC = dir === 'H' ? 1 : 0;
          for (let r0 = 0; r0 < size; r0++) {
            for (let c0 = 0; c0 < size; c0++) {
              if (canPlaceWord(grid, upper, r0, c0, dR, dC)) {
                const cells: GridCoord[] = [];
                for (let i = 0; i < upper.length; i++) {
                  const r = r0 + dR * i;
                  const c = c0 + dC * i;
                  grid[r][c] = upper[i];
                  cells.push({ r, c });
                }
                placements.push({
                  word: upper,
                  es: entry.es,
                  en: entry.en,
                  cells,
                  direction: dir,
                });
                placed = true;
                break outer;
              }
            }
          }
        }
      }

      if (!placed) {
        allPlaced = false;
        break;
      }
    }

    if (allPlaced) {
      const filledGrid: string[][] = grid.map((row) =>
        row.map((cell) => {
          if (cell !== null) return cell;
          return BASQUE_FILLER_LETTERS[Math.floor(rng() * BASQUE_FILLER_LETTERS.length)];
        })
      );
      return { size, grid: filledGrid, placements };
    }
  }

  // Guaranteed non-overlapping horizontal row fallback (size >= words.length)
  const fallbackGrid: string[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => BASQUE_FILLER_LETTERS[Math.floor(rng() * BASQUE_FILLER_LETTERS.length)])
  );
  const fallbackPlacements: WordSearchPlacement[] = sortedWords.slice(0, size).map((entry, rowIdx) => {
    const upper = entry.word.toUpperCase();
    const cells: GridCoord[] = [];
    for (let c = 0; c < Math.min(upper.length, size); c++) {
      fallbackGrid[rowIdx][c] = upper[c];
      cells.push({ r: rowIdx, c });
    }
    return {
      word: upper,
      es: entry.es,
      en: entry.en,
      cells,
      direction: 'H',
    };
  });

  return { size, grid: fallbackGrid, placements: fallbackPlacements };
}

/**
 * Returns the ordered cells on a straight horizontal or vertical line between start and end,
 * or null if start and end are not aligned horizontally/vertically.
 */
export function getStraightLineCells(start: GridCoord, end: GridCoord): GridCoord[] | null {
  if (start.r !== end.r && start.c !== end.c) return null;
  const cells: GridCoord[] = [];
  const stepR = start.r === end.r ? 0 : end.r > start.r ? 1 : -1;
  const stepC = start.c === end.c ? 0 : end.c > start.c ? 1 : -1;
  const steps = Math.max(Math.abs(end.r - start.r), Math.abs(end.c - start.c));
  for (let i = 0; i <= steps; i++) {
    cells.push({ r: start.r + stepR * i, c: start.c + stepC * i });
  }
  return cells;
}

/**
 * Checks whether a selected line of cells matches any unfound word placement
 * (forward or reverse selection supported so players never feel punished).
 */
export function findMatchingPlacement(
  selectedCells: readonly GridCoord[],
  placements: readonly WordSearchPlacement[],
  alreadyFoundWords: ReadonlySet<string>
): WordSearchPlacement | null {
  if (selectedCells.length < 2) return null;
  const forwardKey = selectedCells.map((p) => `${p.r},${p.c}`).join('|');
  const reverseKey = [...selectedCells]
    .reverse()
    .map((p) => `${p.r},${p.c}`)
    .join('|');

  for (const placement of placements) {
    if (alreadyFoundWords.has(placement.word)) continue;
    const targetKey = placement.cells.map((p) => `${p.r},${p.c}`).join('|');
    if (forwardKey === targetKey || reverseKey === targetKey) {
      return placement;
    }
  }
  return null;
}
