import { useMemo, useState } from 'react';
import { playSound } from '../audio';
import { isAngelTester, recordChoir } from './angelStore';
import { CHOIR, generateChoir } from './puzzles';

export const MAX_GRACE = 5;
const CLOUDS = ['#f3d9d0', '#d8e6f3', '#f6e7b0', '#dcead3', '#e6dcf1', '#f4dcc0', '#d3ebe8'];

/** Angelic twist: no lives and no clock. Mistakes dim your Grace; three true angels in a row restore one. */
export function Choir({ onBack }: { onBack: () => void }) {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const puzzle = useMemo(() => generateChoir(seed), [seed]);
  const [angels, setAngels] = useState<number[]>([]);
  const [marks, setMarks] = useState<number[]>([]);
  const [grace, setGrace] = useState(MAX_GRACE);
  const [streak, setStreak] = useState(0);
  const [placing, setPlacing] = useState(true);
  const [msg, setMsg] = useState('Seven angels: one in every row, every column and every coloured cloud. No two may touch, even at corners.');
  const won = angels.length === CHOIR, fallen = grace === 0;
  function again() { setSeed(s => s + 1); setAngels([]); setMarks([]); setGrace(MAX_GRACE); setStreak(0); setMsg('A new sky. Your Grace is restored.'); }
  function tap(i: number) {
    if (won || fallen || angels.includes(i)) return;
    if (!placing) { setMarks(m => m.includes(i) ? m.filter(x => x !== i) : [...m, i]); return; }
    if (puzzle.solution[Math.floor(i / CHOIR)] === i % CHOIR) {
      const next = [...angels, i]; setAngels(next); playSound('correct');
      const run = streak + 1; setStreak(run === 3 ? 0 : run);
      const restored = run === 3 && grace < MAX_GRACE ? grace + 1 : grace; setGrace(restored);
      if (next.length === CHOIR) { recordChoir(restored); playSound('win'); setMsg('The choir is complete.'); } else setMsg(run === 3 && restored > grace ? 'Three in harmony. A measure of Grace returns.' : 'An angel takes her place.');
    } else {
      const next = grace - 1; setGrace(next); setStreak(0); playSound('wrong');
      setMarks(m => m.includes(i) ? m : [...m, i]);
      setMsg(next ? 'Not there. Your Grace dims.' : 'Your Grace is spent. You fall, but nothing is lost. Rise and try again.');
    }
  }
  return <><button className="ag-ghost ag-leave" onClick={onBack}>← THE ASCENSION</button><small>TRIAL I</small><h1>Choir of Seven</h1>
    <div className="ag-grace" aria-label={`${grace} of ${MAX_GRACE} Grace`}>{Array.from({ length: MAX_GRACE }, (_, i) => <span key={i} className={i < grace ? 'on' : ''}>◯</span>)}<small>GRACE</small></div>
    <p aria-live="polite">{msg}</p>
    <div className="ag-choir">{puzzle.regions.map((cloud, i) => <button key={i} style={{ background: CLOUDS[cloud] }} onClick={() => tap(i)} aria-label={`Row ${Math.floor(i / CHOIR) + 1} column ${i % CHOIR + 1}`}>{angels.includes(i) ? '👼' : marks.includes(i) ? '·' : ''}</button>)}</div>
    {won ? <><p className="ag-stars">{'★'.repeat(grace)}{'☆'.repeat(MAX_GRACE - grace)}</p><button className="ag-button" onClick={onBack}>RETURN</button></>
      : fallen ? <button className="ag-button" onClick={again}>RISE AGAIN</button>
        : <div className="ag-row"><button className={placing ? 'ag-button' : 'ag-ghost'} onClick={() => setPlacing(true)}>PLACE ANGEL</button><button className={placing ? 'ag-ghost' : 'ag-button'} onClick={() => setPlacing(false)}>MARK EMPTY</button></div>}
    {isAngelTester() && !won && <button className="ag-ghost" onClick={() => setAngels(puzzle.solution.map((c, r) => r * CHOIR + c))}>TEST ONLY: REVEAL ALL</button>}
  </>;
}
