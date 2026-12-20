# The Devil's Plan — Solo

A single-player strategy and deduction campaign inspired by the games and tension of Netflix's *The Devil's Plan*. This is an unofficial fan project and is not affiliated with Netflix or JTBC.

## Current build

The full 50-level campaign map is in place, with **18 playable trials** so far. It is a React + TypeScript + Vite PWA with a shared game-module contract, deterministic puzzle generation, reusable timer/scoring engines and an NPC testimony engine.

**Chapter 1 (levels 1–10)**

1. Fragments of Memory
2. Word Tower
3. Secret Code
4. Symmetrical Puzzle
5. Higher or Lower
6. Color Link
7. Piece Puzzle
8. Number Wall
9. The Scale Game
10. Count the Rectangles

**Chapter 2 (levels 11–18 playable)**

11. The Virus Game
12. The Black Box
13. Secret Number
14. Zoo
15. Rules Race
16. Number Wall II
17. Divine Test
18. Balance Mancala (against a minimax AI)

Levels 19–50 are mapped and visible but still under development.

## How the campaign works

- Trials unlock in order. You have a 60-minute campaign clock (it pauses while the app is in the background), 10 lives, and a time limit on each trial.
- Hints cost 1 life. Auto-clearing a trial costs 5 lives. Clearing a whole chapter earns 5 lives.
- Five failures on one trial send you to the Secret Prison; a wrong answer there, or running out the campaign clock, resets the campaign.
- Replaying a trial always deals a different puzzle.
- Progress is stored on the device (localStorage, mirrored to IndexedDB). Choosing a contestant and a player name joins the global leaderboard; the game stays playable offline and syncs scores when a connection returns.

## Run locally

```bash
npm install
npm run dev
npm test
npm run build
```

GitHub Actions runs the unit tests and a production build on every push, then deploys to GitHub Pages.

## Architecture principles

- Puzzle generation is deterministic: the same seed and config produce the same puzzle.
- Game logic lives behind the shared `GameModule` contract (`generate`, `reduce`, `isWon`, `isLost`, `hint`, `progress`).
- The campaign shell does not need to know each game's internal state.
- Progress is stored locally on the device.
- One-star completion always permits progression; stars are for mastery, not access.

## Roadmap

1. Finish the remaining Chapter 2 deduction and strategy games.
2. Add replay history, achievements, and progress export/import.
3. Implement the planning, minimax AI, and gauntlet games in Chapters 3–4.
4. Build the three-stage finale and validate the full 50-level campaign.
5. Harden offline installation, accessibility, and mobile gameplay.
