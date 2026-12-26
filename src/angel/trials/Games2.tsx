// Boards for the Second Heaven.
import { useEffect, useMemo, useRef, useState } from 'react';
import { playSound } from '../../audio';
import { Counter, Solve, STUCK, place, type Game } from './shared';
import * as P from './puzzles2';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const columns = (n: number) => ({ gridTemplateColumns: `repeat(${n},1fr)` });
const Modes = ({ first, second, on, set }: { first: string; second: string; on: boolean; set: (v: boolean) => void }) =>
  <div className="ag-row"><button className={on ? 'ag-button' : 'ag-ghost'} onClick={() => set(true)}>{first}</button><button className={on ? 'ag-ghost' : 'ag-button'} onClick={() => set(false)}>{second}</button></div>;

const Relight: Game = play => {
  const puzzle = useMemo(() => P.generateStars(play.seed), [play.seed]);
  const [lit, setLit] = useState(puzzle.lit);
  const [used, setUsed] = useState(0);
  const limit = puzzle.par + 4;
  const restart = () => { play.again(); setLit(puzzle.lit); setUsed(0); };
  function tap(i: number) {
    if (play.over) return;
    const next = lit ^ P.starMask(i);
    setLit(next); setUsed(used + 1); playSound('tap');
    if (next === P.ALL_STARS) play.win(); else if (used + 1 >= limit) restart();
  }
  return <>
    <div className="at-grid" style={columns(P.STARS)}>{range(P.STARS * P.STARS).map(i =>
      <button key={i} className={`at-cell ${lit & (1 << i) ? 'at-on' : 'at-night'}`} onClick={() => tap(i)} aria-label={`Row ${Math.floor(i / P.STARS) + 1} column ${i % P.STARS + 1}, ${lit & (1 << i) ? 'lit' : 'dark'}`}>{lit & (1 << i) ? '★' : '☆'}</button>)}</div>
    <Counter used={used} limit={limit} onReset={restart} />
    <Solve play={play} onSolve={() => setLit(P.ALL_STARS)} hint={() => { const s = P.starSolution(lit); return s?.length ? `Touch the star in ${place(s[0], P.STARS)}.` : STUCK; }} />
  </>;
};

const TIDES = [['#e8a33d', '☀'], ['#4a86c5', '✦'], ['#c9596b', '♥'], ['#4c9a6a', '♣'], ['#8a68b5', '◆']];
const TIDE_NAMES = ['gold', 'blue', 'rose', 'green', 'violet'];
const Tide: Game = play => {
  const puzzle = useMemo(() => P.generateTide(play.seed), [play.seed]);
  const [sky, setSky] = useState(puzzle.sky);
  const [used, setUsed] = useState(0);
  const restart = () => { play.again(); setSky(puzzle.sky); setUsed(0); };
  function choose(c: number) {
    if (play.over || c === sky[0]) return;
    const next = P.flood(sky, c);
    setSky(next); setUsed(used + 1); playSound('tap');
    if (P.flooded(next)) play.win(); else if (used + 1 >= puzzle.limit) restart();
  }
  return <>
    <p className="at-target">THE TIDE STARTS <b>TOP LEFT</b></p>
    <div className="at-grid at-tide" style={columns(P.TIDE)}>{sky.map((c, i) => <span key={i} style={{ background: TIDES[c][0] }}>{TIDES[c][1]}</span>)}</div>
    <div className="at-keys">{TIDES.map(([colour, mark], c) => <button key={c} className="at-swatch" style={{ background: colour }} disabled={c === sky[0]} onClick={() => choose(c)} aria-label={`Flood with ${TIDE_NAMES[c]}`}>{mark}</button>)}</div>
    <Counter used={used} limit={puzzle.limit} onReset={restart} />
    <Solve play={play} onSolve={() => setSky(sky.map(() => sky[0]))} hint={() => `Choose ${TIDE_NAMES[P.bestTide(sky)]} next.`} />
  </>;
};

