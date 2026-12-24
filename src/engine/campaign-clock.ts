export const CAMPAIGN_TIME_SEC = 60 * 60;

/** Cap legacy campaign deadlines at the current campaign duration without granting extra time. */
export function capCampaignDeadline(deadline: number | null, now: number): number | null {
  return deadline === null ? null : Math.min(deadline, now + CAMPAIGN_TIME_SEC * 1000);
}

/** Restore the 30 minutes removed by the legacy campaign cap, while never granting more than a fresh 60-minute campaign. */
export function migrateCampaignDeadline(deadline: number | null, now: number, wasCappedAtThirtyMinutes: boolean): number | null {
  if (deadline === null) return null;
  const restored = wasCappedAtThirtyMinutes ? deadline + 30 * 60 * 1000 : deadline;
  return Math.min(restored, now + CAMPAIGN_TIME_SEC * 1000);
}
