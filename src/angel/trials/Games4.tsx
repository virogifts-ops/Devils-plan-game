// Moving, strategy, word and memory boards for the Third, Fourth and Fifth Heavens.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { playSound } from '../../audio';
import { Arrows, ARROW_NAMES, Counter, Solve, STUCK, cellName, place, type Game, type Play } from './shared';
import * as P from './puzzles4';

const columns = (n: number) => ({ gridTemplateColumns: `repeat(${n},minmax(0,1fr))` });
const range = P.range;

/** Shared by every puzzle with a move limit: running out costs a life and resets the board. */
function useMoves<S>(play: Play, start: S, limit: number, solved: (s: S) => boolean, reset?: () => void) {
  const [state, setState] = useState(start);
  const [used, setUsed] = useState(0);
  const restart = () => { play.again(); setState(start); setUsed(0); reset?.(); };
  function move(next: S) {
    if (play.over) return;
    setState(next); setUsed(used + 1); playSound('tap');
    if (solved(next)) play.win(); else if (used + 1 >= limit) restart();
  }
  return { state, setState, move, counter: <Counter used={used} limit={limit} onReset={restart} /> };
}

const Rivers: Game = play => {
  const puzzle = useMemo(() => P.generateRivers(play.seed), [play.seed]);
  const m = useMoves(play, puzzle.tiles, puzzle.par + 8, t => P.wet(t).size === P.RIVER * P.RIVER);
  const lit = P.wet(m.state);
  return <>
    <p className="at-target"><b>{lit.size}</b> OF {P.RIVER * P.RIVER} CHANNELS FLOWING</p>
    <div className="at-grid at-rivers" style={columns(P.RIVER)}>{m.state.map((t, i) => <button key={i} className={`at-cell ${lit.has(i) ? 'at-on' : ''}`} onClick={() => m.move(m.state.map((v, n) => n === i ? P.turn(v) : v))} aria-label={cellName(i, P.RIVER)}>
      <svg viewBox="0 0 40 40" aria-hidden="true">{[[20, 0], [40, 20], [20, 40], [0, 20]].map(([x, y], d) => t & (1 << d) ? <line key={d} x1="20" y1="20" x2={x} y2={y} /> : null)}<circle cx="20" cy="20" r={i === 12 ? 9 : 4} /></svg></button>)}</div>
    {m.counter}
    <Solve play={play} onSolve={() => m.setState(puzzle.solution)} hint={() => { const i = m.state.findIndex((t, n) => P.turnsTo(t, puzzle.solution[n]) > 0); return i < 0 ? STUCK : `Turn the channel in ${place(i, P.RIVER)}.`; }} />
  </>;
};

const Twins: Game = play => {
  const puzzle = useMemo(() => P.generateTwins(play.seed), [play.seed]);
  const m = useMoves(play, puzzle.start, puzzle.par + 6, s => s[0] === puzzle.gates[0] && s[1] === puzzle.gates[1]);
  const go = (d: number) => { const next = P.twinStep(puzzle.walls, m.state, d); if (next.join() !== m.state.join()) m.move(next); };
  return <>
    <div className="at-grid" style={columns(P.TWIN)}>{range(P.TWIN * P.TWIN).map(i => <div key={i} className={`at-cell ${puzzle.walls.includes(i) ? 'at-stone' : i === puzzle.gates[0] ? 'at-gate' : i === puzzle.gates[1] ? 'at-cloud' : ''}`}>
      {i === m.state[0] && i === m.state[1] ? '👼👼' : i === m.state[0] ? '👼' : i === m.state[1] ? '🪽' : i === puzzle.gates[0] ? '👼' : i === puzzle.gates[1] ? '🪽' : ''}</div>)}</div>
    <Arrows go={go} />
    {m.counter}
    <Solve play={play} onSolve={() => m.setState(puzzle.gates)} hint={() => { const found = P.twinSearch(puzzle.walls, m.state, puzzle.gates); return found && found.move !== null ? `Press “${ARROW_NAMES[found.move]}”.` : STUCK; }} />
  </>;
};

