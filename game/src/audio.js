// Tiny original sound effects, synthesized live with WebAudio: no audio files,
// no network. A soft harbor-chime palette: found = rising bell, wrong = low
// wooden knock, level clear = a short four-note arpeggio.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  const t = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sound = {
  get muted() { return muted; },
  toggle() { muted = !muted; return muted; },
  found(combo = 1) {
    const base = 660 * Math.pow(1.059, Math.min(combo - 1, 6));
    tone(base, 0, 0.35, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.4, 'sine', 0.14);
  },
  wrong() { tone(150, 0, 0.18, 'triangle', 0.2); tone(110, 0.05, 0.22, 'triangle', 0.16); },
  hint() { tone(990, 0, 0.25, 'sine', 0.1); tone(1320, 0.09, 0.3, 'sine', 0.09); },
  clear() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.5, 'sine', 0.16)); },
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.6, 'sine', 0.16)); },
};
