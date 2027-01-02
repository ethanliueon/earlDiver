// (10.8.0) The renderer's light: the light map and what is drawn after the dark (a part of js/render.js, put back on
// the Renderer there; moved here by tools/move_methods.cjs). Lamps, glows, the thing's own light, beams cut at rock.
import { alongWorld } from './view.js';
import { makeGLLight } from './gl_light.js';
import { pointInPoly, clamp, sampleTable, smoothstep, rgbStr, lerp, TAU, mixRgb, hexToRgb } from './util.js';
import { STATION_TOP } from './station_draw.js';
import { CAVE, WORLD_W, AREA2, BOAT } from './world.js';
import { HAUL } from './haul.js';
import { TABLE } from './oldone.js';
import { drawDark } from './deepdanger.js';
import { LANTERN_RADIUS } from './entity.js';
import { drawDoorLiving } from './temple.js';
import { HG } from './hiero.js';
import { drawTunnelLiving, drawFacadeLiving } from './tunnel.js';
import { drawMysteryLiving } from './mysteries.js';
import { drawVoice } from './voice.js';
import { TRAVEL, drawTravelGlow } from './travel.js';
import { drawMonsterLights, drawMonsterRim, MONSTER_LEN, drawMonster } from './monster_draw.js';
import { ambientAt, BEAM_CALM, LIGHT_TINT, WATER_LIT, FEATHER, TORCH, hsl, BIO_BRIGHT, HUSH } from './render.js';
import { viewBottom, viewLeft, viewRight, viewTop } from './view.js';

