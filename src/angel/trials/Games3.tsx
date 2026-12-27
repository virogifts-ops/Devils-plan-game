// Grid boards for the Third, Fourth and Fifth Heavens.
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { playSound } from '../../audio';
import { Modes, Solve, cellName, place, type Game, type Play } from './shared';
import * as P from './puzzles3';

const TINTS = ['#fff3c4', '#dcebd2', '#dbe6f7', '#f7ddd8', '#ebe0f3', '#d3efec', '#fbe6c8', '#e7e7e7'];
const columns = (n: number) => ({ gridTemplateColumns: `repeat(${n},minmax(0,1fr))` });
/** Gives touching regions different tints. */
function tints(n: number, owner: number[]): string[] {
  const colour: number[] = [];
  for (let g = 0; g <= Math.max(...owner); g++) {
    const taken = new Set(owner.flatMap((o, i) => o === g ? P.around(i, n).map(c => colour[owner[c]]) : []));
    let pick = g % TINTS.length;
    for (let k = 0; k < TINTS.length && taken.has(pick); k++) pick = (pick + 1) % TINTS.length;
    colour[g] = pick;
  }
  return owner.map(g => TINTS[colour[g]]);
}

type Decor = { style?: CSSProperties; className?: string; extra?: ReactNode };
/** Number squares: pick a square, then a number. A wrong number costs a life. */
function Fill({ play, puzzle, decor }: { play: Play; puzzle: P.Square; decor?: (i: number) => Decor }) {
  const [grid, setGrid] = useState(puzzle.givens);
  const [pick, setPick] = useState<number | null>(null);
  const { n, values, solution } = puzzle;
  function enter(v: number) {
    if (play.over || pick === null || grid[pick]) return;
    if (solution[pick] !== v) { play.lose(); return; }
    const next = grid.map((old, i) => i === pick ? v : old);
    setGrid(next); playSound('correct'); setPick(null);
    if (next.every(Boolean)) play.win();
  }
  return <>
    <div className="at-grid at-fill-grid" style={columns(n)}>{grid.map((v, i) => { const d = decor?.(i) ?? {};
      return <button key={i} className={`at-cell ${puzzle.givens[i] ? 'at-given' : ''} ${pick === i ? 'picked' : ''} ${d.className ?? ''}`} style={d.style} onClick={() => { if (!grid[i]) setPick(i); }} aria-label={cellName(i, n)}>{v || ''}{d.extra}</button>; })}</div>
    <div className={`at-keys ${values.length > 8 ? 'many' : ''}`}>{values.map(v => <button key={v} className="ag-ghost" disabled={values.length > 8 && grid.includes(v)} onClick={() => enter(v)} aria-label={`Number ${v}`}>{v}</button>)}</div>
    <Solve play={play} onSolve={() => setGrid(solution)} hint={() => { const i = grid.findIndex(v => !v); return `Tap the square in ${place(i, n)}, then “Number ${solution[i]}”.`; }} />
  </>;
}

