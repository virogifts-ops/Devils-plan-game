import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Clock3, Trophy } from 'lucide-react';
import { getGold, subscribeGold } from '../gold/goldStore';
import { Avatar } from '../art/ShowArt';
import { contestantNumber } from '../art/show';
import { AngelLeaderboard } from './AngelLeaderboard';
import { expireAngelClock, getAngel, isAngelTester, markDevilBeaten, openGate, resetAngelTest, restartAngelCampaign, setMode, startAngelClock, subscribeAngel } from './angelStore';
import { Choir, STARTING_LIVES } from './Choir';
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

export function AngelLayer({ variant, skin }: { name: () => string; variant: () => number; skin: () => number }) {
  const angel = useSyncExternalStore(subscribeAngel, getAngel);
  const [playing, setPlaying] = useState(false);
  const [trialLives, setTrialLives] = useState(STARTING_LIVES);
  const [secondsLeft, setSecondsLeft] = useState(60 * 60);
  useEffect(() => {
    const tick = () => {
      const current = getAngel();
      const remaining = current.campaignDeadline === null
        ? 60 * 60
        : Math.max(0, Math.ceil((current.campaignDeadline - (current.campaignPausedAt ?? Date.now())) / 1000));
      setSecondsLeft(remaining);
      if (current.campaignDeadline !== null && remaining === 0 && !current.campaignPausedAt) expireAngelClock();
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [angel.campaignDeadline, angel.campaignPausedAt, angel.campaignExpired]);
  const clockText = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;
  useEffect(() => { window.dispatchEvent(new CustomEvent('gold-trial')); }, []);
  useHeavenSky(angel.gateOpen || (angel.mode === 'angel' && angel.gatePassed));
  if (angel.gateOpen) return createPortal(<HeavensGate angel={angel} qualified={qualifies(angel.devilBeaten)} />, document.body);
  if (angel.mode !== 'angel' || !angel.gatePassed) return null;
  return createPortal(<main className="app-shell ag-screen">
    <header className="topbar ag-topbar">
      <div className="top-avatar"><Avatar variant={variant()} skin={skin()} halo/><span>NO. {contestantNumber(variant(),skin())}</span></div>
      <div className="lives-display ag-lives-display" aria-label={`${trialLives} lives remaining`}><span className="life-symbol">♥</span><strong>{trialLives}</strong><small>LIVES</small></div>
      <div className="campaign-clock"><Clock3 size={14}/><span>ASCENSION {clockText}</span></div>
      <button className="icon-button ag-stats-button" aria-label="Global leaderboard" onClick={() => { setPlaying(false); window.setTimeout(() => document.getElementById('ag-global-leaderboard')?.scrollIntoView({behavior:'smooth',block:'start'}), 50); }}><Trophy size={18}/></button>
    </header>
    {angel.campaignExpired ? <><AngelLeaderboard/><section className="campaign ag-expired">
      <div className="eyebrow left">THE ASCENSION CLOCK HAS ENDED</div><h2>TIME HAS<br/><em>RUN OUT.</em></h2>
      <p>Your Angel’s Plan campaign has ended. Your Devil’s Plan campaign and its progress remain untouched.</p>
      <button className="ag-button" onClick={() => { restartAngelCampaign(); setPlaying(false); }}>RESTART ANGEL’S PLAN · 60:00</button>
    </section></> : !playing ? <>
      <section className="hero">
        <div className="eyebrow"><span className="eyebrow-line"/> A DIFFERENT KIND OF ASCENSION <span className="eyebrow-line"/></div>
        <h1>WELCOME TO<br/><em>THE ANGEL’S PLAN.</em><small className="solo-title">SOLO</small></h1>
        <p>A separate campaign with its own 60-minute clock. Protect your lives, restore harmony, and rise again.</p>
      </section>
      <AngelLeaderboard/>
      <section className="campaign ag-campaign">
        <div className="section-heading">
          <div><div className="eyebrow left">YOUR ASCENSION</div><h2>The Trials</h2></div>
          <div className="completion"><strong>{angel.choirStars}</strong><span> / 5<br/>BEST STARS</span></div>
        </div>
        <CampaignSwitch/>
        <div className="level-grid ag-level-grid">
          <button className="level-card" onClick={() => { startAngelClock(); setTrialLives(STARTING_LIVES); setPlaying(true); }}>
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
          <p><strong>Lives matter.</strong> Each incorrect placement costs one life. When they run out, restart the trial.</p>
          <p><strong>60-minute campaign clock.</strong> Your Angel’s Plan time is separate from the Devil’s Plan clock. Switching campaigns pauses the clock you leave.</p>
        </section>
      </section>
      <footer className="footer"><span>RISE. RESTORE. ASCEND.</span><span>AN UNOFFICIAL FAN PROJECT</span></footer>
    </> : <section className="campaign ag-playing">
      <div className="section-heading"><div><div className="eyebrow left">THE ANGEL’S PLAN · TRIAL I</div><h2>Choir of Seven</h2></div><div className="completion"><strong>{clockText}</strong><span>CAMPAIGN<br/>TIME LEFT</span></div></div>
      <CampaignSwitch/>
      <div className="game-content ag-game-content"><div className="game-panel"><Choir onBack={() => setPlaying(false)} onLivesChange={setTrialLives}/></div></div>
    </section>}
  </main>, document.body);
}
