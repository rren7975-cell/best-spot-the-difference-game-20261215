# The Cartographer's Twin Atlas

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/rren7975-cell/best-spot-the-difference-game-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/rren7975-cell/best-spot-the-difference-game-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game about a lying atlas. Every plate was printed twice, and the
second printing lies in exactly eight places. Survey both pictures side by side, ring
every difference, and earn stars and medals across **8 hand-drawn plates — 64 differences**
in all: Harbor at Dawn, Alpine Village, Night Market, The Observatory, Botanical
Glasshouse, Desert Caravan, Snowy Train Station and Coral Reef. Differences cover colour
changes, missing and added objects, moved and resized things, pattern swaps, counts and
altered signs. All art is original SVG drawn in code; all sound is WebAudio-synthesised.
No assets, no network.

## Play

Serve the repo and open the game (no build, no dependencies, works offline):

```sh
node serve.ts
# then open http://localhost:8080 in a desktop browser
```

Click **either picture** to ring a difference — markers (ring + ✓) appear on both plates,
with a big counter of how many remain and progress pips. Wrong marks cost time on timed
surveys; streaks multiply your score.

**Features:** atlas-map level select with stars, best times and sequential unlocks ·
three difficulties (Relaxed / Timed / Expert — smaller hit radius, fewer hints, bigger
score multiplier) · gold/silver/bronze par medals · limited quadrant hints · brass
magnifier lens (2.3×) · mistakes counter with time penalties · streak bonuses · pause,
restart and photo mode · win sheet with full stats and confetti · ambient pad + sound
effects with mute · progress in localStorage · seeded plate variants (`?seed=N` flips
which side the twin is printed on).

**Keyboard:** arrows/WASD move the survey crosshair (mirrored ghost on the twin),
`Enter`/`Space` mark, `H` hint, `M` magnifier, `P`/`Esc` pause, `R` restart, `F` photo mode.

## Develop

```sh
node tests/test.mjs   # 13 tests: 8×8 diff integrity, hit-testing, scoring, state machine
```

Layout: `game/index.html` (shell + styles), `game/src/scenes.js` (the eight plates as
pure SVG functions of variant), `game/src/logic.js` (pure rules), `game/src/main.js`
(UI), `game/src/audio.js` (synthesised sound). Screenshots are staged with
`?shot=title|play|market|win`.
