// Everything the player reads and clicks: brass hotspot plaques with a
// gentle pulse on the marker dot, the dialogue strip, the four verb
// buttons with their glyphs, the inventory strip, the room plaque, the
// sound toggle and the cursor that names what it hovers.

import { FONT, FONT_UI, ITEMS, LAYOUT, PALETTE, VERBS, VIEW } from './config.js';
import { drawItemIcon } from './item-icons.js';
import { circle, gear, rr, wrapText } from './paint-tools.js';
import { ROOMS, currentLine, visibleHotspots } from './world.js';

export function verbButtonRects() {
  const rects = [];
  const w = 168;
  const gap = 10;
  const total = VERBS.length * w + (VERBS.length - 1) * gap;
  const startX = (VIEW.width - total) / 2;
  VERBS.forEach((verb, i) => {
    rects.push({ verb: verb.id, x: startX + i * (w + gap), y: LAYOUT.verbs.y + 5, w, h: 34 });
  });
  return rects;
}

export function inventorySlotRects() {
  const rects = [];
  const w = 150;
  const gap = 12;
  const startX = 190;
  for (let i = 0; i < 5; i += 1) {
    rects.push({ index: i, x: startX + i * (w + gap), y: LAYOUT.inventory.y + 8, w, h: 68 });
  }
  return rects;
}

export function muteButtonRect() {
  return { x: VIEW.width - 118, y: 12, w: 104, h: 32 };
}

export function drawHotspotPlaques(ctx, state) {
  for (const h of visibleHotspots(state)) {
    const hovered = state.hover && state.hover.id === h.id;
    if (hovered) {
      ctx.strokeStyle = PALETTE.hotspotGlow;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 6]);
      rr(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.font = `600 17px ${FONT_UI}`;
    const labelW = ctx.measureText(h.label).width + 24;
    const lx = Math.max(6, Math.min(VIEW.width - labelW - 6, h.x + h.w / 2 - labelW / 2));
    const ly = Math.max(8, h.y - 30);
    ctx.fillStyle = hovered ? 'rgba(58,42,18,0.96)' : 'rgba(24,18,12,0.82)';
    rr(ctx, lx, ly, labelW, 26, 7);
    ctx.fill();
    ctx.strokeStyle = hovered ? PALETTE.brassBright : PALETTE.panelEdge;
    ctx.lineWidth = hovered ? 2.4 : 1.4;
    ctx.stroke();
    ctx.fillStyle = hovered ? '#ffe9a8' : PALETTE.text;
    ctx.textAlign = 'center';
    ctx.fillText(h.label, lx + labelW / 2, ly + 18);
    const pulse = hovered ? 1 : 0.72 + 0.28 * Math.sin(state.time * 2.6);
      circle(ctx, h.x + h.w / 2, h.y + h.h / 2, hovered ? 6.5 : 4.6 * pulse, hovered ? PALETTE.hotspotGlow : `rgba(255,215,107,${0.5 * pulse})`);
  }
}

export function drawDialogue(ctx, state) {
  const band = LAYOUT.dialogue;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(band.x, band.y, band.width, band.height);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, band.y);
  ctx.lineTo(VIEW.width, band.y);
  ctx.stroke();
  const current = currentLine(state);
  if (!current) {
    ctx.fillStyle = PALETTE.textMuted;
    ctx.font = `italic 18px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(state.finished ? 'The festival begins. Thank you for playing The Clockmaker’s Midnight.' : 'Click the floor to walk. Choose a verb, then click a labelled hotspot.', VIEW.width / 2, band.y + 42);
    return;
  }
  if (current.speaker) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = `bold 18px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.fillText(`${current.speaker}:`, 28, band.y + 20);
  }
  ctx.font = `600 20px ${FONT}`;
  ctx.textAlign = 'left';
  const lines = wrapText(ctx, current.text, VIEW.width - 180);
  // The speaker's name owns the top row; up to two wrapped lines of
  // speech sit beneath it inside the 68px strip, shadowed to stay
  // readable when the frame is shrunk.
  const speech = lines.length > 1 ? [[lines[0], 43], [lines[1], 63]] : [[lines[0], 50]];
  for (const [text, dy] of speech) {
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillText(text, 29, band.y + dy + 1);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(text, 28, band.y + dy);
  }
  if (state.dialogueIndex < state.dialogue.length - 1) {
    ctx.fillStyle = PALETTE.textMuted;
    ctx.font = `15px ${FONT_UI}`;
    ctx.textAlign = 'right';
    ctx.fillText('click ▸', VIEW.width - 24, band.y + 56);
  }
}

export function drawVerbGlyph(ctx, glyph, x, y, color) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.2;
  if (glyph === 'eye') {
    ctx.beginPath();
    ctx.ellipse(x, y, 11, 6.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    circle(ctx, x, y, 3, color);
  } else if (glyph === 'hand') {
    ctx.beginPath();
    ctx.moveTo(x - 7, y + 8);
    ctx.lineTo(x - 7, y - 6);
    ctx.lineTo(x - 2, y - 6);
    ctx.lineTo(x - 2, y - 10);
    ctx.lineTo(x + 3, y - 10);
    ctx.lineTo(x + 3, y - 6);
    ctx.lineTo(x + 8, y - 6);
    ctx.lineTo(x + 8, y + 4);
    ctx.quadraticCurveTo(x + 8, y + 10, x, y + 10);
    ctx.quadraticCurveTo(x - 7, y + 10, x - 7, y + 8);
    ctx.stroke();
  } else if (glyph === 'gear') {
    gear(ctx, x, y, 8, 8, 0.4, color, PALETTE.panel);
  } else {
    rr(ctx, x - 11, y - 8, 22, 14, 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 3, y + 6);
    ctx.lineTo(x - 3, y + 11);
    ctx.lineTo(x + 3, y + 6);
    ctx.stroke();
  }
}

