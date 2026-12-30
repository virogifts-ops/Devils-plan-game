// Pure generators and solvers for the Angel's Plan trials. Every puzzle produced here is solvable,
// and the deduction puzzles have exactly one answer.
import { mulberry32 } from '../../engine/rng';

type Rng = () => number;
const int = (r: Rng, n: number) => Math.floor(r() * n);
function shuffle<T>(r: Rng, list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = int(r, i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** Breadth-first search returning the fewest moves to every reachable state. */
function explore<S>(start: S, key: (s: S) => string, next: (s: S) => S[], done?: (s: S) => boolean, limit = 200000) {
  const seen = new Map<string, number>([[key(start), 0]]);
  const queue: S[] = [start];
  for (let head = 0; head < queue.length && seen.size < limit; head++) {
    const s = queue[head], d = seen.get(key(s))!;
    if (done?.(s)) return { distance: d, states: queue };
    for (const n of next(s)) { const k = key(n); if (!seen.has(k)) { seen.set(k, d + 1); queue.push(n); } }
  }
  return { distance: -1, states: queue };
}

// ── Chalices of Light: measure an exact amount by pouring ───────────────
export type Chalices = { caps: number[]; target: number; par: number };
export function pour(levels: number[], caps: number[], from: number, to: number): number[] {
  const amount = from === to ? 0 : Math.min(levels[from], caps[to] - levels[to]);
  return levels.map((v, i) => i === from ? v - amount : i === to ? v + amount : v);
}
const POURS: Array<[number, number]> = [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]];
export function poursNeeded(levels: number[], caps: number[], target: number): number {
  return explore(levels, s => s.join(), s => POURS.map(([a, b]) => pour(s, caps, a, b)), s => s.includes(target)).distance;
}
export function generateChalices(seed: number): Chalices {
  const r = mulberry32(seed);
  const choices: Chalices[] = [];
  for (const caps of [[8, 5, 3], [10, 7, 3], [9, 7, 4], [11, 8, 5], [12, 7, 5]]) {
    for (let target = 1; target < caps[0]; target++) {
      const par = poursNeeded([caps[0], 0, 0], caps, target);
      if (par >= 4 && par <= 6) choices.push({ caps, target, par });
    }
  }
  return choices[int(r, choices.length)];
}

// ── The Drifting Halo: it glides until a cloud or the edge stops it ─────
export const DRIFT = 7;
export const DIRECTIONS: Array<[number, number]> = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export function drift(at: number, dir: number, clouds: Set<number>): number {
  const [dx, dy] = DIRECTIONS[dir];
  let x = at % DRIFT, y = Math.floor(at / DRIFT);
  for (;;) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= DRIFT || ny >= DRIFT || clouds.has(ny * DRIFT + nx)) return y * DRIFT + x;
    x = nx; y = ny;
  }
}
export function driftsNeeded(at: number, gate: number, clouds: Set<number>): number {
  return explore(at, String, s => [0, 1, 2, 3].map(d => drift(s, d, clouds)), s => s === gate).distance;
}
export function generateDrift(seed: number): { start: number; gate: number; clouds: number[]; par: number } {
  const r = mulberry32(seed);
  for (;;) {
    const cells = shuffle(r, Array.from({ length: DRIFT * DRIFT }, (_, i) => i));
    const [start, gate, ...rest] = cells;
    const clouds = rest.slice(0, 9);
    const par = driftsNeeded(start, gate, new Set(clouds));
    if (par >= 5 && par <= 7) return { start, gate, clouds, par };
  }
}

