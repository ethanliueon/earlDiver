// (7.15.0, owner; docs/PLAN_FISH.md) The animals' new renderer, as the rooms use it. An animal is drawn by WebGL into one
// small hidden canvas (a solid, lit body that turns through any angle and swims the way its kind does), and that picture
// is laid into the room's own 2D picture at the animal's place, so the glass, the chambers, dragging and the tags stay as
// they are. A species with a painter (a3d_paint.js PAINTED) is its new painting; any other swimming animal is made from
// its old drawing (flatter, but it turns and is lit all the same). If WebGL is missing or fails, canDraw says no and the
// room draws the old way; nothing depends on it.
import { makeGL, pose, shell, sheet } from './a3d_gl.js';
import { PAINTED, SWIM, swimOf, SKINS } from './a3d_paint.js';
import { drawSpecies, speciesBox, setIconHook } from './creatures_draw.js';
import { setPainted } from './biolight.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// (7.33.2) the animals made from their old drawing when they have no painter (moved here from the old 2.5D body code,
// js/body_proj.js, when that was removed): the ones that swim and turn; plants, shells, crabs, jellies, octopus, squid and
// rays keep their flat drawing
const SHAPES = new Set([
  'fish',
  'stone',
  'frog',
  'box',
  'eel',
  'billfish',
  'mola',
  'oarfish',
  'angler',
  'ratfish',
  'hatchet',
  'fangtooth',
  'viper',
  'dragon',
  'barreleye',
  'gulper',
  'swallower',
  'blob',
  'rattail',
  'pipefish',
  'turtle',
  'sperm',
  'dolphin',
  'orca',
  'sleeper',
  'shark',
  'mirrorfish',
  'gloweel',
  'emberangler'
]);
// how wide the body is for its depth, by family (a disc fish thin as a plate, a tuna nearly round) or by kind
const WIDTH = {
  disc: 0.3,
  tang: 0.32,
  damsel: 0.4,
  goby: 0.66,
  scorp: 0.6,
  parrot: 0.5,
  wrasse: 0.44,
  puffer: 0.85,
  trigger: 0.4,
  snapper: 0.48,
  grouper: 0.56,
  pike: 0.6,
  jack: 0.42,
  herring: 0.46,
  tuna: 0.7,
  salmon: 0.56,
  cod: 0.58,
  sculpin: 0.7,
  wolf: 0.6,
  squirrel: 0.5,
  blenny: 0.66,
  needle: 0.85
};
const KIND_W = {
  eel: 0.72,
  billfish: 0.55,
  mola: 0.28,
  oarfish: 0.3,
  angler: 0.85,
  hatchet: 0.28,
  mirrorfish: 0.3,
  sperm: 0.8,
  dolphin: 0.78,
  orca: 0.8,
  turtle: 0.5,
  shark: 0.78,
  sleeper: 0.8,
  box: 0.7,
  frog: 0.8,
  stone: 0.7,
  blob: 0.85,
  gloweel: 0.7
};
const widthOf = (v) => (v.s === 'fish' ? (WIDTH[v.fam] ?? 0.48) : (KIND_W[v.s] ?? 0.6));
let R = null,
  cv = null,
  failed = false,
  tick = 0,
  fTick = 0;
const MODELS = new Map(),
  MAX = 64,
  BUDGET = 150e6,
  BIG = typeof screen !== 'undefined' && Math.max(screen.width, screen.height) > 1100,
  CW = BIG ? 2048 : 1024,
  CH = CW; /* (7.17.0) the hidden canvas: a phone's is a quarter the size (its animals are small on screen) */
function ready() {
  if (failed) return false;
  if (R) return true;
  try {
    cv = document.createElement('canvas');
    cv.width = CW;
    cv.height = CH;
    cv.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      failed = true;
    });
    cv.addEventListener('webglcontextrestored', () => {
      try {
        MODELS.clear();
        R = makeGL(cv, true);
        failed = !R;
      } catch (e2) {
        failed = true;
      }
    }); /* (7.24.0) iOS takes the GPU away when the app goes to the background: on its return everything is built again (before, the old drawings stayed until a reload) */
    R = makeGL(cv, true);
    if (!R) failed = true;
  } catch (e) {
    failed = true;
  }
  return !failed;
}
export const painted = (sp) => !!PAINTED[sp.id];
// (7.31.0) one of a kind's posed sequences: how fast, how many pictures, played once or round
export const seqOf = (sp, name) => {
  const PD = PAINTED[sp.id],
    q = PD && PD.seq && PD.seq[name];
  return q ? { fps: q.fps, n: q.poses.length, once: !!q.once } : null;
};
// (7.28.1) is this kind built, with its baked sequence (if it has one) arrived? `build`: build it now if it is not
export function settled(sp, build) {
  if (failed || !ready()) return false;
  try {
    let M = MODELS.get(sp.id);
    if (!M || (M.wait && M.wait.ready)) {
      if (!build) return false;
      M = model(sp);
    }
    return !M.wait;
  } catch (e) {
    return false;
  }
}
export const canDraw = (sp) => !failed && !!(sp && sp.v) && !sp.v.sq && !!(PAINTED[sp.id] || SHAPES.has(sp.v.s));

