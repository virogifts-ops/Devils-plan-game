// The Angel's Plan has its own save. The Devil's campaign clock is held whenever the player is up here.
import { CAMPAIGN_TIME_SEC } from '../engine/campaign-clock';
import { barFromHeaven, curseDeath } from '../curse/curseStore';
import { GOLD_TESTERS } from '../gold/goldStore';

export type Angel = { devilBeaten: boolean; gatePassed: boolean; earned: boolean; mode: 'devil' | 'angel'; gateOpen: boolean; seal: number; hintUsed: boolean; stars: Record<string, number>; choirLives: number; skipped: boolean; campaignDeadline: number | null; campaignPausedAt: number | null; campaignExpired: boolean; backdoor: boolean; backdoorWon: boolean; backdoorKeyQualified: boolean; freeHints: string[]; fails: Record<string, number>; restarts: Record<string, number>; prison: AngelPrison | null };
export type AngelPrison = { reason: 'failures' | 'restarts'; stage: 'slam' | 'intro' | 'game' };
const KEY = 'devils-plan-angel-v1';
/** Lives at the start of an Angel campaign. Losing the last one ends the campaign. */
export const ANGEL_LIVES = 20;
const empty: Angel = { freeHints: [], fails: {}, restarts: {}, prison: null, backdoor: false, backdoorWon: false, backdoorKeyQualified: false, devilBeaten: false, gatePassed: false, earned: false, mode: 'devil', gateOpen: false, seal: 0, hintUsed: false, stars: {}, choirLives: ANGEL_LIVES, skipped: false, campaignDeadline: null, campaignPausedAt: null, campaignExpired: false };
function load(): Angel {
  try {
    const { choirStars, ...saved } = JSON.parse(localStorage.getItem(KEY) || '{}');
    return {
      ...empty, ...saved,
      // Saves from when the Choir was the only trial kept its stars on their own.
      stars: { ...(choirStars ? { choir: choirStars } : {}), ...saved.stars },
      choirLives: Number.isFinite(saved.choirLives)
        ? Math.min(99, Math.max(0, Math.trunc(saved.choirLives)) + (
            saved.campaignDeadline !== null && typeof saved.campaignDeadline === 'number' &&
            saved.campaignDeadline <= Date.parse('2026-12-30T12:08:00Z') &&
            localStorage.getItem('devils-plan-angel-20-life-compensation-v1') !== 'done' ? 7 : 0
          ))
        : ANGEL_LIVES,
      // One-time +7 compensation for Angel campaigns already underway before the 20-life change.
      ...(typeof saved.campaignDeadline === 'number' && saved.campaignDeadline <= Date.parse('2026-12-30T12:08:00Z') && localStorage.getItem('devils-plan-angel-20-life-compensation-v1') !== 'done'
        ? { _compensated: true } : {}),
      // Campaigns not yet begun move up to the new starting lives.
      ...(saved.choirLives === 5 && !saved.campaignDeadline && !choirStars && !Object.keys(saved.stars || {}).length ? { choirLives: ANGEL_LIVES } : {}),
    };
  } catch { return { ...empty }; }
}
let state = load();
// A one-time +7 life credit for Angel campaigns that were already underway before the 20-life change.
if (state.campaignDeadline !== null && state.campaignDeadline <= Date.parse('2026-12-30T12:08:00Z') && localStorage.getItem('devils-plan-angel-20-life-compensation-v1') !== 'done') {
  localStorage.setItem('devils-plan-angel-20-life-compensation-v1', 'done');
  localStorage.setItem(KEY, JSON.stringify(state));
}
// A campaign that ended in prison has no prison left to sit in.
if (!state.choirLives) state.prison = null;
const applyCampaignTheme = (mode: Angel['mode']) => {
  try { document.documentElement.dataset.campaignTheme = mode; } catch { /* document unavailable */ }
};
applyCampaignTheme(state.mode);
const listeners = new Set<() => void>();
export const subscribeAngel = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const getAngel = () => state;
function save(patch: Partial<Angel>) {
  if (patch.choirLives === 0 && state.choirLives > 0) curseDeath();
  state = { ...state, ...patch };
  applyCampaignTheme(state.mode);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
  listeners.forEach(f => f());
  window.dispatchEvent(new CustomEvent('gold-trial'));
}
export const isAngelTester = () => { try { return GOLD_TESTERS.includes((localStorage.getItem('devils-plan-display-name') || '').trim().toLowerCase()); } catch { return false; } };
let ascending = false;
export const angelHoldsClock = () => ascending || state.gateOpen || state.backdoorWon || state.mode === 'angel';
/** The wings ending holds the clock too, so a finished champion cannot be timed out while reading it. */
export function holdForAscension(on: boolean) { ascending = on; window.dispatchEvent(new CustomEvent('gold-trial')); }
export const markDevilBeaten = () => save({ devilBeaten: true });
export const openGate = () => barFromHeaven() || save({ backdoor: false, gateOpen: true, seal: 0, hintUsed: false, skipped: false });
export const closeGate = () => save({ gateOpen: false });
/** The back door shows the same three seals, but finishing them never passes the gate. */
export const openBackDoor = () => barFromHeaven() || save({ backdoor: true, backdoorWon: false, gateOpen: true, seal: 0, hintUsed: false, skipped: false });
export const winBackDoor = (hasKey = false) => save({ gateOpen: false, backdoorWon: true, backdoorKeyQualified: hasKey });
export const closeBackDoor = () => save({ backdoor: false, backdoorWon: false });
export const markSkipped = () => save({ skipped: true });
export const nextSeal = () => save({ seal: state.seal + 1 });
export const useGateHint = () => save({ hintUsed: true });
/** `earned` is only true when no seal was skipped and the player truly qualified; only then is the halo shown to others. */
export const passGate = (earned: boolean) => save({ gatePassed: true, gateOpen: false, mode: 'angel', earned: state.earned || earned });
export const setMode = (mode: 'devil' | 'angel') => {
  if (mode === state.mode) return;
  if (mode === 'devil') {
    save({ mode, campaignPausedAt: state.campaignDeadline && !state.campaignPausedAt ? Date.now() : state.campaignPausedAt });
  } else {
    const deadline = state.campaignDeadline && state.campaignPausedAt
      ? state.campaignDeadline + Math.max(0, Date.now() - state.campaignPausedAt)
      : state.campaignDeadline;
    save({ mode, campaignDeadline: deadline, campaignPausedAt: null });
  }
};
export const startAngelClock = () => {
  if (state.campaignDeadline !== null || state.campaignExpired) return;
  save({ campaignDeadline: Date.now() + CAMPAIGN_TIME_SEC * 1000, campaignPausedAt: null });
};
export const expireAngelClock = () => {
  if (!state.campaignExpired) save({ campaignExpired: true, campaignPausedAt: null });
};
/** Restart only Angel's campaign; Devil's campaign save and clock are untouched. */
export const restartAngelCampaign = () => save({ stars: {}, choirLives: ANGEL_LIVES, campaignDeadline: null, campaignPausedAt: null, campaignExpired: false, fails: {}, restarts: {}, prison: null, freeHints: [] });
export const recordTrial = (id: string, stars: number) => save({ stars: { ...state.stars, [id]: Math.max(state.stars[id] || 0, Math.min(5, Math.trunc(stars))) } });
/** One pool of lives for every Angel trial (the name is from when the Choir was the only one). */
export const setChoirLives = (choirLives: number) => save({ choirLives: Math.max(0, Math.min(99, Math.trunc(choirLives))) });
/** Five failures, or five restarts, on one trial send the player to the Angel's prison. */
function strike(tally: 'fails' | 'restarts', id: string) {
  if (!state.choirLives) return false; // the campaign is already over; there is no one left to jail
  const next = (state[tally][id] || 0) + 1, jailed = next >= 5;
  save({ [tally]: { ...state[tally], [id]: jailed ? 0 : next }, ...(jailed ? { prison: { reason: tally === 'fails' ? 'failures' : 'restarts', stage: 'slam' } } : {}) } as Partial<Angel>);
  return jailed;
}
export const angelFail = (id: string) => strike('fails', id);
export const angelRestart = (id: string) => strike('restarts', id);
export const spendAngelFreeHint = (id: string) => save({ freeHints: [...(state.freeHints || []), id] });
export const angelRestarts = (id: string) => state.restarts[id] || 0;
export const setPrisonStage = (stage: AngelPrison['stage']) => { if (state.prison) save({ prison: { ...state.prison, stage } }); };
/** A wrong answer in prison costs five lives. */
export function angelPrisonMiss() {
  const left = Math.max(0, state.choirLives - 5);
  save({ choirLives: left });
  return left;
}
export const angelPrisonReward = () => setChoirLives(state.choirLives + 10);
export const leaveAngelPrison = () => save({ prison: null, fails: {}, restarts: {} });
export const jailAngel = () => save({ prison: { reason: 'restarts', stage: 'slam' }, choirLives: state.choirLives || ANGEL_LIVES });
export const resetAngelTest = () => save({ ...empty });

/** Like the Devil's clock, the Angel's clock waits while the app is in the background or closed. */
const holdAngelClock = () => {
  if (state.campaignDeadline && !state.campaignPausedAt && !state.campaignExpired) save({ campaignPausedAt: Date.now() });
};
const releaseAngelClock = () => {
  if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
  if (state.mode !== 'angel' || !state.campaignDeadline || !state.campaignPausedAt) return;
  save({ campaignDeadline: state.campaignDeadline + Math.max(0, Date.now() - state.campaignPausedAt), campaignPausedAt: null });
};
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') holdAngelClock(); else releaseAngelClock(); });
  window.addEventListener('pagehide', holdAngelClock);
  window.addEventListener('pageshow', releaseAngelClock);
  releaseAngelClock();
}
