import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { playSound } from '../audio';
import { getAngel, setChoirLives } from '../angel/angelStore';
import { goldOnCurse, isGoldTester } from '../gold/goldStore';
import { LIVES_HALVED, closeCurseView, curseForGreed, getCurse, liftCurse, meetShaman, shamanPrice, subscribeCurse, takeCurseGift } from './curseStore';
import './curse.css';

const ADMIN_SPOTS = '.topbar .admin-secret-trigger, .topbar .lives-display, .topbar .campaign-clock';
const HOLD_MS = 3000;

/** Two taps on the hidden controls in the top bar is greed, unless you are the tester. */
function useGreedWatch() {
  useEffect(() => {
    let taps: number[] = [];
    const onClick = (e: Event) => {
      if (isGoldTester() || !(e.target instanceof Element) || !e.target.closest(ADMIN_SPOTS)) return;
      const now = Date.now();
      taps = [...taps.filter(t => now - t < 2500), now];
      if (taps.length >= 2) { taps = []; curseForGreed(); }
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
}

/** The riddle's answer: press and hold the warning at the very bottom of the board. */
function useShamanSummons() {
  useEffect(() => {
    let timer = 0, x = 0, y = 0;
    const stop = () => window.clearTimeout(timer);
    const down = (e: PointerEvent) => {
      stop();
      if (!getCurse().cursed || !(e.target instanceof Element) || !e.target.closest('.footer span:first-child')) return;
      x = e.clientX; y = e.clientY;
      timer = window.setTimeout(meetShaman, HOLD_MS);
    };
    const move = (e: PointerEvent) => { if (Math.hypot(e.clientX - x, e.clientY - y) > 14) stop(); };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('pointermove', move, true);
    document.addEventListener('pointerup', stop, true);
    document.addEventListener('pointercancel', stop, true);
    return () => {
      stop();
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('pointermove', move, true);
      document.removeEventListener('pointerup', stop, true);
      document.removeEventListener('pointercancel', stop, true);
    };
  }, []);
}

const SYMBOLS = ['☠', 'ᚦ', '⸸', '☾', 'ᛉ', '✖', '☠', 'ᚺ', '⸸', 'ᛟ', '☠', 'ᚦ'];
const Symbols = () => <div className="curse-symbols" aria-hidden="true">{SYMBOLS.map((s, i) => <span key={i} style={{ left: `${(i * 37) % 92}%`, top: `${(i * 53) % 86}%`, animationDelay: `${i * 0.07}s` }}>{s}</span>)}</div>;

function Shaman() {
  return <svg className="shaman-figure" viewBox="0 0 200 230" aria-hidden="true">
    <ellipse className="shaman-smoke" cx="100" cy="212" rx="86" ry="16" />
    <path d="M52 62C40 40 22 40 18 18M38 40C30 40 22 34 22 28M148 62C160 40 178 40 182 18M162 40C170 40 178 34 178 28" fill="none" stroke="#c9b690" strokeWidth="6" strokeLinecap="round" />
    <path d="M100 34C62 34 48 70 50 102L26 214H174L150 102C152 70 138 34 100 34Z" fill="#2b1d33" stroke="#7a5a96" strokeWidth="3" />
    <path d="M100 56C80 56 70 74 72 96C74 118 88 130 100 130S126 118 128 96C130 74 120 56 100 56Z" fill="#0d0710" />
    <circle className="shaman-eye" cx="88" cy="92" r="5" /><circle className="shaman-eye" cx="112" cy="92" r="5" />
    <path d="M70 140Q100 168 130 140" fill="none" stroke="#c9b690" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
    <path d="M168 214L160 60" stroke="#8a6a44" strokeWidth="6" strokeLinecap="round" /><circle className="shaman-orb" cx="159" cy="50" r="13" />
  </svg>;
}

const WORDS = [
  'So. You found me. Few who take more than their share ever do.',
  'I can smell the greed on you. It clings like smoke.',
  'I can lift it. But nothing leaves this fire without something left behind.',
];

function devilLives(): number {
  try { const n = JSON.parse(localStorage.getItem('devils-plan-progress') || '{}').lives; return typeof n === 'number' ? n : 13; } catch { return 13; }
}

function ShamanScene() {
  const [line, setLine] = useState(0);
  const [freed, setFreed] = useState(false);
  const devil = devilLives(), angel = getAngel().gatePassed ? getAngel().choirLives : null;
  // He will not take a last life, so he will not deal with anyone down to one.
  const tooWeak = devil <= 1 || (angel !== null && angel <= 1);
  function accept() {
    if (tooWeak) return;
    liftCurse(); setFreed(true); playSound('win');
    window.dispatchEvent(new CustomEvent(LIVES_HALVED));
    if (angel !== null) setChoirLives(angel - shamanPrice(angel));
  }
  return <div className={`shaman-scene ${freed ? 'freed' : ''}`} role="dialog" aria-modal="true" aria-label="The Shaman">
    <Shaman />
    <small>THE SHAMAN</small>
    {freed ? <><h2>THE CURSE IS BROKEN</h2><p>Go. And take only what is yours.</p><button className="primary-button" onClick={closeCurseView}>LEAVE THE FIRE</button></>
      : line < WORDS.length ? <><p className="shaman-words" key={line}>“{WORDS[line]}”</p><button className="primary-button" onClick={() => setLine(line + 1)}>{line < WORDS.length - 1 ? 'LISTEN' : 'HEAR HIS PRICE'}</button></>
      : tooWeak ? <><h2>I REFUSE</h2><p>“You have but one life. I will not take it, and I take nothing less than half. Come back when you have more.”</p><button className="primary-button" onClick={closeCurseView}>LEAVE THE FIRE</button></>
      : <><h2>HALF OF YOUR LIFE</h2><p>Devil’s Plan: <b>♥ {devil} → {devil - shamanPrice(devil)}</b>{angel !== null && <><br />Angel’s Plan: <b>♥ {angel} → {angel - shamanPrice(angel)}</b></>}</p><button className="primary-button" onClick={accept}>PAY THE PRICE</button><button className="subtle-button" onClick={closeCurseView}>NOT YET</button></>}
  </div>;
}

export function CurseLayer() {
  const curse = useSyncExternalStore(subscribeCurse, getCurse);
  const [striking, setStriking] = useState(0);
  useGreedWatch();
  useShamanSummons();
  useEffect(() => { document.documentElement.classList.toggle('cursed', curse.cursed); }, [curse.cursed]);
  useEffect(() => { if (curse.view) playSound(curse.view === 'cursed' || curse.view === 'paid' ? 'lose' : 'hint'); }, [curse.view]);
  useEffect(() => {
    if (!curse.strikes) return;
    setStriking(curse.strikes);
    const timer = window.setTimeout(() => setStriking(0), 2200);
    return () => window.clearTimeout(timer);
  }, [curse.strikes]);
  return createPortal(<>
    {striking > 0 && <div className="curse-strike" key={striking} role="status"><Symbols /><strong>THE CURSE TAKES TWO</strong></div>}
    {(curse.view === 'cursed' || curse.view === 'paid') && <div className="curse-overlay" role="alertdialog" aria-modal="true" aria-labelledby="curse-title"><Symbols /><section className="curse-card">
      <div className="curse-skull" aria-hidden="true">☠</div>
      <h2 id="curse-title">{curse.view === 'paid' ? 'YOUR GREED HAS ALREADY BEEN PAID' : 'YOU HAVE BEEN CURSED FOR YOUR GREED'}</h2>
      <p>Every failure now costs you <b>two lives</b>. A new campaign will not wash it off.</p>
      {curse.view === 'cursed' && curse.gift && <p className="curse-gift">Your greed is paid: <b>2 gold pieces</b> are yours.</p>}
      <p>To break the curse, <b>find the Shaman</b>.</p>
      <blockquote>Walk down past every trial you face,<br />to where three embers mark the place.<br />Don’t tap and run like one who steals:<br />hold down, and count to three. He feels.</blockquote>
      <button className="primary-button" onClick={() => { closeCurseView(); if (takeCurseGift()) goldOnCurse(); }}>I UNDERSTAND</button>
    </section></div>}
    {curse.view === 'shaman' && <ShamanScene />}
    {curse.view === 'barred' && <div className="curse-overlay" role="alertdialog" aria-modal="true" aria-labelledby="barred-title"><Symbols /><section className="curse-card">
      <div className="curse-skull" aria-hidden="true">⛩</div>
      <h2 id="barred-title">YOU CANNOT ASCEND</h2>
      <p>Heaven’s Gate stays shut until the curse is broken.</p>
      <blockquote>At the foot of the main page,<br />by the three red embers, lies a warning.<br />Rest your finger on its words<br />and hold while you count: one, two, three.</blockquote>
      <button className="primary-button" onClick={closeCurseView}>TURN BACK</button>
    </section></div>}
    {curse.view === 'washed' && <div className="curse-overlay washed" role="alertdialog" aria-modal="true" aria-labelledby="washed-title"><section className="curse-card">
      <h2 id="washed-title">THE CURSE HAS BURNED AWAY</h2>
      <p>Two deaths in a row have paid your debt.</p>
      <button className="primary-button" onClick={closeCurseView}>BEGIN CLEAN</button>
    </section></div>}
  </>, document.body);
}