// an animal without a painter: its old drawing as the picture, its relief from its own silhouette (a lens as thick as its
// family is wide; thin parts stay thin)
function artFromDrawing(sp) {
  const B = speciesBox(sp),
    pad = 0.04,
    W = 1024,
    L = W / (B.w + pad * 2),
    H = Math.min(1024, Math.max(64, Math.ceil(((B.h + pad * 2) * L) / 2) * 2));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  x.translate(W / 2 - (B.x0 + B.w / 2) * L, H / 2 - (B.y0 + B.h / 2) * L);
  drawSpecies(x, sp, L, 1.3, 0, 0);
  if (SKINS[sp.id]) {
    // (7.17.7, owner) the old drawing kept, its hide worked over: the detail goes only where the drawing is solid and dark
    const d = document.createElement('canvas');
    d.width = W;
    d.height = H;
    const dx = d.getContext('2d');
    let sd = 7 + sp.id;
    SKINS[sp.id](dx, W, H, () => (sd = (sd * 16807) % 2147483647) / 2147483647);
    const A0 = x.getImageData(0, 0, W, H),
      D0 = dx.getImageData(0, 0, W, H),
      a = A0.data,
      q = D0.data;
    for (let i = 0; i < a.length; i += 4) {
      const lum = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11;
      if (a[i + 3] < 240 || lum > 62) {
        q[i + 3] = 0;
        continue;
      }
      q[i + 3] = q[i + 3] * Math.min(1, (62 - lum) / 22);
    }
    dx.putImageData(D0, 0, 0);
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.drawImage(d, 0, 0);
  }
  const dw = 256,
    dh = Math.max(16, Math.round((256 * H) / W)),
    m = document.createElement('canvas');
  m.width = dw;
  m.height = dh;
  const mx = m.getContext('2d');
  mx.drawImage(c, 0, 0, dw, dh);
  const md = mx.getImageData(0, 0, dw, dh).data,
    N = dw * dh,
    A = new Float32Array(N),
    D = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    A[i] = md[i * 4 + 3] / 255;
    D[i] = A[i] > 0.55 ? 1e6 : 0;
  }
  for (let pass = 0; pass < 2; pass++) {
    for (let yy = 0; yy < dh; yy++)
      for (let xx = 0; xx < dw; xx++) {
        const i = yy * dw + xx;
        let d = D[i];
        if (xx > 0) d = Math.min(d, D[i - 1] + 1);
        if (yy > 0) d = Math.min(d, D[i - dw] + 1);
        if (xx > 0 && yy > 0) d = Math.min(d, D[i - dw - 1] + 1.414);
        if (xx < dw - 1 && yy > 0) d = Math.min(d, D[i - dw + 1] + 1.414);
        D[i] = d;
      }
    for (let yy = dh - 1; yy >= 0; yy--)
      for (let xx = dw - 1; xx >= 0; xx--) {
        const i = yy * dw + xx;
        let d = D[i];
        if (xx < dw - 1) d = Math.min(d, D[i + 1] + 1);
        if (yy < dh - 1) d = Math.min(d, D[i + dw] + 1);
        if (xx < dw - 1 && yy < dh - 1) d = Math.min(d, D[i + dw + 1] + 1.414);
        if (xx > 0 && yy < dh - 1) d = Math.min(d, D[i + dw - 1] + 1.414);
        D[i] = d;
      }
  }
  let Dm = 1;
  for (let i = 0; i < N; i++) if (D[i] > Dm) Dm = D[i];
  const zmax = (Dm / dw) * widthOf(sp.v),
    Z = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const k = Math.min(1, D[i] / (Dm * 0.92));
    Z[i] = A[i] > 0.55 ? 0.004 + zmax * Math.pow(Math.sin((k * Math.PI) / 2), 0.9) : A[i] > 0.2 ? 0.003 : 0;
  }
  for (let it = 0; it < 4; it++) {
    const T = Z.slice();
    for (let yy = 1; yy < dh - 1; yy++)
      for (let xx = 1; xx < dw - 1; xx++) {
        const i = yy * dw + xx;
        Z[i] = (T[i] * 4 + T[i - 1] + T[i + 1] + T[i - dw] + T[i + dw]) / 8;
      }
  }
  const at = (Ar) => (u, v) => {
    const fx = clamp(u * dw - 0.5, 0, dw - 1.001),
      fy = clamp(v * dh - 0.5, 0, dh - 1.001),
      x0 = Math.floor(fx),
      y0 = Math.floor(fy),
      tx = fx - x0,
      ty = fy - y0,
      i = y0 * dw + x0;
    return (Ar[i] * (1 - tx) + Ar[i + 1] * tx) * (1 - ty) + (Ar[i + dw] * (1 - tx) + Ar[i + dw + 1] * tx) * ty;
  };
  const zAt = at(Z),
    aAt = at(A),
    asp = H / W,
    nw = 256,
    nh = 256,
    nc = document.createElement('canvas');
  nc.width = nw;
  nc.height = nh;
  const nx = nc.getContext('2d'),
    id = nx.createImageData(nw, nh),
    nd = id.data;
  for (let yy = 0; yy < nh; yy++)
    for (let xx = 0; xx < nw; xx++) {
      const u = (xx + 0.5) / nw,
        v = (yy + 0.5) / nh,
        e = 1.5 / nw;
      let n0 = (zAt(u + e, v) - zAt(u - e, v)) / (2 * e),
        n1 = (zAt(u, v + e) - zAt(u, v - e)) / (2 * e) / asp,
        n2 = 1;
      const l = Math.hypot(n0, n1, n2),
        k = (yy * nw + xx) * 4;
      nd[k] = ((n0 / l) * 0.5 + 0.5) * 255;
      nd[k + 1] = ((n1 / l) * 0.5 + 0.5) * 255;
      nd[k + 2] = ((n2 / l) * 0.5 + 0.5) * 255;
      nd[k + 3] = 0.28 * 255;
    }
  nx.putImageData(id, 0, 0);
  const SQ = (sp.len || 1) < 1.2 ? 512 : 1024,
    sq = document.createElement('canvas');
  sq.width = sq.height = SQ;
  sq.getContext('2d').drawImage(
    c,
    0,
    0,
    SQ,
    SQ
  ); /* (7.17.0) an animal that is never large on screen: a quarter of the picture (many kinds are held at once in the sea) */
  return { albedo: sq, normal: nc, zAt, aAt, aspect: asp, span: B.w + pad * 2, oy: 0 };
}
const PEND = []; // models whose later poses are still to be painted
// (7.26.1) baked sequences (tools/bake_seq.cjs -> assets/seq/<id>_a.webp the pictures, _n.webp their relief, _z.png their
// heights, index.json): made in advance, loaded the first time the animal is met. Until its three files have come the
// animal is drawn from its still picture; then it is built again from the sheet (no painting in the browser at all)
const SEQ_URL = new URL('../assets/seq/', import.meta.url).href;
let SEQ_IDX = null;
const BAKED = new Map();
if (typeof fetch === 'function')
  fetch(SEQ_URL + 'index.json')
    .then((r) => (r.ok ? r.json() : {}))
    .then((j) => {
      SEQ_IDX = j;
    })
    .catch(() => {
      SEQ_IDX = {};
    });
