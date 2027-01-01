// (10.8.0) The renderer's living things: animals and their kept pictures, rooted scenery, the depth's veil, the near kelp,
// and the frame's stage that draws them (a part of js/render.js, put back on the Renderer there; moved here by
// tools/move_methods.cjs).
import { drawSpecies, squidState } from './creatures_draw.js';
import * as A3D from './a3d.js';
import { rgbStr, mixRgb, sampleTable, smoothstep, TAU, clamp, hexToRgb } from './util.js';
import { SPECIES, SPECIES_BY_ID } from './species.js';
import { AREA2, yardX, SAIL } from './world.js';
import { startleAt } from './biolight.js';
import { LEGENDARY } from './specimens.js';
import { sleeperState } from './sleeper_draw.js';
import { STAND, UPRIGHT } from './fauna.js';
import { glint, ember } from './scrolls.js';
import { BARGE, bargePicture } from './barge_draw.js';
import { drawSailBuoy } from './buoy_draw.js';
import { TRAPS } from './economy.js';
import { drawBoxTrap, drawTrapBuoy } from './tools_draw.js';
import {
  CACHE_SKIP,
  SPRITE_PERIOD,
  SPRITE_FRAMES,
  SWAY,
  NO_A3D,
  FLOOR_OLD,
  staticPose,
  LAID,
  WATER_ALBEDO,
  fishDrawLen,
  SIMPLE_SMALL,
  glowOf,
  emitOrgans,
  FISHY,
  seabedPose,
  EARL_H
} from './render.js';
import { viewBottom } from './view.js';

