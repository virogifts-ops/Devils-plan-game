import { describe, expect, it } from 'vitest';
import { campaignFailureLifeCost, campaignFailureUsesCurrentLifeCount } from '../../src/engine/campaign-game-outcomes';

describe('campaign failure life deductions', () => {
  it('does not deduct a second life when the game charges per mistake', () => {
    for (const gameId of ['fragments-of-memory', 'higher-or-lower', 'prison-break']) {
      expect(campaignFailureLifeCost(gameId)).toBe(0);
      expect(campaignFailureUsesCurrentLifeCount(gameId)).toBe(true);
    }
  });

  it('charges one life for games that do not deduct lives during play', () => {
    for (const gameId of ['secret-code', 'count-the-cubes', 'devils-plan-finale']) {
      expect(campaignFailureLifeCost(gameId)).toBe(1);
      expect(campaignFailureUsesCurrentLifeCount(gameId)).toBe(false);
    }
  });
});
