// Small canvas tools shared by every painter: rounded rectangles,
// circles, gears, wrapped text and the plank floor. Each takes the 2D
// context first so the scene painters stay pure functions of state.

import { LAYOUT, VIEW } from './config.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) ctx.fillStyle = fill;
  ctx.fill();
}

export function gear(ctx, x, y, r, teeth, angle, fill, holeFill) {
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

export function wrapText(ctx, text, maxWidth) {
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

export function drawFloor(ctx, y, colors) {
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
