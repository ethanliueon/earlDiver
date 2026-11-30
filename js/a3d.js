// (7.15.0, owner; docs/PLAN_FISH.md) The animals' new renderer, as the rooms use it. An animal is drawn by WebGL into one
// small hidden canvas (a solid, lit body that turns through any angle and swims the way its kind does), and that picture
// is laid into the room's own 2D picture at the animal's place, so the glass, the chambers, dragging and the tags stay as
// they are. A species with a painter (a3d_paint.js PAINTED) is its new painting; any other swimming animal is made from
// its old drawing (flatter, but it turns and is lit all the same). If WebGL is missing or fails, canDraw says no and the
// room draws the old way; nothing depends on it.
import { makeGL, M4, pose, shell, sheet } from './a3d_gl.js';
import { PAINTED, SWIM, swimOf } from './a3d_paint.js';
import { drawSpecies, speciesBox, setIconHook } from './creatures_draw.js';
import { projected, widthOf } from './body_proj.js';
import { hasBody } from './bodies.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let R = null, cv = null, failed = false, tick = 0; const MODELS = new Map(), MAX = 28, CW = 1024, CH = 768;
function ready() {
  if (failed) return false; if (R) return true;
  try { cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); failed = true; });
    R = makeGL(cv, true); if (!R) failed = true; } catch (e) { failed = true; }
  return !failed;
}
export const canDraw = (sp) => !failed && !!(sp && sp.v) && !sp.v.sq && !!(PAINTED[sp.id] || projected(sp) || hasBody(sp));

