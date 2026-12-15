// Pure rules for The Cartographer's Twin Atlas: hit-testing, scoring, medals,
// difficulty and the round state machine. No DOM here, so node tests import it directly.

export const DIFFICULTIES = {
  relaxed: { id: 'relaxed', name: 'Relaxed Survey', hitRadius: 52, hints: 5, timeLimit: 0, missPenalty: 0, scoreMul: 1 },
  timed: { id: 'timed', name: 'Timed Expedition', hitRadius: 42, hints: 3, timeLimit: 240, missPenalty: 5, scoreMul: 1.5 },
  expert: { id: 'expert', name: 'Expert Cartographer', hitRadius: 32, hints: 2, timeLimit: 200, missPenalty: 10, scoreMul: 2.25 },
};

/** Nearest unfound difference within the effective radius of (x, y), or null. */
export function hitTest(diffs, found, x, y, difficultyId) {
  const base = DIFFICULTIES[difficultyId]?.hitRadius ?? 42;
  let best = null; let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    const reach = Math.max(base, d.r * 0.82);
    if (dist <= reach && dist < bestDist) { best = i; bestDist = dist; }
  });
  return best;
}

/** Five ways to play: three survey difficulties plus the daily plate and the atlas marathon. */
export const MODES = [
  { id: 'relaxed', name: 'Relaxed Survey', kind: 'difficulty' },
  { id: 'timed', name: 'Timed Expedition', kind: 'difficulty' },
  { id: 'expert', name: 'Expert Cartographer', kind: 'difficulty' },
  { id: 'daily', name: 'Daily Plate', kind: 'daily' },
  { id: 'marathon', name: 'Atlas Marathon', kind: 'marathon' },
];

/**
 * Combo-chain multiplier: consecutive finds without a miss multiply the points.
 * Chain 1 pays x1, each further link adds +0.25x, capped at x3 (chain of 9).
 * A miss breaks the chain back to zero.
 */
export function comboMultiplier(chain) {
  return 1 + Math.min(Math.max(chain - 1, 0), 8) * 0.25;
}

/** Points for a find: base + streak bonus, scaled by difficulty. */
export function findScore(streak, difficultyId) {
  const mul = DIFFICULTIES[difficultyId]?.scoreMul ?? 1;
  return Math.round((100 + Math.min(streak, 8) * 25) * mul);
}

/** Medal from elapsed seconds against the plate's gold par. */
export function medalFor(elapsed, par) {
  if (elapsed <= par) return 'gold';
  if (elapsed <= par * 1.7) return 'silver';
  if (elapsed <= par * 2.6) return 'bronze';
  return 'none';
}
export function starsFor(elapsed, par, mistakes) {
  const m = medalFor(elapsed, par);
  let stars = m === 'gold' ? 3 : m === 'silver' ? 2 : m === 'bronze' ? 1 : 1;
  if (mistakes >= 6 && stars > 1) stars -= 1;
  return Math.max(1, Math.min(3, stars));
}

/** Quadrant (0..3) containing a point, for the hint pulse. */
export function quadrantOf(x, y) { return (y >= 300 ? 2 : 0) + (x >= 400 ? 1 : 0); }

export function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * One round of one plate. States: 'playing' -> 'won' | 'lost' (timed modes only),
 * with 'paused' overlaying 'playing'. All transitions go through these methods.
 */
export class Round {
  constructor(scene, difficultyId = 'timed', seed = 1) {
    this.scene = scene;
    this.difficulty = DIFFICULTIES[difficultyId] ?? DIFFICULTIES.timed;
    this.seed = seed;
    this.swapped = seed % 2 === 0; // seeded variant: twin printed on the left
    this.found = new Set();
    this.mistakes = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.bestCombo = 0;
    this.flickerUses = 0;
    this.score = 0;
    this.hintsLeft = this.difficulty.hints;
    this.hintsUsed = 0;
    this.elapsed = 0;
    this.penalty = 0;
    this.state = 'playing';
    this.lastHint = null; // {index, quadrant}
  }
  get remaining() { return this.scene.diffs.length - this.found.size; }
  get clock() { return this.elapsed + this.penalty; }
  get timeLeft() { return this.difficulty.timeLimit ? this.difficulty.timeLimit - this.clock : Infinity; }

