// (10.8.0) The renderer's distance and the water's own light: the far seabed's haze and pictures, far living lights, far
// animals, the far kelp, the shafts of light, the murk (a part of js/render.js, put back on the Renderer there; moved
// here by tools/move_methods.cjs). Each layer here takes its place from js/view.js.
import { rgbStr, sampleTable, clamp, fbm1, smoothstep } from './util.js';
import { AREA2, AREA2_OPEN, WORLD_W, EAST, BOAT, yardX } from './world.js';
import { X0 as SEA_X0 } from './mapx.js';
import { layerView } from './view.js';
import { UPRIGHT } from './fauna.js';
import { WATER_ALBEDO, FAR_IMG, ambientAt, fishDrawLen } from './render.js';
import { viewBottom, viewLeft, viewRight, viewX, viewY } from './view.js';

export const far = {
  // an animation frame with the water's tint laid over it (made on first use, kept with the frame)
  // (7.13.0, owner) depth round him: a few animals of the kinds about him swim far behind the scene, smaller, slower to
  // scroll (a far plane at 45-67 % of the camera's motion), kinds of half a metre and up, sunk into the water's colour; never caught, never in the
  // way.
  // Only where there is light to see them (the deep's dark hides them, as it should)
  // (8.0.0, docs/PLAN_FISH.md: far living lights) Below the daylight the far animals cannot be seen, and the dark was
  // empty beyond the lamp. Now and then, far off, something answers: a point or a short uneven run of points lights for
  // a second and is gone (real deep water is full of this). Each is a far animal that is never drawn, standing in its own
  // place on a far plane (it scrolls at half the camera's pace), dark nearly all the time, with its own clock; its points
  // light one after another when it has more than one. Blue, pinpricks (the organs' own drawing), never over the seabed.
  // (10.0.0, owner: "far faint blue flashes that can never be caught") They were there and could not be seen: with his lamp lit
  // the eye's setting cut each to a tenth. Now a far flash holds against the eye as a legend's lights do (still only a point
  // of faint light), comes on quickly and dies slowly as a real flash does, and one far animal in ten is a small shoal that
  // goes off together, a handful of points scattering. Never frequent (about one somewhere on the screen every five
  // seconds). Never reachable: the far plane slides off at half his pace as he swims at one, none lights within 5 m of him
  // on the screen (easing in to 11 m), and none in his beam, which would put it in reach of his light.
  farLights(g, ppm, t, out) {
    if (g.fauna)
      g.fauna.noGather = !!(
        g.mode !== 'play' ||
        g.storyScene ||
        g.frozen ||
        g.tut ||
        g.lesson ||
        g.tutFreeze ||
        g.fight ||
        g.fading ||
        g.aboard ||
        g.ashore ||
        g.cabin ||
        g.tunnel ||
        g.prisoner
      ); /* (10.0.0) fauna.js gather: nothing gathers in the story's scenes, a talk, the tutorial or out of the water (the renderer sees the game's state every frame; fauna.update is not handed it) */
    const cam = this.cam,
      depth = cam ? cam.y : 0;
    if (!cam || g.mode !== 'play' || g.aboard || depth < 220) return;
    const sm = (a, b, x) => {
        const q = clamp((x - a) / (b - a), 0, 1);
        return q * q * (3 - 2 * q);
      },
      dens = sm(220, 420, depth) * (1 - 0.45 * sm(2600, 4200, depth));
    const P = 0.5,
      fp = ppm * 0.6,
      cell = 7,
      W = this.W,
      H = this.H,
      cx = cam.x * P,
      cy = cam.y * P,
      hw = W / 2 / fp + 1.5,
      hh = H / 2 / fp + 1.5;
    const hash = (i, j, k) => {
      let h = (i * 374761393 + j * 668265263 + k * 2147483647) | 0;
      h = ((h ^ (h >>> 13)) * 1274126177) | 0;
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    const LV = layerView(
      cam,
      ppm,
      W,
      H,
      P * 0.6
    ); /* (10.8.0, the sweep) these pass at three tenths of the world's pace, so they take only that share of the slide the whole picture is given (they had taken all of it, and trembled against the water) */
    const e = g.earl,
      m0 = e.inSub && g.sub ? g.sub : e,
      ex = viewX(cam, ppm, W, m0.x),
      ey = viewY(cam, ppm, H, m0.y),
      keep = (e.inSub ? 2 : 1) * ppm;
    for (let i = Math.floor((cx - hw) / cell); i <= Math.floor((cx + hw) / cell); i++)
      for (let j = Math.floor((cy - hh) / cell); j <= Math.floor((cy + hh) / cell); j++) {
        if (hash(i, j, 1) > 0.27 * dens) continue;
        const shoal = hash(i, j, 12) < 0.1,
          per = (8 + hash(i, j, 2) * 17) * (shoal ? 2.2 : 1),
          ph = (t + hash(i, j, 3) * per) % per,
          n = shoal ? 5 + Math.floor(hash(i, j, 4) * 4) : 1 + Math.floor(hash(i, j, 4) * hash(i, j, 5) * 4.5),
          gap = shoal ? 0.07 : 0.14,
          dur = 0.55 + hash(i, j, 6) * 0.9;
        if (ph > dur + n * gap) continue; // dark
        const qx = (i + 0.15 + hash(i, j, 7) * 0.7) * cell + Math.sin(t * 0.11 + i) * 0.4,
          qy = (j + 0.15 + hash(i, j, 8) * 0.7) * cell + Math.cos(t * 0.09 + j) * 0.3,
          ang = hash(i, j, 9) * 6.283,
          len = (0.25 + hash(i, j, 10) * 0.9) * (shoal ? 1.8 : 1),
          top = 0.34 + hash(i, j, 11) * 0.42;
        for (let m = 0; m < n; m++) {
          const q = (ph - m * gap) / dur;
          if (q <= 0 || q >= 1) continue;
          const u = n > 1 ? (m / (n - 1) - 0.5) * len * (0.8 + hash(i, j, 20 + m) * 0.4) : 0,
            v = shoal ? (hash(i, j, 40 + m) - 0.5) * 0.9 * (1 + 0.5 * q) : 0; // (a shoal's points lie off the line too, and drift apart as they fade)
          const sx = W / 2 + (qx + Math.cos(ang) * u - Math.sin(ang) * v - cx) * fp + LV.share,
            sy = H / 2 + (qy + Math.sin(ang) * u + Math.cos(ang) * v - cy) * fp + LV.shareY;
          if (sx < 0 || sx > W || sy < 0 || sy > H) continue;
          const wx = cam.x + (sx - W / 2) / ppm,
            wy = cam.y + (sy - H / 2) / ppm;
          if (wy > g.world.floorAt(clamp(wx, 0, WORLD_W - 1)) - 0.6) continue;
          const near = sm(5 * keep, 11 * keep, Math.hypot(sx - ex, sy - ey)),
            beam = 1 - Math.min(1, this.litAt(sx, sy) * 2.5),
            env = q < 0.14 ? q / 0.14 : Math.pow(1 - (q - 0.14) / 0.86, 1.7),
            lv = top * env * dens * near * beam;
          if (lv > 0.02) out.push([sx, sy, lv, shoal ? 0.34 : 0.42, [120, 176, 255], 1]);
        }
      }
  },

  drawBgAnimals(g, ppm, t) {
    const ctx = this.ctx,
      cam = this.cam,
      W = this.W,
      H = this.H,
      L = this.bgA || (this.bgA = []),
      dt = Math.min(0.1, Math.max(0, t - (this.bgT ?? t)));
    this.bgT = t;
    if (g.mode !== 'play' || g.aboard || cam.y < 4) {
      L.length = 0;
      return;
    }
    const amb = ambientAt(cam.y, g.dayEff || 1);
    if (amb < 0.06) {
      L.length = 0;
      return;
    }
    const maxN = this.phone ? 3 : 4;
    if (L.length < maxN && Math.random() < dt * 0.5) {
      const pool = g.fauna.list.filter(
        (c) => !c.dead && !c.pet && (c.len || 0) >= 0.5 && c.sp.v.hab !== 'floor' && c.sp.v.hab !== 'drift' && !UPRIGHT[c.sp.id]
      );
      if (pool.length) {
        const c = pool[Math.floor(Math.random() * pool.length)],
          p = 0.45 + Math.random() * 0.22,
          dir = Math.random() < 0.5 ? -1 : 1,
          half = W / 2 / (ppm * p) + 4;
        const n = c.sp.v.sch ? 1 + Math.floor(Math.random() * Math.min(5, c.sp.v.sch)) : 1,
          fx0 = cam.x - dir * half,
          fy0 = cam.y + (((Math.random() - 0.5) * H) / (ppm * p)) * 0.7;
        for (let i = 0; i < n; i++)
          L.push({
            sp: c.sp,
            len: c.len,
            p,
            dir,
            fx: fx0 - dir * i * c.len * 1.6 + (Math.random() - 0.5),
            fy: fy0 + (Math.random() - 0.5) * c.len * 2,
            v: Math.max(0.6, c.cruise || 0.8) * (0.7 + Math.random() * 0.4),
            ph: Math.random() * 10,
            wob: Math.random()
          });
      }
    }
    for (let i = L.length - 1; i >= 0; i--) {
      const a = L[i];
      a.fx += a.dir * a.v * dt;
      a.ph += dt * 3;
      const sx = W / 2 + (a.fx - cam.x) * ppm * a.p + (1 - a.p) * (cam.rx || 0),
        sy = H / 2 + (a.fy - cam.y) * ppm * a.p + (1 - a.p) * (cam.ry || 0),
        Ld /* (10.8.0, the sweep) a far animal takes its own pace's share of the picture's slide */ = fishDrawLen(a.len) * ppm * a.p;
      if ((a.dir > 0 && sx > W + Ld * 2) || (a.dir < 0 && sx < -Ld * 2) || Math.abs(sy - H / 2) > H) {
        L.splice(i, 1);
        continue;
      }
      if (sx < -Ld * 2 || sx > W + Ld * 2 || Ld < 3) continue;
      ctx.save();
      ctx.globalAlpha = 0.42 * Math.min(1, amb * 4) * (0.7 + a.p * 0.5);
      ctx.translate(sx, sy);
      ctx.scale(a.dir > 0 ? -1 : 1, 1);
      this.drawCached(ctx, a.sp, Ld, a.ph, a.wob, null);
      ctx.restore();
    }
  },

  drawFar(g, S, Sy, dayEff) {
    // (9.24.0) FAR_IMG: the baked distance pictures, see below
    const ctx = this.ctx,
      cam = this.cam,
      ppm = cam.ppm,
      W = this.W,
      H = this.H;
    // (9.3.1, owner: "very blocky and cartoon-like... a flat color... abruptly changes from turquoise to teal to blue") the
    // far seabed is haze now, not a shape: each layer much fainter and with no edge, its outline filled eight times, each a
    // step lower, so it thickens in over about 15 m below where its edge was (stacked fills, no canvas blur: iPhone Safari)
    const HZ = 8;
    for (const [par, alpha, off] of [
      [0.35, 0.2, 70],
      [0.6, 0.26, 30]
    ]) {
      ctx.fillStyle = rgbStr(sampleTable(WATER_ALBEDO, cam.y + 200), alpha / HZ);
      const pts = [];
      // (7.9.4, owner) past the edge of the second sea the far seabed fades out sideways as it falls away, so no line is left
      {
        const kE = ppm * par,
          sxE = viewX(cam, kE, W, AREA2.edge),
          fw = 60 * kE;
        if (AREA2_OPEN && sxE < W + 10) {
          const col = sampleTable(WATER_ALBEDO, cam.y + 200),
            gr = ctx.createLinearGradient(sxE - fw * 0.2, 0, sxE + fw, 0);
          gr.addColorStop(0, rgbStr(col, alpha / HZ));
          gr.addColorStop(1, rgbStr(col, 0));
          ctx.fillStyle = gr;
        }
      }
      // (7.1.1) sampled at fixed places in the world (not at fixed places on the screen): the outline no longer shimmers
      // up and down as the camera moves
      const k = ppm * par,
        stepW = Math.pow(2, Math.round(Math.log2(Math.max(0.25, 20 / k)))),
        f0 = Math.floor((cam.x + (-10 - W / 2) / k) / stepW) * stepW,
        f1 = cam.x + (W + 20 - W / 2) / k + stepW;
      for (let fx = f0; fx <= f1; fx += stepW) {
        const sx = viewX(cam, k, W, fx);
        const past = Math.max(0, fx - AREA2.edge),
          d =
            g.world.floorAt(clamp(Math.min(fx, AREA2.edge), SEA_X0 + 60, WORLD_W)) -
            off /* (7.9.19, owner) never sampled past the west wall (solid rock above the water there made the far seabed jump to the surface: a hard vertical edge in the water) */ +
            fbm1(fx / 40, 3, 99) * 25 +
            // (7.9.4, owner) over the second sea the far seabed falls away in a curve into the dark (it stopped dead, leaving a straight bright line)
            Math.pow(past, 1.3) * 0.9;
        const sy = H / 2 + (d - cam.y) * ppm * par;
        pts.push(sx, Math.max(Sy(0) + 4, sy));
      }
      const step = (15 * ppm * par) / HZ;
      /* (10.0.30) each fill is also set a little to one side, no two alike: beside a sheer cliff the far floor's outline is upright, and eight fills stepped only downward left its side one ruled vertical edge in open water (seen in the beam by every cliff); now it comes on over about 14 far metres */
      for (let h = 0; h < HZ; h++) {
        const dy = (h + 0.5) * step,
          dx = ((((h * 5) % HZ) - (HZ - 1) / 2) / HZ) * 14 * k;
        ctx.beginPath();
        ctx.moveTo(-10 - 8 * k, H + 10);
        ctx.lineTo(-10 - 8 * k, pts[1] + dy);
        for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i] + dx, pts[i + 1] + dy);
        ctx.lineTo(W + 20 + 8 * k, pts[pts.length - 1] + dy);
        ctx.lineTo(W + 20 + 8 * k, H + 10);
        ctx.closePath();
        ctx.fill();
      }
    }
    // (9.24.0, the pass's step 6) the baked distance pictures per water (tools/bake_far.py): far silhouettes in the haze, a
    // shade off the water's colour, laid along the far floor line between the two haze layers: the shelf's coral heads,
    // fans and outcrops from about 40 m, the twilight slope's broken pinnacles and sea whips from about 200 m; gone where
    // the far is dark. Tinted once per shade and drawn in upright slices that follow the far floor
    {
      const d = cam.y,
        sm = (a, b, v) => {
          const k = clamp((v - a) / (b - a), 0, 1);
          return k * k * (3 - 2 * k);
        };
      const wS = sm(25, 60, d) * (1 - sm(200, 280, d)),
        wT = sm(180, 260, d) * (1 - sm(560, 760, d));
      for (const [nm, wgt] of [
        ['shelf', wS],
        ['twilight', wT]
      ]) {
        if (wgt < 0.02) continue;
        const im = FAR_IMG[nm];
        if (!im || !im.complete || !im.naturalWidth) continue;
        const base = sampleTable(WATER_ALBEDO, d + 140),
          col = base.map((v) => v * 0.5),
          key = nm + col.map((v) => Math.round(v / 4)).join(',');
        let tc = this.farTint && this.farTint[nm];
        if (!tc || tc.key !== key) {
          const c = (tc && tc.c) || document.createElement('canvas');
          c.width = im.naturalWidth;
          c.height = im.naturalHeight;
          const x = c.getContext('2d');
          x.clearRect(0, 0, c.width, c.height);
          x.drawImage(im, 0, 0);
          x.globalCompositeOperation = 'source-in';
          x.fillStyle = rgbStr(col);
          x.fillRect(0, 0, c.width, c.height);
          (this.farTint || (this.farTint = {}))[nm] = tc = { c, key };
        }
        const par = 0.47,
          k = ppm * par,
          mPerPx = 0.06,
          sc = k * mPerPx,
          sh = tc.c.height * sc,
          slice = 24;
        const FL = this.farLayer || (this.farLayer = document.createElement('canvas')),
          CW = ctx.canvas.width,
          CH = ctx.canvas.height;
        if (FL.width !== CW || FL.height !== CH) {
          FL.width = CW;
          FL.height = CH;
        }
        const fctx = FL.getContext('2d'),
          tr = ctx.getTransform();
        fctx.setTransform(1, 0, 0, 1, 0, 0);
        fctx.clearRect(0, 0, CW, CH);
        fctx.setTransform(tr); /* the same pixels and transform as the scene */
        const LV = layerView(cam, ppm, W, H, par); /* (10.8.0) the layer's place, through js/view.js */
        {
          const ctx = fctx; /* the slices go down opaque on their own layer (overlapping, no seams), the layer once at the haze's strength */
          /* (10.6.1, the audit) the slices are places in the layer, not columns of the screen: cut every 24 px of the screen, each slice's shear and its piece of the picture changed with every pixel the view moved, and the far shapes warped. The layer takes one whole-pixel offset each way. */ const offL =
              LV.offX,
            offV = LV.offY;
          const fdAt = (lp) => {
            const fx = lp / k;
            return H / 2 + (g.world.floorAt(clamp(Math.min(fx, AREA2.edge), SEA_X0 + 60, WORLD_W)) - 45) * k - offV;
          }; /* (10.0.0, owner: a staircase in the water) each slice is sheared to the far floor's slope across it, its foot running on from its neighbour's: upright slices each stood at one height, so on a slope the pictures' solid feet made steps */
          for (let j = Math.floor((offL - W / 2 - slice) / slice); j * slice < offL + W / 2 + slice; j++) {
            const lp = j * slice,
              sx = W / 2 + lp - offL,
              sy0 = fdAt(lp),
              sy1 = fdAt(lp + slice),
              sy = Math.max(sy0, sy1);
            if (sy - sh > H || sy < Sy(0)) continue;
            const u = (((lp / k / mPerPx) % tc.c.width) + tc.c.width) % tc.c.width,
              uw = slice / sc;
            if (u + uw <= tc.c.width) {
              ctx.save();
              ctx.transform(1, (sy1 - sy0) / slice, 0, 1, sx, sy0);
              ctx.drawImage(tc.c, u, 0, uw + 2 / sc, tc.c.height, 0, -sh, slice + 2, sh);
              ctx.fillStyle = rgbStr(col);
              ctx.fillRect(0, -4, slice + 2, H);
              ctx.restore();
            } /* two pixels over its neighbour (a sheared edge left a hairline), and the ground goes on down under its foot */ else {
              const a1 = tc.c.width - u;
              ctx.save();
              ctx.transform(1, (sy1 - sy0) / slice, 0, 1, sx, sy0);
              ctx.drawImage(tc.c, u, 0, a1, tc.c.height, 0, -sh, a1 * sc + 1, sh);
              ctx.drawImage(tc.c, 0, 0, uw - a1, tc.c.height, a1 * sc, -sh, (uw - a1) * sc + 2, sh);
              ctx.fillStyle = rgbStr(col);
              ctx.fillRect(0, -4, slice + 2, H);
              ctx.restore();
            }
          }
        }
        /* (10.0.23, owner: by the Academy "a clear boundary in the water", like a spotlight's edge) where the far floor is steep the pictures' solid foot, sheared to the slope, was one ruled diagonal line across the water: a far cliff is only haze, so the layer is let go there, eased along the screen by the far floor's own steepness (one gradient over the whole layer: no seams) */
        {
          const gr = fctx.createLinearGradient(-slice, 0, W + slice, 0),
            fl = (fx) => g.world.floorAt(clamp(Math.min(fx, AREA2.edge), SEA_X0 + 60, WORLD_W)),
            n = 28;
          let any = false;
          for (let i = 0; i <= n; i++) {
            const fx = cam.x + (-slice + ((W + 2 * slice) * i) / n - W / 2) / k,
              sl = Math.abs(fl(fx + 6) - fl(fx - 6)) / 12,
              cut = sm(0.16, 0.5, sl);
            if (cut > 0.01) any = true;
            gr.addColorStop(i / n, 'rgba(0,0,0,' + cut.toFixed(3) + ')');
          }
          if (any) {
            fctx.save();
            fctx.globalCompositeOperation = 'destination-out';
            fctx.fillStyle = gr;
            fctx.fillRect(-slice, -10, W + 2 * slice, H + 20);
            fctx.restore();
          }
        }
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = (typeof window !== 'undefined' && window.__farDbg ? 1 : 0.42) * wgt;
        ctx.drawImage(FL, LV.share, LV.shareY);
        /* (10.7.0) the share of the picture's slide that this slower layer does not take */ ctx.restore();
      }
    }
  },

  bakeKelpBackdrop(world) {
    const PX = 22,
      X0 = EAST + 760,
      X1 = EAST + 935,
      DEP = 46; // pixels per metre, world span, depth span
    const layers = [];
    for (const [k, f, seed, tint] of [
      [0, 0.55, 11, 0.4],
      [1, 0.75, 29, 0.66]
    ]) {
      // (9.12.9, owner: too transparent) less of the water's colour
      const c = document.createElement('canvas');
      c.width = Math.ceil((X1 - X0) * PX);
      c.height = Math.ceil(DEP * PX);
      const ctx = c.getContext('2d');
      let sd = seed * 7919;
      const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      // distance haze: the further layer fades much more toward the colour of the water
      const col = (r, g2, b, a = 1) =>
        `rgba(${(r * tint + 34 * (1 - tint)) | 0},${(g2 * tint + 110 * (1 - tint)) | 0},${(b * tint + 150 * (1 - tint)) | 0},${a})`;
      // reef rock and sand at the foot of the forest
      ctx.fillStyle = col(70, 66, 52);
      ctx.beginPath();
      ctx.moveTo(0, c.height);
      for (let x = 0; x <= c.width; x += 20) {
        const wx = X0 + x / PX,
          d = Math.max(4, world.floorAt(wx) - 4 - k * 5) * 0.9;
        ctx.lineTo(x, d * PX + Math.sin(x * 0.03 + seed) * 10 + Math.sin(x * 0.11) * 4);
      }
      ctx.lineTo(c.width, c.height);
      ctx.closePath();
      ctx.fill();
      for (let i = 0; i < 90; i++) {
        const x = rnd() * c.width,
          wx = X0 + x / PX,
          d = Math.max(4, world.floorAt(wx) - 4 - k * 5) * 0.9 * PX;
        ctx.fillStyle = col(60 + rnd() * 30, 56 + rnd() * 25, 46, 0.9);
        ctx.beginPath();
        ctx.ellipse(x, d, 8 + rnd() * 30, 5 + rnd() * 14, 0, Math.PI, 0);
        ctx.fill();
      }
      // stalks: sparse at the two ends of the forest, dense in the middle
      for (let x = rnd() * 30; x < c.width; x += 26 + rnd() * 44) {
        const edge = Math.min(x, c.width - x) / (c.width * 0.22);
        if (edge < 1 && rnd() > edge * 0.85 + 0.1) continue;
        const wx = X0 + x / PX,
          base = Math.max(5, world.floorAt(wx) - 4 - k * 5) * 0.9 * PX;
        // (9.12.9, owner: "kelp slightly too thick, too transparent, too similar") each plant its own height, curve and
        // shade; the stalk a little thinner; every node keeps its blade (owner: bare stalks read as rectangles)
        const h = base * (0.48 + rnd() * 0.45); /* the tallest stop a little under the surface */
        const lean = (rnd() - 0.5) * 0.32,
          bend = 8 + rnd() * 14,
          ph = rnd() * 6;
        const shade = 0.82 + rnd() * 0.34,
          warm = rnd();
        const pc = (r, g2, b, a = 1) => col(r * shade + warm * 12, g2 * shade, b * shade * (1 - warm * 0.3), a);
        const pts = [];
        for (let i = 0; i <= 24; i++) {
          const u = i / 24;
          pts.push([x + Math.sin(u * 3 + ph) * bend * u + lean * h * u, base - h * u]);
        }
        const sg = ctx.createLinearGradient(0, base - h, 0, base);
        sg.addColorStop(0, pc(120, 104, 44));
        sg.addColorStop(1, pc(52, 42, 20));
        ctx.strokeStyle = sg;
        ctx.lineWidth = 2.2 + rnd() * 1.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
        ctx.stroke();
        // blades: leaf shapes with a midrib, lighter toward the top where the light is
        for (let i = 2; i <= 24; i++) {
          const [px, py] = pts[i],
            u = i / 24,
            side = i % 2 ? 1 : -1;
          const a = -Math.PI / 2 + side * (0.6 + rnd() * 0.4);
          const L = PX * (0.8 + rnd() * 0.8),
            wd = PX * (0.17 + rnd() * 0.08);
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(a);
          const bg = ctx.createLinearGradient(0, -wd, 0, wd);
          bg.addColorStop(0, pc(140 + 40 * u, 118 + 30 * u, 48, 0.95));
          bg.addColorStop(1, pc(84, 70, 28, 0.95));
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(L * 0.3, -wd * 1.2, L * 0.75, -wd * 0.8, L, (rnd() - 0.5) * wd);
          ctx.bezierCurveTo(L * 0.75, wd * 0.8, L * 0.3, wd * 1.1, 0, 0);
          ctx.fill();
          ctx.strokeStyle = pc(70, 58, 24, 0.6);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(2, 0);
          ctx.lineTo(L * 0.85, 0);
          ctx.stroke();
          ctx.fillStyle = pc(150, 128, 56);
          ctx.beginPath();
          ctx.arc(1, 0, wd * 0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      // feather the edges into the water: the forest thins out at both ends and fades into the
      // depths at the bottom, so it never ends in a straight line
      ctx.globalCompositeOperation = 'destination-out';
      const fadeX = c.width * 0.2;
      let fg = ctx.createLinearGradient(0, 0, fadeX, 0);
      fg.addColorStop(0, 'rgba(0,0,0,1)');
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, fadeX, c.height);
      fg = ctx.createLinearGradient(c.width - fadeX, 0, c.width, 0);
      fg.addColorStop(0, 'rgba(0,0,0,0)');
      fg.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.fillStyle = fg;
      ctx.fillRect(c.width - fadeX, 0, fadeX, c.height);
      fg = ctx.createLinearGradient(0, c.height * 0.62, 0, c.height);
      fg.addColorStop(0, 'rgba(0,0,0,0)');
      fg.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.fillStyle = fg;
      ctx.fillRect(0, c.height * 0.62, c.width, c.height * 0.38);
      ctx.globalCompositeOperation = 'source-over';
      layers.push({ c, f, X0, PX });
    }
    this.kelpBack = layers;
  },

  drawKelpBackdrop(g, ppm, t) {
    const cam = this.cam;
    if (cam.x < EAST + 700 || cam.x > WORLD_W || cam.y > 120) return;
    if (!this.kelpBack || this.kelpBackWorld !== g.world) {
      this.bakeKelpBackdrop(g.world);
      this.kelpBackWorld = g.world;
    }
    const ctx = this.ctx,
      W = this.W,
      H = this.H,
      surfY = H / 2 - cam.y * ppm;
    for (const L of this.kelpBack) {
      // (9.3.1) both layers on phones too
      const scale = (ppm * L.f) / L.PX; // image pixels -> screen pixels
      // further layers slide slower and look smaller; (10.7.1, the sweep) and take only their own share of the picture's slide
      const x0 = W / 2 + (L.X0 - cam.x) * ppm * L.f + layerView(cam, ppm, W, H, L.f).share;
      // (9.6.2, owner: "I see some parts of disconnection") the sway is drawn in horizontal strips, each slid sideways by
      // its own amount. There were 48 strips with a phase step of 0.6 between neighbours, so on a phone one strip was
      // about 25 px tall and slid up to 5 px from the next: every stalk broke into steps. Now a strip is 2 screen px and
      // the bend runs once smoothly up the whole stand (a phase of 2.2 from foot to top), so neighbours differ by a
      // fraction of a pixel and a stalk stays one line; only the strips on screen are drawn.
      // (10.7.1, found by the profile: this was more than half of a frame's drawing on the reef) the bend is drawn in bands
      // about 14 screen px tall, each leaned over by a shear so that its foot meets the band below and its head the
      // band above: one unbroken curve up the stand from two dozen pictures. It was a strip every 2 px, each slid
      // sideways by its own amount (9.6.2): about 330 pictures a frame.
      const fullH = L.c.height * scale,
        bands = Math.max(12, Math.ceil(fullH / 14)),
        sh = fullH / bands;
      const b0 = Math.max(0, Math.floor(-surfY / sh) - 1),
        b1 = Math.min(bands - 1, Math.ceil((H - surfY) / sh) + 1);
      const offAt = (q) => {
        const up = 1 - q / bands;
        return Math.sin(t * 0.45 + up * 2.2 + L.f * 5) * 9 * up * up * scale;
      }; /* sway grows toward the tops of the stalks */
      for (let b = b0; b <= b1; b++) {
        const dy = Math.round(surfY + b * sh),
          dh = Math.round(surfY + (b + 1) * sh) - dy; /* bands meet on whole pixels: overlapping, the see-through parts doubled into lines */
        if (dh <= 0 || dy > H || dy + dh < 0) continue;
        const o0 = offAt(b),
          o1 = offAt(b + 1),
          kq = (o1 - o0) / dh,
          sy = (dy - surfY) / scale,
          shh = dh / scale,
          lean = Math.max(Math.abs(o0), Math.abs(o1)) + 2;
        // copy only the part of the painting that is on screen
        const sx0 = Math.max(0, (-x0 - lean) / scale),
          sx1 = Math.min(L.c.width, (W - x0 + lean) / scale);
        if (sx1 <= sx0) continue;
        ctx.save();
        ctx.transform(1, 0, kq, 1, x0 + o0 - kq * dy, 0);
        ctx.drawImage(L.c, sx0, sy, sx1 - sx0, Math.min(shh, L.c.height - sy), sx0 * scale, dy, (sx1 - sx0) * scale, dh);
        ctx.restore();
      }
    }
  },

  // (10.0.1, owner: the Margaret "looks a bit dark compared to the ocean") a hull below the waterline is seen through the
  // water: the hull's own picture is drawn again into a scratch canvas, the shallow water's colour laid over it there
  // ('source-atop': only on the hull), and that is put back below the surface line. The veil used to be laid on the main
  // canvas, where everything is opaque: it tinted an 18 m box of open water round each hull, a hard-edged rectangle
  hullVeil(ctx, S, Sy, surfY, xa, xb, deep, M, draw) {
    const T = ctx.getTransform(),
      px = (x) => T.a * x + T.e,
      py = (y) => T.d * y + T.f,
      x0 = Math.floor(px(S(xa))),
      x1 = Math.ceil(px(S(xb))),
      y0 = Math.floor(py(Sy(-1.2))),
      y1 = Math.ceil(py(Sy(deep)));
    const w = x1 - x0,
      h = y1 - y0;
    if (w < 4 || h < 4 || w > 4096 || h > 4096) return;
    const c = this.veilC || (this.veilC = document.createElement('canvas'));
    if (c.width < w || c.height < h) {
      c.width = Math.max(c.width, w);
      c.height = Math.max(c.height, h);
    }
    const x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, c.width, c.height);
    x.setTransform(M.a, M.b, M.c, M.d, M.e - x0, M.f - y0);
    draw(x);
    x.setTransform(1, 0, 0, 1, 0, 0);
    const g0 = py(Sy(0)) - y0,
      wg = x.createLinearGradient(0, g0, 0, py(Sy(deep)) - y0);
    wg.addColorStop(0, 'rgba(58,112,124,0.2)');
    wg.addColorStop(0.35, 'rgba(48,100,116,0.36)');
    wg.addColorStop(1, 'rgba(34,84,104,0.62)');
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = wg;
    x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'source-over';
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(S(xa), Sy(surfY(xa)));
    for (let wx = xa; wx <= xb + 0.01; wx += 0.5) ctx.lineTo(S(wx), Sy(surfY(wx)) + 1);
    ctx.lineTo(S(xb), Sy(deep));
    ctx.lineTo(S(xa), Sy(deep));
    ctx.closePath();
    ctx.clip();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(c, 0, 0, w, h, x0, y0, w, h);
    ctx.restore();
  },

  // (10.0.2, owner: the shafts were "a bit too diffuse... they should be moving around with the waves. They are scattering,
  // they are brighter and more defined at the surface. They are wider, they are in the same parallel angles, not like a
  // spotlight"; references: iNaturalist photographs of Macrocystis pyrifera forests from below, photos 102906613, 38494606,
  // 187359208, 776087148, 599826270) Sunlight focused by the waves comes down as broad bands, each a curtain of many thin
  // streaks: crisp and bright right under the surface, blurring into one soft body a few metres down, gone by about 15 m.
  // Every streak and band has the one slant (one sun) and keeps its width: nothing widens into a cone. The streaks slide
  // along under the surface with the swell, each brightening and dimming on its own slow clock; where one starts the
  // underside of the surface is lit. A hull and a kelp canopy are roofs: a streak fades out as it slides under one.
  // (owner: "pixel shifts in the player's camera jitters everything... account for edge cases") Everything here is placed
  // in the world and moved by the clock alone: nothing is counted, indexed or rounded from what happens to be in view, the
  // margins cover a band's whole width and lean so none appears or vanishes at the screen's edge, a streak that wraps round
  // inside its band does so at zero strength, and roofs fade a streak over a metre and more, never cut it.
  drawRays(ctx, S, Sy, ppm, cam, t, rayStrength, g) {
    const storm = (g && g.storm) || 0,
      kS = rayStrength * (1 - 0.85 * storm);
    if (kS <= 0.01) return;
    const SP = this.raySprite(),
      SLANT = 0.16,
      TAN = Math.tan(SLANT),
      ss = (a, b, v) => {
        const u = clamp((v - a) / (b - a), 0, 1);
        return u * u * (3 - 2 * u);
      };
    const hsh = (i, n) => {
      const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
      return v - Math.floor(v);
    };
    const surf = (x) => (g && g.surfY ? Sy(g.surfY(x)) : Sy(0));
    // the roofs: the two hulls, and every stalk whose fronds reach the surface (its top's place, swaying as it is drawn)
    const tops = [];
    if (g && g.world && g.world.kelp && cam.y < 70)
      for (const k of g.world.kelp) {
        if (k.harvested || k.base - k.h > 4 || k.x < viewLeft(cam) - 40 || k.x > viewRight(cam) + 40) continue;
        tops.push(k.x + Math.sin(t * 0.55 + k.phase + k.h * 0.12) * k.h * 0.07 + k.lean * k.h);
      }
    const bx = BOAT.x,
      yx = yardX();
    const open = (x) => {
      let o = ss(7.6, 9.4, Math.abs(x - bx)) * ss(7.0, 8.8, Math.abs(x - yx));
      if (o <= 0) return 0;
      let d = 99;
      for (let i = 0; i < tops.length; i++) {
        const v = Math.abs(x - tops[i]);
        if (v < d) d = v;
      }
      return o * ss(0.2, 0.9, d) * (1 + 0.5 * (1 - ss(2.5, 7, d))); /* (between the stands the gaps are brighter, as in the photographs) */
    };
    // (10.0.3, owner's four photographs of shafts from below and side: "thicker... bolder... 3D and realistic") Three sheets of
    // bands at three distances: the far one small, dim and sliding past slower than the world (it is further off), the near
    // one broad and soft and sliding a little faster. Each band is two curtain pictures crossing slowly over each other (so
    // its streaks shift as the waves above do), a few broad streaks sliding through it, and a bloom of light in the water
    // under the surface where it comes in.
    const one2 = (pic, sx, x, wM, lenM, a) => {
      if (a < 0.004) return;
      const k = ctx._rayK || 1,
        w = wM * ppm;
      ctx.globalAlpha = Math.min(1, a);
      ctx.setTransform(k, 0, -TAN * k, k, sx * k, surf(x) * k);
      ctx.drawImage(pic, -w / 2, 0, w, lenM * ppm);
    };
    // (10.9.0, owner: "real light rays shift and grow and dim we need to make ours like that, also these look a bit too
    // straight perhaps and thin") A shaft is light the swell has gathered, so it is never still and never ruled. Its
    // strength comes and goes as the waves above gather the light and let it go (from nearly nothing to full, each band on
    // its own slow clocks), it is broader while it is bright, and the streaks in its pictures wander a little down their
    // fall (raySprite), so two pictures crossing over each other shift like light through moving water. (Laying a
    // picture in lengths, each set aside on a wave, was tried first: the joins showed as level lines across the sea.)
    const DRIFT = 0.42,
      mid = S(cam.x);
    for (const [lay, sc, par, str] of [
      [0, 0.5, 0.78, 0.5],
      [1, 1, 1, 1],
      [2, 1.5, 1.16, 0.6]
    ]) {
      const CELL = 9 * sc + 3,
        half = (cam.w / 2 + 26 * sc + 8) / par;
      const SX = (x) =>
        mid +
        (x - cam.x) * par * ppm; /* (where a thing at this distance stands on the screen: a straight line in the camera's place, so it glides) */
      for (let c = Math.floor((cam.x - half) / CELL); c <= Math.ceil((cam.x + half) / CELL); c++) {
        const cc = c + lay * 7919,
          grp = 0.5 + 0.5 * Math.sin(c * 0.37 * sc + 1.3 + lay * 2.1) * Math.sin(c * 0.11 * sc + 4.1 + lay);
        if (hsh(cc, 1) > 0.22 + 0.5 * grp) continue; // (loose groups along the sea, plain water between)
        const h1 = hsh(cc, 3),
          h2 = hsh(cc, 4),
          h3 = hsh(cc, 5),
          h4 = hsh(cc, 6);
        const W0 = (7 + 8 * h2) * sc,
          len = (20 + 14 * h1) * (0.7 + 0.3 * sc),
          cx = (c + 0.2 + 0.6 * hsh(cc, 7)) * CELL;
        const br = 0.5 + 0.5 * Math.sin(t * (0.21 + 0.16 * h3) + h4 * 40) * Math.sin(t * (0.09 + 0.07 * h4) + h3 * 17),
          br2 = 0.5 + 0.5 * Math.sin(t * (0.37 + 0.2 * h1) + h2 * 23),
          live = 0.28 + 0.78 * br * br * (3 - 2 * br) * (0.75 + 0.25 * br2),
          A =
            kS *
            str *
            (0.6 + 0.4 * h3) *
            live *
            (0.55 + 0.45 * grp) *
            open(cam.x + (cx - cam.x) * par); /* (a roof hides what stands under it on the screen, whatever its distance) */
        if (A < 0.02) continue;
        const W = W0 * (0.82 + 0.42 * br),
          sl = Math.sin(t * 0.09 + h1 * 30) * W * 0.16,
          v = Math.floor(h4 * 3);
        one2(
          SP.bloom,
          SX(cx),
          cx,
          W * 1.7,
          7 * sc,
          A * 0.34
        ); /* (10.9.0) the bloom under the surface is held down: at a band's brightest it burned near white */
        one2(SP.curtain[v], SX(cx + sl), cx + sl, W * 1.45, len, A * (0.5 + 0.3 * Math.sin(t * 0.31 + h2 * 20)));
        one2(SP.curtain[(v + 1) % 3], SX(cx - sl * 1.3), cx - sl * 1.3, W * 1.2, len * 0.85, A * (0.42 - 0.3 * Math.sin(t * 0.31 + h2 * 20)));
        const n = 3 + Math.floor(3 * h1);
        for (let m = 0; m < n; m++) {
          const q = cc * 17 + m,
            sp = 0.7 + 0.6 * hsh(q, 12);
          let u = (hsh(q, 11) + (t * DRIFT * sp) / W0) % 1;
          if (u < 0) u += 1; // it slides across its band and comes round again
          const win = Math.sin(Math.PI * u),
            x = cx + (u - 0.5) * W,
            tw = 0.5 + 0.5 * Math.sin(t * (0.5 + 0.5 * hsh(q, 13)) + hsh(q, 14) * 40),
            a = A * win * win * (0.3 + 0.7 * tw * tw) * open(cam.x + (x - cam.x) * par); /* (nothing at the band's edges, where it wraps) */
          one2(SP.streak[Math.floor(hsh(q, 18) * 3)], SX(x), x, (4.5 + 6 * hsh(q, 15)) * sc, len * (0.6 + 0.4 * hsh(q, 16)), a * 0.75);
        }
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  },

  // (10.0.2) the shafts' three pictures, made once, each pointing straight down (drawRays shears them to the sun's slant):
  //  streak: a thin core, crisp and bright at its head, spreading and weakening as it goes down (its light is kept, only
  //    spread wider), with a quick fall in the first metres and a long faint tail;
  //  body: a broad soft bell of one width top to foot, coming on a little below the surface where the streaks have blurred;
  //  glint: a short lens of light for the surface's underside.
  // Muted: the sea's own pale grey-green, never white
  raySprite() {
    if (this.rayS) return this.rayS;
    const mk = (w, h, fn) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const x = c.getContext('2d'),
        im = x.createImageData(w, h),
        d = im.data;
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const o = (j * w + i) * 4;
          d[o] = 178;
          d[o + 1] = 208;
          d[o + 2] = 198;
          d[o + 3] = Math.round(255 * clamp(fn(((i + 0.5) / w) * 2 - 1, (j + 0.5) / h), 0, 1));
        }
      x.putImageData(im, 0, 0);
      return c;
    };
    // (10.0.3) every picture carries a grain of two levels either way, made with it: laid faintly over a smooth dark sea, a
    // clean gradient showed its steps as fine curved lines (owner: "fine lines, boundaries, that doesn't look organic")
    let sd = 4217;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      gr = (v) => v + (v > 0.004 ? (rnd() - 0.5) * 0.018 : 0);
    const down = (f, k) => (0.26 + 0.74 * Math.exp(-k * f)) * Math.pow(1 - f, 1.25) * Math.min(1, f / 0.008);
    /* (10.9.0) a streak's middle wanders a little down its fall, more with depth: three of them, no two alike */
    const wob = (f, p, k) => k * Math.pow(f, 1.15) * (Math.sin(p + f * 2.9) + 0.45 * Math.sin(p * 1.7 + f * 6.3));
    const streak = [0.7, 2.9, 5.1].map((p) =>
      mk(128, 256, (u, f) => {
        const sg = 0.16 + 0.26 * Math.pow(f, 0.8),
          d = u - wob(f, p, 0.16);
        return gr(Math.exp((-d * d) / (2 * sg * sg)) * Math.pow(0.16 / sg, 0.6) * down(f, 4.5) * Math.pow(1 - u * u, 2));
      })
    );
    const curtain = [0, 1, 2].map((v) => {
      const ln = [];
      for (let i = 0; i < 8 + v * 2; i++)
        ln.push([
          rnd() * 1.6 - 0.8,
          0.04 + rnd() * rnd() * 0.17,
          0.35 + 0.65 * rnd(),
          rnd() * 6.28,
          0.05 + 0.09 * rnd()
        ]); /* (10.9.0) fewer and broader: the thin ones read as ruled lines */ // its streaks: where, how wide, how strong
      return mk(256, 256, (u, f) => {
        let a = 0.2 * Math.pow(Math.min(1, f / 0.1), 1.2);
        for (const [x0, w0, k0, p0, a0] of ln) {
          const sg = w0 + 0.2 * Math.pow(f, 0.85),
            d = u - x0 - wob(f, p0, a0);
          a += k0 * Math.exp((-d * d) / (2 * sg * sg)) * Math.pow(w0 / sg, 0.5);
        }
        return gr(a * 0.62 * Math.pow(1 - u * u, 2.5) * down(f, 3.2));
      });
    });
    const bloom = mk(128, 64, (u, f) => gr(Math.pow(1 - u * u, 3) * Math.pow(1 - f, 2.2) * Math.min(1, f / 0.05) * 0.9));
    return (this.rayS = { streak, curtain, bloom });
  },

  // (10.0.0, owner: the surface "muted, never tropical, murky in places, mysterious: the water fading into darkness";
  // "thalassophobia") Two things laid over the water's own colour, before anything swims in it, so the light map and
  // everything else fall on them as on water:
  //  - murk: one picture made once (murkTile, 160 m of sea by 110 m of depth, repeating along the sea), of dim grey-green
  //    clouds lying in uneven layers and a few paler veils of silt; the screen shows a small part of it, sliding past a
  //    little slower than the scene and drifting with a slow set. One or two image draws a frame, on phones too (the
  //    soft-light murk texture never ran on a phone, so the water there was one flat colour). Gone by 130 m.
  //  - the dark below: where there is no seabed under the view the lower half of the screen falls away toward blue-black,
  //    easing in as the floor drops out of sight and out again over ground; it thins out with depth, where the water is
  //    dark already.
  drawMurk(ctx, g, ppm, t, topY) {
    const cam = this.cam,
      W = this.W,
      H = this.H,
      depth = Math.max(0, cam.y),
      k = 1 - smoothstep(70, 130, depth);
    if (k > 0.01) {
      const T = this.murkTile(),
        PX = 160,
        PY = 110,
        par = 0.8,
        vw = W / ppm,
        vh = H / ppm;
      const wx0 = cam.x * par + t * 0.1 - vw / 2,
        wy0 = cam.y * par + (cam.y < 0 ? cam.y * (1 - par) : 0) - vh / 2; // (above the surface the picture keeps to the waterline)
      let sy = (wy0 / PY) * T.height,
        sh = (vh / PY) * T.height,
        dy = 0,
        dh = H;
      if (sy < 0) {
        dy = (-sy / sh) * H;
        dh = H - dy;
        sh += sy;
        sy = 0;
      }
      if (sy + sh > T.height) {
        dh *= (T.height - sy) / sh;
        sh = T.height - sy;
      }
      if (sh > 0.5 && dh > 1) {
        ctx.globalAlpha = k;
        const sw = (vw / PX) * T.width;
        let sx = ((((wx0 / PX) * T.width) % T.width) + T.width) % T.width,
          dx = 0;
        while (dx < W - 0.5) {
          const part = Math.min(sw - (dx / W) * sw, T.width - sx),
            x1 = Math.min(W, Math.round(dx + (part / sw) * W));
          if (x1 <= dx) break;
          ctx.drawImage(T, sx, sy, ((x1 - dx) / W) * sw, sh, dx, dy, x1 - dx, dh);
          dx = x1;
          sx = 0;
        } /* (the pieces meet on a whole pixel: overlapped by half a pixel, the join showed as a thin dark line down the water) */
        ctx.globalAlpha = 1;
      }
    }
    // (10.0.1, owner) and under a hull the water is in its shade: a soft dark wedge hanging from the waterline, leaning the
    // way the shafts lean, widest and darkest just under the keel and gone by 16 m; by day only
    {
      const dayK = (g.dayEff ?? 1) * (1 - 0.6 * (g.storm || 0)) * (1 - smoothstep(10, 30, depth));
      if (dayK > 0.03)
        for (const [hx, hw] of [
          [BOAT.x, 7.2],
          [yardX(), 6.6]
        ]) {
          if (Math.abs(hx - cam.x) > cam.w / 2 + 14) continue;
          const sx = viewX(cam, ppm, W, hx),
            y0 = Math.max(topY, viewY(cam, ppm, H, 0.3)),
            L = 16 * ppm,
            lean = Math.tan(0.16) * L,
            w0 = hw * ppm,
            gr = ctx.createLinearGradient(0, y0, 0, y0 + L);
          gr.addColorStop(0, `rgba(4,14,24,${(0.42 * dayK).toFixed(3)})`);
          gr.addColorStop(0.35, `rgba(4,14,24,${(0.2 * dayK).toFixed(3)})`);
          gr.addColorStop(1, 'rgba(4,14,24,0)');
          void gr;
          void w0;
          if (!this.shadeS) {
            const c = document.createElement('canvas');
            c.width = 96;
            c.height = 128;
            const x = c.getContext('2d'),
              im = x.createImageData(96, 128),
              d = im.data; /* (the shade is a picture made once: a bell across with no edge anywhere, strongest under the keel and dying downward) */
            for (let jy = 0; jy < 128; jy++) {
              const f = jy / 127,
                v = Math.pow(1 - f, 1.6) * Math.min(1, f / 0.04);
              for (let ix = 0; ix < 96; ix++) {
                const u = (ix + 0.5 - 48) / 48,
                  b = Math.pow(Math.max(0, 1 - u * u), 1.5 + 2 * f),
                  o = (jy * 96 + ix) * 4;
                d[o] = 4;
                d[o + 1] = 14;
                d[o + 2] = 24;
                d[o + 3] = Math.round(255 * v * b);
              }
            }
            x.putImageData(im, 0, 0);
            this.shadeS = c;
          }
          ctx.save();
          ctx.globalAlpha = 0.5 * dayK;
          ctx.transform(1, 0, lean / L, 1, sx, y0);
          ctx.drawImage(this.shadeS, -hw * 1.35 * ppm, 0, hw * 2.7 * ppm, L);
          ctx.restore();
        }
    }
    {
      const fl = g.world.floorAt(clamp(cam.x, 0, WORLD_W - 1)),
        want =
          g.mode === 'play' && !g.aboard
            ? smoothstep(
                30,
                85,
                fl - viewBottom(cam)
              ) /* (10.0.1, owner: "a second turquoise patch below the dark patch... the dark patch also seems to come a bit abruptly") only over water whose floor is far out of sight: it came on with the floor 4 m below the view, so the far seabed's pale haze showed under the dark as a lighter band */
            : 0,
        dt = clamp(t - (this.belowT ?? t), 0, 0.1);
      this.belowT = t;
      const b = (this.belowK = (this.belowK || 0) + (want - (this.belowK || 0)) * Math.min(1, dt * 1.2)),
        a = 0.62 * b * (1 - smoothstep(45, 150, depth));
      if (a > 0.01) {
        const y0 = Math.max(topY, H * 0.08),
          gr = ctx.createLinearGradient(0, y0, 0, H * 1.1);
        for (let i = 0; i <= 10; i++) {
          const f = i / 10;
          gr.addColorStop(f, `rgba(3,10,24,${(a * f * f * (3 - 2 * f) * (0.35 + 0.65 * f)).toFixed(3)})`);
        } /* (10.0.1) eleven stops on one eased curve: four stops made a band where the slope changed */
        ctx.fillStyle = gr;
        ctx.fillRect(0, y0, W, H - y0);
      }
    }
  },

  murkTile() {
    if (this.murkT) return this.murkT;
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const x = c.getContext('2d');
    let sd = 9173;
    const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    // each cloud is three to five soft lobes run together along a slightly tilted line (never one oval), drawn three times across so the picture
    // repeats
    const cloud = (cx, cy, len, thick, col, a) => {
      const n = 3 + Math.floor(r() * 3),
        tilt = (r() - 0.5) * 0.25;
      for (let i = 0; i < n; i++) {
        const u = (i / (n - 1) - 0.5) * len * (0.8 + r() * 0.4),
          lx = cx + u,
          ly = cy + u * tilt + (r() - 0.5) * thick * 0.7,
          rx = len * (0.22 + r() * 0.2),
          ry = thick * (0.5 + r() * 0.7),
          al = a * (0.5 + r() * 0.5);
        for (const off of [-512, 0, 512]) {
          x.save();
          x.translate(lx + off, ly);
          x.scale(rx, ry);
          const gg = x.createRadialGradient(0, 0, 0, 0, 0, 1);
          gg.addColorStop(0, `rgba(${col},${al.toFixed(3)})`);
          gg.addColorStop(0.55, `rgba(${col},${(al * 0.5).toFixed(3)})`);
          gg.addColorStop(1, `rgba(${col},0)`);
          x.fillStyle = gg;
          x.fillRect(-1, -1, 2, 2);
          x.restore();
        }
      }
    };
    for (let i = 0; i < 22; i++) {
      const cy = 24 + r() * 208;
      cloud(r() * 512, cy, 40 + r() * 80, 16 + r() * 30, '16,38,44', 0.1 + r() * 0.14);
      // the dim clouds, in loose layers (no nearer the surface than about 5 m)
    } /* (10.0.1, owner: the dark patch "comes abruptly... needs to look natural and organic") the dim clouds were long thin strokes laid in five layers at up to 0.58: each read as a dark band across the screen with bright water under it. Now they are broad, deep, faint and at any depth, so the murk is a slow unevenness and never a band */
    // paler veils of silt and plankton
    for (let i = 0; i < 9; i++) cloud(r() * 512, 30 + r() * 150, 40 + r() * 80, 12 + r() * 20, '150,170,150', 0.03 + r() * 0.04);
    {
      x.globalCompositeOperation = 'destination-in';
      const fg = x.createLinearGradient(0, 0, 0, 256);
      fg.addColorStop(0, 'rgba(0,0,0,0)');
      fg.addColorStop(0.14, 'rgba(0,0,0,1)');
      fg.addColorStop(0.86, 'rgba(0,0,0,1)');
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = fg;
      x.fillRect(0, 0, 512, 256);
    } // (its top and foot fade out: a cloud cut off by the picture's edge was a ruled line across the water a metre under the surface)
    return (this.murkT = c);
  }
};
