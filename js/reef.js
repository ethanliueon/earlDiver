// (7.30.0, owner: "bake them into the seabed ... far, middle and near") The reef's scenery as finished pictures
// (assets/reef, made by tools/bake_reef.cjs from the game's own paintings): pieces of reef laid on the floor at the
// world's fixed places (world.js W.reef), a far ridge behind the play, and a few tall dark shapes close to the screen.
// Nothing here can be caught, tapped or met: it is the sea floor. Pictures load once, the first time the reef is in view.
import { layerView } from './view.js';
const IMG = {};
let INDEX = null,
  asked = false;
const img = (name) => {
  if (!name) return null;
  let e = IMG[name];
  if (!e) {
    e = IMG[name] = { im: new Image(), ok: false, tint: new Map() };
    e.im.onload = () => {
      e.ok = true;
    };
    e.im.src = 'assets/reef/' + name + '.webp?v=' + INDEX.v;
  }
  return e.ok ? e : null;
};
const ready = () => {
  if (!asked) {
    asked = true;
    fetch('assets/reef/index.json')
      .then((r) => r.json())
      .then((j) => {
        INDEX = j;
      })
      .catch(() => {});
  }
  return !!INDEX;
};
// a picture with the water's colour laid over it (how much: a), kept per depth band
function tinted(e, key, col, a) {
  let c = e.tint.get(key);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = e.im.width;
  c.height = e.im.height;
  const x = c.getContext('2d');
  x.drawImage(e.im, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = `rgba(${col[0] | 0},${col[1] | 0},${col[2] | 0},${a})`;
  x.fillRect(0, 0, c.width, c.height);
  e.tint.set(key, c);
  if (e.tint.size > 24) e.tint.delete(e.tint.keys().next().value);
  return c;
}
// (10.5.3, owner: the coral "just pops up when you go in the water instead of being there already rendered"; "if something
// takes time to load and it's important... give it time. a full black screen is better than a half one or visible
// loading") the pictures of the named waters, fetched and decoded before anybody sees that water: the home reef behind
// the loading screen (main.js waits for it), the rest straight after it in the background.
export function preload(zones) {
  asked = true;
  return fetch('assets/reef/index.json')
    .then((r) => r.json())
    .then((j) => {
      INDEX = INDEX || j;
      const ps = [];
      for (const z of zones) {
        const Z = INDEX.z[z];
        if (!Z) continue;
        for (const [kind, list] of [
          ['_r', Z.r],
          ['_n', Z.n]
        ])
          (list || []).forEach((m, k) => {
            const name = z + kind + k;
            let e = IMG[name];
            if (!e) {
              e = IMG[name] = { im: new Image(), ok: false, tint: new Map() };
              e.im.src = 'assets/reef/' + name + '.webp?v=' + INDEX.v;
            }
            ps.push(
              e.ok
                ? 1
                : new Promise((res) => {
                    e.im.onload = () => {
                      e.ok = true;
                      (e.im.decode ? e.im.decode().catch(() => {}) : Promise.resolve()).then(res);
                    };
                    e.im.onerror = res;
                  })
            );
          });
      }
      return Promise.all(ps);
    })
    .catch(() => {});
}
export const seen = { near: 0 }; /* how many near pieces the last frame drew (for the test benches) */
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// the pieces on the floor: each stands at its place, turned a little with the slope, its foot melting into the sand
export function drawPieces(ctx, W, S, Sy, ppm, x0, x1, veilFor) {
  if (!W.reef || !W.reef.length || !ready()) return;
  for (const p of W.reef) {
    if (p.x < x0 - 6 || p.x > x1 + 6) continue;
    const Z = INDEX.z[p.z || 'reef'];
    if (!Z || !Z.r.length) continue;
    const k = p.k % Z.r.length,
      m = Z.r[k],
      e = img((p.z || 'reef') + '_r' + k);
    if (!e) continue;
    const V = veilFor(p.y),
      c = tinted(e, V.band, V.col, V.a),
      u = (ppm / INDEX.px) * p.scale,
      sl = Math.atan2(W.floorAt(p.x + 2) - W.floorAt(p.x - 2), 4) * 0.8;
    ctx.save();
    ctx.translate(S(p.x), Sy(p.y + (hash(p.x * 0.731) - 0.3) * 0.45));
    /* (10.6.0) some stand proud of the sand, some are half sunk in it */ ctx.rotate(sl);
    ctx.scale(p.flip, 1);
    ctx.drawImage(c, (-m.w / 2) * u, -m.gy * u, m.w * u, m.h * u);
    ctx.restore();
  }
}

// (7.30.1, owner, with his own lines drawn on a screenshot: "there's a gap ... we are missing the closer one, the third
// layer") **Three grounds, not objects**: a far seabed behind the play, the play's own floor, and a near bank in front
// of it. The far and near grounds are solid land that follows the play floor's own line (the far one a little above it,
// so no water shows between them; the near one always below it, so it only ever covers bare sand and never an animal
// standing on the floor), each with a slow swell of its own that slides by at its layer's pace (far 0.55 of the
// camera's, near 1.45), and with reef standing along its crest.
const noise = (x) => {
  const i = Math.floor(x),
    f = x - i,
    u = f * f * (3 - 2 * f);
  return hash(i) * (1 - u) + hash(i + 1) * u;
};
const sstep2 = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const inReef = (d) => sstep2(1, 3, d); /* (7.32.0) every water has its scenery now, not the reef alone */
const NEAR_GAP = { reef: 1, cold: 1.15, slope: 1.7, deep: 2.6, abyss: 1.6, vent: 1.2 }; /* how much wider apart the foreground stands in each water */
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
// one ground: its line across the screen (every 16 px), from the play floor's line moved by off(layer x, depth) metres
// (10.5.0, owner: the foreground coral would "zoom in and out shift left and right") its line is sampled at fixed places
// of its own layer (every 0.4 m of it), never at places on the screen: sampled every 16 px of the screen, the line
// between two samples changed with every pixel the view moved.
const G_STEP = 0.4;
function ground(W, LV, off) {
  const pts = [],
    [a, b] = LV.range(G_STEP * 2),
    i0 = Math.floor(a / G_STEP),
    i1 = Math.ceil(b / G_STEP);
  for (let i = i0; i <= i1; i++) {
    const lx = i * G_STEP,
      sx = LV.X(lx),
      d = (W.floorAt(lx - 3) + W.floorAt(lx) + W.floorAt(lx + 3)) / 3;
    /* (10.5.2) the layer's own place decides its shape, never the floor behind it on the screen */ pts.push([sx, d + off(lx, d), d]);
  }
  return pts;
}
const along = (LV, step, fn) => {
  const [a, b] = LV.range(step),
    i0 = Math.floor(a / step),
    i1 = Math.ceil(b / step);
  for (let i = i0; i <= i1; i++) fn(i, (i + hash(i) * 0.6) * step);
};
// (10.6.0, owner: "all coral seem to be a perfect distance away from main seabed... allow 2.5d dynamics like the player
// going behind things and the coral layer can look more natural with parts that go beyond the real floor") The reef had
// two depths, each at one exact distance: the pieces on the floor and the bank at the screen's foot. It has four now.
// A **back** stand a little behind the play (it passes at 0.88 of the world's pace, hazier, smaller, its feet behind
// the floor's own line) and a **front** one a little in front of it (1.2, small tufts in shade that rise past the
// floor's line and that he swims behind: none is tall enough to lose him) join them. Nothing is evenly spaced: each
// layer stands in clumps with bare stretches between (a slow noise along its own length), every piece has its own
// size and sits a different depth into its ground. Each layer is a place (its shape comes from its own x, never from
// the screen), takes one whole-pixel offset, is painted on its own canvas and laid on the scene moved by the fraction
// its pace leaves over, as the foreground is.
const LAYC = {},
  SS = 1; /* a layer's canvas is twice as fine as the scene: laid on it a fraction of a pixel aside, a canvas of the scene's own fineness went sharp and soft by turns as the view moved */
function drawLayer(main, g, cam, ppm, Wpx, Hpx, veilFor, L) {
  const W = g.world;
  if (!cam || !ready() || g.reefNear === false) return;
  const LV = layerView(cam, ppm, Wpx, Hpx, L.par),
    [ra, rb] = LV.range(6),
    i0 = Math.floor(ra / L.step),
    i1 = Math.ceil(rb / L.step);
  let ctx = null;
  for (let i = i0; i <= i1; i++) {
    const lx = (i + hash(i * 1.31 + L.salt) * 0.7) * L.step;
    if (noise(lx / L.clump + L.salt) < L.thr) continue; /* a bare stretch */
    const d = W.floorAt(lx);
    if (inReef(d) < 0.5 || Math.abs(W.floorAt(lx + 1.5) - W.floorAt(lx - 1.5)) > 5 || (W.rockAt && W.rockAt(lx, d - 0.3))) continue;
    const zn = W.zoneAt ? W.zoneAt(lx, d) : 'reef',
      Z = INDEX.z[zn],
      list = Z && Z[L.kind];
    if (!list || !list.length) continue;
    const k = Math.floor(hash(i * 1.9 + L.salt) * list.length),
      m = list[k],
      e = img(zn + '_' + L.kind + k);
    if (!e) continue;
    const u = (ppm / INDEX.px) * (L.sc[0] + (L.sc[1] - L.sc[0]) * hash(i * 2.3 + L.salt)),
      sink = L.sink[0] + (L.sink[1] - L.sink[0]) * hash(i * 4.7 + L.salt),
      sx = LV.X(lx),
      sy = LV.Y(d + sink);
    if (sx + (m.w * u) / 2 < -2 || sx - (m.w * u) / 2 > Wpx + 2 || sy - m.gy * u > Hpx + 2 || sy + (m.h - m.gy) * u < -2) continue;
    if (!ctx) {
      let c = LAYC[L.id];
      if (!c) c = LAYC[L.id] = document.createElement('canvas');
      if (c.width !== Wpx * SS || c.height !== Hpx * SS) {
        c.width = Wpx * SS;
        c.height = Hpx * SS;
      }
      ctx = c.getContext('2d');
      ctx.setTransform(SS, 0, 0, SS, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, Wpx, Hpx);
    }
    const V = veilFor(Math.max(2, d)),
      T = L.tint(V),
      c2 = tinted(e, T[0], T[1], T[2]);
    ctx.save();
    ctx.translate(sx, sy);
    if (hash(i * 7.1 + L.salt) < 0.5) ctx.scale(-1, 1);
    ctx.drawImage(c2, (-m.w / 2) * u, -m.gy * u, m.w * u, m.h * u);
    ctx.restore();
  }
  if (!ctx) return;
  main.drawImage(LAYC[L.id], LV.dx, LV.dy, Wpx, Hpx);
}
const BACK = {
  id: 'back',
  par: 0.88,
  step: 5,
  salt: 31,
  kind: 'r',
  sc: [0.55, 0.85],
  sink: [0.25, 0.7],
  thr: 0.42,
  clump: 11,
  tint: (V) => ['b' + V.band, V.col, Math.min(0.82, V.a + 0.3)]
};
const FRONT = {
  id: 'front',
  par: 1.2,
  step: 6,
  salt: 57,
  kind: 'r',
  sc: [0.3, 0.5],
  sink: [0.1, 0.9],
  thr: 0.5,
  clump: 8,
  tint: (V) => ['f' + V.band, mix3(V.col, [10, 20, 22], 0.55), 0.24]
};
export const drawBack = (ctx, g, cam, ppm, Wpx, Hpx, veilFor) => drawLayer(ctx, g, cam, ppm, Wpx, Hpx, veilFor, BACK); /* before the floor is drawn */
export const drawFront = (ctx, g, cam, ppm, Wpx, Hpx, veilFor) =>
  drawLayer(ctx, g, cam, ppm, Wpx, Hpx, veilFor, FRONT); /* after him, before the foreground */
// (7.30.4, owner, on a marked screenshot: "the closer area [reads] as a different section, the sea floor looks awkward ...
// it appears empty, we need a layer there", his line drawn along the screen's foot) The near ground of 7.30.3 lay only
// half a metre to a metre under the floor's line, so it cut the sand in two like a step: a second floor. Now the sand
// from the floor's line down is one floor, the play's own, and **the near layer is a foreground at the screen's foot**:
// a low rise of reef rock and reef, close to the camera (larger, in shade), its line about a tenth of the screen up
// from the bottom and following the floor's slope, never nearer than 1.3 m under the floor's line and never higher
// than a fifth of the screen. It passes at 1.5 of the camera's pace.
let nearC = null,
  sandP = null;
const sandTile = () => {
  if (sandP) return sandP;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  for (let i = 0; i < 260; i++) {
    const r = 0.7 + hash(i * 3.1) * 3.2;
    x.fillStyle = hash(i * 9.7) < 0.55 ? `rgba(10,16,14,${0.1 + hash(i * 2.3) * 0.2})` : `rgba(226,230,206,${0.06 + hash(i * 4.9) * 0.12})`;
    x.beginPath();
    x.ellipse(hash(i * 1.3) * 128, hash(i * 7.7) * 128, r, r * 0.6, 0, 0, 7);
    x.fill();
  }
  return (sandP = c);
};
export function drawNear(ctx, g, cam, S, Sy, ppm, Wpx, Hpx, veilFor) {
  const W = g.world;
  seen.near = 0;
  if (!cam || !ready() || g.reefNear === false) return;
  const LV = layerView(cam, ppm, Wpx, Hpx, 1.5),
    dc = W.floorAt(LV.cx);
  if (inReef(dc) < 0.02 && inReef(W.floorAt(LV.cx - 8)) < 0.02 && inReef(W.floorAt(LV.cx + 8)) < 0.02) return;
  // (10.5.2, owner: "the bottom should stay there... the corals are based off of the bottom of your screen, so the parallax
  // looks wrong") the foreground was held a tenth up from the screen's foot wherever the view went, and took its line
  // from the floor behind each screen column: it rode with the view. It is a place now: a bank a little under the
  // floor's line at its own spot in its own layer, and both ways across the screen it passes at one and a half times
  // the world's pace. Swim up and it drops out of sight below; come down to the floor and it rises into the foot.
  // (10.5.3, owner: "the coral still micro jitters") one whole-pixel offset for the whole layer (each piece rounded by itself
  // stepped at its own moment, a pixel's jitter between neighbours), the layer painted on its own canvas, and that
  // canvas laid on the scene moved by the fraction its own pace leaves over, so it glides as the world does.
  const par = LV.par,
    offX = LV.offX,
    offY = LV.offY,
    NEAR_D = 0.35,
    ySc = LV.Y;
  const pts = ground(
    W,
    LV,
    (lx, d) =>
      NEAR_D +
      1.1 * noise(lx / 13 + 5) ** 2 /* (10.6.0) now close under the floor's line, now well below it */ +
      0.5 * noise(lx / 8) -
      0.25 +
      0.18 * noise(lx / 2.9) +
      (1 - inReef(d)) * 9
  ).map((q) => [q[0], ySc(q[1]), q[2]]);
  if (!pts.some((q) => q[1] < Hpx)) return;
  const V = veilFor(Math.max(2, dc)),
    rock = mix3(mix3([112, 122, 100], V.col, 0.3), [8, 16, 16], 0.24) /* the floor's own sand, a little in shade: darker it read as a void */,
    sh = mix3(V.col, [10, 20, 22], 0.62),
    dsx = pts[1][0] - pts[0][0],
    yAt = (sx) => {
      const k = Math.min(pts.length - 2, Math.max(0, Math.floor((sx - pts[0][0]) / dsx))),
        a = pts[k],
        b = pts[k + 1],
        t = Math.min(1, Math.max(0, (sx - a[0]) / dsx));
      return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    };
  // (7.33.0) the foreground never hides him: where it passes in front of the diver (or the sub he is in) it is drawn on its
  // own canvas and a soft oval round him is mostly taken out of it, so he shows through, the ground's line still faintly there
  const P0 = g.earl,
    inSub = P0.inSub && g.sub,
    hw = (inSub ? 5.5 : 1.2) * ppm,
    hh = (inSub ? 2.6 : 1.3) * ppm,
    mx = S(P0.x),
    my = Sy(P0.y),
    topY = Math.min(...pts.map((q) => q[1])) - 4.5 * ppm,
    hole = my + hh > topY;
  const main = ctx;
  {
    if (!nearC) nearC = document.createElement('canvas');
    if (nearC.width !== Wpx * SS || nearC.height !== Hpx * SS) {
      nearC.width = Wpx * SS;
      nearC.height = Hpx * SS;
    }
    ctx = nearC.getContext('2d');
    ctx.setTransform(SS, 0, 0, SS, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, Wpx, Hpx);
  }
  const put = (step, salt, kMul, lift) =>
    along(LV, step, (i, lx) => {
      if (hash(i * 3.7 + salt) < 0.1) return;
      const sx = LV.X(lx),
        L = yAt(sx);
      if (inReef(L[1]) < 0.5) return;
      const zn = W.zoneAt ? W.zoneAt(lx, L[1]) : 'reef',
        Z = INDEX.z[zn];
      if (!Z || !Z.n.length || hash(i * 5.9 + salt) > 1 / NEAR_GAP[zn]) return;
      const k = Math.floor(hash(i * 1.9 + salt) * Z.n.length),
        m = Z.n[k],
        e = img(zn + '_n' + k);
      if (!e) return; /* the foreground's own pieces, of the water it stands in */
      const tall = m.gy / INDEX.px,
        room = (L[0] - Sy(L[1])) / ppm,
        u =
          (ppm / INDEX.px) *
          (0.95 + 0.4 * hash(i * 2.3 + salt)) *
          kMul /* (10.5.0) each piece one size for good: sized by the room over it on screen, it grew and shrank as the view moved */,
        fy = L[0] + lift * ppm * par;
      void room;
      void tall;
      if (u <= 0 || fy - m.gy * u > Hpx) return;
      const Vp = veilFor(Math.max(2, L[1])),
        c = tinted(e, 'n' + Vp.band, mix3(Vp.col, [10, 20, 22], 0.62), 0.36);
      /* (10.6.1, the audit) each piece in the shade of its own depth: the whole foreground took one from the floor under the view's middle, and changed colour in a step as the view crossed a depth band */ seen.near++;
      ctx.save();
      ctx.translate(sx, fy);
      if (hash(i * 7.1 + salt) < 0.5) ctx.scale(-1, 1);
      ctx.drawImage(c, (-m.w / 2) * u, -m.gy * u, m.w * u, m.h * u);
      ctx.restore();
    });
  put(3.0, 0, 0.8, -0.05); /* a back row of the foreground, a little smaller, standing just behind its rise */
  ctx.fillStyle = `rgb(${rock[0] | 0},${rock[1] | 0},${rock[2] | 0})`;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], Hpx + 4);
  for (const q of pts) ctx.lineTo(q[0], q[1]);
  ctx.lineTo(pts[pts.length - 1][0], Hpx + 4);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  const off = ((offX % 128) + 128) % 128,
    oy = ((offY % 128) + 128) % 128;
  ctx.translate(-off, -oy);
  ctx.fillStyle = ctx.createPattern(sandTile(), 'repeat');
  ctx.fillRect(0, 0, Wpx + 256, Hpx + 256);
  ctx.restore(); /* the rise itself: sand with its own speckle that slides with it, most of it under the reef that stands on it */
  put(2.2, 11, 1, 0.22); /* the front row, on it */
  if (hole) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.translate(mx, my);
    ctx.scale(hw * 1.35, hh * 1.6);
    const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    gr.addColorStop(0, 'rgba(0,0,0,0.72)');
    gr.addColorStop(0.62, 'rgba(0,0,0,0.6)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  main.drawImage(nearC, LV.dx, LV.dy, Wpx, Hpx);
}
