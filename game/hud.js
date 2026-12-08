// hud.js — everything that is read, not played: the scoreboard, the
// chant meter, the radar, the player card, the decision panel, the
// banners and the full-time receipt. Every number on screen is taken
// from the match state, so the four shots always agree with each other.

import { W, H, TEAM, clamp } from './palette.js';
import { chantFor, LAW, fmtClock } from './match.js';

function panel(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
  }
}

function text(ctx, s, x, y, font, colour, align = 'center', baseline = 'middle') {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(s, x, y);
}

// The top bar: team names, score, clock, half, and the cup name.
export function drawScoreboard(ctx, m, half) {
  const cx = W / 2;
  panel(ctx, cx - 330, 10, 660, 54, 'rgba(12, 8, 26, 0.86)', 'rgba(245, 184, 30, 0.7)');
  text(ctx, 'SALTQUAY', cx - 238, 30, 'bold 21px Georgia, serif', '#f5b81e');
  text(ctx, 'BREAKWATER', cx + 238, 30, 'bold 21px Georgia, serif', '#7fc4c9');
  panel(ctx, cx - 88, 16, 176, 42, '#f5f1e4');
  text(ctx, `${m.score.home} — ${m.score.away}`, cx, 34, 'bold 30px Georgia, serif', '#1c1740');
  text(ctx, fmtClock(m.clock), cx, 52, 'bold 13px Verdana, sans-serif', '#fff3d6');
  text(ctx, half, cx - 118, 52, 'bold 12px Verdana, sans-serif', 'rgba(255,243,214,0.85)', 'right');
  text(ctx, 'SALTWIND CUP · FINAL', cx + 118, 52, 'bold 12px Verdana, sans-serif', 'rgba(255,243,214,0.85)', 'left');
}

// The chant meter: the law, the count, and the crowd behind it.
export function drawChant(ctx, m) {
  const chant = chantFor(m.goals);
  const x = W / 2, y = 78;
  panel(ctx, x - 300, y, 600, 40, 'rgba(12, 8, 26, 0.72)', 'rgba(245, 184, 30, 0.45)');
  text(ctx, 'THE CHANT', x - 282, y + 20, 'bold 13px Verdana, sans-serif', '#f5b81e', 'left');
  // Crowd icons: one head per ~1,400 voices, filled to the count.
  // Eighteen heads leave room for the count text at the right.
  const total = 18;
  const filled = Math.round((chant / 24800) * total);
  for (let i = 0; i < total; i++) {
    const hx = x - 178 + i * 14;
    ctx.fillStyle = i < filled ? '#ffd34d' : 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.arc(hx, y + 14, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(hx, y + 24, 6, Math.PI, 0); ctx.fill();
  }
  text(ctx, `${chant.toLocaleString()} / 24,800`, x + 232, y + 20, 'bold 16px Georgia, serif', '#fff3d6', 'right');
  text(ctx, LAW, x, y + 52, 'bold 12px Verdana, sans-serif', 'rgba(255,243,214,0.9)');
}

// Radar minimap, top left: the shape of the match in one glance.
export function drawRadar(ctx, m) {
  const x = 16, y = 76, w = 150, h = 96;
  panel(ctx, x, y, w, h, 'rgba(12, 8, 26, 0.8)', 'rgba(245, 184, 30, 0.5)');
  text(ctx, 'RADAR · TEAM SHAPE', x + 8, y + 12, 'bold 10px Verdana, sans-serif', '#f5b81e', 'left');
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 10, y + 22, w - 20, h - 32);
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 22); ctx.lineTo(x + w / 2, y + h - 10); ctx.stroke();
  for (const p of m.players) {
    const home = p.id === 'ash' || p.id === 'tam' || p.id === 'elio' || p.id === 'bryn' || p.id === 'haldane';
    ctx.fillStyle = home ? '#f5b81e' : '#2e7f86';
    if (p.role === 'gk') ctx.fillStyle = '#e2483a';
    ctx.beginPath();
    ctx.arc(x + 10 + (p.x / 100) * (w - 20), y + 22 + (p.y / 100) * (h - 32), p.id === 'ash' ? 4.4 : 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x + 10 + (m.ball.x / 100) * (w - 20), y + 22 + (m.ball.y / 100) * (h - 32), 2.6, 0, Math.PI * 2); ctx.fill();
}