const DISC_COLOURS = ['#e8b923', '#c9596b', '#4a86c5', '#4c9a6a'];
const Tiers: Game = play => {
  const puzzle = useMemo(() => P.generateTiers(play.seed), [play.seed]);
  const [from, setFrom] = useState<number | null>(null);
  const m = useMoves(play, puzzle.peg, puzzle.par + 5, s => s.every(p => p === 2), () => setFrom(null));
  function tap(p: number) {
    if (play.over) return;
    if (from === null) { if (P.topDisc(m.state, p) >= 0) setFrom(p); return; }
    setFrom(null);
    if (P.canStack(m.state, from, p)) m.move(P.stack(m.state, from, p));
  }
  return <>
    <p className="at-target">BUILD THE TOWER ON THE <b>THIRD PILLAR</b></p>
    <div className="at-tiers">{[0, 1, 2].map(p => <button key={p} className={`at-pillar ${from === p ? 'picked' : ''} ${p === 2 ? 'goal' : ''}`} onClick={() => tap(p)} aria-label={`Pillar ${p + 1}`}>
      {range(P.DISCS).filter(d => m.state[d] === p).reverse().map(d => <span key={d} style={{ width: `${40 + d * 20}%`, background: DISC_COLOURS[d] }}>{d + 1}</span>)}</button>)}</div>
    {m.counter}
    <Solve play={play} onSolve={() => m.setState([2, 2, 2, 2])} hint={() => { const found = P.tierSearch(m.state); if (!found?.move) return STUCK; setFrom(null); return `Tap “Pillar ${found.move[0] + 1}”, then “Pillar ${found.move[1] + 1}”.`; }} />
  </>;
};

const Flock: Game = play => {
  const puzzle = useMemo(() => P.generateFlock(play.seed), [play.seed]);
  const m = useMoves<P.Herd>(play, useMemo(() => ({ keeper: puzzle.keeper, clouds: puzzle.clouds }), [puzzle]), puzzle.par + 12, s => P.herded(puzzle.shrines, s.clouds));
  const go = (d: number) => { const next = P.shove(puzzle.walls, m.state, d); if (next) m.move(next); };
  return <>
    <div className="at-grid" style={columns(P.FOLD)}>{range(P.FOLD * P.FOLD).map(i => <div key={i} className={`at-cell ${puzzle.walls.includes(i) ? 'at-stone' : puzzle.shrines.includes(i) ? 'at-gate' : ''}`}>{i === m.state.keeper ? '👼' : m.state.clouds.includes(i) ? (puzzle.shrines.includes(i) ? '🌟' : '☁️') : puzzle.shrines.includes(i) ? '⛩' : ''}</div>)}</div>
    <Arrows go={go} />
    {m.counter}
    <Solve play={play} onSolve={() => m.setState({ ...m.state, clouds: puzzle.shrines })} hint={() => { const found = P.herdSearch(puzzle.walls, puzzle.shrines, m.state); return found && found.move !== null ? `Press “${ARROW_NAMES[found.move]}”.` : STUCK; }} />
  </>;
};

/** How long the winning beam is shown before the trial is cleared. */
const BEAM_SHOW_MS = 2800;

/** The route from the sun, through the middle of every lit cell, and off the edge of the hall. */
function beamLine(grid: HTMLElement, mirrors: number[], lean: boolean[], path: number[]) {
  const n = P.HALL, cells = grid.children as HTMLCollectionOf<HTMLElement>;
  const mid = (i: number) => [cells[i].offsetLeft + cells[i].offsetWidth / 2, cells[i].offsetTop + cells[i].offsetHeight / 2];
  let d = 1;
  for (const cell of path) { const k = mirrors.indexOf(cell); if (k >= 0) d = lean[k] ? [1, 0, 3, 2][d] : [3, 2, 1, 0][d]; }
  const last = path[path.length - 1], points = [[0, mid(path[0])[1]], ...path.map(mid)];
  const leaves = [last < n, last % n === n - 1, last >= n * (n - 1), last % n === 0][d];
  if (leaves) { const [x, y] = mid(last); points.push([[x, 0], [grid.offsetWidth, y], [x, grid.offsetHeight], [0, y]][d]); }
  return points.map(point => point.join(',')).join(' ');
}

