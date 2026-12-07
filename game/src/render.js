// Painting The Clockmaker's Midnight: three hand-drawn-feeling canvas
// scenes (the shop, the tower mechanism, the observatory roof), Mira and
// Master Ansel as readable silhouettes, brass hotspot plaques, the
// dialogue strip, the verb bar and the inventory strip. Every pixel is
// procedural — no image files — and the same state always paints the
// same frame, which is what makes the screenshot stage honest.

import { FONT, FONT_UI, ITEMS, LAYOUT, PALETTE, VERBS, VIEW } from './config.js';
import { ROOMS, ROOM_ROOF, ROOM_SHOP, ROOM_TOWER, currentLine, visibleHotspots } from './world.js';
import { romanHour } from './dialogue.js';

/** Deterministic star field: the same sky on every frame and screenshot. */
const STARS = (() => {
  const stars = [];
  let seed = 20261207;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 160; i += 1) {
    stars.push({ x: rand() * VIEW.width, y: rand() * 420, r: 0.8 + rand() * 1.8, tw: rand() * 6.28 });
  }
  return stars;
})();

/** The Clock constellation: seven stars, its hand pointing at the fourth. */
const CLOCK_STARS = [
  { x: 760, y: 90 }, { x: 820, y: 130 }, { x: 860, y: 190 }, { x: 830, y: 260 },
  { x: 760, y: 280 }, { x: 700, y: 230 }, { x: 700, y: 150 },
];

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

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) ctx.fillStyle = fill;
  ctx.fill();
}

