import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';

export type Cell = [number, number];
/** The twelve free pentominoes, as cells of one orientation. */
export const PENTOMINOES: Record<string, Cell[]> = {
  F: [[0, 1], [0, 2], [1, 0], [1, 1], [2, 1]],
  I: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
  L: [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1]],
  N: [[0, 1], [1, 1], [2, 0], [2, 1], [3, 0]],
  P: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0]],
  T: [[0, 0], [0, 1], [0, 2], [1, 1], [2, 1]],
  U: [[0, 0], [0, 2], [1, 0], [1, 1], [1, 2]],
  V: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]],
  W: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]],
  X: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]],
  Y: [[0, 1], [1, 0], [1, 1], [2, 1], [3, 1]],
  Z: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]]
};

const normalise = (cells: Cell[]): Cell[] => {
  const minR = Math.min(...cells.map(c => c[0])), minC = Math.min(...cells.map(c => c[1]));
  return cells.map(([r, c]) => [r - minR, c - minC] as Cell).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
};
const key = (cells: Cell[]) => cells.map(c => c.join(',')).join(';');

/** All distinct rotations and reflections of a piece (1 to 8 of them), each normalised to the top-left corner. */
export function orientations(id: string): Cell[][] {
  const seen = new Map<string, Cell[]>();
  let cells = PENTOMINOES[id];
  for (let flip = 0; flip < 2; flip++) {
    for (let turn = 0; turn < 4; turn++) {
      const n = normalise(cells);
      seen.set(key(n), n);
      cells = cells.map(([r, c]) => [c, -r] as Cell);
    }
    cells = cells.map(([r, c]) => [r, -c] as Cell);
  }
  return [...seen.values()];
}
const ORIENTATIONS: Record<string, Cell[][]> = Object.fromEntries(Object.keys(PENTOMINOES).map(id => [id, orientations(id)]));

export interface Placement { piece: string; orientation: number; row: number; col: number }
export interface PentominoConfig { pieces: number }
export interface PentominoState {
  rows: number; cols: number;
  /** Silhouette cells, row-major; true = part of the shape to fill. */
  board: boolean[];
  pieces: string[];
  placements: Record<string, Placement | null>;
  /** One valid arrangement, used for hints. */
  solution: Placement[];
  phase: 'play' | 'won';
}
export type PentominoAction = { type: 'PLACE'; piece: string; orientation: number; row: number; col: number } | { type: 'REMOVE'; piece: string };

export const cellsOf = (p: Placement): Cell[] => ORIENTATIONS[p.piece][p.orientation].map(([r, c]) => [p.row + r, p.col + c] as Cell);

export function occupied(state: PentominoState, ignore?: string): Map<number, string> {
  const map = new Map<number, string>();
  for (const id of state.pieces) {
    const p = state.placements[id];
    if (!p || id === ignore) continue;
    for (const [r, c] of cellsOf(p)) map.set(r * state.cols + c, id);
  }
  return map;
}

export function canPlace(state: PentominoState, p: Placement): boolean {
  const taken = occupied(state, p.piece);
  return cellsOf(p).every(([r, c]) => r >= 0 && r < state.rows && c >= 0 && c < state.cols && state.board[r * state.cols + c] && !taken.has(r * state.cols + c));
}

export const orientationCount = (id: string) => ORIENTATIONS[id].length;
export const orientationCells = (id: string, orientation: number): Cell[] => ORIENTATIONS[id][orientation % ORIENTATIONS[id].length];

