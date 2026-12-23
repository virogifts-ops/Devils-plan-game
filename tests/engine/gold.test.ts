import { describe, expect, it } from 'vitest';
import { alcovePuzzle, allArrangements, clueHolds, conduitPuzzle, conduitSolved, rotate, shiftWord, sigilSequence, vaultWord } from '../../src/gold/trialPuzzles';

describe('Gilded Vault chambers', () => {
  it('sigil sequences have eight steps with no immediate repeat', () => {
    for (let s = 0; s < 30; s++) { const q = sigilSequence(s); expect(q).toHaveLength(8); expect(q.every((v, i) => i === 0 || v !== q[i - 1])).toBe(true); }
  });
  it('alcove clues have exactly one solution', () => {
    const all = allArrangements();
    for (let s = 0; s < 8; s++) { const p = alcovePuzzle(s); const fits = all.filter(a => p.clues.every(c => clueHolds(c, a))); expect(fits).toEqual([p.solution]); }
  });
  it('conduits start scrambled, have a valid solution, and every tile can rotate back to it', () => {
    const signatures = new Set<string>();
    for (let s = 0; s < 100; s++) {
      const p = conduitPuzzle(s);
      expect(conduitSolved(p.solution)).toBe(true);
      expect(conduitSolved(p.start)).toBe(false);
      expect(p.start).toHaveLength(25);
      expect(p.start.every((tile, i) => [0, 1, 2, 3].some(turns => { let v = tile; for (let n = 0; n < turns; n++) v = rotate(v); return v === p.solution[i]; }))).toBe(true);
      signatures.add(p.solution.join(','));
    }
    expect(signatures.size).toBe(100);
  });
  it('vault fragments decode to an anagram of the word', () => {
    for (let s = 0; s < 30; s++) { const v = vaultWord(s); const back = v.fragments.map((f, i) => shiftWord(f, -(i + 1))).join(''); expect([...back].sort()).toEqual([...v.word].sort()); }
  });
});
