import { describe, expect, it } from 'vitest';
import { chapters, levels } from '../../src/data/levels';
import { gameInstructions } from '../../src/data/instructions';

describe('full campaign catalogue', () => {
  it('contains fifty sequential, playable levels across five ten-level chapters', () => {
    expect(levels).toHaveLength(50);
    expect(levels.map(level => level.id)).toEqual(Array.from({ length: 50 }, (_, i) => i + 1));
    expect(levels.every(level => level.status === 'playable')).toBe(true);
    expect(chapters).toHaveLength(5);
    for (const chapter of chapters) {
      expect(levels.filter(level => level.chapter === chapter.id)).toHaveLength(10);
    }
  });

  it('provides instructions for every distinct game used in the campaign', () => {
    const gameIds = new Set(levels.map(level => level.gameId));
    for (const gameId of gameIds) {
      expect(gameInstructions[gameId], `Missing instructions for ${gameId}`).toBeDefined();
    }
  });

  it('keeps the requested final Chapter 2 ordering', () => {
    expect(levels.find(level => level.id === 18)?.gameId).toBe('count-the-cubes');
    expect(levels.find(level => level.id === 19)?.gameId).toBe('count-the-rectangles');
    expect(levels.find(level => level.id === 20)?.gameId).toBe('balance-mancala');
  });
});
