// Deterministic screenshot stages behind ?shot=cover|rooftop|tower|dawn.
// Each stage drives the real world to a story beat — flags, inventory,
// positions, dialogue and hover — and freezes time, so the frame is an
// honest render of the game's own code at that moment, identical on
// every capture. Nothing here paints; it only sets the state up.

import { ROOM_ROOF, ROOM_SHOP, ROOM_TOWER, addItem, say } from './world.js';
import { ansel, mira, narrator } from './dialogue.js';

function placeMira(state, x, y, facing = 1) {
  state.mira.x = x;
  state.mira.y = y;
  state.mira.targetX = x;
  state.mira.targetY = y;
  state.mira.walking = false;
  state.mira.facing = facing;
  state.mira.stepPhase = 0;
  state.mira.pending = null;
}

function stageCover(state) {
  // The busiest honest moment: mid-repair in the shop, key, gear and the
  // empty oil bottle in hand, Ansel remembering each step aloud, Mira
  // standing clear of the pendulum so the clock face reads whole.
  state.room = ROOM_SHOP;
  state.flags.examinedClock = true;
  state.flags.hasKey = true;
  state.flags.drawerOpen = true;
  state.flags.hasGear = true;
  state.flags.hasBottle = true;
  addItem(state, 'brassKey');
  addItem(state, 'spareGear');
  addItem(state, 'oilBottle');
  placeMira(state, 516, 545);
  state.verb = 'examine';
  state.pointer = { x: 640, y: 472 };
  state.hover = { id: 'pendulumClock', label: 'Pendulum Clock', x: 520, y: 92, w: 240, h: 360 };
  say(state, [
    ansel('Key found, gear found — well remembered, Mira. Now the escapement upstairs: oil first, gear second.'),
  ]);
}

function stageRooftop(state) {
  // Reading the sky, and the town waiting below it: chart in hand, the
  // festival lanterns hovered with Mira's line about what the bell
  // will wake, Ansel watching, the constellation named overhead.
  state.room = ROOM_ROOF;
  state.flags.examinedClock = true;
  state.flags.hasKey = true;
  state.flags.drawerOpen = true;
  state.flags.hasGear = true;
  state.flags.examinedEscapement = true;
  state.flags.hasBottle = true;
  state.flags.bottleFilled = true;
  state.flags.oiled = true;
  state.flags.gearInstalled = true;
  state.flags.hasChart = true;
  state.flags.chartRead = true;
  addItem(state, 'brassKey');
  addItem(state, 'oilBottle');
  addItem(state, 'starChart');
  placeMira(state, 600, 545);
  state.verb = 'examine';
  // pointer low on the lantern string, so the tooltip rests on the
  // parapet floor and the moonpetal bud stays clear above it
  state.pointer = { x: 1171, y: 455 };
  state.hover = { id: 'festivalLanterns', label: 'Festival Lanterns', x: 1096, y: 398, w: 150, h: 44 };
  say(state, [
    mira('Festival lanterns, strung across the parapet and waiting. One true bell-ring at dawn and the whole town lights up.'),
  ]);
}

function stageTower(state) {
  // Hands on the escapement: oiled wheel, gear about to fit, Use active.
  state.room = ROOM_TOWER;
  state.flags.examinedClock = true;
  state.flags.hasKey = true;
  state.flags.drawerOpen = true;
  state.flags.hasGear = true;
  state.flags.examinedEscapement = true;
  state.flags.hasBottle = true;
  state.flags.bottleFilled = true;
  state.flags.oiled = true;
  addItem(state, 'spareGear');
  addItem(state, 'oilBottle');
  state.selectedItem = 'spareGear';
  placeMira(state, 640, 545);
  state.verb = 'use';
  state.pointer = { x: 600, y: 360 };
  state.hover = { id: 'escapement', label: 'Escapement Wheel', x: 430, y: 120, w: 420, h: 330 };
  say(state, [
    mira('Oiled and gleaming. Now the spare gear, where the missing tooth gapes.'),
  ]);
}

function stageDawn(state) {
  // The payoff: clock ticking, moonpetal bloomed, bell ringing at dawn.
  state.room = ROOM_ROOF;
  state.flags.examinedClock = true;
  state.flags.hasKey = true;
  state.flags.drawerOpen = true;
  state.flags.hasGear = true;
  state.flags.examinedEscapement = true;
  state.flags.hasBottle = true;
  state.flags.bottleFilled = true;
  state.flags.oiled = true;
  state.flags.gearInstalled = true;
  state.flags.hasChart = true;
  state.flags.chartRead = true;
  state.flags.dialHour = 4;
  state.flags.clockRunning = true;
  state.flags.slitOpen = true;
  state.flags.petalBloomed = true;
  state.flags.hasPetal = true;
  addItem(state, 'brassKey');
  addItem(state, 'starChart');
  addItem(state, 'moonpetal');
  state.dawn = true;
  state.finished = true;
  state.ending = 'petal';
  placeMira(state, 960, 545, 1);
  state.verb = 'use';
  state.pointer = { x: 990, y: 280 };
  state.hover = { id: 'dawnBell', label: 'Dawn Bell', x: 900, y: 180, w: 180, h: 220 };
  say(state, [
    ansel('Listen to that bell. You gave the town its morning back, Mira.'),
  ]);
}

/** Set `state` to the named screenshot scene; unknown names stage the cover. */
export function stageShot(name, state) {
  state.time = 12.5;
  state.dialogue = [];
  state.dialogueIndex = 0;
  if (name === 'rooftop') stageRooftop(state);
  else if (name === 'tower') stageTower(state);
  else if (name === 'dawn') stageDawn(state);
  else stageCover(state);
  return state;
}