function baked(id) {
  if (!SEQ_IDX || !SEQ_IDX[id]) return null;
  let B = BAKED.get(id);
  if (B) return B;
  B = { meta: SEQ_IDX[id], ready: false, n: 0 };
  BAKED.set(id, B);
  const img = (suf) => {
    const im = new Image();
    im.onload = () => {
      if (++B.n === 3) {
        try {
          const m = B.meta,
            zc = document.createElement('canvas');
          zc.width = B.z.width;
          zc.height = B.z.height;
          const zx = zc.getContext('2d');
          zx.drawImage(B.z, 0, 0);
          const d = zx.getImageData(0, 0, zc.width, zc.height).data,
            N = zc.width * zc.height;
          B.Z = new Float32Array(N);
          B.Al = new Float32Array(N);
          for (let i = 0; i < N; i++) {
            B.Z[i] = ((d[i * 4] * 256 + d[i * 4 + 2]) / 65535) * m.zmax;
            B.Al[i] = d[i * 4 + 1] / 255;
          }
          B.zW = zc.width;
          B.ready = true;
        } catch (e) {
          B.failed = true;
        }
      }
    };
    im.onerror = () => {
      B.failed = true;
    };
    im.src = SEQ_URL + id + suf + '?v=' + B.meta.v;
    return im;
  };
  B.a = img('_a.webp');
  B.nm = img('_n.webp');
  B.z = img('_z.png');
  return B;
}
// one frame's heights and coverage as functions over its own picture (0..1 both ways), read from the baked height sheet
function bakedArt(B, k) {
  const m = B.meta,
    x0 = (k % m.cols) * m.zw,
    y0 = Math.floor(k / m.cols) * m.zh,
    at = (Ar) => (u, v) => {
      const fx = clamp(u * m.zw - 0.5, 0, m.zw - 1.001),
        fy = clamp(v * m.zh - 0.5, 0, m.zh - 1.001),
        xa = Math.floor(fx),
        ya = Math.floor(fy),
        tx = fx - xa,
        ty = fy - ya,
        i = (y0 + ya) * B.zW + x0 + xa;
      return (Ar[i] * (1 - tx) + Ar[i + 1] * tx) * (1 - ty) + (Ar[i + B.zW] * (1 - tx) + Ar[i + B.zW + 1] * tx) * ty;
    };
  return { zAt: at(B.Z), aAt: at(B.Al), aspect: m.aspect };
}
const seqPoses = (seq) => {
  const poses = [],
    names = {};
  for (const k in seq) {
    names[k] = [poses.length, seq[k].poses.length, seq[k].fps, !!seq[k].once];
    poses.push(...seq[k].poses);
  }
  return { poses, names };
};
// one pose's picture into its cell of the sheet (a 2 px margin all round, so neighbours never bleed), its body kept
function seqPut(M, A, mesh) {
  const Q = M.seq,
    k = Q.next++,
    cx = (k % Q.cols) * Q.cw,
    cy = Math.floor(k / Q.cols) * Q.ch;
  Q.alb.getContext('2d').drawImage(A.albedo, cx + 2, cy + 2, Q.cw - 4, Q.ch - 4);
  Q.nrm.getContext('2d').drawImage(A.normal, cx + 2, cy + 2, Q.cw - 4, Q.ch - 4);
  Q.fr[k] = { h: mesh, uv: [(cx + 2) / Q.alb.width, (cy + 2) / Q.alb.height, (Q.cw - 4) / Q.alb.width, (Q.ch - 4) / Q.alb.height] };
  R.freeTex(M.tex);
  R.freeTex(M.nrm);
  M.tex = R.tex(Q.alb, 0);
  M.nrm = R.tex(Q.nrm, 1);
}
function seqStep() {
  while (PEND.length && (!MODELS.has(PEND[0].id) || MODELS.get(PEND[0].id) !== PEND[0] || PEND[0].seq.next >= PEND[0].seq.poses.length)) PEND.shift();
  const M = PEND[0];
  if (!M) return;
  const Q = M.seq,
    A = Q.paint(Q.poses[Q.next]);
  seqPut(M, A, R.mesh(shell(A.zAt, A.aAt, { gw: Q.gw, gh: Q.gh, w: 1, h: Q.aspect, alongOf: Q.alongOf })));
}
// which frame to show: o.seq its sequence (swim, rest, startle ...), o.seqT the seconds into it; a sequence played once (a startle) gives way to the
// swim when it ends
function seqFrame(M, o, t) {
  const Q = M.seq;
  let N = Q.names[o.seq] || (o.seq === 'startle' ? Q.names.swim : null) || Q.names.rest || Q.names.swim,
    T = o.seqT ?? t;
  /* an animal with no startle of its own simply swims off */ if (N[3] && T * N[2] >= N[1]) {
    N = Q.names.swim;
    T = t;
  }
  // (10.7.0, owner: "some things in the game, like the animations, literally look like 6 FPS or 10 FPS... all animation
  // sequences need to look smooth") a sequence is 6 to 10 poses a second (3 to 5 at rest), and the game went from one
  // pose to the next in a step. It shows two now: the pose it is in and the one it is going to (o._nx asks for that
  // one), and frameBlit lays them over each other by how far between them the clock is (M._f), so one pose melts into
  // the next and the motion reads at the screen's own rate.
  const fl = Math.floor(T * N[2]),
    base = fl + (o._nx ? 1 : 0);
  if (!o._nx) M._f = N[1] > 1 && !(N[3] && fl >= N[1] - 1) ? T * N[2] - fl : 0;
  let k = N[0] + (N[3] ? Math.min(N[1] - 1, base) : ((base % N[1]) + N[1]) % N[1]);
  while (k > 0 && !Q.fr[k]) k--;
  return Q.fr[k];
}
const NO_BAKE = typeof location !== 'undefined' && /[?&]nobake\b/.test(location.search);
let BLANK = null;
if (typeof document !== 'undefined') {
  BLANK = document.createElement('canvas');
  BLANK.width = BLANK.height = 2;
}
export const seqCell = (sp, aspect = 1) =>
  Math.round(((sp.len || 1) >= 0.5 ? 384 : (sp.len || 1) >= 0.15 ? 256 : 192) / Math.max(1, aspect) / 8) *
  8; /* (7.26.4) an upright picture's frame is narrower, so its longer side keeps the same size (a jellyfish's sheet was four times too large) */ /* (7.26.3) a small floor animal's frames are small: lit like the rest (plain, unlit frames were not worth a second way of drawing) */ /* a frame's width on the sheet: a small animal's is smaller */
