export type Skill =
  | 'memory' | 'deduction' | 'spatial' | 'strategy'
  | 'planning' | 'logic' | 'probability' | 'speed' | 'language' | 'arithmetic' | 'induction';

export interface GameMeta {
  name: string;
  chapter: 1 | 2 | 3 | 4 | 5;
  difficulty: number;
  skills: Skill[];
  origin: 'S1' | 'S2' | 'S3' | 'New';
}

export interface HintPayload {
  tier: 1 | 2 | 3;
  type: 'nudge' | 'reveal' | 'solveStep';
  text?: string;
  cell?: [number, number];
  action?: unknown;
}

export interface GameModule<S = unknown, C = unknown, A = unknown> {
  id: string;
  meta: GameMeta;
  generate(seed: number, config: C): S;
  reduce(state: S, action: A): S;
  isWon(state: S): boolean;
  isLost(state: S): boolean;
  hint(state: S, tier: 1 | 2 | 3): HintPayload;
  progress(state: S): number;
  aiMove?(state: S, difficulty: number): A;
}