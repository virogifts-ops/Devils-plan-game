// What both sets of Angel boards are built from.
import { useEffect, type ReactNode } from 'react';
import { curseCost } from '../../curse/curseStore';

/** What every game is given by the trial screen around it. */
export type Moves = { hint: () => string; solve: () => void };
export type Play = { seed: number; over: boolean; tester: boolean; lose: () => void; again: () => void; win: () => void; moves: { current: Moves | null } };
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
