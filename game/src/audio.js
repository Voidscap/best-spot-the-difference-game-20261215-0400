// audio.js — all sound is synthesized with WebAudio; no audio files.
// A soft music-box arpeggio loops under the game, and short chimes mark
// finds, mistakes, hints and wins.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let step = 0;

// Gentle pentatonic loop (C major), one note every 420 ms.
const MELODY = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0,
                523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25];
const BASS = [130.81, 196.0, 146.83, 196.0];

function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  return true;
}

function tone(freq, at, dur, type = 'sine', vol = 0.16) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(vol, at + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.9;
}

export function isMuted() {
  return muted;
}

// Start (or resume) audio after a user gesture; safe to call repeatedly.
export function startAudio() {
  if (!ensure()) return;
  if (ctx.state === 'suspended') ctx.resume();
  if (musicTimer) return;
  musicTimer = setInterval(() => {
    if (!ctx || muted) return;
    const at = ctx.currentTime + 0.03;
    tone(MELODY[step % MELODY.length], at, 0.85, 'triangle', 0.055);
    if (step % 4 === 0) tone(BASS[(step / 4) % BASS.length], at, 1.6, 'sine', 0.07);
    step++;
  }, 420);
}

export function clickSound() {
  if (!ctx || muted) return;
  tone(880, ctx.currentTime, 0.09, 'triangle', 0.08);
}

// Rising two-note chime; pitch climbs with the combo streak.
export function foundSound(combo = 0) {
  if (!ctx || muted) return;
  const base = 659.25 * Math.pow(1.0595, Math.min(combo, 8));
  const at = ctx.currentTime;
  tone(base, at, 0.32, 'sine', 0.16);
  tone(base * 1.5, at + 0.09, 0.42, 'sine', 0.16);
  tone(base * 2, at + 0.18, 0.5, 'triangle', 0.1);
}

export function wrongSound() {
  if (!ctx || muted) return;
  const at = ctx.currentTime;
  tone(196, at, 0.22, 'sawtooth', 0.07);
  tone(185, at + 0.1, 0.26, 'sawtooth', 0.07);
}

export function hintSound() {
  if (!ctx || muted) return;
  const at = ctx.currentTime;
  tone(1046.5, at, 0.3, 'sine', 0.11);
  tone(1318.5, at + 0.12, 0.4, 'sine', 0.11);
}

export function winSound() {
  if (!ctx || muted) return;
  const at = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => {
    tone(f, at + i * 0.14, 0.55, 'triangle', 0.15);
  });
}

export function loseSound() {
  if (!ctx || muted) return;
  const at = ctx.currentTime;
  [392, 349.23, 311.13, 261.63].forEach((f, i) => {
    tone(f, at + i * 0.2, 0.5, 'triangle', 0.13);
  });
}
