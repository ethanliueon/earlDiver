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
export function drawFar(ctx, g, cam, S, Sy, ppm, Wpx, veilFor, day, Hpx) { const W = g.world; if (!cam || !ready() || day < 0.15) return; const par = 0.4 /* (7.30.3, owner: the far layer less parallax) */, dc = W.floorAt(cam.x); if (inReef(dc) < 0.02 && inReef(W.floorAt(cam.x - 12)) < 0.02 && inReef(W.floorAt(cam.x + 12)) < 0.02) return;
  const pts = ground(W, cam, ppm, Wpx, par, (lx, d) => -(0.3 + 0.75 * noise(lx / 11) + 0.2 * noise(lx / 3.7)) * inReef(d)) /* (7.30.2, owner: "the light part is a bit too tall") a low rise just behind the floor's crest */, V = veilFor(Math.max(2, dc)), col = mix3([176, 184, 180], V.col, 0.8);
  const fc = farC || (farC = document.createElement('canvas')); if (fc.width !== Wpx || fc.height !== Hpx) { fc.width = Wpx; fc.height = Hpx; } const main = ctx; ctx = fc.getContext('2d'); ctx.clearRect(0, 0, Wpx, Hpx); /* the far ground whole on its own canvas, then laid in faintly: its land and its reef one tone, no doubled overlap */
  ctx.fillStyle = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`; ctx.beginPath(); ctx.moveTo(-16, Hpx + 4); for (const q of pts) ctx.lineTo(q[0], Sy(q[1])); ctx.lineTo(Wpx + 16, Hpx + 4); ctx.fill();
  along(cam, ppm, Wpx, par, 17, (i, lx) => { const sx = Wpx / 2 + (lx - cam.x) * ppm * par, L = lineAt(pts, sx); if (inReef(L[1]) < 0.5) return; const k = Math.abs(i) % INDEX.f.length, m = INDEX.f[k], e = img('f' + k); if (!e) return; const c = tinted(e, 'f' + V.band, V.col, 0.8), u = ppm / m.px * 0.36; const N = 26, sw = m.w / N; for (let q = 0; q < N; q++) { const qx = sx + ((q + 0.5) / N - 0.5) * m.w * u, Lq = lineAt(pts, Math.max(-16, Math.min(Wpx + 15, qx))); ctx.drawImage(c, q * sw, 0, sw, m.h, qx - sw * u / 2 - 0.5, Sy(Lq[0] + 0.12) - m.gy * u, sw * u + 1, m.h * u); } /* (7.30.3, owner: "hanging ridges") in upright strips, each with its foot on the far ground under it: one wide picture over sloping ground stuck out as a slab in the water */ }); main.globalAlpha = 0.40 * Math.min(1, day * 1.4); main.drawImage(fc, 0, 0); main.globalAlpha = 1; }
// (7.30.4, owner, on a marked screenshot: "the closer area [reads] as a different section, the sea floor looks awkward ...
// it appears empty, we need a layer there", his line drawn along the screen's foot) The near ground of 7.30.3 lay only
// half a metre to a metre under the floor's line, so it cut the sand in two like a step: a second floor. Now the sand
// from the floor's line down is one floor, the play's own, and **the near layer is a foreground at the screen's foot**:
// a low rise of reef rock and reef, close to the camera (larger, in shade), its line about a tenth of the screen up
// from the bottom and following the floor's slope, never nearer than 1.3 m under the floor's line and never higher
// than a fifth of the screen. It passes at 1.5 of the camera's pace.
let nearD = 3, sandP = null; const sandTile = () => { if (sandP) return sandP; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 260; i++) { const r = 0.7 + hash(i * 3.1) * 3.2; x.fillStyle = hash(i * 9.7) < 0.55 ? `rgba(10,16,14,${0.10 + hash(i * 2.3) * 0.2})` : `rgba(226,230,206,${0.06 + hash(i * 4.9) * 0.12})`; x.beginPath(); x.ellipse(hash(i * 1.3) * 128, hash(i * 7.7) * 128, r, r * 0.6, 0, 0, 7); x.fill(); } return (sandP = c); };
export function drawNear(ctx, g, cam, S, Sy, ppm, Wpx, Hpx, veilFor) { const W = g.world; seen.near = 0; if (!cam || !ready() || g.reefNear === false) return; const par = 1.5, dc = W.floorAt(cam.x); if (inReef(dc) < 0.02 && inReef(W.floorAt(cam.x - 8)) < 0.02 && inReef(W.floorAt(cam.x + 8)) < 0.02) return;
  const want = Math.min(6, Math.max(1.3, (Hpx * 0.87 - Sy(dc)) / ppm)); nearD += (want - nearD) * 0.08; /* how far under the floor's line the foreground lies: wherever puts it a tenth up from the screen's foot, eased so it never jumps */
  const top = Hpx * 0.8, pts = ground(W, cam, ppm, Wpx, par, (lx, d) => nearD + 0.5 * noise(lx / 8) - 0.25 + 0.18 * noise(lx / 2.9) + (1 - inReef(d)) * 9).map((q) => [q[0], Math.max(Sy(q[1]), top), q[2]]); if (!pts.some((q) => q[1] < Hpx)) return;
  const V = veilFor(Math.max(2, dc)), rock = mix3(mix3([112, 122, 100], V.col, 0.3), [8, 16, 16], 0.24) /* the floor's own sand, a little in shade: darker it read as a void */, sh = mix3(V.col, [10, 20, 22], 0.62), yAt = (sx) => { const k = Math.min(pts.length - 2, Math.max(0, Math.floor((sx + 16) / 16))), a = pts[k], b = pts[k + 1], t = (sx - a[0]) / 16; return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  const put = (step, salt, kMul, lift) => along(cam, ppm, Wpx, par, step, (i, lx) => { if (hash(i * 3.7 + salt) < 0.1) return; const sx = Wpx / 2 + (lx - cam.x) * ppm * par, L = yAt(Math.max(-16, Math.min(Wpx + 15, sx))); if (inReef(L[1]) < 0.5) return; const k = Math.floor(hash(i * 1.9 + salt) * INDEX.r.length), m = INDEX.r[k], e = img('r' + k); if (!e) return;
    const tall = m.gy / INDEX.px, room = (L[0] - Sy(L[1])) / ppm, u = ppm / INDEX.px * Math.min(1.45, Math.max(0.7, (room + 0.3) / tall)) * kMul, fy = L[0] + lift * ppm; if (u <= 0 || fy - m.gy * u > Hpx) return; const c = tinted(e, 'n' + V.band, sh, 0.36); seen.near++; ctx.save(); ctx.translate(sx, fy); if (hash(i * 7.1 + salt) < 0.5) ctx.scale(-1, 1); ctx.drawImage(c, -m.w / 2 * u, -m.gy * u, m.w * u, m.h * u); ctx.restore(); });
  put(3.0, 0, 0.8, -0.05); /* a back row of the foreground, a little smaller, standing just behind its rise */
  ctx.fillStyle = `rgb(${rock[0] | 0},${rock[1] | 0},${rock[2] | 0})`; ctx.beginPath(); ctx.moveTo(-16, Hpx + 4); for (const q of pts) ctx.lineTo(q[0], q[1]); ctx.lineTo(Wpx + 16, Hpx + 4); ctx.closePath(); ctx.fill(); ctx.save(); ctx.clip(); const off = ((cam.x * ppm * par) % 128 + 128) % 128, oy = ((cam.y * ppm) % 128 + 128) % 128; ctx.translate(-off, -oy); ctx.fillStyle = ctx.createPattern(sandTile(), 'repeat'); ctx.fillRect(0, 0, Wpx + 256, Hpx + 256); ctx.restore(); /* the rise itself: sand with its own speckle that slides with it, most of it under the reef that stands on it */
  put(2.2, 11, 1, 0.22); /* the front row, on it */ }
