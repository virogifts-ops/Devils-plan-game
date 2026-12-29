// The Devil's advanced cube count, in heaven's stone: one 3 × 3 pattern of pillars, repeated four times.
import { useEffect, useMemo, useState } from 'react';
import { playSound } from '../../audio';
import { mulberry32 } from '../../engine/rng';
import { Solve, type Play } from './shared';

const SIDE = 6, CUBE = 30, TIME = 180;

/** Heights of the 36 stacks, with the 3 × 3 chunk they are all made from. */
export function pillarHeights(seed: number) {
  const random = mulberry32(seed);
  const chunk = Array.from({ length: 9 }, () => 1 + Math.floor(random() * 3));
  const heights = Array.from({ length: SIDE * SIDE }, (_, i) => chunk[(Math.floor(i / SIDE) % 3) * 3 + (i % SIDE) % 3]);
  return { chunk, heights, total: 4 * chunk.reduce((a, b) => a + b, 0) };
}

export function PillarStones(play: Play) {
  const [round, setRound] = useState(0);
  const { chunk, heights, total } = useMemo(() => pillarHeights(play.seed + round * 7919), [play.seed, round]);
  const [answer, setAnswer] = useState('');
  const [left, setLeft] = useState(TIME);
  const [turning, setTurning] = useState(true);
  const [hinted, setHinted] = useState(0);
  const [note, setNote] = useState('Count one quarter, then multiply by four.');

  /** A wrong total or an empty glass costs a life and raises a new set of pillars. */
  function fail(why: string) {
    play.lose(); setRound(r => r + 1); setLeft(TIME); setAnswer(''); setHinted(0); setNote(`${why} New pillars stand before you.`);
  }
  const running = !play.over && !play.paused;
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => { if (document.visibilityState !== 'hidden') setLeft(v => Math.max(0, v - 1)); }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  useEffect(() => { if (left === 0 && running) fail('Time ran out.'); }, [left, running]);

  function submit() {
    if (play.over || !answer) return;
    if (Number(answer) === total) { playSound('correct'); play.win(); } else fail('That is not the number.');
  }
  return <>
    <div className="at-pillar-scene" aria-label="Slowly turning three-dimensional pillars of stone cubes">
      <div className={`at-pillar-turn ${turning && !play.paused ? '' : 'still'}`}>
        {heights.flatMap((height, i) => Array.from({ length: height }, (_, z) =>
          <div className="at-stonecube" key={`${round}:${i}:${z}`} style={{ transform: `translate3d(${(i % SIDE - (SIDE - 1) / 2) * CUBE}px,${-z * CUBE}px,${(Math.floor(i / SIDE) - (SIDE - 1) / 2) * CUBE}px)` }}>
            <span className="front" /><span className="back" /><span className="right" /><span className="left" /><span className="top" />
          </div>))}
      </div>
    </div>
    <p className={`at-target ${left <= 30 ? 'hurry' : ''}`}>TIME LEFT <b>{clock(left)}</b></p>
    <div className="ag-row"><button className="ag-ghost" onClick={() => setTurning(v => !v)}>{turning ? 'PAUSE ROTATION' : 'RESUME ROTATION'}</button></div>
    <div className="at-total"><input type="number" inputMode="numeric" value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Total cubes" aria-label="Total cubes" /><button className="ag-button" disabled={!answer || play.over} onClick={submit}>SUBMIT</button></div>
    <p className="at-note" aria-live="polite">{note}</p>
    <Solve play={play} onSolve={() => setAnswer(String(total))} hint={() => {
      const row = hinted % 2; setHinted(hinted + 1);
      return `In one 3 × 3 quarter, row ${row + 1} holds ${chunk.slice(row * 3, row * 3 + 3).reduce((a, b) => a + b, 0)} cubes.`;
    }} />
  </>;
}
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
