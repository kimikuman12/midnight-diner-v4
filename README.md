# MIDNIGHT DINER v4 — spot what the dark swapped in the same diner car before dawn: 12 cars, 96 dishes, 48 passengers, 12 ranks

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kimikuman12/midnight-diner-v4/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kimikuman12/midnight-diner-v4/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A night-train diner spot-the-difference game. The dark swaps **9 things** in the
same diner car every night — a dish, a hat, a jar colour, a picture, the clock,
a lamp, a plant, luggage stripes, a menu price. Spot them all before dawn.

- **12 cars** — Soup Sleeper to Dawn Dessert, each with its own menu and timer
- **96 dishes** — 24 bases × 4 services (chef's / smoked / garden / midnight)
- **48 passengers** — named, hatted, four to a car, plus one small cat
- **12 ranks** — Dishwasher to Diner Legend
- Click a difference in either panel, 3 paw hints per car, score + time bonus

Play: open `game/index.html`. Counts: `node main.ts --check`.
Screenshots: `node render-shots.mjs` (own stdlib renderer, 1280×720).
Dossier: `node main.ts` copies `game/` + `screenshots/` to `$MAKEFUN_OUTPUT_DIR`
(default `/output`) and writes `dossier.json` there via `vendor/makefun-game.ts`.

MIT licensed.
