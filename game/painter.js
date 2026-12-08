// painter.js — the world around the ball: dusk sky, harbour, stands,
// pitch and weather. Every function paints one layer of depth, back to
// front, so the frame reads as a place and not as shapes on a colour.
//
// The camera looks across the quay at dusk: sky 0..170, the harbour
// skyline on the horizon, stands 170..300, the pitch 300..660 in a
// shallow perspective, and the near boards and crowd 660..800.

import { W, H, SKY, PITCH, CROWD, TEAM, mulberry32, lerp, glow, grain, vignette } from './palette.js';

// The pitch in perspective. farY is the far touchline, nearY the near
// one; the far edge is shorter, so the eye reads depth. All pitch
// positions are given in pitch units (x 0..100 across, y 0..100 from
// the far touchline to the near one) and mapped through here.
export const GEOM = {
  farY: 302, nearY: 648,
  farLeft: 168, farRight: 1112,
  nearLeft: 58, nearRight: 1222,
};

export function pitchPoint(px, py) {
  const t = Math.pow(py / 100, 1.18);
  const y = lerp(GEOM.farY, GEOM.nearY, t);
  const left = lerp(GEOM.farLeft, GEOM.nearLeft, t);
  const right = lerp(GEOM.farRight, GEOM.nearRight, t);
  const x = lerp(left, right, px / 100);
  const scale = 0.52 + 0.78 * t;
  return { x, y, scale };
}

// --- SKY -----------------------------------------------------------------

export function drawSky(ctx, seed) {
  const g = ctx.createLinearGradient(0, 0, 0, 210);
  g.addColorStop(0.0, SKY.top);
  g.addColorStop(0.32, SKY.high);
  g.addColorStop(0.62, SKY.mid);
  g.addColorStop(0.85, SKY.low);
  g.addColorStop(1.0, SKY.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 212);

  // The low sun, high enough to clear the HUD panels, with three
  // concentric glows so the light feels like it comes from somewhere.
  const sx = 255, sy = 100;
  glow(ctx, sx, sy, 260, 'rgba(255, 190, 80, 0.34)');
  glow(ctx, sx, sy, 150, 'rgba(255, 214, 110, 0.45)');
  glow(ctx, sx, sy, 72, 'rgba(255, 240, 190, 0.55)');
  ctx.fillStyle = SKY.sunDisc;
  ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = SKY.sunCore;
  ctx.beginPath(); ctx.arc(sx - 6, sy - 6, 22, 0, Math.PI * 2); ctx.fill();

  // Thin cloud streaks catching the last light, darker above, lit below.
  const rnd = mulberry32(seed);
  for (let i = 0; i < 9; i++) {
    const cy = 34 + rnd() * 120;
    const cw = 120 + rnd() * 260;
    const cx = rnd() * W;
    ctx.fillStyle = i % 2 ? 'rgba(255, 170, 110, 0.16)' : 'rgba(20, 10, 40, 0.20)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw / 2, 7 + rnd() * 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gulls going home over the quay, a few strokes each.
  ctx.strokeStyle = 'rgba(24, 12, 40, 0.75)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const gx = 620 + rnd() * 560;
    const gy = 46 + rnd() * 90;
    const s = 7 + rnd() * 7;
    ctx.beginPath();
    ctx.moveTo(gx - s, gy);
    ctx.quadraticCurveTo(gx - s / 2, gy - s * 0.7, gx, gy);
    ctx.quadraticCurveTo(gx + s / 2, gy - s * 0.7, gx + s, gy);
    ctx.stroke();
  }

  // Warm haze where the sky meets the stands.
  const hz = ctx.createLinearGradient(0, 150, 0, 215);
  hz.addColorStop(0, 'rgba(247, 183, 51, 0)');
  hz.addColorStop(1, SKY.haze);
  ctx.fillStyle = hz;
  ctx.fillRect(0, 150, W, 65);
}

