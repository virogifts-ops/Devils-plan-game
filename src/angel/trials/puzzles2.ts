// Pure generators and solvers for the Second Heaven. Every puzzle can be finished, and the
// deduction puzzles have exactly one answer.
import { mulberry32 } from '../../engine/rng';

type Rng = () => number;
const int = (r: Rng, n: number) => Math.floor(r() * n);
function shuffle<T>(r: Rng, list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = int(r, i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

// ── Relighting the Stars: each touch flips a star and its neighbours ────
export const STARS = 5;
export const starMask = (i: number) => {
  const x = i % STARS, y = Math.floor(i / STARS);
  return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].reduce((m, [dx, dy]) => {
    const a = x + dx, b = y + dy;
    return a >= 0 && b >= 0 && a < STARS && b < STARS ? m | (1 << (b * STARS + a)) : m;
  }, 0);
};
export const ALL_STARS = (1 << (STARS * STARS)) - 1;
/** The fewest touches that light everything, or null if these stars cannot all be lit. */
export function starSolution(lit: number): number[] | null {
  let best: number[] | null = null;
  for (let first = 0; first < 1 << STARS; first++) {
    let state = lit;
    const used: number[] = [];
    const touch = (i: number) => { state ^= starMask(i); used.push(i); };
    for (let x = 0; x < STARS; x++) if (first & (1 << x)) touch(x);
    for (let i = STARS; i < STARS * STARS; i++) if (!(state & (1 << (i - STARS)))) touch(i);
    if (state === ALL_STARS && (!best || used.length < best.length)) best = used;
  }
  return best;
}
export function generateStars(seed: number): { lit: number; par: number } {
  const r = mulberry32(seed);
  for (;;) {
    const lit = shuffle(r, range(STARS * STARS)).slice(0, 7 + int(r, 3)).reduce((s, i) => s ^ starMask(i), ALL_STARS);
    const par = starSolution(lit)!.length;
    if (par >= 6 && par <= 9) return { lit, par };
  }
}

// ── Tide of Light: flood the sky with one colour ────────────────────────
export const TIDE = 9;
export const TIDE_COLOURS = 5;
function region(sky: number[]): Set<number> {
  const seen = new Set([0]), queue = [0];
  for (let head = 0; head < queue.length; head++) {
    const i = queue[head], x = i % TIDE, y = Math.floor(i / TIDE);
    for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      const n = b * TIDE + a;
      if (a >= 0 && b >= 0 && a < TIDE && b < TIDE && !seen.has(n) && sky[n] === sky[0]) { seen.add(n); queue.push(n); }
    }
  }
  return seen;
}
export function flood(sky: number[], colour: number): number[] {
  const inside = region(sky);
  return sky.map((c, i) => inside.has(i) ? colour : c);
}
export const flooded = (sky: number[]) => sky.every(c => c === sky[0]);
/** The colour that grows the tide the most right now. */
export function bestTide(sky: number[]): number {
  let best = -1, size = -1;
  for (let c = 0; c < TIDE_COLOURS; c++) {
    if (c === sky[0]) continue;
    const next = flood(sky, c), grown = region(next).size;
    // A colour that finishes itself off is worth a little more.
    const score = grown * 100 + (sky.includes(c) && !next.some((v, i) => v === c && !region(next).has(i)) ? 1 : 0);
    if (score > size) { size = score; best = c; }
  }
  return best;
}
export function generateTide(seed: number): { sky: number[]; limit: number } {
  const r = mulberry32(seed);
  const sky = range(TIDE * TIDE).map(() => int(r, TIDE_COLOURS));
  let state = sky, moves = 0;
  while (!flooded(state)) { state = flood(state, bestTide(state)); moves++; }
  return { sky, limit: moves + 1 };
}

// ── Song of the Seraph: repeat a growing song ───────────────────────────
export const BELLS = 6;
export const SONG_ROUNDS = [4, 6, 8];
export function generateSong(seed: number): number[] {
  const r = mulberry32(seed);
  const song = [int(r, BELLS)];
  while (song.length < SONG_ROUNDS[SONG_ROUNDS.length - 1]) song.push((song[song.length - 1] + 1 + int(r, BELLS - 1)) % BELLS);
  return song;
}