const BELL_NAMES = ['Dawn', 'Grace', 'Hope', 'Peace', 'Joy', 'Glory'];
const Song: Game = play => {
  const song = useMemo(() => P.generateSong(play.seed), [play.seed]);
  const [round, setRound] = useState(0);
  const [heard, setHeard] = useState(false);
  const [singing, setSinging] = useState(false);
  const [glow, setGlow] = useState<number | null>(null);
  const [at, setAt] = useState(0);
  const timers = useRef<number[]>([]);
  const length = P.SONG_ROUNDS[round];
  const quiet = () => { timers.current.forEach(window.clearTimeout); timers.current = []; };
  useEffect(() => quiet, []);
  function ring(bell: number) { setGlow(bell); playSound('tap'); timers.current.push(window.setTimeout(() => setGlow(null), 380)); }
  function sing() {
    if (play.over || singing) return;
    quiet(); setAt(0); setSinging(true); setHeard(false);
    song.slice(0, length).forEach((bell, n) => timers.current.push(window.setTimeout(() => ring(bell), 300 + n * 650)));
    timers.current.push(window.setTimeout(() => { setSinging(false); setHeard(true); }, 300 + length * 650));
  }
  function tap(bell: number) {
    if (play.over || singing || !heard) return;
    ring(bell);
    if (bell !== song[at]) { play.lose(); setHeard(false); setAt(0); return; }
    if (at + 1 < length) { setAt(at + 1); return; }
    setAt(0); setHeard(false);
    if (round + 1 === P.SONG_ROUNDS.length) play.win(); else { setRound(round + 1); playSound('correct'); }
  }
  return <>
    <p className="at-target">SONG {round + 1} OF {P.SONG_ROUNDS.length} · <b>{at} / {length}</b> NOTES</p>
    <div className="at-bells">{BELL_NAMES.map((name, i) => <button key={name} className={`at-bell ${glow === i ? 'ringing' : ''}`} onClick={() => tap(i)} aria-label={`Bell of ${name}`}><span>🔔</span><small>{name}</small></button>)}</div>
    <div className="ag-row"><button className="ag-button" disabled={singing || play.over} onClick={sing}>{singing ? 'LISTEN…' : heard ? 'HEAR IT AGAIN' : 'HEAR THE SONG'}</button></div>
    <Solve play={play} onSolve={quiet} hint={() => { setHeard(true); return `The next bell is ${BELL_NAMES[song[at]]}.`; }} />
  </>;
};

const Gardens: Game = play => {
  const puzzle = useMemo(() => P.generateGarden(play.seed), [play.seed]);
  const [tents, setTents] = useState<number[]>([]);
  const [marks, setMarks] = useState<number[]>([]);
  const [placing, setPlacing] = useState(true);
  const n = P.GARDEN;
  function tap(i: number) {
    if (play.over || tents.includes(i) || puzzle.trees.includes(i)) return;
    if (!placing) { setMarks(m => m.includes(i) ? m.filter(x => x !== i) : [...m, i]); return; }
    if (!puzzle.tents.includes(i)) { play.lose(); setMarks(m => m.includes(i) ? m : [...m, i]); return; }
    const next = [...tents, i];
    setTents(next); playSound('correct');
    if (next.length === puzzle.tents.length) play.win();
  }
  return <>
    <div className="at-edged" style={{ gridTemplateColumns: `22px repeat(${n},minmax(0,1fr))` }}><div />{puzzle.cols.map((c, x) => <div key={x} className="at-clue">{c}</div>)}
      {range(n).map(y => [<div key={`r${y}`} className="at-clue">{puzzle.rows[y]}</div>, ...range(n).map(x => { const i = y * n + x, tree = puzzle.trees.includes(i);
        return <button key={i} className={`at-cell ${tree ? 'at-given' : ''}`} onClick={() => tap(i)} aria-label={`Row ${y + 1} column ${x + 1}${tree ? ', tree' : ''}`}>{tree ? '🌳' : tents.includes(i) ? '⛺' : marks.includes(i) ? '×' : ''}</button>; })])}</div>
    <Modes first="PITCH TENT" second="MARK EMPTY" on={placing} set={setPlacing} />
    <Solve play={play} onSolve={() => setTents(puzzle.tents)} hint={() => `A tent belongs in ${place(puzzle.tents.find(t => !tents.includes(t))!, n)}.`} />
  </>;
};

