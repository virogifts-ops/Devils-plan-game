import { mulberry32 } from '../engine/rng';

// ── Seal I: trace every thread exactly once ─────────────────────────────
export const STARS: Array<[number, number]> = [[50, 8], [86, 29], [86, 71], [50, 92], [14, 71], [14, 29], [50, 50]];
export const THREADS: Array<[number, number]> = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 2], [2, 4], [4, 0], [1, 6], [3, 6], [5, 6], [1, 3]];
export const threadBetween = (a: number, b: number) => THREADS.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a));
/** Finishes the trail if it can still be finished, otherwise null. */
export function finishTrail(trail: number[]): number[] | null {
  const used = new Set(trail.slice(1).map((v, i) => threadBetween(trail[i], v)));
  const go = (path: number[]): number[] | null => {
    if (used.size === THREADS.length) return path;
    const at = path[path.length - 1];
    for (let n = 0; n < STARS.length; n++) {
      const t = threadBetween(at, n);
      if (t < 0 || used.has(t)) continue;
      used.add(t); const done = go([...path, n]); used.delete(t);
      if (done) return done;
    }
    return null;
  };
  if (trail.length) return go(trail);
  for (let s = 0; s < STARS.length; s++) { const done = go([s]); if (done) return done; }
  return null;
}

// ── Seal II: three linked rings ─────────────────────────────────────────
// Each control turns all three linked rings by a distinct combination of 45° steps.
// Values are clockwise steps for Sun, Moon and Earth respectively.
// The three move vectors form an invertible system modulo eight.
export const RING_MOVES = [[1, 2, 0], [0, 1, 2], [2, 0, 1]];
export const RING_START = [3, 5, 2];
export const turnRings = (rings: number[], move: number) => rings.map((v, i) => (v + RING_MOVES[move][i]) % 8);
export function nextRingMove(rings: number[]): number {
  const seen = new Set([rings.join()]); let frontier = [{ rings, first: -1 }];
  while (frontier.length) {
    const next: typeof frontier = [];
    for (const f of frontier) for (let m = 0; m < 3; m++) {
      const r = turnRings(f.rings, m); const first = f.first < 0 ? m : f.first;
      if (r.every(v => v === 0)) return first;
      if (!seen.has(r.join())) { seen.add(r.join()); next.push({ rings: r, first }); }
    }
    frontier = next;
  }
  return -1;
}

// ── Seal III: feather solitaire on a triangle of fifteen ────────────────
export const HOLES: Array<[number, number]> = Array.from({ length: 5 }, (_, r) => Array.from({ length: r + 1 }, (__, c) => [r, c] as [number, number])).flat();
const at = (r: number, c: number) => HOLES.findIndex(h => h[0] === r && h[1] === c);
export const JUMPS: Array<[number, number, number]> = HOLES.flatMap(([r, c], from) => [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1]].map(([dr, dc]) => [from, at(r + dr, c + dc), at(r + 2 * dr, c + 2 * dc)] as [number, number, number]).filter(([, over, to]) => over >= 0 && to >= 0));
/** A gentler Heaven's Gate ascent: ten feathers rather than filling all fourteen spaces. Build it backwards from a winning single feather so the board is always solvable. */
function makeAscentStart(): boolean[] {
  const rng = mulberry32(314159);
  for (;;) {
    let board = HOLES.map((_, i) => i === 0);
    while (board.filter(Boolean).length < 10) {
      const reverse = JUMPS.filter(([from, over, to]) => board[to] && !board[from] && !board[over]);
      if (!reverse.length) break;
      const [from, over, to] = reverse[Math.floor(rng() * reverse.length)];
      board = board.map((v, i) => i === from || i === over ? true : i === to ? false : v);
    }
    if (board.filter(Boolean).length === 10 && solveAscent(board) !== null) return board;
  }
}
export function canJump(b: boolean[], [f, o, t]: [number, number, number]) { return b[f] && b[o] && !b[t]; }
export function jump(b: boolean[], [f, o, t]: [number, number, number]) { return b.map((v, i) => i === f || i === o ? false : i === t ? true : v); }
export function solveAscent(board: boolean[], dead = new Set<string>()): Array<[number, number, number]> | null {
  if (board.filter(Boolean).length === 1) return [];
  const k = board.map(Number).join('');
  if (dead.has(k)) return null;
  for (const j of JUMPS) if (canJump(board, j)) { const rest = solveAscent(jump(board, j), dead); if (rest) return [j, ...rest]; }
  dead.add(k);
  return null;
}
export const ASCENT_START = makeAscentStart();

