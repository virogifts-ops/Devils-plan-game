// What both sets of Angel boards are built from.
import { useEffect, type ReactNode } from 'react';
import { curseCost } from '../../curse/curseStore';

/** What every game is given by the trial screen around it. */
export type Moves = { hint: () => string; solve: () => void };
export type Play = { seed: number; over: boolean; paused: boolean; tester: boolean; lose: () => void; again: () => void; win: () => void; moves: { current: Moves | null } };
export type Game = (play: Play) => ReactNode;

/** Hands the screen around the game its hint and auto-clear, and shows the tester's solve button. */
export function Solve({ play, onSolve, hint }: { play: Play; onSolve: () => void; hint: () => string }) {
  useEffect(() => { play.moves.current = { hint, solve: onSolve }; });
  return play.tester && !play.over ? <button className="ag-ghost" onClick={() => { onSolve(); play.win(); }}>TEST ONLY: SOLVE IT</button> : null;
}
export const place = (cell: number, width: number) => `row ${Math.floor(cell / width) + 1}, column ${cell % width + 1}`;
export const STUCK = 'There is no way to finish from here. Start again.';

export const Counter = ({ used, limit, onReset }: { used: number; limit: number; onReset: () => void }) =>
  <div className="at-counter"><span>{Math.max(0, limit - used)} MOVES LEFT</span><button className="ag-ghost" onClick={onReset}>START AGAIN (−{curseCost()} ♥)</button></div>;

export const Modes = ({ first, second, on, set }: { first: string; second: string; on: boolean; set: (v: boolean) => void }) =>
  <div className="ag-row"><button className={on ? 'ag-button' : 'ag-ghost'} onClick={() => set(true)}>{first}</button><button className={on ? 'ag-ghost' : 'ag-button'} onClick={() => set(false)}>{second}</button></div>;
export const cellName = (i: number, n: number) => `Row ${Math.floor(i / n) + 1} column ${i % n + 1}`;
export const Arrows = ({ go }: { go: (d: number) => void }) =>
  <div className="at-pad">{['▲', '▶', '▼', '◀'].map((arrow, d) => <button key={d} className={`at-arrow at-arrow-${d}`} onClick={() => go(d)} aria-label={['Up', 'Right', 'Down', 'Left'][d]}>{arrow}</button>)}</div>;
export const ARROW_NAMES = ['Up', 'Right', 'Down', 'Left'];