  tick(dt) {
    if (this.state !== 'playing') return this.state;
    this.elapsed += dt;
    if (this.timeLeft <= 0) this.state = 'lost';
    return this.state;
  }
  pause() { if (this.state === 'playing') this.state = 'paused'; return this.state; }
  resume() { if (this.state === 'paused') this.state = 'playing'; return this.state; }

  /** Mark a point in plate coordinates. Returns {result:'found'|'miss'|'ignored', index?, points?}. */
  mark(x, y) {
    if (this.state !== 'playing') return { result: 'ignored' };
    const index = hitTest(this.scene.diffs, this.found, x, y, this.difficulty.id);
    if (index === null) {
      this.mistakes += 1;
      this.streak = 0;
      this.penalty += this.difficulty.missPenalty;
      if (this.timeLeft <= 0) this.state = 'lost';
      return { result: 'miss', penalty: this.difficulty.missPenalty };
    }
    this.found.add(index);
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.bestCombo = Math.max(this.bestCombo, this.streak);
    const multiplier = comboMultiplier(this.streak);
    const points = Math.round(findScore(this.streak - 1, this.difficulty.id) * multiplier);
    this.score += points;
    if (this.remaining === 0) {
      this.state = 'won';
      const timeBonus = this.difficulty.timeLimit ? Math.max(0, Math.round(this.timeLeft)) * 2 : Math.max(0, 300 - Math.round(this.clock));
      this.score += timeBonus;
      this.timeBonus = timeBonus;
    }
    return { result: 'found', index, points, combo: this.streak, multiplier };
  }

  /** Spend a hint: pulses the quadrant of a random unfound difference. */
  hint(rand = Math.random) {
    if (this.state !== 'playing' || this.hintsLeft <= 0 || this.remaining === 0) return null;
    const open = this.scene.diffs.map((d, i) => i).filter((i) => !this.found.has(i));
    const index = open[Math.floor(rand() * open.length)];
    const d = this.scene.diffs[index];
    this.hintsLeft -= 1;
    this.hintsUsed += 1;
    this.score = Math.max(0, this.score - 40);
    this.lastHint = { index, quadrant: quadrantOf(d.x, d.y) };
    return this.lastHint;
  }

  summary() {
    return {
      state: this.state, found: this.found.size, remaining: this.remaining,
      mistakes: this.mistakes, score: this.score, clock: Math.round(this.clock),
      medal: this.state === 'won' ? medalFor(this.clock, this.scene.par) : 'none',
      stars: this.state === 'won' ? starsFor(this.clock, this.scene.par, this.mistakes) : 0,
      bestStreak: this.bestStreak, bestCombo: this.bestCombo, hintsUsed: this.hintsUsed, flickerUses: this.flickerUses,
    };
  }
}

/** Unlock rule: plate i opens when plate i-1 has at least one star (plate 0 always open). */
export function isUnlocked(index, progress) {
  if (index === 0) return true;
  return (progress?.[index - 1]?.stars ?? 0) > 0;
}
export function totalStars(progress) {
  return Object.values(progress ?? {}).reduce((n, p) => n + (p?.stars ?? 0), 0);
}

