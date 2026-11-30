// (7.13.3, owner) an animal's own drawing, turned. The owner's flat drawings stay exactly as they are side on; only a turn
// needs depth. So the drawing itself becomes the skin of a solid: its outline is "inflated" (every point of the body a ball
// as wide as the point is far from the edge, the balls' union the body's surface, so a deep body bulges round while thin fins,
// tails and lures stay thin sheets), flattened sideways by the family's width, and the drawing laid on from the side, the far
// side the same drawing seen through (a fish is near enough the same both sides). Turning it shows a solid body swinging
// through the head-on view in the drawing's own colours, and side on it is the drawing pixel for pixel. Baked once per species
// (tools/bake_bodies.cjs, made in advance: CLAUDE.md design rule 1): one row of 11 frames, yaw 15..165 in 15s; render.js shows
// a frame only while the animal turns and the flat drawing the rest of the time. The light only changes by how a surface turns
// toward or away from the light compared with side on, so the drawing's own painted shading is never doubled.
import { drawSpecies, speciesBox } from './creatures_draw.js';
import { hasBody } from './bodies.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// the animals that swim and turn (plants, shells, crabs, jellies, octopus, squid and rays keep their flat drawing)
const SHAPES = new Set(['fish', 'stone', 'frog', 'box', 'eel', 'billfish', 'mola', 'oarfish', 'angler', 'ratfish', 'hatchet', 'fangtooth', 'viper', 'dragon', 'barreleye', 'gulper', 'swallower', 'blob', 'rattail', 'pipefish', 'turtle', 'sperm', 'dolphin', 'orca', 'sleeper', 'shark', 'mirrorfish', 'gloweel', 'emberangler']);
export const projected = (sp) => !!(sp && sp.v && SHAPES.has(sp.v.s) && !hasBody(sp));
// how wide the body is for its depth, by family (a disc fish thin as a plate, a tuna nearly round) or by kind
const WIDTH = { disc: 0.3, tang: 0.32, damsel: 0.4, goby: 0.66, scorp: 0.6, parrot: 0.5, wrasse: 0.44, puffer: 0.85, trigger: 0.4, snapper: 0.48, grouper: 0.56, pike: 0.6, jack: 0.42, herring: 0.46, tuna: 0.7, salmon: 0.56, cod: 0.58, sculpin: 0.7, wolf: 0.6, squirrel: 0.5, blenny: 0.66, needle: 0.85 };
const KIND_W = { eel: 0.72, billfish: 0.55, mola: 0.28, oarfish: 0.3, angler: 0.85, hatchet: 0.28, mirrorfish: 0.3, sperm: 0.8, dolphin: 0.78, orca: 0.8, turtle: 0.5, shark: 0.78, sleeper: 0.8, box: 0.7, frog: 0.8, stone: 0.7, blob: 0.85, gloweel: 0.7 };
export const widthOf = (v) => (v.s === 'fish' ? WIDTH[v.fam] ?? 0.48 : KIND_W[v.s] ?? 0.6);

// the exact distance from every inside pixel to the outside (Felzenszwalb's two-pass transform, squared)
function edt(mask, W, H) {
  const INF = 1e12, f = new Float64Array(Math.max(W, H)), d = new Float64Array(Math.max(W, H)), v = new Int32Array(Math.max(W, H)), z = new Float64Array(Math.max(W, H) + 1), D = new Float64Array(W * H);
  const pass = (n) => { let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < n; q++) { let s; while (true) { const p = v[k]; s = ((f[q] + q * q) - (f[p] + p * p)) / (2 * q - 2 * p); if (s <= z[k]) { k--; if (k < 0) { k = 0; break; } } else break; } k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
    k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const p = v[k]; d[q] = (q - p) * (q - p) + f[p]; } };
  for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) f[y] = mask[y * W + x] ? INF : 0; pass(H); for (let y = 0; y < H; y++) D[y * W + x] = d[y]; }
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) f[x] = D[y * W + x]; pass(W); for (let x = 0; x < W; x++) D[y * W + x] = d[x]; }
  return D;
}

