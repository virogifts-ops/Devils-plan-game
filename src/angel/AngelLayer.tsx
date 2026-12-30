import { useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { getGold, subscribeGold } from '../gold/goldStore';
import { getAngel, isAngelTester, markDevilBeaten, openGate, resetAngelTest, setMode, subscribeAngel } from './angelStore';
import { BackDoorDone } from './BackDoor';
import { HeavensGate } from './HeavensGate';
import { useHeavenSky } from './useHeavenSky';
import './angel.css';

const SCROLL = 'devils-plan-switch-scroll';
/** iPhones only recolour the strip above the app when a page loads, so switching there reloads and returns to the same spot. */
export function switchCampaign(mode: 'devil' | 'angel') {
  if (mode === getAngel().mode) return;
  setMode(mode);
  if (!/iPhone|iPad|iPod/.test(navigator.userAgent) && !(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return;
  try { sessionStorage.setItem(SCROLL, String(document.getElementById('root')?.scrollTop ?? 0)); } catch { /* storage unavailable */ }
  const veil = document.body.appendChild(document.createElement('div'));
  veil.style.cssText = `position:fixed;inset:0;z-index:2000;opacity:0;transition:opacity .16s;background:${mode === 'angel' ? '#fffdf6' : '#050304'}`;
  requestAnimationFrame(() => { veil.style.opacity = '1'; });
  window.setTimeout(() => window.location.reload(), 190);
}
/** Puts the board back where it was after a switch. The board fills in over a moment, so try a few times. */
function useSwitchScroll() {
  useEffect(() => {
    let top = 0;
    try { top = Number(sessionStorage.getItem(SCROLL)); } catch { return; }
    if (!top) return;
    const timers = [0, 120, 400].map((ms, i) => window.setTimeout(() => {
      document.getElementById('root')?.scrollTo(0, top);
      if (i === 2) sessionStorage.removeItem(SCROLL);
    }, ms));
    return () => timers.forEach(window.clearTimeout);
  }, []);
}

/** Shared campaign selector, kept in the same campaign-heading position on both home screens. */
export function CampaignSwitch() {
  const angel = useSyncExternalStore(subscribeAngel, getAngel);
  if (!angel.gatePassed) return null;
  return <div className={`ag-switch campaign-selector ${angel.mode === 'devil' ? 'devil-mode' : 'angel-mode'}`} role="group" aria-label="Choose a campaign">
    <button aria-pressed={angel.mode === 'devil'} onClick={() => switchCampaign('devil')}>DEVIL’S PLAN</button>
    <button aria-pressed={angel.mode === 'angel'} onClick={() => switchCampaign('angel')}>ANGEL’S PLAN</button></div>;
}

const qualifies = (devilBeaten: boolean) => devilBeaten && getGold().key;

/** Sits in the same campaign section as the Angel's Plan selector. */
export function AngelEntry({ finalCleared }: { finalCleared: boolean }) {
  const angel = useSyncExternalStore(subscribeAngel, getAngel);
  const gold = useSyncExternalStore(subscribeGold, getGold);
  const qualified = (angel.devilBeaten || finalCleared) && gold.key;
  const tester = isAngelTester();
  if (angel.gatePassed) return <><CampaignSwitch />{tester && <button className="subtle-button" onClick={resetAngelTest}>TEST ONLY: CLOSE HEAVEN’S GATE AGAIN</button>}</>;
  if (!qualified && !tester) return null;
  return <div className="ag-invite"><small>{qualified ? 'THE HEAVENS HAVE NOTICED YOU' : 'TEST ACCOUNT PREVIEW'}</small><strong>Heaven’s Gate</strong><button onClick={() => { if (finalCleared) markDevilBeaten(); openGate(); }}>APPROACH THE GATE</button></div>;
}

/** The gate is the only part of the Angel world with its own full screen. */
export function AngelLayer() {
  const angel = useSyncExternalStore(subscribeAngel, getAngel);
  useEffect(() => { window.dispatchEvent(new CustomEvent('gold-trial')); }, []);
  useHeavenSky(angel.gateOpen);
  useSwitchScroll();
  if (angel.backdoorWon) return <BackDoorDone keyQualified={angel.backdoorKeyQualified} />;
  if (!angel.gateOpen) return null;
  return createPortal(<HeavensGate angel={angel} qualified={qualifies(angel.devilBeaten)} hasKey={getGold().key} />, document.body);
}
