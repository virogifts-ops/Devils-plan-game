import { useMemo, useState } from 'react';
import { playSound } from '../audio';
import { CHANCES, HOLES, JUMPS, canJump, generateFeathers, jump, solveAscent } from './feather-fall';
import './feather-fall.css';

type HintRef = { current: ((tier: 1 | 2 | 3) => string) | null };

export function FeatherFall({ seed, onWin, onLose, hintRef }: { seed: number; onWin: () => void; onLose?: () => void; hintRef?: HintRef }) {
  const start = useMemo(() => generateFeathers(seed), [seed]);
  const [board, setBoard] = useState(start);
  const [picked, setPicked] = useState<number | null>(null);
  const [chances, setChances] = useState(CHANCES);
  const left = board.filter(Boolean).length;
  const moves = JUMPS.filter(j => canJump(board, j));
  const won = left === 1;
  const stuck = !won && !moves.length;
  const name = (i: number) => `row ${HOLES[i][0] + 1}, place ${HOLES[i][1] + 1}`;

  if (hintRef) hintRef.current = tier => {
    if (tier === 1) return 'Think backwards: the last jump needs two feathers side by side. Keep your feathers close together.';
    const path = solveAscent(board);
    if (!path?.length) return 'This board can no longer be finished. Tap START AGAIN.';
    if (path.length <= 1) { const empty=board.findIndex(v=>!v); return 'There are '+board.filter(Boolean).length+' feathers left. The remaining empty landing hole is '+name(empty)+'. Work out which adjacent feather can reach it.'; }
    return tier === 2 ? `Move the feather at ${name(path[0][0])}.` : `Move the feather at ${name(path[0][0])} to ${name(path[0][2])}.`;
  };

  function tap(i: number) {
    if (won || stuck) return;
    const move = moves.find(([f, , t]) => f === picked && t === i);
    if (!move) { setPicked(board[i] ? i : null); return; }
    const next = jump(board, move); setBoard(next); setPicked(null); playSound('clink');
    if (next.filter(Boolean).length === 1) window.setTimeout(onWin, 700);
    else if (!JUMPS.some(j => canJump(next, j))) {
      setChances(chances - 1); playSound('wrong');
      if (chances === 1) window.setTimeout(() => onLose?.(), 900);
    }
  }
  const reset = () => { setBoard(start); setPicked(null); };

  return <div className="ff">
    <p>Leave just one feather. Tap a feather, then the glowing space it can jump to. The feather it jumps over floats away.</p>
    <div className="ff-board">{[0, 1, 2, 3, 4].map(r => <div key={r}>{HOLES.map(([row], i) => row === r && <button key={i} className={`${board[i] ? 'full' : ''} ${picked === i ? 'picked' : ''} ${moves.some(([f, , t]) => f === picked && t === i) ? 'target' : ''}`} onClick={() => tap(i)} aria-label={`${name(i)}${board[i] ? ', feather' : ''}`}>{board[i] ? '🪶' : ''}</button>)}</div>)}</div>
    <p className="ff-count" aria-live="polite">{left} FEATHER{left === 1 ? '' : 'S'} · {chances} CHANCE{chances === 1 ? '' : 'S'}</p>
    {stuck && <p className="ff-stuck">No jumps left. That cost a chance.</p>}
    <button className="ff-again" disabled={won || chances === 0} onClick={reset}>START AGAIN</button>
  </div>;
}
