// The night sky over the observatory roof: a deterministic star field,
// a faint Milky Way band, the crescent moon and the Clock constellation
// whose fourth star — the hand — points at IV once the chart is read.

import { FONT, LAYOUT, PALETTE, VIEW } from './config.js';
import { circle } from './paint-tools.js';

/** Deterministic star field: the same sky on every frame and screenshot. */
export const STARS = (() => {
  const stars = [];
  let seed = 20261207;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 260; i += 1) {
    stars.push({ x: rand() * VIEW.width, y: rand() * 420, r: 0.8 + rand() * 1.8, tw: rand() * 6.28 });
  }
  return stars;
})();

/** The Clock constellation: seven stars, its hand pointing at the fourth. */
export const CLOCK_STARS = [
  { x: 760, y: 90 }, { x: 820, y: 130 }, { x: 860, y: 190 }, { x: 830, y: 260 },
  { x: 760, y: 280 }, { x: 700, y: 230 }, { x: 700, y: 150 },
];

export function drawSky(ctx, state, dawnMix) {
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
  } else {
    // first birds over the rooftops, out before the festival crowds
    ctx.strokeStyle = 'rgba(58,42,60,0.72)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const [bx, by, s] of [[300, 120, 1], [368, 96, 0.8], [880, 110, 1.1], [952, 142, 0.85], [560, 80, 0.7]]) {
      ctx.beginPath();
      ctx.moveTo(bx - 16 * s, by);
      ctx.quadraticCurveTo(bx - 6 * s, by - 9 * s, bx, by);
      ctx.quadraticCurveTo(bx + 6 * s, by - 9 * s, bx + 16 * s, by);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
}

export function drawClockConstellation(ctx, state) {
  ctx.strokeStyle = state.flags.chartRead ? PALETTE.brassBright : 'rgba(200,210,240,0.35)';
  ctx.lineWidth = state.flags.chartRead ? 3.6 : 1.6;
  ctx.beginPath();
  CLOCK_STARS.forEach((s, i) => {
    if (i === 0) ctx.moveTo(s.x, s.y);
    else ctx.lineTo(s.x, s.y);
  });
  ctx.closePath();
  ctx.stroke();
  CLOCK_STARS.forEach((s, i) => {
    const isHand = i === 3;
    circle(ctx, s.x, s.y, isHand && state.flags.chartRead ? 9.5 : 6, isHand && state.flags.chartRead ? PALETTE.brassBright : '#eef2ff');
    if (isHand && state.flags.chartRead) {
      ctx.fillStyle = PALETTE.brassBright;
      ctx.font = `bold 22px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText('IV', s.x + 14, s.y + 6);
    }
  });
  if (state.flags.chartRead) {
    ctx.fillStyle = 'rgba(245,236,215,0.9)';
    ctx.font = `italic 21px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('the Clock constellation', 780, 58);
  }
}
