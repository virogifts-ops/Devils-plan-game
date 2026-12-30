import { useMemo, useState } from 'react';
import { playSound } from '../../audio';
import { CHOIR, choirCanPlace, generateChoir } from '../puzzles';
import * as P from './puzzles';
import { Counter, Solve, STUCK, place, type Game, type Play } from './shared';
import { SECOND_GAMES } from './Games2';
import { GRID_GAMES } from './Games3';
import { PLAY_GAMES } from './Games4';
import { PillarStones } from './PillarStones';
export type { Moves } from './shared';

const Chalices: Game = play => {
  const puzzle = useMemo(() => P.generateChalices(play.seed), [play.seed]);
  const fresh = () => [puzzle.caps[0], 0, 0];
  const [levels, setLevels] = useState(fresh);
  const [from, setFrom] = useState<number | null>(null);
  const [used, setUsed] = useState(0);
  const limit = puzzle.par + 3;
  const restart = () => { play.again(); setLevels(fresh()); setUsed(0); setFrom(null); };
  function tap(i: number) {
    if (play.over) return;
    if (from === null) { if (levels[i]) setFrom(i); return; }
    setFrom(null);
    const next = P.pour(levels, puzzle.caps, from, i);
    if (next.join() === levels.join()) return;
    setLevels(next); setUsed(used + 1); playSound('tap');
    if (next.includes(puzzle.target)) play.win(); else if (used + 1 >= limit) restart();
  }
  return <>
    <p className="at-target">LEAVE EXACTLY <b>{puzzle.target}</b> IN ANY CHALICE</p>
    <div className="at-row">{puzzle.caps.map((cap, i) => <button key={i} className={`at-chalice ${from === i ? 'picked' : ''}`} onClick={() => tap(i)} aria-label={`Chalice holding ${levels[i]} of ${cap}`}>
      <span className="at-cup" style={{ height: `${60 + cap * 10}px` }}><span className="at-fill" style={{ height: `${levels[i] / cap * 100}%` }} /></span>
      <strong>{levels[i]}</strong><small>holds {cap}</small></button>)}</div>
    <Counter used={used} limit={limit} onReset={restart} />
    <Solve play={play} onSolve={() => setLevels([puzzle.target, 0, 0])} hint={() => { const m = P.nextPour(levels, puzzle.caps, puzzle.target); return m ? `Pour the chalice that holds ${puzzle.caps[m[0]]} into the chalice that holds ${puzzle.caps[m[1]]}.` : STUCK; }} />
  </>;
};

const Halo: Game = play => {
  const puzzle = useMemo(() => P.generateDrift(play.seed), [play.seed]);
  const clouds = useMemo(() => new Set(puzzle.clouds), [puzzle]);
  const [at, setAt] = useState(puzzle.start);
  const [used, setUsed] = useState(0);
  const limit = puzzle.par + 2;
  const restart = () => { play.again(); setAt(puzzle.start); setUsed(0); };
  function go(dir: number) {
    if (play.over) return;
    const next = P.drift(at, dir, clouds);
    if (next === at) return;
    setAt(next); setUsed(used + 1); playSound('tap');
    if (next === puzzle.gate) play.win(); else if (used + 1 >= limit) restart();
  }
  return <>
    <div className="at-grid" style={{ gridTemplateColumns: `repeat(${P.DRIFT},1fr)` }}>{Array.from({ length: P.DRIFT * P.DRIFT }, (_, i) =>
      <div key={i} className={`at-cell ${clouds.has(i) ? 'at-cloud' : ''} ${i === puzzle.gate ? 'at-gate' : ''}`}>{i === at ? '◎' : clouds.has(i) ? '☁' : i === puzzle.gate ? '⛩' : ''}</div>)}</div>
    <div className="at-pad">{['▲', '▶', '▼', '◀'].map((arrow, d) => <button key={d} className={`at-arrow at-arrow-${d}`} onClick={() => go(d)} aria-label={['Up', 'Right', 'Down', 'Left'][d]}>{arrow}</button>)}</div>
    <Counter used={used} limit={limit} onReset={restart} />
    <Solve play={play} onSolve={() => setAt(puzzle.gate)} hint={() => { const d = P.nextDrift(at, puzzle.gate, clouds); return d === null ? STUCK : `Send the halo ${['up', 'right', 'down', 'left'][d]}.`; }} />
  </>;
};

