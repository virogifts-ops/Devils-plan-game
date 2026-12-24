// The Angel's Plan has its own save. The Devil's campaign clock is held whenever the player is up here.
import { GOLD_TESTERS } from '../gold/goldStore';

export type Angel = { devilBeaten: boolean; gatePassed: boolean; earned: boolean; mode: 'devil' | 'angel'; gateOpen: boolean; seal: number; hintUsed: boolean; choirStars: number; skipped: boolean };
const KEY = 'devils-plan-angel-v1';
const empty: Angel = { devilBeaten: false, gatePassed: false, earned: false, mode: 'devil', gateOpen: false, seal: 0, hintUsed: false, choirStars: 0, skipped: false };
function load(): Angel { try { return { ...empty, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...empty }; } }
let state = load();
const listeners = new Set<() => void>();
export const subscribeAngel = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const getAngel = () => state;
function save(patch: Partial<Angel>) {
  state = { ...state, ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
  listeners.forEach(f => f());
  window.dispatchEvent(new CustomEvent('gold-trial'));
}
export const isAngelTester = () => { try { return GOLD_TESTERS.includes((localStorage.getItem('devils-plan-display-name') || '').trim().toLowerCase()); } catch { return false; } };
export const angelHoldsClock = () => state.gateOpen || state.mode === 'angel';
export const markDevilBeaten = () => save({ devilBeaten: true });
export const openGate = () => save({ gateOpen: true });
export const closeGate = () => save({ gateOpen: false });
export const markSkipped = () => save({ skipped: true });
export const nextSeal = () => save({ seal: state.seal + 1 });
export const useGateHint = () => save({ hintUsed: true });
/** `earned` is only true when no seal was skipped and the player truly qualified; only then is the halo shown to others. */
export const passGate = (earned: boolean) => save({ gatePassed: true, gateOpen: false, mode: 'angel', earned: state.earned || earned });
export const setMode = (mode: 'devil' | 'angel') => save({ mode });
export const recordChoir = (stars: number) => save({ choirStars: Math.max(state.choirStars, stars) });
export const resetAngelTest = () => save({ ...empty });
