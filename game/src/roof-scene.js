// The observatory roof: the star chart spread on the chart table with
// the Clock constellation inked and IV circled in red, the telescope,
// the dawn bell, the moonpetal that blooms when the clock runs, and
// the town skyline that lights up at dawn.

import { FONT, PALETTE, VIEW } from './config.js';
import { circle, rr } from './paint-tools.js';
import { drawClockConstellation, drawSky } from './sky.js';

export function drawRoof(ctx, state) {
  drawSky(ctx, state, state.dawn ? 1 : 0);
  if (!state.dawn) drawClockConstellation(ctx, state);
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
  // windows in every rooftop below: a sleeping town at night, and at
  // dawn a hundred small lights answering the bell one by one
  roofs.forEach((x, i) => {
    const top = 470 - (i % 3) * 26;
    if (i % 3 === 1) {
      ctx.fillStyle = state.dawn ? '#4e3d2e' : '#141b2e';
      ctx.fillRect(x + 26, top - 16, 9, 18);
    }
    for (let col = 0; col < 2; col += 1) {
      for (let row = 0; row < 2; row += 1) {
        if ((i + col * 2 + row) % 4 === 3) continue;
        const wx = x + 9 + col * 17;
        const wy = top + 14 + row * 20;
        if (state.dawn) {
          circle(ctx, wx + 4, wy + 5, 9, 'rgba(255,215,107,0.28)');
          ctx.fillStyle = '#ffd76b';
        } else {
          ctx.fillStyle = (i + col + row) % 5 === 0 ? 'rgba(255,215,107,0.30)' : 'rgba(150,168,220,0.20)';
        }
        ctx.fillRect(wx, wy, 8, 11);
      }
    }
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
    // the sun cresting the rooftops, rays fanning over the town
    ctx.fillStyle = 'rgba(255,233,184,0.20)';
    for (const a of [-2.75, -2.35, -1.95, -1.55, -1.15, -0.75, -0.4]) {
      ctx.beginPath();
      ctx.moveTo(640, 472);
      ctx.lineTo(640 + Math.cos(a - 0.07) * 460, 472 + Math.sin(a - 0.07) * 460);
      ctx.lineTo(640 + Math.cos(a + 0.07) * 460, 472 + Math.sin(a + 0.07) * 460);
      ctx.closePath();
      ctx.fill();
    }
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
      ctx.fillStyle = state.dawn ? lanternColors[i % lanternColors.length] : 'rgba(140,150,185,0.85)';
      ctx.beginPath();
      ctx.ellipse(lx, ly, 10, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = state.dawn ? 'rgba(255,246,220,0.5)' : 'rgba(210,220,245,0.55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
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
  chartPts.forEach((p) => circle(ctx, p[0], p[1], 4, PALETTE.ink));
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
    // closed bud: three folded petals, still dreaming, moonlight
    // catching its rim so the flower reads even at contact-sheet size
    const budGlow = ctx.createRadialGradient(1105, 448, 4, 1105, 448, 64);
    budGlow.addColorStop(0, 'rgba(205,190,255,0.42)');
    budGlow.addColorStop(1, 'rgba(205,190,255,0)');
    ctx.fillStyle = budGlow;
    ctx.fillRect(1040, 384, 132, 132);
    ctx.fillStyle = '#8d7bb8';
    ctx.beginPath();
    ctx.ellipse(1105, 448, 19, 31, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a68fd0';
    ctx.beginPath();
    ctx.ellipse(1091, 453, 12, 24, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(1119, 453, 12, 24, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,235,255,0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(1105, 448, 19, 31, 0, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1105, 424);
    ctx.quadraticCurveTo(1100, 448, 1105, 472);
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