// --- HARBOUR --------------------------------------------------------------
// Cranes, a ferry and masts in silhouette against the sunset: the world
// the cup is named after, drawn once and reused by every shot.

export function drawHarbour(ctx, seed) {
  const rnd = mulberry32(seed + 7);
  ctx.save();
  ctx.fillStyle = 'rgba(26, 14, 44, 0.92)';
  ctx.strokeStyle = 'rgba(26, 14, 44, 0.92)';
  const base = 208;
  // Dock cranes, left and right of the sun.
  for (const cx of [120, 205, 1010, 1120]) {
    const hgt = 62 + rnd() * 34;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 16, base); ctx.lineTo(cx - 16, base - hgt);
    ctx.moveTo(cx + 16, base); ctx.lineTo(cx + 16, base - hgt);
    ctx.moveTo(cx - 26, base - hgt); ctx.lineTo(cx + 44, base - hgt - 12);
    ctx.moveTo(cx + 44, base - hgt - 12); ctx.lineTo(cx + 44, base - hgt + 8);
    ctx.stroke();
    ctx.fillRect(cx - 30, base - hgt - 6, 8, 8);
  }
  // The evening ferry, low and long, with lit windows.
  ctx.beginPath();
  ctx.moveTo(760, base); ctx.lineTo(760, base - 26);
  ctx.lineTo(800, base - 34); ctx.lineTo(930, base - 34);
  ctx.lineTo(960, base - 22); ctx.lineTo(960, base);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255, 214, 110, 0.9)';
  for (let i = 0; i < 9; i++) ctx.fillRect(772 + i * 19, base - 28, 9, 6);
  // Masts behind the ferry.
  ctx.fillStyle = 'rgba(26, 14, 44, 0.92)';
  for (const mx of [830, 880, 915]) {
    ctx.fillRect(mx, base - 58, 3, 30);
    ctx.beginPath();
    ctx.moveTo(mx, base - 58); ctx.lineTo(mx + 16, base - 46); ctx.lineTo(mx, base - 44);
    ctx.closePath(); ctx.fill();
  }
  // Lamp posts along the quay, already lit.
  for (const lx of [60, 300, 560, 700, 1000, 1200]) {
    ctx.fillStyle = 'rgba(26, 14, 44, 0.95)';
    ctx.fillRect(lx, base - 30, 3, 30);
    glow(ctx, lx + 1, base - 32, 16, 'rgba(255, 200, 90, 0.5)');
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath(); ctx.arc(lx + 1, base - 32, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// --- STANDS ---------------------------------------------------------------
// Three tiers of crowd behind the far touchline: a dark back row, a
// mid row, a lit front row, each a band of hundreds of varied dots with
// a few flags. The crowd is a texture, not a strip of colour.

export function drawStands(ctx, seed, excitement) {
  const rnd = mulberry32(seed + 21);
  const tiers = [
    { y0: 212, y1: 244, n: 260, dark: 0.55 },
    { y0: 244, y1: 272, n: 340, dark: 0.35 },
    { y0: 272, y1: 300, n: 420, dark: 0.15 },
  ];
  for (const t of tiers) {
    ctx.fillStyle = `rgba(18, 12, 34, ${0.55 + t.dark * 0.4})`;
    ctx.fillRect(0, t.y0, W, t.y1 - t.y0);
    for (let i = 0; i < t.n; i++) {
      const x = rnd() * W;
      const y = t.y0 + rnd() * (t.y1 - t.y0);
      const c = CROWD[Math.floor(rnd() * CROWD.length)];
      ctx.globalAlpha = 0.55 + rnd() * 0.45;
      ctx.fillStyle = c;
      const r = 1.6 + rnd() * 2.2;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // A few flags waving in each tier.
    for (let i = 0; i < 5; i++) {
      const fx = rnd() * W;
      const fy = t.y0 + 4 + rnd() * 8;
      ctx.strokeStyle = 'rgba(230, 220, 200, 0.7)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - 12); ctx.stroke();
      ctx.fillStyle = ['#e2483a', '#f5b81e', '#2e7f86'][i % 3];
      ctx.beginPath();
      ctx.moveTo(fx, fy - 12); ctx.lineTo(fx + 13, fy - 9); ctx.lineTo(fx, fy - 6);
      ctx.closePath(); ctx.fill();
    }
    // Railing line under the tier.
    ctx.fillStyle = 'rgba(240, 225, 190, 0.35)';
    ctx.fillRect(0, t.y1 - 2, W, 2);
  }
  // Excitement: raised arms read as lighter dots standing taller.
  if (excitement > 0) {
    for (let i = 0; i < Math.floor(140 * excitement); i++) {
      const x = rnd() * W;
      const y = 272 + rnd() * 26;
      ctx.fillStyle = 'rgba(255, 240, 200, 0.9)';
      ctx.fillRect(x - 1, y - 8, 2, 8);
    }
  }
}

// --- PITCH ----------------------------------------------------------------

export function drawPitch(ctx, seed) {
  const { farY, nearY, farLeft, farRight, nearLeft, nearRight } = GEOM;
  // Grass: sunlit near the sun, shaded under the west stand.
  const g = ctx.createLinearGradient(0, farY, 0, nearY);
  g.addColorStop(0, PITCH.shade);
  g.addColorStop(0.55, PITCH.sun);
  g.addColorStop(1, PITCH.sun);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(farLeft, farY); ctx.lineTo(farRight, farY);
  ctx.lineTo(nearRight, nearY); ctx.lineTo(nearLeft, nearY);
  ctx.closePath(); ctx.fill();

  // Mowing stripes: alternating lightness bands that converge with the
  // perspective, so the grass has direction.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(farLeft, farY); ctx.lineTo(farRight, farY);
  ctx.lineTo(nearRight, nearY); ctx.lineTo(nearLeft, nearY);
  ctx.closePath(); ctx.clip();
  for (let i = 0; i < 10; i++) {
    const t0 = i / 10, t1 = (i + 1) / 10;
    const y0 = lerp(farY, nearY, Math.pow(t0, 1.18));
    const y1 = lerp(farY, nearY, Math.pow(t1, 1.18));
    ctx.fillStyle = i % 2 ? PITCH.mowA : PITCH.mowB;
    ctx.fillRect(0, y0, W, y1 - y0);
  }
  // Wear patches where the game has been played, and grain over all.
  const rnd = mulberry32(seed + 33);
  for (let i = 0; i < 14; i++) {
    const x = 120 + rnd() * 1040;
    const y = farY + 30 + rnd() * (nearY - farY - 60);
    ctx.fillStyle = PITCH.wear;
    ctx.beginPath();
    ctx.ellipse(x, y, 26 + rnd() * 46, 8 + rnd() * 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  grain(ctx, 60, farY, 1160, nearY - farY, seed + 41, 0.10);
  ctx.restore();

  // Chalk lines, scuffed: the white is never a perfect stroke.
  ctx.strokeStyle = PITCH.line;
  ctx.lineWidth = 3;
  const scuff = (x0, y0, x1, y1) => {
    const r = mulberry32(seed + Math.floor(x0 + y0));
    const steps = 26;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = lerp(x0, x1, t) + (r() - 0.5) * 2.4;
      const y = lerp(y0, y1, t) + (r() - 0.5) * 2.4;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };
  ctx.save();
  ctx.globalAlpha = 0.95;
  scuff(farLeft, farY, farRight, farY);
  scuff(nearLeft, nearY, nearRight, nearY);
  scuff(farLeft, farY, nearLeft, nearY);
  scuff(farRight, farY, nearRight, nearY);
  // Halfway line + centre ellipse, both following the perspective.
  const mid = pitchPoint(50, 50);
  const nearMid = pitchPoint(50, 100);
  scuff(pitchPoint(50, 0).x, pitchPoint(50, 0).y, nearMid.x, nearMid.y);
  ctx.beginPath();
  ctx.ellipse(mid.x, mid.y, 118, 34, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mid.x, mid.y, 4, 0, Math.PI * 2);
  ctx.fillStyle = PITCH.line; ctx.fill();
  // Penalty areas at both ends, drawn in the same perspective.
  for (const side of [0, 100]) {
    const a = pitchPoint(side, 22), b = pitchPoint(side, 78);
    const c = pitchPoint(side === 0 ? 16 : 84, 22), d = pitchPoint(side === 0 ? 16 : 84, 78);
    scuff(a.x, a.y, c.x, c.y); scuff(b.x, b.y, d.x, d.y); scuff(c.x, c.y, d.x, d.y);
    const sa = pitchPoint(side, 38), sb = pitchPoint(side, 62);
    const sc = pitchPoint(side === 0 ? 7 : 93, 38), sd = pitchPoint(side === 0 ? 7 : 93, 62);
    scuff(sa.x, sa.y, sc.x, sc.y); scuff(sb.x, sb.y, sd.x, sd.y); scuff(sc.x, sc.y, sd.x, sd.y);
  }
  ctx.restore();
}

// Goals at the two ends: a frame the eye reads at once — two posts,
// a crossbar, and a net going back in perspective. The mouth faces
// the centre of the pitch; the depth lines fall away from the camera.
export function drawGoals(ctx) {
  const drawGoal = (frontX, y, h, depth, flip) => {
    const dir = flip ? -1 : 1;
    const backX = frontX + dir * depth;
    const backY = y - h * 0.16;
    const backH = h * 0.84;
    ctx.save();
    // Net: a translucent quad with a mesh, behind the frame.
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath();
    ctx.moveTo(frontX, y); ctx.lineTo(backX, backY);
    ctx.lineTo(backX, backY + backH); ctx.lineTo(frontX, y + h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.30)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) {
      const t = i / 5;
      ctx.beginPath();
      ctx.moveTo(frontX + dir * depth * t * 0.2, y + h * t * 0.2 - h * 0.16 * t);
      ctx.lineTo(frontX + dir * depth * t * 0.2, y + h - h * t * 0.2 - h * 0.16 * t + h * 0.16);
      ctx.stroke();
    }
    for (let i = 1; i < 4; i++) {
      const t = i / 4;
      ctx.beginPath();
      ctx.moveTo(frontX + dir * depth * t, y - h * 0.16 * t);
      ctx.lineTo(frontX + dir * depth * t, y + h - h * 0.16 * t);
      ctx.stroke();
    }
    // Frame: front post, back post, crossbar, base line.
    ctx.strokeStyle = '#f4f1e4';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(frontX, y); ctx.lineTo(frontX, y + h);
    ctx.moveTo(backX, backY); ctx.lineTo(backX, backY + backH);
    ctx.moveTo(frontX, y); ctx.lineTo(backX, backY);
    ctx.moveTo(frontX, y + h); ctx.lineTo(backX, backY + backH);
    ctx.stroke();
    ctx.restore();
  };
  // Left goal (Breakwater's end) and right goal (Saltquay's end).
  // Each mouth faces the centre; each net falls away from the pitch.
  drawGoal(96, 372, 132, 60, true);
  drawGoal(1184, 372, 132, 60, false);
}

// One light direction: long soft shadows from the low sun, all falling
// the same way (to the right, ~1.5x the figure's height), kept shallow
// so they read as shade, not puddles.
export function drawShadow(ctx, x, y, w, h, strength) {
  ctx.save();
  ctx.fillStyle = `rgba(20, 10, 30, ${strength})`;
  ctx.beginPath();
  ctx.ellipse(x + w * 0.55, y + h * 0.04, w * 0.8, h * 0.10, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Floodlight cones from the top corners for the late shots.
export function drawFloodlights(ctx, on) {
  if (!on) return;
  for (const fx of [70, 1210]) {
    const g = ctx.createLinearGradient(fx, 0, fx + (fx < 640 ? 260 : -260), 420);
    g.addColorStop(0, 'rgba(255, 244, 200, 0.20)');
    g.addColorStop(1, 'rgba(255, 244, 200, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(fx - 26, 0); ctx.lineTo(fx + 26, 0);
    ctx.lineTo(fx + (fx < 640 ? 300 : -300), 430);
    ctx.lineTo(fx + (fx < 640 ? 190 : -190), 430);
    ctx.closePath(); ctx.fill();
    glow(ctx, fx, 6, 42, 'rgba(255, 244, 200, 0.5)');
  }
}

// --- FOREGROUND -----------------------------------------------------------
// Near boards along the bottom edge, then the near crowd in silhouette:
// big dark heads in front of the camera, out of focus, framing the shot.

const SPONSORS = [
  { name: 'SALTWIND BAKERY', bg: '#e2483a', fg: '#fff3d6' },
  { name: 'QUAY FERRY', bg: '#2e7f86', fg: '#e8f6f2' },
  { name: 'GULL ROPEWORKS', bg: '#f5b81e', fg: '#3a2a00' },
  { name: 'TIDE CANDLE CO', bg: '#7a4a8a', fg: '#f2e6f5' },
  { name: 'NORTH PIER TIMBER', bg: '#24344d', fg: '#dfe8f2' },
];

export function drawBoards(ctx) {
  const y = 660;
  const bw = W / 5;
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const s = SPONSORS[i];
    ctx.fillStyle = s.bg;
    ctx.fillRect(i * bw, y, bw, 46);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(i * bw, y + 38, bw, 8);
    ctx.fillStyle = s.fg;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s.name, i * bw + bw / 2, y + 21);
  }
  ctx.restore();
}

export function drawNearCrowd(ctx, seed) {
  const rnd = mulberry32(seed + 55);
  ctx.save();
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W;
    const y = 712 + rnd() * 88;
    const r = 16 + rnd() * 22;
    ctx.fillStyle = `rgba(14, 8, 26, ${0.55 + rnd() * 0.35})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y + r * 1.5, r * 1.15, Math.PI, 0); ctx.fill();
  }
  // A few raised scarves in the foreground crowd.
  for (let i = 0; i < 8; i++) {
    const x = 60 + rnd() * 1160;
    const y = 730 + rnd() * 50;
    ctx.fillStyle = ['#f5b81e', '#e2483a', '#2e7f86'][i % 3];
    ctx.fillRect(x, y - 26, 26, 8);
  }
  ctx.restore();
}

// --- WEATHER ---------------------------------------------------------------

export function drawConfetti(ctx, seed, n) {
  const rnd = mulberry32(seed + 77);
  const cols = ['#f5b81e', '#e2483a', '#2e7f86', '#fff3d6', '#7a4a8a'];
  for (let i = 0; i < n; i++) {
    const x = rnd() * W;
    const y = rnd() * H * 0.7;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rnd() * Math.PI);
    ctx.fillStyle = cols[Math.floor(rnd() * cols.length)];
    ctx.globalAlpha = 0.65 + rnd() * 0.35;
    ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

export function drawRain(ctx, seed, n) {
  const rnd = mulberry32(seed + 91);
  ctx.save();
  ctx.strokeStyle = 'rgba(210, 225, 255, 0.34)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < n; i++) {
    const x = rnd() * W;
    const y = rnd() * H;
    const len = 14 + rnd() * 18;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - 5, y + len);
    ctx.stroke();
  }
  ctx.restore();
}

export function finishFrame(ctx, seed) {
  grain(ctx, 0, 0, W, H, seed + 101, 0.05);
  vignette(ctx, W, H, 0.30);
}
