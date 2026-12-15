// The Cartographer's Twin Atlas — UI controller.
// Screens: atlas map (title + level select) -> survey (twin plates) -> win sheet,
// plus the surveyor's logbook (24 achievements). Five ways to play: three survey
// difficulties, the date-seeded Daily Plate and the 12-plate Atlas Marathon.
// Hold G (or the Flicker button) to flicker-compare the twin over the original;
// consecutive finds build a combo chain that multiplies points up to x3.
// ?shot=title|play|market|win stages a deterministic frame for screenshots;
// ?seed=N flips which side the twin is printed on (seeded plate variant).
import { SCENES, plateSVG, TOTAL_DIFFS } from './scenes.js';
import { ACHIEVEMENTS, DIFFICULTIES, Round, comboMultiplier, dailyPlateIndex, formatTime, isUnlocked, newlyUnlocked, todayKey, totalStars } from './logic.js';
import { sfx, setMuted, toggleAmbient } from './audio.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;
const SAVE_KEY = 'twin-atlas.save.v1';

let save = {
  progress: {}, difficulty: 'timed', muted: false, ambient: false,
  achievements: {}, dailyDone: null,
  stats: { wins: 0, flawlessWins: 0, noHintWins: 0, expertWins: 0, dailyWins: 0, marathonWins: 0, flickerUses: 0, bestCombo: 0, goldMedals: 0 },
};
try {
  const stored = JSON.parse(window.localStorage.getItem(SAVE_KEY) ?? '{}');
  save = { ...save, ...stored, stats: { ...save.stats, ...(stored.stats ?? {}) }, achievements: stored.achievements ?? {} };
} catch { /* fresh atlas */ }
function persist() { try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* private mode */ } }
setMuted(!!save.muted);

let round = null;
let sceneIndex = 0;
let lensOn = false;
let cross = { x: 400, y: 300, visible: false };
let raf = null; let lastT = 0;
let hintTimer = null;
let playMode = 'plate'; // 'plate' | 'daily' | 'marathon'
let marathonScore = 0;
let flickerTimer = null;

const panels = [$('panel-a'), $('panel-b')];
function announce(msg) { $('status').textContent = msg; }
function toast(html) { $('toast').innerHTML = html; }

/* ---------------- achievements logbook ---------------- */
function metrics() {
  const prog = Object.values(save.progress);
  return {
    totalFound: prog.reduce((n, p) => n + (p?.found ?? 0), 0),
    platesDone: prog.filter((p) => (p?.stars ?? 0) > 0).length,
    totalStars: totalStars(save.progress),
    goldMedals: save.stats.goldMedals ?? 0,
    bestCombo: save.stats.bestCombo ?? 0,
    flawlessWins: save.stats.flawlessWins ?? 0,
    noHintWins: save.stats.noHintWins ?? 0,
    expertWins: save.stats.expertWins ?? 0,
    dailyWins: save.stats.dailyWins ?? 0,
    flickerUses: save.stats.flickerUses ?? 0,
    marathonWins: save.stats.marathonWins ?? 0,
    wins: save.stats.wins ?? 0,
  };
}
function checkAchievements() {
  const fresh = newlyUnlocked(metrics(), save.achievements);
  fresh.forEach((id) => { save.achievements[id] = todayKey(); });
  if (fresh.length) persist();
  return fresh.map((id) => ACHIEVEMENTS.find((a) => a.id === id));
}
function renderLogbook() {
  const m = metrics();
  const earned = ACHIEVEMENTS.filter((a) => save.achievements[a.id]).length;
  $('logbook-head').textContent = `${earned} of ${ACHIEVEMENTS.length} achievements earned · ${m.totalFound} / ${TOTAL_DIFFS} differences charted · best combo chain ×${m.bestCombo}`;
  $('logbook-sub').textContent = `${earned} / ${ACHIEVEMENTS.length} achievements`;
  $('logbook-grid').innerHTML = ACHIEVEMENTS.map((a) => {
    const got = !!save.achievements[a.id];
    const prog = Math.min(m[a.metric] ?? 0, a.goal);
    return `<div class="ach ${got ? '' : 'locked'}"><span class="ic">${a.icon}</span>
      <span><b>${a.name}</b><span>${a.desc} · ${prog}/${a.goal}</span></span>
      ${got ? '<span class="tick">✓</span>' : ''}</div>`;
  }).join('');
}
function openLogbook() { renderLogbook(); $('overlay-logbook').classList.add('show'); }
function closeLogbook() { $('overlay-logbook').classList.remove('show'); }

