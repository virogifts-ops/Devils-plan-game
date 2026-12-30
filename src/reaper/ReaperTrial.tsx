import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { playSound } from '../audio';
import { PieceIcon } from '../gold/GoldLayer';
import { goldOnReaperWin, isGoldTester } from '../gold/goldStore';
import { E, GRAVES, N, S, SIDE, TRUTHS, W, generateGraves, generatePath, trace, turn } from './puzzles';
import { getReaper, leaveReaper, setStage, subscribeReaper } from './reaperStore';
import './reaper.css';

const PATH_SECONDS = 120, GRAVE_SECONDS = 180;
const NUMERALS = ['I', 'II', 'III', 'IV', 'V'];
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const Reaper = () => <svg className="gr-reaper" viewBox="0 0 200 220" aria-hidden="true">
  <g className="gr-scythe"><path d="M156 30 L124 214" stroke="#6b4a2b" strokeWidth="7" strokeLinecap="round" /><path d="M158 32 C118 2 62 10 34 52 C76 34 116 36 152 50 Z" fill="#e3d9d7" stroke="#fff" strokeWidth="1.5" /></g>
  <path d="M96 34 C58 36 48 78 52 108 C30 138 26 186 18 216 L48 204 L64 218 L84 204 L102 218 L120 204 L140 218 L158 202 C150 168 148 132 138 108 C142 74 132 36 96 34Z" fill="#0b090c" stroke="#40302d" strokeWidth="2" />
  <path d="M96 52 C76 54 70 76 72 94 C78 118 114 118 120 94 C122 74 114 52 96 52Z" fill="#000" />
  <g className="gr-eyes" fill="#ff3b2f"><ellipse cx="86" cy="86" rx="5" ry="3.5" /><ellipse cx="108" cy="86" rx="5" ry="3.5" /></g>
  <g fill="#cfc8b8"><rect x="125" y="138" width="20" height="6" rx="3" transform="rotate(12 135 141)" /><rect x="123" y="148" width="20" height="6" rx="3" transform="rotate(12 133 151)" /></g>
</svg>;