const SKY = ['', '☀', '☾'];
const DayNight: Game = play => {
  const puzzle = useMemo(() => P.generateDusk(play.seed), [play.seed]);
  const [grid, setGrid] = useState(puzzle.givens);
  const [sun, setSun] = useState(true);
  function tap(i: number) {
    if (play.over || grid[i]) return;
    const v = sun ? 1 : 2;
    if (puzzle.solution[i] !== v) { play.lose(); return; }
    const next = grid.map((old, n) => n === i ? v : old);
    setGrid(next); playSound('correct');
    if (next.every(Boolean)) play.win();
  }
  return <>
    <div className="at-grid" style={columns(P.DUSK)}>{grid.map((v, i) => <button key={i} className={`at-cell ${puzzle.givens[i] ? 'at-given' : ''}`} onClick={() => tap(i)} aria-label={`Row ${Math.floor(i / P.DUSK) + 1} column ${i % P.DUSK + 1}`}>{SKY[v]}</button>)}</div>
    <Modes first="PLACE ☀ SUN" second="PLACE ☾ MOON" on={sun} set={setSun} />
    <Solve play={play} onSolve={() => setGrid(puzzle.solution)} hint={() => { const i = grid.findIndex(v => !v); return `The square in ${place(i, P.DUSK)} holds a ${puzzle.solution[i] === 1 ? 'sun' : 'moon'}.`; }} />
  </>;
};

const Offerings: Game = play => {
  const puzzle = useMemo(() => P.generateAltar(play.seed), [play.seed]);
  const [known, setKnown] = useState<number[]>([]);
  const [keeping, setKeeping] = useState(false);
  const n = P.ALTAR;
  const finished = (now: number[]) => puzzle.keep.every((k, i) => k || now.includes(i)) || puzzle.keep.every((k, i) => !k || now.includes(i));
  function tap(i: number) {
    if (play.over || known.includes(i)) return;
    if (puzzle.keep[i] !== keeping) { play.lose(); return; }
    const next = [...known, i];
    setKnown(next); playSound('correct');
    if (finished(next)) play.win();
  }
  const kept = (cells: number[]) => cells.reduce((s, i) => s + (known.includes(i) && puzzle.keep[i] ? puzzle.values[i] : 0), 0);
  const total = (target: number, cells: number[], key: string) => <div key={key} className={`at-clue at-total ${kept(cells) === target ? 'met' : ''}`}>{target}</div>;
  return <>
    <div className="at-edged" style={{ gridTemplateColumns: `repeat(${n},minmax(0,1fr)) 34px` }}>
      {range(n).map(y => [...range(n).map(x => { const i = y * n + x, state = known.includes(i) ? (puzzle.keep[i] ? 'at-kept' : 'at-struck') : '';
        return <button key={i} className={`at-cell ${state}`} onClick={() => tap(i)} aria-label={`Row ${y + 1} column ${x + 1}, ${puzzle.values[i]}`}>{puzzle.values[i]}</button>; }),
        total(puzzle.rows[y], range(n).map(x => y * n + x), `r${y}`)])}
      {range(n).map(x => total(puzzle.cols[x], range(n).map(y => y * n + x), `c${x}`))}<div />
    </div>
    <Modes first="KEEP" second="STRIKE OUT" on={keeping} set={setKeeping} />
    <Solve play={play} onSolve={() => setKnown(range(n * n))} hint={() => { const i = puzzle.keep.findIndex((_, c) => !known.includes(c)); return `${puzzle.keep[i] ? 'Keep' : 'Strike out'} the number in ${place(i, n)}.`; }} />
  </>;
};

const Gates: Game = play => {
  const puzzle = useMemo(() => P.generateGates(play.seed), [play.seed]);
  const [gates, setGates] = useState(puzzle.gates);
  const [used, setUsed] = useState(0);
  const limit = puzzle.par + 12;
  const restart = () => { play.again(); setGates(puzzle.gates); setUsed(0); };
  function tap(i: number) {
    if (play.over || !P.gateMoves(gates).includes(i)) return;
    const next = P.slideGate(gates, i);
    setGates(next); setUsed(used + 1); playSound('tap');
    if (P.gatesSolved(next)) play.win(); else if (used + 1 >= limit) restart();
  }
  return <>
    <p className="at-target">ORDER THEM <b>1 TO 8</b>, GAP LAST</p>
    <div className="at-grid at-gates" style={columns(3)}>{gates.map((v, i) => v
      ? <button key={i} className="at-cell at-given" onClick={() => tap(i)} aria-label={`Gate ${v}`}>{v}</button>
      : <div key={i} className="at-cell at-gap" />)}</div>
    <Counter used={used} limit={limit} onReset={restart} />
    <Solve play={play} onSolve={() => setGates([1, 2, 3, 4, 5, 6, 7, 8, 0])} hint={() => `Slide gate ${gates[P.nextGate(gates)]}.`} />
  </>;
};

