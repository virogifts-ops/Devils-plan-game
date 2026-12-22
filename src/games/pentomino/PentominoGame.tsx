import { useEffect, useMemo, useReducer, useState } from 'react';
import { pentominoPuzzle, orientationCells, orientationCount, canPlace, occupied } from './index';
import type { Placement } from './index';

const reducer = pentominoPuzzle.reduce;

function Mini({ piece, orientation }: { piece: string; orientation: number }) {
  const cells = orientationCells(piece, orientation);
  const rows = Math.max(...cells.map(c => c[0])) + 1, cols = Math.max(...cells.map(c => c[1])) + 1;
  return <span className="pento-mini" style={{ gridTemplateColumns: `repeat(${cols},9px)`, gridTemplateRows: `repeat(${rows},9px)` }}>
    {Array.from({ length: rows * cols }, (_, i) => <i key={i} className={cells.some(([r, c]) => r * cols + c === i) ? 'on' : ''} />)}
  </span>;
}

export function PentominoGame({ seed, difficulty = 9, onWin, hintRef }: { seed: number; difficulty?: number; onWin: () => void; hintRef?: { current: ((tier: 1 | 2 | 3) => string) | null } }) {
  const pieceCount = difficulty >= 9 ? 6 : 5;
  const initial = useMemo(() => pentominoPuzzle.generate(seed, { pieces: pieceCount }), [seed, pieceCount]);
  const [state, dispatch] = useReducer(reducer, initial);
  const [selected, setSelected] = useState<string | null>(null);
  const [orient, setOrient] = useState<Record<string, number>>({});
  const [message, setMessage] = useState('Select a piece, turn or flip it, then tap the board square where its first square should go.');
  const won = pentominoPuzzle.isWon(state);
  if (hintRef) hintRef.current = tier => pentominoPuzzle.hint(state, tier).text ?? 'Look for the tightest corner of the silhouette.';
  useEffect(() => { if (won) onWin(); }, [won]); // eslint-disable-line react-hooks/exhaustive-deps

  const taken = occupied(state);
  const toneOf = (id: string) => state.pieces.indexOf(id) % 6;
  const placedCount = state.pieces.filter(id => state.placements[id]).length;

  function cycle(id: string, dir: 1 | -1) {
    const n = orientationCount(id);
    setOrient(o => ({ ...o, [id]: (((o[id] ?? 0) + dir) % n + n) % n }));
  }
  function tap(index: number) {
    const r = Math.floor(index / state.cols), c = index % state.cols;
    const owner = taken.get(index);
    if (owner) {
      const p = state.placements[owner]!;
      dispatch({ type: 'REMOVE', piece: owner });
      setSelected(owner); setOrient(o => ({ ...o, [owner]: p.orientation }));
      setMessage(`Piece ${owner} picked up. Tap a square to place it again.`);
      return;
    }
    if (!selected) { setMessage('Choose a piece from the tray first.'); return; }
    if (!state.board[index]) { setMessage('That square is outside the shape.'); return; }
    const o = orient[selected] ?? 0, first = orientationCells(selected, o)[0];
    const placement: Placement = { piece: selected, orientation: o, row: r - first[0], col: c - first[1] };
    if (!canPlace(state, placement)) { setMessage('That does not fit: it leaves the shape or overlaps another piece. Try turning it or tapping a different square.'); return; }
    dispatch({ type: 'PLACE', ...placement });
    setSelected(null);
    setMessage(placedCount + 1 === state.pieces.length ? 'Every piece fits the silhouette.' : `Piece ${selected} placed.`);
  }

  return <>
    <p className="instruction">Fill the whole silhouette with all {state.pieces.length} pieces, no gaps and no overlaps. Pieces can be turned and flipped. Tap a placed piece to pick it up.</p>
    <div className="pento-board" style={{ gridTemplateColumns: `repeat(${state.cols},1fr)`, maxWidth: state.cols * 46 }} role="grid" aria-label="Silhouette">
      {state.board.map((on, i) => {
        const owner = taken.get(i);
        return on || owner
          ? <button key={i} className={`pento-cell ${owner ? `tone-${toneOf(owner)} filled` : 'hole'}`} onClick={() => tap(i)} aria-label={owner ? `Piece ${owner}` : 'Empty square'}>{owner ?? ''}</button>
          : <span key={i} className="pento-void" />;
      })}
    </div>
    <div className="pento-tray">
      {state.pieces.map(id => {
        const placed = !!state.placements[id];
        return <button key={id} disabled={placed} className={`pento-piece${selected === id ? ' selected' : ''}`} onClick={() => { setSelected(id); setMessage(`Piece ${id} selected.`); }} aria-label={`Piece ${id}`}>
          <b>{id}</b><Mini piece={id} orientation={orient[id] ?? 0} />
        </button>;
      })}
    </div>
    <div className="pento-actions">
      <button className="subtle-button" disabled={!selected} onClick={() => selected && cycle(selected, 1)}>ROTATE / FLIP</button>
      <button className="subtle-button" disabled={!selected} onClick={() => selected && cycle(selected, -1)}>PREVIOUS SHAPE</button>
    </div>
    <p className="memory-progress">{placedCount} / {state.pieces.length} PIECES PLACED</p>
    <p className="instruction" aria-live="polite">{message}</p>
  </>;
}