// ── Gardens of Rest: one tent beside every tree ─────────────────────────
export const GARDEN = 7;
const TENTS = 10;
const orth = (i: number) => {
  const x = i % GARDEN, y = Math.floor(i / GARDEN);
  return [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < GARDEN && b < GARDEN).map(([a, b]) => b * GARDEN + a);
};
const crowds = (a: number, b: number) => Math.abs(a % GARDEN - b % GARDEN) <= 1 && Math.abs(Math.floor(a / GARDEN) - Math.floor(b / GARDEN)) <= 1;
export type Garden = { trees: number[]; rows: number[]; cols: number[]; tents: number[] };
export function gardenSolutions(trees: number[], rows: number[], cols: number[], limit = 2, budget = 100000): number[][] {
  const found = new Map<string, number[]>();
  const row = [...rows], col = [...cols], tents: number[] = [];
  let steps = 0;
  const open = (c: number) => !trees.includes(c) && row[Math.floor(c / GARDEN)] > 0 && col[c % GARDEN] > 0 && !tents.some(t => crowds(t, c));
  const go = (waiting: number[]) => {
    if (found.size >= limit || ++steps > budget) return;
    if (!waiting.length) { const key = [...tents].sort((a, b) => a - b); found.set(key.join(), key); return; }
    // The tree with the fewest places left goes first.
    let pick = 0, options: number[] | null = null;
    waiting.forEach((t, i) => { const o = orth(t).filter(open); if (!options || o.length < options.length) { options = o; pick = i; } });
    const rest = waiting.filter((_, i) => i !== pick);
    for (const c of options!) {
      tents.push(c); row[Math.floor(c / GARDEN)]--; col[c % GARDEN]--;
      go(rest);
      tents.pop(); row[Math.floor(c / GARDEN)]++; col[c % GARDEN]++;
    }
  };
  go(trees);
  return steps > budget ? [] : [...found.values()];
}
export function generateGarden(seed: number): Garden {
  const r = mulberry32(seed);
  for (let tries = 0; tries < 4000; tries++) {
    const tents: number[] = [], trees: number[] = [];
    for (const c of shuffle(r, range(GARDEN * GARDEN))) {
      if (tents.length === TENTS) break;
      if (trees.includes(c) || tents.some(t => crowds(t, c))) continue;
      const spot = shuffle(r, orth(c)).find(s => !trees.includes(s) && !tents.includes(s));
      if (spot === undefined) continue;
      tents.push(c); trees.push(spot);
    }
    if (tents.length < TENTS) continue;
    const rows = range(GARDEN).map(y => tents.filter(t => Math.floor(t / GARDEN) === y).length);
    const cols = range(GARDEN).map(x => tents.filter(t => t % GARDEN === x).length);
    const found = gardenSolutions(trees, rows, cols);
    if (found.length === 1) return { trees, rows, cols, tents: found[0] };
  }
  return generateGarden(seed + 7919);
}

// ── Day and Night: suns and moons in balance ────────────────────────────
export const DUSK = 6;
const DUSK_ROWS = range(1 << DUSK).map(m => range(DUSK).map(i => (m >> i) & 1 ? 2 : 1))
  .filter(l => l.filter(v => v === 1).length === DUSK / 2 && !l.some((v, i) => v === l[i + 1] && v === l[i + 2]));
export function duskSolutions(givens: number[], limit = 2): number[][] {
  const out: number[][] = [], rows: number[][] = [];
  const go = () => {
    if (out.length >= limit) return;
    const y = rows.length;
    if (y === DUSK) {
      const columns = range(DUSK).map(x => rows.map(l => l[x]).join(''));
      if (new Set(columns).size === DUSK) out.push(rows.flat());
      return;
    }
    for (const line of DUSK_ROWS) {
      if (line.some((v, x) => givens[y * DUSK + x] && givens[y * DUSK + x] !== v) || rows.some(o => o.join() === line.join())) continue;
      const fits = line.every((v, x) => {
        const above = rows.filter(o => o[x] === v).length;
        return above < DUSK / 2 && !(y >= 2 && rows[y - 1][x] === v && rows[y - 2][x] === v);
      });
      if (!fits) continue;
      rows.push(line); go(); rows.pop();
    }
  };
  go();
  return out;
}
export function generateDusk(seed: number): { solution: number[]; givens: number[] } {
  const r = mulberry32(seed);
  const all = duskSolutions(Array<number>(DUSK * DUSK).fill(0), 20000);
  const solution = all[int(r, all.length)];
  const givens = [...solution];
  for (const i of shuffle(r, range(DUSK * DUSK))) {
    givens[i] = 0;
    if (duskSolutions(givens).length !== 1) givens[i] = solution[i];
  }
  return { solution, givens };
}

