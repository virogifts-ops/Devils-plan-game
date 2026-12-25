/** Both campaigns start with 30 minutes (the owner's choice; do not "restore" 60). Each keeps its own clock. */
export const CAMPAIGN_TIME_SEC = 30 * 60;

/** Cap legacy campaign deadlines at the current campaign duration without granting extra time. */
export function capCampaignDeadline(deadline: number | null, now: number): number | null {
  return deadline === null ? null : Math.min(deadline, now + CAMPAIGN_TIME_SEC * 1000);
}
