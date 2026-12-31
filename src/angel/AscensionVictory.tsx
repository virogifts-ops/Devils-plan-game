import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { playSound } from '../audio';
import { Avatar } from '../art/ShowArt';
import '../champion.css';
import { holdForAscension } from './angelStore';
import { useHeavenSky } from './useHeavenSky';
import './ascension.css';

type Props = {
  variant: number; skin: number; name: string; number: string | number;
  trials: number; stars: number; maxStars: number; gatePassed: boolean;
  onAscend: () => void; onReturnToCampaign: () => void; onNewCampaign: () => void; backdoorUnlocked?: boolean;
};

/** One wing, drawn to the right of the shoulder at (0,0). The left wing is the same, mirrored. */
function Wing() {
  return <>
    {Array.from({ length: 9 }, (_, i) => <path key={`f${i}`} d={`M0 0C${34 - i} -13 ${112 - i * 8} -14 ${138 - i * 10} 0C${112 - i * 8} 14 ${34 - i} 13 0 0Z`} transform={`rotate(${-46 + i * 13})`} />)}
    {Array.from({ length: 6 }, (_, i) => <path key={`c${i}`} className="asc-covert" d={`M0 0C20 -10 ${64 - i * 4} -11 ${78 - i * 6} 0C${64 - i * 4} 11 20 10 0 0Z`} transform={`rotate(${-38 + i * 15})`} />)}
  </>;
}

/** Shown instead of the crown when the champion holds Heaven's Key. Tap anywhere to skip to the end. */
export function AscensionVictory({ variant, skin, name, number, trials, stars, maxStars, onAscend, onReturnToCampaign, onNewCampaign, backdoorUnlocked = false }: Props) {
  const [skipped, setSkipped] = useState(false);
  const [confirmNew, setConfirmNew] = useState(false);
  useHeavenSky(true);
  useEffect(() => { holdForAscension(true); return () => holdForAscension(false); }, []);
  useEffect(() => { const t = window.setTimeout(() => playSound('win'), 2400); return () => window.clearTimeout(t); }, []);
  return createPortal(<div className={`champ asc ${backdoorUnlocked ? 'asc-backdoor-unlocked' : ''} ${skipped ? 'champ-skip' : ''}`} role="dialog" aria-modal="true" aria-labelledby="asc-title" onPointerDown={() => setSkipped(true)}>
    <div className="champ-beam" aria-hidden="true" />
    <div className="asc-feathers" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ left: `${(i * 41) % 100}%`, animationDelay: `${(i % 8) * .7}s`, animationDuration: `${7 + (i % 4)}s` }} />)}</div>
    <div className="champ-inner">
      <p className="champ-over">{backdoorUnlocked ? 'HEAVEN’S GATE · ALREADY UNLOCKED' : 'HEAVEN’S KEY · THE FINAL VERDICT'}</p>
      <div className="asc-stage" aria-hidden="true">
        <svg className="asc-wings" viewBox="-160 -120 320 240">
          <g transform="translate(14 8)"><g className="asc-wing"><Wing /></g></g>
          <g transform="translate(-14 8) scale(-1 1)"><g className="asc-wing"><Wing /></g></g>
        </svg>
        <div className="champ-flash" />
        <div className="champ-player">
          <svg className="asc-halo" viewBox="0 0 100 30"><ellipse cx="50" cy="15" rx="40" ry="9" /></svg>
          <Avatar own variant={variant} skin={skin} className="champ-avatar" />
        </div>
      </div>
      <h1 id="asc-title" aria-label={backdoorUnlocked ? 'Heaven awaits' : 'Ascended'}>{(backdoorUnlocked ? 'HEAVEN' : 'ASCENDED').split('').map((c, i) => <span key={i} aria-hidden="true" style={{ animationDelay: `${(backdoorUnlocked ? 1.2 : 2.4) + i * .09}s` }}>{c}</span>)}</h1>
      <div className="champ-rest">
        <p className="champ-name">{name || 'CONTESTANT'} <small>No. {number} · {trials} TRIALS · {stars}/{maxStars} STARS</small></p>
        {backdoorUnlocked ? <><p className="asc-message">You already unlocked Heaven’s Gate through the secret entrance. Now that you have completed the Devil’s Plan, the way to Heaven is open.</p><p className="asc-message"><strong>Your earlier trials count. There is no need to complete Heaven’s Gate again.</strong></p></> : <><p className="asc-message">You beat the Devil, and you carry Heaven’s Key. No crown of his will fit you now. Wings will.</p><p className="asc-message"><strong>The gate above has been waiting for you.</strong></p></>}
        {!confirmNew ? <>
          <button className="asc-button" onClick={onAscend}>{backdoorUnlocked ? 'ENTER HEAVEN' : 'OPEN HEAVEN’S GATE'} <ArrowRight size={16} /></button>
          <button className="champ-new" onClick={onReturnToCampaign}>RETURN TO CAMPAIGN</button>
          <button className="champ-new" onClick={() => setConfirmNew(true)}>START A NEW CAMPAIGN <RotateCcw size={14} /></button>
        </> : <>
          <p className="champ-warn">A new campaign erases every trial, star and time on this device.</p>
          <button className="asc-button" onClick={() => setConfirmNew(false)}>KEEP MY CHAMPIONSHIP</button>
          <button className="champ-new" onClick={onNewCampaign}>YES, ERASE AND START AGAIN</button>
        </>}
      </div>
    </div>
  </div>, document.body);
}