// ── The Offerings: strike numbers until every line adds up ──────────────
export const ALTAR = 5;
export type Altar = { values: number[]; rows: number[]; cols: number[]; keep: boolean[] };
export function altarSolutions(values: number[], rows: number[], cols: number[], limit = 2): boolean[][] {
  const choices = range(ALTAR).map(y => range(1 << ALTAR).filter(m => range(ALTAR).reduce((s, x) => s + ((m >> x) & 1 ? values[y * ALTAR + x] : 0), 0) === rows[y]));
  const out: boolean[][] = [], picked: number[] = [];
  const go = (sums: number[]) => {
    if (out.length >= limit) return;
    const y = picked.length;
    if (y === ALTAR) { if (sums.every((s, x) => s === cols[x])) out.push(picked.flatMap(m => range(ALTAR).map(x => !!((m >> x) & 1)))); return; }
    for (const m of choices[y]) {
      const next = sums.map((s, x) => s + ((m >> x) & 1 ? values[y * ALTAR + x] : 0));
      if (next.some((s, x) => s > cols[x])) continue;
      picked.push(m); go(next); picked.pop();
    }
  };
  go(Array<number>(ALTAR).fill(0));
  return out;
}
export function generateAltar(seed: number): Altar {
  const r = mulberry32(seed);
  for (;;) {
    const values = range(ALTAR * ALTAR).map(() => 1 + int(r, 9));
    const keep = values.map(() => r() < 0.55);
    const rows = range(ALTAR).map(y => range(ALTAR).reduce((s, x) => s + (keep[y * ALTAR + x] ? values[y * ALTAR + x] : 0), 0));
    const cols = range(ALTAR).map(x => range(ALTAR).reduce((s, y) => s + (keep[y * ALTAR + x] ? values[y * ALTAR + x] : 0), 0));
    if (rows.every(Boolean) && cols.every(Boolean) && altarSolutions(values, rows, cols).length === 1) return { values, rows, cols, keep };
  }
}

// ── Gates of Harmony: the sliding gates ─────────────────────────────────
const SOLVED_GATES = [1, 2, 3, 4, 5, 6, 7, 8, 0];
const gateKey = (g: number[]) => g.reduce((n, v) => n * 9 + v, 0);
export function gateMoves(g: number[]): number[] {
  const gap = g.indexOf(0), x = gap % 3, y = Math.floor(gap / 3);
  return [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < 3 && b < 3).map(([a, b]) => b * 3 + a);
}
export function slideGate(g: number[], at: number): number[] {
  const next = [...g], gap = g.indexOf(0);
  next[gap] = g[at]; next[at] = 0;
  return next;
}
let gateMap: { far: Map<number, number>; states: number[][] } | null = null;
/** Every reachable arrangement and its distance from solved, worked out once. */
function gates() {
  if (gateMap) return gateMap;
  const far = new Map([[gateKey(SOLVED_GATES), 0]]), states = [SOLVED_GATES];
  for (let head = 0; head < states.length; head++) {
    const g = states[head], d = far.get(gateKey(g))!;
    for (const at of gateMoves(g)) {
      const next = slideGate(g, at), k = gateKey(next);
      if (!far.has(k)) { far.set(k, d + 1); states.push(next); }
    }
  }
  return gateMap = { far, states };
}
export const gatesNeeded = (g: number[]) => gates().far.get(gateKey(g))!;
export const nextGate = (g: number[]) => gateMoves(g).find(at => gatesNeeded(slideGate(g, at)) < gatesNeeded(g))!;
export const gatesSolved = (g: number[]) => g.join() === SOLVED_GATES.join();
export function generateGates(seed: number): { gates: number[]; par: number } {
  const r = mulberry32(seed);
  const { states } = gates();
  for (;;) {
    const g = states[int(r, states.length)], par = gatesNeeded(g);
    if (par >= 16 && par <= 20) return { gates: g, par };
  }
}

