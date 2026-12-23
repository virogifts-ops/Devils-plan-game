export type HeistFailureReason = 'alarms' | 'moves' | null;

/** A caught move still consumes a turn, so the move limit must be checked on that path too. */
export function heistFailureReason(alarms: number, turn: number, moveLimit: number): HeistFailureReason {
  if (alarms >= 3) return 'alarms';
  if (turn >= moveLimit) return 'moves';
  return null;
}
