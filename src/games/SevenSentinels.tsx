import { useEffect, useMemo, useState } from 'react';
import { generateSentinels, SENTINELS, sentinelCanPlace } from './seven-sentinels';

type HintRef = { current: ((tier: 1 | 2 | 3) => string) | null };
type Props = { seed: number; onWin: () => void; onLose?: () => void; onWrongGuess?: () => boolean; hintRef?: HintRef };
const REGIONS = ['#e8d7b7','#d7e3d0','#d4dfeb','#ead6d2','#e4d9ee','#e9e1bd','#cfe2dc'];

export function SevenSentinels({ seed, onWin, onLose, onWrongGuess, hintRef }: Props) {
  const [round, setRound] = useState(0);
  const puzzle = useMemo(() => generateSentinels(seed + round * 104729), [seed, round]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [marks, setMarks] = useState<number[]>([]);
  const [wrong, setWrong] = useState(0);
  const [marking, setMarking] = useState(false);
  const [message, setMessage] = useState('Place seven sentinels. Every row, column and sanctuary must contain one, and no two sentinels may attack each other like chess knights.');
  const [locked, setLocked] = useState(false);
  const won = placed.length === SENTINELS;

  useEffect(() => {
    if (!hintRef) return;
    hintRef.current = tier => tier === 1
      ? 'Each row, column and coloured sanctuary needs exactly one sentinel. A knight attacks two squares in one direction and one at a right angle.'
      : tier === 2
        ? 'Start with a row where the coloured sanctuary and knight-attack rules leave the fewest possible squares. Every accepted placement is checked to ensure the rest can still be completed.'
        : `The solution columns, from top row to bottom row, are: ${puzzle.solution.map(c => c + 1).join(' · ')}.`;
  }, [hintRef, puzzle]);

  function wrongPlacement() {
    const next = wrong + 1;
    if (next < 3) {
      setWrong(next);
      setMessage(`That square breaks a rule or leaves no possible completion. ${3 - next} incorrect ${3 - next === 1 ? 'try' : 'tries'} remain before a life is lost.`);
      return;
    }
    setWrong(0);
    const paid = onWrongGuess?.() ?? false;
    if (!paid) {
      setLocked(true);
      setMessage('Three incorrect placements. The trial has ended.');
      onLose?.();
      return;
    }
    setPlaced([]); setMarks([]); setMarking(false); setRound(v => v + 1);
    setMessage('Three incorrect placements cost one life. A new sanctuary map has appeared; begin again.');
  }

  function tap(cell: number) {
    if (locked || won) return;
    if (marking) {
      if (placed.includes(cell)) { setMessage('A sentinel is already here.'); return; }
      setMarks(current => current.includes(cell) ? current.filter(v => v !== cell) : [...current, cell]);
      return;
    }
    if (placed.includes(cell)) return;
    if (marks.includes(cell)) { setMessage('Clear the empty mark before placing a sentinel here.'); return; }
    if (!sentinelCanPlace(puzzle.regions, placed, cell)) { wrongPlacement(); return; }
    const next = [...placed, cell];
    setPlaced(next); setWrong(0);
    if (next.length === SENTINELS) {
      setMessage('All seven sentinels are in harmony. Every sanctuary rule is satisfied.');
      onWin();
    } else setMessage('A valid placement. Continue: one sentinel in every row, column and sanctuary, with no knight attacks.');
  }

  return <div style={{width:'100%',maxWidth:540,margin:'0 auto',display:'grid',gap:10}}>
    <div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center',fontSize:12,letterSpacing:'.08em',fontWeight:900}}>
      <span>✦ {placed.length} / 7 PLACED</span><span>WRONG TRIES {wrong}/3</span>
    </div>
    <p className="instruction">SEVEN SANCTUARIES · One sentinel per row, column and coloured region. Sentinels cannot attack one another with a knight’s move.</p>
    <div role="grid" aria-label="Seven Sentinels puzzle board" style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',width:'100%',aspectRatio:'1',gap:3,padding:4,border:'1px solid #b99b59',borderRadius:12,background:'#111a17',boxShadow:'0 8px 24px #0005'}}>
      {puzzle.regions.map((region, cell) => {
        const sentinel = placed.includes(cell), marked = marks.includes(cell), row = Math.floor(cell / 7), col = cell % 7;
        return <button key={cell} role="gridcell" aria-label={`Row ${row + 1}, column ${col + 1}${sentinel ? ', sentinel placed' : marked ? ', marked empty' : ''}`} onClick={() => tap(cell)} disabled={locked || won} style={{minWidth:0,minHeight:0,padding:0,border:'1px solid #8b8c7d66',borderRadius:4,background:REGIONS[region],color:'#1b211d',fontSize:'clamp(17px,5vw,28px)',fontWeight:900,display:'grid',placeItems:'center',cursor:locked||won?'default':'pointer',boxShadow:sentinel?'inset 0 0 0 2px #f5e3a8,0 0 12px #d7b45a88':'none',opacity:marked?.65:1}}>
          {sentinel ? '♞' : marked ? '×' : ''}
        </button>;
      })}
    </div>
    <div style={{display:'flex',justifyContent:'center',gap:8,flexWrap:'wrap'}}>
      <button className={marking?'secondary-button':'primary-button'} onClick={()=>setMarking(false)} disabled={locked||won}>PLACE SENTINEL</button>
      <button className={marking?'primary-button':'secondary-button'} onClick={()=>setMarking(true)} disabled={locked||won}>MARK EMPTY</button>
    </div>
    <p className="instruction" aria-live="polite">{message}</p>
    <p className="instruction" style={{textAlign:'center'}}>♞ SENTINEL · COLOURS = SEVEN SANCTUARIES · × = PENCIL MARK</p>
    {won && <div className="logic-challenge-card"><strong>THE SEVEN SANCTUARIES ARE SECURE</strong><p>Every row, column and region holds one sentinel. None can attack another.</p></div>}
  </div>;
}