// an animal without a painter: its old drawing as the picture, its relief from its own silhouette (a lens as thick as its
// family is wide; thin parts stay thin)
function artFromDrawing(sp) {
  const B = speciesBox(sp), pad = 0.04, W = 1024, L = W / (B.w + pad * 2), H = Math.min(1024, Math.max(64, Math.ceil((B.h + pad * 2) * L / 2) * 2));
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.translate(W / 2 - (B.x0 + B.w / 2) * L, H / 2 - (B.y0 + B.h / 2) * L); drawSpecies(x, sp, L, 1.3, 0, 0);
  const dw = 256, dh = Math.max(16, Math.round(256 * H / W)), m = document.createElement('canvas'); m.width = dw; m.height = dh; const mx = m.getContext('2d'); mx.drawImage(c, 0, 0, dw, dh);
  const md = mx.getImageData(0, 0, dw, dh).data, N = dw * dh, A = new Float32Array(N), D = new Float32Array(N); for (let i = 0; i < N; i++) { A[i] = md[i * 4 + 3] / 255; D[i] = A[i] > 0.55 ? 1e6 : 0; }
  for (let pass = 0; pass < 2; pass++) { for (let yy = 0; yy < dh; yy++) for (let xx = 0; xx < dw; xx++) { const i = yy * dw + xx; let d = D[i]; if (xx > 0) d = Math.min(d, D[i - 1] + 1); if (yy > 0) d = Math.min(d, D[i - dw] + 1); if (xx > 0 && yy > 0) d = Math.min(d, D[i - dw - 1] + 1.414); if (xx < dw - 1 && yy > 0) d = Math.min(d, D[i - dw + 1] + 1.414); D[i] = d; }
    for (let yy = dh - 1; yy >= 0; yy--) for (let xx = dw - 1; xx >= 0; xx--) { const i = yy * dw + xx; let d = D[i]; if (xx < dw - 1) d = Math.min(d, D[i + 1] + 1); if (yy < dh - 1) d = Math.min(d, D[i + dw] + 1); if (xx < dw - 1 && yy < dh - 1) d = Math.min(d, D[i + dw + 1] + 1.414); if (xx > 0 && yy < dh - 1) d = Math.min(d, D[i + dw - 1] + 1.414); D[i] = d; } }
  let Dm = 1; for (let i = 0; i < N; i++) if (D[i] > Dm) Dm = D[i];
  const zmax = Dm / dw * widthOf(sp.v), Z = new Float32Array(N);
  for (let i = 0; i < N; i++) { const k = Math.min(1, D[i] / (Dm * 0.92)); Z[i] = A[i] > 0.55 ? 0.004 + zmax * Math.pow(Math.sin(k * Math.PI / 2), 0.9) : A[i] > 0.2 ? 0.003 : 0; }
  for (let it = 0; it < 4; it++) { const T = Z.slice(); for (let yy = 1; yy < dh - 1; yy++) for (let xx = 1; xx < dw - 1; xx++) { const i = yy * dw + xx; Z[i] = (T[i] * 4 + T[i - 1] + T[i + 1] + T[i - dw] + T[i + dw]) / 8; } }
  const at = (Ar) => (u, v) => { const fx = clamp(u * dw - 0.5, 0, dw - 1.001), fy = clamp(v * dh - 0.5, 0, dh - 1.001), x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, i = y0 * dw + x0; return (Ar[i] * (1 - tx) + Ar[i + 1] * tx) * (1 - ty) + (Ar[i + dw] * (1 - tx) + Ar[i + dw + 1] * tx) * ty; };
  const zAt = at(Z), aAt = at(A), asp = H / W, nw = 256, nh = 256, nc = document.createElement('canvas'); nc.width = nw; nc.height = nh; const nx = nc.getContext('2d'), id = nx.createImageData(nw, nh), nd = id.data;
  for (let yy = 0; yy < nh; yy++) for (let xx = 0; xx < nw; xx++) { const u = (xx + 0.5) / nw, v = (yy + 0.5) / nh, e = 1.5 / nw; let n0 = (zAt(u + e, v) - zAt(u - e, v)) / (2 * e), n1 = (zAt(u, v + e) - zAt(u, v - e)) / (2 * e) / asp, n2 = 1; const l = Math.hypot(n0, n1, n2), k = (yy * nw + xx) * 4;
    nd[k] = (n0 / l * 0.5 + 0.5) * 255; nd[k + 1] = (n1 / l * 0.5 + 0.5) * 255; nd[k + 2] = (n2 / l * 0.5 + 0.5) * 255; nd[k + 3] = 0.28 * 255; }
  nx.putImageData(id, 0, 0);
  const sq = document.createElement('canvas'); sq.width = sq.height = 1024; sq.getContext('2d').drawImage(c, 0, 0, 1024, 1024);
  return { albedo: sq, normal: nc, zAt, aAt, aspect: asp, span: B.w + pad * 2, oy: 0 };
}
function model(sp) {
  let M = MODELS.get(sp.id); if (M) { M.used = ++tick; return M; }
  const PD = PAINTED[sp.id]; let A; if (PD) { A = PD.paint(); const B = speciesBox(sp); A.span = B.w / 0.93; } else A = artFromDrawing(sp);
  const head = PD ? 0.12 : 0.18, gw = 44, gh = Math.max(10, Math.round(44 * A.aspect));
  M = { h: R.mesh(shell(A.zAt, A.aAt, { gw, gh, w: 1, h: A.aspect, alongOf: (ux) => Math.max(0, (ux - head) / (1 - head)) })), tex: R.tex(A.albedo, 0), nrm: R.tex(A.normal, 1), aspect: A.aspect, span: A.span, swim: SWIM[swimOf(sp)] || SWIM.tail, used: ++tick, pec: null, pecCol: null };
  if (PD && PD.pec) { const [pu, pv, col] = PD.pec; M.pecCol = col; M.pec = [1, -1].map((s) => { const z0 = s * (A.zAt(pu, pv) + 0.004), hx = 0.5 - pu, hy = (0.5 - pv) * A.aspect, A0 = [hx, hy + 0.03, z0], B0 = [hx, hy - 0.035, z0], T = [hx - 0.15, hy - 0.03, z0 + s * 0.075];
    return R.mesh(sheet((k) => [A0[0] + (T[0] - A0[0]) * k, A0[1] + (T[1] - A0[1]) * k + 0.03 * Math.sin(k * Math.PI), A0[2] + (T[2] - A0[2]) * k], (k) => [B0[0] + (T[0] - B0[0]) * k, B0[1] + (T[1] - B0[1]) * k - 0.03 * Math.sin(k * Math.PI), B0[2] + (T[2] - B0[2]) * k], 8, () => 0.15, 0.03)); }); }
  MODELS.set(sp.id, M);
  if (MODELS.size > MAX) { let old = null; for (const [k, q] of MODELS) if (q !== M && (!old || q.used < old[1].used)) old = [k, q]; if (old) { R.free(old[1].h); R.freeTex(old[1].tex); R.freeTex(old[1].nrm); if (old[1].pec) old[1].pec.forEach(R.free); MODELS.delete(old[0]); } }
  return M;
}