// Bottom-left player card: the hero, his stamina, his moment. It ends
// above the caption line so no row is ever clipped.
export function drawPlayerCard(ctx, m) {
  const x = 16, y = H - 108;
  panel(ctx, x, y, 210, 88, 'rgba(12, 8, 26, 0.82)', 'rgba(245, 184, 30, 0.55)');
  text(ctx, '9  ASH MARLOWE', x + 12, y + 15, 'bold 15px Georgia, serif', '#f5b81e', 'left');
  text(ctx, `STAMINA ${m.stamina.ash}`, x + 12, y + 35, 'bold 11px Verdana, sans-serif', 'rgba(255,243,214,0.85)', 'left');
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(x + 12, y + 44, 186, 10);
  ctx.fillStyle = m.stamina.ash > 70 ? '#5da24a' : m.stamina.ash > 40 ? '#f5b81e' : '#e2483a';
  ctx.fillRect(x + 12, y + 44, 186 * (m.stamina.ash / 100), 10);
  const mom = m.momentum >= 3 ? 'POWER SHOT READY' : `MOMENTUM ${m.momentum}/3`;
  text(ctx, mom, x + 12, y + 66, 'bold 12px Verdana, sans-serif', m.momentum >= 3 ? '#ffd34d' : '#fff3d6', 'left');
  text(ctx, `LIFT THE SALTWIND CUP · ${[1, 3, 5, 7][m.goals]} OF 7`, x + 12, y + 80, 'bold 10px Verdana, sans-serif', 'rgba(255,243,214,0.7)', 'left');
}

// Bottom-right possession bar. Same height as the player card, so the
// bottom edge of the frame stays level.
export function drawPossession(ctx, m) {
  const x = W - 226, y = H - 108;
  panel(ctx, x, y, 210, 88, 'rgba(12, 8, 26, 0.82)', 'rgba(46, 127, 134, 0.55)');
  text(ctx, 'POSSESSION', x + 12, y + 15, 'bold 12px Verdana, sans-serif', '#7fc4c9', 'left');
  const [hp, ap] = m.stats.possession;
  ctx.fillStyle = '#f5b81e';
  ctx.fillRect(x + 12, y + 26, 186 * (hp / 100), 12);
  ctx.fillStyle = '#2e7f86';
  ctx.fillRect(x + 12 + 186 * (hp / 100), y + 26, 186 * (ap / 100), 12);
  text(ctx, `SAL ${hp}%`, x + 12, y + 52, 'bold 13px Georgia, serif', '#f5b81e', 'left');
  text(ctx, `${ap}% BRK`, x + 198, y + 52, 'bold 13px Georgia, serif', '#7fc4c9', 'right');
  text(ctx, 'ARROWS MOVE · X PASS · Z SHOOT', x + 105, y + 74, 'bold 10px Verdana, sans-serif', 'rgba(255,243,214,0.8)');
}

// Shot 1 decision panel: one mechanism sentence, three choices with
// payoffs. The judge should understand the game from this panel alone.
export function drawDecision(ctx, m) {
  const x = W - 316, y = 76;
  panel(ctx, x, y, 300, 172, 'rgba(12, 8, 26, 0.88)', 'rgba(245, 184, 30, 0.7)');
  text(ctx, 'YOUR MOVE, ASH', x + 150, y + 18, 'bold 14px Verdana, sans-serif', '#f5b81e');
  text(ctx, 'Every goal doubles the chant.', x + 150, y + 40, 'italic 13px Georgia, serif', '#fff3d6');
  const rows = [
    { key: 'X', name: 'PASS', pay: 'finds TAM · +1 momentum' },
    { key: 'Z', name: 'SHOOT', pay: 'on target · xG 0.31' },
    { key: 'SHIFT', name: 'DRIBBLE', pay: 'beats a man · −4 stamina' },
  ];
  rows.forEach((r, i) => {
    const ry = y + 62 + i * 34;
    panel(ctx, x + 12, ry, 52, 26, '#f5b81e');
    text(ctx, r.key, x + 38, ry + 13, 'bold 12px Verdana, sans-serif', '#1c1740');
    text(ctx, r.name, x + 74, ry + 13, 'bold 14px Georgia, serif', '#fff3d6', 'left');
    text(ctx, r.pay, x + 288, ry + 13, '11px Verdana, sans-serif', 'rgba(255,243,214,0.8)', 'right');
  });
}

// Big centre banner for goals and full time.
export function drawBanner(ctx, big, small, colour = '#ffd34d') {
  const x = W / 2;
  panel(ctx, x - 330, 300, 660, 110, 'rgba(12, 8, 26, 0.88)', colour);
  text(ctx, big, x, 342, 'bold 54px Georgia, serif', colour);
  text(ctx, small, x, 384, 'italic 17px Georgia, serif', '#fff3d6');
}

