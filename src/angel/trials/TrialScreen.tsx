// One screen for every Angel trial, built from the same parts and class names as the Devil's trial screen.
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Clock3, Lightbulb, RotateCcw, Skull, Sparkles, Trophy } from 'lucide-react';
import { playSound } from '../../audio';
import { Avatar } from '../../art/ShowArt';
import { contestantNumber } from '../../art/show';
import { CAMPAIGN_TIME_SEC } from '../../engine/campaign-clock';
import { offersFreeHint } from '../../engine/assist';
import { angelFail, angelRestart, spendAngelFreeHint, angelRestarts, getAngel, jailAngel, isAngelTester, recordTrial, setChoirLives, subscribeAngel } from '../angelStore';
import { curseCost, curseStrike } from '../../curse/curseStore';
import { ANGEL_TRIALS, PER_HEAVEN, type TrialId } from './catalogue';
import { GAMES, type Moves } from './Games';
import '../angel.css';
import '../angel-theme.css';
import './trials.css';

const MAX_STARS = 5;
const newSeed = () => Math.floor(Math.random() * 1e9);
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

type Props = { id: TrialId; variant: number; skin: number; secondsLeft: number; onBack: () => void; onNext: (id: TrialId) => void };
type Ask = 'hint' | 'restart' | 'auto' | null;

