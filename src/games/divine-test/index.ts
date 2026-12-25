import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';

export interface DivineConfig {}
export interface DivineState {
  statements: { id: string; text: string }[];
  correctId: string;
  phase: 'play' | 'won' | 'lost';
}
export type DivineAction = { type: 'SELECT'; statementId: string };

type Template = { build: (rotate: number) => { texts: string[]; correct: number }; shuffle: boolean };
const templates: Template[] = [
  { shuffle: true, build: () => ({ texts: ['Exactly one of these three statements is false.', 'Exactly two of these three statements are false.', 'All three of these statements are false.'], correct: 1 }) },
  { shuffle: true, build: () => ({ texts: ['Exactly one of these three statements is true.', 'Exactly two of these three statements are true.', 'All three of these statements are true.'], correct: 0 }) },
  { shuffle: false, build: rotate => {
    const p = [rotate % 3, (rotate + 1) % 3, (rotate + 2) % 3];
    const texts: string[] = [];
    texts[p[0]] = `Statement ${p[1] + 1} is false.`;
    texts[p[1]] = `Statement ${p[2] + 1} is false.`;
    texts[p[2]] = `Statements ${p[0] + 1} and ${p[1] + 1} are both false.`;
    return { texts, correct: p[1] };
  }}
];
export const divineTest: GameModule<DivineState, DivineConfig, DivineAction> = {
  id: 'divine-test',
  meta: { name: 'Divine Test', chapter: 2, difficulty: 6, skills: ['logic', 'deduction'], origin: 'S3' },
  generate(seed) {
    const rng = mulberry32(seed);
    const template = templates[Math.floor(rng() * templates.length)];
    const built = template.build(Math.floor(rng() * 3));
    const order = [0, 1, 2];
    if (template.shuffle) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const statements = order.map((original, position) => ({ id: `claim-${position + 1}`, text: built.texts[original] }));
    const correctPosition = order.indexOf(built.correct);
    return { statements, correctId: `claim-${correctPosition + 1}`, phase: 'play' };
  },
  reduce(s, a) {
    if (s.phase !== 'play' || !s.statements.some(v => v.id === a.statementId)) return s;
    return { ...s, phase: a.statementId === s.correctId ? 'won' : 'lost' };
  },
  isWon: s => s.phase === 'won',
  isLost: s => s.phase === 'lost',
  hint(s, tier): HintPayload {
    const n = Number(s.correctId.split('-')[1]);
    return tier === 1
      ? { tier, type: 'nudge', text: `Claim ${n === 1 ? 2 : 1} cannot be the true one: if it were true, another claim would also have to be true.` }
      : tier === 2
        ? { tier, type: 'reveal', cell: [0, n - 1], text: `Claim ${n === 1 ? 2 : 1} is false. Recheck the remaining statements against one another.` }
        : { tier, type: 'solveStep', text: `If claim ${n} were true, which other claim would that force to be true as well? Test that implication before choosing.` };
  },
  progress: s => (s.phase === 'won' ? 1 : 0)
};