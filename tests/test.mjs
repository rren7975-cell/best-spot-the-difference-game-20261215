// Node tests: plate/difference integrity, hit detection, scoring, state machine.
// Run: node tests/test.mjs
import assert from 'node:assert/strict';
import { SCENES, plateSVG, TOTAL_DIFFS } from '../game/src/scenes.js';
import {
  DIFFICULTIES, Round, hitTest, findScore, medalFor, starsFor,
  quadrantOf, formatTime, isUnlocked, totalStars,
} from '../game/src/logic.js';

let passed = 0;
const check = (name, fn) => { fn(); passed += 1; console.log(`ok - ${name}`); };

check('8 scenes x 8 differences = 64', () => {
  assert.equal(SCENES.length, 8);
  assert.equal(TOTAL_DIFFS, 64);
  for (const s of SCENES) assert.equal(s.diffs.length, 8, s.id);
});
check('scene ids/titles unique, pars sane', () => {
  assert.equal(new Set(SCENES.map((s) => s.id)).size, 8);
  assert.equal(new Set(SCENES.map((s) => s.title)).size, 8);
  for (const s of SCENES) assert.ok(s.par >= 60 && s.par <= 150, s.id);
});
check('every diff in bounds with label and type', () => {
  const types = new Set();
  for (const s of SCENES) for (const d of s.diffs) {
    assert.ok(d.x >= 20 && d.x <= 780 && d.y >= 20 && d.y <= 580, `${s.id} ${d.label}`);
    assert.ok(d.r >= 30 && d.r <= 70);
    assert.ok(d.label.length > 8 && d.type.length > 2);
    types.add(d.type);
  }
  for (const t of ['colour', 'missing', 'added', 'moved', 'pattern', 'count', 'text', 'resized'])
    assert.ok(types.has(t), `diff type ${t} used somewhere`);
});
check('diffs on a plate are separated (no overlapping rings)', () => {
  for (const s of SCENES) for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
    const a = s.diffs[i]; const b = s.diffs[j];
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 58, `${s.id}: ${a.label} vs ${b.label}`);
  }
});
check('both variants render rich, distinct SVG with no network refs', () => {
  for (const s of SCENES) {
    const a = plateSVG(s, 0, 'a-'); const b = plateSVG(s, 1, 'b-');
    assert.ok(a.length > 6000 && b.length > 6000, s.id);
    assert.notEqual(a.replaceAll('a-', 'x-'), b.replaceAll('b-', 'x-'), `${s.id} twin differs`);
    assert.ok(!/https?:/.test(a + b), `${s.id} has no URLs`);
  }
});
check('hitTest finds centres, misses far points, skips found', () => {
  const s = SCENES[0];
  assert.equal(hitTest(s.diffs, new Set(), s.diffs[3].x, s.diffs[3].y, 'timed'), 3);
  assert.equal(hitTest(s.diffs, new Set(), 400, 585, 'expert'), null);
  assert.equal(hitTest(s.diffs, new Set([3]), s.diffs[3].x, s.diffs[3].y, 'timed'), null);
});
check('expert radius is tighter than relaxed', () => {
  const s = SCENES[0]; const d = s.diffs[0];
  const off = 48; // beyond expert reach for this diff, inside relaxed
  assert.equal(hitTest(s.diffs, new Set(), d.x + off, d.y, 'expert'), null);
  assert.equal(hitTest(s.diffs, new Set(), d.x + off, d.y, 'relaxed'), 0);
});
check('scoring: streak and difficulty multipliers', () => {
  assert.equal(findScore(0, 'relaxed'), 100);
  assert.ok(findScore(3, 'timed') > findScore(0, 'timed'));
  assert.ok(findScore(0, 'expert') > findScore(0, 'timed'));
});
check('medals and stars follow par', () => {
  assert.equal(medalFor(70, 75), 'gold');
  assert.equal(medalFor(110, 75), 'silver');
  assert.equal(medalFor(180, 75), 'bronze');
  assert.equal(medalFor(400, 75), 'none');
  assert.equal(starsFor(70, 75, 0), 3);
  assert.equal(starsFor(70, 75, 9), 2);
  assert.equal(starsFor(400, 75, 0), 1);
});
check('round: full win path with streak, score and summary', () => {
  const r = new Round(SCENES[0], 'timed', 1);
  assert.equal(r.state, 'playing'); assert.equal(r.remaining, 8);
  for (const d of SCENES[0].diffs) assert.equal(r.mark(d.x, d.y).result, 'found');
  assert.equal(r.state, 'won'); assert.equal(r.remaining, 0);
  assert.equal(r.bestStreak, 8);
  const s = r.summary();
  assert.ok(s.score > 800); assert.equal(s.found, 8); assert.ok(s.stars >= 1);
  assert.equal(r.mark(10, 10).result, 'ignored');
});
check('round: miss costs penalty and breaks streak (timed), free when relaxed', () => {
  const r = new Round(SCENES[1], 'timed', 1);
  r.mark(SCENES[1].diffs[0].x, SCENES[1].diffs[0].y);
  const res = r.mark(400, 585);
  assert.equal(res.result, 'miss'); assert.equal(r.penalty, 5); assert.equal(r.streak, 0);
  const easy = new Round(SCENES[1], 'relaxed', 1);
  easy.mark(400, 585); assert.equal(easy.penalty, 0); assert.equal(easy.mistakes, 1);
});
check('round: clock expiry loses, pause freezes, hint spends', () => {
  const r = new Round(SCENES[2], 'expert', 2);
  assert.equal(r.swapped, true); // even seed prints twin on the left
  r.pause(); r.tick(50); assert.equal(r.elapsed, 0);
  r.resume(); r.tick(10); assert.equal(r.elapsed, 10);
  const hint = r.hint(() => 0);
  assert.ok(hint && hint.quadrant >= 0 && hint.quadrant <= 3);
  assert.equal(r.hintsLeft, DIFFICULTIES.expert.hints - 1);
  r.hint(() => 0); assert.equal(r.hint(() => 0), null); // out of hints
  r.tick(1000); assert.equal(r.state, 'lost');
});
check('quadrants, time format, unlocks, star totals', () => {
  assert.equal(quadrantOf(10, 10), 0); assert.equal(quadrantOf(700, 10), 1);
  assert.equal(quadrantOf(10, 500), 2); assert.equal(quadrantOf(700, 500), 3);
  assert.equal(formatTime(75), '1:15'); assert.equal(formatTime(9), '0:09');
  assert.equal(isUnlocked(0, {}), true);
  assert.equal(isUnlocked(1, {}), false);
  assert.equal(isUnlocked(1, { 0: { stars: 1 } }), true);
  assert.equal(totalStars({ 0: { stars: 3 }, 1: { stars: 2 } }), 5);
});
console.log(`\n${passed} tests passed`);
