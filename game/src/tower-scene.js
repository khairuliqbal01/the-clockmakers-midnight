// The tower mechanism room: the great escapement with its missing
// gear outlined in dashed gold, Ansel's painted rule — oil first, gear
// second — the moonlight slit and the great dial Mira must set to IV.

import { FONT, LAYOUT, PALETTE, VIEW } from './config.js';
import { romanHour } from './dialogue.js';
import { circle, drawFloor, gear, rr } from './paint-tools.js';

export function drawTower(ctx, state) {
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
  drawFloor(ctx, 460, ['#3a3a48', '#23232e']);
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
  // chalk tallies on the wall: one group of five per festival saved,
  // the last group still unfinished
  ctx.strokeStyle = 'rgba(238,242,250,0.82)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  const tallyGroups = [[322, 252], [322, 292], [356, 252], [356, 292]];
  tallyGroups.forEach(([gx, gy], gi) => {
    const strokes = gi === 3 ? 3 : 4;
    for (let s = 0; s < strokes; s += 1) {
      ctx.beginPath();
      ctx.moveTo(gx + s * 7, gy);
      ctx.lineTo(gx + s * 7 + 1, gy + 24);
      ctx.stroke();
    }
    if (gi < 3) {
      ctx.beginPath();
      ctx.moveTo(gx - 3, gy + 22);
      ctx.lineTo(gx + 25, gy + 3);
      ctx.stroke();
    }
  });
  ctx.lineCap = 'butt';
  ctx.fillStyle = 'rgba(238,242,250,0.55)';
  ctx.fillRect(328, 328, 46, 4);
  // a spare pendulum bob hanging on its wall hook, ready for the
  // next tower that forgets how to tick
  ctx.strokeStyle = 'rgba(201,160,74,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(276, 196);
  ctx.lineTo(276, 282);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(276, 192, 7, Math.PI, 0);
  ctx.stroke();
  circle(ctx, 276, 300, 17, PALETTE.brass);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(276, 300, 17, 0, Math.PI * 2);
  ctx.stroke();
  circle(ctx, 276, 300, 5, PALETTE.brassDark);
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
