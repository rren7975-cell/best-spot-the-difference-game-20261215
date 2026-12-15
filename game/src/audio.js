// WebAudio-synthesised sound: no assets. Found chime, miss thud, hint shimmer,
// win arpeggio and a soft ambient pad (harbour wind + slow chords) on toggle.
let ctx = null; let master = null; let ambientNodes = null;
export let muted = false;
export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.9; }
function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
  } catch { ctx = null; }
  return ctx;
}
function tone(freq, t0, dur, type = 'sine', vol = 0.22, slideTo = null) {
  if (!ensure()) return;
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
export function sfx(name, streak = 0) {
  if (!ensure()) return;
  const t = ctx.currentTime + 0.01;
  if (name === 'found') { const base = 660 * Math.pow(2, Math.min(streak, 7) / 12); tone(base, t, 0.35, 'sine', 0.25); tone(base * 1.5, t + 0.07, 0.4, 'sine', 0.2); tone(base * 2, t + 0.14, 0.5, 'triangle', 0.14); }
  else if (name === 'miss') { tone(140, t, 0.22, 'sine', 0.3, 70); tone(90, t, 0.18, 'triangle', 0.18, 55); }
  else if (name === 'hint') { [880, 1174, 1568].forEach((f, i) => tone(f, t + i * 0.09, 0.5, 'sine', 0.12)); }
  else if (name === 'click') tone(520, t, 0.08, 'triangle', 0.1);
  else if (name === 'win') { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, t + i * 0.13, 0.7, 'triangle', 0.2)); }
  else if (name === 'lose') { [392, 330, 262].forEach((f, i) => tone(f, t + i * 0.22, 0.6, 'sine', 0.18)); }
}
export function toggleAmbient(on) {
  if (!ensure()) return false;
  if (!on) { ambientNodes?.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } }); ambientNodes = null; return false; }
  if (ambientNodes) return true;
  const g = ctx.createGain(); g.gain.value = 0.045; g.connect(master);
  const nodes = [g];
  [196, 247, 294].forEach((f, i) => {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07 + i * 0.05;
    const lg = ctx.createGain(); lg.gain.value = 0.018;
    lfo.connect(lg); lg.connect(g.gain); o.connect(g); o.start(); lfo.start();
    nodes.push(o, lfo);
  });
  ambientNodes = nodes;
  return true;
}
