// (8.11.0, owner) The sea in areas, and travel between a few points of it.
// - The Margaret stays at her mooring (no helm, no sailing): dying wakes him aboard her, so a death far out costs the way
//   back. "That's a good risk."
// - Areas: the Reef (home), the Western Water, the Trench and the Far Wall, the same parts the story opens one by one
//   (js/westline.js). The first time he enters a new one, the screen dims a little and its card shows (ui.js areaCard).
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
  { id: 'trench', x: 2610, name: 'The trench', area: 2, found: 70 },
];
// the areas from east to west, split where the story's marker lines stand; the card's figure line says what is there
export const AREAS = [
  { name: 'The Reef', line: '' },
  { name: 'The Western Water', line: 'Station 7  ·  Dave’s Haul  ·  to 3,000 m' },
  { name: 'The Trench', line: 'To 4,900 m' },
  { name: 'The Far Wall', line: 'The Old One’s cave' },
];
export const areaAt = (x) => (x >= WEST_X[0] ? 0 : x >= WEST_X[1] ? 1 : x >= WEST_X[2] ? 2 : 3);

// (8.11.0) a travel point on the water: a loose drift of the living light's pinpricks over a few metres of the surface,
// each its own point winking on and off at its own pace, never a glow or a disc (the same blue as every animal's light,
// biolight.js). A little fainter by day than at night, and with thin ripples of it along the surface so it still reads in daylight.
const BLUE = '120,176,255';
const SPECKS = Array.from({ length: 46 }, (_, i) => { const h = (n) => { const s = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return s - Math.floor(s); };
  return { dx: (h(1) - 0.5) * 7, dy: 0.05 + h(2) * 0.55, ph: h(3) * TAU, sp: 0.4 + h(4) * 1.2, r: 0.5 + h(5) * 0.9, drift: (h(6) - 0.5) * 0.25 }; });
const RIPS = Array.from({ length: 22 }, (_, i) => { const h = (n) => { const s = Math.sin(i * 78.2 + n * 191.3) * 24634.6345; return s - Math.floor(s); };
  return { dx: (h(1) - 0.5) * 8, dy: 0.06 + h(2) * 0.4, len: 0.8 + h(3) * 1.5, ph: h(4) * TAU, sp: 0.25 + h(5) * 0.5 }; });
export function drawTravelGlow(ctx, S, Sy, ppm, t, x, surfY, day) {
  const vis = 0.7 + 0.3 * (1 - Math.min(1, Math.max(0, day)));   /* (8.11.0) it must read by day too: the day only takes a little of it */
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // thin ripples of the light just under the surface: tapered slivers lying along the water, sliding and fading slowly
  for (const q of RIPS) { const f = Math.max(0, Math.sin(t * q.sp + q.ph)); if (f < 0.1) continue; const cx = x + q.dx + ((t * 0.12 + q.ph) % 1.6) - 0.8, cy = surfY(cx) + q.dy, X0 = S(cx - q.len / 2), X1 = S(cx + q.len / 2), Y = Sy(cy), w = Math.max(1, ppm * 0.03);
    ctx.fillStyle = `rgba(${BLUE},${(vis * f * 0.85).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(X0, Y); ctx.quadraticCurveTo((X0 + X1) / 2, Y - w, X1, Y); ctx.quadraticCurveTo((X0 + X1) / 2, Y + w, X0, Y); ctx.fill(); }
  for (const p of SPECKS) { const wink = Math.max(0, Math.sin(t * p.sp + p.ph)); if (wink < 0.15) continue; const px = x + p.dx + Math.sin(t * 0.3 + p.ph) * p.drift, py = surfY(px) + p.dy;
    const X = S(px), Y = Sy(py), a = vis * wink, rr = Math.max(0.6, p.r * ppm * 0.02);
    ctx.fillStyle = `rgba(${BLUE},${(a * 0.18).toFixed(3)})`; ctx.beginPath(); ctx.arc(X, Y, rr * 3.2, 0, TAU); ctx.fill();   // the faintest bloom round it, so it reads on a phone
    ctx.fillStyle = `rgba(214,232,255,${(a * 0.95).toFixed(3)})`; ctx.beginPath(); ctx.arc(X, Y, rr, 0, TAU); ctx.fill(); }   // the point itself: sharp
  ctx.restore();
}
