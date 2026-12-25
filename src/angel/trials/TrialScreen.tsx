// One frame for every Angel trial: the Devil's trial markup, with the shared Angel lives, instructions and result.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { ArrowLeft } from 'lucide-react';
import { playSound } from '../../audio';
import { Avatar } from '../../art/ShowArt';
import { contestantNumber } from '../../art/show';
import { getAngel, isAngelTester, recordTrial, setChoirLives, subscribeAngel } from '../angelStore';
import { Choir, STARTING_LIVES } from '../Choir';
import { ANGEL_TRIALS, type TrialId } from './catalogue';
import { GAMES } from './Games';
import '../angel.css';
import '../angel-theme.css';
import './trials.css';

const newSeed = () => Math.floor(Math.random() * 1e9);
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

type Props = { id: TrialId; variant: number; skin: number; secondsLeft: number; onBack: () => void; onNext: (id: TrialId) => void };

export function AngelTrial({ id, variant, skin, secondsLeft, onBack, onNext }: Props) {
  const index = ANGEL_TRIALS.findIndex(t => t.id === id), info = ANGEL_TRIALS[index], next = ANGEL_TRIALS[index + 1];
  const lives = useSyncExternalStore(subscribeAngel, () => getAngel().choirLives);
  const [seed, setSeed] = useState(newSeed);
  const [won, setWon] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const [effect, setEffect] = useState<'loss' | 'gain' | null>(null);
  useEffect(() => { document.getElementById('root')?.scrollTo(0, 0); }, []);
  // The Choir runs its own lives and animations; the other trials share this.
  const own = id !== 'choir';
  useEffect(() => {
    if (!own || !effect) return;
    const timer = window.setTimeout(() => {
      if (effect === 'gain' || getAngel().choirLives > 0) { setEffect(null); return; }
      setSeed(newSeed()); setChoirLives(STARTING_LIVES); setEffect('gain'); playSound('clink');
      setMsg('A fresh puzzle. Your five lives have been restored.');
    }, effect === 'gain' ? 2100 : getAngel().choirLives > 0 ? 1500 : 2200);
    return () => window.clearTimeout(timer);
  }, [own, effect]);
  useEffect(() => { if (own && getAngel().choirLives === 0) setChoirLives(STARTING_LIVES); }, [own]);
  const lose = () => {
    const left = Math.max(0, getAngel().choirLives - 1);
    setChoirLives(left); setEffect('loss'); playSound('wrong'); playSound('life-lost');
    setMsg(left ? 'Not that way. One life lost.' : 'No lives remain. A fresh puzzle is coming.');
  };
  const win = () => {
    const stars = Math.min(STARTING_LIVES, getAngel().choirLives);
    setWon(stars); recordTrial(id, stars); playSound('win'); setMsg('The trial is complete.');
  };
  const Game = own ? GAMES[id] : null;
  return <main className="game-shell angel-theme"><header className="game-topbar"><button className="back-button" onClick={onBack} title="Return to campaign"><ArrowLeft size={17} /> CAMPAIGN</button><span className="game-wordmark"><span className="game-wordmark-title">THE ANGEL’S <b>PLAN</b></span><small className="game-solo">SOLO</small><i>TRIAL {String(index + 1).padStart(2, '0')}</i></span><div className="game-top-actions"><span className="angel-trial-top-spacer" aria-hidden="true" /></div></header>
    <div className="game-content"><div className="player-badge"><Avatar variant={variant} skin={skin} halo title="You" /><span>YOU · {contestantNumber(variant, skin)}</span></div><div className="game-kicker">CAMPAIGN {clock(secondsLeft)} <span>•</span> {info.skill.toUpperCase()}</div><h1>{info.name}</h1>
      <div className="game-panel">
        <ul className="at-how">{info.how.map(line => <li key={line}>{line}</li>)}</ul>
        {Game ? <>
          <div className="ag-lives" aria-label={`${lives} lives`}>{Array.from({ length: STARTING_LIVES }, (_, i) => <span key={i} className={i < lives ? 'on' : ''}>♥</span>)}<b className="ag-lives-count">{lives}</b><small>LIVES</small></div>
          <p aria-live="polite">{msg}</p>
          {won !== null && <><p className="ag-stars">{'★'.repeat(won)}{'☆'.repeat(STARTING_LIVES - won)}</p>{next && <button className="ag-button" onClick={() => onNext(next.id)}>NEXT TRIAL</button>} <button className="ag-ghost" onClick={onBack}>RETURN</button></>}
          <Game key={seed} seed={seed} over={won !== null || lives === 0} tester={isAngelTester()} lose={lose} win={win} />
        </> : <Choir onBack={onBack} onNext={next && (() => onNext(next.id))} />}
      </div>
    </div>
    {own && effect === 'loss' && <div className="ag-life-change-overlay ag-life-loss" role="status" aria-live="assertive"><div className="ag-life-change-card"><span>THE ANGEL’S PLAN · LIFE LOST</span><strong>−1 LIFE</strong><div className="ag-heart-burst" aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <span key={i}>♥</span>)}</div><b>{lives} LIVES REMAINING</b><small>{lives ? 'STEADY YOURSELF. THE PUZZLE CONTINUES.' : 'THE SKY IS BEING RENEWED.'}</small></div></div>}
    {own && effect === 'gain' && <div className="ag-life-change-overlay ag-life-gain" role="status" aria-live="polite"><div className="ag-life-change-card"><span>THE ANGEL’S PLAN · NEW BEGINNING</span><strong>+5 LIVES</strong><div className="ag-heart-burst" aria-hidden="true">{'♥'.repeat(5)}</div><b>FRESH PUZZLE · FIVE LIVES RESTORED</b><small>A NEW SKY AWAITS.</small></div></div>}
  </main>;
}
