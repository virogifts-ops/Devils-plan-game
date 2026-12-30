import { describe, expect, it } from 'vitest';
import { chapters, levels } from '../../src/data/levels';
import { gameInstructions } from '../../src/data/instructions';
import { NEW_CAMPAIGN_GAME_IDS, NEW_CAMPAIGN_GAME_LOSS_IDS, LEGACY_CAMPAIGN_GAME_IDS } from '../../src/engine/campaign-game-outcomes';
import { CAMPAIGN_TIME_SEC, capCampaignDeadline } from '../../src/engine/campaign-clock';

describe('full campaign catalogue', () => {
  it('contains fifty sequential, playable levels across five ten-level chapters', () => {
    expect(levels).toHaveLength(50);
    expect(levels.map(level => level.id).sort((a, b) => a - b)).toEqual(Array.from({ length: 50 }, (_, i) => i + 1));
    expect(levels.slice(5, 9).map(level => level.gameId)).toEqual(['divine-test', 'word-tower', 'scale-game', 'mini-sudoku']);
    expect(levels.every(level => level.status === 'playable')).toBe(true);
    expect(chapters).toHaveLength(5);
    for (const chapter of chapters) {
      expect(levels.filter(level => level.chapter === chapter.id)).toHaveLength(10);
    }
  });

  it('uses a 30-minute campaign clock and caps old deadlines without adding time', () => {
    expect(CAMPAIGN_TIME_SEC).toBe(30 * 60);
    expect(capCampaignDeadline(null, 1000)).toBeNull();
    expect(capCampaignDeadline(1000 + 10 * 60 * 1000, 1000)).toBe(1000 + 10 * 60 * 1000);
    expect(capCampaignDeadline(1000 + 90 * 60 * 1000, 1000)).toBe(1000 + 30 * 60 * 1000);
  });

  it('gives every campaign level a positive individual time limit', () => {
    expect(levels.every(level => Number.isFinite(level.timeLimitSec) && (level.timeLimitSec ?? 0) > 0)).toBe(true);
  });

  it('routes every campaign game through a declared renderer and result path', () => {
    const newIds = new Set<string>(NEW_CAMPAIGN_GAME_IDS);
    const legacyIds = new Set<string>(LEGACY_CAMPAIGN_GAME_IDS);
    const lossIds = new Set<string>(NEW_CAMPAIGN_GAME_LOSS_IDS);
    expect(newIds.size).toBe(NEW_CAMPAIGN_GAME_IDS.length);
    expect(legacyIds.size).toBe(LEGACY_CAMPAIGN_GAME_IDS.length);
    expect([...lossIds].every(id => newIds.has(id))).toBe(true);
    for (const level of levels) {
      expect(newIds.has(level.gameId) || legacyIds.has(level.gameId), `Unwired campaign game: ${level.gameId}`).toBe(true);
    }
    for (const id of ['the-heist', 'hexagon', 'blind-gomoku', 'montage']) {
      expect(lossIds.has(id), `Missing loss callback registration: ${id}`).toBe(true);
    }
  });

  it('provides instructions for every distinct game used in the campaign', () => {
    const gameIds = new Set(levels.map(level => level.gameId));
    for (const gameId of gameIds) {
      expect(gameInstructions[gameId], `Missing instructions for ${gameId}`).toBeDefined();
    }
  });

  it('keeps difficulty ratings valid and the campaign challenging overall', () => {
    const firstTwenty = levels.slice(0, 20).map(level => level.difficulty);
    expect(firstTwenty.every(score => score >= 1 && score <= 10)).toBe(true);
    expect(firstTwenty[19]).toBeGreaterThan(firstTwenty[13]);
  });

  it('keeps the requested campaign positions for Demon’s Eyes and Equation Pyramid', () => {
    expect(levels.findIndex(level => level.gameId === 'equation-pyramid')).toBe(11);
    expect(levels.findIndex(level => level.gameId === 'star-trail')).toBe(32);
    expect(levels.find(level => level.gameId === 'equation-pyramid')?.chapter).toBe(2);
    expect(levels.find(level => level.gameId === 'star-trail')?.chapter).toBe(4);
  });

  it('swaps The Impostor and The Death Room — Gauntlet without changing level slots', () => {
    expect(levels[23]?.gameId).toBe('colour-block-jam');
    expect(levels[24]?.gameId).toBe('turning-rings');
    expect(levels[29]?.id).toBe(30);
    expect(levels[29]?.gameId).toBe('impostor');
    expect(levels[39]?.id).toBe(40);
    expect(levels[39]?.gameId).toBe('death-room-gauntlet');
    expect(levels.find(level => level.gameId === 'impostor')?.chapter).toBe(3);
    expect(levels.find(level => level.gameId === 'death-room-gauntlet')?.chapter).toBe(4);
    expect(levels.filter(level => level.chapter === 3)).toHaveLength(10);
    expect(levels.filter(level => level.chapter === 4)).toHaveLength(10);
    expect(new Set(levels.map(level => level.id)).size).toBe(50);
    expect(new Set(levels.map(level => level.gameId)).size).toBe(50);
  });

  it('swaps Halloween Monster and Sigil Sequence level slots without changing their game implementations', () => {
    expect(levels.find(level => level.id === 32)?.gameId).toBe('halloween-monster');
    expect(levels.find(level => level.id === 32)?.name).toBe('Halloween Monster');
    expect(levels.find(level => level.id === 37)?.gameId).toBe('colour-conspiracy');
    expect(levels.find(level => level.id === 37)?.name).toBe('Sigil Sequence');
    expect(levels.find(level => level.gameId === 'halloween-monster')?.chapter).toBe(4);
    expect(levels.find(level => level.gameId === 'colour-conspiracy')?.chapter).toBe(4);
    expect(levels.filter(level => level.chapter === 4)).toHaveLength(10);
    expect(new Set(levels.map(level => level.id)).size).toBe(50);
    expect(new Set(levels.map(level => level.gameId)).size).toBe(50);
  });

  it('keeps the requested Chapter 3 ordering for Black Box and Domino Code', () => {
    expect(levels[20]?.gameId).toBe('domino-code');
    expect(levels[21]?.gameId).toBe('black-box');
  });

  it('keeps the requested final Chapter 2 ordering', () => {
    expect(levels.find(level => level.id === 19)?.gameId).toBe('zoo');
    expect(levels.find(level => level.id === 20)?.gameId).toBe('count-the-cubes');
    expect(levels[14]?.gameId).toBe('lights-out');
    expect(levels[16]?.gameId).toBe('count-the-rectangles');
    expect(levels.find(level => level.id === 18)?.gameId).toBe('the-heist');
  });
});