// ── Lanterns of Dawn: a picture-logic grid solved from its edge numbers ─
export const LANTERNS = 6;
export function runs(line: boolean[]): number[] {
  const out: number[] = [];
  let n = 0;
  for (const v of line) { if (v) n++; else if (n) { out.push(n); n = 0; } }
  if (n) out.push(n);
  return out;
}
const allLines = Array.from({ length: 1 << LANTERNS }, (_, m) => Array.from({ length: LANTERNS }, (__, i) => !!(m & (1 << i))));
/** Solves one line at a time, as a person would. True when that alone settles every square. */
export function lineSolvable(rows: number[][], cols: number[][]): boolean {
  const known: Array<boolean | null> = Array(LANTERNS * LANTERNS).fill(null);
  const fit = (cells: number[], clue: number[]) => {
    const fits = allLines.filter(l => runs(l).join() === clue.join() && cells.every((c, i) => known[c] === null || known[c] === l[i]));
    let changed = false;
    cells.forEach((c, i) => { if (known[c] === null && fits.length && fits.every(l => l[i] === fits[0][i])) { known[c] = fits[0][i]; changed = true; } });
    return changed;
  };
  const line = Array.from({ length: LANTERNS }, (_, i) => i);
  for (let changed = true; changed;) {
    changed = false;
    for (const i of line) {
      if (fit(line.map(j => i * LANTERNS + j), rows[i])) changed = true;
      if (fit(line.map(j => j * LANTERNS + i), cols[i])) changed = true;
    }
  }
  return !known.includes(null);
}
export function generateLanterns(seed: number): { solution: boolean[]; rows: number[][]; cols: number[][] } {
  const r = mulberry32(seed);
  const line = Array.from({ length: LANTERNS }, (_, i) => i);
  for (;;) {
    const solution = Array.from({ length: LANTERNS * LANTERNS }, () => r() < 0.42);
    const rows = line.map(y => runs(line.map(x => solution[y * LANTERNS + x])));
    const cols = line.map(x => runs(line.map(y => solution[y * LANTERNS + x])));
    if (rows.every(c => c.length) && cols.every(c => c.length) && lineSolvable(rows, cols)) return { solution, rows, cols };
  }
}

// ── Sorting the Virtues: one colour to each vial ────────────────────────
export const VIAL = 4;
export const canDecant = (vials: number[][], a: number, b: number) =>
  a !== b && vials[a].length > 0 && vials[b].length < VIAL && (!vials[b].length || vials[b][vials[b].length - 1] === vials[a][vials[a].length - 1]);
export function decant(vials: number[][], a: number, b: number): number[][] {
  const next = vials.map(v => [...v]);
  const colour = next[a][next[a].length - 1];
  while (next[a].length && next[a][next[a].length - 1] === colour && next[b].length < VIAL) next[b].push(next[a].pop()!);
  return next;
}
export const vialsSorted = (vials: number[][]) => vials.every(v => !v.length || (v.length === VIAL && v.every(c => c === v[0])));
export function decantsNeeded(vials: number[][]): number {
  const next = (s: number[][]) => s.flatMap((_, a) => s.map((__, b) => [a, b]).filter(([x, y]) => canDecant(s, x, y)).map(([x, y]) => decant(s, x, y)));
  return explore(vials, s => s.map(v => v.join('')).sort().join('|'), next, vialsSorted).distance;
}
export function generateVials(seed: number): { vials: number[][]; par: number } {
  const r = mulberry32(seed);
  for (;;) {
    const drops = shuffle(r, [0, 1, 2, 3].flatMap(c => Array<number>(VIAL).fill(c)));
    const vials = [0, 1, 2, 3].map(i => drops.slice(i * VIAL, i * VIAL + VIAL)).concat([[], []]);
    const par = decantsNeeded(vials);
    if (par >= 9) return { vials, par };
  }
}

// ── Latin squares shared by the Towers and the Ladder ───────────────────
export function latinSolutions(n: number, fixed: number[], valid: (grid: number[], at: number) => boolean, limit = 2): number[][] {
  const grid = Array<number>(n * n).fill(0), out: number[][] = [];
  const go = (at: number) => {
    if (out.length >= limit) return;
    if (at === n * n) { out.push([...grid]); return; }
    const x = at % n, y = Math.floor(at / n);
    for (let v = 1; v <= n; v++) {
      if (fixed[at] && fixed[at] !== v) continue;
      let clash = false;
      for (let i = 0; i < x; i++) if (grid[y * n + i] === v) clash = true;
      for (let i = 0; i < y; i++) if (grid[i * n + x] === v) clash = true;
      if (clash) continue;
      grid[at] = v;
      if (valid(grid, at)) go(at + 1);
      grid[at] = 0;
    }
  };
  go(0);
  return out;
}
function latinSquare(r: Rng, n: number): number[] {
  const rows = shuffle(r, Array.from({ length: n }, (_, i) => i)), cols = shuffle(r, Array.from({ length: n }, (_, i) => i));
  const names = shuffle(r, Array.from({ length: n }, (_, i) => i + 1));
  return rows.flatMap(y => cols.map(x => names[(x + y) % n]));
}

