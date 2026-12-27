// Grid puzzles for the higher heavens. Each deduction puzzle is checked to have exactly one answer.
import { mulberry32 } from '../../engine/rng';

export type Rng = () => number;
export const int = (r: Rng, n: number) => Math.floor(r() * n);
export function shuffle<T>(r: Rng, list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = int(r, i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const around = (i: number, n: number, diagonal = false) => {
  const x = i % n, y = Math.floor(i / n);
  const steps = diagonal ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
  return steps.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n).map(([a, b]) => b * n + a);
};

// ── Number squares ──────────────────────────────────────────────────────
/** Counts fillings of the empty squares, always trying the most constrained square first. */
export function fillings(start: number[], values: number[], fits: (grid: number[], at: number) => boolean, limit = 2, budget = 20000): { found: number[][]; complete: boolean } {
  const grid = [...start], found: number[][] = [];
  let steps = 0;
  const go = () => {
    if (found.length >= limit || ++steps > budget) return;
    let best = -1, options: number[] = [];
    for (let i = 0; i < grid.length; i++) {
      if (grid[i]) continue;
      const ok = values.filter(v => { grid[i] = v; const good = fits(grid, i); grid[i] = 0; return good; });
      if (best < 0 || ok.length < options.length) { best = i; options = ok; }
      if (ok.length < 2) break;
    }
    if (best < 0) { found.push([...grid]); return; }
    for (const v of options) { grid[best] = v; go(); grid[best] = 0; }
  };
  go();
  return { found, complete: steps <= budget };
}
/** Removes given numbers while the answer stays the only one. */
function carve(r: Rng, solution: number[], values: number[], fits: (g: number[], at: number) => boolean, givens = [...solution]): number[] {
  for (const i of shuffle(r, range(solution.length))) {
    if (!givens[i]) continue;
    givens[i] = 0;
    const result = fillings(givens, values, fits);
    if (!result.complete || result.found.length !== 1) givens[i] = solution[i];
  }
  return givens;
}
const latinFits = (n: number) => (g: number[], at: number) => {
  const x = at % n, y = Math.floor(at / n), v = g[at];
  for (let i = 0; i < n; i++) if ((i !== x && g[y * n + i] === v) || (i !== y && g[i * n + x] === v)) return false;
  return true;
};
function latin(r: Rng, n: number): number[] {
  const rows = shuffle(r, range(n)), cols = shuffle(r, range(n)), names = shuffle(r, range(n).map(i => i + 1));
  return rows.flatMap(y => cols.map(x => names[(x + y) % n]));
}
export type Square = { n: number; solution: number[]; givens: number[]; values: number[] };

export const boxOf = (i: number) => Math.floor(Math.floor(i / 6) / 2) * 2 + Math.floor((i % 6) / 3);
export const sixFits = (g: number[], at: number) => latinFits(6)(g, at) && g.every((v, i) => i === at || v !== g[at] || boxOf(i) !== boxOf(at));
export function generateSix(seed: number): Square {
  const r = mulberry32(seed), values = range(6).map(i => i + 1);
  const start = Array<number>(36).fill(0);
  shuffle(r, values).forEach((v, i) => { start[i] = v; });
  const all = fillings(start, values, sixFits, 12).found;
  const solution = all[int(r, all.length)];
  return { n: 6, values, solution, givens: carve(r, solution, values, sixFits) };
}

/** Splits an n×n square into n connected regions of n squares each. */
function regions(r: Rng, n: number): number[] {
  for (;;) {
    const map = Array<number>(n * n).fill(-1);
    let ok = true;
    for (let k = 0; k < n && ok; k++) {
      // Start in the most hemmed-in free square so no pocket gets stranded.
      const free = range(n * n).filter(i => map[i] < 0);
      const tight = (i: number) => around(i, n).filter(c => map[c] < 0).length;
      const least = Math.min(...free.map(tight));
      const seeds = free.filter(i => tight(i) === least);
      map[seeds[int(r, seeds.length)]] = k;
      for (let size = 1; size < n; size++) {
        const edge = range(n * n).filter(i => map[i] < 0 && around(i, n).some(c => map[c] === k));
        if (!edge.length) { ok = false; break; }
        map[edge[int(r, edge.length)]] = k;
      }
    }
    if (ok) return map;
  }
}
export const jigsawFits = (map: number[]) => (g: number[], at: number) => latinFits(6)(g, at) && g.every((v, i) => i === at || v !== g[at] || map[i] !== map[at]);
export function generateJigsaw(seed: number): Square & { map: number[] } {
  const r = mulberry32(seed), values = range(6).map(i => i + 1);
  for (;;) {
    const map = regions(r, 6), fits = jigsawFits(map);
    const all = fillings(Array<number>(36).fill(0), shuffle(r, values), fits, 1, 3000).found;
    if (all.length) return { n: 6, values, map, solution: all[0], givens: carve(r, all[0], values, fits) };
  }
}

export type Dot = { a: number; b: number; kind: 'white' | 'black' };
export function dotBetween(p: number, q: number): 'white' | 'black' | '' {
  return Math.max(p, q) === 2 * Math.min(p, q) ? 'black' : Math.abs(p - q) === 1 ? 'white' : '';
}
export const dotFits = (dots: Dot[]) => (g: number[], at: number) => latinFits(5)(g, at) && around(at, 5).every(c => {
  if (!g[c]) return true;
  const dot = dots.find(d => (d.a === Math.min(at, c) && d.b === Math.max(at, c)));
  const p = g[at], q = g[c];
  if (!dot) return Math.abs(p - q) !== 1 && Math.max(p, q) !== 2 * Math.min(p, q);
  return dot.kind === 'white' ? Math.abs(p - q) === 1 : Math.max(p, q) === 2 * Math.min(p, q);
});
export function generateDots(seed: number): Square & { dots: Dot[] } {
  const r = mulberry32(seed), values = [1, 2, 3, 4, 5];
  const solution = latin(r, 5);
  const dots: Dot[] = range(25).flatMap(a => around(a, 5).filter(b => b > a).flatMap(b => {
    let kind = dotBetween(solution[a], solution[b]);
    if (kind === 'black' && Math.min(solution[a], solution[b]) === 1 && r() < 0.5) kind = 'white'; // 1 and 2 may show either
    return kind ? [{ a, b, kind } as Dot] : [];
  }));
  return { n: 5, values, dots, solution, givens: carve(r, solution, values, dotFits(dots)) };
}

export type Cage = { cells: number[]; target: number; op: '+' | '−' | '×' | '÷' | '' };
export const cageFits = (n: number, cages: Cage[], distinct: boolean) => (g: number[], at: number) => {
  if (!latinFits(n)(g, at)) return false;
  const cage = cages.find(c => c.cells.includes(at))!;
  const have = cage.cells.map(i => g[i]).filter(Boolean), full = have.length === cage.cells.length;
  if (distinct && new Set(have).size !== have.length) return false;
  const sum = have.reduce((s, v) => s + v, 0), product = have.reduce((s, v) => s * v, 1);
  if (cage.op === '+') return full ? sum === cage.target : sum < cage.target;
  if (cage.op === '×') return full ? product === cage.target : cage.target % product === 0;
  if (!full) return true;
  if (cage.op === '−') return Math.abs(have[0] - have[1]) === cage.target;
  if (cage.op === '÷') return Math.max(...have) === cage.target * Math.min(...have);
  return have[0] === cage.target;
};
function cages(r: Rng, solution: number[], n: number, sumsOnly: boolean): Cage[] {
  const used = new Set<number>(), out: Cage[] = [];
  for (const start of shuffle(r, range(n * n))) {
    if (used.has(start)) continue;
    const cells = [start];
    used.add(start);
    const size = 2 + (r() < 0.35 ? 1 : 0);
    while (cells.length < size) {
      const next = shuffle(r, cells.flatMap(c => around(c, n))).find(c => !used.has(c) && !(sumsOnly && cells.some(o => solution[o] === solution[c])));
      if (next === undefined) break;
      cells.push(next); used.add(next);
    }
    const v = cells.map(c => solution[c]);
    let op: Cage['op'] = '+', target = v.reduce((s, x) => s + x, 0);
    if (cells.length === 1) op = '';
    else if (!sumsOnly && cells.length === 2) {
      const hi = Math.max(...v), lo = Math.min(...v), pick = r();
      if (hi % lo === 0 && pick < 0.4) { op = '÷'; target = hi / lo; }
      else if (pick < 0.7) { op = '−'; target = hi - lo; }
      else if (pick < 0.85) { op = '×'; target = hi * lo; }
    } else if (!sumsOnly && r() < 0.5) { op = '×'; target = v.reduce((s, x) => s * x, 1); }
    out.push({ cells: cells.sort((a, b) => a - b), target, op });
  }
  return out;
}
function generateCaged(seed: number, n: number, sumsOnly: boolean): Square & { cages: Cage[] } {
  const r = mulberry32(seed), values = range(n).map(i => i + 1);
  for (;;) {
    const solution = latin(r, n), list = cages(r, solution, n, sumsOnly);
    const fits = cageFits(n, list, sumsOnly), givens = Array<number>(n * n).fill(0);
    // Add given numbers until only one square fits the cages.
    for (const i of [...shuffle(r, range(n * n)), -1]) {
      const result = fillings(givens, values, fits);
      if (result.complete && result.found.length === 1) return { n, values, cages: list, solution, givens };
      if (i >= 0) givens[i] = solution[i];
      if (givens.filter(Boolean).length > n) break;
    }
  }
}
export const generateKiller = (seed: number) => generateCaged(seed, 5, true);
export const generateCalc = (seed: number) => generateCaged(seed, 5, false);

export const MAGIC_LINES = [...range(4).map(y => range(4).map(x => y * 4 + x)), ...range(4).map(x => range(4).map(y => y * 4 + x)), [0, 5, 10, 15], [3, 6, 9, 12]];
export const magicFits = (g: number[], at: number) => g.every((v, i) => i === at || v !== g[at]) && MAGIC_LINES.every(line => {
  if (!line.includes(at)) return true;
  const have = line.filter(i => g[i]), sum = have.reduce((s, i) => s + g[i], 0), left = 4 - have.length;
  return left ? sum + left * (left + 1) / 2 <= 34 && sum + left * (33 - left) / 2 >= 34 : sum === 34;
});
export function generateMagic(seed: number): Square {
  const r = mulberry32(seed), values = range(16).map(i => i + 1);
  const bases = [[16, 3, 2, 13, 5, 10, 11, 8, 9, 6, 7, 12, 4, 15, 14, 1], [1, 15, 14, 4, 12, 6, 7, 9, 8, 10, 11, 5, 13, 3, 2, 16], [7, 12, 1, 14, 2, 13, 8, 11, 16, 3, 10, 5, 9, 6, 15, 4]];
  let grid = bases[int(r, bases.length)];
  for (let k = int(r, 4); k > 0; k--) grid = grid.map((_, i) => grid[(3 - i % 4) * 4 + Math.floor(i / 4)]);
  if (r() < 0.5) grid = grid.map((_, i) => grid[Math.floor(i / 4) * 4 + 3 - i % 4]);
  if (r() < 0.5) grid = grid.map(v => 17 - v);
  const givens = [...grid];
  let blanks = 0;
  for (const i of shuffle(r, range(16))) {
    if (blanks >= 9) break;
    givens[i] = 0;
    const result = fillings(givens, values, magicFits);
    if (result.complete && result.found.length === 1) blanks++; else givens[i] = grid[i];
  }
  return { n: 4, values, solution: grid, givens };
}

// ── Thorns in the Garden: a no-guessing minefield ───────────────────────
export const THORNS = 8;
export const thornCount = (thorns: number[], i: number) => around(i, THORNS, true).filter(c => thorns.includes(c)).length;
/** Opens a square and, where nothing is near, everything around it. */
export function uncover(thorns: number[], open: number[], start: number): number[] {
  const seen = new Set(open), queue = [start];
  while (queue.length) {
    const i = queue.pop()!;
    if (seen.has(i)) continue;
    seen.add(i);
    if (!thornCount(thorns, i)) queue.push(...around(i, THORNS, true));
  }
  return [...seen];
}
/** A square that the numbers on show prove to be safe, or null. */
export function provablySafe(thorns: number[], open: number[]): number | null {
  const known = new Set<number>();
  for (;;) {
    const facts = open.map(i => {
      const near = around(i, THORNS, true).filter(c => !open.includes(c));
      return { cells: near.filter(c => !known.has(c)), need: thornCount(thorns, i) - near.filter(c => known.has(c)).length };
    }).filter(f => f.cells.length);
    // A number wholly inside another leaves a smaller fact about the difference.
    for (const a of [...facts]) for (const b of [...facts]) if (a.cells.length < b.cells.length && a.cells.every(c => b.cells.includes(c))) facts.push({ cells: b.cells.filter(c => !a.cells.includes(c)), need: b.need - a.need });
    const safe = facts.find(f => f.need === 0 && f.cells.length);
    if (safe) return safe.cells[0];
    const sure = facts.find(f => f.need === f.cells.length && f.cells.some(c => !known.has(c)));
    if (!sure) return null;
    sure.cells.forEach(c => known.add(c));
  }
}
export function generateThorns(seed: number): { thorns: number[]; open: number[] } {
  const r = mulberry32(seed);
  for (;;) {
    const thorns = shuffle(r, range(THORNS * THORNS)).slice(0, 10);
    const starts = range(THORNS * THORNS).filter(i => !thorns.includes(i) && !thornCount(thorns, i));
    if (!starts.length) continue;
    const first = uncover(thorns, [], starts[int(r, starts.length)]);
    let open = first;
    for (;;) {
      if (open.length === THORNS * THORNS - thorns.length) return { thorns, open: first };
      const next = provablySafe(thorns, open);
      if (next === null) break;
      open = uncover(thorns, open, next);
    }
  }
}

// ── Shading puzzles with edge counts ────────────────────────────────────
export type Counted = { n: number; rows: number[]; cols: number[]; solution: boolean[] };
/** Chooses one option per group so every row and column holds its count. */
export function groupSolutions(n: number, groups: number[][][], rows: number[], cols: number[], limit = 2, budget = 60000): number[][][] {
  const row = [...rows], col = [...cols], out: number[][][] = [], chosen: number[][] = [];
  // How many of each line the groups still to come could supply.
  const spare = groups.map(() => ({ row: Array<number>(n).fill(0), col: Array<number>(n).fill(0) }));
  const total = { row: Array<number>(n).fill(0), col: Array<number>(n).fill(0) };
  for (let g = groups.length - 1; g >= 0; g--) {
    spare[g] = { row: [...total.row], col: [...total.col] };
    for (let k = 0; k < n; k++) {
      total.row[k] += Math.max(...groups[g].map(o => o.filter(c => Math.floor(c / n) === k).length));
      total.col[k] += Math.max(...groups[g].map(o => o.filter(c => c % n === k).length));
    }
  }
  let steps = 0;
  const go = (g: number) => {
    if (out.length >= limit || ++steps > budget) return;
    if (g === groups.length) { if (row.every(v => !v) && col.every(v => !v)) out.push([...chosen]); return; }
    for (const option of groups[g]) {
      for (const c of option) { row[Math.floor(c / n)]--; col[c % n]--; }
      if (row.every((v, k) => v >= 0 && v <= spare[g].row[k]) && col.every((v, k) => v >= 0 && v <= spare[g].col[k])) { chosen.push(option); go(g + 1); chosen.pop(); }
      for (const c of option) { row[Math.floor(c / n)]++; col[c % n]++; }
    }
  };
  go(0);
  return steps > budget ? [] : out;
}
const counts = (n: number, filled: boolean[]) => ({
  rows: range(n).map(y => range(n).filter(x => filled[y * n + x]).length),
  cols: range(n).map(x => range(n).filter(y => filled[y * n + x]).length),
});
export type Censers = Counted & { tubes: number[][] };
/** Each tube fills from its bulb, so its options are every length from empty to full. */
export const censerOptions = (tubes: number[][]) => tubes.map(t => range(t.length + 1).map(k => t.slice(0, k)));
export function generateCensers(seed: number): Censers {
  const r = mulberry32(seed), n = 6;
  for (;;) {
    const used = new Set<number>(), tubes: number[][] = [];
    for (const start of shuffle(r, range(n * n))) {
      if (used.has(start)) continue;
      const dirs = shuffle(r, [1, -1, n, -n]), length = 2 + int(r, 3);
      let best = [start];
      for (const d of dirs) {
        const tube = [start];
        for (let c = start + d; tube.length < length && c >= 0 && c < n * n && !used.has(c) && (Math.abs(d) !== 1 || Math.floor(c / n) === Math.floor(start / n)); c += d) tube.push(c);
        if (tube.length > best.length) best = tube;
      }
      best.forEach(c => used.add(c));
      tubes.push(best);
    }
    if (tubes.some(t => t.length < 2)) continue;
    const filled = Array<boolean>(n * n).fill(false);
    for (const t of tubes) t.slice(0, int(r, t.length + 1)).forEach(c => { filled[c] = true; });
    const { rows, cols } = counts(n, filled);
    if (groupSolutions(n, censerOptions(tubes), rows, cols).length === 1) return { n, rows, cols, tubes, solution: filled };
  }
}
export type Pools = Counted & { map: number[] };
/** Water settles level, so a basin's options are each height it could be filled to. */
export const poolOptions = (n: number, map: number[]) => range(Math.max(...map) + 1).map(k => {
  const cells = range(n * n).filter(i => map[i] === k);
  const levels = [...new Set(cells.map(c => Math.floor(c / n)))].sort((a, b) => b - a);
  return [[], ...levels.map((_, h) => cells.filter(c => Math.floor(c / n) >= levels[h]))] as number[][];
});
export function generatePools(seed: number): Pools {
  const r = mulberry32(seed), n = 6;
  for (;;) {
    const map = regions(r, n);
    const options = poolOptions(n, map);
    const filled = Array<boolean>(n * n).fill(false);
    for (const o of options) o[int(r, o.length)].forEach(c => { filled[c] = true; });
    const { rows, cols } = counts(n, filled);
    if (filled.some(Boolean) && groupSolutions(n, options, rows, cols).length === 1) return { n, rows, cols, map, solution: filled };
  }
}

// ── The Hidden Fleet ────────────────────────────────────────────────────
export const FLEET = [4, 3, 2, 2, 1, 1];
export type Fleet = Counted & { given: number[]; water: number[] };
export function fleetSolutions(n: number, rows: number[], cols: number[], given: number[], water: number[], limit = 2, budget = 200000): number[][] {
  const out = new Map<string, number[]>(), row = [...rows], col = [...cols], placed: number[] = [], blocked = Array<number>(n * n).fill(0);
  water.forEach(c => blocked[c]++);
  const places = FLEET.map(size => range(n * n).flatMap(start => [1, n].flatMap(d => {
    if (size === 1 && d === n) return [];
    if (d === 1 ? start % n + size > n : Math.floor(start / n) + size > n) return [];
    return [range(size).map(k => start + k * d)];
  })));
  let steps = 0;
  const go = (k: number, from: number) => {
    if (out.size >= limit || ++steps > budget) return;
    if (k === FLEET.length) { if (given.every(c => placed.includes(c))) { const s = [...placed].sort((a, b) => a - b); out.set(s.join(), s); } return; }
    for (let p = from; p < places[k].length; p++) {
      const ship = places[k][p];
      if (ship.some(c => blocked[c])) continue;
      for (const c of ship) { row[Math.floor(c / n)]--; col[c % n]--; }
      if (row.every(v => v >= 0) && col.every(v => v >= 0)) {
        const shadow = ship.flatMap(c => [c, ...around(c, n, true)]);
        shadow.forEach(c => blocked[c]++); placed.push(...ship);
        go(k + 1, FLEET[k + 1] === FLEET[k] ? p + 1 : 0);
        placed.length -= ship.length; shadow.forEach(c => blocked[c]--);
      }
      for (const c of ship) { row[Math.floor(c / n)]++; col[c % n]++; }
    }
  };
  go(0, 0);
  return steps > budget ? [] : [...out.values()];
}
export function generateFleet(seed: number): Fleet {
  const r = mulberry32(seed), n = 7;
  for (;;) {
    const blocked = new Set<number>(), cells: number[] = [];
    let ok = true;
    for (const size of FLEET) {
      const spots = shuffle(r, range(n * n).flatMap(s => [1, n].map(d => ({ s, d }))));
      const spot = spots.find(({ s, d }) => (d === 1 ? s % n + size <= n : Math.floor(s / n) + size <= n) && range(size).every(k => !blocked.has(s + k * d)));
      if (!spot) { ok = false; break; }
      for (const c of range(size).map(k => spot.s + k * spot.d)) { cells.push(c); [c, ...around(c, n, true)].forEach(a => blocked.add(a)); }
    }
    if (!ok) continue;
    const solution = range(n * n).map(i => cells.includes(i)), { rows, cols } = counts(n, solution);
    const given: number[] = [], water: number[] = [];
    // Reveal squares until only one fleet fits.
    for (let tries = 0; tries < 10; tries++) {
      const found = fleetSolutions(n, rows, cols, given, water);
      if (!found.length) break;
      if (found.length === 1) return { n, rows, cols, solution, given, water };
      const other = found.find(f => range(n * n).some(i => f.includes(i) !== solution[i]))!;
      const differ = shuffle(r, range(n * n).filter(i => other.includes(i) !== solution[i]));
      (solution[differ[0]] ? given : water).push(differ[0]);
    }
  }
}

// ── Twice Seen: shade the repeats ───────────────────────────────────────
export const HITORI = 5;
export function hitoriSolutions(values: number[], limit = 2): boolean[][] {
  const n = HITORI, shaded = Array<boolean>(n * n).fill(false), out: boolean[][] = [];
  const joined = () => {
    const open = range(n * n).filter(i => !shaded[i]), seen = new Set([open[0]]), queue = [open[0]];
    while (queue.length) for (const c of around(queue.pop()!, n)) if (!shaded[c] && !seen.has(c)) { seen.add(c); queue.push(c); }
    return seen.size === open.length;
  };
  const go = (i: number) => {
    if (out.length >= limit) return;
    if (i === n * n) { if (joined()) out.push([...shaded]); return; }
    for (const shade of [false, true]) {
      if (shade && ((i % n && shaded[i - 1]) || (i >= n && shaded[i - n]))) continue;
      if (!shade) {
        let twice = false;
        for (let k = Math.floor(i / n) * n; k < i; k++) if (!shaded[k] && values[k] === values[i]) twice = true;
        for (let k = i % n; k < i; k += n) if (!shaded[k] && values[k] === values[i]) twice = true;
        if (twice) continue;
      }
      shaded[i] = shade; go(i + 1); shaded[i] = false;
    }
  };
  go(0);
  return out;
}
export function generateHitori(seed: number): { values: number[]; solution: boolean[] } {
  const r = mulberry32(seed), n = HITORI;
  for (;;) {
    const values = latin(r, n), dark: number[] = [];
    for (const i of shuffle(r, range(n * n))) if (dark.length < 7 && !around(i, n).some(c => dark.includes(c))) dark.push(i);
    for (const i of dark) {
      const twins = range(n * n).filter(c => !dark.includes(c) && (c % n === i % n || Math.floor(c / n) === Math.floor(i / n)));
      values[i] = values[twins[int(r, twins.length)]];
    }
    const found = hitoriSolutions(values);
    if (found.length === 1) return { values, solution: found[0] };
  }
}

// ── The Halo Fence: one closed loop around the numbers ──────────────────
export const FENCE = 5;
/** Edges are numbered across first (rows of FENCE), then down (rows of FENCE + 1). */
export const ACROSS = FENCE * (FENCE + 1);
export const EDGES = ACROSS * 2;
export const cellEdges = (i: number) => {
  const x = i % FENCE, y = Math.floor(i / FENCE);
  return [y * FENCE + x, (y + 1) * FENCE + x, ACROSS + y * (FENCE + 1) + x, ACROSS + y * (FENCE + 1) + x + 1];
};
export const edgeEnds = (e: number): [number, number] => {
  const w = FENCE + 1;
  if (e < ACROSS) { const at = Math.floor(e / FENCE) * w + e % FENCE; return [at, at + 1]; }
  return [e - ACROSS, e - ACROSS + w];
};
const POSTS = range((FENCE + 1) ** 2).map(p => range(EDGES).filter(e => edgeEnds(e).includes(p)));
export function fenceSolutions(clues: number[], limit = 2, budget = 4000): number[][] {
  const out: number[][] = [];
  let steps = 0;
  const groups = [...clues.map((need, i) => need < 0 ? null : { edges: cellEdges(i), ok: [need] }).filter(Boolean) as Array<{ edges: number[]; ok: number[] }>, ...POSTS.map(edges => ({ edges, ok: [0, 2] }))];
  /** Fills in every edge the rules force; false on a contradiction. */
  const settle = (s: number[]) => {
    for (let changed = true; changed;) {
      changed = false;
      for (const g of groups) {
        let on = 0, open = 0;
        for (const e of g.edges) if (s[e] === 1) on++; else if (!s[e]) open++;
        const can = g.ok.filter(k => k >= on && k <= on + open);
        if (!can.length) return false;
        if (open && can.length === 1 && (can[0] === on || can[0] === on + open)) {
          for (const e of g.edges) if (!s[e]) s[e] = can[0] === on ? 2 : 1;
          changed = true;
        }
      }
    }
    return true;
  };
  const oneLoop = (on: number[]) => {
    if (!on.length) return false;
    const seen = new Set([on[0]]), queue = [on[0]];
    while (queue.length) { const ends = edgeEnds(queue.pop()!); for (const p of ends) for (const e of POSTS[p]) if (on.includes(e) && !seen.has(e)) { seen.add(e); queue.push(e); } }
    return seen.size === on.length;
  };
  const go = (s: number[]) => {
    if (out.length >= limit || ++steps > budget || !settle(s)) return;
    const next = s.indexOf(0);
    if (next < 0) { const on = range(EDGES).filter(e => s[e] === 1); if (oneLoop(on)) out.push(on); return; }
    for (const v of [1, 2]) { const copy = [...s]; copy[next] = v; go(copy); }
  };
  go(Array<number>(EDGES).fill(0));
  return steps > budget ? [] : out;
}
export function generateFence(seed: number): { clues: number[]; loop: number[] } {
  const r = mulberry32(seed);
  for (;;) {
    const inside = new Set([int(r, FENCE * FENCE)]);
    const size = 10 + int(r, 6);
    for (let tries = 0; tries < 200 && inside.size < size; tries++) {
      const edge = shuffle(r, [...inside].flatMap(c => around(c, FENCE))).find(c => !inside.has(c));
      if (edge !== undefined) inside.add(edge);
    }
    const loop = range(EDGES).filter(e => range(FENCE * FENCE).filter(i => inside.has(i) && cellEdges(i).includes(e)).length === 1);
    if (POSTS.some(edges => edges.filter(e => loop.includes(e)).length === 4)) continue;
    const clues = range(FENCE * FENCE).map(i => cellEdges(i).filter(e => loop.includes(e)).length);
    const found = fenceSolutions(clues);
    if (found.length !== 1 || found[0].join() !== loop.join()) continue;
    for (const i of shuffle(r, range(FENCE * FENCE)).slice(0, 14)) {
      const kept = clues[i];
      clues[i] = -1;
      if (fenceSolutions(clues).length !== 1) clues[i] = kept;
    }
    return { clues, loop };
  }
}
