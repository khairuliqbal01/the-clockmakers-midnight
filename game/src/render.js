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
    // case
    ctx.fillStyle = PALETTE.woodDark;
    rr(ctx, x - 110, 92, 220, 360, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 4;
    ctx.stroke();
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
    ctx.restore();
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

  function drawShop(state) {
    const grad = ctx.createLinearGradient(0, 0, 0, LAYOUT.scene.height);
    grad.addColorStop(0, PALETTE.wallShopLight);
    grad.addColorStop(1, PALETTE.wallShop);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.width, LAYOUT.scene.height);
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
    drawFloor(452, ['#4a3220', '#33220f']);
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
    // candle glow on the bench
    const flicker = 0.85 + 0.15 * Math.sin(state.time * 9);
    const glow = ctx.createRadialGradient(430, 350, 8, 430, 350, 190 * flicker);
    glow.addColorStop(0, 'rgba(255,201,110,0.5)');
    glow.addColorStop(1, 'rgba(255,201,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(220, 150, 420, 400);
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(422, 338, 16, 34);
    circle(ctx, 430, 332, 7, PALETTE.candle);
    circle(ctx, 430, 330, 3.5, '#fff3c4');
    drawPendulumClock(state);
    // oil shelf
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(908, 356, 160, 12);
    const bottleColors = ['#7a4a8c', '#3f7a4a', '#8c5a2e', '#31597a'];
    bottleColors.forEach((color, i) => {
      const bx = 922 + i * 36;
      ctx.fillStyle = color;
      rr(ctx, bx, 308, 24, 48, 5);
      ctx.fill();
      ctx.fillRect(bx + 8, 296, 8, 12);
    });
    if (!state.flags.hasBottle) {
      ctx.fillStyle = '#b8862e';
      rr(ctx, 976, 282, 28, 74, 6);
      ctx.fill();
      ctx.fillRect(985, 268, 10, 14);
      ctx.fillStyle = PALETTE.parchment;
      ctx.fillRect(980, 306, 20, 22);
    }
    // stairs up, right edge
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
    if (!state.flags.hasChart) {
      ctx.fillStyle = PALETTE.parchment;
      rr(ctx, 176, 392, 160, 34, 4);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 2;
      ctx.stroke();
      CLOCK_STARS.slice(0, 5).forEach((s, i) => {
        circle(ctx, 200 + i * 28, 406 + (i % 2) * 8, 3, PALETTE.ink);
      });
    }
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
    if (!state.flags.hasPetal) {
      if (state.flags.petalBloomed) {
        const glow = ctx.createRadialGradient(1105, 448, 4, 1105, 448, 66);
        glow.addColorStop(0, 'rgba(255,233,168,0.75)');
        glow.addColorStop(1, 'rgba(255,233,168,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(1030, 374, 150, 150);
        for (let i = 0; i < 6; i += 1) {
          const a = (i / 6) * Math.PI * 2 + 0.4;
          ctx.fillStyle = PALETTE.petal;
          ctx.beginPath();
          ctx.ellipse(1105 + Math.cos(a) * 20, 448 + Math.sin(a) * 14, 17, 9, a, 0, Math.PI * 2);
          ctx.fill();
        }
        circle(ctx, 1105, 448, 10, PALETTE.petalHeart);
      } else {
        ctx.fillStyle = '#8d7bb8';
        ctx.beginPath();
        ctx.ellipse(1105, 452, 12, 20, 0, 0, Math.PI * 2);
        ctx.fill();
      }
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
    // coat
    ctx.fillStyle = PALETTE.anselCoat;
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.lineTo(-24, -118);
    ctx.quadraticCurveTo(0, -132, 24, -118);
    ctx.lineTo(30, 0);
    ctx.closePath();
    ctx.fill();
    // arms
    ctx.strokeStyle = PALETTE.anselCoat;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(-22, -104);
    ctx.lineTo(-36, -52);
    ctx.moveTo(22, -104);
    ctx.lineTo(34, -58);
    ctx.stroke();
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
    // dress + apron
    ctx.fillStyle = PALETTE.teal;
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.lineTo(-15, -104);
    ctx.quadraticCurveTo(0, -116, 15, -104);
    ctx.lineTo(30, 0);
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
    const glow = ctx.createRadialGradient(38, -48, 4, 38, -48, 74);
    glow.addColorStop(0, 'rgba(255,201,110,0.55)');
    glow.addColorStop(1, 'rgba(255,201,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-40, -126, 160, 160);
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
      ctx.font = `600 16px ${FONT_UI}`;
      const labelW = ctx.measureText(h.label).width + 22;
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
      ctx.font = `bold 16px ${FONT_UI}`;
      ctx.textAlign = 'left';
      ctx.fillText(`${current.speaker}:`, 28, band.y + 20);
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = `19px ${FONT}`;
    ctx.textAlign = 'left';
    const lines = wrapText(ctx, current.text, VIEW.width - 230);
    // The speaker's name owns the top row; up to two wrapped lines of
    // speech sit beneath it inside the 68px strip.
    if (lines.length > 1) {
      ctx.fillText(lines[0], 28, band.y + 42);
      ctx.fillText(lines[1], 28, band.y + 62);
    } else {
      ctx.fillText(lines[0], 28, band.y + 50);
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
        drawItemIcon(ITEMS[itemId].icon, slot.x + slot.w / 2, slot.y + 26, state);
        ctx.fillStyle = PALETTE.text;
        ctx.font = `600 16px ${FONT_UI}`;
        ctx.textAlign = 'center';
        ctx.fillText(ITEMS[itemId].label, slot.x + slot.w / 2, slot.y + 60);
      } else {
        ctx.fillStyle = 'rgba(201,185,149,0.35)';
        ctx.font = `14px ${FONT_UI}`;
        ctx.textAlign = 'center';
        ctx.fillText('— empty —', slot.x + slot.w / 2, slot.y + 40);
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
      const lx = Math.max(6, Math.min(VIEW.width - w - 6, x + 24));
      const ly = Math.max(40, y - 34);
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
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 19px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(ROOMS[state.room].name, 28, 37);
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
