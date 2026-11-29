// (lab) Three animals built for the phone test, each from what the real animal looks like and how it moves:
//   the grey reef shark (Carcharhinus amblyrhynchos): a true solid body, countershaded, the tail's black trailing edge;
//   the Humboldt squid (Dosidicus gigas): mantle, big rhombic fins, eight arms and two tentacles that are real limbs;
//   the emperor angelfish (Pomacanthus imperator): a painted picture (made here, once) on a thin solid of its own shape.
import { loft, sheet, tube, tubeIndex, shell } from './gl.js';

// a smooth curve through points [[x, y], ...]
export function curve(pts) {
  const n = pts.length, m = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / ((b[0] - a[0]) || 1); });
  return (x) => { if (x <= pts[0][0]) return pts[0][1]; if (x >= pts[n - 1][0]) return pts[n - 1][1]; let i = 0; while (x > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0], t = (x - pts[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * pts[i + 1][1] + (t3 - t2) * h * m[i + 1]; };
}
const lerp = (a, b, k) => a + (b - a) * k, L3 = (A, B, k) => [lerp(A[0], B[0], k), lerp(A[1], B[1], k), lerp(A[2], B[2], k)];
const bow = (A, B, k, off) => { const p = L3(A, B, k), s = Math.sin(k * Math.PI); return [p[0] + off[0] * s, p[1] + off[1] * s, p[2] + off[2] * s]; };

// ---------------------------------------------------------------- the grey reef shark
export function buildShark(R) {
  const BL = 0.8, X = (u) => 0.5 - u * BL; // nose to the tail's root is 0.8 of the whole; the tail fin makes the rest
  const top = curve([[0, 0.005], [0.03, 0.026], [0.10, 0.056], [0.22, 0.078], [0.36, 0.086], [0.52, 0.074], [0.70, 0.048], [0.86, 0.030], [1, 0.024]]);
  const botc = curve([[0, 0.004], [0.04, 0.020], [0.12, 0.044], [0.24, 0.064], [0.38, 0.070], [0.55, 0.054], [0.74, 0.032], [0.9, 0.024], [1, 0.021]]);
  const wid = curve([[0, 0.006], [0.03, 0.036], [0.09, 0.060], [0.2, 0.074], [0.34, 0.076], [0.5, 0.062], [0.7, 0.036], [0.88, 0.017], [1, 0.010]]);
  const bot = (u) => -botc(u);
  const parts = [];
  parts.push({ kind: 'body', h: R.mesh(loft({ N: 56, M: 24, top, bot, wid, x0: 0.5, len: BL, flat: 1 })) });
  const along = (x) => (0.5 - x) / BL;
  const fin = (lead, trail, n, dark, chord, flut = 0) => parts.push({ kind: 'fin', dark, chord, h: R.mesh(sheet(lead, trail, n, along, flut)) });
  // first dorsal: tall, swept, its rear edge hollowed
  { const a = 0.37, b = 0.51, A = [X(a), top(a) - 0.004, 0], B = [X(b), top(b) - 0.004, 0], T = [X(b + 0.035), top(b) + 0.118, 0];
    fin((k) => bow(A, T, k, [0.022, 0.012, 0]), (k) => bow(B, T, k, [0.030, -0.004, 0]), 12, [0.80, 1.0], 0); }
  // second dorsal and the anal fin under it: small
  { const a = 0.80, b = 0.85, A = [X(a), top(a) - 0.002, 0], B = [X(b), top(b) - 0.002, 0], T = [X(b + 0.03), top(b) + 0.026, 0]; fin((k) => L3(A, T, k), (k) => bow(B, T, k, [0.012, 0, 0]), 6, [0.7, 1.0], 0); }
  { const a = 0.80, b = 0.85, A = [X(a), bot(a) + 0.002, 0], B = [X(b), bot(b) + 0.002, 0], T = [X(b + 0.03), bot(b) - 0.028, 0]; fin((k) => L3(A, T, k), (k) => bow(B, T, k, [0.012, 0, 0]), 6, [0.7, 1.0], 0); }
  // pectorals: long, narrow, curved back, held out and a little down
  for (const s of [1, -1]) { const a = 0.235, b = 0.31, A = [X(a), bot(a) * 0.55, s * wid(a) * 0.88], B = [X(b), bot(b) * 0.62, s * wid(b) * 0.9], T = [X(b + 0.16), bot(b) - 0.085, s * (wid(b) + 0.19)];
    fin((k) => bow(A, T, k, [0.03, 0.004, s * 0.02]), (k) => bow(B, T, k, [0.045, 0.0, 0]), 12, [0.82, 1.0], 0); }
  // pelvics
  for (const s of [1, -1]) { const a = 0.62, b = 0.67, A = [X(a), bot(a) * 0.8, s * wid(a) * 0.7], B = [X(b), bot(b) * 0.8, s * wid(b) * 0.7], T = [X(b + 0.035), bot(b) - 0.03, s * (wid(b) + 0.035)]; fin((k) => L3(A, T, k), (k) => bow(B, T, k, [0.01, 0, 0]), 5, [0.75, 1.0], 0); }
  // the tail: a long upper lobe with its notch near the tip, a shorter lower lobe; its whole trailing edge black
  { const ty = (top(1) + bot(1)) / 2, R0 = [X(0.90), top(0.90) - 0.003, 0], R1 = [X(0.92), bot(0.92) + 0.003, 0], /* (owner) the lobes rise out of the stalk itself, well ahead of its end */ TU = [-0.5, ty + 0.168, 0], TL = [X(1) - 0.07, ty - 0.092, 0], MID = [X(1) - 0.02, ty + 0.004, 0];
    // (from photographs) the upper lobe a long narrow blade swept back, its rear edge hollow, a small notch below the tip;
    // the lower lobe short and pointed
    fin((k) => bow(R0, TU, k, [-0.004, 0.006, 0]), (k) => { const p = bow(MID, TU, k, [0.040, 0.020, 0]); if (k > 0.78 && k < 0.98) p[0] += 0.012 * Math.sin((k - 0.78) / 0.2 * Math.PI); return p; }, 16, [0.45, 0.9], 1, 0.004);
    fin((k) => bow(R1, TL, k, [-0.002, -0.004, 0]), (k) => bow(MID, TL, k, [0.020, -0.010, 0]), 10, [0.45, 0.9], 1, 0.004); }
  return { parts, back: [0.36, 0.37, 0.37], belly: [0.90, 0.89, 0.86] };
}
export function drawShark(R, S, model, o) {
  R.set({ uModel: model, uSwim: [o.phase, 0.085, 0.012, 5.4], uBend: o.bend || 0, uFlut: 0, uPulse: 0, uAlpha: 1, uFlash: 1 }); // (uFlash 1: a shark's fins are skin, no rays)
  for (const p of S.parts) {
    if (p.kind === 'body') R.set({ uMode: 0, uTwo: 0, uColA: S.back, uColB: S.belly, uColC: [0, 0, 0] });
    else R.set({ uMode: 3, uTwo: 1, uColA: [S.back[0] * 0.95, S.back[1] * 0.95, S.back[2] * 0.95], uColB: p.chord ? [0.035, 0.04, 0.045] : [S.back[0] * 0.62, S.back[1] * 0.62, S.back[2] * 0.64], uColC: [p.dark[0], p.dark[1], p.chord] });
    R.draw(p.h);
  }
}

// ---------------------------------------------------------------- the Humboldt squid
// Its own frame: the arms point along +x, the mantle runs back along -x; lengths in mantle lengths.
const ARM_N = 12, ARM_M = 6;
export function buildSquid(R) {
  const rM = curve([[0, 0.100], [0.06, 0.118], [0.3, 0.126], [0.55, 0.112], [0.8, 0.07], [0.95, 0.028], [1, 0.006]]);
  const rH = curve([[0, 0.046], [0.25, 0.074], [0.6, 0.088], [0.85, 0.082], [1, 0.07]]);
  const S = { parts: [], arms: [], colA: [0.47, 0.085, 0.07], colB: [0.93, 0.83, 0.79] };
  S.mantle = R.mesh(loft({ N: 36, M: 20, top: rM, bot: (u) => -rM(u), wid: rM, x0: 0.0, len: 1.0 }));
  S.head = R.mesh(loft({ N: 14, M: 18, top: rH, bot: (u) => -rH(u) * 0.95, wid: (u) => rH(u) * 1.08, x0: 0.215, len: 0.235, alongFn: () => 0 }));
  // the fins: two broad rhombic flaps on the back half of the mantle, joined along its top
  S.fins = [1, -1].map((s) => { const A = [-0.50, 0.035, s * 0.085], B = [-0.985, 0.012, s * 0.012], T = [-0.80, -0.01, s * 0.39];
    return R.mesh(sheet((k) => bow(A, T, k, [0.045, 0, s * 0.03]), (k) => bow(B, T, k, [-0.03, 0, s * 0.05]), 12, () => 0, 0.03)); });
  // eight arms and two tentacles: each a tube rebuilt along its line every frame
  for (let i = 0; i < 10; i++) { const tent = i >= 8, n = tent ? 18 : ARM_N, buf = new Float32Array(n * (ARM_M + 1) * 10);
    S.arms.push({ tent, n, buf, h: R.mesh({ v: buf, i: tubeIndex(n, ARM_M) }, true), th: tent ? (i === 8 ? 0.55 : -0.55) + Math.PI / 2 * 0 : (i + 0.5) / 8 * Math.PI * 2 }); }
  return S;
}
// The arms' shape comes from four numbers: how far they spread at the root, how the spread changes to the tip, how hard
// they curl inward, and how long the tentacles are. Cruising they trail together; striking, the tentacles shoot out and
// the arms open like a flower; holding, the arms close round what they took.
export function drawSquid(R, S, model, o) {
  const { spread = 0.06, tipSpread = 0.05, curl = 0, tentLen = 0.62, t = 0, flash = 0, pulse = 0 } = o;
  R.set({ uModel: model, uSwim: [0, 0, 0, 0], uBend: 0, uTime: t, uFlash: flash, uAlpha: 1 });
  R.set({ uMode: 1, uTwo: 0, uColA: S.colA, uColB: S.colB, uColC: [0, 0, 0], uPulse: pulse, uFlut: 0 }); R.draw(S.mantle);
  R.set({ uPulse: 0, uColC: [1, 0.55, 0] }); R.draw(S.head);
  R.set({ uMode: 1, uTwo: 1, uColC: [0, 0, 0], uFlut: 1 }); for (const f of S.fins) R.draw(f);
  R.set({ uFlut: 0, uTwo: 0, uColC: [0, 0, 1] });
  for (let i = 0; i < S.arms.length; i++) { const A = S.arms[i], cs = Math.cos(A.th), sn = Math.sin(A.th), len = A.tent ? tentLen : 0.56 + 0.05 * Math.sin(i * 2.4), seg = len / (A.n - 1);
    const pts = []; let px = 0.21, py = cs * (A.tent ? 0.02 : 0.045), pz = sn * (A.tent ? 0.02 : 0.045);
    for (let k = 0; k < A.n; k++) { const s = k / (A.n - 1); pts.push([px, py, pz]);
      let al = A.tent ? 0.04 * Math.sin(t * 3 + i) * (1 - Math.min(1, (tentLen - 0.62) * 3)) : spread + tipSpread * s + curl * s * s + 0.07 * Math.sin(t * 2.2 + i * 1.7 + s * 5) * (1 - Math.abs(curl) * 0.4);
      const dx = Math.cos(al), dr = Math.sin(al); px += dx * seg; py += cs * dr * seg; pz += sn * dr * seg; }
    const rad = A.tent ? (s) => 0.011 + 0.014 * Math.exp(-Math.pow((s - 0.86) / 0.09, 2)) - 0.006 * s : (s) => 0.034 * (1 - s) + 0.004;
    tube(pts, rad, ARM_M, A.buf); R.update(A.h, { v: A.buf }); R.draw(A.h); }
}

// ---------------------------------------------------------------- the diver: the game's own Earl, as the game draws him
// He stays what he is in the game, a drawing in the plane of play; the squid's arms pass in front of and behind him.
export function buildDiver(R, drawEarl) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const flat = document.createElement('canvas'); flat.width = flat.height = 2; const fx = flat.getContext('2d'); fx.fillStyle = 'rgba(128,128,255,0.12)'; fx.fillRect(0, 0, 2, 2);
  const mesh = shell(() => 0.001, () => 1, { gw: 1, gh: 1, w: 2, h: 1, alongOf: () => 0 });
  return { c, x: c.getContext('2d'), h: R.mesh(mesh), tex: R.tex(c, 2), nrm: R.tex(flat, 3), drawEarl, R };
}
export function drawDiver(R, D, model, kick) {
  const x = D.x; x.clearRect(0, 0, 512, 256); x.save(); x.translate(256, 128); try { D.drawEarl(x, 150, kick, 1, null, null, {}); } catch (e) { /* the game's drawing needs nothing else */ } x.restore();
  const gl = R.gl; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, D.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, D.c); gl.generateMipmap(gl.TEXTURE_2D);
  R.bindTex(D.tex, 2, 'uTex'); R.bindTex(D.nrm, 3, 'uNrm');
  R.set({ uModel: model, uSwim: [0, 0, 0, 0], uBend: 0, uPulse: 0, uFlut: 0, uMode: 2, uTwo: 0, uAlpha: 1, uDetail: 0 }); R.draw(D.h);
}

