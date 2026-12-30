import { useState } from 'react';
import { playSound } from '../audio';
import { closeGate, getAngel, isAngelTester, markSkipped, nextSeal, passGate, useGateHint, winBackDoor, type Angel } from './angelStore';
import { ASCENT_START, HOLES, JUMPS, RING_START, STARS, THREADS, canJump, finishTrail, jump, nextRingMove, solveAscent, threadBetween, turnRings } from './puzzles';

type SealProps = { onOpen: () => void; hint: { used: boolean; take: () => void } };
const HintBar = ({ hint, text, ask }: { hint: SealProps['hint']; text: string; ask: () => void }) => <>
  <button className="ag-ghost" disabled={hint.used} onClick={() => { hint.take(); ask(); }}>{hint.used ? 'FREE HINT USED' : 'USE YOUR ONE FREE HINT'}</button>
  {text && <p className="ag-hint">{text}</p>}</>;

function Constellation({ onOpen, hint }: SealProps) {
  const [trail, setTrail] = useState<number[]>([]);
  const [tip, setTip] = useState('');
  const used = new Set(trail.slice(1).map((v, i) => threadBetween(trail[i], v)));
  const here = trail[trail.length - 1];
  const stuck = trail.length > 0 && used.size < THREADS.length && !THREADS.some(([a, b], i) => !used.has(i) && (a === here || b === here));
  function tap(n: number) {
    if (trail.length) { const t = threadBetween(here, n); if (t < 0 || used.has(t)) return; }
    const next = [...trail, n]; setTrail(next); setTip(''); playSound('tap');
    if (next.length === THREADS.length + 1) window.setTimeout(onOpen, 600);
  }
  function ask() {
    const path = finishTrail(trail);
    const names = ['top', 'upper right', 'lower right', 'bottom', 'lower left', 'upper left', 'centre'];
    setTip(!path ? 'This trail cannot be finished. Start again.' : path.length-trail.length<=1 ? 'Only the final thread remains. Check which unpaired connection is still open before completing the trail.' : trail.length ? `Go next to the ${names[path[trail.length]]} star.` : `Begin at the ${names[path[0]]} star.`);
  }
  return <><p>Trace every thread of light exactly once, in one unbroken journey. Tap a star to begin, then tap your way along the threads.</p>
    <svg className="ag-sky" viewBox="0 0 100 100">
      {THREADS.map(([a, b], i) => <line key={i} x1={STARS[a][0]} y1={STARS[a][1]} x2={STARS[b][0]} y2={STARS[b][1]} className={used.has(i) ? 'lit' : ''} />)}
      {STARS.map(([x, y], i) => <g key={i} onClick={() => tap(i)}><circle cx={x} cy={y} r="9" fill="transparent" /><circle cx={x} cy={y} r="4.5" className={i === here ? 'here' : 'star'} /></g>)}
    </svg>
    <p>{used.size}/{THREADS.length} threads{stuck ? ' · no way forward' : ''}</p>
    <button className="ag-button" onClick={() => { setTrail([]); setTip(''); }}>BEGIN AGAIN</button><HintBar hint={hint} text={tip} ask={ask} /></>;
}

function Rings({ onOpen, hint }: SealProps) {
  // Keep cumulative steps for smooth clockwise animation across 360°.
  // Puzzle state is still reduced modulo eight for solving.
  const [rotationSteps, setRotationSteps] = useState(RING_START);
  const rings = rotationSteps.map(v => ((v % 8) + 8) % 8);
  const [tip, setTip] = useState('');
  function turn(m: number) {
    const next = turnRings(rings, m);
    setRotationSteps(current => current.map((v, i) => v + [ [1, 2, 0], [0, 1, 2], [2, 0, 1] ][m][i]));
    setTip('');
    playSound('clink');
    if (next.every(v => v === 0)) window.setTimeout(onOpen, 700);
  }
  return <><p className="ag-eclipse-instruction">LINE UP THE ECLIPSE</p>
    <p>These are linked wheels: every control turns <strong>all three rings</strong>. Work out the combined movement each time, then line up the Sun, Moon and Earth with the marker at the top.</p>
    <svg className="ag-rings" viewBox="0 0 200 200" role="img" aria-label="Three centred orbital rings with the Sun, Moon and Earth shown as emojis">
      <path className="ag-eclipse-pointer" d="M100 3 92 15h16Z" />
      {[88, 66, 44].map((radius, i) => <g key={i} className={`ag-orbit ag-orbit-${i}`} style={{ transform: `rotate(${rotationSteps[i] * 45}deg)` }}>
        <circle className="ag-orbit-track" cx="100" cy="100" r={radius} />
        <text x="100" y={100 - radius} textAnchor="middle" dominantBaseline="central" fontSize="20">{['🟠', '🌑', '🌍'][i]}</text>
      </g>)}
    </svg>
    <div className="ag-row">{['SUN', 'MOON', 'EARTH'].map((n, i) => <button key={n} className="ag-button" onClick={() => turn(i)}>{n}<small style={{ display: 'block', fontSize: '0.72em', opacity: 0.85 }}>SUN {['+45°', '+0°', '+90°'][i]} · MOON {['+90°', '+45°', '+0°'][i]} · EARTH {['+0°', '+90°', '+45°'][i]}</small></button>)}</div>
    <button className="ag-ghost" onClick={() => { setRotationSteps(RING_START); setTip(''); }}>RESET RINGS</button>
    <HintBar hint={hint} text={tip} ask={() => { const move = nextRingMove(rings); setTip(move < 0 ? 'Reset the rings and try again.' : `Press ${['SUN', 'MOON', 'EARTH'][move]}. That control turns all three rings by the amounts shown on its button.`); }} /></>;
}

