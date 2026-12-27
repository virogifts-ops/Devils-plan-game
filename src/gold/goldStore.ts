import { curseForGreed } from '../curse/curseStore';

// Gold puzzle pieces. Stored apart from campaign progress, so a campaign reset never wipes them.

// The gold-piece feature is live for every player. These accounts retain the private tester experience.
export const GOLD_TESTERS = ['jcgolden25'];
export const isGoldTester = (): boolean => {
  try { return GOLD_TESTERS.includes((localStorage.getItem('devils-plan-display-name') || '').trim().toLowerCase()); } catch { return false; }
};
export const PIECES_NEEDED = 10;
const KEY = 'devils-plan-gold-v1';

export type SecretId = 'hero' | 'mastery' | 'footer' | 'leaderboard' | 'trials' | 'combo-312' | 'combo-countdown' | 'combo-oath';
export const SECRETS: Array<{ id: SecretId; clue: string }> = [
  { id: 'hero', clue: 'On the campaign board, tap twice on the big “WELCOME TO THE DEVIL’S PLAN” title.' },
  { id: 'trials', clue: 'A secret tapping combination is hidden on the campaign board.' },
  { id: 'leaderboard', clue: 'On the campaign board, tap twice on the word “Leaderboard”.' },
  { id: 'mastery', clue: 'Below the trials, tap twice on the words “MASTERY RATING”.' },
  { id: 'footer', clue: 'At the very bottom of the board, tap twice on “AN UNOFFICIAL FAN PROJECT”.' },
  { id: 'combo-312', clue: 'On the campaign board, tap the chapter numbers in this order: 03, then 01, then 02.' },
  { id: 'combo-countdown', clue: 'Count the chapters down: tap the chapter numbers 05, 04, 03, 02, 01 in order.' },
  { id: 'combo-oath', clue: 'Tap “TRUST NO ONE” at the bottom, then chapter number 01, then “TRUST NO ONE” again.' },
];

export type Trial = { seed: number; deadline: number; stage: number };
export type Gold = { pieces: number; key: boolean; found: SecretId[]; perfectClaimed: number[]; trial: Trial | null; messageSeen: boolean; campaignId?: string; backdoorCampaign?: string; campaignFound?: SecretId[]; tapPatterns?: Record<string, string[]>; usedTapPatterns?: string[] };
export type Popup =
  | { kind: 'piece'; count: number; source: string }
  | { kind: 'clue'; text: string }
  | { kind: 'message' }
  | { kind: 'key' }
  | { kind: 'lives' }
  | { kind: 'forge' };

const empty = (): Gold => ({ pieces: 0, key: false, found: [], perfectClaimed: [], trial: null, messageSeen: false, campaignId: '', campaignFound: [], tapPatterns: {}, usedTapPatterns: [] });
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
function awardPieces(count: number, source: string) {
  if (count <= 0) return;
  const nextPieces = state.pieces + count;
  const shouldShowChoice = nextPieces >= PIECES_NEEDED && !state.messageSeen;
  save({ pieces: nextPieces, messageSeen: shouldShowChoice ? true : state.messageSeen });
  push({ kind: 'piece', count, source });
  if (shouldShowChoice) push({ kind: 'message' });
}
export function dismissPopup() { queue = queue.slice(1); emit(); }

export function goldEnabled(): boolean { return true; }
export const hasGoldKey = () => goldEnabled() && state.key;
export const goldTrialActive = () => goldEnabled() && !!state.trial;
const roll = (chance: number) => isGoldTester() || Math.random() < chance;

// “The Trials” is not a secret spot: three taps there open the back door to Heaven's Gate.
const TAP_SPOTS = ['hero', 'leaderboard', 'mastery', 'footer', 'oath', 'c1', 'c2', 'c3', 'c4', 'c5'];
const TAP_PATTERN_COUNT = SECRETS.length;
const containsSequence = (whole: string[], part: string[]) =>
  part.length <= whole.length && whole.some((_, i) => whole.slice(i, i + part.length).join(',') === part.join(','));