// Draws the animal centred at the 2D context's origin, L its length in the context's units.
//   o.face  1 facing right .. -1 facing left; between, it is turning through the view (o.side: toward or away from us)
//   o.phase its place in its stroke; o.vit 0 spent .. 1 lively; o.dim the room's light low; o.time seconds
// Returns false if it could not (the caller then draws the old way).
export function draw(ctx, sp, L, o = {}) {
  if (!ready()) return false;
  try {
    const M = model(sp), gl = R.gl, m = ctx.getTransform(), s = Math.hypot(m.a, m.b) || 1;
    let Lpx = L * s * M.span; const k = Math.min(1, (CW - 8) / (Lpx * 1.3), (CH - 8) / (Lpx * Math.max(M.aspect, 0.4) * 1.5)); Lpx *= k; // (a giant: drawn smaller and scaled up, never cut off)
    const w = Math.min(CW, Math.ceil(Lpx * 1.3)), h = Math.min(CH, Math.ceil(Lpx * Math.max(M.aspect, 0.4) * 1.5));
    const face = clamp(o.face ?? 1, -1, 1), side = o.side || 1, yaw = (1 - face) / 2 * Math.PI * side, vit = o.vit ?? 1, t = o.time || 0;
    gl.viewport(0, 0, CW, CH); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.viewport(0, 0, w, h); // (the whole canvas cleared: a corner of the animal before was left in the next one's picture)
    gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    const VP = [2 * Lpx / w, 0, 0, 0, 0, 2 * Lpx / h, 0, 0, 0, 0, -0.5, 0, 0, 0, 0, 1], dim = o.dim ? 0.45 : 1;
    const [aT, aH, wk, hz] = M.swim, ph = (o.phase || 0) * hz * 3.4, bend = Math.sin(Math.abs(yaw)) * 0.5 * side * (face > 0 ? 1 : -1) * (Math.abs(face) < 0.98 ? 1 : 0);
    R.set({ uVP: VP, uCam: [0, 0, 1000], uLamp: [-0.5, 1.4, 3.2], uLampCol: [0.5 * dim, 0.5 * dim, 0.46 * dim], uAmbTop: [0.86 * dim, 0.9 * dim, 0.94 * dim], uAmbLow: [0.34 * dim, 0.4 * dim, 0.46 * dim], uWater: [0, 0, 0], uFog: 0, uCaus: o.dim ? 0 : 0.5, uTime: t,
      uModel: pose(0, 0, 0, yaw, 0, 0, 1), uSwim: [ph, aT * (0.35 + 0.65 * vit), aH * vit, wk], uBend: bend, uFlut: 0, uPulse: 0, uMode: 2, uTwo: 0, uAlpha: 1, uFlash: 0, uDetail: clamp((Lpx - 60) / 240, 0, 1) });
    R.bindTex(M.tex, 0, 'uTex'); R.bindTex(M.nrm, 1, 'uNrm');
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); R.draw(M.h); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    if (M.pec) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      R.set({ uMode: 3, uTwo: 1, uFlut: 1.6 * (0.4 + 0.6 * vit), uColA: M.pecCol, uColB: M.pecCol.map((c) => Math.min(1, c * 1.1)), uColC: [0.2, 1.0, 0], uAlpha: 0.15 }); for (const p of M.pec) R.draw(p);
      gl.depthMask(true); gl.disable(gl.BLEND); }
    const dw = w / (s * k), dh = h / (s * k);
    ctx.drawImage(cv, 0, CH - h, w, h, -dw / 2, -dh / 2, dw, dh);
    return true;
  } catch (e) { failed = true; return false; }
}

// (7.16.0, owner) a repainted animal's still picture (journal, cards, tables): the new painting, facing left as the old
// pictures do, turned a little toward us so it reads as a solid, lit from above
setIconHook((sp, w, h, pad) => { if (!PAINTED[sp.id] || !ready()) return null;
  let M; try { M = model(sp); } catch (e) { return null; }
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), L = Math.min(w * (1 - pad * 2), h * (1 - pad * 2) / Math.max(0.2, M.aspect * 0.86)) / M.span; /* fitted to the painting itself */
  x.translate(w / 2, h / 2); return draw(x, sp, L, { face: -0.9, side: -1, phase: 0.6, vit: 0.6, time: 1.3 }) ? c : null; });
