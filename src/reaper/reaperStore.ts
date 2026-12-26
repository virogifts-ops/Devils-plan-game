// The Grim Reaper comes once per campaign, after the second prison escape. Saved, so closing the app is no way out.
type Stage = 'intro' | 'path' | 'graves' | 'won' | 'lost';
export type Reaper = { escapes: number; done: boolean; active: null | { seed: number; stage: Stage; deadline: number | null } };

const KEY = 'devils-plan-reaper-v1';
const empty: Reaper = { escapes: 0, done: false, active: null };
const load = (): Reaper => { try { return { ...empty, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...empty }; } };
let state = load();
const listeners = new Set<() => void>();
export const subscribeReaper = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const getReaper = () => state;
export const reaperActive = () => !!state.active;
function save(next: Reaper) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
  listeners.forEach(f => f());
  try { window.dispatchEvent(new CustomEvent('gold-trial')); } catch { /* no window */ }
}
const summon = () => ({ seed: Math.floor(Math.random() * 1e9), stage: 'intro' as const, deadline: null });
export function recordPrisonEscape() {
  const escapes = state.escapes + 1;
  const due = escapes >= 2 && !state.done;
  save({ escapes, done: state.done || due, active: due ? summon() : state.active });
}
/** Moves to a part, with its clock not yet running (deadline null) or started. */
export const setStage = (stage: Stage, seconds?: number) => { if (state.active) save({ ...state, active: { ...state.active, stage, deadline: seconds ? Date.now() + seconds * 1000 : null } }); };
export const leaveReaper = () => save({ ...state, active: null });
export const resetReaper = () => save({ ...empty });
export const testReaper = () => save({ ...state, active: summon() });