const PLOT_TINTS = ['#f6dd8a', '#cfe3c4', '#cddcf1', '#f2d3cd', '#e3d4ee', '#f7e3c2', '#cbe8e4'];
const Fields: Game = play => {
  const puzzle = useMemo(() => P.generateMeadow(play.seed), [play.seed]);
  const [built, setBuilt] = useState<number[]>([]);
  const [corner, setCorner] = useState<number | null>(null);
  const n = P.MEADOW;
  const owner = (i: number) => built.find(k => P.plotCells(puzzle.plots[k]).includes(i));
  function tap(i: number) {
    if (play.over || owner(i) !== undefined) return;
    if (corner === null) { setCorner(i); return; }
    setCorner(null);
    if (corner === i) return;
    const x = Math.min(corner % n, i % n), y = Math.min(Math.floor(corner / n), Math.floor(i / n));
    const w = Math.abs(corner % n - i % n) + 1, h = Math.abs(Math.floor(corner / n) - Math.floor(i / n)) + 1;
    const k = puzzle.plots.findIndex(p => p.x === x && p.y === y && p.w === w && p.h === h);
    if (k < 0) { play.lose(); return; }
    const next = [...built, k];
    setBuilt(next); playSound('correct');
    if (next.length === puzzle.plots.length) play.win();
  }
  return <>
    <p className="at-target">{corner === null ? 'TAP ONE CORNER' : 'NOW TAP THE OPPOSITE CORNER'}</p>
    <div className="at-grid" style={columns(n)}>{puzzle.clues.map((size, i) => { const k = owner(i);
      return <button key={i} className={`at-cell ${corner === i ? 'picked' : ''}`} style={k === undefined ? undefined : { background: PLOT_TINTS[built.indexOf(k) % PLOT_TINTS.length] }} onClick={() => tap(i)} aria-label={`Row ${Math.floor(i / n) + 1} column ${i % n + 1}${size ? `, field of ${size}` : ''}`}>{size || ''}</button>; })}</div>
    <Solve play={play} onSolve={() => setBuilt(puzzle.plots.map((_, k) => k))} hint={() => { const p = puzzle.plots[puzzle.plots.findIndex((_, k) => !built.includes(k))]; const cells = P.plotCells(p); return `One field has corners at ${place(cells[0], n)} and ${place(cells[cells.length - 1], n)}.`; }} />
  </>;
};

const numbers = (list: number[]) => list.map(i => i + 1).join(', ');
const Feather: Game = play => {
  const truth = useMemo(() => P.generateFeather(play.seed), [play.seed]);
  const [side, setSide] = useState<number[]>(() => Array<number>(P.FEATHERS).fill(0));
  const [log, setLog] = useState<P.Weighing[]>([]);
  const [cleared, setCleared] = useState<number[]>([]);
  const [naming, setNaming] = useState(false);
  const left = range(P.FEATHERS).filter(i => side[i] === 1), right = range(P.FEATHERS).filter(i => side[i] === 2);
  const level = left.length > 0 && left.length === right.length;
  function tap(i: number) {
    if (play.over) return;
    if (!naming) { setSide(s => s.map((v, n) => n === i ? (v + 1) % 3 : v)); playSound('tap'); return; }
    if (cleared.includes(i)) return;
    if (i !== truth.feather) { play.lose(); setCleared(c => [...c, i]); return; }
    play.win();
  }
  function scales() {
    if (play.over || !level || log.length >= P.WEIGHINGS) return;
    setLog([...log, { left, right, tilt: P.weigh(truth, left, right) }]);
    setSide(Array<number>(P.FEATHERS).fill(0)); playSound('tap');
  }
  return <>
    <p className="at-target">{naming ? 'TAP THE FALSE FEATHER' : <>WEIGHINGS LEFT <b>{P.WEIGHINGS - log.length}</b></>}</p>
    <div className="at-feathers">{range(P.FEATHERS).map(i => <button key={i} className={`at-feather side-${side[i]} ${cleared.includes(i) ? 'cleared' : ''}`} onClick={() => tap(i)} aria-label={`Feather ${i + 1}`}><span>🪶</span><strong>{i + 1}</strong><small>{cleared.includes(i) ? 'TRUE' : side[i] === 1 ? 'LEFT' : side[i] === 2 ? 'RIGHT' : ''}</small></button>)}</div>
    <div className="ag-row"><button className="ag-button" disabled={naming || !level || log.length >= P.WEIGHINGS || play.over} onClick={scales}>WEIGH</button><button className={naming ? 'ag-button' : 'ag-ghost'} disabled={play.over} onClick={() => setNaming(v => !v)}>{naming ? 'BACK TO THE SCALES' : 'NAME THE FALSE ONE'}</button></div>
    <ol className="at-log">{log.map((w, k) => <li key={k}><span>{numbers(w.left)}</span><b>{w.tilt === 0 ? '⚖ level' : w.tilt < 0 ? '◀ left is heavier' : 'right is heavier ▶'}</b><span>{numbers(w.right)}</span></li>)}</ol>
    <Solve play={play} onSolve={() => setCleared(range(P.FEATHERS).filter(i => i !== truth.feather))} hint={() => {
      const open = P.suspects(log, cleared), who = [...new Set(open.map(f => f.feather))];
      if (who.length === 1) return `Feather ${who[0] + 1} is the false one.`;
      if (log.length >= P.WEIGHINGS) return `It is one of feathers ${numbers(who)}.`;
      const w = P.bestWeighing(open);
      return `Weigh ${numbers(w.left)} on the left against ${numbers(w.right)} on the right.`;
    }} />
  </>;
};

