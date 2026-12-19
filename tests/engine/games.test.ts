import { describe, expect, it } from 'vitest';
import { fragmentsOfMemory } from '../../src/games/fragments-of-memory';
import { secretCode } from '../../src/games/secret-code';
import { colorLink } from '../../src/games/color-link';

describe('deterministic game generation', () => {
  it('generates the same memory board for the same seed', () => {
    expect(fragmentsOfMemory.generate(4101, { size: 4, previewMs: 5000 }))
      .toEqual(fragmentsOfMemory.generate(4101, { size: 4, previewMs: 5000 }));
  });

  it('generates the same secret code for the same seed', () => {
    expect(secretCode.generate(4104, { length: 3, maxGuesses: 8 }))
      .toEqual(secretCode.generate(4104, { length: 3, maxGuesses: 8 }));
  });

  it('generates the same Color Link endpoints for the same seed', () => {
    expect(colorLink.generate(4107, { size: 4 }))
      .toEqual(colorLink.generate(4107, { size: 4 }));
  });
});

describe('pure game reducers', () => {
  it('does not mutate the memory state when placing a fragment', () => {
    const state = fragmentsOfMemory.generate(4101, { size: 4, previewMs: 5000 });
    const playing = fragmentsOfMemory.reduce(state, { type: 'START', now: 1000 });
    const next = fragmentsOfMemory.reduce(playing, { type: 'PLACE', cell: 0, fragment: 2 });
    expect(playing.placements[0]).toBeNull();
    expect(next.placements[0]).toBe(2);
  });

  it('wins the code game only when every digit is correct', () => {
    const state = secretCode.generate(4104, { length: 3, maxGuesses: 8 });
    const won = secretCode.reduce(state, { type: 'GUESS', digits: state.secret });
    expect(secretCode.isWon(won)).toBe(true);
    expect(secretCode.isLost(won)).toBe(false);
  });

  it('rejects a non-adjacent Color Link path', () => {
    const state = colorLink.generate(4107, { size: 4 });
    const [start, end] = state.pairs[0];
    const invalid = colorLink.reduce(state, { type: 'SET_PATH', pair: 0, cells: [start, start, end] });
    expect(invalid.paths).toHaveLength(0);
  });
});