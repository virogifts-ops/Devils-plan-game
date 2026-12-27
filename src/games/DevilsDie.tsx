// The Rolling Reliquary's board in the Devil's colours: tip the die home with the skull uppermost.
import { useMemo, useState } from 'react';
import { playSound } from '../audio';
import { ROLL, generateReliquary, roll, rollSearch } from '../angel/trials/puzzles4';
import './devils-die.css';

type HintRef = { current: ((tier: 1 | 2 | 3) => string) | null };

const SPARE_ROLLS = 6;
const ARROWS = ['▲', '▶', '▼', '◀'];
const NAMES = ['Up', 'Right', 'Down', 'Left'];
const FACE_NAMES = ['on top', 'underneath', 'on the far side', 'on the near side', 'on the right', 'on the left'];
const face = (v: number) => v === 1 ? '☠' : v;

export function DevilsDie({ seed, onWin, onLose, hintRef }: { seed: number; onWin: () => void; onLose?: () => void; hintRef?: HintRef }) {
  const puzzle = useMemo(() => generateReliquary(seed), [seed]);
  const [die, setDie] = useState(puzzle.die);
  const [used, setUsed] = useState(0);
  const limit = puzzle.par + SPARE_ROLLS;
  const home = die.at === puzzle.gate && die.faces[0] === 1;
  const spent = used >= limit;
  const [top, , , near, right] = die.faces;

  if (hintRef) hintRef.current = tier => {
    const found = rollSearch(die, puzzle.gate, puzzle.stones);
    if (!found || found.move === null || found.distance > limit - used) return 'There are not enough rolls left from here. Restart the trial.';
    return tier === 1 ? `The die can be brought home in ${found.distance} rolls from here. Watch which face the skull turns to.` : `Roll ${NAMES[found.move]} next.`;
  };

  function go(d: number) {
    if (home || spent) return;
    const next = roll(die, d, puzzle.stones);
    if (!next) return;
    setDie(next); setUsed(used + 1); playSound('clink');
    if (next.at === puzzle.gate && next.faces[0] === 1) window.setTimeout(onWin, 500);
    else if (used + 1 >= limit) window.setTimeout(() => onLose?.(), 500);
  }

  return <div className="dd">
    <p>Roll the die into the fire with the skull on top.</p>
    <p className="dd-where">THE SKULL ☠ IS <b>{FACE_NAMES[die.faces.indexOf(1)].toUpperCase()}</b></p>
    <div className="dd-stage"><div className="dd-cube"><span className="top">{face(top)}</span><span className="near">{face(near)}</span><span className="right">{face(right)}</span></div></div>
    <div className="dd-board" style={{ gridTemplateColumns: `repeat(${ROLL},minmax(0,1fr))` }}>{Array.from({ length: ROLL * ROLL }, (_, i) =>
      <div key={i} className={puzzle.stones.includes(i) ? 'stone' : i === puzzle.gate ? 'gate' : ''}>{i === die.at ? <span>{face(top)}</span> : i === puzzle.gate ? '🔥' : ''}</div>)}</div>
    <div className="dd-pad">{ARROWS.map((arrow, d) => <button key={d} className={`dd-arrow-${d}`} disabled={home || spent} onClick={() => go(d)} aria-label={`Roll ${NAMES[d]}`}>{arrow}</button>)}</div>
    <p className="dd-rolls">ROLLS LEFT <b>{limit - used}</b></p>
  </div>;
}
