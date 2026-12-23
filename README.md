# The Devil's Plan — Solo

A mobile-first solo campaign of memory, deduction, probability and strategy inspired by the games and tension of Netflix's *The Devil's Plan*. This is an unofficial fan project and is not affiliated with Netflix or JTBC.

## Campaign catalogue

The campaign map contains 50 sequential trials across five chapters. Every level is connected to a playable game module; the later chapters mix dedicated interactive puzzles, strategy challenges and multi-stage gauntlets. New and revised modules remain subject to gameplay balancing and regression testing before being considered fully polished.

### Chapter 1 — The Anteroom (1–10)

1. Fragments of Memory
2. Word Tower
3. Secret Code
4. Number Wall
5. Higher or Lower
6. Color Link
7. Mini Sudoku
8. Question and Truth
9. The Scale Game
10. Lights Out

### Chapter 2 — The Contestants' Table (11–20)

11. The Virus Game
12. The Black Box
13. Secret Number
14. Habitat Logic
15. Secret Sequence
16. Knight's Tour
17. Divine Test
18. Count the Cubes
19. Count the Rectangles
20. Balance Mancala

### Chapter 3 — The Prison (21–30)

21. Laying Grass
22. Treasure Island
23. Big or Small
24. Equation Traffic Light
25. Card Janggi
26. Colour Block Jam
27. Gyul! Hap!
28. Weight of Words
29. Prison Break
30. The Death Room — Gauntlet

### Chapter 4 — The Death Room (31–40)

31. Bagh Chal
32. Halloween Monster
33. Cursed Grid
34. Zombie Virus
35. Equation Pyramid
36. Lie Detector
37. Cooperative Puzzle
38. Time Attack Sudoku
39. Magic Square 49
40. Equation Traffic Light II

### Chapter 5 — The Final Table (41–50)

41. Memory Poker
42. The Virus Game — Full Table
43. Secret Number Hard
44. Treasure Island II
45. The Scale Game Hard
46. Number Wall Extreme
47. Weight of Words Hard
48. Balance Mancala Hard
49. The Gauntlet II
50. The Devil's Plan — Finale

## Campaign rules

- Trials unlock in order. The campaign has a 30-minute clock that pauses while the app is in the background.
- Hints cost 1 life and require confirmation. Auto-clearing a trial costs 5 lives. Clearing a whole chapter earns 5 lives.
- Five failures on one trial can send you to the Secret Prison. A failed prison attempt or an expired campaign clock resets the campaign.
- Replaying a trial deals a fresh puzzle where the game supports seeded variation.
- Progress is saved on the device (localStorage, mirrored to IndexedDB). Choosing a contestant and player name joins the global leaderboard; the game remains playable offline and syncs scores when a connection returns.

## Star scoring

- 5 stars: clear within half the level time, without hints or failures.
- 4 stars: clear without hints, but not within the fast-clear threshold.
- 3 stars: clear after using a hint.
- Each failure deducts one star, with a minimum of 1 star for a successful manual clear.
- Paid life auto-completion awards 0 stars. An expired timer or an uncleared trial is not a successful clear.

## Run locally

```bash
npm install
npm run dev
npm test
npm run build
```

GitHub Actions runs unit tests and a production build on every push, then deploys to GitHub Pages.

## Architecture

- React + TypeScript + Vite progressive web app.
- Puzzle logic is separated from the campaign shell where practical.
- Seeded puzzle generation keeps a trial reproducible while replay seeds can produce a fresh challenge.
- The campaign shell handles lives, hints, timers, progression, scoring and saved progress.
- Any completed trial unlocks the next level, including a paid auto-clear; stars reward mastery rather than acting as a gate.
