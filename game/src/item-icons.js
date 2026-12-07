// The five inventory icons — brass key, spare gear, oil bottle, star
// chart and moonpetal — drawn at any size for the inventory strip and
// for the ticked icons inside Ansel's memory bubble.

import { PALETTE } from './config.js';
import { circle, gear, rr } from './paint-tools.js';
import { CLOCK_STARS } from './sky.js';

export function drawItemIcon(ctx, icon, x, y, state) {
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