// ── Level 1: one angel in every row, column and cloud, none touching ────
export const CHOIR = 7;
export function choirSolutions(regions: number[], limit = 2): number[][] {
  const out: number[][] = []; const cols: number[] = []; const clouds = new Set<number>();
  const go = (row: number) => {
    if (out.length >= limit) return;
    if (row === CHOIR) { out.push([...cols]); return; }
    for (let c = 0; c < CHOIR; c++) {
      const cloud = regions[row * CHOIR + c];
      if (cols.includes(c) || clouds.has(cloud) || (row > 0 && Math.abs(cols[row - 1] - c) < 2)) continue;
      cols.push(c); clouds.add(cloud); go(row + 1); cols.pop(); clouds.delete(cloud);
    }
  };
  go(0);
  return out;
}
/** True only when a proposed angel obeys every visible rule and the partial board can still be completed. */
export function choirCanPlace(regions: number[], placed: number[], candidate: number): boolean {
  if (!Number.isInteger(candidate) || candidate < 0 || candidate >= CHOIR * CHOIR || placed.includes(candidate)) return false;
  const next = [...placed, candidate];
  const fixedByRow = new Map<number, number>();
  const usedColumns = new Set<number>();
  const usedClouds = new Set<number>();
  for (const cell of next) {
    const row = Math.floor(cell / CHOIR), col = cell % CHOIR, cloud = regions[cell];
    if (fixedByRow.has(row) || usedColumns.has(col) || usedClouds.has(cloud)) return false;
    fixedByRow.set(row, col); usedColumns.add(col); usedClouds.add(cloud);
  }
  for (let row = 1; row < CHOIR; row++) {
    const here = fixedByRow.get(row), above = fixedByRow.get(row - 1);
    if (here !== undefined && above !== undefined && Math.abs(here - above) < 2) return false;
  }
  const cols: number[] = []; const clouds = new Set<number>();
  const go = (row: number): boolean => {
    if (row === CHOIR) return true;
    const fixed = fixedByRow.get(row);
    const choices = fixed === undefined ? Array.from({ length: CHOIR }, (_, col) => col) : [fixed];
    for (const col of choices) {
      const cloud = regions[row * CHOIR + col];
      if (cols.includes(col) || clouds.has(cloud) || (row > 0 && Math.abs(cols[row - 1] - col) < 2)) continue;
      cols.push(col); clouds.add(cloud);
      if (go(row + 1)) return true;
      cols.pop(); clouds.delete(cloud);
    }
    return false;
  };
  return go(0);
}
export function generateChoir(seed: number): { regions: number[]; solution: number[] } {
  const r = mulberry32(seed);
  for (let tries = 0; tries < 20000; tries++) {
    const cols: number[] = [];
    for (let row = 0; row < CHOIR; row++) {
      const free = Array.from({ length: CHOIR }, (_, c) => c).filter(c => !cols.includes(c) && (row === 0 || Math.abs(cols[row - 1] - c) > 1));
      if (!free.length) break;
      cols.push(free[Math.floor(r() * free.length)]);
    }
    if (cols.length < CHOIR) continue;
    const regions = Array<number>(CHOIR * CHOIR).fill(-1);
    cols.forEach((c, row) => { regions[row * CHOIR + c] = row; });
    while (regions.includes(-1)) {
      const edges: Array<[number, number]> = [];
      regions.forEach((v, i) => {
        if (v < 0) return;
        const x = i % CHOIR, y = Math.floor(i / CHOIR);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < CHOIR && ny < CHOIR && regions[ny * CHOIR + nx] < 0) edges.push([ny * CHOIR + nx, v]); }
      });
      const [cell, v] = edges[Math.floor(r() * edges.length)];
      regions[cell] = v;
    }
    if (choirSolutions(regions).length === 1) return { regions, solution: cols };
  }
  // Seeds that find nothing fall back to a neighbouring seed.
  return generateChoir(seed + 7919);
}