export function makeTapPatterns(excluded: string[] = []): Record<string, string[]> {
  const patterns: Record<string, string[]> = {};
  const previous = new Set(excluded);
  const current: string[][] = [];
  const create = () => {
    const lengthRoll = Math.random();
    const length = lengthRoll < 0.62 ? 2 : lengthRoll < 0.84 ? 3 : lengthRoll < 0.95 ? 4 : 5; // Usually 2; occasional 3–5 tap recipes.
    const sequence: string[] = [];
    if (Math.random() >= 0.58) {
      const spot = TAP_SPOTS[Math.floor(Math.random() * TAP_SPOTS.length)];
      for (let i = 0; i < length; i++) sequence.push(spot);
    } else {
      while (sequence.length < length) {
        const spot = TAP_SPOTS[Math.floor(Math.random() * TAP_SPOTS.length)];
        if (sequence.length === 0 || spot !== sequence[sequence.length - 1]) sequence.push(spot);
      }
    }
    return sequence;
  };
  for (const secret of SECRETS) {
    let sequence = create();
    // A shorter recipe must not fire midway through a longer recipe (or vice versa).
    // Otherwise one randomly generated secret can make another impossible to discover.
    for (let attempt = 0; attempt < 500; attempt++) {
      const key = sequence.join(',');
      const overlapsCurrent = current.some(other => containsSequence(sequence, other) || containsSequence(other, sequence));
      if (!previous.has(key) && !overlapsCurrent) break;
      sequence = create();
    }
    patterns[secret.id] = sequence;
    current.push(sequence);
  }
  return patterns;
}
/** Saves from before the back door may hide pieces on “The Trials”. Move just those, so other clues still hold. */
function moveSecretsOffTrials() {
  const patterns = { ...state.tapPatterns };
  const stale = Object.keys(patterns).filter(id => patterns[id].includes('trials'));
  if (!stale.length) return;
  const kept = Object.keys(patterns).filter(id => !stale.includes(id)).map(id => patterns[id]);
  for (const id of stale) {
    let next: string[] = [];
    for (let attempt = 0; attempt < 100; attempt++) {
      next = makeTapPatterns(state.usedTapPatterns || [])[id];
      if (!kept.some(other => containsSequence(next, other) || containsSequence(other, next))) break;
    }
    patterns[id] = next;
    kept.push(next);
  }
  save({ tapPatterns: patterns });
}
export function ensureGoldCampaign() {
  moveSecretsOffTrials();
  if (state.campaignId && state.tapPatterns && Object.keys(state.tapPatterns).length === TAP_PATTERN_COUNT) return;
  const used = state.usedTapPatterns || [];
  save({ campaignId: state.campaignId || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()), campaignFound: state.campaignFound || [], tapPatterns: makeTapPatterns(used), usedTapPatterns: used });
}
/** A new Devil's campaign starts with empty hands. Heaven's Key, once won, is kept. */
export const resetPieces = () => save({ pieces: 0, messageSeen: false });
export function beginGoldCampaign(campaignId: string) {
  if (!campaignId || state.campaignId === campaignId) return;
  const previous = Object.values(state.tapPatterns || {}).map(pattern => pattern.join(','));
  const used = [...new Set([...(state.usedTapPatterns || []), ...previous])];
  save({ campaignId, campaignFound: [], tapPatterns: makeTapPatterns(used), usedTapPatterns: used });
}
export function recordSecretTap(spot: string, history: string[]): { history: string[]; found: SecretId | null } {
  ensureGoldCampaign();
  const next = [...history, spot].slice(-5);
  const patterns = state.tapPatterns || {};
  const alreadyFound = state.campaignFound || [];
  for (const secret of SECRETS) {
    const pattern = patterns[secret.id] || [];
    if (pattern.length && next.length >= pattern.length && next.slice(-pattern.length).join(',') === pattern.join(',')) {
      // Going back for a piece already taken is greed.
      if (!isGoldTester() && alreadyFound.includes(secret.id)) { curseForGreed(); return { history: [], found: null }; }
      findSecret(secret.id);
      return { history: [], found: secret.id };
    }
  }
  return { history: next, found: null };
}
function clueFor(id: SecretId): string {
  const sequence = state.tapPatterns?.[id] || [];
  const names: Record<string, string> = { hero: 'the welcome title', leaderboard: 'Leaderboard', mastery: 'Mastery Rating', footer: 'the footer message', oath: 'Trust No One', c1: 'Chapter 01', c2: 'Chapter 02', c3: 'Chapter 03', c4: 'Chapter 04', c5: 'Chapter 05' };
  return `On the campaign board, tap ${sequence.map(s => names[s] || s).join(' → ')} in that exact order.`;
}
export function maybeClue() {
  ensureGoldCampaign();
  if (!roll(0.02)) return;
  const left = SECRETS.filter(s => isGoldTester() || !(state.campaignFound || []).includes(s.id));
  if (left.length) push({ kind: 'clue', text: clueFor(left[Math.floor(Math.random() * left.length)].id) });
}
export function findSecret(id: SecretId) {
  if (!goldEnabled()) return;
  const campaignFound = state.campaignFound || [];
  // Test accounts may repeat discoveries; normal players get each generated recipe once per campaign.
  if (!isGoldTester() && campaignFound.includes(id)) return;
  save({ found: [...new Set([...state.found, id])], campaignFound: isGoldTester() ? campaignFound : [...campaignFound, id] });
  awardPieces(1, 'Secret discovered');
  maybeClue();
}
/** The back door works once in each campaign: completing it uses it up (testers can repeat it). */
export const backDoorUsed = () => !isGoldTester() && !!state.campaignId && state.backdoorCampaign === state.campaignId;
export function claimBackDoor() {
  ensureGoldCampaign();
  if (backDoorUsed()) return;
  save({ backdoorCampaign: state.campaignId });
  awardPieces(2, 'The back door');
}
export function goldOnLevelClear(r: { stars: number; firstClear: boolean; chapter: number; chapterCleared: boolean; newChapter: boolean; allFive: boolean }) {
  const tester = isGoldTester();
  if (!goldEnabled() || (!tester && r.stars === 0)) return;
  if ((tester || r.firstClear) && roll(0.05)) awardPieces(1, 'Trial cleared');
  if ((tester ? r.chapterCleared : r.newChapter) && roll(0.5)) awardPieces(1, `Chapter ${r.chapter} complete`);
  if (r.allFive && (tester || !state.perfectClaimed.includes(r.chapter))) {
    save({ perfectClaimed: [...new Set([...state.perfectClaimed, r.chapter])] });
    awardPieces(2, `Chapter ${r.chapter} mastered · all five stars`);
  }
  maybeClue();
}
export function goldOnBonusWin() { if (!goldEnabled()) return; if (roll(0.8)) awardPieces(1, 'Bonus game won'); maybeClue(); }
export function goldOnPrisonEscape() { if (!goldEnabled()) return; awardPieces(3, 'Prison escaped'); maybeClue(); }

