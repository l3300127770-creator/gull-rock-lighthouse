// Tiny synthesised sounds via WebAudio — no audio files, no network.
// The context is created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain || 0.08, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  ensure() { ac(); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
  click() { tone(660, 0.07, 'triangle', 0.05); },
  talk() { tone(520, 0.09, 'sine', 0.05); tone(620, 0.08, 'sine', 0.04, 0.07); },
  pickup() { tone(523, 0.12, 'sine', 0.09); tone(784, 0.16, 'sine', 0.09, 0.09); },
  combine() { tone(392, 0.14, 'triangle', 0.08); tone(523, 0.14, 'triangle', 0.08, 0.1); tone(659, 0.2, 'triangle', 0.08, 0.2); },
  knock() { tone(180, 0.1, 'square', 0.06); tone(150, 0.12, 'square', 0.05, 0.12); },
  light() {
    // A match strike: soft noise-like burst, then a warm rising tone.
    tone(1200, 0.05, 'sawtooth', 0.03);
    tone(880, 0.25, 'sine', 0.07, 0.08);
    tone(1174, 0.3, 'sine', 0.06, 0.16);
  },
  gull() { tone(1400, 0.09, 'sawtooth', 0.03); tone(1750, 0.08, 'sawtooth', 0.03, 0.1); },
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.5, 'sine', 0.09, i * 0.13));
  },
};
