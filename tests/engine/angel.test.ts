import { describe, expect, it } from 'vitest';
import { ASCENT_START, CHOIR, RING_START, THREADS, choirCanPlace, choirSolutions, finishTrail, generateChoir, jump, nextRingMove, solveAscent, turnRings } from '../../src/angel/puzzles';

describe("Angel's Plan puzzles", () => {
  it('the constellation can be traced in one stroke', () => { expect(finishTrail([])).toHaveLength(THREADS.length + 1); });
  it('following ring hints opens the rings', () => { let r = RING_START; for (let i = 0; i < 30 && r.some(v => v); i++) r = turnRings(r, nextRingMove(r)); expect(r).toEqual([0, 0, 0]); });
  it('the ascent can be finished with one feather', () => { const path = solveAscent(ASCENT_START)!; expect(path.reduce((b, j) => jump(b, j), ASCENT_START).filter(Boolean)).toHaveLength(1); });
  it('only accepts Choir placements that obey the rules and preserve a complete solution', () => {
    const puzzle = generateChoir(12345);
    const solutionCells = puzzle.solution.map((col, row) => row * CHOIR + col);
    expect(choirCanPlace(puzzle.regions, [], solutionCells[0])).toBe(true);
    expect(choirCanPlace(puzzle.regions, [solutionCells[0]], solutionCells[1])).toBe(true);
    expect(choirCanPlace(puzzle.regions, [solutionCells[0]], solutionCells[0])).toBe(false);
    const sameRowAlternative = Math.floor(solutionCells[0] / CHOIR) * CHOIR + ((solutionCells[0] % CHOIR + 1) % CHOIR);
    expect(choirCanPlace(puzzle.regions, [solutionCells[0]], sameRowAlternative)).toBe(false);
    let partial: number[] = [];
    for (const cell of solutionCells) { expect(choirCanPlace(puzzle.regions, partial, cell)).toBe(true); partial = [...partial, cell]; }
  });
  it('every choir has exactly one solution', () => { for (let s = 1; s <= 15; s++) { const p = generateChoir(s); expect(p.regions).toHaveLength(CHOIR * CHOIR); expect(choirSolutions(p.regions)).toEqual([p.solution]); } });
});
