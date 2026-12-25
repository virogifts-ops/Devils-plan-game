import { mulberry32 } from '../engine/rng';

export const SENTINELS = 6;
export type SentinelPuzzle = { regions: number[]; solution: number[] };

const knightSafe = (row: number, col: number, placed: number[]) => {
  for (let r = 0; r < placed.length; r++) {
    const dr = row - r, dc = Math.abs(col - placed[r]);
    if ((Math.abs(dr) === 1 && dc === 2) || (Math.abs(dr) === 2 && dc === 1)) return false;
  }
  return true;
};

export function sentinelSolutions(regions: number[], limit = 2): number[][] {
  const found: number[][] = [];
  const columns: number[] = [];
  const usedRegions = new Set<number>();
  const visit = (row: number) => {
    if (found.length >= limit) return;
    if (row === SENTINELS) { found.push([...columns]); return; }
    for (let col = 0; col < SENTINELS; col++) {
      const region = regions[row * SENTINELS + col];
      if (columns.includes(col) || usedRegions.has(region) || !knightSafe(row, col, columns)) continue;
      columns.push(col); usedRegions.add(region); visit(row + 1); columns.pop(); usedRegions.delete(region);
    }
  };
  visit(0);
  return found;
}

/** A placement is accepted only when it obeys the visible rules and the remaining board is still solvable. */
export function sentinelCanPlace(regions: number[], placed: number[], candidate: number): boolean {
  if (!Number.isInteger(candidate) || candidate < 0 || candidate >= SENTINELS * SENTINELS || placed.includes(candidate)) return false;
  const next = [...placed, candidate];
  const fixed = new Map<number, number>();
  const usedColumns = new Set<number>();
  const usedRegions = new Set<number>();
  for (const cell of next) {
    const row = Math.floor(cell / SENTINELS), col = cell % SENTINELS, region = regions[cell];
    if (fixed.has(row) || usedColumns.has(col) || usedRegions.has(region)) return false;
    fixed.set(row, col); usedColumns.add(col); usedRegions.add(region);
  }
  const columns: number[] = [];
  const chosenRegions = new Set<number>();
  const complete = (row: number): boolean => {
    if (row === SENTINELS) return true;
    const forced = fixed.get(row);
    const choices = forced === undefined ? Array.from({ length: SENTINELS }, (_, c) => c) : [forced];
    for (const col of choices) {
      const region = regions[row * SENTINELS + col];
      if (columns.includes(col) || chosenRegions.has(region) || !knightSafe(row, col, columns)) continue;
      columns.push(col); chosenRegions.add(region);
      if (complete(row + 1)) return true;
      columns.pop(); chosenRegions.delete(region);
    }
    return false;
  };
  return complete(0);
}

function makeRegions(solution: number[], random: () => number): number[] | null {
  const regions = Array<number>(SENTINELS * SENTINELS).fill(-1);
  const sizes = Array<number>(SENTINELS).fill(1);
  solution.forEach((col, row) => { regions[row * SENTINELS + col] = row; });
  while (regions.includes(-1)) {
    const frontier: Array<[number, number]> = [];
    for (let cell = 0; cell < regions.length; cell++) {
      if (regions[cell] !== -1) continue;
      const row = Math.floor(cell / SENTINELS), col = cell % SENTINELS;
      const neighbours = [row > 0 ? cell - SENTINELS : -1, row < SENTINELS - 1 ? cell + SENTINELS : -1, col > 0 ? cell - 1 : -1, col < SENTINELS - 1 ? cell + 1 : -1];
      for (const neighbour of neighbours) if (neighbour >= 0 && regions[neighbour] >= 0 && sizes[regions[neighbour]] < 10) frontier.push([cell, regions[neighbour]]);
    }
    if (!frontier.length) return null;
    const [cell, region] = frontier[Math.floor(random() * frontier.length)];
    regions[cell] = region; sizes[region]++;
  }
  return regions;
}

/** Generates a fresh, connected-region puzzle with exactly one solution. */
export function generateSentinels(seed: number): SentinelPuzzle {
  const random = mulberry32(seed >>> 0);
  // Candidate solutions are generated once per call; 6! is small enough to enumerate.
  const candidates: number[][] = [];
  const build = (row: number, cols: number[]) => {
    if (row === SENTINELS) { candidates.push([...cols]); return; }
    for (let col = 0; col < SENTINELS; col++) if (!cols.includes(col) && knightSafe(row, col, cols)) {
      cols.push(col); build(row + 1, cols); cols.pop();
    }
  };
  build(0, []);
  for (let attempt = 0; attempt < 5000; attempt++) {
    const solution = candidates[Math.floor(random() * candidates.length)];
    const regions = makeRegions(solution, random);
    if (!regions) continue;
    const solutions = sentinelSolutions(regions, 2);
    if (solutions.length === 1 && solutions[0].every((col, row) => col === solution[row])) return { regions, solution };
  }
  // A different deterministic seed gives the generator another independent search stream.
  return generateSentinels((seed + 7919) >>> 0);
}
