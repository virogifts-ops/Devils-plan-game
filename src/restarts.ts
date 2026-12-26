// Restarting one Devil's level five times in a campaign sends the player to prison.
export const RESTART_LIMIT = 5;
const KEY = 'devils-plan-restart-penalty-v1';
const read = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const write = (counts: Record<string, number>) => { try { localStorage.setItem(KEY, JSON.stringify(counts)); } catch { /* storage unavailable */ } };

export const restartCount = (level: number) => read()[level] || 0;
/** True when this restart is the fifth; the level's count then begins again. */
export function addRestart(level: number) {
  const counts = read(), next = (counts[level] || 0) + 1;
  counts[level] = next >= RESTART_LIMIT ? 0 : next;
  write(counts);
  return next >= RESTART_LIMIT;
}
export const clearRestarts = () => write({});
