import { describe, expect, it } from 'vitest';
import { SKIES, finishTrail } from '../../src/games/star-trail';

describe('star trail', () => {
  it('every sky can be traced, and the starting star matters', () => {
    for (const sky of SKIES) {
      expect(finishTrail(sky, [])).toHaveLength(sky.threads.length + 1);
      const starts = sky.stars.filter((_, s) => finishTrail(sky, [s])).length;
      expect(starts).toBe(2);
    }
  });
});
