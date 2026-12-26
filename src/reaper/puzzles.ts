// The Grim Reaper's two puzzles. Both are generated from a seed and always solvable.
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const shuffle = <T,>(list: T[], r: () => number) => {
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
};

// ── The soul's path: turn the stones until the light runs from the soul to the door ──
export const SIDE = 5;
export const [N, E, S, W] = [1, 2, 4, 8];
export const turn = (tile: number) => ((tile << 1) | (tile >> 3)) & 15;
const opposite = (d: number) => turn(turn(d));
const step = (cell: number, d: number) => {
  const row = Math.floor(cell / SIDE) + (d === S ? 1 : d === N ? -1 : 0), col = cell % SIDE + (d === E ? 1 : d === W ? -1 : 0);
  return row < 0 || col < 0 || row >= SIDE || col >= SIDE ? -1 : row * SIDE + col;
};

/** The light enters the first stone from the left and must leave the last stone to the right. */
export function trace(tiles: number[]): { lit: number[]; done: boolean } {
  const lit: number[] = [];
  let cell = 0, from = W;
  while (cell >= 0 && !lit.includes(cell) && tiles[cell] & from) {
    lit.push(cell);
    const out = tiles[cell] & ~from;
    if (cell === SIDE * SIDE - 1 && out === E) return { lit, done: true };
    cell = step(cell, out);
    from = opposite(out);
  }
  return { lit, done: false };
}

export function generatePath(seed: number): { tiles: number[]; solution: number[] } {
  const r = rng(seed), goal = SIDE * SIDE - 1;
  let route: number[] = [];
  const walk = (cell: number, seen: number[]): boolean => {
    if (cell === goal) { route = seen; return seen.length >= 13; }
    return shuffle([N, E, S, W], r).some(d => { const next = step(cell, d); return next >= 0 && !seen.includes(next) && walk(next, [...seen, next]); });
  };
  walk(0, [0]);
  const towards = (a: number, b: number) => [N, E, S, W].find(d => step(a, d) === b)!;
  const solution = Array.from({ length: SIDE * SIDE }, (_, cell) => {
    const i = route.indexOf(cell);
    if (i < 0) return r() < .5 ? N | S : N | E;
    return (i ? towards(cell, route[i - 1]) : W) | (i < route.length - 1 ? towards(cell, route[i + 1]) : E);
  });
  const tiles = solution.map(t => { let v = t; for (let k = Math.floor(r() * 4); k > 0; k--) v = turn(v); return v; });
  if (trace(tiles).done) tiles[0] = turn(tiles[0]);
  return { tiles, solution };
}

// ── The graves: the soul lies in one, and a known number of headstones tell the truth ──
export const GRAVES = 5;
export const TRUTHS = 2;
const NUMERALS = ['I', 'II', 'III', 'IV', 'V'];
type Claim = { text: string; holds: (soul: number) => boolean };

function claims(me: number): Claim[] {
  const all: Claim[] = [
    { text: 'The soul lies beneath me.', holds: s => s === me },
    { text: 'The soul does not lie beneath me.', holds: s => s !== me },
    { text: 'The soul lies in an even-numbered grave.', holds: s => s % 2 === 1 },
    { text: 'The soul lies in an odd-numbered grave.', holds: s => s % 2 === 0 },
  ];
  NUMERALS.forEach((n, g) => {
    if (g === me) return;
    all.push({ text: `The soul lies in grave ${n}.`, holds: s => s === g });
    all.push({ text: `The soul is not in grave ${n}.`, holds: s => s !== g });
    all.push({ text: `The soul lies right beside grave ${n}.`, holds: s => Math.abs(s - g) === 1 });
  });
  if (me > 0 && me < GRAVES - 1) {
    all.push({ text: 'The soul lies somewhere to my left.', holds: s => s < me });
    all.push({ text: 'The soul lies somewhere to my right.', holds: s => s > me });
  }
  return all;
}

export function generateGraves(seed: number): { stones: string[]; answer: number; truths: boolean[] } {
  const r = rng(seed);
  for (;;) {
    const stones = Array.from({ length: GRAVES }, (_, i) => { const options = claims(i); return options[Math.floor(r() * options.length)]; });
    if (new Set(stones.map(s => s.text)).size < GRAVES) continue;
    const fits = [0, 1, 2, 3, 4].filter(soul => stones.filter(s => s.holds(soul)).length === TRUTHS);
    if (fits.length === 1) return { stones: stones.map(s => s.text), answer: fits[0], truths: stones.map(s => s.holds(fits[0])) };
  }
}