/* ---------------- atlas map ---------------- */
function renderDiffRow() {
  $('diff-row').innerHTML = Object.values(DIFFICULTIES).map((d) => `
    <button class="diff-btn ${save.difficulty === d.id ? 'sel' : ''}" data-diff="${d.id}">
      <b>${d.name}</b><span>${d.timeLimit ? `${formatTime(d.timeLimit)} clock · miss +${d.missPenalty}s` : 'no clock · no penalties'} · ${d.hints} hints · ×${d.scoreMul}</span></button>`).join('');
  $('diff-row').querySelectorAll('[data-diff]').forEach((b) => b.addEventListener('click', () => {
    save.difficulty = b.dataset.diff; persist(); renderDiffRow(); sfx('click');
  }));
}
function starRow(n) {
  return `<span class="stars">${'★'.repeat(n)}<span class="off">${'★'.repeat(3 - n)}</span></span>`;
}
function renderMap() {
  const charted = Object.values(save.progress).reduce((n, p) => n + (p?.found ?? 0), 0);
  $('total-stars').textContent = `${totalStars(save.progress)} / ${SCENES.length * 3}`;
  $('total-found').textContent = `${charted} / ${TOTAL_DIFFS}`;
  $('levels').innerHTML = SCENES.map((s, i) => {
    const unlocked = isUnlocked(i, save.progress);
    const prog = save.progress[i] ?? {};
    return `<button class="level ${unlocked ? '' : 'locked'}" data-level="${i}" ${unlocked ? '' : 'disabled'}
        aria-label="${s.title}${unlocked ? '' : ' (locked)'}">
      <span class="num">${i + 1}</span>
      <span class="thumb">${plateSVG(s, 0, `thumb${i}-`)}</span>
      ${unlocked ? '' : '<span class="lock">🔒 Locked</span>'}
      <span class="meta"><span class="plate">${s.place}</span>
      <span class="name" style="display:block">${s.title}</span>
      <span class="row">${starRow(prog.stars ?? 0)}<span>9 diffs · gold ${formatTime(s.par)}${prog.best ? ` · best ${formatTime(prog.best)}` : ''}</span></span></span>
    </button>`;
  }).join('');
  $('levels').querySelectorAll('[data-level]').forEach((b) =>
    b.addEventListener('click', () => startRound(Number(b.dataset.level))));
  const next = SCENES.findIndex((s, i) => isUnlocked(i, save.progress) && !(save.progress[i]?.stars > 0));
  $('btn-continue').textContent = next === -1 ? 'Re-survey the atlas →' : `Plate ${next + 1}: ${SCENES[next].title} →`;
  $('btn-continue').onclick = () => startRound(next === -1 ? 0 : next);
  const dailyIdx = dailyPlateIndex(todayKey(), SCENES.length);
  $('daily-sub').textContent = `today: ${SCENES[dailyIdx].title}${save.dailyDone === todayKey() ? ' · done ✓' : ''} · 9 lies`;
  renderLogbook();
}
function showTitle() {
  stopClock(); stopFlicker(); playMode = 'plate';
  $('screen-game').style.display = 'none';
  $('screen-title').style.display = 'block';
  $('overlay-win').classList.remove('show');
  $('overlay-pause').classList.remove('show');
  document.body.classList.remove('photo');
  renderDiffRow(); renderMap();
  announce("The Cartographer's Twin Atlas. Choose a plate to survey.");
}

