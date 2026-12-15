# The Cartographer's Twin Atlas

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/rren7975-cell/best-spot-the-difference-game-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/rren7975-cell/best-spot-the-difference-game-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game about a lying atlas. Every plate was printed twice, and the
second printing lies in exactly nine places. Survey both pictures side by side, ring
every difference, and earn stars, medals and achievements across **12 hand-drawn
plates — 108 differences** in all: Harbor at Dawn, Alpine Village, Night Market, The
Observatory, Botanical Glasshouse, Desert Caravan, Snowy Train Station, Coral Reef,
Lighthouse Festival, The Clockmaker's Workshop, Monsoon Railway and Aurora Camp.
Differences cover **12 kinds**: colour changes, missing and added objects, moved and
resized things, pattern swaps, counts, altered signs, rotations, shadows, reflections
and swapped colours. All art is original SVG drawn in code; all sound is
WebAudio-synthesised. No assets, no network.

## Play

Serve the repo and open the game (no build, no dependencies, works offline):

```sh
node serve.ts
# then open http://localhost:8080 in a desktop browser
```

Click **either picture** to ring a difference — markers (ring + ✓) appear on both plates,
with a big counter of how many remain and progress pips. Consecutive finds build a
**combo chain** that multiplies points up to ×3; a miss breaks the chain (and costs time
on timed surveys). Hold **G** (or the Flicker button) for **flicker-compare**: the twin
flashes over the original so changed details blink against their surroundings.

**Five ways to play:** Relaxed Survey · Timed Expedition · Expert Cartographer (smaller
hit radius, fewer hints, bigger score multiplier) · **Daily Plate** (date-seeded, the
same plate all day) · **Atlas Marathon** (all 12 plates back to back, one running score).

**Features:** atlas-map level select with stars, best times and sequential unlocks ·
**24 achievements** in the surveyor's logbook (progress bars, persisted) · combo-chain
scoring · flicker-compare · gold/silver/bronze par medals · limited quadrant hints ·
brass magnifier lens (2.3×) · mistakes counter with time penalties · pause, restart and
photo mode · win sheet with full stats, newly-earned achievements and confetti ·
ambient pad + sound effects with mute · progress, stats and achievements in
localStorage · seeded plate variants (`?seed=N` flips which side the twin is printed on).

**Keyboard:** arrows/WASD move the survey crosshair (mirrored ghost on the twin),
`Enter`/`Space` mark, `H` hint, `M` magnifier, hold `G` flicker-compare, `P`/`Esc`
pause, `R` restart, `F` photo mode.

## Develop

```sh
node tests/test.mjs   # 17 tests: 12×9 diff integrity, 12 kinds, hit-testing, combo, achievements, daily seed
```

Layout: `game/index.html` (shell + styles), `game/src/scenes.js` (the twelve plates as
pure SVG functions of variant), `game/src/logic.js` (pure rules: difficulties, combo
chains, 24 achievements, daily seed, five modes), `game/src/main.js` (UI),
`game/src/audio.js` (synthesised sound). Screenshots are staged with
`?shot=title|play|market|win` (atlas map · Lighthouse Festival mid-hunt with
flicker-compare and combo chain · Night Market with hint + magnifier · achievements
logbook).
