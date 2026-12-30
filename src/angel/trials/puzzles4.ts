// Moving, strategy, word and memory trials for the higher heavens.
import { mulberry32 } from '../../engine/rng';
import { around, int, range, shuffle } from './puzzles3';

/** The first move of a shortest way from start to a goal, with its length. */
export function search<S, M>(start: S, key: (s: S) => string | number, moves: (s: S) => Array<[M, S]>, done: (s: S) => boolean, limit = 200000): { move: M | null; distance: number } | null {
  if (done(start)) return { move: null, distance: 0 };
  const seen = new Set([key(start)]);
  let layer: Array<{ state: S; first: M | null }> = [{ state: start, first: null }];
  for (let distance = 1; layer.length && seen.size < limit; distance++) {
    const next: typeof layer = [];
    for (const { state, first } of layer) for (const [move, to] of moves(state)) {
      const k = key(to);
      if (seen.has(k)) continue;
      if (done(to)) return { move: first ?? move, distance };
      seen.add(k); next.push({ state: to, first: first ?? move });
    }
    layer = next;
  }
  return null;
}
const WAYS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const stepFrom = (at: number, d: number, n: number) => {
  const x = at % n + WAYS[d][0], y = Math.floor(at / n) + WAYS[d][1];
  return x < 0 || y < 0 || x >= n || y >= n ? -1 : y * n + x;
};

// ── Rivers of Light: turn the channels until the spring reaches all ─────
export const RIVER = 5;
/** Openings are bits: up 1, right 2, down 4, left 8. */
export const turn = (m: number) => ((m << 1) | (m >> 3)) & 15;
export function wet(tiles: number[]): Set<number> {
  const seen = new Set([12]), queue = [12];
  while (queue.length) {
    const i = queue.pop()!;
    for (let d = 0; d < 4; d++) {
      const to = stepFrom(i, d, RIVER);
      if (to >= 0 && !seen.has(to) && tiles[i] & (1 << d) && tiles[to] & (1 << ((d + 2) % 4))) { seen.add(to); queue.push(to); }
    }
  }
  return seen;
}
export const turnsTo = (from: number, to: number) => { let m = from; for (let k = 0; k < 4; k++) { if (m === to) return k; m = turn(m); } return 0; };
export function generateRivers(seed: number): { tiles: number[]; solution: number[]; par: number } {
  const r = mulberry32(seed);
  for (;;) {
    const solution = Array<number>(RIVER * RIVER).fill(0), seen = new Set([12]);
    while (seen.size < RIVER * RIVER) {
      const edges = [...seen].flatMap(i => range(4).map(d => ({ i, d, to: stepFrom(i, d, RIVER) }))).filter(e => e.to >= 0 && !seen.has(e.to));
      const e = edges[int(r, edges.length)];
      solution[e.i] |= 1 << e.d; solution[e.to] |= 1 << ((e.d + 2) % 4); seen.add(e.to);
    }
    const tiles = [...solution];
    for (const i of shuffle(r, range(25)).slice(0, 12)) for (let k = 1 + int(r, 3); k > 0; k--) tiles[i] = turn(tiles[i]);
    const par = tiles.reduce((s, m, i) => s + turnsTo(m, solution[i]), 0);
    if (par >= 14 && wet(tiles).size < 20) return { tiles, solution, par };
  }
}

// ── Twin Angels: one call moves both, the second mirrored ───────────────
export const TWIN = 6;
export type Twins = { walls: number[]; start: [number, number]; gates: [number, number]; par: number };
export function twinStep(walls: number[], at: [number, number], d: number): [number, number] {
  const move = (p: number, way: number) => { const to = stepFrom(p, way, TWIN); return to < 0 || walls.includes(to) ? p : to; };
  return [move(at[0], d), move(at[1], d === 1 ? 3 : d === 3 ? 1 : d)];
}
export const twinSearch = (walls: number[], from: [number, number], gates: [number, number]) =>
  search(from, s => s[0] * 100 + s[1], s => range(4).map((d): [number, [number, number]] => [d, twinStep(walls, s, d)]), s => s[0] === gates[0] && s[1] === gates[1]);
export function generateTwins(seed: number): Twins {
  const r = mulberry32(seed);
  for (;;) {
    const cells = shuffle(r, range(TWIN * TWIN));
    const walls = cells.slice(0, 7), [a, b, c, d] = cells.slice(7);
    const found = twinSearch(walls, [a, b], [c, d]);
    if (found && found.distance >= 8 && found.distance <= 14) return { walls, start: [a, b], gates: [c, d], par: found.distance };
  }
}

