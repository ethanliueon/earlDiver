// (10.8.0) The renderer's water: marine snow, words said in the water, and the frame's stage for bubbles, foam, rain and
// the surface's underside (a part of js/render.js, put back on the Renderer there; moved here by tools/move_methods.cjs).
import { alongWorld, viewLeft, viewRight, viewTop, viewBottom } from './view.js';
import { clamp, TAU, smoothstep } from './util.js';
import { currentAt } from './current.js';
import { WORLD_W, AREA2, KEEPER, RADIO_X, BOAT, yardX } from './world.js';
import { HUDF } from './fittings.js';
import * as REEF from './reef.js';
import { drawTunnelNear } from './tunnel.js';
import { SPECIES_BY_ID } from './species.js';
import { drawSpecies } from './creatures_draw.js';

export const water = {
  drawWater(g, F) {
    const { ctx, W, H, cam, ppm, t, dayEff, S, Sy, x0, x1, y0, y1, inView, waveAmp, surfY, horizon, glowPts } =
      F; /* (10.3.0, owner) silt raised off the deep floor by a sub's wash or a diver's fins (silt.js): before the dark is laid, so it shows only in light */
    // ---- bubbles ----
    ctx.strokeStyle = 'rgba(220,240,255,0.55)';
    ctx.lineWidth = Math.max(0.8, ppm * 0.02);
    // (4.5.0) every bubble in one path and one stroke (a stroke each was what made a burst of them slow)
    ctx.beginPath();
    for (const b of g.bubbles) {
      if (b.t < 0 || !inView(b.x, b.y))
        continue; /* (10.7.0, the sweep) a breath's bubbles are let go a few at a time, each waiting with its clock below zero: the ones still waiting were drawn all the same, so all nine stood at his mouth at once, hung there and then peeled away */
      const bx = S(b.x),
        by = Sy(b.y),
        br = Math.max(
          b.gone ? 0.3 : 1,
          b.r * ppm * Math.min(1, 0.35 + (b.t || 0) * 6.5) * (1 - Math.min(1, b.gone || 0))
        ); /* and each swells to its size over a tenth of a second */
      ctx.moveTo(bx + br, by);
      ctx.arc(bx, by, br, 0, TAU);
    }
    ctx.stroke();
    // ---- marine snow ----
    if (!g.tunnel)
      REEF.drawFront(ctx, g, cam, ppm, this.W, this.H, (d) =>
        this.veilFor(d)
      ); /* (10.6.0) tufts a little in front of the play: he swims behind them */
    if (!g.tunnel) REEF.drawNear(ctx, g, cam, S, Sy, ppm, this.W, this.H, (d) => this.veilFor(d)); /* (9.15.3) not inside the tunnel's rock */
    else drawTunnelNear(ctx, g, cam, ppm, this.W, this.H); /* (9.17.1) its own dark foreground */ /* (7.30.0) tall dark shapes close to the screen */
    this.drawSnow(g, S, Sy, ppm, x0, x1, y0, y1);
    this.drawPlankton(g, S, Sy, ppm, dayEff);
    // ---- foam on the crests of storm waves ----
    // (9.24.0) caps of foam broken over each crest's front, small uneven bubbles thinning away from it (a ruled white
    // line along the crests was the "lines where bubbles belong" look); the streaks down the backs kept. Each cap's bubbles
    // keep their places from frame to frame (seeded by where the crest stands), so nothing flickers
    if (g.waveBoost > 0.12 && horizon > -60 && horizon < H + 40) {
      const fa = clamp((g.waveBoost - 0.12) * 1.6, 0, 1);
      const step = 0.25,
        wx0 = Math.floor((cam.x - W / 2 / ppm - 2) / step) * step,
        wx1 = cam.x + W / 2 / ppm + 2;
      let prevY = surfY(wx0 - step),
        y0 = surfY(wx0);
      for (let wx = wx0; wx <= wx1; wx += step) {
        const y1 = surfY(wx + step);
        if (y0 <= prevY && y0 <= y1 && y0 < -waveAmp * 0.45) {
          // a crest
          const key = Math.floor(wx / 2.5),
            n =
              11 +
              (((key % 6) + 6) %
                6); /* (10.7.1, the sweep) a crest's foam keeps its pattern for two and a half metres of its travel: keyed by its place to a quarter metre, the cluster was shuffled fifteen to twenty-four times a second */
          for (let k = 0; k < n; k++) {
            const h1 = Math.sin(key * 12.9898 + k * 78.233) * 43758.5453,
              r1 = h1 - Math.floor(h1),
              h2 = Math.sin(key * 39.346 + k * 11.135) * 24634.634,
              r2 = h2 - Math.floor(h2);
            const fx = wx + (r1 - 0.35) * 1.1,
              fy = surfY(fx) + r2 * r2 * 0.18,
              rr = ppm * (0.02 + 0.045 * (1 - r2) * (0.4 + r1));
            ctx.fillStyle = `rgba(222,228,226,${(fa * (0.3 + 0.4 * (1 - r2))).toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(S(fx), Sy(fy), rr * 1.6, rr, 0, 0, TAU);
            ctx.fill();
          }
        }
        prevY = y0;
        y0 = y1;
      }
      // streaks of foam trailing down the backs of the waves
      ctx.fillStyle = `rgba(190,200,204,${(0.22 * fa).toFixed(3)})`;
      for (let k = 0; k < 60; k++) {
        const kw = Math.floor(cam.x / 3) + k - 30,
          wx =
            kw * 3 +
            Math.sin(kw * 7.1) *
              1.2; /* (10.7.1, the sweep) each streak is its own place's: numbered from the view, every streak changed its length each three metres swum */
        const y = surfY(wx);
        if (y > -waveAmp * 0.2) continue;
        const L = ppm * (0.6 + Math.abs(Math.sin(kw)) * 1.2),
          X = S(wx),
          Y = Sy(y) + ppm * (0.15 + Math.abs(Math.sin(kw * 3.3)) * 0.6),
          hh = Math.max(1, ppm * 0.045);
        ctx.beginPath();
        ctx.moveTo(X, Y);
        ctx.quadraticCurveTo(X + L * 0.5, Y - hh, X + L, Y + hh * 0.3);
        ctx.quadraticCurveTo(X + L * 0.5, Y + hh, X, Y);
        ctx.fill(); // a tapered streak, not a bar
      }
    }
    // ---- (9.24.0) in a storm the sea takes the sky's grey: a wash over the upper water, thinning out by 30 m ----
    if ((g.storm || 0) > 0.05 && horizon < H) {
      const sa = clamp(((g.storm || 0) - 0.05) / 0.8, 0, 1),
        y0 = Math.max(0, horizon),
        y1 = Math.min(H, horizon + 30 * ppm);
      if (y1 > y0 - 2 * ppm) {
        const gw = ctx.createLinearGradient(0, horizon - 1.5 * ppm, 0, horizon + 30 * ppm);
        gw.addColorStop(0, `rgba(58,66,70,${(0.42 * sa).toFixed(3)})`);
        gw.addColorStop(1, 'rgba(58,66,70,0)');
        ctx.fillStyle = gw;
        ctx.beginPath();
        ctx.moveTo(-40, y1);
        alongWorld(cam, ppm, W, 0.25, (wx, sx) => ctx.lineTo(sx, Sy(surfY(wx))));
        ctx.lineTo(W + 40, y1);
        ctx.closePath();
        ctx.fill(); /* (10.8.0) corners at places of the world */
      }
    } /* following the surface, so the crests take it too */
    // ---- (9.24.0) rain in the story's storms: thin slanted streaks falling to the sea, a dimple where each lands, and
    // under the surface the rings it makes, seen from below. Each drop's place is fixed by its index and the time ----
    if ((g.storm || 0) > 0.45 && horizon > -40 && horizon < H + 60) {
      const ra = clamp(((g.storm || 0) - 0.45) / 0.4, 0, 1),
        N = 90,
        wind = 0.18,
        fall = H * 0.9;
      ctx.save();
      ctx.lineCap = 'round';
      if (horizon > 0) {
        ctx.strokeStyle = `rgba(196,204,212,${(0.28 * ra).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.8, ppm * 0.018);
        ctx.beginPath();
        for (let k = 0; k < N; k++) {
          const h = Math.sin(k * 91.7) * 43758.5453,
            r = h - Math.floor(h),
            sp = 1.6 + r * 0.6,
            q = (t * sp + r * 7.3) % 1,
            x =
              ((((k * 97.13 + t * 40 * wind - cam.x * ppm) % (W + 80)) + (W + 80)) % (W + 80)) -
              40 /* (10.7.1, the sweep) the rain falls in the world: it rode with the screen */,
            y = -20 + q * fall,
            L = ppm * (0.5 + r * 0.4);
          const yb = Math.min(y, horizon + surfY(cam.x + (x - W / 2) / ppm) * ppm - 2);
          if (yb < y - L) continue;
          ctx.moveTo(x, yb - L);
          ctx.lineTo(x + L * wind, Math.min(y, yb));
        }
        ctx.stroke();
      }
      // where drops land: a dimple of short arcs on the waterline, opening and fading
      ctx.strokeStyle = `rgba(200,210,214,${(0.35 * ra).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.7, ppm * 0.014);
      for (let k = 0; k < 34; k++) {
        const h = Math.sin(k * 57.3) * 24634.634,
          r = h - Math.floor(h),
          q = (t * 1.3 + r * 5) % 1,
          span = W / ppm + 2,
          uu = ((k * 0.613 + r) % 1) * span,
          wx = uu + Math.ceil((cam.x - span / 2 - uu) / span) * span /* (10.7.1) a ring is at a place on the sea, not a place on the screen */,
          sy = Sy(surfY(wx)),
          rad = ppm * (0.05 + 0.25 * q),
          a = (1 - q) * ra;
        if (g.world.floorAt(wx) < surfY(wx) + 0.15) continue;
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.ellipse(S(wx), sy - ppm * 0.02, rad, rad * 0.25, 0, Math.PI, TAU);
        ctx.stroke();
        if (cam.y < 6) {
          ctx.globalAlpha = a * 0.6;
          ctx.beginPath();
          ctx.ellipse(S(wx), sy + ppm * 0.08, rad * 0.9, rad * 0.22, 0, 0, Math.PI);
          ctx.stroke();
        }
      } // and under it, the ring from below
      ctx.restore();
    }
    // ---- surface underside shimmer ----
    if (horizon > -20 && horizon < H + 20) {
      ctx.strokeStyle = `rgba(220,245,255,${(0.25 + 0.35 * dayEff).toFixed(3)})`;
      ctx.lineWidth = Math.max(1, ppm * 0.06);
      ctx.beginPath();
      // (7.4.17) the line only on water, never across the island, the Margaret's hull (9.12.9) or the yard's barge (9.13.5).
      // (10.5.2, owner: "parts of the ocean is, like, blocking up there") it was sampled every 12 px of the screen, so it
      // crawled as the view moved, and it stopped dead where the water was 15 cm deep: the last of the sea before the
      // sand was a darker block with an upright edge. Its points are places in the world now (every quarter metre), and
      // toward a shore it thins away over the last half metre of depth.
      const stp = 0.25,
        wxA = Math.floor((cam.x - W / 2 / ppm) / stp) * stp - stp,
        wxB = cam.x + W / 2 / ppm + stp,
        baseA = 0.25 + 0.35 * dayEff,
        hullAt = (wx) => Math.abs(wx - BOAT.x) < 7.3 || Math.abs(wx - yardX()) < 6.6;
      let on = false,
        px0 = 0,
        py0 = 0,
        k0 = 0;
      for (let wx = wxA; wx <= wxB; wx += stp) {
        const y = surfY(wx),
          k = hullAt(wx) ? 0 : smoothstep(0.0, 0.55, g.world.floorAt(wx) - y),
          X1 = S(wx),
          Y1 = Sy(y) + 1;
        if (k >= 0.999 && k0 >= 0.999) {
          if (on) ctx.lineTo(X1, Y1);
          else {
            ctx.moveTo(px0, py0);
            ctx.lineTo(X1, Y1);
            on = true;
          }
        } else {
          if (on) {
            ctx.stroke();
            ctx.beginPath();
            on = false;
          }
          const km = (k + k0) / 2;
          if (km > 0.01 && wx > wxA) {
            ctx.strokeStyle = `rgba(220,245,255,${(baseA * km).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(px0, py0);
            ctx.lineTo(X1, Y1);
            ctx.stroke();
            ctx.beginPath();
            ctx.strokeStyle = `rgba(220,245,255,${baseA.toFixed(3)})`;
          }
        }
        px0 = X1;
        py0 = Y1;
        k0 = k;
      }
      if (on) ctx.stroke();
    }

    // (7.6.29, owner) Plunge's anchor and chain are drawn with the world, before the light, so the water and his lamp
    // light them as they light everything else (drawn over the light, they stood out flat and the dark shifted round them)
    if (g.mode === 'play' && (g.sinkK || 0) > 0.01 && g.sinkLast) {
      const e = g.earl,
        m = e.inSub ? g.sub : e,
        tier = g.sinkLast.tier,
        t = g.time,
        hold = !!e.sinkHold;
      const sh = hold ? (Math.random() - 0.5) * 2.2 : 0,
        ax0 = S(m.x) + sh,
        ay0 = Sy(m.y) + (e.inSub ? 2.0 : 0.55) * ppm,
        Lc = (e.inSub ? 4.6 : 2.6) * ppm,
        sway = hold ? 0 : Math.sin(t * 1.7) * ppm * 0.18;
      const ax1 = ax0 + sway,
        ay1 = ay0 + Lc,
        sc = ppm * (e.inSub ? 1.9 : 1.15) * (tier === 'legendary' ? 1.15 : 1);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalAlpha = g.sinkK; // (7.6.29) it fades as it lets go
      // the chain: oval links turned alternately, dark iron lit on one edge
      const n = Math.max(6, Math.round(Lc / (sc * 0.22)));
      for (let i = 0; i < n; i++) {
        const k = (i + 0.5) / n,
          cx = ax0 + (ax1 - ax0) * k + Math.sin(k * Math.PI) * sway * 0.6,
          cy = ay0 + Lc * k,
          side = i % 2 === 0;
        ctx.strokeStyle = '#141412';
        ctx.lineWidth = Math.max(1.2, sc * 0.05);
        ctx.beginPath();
        ctx.ellipse(cx, cy, side ? sc * 0.05 : sc * 0.025, sc * 0.1, 0, 0, TAU);
        ctx.stroke();
        ctx.strokeStyle = hold ? 'rgba(206,196,170,0.6)' : 'rgba(150,146,130,0.45)';
        ctx.lineWidth = Math.max(0.6, sc * 0.018);
        ctx.beginPath();
        ctx.ellipse(cx - sc * 0.01, cy, side ? sc * 0.04 : sc * 0.02, sc * 0.085, 0, Math.PI * 0.8, Math.PI * 1.5);
        ctx.stroke();
      }
      // the anchor: ring, stock, shank, curved arms with flukes
      ctx.translate(ax1, ay1);
      ctx.rotate(hold ? sh * 0.02 : Math.sin(t * 1.3) * 0.06);
      const iron = ctx.createLinearGradient(-sc * 0.5, 0, sc * 0.5, 0);
      iron.addColorStop(0, tier === 'legendary' ? '#3a4636' : '#3a3a36');
      iron.addColorStop(0.45, tier === 'legendary' ? '#5a6a52' : '#5c5a52');
      iron.addColorStop(1, '#151614');
      ctx.strokeStyle = '#0c0c0b';
      ctx.fillStyle = iron;
      const body = new Path2D();
      body.moveTo(-sc * 0.05, sc * 0.08);
      body.lineTo(sc * 0.05, sc * 0.08);
      body.lineTo(sc * 0.06, sc * 0.86);
      body.lineTo(-sc * 0.06, sc * 0.86);
      body.closePath(); // the shank
      body.moveTo(-sc * 0.34, sc * 0.2);
      body.lineTo(sc * 0.34, sc * 0.2);
      body.lineTo(sc * 0.32, sc * 0.27);
      body.lineTo(-sc * 0.32, sc * 0.27);
      body.closePath(); // the stock
      body.moveTo(-sc * 0.06, sc * 0.78);
      body.bezierCurveTo(-sc * 0.3, sc * 0.82, -sc * 0.44, sc * 0.66, -sc * 0.46, sc * 0.5);
      body.lineTo(-sc * 0.56, sc * 0.56);
      body.lineTo(-sc * 0.48, sc * 0.4);
      body.lineTo(-sc * 0.38, sc * 0.5);
      body.lineTo(-sc * 0.4, sc * 0.52);
      body.bezierCurveTo(-sc * 0.36, sc * 0.68, -sc * 0.24, sc * 0.74, -sc * 0.06, sc * 0.7);
      body.closePath(); // the left arm and its fluke
      body.moveTo(sc * 0.06, sc * 0.78);
      body.bezierCurveTo(sc * 0.3, sc * 0.82, sc * 0.44, sc * 0.66, sc * 0.46, sc * 0.5);
      body.lineTo(sc * 0.56, sc * 0.56);
      body.lineTo(sc * 0.48, sc * 0.4);
      body.lineTo(sc * 0.38, sc * 0.5);
      body.lineTo(sc * 0.4, sc * 0.52);
      body.bezierCurveTo(sc * 0.36, sc * 0.68, sc * 0.24, sc * 0.74, sc * 0.06, sc * 0.7);
      body.closePath(); // the right
      ctx.lineWidth = Math.max(1.2, sc * 0.04);
      ctx.stroke(body);
      ctx.fill(body);
      ctx.lineWidth = Math.max(1.4, sc * 0.045);
      ctx.beginPath();
      ctx.arc(0, sc * 0.03, sc * 0.08, 0, TAU);
      ctx.stroke(); // the ring
      ctx.strokeStyle = 'rgba(214,206,180,0.35)';
      ctx.lineWidth = Math.max(0.6, sc * 0.015);
      ctx.beginPath();
      ctx.moveTo(-sc * 0.03, sc * 0.12);
      ctx.lineTo(-sc * 0.035, sc * 0.82);
      ctx.stroke(); // light along the shank
      if (tier !== 'rare') {
        ctx.fillStyle = 'rgba(120,64,34,0.55)';
        for (const [px, py, r] of [
          [0.02, 0.4, 0.05],
          [-0.3, 0.62, 0.04],
          [0.33, 0.6, 0.035],
          [0.15, 0.23, 0.03]
        ]) {
          ctx.beginPath();
          ctx.ellipse(px * sc, py * sc, r * sc, r * sc * 0.6, 0.4, 0, TAU);
          ctx.fill();
        }
      } // rust
      if (tier === 'legendary') {
        ctx.fillStyle = '#c8c4b0';
        ctx.strokeStyle = '#2a2a22';
        ctx.lineWidth = 0.8;
        for (const [px, py] of [
          [-0.42, 0.52],
          [-0.38, 0.6],
          [0.4, 0.55],
          [0.03, 0.58],
          [-0.02, 0.7],
          [0.27, 0.22]
        ]) {
          ctx.beginPath();
          ctx.moveTo(px * sc - sc * 0.03, py * sc + sc * 0.02);
          ctx.lineTo(px * sc, py * sc - sc * 0.035);
          ctx.lineTo(px * sc + sc * 0.03, py * sc + sc * 0.02);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } // barnacles
        ctx.strokeStyle = 'rgba(70,104,60,0.8)';
        ctx.lineWidth = Math.max(0.8, sc * 0.02);
        for (const [px, k] of [
          [-0.31, 1],
          [0.32, -1],
          [0.05, 1]
        ]) {
          ctx.beginPath();
          ctx.moveTo(px * sc, sc * 0.25);
          ctx.bezierCurveTo(
            px * sc + k * sc * 0.06,
            sc * 0.4 + Math.sin(t * 2 + px * 9) * sc * 0.03,
            px * sc - k * sc * 0.05,
            sc * 0.55,
            px * sc + k * sc * 0.04,
            sc * 0.72
          );
          ctx.stroke();
        }
      } // weed trailing off the stock
      ctx.restore();
      // the water's struggle: bubbles driven up past him and silt dragged down while he holds; a few rising always
      if (g.bubbles && Math.random() < (hold ? 0.9 : 0.35))
        g.bubbles.push({
          x: m.x + (Math.random() - 0.5) * (e.inSub ? 3 : 1.2),
          y: m.y + (e.inSub ? 1.5 : 0.4),
          r: 0.03 + Math.random() * 0.07,
          w: Math.random() * 6,
          t: 0
        });
      if (hold) {
        ctx.save();
        ctx.strokeStyle = 'rgba(150,140,110,0.28)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 14; i++) {
          const px = S(m.x) + Math.sin(i * 12.9 + t) * ppm * 1.6,
            py = Sy(m.y) + ((t * 2.4 + i * 0.37) % 1) * ppm * 3 - ppm * 0.6;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + 0.5, py + ppm * 0.18);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    // (7.6.32, owner) drawn with the world, before the light, so the deep's dark and his lamp fall on the school as on any fish;
    // Silverstorm is six oversized whipnose anglers whose lures light the water. When it ends the school swims off
    if (g.mode === 'play' && g.shoalFx) {
      const F = g.shoalFx,
        e = g.earl,
        m = e.inSub ? g.sub : e,
        fade = Math.min(1, F.t / 0.15),
        out = Math.max(0, F.t - F.dur),
        outK = Math.min(1, out / 3.5),
        n = [0, 16, 28, 6][F.lv],
        big = F.lv >= 3,
        now = g.time,
        dt = Math.min(0.05, Math.max(0, now - (F.rt ?? now)));
      F.rt = now;
      if (F.cx == null) {
        const side = -(e.facing || 1);
        F.cx = m.x + side * (this.W / 2 / ppm + 4);
        F.cy = m.y + 1.5;
        F.vx = -side * 9;
        F.vy = -0.4;
        F.hd = Math.atan2(0, F.vx);
      } /* (7.6.19, owner) the school rushes in from off the screen behind him, never appearing out of nowhere */
      // (7.7.2, owner) when he shoots off (a squid's jet, a dash) the school is carried along with him, not flung after him:
      // whatever part of his move is faster than a fish can swim (4 m/s) moves the whole school with him
      {
        const mx = m.x,
          my = m.y;
        if (F.mx != null && dt > 0) {
          const ddx = mx - F.mx,
            ddy = my - F.my,
            sp0 = Math.hypot(ddx, ddy) / dt;
          if (sp0 > 4) {
            const k = (sp0 - 4) / sp0,
              cx = ddx * k,
              cy = ddy * k;
            F.cx += cx;
            F.cy += cy;
            if (F.fishN)
              for (const f of F.fishN) {
                f.x += cx;
                f.y += cy;
              }
          }
        }
        F.mx = mx;
        F.my = my;
      }
      const orb = (e.inSub ? 5.5 : 2.4) * (1 + F.lv * 0.1),
        th = F.t * 0.33 + Math.sin(F.t * 0.21) * 1.2,
        tx = m.x + Math.cos(th) * orb * 1.3,
        ty = m.y + Math.sin(th) * orb * 0.45 - 0.4;
      F.vx += ((tx - F.cx) * 2.6 - F.vx * 1.5) * dt;
      F.vy += ((ty - F.cy) * 2.6 - F.vy * 1.5) * dt;
      F.cx += F.vx * dt;
      F.cy += F.vy * dt;
      const want = Math.atan2(F.vy * 0.6, F.vx),
        dh = Math.atan2(Math.sin(want - F.hd), Math.cos(want - F.hd));
      F.hd += dh * Math.min(1, dt * 3);
      const turn = Math.min(1, Math.abs(dh) * 2.2);
      // (7.6.14, owner) each fish its own: a small flock. Every fish has its own place and speed and keeps three rules:
      // stay with the school (its own loose spot in it, drawn from a bell curve, never a pattern), swim as the school swims,
      // and keep a body's length from its neighbours; a little restlessness of its own on top. So the shape lives and
      // stretches, thickens and thins, and never falls into rows
      const sp = SPECIES_BY_ID[F.fish || 49] || SPECIES_BY_ID[49],
        Lp = ppm * (big ? Math.max(1.1, (sp.len || 0.3) * 2.6) : Math.max(0.28, (sp.len || 0.3) * 0.9)),
        ch = Math.cos(F.hd),
        shd = Math.sin(F.hd),
        SL = (2.2 + 0.5 * F.lv) * (e.inSub ? 1.8 : 1) * (F.lv >= 3 ? 1.35 : 1),
        SW = (0.9 + 0.2 * F.lv) * (e.inSub ? 1.6 : 1) * (F.lv >= 3 ? 1.35 : 1),
        // (7.6.15) twice the room round each fish; sardines, mackerel, seadevils
        sep = big ? 2.6 : 0.6; /* (7.6.19, owner) the anglers further apart */
      if (!F.fishN) {
        const rnd = (k) => {
            const v = Math.sin(k * 127.1 + 311.7) * 43758.5453;
            return v - Math.floor(v);
          },
          gs = (k) => Math.sqrt(-2 * Math.log(Math.max(1e-6, rnd(k)))) * Math.cos(TAU * rnd(k + 0.5));
        F.fishN = [];
        for (let i = 0; i < n; i++) {
          const oa = gs(i * 3.1) * 0.45,
            oc = gs(i * 5.7 + 2) * 0.45;
          F.fishN.push({
            x: F.cx + oa * SL * ch - oc * SW * shd,
            y: F.cy + oa * SL * shd + oc * SW * ch,
            vx: F.vx,
            vy: F.vy,
            oa,
            oc,
            ph: rnd(i * 9.3) * TAU,
            sz: 0.8 + 0.4 * rnd(i * 2.2)
          });
        }
      }
      // (7.6.15) a strike taken: the school bursts open round the hunter's mouth (fish flung out, bubbles, a flash of scales)
      if (F.hit && F.t - F.hit.t < 0.9) {
        const hk = (F.t - F.hit.t) / 0.9;
        for (const f of F.fishN) {
          const dx = f.x - F.hit.x,
            dy = f.y - F.hit.y,
            dd = Math.hypot(dx, dy) || 1;
          if (dd < 4) {
            f.vx += (dx / dd) * (1 - hk) * 9 * dt;
            f.vy += (dy / dd) * (1 - hk) * 9 * dt;
          }
        }
        if (!F.hit.bub) {
          F.hit.bub = 1;
          for (let i = 0; i < 18; i++)
            g.bubbles &&
              g.bubbles.push({
                x: F.hit.x + (Math.random() - 0.5) * 1.2,
                y: F.hit.y + (Math.random() - 0.5) * 0.8,
                r: 0.02 + Math.random() * 0.08,
                w: Math.random() * 6,
                t: 0
              });
        }
      }
      if (F.fishN && F.used && F.lostTo !== F.used) {
        F.lostTo = F.used;
        const keep = Math.max(3, Math.round(F.fishN.length * (1 - 0.55 / F.guard)));
        F.fishN.splice(keep);
      }
      // (7.6.24, owner) once it has arrived the school circles him: each fish its own place on a loose ring round him (or the
      // sub), the ring turning slowly; when a hunter comes in, the school surges out toward it, between it and him
      const ringK = smoothstep(1.4, 3.2, F.t),
        R0 = (e.inSub ? 6.2 : 2.3) * (1 + 0.12 * F.lv) * (big ? 1.5 : 1),
        thr = F.threat && F.t - F.threat.t < 1.6 ? F.threat : null;
      const FF = F.fishN;
      for (const f of FF) {
        let tx2 = F.cx + f.oa * SL * ch - f.oc * SW * shd,
          ty2 = F.cy + f.oa * SL * shd + f.oc * SW * ch;
        if (ringK > 0) {
          const th = f.ph + F.t * (0.55 + 0.1 * f.oc) * (F.lv % 2 ? -1 : 1),
            rr = R0 * (0.8 + 0.45 * Math.abs(f.oa) + 0.15 * Math.sin(F.t * 0.7 + f.ph));
          let rx = m.x + Math.cos(th) * rr,
            ry = m.y + Math.sin(th) * rr * 0.62;
          if (thr) {
            const tk = Math.max(0, 1 - (F.t - thr.t) / 1.6);
            rx += (thr.x - m.x) * 0.55 * tk + Math.cos(th) * 0.6;
            ry += (thr.y - m.y) * 0.55 * tk;
          }
          tx2 += (rx - tx2) * ringK;
          ty2 += (ry - ty2) * ringK;
        }
        if (out > 0) {
          const ox = f.x - m.x,
            oy = f.y - m.y,
            od = Math.hypot(ox, oy) || 1;
          f.ox = f.ox ?? ox / od;
          f.oy = f.oy ?? (oy / od) * 0.5;
          tx2 = f.x + f.ox * 12;
          ty2 = f.y + f.oy * 12;
        } // (7.6.32, owner) the school leaves: each fish turns away from him and swims off into the water
        let ax = (tx2 - f.x) * 2.2 + (F.vx - f.vx) * 1.6 + Math.sin(F.t * 1.3 + f.ph) * 0.5,
          ay = (ty2 - f.y) * 2.2 + (F.vy - f.vy) * 1.6 + Math.cos(F.t * 1.1 + f.ph * 1.7) * 0.35;
        for (const o of FF) {
          if (o === f) continue;
          const dx = f.x - o.x,
            dy = f.y - o.y,
            d2 = dx * dx + dy * dy;
          if (d2 < sep * sep && d2 > 1e-6) {
            const d = Math.sqrt(d2),
              k = ((sep - d) / sep) * 6;
            ax += (dx / d) * k;
            ay += (dy / d) * k;
          }
        }
        f.vx += ax * dt;
        f.vy += ay * dt;
        const spd = Math.hypot(f.vx, f.vy),
          mx2 = Math.max(Math.hypot(F.vx, F.vy) * 1.6 + 1.2, ringK * (thr ? 7 : 3.2));
        if (spd > mx2) {
          f.vx *= mx2 / spd;
          f.vy *= mx2 / spd;
        }
        f.x += f.vx * dt;
        f.y += f.vy * dt;
      }
      ctx.save();
      for (const f of FF) {
        const x = S(f.x),
          y = Sy(f.y),
          fh = Math.atan2(f.vy * 0.7, f.vx),
          right = Math.cos(fh) >= 0,
          angf = clamp(Math.atan2(Math.sin(fh), Math.abs(Math.cos(fh))), -0.6, 0.6);
        ctx.save();
        ctx.translate(x, y);
        ctx.globalAlpha = fade * (1 - outK);
        if (right) {
          ctx.rotate(angf);
          ctx.scale(-1, 1);
        } else ctx.rotate(-angf);
        const org = drawSpecies(ctx, sp, Lp * f.sz, F.t * 4 + f.ph, 1, f.ph);
        ctx.restore();
        // (7.7.2, owner) an angler's light is its own lure, where the drawing puts it: small and dim (no second bead beside it)
        if (big && Array.isArray(org)) {
          const lb = 0.75 + 0.25 * Math.sin(F.t * 2.1 + f.ph * 3),
            a2 = right ? angf : -angf,
            cr = Math.cos(a2),
            sr = Math.sin(a2),
            Ld2 = Lp * f.sz;
          for (const [lx0, ly, sz = 1] of org) {
            const lx = right ? -lx0 : lx0,
              rx = lx * cr - ly * sr,
              ry = lx * sr + ly * cr;
            glowPts.push([
              x + rx,
              y + ry,
              '#cfe6dc',
              Math.max(2, (Ld2 * 0.08 + ppm * 0.25) * sz),
              0.55 * fade * (1 - outK) * lb,
              Math.max(0.7, (Ld2 * 0.012 + 0.4) * sz)
            ]);
          }
        }
        const fl = big ? 0 : turn * (0.5 + 0.5 * Math.sin(f.ph * 3 + F.t * 5));
        if (fl > 0.35) {
          /* (7.7.2, owner) the flash of scales as a school turns is for silver fish; anglers have none */ ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = fade * Math.min(1, (fl - 0.35) * 2.5);
          const fg = ctx.createRadialGradient(x, y, 0, x, y, Lp * 0.45);
          fg.addColorStop(0, 'rgba(236,244,244,0.85)');
          fg.addColorStop(1, 'rgba(236,244,244,0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.ellipse(x, y, Lp * 0.45, Lp * 0.16, -fh, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
    }
  },

  drawSay(g, S, Sy, ppm) {
    // (6.0.5) the scene's messages: each written beside what it is about (him, the sub), with a short line to it, the
    // (6.1.5) where Earl (or the sub he is in) is on screen, for the line that says what killed him
    {
      const o = g.earl && g.earl.inSub ? g.sub : g.earl;
      if (o) g.earlScr = [S(o.x) / this.W, Sy(o.y) / this.H, ppm / this.W];
    } /* as fractions of the screen: the HUD's canvas has its own size */
    // words on the side away from the screen's nearer edge; they fade after a few seconds
    if (g.says && g.says.length && g.mode === 'play') {
      const ctx = this.ctx,
        W = this.W;
      let row = 0;
      for (const m of g.says) {
        const o =
            m.at && typeof m.at === 'object'
              ? m.at /* (8.2.0) said by somebody with a place of their own */
              : m.at === 'sub'
                ? g.sub
                : m.at === 'pet'
                  ? g.petC || g.earl
                  : m.at === 'keeper'
                    ? { x: KEEPER.x, y: g.world.floorAt(KEEPER.x) - 1.1 }
                    : m.at === 'radio'
                      ? { x: RADIO_X, y: g.world.floorAt(RADIO_X) - 1.6 }
                      : g.earl,
          a = clamp(m.t / 0.3, 0, 1) * clamp((4 - m.t) / 0.7, 0, 1);
        if (a < 0.01 || !o) continue;
        // (10.29.1, owner: "the sub is lost..." "micro pixel shifts into position and focus briefly... ensure all text and
        // assets never do this") A line was placed from where its speaker is on the screen every frame, and he is never
        // still there: the view eases after him, so the words crept a pixel at a time. A line now takes a place in the
        // world when it is said and keeps it; only if its speaker gets more than three metres away does it go with him.
        if (m.ax == null) {
          m.ax = o.x;
          m.ay = o.y;
        } else {
          const ddx = o.x - m.ax,
            ddy = o.y - m.ay,
            dd = Math.hypot(ddx, ddy);
          if (dd > 3) {
            m.ax += (ddx / dd) * (dd - 3);
            m.ay += (ddy / dd) * (dd - 3);
          }
        }
        const hx = S(m.ax),
          hy = Sy(m.ay) - ppm * (m.at === 'sub' ? 2.2 : 0.8) - row * 22,
          fs = 15;
        row++;
        ctx.save();
        ctx.font = `500 ${fs}px ${HUDF}`;
        const w = ctx.measureText(m.text).width,
          left = hx > W * 0.5,
          d = Math.max(30, ppm * 1.2);
        let tx = left ? Math.max(150, hx - d - w) : Math.min(W - w - 150, hx + d);
        let ty = Math.max(fs + 70, hy - Math.max(30, ppm * 1.2));
        // (7.5.0, owner) every word written just above what it is about (him, the sub, the pet), with no line to it
        ctx.globalAlpha = a;
        {
          const lift = m.at === 'sub' ? ppm * 2.6 : m.at === 'pet' ? Math.max(18, ppm * ((o.len || 1) * 0.35 + 0.5)) : Math.max(26, ppm * 1.15);
          ty = Math.max(fs + 70, Sy(m.ay) - lift - (row - 1) * (fs + 6));
          tx = Math.min(
            W - w - (ty < 150 ? 150 : 12) /* (8.3.2) clear of the depth and the radar: a line of Finn's ran under them */,
            Math.max(12, hx - w / 2)
          );
        }
        ctx.fillStyle = '#ece6d2';
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = 4;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(m.text, tx, ty);
        ctx.restore();
      }
    }
    // (8.11.0, owner: "an environmental message... in the environment around him", not a text box, and not "too short,
    // very useless sentences") the marker line's words: a short block written in the water just east of the rope, above
    // him, wrapped to a few lines, clear of the plate and the depth; it eases in and fades out over seven seconds
    if (g.westSay && g.mode === 'play') {
      const Wd = g.westSay,
        me = g.earl.inSub ? g.sub : g.earl,
        a = clamp(Wd.t / 0.6, 0, 1) * clamp((7.5 - Wd.t) / 1.2, 0, 1);
      if (a > 0.01 && me) {
        const ctx = this.ctx,
          fs = 15,
          lh = fs + 5,
          maxW = Math.min(300, this.W * 0.42);
        ctx.save();
        ctx.font = `500 ${fs}px ${HUDF}`;
        const lines = [];
        let cur = '';
        for (const wd of Wd.text.split(' ')) {
          const tryL = cur ? cur + ' ' + wd : wd;
          if (ctx.measureText(tryL).width > maxW && cur) {
            lines.push(cur);
            cur = wd;
          } else cur = tryL;
        }
        if (cur) lines.push(cur);
        const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)),
          bh = lines.length * lh;
        let tx = S(Wd.x) + Math.max(14, ppm * 0.5),
          ty = Sy(Wd.ay ?? (Wd.ay = me.y)) - Math.max(34, ppm * 1.8) - bh; /* (10.29.1) its height is taken once, as a said line's is */
        tx = Math.min(this.W - bw - 160, Math.max(12, tx));
        ty = Math.max(tx < 300 ? 130 : 96, ty); /* never under the plate (top left) or the depth and radar (top right) */
        ctx.globalAlpha = a;
        ctx.fillStyle = '#ece6d2';
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = 4;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        lines.forEach((l, i) => ctx.fillText(l, tx, ty + i * lh));
        ctx.restore();
      }
    }
    // (6.0.0) Earl's one line, after the sea gives him back from its jaws: written into the scene beside him like the
    // game's labels (no box, no bubble), a thin line curving up from his head to the words, which run on under them; it
    // comes a few letters at a time, as if he were thinking it, and fades
    const ctx = this.ctx;
    if (g.earlSay && g.mode === 'play' && !g.earl.inSub) {
      const L = g.earlSay,
        e = g.earl,
        a = clamp(L.t / 0.4, 0, 1) * clamp((5.4 - L.t) / 0.9, 0, 1);
      if (a > 0.01) {
        const hx = S(e.x),
          fs = 17;
        ctx.save();
        ctx.font = `500 ${fs}px ${HUDF}`;
        const w = ctx.measureText(L.text).width,
          tx = Math.min(this.W - w - 12, Math.max(12, hx - w / 2)),
          ty = Math.max(
            fs + 70,
            Sy(e.y) - Math.max(26, ppm * 1.25)
          ); /* (7.10.12, owner) just above him, centred on him, as every word in the scene (it sat up by the plate) */
        ctx.globalAlpha = a;
        ctx.strokeStyle = 'rgba(236,230,210,0.7)';
        ctx.lineWidth = 1.3;
        ctx.lineCap = 'round';
        /* (7.5.0, owner) no line to him: the words alone, beside him */
        ctx.fillStyle = '#ece6d2';
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = 4;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        {
          const fx = (L.t - 0.25) * 22;
          let cx = tx;
          for (let j = 0; j < Math.min(L.text.length, Math.ceil(fx) + 3); j++) {
            const ch = L.text[j],
              al = clamp((fx - j) / 3, 0, 1);
            if (al > 0) {
              ctx.save();
              ctx.globalAlpha *= al;
              ctx.fillText(ch, cx, ty);
              ctx.restore();
            }
            cx += ctx.measureText(ch).width;
          }
        } /* (7.2.0) each letter fades in after the one before */
        ctx.restore();
      }
    }
  },

  // (6.0.4) marine snow in three layers, each a fixed set of flakes made once (sizes, speeds, drift and brightness drawn
  // from a seed) that scrolls downward for ever at its own pace and with its own parallax: far (fine, faint, slow, moving
  // less with the camera), middle, and near (fewer, larger, softer, fastest, swaying). Barely there near the surface, it
  // thickens through 100-300 m and is dense below. Drawn before the light, so lamps, glow sticks and flares make it show
  // as it does on deep footage; it stops at the seabed. A few hundred small fills a frame: no full-screen layers
  // (6.5.1) a layer's offset on screen, grown each frame by how far the camera moved at this frame's scale. A layer
  // placed at (the camera's place in the sea x the scale) jumped across the screen at the smallest zoom change
  // (6.5.6) a steady flow (murk, dapple) as distance in pixels grown each frame at that frame's scale, never time x scale
  flow(key, t, ppm) {
    const F = this.flows || (this.flows = {}),
      f = F[key] || (F[key] = { t, v: 0 });
    f.v += clamp(t - f.t, 0, 0.1) * ppm;
    f.t = t;
    return f.v;
  },

  drift(key, cam, ppm, px, py = px) {
    const D = this.drifts || (this.drifts = {}),
      d = D[key] || (D[key] = { x: cam.x * ppm * px, y: cam.y * ppm * py, cx: cam.x, cy: cam.y });
    const dx = cam.x - d.cx,
      dy = cam.y - d.cy;
    d.cx = cam.x;
    d.cy = cam.y;
    if (Math.abs(dx) < 40 && Math.abs(dy) < 40) {
      d.x += dx * ppm * px;
      d.y += dy * ppm * py;
    } // a jump (a new dive, Rebirth) is not a drift
    return d;
  },

  // (7.17.9, owner: planned with him) MARINE SNOW, redone. Three kinds of thing, not one:
  //   dust     the bulk: sub-pixel points, very many, hardly moving. A small prepared tile laid over the water in two far
  //            layers (so any density costs four fills a frame, on a phone too); it only drifts with the water's slow set
  //   flakes   far fewer, 1 to 2 px, uneven. Most hang or sink very slowly; a few sink faster, a few rise. Each leans its
  //            own way, and whole patches of water drift together (a slow field over the sea: here one way, there another)
  //   drifters rare living specks that hang, dart a short way and ease back; some are a short thread that slowly turns
  // No near layer of large soft flakes (owner: dropped). The diver or the sub parts the flakes near him and drags them a
  // little along his way (they return behind him); close to the floor a moving diver stirs them more.
  // By depth: none above 120 m; 120-300 m sparse and mostly living; 300-1,000 m the densest; 1,000-3,000 m thinner, finer,
  // slower; below 3,000 m sparse fine dust, and near the floor a pale silt; over the vents it rises.
  // Drawn before the light, so only lamps, glow sticks and flares show it; it stops at the seabed.
  // (10.22.0, owner: "marine snow sized specks that move erratically or drift against current... some planktons only show
  // when you are lighting it up and you can't make out its details"; "especially at night in the open water... zooplankton,
  // phytoplankton"; "keep it subtle") The small living things of the water, too small to catch or to see the shape of.
  // They are placed in the world (a tile of water 7 m square holds the same specks wherever the view is) and each works
  // its own way against the current in short darts and rests. Drawn here, before the dark, so in the deep they are seen
  // only where a lamp lights them; one in five can wink blue, and those winks are drawn after the dark (drawPlanktonLight).
  // Where: everywhere below about 150 m, and near the surface only at night. At night near the surface a swimmer's fins
  // leave a few blue sparks in the water behind them, which stay where they were struck and go out.
  drawPlankton(g, S, Sy, ppm, dayEff) {
    const W0 = g && g.world;
    this.plankWinks = this.plankWinks || [];
    this.plankWinks.length = 0;
    if (!W0 || !W0.floorAt || g.mode !== 'play' || g.tunnel || g.hall) return;
    const ctx = this.ctx,
      cam = this.cam,
      t = g.time,
      depth = Math.max(0, (viewTop(cam) + viewBottom(cam)) / 2),
      ss = (a, b2, x) => {
        const q = clamp((x - a) / (b2 - a), 0, 1);
        return q * q * (3 - 2 * q);
      },
      night = clamp(1 - (dayEff == null ? 1 : dayEff) * 1.8, 0, 1) * (1 - ss(60, 150, depth)),
      K = Math.max(0.9 * ss(150, 400, depth), 0.8 * night);
    // the fins' sparks: struck at night in the upper water, left behind
    const e = g.earl,
      FS = this.finSparks || (this.finSparks = []);
    /* (10.23.0, owner: they were "too big... too concentrated in one area... few and far between... pinpricks") one at a
       time, about one a second at a hard swim, each struck somewhere in the water his fins have just been through */
    if (e && !e.inSub && !g.aboard && night > 0.3 && e.y > 0.6) {
      const sp = Math.hypot(e.vx || 0, e.vy || 0);
      if (sp > 0.9 && FS.length < 8 && t >= (this.finNext || 0)) {
        const a = Math.atan2(e.vy || 0, e.vx || 0),
          back = 0.8 + Math.random() * 1.6,
          side = (Math.random() - 0.5) * 1.3;
        FS.push({
          x: e.x - Math.cos(a) * back - Math.sin(a) * side,
          y: e.y - Math.sin(a) * back + Math.cos(a) * side,
          t0: t,
          life: 0.7 + Math.random() * 1.1
        });
        this.finNext = t + (0.5 + Math.random() * 1.3) / Math.min(1.6, sp / 1.4);
      }
    }
    for (let i = FS.length - 1; i >= 0; i--) {
      const f = FS[i],
        q = (t - f.t0) / f.life;
      if (q >= 1 || q < 0) FS.splice(i, 1);
      else this.plankWinks.push([S(f.x), Sy(f.y + q * 0.08), 0.9 * night * Math.sin(Math.min(1, q * 6) * 1.57) * (1 - q)]);
    }
    if (K <= 0.02) return;
    if (!this.plankL) {
      let sd = 90211;
      const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      this.plankL = Array.from({ length: 24 }, () => ({
        u: r(),
        v: r(),
        hop: 1.4 + r() * 4.2,
        ph: r() * 40,
        ha: r() * 6.28,
        dart: 0.12 + r() * 0.3,
        up: 0.7 + r() * 1.1 /* how hard it works against the current */,
        a: 0.3 + r() * 0.35,
        blue: r() < 0.2,
        wk: 6 + r() * 9
      }));
    }
    // how far the water has gone since the start (the specks' own way is taken from it, the other way)
    {
      const pt = this.plankT == null ? t : this.plankT,
        dt = clamp(t - pt, 0, 0.1),
        cu = currentAt(t);
      this.plankT = t;
      this.plankX = (this.plankX || 0) + dt * cu.x;
      this.plankY = (this.plankY || 0) + dt * cu.y;
    }
    const T = 7,
      n = Math.floor(this.plankL.length * K),
      tx0 = Math.floor((viewLeft(cam) - 1) / T),
      tx1 = Math.floor((viewRight(cam) + 1) / T),
      ty0 = Math.floor((viewTop(cam) - 1) / T),
      ty1 = Math.floor((viewBottom(cam) + 1) / T),
      fr = (v) => v - Math.floor(v),
      z = Math.max(1, ppm / 30);
    ctx.save();
    for (let ty = ty0; ty <= ty1; ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        const th = fr(Math.sin(tx * 127.1 + ty * 311.7) * 43758.5453); /* every tile's own shuffle of the same specks */
        for (let i = 0; i < n; i++) {
          const f = this.plankL[i],
            uu = fr(f.u + th * (i + 1) * 0.37 - (this.plankX * f.up) / T),
            vv = fr(f.v + th * (i + 3) * 0.53 - (this.plankY * f.up) / T),
            edge = Math.sin(uu * Math.PI) * Math.sin(vv * Math.PI) /* gone at a tile's edge, where it wraps */,
            q = ((t + f.ph) % f.hop) / f.hop,
            k2 = q < 0.06 ? q / 0.06 : Math.max(0, 1 - (q - 0.06) / 0.4),
            a2 = f.ha + Math.floor((t + f.ph) / f.hop) * 2.4 + th * 6,
            d = k2 * k2 * (3 - 2 * k2) * f.dart,
            wx = (tx + uu) * T + Math.cos(a2) * d + Math.sin(t * 0.9 + f.ph) * 0.03,
            wy = (ty + vv) * T + Math.sin(a2) * d;
          if (wy < 0.5 || wy > W0.floorAt(clamp(wx, 0, WORLD_W - 1)) - 0.15) continue;
          const al = f.a * Math.min(1, edge * 2.2) * Math.min(1, K * 1.4);
          if (al < 0.03) continue;
          const sx = S(wx),
            sy = Sy(wy);
          ctx.fillStyle = `rgba(210,222,212,${al.toFixed(3)})`;
          ctx.fillRect(sx, sy, z, z);
          if (f.blue) {
            const w = ((t + f.ph * 1.7 + th * 9) % f.wk) / 0.35;
            if (w < 1) this.plankWinks.push([sx, sy, 0.8 * Math.sin(w * Math.PI) * Math.min(1, edge * 2.2)]);
          }
        }
      }
    ctx.restore();
  },

  // the blue winks and the fins' sparks: living light, so laid on after the dark, each a pinprick
  drawPlanktonLight(ctx) {
    const L = this.plankWinks;
    if (!L || !L.length) return;
    /* (10.23.0, owner: "more like pinpricks") one pixel of the picture each, on whole pixels: never a disc */
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, a] of L) {
      if (a <= 0.02) continue;
      ctx.fillStyle = `rgba(120,190,255,${Math.min(1, a).toFixed(3)})`;
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    ctx.restore();
  },

  drawSnow(g, S, Sy, ppm, x0, x1, y0, y1) {
    const ctx = this.ctx,
      t = g.time,
      W = this.W,
      H = this.H,
      cam = this.cam,
      depth = Math.max(0, cam.y);
    const ss = (a, b2, x) => {
      const q = clamp((x - a) / (b2 - a), 0, 1);
      return q * q * (3 - 2 * q);
    };
    const up = ss(120, 300, depth),
      dens = up * (1 - 0.42 * ss(900, 1500, depth)) * (1 - 0.4 * ss(2800, 3400, depth)); // how much there is
    if (dens <= 0.004) return;
    const living = 1 - 0.75 * ss(200, 420, depth),
      fine = 1 - 0.3 * ss(900, 1600, depth),
      slow = 1 - 0.45 * ss(900, 2000, depth),
      dustK = (0.35 + 0.65 * up) * (0.75 + 0.4 * ss(2800, 3400, depth));
    if (!this.snowL) {
      let sd = 4242;
      const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const mk = (n, s0, s1, a0, a1, par) =>
        Array.from({ length: n }, () => {
          const q = r(),
            ff = q < 0.55 ? (r() - 0.35) * 0.08 : q < 0.9 ? 0.12 + r() * 0.3 : q < 0.95 ? -(0.05 + r() * 0.12) : 0.5 + r() * 0.5,
            live = r() < 0.07;
          return {
            u: r(),
            v: r(),
            s: s0 + r() * (s1 - s0),
            a: a0 + r() * (a1 - a0),
            f: ff,
            dx: (r() - 0.5) * (r() < 0.25 ? 0.5 : 0.16),
            ph: r() * 6.28,
            ph2: r() * 6.28,
            w1: 0.2 + r() * 0.3,
            w2: 0.06 + r() * 0.1,
            hop: live ? 2.5 + r() * 5 : 0,
            ha: r() * 6.28,
            thr: live && r() < 0.45 ? 2 + r() * 3 : 0,
            par,
            sway: 0.1 + r() * 0.22
          };
        });
      this.snowL = [mk(380, 0.7, 1.05, 0.2, 0.36, 0.6), mk(300, 1.0, 1.7, 0.28, 0.48, 0.85)];
      // the dust tile: 256 px of scattered sub-pixel points, made once (three brightnesses; nothing larger than a pixel)
      const T = document.createElement('canvas');
      T.width = T.height = 256;
      const tx = T.getContext('2d');
      for (let i = 0; i < 620; i++) {
        tx.fillStyle = `rgba(223,230,232,${(0.1 + r() * r() * 0.5).toFixed(3)})`;
        const z = r() < 0.2 ? 1 : 0.6;
        tx.fillRect(r() * 256, r() * 256, z, z);
      }
      this.snowDust = T;
    }
    const surf = Sy(0),
      TW = W * 1.1,
      TH = H * 1.1;
    // the seabed's line on screen, a column every 24 px, once a frame
    // (10.7.0, owner: "particles that were jittering because of a single small movement") three things here were worked out
    // from the screen and are now worked out from the world. The seabed under the snow was read at every 24th column of
    // the screen, so flakes by a slope came and went as the view moved: its line is read at places in the world (every
    // 0.6 m) and each flake asks the floor under itself. Each layer's place was the view's travel times its pace, a
    // fraction of a pixel that changed with every pixel the view moved, so every speck was redrawn on new pixels at
    // once: the view's part of it is whole pixels now, and only a flake's own slow drift moves it by fractions. And
    // the dust's tile was drawn at 0.72 of its size and slid by fractions: both dust layers are at the tile's own
    // size on whole pixels, drifting a pixel a second at most.
    const step = 0.6 * ppm,
      wx0 = Math.floor((cam.x - W / 2 / ppm) / 0.6) * 0.6 - 0.6,
      cols = Math.ceil(W / step) + 3,
      floorY = this.snowFloor && this.snowFloor.length >= cols + 1 ? this.snowFloor : (this.snowFloor = new Float32Array(cols + 1)),
      sx0 = S(wx0);
    const flY = (fx) => {
      const fy = g.world.floorAt(clamp(fx, 0, WORLD_W - 1));
      return Sy(fy > AREA2.ice - 40 && fx > AREA2.drop2 ? fy + 1e4 : fy);
    };
    for (let i = 0; i <= cols; i++) floorY[i] = flY(wx0 + i * 0.6); // (7.9.1) at the ice the snow goes on into the mush
    // how far the camera moved this frame, the fall, and the water's own slow set (each grown a frame at a time at this
    // frame's scale: 6.5.1, 6.5.6: never a place or a time multiplied by the zoom)
    {
      const pc = this.snowCam;
      this.snowCamD = pc ? [cam.x - pc[0], cam.y - pc[1]] : [0, 0];
      if (Math.abs(this.snowCamD[0]) > 40 || Math.abs(this.snowCamD[1]) > 40) this.snowCamD = [0, 0];
      this.snowCam = [cam.x, cam.y];
      const pt = this.snowT == null ? t : this.snowT,
        dt = clamp(t - pt, 0, 0.1);
      this.snowT = t;
      this.snowFall = (this.snowFall || 0) + dt * ppm * slow;
      const cu = currentAt(t); /* (10.22.0) the sea's one current (js/current.js): the snow goes with it */
      this.snowCur = (this.snowCur || 0) + dt * ppm * cu.x;
      this.snowCurY = (this.snowCurY || 0) + dt * ppm * cu.y;
    }
    const st = this.snowOff && this.snowOff.length === 4 ? this.snowOff : (this.snowOff = [0, 1, 2, 3].map(() => ({ x: 0, y: 0 })));
    const PAR = [0.6, 0.85, 0.45, 0.7];
    for (let i = 0; i < 4; i++) {
      st[i].x += this.snowCamD[0] * ppm * PAR[i];
      st[i].y += this.snowCamD[1] * ppm * PAR[i];
    }
    ctx.save();
    // ---- the dust: two layers of the tile, each with its own parallax and its own slow drift, only over the water
    {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, Math.max(0, surf));
      ctx.lineTo(W, Math.max(0, surf));
      for (let i = cols; i >= 0; i--) ctx.lineTo(sx0 + i * step, Math.min(H, floorY[i]));
      ctx.closePath();
      ctx.clip();
      const pat = this.snowPat || (this.snowPat = ctx.createPattern(this.snowDust, 'repeat'));
      for (let k = 0; k < 2; k++) {
        const o = st[2 + k],
          sc = 1,
          ox = Math.round(-o.x + k * 97 + this.snowCur * (k ? 0.16 : 0.1) + Math.sin(t * 0.05 + k * 2) * 3),
          oy = Math.round(-o.y + k * 53 + this.snowCurY * (k ? 0.3 : 0.2) + this.snowFall * (k ? 0.012 : 0.006));
        ctx.globalAlpha = Math.min(1, dustK * (k ? 0.9 : 0.6));
        ctx.save();
        ctx.translate((((ox % (256 * sc)) + 256 * sc) % (256 * sc)) - 256 * sc, (((oy % (256 * sc)) + 256 * sc) % (256 * sc)) - 256 * sc);
        ctx.scale(sc, sc);
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, (W + 256 * sc) / sc + 2, (H + 256 * sc) / sc + 2);
        ctx.restore();
      }
      ctx.restore();
    }
    // ---- flakes and drifters
    const e = g.earl,
      sub = e.inSub && g.sub,
      bx = S(sub ? sub.x : e.x),
      by = Sy(sub ? sub.y : e.y),
      bvx = (sub ? sub.vx : e.vx) || 0,
      bvy = (sub ? sub.vy : e.vy) || 0,
      bsp = Math.hypot(bvx, bvy);
    const nearFloor = !sub && g.world.floorAt(e.x) - e.y < 2.6 ? 1.8 : 1,
      WR = (sub ? 4.2 : 1.7) * ppm * nearFloor,
      wk = g.mode === 'play' ? clamp(bsp / (sub ? 4 : 1.6), 0.25, 1) * nearFloor : 0; // (the wake: how far it reaches and how hard)
    const vents = depth > 2600 ? g.world.vents : null,
      deepSilt = ss(2800, 3400, depth),
      szB = clamp(ppm / 24, 0.8, 1.1) * fine;
    // where each skill's wave has got to, on the screen (the same reckoning as render_screen.js's burst)
    const fronts = [];
    if (g.bursts)
      for (const B of g.bursts) {
        const tt = B.t - (B.pull || 0);
        if (tt <= 0 || tt >= B.dur) continue;
        const k = tt / B.dur,
          reach = B.reach ? B.reach * ppm : Math.hypot(W, H) * (B.tier === 'mythical' ? 1.2 : 0.85),
          top2 = B.tier === 'mythical' || B.tier === 'legendary';
        fronts.push({
          x: S(B.x),
          y: Sy(B.y),
          R: Math.max(ppm * 0.3, reach * (1 - Math.pow(1 - k, 2.1))),
          w: ppm * 3,
          amt: ppm * (top2 ? 2.2 : 1.1) * (1 - k)
        });
      }
    ctx.fillStyle = '#dfe6e8';
    ctx.strokeStyle = 'rgba(223,230,232,0.5)';
    ctx.lineWidth = 0.6;
    const silt = [];
    this.snowL.forEach((L, li) => {
      const n = Math.floor(L.length * Math.min(1, dens * 1.05));
      if (!n) return;
      const ox = Math.round(st[li].x),
        oy = Math.round(st[li].y),
        fall = this.snowFall,
        cur = this.snowCur * L[0].par,
        curY = this.snowCurY * L[0].par;
      for (let i = 0; i < n; i++) {
        const f = L[i];
        if (!f.hop && living > 0.55 && i % 3 && depth < 300) continue; // (the shallow band: few plain flakes, mostly the living ones)
        // a patch of water drifts together: a slow field over the sea, its phase from where the flake sits
        const pa = t * 0.11 + f.u * 7.3 + f.v * 4.1,
          px = Math.sin(pa) * 0.5 * ppm,
          py = Math.cos(pa * 0.8 + 1.3) * 0.3 * ppm;
        let hx = 0,
          hy = 0;
        if (f.hop) {
          const q = ((t + f.ph * 3) % f.hop) / f.hop,
            k2 = q < 0.04 ? q / 0.04 : Math.max(0, 1 - (q - 0.04) / 0.5),
            e2 = k2 * k2 * (3 - 2 * k2) * ppm * 0.22,
            a2 = f.ha + Math.floor((t + f.ph * 3) / f.hop) * 2.4;
          hx = Math.cos(a2) * e2;
          hy = Math.sin(a2) * e2;
        }
        let x = (f.u * TW - ox + cur + fall * f.dx + px + (Math.sin(t * f.w1 + f.ph) + 0.7 * Math.sin(t * f.w2 + f.ph2)) * f.sway * ppm + hx) % TW;
        if (x < 0) x += TW;
        x -= (TW - W) / 2;
        let y = (f.v * TH - oy + curY + fall * f.f + py + Math.sin(t * f.w2 * 1.3 + f.ph) * f.sway * ppm * 0.35 + hy) % TH;
        if (y < 0) y += TH;
        y -= (TH - H) / 2;
        if (y < surf || x < -4 || x > W + 4) continue;
        const fy = flY(cam.x + (x - W / 2) / ppm);
        if (y > fy) continue;
        if (vents && fy - y < 30 * ppm)
          for (const v of vents) {
            const vx = S(v.x);
            if (Math.abs(x - vx) < 3 * ppm) {
              y -= ((t * (0.6 + f.sway) * ppm + f.ph * 90) % (26 * ppm)) * (1 - Math.abs(x - vx) / (3 * ppm));
              if (y < surf) y = surf;
              break;
            }
          } // over a vent the water rises and carries it up
        for (const F of fronts) {
          /* (10.26.0, owner: "maybe rushes marine particles away?") a skill's wave carries the snow out with it: most on its front,
             and what it has passed stays thrown a little and drifts back as the wave dies */
          const ddx = x - F.x,
            ddy = y - F.y,
            d = Math.sqrt(ddx * ddx + ddy * ddy) || 1,
            on = Math.max(0, 1 - Math.abs(d - F.R) / F.w),
            push = F.amt * (on * on + (d < F.R ? 0.45 * (d / F.R) : 0));
          if (push > 0.2) {
            x += (ddx / d) * push;
            y += (ddy / d) * push;
          }
        }
        if (wk > 0) {
          const ddx = x - bx,
            ddy = y - by,
            d2 = ddx * ddx + ddy * ddy;
          if (d2 < WR * WR) {
            const d = Math.sqrt(d2) || 1,
              q = 1 - d / WR,
              push = q * q * WR * 0.34 * wk;
            x += (ddx / d) * push + bvx * q * q * ppm * 0.1;
            y += (ddy / d) * push + bvy * q * q * ppm * 0.1;
          }
        } // parted round him, drawn a little along his way
        const s2 = f.s * szB * 0.92,
          a = f.a * (0.4 + 0.6 * dens);
        if (deepSilt > 0 && fy - y < 7 * ppm && !f.hop) {
          silt.push(x, y, Math.max(0.5, s2), a * (0.7 + 0.6 * deepSilt));
          continue;
        }
        ctx.globalAlpha = a;
        if (f.thr) {
          const an = f.ha + t * 0.25 * (f.ph > 3 ? 1 : -1),
            l2 = f.thr * 0.5;
          ctx.beginPath();
          ctx.moveTo(x - Math.cos(an) * l2, y - Math.sin(an) * l2);
          ctx.lineTo(x + Math.cos(an) * l2, y + Math.sin(an) * l2);
          ctx.stroke();
        } else {
          const w2 = Math.max(0.5, s2 * (0.8 + ((f.ph * 7) % 1) * 0.6)),
            h2 = Math.max(0.5, s2 * (0.7 + ((f.ph * 13) % 1) * 0.7));
          ctx.fillRect(x, y, w2, h2);
        }
      }
    });
    if (silt.length) {
      ctx.fillStyle = '#cfc4ae';
      for (let i = 0; i < silt.length; i += 4) {
        ctx.globalAlpha = Math.min(1, silt[i + 3]);
        ctx.fillRect(silt[i], silt[i + 1], silt[i + 2], silt[i + 2] * 0.8);
      }
    } // the abyss's pale silt, hanging just above the floor
    ctx.restore();
  }
};