export const pentominoPuzzle: GameModule<PentominoState, PentominoConfig, PentominoAction> = {
  id: 'cooperative-puzzle',
  meta: { name: 'Puzzle Board', chapter: 4, difficulty: 9, skills: ['planning', 'logic'], origin: 'S1' },
  generate(seed, cfg) {
    const rng = mulberry32(seed);
    const ids = Object.keys(PENTOMINOES);
    const shuffle = <T>(list: T[]): T[] => { const a = [...list]; for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
    for (let attempt = 0; attempt < 5000; attempt++) {
      // Grow a silhouette by gluing pieces edge-to-edge, so a solution exists by construction.
      const chosen = shuffle(ids).slice(0, cfg.pieces);
      const filled = new Map<string, string>();
      const placed: { piece: string; orientation: number; cells: Cell[] }[] = [];
      let ok = true;
      for (const piece of chosen) {
        let done = false;
        for (let tries = 0; tries < 80 && !done; tries++) {
          const orientation = Math.floor(rng() * ORIENTATIONS[piece].length);
          const shape = ORIENTATIONS[piece][orientation];
          let row = 0, col = 0;
          if (placed.length) {
            const anchors = [...filled.keys()].map(k => k.split(',').map(Number) as Cell);
            const [ar, ac] = anchors[Math.floor(rng() * anchors.length)];
            const [sr, sc] = shape[Math.floor(rng() * shape.length)];
            const [dr, dc] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(rng() * 4)];
            row = ar + dr - sr; col = ac + dc - sc;
          }
          const cells = shape.map(([r, c]) => [row + r, col + c] as Cell);
          if (cells.some(([r, c]) => filled.has(`${r},${c}`))) continue;
          cells.forEach(([r, c]) => filled.set(`${r},${c}`, piece));
          placed.push({ piece, orientation, cells });
          done = true;
        }
        if (!done) { ok = false; break; }
      }
      if (!ok) continue;
      const all = [...filled.keys()].map(k => k.split(',').map(Number) as Cell);
      const minR = Math.min(...all.map(c => c[0])), minC = Math.min(...all.map(c => c[1]));
      const rows = Math.max(...all.map(c => c[0])) - minR + 1, cols = Math.max(...all.map(c => c[1])) - minC + 1;
      if (rows > 8 || cols > 8) continue;
      // Keep silhouettes with no enclosed holes: a hole could never be filled in a way the player can see.
      const board = Array<boolean>(rows * cols).fill(false);
      all.forEach(([r, c]) => { board[(r - minR) * cols + (c - minC)] = true; });
      const outside = new Set<number>();
      const stack: number[] = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if ((r === 0 || c === 0 || r === rows - 1 || c === cols - 1) && !board[r * cols + c]) { outside.add(r * cols + c); stack.push(r * cols + c); }
      while (stack.length) {
        const cur = stack.pop()!; const r = Math.floor(cur / cols), c = cur % cols;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr, nc = c + dc, n = nr * cols + nc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !board[n] && !outside.has(n)) { outside.add(n); stack.push(n); }
        }
      }
      if (board.some((v, i) => !v && !outside.has(i))) continue;
      const solution: Placement[] = placed.map(p => ({ piece: p.piece, orientation: p.orientation, row: Math.min(...p.cells.map(c => c[0])) - minR, col: Math.min(...p.cells.map(c => c[1])) - minC }));
      const pieces = shuffle(chosen);
      return { rows, cols, board, pieces, placements: Object.fromEntries(pieces.map(id => [id, null])), solution, phase: 'play' };
    }
    // Never silently offer a puzzle with fewer pieces than requested. The larger
    // search budget above should find a connected, hole-free silhouette; if it
    // cannot, fail loudly so the level is not presented with invalid rules.
    throw new Error(`Unable to generate a solvable pentomino silhouette with ${cfg.pieces} pieces for seed ${seed}`);
  },
  reduce(s, a) {
    if (s.phase === 'won' || !s.pieces.includes(a.piece)) return s;
    if (a.type === 'REMOVE') return s.placements[a.piece] ? { ...s, placements: { ...s.placements, [a.piece]: null } } : s;
    const placement: Placement = { piece: a.piece, orientation: ((a.orientation % ORIENTATIONS[a.piece].length) + ORIENTATIONS[a.piece].length) % ORIENTATIONS[a.piece].length, row: a.row, col: a.col };
    if (!Number.isInteger(a.row) || !Number.isInteger(a.col) || !canPlace(s, placement)) return s;
    const placements = { ...s.placements, [a.piece]: placement };
    const next = { ...s, placements };
    // Every piece placed inside the silhouette without overlap covers exactly the whole silhouette.
    return { ...next, phase: s.pieces.every(id => placements[id]) ? 'won' : 'play' };
  },
  isWon: s => s.phase === 'won',
  isLost: () => false,
  hint(s, tier): HintPayload {
    const target = s.solution.find(p => { const cur = s.placements[p.piece]; return !cur || cur.row !== p.row || cur.col !== p.col || cur.orientation !== p.orientation; });
    // Prefer the piece covering the silhouette's first cell, which is usually the most constrained corner.
    const first = s.solution.find(p => cellsOf(p).some(([r, c]) => r * s.cols + c === s.board.indexOf(true))) ;
    const pick = first && !(s.placements[first.piece] && JSON.stringify(s.placements[first.piece]) === JSON.stringify(first)) ? first : target;
    if (!pick) return { tier, type: 'nudge', text: 'Every piece is already in place.' };
    const remainingPieces = s.solution.filter(p => { const cur = s.placements[p.piece]; return !cur || cur.row !== p.row || cur.col !== p.col || cur.orientation !== p.orientation; }).length;
    if(remainingPieces===0)return {tier,type:'solveStep',text:'All pieces are correctly placed.'};
    const topLeft = cellsOf(pick).reduce((a, b) => (b[0] < a[0] || (b[0] === a[0] && b[1] < a[1]) ? b : a));
    const region = `${topLeft[0] < s.rows / 3 ? 'top' : topLeft[0] >= (2 * s.rows) / 3 ? 'bottom' : 'middle'} ${topLeft[1] < s.cols / 3 ? 'left' : topLeft[1] >= (2 * s.cols) / 3 ? 'right' : 'centre'}`;
    return tier === 1
      ? { tier, type: 'nudge', text: `Piece ${pick.piece} fits in the ${region} of the silhouette. Try it there, turning and flipping it until it fills the corner or gap.` }
      : tier === 2
        ? remainingPieces <= 1 ? { tier, type: 'reveal', text: 'Only one piece remains. Compare its outline with the uncovered silhouette before choosing its final orientation and position.' } : { tier, type: 'reveal', cell: topLeft, text: `Piece ${pick.piece} covers row ${topLeft[0] + 1}, column ${topLeft[1] + 1}, with its top-left square there. It needs orientation ${pick.orientation + 1} of ${orientationCount(pick.piece)} (press ROTATE / FLIP until it matches).` }
        : remainingPieces <= 1 ? { tier, type: 'solveStep', text: 'Only piece ' + pick.piece + ' remains. It covers ' + cellsOf(pick).length + ' squares in a ' + (Math.max(...cellsOf(pick).map(([r])=>r))+1) + ' × ' + (Math.max(...cellsOf(pick).map(([,c])=>c))+1) + ' outline. Match that shape to the uncovered silhouette.' } : { tier, type: 'solveStep', cell: topLeft, text: 'Piece ' + pick.piece + ' fits with its top-left square on row ' + (topLeft[0] + 1) + ', column ' + (topLeft[1] + 1) + '. Its orientation is ' + (pick.orientation + 1) + ' of ' + orientationCount(pick.piece) + '; place it only after checking how the other pieces still fit.', action: undefined };
  },
  progress: s => s.pieces.filter(id => s.placements[id]).length / s.pieces.length
};