export const life = {
  drawSeaLife(g, F) {
    const { ctx, cam, ppm, t, S, Sy, x0, x1, y0, y1, inView, visible, surfY, glowPts, orgPts, layer, bakedS } = F;
    for (const s of g.world.decor ? g.world.decor.concat(g.world.statics) : g.world.statics) {
      /* (7.30.0) decoration first, the animals on it after */
      if (s.x < x0 - 3 || s.x > x1 + 3 || s.y < y0 - 6 || s.y > y1 + 6) continue;
      if (bakedS.has(s)) continue;
      if (!glowOf(s) && !visible(s.x, s.y, Math.max(0.18, s.sp.len) * s.scale)) continue;
      const L = Math.max(0.18, s.sp.len) * s.scale * ppm;
      const pose = staticPose(g.world, s);
      ctx.save();
      ctx.translate(S(s.x), Sy(s.y) + pose.sink * ppm);
      ctx.rotate(pose.rot);
      ctx.scale(s.flip, 1);
      const r = this.drawStatic(ctx, s, L, t, this.veilFor(s.y));
      ctx.restore();
      if (r && glowOf(s)) emitOrgans(orgPts, s, S(s.x), Sy(s.y) - L * 0.3, L, 0, t); // (7.9.18) its organs as pinpricks
    }
    if (this.slush && viewBottom(cam) > AREA2.ice - 12 && x1 > AREA2.drop2 && x0 < AREA2.cliff - 470)
      // (7.9.1, owner) the mush becomes the ice: no floor line
      this.slush.drawBody(ctx, S, Sy, ppm, this.W, this.H, t, cam.y, (x) => g.world.floorAt(x));
    // ---- fauna ----
    // Fish are drawn nose at -x, so a fish heading right (+x) is mirrored, and the tilt is negated
    // so the nose follows the direction of travel (a fish swimming down points down).
    // Small fish are batched per species: one path for all their backs, one for all their bellies,
    // one for the silver flashes - a whole school costs three draw calls.
    const baseM = ctx.getTransform();
    this.rimSun = this.lite || viewBottom(cam) <= 0 ? 0 : clamp(1 - Math.max(0, cam.y) / 260, 0.25, 1) * (0.55 + 0.45 * (g.dayEff || 0));
    const rbox = [1e9, 1e9, -1e9, -1e9]; // animals drawn live (not from baked frames) get the rim the old way
    const batches = new Map(),
      flatB = new Map();
    // (7.6.6, owner) Cast waiting for its tap: every fish its net can take, within its throw, lit from behind in the long
    // shape of its own body (a soft bone light along it, breathing; never a ring round it)
    if (g.castAim && g.mode === 'play') {
      const A = g.castAim.A,
        e = g.earl,
        q = 0.7 + 0.3 * Math.sin(t * 3);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const c of g.fauna.list) {
        if (c.dead || c.pet || (c.len || 0) > 2 || Math.hypot(c.x - e.x, c.y - e.y) > A.cast.range + A.cast.r || !inView(c.x, c.y, c.len)) continue;
        const Ld = fishDrawLen(c.len) * ppm,
          hh = Math.max(3, Ld * Math.min(0.32, (c.sp.v.h || 0.3) * 0.6 + 0.06)),
          rot = c.dir > 0 ? 0 : Math.PI,
          x = S(c.x),
          y = Sy(c.y);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot + clamp(Math.atan2(c.vy || 0, Math.abs(c.vx || 0) + 0.2), -0.5, 0.5) * (c.dir > 0 ? 1 : -1));
        ctx.scale(Math.max(4, Ld * 0.62), hh * 1.9);
        const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        gr.addColorStop(0, `rgba(236,228,204,${(0.42 * q).toFixed(3)})`);
        gr.addColorStop(0.6, `rgba(236,228,204,${(0.16 * q).toFixed(3)})`);
        gr.addColorStop(1, 'rgba(236,228,204,0)');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(0, 0, 1, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    // (7.17.0, owner) the animals' new renderer in the sea (js/a3d.js): every swimming animal of 16 px or more is a solid body
    // drawn by WebGL, all of them first, each into its own cell of one hidden canvas; the loop below lays each in at its place,
    // so the scene's order and its light (the light map, the lamp, the eye) stay as they are. It turns through the view over
    // 0.3-0.8 s by its size (toward or away from us, by chance), bends into the turn and swims as its kind does. Smaller
    // ones, squid, an open jaw and anything it cannot build keep their old drawing.
    const a3F = (this.a3F = (this.a3F || 0) + 1),
      a3On = !this.noA3D && !NO_A3D && A3D.frameBegin(),
      a3S = Math.hypot(baseM.a, baseM.b) || 1;
    const a3V = this.veilFor(cam.y),
      a3W = [a3V.col[0] / 255, a3V.col[1] / 255, a3V.col[2] / 255],
      a3C =
        0.7 *
        (g.dayEff ??
          1); /* (7.17.1, owner) the water's colour here (its edges and its haze take it); the surface's net of light on backs in the top 45 m by day */
    if (a3On)
      for (const c of g.fauna.list) {
        if (c.sqFx || (c.jaw > 0.05 && !A3D.painted(c.sp)) || !A3D.canDraw(c.sp))
          continue; /* (7.27.0, owner: the biggest concern is everything in WebGL) a repainted hunter stays its solid self while it bites (before, it dropped to its old flat drawing for the moment its jaws opened); an unpainted one still shows its drawing's open jaw */
        if (!inView(c.x, c.y, c.len)) {
          if (a3F % 10 === 0 && fishDrawLen(c.len) * ppm >= (A3D.painted(c.sp) ? 8 : 16)) A3D.warm(c.sp);
          continue;
        } /* not in view yet: its body made ready, one kind at a time */
        const Ld = fishDrawLen(c.len) * ppm;
        if (Ld < (A3D.painted(c.sp) ? 8 : 16)) continue; /* a repainted kind from 8 px, so it is the same animal in the sea as in the journal */
        if (!glowOf(c) && !c.petLeg && !visible(c.x, c.y, fishDrawLen(c.len))) continue;
        const dur = 0.3 + 0.5 * clamp(c.len / 5, 0, 1);
        if (c._yd === undefined) c._yd = c.dir;
        if (c.dir !== c._yd) {
          if (!(c._yt0 > t - dur)) {
            c._yfrom = c._yd;
            c._yt0 = t;
            c._ys = Math.random() < 0.5 ? 1 : -1;
          }
          c._yd = c.dir;
        }
        const tk = c._yt0 != null ? (t - c._yt0) / dur : 2,
          face = tk < 1 ? c._yfrom * (1 - 2 * tk * tk * (3 - 2 * tk)) : c.dir > 0 ? 1 : -1;
        const sx = S(c.x),
          sy = Sy(c.y),
          lit = this.litAt(sx, sy) > 0.3,
          V = lit ? null : this.veilFor(c.y);
        let lamp = null;
        if (lit) {
          const lx = g.earl.x - c.x,
            ly = -(g.earl.y - c.y),
            ll = Math.hypot(lx, ly) || 1;
          lamp = [lx / ll, ly / ll];
        } /* (7.14.0) in a lamp's light: its own colours, its sheen from the lamp's side */
        const cell = A3D.frameAdd(c.sp, Ld * a3S, {
          face,
          side: c._ys || 1,
          phase: c.phase,
          vit: c.tired > 0 ? 0.4 : 1,
          still: c.still || 0,
          time: t,
          seed: c.wob || 0,
          seq:
            c.jaw > 0.05
              ? 'bite' /* (7.28.0) a biting shark's jaw: the picture chosen by how far it is open */
              : c.fleeT > 0
                ? ((c._sq0 = c._sq0 || t), 'startle')
                : ((c._sq0 = 0),
                  c.sp.v.s === 'octopus' && g.world.floorAt(c.x) - c.y < 1.8
                    ? Math.hypot(c.vx || 0, c.vy || 0) > 0.08
                      ? 'crawl'
                      : 'sit' /* (7.26.5) on the floor an octopus walks on its arms */
                    : Math.hypot(c.vx || 0, c.vy || 0) > 0.12
                      ? 'swim'
                      : 'rest'),
          seqT:
            c.jaw > 0.05
              ? (Math.min(4, Math.floor(c.jaw * 5)) + 0.5) / 10
              : c.fleeT > 0
                ? t - c._sq0
                : Math.hypot(c.vx || 0, c.vy || 0) > 0.12
                  ? c.phase * 0.75 /* (7.26.1) the swim keeps time with its real pace (fauna.js jetMul) */
                  : t + (c.wob || 0) * 3,
          /* (7.26.0) an animal with posed sequences: which one, and how far into it */ startle: Math.max(
            c.fleeT > 0 ? 0.8 : 0,
            startleAt(c.x, c.y, t)
          ),
          sea: true,
          water: a3W,
          haze: V ? V.a : 0,
          rim: lit ? 0.25 : 0.7,
          caus: a3C * clamp(1 - c.y / 18, 0, 1) /* (8.2.1) the surface's dapple is gone by 18 m, as ripples' light is */,
          lamp
        });
        if (cell) {
          c._a3 = cell;
          c._a3f = a3F;
          c._a3face = face;
        }
      }
    for (const c of g.fauna.list) {
      if (!inView(c.x, c.y, c.len)) continue;
      if (LEGENDARY.has(c.sp.id) && !c.dead) {
        // (4.16.5) a legend leaves a trail of small glowing bubbles that rise, twinkle and fade
        const tr = c.trail || (c.trail = []),
          dir = c.dir || (c.vx >= 0 ? 1 : -1),
          Lm = fishDrawLen(c.len);
        if (!c.trailAt || t - c.trailAt > 0.09) {
          c.trailAt = t;
          tr.push({
            x: c.x - dir * Lm * (0.38 + Math.random() * 0.1),
            y: c.y + (Math.random() - 0.5) * Lm * 0.07,
            t0: t,
            r: 0.012 + Math.random() * 0.02,
            sway: Math.random() * 6.28
          });
        } // (6.3.0) tiny, close behind the tail
        while (tr.length && t - tr[0].t0 > 2.4) tr.shift();
        for (const b of tr) {
          const age = (t - b.t0) / 2.4,
            a = Math.sin(Math.PI * Math.min(1, age * 1.4)) * (1 - age) * (0.75 + 0.25 * Math.sin(t * 9 + b.sway));
          const bx = S(b.x + Math.sin(t * 2 + b.sway) * 0.04),
            by = Sy(b.y - age * 0.7),
            rr = Math.max(0.7, (b.r + age * 0.01) * ppm);
          glowPts.push([bx, by, '#ffe6a8', rr * 2.2, a * 1.5, Math.max(0.6, rr * 0.6)]);
        } // (6.3.0) small sharp points, not wide orbs
      }
      if (c.petLeg && !c.dead) {
        // (7.4.3, owner) a legendary pet: a soft warm light round it, breathing, and glints that come and go along its body
        const Lp = fishDrawLen(c.len),
          br = 0.5 + 0.5 * Math.sin(t * 1.4 + (c.wob || 0)),
          dir = c.dir || (c.vx >= 0 ? 1 : -1);
        const my = !!c.petMyth; // (7.4.14, owner) a mythical pet (the giants): a stronger ember glow, more glints, and embers rising off it
        glowPts.push([
          S(c.x),
          Sy(c.y),
          my ? '#e4f0ff' : '#96d4f0',
          /* (9.20.0) the rarities' own light: legendary sky blue, mythical starlight (they were gold and ember, before 9.8.0) */ Math.max(
            ppm * 1.1,
            Lp * ppm * (my ? 1.05 : 0.85)
          ),
          (my ? 0.42 : 0.32) + 0.18 * br
        ]);
        // drawn straight onto the scene too (behind the animal), so it shows in daylit water where the light map adds little
        {
          const hx = S(c.x),
            hy = Sy(c.y),
            hr = Lp * ppm * 0.62;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.save();
          ctx.translate(hx, hy);
          ctx.scale(1, 0.42); // an oval glow that fades to nothing at its edge (a round gradient cut to an oval showed a hard rim)
          const hg = ctx.createRadialGradient(0, 0, 0, 0, 0, hr);
          const gc0 = my ? '228,240,255' : '150,212,240',
            gc1 = my ? '170,200,240' : '96,170,214';
          hg.addColorStop(0, `rgba(${gc0},${((my ? 0.18 : 0.13) + 0.06 * br).toFixed(3)})`);
          hg.addColorStop(0.45, `rgba(${gc1},${((my ? 0.08 : 0.05) + 0.025 * br).toFixed(3)})`);
          hg.addColorStop(1, `rgba(${gc1},0)`);
          ctx.fillStyle = hg;
          ctx.fillRect(-hr, -hr, hr * 2, hr * 2);
          ctx.restore();
          const nG = my ? 13 : 7;
          for (let k = 0; k < nG; k++) {
            const ph = (t * 0.4 + k * 0.149) % 1,
              a = Math.sin(Math.PI * ph) * (0.65 + 0.35 * Math.sin(t * 9 + k * 3)),
              u = (k / (nG - 1) - 0.5) * 0.85;
            glint(
              ctx,
              S(c.x + dir * u * Lp),
              Sy(c.y + Math.sin(k * 2.1 + t * 0.6) * Lp * 0.09 - ph * 0.3),
              Math.max(3, ppm * 0.1),
              a * 0.95,
              k + t * 0.3,
              my ? [228, 240, 255] : [150, 212, 240]
            );
          }
          if (my) {
            ctx.save();
            ctx.globalCompositeOperation = 'source-over'; // (7.4.17) solid embers, so they show in bright shallow water too
            const nE = 28,
              er = Math.max(2.2, ppm * 0.09);
            for (let k = 0; k < nE; k++) {
              const ph = (t * (0.14 + (k % 5) * 0.03) + k * 0.0617) % 1,
                u = (((k * 0.381) % 1) - 0.5) * 1.0,
                ex = S(c.x + dir * u * Lp + Math.sin(t * 0.9 + k) * 0.2),
                ey = Sy(c.y + Lp * 0.05 - ph * Math.max(1.5, Lp * 0.3));
              ember(ctx, ex, ey, er * (4 - ph * 1.5), er * 1.1, -Math.PI / 2 + Math.sin(t * 1.7 + k) * 0.35, Math.sin(Math.PI * ph) * 0.95);
            } // (7.4.24) slivers of ash
            ctx.restore();
          }
          ctx.restore();
        }
      }
      if (!glowOf(c) && !c.petLeg && !visible(c.x, c.y, fishDrawLen(c.len))) continue; // black in the black (a legendary pet always shows)
      if (LEGENDARY.has(c.sp.id) && g.earl.legends && g.earl.legends.has('eye'))
        /* (6.5.0) legends glow now: rare forms are gone */ glowPts.push([
          S(c.x),
          Sy(c.y),
          '#ffe6a0',
          Math.max(ppm * 0.9, fishDrawLen(c.len) * ppm),
          0.85
        ]); // (2.8.0) Eye of the Sea
      const Ld = fishDrawLen(c.len) * ppm;
      const shape = c.sp.v.s;
      const tilt = clamp(
        Math.atan2(c.hvy !== undefined ? c.hvy : c.vy, Math.max(Math.abs(c.vx), c.hvy !== undefined ? c.speed * 0.8 : 0) + 0.2),
        -0.5,
        0.5
      );
      // (4.3.7) no stand-in shapes: every animal is drawn as itself at any size (from its cached frames). Small fish,
      // shrimp and krill used to be drawn here as a generic oval and tail, so a krill looked like a little fish until
      // he was close enough for its own drawing. Kept, switched off, in case a slow machine ever needs it back.
      // (4.26) the smallest animals (krill, larvae, a far school) are one flat silhouette each, in the species' own
      // colour under the water's tint: at a few pixels the full drawing only shimmered, and it cost the most
      // (5.6.9) on a phone (drawn at 1x) the cut-off is lower, so fish a few millimetres long on its screen are drawn as
      // themselves; and the silhouettes of fish keep a forked tail, so even the tiniest read as fish, not ovals
      if (Ld < (this.phone ? 7 : 12) && !LEGENDARY.has(c.sp.id) && c._a3f !== a3F) {
        let fb = flatB.get(c.sp.id);
        if (!fb) {
          fb = { sp: c.sp, path: new Path2D() };
          flatB.set(c.sp.id, fb);
        }
        const x = S(c.x),
          y = Sy(c.y),
          rot = c.dir > 0 ? tilt : Math.PI - tilt,
          hl = Math.max(1.2, Ld * 0.5),
          hh = Math.max(0.8, Ld * Math.min(0.22, c.sp.v.h * 0.5 + 0.06));
        fb.path.moveTo(x + Math.cos(rot) * hl, y + Math.sin(rot) * hl);
        fb.path.ellipse(x, y, hl, hh, rot, 0, TAU);
        if (FISHY.has(shape)) {
          const cx2 = Math.cos(rot),
            sy2 = Math.sin(rot),
            bx2 = x - cx2 * hl * 0.8,
            by2 = y - sy2 * hl * 0.8,
            ex = x - cx2 * hl * 1.6,
            ey = y - sy2 * hl * 1.6,
            w2 = hh * 1.15;
          fb.path.moveTo(bx2, by2);
          fb.path.lineTo(ex - sy2 * w2, ey + cx2 * w2);
          fb.path.lineTo(x - cx2 * hl * 1.35, y - sy2 * hl * 1.35);
          fb.path.lineTo(ex + sy2 * w2, ey - cx2 * w2);
          fb.path.closePath();
        }
        if (glowOf(c)) emitOrgans(orgPts, c, x, y, Ld, tilt, t, 3); // (7.9.18) a far fish: a few of its organs
        continue;
      }
      if (SIMPLE_SMALL && Ld < 20 && (shape === 'fish' || shape === 'shrimp' || shape === 'hatchet')) {
        let bt = batches.get(c.sp.id);
        if (!bt) {
          bt = { sp: c.sp, back: new Path2D(), belly: new Path2D(), flash: new Path2D(), eyes: new Path2D(), nf: 0 };
          batches.set(c.sp.id, bt);
        }
        const x = S(c.x),
          y = Sy(c.y);
        // forward (nose) direction on screen, and the body's "down" (belly) direction
        const fx2 = c.dir > 0 ? Math.cos(tilt) : -Math.cos(tilt),
          fy2 = Math.sin(tilt);
        const rot = Math.atan2(fy2, fx2);
        const hh = Ld * Math.min(0.32, c.sp.v.h * 0.6 + 0.06),
          sw = Math.sin(c.phase * 6) * hh * 0.35;
        // body centre sits slightly toward the nose; tail behind
        const bx = x + fx2 * Ld * 0.04,
          by = y + fy2 * Ld * 0.04;
        bt.back.moveTo(bx + fx2 * Ld * 0.42, by + fy2 * Ld * 0.42);
        bt.back.ellipse(bx, by, Ld * 0.42, hh, rot, 0, TAU);
        const tx0 = x - fx2 * Ld * 0.3,
          ty0 = y - fy2 * Ld * 0.3;
        const tx1 = x - fx2 * Ld * 0.52,
          ty1 = y - fy2 * Ld * 0.52;
        const px = -fy2,
          py = fx2; // perpendicular
        bt.back.moveTo(tx0, ty0);
        bt.back.lineTo(tx1 + px * (hh * 1.1 + sw), ty1 + py * (hh * 1.1 + sw));
        bt.back.lineTo(tx1 - px * (hh * 1.1 - sw), ty1 - py * (hh * 1.1 - sw));
        bt.back.closePath();
        // belly: the lower half (screen-down side of the body)
        const down = px * 0 + py >= 0 ? 1 : -1;
        const ox = px * down * hh * 0.35,
          oy = py * down * hh * 0.35;
        bt.belly.moveTo(bx + ox + fx2 * Ld * 0.34, by + oy + fy2 * Ld * 0.34);
        bt.belly.ellipse(bx + ox, by + oy, Ld * 0.34, hh * 0.55, rot, 0, TAU);
        const flash = 0; // (no shimmer)
        if (flash > 0.3) {
          bt.flash.moveTo(bx + fx2 * Ld * 0.36, by + fy2 * Ld * 0.36);
          bt.flash.ellipse(bx, by, Ld * 0.36, hh * 0.7, rot, 0, TAU);
          bt.nf++;
        }
        if (Ld > 9) {
          const ex = x + fx2 * Ld * 0.33 - px * down * hh * 0.2,
            ey = y + fy2 * Ld * 0.33 - py * down * hh * 0.2,
            er = Math.max(0.7, hh * 0.3);
          bt.eyes.moveTo(ex + er, ey);
          bt.eyes.arc(ex, ey, er, 0, TAU);
        }
        // school fish carry faint belly photophores, not lamps: small, dim, and they never sum to a blaze
        // (6th field: the radius of a sharp light-organ core; marks a living light the torch can wash out)
        if (glowOf(c)) emitOrgans(orgPts, c, x, y, Ld, tilt, t, Ld < 12 ? 2 : 1); // (7.9.18) its organs as pinpricks, its kind's own rhythm
        continue;
      }
      // (7.11.0) a hunting squid is drawn live: its tentacles reach for him
      const sqOn = !!(c.sqFx && (c.squid || c.sqFx.reach > 0.01 || Math.abs(c.sqFx.flash) > 0.05));
      const A3 = c._a3f === a3F ? c._a3 : null,
        a3k = A3
          ? -c._a3face
          : 1; /* (7.17.0) its cell from the new renderer; it faces its own way there, so nothing is mirrored and every lean turns with its facing */
      const isLive = !A3 && (Ld > 150 || CACHE_SKIP.has(shape) || sqOn);
      if (shape === 'sleeper') sleeperState.jaw = c.jaw || 0; // how far its jaw is open (see hunters.js)
      const tg = isLive && Ld >= 6 ? layer() : ctx;
      if (tg !== ctx) this.lgrow(S(c.x), Sy(c.y), Ld * 1.4);
      tg.save();
      const B0 = sqOn ? tg.getTransform() : null;
      tg.translate(S(c.x), Sy(c.y));
      // (5.0) body language: a turn is a quick edge-on swing, not a flip; a startle is a flinch; a spent fish
      // hangs nose-down; a dazed one rolls and wobbles
      let turnK = 1,
        extra = 0,
        roll = 1;
      if (c.turnAt !== undefined) {
        const k = (t - c.turnAt) / (0.18 + Math.min(0.5, c.len * 0.25));
        if (k >= 0 && k < 1) turnK = 0.1 + 0.9 * k * k * (3 - 2 * k);
      }
      if (c.startle > 0) extra += Math.sin((1 - c.startle / 0.32) * Math.PI) * 0.5;
      if (c.tell > 0) {
        const tk = Math.min(1, c.tell / 0.2);
        extra += (-0.22 + Math.sin(t * 26 + c.wob) * 0.035) * tk;
      } // (7.9.15) the tell: head lifted, body stiff and trembling
      if (c.tired > 0) extra += -0.3 + Math.sin(t * 1.3 + c.wob) * 0.06;
      if (c.dazed > 0) {
        const dk = Math.min(1, c.dazed / 0.8);
        extra += Math.sin(t * 11 + c.wob) * 0.32 * dk;
        roll = 1 - 0.5 * dk * Math.abs(Math.sin(t * 7 + c.wob));
      }
      // (7.11.2, owner) a squid swims as a squid does: mantle first, arms trailing, tilted along its way (diving, its mantle
      // down); arms first only while it stalks, strikes, darts or holds him, and holding him it hangs under him mantle down,
      // jetting down (a giant leaning, never quite on end). The giants are drawn arms to +x, the small squid arms to -x.
      let sqPose = null;
      if (shape === 'squid') {
        const big = c.sp.v.sq === 'giant' || c.sp.v.sq === 'colossal',
          st = c.squid && c.squid.s,
          aim = st === 'stalk' || st === 'strike' || st === 'dart' || st === 'grab';
        let ax, ay;
        const sv = Math.hypot(c.vx || 0, c.vy || 0);
        if (aim) {
          ax = g.earl.x - c.x;
          ay = g.earl.y - 0.3 - c.y;
        } else if (sv > 0.3) {
          ax = -(c.vx || 0);
          ay = -(c.vy || 0);
        } else {
          ax = c.dir > 0 ? -1 : 1;
          ay = 0;
        }
        const want = Math.atan2(ay, ax),
          sdt = Math.min(0.1, Math.max(0, t - (c.sqT ?? t)));
        c.sqT = t;
        if (c.sqA === undefined) c.sqA = want;
        const dA = Math.atan2(Math.sin(want - c.sqA), Math.cos(want - c.sqA));
        c.sqA += dA * Math.min(1, sdt * (aim ? 7 : 3));
        const ux = Math.cos(c.sqA),
          uy = Math.sin(c.sqA),
          lim = st === 'grab' ? (big ? 1.05 : 1.42) : aim ? (big ? 0.6 : 1.1) : big ? 0.4 : 0.9;
        const fl = big ? (ux > 0 ? 1 : -1) : ux < 0 ? 1 : -1;
        let th = big ? (fl > 0 ? Math.atan2(uy, ux) : Math.atan2(uy, -ux)) : fl > 0 ? Math.atan2(-uy, -ux) : Math.atan2(-uy, ux);
        th = clamp(th, -lim, lim);
        {
          const edge = aim ? 1 : Math.max(0.2, Math.min(1, Math.abs(ux) * 2.5)); // swinging round past upright it shows edge on
          sqPose = { th };
          tg.scale(fl * edge, roll);
        }
      } else {
        const fl = A3 ? 1 : c.dir > 0 ? -turnK : turnK;
        tg.scale(fl, roll);
      }
      if ((c.sp.v.hab === 'floor' || STAND[c.sp.id]) && c.y > g.world.floorAt(c.x) - 0.6 - (STAND[c.sp.id] || 0) * c.len) {
        /* (7.19.0) and whatever stands or lies on it */
        // a crab, an octopus, a starfish on the bottom: along the slope under it, not level
        const a = seabedPose(g.world, c.x, Math.max(0.1, c.len * 0.5), true).rot;
        tg.rotate(A3 ? a : c.dir > 0 ? -a : a);
      } else if (UPRIGHT[c.sp.id])
        // (5.16.0) hanging upright, a slight lean
        tg.rotate((((UPRIGHT[c.sp.id][0] * Math.PI) / 2) * 0.9 + Math.sin(t * 0.4 + c.wob) * 0.07 + extra) * a3k);
      else if (sqPose)
        tg.rotate(sqPose.th + Math.sin(t * 0.5 + (c.wob || 0)) * 0.03 + extra * 0.5); // (7.11.2) see above; (7.4.17) a giant never turns over
      else tg.rotate(((c.sp.v.hab === 'drift' ? 0 : -tilt) + extra) * a3k);
      // (7.13.1, P10) resting on its route, a sperm whale hangs upright, head up
      if (c.upright > 0.01) tg.rotate((Math.PI / 2) * 0.85 * c.upright * a3k);
      if (sqOn) {
        // (7.11.0) his place in the squid's own drawing space, for its tentacles and arms
        const M = tg.getTransform().inverse(),
          pd = B0.transformPoint(new DOMPoint(S(g.earl.x), Sy(g.earl.y - 0.3))),
          lp = M.transformPoint(pd);
        // (7.11.2, owner) holding him, its arms go round his body: his head-to-foot line and width in its own space (from last
        // frame's drawing of him); the far arms drawn now, behind him, the near ones after him (heldDraw)
        const held = !!(g.squidGrab && g.squidGrab.c === c);
        let wrap = null;
        if (held) {
          // his frame: at (S(x), Sy(y)), mirrored by facing, turned by his angle; he lies along x, head forward
          const E1 = g.earl,
            Hd = EARL_H * ppm,
            ca = Math.cos(E1.angle),
            sa = Math.sin(E1.angle),
            toL = (px, py) =>
              M.transformPoint(B0.transformPoint(new DOMPoint(S(E1.x) + E1.facing * (px * ca - py * sa), Sy(E1.y) + px * sa + py * ca)));
          const hh = toL(Hd * 0.36, 0),
            ff = toL(-Hd * 0.62, 0),
            mm = toL(-Hd * 0.1, 0),
            ss = toL(-Hd * 0.1, Hd * 0.15);
          wrap = { hx: hh.x, hy: hh.y, fx: ff.x, fy: ff.y, w: Math.hypot(ss.x - mm.x, ss.y - mm.y) };
        }
        Object.assign(squidState, {
          on: true,
          reach: c.sqFx.reach,
          grab: c.sqFx.grab,
          flash: c.sqFx.flash,
          tx: lp.x,
          ty: lp.y,
          wrap,
          part: held ? 'back' : 'all'
        });
        if (held) this.heldDraw = { m: tg.getTransform(), sp: c.sp, Ld, phase: c.phase, wob: c.wob, st: { ...squidState, part: 'front' } };
        try {
          drawSpecies(tg, c.sp, Ld, c.phase, 1, c.wob);
        } finally {
          squidState.on = false;
          squidState.wrap = null;
          squidState.part = 'all';
        }
      } else if (A3) {
        tg.scale(1 / a3S, 1 / a3S);
        A3D.frameBlit(tg, A3);
      } else
        this.drawCached(
          tg,
          c.sp,
          Ld,
          c.phase,
          c.wob,
          isLive || this.litAt(S(c.x), Sy(c.y)) > 0.3 ? null : this.veilFor(c.y)
        ); /* (7.14.0, owner) in a lamp's light an animal shows its own colours (a deep red animal is red only there); out of it the water's veil lies over it */
      tg.restore();
      if (!A3 && Ld >= 6 && (Ld > 150 || CACHE_SKIP.has(shape))) {
        const sx = S(c.x),
          sy = Sy(c.y),
          rr = Ld * 1.4;
        rbox[0] = Math.min(rbox[0], sx - rr);
        rbox[1] = Math.min(rbox[1], sy - rr);
        rbox[2] = Math.max(rbox[2], sx + rr);
        rbox[3] = Math.max(rbox[3], sy + rr);
      }
      // a research tag trailing from a tagged animal
      if (c.tagged) {
        const tx = S(c.x) + (c.dir > 0 ? -1 : 1) * Ld * 0.05,
          ty = Sy(c.y) - Ld * 0.08;
        ctx.strokeStyle = '#e8b02a';
        ctx.lineWidth = Math.max(1, ppm * 0.03);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(tx - c.dir * Ld * 0.08, ty - Ld * 0.06 + Math.sin(t * 8 + c.wob) * Ld * 0.02, tx - c.dir * Ld * 0.16, ty - Ld * 0.03);
        ctx.stroke();
        ctx.lineCap = 'butt';
      }
      // (7.9.18) the organs, pinpricks in their places
      if (glowOf(c)) emitOrgans(orgPts, c, S(c.x), Sy(c.y), Ld, c.sp.v.hab === 'drift' ? 0 : tilt, t);
    }
    // the small fish, batched: their colours mixed with the water's, as the veil would have done
    const bv = this.veilFor(cam.y);
    const vmix = (hex) => rgbStr(mixRgb(hexToRgb(hex), bv.col, bv.a));
    for (const fb of flatB.values()) {
      ctx.fillStyle = vmix(fb.sp.v.c[0]);
      ctx.fill(fb.path);
    }
    for (const bt of batches.values()) {
      ctx.fillStyle = vmix(bt.sp.v.c[0]);
      ctx.fill(bt.back);
      ctx.fillStyle = vmix(bt.sp.v.c[1]);
      ctx.fill(bt.belly);
      if (bt.nf) {
        ctx.fillStyle = 'rgba(235,245,250,0.7)';
        ctx.fill(bt.flash);
      }
      ctx.fillStyle = vmix('#0a0a0a');
      ctx.fill(bt.eyes);
    }
    ctx.setTransform(baseM);
    if (F.fl) {
      F.fl.setTransform(baseM);
      this.layerEnd(ctx, g, F.fl, null);
    } // (2.3.2: no rim-and-belly shading on the animals: it popped in and out around whatever was drawn live)
    // (7.6.88, owner) the tutorial's tap cue lives in the sea: the diver's own glove (assets/ui/tap_glove.png, baked by
    // tools/tap_glove.py) comes up out of the dark below the fish on the side away from the diver, its fingertip stopping at
    // the fish's edge (never over it), and taps twice, then rests; each touch sends a soft ring out through the water. Drawn
    // here, with the animals, so the lamp's light and the depth's dark fall on it and the snow, kelp and veil pass in front
    if (g.tutFocus && g.tutFocus.kind === 'observe' && g.tutFocus.fish && !g.tutFocus.fish.dead && this.tapGloveReady())
      this.drawTapGlove(ctx, g, S, Sy, ppm);
    // ---- pickups + lanterns (over the veiled layer, so nothing valuable hides behind the coral) ----
    for (const p of g.world.pickups)
      if (!p.taken && inView(p.x, p.y)) {
        if (p.rot === undefined) p.rot = p.y > g.world.floorAt(p.x) - 0.6 ? seabedPose(g.world, p.x, 0.25, true).rot : 0; // lying on the slope
        this.drawPickup(ctx, p, S(p.x), Sy(p.y), ppm, t);
        // (10.20.1, owner) the one in reach shows it by itself: its own picture laid over it again as light, rising and settling
        if (
          g.tapMarks &&
          g.tapMarks.some((m) => m.what === 'pickup' && Math.abs((m.w[0] + m.w[2]) / 2 - p.x) < 0.02 && Math.abs((m.w[1] + m.w[3]) / 2 - p.y) < 0.02)
        ) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.22 + 0.2 * (0.5 + 0.5 * Math.sin(g.time * 3));
          this.drawPickup(ctx, p, S(p.x), Sy(p.y), ppm, t);
          ctx.restore();
        }
      }
    for (const l of g.world.lanterns) if (inView(l.x, l.y, 14)) this.drawLanternBody(ctx, l, S, Sy, ppm, t);
    // traps on their lines: a buoy at the surface, a line (a thin string for the small traps, a thick
    // rope for the big ones) sagging with the current down to the box, the box with what's inside it,
    // and the bait's scent drifting away downstream
    this.trapLabels = [];
    const night = g.day && g.day.light < 0.3;
    // (7.6.23, owner) the shipyard barge off the Margaret's bow, riding the swell. (10.0.2, owner: "the feel should
    // basically be Dave's Haul") one baked solid (tools/bake_yard.py, barge_draw.js): the day's picture, and the night's
    // (the same solid under its three bone work lamps) faded in over it as the Margaret is dimmed, by the same measure
    // (the light map darkens only below the surface); it was two flat paintings switched at one moment of the dusk
    {
      const bx = yardX();
      this.yardLamps = null;
      if (bx > x0 - 12 && bx < x1 + 12) {
        const B = BARGE,
          kp = this.steadyPpm(ppm),
          pic = bargePicture(false, kp),
          sc = ppm / Math.max(12, Math.round(kp * 4) / 4),
          bob = Math.sin(t * 0.9) * 0.05,
          roll = Math.sin(t * 0.7 + 1) * 0.008;
        const nk = Math.min(1, Math.max(0, (1 - (0.22 + 0.78 * Math.sqrt(g.dayEff ?? (g.day ? g.day.light : 1)))) / 0.62)),
          picN = nk > 0.01 ? bargePicture(true, kp) : null;
        if (pic) {
          const lay = (x) => {
            x.drawImage(pic, B.X0 * ppm, -B.WL * ppm, pic.width * sc, pic.height * sc);
            if (picN) {
              const a0 = x.globalAlpha;
              x.globalAlpha = a0 * nk;
              x.drawImage(picN, B.X0 * ppm, -B.WL * ppm, picN.width * sc, picN.height * sc);
              x.globalAlpha = a0;
            }
          };
          {
            /* (7.34.1, owner) always at its exact place: snapped to whole pixels whenever the camera stood still, it jumped half a pixel as the camera started and stopped, and its slow bob moved in one-pixel steps */ ctx.save();
            ctx.translate(S(bx), Sy(bob));
            ctx.rotate(roll);
            this.yardM = ctx.getTransform();
            lay(ctx);
            /* (7.6.64) scaled from the held picture while the camera zooms */ ctx.restore();
          }
          /* (9.13.5; 10.0.1) the barge's hull below the waterline seen through the water, as the Margaret's */ this.hullVeil(
            ctx,
            S,
            Sy,
            surfY,
            bx - 6.8,
            bx + 6.8,
            2.4,
            this.yardM,
            lay
          );
          if (picN)
            this.yardLamps = B.lamps.map(([lx, ly]) => [S(bx + lx), Sy(bob - ly), nk]); /* (10.0.2) each lamp's glass, for its bloom after the dark */
        }
        this.yardHit =
          null; /* (9.9.0, owner: "we shouldn't have the sub displayed in the water") no sub on the winch line: the barge itself opens the sub page */
      }
    }
    if (this.yardFolk) {
      this.yardFolk();
      this.yardFolk = null;
    } /* (10.0.2) June on the yard's deck, over the barge's picture (origins.js) */
    // (8.11.0, owner: "literally just move that buoy to where the limit is") one buoy only: the Margaret's own B-01, which
    // stands at the marker line of whatever west the story has not opened yet, and back at the mooring once it all is.
    // The other sail buoys went with sailing (travel points are living light on the water, js/travel.js)
    {
      const home = SAIL.find((q) => q.id === 'home'),
        bx = g.westX != null ? g.westX : home.x,
        pt = { ...home, x: bx };
      if (bx > x0 - 6 && bx < x1 + 6 && y0 < 4 + 400) drawSailBuoy(ctx, S, Sy, ppm, t, pt, surfY, g.world.floorAt(bx), y1, night);
    }
    for (const tr of g.traps || []) {
      if (tr.x < x0 - 10 || tr.x > x1 + 10) continue;
      const T = TRAPS[tr.type],
        by = surfY(tr.x);
      const bx = S(tr.x),
        bsy = Sy(by),
        ty = Sy(tr.y);
      const drift = Math.sin(t * 0.25 + tr.sway) * Math.min(tr.y * 0.05, 5) + Math.min(tr.y * 0.03, 4); // the current bows the line
      const tx = S(tr.x + (tr.state === 'set' && !tr.onBottom ? drift * 0.25 : 0)),
        swing = Math.sin(t * 0.7 + tr.sway) * (tr.state === 'hauling' ? 0.12 : 0.03);
      // the line first (behind the box)
      const thick = T.line === 'rope' ? 0.06 : T.line === 'line' ? 0.025 : 0.012;
      ctx.strokeStyle = T.line === 'rope' ? 'rgba(120,95,60,0.95)' : T.line === 'line' ? 'rgba(200,190,150,0.8)' : 'rgba(220,215,190,0.7)';
      ctx.lineWidth = Math.max(1, ppm * thick);
      ctx.lineCap = 'round';
      const topY = ty - T.size[1] * ppm * 1.3,
        cx = (bx + tx) / 2 + drift * ppm,
        cy = (bsy + topY) / 2;
      ctx.beginPath();
      ctx.moveTo(bx, bsy);
      ctx.quadraticCurveTo(cx, cy, tx, topY);
      ctx.stroke();
      if (T.line === 'rope') {
        // the lay of a braided rope: a darker twist along it
        ctx.strokeStyle = 'rgba(60,45,25,0.6)';
        ctx.lineWidth = Math.max(1, ppm * 0.02);
        ctx.setLineDash([ppm * 0.08, ppm * 0.1]);
        ctx.beginPath();
        ctx.moveTo(bx, bsy);
        ctx.quadraticCurveTo(cx, cy, tx, topY);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.lineCap = 'butt';
      // the box itself, swaying on its line (still when it rests on the bottom)
      if (inView(tr.x, tr.y, 4)) {
        const inside = tr.catch.map((c, i) => ({ sp: SPECIES_BY_ID[c.id], len: c.len, dead: c.cond <= 0.05, seed: i * 1.7 }));
        ctx.save();
        ctx.translate(tx, ty);
        if (!tr.onBottom || tr.state !== 'set') ctx.rotate(swing);
        const r = drawBoxTrap(ctx, ppm, tr.type, t, inside, (c2, sp, L, ph) => this.drawCached(c2, sp, L, ph, 0));
        ctx.restore();
        if (r.glow) glowPts.push([tx + r.glow[0], ty + r.glow[1], '#9affd8', ppm * 1.0, 1.1]);
        // the bait's scent: a faint trail of particles drifting off with the current
        if (tr.state === 'set' && tr.age < 420) {
          ctx.fillStyle = 'rgba(210,200,170,0.22)';
          for (let k = 0; k < 10; k++) {
            const q = (t * 0.08 + k / 10 + tr.sway) % 1,
              sx = tx + q * ppm * 9,
              sy = ty - T.size[1] * ppm * 0.5 + Math.sin(q * 7 + k) * ppm * 0.6 * q;
            ctx.globalAlpha = 1 - q;
            ctx.beginPath();
            ctx.arc(sx, sy, Math.max(1, ppm * (0.03 + q * 0.05)), 0, TAU);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }
      // the buoy riding the waves, and its label
      if (bsy > -60 && bsy < this.H + 60) {
        ctx.save();
        ctx.translate(bx, bsy);
        ctx.rotate(Math.sin(t * 1.3 + tr.sway) * 0.12);
        const lamp = drawTrapBuoy(ctx, ppm, t, !!T.winch, night);
        ctx.restore();
        if (lamp) glowPts.push([bx + lamp[0], bsy + lamp[1], '#fff2b0', ppm * 0.8, 1.5]);
        const n = tr.catch.length,
          S0 = g.profile && (g.profile.trapSets || []).find((q) => q.id === tr.id),
          left = S0 ? Math.max(0, TRAPS[S0.type].dur - (Date.now() - S0.at) / 1000) : 0; // (7.3.0) real time
        this.trapLabels.push([
          bx,
          bsy - ppm * (T.winch ? 2.4 : 1.5),
          tr.state === 'lowering'
            ? `going down, ${Math.round(tr.y)} m`
            : tr.state === 'hauling'
              ? `coming up · ${Math.round(tr.y)} m`
              : `${n} inside, ${left > 0 ? (left >= 3600 ? `${Math.floor(left / 3600)} h ${String(Math.floor((left % 3600) / 60)).padStart(2, '0')} min` : `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`) : 'done'}`
        ]);
      }
    }
  },

  // Full-detail creatures are expensive to draw (gradients, scales, fins), so each species' swim
  // cycle is rendered once per size into a strip of animation frames and replayed. Same detail,
  // a fraction of the cost. Long or very large animals are still drawn live.
  // A cached sprite's size: bucketed on the full-quality scale, so the adaptive quality stepping up or
  // down never throws the cache away (a smaller canvas just draws the same sprite smaller).
  spriteKey(sp, Ld) {
    const Lf = Ld / (this.quality || 1),
      bucket = Math.round(Math.log(Lf) / Math.log(1.4)); // coarse: one set of frames serves a species' big and small individuals
    return { Lf, key: sp.id + ':' + bucket, bl: Math.pow(1.4, bucket) };
  },

  drawCached(ctx, sp, Ld, phase, wob, veil = null) {
    const shape = sp.v.s;
    if (Ld > 150 || Ld < 6 || CACHE_SKIP.has(shape)) return drawSpecies(ctx, sp, Ld, phase, 1, wob);
    const cache = this.spriteCache || (this.spriteCache = new Map());
    const { key, bl } = this.spriteKey(sp, Ld);
    let e = cache.get(key);
    if (!e) {
      const box = Math.ceil(bl * 2.4);
      e = { box, bl, frames: new Array(SPRITE_FRAMES), glows: new Array(SPRITE_FRAMES), seen: this.frameNo };
      cache.set(key, e);
      if (cache.size > (this.phone ? 360 : 900)) cache.delete(cache.keys().next().value); // keep memory bounded (a phone tighter)
    } else if (e.seen !== this.frameNo) {
      e.seen = this.frameNo;
      cache.delete(key);
      cache.set(key, e);
    } // (5.4) used: to the back of the queue, so what is on screen is the last to go
    let f = Math.floor(((((phase % SPRITE_PERIOD) + SPRITE_PERIOD) % SPRITE_PERIOD) / SPRITE_PERIOD) * SPRITE_FRAMES) % SPRITE_FRAMES;
    if (!e.frames[f]) {
      // not built yet: show the nearest frame that is, and let the warm-up queue fill the gap
      // instead of stalling this frame
      for (let d = 1; d < SPRITE_FRAMES / 2 && !e.frames[f]; d++) {
        if (e.frames[(f + d) % SPRITE_FRAMES]) f = (f + d) % SPRITE_FRAMES;
        else if (e.frames[(f - d + SPRITE_FRAMES) % SPRITE_FRAMES]) f = (f - d + SPRITE_FRAMES) % SPRITE_FRAMES;
      }
    }
    if (!e.frames[f]) this.buildFrame(e, sp, f);
    const k = Ld / e.bl;
    ctx.drawImage(veil ? this.veiled(e, f, veil) : e.frames[f], (-e.box / 2) * k, (-e.box / 2) * k, e.box * k, e.box * k);
    const gl = e.glows[f];
    return gl ? gl.map(([gx, gy, sz]) => [gx * k, gy * k, sz]) : null;
  },

  // Seabed life (corals, anemones, sponges, seagrass, crabs...) never goes anywhere, so each kind is
  // drawn once per size into a picture and reused; soft things sway by bending the picture gently.
  // which statics can be baked: still, unlit by their own light, ordinary, and in the lit shallows
  staticBakeable(s) {
    return (
      !s.sp.v.glow && !SWAY.has(s.sp.v.s) && s.y < 160 && (this.noA3D || NO_A3D || !A3D.painted(s.sp) || FLOOR_OLD.has(s.sp.v.s))
    ); /* (7.28.1) a painted kind is drawn by the new renderer, not baked into the floor's chunks as its old drawing */
  },

  drawStaticChunks(g, ctx, S, Sy, ppm, x0, x1, y0, y1) {
    const CH = 16,
      W = g.world,
      ver = W.staticsVer || 0;
    const ppmB = ppm / (this.quality || 1); // baked at the full-quality scale: the adaptive quality never forces a rebake
    if (!this.sChunks || this.sChunksWorld !== W || this.sChunksVer !== ver) {
      // which statics belong to which stretch (made again when one is taken or planted)
      const m = new Map();
      for (const s of (W.decor || []).concat(W.statics))
        if (this.staticBakeable(s)) {
          const k = Math.floor(s.x / CH);
          if (!m.has(k)) m.set(k, []);
          m.get(k).push(s);
        }
      const old = this.sChunks;
      this.sChunks = new Map([...m].map(([k, list]) => [k, { list, set: new Set(list), c: null, ppm: 0 }]));
      if (old)
        for (const v of old.values())
          if (v.c) {
            v.c.width = v.c.height = 0;
          }
      this.sChunksWorld = W;
      this.sChunksVer = ver;
      this.sBakedSet = null;
    }
    const baked = this.sBakedSet || (this.sBakedSet = new Set([...this.sChunks.values()].flatMap((ch) => ch.list)));
    for (let k = Math.floor((x0 - 3) / CH); k <= Math.floor((x1 + 3) / CH); k++) {
      const ch = this.sChunks.get(k);
      if (!ch) continue;
      if (!ch.c || Math.abs(ppmB / ch.ppm - 1) > 0.12) {
        // bake: every still static of this stretch, at today's scale, tinted for its depth
        let ya = 1e9,
          yb = -1e9;
        for (const s of ch.list) {
          const L = Math.max(0.18, s.sp.len) * s.scale;
          ya = Math.min(ya, s.y - L * 2);
          yb = Math.max(yb, s.y + L * 0.6);
        }
        const bx0 = k * CH - 3,
          bx1 = (k + 1) * CH + 3;
        ch.x0 = bx0;
        ch.y0 = ya;
        ch.ppm = ppmB;
        const cw = Math.ceil((bx1 - bx0) * ppmB),
          chh = Math.max(4, Math.ceil((yb - ya) * ppmB));
        if (cw * chh > 6e6) {
          ch.c = null;
          ch.skip = true;
          continue;
        } // absurdly zoomed: draw them live instead
        ch.skip = false;
        ch.c = ch.c || document.createElement('canvas');
        ch.c.width = cw;
        ch.c.height = chh;
        const cx = ch.c.getContext('2d');
        for (const s of ch.list) {
          const L = Math.max(0.18, s.sp.len) * s.scale * ppmB;
          const pose = staticPose(W, s);
          cx.save();
          cx.translate((s.x - bx0) * ppmB, (s.y - ya + pose.sink) * ppmB);
          cx.rotate(pose.rot);
          cx.scale(s.flip, 1);
          this.drawStatic(cx, s, L, 0, this.veilFor(s.y));
          cx.restore();
        }
        ch.w = cw;
        ch.h = chh;
      }
      if (ch.skip || !ch.c) {
        for (const s of ch.list) baked.delete(s);
        continue;
      }
      const sc = ppm / ch.ppm;
      ctx.drawImage(ch.c, S(ch.x0), Sy(ch.y0), ch.w * sc, ch.h * sc);
    }
    return baked;
  },

  drawStatic(ctx, s, L, t, veil) {
    const sp = s.sp,
      cache = this.staticCache || (this.staticCache = new Map());
    const bucket = Math.round(Math.log(Math.max(4, L)) / Math.log(1.15)),
      bl = Math.pow(1.15, bucket),
      key = sp.id + ':' + bucket + ':' + veil.band;
    let e = cache.get(key);
    // (7.28.1) Life fixed to the floor (crabs, stars, shells, urchins, slugs, resting octopuses...) was still its old drawing
    // in the sea: only the swimmers went through the new renderer. A painted kind is now drawn once by that renderer (its
    // resting pose), stood on the same line of the floor as its old drawing stood, veiled by its depth, and kept.
    // (7.31.0) A floor animal that moves (js/floorlife.js) names its sequence and its time in it (s.seq, s.seqT): each
    // frame of the sequence is its own kept picture, made once; until a frame is made the last one shown stands in.
    const sq0 = s.seq || (sp.v.s === 'octopus' ? 'sit' : 'rest'),
      SI = A3D.seqOf(sp, sq0),
      fr = SI ? (SI.once ? Math.min(SI.n - 1, Math.floor((s.seqT || 0) * SI.fps)) : Math.floor((s.seqT || 0) * SI.fps) % SI.n) : 0;
    const pk = 'p' + key + (SI ? ':' + sq0 + fr : ''),
      pOn = !this.noA3D && !NO_A3D && A3D.painted(sp) && !FLOOR_OLD.has(sp.v.s);
    if (pOn)
      e =
        cache.get(pk) ||
        (s._e && s._e.bl === bl && s._e.band === veil.band ? s._e : null) ||
        null; /* the painted picture first: the old one may have stood in while this one was made */
    if (pOn && !cache.has(pk) && A3D.settled(sp, (this._stB || 0) < 1) && (this._stB || 0) < 1) {
      const prev = e;
      e = null;
      if (!e && bl <= 420) {
        const bw = Math.ceil(bl * 2.6),
          bh = Math.ceil(bl * 2.6);
        const foot = (cv, w, h) => {
          const d = cv.getContext('2d').getImageData(0, 0, w, h).data;
          for (let y = h - 1; y >= 0; y--) for (let x = 0, i = y * w * 4 + 3; x < w; x++, i += 4) if (d[i] > 90) return y + 1;
          return -1;
        };
        const c = document.createElement('canvas');
        c.width = bw;
        c.height = bh;
        const x = c.getContext('2d');
        x.translate(bw / 2, bh / 2);
        const seq = sq0,
          feet = this.staticFeet || (this.staticFeet = new Map()),
          fk = 'p' + key;
        if (
          A3D.draw(x, sp, bl, {
            face: 1,
            side: 1,
            phase: s.phase || 0,
            vit: 1,
            still: 1,
            lie: 0.78 /* (7.32.2) a flatfish on the floor shows a little of its back: quite flat it was a sliver, tilted further (7.32.1) it stood on its edge */,
            time: 0,
            seed: 0,
            seq,
            seqT: SI ? (fr + 0.5) / SI.fps : 0.1,
            sea: true,
            water: veil.col.map((v) => v / 255),
            haze: 0,
            rim: 0.12 /* little of the water's colour at its edges: thin parts (tentacles, feelers) went blue */,
            caus: 0,
            lamp: null
          })
        ) {
          let fy = feet.get(fk);
          if (fy === undefined) {
            fy = foot(c, bw, bh);
            feet.set(fk, fy);
            if (feet.size > 600) feet.delete(feet.keys().next().value);
          }
          /* one foot line for all of a kind's frames: measured on each, the animal bobbed as it walked */ x.setTransform(1, 0, 0, 1, 0, 0);
          x.globalCompositeOperation = 'source-atop';
          x.fillStyle = rgbStr(veil.col, veil.a);
          x.fillRect(0, 0, bw, bh);
          e = {
            c,
            bw,
            bh,
            oy: (fy < 0 ? bh / 2 : fy) - bl * 0.03 /* its foot a little into the sand */,
            bl,
            lay: LAID.has(sp.v.s) ? 0.42 : 1,
            glow: sp.v.glow ? [] : null,
            band: veil.band
          };
          this._stB = (this._stB || 0) + 1;
          cache.set(pk, e);
          cache.delete(key);
          if (cache.size > 1400) cache.delete(cache.keys().next().value);
        }
      }
      if (!e) e = prev;
    }
    if (pOn && e && e.band !== undefined) s._e = e;
    if (!e) e = cache.get(key);
    if (!e) {
      const bw = Math.ceil(bl * 2.4),
        bh = Math.ceil(bl * 2.4),
        oy = Math.ceil(bh * 0.82);
      const c = document.createElement('canvas');
      c.width = bw;
      c.height = bh;
      const x = c.getContext('2d');
      x.translate(bw / 2, oy);
      const glow = drawSpecies(x, sp, bl, 1.3, 0.3, 0);
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalCompositeOperation = 'source-atop';
      x.fillStyle = rgbStr(veil.col, veil.a);
      x.fillRect(0, 0, bw, bh);
      e = { c, bw, bh, oy, bl, glow };
      cache.set(key, e);
      if (cache.size > 500) cache.delete(cache.keys().next().value);
    }
    const k = L / e.bl;
    if (SWAY.has(sp.v.s)) ctx.transform(1, 0, Math.sin(t * 0.8 + s.phase) * 0.07, 1, 0, 0); // the top leans with the swell
    if (s.tuck) ctx.scale(1, 1 - 0.2 * s.tuck); /* (7.31.0) a snail drawn down into its shell */
    if (e.lay && e.lay < 1) {
      ctx.translate(0, -bl * 0.02 * k);
      ctx.scale(1, e.lay);
    } /* (7.28.1) painted from above: laid on the floor, seen at a low angle */
    ctx.drawImage(e.c, (-e.bw / 2) * k, -e.oy * k, e.bw * k, e.bh * k);
    return e.glow ? e.glow.map(([gx, gy, sz]) => [gx * k, gy * k, sz]) : null;
  },

  // The water between the eye and an animal at depth d: its colour and how thick it is. Quantised
  // into bands (finer near the surface), so each stored picture is tinted once per band.
  veilFor(d) {
    const band = d <= 0 ? 0 : Math.round(Math.log2(1 + d / 4) * 3);
    const cache = this.veilCache || (this.veilCache = []);
    if (!cache[band]) {
      const dd = band === 0 ? 0 : 4 * (Math.pow(2, band / 3) - 1);
      cache[band] = { band, col: mixRgb(sampleTable(WATER_ALBEDO, dd), [150, 190, 200], 0.15), a: dd <= 0 ? 0 : 0.1 + 0.24 * smoothstep(0, 90, dd) };
    }
    return cache[band];
  },

  veiled(e, f, veil) {
    if (!veil.a) return e.frames[f];
    const v = e.veil || (e.veil = {});
    let arr = v[veil.band];
    if (!arr) {
      arr = v[veil.band] = new Array(SPRITE_FRAMES);
      const ks = Object.keys(v);
      if (ks.length > 2) delete v[ks[0] === String(veil.band) ? ks[1] : ks[0]];
    } // keep the last two bands
    if (!arr[f]) {
      const c = document.createElement('canvas');
      c.width = c.height = e.box;
      const x = c.getContext('2d');
      x.drawImage(e.frames[f], 0, 0);
      x.globalCompositeOperation = 'source-atop';
      x.fillStyle = rgbStr(veil.col, veil.a);
      x.fillRect(0, 0, e.box, e.box);
      arr[f] = c;
    }
    return arr[f];
  },

  // One animation frame of a species, drawn once and kept.
  buildFrame(e, sp, f) {
    const c = document.createElement('canvas');
    c.width = c.height = e.box;
    const x = c.getContext('2d');
    x.translate(e.box / 2, e.box / 2);
    e.glows[f] = drawSpecies(x, sp, e.bl, (f / SPRITE_FRAMES) * SPRITE_PERIOD, 1, 0);
    // (5.4) the rim-light masks and the belly shade built here were no longer drawn (2.3.2): ~25 MB of canvases and
    // several passes per frame for nothing, gone
    e.frames[f] = c;
  },

  // Build creature animation frames ahead of time, a little each frame: first every species on
  // screen, then every swimmer that lives within ~150 m of the camera's depth, at today's scale.
  warmSprites(g, budgetMs, onlyLiving = false) {
    const t0 = performance.now(),
      ppm = this.cam.ppm;
    if (!ppm) return false;
    if (budgetMs < 3 && (this.warmTick = (this.warmTick || 0) + 1) % 3) return false; // frames running slow: build only every third frame
    const cache = this.spriteCache || (this.spriteCache = new Map());
    const wanted = [];
    for (const c of g.fauna.list) wanted.push([c.sp, fishDrawLen(c.len) * ppm]);
    if (!this.nearSpecies || Math.abs(this.nearDepth - this.cam.y) > 25) {
      const d = this.cam.y;
      this.nearSpecies = SPECIES.filter((sp) => sp.v.hab !== 'plant' && sp.v.hab !== 'floor' && sp.dmin <= d + 60 && sp.dmax >= d - 40);
      this.nearDepth = d;
      this.nearPpm = Math.round(ppm);
    }
    // the look-ahead only when frames are quick
    if (budgetMs >= 3 && !onlyLiving) for (const sp of this.nearSpecies) wanted.push([sp, fishDrawLen(sp.len) * ppm]);
    for (const [sp, Ld] of wanted) {
      if (
        Ld > 150 ||
        Ld < 6 ||
        CACHE_SKIP.has(sp.v.s) ||
        (SIMPLE_SMALL && Ld < 20 && (sp.v.s === 'fish' || sp.v.s === 'shrimp' || sp.v.s === 'hatchet'))
      )
        continue;
      const { key, bl } = this.spriteKey(sp, Ld);
      let e = cache.get(key);
      if (!e) {
        const box = Math.ceil(bl * 2.4);
        e = { box, bl, frames: new Array(SPRITE_FRAMES), glows: new Array(SPRITE_FRAMES), seen: this.frameNo };
        cache.set(key, e);
        if (cache.size > (this.phone ? 360 : 900)) cache.delete(cache.keys().next().value);
      } // (5.4) the same bound as drawCached
      for (let f = 0; f < SPRITE_FRAMES; f++) {
        if (e.frames[f]) continue;
        this.buildFrame(e, sp, f);
        if (performance.now() - t0 > budgetMs) return false;
      }
    }
    return true;
  },

  // a kelp blade, 128 px long along +x from its base, centred on y = 0 of a 64 px tall picture;
  // v: how far it droops (0 straight .. 2 most); the near layer is a little brighter
  // (7.0.13) a giant-kelp blade, painted at four times its size and drawn down to 128 x 64: a frilled, ruffled edge, the
  // blade shaded across its width (lit along the upper edge, darker below), the corrugated surface of real giant kelp in
  // fine wrinkles across it, a darker midrib, light showing through toward the thin tip, the tip worn ragged
  // (7.0.14) the blades are real pictures now (assets/kelp, tools/kelp_kit.py): smooth, broad detail only, so nothing in
  // them crawls or shimmers as the camera moves; the painted canvas below is used only until a picture has loaded
  // (7.4.0, owner) a blade's picture pre-shrunk by halves (128, 64, 32 px wide), each made with smoothing: drawn from the
  // full 256 px picture at 25-100 px, its fine veins shimmered and swam as the camera moved (it read as a wavy, rainbow
  // distortion). Each blade is drawn from the copy nearest its size on screen
  bladeMip(spr, px) {
    if (!spr || !(spr.width || spr.naturalWidth) || spr.complete === false) return spr;
    const M = this.bladeMips || (this.bladeMips = new Map());
    let L = M.get(spr);
    if (!L) {
      L = [spr];
      let src = spr,
        w = spr.naturalWidth || spr.width,
        h = spr.naturalHeight || spr.height;
      while (w > 40) {
        w = Math.round(w / 2);
        h = Math.max(2, Math.round(h / 2));
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const x = c.getContext('2d');
        x.imageSmoothingEnabled = true;
        x.imageSmoothingQuality = 'high';
        x.drawImage(src, 0, 0, w, h);
        L.push(c);
        src = c;
      }
      M.set(spr, L);
    }
    let pick = L[0];
    for (const c of L) if ((c.width || 0) >= px * 1.15) pick = c;
    return pick;
  },

  bladeSprite(layer, v) {
    const key = layer * 3 + v,
      arr = this.bladeSprites || (this.bladeSprites = []);
    if (arr[key]) return arr[key];
    {
      const P = this.bladePngs || (this.bladePngs = []);
      if (!P[key]) {
        const im = new Image();
        im.src = `assets/kelp/blade_${layer}_${v}.png`;
        im.onload = () => {
          arr[key] = im;
        };
        P[key] = im;
      }
    }
    if (this.bladeFallback && this.bladeFallback[key]) return this.bladeFallback[key];
    const Z = 4,
      c = document.createElement('canvas');
    c.width = 128 * Z;
    c.height = 64 * Z;
    const x = c.getContext('2d'),
      dark = layer === 1 ? 0.75 : 1,
      droop = [0.05, 0.3, 0.55][v] * 128;
    x.scale(Z, Z);
    let sd = 31 + key;
    const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const P = (q, e) => [128 * q, 32 + droop * q * q + e + q * q * 128 * 0.08];
    const col = (rr, gg, bb, a) => `rgba(${(rr * dark) | 0},${(gg * dark) | 0},${(bb * dark) | 0},${a})`;
    const left = [],
      right = [];
    for (let j = 0; j <= 60; j++) {
      const q = j / 60,
        w0 = 9 * Math.sin(Math.PI * Math.pow(q, 0.6)) * (1 + 0.15 * Math.sin(q * 13)),
        fr = q > 0.12 ? (0.55 + 0.45 * Math.sin(q * 70 + 1)) * 0.9 * Math.min(1, q * 3) : 0; // the frill
      const wl = w0 + fr - (q > 0.9 && r() < 0.5 ? r() * 3 : 0),
        wr = w0 + fr * 0.8 - (q > 0.9 && r() < 0.5 ? r() * 3 : 0);
      left.push(P(q, wl));
      right.push(P(q, -wr));
    }
    const blade = new Path2D();
    blade.moveTo(left[0][0], left[0][1]);
    for (const p of left) blade.lineTo(p[0], p[1]);
    for (let j = right.length - 1; j >= 0; j--) blade.lineTo(right[j][0], right[j][1]);
    blade.closePath();
    x.fillStyle = col(118, 92, 32, 0.82);
    x.fill(blade);
    x.save();
    x.clip(blade);
    for (let j = 0; j < 40; j++) {
      const q = j / 40,
        [cx, cy] = P(q, 0),
        g = x.createLinearGradient(cx, cy - 10, cx, cy + 10); // across its width: lit above, shaded below
      g.addColorStop(0, col(176, 150, 74, 0.55));
      g.addColorStop(0.45, col(130, 102, 38, 0));
      g.addColorStop(1, col(40, 30, 10, 0.5));
      x.fillStyle = g;
      x.fillRect(cx - 2, cy - 14, 128 / 40 + 3, 28);
    }
    // (7.0.14) no fine wrinkles: they crawled as the camera moved

    {
      const tg = x.createLinearGradient(0, 0, 128, 0);
      tg.addColorStop(0, col(40, 30, 10, 0.35));
      tg.addColorStop(0.35, 'rgba(0,0,0,0)');
      tg.addColorStop(0.8, col(210, 190, 110, 0.18));
      tg.addColorStop(1, col(220, 200, 120, 0.28));
      x.fillStyle = tg;
      x.fillRect(0, 0, 128, 64);
    } // dark at its root, light through the thin tip
    x.restore();
    x.strokeStyle = col(60, 44, 14, 0.4);
    x.lineWidth = 0.5;
    x.stroke(blade); // its edge
    const m0 = P(0.03, 0),
      m1 = P(0.55, 0),
      m2 = P(0.93, 0);
    x.strokeStyle = col(62, 46, 16, 0.6);
    x.lineWidth = 1.3;
    x.beginPath();
    x.moveTo(m0[0], m0[1]);
    x.quadraticCurveTo(m1[0], m1[1], m2[0], m2[1]);
    x.stroke(); // the midrib
    x.strokeStyle = col(200, 178, 104, 0.3);
    x.lineWidth = 0.5;
    x.beginPath();
    x.moveTo(m0[0], m0[1] - 0.8);
    x.quadraticCurveTo(m1[0], m1[1] - 0.8, m2[0], m2[1] - 0.8);
    x.stroke(); // lit along its top
    (this.bladeFallback || (this.bladeFallback = []))[key] = c;
    return c;
  },

  drawKelp(g, S, Sy, ppm, layer, x0, x1) {
    // Batched: every stalk of this layer goes into one path, every blade into another,
    // every bladder into a third - three draw calls for the whole forest.
    const ctx = this.ctx,
      t = g.time;
    const surf = g.surfY || (() => 0);
    const stalks = new Path2D(),
      bulbs = new Path2D(),
      blades = [];
    const len = 1.5 * ppm,
      wid = 0.26 * ppm,
      br = wid * 0.32;
    let any = false;
    for (let i = 0; i < g.world.kelp.length; i++) {
      const k = g.world.kelp[i];
      if ((i % 3 === 0 ? 1 : 0) !== layer) continue;
      if (k.x < x0 - 8 || k.x > x1 + 8) continue;
      const topY = k.base - k.h;
      if (k.base < this.cam.y - this.cam.h || topY > this.cam.y + this.cam.h) continue;
      any = true;
      const segs = Math.max(4, Math.floor(k.h / 2.4)); // (4.12.5: a blade every ~2.4 m, each a little longer: a fifth fewer draws in the forest)
      for (let s2 = 0; s2 <= segs; s2++) {
        const u = s2 / segs,
          hh = u * k.h;
        let y = k.base - hh;
        const sway =
          Math.sin(t * 0.55 + k.phase + hh * 0.12) * hh * 0.07 +
          Math.sin(t * 1.3 + hh * 0.3) * 0.15 * u +
          k.lean * hh +
          g.waveBoost * Math.sin(t * 2 + hh * 0.2) * u * 2;
        if (y < 0.4) y = 0.4 + surf(k.x + sway) * 0.4;
        const px = S(k.x + sway),
          py = Sy(y);
        if (s2 === 0) stalks.moveTo(px, py);
        else stalks.lineTo(px, py);
        if (s2 === 0) continue;
        // a giant-kelp blade: a gas bladder on the stipe, and from it a long, narrow, wavy blade
        // that angles up and then droops away with the current, its edges rippling
        const side = s2 % 2 ? 1 : -1,
          hsh = Math.abs(Math.sin(s2 * 12.9898 + k.phase * 78.233));
        const a = -Math.PI / 2 + side * (0.5 + hsh * 0.35 + Math.sin(t * 0.8 + s2 + k.phase) * 0.18);
        const ca = Math.cos(a),
          sa = Math.sin(a);
        const bl = len * (0.9 + hsh * 0.8),
          bw = wid * (0.55 + hsh * 0.35);
        const bx = px + ca * br * 1.4,
          by = py + sa * br * 1.4;
        bulbs.moveTo(bx + br, by);
        bulbs.ellipse(bx, by, br, br * 0.8, a, 0, TAU);
        // the blade: a stored picture (one of three droops), turned, stretched and flipped into place
        // (3.0.10) each blade keeps its own droop picture and side: picking them by time made blades snap between pictures; the sway of the angle
        // above carries the motion
        const droopK = side * (0.05 + Math.floor(hsh * 3) * 0.2);
        blades.push([bx, by, a, bl, bw, droopK, y]);
      }
      if (k.species === 119) {
        const u = 1,
          hh = k.h;
        const sway =
          Math.sin(t * 0.55 + k.phase + hh * 0.12) * hh * 0.07 +
          Math.sin(t * 1.3 + hh * 0.3) * 0.15 * u +
          k.lean * hh +
          g.waveBoost * Math.sin(t * 2 + hh * 0.2) * u * 2;
        const y = Math.max(0.4, k.base - hh);
        const px = S(k.x + sway),
          py = Sy(y);
        bulbs.moveTo(px + ppm * 0.18, py);
        bulbs.arc(px, py, ppm * 0.18, 0, TAU);
      }
    }
    if (!any) return;
    const dark = layer === 1 ? 0.86 : 1; // (7.2.6) lighter, as the blades
    ctx.strokeStyle =
      layer === 0 ? 'rgba(70,86,82,0.6)' /* (9.3.1) the back stand's stalks hazed toward the water */ : rgbStr([96 * dark, 80 * dark, 38 * dark]);
    ctx.lineWidth = Math.max(1, ppm * 0.07);
    ctx.stroke(stalks);
    // blades: thin and a little see-through, golden-brown, a darker midrib down each (stored pictures)
    const M = ctx.getTransform();
    const warm = []; // (7.2.6) the blades near the surface, for the sun through them
    for (const [bx, by, a2, bl, bw, dk, wy] of blades) {
      const flip = dk < 0 ? -1 : 1,
        v = Math.min(2, Math.floor(Math.abs(dk) / 0.2));
      const spr = this.bladeSprite(layer, v);
      const ca = Math.cos(a2),
        sa = Math.sin(a2),
        sx = bl / 128,
        sy = (bw / 9) * flip;
      // M x translate(bx,by) x rotate(a2) x scale(sx, sy)
      const a_ = ca * sx,
        b_ = sa * sx,
        c_ = -sa * sy,
        d_ = ca * sy;
      ctx.setTransform(
        M.a * a_ + M.c * b_,
        M.b * a_ + M.d * b_,
        M.a * c_ + M.c * d_,
        M.b * c_ + M.d * d_,
        M.a * bx + M.c * by + M.e,
        M.b * bx + M.d * by + M.f
      );
      const spm = this.bladeMip(spr, bl * Math.hypot(M.a, M.b));
      if (layer === 0) ctx.globalAlpha = 0.78;
      /* (9.3.1) the back stand a little into the water, so the near kelp stands out from it */ ctx.drawImage(spm, 0, -32, 128, 64);
      ctx.globalAlpha = 1;
      if (wy < 18) warm.push([ctx.getTransform(), spm, 1 - wy / 18]); // (9.3.1) the sun shows through the near blades a little deeper
    }
    // (7.2.6) near the surface the sun shows through them: the same blade laid over itself, added faintly (warm)
    if (warm.length && (g.day ? g.day.light : 1) > 0.2) {
      const op = ctx.globalCompositeOperation,
        ga = ctx.globalAlpha;
      ctx.globalCompositeOperation = 'lighter';
      const sun = (g.day ? g.day.light : 1) * (layer === 1 ? 0.34 : 0.12); // (9.3.1, owner's references) near blades lit from behind, olive-gold
      for (const [T, spr, k] of warm) {
        ctx.setTransform(T);
        ctx.globalAlpha = sun * k * k;
        ctx.drawImage(spr, 0, -32, 128, 64);
      }
      ctx.globalCompositeOperation = op;
      ctx.globalAlpha = ga;
    }
    ctx.setTransform(M);
    ctx.fillStyle = `rgba(${(156 * dark) | 0},${(134 * dark) | 0},${(62 * dark) | 0},${layer === 0 ? 0.6 : 0.85})`;
    ctx.fill(bulbs);
    ctx.strokeStyle = `rgba(${(50 * dark) | 0},${(40 * dark) | 0},${(14 * dark) | 0},0.6)`;
    ctx.lineWidth = Math.max(0.6, ppm * 0.02);
    ctx.stroke(bulbs); // (7.0.13) the floats' edges
  }
};
