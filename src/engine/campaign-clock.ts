/** Both campaigns start with 30 minutes (the owner's choice; do not "restore" 60). Each keeps its own clock. */
export const CAMPAIGN_TIME_SEC = 30 * 60;

/** Cap legacy campaign deadlines at the current campaign duration without granting extra time. */
export function capCampaignDeadline(deadline: number | null, now: number): number | null {
  return deadline === null ? null : Math.min(deadline, now + CAMPAIGN_TIME_SEC * 1000);
}

/**
 * Which pause stamp to keep when reopening the app. The browser copy (localStorage) is written
 * synchronously, so whenever it has a clock it wins, including "not paused" (null). The database
 * copy can be read before the resume has been written to it; trusting its old pause stamp froze
 * the clock and added the time away a second time.
 */
export function restoredPausedAt(
  local: { campaignDeadline: number | null; campaignPausedAt?: number | null },
  saved: { campaignPausedAt?: number | null },
): number | null {
  return (local.campaignDeadline !== null ? local.campaignPausedAt : saved.campaignPausedAt) ?? null;
}
