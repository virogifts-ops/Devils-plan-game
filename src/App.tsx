import { useState } from 'react';
import { ArrowLeft, ArrowRight, Brain, Check, ChevronRight, Clock3, Lightbulb, LockKeyhole, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { chapters, levels } from './data/levels';
import { fragmentsOfMemory } from './games/fragments-of-memory';
import { secretCode } from './games/secret-code';
import { colorLink } from './games/color-link';

type GameId = 'fragments-of-memory' | 'secret-code' | 'color-link';

export default function App() {
  const [activeLevel, setActiveLevel] = useState<number | null>(null);
  const [completed, setCompleted] = useState<number[]>(() => JSON.parse(localStorage.getItem('devils-plan-completed') || '[]'));
  const [showIntro, setShowIntro] = useState(true);
  const current = levels.find(level => level.id === activeLevel);
  const playableLevels = levels.filter(level => level.status === 'playable');

  function finishLevel(id: number) {
    const next = [...new Set([...completed, id])];
    setCompleted(next);
    localStorage.setItem('devils-plan-completed', JSON.stringify(next));
  }

  if (activeLevel && current) {
    return <GameView level={current} onBack={() => setActiveLevel(null)} onComplete={() => finishLevel(current.id)} />;
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark">DP<span>•</span></div>
        <div className="topbar-label">THE DEVIL'S PLAN <i>/</i> SOLO</div>
        <button className="icon-button" aria-label="Statistics"><Trophy size={18} /></button>
      </header>
      <section className="hero">
        <div className="eyebrow"><span className="eyebrow-line" /> THE MIND IS THE ONLY WEAPON <span className="eyebrow-line" /></div>
        <h1>WELCOME TO<br /><em>THE GAME.</em></h1>
        <p>Fifty trials. One mind. No one to save you.</p>
        <div className="hero-rule"><span>SEASON ONE</span><span>50 LEVELS</span><span>5 CHAPTERS</span></div>
      </section>
      <section className="campaign">
        <div className="section-heading">
          <div><div className="eyebrow left">YOUR CAMPAIGN</div><h2>The Trials</h2></div>
          <div className="completion"><strong>{completed.length}</strong><span> / 50<br />CLEARED</span></div>
        </div>
        {chapters.map(chapter => (
          <section className="chapter" key={chapter.id}>
            <div className="chapter-head">
              <div className="chapter-number">0{chapter.id}</div>
              <div><h3>{chapter.name}</h3><p>{chapter.subtitle}</p></div>
              <div className="chapter-progress">{levels.filter(l => l.chapter === chapter.id && completed.includes(l.id)).length}/{levels.filter(l => l.chapter === chapter.id).length}</div>
            </div>
            {chapter.id === 1 ? <div className="level-grid">{levels.filter(l => l.chapter === 1).map(level => {
              const done = completed.includes(level.id);
              const playable = level.status === 'playable';
              const playableIndex = playableLevels.findIndex(item => item.id === level.id);
              const open = playable && (playableIndex === 0 || completed.includes(playableLevels[playableIndex - 1]?.id ?? -1));
              return <button key={level.id} className={`level-card ${done ? 'done' : ''} ${!open || !playable ? 'muted' : ''}`} disabled={!open || !playable} onClick={() => setActiveLevel(level.id)}>
                <span className="level-top"><span>LEVEL {String(level.id).padStart(2, '0')}</span>{done ? <Check size={14} /> : !playable ? <LockKeyhole size={13} /> : <ChevronRight size={15} />}</span>
                <strong>{level.name}</strong><span className="level-meta">{level.skill.toUpperCase()} <i>·</i> {level.difficulty}/10</span>
                <span className="level-bottom">{done ? 'CLEARED' : playable ? 'ENTER TRIAL' : 'COMING SOON'}</span>
              </button>;
            })}</div> : <div className="future-chapter"><LockKeyhole size={16} /><span>Chapter unlocks after the previous trial set is complete.</span></div>}
          </section>
        ))}
      </section>
      <footer className="footer"><span>THINK CLEARLY. TRUST NO ONE.</span><span>AN UNOFFICIAL FAN PROJECT</span></footer>
      {showIntro && <div className="intro-overlay"><div className="intro-panel"><div className="intro-symbol">♟</div><div className="eyebrow">A TEST OF INTELLIGENCE</div><h2>THE DEVIL'S<br /><em>PLAN.</em></h2><p>A solo campaign of memory, deduction and strategy. Every puzzle has a solution. Not every solution is obvious.</p><button className="primary-button" onClick={() => setShowIntro(false)}>ENTER THE GAME <ArrowRight size={16} /></button><span className="intro-foot">YOUR PROGRESS IS SAVED ON THIS DEVICE</span></div></div>}
    </main>
  );
}

function GameView({ level, onBack, onComplete }: { level: typeof levels[number]; onBack: () => void; onComplete: () => void }) {
  const [hints, setHints] = useState(0);
  const [notice, setNotice] = useState('');
  const [memorySeed, setMemorySeed] = useState(0);
  const [memory, setMemory] = useState(() => fragmentsOfMemory.generate(level.seed, { size: level.id === 10 ? 5 : 4, previewMs: 5000 }));
  const [memoryStarted, setMemoryStarted] = useState(false);
  const [selectedCell, setSelectedCell] = useState<number | null>(null);
  const [code, setCode] = useState(() => secretCode.generate(level.seed, { length: 3, maxGuesses: 8 }));
  const [draft, setDraft] = useState<number[]>([]);
  const [link, setLink] = useState(() => colorLink.generate(level.seed, { size: 4 }));
  const [pathDraft, setPathDraft] = useState<number[]>([]);
  const gameId = level.gameId as GameId;
  const isMemory = gameId === 'fragments-of-memory';
  const isCode = gameId === 'secret-code';
  const isLink = gameId === 'color-link';
  const won = isMemory ? fragmentsOfMemory.isWon(memory) : isCode ? secretCode.isWon(code) : colorLink.isWon(link);

  function restart() {
    setMemorySeed(v => v + 1);
    setMemory(fragmentsOfMemory.generate(level.seed + memorySeed + 1, { size: level.id === 10 ? 5 : 4, previewMs: 5000 }));
    setMemoryStarted(false);
    setSelectedCell(null);
    setCode(secretCode.generate(level.seed, { length: 3, maxGuesses: 8 }));
    setDraft([]);
    setLink(colorLink.generate(level.seed, { size: 4 }));
    setPathDraft([]);
    setNotice('');
  }
  function askHint() {
    setHints(v => v + 1);
    const hint = isMemory ? fragmentsOfMemory.hint(memory, 1) : isCode ? secretCode.hint(code, 1) : colorLink.hint(link, 1);
    setNotice(hint.text || 'Study the board carefully.');
  }
  function complete() {
    if (won) { onComplete(); setNotice('Trial cleared. Your next level is waiting.'); }
  }
  return <main className="game-shell">
    <header className="game-topbar"><button className="back-button" onClick={onBack}><ArrowLeft size={17} /> CAMPAIGN</button><span>THE DEVIL'S PLAN <i>/</i> TRIAL {String(level.id).padStart(2, '0')}</span><button className="icon-button" onClick={restart} aria-label="Restart"><RotateCcw size={17} /></button></header>
    <div className="game-content">
      <div className="game-kicker">CHAPTER 01 <span>•</span> {level.skill.toUpperCase()}</div>
      <h1>{level.name}</h1>
      <div className="game-subline"><span>DIFFICULTY {level.difficulty}/10</span><span><Clock3 size={13} /> {Math.round((level.timeLimitSec || 180) / 60)} MIN</span></div>
      <div className="game-panel">
        {isMemory && <><div className="panel-intro"><Brain size={18} /><span>MEMORISE THE PATTERN. THEN REBUILD IT.</span></div><div className="memory-grid" style={{ gridTemplateColumns: `repeat(${memory.size}, 1fr)` }}>{memory.target.map((tile, i) => { const placed = memory.placements[i]; return <button key={i} className={`memory-tile ${memoryStarted ? (placed === null ? 'empty-tile' : `tone-${placed}`) : `tone-${tile}`} ${selectedCell === i ? 'selected-tile' : ''}`} onClick={() => { if (memoryStarted) setSelectedCell(i); }} aria-label={`Memory position ${i + 1}`}>{memoryStarted && placed === null ? '＋' : ''}</button>; })}</div>{memoryStarted && <div className="fragment-palette">{[0,1,2,3,4,5].map(fragment => <button key={fragment} className={`palette-tile tone-${fragment}`} aria-label={`Choose fragment colour ${fragment + 1}`} onClick={() => { if (selectedCell !== null) { setMemory(fragmentsOfMemory.reduce(memory, { type: 'PLACE', cell: selectedCell, fragment })); setSelectedCell(null); } }} />)}</div>}<p className="instruction">{memoryStarted ? (selectedCell === null ? 'Select a position, then choose the fragment colour to place there.' : 'Now choose the fragment colour for this position.') : 'Study the pattern. When you are ready, the board will be hidden and you must rebuild it.'}</p>{memoryStarted && <div className="memory-progress">{Math.round(fragmentsOfMemory.progress(memory) * 100)}% MATCHED</div>}<button className="primary-button full" onClick={() => { if (!memoryStarted) { setMemory(fragmentsOfMemory.reduce(memory, { type: 'START', now: Date.now() })); setMemoryStarted(true); } else { setMemory(fragmentsOfMemory.reduce(memory, { type: 'CHECK' })); } }}>{memoryStarted ? 'CHECK MY BOARD' : 'I’M READY'}</button></>}
        {isCode && <><div className="panel-intro"><Brain size={18} /><span>CRACK THE THREE-DIGIT CODE. NO REPEATS.</span></div><div className="code-slots">{[0,1,2].map(i => <button key={i} className="code-slot" onClick={() => setDraft(d => d.length === i ? d.slice(0, -1) : d)}>{draft[i] === undefined ? '—' : draft[i]}</button>)}</div><div className="digit-pad">{[0,1,2,3,4,5].map(d => <button key={d} disabled={draft.includes(d) || draft.length >= 3} onClick={() => setDraft(v => [...v, d])}>{d}</button>)}</div><button className="primary-button full" disabled={draft.length !== 3 || code.phase !== 'play'} onClick={() => { setCode(secretCode.reduce(code, { type: 'GUESS', digits: draft })); setDraft([]); }}>SUBMIT GUESS</button><div className="guess-history">{code.guesses.map((g, i) => <div className="guess-row" key={i}><span>{g.digits.join(' · ')}</span><span>{g.exact} EXACT</span><span>{g.misplaced} MISPLACED</span></div>)}</div><p className="instruction">{code.phase === 'lost' ? 'The code escaped you. Restart to try again.' : 'Exact = right digit, right place. Misplaced = right digit, wrong place.'}</p></>}
        {isLink && <><div className="panel-intro"><Sparkles size={18} /><span>CONNECT EACH PAIR WITHOUT CROSSING.</span></div><div className="link-board" style={{ gridTemplateColumns: `repeat(${link.size}, 1fr)` }}>{Array.from({ length: link.size * link.size }, (_, cell) => { const pairIndex = link.pairs.findIndex(pair => pair.includes(cell)); const pathIndex = link.paths.findIndex(path => path?.includes(cell)); return <button key={cell} className={`link-cell ${pairIndex >= 0 ? `pair-${pairIndex}` : ''} ${pathIndex >= 0 ? `pair-${pathIndex}` : ''}`} onClick={() => setPathDraft(v => [...v, cell])}>{pairIndex >= 0 ? '●' : pathIndex >= 0 ? '•' : ''}</button>; })}</div><div className="pair-list">{link.pairs.map((pair, i) => <button key={i} className={`pair-choice pair-text-${i}`} onClick={() => { const path = pathDraft.length ? pathDraft : [pair[0], pair[1]]; setLink(colorLink.reduce(link, { type: 'SET_PATH', pair: i, cells: path })); setPathDraft([]); }}>PAIR {i + 1} · {pair[0] + 1} → {pair[1] + 1}</button>)}</div><p className="instruction">Select cells in order to sketch a path, then choose its matching pair. Paths must be orthogonal and cannot overlap.</p></>}
      </div>
      {notice && <div className="notice"><Lightbulb size={16} />{notice}</div>}
      {won && <div className="win-panel"><Trophy size={25} /><div><strong>TRIAL CLEARED</strong><span>Your mind is sharper than the room.</span></div><button className="primary-button" onClick={complete}>CONTINUE <ArrowRight size={15} /></button></div>}
      <div className="game-actions"><button className="subtle-button" onClick={askHint}><Lightbulb size={15} /> HINT <span>{hints} USED</span></button><button className="subtle-button" onClick={restart}><RotateCcw size={15} /> RESTART</button></div>
    </div>
  </main>;
}