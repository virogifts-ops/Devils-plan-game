import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';

export interface LinkConfig { size: number; }
export interface LinkState { size: number; pairs: [number, number][]; paths: number[][]; phase: 'play' | 'won'; }
export type LinkAction = { type: 'SET_PATH'; pair: number; cells: number[] };
const adjacent = (a: number, b: number, size: number) =>
  Math.abs(Math.floor(a / size) - Math.floor(b / size)) + Math.abs((a % size) - (b % size)) === 1;

export const colorLink: GameModule<LinkState, LinkConfig, LinkAction> = {
  id: 'color-link',
  meta: { name: 'Color Link', chapter: 1, difficulty: 3, skills: ['spatial', 'planning'], origin: 'S3' },
  generate(seed, config) {
    const rng = mulberry32(seed);
    const size = config.size;
    const cells = Array.from({ length: size * size }, (_, i) => i);
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    const pairs: [number, number][] = [];
    for (let i = 0; i < 3; i++) pairs.push([cells[i * 2], cells[i * 2 + 1]]);
    return { size, pairs, paths: [], phase: 'play' };
  },
  reduce(state, action) {
    if (state.phase !== 'play' || action.pair < 0 || action.pair >= state.pairs.length) return state;
    const path = action.cells;
    if (path.length < 2 || path[0] !== state.pairs[action.pair][0] || path[path.length - 1] !== state.pairs[action.pair][1]) return state;
    if (path.some((cell, i) => !Number.isInteger(cell) || cell < 0 || cell >= state.size * state.size || (i > 0 && !adjacent(path[i - 1], cell, state.size)))) return state;
    if (new Set(path).size !== path.length) return state;
    const otherCells = state.paths.filter((_, i) => i !== action.pair).flat();
    if (path.some(cell => otherCells.includes(cell))) return state;
    const paths = [...state.paths];
    paths[action.pair] = [...path];
    return { ...state, paths, phase: paths.length === state.pairs.length && paths.every(Boolean) ? 'won' : 'play' };
  },
  isWon: state => state.phase === 'won',
  isLost: () => false,
  hint(state, tier): HintPayload {
    if (tier === 1) return { tier, type: 'nudge', text: 'Trace short routes first and avoid crossing another colour’s route.' };
    if (tier === 2) return { tier, type: 'reveal', cell: [0, 0] };
    return { tier, type: 'solveStep', text: 'Connect each pair with a continuous, non-overlapping orthogonal path.' };
  },
  progress: state => state.paths.filter(Boolean).length / state.pairs.length
};