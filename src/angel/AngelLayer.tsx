import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { getGold, subscribeGold } from '../gold/goldStore';
import { Avatar } from '../art/ShowArt';
import { getAngel, isAngelTester, markDevilBeaten, openGate, resetAngelTest, setMode, subscribeAngel } from './angelStore';
import { Choir } from './Choir';
import { HeavensGate } from './HeavensGate';
import { useHeavenSky } from './useHeavenSky';
import './angel.css';

/** Toggle between the two campaigns. Only shown once the gate has been passed. */
export function CampaignSwitch() {
  const angel = useSyncExternalStore(subscribeAngel, getAngel);
  return <div className="ag-switch" role="group" aria-label="Choose a campaign">
    <button aria-pressed={angel.mode === 'devil'} onClick={() => setMode('devil')}>DEVIL’S PLAN</button>
    <button aria-pressed={angel.mode === 'angel'} onClick={() => setMode('angel')}>ANGEL’S PLAN</button></div>;
}

const qualifies = (devilBeaten: boolean) => devilBeaten && getGold().key;

/** Sits on the Devil's campaign board. */
export function AngelEntry({ finalCleared }: { finalCleared: boolean }) {
  const angel = useSyncExternalStore(subscribeAngel, getAngel);
  const gold = useSyncExternalStore(subscribeGold, getGold);
  const qualified = (angel.devilBeaten || finalCleared) && gold.key;
  const tester = isAngelTester();
  if (angel.gatePassed) return <><CampaignSwitch />{tester && <button className="subtle-button" onClick={resetAngelTest}>TEST ONLY: CLOSE HEAVEN’S GATE AGAIN</button>}</>;
  if (!qualified && !tester) return null;
  return <div className="ag-invite"><small>{qualified ? 'THE HEAVENS HAVE NOTICED YOU' : 'TEST ACCOUNT PREVIEW'}</small><strong>Heaven’s Gate</strong><button onClick={() => { if (finalCleared) markDevilBeaten(); openGate(); }}>APPROACH THE GATE</button></div>;
}

export function AngelLayer({ name, variant, skin }: { name: () => string; variant: () => number; skin: () => number }) {
  const angel = useSyncExternalStore(subscribeAngel, getAngel);
  const [playing, setPlaying] = useState(false);
  useEffect(() => { window.dispatchEvent(new CustomEvent('gold-trial')); }, []);
  useHeavenSky(angel.gateOpen || (angel.mode === 'angel' && angel.gatePassed));
  if (angel.gateOpen) return createPortal(<HeavensGate angel={angel} qualified={qualifies(angel.devilBeaten)} />, document.body);
  if (angel.mode !== 'angel' || !angel.gatePassed) return null;
  return createPortal(<div className="ag-screen"><div className="ag-inner">
    <CampaignSwitch />
    {playing ? <Choir onBack={() => setPlaying(false)} /> : <>
      <div className="ag-me"><Avatar variant={variant()} skin={skin()} halo /><span>{name()}</span></div>
      <small>THE ANGEL’S PLAN · SOLO</small><h1>The Ascension</h1>
      <p>No lives. No clock. No prison. You carry Grace: mistakes dim it, harmony restores it, and a fall only asks you to rise again.</p>
      <button className="ag-level" onClick={() => setPlaying(true)}><b>I</b><span>Choir of Seven<small>LOGIC</small></span><em>{'★'.repeat(angel.choirStars)}{'☆'.repeat(5 - angel.choirStars)}</em></button>
      <button className="ag-level" disabled><b>II</b><span>Still being written<small>COMING SOON</small></span></button>
    </>}
  </div></div>, document.body);
}
