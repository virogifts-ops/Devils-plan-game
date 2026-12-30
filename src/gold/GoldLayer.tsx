import { isFinaleTester } from '../finale';
import { useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { playSound } from '../audio';
import { GoldTrial } from './GoldTrial';
import { PIECES_NEEDED, beginForgedTrial, dismissPopup, ensureGoldCampaign, getGold, getQueue, goldEnabled, recordSecretTap, subscribeGold } from './goldStore';
import './gold.css';

export function PieceIcon({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="goldfill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff3b0" /><stop offset=".45" stopColor="#e8b923" /><stop offset="1" stopColor="#8a5a00" /></linearGradient></defs>
    <path fill="url(#goldfill)" stroke="#fff0a8" strokeWidth="2" d="M20 22h20c-5-9 1-16 10-16s15 7 10 16h20v20c9-5 16 1 16 10s-7 15-16 10v24H58c5-9-1-14-8-14s-13 5-8 14H20V62c9 5 15-1 15-9s-6-13-15-9z" /></svg>;
}

// Which secret spot was touched. Nothing here lives in the top banner.
function spotFor(el: Element): string | null {
  if (el.closest('.angel-theme')) return null; // the hidden pieces belong to the Devil's Plan
  if (el.closest('.hero h1')) return 'hero';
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

/** One side of a jigsaw piece, with a knob that sticks out (1), a socket (-1) or neither (0). */
function side(x: number, y: number, dx: number, dy: number, knob: number): string {
  const at = (along: number, out: number) => `${x + dx * along + dy * out * knob} ${y + dy * along - dx * out * knob}`;
  return knob ? `L${at(.38, 0)}C${at(.26, .28)} ${at(.74, .28)} ${at(.62, 0)}L${at(1, 0)}` : `L${at(1, 0)}`;
}
/** Ten interlocking pieces, five across and two down. Neighbours share each knob. */
const FORGE = Array.from({ length: PIECES_NEEDED }, (_, i) => {
  const c = i % 5, r = Math.floor(i / 5), x = c * 40, y = r * 40;
  const right = (col: number, row: number) => (col + row) % 2 ? 1 : -1, down = (col: number) => col % 2 ? -1 : 1;
  const d = `M${x} ${y}` + side(x, y, 40, 0, r ? -down(c) : 0) + side(x + 40, y, 0, 40, c < 4 ? right(c, r) : 0)
    + side(x + 40, y + 40, -40, 0, r ? 0 : down(c)) + side(x, y + 40, 0, -40, c ? -right(c - 1, r) : 0) + 'Z';
  return { d, fromX: (c - 2) * 55 + (i % 2 ? 30 : -30), fromY: r ? 110 : -110, turn: (i % 2 ? 1 : -1) * (90 + i * 25) };
});

function Forge() {
  return <svg className="forge" viewBox="-6 -6 212 92" role="img" aria-label="Ten gold pieces joining into one"><defs><linearGradient id="forgegold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="200" y2="80"><stop offset="0" stopColor="#fff3b0" /><stop offset=".5" stopColor="#e8b923" /><stop offset="1" stopColor="#8a5a00" /></linearGradient></defs>
    {FORGE.map((p, i) => <g key={i} className="forge-piece" style={{ ['--x' as string]: `${p.fromX}px`, ['--y' as string]: `${p.fromY}px`, ['--r' as string]: `${p.turn}deg`, animationDelay: `${i * .18}s` }}><path d={p.d} /></g>)}
    <rect className="forge-whole" x="0" y="0" width="200" height="80" rx="2" />
    <circle className="forge-burst" cx="100" cy="40" r="50" fill="#fff0a8" />
  </svg>;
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
    {popup && <div className={`gold-overlay gold-pop-${popup.kind}`} role={popup.kind === 'piece' ? 'status' : 'dialog'} aria-modal={popup.kind === 'piece' ? undefined : true} key={queue.length + popup.kind} style={{ position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 2147483000 }}>
      {popup.kind === 'piece' && <div className="gold-piece-reward" aria-label={popup.count > 1 ? `${popup.count} gold pieces found` : 'Gold piece found'}><PieceIcon className="gold-piece" /></div>}
      {popup.kind === 'lives' && <div className="gold-card"><div className="gold-stage gold-convert">
        <div className="gold-rays" />
        {Array.from({ length: PIECES_NEEDED }, (_, i) => <span key={i} className="gc-piece" style={{ ['--a' as string]: `${i * 360 / PIECES_NEEDED}deg`, animationDelay: `${i * .08}s` }}><PieceIcon /></span>)}
        <div className="gc-flash" />
        <div className="gc-hearts">{[0, 1, 2, 3, 4].map(i => <span key={i} style={{ animationDelay: `${2.1 + i * .22}s` }}>♥</span>)}</div>
      </div><small>{PIECES_NEEDED} GOLD PIECES CONVERTED</small><h2>+5 LIVES</h2><button className="primary-button" onClick={dismissPopup}>CONTINUE</button></div>}
      {popup.kind === 'forge' && <div className="gold-card"><small>TEN PIECES SPENT</small><Forge /><h2>THE PIECES ARE ONE</h2><p>The way to the secret levels is open. Your 15 minutes begin when you step through.</p><button className="primary-button" onClick={() => { beginForgedTrial(); dismissPopup(); }}>STEP THROUGH</button></div>}
      {popup.kind === 'clue' && <div className="gold-card"><div className="gold-scroll">✦</div><small>A WHISPER FROM THE DEALER</small><h2>A CLUE</h2><p>{popup.text}</p><button className="primary-button" onClick={dismissPopup}>REMEMBERED</button></div>}
      {popup.kind === 'message' && <div className="gold-card"><PieceIcon className="gold-piece" /><small>THE PIECES ARE STIRRING</small><h2>{PIECES_NEEDED} MAKE A DOOR</h2><p>A hidden message has appeared on the campaign board, above the trials.</p><button className="primary-button" onClick={dismissPopup}>I WILL LOOK</button></div>}
      {popup.kind === 'key' && <div className="gold-card"><div className="gold-stage"><div className="gold-rays" />{[0, 1, 2, 3].map(i => <PieceIcon key={i} className={`gold-gather g${i}`} />)}
        <svg className="gold-key" viewBox="0 0 100 200" aria-hidden="true"><g fill="none" stroke="#ffd95a" strokeWidth="10" strokeLinecap="round"><circle cx="50" cy="48" r="32" /><path d="M50 80V180M50 150h26M50 175h20" /></g><circle cx="50" cy="48" r="9" fill="#fff3b0" /></svg></div>
        <small>THE GILDED VAULT IS OPEN</small><h2>HEAVEN’S KEY</h2><p>{isFinaleTester() ? 'Every trial is now open to you.' : 'Keep it safe. It will matter at the end of the Devil’s Plan.'}</p><button className="primary-button" onClick={dismissPopup}>TAKE THE KEY</button></div>}
    </div>}
  </>, document.body);
}
