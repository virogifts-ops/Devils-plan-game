import { describe, expect, it } from 'vitest';
import { scoreRun } from './scoring';

const base = { completed: true, elapsedMs: 20_000, timeLimitMs: 100_000, hintsUsed: 0 };

describe('five-star campaign scoring', () => {
  it('awards five stars for a fast clear without hints or failures', () => {
    expect(scoreRun(base)).toMatchObject({ stars: 5, fast: true, perfect: true });
  });

  it('awards four stars for a slower clear without hints or failures', () => {
    expect(scoreRun({ ...base, elapsedMs: 70_000 })).toMatchObject({ stars: 4, fast: false });
  });

  it('starts a hinted clear at three stars', () => {
    expect(scoreRun({ ...base, hintsUsed: 1 })).toMatchObject({ stars: 3 });
  });

  it('deducts one star for every failure', () => {
    expect(scoreRun({ ...base, failures: 1 })).toMatchObject({ stars: 4 });
    expect(scoreRun({ ...base, hintsUsed: 1, failures: 1 })).toMatchObject({ stars: 2 });
  });

  it('never awards fewer than one star for a successful manual clear', () => {
    expect(scoreRun({ ...base, failures: 20 })).toMatchObject({ stars: 1 });
    expect(scoreRun({ ...base, hintsUsed: 1, failures: 20 })).toMatchObject({ stars: 1 });
  });

  it('reserves zero stars for paid auto-completion or an uncleared level', () => {
    expect(scoreRun({ ...base, autoCompleted: true })).toMatchObject({ stars: 0 });
    expect(scoreRun({ ...base, completed: false })).toMatchObject({ stars: 0 });
  });
});