const Mirrors: Game = play => {
  const puzzle = useMemo(() => P.generateMirrors(play.seed), [play.seed]);
  const [solved, setSolved] = useState(false);
  const [line, setLine] = useState('');
  const [shown, setShown] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const win = useRef(play.win);
  win.current = play.win;
  // Finding the route does not clear the trial at once: the beam is drawn along it first.
  const m = useMoves({ ...play, win: () => setSolved(true) }, puzzle.lean, puzzle.par + 5, lean => P.allLit(puzzle, lean));
  const path = P.beamPath(puzzle.mirrors, m.state, puzzle.entry);
  const n = P.HALL;
  useLayoutEffect(() => { if (solved && grid.current) setLine(beamLine(grid.current, puzzle.mirrors, m.state, path)); }, [solved]);
  useEffect(() => {
    if (!solved) return;
    playSound('hint');
    const timer = window.setTimeout(() => { setShown(true); win.current(); }, BEAM_SHOW_MS);
    return () => window.clearTimeout(timer);
  }, [solved]);
  return <>
    <p className="at-target">LIGHT <b>{puzzle.crystals.filter(c => path.includes(c)).length} / {puzzle.crystals.length}</b> CRYSTALS</p>
    <div className="at-hall"><span className="at-sunray" style={{ top: `${(puzzle.entry + .5) / n * 100}%` }}>☀▶</span>
      <div className="at-beam-wrap"><div ref={grid} className="at-grid at-mirror-board" style={columns(n)}>{range(n * n).map(i => { const k = puzzle.mirrors.indexOf(i);
        return <button key={i} className={`at-cell ${path.includes(i) ? 'at-beam' : ''} ${k >= 0 ? 'at-mirror-tile' : ''} ${puzzle.crystals.includes(i) ? 'at-crystal-tile' : ''}`} onClick={() => { if (k >= 0) m.move(m.state.map((v, x) => x === k ? !v : v)); }} aria-label={cellName(i, n)}>{k >= 0 ? <b className="at-mirror">{m.state[k] ? '╱' : '╲'}</b> : puzzle.crystals.includes(i) ? (path.includes(i) ? '💎' : '◇') : ''}</button>; })}</div>
        {line && <svg className="at-beam-line" aria-hidden="true"><polyline className="at-beam-glow" points={line} pathLength={1} /><polyline className="at-beam-core" points={line} pathLength={1} /><polyline className="at-beam-pulse" points={line} pathLength={1} /></svg>}
      </div></div>
    {/* Nothing can be tapped while the winning beam is being drawn. */}
    {solved && !shown && <div className="at-beam-shield" role="status" aria-label="Correct path found" />}
    {m.counter}
    <Solve play={play} onSolve={() => m.setState(puzzle.solution)} hint={() => { const k = m.state.findIndex((v, x) => v !== puzzle.solution[x]); return k < 0 ? STUCK : `Turn the mirror in ${place(puzzle.mirrors[k], n)}.`; }} />
  </>;
};

export function MirrorsTrial({ play }: { play: Play }) { return <>{Mirrors(play)}</>; }

const SPINS = ['Row 1 right', 'Row 2 right', 'Row 3 right', 'Column 1 down', 'Column 2 down', 'Column 3 down', 'Row 1 left', 'Row 2 left', 'Row 3 left', 'Column 1 up', 'Column 2 up', 'Column 3 up'];
const Wheels: Game = play => {
  const puzzle = useMemo(() => P.generateWheels(play.seed), [play.seed]);
  const m = useMoves(play, puzzle.wheels, puzzle.par + 5, P.spun);
  const btn = (k: number, glyph: string) => <button key={`s${k}`} className="at-spin" onClick={() => m.move(P.spin(m.state, k))} aria-label={SPINS[k]}>{glyph}</button>;
  return <>
    <p className="at-target">ORDER <b>1 TO 9</b></p>
    <div className="at-wheels">
      <i />{[9, 10, 11].map(k => btn(k, '▲'))}<i />
      {[0, 1, 2].map(y => [btn(6 + y, '◀'), ...[0, 1, 2].map(x => <div key={y * 3 + x} className="at-cell at-given">{m.state[y * 3 + x]}</div>), btn(y, '▶')])}
      <i />{[3, 4, 5].map(k => btn(k, '▼'))}<i />
    </div>
    {m.counter}
    <Solve play={play} onSolve={() => m.setState([1, 2, 3, 4, 5, 6, 7, 8, 9])} hint={() => { const found = P.wheelSearch(m.state); return found && found.move !== null ? `Press “${SPINS[found.move]}”.` : STUCK; }} />
  </>;
};

