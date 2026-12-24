import { ASCENT_START, HOLES, JUMPS, canJump, jump, solveAscent } from '../angel/puzzles';
import { mulberry32 } from '../engine/rng';

/** A gentler version of the last seal of Heaven's Gate: the same board and jumps, with only four feathers. */
export const FEATHERS = 4;
export const CHANCES = 3;

/** Built backwards from a single feather. Whichever jump is taken first, the board can still be finished. */
export function generateFeathers(seed: number): boolean[] {
  const r = mulberry32(seed);
  for (;;) {
    let board = ASCENT_START.map(() => false);
    board[Math.floor(r() * board.length)] = true;
    while (board.filter(Boolean).length < FEATHERS) {
      const back = JUMPS.filter(([f, o, t]) => board[t] && !board[f] && !board[o]);
      if (!back.length) break;
      const [f, o, t] = back[Math.floor(r() * back.length)];
      board = board.map((v, i) => i === t ? false : i === f || i === o ? true : v);
    }
    if (board.filter(Boolean).length !== FEATHERS) continue;
    const openings = JUMPS.filter(j => canJump(board, j));
    if (openings.length > 1 && openings.every(j => solveAscent(jump(board, j)))) return board;
  }
}
export { HOLES, JUMPS, canJump, jump, solveAscent };
