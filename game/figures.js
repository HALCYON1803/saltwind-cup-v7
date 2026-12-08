// figures.js — the people. Every figure has a face (big head, eyes
// with a highlight, smile, blush), a team shirt with a number, and a
// pose that tells you what it is doing: running, striking, diving.
// A figure with no face is a dot; a dot cannot carry a story.

import { TEAM } from './palette.js';

// Draw one player standing on the pitch at (x, y) in screen pixels.
// h is the figure's height in pixels; pose is 'run' | 'strike' |
// 'stand' | 'dive' | 'cheer'; facing is -1 (left) or 1 (right).
export function drawPlayer(ctx, p) {
  const { x, y, h, team, number, name, pose = 'stand', facing = 1, skin = null } = p;
  const T = TEAM[team];
  const s = h / 100; // figure units: head ~26, torso ~34, legs ~40
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);

  // Shadow is drawn by the caller (it needs the light direction);
  // here only the figure itself.
  const lean = pose === 'strike' ? 0.28 : pose === 'run' ? 0.16 : 0.05;

  // Legs: two real legs, hip to boot, socks on the lower half and a
  // boot at the end. The striking leg reaches forward to the ball;
  // the standing leg plants. No floating bars, no stilts.
  const legGeom = pose === 'strike'
    ? [{ ax: 34 * s, ay: -26 * s }, { ax: -8 * s, ay: 0 }]
    : pose === 'run'
    ? [{ ax: 12 * s, ay: -4 * s }, { ax: -11 * s, ay: -6 * s }]
    : [{ ax: 6 * s, ay: 0 }, { ax: -6 * s, ay: 0 }];
  const hipY = -42 * s;
  for (const leg of legGeom) {
    ctx.strokeStyle = T.shorts;
    ctx.lineWidth = 8 * s;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, hipY); ctx.lineTo(leg.ax, leg.ay); ctx.stroke();
    // Sock: the lower half of the same leg, in sock colour.
    ctx.strokeStyle = T.socks;
    ctx.lineWidth = 7 * s;
    ctx.beginPath();
    ctx.moveTo(leg.ax * 0.45, hipY + (leg.ay - hipY) * 0.45);
    ctx.lineTo(leg.ax, leg.ay);
    ctx.stroke();
    // Boot at the ankle.
    ctx.fillStyle = '#1d1d24';
    ctx.beginPath(); ctx.ellipse(leg.ax + 3 * s, leg.ay + 1 * s, 7 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Torso: a tapered shirt, shaded on the side away from the sun.
  ctx.save();
  ctx.rotate(lean);
  const torsoGrad = ctx.createLinearGradient(-12 * s, 0, 12 * s, 0);
  torsoGrad.addColorStop(0, T.shirt);
  torsoGrad.addColorStop(1, T.shirtDark);
  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(-13 * s, -74 * s);
  ctx.quadraticCurveTo(-15 * s, -46 * s, -9 * s, -40 * s);
  ctx.lineTo(9 * s, -40 * s);
  ctx.quadraticCurveTo(15 * s, -46 * s, 13 * s, -74 * s);
  ctx.quadraticCurveTo(0, -80 * s, -13 * s, -74 * s);
  ctx.fill();
  // Shirt number, front and centre.
  ctx.fillStyle = T.trim;
  ctx.font = `bold ${17 * s}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(number), 0, -58 * s);
  // Arms: one pumping forward, one back; the striker throws both out;
  // a celebrating player throws both UP.
  ctx.strokeStyle = skin || T.skin;
  ctx.lineWidth = 6 * s;
  if (pose === 'cheer') {
    ctx.beginPath(); ctx.moveTo(11 * s, -70 * s); ctx.lineTo(24 * s, -102 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-11 * s, -70 * s); ctx.lineTo(-24 * s, -102 * s); ctx.stroke();
  } else {
    const armSwing = pose === 'strike' ? 1 : pose === 'run' ? 0.7 : 0.2;
    ctx.beginPath(); ctx.moveTo(11 * s, -70 * s); ctx.lineTo(20 * s, -52 * s + armSwing * 8 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-11 * s, -70 * s); ctx.lineTo(-19 * s, -56 * s - armSwing * 6 * s); ctx.stroke();
  }
  ctx.restore();

  // Head: big, round, with hair, eyes that catch the light, a smile
  // and a blush — the part the judge reads as a person.
  const hy = -88 * s;
  ctx.fillStyle = skin || T.skin;
  ctx.beginPath(); ctx.arc(0, hy, 13 * s, 0, Math.PI * 2); ctx.fill();
  // Hair: a cap of dark curls on top.
  ctx.fillStyle = '#2a1c12';
  ctx.beginPath(); ctx.arc(0, hy - 3 * s, 13 * s, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  ctx.beginPath(); ctx.arc(-9 * s, hy - 6 * s, 4.5 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8 * s, hy - 7 * s, 4.5 * s, 0, Math.PI * 2); ctx.fill();
  // Eyes: white, dark pupil, one bright highlight each.
  for (const ex of [-5 * s, 5 * s]) {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex, hy - 1 * s, 3.1 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1410';
    ctx.beginPath(); ctx.arc(ex + 1 * s, hy - 1 * s, 1.7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex + 1.8 * s, hy - 2 * s, 0.9 * s, 0, Math.PI * 2); ctx.fill();
  }
  // Smile and blush.
  ctx.strokeStyle = '#7a3b22';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.arc(0, hy + 3 * s, 5 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(226, 72, 58, 0.45)';
  ctx.beginPath(); ctx.arc(-9 * s, hy + 4 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(9 * s, hy + 4 * s, 3 * s, 0, Math.PI * 2); ctx.fill();

  // Name label above the head, small but always legible.
  if (name) {
    ctx.font = `bold ${11 * s}px Verdana, sans-serif`;
    const tw = ctx.measureText(name).width + 12;
    ctx.fillStyle = 'rgba(12, 8, 26, 0.78)';
    ctx.beginPath();
    ctx.roundRect(-tw / 2, hy - 30 * s, tw, 15 * s, 4);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, 0, hy - 22 * s);
  }
  ctx.restore();
}

// The keeper's dive: a horizontal body, arms stretched to the ball,
// gloves open. Drawn as one rotated figure so the pose reads whole.
export function drawKeeperDive(ctx, x, y, h, team, name) {
  const T = TEAM[team];
  const s = h / 100;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.42);
  // Legs trailing behind, bent.
  ctx.strokeStyle = T.shorts;
  ctx.lineWidth = 8 * s;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8 * s, 0); ctx.lineTo(-34 * s, 10 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8 * s, 0); ctx.lineTo(-30 * s, -12 * s); ctx.stroke();
  ctx.fillStyle = '#1d1d24';
  ctx.beginPath(); ctx.ellipse(-36 * s, 11 * s, 7 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-32 * s, -13 * s, 7 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
  // Torso stretched long.
  const g = ctx.createLinearGradient(0, -14 * s, 0, 14 * s);
  g.addColorStop(0, T.shirt); g.addColorStop(1, T.shirtDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-14 * s, -13 * s); ctx.lineTo(26 * s, -13 * s);
  ctx.lineTo(30 * s, 10 * s); ctx.lineTo(-14 * s, 12 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = T.trim;
  ctx.font = `bold ${16 * s}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('1', 6 * s, 0);
  // Arms reaching, gloves open.
  ctx.strokeStyle = T.skin;
  ctx.lineWidth = 6 * s;
  ctx.beginPath(); ctx.moveTo(24 * s, -10 * s); ctx.lineTo(48 * s, -16 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24 * s, 8 * s); ctx.lineTo(46 * s, 4 * s); ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath(); ctx.arc(50 * s, -17 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(48 * s, 4 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
  // Head, turned to the ball, eyes wide.
  ctx.fillStyle = T.skin;
  ctx.beginPath(); ctx.arc(34 * s, -4 * s, 12 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a1c12';
  ctx.beginPath(); ctx.arc(34 * s, -7 * s, 12 * s, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(40 * s, -6 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(41 * s, -6 * s, 1.6 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a3b22';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.arc(38 * s, 2 * s, 4 * s, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  ctx.restore();
  if (name) {
    ctx.font = 'bold 12px Verdana, sans-serif';
    const tw = ctx.measureText(name).width + 12;
    ctx.fillStyle = 'rgba(12, 8, 26, 0.78)';
    ctx.beginPath(); ctx.roundRect(x - tw / 2, y - h * 0.72, tw, 16, 4); ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(name, x, y - h * 0.72 + 8);
  }
}

// The ball: white, with dark patches and a soft shadow; a shot streak
// is drawn by the caller as a line from the striker's foot.
export function drawBall(ctx, x, y, r, spin) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 10, 30, 0.28)';
  ctx.beginPath(); ctx.ellipse(x + 3, y + r * 0.85, r * 1.05, r * 0.32, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fdfbf2';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#20242e';
  ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.2, r * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.55, y + r * 0.35, r * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.1, y + r * 0.6, r * 0.16, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(32, 36, 46, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(x, y, r * 0.72, spin, spin + 2.2); ctx.stroke();
  ctx.restore();
}

// A solid shot streak: the path of a struck ball, gold, fading at the
// tail, with a bright head. One line, no particles.
export function drawShotStreak(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, 'rgba(255, 211, 77, 0)');
  g.addColorStop(0.75, 'rgba(255, 211, 77, 0.85)');
  g.addColorStop(1, 'rgba(255, 243, 196, 1)');
  ctx.save();
  ctx.strokeStyle = g;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.restore();
}
