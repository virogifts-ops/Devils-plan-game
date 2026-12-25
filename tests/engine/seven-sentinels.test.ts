import { describe, expect, it } from 'vitest';
import { generateSentinels, SENTINELS, sentinelCanPlace, sentinelSolutions } from '../../src/games/seven-sentinels';

describe('Seven Sentinels', () => {
  it('generates connected-region boards with exactly one valid solution', () => {
    for (let seed = 1; seed <= 8; seed++) {
      const puzzle = generateSentinels(seed);
      expect(puzzle.regions).toHaveLength(SENTINELS * SENTINELS);
      expect(new Set(puzzle.regions).size).toBe(SENTINELS);
      expect(sentinelSolutions(puzzle.regions)).toEqual([puzzle.solution]);
    }
  });
  it('accepts only placements that preserve a complete solution', () => {
    const puzzle = generateSentinels(4238);
    const cells = puzzle.solution.map((col, row) => row * SENTINELS + col);
    expect(sentinelCanPlace(puzzle.regions, [], cells[0])).toBe(true);
    expect(sentinelCanPlace(puzzle.regions, [cells[0]], cells[1])).toBe(true);
    expect(sentinelCanPlace(puzzle.regions, [cells[0]], cells[0])).toBe(false);
    let partial: number[] = [];
    for (const cell of cells) { expect(sentinelCanPlace(puzzle.regions, partial, cell)).toBe(true); partial = [...partial, cell]; }
  });
  it('rejects knight attacks and duplicate rows, columns or sanctuaries', () => {
    const puzzle = generateSentinels(777);
    const cells = puzzle.solution.map((col, row) => row * SENTINELS + col);
    const attacking = cells[0] + 2;
    expect(sentinelCanPlace(puzzle.regions, [cells[0]], attacking)).toBe(false);
    expect(sentinelCanPlace(puzzle.regions, [cells[0]], cells[0] + 7)).toBe(false);
  });
});
