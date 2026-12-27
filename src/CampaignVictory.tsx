import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { playSound } from './audio';
import { Avatar } from './art/ShowArt';
import './champion.css';

type Props = {
  variant: number; skin: number; name: string; number: string | number;
  trials: number; stars: number; maxStars: number; flawless: number; lives: number;
  onNewCampaign: () => void; onReturnToCampaign: () => void;
};

function CountUp({ to, delay, done }: { to: number; delay: number; done: boolean }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let timer = 0;
    const start = window.setTimeout(() => {
      let step = 0;
      timer = window.setInterval(() => { step += 1; setValue(Math.round(to * step / 24)); if (step >= 24) window.clearInterval(timer); }, 40);
    }, delay);
    return () => { window.clearTimeout(start); window.clearInterval(timer); };
  }, [to, delay]);
  return <>{done ? to : value}</>;
}

/** Spotlight, one light for every trial, then the crown. Tap anywhere to skip to the end. */
export function CampaignVictory({ variant, skin, name, number, trials, stars, maxStars, flawless, lives, onNewCampaign, onReturnToCampaign }: Props) {
  const [skipped, setSkipped] = useState(false);
  const [confirmNew, setConfirmNew] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => playSound('win'), 2500); return () => window.clearTimeout(t); }, []);
  return createPortal(<div className={`champ ${skipped ? 'champ-skip' : ''}`} role="dialog" aria-modal="true" aria-labelledby="champ-title" onPointerDown={() => setSkipped(true)}>
    <div className="champ-beam" aria-hidden="true" />
    <div className="champ-embers" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 14) * .5}s`, animationDuration: `${5 + (i % 5)}s` }} />)}</div>
    <div className="champ-inner">
      <p className="champ-over">THE DEVIL’S PLAN · FINAL VERDICT</p>
      <div className="champ-stage" aria-hidden="true">
        {Array.from({ length: trials }, (_, i) => <span key={i} className="champ-light" style={{ ['--a' as string]: `${i * 360 / trials}deg`, animationDelay: `${.3 + i * (1.8 / trials)}s` }} />)}
        <div className="champ-flash" />
        <div className="champ-player">
          <svg className="champ-crown" viewBox="0 0 120 72">
            <path d="M10 62 4 16l30 24L60 4l26 36 30-24-6 46Z" fill="#e8b923" stroke="#fff0a8" strokeWidth="3" strokeLinejoin="round" />
            <path d="M12 68h96" stroke="#fff0a8" strokeWidth="5" strokeLinecap="round" />
            <circle cx="60" cy="46" r="7" fill="#c4161c" /><circle cx="33" cy="50" r="4" fill="#c4161c" /><circle cx="87" cy="50" r="4" fill="#c4161c" />
          </svg>
          <Avatar own variant={variant} skin={skin} className="champ-avatar" />
        </div>
      </div>
      <h1 id="champ-title" aria-label="Champion">{'CHAMPION'.split('').map((c, i) => <span key={i} aria-hidden="true" style={{ animationDelay: `${2.6 + i * .09}s` }}>{c}</span>)}</h1>
      <div className="champ-rest">
        <p className="champ-name">{name || 'CONTESTANT'} <small>No. {number}</small></p>
        <p>Every trial is behind you. The Devil had a plan. Yours was better.</p>
        <dl>
          <div><dt>TRIALS</dt><dd><CountUp done={skipped} to={trials} delay={3600} /></dd></div>
          <div><dt>STARS</dt><dd><CountUp done={skipped} to={stars} delay={3750} /><small>/{maxStars}</small></dd></div>
          <div><dt>FIVE-STAR</dt><dd><CountUp done={skipped} to={flawless} delay={3900} /></dd></div>
          <div><dt>LIVES LEFT</dt><dd><CountUp done={skipped} to={lives} delay={4050} /></dd></div>
        </dl>
        {!confirmNew ? <>
          <button className="primary-button full" onClick={onReturnToCampaign}>RETURN TO CAMPAIGN <ArrowRight size={16} /></button>
          <button className="champ-new" onClick={() => setConfirmNew(true)}>START A NEW CAMPAIGN <RotateCcw size={14} /></button>
        </> : <>
          <p className="champ-warn">A new campaign erases every trial, star and time on this device.</p>
          <button className="primary-button full" onClick={onReturnToCampaign}>KEEP MY CHAMPIONSHIP</button>
          <button className="champ-new" onClick={onNewCampaign}>YES, ERASE AND START AGAIN</button>
        </>}
      </div>
    </div>
  </div>, document.body);
}
