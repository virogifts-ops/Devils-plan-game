import { describe, expect, it } from 'vitest';
import { FEATHERS, JUMPS, canJump, generateFeathers, jump, solveAscent } from '../../src/games/feather-fall';

describe('feather fall', () => {
  it('every board has four feathers and can be finished', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const board = generateFeathers(seed);
      expect(board.filter(Boolean)).toHaveLength(FEATHERS);
      expect(solveAscent(board)).toHaveLength(FEATHERS - 1);
      for (const opening of JUMPS.filter(j => canJump(board, j))) expect(solveAscent(jump(board, opening))).not.toBeNull();
    }
  });
});
