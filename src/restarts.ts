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
export const clearRestarts = () => {
  write({});
  // Free restart allowances are campaign-scoped too. Clear their per-level
  // counters whenever a campaign ends or a fresh one begins.
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key?.startsWith('devils-plan-restarts-') || key?.startsWith('devils-plan-free-hint-')) keys.push(key);
    }
    keys.forEach(key => localStorage.removeItem(key));
  } catch { /* storage unavailable */ }
};
