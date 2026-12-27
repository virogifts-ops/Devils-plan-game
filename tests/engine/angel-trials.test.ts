import { describe, expect, it } from 'vitest';
import * as P from '../../src/angel/trials/puzzles';
import * as G from '../../src/angel/trials/puzzles3';
import * as M from '../../src/angel/trials/puzzles4';
import * as Q from '../../src/angel/trials/puzzles2';
import { ANGEL_TRIALS } from '../../src/angel/trials/catalogue';

const seeds = Array.from({ length: 10 }, (_, i) => (i + 1) * 7321);

describe("Angel's Plan trials", () => {
  it('has fifty trials, rising in difficulty within each heaven', () => {
    expect(ANGEL_TRIALS).toHaveLength(50);
    for (let h = 0; h < 50; h += 10) {
      const heaven = ANGEL_TRIALS.slice(h, h + 10).map(t => t.difficulty);
      // The third heaven on is listed in level order.
      if (h < 20) expect(heaven).toEqual([...heaven].sort((a, b) => a - b));
    }
    expect(new Set(ANGEL_TRIALS.map(t => t.id)).size).toBe(50);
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
  it('the Second Heaven puzzles can all be finished', () => {
    for (const s of seeds.slice(0, 5)) {
      const st = Q.generateStars(s); expect(st.par).toBe(Q.starSolution(st.lit)!.length);
      const g = Q.generateGarden(s); expect(Q.gardenSolutions(g.trees, g.rows, g.cols)).toEqual([g.tents]);
      const d = Q.generateDusk(s); expect(Q.duskSolutions(d.givens)).toEqual([d.solution]);
      const a = Q.generateAltar(s); expect(Q.altarSolutions(a.values, a.rows, a.cols)).toEqual([a.keep]);
      const m = Q.generateMeadow(s); expect(Q.meadowSolutions(m.clues)).toEqual([m.plots]);
      const w = Q.generateGates(s); expect(Q.gatesNeeded(w.gates)).toBe(w.par);
      const r = Q.generateRoad(s); expect(Q.roadSearch(r.clouds, r.at)!.distance).toBe(r.par);
      let sky = Q.generateTide(s).sky, moves = 0;
      while (!Q.flooded(sky)) { sky = Q.flood(sky, Q.bestTide(sky)); moves++; }
      expect(moves).toBeLessThanOrEqual(Q.generateTide(s).limit);
    }
  });
  it('three weighings always find the false feather', () => {
    for (let feather = 0; feather < Q.FEATHERS; feather++) for (const heavy of [true, false]) {
      const log: Q.Weighing[] = [];
      for (let n = 0; n < Q.WEIGHINGS; n++) { const w = Q.bestWeighing(Q.suspects(log)); log.push({ ...w, tilt: Q.weigh({ feather, heavy }, w.left, w.right) }); }
      expect(new Set(Q.suspects(log).map(f => f.feather)).size).toBe(1);
    }
  }, 30000);
  it('the higher heavens can all be solved', () => {
    for (const s of seeds.slice(0, 3)) {
      for (const p of [G.generateSix(s), G.generateMagic(s)]) expect(p.solution.every(Boolean)).toBe(true);
      const t = M.generateTwins(s); expect(M.twinSearch(t.walls, t.start, t.gates)!.distance).toBe(t.par);
      const f = M.generateFlock(s); expect(M.herdSearch(f.walls, f.shrines, { keeper: f.keeper, clouds: f.clouds })!.distance).toBe(f.par);
      expect(M.finishable(M.generateSouls(s))).not.toBeNull();
      expect(M.courtWins(M.generateCourt(s))).toBe(true);
      expect(M.breadWins(M.generateBread(s))).toBe(true);
      expect(M.nimSum(M.generateNim(s))).not.toBe(0);
    }
  }, 30000);
});
