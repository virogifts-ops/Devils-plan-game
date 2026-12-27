/** A fresh, solvable heist floor plan. The exit is walled in and the locked door is its only entrance. */
export type HeistLayout = { start: number; exit: number; keyCells: number[]; switchCell: number; door: number; walls: Set<number>; routes: number[][] };

const N = 7;

export const heistNeighbours = (cell: number): number[] => {
  const r = Math.floor(cell / N), c = cell % N;
  return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([y, x]) => y >= 0 && y < N && x >= 0 && x < N).map(([y, x]) => y * N + x);
};

/** Fewest turns needed to escape without ever being caught, or Infinity. Guards are taken into account. */
export function heistSolveLength(layout: HeistLayout, moveLimit: number): number {
  const { start, exit, keyCells, switchCell, door, walls, routes } = layout;
  const guardsAt = (turn: number) => routes.map(route => route[turn % route.length]);
  let frontier = [{ at: start, keys: 0, off: false }];
  const seen = new Set<string>();
  for (let turn = 0; turn < moveLimit && frontier.length; turn++) {
    const now = guardsAt(turn), next = guardsAt(turn + 1), upcoming: typeof frontier = [];
    const push = (at: number, keys: number, off: boolean) => {
      const id = `${at},${keys},${off},${(turn + 1) % 8}`;
      if (!seen.has(id)) { seen.add(id); upcoming.push({ at, keys, off }); }
    };
    for (const state of frontier) {
      if (state.at === switchCell && state.keys === 3 && !state.off && !next.includes(state.at)) push(state.at, state.keys, true);
      for (const cell of heistNeighbours(state.at)) {
        if (walls.has(cell) || (cell === door && !state.off) || now.includes(cell) || next.includes(cell)) continue;
        if (cell === exit && state.off) return turn + 1;
        const key = keyCells.indexOf(cell);
        push(cell, key < 0 ? state.keys : state.keys | (1 << key), state.off);
      }
    }
    frontier = upcoming;
  }
  return Infinity;
}

export function makeHeistLayout(rand: () => number, moveLimit: number, extraGuard: boolean): HeistLayout {
  const all = Array.from({ length: N * N }, (_, i) => i);
  const pick = (cells: number[]) => cells[Math.floor(rand() * cells.length)];
  const rowCol = (cell: number) => [Math.floor(cell / N), cell % N];
  const apart = (a: number, b: number) => Math.abs(rowCol(a)[0] - rowCol(b)[0]) + Math.abs(rowCol(a)[1] - rowCol(b)[1]);
  const inner = all.filter(cell => rowCol(cell).every(v => v >= 1 && v <= 5));
  // A square loop round a point, or a five-square beat walked back and forth. Both repeat every 8 turns.
  const ring = () => {
    const [r, c] = rowCol(pick(inner));
    return [[r - 1, c - 1], [r - 1, c], [r - 1, c + 1], [r, c + 1], [r + 1, c + 1], [r + 1, c], [r + 1, c - 1], [r, c - 1]].map(([y, x]) => y * N + x);
  };
  const line = () => {
    const across = rand() < 0.5, lane = Math.floor(rand() * N), from = Math.floor(rand() * 3);
    const cells = Array.from({ length: 5 }, (_, i) => across ? lane * N + from + i : (from + i) * N + lane);
    return [...cells, ...cells.slice(1, -1).reverse()];
  };
  const guardCount = extraGuard ? 3 : 2;
  for (let attempt = 0; attempt < 600; attempt++) {
    const start = N * (N - 1) + Math.floor(rand() * 3);
    const exit = 4 + Math.floor(rand() * 3);
    const door = pick(heistNeighbours(exit));
    const walls = new Set(heistNeighbours(exit).filter(cell => cell !== door));
    const taken = new Set([start, exit, door, ...walls]);
    const free = () => all.filter(cell => !taken.has(cell));
    const place = (minFromStart: number) => { const cell = pick(free().filter(c => apart(c, start) >= minFromStart)); taken.add(cell); return cell; };
    const keyCells = [place(4), place(4)];
    const switchCell = place(3);
    for (let i = 0; i < 5; i++) { const wall = pick(free().filter(c => apart(c, start) > 1)); walls.add(wall); taken.add(wall); }
    const routes: number[][] = [];
    for (let t = 0; t < 80 && routes.length < guardCount; t++) {
      const route = routes.length === 0 || rand() < 0.5 ? ring() : line();
      if (route.some(cell => taken.has(cell) || apart(cell, start) <= 1)) continue;
      const shift = Math.floor(rand() * route.length);
      routes.push(route.map((_, i) => route[(i + shift) % route.length]));
    }
    if (routes.length < guardCount) continue;
    const layout = { start, exit, keyCells, switchCell, door, walls, routes };
    if (heistSolveLength(layout, moveLimit - 10) < Infinity) return layout;
  }
  const routes = [[16, 17, 18, 25, 32, 31, 30, 23], [10, 11, 12, 19, 26, 33, 32, 25]];
  if (extraGuard) routes.push([11, 12, 19, 26, 33, 32, 25, 18]);
  return { start: 42, exit: 6, keyCells: [8, 40], switchCell: 38, door: 13, walls: new Set([1, 3, 5, 15, 29, 45, 47]), routes };
}
