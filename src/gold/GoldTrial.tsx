import { useEffect, useMemo, useState } from 'react';
import { playSound } from '../audio';
import { GOLD_TEST, advanceTrial, endTrial, penaliseTrial, type Trial } from './goldStore';
import { RELICS, SEALS, SOURCE, alcovePuzzle, clueHolds, clueText, conduitPuzzle, conduitSolved, fedTiles, rotate, sigilSequence, vaultWord } from './trialPuzzles';

const NAMES = ['THE SIGILS', 'THE ALCOVES', 'THE CONDUITS', 'THE LAST LOCK'];
const SEAL_COLOURS = ['#b3261e', '#111111', '#e9e2d5', '#c9a227', '#2b5fb8'];
const RELIC_ICONS = ['♛', '†', '◉', '☾', '§'];

// Drawn as SVG with its own fill, so no page style can strip the colour.
const Seal = ({ colour, size = 26 }: { colour: number; size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: 'none', verticalAlign: 'middle' }}>
  <circle cx="12" cy="12" r="10" style={{ fill: colour < 0 ? 'none' : SEAL_COLOURS[colour], stroke: '#f2d675', strokeWidth: 2, strokeDasharray: colour < 0 ? '3 3' : undefined }} /></svg>;

// Puts a coloured seal beside every seal named in a clue.
const withSeals = (text: string) => text.split(/((?:Red|Black|White|Gold|Blue) seal)/i).map((part, i) => {
  const colour = SEALS.findIndex(s => `${s} seal`.toLowerCase() === part.toLowerCase());
  return colour < 0 ? part : <span key={i} style={{ whiteSpace: 'nowrap' }}><Seal colour={colour} size={14} /> {part}</span>;
});

function Sigils({ seed, onSolve }: { seed: number; onSolve: () => void }) {
  const [round, setRound] = useState(0);
  const seq = useMemo(() => sigilSequence(seed + round * 101), [seed, round]);
  const [lit, setLit] = useState(-1);
  const [phase, setPhase] = useState<'ready' | 'show' | 'input'>('ready');
  const [n, setN] = useState(0);
  const [msg, setMsg] = useState('Eight sigils will light one after another. Enter them in REVERSE order. A mistake costs 30 seconds and changes the sequence.');
  useEffect(() => {
    if (phase !== 'show') return;
    const timers = seq.flatMap((c, i) => [window.setTimeout(() => { setLit(c); playSound('tick'); }, 500 + i * 750), window.setTimeout(() => setLit(-1), 500 + i * 750 + 500)]);
    timers.push(window.setTimeout(() => setPhase('input'), 500 + seq.length * 750));
    return () => timers.forEach(window.clearTimeout);
  }, [phase, seq]);
  function tap(c: number) {
    if (phase !== 'input') return;
    if (c !== seq[seq.length - 1 - n]) { penaliseTrial(30); playSound('wrong'); setN(0); setRound(v => v + 1); setPhase('ready'); setMsg('Wrong sigil. 30 seconds lost. A new sequence is waiting.'); return; }
    playSound('tap'); setLit(c); window.setTimeout(() => setLit(-1), 160);
    if (n + 1 === seq.length) onSolve(); else setN(n + 1);
  }
  return <><p>{msg}</p><div className="gt-sigils">{Array.from({ length: 16 }, (_, i) => <button key={i} className={lit === i ? 'lit' : ''} onClick={() => tap(i)} aria-label={`Sigil ${i + 1}`}>✦</button>)}</div>
    {phase === 'ready' ? <button className="primary-button full" onClick={() => setPhase('show')}>SHOW THE SEQUENCE</button> : <p>{phase === 'show' ? 'WATCH…' : `REVERSE ORDER · ${n}/${seq.length}`}</p>}</>;
}

function Alcoves({ seed, onSolve }: { seed: number; onSolve: () => void }) {
  const puzzle = useMemo(() => alcovePuzzle(seed), [seed]);
  const [relics, setRelics] = useState<number[]>([-1, -1, -1, -1, -1]);
  const [seals, setSeals] = useState<number[]>([-1, -1, -1, -1, -1]);
  const [msg, setMsg] = useState('Tap each alcove to set its relic and its seal. Every relic and seal is used once. A wrong submission costs 60 seconds.');
  const cycle = (list: number[], i: number) => list.map((v, j) => j === i ? (v + 1) % 5 : v);
  const full = new Set(relics.filter(v => v >= 0)).size === 5 && new Set(seals.filter(v => v >= 0)).size === 5;
  function submit() {
    const pos = Array<number>(10).fill(-1);
    relics.forEach((v, slot) => { pos[v] = slot; }); seals.forEach((v, slot) => { pos[5 + v] = slot; });
    if (puzzle.clues.every(c => clueHolds(c, pos))) onSolve();
    else { penaliseTrial(60); playSound('wrong'); setMsg('The alcoves stay shut. 60 seconds lost.'); }
  }
  return <><p>{msg}</p><div className="gt-alcoves">{[0, 1, 2, 3, 4].map(i => <div key={i}><small>{i + 1}</small>
    <button onClick={() => setRelics(cycle(relics, i))}><b>{relics[i] < 0 ? '?' : RELIC_ICONS[relics[i]]}</b><span>{relics[i] < 0 ? 'RELIC' : RELICS[relics[i]]}</span></button>
    <button onClick={() => setSeals(cycle(seals, i))}><Seal colour={seals[i]} /><span>{seals[i] < 0 ? 'SEAL' : SEALS[seals[i]]}</span></button>
  </div>)}</div><div className="gt-legend">{SEALS.map((name, i) => <span key={name}><Seal colour={i} size={18} /> {name}</span>)}</div><ul className="gt-clues">{puzzle.clues.map((c, i) => <li key={i}>{withSeals(clueText(c))}</li>)}</ul>
    <button className="primary-button full" disabled={!full} onClick={submit}>{full ? 'OPEN THE ALCOVES' : 'PLACE ALL TEN, NO REPEATS'}</button></>;
}