const Souls: Game = play => {
  const start = useMemo(() => P.generateSouls(play.seed), [play.seed]);
  const [souls, setSouls] = useState(start);
  const [pick, setPick] = useState<number | null>(null);
  const reset = () => { setSouls(start); setPick(null); };
  const startAgain = () => { play.again(); reset(); };
  function tap(i: number) {
    if (play.over) return;
    if (souls & (1 << i)) { setPick(i); return; }
    const move = P.leaps(souls).find(([a, , c]) => a === pick && c === i);
    if (!move) return;
    const next = P.leap(souls, move);
    setSouls(next); setPick(null); playSound('tap');
    if (P.single(next)) play.win(); else if (!P.leaps(next).length) startAgain();
  }
  return <>
    <p className="at-target">LEAVE <b>ONE SOUL</b> STANDING</p>
    <div className="at-grid" style={columns(P.PEG)}>{range(P.PEG * P.PEG).map(i => <button key={i} className={`at-cell ${pick === i ? 'picked' : ''}`} onClick={() => tap(i)} aria-label={cellName(i, P.PEG)}>{souls & (1 << i) ? <span className="at-soul" /> : ''}</button>)}</div>
    <div className="at-counter"><span>LEAP A SOUL OVER ITS NEIGHBOUR</span><button className="ag-ghost" onClick={startAgain}>START AGAIN (−1 ♥)</button></div>
    <Solve play={play} onSolve={() => setSouls(1 << 12)} hint={() => { const move = P.finishable(souls); setPick(null); return move ? `Tap the soul in ${place(move[0], P.PEG)}, then the space in ${place(move[2], P.PEG)}.` : STUCK; }} />
  </>;
};

const Tangle: Game = play => {
  const sky = useMemo(() => P.generateTangle(play.seed), [play.seed]);
  const [pick, setPick] = useState<number | null>(null);
  const m = useMoves(play, sky.place, sky.par + 4, place => !P.crossed(sky, place).length, () => setPick(null));
  const bad = P.crossed(sky, m.state);
  function tap(i: number) {
    if (play.over) return;
    if (pick === null || pick === i) { setPick(pick === i ? null : i); return; }
    setPick(null);
    m.move(m.state.map((v, n) => n === pick ? m.state[i] : n === i ? m.state[pick] : v));
  }
  const at = (i: number) => sky.slots[m.state[i]];
  return <>
    <p className="at-target"><b>{bad.length}</b> THREADS CROSSING</p>
    <svg className="at-tangle" viewBox="0 0 101 101">
      {sky.threads.map(([a, b], k) => <line key={k} className={bad.includes(k) ? 'bad' : ''} x1={at(a)[0]} y1={at(a)[1]} x2={at(b)[0]} y2={at(b)[1]} />)}
      {sky.home.map(i => <g key={i} role="button" aria-label={`Star ${i + 1}`} className={pick === i ? 'picked' : ''} onClick={() => tap(i)} style={{ transform: `translate(${at(i)[0]}px,${at(i)[1]}px)` }}><circle r="7" /><text y="2.6">{i + 1}</text></g>)}
    </svg>
    {m.counter}
    <Solve play={play} onSolve={() => m.setState(sky.home)} hint={() => { const i = m.state.findIndex((v, n) => v !== n); if (i < 0) return STUCK; const j = m.state.indexOf(i); setPick(null); return `Swap “Star ${i + 1}” with “Star ${j + 1}”.`; }} />
  </>;
};

