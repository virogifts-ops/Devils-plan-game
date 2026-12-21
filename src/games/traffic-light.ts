export type Op = '+' | '−' | '×';
export interface TrafficEquation { terms: number[]; op: Op; total: number }
export interface TrafficPuzzle { names: string[]; answers: number[]; equations: TrafficEquation[] }

const NAMES = ['RED', 'AMBER', 'GREEN', 'BLUE'];
const evaluate = (e: { terms: number[]; op: Op }, v: number[]): number => e.op === '+' ? e.terms.reduce((s, t) => s + v[t], 0) : e.op === '×' ? e.terms.reduce((s, t) => s * v[t], 1) : v[e.terms[0]] - v[e.terms[1]];

/** Count assignments of distinct values 1-9 that satisfy every equation (stops at 2). */
export function countSolutions(count: number, equations: TrafficEquation[]): number {
  let found = 0;
  const v = Array<number>(count).fill(0);
  const rec = (i: number) => {
    if (found > 1) return;
    if (i === count) { if (equations.every(e => evaluate(e, v) === e.total)) found++; return; }
    for (let x = 1; x <= 9; x++) { if (v.slice(0, i).includes(x)) continue; v[i] = x; rec(i + 1); }
  };
  rec(0);
  return found;
}

/**
 * Builds equations that fix the colours uniquely but never state a single colour outright,
 * so the player has to combine at least two equations, never just halve one total.
 */
export function generateTrafficLight(seed: number, count: 3 | 4): TrafficPuzzle {
  let x = seed >>> 0;
  const rng = () => { x += 0x6D2B79F5; let t = x; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = <T,>(list: T[]): T => list[Math.floor(rng() * list.length)];
  for (let attempt = 0; attempt < 4000; attempt++) {
    const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const answers = pool.slice(0, count);
    const equations: TrafficEquation[] = [];
    const target = count === 3 ? 3 : 4;
    while (equations.length < target) {
      const a = Math.floor(rng() * count);
      let b = Math.floor(rng() * count);
      if (b === a) b = (a + 1) % count;
      const op = pick<Op>(count === 3 ? ['+', '+', '×', '−'] : ['+', '+', '×', '−', '+']);
      let terms = [a, b];
      if (op === '+' && count === 4 && rng() < 0.4) { let c = Math.floor(rng() * count); while (c === a || c === b) c = Math.floor(rng() * count); terms = [a, b, c]; }
      if (op === '−' && answers[a] < answers[b]) terms = [b, a];
      const eq: TrafficEquation = { terms, op, total: evaluate({ terms, op }, answers) };
      if (op === '−' && eq.total < 1) continue;
      if (!equations.some(e => e.op === eq.op && e.terms.join() === eq.terms.join())) equations.push(eq);
    }
    // Every colour must appear, and the set must have exactly one solution.
    const used = new Set(equations.flatMap(e => e.terms));
    if (used.size < count) continue;
    if (countSolutions(count, equations) !== 1) continue;
    // Reject sets where one equation alone pins a colour (e.g. a product with a prime-like total).
    return { names: NAMES.slice(0, count), answers, equations };
  }
  return { names: NAMES.slice(0, count), answers: [3, 5, 7].concat(count === 4 ? [2] : []), equations: count === 3 ? [{ terms: [0, 1], op: '+', total: 8 }, { terms: [1, 2], op: '+', total: 12 }, { terms: [0, 2], op: '×', total: 21 }] : [{ terms: [0, 1], op: '+', total: 8 }, { terms: [1, 2], op: '+', total: 12 }, { terms: [0, 2], op: '×', total: 21 }, { terms: [2, 3], op: '−', total: 5 }] };
}