/* ---------------- survey ---------------- */
function variantFor(panelIdx) {
  // Original on the left, twin on the right — unless the seed swaps the printing.
  const twinSide = round.swapped ? 0 : 1;
  return panelIdx === twinSide ? 1 : 0;
}
function startRound(index, staged = null, mode = 'plate') {
  playMode = mode;
  sceneIndex = index;
  const scene = SCENES[index];
  round = new Round(scene, save.difficulty, seed + index);
  if (staged) Object.assign(round, staged);
  $('screen-title').style.display = 'none';
  $('screen-game').style.display = 'block';
  $('overlay-win').classList.remove('show');
  $('overlay-pause').classList.remove('show');
  $('hud-title').textContent = scene.title;
  const modeTag = mode === 'daily' ? ' · 📅 Daily Plate' : mode === 'marathon' ? ` · 🏃 Marathon ${index + 1}/12 · running ${marathonScore.toLocaleString()}` : '';
  $('hud-sub').textContent = `${scene.place} · ${round.difficulty.name}${round.swapped ? ' · twin printed left' : ''}${modeTag}`;
  $('hud-par').textContent = formatTime(scene.par);
  $('hud-diff').textContent = `${round.difficulty.hints} hints · miss ${round.difficulty.missPenalty ? `+${round.difficulty.missPenalty}s` : 'free'}`;
  $('cap-a').textContent = variantFor(0) ? 'The twin' : 'Original plate';
  $('cap-b').textContent = variantFor(1) ? 'The twin' : 'Original plate';
  panels.forEach((panel, i) => {
    panel.innerHTML = plateSVG(scene, variantFor(i), `panel${i}-`)
      + '<div class="crosshair"><i></i></div>';
  });
  cross = { x: 400, y: 300, visible: false };
  setLens(false); stopFlicker();
  toast(`Survey the plates — <b>9 differences</b> hide between them. Chain finds for combo points!`);
  refreshHUD(); drawMarkers(); updateCrosshair();
  announce(`${scene.title}. Nine differences to find.`);
  startClock();
}
function refreshHUD() {
  if (!round) return;
  $('hud-remain').textContent = round.remaining;
  $('hud-pips').innerHTML = round.scene.diffs.map((d, i) =>
    `<span class="pip ${round.found.has(i) ? 'found' : ''}"></span>`).join('');
  $('hud-score').textContent = round.score.toLocaleString();
  $('hud-streak').textContent = round.streak > 1 ? `×${round.streak} · ${comboMultiplier(round.streak)}×pts` : `×${round.streak}`;
  $('hud-miss').textContent = round.mistakes;
  $('hint-count').textContent = `(${round.hintsLeft} left)`;
  $('btn-hint').disabled = round.hintsLeft <= 0 || round.state !== 'playing';
  const timed = round.difficulty.timeLimit > 0;
  $('hud-time-k').textContent = timed ? 'Time left' : 'Elapsed';
  $('hud-time').textContent = formatTime(timed ? round.timeLeft : round.clock);
  $('stat-time').classList.toggle('warn', timed && round.timeLeft <= 30);
}
function drawMarkers() {
  panels.forEach((panel) => {
    panel.querySelectorAll('.marker,.hint-quad').forEach((el) => el.remove());
    round.found.forEach((i) => {
      const d = round.scene.diffs[i];
      const m = document.createElement('div');
      m.className = 'marker';
      m.style.left = `${(d.x / 800) * 100}%`;
      m.style.top = `${(d.y / 600) * 100}%`;
      panel.appendChild(m);
    });
  });
}
function markAt(x, y, panelIdx) {
  if (!round || round.state !== 'playing') return;
  const res = round.mark(x, y);
  if (res.result === 'found') {
    const d = round.scene.diffs[res.index];
    drawMarkers(); clearHint();
    sfx('found', round.streak);
    toast(`✓ <b>+${res.points}</b>${res.combo > 1 ? ` <b>🔥 combo ×${res.combo} (${res.multiplier}× pts)</b>` : ''} — ${d.label}. <b>${round.remaining} to go.</b>`);
    announce(`Found: ${d.label}. ${round.remaining} remaining.`);
    if (round.state === 'won') finishRound(true);
  } else if (res.result === 'miss') {
    sfx('miss');
    const panel = panels[panelIdx ?? 0];
    const xEl = document.createElement('div');
    xEl.className = 'miss-x'; xEl.textContent = '✕';
    xEl.style.left = `${(x / 800) * 100}%`; xEl.style.top = `${(y / 600) * 100}%`;
    panel.appendChild(xEl);
    setTimeout(() => xEl.remove(), 720);
    toast(res.penalty ? `✕ Not a difference — <b>+${res.penalty}s</b> on the clock.` : '✕ Not a difference. Keep surveying.');
    if (round.state === 'lost') finishRound(false);
  }
  refreshHUD();
}
function panelPoint(panel, ev) {
  const r = panel.getBoundingClientRect();
  return {
    x: Math.min(800, Math.max(0, ((ev.clientX - r.left) / r.width) * 800)),
    y: Math.min(600, Math.max(0, ((ev.clientY - r.top) / r.height) * 600)),
    px: ev.clientX - r.left, py: ev.clientY - r.top, rect: r,
  };
}
panels.forEach((panel, i) => {
  panel.addEventListener('click', (ev) => {
    const pt = panelPoint(panel, ev);
    cross = { x: pt.x, y: pt.y, visible: false };
    markAt(pt.x, pt.y, i);
  });
  panel.addEventListener('mousemove', (ev) => { if (lensOn) moveLens(panel, i, ev); });
  panel.addEventListener('mouseleave', () => { const l = $('lens'); if (l) l.style.display = 'none'; });
});

