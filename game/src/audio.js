// Synthesized sound: no audio files, everything is WebAudio oscillators.

let ctx = null;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, delay = 0) {
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  play() { tone(520, 0.12, 'triangle'); tone(780, 0.1, 'triangle', 0.05, 0.05); },
  recall() { tone(420, 0.1, 'triangle', 0.05); },
  clash() { tone(140, 0.22, 'sawtooth', 0.07); tone(90, 0.3, 'square', 0.05, 0.03); },
  hurt() { tone(220, 0.18, 'sawtooth', 0.06); },
  special() { tone(660, 0.14, 'sine'); tone(990, 0.18, 'sine', 0.06, 0.08); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.09, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.08, i * 0.16)); },
  click() { tone(700, 0.06, 'sine', 0.04); },
};