// ── The Tiers of Heaven: rebuild the tower on the third pillar ──────────
export const DISCS = 4;
/** peg[i] is the pillar holding disc i; disc 0 is the smallest. */
export const topDisc = (peg: number[], p: number) => peg.indexOf(p);
export const canStack = (peg: number[], a: number, b: number) => a !== b && topDisc(peg, a) >= 0 && (topDisc(peg, b) < 0 || topDisc(peg, a) < topDisc(peg, b));
export const stack = (peg: number[], a: number, b: number) => peg.map((p, i) => i === topDisc(peg, a) ? b : p);
const PAIRS: Array<[number, number]> = [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]];
export const tierSearch = (peg: number[]) =>
  search(peg, s => s.join(''), s => PAIRS.filter(([a, b]) => canStack(s, a, b)).map((m): [[number, number], number[]] => [m, stack(s, m[0], m[1])]), s => s.every(p => p === 2));
export function generateTiers(seed: number): { peg: number[]; par: number } {
  const r = mulberry32(seed);
  for (;;) {
    const peg = range(DISCS).map(() => int(r, 3)), found = tierSearch(peg);
    if (found && found.distance >= 10) return { peg, par: found.distance };
  }
}

// ── The Rolling Reliquary: bring the die home, gold face up ─────────────
export const ROLL = 5;
/** Faces in order: top, bottom, north, south, east, west. Value 1 is the gold face. */
export type Die = { at: number; faces: number[] };
export function roll(die: Die, d: number, stones: number[]): Die | null {
  const to = stepFrom(die.at, d, ROLL);
  if (to < 0 || stones.includes(to)) return null;
  const [t, b, n, s, e, w] = die.faces;
  const faces = d === 0 ? [s, n, t, b, e, w] : d === 2 ? [n, s, b, t, e, w] : d === 1 ? [w, e, n, s, t, b] : [e, w, n, s, b, t];
  return { at: to, faces };
}
export const rollSearch = (die: Die, gate: number, stones: number[]) =>
  search(die, s => s.at + ':' + s.faces.join(''), s => range(4).flatMap((d): Array<[number, Die]> => { const next = roll(s, d, stones); return next ? [[d, next]] : []; }), s => s.at === gate && s.faces[0] === 1);
export function generateReliquary(seed: number): { die: Die; gate: number; stones: number[]; par: number } {
  const r = mulberry32(seed);
  for (;;) {
    const cells = shuffle(r, range(ROLL * ROLL)), [at, gate, ...stones] = cells.slice(0, 5);
    let die: Die = { at, faces: [1, 6, 2, 5, 3, 4] };
    for (let k = 0; k < 12; k++) { const next = roll(die, int(r, 4), stones); if (next) die = { at, faces: next.faces }; }
    const found = rollSearch(die, gate, stones);
    if (found && found.distance >= 7 && found.distance <= 12) return { die, gate, stones, par: found.distance };
  }
}

// ── Shepherd of Clouds: push every cloud to a shrine ────────────────────
export const FOLD = 6;
export type Flock = { walls: number[]; shrines: number[]; clouds: number[]; keeper: number; par: number };
export type Herd = { keeper: number; clouds: number[] };
export function shove(walls: number[], s: Herd, d: number): Herd | null {
  const to = stepFrom(s.keeper, d, FOLD);
  if (to < 0 || walls.includes(to)) return null;
  if (!s.clouds.includes(to)) return { keeper: to, clouds: s.clouds };
  const past = stepFrom(to, d, FOLD);
  if (past < 0 || walls.includes(past) || s.clouds.includes(past)) return null;
  return { keeper: to, clouds: s.clouds.map(c => c === to ? past : c) };
}
export const herded = (shrines: number[], clouds: number[]) => clouds.every(c => shrines.includes(c));
export const herdSearch = (walls: number[], shrines: number[], from: Herd) =>
  search(from, s => s.keeper + ':' + [...s.clouds].sort((a, b) => a - b).join(), s => range(4).flatMap((d): Array<[number, Herd]> => { const next = shove(walls, s, d); return next ? [[d, next]] : []; }), s => herded(shrines, s.clouds));
