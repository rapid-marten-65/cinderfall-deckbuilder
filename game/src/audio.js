// Tiny WebAudio synth: no audio files, everything is oscillators and noise.
let ctx = null, muted = false;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.16, slide = 0, delay = 0) {
  const c = ac(); if (!c || muted) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.14, freq = 900, delay = 0) {
  const c = ac(); if (!c || muted) return;
  const t = c.currentTime + delay;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(c.destination); src.start(t);
}
export const sfx = {
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },
  unlock() { ac(); },
  click() { tone(660, 0.07, 'triangle', 0.1); },
  draw() { noise(0.12, 0.06, 2400); },
  play() { noise(0.16, 0.1, 1600); tone(440, 0.12, 'triangle', 0.08, 220); },
  hit() { noise(0.18, 0.2, 700); tone(150, 0.2, 'sawtooth', 0.12, -80); },
  bigHit() { noise(0.3, 0.26, 420); tone(90, 0.34, 'sawtooth', 0.18, -40); },
  block() { tone(320, 0.14, 'square', 0.07, -60); noise(0.08, 0.08, 3000); },
  burn() { noise(0.34, 0.13, 1100); },
  heal() { tone(523, 0.22, 'sine', 0.1); tone(784, 0.3, 'sine', 0.1, 0, 0.12); },
  gold() { tone(1318, 0.12, 'triangle', 0.1); tone(1760, 0.2, 'triangle', 0.09, 0, 0.08); },
  power() { tone(392, 0.3, 'triangle', 0.12, 200); tone(587, 0.36, 'sine', 0.1, 0, 0.1); },
  hurt() { tone(220, 0.22, 'sawtooth', 0.13, -110); noise(0.16, 0.12, 600); },
  die() { tone(330, 0.5, 'triangle', 0.13, -220); noise(0.4, 0.12, 500, 0.05); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.12, 0, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.12, 0, i * 0.16)); },
  turn() { tone(494, 0.14, 'triangle', 0.09); },
};