export function drawVerbBar(ctx, state) {
  const band = LAYOUT.verbs;
  ctx.fillStyle = '#171221';
  ctx.fillRect(band.x, band.y, band.width, band.height);
  for (const rect of verbButtonRects()) {
    const verb = VERBS.find((v) => v.id === rect.verb);
    const active = state.verb === rect.verb;
    ctx.fillStyle = active ? '#5a3d22' : '#241c33';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fill();
    ctx.strokeStyle = active ? PALETTE.brassBright : PALETTE.panelEdge;
    ctx.lineWidth = active ? 2.6 : 1.4;
    ctx.stroke();
    drawVerbGlyph(ctx, verb.glyph, rect.x + 26, rect.y + 17, active ? PALETTE.brassBright : PALETTE.textMuted);
    ctx.fillStyle = active ? '#ffe9a8' : PALETTE.text;
    ctx.font = `600 19px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.fillText(verb.label, rect.x + 46, rect.y + 24);
  }
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = `14px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.fillText('Right-click: next verb', 18, band.y + 28);
  ctx.textAlign = 'right';
  ctx.fillText('Keys 1–4 · Space: next line', VIEW.width - 18, band.y + 28);
}

export function drawInventory(ctx, state) {
  const band = LAYOUT.inventory;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(band.x, band.y, band.width, band.height);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, band.y);
  ctx.lineTo(VIEW.width, band.y);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `bold 19px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.fillText('Inventory', 24, band.y + 38);
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText(state.selectedItem ? `Using: ${ITEMS[state.selectedItem].label}` : 'Click an item to use it', 24, band.y + 60);
  inventorySlotRects().forEach((slot, i) => {
    const itemId = state.inventory[i];
    const selected = itemId && state.selectedItem === itemId;
    ctx.fillStyle = selected ? '#5a3d22' : '#241c33';
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 9);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.brassBright : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 2.6 : 1.4;
    ctx.stroke();
    if (itemId) {
      ctx.save();
      ctx.translate(slot.x + slot.w / 2, slot.y + 26);
      ctx.scale(1.18, 1.18);
      ctx.translate(-(slot.x + slot.w / 2), -(slot.y + 26));
      drawItemIcon(ctx, ITEMS[itemId].icon, slot.x + slot.w / 2, slot.y + 26, state);
      ctx.restore();
      ctx.fillStyle = PALETTE.text;
      ctx.font = `600 17px ${FONT_UI}`;
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].label, slot.x + slot.w / 2, slot.y + 61);
    } else {
      // an unfilled slot stays quiet: a faint gear watermark, no label
      gear(ctx, slot.x + slot.w / 2, slot.y + slot.h / 2, 15, 10, 0.4, 'rgba(217,164,65,0.045)', '#241c33');
      ctx.strokeStyle = 'rgba(107,82,51,0.18)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 5]);
      rr(ctx, slot.x + 7, slot.y + 7, slot.w - 14, slot.h - 14, 7);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  });
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = `italic 15px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText(state.flags.clockRunning ? '♪ tick… tock… ♪' : 'the great clock is silent', VIEW.width - 20, band.y + 46);
}

export function drawCursor(ctx, state) {
  const { x, y } = state.pointer;
  if (y > LAYOUT.scene.height) return;
  const verb = VERBS.find((v) => v.id === state.verb);
  const glyph = state.hover && (state.hover.id === 'ansel' || state.hover.id === 'anselRoof') ? 'bubble' : verb.glyph;
  ctx.fillStyle = 'rgba(20,14,8,0.85)';
  circle(ctx, x + 14, y + 14, 15, 'rgba(20,14,8,0.85)');
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x + 14, y + 14, 15, 0, Math.PI * 2);
  ctx.stroke();
  drawVerbGlyph(ctx, glyph, x + 14, y + 14, PALETTE.brassBright);
  if (state.hover) {
    const verbLabel = state.selectedItem ? `Use ${ITEMS[state.selectedItem].label} on` : verb.label;
    const text = state.hover.exit ? `Go: ${state.hover.label}` : `${verbLabel} ${state.hover.label}`;
    ctx.font = `600 17px ${FONT_UI}`;
    const w = ctx.measureText(text).width + 20;
    // The tooltip steps away from the hovered hotspot's centre, so it
    // never covers the thing it names — the clock face stays visible.
    const cx = state.hover.x + state.hover.w / 2;
    const cy = state.hover.y + state.hover.h / 2;
    const lx = Math.max(6, Math.min(VIEW.width - w - 6, x >= cx ? x + 26 : x - w - 26));
    const ly = Math.max(8, Math.min(LAYOUT.scene.height - 38, y >= cy ? y + 28 : y - 48));
    ctx.fillStyle = 'rgba(24,18,12,0.94)';
    rr(ctx, lx, ly, w, 28, 7);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.fillText(text, lx + w / 2, ly + 19);
  }
}

export function drawChrome(ctx, state, muted) {
  // room name plaque
  ctx.fillStyle = 'rgba(20,14,8,0.82)';
  rr(ctx, 14, 12, 280, 36, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  gear(ctx, 34, 30, 9, 9, 0.4, PALETTE.brassBright, 'rgba(20,14,8,0.82)');
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 19px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(ROOMS[state.room].name, 52, 37);
  // mute button
  const rect = muteButtonRect();
  ctx.fillStyle = 'rgba(20,14,8,0.82)';
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 15px ${FONT_UI}`;
  ctx.textAlign = 'center';
  ctx.fillText(muted ? 'Sound: Off' : 'Sound: On', rect.x + rect.w / 2, rect.y + 21);
}
