/** A smaller version of the first seal of Heaven's Gate: trace every thread exactly once. */
export type Sky = { stars: Array<[number, number]>; threads: Array<[number, number]> };
export const CHANCES = 3;

const HEX: Array<[number, number]> = [[50, 10], [85, 30], [85, 70], [50, 90], [15, 70], [15, 30]];
const RING: Array<[number, number]> = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]];
export const SKIES: Sky[] = [
  { stars: [[22, 42], [78, 42], [78, 90], [22, 90], [50, 10]], threads: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [0, 4], [1, 4]] },
  { stars: HEX, threads: [...RING, [0, 2], [2, 4], [0, 3]] },
  { stars: [[15, 25], [50, 25], [85, 25], [15, 75], [50, 75], [85, 75]], threads: [[0, 1], [1, 2], [2, 5], [5, 4], [4, 3], [3, 0], [1, 4], [0, 4], [1, 5]] },
  { stars: HEX, threads: [...RING, [1, 5], [1, 3], [2, 5]] },
];
export const skyFor = (seed: number) => SKIES[(seed >>> 0) % SKIES.length];
export const threadBetween = (sky: Sky, a: number, b: number) => sky.threads.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a));
export const usedThreads = (sky: Sky, trail: number[]) => new Set(trail.slice(1).map((v, i) => threadBetween(sky, trail[i], v)));
export const movesFrom = (sky: Sky, trail: number[]) => {
  const used = usedThreads(sky, trail), here = trail[trail.length - 1];
  return sky.stars.map((_, n) => n).filter(n => { const t = threadBetween(sky, here, n); return t >= 0 && !used.has(t); });
};
/** The whole trail if it can still be finished, otherwise null. */
export function finishTrail(sky: Sky, trail: number[]): number[] | null {
  if (!trail.length) {
    for (let s = 0; s < sky.stars.length; s++) { const done = finishTrail(sky, [s]); if (done) return done; }
    return null;
  }
  if (trail.length === sky.threads.length + 1) return trail;
  for (const n of movesFrom(sky, trail)) { const done = finishTrail(sky, [...trail, n]); if (done) return done; }
  return null;
}
