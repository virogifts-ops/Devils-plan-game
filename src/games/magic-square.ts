const MAGIC_BASE = [15,15,14,14,14,14,14, 15,15,14,14,14,14,14, 14,14,14,15,15,14,14, 14,14,15,14,14,14,15, 14,14,15,14,14,15,14, 14,14,14,15,14,14,15, 14,14,14,14,15,15,14] as const;

const rngFor = (seed: number) => {
  let x = seed >>> 0;
  return () => {
    x += 0x6D2B79F5;
    let t = x;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** A 7×7 grid whose rows, columns and both long diagonals all total 100. */
export function magicSquareGrid(seed: number): number[] {
  const q = rngFor(seed + 1);
  const flipR = q() < 0.5, flipC = q() < 0.5, swap = q() < 0.5;
  const out: number[] = [];
  for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
    let yy = flipR ? 6 - y : y, xx = flipC ? 6 - x : x;
    if (swap) [yy, xx] = [xx, yy];
    out.push(MAGIC_BASE[yy * 7 + xx]);
  }
  return out;
}
