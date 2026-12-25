import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';

export interface LightsOutConfig { size: number }
export interface LightsOutState { size: number; lights: boolean[]; moves: number; par: number; phase: 'play' | 'won' }
export type LightsOutAction = { type: 'PRESS'; cell: number };

/** Cells toggled by pressing `cell`: itself and its orthogonal neighbours. */
export function pressTargets(size: number, cell: number): number[] {
  const r = Math.floor(cell / size), c = cell % size;
  return [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]
    .filter(([y, x]) => y >= 0 && y < size && x >= 0 && x < size)
    .map(([y, x]) => y * size + x);
}

/**
 * All sets of presses that switch every light off (over GF(2)). A solvable 5x5 board always has exactly four of them;
 * the shortest is the par for the board. Returns [] for an unsolvable board.
 */
export function solutions(size: number, lights: boolean[]): number[][] {
  const n = size * size;
  // Row i: equation for light i: sum over presses j that touch i of x_j = lights[i]. Columns 0..n-1 are presses, column n the target.
  const rows = Array.from({ length: n }, (_, i) => {
    const row = Array<number>(n + 1).fill(0);
    for (const j of pressTargets(size, i)) row[j] = 1; // the touch relation is symmetric
    row[n] = lights[i] ? 1 : 0;
    return row;
  });
  const pivotCol: number[] = [];
  let rank = 0;
  for (let col = 0; col < n && rank < n; col++) {
    let sel = -1;
    for (let r = rank; r < n; r++) if (rows[r][col]) { sel = r; break; }
    if (sel < 0) continue;
    [rows[rank], rows[sel]] = [rows[sel], rows[rank]];
    for (let r = 0; r < n; r++) if (r !== rank && rows[r][col]) for (let k = col; k <= n; k++) rows[r][k] ^= rows[rank][k];
    pivotCol.push(col);
    rank++;
  }
  for (let r = rank; r < n; r++) if (rows[r][n]) return [];
  const pivots = new Set(pivotCol);
  const free = Array.from({ length: n }, (_, i) => i).filter(i => !pivots.has(i));
  const out: number[][] = [];
  for (let mask = 0; mask < 1 << free.length; mask++) {
    const x = Array<number>(n).fill(0);
    free.forEach((f, i) => { x[f] = (mask >> i) & 1; });
    for (let r = rank - 1; r >= 0; r--) {
      let v = rows[r][n];
      for (const f of free) v ^= rows[r][f] & x[f];
      x[pivotCol[r]] = v;
    }
    out.push(x.flatMap((v, i) => (v ? [i] : [])));
  }
  return out;
}

const bestSolution = (size: number, lights: boolean[]): number[] | null => {
  const all = solutions(size, lights);
  return all.length ? all.reduce((a, b) => (b.length < a.length ? b : a)) : null;
};

export const lightsOut: GameModule<LightsOutState, LightsOutConfig, LightsOutAction> = {
  id: 'lights-out',
  meta: { name: 'Lights Out', chapter: 1, difficulty: 3, skills: ['logic', 'planning'], origin: 'New' },
  generate(seed, cfg) {
    const rng = mulberry32(seed);
    const n = cfg.size * cfg.size;
    // Build a solvable board from a small set of presses. Keep the
    // shortest solution modest so this introductory version is fair.
    for (let attempt = 0; attempt < 100; attempt++) {
      const lights = Array<boolean>(n).fill(false);
      const presses = 3 + Math.floor(rng() * 3);
      const used = new Set<number>();
      while (used.size < presses) used.add(Math.floor(rng() * n));
      for (const cell of used) for (const t of pressTargets(cfg.size, cell)) lights[t] = !lights[t];
      const best = bestSolution(cfg.size, lights);
      if (best && best.length >= 2 && best.length <= 5 && lights.some(Boolean)) {
        return { size: cfg.size, lights, moves: 0, par: best.length, phase: 'play' };
      }
    }
    // Deterministic, known-solvable fallback: these presses create the board.
    const lights = Array<boolean>(n).fill(false);
    for (const cell of [0, Math.min(2, n - 1), Math.floor(n / 2)]) {
      for (const t of pressTargets(cfg.size, cell)) lights[t] = !lights[t];
    }
    const best = bestSolution(cfg.size, lights);
    return { size: cfg.size, lights, moves: 0, par: best?.length ?? 3, phase: 'play' };
  },
  reduce(s, a) {
    if (s.phase !== 'play' || a.type !== 'PRESS' || !Number.isInteger(a.cell) || a.cell < 0 || a.cell >= s.lights.length) return s;
    const lights = [...s.lights];
    for (const t of pressTargets(s.size, a.cell)) lights[t] = !lights[t];
    return { ...s, lights, moves: s.moves + 1, phase: lights.every(v => !v) ? 'won' : 'play' };
  },
  isWon: s => s.phase === 'won',
  isLost: () => false,
  hint(s, tier): HintPayload {
    const best = bestSolution(s.size, s.lights);
    const cell = best && best.length ? best[0] : undefined;
    const at: [number, number] | undefined = cell === undefined ? undefined : [Math.floor(cell / s.size), cell % s.size];
    return tier === 1
      ? { tier, type: 'nudge', cell: at, text: best && best.length > 1 && at ? `A useful first press is row ${at[0] + 1}, column ${at[1] + 1}. Check which neighbouring lights it changes before choosing your next press.` : 'Only one press remains. Compare the affected row and column before making that final move.' }
      : tier === 2
        ? { tier, type: 'reveal', cell: at, text: best ? `The board can be cleared in ${best.length} more presses. The highlighted square is one useful candidate.` : 'Check whether any lights remain on.' }
        : { tier, type: 'solveStep', cell: at, text: best && best.length > 1 && at ? `One useful move is row ${at[0] + 1}, column ${at[1] + 1}. Check how that press changes its neighbours before choosing the next move.` : `The remaining lit squares are in rows ${best?Array.from(new Set(best.map(i=>Math.floor(i/s.size)+1))).join(', '):'the final row'}. Compare which press affects those cells together before choosing the last move.`, action: best && best.length > 1 && cell !== undefined ? { type: 'PRESS', cell } : undefined };
  },
  progress: s => 1 - s.lights.filter(Boolean).length / s.lights.length
};
