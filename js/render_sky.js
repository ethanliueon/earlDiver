// (10.8.0) The renderer's sky and shore: the sky, the island, the east cliff's paint, the yard's people, the boat's ways (a
// part of js/render.js, put back on the Renderer there; moved here by tools/move_methods.cjs).
import { mixRgb, rgbStr, TAU, clamp, smoothstep } from './util.js';
import { ISLE, AREA2_OPEN, WORLD_W, BOAT } from './world.js';
import { X0 as SEA_X0 } from './mapx.js';
import { ownedHull, SUBS, hullCap } from './economy.js';
import { drawSub } from './earl_draw.js';
import { isleArt, cliffEdgeX, subLook } from './render.js';

export const sky = {
  // The sky is all soft gradients and clouds: painted at half resolution, remade every other frame
  // (shifted to the horizon in between), and laid in as one image.
  drawSkyCached(g, horizon, dayEff, day) {
    const W = this.W,
      H = this.H,
      main = this.ctx;
    // (10.5.3) the sky is laid out on the screen, not in the world: while a zoom is being shown by enlarging the picture it
    // is laid out for the part that is seen and drawn that much smaller, so it does not change when the zoom arrives
    const zc = this.zoomCss || 1;
    if (zc !== 1) horizon = H / 2 + (horizon - H / 2) * zc;
    const C = this.skyC || (this.skyC = document.createElement('canvas'));
    const sh = Math.max(4, Math.min(H, Math.ceil(horizon + 4 * this.cam.ppm))); // the sky and a little below the surface (the beach)
    const cw = Math.ceil(W / 2),
      ch = Math.ceil(sh / 2);
    this.skyN = (this.skyN || 0) + 1;
    // redrawn every other frame, or at once if the view has moved more than a couple of pixels
    const moved = !this.skyAt || Math.abs(this.skyAt.cx - this.cam.x) * this.cam.ppm > 2;
    if (
      C.width !== cw ||
      C.height !== ch ||
      true /* (10.6.0) every frame: painted every other one, the clouds' slow drift went at half the screen's pace */ ||
      moved
    ) {
      if (C.width !== cw || C.height !== ch) {
        C.width = cw;
        C.height = ch;
      }
      const x = C.getContext('2d');
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, cw, ch);
      x.setTransform(0.5, 0, 0, 0.5, 0, 0);
      this.ctx = x;
      try {
        this.drawSky(g, horizon, dayEff, day);
      } finally {
        this.ctx = main;
      }
      this.skyAt = { horizon, cx: this.cam.x };
    }
    if (zc !== 1) {
      main.save();
      main.translate(W / 2, H / 2);
      main.scale(1 / zc, 1 / zc);
      main.translate(-W / 2, -H / 2);
    }
    main.drawImage(
      C,
      (this.cam.rx || 0) /
        zc /* (10.7.0, the sweep) the sky does not pass with the world: the fraction of a pixel the whole picture is slid by is given back to it, or the sun, the stars and the clouds shook half a pixel against the glide */,
      horizon - this.skyAt.horizon,
      cw * 2,
      ch * 2
    );
    if (zc !== 1) main.restore();
  },

  drawSky(g, horizon, dayEff, day) {
    const ctx = this.ctx,
      W = this.W;
    const t = g.time;
    const sunset = day.phase === 'sunset' || day.phase === 'sunrise' ? 1 - Math.abs(dayEff - 0.5) * 2 : 0;
    // A real sky is several colours deep. At sunset: deep indigo overhead, through violet and
    // dusky rose, to salmon and gold, with a pale glow right on the horizon.
    const NIGHT = [
      [4, 7, 16],
      [6, 11, 24],
      [8, 15, 30],
      [11, 20, 36],
      [16, 26, 42]
    ];
    const DAY = [
      [80, 122, 164],
      [104, 144, 182],
      [136, 168, 196],
      [176, 192, 204],
      [214, 210, 198]
    ]; // (9.12.9, owner's nostalgic skies) a faded teal-blue overhead, warm cream at the horizon
    const DUSK = [
      [34, 40, 86],
      [96, 72, 128],
      [196, 112, 122],
      [240, 152, 104],
      [252, 204, 150]
    ];
    const stops = [0, 0.38, 0.66, 0.86, 1];
    const sg = ctx.createLinearGradient(0, horizon - this.H, 0, horizon);
    for (let i = 0; i < 5; i++) sg.addColorStop(stops[i], rgbStr(mixRgb(mixRgb(NIGHT[i], DAY[i], dayEff), DUSK[i], sunset * 0.9)));
    this.sunset = sunset;
    ctx.fillStyle = sg;
    ctx.fillRect(-20, -20, W + 40, horizon + 22 + (0.2 + g.waveBoost * 2.5) * this.cam.ppm);
    // stars
    // (4.0.0) baked once per screen size into their own layer: points scattered at random (no rows), most
    // faint and tiny, a few bright ones with a soft glow, faintly blue or warm, thinning toward the haze
    if (dayEff < 0.4) {
      const sh = Math.ceil(this.H * 0.9),
        sw = Math.ceil(W);
      if (!this.starC || this.starC.width !== sw || this.starC.height !== sh) {
        const c = this.starC || (this.starC = document.createElement('canvas'));
        c.width = sw;
        c.height = sh;
        const x = c.getContext('2d');
        let z = 1234567;
        const rnd = () => {
          z ^= z << 13;
          z ^= z >>> 17;
          z ^= z << 5;
          return ((z >>> 0) % 100000) / 100000;
        };
        const n = Math.round((sw * sh) / 2600);
        for (let i = 0; i < n; i++) {
          const px = rnd() * sw,
            py = rnd() * sh,
            k = py / sh; // k: toward the horizon
          if (rnd() < k * 0.75) continue; // the haze near the sea hides most of the low ones
          const m = Math.pow(rnd(), 5); // magnitude: very few bright
          const tint = rnd(),
            col = tint < 0.2 ? '200,215,255' : tint > 0.88 ? '255,226,196' : '236,240,255';
          const a = (0.25 + 0.75 * Math.min(1, m * 3 + 0.15)) * (1 - k * 0.5);
          if (m > 0.25) {
            const r = 2 + m * 5,
              gl = x.createRadialGradient(px, py, 0, px, py, r);
            gl.addColorStop(0, `rgba(${col},${(a * 0.5).toFixed(3)})`);
            gl.addColorStop(1, `rgba(${col},0)`);
            x.fillStyle = gl;
            x.fillRect(px - r, py - r, r * 2, r * 2);
          }
          x.fillStyle = `rgba(${col},${a.toFixed(3)})`;
          x.beginPath();
          x.arc(px, py, 0.45 + m * 1.1, 0, TAU);
          x.fill();
        }
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, (0.4 - dayEff) * 2.5);
      ctx.beginPath();
      ctx.rect(0, 0, W, horizon - 4);
      ctx.clip();
      ctx.drawImage(this.starC, 0, horizon - this.H * 0.9);
      ctx.restore();
    }
    // sun / moon
    const arc = (p) => [W * (0.1 + p * 0.8), horizon - Math.sin(p * Math.PI) * this.H * 0.45 - 20];
    if (day.sun !== null) {
      const [x, y] = arc(day.sun);
      const sb = Math.max(dayEff, sunset * 0.9);
      // low sun: a wide warm bloom spreading along the horizon, a gold disc in the middle
      if (sunset > 0.05) {
        const bloom = ctx.createRadialGradient(x, y, 0, x, y, this.H * 0.75);
        bloom.addColorStop(0, `rgba(255,190,120,${(0.55 * sunset).toFixed(3)})`);
        bloom.addColorStop(0.35, `rgba(240,130,100,${(0.22 * sunset).toFixed(3)})`);
        bloom.addColorStop(1, 'rgba(200,100,120,0)');
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1.8, 0.7);
        ctx.translate(-x, -y);
        ctx.fillStyle = bloom;
        ctx.fillRect(x - this.H, y - this.H, this.H * 2, this.H * 2);
        ctx.restore();
      }
      const gg = ctx.createRadialGradient(x, y, 0, x, y, this.H * 0.18);
      const core = mixRgb([255, 246, 225], [255, 214, 150], sunset);
      gg.addColorStop(0, rgbStr(core, 0.95 * sb));
      gg.addColorStop(0.07, rgbStr(core, 0.55 * sb));
      gg.addColorStop(1, 'rgba(255,200,160,0)');
      ctx.fillStyle = gg;
      ctx.fillRect(x - this.H, y - this.H, this.H * 2, this.H * 2);
      this.sunX = x;
    }
    if (day.moon !== null) {
      const [x, y] = arc(day.moon);
      ctx.fillStyle = 'rgba(220,228,240,0.85)';
      ctx.beginPath();
      ctx.arc(x, y, this.H * 0.018, 0, TAU);
      ctx.fill();
    }
    // clouds: generated, lit, parallax layers (see clouds.js)
    const ctint = mixRgb(mixRgb([22, 28, 44], [255, 255, 255], dayEff), [255, 176, 150], sunset * 0.8);
    // (9.4.1, owner's references: a grey cloud ceiling, a dark storm sea) the weather's own skies: the sky itself greys
    // (the light, not a shape), the fair clouds give way to the baked overcast ceiling, then the low storm deck rolls in.
    // All by g.storm, which the story moves slowly (main.js weatherWant)
    const storm = g.storm || 0,
      sm = (a, b, v) => {
        const k = clamp((v - a) / (b - a), 0, 1);
        return k * k * (3 - 2 * k);
      };
    const aOver = sm(0.08, 0.5, storm),
      aStorm = sm(0.5, 0.95, storm);
    if (storm > 0.02) {
      ctx.fillStyle = `rgba(${(70 + 30 * dayEff) | 0},${(74 + 32 * dayEff) | 0},${(82 + 34 * dayEff) | 0},${(0.55 * aOver + 0.38 * aStorm).toFixed(3)})`;
      ctx.fillRect(-20, -20, W + 40, horizon + 20);
    }
    this.clouds.draw(ctx, W, horizon, this.H * 0.85, t, this.cam.x, this.cam.ppm, ctint, Math.max(0.12, dayEff), 1 - 0.85 * aOver);
    if (storm > 0.02)
      this.clouds.drawDecks(
        ctx,
        W,
        horizon,
        this.H * 0.85,
        t,
        this.cam.x,
        this.cam.ppm,
        mixRgb(ctint, [120, 122, 132], 0.5 + 0.3 * aStorm),
        Math.max(0.12, dayEff * (1 - 0.55 * aStorm)),
        aOver,
        aStorm
      );
  },

  // (10.0.0, owner: the island's sand "looks flat and cartoon") the island's sand is a painted strip (assets/isle/sand.png,
  // tools/bake_isle.py: 16 m that tiles sideways, its top row the surface): a pale lit crust, dry sand under it laid in
  // thin wandering beds, grains, buried shell and pebbles, giving way to the ground beneath toward its foot. Laid along
  // the beach in upright strips two pixels wide, each hung from the ground's own line, so it follows every rise; it fades
  // out under water down the west beach, where the seabed's own sand takes over. Toward the water's level the sand
  // darkens, damp then wet, over two thirds of a metre with no line across it (stepped bands cut a slab through the
  // island; wetness by the beach's height alone drew an upright edge down through the sand). Called while the floor is clipped to the ground, baked
  // with it.
  // (It was one flat gradient by height with the seabed's dotted tile over it: a grid of dots on a tan wedge.)
  paintIsleSand(g, ctx, S, Sy, ppm, x0, x1) {
    const A = isleArt();
    A.hook = () => {
      if (this.floorCache) this.floorCache.ppm = 0;
    };
    if (!A.sandOk) return;
    const xa = Math.max(x0, ISLE.x0 - 16),
      xb = Math.min(x1, AREA2_OPEN ? ISLE.x1 + 3 : WORLD_W + 80);
    if (xb <= xa) return;
    const im = A.sand,
      SP = 64,
      k = ppm / SP,
      sw = 2,
      s0 = S(0),
      fl = (x) => g.world.floorAt(x);
    const wetG = ctx.createLinearGradient(0, Sy(-0.62), 0, Sy(0.3));
    wetG.addColorStop(0, 'rgba(192,180,160,0)');
    wetG.addColorStop(0.45, 'rgba(192,180,160,0.5)');
    wetG.addColorStop(
      1,
      'rgba(192,180,160,1)'
    ); /* the sand darkens as it nears the water's level, over two thirds of a metre: damp, then wet, no line anywhere */
    const lvl = Math.round(Math.max(0.18, g.dayEff ?? 1) * 8) / 8,
      dusk = lvl < 1 ? rgbStr(mixRgb([64, 72, 98], [255, 255, 255], lvl)) : null;
    this.isleSandLvl =
      lvl; /* (10.0.0) pale sand glared under a night sky: it takes the hour's shade, in eight steps; drawIsland asks for the floor's picture again when the step changes */
    ctx.save();
    for (let sx = Math.floor(S(xa)); sx < S(xb); sx += sw) {
      const wx = (sx - s0) / ppm,
        fy = fl(wx),
        al = 1 - smoothstep(0.15, 1.5, fy);
      if (al <= 0.01) continue;
      const u = (((wx * SP) % im.width) + im.width) % im.width,
        uw = Math.min(sw / k, im.width - u);
      ctx.globalAlpha = al;
      ctx.drawImage(im, u, 0, uw, im.height, sx, Sy(fy) - 1, sw, im.height * k + 1);
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = wetG;
      ctx.fillRect(sx, Sy(fy) - 1, sw, im.height * k + 1);
      if (dusk) {
        ctx.fillStyle = dusk;
        ctx.fillRect(sx, Sy(fy) - 1, sw, im.height * k + 1);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
  },

  // (7.4.17, owner) the coconut island: one coconut palm leaning out over the water, its trunk ringed with old leaf
  // scars, a crown of long drooping fronds stirring in the wind, a cluster of coconuts under it; tufts of dune grass on
  // the sand, a few shells and a fallen coconut. Painted by hand in the game's muted colours, lit by the day
  drawIsland(g, ctx, S, Sy, ppm, t, dayEff) {
    const W = g.world,
      day = Math.max(0.18, dayEff ?? 1),
      tint = (rgb) => rgbStr(mixRgb([18, 20, 22], rgb, day));
    const px = ISLE.palm,
      gy = W.floorAt(px),
      wind = Math.sin(t * 0.7) * 0.5 + Math.sin(t * 1.9) * 0.2;
    if (this.isleSandLvl !== undefined && this.isleSandLvl !== Math.round(day * 8) / 8 && this.floorCache)
      this.floorCache.ppm = 0; /* (10.0.0) the sand's shade follows the hour (paintIsleSand) */
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // (7.4.28, owner) dune grass in clumps, painted once into a few sprites (no per-blade work each frame): tapered blades
    // from a dark olive base to sun-bleached straw tips, the odd dry one and a seed stalk, a soft shadow on the sand under
    // each; grouped in twos and threes with bare sand between, and a gust running across them now and then
    {
      const lvl = Math.round(day * 8) / 8;
      if (!this.grassSpr || this.grassLvl !== lvl) {
        this.grassLvl = lvl;
        this.grassSpr = [];
        const mix = (rgb) => rgbStr(mixRgb([18, 20, 22], rgb, lvl));
        for (let v = 0; v < 6; v++) {
          const c = document.createElement('canvas');
          c.width = 160;
          c.height = 130;
          const x = c.getContext('2d');
          let sd = 11 + v * 97;
          const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
          x.fillStyle = 'rgba(40,32,18,0.22)';
          x.beginPath();
          x.ellipse(80, 124, 34 + v * 3, 5, 0, 0, TAU);
          x.fill();
          const nb = 7 + Math.floor(r() * 7);
          for (let b = 0; b < nb; b++) {
            const bx = 80 + (r() - 0.5) * 26,
              a = (r() - 0.5) * 1.3 + (bx - 80) * 0.012,
              h = 46 + r() * 70,
              w = 2.4 + r() * 2.2,
              bend = (r() - 0.5) * 0.7,
              dry = r() < 0.15;
            const tx = bx + Math.sin(a) * h,
              ty = 124 - Math.cos(a) * h,
              mx = bx + Math.sin(a + bend) * h * 0.55,
              my = 124 - Math.cos(a) * h * 0.6;
            const gr = x.createLinearGradient(bx, 124, tx, ty);
            gr.addColorStop(0, mix(dry ? [104, 86, 52] : [70, 80, 44]));
            gr.addColorStop(0.55, mix(dry ? [150, 128, 80] : [112, 120, 66]));
            gr.addColorStop(1, mix(dry ? [196, 176, 126] : [188, 178, 118]));
            x.fillStyle = gr;
            x.beginPath();
            x.moveTo(bx - w, 124);
            x.quadraticCurveTo(mx - w * 0.6, my, tx, ty);
            x.quadraticCurveTo(mx + w * 0.6, my, bx + w, 124);
            x.closePath();
            x.fill();
            x.strokeStyle = 'rgba(255,246,210,0.18)';
            x.lineWidth = 0.8;
            x.beginPath();
            x.moveTo(bx, 122);
            x.quadraticCurveTo(mx, my, tx, ty);
            x.stroke();
          }
          if (r() < 0.6) {
            const sx = 80 + (r() - 0.5) * 12,
              sh = 90 + r() * 30,
              a = (r() - 0.5) * 0.4;
            x.strokeStyle = mix([150, 132, 86]);
            x.lineWidth = 1.4;
            x.beginPath();
            x.moveTo(sx, 124);
            x.quadraticCurveTo(sx + Math.sin(a) * sh * 0.5, 124 - sh * 0.55, sx + Math.sin(a) * sh, 124 - sh);
            x.stroke();
            x.fillStyle = mix([176, 150, 96]);
            for (let q = 0; q < 6; q++) {
              const u = 0.78 + q * 0.04;
              x.beginPath();
              x.ellipse(sx + Math.sin(a) * sh * u, 124 - sh * u, 2.2, 4, a, 0, TAU);
              x.fill();
            }
          }
          this.grassSpr.push(c);
        }
      }
      const SPR = this.grassSpr,
        k = ppm / 120; /* a sprite is 1.3 m tall at 120 px a metre */
      for (let gI = 0; gI < 7; gI++) {
        const gx = ISLE.x0 + 2.6 + gI * 2.3 + Math.sin(gI * 7.7) * 0.7,
          nIn = 2 + ((gI * 5) % 3);
        for (let c2 = 0; c2 < nIn; c2++) {
          const x = gx + (c2 - nIn / 2) * 0.45 + Math.sin(gI * 3 + c2 * 1.7) * 0.15,
            y = W.floorAt(x);
          if (y > -0.4) continue;
          const spr = SPR[(gI * 3 + c2) % SPR.length],
            sc = (0.75 + ((gI * 7 + c2 * 3) % 5) * 0.09) * k,
            gust = Math.max(0, Math.sin(t * 0.9 - x * 0.45)) ** 3 * 0.35,
            sway = wind * 0.08 + gust;
          ctx.save();
          ctx.translate(S(x), Sy(y + 0.03));
          ctx.transform(1, 0, -sway, 1, 0, 0);
          ctx.drawImage(spr, -80 * sc, -124 * sc, 160 * sc, 130 * sc);
          ctx.restore();
        }
      }
    }
    // (10.0.0, owner: the palm and sand "look flat and cartoon") the palm and what lies on the sand are pictures made in
    // advance (tools/bake_isle.py, assets/isle; its references are named there). The trunk is one picture, rooted in a
    // low heap of sand; every frond is its own piece, turned about its root on the stem's head, so each stirs by itself
    // in the wind (the hanging ones swing most) and a gust runs through the crown; the nut clusters hang among them.
    // It was painted here in strokes: a striped pole, fronds as combs, nuts as discs, shells as half ellipses.
    const A = isleArt();
    if (!A.ok) {
      ctx.restore();
      return;
    }
    const lvl = Math.round(day * 8) / 8;
    if (A.lvl !== lvl) {
      A.lvl = lvl;
      A.tinted = {};
    }
    const pic = (key) => {
      if (lvl >= 1) return A[key];
      let c = A.tinted[key];
      if (!c) {
        const im = A[key];
        c = A.tinted[key] = document.createElement('canvas');
        c.width = im.width;
        c.height = im.height;
        const x = c.getContext('2d');
        x.drawImage(im, 0, 0);
        x.globalCompositeOperation = 'source-atop';
        x.fillStyle = `rgba(18,20,22,${(1 - lvl).toFixed(3)})`;
        x.fillRect(0, 0, c.width, c.height);
      }
      return c;
    }; /* darkened with the day, once a level, as the dune grass is */
    // what lies on the sand, each bedded along the beach's own slope: the tide's line of dry weed, a barnacled nut and
    // driftwood on the west beach; shells; under the palm a fallen frond, an old nut and one sprouting
    {
      const T = A.thingsJ,
        TP = pic('things'),
        kt = ppm / T.ppm;
      for (const [name, tx] of [
        ['wrack', ISLE.x0 + 1.55],
        ['nut', ISLE.x0 + 1.15],
        ['whelk', ISLE.x0 + 2.25],
        ['wrack2', ISLE.x0 + 2.9],
        ['chip', ISLE.x0 + 4.3],
        ['wood', ISLE.x0 + 6.4],
        ['cockle', ISLE.x0 + 9.7],
        ['chip', ISLE.x0 + 13.1],
        ['nut2', px + 1.5],
        ['frond', px + 3.2],
        ['sprout', px + 7.4],
        ['cockle', px + 9.6]
      ]) {
        const m = T.things[name],
          wM = m.w / T.ppm,
          x0t = tx - wM / 2,
          x1t = tx + wM / 2;
        if (S(x1t) < -20 || S(x0t) > this.W + 20) continue;
        const ya = W.floorAt(x0t + wM * 0.2),
          yb = W.floorAt(x1t - wM * 0.2),
          sl = Math.atan2(yb - ya, wM * 0.6);
        ctx.save();
        ctx.translate(S(tx), Sy(W.floorAt(tx)));
        ctx.rotate(sl);
        ctx.drawImage(TP, m.x, m.y, m.w, m.h, (-m.w / 2) * kt, -m.gy * kt, m.w * kt, m.h * kt);
        ctx.restore();
      }
    }
    {
      const P = A.palmJ,
        k = ppm / P.ppm,
        TR = pic('palm_trunk'),
        PT = pic('palm_parts'),
        hx = px + P.top[0],
        hy = gy + P.top[1];
      let trunk = false;
      const gust = Math.max(0, Math.sin(t * 0.9 - px * 0.45)) ** 3;
      for (const m of P.parts) {
        /* in their order: the far fronds, the dead ones, the trunk, then the near ones */
        if (m.order >= 0 && !trunk) {
          trunk = true;
          ctx.drawImage(TR, S(px) - P.trunk.px * k, Sy(gy) - P.trunk.py * k, P.trunk.w * k, P.trunk.h * k);
        }
        const sway = (wind * 0.035 + Math.sin(t * 1.3 + m.order * 1.7) * 0.014 + gust * 0.05 * Math.sin(t * 2.6 + m.order)) * m.sway;
        ctx.save();
        ctx.translate(S(hx + m.ox), Sy(hy + m.oy));
        ctx.rotate(m.a + sway);
        ctx.drawImage(PT, m.x, m.y, m.w, m.h, -m.px * k, -m.py * k, m.w * k, m.h * k);
        ctx.restore();
      }
    }
    ctx.restore();
  },

  // (7.9.20, owner) the west headland, from photographs of real sea cliffs: the rock face (assets/textures/cliff_rock.png,
  // baked by tools/cliff_tex.py, its shore zones by height) laid in pinned to the world, clipped to the ground; where the
  // cliff's rock runs down under the reef's sand the edge between them is ragged and leans, never upright; under the
  // water the rock darkens with depth; grass and scrub roll over the lip; boulders lie at the foot. Called while the
  // floor is clipped to the ground's outline, and only when the floor is baked
  paintCliff(g, ctx, S, Sy, ppm, x0, x1, W, H) {
    const im =
      this.cliffIm ||
      (this.cliffIm = (() => {
        const i = new Image();
        i.onload = () => {
          i.ok = true;
          if (this.floorCache) this.floorCache.ppm = 0;
        };
        i.src = 'assets/textures/cliff_rock.png';
        return i;
      })());
    if (!im.ok) return;
    const X = SEA_X0 + 0.5,
      hsh = (n) => {
        const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
        return v - Math.floor(v);
      };
    const k = ppm / 40,
      tw = 512 * k,
      top = Sy(-14),
      xa = Math.max(x0 - 1, SEA_X0 - 80);
    // the rock's own region: everything west of a ragged line that leans east as it goes down (the rock under the sand)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(S(xa), Sy(-16));
    const bx = cliffEdgeX;
    for (let y = -16; y <= 60; y += 0.5) ctx.lineTo(S(bx(y)), Sy(y));
    ctx.lineTo(S(xa), Sy(60));
    ctx.closePath();
    ctx.clip();
    const ox = ((S(0) % tw) + tw) % tw;
    for (let px = ox - tw; px < W + tw; px += tw) ctx.drawImage(im, px, top, tw, 1600 * k);
    // under the water the stone takes the water's colour and darkens with depth
    const wl = Sy(0);
    if (wl < H) {
      const gd = ctx.createLinearGradient(0, wl, 0, Sy(28));
      gd.addColorStop(0, 'rgba(40,78,92,0.25)');
      gd.addColorStop(0.4, 'rgba(22,48,62,0.5)');
      gd.addColorStop(1, 'rgba(10,22,32,0.75)');
      ctx.fillStyle = gd;
      ctx.fillRect(0, Math.max(0, wl), W, H);
    }
    ctx.restore();
    // the soil and the grass over the lip and along the top: tufts of blades in muted olive and straw, leaning east and
    // hanging over the edge at the lip; a few low cushions of thrift. Fixed by place (never random per frame)
    const xg1 = Math.min(x1 + 1, X - 12.2);
    if (xg1 > x0 - 1) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(58,44,30,0.85)';
      ctx.lineWidth = Math.max(1, ppm * 0.16);
      ctx.beginPath();
      for (let x = Math.max(x0 - 1, SEA_X0 - 80); x <= xg1; x += 0.25) {
        const y = g.world.floorAt(x) + 0.08;
        x === Math.max(x0 - 1, SEA_X0 - 80) ? ctx.moveTo(S(x), Sy(y)) : ctx.lineTo(S(x), Sy(y));
      }
      ctx.stroke();
      const COLS = ['#5f6838', '#6f7442', '#7c7848', '#8c8456', '#55603a'];
      for (let i = Math.floor((x0 - 1) / 0.16); i * 0.16 <= xg1; i++) {
        const x = i * 0.16 + (hsh(i) - 0.5) * 0.1;
        if (x < SEA_X0 - 80) continue;
        const fy = g.world.floorAt(x),
          u = X - x,
          lip = u < 13.6;
        const n = 2 + Math.floor(hsh(i * 3.1) * 4);
        for (let j = 0; j < n; j++) {
          const r = hsh(i * 7.3 + j * 1.9),
            hgt = (0.14 + 0.38 * r) * (lip ? 1.25 : 1),
            lean = (lip ? 0.55 + 0.4 * r : 0.15 + 0.3 * (r - 0.5)) * hgt,
            droop = lip ? hgt * (0.35 + 0.5 * hsh(j + i)) : 0;
          ctx.strokeStyle = COLS[Math.floor(hsh(i + j * 5.7) * COLS.length)];
          ctx.lineWidth = Math.max(0.8, ppm * 0.022);
          const sx = S(x + (r - 0.5) * 0.12),
            sy = Sy(fy + 0.04);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(sx + lean * ppm * 0.4, sy - hgt * ppm * 0.9, sx + lean * ppm, sy - (hgt - droop) * ppm);
          ctx.stroke();
        }
        if (hsh(i * 11.7) < 0.05 && !lip) {
          ctx.fillStyle = '#6a6c46';
          ctx.beginPath();
          ctx.ellipse(S(x), Sy(fy) - ppm * 0.08, ppm * 0.22, ppm * 0.12, 0, Math.PI, 0);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    // boulders fallen to the foot, on the reef cap: secondary to the face, so made of the face's own stone (the same
    // texture, pinned to the world as the face is) and darkened by the same water; only their rounded shape is their
    // own: a lit top, a shadowed foot (7.9.21, owner: they were a lighter grey of their own, not the cliff's rock)
    const gd2 = ctx.createLinearGradient(0, Sy(0), 0, Sy(28));
    gd2.addColorStop(0, 'rgba(40,78,92,0.25)');
    gd2.addColorStop(0.4, 'rgba(22,48,62,0.5)');
    gd2.addColorStop(1, 'rgba(10,22,32,0.75)');
    for (let b = 0; b < 6; b++) {
      const bxw = X + 0.8 + b * 1.1 + hsh(b * 5.1) * 0.6;
      if (bxw < x0 - 3 || bxw > x1 + 3) continue;
      const r = 0.45 + hsh(b * 9.7) * 0.9,
        fy = g.world.floorAt(bxw),
        cx = S(bxw),
        cy = Sy(fy - r * 0.55),
        n = 9;
      ctx.save();
      ctx.beginPath();
      for (let q = 0; q < n; q++) {
        const a = (q / n) * TAU,
          rr = r * ppm * (0.78 + 0.3 * hsh(b * 13 + q));
        const px = cx + Math.cos(a) * rr * 1.15,
          py = cy + Math.sin(a) * rr * 0.8;
        q ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.clip();
      const ox2 = ((S(0) % tw) + tw) % tw;
      for (let px = ox2 - tw; px < W + tw; px += tw)
        if (px < cx + r * ppm * 2 && px + tw > cx - r * ppm * 2) ctx.drawImage(im, px, top, tw, 1600 * k);
      ctx.fillStyle = gd2;
      ctx.fillRect(cx - r * ppm * 1.6, cy - r * ppm * 1.2, r * ppm * 3.2, r * ppm * 2.4);
      const sh = ctx.createLinearGradient(0, cy - r * ppm * 0.8, 0, cy + r * ppm * 0.8);
      sh.addColorStop(0, 'rgba(255,250,235,0.10)');
      sh.addColorStop(0.45, 'rgba(0,0,0,0)');
      sh.addColorStop(1, 'rgba(0,0,0,0.45)');
      ctx.fillStyle = sh;
      ctx.fillRect(cx - r * ppm * 1.6, cy - r * ppm * 1.2, r * ppm * 3.2, r * ppm * 2.4);
      ctx.restore();
    }
  },

  // (9.5.1, owner: "the next sub hangs at the yard on its own winch line; tapped, a card with its figures and Buy, or
  // To be discovered with a question mark if its area is not reached"; docs/V9_RECORD.md section 9) the next sub he can
  // buy rides beside the barge, low in the water, on a line from the yard's derrick (a nine-metre hull is far too big
  // for the barge's little jib to lift). Its plans not found yet: it lies under a grey tarpaulin, its shape only. Its
  // place on the screen is kept for a tap (main.js)
  yardNext(g, bx, bob, S, Sy, ppm, t) {
    this.yardHit = null;
    const P = g.profile;
    if (!P || g.aboard === 'cabin') return;
    const k = ownedHull(P) + 1;
    if (k >= SUBS.length) return;
    const known = k <= hullCap(P),
      cx = bx - 11.5,
      cy = 0.55 + Math.sin(t * 0.8 + 2) * 0.06,
      tilt = Math.sin(t * 0.6) * 0.012;
    const Lp = 9 * ppm,
      look = subLook({ ...P, subPick: null, tlv: { ...(P.tlv || {}), tHull: k } });
    const ctx = this.ctx,
      hx = S(bx - 2.8),
      hy = Sy(bob - 2.63),
      ex = S(cx - 0.4),
      ey = Sy(cy - 1.55);
    // the winch line: from the derrick's hook down and out to the lifting eye on her back, sagging a little
    ctx.save();
    ctx.strokeStyle = 'rgba(28,28,24,0.85)';
    ctx.lineWidth = Math.max(1, 0.035 * ppm);
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.quadraticCurveTo((hx + ex) / 2, Math.max(hy, ey) + 0.3 * ppm, ex, ey);
    ctx.stroke();
    ctx.restore();
    const C = this.yardC || (this.yardC = document.createElement('canvas')),
      w = Math.ceil(Lp * 1.3),
      h = Math.ceil(Lp * 0.75);
    if (C.width !== w || C.height !== h || this.yardKey !== k + ':' + known + ':' + Math.round(ppm)) {
      C.width = w;
      C.height = h;
      const q = C.getContext('2d');
      q.translate(w / 2, h * 0.55);
      drawSub(q, Lp, 0, 0, false, null, look);
      if (!known) {
        q.setTransform(1, 0, 0, 1, 0, 0);
        q.globalCompositeOperation = 'source-atop';
        const tg = q.createLinearGradient(0, 0, 0, h);
        tg.addColorStop(0, 'rgba(118,120,114,0.78)');
        tg.addColorStop(0.6, 'rgba(78,80,76,0.8)');
        tg.addColorStop(1, 'rgba(46,48,46,0.85)');
        q.fillStyle = tg;
        q.fillRect(0, 0, w, h); // a grey tarpaulin over all of her: lit on top, in shade below, her form still showing through it
        q.globalCompositeOperation = 'source-atop';
        q.strokeStyle = 'rgba(26,26,24,0.55)';
        q.lineWidth = Math.max(1, Lp * 0.006);
        for (let i = 0; i < 9; i++) {
          q.beginPath();
          q.moveTo(w * (0.1 + i * 0.1), 0);
          q.quadraticCurveTo(w * (0.12 + i * 0.1), h * 0.5, w * (0.08 + i * 0.1), h);
          q.stroke();
        }
      } // its folds and lashings
      this.yardKey = k + ':' + known + ':' + Math.round(ppm);
    }
    ctx.save();
    ctx.translate(S(cx), Sy(cy));
    ctx.rotate(tilt);
    ctx.drawImage(C, -w / 2, -h * 0.55);
    ctx.restore();
    this.yardHit = { cx, cy: cy - 0.5, hw: 4.6, hh: 1.9, k, known }; // in metres
  },

  // (5.9.3) the ways aboard, live over the baked boat: from a distance now and then a slow glint runs down the
  // ladder's rail (in the water) or the door's edge (on deck); close to them a warm lamp-glow gathers round them
  boatWays(ctx, g, t, u, day) {
    const e = g.earl;
    if (!e || g.kill || g.mode !== 'play' || e.inSub) return;
    const onDeck = !!g.aboard,
      BU = 0.14,
      dx = e.x - (BOAT.x + (onDeck ? 19 : 9) * BU); /* as main.js's nearLadder measures it */
    const d = Math.hypot(dx, onDeck ? 0 : Math.max(0, e.y - 1));
    const near = clamp(1 - (d - 1.2) / 3.5, 0, 1); // 0 far .. 1 beside it
    const [x0, y0, x1, y1] = onDeck ? [17, -24, 21, -11] : [7.7, -12.8, 10.3, 2.6];
    const cx = ((x0 + x1) / 2) * u,
      cy = ((y0 + y1) / 2) * u;
    ctx.save();
    if (near > 0.01) {
      // the warm glow: a lamp held near it
      const p = 0.85 + 0.15 * Math.sin(t * 2.2),
        R = (onDeck ? 10 : 11) * u;
      const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      gr.addColorStop(0, `rgba(255,196,120,${(0.32 * near * p).toFixed(3)})`);
      gr.addColorStop(0.5, `rgba(220,150,80,${(0.12 * near * p).toFixed(3)})`);
      gr.addColorStop(1, 'rgba(200,130,70,0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = gr;
      ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    }
    // the glint: every 5 s a bright bead slides down the edge, faint by day, plainer at dusk; less as he comes close
    const ph = (t % 5) / 1.1;
    if (ph < 1 && near < 0.95) {
      const a = (0.55 + 0.35 * (1 - day)) * (1 - near) * Math.sin(ph * Math.PI);
      const gx = onDeck ? x1 * u : (x0 - 0.12) * u,
        gy = (y0 + (y1 - y0) * ph) * u,
        R = 2.6 * u;
      const gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, R);
      gr.addColorStop(0, `rgba(255,236,190,${a.toFixed(3)})`);
      gr.addColorStop(0.25, `rgba(240,200,130,${(a * 0.4).toFixed(3)})`);
      gr.addColorStop(1, 'rgba(240,200,130,0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = gr;
      ctx.fillRect(gx - R, gy - R, 2 * R, 2 * R);
    }
    ctx.restore();
  }
};
