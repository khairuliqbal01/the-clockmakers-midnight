// The story world of The Clockmaker's Midnight: three rooms, their
// hotspots, Mira's walk, and the five story puzzles. The world owns the
// state; input asks it to act, dialogue supplies the words, and the
// renderer only paints what the state says. No drawing happens here.

import { STAR_HOUR, WALK_SPEED } from './config.js';
import {
  LINES,
  examineClockLines,
  openingLines,
  roofEarlyLines,
  talkToAnselLines,
} from './dialogue.js';

/** Room ids, in the order Mira climbs the tower. */
export const ROOM_SHOP = 'shop';
export const ROOM_TOWER = 'tower';
export const ROOM_ROOF = 'roof';

/**
 * Hotspots per room. Each has a label the player reads, a rectangle the
 * pointer can hit, a stand point Mira walks to, and the verbs that do
 * something story-shaped. Exits name the room they lead to.
 */
export const ROOMS = {
  [ROOM_SHOP]: {
    name: 'The Clock Shop',
    floor: { minY: 452, maxY: 592 },
    hotspots: [
      { id: 'pendulumClock', label: 'Pendulum Clock', x: 520, y: 92, w: 240, h: 360, standX: 640, standY: 540 },
      { id: 'brassKey', label: 'Brass Key', x: 612, y: 300, w: 56, h: 64, standX: 640, standY: 540, hiddenUntil: 'examinedClock', goneWhen: 'hasKey' },
      { id: 'workbenchDrawer', label: 'Workbench Drawer', x: 150, y: 380, w: 220, h: 92, standX: 260, standY: 540 },
      { id: 'spareGear', label: 'Spare Gear', x: 222, y: 392, w: 76, h: 64, standX: 260, standY: 540, hiddenUntil: 'drawerOpen', goneWhen: 'hasGear' },
      { id: 'oilShelf', label: 'Oil Bottle', x: 920, y: 205, w: 136, h: 104, standX: 988, standY: 540, goneWhen: 'hasBottle' },
      { id: 'ansel', label: 'Master Ansel', x: 990, y: 330, w: 120, h: 200, standX: 930, standY: 545 },
      { id: 'archedWindow', label: 'Arched Window', x: 90, y: 110, w: 170, h: 230, standX: 175, standY: 520 },
      { id: 'towerStairs', label: 'Tower Stairs', x: 1120, y: 300, w: 140, h: 230, standX: 1170, standY: 545, exit: ROOM_TOWER },
    ],
  },
  [ROOM_TOWER]: {
    name: 'The Tower Mechanism',
    floor: { minY: 460, maxY: 592 },
    hotspots: [
      { id: 'escapement', label: 'Escapement Wheel', x: 430, y: 120, w: 420, h: 330, standX: 640, standY: 545 },
      { id: 'oilCask', label: 'Oil Cask', x: 140, y: 380, w: 150, h: 140, standX: 215, standY: 545 },
      { id: 'clockDial', label: 'Clock Dial', x: 920, y: 150, w: 220, h: 220, standX: 1030, standY: 545 },
      { id: 'moonSlit', label: 'Moonlight Slit', x: 600, y: 30, w: 90, h: 110, standX: 645, standY: 500 },
      { id: 'toolbox', label: 'Toolbox', x: 300, y: 470, w: 140, h: 70, standX: 370, standY: 560 },
      { id: 'weightLever', label: 'Weight Lever', x: 1080, y: 400, w: 110, h: 130, standX: 1120, standY: 550 },
      { id: 'stairsDown', label: 'Stairs Down', x: 30, y: 320, w: 110, h: 210, standX: 90, standY: 545, exit: ROOM_SHOP },
      { id: 'roofLadder', label: 'Roof Ladder', x: 1150, y: 180, w: 110, h: 350, standX: 1195, standY: 545, exit: ROOM_ROOF },
    ],
  },
  [ROOM_ROOF]: {
    name: 'The Observatory Roof',
    floor: { minY: 452, maxY: 592 },
    hotspots: [
      { id: 'telescope', label: 'Brass Telescope', x: 470, y: 200, w: 330, h: 260, standX: 600, standY: 540 },
      { id: 'chartTable', label: 'Star Chart', x: 150, y: 380, w: 210, h: 100, standX: 255, standY: 545, goneWhen: 'hasChart' },
      { id: 'dawnBell', label: 'Dawn Bell', x: 900, y: 180, w: 180, h: 220, standX: 990, standY: 545 },
      { id: 'moonpetalPlant', label: 'Moonpetal', x: 1040, y: 430, w: 150, h: 110, standX: 1080, standY: 560, goneWhen: 'hasPetal' },
      { id: 'anselRoof', label: 'Master Ansel', x: 820, y: 340, w: 110, h: 190, standX: 790, standY: 545 },
      { id: 'ladderDown', label: 'Ladder Down', x: 40, y: 300, w: 110, h: 230, standX: 95, standY: 545, exit: ROOM_TOWER },
    ],
  },
};

