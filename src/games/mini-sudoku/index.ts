import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';

export interface SudokuConfig { givens: number }
export interface SudokuState { grid: number[]; given: boolean[]; solution: number[]; phase: 'play' | 'won' }
export type SudokuAction = { type: 'SET'; cell: number; value: number };

export const SUDOKU_SIZE = 6;
const BOX_ROWS = 2, BOX_COLS = 3;

/** Cells that share a row, column or 2x3 box with `cell` (excluding itself). */
export function peers(cell: number): number[] {
  const r = Math.floor(cell / SUDOKU_SIZE), c = cell % SUDOKU_SIZE;
  const out: number[] = [];
  for (let i = 0; i < SUDOKU_SIZE * SUDOKU_SIZE; i++) {
    if (i === cell) continue;
    const ir = Math.floor(i / SUDOKU_SIZE), ic = i % SUDOKU_SIZE;
    if (ir === r || ic === c || (Math.floor(ir / BOX_ROWS) === Math.floor(r / BOX_ROWS) && Math.floor(ic / BOX_COLS) === Math.floor(c / BOX_COLS))) out.push(i);
  }
  return out;
}
const PEERS = Array.from({ length: SUDOKU_SIZE * SUDOKU_SIZE }, (_, i) => peers(i));

const candidates = (grid: number[], cell: number): number[] => {
  const used = new Set(PEERS[cell].map(p => grid[p]));
  return [1, 2, 3, 4, 5, 6].filter(v => !used.has(v));
};

/** Counts solutions (stopping at `limit`) using fewest-candidates-first search. */
function countSolutions(grid: number[], limit: number): number {
  let best = -1, bestOptions: number[] = [];
  for (let i = 0; i < grid.length; i++) {
    if (grid[i]) continue;
    const options = candidates(grid, i);
    if (best < 0 || options.length < bestOptions.length) { best = i; bestOptions = options; if (options.length <= 1) break; }
  }
  if (best < 0) return 1;
  let total = 0;
  for (const v of bestOptions) {
    grid[best] = v;
    total += countSolutions(grid, limit - total);
    grid[best] = 0;
    if (total >= limit) break;
  }
  return total;
}

function fillRandom(grid: number[], rng: () => number): boolean {
  const i = grid.indexOf(0);
  if (i < 0) return true;
  const options = candidates(grid, i);
  for (let k = options.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [options[k], options[j]] = [options[j], options[k]]; }
  for (const v of options) { grid[i] = v; if (fillRandom(grid, rng)) return true; grid[i] = 0; }
  return false;
}

/** The current entries that clash with another entry in the same row, column or box. */
export function conflicts(grid: number[]): number[] {
  return grid.flatMap((v, i) => (v && PEERS[i].some(p => grid[p] === v) ? [i] : []));
}

export const miniSudoku: GameModule<SudokuState, SudokuConfig, SudokuAction> = {
  id: 'mini-sudoku',
  meta: { name: 'Mini Sudoku', chapter: 1, difficulty: 4, skills: ['logic', 'deduction'], origin: 'New' },
  generate(seed, cfg) {
    const rng = mulberry32(seed);
    const solution = Array<number>(SUDOKU_SIZE * SUDOKU_SIZE).fill(0);
    fillRandom(solution, rng);
    const grid = [...solution];
    const order = Array.from({ length: grid.length }, (_, i) => i);
    for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
    let filled = grid.length;
    // Remove clues one at a time, keeping only removals that leave exactly one solution.
    for (const cell of order) {
      if (filled <= cfg.givens) break;
      const kept = grid[cell];
      grid[cell] = 0;
      if (countSolutions([...grid], 2) === 1) filled--; else grid[cell] = kept;
    }
    return { grid, given: grid.map(v => v !== 0), solution, phase: 'play' };
  },
  reduce(s, a) {
    if (s.phase !== 'play' || a.type !== 'SET' || !Number.isInteger(a.cell) || a.cell < 0 || a.cell >= s.grid.length || s.given[a.cell]) return s;
    if (!Number.isInteger(a.value) || a.value < 0 || a.value > SUDOKU_SIZE) return s;
    const grid = [...s.grid];
    grid[a.cell] = a.value;
    return { ...s, grid, phase: grid.every((v, i) => v === s.solution[i]) ? 'won' : 'play' };
  },
  isWon: s => s.phase === 'won',
  isLost: () => false,
  hint(s, tier): HintPayload {
    // Prefer a cell that is wrong or the empty cell with the fewest possibilities.
    const wrong = s.grid.findIndex((v, i) => v !== 0 && v !== s.solution[i]);
    let target = wrong;
    if (target < 0) {
      let fewest = 99;
      s.grid.forEach((v, i) => { if (v === 0) { const n = candidates(s.grid, i).length; if (n < fewest) { fewest = n; target = i; } } });
    }
    const at: [number, number] | undefined = target < 0 ? undefined : [Math.floor(target / SUDOKU_SIZE), target % SUDOKU_SIZE];
    return tier === 1
      ? { tier, type: 'nudge', text: 'Find a square where only one number is still possible: look at what its row, column and 2 × 3 box already contain.' }
      : tier === 2
        ? { tier, type: 'reveal', cell: at, text: wrong >= 0 && at ? `Row ${at[0] + 1}, column ${at[1] + 1} holds a wrong number.` : at ? `Row ${at[0] + 1}, column ${at[1] + 1} has the fewest possibilities.` : undefined }
        : { tier, type: 'solveStep', cell: at, text: at && s.grid.filter((v, i) => v !== s.solution[i]).length > 1 ? `Row ${at[0] + 1}, column ${at[1] + 1} is one of the cells to revisit. Check its row, column and box before filling it.` : at ? `Only one correction remains at row ${at[0]+1}, column ${at[1]+1}. Check its row, column and box together before entering the number.` : 'The grid is complete.', action: target < 0 || s.grid.filter((v, i) => v !== s.solution[i]).length <= 1 ? undefined : { type: 'SET', cell: target, value: s.solution[target] } };
  },
  progress: s => s.grid.filter((v, i) => v === s.solution[i]).length / s.grid.length
};
