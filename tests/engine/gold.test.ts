import { describe, expect, it } from 'vitest';
import { alcovePuzzle, allArrangements, clueHolds, conduitPuzzle, conduitSolved, rotate, shiftWord, sigilSequence, vaultWord } from '../../src/gold/trialPuzzles';
import { makeTapPatterns, SECRETS } from '../../src/gold/goldStore';

describe('Gilded Vault chambers', () => {
  it('generates distinct hidden tap recipes without one recipe triggering another early', () => {
    const contains = (whole: string[], part: string[]) =>
      part.length <= whole.length && whole.some((_, i) => whole.slice(i, i + part.length).join(',') === part.join(','));
    for (let run = 0; run < 100; run++) {
      const patterns = makeTapPatterns();
      expect(Object.keys(patterns)).toHaveLength(SECRETS.length);
      const recipes = Object.values(patterns);
      for (const recipe of recipes) expect(recipe.length).toBeGreaterThanOrEqual(2);
      for (const recipe of recipes) expect(recipe.length).toBeLessThanOrEqual(5);
      for (let i = 0; i < recipes.length; i++) for (let j = i + 1; j < recipes.length; j++) {
        expect(contains(recipes[i], recipes[j])).toBe(false);
        expect(contains(recipes[j], recipes[i])).toBe(false);
      }
      const nextCampaign = makeTapPatterns(recipes.map(recipe => recipe.join(',')));
      for (const recipe of Object.values(nextCampaign)) {
        expect(recipes.some(previous => previous.join(',') === recipe.join(','))).toBe(false);
      }
    }
  });

  it('sigil sequences have five steps with no immediate repeat', () => {
    for (let s = 0; s < 30; s++) { const q = sigilSequence(s); expect(q).toHaveLength(5); expect(q.every((v, i) => i === 0 || v !== q[i - 1])).toBe(true); }
  });
  it('alcove clues have exactly one solution', () => {
    const all = allArrangements();
    for (let s = 0; s < 30; s++) { const p = alcovePuzzle(s); const fits = all.filter(a => p.clues.every(c => clueHolds(c, a))); expect(fits).toEqual([p.solution]); }
  });
  it('conduits start scrambled, have a valid solution, and every tile can rotate back to it', () => {
    const signatures = new Set<string>();
    for (let s = 0; s < 300; s++) {
      const p = conduitPuzzle(s);
      expect(conduitSolved(p.solution)).toBe(true);
      expect(conduitSolved(p.start)).toBe(false);
      expect(p.start).toHaveLength(25);
      expect(p.start.every((tile, i) => [0, 1, 2, 3].some(turns => { let v = tile; for (let n = 0; n < turns; n++) v = rotate(v); return v === p.solution[i]; }))).toBe(true);
      signatures.add(p.solution.join(','));
    }
    expect(signatures.size).toBe(300);
  });
  it('vault fragments decode to an anagram of the word', () => {
    for (let s = 0; s < 30; s++) { const v = vaultWord(s); const back = v.fragments.map((f, i) => shiftWord(f, -(i + 1))).join(''); expect([...back].sort()).toEqual([...v.word].sort()); }
  });
});
