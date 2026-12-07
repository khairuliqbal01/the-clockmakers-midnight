// The clock shop at midnight: the giant wall gears and the warm halo
// make the pendulum clock the cover's focal point, the workbench holds
// the candle and the drawer, and Ansel's memory bubble floats beside
// him with a ticked icon for every repair Mira has finished.

import { FONT, LAYOUT, PALETTE, VIEW } from './config.js';
import { romanHour } from './dialogue.js';
import { drawItemIcon } from './item-icons.js';
import { circle, drawFloor, gear, rr } from './paint-tools.js';
import { STARS } from './sky.js';

export function drawPendulumClock(ctx, state) {
  const x = 640;
  const running = state.flags.clockRunning;
  const swing = running ? Math.sin(state.time * 3.14) * 0.32 : 0.12;
  // case, with a pediment crown and brass side columns
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, x - 110, 92, 220, 360, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.moveTo(x - 122, 96);
  ctx.quadraticCurveTo(x, 52, x + 122, 96);
  ctx.lineTo(x + 104, 96);
  ctx.quadraticCurveTo(x, 66, x - 104, 96);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.stroke();
  gear(ctx, x, 74, 13, 10, running ? state.time * 0.4 : 0.3, PALETTE.brassBright, PALETTE.woodDark);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x - 118, 120, 10, 320);
  ctx.fillRect(x + 108, 120, 10, 320);
  // moonphase arch above the face
  ctx.fillStyle = PALETTE.nightMid;
  ctx.beginPath();
  ctx.arc(x, 196, 96, Math.PI * 1.15, Math.PI * 1.85);
  ctx.lineTo(x + 62, 150);
  ctx.quadraticCurveTo(x, 104, x - 62, 150);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x, 128, 11, '#e8edf7');
  circle(ctx, x - 40, 140, 3, '#eef2ff');
  circle(ctx, x + 38, 138, 3, '#eef2ff');
  circle(ctx, x + 18, 122, 2.4, '#eef2ff');
  // face
  circle(ctx, x, 196, 82, PALETTE.parchment);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, 196, 82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 20px ${FONT}`;
  ctx.textAlign = 'center';
  for (let h = 1; h <= 12; h += 1) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(romanHour(h), x + Math.cos(a) * 62, 196 + Math.sin(a) * 62 + 7);
  }
  const hourAngle = ((running ? state.flags.dialHour : 12) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, 196);
  ctx.lineTo(x + Math.cos(hourAngle) * 44, 196 + Math.sin(hourAngle) * 44);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, 196);
  ctx.lineTo(x, 196 - 66);
  ctx.stroke();
  circle(ctx, x, 196, 7, PALETTE.brassDark);
  // glass door + pendulum
  ctx.fillStyle = 'rgba(160,190,230,0.14)';
  rr(ctx, x - 78, 296, 156, 138, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 3;
  ctx.stroke();
  // hanging weights on chains, either side of the pendulum
  ctx.strokeStyle = 'rgba(217,164,65,0.65)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(x - 58, 300);
  ctx.lineTo(x - 58, 392);
  ctx.moveTo(x + 58, 300);
  ctx.lineTo(x + 58, 392);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, x - 66, 392, 16, 34, 5);
  ctx.fill();
  rr(ctx, x + 50, 392, 16, 34, 5);
  ctx.fill();
  ctx.save();
  ctx.translate(x, 300);
  ctx.rotate(swing);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 104);
  ctx.stroke();
  circle(ctx, 0, 112, 17, PALETTE.brassBright);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 112, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  // maker's nameplate under the glass
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, x - 52, 440, 104, 16, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 11px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('ANSEL & CO. · 1847', x, 452);
  // the hidden brass key, glinting once Mira has examined the clock
  if (state.flags.examinedClock && !state.flags.hasKey) {
    const kx = x + 38;
    const ky = 330;
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(kx, ky, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(kx, ky + 11);
    ctx.lineTo(kx, ky + 34);
    ctx.moveTo(kx, ky + 28);
    ctx.lineTo(kx + 10, ky + 28);
    ctx.stroke();
    const glint = 0.5 + 0.5 * Math.sin(state.time * 4);
    ctx.globalAlpha = glint;
    circle(ctx, kx + 12, ky - 8, 4, '#ffffff');
    ctx.globalAlpha = 1;
  }
}

/** Giant wall gears: the shop's silhouette and the cover's focal depth.
 *  Brass rim light keeps the gear teeth readable even when the frame is
 *  shrunk to contact-sheet size. */
export function drawShopWallGears(ctx, state) {
  const spin = state.flags.clockRunning ? state.time * 0.15 : 0.3;
  gear(ctx, 448, 168, 118, 16, spin, 'rgba(48,33,19,0.72)', 'rgba(74,56,38,0.95)');
  ctx.strokeStyle = 'rgba(255,205,110,0.95)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(448, 168, 96, -2.4, -0.7);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(217,164,65,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(448, 168, 62, -2.1, -0.9);
  ctx.stroke();
  gear(ctx, 872, 128, 72, 14, -spin * 1.3 + 0.4, 'rgba(48,33,19,0.66)', 'rgba(74,56,38,0.95)');
  ctx.strokeStyle = 'rgba(255,205,110,0.8)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(872, 128, 58, 2.6, 4.2);
  ctx.stroke();
  gear(ctx, 330, 84, 42, 12, spin * 1.8, 'rgba(48,33,19,0.6)', 'rgba(74,56,38,0.95)');
  gear(ctx, 1078, 96, 34, 10, -spin * 2, 'rgba(48,33,19,0.55)', 'rgba(74,56,38,0.95)');
}

/** Framed escapement blueprint and a rack of clockmaker's tools. */
export function drawShopWallProps(ctx, state) {
  // blueprint, right of the clock
  ctx.fillStyle = PALETTE.parchment;
  rr(ctx, 792, 196, 132, 104, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 5;
  ctx.stroke();
  gear(ctx, 838, 240, 30, 12, 0.3, 'rgba(36,26,16,0.75)', PALETTE.parchment);
  gear(ctx, 886, 262, 18, 10, 0.8, 'rgba(36,26,16,0.6)', PALETTE.parchment);
  ctx.strokeStyle = 'rgba(36,26,16,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(806, 284);
  ctx.lineTo(910, 284);
  ctx.moveTo(806, 292);
  ctx.lineTo(884, 292);
  ctx.stroke();
  // tool rack above the workbench
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, 292, 238, 176, 92, 5);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(316, 258);
  ctx.lineTo(316, 296);
  ctx.moveTo(348, 258);
  ctx.lineTo(348, 306);
  ctx.moveTo(380, 258);
  ctx.lineTo(380, 290);
  ctx.stroke();
  ctx.strokeStyle = '#c9ccd4';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(316, 252, 6, 0, Math.PI * 2);
  ctx.moveTo(348, 306);
  ctx.lineTo(342, 316);
  ctx.moveTo(348, 306);
  ctx.lineTo(354, 316);
  ctx.stroke();
  gear(ctx, 424, 276, 20, 10, 0.5, PALETTE.brass, PALETTE.woodDark);
  gear(ctx, 446, 300, 13, 9, 1.1, PALETTE.brassDark, PALETTE.woodDark);
  // hanging pocket watches on the left wall
  ctx.strokeStyle = 'rgba(217,164,65,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(300, 120);
  ctx.lineTo(300, 152);
  ctx.moveTo(340, 120);
  ctx.lineTo(340, 162);
  ctx.stroke();
  circle(ctx, 300, 164, 13, PALETTE.brass);
  circle(ctx, 300, 164, 9, PALETTE.parchment);
  circle(ctx, 340, 174, 11, PALETTE.brassDark);
  circle(ctx, 340, 174, 7, PALETTE.parchment);
}

/** A patterned rug under the clock: warmth and a floor focal point. */
export function drawShopRug(ctx) {
  ctx.fillStyle = '#5e2f2f';
  ctx.beginPath();
  ctx.moveTo(452, 498);
  ctx.lineTo(892, 498);
  ctx.lineTo(952, 594);
  ctx.lineTo(402, 594);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(217,164,65,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(478, 512);
  ctx.lineTo(874, 512);
  ctx.lineTo(918, 582);
  ctx.lineTo(440, 582);
  ctx.closePath();
  ctx.stroke();
  gear(ctx, 676, 546, 30, 12, 0.3, 'rgba(217,164,65,0.28)', 'rgba(94,47,47,0.9)');
}

export function drawShop(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, LAYOUT.scene.height);
  grad.addColorStop(0, PALETTE.wallShopLight);
  grad.addColorStop(1, PALETTE.wallShop);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, LAYOUT.scene.height);
  // wall paneling seams and a wainscot line for depth
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 2;
  for (let x = 80; x < VIEW.width; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 452);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 452);
  ctx.lineTo(VIEW.width, 452);
  ctx.stroke();
  drawShopWallGears(ctx, state);
  // arched window with the night outside
  ctx.fillStyle = PALETTE.nightMid;
  ctx.beginPath();
  ctx.moveTo(96, 340);
  ctx.lineTo(96, 190);
  ctx.arc(175, 190, 79, Math.PI, 0);
  ctx.lineTo(254, 340);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 8;
  ctx.stroke();
  circle(ctx, 215, 165, 17, '#e8edf7');
  for (const star of STARS.slice(0, 26)) {
    if (star.x > 100 && star.x < 250 && star.y > 120 && star.y < 330) circle(ctx, star.x, star.y, 1.6, '#eef2ff');
  }
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(175, 114);
  ctx.lineTo(175, 340);
  ctx.moveTo(96, 250);
  ctx.lineTo(254, 250);
  ctx.stroke();
  // teal curtains and a blade of moonlight across the floor
  ctx.fillStyle = PALETTE.tealDark;
  ctx.beginPath();
  ctx.moveTo(92, 118);
  ctx.quadraticCurveTo(118, 230, 104, 344);
  ctx.lineTo(132, 344);
  ctx.quadraticCurveTo(126, 230, 128, 128);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(258, 118);
  ctx.quadraticCurveTo(232, 230, 246, 344);
  ctx.lineTo(218, 344);
  ctx.quadraticCurveTo(224, 230, 222, 128);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(170,205,255,0.17)';
  ctx.beginPath();
  ctx.moveTo(110, 340);
  ctx.lineTo(240, 340);
  ctx.lineTo(430, 594);
  ctx.lineTo(240, 594);
  ctx.closePath();
  ctx.fill();
  drawShopWallProps(ctx, state);
  drawFloor(ctx, 452, ['#4a3220', '#33220f']);
  drawShopRug(ctx, );
  // workbench + drawer
  ctx.fillStyle = PALETTE.woodMid;
  rr(ctx, 130, 372, 260, 26, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(150, 398, 220, 74);
  ctx.fillStyle = state.flags.drawerOpen ? '#191008' : PALETTE.woodMid;
  rr(ctx, 158, 406, 204, 56, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  circle(ctx, 260, 434, 7, PALETTE.brass);
  if (state.flags.drawerOpen && !state.flags.hasGear) {
    gear(ctx, 260, 424, 22, 10, 0.4, PALETTE.brassBright, '#191008');
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(142, 472, 18, 80);
  ctx.fillRect(360, 472, 18, 80);
  // bench props: a stack of cut gears, Ansel's open journal with its
  // red ribbon and brass clasp, a loupe
  gear(ctx, 196, 360, 17, 10, 0.4, PALETTE.brass, PALETTE.woodMid);
  gear(ctx, 222, 364, 12, 9, 1.0, PALETTE.brassDark, PALETTE.woodMid);
  ctx.fillStyle = '#6e2f2f';
  rr(ctx, 246, 348, 68, 25, 3);
  ctx.fill();
  ctx.fillStyle = PALETTE.parchment;
  rr(ctx, 250, 350, 60, 21, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(36,26,16,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(280, 352);
  ctx.lineTo(280, 369);
  ctx.moveTo(256, 357);
  ctx.lineTo(274, 357);
  ctx.moveTo(286, 357);
  ctx.lineTo(304, 357);
  ctx.moveTo(256, 363);
  ctx.lineTo(270, 363);
  ctx.moveTo(286, 363);
  ctx.lineTo(300, 363);
  ctx.stroke();
  ctx.strokeStyle = '#b03a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(306, 350);
  ctx.quadraticCurveTo(314, 362, 310, 374);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.fillRect(277, 348, 6, 5);
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(330, 360, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(337, 367);
  ctx.lineTo(346, 372);
  ctx.stroke();
  // candle in a brass holder, standing on the bench
  const flicker = 0.85 + 0.15 * Math.sin(state.time * 9);
  const glow = ctx.createRadialGradient(364, 340, 8, 364, 340, 200 * flicker);
  glow.addColorStop(0, 'rgba(255,201,110,0.5)');
  glow.addColorStop(1, 'rgba(255,201,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(160, 130, 420, 420);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.ellipse(364, 374, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(360, 366, 8, 8);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(356, 334, 16, 34);
  ctx.fillStyle = '#fff6dd';
  ctx.fillRect(356, 334, 5, 20);
  circle(ctx, 364, 328, 7, PALETTE.candle);
  circle(ctx, 364, 326, 3.5, '#fff3c4');
  // a warm halo behind the pendulum clock: the cover's focal point
  // outshines the wall so the eye lands on the clock first
  const halo = ctx.createRadialGradient(640, 250, 40, 640, 250, 330);
  halo.addColorStop(0, 'rgba(255,214,140,0.30)');
  halo.addColorStop(0.55, 'rgba(255,196,110,0.12)');
  halo.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(300, 0, 680, 560);
  drawPendulumClock(ctx, state);
  // oil shelf, raised clear of Ansel's plaque
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(908, 300, 160, 12);
  ctx.beginPath();
  ctx.moveTo(922, 312);
  ctx.lineTo(922, 330);
  ctx.lineTo(940, 312);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1040, 312);
  ctx.lineTo(1040, 330);
  ctx.lineTo(1022, 312);
  ctx.closePath();
  ctx.fill();
  const bottleColors = ['#7a4a8c', '#3f7a4a', '#8c5a2e', '#31597a'];
  bottleColors.forEach((color, i) => {
    const bx = 922 + i * 36;
    ctx.fillStyle = color;
    rr(ctx, bx, 252, 24, 48, 5);
    ctx.fill();
    ctx.fillRect(bx + 8, 240, 8, 12);
  });
  if (!state.flags.hasBottle) {
    ctx.fillStyle = '#b8862e';
    rr(ctx, 976, 226, 28, 74, 6);
    ctx.fill();
    ctx.fillRect(985, 212, 10, 14);
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(980, 250, 20, 22);
  }
  // stairs up, right edge, with lamplight spilling from the tower door
  const doorGlow = ctx.createRadialGradient(1252, 300, 10, 1252, 300, 190);
  doorGlow.addColorStop(0, 'rgba(255,201,110,0.34)');
  doorGlow.addColorStop(1, 'rgba(255,201,110,0)');
  ctx.fillStyle = doorGlow;
  ctx.fillRect(1060, 110, 220, 380);
  ctx.fillStyle = PALETTE.woodDark;
  for (let i = 0; i < 6; i += 1) {
    ctx.fillRect(1120 + i * 4, 520 - i * 38, 150 - i * 4, 16);
  }
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1114, 520);
  ctx.lineTo(1264, 306);
  ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    const bx = 1136 + i * 28;
    const by = 520 - i * 38;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx, by - 44);
    ctx.stroke();
  }
}

/** Ansel's memory, drawn as a thought bubble of what Mira has done.
 *  Icons are large and ticked so the memory reads at a glance, even
 *  when the frame is shrunk to contact-sheet size. */
export function drawAnselMemory(ctx, state, x, y) {
  const f = state.flags;
  const done = [];
  if (f.hasKey) done.push('key');
  if (f.hasGear || f.gearInstalled) done.push('gear');
  if (f.hasBottle) done.push('bottle');
  if (f.chartRead) done.push('chart');
  if (done.length === 0) return;
  const step = 46;
  const w = 30 + done.length * step;
  const bx = x - w - 30;
  const by = y - 228;
  ctx.fillStyle = 'rgba(245,236,215,0.97)';
  rr(ctx, bx, by, w, 58, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx + w - 20, by + 52);
  ctx.lineTo(x - 14, y - 152);
  ctx.lineTo(bx + w - 44, by + 54);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x - 22, y - 146, 6, 'rgba(245,236,215,0.9)');
  done.forEach((icon, i) => {
    const cx = bx + 32 + i * step;
    const cy = by + 29;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1.35, 1.35);
    ctx.translate(-cx, -cy);
    drawItemIcon(ctx, icon, cx, cy, state);
    ctx.restore();
    ctx.strokeStyle = PALETTE.leaf;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy + 16);
    ctx.lineTo(cx - 3, cy + 22);
    ctx.lineTo(cx + 9, cy + 8);
    ctx.stroke();
  });
}
