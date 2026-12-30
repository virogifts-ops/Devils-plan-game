// Rules for the final level: once started it can only be left by winning or losing every life.
import { GOLD_TESTERS } from './gold/goldStore';

export const FINALE_ID = 50;
export const FINALE_ATTEMPTS = [5, 4, 3, 2, 1];
export const FINALE_MIN_LIVES = 5;
const LOCK = 'devils-plan-finale-active';
const STAGE = 'devils-plan-finale-stage-v2';
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* storage unavailable */ } };

/** The test account may leave, skip questions and can never be wiped by the finale. */
export const isFinaleTester = () => GOLD_TESTERS.includes((read('devils-plan-display-name') || '').trim().toLowerCase());
export const finaleActive = () => read(LOCK) === '1';

const SKIPPED = 'devils-plan-finale-skipped';
export const markFinaleSkipped = () => write(SKIPPED, '1');
export const finaleWasSkipped = () => read(SKIPPED) === '1';

export function loadFinaleStage(): { stage: number; tries: number } {
  try { const v = JSON.parse(read(STAGE) || ''); if (v.stage >= 0 && v.stage < FINALE_ATTEMPTS.length && v.tries >= 0 && v.tries < FINALE_ATTEMPTS[v.stage]) return v; } catch { /* fresh run */ }
  return { stage: 0, tries: 0 };
}
export const saveFinaleStage = (stage: number, tries: number) => write(STAGE, JSON.stringify({ stage, tries }));
export const clearFinaleStage = () => { write(STAGE, null); write(SKIPPED, null); };

/** The campaign clock is paused while the lock is held; the event tells the app to pause or resume. */
export function setFinaleActive(active: boolean) {
  write(LOCK, active ? '1' : null);
  if (!active) clearFinaleStage();
  window.dispatchEvent(new CustomEvent('gold-trial'));
}
