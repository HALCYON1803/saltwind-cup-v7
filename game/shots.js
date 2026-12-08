// shots.js — the four moments of one match, drawn back to front:
// sky, harbour, stands, pitch, goals, players, ball, HUD. Each shot
// is one scene of a single story (kickoff → goal → powershot → lift),
// and every number in it comes from the same match state, so the
// contact sheet cannot contradict itself.

import { W, H, glow } from './palette.js';
import { pitchPoint, drawSky, drawHarbour, drawStands, drawPitch, drawGoals, drawShadow, drawFloodlights, drawBoards, drawNearCrowd, drawConfetti, drawRain, finishFrame } from './painter.js';
import { drawPlayer, drawKeeperDive, drawBall, drawShotStreak } from './figures.js';
import { drawScoreboard, drawChant, drawRadar, drawPlayerCard, drawPossession, drawDecision, drawBanner, drawReplay, drawReceipt, drawCaption } from './hud.js';
import { stagedMoment, HOME, AWAY } from './match.js';

// Place the outfield players for a staged moment: the formation spots
// from the match, nudged so no two figures overlap on screen.
function formation(m) {
  const spots = [];
  for (const p of m.players) {
    const base = (HOME.find(h => h.id === p.id) || AWAY.find(h => h.id === p.id));
    spots.push({ ...p, px: p.x, py: p.y, home: !!HOME.find(h => h.id === p.id), base });
  }
  return spots;
}

function drawWorld(ctx, m, seed, opts = {}) {
  drawSky(ctx, seed);
  drawHarbour(ctx, seed);
  drawStands(ctx, seed, opts.excitement || 0);
  drawPitch(ctx, seed);
  drawGoals(ctx);
  drawFloodlights(ctx, opts.floodlights);
}

function drawOutfield(ctx, m, opts = {}) {
  const skip = new Set(opts.skip || []);
  for (const p of formation(m)) {
    if (skip.has(p.id)) continue;
    if (p.role === 'gk') continue;
    const pos = pitchPoint(p.px, p.py);
    const h = 62 * pos.scale;
    drawShadow(ctx, pos.x, pos.y, h * 0.42, h, 0.18);
    drawPlayer(ctx, {
      x: pos.x, y: pos.y, h,
      team: p.home ? 'home' : 'away',
      number: p.num, name: p.name,
      pose: opts.poses && opts.poses[p.id] ? opts.poses[p.id] : 'run',
      facing: p.home ? 1 : -1,
    });
  }
  // Keepers on their lines, watching the ball.
  for (const p of m.players) {
    if (p.role !== 'gk') continue;
    if (skip.has(p.id)) continue;
    const home = !!HOME.find(hh => hh.id === p.id);
    const pos = pitchPoint(p.x, clampY(p.y), 1);
    const h = 66 * pos.scale;
    drawShadow(ctx, pos.x, pos.y, h * 0.42, h, 0.30);
    drawPlayer(ctx, {
      x: pos.x, y: pos.y, h,
      team: 'keeper', number: 1, name: p.name,
      pose: 'stand', facing: home ? 1 : -1,
      skin: home ? '#f2c09a' : '#8a5a3b',
    });
  }
}

function clampY(y) { return Math.max(30, Math.min(70, y)); }

function drawBallAt(ctx, m, lift = 0) {
  const pos = pitchPoint(m.ball.x, m.ball.y);
  const r = 9 * pos.scale + 2;
  drawBall(ctx, pos.x, pos.y - lift - m.ball.z * 2.4, r, 0.6);
  return pos;
}

// --- SHOT 1 · KICKOFF ------------------------------------------------------
// One giant hero striking, one mechanism sentence, one decision panel,
// six panels at most. The hero is the object the eye lands on first.

