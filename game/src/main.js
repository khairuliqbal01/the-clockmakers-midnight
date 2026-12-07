// Boot and the one loop for The Clockmaker's Midnight. The world advances
// in fixed 1/60 s steps, input answers at once, and the renderer paints
// the result. ?shot=cover|rooftop|tower|dawn stages a deterministic
// screenshot scene instead of running the loop, paints it twice and sets
// window.__shotReady. window.__game exposes the live state so the game
// can be play-tested end to end in a browser console.
//
// What the game holds, file by file:
// - world.js: three rooms (clock shop, tower mechanism, observatory
//   roof), five story puzzles, and Master Ansel's memory — he recalls
//   the order Mira repaired things in and his lines change with it.
// - dialogue.js: every spoken line, including Ansel remembering what
//   Mira has done and what she still owes the clock.
// - render.js: the canvas, the letterboxed frame and the paint order;
//   it delegates to one painter file per scene or concern —
//   paint-tools.js (shared brush tools), sky.js (stars and the Clock
//   constellation), shop-scene.js, tower-scene.js and roof-scene.js
//   (the three rooms), actors.js (Mira and Ansel), item-icons.js and
//   ui.js (plaques, dialogue, verbs, inventory, cursor).
// - input.js: hover names hotspots, the cursor answers over them,
//   examine and talk reply instantly, floor clicks walk at once.
// - audio.js: procedural WebAudio — clock ticks, gear clunks, the
//   dawn bell — no audio files.
// - shots.js: the four staged screenshot scenes, painted from the
//   same state the player reaches, so the shots stay honest.

import { STEP } from './config.js';
import { createWorld, stepWorld } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';
import { isMuted, playEvent } from './audio.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createWorld();
const renderer = createRenderer(canvas);

window.__game = { state, stageShot };

function announce() {
  const line = state.dialogue[state.dialogueIndex];
  if (status && line) {
    status.textContent = line.speaker ? `${line.speaker}: ${line.text}` : line.text;
  }
}

function drainEvents() {
  while (state.events.length > 0) {
    playEvent(state.events.shift());
  }
}

function runShot(name) {
  stageShot(name, state);
  let painted = 0;
  function paint() {
    renderer.draw(state, isMuted());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(canvas, renderer, state);
  let accumulator = 0;
  let last = performance.now();
  let announcedAt = -1;
  function frame(now) {
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += elapsed;
    while (accumulator >= STEP) {
      stepWorld(state, STEP);
      accumulator -= STEP;
    }
    drainEvents();
    renderer.draw(state, isMuted());
    if (state.dialogueIndex !== announcedAt) {
      announcedAt = state.dialogueIndex;
      announce();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
