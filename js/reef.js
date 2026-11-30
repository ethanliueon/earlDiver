// (7.30.0, owner: "bake them into the seabed ... far, middle and near") The reef's scenery as finished pictures
// (assets/reef, made by tools/bake_reef.cjs from the game's own paintings): pieces of reef laid on the floor at the
// world's fixed places (world.js W.reef), a far ridge behind the play, and a few tall dark shapes close to the screen.
// Nothing here can be caught, tapped or met: it is the sea floor. Pictures load once, the first time the reef is in view.
import { REEF_D } from './world.js';
const IMG = {}; let INDEX = null, asked = false;
const img = (name) => { let e = IMG[name]; if (!e) { e = IMG[name] = { im: new Image(), ok: false, tint: new Map() }; e.im.onload = () => { e.ok = true; }; e.im.src = 'assets/reef/' + name + '.webp?v=' + INDEX.v; } return e.ok ? e : null; };
const ready = () => { if (!asked) { asked = true; fetch('assets/reef/index.json').then((r) => r.json()).then((j) => { INDEX = j; }).catch(() => {}); } return !!INDEX; };
// a picture with the water's colour laid over it (how much: a), kept per depth band
function tinted(e, key, col, a) { let c = e.tint.get(key); if (c) return c; c = document.createElement('canvas'); c.width = e.im.width; c.height = e.im.height; const x = c.getContext('2d'); x.drawImage(e.im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(${col[0] | 0},${col[1] | 0},${col[2] | 0},${a})`; x.fillRect(0, 0, c.width, c.height); e.tint.set(key, c); if (e.tint.size > 6) e.tint.delete(e.tint.keys().next().value); return c; }
export const seen = { near: 0 }; /* how many near pieces the last frame drew (for the test benches) */
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// the pieces on the floor: each stands at its place, turned a little with the slope, its foot melting into the sand
export function drawPieces(ctx, W, S, Sy, ppm, x0, x1, veilFor) { if (!W.reef || !W.reef.length || !ready()) return;
  for (const p of W.reef) { if (p.x < x0 - 6 || p.x > x1 + 6) continue; const k = p.k % INDEX.r.length, m = INDEX.r[k], e = img('r' + k); if (!e) continue;
    const V = veilFor(p.y), c = tinted(e, V.band, V.col, V.a), u = ppm / INDEX.px * p.scale, sl = Math.atan2(W.floorAt(p.x + 2) - W.floorAt(p.x - 2), 4) * 0.8;
    ctx.save(); ctx.translate(S(p.x), Sy(p.y)); ctx.rotate(sl); ctx.scale(p.flip, 1); ctx.drawImage(c, -m.w / 2 * u, -m.gy * u, m.w * u, m.h * u); ctx.restore(); } }

// (7.30.1, owner, with his own lines drawn on a screenshot: "there's a gap ... we are missing the closer one, the third
// layer") **Three grounds, not objects**: a far seabed behind the play, the play's own floor, and a near bank in front
// of it. The far and near grounds are solid land that follows the play floor's own line (the far one a little above it,
// so no water shows between them; the near one always below it, so it only ever covers bare sand and never an animal
// standing on the floor), each with a slow swell of its own that slides by at its layer's pace (far 0.55 of the
// camera's, near 1.45), and with reef standing along its crest.
let farC = null;
const noise = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i) * (1 - u) + hash(i + 1) * u; };
const sstep2 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const inReef = (d) => sstep2(1, 3, d) * (1 - sstep2(REEF_D, REEF_D + 8, d));
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
// one ground: its line across the screen (every 16 px), from the play floor's line moved by off(layer x, depth) metres
function ground(W, cam, ppm, Wpx, par, off) { const pts = []; for (let sx = -16; sx <= Wpx + 16; sx += 16) { const xw = cam.x + (sx - Wpx / 2) / ppm, lx = cam.x + (sx - Wpx / 2) / (ppm * par), d = (W.floorAt(xw - 3) + W.floorAt(xw) + W.floorAt(xw + 3)) / 3; pts.push([sx, d + off(lx, d), d]); } return pts; }
const lineAt = (pts, sx) => { const k = Math.min(pts.length - 2, Math.max(0, Math.floor((sx + 16) / 16))), a = pts[k], b = pts[k + 1], t = (sx - a[0]) / 16; return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
const along = (cam, ppm, Wpx, par, step, fn) => { const half = Wpx / ppm / 2 / par + step, i0 = Math.floor((cam.x - half) / step), i1 = Math.ceil((cam.x + half) / step); for (let i = i0; i <= i1; i++) fn(i, (i + hash(i) * 0.6) * step); };
export function drawFar(ctx, g, cam, S, Sy, ppm, Wpx, veilFor, day, Hpx) { const W = g.world; if (!cam || !ready() || day < 0.15) return; const par = 0.55, dc = W.floorAt(cam.x); if (inReef(dc) < 0.02 && inReef(W.floorAt(cam.x - 12)) < 0.02 && inReef(W.floorAt(cam.x + 12)) < 0.02) return;
  const pts = ground(W, cam, ppm, Wpx, par, (lx, d) => -(0.12 + 0.42 * noise(lx / 11) + 0.14 * noise(lx / 3.7)) * inReef(d)) /* (7.30.2, owner: "the light part is a bit too tall") a low rise just behind the floor's crest */, V = veilFor(Math.max(2, dc)), col = mix3([176, 184, 180], V.col, 0.8);
  const fc = farC || (farC = document.createElement('canvas')); if (fc.width !== Wpx || fc.height !== Hpx) { fc.width = Wpx; fc.height = Hpx; } const main = ctx; ctx = fc.getContext('2d'); ctx.clearRect(0, 0, Wpx, Hpx); /* the far ground whole on its own canvas, then laid in faintly: its land and its reef one tone, no doubled overlap */
  ctx.fillStyle = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`; ctx.beginPath(); ctx.moveTo(-16, Hpx + 4); for (const q of pts) ctx.lineTo(q[0], Sy(q[1])); ctx.lineTo(Wpx + 16, Hpx + 4); ctx.fill();
  along(cam, ppm, Wpx, par, 17, (i, lx) => { const sx = Wpx / 2 + (lx - cam.x) * ppm * par, L = lineAt(pts, sx); if (inReef(L[1]) < 0.5) return; const k = Math.abs(i) % INDEX.f.length, m = INDEX.f[k], e = img('f' + k); if (!e) return; const c = tinted(e, 'f' + V.band, V.col, 0.8), u = ppm / m.px * 0.36; ctx.drawImage(c, sx - m.w / 2 * u, Sy(L[0] + 0.25) - m.gy * u, m.w * u, m.h * u); }); main.globalAlpha = 0.40 * Math.min(1, day * 1.4); main.drawImage(fc, 0, 0); main.globalAlpha = 1; }
// (7.30.2, owner: "the bottom layer doesn't exist yet and looks like a void ... red are layers of coral") The near layer
// is a row of real reef standing on the sand in front of the play floor's crest, not a dark bank: low pieces of the
// baked reef, a little larger and in shade, their feet 0.7-1.2 m below the floor's line and never taller than that drop
// (so they cover sand, never an animal on the floor), passing a little faster than the floor (1.25).
export function drawNear(ctx, g, cam, S, Sy, ppm, Wpx, Hpx, veilFor) { const W = g.world; seen.near = 0; if (!cam || !ready() || g.reefNear === false) return; const par = 1.25, dc = W.floorAt(cam.x); if (inReef(dc) < 0.02 && inReef(W.floorAt(cam.x - 8)) < 0.02 && inReef(W.floorAt(cam.x + 8)) < 0.02) return;
  const pts = ground(W, cam, ppm, Wpx, par, (lx) => 0.7 + 0.5 * noise(lx / 9)), V = veilFor(Math.max(2, dc)), sh = mix3(V.col, [14, 26, 28], 0.6);
  along(cam, ppm, Wpx, par, 4.2, (i, lx) => { if (hash(i * 3.7) < 0.12) return; const sx = Wpx / 2 + (lx - cam.x) * ppm * par, L = lineAt(pts, sx); if (inReef(L[1]) < 0.5) return; const k = Math.floor(hash(i * 1.9) * INDEX.r.length), m = INDEX.r[k], e = img('r' + k); if (!e) return;
    const drop = L[0] - L[1], tall = m.gy / INDEX.px, u = ppm / INDEX.px * Math.min(1.15, (drop + 0.15) / tall), fy = Sy(L[0]); if (fy - m.gy * u > Hpx) return; const c = tinted(e, 'n' + V.band, sh, 0.42); seen.near++; ctx.save(); ctx.translate(sx, fy); if (hash(i * 7.1) < 0.5) ctx.scale(-1, 1); ctx.drawImage(c, -m.w / 2 * u, -m.gy * u, m.w * u, m.h * u); ctx.restore(); }); }