// ── Fields of Elysium: divide the meadow into rectangles ────────────────
export const MEADOW = 7;
export type Plot = { x: number; y: number; w: number; h: number };
export const plotCells = (p: Plot) => range(p.w * p.h).map(i => (p.y + Math.floor(i / p.w)) * MEADOW + p.x + i % p.w);
export function meadowSolutions(clues: number[], limit = 2, budget = 100000): Plot[][] {
  const options: Array<{ plot: Plot; cells: number[] }> = [];
  clues.forEach((size, at) => {
    if (!size) return;
    for (let w = 1; w <= MEADOW; w++) {
      const h = size / w;
      if (!Number.isInteger(h) || h > MEADOW) continue;
      for (let y = 0; y + h <= MEADOW; y++) for (let x = 0; x + w <= MEADOW; x++) {
        const plot = { x, y, w, h }, cells = plotCells(plot);
        if (cells.includes(at) && cells.every(c => c === at || !clues[c])) options.push({ plot, cells });
      }
    }
  });
  const at = range(MEADOW * MEADOW).map(c => options.filter(o => o.cells.includes(c)));
  const covered = Array<boolean>(MEADOW * MEADOW).fill(false), chosen: Plot[] = [], out: Plot[][] = [];
  let steps = 0;
  const go = () => {
    if (out.length >= limit || ++steps > budget) return;
    let best: Array<{ plot: Plot; cells: number[] }> | null = null;
    for (let c = 0; c < covered.length; c++) {
      if (covered[c]) continue;
      const ways = at[c].filter(o => o.cells.every(n => !covered[n]));
      if (!best || ways.length < best.length) best = ways;
      if (!ways.length) break;
    }
    if (!best) { out.push([...chosen]); return; }
    for (const o of best) {
      o.cells.forEach(c => { covered[c] = true; }); chosen.push(o.plot);
      go();
      o.cells.forEach(c => { covered[c] = false; }); chosen.pop();
    }
  };
  go();
  return steps > budget ? [] : out;
}
export function generateMeadow(seed: number): { clues: number[]; plots: Plot[] } {
  const r = mulberry32(seed);
  for (let tries = 0; tries < 6000; tries++) {
    const plots: Plot[] = [];
    const cut = (p: Plot) => {
      const area = p.w * p.h;
      // Keep cutting while the piece is large; sometimes cut a middling one too.
      const across = [p.w >= 2 ? range(p.w - 1).map(i => i + 1).filter(i => i * p.h >= 2 && (p.w - i) * p.h >= 2) : [], p.h >= 2 ? range(p.h - 1).map(i => i + 1).filter(i => i * p.w >= 2 && (p.h - i) * p.w >= 2) : []];
      if (area <= 8 && (area < 5 || r() < 0.65) || !across[0].length && !across[1].length) { plots.push(p); return; }
      const vertical = across[0].length && (!across[1].length || r() < p.w / (p.w + p.h));
      const list = across[vertical ? 0 : 1], k = list[int(r, list.length)];
      cut(vertical ? { ...p, w: k } : { ...p, h: k });
      cut(vertical ? { ...p, x: p.x + k, w: p.w - k } : { ...p, y: p.y + k, h: p.h - k });
    };
    cut({ x: 0, y: 0, w: MEADOW, h: MEADOW });
    if (plots.some(p => p.w * p.h > 8)) continue;
    const clues = Array<number>(MEADOW * MEADOW).fill(0);
    for (const p of plots) { const cells = plotCells(p); clues[cells[int(r, cells.length)]] = p.w * p.h; }
    const found = meadowSolutions(clues);
    if (found.length === 1) return { clues, plots: found[0] };
  }
  return generateMeadow(seed + 7919);
}

// ── The False Feather: one weighs wrong, three weighings to find it ─────
export const FEATHERS = 9;
export const WEIGHINGS = 3;
export type Weighing = { left: number[]; right: number[]; tilt: -1 | 0 | 1 };
export type False = { feather: number; heavy: boolean };
export function weigh(truth: False, left: number[], right: number[]): -1 | 0 | 1 {
  const side = left.includes(truth.feather) ? -1 : right.includes(truth.feather) ? 1 : 0;
  return (side * (truth.heavy ? 1 : -1) || 0) as -1 | 0 | 1;
}
export const generateFeather = (seed: number): False => { const r = mulberry32(seed); return { feather: int(r, FEATHERS), heavy: r() < 0.5 }; };
export const suspects = (log: Weighing[], cleared: number[] = []): False[] =>
  range(FEATHERS).flatMap(feather => [true, false].map(heavy => ({ feather, heavy })))
    .filter(f => !cleared.includes(f.feather) && log.every(w => weigh(f, w.left, w.right) === w.tilt));
/** The weighing that leaves the fewest possibilities in the worst case. */
export function bestWeighing(open: False[]): { left: number[]; right: number[] } {
  let best = { left: [0], right: [1] }, worst = Infinity;
  for (let code = 0; code < 3 ** FEATHERS; code++) {
    const left: number[] = [], right: number[] = [];
    for (let i = 0, n = code; i < FEATHERS; i++, n = Math.floor(n / 3)) if (n % 3 === 1) left.push(i); else if (n % 3 === 2) right.push(i);
    if (!left.length || left.length !== right.length) continue;
    const groups = [0, 0, 0];
    for (const f of open) groups[weigh(f, left, right) + 1]++;
    const most = Math.max(...groups);
    if (most < worst) { worst = most; best = { left, right }; }
  }
  return best;
}