export function generateFlock(seed: number): Flock {
  const r = mulberry32(seed);
  for (let tries = 0; tries < 3000; tries++) {
    const cells = shuffle(r, range(FOLD * FOLD));
    const walls = cells.slice(0, 7), shrines = cells.slice(7, 9), clouds = cells.slice(9, 11), keeper = cells[11];
    const found = herdSearch(walls, shrines, { keeper, clouds });
    if (found && found.distance >= 11 && found.distance <= 30) return { walls, shrines, clouds, keeper, par: found.distance };
  }
  return generateFlock(seed + 7919);
}

// ── Mirrors of Dawn: turn the mirrors until every crystal is lit ────────
export const HALL = 6;
export type Mirrors = { mirrors: number[]; lean: boolean[]; crystals: number[]; entry: number; solution: boolean[]; par: number };
/** Light enters the left edge of row `entry`. true is "/", false is "\". */
export function beamPath(mirrors: number[], lean: boolean[], entry: number): number[] {
  const path: number[] = [];
  const visited = new Set<string>();
  let at = entry * HALL, d = 1;
  // A beam can loop. Stop when it reaches the same cell travelling in the
  // same direction again; a fixed iteration cap can truncate valid routes.
  while (at >= 0) {
    const state = `${at}:${d}`;
    if (visited.has(state)) break;
    visited.add(state);
    path.push(at);
    const m = mirrors.indexOf(at);
    if (m >= 0) d = lean[m] ? [1, 0, 3, 2][d] : [3, 2, 1, 0][d];
    at = stepFrom(at, d, HALL);
  }
  return path;
}
export const allLit = (p: { mirrors: number[]; crystals: number[]; entry: number }, lean: boolean[]) => { const path = beamPath(p.mirrors, lean, p.entry); return p.crystals.every(c => path.includes(c)); };
export function generateMirrors(seed: number): Mirrors {
  const r = mulberry32(seed);
  for (;;) {
    const mirrors = shuffle(r, range(HALL * HALL)).slice(0, 10), solution = mirrors.map(() => r() < 0.5), entry = int(r, HALL);
    const path = beamPath(mirrors, solution, entry);
    const bare = [...new Set(path)].filter(c => !mirrors.includes(c));
    const used = mirrors.filter(m => path.includes(m));
    if (used.length < 5 || bare.length < 6) continue;
    const crystals = [...shuffle(r, bare.slice(Math.floor(bare.length / 2))).slice(0, 2), ...shuffle(r, bare.slice(0, Math.floor(bare.length / 2))).slice(0, 1)];
    const lean = [...solution];
    for (const m of shuffle(r, used).slice(0, 4)) lean[mirrors.indexOf(m)] = !lean[mirrors.indexOf(m)];
    const puzzle = { mirrors, crystals, entry };
    if (!allLit(puzzle, lean)) return { ...puzzle, lean, solution, par: lean.filter((v, i) => v !== solution[i]).length };
  }
}

// ── Wheels of Providence: slide whole rows and columns ──────────────────
/** Moves 0-2 shift a row right, 3-5 a column down, 6-8 a row left, 9-11 a column up. */
export function spin(g: number[], m: number): number[] {
  const back = m >= 6 ? 2 : 1, k = m % 6, next = [...g];
  for (let i = 0; i < 3; i++) {
    const cell = (j: number) => k < 3 ? k * 3 + j : j * 3 + (k - 3);
    next[cell((i + back) % 3)] = g[cell(i)];
  }
  return next;
}
const HOME = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const spun = (g: number[]) => g.join('') === HOME.join('');
export const wheelSearch = (g: number[]) => search(g, s => s.join(''), s => range(12).map((m): [number, number[]] => [m, spin(s, m)]), spun);
export function generateWheels(seed: number): { wheels: number[]; par: number } {
  const r = mulberry32(seed);
  for (;;) {
    let wheels = HOME;
    for (let k = 0; k < 6; k++) wheels = spin(wheels, int(r, 12));
    const found = wheelSearch(wheels);
    if (found && found.distance >= 4) return { wheels, par: found.distance };
  }
}

