import { mulberry32 } from '../engine/rng';

const shuffle = <T,>(a: T[], r: () => number) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// Chamber 2: recall a five-sigil sequence in reverse.
export function sigilSequence(seed: number, length = 5, cells = 16): number[] {
  const r = mulberry32(seed + 11); const out: number[] = [];
  while (out.length < length) { const c = Math.floor(r() * cells); if (c !== out[out.length - 1]) out.push(c); }
  return out;
}

// Chamber 2: five relics and five wax seals in five alcoves.
export const RELICS = ['Crown', 'Dagger', 'Eye', 'Moon', 'Serpent'];
export const SEALS = ['Red', 'Black', 'White', 'Gold', 'Blue'];
export type Clue = { type: 'same' | 'next' | 'before' | 'adjacent' | 'apart' | 'end'; a: number; b: number };
const itemName = (i: number) => i < 5 ? `the ${RELICS[i]}` : `the ${SEALS[i - 5]} seal`;
export function clueText(c: Clue): string {
  const a = itemName(c.a), b = itemName(c.b), A = a[0].toUpperCase() + a.slice(1);
  if (c.type === 'same') return `${A} shares an alcove with ${b}.`;
  if (c.type === 'next') return `${A} sits immediately left of ${b}.`;
  if (c.type === 'before') return `${A} is somewhere to the left of ${b}.`;
  if (c.type === 'adjacent') return `${A} is in an alcove beside ${b}.`;
  if (c.type === 'apart') return `${A} is neither with nor beside ${b}.`;
  return `${A} is in an end alcove.`;
}
/** pos[item] = alcove 0-4; items 0-4 are relics, 5-9 are seals. */
export function clueHolds(c: Clue, pos: number[]): boolean {
  const a = pos[c.a], b = pos[c.b];
  if (c.type === 'same') return a === b;
  if (c.type === 'next') return a + 1 === b;
  if (c.type === 'before') return a < b;
  if (c.type === 'adjacent') return Math.abs(a - b) === 1;
  if (c.type === 'apart') return Math.abs(a - b) > 1;
  return a === 0 || a === 4;
}
const perms = (a: number[]): number[][] => a.length <= 1 ? [a] : a.flatMap((v, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [v, ...p]));
export function allArrangements(): number[][] { const p = perms([0, 1, 2, 3, 4]); return p.flatMap(x => p.map(y => [...x, ...y])); }
export function alcovePuzzle(seed: number): { solution: number[]; clues: Clue[] } {
  const r = mulberry32(seed + 22);
  const solution = [...shuffle([0, 1, 2, 3, 4], r), ...shuffle([0, 1, 2, 3, 4], r)];
  const pool: Clue[] = [];
  for (let a = 0; a < 10; a++) {
    if (clueHolds({ type: 'end', a, b: a }, solution)) pool.push({ type: 'end', a, b: a });
    for (let b = 0; b < 10; b++) if (a !== b) for (const type of ['same', 'next', 'before', 'adjacent', 'apart'] as const) {
      if (type === 'same' && (a < 5) === (b < 5)) continue;
      const c = { type, a, b }; if (clueHolds(c, solution)) pool.push(c);
    }
  }
  const all = allArrangements(); let left = all; let clues: Clue[] = [];
  for (const c of shuffle(pool, r)) {
    const next = left.filter(p => clueHolds(c, p));
    if (next.length < left.length) { clues.push(c); left = next; }
    if (left.length === 1) break;
  }
  for (const c of [...clues]) {
    const without = clues.filter(x => x !== c);
    if (all.filter(p => without.every(x => clueHolds(x, p))).length === 1) clues = without;
  }
  return { solution, clues: shuffle(clues, r) };
}

// Chamber 3: rotate conduits until every tile is fed. Bits: N=1 E=2 S=4 W=8.
export const SIZE = 5;
export const rotate = (m: number) => ((m << 1) | (m >> 3)) & 15;
const DIRS = [{ bit: 1, back: 4, dx: 0, dy: -1 }, { bit: 2, back: 8, dx: 1, dy: 0 }, { bit: 4, back: 1, dx: 0, dy: 1 }, { bit: 8, back: 2, dx: -1, dy: 0 }];
const step = (i: number, d: typeof DIRS[number]) => { const x = i % SIZE + d.dx, y = Math.floor(i / SIZE) + d.dy; return x < 0 || y < 0 || x >= SIZE || y >= SIZE ? -1 : y * SIZE + x; };
export const SOURCE = 12;
export function conduitPuzzle(seed: number): { solution: number[]; start: number[] } {
  const r = mulberry32(seed + 33); const solution = Array<number>(SIZE * SIZE).fill(0); const seen = new Set([SOURCE]);
  while (seen.size < SIZE * SIZE) {
    const edges = [...seen].flatMap(i => DIRS.map(d => ({ i, d, j: step(i, d) })).filter(e => e.j >= 0 && !seen.has(e.j)));
    const e = edges[Math.floor(r() * edges.length)];
    solution[e.i] |= e.d.bit; solution[e.j] |= e.d.back; seen.add(e.j);
  }
  const start = solution.map(m => { let v = m; for (let k = Math.floor(r() * 4); k > 0; k--) v = rotate(v); return v; });
  if (conduitSolved(start)) { const scramble = start.findIndex(mask => rotate(mask) !== mask); if (scramble >= 0) start[scramble] = rotate(start[scramble]); }
  return { solution, start };
}
export function fedTiles(tiles: number[]): Set<number> {
  const fed = new Set([SOURCE]); const todo = [SOURCE];
  while (todo.length) { const i = todo.pop()!; for (const d of DIRS) { const j = step(i, d); if (j >= 0 && !fed.has(j) && (tiles[i] & d.bit) && (tiles[j] & d.back)) { fed.add(j); todo.push(j); } } }
  return fed;
}
export function conduitSolved(tiles: number[]): boolean {
  if (fedTiles(tiles).size !== SIZE * SIZE) return false;
  return tiles.every((m, i) => DIRS.every(d => { if (!(m & d.bit)) return true; const j = step(i, d); return j >= 0 && !!(tiles[j] & d.back); }));
}

// Chamber 4: each earlier chamber yields three letters, shifted by its number.
export const VAULT_WORDS = [
  { word: 'LABYRINTH', riddle: 'Built so that whatever goes in does not come out.' },
  { word: 'CHECKMATE', riddle: 'After this move there are no more moves.' },
  { word: 'SACRIFICE', riddle: 'Give something up now to win later.' },
  { word: 'HOURGLASS', riddle: 'It spends your fate one grain at a time.' },
  { word: 'ALCHEMIST', riddle: 'Chased the very metal you have been collecting.' },
  { word: 'STRATAGEM', riddle: 'A trick dressed up as a plan.' },
];
export const shiftWord = (s: string, n: number) => s.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + n + 26) % 26 + 65));
export function vaultWord(seed: number) {
  const r = mulberry32(seed + 44);
  const pick = VAULT_WORDS[Math.floor(r() * VAULT_WORDS.length)];
  const letters = shuffle(pick.word.split(''), r).join('');
  return { ...pick, fragments: [0, 1, 2].map(i => shiftWord(letters.slice(i * 3, i * 3 + 3), i + 1)) };
}
