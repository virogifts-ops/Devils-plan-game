import { useMemo, useState } from 'react';
import { playSound } from '../audio';
import { isAngelTester, recordChoir } from './angelStore';
import { CHOIR, generateChoir } from './puzzles';

export const STARTING_LIVES = 5;
const CLOUDS = ['#f3d9d0', '#d8e6f3', '#f6e7b0', '#dcead3', '#e6dcf1', '#f4dcc0', '#d3ebe8'];

/** Each incorrect placement costs one life. */
export function Choir({ onBack, onLivesChange }: { onBack: () => void; onLivesChange?: (lives: number) => void }) {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const puzzle = useMemo(() => generateChoir(seed), [seed]);
  const [angels, setAngels] = useState<number[]>([]);
  const [marks, setMarks] = useState<number[]>([]);
  const [lives, setLives] = useState(STARTING_LIVES);
  const [placing, setPlacing] = useState(true);
  const [msg, setMsg] = useState('Seven angels: one in every row, every column and every coloured cloud. No two may touch, even at corners.');
  const won = angels.length === CHOIR, fallen = lives === 0;
  function again() { setSeed(s => s + 1); setAngels([]); setMarks([]); setLives(STARTING_LIVES); onLivesChange?.(STARTING_LIVES); setMsg('A new sky. Your lives are restored.'); }
  function tap(i: number) {
    if (won || fallen || angels.includes(i)) return;
    if (!placing) { setMarks(m => m.includes(i) ? m.filter(x => x !== i) : [...m, i]); return; }
    if (puzzle.solution[Math.floor(i / CHOIR)] === i % CHOIR) {
      const next = [...angels, i]; setAngels(next); playSound('correct');
      if (next.length === CHOIR) { recordChoir(lives); playSound('win'); setMsg('The choir is complete.'); } else setMsg('An angel takes her place.');
    } else {
      const next = lives - 1; setLives(next); onLivesChange?.(next); playSound('wrong');
      setMarks(m => m.includes(i) ? m : [...m, i]);
      setMsg(next ? 'Not there. You have lost a life.' : 'No lives remain. Restart the trial to try again.');
    }
  }
  return <><button className="ag-ghost ag-leave" onClick={onBack}>← THE ASCENSION</button><small>TRIAL I</small><h1>Choir of Seven</h1>
    <div className="ag-lives" aria-label={`${lives} of ${STARTING_LIVES} lives`}>{Array.from({ length: STARTING_LIVES }, (_, i) => <span key={i} className={i < lives ? 'on' : ''}>♥</span>)}<small>LIVES</small></div>
    <p aria-live="polite">{msg}</p>
    <div className="ag-choir">{puzzle.regions.map((cloud, i) => <button key={i} style={{ background: CLOUDS[cloud] }} onClick={() => tap(i)} aria-label={`Row ${Math.floor(i / CHOIR) + 1} column ${i % CHOIR + 1}`}>{angels.includes(i) ? '👼' : marks.includes(i) ? '·' : ''}</button>)}</div>
    {won ? <><p className="ag-stars">{'★'.repeat(lives)}{'☆'.repeat(STARTING_LIVES - lives)}</p><button className="ag-button" onClick={onBack}>RETURN</button></>
      : fallen ? <button className="ag-button" onClick={again}>RISE AGAIN</button>
        : <div className="ag-row"><button className={placing ? 'ag-button' : 'ag-ghost'} onClick={() => setPlacing(true)}>PLACE ANGEL</button><button className={placing ? 'ag-ghost' : 'ag-button'} onClick={() => setPlacing(false)}>MARK EMPTY</button></div>}
    {isAngelTester() && !won && <button className="ag-ghost" onClick={() => setAngels(puzzle.solution.map((c, r) => r * CHOIR + c))}>TEST ONLY: REVEAL ALL</button>}
  </>;
}
