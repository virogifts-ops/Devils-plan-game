import { useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { getGold, subscribeGold } from '../gold/goldStore';
import { getAngel, isAngelTester, markDevilBeaten, openGate, resetAngelTest, setMode, subscribeAngel } from './angelStore';
import { BackDoorDone } from './BackDoor';
import { HeavensGate } from './HeavensGate';
import { useHeavenSky } from './useHeavenSky';
import './angel.css';

/** Shared campaign selector, kept in the same campaign-heading position on both home screens. */
export function CampaignSwitch() {
  const angel = useSyncExternalStore(subscribeAngel, getAngel);
  if (!angel.gatePassed) return null;
  return <div className={`ag-switch campaign-selector ${angel.mode === 'devil' ? 'devil-mode' : 'angel-mode'}`} role="group" aria-label="Choose a campaign">
    <button aria-pressed={angel.mode === 'devil'} onClick={() => setMode('devil')}>DEVIL’S PLAN</button>
    <button aria-pressed={angel.mode === 'angel'} onClick={() => setMode('angel')}>ANGEL’S PLAN</button></div>;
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
  if (angel.backdoorWon) return <BackDoorDone />;
  if (!angel.gateOpen) return null;
  return createPortal(<HeavensGate angel={angel} qualified={qualifies(angel.devilBeaten)} />, document.body);
}