const hook = (at: number) => `Hook ${Math.abs(at)} ${at < 0 ? 'left' : 'right'}`;
const Balance: Game = play => {
  const puzzle = useMemo(() => P.generateBeam(play.seed), [play.seed]);
  const [hung, setHung] = useState<Array<[number, number]>>([]);
  const [pick, setPick] = useState<number | null>(null);
  const [tilt, setTilt] = useState<number | null>(null);
  const loose = puzzle.weights.filter(w => !hung.some(h => h[1] === w));
  function hang(at: number) {
    if (play.over || puzzle.fixed.some(f => f[0] === at)) return;
    setTilt(null);
    if (hung.some(h => h[0] === at)) { setHung(hung.filter(h => h[0] !== at)); return; }
    if (pick === null) return;
    setHung([...hung.filter(h => h[1] !== pick), [at, pick]]); setPick(null); playSound('tap');
  }
  function letGo() {
    if (play.over || loose.length) return;
    const lean = P.tipping([...puzzle.fixed, ...hung]);
    setTilt(Math.sign(lean));
    if (!lean) play.win(); else { play.lose(); setHung([]); }
  }
  return <>
    <p className="at-target">{tilt === null ? 'HANG EVERY WEIGHT, THEN LET GO' : tilt < 0 ? 'IT TIPPED TO THE LEFT' : tilt > 0 ? 'IT TIPPED TO THE RIGHT' : 'PERFECTLY LEVEL'}</p>
    <div className="at-beam-bar" style={{ transform: `rotate(${(tilt ?? 0) * 5}deg)` }}>{P.ARMS.map(at => { const fixed = puzzle.fixed.find(f => f[0] === at), mine = hung.find(h => h[0] === at);
      return <button key={at} className={`at-hook ${fixed ? 'fixed' : mine ? 'mine' : ''} ${at === 1 ? 'first' : ''}`} onClick={() => hang(at)} aria-label={hook(at)}><b>{fixed?.[1] ?? mine?.[1] ?? ''}</b><small>{Math.abs(at)}</small></button>; })}</div>
    <div className="at-fulcrum">▲</div>
    <div className="at-keys">{puzzle.weights.map(w => <button key={w} className={`ag-ghost ${pick === w ? 'picked' : ''}`} disabled={!loose.includes(w)} onClick={() => setPick(w)} aria-label={`Weight ${w}`}>{w}</button>)}</div>
    <div className="ag-row"><button className="ag-button" disabled={!!loose.length || play.over} onClick={letGo} aria-label="Let go of the beam">LET GO OF THE BEAM</button></div>
    <Solve play={play} onSolve={() => setTilt(0)} hint={() => {
      const used = [...puzzle.fixed, ...hung];
      const rest = P.balance(used.map(h => h[0]), loose, P.tipping(used));
      if (!rest) { setHung([]); setPick(null); const fresh = P.balance(puzzle.fixed.map(f => f[0]), puzzle.weights, P.tipping(puzzle.fixed))!; return `Your weights came down. Tap “Weight ${fresh[0][1]}”, then “${hook(fresh[0][0])}”.`; }
      setPick(null);
      return rest.length ? `Tap “Weight ${rest[0][1]}”, then “${hook(rest[0][0])}”.` : 'Press “Let go of the beam”.';
    }} />
  </>;
};

/** A turn against the Tempter: you move, then he answers. Losing costs a life and deals the same game again. */
function useDuel<S>(play: Play, start: S, over: (s: S) => boolean, reply: (s: S) => S) {
  const [state, setState] = useState(start);
  const [waiting, setWaiting] = useState(false);
  const [note, setNote] = useState('Your turn.');
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function move(next: S, iWin: boolean, iLose = false) {
    if (play.over || waiting) return;
    setState(next); playSound('tap');
    if (iWin) { play.win(); return; }
    setWaiting(true); setNote('The Tempter is thinking…');
    timer.current = window.setTimeout(() => {
      const answer = iLose ? next : reply(next);
      setState(answer);
      if (iLose || over(answer)) {
        setNote('The Tempter takes the round.');
        timer.current = window.setTimeout(() => { play.lose(); setState(start); setWaiting(false); setNote('Your turn. Try another line.'); }, 700);
        return;
      }
      setWaiting(false); setNote('Your turn.');
    }, 650);
  }
  return { state, setState, move, waiting, note };
}

const Feathers: Game = play => {
  const start = useMemo(() => P.generateNim(play.seed), [play.seed]);
  const empty = (p: number[]) => p.every(v => !v);
  const d = useDuel(play, start, empty, p => { const [i, k] = P.nimBest(p); return p.map((v, n) => n === i ? v - k : v); });
  return <>
    <p className="at-target">TAKE THE <b>LAST FEATHER</b></p>
    <div className="at-piles">{d.state.map((v, i) => <div key={i}><small>PILE {i + 1}</small>{range(v).map(k => <button key={k} onClick={() => { const next = d.state.map((o, n) => n === i ? k : o); d.move(next, empty(next)); }} aria-label={`Pile ${i + 1}, take ${v - k}`}>🪶</button>)}</div>)}</div>
    <p className="at-note" aria-live="polite">{d.note}</p>
    <Solve play={play} onSolve={() => d.setState([0, 0, 0])} hint={() => { const [i, k] = P.nimBest(d.state); return `Take ${k}: tap “Pile ${i + 1}, take ${k}”.`; }} />
  </>;
};

