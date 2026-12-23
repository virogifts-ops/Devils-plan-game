import { useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { playSound } from '../audio';
import { GoldTrial } from './GoldTrial';
import { PIECES_NEEDED, dismissPopup, findSecret, getGold, getQueue, goldEnabled, subscribeGold, type SecretId } from './goldStore';
import './gold.css';

export function PieceIcon({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="goldfill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff3b0" /><stop offset=".45" stopColor="#e8b923" /><stop offset="1" stopColor="#8a5a00" /></linearGradient></defs>
    <path fill="url(#goldfill)" stroke="#fff0a8" strokeWidth="2" d="M20 22h20c-5-9 1-16 10-16s15 7 10 16h20v20c9-5 16 1 16 10s-7 15-16 10v24H58c5-9-1-14-8-14s-13 5-8 14H20V62c9 5 15-1 15-9s-6-13-15-9z" /></svg>;
}

// Which secret spot was touched. Nothing here lives in the top banner.
function spotFor(el: Element): string | null {
  if (el.closest('.hero h1')) return 'hero';
  if (el.closest('.section-heading h2')) return 'trials';
  if (el.closest('#global-leaderboard h2')) return 'leaderboard';
  if (el.closest('.records-section .eyebrow')?.textContent?.includes('MASTERY')) return 'mastery';
  const foot = el.closest('.footer span');
  if (foot) return foot.textContent?.includes('TRUST') ? 'oath' : 'footer';
  const ch = el.closest('.chapter-number');
  if (ch) return `c${Number(ch.textContent)}`;
  return null;
}
const DOUBLE: SecretId[] = ['hero', 'trials', 'leaderboard', 'mastery', 'footer'];
const COMBOS: Array<[SecretId, string]> = [['combo-312', 'c3,c1,c2'], ['combo-countdown', 'c5,c4,c3,c2,c1'], ['combo-oath', 'oath,c1,oath']];

function useSecretTaps() {
  useEffect(() => {
    let last = { spot: '', at: 0 }; let history: string[] = [];
    // pointerup, not click: iOS does not reliably send clicks for plain text, and a scroll cancels the pointer.
    const onTap = (e: Event) => {
      if (!goldEnabled() || !(e.target instanceof Element)) return;
      const spot = spotFor(e.target); if (!spot) return;
      const now = Date.now();
      if (spot === last.spot && now - last.at < 600 && DOUBLE.includes(spot as SecretId)) findSecret(spot as SecretId);
      history = now - last.at > 20000 ? [spot] : [...history, spot].slice(-6);
      last = { spot, at: now };
      const trail = `,${history.join(',')}`;
      for (const [id, seq] of COMBOS) if (trail.endsWith(`,${seq}`)) { findSecret(id); history = []; }
    };
    document.addEventListener('pointerup', onTap, true);
    return () => document.removeEventListener('pointerup', onTap, true);
  }, []);
}

export function GoldLayer() {
  const gold = useSyncExternalStore(subscribeGold, getGold);
  const queue = useSyncExternalStore(subscribeGold, getQueue);
  const popup = queue[0];
  useSecretTaps();
  const active = goldEnabled() && !!gold.trial;
  useEffect(() => { window.dispatchEvent(new CustomEvent('gold-trial')); }, [active]);
  useEffect(() => { if (popup && popup.kind !== 'clue') playSound('win'); }, [popup]);
  // A discovered piece is a brief centre-screen reward, not a modal that needs tapping.
  useEffect(() => { if (!popup || popup.kind !== 'piece') return; const timer = window.setTimeout(dismissPopup, 1800); return () => window.clearTimeout(timer); }, [popup]);
  // Rendered straight into <body> so the game's scrolling container can never clip or displace it.
  return createPortal(<>
    {active && <GoldTrial trial={gold.trial!} />}
    {popup && <div className={`gold-overlay gold-${popup.kind}`} role={popup.kind === 'piece' ? 'status' : 'dialog'} aria-modal={popup.kind === 'piece' ? undefined : true} key={queue.length + popup.kind} style={{ position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 2147483000 }}>
      {popup.kind === 'piece' && <div className="gold-card gold-piece-card"><div className="gold-stage"><div className="gold-rays" /><PieceIcon className="gold-piece" />{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ ['--a' as string]: `${i * 26}deg`, animationDelay: `${.15 + (i % 4) * .06}s` }} />)}</div>
        <small>{popup.count > 1 ? `${popup.count} GOLD PIECES FOUND` : 'GOLD PIECE FOUND'}</small></div>}
      {popup.kind === 'clue' && <div className="gold-card"><div className="gold-scroll">✦</div><small>A WHISPER FROM THE DEALER</small><h2>A CLUE</h2><p>{popup.text}</p><button className="primary-button" onClick={dismissPopup}>REMEMBERED</button></div>}
      {popup.kind === 'message' && <div className="gold-card"><PieceIcon className="gold-piece" /><small>THE PIECES ARE STIRRING</small><h2>{PIECES_NEEDED} MAKE A DOOR</h2><p>A hidden message has appeared on the campaign board, above the trials.</p><button className="primary-button" onClick={dismissPopup}>I WILL LOOK</button></div>}
      {popup.kind === 'key' && <div className="gold-card"><div className="gold-stage"><div className="gold-rays" />{[0, 1, 2, 3].map(i => <PieceIcon key={i} className={`gold-gather g${i}`} />)}
        <svg className="gold-key" viewBox="0 0 100 200" aria-hidden="true"><g fill="none" stroke="#ffd95a" strokeWidth="10" strokeLinecap="round"><circle cx="50" cy="48" r="32" /><path d="M50 80V180M50 150h26M50 175h20" /></g><circle cx="50" cy="48" r="9" fill="#fff3b0" /></svg></div>
        <small>THE GILDED VAULT IS OPEN</small><h2>KEY OF VICTORY</h2><p>Every trial is now open to you.</p><button className="primary-button" onClick={dismissPopup}>TAKE THE KEY</button></div>}
    </div>}
  </>, document.body);
}