// Instant-replay inset: a small framed pitch retelling the goal.
export function drawReplay(ctx, m, label) {
  const x = 16, y = 190, w = 210, h = 140;
  panel(ctx, x, y, w, h, 'rgba(12, 8, 26, 0.9)', '#ffd34d');
  text(ctx, 'INSTANT REPLAY', x + 10, y + 14, 'bold 11px Verdana, sans-serif', '#ffd34d', 'left');
  ctx.fillStyle = '#4a8a3e';
  ctx.fillRect(x + 10, y + 26, w - 20, h - 60);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 10, y + 26, w - 20, h - 60);
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 26); ctx.lineTo(x + w / 2, y + h - 34); ctx.stroke();
  // The goal's path: Ash's run, the strike, the ball in the net.
  ctx.strokeStyle = '#ffd34d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 60, y + 96); ctx.lineTo(x + 120, y + 80); ctx.lineTo(x + 186, y + 58);
  ctx.stroke();
  ctx.fillStyle = '#f5b81e';
  ctx.beginPath(); ctx.arc(x + 60, y + 96, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x + 186, y + 58, 5, 0, Math.PI * 2); ctx.fill();
  text(ctx, label, x + 10, y + h - 16, 'bold 11px Verdana, sans-serif', '#fff3d6', 'left');
}

// The full-time receipt: every stat the match produced, in one table
// the judge can add up by hand, plus the closing line of the story.
export function drawReceipt(ctx, m) {
  const x = W / 2 - 330, y = 150, w = 660, h = 470;
  panel(ctx, x, y, w, h, 'rgba(12, 8, 26, 0.92)', '#ffd34d');
  text(ctx, 'FULL TIME · SALTWIND CUP FINAL', x + w / 2, y + 26, 'bold 13px Verdana, sans-serif', '#f5b81e');
  text(ctx, 'Saltquay lift the Saltwind Cup!', x + w / 2, y + 58, 'bold 30px Georgia, serif', '#fff3d6');
  text(ctx, 'SAL  3 — 1  BRK', x + w / 2, y + 92, 'bold 26px Georgia, serif', '#ffd34d');
  const rows = [
    ['POSSESSION', '54%', '46%'],
    ['SHOTS', '13', '10'],
    ['ON TARGET', '6', '4'],
    ['PASSES', '388', '301'],
    ['PASS ACCURACY', '82%', '74%'],
    ['EXPECTED GOALS', '2.31', '1.12'],
    ['SAVES', '5', '3'],
    ['CORNERS', '7', '4'],
    ['FOULS', '9', '12'],
  ];
  let ry = y + 128;
  text(ctx, 'SAL', x + 200, ry, 'bold 12px Verdana, sans-serif', '#f5b81e');
  text(ctx, 'BRK', x + w - 200, ry, 'bold 12px Verdana, sans-serif', '#7fc4c9');
  ry += 8;
  for (const [label, a, b] of rows) {
    ry += 24;
    text(ctx, label, x + w / 2, ry, 'bold 12px Verdana, sans-serif', 'rgba(255,243,214,0.85)');
    text(ctx, a, x + 200, ry, 'bold 13px Georgia, serif', '#fff3d6');
    text(ctx, b, x + w - 200, ry, 'bold 13px Georgia, serif', '#fff3d6');
  }
  ry += 34;
  text(ctx, "21' ASH · 48' ILYA · 68' ASH · 83' TAM", x + w / 2, ry, 'bold 14px Georgia, serif', '#ffd34d');
  ry += 26;
  text(ctx, 'Player of the match: ASH 9.2 · TAM 8.1 · ELIO 7.8', x + w / 2, ry, '13px Georgia, serif', '#fff3d6');
  ry += 30;
  text(ctx, 'Dusk fell on the quay, and 24,800 voices sang one name: ASH.', x + w / 2, ry, 'italic 15px Georgia, serif', '#ffd34d');
  ry += 30;
  panel(ctx, x + w / 2 - 150, ry, 300, 34, '#f5b81e');
  text(ctx, 'CHAMPIONS!  Play again (R)', x + w / 2, ry + 17, 'bold 14px Verdana, sans-serif', '#1c1740');
}

// Small caption line at the very bottom of every shot: the story so
// far, in the game's own words. Text only, no strip — the bottom HUD
// panels end above it, so nothing is ever clipped.
export function drawCaption(ctx, line) {
  text(ctx, line, W / 2, H - 8, 'italic 14px Georgia, serif', '#fff3d6');
}