// ── The Chariot: slide the clouds to open the road ──────────────────────
export const ROAD = 6;
export const EXIT_ROW = 2;
export type Cloud = { across: boolean; line: number; length: number };
/** Each cloud slides along its own line; `at` holds how far along each one sits. Cloud 0 is the chariot. */
export type Road = { clouds: Cloud[]; at: number[]; par: number };
export const cloudCells = (c: Cloud, at: number) => range(c.length).map(i => c.across ? c.line * ROAD + at + i : (at + i) * ROAD + c.line);
export const chariotFree = (at: number[]) => at[0] === ROAD - 2;
export function roadMoves(clouds: Cloud[], at: number[]): Array<[number, number]> {
  const full = new Set(clouds.flatMap((c, i) => cloudCells(c, at[i])));
  const out: Array<[number, number]> = [];
  clouds.forEach((c, i) => {
    for (const step of [-1, 1]) for (let to = at[i] + step; to >= 0 && to + c.length <= ROAD; to += step) {
      const lead = step < 0 ? to : to + c.length - 1;
      if (full.has(c.across ? c.line * ROAD + lead : lead * ROAD + c.line)) break;
      out.push([i, to]);
    }
  });
  return out;
}
const moved = (at: number[], [i, to]: [number, number]) => at.map((v, n) => n === i ? to : v);
/** The first slide on a shortest way out, with how many slides that way takes. */
export function roadSearch(clouds: Cloud[], from: number[], limit = 100000): { move: [number, number]; distance: number } | null {
  const seen = new Set([from.join('')]);
  let layer: Array<{ at: number[]; first: [number, number] | null }> = [{ at: from, first: null }];
  for (let distance = 1; layer.length && seen.size < limit; distance++) {
    const next: typeof layer = [];
    for (const { at, first } of layer) for (const move of roadMoves(clouds, at)) {
      const to = moved(at, move), k = to.join('');
      if (seen.has(k)) continue;
      if (chariotFree(to)) return { move: first ?? move, distance };
      seen.add(k); next.push({ at: to, first: first ?? move });
    }
    layer = next;
  }
  return null;
}
/** Seeds checked in advance to build quickly, so the trial opens without a pause on a phone. */
const ROAD_SEEDS = [13, 33, 51, 55, 57, 64, 74, 116, 118, 123, 128, 141, 148, 166, 167, 175, 181, 187, 200, 219, 225, 235, 237, 248, 256, 273, 279, 282, 284, 288];
export const generateRoad = (seed: number): Road => buildRoad(ROAD_SEEDS[seed % ROAD_SEEDS.length]);
function buildRoad(seed: number): Road {
  const r = mulberry32(seed);
  for (let tries = 0; tries < 2000; tries++) {
    const clouds: Cloud[] = [{ across: true, line: EXIT_ROW, length: 2 }], at = [ROAD - 2];
    const full = new Set(cloudCells(clouds[0], at[0]));
    for (let n = 0; n < 200 && clouds.length < 11; n++) {
      const across = r() < 0.45, length = r() < 0.75 ? 2 : 3;
      const cloud = { across, line: int(r, ROAD), length }, start = int(r, ROAD - length + 1);
      if (across && cloud.line === EXIT_ROW) continue;
      const cells = cloudCells(cloud, start);
      if (cells.some(c => full.has(c))) continue;
      cells.forEach(c => full.add(c)); clouds.push(cloud); at.push(start);
    }
    // Walk every position reachable from the finished road, then measure each one's distance out.
    const states = [at], index = new Map([[at.join(''), 0]]), links: number[][] = [];
    for (let head = 0; head < states.length && states.length < 9000; head++) {
      links[head] = roadMoves(clouds, states[head]).map(move => {
        const to = moved(states[head], move), k = to.join('');
        let n = index.get(k);
        if (n === undefined) { n = states.length; index.set(k, n); states.push(to); }
        return n;
      });
    }
    if (links.length !== states.length) continue;
    const far: number[] = states.map(s => chariotFree(s) ? 0 : -1);
    const queue = far.map((d, i) => d === 0 ? i : -1).filter(i => i >= 0);
    for (let head = 0; head < queue.length; head++) for (const n of links[queue[head]]) if (far[n] < 0) { far[n] = far[queue[head]] + 1; queue.push(n); }
    const good = far.map((d, i) => d >= 10 && d <= 15 ? i : -1).filter(i => i >= 0);
    if (good.length) { const i = good[int(r, good.length)]; return { clouds, at: states[i], par: far[i] }; }
  }
  return buildRoad(seed + 7919);
}
