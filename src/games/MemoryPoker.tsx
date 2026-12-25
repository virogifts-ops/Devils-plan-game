import { useEffect, useState } from 'react';

type Card = { rank: number; suit: string; id: string };
type Hand = { rank: number; tie: number[]; label: string };
const SUITS = ['♠', '♥', '♦', '♣'];
const LETTERS = 'ABCDEFGHIJKLMNOP'.split('');
const rankName = (n: number) => n === 14 ? 'A' : n === 13 ? 'K' : n === 12 ? 'Q' : n === 11 ? 'J' : String(n);
const makeDeck = (): Card[] => SUITS.flatMap(suit => Array.from({ length: 13 }, (_, i) => ({ rank: i + 2, suit, id: `${i + 2}-${suit}` })));
const shuffle = <T,>(items: T[]): T[] => { const a = [...items]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const choose = (cards: Card[]): [Card, Card][] => { const out: [Card, Card][] = []; for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) out.push([cards[i], cards[j]]); return out; };
const straightHigh = (ranks: number[]) => { const u = [...new Set(ranks)].sort((a, b) => b - a); if (u.includes(14)) u.push(1); for (let i = 0; i <= u.length - 5; i++) if (u[i] - u[i + 4] === 4 && new Set(u.slice(i, i + 5)).size === 5) return u[i]; return 0; };
const evaluate = (cards: Card[]): Hand => {
  const ranks = cards.map(c => c.rank).sort((a, b) => b - a);
  const counts = new Map<number, number>(); ranks.forEach(r => counts.set(r, (counts.get(r) || 0) + 1));
  const groups = [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0]);
  const flush = cards.every(c => c.suit === cards[0].suit);
  const straight = straightHigh(ranks);
  if (flush && straight) return { rank: 8, tie: [straight], label: straight === 14 ? 'ROYAL FLUSH' : 'STRAIGHT FLUSH' };
  if (groups[0][1] === 4) return { rank: 7, tie: [groups[0][0], groups[1][0]], label: 'FOUR OF A KIND' };
  if (groups[0][1] === 3 && groups[1]?.[1] === 2) return { rank: 6, tie: [groups[0][0], groups[1][0]], label: 'FULL HOUSE' };
  if (flush) return { rank: 5, tie: ranks, label: 'FLUSH' };
  if (straight) return { rank: 4, tie: [straight], label: 'STRAIGHT' };
  if (groups[0][1] === 3) return { rank: 3, tie: [groups[0][0], ...groups.slice(1).map(g => g[0]).sort((a,b)=>b-a)], label: 'THREE OF A KIND' };
  if (groups[0][1] === 2 && groups[1]?.[1] === 2) return { rank: 2, tie: [Math.max(groups[0][0], groups[1][0]), Math.min(groups[0][0], groups[1][0]), groups[2][0]], label: 'TWO PAIR' };
  if (groups[0][1] === 2) return { rank: 1, tie: [groups[0][0], ...groups.slice(1).map(g => g[0]).sort((a,b)=>b-a)], label: 'ONE PAIR' };
  return { rank: 0, tie: ranks, label: 'HIGH CARD' };
};
const compare = (a: Hand, b: Hand) => { if (a.rank !== b.rank) return a.rank - b.rank; for (let i = 0; i < Math.max(a.tie.length, b.tie.length); i++) { const d = (a.tie[i] || 0) - (b.tie[i] || 0); if (d) return d; } return 0; };
const rankedPairs = (grid: Card[], shared: Card[]) => shuffle(choose(grid).map(pair => ({ pair, hand: evaluate([...pair, ...shared]) }))).sort((a, b) => compare(b.hand, a.hand));