const Court: Game = play => {
  const start = useMemo(() => P.generateCourt(play.seed), [play.seed]);
  const d = useDuel(play, start, at => at === P.CORNER, P.courtBest);
  const options = P.descents(d.state);
  return <>
    <p className="at-target">BE FIRST TO REACH THE <b>CORNER ⛩</b></p>
    <div className="at-grid at-tight" style={columns(P.COURT)}>{range(P.COURT * P.COURT).map(i => <button key={i} className={`at-cell ${options.includes(i) && !d.waiting ? 'at-lit' : ''} ${i === P.CORNER ? 'at-gate' : ''}`} onClick={() => { if (options.includes(i)) d.move(i, i === P.CORNER); }} aria-label={cellName(i, P.COURT)}>{i === d.state ? '👼' : i === P.CORNER ? '⛩' : ''}</button>)}</div>
    <p className="at-note" aria-live="polite">{d.note}</p>
    <Solve play={play} onSolve={() => d.setState(P.CORNER)} hint={() => `Move the seraph to ${place(P.courtBest(d.state), P.COURT)}.`} />
  </>;
};

const Bread: Game = play => {
  const start = useMemo(() => P.generateBread(play.seed), [play.seed]);
  const only = (rows: number[]) => rows[0] === 1 && rows.slice(1).every(n => !n);
  const gone = (rows: number[]) => rows.every(n => !n);
  const d = useDuel(play, start, gone, rows => { const best = P.breadBest(rows); return best ? P.bite(rows, best[0], best[1]) : rows.map(() => 0); });
  return <>
    <p className="at-target">DO NOT TAKE THE <b>BITTER SQUARE ☠</b></p>
    <div className="at-bread">{start.map((width, y) => <div key={y}>{range(width).map(x => x < d.state[y] ? <button key={x} className={!x && !y ? 'bitter' : ''} onClick={() => { const next = P.bite(d.state, x, y); d.move(next, only(next), !x && !y); }} aria-label={cellName(y * P.BREAD_W + x, P.BREAD_W)}>{!x && !y ? '☠' : ''}</button> : <span key={x} />)}</div>)}</div>
    <p className="at-note" aria-live="polite">{d.note}</p>
    <Solve play={play} onSolve={() => d.setState([1, 0, 0, 0].slice(0, start.length))} hint={() => { const best = P.breadBest(d.state); return best ? `Break the bread at row ${best[1] + 1}, column ${best[0] + 1}.` : STUCK; }} />
  </>;
};

const KEYBOARD = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const Whisper: Game = play => {
  const [word, clue] = useMemo(() => P.generateWhisper(play.seed), [play.seed]);
  const [rows, setRows] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [shown, setShown] = useState(0);
  const marks = new Map<string, P.Mark>();
  for (const guess of rows) P.scoreWord(guess, word).forEach((mk, i) => { const c = guess[i]; if (marks.get(c) !== 'right' && (mk !== 'no' || !marks.has(c))) marks.set(c, mk); });
  function enter() {
    if (play.over || draft.length < word.length) return;
    const next = [...rows, draft];
    setRows(next); setDraft(''); playSound('tap');
    if (draft === word) play.win(); else if (next.length === 6) { play.lose(); setRows([]); }
  }
  const press = (c: string) => { if (!play.over && draft.length < word.length) setDraft(draft + c); };
  return <>
    <p className="at-target">THE WHISPER: <b>{clue.toUpperCase()}</b></p>
    <div className="at-guesses">{range(6).map(y => { const guess = rows[y] ?? (y === rows.length ? draft : ''), score = rows[y] ? P.scoreWord(rows[y], word) : null;
      return <div key={y}>{range(word.length).map(x => <span key={x} className={score?.[x] ?? ''}>{guess[x] ?? ''}</span>)}</div>; })}</div>
    <div className="at-keyboard">{KEYBOARD.map((line, y) => <div key={line}>{y === 2 && <button className="wide" onClick={enter} aria-label="Enter">ENTER</button>}{line.split('').map(c => <button key={c} className={marks.get(c) ?? ''} onClick={() => press(c)} aria-label={`Letter ${c}`}>{c}</button>)}{y === 2 && <button className="wide" onClick={() => setDraft(draft.slice(0, -1))} aria-label="Delete">⌫</button>}</div>)}</div>
    <Solve play={play} onSolve={() => setRows([word])} hint={() => { const i = shown % word.length; setShown(shown + 1); return `Letter ${i + 1} of the word is ${word[i]}.`; }} />
  </>;
};

