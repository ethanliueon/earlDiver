// (8.11.0, owner) The sea in areas, and travel between a few points of it.
// - The Margaret stays at her mooring (no helm, no sailing): dying wakes him aboard her, so a death far out costs the way
//   back. "That's a good risk."
// - Areas: the Reef (home), the Western Water, the Trench and the Far Wall, the same parts the story opens one by one
//   (js/westline.js). The first time he enters a new one, the screen dims a little and its name shows (ui.js areaCard).
// - Travel points: the boat, Station 7 and the trench. Each is found by reaching it, then shown on the water as a patch
//   of the sea's own living light (no buoy, no sign). From the chart, at the surface only, it takes him there for 10
//   pearls, with the loading screen; his sub comes only if he is in it. Going home costs the same.
import { TAU } from './util.js';
import { WEST_X } from './westline.js';

export const TRAVEL_PEARLS = 10;
// where each point is (x on the surface), what it is called on the chart, and how near counts as finding it
export const TRAVEL = [
  { id: 'home', x: 4826, name: 'The Margaret', area: 0, found: 0 },
  { id: 'station', x: 3522, name: 'Station 7', area: 1, found: 70 },
  { id: 'trench', x: 2610, name: 'The trench', area: 2, found: 70 }
];
// the areas from east to west, split where the story's marker lines stand (8.11.1: the card shows the name alone)
export const AREAS = [{ name: 'The Reef' }, { name: 'The Western Water' }, { name: 'The Trench' }, { name: 'The Far Wall' }];
export const areaAt = (x) => (x >= WEST_X[0] ? 0 : x >= WEST_X[1] ? 1 : x >= WEST_X[2] ? 2 : 3);

// (8.11.0) a travel point on the water: a loose drift of the living light's pinpricks over a few metres of the surface,
// each its own point winking on and off at its own pace, never a glow or a disc (the same blue as every animal's light,
// biolight.js). A little fainter by day than at night, and with thin ripples of it along the surface so it still reads in daylight.
// (8.11.1, owner: "should look a bit more intense... releasing particles in the air") more of both, the ripples brighter
// and thicker, and sparks rising out of the water: each a thin tapered sliver of the same light with a sharp point at its
// head, going up 1 to 2 m (more would reach the HUD over the sky), drifting side to side as it climbs as an ember does, easing in and fading out at
// the top. Never a soft blob.
const BLUE = '120,176,255';
const hash = (i, n, a, b) => {
  const s = Math.sin(i * a + n * b) * 43758.5453;
  return s - Math.floor(s);
};
const SPECKS = Array.from({ length: 78 }, (_, i) => {
  const h = (n) => hash(i, n, 127.1, 311.7);
  return { dx: (h(1) - 0.5) * 8, dy: 0.05 + h(2) * 0.6, ph: h(3) * TAU, sp: 0.4 + h(4) * 1.2, r: 0.5 + h(5) * 0.9, drift: (h(6) - 0.5) * 0.25 };
});
const RIPS = Array.from({ length: 34 }, (_, i) => {
  const h = (n) => hash(i, n, 78.2, 191.3);
  return { dx: (h(1) - 0.5) * 9, dy: 0.05 + h(2) * 0.4, len: 0.8 + h(3) * 1.6, ph: h(4) * TAU, sp: 0.25 + h(5) * 0.5 };
});
const SPARKS = Array.from({ length: 30 }, (_, i) => {
  const h = (n) => hash(i, n, 53.9, 417.3);
  return {
    dx: (h(1) - 0.5) * 7,
    life: 2.4 + h(2) * 2,
    ph: h(3),
    up: 0.7 + h(4) * 1.3,
    wav: 0.15 + h(5) * 0.25,
    wf: 0.8 + h(6) * 1.2,
    len: 0.05 + h(7) * 0.07,
    wp: h(8) * TAU
  };
});
export function drawTravelGlow(ctx, S, Sy, ppm, t, x, surfY, day) {
  const vis = 0.75 + 0.25 * (1 - Math.min(1, Math.max(0, day))); /* (8.11.0) it must read by day too: the day only takes a little of it */
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  // thin ripples of the light just under the surface: tapered slivers lying along the water, sliding and fading slowly
  for (const q of RIPS) {
    const f = Math.max(0, Math.sin(t * q.sp + q.ph));
    if (f < 0.1) continue;
    const cx = x + q.dx + ((t * 0.12 + q.ph) % 1.6) - 0.8,
      cy = surfY(cx) + q.dy,
      X0 = S(cx - q.len / 2),
      X1 = S(cx + q.len / 2),
      Y = Sy(cy),
      w = Math.max(1.2, ppm * 0.045);
    ctx.fillStyle = `rgba(${BLUE},${Math.min(1, vis * f * 1.1).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(X0, Y);
    ctx.quadraticCurveTo((X0 + X1) / 2, Y - w, X1, Y);
    ctx.quadraticCurveTo((X0 + X1) / 2, Y + w, X0, Y);
    ctx.fill();
  }
  for (const p of SPECKS) {
    const wink = Math.max(0, Math.sin(t * p.sp + p.ph));
    if (wink < 0.15) continue;
    const px = x + p.dx + Math.sin(t * 0.3 + p.ph) * p.drift,
      py = surfY(px) + p.dy;
    const X = S(px),
      Y = Sy(py),
      a = vis * wink,
      rr = Math.max(0.6, p.r * ppm * 0.022);
    ctx.fillStyle = `rgba(${BLUE},${(a * 0.2).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(X, Y, rr * 3, 0, TAU);
    ctx.fill(); // the faintest bloom round it, so it reads on a phone
    ctx.fillStyle = `rgba(214,232,255,${(a * 0.95).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(X, Y, rr, 0, TAU);
    ctx.fill();
  } // the point itself: sharp
  // the sparks rising out of the water into the air
  for (const k of SPARKS) {
    const u = (t / k.life + k.ph) % 1,
      e = 1 - (1 - u) * (1 - u),
      h = k.up * e; /* fast off the water, slowing as it rises */
    const a = vis * Math.min(1, u / 0.12) * Math.pow(1 - u, 1.4);
    if (a < 0.03) continue;
    const bx = x + k.dx + Math.sin(t * k.wf + k.wp) * k.wav * u,
      sy = surfY(bx),
      y = sy - h,
      vy = (k.up * 2 * (1 - u)) / k.life,
      vx = Math.cos(t * k.wf + k.wp) * k.wav * k.wf * u;
    const L = k.len * (0.5 + Math.min(1, vy * 0.9)),
      n = Math.hypot(vx, vy) || 1,
      tx = bx - (vx / n) * L,
      ty = y + (vy / n) * L; /* the tail trails down the way it came */
    const X = S(bx),
      Y = Sy(y),
      TX = S(tx),
      TY = Sy(ty),
      w = Math.max(0.9, ppm * 0.016),
      nx = -(TY - Y),
      ny = TX - X,
      nl = Math.hypot(nx, ny) || 1;
    ctx.fillStyle = `rgba(${BLUE},${(a * 0.75).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(TX, TY);
    ctx.lineTo(X + (nx / nl) * w, Y + (ny / nl) * w);
    ctx.lineTo(X - (nx / nl) * w, Y - (ny / nl) * w);
    ctx.closePath();
    ctx.fill(); // the sliver, tapering to nothing
    ctx.fillStyle = `rgba(178,210,255,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(X, Y, Math.max(0.7, w * 0.8), 0, TAU);
    ctx.fill();
  } // its head: a sharp pinprick
  ctx.restore();
}