function gear(ctx, x, y, r, teeth, angle, fill, holeFill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < teeth; i += 1) {
    const a = (i / teeth) * Math.PI * 2;
    const a2 = a + (Math.PI / teeth) * 0.55;
    const rOut = r * 1.16;
    if (i === 0) ctx.moveTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
    else ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
    ctx.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
    ctx.lineTo(Math.cos(a2 + 0.12) * r, Math.sin(a2 + 0.12) * r);
  }
  ctx.closePath();
  ctx.fill();
  circle(ctx, 0, 0, r * 0.72, fill);
  circle(ctx, 0, 0, r * 0.3, holeFill);
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = trial;
    }
  }
  if (current) lines.push(current);
  return lines;
}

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

  function drawSky(state, dawnMix) {
    const grad = ctx.createLinearGradient(0, 0, 0, 460);
    if (dawnMix > 0) {
      grad.addColorStop(0, '#7a6aa8');
      grad.addColorStop(0.55, PALETTE.dawnSky);
      grad.addColorStop(1, PALETTE.dawnGlow);
    } else {
      grad.addColorStop(0, PALETTE.nightDeep);
      grad.addColorStop(0.6, PALETTE.nightMid);
      grad.addColorStop(1, PALETTE.nightSoft);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.width, LAYOUT.scene.height);
    if (dawnMix === 0) {
      for (const star of STARS) {
        const alpha = 0.55 + 0.45 * Math.sin(state.time * 1.6 + star.tw);
        ctx.globalAlpha = Math.max(0.15, alpha);
        circle(ctx, star.x, star.y, star.r, '#eef2ff');
      }
      ctx.globalAlpha = 1;
      circle(ctx, 1120, 84, 34, '#e8edf7');
      circle(ctx, 1106, 76, 30, PALETTE.nightDeep);
    }
  }

  function drawClockConstellation(state) {
    ctx.strokeStyle = state.flags.chartRead ? PALETTE.brassBright : 'rgba(200,210,240,0.35)';
    ctx.lineWidth = state.flags.chartRead ? 2.4 : 1.2;
    ctx.beginPath();
    CLOCK_STARS.forEach((s, i) => {
      if (i === 0) ctx.moveTo(s.x, s.y);
      else ctx.lineTo(s.x, s.y);
    });
    ctx.closePath();
    ctx.stroke();
    CLOCK_STARS.forEach((s, i) => {
      const isHand = i === 3;
      circle(ctx, s.x, s.y, isHand && state.flags.chartRead ? 7 : 4.5, isHand && state.flags.chartRead ? PALETTE.brassBright : '#eef2ff');
      if (isHand && state.flags.chartRead) {
        ctx.fillStyle = PALETTE.brassBright;
        ctx.font = `bold 22px ${FONT}`;
        ctx.textAlign = 'left';
        ctx.fillText('IV', s.x + 14, s.y + 6);
      }
    });
    if (state.flags.chartRead) {
      ctx.fillStyle = 'rgba(245,236,215,0.9)';
      ctx.font = `italic 17px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('the Clock constellation', 780, 66);
    }
  }

  function drawFloor(y, colors) {
    ctx.fillStyle = colors[0];
    ctx.fillRect(0, y, VIEW.width, LAYOUT.scene.height - y);
    ctx.strokeStyle = colors[1];
    ctx.lineWidth = 2;
    for (let x = 0; x < VIEW.width; x += 92) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 26, LAYOUT.scene.height);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }

  function drawPendulumClock(state) {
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
  function drawShopWallGears(state) {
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
  function drawShopWallProps(state) {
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
  function drawShopRug() {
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

  function drawShop(state) {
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
    drawShopWallGears(state);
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
    ctx.fillStyle = 'rgba(188,214,255,0.10)';
    ctx.beginPath();
    ctx.moveTo(110, 340);
    ctx.lineTo(240, 340);
    ctx.lineTo(430, 594);
    ctx.lineTo(240, 594);
    ctx.closePath();
    ctx.fill();
    drawShopWallProps(state);
    drawFloor(452, ['#4a3220', '#33220f']);
    drawShopRug();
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
    // bench props: a stack of cut gears, an open notebook, a loupe
    gear(ctx, 196, 360, 17, 10, 0.4, PALETTE.brass, PALETTE.woodMid);
    gear(ctx, 222, 364, 12, 9, 1.0, PALETTE.brassDark, PALETTE.woodMid);
    ctx.fillStyle = PALETTE.parchment;
    rr(ctx, 248, 350, 64, 22, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(36,26,16,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(280, 352);
    ctx.lineTo(280, 370);
    ctx.moveTo(254, 358);
    ctx.lineTo(274, 358);
    ctx.moveTo(286, 358);
    ctx.lineTo(306, 358);
    ctx.stroke();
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
    drawPendulumClock(state);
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
  function drawAnselMemory(state, x, y) {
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
      drawItemIcon(icon, cx, cy, state);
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

  function drawTower(state) {
    ctx.fillStyle = '#2c2c38';
    ctx.fillRect(0, 0, VIEW.width, LAYOUT.scene.height);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let y = 60; y < 460; y += 56) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y);
      ctx.stroke();
    }
    for (let x = 40; x < VIEW.width; x += 150) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 460);
      ctx.stroke();
    }
    drawFloor(460, ['#3a3a48', '#23232e']);
    // Ansel's workshop rule, painted on a wall sign
    ctx.fillStyle = PALETTE.parchment;
    rr(ctx, 96, 96, 218, 78, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 25px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('OIL FIRST', 205, 130);
    ctx.font = `bold 21px ${FONT}`;
    ctx.fillText('GEAR SECOND', 205, 158);
    // blueprint of the escapement, pinned beside the sign
    ctx.fillStyle = '#2e4a6b';
    rr(ctx, 340, 84, 118, 96, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,232,250,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
    gear(ctx, 382, 124, 24, 12, 0.3, 'rgba(220,232,250,0.85)', '#2e4a6b');
    gear(ctx, 424, 148, 15, 10, 0.9, 'rgba(220,232,250,0.7)', '#2e4a6b');
    ctx.beginPath();
    ctx.moveTo(352, 168);
    ctx.lineTo(446, 168);
    ctx.stroke();
    // drive weights hanging on chains from the dark above
    const drop = state.flags.clockRunning ? 26 : 0;
    ctx.strokeStyle = 'rgba(201,160,74,0.7)';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(486, 0);
    ctx.lineTo(486, 196 + drop);
    ctx.moveTo(812, 0);
    ctx.lineTo(812, 160 + drop);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#8a6f30';
    rr(ctx, 470, 196 + drop, 32, 64, 8);
    ctx.fill();
    rr(ctx, 796, 160 + drop, 32, 64, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // moonlight slit + beam
    ctx.fillStyle = state.flags.slitOpen ? PALETTE.moonlight : '#17171f';
    rr(ctx, 612, 36, 66, 96, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    ctx.stroke();
    if (state.flags.slitOpen) {
      ctx.fillStyle = 'rgba(188,214,255,0.22)';
      ctx.beginPath();
      ctx.moveTo(612, 132);
      ctx.lineTo(678, 132);
      ctx.lineTo(900, 604);
      ctx.lineTo(700, 604);
      ctx.closePath();
      ctx.fill();
    }
    // the great escapement
    const running = state.flags.clockRunning;
    const rock = running ? Math.sin(state.time * 3.14) * 0.22 : 0;
    const spin = running ? state.time * 0.5 : 0.3;
    gear(ctx, 520, 290, 120, 18, spin, state.flags.oiled ? '#c9a04a' : '#8a7434', '#2c2c38');
    gear(ctx, 760, 250, 84, 14, -spin * 1.4 + 0.3, state.flags.gearInstalled ? PALETTE.brassBright : '#6e5c2e', '#2c2c38');
    if (!state.flags.gearInstalled) {
      ctx.strokeStyle = 'rgba(255,215,107,0.75)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 7]);
      ctx.beginPath();
      ctx.arc(760, 250, 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    gear(ctx, 640, 150, 46, 12, spin * 2, '#a8873c', '#2c2c38');
    ctx.save();
    ctx.translate(640, 120);
    ctx.rotate(rock);
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-90, 60);
    ctx.quadraticCurveTo(0, 10, 90, 60);
    ctx.stroke();
    ctx.restore();
    if (state.flags.oiled) {
      ctx.fillStyle = 'rgba(255,233,168,0.85)';
      circle(ctx, 520, 250, 5, 'rgba(255,233,168,0.85)');
      circle(ctx, 700, 300, 4, 'rgba(255,233,168,0.7)');
    }
    // oil cask
    ctx.fillStyle = '#5a3d22';
    rr(ctx, 150, 410, 130, 110, 16);
    ctx.fill();
    ctx.strokeStyle = '#2b1d12';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(150, 446);
    ctx.lineTo(280, 446);
    ctx.moveTo(150, 486);
    ctx.lineTo(280, 486);
    ctx.stroke();
    circle(ctx, 215, 402, 10, PALETTE.brassDark);
    // the great dial
    circle(ctx, 1030, 260, 104, PALETTE.parchment);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(1030, 260, 104, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 24px ${FONT}`;
    ctx.textAlign = 'center';
    for (let h = 1; h <= 12; h += 1) {
      const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(romanHour(h), 1030 + Math.cos(a) * 78, 260 + Math.sin(a) * 78 + 8);
    }
    const dialAngle = (state.flags.dialHour / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(1030, 260);
    ctx.lineTo(1030 + Math.cos(dialAngle) * 62, 260 + Math.sin(dialAngle) * 62);
    ctx.stroke();
    circle(ctx, 1030, 260, 9, PALETTE.brassDark);
    // toolbox, lever, ladder, stairs
    ctx.fillStyle = '#6e3b2e';
    rr(ctx, 310, 486, 130, 54, 6);
    ctx.fill();
    ctx.strokeStyle = '#3c1f16';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(375, 486, 26, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(1110, 510);
    ctx.lineTo(1160, 420);
    ctx.stroke();
    circle(ctx, 1162, 416, 13, PALETTE.brassBright);
    ctx.strokeStyle = PALETTE.woodLight;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(1180, 180);
    ctx.lineTo(1180, 540);
    ctx.moveTo(1226, 180);
    ctx.lineTo(1226, 540);
    ctx.stroke();
    ctx.lineWidth = 4;
    for (let y = 220; y < 540; y += 44) {
      ctx.beginPath();
      ctx.moveTo(1180, y);
      ctx.lineTo(1226, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#23232e';
    for (let i = 0; i < 5; i += 1) ctx.fillRect(28, 520 - i * 40, 108 - i * 6, 14);
  }

  function drawRoof(state) {
    drawSky(state, state.dawn ? 1 : 0);
    if (!state.dawn) drawClockConstellation(state);
    // distant town + festival lanterns
    ctx.fillStyle = state.dawn ? '#5e4a3a' : '#1a2033';
    ctx.beginPath();
    ctx.moveTo(0, 470);
    const roofs = [60, 150, 240, 350, 470, 590, 710, 830, 950, 1070, 1190];
    roofs.forEach((x, i) => {
      ctx.lineTo(x, 470 - (i % 3) * 26);
      ctx.lineTo(x + 40, 470 - (i % 3) * 26);
    });
    ctx.lineTo(VIEW.width, 470);
    ctx.lineTo(VIEW.width, 604);
    ctx.lineTo(0, 604);
    ctx.closePath();
    ctx.fill();
    roofs.forEach((x, i) => {
      const lit = state.dawn;
      circle(ctx, x + 20, 486 - (i % 3) * 26, 5, lit ? '#ffd76b' : 'rgba(255,215,107,0.35)');
    });
    // the town clock tower on the skyline, its face lit at dawn
    ctx.fillStyle = state.dawn ? '#4e3d2e' : '#141b2e';
    ctx.fillRect(430, 352, 46, 120);
    ctx.beginPath();
    ctx.moveTo(424, 352);
    ctx.lineTo(453, 318);
    ctx.lineTo(482, 352);
    ctx.closePath();
    ctx.fill();
    circle(ctx, 453, 386, 16, state.dawn ? PALETTE.dawnGlow : '#2c3757');
    ctx.strokeStyle = state.dawn ? PALETTE.brassDark : '#46538a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(453, 386, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(453, 386);
    ctx.lineTo(453, 374);
    ctx.moveTo(453, 386);
    ctx.lineTo(state.dawn ? 462 : 453, state.dawn ? 392 : 398);
    ctx.stroke();
    if (state.dawn) {
      // the sun cresting the rooftops
      const sun = ctx.createRadialGradient(640, 472, 8, 640, 472, 150);
      sun.addColorStop(0, 'rgba(255,217,160,0.85)');
      sun.addColorStop(1, 'rgba(255,217,160,0)');
      ctx.fillStyle = sun;
      ctx.fillRect(480, 310, 320, 200);
      circle(ctx, 640, 472, 42, '#ffe9b8');
    }
    // festival lantern strings across the parapet: dark before dawn, lit after
    ctx.strokeStyle = 'rgba(20,16,10,0.65)';
    ctx.lineWidth = 2.4;
    const lanternColors = ['#e86a5a', '#f4cd6b', '#5ab0e8', '#8ce8a0', '#d98ce8'];
    for (const [x0, x1, sag] of [[0, 640, 44], [640, 1280, 44]]) {
      ctx.beginPath();
      ctx.moveTo(x0, 408);
      ctx.quadraticCurveTo((x0 + x1) / 2, 408 + sag * 2, x1, 408);
      ctx.stroke();
      for (let i = 1; i < 7; i += 1) {
        const t = i / 7;
        const lx = x0 + (x1 - x0) * t;
        const ly = 408 + sag * 2 * 2 * t * (1 - t) + 10;
        ctx.fillStyle = state.dawn ? lanternColors[i % lanternColors.length] : 'rgba(90,96,120,0.55)';
        ctx.beginPath();
        ctx.ellipse(lx, ly, 10, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        if (state.dawn) circle(ctx, lx, ly, 4, 'rgba(255,246,220,0.9)');
      }
    }
    // parapet floor
    ctx.fillStyle = state.dawn ? '#6b5540' : '#2e3448';
    ctx.fillRect(0, 500, VIEW.width, 104);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2;
    for (let x = 0; x < VIEW.width; x += 110) {
      ctx.beginPath();
      ctx.moveTo(x, 500);
      ctx.lineTo(x - 18, 604);
      ctx.stroke();
    }
    // chart table
    ctx.fillStyle = PALETTE.woodMid;
    rr(ctx, 140, 420, 230, 20, 4);
    ctx.fill();
    ctx.fillRect(156, 440, 16, 70);
    ctx.fillRect(338, 440, 16, 70);
    // the star chart spread on the table, constellation inked and circled
    ctx.fillStyle = PALETTE.parchment;
    rr(ctx, 166, 384, 184, 42, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(36,26,16,0.75)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    const chartPts = [[188, 398], [214, 390], [240, 396], [262, 408], [238, 418], [210, 414], [196, 406]];
    chartPts.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p[0], p[1]);
      else ctx.lineTo(p[0], p[1]);
    });
    ctx.closePath();
    ctx.stroke();
    chartPts.forEach((p) => circle(ctx, p[0], p[1], 2.8, PALETTE.ink));
    ctx.strokeStyle = '#b03a3a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(262, 408, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#b03a3a';
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('IV', 278, 412);
    // brass weight and compass holding the chart's corners
    circle(ctx, 176, 392, 8, PALETTE.brass);
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(322, 404, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(322, 404);
    ctx.lineTo(329, 396);
    ctx.stroke();
    // a small storm lantern at the table's left end
    const lampGlow = ctx.createRadialGradient(156, 402, 4, 156, 402, 58);
    lampGlow.addColorStop(0, 'rgba(255,201,110,0.5)');
    lampGlow.addColorStop(1, 'rgba(255,201,110,0)');
    ctx.fillStyle = lampGlow;
    ctx.fillRect(96, 342, 120, 120);
    ctx.fillStyle = '#2b1d12';
    rr(ctx, 146, 388, 20, 32, 4);
    ctx.fill();
    circle(ctx, 156, 404, 7, PALETTE.candleGlow);
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(156, 386, 8, Math.PI, 0);
    ctx.stroke();
    // telescope
    ctx.save();
    ctx.translate(600, 400);
    ctx.rotate(-0.62);
    ctx.fillStyle = PALETTE.brass;
    rr(ctx, -30, -20, 300, 40, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    rr(ctx, 220, -26, 60, 52, 10);
    ctx.fill();
    rr(ctx, -70, -12, 44, 24, 8);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(600, 410);
    ctx.lineTo(540, 530);
    ctx.moveTo(600, 410);
    ctx.lineTo(660, 530);
    ctx.moveTo(600, 410);
    ctx.lineTo(600, 530);
    ctx.stroke();
    circle(ctx, 600, 408, 16, PALETTE.brassDark);
    // dawn bell in its frame
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(920, 190, 16, 250);
    ctx.fillRect(1044, 190, 16, 250);
    ctx.fillRect(906, 176, 168, 18);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(990, 196);
    ctx.quadraticCurveTo(1036, 230, 1040, 300);
    ctx.lineTo(1050, 330);
    ctx.lineTo(930, 330);
    ctx.lineTo(940, 300);
    ctx.quadraticCurveTo(944, 230, 990, 196);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    ctx.stroke();
    circle(ctx, 990, 344, 11, PALETTE.brassDark);
    if (state.dawn) {
      ctx.strokeStyle = 'rgba(255,215,107,0.8)';
      ctx.lineWidth = 3;
      for (let r = 60; r <= 120; r += 30) {
        ctx.beginPath();
        ctx.arc(990, 290, r + Math.sin(state.time * 3) * 4, -0.6, 0.9);
        ctx.stroke();
      }
    }
    // moonpetal plant
    ctx.fillStyle = '#7a4a3a';
    ctx.beginPath();
    ctx.moveTo(1064, 510);
    ctx.lineTo(1146, 510);
    ctx.lineTo(1136, 556);
    ctx.lineTo(1074, 556);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.leaf;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(1105, 512);
    ctx.quadraticCurveTo(1098, 480, 1105, 458);
    ctx.stroke();
    ctx.fillStyle = PALETTE.leaf;
    ctx.beginPath();
    ctx.ellipse(1084, 486, 20, 9, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(1126, 492, 20, 9, 0.5, 0, Math.PI * 2);
    ctx.fill();
    if (state.flags.petalBloomed) {
      // open and glowing, petals wide around a gold heart
      const glow = ctx.createRadialGradient(1105, 444, 4, 1105, 444, 92);
      glow.addColorStop(0, 'rgba(255,233,168,0.85)');
      glow.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(1006, 346, 200, 200);
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2 + 0.3;
        ctx.fillStyle = i % 2 ? '#e9defc' : PALETTE.petal;
        ctx.beginPath();
        ctx.ellipse(1105 + Math.cos(a) * 27, 444 + Math.sin(a) * 19, 24, 12, a, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(141,123,184,0.7)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      circle(ctx, 1105, 444, 13, PALETTE.petalHeart);
      circle(ctx, 1105, 444, 6, '#fff6dd');
      if (state.flags.hasPetal) {
        // a second bud already opening beside the picked bloom
        ctx.fillStyle = '#c9b3f0';
        ctx.beginPath();
        ctx.ellipse(1132, 470, 10, 15, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (!state.flags.hasPetal) {
      // closed bud: three folded petals, still dreaming
      ctx.fillStyle = '#8d7bb8';
      ctx.beginPath();
      ctx.ellipse(1105, 452, 12, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a68fd0';
      ctx.beginPath();
      ctx.ellipse(1096, 456, 8, 15, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(1114, 456, 8, 15, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(240,235,255,0.65)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(1105, 434);
      ctx.quadraticCurveTo(1101, 452, 1105, 470);
      ctx.stroke();
    }
    // ladder down
    ctx.strokeStyle = PALETTE.woodLight;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(64, 320);
    ctx.lineTo(64, 540);
    ctx.moveTo(108, 320);
    ctx.lineTo(108, 540);
    ctx.stroke();
    ctx.lineWidth = 4;
    for (let y = 356; y < 540; y += 42) {
      ctx.beginPath();
      ctx.moveTo(64, y);
      ctx.lineTo(108, y);
      ctx.stroke();
    }
  }

  function drawAnsel(x, y, scaleF) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scaleF, scaleF);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 44, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // coat, outlined so the silhouette reads at a glance
    ctx.fillStyle = PALETTE.anselCoat;
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.lineTo(-24, -118);
    ctx.quadraticCurveTo(0, -132, 24, -118);
    ctx.lineTo(30, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,14,28,0.85)';
    ctx.lineWidth = 3;
    ctx.stroke();
    // pocket-watch chain across the waistcoat
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-16, -88);
    ctx.quadraticCurveTo(0, -72, 16, -88);
    ctx.stroke();
    circle(ctx, 17, -84, 5, PALETTE.brassBright);
    // arms; the right hand rests on a cane
    ctx.strokeStyle = PALETTE.anselCoat;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(-22, -104);
    ctx.lineTo(-36, -52);
    ctx.moveTo(22, -104);
    ctx.lineTo(34, -58);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(36, -62);
    ctx.lineTo(40, -2);
    ctx.stroke();
    circle(ctx, 35, -64, 5, PALETTE.brassBright);
    // head + beard + spectacles
    circle(ctx, 0, -146, 24, PALETTE.skin);
    ctx.fillStyle = PALETTE.anselBeard;
    ctx.beginPath();
    ctx.moveTo(-20, -138);
    ctx.quadraticCurveTo(0, -96, 20, -138);
    ctx.quadraticCurveTo(10, -128, 0, -130);
    ctx.quadraticCurveTo(-10, -128, -20, -138);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2b2b33';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-9, -148, 7, 0, Math.PI * 2);
    ctx.arc(9, -148, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#3a2c4e';
    rr(ctx, -26, -176, 52, 12, 5);
    ctx.fill();
    ctx.restore();
  }

  function drawMira(state) {
    const m = state.mira;
    const depth = 0.82 + ((m.y - 452) / 140) * 0.3;
    const bob = m.walking ? Math.abs(Math.sin(m.stepPhase)) * 5 : 0;
    ctx.save();
    ctx.translate(m.x, m.y - bob);
    ctx.scale(depth * m.facing, depth);
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 3 + bob, 40, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // legs while walking
    if (m.walking) {
      const swingLeg = Math.sin(m.stepPhase) * 13;
      ctx.strokeStyle = '#5a3d22';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(-6, -34);
      ctx.lineTo(-6 + swingLeg, -2);
      ctx.moveTo(7, -34);
      ctx.lineTo(7 - swingLeg, -2);
      ctx.stroke();
    }
    // dress + apron, outlined for silhouette, with a brass scarf
    ctx.fillStyle = PALETTE.teal;
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.lineTo(-15, -104);
    ctx.quadraticCurveTo(0, -116, 15, -104);
    ctx.lineTo(30, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(6,24,22,0.95)';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    // a lantern-side rim light so Mira's silhouette lifts off the floor
    ctx.strokeStyle = 'rgba(255,214,140,0.75)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(15, -104);
    ctx.lineTo(30, 0);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.moveTo(-13, -110);
    ctx.quadraticCurveTo(0, -100, 13, -110);
    ctx.lineTo(10, -98);
    ctx.quadraticCurveTo(0, -92, -10, -98);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.apron;
    ctx.beginPath();
    ctx.moveTo(-14, -58);
    ctx.lineTo(14, -58);
    ctx.lineTo(19, -4);
    ctx.lineTo(-19, -4);
    ctx.closePath();
    ctx.fill();
    // arms; the front one carries the lantern
    ctx.strokeStyle = PALETTE.tealDark;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(-13, -96);
    ctx.lineTo(-26, -56);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(13, -96);
    ctx.lineTo(30, -62);
    ctx.stroke();
    // lantern glow
    const glow = ctx.createRadialGradient(38, -48, 4, 38, -48, 96);
    glow.addColorStop(0, 'rgba(255,201,110,0.68)');
    glow.addColorStop(1, 'rgba(255,201,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-60, -146, 200, 200);
    ctx.fillStyle = '#2b1d12';
    rr(ctx, 30, -62, 17, 26, 3);
    ctx.fill();
    circle(ctx, 38, -49, 6, PALETTE.candleGlow);
    // head, hair bun, face
    circle(ctx, 0, -128, 21, PALETTE.skin);
    ctx.fillStyle = PALETTE.hair;
    ctx.beginPath();
    ctx.arc(0, -136, 21, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    circle(ctx, -15, -150, 9, PALETTE.hair);
    ctx.fillStyle = PALETTE.ink;
    circle(ctx, 8, -128, 2.4, PALETTE.ink);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(9, -120, 5, 0.2, 1.5);
    ctx.stroke();
    ctx.restore();
  }

  function drawHotspotPlaques(state) {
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
      circle(ctx, h.x + h.w / 2, h.y + h.h / 2, hovered ? 6 : 4, hovered ? PALETTE.hotspotGlow : 'rgba(255,215,107,0.55)');
    }
  }

  function drawDialogue(state) {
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

  function drawVerbGlyph(glyph, x, y, color) {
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

  function drawVerbBar(state) {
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
      drawVerbGlyph(verb.glyph, rect.x + 26, rect.y + 17, active ? PALETTE.brassBright : PALETTE.textMuted);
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

  function drawItemIcon(icon, x, y, state) {
    ctx.save();
    ctx.translate(x, y);
    if (icon === 'key') {
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-8, -8, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.lineTo(14, 14);
      ctx.moveTo(8, 8);
      ctx.lineTo(16, 4);
      ctx.moveTo(12, 12);
      ctx.lineTo(19, 9);
      ctx.stroke();
    } else if (icon === 'gear') {
      gear(ctx, 0, 0, 17, 10, 0.5, PALETTE.brassBright, PALETTE.panel);
    } else if (icon === 'bottle') {
      ctx.fillStyle = '#b8862e';
      rr(ctx, -11, -14, 22, 34, 5);
      ctx.fill();
      ctx.fillRect(-4, -22, 8, 9);
      if (state.flags.bottleFilled) {
        ctx.fillStyle = '#ffe9a8';
        rr(ctx, -8, -6, 16, 22, 3);
        ctx.fill();
      }
      ctx.fillStyle = PALETTE.parchment;
      ctx.fillRect(-7, 2, 14, 10);
    } else if (icon === 'chart') {
      ctx.fillStyle = PALETTE.parchment;
      rr(ctx, -20, -14, 40, 28, 3);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 2;
      ctx.stroke();
      CLOCK_STARS.slice(0, 5).forEach((s, i) => {
        circle(ctx, -12 + i * 6, -6 + (i % 3) * 6, 2.2, PALETTE.ink);
      });
      ctx.strokeStyle = '#b03a3a';
      ctx.beginPath();
      ctx.arc(2, 0, 12, 0, Math.PI * 2);
      ctx.stroke();
    } else if (icon === 'flower') {
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        ctx.fillStyle = PALETTE.petal;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 11, Math.sin(a) * 8, 10, 5.5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      circle(ctx, 0, 0, 6, PALETTE.petalHeart);
      ctx.strokeStyle = PALETTE.leaf;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.lineTo(0, 20);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawInventory(state) {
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
        drawItemIcon(ITEMS[itemId].icon, slot.x + slot.w / 2, slot.y + 26, state);
        ctx.restore();
        ctx.fillStyle = PALETTE.text;
        ctx.font = `600 17px ${FONT_UI}`;
        ctx.textAlign = 'center';
        ctx.fillText(ITEMS[itemId].label, slot.x + slot.w / 2, slot.y + 61);
      } else {
        // an unfilled slot stays quiet: a faint gear watermark, no label
        gear(ctx, slot.x + slot.w / 2, slot.y + slot.h / 2, 15, 10, 0.4, 'rgba(217,164,65,0.10)', '#241c33');
        ctx.strokeStyle = 'rgba(107,82,51,0.35)';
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

  function drawCursor(state) {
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
    drawVerbGlyph(glyph, x + 14, y + 14, PALETTE.brassBright);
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

  function drawChrome(state, muted) {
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

  function draw(state, muted) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0b0e18';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, VIEW.width, VIEW.height);
    ctx.clip();
    if (state.room === ROOM_SHOP) drawShop(state);
    else if (state.room === ROOM_TOWER) drawTower(state);
    else drawRoof(state);
    if (state.room === ROOM_SHOP) drawAnsel(1050, 530, 1.05);
    if (state.room === ROOM_SHOP) drawAnselMemory(state, 1050, 530);
    if (state.room === ROOM_ROOF) drawAnsel(872, 530, 1.0);
    drawMira(state);
    drawHotspotPlaques(state);
    drawDialogue(state);
    drawVerbBar(state);
    drawInventory(state);
    drawChrome(state, muted);
    drawCursor(state);
    ctx.restore();
  }

  return { draw, toLogical, resize };
}
