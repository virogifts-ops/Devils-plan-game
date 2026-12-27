// The Curse of Greed. Kept apart from campaign progress, so a new campaign never washes it off.
// Test accounts are excused by the callers, never cursed by their own secret controls.
const KEY = 'devils-plan-curse-v1';
export type CurseView = 'cursed' | 'paid' | 'shaman' | 'barred' | 'washed' | null;
/** `deaths` counts game overs in a row while cursed; `gift` is the pieces still to be handed over. */
type State = { cursed: boolean; view: CurseView; strikes: number; deaths: number; gift: boolean };

function load(): State {
  const fresh: State = { cursed: false, view: null, strikes: 0, deaths: 0, gift: false };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh;
    if (raw === '1') return { ...fresh, cursed: true };
    const saved = JSON.parse(raw);
    return { ...fresh, cursed: true, deaths: saved.deaths || 0, gift: !!saved.gift };
  } catch { return fresh; }
}
let state: State = load();
/** The pieces are only ever paid once, however many times the curse returns. */
const PAID = 'devils-plan-curse-paid';
const paid = () => { try { return localStorage.getItem(PAID) === '1'; } catch { return false; } };
const markPaid = () => { try { localStorage.setItem(PAID, '1'); } catch { /* storage unavailable */ } };
if (state.cursed && !state.gift) markPaid();
const listeners = new Set<() => void>();
function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  try { if (state.cursed) localStorage.setItem(KEY, JSON.stringify({ deaths: state.deaths, gift: state.gift })); else localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
  listeners.forEach(f => f());
}
export const subscribeCurse = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const getCurse = () => state;
export const isCursed = () => state.cursed;
/** What one failure costs. */
export const curseCost = () => state.cursed ? 2 : 1;
/** Curses the player, or reminds one already cursed. */
export const curseForGreed = () => set(state.cursed ? { view: 'paid' } : { cursed: true, view: 'cursed', deaths: 0, gift: !paid() });
/** True once per curse: the pieces owed for the greed that earned it. */
export const takeCurseGift = () => { if (!state.gift) return false; markPaid(); set({ gift: false }); return true; };
/** Two game overs in a row burn the curse away. */
export const curseDeath = () => { if (state.cursed) set(state.deaths >= 1 ? { cursed: false, deaths: 0, view: 'washed' } : { deaths: state.deaths + 1 }); };
/** Choosing to start again breaks the run of game overs. */
export const curseStreakBroken = () => { if (state.cursed && state.deaths) set({ deaths: 0 }); };
/** While cursed, Heaven's Gate stays shut. */
export const barFromHeaven = () => { if (state.cursed) set({ view: 'barred' }); return state.cursed; };
/** Plays the curse symbols over a failure. */
export const curseStrike = () => { if (state.cursed) set({ strikes: state.strikes + 1 }); };
export const meetShaman = () => { if (state.cursed) set({ view: 'shaman' }); };
export const closeCurseView = () => set({ view: null });
export const liftCurse = () => set({ cursed: false });
/** The shaman takes half of what remains, rounded down, so he never takes a last life. */
export const shamanPrice = (lives: number) => Math.floor(Math.max(0, lives) / 2);
export const LIVES_HALVED = 'curse-halve-lives';
