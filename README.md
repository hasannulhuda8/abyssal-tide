# ABYSSAL TIDE — The Last Day at Lumina Bay

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/hasannulhuda8/abyssal-tide/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/hasannulhuda8/abyssal-tide/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A storybook coastal-diorama fishing game. One golden day at a bioluminescent
bay: cast from the little pier, hook eight glowing species at different
depths, win the timing-ring reel duel, fill the catch log, sell the day's
worth at the Tide Shop and upgrade your gear — earn 1,200 coins before
last light.

## Play
Open `game/index.html` in desktop Chrome (static files, no network), or
serve locally with `node serve.ts` and open http://localhost:8080.

- Hold **SPACE** (or mouse) to aim the cast — farther means deeper water
  and richer fish. Release to throw.
- When a fish takes the lure, press **SPACE** as the shrinking ring crosses
  the golden zone. Perfect presses calm the line; misses raise tension.
  Full tension snaps the line.
- **S** sells the catch, **U** points at the Tide Shop, **M** mutes,
  **R** starts a new day after the summary.

## The eight fish
Sunfin Minnow (8) · Glass Koi (22) · Coral Pike (35) · Moon Jellyfish (60) ·
Ember Eel (85) · Crown Tuna (140) · Abyss Ray (300) · Lumina Leviathan (650).

## Upgrades
Calibrated Reel, Kevlar Line, Prismatic Bait, Deep Cooler (+25% catch
value) and Mini Sonar (reveals the deep giants).

## Structure
- `game/src/fish.js` — species data and hand-drawn canvas sprites
- `game/src/scene.js` — sky, layered water, pier, coral, light rays
- `game/src/ui.js` — dockside HUD, catch log, tide shop, panels
- `game/src/audio.js` — WebAudio synth (no audio files)
- `game/src/main.js` — game loop, cast/bite/reel mechanics, day cycle
- `main.ts` — packages `game/` + `screenshots/` and writes the dossier

MIT licensed. Built for the make.fun best-fishing-game bounty.
