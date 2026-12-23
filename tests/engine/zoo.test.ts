import { describe, expect, it } from 'vitest';
import { zoo, type Habitat, type ZooState } from '../../src/games/zoo';

const habitats: Habitat[] = ['forest', 'water', 'savannah'];

function validAssignments(state: ZooState): Record<string, Habitat>[] {
  const results: Record<string, Habitat>[] = [];
  const counts: Record<Habitat, number> = { forest: 0, water: 0, savannah: 0 };
  const current: Record<string, Habitat> = {};
  function visit(index: number) {
    if (index === state.animals.length) {
      if (habitats.every(h => counts[h] === 3)) results.push({ ...current });
      return;
    }
    const animal = state.animals[index];
    for (const habitat of animal.allowed) {
      if (counts[habitat] >= 3) continue;
      current[animal.id] = habitat;
      counts[habitat]++;
      visit(index + 1);
      counts[habitat]--;
      delete current[animal.id];
    }
  }
  visit(0);
  return results;
}

function clueMatches(clue: ZooState['clues'][number], assignment: Record<string, Habitat>) {
  if (clue.kind === 'in') return assignment[clue.a] === clue.habitat;
  if (clue.kind === 'not') return assignment[clue.a] !== clue.habitat;
  if (clue.kind === 'same') return assignment[clue.a] === assignment[clue.b!];
  if (clue.kind === 'different') return assignment[clue.a] !== assignment[clue.b!];
  const aIn = assignment[clue.a] === clue.habitat;
  const bIn = assignment[clue.b!] === clue.habitat;
  return clue.kind === 'one' ? aIn !== bIn : !aIn && !bIn;
}

describe('Zoo habitat deduction', () => {
  it('generates sensible habitats and a unique solution for different seeds', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const state = zoo.generate(seed, { count: 9 });
      expect(state.animals).toHaveLength(9);
      expect(state.animals.every(animal => animal.allowed.length > 0)).toBe(true);
      expect(habitats.every(h => state.animals.filter(animal => state.solution[animal.id] === h).length === 3)).toBe(true);
      expect(state.animals.every(animal => animal.allowed.includes(state.solution[animal.id]))).toBe(true);
      expect(state.clues.length).toBeGreaterThan(0);
      expect(state.clues.every(clue => clueMatches(clue, state.solution))).toBe(true);
      const remaining = validAssignments(state).filter(assignment => state.clues.every(clue => clueMatches(clue, assignment)));
      expect(remaining).toHaveLength(1);
      expect(remaining[0]).toEqual(state.solution);
    }
  });

  it('rejects unsuitable habitats and wins only when every animal is correctly placed', () => {
    const state = zoo.generate(42, { count: 9 });
    const fox = state.animals.find(animal => animal.id === 'fox')!;
    const unsuitable = habitats.find(h => !fox.allowed.includes(h))!;
    const rejected = zoo.reduce(state, { type: 'ASSIGN', animalId: fox.id, habitat: unsuitable });
    expect(rejected.assignments[fox.id]).toBeUndefined();

    const completed = state.animals.reduce((current, animal) =>
      zoo.reduce(current, { type: 'ASSIGN', animalId: animal.id, habitat: state.solution[animal.id] }), state);
    expect(zoo.isWon(completed)).toBe(true);
  });
});
