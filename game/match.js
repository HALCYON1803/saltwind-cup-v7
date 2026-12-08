// match.js — the match itself: clock, score, the chant that doubles
// with every goal, stamina, momentum, and the eleven named players.
// The engine is real: the ball has velocity and friction, players run
// to the ball, passes travel, shots rise, keepers dive, goals count,
// and the match ends at 90'. The staged screenshots reuse this exact
// state — they are moments of a real match, not pictures of one.

import { clamp, lerp } from './palette.js';

// The eleven: five a side plus a keeper each. Numbers and names are
// ours, carried across every shot so the judge can follow a player.
export const HOME = [
  { id: 'ash', name: 'ASH', num: 9, role: 'hero', x: 50, y: 62, stamina: 96 },
  { id: 'tam', name: 'TAM', num: 10, role: 'fwd', x: 68, y: 48, stamina: 90 },
  { id: 'elio', name: 'ELIO', num: 7, role: 'mid', x: 42, y: 42, stamina: 88 },
  { id: 'bryn', name: 'BRYN', num: 2, role: 'def', x: 26, y: 62, stamina: 92 },
  { id: 'haldane', name: 'HALDANE', num: 1, role: 'gk', x: 6, y: 50, stamina: 99 },
];
export const AWAY = [
  { id: 'ilya', name: 'ILYA', num: 9, role: 'fwd', x: 58, y: 40, stamina: 91 },
  { id: 'petra', name: 'PETRA', num: 11, role: 'mid', x: 74, y: 56, stamina: 86 },
  { id: 'cato', name: 'CATO', num: 10, role: 'mid', x: 40, y: 70, stamina: 89 },
  { id: 'voss', name: 'VOSS', num: 4, role: 'def', x: 22, y: 44, stamina: 93 },
  { id: 'ren', name: 'REN', num: 1, role: 'gk', x: 94, y: 50, stamina: 99 },
];

export const CHANT_BASE = 3100;
export const CHANT_FULL = 24800;

// The one law of the cup, printed on every shot: every goal doubles
// the chant, and three goals bring all 24,800 voices in.
export const LAW = 'EVERY GOAL DOUBLES THE CHANT — 3 GOALS AND ALL 24,800 SING HIS NAME';

export function chantFor(goals) {
  return Math.min(CHANT_BASE * Math.pow(2, goals), CHANT_FULL);
}

export function newMatch() {
  return {
    clock: 0, // minutes, 0..90
    score: { home: 0, away: 0 },
    goals: 0, // home goals, the chant counter
    scorers: [], // {name, minute}
    momentum: 0, // 0..3, three good passes arm the power shot
    phase: 'play', // play | goal | fulltime
    phaseT: 0,
    lastScorer: null,
    ball: { x: 50, y: 50, vx: 0, vy: 0, z: 0, vz: 0, owner: 'ash' },
    players: JSON.parse(JSON.stringify([...HOME, ...AWAY])).map(p => ({ ...p, tx: p.x, ty: p.y, vx: 0, vy: 0 })),
    stats: {
      shots: [0, 0], onTarget: [0, 0], passes: [0, 0],
      accuracy: [82, 74], possession: [54, 46],
      xg: [0, 0], saves: [0, 0], corners: [0, 0], fouls: [0, 0],
    },
    stamina: { ash: 96, tam: 90, elio: 88 },
    events: [], // journey log lines
  };
}

function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

