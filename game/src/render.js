// The renderer for The Clockmaker's Midnight: it owns the canvas, the
// letterboxed 1280x800 logical frame and the paint order, and delegates
// every brush stroke to one painter file per scene or concern:
// - paint-tools.js: rounded rects, circles, gears, wrapped text, floor
// - sky.js: star field, Milky Way, moon and the Clock constellation
// - shop-scene.js: the clock shop, its wall gears and Ansel's memory
// - tower-scene.js: the escapement room and the great dial
// - roof-scene.js: the observatory roof, chart table and dawn bell
// - actors.js: Mira and Master Ansel as readable silhouettes
// - item-icons.js: the five inventory icons at any size
// - ui.js: hotspot plaques, dialogue, verbs, inventory and cursor
// Every pixel is procedural and the same state always paints the same
// frame, which is what makes the screenshot stage honest.

import { VIEW } from './config.js';
import { drawAnsel, drawMira } from './actors.js';
import { drawRoof } from './roof-scene.js';
import { drawAnselMemory, drawShop } from './shop-scene.js';
import { drawTower } from './tower-scene.js';
import {
  drawChrome,
  drawCursor,
  drawDialogue,
  drawHotspotPlaques,
  drawInventory,
  drawVerbBar,
} from './ui.js';
import { ROOM_ROOF, ROOM_SHOP, ROOM_TOWER } from './world.js';

export { inventorySlotRects, muteButtonRect, verbButtonRects } from './ui.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
  offsetX = (canvas.width - VIEW.width * scale) / 2;
  offsetY = (canvas.height - VIEW.height * scale) / 2;
}
resize();
window.addEventListener('resize', resize);

/** Convert a pointer event to logical 1280x800 coordinates. */
function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const px = (event.clientX - rect.left) * dpr;
  const py = (event.clientY - rect.top) * dpr;
  return { x: (px - offsetX) / scale, y: (py - offsetY) / scale };
}

function draw(state, muted) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0e18';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, VIEW.width, VIEW.height);
  ctx.clip();
  if (state.room === ROOM_SHOP) drawShop(ctx, state);
  else if (state.room === ROOM_TOWER) drawTower(ctx, state);
  else drawRoof(ctx, state);
  if (state.room === ROOM_SHOP) drawAnsel(ctx, 1050, 530, 1.05);
  if (state.room === ROOM_SHOP) drawAnselMemory(ctx, state, 1050, 530);
  if (state.room === ROOM_ROOF) drawAnsel(ctx, 872, 530, 1.0);
  drawMira(ctx, state);
  drawHotspotPlaques(ctx, state);
  drawDialogue(ctx, state);
  drawVerbBar(ctx, state);
  drawInventory(ctx, state);
  drawChrome(ctx, state, muted);
  drawCursor(ctx, state);
  ctx.restore();
}

  return { draw, toLogical, resize };
}
