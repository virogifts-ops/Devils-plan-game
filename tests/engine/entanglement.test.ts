import { describe, expect, it } from 'vitest';
import { EDGES, MOVES, applyMove, generateEntanglement, isAligned, opposite } from '../../src/games/entanglementPuzzle';

describe('3D Entanglement', () => {
  it('is an icosahedron with fifteen paired moves', () => { expect(EDGES).toHaveLength(30); expect(MOVES).toHaveLength(15); });
  it('seeded scrambles are reproducible, unsolved and keep twins opposite', () => {
    for (let seed = 1; seed <= 6; seed++) {
      const s = generateEntanglement(seed);
      expect(generateEntanglement(seed)).toEqual(s);
      expect(isAligned(s)).toBe(false);
      expect([...s].sort((a, b) => a - b)).toEqual(Array.from({ length: 12 }, (_, i) => i));
      s.forEach((orb, i) => expect(s[opposite(i)]).toBe(orb ^ 1));
    }
  });
  it('a move is its own undo', () => { const s = generateEntanglement(9); const [a, b] = MOVES[3]; expect(applyMove(applyMove(s, a, b), a, b)).toEqual(s); });
});
