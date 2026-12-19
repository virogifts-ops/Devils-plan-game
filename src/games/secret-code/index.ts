import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';

export interface CodeConfig { length: number; maxGuesses: number; }
export interface CodeGuess { digits: number[]; exact: number; misplaced: number; }
export interface CodeState { secret: number[]; guesses: CodeGuess[]; phase: 'play' | 'won' | 'lost'; maxGuesses: number; }
export type CodeAction = { type: 'GUESS'; digits: number[] };

export const secretCode: GameModule<CodeState, CodeConfig, CodeAction> = {
  id: 'secret-code',
  meta: { name: 'Secret Code', chapter: 1, difficulty: 2, skills: ['deduction', 'logic'], origin: 'S3' },
  generate(seed, config) {
    const rng = mulberry32(seed);
    const secret: number[] = [];
    while (secret.length < config.length) {
      const digit = Math.floor(rng() * 6);
      if (!secret.includes(digit)) secret.push(digit);
    }
    return { secret, guesses: [], phase: 'play', maxGuesses: config.maxGuesses };
  },
  reduce(state, action) {
    if (state.phase !== 'play' || action.digits.length !== state.secret.length) return state;
    if (action.digits.some(d => !Number.isInteger(d) || d < 0 || d > 5) || new Set(action.digits).size !== action.digits.length) return state;
    const exact = action.digits.filter((digit, i) => digit === state.secret[i]).length;
    const shared = action.digits.filter(digit => state.secret.includes(digit)).length;
    const guess: CodeGuess = { digits: [...action.digits], exact, misplaced: shared - exact };
    const guesses = [...state.guesses, guess];
    return { ...state, guesses, phase: exact === state.secret.length ? 'won' : guesses.length >= state.maxGuesses ? 'lost' : 'play' };
  },
  isWon: state => state.phase === 'won',
  isLost: state => state.phase === 'lost',
  hint(state, tier): HintPayload {
    if (tier === 1) return { tier, type: 'nudge', text: 'Use exact matches to lock positions; misplaced matches tell you which digits belong elsewhere.' };
    if (tier === 2) {
      const index = state.secret.findIndex((digit, i) => !state.guesses.some(g => g.digits[i] === digit));
      return { tier, type: 'reveal', cell: [0, Math.max(0, index)], text: `Position ${Math.max(0, index) + 1} of the code has not yet been matched by any of your guesses.` };
    }
    const candidates = state.secret.map((_, index) => ({ type: 'GUESS', digits: state.secret.map((d, i) => i === index ? d : (d + 1) % 6) }));
    return { tier, type: 'solveStep', text: 'The secret uses distinct digits. Compare each guess against the feedback before committing.' , action: candidates[0] };
  },
  progress: state => Math.min(1, state.guesses.length / state.maxGuesses)
};