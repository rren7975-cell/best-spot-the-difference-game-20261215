// Node tests: plate/difference integrity, hit detection, scoring, state machine.
// Run: node tests/test.mjs
import assert from 'node:assert/strict';
import { SCENES, plateSVG, TOTAL_DIFFS } from '../game/src/scenes.js';
import {
  ACHIEVEMENTS, DIFFICULTIES, MODES, Round, comboMultiplier, dailyPlateIndex,
  hitTest, findScore, medalFor, newlyUnlocked, starsFor,
  quadrantOf, formatTime, isUnlocked, totalStars, todayKey,
} from '../game/src/logic.js';

let passed = 0;
const check = (name, fn) => { fn(); passed += 1; console.log(`ok - ${name}`); };

check('12 scenes x 9 differences = 108', () => {
  assert.equal(SCENES.length, 12);
  assert.equal(TOTAL_DIFFS, 108);
  for (const s of SCENES) assert.equal(s.diffs.length, 9, s.id);
});
check('scene ids/titles unique, pars sane', () => {
  assert.equal(new Set(SCENES.map((s) => s.id)).size, 12);
  assert.equal(new Set(SCENES.map((s) => s.title)).size, 12);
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
  for (const t of ['colour', 'missing', 'added', 'moved', 'pattern', 'count', 'text', 'resized',
    'rotation', 'shadow', 'reflection', 'swapped'])
    assert.ok(types.has(t), `diff type ${t} used somewhere`);
  assert.ok(types.size >= 12, 'at least 12 difference kinds');
});
check('diffs on a plate are separated (no overlapping rings)', () => {
  for (const s of SCENES) for (let i = 0; i < s.diffs.length; i++) for (let j = i + 1; j < s.diffs.length; j++) {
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
  assert.equal(r.state, 'playing'); assert.equal(r.remaining, 9);
  for (const d of SCENES[0].diffs) assert.equal(r.mark(d.x, d.y).result, 'found');
  assert.equal(r.state, 'won'); assert.equal(r.remaining, 0);
  assert.equal(r.bestStreak, 9); assert.equal(r.bestCombo, 9);
  const s = r.summary();
  assert.ok(s.score > 800); assert.equal(s.found, 9); assert.ok(s.stars >= 1);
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
check('combo chain multiplier grows, caps, and breaks on a miss', () => {
  assert.equal(comboMultiplier(0), 1);
  assert.equal(comboMultiplier(1), 1);
  assert.equal(comboMultiplier(3), 1.5);
  assert.equal(comboMultiplier(9), 3);
  assert.equal(comboMultiplier(20), 3);
  const r = new Round(SCENES[8], 'timed', 1);
  const a = r.mark(SCENES[8].diffs[0].x, SCENES[8].diffs[0].y);
  const b = r.mark(SCENES[8].diffs[1].x, SCENES[8].diffs[1].y);
  const c = r.mark(SCENES[8].diffs[2].x, SCENES[8].diffs[2].y);
  assert.deepEqual([a.combo, b.combo, c.combo], [1, 2, 3]);
  assert.equal(c.multiplier, 1.5);
  assert.ok(c.points > a.points, 'later chain links pay more');
  r.mark(400, 585);
  assert.equal(r.streak, 0, 'miss breaks the chain');
  assert.equal(r.bestCombo, 3);
});
check('24 achievements, unique, unlock by metric goal exactly once', () => {
  assert.equal(ACHIEVEMENTS.length, 24);
  assert.equal(new Set(ACHIEVEMENTS.map((a) => a.id)).size, 24);
  for (const a of ACHIEVEMENTS) assert.ok(a.name && a.desc && a.icon && a.goal >= 1, a.id);
  const none = newlyUnlocked({}, {});
  assert.equal(none.length, 0);
  const some = newlyUnlocked({ totalFound: 108, platesDone: 12, bestCombo: 9 }, {});
  for (const id of ['first-lie', 'every-lie', 'whole-atlas', 'combo-9']) assert.ok(some.includes(id), id);
  const again = newlyUnlocked({ totalFound: 108 }, { 'first-lie': '2026-01-01', 'sharp-eye': 'x', 'eagle-eye': 'x', 'every-lie': 'x' });
  assert.ok(!again.includes('first-lie'), 'already-unlocked stay locked out');
});
check('daily plate is date-seeded, stable and in range; five modes', () => {
  assert.equal(MODES.length, 5);
  assert.deepEqual(MODES.map((m) => m.id), ['relaxed', 'timed', 'expert', 'daily', 'marathon']);
  for (const d of ['2026-12-15', '2026-12-16', '2027-01-01', '2027-06-30']) {
    const i = dailyPlateIndex(d, SCENES.length);
    assert.ok(i >= 0 && i < 12, d);
    assert.equal(i, dailyPlateIndex(d, SCENES.length), 'same date, same plate');
  }
  assert.match(todayKey(new Date(2026, 11, 15)), /^2026-12-15$/);
});
check('new plates render as richly as the originals', () => {
  for (const s of SCENES.slice(8)) {
    assert.ok(plateSVG(s, 0, 'a-').length > 9000, s.id);
    assert.ok(plateSVG(s, 1, 'b-').length > 9000, s.id);
  }
});
console.log(`\n${passed} tests passed`);
