import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { getGold, subscribeGold } from '../gold/goldStore';
import { Avatar } from '../art/ShowArt';
import { getAngel, isAngelTester, markDevilBeaten, openGate, resetAngelTest, setMode, subscribeAngel } from './angelStore';
import { Choir } from './Choir';
import { HeavensGate } from './HeavensGate';
import { useHeavenSky } from './useHeavenSky';
import './angel.css';

/** Shared campaign selector, kept in the same campaign-heading position on both home screens. */
export function CampaignSwitch() {
  const angel = useSyncExternalStore(subscribeAngel, getAngel);
  return <div className="ag-switch" role="group" aria-label="Choose a campaign">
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

export function AngelLayer({ name, variant, skin }: { name: () => string; variant: () => number; skin: () => number }) {
  const angel = useSyncExternalStore(subscribeAngel, getAngel);
  const [playing, setPlaying] = useState(false);
  useEffect(() => { window.dispatchEvent(new CustomEvent('gold-trial')); }, []);
  useHeavenSky(angel.gateOpen || (angel.mode === 'angel' && angel.gatePassed));
  if (angel.gateOpen) return createPortal(<HeavensGate angel={angel} qualified={qualifies(angel.devilBeaten)} />, document.body);
  if (angel.mode !== 'angel' || !angel.gatePassed) return null;
  return createPortal(<main className="app-shell ag-screen">
    <header className="topbar">
      <div className="top-avatar"><Avatar variant={variant()} skin={skin()} halo/><span>{name() || 'CONTESTANT'}</span></div>
      <div className="ag-header-status"><span>NO CLOCK</span><span>NO LIVES</span></div>
    </header>
    {!playing ? <>
      <section className="hero">
        <div className="eyebrow"><span className="eyebrow-line"/> A DIFFERENT KIND OF ASCENSION <span className="eyebrow-line"/></div>
        <h1>WELCOME TO<br/><em>THE ANGEL’S PLAN.</em><small className="solo-title">SOLO</small></h1>
        <p>No lives. No clock. No prison. Carry Grace, restore harmony, and rise again.</p>
      </section>
      <section className="campaign ag-campaign">
        <div className="section-heading">
          <div><div className="eyebrow left">YOUR ASCENSION</div><h2>The Trials</h2></div>
          <div className="completion"><strong>{angel.choirStars}</strong><span> / 5<br/>BEST STARS</span></div>
        </div>
        <CampaignSwitch/>
        <div className="level-grid ag-level-grid">
          <button className="level-card" onClick={() => setPlaying(true)}>
            <span className="level-top"><span>TRIAL I</span><span>›</span></span>
            <strong>Choir of Seven</strong>
            <span className="level-meta">LOGIC <i>·</i> SEVEN ANGELS</span>
            <span className="level-bottom">{angel.choirStars ? `CLEARED · ${'★'.repeat(angel.choirStars)}` : 'ENTER TRIAL'}</span>
          </button>
          <button className="level-card muted" disabled>
            <span className="level-top"><span>TRIAL II</span><span>LOCKED</span></span>
            <strong>Still Being Written</strong>
            <span className="level-meta">COMING SOON</span>
            <span className="level-bottom">COMING SOON</span>
          </button>
        </div>
        <section className="records-section ag-rules">
          <div className="eyebrow left">THE RULES OF ASCENSION</div>
          <p><strong>Grace replaces lives.</strong> Mistakes dim your Grace; three correct placements in a row restore one.</p>
          <p><strong>No campaign clock.</strong> Take the time you need. A fall never ends your journey.</p>
        </section>
      </section>
      <footer className="footer"><span>RISE. RESTORE. ASCEND.</span><span>AN UNOFFICIAL FAN PROJECT</span></footer>
    </> : <section className="campaign ag-playing">
      <div className="section-heading"><div><div className="eyebrow left">THE ANGEL’S PLAN · TRIAL I</div><h2>Choir of Seven</h2></div></div>
      <CampaignSwitch/>
      <div className="game-content ag-game-content"><div className="game-panel"><Choir onBack={() => setPlaying(false)}/></div></div>
    </section>}
  </main>, document.body);
}
