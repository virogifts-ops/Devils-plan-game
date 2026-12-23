// Gold puzzle pieces. Stored apart from campaign progress, so a campaign reset never wipes them.

/** TEST BUILD: every chance is 100% and the feature only appears for the tester names below. Set to false to go live. */
export const GOLD_TEST = true;
export const GOLD_TESTERS = ['jcgolden25'];
export const PIECES_NEEDED = 10;
const KEY = 'devils-plan-gold-v1';

export type SecretId = 'hero' | 'mastery' | 'footer' | 'leaderboard' | 'trials' | 'combo-312' | 'combo-countdown' | 'combo-oath';
export const SECRETS: Array<{ id: SecretId; clue: string }> = [
  { id: 'hero', clue: 'On the campaign board, tap twice on the big “WELCOME TO THE DEVIL’S PLAN” title.' },
  { id: 'trials', clue: 'On the campaign board, tap twice on the words “The Trials”.' },
  { id: 'leaderboard', clue: 'On the campaign board, tap twice on the word “Leaderboard”.' },
  { id: 'mastery', clue: 'Below the trials, tap twice on the words “MASTERY RATING”.' },
  { id: 'footer', clue: 'At the very bottom of the board, tap twice on “AN UNOFFICIAL FAN PROJECT”.' },
  { id: 'combo-312', clue: 'On the campaign board, tap the chapter numbers in this order: 03, then 01, then 02.' },
  { id: 'combo-countdown', clue: 'Count the chapters down: tap the chapter numbers 05, 04, 03, 02, 01 in order.' },
  { id: 'combo-oath', clue: 'Tap “TRUST NO ONE” at the bottom, then chapter number 01, then “TRUST NO ONE” again.' },
];

export type Trial = { seed: number; deadline: number; stage: number };
export type Gold = { pieces: number; key: boolean; found: SecretId[]; perfectClaimed: number[]; trial: Trial | null; messageSeen: boolean; campaignId?: string; campaignFound?: SecretId[] };
export type Popup =
  | { kind: 'piece'; count: number; source: string }
  | { kind: 'clue'; text: string }
  | { kind: 'message' }
  | { kind: 'key' };

const empty = (): Gold => ({ pieces: 0, key: false, found: [], perfectClaimed: [], trial: null, messageSeen: false, campaignId: '', campaignFound: [] });
function load(): Gold { try { return { ...empty(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return empty(); } }
let state: Gold = load();
let queue: Popup[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(f => f());
export function subscribeGold(f: () => void) { listeners.add(f); return () => { listeners.delete(f); }; }
export const getGold = () => state;
export const getQueue = () => queue;
function save(patch: Partial<Gold>) { state = { ...state, ...patch }; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable */ } emit(); }
function push(p: Popup) { queue = [...queue, p]; emit(); }
export function dismissPopup() { queue = queue.slice(1); emit(); }

export function goldEnabled(): boolean {
  if (!GOLD_TEST) return true;
  try { return GOLD_TESTERS.includes((localStorage.getItem('devils-plan-display-name') || '').trim().toLowerCase()); } catch { return false; }
}
export const hasGoldKey = () => goldEnabled() && state.key;
export const goldTrialActive = () => goldEnabled() && !!state.trial;
const roll = (chance: number) => GOLD_TEST || Math.random() < chance;

export function awardPieces(count: number, source: string) {
  const pieces = state.pieces + count;
  save({ pieces });
  push({ kind: 'piece', count, source });
  if (pieces >= PIECES_NEEDED && !state.messageSeen) { save({ messageSeen: true }); push({ kind: 'message' }); }
}
export function maybeClue() {
  if (!roll(0.02)) return;
  const left = SECRETS.filter(s => !state.found.includes(s.id));
  if (left.length) push({ kind: 'clue', text: left[Math.floor(Math.random() * left.length)].clue });
}
export function findSecret(id: SecretId) {
  // The test build lets a secret be found again and again.
  if (!goldEnabled() || (!GOLD_TEST && state.found.includes(id))) return;
  save({ found: [...new Set([...state.found, id])] });
  awardPieces(1, 'Secret discovered');
}
export function goldOnLevelClear(r: { stars: number; firstClear: boolean; chapter: number; chapterCleared: boolean; newChapter: boolean; allFive: boolean }) {
  if (!goldEnabled() || (!GOLD_TEST && r.stars === 0)) return;
  if ((GOLD_TEST || r.firstClear) && roll(0.05)) awardPieces(1, 'Trial cleared');
  if ((GOLD_TEST ? r.chapterCleared : r.newChapter) && roll(0.5)) awardPieces(1, `Chapter ${r.chapter} complete`);
  if (r.allFive && (GOLD_TEST || !state.perfectClaimed.includes(r.chapter))) {
    save({ perfectClaimed: [...new Set([...state.perfectClaimed, r.chapter])] });
    awardPieces(2, `Chapter ${r.chapter} mastered · all five stars`);
  }
  maybeClue();
}
export function goldOnBonusWin() { if (!goldEnabled()) return; if (roll(0.8)) awardPieces(1, 'Bonus game won'); maybeClue(); }
export function goldOnPrisonEscape() { if (!goldEnabled()) return; awardPieces(3, 'Prison escaped'); maybeClue(); }

export const TRIAL_SECONDS = 15 * 60;
export function exchangePiecesForLives(): boolean {
  if (state.pieces < PIECES_NEEDED || state.trial) return false;
  const pieces = state.pieces - PIECES_NEEDED;
  save({ pieces, messageSeen: pieces >= PIECES_NEEDED });
  return true;
}
export function startTrial() {
  if (state.pieces < PIECES_NEEDED || state.trial) return;
  const pieces = state.pieces - PIECES_NEEDED;
  save({ pieces, messageSeen: pieces >= PIECES_NEEDED, trial: { seed: Math.floor(Math.random() * 1e9), deadline: Date.now() + TRIAL_SECONDS * 1000, stage: 0 } });
}
export function advanceTrial() { if (state.trial) save({ trial: { ...state.trial, stage: state.trial.stage + 1 } }); }
export function penaliseTrial(seconds: number) { if (state.trial) save({ trial: { ...state.trial, deadline: state.trial.deadline - seconds * 1000 } }); }
export function endTrial(won: boolean) { save({ trial: null, ...(won ? { key: true } : {}) }); if (won) push({ kind: 'key' }); }

// Tester controls (test build only).
export function testGive(n: number) { awardPieces(n, 'Tester grant'); }
export function testKey() { push({ kind: 'key' }); }
export function testClue() { maybeClue(); }
export function testReset() { queue = []; save(empty()); }