/** `onVerdict` applies the lives the moment the trial is decided, before the result screen can be dismissed. */
export function ReaperTrial({ lives, onVerdict }: { lives: number; onVerdict: (won: boolean) => void }) {
  const active = useSyncExternalStore(subscribeReaper, getReaper).active;
  const [left, setLeft] = useState(0);
  const seed = active?.seed ?? 0, stage = active?.stage, deadline = active?.deadline ?? null;
  const path = useMemo(() => generatePath(seed), [seed]);
  const graves = useMemo(() => generateGraves(seed + 1), [seed]);
  const [tiles, setTiles] = useState(path.tiles);
  const [picked, setPicked] = useState<number | null>(null);
  const light = trace(tiles);

  const decide = (won: boolean) => {
    const now = getReaper().active?.stage;
    if (now !== 'path' && now !== 'graves') return;
    setStage(won ? 'won' : 'lost'); onVerdict(won); playSound(won ? 'win' : 'lose');
  };
  useEffect(() => { if (stage === 'intro') { playSound('heartbeat'); const t = window.setTimeout(() => playSound('slam'), 1900); return () => window.clearTimeout(t); } }, [stage]);
  useEffect(() => {
    if (!deadline) return;
    const tick = () => { const s = Math.max(0, Math.ceil((deadline - Date.now()) / 1000)); setLeft(s); if (s === 0) decide(false); };
    tick();
    const t = window.setInterval(tick, 500);
    return () => window.clearInterval(t);
  }, [deadline]);
  if (!active) return null;

  function rotate(i: number) {
    if (light.done) return;
    const next = tiles.map((t, k) => k === i ? turn(t) : t);
    setTiles(next); playSound('tap');
    if (trace(next).done) { playSound('correct'); window.setTimeout(() => setStage('graves'), 1200); }
  }
  const skip = (go: () => void) => isGoldTester() && <button className="gr-skip" onClick={go}>TEST ONLY: PASS THIS PART</button>;
  const timer = deadline && <p className={`gr-clock ${left <= 20 ? 'low' : ''}`}>{clock(left)}</p>;

  return createPortal(<div className="gr-screen" role="dialog" aria-modal="true" aria-label="The Grim Reaper’s Trial">
    {stage === 'intro' && <div className="gr-card gr-intro">
      <div className="gr-fog" /><Reaper />
      <small>YOU HAVE SLIPPED YOUR CHAINS TWICE</small>
      <h2>The Grim Reaper’s Trial</h2>
      <p>Death has noticed you. Pass two tests: turn the stones to guide your soul, then find the grave that holds it.</p>
      <div className="gr-stakes"><p><b>WIN</b> +2 lives and 2 puzzle pieces</p><p><b>LOSE</b> every life but one</p></div>
      <button className="primary-button" onClick={() => setStage('path')}>FACE THE REAPER</button>
    </div>}
    {stage === 'path' && <div className="gr-card">
      <small>PART ONE OF TWO · THE SOUL’S PATH</small>
      <h2>Guide your soul to the door</h2>
      {!deadline ? <><p>Tap a stone to turn it. The light starts directly beneath the ghost above the top-left stone. Turn the stones to carry it to the door at the bottom-right. Not every stone is needed.</p><p>You have {clock(PATH_SECONDS)}. If time runs out, the Reaper wins.</p><button className="primary-button" onClick={() => setStage('path', PATH_SECONDS)}>BEGIN</button></> : <>
        {timer}
        <div className="gr-board"><span className="gr-soul">👻</span>
          <div className="gr-stones">{tiles.map((t, i) => <button key={i} className={light.lit.includes(i) ? 'lit' : ''} onClick={() => rotate(i)} aria-label={`Stone, row ${Math.floor(i / SIDE) + 1}, column ${i % SIDE + 1}`}>
            <svg viewBox="0 0 40 40">{[[N, 20, 0], [E, 40, 20], [S, 20, 40], [W, 0, 20]].map(([d, x, y]) => t & d ? <line key={d} x1="20" y1="20" x2={x} y2={y} /> : null)}<circle cx="20" cy="20" r="3.5" /></svg></button>)}</div>
          <span className="gr-door">🚪</span></div>
        <p>{light.done ? 'The path is open…' : `${light.lit.length} stones lit`}</p>
      </>}
      {skip(() => setStage('graves'))}
    </div>}
    {stage === 'graves' && <div className="gr-card">
      <small>PART TWO OF TWO · THE FIVE GRAVES</small>
      <h2>Where does your soul lie?</h2>
      {!deadline ? <><p>Your soul is buried under one of {GRAVES} headstones. Exactly {TRUTHS} of the {GRAVES} headstones tell the truth; the other {GRAVES - TRUTHS} lie.</p><p>Choose one grave. You get a single choice and {clock(GRAVE_SECONDS)}.</p><button className="primary-button" onClick={() => setStage('graves', GRAVE_SECONDS)}>BEGIN</button></> : <>
        {timer}
        <p><b>Exactly {TRUTHS} headstones tell the truth.</b></p>
        <div className="gr-graves">{graves.stones.map((text, i) => <button key={i} className={picked === i ? 'picked' : ''} onClick={() => { setPicked(i); playSound('tap'); }}><b>{NUMERALS[i]}</b><span>“{text}”</span></button>)}</div>
        <button className="primary-button" disabled={picked === null} onClick={() => decide(picked === graves.answer)}>{picked === null ? 'CHOOSE A GRAVE' : `DIG UP GRAVE ${NUMERALS[picked]}`}</button>
      </>}
      {skip(() => decide(true))}
    </div>}
    {stage === 'won' && <div className="gr-card gr-result">
      <small>DEATH BOWS ITS HEAD</small>
      <h2>Your soul is yours again</h2>
      <div className="gr-prizes"><span className="gr-heart">♥</span><span className="gr-heart">♥</span><PieceIcon /><PieceIcon /></div>
      <p><b>+2 lives and 2 puzzle pieces</b></p>
      <div className="gr-whisper"><small>THE REAPER WHISPERS</small><p>“There is a plan above the Devil’s. Gather ten golden pieces and watch above the trials. What they open will test you, and its prize is Heaven’s Key. Carry that key through the final trial, and Heaven’s Gate will know you. Beyond it waits the Angel’s Plan.”</p></div>
      <button className="primary-button" onClick={() => { leaveReaper(); goldOnReaperWin(); }}>TAKE YOUR REWARD</button>
    </div>}
    {stage === 'lost' && <div className="gr-card gr-result gr-lost">
      <Reaper />
      <small>THE SCYTHE FALLS</small>
      <h2>The Reaper takes his due</h2>
      <p>You are left with <b>♥ {lives}</b>.</p>
      <button className="primary-button" onClick={leaveReaper}>CRAWL BACK</button>
    </div>}
  </div>, document.body);
}