export const light = {
  drawLight(g, F) {
    const { ctx, W, H, ppm, t, dayEff, S, Sy, surfY, horizon, glowPts } = F;
    // ================= LIGHTING =================
    // (3.0.26) a cap on the living lights a frame: those off screen dropped, and past 90 the small ones thinned
    // evenly (a swarm of firefly squid could put hundreds here, each drawn twice)
    {
      const W0 = this.W,
        H0 = this.H;
      let n = 0;
      for (const p of glowPts) if (p[0] > -80 && p[0] < W0 + 80 && p[1] > -80 && p[1] < H0 + 80) glowPts[n++] = p;
      glowPts.length = n;
      if (n > 90) {
        const keep = [],
          small = [];
        for (const p of glowPts) (p[3] > ppm * 0.9 ? keep : small).push(p);
        small.sort((a, b) => b[2] * b[3] - a[2] * a[3]);
        glowPts.length = 0;
        glowPts.push(...keep);
        for (let i = 0; i < small.length && glowPts.length < 90; i++)
          glowPts.push(
            small[i]
          ); /* (10.8.0, the sweep) past ninety the faintest go, so what is lost is what is least seen. They were thinned by their place in the list (every so-manyth), so which lights were missing changed with every animal that came or went. */
      }
    }
    if (!(this.skip && this.skip.light)) {
      this.buildLightmap(g, S, Sy, ppm, F.head, F.subLamps, glowPts, horizon, surfY);
      ctx.globalCompositeOperation = 'multiply';
      ctx.imageSmoothingEnabled = true;
      // (9.13.8) careful scaling on phones too: it is one picture stretched twice (5.3.2 found 'high' slow in Safari for big pictures)
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(this.lightPic || this.lc, 0, 0, W, H);
      {
        const lc = this.lightPic || this.lc,
          m = 32;
        ctx.drawImage(lc, 0, 0, 1, lc.height, -m, 0, m, H);
        ctx.drawImage(lc, lc.width - 1, 0, 1, lc.height, W, 0, m, H);
        ctx.drawImage(lc, 0, 0, lc.width, 1, -m, -m, W + 2 * m, m);
        ctx.drawImage(lc, 0, lc.height - 1, lc.width, 1, -m, H, W + 2 * m, m);
      }
      this.groundShade(g, ctx, S, Sy, ppm);
    } // (7.9.1) the scene sways a few pixels with the water: the light's edge carried out past the screen's, so no unlit strip shows at an edge
    ctx.imageSmoothingQuality = 'low'; // (only the light needs the careful scaling; everything else uses the fast kind)
    if (this.selfDraw && this.selfC) {
      const D = this.selfDraw;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = D.a;
      ctx.drawImage(this.selfC, D.x, D.y);
      ctx.restore();
    } /* (7.24.0) the diver's own figure, faintly, over the dark */
    ctx.globalCompositeOperation = 'lighter';
    // (10.20.2, owner: "all light... should not go through walls") a glow hanging in the water stops at the ground
    ctx.save();
    this.waterClip(ctx, S, Sy, g);
    ctx.globalCompositeOperation = 'lighter';
    this.drawGlows(g, S, Sy, ppm, F.head, F.subLamps, glowPts, horizon, dayEff);
    {
      /* what the glows left set is handed on as before: only the clip is taken back */
      const op = ctx.globalCompositeOperation,
        ga = ctx.globalAlpha,
        fs = ctx.fillStyle,
        ss = ctx.strokeStyle,
        lw = ctx.lineWidth;
      ctx.restore();
      ctx.globalCompositeOperation = op;
      ctx.globalAlpha = ga;
      ctx.fillStyle = fs;
      ctx.strokeStyle = ss;
      ctx.lineWidth = lw;
    }
    this.drawPlanktonLight(ctx, ppm); /* (10.22.0) the small living things' winks, after the dark as all living light */
    // (8.11.0) the travel points found, as living light on the water; (8.11.1) laid on after the dark, as every living light
    // is: under the night's dark it had sunk to a few dull specks
    {
      const hw = this.W / 2 / ppm + 8,
        top = this.cam.y - this.H / 2 / ppm;
      if (top < 6 && g.mode === 'play')
        for (const tp of TRAVEL)
          if (g.profile && g.profile.travel && g.profile.travel[tp.id] && Math.abs(tp.x - this.cam.x) < hw)
            drawTravelGlow(ctx, S, Sy, ppm, g.time, tp.x, surfY, g.day ? g.day.light : 1);
    }
    if (g.storyDoor) drawDoorLiving(ctx, g, S, Sy, ppm, t, HG); // (9.15.2) the door's net of living light, after the dark
    if (g.tunnel) drawTunnelLiving(ctx, g, S, Sy, ppm, t); // (9.15.3) the tunnel's fires and their water lines
    if (g.sunken) drawFacadeLiving(ctx, g, S, Sy, ppm, t, g.sunken); // (9.15.4) the guardian's light in the temple's carving
    drawMysteryLiving(ctx, g, S, Sy, ppm, this); // (9.23.0) the burning lamp's lens; the trench's light, seen once
    drawVoice(ctx, g, S, Sy, ppm, t, this.W, this.H); /* (10.28.0) the Voice of the Abyss, and its words in the water */
    if (this.ice && g.mode === 'play' && F.head && !g.earl.inSub) {
      const e3 = g.earl,
        on = !!(e3.lampOn || g.abilLight > 0),
        // (7.9.8, owner) the ice beyond the beam and the floor's glints
        la = e3.lampOn ? this.lampAngle(g, e3, F.head) : e3.facing > 0 ? 0.3 : Math.PI - 0.3;
      this.ice.drawSheen(ctx, S, Sy, ppm, this.W, this.H, F.head.x, F.head.y, on);
      this.ice.drawIceLit(ctx, S, Sy, ppm, this.W, this.H, F.head.x, F.head.y, la, on, (x) => g.world.floorAt(x), this.slush && this.slush.iceIn);
      this.ice.drawFloorGlints(ctx, S, Sy, ppm, this.W, this.H, F.head.x, F.head.y, la, on, (x) => g.world.floorAt(x));
    }
    if (g.abilLight >= 2 && (g.lightFade ?? 1) * (g.abilOutK ?? 1) > 0.01 && g.mode === 'play') {
      // (7.4.9, owner) the Lighthouse over the lit scene: up to half again as bright as it pulses, and its two beams turning, brighter still where
      // they cross the screen
      const e2 = g.earl,
        bx = e2.inSub ? S(g.sub.x) : S(e2.x),
        by = e2.inSub ? Sy(g.sub.y) : Sy(e2.y),
        fl =
          (g.lightFade ?? 1) *
          (g.abilOutK ?? 1) *
          (1 - 0.55 * (this.slushHalo ? this.slushHalo.v : 0)) /* (7.9.1) in the slush its glare is the ice's: no added wash to white it out */,
        pul = lerp(0.35, Math.pow(0.5 + 0.5 * Math.sin(g.time * 1.6), 2), g.pulseK ?? 1),
        rot = g.time * 0.45,
        Rb = Math.hypot(W, H),
        bK = g.beamK ?? 1;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'screen';
      {
        // (7.9.1) only over the water and the ground's lit skin: laid over the dark inside the ground it washed it pale (the ice's mush is lit right
        // down)
        const cm = this.cam,
          Wd = g.world;
        ctx.beginPath();
        ctx.moveTo(-10, -10);
        alongWorld(cm, ppm, W, 0.4, (wx, px) => {
          const fy = Wd.floorAt(clamp(wx, 0, WORLD_W - 1));
          ctx.lineTo(px, fy > AREA2.ice - 40 && wx > AREA2.drop2 ? H + 10 : Sy(fy) + ppm * 0.9);
        }); /* (10.8.0) at places of the world, not columns of the screen */
        ctx.lineTo(W + 40, -10);
        ctx.closePath();
        ctx.clip();
      }
      const wash = ctx.createRadialGradient(bx, by, 0, bx, by, Rb * 0.75);
      wash.addColorStop(0, `rgba(255,238,210,${((0.1 + 0.22 * pul) * fl).toFixed(3)})`);
      wash.addColorStop(0.6, `rgba(255,232,200,${((0.05 + 0.12 * pul) * fl).toFixed(3)})`);
      wash.addColorStop(1, 'rgba(255,232,200,0)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, W, H);
      // (7.6.31, owner) the old beams kept (owner: a light, not a beam of light); Pharos Heart's only for its first 10 s (g.beamK)
      if (bK > 0.01 && ctx.createConicGradient)
        ctx.drawImage(
          this.beamLayer(
            'post',
            W,
            H,
            0.25,
            bx,
            by,
            rot,
            g.abilLight >= 3 ? [0, TAU / 3, (TAU * 2) / 3] : [0, Math.PI],
            Rb,
            [255, 240, 214],
            1.58 * (0.12 + 0.1 * pul) * fl * bK
          ),
          0,
          0,
          W,
          H
        ); // (7.9.3, owner) one smooth beam: no steps where layered wedges ended
      else if (bK > 0.01)
        for (const off of g.abilLight >= 3 ? [0, TAU / 3, (TAU * 2) / 3] : [0, Math.PI]) {
          /* (7.7.2) Pharos Heart's three beams, as its card says */ const a2 = rot + off,
            gb = ctx.createRadialGradient(bx, by, 0, bx, by, Rb);
          gb.addColorStop(0, `rgba(255,240,214,${((0.12 + 0.1 * pul) * fl * bK).toFixed(3)})`);
          gb.addColorStop(0.55, `rgba(255,236,206,${((0.06 + 0.05 * pul) * fl * bK).toFixed(3)})`);
          gb.addColorStop(1, 'rgba(255,236,206,0)');
          ctx.fillStyle = gb;
          for (const [w, al] of [
            [0.38, 0.22],
            [0.31, 0.28],
            [0.24, 0.32],
            [0.17, 0.36],
            [0.1, 0.4]
          ]) {
            ctx.globalAlpha = al;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.arc(bx, by, Rb, a2 - w, a2 + w);
            ctx.closePath();
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        } // five widths laid over each other: a beam with soft edges, brightest down its middle
      ctx.restore();
      ctx.globalCompositeOperation = 'lighter';
    }
    if (!(this.skip && this.skip.light)) this.drawDeepRim(g, S, Sy, ppm); // (7.0.2) the deep's shapes, after the dark
    ctx.globalCompositeOperation = 'source-over';
    this.drawSay(g, S, Sy, ppm);
  },

  drawAfterDark(g, F) {
    const { ctx, ppm, t, S, Sy } = F; // (6.0.0) over everything in the scene, lit or not

    // ---- the entity's own light: red along its length, its eyes, the blue flash (see entity.lights) ----
    const ent = g.entity;
    if (ent && this.entInfo && !g.kill && g.mode !== 'menu') {
      const I = this.entInfo,
        Lt = ent.lit || { body: 1, eye: 0.3, flash: 0 },
        fade = ent.fade ?? 1;
      const lidOpen = ent.blink > 0 ? 0.1 : 1;
      // (7.2.2) its edge, where a lamp reaches: only while it is close and a light is on (his lamp or the sub's)
      const lampOn = g.earl.inSub ? g.sub.lightsOn && !g.sub.imploded : g.earl.lampOn,
        rimK = lampOn ? clamp((80 - (ent.dist ?? 999)) / 45, 0, 1) * (ent.fade ?? 1) : 0;
      if (rimK > 0.01) {
        ctx.save();
        ctx.translate(I.x, I.y);
        ctx.scale(I.flip, 1);
        drawMonsterRim(ctx, MONSTER_LEN * ppm, t, 0.32 * rimK * (ent.lit && ent.lit.mode === 'dark' ? 0.4 : 1), ent.flick || 0);
        ctx.restore();
      }
      drawMonsterLights(ctx, I.info, (lx, ly) => [I.x + lx * I.flip, I.y + ly], ppm, t, {
        body: Lt.body * fade,
        eye: Lt.eye * fade * lidOpen,
        flash: Lt.flash * fade,
        reduce: !!g.reduceFlash,
        blue: (ent.tideBlue || 0) > 0.5
      });
    }
    // taken: it comes in from the side, jaws opening, and he is in its open mouth; then they shut.
    // Drawn again over the lit scene (the lamps on it) so it cannot be lost in the dark.
    if (g.kill && g.entity) {
      const K = g.kill,
        en = g.entity;
      const flipK = K.flip ?? ((en.face ?? 1) >= 0 ? -1 : 1),
        rotK = K.rot || 0,
        Lk = MONSTER_LEN * ppm,
        cr = Math.cos(rotK),
        sr = Math.sin(rotK);
      ctx.save();
      ctx.translate(S(en.x), Sy(en.y));
      ctx.rotate(rotK);
      ctx.scale(flipK, 1);
      const info = drawMonster(ctx, Lk, t, 1, K.open || 0, 0.55);
      ctx.restore();
      drawMonsterLights(
        ctx,
        info,
        (lx, ly) => {
          const x = lx * flipK;
          return [S(en.x) + x * cr - ly * sr, Sy(en.y) + x * sr + ly * cr];
        },
        ppm,
        t,
        { body: 0, eye: 1, flash: 0, reduce: !!g.reduceFlash }
      );
    }
    // the arc itself, white-hot, and sparks quenched almost as soon as they leave it
    if (g.welding) {
      const hx = S(g.welding.x),
        hy = Sy(g.welding.y);
      ctx.globalCompositeOperation = 'lighter';
      const cg = ctx.createRadialGradient(hx, hy, 0, hx, hy, ppm * 0.5);
      cg.addColorStop(0, 'rgba(255,255,255,0.95)');
      cg.addColorStop(0.25, 'rgba(170,205,255,0.6)');
      cg.addColorStop(1, 'rgba(60,100,200,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(hx, hy, ppm * 0.5 * (0.7 + 0.3 * Math.random()), 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,160,0.8)';
      ctx.lineWidth = Math.max(1, ppm * 0.02);
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = Math.random() * TAU,
          l = ppm * (0.1 + Math.random() * 0.35);
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx + Math.cos(a) * l, hy + Math.sin(a) * l + l * 0.3);
      }
      ctx.stroke();
      // sparks thrown off and falling, orange going dark as the water quenches them
      /* (10.7.1, the sweep) sparks that fly: each is thrown at its own angle, travels, falls and goes out over a third of a second, then another leaves. They were ten specks at new random places every frame (static, not flight), and orange. */
      for (let k = 0; k < 10; k++) {
        const life = 0.26 + 0.14 * ((k * 0.618) % 1),
          tt = t / life + k * 0.37,
          n = Math.floor(tt),
          p = tt - n,
          hA = Math.abs(Math.sin((n + k * 17.3) * 12.9898) * 43758.5453) % 1,
          hL = Math.abs(Math.sin((n + k * 5.1) * 78.233) * 12543.853) % 1,
          a = -Math.PI / 2 + (hA - 0.5) * 2.6,
          l = ppm * (0.25 + hL * 0.75) * p,
          sx = hx + Math.cos(a) * l,
          sy = hy + Math.sin(a) * l + p * p * ppm * 0.45,
          w = Math.max(1, ppm * 0.028);
        ctx.fillStyle = `rgba(255,${236 - Math.round(40 * p)},${206 - Math.round(70 * p)},${(0.9 * (1 - p) * Math.min(1, p * 8)).toFixed(3)})`;
        ctx.fillRect(sx, sy, w, w * (1 + 1.5 * p));
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    // the trap buoys' labels: what is in each and how long its bait has left
    if (this.trapLabels && this.trapLabels.length) {
      ctx.font = `${Math.max(11, ppm * 0.28).toFixed(0)}px "Alegreya SC", "Arial Narrow", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      for (const [lx, ly, txt] of this.trapLabels) {
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillText(txt, lx + 1, ly + 1);
        ctx.fillStyle = txt.endsWith('!') ? '#ffb070' : 'rgba(235,240,230,0.9)';
        ctx.fillText(txt, lx, ly);
      }
    }
    ctx.restore();

    // (5.10.10) the vast faint eye behind him when marked is gone: it read as tinted water. Being marked is shown by the eye under the money.
    // (5.6.3) the sub's holes, outside her on a touch screen: each outlined in cream, breathing, to be tapped
    if (g.patchMarks && g.mode === 'play') {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const q = 0.5 + 0.5 * Math.sin(g.time * 3),
        rr = Math.max(12, ppm * 0.55);
      for (const w of g.patchMarks) {
        const hx = S(w.x),
          hy = Sy(w.y);
        ctx.setLineDash([4, 4]);
        ctx.lineDashOffset = -g.time * 8;
        ctx.strokeStyle = 'rgba(8,12,10,0.6)';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(hx, hy, rr, 0, TAU);
        ctx.stroke();
        ctx.strokeStyle = `rgba(230,222,196,${(0.6 + 0.35 * q).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }
    // (5.6.1) on a touch screen, an animal not yet observed and in reach: four cream corner marks round it, breathing,
    // to say it can be tapped (observing is done by tapping it)

    // (5.6.8) on a phone, the things a tap acts on (the ladder, the cabin door, the sub, a thing to pick up, a trap, the
    // Margaret when there is a catch to sell): thin cream corners round each, breathing, the same mark an animal to
    // observe gets. Where each was drawn is kept for the tap (CSS pixels)
    // (5.9.6) the way aboard: at the surface near the Margaret (and not already at her ladder) a short line of chevrons
    // runs along the water from Earl to her ladder, drifting toward it, so nobody is left guessing how to get on
    {
      const e = g.earl,
        lxW = BOAT.x + 9 * 0.14,
        dx = lxW - e.x;
      const P0 = g.profile,
        Sq = P0 && P0.quests,
        mq = Sq && g.questMainId ? g.questMainId : null;
      // (6.5.0) only when there is a reason to go aboard (the tutorial, or the Log's step to sell, buy or put gear on): at
      // other times they pointed at the ladder while the quest wanted him in the sub
      const needAboard = !!P0 && !!g.tutLadder;
      void mq; // (7.1.0) only when the step is to climb the ladder: they were always on
      const want =
        needAboard &&
        g.mode === 'play' &&
        !g.aboard &&
        !e.inSub &&
        !g.kill &&
        e.y < 3 &&
        e.y > -1 &&
        Math.abs(dx) > 1.6 &&
        Math.abs(dx) < 26 &&
        !g.helm;
      this.wayK = clamp((this.wayK || 0) + (want ? 1 : -1) * (g.dtLast || 1 / 60) * 2.5, 0, 1);
      if (this.wayK > 0.01) {
        // (6.5.6) from Earl himself to the ladder's foot, each chevron turned along that line: they ran along the waterline
        // beside him, so they seemed to start somewhere to his side
        const lyW = 0.35,
          dy = lyW - e.y,
          dist = Math.hypot(dx, dy),
          n = Math.min(7, Math.max(2, Math.floor(dist / 1.4))),
          step = dist / (n + 1),
          ph = (g.time * 0.9) % 1;
        const ux = dx / dist,
          uy = dy / dist,
          rot = Math.atan2(Sy(lyW) - Sy(e.y), S(lxW) - S(e.x));
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 0; i < n; i++) {
          const f = (i + ph) / n,
            m = step * (i + ph + 0.5),
            xW = e.x + ux * m,
            yW = e.y + uy * m,
            sx = S(xW),
            sy = Sy(yW) - Math.sin(g.time * 1.3 + xW) * ppm * 0.05;
          const a = this.wayK * Math.sin(Math.PI * clamp(f, 0, 1)) * 0.85,
            c = ppm * 0.22;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(rot);
          for (const [w, col] of [
            [ppm * 0.13, `rgba(14,18,10,${(a * 0.6).toFixed(3)})`],
            [ppm * 0.06, `rgba(240,228,196,${a.toFixed(3)})`]
          ]) {
            ctx.strokeStyle = col;
            ctx.lineWidth = Math.max(1.5, w);
            ctx.beginPath();
            ctx.moveTo(-c, -c);
            ctx.lineTo(0, 0);
            ctx.lineTo(-c, c);
            ctx.stroke();
          }
          ctx.restore();
        }
        ctx.restore();
      }
    }
    this.tapRects = [];
    if (g.tapMarks && g.tapMarks.length && g.mode === 'play') {
      const fk = window.__fingerK || 1,
        kC = innerWidth / this.c.width / fk,
        BF = this.boatFrame,
        tk = g.tutAction ? String(g.tutAction.key).toLowerCase() : null;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.lineCap = 'round';
      for (const m of g.tapMarks) {
        let pts;
        if (m.boat) {
          if (!BF) continue;
          const [a0, b0, a1, b1] = m.boat,
            cr = Math.cos(BF.rock),
            sr = Math.sin(BF.rock),
            cR = Math.cos(BF.roll),
            sR = Math.sin(BF.roll);
          pts = [
            [a0, b0],
            [a1, b0],
            [a1, b1],
            [a0, b1]
          ].map(([u0, v0]) => {
            const x1 = u0 * BF.k * cr - v0 * BF.k * sr,
              y1 = u0 * BF.k * sr + v0 * BF.k * cr,
              x2 = x1 * BF.sx;
            return [BF.x + x2 * cR - y1 * sR, BF.y + x2 * sR + y1 * cR];
          });
        } else {
          const [x0, y0, x1, y1] = m.w;
          pts = [
            [S(x0), Sy(y0)],
            [S(x1), Sy(y1)]
          ];
        }
        const xs = pts.map((q) => q[0]),
          ys = pts.map((q) => q[1]);
        let L0 = Math.min(...xs),
          R0 = Math.max(...xs),
          T0 = Math.min(...ys),
          B0 = Math.max(...ys);
        const mw = 30 / kC;
        if (R0 - L0 < mw) {
          const c0 = (L0 + R0) / 2;
          L0 = c0 - mw / 2;
          R0 = c0 + mw / 2;
        }
        if (B0 - T0 < mw) {
          const c0 = (T0 + B0) / 2;
          T0 = c0 - mw / 2;
          B0 = c0 + mw / 2;
        }
        this.tapRects.push({ x: L0 * kC * fk, y: T0 * kC * fk, w: (R0 - L0) * kC * fk, h: (B0 - T0) * kC * fk, key: m.key, what: m.what });
        const want = tk === m.key,
          q = 0.5 + 0.5 * Math.sin(g.time * 3);
        // (6.5.1) no shape drawn round it: the sub breathes itself (drawn with it, above); the door, the ladder, the
        // winch and the rest are part of a bigger picture, so the light on that part lifts and settles, slowly, as a
        // lamp swung near it would: soft at its edges, nothing drawn round it
        // (10.20.1, owner: "why is this perfect circle... way too bright... into the sand a bit too much") a thing lying on the
        // seabed to be picked up has no disc of light over it: the thing itself brightens and settles (render_life.js, `p.hot`).
        // And any such light out in the water stops at the ground, as a lamp's does.
        if (m.what !== 'sub' && m.what !== 'pickup') {
          const A = (m.faint && !want ? 0.5 : 1) * (0.1 + 0.1 * q),
            cx3 = (L0 + R0) / 2,
            cy3 = (T0 + B0) / 2,
            rx = (R0 - L0) / 2 + 6 / kC,
            ry = (B0 - T0) / 2 + 6 / kC;
          ctx.save();
          if (m.w) this.waterClip(ctx, S, Sy, g);
          ctx.globalCompositeOperation = 'screen';
          ctx.translate(cx3, cy3);
          ctx.scale(1, ry / rx);
          const lg2 = ctx.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx);
          lg2.addColorStop(0, `rgba(240,228,196,${A.toFixed(3)})`);
          lg2.addColorStop(0.7, `rgba(240,228,196,${(A * 0.6).toFixed(3)})`);
          lg2.addColorStop(1, 'rgba(240,228,196,0)');
          ctx.fillStyle = lg2;
          ctx.beginPath();
          ctx.arc(0, 0, rx, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
    }
    // (5.7.5) a swing that missed: "Missed" beside the fish, rising and fading as it bolts
    if (g.missLabels && g.missLabels.length) {
      const dtM = Math.min(0.1, Math.max(0, g.time - (this.missT ?? g.time)));
      this.missT = g.time;
      g.missLabels = g.missLabels.filter((L) => (L.t += dtM) < 1.4);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.font = '700 19px "Alegreya SC", "Arial Narrow", sans-serif';
      for (const L of g.missLabels) {
        if (L.c && !L.c.dead) {
          L.x = L.c.x;
          L.y = L.c.y;
        }
        const a = Math.min(1, L.t / 0.12) * Math.min(1, (1.4 - L.t) / 0.5),
          x = S(L.x),
          y = Sy(L.y) - Math.max(26, ppm * 0.7) - L.t * 22;
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillText('Missed', x + 1, y + 1);
        ctx.fillStyle = '#f4b8a0';
        ctx.fillText('Missed', x, y);
      }
      ctx.restore();
    }
    // (5.5.3) an animal just observed: its name beside it in the water. Faint pale letters, widely spaced, rising in out
    // of the dark, drifting up a little and going again after a few seconds, a hairline down to the animal
    if (g.obsLabels && g.obsLabels.length) {
      const dtL = Math.min(0.1, Math.max(0, g.time - (this.obsT ?? g.time)));
      this.obsT = g.time;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      g.obsLabels = g.obsLabels.filter((L) => (L.t += dtL) < 4.2);
      for (const L of g.obsLabels) {
        if (L.c && !L.c.dead) {
          L.x = L.c.x;
          L.y = L.c.y;
        }
        if (L.stay && Math.hypot(g.earl.x - L.x, g.earl.y - L.y) < L.stay && !g.earl.inSub) L.t = Math.min(L.t, 2); // (6.5.7) held while he is by it
        {
          const qx = S(L.x),
            qy = Sy(L.y);
          if (qx < -24 || qx > this.W + 24 || qy < -24 || qy > this.H + 24) L.t = Math.max(L.t, 3.9);
        } // (7.5.3, owner) its animal off the screen: the name goes with it (it was held at the edge)
        const a = Math.min(1, L.t / 0.7) * Math.min(1, (4.2 - L.t) / 1.1),
          ax = S(L.x),
          ay = Sy(L.y),
          rise = L.t * 5;
        let side = S(g.earl.x) > ax ? -1 : 1;
        // (5.6.7) the name is turned to the side it fits on, so it never runs off the screen
        ctx.font = '500 15px "Alegreya SC", "Arial Narrow", sans-serif';
        ctx.letterSpacing = '2px';
        const tw =
          Math.max(ctx.measureText(L.text).width, L.rar ? L.rar.length * 9.2 : 0) +
          8; /* (6.5.7) the wider of its two lines (the guardian jellyfish's second line ran off the screen) */
        // (7.1.0) the name and rarity alone, centred over the animal: no line drawn to it
        side = 0;
        const tx = Math.min(this.W - tw / 2 - 8, Math.max(tw / 2 + 8, ax)),
          ty = Math.min(
            Math.max(
              70,
              ay - Math.max(18, ppm * ((L.c && L.c.len) || 0.4) * 0.32 + 12) - rise * 0.4
            ) /* (7.4.0, owner) just above its back, rising only a little */,
            (side > 0 ? tx : tx - tw) < this.W * 0.3 ? this.H * 0.55 : Infinity
          ); // above it, clear of words beside it; (5.6.9) on a phone, never down in the stick's corner
        if (tx < -200 || tx > this.W + 200) continue;
        ctx.globalAlpha = a * 0.9;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.font = '500 15px "Alegreya SC", "Arial Narrow", sans-serif';
        ctx.letterSpacing = '2px';
        ctx.letterSpacing = '0.5px';
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillText(L.text, tx + 1, ty + 1); /* (7.4.0, owner) the name as written, not in capitals */
        ctx.fillStyle = L.nameCol || 'rgba(214,222,210,0.92)';
        ctx.fillText(L.text, tx, ty); // (7.2.8) a species' name in its rarity's colour
        if (L.rar) {
          ctx.font = '500 11px "Alegreya SC", "Arial Narrow", sans-serif';
          ctx.letterSpacing = '3px';
          ctx.globalAlpha = a * 0.8;
          ctx.fillStyle = L.col || '#9aa0a6';
          ctx.fillText(L.rar.charAt(0).toUpperCase() + L.rar.slice(1), tx, ty + 15); /* (9.8.0) mixed case */
        }
        ctx.letterSpacing = '0px';
      }
      ctx.restore();
    }
    // ================= POST =================
    ctx.save();
    this.waterClip(ctx, S, Sy, g);
  },

  // where the headlamp points: at the cursor if the mouse is in use (within the half he faces),
  // otherwise where his head looks
  // how strongly the lamps (Earl's torch, the sub's) light a screen point this frame: 0 dark .. 1 full beam
  litAt(x, y) {
    let s = 0;
    for (const L of this.lamps || []) {
      const dx = x - L.x,
        dy = y - L.y,
        d = Math.hypot(dx, dy);
      if (L.r) {
        if (d < L.r) s += L.a * (1 - d / L.r) * 2.5;
        continue;
      }
      if (d > L.range * 0.75) continue;
      let da = Math.abs(Math.atan2(dy, dx) - L.ang) % TAU;
      if (da > Math.PI) da = TAU - da;
      const w = L.spread * 1.3;
      if (da > w && d > L.range * 0.04) continue;
      const angF = d < L.range * 0.04 ? 1 : 1 - clamp((da - L.spread * 0.5) / (w - L.spread * 0.5), 0, 1);
      s += L.a * angF * clamp(1 - d / (L.range * 0.75), 0, 1) * 1.8;
    }
    return clamp(s, 0, 1);
  },

  lampAngle(g, e, head) {
    const natural = e.facing > 0 ? e.angle + head.beamA : Math.PI - e.angle - head.beamA;
    // (7.4.26, owner) the lamp turned by the right hand; (7.34.1, owner) by an angle measured from his body (main.js lampOff:
    // + toward his belly side, - over his head), so it means the same whether he swims level or hangs upright
    if (g.aim == null && (g.lampK || 0) > 0.001 && g.lampOff != null) return natural + g.lampOff * g.lampK * (e.facing > 0 ? 1 : -1);
    if (g.aim == null) return natural;
    let a = g.aim;
    const fwd = e.facing > 0 ? 0 : Math.PI;
    let d = ((a - fwd + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    d = clamp(d, -1.35, 1.35);
    return fwd + d;
  },

  // (7.9.3, owner) the Lighthouse's (and Pharos Heart's) turning beams as one smooth picture: brightness across each beam
  // follows a soft bell (a bright core in a broad shaft), out from him it fades as before. Made with an angular gradient
  // (all the beams in one fill) times a radial one, at a quarter or half of the pixels: they were five (or two) wedges
  // laid over each other, and every wedge's edge showed as a line. Same strength as before, no edges
  beamLayer(key, tw, th, scale, bx, by, rot, offs, Rb, col, peak) {
    const B = this.beamC || (this.beamC = {}),
      c = B[key] || (B[key] = document.createElement('canvas')),
      w = Math.max(1, Math.ceil(tw * scale)),
      h = Math.max(1, Math.ceil(th * scale));
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    const x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, w, h);
    const cx = bx * scale,
      cy = by * scale,
      R = Rb * scale,
      N = 120,
      cg = x.createConicGradient(rot, cx, cy);
    const prof = (d) => 0.42 * Math.exp(-(d / 0.14) * (d / 0.14)) + 0.58 * Math.exp(-(d / 0.42) * (d / 0.42));
    for (let i = 0; i <= N; i++) {
      const th0 = (i / N) * TAU;
      let f = 0;
      for (const o of offs) {
        let d = th0 - o;
        d -= TAU * Math.round(d / TAU);
        f = Math.max(f, prof(d));
      }
      cg.addColorStop(i / N, rgbStr(col, Math.min(1, peak * f)));
    }
    x.fillStyle = cg;
    x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'destination-in';
    const rg = x.createRadialGradient(cx, cy, 0, cx, cy, R);
    rg.addColorStop(0, 'rgba(0,0,0,1)');
    rg.addColorStop(0.5, 'rgba(0,0,0,0.59)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = rg;
    x.fillRect(0, 0, w, h);
    return c;
  },

  // (9.14.0) the GPU light painter, made once (null if WebGL will not start, or ?light2d asks for the old 2D light map)
  glLightOn() {
    if (this.glL === undefined) {
      this.glL = null;
      try {
        if (!/[?&]light2d\b/.test(location.search)) this.glL = makeGLLight();
      } catch (e) {
        console.warn('gl light off', e);
        this.glL = null;
      }
    }
    if (this.glL && this.glL.lost()) this.glL = null;
    return this.glL && !this.light2dNow ? this.glL : null;
  },

  // (9.14.0) the phone chooses: in its first seconds of play the frame is timed with the GPU light and with the 2D light, in
  // turns of 30 frames, three turns each after a warm-up; the GPU light stays unless it is clearly slower (more than 10 %).
  // They look the same, so the turns are not seen. lightMode says which ('gpu', '2d', or 'trial'); ?fps shows it
  lightTrialFeed(ms, playing) {
    if (!this.glL || !playing) return;
    const T = this.lt || (this.lt = { n: 0, gpu: [], cpu: [], done: false });
    if (T.done) return;
    const n = T.n++;
    if (n < 60) {
      this.light2dNow = false;
      this.lightMode = 'trial';
      return;
    }
    const blk = Math.floor((n - 60) / 30),
      useCpu = blk % 2 === 1;
    if (blk >= 6) {
      const med = (v) => v.slice().sort((x, y) => x - y)[v.length >> 1] || 0,
        mg = med(T.gpu),
        mc = med(T.cpu);
      T.done = true;
      this.light2dNow = mg > mc * 1.1;
      this.lightMode = this.light2dNow ? '2d' : 'gpu';
      this.lightTimes = [mg, mc];
      return;
    }
    (this.light2dNow ? T.cpu : T.gpu).push(ms);
    this.light2dNow = useCpu;
  },

  // (10.0.0, owner: "when you point a flashlight at a wall, it shouldn't be able to light up the rock behind it... the walls
  // should literally look like walls") how far a beam gets before rock, by angle: rays walked through the ground (one
  // height a metre) and the boulders and ledges standing on it, from the lens outward. A ray goes 0.8 m into the stone
  // so the face it lands on is lit, and no further. Screen pixels; kept for the frame (the light map and the haze ask
  // for the same beam). Not in the tunnel (its rock is a picture, lit by its own baked light).
  // (10.0.0, owner) clip to the water: everything above the ground line across the screen (rock outcrops standing on it
  // are not cut, only the ground itself). Not in the temple's rooms, which are cut inside the rock.
  // (10.20.2, owner: "it might extend a bit into the sand, but that's about it... otherwise it just doesn't look natural")
  // A flare, a glow stick, a skill's burst: every light that is not a beam lit the ground's inside as far as it reached,
  // so a cliff in section glowed all through. After the light is laid, the ground deeper than a skin of about a metre is
  // taken back to dark, in five steps each a little further in (one step is a ruled line inside the rock). Only where
  // the water is dark: by day the ground's inside is lit by the day itself and is left alone. The lamp's beam already
  // stops 0.8 m into the stone (beamVis).
  groundShade(g, ctx, S, Sy, ppm) {
    const W = g && g.world;
    if (!W || !W.floorAt || g.mode !== 'play' || g.tunnel || g.hall) return;
    const cam = this.cam,
      k = clamp(1 - ambientAt(Math.max(0, (viewTop(cam) + viewBottom(cam)) / 2), g.dayEff) * 3, 0, 1);
    if (k <= 0.02) return;
    const st = 0.5,
      x0 = Math.floor((viewLeft(cam) - 4) / st) * st,
      x1 = viewRight(cam) + 4,
      pts = [];
    for (let x = x0; x <= x1; x += st) {
      const f = W.floorAt(x),
        sl = (W.floorAt(x + st) - W.floorAt(x - st)) / (2 * st),
        n = Math.hypot(sl, 1);
      pts.push([x, f, -sl / n, 1 / n]); /* the place on the ground's line, and the way into the ground from it */
    }
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    /* (10.21.3, owner: "the wall is just entirely black... It looks unnatural") it falls off over about five metres and stops at
       a dim rock, never black: at 0.32 a step from 0.7 m the face was a lit edge on a black slab */
    ctx.fillStyle = `rgba(2,3,5,${(0.09 * k).toFixed(3)})`;
    for (const d of [1.2, 2.2, 3.4, 4.8, 6.5]) {
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const q = pts[i],
          px = S(q[0] + q[2] * d),
          py = Sy(q[1] + q[3] * d);
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      }
      ctx.lineTo(this.W + 60, this.H + 60);
      ctx.lineTo(-60, this.H + 60);
      ctx.closePath();
      ctx.fill();
    }
    /* (10.23.0, owner's go: "large boulders are still lit through by skill lights") a big rock the same way: its own
       outline drawn in toward its middle, a step at each depth, so its faces are lit and its heart is dim stone */
    const vx0 = viewLeft(cam) - 2,
      vx1 = viewRight(cam) + 2,
      vy0 = viewTop(cam) - 2,
      vy1 = viewBottom(cam) + 2;
    for (const rk of W.rocks || []) {
      if (rk.x1 < vx0 || rk.x0 > vx1 || rk.y1 < vy0 || rk.y0 > vy1) continue;
      const half = Math.min(rk.x1 - rk.x0, rk.y1 - rk.y0) / 2;
      if (half < 1.8) continue;
      let mx = 0,
        my = 0;
      for (const q of rk.poly) {
        mx += q.x;
        my += q.y;
      }
      mx /= rk.poly.length;
      my /= rk.poly.length;
      for (const d of [1.2, 2.2, 3.4, 4.8, 6.5]) {
        const f = 1 - d / half;
        if (f <= 0.08) break;
        ctx.beginPath();
        rk.poly.forEach((q, i) => {
          const px = S(mx + (q.x - mx) * f),
            py = Sy(my + (q.y - my) * f);
          if (i) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
        });
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  },

  waterClip(ctx, S, Sy, g) {
    const W = g && g.world;
    if (!W || !W.floorAt || g.mode !== 'play' || g.tunnel || g.hall) return;
    const w = this.W,
      h = this.H,
      x0 = S(0),
      ppm = this.cam.ppm;
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.lineTo(w + 10, -10);
    for (let sx = w + 10; sx >= -10; sx -= 8) ctx.lineTo(sx, Math.min(h + 10, Sy(W.floorAt((sx - x0) / ppm)) + 2));
    ctx.closePath();
    ctx.clip();
  },

  beamVis(g, S, Sy, ppm, x, y, ang, half, range, st = 0) {
    const W = g && g.world;
    if (!W || !W.floorAt || g.tunnel || g.hall) return null;
    const key = `${Math.round(x)},${Math.round(y)},${ang.toFixed(3)},${half.toFixed(3)},${Math.round(range)}`,
      C = this._vis && this._visT === g.time ? this._vis : ((this._visT = g.time), (this._vis = new Map()));
    if (C.has(key)) return C.get(key);
    const x0 = S(0),
      y0 = Sy(0),
      wx = (x - x0) / ppm,
      wy = (y - y0) / ppm,
      R = range / ppm,
      N = 41,
      out = { a0: ang - half, da: (2 * half) / (N - 1), r: new Float32Array(N), cut: false };
    const rocks = (W.rocks || []).filter((rk) => rk.x1 > wx - R && rk.x0 < wx + R && rk.y1 > wy - R && rk.y0 < wy + R);
    for (let i = 0; i < N; i++) {
      const a = out.a0 + i * out.da,
        cx = Math.cos(a),
        cy = Math.sin(a);
      let d = Math.max(0.3, st * R),
        hit = -1;
      for (; d < R; d += 0.4) {
        const px = wx + cx * d,
          py = wy + cy * d;
        if (py >= W.floorAt(px)) {
          hit = d;
          break;
        }
        let inR = false;
        for (const rk of rocks)
          if (px > rk.x0 && px < rk.x1 && py > rk.y0 && py < rk.y1 && pointInPoly(px, py, rk.poly)) {
            inR = true;
            break;
          }
        if (inR) {
          hit = d;
          break;
        }
      }
      if (hit >= 0) {
        let lo = Math.max(0, hit - 0.4),
          hi = hit;
        for (let q = 0; q < 4; q++) {
          const md = (lo + hi) / 2,
            px = wx + cx * md,
            py = wy + cy * md;
          let inside = py >= W.floorAt(px);
          if (!inside)
            for (const rk of rocks)
              if (px > rk.x0 && px < rk.x1 && py > rk.y0 && py < rk.y1 && pointInPoly(px, py, rk.poly)) {
                inside = true;
                break;
              }
          if (inside) hi = md;
          else lo = md;
        }
        out.r[i] = Math.min(R, hi + 0.8) * ppm;
        out.cut = true;
      } else out.r[i] = range;
    }
    if (out.cut) {
      const r2 = Float32Array.from(out.r);
      for (let i = 1; i < N - 1; i++) out.r[i] = Math.min(r2[i], (r2[i - 1] + r2[i] * 2 + r2[i + 1]) / 4 + 0.15 * ppm);
    } /* a shadow's edge a little soft, never a notch a pixel wide */
    C.set(key, out);
    return out;
  },

  visAt(V, a) {
    const f = Math.min(V.r.length - 1.001, Math.max(0, (a - V.a0) / V.da)),
      i = Math.floor(f);
    return V.r[i] + (V.r[i + 1] - V.r[i]) * (f - i);
  },

  buildLightmap(g, S, Sy, ppm, head, subLamps, glowPts, horizon, surfY) {
    // (5.3) the light is soft by nature: half the screen's resolution, and a quarter in lite mode (it is stretched
    // with smoothing over the picture, so it reads the same, at a quarter of the fill)
    // (9.14.0, owner: "making the lighting, on the GPU"; docs/PLAN_GPU_LIGHT.md) on the graphics chip when it can: the same
    // drawing below, handed a painter that speaks the 2D canvas's operations (js/gl_light.js), at the world canvas's full size,
    // gathered without 8-bit steps and dithered. ?light2d, or no WebGL, keeps the 2D light map (9.13.8: half size)
    const GLm = this.glLightOn();
    if (GLm) GLm.begin(this.W, this.H);
    else {
      const div = 2 /* (9.13.8, owner: "horizontal lines in the water", "boxes and weird rectangles") a quarter was 142 x 80 on a phone: each of its pixels was a box about 9 screen pixels wide, and its 8-bit steps showed as stepped lines across the water's light; half, on phones too */,
        lw = Math.ceil(this.W / div),
        lh = Math.ceil(this.H / div);
      if (this.lc.width !== lw || this.lc.height !== lh) {
        this.lc.width = lw;
        this.lc.height = lh;
      }
    }
    const l = GLm ? GLm.ctx : this.lctx,
      LW = GLm ? this.W : this.lc.width,
      LH = GLm ? this.H : this.lc.height;
    const k = LW / this.W;
    const cam = this.cam,
      fx = g.fx;
    // (7.14.0, owner) the eye adjusts to the brightest thing in view, as a diver's does. In daylight or with a lamp lit it is
    // set for that light (eyeDark 0); with nothing bright in view it opens up over about four seconds (eyeDark 1): the faint
    // light from above shows again and living lights come up bright. A lamp switched on closes it in a fifth of a second,
    // with a moment's glare. A lamp in dark water is also seen at its full strength (lampGain), not at a daylight eye's
    {
      const e0 = g.earl,
        t0 = g.time,
        dtE = Math.min(0.1, Math.max(0, t0 - (this.eyeT ?? t0)));
      this.eyeT = t0;
      const amb0 = ambientAt(Math.max(0, cam.y), g.dayEff) * (1 - fx.darken);
      const lampL =
        (e0.lampOn && !e0.inSub ? 1 : 0) +
        (e0.inSub && g.sub.lightsOn && !g.sub.imploded ? 1 : 0) +
        Math.min(1, (g.abilLight || 0) * 0.6) * (g.lightFade ?? 1) +
        (g.glows && g.glows.length ? 0.4 : 0) +
        (g.welding ? 1 : 0);
      const want = g.mode === 'play' ? clamp(1 - (amb0 * 1.6 + lampL) / 0.5, 0, 1) : 0,
        cur = this.eyeDark ?? want;
      if (want < cur - 0.3 && lampL > 0.5) this.eyeGlare = Math.max(this.eyeGlare || 0, 0.45 * cur); // the lamp comes on in adapted eyes
      this.eyeDark = cur + (want - cur) * (1 - Math.exp(-dtE / (want > cur ? 1.7 : 0.18)));
      this.eyeGlare = (this.eyeGlare || 0) * Math.exp(-dtE / 0.3);
      this.lampGain = (1 + 0.8 * (1 - clamp(amb0 * 2.2, 0, 1))) * (1 + this.eyeGlare);
    }
    // (7.24.0, owner: "in shallower waters the light feels a lot stronger than in deeper water") a lamp adds to the light that is
    // already there, so in bright water it drew a bright wedge and in the dark a dim one: backwards. A torch in daylight water
    // is all but unseen as a beam (it only warms what it falls on); in the dark it is the brightest thing there. beamDay: how
    // much daylight (or the game's bright moonlight) there is where he is, 0 dark .. 1 bright
    const beamDay = (this.beamDay = clamp(ambientAt(Math.max(0, cam.y), g.dayEff) * (1 - fx.darken) * 2.6, 0, 1));
    const eyeDark = this.eyeDark || 0,
      lampGain = this.lampGain || 1;
    l.setTransform(1, 0, 0, 1, 0, 0);
    l.globalCompositeOperation = 'source-over';
    // ambient: vertical gradient sampled by depth
    const dTop = viewTop(cam),
      dBot = viewBottom(cam);
    const gr = l.createLinearGradient(0, 0, 0, LH);
    const dim = 1 - fx.darken;
    const storm = g.storm || 0;
    const lit = (d) => {
      let a = ambientAt(d, g.dayEff) * dim,
        tint = sampleTable(LIGHT_TINT, d);
      // (7.14.0) the adapted eye: the faint light from above shows (never brighter than half daylight)
      a = Math.min(Math.max(a, 0.5), a * (1 + 2.4 * eyeDark));
      // the entity's darkness never turns the shallows fully black: it bottoms out at a grey-blue
      // storm light (the natural light of night and the deep is left alone)
      const natural = ambientAt(d, g.day.light);
      const floor = Math.min(natural, 0.36) * clamp(1 - d / 220, 0, 1);
      void floor;
      void storm; // (the shallow storm-light floor is gone: the entity can't reach the shallows)
      const lift =
        0 *
        g.dayEff *
        dim *
        smoothstep(60, 130, d) *
        (1 -
          smoothstep(
            180,
            330,
            d
          )); /* (10.0.0, owner: "150 m by day should still be a very deep blue, not black") the last of the daylight is blue: a little blue light held through 100-250 m by day, gone by 330 m and at night */
      return rgbStr([255 * a * tint[0], 255 * (a * tint[1] + lift * 0.22), 255 * (a * tint[2] + lift)]);
    };
    // underwater light everywhere (the water above depth 0 - in the wave crests - gets the
    // surface light), then the sky is painted back to full light exactly above the moving wave line
    for (let i = 0; i <= 8; i++) {
      const f = i / 8,
        d = lerp(dTop, dBot, f);
      gr.addColorStop(f, lit(Math.max(0, d)));
    }
    l.fillStyle = gr;
    l.fillRect(0, 0, LW, LH);
    const horizonY = Sy(0);
    if (horizonY > -50 && g.surfY) {
      l.fillStyle = 'rgb(255,255,255)';
      l.beginPath();
      l.moveTo(-10, -10);
      alongWorld(cam, ppm, this.W, 0.5, (wx, sx) =>
        l.lineTo(sx * k, Sy(g.surfY(wx)) * k)
      ); /* (10.8.0) the same corners as the surface drawn in the scene (render.js) */
      l.lineTo(LW + 40, -10);
      l.closePath();
      l.fill();
    }
    // the entity swallows light around it
    const ent = g.entity;
    if (ent && g.mode !== 'menu' && ent.dist < 260 && (fx.safeK ?? 1) > 0.01) {
      // the dark rolls in like ink from the side it is on, and creeps across as it closes in
      const dx = ent.x - g.earl.x,
        dy = ent.y - g.earl.y,
        dl = Math.hypot(dx, dy) || 1;
      const ux = dx / dl,
        uy = (dy / dl) * 0.6,
        ul = Math.hypot(ux, uy) || 1;
      const cx = LW / 2,
        cy = LH / 2,
        half = Math.max(LW, LH) * 0.7;
      const reach = clamp((260 - ent.dist) / 230, 0, 1); // how far across the screen the ink has come
      const x0 = cx + (ux / ul) * half,
        y0 = cy + (uy / ul) * half,
        x1 = cx - (ux / ul) * half,
        y1 = cy - (uy / ul) * half;
      const dg = l.createLinearGradient(x0, y0, x1, y1);
      const a0 = 0.3 * reach * (fx.safeK ?? 1),
        front = 0.15 + reach * 0.5; /* (7.7.2, owner) dimmer, never black (was 0.5) */
      dg.addColorStop(0, `rgba(0,0,0,${a0.toFixed(3)})`);
      dg.addColorStop(Math.min(0.95, front * 0.6), `rgba(0,0,0,${(a0 * 0.75).toFixed(3)})`);
      dg.addColorStop(Math.min(0.99, front), 'rgba(0,0,0,0)');
      dg.addColorStop(1, 'rgba(0,0,0,0)');
      l.fillStyle = dg;
      l.fillRect(0, 0, LW, LH);
      // far off-screen it still swallows the light where it is; close by it is left to show
      // as a shape blacker than the water
      if (ent.dist > 70) {
        const ex = S(ent.x) * k,
          ey = Sy(ent.y) * k,
          r = 40 * ppm * k;
        const eg = l.createRadialGradient(ex, ey, 0, ex, ey, r);
        eg.addColorStop(0, 'rgba(0,0,0,0.85)');
        eg.addColorStop(1, 'rgba(0,0,0,0)');
        l.fillStyle = eg;
        l.beginPath();
        l.arc(ex, ey, r, 0, TAU);
        l.fill();
      }
    }
    l.globalCompositeOperation = 'lighter';
    const visR = (this.visR = []); // every pool of light this frame (screen space), for next frame's darkness test
    const radial = (x, y, r, col, a) => {
      if (a > 0.02) visR.push(x, y, r);
      const gg = l.createRadialGradient(x * k, y * k, 0, x * k, y * k, r * k);
      gg.addColorStop(0, rgbStr(col, a));
      gg.addColorStop(1, rgbStr(col, 0));
      l.fillStyle = gg;
      l.beginPath();
      l.arc(x * k, y * k, r * k, 0, TAU);
      l.fill();
    };
    // A lamp in seawater: three nested cones give a soft edge instead of a hard wedge, and the
    // light falls off fast and turns blue-green with distance as the water absorbs the red.
    const lamps = (this.lamps = []); // every lamp this frame, so living lights can tell how lit they are
    const cone = (x, y, ang, range, spread, col, a, st = 0, hold = 0, fine = 0) => {
      // (7.11.3) st: the fraction behind the lens, left dark; (7.17.8) hold: the beam keeps its strength further out (0 as before .. 1)
      // (7.14.0) in dark water a lamp is as bright as the eye sees it; (7.24.0) in bright water it adds little
      a = Math.min(1, a * lampGain) * (1 - 0.8 * beamDay);
      lamps.push({ x, y, ang, range, spread, a });
      const far = mixRgb(col, WATER_LIT, 0.65);
      // one gradient, fanned out in many thin layers from narrow to wide: the light fades smoothly
      // and widely toward the edges (diffused), with no visible wedge edges or streaks
      // (2.9.2: back to the 2.5.3 beams, as the player preferred them)
      const gg = l.createRadialGradient(x * k, y * k, 0, x * k, y * k, range * k);
      if (st > 0) {
        gg.addColorStop(0, rgbStr(col, 0));
        gg.addColorStop(st, rgbStr(col, 0));
        gg.addColorStop(st + 0.02, rgbStr(col, a));
        gg.addColorStop(Math.max(st + 0.05, 0.12 + st * 0.88), rgbStr(col, a * 0.85));
      } else {
        gg.addColorStop(0, rgbStr(col, a));
        gg.addColorStop(0.12, rgbStr(col, a * 0.85));
      }
      gg.addColorStop(0.4 + st * 0.3 + 0.12 * hold, rgbStr(far, a * (0.4 + 0.22 * hold)));
      gg.addColorStop(0.75 + 0.1 * hold, rgbStr(WATER_LIT, a * (0.1 + 0.14 * hold)));
      gg.addColorStop(1, rgbStr(WATER_LIT, 0));
      l.fillStyle = gg;
      const NF = fine || FEATHER;
      const V = this.beamVis(g, S, Sy, ppm, x, y, ang, spread * 2.02, range, st);
      for (let i = 0; i < NF; i++) {
        const sm = 0.3 + 1.7 * (i / (NF - 1));
        l.globalAlpha = 1 / NF;
        l.beginPath();
        l.moveTo(x * k, y * k);
        if (V && V.cut) {
          const a0 = ang - spread * sm,
            a1 = ang + spread * sm,
            M = 14;
          for (let q = 0; q <= M; q++) {
            const aa = a0 + ((a1 - a0) * q) / M,
              r0 = this.visAt(V, aa),
              rr = r0 < range * 0.995 ? Math.max(0, r0 + (i / (NF - 1) - 0.45) * 1.3 * ppm) : r0;
            l.lineTo((x + Math.cos(aa) * rr) * k, (y + Math.sin(aa) * rr) * k);
          }
        } /* (10.0.0) the beam stops at rock; (10.0.30) each feather layer a little further in or short of it, so the light dies into the stone over about a metre (all layers stopping 0.8 m in left one ruled dark line down the inside of every cliff) */
        else l.arc(x * k, y * k, range * k, ang - spread * sm, ang + spread * sm);
        l.closePath();
        l.fill();
      }
      l.globalAlpha = 1;
    };
    const e = g.earl;
    // (9.7.0, owner: the lamp was white at 1,300 m and blue at 1,900 m) one colour at every depth; dread dims it instead of turning it through white
    // to orange
    const beamCol = BEAM_CALM;
    /* (10.7.1, the sweep) the torch's dips under dread are timed: about a tenth of a second each, eased down and back, a few a second at uneven moments. They were a chance taken every frame, so a dip lasted one frame and came more often on a faster phone. */ const dipOf =
      (len, seed, low) => {
        const q = g.time / len + seed,
          n = Math.floor(q),
          p = q - n,
          on = Math.abs(Math.sin(n * 12.9898 + seed) * 43758.5453) % 1 < 0.22;
        return on ? 1 - (1 - low) * Math.sin(Math.PI * Math.min(1, p / 0.45)) ** 2 * (p < 0.45 ? 1 : 0) : 1;
      };
    const flick =
      (1 - 0.45 * fx.torchShift) *
      (fx.torchShift > 0.6 ? dipOf(0.28, 3.1, 0.3) : 1) *
      fx.lightPulse *
      (1 - 0.25 * (g.entDark || 0)) *
      // (5.16.0) weaker and flickering as its dark comes
      ((g.entDark || 0) > 0.15 ? 1 - 0.55 * (1 - dipOf(0.22, 7.7, 0)) * Math.min(1, g.entDark * 1.6) : 1);
    // (7.17.8, owner: he was all but invisible; then: "a faint perfect circle round him, no diffusion") the light on the diver lies
    // along his own body (an ellipse from his head to his fins, turned with him), strongest at his shoulders, and dies away on
    // a long soft curve to nothing: never a round patch, never an edge.
    // (7.17.9, owner) with the lamp OFF a trace of it stays (a fifth as strong), so his outline can always be made out in the
    // dark; very faint, so living light and the light skills are still worth having
    // (7.24.0, owner) the ellipse of light round him is gone (it lit the water, so it read as a halo): see selfDraw
    const bodyLight = (a0, vis) => {
      if (vis) visR.push(head.x, head.y, 1.2 * ppm);
    };
    if (head && e.lampOn) {
      const ang = this.lampAngle(g, e, head);
      // (7.9.1) in the slush the ice scatters the beam: it reaches less far and spreads wider, its edges lost
      const sv = this.slushHalo ? this.slushHalo.v : 0;
      // (7.11.3, owner, from deep-dive footage) a straighter beam: its cone starts behind the lens, so it leaves the lamp
      // already the lens's width and widens slowly; a soft edge from the feather; a hot core in its first few metres
      // (7.17.8, owner: "it comes out of too small a point, and fades too obviously fast") the lens is wider (the cone's apex
      // 1.5 m behind it, a little narrower, so the beam leaves about 0.6 m wide and is no wider far out), it reaches 21 m and
      // holds its strength over the middle of its length instead of dying a third of the way along
      {
        const bk = 1.5 * ppm,
          bx = head.x - Math.cos(ang) * bk,
          by = head.y - Math.sin(ang) * bk,
          rng = 21 * ppm * (e.nightSet ? 1.5 : 1) * (1 - 0.5 * sv);
        cone(
          bx,
          by,
          ang,
          rng + bk,
          0.2 * (e.nightSet ? 1.2 : 1) * (1 + 1.2 * sv),
          beamCol,
          0.95 * TORCH * flick * (1 - 0.3 * sv),
          bk / (rng + bk),
          1
        ); // (the Night Shift set: half as far again)
        cone(
          bx,
          by,
          ang,
          7.5 * ppm + bk,
          0.1,
          mixRgb(beamCol, [236, 240, 238], 0.35),
          0.5 * TORCH * flick * (1 - 0.5 * sv),
          bk / (7.5 * ppm + bk),
          0.6
        );
      }
      if (sv > 0.05) cone(head.x, head.y, ang, 12 * ppm, 0.32 * (1 + 2.6 * sv), mixRgb(beamCol, [196, 210, 220], 0.5), 0.4 * sv * TORCH * flick);
      {
        const fx2 = head.x + Math.cos(ang) * 0.9 * ppm,
          fy2 = head.y + Math.sin(ang) * 0.9 * ppm;
        {
          /* (10.0.0, owner: the round halo at his head "too geometric and perfect") the lens's spill was the one round patch of light still drawn at his head (0.9 m across, just ahead of it). It lies along the beam now, long and narrow from the lens to about 3 m out, falling away on a bell with no rim: part of the beam, never a circle. (The disc in the pass's picture at 903 m could not be made to appear again; this is the only round light left there) */ const sa2 =
              0.1 * TORCH * flick * (1 - 0.8 * beamDay),
            sr = 0.9 * ppm;
          if (sa2 > 0.02) visR.push(fx2, fy2, sr);
          l.save();
          l.translate((head.x + Math.cos(ang) * 1.45 * ppm) * k, (head.y + Math.sin(ang) * 1.45 * ppm) * k);
          l.rotate(ang);
          l.scale(1.7, 0.58);
          const sg = l.createRadialGradient(0, 0, 0, 0, 0, sr * k);
          for (let i = 0; i <= 6; i++) {
            const u = i / 6;
            sg.addColorStop(u, rgbStr(beamCol, sa2 * Math.exp(-2.6 * u * u) * (1 - u * u)));
          }
          l.fillStyle = sg;
          l.beginPath();
          l.arc(0, 0, sr * k, 0, TAU);
          l.fill();
          l.restore();
        }
        lamps.push({ x: fx2, y: fy2, r: 1.5 * ppm, a: 0.14 * TORCH * flick });
      }
      bodyLight(
        0.52 * TORCH * flick,
        true
        // (7.9.17, owner) the light only leaves the front of the lamp: a small soft spill where the beam begins, in front of the lens (was a 3.2 m pool
        // round his head that lit behind him too)
      ); /* (7.9.17) his own lamp's light, thrown back by the water, still shows him faintly as before; low and wide, so it is never a ball */
    }
    // (5.17.1) each dropped glow stick lights the water round itself, where it was let go (warm amber, about 8 m across);
    // the last 8 s it dies down, and it fades with the thing's dark like every light but his lamp
    for (const L of g.glows || []) {
      const gx = S(L.x),
        gy = Sy(L.y),
        gm = (L.adv ? 33 : 17) * ppm;
      if (gx < -gm || gx > this.W + gm || gy < -gm || gy > this.H + gm) continue;
      const fade = Math.min(1, L.t / 8) * (g.lightFade ?? 1),
        fl = 0.94 + 0.06 * Math.sin(g.time * 7.3 + L.ph) * Math.sin(g.time * 2.1),
        gr = (L.adv ? 32 : 16) * ppm,
        a = (L.adv ? 0.62 : 0.5) * fade * fl; // (6.0.1) the advanced stick twice the reach
      // (5.17.1) an even pool 16 m round: nearly flat out to half way, then falling away, with only a small bright core
      if (a > 0.02) {
        visR.push(gx, gy, gr);
        const gg = l.createRadialGradient(gx * k, gy * k, 0, gx * k, gy * k, gr * k);
        const c = L.adv
          ? [224, 232, 244]
          : [
              224, 240, 224
            ]; /* (8.8.2, owner: "their light is still mostly white") the light a stick throws is white with a little of its own colour: green for the ordinary one, blue for the advanced */ /* (8.8.1, owner: amber was "too cozy") an ordinary stick is a glow stick's own green; the advanced one stays bone white */
        gg.addColorStop(0, rgbStr(c, a));
        gg.addColorStop(0.5, rgbStr(c, a * 0.8));
        gg.addColorStop(0.8, rgbStr(c, a * 0.3));
        gg.addColorStop(1, rgbStr(c, 0));
        l.fillStyle = gg;
        l.beginPath();
        l.arc(gx * k, gy * k, gr * k, 0, TAU);
        l.fill();
      }
      radial(gx, gy, 1.6 * ppm, L.adv ? [226, 238, 255] : [226, 252, 228], 0.35 * fade * fl);
      lamps.push({ x: gx, y: gy, r: gr, a: 0.5 * fade });
    }
    // (5.16.0) a Flare: 30 m round him (or the sub), as bright near him as 100 m deep, still at the 200 m level 20 m out, gone by
    // 30 m; Flare+ brighter (as 70 m); Lighthouse as if he were at 20 m. It fades with the thing's dark (g.lightFade)
    if (g.abilLight > 0 && (g.lightFade ?? 1) * (g.abilOutK ?? 1) > 0.01) {
      // (6.0.2) each tier a visible step: Flare 28 m (near him about as bright as 100 m deep), Flare+ 45 m (as 70 m), the
      // Lighthouse 80 m, the whole screen, very bright (as 20 m water) and holding its strength far out, but still a light in
      // the dark sea: white-amber, the far corners left dimmer, no daylight blue
      const L = g.abilLight,
        lh = L >= 2,
        a0 = (L >= 2 ? 0.97 : L >= 1.5 ? 0.84 : 0.62) * ((g.lightFade ?? 1) * (g.abilOutK ?? 1)),
        col = lh ? [255, 246, 230] : [255, 226, 196];
      const fxp = e.inSub ? S(g.sub.x) : S(e.x),
        fyp = e.inSub ? Sy(g.sub.y) : Sy(e.y),
        R = (L >= 3 ? 110 : lh ? 80 : L >= 1.5 ? 45 : 28) * ppm; // (7.4.15) Pharos 110 m
      // (10.28.0, owner: "light skills have this issue where it makes the world look unnatural fake and safe. how can we change
      // that? without making it useless"; agreed: the water stays dark and what is in it shows) A skill's light was one
      // even disc to 110 m: it lifted black water to flat grey, left no shadow anywhere and showed that nothing was hiding.
      // Now it is three things. A pool of light round him, as a strong lamp makes in deep water; beyond it only a faint
      // wash out to the skill's reach, enough to tell rock from water; and the light that falls on whatever is out there:
      // every animal within reach stands in a small pool of its own, brighter the nearer it is. He still sees all that is
      // in range; the dark is still there between the shapes.
      /* the view is about 22 m across: a pool wider than a few metres is the whole screen again */
      const near = Math.min(R, (L >= 3 ? 7.5 : lh ? 6.5 : L >= 1.5 ? 5.5 : 4.5) * ppm),
        nk = near / R,
        far = L >= 3 ? 0.17 : lh ? 0.14 : L >= 1.5 ? 0.11 : 0.08,
        gg = l.createRadialGradient(fxp * k, fyp * k, 0, fxp * k, fyp * k, R * k);
      gg.addColorStop(0, rgbStr(col, a0));
      gg.addColorStop(nk * 0.45, rgbStr(col, a0 * 0.8));
      gg.addColorStop(Math.min(0.9, nk), rgbStr(col, a0 * 0.34));
      gg.addColorStop(Math.min(0.94, nk * 1.7), rgbStr(col, a0 * far));
      gg.addColorStop(0.8, rgbStr(col, a0 * far * 0.8));
      gg.addColorStop(1, rgbStr(col, 0));
      l.fillStyle = gg;
      l.beginPath();
      l.arc(fxp * k, fyp * k, R * k, 0, TAU);
      l.fill();
      {
        const m0 = e.inSub ? g.sub : e,
          Rm = R / ppm;
        for (const c of (g.fauna && g.fauna.list) || []) {
          const d = Math.hypot(c.x - m0.x, c.y - m0.y);
          if (d > Rm || d * ppm < near * 0.8) continue;
          /* the light lies along its body, a hand wider than the animal: a round pool lit a disc of water round it (a blob) */
          const sx = S(c.x),
            sy = Sy(c.y),
            bl = Math.max(0.14 + (c.len || 0.3) * 0.7, (c.len || 0.3) * 1.15),
            rl = (bl * 0.62 + 0.12) * ppm,
            rh = (bl * 0.26 + 0.12) * ppm;
          if (sx < -rl || sx > this.W + rl || sy < -rl || sy > this.H + rl) continue;
          const al = a0 * 0.7 * (1 - Math.pow(d / Rm, 2)),
            sg = l.createRadialGradient(0, 0, 0, 0, 0, rl * k);
          sg.addColorStop(0, rgbStr(col, al));
          sg.addColorStop(0.6, rgbStr(col, al * 0.7));
          sg.addColorStop(1, rgbStr(col, 0));
          l.save();
          l.translate(sx * k, sy * k);
          l.rotate(Math.abs(c.vx || 0) + Math.abs(c.vy || 0) > 0.02 ? Math.atan2(c.vy || 0, Math.abs(c.vx || 0)) * (c.vx < 0 ? -1 : 1) : 0);
          l.scale(1, rh / rl);
          l.fillStyle = sg;
          l.beginPath();
          l.arc(0, 0, rl * k, 0, TAU);
          l.fill();
          l.restore();
        }
      }
      visR.push(fxp, fyp, R);
      lamps.push({ x: fxp, y: fyp, r: R, a: a0 });
      if (lh) {
        // (7.4.9, owner) the Lighthouse pulses: every few seconds its light swells to half again as bright and settles back
        const pul = Math.pow(0.5 + 0.5 * Math.sin(g.time * 1.6), 2),
          op = l.globalCompositeOperation;
        l.globalCompositeOperation = 'lighter';
        /* (10.28.0) the pulse is the pool's, and only while the skill is opening (g.pulseK) */
        const pk = g.pulseK ?? 1,
          pg = l.createRadialGradient(fxp * k, fyp * k, 0, fxp * k, fyp * k, near * 1.4 * k);
        pg.addColorStop(0, rgbStr(col, 0.5 * a0 * pul * pk));
        pg.addColorStop(0.6, rgbStr(col, 0.3 * a0 * pul * pk));
        pg.addColorStop(1, rgbStr(col, 0));
        l.fillStyle = pg;
        l.beginPath();
        l.arc(fxp * k, fyp * k, near * 1.4 * k, 0, TAU);
        l.fill();
        l.globalCompositeOperation = op;
      }
    }
    // (7.3.0) Riptide's light: wide and soft like a Flare (owner: no small round glow), a warm bone light 40 m round him
    if (
      g.abil &&
      g.abil.activeT > 0 &&
      g.abil.def &&
      g.abil.def.speed &&
      (g.abil.def.tier === 'legendary' || g.abil.def.tier === 'mythical') &&
      (g.lightFade ?? 1) > 0.01
    ) {
      const m0 = e.inSub ? g.sub : e,
        rx = S(m0.x),
        ry = Sy(m0.y),
        R = 40 * ppm,
        a0 = 0.7 * (g.lightFade ?? 1) * Math.min(1, (g.time - (g.abil.at ?? 0)) / 0.6) * Math.min(1, g.abil.activeT / 1.2),
        col = [250, 232, 204];
      const gg = l.createRadialGradient(rx * k, ry * k, 0, rx * k, ry * k, R * k);
      gg.addColorStop(0, rgbStr(col, a0));
      gg.addColorStop(0.25, rgbStr(col, a0 * 0.9));
      gg.addColorStop(0.65, rgbStr(col, a0 * 0.45));
      gg.addColorStop(1, rgbStr(col, 0));
      l.fillStyle = gg;
      l.beginPath();
      l.arc(rx * k, ry * k, R * k, 0, TAU);
      l.fill();
      visR.push(rx, ry, R);
      lamps.push({ x: rx, y: ry, r: R, a: a0 });
    }
    // (7.4.15) Maelstrom's wake: the water he passes stays lit a little while, a trail of warm light fading behind him
    {
      const W0 = this.mythWake || (this.mythWake = []),
        A0 = g.abil && g.abil.activeT > 0 && g.abil.def && g.abil.def.wake,
        m0 = e.inSub ? g.sub : e;
      if (A0 && (!W0.length || Math.hypot(W0[W0.length - 1].x - m0.x, W0[W0.length - 1].y - m0.y) > 2.2)) W0.push({ x: m0.x, y: m0.y, t: g.time });
      while (W0.length && (g.time - W0[0].t > 2.8 || g.time < W0[0].t)) W0.shift();
      if (W0.length && (g.lightFade ?? 1) > 0.01) {
        const op = l.globalCompositeOperation;
        l.globalCompositeOperation = 'lighter';
        for (const w of W0) {
          const age = (g.time - w.t) / 2.8,
            wx = S(w.x),
            wy = Sy(w.y),
            R = (9 + 6 * age) * ppm,
            a = 0.34 * (1 - age) * (g.lightFade ?? 1);
          const wg = l.createRadialGradient(wx * k, wy * k, 0, wx * k, wy * k, R * k);
          wg.addColorStop(0, rgbStr([255, 206, 170], a));
          wg.addColorStop(1, rgbStr([255, 196, 160], 0));
          l.fillStyle = wg;
          l.beginPath();
          l.arc(wx * k, wy * k, R * k, 0, TAU);
          l.fill();
          visR.push(wx, wy, R);
        }
        l.globalCompositeOperation = op;
      }
    }
    // (7.4.15) Whalesong: light washing out across the whole screen from him as the call goes out, then gone
    if (g.songFx && (g.lightFade ?? 1) > 0.01) {
      const T = g.songFx.t,
        m0 = e.inSub ? g.sub : e,
        wx = S(m0.x) * k,
        wy = Sy(m0.y) * k,
        Rw = Math.hypot(this.W, this.H) * k * Math.min(1.2, 0.15 + T / 2.4),
        a = 0.42 * Math.max(0, 1 - T / 4) * (g.lightFade ?? 1);
      const op = l.globalCompositeOperation;
      l.globalCompositeOperation = 'lighter';
      const wg = l.createRadialGradient(wx, wy, Rw * 0.55, wx, wy, Rw);
      wg.addColorStop(0, rgbStr([210, 226, 236], 0));
      wg.addColorStop(0.75, rgbStr([214, 230, 240], a));
      wg.addColorStop(1, rgbStr([214, 230, 240], 0));
      l.fillStyle = wg;
      l.fillRect(0, 0, this.W * k, this.H * k);
      const cg = l.createRadialGradient(wx, wy, 0, wx, wy, Rw * 0.6);
      cg.addColorStop(0, rgbStr([214, 230, 240], a * 0.5));
      cg.addColorStop(1, rgbStr([214, 230, 240], 0));
      l.fillStyle = cg;
      l.fillRect(0, 0, this.W * k, this.H * k);
      l.globalCompositeOperation = op;
      visR.push(wx / k, wy / k, Rw / k);
    }
    // (6.0.9) Bioluminescence: his gear glows like a glow stick he carries, a soft even pool 16 m round him in a muted deep-sea
    // blue (not cyan); always on, the thing ignores it, and it goes out with the others when its red comes
    if (e.biolum && !e.inSub && (g.lightFade ?? 1) > 0.01) {
      const bx = S(e.x),
        by = Sy(e.y),
        gr = 16 * ppm,
        a = 0.42 * (g.lightFade ?? 1) * (0.94 + 0.06 * Math.sin(g.time * 1.3)),
        c = [128, 156, 204];
      visR.push(bx, by, gr);
      const gg = l.createRadialGradient(bx * k, by * k, 0, bx * k, by * k, gr * k);
      gg.addColorStop(0, rgbStr(c, a));
      gg.addColorStop(0.5, rgbStr(c, a * 0.8));
      gg.addColorStop(0.8, rgbStr(c, a * 0.3));
      gg.addColorStop(1, rgbStr(c, 0));
      l.fillStyle = gg;
      l.beginPath();
      l.arc(bx * k, by * k, gr * k, 0, TAU);
      l.fill();
      lamps.push({ x: bx, y: by, r: gr, a });
    }
    if (g.abilLight >= 2 && (g.lightFade ?? 1) * (g.abilOutK ?? 1) > 0.01 && g.mode === 'play') {
      // (7.4.9, owner) the Lighthouse's beams: two broad shafts of light turning slowly round him, lighting the water they cross (in the light map,
      // so they light what is there)
      const e2 = g.earl,
        bx = (e2.inSub ? S(g.sub.x) : S(e2.x)) * k,
        by = (e2.inSub ? Sy(g.sub.y) : Sy(e2.y)) * k,
        fadeL = (g.lightFade ?? 1) * (g.abilOutK ?? 1) * (g.beamK ?? 1),
        pul = 0.6 + 0.4 * lerp(0.35, Math.pow(0.5 + 0.5 * Math.sin(g.time * 1.6), 2), g.pulseK ?? 1),
        rot = g.time * 0.45,
        Rb = Math.hypot(this.W, this.H) * k;
      const op = l.globalCompositeOperation;
      l.globalCompositeOperation = 'lighter';
      for (const off of g.abilLight >= 3 ? [0, TAU / 3, (TAU * 2) / 3] : [0, Math.PI]) {
        const a = rot + off; // (7.4.15) Pharos: three beams
        if (l.createConicGradient) continue; // (7.9.3) drawn below, all at once and smooth
        const gb = l.createRadialGradient(bx, by, 0, bx, by, Rb);
        gb.addColorStop(0, rgbStr([255, 240, 214], 0.34 * pul * fadeL));
        gb.addColorStop(0.5, rgbStr([255, 236, 206], 0.2 * pul * fadeL));
        gb.addColorStop(1, rgbStr([255, 236, 206], 0));
        l.fillStyle = gb;
        for (const w of [0.32, 0.14]) {
          l.beginPath();
          l.moveTo(bx, by);
          l.arc(bx, by, Rb, a - w, a + w);
          l.closePath();
          l.fill();
        }
      } // a broad beam and its brighter core
      if (l.createConicGradient) {
        const lw = l.canvas.width,
          lh = l.canvas.height;
        l.drawImage(
          this.beamLayer(
            'lm',
            lw,
            lh,
            0.5,
            bx,
            by,
            rot,
            g.abilLight >= 3 ? [0, TAU / 3, (TAU * 2) / 3] : [0, Math.PI],
            Rb,
            [255, 240, 214],
            0.68 * pul * fadeL
          ),
          0,
          0,
          lw,
          lh
        );
      }
      l.globalCompositeOperation = op;
    }
    if (g.legend) {
      // the legendary moment: a pale light comes up on it, and fades
      const c = g.legend.c,
        kf = Math.min(1, g.legend.t / 1.5) * Math.min(1, (8 - g.legend.t) / 2.5);
      // (4.8.2) one even, pale light: as soft in the middle as at its edge (no hot spot on the fish), fading only at the rim
      const R0 = Math.max(7, c.len * 4) * ppm,
        x0 = S(c.x),
        y0 = Sy(c.y),
        A0 = 0.42 * kf;
      visR.push(x0, y0, R0);
      const lg = l.createRadialGradient(x0 * k, y0 * k, 0, x0 * k, y0 * k, R0 * k);
      lg.addColorStop(0, rgbStr([215, 232, 240], A0));
      lg.addColorStop(0.55, rgbStr([215, 232, 240], A0 * 0.92));
      lg.addColorStop(1, rgbStr([215, 232, 240], 0));
      l.fillStyle = lg;
      l.beginPath();
      l.arc(x0 * k, y0 * k, R0 * k, 0, TAU);
      l.fill();
      lamps.push({ x: x0, y: y0, r: R0, a: A0 });
    }
    this.netLamp = null;
    if (subLamps) {
      const sub = g.sub;
      const sx = S(sub.x),
        sy = Sy(sub.y);
      const cy = Math.cos(sub.yaw),
        sxs = (cy >= 0 ? 1 : -1) * Math.max(0.14, Math.abs(cy));
      const vis = Math.pow(Math.abs(cy), 0.7); // beams swing towards/away from us while turning
      const ang = sxs > 0 ? sub.tilt : Math.PI - sub.tilt;
      const rt = sub.tilt * Math.sign(sxs),
        cr = Math.cos(rt),
        sr = Math.sin(rt),
        lp = (p) => {
          const px = p[0] * sxs,
            py = p[1];
          return [sx + px * cr - py * sr, sy + px * sr + py * cr];
        }; // (7.7.0, owner) turned with the hull as it is drawn (rotate, then mirror): unturned, the lamp slid about on the bow as she pitched
      const [ax, ay] = lp(subLamps.lampA),
        [bx, by] = lp(subLamps.lampB);
      const lc = BEAM_CALM; /* (9.7.0) the sub's lamps the same colour as his own, never shifting */
      // (7.13.3, owner) the sub's lamps as his own (7.11.3): straighter beams leaving the lamp already its width (the cone's apex
      // behind the lens, nothing lit behind it), a hot core in their first metres, soft-edged; a faint flood round them
      const BR = 1 - 0.64 * (g.brineK || 0); /* (10.4.0) in the brine her lamps reach about a third as far */
      {
        const bk = 1.4 * ppm,
          sb = (x, y, a, rng, sp, c, al) => {
            const ox = x - Math.cos(a) * bk,
              oy = y - Math.sin(a) * bk;
            cone(ox, oy, a, rng + bk, sp, c, al, bk / (rng + bk));
          };
        sb(ax, ay, ang, 32 * BR * ppm, 0.24, lc, 1.15 * flick * vis);
        sb(ax, ay, ang, 8 * BR * ppm, 0.12, mixRgb(lc, [250, 250, 248], 0.4), 0.55 * flick * vis);
        cone(ax, ay, ang, 13 * BR * ppm, 0.85, lc, 0.26 * flick * vis); // diffuse flood around the main beam
        const bA = ang + 0.35 * Math.sign(sxs);
        sb(bx, by, bA, 18 * BR * ppm, 0.3, lc, 0.75 * flick * vis);
        sb(bx, by, bA, 6 * BR * ppm, 0.12, mixRgb(lc, [250, 250, 248], 0.4), 0.4 * flick * vis);
        cone(ax, ay, ang + 0.2 * Math.sign(sxs), 20 * BR * ppm, 0.42, lc, 0.5 * flick * vis);
      } /* (7.18.2, owner: a dark wedge stood between the two beams at the bow) a fan of light from the nose lamp itself, between the forward beam and the lower one, so the two join from the lamp outward */
      // light spilling around the hull: a soft neutral fill, the warm portholes, a dim stern lamp
      radial(sx, sy, 14 * ppm, [140, 165, 175], 0.2 * fx.lightPulse);
      lamps.push({ x: sx, y: sy, r: 14 * ppm, a: 0.2 * fx.lightPulse });
      radial(sx + 0.5 * sxs * ppm, sy + 0.9 * ppm, 5 * ppm, [255, 190, 120], 0.4 * fx.lightPulse);
      {
        const q = subLamps.stern ? lp(subLamps.stern) : [sx - 4.8 * sxs * ppm, sy - 0.4 * ppm];
        radial(q[0], q[1], 7 * ppm, [206, 200, 182], 0.15 * fx.lightPulse);
      } /* (10.0.0) at her picture's own stern lamp; (10.0.30) bone, as every work lamp: it was amber, which reads as orange in the dark */
      if (vis < 0.6) radial(ax, ay, 6 * ppm, lc, (0.6 - vis) * 1.2 * flick); // the lamps face us mid-turn
      // the net light (2.5.1): a work lamp low on her stern, aimed back down the trawl, lit only while the
      // net is out (and the lights are on)
      const tn = g.subNet;
      if (tn && tn.phase !== 'torn') {
        const nx = sx - 4.6 * sxs * ppm,
          ny = sy + 0.7 * ppm,
          mx3 = S(tn.mx),
          my3 = Sy(tn.my);
        const na = Math.atan2(my3 - ny, mx3 - nx),
          nd = Math.hypot(mx3 - nx, my3 - ny);
        cone(nx, ny, na, nd + 9 * ppm, 0.42, [235, 232, 215], 0.85 * flick);
        radial(mx3, my3, 6 * ppm, [235, 232, 215], 0.35 * flick);
        lamps.push({ x: mx3, y: my3, r: 6 * ppm, a: 0.35 * flick });
        this.netLamp = [nx, ny, na, nd + 9 * ppm];
      } else this.netLamp = null;
    }
    // (3.0.0) the research station: its windows and dome, cool and white, and the docking light
    const Sn = g.world.station,
      // (7.37.0, owner) after the story's end Station 7 is dark: no windows, no docking light
      stDark = !!(g.profile && g.profile.story && g.profile.story.ended);
    if (Sn && !stDark) {
      const sx2 = S(Sn.x),
        sy2 = Sy(Sn.y - STATION_TOP - 2);
      if (sx2 > -800 && sx2 < this.W + 800 && sy2 > -800 && sy2 < this.H + 800) {
        radial(S(Sn.x - 5.5), sy2, 8 * ppm, [210, 235, 232], 0.3);
        radial(S(Sn.x + 4.6), sy2, 7 * ppm, [210, 235, 232], 0.28);
        radial(sx2, sy2, 5 * ppm, [170, 220, 215], 0.3);
        radial(S(Sn.x + 10), Sy(Sn.y - STATION_TOP - 3.2), 4 * ppm, [255, 200, 110], 0.5);
        lamps.push({ x: sx2, y: sy2, r: 10 * ppm, a: 0.5 });
      }
    }
    // (10.0.0, owner: "jolly and flat and yellow and bright") Dave's Haul's own lights, each where the baked picture has
    // its glass (js/haul.js HAUL): the two windows and the four caged work lamps (over the catch, the sign, the hatch
    // and the gun rack), bone white with a little warmth, never amber; the mast's red blink is gone (red is danger, and nothing blinks)
    const Dh = g.world.dave;
    if (Dh) {
      const hx = S(Dh.x),
        hy = Sy(Dh.y - 3.3);
      if (hx > -600 && hx < this.W + 600 && hy > -600 && hy < this.H + 600) {
        for (const [px, py] of HAUL.ports) radial(S(Dh.x + px), Sy(Dh.y - py), 6 * ppm, [232, 224, 200], 0.62);
        lamps.push({ x: S(Dh.x - 0.6), y: hy, r: 8 * ppm, a: 0.5 });
        for (const [lx, ly, kx, ky] of HAUL.lamps) {
          radial(S(Dh.x + lx + kx * 1.6), Sy(Dh.y - ly - ky * 1.6), 6.6 * ppm, [228, 226, 212], 0.4);
          radial(S(Dh.x + lx), Sy(Dh.y - ly), 1.2 * ppm, [228, 226, 212], 0.5);
        } /* each throws its pool where it looks, and its glass shows */
      }
    }
    // (5.15.5) each landmark lights its own water: within about 50 m the dark lifts to roughly the 350 m level (Dave's
    // warm, the station cool white), fading smoothly to nothing at the edge so it can be seen from further off; the old
    // one's place is lit less, nearer the 600 m level, and colder, so it never feels welcoming
    const pool = (wx, wy, R, col, a) => {
      const x = S(wx),
        y = Sy(wy),
        r = R * ppm;
      if (x < -r || x > this.W + r || y < -r || y > this.H + r) return;
      const gg = l.createRadialGradient(x * k, y * k, 0, x * k, y * k, r * k);
      gg.addColorStop(0, rgbStr(col, a));
      gg.addColorStop(0.4, rgbStr(col, a * 0.8));
      gg.addColorStop(0.75, rgbStr(col, a * 0.32));
      gg.addColorStop(1, rgbStr(col, 0));
      l.fillStyle = gg;
      l.beginPath();
      l.arc(x * k, y * k, r * k, 0, TAU);
      l.fill();
      visR.push(x, y, r * 0.6);
    };
    if (Dh) pool(Dh.x, Dh.y - 4, 50, [220, 218, 206], 0.3); /* (10.0.0) bone, not amber, and a little less: its own lamps light it */
    if (Sn) pool(Sn.x, Sn.y - STATION_TOP, 50, [205, 228, 226], 0.42);
    pool(CAVE.x + 14, CAVE.y, 50, [150, 178, 190], 0.2);
    for (const lt of g.world.lanterns) {
      const x = S(lt.x),
        y = Sy(lt.y);
      if (x < -400 || x > this.W + 400 || y < -400 || y > this.H + 400) continue;
      const r = (6 + 7 * lt.charge + lt.active * 3) * ppm;
      radial(x, y, r, hsl(lt.hue, 0.6, 0.6), 0.75 * (0.4 + 0.6 * lt.charge));
    }
    for (const p of g.world.pickups) {
      if (p.taken) continue;
      if (p.type === 'sapphire') {
        const x = S(p.x),
          y = Sy(p.y);
        if (x < -100 || x > this.W + 100 || y < -100 || y > this.H + 100) continue;
        // (Prospector: sapphires shine from farther off)
        radial(x, y, 1.6 * (1 + 0.8 * (e.prospector || 0)) * ppm, [80, 120, 255], 0.5 + 0.1 * (e.prospector || 0));
      }
    }
    if (this.escaW) {
      radial(S(this.escaW.x), Sy(this.escaW.y), 11 * ppm, [190, 216, 200], 0.55 + 0.08 * Math.sin(g.time * 1.7));
      radial(S(this.escaW.x + 4), Sy(this.escaW.y + 4), 22 * ppm, [150, 180, 170], 0.22);
      /* (6.1.4) softer, bone-green, not cyan */ radial(S(TABLE.x0 + 10), Sy(TABLE.y - 3), 18 * ppm, [140, 200, 225], 0.45);
      lamps.push({ x: S(TABLE.x0 + 10), y: Sy(TABLE.y - 3), r: 18 * ppm, a: 0.45 });
    } // (3.0.0) and further: the sea round her, and her table
    for (const v of g.world.vents) {
      const x = S(v.x),
        y = Sy(v.y - v.h);
      if (x < -500 || x > this.W + 500 || y < -500 || y > this.H + 500) continue;
      radial(
        x,
        y,
        3.2 * ppm,
        [150, 34, 28],
        0.2 + 0.05 * Math.sin(g.time * 3 + v.phase)
      ); /* (10.8.0, the pass of 1 January: "the whole frame washed rust-orange") a vent's mouth is a small dull ember of the deep red, a few metres of it; six of them, each an orange light nine metres across under a brown haze twenty across, had washed the whole field orange */
    }
    this.storyBeams = (this.extraLights || []).filter((L) => L.ang != null);
    for (const L of this.extraLights || []) {
      if (L.ang != null)
        cone(
          L.x,
          L.y,
          L.ang,
          L.r,
          L.spread || 0.3,
          L.col,
          L.a,
          0,
          L.hold || 0,
          40
        ); /* (8.7.0, owner: "clearly different wedges of light... I like the light a lot better from the flashlight or the sub") a story beam is the same beam as his lamp's: one gradient fanned in many thin layers, in the light map */
      else radial(L.x, L.y, L.r, L.col, L.a);
    }
    this.extraLights = [];
    if (this.slushHalo && head && (e.lampOn || g.abilLight > 0)) {
      // (7.9.1, owner) the ice in the water scatters his light: one soft glow, long along the beam and fading smoothly into it (no ring, no edge
      // between them)
      const v = this.slushHalo.v,
        lamp = e.lampOn,
        ang = lamp ? this.lampAngle(g, e, head) : 0,
        R = (3 + 9 * v) * ppm,
        off = lamp ? R * 0.5 : 0,
        a = 0.02 + 0.07 * v * v; /* (7.9.7, owner) the ice is nearly clear: it lets the light through, scattering only a little back */
      l.save();
      l.translate((head.x + Math.cos(ang) * off) * k, (head.y + Math.sin(ang) * off) * k);
      l.rotate(ang);
      l.scale(lamp ? 1.7 : 1, 1);
      const gg = l.createRadialGradient(0, 0, 0, 0, 0, R * k);
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        gg.addColorStop(u, rgbStr([150, 182, 196], a * Math.exp(-3.2 * u * u) * (1 - u * u)));
      }
      l.fillStyle = gg;
      l.beginPath();
      l.arc(0, 0, R * k, 0, TAU);
      l.fill();
      l.restore();
    } // (7.9.0) milky: the ice in the water scatters his light back round him // (7.9.0) the lantern, the wreck's light
    for (const p of glowPts) {
      const [x, y, col, r, gk = 1, core] = p;
      if (core === undefined) {
        radial(x, y, gk < 1 ? r * 2.5 : Math.max(r * 2.5, ppm * 0.8), hexToRgb(col), 0.7 * fx.bioPulse * gk);
        continue;
      }
      // a living light washes out under a lamp: the body's own colours and detail show instead
      const dim = (p[6] = 1 - 0.8 * this.litAt(x, y));
      const a = 0.4 * BIO_BRIGHT * fx.bioPulse * gk * dim;
      if (a < 0.01) continue;
      if (r * 1.8 * k < 3) {
        l.fillStyle = rgbStr(hexToRgb(col), a * 0.4);
        l.beginPath();
        l.arc(x * k, y * k, Math.max(1, r * 1.8 * k), 0, TAU);
        l.fill();
      } else radial(x, y, r * 1.8, hexToRgb(col), a); // just enough to hint at the body around it
    }
    // caustic dapples near the surface by day
    if (g.dayEff > 0.3 && cam.y < 40) {
      const a = 0.12 * g.dayEff;
      // one dapple per 4 m of seafloor, keyed to its world cell so it never jumps as the camera moves
      const k0 = Math.floor(viewLeft(cam) / 4) - 2,
        k1 = Math.ceil(viewRight(cam) / 4) + 2;
      for (let k = k0; k <= k1; k++) {
        const wx = k * 4 + Math.sin(g.time * 0.7 + k * 1.3) * 1.5;
        const fy = g.world.floorAt(wx);
        if (fy > 40) continue;
        radial(S(wx), Sy(fy) - ppm * 0.3, ppm * 1.6, [255, 255, 240], a * (0.5 + 0.5 * Math.sin(g.time * 2 + k * 1.7)));
      }
    }
    if (GLm) GLm.end();
    this.lightPic = GLm ? GLm.canvas : this.lc; // (9.14.0) what the multiply lays over the world
  },

  // a soft round glow of one colour (kind 0: a halo fading out; kind 1: a glare, white at the heart)
  glowSprite(col, kind) {
    const q = (v) => Math.round(v / 8) * 8,
      key = `${kind}:${q(col[0])},${q(col[1])},${q(col[2])}`;
    const m = this.glowSprites || (this.glowSprites = new Map());
    let c = m.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = c.height = 64;
      const x = c.getContext('2d'),
        gg = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      const cc = [q(col[0]), q(col[1]), q(col[2])];
      if (kind) {
        gg.addColorStop(0, rgbStr([255, 255, 255], 1));
        gg.addColorStop(0.25, rgbStr(cc, 0.5));
        gg.addColorStop(1, rgbStr(cc, 0));
      } else {
        gg.addColorStop(0, rgbStr(cc, 1));
        gg.addColorStop(1, rgbStr(cc, 0));
      }
      x.fillStyle = gg;
      x.fillRect(0, 0, 64, 64);
      m.set(key, c);
      if (m.size > 200) m.delete(m.keys().next().value);
    }
    return c;
  },

  // a beam's haze, pointing along +x from the middle of a 512 px square (range 256 px)
  coneSprite(col, spread, st = 0, fine = 0) {
    // (7.11.3) st: the fraction of its length behind the lens, left dark (a straighter beam); (8.7.0, owner: "the light rays individually are still
    // quite visible") fine: many more layers, for a wide long beam whose ten fan edges could be counted
    const q = (v) => Math.round(v / 12) * 12,
      key = `${spread}:${st.toFixed(2)}:${q(col[0])},${q(col[1])},${q(col[2])}:${fine}`;
    const m = this.coneSprites || (this.coneSprites = new Map());
    let c = m.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = c.height = 512;
      const x = c.getContext('2d'),
        cc = [q(col[0]), q(col[1]), q(col[2])],
        far = mixRgb(cc, WATER_LIT, 0.7);
      const gg = x.createRadialGradient(256, 256, 0, 256, 256, 256);
      if (st > 0) {
        gg.addColorStop(0, rgbStr(cc, 0));
        gg.addColorStop(st, rgbStr(cc, 0));
        gg.addColorStop(Math.min(0.98, st + 0.03), rgbStr(cc, 1));
        gg.addColorStop(Math.min(0.99, st + 0.3 * (1 - st)), rgbStr(far, 0.45));
      } else {
        gg.addColorStop(0, rgbStr(cc, 1));
        gg.addColorStop(0.3, rgbStr(far, 0.45));
      }
      gg.addColorStop(1, rgbStr(WATER_LIT, 0));
      x.fillStyle = gg;
      const n = fine || FEATHER;
      for (let i = 0; i < n; i++) {
        const sm = 0.3 + 1.6 * (i / (n - 1));
        x.globalAlpha = 1 / n;
        x.beginPath();
        x.moveTo(256, 256);
        x.arc(256, 256, 256, -spread * sm, spread * sm);
        x.closePath();
        x.fill();
      }
      m.set(key, c);
      if (m.size > 60) m.delete(m.keys().next().value);
    }
    return c;
  },

  drawGlows(g, S, Sy, ppm, head, subLamps, glowPts, horizon, dayEff) {
    const ctx = this.ctx,
      cam = this.cam,
      fx = g.fx,
      t = g.time;
    // (5.16.0) Dash: while it waits the screen greys (the world slowed), and after it the water shows where he went: a pale
    // streak (Dash), with swirls curling off it and a trail of bubbles (Dash+), the water bent round the path and motes
    // drifting in it (Undertow)
    if (g.dashAim || g.siphonAim) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(36,40,40,0.38)';
      ctx.fillRect(0, 0, this.W, this.H);
      ctx.restore();
    }
    // (7.6.8, owner) no tube, no rings, no round glows: the water torn along his path. Tapered slivers of foam lie along
    // it, brightest where he arrived, spreading and fading; from Dash+ small curls of churned water peel off its sides,
    // tapering as they turn; Undertow leaves sharp specks swirling in its wake (the bubbles are the world's own)
    if (g.dashFx) {
      const D = g.dashFx,
        a = Math.max(0, 1 - D.t / 1.2),
        x0 = S(D.x0),
        y0 = Sy(D.y0),
        x1 = S(D.x1),
        y1 = Sy(D.y1),
        Lp = Math.hypot(x1 - x0, y1 - y0) || 1,
        ux = (x1 - x0) / Lp,
        uy = (y1 - y0) / Lp,
        nx = -uy,
        ny = ux;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      const n = 10 + 6 * D.tier,
        spread = ppm * (0.25 + 0.2 * D.tier) * (1 + D.t * 1.5);
      for (let i = 0; i < n; i++) {
        const k = (i * 0.618) % 1,
          j = Math.sin(i * 12.9898) * 0.5 + 0.5,
          px = x0 + (x1 - x0) * k + nx * (j - 0.5) * spread * 2,
          py = y0 + (y1 - y0) * k + ny * (j - 0.5) * spread * 2,
          ln = ppm * (0.5 + j * 1.1) * (0.7 + k * 0.6),
          al = a * (0.25 + 0.5 * k);
        const gr = ctx.createLinearGradient(px - ux * ln, py - uy * ln, px, py);
        gr.addColorStop(0, 'rgba(214,226,214,0)');
        gr.addColorStop(1, `rgba(220,232,222,${al.toFixed(3)})`);
        ctx.strokeStyle = gr;
        ctx.lineWidth = Math.max(0.8, ppm * 0.05 * (1 + j));
        ctx.beginPath();
        ctx.moveTo(px - ux * ln, py - uy * ln);
        ctx.lineTo(px, py);
        ctx.stroke();
      }
      if (D.tier >= 2)
        for (let i = 1; i <= 4 + D.tier; i++) {
          const k = i / (5 + D.tier),
            sd = i % 2 ? 1 : -1,
            cx2 = x0 + (x1 - x0) * k + nx * sd * spread,
            cy2 = y0 + (y1 - y0) * k + ny * sd * spread,
            r0 = ppm * (0.35 + 0.15 * D.tier) * (0.7 + D.t),
            base = Math.atan2(-uy, -ux);
          for (let q = 0; q < 10; q++) {
            const t0 = q / 10,
              t1 = (q + 1) / 10,
              a0 = base + sd * t0 * 4.2,
              a1 = base + sd * t1 * 4.2,
              ra = r0 * (1 - t0 * 0.7),
              rb = r0 * (1 - t1 * 0.7);
            ctx.strokeStyle = `rgba(206,220,208,${(0.4 * a * (1 - t0)).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.6, ppm * 0.06 * (1 - t0));
            ctx.beginPath();
            ctx.moveTo(cx2 + Math.cos(a0) * ra, cy2 + Math.sin(a0) * ra);
            ctx.lineTo(cx2 + Math.cos(a1) * rb, cy2 + Math.sin(a1) * rb);
            ctx.stroke();
          }
        }
      if (D.tier >= 3) {
        ctx.strokeStyle = D.tier >= 4 ? `rgba(255,170,110,${(0.8 * a).toFixed(3)})` : `rgba(232,220,180,${(0.75 * a).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.7, ppm * 0.03);
        for (let i = 0; i < 22 + 10 * (D.tier - 3); i++) {
          const k = (i * 0.381) % 1,
            j = Math.sin(i * 7.31) * 0.5 + 0.5,
            sw = D.t * (1.2 + j) * (i % 2 ? 1 : -1),
            px = x0 + (x1 - x0) * k + nx * (j - 0.5) * spread * 3 + Math.cos(sw * 2 + i) * ppm * 0.4,
            py = y0 + (y1 - y0) * k + ny * (j - 0.5) * spread * 3 + Math.sin(sw * 2 + i) * ppm * 0.4 - D.t * ppm * 0.4 * (D.tier >= 4 ? 1 : 0),
            ln = ppm * 0.14;
          ctx.beginPath();
          ctx.moveTo(px - Math.cos(sw + i) * ln, py - Math.sin(sw + i) * ln);
          ctx.lineTo(px + Math.cos(sw + i) * ln, py + Math.sin(sw + i) * ln);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    // (5.16.0) Echo: for 3 s the whole sea becomes one great sonar scope round him: the water dims a little, range rings
    // spread out from him, and a sweep goes round once, in the scope's own dim olive phosphor
    if (g.echoSweep != null) {
      const T0 = g.echoSweep,
        ex0 = S(g.earl.x),
        ey0 = Sy(g.earl.y),
        Rm = Math.hypot(this.W, this.H),
        a = Math.min(1, T0 / 0.4) * Math.min(1, (3 - T0) / 0.8);
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = `rgba(4,10,8,${(0.32 * a).toFixed(3)})`;
      ctx.fillRect(0, 0, this.W, this.H);
      for (let i = 1; i <= 6; i++) {
        const rr = (((T0 / 3) * 1.4 + i / 6 - 0.2) % 1.2) * Rm * 0.8;
        if (rr <= 0) continue;
        ctx.strokeStyle = `rgba(150,190,130,${(0.22 * a * (1 - rr / Rm)).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(ex0, ey0, rr, 0, TAU);
        ctx.stroke();
      }
      const ang = -Math.PI / 2 + (T0 / 3) * TAU,
        sw = ctx.createRadialGradient(ex0, ey0, 0, ex0, ey0, Rm);
      sw.addColorStop(0, `rgba(170,210,140,${(0.11 * a).toFixed(3)})`);
      sw.addColorStop(1, 'rgba(170,210,140,0)');
      ctx.fillStyle = sw;
      ctx.beginPath();
      ctx.moveTo(ex0, ey0);
      ctx.arc(ex0, ey0, Rm, ang - 0.5, ang);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(200,230,170,${(0.28 * a).toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ex0, ey0);
      ctx.lineTo(ex0 + Math.cos(ang) * Rm, ey0 + Math.sin(ang) * Rm);
      ctx.stroke();
      ctx.restore();
    }
    // (5.15.5) the landmarks' light in the water itself: a soft haze, as the lamps' beams make, so the lit water round
    // Dave's, the station and the old one's place shows from a way off (the light map only lights what is drawn there)
    {
      const haze = (wx, wy, R, col, a) => {
        const x = S(wx),
          y = Sy(wy),
          r = R * ppm;
        if (x < -r || x > this.W + r || y < -r || y > this.H + r) return;
        const gg = ctx.createRadialGradient(x, y, 0, x, y, r);
        gg.addColorStop(0, rgbStr(col, a));
        gg.addColorStop(0.4, rgbStr(col, a * 0.6));
        gg.addColorStop(0.8, rgbStr(col, a * 0.15));
        gg.addColorStop(1, rgbStr(col, 0));
        ctx.fillStyle = gg;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      };
      const Dh = g.world.dave,
        Sn = g.world.station;
      if (Dh) haze(Dh.x, Dh.y - 4, 50, [58, 60, 58], 0.46); /* (10.0.0) a grey haze: it was olive-brown */
      if (Sn && Sn.y > 250 && !(g.profile && g.profile.story && g.profile.story.ended))
        haze(Sn.x, Sn.y - STATION_TOP, 50, [50, 70, 74], 0.45); /* (7.37.0) dark after the story ends */
      haze(CAVE.x + 14, CAVE.y, 50, [34, 48, 54], 0.4);
      // (7.0.0) the deep places show themselves faintly, each in its own light: the vents' mouths a dull warm heat, the
      // brine pool a cool sheen on its surface, the whale fall the pale glow of the mats on its bones
      for (const v of g.world.vents)
        haze(
          v.x,
          v.y - v.h * 0.8,
          6 + v.h,
          [56, 50, 50],
          0.16
        ); /* (10.8.0) a faint warm grey, so a chimney can just be made out: never a brown wash */
      {
        const B = g.world.brine;
        if (B) haze((B.x0 + B.x1) / 2, B.y, (B.x1 - B.x0) * 0.7 + 10, [60, 96, 104], 0.28);
      }
      // (7.36.0, owner) no haze at the whale fall: pale weathered bone, seen only where a light falls on it
      if (g.abilLight > 0 && (g.lightFade ?? 1) * (g.abilOutK ?? 1) > 0.01) {
        const e0 = g.earl,
          L = g.abilLight;
        haze(
          e0.inSub ? g.sub.x : e0.x,
          e0.inSub ? g.sub.y : e0.y,
          /* (10.28.0) the light in the water itself is only what glares back near him, as in real footage of a strong lamp in
             deep water: it reached 28 to 80 m and was the grey wash over the whole screen */
          L >= 2 ? 7 : L >= 1.5 ? 6 : 5,
          L >= 2 ? [120, 110, 90] : [70, 64, 56],
          (L >= 2 ? 0.14 : L >= 1.5 ? 0.3 : 0.26) * ((g.lightFade ?? 1) * (g.abilOutK ?? 1))
        ); /* (6.0.12) the Lighthouse: only a faint warm haze, so its light falls on the scene instead of greying it */ /* (6.0.2) its reach by tier */
      }
    } // (5.16.0) the Flare's light in the water itself
    // god rays near the surface
    // (7.0.0) on a phone too, a little fainter: drawn at a quarter size every other frame, they cost little
    const rayStrength = (this.phone ? 0.7 : 1) * dayEff * clamp(1 - cam.y / 110, 0, 1) * (1 - fx.darken * 0.7);
    if (rayStrength > 0.01) {
      // drawn into a quarter-size picture (they are soft: nothing is lost) and laid over the scene
      // in one go; remade every other frame, shifted with the camera in between
      const RC = this.rayC || (this.rayC = document.createElement('canvas'));
      const rw = Math.ceil(this.W / 2),
        rh = Math.ceil(
          this.H / 2
        ); /* (10.0.2) half size and made every frame: at a quarter, remade every other frame and slid with the camera in between, a crisp streak was one pixel wide, stepped at 30 a second and left bare strips at the screen's edges while the view moved */
      this.rayN = (this.rayN || 0) + 1;
      const remake = true; /* painted every frame (10.0.3); the test that stood here could never be false */
      if (remake) {
        if (RC.width !== rw || RC.height !== rh) {
          RC.width = rw;
          RC.height = rh;
        }
        const rctx = RC.getContext('2d');
        rctx.setTransform(1, 0, 0, 1, 0, 0);
        rctx.globalCompositeOperation = 'source-over';
        rctx.clearRect(0, 0, rw, rh);
        rctx._rayK = 0.5;
        rctx.globalCompositeOperation = 'lighter';
        this.drawRays(rctx, S, Sy, ppm, cam, t, rayStrength, g);
        this.rayCam = { x: cam.x, y: cam.y, ppm };
      }
      const ox = (this.rayCam.x - cam.x) * ppm,
        oy = (this.rayCam.y - cam.y) * ppm;
      ctx.drawImage(RC, ox, oy, rw * 2, rh * 2);
    }
    const beamCol = BEAM_CALM; // (9.7.0) one colour
    const amb = ambientAt(g.earl.y, g.dayEff);
    const haze = clamp(1 - amb * 1.6, 0, 1);
    // faint scattered light inside the beam (soft-edged), plus the particles it catches
    // the scattered light in a beam: a feathered cone made once per beam shape and colour, then
    // turned, scaled and faded per frame (one image instead of a dozen gradient fills)
    const coneHaze = (x, y, ang, range, spread, col, a, st = 0, fine = 0) => {
      // (7.14.0) in dark water the beam's own scattered light is seen at the adapted eye's strength; (7.24.0) a third stronger in the dark, nearly
      // gone in bright water
      a *= (1 + 1.5 * ((this.lampGain || 1) - 1)) * (1.35 - 1.2 * (this.beamDay || 0));
      if (a <= 0.002) return;
      const c = this.coneSprite(col, spread, st, fine);
      ctx.save();
      {
        const V = this.beamVis(g, S, Sy, ppm, x, y, ang, spread * 2.02, range, st);
        if (V && V.cut) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          for (let q = 0; q < V.r.length; q++) {
            const aa = V.a0 + q * V.da;
            ctx.lineTo(x + Math.cos(aa) * V.r[q], y + Math.sin(aa) * V.r[q]);
          }
          ctx.closePath();
          ctx.clip();
        }
      } /* (10.0.0) no haze behind a wall */
      ctx.translate(x, y);
      ctx.rotate(ang);
      const k = range / 256;
      ctx.scale(k, k);
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(c, -256, -256);
      ctx.restore();
    };
    const motes = (x, y, ang, range, spread, col, a) => {
      // (7.11.3, owner) on phones too (half as many): the specks the beam catches are what show the water is there
      // the same deterministic particle field as the marine snow, but finer, lit only inside the cone
      a *= 1 + 1.3 * clamp((cam.y - 250) / 900, 0, 1); // (4.28) in the dark the light catches more: the beam is what there is to see
      const rm = range / ppm,
        cell = 0.9;
      const wx = cam.x + (x - this.W / 2) / ppm,
        wy = cam.y + (y - this.H / 2) / ppm;
      const i0 = Math.floor((wx - rm) / cell),
        i1 = Math.ceil((wx + rm) / cell);
      const j0 = Math.floor(Math.max(0.5, wy - rm) / cell),
        j1 = Math.ceil((wy + rm) / cell);
      const ca = Math.cos(ang),
        sa = Math.sin(ang),
        cosS = Math.cos(spread);
      for (let i = i0; i <= i1; i++)
        for (let j = j0; j <= j1; j++) {
          const h = Math.abs(Math.sin(i * 91.7 + j * 47.3) * 24634.6345) % 1;
          if (h > (this.lite ? 0.25 : this.quality < 0.85 ? 0.3 : 0.5)) continue; // fewer specks when frames run slow, and on phones
          const h2 = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43758.5453) % 1;
          const px = i * cell + h * cell + Math.sin(t * 0.4 + h * 20) * 0.25;
          const pyq = (h2 * cell + t * 0.04 * (0.4 + h)) % cell,
            py = j * cell + pyq,
            wrapK = Math.min(
              1,
              pyq / (cell * 0.12),
              (cell - pyq) / (cell * 0.12)
            ); /* (10.7.1, the sweep) a speck fades out before it is set back to the top of its cell and in again after */
          const dx = px - wx,
            dy = py - wy,
            d = Math.hypot(dx, dy);
          if (d > rm || d < 0.3) continue;
          if (g.world && !g.tunnel && py >= g.world.floorAt(px)) continue; /* (10.0.0) no specks inside the rock */
          const c = (dx * ca + dy * sa) / d;
          if (c < cosS) continue;
          const edge = (c - cosS) / (1 - cosS);
          const fall = 1 - d / rm;
          const tw = 0.55 + 0.45 * Math.sin(t * (1.5 + h * 3) + h2 * 30);
          const al = a * fall * fall * Math.min(1, edge * 2.5) * tw * wrapK * (1 + 1.4 * Math.max(0, 1 - d / 3.5)); // (7.11.3) brightest by the lens
          if (al < 0.02) continue;
          ctx.fillStyle = rgbStr(d < rm * 0.35 ? col : mixRgb(col, WATER_LIT, 0.5), al);
          const sz = Math.max(0.8, ppm * (0.012 + h2 * 0.016)); // (7.11.3, owner) tiny, as in deep footage
          ctx.fillRect(S(px), Sy(py), sz, sz);
        }
      // (10.0.0, owner: "specks in the beam that are alive (not snow: they dart and dazzle), some glowing") Besides the snow,
      // a few living things the beam catches: copepods and the like. Rare (one cell of water in seven or so, 2.6 m cells),
      // each on its own clock: it hangs a second or three with the smallest tremble, then darts a short way (a fifth of a
      // second, easing out) to its next place, and as it turns the light flashes off it. About a third make their own blue
      // light: those wink when they jump and show even at the beam's soft edge. A sharp point and, while it darts, a hair of
      // a streak behind it; never a blob. No memory kept: places come from the cell and the count of its jumps
      {
        const CL = 2.6,
          dn = 0.09 + 0.07 * clamp((cam.y - 30) / 250, 0, 1),
          hs = (p0, q0, r0) => {
            const v = Math.sin(p0 * 127.1 + q0 * 311.7 + r0 * 74.7) * 43758.5453;
            return v - Math.floor(v);
          };
        const a0 = Math.floor((wx - rm) / CL) - 1,
          a1 = Math.ceil((wx + rm) / CL) + 1,
          b0 = Math.floor(Math.max(0.5, wy - rm) / CL) - 1,
          b1 = Math.ceil((wy + rm) / CL) + 1;
        for (let i = a0; i <= a1; i++)
          for (let j = b0; j <= b1; j++) {
            const h = hs(i, j, 1);
            if (h > dn) continue;
            const hb = hs(i, j, 2),
              per = 1.3 + hb * 2.6,
              tt = t / per + h * 90,
              n = Math.floor(tt),
              sec = (tt - n) * per,
              u = Math.min(1, sec / 0.2),
              ez = 1 - (1 - u) * (1 - u) * (1 - u);
            const x0 = hs(i + n * 0.37, j, 3),
              y0 = hs(i, j + n * 0.37, 4),
              x1 = hs(i + (n + 1) * 0.37, j, 3),
              y1 = hs(i, j + (n + 1) * 0.37, 4); // where it was, where it is going
            const px = (i + 0.5) * CL + (x0 + (x1 - x0) * ez - 0.5) * 2.4 + Math.sin(t * 6.3 + h * 50) * 0.012,
              py = (j + 0.5) * CL + (y0 + (y1 - y0) * ez - 0.5) * 1.8 + Math.cos(t * 5.1 + hb * 50) * 0.012;
            const dx = px - wx,
              dy = py - wy,
              d = Math.hypot(dx, dy);
            if (d > rm || d < 0.4) continue;
            const c = (dx * ca + dy * sa) / d;
            if (c < cosS) continue;
            const glow = hb > 0.66,
              edge = Math.min(1, ((c - cosS) / (1 - cosS)) * 3),
              fall = 1 - d / rm,
              flash = Math.exp(-sec / 0.28),
              wink = Math.pow(Math.max(0, Math.sin(t * (1.1 + h * 9) + hb * 40)), 14);
            const al = Math.min(1, a * (glow ? Math.max(edge, 0.45) : edge) * (0.35 + 0.65 * fall) * (0.5 + 1.5 * flash + (glow ? 1.1 : 0.6) * wink));
            if (al < 0.03) continue;
            const cc = glow ? [132, 190, 255] : [232, 238, 228],
              X = S(px),
              Y = Sy(py),
              sz = Math.max(1, ppm * 0.02);
            if (u < 1) {
              const lx = (x1 - x0) * 2.4 * (1 - ez) * ppm * 0.5,
                ly = (y1 - y0) * 1.8 * (1 - ez) * ppm * 0.5;
              ctx.strokeStyle = rgbStr(cc, al * 0.45);
              ctx.lineWidth = Math.max(0.6, sz * 0.5);
              ctx.beginPath();
              ctx.moveTo(X + sz / 2 - lx, Y + sz / 2 - ly);
              ctx.lineTo(X + sz / 2, Y + sz / 2);
              ctx.stroke();
            }
            ctx.fillStyle = rgbStr(cc, al);
            ctx.fillRect(X, Y, sz, sz);
            if (glow && flash + wink > 0.5) {
              ctx.fillStyle = rgbStr([220, 236, 255], Math.min(1, al * 0.9));
              ctx.fillRect(X + sz * 0.25, Y + sz * 0.25, sz * 0.5, sz * 0.5);
            }
          }
      }
    };
    // halos and glares: soft round sprites made once per colour, scaled and faded per use
    const halo = (x, y, r, col, a) => {
      if (a <= 0.003 || r < 0.5) return;
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(this.glowSprite(col, 0), x - r, y - r, r * 2, r * 2);
      ctx.globalAlpha = 1;
    };
    const glare = (x, y, col, a, rm = 0.5) => {
      if (a <= 0.003) return;
      const r = ppm * rm;
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(this.glowSprite(col, 1), x - r, y - r, r * 2, r * 2);
      ctx.globalAlpha = 1;
    };
    const e = g.earl;
    const lp = fx.lightPulse * (1 - 0.45 * fx.torchShift); // (9.7.0) dread dims the haze as it dims the beam
    /* (10.8.0) the old "far living lights" of 4.28 are gone: they were kept in the screen's pixels (so they rode with the view), handed colours in the wrong form, and never drawn on a phone. render.js farLights is the one that does the job. */
    // (8.7.0, owner) the story's beams seen in the water as his own lamp's is: the same feathered haze and the specks it catches
    if (haze > 0)
      for (const L of this.storyBeams || []) {
        coneHaze(L.x, L.y, L.ang, L.r, L.spread || 0.3, L.col, 0.16 * L.a * haze, 0, 64);
        coneHaze(L.x, L.y, L.ang, L.r * 0.4, (L.spread || 0.3) * 0.5, mixRgb(L.col, [240, 242, 240], 0.4), 0.16 * L.a * haze, 0, 64);
        if (!this.lite || L.motes) motes(L.x, L.y, L.ang, L.r * 0.8, (L.spread || 0.3) * 1.1, L.col, 0.7 * L.a * haze);
      }
    if (head && e.lampOn && haze > 0) {
      const ang = this.lampAngle(g, e, head);
      {
        const bk = 1.5 * ppm,
          bx = head.x - Math.cos(ang) * bk,
          by = head.y - Math.sin(ang) * bk; // (7.11.3) the same straighter beam, and its hot core; (7.17.9) as wide at the lens as the beam now is
        coneHaze(bx, by, ang, 15 * ppm + bk, 0.2, beamCol, 0.06 * TORCH * haze * lp, Math.round((bk / (15 * ppm + bk)) * 50) / 50);
        coneHaze(
          bx,
          by,
          ang,
          4.5 * ppm + bk,
          0.1,
          mixRgb(beamCol, [236, 240, 238], 0.4),
          0.09 * TORCH * haze * lp,
          Math.round((bk / (4.5 * ppm + bk)) * 50) / 50
        );
      }
      motes(head.x, head.y, ang, 15 * ppm, 0.22, beamCol, 0.8 * TORCH * haze * lp);
      {
        const ga = this.lampAngle(g, e, head);
        glare(head.x + Math.cos(ga) * 0.08 * ppm, head.y + Math.sin(ga) * 0.08 * ppm, beamCol, 0.22 * TORCH * lp, 0.16);
      } // (7.9.17, owner) the lens itself: a small soft point at its face, not a ball round his head
    }
    // (7.17.9, owner) a marker lamp on his helmet: one very faint dull-red point just behind the lens, always lit below 60 m
    // (red, because red light dies first in water and carries nowhere: it marks him and lights nothing). With his lamp off
    // it and his faint outline are all there is of him
    if (head && !e.inSub && g.mode === 'play' && e.y > 60) {
      const ga = this.lampAngle(g, e, head),
        mx = head.x - Math.cos(ga) * 0.16 * ppm,
        my = head.y - Math.sin(ga) * 0.16 * ppm - 0.06 * ppm,
        kk = clamp((e.y - 60) / 80, 0, 1) * (e.lampOn ? 0.5 : 1) * (0.9 + 0.1 * Math.sin(g.time * 1.3));
      halo(mx, my, ppm * 0.22, [170, 44, 34], 0.1 * kk);
      ctx.fillStyle = rgbStr([206, 70, 52], 0.55 * kk);
      ctx.beginPath();
      ctx.arc(mx, my, Math.max(0.8, ppm * 0.018), 0, TAU);
      ctx.fill();
    }
    if (subLamps && haze > 0) {
      const sub = g.sub;
      const cy = Math.cos(sub.yaw),
        sxs = (cy >= 0 ? 1 : -1) * Math.max(0.14, Math.abs(cy));
      const vis = Math.pow(Math.abs(cy), 0.7);
      const ang = sxs > 0 ? sub.tilt : Math.PI - sub.tilt;
      const rt = sub.tilt * Math.sign(sxs),
        pxA = subLamps.lampA[0] * sxs,
        pyA = subLamps.lampA[1],
        lx = S(sub.x) + pxA * Math.cos(rt) - pyA * Math.sin(rt),
        ly = Sy(sub.y) + pxA * Math.sin(rt) + pyA * Math.cos(rt); // (7.7.0, owner) the glare sits on the lamp as the hull pitches
      // soft volumetric glow around the whole sub, and the little stern lamp itself
      halo(S(sub.x), Sy(sub.y), ppm * 9, [150, 175, 185], 0.06 * haze * lp);
      if (subLamps.stern) {
        const qx = subLamps.stern[0] * sxs,
          qy = subLamps.stern[1];
        halo(
          S(sub.x) + qx * Math.cos(rt) - qy * Math.sin(rt),
          Sy(sub.y) + qx * Math.sin(rt) + qy * Math.cos(rt),
          ppm * 0.7,
          [236, 228, 206],
          0.22 * lp
        );
      } /* (10.0.0) at her picture's own stern lamp; (10.0.30) bone, never amber */
      else halo(S(sub.x) - 4.8 * sxs * ppm, Sy(sub.y) - 0.4 * ppm, ppm * 0.7, [255, 175, 110], 0.22 * lp);
      {
        const bk = 1.4 * ppm,
          ox = lx - Math.cos(ang) * bk,
          oy = ly - Math.sin(ang) * bk; // (7.13.3) the same straighter beam in the haze, and its hot core
        coneHaze(ox, oy, ang, 28 * ppm + bk, 0.22, beamCol, 0.07 * haze * lp * vis, Math.round((bk / (28 * ppm + bk)) * 50) / 50);
        coneHaze(
          ox,
          oy,
          ang,
          7 * ppm + bk,
          0.1,
          mixRgb(beamCol, [240, 242, 240], 0.4),
          0.09 * haze * lp * vis,
          Math.round((bk / (7 * ppm + bk)) * 50) / 50
        );
      }
      coneHaze(lx, ly, ang, 12 * ppm, 0.8, beamCol, 0.025 * haze * lp * vis);
      motes(lx, ly, ang, 28 * ppm, 0.24, beamCol, 0.8 * haze * lp * vis);
      glare(lx, ly, beamCol, (0.6 + (1 - vis) * 0.8) * lp);
      // (7.17.10, owner: "what happened to the subs' secondary lights?") the smaller lamp under the bow, pointing a little
      // down: it always lit what it reached, but it had no beam of its own in the water, so in empty dark water it looked
      // missing. Its beam now shows as the nose lamp's does (shorter, fainter), with its own specks and a glint at its lens
      {
        const pxB = subLamps.lampB[0] * sxs,
          pyB = subLamps.lampB[1],
          bx = S(sub.x) + pxB * Math.cos(rt) - pyB * Math.sin(rt),
          by = Sy(sub.y) + pxB * Math.sin(rt) + pyB * Math.cos(rt),
          bA = ang + 0.35 * Math.sign(sxs),
          bk = 1.4 * ppm,
          ox = bx - Math.cos(bA) * bk,
          oy = by - Math.sin(bA) * bk;
        coneHaze(ox, oy, bA, 19 * ppm + bk, 0.4, beamCol, 0.045 * haze * lp * vis, Math.round((bk / (19 * ppm + bk)) * 50) / 50);
        coneHaze(lx, ly, ang + 0.2 * Math.sign(sxs), 22 * ppm, 0.44, beamCol, 0.05 * haze * lp * vis);
        coneHaze(
          (lx + bx) / 2,
          (ly + by) / 2,
          (ang + bA) / 2,
          16 * ppm,
          0.62,
          beamCol,
          0.03 * haze * lp * vis
        ); /* (7.18.2) the fan from the nose lamp that joins the two beams, seen in the water too */ /* (7.17.11, owner: "the lights should mix") the two beams run into one another: the lower one is wider, and a soft flood from between the two lamps fills the wedge that stood dark between them */
        coneHaze(
          ox,
          oy,
          bA,
          5.5 * ppm + bk,
          0.11,
          mixRgb(beamCol, [240, 242, 240], 0.4),
          0.065 * haze * lp * vis,
          Math.round((bk / (5.5 * ppm + bk)) * 50) / 50
        );
        motes(bx, by, bA, 17 * ppm, 0.3, beamCol, 0.6 * haze * lp * vis);
        glare(bx, by, beamCol, (0.35 + (1 - vis) * 0.5) * lp, 0.3);
      }
      if (this.netLamp && g.subNet) {
        const [nx, ny, na, nl] = this.netLamp;
        coneHaze(nx, ny, na, nl, 0.4, beamCol, 0.06 * haze * lp);
        motes(nx, ny, na, nl, 0.42, beamCol, 0.6 * haze * lp);
        glare(nx, ny, beamCol, 0.45 * lp);
      }
    }
    drawDark(ctx, g, S, Sy, ppm); // (9.13.2) the deep's unseen things: darts, the serpent's shadow, the voices' words
    for (const lt of g.world.lanterns) {
      const x = S(lt.x),
        y = Sy(lt.y);
      if (x < -200 || x > this.W + 200 || y < -200 || y > this.H + 200) continue;
      halo(x, y, ppm * (1.5 + lt.charge * 1.5), hsl(lt.hue, 0.7, 0.65), 0.35 * (0.3 + 0.7 * lt.charge) * haze);
      if (lt.active > 0.01) {
        ctx.strokeStyle = rgbStr(hsl(lt.hue, 0.7, 0.7), 0.12 * lt.active);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, LANTERN_RADIUS * ppm, 0, TAU);
        ctx.stroke();
      }
    }
    // (7.9.18, owner) the organs: pinpricks. Light divides how bright they look: the light falling on each one (his lamp,
    // the sub's, flares, skills), and the eye adapted to the light in the scene, easing over about 2.5 s either way
    {
      // (7.14.0, owner) the eye's own adaptation (buildLightmap, this.eyeDark) sets them: with a lamp lit or in daylight
      // they are faint; in the dark, once the eye has opened, each is a clear bright point with the smallest soft halo
      const ed = this.eyeDark || 0,
        eye = (0.3 + 0.7 * ed) * (1 - 0.88 * HUSH) * (g.lightFade ?? 1),
        gain = 1 + 1.3 * ed;
      let bright = 0;
      for (const p of this.orgPts || []) {
        const [x, y, lv, sz, col] = p;
        if (x < -10 || x > this.W + 10 || y < -10 || y > this.H + 10) continue;
        let k = p[5]
          ? (lv * Math.max(eye, 0.85 * (1 - 0.88 * HUSH)) * gain) / (1 + 2.5 * this.litAt(x, y))
          : (lv * eye * gain) / (1 + 9 * this.litAt(x, y));
        if (k < 0.02) continue; /* (7.17.1) a legend's lights hold against the eye's setting and a lamp */
        if (k > 0.6 && ++bright > 40) k = 0.6; // never a blaze: only a few bright flashes at once
        const core = Math.max(0.7 + 0.45 * ed, ppm * 0.017 * sz * (1 + 0.35 * ed)),
          hr = Math.max(1.5 + 1.2 * ed, ppm * 0.055 * sz * (1 + 0.4 * ed));
        if (sz > 1.4)
          halo(
            x,
            y,
            hr * 1.7,
            col,
            Math.min(0.85, 0.75 * k)
          ); /* (7.17.6) a large light (a big animal's lure): its glow falls away softly, never a flat disc */
        else {
          ctx.fillStyle = rgbStr(col, Math.min(0.5, 0.42 * k));
          ctx.beginPath();
          ctx.arc(x, y, hr, 0, TAU);
          ctx.fill();
        } // the faintest halo
        ctx.fillStyle = rgbStr(mixRgb(col, [255, 255, 255], 0.5), Math.min(1, 1.15 * k));
        ctx.beginPath();
        ctx.arc(x, y, core, 0, TAU);
        ctx.fill(); // the point itself
        if (k > 0.8 && sz >= 1.2) halo(x, y, ppm * 0.6, col, 0.07 * Math.min(1.6, k)); // only a strong flash lights the water round it
      }
    }
    for (const [x, y, col, r, k = 1, core, dim = 1] of glowPts) {
      if (core === undefined) {
        halo(x, y, k < 1 ? r * 1.4 : Math.max(r, ppm * 0.4), hexToRgb(col), 0.5 * haze * fx.bioPulse * k);
        continue;
      }
      const c = hexToRgb(col);
      const ha = 0.5 * BIO_BRIGHT * Math.max(haze, 0.4) * fx.bioPulse * k * dim;
      if (r < 5) {
        ctx.fillStyle = rgbStr(c, ha * 0.35);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      } // tiny halos: no gradient needed
      else halo(x, y, r, c, ha);
      // the organ itself: a small, sharp point; under a lamp only a faint coloured dot on the skin
      ctx.fillStyle = rgbStr(mixRgb(c, [255, 255, 255], 0.45), Math.min(1, 0.85 * k * fx.bioPulse) * BIO_BRIGHT * (0.3 + 0.7 * dim));
      ctx.beginPath();
      ctx.arc(x, y, core, 0, TAU);
      ctx.fill();
    }
    if (this.escaW) halo(S(this.escaW.x), Sy(this.escaW.y), ppm * 1.5, [196, 220, 204], 0.45 * haze);
    for (const p of g.world.pickups) {
      if (p.taken || p.type !== 'sapphire') continue;
      const x = S(p.x),
        y = Sy(p.y);
      if (x < -50 || x > this.W + 50 || y < -50 || y > this.H + 50) continue;
      halo(x, y - ppm * 0.2, ppm * 0.5, [90, 140, 255], 0.35 * haze + 0.1);
    }
    {
      const e0 = g.earl;
      if (e0.biolum && !e0.inSub && g.mode === 'play') {
        const f0 = g.lightFade ?? 1,
          bx = S(e0.x),
          by = Sy(e0.y),
          c0 = [130, 158, 206]; // (6.0.9) Bioluminescence's glow in the water, as a glow stick's
        halo(bx, by, ppm * 16, c0, 0.08 * f0);
        halo(bx, by, ppm * 9, c0, 0.09 * f0);
        halo(bx, by, ppm * 2.5, [170, 196, 230], 0.12 * f0);
      }
    }
    for (const L of g.glows || []) {
      // (5.17.1) the stick itself: a short green tube (amber until 8.8.1), tilted, swaying as it sinks, in its own soft glow
      const x = S(L.x),
        y = Sy(L.y),
        mg = ppm * 16 * (L.adv ? 2 : 1) + 4;
      if (x < -mg || x > this.W + mg || y < -mg || y > this.H + mg) continue;
      // (6.5.1) its light is drawn until the whole pool is off screen (it snapped away when the stick itself left)
      const fade = Math.min(1, L.t / 8) * (g.lightFade ?? 1);
      /* (6.0.5) no name beside a dropped glow stick: the light says it */
      const R0 = L.adv ? 2 : 1,
        hc = L.adv ? [214, 226, 244] : [214, 238, 216],
        hk = L.adv ? 1.25 : 1;
      halo(x, y, ppm * 16 * R0, hc, 0.07 * hk * fade);
      halo(x, y, ppm * 9 * R0, hc, 0.08 * hk * fade);
      halo(x, y, ppm * 3 * R0, hc, 0.14 * fade); // (5.17.1) the water lit evenly 16 m round, not a bright knot
      const ln = Math.max(4, ppm * 0.22),
        rw = Math.max(1.4, ppm * 0.035),
        ang = L.rot + (L.rest ? 1.45 : Math.sin(g.time * 0.9 + L.ph) * 0.35);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.globalAlpha = 0.35 + 0.65 * fade;
      ctx.lineCap = 'round';
      ctx.strokeStyle = L.adv ? '#4c92f2' : '#5fe07a';
      ctx.lineWidth = rw * 2;
      /* the stick itself is its colour: green, or blue */ ctx.beginPath();
      ctx.moveTo(-ln / 2, 0);
      ctx.lineTo(ln / 2, 0);
      ctx.stroke();
      ctx.strokeStyle = L.adv ? '#9cc6ff' : '#aaf5b4';
      ctx.lineWidth = rw * 0.55;
      /* its core a paler tone of its own colour: near white, the stick read as white */ ctx.beginPath();
      ctx.moveTo(-ln / 2 + rw, 0);
      ctx.lineTo(ln / 2 - rw * 2, 0);
      ctx.stroke();
      ctx.strokeStyle = L.adv ? '#8a8c88' : '#243026';
      ctx.lineWidth = rw * 2.2;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(ln / 2 - rw * 1.2, 0);
      ctx.lineTo(ln / 2 + rw * 0.6, 0);
      ctx.stroke();
      ctx.restore();
    }
    if (this.boatLight) halo(this.boatLight.x, this.boatLight.y, ppm * 4, [255, 190, 110], 0.25 * this.boatLight.a);
    if (this.yardLamps)
      for (const [lx, ly, a] of this.yardLamps) {
        halo(lx, ly, ppm * 2.6, [226, 218, 196], 0.085 * a);
        halo(lx, ly, ppm * 0.55, [240, 234, 214], 0.3 * a);
      } /* (10.0.2, owner: work lamps bone, never amber) the yard's three lamps: a small bloom round each glass, kept modest */
  }
};