function dropModel(id, q) {
  R.free(q.h);
  if (q.hFar !== q.h) R.free(q.hFar);
  R.freeTex(q.tex);
  R.freeTex(q.nrm);
  if (q.seq) q.seq.fr.forEach((f) => f && f.h !== q.h && R.free(f.h));
  if (q.pec) q.pec.forEach(R.free);
  if (q.planes) q.planes.forEach((pl) => pl.m.forEach(R.free));
  MODELS.delete(id);
}
function model(sp, now) {
  let M = MODELS.get(sp.id);
  if (M && M.wait && (M.wait.ready || M.wait.failed || now)) {
    dropModel(sp.id, M);
    M = null;
  }
  /* its baked sequence has come: built again from it */ if (M) {
    M.used = ++tick;
    return M;
  }
  // (10.7.0, owner: "baking the animals, yes") every painted animal has its picture, its relief and its heights in files
  // now (tools/bake_animals.cjs for the ones with one picture, tools/bake_seq.cjs for the posed ones), so the phone
  // paints none of them. While a kind's three files are on their way it is simply not there yet (`hold`: a body with
  // nothing on it; kinds are asked for before they come into view), where it used to be painted in the browser first
  // and built again when the files came. A still picture for a page (`now`) does not wait: it is painted.
  const PD = PAINTED[sp.id],
    BK = PD && !NO_BAKE && SEQ_IDX && SEQ_IDX[sp.id] && (PD.seq ? !SEQ_IDX[sp.id].single : SEQ_IDX[sp.id].single) ? baked(sp.id) : null,
    BKr = BK && BK.ready ? BK : null,
    hold = BK && !BK.ready && !BK.failed && !now;
  let SQ0 = PD && PD.seq && !(BK && !BK.ready && !BK.failed) ? seqPoses(PD.seq) : null;
  let A;
  if (hold) {
    SQ0 = null;
    A = { zAt: () => 0.01, aAt: () => 0, aspect: BK.meta.aspect || 0.5, albedo: BLANK, normal: BLANK };
    const B = speciesBox(sp);
    A.span = (B.w / 0.93) * ((PD && PD.spanK) || 1);
  } else if (BKr) {
    A = bakedArt(BKr, 0);
    if (BK.meta.single) {
      A.albedo = BKr.a;
      A.normal = BKr.nm;
    } else A.albedo = A.normal = BLANK;
    const B = speciesBox(sp);
    A.span =
      (B.w / 0.93) *
      ((PD && PD.spanK) || 1); /* (7.29.1) spanK: a painting wider or narrower than the old drawing's box (a clump where one tube stood) */
  } else if (PD) {
    A = PD.paint(SQ0 ? SQ0.poses[0] : undefined);
    const B = speciesBox(sp);
    A.span =
      (B.w / 0.93) *
      ((PD && PD.spanK) || 1); /* (7.29.1) spanK: a painting wider or narrower than the old drawing's box (a clump where one tube stood) */
  } else A = artFromDrawing(sp);
  const head = PD ? 0.12 : 0.18,
    gw = 44,
    gh = Math.max(10, Math.round(44 * A.aspect));
  const alongOf = (ux) => Math.max(0, (ux - head) / (1 - head)),
    fw = 18,
    fh = Math.max(6, Math.round(18 * A.aspect));
  M = {
    h: R.mesh(shell(A.zAt, A.aAt, { gw, gh, w: 1, h: A.aspect, alongOf })),
    hFar: R.mesh(shell(A.zAt, A.aAt, { gw: fw, gh: fh, w: 1, h: A.aspect, alongOf })),
    /* (7.17.2) the far body: a sixth of the triangles */ tex: R.tex(A.albedo, 0),
    nrm: R.tex(A.normal, 1),
    aspect: A.aspect,
    span: A.span,
    swim: SWIM[swimOf(sp)] || SWIM.tail,
    used: ++tick,
    pec: null,
    pecCol: null,
    flut: (PD && PD.flut) ?? 0.012,
    fin: (PD && PD.fin) ?? Math.max(0.03, ((PD && PD.flut) || 0) * 1.6),
    finDrive: (PD && PD.finDrive) || 0,
    pump: (PD && PD.pump) || [0, 1, 1],
    comb: (PD && PD.comb) || 0,
    /* (8.0.0) pump: a side-on bell or a salp's barrel; comb: a comb jelly's rows */ /* (fish-motion) fin: how far the fins' rays rock (a share of its length, at a ray's tip); finDrive: the fins do the swimming, their ripple timed by its pace */ rip: (PD &&
      PD.rip) || [5, 9],
    loose: (PD && PD.loose) ?? 1,
    lie: (PD && PD.lie) || 0,
    wing: (PD && PD.wing) || 0,
    bell: (PD && PD.bell) || [0, 1],
    vert: (PD && PD.vert) || 0,
    planes: null,
    slant: [0, 0],
    mot: (PD && PD.mot) || [0, 0, 0],
    split: (PD && PD.split) || [0, -1, 9],
    cen: (PD && PD.cen) || [0, 0, 0]
  };
  // (7.26.0, owner: "literally make an animation sequence ... each baked frame its own animal, the game alternating between
  // them") posed frames: the animal is painted once for every pose of its sequences (PAINTED's seq), each frame a body of
  // its own, all of them on one shared sheet (so in memory it is one animal). The first pose is built now, the others one
  // at a time over the next frames (seqStep); until a pose is ready the nearest ready one is shown. To be baked to files.
  if (SQ0) {
    const cw = seqCell(sp, A.aspect),
      ch = Math.round(cw * A.aspect),
      n = SQ0.poses.length,
      cols = Math.floor(2048 / cw),
      rows = Math.ceil(n / cols),
      p2 = (v) => {
        let q = 64;
        while (q < v) q *= 2;
        return q;
      },
      mk = () => {
        const c = document.createElement('canvas');
        c.width = 2048;
        c.height = p2(rows * ch);
        return c;
      }; /* the sheet's sides are powers of two (WebGL 1 cannot scale down any other size: it drew black) */
    if (BKr) {
      const m = BKr.meta;
      M.seq = Object.assign(SQ0, { fr: [], next: n });
      if (!PD.seqSwim) M.mot = [3, 0, 0];
      R.free(M.hFar);
      M.hFar = M.h;
      R.freeTex(M.tex);
      R.freeTex(M.nrm);
      M.tex = R.tex(BKr.a, 0);
      M.nrm = R.tex(BKr.nm, 1);
      for (let k = 0; k < n; k++) {
        const Ak = k ? bakedArt(BKr, k) : A,
          cx = (k % m.cols) * m.cw,
          cy = Math.floor(k / m.cols) * m.ch;
        M.seq.fr[k] = {
          h: k ? R.mesh(shell(Ak.zAt, Ak.aAt, { gw, gh, w: 1, h: A.aspect, alongOf })) : M.h,
          uv: [(cx + 2) / m.W, (cy + 2) / m.H, (m.cw - 4) / m.W, (m.ch - 4) / m.H]
        };
      }
    } else {
      M.seq = Object.assign(SQ0, { cw, ch, cols, rows, alb: mk(), nrm: mk(), fr: [], next: 0, gw, gh, alongOf, aspect: A.aspect, paint: PD.paint });
      if (!PD.seqSwim) M.mot = [3, 0, 0];
      /* (7.28.0) seqSwim: the frames only change the picture (a jaw opening); the body still swims by the shader */ R.free(M.hFar);
      M.hFar = M.h;
      seqPut(M, A, M.h);
      PEND.push(M);
    }
  }
  if (BK && !BK.ready && !BK.failed && !now) M.wait = BK;
  if (M.seq && !PD.seqSwim) M.bell = [0, 1]; /* (7.26.4) a posed jelly's pulse is in its frames */
  if (M.mot[0]) {
    M.swim = [0, 0, 1, 1];
    if (M.cen.length < 3) M.cen = [M.cen[0], M.cen[1], 0];
    M.cen = [M.cen[0], M.cen[1] * A.aspect, M.cen[2]];
    M.split = [M.split[0], M.split[1], M.split[2] * (Math.abs(M.split[1]) > 0.9 ? A.aspect : 1)];
  } /* (7.25.0) its own way of moving: no fish's wave at all; cen and an up-down split are given in picture heights */
  // (7.24.0, owner: a dolphin's fins vanished and came back; "have fish swim on a slant?") every swimmer is held a little
  // turned toward us (its head nearer, its back tipped our way), so its body has depth and its level parts (flukes,
  // flippers) show as shapes instead of lines. How far is the animal's own: a long body takes the most, a deep disc of a
  // fish only a little (it would look skewed), and what is painted facing us or from above (a crab, a star, a ray) none.
  {
    const sw = swimOf(sp),
      kk = clamp(1.5 - A.aspect * 1.8, 0.3, 1);
    M.slant = PD && PD.slant ? PD.slant : M.lie || sw === 'box' ? [0, 0] : [0.22 * kk, 0.1 * kk];
  }
  // (7.24.0) level parts as real sheets (PAINTED's planes: [u, v, root chord, sweep, reach, drop, colour]), one each side
  if (PD && PD.planes)
    M.planes = PD.planes.map(([pu, pv, ch, sw, out, drop, col]) => ({
      col,
      m: [1, -1].map((s) => {
        const z0 = s * Math.max(0, A.zAt(pu, pv) - 0.006),
          hx = 0.5 - pu,
          hy = (0.5 - pv) * A.aspect,
          al = (x) => alongOf(0.5 - x);
        return R.mesh(
          sheet(
            (k) => [hx + ch * 0.35 - k * sw, hy - drop * k, z0 + s * out * k],
            (k) => [hx - ch * 0.65 - k * sw * 0.72 - ch * 0.2 * Math.sin(k * Math.PI), hy - drop * k, z0 + s * out * k],
            8,
            al,
            0
          )
        );
      })
    })); /* (7.19.0) flut: how far loose parts ripple; rip: the ripple's pace and waves; loose: how far they trail the body's wave; lie: a flatfish's roll onto its side (its picture is its upper side); wing: a ray's wingbeat */
  if (PD && PD.pec) {
    const [pu, pv, col] = PD.pec;
    M.pecCol = col;
    M.pec = [1, -1].map((s) => {
      const z0 = s * (A.zAt(pu, pv) + 0.004),
        hx = 0.5 - pu,
        hy = (0.5 - pv) * A.aspect,
        A0 = [hx, hy + 0.03, z0],
        B0 = [hx, hy - 0.035, z0],
        T = [hx - 0.15, hy - 0.03, z0 + s * 0.075];
      return R.mesh(
        sheet(
          (k) => [A0[0] + (T[0] - A0[0]) * k, A0[1] + (T[1] - A0[1]) * k + 0.03 * Math.sin(k * Math.PI), A0[2] + (T[2] - A0[2]) * k],
          (k) => [B0[0] + (T[0] - B0[0]) * k, B0[1] + (T[1] - B0[1]) * k - 0.03 * Math.sin(k * Math.PI), B0[2] + (T[2] - B0[2]) * k],
          8,
          () => 0.15,
          0.03
        )
      );
    });
  }
  if (PD && A.glow && A.glow.length && !M.org) {
    M.org = true; /* (7.17.1) its painted organs are its lights in the sea: [along, across, size, group, colour] in the body's own lengths */
    if (!sp.v.glow) {
      const c = (A.glow.find((q) => q[3]) || [])[3] || [150, 200, 236];
      sp.v.glow = '#' + c.map((n) => n.toString(16).padStart(2, '0')).join('');
    } /* (7.17.3) a painting with light organs makes its animal one that glows in the sea */
    setPainted(
      sp,
      A.glow.map(
        ([u, v, r, col]) => [
          (0.5 - u) * A.span,
          (v - 0.5) * A.aspect * A.span,
          clamp((r * A.span * (sp.len || 0.3)) / 0.017, 0.4, r > 0.009 ? 1.8 : 0.9),
          r > 0.009 ? 2 : 0,
          col && r > 0.009 && col[0] > col[1] * 1.5 && col[0] > col[2] * 1.5
            ? col
            : null /* (7.24.0, owner: "most deep sea bioluminescence is blue ... blue pinpricks, not blinding light particles") every organ is a small blue point; only a truly red one (the dragonfish's) keeps its colour; a lure is a little larger, never a blob */
        ] /* (7.17.6) a point as large as the organ really is on this animal: a big animal's lure is a real light, a small fish's organ a pinprick */
      )
    );
  }
  M.id = sp.id;
  MODELS.set(sp.id, M);
  // (10.7.1) how many kinds are held is set by what their pictures weigh, not by a count of 28: a reef has more than 28
  // kinds in sight of each other, so bodies were thrown away and built again all the time (an eighth of the profile was
  // pictures being handed to the graphics chip). Up to 64 kinds and about 150 MB of pictures; the least lately used go first.
  {
    const pic = (M.seq && M.seq.alb) || (BKr ? BKr.a : A.albedo),
      pw = (pic && (pic.naturalWidth || pic.width)) || 64,
      ph = (pic && (pic.naturalHeight || pic.height)) || 64;
    M.bytes = hold ? 0 : pw * ph * 8;
  }
  for (let guard = 0; guard < 8; guard++) {
    let tot = 0;
    for (const q of MODELS.values()) tot += q.bytes || 0;
    if (MODELS.size <= MAX && tot <= BUDGET) break;
    let old = null;
    for (const [k, q] of MODELS) if (q !== M && (!old || q.used < old[1].used)) old = [k, q];
    if (!old) break;
    dropModel(old[0], old[1]);
    BAKED.delete(old[0]); /* (10.7.0) and its files' pictures and heights are let go with it: every kind ever met was kept for good */
  }
  return M;
}

