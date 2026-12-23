import { mulberry32 } from '../engine/rng';

// Twelve orbs on the corners of an icosahedron, in six entangled twins that always sit opposite each other.
const P = (1 + Math.sqrt(5)) / 2;
export const VERTICES: Array<[number, number, number]> = [
  [0, 1, P], [0, -1, -P], [0, -1, P], [0, 1, -P],
  [1, P, 0], [-1, -P, 0], [-1, P, 0], [1, -P, 0],
  [P, 0, 1], [-P, 0, -1], [-P, 0, 1], [P, 0, -1],
];
export const opposite = (v: number) => v ^ 1;
const near = (a: number, b: number) => Math.abs(Math.hypot(...[0, 1, 2].map(i => VERTICES[a][i] - VERTICES[b][i])) - 2) < .01;
export const EDGES: Array<[number, number]> = VERTICES.flatMap((_, a) => VERTICES.map((__, b) => [a, b] as [number, number])).filter(([a, b]) => a < b && near(a, b));
export const linked = (a: number, b: number) => near(a, b);
/** One move per pair of opposite links. */
export const MOVES: Array<[number, number]> = EDGES.filter(([a, b], i) => !EDGES.slice(0, i).some(([c, d]) => (c === opposite(a) && d === opposite(b)) || (c === opposite(b) && d === opposite(a))));

/** state[corner] = orb (0-11); orb n belongs on corner n. Swapping a link also swaps the opposite link. */
export function applyMove(state: number[], a: number, b: number): number[] {
  const next = [...state];
  [next[a], next[b]] = [next[b], next[a]];
  [next[opposite(a)], next[opposite(b)]] = [next[opposite(b)], next[opposite(a)]];
  return next;
}
export const isAligned = (state: number[]) => state.every((orb, i) => orb === i);

/** Fewest moves from the solved state to every reachable state. */
function distances(limit: number): Map<string, { state: number[]; depth: number }> {
  const solved = VERTICES.map((_, i) => i);
  const seen = new Map([[solved.join(','), { state: solved, depth: 0 }]]);
  let frontier = [solved];
  for (let depth = 1; depth <= limit; depth++) {
    const next: number[][] = [];
    for (const s of frontier) for (const [a, b] of MOVES) {
      const t = applyMove(s, a, b); const k = t.join(',');
      if (!seen.has(k)) { seen.set(k, { state: t, depth }); next.push(t); }
    }
    frontier = next;
  }
  return seen;
}
export const SCRAMBLE_DEPTH = 5;
export const MOVE_LIMIT = 24;
export function generateEntanglement(seed: number): number[] {
  const r = mulberry32(seed);
  const hardest = [...distances(SCRAMBLE_DEPTH).values()].filter(v => v.depth === SCRAMBLE_DEPTH);
  return [...hardest[Math.floor(r() * hardest.length)].state];
}
