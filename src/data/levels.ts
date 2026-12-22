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
  { id: 2, gameId: 'color-link', name: 'Color Link', chapter: 1, difficulty: 3, skill: 'Spatial', origin: 'S3', timeLimitSec: 30, seed: 4102, isBoss: false, status: 'playable' },
  { id: 3, gameId: 'secret-code', name: 'Secret Code', chapter: 1, difficulty: 2, skill: 'Deduction', origin: 'S3', timeLimitSec: 180, seed: 4103, isBoss: false, status: 'playable' },
  { id: 4, gameId: 'higher-or-lower', name: 'Higher or Lower', chapter: 1, difficulty: 2, skill: 'Probability', origin: 'New', timeLimitSec: 120, seed: 4104, isBoss: false, status: 'playable' },
  { id: 5, gameId: 'number-wall', name: 'Number Wall', chapter: 1, difficulty: 3, skill: 'Arithmetic', origin: 'New', timeLimitSec: 180, seed: 4105, isBoss: false, status: 'playable' },
  { id: 6, gameId: 'word-tower', name: 'Word Tower', chapter: 1, difficulty: 2, skill: 'Language', origin: 'S1', timeLimitSec: 60, seed: 4106, isBoss: false, status: 'playable' },
  { id: 7, gameId: 'scale-game', name: 'Scales of Truth', chapter: 1, difficulty: 3, skill: 'Logic', origin: 'S1', timeLimitSec: 240, seed: 4107, isBoss: false, status: 'playable' },
  { id: 8, gameId: 'mini-sudoku', name: 'Mini Sudoku', chapter: 1, difficulty: 4, skill: 'Deduction', origin: 'New', timeLimitSec: 420, seed: 4108, isBoss: false, status: 'playable' },
  { id: 9, gameId: 'divine-test', name: 'Question and Truth', chapter: 1, difficulty: 4, skill: 'Truth/Lie', origin: 'S2', timeLimitSec: 150, seed: 4109, isBoss: false, status: 'playable' },
  { id: 10, gameId: 'equation-traffic-light', name: 'Equation Traffic Light', chapter: 1, difficulty: 7, skill: 'Deduction', origin: 'S3', timeLimitSec: 480, seed: 4110, isBoss: false, status: 'playable' },
  { id: 11, gameId: 'virus-game', name: 'The Virus Game', chapter: 2, difficulty: 4, skill: 'Social Deduction', origin: 'S1', timeLimitSec: 360, seed: 4211, isBoss: true, status: 'playable' },
  { id: 12, gameId: 'lights-out', name: 'Lights Out', chapter: 2, difficulty: 4, skill: 'Logic', origin: 'New', timeLimitSec: 240, seed: 4212, isBoss: false, status: 'playable' },
  { id: 13, gameId: 'secret-number', name: 'Secret Number', chapter: 2, difficulty: 5, skill: 'Deduction', origin: 'S1', timeLimitSec: 300, seed: 4213, isBoss: false, status: 'playable' },
  { id: 14, gameId: 'zoo', name: 'Habitat Logic', chapter: 2, difficulty: 7, skill: 'Game Theory', origin: 'S1', timeLimitSec: 300, seed: 4214, isBoss: false, status: 'playable' },
  { id: 15, gameId: 'rules-race', name: 'Secret Sequence', chapter: 2, difficulty: 5, skill: 'Induction', origin: 'S1', timeLimitSec: 240, seed: 4215, isBoss: false, status: 'playable' },
  { id: 16, gameId: 'knights-tour', name: "Knight's Tour", chapter: 2, difficulty: 5, skill: 'Spatial Strategy', origin: 'S2', timeLimitSec: 180, seed: 4216, isBoss: false, status: 'playable' },
  { id: 17, gameId: 'divine-test', name: 'Divine Test', chapter: 2, difficulty: 6, skill: 'Truth/Lie', origin: 'S3', timeLimitSec: 150, seed: 4217, isBoss: false, status: 'playable' },
  { id: 18, gameId: 'count-the-cubes', name: 'Count the Cubes', chapter: 2, difficulty: 7, skill: 'Spatial Perception', origin: 'S3', timeLimitSec: 210, seed: 4218, isBoss: false, status: 'playable' },
  { id: 19, gameId: 'count-the-rectangles', name: 'Count the Rectangles', chapter: 2, difficulty: 5, skill: 'Perception', origin: 'S3', timeLimitSec: 150, seed: 4219, isBoss: false, status: 'playable' },
  { id: 20, gameId: 'the-heist', name: 'The Heist', chapter: 2, difficulty: 6, skill: 'Tactical Planning', origin: 'New', timeLimitSec: 420, seed: 4220, isBoss: false, status: 'playable' },
  { id: 21, gameId: 'black-box', name: 'The Black Box', chapter: 3, difficulty: 4, skill: 'Deduction', origin: 'New', timeLimitSec: 300, seed: 4221, isBoss: false, status: 'playable' },
  { id: 22, gameId: 'colour-block-jam', name: 'Colour Block Jam', chapter: 3, difficulty: 7, skill: 'Spatial Planning', origin: 'New', timeLimitSec: 360, seed: 4222, isBoss: false, status: 'playable' },
  { id: 23, gameId: 'laying-grass', name: 'Laying Grass', chapter: 3, difficulty: 6, skill: 'Spatial Planning', origin: 'S1', timeLimitSec: 360, seed: 4223, isBoss: false, status: 'playable' },
  // Halloween Monster has a lower entry difficulty so the combat puzzle is challenging but winnable.
  { id: 24, gameId: 'halloween-monster', name: 'Halloween Monster — Three Rounds', chapter: 3, difficulty: 6, skill: 'Tactical Combat', origin: 'S2', timeLimitSec: 360, seed: 4224, isBoss: false, status: 'playable' },
  { id: 25, gameId: 'knights-route', name: "Knight's Route", chapter: 3, difficulty: 7, skill: 'Strategy', origin: 'S3', timeLimitSec: 480, seed: 4225, isBoss: false, status: 'playable' },
  { id: 26, gameId: 'colour-block-jam', name: 'Colour Block Jam', chapter: 3, difficulty: 4, skill: 'Strategy', origin: 'New', timeLimitSec: 420, seed: 4226, isBoss: false, status: 'playable' },
  { id: 27, gameId: 'hexagon', name: 'Hexagon', chapter: 3, difficulty: 8, skill: 'Memory & Spatial Recall', origin: 'S1', timeLimitSec: 180, seed: 4227, isBoss: false, status: 'playable' },
  { id: 28, gameId: 'prison-break', name: 'Prison Break', chapter: 3, difficulty: 8, skill: 'Planning', origin: 'New', timeLimitSec: 480, seed: 4228, isBoss: false, status: 'playable' },
  { id: 29, gameId: 'count-the-cubes-hard', name: 'Count the Cubes — Advanced', chapter: 3, difficulty: 9, skill: 'Spatial Perception', origin: 'New', timeLimitSec: 300, seed: 4229, isBoss: false, status: 'playable' },
  { id: 30, gameId: 'death-room-gauntlet', name: 'The Death Room — Gauntlet', chapter: 3, difficulty: 8, skill: 'Mixed', origin: 'S2/S3', timeLimitSec: 600, seed: 4230, isBoss: true, status: 'playable' },
  { id: 31, gameId: 'wall-go', name: 'Wall Go', chapter: 4, difficulty: 6, skill: 'Territory Strategy', origin: 'S2', timeLimitSec: 600, seed: 4231, isBoss: false, status: 'playable' },
  { id: 32, gameId: 'lie-detector', name: 'Lie Detector', chapter: 4, difficulty: 9, skill: 'Logic', origin: 'New', timeLimitSec: 480, seed: 4232, isBoss: false, status: 'playable' },
  { id: 33, gameId: 'equation-pyramid', name: 'Equation Pyramid', chapter: 4, difficulty: 9, skill: 'Arithmetic Logic', origin: 'S2', timeLimitSec: 600, seed: 4233, isBoss: false, status: 'playable' },
  { id: 34, gameId: 'zombie-virus', name: 'Zombie Virus', chapter: 4, difficulty: 8, skill: 'Simulation', origin: 'New', timeLimitSec: 540, seed: 4234, isBoss: false, status: 'playable' },
  { id: 35, gameId: 'magic-square-49', name: 'Magic Square 49', chapter: 4, difficulty: 9, skill: 'Mathematical Logic', origin: 'S3', timeLimitSec: 720, seed: 4235, isBoss: false, status: 'playable' },
  { id: 36, gameId: 'cursed-grid', name: 'Cursed Grid', chapter: 4, difficulty: 8, skill: 'Deduction', origin: 'New', timeLimitSec: 540, seed: 4236, isBoss: false, status: 'playable' },
  { id: 37, gameId: 'halloween-monster', name: 'Halloween Monster', chapter: 4, difficulty: 7, skill: 'Resource Mgmt', origin: 'S2', timeLimitSec: 480, seed: 4237, isBoss: false, status: 'playable' },
  { id: 38, gameId: 'time-attack-sudoku', name: 'Time Attack Sudoku', chapter: 4, difficulty: 9, skill: 'Logic', origin: 'New', timeLimitSec: 420, seed: 4238, isBoss: false, status: 'playable' },
  { id: 39, gameId: 'cooperative-puzzle', name: 'Cooperative Puzzle', chapter: 4, difficulty: 9, skill: 'Spatial Reasoning', origin: 'S1', timeLimitSec: 600, seed: 4239, isBoss: false, status: 'playable' },
  { id: 40, gameId: 'equation-traffic-light', name: 'Equation Traffic Light II', chapter: 4, difficulty: 10, skill: 'Deduction', origin: 'S3', timeLimitSec: 720, seed: 4240, isBoss: true, status: 'playable' },
  { id: 41, gameId: 'montage', name: 'Montage', chapter: 5, difficulty: 10, skill: 'Visual Memory', origin: 'S1', timeLimitSec: 240, seed: 4241, isBoss: false, status: 'playable' },
  { id: 42, gameId: 'blind-gomoku', name: 'Blind Gomoku', chapter: 5, difficulty: 10, skill: 'Memory & Strategy', origin: 'S1', timeLimitSec: 720, seed: 4242, isBoss: false, status: 'playable' },
  { id: 43, gameId: 'number-wall', name: 'Number Wall Extreme', chapter: 5, difficulty: 10, skill: 'Arithmetic', origin: 'New', timeLimitSec: 720, seed: 4243, isBoss: false, status: 'playable' },
  { id: 44, gameId: 'balance-mancala', name: 'Balance Mancala Hard', chapter: 5, difficulty: 10, skill: 'Strategy', origin: 'S2', timeLimitSec: 720, seed: 4244, isBoss: false, status: 'playable' },
  { id: 45, gameId: 'memory-poker', name: 'Memory Poker', chapter: 5, difficulty: 9, skill: 'Memory & Probability', origin: 'S3', timeLimitSec: 480, seed: 4245, isBoss: false, status: 'playable' },
  { id: 46, gameId: 'scale-game', name: 'The Scale Game Hard', chapter: 5, difficulty: 10, skill: 'Logic', origin: 'S1', timeLimitSec: 600, seed: 4246, isBoss: false, status: 'playable' },
  { id: 47, gameId: 'the-heist', name: 'The Heist — High Security', chapter: 5, difficulty: 10, skill: 'Tactical Planning', origin: 'New', timeLimitSec: 720, seed: 4247, isBoss: false, status: 'playable' },
  { id: 48, gameId: 'virus-game', name: 'The Virus Game — Full Table', chapter: 5, difficulty: 10, skill: 'Social Deduction', origin: 'S1', timeLimitSec: 840, seed: 4248, isBoss: false, status: 'playable' },
  { id: 49, gameId: 'gauntlet-two', name: 'The Gauntlet II', chapter: 5, difficulty: 10, skill: 'Mixed', origin: 'S2/S3', timeLimitSec: 540, seed: 4249, isBoss: true, status: 'playable' },
  { id: 50, gameId: 'devils-plan-finale', name: "The Devil's Plan", chapter: 5, difficulty: 10, skill: 'All', origin: 'Meta', timeLimitSec: 1200, seed: 4250, isBoss: true, status: 'playable' }
];

export const chapters = [
  { id: 1, name: 'The Anteroom', subtitle: 'Learn the rules. Trust nothing.' },
  { id: 2, name: 'The Living Area', subtitle: 'Deduction, hidden information, first opponents.' },
  { id: 3, name: 'The Prison', subtitle: 'Plan carefully. Every move has a cost.' },
  { id: 4, name: 'The Death Room', subtitle: 'Sustained pressure. No easy answers.' },
  { id: 5, name: 'The Final Table', subtitle: 'Everything you have learned will be tested.' }
] as const;
