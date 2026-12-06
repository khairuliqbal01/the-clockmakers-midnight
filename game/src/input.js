// Input for The Clockmaker's Midnight: pointer hover that names every
// hotspot, click-the-floor walking that answers at once, verb buttons,
// inventory selection, right-click verb cycling and keyboard shortcuts.
// Input never decides story outcomes — it asks the world to act.

import { LAYOUT, VERBS } from './config.js';
import { actOnHotspot, advanceDialogue, currentLine, hotspotAt, useItemOn, walkTo } from './world.js';
import { inventorySlotRects, muteButtonRect, verbButtonRects } from './render.js';
import { startAudio, toggleMute } from './audio.js';

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

/** Wire pointer and keyboard to the world. Returns nothing; the loop reads state. */
export function createInput(canvas, renderer, state) {
  function pointerMove(event) {
    const point = renderer.toLogical(event);
    state.pointer = point;
    state.hover = point.y <= LAYOUT.scene.height ? hotspotAt(state, point.x, point.y) : null;
    canvas.style.cursor = state.hover ? 'pointer' : 'default';
  }

  function pointerDown(event) {
    startAudio();
    const point = renderer.toLogical(event);
    state.pointer = point;

    if (inside(point, muteButtonRect())) {
      toggleMute();
      state.events.push('click');
      return;
    }

    if (event.button === 2) {
      cycleVerb(state, 1);
      state.events.push('click');
      return;
    }

    for (const rect of verbButtonRects()) {
      if (inside(point, rect)) {
        state.verb = rect.verb;
        state.events.push('click');
        return;
      }
    }

    for (const slot of inventorySlotRects()) {
      if (inside(point, slot)) {
        const itemId = state.inventory[slot.index];
        if (itemId) {
          state.selectedItem = state.selectedItem === itemId ? null : itemId;
          if (state.selectedItem) state.verb = 'use';
          state.events.push('click');
        }
        return;
      }
    }

    if (point.y > LAYOUT.scene.height) {
      if (currentLine(state)) advanceDialogue(state);
      return;
    }

    const hotspot = hotspotAt(state, point.x, point.y);
    state.hover = hotspot;
    if (hotspot) {
      if (state.selectedItem && !hotspot.exit) {
        useItemOn(state, state.selectedItem, hotspot);
        state.selectedItem = null;
      } else {
        actOnHotspot(state, state.verb, hotspot);
      }
      return;
    }

    // A plain floor click: walk there now; if a line is showing, a click
    // on empty floor also turns the page, so pacing never stalls.
    walkTo(state, point.x, point.y);
    if (currentLine(state)) advanceDialogue(state);
  }

  function keyDown(event) {
    startAudio();
    const verb = VERBS.find((v) => v.key === event.key);
    if (verb) {
      state.verb = verb.id;
      state.events.push('click');
      return;
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      advanceDialogue(state);
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      cycleVerb(state, event.shiftKey ? -1 : 1);
      return;
    }
    const step = 46;
    if (event.key === 'ArrowLeft' || event.key === 'a') walkTo(state, state.mira.x - step, state.mira.y);
    else if (event.key === 'ArrowRight' || event.key === 'd') walkTo(state, state.mira.x + step, state.mira.y);
    else if (event.key === 'ArrowUp' || event.key === 'w') walkTo(state, state.mira.x, state.mira.y - step * 0.6);
    else if (event.key === 'ArrowDown' || event.key === 's') walkTo(state, state.mira.x, state.mira.y + step * 0.6);
  }

  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerdown', pointerDown);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('keydown', keyDown);
}

/** Move the active verb forward (or back) through Examine/Take/Use/Talk. */
export function cycleVerb(state, direction) {
  const index = VERBS.findIndex((v) => v.id === state.verb);
  const next = (index + direction + VERBS.length) % VERBS.length;
  state.verb = VERBS[next].id;
}