/* magnifier: a brass lens that re-renders the plate at 2.3x under the cursor */
function setLens(on) {
  lensOn = on;
  $('btn-lens').classList.toggle('on', on);
  if (!on) { const l = $('lens'); if (l) l.style.display = 'none'; }
}
function moveLens(panel, panelIdx, ev) {
  let lens = $('lens');
  if (!lens) {
    lens = document.createElement('div');
    lens.id = 'lens';
    lens.innerHTML = '<div class="lens-inner"></div>';
    document.body.appendChild(lens);
  }
  const pt = panelPoint(panel, ev);
  const zoom = 2.3;
  const inner = lens.querySelector('.lens-inner');
  inner.style.width = `${pt.rect.width * zoom}px`;
  inner.style.height = `${pt.rect.height * zoom}px`;
  inner.innerHTML = plateSVG(round.scene, variantFor(panelIdx), 'lens-');
  const svg = inner.querySelector('svg');
  svg.setAttribute('width', pt.rect.width * zoom);
  svg.setAttribute('height', pt.rect.height * zoom);
  inner.style.left = `${95 - pt.px * zoom}px`;
  inner.style.top = `${95 - pt.py * zoom}px`;
  lens.style.display = 'block';
  lens.style.left = `${ev.clientX + window.scrollX - 95}px`;
  lens.style.top = `${ev.clientY + window.scrollY - 95}px`;
  lens.style.position = 'absolute';
}

/* flicker-compare: hold G / the Flicker button and the twin flashes over the
   original plate, so changed details blink against their surroundings. */
function startFlicker() {
  if (!round || round.state !== 'playing' || flickerTimer) return;
  const originalIdx = round.swapped ? 1 : 0;
  const panel = panels[originalIdx];
  let overlay = panel.querySelector('.flicker-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'flicker-overlay';
    overlay.innerHTML = plateSVG(round.scene, 1, 'flicker-');
    panel.appendChild(overlay);
  }
  overlay.style.display = 'block';
  let on = true;
  overlay.style.opacity = '1';
  flickerTimer = setInterval(() => { on = !on; overlay.style.opacity = on ? '1' : '0'; }, 300);
  $('btn-flicker').classList.add('on');
  round.flickerUses += 1;
  save.stats.flickerUses = (save.stats.flickerUses ?? 0) + 1;
  persist();
  toast('👀 <b>Flicker-compare</b> — the twin blinks over the original. Release to stop.');
}
function stopFlicker() {
  if (flickerTimer) { clearInterval(flickerTimer); flickerTimer = null; }
  panels.forEach((panel) => {
    const overlay = panel.querySelector('.flicker-overlay');
    if (overlay) overlay.style.display = 'none';
  });
  const btn = $('btn-flicker');
  if (btn) btn.classList.remove('on');
}

/* hints */
function clearHint() {
  panels.forEach((p) => p.querySelectorAll('.hint-quad').forEach((el) => el.remove()));
  if (hintTimer) { clearTimeout(hintTimer); hintTimer = null; }
}
function useHint() {
  if (!round) return;
  const hint = round.hint();
  if (!hint) { toast('No hints left on this survey.'); return; }
  sfx('hint');
  clearHint();
  panels.forEach((panel) => {
    const q = document.createElement('div');
    q.className = 'hint-quad';
    q.style.left = `${(hint.quadrant % 2) * 50}%`;
    q.style.top = `${Math.floor(hint.quadrant / 2) * 50}%`;
    panel.appendChild(q);
  });
  toast(`✦ The surveyor's pencil circles a quadrant… <b>${round.hintsLeft} hints left.</b>`);
  hintTimer = setTimeout(clearHint, 4200);
  refreshHUD();
}