type HintRef={current:((tier:1|2|3)=>string)|null};
type Props = { onWin: () => void; onLose: () => void; active: boolean; hintRef?:HintRef };
export function MemoryPoker({ onWin, onLose, active, hintRef }: Props) {
  const [round, setRound] = useState(1);
  const [playerWins, setPlayerWins] = useState(0);
  const [rivalWins, setRivalWins] = useState(0);
  const [cards, setCards] = useState<Card[]>([]);
  const [shared, setShared] = useState<Card[]>([]);
  const [phase, setPhase] = useState<'memorise' | 'select' | 'reveal' | 'complete'>('memorise');
  const [seconds, setSeconds] = useState(20);
  const [selectionSeconds, setSelectionSeconds] = useState(60);
  const [selected, setSelected] = useState<number[]>([]);
  const [outcome, setOutcome] = useState<{player: Hand; rival: Hand; playerCards: Card[]; rivalCards: Card[]; winner: 'player' | 'rival' | 'draw'} | null>(null);
  const [resultText, setResultText] = useState('');
  if(hintRef)hintRef.current=tier=>{const ranked=rankedPairs(cards,shared);const pair=ranked[0]?.pair;if(!pair)return 'Wait for the cards to be dealt, then use the shared cards as anchors.';const index=cards.findIndex(card=>card.id===pair[0].id);return tier===1?'One strong candidate is card '+(index+1)+', '+rankName(pair[0].rank)+pair[0].suit+'. Keep searching for a second card that improves the same hand.':tier===2?'That candidate combines with the shared cards to make a '+ranked[0].hand.label+'. Compare the other hidden cards before choosing your pair.':'The strongest candidate hand is '+ranked[0].hand.label+'. You still need to identify both private cards that create it.';};
  const newDeal = () => { const deck = shuffle(makeDeck()); setCards(deck.slice(0, 16)); setShared(deck.slice(16, 19)); setSelected([]); setOutcome(null); setSeconds(20); setSelectionSeconds(60); setPhase('memorise'); };
  useEffect(() => { newDeal(); }, []);
  const lockSelection = (chosen = selected) => {
    if (chosen.length !== 2 || phase !== 'select') return;
    const playerCards = chosen.map(i => cards[i]);
    // The rival considers all 16 cards, but deliberately does not always play
    // perfectly: third-best 60%, second-best 30%, and best 10% of the time.
    const rivalOptions = rankedPairs(cards.filter((_, index) => !chosen.includes(index)), shared);
    const roll = Math.random();
    const rivalChoiceIndex = roll < 0.1 ? 0 : roll < 0.4 ? 1 : 2;
    const rivalChoice = rivalOptions[rivalChoiceIndex];
    const playerHand = evaluate([...playerCards, ...shared]);
    const rivalHand = rivalChoice.hand;
    const cmp = compare(playerHand, rivalHand);
    const winner = cmp > 0 ? 'player' : cmp < 0 ? 'rival' : 'draw';
    const nextPlayer = playerWins + (winner === 'player' ? 1 : 0);
    const nextRival = rivalWins + (winner === 'rival' ? 1 : 0);
    setPlayerWins(nextPlayer); setRivalWins(nextRival);
    setOutcome({ player: playerHand, rival: rivalHand, playerCards, rivalCards: rivalChoice.pair, winner });
    setResultText(winner === 'player' ? 'YOU WIN THIS HAND' : winner === 'rival' ? 'RIVAL WINS THIS HAND' : 'THE HAND IS A DRAW');
    if (nextPlayer >= 3 || nextRival >= 3 || round >= 5) {
      setPhase('complete');
      if (nextPlayer > nextRival) onWin(); else onLose();
    } else setPhase('reveal');
  };
  const timeoutSelection = () => {
    const nextRival = rivalWins + 1;
    setRivalWins(nextRival);
    setOutcome(null);
    setResultText('TIME EXPIRED — THE RIVAL TAKES THIS HAND');
    if (nextRival >= 3 || round >= 5) {
      setPhase('complete');
      if (playerWins > nextRival) onWin(); else onLose();
    } else setPhase('reveal');
  };
  useEffect(() => {
    if (!active || (phase !== 'memorise' && phase !== 'select')) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      if (phase === 'memorise') {
        if (seconds <= 1) { setSeconds(0); setPhase('select'); }
        else setSeconds(v => v - 1);
      } else {
        if (selectionSeconds <= 1) {
          setSelectionSeconds(0);
          if (selected.length === 2) lockSelection(selected); else timeoutSelection();
        } else setSelectionSeconds(v => v - 1);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active, phase, seconds, selectionSeconds, selected, playerWins, rivalWins, round, cards, shared]);
  const startNext = () => { setRound(v => v + 1); newDeal(); };
  const cardClass = (card: Card) => card.suit === '♥' || card.suit === '♦' ? 'poker-card red-suit' : 'poker-card';
  return <section className="memory-poker">
    <div className="poker-score"><span>YOU <strong>{playerWins}</strong></span><span>FIRST TO 3 WINS</span><span>RIVAL <strong>{rivalWins}</strong></span></div>
    <div className="poker-phase"><strong>{phase === 'memorise' ? 'MEMORISE THE 16 CARDS' : phase === 'select' ? 'PICK TWO CARDS FROM MEMORY' : phase === 'complete' ? 'MATCH COMPLETE' : 'HAND REVEAL'}</strong><span>{phase === 'memorise' ? `00:${String(seconds).padStart(2, '0')} remaining` : phase === 'select' ? `00:${String(selectionSeconds).padStart(2, '0')} to choose` : `HAND ${round} OF 5`}</span></div>
    <div className="poker-grid">{cards.map((card, i) => <button key={card.id} disabled={phase !== 'select' || (selected.length === 2 && !selected.includes(i))} className={`${phase === 'memorise' ? cardClass(card) : phase === 'reveal' || phase === 'complete' ? cardClass(card) : 'poker-card poker-hidden'} ${selected.includes(i) ? 'poker-selected' : ''}`} onClick={() => setSelected(prev => prev.includes(i) ? prev.filter(x => x !== i) : prev.length < 2 ? [...prev, i] : prev)}>{phase === 'memorise' || phase === 'reveal' || phase === 'complete' ? <><b>{rankName(card.rank)}</b><span>{card.suit}</span></> : <><b>{LETTERS[i]}</b></>}</button>)}</div>
    {phase !== 'memorise' && <div className="poker-community"><span>SHARED CARDS</span>{shared.map(card => <div key={card.id} className={cardClass(card)}><b>{rankName(card.rank)}</b><span>{card.suit}</span></div>)}</div>}
    {phase === 'select' && <><p className="instruction">Choose the two lettered positions you remember will make the strongest five-card hand with the shared cards.</p><p className="poker-selection">{selected.length} / 2 SELECTED</p><button className="primary-button full" disabled={selected.length !== 2} onClick={() => lockSelection()}>LOCK IN MY TWO CARDS</button></>}
    {phase === 'memorise' && <p className="instruction">Study the rank and suit of all 16 cards. The rival can see the same cards, but usually chooses the third-best possible hand (60%); it chooses the second-best 30% of the time and the best 10%. The shared cards stay hidden until the board turns face down.</p>}
    {(phase === 'reveal' || phase === 'complete') && <p className="poker-result-line">{resultText}</p>}
    {(phase === 'reveal' || phase === 'complete') && outcome && <div className="poker-outcome"><strong>{resultText}</strong><div><span>YOUR HAND · {outcome.player.label}</span><div className="poker-hand">{outcome.playerCards.map(c => <span key={c.id} className={cardClass(c)}>{rankName(c.rank)}{c.suit}</span>)}{shared.map(c => <span key={c.id} className={cardClass(c)}>{rankName(c.rank)}{c.suit}</span>)}</div></div><div><span>RIVAL HAND · {outcome.rival.label}</span><div className="poker-hand">{outcome.rivalCards.map(c => <span key={c.id} className={cardClass(c)}>{rankName(c.rank)}{c.suit}</span>)}{shared.map(c => <span key={c.id} className={cardClass(c)}>{rankName(c.rank)}{c.suit}</span>)}</div></div></div>}
    {phase === 'reveal' && <button className="primary-button full" onClick={startNext}>NEXT HAND</button>}
    {phase === 'complete' && <p className="instruction">{playerWins > rivalWins ? 'You won the match. The memory and poker combination was strong enough.' : 'The rival won the match. Review the revealed hands and try again.'}</p>}
  </section>;
}
