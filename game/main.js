// main.js — boots the game. With ?shot=kickoff|goal|power|full it
// renders one staged moment, once, deterministically, for the
// screenshots. Without it, it runs the live match: arrows/WASD move
// Ash, X passes, Z shoots, Shift dribbles, R restarts after full time.

import { W, H } from './palette.js';
import { newMatch, tick, fmtClock } from './match.js';
import { SHOTS } from './shots.js';
import { pitchPoint, drawSky, drawHarbour, drawStands, drawPitch, drawGoals, drawShadow, drawFloodlights, drawBoards, drawNearCrowd, drawConfetti, drawRain, finishFrame } from './painter.js';
import { drawPlayer, drawKeeperDive, drawBall, drawShotStreak } from './figures.js';
import { drawScoreboard, drawChant, drawRadar, drawPlayerCard, drawPossession, drawCaption } from './hud.js';
import { HOME } from './match.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

// --- STAGED SHOTS ----------------------------------------------------------
if (shot && SHOTS[shot]) {
  document.title = 'Saltwind Cup — ' + shot;
  SHOTS[shot](ctx);
  document.body.dataset.shot = shot;
  document.body.dataset.ready = '1';
} else {
  // --- LIVE MATCH ----------------------------------------------------------
  let m = newMatch();
  const keys = {};
  let last = performance.now();
  let shotFlash = 0;

  addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    if (e.key === 'r' || e.key === 'R') m = newMatch();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault();
  });
  addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  function readInput() {
    const mx = (keys['arrowright'] || keys['d'] ? 1 : 0) - (keys['arrowleft'] || keys['a'] ? 1 : 0);
    const my = (keys['arrowdown'] || keys['s'] ? 1 : 0) - (keys['arrowup'] || keys['w'] ? 1 : 0);
    const pass = !!keys['x'];
    const shoot = !!keys['z'];
    const sprint = !!(keys['shift']);
    if (pass) keys['x'] = false;
    if (shoot) keys['z'] = false;
    return { mx, my, pass, shoot, sprint };
  }

  function drawLive() {
    const seed = 11;
    const excite = m.phase === 'goal' ? 1 : 0.4;
    drawSky(ctx, seed);
    drawHarbour(ctx, seed);
    drawStands(ctx, seed, excite);
    drawPitch(ctx, seed);
    drawGoals(ctx);
    drawFloodlights(ctx, m.clock > 45);
    // Outfield players, back to front by pitch depth.
    const order = [...m.players].sort((a, b) => a.y - b.y);
    for (const p of order) {
      const home = !!HOME.find(h => h.id === p.id);
      const pos = pitchPoint(p.x, p.y);
      const h = (p.role === 'gk' ? 66 : 62) * pos.scale;
      drawShadow(ctx, pos.x, pos.y, h * 0.42, h, 0.3);
      if (p.role === 'gk') {
        drawPlayer(ctx, { x: pos.x, y: pos.y, h, team: 'keeper', number: 1, name: p.name, pose: 'stand', facing: home ? 1 : -1, skin: home ? '#f2c09a' : '#8a5a3b' });
      } else {
        drawPlayer(ctx, { x: pos.x, y: pos.y, h, team: home ? 'home' : 'away', number: p.num, name: p.name, pose: p.id === 'ash' ? 'run' : 'run', facing: home ? 1 : -1 });
      }
    }
    // Ball with its shadow, riding above the grass by its height.
    const bp = pitchPoint(m.ball.x, m.ball.y);
    const br = 9 * bp.scale + 2;
    drawBall(ctx, bp.x, bp.y - m.ball.z * 2.4, br, performance.now() / 900);
    if (shotFlash > 0) {
      const gp = pitchPoint(97, 46);
      drawShotStreak(ctx, bp.x - 60, bp.y - 40, gp.x, gp.y - 30);
      shotFlash -= 1;
    }
    if (m.phase === 'goal') {
      drawConfetti(ctx, seed, 120);
      ctx.fillStyle = 'rgba(12, 8, 26, 0.55)';
      ctx.fillRect(0, 300, W, 110);
      ctx.fillStyle = '#ffd34d';
      ctx.font = 'bold 54px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('GOAL!', W / 2, 342);
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'italic 17px Georgia, serif';
      ctx.fillText(`${m.lastScorer} scores — the chant doubles to ${(3100 * Math.pow(2, m.goals)).toLocaleString()}`, W / 2, 384);
    }
    if (m.phase === 'fulltime') {
      ctx.fillStyle = 'rgba(12, 8, 26, 0.82)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffd34d';
      ctx.font = 'bold 44px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Saltquay lift the Saltwind Cup!', W / 2, 300);
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.fillText(`SAL ${m.score.home} — ${m.score.away} BRK`, W / 2, 360);
      ctx.font = 'italic 18px Georgia, serif';
      ctx.fillText('Dusk fell on the quay, and 24,800 voices sang one name: ASH.', W / 2, 410);
      ctx.font = '15px Verdana, sans-serif';
      ctx.fillText('Press R to play again', W / 2, 470);
    }
    drawBoards(ctx);
    drawNearCrowd(ctx, seed);
    drawScoreboard(ctx, m, m.clock < 45 ? '1ST HALF' : m.phase === 'fulltime' ? 'FULL TIME' : '2ND HALF');
    drawChant(ctx, m);
    drawRadar(ctx, m);
    drawPlayerCard(ctx, m);
    drawPossession(ctx, m);
    const lastEvent = m.events[m.events.length - 1] || 'Kick off under the lanterns.';
    drawCaption(ctx, lastEvent);
    finishFrame(ctx, seed);
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const input = readInput();
    const before = m.goals;
    tick(m, input, dt);
    if (m.goals > before) shotFlash = 24;
    drawLive();
    requestAnimationFrame(frame);
  }
  document.getElementById('hint').textContent =
    'SALTWIND CUP — Arrows/WASD move Ash · X pass · Z shoot · Shift dribble · R restart. A match lasts 90 minutes; every goal doubles the chant.';
  requestAnimationFrame(frame);
}
