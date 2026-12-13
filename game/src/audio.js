// Tiny WebAudio synth: splashes, reel clicks, catch chimes. No audio files.
let ac = null, muted = false;
export function unlockAudio() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { ac = null; } }
  if (ac && ac.state === 'suspended') ac.resume();
}
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur, type = 'sine', vol = 0.16, slide = 0, delay = 0) {
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(dur, vol, freq, delay = 0) {
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = ac.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(ac.destination); src.start(t0);
}
export const sfx = {
  cast()   { noise(0.35, 0.10, 1400); tone(660, 0.22, 'sine', 0.05, 420); },
  splash() { noise(0.4, 0.22, 700); noise(0.25, 0.12, 1600, 0.05); },
  bite()   { tone(880, 0.12, 'triangle', 0.18); tone(1174, 0.16, 'triangle', 0.18, 0, 0.1); },
  reel()   { tone(340, 0.06, 'square', 0.05); tone(420, 0.06, 'square', 0.05, 0, 0.07); },
  good()   { tone(784, 0.14, 'triangle', 0.16); tone(1046, 0.2, 'triangle', 0.16, 0, 0.09); },
  bad()    { tone(196, 0.3, 'sawtooth', 0.10, -70); },
  snap()   { noise(0.15, 0.25, 2600); tone(150, 0.35, 'sawtooth', 0.12, -90); },
  catchJingle(rare) {
    const base = rare ? [659, 784, 988, 1318, 1568] : [523, 659, 784, 1046];
    base.forEach((f, i) => tone(f, 0.32, 'triangle', 0.17, 0, i * 0.11));
    noise(0.5, 0.10, 900);
  },
  coin()   { tone(1318, 0.1, 'square', 0.07); tone(1760, 0.22, 'square', 0.07, 0, 0.07); },
  buy()    { tone(587, 0.14, 'triangle', 0.15); tone(880, 0.24, 'triangle', 0.15, 0, 0.1); },
  deny()   { tone(220, 0.18, 'square', 0.08); tone(185, 0.24, 'square', 0.08, 0, 0.12); },
};
