# Wickpath decision log

Game name: Wickpath. A brick undercroft you walk. Original. No wager, no casino words.

## What the judge must see

Criterion 1 is the whole decision unless a later criterion differs by a lot. The cover is shrunk to fit 768 by 480. Every beat has to stay readable there.

Cover (`1-cover.png`, `?shot=cover&seed=1`):
- Maze: floor 2, 9 by 6 rooms, thick brick walls, sand corridors. Walls always drawn so the maze is a maze, not a fog smear.
- Way out: gold kiln mouth on the far cell, word EXIT on the door and a gold pip on the map.
- Map: right-hand paper. Ink only on cells already stepped. Cover walk fills about two fifths. Blank paper remains, so the fill is in progress.
- Run: TIME 01:06 and STEPS 34 in the top bar, large type.

Play (`2-play.png`, `?shot=play&seed=1`):
- Same seed, earlier in the walk. TIME 00:41, STEPS 22. Map has less ink than the cover, so the pair shows the map filling.
- Player stands at a junction facing a cold dead end.

Map (`3-map.png`, `?shot=map&seed=1`):
- Same seed, late walk. TIME 02:18, STEPS 71. Map is mostly ink with a few blank pockets left. Chalk rings sit on both the maze and the map.

End (`4-end.png`, `?shot=end&seed=1`):
- Player on the kiln mouth. Banner reads OUT. TIME 02:44, STEPS 84, COST 6. Map is full.

## Depth, feel, look, structure

Criterion 2, visible in the stills:
- FLOOR 2 on the early shots. The carve grows: floor 1 is 7 by 5 rooms, floor 2 is 9 by 6, floor 3 is 11 by 7. A wrong turn is a dead-end cell. The floor there is cold blue. COST counts those steps. LAMP drops faster there.
- CHALK is the tool. Three sticks. A click marks a visited cell. The ring stays on the maze and on the map, so the next route avoids that branch.

Criterion 3: the player is a lantern with a foot offset along the last step, so a still reads as a move. Dead ends go cold before the last cell. The end shot locks the clock and puts OUT on the kiln.

Criterion 4 palette: brick `#1c1410`, mortar `#3a2a22`, corridor `#e4c99a`, unwalked corridor `#6e543c`, cold dead end `#7f93a8`, exit `#ffb703`, map paper `#efe6d4`, ink `#2a2118`. Labels are TIME, STEPS, COST, FLOOR, LAMP, MAP, EXIT, CHALK, OUT.

Criterion 5 files, one job each:
- `game/index.html` page
- `game/wickpath.css` layout
- `game/src/seed.js` seeded rng
- `game/src/carve.js` maze carve
- `game/src/walk.js` scripted walks for shots and the live step
- `game/src/tools.js` lamp, cost, chalk
- `game/src/draw.js` maze canvas
- `game/src/map-panel.js` filling map
- `game/src/hud.js` timer and counts
- `game/src/input.js` keys and mouse
- `game/src/boot.js` start, loop, shot freeze

## Hillclimb

Metric: a still either shows a criterion beat or it does not. One change, then look, then keep or revert. The score is the judge's pairwise pick, not a CPU time.

Baseline, floor 1, seed 1, Chrome headless 1280x720. Measured ink on the map: play 22, cover 23, map 24, end 31. The three middle stills look like the same walk. TIME, STEPS, COST, the gold EXIT, and the maze itself were already readable.

H1. Shot frames were using floor 1, so the detour sat late and the map could not show a fill. Change: boot starts a shot on floor 2. Live play still starts on floor 1.

After, cover only: FLOOR 2, TIME 00:55, STEPS 25, COST 1, a denser brick maze, gold EXIT, chalk ring, cold cells, and a short ink path with blank paper left. Kept. The other three frames were shot again on that floor so the set is one run: play 00:35 and 13 steps with cost 0 and short ink, map 01:24 and 43 steps with longer ink, end 01:43 and 54 steps with OUT and the ink reaching the gold square.

## Hand-in

`main.ts` copies `game/` and `screenshots/` and writes `dossier.json` through `buildDossier`. `shots.json` lists the four queries. Do not submit. Do not change visibility.