// ── Ascension of Souls: leap until one soul remains ─────────────────────
export const PEG = 5;
export type Leap = [number, number, number];
const LEAPS: Leap[] = range(PEG * PEG).flatMap(a => range(4).flatMap((d): Leap[] => { const b = stepFrom(a, d, PEG), c = b < 0 ? -1 : stepFrom(b, d, PEG); return c < 0 ? [] : [[a, b, c]]; }));
export const leaps = (souls: number) => LEAPS.filter(([a, b, c]) => souls & (1 << a) && souls & (1 << b) && !(souls & (1 << c)));
export const leap = (souls: number, [a, b, c]: Leap) => souls ^ (1 << a) ^ (1 << b) ^ (1 << c);
export const single = (souls: number) => !!souls && !(souls & (souls - 1));
export function finishable(souls: number, dead = new Set<number>()): Leap | null {
  if (dead.has(souls)) return null;
  for (const move of leaps(souls)) { const next = leap(souls, move); if (single(next) || finishable(next, dead)) return move; }
  dead.add(souls);
  return null;
}
export function generateSouls(seed: number): number {
  const r = mulberry32(seed);
  for (;;) {
    let souls = 1 << int(r, PEG * PEG), count = 1;
    while (count < 8) {
      // Run a leap backwards: one soul lands where two now stand.
      const back = LEAPS.filter(([a, b, c]) => souls & (1 << c) && !(souls & (1 << a)) && !(souls & (1 << b)));
      if (!back.length) break;
      souls = leap(souls, back[int(r, back.length)]); count++;
    }
    if (count === 8 && leaps(souls).length >= 3) return souls;
  }
}

// ── The Tangled Constellation: swap stars until no thread crosses ───────
export type Sky = { slots: Array<[number, number]>; threads: Array<[number, number]>; place: number[]; home: number[] };
const orient = (a: number[], b: number[], c: number[]) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
const cross = (a: number[], b: number[], c: number[], d: number[]) => orient(a, b, c) * orient(a, b, d) < 0 && orient(c, d, a) * orient(c, d, b) < 0;
/** Indices of the threads that cross another when star i sits in slot place[i]. */
export function crossed(sky: Sky, place: number[]): number[] {
  const at = (i: number) => sky.slots[place[i]];
  return sky.threads.flatMap(([a, b], k) => sky.threads.some(([c, d]) => a !== c && a !== d && b !== c && b !== d && cross(at(a), at(b), at(c), at(d))) ? [k] : []);
}
export function generateTangle(seed: number): Sky & { par: number } {
  const r = mulberry32(seed);
  for (;;) {
    const slots: Array<[number, number]> = [];
    for (let tries = 0; tries < 500 && slots.length < 8; tries++) {
      const p: [number, number] = [8 + int(r, 85), 8 + int(r, 85)];
      if (slots.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 24) && slots.every((a, i) => slots.every((b, j) => i >= j || Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) > 500))) slots.push(p);
    }
    if (slots.length < 8) continue;
    const threads: Array<[number, number]> = [];
    for (const [a, b] of shuffle(r, range(8).flatMap(a => range(8).filter(b => b > a).map((b): [number, number] => [a, b])))) {
      if (threads.length < 12 && !threads.some(([c, d]) => a !== c && a !== d && b !== c && b !== d && cross(slots[a], slots[b], slots[c], slots[d]))) threads.push([a, b]);
    }
    const home = range(8), place = shuffle(r, home);
    const sky = { slots, threads, place, home };
    // Sorting a shuffle takes one swap per star, less one per loop.
    let loops = 0;
    const seen = new Set<number>();
    for (let i = 0; i < 8; i++) if (!seen.has(i)) { loops++; for (let j = i; !seen.has(j); j = place[j]) seen.add(j); }
    if (crossed(sky, place).length >= 5 && 8 - loops >= 4) return { ...sky, par: 8 - loops };
  }
}

// ── Scales of Heaven: hang every weight so the beam rests level ─────────
export const ARMS = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];
export type Beam = { fixed: Array<[number, number]>; weights: number[] };
export const tipping = (hung: Array<[number, number]>) => hung.reduce((s, [at, w]) => s + at * w, 0);
/** One way to hang the rest, given what already hangs. */
export function balance(taken: number[], rest: number[], lean: number): Array<[number, number]> | null {
  if (!rest.length) return lean === 0 ? [] : null;
  const [w, ...more] = rest;
  for (const at of ARMS) {
    if (taken.includes(at)) continue;
    const tail = balance([...taken, at], more, lean + at * w);
    if (tail) return [[at, w], ...tail];
  }
  return null;
}
export function generateBeam(seed: number): Beam {
  const r = mulberry32(seed);
  for (;;) {
    const spots = shuffle(r, ARMS).slice(0, 2), fixed = spots.map((at): [number, number] => [at, 3 + int(r, 6)]);
    const weights = shuffle(r, [1, 2, 3, 4, 5, 6, 7]).slice(0, 4).sort((a, b) => b - a);
    if (Math.abs(tipping(fixed)) >= 14 && balance(spots, weights, tipping(fixed))) return { fixed, weights };
  }
}