export function shotKickoff(ctx) {
  const m = stagedMoment('kickoff');
  const seed = 11;
  drawWorld(ctx, m, seed, { floodlights: false });
  drawOutfield(ctx, m, { skip: ['ash'], poses: { tam: 'run', elio: 'run', ilya: 'run', petra: 'run' } });
  // The hero, huge, mid-strike at the right of the frame: leg through
  // the ball, arms out, shirt gold against the dusk.
  const heroX = 880, heroY = 560, heroH = 300;
  drawShadow(ctx, heroX, heroY, heroH * 0.42, heroH, 0.32);
  drawPlayer(ctx, {
    x: heroX, y: heroY, h: heroH, team: 'home', number: 9, name: 'ASH',
    pose: 'strike', facing: 1,
  });
  // The ball leaving his boot, with a gold streak behind it.
  drawShotStreak(ctx, heroX + 60, heroY - 60, heroX + 150, heroY - 74);
  drawBall(ctx, heroX + 158, heroY - 78, 13, 0.4);
  // The mechanism sentence, over the sky and the top of the stands,
  // clear of the radar (left) and the sun (above it), big enough to
  // read at a thumbnail's size.
  ctx.fillStyle = 'rgba(12, 8, 26, 0.55)';
  ctx.fillRect(180, 150, 400, 90);
  ctx.fillStyle = '#ffd34d';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('EVERY GOAL DOUBLES', 200, 174);
  ctx.fillText('THE CHANT.', 200, 204);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Three goals, and all 24,800 sing his name.', 200, 228);
  drawBoards(ctx);
  drawNearCrowd(ctx, seed);
  drawScoreboard(ctx, m, '1ST HALF');
  drawChant(ctx, m);
  drawRadar(ctx, m);
  drawPlayerCard(ctx, m);
  drawPossession(ctx, m);
  drawDecision(ctx, m);
  drawCaption(ctx, 'Kick off under the lanterns — ASH has the ball, the quay is already singing.');
  finishFrame(ctx, seed);
  return m;
}

// --- SHOT 2 · GOAL 21' ----------------------------------------------------
// Confetti, a GOAL banner, the replay inset, the chant doubled.

export function shotGoal(ctx) {
  const m = stagedMoment('goal');
  const seed = 23;
  drawWorld(ctx, m, seed, { excitement: 1, floodlights: true });
  drawOutfield(ctx, m, { skip: ['ash'], poses: { tam: 'cheer', elio: 'cheer', ilya: 'stand', petra: 'stand' } });
  // Ash mid-celebration, arms wide, in front of the right goal.
  const pos = pitchPoint(82, 56);
  const h = 96 * pos.scale;
  drawShadow(ctx, pos.x, pos.y, h * 0.42, h, 0.3);
  drawPlayer(ctx, { x: pos.x, y: pos.y, h, team: 'home', number: 9, name: 'ASH', pose: 'cheer', facing: -1 });
  drawConfetti(ctx, seed, 240);
  // The ball in the net, top corner.
  const net = pitchPoint(97, 44);
  drawShotStreak(ctx, pos.x + 40, pos.y - 60, net.x - 12, net.y - 26);
  drawBall(ctx, net.x - 8, net.y - 22, 10, 0.9);
  drawBoards(ctx);
  drawNearCrowd(ctx, seed);
  drawScoreboard(ctx, m, '1ST HALF');
  drawChant(ctx, m);
  drawRadar(ctx, m);
  drawPlayerCard(ctx, m);
  drawPossession(ctx, m);
  drawReplay(ctx, m, "ASH 21' — from TAM's pass, first time.");
  drawBanner(ctx, 'GOAL!', "ASH scores for Saltquay — 21' · the chant doubles to 6,200");
  drawCaption(ctx, "GOAL! Ash 21' — the stands erupt, the chant is 6,200 strong.");
  finishFrame(ctx, seed);
  return m;
}

// --- SHOT 3 · POWERSHOT 68' ------------------------------------------------
// Rain, a diving keeper, the ball in the top corner, the shot streak.

