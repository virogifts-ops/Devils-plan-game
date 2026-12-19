# The Devil's Plan — Solo

A single-player, offline-first strategy and deduction campaign inspired by the games and tension of Netflix's *The Devil's Plan*. This is an unofficial fan project and is not affiliated with Netflix or JTBC.

## Current build

**Phase 1 foundation is in progress.** The repository now contains a React + TypeScript + Vite PWA scaffold, the shared game-module contract, deterministic seeded generation, and the first playable game modules:

- Fragments of Memory
- Secret Code
- Color Link

The Chapter 1 campaign map lists all ten planned trials. Levels marked **Coming soon** are intentionally visible but not yet playable; the next build steps will implement those games and complete the progression/scoring systems.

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

1. Complete and test the Chapter 1 vertical slice.
2. Add the shared timer, scoring, hint economy, and IndexedDB persistence.
3. Implement the NPC testimony/deduction engine for Chapter 2.
4. Add planning and minimax strategy games.
5. Complete the finale and harden offline PWA behaviour.

See the project brief in the repository history for the full 50-level campaign specification.