// ── Towers of Heaven: each number counts the spires you can see ─────────
export const TOWERS = 4;
export const visible = (line: number[]) => line.reduce((s, v) => v > s.top ? { top: v, seen: s.seen + 1 } : s, { top: 0, seen: 0 }).seen;
/** Sight lines in clue order: down each column, up each column, along each row, back along each row. */
export const SIGHTS: number[][] = (() => {
  const line = Array.from({ length: TOWERS }, (_, i) => i);
  const down = line.map(x => line.map(y => y * TOWERS + x)), across = line.map(y => line.map(x => y * TOWERS + x));
  return [...down, ...down.map(l => [...l].reverse()), ...across, ...across.map(l => [...l].reverse())];
})();
export function towerSolutions(clues: number[]): number[][] {
  return latinSolutions(TOWERS, [], grid => SIGHTS.every((cells, i) => !clues[i] || cells.some(c => !grid[c]) || visible(cells.map(c => grid[c])) === clues[i]));
}
export function generateTowers(seed: number): { solution: number[]; clues: number[]; givens: number[] } {
  const r = mulberry32(seed);
  const solution = latinSquare(r, TOWERS);
  const clues = SIGHTS.map(cells => visible(cells.map(c => solution[c])));
  // A full set of clues is sometimes ambiguous; try another square if so.
  if (towerSolutions(clues).length !== 1) return generateTowers(seed + 7919);
  for (const i of shuffle(r, clues.map((_, n) => n))) {
    const kept = clues[i];
    clues[i] = 0;
    if (towerSolutions(clues).length !== 1) clues[i] = kept;
  }
  // Reveal two fixed spires to give players a foothold without giving away
  // enough of the Latin square to trivialise the visibility deduction.
  const givens = Array<number>(TOWERS * TOWERS).fill(0);
  const reveal = shuffle(r, solution.map((_, i) => i)).slice(0, 2);
  for (const i of reveal) givens[i] = solution[i];
  return { solution, clues, givens };
}

// ── Jacob's Ladder: a number square bound by greater-than signs ─────────
export const LADDER = 5;
/** [a, b] means the number in square a is greater than the number in square b. */
export type Sign = [number, number];
export function ladderSolutions(givens: number[], signs: Sign[]): number[][] {
  const at: Sign[][] = Array.from({ length: LADDER * LADDER }, () => []);
  for (const s of signs) at[Math.max(...s)].push(s);
  return latinSolutions(LADDER, givens, (grid, i) => at[i].every(([a, b]) => grid[a] > grid[b]));
}
export function generateLadder(seed: number): { solution: number[]; givens: number[]; signs: Sign[] } {
  const r = mulberry32(seed);
  const solution = latinSquare(r, LADDER);
  const pairs: Sign[] = [];
  for (let i = 0; i < LADDER * LADDER; i++) {
    if (i % LADDER < LADDER - 1) pairs.push([i, i + 1]);
    if (i + LADDER < LADDER * LADDER) pairs.push([i, i + LADDER]);
  }
  let signs = pairs.map(([a, b]): Sign => solution[a] > solution[b] ? [a, b] : [b, a]);
  const givens = Array<number>(LADDER * LADDER).fill(0);
  for (const i of shuffle(r, givens.map((_, n) => n))) { if (givens.filter(Boolean).length === 4) break; givens[i] = solution[i]; }
  while (ladderSolutions(givens, signs).length !== 1) { const i = int(r, givens.length); givens[i] = solution[i]; }
  for (const sign of shuffle(r, signs)) {
    if (signs.length <= 12) break;
    const fewer = signs.filter(s => s !== sign);
    if (ladderSolutions(givens, fewer).length === 1) signs = fewer;
  }
  return { solution, givens, signs };
}

