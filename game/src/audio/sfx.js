// Every sound in the game, synthesised on the spot with the Web Audio API: no sound files, all
// original. Short envelopes over oscillators and filtered noise, plus a slow sea-swell drone.

let ac = null;
let master = null;
let muted = false;
let drone = null;

function audio() {
  if (!ac) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ac = new Ctx();
    master = ac.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

function tone(freq, dur, { type = 'sine', vol = 0.3, slide = 0, delay = 0 } = {}) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(dur, { freq = 1200, q = 1, vol = 0.3, type = 'bandpass', delay = 0, sweep = 0 } = {}) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + delay;
  const buffer = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buffer;
  const f = a.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, t);
  if (sweep) f.frequency.exponentialRampToValueAtTime(Math.max(60, freq + sweep), t + dur);
  f.Q.value = q;
  const g = a.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

export const sfx = {
  card: () => noise(0.16, { freq: 2600, q: 0.8, vol: 0.18, sweep: -1800 }),
  draw: () => noise(0.07, { freq: 4200, q: 2, vol: 0.06 }),
  hit: (big = false) => { noise(big ? 0.35 : 0.18, { freq: 500, q: 0.7, vol: big ? 0.5 : 0.35, type: 'lowpass', sweep: -300 }); tone(big ? 90 : 140, 0.18, { type: 'triangle', vol: 0.35, slide: -60 }); },
  block: () => { tone(880, 0.12, { type: 'triangle', vol: 0.12 }); tone(1320, 0.18, { type: 'sine', vol: 0.08, delay: 0.03 }); },
  blocked: () => tone(1500, 0.08, { type: 'square', vol: 0.05 }),
  surge: () => { noise(0.5, { freq: 300, q: 0.6, vol: 0.25, sweep: 1500 }); tone(220, 0.4, { vol: 0.08, slide: 220 }); },
  ebb: () => { noise(0.5, { freq: 1800, q: 0.6, vol: 0.22, sweep: -1500 }); tone(440, 0.4, { vol: 0.07, slide: -220 }); },
  debuff: () => tone(300, 0.3, { type: 'sawtooth', vol: 0.08, slide: -150 }),
  buff: () => { tone(523, 0.12, { vol: 0.12 }); tone(659, 0.12, { vol: 0.12, delay: 0.08 }); tone(784, 0.2, { vol: 0.12, delay: 0.16 }); },
  death: () => { noise(0.6, { freq: 900, q: 0.5, vol: 0.3, sweep: -800 }); tone(200, 0.6, { type: 'triangle', vol: 0.2, slide: -150 }); },
  coin: () => { tone(1568, 0.08, { type: 'square', vol: 0.06 }); tone(2093, 0.16, { type: 'square', vol: 0.06, delay: 0.07 }); },
  click: () => tone(660, 0.05, { type: 'triangle', vol: 0.08 }),
  deny: () => tone(160, 0.15, { type: 'square', vol: 0.08 }),
  heal: () => { tone(392, 0.25, { vol: 0.12 }); tone(587, 0.35, { vol: 0.1, delay: 0.1 }); },
  turn: () => { tone(330, 0.25, { type: 'triangle', vol: 0.1 }); tone(495, 0.35, { type: 'triangle', vol: 0.08, delay: 0.12 }); },
  bell: () => { [262, 524, 786].forEach((f, i) => tone(f, 1.6, { vol: 0.14 / (i + 1) })); },
  victory: () => { [392, 494, 587, 784].forEach((f, i) => tone(f, 0.5, { type: 'triangle', vol: 0.12, delay: i * 0.14 })); },
  defeat: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, { type: 'triangle', vol: 0.12, delay: i * 0.2 })); },
};

/** A low sea-swell under everything: two detuned oscillators breathing through a filter. */
export function startDrone() {
  const a = audio();
  if (!a || drone) return;
  const g = a.createGain();
  g.gain.value = 0.05;
  const f = a.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 380;
  const lfo = a.createOscillator();
  const lfoGain = a.createGain();
  lfo.frequency.value = 0.08;
  lfoGain.gain.value = 200;
  lfo.connect(lfoGain).connect(f.frequency);
  [55, 82.4].forEach((freq) => {
    const o = a.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = freq;
    o.detune.value = Math.random() * 10 - 5;
    o.connect(f);
    o.start();
  });
  f.connect(g).connect(master);
  lfo.start();
  drone = g;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}