const Lanterns: Game = play => {
  const puzzle = useMemo(() => P.generateLanterns(play.seed), [play.seed]);
  // Give players one confirmed lantern and one confirmed dark square to start their deductions.
  const starterLit = puzzle.solution.findIndex(Boolean);
  const starterDark = puzzle.solution.findIndex(v => !v);
  const [lit, setLit] = useState<number[]>(() => starterLit >= 0 ? [starterLit] : []);
  const [dark, setDark] = useState<number[]>(() => starterDark >= 0 ? [starterDark] : []);
  const [lighting, setLighting] = useState(true);
  const [wrong, setWrong] = useState(0);
  const [note, setNote] = useState('');
  function tap(i: number) {
    if (play.over || lit.includes(i)) return;
    if (!lighting) { if (i === starterDark) return; setDark(d => d.includes(i) ? d.filter(x => x !== i) : [...d, i]); return; }
    if (dark.includes(i)) return;
    if (!puzzle.solution[i]) {
      playSound('wrong');
      setDark(d => d.includes(i) ? d : [...d, i]);
      if (wrong + 1 >= 3) { setWrong(0); setNote(''); play.lose(); }
      else { setWrong(wrong + 1); setNote(`That square is dark. ${2 - wrong} wrong ${wrong === 1 ? 'try' : 'tries'} left before you lose a life.`); }
      return;
    }
    const next = [...lit, i];
    setLit(next); setNote(''); playSound('correct');
    if (next.length === puzzle.solution.filter(Boolean).length) play.win();
  }
  const line = Array.from({ length: P.LANTERNS }, (_, i) => i);
  return <>
    <p className="symmetry-progress">WRONG TRIES {wrong} / 3 · {lit.length} / {puzzle.solution.filter(Boolean).length} LANTERNS LIT</p>
    <div className="at-nono"><div />{puzzle.cols.map((c, x) => <div key={x} className="at-clue at-clue-col">{c.map((n, i) => <span key={i}>{n}</span>)}</div>)}
      {line.map(y => [<div key={`c${y}`} className="at-clue at-clue-row">{puzzle.rows[y].join(' ')}</div>,
        ...line.map(x => { const i = y * P.LANTERNS + x; return <button key={i} className={`at-cell ${lit.includes(i) ? 'at-on' : ''}`} onClick={() => tap(i)} aria-label={`Row ${y + 1} column ${x + 1}`}>{lit.includes(i) ? '✦' : dark.includes(i) ? '×' : ''}</button>; })])}</div>
    <div className="ag-row"><button className={lighting ? 'ag-button' : 'ag-ghost'} onClick={() => setLighting(true)}>LIGHT</button><button className={lighting ? 'ag-ghost' : 'ag-button'} onClick={() => setLighting(false)}>MARK DARK</button></div>
    <p className="at-note" aria-live="polite">{note}</p>
    <Solve play={play} onSolve={() => setLit(puzzle.solution.map((v, i) => v ? i : -1).filter(i => i >= 0))} hint={() => {
      const confirmed = puzzle.solution.map((v, i) => v && !lit.includes(i) ? i : -1).filter(i => i >= 0).slice(0, 3);
      if (!confirmed.length) return 'All lantern squares are already lit.';
      const next = [...lit, ...confirmed];
      setLit(next);
      setDark(current => current.filter(i => !confirmed.includes(i)));
      setNote(`Hint confirmed ${confirmed.length} lantern squares.`);
      if (next.length === puzzle.solution.filter(Boolean).length) play.win();
      return `These squares are definitely lanterns: ${confirmed.map(i => place(i, P.LANTERNS)).join('; ')}.`;
    }} />
  </>;
};

const VIRTUES = [['#d9534f', '♥'], ['#3f7fd1', '✦'], ['#3e9b62', '♣'], ['#e0a100', '☀']];
const Vials: Game = play => {
  const puzzle = useMemo(() => P.generateVials(play.seed), [play.seed]);
  const [vials, setVials] = useState(puzzle.vials);
  const [from, setFrom] = useState<number | null>(null);
  const [used, setUsed] = useState(0);
  const limit = puzzle.par + 5;
  const restart = () => { play.again(); setVials(puzzle.vials); setUsed(0); setFrom(null); };
  function tap(i: number) {
    if (play.over) return;
    if (from === null) { if (vials[i].length) setFrom(i); return; }
    setFrom(null);
    if (!P.canDecant(vials, from, i)) return;
    const next = P.decant(vials, from, i);
    setVials(next); setUsed(used + 1); playSound('tap');
    if (P.vialsSorted(next)) play.win();
    else if (used + 1 >= limit || !next.some((_, a) => next.some((__, b) => P.canDecant(next, a, b)))) restart();
  }
  return <>
    <div className="at-row at-vials">{vials.map((vial, i) => <button key={i} className={`at-vial ${from === i ? 'picked' : ''}`} onClick={() => tap(i)} aria-label={`Vial ${i + 1}, ${vial.length} drops`}>
      {vial.map((c, n) => <span key={n} style={{ background: VIRTUES[c][0] }}>{VIRTUES[c][1]}</span>)}</button>)}</div>
    <Counter used={used} limit={limit} onReset={restart} />
    <Solve play={play} onSolve={() => setVials([0, 1, 2, 3].map(c => Array<number>(P.VIAL).fill(c)).concat([[], []]))} hint={() => { const m = P.nextDecant(vials); return m ? `Pour vial ${m[0] + 1} into vial ${m[1] + 1}, counting from the left.` : STUCK; }} />
  </>;
};

