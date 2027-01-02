// (10.8.0) The renderer's seabed: the floor's kept picture, the rock's inside, boulders, the floor's small life, the deep's
// lit rim (a part of js/render.js, put back on the Renderer there; moved here by tools/move_methods.cjs).
import { TAU, lerp, clamp, sampleTable, rgbStr, mixRgb, smoothstep, fbm1 } from './util.js';
import { AREA2, ISLE, WORLD_W, AREA2_OPEN, EAST } from './world.js';
import { X0 as SEA_X0 } from './mapx.js';
import { drawCliffs, rockFaces, drawFaces } from './cliff.js';
import { drawRockArt, wanderPoly } from './scenery_draw.js';
import { FLOOR_COL, cliffEdgeX } from './render.js';
import { viewBottom, viewLeft, viewRight, viewTop } from './view.js';

export const floor = {
  // (7.9.25, owner) a repeating texture pinned to the world, never stretched: the tile is scaled once into a canvas of a
  // whole number of pixels for this zoom, then repeated with whole-pixel offsets only. Safari leaves hairline gaps between
  // the tiles of a pattern drawn through a fractional scale: a grid on the seabed that crawled as the floor was re-baked
  pinnedPattern(ctx, holder, im, sizePx, ox, oy) {
    const n = Math.max(4, Math.round(sizePx));
    if (!holder.tc || holder.tn !== n) {
      const c = holder.tc || document.createElement('canvas');
      c.width = n;
      c.height = n;
      const x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.clearRect(0, 0, n, n);
      x.drawImage(im, 0, 0, n, n);
      holder.tc = c;
      holder.tn = n;
      holder.tp = null;
    }
    if (!holder.tp) holder.tp = ctx.createPattern(holder.tc, 'repeat');
    holder.tp.setTransform(new DOMMatrix([1, 0, 0, 1, Math.round(((ox % n) + n) % n), Math.round(((oy % n) + n) % n)]));
    return holder.tp;
  },

  // a seamless grey noise tile (several octaves), made once
  noiseTile(name, size, seed, octaves, contrast) {
    this.tiles = this.tiles || {};
    if (this.tiles[name]) return this.tiles[name];
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d'),
      img = x.createImageData(size, size);
    const hash = (i, j, o) => {
      let h = (i * 374761393 + j * 668265263 + o * 974711 + seed * 144665) | 0;
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    // periodic gradient noise: smooth, no blocky cells, and it tiles
    const vals = new Float32Array(size * size);
    for (let o = 0; o < octaves; o++) {
      const cells = 3 << o,
        amp = Math.pow(0.52, o);
      const gx = [],
        gy = [];
      for (let j = 0; j < cells; j++)
        for (let i = 0; i < cells; i++) {
          const a = hash(i, j, o) * TAU;
          gx.push(Math.cos(a));
          gy.push(Math.sin(a));
        }
      const dot = (i, j, dx, dy) => {
        const k = (j % cells) * cells + (i % cells);
        return gx[k] * dx + gy[k] * dy;
      };
      const fade = (q) => q * q * q * (q * (q * 6 - 15) + 10);
      for (let py = 0; py < size; py++)
        for (let px = 0; px < size; px++) {
          const fx = (px / size) * cells,
            fy = (py / size) * cells;
          const i0 = Math.floor(fx),
            j0 = Math.floor(fy),
            dx = fx - i0,
            dy = fy - j0;
          const u2 = fade(dx),
            v2 = fade(dy);
          const n = lerp(
            lerp(dot(i0, j0, dx, dy), dot(i0 + 1, j0, dx - 1, dy), u2),
            lerp(dot(i0, j0 + 1, dx, dy - 1), dot(i0 + 1, j0 + 1, dx - 1, dy - 1), u2),
            v2
          );
          vals[py * size + px] += n * amp;
        }
    }
    let lo = 1e9,
      hi = -1e9;
    for (const v of vals) {
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
    for (let i = 0; i < vals.length; i++) {
      const v = clamp(128 + ((vals[i] - lo) / (hi - lo) - 0.5) * 255 * contrast, 0, 255);
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
      img.data[i * 4 + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return (this.tiles[name] = c);
  },

  // fill the current clip with a noise tile pinned to the world (ox, oy: where its corner sits)
  texture(ctx, name, metres, alpha, op = 'soft-light', ox = 0, oy = 0, area = null) {
    if (this.phone) return; // (5.3.2) soft-light blending is software-slow in Safari
    if (this.lite && !area) return;
    const tile =
      name === 'murk'
        ? this.noiseTile('murk', 192, 7, 3, 1.3)
        : name === 'grain'
          ? this.noiseTile('grain', 192, 3, 4, 1.2)
          : this.noiseTile('rock', 192, 11, 5, 1.3);
    this.pats = this.pats || {};
    const pat = this.pats[name] || (this.pats[name] = ctx.createPattern(tile, 'repeat'));
    const k = (metres * this.cam.ppm) / tile.width;
    pat.setTransform(new DOMMatrix([k, 0, 0, k, ox, oy]));
    ctx.save();
    ctx.globalCompositeOperation = op;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pat;
    if (area) ctx.fillRect(area[0], area[1], area[2], area[3]);
    else ctx.fillRect(-this.W * 0.2, -this.H * 0.2, this.W * 1.4, this.H * 1.4);
    ctx.restore();
  },

  // The seabed never moves, so it is drawn once into a picture about 1.5 screens across and reused
  // while the camera moves inside it; it is redrawn only near its edge or after a change of zoom.
  drawFloorCached(g, S, Sy, ppm) {
    const cam = this.cam,
      F = this.floorCache || (this.floorCache = { c: document.createElement('canvas') });
    const pad = 0.12 + (g.fx.disorient > 0 || g.fx.shake > 0 ? 0.12 : 0); // room for the view to sway
    const vx0 = cam.x - cam.w * (0.5 + pad),
      vx1 = cam.x + cam.w * (0.5 + pad),
      vy0 = cam.y - cam.h * (0.5 + pad),
      vy1 = cam.y + cam.h * (0.5 + pad);
    const ratio = F.ppm ? ppm / F.ppm : 0;
    const inside = F.ppm && vx0 >= F.x0 && vx1 <= F.x1 && vy0 >= F.y0 && vy1 <= F.y1;
    const zoomOff = Math.abs(ratio - 1) > 0.03;
    if (!inside || (zoomOff && g.time - (F.t || 0) > 0.25)) {
      // bake: the view and a quarter-screen margin all round
      // (10.6.0) a wider margin (half a view each side, six tenths above and below; it was three tenths, so a swimmer had
      // the whole seabed painted again every 3 m sideways and every metre and a half up or down, in one frame), and the
      // picture's corner on a whole pixel of the world with its far corner exactly its own width away (its size was
      // rounded up and it was then drawn into the unrounded size: squeezed by a fraction of a pixel, differently each time)
      const mx = cam.w * 0.5,
        my = cam.h * 0.6;
      F.x0 = Math.floor((viewLeft(cam) - mx) * ppm) / ppm;
      F.y0 = Math.floor((viewTop(cam) - my) * ppm) / ppm;
      F.ppm = ppm;
      F.t = g.time;
      const cw = Math.ceil((cam.w + 2 * mx) * ppm),
        ch = Math.ceil((cam.h + 2 * my) * ppm);
      F.x1 = F.x0 + cw / ppm;
      F.y1 = F.y0 + ch / ppm;
      if (F.c.width !== cw || F.c.height !== ch) {
        F.c.width = cw;
        F.c.height = ch;
      } else F.c.getContext('2d').clearRect(0, 0, cw, ch);
      const fctx = F.c.getContext('2d');
      const bS = (x) => (x - F.x0) * ppm,
        bSy = (y) => (y - F.y0) * ppm;
      // the floor's colour follows the bottom over a wide stretch, so a new bake never jumps
      let mid = 0;
      const deepest = cam.y + cam.h * 0.75 + 40;
      for (let k = -4; k <= 4; k++) mid += Math.min(deepest, g.world.floorAt(cam.x + k * 12));
      mid /= 9; /* (7.8.0) only the floor in sight: beside the wall the abyss no longer colours the beach */
      this.drawFloor(g, bS, bSy, ppm, F.x0, F.x1, { ctx: fctx, W: cw, H: ch, midD: mid, camY: cam.y, y0: F.y0, y1: F.y1 });
    }
    const k = ppm / F.ppm;
    // (10.7.1) only the part of the picture that is on the screen is laid down: the whole of it (four and a half screens)
    // was handed over every frame and cut off by the canvas's edge
    {
      const dx = S(F.x0),
        dy = Sy(F.y0),
        sx = Math.max(0, Math.floor(-dx / k)),
        sy = Math.max(0, Math.floor(-dy / k)),
        sw = Math.min(F.c.width - sx, Math.ceil(this.W / k) + 2),
        sh = Math.min(F.c.height - sy, Math.ceil(this.H / k) + 2);
      if (sw > 0 && sh > 0) this.ctx.drawImage(F.c, sx, sy, sw, sh, dx + sx * k, dy + sy * k, sw * k, sh * k);
    }
  },

  drawFloor(g, S, Sy, ppm, x0, x1, V = null) {
    const ctx = V ? V.ctx : this.ctx,
      H = V ? V.H : this.H,
      W = V ? V.W : this.W;
    const camY = V ? V.camY : this.cam.y,
      area = V ? [0, 0, W, H] : null;
    const step = Math.max(0.5, 6 / ppm);
    ctx.beginPath();
    ctx.moveTo(S(x0), H + 20);
    for (let x = Math.floor(x0 / step) * step; x <= x1 + step; x += step)
      ctx.lineTo(
        S(x),
        Sy(g.world.floorAt(x))
      ); /* (10.6.0) its points are places in the world, not counted from the picture's edge: the line changed a little with every new picture */
    ctx.lineTo(S(x1 + step), H + 20);
    ctx.closePath();
    const midD = V ? V.midD : g.world.floorAt(this.cam.x);
    const fg = ctx.createLinearGradient(0, Sy(midD - 6), 0, Sy(midD + 30));
    const c =
      midD > AREA2.ice - 1500
        ? [78, 102, 112]
        : sampleTable(
            FLOOR_COL,
            midD
          ); /* (7.9.7, owner) nearly clear: dark glass, not white */ /* (7.8.0, owner) the second sea's floor is ice VI: pale, glassy */
    fg.addColorStop(0, rgbStr(c));
    fg.addColorStop(0.15, rgbStr(mixRgb(c, [40, 36, 30], 0.35)));
    fg.addColorStop(
      1,
      rgbStr(mixRgb(c, [30, 30, 28], 0.4))
    ); /* (8.8.0, owner: "the rock should not be a void") it stays rock right down: it went on to three quarters black, the water's own darkness */
    ctx.fillStyle = fg;
    ctx.fill();
    // grain texture
    ctx.save();
    ctx.clip();
    // (8.8.0, owner: "avoid the floating sea floors... just floating there and gradient dissolving into the water") the ground is
    // a body, not a lit strip over a fade. Its light lies in a skin that follows every surface it has, a cliff's face as
    // much as a ledge's top, falling away inward over some metres; and its inside is bedded: long beds a metre or two
    // thick, dipping a little, broken, with short joints between them. Pinned to the world, baked with the floor.
    let beds = null;
    {
      const pts = [];
      for (let x = x0; x <= x1 + step; x += step) pts.push([S(x), Sy(g.world.floorAt(x))]);
      const skin = (wM, col, al) => {
        ctx.strokeStyle = rgbStr(col, al);
        ctx.lineWidth = wM * ppm * 2;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
        ctx.stroke();
      };
      const deepK = smoothstep(40, 500, midD),
        lit = mixRgb(c, [176, 176, 160], 0.3);
      for (const [wM, al] of [
        [14, 0.07],
        [8, 0.08],
        [4, 0.08],
        [1.8, 0.06]
      ])
        skin(wM, lit, al * (0.55 + 0.45 * deepK)); /* four widths laid over one another: brightest at the surface, gone by 13 m in */
      const yT = (V ? V.y0 : camY - H / ppm / 2) - 2,
        yB = (V ? V.y1 : camY + H / ppm / 2) + 2,
        hsh = (n) => {
          const v = Math.sin(n * 127.1) * 43758.5453;
          return v - Math.floor(v);
        };
      beds = () => {
        const bedA = 0.2 + 0.1 * deepK;
        ctx.lineCap = 'round'; /* (8.8.1) drawn after the inside's wash, so nothing of the sand's tiles lies between the beds */
        for (let bi = Math.floor(yT / 1.5); bi * 1.5 < yB; bi++) {
          const wy = bi * 1.5 + (hsh(bi) - 0.5) * 0.9,
            dip = (hsh(bi + 0.5) - 0.5) * 0.02;
          if (wy < 0.5) continue;
          let pen = false;
          ctx.beginPath();
          for (let wx = Math.floor(x0 / 1.5) * 1.5; wx <= x1 + 1.5; wx += 1.5) {
            const on = hsh(bi * 7.3 + Math.floor(wx / 4.5) * 3.1) > 0.42,
              yy =
                wy +
                ((wx % 240) - 120) * dip +
                Math.sin(wx * 0.07 + bi * 1.9) * 0.3 +
                Math.sin(wx * 0.017 + bi) * 0.8 +
                Math.sin(wx * 0.33 + bi * 2.7) * 0.11 +
                (hsh(bi * 1.7 + wx * 0.9) - 0.5) * 0.12;
            /* never ruled: a slow roll, a short one, and a tremor (ruled, with its joints, it was brickwork) */ if (on) {
              if (pen) ctx.lineTo(S(wx), Sy(yy));
              else {
                ctx.moveTo(S(wx), Sy(yy));
                pen = true;
              }
            } else pen = false;
          }
          ctx.strokeStyle = `rgba(6,7,7,${bedA.toFixed(3)})`;
          ctx.lineWidth = Math.max(1, ppm * (0.035 + 0.05 * hsh(bi + 9)));
          ctx.stroke();
          ctx.save();
          ctx.translate(0, Math.max(1, ppm * 0.05));
          ctx.strokeStyle = `rgba(214,212,196,${(bedA * 0.3).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, ppm * 0.02);
          ctx.stroke();
          ctx.restore(); /* each bed's parting: a dark line, and the lit edge of the bed under it */
          for (let wx = Math.floor(x0 / 3) * 3; wx <= x1; wx += 3) {
            const h1 = hsh(bi * 3.7 + wx * 0.61);
            if (h1 > 0.26) continue;
            const jx = wx + h1 * 8,
              jy = wy + ((jx % 240) - 120) * dip + Math.sin(jx * 0.07 + bi * 1.9) * 0.3 + Math.sin(jx * 0.017 + bi) * 0.8,
              len = 0.3 + hsh(bi + wx) * 0.9;
            ctx.strokeStyle = `rgba(6,7,7,${(bedA * 0.8).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.8, ppm * 0.025);
            ctx.beginPath();
            ctx.moveTo(S(jx), Sy(jy));
            ctx.quadraticCurveTo(S(jx + (h1 - 0.2) * 1.1), Sy(jy + len * 0.5), S(jx + (h1 - 0.25) * 1.6), Sy(jy + len));
            ctx.stroke();
          }
        } /* joints: short cracks down from a parting, never through two beds */
      };
    }
    // (7.4.17, owner) the island above the water: dry pale sand, a darker wet band just above the waterline
    if (x1 > ISLE.x0 - 4 && x0 < WORLD_W + 80) {
      const top = Sy(-1.7),
        wl = Sy(0);
      const dg = ctx.createLinearGradient(0, top, 0, wl + ppm * 0.3);
      dg.addColorStop(0, '#d6c49a');
      dg.addColorStop(0.7, '#c8b286');
      dg.addColorStop(0.88, '#a8916a');
      dg.addColorStop(1, '#8a7656');
      ctx.fillStyle = dg;
      {
        const xe = AREA2_OPEN ? ISLE.x1 + 3 : WORLD_W + 80;
        ctx.fillRect(S(ISLE.x0 - 4), top - ppm, S(xe) - S(ISLE.x0 - 4), wl + ppm * 0.3 - top + ppm);
      } /* (7.8.0) the dry sand only as far as the island's far shore; (7.9.9) while the second sea is closed the island runs on into land */
    }
    // (7.4.17, owner) the painted sand itself (assets/textures/seabed.png), multiplied over the floor's colour, pinned to
    // the world; strongest in the shallows, where the bottom is seen close and lit (a phone draws it too: this is baked)
    // (7.6.24, owner) one texture per zone of the sea (the sandy shelf, the kelp floor, the slope's silt, the deep plain's ooze,
    // the trench's rock), each by how much of that zone the floor below is in, blended across the boundaries in narrow
    // upright strips (only when the floor is baked, so nothing of it is done per frame)
    {
      const ZT =
        this.seabedZ ||
        (this.seabedZ = ['', '_kelp', '_slope', '_ooze', '_trench'].map((sfx) => {
          const im = new Image();
          im.onload = () => {
            im.ok = true;
            if (this.floorCache) this.floorCache.ppm = 0;
          };
          im.src = `assets/textures/seabed${sfx}.png`;
          return { im, pat: null };
        }));
      const kx0 = EAST + 788,
        kx1 = EAST + 907,
        ss = smoothstep;
      const wts = (x) => {
        if (x < SEA_X0 - 1) return [0, 0, 0, 0, 0];
        /* (7.9.20) the headland is rock, painted by paintCliff */ const d = Math.max(0, g.world.floorAt(x)),
          kelp = ss(kx0 - 15, kx0, x) * (1 - ss(kx1, kx1 + 15, x)) * (1 - ss(40, 70, d)),
          shelf = (1 - ss(30, 70, d)) * (1 - kelp),
          slope = ss(30, 70, d) * (1 - ss(300, 520, d)),
          oz = ss(300, 520, d) * (1 - ss(2000, 2900, d)),
          tr = ss(2000, 2900, d),
          sm = shelf + kelp + slope + oz + tr || 1;
        return [shelf / sm, kelp / sm, slope / sm, oz / sm, tr / sm];
      };
      const k = (3.2 * ppm) / 512,
        alpha = 0.85 - 0.5 * smoothstep(20, 600, V ? V.midD : camY),
        sw = Math.max(6, Math.round(W / 90));
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      // (7.9.25, owner) each zone's texture faded in and out sideways by a smooth gradient, laid onto a scratch layer first:
      // the narrow upright strips it was blended in drew faint vertical bands, counted from the baked picture's edge, so
      // they shifted every time the floor was re-baked as he swam (a crawling grid on a phone)
      void sw;
      const T = this.zoneTmp || (this.zoneTmp = document.createElement('canvas'));
      if (T.width !== W || T.height !== H) {
        T.width = W;
        T.height = H;
      }
      const tx = T.getContext('2d');
      const xs = [];
      for (let wx = x0 - 2; wx <= x1 + 2; wx += 2) xs.push(wx);
      const WS = xs.map((wx) => wts(wx));
      for (let zi = 0; zi < ZT.length; zi++) {
        const Z = ZT[zi];
        if (!Z.im.ok) continue;
        if (!WS.some((w) => w[zi] >= 0.02)) continue;
        tx.globalCompositeOperation = 'source-over';
        tx.globalAlpha = 1;
        tx.clearRect(0, 0, W, H);
        tx.fillStyle = this.pinnedPattern(tx, Z, Z.im, 512 * k, S(0), Sy(0));
        tx.fillRect(0, 0, W, H);
        const gr = tx.createLinearGradient(S(xs[0]), 0, S(xs[xs.length - 1]), 0),
          span = S(xs[xs.length - 1]) - S(xs[0]) || 1;
        xs.forEach((wx, i) => gr.addColorStop(clamp((S(wx) - S(xs[0])) / span, 0, 1), `rgba(0,0,0,${(alpha * WS[i][zi]).toFixed(3)})`));
        tx.globalCompositeOperation = 'destination-in';
        tx.fillStyle = gr;
        tx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
        ctx.drawImage(T, 0, 0);
      }
      ctx.restore();
    }
    // (7.9.24, owner) the ground's material by how steep it is, in graded steps (tools/seabed_grades.py: sand with a few
    // pebbles, sand and gravel, gravel and cobbles, packed cobbles, rock with sand in its hollows, bare rock), laid in solid
    // patches fixed to the world (about 2.5-9.5 m wide, each its own step from the ground's smoothed slope and a small nudge
    // of its own, so they never form even bands), each patch repainted in the floor's colour and its step's texture over it.
    // The edges between patches are ragged and lean as they go down: never an upright line, never a blend
    {
      const GT =
        this.gradeT ||
        (this.gradeT = [1, 2, 3, 4, 5, 6].map((n) => {
          const im = new Image();
          im.onload = () => {
            im.ok = true;
            if (this.floorCache) this.floorCache.ppm = 0;
          };
          im.src = `assets/textures/seabed_g${n}.png`;
          return { im, pat: null };
        }));
      const hsh = (n) => {
          const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
          return v - Math.floor(v);
        },
        CW = 6;
      // (7.33.0, owner) the abyssal plain's nodule fields: below about 2,700 m, on gentle ground, long stretches of pale silt
      // strewn with dark nodules (tools/seabed_nodules.py), in fields about 30 m long with bare ground between
      const NT =
        this.nodT ||
        (this.nodT = (() => {
          const im = new Image();
          im.onload = () => {
            im.ok = true;
            if (this.floorCache) this.floorCache.ppm = 0;
          };
          im.src = 'assets/textures/seabed_nod.png';
          return { im, pat: null };
        })());
      const bnd = (c) => c * CW + (hsh(c) - 0.5) * 3.5,
        kk = (3.2 * ppm) / 512,
        alpha = 0.85 - 0.5 * smoothstep(20, 600, V ? V.midD : camY);
      const slopeAt = (xa, xb) => {
        let s0 = 0,
          n = 0;
        for (let x = xa - 3; x <= xb + 3; x += 0.75) {
          s0 += Math.abs(g.world.floorAt(x + 0.75) - g.world.floorAt(x - 0.75)) / 1.5;
          n++;
        }
        return s0 / Math.max(1, n);
      };
      const STEP = [0.18, 0.34, 0.52, 0.74, 1.05, 1.6];
      ctx.save();
      for (let c = Math.floor((x0 - 6) / CW); bnd(c) < x1 + 6; c++) {
        const xa = bnd(c),
          xb = bnd(c + 1);
        if (xb < SEA_X0 + 1 || xa > 4960) continue;
        const sl = slopeAt(xa, xb);
        let gs = 0;
        for (const t of STEP) if (sl > t) gs++;
        const dmid = g.world.floorAt((xa + xb) / 2),
          nodOn =
            NT.im.ok &&
            dmid > 2700 &&
            sl <
              0.9 /* (7.33.0) the abyss here is nearly all slope: only 150 m of it is under 32 degrees, so the fields lie on moderate slopes too (about 270 m) */ &&
            hsh(Math.floor(c / 5) * 9.1 + 4) < 0.9 * smoothstep(2700, 3100, dmid) &&
            !(g.world.zoneAt && g.world.zoneAt((xa + xb) / 2, dmid) === 'vent');
        gs = Math.max(0, Math.min(6, gs + Math.round((hsh(c * 7.7 + 3) - 0.5) * 1.3)));
        if (gs === 0 && !nodOn) continue;
        const G = nodOn ? NT : GT[gs - 1];
        if (!G.im.ok) continue;
        const GP = this.pinnedPattern(ctx, G, G.im, 512 * kk, S(0), Sy(0)); /* (7.9.25) never stretched */
        const fa = g.world.floorAt(xa),
          fb = g.world.floorAt(xb),
          edge = (x, f, y, sd) => x + Math.max(0, y - f) * 0.35 * sd + 0.45 * Math.sin(y * 1.9 + x) + 0.25 * Math.sin(y * 5.3 + x * 2.1);
        const yT = Math.min(fa, fb) - 2,
          yB = Math.max(fa, fb) + 40;
        ctx.beginPath();
        for (let y = yT; y <= yB; y += 0.6) ctx.lineTo(S(edge(xa, fa, y, 1)), Sy(y));
        for (let y = yB; y >= yT; y -= 0.6) ctx.lineTo(S(edge(xb, fb, y, 1)), Sy(y));
        ctx.closePath();
        ctx.save();
        ctx.clip();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.fillStyle = fg;
        ctx.fillRect(0, 0, W, H);
        if (nodOn) {
          ctx.fillStyle = 'rgba(204,196,176,0.42)';
          ctx.fillRect(0, 0, W, H);
        } /* the silt under the nodules is paler than the rock about it */
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = nodOn ? 0.94 : alpha;
        ctx.fillStyle = GP;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      ctx.restore();
    }
    // (7.8.1, owner) the second sea's wall is the same seabed carried down: sand at the top, turning by depth (not by
    // the floor below, which there is 11 km down) to the slope's silt, the ooze and the trench's rock, from the same
    // painted textures; the ice only at the very bottom
    if (x1 > AREA2.edge - 30) {
      const yT = V ? V.y0 : camY - this.cam.h / 2 - 5,
        yB = V ? V.y1 : camY + this.cam.h / 2 + 5;
      this.paintWallSeabed(ctx, S, Sy, ppm, x0, x1, yT, yB);
    }
    // rock and sediment: large mottling and a fine grain, pinned to the world so they never swim
    if (!this.phone) this.texture(ctx, 'rock', 19, 0.22 + 0.25 * smoothstep(30, 400, camY), 'soft-light', S(0), Sy(0), area);
    if (ppm > 14 && !this.lite) this.texture(ctx, 'grain', 2.7, 0.3, 'soft-light', S(0.37), Sy(0.61), area);
    // a pale skin of settled silt just under the surface line, darkening below
    {
      /* (10.0.30) silt settles on what faces up: the line breaks off where the ground is a cliff (steeper than 2.5 down a metre, the cliff pieces' own rule); drawn straight down a wall it was a pale ruled hairline inside every cliff face */
      const lay = (dy) => {
        ctx.beginPath();
        let pen = false,
          py = g.world.floorAt(x0 - step);
        for (let x = x0; x <= x1 + step; x += step) {
          const fy = g.world.floorAt(x),
            steep = Math.abs(fy - py) / step > 2.5;
          py = fy;
          if (steep) {
            pen = false;
            continue;
          }
          if (pen) ctx.lineTo(S(x), Sy(fy) + dy);
          else {
            ctx.moveTo(S(x), Sy(fy) + dy);
            pen = true;
          }
        }
        ctx.stroke();
      };
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(235,228,205,0.10)';
      ctx.lineWidth = ppm * 0.36;
      lay(ppm * 0.18);
      ctx.strokeStyle = 'rgba(0,0,0,0.10)';
      ctx.lineWidth = ppm * 0.9;
      lay(ppm * 0.9);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    const gx0 = Math.floor(x0 * 3),
      gx1 = Math.ceil(x1 * 3);
    for (let i = gx0; i < gx1; i++) {
      const x = i / 3,
        base = g.world.floorAt(x);
      for (let j = 0; j < 4; j++) {
        const h = (Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1;
        const yy = base + Math.abs(h) * 3 + j * 0.6;
        ctx.fillRect(S(x + h * 0.3), Sy(yy), Math.max(1, ppm * 0.06), Math.max(1, ppm * 0.04));
      }
    }
    // strata: faint layered bands that show on steep walls
    ctx.lineWidth = Math.max(1, ppm * 0.08);
    const ys0 = Math.floor((V ? V.y0 : viewTop(this.cam)) / 2.2) * 2.2,
      ys1 = (V ? V.y1 : viewBottom(this.cam)) + 2;
    for (let yy = ys0; yy < ys1; yy += 2.2) {
      const k = Math.abs(Math.sin(yy * 7.13));
      ctx.strokeStyle = k > 0.5 ? 'rgba(0,0,0,0.16)' : 'rgba(255,245,225,0.05)';
      ctx.beginPath();
      for (let x = x0; x <= x1 + step; x += step * 2) ctx.lineTo(S(x), Sy(yy + Math.sin(x * 0.35 + yy) * 0.35 + Math.sin(x * 0.07) * 0.8));
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let i = gx0 - (((gx0 % 2) + 2) % 2); i < gx1; i += 2) {
      const x = i / 3,
        base = g.world.floorAt(x);
      const h = Math.abs(Math.sin(i * 3.7) * 9137.13) % 1;
      if (h > 0.25) continue;
      ctx.beginPath();
      ctx.ellipse(S(x), Sy(base + 1 + h * 10), ppm * (0.2 + h), ppm * (0.1 + h * 0.4), 0, 0, TAU);
      ctx.fill();
    }
    // (7.8.0, owner) the second sea's rock: the cliff, the plain's bed and the far wall painted as stone, the floor of the
    // abyss as ice, instead of the sand and silt of the first sea
    // (7.9.20, owner) the west headland, painted last so the seabed's shading never dims the sunlit stone
    if (x0 < SEA_X0 + 12) this.paintCliff(g, ctx, S, Sy, ppm, x0, x1, W, H);
    if (V) this.groundDark(g, ctx, S, Sy, ppm, x0, x1, step, W, H, mixRgb(c, [34, 34, 32], 0.5));
    if (beds) beds();
    // (10.0.0, owner) the island's painted sand, last, over the seabed's dots and bands
    if (x1 > ISLE.x0 - 16) this.paintIsleSand(g, ctx, S, Sy, ppm, x0, x1);
    ctx.restore();
    // (8.8.0, owner) the cliffs' painted faces and the ledges' noses, over the ground and out past its ruled edge (baked with it)
    if (
      !drawCliffs(ctx, g.world, S, Sy, ppm, x0, x1, c, () => {
        if (this.floorCache) this.floorCache.ppm = 0;
      }) &&
      this.floorCache
    )
      this.cliffWait = true;
    // lit edge
    ctx.strokeStyle = 'rgba(255,250,235,0.16)';
    ctx.lineWidth = Math.max(1, ppm * 0.06);
    ctx.beginPath();
    {
      let pen = false;
      for (let x = x0; x <= x1 + step; x += step) {
        const fy = g.world.floorAt(x),
          steep = Math.abs(g.world.floorAt(x + 0.5) - fy) > 1.25;
        if (steep) {
          pen = false;
          continue;
        }
        if (pen) ctx.lineTo(S(x), Sy(fy) + 1);
        else {
          ctx.moveTo(S(x), Sy(fy) + 1);
          pen = true;
        }
      }
    }
    ctx.stroke(); /* (8.8.0) not down a cliff: there the painted face is the edge, and this drew the old ruled line through it */
  },

  // (7.9.1, owner) the ground is not seen into: as in a side-on game where what lies under the surface is dark, only its
  // top skin shows (a metre or so of sediment, lit by the lamp like the rest), then it falls away into near-black. The
  // darkness is measured as the distance from the surface in every direction, not straight down, so a wall's face keeps
  // its skin as the floor does: a dark sheet with the surface line rubbed out of it by soft strokes of shrinking width.
  // Baked with the floor (only when the floor's picture is made), so it costs nothing per frame. Not at the ice, which
  // is lost in the mush instead
  groundDark(g, ctx, S, Sy, ppm, x0, x1, step, W, H, rock) {
    // at a quarter of the pixels (it is a soft gradient: scaled back up it looks the same, and costs a quarter)
    const D = this.gdC || (this.gdC = document.createElement('canvas')),
      dw = Math.ceil(W / 2),
      dh = Math.ceil(H / 2);
    if (D.width !== dw || D.height !== dh) {
      D.width = dw;
      D.height = dh;
    }
    const d = D.getContext('2d');
    d.setTransform(1, 0, 0, 1, 0, 0);
    d.globalCompositeOperation = 'source-over';
    d.globalAlpha = 1;
    d.clearRect(0, 0, dw, dh);
    d.fillStyle = rock ? rgbStr(rock) : 'rgb(2,2,3)';
    d.fillRect(0, 0, dw, dh);
    d.setTransform(
      0.5,
      0,
      0,
      0.5,
      0,
      0
    ); /* (8.8.1) the inside's own rock colour, not black: laid nearly solid, it covers the sand's textures there (their 3 m tile showed as a grid of blots once the inside was no longer dark) */
    const P = [];
    for (let x = x0 - step; x <= x1 + step * 3; x += step * 2) P.push([x, S(x), Sy(g.world.floorAt(x))]);
    d.globalCompositeOperation = 'destination-out';
    d.lineJoin = 'round';
    d.lineCap = 'round';
    // (7.9.1, owner) the skin, never an even band (an even band read as the ground's edge curving away like a 3D
    // shape): each soft step of it wanders, its line pushed in and out by its own slow noise and its width changing
    // along it, so the seabed thins into the dark in patches and tongues
    const R0 = 0.45,
      R1 = 3.4,
      n = 14,
      CH = 7; // (7.9.3, owner) wider and softer
    for (let i = 0; i < n; i++) {
      const r = R1 - ((R1 - R0) * i) / (n - 1),
        amp = (0.15 + 0.55 * (r / R1)) * ppm;
      d.globalAlpha = i === n - 1 ? 1 : 0.17;
      for (let c0 = 0; c0 < P.length - 1; c0 += CH) {
        const c1 = Math.min(P.length - 1, c0 + CH),
          mx = P[(c0 + c1) >> 1][0];
        d.lineWidth = 2 * r * ppm * (0.7 + 0.6 * (0.5 + 0.5 * fbm1(mx / 3.7 + i * 5.3, 2, 17)));
        d.beginPath();
        for (let q = c0; q <= c1; q++) {
          const [wx, px, py] = P[q],
            j = fbm1(wx / 2.3 + i * 7.1, 3, 29) * amp;
          if (q === c0) d.moveTo(px, py + j);
          else d.lineTo(px, py + j);
        }
        d.stroke();
      }
    }
    d.globalAlpha = 1;
    d.globalCompositeOperation = 'source-over';
    // the ice of the second sea's floor (and its last walls) is the mush's: no dark there
    const A = AREA2;
    if (x1 > A.drop2 && x0 < A.cliff - 470) {
      d.globalCompositeOperation = 'destination-out';
      const ya = Sy(A.ice - 30);
      if (ya < H) {
        const gr = d.createLinearGradient(0, ya, 0, Sy(A.ice - 10));
        gr.addColorStop(0, 'rgba(0,0,0,0)');
        gr.addColorStop(1, 'rgba(0,0,0,1)');
        d.fillStyle = gr;
        d.fillRect(S(A.drop2 + 4), ya, S(A.cliff - 470) - S(A.drop2 + 4), H - ya);
      }
      d.globalCompositeOperation = 'source-over';
    }
    if (x0 < SEA_X0 + 14) {
      d.globalCompositeOperation = 'destination-out';
      d.globalAlpha = 1;
      d.beginPath();
      d.moveTo(S(SEA_X0 - 90), Sy(-20));
      for (let y = -20; y <= 40; y += 0.5) d.lineTo(S(cliffEdgeX(y) - 1.2), Sy(y));
      d.lineTo(S(SEA_X0 - 90), Sy(40));
      d.closePath();
      d.fill();
      d.globalCompositeOperation = 'source-over';
    } // (7.9.20) the headland is seen face-on, not cut through: no dark inside it
    ctx.save();
    ctx.globalAlpha = rock ? 0.94 : 1;
    ctx.imageSmoothingQuality = 'low';
    ctx.drawImage(D, 0, 0, dw * 2, dh * 2);
    // (8.8.0, owner: "the rock should not be a void") the inside is in shade, never black: its beds and joints still show. (It was fully dark from
    // 7.9.1-7.9.3, his own call then: "the ground is not seen into")
    ctx.restore();
  },

  // (7.8.1, owner) the seabed on the second sea's wall, by the depth of each band of it: its colour from the same table
  // as the first sea's floor, then the painted textures (assets/textures/seabed*.png) multiplied over it in thin bands,
  // each weighted by depth exactly as the first sea's floor is (sand above 30-70 m, the slope's silt to 300-520 m, the
  // ooze to 2-2.9 km, the trench's rock below); below 55 km it pales into the ice. Then the floor's usual mottling and
  // grain go over it like everywhere else. The texture is pinned to the world, so it never swims
  paintWallSeabed(ctx, S, Sy, ppm, xa, xb, ya, yb, all = false) {
    const A = AREA2;
    if (!all) {
      xa = Math.max(xa, A.edge - 26);
      ya = Math.max(ya, 10.2);
    }
    if (xb <= xa || yb <= ya) return;
    const ss = smoothstep,
      X0 = S(xa),
      X1 = S(xb),
      Y0 = Sy(ya),
      Y1 = Sy(yb);
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    const ICE = [
      [A.ice - 5000, null],
      [A.ice - 1000, [92, 116, 126]],
      [A.ice, [74, 100, 112]]
    ]; /* (7.9.7, owner) clear ice reads dark, the deep seen through it */
    const colAt = (y) => {
      const c = sampleTable(FLOOR_COL, y);
      if (y < A.ice - 5000) return c;
      const t = ss(A.ice - 5000, A.ice - 500, y);
      return c.map((v, i) => Math.round(v + (ICE[2][1][i] - v) * t));
    };
    const gr = ctx.createLinearGradient(0, Y0, 0, Y1);
    for (let k2 = 0; k2 <= 10; k2++) {
      const y = ya + ((yb - ya) * k2) / 10;
      gr.addColorStop(k2 / 10, rgbStr(colAt(y)));
    }
    ctx.fillStyle = gr;
    ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    const ZT = this.seabedZ;
    if (ZT) {
      const k = (3.2 * ppm) / 512,
        bh = Math.max(4, Math.round((Y1 - Y0) / 120)),
        zi2 = [0, 2, 3, 4]; // sand, slope, ooze, trench (no kelp on the wall)
      const wts = (d) => {
        const shelf = 1 - ss(30, 70, d),
          slope = ss(30, 70, d) * (1 - ss(300, 520, d)),
          oz = ss(300, 520, d) * (1 - ss(2000, 2900, d)),
          tr = ss(2000, 2900, d) * (1 - ss(A.ice - 5000, A.ice - 1000, d)),
          sm = shelf + slope + oz + tr || 1;
        return [shelf / sm, slope / sm, oz / sm, tr / sm];
      };
      ctx.globalCompositeOperation = 'multiply';
      for (let n = 0; n < zi2.length; n++) {
        const Z = ZT[zi2[n]];
        if (!Z || !Z.im.ok) continue;
        ctx.fillStyle = this.pinnedPattern(ctx, Z, Z.im, 512 * k, S(0), Sy(0)); /* (7.9.25) never stretched */
        for (let py = Math.floor(Y0); py < Y1; py += bh) {
          const wy = ya + (py + bh / 2 - Y0) / ppm,
            w = wts(wy)[n];
          if (w < 0.02) continue;
          ctx.globalAlpha = (0.85 - 0.5 * ss(20, 600, wy)) * w;
          ctx.fillRect(X0, py, X1 - X0, Math.min(bh, Math.ceil(Y1) - py));
        } /* (7.9.1) bands meet exactly, no seams */
      }
    }
    ctx.restore();
    if (!this.phone) this.texture(ctx, 'rock', 19, 0.22 + 0.25 * ss(30, 400, (ya + yb) / 2), 'soft-light', S(0), Sy(0), [X0, Y0, X1 - X0, Y1 - Y0]);
  },

  // the small things on the bottom: pebbles and shells in the shallows, burrows and worm tubes on
  // the shelf, brittle stars and sea pens on the slope, sea cucumbers, tracks and lumpy
  // xenophyophores on the abyssal plain. Placed by hash, so they are always in the same place.
  drawFloorLife(g, ctx, S, Sy, ppm, x0, x1, t) {
    if (ppm < 12) return;
    const W = g.world,
      CELL = 0.65,
      u = ppm;
    const h = (i, k) => {
      const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
      return v - Math.floor(v);
    };
    const blob = (x, y, rx, ry, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
      ctx.fill();
    };
    const pebbles = (i, tone) => {
      const n = 1 + Math.floor(h(i, 5) * 3);
      for (let k = 0; k < n; k++) {
        const r = u * (0.04 + h(i, 10 + k) * 0.07),
          ox = (h(i, 20 + k) - 0.5) * u * 0.4;
        blob(
          ox,
          -r * 0.5,
          r,
          r * 0.7,
          `rgb(${tone + Math.round(h(i, 30 + k) * 30)},${tone - 4 + Math.round(h(i, 31 + k) * 26)},${tone - 12 + Math.round(h(i, 32 + k) * 20)})`
        );
      }
    };
    const burrow = (i) => {
      blob(0, -u * 0.04, u * 0.22, u * 0.07, 'rgba(225,215,190,0.18)');
      blob(0, -u * 0.03, u * 0.06, u * 0.03, 'rgba(0,0,0,0.55)');
    };
    const brittle = (i, col) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1, u * 0.018);
      ctx.lineCap = 'round';
      for (let k = 0; k < 5; k++) {
        const a0 = (k / 5) * TAU + h(i, 7) * 3,
          c1 = Math.sin(t * 0.6 + k + i) * 0.4;
        ctx.beginPath();
        ctx.moveTo(0, -u * 0.02);
        ctx.quadraticCurveTo(
          Math.cos(a0) * u * 0.1,
          -u * 0.02 + Math.sin(a0) * u * 0.03,
          Math.cos(a0 + c1) * u * 0.2,
          -u * 0.02 + Math.sin(a0 + c1) * u * 0.05
        );
        ctx.stroke();
      }
      blob(0, -u * 0.025, u * 0.035, u * 0.025, col);
      ctx.lineCap = 'butt';
    };
    const seaPen = (i, col) => {
      const hgt = u * (0.3 + h(i, 8) * 0.35),
        sway = Math.sin(t * 0.5 + i * 0.7) * u * 0.06;
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1, u * 0.02);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(sway * 0.3, -hgt * 0.5, sway, -hgt);
      ctx.stroke();
      ctx.lineWidth = Math.max(1, u * 0.012);
      for (let k = 0; k < 7; k++) {
        const f = 0.4 + k * 0.085,
          px = sway * f * f,
          py = -hgt * f;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - u * 0.05, py + u * 0.03);
        ctx.moveTo(px, py);
        ctx.lineTo(px + u * 0.05, py + u * 0.03);
        ctx.stroke();
      }
    };
    for (let i = Math.floor(x0 / CELL); i <= Math.ceil(x1 / CELL); i++) {
      const r = h(i, 1),
        x = (i + h(i, 2)) * CELL,
        d = W.floorAt(x);
      if (d < 0.6 || r > 0.62) continue;
      const sl = W.slopeAt(x);
      if (Math.abs(sl) > 0.9) continue;
      ctx.save();
      ctx.translate(S(x), Sy(d) + u * 0.03);
      ctx.rotate(Math.atan(sl) * 0.8);
      if (d < 45) {
        if (r < 0.28) pebbles(i, 150);
        else if (r < 0.38) {
          ctx.fillStyle = 'rgba(240,230,210,0.75)';
          ctx.beginPath();
          ctx.arc(0, 0, u * 0.06, Math.PI, TAU);
          ctx.fill();
          ctx.strokeStyle = 'rgba(120,100,80,0.5)';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (r < 0.43 && x > 4780) {
          blob(0, -u * 0.06, u * 0.07, u * 0.06, '#241a26');
          ctx.strokeStyle = '#2e2232';
          ctx.lineWidth = Math.max(1, u * 0.012);
          for (let k = 0; k < 9; k++) {
            const a0 = Math.PI + (k / 8) * Math.PI;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a0) * u * 0.06, -u * 0.06 + Math.sin(a0) * u * 0.05);
            ctx.lineTo(Math.cos(a0) * u * 0.14, -u * 0.06 + Math.sin(a0) * u * 0.12);
            ctx.stroke();
          }
        } else if (r < 0.55) {
          ctx.strokeStyle = 'rgba(250,240,215,0.16)';
          ctx.lineWidth = Math.max(1, u * 0.03);
          ctx.beginPath();
          ctx.moveTo(-u * 0.25, -u * 0.01);
          ctx.quadraticCurveTo(0, -u * 0.08, u * 0.25, -u * 0.01);
          ctx.stroke();
        } else if (r < 0.58 && x > 4780) {
          ctx.fillStyle = '#c8603a';
          ctx.beginPath();
          for (let k = 0; k < 10; k++) {
            const a0 = -Math.PI / 2 + (k / 10) * TAU,
              rr = k % 2 ? u * 0.035 : u * 0.1;
            ctx.lineTo(Math.cos(a0) * rr, -u * 0.03 + Math.sin(a0) * rr * 0.4);
          }
          ctx.fill();
        }
      } else if (d < 250) {
        if (r < 0.22) pebbles(i, 105);
        else if (r < 0.33) burrow(i);
        else if (r < 0.41) {
          ctx.strokeStyle = 'rgba(225,215,195,0.6)';
          ctx.lineWidth = Math.max(1, u * 0.02);
          for (let k = 0; k < 4; k++) {
            const ox = (k - 1.5) * u * 0.04,
              hh = u * (0.08 + h(i, 40 + k) * 0.12);
            ctx.beginPath();
            ctx.moveTo(ox, 0);
            ctx.lineTo(ox + Math.sin(t * 0.7 + k) * u * 0.01, -hh);
            ctx.stroke();
          }
        } else if (r < 0.46) {
          ctx.strokeStyle = 'rgba(210,190,170,0.7)';
          ctx.lineWidth = Math.max(1, u * 0.03);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -u * 0.1);
          ctx.stroke();
          ctx.lineWidth = Math.max(1, u * 0.012);
          for (let k = 0; k < 7; k++) {
            const a0 = -Math.PI / 2 + (k - 3) * 0.3 + Math.sin(t + i) * 0.1;
            ctx.beginPath();
            ctx.moveTo(0, -u * 0.1);
            ctx.lineTo(Math.cos(a0) * u * 0.08, -u * 0.1 + Math.sin(a0) * u * 0.08);
            ctx.stroke();
          }
        } else if (r < 0.5) seaPen(i, 'rgba(220,170,120,0.75)');
        else blob(0, -u * 0.02, u * (0.08 + r * 0.1), u * 0.035, 'rgba(200,195,175,0.22)');
      } else if (d < 1200) {
        if (r < 0.12) brittle(i, 'rgba(205,175,160,0.8)');
        else if (r < 0.2) seaPen(i, 'rgba(230,200,160,0.7)');
        else if (r < 0.3) burrow(i);
        else if (r < 0.36) {
          ctx.fillStyle = 'rgba(225,230,220,0.4)';
          ctx.beginPath();
          ctx.moveTo(-u * 0.05, 0);
          ctx.quadraticCurveTo(-u * 0.09, -u * 0.25, -u * 0.06, -u * 0.32);
          ctx.lineTo(u * 0.06, -u * 0.32);
          ctx.quadraticCurveTo(u * 0.09, -u * 0.25, u * 0.05, 0);
          ctx.fill();
        } else if (r < 0.5) pebbles(i, 80);
        else if (r < 0.54) {
          blob(0, -u * 0.06, u * 0.16, u * 0.06, 'rgba(150,110,100,0.85)');
          blob(-u * 0.04, -u * 0.09, u * 0.06, u * 0.02, 'rgba(255,230,220,0.15)');
        } else blob(0, -u * 0.02, u * (0.06 + r * 0.1), u * 0.03, 'rgba(210,205,190,0.2)');
      } else {
        if (r < 0.09) {
          ctx.fillStyle = 'rgba(205,195,170,0.75)';
          ctx.beginPath();
          for (let k = 0; k <= 12; k++) {
            const a0 = Math.PI + (k / 12) * Math.PI,
              rr = u * (0.12 + 0.03 * Math.sin(k * 2.3 + i));
            ctx.lineTo(Math.cos(a0) * rr, Math.sin(a0) * rr * 0.8);
          }
          ctx.fill();
        } else if (r < 0.17) brittle(i, 'rgba(200,190,175,0.75)');
        else if (r < 0.22) {
          blob(0, -u * 0.07, u * 0.17, u * 0.07, 'rgba(215,150,160,0.8)');
          ctx.fillStyle = 'rgba(215,150,160,0.8)';
          for (let k = 0; k < 5; k++) ctx.fillRect(-u * 0.12 + k * u * 0.06, -u * 0.02, Math.max(1, u * 0.015), u * 0.03);
          for (let k = 0; k < 3; k++) ctx.fillRect(-u * 0.12 + k * u * 0.025, -u * 0.17, Math.max(1, u * 0.012), u * 0.05);
        } else if (r < 0.34) {
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          for (let k = 0; k < 8; k++)
            ctx.fillRect(k * u * 0.07 - u * 0.25, -u * 0.01 + Math.sin(k * 0.9 + i) * u * 0.015, Math.max(1, u * 0.025), Math.max(1, u * 0.015));
        } else if (r < 0.44) burrow(i);
        else if (r < 0.48) {
          ctx.strokeStyle = 'rgba(200,190,160,0.7)';
          ctx.lineWidth = Math.max(1, u * 0.015);
          const hh = u * (0.4 + h(i, 9) * 0.3),
            sw = Math.sin(t * 0.3 + i) * u * 0.04;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(0, -hh * 0.6, sw, -hh);
          ctx.stroke();
          for (let k = 0; k < 6; k++) {
            const a0 = -Math.PI / 2 + (k - 2.5) * 0.35;
            ctx.beginPath();
            ctx.moveTo(sw, -hh);
            ctx.quadraticCurveTo(sw + Math.cos(a0) * u * 0.08, -hh + Math.sin(a0) * u * 0.1, sw + Math.cos(a0) * u * 0.12, -hh + u * 0.02);
            ctx.stroke();
          }
        } else blob(0, -u * 0.02, u * (0.06 + r * 0.1), u * 0.03, 'rgba(200,200,190,0.18)');
      }
      ctx.restore();
    }
  },

  // Rocks and ledges are drawn once into a picture (see drawRockArt) and reused; the ones that have
  // not been seen for a while are let go, so memory stays small however far Earl wanders.
  // (7.9.21, owner) a secondary rock (fallen or jutting at the headland's foot) is made of the primary's stone: the cliff's
  // texture pinned to the world exactly as on the face, the same water darkening, only its own rounded shading
  drawCliffRock(ctx, rk, S, Sy, ppm) {
    const im = this.cliffIm,
      k = ppm / 40,
      tw = 512 * k,
      top = Sy(-14),
      W = this.W;
    const xs = rk.poly.map((p) => S(p.x)),
      ys = rk.poly.map((p) => Sy(p.y)),
      x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      y0 = Math.min(...ys),
      y1 = Math.max(...ys);
    ctx.save();
    ctx.beginPath();
    rk.poly.forEach((p, i) => (i ? ctx.lineTo(S(p.x), Sy(p.y)) : ctx.moveTo(S(p.x), Sy(p.y))));
    ctx.closePath();
    ctx.clip();
    const ox = ((S(0) % tw) + tw) % tw;
    for (let px = ox - tw; px < W + tw; px += tw) if (px < x1 && px + tw > x0) ctx.drawImage(im, px, top, tw, 1600 * k);
    const gd = ctx.createLinearGradient(0, Sy(0), 0, Sy(28));
    gd.addColorStop(0, 'rgba(40,78,92,0.25)');
    gd.addColorStop(0.4, 'rgba(22,48,62,0.5)');
    gd.addColorStop(1, 'rgba(10,22,32,0.75)');
    ctx.fillStyle = gd;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    const sh = ctx.createLinearGradient(0, y0, 0, y1);
    sh.addColorStop(0, 'rgba(255,250,235,0.08)');
    sh.addColorStop(0.5, 'rgba(0,0,0,0)');
    sh.addColorStop(1, 'rgba(0,0,0,0.4)');
    ctx.fillStyle = sh;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.restore();
  },

  drawRock(ctx, rk, S, Sy, ppm, world) {
    let C = rk._spr;
    if (!C || ppm > C.bp * 1.3) {
      const bp = Math.min(Math.max(ppm, 24) * 1.2, 72, 3600 / Math.max(1, rk.x1 - rk.x0 + 3));
      const mg = 1.4; // room above for growth
      const ox = rk.x0 - mg,
        oy = rk.y0 - mg * 2,
        cw = Math.ceil((rk.x1 - rk.x0 + mg * 2) * bp),
        ch = Math.ceil((rk.y1 - rk.y0 + mg * 3) * bp);
      const c = document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      const x = c.getContext('2d');
      const d = (rk.y0 + rk.y1) / 2;
      const base = sampleTable(FLOOR_COL, d); // (7.10.11, owner) a rock is the ground's own stone: its colour, not a paler grey
      const tile = x.createPattern(this.noiseTile('rock', 192, 11, 5, 1.3), 'repeat');
      drawRockArt(
        x,
        rk.poly.map((p) => [(p.x - ox) * bp, (p.y - oy) * bp]),
        rk.kind,
        d,
        rk.seed,
        bp,
        tile,
        base
      );
      {
        const G6 = this.gradeT && this.gradeT[5]; // and the bare-rock texture the steep ground wears, multiplied as strongly as on the floor
        if (G6 && G6.im.ok) {
          const pat = x.createPattern(G6.im, 'repeat'),
            sc = (3.2 * bp) / 512;
          pat.setTransform(new DOMMatrix([sc, 0, 0, sc, (-ox * bp) % (512 * sc), (-oy * bp) % (512 * sc)]));
          x.save();
          x.beginPath();
          wanderPoly(
            rk.poly.map((p) => [(p.x - ox) * bp, (p.y - oy) * bp]),
            rk.seed,
            bp
          ).forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
          x.closePath();
          x.clip(); /* (10.13.0) the outline as drawn */
          x.globalCompositeOperation = 'multiply';
          x.globalAlpha = 0.85 - 0.5 * smoothstep(20, 600, d);
          x.fillStyle = pat;
          x.fillRect(0, 0, cw, ch);
          x.restore();
        }
      }
      let facesOk = true;
      if (Math.min(rk.x1 - rk.x0, rk.y1 - rk.y0) > 4.5) {
        // (7.9.3, owner) a big rock is not seen into either; (10.0.32) its inside in shade, never a void, as the ground's (8.8.0)
        this.rockDark(x, rk, ox, oy, bp, cw, ch, mixRgb(base, [34, 34, 32], 0.5));
        if (rk.kind !== 'ship' && !rk.noFaces) {
          const F = rk._faces || (rk._faces = rockFaces(rk.poly, rk.seed || 1));
          if (F.length)
            facesOk = drawFaces(
              x,
              F,
              (wx, wy) => [(wx - ox) * bp, (wy - oy) * bp],
              bp,
              base,
              () => {
                rk._spr = null;
              }
            );
        }
      } /* (10.0.32) its tall steep sides wear the cliffs' painted faces (js/cliff.js rockFaces) */
      // (10.21.1, owner: "it just doesn't belong... It's just a rock pasted on") a rock that stands on the seabed is bedded in
      // it. Where its foot meets the floor the rock is let go along an uneven line, so the ground's own sand lies against
      // it, higher here and lower there; just over that line the stone is in the shade of its own foot; and in the shallows its upper
      // faces carry growth in a few uneven patches (dull pink crust, olive turf), never sprinkled. All of it inside the
      // rock's own outline. The rock's shape, and where he bumps into it, are as they were.
      if (world && world.floorAt && rk.kind !== 'ship') {
        let sd = ((rk.seed || 1) * 9301 + 49297) % 233280;
        const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
        const ph = [rnd() * 6, rnd() * 6, rnd() * 6],
          lift = (wx) => 0.22 + 0.2 * Math.sin(wx * 1.7 + ph[0]) + 0.14 * Math.sin(wx * 4.1 + ph[1]) + 0.08 * Math.sin(wx * 9.3 + ph[2]),
          X = (wx) => (wx - ox) * bp,
          Y = (wy) => (wy - oy) * bp;
        const onFloor = world.floorAt((rk.x0 + rk.x1) / 2) - rk.y1 < 1.2; /* a ledge out of a wall, or a rock hung in a cave's roof, is left alone */
        if (onFloor) {
          x.save();
          x.globalCompositeOperation = 'source-atop';
          // the shade of its own foot, then the drift over it
          for (const [up, al, col] of [
            [0.55, 0.1, '8,12,12'],
            [0.28, 0.14, '8,12,12']
          ]) {
            x.fillStyle = `rgba(${col},${al})`;
            x.beginPath();
            x.moveTo(0, ch);
            for (let wx = rk.x0 - mg; wx <= rk.x1 + mg; wx += 0.2) x.lineTo(X(wx), Y(world.floorAt(wx) - lift(wx) - up));
            x.lineTo(cw, ch);
            x.closePath();
            x.fill();
          }
          // the seabed itself covers its foot: below an uneven line a little over the floor's the rock is let go, in three
          // steps, so the real sand shows there and the rock stands in it (sand painted onto the rock was a pale flat patch)
          x.globalCompositeOperation = 'destination-out';
          for (const [k, al] of [
            [1, 0.45],
            [0.55, 0.6],
            [0.15, 1]
          ]) {
            x.fillStyle = `rgba(0,0,0,${al})`;
            x.beginPath();
            x.moveTo(0, ch);
            for (let wx = rk.x0 - mg; wx <= rk.x1 + mg; wx += 0.2) x.lineTo(X(wx), Y(world.floorAt(wx) - Math.max(0.02, lift(wx)) * k));
            x.lineTo(cw, ch);
            x.closePath();
            x.fill();
          }
          x.globalCompositeOperation = 'source-atop';
          if (d < 60) {
            const n = 3 + Math.floor(rnd() * 3),
              kG = clamp(1 - d / 60, 0, 1);
            for (let i = 0; i < n; i++) {
              const wx = rk.x0 + (0.12 + 0.76 * rnd()) * (rk.x1 - rk.x0),
                wy = rk.y0 + rnd() * 0.45 * (rk.y1 - rk.y0),
                r = (0.35 + rnd() * 0.7) * bp,
                pink = rnd() < 0.45,
                col = pink ? '150,104,112' : '74,96,58';
              for (let j = 0; j < 7; j++) {
                const bx = X(wx) + (rnd() - 0.5) * r * 1.6,
                  by2 = Y(wy) + (rnd() - 0.5) * r * 0.9,
                  br = r * (0.25 + rnd() * 0.45),
                  gr = x.createRadialGradient(bx, by2, 0, bx, by2, br);
                gr.addColorStop(0, `rgba(${col},${(0.42 * kG).toFixed(3)})`);
                gr.addColorStop(0.7, `rgba(${col},${(0.26 * kG).toFixed(3)})`);
                gr.addColorStop(1, `rgba(${col},0)`);
                x.fillStyle = gr;
                x.fillRect(bx - br, by2 - br, br * 2, br * 2);
              }
            }
          }
          x.restore();
        }
      }
      C = rk._spr = { c, bp, ox, oy, cw, ch };
      if (!facesOk || !(this.gradeT && this.gradeT[5] && this.gradeT[5].im.ok)) C.bp = 0.01; /* (7.10.11) baked before its texture came: made again */
      const keep = this.rockSprites || (this.rockSprites = []);
      keep.push(rk);
      if (keep.length > 120) {
        const old = keep.shift();
        if (old !== rk) old._spr = null;
      }
    }
    const k = ppm / C.bp;
    ctx.drawImage(C.c, S(C.ox), Sy(C.oy), C.cw * k, C.ch * k);
  },

  // (7.9.3, owner) the boulders, ledges and shelf of the first sea, as the floor (groundDark): only a wandering skin of rock
  // a metre or two in from every face shows, the inside falls to near-black. Baked into the rock's own picture, once
  rockDark(x, rk, ox, oy, bp, cw, ch, rock) {
    const w = Math.ceil(cw / 2),
      h = Math.ceil(ch / 2),
      D = document.createElement('canvas');
    D.width = w;
    D.height = h;
    const d = D.getContext('2d');
    d.fillStyle = rock ? rgbStr(rock) : 'rgb(2,2,3)';
    d.fillRect(0, 0, w, h);
    d.setTransform(0.5, 0, 0, 0.5, 0, 0);
    // the outline, cut into pieces about 0.6 m long, each knowing how far round it is (for the noise)
    const P = [];
    let sAcc = 0;
    const poly = rk.poly;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i],
        b = poly[(i + 1) % poly.length],
        L = Math.hypot(b.x - a.x, b.y - a.y),
        n = Math.max(1, Math.ceil(L / 0.6));
      for (let j = 0; j < n; j++) {
        const t = j / n;
        P.push([a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, sAcc + L * t]);
      }
      sAcc += L;
    }
    d.globalCompositeOperation = 'destination-out';
    d.lineJoin = 'round';
    d.lineCap = 'round';
    const R0 = 0.45,
      R1 = 3.4,
      n = 14,
      sd = (rk.seed || 1) * 0.37; // (7.9.3, owner) wider: a ledge or overhang is nearly all skin
    for (let i = 0; i < n; i++) {
      const r = R1 - ((R1 - R0) * i) / (n - 1),
        amp = 0.25 + 0.85 * (r / R1);
      d.globalAlpha = i === n - 1 ? 1 : 0.17;
      d.lineWidth = 2 * r * bp * (0.8 + 0.4 * (0.5 + 0.5 * fbm1(i * 5.3 + sd, 2, 17)));
      d.beginPath();
      P.forEach(([px, py, sp], q) => {
        const jx = fbm1(sp / 2.3 + i * 7.1 + sd, 3, 29) * amp,
          jy = fbm1(sp / 2.3 + i * 3.7 + sd + 50, 3, 31) * amp,
          X = (px + jx - ox) * bp,
          Y = (py + jy - oy) * bp;
        if (q) d.lineTo(X, Y);
        else d.moveTo(X, Y);
      });
      d.closePath();
      d.stroke();
    }
    x.save();
    x.globalCompositeOperation = 'source-atop';
    x.globalAlpha = rock ? 0.94 : 1;
    x.drawImage(D, 0, 0, w * 2, h * 2);
    x.restore();
  },

  // (7.0.2) the deep readable without lifting the dark. Drawn after the light, added on (lighter):
  // - a rim of light along the seabed's and the rocks' edges: barely there on its own below about 200 m, picked up
  //   strongly wherever a light falls (the lamp, the sub's lights, glow sticks, flares: litAt);
  // - silt on the seabed where a light falls: fine grains fixed to the ground, in bone and mud;
  // - the deep places giving off their own dim light: the whale fall's bones, the brine pool's mirror, the seep's
  //   bacterial mats (the vents already glow), so each reads as a shape from a distance
  drawDeepRim(g, S, Sy, ppm) {
    const ctx = this.ctx,
      W = this.W,
      H = this.H,
      cam = this.cam,
      Wd = g.world,
      t = g.time;
    if (viewBottom(cam) < 150) return;
    const deep = (y) => clamp((y - 180) / 320, 0, 1),
      hsh = (n) => {
        const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
        return v - Math.floor(v);
      };
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const seg = (x0, y0, x1, y1, a, w) => {
      ctx.strokeStyle = `rgba(206,206,186,${a.toFixed(3)})`;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    };
    // the seabed's edge, and silt where it is lit
    const step = Math.max(5, W / 150);
    let pw = null,
      py = null,
      psx = null;
    const stepW = Math.pow(2, Math.round(Math.log2(Math.max(0.0625, step / ppm)))),
      w0 = Math.floor((cam.x - (W / 2 + step) / ppm) / stepW) * stepW; // (7.1.1) world-fixed samples: no shimmer
    for (let wx = w0; S(wx) <= W + step; wx += stepW) {
      const sx = S(wx),
        fy = Wd.floorAt(wx),
        sy = Sy(fy);
      if (pw !== null && (sy > -30 || py > -30) && (sy < H + 30 || py < H + 30)) {
        const d = deep(fy);
        if (d > 0 && !(fy > AREA2.ice - 40 && wx > AREA2.drop2)) {
          const lit = this.litAt(
              wx,
              fy - 0.6
            ) /* (10.6.2) litAt reads the screen and is given metres here, so this edge has never answered a lamp. 10.6.0 gave it the screen's place, and a beaded white line ran along the deep floor under every lamp (seen at Dave's Haul and the whale fall): the look the owner knows is the one without it, so it is as it was until he has seen both */,
            a = d * (0.05 + 0.55 * lit); /* (7.9.1) no edge at the ice: lost in the mush */
          const wall = smoothstep(
            1.2,
            2.5,
            Math.abs(sy - py) / Math.max(1, sx - psx)
          ); /* (10.0.30) not down a cliff: there the painted face is the edge and stands out past this line, so the lit edge was a pale ruled hairline drawn through every cliff face in the deep (as 8.8.0 found for the floor's own lit edge) */
          if (a * (1 - wall) > 0.008) {
            seg(psx, py, sx, sy, a * (1 - wall) * 0.22, Math.max(3, ppm * 0.3));
            seg(psx, py, sx, sy, a * (1 - wall), Math.max(1, ppm * 0.05));
          }
          if (lit > 0.04)
            for (let c = Math.ceil(pw * 6); c <= Math.floor(wx * 6); c++) {
              const h1 = hsh(c),
                h2 = hsh(c + 0.37),
                h3 = hsh(c + 0.71),
                gx = c / 6 + h1 * 0.16,
                gy = Wd.floorAt(gx) + 0.04 + h2 * h2 * 0.9;
              ctx.fillStyle =
                h3 < 0.65 ? `rgba(196,186,160,${(lit * d * (0.25 + 0.35 * h3)).toFixed(3)})` : `rgba(120,108,86,${(lit * d * 0.35).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(S(gx), Sy(gy), Math.max(0.6, ppm * (0.015 + 0.025 * h1)), 0, TAU);
              ctx.fill();
            }
        }
      }
      pw = wx;
      py = sy;
      psx = sx;
    }
    // the rocks' edges
    const x0 = viewLeft(cam) - 4,
      x1 = viewRight(cam) + 4,
      y0 = viewTop(cam) - 4,
      y1 = viewBottom(cam) + 4;
    for (const rk of Wd.rocks) {
      if (rk.kind === 'oldone' || rk.hidden || rk.x1 < x0 || rk.x0 > x1 || rk.y1 < y0 || rk.y0 > y1) continue;
      const d = deep((rk.y0 + rk.y1) / 2);
      if (d <= 0) continue;
      const P0 = rk.poly;
      const FC = rk._faces && rk._faces.length ? rk._faces : null; /* (10.0.32) no lit edge under a painted face: the face is the edge there */
      for (let i = 0; i < P0.length; i++) {
        const A = P0[i],
          B = P0[(i + 1) % P0.length],
          mx = (A.x + B.x) / 2,
          my = (A.y + B.y) / 2;
        if (
          FC &&
          Math.abs(B.y - A.y) > 2.5 * Math.abs(B.x - A.x) &&
          FC.some(
            (f) =>
              my >= Math.min(f.y, f.y1) - 0.05 &&
              my <= Math.max(f.y, f.y1) + 0.05 &&
              Math.abs(mx - (f.x + ((f.x1 - f.x) * (my - f.y)) / (f.y1 - f.y || 1))) < 0.6
          )
        )
          continue;
        const lit = this.litAt(mx, my),
          up = A.x !== B.x ? clamp(1 - Math.abs((B.y - A.y) / (B.x - A.x)) * 0.5, 0.3, 1) : 0.3,
          a = d * up * (0.035 + 0.5 * lit);
        if (a > 0.008) {
          seg(S(A.x), Sy(A.y), S(B.x), Sy(B.y), a * 0.2, Math.max(3, ppm * 0.25));
          seg(S(A.x), Sy(A.y), S(B.x), Sy(B.y), a, Math.max(1, ppm * 0.045));
        }
      }
    }
    const inV = (x, y, r) => x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r;
    // (7.36.0, owner) the whale fall gives off no glow here any more: the added copy drew over the sub, and at 3,300 m
    // bones are seen only by a light
    // the brine pool: its still mirror catches what little light there is
    const B = Wd.brine;
    if (B && inV((B.x0 + B.x1) / 2, B.y, 40)) {
      ctx.strokeStyle = 'rgba(176,196,206,0.22)';
      ctx.lineWidth = Math.max(1, ppm * 0.07);
      ctx.beginPath();
      for (let x = B.x0 - 1; x <= B.x1 + 1; x += 0.5) {
        const y = Sy(B.y) + Math.sin(x * 0.9 + t * 0.6) * ppm * 0.04;
        x === B.x0 - 1 ? ctx.moveTo(S(x), y) : ctx.lineTo(S(x), y);
      }
      ctx.stroke();
      const hz = ctx.createLinearGradient(0, Sy(B.y - 1.4), 0, Sy(B.y));
      hz.addColorStop(0, 'rgba(150,172,190,0)');
      hz.addColorStop(1, `rgba(150,172,190,${(0.07 + 0.02 * Math.sin(t * 0.7)).toFixed(3)})`);
      ctx.fillStyle = hz;
      ctx.fillRect(S(B.x0), Sy(B.y - 1.4), (B.x1 - B.x0) * ppm, ppm * 1.4);
    }
    // the seep: its white bacterial mats faintly luminous on the mud
    const Pp = Wd.seep;
    if (Pp && inV(Pp.x, Pp.y, 30))
      for (let k = 0; k < 7; k++) {
        const x = Pp.x + (k - 3) * 2.2 + Math.sin(k * 3.1) * 0.8,
          y = Sy(Wd.floorAt(x)) - ppm * 0.05,
          gg = ctx.createRadialGradient(S(x), y, 0, S(x), y, ppm * 1.6);
        gg.addColorStop(0, `rgba(220,222,206,${(0.1 + 0.03 * Math.sin(t * 0.5 + k)).toFixed(3)})`);
        gg.addColorStop(1, 'rgba(220,222,206,0)');
        ctx.fillStyle = gg;
        ctx.save();
        ctx.translate(S(x), y);
        ctx.scale(1, 0.25);
        ctx.translate(-S(x), -y);
        ctx.fillRect(S(x) - ppm * 1.6, y - ppm * 1.6, ppm * 3.2, ppm * 3.2);
        ctx.restore();
      }
    ctx.restore();
  }
};