export function AngelTrial({ id, variant, skin, secondsLeft, onBack, onNext }: Props) {
  const index = ANGEL_TRIALS.findIndex(t => t.id === id), info = ANGEL_TRIALS[index], next = ANGEL_TRIALS[index + 1];
  const level = String(index + 1).padStart(2, '0'), chapter = `0${Math.floor(index / PER_HEAVEN) + 1}`;
  const lives = useSyncExternalStore(subscribeAngel, () => getAngel().choirLives);
  const [seed, setSeed] = useState(newSeed);
  const [won, setWon] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const [effect, setEffect] = useState<'loss' | null>(null);
  const [briefing, setBriefing] = useState(true);
  const [ask, setAsk] = useState<Ask>(null);
  const [hints, setHints] = useState(0);
  const [restarts, setRestarts] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const moves = useRef<Moves | null>(null);
  const spent = useRef(0); // lives this trial has cost, which is what its stars are marked down by
  const over = won !== null;
  const Game = GAMES[id];

  useEffect(() => { document.getElementById('root')?.scrollTo(0, 0); }, []);
  useEffect(() => {
    if (over || briefing || ask) return;
    const timer = window.setInterval(() => { if (document.visibilityState !== 'hidden') setElapsed(e => e + 1); }, 1000);
    return () => window.clearInterval(timer);
  }, [over, briefing, ask]);
  useEffect(() => {
    if (!effect) return;
    const timer = window.setTimeout(() => {
      setEffect(null);
      if (getAngel().choirLives === 0) onBack(); // the last life: the game over screen takes it from here
    }, getAngel().choirLives > 0 ? 1500 : 2200);
    return () => window.clearTimeout(timer);
  }, [effect]);

  /** Takes lives and plays the loss beat. */
  const spend = (amount: number, marks = amount) => {
    spent.current += marks;
    setChoirLives(Math.max(0, getAngel().choirLives - amount));
    setEffect('loss'); playSound('life-lost');
  };
  const lose = () => {
    const cost = curseCost();
    playSound('wrong'); spend(cost, 1); curseStrike();
    setNotice(getAngel().choirLives ? `Not that way. ${cost > 1 ? 'Two lives' : 'One life'} lost.` : 'No lives remain.');
    if (angelFail(id)) onBack(); // the fifth failure: off to prison
  };
  const finish = (stars: number) => { setWon(stars); setNotice(''); recordTrial(id, stars); playSound('win'); };
  const win = () => finish(Math.max(1, MAX_STARS - spent.current));
  /** A board's own START AGAIN button: costs a life and counts as a restart. */
  const again = () => { playSound('wrong'); spend(curseCost(), 1); curseStrike(); if (angelRestart(id)) onBack(); };
  const restart = () => { if (angelRestart(id)) { onBack(); return; } setSeed(newSeed()); setElapsed(0); setHints(0); setWon(null); setNotice(''); };
  const askRestart = () => { if (restarts < 2) { setRestarts(restarts + 1); restart(); } else setAsk('restart'); };
  const freeHint = offersFreeHint(getAngel().fails[id] || 0, !!getAngel().freeHints?.includes(id));
  const confirm = () => {
    const what = ask; setAsk(null);
    if (what === 'hint') { setNotice(`HINT · ${moves.current?.hint() ?? ''}`); setHints(hints + 1); if (freeHint) spendAngelFreeHint(id); else spend(1); playSound('hint'); }
    if (what === 'restart') { spend(1); restart(); } // counts even when it spends the last life
    if (what === 'auto') { moves.current?.solve(); spend(5); finish(0); }
  };
  const offer = (kind: Exclude<Ask, null>, icon: ReactNode, eyebrow: string, title: [string, string], body: ReactNode, cost: number, label: string, needs: number) =>
    ask === kind && <div className="intro-overlay hint-confirm-overlay" role="dialog" aria-modal="true" aria-labelledby="angel-offer-title"><section className="intro-panel hint-confirm-panel"><div className="hint-confirm-icon">{icon}</div><div className="eyebrow">THE ANGEL’S PLAN — SOLO · {eyebrow}</div><h2 id="angel-offer-title">{title[0]}<br /><em>{title[1]}</em></h2><p>{body}</p><div className="hint-cost-line"><span>YOUR LIVES</span><strong>♥ {lives}</strong><span>COST</span><strong>{cost ? `−${cost}` : 0}</strong></div>{lives < needs && <p className="hint-no-lives">You need at least {needs} lives for this.</p>}<button className="primary-button full" disabled={lives < needs} onClick={confirm}>{label}</button><button className="subtle-button" onClick={() => setAsk(null)}>CANCEL</button></section></div>;

  return <main className="game-shell angel-theme"><header className="game-topbar"><button className="back-button" onClick={onBack} title="Return to campaign" aria-label="Return to campaign"><ArrowLeft size={25} strokeWidth={3} /></button><span className="game-wordmark level-number-only" aria-label={`Trial ${Number(level)}`}>Trial {Number(level)}</span><div className="game-top-actions"><button className="instruction-open-button" onClick={() => setBriefing(true)} aria-label="Open instructions" title="Instructions">INSTRUCTIONS</button><button className="reset-game-button" onClick={askRestart} aria-label={`Restart trial. ${Math.max(0, 2 - restarts)} free restarts remaining`} title={`${Math.max(0, 2 - restarts)} free restarts remaining`}><RotateCcw size={16}/><span>RESTART LVL</span></button></div></header>
    <div className="game-content"><div className="player-badge"><Avatar own variant={variant} skin={skin} halo title="You" /><span>YOU · {contestantNumber(variant, skin)}</span></div><div className="game-kicker">CHAPTER {chapter} <span>•</span> {info.skill.toUpperCase()}</div><h1>{info.name}</h1>
      <div className="game-subline"><span className="game-lives"><b>♥ {lives}</b> {lives===1?'LAST LIFE':'LIVES'}</span><span>DIFFICULTY {info.difficulty}/10</span><span className={`total-clock ${secondsLeft<=300?'hurry':''}`}><Clock3 size={13} /> TOTAL {clock(secondsLeft)}</span><span>{clock(elapsed)}</span><span className="failure-counter">FAILED {getAngel().fails[id] || 0}/5 · RESTARTS {angelRestarts(id)}/5</span></div><div className="timer-track"><div className="timer-fill" style={{ width: `${Math.min(100, (CAMPAIGN_TIME_SEC - secondsLeft) / CAMPAIGN_TIME_SEC * 100)}%` }} /></div>
      <div className={`game-panel ${over ? 'game-won' : ''}`}>
        <div className="panel-intro"><Sparkles size={18} /><span>{info.banner}</span></div>
        <Game key={seed} seed={seed} over={over || lives === 0} paused={briefing || !!ask} tester={isAngelTester()} lose={lose} again={again} win={win} moves={moves} />
        <p className="instruction">{info.tip}</p>
      </div>
      {freeHint && !over && <div className="notice"><Lightbulb size={16} />Your next hint is free.</div>}
      {notice && !over && <div className={`notice ${notice.startsWith('HINT ·') ? 'hint-notice' : ''}`} aria-live="polite"><Lightbulb size={16} />{notice}</div>}
      <div className="game-actions"><button className="subtle-button" onClick={() => setAsk('hint')} disabled={over}><Lightbulb size={15} /> HINT <span>{freeHint ? 'FREE' : `1 LIFE · ${hints} USED`}</span></button><button className="subtle-button" onClick={() => setAsk('auto')} disabled={lives < 6 || over}> <Sparkles size={15} /> AUTO-CLEAR <span>5 LIVES</span></button></div>
      {isAngelTester() && <button className="ag-ghost" onClick={() => { jailAngel(); onBack(); }}>TEST ONLY: GO TO PRISON</button>}
    </div>
    {won !== null && !effect && <div className="trial-cleared-overlay" role="dialog" aria-modal="true" aria-labelledby="trial-cleared-title"><section className="trial-cleared-popup"><div className="trial-cleared-emblem"><Trophy size={28} /></div><div className="cleared-stamp" aria-hidden="true">CLEARED</div><Avatar own className="trial-cleared-avatar" variant={variant} skin={skin} halo /><div className="trial-cleared-kicker">THE ANGEL’S PLAN — SOLO · LEVEL {level}</div><h2 id="trial-cleared-title">TRIAL<br /><em>CLEARED.</em></h2><p>{won ? 'Your result has been saved.' : 'Auto-cleared with 0 stars.'}</p><div className="trial-cleared-rule ag-stars">{'★'.repeat(won)}{'☆'.repeat(MAX_STARS - won)}</div><button className="primary-button trial-cleared-continue" onClick={() => next ? onNext(next.id) : onBack()}>CONTINUE <ArrowRight size={16} /></button><button className="subtle-button" onClick={onBack}>RETURN TO CAMPAIGN</button></section></div>}
    {offer('hint', <Lightbulb size={28} />, 'HINT REQUEST', [freeHint ? 'FREE' : 'BUY A', 'HINT?'], freeHint ? <>This one has been tough, so this hint is <strong>free</strong>. It points to one correct next move.</> : <>This hint will cost <strong>1 life</strong>. It points to one correct next move.</>, freeHint ? 0 : 1, freeHint ? 'USE FREE HINT' : 'USE 1 LIFE FOR HINT', freeHint ? 0 : 2)}
    {offer('restart', <RotateCcw size={27} />, 'RESTART', ['ONE MORE', 'CHANCE?'], <>You’ve used your 2 free restarts for this trial. Restarting again will cost <strong>1 life</strong>.{angelRestarts(id) === 4 && <> <strong>This is your fifth restart of this trial, and it will send you to prison.</strong></>}</>, 1, 'USE 1 LIFE TO RESTART', 2)}
    {offer('auto', <Skull size={28} />, 'FINAL OFFER', ['SACRIFICE', 'FIVE LIVES?'], <>Give up <strong>5 lives</strong> to complete this trial automatically. You’ll receive <strong>0 stars</strong> for it.</>, 5, 'SACRIFICE 5 LIVES', 6)}
    {briefing && <div className="briefing-overlay" role="dialog" aria-modal="true" aria-labelledby="briefing-title"><section className="briefing-panel"><div className="briefing-topline"><span>THE ANGEL’S PLAN — SOLO</span><span>OFFICIAL TRIAL BRIEFING</span></div><div className="briefing-emblem">♟</div><div className="briefing-eyebrow">LEVEL {level} · CHAPTER {chapter}</div><h2 id="briefing-title">INSTRUCTIONS</h2><h3>{info.name}</h3><div className="briefing-objective"><span>OBJECTIVE</span><p>{info.objective}</p></div><div className="briefing-control"><span>WHAT TO PRESS</span><p>{info.controls}</p></div><div className="briefing-sections"><article className="briefing-section"><h4>HOW TO PLAY</h4><ol>{info.steps.map(step => <li key={step}>{step}</li>)}</ol></article></div><div className="briefing-win"><strong>TO CLEAR THIS TRIAL</strong><p>{info.win}</p><small>{info.mistakes}</small></div><div className="briefing-footer"><div className="briefing-countdown">READ AT YOUR PACE · BEGIN WHEN READY</div><button className="primary-button" onClick={() => setBriefing(false)}>BEGIN TRIAL <ArrowRight size={15} /></button></div></section></div>}
    {effect === 'loss' && <div className="ag-life-change-overlay ag-life-loss" role="status" aria-live="assertive"><div className="ag-life-change-card"><span>THE ANGEL’S PLAN · LIFE SPENT</span><strong>{lives ? (curseCost() > 1 ? '2 LIVES LOST' : 'LIFE LOST') : 'NO LIVES'}</strong><div className="ag-heart-burst" aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <span key={i}>♥</span>)}</div><b>{lives} LIVES REMAINING</b><small>{lives ? 'STEADY YOURSELF. THE PUZZLE CONTINUES.' : 'THE LIGHT HAS GONE OUT.'}</small></div></div>}
  </main>;
}