// One animal into the cell (x, y from the canvas's lower left; w x h) of the hidden canvas. Lpx: its picture's span there.
//   o.face  1 facing right .. -1 facing left; between, it is turning through the view (o.side: toward or away from us)
//   o.phase its place in its stroke; o.vit 0 spent .. 1 lively; o.dim the room's light low; o.time seconds
//   o.sea   the open sea: light from above (the scene's own light map darkens it after); o.water [r, g, b] 0..1 the water's
//           colour, o.haze 0..1 how much of it lies over the animal, o.rim how far its edges take it, o.caus the surface's
//           net of light on its back; o.lamp [x, y] the way to a lamp that lights it (its sheen comes from there)
function render(M, x, y, w, h, Lpx, o) {
  const flat =
    M.mot[0] >
    0; /* (7.25.0) painted facing us or as a flat figure: it never turns through the view like a card; changing its way it mirrors, with a short squeeze */
  const gl = R.gl,
    face = clamp(o.face ?? 1, -1, 1),
    side = o.side || 1,
    yaw = flat ? (face < 0 ? Math.PI : 0) : ((1 - face) / 2) * Math.PI * side,
    vit = o.vit ?? 1,
    t = o.time || 0;
  gl.viewport(x, y, w, h);
  gl.disable(gl.CULL_FACE);
  gl.disable(gl.BLEND);
  // (7.17.2, owner: design much, render little) three ways to draw the same animal, by how large it is seen (or as asked, o.lod):
  // near (a journal picture, a big animal: fine relief, sheen, the surface's net of light, breathing organs), middle (the
  // same without the net of light), far (under 70 px: the picture on a body of a sixth of the triangles, plain light, no pectorals)
  const lod = o.lod ?? (Lpx < 70 ? 2 : Lpx < 200 ? 1 : 0);
  const VP = [(2 * Lpx) / w, 0, 0, 0, 0, (2 * Lpx) / h, 0, 0, 0, 0, -0.5, 0, 0, 0, 0, 1],
    dim = o.dim ? 0.45 : 1,
    sea = !!o.sea,
    lp = o.lamp;
  const still = 1 - 0.92 * clamp(o.still || 0, 0, 1),
    lie =
      M.lie *
      (o.lie ??
        1); /* (7.19.0) o.still: standing or lying on the floor, its swimming wave all but stopped (fins still ripple); o.lie: how far a flatfish is rolled onto its side (a still picture shows more of its upper side) */
  const sd = (o.seed ?? 0.37) * 7.3,
    per = 9 + ((14 * (((Math.sin(sd * 12.9898) * 43758.5453) % 1) + 1)) % 1),
    sph = (t + sd * per) % per,
    swp = sph < 1.3 ? sph / 1.3 : -1; /* (7.24.0) now and then a band of light runs nose to tail (each animal on its own clock) */
  const sl = o.slant ?? 1; /* (7.24.0) o.slant: 0 for a strict side view (a still picture) */
  const [aT, aH, wk, hz] = M.swim,
    ph = (o.phase || 0) * hz * 3.4,
    bend = flat ? 0 : Math.sin(Math.abs(yaw)) * 0.5 * side * (face > 0 ? 1 : -1) * (Math.abs(face) < 0.98 ? 1 : 0);
  R.set({
    uVP: VP,
    uCam: [0, 0, 1000],
    uLamp: lp ? [lp[0] * 3, lp[1] * 3, 2.2] : [-0.5, 1.4, 3.2],
    uLampCol: sea ? (lp ? [0.42, 0.42, 0.4] : [0.2, 0.2, 0.2]) : [0.5 * dim, 0.5 * dim, 0.46 * dim],
    uAmbTop: sea ? [1.24, 1.24, 1.24] : [0.86 * dim, 0.9 * dim, 0.94 * dim],
    uAmbLow: sea ? [0.56, 0.6, 0.64] : [0.34 * dim, 0.4 * dim, 0.46 * dim],
    uWater: o.water || [0, 0, 0],
    uFog: 0,
    uHaze: o.haze || 0,
    uRim: o.rim || 0,
    uCaus: lod > 0.5 ? 0 : (o.caus ?? (o.dim || sea ? 0 : 0.5)),
    uTime: t,
    uLod: lod,
    uGlow: [o.glowK ?? 1, swp, clamp(o.startle || 0, 0, 1)],
    uModel: (() => {
      const m = pose(0, 0, 0, yaw - M.slant[0] * face * sl, 0, lie + M.slant[1] * face * sl, 1);
      if (flat) {
        const q = 0.7 + 0.3 * Math.abs(face);
        m[0] *= q;
        m[1] *= q;
        m[2] *= q;
      }
      return m;
    })(),
    uVert: M.vert,
    uMot: [M.mot[0], M.mot[1] * (0.45 + 0.55 * vit) * (flat ? 0.3 + 0.7 * still : 1), M.mot[2], ((o.seed ?? 0) * 3.7) % 1],
    uSplit: M.split,
    uCen: M.cen,
    uSwim: [ph, aT * (0.35 + 0.65 * vit) * still, aH * vit * still, wk],
    uBend: bend,
    uFlut: M.flut * (0.5 + 0.5 * vit),
    uRip: M.rip,
    uLoose: M.loose,
    uWing: M.wing * (0.3 + 0.7 * still),
    uBell: [M.bell[0] * (0.4 + 0.6 * vit), M.bell[1]],
    uPulse: 0,
    uMode: 2,
    uTwo: 0,
    uAlpha: 1,
    uFlash: 0,
    uShell: 1,
    uPump: [M.pump[0] * (0.4 + 0.6 * vit), M.pump[1], M.pump[2]],
    uComb: M.comb,
    uFin: flat || o.oldfin ? 0 : M.fin * (0.5 + 0.5 * vit),
    uFinT: M.finDrive ? (o.phase || 0) * M.finDrive : t + (o.seed ?? 0) * 9,
    /* (fish-motion) a fish's fins: rays rocking from their roots; a fin-driven swimmer's ripple keeps time with its pace */ uDetail: clamp(
      (Lpx - 60) / 240,
      0,
      1
    )
  });
  const FRM = M.seq ? seqFrame(M, o, t) : null;
  R.set({ uUVr: FRM ? FRM.uv : [0, 0, 1, 1] });
  R.bindTex(M.tex, 0, 'uTex');
  R.bindTex(M.nrm, 1, 'uNrm');
  gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  R.draw(FRM ? FRM.h : lod > 1.5 ? M.hFar : M.h);
  gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  if (M.planes) {
    for (const pl of M.planes) {
      R.set({
        uShell: 0,
        uFin: 0,
        uPump: [0, 1, 1],
        uComb: 0,
        uMode: 3,
        uTwo: 1,
        uFlash: 1,
        uColA: pl.col,
        uColB: pl.col.map((c) => c * 0.8),
        uColC: [0.2, 1.0, 0],
        uAlpha: 1,
        uFlut: 0,
        uLoose: 0,
        uWing: 0,
        uBell: [0, 1]
      });
      for (const q of pl.m) R.draw(q);
    }
    R.set({ uFlash: 0 });
  } /* (7.24.0) flukes and flippers: solid, level */
  if (M.pec && lod < 1.5) {
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    R.set({
      uShell: 0,
      uFin: 0,
      uPump: [0, 1, 1],
      uComb: 0,
      uMode: 3,
      uTwo: 1,
      uRip: [7, 9],
      uLoose: 0,
      uWing: 0,
      uBell: [0, 1],
      uFlut: 1.6 * (0.4 + 0.6 * vit),
      uColA: M.pecCol,
      uColB: M.pecCol.map((c) => Math.min(1, c * 1.1)),
      uColC: [0.2, 1.0, 0],
      uAlpha: 0.15
    });
    for (const p of M.pec) R.draw(p);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }
}
// Draws the animal centred at the 2D context's origin, L its length in the context's units (the rooms and the still
// pictures: one animal at a time). Returns false if it could not (the caller then draws the old way).
export function draw(ctx, sp, L, o = {}) {
  if (!ready()) return false;
  try {
    const M = model(sp, true),
      gl = R.gl,
      m = ctx.getTransform(),
      s = Math.hypot(m.a, m.b) || 1,
      MW = 1024,
      MH = 768;
    if (M.seq && M.seq.next < M.seq.poses.length) seqStep(); /* (7.26.0) in the rooms: one more pose each time it is drawn */
    let Lpx = L * s * M.span;
    const k = Math.min(1, (MW - 8) / (Lpx * 1.3), (MH - 8) / (Lpx * Math.max(M.aspect, 0.4) * 1.5));
    Lpx *= k; // (a giant: drawn smaller and scaled up, never cut off)
    const w = Math.min(MW, Math.ceil(Lpx * 1.3)),
      h = Math.min(MH, Math.ceil(Lpx * Math.max(M.aspect, 0.4) * 1.5));
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, MW, MH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.SCISSOR_TEST); // (its corner cleared whole: a piece of the animal before was left in the next one's picture)
    render(M, 0, 0, w, h, Lpx, o);
    const dw = w / (s * k),
      dh = h / (s * k);
    ctx.drawImage(cv, 0, CH - h, w, h, -dw / 2, -dh / 2, dw, dh);
    return true;
  } catch (e) {
    failed = true;
    return false;
  }
}