// ── Pilgrim's Path: 1 to 25, each step touching the last ────────────────
export const PATH = 5;
export const touching = (a: number, b: number) => a !== b && Math.abs(a % PATH - b % PATH) <= 1 && Math.abs(Math.floor(a / PATH) - Math.floor(b / PATH)) <= 1;
const NEIGHBOURS = Array.from({ length: PATH * PATH }, (_, a) => Array.from({ length: PATH * PATH }, (__, b) => b).filter(b => touching(a, b)));
export function pathSolutions(givens: number[], limit = 2): number[][] {
  const where = new Map<number, number>();
  givens.forEach((v, i) => { if (v) where.set(v, i); });
  const grid = [...givens], out: number[][] = [];
  const go = (cell: number, n: number) => {
    if (out.length >= limit) return;
    if (n === PATH * PATH) { out.push([...grid]); return; }
    const fixed = where.get(n + 1);
    for (const next of NEIGHBOURS[cell]) {
      if (fixed !== undefined ? next !== fixed : grid[next] !== 0) continue;
      const placed = fixed === undefined;
      if (placed) grid[next] = n + 1;
      go(next, n + 1);
      if (placed) grid[next] = 0;
    }
  };
  go(where.get(1)!, 1);
  return out;
}
export function generatePath(seed: number): { solution: number[]; givens: number[] } {
  const r = mulberry32(seed);
  const solution = Array<number>(PATH * PATH).fill(0);
  const walk = (cell: number, n: number): boolean => {
    solution[cell] = n;
    if (n === PATH * PATH) return true;
    const onward = (c: number) => NEIGHBOURS[c].filter(x => !solution[x]).length;
    for (const next of shuffle(r, NEIGHBOURS[cell].filter(c => !solution[c])).sort((a, b) => onward(a) - onward(b))) if (walk(next, n + 1)) return true;
    solution[cell] = 0;
    return false;
  };
  walk(int(r, PATH * PATH), 1);
  const givens = [...solution];
  for (const i of shuffle(r, givens.map((_, n) => n))) {
    const kept = givens[i];
    if (kept === 1 || kept === PATH * PATH) continue;
    givens[i] = 0;
    if (pathSolutions(givens).length !== 1) givens[i] = kept;
  }
  return { solution, givens };
}

