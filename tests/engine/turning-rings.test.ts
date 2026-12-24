import { describe, expect, it } from 'vitest';
import { generateRings, turnRings, turnsNeeded } from '../../src/games/turning-rings';

describe('turning rings', () => {
  it('every start can be brought home inside the turn limit', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const { start, limit } = generateRings(seed);
      let rings = start, used = 0;
      turnsNeeded(start).forEach((count, wheel) => { for (let i = 0; i < count; i++) { rings = turnRings(rings, wheel); used++; } });
      expect(rings).toEqual([0, 0, 0]);
      expect(used).toBeLessThan(limit);
    }
  });
});