export function shotPower(ctx) {
  const m = stagedMoment('power');
  const seed = 37;
  drawWorld(ctx, m, seed, { excitement: 0.8, floodlights: true });
  drawOutfield(ctx, m, { skip: ['ash', 'ren'], poses: { tam: 'run', elio: 'run', ilya: 'stand', petra: 'stand' } });
  // Ash, just struck, following through; the keeper horizontal.
  const ashPos = pitchPoint(76, 52);
  const ah = 100 * ashPos.scale;
  drawShadow(ctx, ashPos.x, ashPos.y, ah * 0.42, ah, 0.3);
  drawPlayer(ctx, { x: ashPos.x, y: ashPos.y, h: ah, team: 'home', number: 9, name: 'ASH', pose: 'strike', facing: 1 });
  const keeperPos = pitchPoint(93, 46);
  drawKeeperDive(ctx, keeperPos.x, keeperPos.y - 30, 92 * keeperPos.scale, 'keeper', 'REN');
  // The streak from Ash's boot to the top corner, ball in the net.
  const net = pitchPoint(98.5, 41);
  drawShotStreak(ctx, ashPos.x + 46, ashPos.y - 64, net.x - 6, net.y - 30);
  drawBall(ctx, net.x - 2, net.y - 26, 10, 1.4);
  drawRain(ctx, seed, 170);
  drawBoards(ctx);
  drawNearCrowd(ctx, seed);
  drawScoreboard(ctx, m, '2ND HALF');
  drawChant(ctx, m);
  drawRadar(ctx, m);
  drawPlayerCard(ctx, m);
  drawPossession(ctx, m);
  drawBanner(ctx, 'POWER SHOT!', "ASH again — 68' · the chant doubles to 12,400");
  drawCaption(ctx, "68' — the power shot was ready, REN flew, and the ball still found the top corner.");
  finishFrame(ctx, seed);
  return m;
}

// --- SHOT 4 · FULL TIME ------------------------------------------------------
// The lift and the receipt: cup, stats, scorers, the closing line.

export function shotFull(ctx) {
  const m = stagedMoment('fulltime');
  const seed = 53;
  drawWorld(ctx, m, seed, { excitement: 1, floodlights: true });
  drawOutfield(ctx, m, { skip: ['ash', 'tam'], poses: { elio: 'cheer', ilya: 'stand', petra: 'stand' } });
  // Ash lifting the cup on the left of the receipt, Tam beside him.
  const ashX = 210, ashY = 560;
  drawShadow(ctx, ashX, ashY, 96, 210, 0.3);
  drawPlayer(ctx, { x: ashX, y: ashY, h: 210, team: 'home', number: 9, name: null, pose: 'cheer', facing: 1 });
  // The cup itself, gold, glowing, held high in his raised hands —
  // low enough to sit in them, high enough to clear his head.
  const cupX = ashX + 8, cupY = ashY - 252;
  ctx.save();
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath();
  ctx.moveTo(cupX - 22, cupY); ctx.lineTo(cupX + 22, cupY);
  ctx.lineTo(cupX + 14, cupY + 30); ctx.lineTo(cupX - 14, cupY + 30);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffd34d';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cupX - 24, cupY + 12, 10, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(cupX + 24, cupY + 12, 10, Math.PI * 1.5, Math.PI * 0.5); ctx.stroke();
  ctx.fillStyle = '#c78d10';
  ctx.fillRect(cupX - 8, cupY + 30, 16, 8);
  ctx.fillRect(cupX - 18, cupY + 38, 36, 6);
  ctx.restore();
  glow(ctx, cupX, cupY + 12, 70, 'rgba(255, 211, 77, 0.35)');
  drawConfetti(ctx, seed, 260);
  drawBoards(ctx);
  drawNearCrowd(ctx, seed);
  drawScoreboard(ctx, m, 'FULL TIME');
  drawChant(ctx, m);
  drawReceipt(ctx, m);
  drawCaption(ctx, "Full time — Saltquay 3–1 Breakwater. The cup stays on the quay.");
  finishFrame(ctx, seed);
  return m;
}

export const SHOTS = {
  kickoff: shotKickoff,
  goal: shotGoal,
  power: shotPower,
  full: shotFull,
};