// ── Let There Be Light: candles that light their row and column ─────────
export const LIGHT = 7;
/** -2 open floor, -1 plain stone, 0-4 stone that must touch that many candles. */
export type Room = number[];
const beside = (i: number) => {
  const x = i % LIGHT, y = Math.floor(i / LIGHT);
  return DIRECTIONS.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a >= 0 && b >= 0 && a < LIGHT && b < LIGHT).map(([a, b]) => b * LIGHT + a);
};
/** Every open square a candle at i shines on, including its own. */
export function beam(room: Room, i: number): number[] {
  const out = [i];
  for (const [dx, dy] of DIRECTIONS) {
    let x = i % LIGHT + dx, y = Math.floor(i / LIGHT) + dy;
    while (x >= 0 && y >= 0 && x < LIGHT && y < LIGHT && room[y * LIGHT + x] === -2) { out.push(y * LIGHT + x); x += dx; y += dy; }
  }
  return out;
}
export function lightSolutions(room: Room, limit = 2, budget = 40000): number[][] {
  const open = room.map((v, i) => v === -2 ? i : -1).filter(i => i >= 0);
  const beams = new Map(open.map(i => [i, beam(room, i)]));
  const numbered = room.map((v, i) => v >= 0 ? { need: v, around: beside(i).filter(c => room[c] === -2) } : null).filter(Boolean) as Array<{ need: number; around: number[] }>;
  const out: number[][] = [];
  let steps = 0;
  // state per square: 0 undecided, 1 candle, 2 no candle
  const go = (state: number[], lit: boolean[]) => {
    if (out.length >= limit || ++steps > budget) return;
    for (const n of numbered) {
      const have = n.around.filter(c => state[c] === 1).length, spare = n.around.filter(c => state[c] === 0 && !lit[c]).length;
      if (have > n.need || have + spare < n.need) return;
    }
    // Pick the dark square with the fewest ways left to light it.
    let options: number[] | null = null;
    for (const i of open) {
      if (lit[i]) continue;
      const ways = beams.get(i)!.filter(c => state[c] === 0 && !lit[c]);
      if (!options || ways.length < options.length) options = ways;
    }
    if (!options) {
      if (numbered.every(n => n.around.filter(c => state[c] === 1).length === n.need)) out.push(open.filter(i => state[i] === 1));
      return;
    }
    const tried = [...state];
    for (const c of options) {
      const s = [...tried], l = [...lit];
      s[c] = 1;
      for (const b of beams.get(c)!) l[b] = true;
      go(s, l);
      tried[c] = 2;
    }
  };
  go(Array(LIGHT * LIGHT).fill(0), Array(LIGHT * LIGHT).fill(false));
  return steps > budget ? [] : out;
}
export function generateLight(seed: number): { room: Room; solution: number[] } {
  const r = mulberry32(seed);
  for (let tries = 0; tries < 4000; tries++) {
    const room: Room = Array.from({ length: LIGHT * LIGHT }, () => r() < 0.24 ? -1 : -2);
    const lit = new Set<number>(), candles: number[] = [];
    for (const i of shuffle(r, room.map((_, n) => n))) if (room[i] === -2 && !lit.has(i)) { candles.push(i); for (const b of beam(room, i)) lit.add(b); }
    room.forEach((v, i) => { if (v === -1) room[i] = beside(i).filter(c => candles.includes(c)).length; });
    const found = lightSolutions(room);
    if (found.length !== 1) continue;
    // Blank a few numbers while the answer stays unique.
    for (const i of shuffle(r, room.map((v, n) => v >= 0 ? n : -1).filter(n => n >= 0)).slice(0, 4)) {
      const kept = room[i];
      room[i] = -1;
      if (lightSolutions(room).length !== 1) room[i] = kept;
    }
    return { room, solution: found[0] };
  }
  return generateLight(seed + 7919);
}

