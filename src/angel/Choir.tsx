import { useEffect, useMemo, useState } from 'react';
import { playSound } from '../audio';
import { getAngel, isAngelTester, recordTrial, setChoirLives } from './angelStore';
import { CHOIR, choirCanPlace, generateChoir } from './puzzles';

export const STARTING_LIVES = 5;
const CLOUDS = ['#87524a', '#3f627f', '#80652c', '#4f7049', '#70527f', '#895d35', '#356f6a'];
const INTRO = 'Place seven angels: one in every row, every column and every coloured cloud. No two may touch, even at corners.';

export function Choir({ onBack, onNext, onLivesChange }: { onBack: () => void; onNext?: () => void; onLivesChange?: (lives: number) => void }) {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const puzzle = useMemo(() => generateChoir(seed), [seed]);
  const [angels, setAngels] = useState<number[]>([]);
  const [marks, setMarks] = useState<number[]>([]);
  const [lives, setLives] = useState(() => getAngel().choirLives);
  const [wrongTries, setWrongTries] = useState(0);
  const [placing, setPlacing] = useState(true);
  const [msg, setMsg] = useState(INTRO);
  const [lossAnimation, setLossAnimation] = useState(false);
  const [gainAnimation, setGainAnimation] = useState(false);
  const [winAnimation, setWinAnimation] = useState(false);
  const won = angels.length === CHOIR, fallen = lives === 0;

  useEffect(() => {
    if (getAngel().choirLives !== 0) return;
    setLives(STARTING_LIVES); setChoirLives(STARTING_LIVES); onLivesChange?.(STARTING_LIVES);
    setGainAnimation(true); playSound('clink'); setMsg('A fresh sky appears. Your five lives have been restored. Begin again.');
  }, [onLivesChange]);

  useEffect(() => {
    if (!lossAnimation) return;
    if (lives > 0) {
      const timer = window.setTimeout(() => setLossAnimation(false), 1500);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => {
      setLossAnimation(false);
      setSeed(Math.floor(Math.random() * 1e9));
      setAngels([]); setMarks([]); setWrongTries(0); setPlacing(true);
      setLives(STARTING_LIVES); setChoirLives(STARTING_LIVES); onLivesChange?.(STARTING_LIVES);
      setGainAnimation(true); playSound('clink');
      setMsg('A fresh sky appears. Your five lives have been restored. Begin again.');
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [lossAnimation, lives, onLivesChange]);

  useEffect(() => {
    if (!winAnimation) return;
    const timer = window.setTimeout(() => setWinAnimation(false), 2600);
    return () => window.clearTimeout(timer);
  }, [winAnimation]);

  useEffect(() => {
    if (!gainAnimation) return;
    const timer = window.setTimeout(() => setGainAnimation(false), 2100);
    return () => window.clearTimeout(timer);
  }, [gainAnimation]);

  function loseLife(reason: string) {
    setWrongTries(0);
    const next = Math.max(0, lives - 1);
    setLives(next); setChoirLives(next); onLivesChange?.(next);
    setLossAnimation(true); playSound('wrong'); playSound('life-lost'); if (next === 0) playSound('lose');
    setMsg(next ? reason + ' One life lost. Check the row, column, cloud and touching rules.' : 'No lives remain. The sky will be renewed with a fresh puzzle.');
  }

  function tap(i: number) {
    if (won || fallen || lossAnimation || gainAnimation) return;
    if (!placing) {
      if (angels.includes(i)) { setMsg('An angel is already placed here. Choose an empty position to mark.'); return; }
      setMarks(current => current.includes(i) ? current.filter(x => x !== i) : [...current, i]);
      return;
    }
    if (angels.includes(i)) return;
    if (marks.includes(i)) { setMsg('You marked this position as empty. Remove the mark before placing an angel here.'); return; }
    if (!choirCanPlace(puzzle.regions, angels, i)) {
      const nextWrongTries = wrongTries + 1;
      playSound('wrong');
      if (nextWrongTries >= 3) {
        loseLife('Three incorrect placements.');
      } else {
        setWrongTries(nextWrongTries);
        setMsg(`That placement is incorrect. ${3 - nextWrongTries} ${3 - nextWrongTries === 1 ? 'wrong try' : 'wrong tries'} left before you lose a life. Check the row, column, cloud and touching rules.`);
      }
      return;
    }
    const next = [...angels, i];
    setAngels(next); playSound('correct');
    if (next.length === CHOIR) {
      recordTrial('choir', lives); playSound('win'); setWinAnimation(true); setMsg('The choir is complete. All seven rules are satisfied.');
    } else setMsg('A valid placement. Keep one angel in each row, column and cloud, with no touching.');
  }

  return <>
    <div className="ag-lives" aria-label={`${lives} of ${STARTING_LIVES} lives`}>
      {Array.from({ length: STARTING_LIVES }, (_, i) => <span key={i} className={i < lives ? 'on' : ''}>♥</span>)}
      <b className="ag-lives-count">{lives}</b><small>LIVES</small>
    </div>
    <p aria-live="polite">{msg}</p>
    <p className="ag-choir-help" aria-live="polite">WRONG TRIES: {wrongTries}/3 · Three incorrect placements cost one life.</p>
    <div className="ag-choir">{puzzle.regions.map((cloud, i) => <button key={i} className={`${angels.includes(i) ? 'angel-placed' : ''} ${marks.includes(i) ? 'angel-marked' : ''}`} style={{ background: CLOUDS[cloud], color: '#fff8e7', border: '1px solid #e5d6ad' }} onClick={() => tap(i)} disabled={fallen || lossAnimation || gainAnimation || won} aria-label={`Row ${Math.floor(i / CHOIR) + 1} column ${i % CHOIR + 1}`}>{angels.includes(i) ? '👼' : marks.includes(i) ? '×' : ''}</button>)}</div>
    <div className="ag-row"><button className={placing ? 'ag-button' : 'ag-ghost'} onClick={() => setPlacing(true)} disabled={fallen || lossAnimation || gainAnimation || won}>PLACE ANGEL</button><button className={placing ? 'ag-ghost' : 'ag-button'} onClick={() => setPlacing(false)} disabled={fallen || lossAnimation || gainAnimation || won}>MARK EMPTY</button></div>
    <p className="ag-choir-help">Use MARK EMPTY as a pencil mark. Marked cells cannot receive an angel until you clear the mark.</p>
    {won && <><p className="ag-stars">{'★'.repeat(Math.min(STARTING_LIVES, lives))}{'☆'.repeat(Math.max(0, STARTING_LIVES - lives))}</p>{onNext && <button className="ag-button" onClick={onNext}>NEXT TRIAL</button>} <button className="ag-ghost" onClick={onBack}>RETURN</button></>}
    {isAngelTester() && !won && <button className="ag-ghost" onClick={() => { setAngels(puzzle.solution.map((c, r) => r * CHOIR + c)); recordTrial('choir', lives); }}>TEST ONLY: REVEAL ALL</button>}
    {lossAnimation && <div className="ag-life-change-overlay ag-life-loss" role="status" aria-live="assertive"><div className="ag-life-change-card"><span>THE CHOIR · LIFE LOST</span><strong>−1 LIFE</strong><div className="ag-heart-burst" aria-hidden="true">{Array.from({length:5}, (_, i) => <span key={i}>♥</span>)}</div><b>{lives} LIVES REMAINING</b><small>{lives ? 'STEADY YOURSELF. THE PUZZLE CONTINUES.' : 'THE SKY IS BEING RENEWED.'}</small></div></div>}
    {winAnimation && <div className="ag-life-change-overlay ag-choir-victory" role="status" aria-live="polite"><div className="ag-life-change-card"><span>THE FIRST HEAVEN · TRIAL CLEARED</span><strong>CHOIR COMPLETE</strong><div className="ag-heart-burst" aria-hidden="true">{Array.from({length:7}, (_, i) => <span key={i}>✦</span>)}</div><b>{lives} STARS EARNED</b><small>HARMONY RESTORED.</small></div></div>}
    {gainAnimation && <div className="ag-life-change-overlay ag-life-gain" role="status" aria-live="polite"><div className="ag-life-change-card"><span>THE CHOIR · NEW BEGINNING</span><strong>+5 LIVES</strong><div className="ag-heart-burst" aria-hidden="true">{'♥'.repeat(5)}</div><b>FRESH PUZZLE · FIVE LIVES RESTORED</b><small>A NEW SKY AWAITS.</small></div></div>}
  </>;
}