const Psalms: Game = play => {
  const list = useMemo(() => P.generatePsalms(play.seed), [play.seed]);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const { word, clue, letters } = list[round];
  const typed = picked.map(i => letters[i]).join('');
  function tap(i: number) {
    if (play.over || picked.includes(i)) return;
    const next = [...picked, i];
    setPicked(next); playSound('tap');
    if (next.length < word.length) return;
    if (next.map(k => letters[k]).join('') !== word) { play.lose(); setPicked([]); return; }
    if (round + 1 === list.length) { play.win(); return; }
    playSound('correct'); setRound(round + 1); setPicked([]);
  }
  return <>
    <p className="at-target">WORD {round + 1} OF {list.length}: <b>{clue.toUpperCase()}</b></p>
    <div className="at-slots">{range(word.length).map(i => <span key={i}>{typed[i] ?? ''}</span>)}</div>
    <div className="at-letters">{letters.map((c, i) => <button key={`${round}:${i}`} className="ag-ghost" disabled={picked.includes(i)} onClick={() => tap(i)} aria-label={`Tile ${i + 1}`}>{c}</button>)}</div>
    <div className="ag-row"><button className="ag-ghost" onClick={() => setPicked(picked.slice(0, -1))} disabled={!picked.length}>UNDO LETTER</button></div>
    <Solve play={play} onSolve={() => setPicked([])} hint={() => {
      let good = 0;
      while (good < picked.length && letters[picked[good]] === word[good]) good++;
      const keep = picked.slice(0, good);
      setPicked(keep);
      const i = letters.findIndex((c, k) => !keep.includes(k) && c === word[good]);
      return `The next letter is ${word[good]}: tap “Tile ${i + 1}”.`;
    }} />
  </>;
};

const Seek: Game = play => {
  const puzzle = useMemo(() => P.generateSeek(play.seed), [play.seed]);
  const [found, setFound] = useState<string[]>([]);
  const [from, setFrom] = useState<number | null>(null);
  const [wrong, setWrong] = useState(0);
  const [note, setNote] = useState('Words run in any direction.');
  const n = P.SEEK;
  const lit = new Set(puzzle.words.filter(w => found.includes(w.word)).flatMap(w => { const dx = Math.sign(w.to % n - w.from % n), dy = Math.sign(Math.floor(w.to / n) - Math.floor(w.from / n)); return range(w.word.length).map(k => w.from + k * (dy * n + dx)); }));
  function tap(i: number) {
    if (play.over) return;
    if (from === null) { setFrom(i); return; }
    setFrom(null);
    if (from === i) return;
    const hit = puzzle.words.find(w => (w.from === from && w.to === i) || (w.to === from && w.from === i));
    if (!hit) {
      playSound('wrong');
      if (wrong + 1 >= 3) { setWrong(0); setNote('Three false finds.'); play.lose(); return; }
      setWrong(wrong + 1); setNote(`No virtue there. ${2 - wrong} more and you lose a life.`);
      return;
    }
    if (found.includes(hit.word)) return;
    const next = [...found, hit.word];
    setFound(next); setNote(`${hit.word} found.`); playSound('correct');
    if (next.length === puzzle.words.length) play.win();
  }
  return <>
    <div className="at-wordlist">{puzzle.words.map(w => <span key={w.word} className={found.includes(w.word) ? 'found' : ''}>{w.word}</span>)}</div>
    <div className="at-grid at-tight" style={columns(n)}>{puzzle.letters.map((c, i) => <button key={i} className={`at-cell ${lit.has(i) ? 'at-on' : ''} ${from === i ? 'picked' : ''}`} onClick={() => tap(i)} aria-label={cellName(i, n)}>{c}</button>)}</div>
    <p className="at-note" aria-live="polite">{note}</p>
    <Solve play={play} onSolve={() => setFound(puzzle.words.map(w => w.word))} hint={() => { const w = puzzle.words.find(x => !found.includes(x.word))!; setFrom(null); return `${w.word} runs from ${place(w.from, n)} to ${place(w.to, n)}.`; }} />
  </>;
};

