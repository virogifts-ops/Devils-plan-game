import { useEffect, useMemo, useState } from 'react';
import { playSound } from '../audio';
import { sigilSequence } from '../gold/trialPuzzles';

type HintRef = { current: ((tier: 1 | 2 | 3) => string) | null };
export const SIGIL_ROUNDS = [5, 7, 9];
export const MAX_SIGIL_MISTAKES = 3;

export function SigilSequenceGame({ seed, onWin, onLose, hintRef }: { seed: number; onWin: () => void; onLose?: () => void; hintRef?: HintRef }) {
  const [round, setRound] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const length = SIGIL_ROUNDS[round];
  const seq = useMemo(() => sigilSequence(seed + round * 101 + mistakes * 7, length), [seed, round, mistakes, length]);
  const [lit, setLit] = useState(-1);
  const [phase, setPhase] = useState<'ready' | 'show' | 'input' | 'done'>('ready');
  const [n, setN] = useState(0);
  const [msg, setMsg] = useState('Watch the sigils light up, then tap them in REVERSE order.');

  useEffect(() => {
    if (phase !== 'show') return;
    const timers = seq.flatMap((c, i) => [window.setTimeout(() => { setLit(c); playSound('tick'); }, 500 + i * 700), window.setTimeout(() => setLit(-1), 500 + i * 700 + 450)]);
    timers.push(window.setTimeout(() => setPhase('input'), 500 + seq.length * 700));
    return () => timers.forEach(window.clearTimeout);
  }, [phase, seq]);

  if (hintRef) {
    const where = (c: number) => `row ${Math.floor(c / 4) + 1}, column ${(c % 4) + 1}`;
    hintRef.current = tier => {
      const next = seq[seq.length - 1 - n];
      if (tier === 1) return `The next sigil you need is in row ${Math.floor(next / 4) + 1}.`;
      if (tier === 2 || n + 1 >= seq.length) return `The next sigil you need is at ${where(next)}.`;
      return `Your next two sigils: ${where(next)}, then ${where(seq[seq.length - 2 - n])}.`;
    };
  }

  function tap(c: number) {
    if (phase !== 'input') return;
    if (c !== seq[seq.length - 1 - n]) {
      const total = mistakes + 1;
      playSound('wrong'); setMistakes(total); setN(0);
      if (total >= MAX_SIGIL_MISTAKES) { setPhase('done'); setMsg('Three wrong sigils. The sequence is lost.'); onLose?.(); return; }
      setPhase('ready'); setMsg('Wrong sigil. A new sequence is waiting.'); return;
    }
    playSound('tap'); setLit(c); window.setTimeout(() => setLit(-1), 160);
    if (n + 1 < seq.length) { setN(n + 1); return; }
    setN(0);
    if (round + 1 >= SIGIL_ROUNDS.length) { setPhase('done'); setMsg('All three sequences recalled.'); onWin(); return; }
    setRound(round + 1); setPhase('ready'); setMsg('Correct. The next sequence is longer.');
  }

  return <div style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center' }}>
    <p className="instruction">{msg}</p>
    <p className="instruction">ROUND {round + 1}/3 · {length} SIGILS · MISTAKES {mistakes}/{MAX_SIGIL_MISTAKES}</p>
    <div className="gt-sigils">{Array.from({ length: 16 }, (_, i) => <button key={i} className={lit === i ? 'lit' : ''} onClick={() => tap(i)} aria-label={`Sigil ${i + 1}`}>✦</button>)}</div>
    {phase === 'ready' ? <button className="primary-button full" onClick={() => setPhase('show')}>SHOW THE SEQUENCE</button> : <p className="instruction">{phase === 'show' ? 'WATCH…' : phase === 'input' ? `REVERSE ORDER · ${n}/${seq.length}` : ''}</p>}
  </div>;
}
