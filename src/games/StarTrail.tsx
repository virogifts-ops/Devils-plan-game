import { useMemo, useState } from 'react';
import { playSound } from '../audio';
import { CHANCES, finishTrail, movesFrom, skyFor, usedThreads } from './star-trail';
import './star-trail.css';

type HintRef = { current: ((tier: 1 | 2 | 3) => string) | null };

export function StarTrail({ seed, onWin, onLose, hintRef }: { seed: number; onWin: () => void; onLose?: () => void; hintRef?: HintRef }) {
  const sky = useMemo(() => skyFor(seed), [seed]);
  const [trail, setTrail] = useState<number[]>([]);
  const [chances, setChances] = useState(CHANCES);
  const used = usedThreads(sky, trail);
  const here = trail[trail.length - 1];
  const won = used.size === sky.threads.length;
  const stuck = trail.length > 0 && !won && !movesFrom(sky, trail).length;
  const place = (i: number) => {
    const [x, y] = sky.stars[i];
    return `${y < 34 ? 'top' : y > 66 ? 'bottom' : 'middle'}${x < 34 ? ' left' : x > 66 ? ' right' : ''}`;
  };

  if (hintRef) hintRef.current = tier => {
    const path = finishTrail(sky, trail);
    if (tier === 1 && !trail.length && path?.length) return `A valid trail begins at the ${place(path[0])} eye. Start there, then trace each thread once.`;
    if (path && path.length - trail.length <= 1) return `Only one thread remains from the ${place(trail[trail.length-1])} eye. Check the unused connection at that endpoint before completing the trail.`;
    if (tier === 1 && trail.length) return `You have used ${trail.length-1} threads. From the ${place(trail[trail.length-1])} eye, choose a connection that does not isolate an unused branch.`;
    if (!path) return 'This trail can no longer be finished. Tap BEGIN AGAIN.';
    if (!trail.length && path.length > 1) return `Begin at the ${place(path[0])} eye.`;
    if (path.length - trail.length <= 1) return `Only one thread remains from the ${place(trail[trail.length-1])} eye. Check the unused connection at that endpoint before completing the trail.`;
    return `From here, go to the ${place(path[trail.length])} eye.`;
  };

  function tap(n: number) {
    if (won || stuck || chances === 0 || (trail.length && !movesFrom(sky, trail).includes(n))) return;
    const next = [...trail, n]; setTrail(next); playSound('tap');
    if (next.length === sky.threads.length + 1) window.setTimeout(onWin, 700);
    else if (!movesFrom(sky, next).length) {
      setChances(chances - 1); playSound('wrong');
      if (chances === 1) window.setTimeout(() => onLose?.(), 900);
    }
  }

  return <div className="st">
    <p>Light every thread once, in one unbroken journey. Tap an eye to begin, then tap the next eye along a thread.</p>
    <svg className="st-sky" viewBox="0 0 100 100">
      {sky.threads.map(([a, b], i) => <line key={i} x1={sky.stars[a][0]} y1={sky.stars[a][1]} x2={sky.stars[b][0]} y2={sky.stars[b][1]} className={used.has(i) ? 'lit' : ''} />)}
      {sky.stars.map(([x, y], i) => <g key={i} role="button" aria-label={`${place(i)} eye`} onClick={() => tap(i)}><circle cx={x} cy={y} r="10" fill="transparent" /><g className={i === here ? 'eye here' : 'eye'}><path d={`M${x - 8} ${y}Q${x} ${y - 8} ${x + 8} ${y}Q${x} ${y + 8} ${x - 8} ${y}Z`} /><ellipse cx={x} cy={y} rx="1.4" ry="3.6" /></g></g>)}
    </svg>
    <p className="st-count" aria-live="polite">{used.size}/{sky.threads.length} THREADS · {chances} CHANCE{chances === 1 ? '' : 'S'}</p>
    {stuck && <p className="st-stuck">No way forward. That cost a chance.</p>}
    <button className="st-again" disabled={won || chances === 0} onClick={() => setTrail([])}>BEGIN AGAIN</button>
  </div>;
}
