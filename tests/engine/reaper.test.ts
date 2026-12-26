import { describe, expect, it } from 'vitest';
import { generateGraves, generatePath, trace, turn } from '../../src/reaper/puzzles';

const seeds = Array.from({ length: 50 }, (_, i) => (i + 1) * 7919);

describe("the Grim Reaper's trial", () => {
  it('starts with a broken path that turning the stones can join', () => {
    for (const s of seeds) {
      const { tiles, solution } = generatePath(s);
      expect(trace(tiles).done).toBe(false);
      expect(trace(solution).done).toBe(true);
      tiles.forEach((t, i) => expect([t, turn(t), turn(turn(t)), turn(turn(turn(t)))]).toContain(solution[i]));
    }
  });
  it('has exactly two truthful headstones over the soul', () => {
    for (const s of seeds) {
      const g = generateGraves(s);
      expect(g.truths.filter(Boolean)).toHaveLength(2);
      expect(new Set(g.stones).size).toBe(5);
    }
  });
});