/** Date-seeded daily plate: same plate for everyone on the same local date. */
export function dailyPlateIndex(dateStr, plateCount) {
  let h = 2166136261;
  for (const ch of String(dateStr)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0) % plateCount;
}
export function todayKey(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * The surveyor's logbook: 24 achievements. Each watches one lifetime metric
 * (assembled by the UI from saved progress + stats) and unlocks at its goal.
 */
export const ACHIEVEMENTS = [
  { id: 'first-lie', icon: '🔍', name: 'First Lie Spotted', desc: 'Ring your first difference', metric: 'totalFound', goal: 1 },
  { id: 'sharp-eye', icon: '👁️', name: 'Sharp Eye', desc: 'Chart 25 differences', metric: 'totalFound', goal: 25 },
  { id: 'eagle-eye', icon: '🦅', name: 'Eagle Eye', desc: 'Chart 64 differences', metric: 'totalFound', goal: 64 },
  { id: 'every-lie', icon: '🗺️', name: 'Every Lie in the Atlas', desc: 'Chart all 108 differences', metric: 'totalFound', goal: 108 },
  { id: 'first-plate', icon: '⛵', name: 'First Plate Charted', desc: 'Complete any plate', metric: 'platesDone', goal: 1 },
  { id: 'half-atlas', icon: '🧭', name: 'Half the Atlas', desc: 'Complete 6 plates', metric: 'platesDone', goal: 6 },
  { id: 'whole-atlas', icon: '👑', name: 'Master of the Twin Atlas', desc: 'Complete all 12 plates', metric: 'platesDone', goal: 12 },
  { id: 'star-collector', icon: '⭐', name: 'Star Collector', desc: 'Earn 12 atlas stars', metric: 'totalStars', goal: 12 },
  { id: 'constellation', icon: '🌌', name: 'Constellation', desc: 'Earn 27 atlas stars', metric: 'totalStars', goal: 27 },
  { id: 'perfect-atlas', icon: '💫', name: 'Perfect Atlas', desc: 'Earn all 36 atlas stars', metric: 'totalStars', goal: 36 },
  { id: 'gold-rush', icon: '🥇', name: 'Gold Rush', desc: 'Win a gold medal', metric: 'goldMedals', goal: 1 },
  { id: 'gilded', icon: '🏆', name: 'Gilded Surveyor', desc: 'Win 6 gold medals', metric: 'goldMedals', goal: 6 },
  { id: 'combo-3', icon: '🔥', name: 'Combo Chain ×3', desc: 'Find 3 in a row without a miss', metric: 'bestCombo', goal: 3 },
  { id: 'combo-6', icon: '⚡', name: 'Combo Chain ×6', desc: 'Find 6 in a row without a miss', metric: 'bestCombo', goal: 6 },
  { id: 'combo-9', icon: '🌋', name: 'Unbroken Chain ×9', desc: 'Clear a plate with no miss at all', metric: 'bestCombo', goal: 9 },
  { id: 'flawless', icon: '🎯', name: 'Flawless Survey', desc: 'Win a plate with zero mistakes', metric: 'flawlessWins', goal: 1 },
  { id: 'no-pencil', icon: '✏️', name: 'No Pencil Needed', desc: 'Win a plate using no hints', metric: 'noHintWins', goal: 1 },
  { id: 'expert-hand', icon: '🎓', name: "Expert's Hand", desc: 'Win on Expert Cartographer', metric: 'expertWins', goal: 1 },
  { id: 'daily-ritual', icon: '📅', name: 'Daily Ritual', desc: 'Complete a Daily Plate', metric: 'dailyWins', goal: 1 },
  { id: 'daily-devotee', icon: '🗓️', name: 'Daily Devotee', desc: 'Complete 5 Daily Plates', metric: 'dailyWins', goal: 5 },
  { id: 'flicker-eye', icon: '👀', name: 'Flicker Eye', desc: 'Use flicker-compare 5 times', metric: 'flickerUses', goal: 5 },
  { id: 'lens-master', icon: '🔎', name: 'Lens Master', desc: 'Use flicker-compare 25 times', metric: 'flickerUses', goal: 25 },
  { id: 'marathoner', icon: '🏃', name: 'Atlas Marathoner', desc: 'Finish an Atlas Marathon run', metric: 'marathonWins', goal: 1 },
  { id: 'seasoned', icon: '📜', name: 'Seasoned Surveyor', desc: 'Win 20 surveys in all', metric: 'wins', goal: 20 },
];

/** Ids of achievements whose goal the metrics meet and that are not yet unlocked. */
export function newlyUnlocked(metrics, unlocked = {}) {
  return ACHIEVEMENTS
    .filter((a) => !unlocked[a.id] && (metrics?.[a.metric] ?? 0) >= a.goal)
    .map((a) => a.id);
}
