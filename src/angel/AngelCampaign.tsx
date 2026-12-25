// Angel's Plan content, built from the same markup as the Devil's Plan so only colours and words differ.
import { useEffect, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, LockKeyhole, RotateCcw } from 'lucide-react';
import { Avatar } from '../art/ShowArt';
import { CAST_NAMES, castFor, contestantNumber } from '../art/show';
import { restartAngelCampaign, startAngelClock } from './angelStore';
import { Choir } from './Choir';
import './angel.css';
import './angel-theme.css';

type ListProps = { stars: number; expired: boolean; onPlay: () => void };

export function AngelTrials({ stars, expired, onPlay }: ListProps) {
  const rival = (n: number) => castFor(CAST_NAMES[n % CAST_NAMES.length]);
  return <>
    <section className="chapter"><div className="chapter-head"><div className="chapter-number">01</div><div><h3>The First Heaven</h3><p>Harmony restored, one angel at a time.</p></div><div className="chapter-progress">{stars ? 1 : 0}/1</div></div>
      <div className="level-grid">
        <button className={`level-card ${stars ? 'done' : ''} ${expired ? 'muted' : ''}`} disabled={expired} onClick={() => { startAngelClock(); onPlay(); }}><Avatar className="level-avatar" variant={rival(1).variant} skin={rival(1).skin} /><span className="level-top"><span>LEVEL 01</span>{stars ? <Check size={14} /> : <ChevronRight size={15} />}</span><strong>Choir of Seven</strong><span className="level-meta">LOGIC <i>·</i> 4/10</span><span className="level-bottom">{stars ? `CLEARED · ${'★'.repeat(stars)}` : expired ? 'TIME EXPIRED' : 'ENTER TRIAL'}</span></button>
        <button className="level-card muted" disabled><Avatar className="level-avatar" variant={rival(2).variant} skin={rival(2).skin} /><span className="level-top"><span>LEVEL 02</span><LockKeyhole size={13} /></span><strong>Still Being Written</strong><span className="level-meta">SOON <i>·</i> ?/10</span><span className="level-bottom">COMING SOON</span></button>
      </div>
    </section>
    <section className="records-section"><div className="eyebrow left">MASTERY RATING</div><h2>How stars are earned</h2><div className="records-list"><p><strong>Lives</strong> — each trial begins with 5 lives, and every wrong angel costs one.</p><p><strong>Stars</strong> — your stars are the lives you still hold when the choir is complete.</p><p><strong>Campaign clock</strong> — Angel’s Plan has its own 60 minutes. Switching campaigns pauses the one you leave.</p><p className="records-empty">Your best star result is kept when you replay a level.</p></div></section>
    <section className="records-section"><div className="eyebrow left">YOUR PERSONAL RECORDS</div><h2>Fastest Trials</h2><p className="records-empty">Times are not recorded in the Angel’s Plan yet.</p></section>
  </>;
}

/** Shown in the trials' place once the Angel clock has run out. */
export function AngelExpired() {
  return <section className="records-section"><div className="eyebrow left">THE ASCENSION CLOCK HAS ENDED</div><h2>Time has run out</h2><p className="records-empty">Your Angel’s Plan campaign has ended. The Devil’s Plan and its progress are untouched.</p><button className="primary-button full" onClick={restartAngelCampaign}><RotateCcw size={13} /> RESTART ANGEL’S PLAN · 60:00</button></section>;
}

type TrialProps = { variant: number; skin: number; onBack: () => void; onLivesChange: (lives: number) => void };

export function AngelTrial({ variant, skin, onBack, onLivesChange }: TrialProps) {
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { document.getElementById('root')?.scrollTo(0, 0); }, []);
  return <main className="game-shell angel-theme"><header className="game-topbar"><button className="back-button" onClick={onBack} title="Return to campaign"><ArrowLeft size={17} /> CAMPAIGN</button><span className="game-wordmark"><span className="game-wordmark-title">THE ANGEL’S <b>PLAN</b></span><small className="game-solo">SOLO</small><i>TRIAL 01</i></span><div className="game-top-actions"><button className="icon-button restart-icon-button" onClick={() => { setAttempt(a => a + 1); onLivesChange(5); }} aria-label="Restart trial"><RotateCcw size={17} /></button></div></header>
    <div className="game-content"><div className="player-badge"><Avatar variant={variant} skin={skin} halo title="You" /><span>YOU · {contestantNumber(variant, skin)}</span></div><div className="game-kicker">CHAPTER 01 <span>•</span> LOGIC</div><h1>Choir of Seven</h1>
      <div className="game-panel"><Choir key={attempt} onBack={onBack} onLivesChange={onLivesChange} /></div>
    </div></main>;
}