// ── Games against the Tempter ───────────────────────────────────────────
export type Nim = number[];
export const nimSum = (p: Nim) => p.reduce((s, v) => s ^ v, 0);
export function nimBest(p: Nim): [number, number] {
  const s = nimSum(p);
  if (s) { const i = p.findIndex(v => (v ^ s) < v); return [i, p[i] - (p[i] ^ s)]; }
  return [p.indexOf(Math.max(...p)), 1];
}
export function generateNim(seed: number): Nim {
  const r = mulberry32(seed);
  for (;;) { const p = [3 + int(r, 5), 3 + int(r, 5), 2 + int(r, 5)]; if (nimSum(p)) return p; }
}

export const COURT = 8;
/** The seraph descends left, down, or down and to the left. Corner is bottom left. */
export function descents(at: number): number[] {
  const x = at % COURT, y = Math.floor(at / COURT), out: number[] = [];
  for (let k = 1; k <= x; k++) out.push(y * COURT + x - k);
  for (let k = 1; y + k < COURT; k++) out.push((y + k) * COURT + x);
  for (let k = 1; k <= x && y + k < COURT; k++) out.push((y + k) * COURT + x - k);
  return out;
}
export const CORNER = COURT * (COURT - 1);
const courtMemo = new Map<number, boolean>();
/** True when whoever moves from here can force a win. */
export function courtWins(at: number): boolean {
  if (at === CORNER) return false;
  let v = courtMemo.get(at);
  if (v === undefined) courtMemo.set(at, v = descents(at).some(to => !courtWins(to)));
  return v;
}
export function courtBest(at: number): number {
  const all = descents(at);
  return all.find(to => !courtWins(to)) ?? all.reduce((a, b) => (b % COURT) + (COURT - 1 - Math.floor(b / COURT)) > (a % COURT) + (COURT - 1 - Math.floor(a / COURT)) ? b : a);
}
export function generateCourt(seed: number): number {
  const r = mulberry32(seed);
  for (;;) { const at = int(r, COURT) * COURT + 3 + int(r, 5); if (Math.floor(at / COURT) <= 3 && courtWins(at)) return at; }
}

export const BREAD_W = 5;
/** `rows[y]` is how many squares remain in row y, counted from the bitter square at top left. */
export function bite(rows: number[], x: number, y: number): number[] { return rows.map((n, j) => j >= y ? Math.min(n, x) : n); }
export const bites = (rows: number[]) => rows.flatMap((n, y) => range(n).filter(x => x || y).map((x): [number, number] => [x, y]));
const breadMemo = new Map<string, boolean>();
export function breadWins(rows: number[]): boolean {
  if (rows[0] === 1 && rows.slice(1).every(n => !n)) return false;
  const k = rows.join();
  let v = breadMemo.get(k);
  if (v === undefined) breadMemo.set(k, v = bites(rows).some(([x, y]) => !breadWins(bite(rows, x, y))));
  return v;
}
export function breadBest(rows: number[]): [number, number] | null {
  const all = bites(rows);
  return all.find(([x, y]) => !breadWins(bite(rows, x, y))) ?? (all.length ? all[all.length - 1] : null);
}
export const generateBread = (seed: number): number[] => [[5, 5, 5, 5], [5, 5, 5], [5, 5, 4, 3], [5, 4, 4, 2]][int(mulberry32(seed), 4)];

