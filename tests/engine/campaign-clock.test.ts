import { describe, expect, it } from 'vitest';
import { CAMPAIGN_TIME_SEC, capCampaignDeadline, restoredPausedAt } from '../../src/engine/campaign-clock';

describe('campaign clock rules', () => {
  const now = 1_800_000_000_000;

  it('uses a 30-minute campaign duration', () => {
    expect(CAMPAIGN_TIME_SEC).toBe(30 * 60);
  });

  it('caps a deadline at 30 minutes without changing shorter deadlines', () => {
    expect(capCampaignDeadline(now + 90 * 60 * 1000, now)).toBe(now + 30 * 60 * 1000);
    expect(capCampaignDeadline(now + 12 * 60 * 1000, now)).toBe(now + 12 * 60 * 1000);
    expect(capCampaignDeadline(null, now)).toBeNull();
  });
});

describe('restoring the pause state', () => {
  it('ignores a stale database pause stamp when the browser copy says the clock is running', () => {
    expect(restoredPausedAt({ campaignDeadline: 5000, campaignPausedAt: null }, { campaignPausedAt: 1000 })).toBeNull();
  });
  it('keeps the browser copy pause stamp', () => {
    expect(restoredPausedAt({ campaignDeadline: 5000, campaignPausedAt: 2000 }, { campaignPausedAt: 1000 })).toBe(2000);
  });
  it('uses the database copy when the browser copy has no clock', () => {
    expect(restoredPausedAt({ campaignDeadline: null }, { campaignPausedAt: 1000 })).toBe(1000);
  });
});
