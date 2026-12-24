import { describe, expect, it } from 'vitest';
import { elapsedSecondsForSegment } from '../../src/engine/timer';

describe('elapsedSecondsForSegment', () => {
  it('uses wall-clock elapsed time rather than the number of interval callbacks', () => {
    expect(elapsedSecondsForSegment(4, 10_000, 17_900, 60)).toBe(11);
  });

  it('does not count time before the segment starts', () => {
    expect(elapsedSecondsForSegment(4, 20_000, 15_000, 60)).toBe(4);
  });

  it('never exceeds the level time limit', () => {
    expect(elapsedSecondsForSegment(59, 10_000, 20_000, 60)).toBe(60);
  });
});
