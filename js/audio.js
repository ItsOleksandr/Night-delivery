'use strict';
// Усі звуки синтезуються в браузері (Web Audio), файлів немає.

let AC = null;
let master = null;
let musicBus = null;
let sfxBus = null;
let muted = false;
let musicVol = 0.6;
let sfxVol = 0.8;
let noiseBuf = null;

function audioInit() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain();
      musicBus = AC.createGain();
      sfxBus = AC.createGain();
      musicBus.connect(master);
      sfxBus.connect(master);
      master.connect(AC.destination);
      applyVolumes();
    } catch (e) {
      AC = null;
      return;
    }
  }
  if (AC.state === 'suspended') AC.resume();
}

function applyVolumes() {
  if (!AC) return;
  master.gain.value = muted ? 0 : 0.75;
  musicBus.gain.value = musicVol;
  sfxBus.gain.value = sfxVol;
}

function setMuted(m) {
  muted = m;
  applyVolumes();
}

function setVolumes(music, sfx) {
  musicVol = music;
  sfxVol = sfx;
  applyVolumes();
}

// Чи варто взагалі створювати звук: при вимкненому звуці чи нульовій гучності шини — ні.
function audible(bus) {
  return AC && !muted && (bus === musicBus ? musicVol : sfxVol) > 0;
}

function tone(freq, dur, opt = {}) {
  if (!audible(opt.bus)) return;
  const t0 = AC.currentTime + (opt.delay || 0);
  const o = AC.createOscillator();
  const g = AC.createGain();
  o.type = opt.type || 'square';
  o.frequency.setValueAtTime(freq, t0);
  if (opt.to) o.frequency.exponentialRampToValueAtTime(opt.to, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(opt.vol || 0.06, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g);
  g.connect(opt.bus || sfxBus);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function noise(dur, opt = {}) {
  if (!audible(opt.bus)) return;
  if (!noiseBuf) {
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t0 = AC.currentTime + (opt.delay || 0);
  const s = AC.createBufferSource();
  const f = AC.createBiquadFilter();
  const g = AC.createGain();
  s.buffer = noiseBuf;
  f.type = opt.filter || 'lowpass';
  f.frequency.value = opt.freq || 1000;
  g.gain.setValueAtTime(opt.vol || 0.1, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f);
  f.connect(g);
  g.connect(opt.bus || sfxBus);
  s.start(t0);
  s.stop(t0 + dur + 0.02);
}

const note = (semi) => 523.25 * Math.pow(2, semi / 12); // від До п'ятої октави

const SFX = {
  drop() { tone(700, 0.09, { to: 350, vol: 0.04 }); },
  deliver(mult) {
    const f = note(Math.min(mult, 5) * 2);
    tone(f, 0.35, { type: 'triangle', vol: 0.08 });
    tone(f * 1.5, 0.4, { type: 'sine', vol: 0.05, delay: 0.06 });
    tone(f * 2, 0.5, { type: 'sine', vol: 0.03, delay: 0.12 });
  },
  burn() {
    noise(0.35, { freq: 900, vol: 0.12 });
    tone(220, 0.25, { to: 110, vol: 0.04, type: 'sawtooth' });
  },
  miss() { noise(0.15, { freq: 500, vol: 0.08 }); },
  hit() {
    noise(0.3, { freq: 400, vol: 0.25 });
    tone(140, 0.3, { to: 50, type: 'sawtooth', vol: 0.08 });
  },
  pickup() {
    [0, 4, 7, 12].forEach((s, i) => tone(note(s), 0.15, { type: 'triangle', vol: 0.06, delay: i * 0.06 }));
  },
  fuse() { noise(0.9, { filter: 'highpass', freq: 3000, vol: 0.03 }); },
  sort(streak) { tone(note(Math.min(streak, 12)), 0.1, { type: 'triangle', vol: 0.06 }); },
  empty() { tone(160, 0.12, { vol: 0.04 }); },
  boom(vol = 0.12) { noise(0.6, { freq: 1400, vol }); },
  win() {
    [0, 4, 7, 12, 7, 12, 16, 19].forEach((s, i) =>
      tone(note(s), 0.25, { type: 'triangle', vol: 0.07, delay: i * 0.12 }));
  },
  over() {
    [7, 4, 0, -5].forEach((s, i) => tone(note(s - 12), 0.3, { vol: 0.05, delay: i * 0.18 }));
  },
};

// Фонова мелодія (власна) з дзвіночками саней: [півтон від До, тривалість у долях].
const TUNE = [
  [7, 1], [9, 1], [7, 1], [4, 1], [0, 2], [4, 2], [5, 1], [4, 1], [2, 1], [4, 1], [7, 4],
  [9, 1], [11, 1], [12, 1], [9, 1], [7, 2], [4, 2], [2, 1], [4, 1], [5, 1], [2, 1], [0, 4],
];
const BEAT = 0.22;
let musicOn = false;
let nextNoteT = 0;
let noteIdx = 0;

function musicStart() {
  musicOn = true;
  noteIdx = 0;
  if (AC) nextNoteT = AC.currentTime + 0.1;
}

function musicStop() { musicOn = false; }

function musicTick() {
  if (!AC || !musicOn) return;
  if (nextNoteT < AC.currentTime - 0.5) nextNoteT = AC.currentTime + 0.05; // після паузи
  while (nextNoteT < AC.currentTime + 0.15) {
    const [semi, len] = TUNE[noteIdx % TUNE.length];
    const delay = Math.max(0, nextNoteT - AC.currentTime);
    tone(note(semi - 12), BEAT * len * 0.9, { vol: 0.025, delay, bus: musicBus });
    noise(0.05, { filter: 'highpass', freq: 7000, vol: 0.03, delay, bus: musicBus });
    nextNoteT += BEAT * len;
    noteIdx++;
  }
}