/* clock */
function startClock() {
  stopClock(); lastT = performance.now();
  const step = (t) => {
    raf = requestAnimationFrame(step);
    const dt = Math.min(0.1, (t - lastT) / 1000); lastT = t;
    if (round && round.state === 'playing' && !shot) {
      round.tick(dt);
      if (round.state === 'lost') finishRound(false);
      refreshHUD();
    }
  };
  raf = requestAnimationFrame(step);
}
function stopClock() { if (raf) cancelAnimationFrame(raf); raf = null; }

function finishRound(won) {
  const s = round.summary();
  stopFlicker();
  let freshAchievements = [];
  if (won) {
    sfx('win');
    const prev = save.progress[sceneIndex] ?? {};
    save.progress[sceneIndex] = {
      stars: Math.max(prev.stars ?? 0, s.stars),
      best: prev.best ? Math.min(prev.best, s.clock) : s.clock,
      found: round.scene.diffs.length,
      bestScore: Math.max(prev.bestScore ?? 0, s.score),
    };
    save.stats.wins = (save.stats.wins ?? 0) + 1;
    if (s.mistakes === 0) save.stats.flawlessWins = (save.stats.flawlessWins ?? 0) + 1;
    if (s.hintsUsed === 0) save.stats.noHintWins = (save.stats.noHintWins ?? 0) + 1;
    if (round.difficulty.id === 'expert') save.stats.expertWins = (save.stats.expertWins ?? 0) + 1;
    if (s.medal === 'gold') save.stats.goldMedals = (save.stats.goldMedals ?? 0) + 1;
    save.stats.bestCombo = Math.max(save.stats.bestCombo ?? 0, s.bestCombo);
    if (playMode === 'daily' && save.dailyDone !== todayKey()) {
      save.dailyDone = todayKey();
      save.stats.dailyWins = (save.stats.dailyWins ?? 0) + 1;
    }
    if (playMode === 'marathon') {
      marathonScore += s.score;
      if (sceneIndex === SCENES.length - 1) save.stats.marathonWins = (save.stats.marathonWins ?? 0) + 1;
    }
    persist();
    freshAchievements = checkAchievements();
  } else sfx('lose');
  const medalIcon = { gold: '🥇', silver: '🥈', bronze: '🥉', none: '🧭' }[s.medal];
  $('win-medal').textContent = won ? medalIcon : '⏳';
  $('win-title').textContent = won
    ? (s.medal === 'gold' ? 'Gold survey!' : s.medal === 'silver' ? 'Silver survey!' : 'Plate charted!')
    : 'The light has gone…';
  $('win-sub').textContent = won
    ? `${round.scene.title} — all 9 differences charted in ${formatTime(s.clock)} (gold par ${formatTime(round.scene.par)}).${playMode === 'marathon' ? ` Marathon running score: ${marathonScore.toLocaleString()}.` : ''}${playMode === 'daily' ? ' Daily Plate complete!' : ''}`
    : `${round.scene.title} — ${s.remaining} difference${s.remaining === 1 ? '' : 's'} stayed hidden. The atlas forgives; survey again.`;
  $('win-stars').innerHTML = won ? `${'★'.repeat(s.stars)}<span class="off">${'★'.repeat(3 - s.stars)}</span>` : '';
  $('win-stats').innerHTML = [
    [s.score.toLocaleString(), 'Score'], [formatTime(s.clock), 'Time'], [`${s.found} / 9`, 'Found'],
    [s.mistakes, 'Mistakes'], [`×${s.bestCombo}`, 'Best combo'], [s.hintsUsed, 'Hints used'],
  ].map(([v, k]) => `<div><div class="v">${v}</div><div class="k">${k}</div></div>`).join('');
  $('btn-win-next').style.display = won && sceneIndex < SCENES.length - 1 ? '' : 'none';
  $('btn-win-next').textContent = sceneIndex < SCENES.length - 1
    ? (playMode === 'marathon' ? `🏃 Marathon leg ${sceneIndex + 2}/12: ${SCENES[sceneIndex + 1].title} →` : `Next plate: ${SCENES[sceneIndex + 1].title} →`) : '';
  $('win-ach').innerHTML = freshAchievements.length
    ? freshAchievements.map((a) => `<span>${a.icon} Achievement: ${a.name}</span>`).join('') : '';
  $('confetti').innerHTML = won ? Array.from({ length: 46 }, (_, i) => {
    const cols = ['#e8b64c', '#c8433c', '#1f8a6d', '#2c7a8c', '#e88bb0'];
    return `<i style="left:${(i * 37) % 100}%;background:${cols[i % cols.length]};animation-duration:${1.6 + (i % 7) * 0.28}s;animation-delay:${(i % 9) * 0.09}s"></i>`;
  }).join('') : '';
  setTimeout(() => $('overlay-win').classList.add('show'), shot ? 0 : 650);
  refreshHUD();
}

