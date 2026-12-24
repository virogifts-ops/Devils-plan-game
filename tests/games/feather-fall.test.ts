import { describe, expect, it } from 'vitest';
import { FEATHERS, generateFeathers, JUMPS, canJump, jump, solveAscent } from '../../src/games/feather-fall';

describe('Feather Fall — level 4', () => {
  it('uses five feathers and guarantees every opening move can still be solved', () => {
    for (let seed = 4104; seed < 4204; seed++) {
      const board = generateFeathers(seed);
      expect(board.filter(Boolean)).toHaveLength(FEATHERS);
      expect(FEATHERS).toBe(5);
      const openings = JUMPS.filter(move => canJump(board, move));
      expect(openings.length).toBeGreaterThan(1);
      for (const opening of openings) {
        const solution = solveAscent(jump(board, opening));
        expect(solution).not.toBeNull();
        expect(solution).toHaveLength(3);
      }
      expect(solveAscent(board)).toHaveLength(4);
    }
  });

  it('generates the same board for the same replay seed', () => {
    expect(generateFeathers(4104)).toEqual(generateFeathers(4104));
  });
});
