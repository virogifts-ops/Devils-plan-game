// Angel's Plan content, built from the same markup as the Devil's Plan so only colours and words differ.
import { Check, ChevronRight, LockKeyhole, RotateCcw } from 'lucide-react';
import { Avatar } from '../art/ShowArt';
import { CAST_NAMES, castFor } from '../art/show';
import { ANGEL_LIVES, restartAngelCampaign, startAngelClock } from './angelStore';
import { ANGEL_TRIALS, HEAVENS, PER_HEAVEN, type TrialId } from './trials/catalogue';
import './angel.css';
import './angel-theme.css';

type ListProps = { stars: Record<string, number>; onPlay: (id: TrialId) => void };

export function AngelTrials({ stars, onPlay }: ListProps) {
  const rival = (n: number) => castFor(CAST_NAMES[n % CAST_NAMES.length]);
  return <>
    {HEAVENS.map((heaven, h) => { const trials = ANGEL_TRIALS.slice(h * PER_HEAVEN, (h + 1) * PER_HEAVEN); return <section className="chapter" key={heaven.name}><div className="chapter-head"><div className="chapter-number">0{h + 1}</div><div><h3>{heaven.name}</h3><p>{heaven.subtitle}</p></div><div className="chapter-progress">{trials.filter(t => t.id in stars).length}/{trials.length}</div></div>
      <div className="level-grid">{trials.map((trial, n) => {
        const i = h * PER_HEAVEN + n;
        const done = trial.id in stars, earned = stars[trial.id] || 0, previousDone = i === 0 || ANGEL_TRIALS[i - 1].id in stars, open = done || previousDone;
        return <button key={trial.id} className={`level-card ${done ? 'done' : ''} ${open ? '' : 'muted'}`} disabled={!open} onClick={() => { startAngelClock(); onPlay(trial.id); }}><Avatar className="level-avatar" variant={rival(i + 1).variant} skin={rival(i + 1).skin} /><span className="level-top"><span>LEVEL {String(i + 1).padStart(2, '0')}</span>{done ? <Check size={14} /> : open ? <ChevronRight size={15} /> : <LockKeyhole size={13} />}</span><strong>{trial.name}</strong><span className="level-meta">{trial.skill.toUpperCase()} <i>·</i> {trial.difficulty}/10</span><span className="level-bottom">{done ? (earned ? `CLEARED · ${'★'.repeat(earned)}` : 'AUTO-CLEARED · 0 STARS') : open ? 'ENTER TRIAL' : 'LOCKED'}</span></button>;
      })}</div>
    </section>; })}
    <section className="records-section"><div className="eyebrow left">MASTERY RATING</div><h2>How stars are earned</h2><div className="records-list"><p><strong>Lives</strong> — You begin with {ANGEL_LIVES} lives. Every mistake costs one (the Choir allows three wrong tries first). Losing your last life ends the campaign, and you start again from Trial 1.</p><p><strong>Stars</strong> — five, less one for each life the trial cost you, and never below one for a trial you solve yourself.</p><p><strong>Campaign clock</strong> — Angel’s Plan has its own 30 minutes. Switching campaigns pauses the one you leave.</p><p className="records-empty">Your best star result is kept when you replay a level.</p></div></section>
    <section className="records-section"><div className="eyebrow left">YOUR PERSONAL RECORDS</div><h2>Fastest Trials</h2><p className="records-empty">Times are not recorded in the Angel’s Plan yet.</p></section>
  </>;
}

/** Shown in the trials' place once the Angel clock has run out. */
export function AngelExpired() {
  return <section className="records-section"><div className="eyebrow left">THE ASCENSION CLOCK HAS ENDED</div><h2>Time has run out</h2><p className="records-empty">Your Angel’s Plan campaign has ended. The Devil’s Plan and its progress are untouched.</p><button className="primary-button full" onClick={restartAngelCampaign}><RotateCcw size={13} /> RESTART ANGEL’S PLAN · 30:00</button></section>;
}