/* crosshair (keyboard survey) */
function updateCrosshair() {
  panels.forEach((panel, i) => {
    const el = panel.querySelector('.crosshair');
    if (!el) return;
    el.style.display = cross.visible ? 'block' : 'none';
    el.classList.toggle('ghost', i === 1);
    el.style.left = `${(cross.x / 800) * 100}%`;
    el.style.top = `${(cross.y / 600) * 100}%`;
  });
}

/* controls */
$('btn-hint').addEventListener('click', useHint);
$('btn-lens').addEventListener('click', () => { setLens(!lensOn); toast(lensOn ? '🔍 Magnifier raised — hover a plate to inspect it.' : 'Magnifier lowered.'); });
$('btn-restart').addEventListener('click', () => startRound(sceneIndex));
$('btn-menu').addEventListener('click', showTitle);
$('btn-photo').addEventListener('click', () => document.body.classList.toggle('photo'));
$('btn-pause').addEventListener('click', pauseGame);
$('btn-resume').addEventListener('click', resumeGame);
$('btn-pause-map').addEventListener('click', showTitle);
$('btn-win-map').addEventListener('click', showTitle);
$('btn-win-again').addEventListener('click', () => startRound(sceneIndex));
$('btn-win-next').addEventListener('click', () => startRound(Math.min(SCENES.length - 1, sceneIndex + 1), null, playMode === 'marathon' ? 'marathon' : 'plate'));
$('btn-daily').addEventListener('click', () => startRound(dailyPlateIndex(todayKey(), SCENES.length), null, 'daily'));
$('btn-marathon').addEventListener('click', () => { marathonScore = 0; startRound(0, null, 'marathon'); });
$('btn-logbook').addEventListener('click', openLogbook);
$('btn-win-logbook').addEventListener('click', openLogbook);
$('btn-logbook-close').addEventListener('click', closeLogbook);
$('btn-flicker').addEventListener('pointerdown', (ev) => { ev.preventDefault(); startFlicker(); });
['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => $('btn-flicker').addEventListener(t, stopFlicker));
$('btn-mute').addEventListener('click', () => {
  save.muted = !save.muted; setMuted(save.muted); persist();
  $('btn-mute').textContent = save.muted ? '🔇 Muted' : '🔊 Sound';
});
$('btn-ambient').addEventListener('click', () => {
  save.ambient = !save.ambient; toggleAmbient(save.ambient); persist();
  $('btn-ambient').classList.toggle('on', save.ambient);
});
function pauseGame() {
  if (!round || round.state !== 'playing') return;
  round.pause(); $('overlay-pause').classList.add('show'); refreshHUD();
}
function resumeGame() {
  if (!round) return;
  round.resume(); $('overlay-pause').classList.remove('show'); refreshHUD();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });

document.addEventListener('keyup', (ev) => { if (ev.key.toLowerCase() === 'g') stopFlicker(); });
document.addEventListener('keydown', (ev) => {
  const inGame = $('screen-game').style.display !== 'none';
  if (!inGame || !round) return;
  const step = ev.shiftKey ? 10 : 34;
  const k = ev.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(k)) ev.preventDefault();
  if (k === 'arrowleft' || k === 'a') { cross.x = Math.max(0, cross.x - step); cross.visible = true; }
  else if (k === 'arrowright' || k === 'd') { cross.x = Math.min(800, cross.x + step); cross.visible = true; }
  else if (k === 'arrowup' || k === 'w') { cross.y = Math.max(0, cross.y - step); cross.visible = true; }
  else if (k === 'arrowdown' || k === 's') { cross.y = Math.min(600, cross.y + step); cross.visible = true; }
  else if (k === 'enter' || k === ' ') { cross.visible = true; markAt(cross.x, cross.y, 0); }
  else if (k === 'h') useHint();
  else if (k === 'g') { if (!ev.repeat) startFlicker(); }
  else if (k === 'm') setLens(!lensOn);
  else if (k === 'p' || k === 'escape') { round.state === 'paused' ? resumeGame() : pauseGame(); }
  else if (k === 'r') startRound(sceneIndex);
  else if (k === 'f') document.body.classList.toggle('photo');
  updateCrosshair();
});

/* ---------------- screenshot staging ---------------- */
const plateParam = Number.parseInt(params.get('plate') ?? '', 10);
function stageSave() {
  // A well-travelled atlas: eleven plates charted, plate XII open, logbook well filled.
  const stars = [3, 3, 3, 3, 2, 3, 2, 3, 2, 3, 2];
  save.progress = {};
  stars.forEach((st, i) => { save.progress[i] = { stars: st, best: 62 + i * 7, found: 9 }; });
  save.stats = { wins: 14, flawlessWins: 3, noHintWins: 6, expertWins: 2, dailyWins: 3, marathonWins: 0, flickerUses: 17, bestCombo: 7, goldMedals: 5 };
  save.achievements = {};
  checkAchievements();
  save.difficulty = 'timed';
}
function stageShot(name) {
  if (name === 'title') {
    stageSave();
    showTitle();
  } else if (name === 'play') {
    // Mid-hunt on the new Lighthouse Festival plate: 3 ringed, combo chain x3,
    // flicker-compare flashing the twin over the original.
    save.difficulty = 'timed';
    startRound(Number.isInteger(plateParam) ? Math.min(11, Math.max(0, plateParam)) : 8);
    [0, 2, 6].forEach((i) => { const d = round.scene.diffs[i]; round.mark(d.x, d.y); });
    round.elapsed = 74; round.mistakes = 0; round.penalty = 0;
    drawMarkers(); refreshHUD();
    startFlicker();
    const overlay = panels[round.swapped ? 1 : 0].querySelector('.flicker-overlay');
    if (overlay) overlay.style.opacity = '0.55'; // frozen mid-blink for the camera
    clearInterval(flickerTimer); flickerTimer = null;
    toast(`✓ <b>🔥 combo ×3 (1.5× pts)</b> — ${round.scene.diffs[6].label}. <b>6 to go.</b> 👀 Flicker-compare on.`);
  } else if (name === 'market') {
    save.difficulty = 'timed';
    startRound(2);
    [0, 5, 8].forEach((i) => { const d = round.scene.diffs[i]; round.mark(d.x, d.y); });
    round.elapsed = 57;
    drawMarkers(); refreshHUD();
    // staged hint quadrant (bottom-left, where the bowl stack hides) + raised lens
    round.hintsLeft = 2; refreshHUD();
    panels.forEach((panel) => {
      const q = document.createElement('div');
      q.className = 'hint-quad'; q.style.left = '0%'; q.style.top = '50%';
      panel.appendChild(q);
    });
    setLens(true);
    requestAnimationFrame(() => {
      const panel = panels[1]; const r = panel.getBoundingClientRect();
      moveLens(panel, 1, { clientX: r.left + r.width * 0.47, clientY: r.top + r.height * 0.58 });
      toast('✦ Hint spent — the pencil circles a quadrant. <b>6 to go.</b> 🔍 Magnifier raised.');
    });
  } else if (name === 'win') {
    // The surveyor's logbook over a gold win on the final plate.
    stageSave();
    startRound(11);
    round.scene.diffs.forEach((d) => round.mark(d.x, d.y));
    round.elapsed = 88; round.mistakes = 0; round.penalty = 0;
    round.state = 'won';
    drawMarkers(); finishRound(true);
    openLogbook();
  } else showTitle();
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
}

$('btn-mute').textContent = save.muted ? '🔇 Muted' : '🔊 Sound';
if (shot) stageShot(shot);
else showTitle();