const PAIR_LIMIT = 14;
const Pairs: Game = play => {
  const cards = useMemo(() => P.generatePairs(play.seed), [play.seed]);
  const [done, setDone] = useState<number[]>([]);
  const [up, setUp] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const reset = () => { play.again(); window.clearTimeout(timer.current); setDone([]); setUp([]); setMisses(0); };
  function tap(i: number) {
    if (play.over || up.length === 2 || up.includes(i) || done.includes(i)) return;
    const next = [...up, i];
    setUp(next); playSound('tap');
    if (next.length < 2) return;
    if (cards[next[0]] === cards[next[1]]) {
      const all = [...done, ...next];
      setDone(all); setUp([]); playSound('correct');
      if (all.length === cards.length) play.win();
      return;
    }
    timer.current = window.setTimeout(() => { setUp([]); setMisses(misses + 1); if (misses + 1 >= PAIR_LIMIT) reset(); }, 900);
  }
  return <>
    <div className="at-cards">{cards.map((c, i) => { const face = done.includes(i) || up.includes(i);
      return <button key={i} className={`at-card ${face ? 'face' : ''}`} onClick={() => tap(i)} aria-label={`Card ${i + 1}`}><span>{face ? P.EMBLEMS[c] : '✦'}</span></button>; })}</div>
    <div className="at-counter"><span>{PAIR_LIMIT - misses} MISSES LEFT</span><button className="ag-ghost" onClick={reset}>START AGAIN (−1 ♥)</button></div>
    <Solve play={play} onSolve={() => setDone(cards.map((_, i) => i))} hint={() => { window.clearTimeout(timer.current); setUp([]); const a = cards.findIndex((_, i) => !done.includes(i)), b = cards.findIndex((c, i) => i !== a && c === cards[a]); return `Turn “Card ${a + 1}” and “Card ${b + 1}”.`; }} />
  </>;
};

const Veils: Game = play => {
  const rounds = useMemo(() => P.generateVeils(play.seed), [play.seed]);
  const [round, setRound] = useState(0);
  const cups = P.VEIL_ROUNDS[round].cups;
  const [spots, setSpots] = useState<number[]>(() => range(cups));
  const [phase, setPhase] = useState<'ready' | 'showing' | 'choose'>('ready');
  const timers = useRef<number[]>([]);
  const quiet = () => { timers.current.forEach(window.clearTimeout); timers.current = []; };
  useEffect(() => quiet, []);
  const { start, swaps } = rounds[round];
  const ms = P.VEIL_ROUNDS[round].ms;
  function shuffleCups() {
    if (play.over || phase !== 'ready') return;
    quiet(); setSpots(range(cups)); setPhase('showing');
    swaps.forEach(([a, b], k) => timers.current.push(window.setTimeout(() => { setSpots(s => s.map(p => p === a ? b : p === b ? a : p)); playSound('tap'); }, 1100 + k * ms)));
    timers.current.push(window.setTimeout(() => setPhase('choose'), 1100 + swaps.length * ms));
  }
  function choose(cup: number) {
    if (play.over || phase !== 'choose') return;
    if (cup !== start) { play.lose(); setSpots(range(cups)); setPhase('ready'); return; }
    if (round + 1 === rounds.length) { play.win(); return; }
    playSound('correct'); setRound(round + 1); setSpots(range(P.VEIL_ROUNDS[round + 1].cups)); setPhase('ready');
  }
  return <>
    <p className="at-target">ROUND {round + 1} OF {rounds.length} · <b>{phase === 'choose' ? 'WHERE IS THE HALO?' : phase === 'showing' ? 'WATCH…' : 'THE HALO IS SHOWN'}</b></p>
    <div className="at-veils">{spots.map((spot, cup) => <button key={`${round}:${cup}`} className={`at-veil ${phase === 'ready' && cup === start ? 'lifted' : ''}`} style={{ left: `${spot * 100 / cups}%`, width: `${100 / cups}%`, transitionDuration: `${ms * .8}ms` }} onClick={() => choose(cup)} aria-label={`Veil ${cup + 1}`}>
      <span className="at-hidden-halo">{cup === start ? '◎' : ''}</span><span className="at-cupface">⛩</span></button>)}</div>
    <div className="ag-row"><button className="ag-button" disabled={phase !== 'ready' || play.over} onClick={shuffleCups}>SHUFFLE THE VEILS</button></div>
    <Solve play={play} onSolve={quiet} hint={() => phase === 'choose' ? `The halo is not under “Veil ${(start + 1) % cups + 1}”.` : `The halo begins under “Veil ${start + 1}”. Keep your eye on it.`} />
  </>;
};

export const PLAY_GAMES = { rivers: Rivers, twins: Twins, tiers: Tiers, flock: Flock, mirrors: Mirrors, wheels: Wheels, souls: Souls, tangle: Tangle, balance: Balance, feathers: Feathers, court: Court, bread: Bread, whisper: Whisper, psalms: Psalms, seek: Seek, pairs: Pairs, veils: Veils };