function Ascent({ onOpen, hint }: SealProps) {
  const [history, setHistory] = useState<boolean[][]>([ASCENT_START]);
  const [picked, setPicked] = useState<number | null>(null);
  const [tip, setTip] = useState('');
  const board = history[history.length - 1];
  const left = board.filter(Boolean).length;
  const moves = JUMPS.filter(j => canJump(board, j));
  const name = (i: number) => `row ${HOLES[i][0] + 1}, place ${HOLES[i][1] + 1}`;
  function tap(i: number) {
    const move = moves.find(([f, , t]) => f === picked && t === i);
    if (move) { const next = jump(board, move); setHistory([...history, next]); setPicked(null); setTip(''); playSound('clink'); if (next.filter(Boolean).length === 1) window.setTimeout(onOpen, 700); }
    else setPicked(board[i] ? i : null);
  }
  function ask() { const path = solveAscent(board); setTip(!path?.length ? 'This ascent can no longer be finished. Step back.' : path.length<=1 ? 'There are '+left+' feathers left and '+board.filter(v=>!v).length+' empty holes. Check which occupied pair can reach one of those holes before the final jump.' : `Move the feather at ${name(path[0][0])} to ${name(path[0][2])}.`); }
  return <><p>Leave a single feather. A feather jumps over a neighbour into an empty space, and the one it jumps ascends.</p>
    <div className="ag-ascent">{[0, 1, 2, 3, 4].map(r => <div key={r}>{HOLES.map(([hr], i) => hr === r && <button key={i} className={`${board[i] ? 'full' : ''} ${picked === i ? 'picked' : ''} ${moves.some(([f, , t]) => f === picked && t === i) ? 'target' : ''}`} onClick={() => tap(i)} aria-label={name(i)}>{board[i] ? '🪶' : ''}</button>)}</div>)}</div>
    <p>{left} feathers{!moves.length && left > 1 ? ' · no jumps left' : ''}</p>
    <div className="ag-row"><button className="ag-button" disabled={history.length < 2} onClick={() => { setHistory(history.slice(0, -1)); setTip(''); }}>STEP BACK</button><button className="ag-button" onClick={() => { setHistory([ASCENT_START]); setTip(''); }}>BEGIN AGAIN</button></div>
    <HintBar hint={hint} text={tip} ask={ask} /></>;
}

export function HeavensGate({ angel, qualified, hasKey }: { angel: Angel; qualified: boolean; hasKey: boolean }) {
  const open = () => { playSound('win'); if (angel.seal < 2) nextSeal(); else if (angel.backdoor) winBackDoor(hasKey); else passGate(qualified && !getAngel().skipped); };
  const Seal = [Constellation, Rings, Ascent][Math.min(angel.seal, 2)];
  return <div className="ag-screen" role="dialog" aria-modal="true" aria-label="Heaven's Gate">
    <div className="ag-inner"><button className="ag-ghost ag-leave" onClick={closeGate}>← LEAVE FOR NOW</button>
      <small>{angel.backdoor ? 'THE BACK DOOR · ' : ''}NO CLOCK · UNLIMITED ATTEMPTS · ONE FREE HINT</small><h1>Heaven’s Gate</h1>
      <div className="ag-seals">{[0, 1, 2].map(i => <span key={i} className={i < angel.seal ? 'open' : i === angel.seal ? 'now' : ''}>{['I', 'II', 'III'][i]}</span>)}</div>
      <Seal key={angel.seal} onOpen={open} hint={{ used: angel.hintUsed, take: useGateHint }} />
      {isAngelTester() && <button className="ag-ghost" onClick={() => { markSkipped(); open(); }}>TEST ONLY: SKIP SEAL</button>}
    </div></div>;
}
