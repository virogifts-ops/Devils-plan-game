export interface ScoreInput {
  completed: boolean;
  elapsedMs: number;
  timeLimitMs: number;
  hintsUsed: number;
  failures?: number;
  autoCompleted?: boolean;
}

export interface ScoreResult {
  stars: 0 | 1 | 2 | 3 | 4 | 5;
  withinTime: boolean;
  fast: boolean;
  perfect: boolean;
}

export function scoreRun(input: ScoreInput): ScoreResult {
  const withinTime = input.elapsedMs <= input.timeLimitMs;
  // A fast clear is deliberately demanding: half the allotted time, no hints,
  // and no previous failures on this level.
  const fast = withinTime && input.elapsedMs <= input.timeLimitMs * 0.5;
  if (input.autoCompleted) {
    return { stars: 0, withinTime, fast, perfect: false };
  }
  if (!input.completed || !withinTime) {
    return { stars: 0, withinTime, fast, perfect: false };
  }

  const failures = Math.max(0, Math.floor(input.failures ?? 0));
  const base = input.hintsUsed > 0 ? 3 : fast && failures === 0 ? 5 : 4;
  const stars = Math.max(1, base - failures) as 1 | 2 | 3 | 4 | 5;

  return {
    stars,
    withinTime,
    fast,
    perfect: fast && input.hintsUsed === 0 && failures === 0
  };
}