// the depth of the drawing's surface at every pixel (pixels), from its outline
function inflate(alpha, W, H, wk) {
  const mask = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) mask[i] = alpha[i] > 0.55 ? 1 : 0; /* (soft glows and see-through fins stay flat) */;
  const D2 = edt(mask, W, H), D = new Float32Array(W * H); let Rmax = 1; for (let i = 0; i < W * H; i++) { D[i] = Math.sqrt(D2[i]); if (D[i] > Rmax) Rmax = D[i]; }
  const Z = new Float32Array(W * H);
  // every ridge point (as far from the edge as its neighbours or further) is a ball; thin parts (fins, a tail, a lure's rod)
  // are pressed nearly flat, so they turn as sheets
  for (let y = 1; y < H - 1; y += 1) for (let x = 1; x < W - 1; x += 1) { const i = y * W + x, R = D[i]; if (R < 1) continue;
    if (R < D[i - 1] || R < D[i + 1] || R < D[i - W] || R < D[i + W]) continue;
    const fk = 0.1 + 0.9 * sstep(0.1, 0.42, R / Rmax), r = Math.ceil(R), R2 = R * R;
    for (let dy = -r; dy <= r; dy++) { const yy = y + dy; if (yy < 0 || yy >= H) continue; for (let dx = -r; dx <= r; dx++) { const q = R2 - dx * dx - dy * dy; if (q <= 0) continue; const xx = x + dx; if (xx < 0 || xx >= W) continue; const o = yy * W + xx, h = Math.sqrt(q) * fk; if (h > Z[o]) Z[o] = h; } } }
  // soften the balls' seams (twice a small box blur, inside the outline only)
  const T = new Float32Array(W * H);
  for (let it = 0; it < 2; it++) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!mask[i]) { T[i] = 0; continue; } let s = 0, n = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; s += Z[yy * W + xx]; n++; } T[i] = s / n; } Z.set(T); }
  for (let i = 0; i < W * H; i++) Z[i] *= wk;
  return Z;
}