// ── Words ───────────────────────────────────────────────────────────────
export const WHISPERS: Array<[string, string]> = [['GRACE', 'A gift nobody earns'], ['MERCY', 'Kindness instead of punishment'], ['PEACE', 'The end of every quarrel'], ['FAITH', 'Belief without proof'], ['GLORY', 'Shining honour'], ['CHOIR', 'Many voices, one song'], ['LIGHT', 'The first thing made'], ['CLOUD', 'An angel’s seat'], ['CROWN', 'Worn above the brow'], ['PSALM', 'A sacred song'], ['BLISS', 'Perfect happiness'], ['TRUTH', 'It needs no disguise'], ['FLAME', 'It dances on a candle'], ['DWELL', 'To live in one place'], ['SHINE', 'What a star does'], ['BRAVE', 'Afraid, and going anyway']];
export const generateWhisper = (seed: number): [string, string] => WHISPERS[int(mulberry32(seed), WHISPERS.length)];
export type Mark = 'right' | 'near' | 'no';
export function scoreWord(guess: string, word: string): Mark[] {
  const left = word.split('').filter((c, i) => guess[i] !== c);
  return guess.split('').map((c, i) => {
    if (word[i] === c) return 'right';
    const k = left.indexOf(c);
    if (k < 0) return 'no';
    left.splice(k, 1);
    return 'near';
  });
}
/** Words chosen so their letters spell nothing else likely. */
export const PSALMS: Array<[string, string]> = [['HEAVEN', 'Where the good are said to go'], ['WISDOM', 'Knowing what to do with what you know'], ['HARMONY', 'Notes that agree'], ['TRUMPET', 'It sounds the last day'], ['KINDNESS', 'A gentle act'], ['BLESSING', 'A good wish with weight'], ['PATIENCE', 'Waiting without complaint'], ['SANCTUARY', 'A safe and holy place'], ['FEATHER', 'What a wing is made of'], ['CHARITY', 'Giving to those in need'], ['HUMBLE', 'The opposite of proud'], ['FORGIVE', 'To let a wrong go'], ['SHEPHERD', 'Keeper of the flock'], ['PILGRIM', 'A traveller to a holy place']];
export function generatePsalms(seed: number): Array<{ word: string; clue: string; letters: string[] }> {
  const r = mulberry32(seed);
  return shuffle(r, PSALMS).slice(0, 4).map(([word, clue]) => {
    let letters = shuffle(r, word.split(''));
    while (letters.join('') === word) letters = shuffle(r, letters);
    return { word, clue, letters };
  });
}
export const SEEK = 9;
export const VIRTUE_WORDS = ['HOPE', 'MERCY', 'GRACE', 'FAITH', 'PEACE', 'VALOUR', 'CHARITY', 'PATIENCE', 'HONOUR', 'TRUTH', 'LOVE', 'JOY', 'CALM', 'ZEAL'];
export type Seek = { letters: string[]; words: Array<{ word: string; from: number; to: number }> };
export function generateSeek(seed: number): Seek {
  const r = mulberry32(seed);
  for (;;) {
    const letters = Array<string>(SEEK * SEEK).fill(''), words: Seek['words'] = [];
    for (const word of shuffle(r, VIRTUE_WORDS).slice(0, 7).sort((a, b) => b.length - a.length)) {
      for (let tries = 0; tries < 200; tries++) {
        const x = int(r, SEEK), y = int(r, SEEK), dx = int(r, 3) - 1, dy = int(r, 3) - 1;
        const ex = x + dx * (word.length - 1), ey = y + dy * (word.length - 1);
        if ((!dx && !dy) || ex < 0 || ey < 0 || ex >= SEEK || ey >= SEEK) continue;
        const cells = range(word.length).map(k => (y + dy * k) * SEEK + x + dx * k);
        if (!cells.every((c, k) => !letters[c] || letters[c] === word[k])) continue;
        cells.forEach((c, k) => { letters[c] = word[k]; });
        words.push({ word, from: cells[0], to: cells[cells.length - 1] });
        break;
      }
    }
    if (words.length === 7) return { letters: letters.map(c => c || 'ABCDEFGHILMNOPRSTUY'[int(r, 19)]), words };
  }
}

// ── Memory ──────────────────────────────────────────────────────────────
export const EMBLEMS = ['🕊️', '🔔', '👑', '🎺', '⭐', '🕯️', '🪽', '🌿', '☁️', '🌈'];
export const generatePairs = (seed: number) => shuffle(mulberry32(seed), [...range(10), ...range(10)]);
export const VEIL_ROUNDS = [{ cups: 3, swaps: 5, ms: 520 }, { cups: 4, swaps: 7, ms: 430 }, { cups: 4, swaps: 10, ms: 340 }];
export function generateVeils(seed: number): Array<{ start: number; swaps: Array<[number, number]> }> {
  const r = mulberry32(seed);
  return VEIL_ROUNDS.map(({ cups, swaps }) => ({ start: int(r, cups), swaps: range(swaps).map((): [number, number] => { const a = int(r, cups), b = (a + 1 + int(r, cups - 1)) % cups; return [a, b]; }) }));
}
export { around, range };