function Conduits({ seed, onSolve }: { seed: number; onSolve: () => void }) {
  const [tiles, setTiles] = useState(() => conduitPuzzle(seed).start);
  const fed = fedTiles(tiles);
  function turn(i: number) { const next = tiles.map((m, j) => j === i ? rotate(m) : m); setTiles(next); playSound('clink'); if (conduitSolved(next)) window.setTimeout(onSolve, 700); }
  return <><p>Tap a tile to turn it. Feed gold from the centre into all 25 tiles, leaving no open ends.</p>
    <div className="gt-conduits">{tiles.map((m, i) => <button key={i} className={`${fed.has(i) ? 'fed' : ''} ${i === SOURCE ? 'source' : ''}`} onClick={() => turn(i)} aria-label={`Conduit ${i + 1}`}>
      <svg viewBox="0 0 40 40">{(m & 1) > 0 && <path d="M20 20V0" />}{(m & 2) > 0 && <path d="M20 20H40" />}{(m & 4) > 0 && <path d="M20 20V40" />}{(m & 8) > 0 && <path d="M20 20H0" />}<circle cx="20" cy="20" r={i === SOURCE ? 9 : 5} /></svg></button>)}</div>
    <p>{fed.size} / 25 FED</p></>;
}

function LastLock({ seed, onSolve }: { seed: number; onSolve: () => void }) {
  const v = useMemo(() => vaultWord(seed), [seed]);
  const [guess, setGuess] = useState('');
  const [msg, setMsg] = useState('');
  function submit() { if (guess.trim().toUpperCase() === v.word) onSolve(); else { penaliseTrial(60); playSound('wrong'); setMsg('The lock does not move. 60 seconds lost.'); } }
  return <><p>The three chambers each surrendered a fragment:</p><div className="gt-fragments">{v.fragments.map((f, i) => <div key={i}><small>CHAMBER {['I', 'II', 'III'][i]}</small><b>{f}</b></div>)}</div>
    <p className="gt-inscription">“Every letter walked forward as many places as the chamber that held it. Walk them home, then put all nine in order.”</p>
    <p>{v.riddle}</p><input value={guess} maxLength={9} autoCapitalize="characters" autoCorrect="off" onChange={e => setGuess(e.target.value)} placeholder="NINE LETTERS" />
    <button className="primary-button full" disabled={guess.trim().length !== 9} onClick={submit}>TURN THE LOCK</button><p aria-live="polite">{msg}</p></>;
}

export function GoldTrial({ trial }: { trial: Trial }) {
  const [now, setNow] = useState(Date.now());
  const [quit, setQuit] = useState(false);
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 500); return () => window.clearInterval(t); }, []);
  const left = Math.max(0, Math.ceil((trial.deadline - now) / 1000));
  const solve = () => { playSound('correct'); if (trial.stage >= 3) endTrial(true); else advanceTrial(); };
  const Chamber = [Sigils, Alcoves, Conduits, LastLock][trial.stage] ?? LastLock;
  return <div className="gt-screen" role="dialog" aria-modal="true" aria-label="The Gilded Vault">
    <header><span>CHAMBER {trial.stage + 1}/4</span><strong className={left <= 60 ? 'urgent' : ''}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</strong><button onClick={() => setQuit(true)}>ABANDON</button></header>
    <section>
      {left === 0 ? <><h2>THE VAULT SEALS</h2><p>Time is up. Your pieces are spent. Collect ten more to try again.</p><button className="primary-button full" onClick={() => endTrial(false)}>RETURN</button></>
        : quit ? <><h2>ABANDON?</h2><p>Your ten pieces will not be returned.</p><button className="primary-button full" onClick={() => endTrial(false)}>ABANDON THE VAULT</button><button className="subtle-button" onClick={() => setQuit(false)}>KEEP PLAYING</button></>
          : <><h2>{NAMES[trial.stage]}</h2><Chamber key={trial.stage} seed={trial.seed} onSolve={solve} />{GOLD_TEST && <button className="gt-skip" onClick={solve}>TEST ONLY: SKIP CHAMBER</button>}</>}
    </section></div>;
}