/** Shared by the two number squares: pick a square, then a number. */
function useNumberSquare(play: Play, solution: number[], givens: number[], mistakesAllowed = false) {
  const [grid, setGrid] = useState(givens);
  const [pick, setPick] = useState<number | null>(null);
  const [wrong, setWrong] = useState(0);
  function enter(v: number) {
    if (play.over || pick === null || grid[pick]) return;
    if (solution[pick] !== v) {
      playSound('wrong');
      if (mistakesAllowed) {
        if (wrong + 1 >= 3) { setWrong(0); play.lose(); }
        else setWrong(wrong + 1);
      } else play.lose();
      return;
    }
    const next = grid.map((old, i) => i === pick ? v : old);
    setGrid(next); playSound('correct'); setPick(null);
    if (next.every(Boolean)) play.win();
  }
  const cell = (i: number) => <button key={i} className={`at-cell ${givens[i] ? 'at-given' : ''} ${pick === i ? 'picked' : ''}`} onClick={() => { if (!grid[i]) setPick(i); }} aria-label={`Square ${i + 1}`}>{grid[i] || ''}</button>;
  const keys = (n: number) => <div className="at-keys">{Array.from({ length: n }, (_, i) => <button key={i} className="ag-ghost" onClick={() => enter(i + 1)}>{i + 1}</button>)}</div>;
  const hint = () => { const i = grid.findIndex(v => !v); return i < 0 ? 'The spires are complete.' : `The square in ${place(i, Math.sqrt(grid.length))} holds ${solution[i]}.`; };
  return { cell, keys, hint, solve: () => setGrid(solution), wrong };
}

const Towers: Game = play => {
  const puzzle = useMemo(() => P.generateTowers(play.seed), [play.seed]);
  const square = useNumberSquare(play, puzzle.solution, puzzle.givens, true);
  const n = P.TOWERS;
  const clue = (i: number, key: string) => <div key={key} className="at-clue">{puzzle.clues[i] || ''}</div>;
  const line = Array.from({ length: n }, (_, i) => i);
  return <>
    <p className="at-target">FILL EACH ROW AND COLUMN WITH 1–4. EDGE CLUES COUNT VISIBLE SPIRES.</p>
    <p className="at-note">A taller spire hides every shorter spire behind it. The two filled squares are free clues. You get 3 incorrect heights before losing a life.</p>
    <p className="at-target">WRONG TRIES <b>{square.wrong}/3</b></p>
    <div className="at-towers">
      <div />{line.map(x => clue(x, `t${x}`))}<div />
      {line.map(y => [clue(2 * n + y, `l${y}`), ...line.map(x => square.cell(y * n + x)), clue(3 * n + y, `r${y}`)])}
      <div />{line.map(x => clue(n + x, `b${x}`))}<div />
    </div>
    {square.keys(n)}
    <Solve play={play} onSolve={square.solve} hint={square.hint} />
  </>;
};

const Ladder: Game = play => {
  const puzzle = useMemo(() => P.generateLadder(play.seed), [play.seed]);
  const square = useNumberSquare(play, puzzle.solution, puzzle.givens);
  const n = P.LADDER;
  const sign = (a: number, b: number, forward: string, back: string) => puzzle.signs.some(([p, q]) => p === a && q === b) ? forward : puzzle.signs.some(([p, q]) => p === b && q === a) ? back : '';
  return <>
    <div className="at-ladder">{Array.from({ length: (2 * n - 1) ** 2 }, (_, k) => {
      const gx = k % (2 * n - 1), gy = Math.floor(k / (2 * n - 1)), at = Math.floor(gy / 2) * n + Math.floor(gx / 2);
      if (gx % 2 === 0 && gy % 2 === 0) return square.cell(at);
      return <div key={`s${k}`} className="at-sign">{gy % 2 === 0 ? sign(at, at + 1, '>', '<') : gx % 2 === 0 ? sign(at, at + n, '∨', '∧') : ''}</div>;
    })}</div>
    {square.keys(n)}
    <Solve play={play} onSolve={square.solve} hint={square.hint} />
  </>;
};

