import { describe, expect, it } from 'vitest';
import { heistNeighbours, heistSolveLength, makeHeistLayout } from '../../src/games/heist-layout';

const seeded = (seed: number) => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

describe('heist floor plans', () => {
  for (const [moveLimit, extraGuard] of [[40, false], [34, true]] as const) {
    it(`are escapable within ${moveLimit} moves and the door is the only way to the exit`, () => {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 100; seed++) {
        const layout = makeHeistLayout(seeded(seed * 7919), moveLimit, extraGuard);
        expect(heistSolveLength(layout, moveLimit)).toBeLessThanOrEqual(moveLimit);
        expect(heistNeighbours(layout.exit).filter(cell => !layout.walls.has(cell))).toEqual([layout.door]);
        seen.add([...layout.walls, layout.start, layout.door].join());
      }
      expect(seen.size).toBeGreaterThan(90);
    });
  }
});