// one species' turn: { canvas (11 frames in a row), meta }
export function projSheet(sp, Lpx) {
  const B = speciesBox(sp), SS = 2, pad = 0.1;
  const W = Math.ceil((B.w + pad * 2) * Lpx / 2) * 2, H = Math.ceil((B.h + pad * 2) * Lpx / 2) * 2;
  const ox = W / 2 - (B.x0 + B.w / 2) * Lpx, oy = H / 2 - (B.y0 + B.h / 2) * Lpx; // the drawing's own origin in the frame
  const SW = W * SS, SH = H * SS, src = document.createElement('canvas'); src.width = SW; src.height = SH;
  const sx = src.getContext('2d'); sx.translate(ox * SS, oy * SS); drawSpecies(sx, sp, Lpx * SS, 1.3, 0.4, 0);
  const sd = sx.getImageData(0, 0, SW, SH).data, N = SW * SH, A = new Float32Array(N), C = new Float32Array(N * 3); // premultiplied
  for (let i = 0; i < N; i++) { const a = sd[i * 4 + 3] / 255; A[i] = a; C[i * 3] = sd[i * 4] * a; C[i * 3 + 1] = sd[i * 4 + 1] * a; C[i * 3 + 2] = sd[i * 4 + 2] * a; }
  const Z = inflate(A, SW, SH, widthOf(sp.v));
  // the normals side on, and a light from above and toward the viewer, the same from either side (so 0 and 180 match)
  const LV = [0, -0.78, 0.62], shade = (nx, ny, nz) => 0.5 + 0.5 * Math.max(0, nx * LV[0] + ny * LV[1] + nz * LV[2]);
  const nX = new Float32Array(N), nY = new Float32Array(N), nZ = new Float32Array(N);
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const i = y * SW + x, gx = (Z[Math.min(SW - 1, x + 1) + y * SW] - Z[Math.max(0, x - 1) + y * SW]) / 2, gy = (Z[x + Math.min(SH - 1, y + 1) * SW] - Z[x + Math.max(0, y - 1) * SW]) / 2, l = Math.hypot(gx, gy, 1); nX[i] = -gx / l; nY[i] = -gy / l; nZ[i] = 1 / l; }
  // the mesh: a vertex every 2 source pixels, a cell kept where any of its corners shows
  const G = 2, gw = Math.floor((SW - 1) / G) + 1, gh = Math.floor((SH - 1) / G) + 1, cells = [];
  const at = (i, j) => (j * G) * SW + i * G;
  for (let j = 0; j < gh - 1; j++) for (let i = 0; i < gw - 1; i++) if (A[at(i, j)] > 0.01 || A[at(i + 1, j)] > 0.01 || A[at(i, j + 1)] > 0.01 || A[at(i + 1, j + 1)] > 0.01) cells.push(j * gw + i);
  const cx = SW / 2, noseX = (ox + B.x0 * Lpx) * SS, lenS = B.w * Lpx * SS;
  const out = document.createElement('canvas'); out.width = W * 11; out.height = H; const octx = out.getContext('2d');
  const zb = new Float32Array(N), col = new Float32Array(N * 4), PX = new Float32Array(gw * gh), PZ = new Float32Array(gw * gh), PL = new Float32Array(gw * gh);
  const sample = (fx, fy, o) => { // bilinear, premultiplied
    const x0 = clamp(Math.floor(fx), 0, SW - 1), y0 = clamp(Math.floor(fy), 0, SH - 1), x1 = Math.min(SW - 1, x0 + 1), y1 = Math.min(SH - 1, y0 + 1), tx = clamp(fx - x0, 0, 1), ty = clamp(fy - y0, 0, 1);
    const w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty, a = y0 * SW + x0, b = y0 * SW + x1, c = y1 * SW + x0, d = y1 * SW + x1;
    o[3] = A[a] * w00 + A[b] * w10 + A[c] * w01 + A[d] * w11; for (let k = 0; k < 3; k++) o[k] = C[a * 3 + k] * w00 + C[b * 3 + k] * w10 + C[c * 3 + k] * w01 + C[d * 3 + k] * w11; };
  const tex = new Float32Array(4);
  for (let f = 0; f < 11; f++) {
    const deg = 15 + f * 15, yaw = deg * Math.PI / 180, cs = Math.cos(yaw), sn = Math.sin(yaw), bend = 0.35 * Math.sin(yaw);
    zb.fill(-1e9); col.fill(0);
    for (const side of [1, -1]) { // the near side first: where the two meet (the outline, the fins) the near one stays
      for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const k = j * gw + i, x = i * G + 0.5, p = at(i, j), u = clamp((x - noseX) / lenS, 0, 1), zoff = (bend * 0.16 * u * u - bend * 0.03) * lenS;
        const z = side * Z[p] + zoff, dx = x - cx; PX[k] = cx + dx * cs + z * sn; PZ[k] = -dx * sn + z * cs;
        const nx = nX[p], ny = nY[p], nz = side * nZ[p], rX = nx * cs + nz * sn, rZ = -nx * sn + nz * cs; // the normal turned with the body; side on (or mirrored) the factor is 1
        PL[k] = clamp(shade(rX, ny, rZ) / shade(nx, ny, Math.abs(nz)), 0.72, 1.15); }
      for (const cell of cells) { const i = cell % gw, j = (cell - i) / gw, q = [cell, cell + 1, cell + gw, cell + gw + 1];
        for (const [a, b, c] of [[q[0], q[1], q[2]], [q[1], q[3], q[2]]]) {
          const x0 = PX[a], x1 = PX[b], x2 = PX[c], ya = Math.floor(a / gw) * G + 0.5, yb = Math.floor(b / gw) * G + 0.5, yc = Math.floor(c / gw) * G + 0.5;
          const den = (yb - yc) * (x0 - x2) + (x2 - x1) * (ya - yc); if (Math.abs(den) < 1e-9) continue;
          const mnx = Math.max(0, Math.floor(Math.min(x0, x1, x2))), mxx = Math.min(SW - 1, Math.ceil(Math.max(x0, x1, x2))), mny = Math.max(0, Math.floor(Math.min(ya, yb, yc))), mxy = Math.min(SH - 1, Math.ceil(Math.max(ya, yb, yc)));
          const sa = (a % gw) * G, sb = (b % gw) * G, sc = (c % gw) * G;
          for (let py = mny; py <= mxy; py++) for (let px = mnx; px <= mxx; px++) { const qx = px + 0.5, qy = py + 0.5;
            const w0 = ((yb - yc) * (qx - x2) + (x2 - x1) * (qy - yc)) / den, w1 = ((yc - ya) * (qx - x2) + (x0 - x2) * (qy - yc)) / den, w2 = 1 - w0 - w1;
            if (w0 < -1e-5 || w1 < -1e-5 || w2 < -1e-5) continue;
            const zz = w0 * PZ[a] + w1 * PZ[b] + w2 * PZ[c], o = py * SW + px; if (zz <= zb[o]) continue;
            sample(w0 * sa + w1 * sb + w2 * sc, qy - 0.5, tex); if (tex[3] < 0.02) continue; // a clear texel hides nothing
            zb[o] = zz; const lk = w0 * PL[a] + w1 * PL[b] + w2 * PL[c];
            col[o * 4] = tex[0] * lk; col[o * 4 + 1] = tex[1] * lk; col[o * 4 + 2] = tex[2] * lk; col[o * 4 + 3] = tex[3]; } } } }
    // down to the frame's size (2x2 average, premultiplied)
    const id = octx.createImageData(W, H), d = id.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let r = 0, g = 0, b = 0, a = 0; for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) { const o = (y * 2 + yy) * SW + x * 2 + xx; r += col[o * 4]; g += col[o * 4 + 1]; b += col[o * 4 + 2]; a += col[o * 4 + 3]; }
      if (a > 0) { const k = (y * W + x) * 4; d[k] = Math.min(255, r / a); d[k + 1] = Math.min(255, g / a); d[k + 2] = Math.min(255, b / a); d[k + 3] = Math.min(255, a / 4 * 255); } }
    octx.putImageData(id, f * W, 0);
    if (sp.v.s === 'angler') anglerFang(octx, sp.v, Lpx, f * W, W, ox, oy, cs, sn, (-bend * 0.03) * B.w * Lpx, Math.sin(yaw));
  }
  return { canvas: out, meta: { proj: 1, W, H, L: Lpx, ox: +ox.toFixed(2), oy: +oy.toFixed(2), cols: 11, turn: 11, step: 15 } };
}

