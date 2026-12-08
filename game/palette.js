// palette.js — the dusk-harbour palette, a seeded dice, and the tiny
// helpers every other drawing file shares. Nothing here draws a thing:
// it only names colours and hands out deterministic random numbers, so a
// staged screenshot renders the same speckle, the same crowd, every run.

export const W = 1280;
export const H = 800;

// The sky at dusk over the quay: indigo overhead, violet, then a low
// band of ember orange and gold where the sun sits. Every surface in the
// game is lit from this sky, so the same five stops return everywhere.
export const SKY = {
  top: '#1c1740',
  high: '#4a2a63',
  mid: '#a03d55',
  low: '#e86a2e',
  horizon: '#f7b733',
  sunCore: '#fff3c4',
  sunDisc: '#ffd34d',
  haze: 'rgba(247, 183, 51, 0.28)',
};

// The pitch under that light: two greens, one sunlit, one in the long
// shadow of the west stand, plus the wear the game leaves behind.
export const PITCH = {
  sun: '#5da24a',
  shade: '#4a8a3e',
  line: 'rgba(255, 255, 240, 0.92)',
  lineScuff: 'rgba(255, 255, 240, 0.45)',
  wear: 'rgba(122, 84, 32, 0.20)',
  mowA: 'rgba(255, 255, 255, 0.05)',
  mowB: 'rgba(0, 0, 0, 0.06)',
};

// The two teams. Saltquay plays in sun-gold, Breakwater in deep teal;
// the keeper wears ember red so the dive reads at a glance.
export const TEAM = {
  home: { shirt: '#f5b81e', shirtDark: '#c78d10', shorts: '#24344d', socks: '#24344d', skin: '#f2c09a', name: 'SALTQUAY', abbr: 'SAL', trim: '#7a5b00' },
  away: { shirt: '#2e7f86', shirtDark: '#1f5a60', shorts: '#e8e4d8', socks: '#e8e4d8', skin: '#8a5a3b', name: 'BREAKWATER', abbr: 'BRK', trim: '#0f3a3e' },
  keeper: { shirt: '#e2483a', shirtDark: '#a92c22', shorts: '#1d1d24', socks: '#1d1d24', skin: '#f2c09a', name: 'REN', abbr: 'REN', trim: '#6e130c' },
};

export const CROWD = [
  '#f2e6c9', '#e2483a', '#f5b81e', '#2e7f86', '#e8e4d8', '#7a4a8a',
  '#3a6ea5', '#d97b2e', '#c9d6df', '#8a5a3b', '#f2c09a', '#5da24a',
];

// Deterministic dice: the same seed draws the same crowd, the same
// grain, the same confetti — staged shots are reproducible, not lucky.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function lerp(a, b, t) { return a + (b - a) * t; }
export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

// A soft radial glow: colour at the centre fading to nothing at r.
export function glow(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// Darken the frame edges so the eye stays on the pitch.
export function vignette(ctx, w, h, strength) {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(10, 6, 24, ${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

// Fine grain over a rectangle: hundreds of 1px speckles, half light,
// half dark, at a whisper of alpha. This is what stops a flat fill
// reading as a flat fill.
export function grain(ctx, x, y, w, h, seed, alpha) {
  const rnd = mulberry32(seed);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const n = Math.floor((w * h) / 900);
  for (let i = 0; i < n; i++) {
    const px = x + rnd() * w;
    const py = y + rnd() * h;
    ctx.fillStyle = rnd() > 0.5
      ? `rgba(255,255,255,${alpha * rnd()})`
      : `rgba(0,0,0,${alpha * rnd()})`;
    ctx.fillRect(px, py, 1.4, 1.4);
  }
  ctx.restore();
}
