# Lantern Tide

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/akbarsahid664-ctrl/lantern-tide-fishing/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/akbarsahid664-ctrl/lantern-tide-fishing/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

A dusk fishing game for the [make.fun best fishing game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200)
([competition page](https://make.fun/c/best-fishing-game-20261213-1200)).
You keep the lantern pier: choose a spot, an hour and a bait, cast into
water that answers differently, read the bite, then fight the fish by
reeling in its rest windows and easing off its surges. The basket fills,
the logbook remembers twelve species, and the pier shop turns the day's
catch into better rods, stronger line and stranger bait.

## Play in 30 seconds

1. **Hold** SPACE, the mouse, or your finger anywhere — a power meter
   fills. **Let go** to cast. Mid power is plenty for a first fish.
2. **Watch the bobber.** Small dips are nibbles, ignore them. When it
   dives under with a bell and a **!**, tap fast to strike.
3. **Reel by reading.** Hold to reel while the fish **RESTS** (green
   HUD, soft chime). Let go through its **SURGE** (red HUD, screen
   shake) or the line snaps in the hatched danger zone. Never let the
   line go slack while it pulls.
4. The catch lands in your **basket**. Sell it in the **Shop** for
   coins, buy bait, rods and line, and fill the **Logbook** — all 12
   species, each with its spot, hour and bait hint.

On-screen coaching walks a new player through the first catch; every
action also works by touch (spot tabs, bait readout, Logbook / Shop /
help / mute buttons), and portrait phones get a turn-sideways nudge.

## Run it (demo)

No build step, no network requests, no asset files. Clone and serve:

```sh
git clone https://github.com/akbarsahid664-ctrl/lantern-tide-fishing
cd lantern-tide-fishing
node serve.ts   # http://localhost:8080/
```

Any static file server over `game/` works the same. Competition page:
https://make.fun/c/best-fishing-game-20261213-1200

![Mid-fight: a thorn pike surging at dusk](screenshots/1-fight.jpg)
![The bite: bobber diving at dawn](screenshots/2-strike.jpg)
![Landed: the moon eel at the lantern pier](screenshots/3-night-catch.jpg)
![The pier shop: sell the basket, buy the edge](screenshots/4-shop.jpg)

## Controls in full

- **Hold SPACE / mouse** to charge a cast, **release** to throw. Far
  water holds bigger, rarer fish; wind drifts the bobber.
- **Wait** — shadows gather and nibbles dip the bobber a little. The real
  bite drags it under with a bell: **strike fast** for a perfect hook.
- **Fight by reading**: hold to reel while the fish **RESTS**, release
  through its **SURGE** or the line snaps, and never let it go slack
  while it pulls or the hook shakes loose.
- **1 / 2 / 3** — Willow Shallows, Stone Deep, Lantern Pier. Spots and
  hours matter: dawn and dusk feed, night belongs to eels and tetras.
  Every five casts the light turns to the next hour.
- **Q** bait (worm, sweet corn, glow grub, spinner lure), **L** logbook,
  **B** shop (sell the basket, buy gear), **H** help, **M** mute.
- Twelve species with their own silhouettes, tempers and tastes — from
  the Reed Minnow to Old Grandfather, the sturgeon under the far shelf.

## Layout

- `game/` — the static game (no build step, no network requests, no
  asset files; every fish, sound and sunset is drawn or synthesised).
  - `game/src/species.js` — spots, hours, bait, rods, line, 12 fish
  - `game/src/state.js` — cast, bite, fight, basket, shop rules
  - `game/src/scene.js` — sky, water, pier, angler, bending rod
  - `game/src/fish-art.js` — each species drawn from its own row
  - `game/src/render.js` — line, bobber, hooked fish, frame composition
  - `game/src/panels.js` — top bar, tension meter, logbook, shop, help
  - `game/src/input.js`, `game/src/audio.js`, `game/src/shots.js`,
    `game/src/rng.js`, `game/src/main.js`
- `screenshots/` — real renders (`?shot=cover|bite|shop|landed&seed=7`).
- `main.ts` — hand-in: copies `game/` + `screenshots/` to the output and
  writes `dossier.json` via `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.
