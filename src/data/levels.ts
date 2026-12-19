export interface LevelDef {
  id: number;
  gameId: string;
  name: string;
  chapter: 1 | 2 | 3 | 4 | 5;
  difficulty: number;
  skill: string;
  origin: string;
  timeLimitSec?: number;
  seed: number;
  isBoss: boolean;
  status: 'playable' | 'planned';
}

export const levels: LevelDef[] = [
  { id: 1, gameId: 'fragments-of-memory', name: 'Fragments of Memory', chapter: 1, difficulty: 1, skill: 'Memory', origin: 'S1', timeLimitSec: 120, seed: 4101, isBoss: false, status: 'playable' },
  { id: 2, gameId: 'spot-the-difference', name: 'Spot the Difference', chapter: 1, difficulty: 1, skill: 'Perception', origin: 'S3', timeLimitSec: 120, seed: 4102, isBoss: false, status: 'playable' },
  { id: 3, gameId: 'word-tower', name: 'Word Tower', chapter: 1, difficulty: 2, skill: 'Language', origin: 'S1', timeLimitSec: 180, seed: 4103, isBoss: false, status: 'playable' },
  { id: 4, gameId: 'secret-code', name: 'Secret Code', chapter: 1, difficulty: 2, skill: 'Deduction', origin: 'S3', timeLimitSec: 180, seed: 4104, isBoss: false, status: 'playable' },
  { id: 5, gameId: 'symmetrical-puzzle', name: 'Symmetrical Puzzle', chapter: 1, difficulty: 2, skill: 'Spatial', origin: 'S3', timeLimitSec: 180, seed: 4105, isBoss: false, status: 'playable' },
  { id: 6, gameId: 'higher-or-lower', name: 'Higher or Lower', chapter: 1, difficulty: 2, skill: 'Probability', origin: 'New', timeLimitSec: 120, seed: 4106, isBoss: false, status: 'playable' },
  { id: 7, gameId: 'color-link', name: 'Color Link', chapter: 1, difficulty: 3, skill: 'Spatial', origin: 'S3', timeLimitSec: 240, seed: 4107, isBoss: false, status: 'playable' },
  { id: 8, gameId: 'piece-puzzle', name: 'Piece Puzzle', chapter: 1, difficulty: 3, skill: 'Spatial', origin: 'S3', timeLimitSec: 240, seed: 4108, isBoss: false, status: 'playable' },
  { id: 9, gameId: 'loop-fence', name: 'Loop Fence', chapter: 1, difficulty: 3, skill: 'Logic', origin: 'S3', timeLimitSec: 240, seed: 4109, isBoss: false, status: 'playable' },
  { id: 10, gameId: 'fragments-of-memory', name: 'Fragments of Memory II', chapter: 1, difficulty: 4, skill: 'Memory', origin: 'S1', timeLimitSec: 240, seed: 4110, isBoss: true, status: 'playable' }
];

export const chapters = [
  { id: 1, name: 'The Anteroom', subtitle: 'Learn the rules. Trust nothing.' },
  { id: 2, name: 'The Living Area', subtitle: 'Deduction, hidden information, first opponents.' },
  { id: 3, name: 'The Prison', subtitle: 'Plan carefully. Every move has a cost.' },
  { id: 4, name: 'The Death Room', subtitle: 'Sustained pressure. No easy answers.' },
  { id: 5, name: 'The Final Table', subtitle: 'Everything you have learned will be tested.' }
] as const;