import { describe, expect, it } from 'vitest';
import { CAMPAIGN_TIME_SEC, capCampaignDeadline, migrateCampaignDeadline } from '../../src/engine/campaign-clock';

describe('campaign clock rules', () => {
  const now = 1_800_000_000_000;

  it('uses a 60-minute campaign duration', () => {
    expect(CAMPAIGN_TIME_SEC).toBe(60 * 60);
  });

  it('caps a deadline at 60 minutes without changing shorter deadlines', () => {
    expect(capCampaignDeadline(now + 90 * 60 * 1000, now)).toBe(now + 60 * 60 * 1000);
    expect(capCampaignDeadline(now + 12 * 60 * 1000, now)).toBe(now + 12 * 60 * 1000);
    expect(capCampaignDeadline(null, now)).toBeNull();
  });

  it('restores the 30 minutes removed by the previous cap, up to 60 minutes remaining', () => {
    expect(migrateCampaignDeadline(now + 30 * 60 * 1000, now, true)).toBe(now + 60 * 60 * 1000);
    expect(migrateCampaignDeadline(now + 10 * 60 * 1000, now, true)).toBe(now + 40 * 60 * 1000);
  });

  it('does not add time to users who were not affected by the previous cap', () => {
    expect(migrateCampaignDeadline(now + 10 * 60 * 1000, now, false)).toBe(now + 10 * 60 * 1000);
    expect(migrateCampaignDeadline(null, now, true)).toBeNull();
  });
});