// ── Bridges of Light: join every island ─────────────────────────────────
export const SEA = 7;
export type Span = { a: number; b: number; cells: number[] };
export type Isles = { islands: number[]; spans: Span[]; answer: number[]; need: number[] };
/** Every pair of islands that could be joined by a straight bridge. */
export function spansBetween(islands: number[]): Span[] {
  const out: Span[] = [];
  islands.forEach((from, a) => {
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const cells: number[] = [];
      let x = from % SEA + dx, y = Math.floor(from / SEA) + dy;
      while (x < SEA && y < SEA) {
        const b = islands.indexOf(y * SEA + x);
        if (b >= 0) { out.push({ a, b, cells }); break; }
        cells.push(y * SEA + x); x += dx; y += dy;
      }
    }
  });
  return out;
}
export const spansCross = (p: Span, q: Span) => p.cells.some(c => q.cells.includes(c));
export function allJoined(count: number, spans: Span[], built: number[]): boolean {
  const seen = new Set([0]);
  for (let grew = true; grew;) {
    grew = false;
    spans.forEach((s, i) => { if (built[i] && seen.has(s.a) !== seen.has(s.b)) { seen.add(s.a); seen.add(s.b); grew = true; } });
  }
  return seen.size === count;
}
export function bridgeSolutions(islands: number[], spans: Span[], need: number[], limit = 2, budget = 60000): number[][] {
  const out: number[][] = [], built = spans.map(() => -1), left = [...need];
  const room = islands.map((_, i) => spans.reduce((n, s) => n + (s.a === i || s.b === i ? 2 : 0), 0));
  let steps = 0;
  const go = (i: number) => {
    if (out.length >= limit || ++steps > budget) return;
    if (i === spans.length) { if (left.every(v => !v) && allJoined(islands.length, spans, built)) out.push([...built]); return; }
    const s = spans[i];
    const blocked = spans.some((q, j) => j < i && built[j] > 0 && spansCross(s, q));
    for (let n = 0; n <= (blocked ? 0 : 2); n++) {
      if (n > left[s.a] || n > left[s.b]) break;
      built[i] = n; left[s.a] -= n; left[s.b] -= n; room[s.a] -= 2; room[s.b] -= 2;
      if (left[s.a] <= room[s.a] && left[s.b] <= room[s.b]) go(i + 1);
      built[i] = -1; left[s.a] += n; left[s.b] += n; room[s.a] += 2; room[s.b] += 2;
    }
  };
  go(0);
  return steps > budget ? [] : out;
}
export function generateIsles(seed: number): Isles {
  const r = mulberry32(seed);
  for (let tries = 0; tries < 5000; tries++) {
    const islands = [int(r, SEA * SEA)];
    const used = new Set<number>(islands), links: Array<[number, number, number]> = [];
    // Grow outwards: each new island hangs off an existing one by a clear straight bridge.
    for (let attempt = 0; attempt < 200 && islands.length < 11; attempt++) {
      const from = int(r, islands.length), [dx, dy] = DIRECTIONS[int(r, 4)], length = 2 + int(r, 3);
      let x = islands[from] % SEA, y = Math.floor(islands[from] / SEA);
      const path: number[] = [];
      for (let step = 0; step < length; step++) { x += dx; y += dy; path.push(x >= 0 && y >= 0 && x < SEA && y < SEA ? y * SEA + x : -1); }
      const end = path[path.length - 1];
      const nextToIsland = islands.some(o => Math.abs(o % SEA - end % SEA) + Math.abs(Math.floor(o / SEA) - Math.floor(end / SEA)) < 2);
      if (path.includes(-1) || path.some(c => used.has(c)) || nextToIsland) continue;
      path.forEach(c => used.add(c));
      links.push([islands[from], end, 1 + int(r, 2)]);
      islands.push(end);
    }
    if (islands.length < 9) continue;
    islands.sort((p, q) => p - q);
    const spans = spansBetween(islands);
    const need = islands.map(at => links.reduce((n, [a, b, c]) => n + (a === at || b === at ? c : 0), 0));
    const found = bridgeSolutions(islands, spans, need);
    if (found.length === 1) return { islands, spans, answer: found[0], need };
  }
  return generateIsles(seed + 7919);
}

// ── Next-move helpers for hints ─────────────────────────────────────────
/** The first move on a shortest way from here to the goal, or null if there is none. */
function firstMove<S, M>(start: S, key: (s: S) => string, moves: (s: S) => Array<[M, S]>, done: (s: S) => boolean, limit = 200000): M | null {
  const seen = new Set([key(start)]);
  const queue: Array<{ state: S; first: M | null }> = [{ state: start, first: null }];
  for (let head = 0; head < queue.length && seen.size < limit; head++) {
    const { state, first } = queue[head];
    for (const [move, next] of moves(state)) {
      if (done(next)) return first ?? move;
      const k = key(next);
      if (!seen.has(k)) { seen.add(k); queue.push({ state: next, first: first ?? move }); }
    }
  }
  return null;
}
export const nextPour = (levels: number[], caps: number[], target: number) =>
  firstMove(levels, s => s.join(), s => POURS.map(([a, b]): [[number, number], number[]] => [[a, b], pour(s, caps, a, b)]), s => s.includes(target));
export const nextDrift = (at: number, gate: number, clouds: Set<number>) =>
  firstMove(at, String, s => [0, 1, 2, 3].map((d): [number, number] => [d, drift(s, d, clouds)]), s => s === gate);
export const nextDecant = (vials: number[][]) =>
  firstMove(vials, s => s.map(v => v.join('')).join('|'), s => s.flatMap((_, a) => s.flatMap((__, b): Array<[[number, number], number[][]]> => canDecant(s, a, b) ? [[[a, b], decant(s, a, b)]] : [])), vialsSorted);
