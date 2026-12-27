// The Curse of Greed. Kept apart from campaign progress, so a new campaign never washes it off.
// Test accounts are excused by the callers, never cursed by their own secret controls.
const KEY = 'devils-plan-curse-v1';
export type CurseView = 'cursed' | 'shaman' | null;
type State = { cursed: boolean; view: CurseView; strikes: number };

function load(): boolean { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } }
let state: State = { cursed: load(), view: null, strikes: 0 };
const listeners = new Set<() => void>();
function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  try { if (state.cursed) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
  listeners.forEach(f => f());
}
export const subscribeCurse = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const getCurse = () => state;
export const isCursed = () => state.cursed;
/** What one failure costs. */
export const curseCost = () => state.cursed ? 2 : 1;
/** Curses the player, or reminds one already cursed. */
export const curseForGreed = () => set({ cursed: true, view: 'cursed' });
/** Plays the curse symbols over a failure. */
export const curseStrike = () => { if (state.cursed) set({ strikes: state.strikes + 1 }); };
export const meetShaman = () => { if (state.cursed) set({ view: 'shaman' }); };
export const closeCurseView = () => set({ view: null });
export const liftCurse = () => set({ cursed: false });
/** The shaman takes half of what remains, rounded down, so he never takes a last life. */
export const shamanPrice = (lives: number) => Math.floor(Math.max(0, lives) / 2);
export const LIVES_HALVED = 'curse-halve-lives';
