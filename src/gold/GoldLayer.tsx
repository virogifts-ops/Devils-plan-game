import { useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { playSound } from '../audio';
import { GoldTrial } from './GoldTrial';
import { PIECES_NEEDED, dismissPopup, ensureGoldCampaign, getGold, getQueue, goldEnabled, recordSecretTap, subscribeGold } from './goldStore';
import './gold.css';

export function PieceIcon({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="goldfill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff3b0" /><stop offset=".45" stopColor="#e8b923" /><stop offset="1" stopColor="#8a5a00" /></linearGradient></defs>
    <path fill="url(#goldfill)" stroke="#fff0a8" strokeWidth="2" d="M20 22h20c-5-9 1-16 10-16s15 7 10 16h20v20c9-5 16 1 16 10s-7 15-16 10v24H58c5-9-1-14-8-14s-13 5-8 14H20V62c9 5 15-1 15-9s-6-13-15-9z" /></svg>;
}

// Which secret spot was touched. Nothing here lives in the top banner.
function spotFor(el: Element): string | null {
  if (el.closest('.angel-theme')) return null; // the hidden pieces belong to the Devil's Plan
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
function useSecretTaps() {
  useEffect(() => {
    let history: string[] = [];
    let lastAt = 0;
    const onTap = (e: Event) => {
      if (!goldEnabled() || !(e.target instanceof Element)) return;
      const spot = spotFor(e.target);
      if (!spot) return;
      const now = Date.now();
      if (now - lastAt > 12000) history = [];
      const result = recordSecretTap(spot, history);
      history = result.history;
      lastAt = now;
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
  useEffect(() => { ensureGoldCampaign(); }, []);
  const active = goldEnabled() && !!gold.trial;
  useEffect(() => { window.dispatchEvent(new CustomEvent('gold-trial')); }, [active]);
  useEffect(() => { if (popup && popup.kind !== 'clue') playSound('win'); }, [popup]);
  // A discovered piece is a brief centre-screen reward, not a modal that needs tapping.
  useEffect(() => { if (!popup || popup.kind !== 'piece') return; const timer = window.setTimeout(dismissPopup, 1800); return () => window.clearTimeout(timer); }, [popup]);
  // Rendered straight into <body> so the game's scrolling container can never clip or displace it.
  return createPortal(<>
    {active && <GoldTrial trial={gold.trial!} />}
    {popup && <div className={`gold-overlay gold-${popup.kind}`} role={popup.kind === 'piece' ? 'status' : 'dialog'} aria-modal={popup.kind === 'piece' ? undefined : true} key={queue.length + popup.kind} style={{ position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 2147483000 }}>
      {popup.kind === 'piece' && <div className="gold-piece-reward" aria-label={popup.count > 1 ? `${popup.count} gold pieces found` : 'Gold piece found'}><PieceIcon className="gold-piece" /></div>}
      {popup.kind === 'lives' && <div className="gold-card"><div className="gold-stage gold-convert">
        <div className="gold-rays" />
        {Array.from({ length: PIECES_NEEDED }, (_, i) => <span key={i} className="gc-piece" style={{ ['--a' as string]: `${i * 360 / PIECES_NEEDED}deg`, animationDelay: `${i * .08}s` }}><PieceIcon /></span>)}
        <div className="gc-flash" />
        <div className="gc-hearts">{[0, 1, 2, 3, 4].map(i => <span key={i} style={{ animationDelay: `${2.1 + i * .22}s` }}>♥</span>)}</div>
      </div><small>{PIECES_NEEDED} GOLD PIECES CONVERTED</small><h2>+5 LIVES</h2><button className="primary-button" onClick={dismissPopup}>CONTINUE</button></div>}
      {popup.kind === 'clue' && <div className="gold-card"><div className="gold-scroll">✦</div><small>A WHISPER FROM THE DEALER</small><h2>A CLUE</h2><p>{popup.text}</p><button className="primary-button" onClick={dismissPopup}>REMEMBERED</button></div>}
      {popup.kind === 'message' && <div className="gold-card"><PieceIcon className="gold-piece" /><small>THE PIECES ARE STIRRING</small><h2>{PIECES_NEEDED} MAKE A DOOR</h2><p>A hidden message has appeared on the campaign board, above the trials.</p><button className="primary-button" onClick={dismissPopup}>I WILL LOOK</button></div>}
      {popup.kind === 'key' && <div className="gold-card"><div className="gold-stage"><div className="gold-rays" />{[0, 1, 2, 3].map(i => <PieceIcon key={i} className={`gold-gather g${i}`} />)}
        <svg className="gold-key" viewBox="0 0 100 200" aria-hidden="true"><g fill="none" stroke="#ffd95a" strokeWidth="10" strokeLinecap="round"><circle cx="50" cy="48" r="32" /><path d="M50 80V180M50 150h26M50 175h20" /></g><circle cx="50" cy="48" r="9" fill="#fff3b0" /></svg></div>
        <small>THE GILDED VAULT IS OPEN</small><h2>HEAVEN’S KEY</h2><p>Every trial is now open to you.</p><button className="primary-button" onClick={dismissPopup}>TAKE THE KEY</button></div>}
    </div>}
  </>, document.body);
}
