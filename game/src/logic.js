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
    const points = findScore(this.streak - 1, this.difficulty.id);
    this.score += points;
    if (this.remaining === 0) {
      this.state = 'won';
      const timeBonus = this.difficulty.timeLimit ? Math.max(0, Math.round(this.timeLeft)) * 2 : Math.max(0, 300 - Math.round(this.clock));
      this.score += timeBonus;
      this.timeBonus = timeBonus;
    }
    return { result: 'found', index, points };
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
      bestStreak: this.bestStreak, hintsUsed: this.hintsUsed,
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