const Chariot: Game = play => {
  const puzzle = useMemo(() => P.generateRoad(play.seed), [play.seed]);
  const [at, setAt] = useState(puzzle.at);
  const [pick, setPick] = useState<number | null>(null);
  const [used, setUsed] = useState(0);
  const limit = puzzle.par + 8;
  const restart = () => { play.again(); setAt(puzzle.at); setUsed(0); setPick(null); };
  const covering = (cell: number) => puzzle.clouds.findIndex((c, i) => P.cloudCells(c, at[i]).includes(cell));
  function tap(cell: number) {
    if (play.over) return;
    const hit = covering(cell);
    if (hit >= 0) { setPick(hit); playSound('tap'); return; }
    if (pick === null) return;
    const cloud = puzzle.clouds[pick], x = cell % P.ROAD, y = Math.floor(cell / P.ROAD);
    if ((cloud.across ? y : x) !== cloud.line) return;
    const along = cloud.across ? x : y, to = along < at[pick] ? along : along - cloud.length + 1;
    if (!P.roadMoves(puzzle.clouds, at).some(([i, v]) => i === pick && v === to)) return;
    const next = at.map((v, i) => i === pick ? to : v);
    setAt(next); setUsed(used + 1); playSound('tap');
    if (P.chariotFree(next)) play.win(); else if (used + 1 >= limit) restart();
  }
  const name = (i: number) => i === 0 ? 'the chariot' : `cloud ${String.fromCharCode(64 + i)}`;
  return <>
    <p className="at-target">CLEAR THE ROAD TO THE <b>RIGHT ▶</b></p>
    <div className="at-road">{range(P.ROAD * P.ROAD).map(cell => <button key={`g${cell}`} className={`at-lane ${Math.floor(cell / P.ROAD) === P.EXIT_ROW ? 'exit' : ''}`} style={{ gridColumn: cell % P.ROAD + 1, gridRow: Math.floor(cell / P.ROAD) + 1 }} onClick={() => tap(cell)} aria-label={`Empty row ${Math.floor(cell / P.ROAD) + 1} column ${cell % P.ROAD + 1}`} />)}
      {puzzle.clouds.map((c, i) => <button key={i} className={`at-car ${i === 0 ? 'chariot' : ''} ${pick === i ? 'picked' : ''}`} style={{ gridColumn: c.across ? `${at[i] + 1} / span ${c.length}` : `${c.line + 1}`, gridRow: c.across ? `${c.line + 1}` : `${at[i] + 1} / span ${c.length}` }} onClick={() => tap(P.cloudCells(c, at[i])[0])} aria-label={name(i)}>{i === 0 ? '🪽' : String.fromCharCode(64 + i)}</button>)}</div>
    <Counter used={used} limit={limit} onReset={restart} />
    <Solve play={play} onSolve={() => setAt(v => v.map((n, i) => i === 0 ? P.ROAD - 2 : n))} hint={() => {
      const best = P.roadSearch(puzzle.clouds, at);
      if (!best) return STUCK;
      const [i, to] = best.move, across = puzzle.clouds[i].across, steps = Math.abs(to - at[i]);
      return `Move ${name(i)} ${across ? (to > at[i] ? 'right' : 'left') : (to > at[i] ? 'down' : 'up')} ${steps} ${steps === 1 ? 'square' : 'squares'}.`;
    }} />
  </>;
};

export const SECOND_GAMES = { stars: Relight, tide: Tide, song: Song, garden: Gardens, dusk: DayNight, altar: Offerings, gates: Gates, meadow: Fields, feather: Feather, chariot: Chariot };