const Six: Game = play => {
  const puzzle = useMemo(() => P.generateSix(play.seed), [play.seed]);
  return <Fill play={play} puzzle={puzzle} decor={i => ({ style: { background: (P.boxOf(i) + Math.floor(P.boxOf(i) / 2)) % 2 ? '#f6e7b4' : undefined } })} />;
};
const Jigsaw: Game = play => {
  const puzzle = useMemo(() => P.generateJigsaw(play.seed), [play.seed]);
  const colour = useMemo(() => tints(6, puzzle.map), [puzzle]);
  return <Fill play={play} puzzle={puzzle} decor={i => ({ style: { background: colour[i] } })} />;
};
const Dots: Game = play => {
  const puzzle = useMemo(() => P.generateDots(play.seed), [play.seed]);
  return <Fill play={play} puzzle={puzzle} decor={i => ({ className: 'at-dotted', extra: puzzle.dots.filter(d => d.a === i).map(d => <i key={d.b} className={`at-dot ${d.kind} ${d.b === i + 1 ? 'east' : 'south'}`} />) })} />;
};
function Caged({ play, puzzle }: { play: Play; puzzle: P.Square & { cages: P.Cage[] } }) {
  const owner = useMemo(() => puzzle.givens.map((_, i) => puzzle.cages.findIndex(c => c.cells.includes(i))), [puzzle]);
  const colour = useMemo(() => tints(puzzle.n, owner), [owner]);
  return <Fill play={play} puzzle={puzzle} decor={i => { const cage = puzzle.cages[owner[i]];
    return { className: 'at-caged', style: { background: colour[i] }, extra: cage.cells[0] === i ? <em className="at-cage-label">{cage.target}{cage.op}</em> : null }; }} />;
}
const Killer: Game = play => <Caged play={play} puzzle={useMemo(() => P.generateKiller(play.seed), [play.seed])} />;
const Calc: Game = play => <Caged play={play} puzzle={useMemo(() => P.generateCalc(play.seed), [play.seed])} />;
const Magic: Game = play => <Fill play={play} puzzle={useMemo(() => P.generateMagic(play.seed), [play.seed])} />;

const Thorns: Game = play => {
  const puzzle = useMemo(() => P.generateThorns(play.seed), [play.seed]);
  const [open, setOpen] = useState(puzzle.open);
  const [flags, setFlags] = useState<number[]>([]);
  const [digging, setDigging] = useState(true);
  const n = P.THORNS, safe = n * n - puzzle.thorns.length;
  function tap(i: number) {
    if (play.over || open.includes(i)) return;
    if (!digging) { setFlags(f => f.includes(i) ? f.filter(x => x !== i) : [...f, i]); return; }
    if (flags.includes(i)) return;
    if (puzzle.thorns.includes(i)) { play.lose(); setFlags(f => [...f, i]); return; }
    const next = P.uncover(puzzle.thorns, open, i);
    setOpen(next); playSound('tap');
    if (next.length === safe) play.win();
  }
  return <>
    <p className="at-target">{puzzle.thorns.length} THORNS · <b>{safe - open.length}</b> SQUARES TO CLEAR</p>
    <div className="at-grid at-tight" style={columns(n)}>{Array.from({ length: n * n }, (_, i) => { const shown = open.includes(i), near = shown ? P.thornCount(puzzle.thorns, i) : 0;
      return <button key={i} className={`at-cell ${shown ? 'at-dug' : ''}`} onClick={() => tap(i)} aria-label={cellName(i, n)}>{shown ? near || '' : flags.includes(i) ? '🚩' : ''}</button>; })}</div>
    <Modes first="CLEAR SQUARE" second="FLAG THORN" on={digging} set={setDigging} />
    <Solve play={play} onSolve={() => setOpen(Array.from({ length: n * n }, (_, i) => i).filter(i => !puzzle.thorns.includes(i)))} hint={() => { setDigging(true); setFlags(f => f.filter(x => puzzle.thorns.includes(x))); const i = P.provablySafe(puzzle.thorns, open) ?? Array.from({ length: n * n }, (_, c) => c).find(c => !open.includes(c) && !puzzle.thorns.includes(c))!; return `Choose CLEAR SQUARE, then tap ${place(i, n)}.`; }} />
  </>;
};

