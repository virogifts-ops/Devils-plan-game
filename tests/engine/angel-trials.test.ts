import { describe, expect, it } from 'vitest';
import * as P from '../../src/angel/trials/puzzles';
import { ANGEL_TRIALS } from '../../src/angel/trials/catalogue';

const seeds = Array.from({ length: 10 }, (_, i) => (i + 1) * 7321);

describe("Angel's Plan trials", () => {
  it('has ten trials in rising difficulty', () => {
    expect(ANGEL_TRIALS).toHaveLength(10);
    expect(ANGEL_TRIALS.map(t => t.difficulty)).toEqual([...ANGEL_TRIALS.map(t => t.difficulty)].sort((a, b) => a - b));
  });
  it('pouring, gliding and sorting puzzles can be solved', () => {
    for (const s of seeds) {
      const c = P.generateChalices(s); expect(P.poursNeeded([c.caps[0], 0, 0], c.caps, c.target)).toBe(c.par);
      const d = P.generateDrift(s); expect(P.driftsNeeded(d.start, d.gate, new Set(d.clouds))).toBe(d.par);
      const v = P.generateVials(s); expect(P.decantsNeeded(v.vials)).toBe(v.par);
    }
  });
  it('the lantern pictures follow from their numbers', () => { for (const s of seeds) { const p = P.generateLanterns(s); expect(P.lineSolvable(p.rows, p.cols)).toBe(true); } });
  it('every deduction puzzle has exactly the one answer', () => {
    for (const s of seeds) {
      const t = P.generateTowers(s); expect(P.towerSolutions(t.clues)).toEqual([t.solution]);
      const l = P.generateLadder(s); expect(P.ladderSolutions(l.givens, l.signs)).toEqual([l.solution]);
      const w = P.generatePath(s); expect(P.pathSolutions(w.givens)).toEqual([w.solution]);
      const c = P.generateLight(s); expect(P.lightSolutions(c.room)).toEqual([c.solution]);
      const b = P.generateIsles(s); expect(P.bridgeSolutions(b.islands, b.spans, b.need)).toEqual([b.answer]);
    }
  });
});
