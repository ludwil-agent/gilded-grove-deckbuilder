// Synthesized sound effects with WebAudio: no audio files, works offline.
// Sounds start only after the first user gesture (browser policy).

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.08, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  click() { tone(660, 0.07, "triangle", 0.05); },
  draw() { tone(420, 0.09, "sine", 0.04, 720); },
  play() { tone(520, 0.12, "triangle", 0.07, 880); },
  hit() { tone(160, 0.16, "sawtooth", 0.09, 70); },
  block() { tone(240, 0.14, "square", 0.05, 180); },
  hurt() { tone(220, 0.22, "sawtooth", 0.09, 90); },
  poison() { tone(300, 0.25, "sine", 0.06, 140); },
  coin() { tone(990, 0.09, "square", 0.04); tone(1320, 0.14, "square", 0.04, null, 0.07); },
  heal() { tone(523, 0.2, "sine", 0.06); tone(784, 0.28, "sine", 0.06, null, 0.1); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, "triangle", 0.08, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.35, "triangle", 0.08, null, i * 0.16)); },
};