/** Fresh story flags: everything Ansel will remember about Mira's night. */
export function freshFlags() {
  return {
    examinedClock: false,
    hasKey: false,
    drawerOpen: false,
    hasGear: false,
    examinedEscapement: false,
    hasBottle: false,
    bottleFilled: false,
    oiled: false,
    gearInstalled: false,
    hasChart: false,
    chartRead: false,
    dialHour: 12,
    clockRunning: false,
    slitOpen: false,
    petalBloomed: false,
    hasPetal: false,
    roofEarlyTold: false,
  };
}

/** Create the whole game state. The renderer and input share this object. */
export function createWorld() {
  const state = {
    room: ROOM_SHOP,
    flags: freshFlags(),
    inventory: [],
    selectedItem: null,
    verb: 'examine',
    mira: {
      x: 430, y: 545, targetX: 430, targetY: 545,
      walking: false, facing: 1, stepPhase: 0, pending: null,
    },
    dialogue: [],
    dialogueIndex: 0,
    hover: null,
    pointer: { x: 640, y: 300 },
    time: 0,
    dawn: false,
    finished: false,
    tickSoundAt: 0,
    events: [],
  };
  say(state, openingLines());
  return state;
}

/** Queue dialogue lines; the player clicks (or presses Space) to advance. */
export function say(state, lines) {
  state.dialogue = lines.slice();
  state.dialogueIndex = 0;
}

/** The line currently on screen, or null when the strip is quiet. */
export function currentLine(state) {
  return state.dialogue[state.dialogueIndex] ?? null;
}

/** Advance the dialogue; returns true when a line was showing. */
export function advanceDialogue(state) {
  if (state.dialogueIndex < state.dialogue.length) {
    state.dialogueIndex += 1;
    return true;
  }
  return false;
}

/** Hotspots visible right now: hidden ones wait for their story beat. */
export function visibleHotspots(state) {
  return ROOMS[state.room].hotspots.filter((h) => {
    if (h.hiddenUntil && !state.flags[h.hiddenUntil]) return false;
    if (h.goneWhen && state.flags[h.goneWhen]) return false;
    return true;
  });
}

