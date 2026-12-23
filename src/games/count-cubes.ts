import { mulberry32 } from '../engine/rng';

export const COUNT_CUBES_RULES = {
  normal: { timeLimitSec: 90, maxAttempts: 3, cubeSize: 30 },
  advanced: { timeLimitSec: 180, maxAttempts: 1, cubeSize: 36 }
} as const;

/** Generate the physical stack heights shown by Count the Cubes. */
export function generateCountCubeHeights(seed: number, side: number, advanced = false): number[] {
  if (advanced) {
    const pattern = [1, 2, 3, 2, 3, 1, 3, 1, 2];
    return Array.from({ length: side * side }, (_, i) => {
      const x = i % side;
      const y = Math.floor(i / side);
      return pattern[(y % 3) * 3 + (x % 3)];
    });
  }

  const random = mulberry32(seed);
  return Array.from({ length: side * side }, (_, i) => {
    const x = i % side;
    const y = Math.floor(i / side);
    const centre = (side - 1) / 2;
    const ridge = Math.max(0, Math.ceil(3 - Math.abs(x - centre) - Math.abs(y - centre)));
    return 3 + Math.floor(random() * 4) + Math.min(1, Math.floor(ridge / 2));
  });
}
