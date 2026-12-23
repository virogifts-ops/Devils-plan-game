import { describe, expect, it } from 'vitest';
import { heistFailureReason } from '../../src/games/heist-rules';

describe('The Heist failure conditions', () => {
  it('fails immediately on the third alarm', () => {
    expect(heistFailureReason(3, 12, 40)).toBe('alarms');
  });
  it('fails when the move limit is reached even if the player was just caught', () => {
    expect(heistFailureReason(1, 40, 40)).toBe('moves');
    expect(heistFailureReason(2, 34, 34)).toBe('moves');
  });
  it('allows another route while alarms and moves remain', () => {
    expect(heistFailureReason(1, 39, 40)).toBeNull();
  });
});
