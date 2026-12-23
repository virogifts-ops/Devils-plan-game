export interface CursedPuzzle { size: number; cells: number[]; cursed: number[]; safeRows: number[]; safeCols: number[] }

/** Count permutations (one cursed cell per row and column) consistent with every safe total; stops at 2. */
export function countConsistent(size: number, cells: number[], safeRows: number[], safeCols: number[]): number {
  const rowSum = Array.from({ length: size }, (_, r) => cells.slice(r * size, r * size + size).reduce((a, b) => a + b, 0));
  const colSum = Array.from({ length: size }, (_, c) => Array.from({ length: size }, (_, r) => cells[r * size + c]).reduce((a, b) => a + b, 0));
  let found = 0;
  const used = Array<boolean>(size).fill(false);
  const pick: number[] = [];
  const rec = (r: number) => {
    if (found > 1) return;
    if (r === size) { found++; return; }
    for (let c = 0; c < size; c++) {
      if (used[c]) continue;
      const v = cells[r * size + c];
      if (rowSum[r] - v !== safeRows[r] || colSum[c] - v !== safeCols[c]) continue;
      used[c] = true; pick.push(c); rec(r + 1); pick.pop(); used[c] = false;
    }
  };
  rec(0);
  return found;
}

/** A grid with one cursed cell per row and column, solvable only by combining the row and column clues. */
export function generateCursedGrid(seed: number, size: 4 | 5): CursedPuzzle {
  let x = seed >>> 0;
  const rng = () => { x += 0x6D2B79F5; let t = x; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let attempt = 0; attempt < 5000; attempt++) {
    const cells = Array.from({ length: size * size }, () => 1 + Math.floor(rng() * 9));
    const perm = Array.from({ length: size }, (_, i) => i);
    for (let i = size - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    const cursed = perm.map((c, r) => r * size + c);
    const safeRows = Array.from({ length: size }, (_, r) => cells.slice(r * size, r * size + size).reduce((a, b) => a + b, 0) - cells[r * size + perm[r]]);
    const safeCols = Array.from({ length: size }, (_, c) => Array.from({ length: size }, (_, r) => cells[r * size + c]).reduce((a, b) => a + b, 0) - cells[perm.indexOf(c) * size + c]);
    if (countConsistent(size, cells, safeRows, safeCols) === 1) return { size, cells, cursed, safeRows, safeCols };
  }
  return { size: 3, cells: [2, 9, 4, 5, 6, 3, 8, 1, 7], cursed: [0, 4, 8], safeRows: [13, 8, 9], safeCols: [13, 10, 7] };
}

export interface ZombieRules { start: number; infect: number; recover: number; quarantineRound: number; quarantine: number; rounds: number }
export interface ZombiePuzzle { rules: ZombieRules; expected: number[] }

export function simulateZombies(r: ZombieRules): number[] {
  const out: number[] = [];
  let total = r.start;
  for (let round = 1; round <= r.rounds; round++) {
    total = total + total * r.infect - r.recover;
    if (round === r.quarantineRound) total -= r.quarantine;
    out.push(total);
  }
  return out;
}

export function generateZombies(seed: number): ZombiePuzzle {
  let x = (seed >>> 0) + 17;
  const rng = () => { x += 0x6D2B79F5; let t = x; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = (lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
  for (let i = 0; i < 100; i++) {
    const rules: ZombieRules = { start: int(2, 3), infect: int(1, 2), recover: int(1, 2), quarantineRound: int(2, 4), quarantine: int(2, 5), rounds: 5 };
    const expected = simulateZombies(rules);
    if (expected.every(v => v > 0 && v <= 150)) return { rules, expected };
  }
  const rules: ZombieRules = { start: 2, infect: 1, recover: 1, quarantineRound: 3, quarantine: 3, rounds: 5 };
  return { rules, expected: simulateZombies(rules) };
}
