import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';

export interface FenceConfig { size: number }
export interface FenceState { size: number; region: number[]; target: number[]; selected: number[]; phase: 'play' | 'won' }
export type FenceAction = { type: 'TOGGLE'; edge: number };

/** Edge numbering: horizontals first (row-major, size+1 rows of size), then verticals (size rows of size+1). */
export function boundaryEdges(size: number, region: ReadonlySet<number>): number[] {
  const inside = (r: number, c: number) => r >= 0 && c >= 0 && r < size && c < size && region.has(r * size + c);
  const edges: number[] = [];
  for (let r = 0; r <= size; r++) for (let c = 0; c < size; c++) if (inside(r - 1, c) !== inside(r, c)) edges.push(r * size + c);
  for (let r = 0; r < size; r++) for (let c = 0; c <= size; c++) if (inside(r, c - 1) !== inside(r, c)) edges.push(size * (size + 1) + r * (size + 1) + c);
  return edges;
}

/** A region is usable when its outline is a single simple loop: no holes and no corner-only pinch points. */
function isSimpleRegion(size: number, region: ReadonlySet<number>): boolean {
  const has = (r: number, c: number) => r >= 0 && c >= 0 && r < size && c < size && region.has(r * size + c);
  for (let r = -1; r < size; r++) for (let c = -1; c < size; c++) {
    const a = has(r, c), b = has(r, c + 1), d = has(r + 1, c), e = has(r + 1, c + 1);
    if ((a && e && !b && !d) || (b && d && !a && !e)) return false;
  }
  const seen = new Set<number>();
  const queue: [number, number][] = [];
  const push = (r: number, c: number) => { const k = (r + 1) * (size + 2) + (c + 1); if (!seen.has(k)) { seen.add(k); queue.push([r, c]); } };
  push(-1, -1);
  while (queue.length) {
    const [r, c] = queue.pop()!;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr < -1 || nc < -1 || nr > size || nc > size || has(nr, nc)) continue;
      push(nr, nc);
    }
  }
  return seen.size === (size + 2) * (size + 2) - region.size;
}

export const loopFence: GameModule<FenceState, FenceConfig, FenceAction> = {
  id: 'loop-fence',
  meta: { name: 'Loop Fence', chapter: 1, difficulty: 3, skills: ['logic', 'spatial'], origin: 'S3' },
  generate(seed, cfg) {
    const n = cfg.size;
    const rng = mulberry32(seed);
    for (let attempt = 0; attempt < 500; attempt++) {
      const want = Math.max(3, Math.floor(n * n * (0.3 + rng() * 0.3)));
      const region = new Set<number>([Math.floor(rng() * n * n)]);
      while (region.size < want) {
        const frontier = [...region].flatMap(cell => {
          const r = Math.floor(cell / n), c = cell % n, out: number[] = [];
          if (r > 0) out.push(cell - n);
          if (r < n - 1) out.push(cell + n);
          if (c > 0) out.push(cell - 1);
          if (c < n - 1) out.push(cell + 1);
          return out;
        }).filter(cell => !region.has(cell));
        region.add(frontier[Math.floor(rng() * frontier.length)]);
      }
      if (isSimpleRegion(n, region)) {
        return { size: n, region: [...region].sort((a, b) => a - b), target: boundaryEdges(n, region), selected: [], phase: 'play' };
      }
    }
    const all = new Set(Array.from({ length: n * n }, (_, i) => i));
    return { size: n, region: [...all], target: boundaryEdges(n, all), selected: [], phase: 'play' };
  },
  reduce(s, a) {
    const total = 2 * s.size * (s.size + 1);
    if (s.phase === 'won' || a.edge < 0 || a.edge >= total) return s;
    const selected = s.selected.includes(a.edge) ? s.selected.filter(v => v !== a.edge) : [...s.selected, a.edge];
    return { ...s, selected, phase: selected.length === s.target.length && s.target.every(v => selected.includes(v)) ? 'won' : 'play' };
  },
  isWon: s => s.phase === 'won',
  isLost: () => false,
  hint(_s, tier): HintPayload {
    return tier === 1
      ? { tier, type: 'nudge', text: 'Build a fence around the shaded squares only. They must end up fully enclosed, and nothing else.' }
      : tier === 2
        ? { tier, type: 'reveal', cell: [0, 0], text: 'A line belongs in the fence when a shaded square sits on exactly one side of it.' }
        : { tier, type: 'solveStep', text: 'Lines between two shaded squares stay empty. So do lines between two unshaded squares. Only the outline gets fenced.' };
  },
  progress: s => s.selected.filter(v => s.target.includes(v)).length / s.target.length
};
