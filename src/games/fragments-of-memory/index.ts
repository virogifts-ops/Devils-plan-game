import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';

export interface MemoryConfig { size: number; previewMs: number; }
export interface MemoryState {
  size: number;
  target: number[];
  placements: (number | null)[];
  phase: 'preview' | 'play' | 'won' | 'lost';
  previewEndsAt: number;
  previewMs: number;
  /** Result of the most recent failed CHECK (kept until the next check so wrong squares stay marked while you fix them). */
  lastCheck: { correct: number; total: number; wrong: number[] } | null;
  /** Complete boards submitted with at least one wrong square. */
  wrongChecks: number;
}
/** Wrong complete boards allowed on one pattern before a life is charged and the board resets. */
export const MAX_WRONG_CHECKS = 2;
export type MemoryAction =
  | { type: 'START'; now: number }
  | { type: 'PLACE'; cell: number; fragment: number }
  | { type: 'CLEAR'; cell: number }
  | { type: 'CHECK' };

export const fragmentsOfMemory: GameModule<MemoryState, MemoryConfig, MemoryAction> = {
  id: 'fragments-of-memory',
  meta: { name: 'Fragments of Memory', chapter: 1, difficulty: 1, skills: ['memory'], origin: 'S1' },
  generate(seed, config) {
    const rng = mulberry32(seed);
    const count = config.size * config.size;
    const target = Array.from({ length: count }, () => Math.floor(rng() * 6));
    return {
      size: config.size,
      target,
      placements: Array(count).fill(null),
      phase: 'preview',
      previewEndsAt: 0,
      previewMs: config.previewMs,
      lastCheck: null,
      wrongChecks: 0
    };
  },
  reduce(state, action) {
    if (action.type === 'START' && state.phase === 'preview') {
      return { ...state, previewEndsAt: action.now + state.previewMs, phase: 'play' };
    }
    if (state.phase !== 'play' || state.wrongChecks >= MAX_WRONG_CHECKS) return state;
    if (action.type === 'PLACE') {
      if (!Number.isInteger(action.cell) || action.cell < 0 || action.cell >= state.placements.length) return state;
      if (!Number.isInteger(action.fragment) || action.fragment < 0 || action.fragment > 5) return state;
      const placements = [...state.placements];
      placements[action.cell] = action.fragment;
      return { ...state, placements };
    }
    if (action.type === 'CLEAR') {
      if (!Number.isInteger(action.cell) || action.cell < 0 || action.cell >= state.placements.length) return state;
      const placements = [...state.placements];
      placements[action.cell] = null;
      return { ...state, placements };
    }
    if (action.type === 'CHECK') {
      const correct = state.placements.reduce<number>((total, value, index) => total + (value === state.target[index] ? 1 : 0), 0);
      const total = state.target.length;
      const wrong = state.target.flatMap((value, index) => (state.placements[index] === value ? [] : [index]));
      if (correct === total) return { ...state, phase: 'won', lastCheck: { correct, total, wrong } };
      const complete = state.placements.every(value => value !== null);
      const wrongChecks = state.wrongChecks + (complete ? 1 : 0);
      return { ...state, phase: 'play', lastCheck: { correct, total, wrong }, wrongChecks };
    }
    return state;
  },
  isWon: state => state.phase === 'won',
  isLost: state => state.phase === 'lost',
  hint(state, tier): HintPayload {
    const wrong = state.placements.findIndex((value, index) => value !== null && value !== state.target[index]);
    const cell = wrong >= 0 ? wrong : state.placements.findIndex(value => value === null);
    if (tier === 1) return { tier, type: 'nudge', text: 'Look for the pieces with the most distinctive colours first.' };
    if (tier === 2) return { tier, type: 'reveal', cell: cell < 0 ? undefined : [Math.floor(cell / state.size), cell % state.size] };
    const remaining = state.placements.filter((value, index) => value !== state.target[index]).length;
    if(remaining===0)return {tier,type:'solveStep',text:'All fragments are correctly placed.'};
    return { tier, type: 'solveStep', text: remaining <= 1 ? `Only one position remains: row ${Math.floor(cell/state.size)+1}, column ${cell%state.size+1}. Compare its neighbouring colours and shapes to identify the final fragment.` : 'The highlighted position is one of the most constrained. Compare its neighbouring fragments before deciding which piece belongs there.', action: remaining <= 1 || cell < 0 ? undefined : { type: 'PLACE', cell, fragment: state.target[cell] } };
  },
  progress: state => state.placements.reduce<number>((total, value, index) => total + (value === state.target[index] ? 1 : 0), 0) / state.target.length
};