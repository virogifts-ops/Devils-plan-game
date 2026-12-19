# The Devil's Plan — Solo

A single-player, offline-first strategy and deduction campaign inspired by the games and tension of Netflix's *The Devil's Plan*. This is an unofficial fan project and is not affiliated with Netflix or JTBC.

## Current build

**The full 50-level campaign map is in place, with 18 playable levels so far.** The React + TypeScript + Vite PWA includes the shared game-module contract, deterministic puzzle generation, reusable timer/scoring engines, and an NPC testimony engine. Chapter 1 is playable from start to finish; the first eight Chapter 2 trials are also playable:

- Fragments of Memory
- Secret Code
- Color Link
- Spot the Difference
- Word Tower
- Symmetrical Puzzle
- Higher or Lower
- Piece Puzzle
- Loop Fence
- The Virus Game
- The Scale Game
- Secret Number
- Zoo
- Rules Race
- Number Wall
- Divine Test
- Balance Mancala (against minimax AI)

All ten Chapter 1 levels and the first eight Chapter 2 levels are playable. Progress is stored in IndexedDB with a localStorage fallback. The campaign uses sequential unlocks, timed trials, three-tier hints, star awards, and local campaign records. GitHub Actions runs unit tests and a production build on every push and pull request. Levels 14–50 are mapped and visible but remain under development.

## Run locally

```bash
npm install
npm run dev
npm run build
```

## Architecture principles

- Puzzle generation is deterministic: the same seed and config produce the same puzzle.
- Game logic lives behind the shared `GameModule` contract.
- The campaign shell does not need to know each game's internal state.
- Progress is stored locally on the device.
- The campaign is designed so one-star completion always permits progression; stars are for mastery, not access.

## Roadmap

1. Finish the remaining Chapter 2 deduction and strategy games.
2. Add replay history, achievements, and progress export/import.
3. Implement the planning, minimax AI, and gauntlet games in Chapters 3–4.
4. Build the three-stage finale and validate the full 50-level campaign.
5. Harden offline installation, accessibility, and mobile gameplay.

See the project brief in the repository history for the full 50-level campaign specification.