const Pilgrim: Game = play => {
  const puzzle = useMemo(() => P.generatePath(play.seed), [play.seed]);
  const [grid, setGrid] = useState(puzzle.givens);
  // The head of the path: the highest number reached without a gap.
  let head = 1;
  while (grid.includes(head + 1)) head++;
  function tap(i: number) {
    if (play.over || grid[i] || !P.touching(grid.indexOf(head), i)) return;
    if (puzzle.solution[i] !== head + 1) { play.lose(); return; }
    const next = grid.map((v, n) => n === i ? head + 1 : v);
    setGrid(next); playSound('correct');
    if (next.every(Boolean)) play.win();
  }
  return <>
    <p className="at-target">PLACE NUMBER <b>{Math.min(head + 1, P.PATH * P.PATH)}</b></p>
    <div className="at-grid" style={{ gridTemplateColumns: `repeat(${P.PATH},1fr)` }}>{grid.map((v, i) =>
      <button key={i} className={`at-cell ${puzzle.givens[i] ? 'at-given' : ''} ${v === head ? 'picked' : ''}`} onClick={() => tap(i)} aria-label={`Square ${i + 1}`}>{v || ''}</button>)}</div>
    <Solve play={play} onSolve={() => setGrid(puzzle.solution)} hint={() => `Number ${head + 1} goes in ${place(puzzle.solution.indexOf(head + 1), P.PATH)}.`} />
  </>;
};

const Candles: Game = play => {
  const puzzle = useMemo(() => P.generateLight(play.seed), [play.seed]);
  const [candles, setCandles] = useState<number[]>([]);
  const [marks, setMarks] = useState<number[]>([]);
  const [placing, setPlacing] = useState(true);
  const lit = new Set(candles.flatMap(c => P.beam(puzzle.room, c)));
  function tap(i: number) {
    if (play.over || puzzle.room[i] !== -2 || candles.includes(i)) return;
    if (!placing) { setMarks(m => m.includes(i) ? m.filter(x => x !== i) : [...m, i]); return; }
    if (!puzzle.solution.includes(i)) { play.lose(); setMarks(m => m.includes(i) ? m : [...m, i]); return; }
    const next = [...candles, i];
    setCandles(next); playSound('correct');
    if (next.length === puzzle.solution.length) play.win();
  }
  return <>
    <div className="at-grid" style={{ gridTemplateColumns: `repeat(${P.LIGHT},1fr)` }}>{puzzle.room.map((v, i) => v === -2
      ? <button key={i} className={`at-cell ${lit.has(i) ? 'at-lit' : ''}`} onClick={() => tap(i)} aria-label={`Square ${i + 1}`}>{candles.includes(i) ? '🕯️' : marks.includes(i) ? '×' : ''}</button>
      : <div key={i} className="at-cell at-stone">{v >= 0 ? v : ''}</div>)}</div>
    <div className="ag-row"><button className={placing ? 'ag-button' : 'ag-ghost'} onClick={() => setPlacing(true)}>PLACE CANDLE</button><button className={placing ? 'ag-ghost' : 'ag-button'} onClick={() => setPlacing(false)}>MARK EMPTY</button></div>
    <Solve play={play} onSolve={() => setCandles(puzzle.solution)} hint={() => `A candle belongs in ${place(puzzle.solution.find(c => !candles.includes(c))!, P.LIGHT)}.`} />
  </>;
};

