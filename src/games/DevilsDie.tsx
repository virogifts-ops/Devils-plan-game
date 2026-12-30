// The Rolling Reliquary's board in the Devil's colours: tip the die home with the skull uppermost.
import { useMemo, useState } from 'react';
import { playSound } from '../audio';
import { ROLL, generateReliquary, roll, rollSearch } from '../angel/trials/puzzles4';
import './devils-die.css';

type HintRef = { current: ((tier: 1 | 2 | 3) => string) | null };

const ROLL_LIMIT = 50;
const CELL = 52, GAP = 4, EDGE = 44, ROLL_MS = 320;
// Each roll turns the cube about the edge it is falling over, then slides it the rest of the way to the next square.
const TUMBLE = [
  { origin: '50% 0 0', turn: `translateY(${EDGE - CELL - GAP}px) rotateX(90deg)` },
  { origin: '100% 50% 0', turn: `translateX(${CELL + GAP - EDGE}px) rotateY(90deg)` },
  { origin: '50% 100% 0', turn: `translateY(${CELL + GAP - EDGE}px) rotateX(-90deg)` },
  { origin: '0 50% 0', turn: `translateX(${EDGE - CELL - GAP}px) rotateY(-90deg)` },
];
const SIDES = ['top', 'bottom', 'far', 'near', 'right', 'left'];
const ARROWS = ['▲', '▶', '▼', '◀'];
const NAMES = ['Up', 'Right', 'Down', 'Left'];
const FACE_NAMES = ['on top', 'underneath', 'on the far side', 'on the near side', 'on the right', 'on the left'];
const face = (v: number) => v === 1 ? '☠' : v;

export function DevilsDie({ seed, onWin, onLose, hintRef, difficulty = 7 }: { seed: number; onWin: () => void; onLose?: () => void; hintRef?: HintRef; difficulty?: number }) {
  const puzzle = useMemo(() => generateReliquary(seed), [seed]);
  const [die, setDie] = useState(puzzle.die);
  const [used, setUsed] = useState(0);
  const [rolling, setRolling] = useState<number | null>(null);
  const limit = Math.max(difficulty >= 10 ? 42 : ROLL_LIMIT, puzzle.par);
  const home = die.at === puzzle.gate && die.faces[0] === 1;
  const spent = used >= limit;
  const [top, , , near, right] = die.faces;

  if (hintRef) hintRef.current = tier => {
    const found = rollSearch(die, puzzle.gate, puzzle.stones);
    if (!found || found.move === null || found.distance > limit - used) return 'There are not enough rolls left from here. Restart the trial.';
    return tier === 1 ? `The die can be brought home in ${found.distance} rolls from here. Watch which face the skull turns to.` : `Roll ${NAMES[found.move]} next.`;
  };

  function go(d: number) {
    if (home || spent || rolling !== null) return;
    const next = roll(die, d, puzzle.stones);
    if (!next) return;
    setRolling(d); playSound('clink');
    window.setTimeout(() => {
      setDie(next); setUsed(used + 1); setRolling(null);
      if (next.at === puzzle.gate && next.faces[0] === 1) window.setTimeout(onWin, 500);
      else if (used + 1 >= limit) window.setTimeout(() => onLose?.(), 500);
    }, ROLL_MS);
  }

  return <div className="dd">
    <p>Roll the die into the fire with the skull on top.</p>
    <p className="dd-where">THE SKULL ☠ IS <b>{FACE_NAMES[die.faces.indexOf(1)].toUpperCase()}</b></p>
    <div className="dd-stage"><div className="dd-cube"><span className="top">{face(top)}</span><span className="near">{face(near)}</span><span className="right">{face(right)}</span></div></div>
    <div className="dd-table"><div className="dd-board" style={{ gridTemplateColumns: `repeat(${ROLL},${CELL}px)`, gridAutoRows: `${CELL}px`, gap: GAP }}>
      {Array.from({ length: ROLL * ROLL }, (_, i) => {
        const stone = puzzle.stones.includes(i), gate = i === puzzle.gate;
        return <div key={i} className={stone ? 'stone' : gate ? 'gate' : ''}>
          {(stone || gate) && <><i className="blk-top" /><i className="blk-near" /><i className="blk-right" /></>}
          {gate && <><i className="flame fa" /><i className="flame fb" /></>}
        </div>;
      })}
      <div key={used} className={`dd-roller ${used ? 'landed' : ''}`} aria-hidden="true" style={{
        width: EDGE, height: EDGE,
        left: (die.at % ROLL) * (CELL + GAP) + (CELL - EDGE) / 2, top: Math.floor(die.at / ROLL) * (CELL + GAP) + (CELL - EDGE) / 2,
        ...(rolling === null ? {} : { transformOrigin: TUMBLE[rolling].origin, transform: TUMBLE[rolling].turn, transition: `transform ${ROLL_MS}ms cubic-bezier(.5,-.22,.55,1)` }),
      }}>{die.faces.map((v, i) => <span key={i} className={SIDES[i]}><b>{face(v)}</b></span>)}</div>
    </div></div>
    <div className="dd-pad">{ARROWS.map((arrow, d) => <button key={d} className={`dd-arrow-${d}`} disabled={home || spent} onClick={() => go(d)} aria-label={`Roll ${NAMES[d]}`}>{arrow}</button>)}</div>
    <p className="dd-rolls">ROLLS LEFT <b>{limit - used}</b></p>
  </div>;
}
