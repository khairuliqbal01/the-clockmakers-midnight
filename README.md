# the-clockmakers-midnight

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/khairuliqbal01/the-clockmakers-midnight/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/khairuliqbal01/the-clockmakers-midnight/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Clockmaker's Midnight** — a point-and-click adventure in three painted rooms. The great tower clock has stopped at midnight, hours before the Dawn Festival. You are Mira, the clockmaker's apprentice: find the key the clock itself is hiding, oil and re-gear the escapement in the right order, read the true hour from the Clock constellation, and ring the dawn bell — with a moonpetal in bloom for the Festival Dawn, or for the clock alone if you choose the Quiet Dawn. Master Ansel remembers every repair you make, and comments on the order you make them in.

- 3 rooms: the clock shop, the tower mechanism, the observatory roof
- 32 hotspots to examine (36 labelled in all), each with written description that changes as the night deepens
- 5 story puzzles, solved from the tale rather than by combining everything with everything
- 191 lines of dialogue and description, including Ansel's journal: 4 entries that open as your repair advances and can be re-read at any time
- An NPC with 19 memories — 12 tracking the repair itself, 7 recalling how you chose to do it (the journal read first, the bottle before the gear, the gear tried dry, the dial guessed, the slit opened early, the bell hesitated over, the town looked at before the bell)
- 2 endings: the Festival Dawn and the Quiet Dawn
- Examine / Take / Use / Talk verbs, a cursor that names what answers back, click-to-walk movement that never leaves you waiting
- Procedural canvas painting and WebAudio music-box sound — no assets, no network, no build step

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Play with mouse and keyboard: click the floor to walk, pick a verb (or press 1–4, right-click cycles), then click a labelled hotspot. Click an inventory item, then a hotspot, to use it there. Space advances dialogue.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`. Screenshots are real renders staged deterministically with `?shot=cover|rooftop|tower|dawn` (see `shots.json`).

## Source layout

- `game/src/config.js` — screen, layout bands, verbs, items, palette
- `game/src/world.js` — rooms, hotspots, walking, the five puzzles
- `game/src/dialogue.js` — every line, including Ansel's memory of your work
- `game/src/render.js` — the painted scenes, characters and interface
- `game/src/input.js` — pointer, verbs, inventory, keyboard
- `game/src/audio.js` — procedural music-box waltz and clock sounds
- `game/src/shots.js` — deterministic screenshot stages
- `game/src/main.js` — boot and the game loop

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