type ShadeProps = { play: Play; n: number; target: boolean[]; first: string; second: string; given?: number[]; noted?: number[]; rows?: number[]; cols?: number[]; show: (i: number, on: boolean, noted: boolean) => ReactNode; decor?: (i: number, on: boolean) => Decor };
/** Mark every square that belongs. A wrong mark costs a life; notes are free. */
function Shade({ play, n, target, first, second, given = [], noted = [], rows, cols, show, decor }: ShadeProps) {
  const [on, setOn] = useState<number[]>(given);
  const [notes, setNotes] = useState<number[]>(noted);
  const [marking, setMarking] = useState(true);
  const want = target.filter(Boolean).length;
  function tap(i: number) {
    if (play.over || on.includes(i) || noted.includes(i)) return;
    if (!marking) { setNotes(v => v.includes(i) ? v.filter(x => x !== i) : [...v, i]); return; }
    if (!target[i]) { play.lose(); setNotes(v => v.includes(i) ? v : [...v, i]); return; }
    const next = [...on, i];
    setOn(next); playSound('correct');
    if (next.length === want) play.win();
  }
  const cell = (i: number) => { const d = decor?.(i, on.includes(i)) ?? {};
    return <button key={i} className={`at-cell ${d.className ?? ''}`} style={d.style} onClick={() => tap(i)} aria-label={cellName(i, n)}>{show(i, on.includes(i), notes.includes(i))}{d.extra}</button>; };
  const line = Array.from({ length: n }, (_, i) => i);
  return <>
    {rows && cols ? <div className="at-edged at-tight" style={{ gridTemplateColumns: `22px repeat(${n},minmax(0,1fr))` }}><div />{cols.map((c, x) => <div key={x} className="at-clue">{c}</div>)}
      {line.map(y => [<div key={`r${y}`} className="at-clue">{rows[y]}</div>, ...line.map(x => cell(y * n + x))])}</div>
      : <div className="at-grid" style={columns(n)}>{target.map((_, i) => cell(i))}</div>}
    <Modes first={first} second={second} on={marking} set={setMarking} />
    <Solve play={play} onSolve={() => setOn(target.flatMap((v, i) => v ? [i] : []))} hint={() => { setMarking(true); return `Choose ${first}, then tap ${place(target.findIndex((v, i) => v && !on.includes(i)), n)}.`; }} />
  </>;
}

const Censers: Game = play => {
  const puzzle = useMemo(() => P.generateCensers(play.seed), [play.seed]);
  const owner = useMemo(() => puzzle.solution.map((_, i) => puzzle.tubes.findIndex(t => t.includes(i))), [puzzle]);
  const colour = useMemo(() => tints(puzzle.n, owner), [owner]);
  return <Shade play={play} n={puzzle.n} target={puzzle.solution} rows={puzzle.rows} cols={puzzle.cols} first="LIGHT INCENSE" second="MARK EMPTY"
    decor={(i, on) => { const tube = puzzle.tubes[owner[i]], k = tube.indexOf(i);
      // An arm points from each square towards the one before it, back to the bowl.
      const back = k ? tube[k - 1] - i : 0;
      const way = back === -1 ? 'w' : back === 1 ? 'e' : back < 0 ? 'n' : 's';
      return { style: { background: on ? '#f0a63a' : colour[i] }, className: 'at-tube', extra: k ? <i className={`at-arm ${way}`} /> : <i className="at-bowl" /> }; }}
    show={(_, on, noted) => <span className="at-over">{on ? '♨' : noted ? '×' : ''}</span>} />;
};
const Pools: Game = play => {
  const puzzle = useMemo(() => P.generatePools(play.seed), [play.seed]);
  const n = puzzle.n, map = puzzle.map;
  const edge = (a: number, b: boolean) => b && map[a] ? true : false;
  return <Shade play={play} n={n} target={puzzle.solution} rows={puzzle.rows} cols={puzzle.cols} first="POUR WATER" second="MARK DRY"
    decor={(i, on) => { const wall = '3px solid #5b4310';
      const differs = (j: number, inside: boolean) => !inside || map[j] !== map[i];
      return { className: 'at-basin', style: { background: on ? '#6fb3e8' : '#fffefa', borderTop: differs(i - n, i >= n) ? wall : undefined, borderBottom: differs(i + n, i + n < n * n) ? wall : undefined, borderLeft: differs(i - 1, i % n > 0) ? wall : undefined, borderRight: differs(i + 1, i % n < n - 1) ? wall : undefined, boxShadow: edge(i, false) ? 'none' : undefined } }; }}
    show={(_, on, noted) => on ? '≈' : noted ? '×' : ''} />;
};
const Fleet: Game = play => {
  const puzzle = useMemo(() => P.generateFleet(play.seed), [play.seed]);
  return <><p className="at-target">ARKS OF LENGTH <b>{P.FLEET.join(' · ')}</b></p>
    <Shade play={play} n={puzzle.n} target={puzzle.solution} given={puzzle.given} noted={puzzle.water} rows={puzzle.rows} cols={puzzle.cols} first="PLACE ARK" second="MARK WATER"
      decor={(_, on) => ({ style: on ? { background: '#d9ae4a' } : undefined })} show={(_, on, noted) => on ? '⛵' : noted ? '〜' : ''} /></>;
};
const Hitori: Game = play => {
  const puzzle = useMemo(() => P.generateHitori(play.seed), [play.seed]);
  return <Shade play={play} n={P.HITORI} target={puzzle.solution} first="SHADE REPEAT" second="CIRCLE TO KEEP"
    decor={(_, on) => ({ style: on ? { background: '#5b4a24' } : undefined, className: on ? 'at-shaded' : '' })}
    show={(i, on, noted) => noted && !on ? <span className="at-ring">{puzzle.values[i]}</span> : puzzle.values[i]} />;
};

