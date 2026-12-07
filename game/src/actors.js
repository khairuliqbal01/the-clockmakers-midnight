// Mira and Master Ansel as readable silhouettes: Mira in her teal
// dress with a brass scarf and a lantern whose rim light lifts her off
// the floor, Ansel in his long coat with spectacles, cane and the
// pocket-watch chain across his waistcoat.

import { PALETTE } from './config.js';
import { circle, rr } from './paint-tools.js';

export function drawAnsel(ctx, x, y, scaleF) {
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

export function drawMira(ctx, state) {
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