// ---------------------------------------------------------------- the emperor angelfish: painted once, then a solid
// The picture is painted here with a brush of many soft strokes (no outline, no shading: the light is real, it comes
// from the shader), from photographs of the adult: deep oval body, about twenty yellow lines running back and up over
// blue-violet, the black mask over the eye and the black shoulder patch each edged in bright blue, a pale face, an orange
// tail, the dark anal fin lined with blue.
export function paintAngelfish() {
  const W = 1024, H = 768, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const P = (u, v) => [u * W, v * H];
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const path = (pts, close = true) => { x.beginPath(); const n = pts.length; // a smooth closed curve through the points
    const q = pts.map(([u, v]) => P(u, v)); x.moveTo((q[0][0] + q[n - 1][0]) / 2, (q[0][1] + q[n - 1][1]) / 2);
    for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; x.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } if (close) x.closePath(); };
  const BODY = [[0.060, 0.530], [0.085, 0.470], [0.130, 0.385], [0.200, 0.290], [0.300, 0.215], [0.420, 0.185], [0.540, 0.190], [0.660, 0.235], [0.745, 0.320], [0.800, 0.420], [0.815, 0.500], [0.800, 0.585], [0.745, 0.690], [0.650, 0.775], [0.530, 0.825], [0.400, 0.830], [0.280, 0.790], [0.180, 0.710], [0.110, 0.620], [0.072, 0.570]];
  const DORSAL = [[0.250, 0.250], [0.330, 0.160], [0.450, 0.105], [0.580, 0.080], [0.700, 0.085], [0.800, 0.125], [0.870, 0.200], [0.885, 0.265], [0.850, 0.330], [0.800, 0.400], [0.700, 0.270], [0.540, 0.200], [0.400, 0.195]];
  const ANAL = [[0.380, 0.825], [0.460, 0.890], [0.580, 0.930], [0.700, 0.925], [0.800, 0.880], [0.870, 0.800], [0.880, 0.735], [0.845, 0.670], [0.800, 0.600], [0.720, 0.720], [0.600, 0.805], [0.480, 0.830]];
  const TAIL = [[0.790, 0.440], [0.850, 0.400], [0.930, 0.365], [0.975, 0.400], [0.990, 0.500], [0.975, 0.600], [0.930, 0.640], [0.850, 0.600], [0.790, 0.560]];
  const PELV = [[0.270, 0.790], [0.300, 0.860], [0.350, 0.945], [0.385, 0.900], [0.380, 0.830], [0.330, 0.800]];
  // ---- fins first, the body over their roots ----
  path(TAIL); { const g = x.createLinearGradient(...P(0.79, 0.5), ...P(0.99, 0.5)); g.addColorStop(0, '#d98a14'); g.addColorStop(0.5, '#eda21c'); g.addColorStop(1, '#f4b83a'); x.fillStyle = g; x.fill(); }
  path(DORSAL); x.fillStyle = '#1b2a70'; x.fill();
  path(ANAL); { const g = x.createLinearGradient(...P(0.6, 0.6), ...P(0.75, 0.93)); g.addColorStop(0, '#10173f'); g.addColorStop(1, '#141e58'); x.fillStyle = g; x.fill(); }
  path(PELV); x.fillStyle = '#16205a'; x.fill();
  // the anal fin's fine blue lines, following its sweep; its outer edge bright
  x.save(); path(ANAL); x.clip(); x.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const k = i / 8; x.strokeStyle = `rgba(52,128,226,${0.75 - k * 0.25})`; x.lineWidth = 2.2 - k * 0.6; x.beginPath(); const y0 = 0.905 - k * 0.20;
    x.moveTo(...P(0.42, y0 - 0.045)); x.bezierCurveTo(...P(0.56, y0 + 0.035), ...P(0.74, y0 + 0.035), ...P(0.875, y0 - 0.14)); x.stroke(); }
  x.restore();
  path(ANAL); x.strokeStyle = 'rgba(70,150,240,0.9)'; x.lineWidth = 3; x.save(); x.clip(); x.stroke(); x.restore();
  // ---- the body ----
  path(BODY); { const g = x.createLinearGradient(...P(0.1, 0.5), ...P(0.8, 0.5)); g.addColorStop(0, '#2a3a86'); g.addColorStop(0.35, '#22307c'); g.addColorStop(1, '#1b2668'); x.fillStyle = g; x.fill(); }
  // the yellow lines: over the body and on up into the dorsal fin, each wavering a little in place and width
  x.save(); x.beginPath(); { const q = BODY.map(([u, v]) => P(u, v)), n = q.length; x.moveTo((q[0][0] + q[n - 1][0]) / 2, (q[0][1] + q[n - 1][1]) / 2); for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; x.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } }
  { const q = DORSAL.map(([u, v]) => P(u, v)), n = q.length; x.moveTo((q[0][0] + q[n - 1][0]) / 2, (q[0][1] + q[n - 1][1]) / 2); for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; x.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } } x.clip();
  x.lineCap = 'round';
  // (owner, from photographs) the lines slant: each rises toward the back, a little more steeply as it goes, on up into
  // the dorsal fin; evenly spaced, each wavering only slightly
  for (let i = 0; i < 30; i++) { const k = i / 29, y0 = 1.06 - k * 0.80 + (rnd() - 0.5) * 0.004, wv = 0.0010 + rnd() * 0.0012;
    for (const [col, lw] of [['rgba(226,170,20,0.55)', 9.0], ['#f1c723', 5.8], ['rgba(255,226,96,0.55)', 2.0]]) { x.strokeStyle = col; x.lineWidth = lw * (0.88 + 0.24 * Math.sin(i * 1.7));
      x.beginPath(); for (let s = 0; s <= 40; s++) { const t = s / 40, u = 0.28 + t * 0.64, v = y0 - 0.30 * t - 0.16 * t * t + Math.sin(t * 6 + i * 2.1) * wv; if (s === 0) x.moveTo(...P(u, v)); else x.lineTo(...P(u, v)); } x.stroke(); } }
  x.restore();
  // the dorsal's pale edge
  x.save(); path(DORSAL); x.clip(); x.strokeStyle = 'rgba(214,232,244,0.95)'; x.lineWidth = 7; x.beginPath(); x.moveTo(...P(0.27, 0.225)); x.bezierCurveTo(...P(0.40, 0.095), ...P(0.74, 0.03), ...P(0.878, 0.215)); x.quadraticCurveTo(...P(0.895, 0.27), ...P(0.85, 0.335)); x.stroke(); /* the outer edge only */ x.strokeStyle = 'rgba(60,140,230,0.8)'; x.lineWidth = 2; x.beginPath(); x.moveTo(...P(0.33, 0.185)); x.bezierCurveTo(...P(0.5, 0.1), ...P(0.75, 0.085), ...P(0.87, 0.24)); x.stroke(); x.restore();
  // the breast and belly under the lines: dark blue-black
  x.save(); path(BODY); x.clip();
  { const g = x.createRadialGradient(...P(0.21, 0.80), 0, ...P(0.21, 0.80), W * 0.19); g.addColorStop(0, 'rgba(8,10,30,1)'); g.addColorStop(0.7, 'rgba(10,13,36,0.95)'); g.addColorStop(1, 'rgba(10,13,36,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  // the face: pale blue-grey from the snout to behind the cheek, greener over the forehead
  const FACE = [[0.050, 0.540], [0.080, 0.455], [0.130, 0.370], [0.215, 0.265], [0.300, 0.230], [0.330, 0.330], [0.330, 0.470], [0.300, 0.600], [0.240, 0.700], [0.170, 0.700], [0.100, 0.620]];
  path(FACE); { const g = x.createLinearGradient(...P(0.06, 0.5), ...P(0.33, 0.45)); g.addColorStop(0, '#e6eef0'); g.addColorStop(0.55, '#cfdde4'); g.addColorStop(1, '#b9c9d6'); x.fillStyle = g; x.fill(); }
  { const g = x.createRadialGradient(...P(0.22, 0.27), 0, ...P(0.22, 0.27), W * 0.11); g.addColorStop(0, 'rgba(196,196,96,0.85)'); g.addColorStop(1, 'rgba(196,196,96,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  // the mask: a black band from the crown down through the eye and under the throat, a bright blue line down each side
  const MASK = [[0.185, 0.290], [0.235, 0.265], [0.262, 0.360], [0.262, 0.470], [0.240, 0.580], [0.200, 0.690], [0.150, 0.700], [0.170, 0.600], [0.188, 0.480], [0.180, 0.380]];
  for (const [col, lw] of [['#2f8ee8', 11], ['#0b0d15', 0]]) { path(MASK); if (lw) { x.strokeStyle = col; x.lineWidth = lw; x.stroke(); } else { x.fillStyle = col; x.fill(); } }
  // the shoulder patch: black, blue-edged, above the pectoral's root
  const PATCH = [[0.330, 0.330], [0.400, 0.345], [0.440, 0.430], [0.430, 0.540], [0.380, 0.610], [0.325, 0.585], [0.340, 0.470]];
  for (const [col, lw] of [['#2f8ee8', 10], ['#0c0e18', 0]]) { path(PATCH); if (lw) { x.strokeStyle = col; x.lineWidth = lw; x.stroke(); } else { x.fillStyle = col; x.fill(); } }
  // scales: rows of small crescents, darker along each lower edge; they catch the light through the relief, here only a hint
  x.globalAlpha = 0.10; x.strokeStyle = '#05071a'; x.lineWidth = 1.1;
  for (let r = 0; r < 44; r++) for (let q = 0; q < 46; q++) { const u = 0.33 + q * 0.0108 + (r % 2) * 0.0054, v = 0.20 + r * 0.0148; x.beginPath(); x.arc(...P(u, v), 6.2, -0.9, 0.9); x.stroke(); }
  x.globalAlpha = 1;
  // the mouth: small, pale-lipped, at the snout's tip
  x.strokeStyle = 'rgba(40,46,70,0.85)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...P(0.062, 0.545)); x.quadraticCurveTo(...P(0.085, 0.552), ...P(0.104, 0.540)); x.stroke();
  // the gill cover's edge and the cheek spine
  x.strokeStyle = 'rgba(60,80,120,0.5)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(...P(0.292, 0.36)); x.quadraticCurveTo(...P(0.325, 0.5), ...P(0.262, 0.655)); x.stroke();
  x.restore();
  // the eye: in the mask; a dark pupil, a narrow warm ring, the cornea's glint
  { const [ex, ey] = P(0.216, 0.415), r = 17; x.fillStyle = '#1a1208'; x.beginPath(); x.arc(ex, ey, r + 3, 0, 7); x.fill();
    const g = x.createRadialGradient(ex, ey, r * 0.5, ex, ey, r + 2); g.addColorStop(0, '#0a0806'); g.addColorStop(0.62, '#0a0806'); g.addColorStop(0.7, '#b0782a'); g.addColorStop(1, '#3c2810'); x.fillStyle = g; x.beginPath(); x.arc(ex, ey, r + 2, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.85)'; x.beginPath(); x.arc(ex - 5, ey - 6, 3.4, 0, 7); x.fill(); }
  // the tail's and pelvic's rays, the dorsal's too: fine darker lines along each fin
  x.save(); path(TAIL); x.clip(); x.strokeStyle = 'rgba(150,84,8,0.45)'; x.lineWidth = 1.4; for (let i = 0; i < 22; i++) { const k = i / 21; x.beginPath(); x.moveTo(...P(0.79, 0.445 + k * 0.11)); x.lineTo(...P(0.995, 0.36 + k * 0.28)); x.stroke(); } x.restore();
  // ---- the relief: how far each point stands out from the fish's middle plane ----
  const dw = 256, dh = 192, m = document.createElement('canvas'); m.width = dw; m.height = dh; const mx = m.getContext('2d'); mx.scale(dw / W, dh / H);
  const sv = x; // paint the body alone into the small canvas with the same path helper
  const body2 = (ctx) => { ctx.beginPath(); const q = BODY.map(([u, v]) => P(u, v)), n = q.length; ctx.moveTo((q[0][0] + q[n - 1][0]) / 2, (q[0][1] + q[n - 1][1]) / 2); for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } ctx.closePath(); };
  mx.fillStyle = '#fff'; body2(mx); mx.fill();
  const md = mx.getImageData(0, 0, dw, dh).data, inside = new Uint8Array(dw * dh); for (let i = 0; i < dw * dh; i++) inside[i] = md[i * 4 + 3] > 127 ? 1 : 0;
  // distance to the body's edge (two sweeps), then a dome: a plate with rounded edges, thickest ahead of the middle
  const distTo = (zero) => { const D = new Float32Array(dw * dh).fill(1e6); for (let i = 0; i < dw * dh; i++) if (zero(i)) D[i] = 0;
    for (let pass = 0; pass < 2; pass++) { for (let yy = 0; yy < dh; yy++) for (let xx = 0; xx < dw; xx++) { const i = yy * dw + xx; let d = D[i]; if (xx > 0) d = Math.min(d, D[i - 1] + 1); if (yy > 0) d = Math.min(d, D[i - dw] + 1); if (xx > 0 && yy > 0) d = Math.min(d, D[i - dw - 1] + 1.414); if (xx < dw - 1 && yy > 0) d = Math.min(d, D[i - dw + 1] + 1.414); D[i] = d; }
      for (let yy = dh - 1; yy >= 0; yy--) for (let xx = dw - 1; xx >= 0; xx--) { const i = yy * dw + xx; let d = D[i]; if (xx < dw - 1) d = Math.min(d, D[i + 1] + 1); if (yy < dh - 1) d = Math.min(d, D[i + dw] + 1); if (xx < dw - 1 && yy < dh - 1) d = Math.min(d, D[i + dw + 1] + 1.414); if (xx > 0 && yy < dh - 1) d = Math.min(d, D[i + dw - 1] + 1.414); D[i] = d; } }
    return D; };
  // a lens, not a ball: thickest through the middle third, thinning evenly to the back's and belly's edges; a fin is thick
  // and fleshy where it leaves the body and thins quickly to a sheet, so the body runs into its fins without a step
  const D = distTo((i) => !inside[i]), Dout = distTo((i) => inside[i]);
  let Dm = 1; for (let i = 0; i < dw * dh; i++) if (D[i] > Dm) Dm = D[i];
  const ad = x.getImageData(0, 0, W, H).data, alphaS = new Float32Array(dw * dh), Z = new Float32Array(dw * dh), ZMAX = 0.052, ZEDGE = 0.011;
  for (let yy = 0; yy < dh; yy++) for (let xx = 0; xx < dw; xx++) { const i = yy * dw + xx, a = ad[(Math.floor((yy + 0.5) * H / dh) * W + Math.floor((xx + 0.5) * W / dw)) * 4 + 3] / 255; alphaS[i] = a;
    const k = Math.min(1, D[i] / (Dm * 0.9)), dome = Math.pow(Math.sin(k * Math.PI / 2), 0.85), ux = xx / dw, front = 0.72 + 0.28 * Math.exp(-Math.pow((ux - 0.36) / 0.3, 2));
    Z[i] = inside[i] ? ZEDGE + (ZMAX - ZEDGE) * dome * front : a > 0.3 ? 0.003 + (ZEDGE - 0.003) * Math.exp(-Dout[i] / 5) : 0; }
  for (let it = 0; it < 5; it++) { const T = Z.slice(); for (let yy = 1; yy < dh - 1; yy++) for (let xx = 1; xx < dw - 1; xx++) { const i = yy * dw + xx; Z[i] = (T[i] * 4 + T[i - 1] + T[i + 1] + T[i - dw] + T[i + dw]) / 8; } }
  const at = (A) => (u, v) => { const fx = Math.max(0, Math.min(dw - 1.001, u * dw - 0.5)), fy = Math.max(0, Math.min(dh - 1.001, v * dh - 0.5)), x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, i = y0 * dw + x0;
    return (A[i] * (1 - tx) + A[i + 1] * tx) * (1 - ty) + (A[i + dw] * (1 - tx) + A[i + dw + 1] * tx) * ty; };
  const zAt = at(Z), aAt = at(alphaS);
  // the normal map (512 x 384): the dome's slope, the scales as fine bumps on the body, the rays as ridges on the fins;
  // its fourth channel says how wet-bright each part is (scales shine, fins hardly, the eye most)
  const nw = 512, nh = 384, nc = document.createElement('canvas'); nc.width = nw; nc.height = nh; const nx = nc.getContext('2d'), id = nx.createImageData(nw, nh), nd = id.data;
  const hgt = (u, v) => { let h = zAt(u, v); const ins = h > 0.0125;
    if (ins) { const r = (v - 0.20) / 0.0148, q = (u - 0.33) / 0.0108 - (Math.floor(r) % 2) * 0.5, fx = q - Math.floor(q) - 0.5, fy = r - Math.floor(r) - 0.5; h += 0.0006 * Math.max(0, 1 - (fx * fx + fy * fy) * 3.2) * (u > 0.31 ? 1 : 0.25); }
    else h += 0.0007 * Math.sin((u * 0.35 + v) * 330) * (aAt(u, v) > 0.5 ? 1 : 0);
    return h; };
  for (let yy = 0; yy < nh; yy++) for (let xx = 0; xx < nw; xx++) { const u = (xx + 0.5) / nw, v = (yy + 0.5) / nh, e = 1 / nw;
    const dzdu = (hgt(u + e, v) - hgt(u - e, v)) / (2 * e), dzdv = (hgt(u, v + e) - hgt(u, v - e)) / (2 * e) / 0.75;
    // local x runs toward the head (u falls), local y up (v falls)
    let n0 = dzdu, n1 = dzdv, n2 = 1; const l = Math.hypot(n0, n1, n2); n0 /= l; n1 /= l; n2 /= l;
    const k = (yy * nw + xx) * 4, ins = zAt(u, v) > 0.0125, de = Math.hypot(u - 0.216, (v - 0.415) * 0.75);
    nd[k] = (n0 * 0.5 + 0.5) * 255; nd[k + 1] = (n1 * 0.5 + 0.5) * 255; nd[k + 2] = (n2 * 0.5 + 0.5) * 255; nd[k + 3] = (de < 0.02 ? 1 : ins ? 0.55 : 0.12) * 255; }
  nx.putImageData(id, 0, 0);
  // (WebGL 1 only smooths a picture at every size when its sides are powers of two)
  const sq = (src, n) => { const o = document.createElement('canvas'); o.width = o.height = n; o.getContext('2d').drawImage(src, 0, 0, n, n); return o; };
  return { albedo: sq(c, 1024), normal: sq(nc, 512), zAt, aAt };
}
export function buildAngelfish(R, small) { // small: a fish a few dozen pixels long needs a tenth of the triangles
  const A = paintAngelfish();
  // the texture runs nose (left) to tail; along the body for the swim wave: the head stiff, the tail free
  const mesh = shell(A.zAt, A.aAt, { gw: small ? 20 : 56, gh: small ? 15 : 42, w: 1, h: 0.75, alongOf: (ux) => Math.max(0, (ux - 0.12) / 0.86) });
  const S = { h: R.mesh(mesh), tex: R.tex(A.albedo, 0), nrm: R.tex(A.normal, 1), art: A };
  // the pectoral fins: clear, faintly yellow, rowing; hinged just behind the gill cover
  S.pec = [1, -1].map((s) => { const z0 = s * (A.zAt(0.31, 0.60) + 0.004), hx = 0.5 - 0.31, hy = (0.5 - 0.60) * 0.75;
    const A0 = [hx, hy + 0.03, z0], B0 = [hx, hy - 0.035, z0], T = [hx - 0.15, hy - 0.03, z0 + s * 0.075];
    return R.mesh(sheet((k) => { const p = [A0[0] + (T[0] - A0[0]) * k, A0[1] + (T[1] - A0[1]) * k + 0.03 * Math.sin(k * Math.PI), A0[2] + (T[2] - A0[2]) * k]; return p; }, (k) => [B0[0] + (T[0] - B0[0]) * k, B0[1] + (T[1] - B0[1]) * k - 0.03 * Math.sin(k * Math.PI), B0[2] + (T[2] - B0[2]) * k], 8, () => 0.15, 0.03)); });
  return S;
}
export function drawAngelfish(R, S, model, o) {
  R.bindTex(S.tex, 0, 'uTex'); R.bindTex(S.nrm, 1, 'uNrm');
  // it rows with its pectorals and only wags its tail gently: the body's wave is small and mostly at the back
  R.set({ uModel: model, uSwim: [o.phase, 0.045, 0.0, 4.2], uBend: o.bend || 0, uFlut: 0, uPulse: 0, uMode: 2, uTwo: 0, uAlpha: 1, uDetail: o.detail ?? 1 });
  R.draw(S.h);
}
export function drawAngelPecs(R, S, model, o) { // drawn after the solid things, blended
  R.set({ uModel: model, uSwim: [o.phase, 0.045, 0.0, 4.2], uBend: o.bend || 0, uFlut: 1.6, uPulse: 0, uFlash: 0, uMode: 3, uTwo: 1, uColA: [0.86, 0.80, 0.42], uColB: [0.95, 0.92, 0.70], uColC: [0.2, 1.0, 0], uAlpha: 0.22 });
  for (const p of S.pec) R.draw(p);
}
