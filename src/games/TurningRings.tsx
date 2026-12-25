import { useMemo, useState } from 'react';
import { playSound } from '../audio';
import { RING_MOVES, RING_NAMES, WHEELS, generateRings, turnRings, turnsNeeded } from './turning-rings';
import './turning-rings.css';

type HintRef = { current: ((tier: 1 | 2 | 3) => string) | null };

export function TurningRings({ seed, onWin, onLose, hintRef }: { seed: number; onWin: () => void; onLose?: () => void; hintRef?: HintRef }) {
  const puzzle = useMemo(() => generateRings(seed), [seed]);
  const [rings, setRings] = useState(puzzle.start);
  // Totals of turns, not positions, so a ring always spins forwards on screen.
  const [spun, setSpun] = useState(puzzle.start);
  const [used, setUsed] = useState(0);
  const [last, setLast] = useState<number | null>(null);
  const home = rings.every(v => v === 0);
  const spent = used >= puzzle.limit;

  if (hintRef) hintRef.current = tier => {
    const counts = turnsNeeded(rings);
    const wheel = counts.indexOf(Math.max(...counts));
    return tier === 1 ? `The ${WHEELS[wheel]} wheel is currently furthest from its home position. Compare its movement pattern with the other two wheels.`
      : tier === 2 ? rings.filter(v => v !== 0).length === 1 && counts[wheel] === 1 ? 'Only one ring remains one step from home. Check the movement table before making the final turn.' : `The ${WHEELS[wheel]} wheel is part of the answer. Turn it next.`
        : counts[wheel] > 1 && rings.filter(v => v !== 0).length > 1 ? `Turn the ${WHEELS[wheel]} wheel once, then recheck how the other rings have moved.` : 'The remaining ring is '+WHEELS[wheel]+' and its marker is at position '+rings[wheel]+'. Compare that position with home before choosing the final turn.';
  };

  function turn(m: number) {
    if (home || spent) return;
    const next = turnRings(rings, m);
    setRings(next); setSpun(s => s.map((v, i) => v + RING_MOVES[m][i])); setUsed(used + 1); setLast(m); playSound('clink');
    if (next.every(v => v === 0)) window.setTimeout(onWin, 700);
    else if (used + 1 >= puzzle.limit) window.setTimeout(() => onLose?.(), 700);
  }

  return <div className="tr">
    <p>Bring all three marks to the top, under the pointer.</p>
    <svg className="tr-rings" viewBox="0 0 200 200" role="img" aria-label={rings.map((v, i) => v ? `${RING_NAMES[i]} mark is ${8 - v} steps from the top` : `${RING_NAMES[i]} mark is home`).join(', ')}>
      <path d="M100 4 93 17h14Z" />
      {[82, 60, 38].map((radius, i) => <g key={i} className={`${last !== null && RING_MOVES[last][i] ? 'moved' : ''} ${rings[i] === 0 ? 'home' : ''}`} style={{ transform: `rotate(${spun[i] * 45}deg)`, transformOrigin: '100px 100px' }}>
        <circle cx="100" cy="100" r={radius} />
        {Array.from({ length: 8 }, (_, k) => <circle key={k} className="notch" cx={100 + radius * Math.sin(k * Math.PI / 4)} cy={100 - radius * Math.cos(k * Math.PI / 4)} r="2" />)}
        <circle className="mark" cx="100" cy={100 - radius} r="8" /></g>)}
    </svg>
    <p className="tr-turns">TURNS LEFT <b>{puzzle.limit - used}</b></p>
    <div className="tr-wheels">{WHEELS.map((name, m) => <button key={name} disabled={home || spent} onClick={() => turn(m)}>
      <b>{name}</b>{RING_MOVES[m].map((steps, i) => <small key={i} className={steps ? '' : 'still'}>{RING_NAMES[i]} {steps ? `+${steps}` : '—'}</small>)}
    </button>)}</div>
    <p className="tr-note">Each wheel moves its rings clockwise by the steps shown. Eight steps is one full circle.</p>
  </div>;
}
