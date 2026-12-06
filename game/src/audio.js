// Procedural WebAudio for The Clockmaker's Midnight: a soft music-box
// waltz under everything, the great clock's tick once it runs, and small
// brass-and-wood sounds for keys, gears, oil and the dawn bell. No audio
// files, no network — every sound is synthesized here. Audio starts on
// the player's first click, as browsers require, and a mute toggle in
// the corner silences it.

let context = null;
let master = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

/** The music-box waltz: a gentle 3/4 loop in C major, note by note. */
const MELODY = [
  523.25, 659.25, 783.99, 659.25, 523.25, 659.25,
  587.33, 698.46, 880.0, 698.46, 587.33, 698.46,
  523.25, 659.25, 783.99, 1046.5, 783.99, 659.25,
  587.33, 523.25, 493.88, 523.25, 0, 0,
];

function ensureContext() {
  if (context) return context;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  context = new AudioCtor();
  master = context.createGain();
  master.gain.value = 0.5;
  master.connect(context.destination);
  return context;
}

/** One synthesized tone with a soft attack and a long, kind decay. */
function tone(freq, { type = 'sine', at = 0, length = 0.4, gain = 0.2, glideTo = null } = {}) {
  const ctx = ensureContext();
  if (!ctx || muted || freq <= 0) return;
  const start = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, start + length);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(amp);
  amp.connect(master);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

/** A short noise burst, for clicks, slides and wooden knocks. */
function noise({ at = 0, length = 0.08, gain = 0.12, freq = 1800 } = {}) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + at;
  const frames = Math.max(1, Math.floor(ctx.sampleRate * length));
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  source.connect(filter);
  filter.connect(amp);
  amp.connect(master);
  source.start(start);
}

/** Start the music-box loop. Safe to call on every click. */
export function startAudio() {
  const ctx = ensureContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  if (musicTimer !== null) return;
  musicTimer = window.setInterval(() => {
    const note = MELODY[musicStep % MELODY.length];
    musicStep += 1;
    if (note > 0) {
      tone(note, { type: 'sine', length: 0.9, gain: 0.07 });
      tone(note * 2, { type: 'sine', length: 0.4, gain: 0.02 });
    }
  }, 420);
}

/** Toggle silence; returns the new muted state for the button label. */
export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

/** Play the sound for a world event name (see world.js events). */
export function playEvent(name) {
  switch (name) {
    case 'tick':
      noise({ length: 0.03, gain: 0.1, freq: 2600 });
      tone(1900, { type: 'square', length: 0.03, gain: 0.03 });
      break;
    case 'click':
      noise({ length: 0.04, gain: 0.08, freq: 1400 });
      break;
    case 'take':
      tone(880, { length: 0.18, gain: 0.12 });
      tone(1318.5, { at: 0.07, length: 0.25, gain: 0.1 });
      break;
    case 'unlock':
      noise({ length: 0.05, gain: 0.14, freq: 900 });
      tone(392, { at: 0.06, type: 'triangle', length: 0.15, gain: 0.14 });
      tone(587.33, { at: 0.14, type: 'triangle', length: 0.2, gain: 0.12 });
      break;
    case 'oil':
      tone(300, { type: 'sine', length: 0.35, gain: 0.1, glideTo: 180 });
      noise({ at: 0.1, length: 0.2, gain: 0.05, freq: 700 });
      break;
    case 'fit':
      tone(523.25, { type: 'triangle', length: 0.12, gain: 0.16 });
      tone(783.99, { at: 0.08, type: 'triangle', length: 0.2, gain: 0.14 });
      noise({ at: 0.02, length: 0.05, gain: 0.1, freq: 2000 });
      break;
    case 'dial':
      noise({ length: 0.05, gain: 0.12, freq: 1100 });
      tone(440, { type: 'triangle', length: 0.08, gain: 0.08 });
      break;
    case 'chime':
      tone(1046.5, { length: 1.1, gain: 0.1 });
      tone(1568, { at: 0.02, length: 0.7, gain: 0.05 });
      break;
    case 'clockStart':
      tone(261.63, { type: 'triangle', length: 0.5, gain: 0.14 });
      tone(392, { at: 0.12, type: 'triangle', length: 0.5, gain: 0.14 });
      tone(523.25, { at: 0.24, type: 'triangle', length: 0.8, gain: 0.14 });
      break;
    case 'slit':
      noise({ length: 0.25, gain: 0.07, freq: 600 });
      tone(739.99, { at: 0.15, length: 0.6, gain: 0.07 });
      break;
    case 'stars':
      tone(1318.5, { length: 0.5, gain: 0.08 });
      tone(1760, { at: 0.1, length: 0.6, gain: 0.06 });
      break;
    case 'bloom':
      tone(659.25, { length: 0.5, gain: 0.1 });
      tone(987.77, { at: 0.1, length: 0.6, gain: 0.09 });
      tone(1318.5, { at: 0.2, length: 0.8, gain: 0.08 });
      break;
    case 'dawnBell':
      tone(196, { type: 'sine', length: 2.6, gain: 0.3 });
      tone(294, { type: 'sine', length: 2.0, gain: 0.16 });
      tone(392, { type: 'sine', length: 1.5, gain: 0.1 });
      tone(587.33, { at: 0.5, type: 'sine', length: 1.8, gain: 0.12 });
      break;
    case 'room':
      noise({ length: 0.12, gain: 0.05, freq: 500 });
      break;
    default:
      break;
  }
}
