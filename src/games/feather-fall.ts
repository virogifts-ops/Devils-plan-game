import { ASCENT_START, HOLES, JUMPS, canJump, jump, solveAscent } from '../angel/puzzles';
import { mulberry32 } from '../engine/rng';

/** A gentler version of the last seal of Heaven's Gate: the same board and jumps, with only six feathers. */
export const FEATHERS = 6;
export const CHANCES = 3;

/** Built backwards from a single feather, so every board can be finished. */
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
    if (board.filter(Boolean).length === FEATHERS) return board;
  }
}
export { HOLES, JUMPS, canJump, jump, solveAscent };
