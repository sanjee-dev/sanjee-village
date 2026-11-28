/**
 * Optional village ambience. Always user-controlled and muted by default.
 *
 * - If DATA.assets.audio.ambient points to a file, it is looped.
 * - Otherwise a very soft ambience is generated with the Web Audio API:
 *   filtered-noise breeze, occasional bird chirps and a gentle plucked
 *   guitar-like arpeggio (C – Am – F – G). No files required.
 *
 * Audio only plays while the village is active, the tab is visible and the
 * visitor has unmuted it. Browsers require a user gesture before playback,
 * which the mute toggle provides.
 */
import { getState, setState, subscribe } from "./state.js";
import { getAssets } from "../services/portfolio-service.js";

let context = null;
let master = null;
let fileAudio = null;
let chirpTimer = 0;
let guitarTimer = 0;
let guitarStep = 0;
let noiseSource = null;
let inVillage = false;
let playing = false;

const TARGET_VOLUME = 0.22;

export const isMuted = () => getState().audio.muted;

export function setMuted(muted) {
  setState({ audio: { muted } });
}

export function toggleMuted() {
  setMuted(!isMuted());
}

/** Called by the village scene on mount / unmount. */
export function setVillageActive(active) {
  inVillage = active;
  sync();
}

subscribe("audio", sync);
document.addEventListener("visibilitychange", sync);

function shouldPlay() {
  return inVillage && !isMuted() && !document.hidden;
}

function sync() {
  if (shouldPlay()) start();
  else stop();
}

function start() {
  if (playing) return;
  playing = true;
  const src = getAssets().audio?.ambient;
  if (src) startFile(src);
  else startGenerated();
}

function stop() {
  if (!playing) return;
  playing = false;
  if (fileAudio) fileAudio.pause();
  clearTimeout(chirpTimer);
  clearTimeout(guitarTimer);
  if (master && context) {
    const now = context.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(0, now, 0.25);
    setTimeout(() => {
      if (!playing && context?.state === "running") context.suspend();
    }, 900);
  }
}

function startFile(src) {
  if (!fileAudio) {
    fileAudio = new Audio(src);
    fileAudio.loop = true;
    fileAudio.volume = 0.35;
    fileAudio.addEventListener("error", () => {
      // File missing or unsupported → fall back to the generated ambience.
      fileAudio = null;
      if (playing) startGenerated();
    }, { once: true });
  }
  fileAudio.play().catch(() => {
    /* autoplay blocked — the next toggle gesture will retry */
    playing = false;
  });
}

function ensureContext() {
  if (context) return true;
  const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioContextClass) return false;
  context = new AudioContextClass();
  master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);
  return true;
}

function startGenerated() {
  if (!ensureContext()) {
    playing = false;
    return;
  }
  context.resume();
  if (!noiseSource) noiseSource = createBreeze();
  const now = context.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setTargetAtTime(TARGET_VOLUME, now, 0.8);
  scheduleChirp();
  scheduleGuitar();
}

/* Soft plucked arpeggio: C – Am – F – G, one note every ~0.42 s. */
const CHORDS = [
  [261.63, 329.63, 392.0, 523.25],
  [220.0, 261.63, 329.63, 440.0],
  [174.61, 220.0, 261.63, 349.23],
  [196.0, 246.94, 293.66, 392.0]
];
const PATTERN = [0, 1, 2, 3, 2, 1, 2, 1];

function scheduleGuitar() {
  clearTimeout(guitarTimer);
  guitarTimer = setTimeout(() => {
    if (!playing || !context) return;
    const chord = CHORDS[Math.floor(guitarStep / PATTERN.length) % CHORDS.length];
    pluck(chord[PATTERN[guitarStep % PATTERN.length]]);
    guitarStep += 1;
    scheduleGuitar();
  }, 420);
}

function pluck(frequency) {
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const overtone = context.createOscillator();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  oscillator.type = "triangle";
  overtone.type = "sine";
  oscillator.frequency.value = frequency;
  overtone.frequency.value = frequency * 2;
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(2400, now);
  filter.frequency.exponentialRampToValueAtTime(600, now + 0.8);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.07, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
  oscillator.connect(filter);
  overtone.connect(filter);
  filter.connect(gain).connect(master);
  oscillator.start(now);
  overtone.start(now);
  oscillator.stop(now + 1.7);
  overtone.stop(now + 1.7);
}

/** Looping pink-ish noise through a slowly modulated low-pass filter. */
function createBreeze() {
  const length = context.sampleRate * 4;
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 520;

  const lfo = context.createOscillator();
  const lfoGain = context.createGain();
  lfo.frequency.value = 0.07;
  lfoGain.gain.value = 260;
  lfo.connect(lfoGain).connect(filter.frequency);

  const gain = context.createGain();
  gain.gain.value = 0.5;

  source.connect(filter).connect(gain).connect(master);
  source.start();
  lfo.start();
  return source;
}

function scheduleChirp() {
  clearTimeout(chirpTimer);
  chirpTimer = setTimeout(() => {
    if (!playing) return;
    chirp();
    scheduleChirp();
  }, 3500 + Math.random() * 6500);
}

function chirp() {
  const now = context.currentTime;
  const notes = 2 + Math.floor(Math.random() * 3);
  for (let index = 0; index < notes; index += 1) {
    const start = now + index * 0.13;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const base = 2600 + Math.random() * 1400;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(base, start);
    oscillator.frequency.exponentialRampToValueAtTime(base * 1.35, start + 0.07);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.09, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.1);
    oscillator.connect(gain).connect(master);
    oscillator.start(start);
    oscillator.stop(start + 0.12);
  }
}