const Fence: Game = play => {
  const puzzle = useMemo(() => P.generateFence(play.seed), [play.seed]);
  const [drawn, setDrawn] = useState<number[]>([]);
  const [crosses, setCrosses] = useState<number[]>([]);
  const [drawing, setDrawing] = useState(true);
  const [glow, setGlow] = useState<number | null>(null);
  const w = P.FENCE + 1;
  const spot = (p: number): [number, number] => [(p % w) * 60 + 14, Math.floor(p / w) * 60 + 14];
  function tap(e: number) {
    if (play.over || drawn.includes(e)) return;
    if (!drawing) { setCrosses(c => c.includes(e) ? c.filter(x => x !== e) : [...c, e]); return; }
    if (!puzzle.loop.includes(e)) { play.lose(); setCrosses(c => c.includes(e) ? c : [...c, e]); return; }
    const next = [...drawn, e];
    setDrawn(next); setGlow(null); playSound('correct');
    if (next.length === puzzle.loop.length) play.win();
  }
  return <>
    <svg className="at-fence" viewBox={`0 0 ${P.FENCE * 60 + 28} ${P.FENCE * 60 + 28}`}>
      {puzzle.clues.map((c, i) => c >= 0 && <text key={i} x={(i % P.FENCE) * 60 + 44} y={Math.floor(i / P.FENCE) * 60 + 52}>{c}</text>)}
      {Array.from({ length: P.EDGES }, (_, e) => { const [a, b] = P.edgeEnds(e), [x1, y1] = spot(a), [x2, y2] = spot(b), across = y1 === y2;
        return <g key={e} role="button" aria-label={`Line ${e + 1}`} onClick={() => tap(e)}>
          <rect x={across ? x1 + 8 : x1 - 15} y={across ? y1 - 15 : y1 + 8} width={across ? 44 : 30} height={across ? 30 : 44} fill="transparent" />
          <line x1={x1} y1={y1} x2={x2} y2={y2} className={drawn.includes(e) ? 'on' : glow === e ? 'glow' : ''} />
          {crosses.includes(e) && <text className="cross" x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 6}>×</text>}
        </g>; })}
      {Array.from({ length: w * w }, (_, p) => { const [x, y] = spot(p); return <circle key={p} cx={x} cy={y} r="4.5" />; })}
    </svg>
    <Modes first="DRAW FENCE" second="CROSS OUT" on={drawing} set={setDrawing} />
    <Solve play={play} onSolve={() => setDrawn(puzzle.loop)} hint={() => { const e = puzzle.loop.find(x => !drawn.includes(x))!; setDrawing(true); setGlow(e); return `Choose DRAW FENCE, then tap the glowing line, “Line ${e + 1}”.`; }} />
  </>;
};

export const GRID_GAMES = { six: Six, jigsaw: Jigsaw, dots: Dots, killer: Killer, calc: Calc, magic: Magic, thorns: Thorns, censers: Censers, pools: Pools, fleet: Fleet, hitori: Hitori, fence: Fence };
