import { RING_MOVES, turnRings } from '../angel/puzzles';
import { mulberry32 } from '../engine/rng';

/** The Devil's version of the rings in Heaven's Gate: the wheels move exactly the same way, so what is learnt here carries over. */
export const WHEELS = ['SKULL', 'EYE', 'FLAME'];
export const RING_NAMES = ['OUTER', 'MIDDLE', 'INNER'];
export const SPARE_TURNS = 8;

/** Fewest wheel turns from the solved position to every other one, with the route back. */
function routes() {
  const found = new Map<string, { rings: number[]; counts: number[] }>([['0,0,0', { rings: [0, 0, 0], counts: [0, 0, 0] }]]);
  for (const from of found.values()) for (let m = 0; m < 3; m++) {
    // Walking backwards from home: undoing wheel m means that wheel must be pressed once more.
    const rings = from.rings.map((v, i) => (v - RING_MOVES[m][i] + 8) % 8);
    if (!found.has(rings.join())) found.set(rings.join(), { rings, counts: from.counts.map((c, i) => i === m ? c + 1 : c) });
  }
  return found;
}
const ROUTES = routes();
export const turnsNeeded = (rings: number[]) => ROUTES.get(rings.join())!.counts;

export function generateRings(seed: number) {
  const pool = [...ROUTES.values()].filter(r => { const n = r.counts[0] + r.counts[1] + r.counts[2]; return n >= 7 && n <= 9 && r.counts.every(c => c > 0) && r.rings.every(v => v !== 0); });
  const pick = pool[Math.floor(mulberry32(seed)() * pool.length)];
  return { start: pick.rings, limit: pick.counts.reduce((a, b) => a + b, 0) + SPARE_TURNS };
}
export { turnRings, RING_MOVES };
