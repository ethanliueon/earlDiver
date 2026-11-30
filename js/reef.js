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

// a layer nearer or further than the play: its things stand along the floor's own line, but pass by faster (near) or
// slower (far) than the floor does. par: its pace against the camera's; lift: how far its feet stand above the floor line
const along = (cam, ppm, Wpx, par, step, fn) => { const half = Wpx / ppm / 2 / par + step, i0 = Math.floor((cam.x - half) / step), i1 = Math.ceil((cam.x + half) / step); for (let i = i0; i <= i1; i++) fn(i, (i + hash(i) * 0.6) * step); };
export function drawFar(ctx, g, cam, S, Sy, ppm, Wpx, veilFor, day) { const W = g.world; if (!cam || !ready() || day < 0.15) return; const par = 0.55;
  along(cam, ppm, Wpx, par, 21, (i, lx) => { const xw = cam.x + (lx - cam.x) * par, d = W.floorAt(xw); if (d < 2 || d > REEF_D + 6) return; const k = Math.abs(i) % INDEX.f.length, m = INDEX.f[k], e = img('f' + k); if (!e) return;
    const sl = W.floorAt(xw + 5) - W.floorAt(xw - 5); if (Math.abs(sl) > 3.2) return; /* only over gentle ground: on a steep face a ridge behind it cannot stand */
    const V = veilFor(d), c = tinted(e, 'f' + V.band, V.col, 0.62), u = ppm / m.px * 0.36; ctx.globalAlpha = 0.55 * Math.min(1, day * 1.4) * Math.min(1, (REEF_D + 6 - d) / 10);
    ctx.save(); ctx.translate(S(xw), Sy(d - 0.9)); ctx.rotate(Math.atan2(sl, 10)); ctx.drawImage(c, -m.w / 2 * u, -m.gy * u, m.w * u, m.h * u); ctx.restore(); }); ctx.globalAlpha = 1; }
export function drawNear(ctx, g, cam, S, Sy, ppm, Wpx, Hpx) { const W = g.world; seen.near = 0; if (!cam || !ready() || g.reefNear === false) return; const par = 1.45;
  along(cam, ppm, Wpx, par, 13, (i, lx) => { if (hash(i * 3.7) < 0.3) return; const xw = cam.x + (lx - cam.x) * par, d = W.floorAt(xw); if (d < 2.5 || d > REEF_D) return; const k = Math.floor(hash(i * 1.9) * INDEX.n.length), m = INDEX.n[k], e = img('n' + k); if (!e) return;
    if (Math.abs(W.floorAt(xw + 3) - W.floorAt(xw - 3)) > 2.2) return; const u = ppm / INDEX.px * 0.8, fy = Sy(d + 2.7); if (fy - m.gy * u > Hpx) return; /* its foot well under the floor's line: only its top stands in front of the sand, never over the open water where fish are tapped */ seen.near++; ctx.globalAlpha = 0.86; ctx.drawImage(e.im, S(xw) - m.w / 2 * u, fy - m.gy * u, m.w * u, m.h * u); }); ctx.globalAlpha = 1; }