export function goldOnCurse() { if (goldEnabled()) awardPieces(2, 'The price of greed'); }

export function goldOnReaperWin() { if (goldEnabled()) awardPieces(2, 'Grim Reaper’s Trial'); }

export const TRIAL_SECONDS = 15 * 60;
export function exchangePiecesForLives(): boolean {
  if (state.pieces < PIECES_NEEDED || state.trial) return false;
  const pieces = state.pieces - PIECES_NEEDED;
  save({ pieces, messageSeen: pieces >= PIECES_NEEDED });
  push({ kind: 'lives' });
  return true;
}
export function startTrial() {
  if (state.pieces < PIECES_NEEDED || state.trial) return;
  const pieces = state.pieces - PIECES_NEEDED;
  save({ pieces, messageSeen: pieces >= PIECES_NEEDED, trial: { seed: Math.floor(Math.random() * 1e9), deadline: Date.now() + TRIAL_SECONDS * 1000, stage: 0 } });
  push({ kind: 'forge' });
}
/** The clock restarts in full once the joining animation is left. */
export function beginForgedTrial() { if (state.trial) save({ trial: { ...state.trial, deadline: Date.now() + TRIAL_SECONDS * 1000 } }); }
export function advanceTrial() { if (state.trial) save({ trial: { ...state.trial, stage: state.trial.stage + 1 } }); }
export function penaliseTrial(seconds: number) { if (state.trial) save({ trial: { ...state.trial, deadline: state.trial.deadline - seconds * 1000 } }); }
export function endTrial(won: boolean) { save({ trial: null, ...(won ? { key: true } : {}) }); if (won) push({ kind: 'key' }); }

// Tester controls (test build only).
export function testGive(n: number) { awardPieces(n, 'Tester grant'); }
export function testKey() { push({ kind: 'key' }); }
export function testClue() { maybeClue(); }
export function testReset() { queue = []; save(empty()); }