// (7.13.3, owner) head on, the angler's drawn teeth meet their own mirror image in a neat pattern; one long crooked fang
// jutting up from the front of the lower jaw, off the middle, makes the mouth irregular again. It shows as the head comes
// round (side on it is lost among the drawn teeth). Its glassy colours are the drawing's own fangs' (creatures_draw.js).
function anglerFang(ctx, v, L, x0, W, ox, oy, cs, sn, zoff, vis) {
  const a = sstep(0.2, 0.7, vis); if (a <= 0) return;
  const H = L * v.h, fk = v.fangk || 1, P = (x, y, z) => [x0 + W / 2 + (ox + x - W / 2) * cs + (z + zoff) * sn, oy + y];
  const [bx, by] = P(-L * 0.49, H * 0.24, L * 0.05), [tx, ty] = P(-L * 0.45, H * 0.24 - H * 0.36 * fk, L * 0.075), w = Math.max(0.8, L * 0.016);
  ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(bx, by, tx, ty); g.addColorStop(0, 'rgba(210,205,190,0.95)'); g.addColorStop(0.7, 'rgba(235,232,222,0.85)'); g.addColorStop(1, 'rgba(255,255,250,0.55)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx - w, by); ctx.quadraticCurveTo(bx - w * 0.6, (by + ty) / 2, tx, ty); ctx.quadraticCurveTo(bx + w * 0.9, by - (by - ty) * 0.45, bx + w, by); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(0.3, w * 0.3); ctx.beginPath(); ctx.moveTo(bx - w * 0.3, by - (by - ty) * 0.1); ctx.quadraticCurveTo(bx - w * 0.3, (by + ty) / 2, tx, ty); ctx.stroke();
  ctx.restore();
}
