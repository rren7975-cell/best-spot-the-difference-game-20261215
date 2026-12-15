// The Cartographer's Twin Atlas — twelve hand-drawn SVG plates, each printed twice.
// Every plate is a pure function of (variant, prefix): variant 0 is the surveyor's
// original, variant 1 is the twin with exactly nine deliberate alterations (108 in all).
// Coordinates live in an 800x600 plate space; diffs carry the centre of each change.

const R = (x, y, w, h, f, rx = 0, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${o}"/>`;
const C = (x, y, r, f, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
const E = (x, y, rx, ry, f, o = 1) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" opacity="${o}"/>`;
const P = (pts, f, o = 1) => `<polygon points="${pts}" fill="${f}" opacity="${o}"/>`;
const LN = (x1, y1, x2, y2, s, w = 3, o = 1) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
const PA = (d, f, o = 1) => `<path d="${d}" fill="${f}" opacity="${o}"/>`;
const PS = (d, s, w = 3, o = 1, fill = 'none') => `<path d="${d}" fill="${fill}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const TX = (x, y, t, size, f, anchor = 'middle', weight = 'bold', spacing = 2) =>
  `<text x="${x}" y="${y}" font-family="Georgia,'Times New Roman',serif" font-size="${size}" font-weight="${weight}" letter-spacing="${spacing}" fill="${f}" text-anchor="${anchor}">${t}</text>`;

function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function stars(seed, n, ymax, col = '#ffffff') {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) s += C(20 + r() * 760, 15 + r() * ymax, 1 + r() * 2.2, col, 0.35 + r() * 0.65);
  return s;
}
const cloud = (x, y, s, f, o = 0.92) =>
  `<g opacity="${o}" fill="${f}">${E(x, y, 52 * s, 20 * s, f)}${E(x - 34 * s, y + 6 * s, 34 * s, 15 * s, f)}${E(x + 36 * s, y + 6 * s, 38 * s, 16 * s, f)}${E(x + 2 * s, y - 13 * s, 34 * s, 18 * s, f)}</g>`;
const gull = (x, y, s, col = '#33414f') => PS(`M${x - 16 * s} ${y} Q${x - 6 * s} ${y - 10 * s} ${x} ${y} Q${x + 6 * s} ${y - 10 * s} ${x + 16 * s} ${y}`, col, 3 * s);
const pine = (x, y, s, dark = '#1e4d3a', lite = '#2c6e50') =>
  `${R(x - 4 * s, y - 18 * s, 8 * s, 20 * s, '#5b3a24')}${P(`${x},${y - 118 * s} ${x - 30 * s},${y - 52 * s} ${x + 30 * s},${y - 52 * s}`, dark)}${P(`${x},${y - 92 * s} ${x - 36 * s},${y - 22 * s} ${x + 36 * s},${y - 22 * s}`, lite)}${P(`${x},${y - 62 * s} ${x - 40 * s},${y} ${x + 40 * s},${y}`, dark)}`;
const roundTree = (x, y, s, leaf = '#3d7a44', hi = '#5da05e') =>
  `${R(x - 5 * s, y - 42 * s, 10 * s, 44 * s, '#6b4429')}${C(x, y - 78 * s, 42 * s, leaf)}${C(x - 32 * s, y - 52 * s, 28 * s, hi)}${C(x + 32 * s, y - 54 * s, 30 * s, leaf)}${C(x - 12 * s, y - 92 * s, 16 * s, hi, 0.8)}`;
const lamp = (x, y, s, lit = true) =>
  `${LN(x, y, x, y - 92 * s, '#2c3542', 6 * s)}${C(x, y - 104 * s, 13 * s, lit ? '#ffd97a' : '#8b95a3')}${lit ? C(x, y - 104 * s, 26 * s, '#ffd97a', 0.22) : ''}${P(`${x - 16 * s},${y - 112 * s} ${x + 16 * s},${y - 112 * s} ${x},${y - 132 * s}`, '#2c3542')}`;
const flower = (x, y, s, petal, centre = '#ffd166') => {
  let s2 = LN(x, y, x, y - 26 * s, '#3d7a44', 4 * s);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; s2 += E(x + Math.cos(a) * 11 * s, y - 34 * s + Math.sin(a) * 11 * s, 9 * s, 6 * s, petal); }
  return s2 + C(x, y - 34 * s, 7 * s, centre);
};
const windowLit = (x, y, w, h, lit, frame = '#3a2c20') =>
  `${R(x - 3, y - 3, w + 6, h + 6, frame, 3)}${R(x, y, w, h, lit ? '#ffd97a' : '#31445c', 2)}${LN(x + w / 2, y, x + w / 2, y + h, frame, 3)}${LN(x, y + h / 2, x + w, y + h / 2, frame, 3)}`;
const grad = (p, id, stops, vertical = true) =>
  `<linearGradient id="${p}${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const waves = (y, col, o = 0.5, seed = 7) => {
  const r = rng(seed); let s = '';
  for (let i = 0; i < 26; i++) { const x = 15 + r() * 750, yy = y + r() * 150, w = 22 + r() * 46; s += PS(`M${x} ${yy} q${w / 2} ${-7} ${w} 0`, col, 3, o * (0.4 + r() * 0.6)); }
  return s;
};
const grass = (y, seed = 3, col = '#4a8a4f') => {
  const r = rng(seed); let s = '';
  for (let i = 0; i < 60; i++) { const x = 10 + r() * 780, yy = y + r() * 70; s += PS(`M${x} ${yy} q3 -14 8 -18 M${x + 6} ${yy} q0 -14 -5 -19`, col, 2.4, 0.75); }
  return s;
};

/* ---------------- 1 · Harbor at Dawn ---------------- */
function harbor(v, p) {
  const stripe = v ? '#1f7a8c' : '#c8433c';
  return `<defs>${grad(p, 'sky', [[0, '#2e4a7a'], [0.45, '#7fa8c9'], [0.78, '#f2b879'], [1, '#ffd9a0']])}${grad(p, 'sea', [[0, '#e8a56b'], [0.25, '#4f7fa3'], [1, '#274b6b']])}</defs>
  ${R(0, 0, 800, 600, `url(#${p}sky)`)}${stars(11, 26, 120, '#ffe9c4')}
  ${C(620, 118, v ? 34 : 44, v ? '#ff8fab' : '#ffcf6e')}${C(620, 118, v ? 52 : 66, v ? '#ff8fab' : '#ffcf6e', 0.25)}
  ${cloud(170, 82, 0.9, '#f7d9c4', 0.85)}${cloud(430, 58, 0.7, '#fbe3cf', 0.8)}${cloud(720, 190, 0.62, '#f3c9a8', 0.75)}
  ${gull(300, 130, 1)}${gull(360, 105, 0.8)}${gull(520, 175, 0.9)}${v ? gull(468, 140, 1.05) : ''}
  ${P('0,330 150,255 300,330', '#3d5a73', 0.85)}${P('560,330 700,262 800,330', '#35506a', 0.9)}
  ${R(0, 330, 800, 270, `url(#${p}sea)`)}
  ${E(620, 372, 60, 9, '#ffcf6e', 0.55)}${E(620, 402, 42, 7, '#ffcf6e', 0.4)}${E(620, 432, 70, 8, '#ffcf6e', 0.3)}
  ${waves(352, '#cfe6f2', 0.55, 21)}
  ${R(0, 448, 800, 26, '#6b4a2f')}${[40, 150, 260, 560, 670, 770].map((x) => R(x, 448, 14, 92, '#54381f')).join('')}
  ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => LN(i * 84, 448, i * 84, 474, '#54381f', 3)).join('')}
  <g>${P('52,448 78,448 92,300 66,300', '#f4efe4')}${P('58,408 84,408 88,368 62,368', stripe)}${P('63,330 90,330 92,300 66,300', stripe)}
  ${R(60, 272, 34, 30, '#2c3542', 3)}${C(77, 287, 10, '#ffe9a3')}${P('52,272 102,272 77,248', '#c8433c')}${R(38, 448, 78, 16, '#8a8f96', 4)}</g>
  <g>${R(150, 330, 118, 118, '#e8dcc4')}${P('138,332 280,332 209,282', '#8c4a3a')}${windowLit(168, 352, 26, 32, true)}${windowLit(222, 352, 26, 32, !v)}${R(196, 398, 30, 50, '#6b4429', 3)}${C(220, 424, 3.5, '#ffd166')}</g>
  <g>${R(600, 356, 128, 92, '#d9c9a8')}${P('588,358 740,358 664,316', '#5d7a8c')}${R(612, 392, 104, 34, '#274b6b', 4)}${TX(664, 417, v ? 'PIER 6' : 'PIER 9', 24, '#ffe9c4')}${windowLit(626, 362, 22, 24, true)}</g>
  <g>${P('288,428 412,428 388,462 312,462', '#7a4a2b')}${LN(350, 428, 350, 300, '#4a3220', 6)}
  ${P(`350,306 350,420 416,420`, '#f7f2e2')}${P(`350,318 350,420 292,420`, v ? '#f7f2e2' : '#e2725b')}
  ${v ? '' : P('350,352 350,386 318,386', '#f7f2e2')}${P('350,300 384,310 350,322', '#c8433c')}${C(350, 444, 7, '#ffd166')}</g>
  <g>${P('452,452 536,452 518,478 470,478', '#3f6d8e')}${LN(494, 452, 494, 372, '#4a3220', 5)}${P('494,378 494,446 540,446', '#eef3f0')}${P('494,390 494,446 458,446', '#f2b879')}</g>
  ${v ? '' : `<g>${LN(756, 448, 756, 352, '#4a3220', 6)}${P('756,352 756,380 708,366', '#2c9e7a')}</g>`}
  ${lamp(300, 448, 0.85)}${lamp(566, 448, 0.85)}
  <g>${C(v ? 560 : 512, 512, 17, v ? '#2c9e7a' : '#e5534b')}${R((v ? 560 : 512) - 17, 504, 34, 9, '#f4efe4')}${C(v ? 560 : 512, 488, 6, '#ffd166')}</g>
  ${[120, 210, 640, 730].map((x, i) => `<g>${E(x, 522 + (i % 2) * 26, 26, 12, '#8a6a44')}${R(x - 26, 510 + (i % 2) * 26, 52, 8, '#a07c4e', 3)}</g>`).join('')}
  ${E(350, 492, v ? 86 : 42, 11, '#0d2436', v ? 0.55 : 0.3)}
  ${flower(286, 448, 0.8, '#e2725b')}${flower(752, 448, 0.8, '#f2c94c')}`;
}

/* ---------------- 2 · Alpine Village ---------------- */
function alpine(v, p) {
  return `<defs>${grad(p, 'sky', [[0, '#8fc3e8'], [0.6, '#cfe8f7'], [1, '#fdf3d8']])}${grad(p, 'snow', [[0, '#ffffff'], [1, '#d7e6f2']])}</defs>
  ${R(0, 0, 800, 600, `url(#${p}sky)`)}${C(96, 84, 36, '#ffdf7e')}${C(96, 84, 54, '#ffdf7e', 0.3)}
  ${cloud(300, 70, 0.85, '#ffffff')}${cloud(620, 96, 0.7, '#ffffff', 0.9)}
  ${P('-20,360 170,140 360,360', '#7d9bb5')}${P('120,205 170,140 222,205 196,190 172,208 148,188', '#ffffff')}
  ${P('430,360 640,120 830,360', '#6d8cab')}${P('588,182 640,120 694,182 664,164 640,186 616,162', '#ffffff')}
  ${P('210,360 400,190 590,360', '#8fb0c9')}${P('356,242 400,190 446,242 420,226 400,246 380,224', '#ffffff')}
  ${PA('M0 380 Q200 330 420 372 T800 366 V600 H0 Z', `url(#${p}snow)`)}
  ${LN(96, 268, 704, 196, '#5a6b7a', 3)}${LN(96, 282, 704, 210, '#5a6b7a', 2)}
  <g>${LN(v ? 560 : 512, v ? 222 : 228, v ? 560 : 512, v ? 252 : 258, '#33414f', 4)}${R((v ? 560 : 512) - 26, v ? 252 : 258, 52, 40, '#c8433c', 7)}${R((v ? 560 : 512) - 18, (v ? 252 : 258) + 8, 36, 18, '#cfe8f7', 3)}</g>
  <g>${R(368, 300, 70, 150, '#e8dcc4')}${P('356,302 450,302 403,238', '#5d7a8c')}${LN(403, 238, 403, 196, '#33414f', 5)}
  ${P(`403,196 403,216 438,206`, v ? '#2c9e7a' : '#e5534b')}${C(403, 340, 25, '#fdf8ea')}${C(403, 340, 25, 'none')}
  <circle cx="403" cy="340" r="25" fill="none" stroke="#33414f" stroke-width="4"/>
  ${LN(403, 340, 403, 324, '#33414f', 4)}${LN(403, 340, v ? 416 : 414, v ? 352 : 330, '#33414f', 4)}${windowLit(390, 392, 26, 36, true)}</g>
  <g>${R(96, 368, 150, 96, '#f0e2c8')}${P('82,370 260,370 171,306', v ? '#2c7a8c' : '#a34a3a')}${P('82,370 260,370 171,306', '#ffffff', 0.18)}
  ${windowLit(118, 392, 28, 32, true)}${windowLit(196, 392, 28, 32, true)}${R(156, 416, 30, 48, '#6b4429', 3)}${R(212, 322, 20, 38, '#8a8f96')}</g>
  <g>${R(486, 384, 140, 84, '#e5d3ae')}${P('474,386 638,386 556,326', '#7a5a3a')}${windowLit(506, 404, 26, 30, true)}${windowLit(578, 404, 26, 30, v)}
  ${R(540, 424, 30, 44, '#5d3a22', 3)}${R(596, 340, 18, 34, '#8a8f96')}${C(605, 322, 11, '#ffffff', 0.85)}${C(616, 300, 14, '#ffffff', 0.7)}${C(630, 274, 17, '#ffffff', 0.55)}</g>
  <g>${R(282, 446, 118, 64, '#dcc7a0')}${P('272,448 410,448 341,402', '#8c4a3a')}${R(296, 458, 90, 28, '#274b6b', 4)}${TX(341, 479, v ? 'SPA' : 'INN', 21, '#ffe9c4')}</g>
  ${pine(52, 500, 1.15)}${pine(700, 486, 1.25)}${v ? '' : pine(648, 470, 0.95)}${pine(452, 512, 0.9)}${pine(756, 540, 1.0)}
  <g>${C(560, 524, 30, '#ffffff')}${C(560, 478, 21, '#ffffff')}${C(552, 472, 3, '#222')}${C(568, 472, 3, '#222')}${P('560,478 584,484 560,488', '#e67e22')}
  ${R(538, 492, 44, 11, v ? '#7a4fa3' : '#e5534b', 5)}${LN(542, 512, 510, 492, '#6b4429', 4)}${LN(578, 512, 608, 488, '#6b4429', 4)}${C(560, 518, 4, '#33414f')}${C(560, 536, 4, '#33414f')}</g>
  ${lamp(268, 530, 0.9)}${lamp(660, 548, 0.9)}
  ${[140, 330, 470, 720].map((x) => E(x, 566, 62, 14, '#ffffff', 0.8)).join('')}
  <g>${LN(120, 556, 120, 492, '#6b4429', 6)}<g transform="rotate(${v ? 45 : 0} 120 486)">${[0, 1, 2, 3].map((i) => P(`120,486 ${120 + [0, 30, 0, -30][i]},${486 + [-30, 0, 30, 0][i]} ${120 + [16, 16, -16, -16][i]},${486 + [-16, 16, 16, -16][i]}`, ['#e5534b', '#f2c94c', '#2c9e7a', '#7fb3c8'][i])).join('')}</g>${C(120, 486, 7, '#fdf3d8')}</g>
  ${gull(520, 92, 0.8, '#5a6b7a')}${gull(580, 70, 0.65, '#5a6b7a')}`;
}

export const SCENES = [];
function defScene(id, title, place, par, art, diffs) { SCENES.push({ id, title, place, par, art, diffs }); }

defScene('harbor', 'Harbor at Dawn', 'Plate I · The Salt Coast', 75, harbor, [
  { x: 620, y: 118, r: 52, type: 'colour', label: 'The sun blushes pink and shrinks' },
  { x: 77, y: 368, r: 44, type: 'colour', label: 'Lighthouse stripes turn teal' },
  { x: 322, y: 372, r: 46, type: 'pattern', label: 'The red foresail loses its colour' },
  { x: 468, y: 140, r: 40, type: 'added', label: 'A fourth gull joins the dawn' },
  { x: 734, y: 366, r: 42, type: 'missing', label: 'The green pier flag is gone' },
  { x: 235, y: 368, r: 38, type: 'count', label: 'One cottage window goes dark' },
  { x: 536, y: 505, r: 44, type: 'moved', label: 'The buoy drifts and turns green' },
  { x: 664, y: 409, r: 44, type: 'text', label: 'The sign now reads PIER 6' },
  { x: 350, y: 492, r: 46, type: 'shadow', label: 'The sailboat shadow stretches across the water' },
]);
defScene('alpine', 'Alpine Village', 'Plate II · The High Valleys', 80, alpine, [
  { x: 403, y: 206, r: 40, type: 'colour', label: 'The church pennant turns green' },
  { x: 171, y: 338, r: 46, type: 'colour', label: 'A cottage roof turns teal' },
  { x: 654, y: 390, r: 44, type: 'missing', label: 'A pine vanishes from the slope' },
  { x: 560, y: 497, r: 42, type: 'colour', label: 'The snowman trades scarf colours' },
  { x: 591, y: 419, r: 38, type: 'count', label: 'A second window lights up' },
  { x: 536, y: 258, r: 44, type: 'moved', label: 'The cable car slides uphill' },
  { x: 341, y: 472, r: 44, type: 'text', label: 'The inn becomes a spa' },
  { x: 409, y: 340, r: 40, type: 'pattern', label: 'The church clock tells a new time' },
  { x: 120, y: 500, r: 42, type: 'rotation', label: 'The garden pinwheel spins a quarter-turn' },
]);

/* ---------------- 3 · Night Market ---------------- */
function lantern(x, y, s, col) {
  return `${LN(x, y - 26 * s, x, y - 12 * s, '#2c2438', 3)}${E(x, y, 17 * s, 21 * s, col)}${E(x, y, 17 * s, 21 * s, '#ffffff', 0.14)}${PS(`M${x - 15 * s} ${y - 8 * s} Q${x} ${y - 2 * s} ${x + 15 * s} ${y - 8 * s}`, '#00000033', 2)}${PS(`M${x - 15 * s} ${y + 8 * s} Q${x} ${y + 14 * s} ${x + 15 * s} ${y + 8 * s}`, '#00000033', 2)}${R(x - 7 * s, y - 25 * s, 14 * s, 6 * s, '#8c2f39', 2)}${LN(x, y + 21 * s, x, y + 34 * s, '#e8b64c', 3)}${C(x, y, 30 * s, col, 0.18)}`;
}
function stall(x, y, w, awnA, awnB, body) {
  let stripes = '';
  const n = 7;
  for (let i = 0; i < n; i++) stripes += P(`${x + (w / n) * i},${y} ${x + (w / n) * (i + 1)},${y} ${x + (w / n) * (i + 1) - 6},${y + 34} ${x + (w / n) * i - 6},${y + 34}`, i % 2 ? awnB : awnA);
  return `${R(x + 8, y + 34, w - 16, 118, body)}${stripes}${R(x + 8, y + 108, w - 16, 14, '#5d3a22')}${LN(x + 14, y + 34, x + 14, y + 152, '#4a3220', 6)}${LN(x + w - 14, y + 34, x + w - 14, y + 152, '#4a3220', 6)}`;
}
function market(v, p) {
  const jars = [0, 1, 2, 3].map((i) => `<g>${E(112 + i * 44, 478, 17, 22, ['#c96f4a', '#d9a441', '#7a9e7e', '#b5526b'][i])}${R(100 + i * 44, 452, 24, 9, '#5d3a22', 3)}</g>`).join('');
  const bowls = (n) => Array.from({ length: n }, (_, i) => PA(`M216 ${486 - i * 17} h52 l-8 15 h-36 Z`, ['#e8e3d5', '#7fb3c8', '#e2725b', '#f2c94c'][i % 4])).join('');
  return `<defs>${grad(p, 'sky', [[0, '#171233'], [0.55, '#33255e'], [1, '#6b3a63']])}${grad(p, 'ground', [[0, '#4a3358'], [1, '#2c1e3e']])}</defs>
  ${R(0, 0, 800, 600, `url(#${p}sky)`)}${stars(31, 70, 220)}
  ${C(688, 82, 34, '#f7ead0')}${v ? C(702, 72, 30, '#241a4a') : C(674, 74, 7, '#e3d2ae')}${v ? '' : C(700, 96, 5, '#e3d2ae')}
  ${P('0,300 90,210 180,300', '#241a44')}${P('600,300 700,200 800,300', '#241a44')}
  ${R(0, 430, 800, 170, `url(#${p}ground)`)}${[0, 1, 2, 3, 4, 5].map((i) => E(80 + i * 132, 540 + (i % 2) * 26, 56, 10, '#ffffff', 0.06)).join('')}
  ${PS('M-10 118 Q200 168 410 124 T810 108', '#0f0b26', 4)}${PS('M-10 196 Q220 238 430 202 T810 188', '#0f0b26', 4)}
  ${lantern(90, 150, 1, '#e5534b')}${lantern(180, 166, 1.1, v ? '#39c2a5' : '#f2c94c')}${lantern(272, 156, 1, '#e88bb0')}${lantern(366, 140, 1.05, '#f28c4b')}${lantern(458, 136, 1, '#7fb3c8')}${lantern(552, 128, 1.05, '#e5534b')}${lantern(646, 124, 0.95, '#b58ce8')}${v ? lantern(722, 168, 1.05, '#f2c94c') : ''}
  ${lantern(140, 232, 0.85, '#f28c4b')}${lantern(330, 226, 0.85, '#39c2a5')}${lantern(612, 214, 0.85, '#e88bb0')}
  ${stall(56, 300, 190, '#c8433c', '#f4efe4', '#6b4a5e')}${jars}
  ${stall(272, 286, 210, v ? '#2c7a8c' : '#e8a13c', v ? '#f4efe4' : '#c8433c', '#5e4a6b')}
  ${R(306, 330, 142, 36, '#2c1e3e', 5)}${TX(377, 355, v ? 'DUMPLING' : 'NOODLES', 23, '#ffd97a')}
  ${bowls(v ? 3 : 4)}
  <g>${E(420, 452, 34, 12, '#8a8f96')}${E(420, 438, 28, 16, '#e8e3d5')}${PS('M398 430 q10 -16 0 -28 M424 430 q10 -16 0 -28 M448 430 q10 -16 0 -28', '#ffffff', 4, 0.75)}</g>
  ${stall(556, 300, 196, '#5d4a9e', '#e8dcc4', '#4a3a5e')}
  ${[0, 1, 2].map((i) => `<g>${R(584 + i * 54, 392, 42, 52, ['#c96f4a', '#7a9e7e', '#d9a441'][i], 4)}${C(605 + i * 54, 408, 11, '#f4efe4', 0.85)}</g>`).join('')}
  <g>${P('452,392 556,392 504,322', v ? '#39c2a5' : '#e5534b')}${[0, 1, 2, 3].map((i) => LN(504, 322, 466 + i * 26, 392, '#00000026', 4)).join('')}${LN(504, 392, 504, 492, '#4a3220', 6)}${E(v ? 538 : 504, 502, v ? 62 : 34, 10, '#1c1230', v ? 0.75 : 0.6)}</g>
  ${v ? '' : `<g>${E(660, 474, 30, 17, '#2c2438')}${C(692, 458, 15, '#2c2438')}${P('682,448 686,432 696,444', '#2c2438')}${P('696,446 706,434 708,450', '#2c2438')}${PS('M632 470 q-26 -4 -30 -30', '#2c2438', 8)}${C(688, 456, 3, '#ffd97a')}${C(700, 456, 3, '#ffd97a')}</g>`}
  ${R(610, 486, 104, 34, '#7a5a3a', 4)}${R(622, 456, 80, 32, '#8a6a44', 4)}
  <g>${C(120, 540, 15, '#f2c9a0')}${PA('M98 600 q4 -46 22 -46 q18 0 22 46 Z', '#2c7a8c')}${P('102,528 138,528 120,508', '#e8a13c')}</g>
  <g>${C(716, 548, 14, '#c98d64')}${PA('M696 600 q2 -42 20 -42 q18 0 20 42 Z', '#b5526b')}</g>
  ${lamp(30, 540, 0.8)}${lamp(776, 540, 0.8)}`;
}

/* ---------------- 4 · Observatory ---------------- */
function observatory(v, p) {
  return `<defs>${grad(p, 'sky', [[0, '#0d1430'], [0.6, '#1d2c57'], [1, '#3a4a7a']])}${grad(p, 'hill', [[0, '#2e4a44'], [1, '#182e2c']])}</defs>
  ${R(0, 0, 800, 600, `url(#${p}sky)`)}${stars(47, 128, 330)}
  ${C(118, 92, 30, '#f7ead0')}${C(132, 82, 26, '#141d42')}
  ${v ? `<g>${C(520, 92, 7, '#cfe8f7')}${PS('M520 92 L452 140', '#cfe8f7', 5, 0.8)}${PS('M524 100 L466 142', '#7fb3c8', 3, 0.6)}</g>` : ''}
  <g>${C(648, 152, 40, '#e8a56b')}${E(648, 140, 40, 13, '#d98a4e', 0.8)}${C(632, 166, 9, '#c97a44')}${v ? '' : `<ellipse cx="648" cy="152" rx="74" ry="18" fill="none" stroke="#f2d8a8" stroke-width="8" opacity="0.9" transform="rotate(-14 648 152)"/>`}</g>
  ${C(300, 110, 13, '#b58ce8')}${C(430, 190, 8, '#7fb3c8')}${star4(222, 196, 12, '#ffe9a3')}${star4(560, 250, 10, '#ffffff')}
  ${PA('M0 452 Q240 392 480 438 T800 430 V600 H0 Z', `url(#${p}hill)`)}
  <g>${R(250, 352, 250, 168, '#d9d2c2')}${PA('M238 356 A137 118 0 0 1 512 356 Z', '#8fa3b8')}
  ${PA('M238 356 A137 118 0 0 1 512 356', '#6d8299', 0.35)}
  ${R(v ? 352 : 366, 246, v ? 52 : 30, 112, '#141d42', 6)}
  ${[0, 1, 2, 3].map((i) => PS(`M${268 + i * 8} 356 A${118 - i * 4} ${104 - i * 4} 0 0 1 ${482 - i * 8} 356`, '#ffffff', 2, 0.18)).join('')}
  ${windowLit(282, 400, 30, 38, !v)}${windowLit(438, 400, 30, 38, true)}
  ${R(352, 448, 48, 72, v ? '#7a4fa3' : '#8c4a3a', 5)}${C(390, 486, 4, '#ffd166')}
  ${R(516, 446, 104, 34, '#1d2c57', 5)}${TX(568, 469, v ? 'OBS · 3' : 'OBS · 7', 21, '#ffe9a3')}</g>
  <g transform="rotate(${v ? -38 : -26} 420 330)">${R(330, 312, 196, 36, v ? '#c9a24b' : '#b5526b', 16)}${R(500, 306, 34, 48, '#33414f', 8)}${R(318, 320, 22, 20, '#33414f', 6)}${R(392, 306, 16, 48, '#8a8f96', 4)}</g>
  ${P('404,352 438,352 452,452 390,452', '#5a6b7a')}${C(421, 352, 15, '#33414f')}
  ${v ? '' : pine(112, 520, 1.3, '#173d2e', '#21543e')}${pine(690, 516, 1.2, '#173d2e', '#21543e')}${pine(748, 548, 0.95, '#173d2e', '#21543e')}${pine(56, 556, 0.9, '#173d2e', '#21543e')}
  <g>${R(128, 452, 92, 68, '#cbbfa6')}${P('118,454 230,454 174,414', '#5d4a6b')}${windowLit(146, 470, 24, 28, true)}${R(186, 478, 24, 42, '#6b4429', 3)}</g>
  ${lamp(258, 548, 0.85)}${lamp(640, 556, 0.85)}
  ${PA('M330 600 Q380 540 376 520 L430 520 Q436 552 470 600 Z', '#cbbfa6', 0.5)}
  <g>${E(640, 556, 86, 20, '#7fb3c8', 0.85)}${E(640, 552, 64, 14, '#a8d4ea', 0.9)}
  ${v ? `<g>${C(612, 552, 9, '#f7ead0', 0.9)}${star4(668, 550, 8, '#ffffff')}</g>` : `<g>${star4(612, 552, 8, '#ffffff')}${star4(668, 550, 7, '#ffe9a3')}</g>`}</g>
  ${[180, 300, 560].map((x) => flower(x, 580, 0.75, '#b58ce8')).join('')}`;
}
function star4(x, y, s, f) { return P(`${x},${y - s} ${x + s * 0.28},${y - s * 0.28} ${x + s},${y} ${x + s * 0.28},${y + s * 0.28} ${x},${y + s} ${x - s * 0.28},${y + s * 0.28} ${x - s},${y} ${x - s * 0.28},${y - s * 0.28}`, f); }

defScene('market', 'Night Market', 'Plate III · The Lantern Quarter', 85, market, [
  { x: 180, y: 166, r: 44, type: 'colour', label: 'A gold lantern turns jade' },
  { x: 330, y: 304, r: 46, type: 'pattern', label: 'The awning changes its stripes' },
  { x: 392, y: 348, r: 44, type: 'text', label: 'Noodles become dumplings' },
  { x: 668, y: 466, r: 44, type: 'missing', label: 'The market cat slips away' },
  { x: 722, y: 168, r: 44, type: 'added', label: 'An extra lantern joins the wire' },
  { x: 504, y: 362, r: 46, type: 'colour', label: 'The parasol turns jade' },
  { x: 242, y: 452, r: 42, type: 'count', label: 'One bowl leaves the stack' },
  { x: 692, y: 80, r: 44, type: 'pattern', label: 'The moon thins to a crescent' },
  { x: 520, y: 502, r: 44, type: 'shadow', label: 'The parasol shadow slides sideways' },
]);
defScene('observatory', 'The Observatory', 'Plate IV · The Star Hill', 90, observatory, [
  { x: 448, y: 298, r: 48, type: 'moved', label: 'The telescope swings and gilds' },
  { x: 380, y: 292, r: 44, type: 'resized', label: 'The dome slit opens wider' },
  { x: 648, y: 152, r: 50, type: 'missing', label: 'The ringed planet loses its ring' },
  { x: 297, y: 419, r: 40, type: 'count', label: 'An observatory window goes dark' },
  { x: 568, y: 463, r: 44, type: 'text', label: 'The plaque renumbers the dome' },
  { x: 112, y: 452, r: 46, type: 'missing', label: 'A hillside pine is felled' },
  { x: 492, y: 112, r: 44, type: 'added', label: 'A comet streaks the chart' },
  { x: 376, y: 484, r: 42, type: 'colour', label: 'The great door turns violet' },
  { x: 640, y: 552, r: 46, type: 'reflection', label: 'The moon joins the pond reflection' },
]);

/* ---------------- 5 · Botanical Glasshouse ---------------- */
function botanical(v, p) {
  const panes = [0, 1, 2, 3, 4, 5].map((i) => LN(90 + i * 124, 96 + Math.abs(i - 2.5) * 26, 90 + i * 124, 470, '#9fc4bb', 5, 0.75)).join('');
  const arcs = [0, 1, 2].map((i) => PS(`M${70 + i * 26} 470 A${330 - i * 26} ${330 - i * 26} 0 0 1 ${730 - i * 26} 470`, '#9fc4bb', 5, 0.75)).join('');
  const pot = (x, y, s, col, dots) => `<g>${P(`${x - 30 * s},${y} ${x + 30 * s},${y} ${x + 22 * s},${y + 52 * s} ${x - 22 * s},${y + 52 * s}`, col)}${R(x - 34 * s, y - 10 * s, 68 * s, 14 * s, col, 4)}${dots ? [0, 1, 2].map((i) => C(x - 16 * s + i * 16 * s, y + 24 * s, 5 * s, '#fdf3d8')).join('') : LN(x - 26 * s, y + 22 * s, x + 26 * s, y + 22 * s, '#fdf3d8', 5 * s)}</g>`;
  const fern = (x, y, s, col = '#2c7a4b') => [0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + (i - 2) * 0.42; return PS(`M${x} ${y} Q${x + Math.cos(a) * 44 * s} ${y + Math.sin(a) * 52 * s} ${x + Math.cos(a) * 72 * s} ${y + Math.sin(a) * 84 * s + 18 * s}`, col, 6 * s, 0.92); }).join('');
  return `<defs>${grad(p, 'sky', [[0, '#cfeef2'], [0.55, '#eef7dc'], [1, '#fdf3d8']])}${grad(p, 'floor', [[0, '#c9b18c'], [1, '#9a7c56']])}</defs>
  ${R(0, 0, 800, 600, `url(#${p}sky)`)}${C(692, 78, 32, '#ffdf7e', 0.9)}
  ${PA('M60 478 A340 360 0 0 1 740 478 Z', '#dff2ec', 0.55)}${arcs}${panes}
  ${LN(60, 300, 740, 300, '#9fc4bb', 4, 0.6)}${R(52, 470, 696, 16, '#7a9e94', 4)}
  ${v ? '' : `<g>${E(306, 140, 17, 11, '#3a6ea8')}${C(324, 132, 9, '#3a6ea8')}${P('332,132 346,136 332,140', '#e8a13c')}${PS('M292 142 q-20 8 -30 2', '#2c5484', 7)}${C(326, 130, 2.5, '#fff')}</g>`}
  <g>${LN(v ? 500 : 448, 128, v ? 500 : 448, 196, '#6b4429', 4)}${PA(`M${(v ? 500 : 448) - 34} 196 h68 l-10 34 h-48 Z`, '#b5526b')}${fern(v ? 500 : 448, 200, 0.62, '#3d9e63')}</g>
  <g>${LN(180, 150, 180, 208, '#6b4429', 4)}${PA('M148 208 h64 l-9 30 h-46 Z', '#2c7a8c')}${fern(180, 212, 0.55, '#2c7a4b')}</g>
  ${R(0, 486, 800, 114, `url(#${p}floor)`)}${[0, 1, 2, 3, 4, 5, 6].map((i) => LN(i * 122, 486, i * 122 - 30, 600, '#8a6a44', 3, 0.6)).join('')}
  <g>${LN(206, 486, 206, 330, '#2c7a4b', 9)}${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * Math.PI * 2; return E(206 + Math.cos(a) * 40, 292 + Math.sin(a) * 40, 30, 17, v ? '#7a4fa3' : '#e5537a'); }).join('')}${C(206, 292, 27, '#f2c94c')}${[0, 1, 2, 3, 4, 5].map((i) => C(192 + (i % 3) * 14, 280 + Math.floor(i / 3) * 22, 4, '#c9862b')).join('')}
  ${PA('M206 430 Q150 410 138 366 Q192 372 206 430', '#3d9e63')}${PA('M206 452 Q262 436 272 392 Q218 396 206 452', '#2c7a4b')}</g>
  ${pot(206, 486, 1.15, '#c96f4a', false)}
  ${fern(352, 470, 1.05)}${pot(352, 472, 1, '#7a9e7e', !v)}
  ${fern(560, 462, 0.9, '#3d9e63')}${pot(560, 466, 0.92, '#d9a441', true)}
  ${roundTree(668, 486, 0.95, '#2c7a4b', '#4da35e')}
  ${[96, 150, 452, 640, 724].map((x, i) => flower(x, 560, 0.95, (v && i === 2) ? '#e2725b' : (v && i === 3) ? '#b58ce8' : ['#e88bb0', '#f2c94c', '#b58ce8', '#e2725b', '#7fb3c8'][i])).join('')}
  ${v ? '' : `<g>${E(560, 202, 20, 13, '#f28c4b')}${E(596, 202, 20, 13, '#f28c4b')}${E(564, 224, 15, 10, '#e8a13c')}${E(592, 224, 15, 10, '#e8a13c')}${LN(578, 192, 578, 234, '#33414f', 6)}${C(566, 200, 4, '#33414f')}${C(590, 200, 4, '#33414f')}</g>`}
  <g>${PA('M96 520 h64 l-8 44 h-48 Z', v ? '#e5534b' : '#2c7a8c')}${PS('M160 528 q38 -22 52 4 l-14 8 q-12 -18 -38 -2', v ? '#e5534b' : '#2c7a8c', 11)}${PS('M100 522 q-26 -30 6 -44', '#5a6b7a', 6)}</g>
  <g>${R(596, 404, 104, 38, '#fdf3d8', 5)}${LN(648, 442, 648, 486, '#6b4429', 6)}${TX(648, 430, v ? 'PALM' : 'FERN', 23, '#2c5a3a')}</g>
  <g>${PA('M664 540 a26 22 0 0 1 52 0 Z', '#e5534b')}${R(682, 540, 16, 26, '#fdf3d8', 5)}${C(680, 526, 5, '#fff')}${C(700, 520, 4, '#fff')}</g>
  ${v ? `<g>${PA('M716 556 a20 17 0 0 1 40 0 Z', '#7a4fa3')}${R(730, 556, 12, 20, '#fdf3d8', 4)}${C(732, 546, 4, '#fff')}</g>` : ''}
  ${grass(540, 9, '#5da05e')}`;
}

/* ---------------- 6 · Desert Caravan ---------------- */
function camel(x, y, s, blanket, pattern) {
  return `<g>
  ${[0, 1, 2, 3].map((i) => LN(x - 62 * s + i * 40 * s, y - 58 * s, x - 66 * s + i * 42 * s, y, '#b07a45', 13 * s)).join('')}
  ${E(x, y - 88 * s, 86 * s, 40 * s, '#c98d54')}${E(x - 26 * s, y - 122 * s, 34 * s, 30 * s, '#c98d54')}${E(x + 34 * s, y - 118 * s, 30 * s, 26 * s, '#bd8148')}
  ${PS(`M${x + 74 * s} ${y - 104 * s} Q${x + 118 * s} ${y - 150 * s} ${x + 126 * s} ${y - 196 * s}`, '#c98d54', 26 * s)}
  ${E(x + 140 * s, y - 202 * s, 26 * s, 16 * s, '#c98d54')}${C(x + 146 * s, y - 208 * s, 3.5 * s, '#2c1e12')}${P(`${x + 122 * s},${y - 216 * s} ${x + 130 * s},${y - 232 * s} ${x + 138 * s},${y - 214 * s}`, '#a86f3c')}
  ${R(x - 44 * s, y - 140 * s, 84 * s, 62 * s, blanket, 8 * s)}
  ${pattern ? [0, 1, 2].map((i) => P(`${x - 24 * s + i * 28 * s},${y - 126 * s} ${x - 12 * s + i * 28 * s},${y - 110 * s} ${x - 24 * s + i * 28 * s},${y - 94 * s} ${x - 36 * s + i * 28 * s},${y - 110 * s}`, '#fdf3d8')).join('') : LN(x - 44 * s, y - 110 * s, x + 40 * s, y - 110 * s, '#fdf3d8', 7 * s)}
  ${PS(`M${x - 84 * s} ${y - 96 * s} q-22 44 -8 84`, '#a86f3c', 10 * s)}${C(x - 92 * s, y - 8 * s, 9 * s, '#6b4429')}</g>`;
}
function palm(x, y, s) {
  return `${PS(`M${x} ${y} Q${x + 14 * s} ${y - 90 * s} ${x + 34 * s} ${y - 150 * s}`, '#8a6a44', 15 * s)}
  ${[0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI * (0.05 + i * 0.18); return PS(`M${x + 34 * s} ${y - 152 * s} Q${x + 34 * s + Math.cos(a) * 62 * s} ${y - 152 * s - Math.sin(a) * 52 * s} ${x + 34 * s + Math.cos(a) * 104 * s} ${y - 140 * s - Math.sin(a) * 30 * s}`, '#2c7a4b', 9 * s, 0.95); }).join('')}
  ${C(x + 24 * s, y - 140 * s, 9 * s, '#8a5a2b')}${C(x + 44 * s, y - 138 * s, 9 * s, '#a86f3c')}`;
}
function desert(v, p) {
  return `<defs>${grad(p, 'sky', [[0, '#f7c873'], [0.55, '#f9dc9e'], [1, '#fdf0d0']])}${grad(p, 'dune', [[0, '#f0c98a'], [1, '#d9a45e']])}</defs>
  ${R(0, 0, 800, 600, `url(#${p}sky)`)}
  ${C(148, 108, v ? 52 : 38, v ? '#e5534b' : '#ffb84d')}${C(148, 108, v ? 76 : 58, '#ffb84d', 0.28)}
  ${cloud(420, 76, 0.75, '#fff6e0', 0.85)}${cloud(664, 120, 0.6, '#fff6e0', 0.8)}
  ${gull(560, 92, 0.8, '#8a6a44')}${gull(612, 72, 0.65, '#8a6a44')}
  ${PA('M0 356 Q220 282 460 340 T800 322 V600 H0 Z', '#e8bc7c')}
  ${PA('M0 438 Q260 372 520 424 T800 410 V600 H0 Z', `url(#${p}dune)`)}
  ${PS('M60 470 Q300 420 560 458', '#c98d54', 4, 0.55)}${PS('M120 530 Q380 486 700 522', '#c98d54', 4, 0.45)}
  <g>${P('150,446 330,446 240,318', '#e8dcc4')}${P('240,318 330,446 240,446', '#d9c9a8')}${P('216,446 264,446 240,372', '#5d3a22')}
  ${LN(240, 318, 240, 446, '#8a6a44', 5)}${v ? '' : P('240,318 240,344 282,331', '#c8433c')}</g>
  ${palm(636, 452, 1.05)}${v ? palm(724, 470, 0.8) : ''}${palm(84, 486, 0.82)}
  ${E(648, 470, 96, 20, '#5db3c8')}${E(648, 464, 76, 13, '#8fd0dd')}
  ${E(392, 522, v ? 128 : 66, 13, '#8a5a2b', v ? 0.55 : 0.32)}
  ${camel(392, 512, 0.92, '#b5526b', !v)}
  ${camel(150, 556, 0.55, '#2c7a8c', true)}
  <g>${[0, 1, 2, v ? 3 : -1].filter((i) => i >= 0).map((i) => `<g>${E(498 + i * 42, 522, 16, 24, '#a86f3c')}${R(488 + i * 42, 494, 20, 10, '#6b4429', 3)}</g>`).join('')}</g>
  <g>${R(652, 508, 116, 36, '#6b4429', 5)}${LN(710, 544, 710, 578, '#5d3a22', 7)}${TX(710, 533, v ? 'MIRAGE' : 'OASIS', 20, '#ffe9c4')}</g>
  <g>${R(96, 428, 26, 96, '#3d8a5e', 13)}${PS('M96 470 q-34 0 -34 -36', '#3d8a5e', 17)}${PS('M122 452 q34 0 34 -32', '#3d8a5e', 17)}${flower(109, 452, 0.85, v ? '#7fb3c8' : '#e88bb0')}</g>
  <g>${LN(v ? 520 : 468, 330, v ? 520 : 468, 268, '#6b4429', 5)}${P(`${v ? 520 : 468},268 ${v ? 520 : 468},292 ${v ? 562 : 510},280`, '#2c9e7a')}</g>
  ${[260, 330, 600].map((x) => E(x, 566, 44, 9, '#b07a45', 0.35)).join('')}
  ${grass(548, 14, '#b5a05e')}`;
}

defScene('botanical', 'Botanical Glasshouse', 'Plate V · The Green Rooms', 80, botanical, [
  { x: 206, y: 292, r: 52, type: 'colour', label: 'The great bloom turns violet' },
  { x: 578, y: 212, r: 42, type: 'missing', label: 'The butterfly flutters off' },
  { x: 352, y: 496, r: 42, type: 'pattern', label: 'The fern pot trades dots for a stripe' },
  { x: 648, y: 423, r: 44, type: 'text', label: 'The label now reads PALM' },
  { x: 716, y: 538, r: 42, type: 'added', label: 'A second toadstool sprouts' },
  { x: 140, y: 512, r: 46, type: 'colour', label: 'The watering can turns red' },
  { x: 474, y: 190, r: 46, type: 'moved', label: 'A hanging basket slides along the beam' },
  { x: 452, y: 536, r: 42, type: 'swapped', label: 'Two border flowers swap colours' },
  { x: 312, y: 138, r: 42, type: 'missing', label: 'The glasshouse bird flies away' },
]);
defScene('desert', 'Desert Caravan', 'Plate VI · The Sand Sea', 85, desert, [
  { x: 148, y: 108, r: 56, type: 'resized', label: 'The sun swells and reddens' },
  { x: 392, y: 402, r: 48, type: 'pattern', label: 'The saddle blanket loses its diamonds' },
  { x: 724, y: 386, r: 48, type: 'added', label: 'A second palm shades the oasis' },
  { x: 256, y: 331, r: 42, type: 'missing', label: 'The tent pennant is struck' },
  { x: 624, y: 516, r: 44, type: 'count', label: 'A fourth water jar appears' },
  { x: 710, y: 526, r: 46, type: 'text', label: 'OASIS becomes MIRAGE' },
  { x: 109, y: 418, r: 42, type: 'colour', label: 'The cactus flower turns blue' },
  { x: 494, y: 282, r: 44, type: 'moved', label: 'The route marker marches east' },
  { x: 392, y: 522, r: 48, type: 'shadow', label: 'The lead camel shadow stretches over the dune' },
]);

/* ---------------- 7 · Snowy Train Station ---------------- */
function station(v, p) {
  const carriage = (x, col, curtain) => `<g>${R(x, 318, 196, 104, col, 12)}${R(x, 300, 196, 26, '#eef3f7', 10)}
    ${[0, 1, 2].map((i) => `<g>${R(x + 18 + i * 62, 340, 44, 42, '#ffe9a3', 5)}${curtain && i === 1 ? P(`${x + 18 + i * 62},340 ${x + 62 + i * 62},340 ${x + 40 + i * 62},382`, '#b5526b') : LN(x + 40 + i * 62, 340, x + 40 + i * 62, 382, '#33414f', 4)}</g>`).join('')}
    ${R(x + 14, 394, 168, 12, '#33414f', 5)}${C(x + 44, 436, 19, '#222a35')}${C(x + 44, 436, 8, '#8a8f96')}${C(x + 152, 436, 19, '#222a35')}${C(x + 152, 436, 8, '#8a8f96')}</g>`;
  return `<defs>${grad(p, 'sky', [[0, '#a8c8e4'], [0.6, '#dcecf7'], [1, '#fdf3d8']])}${grad(p, 'snow', [[0, '#ffffff'], [1, '#d7e6f2']])}</defs>
  ${R(0, 0, 800, 600, `url(#${p}sky)`)}${C(724, 76, 30, '#ffdf7e', 0.9)}${cloud(200, 72, 0.85, '#ffffff')}${cloud(520, 56, 0.7, '#ffffff', 0.9)}
  ${P('-20,330 190,170 400,330', '#8fb0c9')}${P('140,218 190,170 242,218 214,202 190,224 166,200', '#ffffff')}
  ${P('470,330 660,190 830,330', '#7d9bb5')}${P('618,232 660,190 704,232 678,216 660,238 642,214', '#ffffff')}
  ${PA('M0 400 Q300 362 800 392 V600 H0 Z', `url(#${p}snow)`)}
  <g>${R(64, 210, 300, 150, '#e0cfa8')}${P('48,212 380,212 214,140', '#6b4a5e')}${P('48,212 380,212 214,140', '#ffffff', 0.22)}
  ${R(96, 236, 236, 44, '#274b6b', 6)}${TX(214, 267, v ? 'SOUTHBOUND' : 'NORTHBOUND', 25, '#ffe9c4')}
  ${windowLit(96, 300, 34, 40, true)}${windowLit(296, 300, 34, 40, true)}${R(190, 298, 48, 62, '#6b4429', 4)}</g>
  <g>${LN(622, 330, 622, 196, '#33414f', 8)}${C(622, 168, 40, '#fdf8ea')}<circle cx="622" cy="168" r="40" fill="none" stroke="#33414f" stroke-width="6"/>
  ${[0, 3, 6, 9].map((h) => { const a = (h / 12) * Math.PI * 2 - Math.PI / 2; return C(622 + Math.cos(a) * 30, 168 + Math.sin(a) * 30, 4, '#33414f'); }).join('')}
  ${LN(622, 168, 622, 142, '#33414f', 6)}${LN(622, 168, v ? 600 : 644, v ? 184 : 180, '#c8433c', 6)}${C(622, 168, 6, '#33414f')}
  ${P('582,128 662,128 622,96', '#6b4a5e')}</g>
  ${R(0, 448, 800, 18, '#8a8f96')}${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => R(12 + i * 68, 452, 40, 10, '#6b4429', 3)).join('')}
  ${LN(0, 450, 800, 450, '#5a6b7a', 5)}${LN(0, 462, 800, 462, '#5a6b7a', 5)}
  <g>${R(52, 306, 150, 116, '#33414f', 14)}${R(52, 288, 150, 28, '#eef3f7', 10)}${R(150, 326, 40, 44, '#ffe9a3', 5)}
  ${R(66, 326, 62, 44, '#7fb3c8', 5)}${C(92, 436, 21, '#161c26')}${C(92, 436, 9, '#8a8f96')}${C(168, 436, 21, '#161c26')}${C(168, 436, 9, '#8a8f96')}
  ${R(84, 252, 30, 42, '#222a35', 6)}${C(99, 232, 17, '#ffffff', 0.9)}${C(112, 204, 22, '#ffffff', 0.75)}${C(130, 170, 27, '#ffffff', 0.55)}
  ${C(58, 396, 11, '#ffd97a')}${C(58, 396, 24, '#ffd97a', 0.25)}</g>
  ${carriage(216, v ? '#2c7a8c' : '#b5524b', false)}
  ${carriage(428, '#3f6d8e', !v)}
  ${R(0, 486, 800, 114, '#eef4fa')}${LN(0, 486, 800, 486, '#c4d6e6', 4)}
  ${lamp(108, 566, 1, !v)}${lamp(700, 566, 1, true)}
  ${E(700, 578, v ? 66 : 28, 8, '#ffd97a', v ? 0.75 : 0.4)}
  <g>${R(452, 512, 62, 44, '#8c4a3a', 7)}${R(452, 530, 62, 9, '#6b3428')}${PS('M470 512 q13 -18 26 0', '#6b3428', 6)}
  ${v ? `<g>${R(522, 522, 52, 38, '#2c7a8c', 7)}${R(522, 538, 52, 8, '#1f5a68')}${PS('M536 522 q12 -15 24 0', '#1f5a68', 6)}</g>` : ''}</g>
  <g>${C(648, 540, 27, '#ffffff')}${C(648, 498, 19, '#ffffff')}${C(641, 492, 3, '#222')}${C(655, 492, 3, '#222')}${P('648,498 670,503 648,507', '#e67e22')}
  ${v ? '' : `<g>${R(626, 474, 44, 9, '#222a35', 4)}${R(634, 440, 28, 36, '#222a35', 4)}${R(634, 464, 28, 8, '#c8433c')}</g>`}
  ${R(628, 510, 40, 10, '#2c9e7a', 5)}</g>
  <g>${pine(742, 500, 1.15)}${[0, 1, 2, 3, 4, 5].map((i) => C(724 + (i % 3) * 20, 424 + Math.floor(i / 3) * 34, 7, v ? '#f2c94c' : '#e5534b')).join('')}${star4(742, 382, 13, '#ffd166')}</g>
  ${stars(53, 40, 560, '#ffffff')}
  ${[180, 360, 560].map((x) => E(x, 578, 70, 13, '#ffffff', 0.9)).join('')}`;
}

/* ---------------- 8 · Coral Reef ---------------- */
function fish(x, y, s, col, flip = 1) {
  return `<g transform="translate(${x} ${y}) scale(${flip * s} ${s})">${PA('M-26 0 Q0 -17 28 0 Q0 17 -26 0 Z', col)}${P('-24,0 -42,-14 -42,14', col)}${C(15, -4, 3.5, '#123')}${PS('M2 -13 Q8 0 2 13', '#00000030', 4)}</g>`;
}
function reef(v, p) {
  const school = [0, 1, 2, 3, 4].map((i) => fish(150 + (i % 3) * 74, 196 + Math.floor(i / 3) * 56 + (i % 2) * 14, 0.92, v && i === 1 ? '#b58ce8' : '#f2a13c')).join('');
  const bubbles = (n) => Array.from({ length: n }, (_, i) => `<circle cx="${408 + (i % 3) * 26}" cy="${196 - i * 30}" r="${6 + (i % 3) * 3}" fill="#dff4fb" opacity="0.55" stroke="#ffffff" stroke-width="2"/>`).join('');
  return `<defs>${grad(p, 'sea', [[0, '#7fd0dd'], [0.45, '#2e8fb0'], [1, '#14506e']])}${grad(p, 'sand', [[0, '#f2dfae'], [1, '#d9bd7e']])}</defs>
  ${R(0, 0, 800, 600, `url(#${p}sea)`)}
  ${[0, 1, 2, 3].map((i) => P(`${90 + i * 190},0 ${180 + i * 190},0 ${120 + i * 190},430 ${40 + i * 190},430`, '#ffffff', 0.10)).join('')}
  ${PA('M0 486 Q240 442 480 478 T800 466 V600 H0 Z', `url(#${p}sand)`)}
  ${school}${fish(664, 300, 1.05, v ? '#7fd0a8' : '#e88bb0', -1)}${fish(596, 356, 0.85, v ? '#e88bb0' : '#7fd0a8', -1)}${fish(96, 330, 0.8, '#7fb3c8')}
  <g transform="translate(${v ? -56 : 0} ${v ? 40 : 0})">${PS('M648 128 q-4 44 -14 66 M664 132 q2 42 -4 70 M680 128 q8 40 2 64', '#e8a8d8', 6, 0.85)}
  ${PA('M606 132 a58 44 0 0 1 116 0 q-14 14 -29 2 q-15 14 -29 0 q-14 14 -29 0 q-15 12 -29 -2 Z', '#f2b8e0', 0.92)}
  ${C(642, 108, 6, '#ffffff', 0.7)}${C(682, 100, 5, '#ffffff', 0.7)}</g>
  <g>${E(516, 308, 76, 46, '#4a9e6e')}${E(516, 300, 62, 38, '#5db37e')}
  ${[0, 1, 2, 3, 4, 5].map((i) => P(`${478 + (i % 3) * 38},${282 + Math.floor(i / 3) * 34} ${496 + (i % 3) * 38},${296 + Math.floor(i / 3) * 34} ${478 + (i % 3) * 38},${310 + Math.floor(i / 3) * 34} ${460 + (i % 3) * 38},${296 + Math.floor(i / 3) * 34}`, '#2c7a4b', v && i === 4 ? 0 : 0.85)).join('')}
  ${C(600, 292, 21, '#7fc48e')}${C(608, 286, 4, '#123')}${PS('M612 300 q8 4 14 0', '#2c5a3a', 3)}
  ${E(468, 344, 30, 13, '#7fc48e')}${E(560, 348, 30, 13, '#7fc48e')}${E(452, 282, 24, 11, '#7fc48e')}</g>
  ${bubbles(v ? 6 : 4)}
  <g>${PS('M120 520 q-6 -70 22 -104 M120 520 q-34 -52 -58 -62 M120 520 q30 -58 62 -72', v ? '#39c2a5' : '#e2728b', 17)}
  ${C(142, 412, 13, v ? '#39c2a5' : '#e2728b')}${C(62, 454, 11, v ? '#39c2a5' : '#e2728b')}${C(182, 444, 12, v ? '#39c2a5' : '#e2728b')}
  ${PS('M236 534 q0 -56 26 -84 M236 534 q-30 -40 -52 -48', '#f28c4b', 14)}${C(262, 446, 11, '#f28c4b')}</g>
  <g>${[0, 1, 2, 3, 4].map((i) => PS(`M${700 + (i - 2) * 16} 540 q${(i - 2) * 8} -52 ${(i - 2) * 20} -78`, '#2c9e7a', 9, 0.9)).join('')}
  ${[0, 1, 2].map((i) => PS(`M${316 + i * 22} 548 q${(i - 1) * 10} -44 ${(i - 1) * 22} -66`, '#3db38a', 8, 0.9)).join('')}</g>
  <g>${R(286, 508, 118, 58, '#7a4a2b', 8)}${v
    ? `${PA('M286 508 a59 34 0 0 1 118 0 Z', '#8a5a33')}${R(286, 500, 118, 14, '#5d3a22', 6)}`
    : `<g transform="rotate(-24 286 508)">${PA('M286 508 a59 34 0 0 1 118 0 Z', '#8a5a33')}</g>${C(322, 502, 13, '#ffd166')}${C(350, 494, 15, '#f2c94c')}${C(378, 502, 12, '#ffe9a3')}${star4(350, 486, 12, '#fff2c4')}`}
  ${R(334, 522, 22, 26, '#f2c94c', 5)}${C(345, 532, 5, '#7a4a2b')}
  ${[0, 1, 2].map((i) => LN(300 + i * 42, 508, 300 + i * 42, 566, '#5d3a22', 6)).join('')}</g>
  <g>${P('150,556 162,534 174,556 198,550 182,568 190,592 162,580 136,592 144,568 128,550', '#f2a13c')}${C(162, 564, 6, '#c97a2b')}</g>
  ${v ? `<g>${P('646,540 657,520 668,540 690,535 676,551 683,573 657,562 633,573 640,551 626,535', '#b58ce8')}${C(657, 548, 5, '#7a4fa3')}</g>` : ''}
  <g>${PA('M716 428 a34 30 0 0 1 68 0 Z', v ? '#f2c94c' : '#f4e3d0')}${[0, 1, 2, 3].map((i) => PS(`M${726 + i * 16} 428 q${-6 + i * 4} -24 ${-2 + i * 3} -30`, '#c9a88a', 4)).join('')}${E(750, 434, 38, 10, '#e8d2b8')}</g>
  <g>${PS('M84 150 q10 60 -6 104', '#5a6b7a', 10)}${C(84, 140, 13, 'none')}<circle cx="84" cy="140" r="13" fill="none" stroke="#5a6b7a" stroke-width="8"/>
  ${PS('M48 236 q30 26 66 6 M48 236 l-6 -22 M114 242 l4 -24', '#5a6b7a', 10)}</g>
  ${[220, 470, 600].map((x) => E(x, 566, 52, 10, '#c9a86a', 0.5)).join('')}`;
}

defScene('station', 'Snowy Train Station', 'Plate VII · The Winter Line', 90, station, [
  { x: 314, y: 362, r: 50, type: 'colour', label: 'The first carriage turns teal' },
  { x: 622, y: 168, r: 46, type: 'pattern', label: 'The station clock runs backwards' },
  { x: 214, y: 258, r: 50, type: 'text', label: 'Northbound becomes southbound' },
  { x: 648, y: 462, r: 44, type: 'missing', label: 'The snowman loses his top hat' },
  { x: 108, y: 462, r: 44, type: 'count', label: 'The platform lamp goes out' },
  { x: 548, y: 540, r: 44, type: 'added', label: 'A second suitcase waits' },
  { x: 742, y: 440, r: 46, type: 'colour', label: 'Tree baubles turn gold' },
  { x: 510, y: 361, r: 42, type: 'pattern', label: 'A carriage curtain is drawn' },
  { x: 700, y: 566, r: 44, type: 'reflection', label: 'Lamplight pools wider on the snow' },
]);
defScene('reef', 'Coral Reef', 'Plate VIII · The Sunken Chart', 95, reef, [
  { x: 224, y: 210, r: 44, type: 'colour', label: 'One fish in the school turns violet' },
  { x: 516, y: 330, r: 46, type: 'pattern', label: 'The turtle loses a shell diamond' },
  { x: 657, y: 546, r: 42, type: 'added', label: 'A violet starfish appears' },
  { x: 345, y: 500, r: 50, type: 'pattern', label: 'The treasure chest slams shut' },
  { x: 636, y: 140, r: 52, type: 'moved', label: 'The jellyfish drifts down-current' },
  { x: 120, y: 472, r: 50, type: 'colour', label: 'The staghorn coral turns jade' },
  { x: 434, y: 120, r: 46, type: 'count', label: 'Two more bubbles rise' },
  { x: 750, y: 414, r: 44, type: 'colour', label: 'The great shell gilds itself' },
  { x: 664, y: 300, r: 44, type: 'swapped', label: 'Two reef fish swap colours' },
]);

/* ---------------- 9 · Lighthouse Festival ---------------- */
function bunting(x1, y1, x2, y2, sag, cols, swapAt = -1) {
  let s = PS(`M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + sag} ${x2} ${y2}`, '#2c2438', 3);
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = x1 + (x2 - x1) * t;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    let col = cols[i % cols.length];
    if (swapAt >= 0 && (i === swapAt || i === swapAt + 2)) col = cols[(i === swapAt ? swapAt + 2 : swapAt) % cols.length];
    s += P(`${x - 13},${y} ${x + 13},${y} ${x},${y + 30}`, col);
  }
  return s;
}
function firework(x, y, s, col) {
  let out = C(x, y, 5 * s, '#fff6e0');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    out += LN(x + Math.cos(a) * 14 * s, y + Math.sin(a) * 14 * s, x + Math.cos(a) * 52 * s, y + Math.sin(a) * 52 * s, col, 4 * s, 0.9);
    out += C(x + Math.cos(a) * 60 * s, y + Math.sin(a) * 60 * s, 4 * s, col);
  }
  return out;
}
function lighthouseFestival(v, p) {
  const stallLanterns = (n) => Array.from({ length: n }, (_, i) => lantern(268 + i * 36, 512, 0.72, ['#e5534b', '#f2c94c', '#39c2a5', '#e88bb0'][i])).join('');
  return `<defs>${grad(p, 'sky', [[0, '#1d2c57'], [0.55, '#5d4a7a'], [0.82, '#c96f6b'], [1, '#f2b879']])}${grad(p, 'sea', [[0, '#7a6a8c'], [0.3, '#2e5a7a'], [1, '#16344e']])}</defs>
  ${R(0, 0, 800, 600, `url(#${p}sky)`)}${stars(71, 80, 240, '#ffe9c4')}
  ${C(548, 66, 24, '#f7ead0')}${C(560, 58, 20, '#33255e', 0.85)}
  ${firework(120, 92, 0.8, '#f2c94c')}${v ? firework(665, 105, 1.05, '#e88bb0') : ''}${firework(430, 66, 0.55, '#7fd0dd')}
  ${cloud(300, 120, 0.62, '#8c6a8c', 0.65)}${cloud(720, 200, 0.55, '#a87a8c', 0.6)}
  ${P('0,352 180,288 360,352', '#2c3a5e', 0.8)}${P('520,352 680,292 800,352', '#26334f', 0.85)}
  ${R(0, 348, 800, 126, `url(#${p}sea)`)}${waves(366, '#cfe6f2', 0.5, 33)}
  ${E(165, 408, v ? 26 : 52, 7, '#ffe9a3', v ? 0.35 : 0.65)}${E(165, 428, v ? 18 : 38, 6, '#ffe9a3', v ? 0.25 : 0.5)}${E(165, 446, v ? 30 : 58, 6, '#f2b879', 0.4)}
  ${v ? '' : `<g>${P('632,404 748,404 724,432 654,432', '#7a4a2b')}${LN(690, 404, 690, 348, '#4a3220', 6)}${P('690,354 690,398 734,398', '#f7f2e2')}${P('690,362 690,398 656,398', '#e2725b')}${P('690,348 718,356 690,366', '#f2c94c')}${C(690, 418, 6, '#ffd166')}</g>`}
  ${P('0,474 800,474 800,600 0,600', '#4a3350')}${[0, 1, 2, 3, 4, 5, 6].map((i) => LN(i * 126, 474, i * 126 - 34, 600, '#33223e', 4, 0.7)).join('')}
  ${[70, 240, 420, 600, 740].map((x, i) => E(x, 540 + (i % 2) * 30, 58, 9, '#ffffff', 0.07)).join('')}
  <g>${P('96,474 132,474 148,240 112,240', '#f4efe4')}${P('106,404 140,404 144,344 108,344', '#c8433c')}${P('112,300 148,300 148,240 112,240', '#c8433c')}
  ${P('104,474 158,474 150,440 110,440', '#8a8f96')}${R(108, 206, 44, 38, '#2c3542', 4)}${C(130, 225, 14, '#ffe9a3')}${C(130, 225, 30, '#ffe9a3', 0.3)}
  ${P('98,206 162,206 130,176', '#8c2f39')}${R(118, 380, 24, 38, '#6b4429', 10)}${windowLit(118, 316, 24, 28, true)}</g>
  ${P(v ? '148,214 560,120 560,196 148,240' : '148,210 560,238 560,314 148,240', '#ffe9a3', 0.30)}
  ${P(v ? '148,222 470,150 470,190 148,234' : '148,220 470,252 470,292 148,234', '#fff6d8', 0.28)}
  ${bunting(162, 250, 348, 214, 52, ['#e5534b', '#f2c94c', '#39c2a5', '#e88bb0'], v ? 3 : -1)}
  ${bunting(348, 214, 560, 252, 56, ['#f2c94c', '#7fb3c8', '#e5534b', '#b58ce8'])}
  ${bunting(560, 252, 772, 218, 50, ['#39c2a5', '#e88bb0', '#f2c94c', '#e5534b'])}
  <g>${LN(300, 474, 300, 330, '#4a3220', 7)}${LN(560, 474, 560, 330, '#4a3220', 7)}
  ${R(296, 322, 268, 52, '#8c2f39', 8)}${R(296, 322, 268, 52, 'none', 8)}
  ${TX(430, 357, v ? 'HARVEST FEST' : 'LIGHT FEST', 30, '#ffe9c4')}
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => C(312 + i * 34, 322, 6, i % 2 ? '#f2c94c' : '#39c2a5')).join('')}</g>
  ${stall(238, 452, 196, '#2c7a8c', '#f4efe4', '#5e3a50')}
  ${[0, 1, 2].map((i) => `<g>${E(278 + i * 52, 556, 19, 24, ['#c96f4a', '#d9a441', '#7a9e7e'][i])}${R(265 + i * 52, 528, 26, 10, '#5d3a22', 3)}</g>`).join('')}
  ${stallLanterns(v ? 4 : 3)}
  <g>${P('452,600 668,600 636,452 484,452', '#e8dcc4')}${P('560,392 668,452 636,452', '#d9c9a8')}${P('560,392 484,452 452,600 500,600', '#cbbfa6')}
  ${v
    ? [0, 1, 2, 3].map((i) => P(`${500 + i * 34},600 ${522 + i * 34},470 ${540 + i * 34},470 ${528 + i * 34},600`, i % 2 ? '#b5526b' : '#f4efe4', 0.9)).join('')
    : [0, 1, 2, 3, 4, 5].map((i) => C(500 + (i % 3) * 52, 510 + Math.floor(i / 3) * 52, 13, '#b5526b', 0.85)).join('')}
  ${P('528,600 592,600 560,486', '#5d3a22')}${LN(560, 392, 560, 356, '#4a3220', 6)}${P('560,356 560,382 598,369', '#f2c94c')}</g>
  ${E(740, 562, v ? 58 : 30, 11, '#1c1230', v ? 0.65 : 0.4)}
  <g>${LN(740, 556, 740, 452, '#2c3542', 7)}${lantern(740, 436, 0.95, '#f2c94c')}${R(706, 500, 68, 34, '#274b6b', 5)}${TX(740, 523, 'CIDER', 19, '#ffe9c4')}</g>
  <g>${C(196, 548, 14, '#f2c9a0')}${PA('M176 600 q2 -40 20 -40 q18 0 20 40 Z', '#2c7a8c')}${P('180,536 212,536 196,516', '#e8a13c')}</g>
  <g>${C(694, 560, 13, '#c98d64')}${PA('M676 600 q0 -34 18 -34 q18 0 18 34 Z', '#b5526b')}</g>
  ${lamp(44, 574, 0.85)}${gull(610, 300, 0.8, '#d9c9e8')}${gull(668, 278, 0.65, '#d9c9e8')}`;
}

/* ---------------- 10 · Clockmaker's Workshop ---------------- */
function gear(x, y, r, col, rot = 0) {
  let teeth = '';
  for (let i = 0; i < 9; i++) teeth += `<rect x="${-r * 0.16}" y="${-r * 1.18}" width="${r * 0.32}" height="${r * 0.34}" rx="${r * 0.08}" fill="${col}" transform="rotate(${i * 40})"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot})">${teeth}${C(0, 0, r, col)}${C(0, 0, r * 0.62, '#00000022')}${[0, 1, 2, 3].map((i) => `<rect x="${-r * 0.09}" y="${-r * 0.58}" width="${r * 0.18}" height="${r * 0.58}" fill="${col}" transform="rotate(${i * 90 + 20})"/>`).join('')}${C(0, 0, r * 0.2, '#5d3a22')}</g>`;
}
function clockFace(x, y, r, hAng, mAng, rim = '#6b4429') {
  const hand = (ang, len, w, col) => LN(x, y, x + Math.sin(ang) * len, y - Math.cos(ang) * len, col, w);
  return `${C(x, y, r, '#fdf8ea')}<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${rim}" stroke-width="${Math.max(4, r * 0.14)}"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((h) => { const a = (h / 12) * Math.PI * 2; return C(x + Math.sin(a) * r * 0.8, y - Math.cos(a) * r * 0.8, Math.max(2, r * 0.05), '#33414f'); }).join('')}
  ${hand(hAng, r * 0.52, Math.max(4, r * 0.11), '#33414f')}${hand(mAng, r * 0.74, Math.max(3, r * 0.08), '#c8433c')}${C(x, y, r * 0.09, '#33414f')}`;
}
function clockmaker(v, p) {
  const books = (n) => Array.from({ length: n }, (_, i) => `<g>${R(492 + i * 26, 300 - (i % 3) * 6, 21, 58 + (i % 3) * 6, ['#b5524b', '#2c7a8c', '#d9a441', '#5d4a9e', '#2c9e7a', '#c96f4a'][i % 6], 3)}${LN(496 + i * 26, 312, 509 + i * 26, 312, '#fdf3d8', 3)}</g>`).join('');
  return `<defs>${grad(p, 'wall', [[0, '#5e4a3a'], [0.6, '#7a5f45'], [1, '#8c6f4e']])}${grad(p, 'floor', [[0, '#6b4a2f'], [1, '#4a3220']])}</defs>
  ${R(0, 0, 800, 600, `url(#${p}wall)`)}
  ${Array.from({ length: 10 }, (_, r) => Array.from({ length: 14 }, (_, c) => C(34 + c * 56 + (r % 2) * 26, 34 + r * 44, 3, '#f2d8a8', 0.16)).join('')).join('')}
  ${R(0, 470, 800, 130, `url(#${p}floor)`)}${[0, 1, 2, 3, 4, 5, 6].map((i) => LN(i * 128, 470, i * 128 - 40, 600, '#33241a', 4, 0.65)).join('')}
  ${E(400, 552, 240, 34, '#8c2f39')}${E(400, 552, 196, 25, '#b5524b')}${E(400, 552, 140, 16, '#e8a13c', 0.8)}
  <g>${R(330, 46, 280, 54, '#2c1e3e', 8)}${TX(470, 82, v ? 'WATCHES · FIXED' : 'CLOCKS · REPAIRS', 26, '#ffd97a')}
  ${[0, 1, 2, 3, 4, 5, 6].map((i) => C(352 + i * 40, 46, 5, '#f2c94c')).join('')}</g>
  <g>${R(226, 104, 148, 268, '#6b4429', 12)}${R(240, 118, 120, 254, '#8a5f3a', 9)}
  ${clockFace(300, 188, 52, v ? 2.4 : 0.9, v ? 5.6 : 3.4)}
  ${R(282, 252, 36, 104, '#3a2c20', 6)}${LN(300, 262, v ? 322 : 282, 330, '#c9a24b', 5)}${C(v ? 324 : 280, 340, 17, '#e8b64c')}${C(v ? 324 : 280, 340, 17, '#ffffff', 0.18)}
  ${TX(300, 366, 'EST. 1897', 14, '#ffe9c4', 'middle', 'bold', 1)}</g>
  ${gear(640, 196, 56, '#c9a24b', v ? 38 : 0)}${gear(552, 150, 34, '#8a8f96', 18)}${gear(716, 292, 38, '#b07a45', 8)}${gear(612, 300, 24, '#7a9e7e', 30)}
  <g>${R(40, 128, 128, 158, '#274b6b', 8)}${R(52, 140, 104, 134, '#16283f', 5)}${stars(83, 22, 240)}
  ${C(126, 176, 17, '#f7ead0')}${C(134, 170, 14, '#16283f')}${LN(104, 140, 104, 274, '#274b6b', 6)}${LN(52, 206, 156, 206, '#274b6b', 6)}
  ${R(34, 286, 140, 14, '#6b4429', 4)}${flower(70, 292, 0.8, '#e88bb0')}${flower(138, 292, 0.8, '#f2c94c')}</g>
  <g>${R(58, 330, 124, 96, '#7a5a3a', 8)}${P('50,332 190,332 120,284', '#8c4a3a')}${C(120, 366, 30, '#fdf8ea')}
  <circle cx="120" cy="366" r="30" fill="none" stroke="#5d3a22" stroke-width="5"/>
  ${v ? `<g>${E(120, 316, 17, 12, '#3a6ea8')}${C(136, 308, 9, '#3a6ea8')}${P('144,308 158,312 144,316', '#e8a13c')}${C(138, 306, 2.5, '#fff')}${PS('M104 318 q-16 6 -24 0', '#2c5484', 6)}</g>` : R(104, 304, 32, 22, '#5d3a22', 4)}
  ${LN(120, 366, 120, 346, '#33414f', 5)}${LN(120, 366, 138, 374, '#c8433c', 4)}</g>
  <g>${R(470, 356, 210, 14, '#5d3a22', 4)}${books(v ? 6 : 7)}
  ${[0, 1, 2].map((i) => `<g>${E(502 + i * 58, 282, 17, 21, ['#7fb3c8', '#e8a13c', '#b58ce8'][i], 0.9)}${R(491 + i * 58, 256, 22, 9, '#5d3a22', 3)}${gear(502 + i * 58, 284, 10, '#5d3a22')}</g>`).join('')}</g>
  ${clockFace(452, 196, 34, 1.8, 4.6, '#2c7a8c')}${clockFace(452, 282, 26, 5.2, 1.1, '#b5526b')}
  <g>${R(70, 452, 660, 26, '#5d3a22', 6)}${R(96, 478, 24, 74, '#4a3220')}${R(680, 478, 24, 74, '#4a3220')}
  ${[0, 1, 2, 3, 4, 5].map((i) => LN(96 + i * 118, 465, 170 + i * 118, 465, '#7a5a3a', 3, 0.8)).join('')}</g>
  <g>${E(150, 512, v ? 74 : 40, 12, '#1c1230', v ? 0.55 : 0.35)}
  ${LN(118, 452, 150, 382, '#33414f', 8)}${P('118,382 186,382 152,340', '#2c9e7a')}${C(152, 392, 15, '#ffd97a')}${C(152, 392, 34, '#ffd97a', 0.25)}</g>
  <g>${gear(262, 424, 27, '#c9a24b', 12)}${gear(322, 434, 19, '#8a8f96', 40)}
  ${LN(372, 448, 420, 410, '#8a8f96', 7)}${C(424, 406, 10, '#c8433c')}
  ${R(240, 444, 96, 12, '#e8dcc4', 4)}${TX(288, 454, 'SPRING', 11, '#5d3a22', 'middle', 'bold', 1)}</g>
  <g>${PA('M402 452 h52 l-6 34 h-40 Z', v ? '#2c7a8c' : '#b5526b')}${PS('M454 458 q24 -4 20 16', v ? '#2c7a8c' : '#b5526b', 7)}
  ${PA('M474 452 h52 l-6 34 h-40 Z', v ? '#b5526b' : '#2c7a8c')}${PS('M526 458 q24 -4 20 16', v ? '#b5526b' : '#2c7a8c', 7)}
  ${PS('M420 438 q8 -14 0 -26 M492 438 q8 -14 0 -26', '#ffffff', 4, 0.7)}</g>
  <g>${R(622, 386, 118, 86, '#8a6a44', 10)}${R(634, 398, 94, 62, '#bfe0ea', 7)}
  ${v ? `<g>${C(664, 424, 13, '#f7ead0')}${C(672, 418, 11, '#bfe0ea')}${star4(704, 442, 9, '#ffffff')}</g>` : `<g>${C(664, 424, 13, '#ffd97a')}${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * Math.PI * 2; return LN(664 + Math.cos(a) * 18, 424 + Math.sin(a) * 18, 664 + Math.cos(a) * 25, 424 + Math.sin(a) * 25, '#e8a13c', 4); }).join('')}</g>`}
  ${PS('M640 452 L690 404 M668 456 L716 410', '#ffffff', 7, 0.45)}${TX(681, 490, 'MIRROR', 13, '#ffe9c4', 'middle', 'bold', 2)}</g>
  <g>${E(566, 540, 34, 18, '#2c2438')}${C(602, 522, 16, '#2c2438')}${P('592,512 596,496 606,508', '#2c2438')}${P('606,510 616,498 618,514', '#2c2438')}
  ${PS('M534 536 q-28 -2 -34 -30', '#2c2438', 8)}${C(598, 520, 3, '#ffd97a')}${C(610, 520, 3, '#ffd97a')}</g>
  ${lamp(760, 560, 0.8)}`;
}

/* ---------------- 11 · Monsoon Railway ---------------- */
function monsoonRailway(v, p) {
  const rain = (() => { const r = rng(97); let s = ''; for (let i = 0; i < 90; i++) { const x = r() * 820, y = r() * 560; s += LN(x, y, x - 9, y + 30, '#dff2fb', 2.4, 0.4 + r() * 0.4); } return s; })();
  const carriage = (x, col, curtain) => `<g>${R(x, 318, 188, 96, col, 12)}${R(x, 300, 188, 24, '#5a6b7a', 10)}
    ${[0, 1, 2].map((i) => `<g>${R(x + 16 + i * 60, 338, 42, 40, '#ffe9a3', 5)}${curtain && i === 1 ? P(`${x + 16 + i * 60},338 ${x + 58 + i * 60},338 ${x + 37 + i * 60},378`, '#b5526b') : LN(x + 37 + i * 60, 338, x + 37 + i * 60, 378, '#33414f', 4)}</g>`).join('')}
    ${R(x + 12, 390, 164, 11, '#22344e', 5)}${C(x + 42, 428, 18, '#161c26')}${C(x + 42, 428, 8, '#8a8f96')}${C(x + 146, 428, 18, '#161c26')}${C(x + 146, 428, 8, '#8a8f96')}</g>`;
  const bags = (n) => Array.from({ length: n }, (_, i) => `<g>${R(540 + i * 46, 492 - (i % 2) * 8, 40, 34, ['#8c4a3a', '#2c7a8c', '#d9a441', '#5d4a9e'][i], 6)}${PS(`M${552 + i * 46} ${492 - (i % 2) * 8} q8 -13 16 0`, '#4a3220', 5)}</g>`).join('');
  return `<defs>${grad(p, 'sky', [[0, '#33455e'], [0.55, '#5d748c'], [1, '#9db3ba']])}${grad(p, 'river', [[0, '#3d7a8c'], [1, '#1d4a5e']])}</defs>
  ${R(0, 0, 800, 600, `url(#${p}sky)`)}
  ${cloud(150, 76, 1.15, '#46586e', 0.95)}${cloud(430, 56, 1.3, '#3d4f66', 0.95)}${cloud(700, 86, 1.05, '#46586e', 0.95)}
  ${v ? `<g>${P('150,96 112,176 146,176 118,252 196,158 158,158 190,96', '#ffe97a')}${P('150,96 112,176 146,176 118,252 196,158 158,158 190,96', '#ffffff', 0.35)}</g>` : ''}
  ${P('-20,330 170,190 360,330', '#3d5a52', 0.9)}${P('470,330 650,200 830,330', '#35524c', 0.9)}
  ${[70, 130, 620, 700].map((x, i) => pine(x, 336, 0.85 + (i % 2) * 0.25, '#1e4034', '#2c5a44')).join('')}
  ${palm(756, 420, 0.85)}${palm(40, 436, 0.75)}
  <g>${LN(540, 196, 540, 118, '#33414f', 6)}${P(v ? '540,118 540,146 492,132' : '540,118 540,146 588,132', '#e8a13c')}${C(540, 112, 7, '#c8433c')}</g>
  <g>${R(268, 140, 264, 58, '#173d2e', 8)}${TX(400, 178, v ? 'MONSOON JCT · 2' : 'MONSOON JCT · 1', 27, '#ffe9c4')}
  ${LN(300, 198, 300, 252, '#33414f', 7)}${LN(500, 198, 500, 252, '#33414f', 7)}
  ${[0, 1, 2, 3, 4, 5].map((i) => C(292 + i * 44, 140, 5, '#ffd97a')).join('')}</g>
  ${R(0, 440, 800, 72, `url(#${p}river)`)}${waves(452, '#cfe6f2', 0.65, 41)}
  ${E(480, 545, v ? 150 : 84, 13, '#0d2436', v ? 0.6 : 0.35)}
  ${[70, 250, 430, 610].map((x) => `<g>${PA(`M${x} 512 v-64 a62 52 0 0 1 124 0 v64 h-26 v-58 a36 32 0 0 0 -72 0 v58 Z`, '#7a6a5e')}</g>`).join('')}
  ${R(0, 436, 800, 16, '#5a6b7a')}${LN(0, 442, 800, 442, '#33414f', 5)}
  <g>${R(28, 306, 148, 108, '#274b6b', 14)}${R(28, 288, 148, 26, '#46586e', 10)}${R(124, 326, 38, 42, '#ffe9a3', 5)}
  ${R(44, 326, 58, 42, '#7fb3c8', 5)}${C(66, 428, 20, '#161c26')}${C(66, 428, 8, '#8a8f96')}${C(140, 428, 20, '#161c26')}${C(140, 428, 8, '#8a8f96')}
  ${R(56, 250, 30, 42, '#22344e', 6)}${C(71, 230, 16, '#ffffff', 0.85)}${C(84, 202, 21, '#ffffff', 0.65)}${C(102, 170, 26, '#ffffff', 0.45)}
  ${C(34, 392, 11, '#ffd97a')}${C(34, 392, 26, '#ffd97a', 0.3)}${TX(102, 400, 'No. 9', 17, '#ffe9c4')}</g>
  ${carriage(186, '#2c7a6e', !v)}
  ${carriage(384, '#8c4a5e', false)}
  <g>${LN(660, 440, 660, 300, '#22344e', 8)}${R(638, 232, 44, 78, '#161c26', 10)}
  ${C(660, 254, 13, v ? '#3ddc84' : '#e5534b')}${C(660, 254, 22, v ? '#3ddc84' : '#e5534b', 0.3)}
  ${C(660, 288, 13, v ? '#5a3a3a' : '#2c4a3a')}${P('634,232 686,232 660,208', '#22344e')}</g>
  ${R(0, 512, 800, 88, '#6b7a7e')}${[0, 1, 2, 3, 4, 5, 6].map((i) => LN(i * 126, 512, i * 126 - 26, 600, '#54666a', 4, 0.8)).join('')}
  <g>${E(220, 532, 86, 16, '#9fd4e8', 0.85)}${E(220, 528, 62, 11, '#cfeef8', 0.9)}
  ${v ? `<g>${E(196, 528, 30, 6, '#e5534b', 0.75)}${E(248, 530, 24, 5, '#f2c94c', 0.75)}</g>` : `<g>${E(220, 528, 16, 5, '#ffffff', 0.8)}</g>`}
  ${[0, 1, 2, 3].map((i) => `<circle cx="${168 + i * 36}" cy="${524 + (i % 2) * 10}" r="${7 + (i % 3) * 3}" fill="none" stroke="#ffffff" stroke-width="2.5" opacity="0.75"/>`).join('')}</g>
  <g>${PA('M300 470 a60 44 0 0 1 120 0 Z', v ? '#7a4fa3' : '#e5534b')}
  ${[0, 1, 2, 3, 4].map((i) => PS(`M360 428 Q${312 + i * 24} 448 ${304 + i * 28} 470`, '#00000030', 4)).join('')}
  ${LN(360, 428, 360, 520, '#4a3220', 6)}${PS('M360 520 q0 16 -16 12', '#4a3220', 6)}
  ${C(360, 496, 15, '#f2c9a0')}${PA('M338 560 q2 -50 22 -50 q20 0 22 50 Z', '#2c7a8c')}${R(344, 528, 32, 10, '#f2c94c', 5)}</g>
  ${bags(v ? 4 : 3)}
  <g>${C(470, 522, 14, '#c98d64')}${PA('M450 580 q2 -46 20 -46 q18 0 20 46 Z', '#d9a441')}${P('454,512 486,512 470,492', '#2c9e7a')}</g>
  ${lamp(96, 584, 0.9)}${lamp(742, 584, 0.9)}
  <g>${R(636, 452, 104, 36, '#173d2e', 5)}${TX(688, 477, 'PLATFORM 2', 18, '#ffe9c4')}</g>
  ${rain}`;
}

/* ---------------- 12 · Aurora Camp ---------------- */
function auroraCamp(v, p) {
  const lanterns = (n) => Array.from({ length: n }, (_, i) => lantern(616 + i * 34, 366 + Math.sin(i * 1.2) * 8, 0.68, ['#e5534b', '#f2c94c', '#39c2a5', '#e88bb0'][i])).join('');
  return `<defs>${grad(p, 'sky', [[0, '#0a1230'], [0.55, '#16294e'], [1, '#2c4a5e']])}${grad(p, 'snow', [[0, '#eef4fa'], [1, '#c4d6e6']])}</defs>
  ${R(0, 0, 800, 600, `url(#${p}sky)`)}${stars(101, 140, 320)}
  ${PA('M-20 170 Q180 60 400 118 T820 70 L820 150 Q600 210 400 158 T-20 240 Z', v ? '#b58ce8' : '#3ddc9e', 0.42)}
  ${PA('M-20 210 Q220 110 440 162 T820 118 L820 176 Q580 238 420 196 T-20 276 Z', v ? '#e88bb0' : '#39c2d8', 0.30)}
  ${PA('M-20 130 Q260 30 520 84 T820 40 L820 92 Q540 140 300 104 T-20 178 Z', '#7ff2c8', 0.22)}
  ${v ? `<g>${C(650, 90, 6, '#ffffff')}${PS('M650 90 L580 132', '#ffffff', 5, 0.85)}${PS('M654 98 L596 134', '#7fd0dd', 3, 0.6)}</g>` : ''}
  ${C(104, 82, 26, '#f7ead0')}${C(117, 74, 22, '#101c3e')}
  ${P('-20,380 180,230 380,380', '#2c4258')}${P('120,278 180,230 242,278 212,262 180,284 150,260', '#eef4fa')}
  ${P('420,380 620,220 820,380', '#263a4e')}${P('558,272 620,220 684,272 650,254 620,278 592,252', '#eef4fa')}
  ${PA('M0 404 Q260 362 520 394 T800 386 V600 H0 Z', `url(#${p}snow)`)}
  ${[36, 86, 716, 764].map((x, i) => pine(x, 452 + (i % 2) * 26, 1.05, '#173d2e', '#21543e')).join('')}
  <g>${R(596, 300, 132, 92, '#6b4a2f')}${P('584,302 740,302 662,248', '#4a3220')}${P('584,302 740,302 662,248', '#ffffff', 0.3)}
  ${windowLit(616, 324, 28, 32, true)}${windowLit(682, 324, 28, 32, true)}${R(650, 348, 26, 44, '#4a3220', 4)}
  ${R(700, 262, 18, 36, '#8a8f96')}${C(709, 246, 10, '#ffffff', 0.8)}${C(720, 226, 13, '#ffffff', 0.6)}</g>
  ${PS('M596 352 Q680 392 772 350', '#2c2438', 3)}${lanterns(v ? 4 : 3)}
  <g>${LN(118, 420, 118, 306, '#5d3a22', 9)}${LN(196, 420, 196, 306, '#5d3a22', 9)}
  ${R(72, 300, 170, 62, '#7a5a3a', 8)}${R(72, 300, 170, 62, 'none', 8)}
  ${TX(157, 330, v ? 'AURORA CAMP · S' : 'AURORA CAMP · N', 20, '#ffe9c4')}
  ${TX(157, 352, 'EST. 1962', 14, '#e8dcc4', 'middle', 'bold', 2)}
  ${[0, 1, 2, 3].map((i) => C(92 + i * 44, 300, 5, '#ffd97a')).join('')}</g>
  <g>${P('238,486 422,486 330,366', '#e8dcc4')}${P('330,366 422,486 330,486', '#d9c9a8')}
  ${v
    ? [0, 1, 2, 3].map((i) => C(288 + (i % 2) * 76, 424 + Math.floor(i / 2) * 44, 14, '#2c9e7a', 0.85)).join('')
    : [0, 1, 2, 3].map((i) => P(`${272 + i * 34},486 ${300 + i * 34},402 ${318 + i * 34},402 ${306 + i * 34},486`, i % 2 ? '#e2725b' : '#f4efe4', 0.9)).join('')}
  ${P('300,486 360,486 330,402', '#4a3220')}${LN(330, 366, 330, 332, '#4a3220', 6)}${P('330,332 330,356 366,344', '#f2c94c')}
  ${E(330, 494, 104, 12, '#9db8cc', 0.55)}</g>
  <g>${P('452,478 556,478 504,398', '#2c7a8c')}${P('504,398 556,478 504,478', '#256a78')}${P('484,478 524,478 504,424', '#2c2438')}</g>
  ${v ? '' : `<g>${E(560, 478, 42, 24, '#9fb2c0')}${C(604, 458, 19, '#b8c8d4')}${P('592,444 598,426 608,440', '#d9d2c2')}${P('608,442 618,428 620,446', '#d9d2c2')}
  ${P('620,462 640,468 620,474', '#c9bfa8')}${C(608, 454, 3.5, '#222')}${R(584, 468, 30, 12, '#c8433c', 6)}
  ${[0, 1, 2, 3].map((i) => LN(532 + i * 22, 494, 530 + i * 22, 520, '#8ba0b0', 10)).join('')}
  ${PS('M520 470 q-24 -16 -18 -38', '#9fb2c0', 11)}</g>`}
  <g>${E(180, 540, 118, 30, '#a8d4ea')}${E(180, 534, 92, 21, '#cfeef8')}
  ${v ? `<g>${PS('M104 536 q60 -14 128 -4', '#b58ce8', 8, 0.75)}${PS('M122 550 q52 -10 104 -2', '#e88bb0', 6, 0.65)}</g>`
      : `<g>${PS('M104 536 q60 -14 128 -4', '#3ddc9e', 8, 0.75)}${PS('M122 550 q52 -10 104 -2', '#39c2d8', 6, 0.65)}</g>`}
  ${[0, 1, 2].map((i) => PS(`M${120 + i * 52} 522 l14 12 M${134 + i * 52} 522 l-14 12`, '#ffffff', 3, 0.8)).join('')}</g>
  ${E(470, 562, v ? 92 : 46, 12, '#5a748c', v ? 0.6 : 0.35)}
  <g>${[0, 1, 2, 3].map((i) => `<g transform="rotate(${i * 42} 520 540)">${R(492, 534, 56, 11, '#6b4429', 5)}</g>`).join('')}
  ${PA('M520 486 Q552 528 538 552 Q520 566 502 552 Q488 526 520 486', '#f28c4b')}
  ${PA('M520 508 Q540 534 532 550 Q520 560 508 550 Q500 532 520 508', '#f2c94c')}
  ${C(520, 540, 34, '#ffb84d', 0.28)}${[0, 1, 2, 3, 4].map((i) => C(500 + i * 11, 486 - (i % 3) * 16, 3.5, '#ffd97a')).join('')}</g>
  <g>${C(596, 524, 14, '#f2c9a0')}${PA('M574 578 q2 -44 22 -44 q20 0 22 44 Z', '#b5526b')}
  ${R(580, 532, 32, 11, v ? '#2c7a8c' : '#e5534b', 5)}${P('582,514 610,514 596,494', v ? '#2c7a8c' : '#e5534b')}</g>
  <g>${C(648, 528, 13, '#c98d64')}${PA('M628 578 q2 -42 20 -42 q18 0 20 42 Z', '#2c7a6e')}
  ${R(632, 536, 32, 11, v ? '#e5534b' : '#2c7a8c', 5)}${P('634,518 662,518 648,498', v ? '#e5534b' : '#2c7a8c')}</g>
  <g>${LN(404, 520, 452, 452, '#33414f', 6)}${LN(476, 520, 452, 452, '#33414f', 6)}${LN(440, 520, 452, 452, '#33414f', 6)}
  <g transform="rotate(-32 452 446)">${R(404, 434, 104, 24, '#b5526b', 11)}${R(492, 430, 20, 32, '#33414f', 6)}</g></g>
  <g>${R(92, 452, 74, 16, '#8c4a3a', 6)}${PS('M92 468 q-18 10 -4 22 M166 468 q18 10 4 22', '#6b3428', 7)}
  ${R(108, 424, 44, 30, '#d9a441', 6)}${LN(108, 439, 152, 439, '#b07a2b', 5)}</g>
  ${[250, 360, 700].map((x) => E(x, 578, 62, 11, '#ffffff', 0.85)).join('')}
  ${lamp(268, 560, 0.8)}`;
}

defScene('lighthouse', 'Lighthouse Festival', 'Plate IX · The Festival Coast', 95, lighthouseFestival, [
  { x: 400, y: 150, r: 52, type: 'rotation', label: 'The light beam swings skyward' },
  { x: 665, y: 105, r: 50, type: 'added', label: 'A pink firework bursts overhead' },
  { x: 430, y: 348, r: 48, type: 'text', label: 'The banner renames the festival' },
  { x: 255, y: 252, r: 44, type: 'swapped', label: 'Two bunting flags swap colours' },
  { x: 690, y: 395, r: 46, type: 'missing', label: 'The festival boat sails away' },
  { x: 165, y: 425, r: 44, type: 'reflection', label: 'The light reflection fades on the sea' },
  { x: 560, y: 500, r: 50, type: 'pattern', label: 'The big top trades spots for stripes' },
  { x: 322, y: 512, r: 46, type: 'count', label: 'A fourth stall lantern is lit' },
  { x: 740, y: 530, r: 46, type: 'shadow', label: 'The lantern shadow stretches long' },
]);
defScene('clockmaker', "The Clockmaker's Workshop", 'Plate X · The Tick-Tock Lane', 100, clockmaker, [
  { x: 640, y: 196, r: 52, type: 'rotation', label: 'The great brass gear turns' },
  { x: 300, y: 188, r: 50, type: 'pattern', label: 'The grandfather clock tells a new time' },
  { x: 470, y: 73, r: 48, type: 'text', label: 'The shop sign changes its trade' },
  { x: 126, y: 316, r: 44, type: 'added', label: 'The cuckoo pops out to say hello' },
  { x: 302, y: 330, r: 44, type: 'moved', label: 'The pendulum swings to the other side' },
  { x: 568, y: 328, r: 48, type: 'count', label: 'One ledger leaves the shelf' },
  { x: 150, y: 514, r: 48, type: 'shadow', label: 'The bench lamp shadow lengthens' },
  { x: 468, y: 470, r: 48, type: 'swapped', label: 'The tea mugs swap colours' },
  { x: 681, y: 430, r: 46, type: 'reflection', label: 'The mirror reflects night instead of day' },
]);
defScene('monsoon', 'Monsoon Railway', 'Plate XI · The Rain Line', 100, monsoonRailway, [
  { x: 154, y: 168, r: 50, type: 'added', label: 'Lightning splits the storm' },
  { x: 660, y: 260, r: 46, type: 'colour', label: 'The signal turns green' },
  { x: 400, y: 169, r: 50, type: 'text', label: 'The junction board renumbers itself' },
  { x: 540, y: 132, r: 44, type: 'rotation', label: 'The windsock flips with the gale' },
  { x: 220, y: 530, r: 50, type: 'reflection', label: 'Festival colours reflect in the puddle' },
  { x: 606, y: 508, r: 48, type: 'count', label: 'A fourth suitcase joins the platform' },
  { x: 360, y: 448, r: 50, type: 'colour', label: 'The umbrella turns violet' },
  { x: 261, y: 358, r: 44, type: 'pattern', label: 'A carriage curtain is drawn' },
  { x: 480, y: 545, r: 50, type: 'shadow', label: 'The train shadow deepens on the river' },
]);
defScene('aurora', 'Aurora Camp', 'Plate XII · The Northern Dark', 105, auroraCamp, [
  { x: 400, y: 130, r: 54, type: 'colour', label: 'The aurora blushes violet and pink' },
  { x: 650, y: 90, r: 46, type: 'added', label: 'A shooting star crosses the camp' },
  { x: 157, y: 331, r: 48, type: 'text', label: 'The camp sign points south instead' },
  { x: 330, y: 430, r: 52, type: 'pattern', label: 'The great tent trades stripes for spots' },
  { x: 570, y: 478, r: 48, type: 'missing', label: 'The husky wanders off into the snow' },
  { x: 666, y: 366, r: 46, type: 'count', label: 'A fourth lantern joins the string' },
  { x: 180, y: 536, r: 50, type: 'reflection', label: 'The lake reflection follows the aurora' },
  { x: 470, y: 562, r: 46, type: 'shadow', label: 'The firelight shadow stretches across the snow' },
  { x: 622, y: 536, r: 46, type: 'swapped', label: 'The campers swap scarf colours' },
]);

/** Render one plate as a standalone SVG string. prefix keeps gradient ids unique per panel. */
export function plateSVG(scene, variant, prefix) {
  return `<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${scene.title}">${scene.art(variant, prefix)}</svg>`;
}
export const TOTAL_DIFFS = SCENES.reduce((n, s) => n + s.diffs.length, 0);
