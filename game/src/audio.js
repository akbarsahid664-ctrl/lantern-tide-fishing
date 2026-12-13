// Synthesised lake sounds: plops, reel clicks, a bite bell and a small
// landing chord. No audio files, no network — WebAudio oscillators only.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureAudioContext() {
  if (muted || typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensureAudioContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.1, lowpass = 900) {
  const ac = ensureAudioContext();
  if (!ac) return;
  const frames = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  cast() { noiseBurst(0.18, 0.05, 2400); tone(520, 0.16, 'sine', 0.03, 240); },
  plop() { tone(340, 0.14, 'sine', 0.14, 90); noiseBurst(0.1, 0.07, 700); },
  nibble() { tone(880, 0.06, 'sine', 0.05); },
  bite() { tone(1240, 0.12, 'triangle', 0.16); tone(1560, 0.18, 'triangle', 0.14, null, 0.09); },
  hook() { tone(220, 0.12, 'square', 0.06, 440); noiseBurst(0.12, 0.09, 1200); },
  reel() { tone(1900, 0.03, 'square', 0.018); },
  creak() { tone(140, 0.2, 'sawtooth', 0.035, 95); },
  // Surge warns low and rough; rest answers with a soft green chime.
  surge() { tone(110, 0.34, 'sawtooth', 0.07, 72); noiseBurst(0.2, 0.05, 500); },
  rest() { tone(784, 0.14, 'triangle', 0.05); tone(1046, 0.16, 'triangle', 0.04, null, 0.08); },
  spawnSplash() { noiseBurst(0.32, 0.13, 900); tone(300, 0.22, 'sine', 0.08, 110); },
  snap() { noiseBurst(0.08, 0.16, 4000); tone(900, 0.2, 'sawtooth', 0.07, 180); },
  coin() { tone(1320, 0.09, 'triangle', 0.1); tone(1760, 0.14, 'triangle', 0.1, null, 0.07); },
  landed(big = false) {
    const notes = big ? [523, 659, 784, 1046] : [523, 659, 784];
    notes.forEach((freq, i) => tone(freq, 0.34, 'triangle', 0.11, null, i * 0.1));
    noiseBurst(0.25, 0.06, 800);
  },
  denied() { tone(196, 0.16, 'triangle', 0.09, 147); },
};
