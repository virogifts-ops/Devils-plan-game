import { describe, expect, it } from 'vitest';
import { assistedTimeLimit, offersFreeHint } from '../../src/engine/assist';

describe('adaptive help', () => {
  it('offers one free hint from the second failure', () => {
    expect(offersFreeHint(1, false)).toBe(false);
    expect(offersFreeHint(2, false)).toBe(true);
    expect(offersFreeHint(4, true)).toBe(false);
  });
  it('adds half as much time again from the third failure', () => {
    expect(assistedTimeLimit(240, 2)).toBe(240);
    expect(assistedTimeLimit(240, 3)).toBe(360);
    expect(assistedTimeLimit(180, 3, 'count-the-cubes')).toBe(180);
  });
});