const Bridges: Game = play => {
  const puzzle = useMemo(() => P.generateIsles(play.seed), [play.seed]);
  const [built, setBuilt] = useState<number[]>(() => puzzle.spans.map(() => 0));
  const [from, setFrom] = useState<number | null>(null);
  const centre = (cell: number): [number, number] => [(cell % P.SEA) * 50 + 25, Math.floor(cell / P.SEA) * 50 + 25];
  const have = (i: number) => puzzle.spans.reduce((n, s, k) => n + (s.a === i || s.b === i ? built[k] : 0), 0);
  function tap(i: number) {
    if (play.over) return;
    if (from === null || from === i) { setFrom(from === i ? null : i); return; }
    const k = puzzle.spans.findIndex(s => (s.a === from && s.b === i) || (s.b === from && s.a === i));
    if (k < 0) { setFrom(i); return; }
    setFrom(null);
    if (built[k] >= puzzle.answer[k]) { play.lose(); return; }
    const next = built.map((v, n) => n === k ? v + 1 : v);
    setBuilt(next); playSound('correct');
    if (next.every((v, n) => v === puzzle.answer[n])) play.win();
  }
  return <>
    <svg className="at-sea" viewBox={`0 0 ${P.SEA * 50} ${P.SEA * 50}`}>
      {puzzle.spans.map((s, k) => {
        const [x1, y1] = centre(puzzle.islands[s.a]), [x2, y2] = centre(puzzle.islands[s.b]);
        const across = y1 === y2;
        return (built[k] === 2 ? [-5, 5] : built[k] === 1 ? [0] : []).map(o => <line key={`${k}:${o}`} className="at-span" x1={x1 + (across ? 0 : o)} y1={y1 + (across ? o : 0)} x2={x2 + (across ? 0 : o)} y2={y2 + (across ? o : 0)} />);
      })}
      {puzzle.islands.map((cell, i) => { const [x, y] = centre(cell); return <g key={cell} className={`at-isle ${from === i ? 'picked' : ''} ${have(i) === puzzle.need[i] ? 'full' : ''}`} onClick={() => tap(i)} role="button" aria-label={`Island needing ${puzzle.need[i]} bridges, has ${have(i)}`}>
        <circle cx={x} cy={y} r="21" /><text x={x} y={y + 7}>{puzzle.need[i]}</text></g>; })}
    </svg>
    <Solve play={play} onSolve={() => setBuilt(puzzle.answer)} hint={() => { const k = puzzle.answer.findIndex((v, n) => built[n] < v); const s = puzzle.spans[k]; return `Add a bridge between the islands in ${place(puzzle.islands[s.a], P.SEA)} and ${place(puzzle.islands[s.b], P.SEA)} of the sea.`; }} />
  </>;
};

const Choir: Game = play => {
  const puzzle = useMemo(() => generateChoir(play.seed), [play.seed]);
  const [angels, setAngels] = useState<number[]>([]);
  const [marks, setMarks] = useState<number[]>([]);
  const [wrong, setWrong] = useState(0);
  const [note, setNote] = useState('');
  const [placing, setPlacing] = useState(true);
  const all = puzzle.solution.map((c, r) => r * CHOIR + c);
  function tap(i: number) {
    if (play.over || angels.includes(i)) return;
    if (!placing) { setMarks(m => m.includes(i) ? m.filter(x => x !== i) : [...m, i]); return; }
    if (marks.includes(i)) { setNote('You marked this square as empty. Remove the mark before placing an angel here.'); return; }
    if (!choirCanPlace(puzzle.regions, angels, i)) {
      playSound('wrong');
      if (wrong + 1 >= 3) { setWrong(0); setNote(''); play.lose(); return; }
      setWrong(wrong + 1); setNote(`That placement is incorrect. ${2 - wrong} wrong ${wrong === 1 ? 'try' : 'tries'} left before you lose a life.`);
      return;
    }
    const next = [...angels, i]; setAngels(next); setNote(''); playSound('correct');
    if (next.length === CHOIR) play.win();
  }
  return <>
    <p className="symmetry-progress">WRONG TRIES {wrong} / 3 · {angels.length} / {CHOIR} ANGELS PLACED</p>
    <div className="ag-choir">{puzzle.regions.map((cloud, i) => <button key={i} className={angels.includes(i) ? 'angel-placed' : marks.includes(i) ? 'angel-marked' : ''} style={{ background: CLOUDS[cloud] }} onClick={() => tap(i)} aria-label={`Row ${Math.floor(i / CHOIR) + 1} column ${i % CHOIR + 1}`}>{angels.includes(i) ? '👼' : marks.includes(i) ? '×' : ''}</button>)}</div>
    <div className="ag-row"><button className={placing ? 'ag-button' : 'ag-ghost'} onClick={() => setPlacing(true)}>PLACE ANGEL</button><button className={placing ? 'ag-ghost' : 'ag-button'} onClick={() => setPlacing(false)}>MARK EMPTY</button></div>
    <p className="at-note" aria-live="polite">{note}</p>
    <Solve play={play} onSolve={() => setAngels(all)} hint={() => `There is an angel in ${place(all.find(c => !angels.includes(c))!, CHOIR)}.`} />
  </>;
};
const CLOUDS = ['#87524a', '#3f627f', '#80652c', '#4f7049', '#70527f', '#895d35', '#356f6a'];

export const GAMES = { choir: Choir, chalices: Chalices, drift: Halo, lanterns: Lanterns, vials: Vials, towers: Towers, ladder: Ladder, path: Pilgrim, light: Candles, bridges: Bridges, ...SECOND_GAMES, ...GRID_GAMES, ...PLAY_GAMES, reliquary: PillarStones };
