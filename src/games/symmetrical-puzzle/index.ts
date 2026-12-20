import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';

export interface SymmetryConfig { size: number }
export interface SymmetryState { size: number; target: boolean[]; filled: boolean[]; phase: 'play' | 'won' }
export type SymmetryAction = { type: 'TOGGLE'; cell: number } | { type: 'CHECK' };

/** The left half (and centre column) is given; the player rebuilds the right half as a mirror image. */
export const symmetryLocked = (size: number, cell: number): boolean => cell % size < Math.ceil(size / 2);

export const symmetricalPuzzle: GameModule<SymmetryState, SymmetryConfig, SymmetryAction> = {
  id: 'symmetrical-puzzle',
  meta: { name: 'Symmetrical Puzzle', chapter: 1, difficulty: 2, skills: ['spatial', 'logic'], origin: 'S3' },
  generate(seed, cfg) {
    const rng = mulberry32(seed);
    const size = cfg.size;
    const target: boolean[] = Array(size * size).fill(false);
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < Math.ceil(size / 2); c++) {
        const v = rng() > 0.45;
        target[r * size + c] = v;
        target[r * size + (size - 1 - c)] = v;
      }
    }
    // Guarantee the puzzle has real work in it: at least three squares to mirror across.
    const mirrored = () => target.filter((v, i) => v && i % size < Math.floor(size / 2)).length;
    for (let r = 0; mirrored() < 3 && r < size; r++) {
      const c = r % Math.max(1, Math.floor(size / 2));
      target[r * size + c] = true;
      target[r * size + (size - 1 - c)] = true;
    }
    const filled = target.map((v, i) => symmetryLocked(size, i) && v);
    return { size, target, filled, phase: 'play' };
  },
  reduce(s, a) {
    if (s.phase === 'won') return s;
    if (a.type === 'CHECK') return s.filled.every((v, i) => v === s.target[i]) ? { ...s, phase: 'won' } : s;
    if (a.cell < 0 || a.cell >= s.filled.length || symmetryLocked(s.size, a.cell)) return s;
    const filled = [...s.filled];
    filled[a.cell] = !filled[a.cell];
    return { ...s, filled, phase: filled.every((v, i) => v === s.target[i]) ? 'won' : 'play' };
  },
  isWon: s => s.phase === 'won',
  isLost: () => false,
  hint(s, tier): HintPayload {
    const i = s.target.findIndex((v, n) => v !== s.filled[n]);
    const at: [number, number] | undefined = i < 0 ? undefined : [Math.floor(i / s.size), i % s.size];
    return tier === 1
      ? { tier, type: 'nudge', text: 'The shaded left side is fixed. Copy it onto the right as a mirror image.' }
      : tier === 2
        ? { tier, type: 'reveal', cell: at }
        : { tier, type: 'solveStep', text: at ? `Toggle row ${at[0] + 1}, column ${at[1] + 1}.` : 'The pattern is complete.' };
  },
  progress: s => s.filled.filter((v, i) => v === s.target[i]).length / s.target.length
};