/** The hotspot under a logical point, topmost last-drawn first. */
export function hotspotAt(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

/** Send Mira walking to a floor point, optionally with an action queued. */
export function walkTo(state, x, y, pending = null) {
  const floor = ROOMS[state.room].floor;
  state.mira.targetX = Math.max(40, Math.min(1240, x));
  state.mira.targetY = Math.max(floor.minY, Math.min(floor.maxY, y));
  state.mira.pending = pending;
  state.mira.walking = true;
}

/** One simulation step: walking, the ticking clock, queued actions. */
export function stepWorld(state, dt) {
  state.time += dt;
  const m = state.mira;
  if (m.walking) {
    const dx = m.targetX - m.x;
    const dy = m.targetY - m.y;
    const dist = Math.hypot(dx, dy);
    const stride = WALK_SPEED * dt;
    if (dist <= stride || dist < 2) {
      m.x = m.targetX;
      m.y = m.targetY;
      m.walking = false;
      const pending = m.pending;
      m.pending = null;
      if (pending) performAction(state, pending.verb, pending.hotspotId);
    } else {
      m.x += (dx / dist) * stride;
      m.y += (dy / dist) * stride;
      m.facing = dx < 0 ? -1 : 1;
      m.stepPhase += dt * 11;
    }
  }
  if (state.flags.clockRunning && !state.dawn) {
    state.tickSoundAt -= dt;
    if (state.tickSoundAt <= 0) {
      state.tickSoundAt = 1;
      state.events.push('tick');
    }
  }
}

/** Act on a hotspot: looking and talking answer at once, hands-on verbs
 *  walk Mira over first. Tempo never stalls on a stroll across the room. */
export function actOnHotspot(state, verb, hotspot) {
  if (hotspot.exit) {
    walkTo(state, hotspot.standX, hotspot.standY, { verb: 'exit', hotspotId: hotspot.id });
    return;
  }
  if (verb === 'examine' || verb === 'talk') {
    state.mira.pending = null;
    state.mira.walking = false;
    performAction(state, verb, hotspot.id);
    return;
  }
  walkTo(state, hotspot.standX, hotspot.standY, { verb, hotspotId: hotspot.id });
}

/** Perform a verb on a hotspot Mira has reached. The five puzzles live here. */
export function performAction(state, verb, hotspotId) {
  const f = state.flags;
  const hotspot = ROOMS[state.room].hotspots.find((h) => h.id === hotspotId);
  if (!hotspot) return;

  if (verb === 'exit' && hotspot.exit) {
    enterRoom(state, hotspot.exit);
    return;
  }

  if (hotspotId === 'ansel' || hotspotId === 'anselRoof') {
    if (verb === 'talk' || verb === 'examine') say(state, talkToAnselLines(state));
    else if (verb === 'take') say(state, [{ speaker: 'Master Ansel', text: 'I am eighty years old, Mira. Take the key, not the clockmaker.' }]);
    else say(state, talkToAnselLines(state));
    state.events.push('talk');
    return;
  }

  switch (hotspotId) {
    case 'pendulumClock': {
      const wasNew = !f.examinedClock;
      f.examinedClock = true;
      say(state, examineClockLines({ ...state, flags: { ...f, examinedClock: wasNew ? false : f.examinedClock } }));
      state.events.push('chime');
      return;
    }
    case 'brassKey': {
      if (verb === 'take' || verb === 'use') {
        f.hasKey = true;
        addItem(state, 'brassKey');
        say(state, LINES.keyTaken());
        state.events.push('take');
      } else {
        say(state, [{ speaker: 'Mira', text: 'A small brass key, hanging inside the clock case. Ansel’s forty-year hiding place.' }]);
      }
      return;
    }
    case 'workbenchDrawer': {
      if (f.drawerOpen) {
        say(state, [{ speaker: 'Mira', text: 'The drawer holds screws, springs, and a smell of machine oil. The gear was its treasure.' }]);
      } else if (verb === 'use' && (f.hasKey || state.selectedItem === 'brassKey')) {
        f.drawerOpen = true;
        say(state, LINES.drawerOpened());
        state.events.push('unlock');
      } else if (verb === 'use') {
        say(state, LINES.drawerLocked());
      } else {
        say(state, [{ speaker: 'Mira', text: 'A locked workbench drawer. Something inside it knocks softly when I shake it — a gear, perhaps.' }]);
      }
      return;
    }
    case 'spareGear': {
      if (verb === 'take' || verb === 'use') {
        f.hasGear = true;
        addItem(state, 'spareGear');
        say(state, LINES.gearTaken());
        state.events.push('take');
      } else {
        say(state, [{ speaker: 'Mira', text: 'A spare escapement gear, teeth cut clean. It wants a wheel to call home.' }]);
      }
      return;
    }
    case 'oilShelf': {
      if (verb === 'take' || verb === 'use') {
        if (!f.examinedClock) {
          say(state, LINES.bottleRefused());
          state.events.push('talk');
        } else {
          f.hasBottle = true;
          addItem(state, 'oilBottle');
          say(state, LINES.bottleTaken());
          state.events.push('take');
        }
      } else {
        say(state, [{ speaker: 'Mira', text: 'A shelf of oil bottles, all labelled in Ansel’s hand. The tall one is the escapement oil.' }]);
      }
      return;
    }
    case 'archedWindow': {
      say(state, [{ speaker: 'Mira', text: 'The town sleeps below, festival lanterns strung and unlit. They are waiting for our bell.' }]);
      return;
    }
    case 'escapement': {
      f.examinedEscapement = true;
      if (verb === 'use') {
        // Fitting the gear is refused while the wheel is dry — but only
        // when the gear is what Mira is trying to use. A filled bottle
        // in hand must still be able to oil the wheel first.
        const tryingGear = state.selectedItem === 'spareGear' || (f.hasGear && !f.bottleFilled);
        if (tryingGear && !f.oiled && !f.gearInstalled) {
          say(state, LINES.gearTooSoon());
          state.events.push('talk');
          return;
        }
        if (f.bottleFilled && !f.oiled) {
          f.oiled = true;
          say(state, LINES.oiled());
          state.events.push('oil');
          return;
        }
        if (f.oiled && f.hasGear && !f.gearInstalled) {
          f.gearInstalled = true;
          removeItem(state, 'spareGear');
          say(state, LINES.gearFitted());
          state.events.push('fit');
          return;
        }
        if (f.gearInstalled) {
          say(state, [{ speaker: 'Mira', text: 'Oiled, geared, and rocking gently. It only waits for the right hour now.' }]);
          return;
        }
        say(state, LINES.escapementDry());
        return;
      }
      if (f.gearInstalled) say(state, [{ speaker: 'Mira', text: 'The escapement rocks with its new tooth, patient as a heartbeat.' }]);
      else if (f.oiled) say(state, [{ speaker: 'Mira', text: 'Oiled and gleaming — but the missing tooth still gapes. It needs the spare gear.' }]);
      else say(state, LINES.escapementDry());
      return;
    }
    case 'oilCask': {
      if (verb === 'use' && f.hasBottle && !f.bottleFilled) {
        f.bottleFilled = true;
        say(state, LINES.bottleFilled());
        state.events.push('oil');
      } else if (verb === 'use') {
        say(state, [{ speaker: 'Mira', text: 'I need the bottle from the shop shelf before the cask can help me.' }]);
      } else {
        say(state, [{ speaker: 'Mira', text: 'A small cask of escapement oil, smelling of almonds. The tower keeps its remedies close.' }]);
      }
      return;
    }
    case 'clockDial': {
      if (verb === 'use') {
        f.dialHour = f.dialHour === 12 ? 1 : f.dialHour + 1;
        state.events.push('dial');
        if (f.dialHour === STAR_HOUR && f.oiled && f.gearInstalled && !f.clockRunning) {
          f.clockRunning = true;
          state.tickSoundAt = 0.2;
          say(state, LINES.clockStarts());
          state.events.push('clockStart');
        } else {
          say(state, LINES.dialTurned(f.dialHour));
        }
      } else {
        say(state, [{ speaker: 'Mira', text: `The great dial. Its hand rests at ${f.dialHour === 12 ? 'XII' : f.dialHour}. Use it to turn the hour — the sky will tell me which.` }]);
      }
      return;
    }
    case 'moonSlit': {
      if (verb === 'use' || verb === 'take') {
        if (!f.slitOpen) {
          f.slitOpen = true;
          if (f.clockRunning) {
            f.petalBloomed = true;
            say(state, LINES.slitOpened());
          } else {
            say(state, LINES.slitTooSoon());
          }
          state.events.push('slit');
        } else {
          say(state, [{ speaker: 'Mira', text: 'Moonlight pours through the slit, silvering the dust on its way to the roof.' }]);
        }
      } else {
        say(state, [{ speaker: 'Mira', text: 'A narrow slit in the tower wall, shuttered. Open, it would throw moonlight across the roof garden.' }]);
      }
      return;
    }
    case 'toolbox': {
      say(state, [{ speaker: 'Mira', text: 'Screwdrivers, tweezers, a loupe. Everything except the one thing I need — which is never in the toolbox.' }]);
      return;
    }
    case 'weightLever': {
      say(state, [{ speaker: 'Mira', text: 'The weight lever. The weights hang ready; the escapement decides whether they may fall.' }]);
      return;
    }
    case 'telescope': {
      if (!f.hasChart) {
        say(state, [{ speaker: 'Mira', text: 'A brass telescope, aimed at the Clock constellation. Without the star chart, I would not know which star keeps the hour.' }]);
      } else if (!f.chartRead) {
        f.chartRead = true;
        say(state, LINES.chartRead());
        state.events.push('stars');
      } else {
        say(state, [{ speaker: 'Mira', text: 'The Clock constellation still points at the fourth star. IV — the tower dial wants IV.' }]);
      }
      return;
    }
    case 'chartTable': {
      if (verb === 'take' || verb === 'use') {
        f.hasChart = true;
        addItem(state, 'starChart');
        say(state, LINES.chartTaken());
        state.events.push('take');
      } else {
        say(state, [{ speaker: 'Mira', text: 'A star chart under a brass weight. The Clock constellation is circled in red ink.' }]);
      }
      return;
    }
    case 'moonpetalPlant': {
      if (!f.petalBloomed) {
        say(state, LINES.petalClosed());
      } else if (verb === 'take' || verb === 'use') {
        f.hasPetal = true;
        addItem(state, 'moonpetal');
        say(state, LINES.petalTaken());
        state.events.push('bloom');
      } else {
        say(state, [{ speaker: 'Mira', text: 'The moonpetal, open at last — white petals around a heart of gold light.' }]);
      }
      return;
    }
    case 'dawnBell': {
      if (verb === 'use' && f.clockRunning && f.hasPetal) {
        state.dawn = true;
        state.finished = true;
        say(state, LINES.dawn());
        state.events.push('dawnBell');
      } else if (verb === 'use') {
        say(state, LINES.bellTooSoon());
      } else {
        say(state, [{ speaker: 'Mira', text: 'The dawn bell. One true ring at sunrise starts the festival. It deserves a ticking clock and a bloomed moonpetal.' }]);
      }
      return;
    }
    default: {
      if (verb === 'take') say(state, LINES.cannotTake(hotspot.label));
      else if (verb === 'talk') say(state, LINES.cannotTalk(hotspot.label));
      else say(state, LINES.nothing(hotspot.label));
    }
  }
}

/** Move to another room; Mira arrives at its door, and early roofs scold. */
export function enterRoom(state, room) {
  state.room = room;
  const arrivals = {
    [ROOM_SHOP]: { x: 1140, y: 545 },
    [ROOM_TOWER]: { x: 120, y: 545 },
    [ROOM_ROOF]: { x: 140, y: 545 },
  };
  const at = arrivals[room];
  state.mira.x = at.x;
  state.mira.y = at.y;
  state.mira.targetX = at.x;
  state.mira.targetY = at.y;
  state.mira.walking = false;
  state.mira.pending = null;
  state.events.push('room');
  if (room === ROOM_ROOF && !state.flags.gearInstalled && !state.flags.roofEarlyTold) {
    state.flags.roofEarlyTold = true;
    say(state, roofEarlyLines());
  }
}

/** Add an item to the inventory strip, once. */
export function addItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

/** Remove an item (the gear, once fitted, lives in the tower). */
export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

/** Use a selected inventory item on a hotspot, in story terms. */
export function useItemOn(state, itemId, hotspot) {
  state.selectedItem = itemId;
  actOnHotspot(state, 'use', hotspot);
}