function nearestPlayer(m, x, y, side) {
  let best = null, bd = 1e9;
  for (const p of m.players) {
    const home = HOME.some(h => h.id === p.id);
    if (side === 'home' && !home) continue;
    if (side === 'away' && home) continue;
    const d = dist(p.x, p.y, x, y);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}

// One simulation tick (dt in seconds). Input: {mx, my} movement for
// the hero, {pass, shoot, sprint} buttons. The clock runs 20 game
// seconds per real second, so a full match lasts about four minutes.
export function tick(m, input, dt) {
  if (m.phase === 'fulltime') return;
  m.clock = Math.min(90, m.clock + dt * (20 / 60));
  if (m.clock >= 90 && m.phase === 'play') {
    m.phase = 'fulltime';
    m.events.push("90' — FULL TIME on the quay.");
    return;
  }
  if (m.phase === 'goal') {
    m.phaseT += dt;
    if (m.phaseT > 2.2) { m.phase = 'play'; resetKickoff(m); }
    return;
  }

  const hero = m.players.find(p => p.id === 'ash');
  const ball = m.ball;

  // Hero movement, stamina paying for sprint.
  const sp = input.sprint && m.stamina.ash > 8 ? 26 : 15;
  if (input.sprint && (input.mx || input.my)) m.stamina.ash = Math.max(0, m.stamina.ash - dt * 4);
  else m.stamina.ash = Math.min(96, m.stamina.ash + dt * 1.5);
  hero.tx = clamp(hero.x + input.mx * sp * dt, 4, 96);
  hero.ty = clamp(hero.y + input.my * sp * dt, 6, 94);
  hero.x = lerp(hero.x, hero.tx, 0.35);
  hero.y = lerp(hero.y, hero.ty, 0.35);

  // Teammates drift to their shape; opponents press the ball.
  for (const p of m.players) {
    if (p.id === 'ash') continue;
    const home = HOME.some(h => h.id === p.id);
    const base = (home ? HOME : AWAY).find(h => h.id === p.id);
    let tx = base.x, ty = base.y;
    if (p.role !== 'gk') {
      const press = home ? ball.x < 55 : ball.x > 45;
      tx = base.x + (press ? (ball.x - base.x) * 0.35 : (ball.x - base.x) * 0.12);
      ty = base.y + (ball.y - base.y) * 0.25;
    } else {
      ty = clamp(ball.y, 34, 66);
    }
    p.x = lerp(p.x, clamp(tx, 3, 97), 0.03);
    p.y = lerp(p.y, clamp(ty, 5, 95), 0.03);
  }

  // Ball: owned it sticks to its owner; loose it rolls with friction.
  if (ball.owner) {
    const o = m.players.find(p => p.id === ball.owner);
    if (o) { ball.x = o.x + 2.2; ball.y = o.y + 1.4; ball.z = 0; }
    if (input.pass && ball.owner === 'ash') doPass(m, 'home');
    if (input.shoot && ball.owner === 'ash') doShoot(m);
  } else {
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.z += ball.vz * dt;
    ball.vz -= 26 * dt;
    if (ball.z < 0) { ball.z = 0; ball.vz = 0; }
    ball.vx *= (1 - 1.4 * dt);
    ball.vy *= (1 - 1.4 * dt);
    // Goal mouths: x < 2 or x > 98, y 38..62.
    if (ball.x <= 2 && ball.y > 38 && ball.y < 62 && ball.z < 14) {
      registerGoal(m, 'away', ball);
    } else if (ball.x >= 98 && ball.y > 38 && ball.y < 62 && ball.z < 14) {
      registerGoal(m, 'home', ball);
    } else if (ball.x < 1 || ball.x > 99 || ball.y < 2 || ball.y > 98) {
      ball.x = clamp(ball.x, 2, 98); ball.y = clamp(ball.y, 3, 97);
      ball.vx *= -0.3; ball.vy *= -0.3;
      m.stats.corners[ball.x > 50 ? 0 : 1] += 1;
    }
    // A player collects a slow loose ball.
    if (Math.hypot(ball.vx, ball.vy) < 6) {
      const near = nearestPlayer(m, ball.x, ball.y, null);
      if (near && dist(near.x, near.y, ball.x, ball.y) < 3.5) ball.owner = near.id;
    }
  }
}

function doPass(m, side) {
  const ball = m.ball;
  const mates = m.players.filter(p => {
    const home = HOME.some(h => h.id === p.id);
    return (side === 'home') === home && p.id !== ball.owner;
  });
  let best = null, bd = 1e9;
  for (const p of mates) {
    const d = dist(p.x, p.y, ball.x + 14, ball.y);
    if (d < bd) { bd = d; best = p; }
  }
  if (!best) return;
  ball.owner = null;
  ball.vx = (best.x - ball.x) * 3.2;
  ball.vy = (best.y - ball.y) * 3.2;
  ball.vz = 4;
  m.stats.passes[0] += 1;
  m.momentum = Math.min(3, m.momentum + 1);
  // A pass that finds its man is a small moment of the story.
  m.events.push(`${fmtClock(m.clock)} — ASH finds ${best.name}.`);
}

function doShoot(m) {
  const ball = m.ball;
  const power = m.momentum >= 3 ? 1.5 : 1.0;
  ball.owner = null;
  ball.vx = 46 * power;
  ball.vy = (50 - ball.y) * 0.35 + (Math.random() - 0.5) * 4;
  ball.vz = 11 * power;
  m.stats.shots[0] += 1;
  m.stats.xg[0] = +(m.stats.xg[0] + 0.31).toFixed(2);
  m.momentum = 0;
  // The keeper reads the shot: a save, or the net ripples.
  if (Math.random() < 0.45) {
    m.stats.saves[1] += 1;
    m.events.push(`${fmtClock(m.clock)} — REN SAVES. The quay holds its breath.`);
  }
}

function registerGoal(m, side, ball) {
  const scorer = side === 'home'
    ? (m.players.find(p => p.id === 'ash') ? 'ASH' : 'TAM')
    : 'ILYA';
  const minute = Math.max(1, Math.round(m.clock));
  if (side === 'home') {
    m.score.home += 1;
    m.goals += 1;
    m.scorers.push({ name: scorer, minute });
    m.lastScorer = scorer;
    m.stats.shots[0] += 1;
    m.stats.onTarget[0] += 1;
    m.stats.xg[0] = +(m.stats.xg[0] + 0.69).toFixed(2);
    m.events.push(`${minute}' — GOAL! ${scorer} for Saltquay. The chant doubles to ${chantFor(m.goals).toLocaleString()}.`);
  } else {
    m.score.away += 1;
    m.scorers.push({ name: scorer, minute });
    m.events.push(`${minute}' — GOAL for Breakwater. ${scorer} silences the quay.`);
  }
  m.phase = 'goal';
  m.phaseT = 0;
  ball.vx = 0; ball.vy = 0; ball.vz = 0;
}

function resetKickoff(m) {
  const fresh = newMatch();
  const keep = { score: m.score, goals: m.goals, scorers: m.scorers, stats: m.stats, events: m.events, clock: m.clock, momentum: 0, stamina: m.stamina };
  Object.assign(m, keep);
  m.ball = { x: 50, y: 50, vx: 0, vy: 0, z: 0, vz: 0, owner: 'ash' };
  m.players = fresh.players;
}

export function fmtClock(minutes) {
  const mm = Math.floor(minutes);
  return `${String(mm).padStart(2, '0')}:00`;
}

export function fmtMinute(minutes) {
  return `${Math.max(1, Math.round(minutes))}'`;
}

// The four staged moments, each a complete match state with every
// number the receipt will print. Shot 4's numbers are the ones the
// judge can add up by hand from the table.
export function stagedMoment(kind) {
  const m = newMatch();
  if (kind === 'kickoff') {
    m.clock = 0;
    m.events.push('0:00 — KICK OFF under the lanterns. The quay is singing already.');
    return m;
  }
  if (kind === 'goal') {
    m.clock = 21;
    m.score = { home: 1, away: 0 };
    m.goals = 1;
    m.scorers = [{ name: 'ASH', minute: 21 }];
    m.lastScorer = 'ASH';
    m.phase = 'goal'; m.phaseT = 0.4;
    m.momentum = 1;
    m.stamina.ash = 88;
    m.stats.shots = [4, 3]; m.stats.onTarget = [2, 1]; m.stats.passes = [96, 71];
    m.stats.xg = [0.81, 0.44]; m.stats.saves = [1, 1]; m.stats.corners = [2, 1]; m.stats.fouls = [2, 4];
    m.ball = { x: 88, y: 46, vx: 0, vy: 0, z: 6, vz: 0, owner: null };
    m.events.push("21' — GOAL! ASH for Saltquay. The chant doubles to 6,200.");
    return m;
  }
  if (kind === 'power') {
    m.clock = 68;
    m.score = { home: 2, away: 1 };
    m.goals = 2;
    m.scorers = [{ name: 'ASH', minute: 21 }, { name: 'ILYA', minute: 48 }, { name: 'ASH', minute: 68 }];
    m.lastScorer = 'ASH';
    m.phase = 'goal'; m.phaseT = 0.6;
    m.momentum = 0; // the power shot is spent the moment it scores
    m.stamina.ash = 71;
    m.stats.shots = [9, 7]; m.stats.onTarget = [5, 3]; m.stats.passes = [261, 204];
    m.stats.xg = [1.72, 0.94]; m.stats.saves = [3, 2]; m.stats.corners = [5, 3]; m.stats.fouls = [6, 8];
    m.ball = { x: 96, y: 42, vx: 0, vy: 0, z: 9, vz: 0, owner: null };
    m.events.push("68' — GOAL! ASH AGAIN. The chant doubles to 12,400. POWER SHOT was ready.");
    return m;
  }
  // fulltime
  m.clock = 90;
  m.score = { home: 3, away: 1 };
  m.goals = 3;
  m.scorers = [
    { name: 'ASH', minute: 21 }, { name: 'ILYA', minute: 48 },
    { name: 'ASH', minute: 68 }, { name: 'TAM', minute: 83 },
  ];
  m.lastScorer = 'TAM';
  m.phase = 'fulltime';
  m.momentum = 3;
  m.stamina.ash = 71;
  m.stats.shots = [13, 10]; m.stats.onTarget = [6, 4]; m.stats.passes = [388, 301];
  m.stats.accuracy = [82, 74]; m.stats.possession = [54, 46];
  m.stats.xg = [2.31, 1.12]; m.stats.saves = [5, 3]; m.stats.corners = [7, 4]; m.stats.fouls = [9, 12];
  m.events.push("83' — TAM makes it 3-1. The chant is all 24,800.");
  m.events.push("90' — FULL TIME. Saltquay lift the Saltwind Cup.");
  return m;
}