// (7.17.0, owner) The open sea: every animal of a frame is drawn first, each into its own cell of the one hidden canvas
// (frameBegin, then frameAdd for each), and the scene then lays the cells in at the animals' places (frameBlit) in its own
// order, under its own light. One picture handed to the 2D scene a frame, however many animals. A species met for the
// first time is built on the spot, one a frame at most (the others wait a frame as their old drawings).
let fX = 0,
  fY = 0,
  fRow = 0,
  fBuilt = 0,
  fOn = false;
// (7.24.0) where a frame's time goes (shown with ?fps): the WebGL drawing and the copies back into the 2D picture, in ms
// (8.0.0) In place of the old flat drawing wherever one was still used (a dead animal in the tank room, the chambers'
// piles, the specimen tank, a pet's dinner, the cabin's tank, the pet on the HUD): the animal's new painting, laid where
// the old drawing lay (facing left, about its own middle), so a caller's flips and turns hold. The old drawing only for an
// animal the renderer cannot make.
export function drawAs(ctx, sp, L, t = 0, swim = 1) {
  if (canDraw(sp) && ready()) {
    const B = speciesBox(sp);
    ctx.save();
    ctx.translate((B.x0 + B.w / 2) * L, (B.y0 + B.h / 2) * L);
    const ok = draw(ctx, sp, L, { face: -1, side: 1, phase: t * 0.5, vit: Math.max(0, Math.min(1, swim)), time: t, still: swim <= 0 ? 1 : 0 });
    ctx.restore();
    if (ok) return null;
  }
  return drawSpecies(ctx, sp, L, t, swim, 0);
}
export const perf = { add: 0, blit: 0, n: 0, _a: 0, _b: 0, _n: 0 };
export function frameBegin() {
  perf.add += (perf._a - perf.add) * 0.1;
  perf.blit += (perf._b - perf.blit) * 0.1;
  perf.n = perf._n;
  perf._a = perf._b = perf._n = 0;
  fOn = false;
  if (!ready()) return false;
  try {
    const gl = R.gl;
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, CW, CH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    fX = fY = fRow = fBuilt = 0;
    fOn = true;
    if (PEND.length && (fTick = (fTick + 1) % 6) === 0)
      seqStep(); /* (7.26.0) one more pose of a sequence every sixth frame (each costs a painting: to be baked to files) */
  } catch (e) {
    failed = true;
  }
  return fOn;
}
// Lpx: the animal's drawn length in the scene's own pixels. Returns its cell, or null (draw it the old way this frame).
export function frameAdd(sp, Lpx, o) {
  if (!fOn || failed) return null;
  const t0 = performance.now();
  perf._n++;
  try {
    if (!MODELS.has(sp.id)) {
      if (fBuilt >= 1) return null;
      fBuilt++;
    }
    const M = model(sp);
    let Lp = Lpx * M.span;
    const asp = Math.max(M.aspect, 0.4),
      k = Math.min(1, (CW * 0.3) / (Lp * 1.3), (CW * 0.25) / (Lp * asp * 1.5));
    Lp *= k;
    const w = Math.ceil(Lp * 1.3) + 2,
      h = Math.ceil(Lp * asp * 1.5) + 2;
    if (fX + w > CW) {
      fX = 0;
      fY += fRow;
      fRow = 0;
    }
    if (fY + h > CH) return null;
    const cell = { x: fX, y: CH - fY - h, w, h, k };
    M._f = 0;
    render(M, fX, fY, w, h, Lp, o);
    fX += w;
    if (h > fRow) fRow = h;
    if (M.seq && M._f > 0.02 && BLEND) {
      if (fX + w > CW) {
        fX = 0;
        fY += fRow;
        fRow = 0;
      }
      if (fY + h <= CH) {
        cell.b = { x: fX, y: CH - fY - h };
        cell.f = M._f;
        render(M, fX, fY, w, h, Lp, Object.assign({}, o, { _nx: 1 }));
        fX += w;
        if (h > fRow) fRow = h;
      }
    } /* the pose it is going to, beside it */
    perf._a += performance.now() - t0;
    return cell;
  } catch (e) {
    failed = true;
    return null;
  }
}
// builds a kind before it is seen (called now and then for an animal still off the screen), so its first frame in view costs nothing
export function prewarm(sp) {
  if (failed || !ready() || MODELS.has(sp.id) || MODELS.size > MAX - 4) return false;
  try {
    model(sp);
    return true;
  } catch (e) {
    return false;
  }
} /* (10.6.0) a kind's body and picture made ahead of need: behind the loading screen, or while he is out of the water */
export function warm(sp) {
  if (!fOn || failed || fBuilt >= 1 || MODELS.has(sp.id) || MODELS.size > MAX - 6) return false;
  try {
    fBuilt++;
    model(sp);
    return true;
  } catch (e) {
    failed = true;
    return false;
  }
}
const BLEND = true;
let mixC = null; /* (10.8.0) the `?noblend` trial is gone: poses always melt */
export function frameBlit(ctx, cell) {
  const t0 = performance.now(),
    dw = cell.w / cell.k,
    dh = cell.h / cell.k;
  if (cell.b) {
    // two poses melted: each laid into a clear scratch by its share and added there (so where only one of them has a limb that limb fades, and where
    // both have body the body stays solid), then the scratch onto the scene
    if (!mixC) mixC = document.createElement('canvas');
    if (mixC.width < cell.w || mixC.height < cell.h) {
      mixC.width = Math.max(mixC.width, cell.w);
      mixC.height = Math.max(mixC.height, cell.h);
    }
    const x = mixC.getContext('2d');
    x.globalCompositeOperation = 'copy';
    x.globalAlpha = 1 - cell.f;
    x.clearRect(0, 0, cell.w, cell.h);
    x.globalCompositeOperation = 'source-over';
    x.drawImage(cv, cell.x, cell.y, cell.w, cell.h, 0, 0, cell.w, cell.h);
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = cell.f;
    x.drawImage(cv, cell.b.x, cell.b.y, cell.w, cell.h, 0, 0, cell.w, cell.h);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
    ctx.drawImage(mixC, 0, 0, cell.w, cell.h, -dw / 2, -dh / 2, dw, dh);
  } else ctx.drawImage(cv, cell.x, cell.y, cell.w, cell.h, -dw / 2, -dh / 2, dw, dh);
  perf._b += performance.now() - t0;
}

// (7.16.0, owner) a repainted animal's still picture (journal, cards, tables): the new painting, facing left as the old
// pictures do, turned a little toward us so it reads as a solid, lit from above
setIconHook((sp, w, h, pad) => {
  if (!(PAINTED[sp.id] || SKINS[sp.id]) || !ready()) return null;
  let M;
  try {
    M = model(sp, true);
  } catch (e) {
    return null;
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d'),
    L = Math.min(w * (1 - pad * 2), (h * (1 - pad * 2)) / Math.max(0.2, M.aspect * 0.86)) / M.span; /* fitted to the painting itself */
  x.translate(w / 2, h / 2);
  return draw(
    x,
    sp,
    L,
    {
      face: M.lie ? -1 : -0.9,
      side: -1,
      phase: 0.6,
      vit: 0.6,
      time: 1.3,
      lod: 0,
      lie: 0.22,
      slant: M.planes ? 1 : 0.5,
      still: M.lie ? 1 : 0
    } /* (7.19.0) a flatfish's still picture: seen nearly from above, lying flat */
  )
    ? c
    : null;
});
