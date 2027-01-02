// (10.8.0) The renderer's boat, submarine and diver: the frame's stages that draw them (a part of js/render.js, put back on
// the Renderer there; moved here by tools/move_methods.cjs).
import { BOAT } from './world.js';
import { clamp, TAU, rgbStr, EARL_SIZE } from './util.js';
import {
  boatPicReady,
  boatRock,
  drawBoatRadar,
  drawBoat,
  BOAT_STACK,
  drawBoatLit,
  drawSub,
  subEye,
  drawSubBow,
  SUB_MARKS,
  subBelly,
  risePose,
  drawEarl
} from './earl_draw.js';
import { armPose } from './arm.js';
import { drawSilt } from './silt.js';
import { hatchAt, NET_HAUL, NET_DROP, activeTool } from './capture.js';
import { drawSpecies, squidState } from './creatures_draw.js';
import { SPECIES_BY_ID, SPECIES } from './species.js';
import { Wake } from './trail.js';
import { drawDart } from './tools_draw.js';
import { subLook, siphMix, fishDrawLen, ambientAt, BEAM_CALM, EARL_H } from './render.js';

export const craft = {
  drawVessels(g, F) {
    const { ctx, cam, ppm, t, dayEff, S, Sy, y0, y1, inView, surfY } = F;

    // (4.0.0) the anchor chain: steel links from the hawse on her bow down to the anchor, as much of it
    // as is out (g.anchorLen metres of depth), hanging in a long curve toward the bow
    if (g.anchorLen > 0.2) {
      const dirB = -Math.sign(Math.cos(BOAT.yaw || 0) || 1),
        hx = BOAT.x + dirB * 7,
        hy = surfY(BOAT.x) * 0.8 - 1.5;
      let len = g.anchorLen;
      const scope = Math.min(len * 0.22, 30);
      const cx = (y) => {
        const k = clamp((y - hy) / Math.max(1, len - hy), 0, 1);
        return hx + dirB * (0.3 + scope * k * k * (3 - 2 * k));
      };
      if (g.anchored && !g.anchorDir) len = Math.max(1, g.world.floorAt(cx(len)) - 0.35); // resting on the bottom where it lies, not where she floats
      const ya = Math.max(hy, y0 - 1),
        yb = Math.min(len, y1 + 1);
      if (ya < yb && Math.abs(cx((ya + yb) / 2) - cam.x) < cam.w) {
        const step = 0.3,
          big = ppm * step >= 3.5;
        ctx.lineCap = 'round';
        if (!big) {
          ctx.strokeStyle = 'rgba(70,76,80,0.9)';
          ctx.lineWidth = Math.max(1, ppm * 0.08);
          ctx.beginPath();
          for (let y = ya; y <= yb; y += Math.max(step, 2 / ppm)) ctx.lineTo(S(cx(y)), Sy(y));
          ctx.stroke();
        } else {
          let i = Math.floor((ya - hy) / step);
          for (let y = hy + i * step; y <= yb; y += step, i++) {
            const x = cx(y),
              a = Math.atan2(step, cx(y + step) - x),
              px = S(x),
              py = Sy(y),
              L = ppm * step * 0.62,
              Wd = ppm * step * 0.36;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(a);
            if (i % 2) {
              // seen face on: an oval ring with a stud across it
              ctx.strokeStyle = '#2a2e31';
              ctx.lineWidth = Math.max(1.2, Wd * 0.55);
              ctx.beginPath();
              ctx.ellipse(0, 0, L, Wd, 0, 0, TAU);
              ctx.stroke();
              ctx.strokeStyle = '#7c8488';
              ctx.lineWidth = Math.max(0.6, Wd * 0.28);
              ctx.beginPath();
              ctx.ellipse(0, 0, L, Wd, 0, Math.PI * 1.05, Math.PI * 1.75);
              ctx.stroke();
              ctx.strokeStyle = '#4a5054';
              ctx.lineWidth = Math.max(0.8, Wd * 0.3);
              ctx.beginPath();
              ctx.moveTo(0, -Wd * 0.8);
              ctx.lineTo(0, Wd * 0.8);
              ctx.stroke();
            } else {
              // edge on: a bar
              ctx.strokeStyle = '#25292c';
              ctx.lineWidth = Math.max(1.4, Wd * 0.75);
              ctx.beginPath();
              ctx.moveTo(-L, 0);
              ctx.lineTo(L, 0);
              ctx.stroke();
              ctx.strokeStyle = '#6e767a';
              ctx.lineWidth = Math.max(0.5, Wd * 0.22);
              ctx.beginPath();
              ctx.moveTo(-L * 0.8, -Wd * 0.15);
              ctx.lineTo(L * 0.8, -Wd * 0.15);
              ctx.stroke();
            }
            ctx.restore();
          }
        }
        // the anchor itself, a stockless one hanging by its shackle (or lying on the mud)
        const ax = cx(len),
          ay = len;
        if (inView(ax, ay, 4)) {
          const u = ppm * 0.5;
          ctx.save();
          ctx.translate(S(ax), Sy(ay));
          ctx.rotate(Math.atan2(step, cx(len) - cx(len - step)) - Math.PI / 2);
          ctx.fillStyle = '#3a3f42';
          ctx.strokeStyle = '#1c1f21';
          ctx.lineWidth = Math.max(1, u * 0.08);
          ctx.beginPath();
          ctx.arc(0, -u * 0.15, u * 0.22, 0, TAU);
          ctx.stroke(); // shackle
          ctx.fillRect(-u * 0.12, 0, u * 0.24, u * 1.9);
          ctx.strokeRect(-u * 0.12, 0, u * 0.24, u * 1.9); // shank
          ctx.beginPath();
          ctx.moveTo(-u * 0.95, u * 1.35);
          ctx.quadraticCurveTo(-u * 0.6, u * 2.25, 0, u * 2.2);
          ctx.quadraticCurveTo(u * 0.6, u * 2.25, u * 0.95, u * 1.35);
          ctx.lineTo(u * 0.7, u * 1.75);
          ctx.quadraticCurveTo(0, u * 1.95, -u * 0.7, u * 1.75);
          ctx.closePath();
          ctx.fill();
          ctx.stroke(); // crown and flukes
          ctx.fillStyle = 'rgba(160,170,175,0.35)';
          ctx.fillRect(-u * 0.12, 0, u * 0.07, u * 1.9);
          ctx.restore();
        }
      }
    }
    // ---- boat + sub ----
    const boatX = S(BOAT.x),
      boatY = Sy(surfY(BOAT.x) * 0.8);
    let crane = null;
    if (Math.abs(BOAT.x - cam.x) < cam.w) {
      const roll = Math.atan2(surfY(BOAT.x + 4) - surfY(BOAT.x - 4), 8) * (0.7 + (g.storm || 0) * 0.8);
      ctx.save();
      ctx.translate(boatX, boatY);
      ctx.rotate(roll);
      // (5.3.5) the boat is painted into a picture at one fixed scale (its weathering laid on once there) and only
      // repainted a few times a second (the radar turning, the lights) or when she turns, the light changes or a door
      // lights up; each frame that picture is rocked, darkened for the hour and scaled into place. It was drawn
      // stroke by stroke at full size every frame, the costliest thing on the screen on a phone
      const REF = Math.max(
          16,
          Math.round(this.steadyPpm(ppm) * 4) / 4
        ) /* (7.6.64, owner) the scale she is painted at holds still while the camera zooms (she was repainted at a new size every frame of the zoom on entering: she jittered); the held picture is scaled smoothly meanwhile */ /* (7.6.25, owner) painted at the screen's own scale: shrunk from a larger picture each frame, its fine grain shimmered as she moved */,
        Rw = Math.ceil(14 * REF * 1.3),
        Rh = Math.ceil(14 * REF * 0.75);
      const bcos = Math.cos(BOAT.yaw || 0),
        bsx = Math.sign(bcos || 1) * Math.max(0.06, Math.abs(bcos));
      const dimB = 1 - (0.22 + 0.78 * Math.sqrt(dayEff)),
        door = !!(g.tut && g.tut.door);
      const bc = this.boatC || (this.boatC = document.createElement('canvas'));
      const BK = this.boatK || {};
      if (
        bc.width !== Rw ||
        bc.height !== Rh ||
        BK.flip !== bsx < 0 ||
        BK.door !== door ||
        Math.abs((BK.dim ?? -1) - dimB) > 0.02 ||
        BK.docked !== g.sub.docked ||
        BK.pic !== boatPicReady() ||
        t - (BK.t ?? -9) > (this.phone ? 0.25 : 0.1)
      ) {
        if (bc.width !== Rw || bc.height !== Rh) {
          bc.width = Rw;
          bc.height = Rh;
        }
        const bctx = bc.getContext('2d');
        bctx.setTransform(1, 0, 0, 1, 0, 0);
        bctx.clearRect(0, 0, Rw, Rh);
        bctx.globalCompositeOperation = 'source-over';
        bctx.translate(Rw * 0.45, Rh * 0.82);
        this.boatCrane = drawBoat(bctx, 14 * REF, t, g.sub, bsx < 0, { noRoll: true, noRadar: true, noSmoke: true });
        bctx.setTransform(1, 0, 0, 1, 0, 0);
        bctx.globalCompositeOperation = 'source-atop'; /* (10.0.0) her weathering is in the baked picture now (the wear overlay is gone) */
        if (dimB > 0.01) {
          bctx.fillStyle = `rgba(4,6,10,${dimB.toFixed(3)})`;
          bctx.fillRect(0, 0, Rw, Rh);
        }
        bctx.globalCompositeOperation = 'source-over';
        this.boatK = { flip: bsx < 0, door, dim: dimB, docked: g.sub.docked, pic: boatPicReady(), t };
      }
      const kB = ppm / REF;
      crane = this.boatCrane ? { craneTip: [this.boatCrane.craneTip[0] * kB, this.boatCrane.craneTip[1] * kB] } : null;
      ctx.save();
      ctx.scale(bsx, 1);
      ctx.rotate(boatRock(t));
      this.boatM = { M: ctx.getTransform(), a: [-Rw * 0.45 * kB, -Rh * 0.82 * kB, Rw * kB, Rh * kB] };
      ctx.drawImage(
        bc,
        -Rw * 0.45 * kB,
        -Rh * 0.82 * kB,
        Rw * kB,
        Rh * kB
        // (7.6.65) never snapped to whole pixels while the zoom moves (it wobbled a pixel against the sea)
      ); /* (7.34.1, owner) never snapped to whole pixels (it jumped as the camera stopped) */
      // (7.6.62, owner) a door the tutorial wants: its own frame glows, a warm lamp light breathing round its edge, drawn in the
      // boat's frame so it stays on the door as she rocks (never a hand following him about)
      const sellD = !!(g.tut && g.tut.sellDoor);
      if (door || sellD) {
        const u = 0.14 * ppm,
          pulse = 0.55 + 0.45 * Math.sin(t * 2.6),
          fr = new Path2D();
        if (door) {
          fr.moveTo(16.5 * u, -10.8 * u);
          fr.lineTo(16.5 * u, -24.6 * u);
          fr.lineTo(21.5 * u, -24.6 * u);
          fr.lineTo(21.5 * u, -10.8 * u);
        } else {
          const x0 = 28.1,
            x1 = 35.9,
            y0 = -10.4,
            y1 = -2.1,
            r = 1.4;
          fr.moveTo((x0 + r) * u, y0 * u);
          fr.lineTo((x1 - r) * u, y0 * u);
          fr.quadraticCurveTo(x1 * u, y0 * u, x1 * u, (y0 + r) * u);
          fr.lineTo(x1 * u, (y1 - r) * u);
          fr.quadraticCurveTo(x1 * u, y1 * u, (x1 - r) * u, y1 * u);
          fr.lineTo((x0 + r) * u, y1 * u);
          fr.quadraticCurveTo(x0 * u, y1 * u, x0 * u, (y1 - r) * u);
          fr.lineTo(x0 * u, (y0 + r) * u);
          fr.quadraticCurveTo(x0 * u, y0 * u, (x0 + r) * u, y0 * u);
        }
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.shadowColor = `rgba(255, 214, 150, ${(0.6 + 0.4 * pulse).toFixed(2)})`;
        ctx.shadowBlur = (6 + 8 * pulse) * Math.max(1, ppm / 40);
        ctx.strokeStyle = `rgba(255, 226, 170, ${(0.35 + 0.45 * pulse).toFixed(2)})`;
        ctx.lineWidth = Math.max(1.2, 0.45 * u);
        ctx.stroke(fr);
        ctx.shadowBlur = 0;
        ctx.strokeStyle = `rgba(255, 244, 214, ${(0.25 + 0.35 * pulse).toFixed(2)})`;
        ctx.lineWidth = Math.max(0.6, 0.15 * u);
        ctx.stroke(fr);
        ctx.restore();
      }
      {
        const u = 0.14 * ppm,
          sh = 1 - dimB;
        for (let k = 0; k < 12; k++) {
          const p = (t * 0.25 + k / 12) % 1;
          /* (10.7.0, owner: the boat's steam "coming in at like 3 frames per second") four puffs on a four-second loop, each born at its full strength: one popped into being every second. Twelve now, a third as strong each, and each comes in from nothing and goes out to nothing */ ctx.fillStyle = `rgba(${Math.round(90 * sh)},${Math.round(90 * sh)},${Math.round(92 * sh)},${(0.11 * Math.sin(Math.PI * Math.pow(p, 0.6))).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc((BOAT_STACK[0] + p * 8) * u, (BOAT_STACK[1] - p * 10) * u, (1 + p * 3) * u, 0, TAU);
          ctx.fill();
        }
      }
      /* (7.6.25, owner) the stack's smoke drawn every frame, not baked with her four times a second */ drawBoatRadar(ctx, 0.14 * ppm, t, dimB);
      /* (7.4.0) smooth, every frame */ this.boatWays(ctx, g, t, 0.14 * ppm, Math.sqrt(dayEff));
      ctx.restore(); // (3.0.0) turned with her heading
      this.boatFrame = {
        x: boatX,
        y: boatY,
        roll,
        rock: boatRock(t),
        sx: bsx,
        k: 0.14 * ppm,
        a: roll + boatRock(t),
        lit: 0.35 + 0.65 * Math.sqrt(dayEff)
      }; // (2.5.0: Earl on deck is drawn in this frame; the deck stations are gone)
      if (dayEff < 0.5) {
        // the cabin light stays on at night
        const a = (0.5 - dayEff) * 1.6;
        const u = (14 * ppm) / 100;
        ctx.save();
        ctx.scale(bsx, 1);
        ctx.rotate(boatRock(t));
        drawBoatLit(ctx, u, 0.85 * a);
        ctx.restore(); /* (10.0.0) the bake's own lamp-lit glass, rocking with her (it was three flat rectangles that did not rock) */
        this.boatLight = { x: boatX + 6 * u, y: boatY - 24 * u, a };
      } else this.boatLight = null;
      ctx.restore();
      // (9.12.10, owner: "take a step back") the hull below the waterline seen through the water: a veil of the shallow
      // water's own colour over it, thickening with depth (it was as bright as the hull in the air, pasted on the sea)
      if (this.boatM) {
        const bm = this.boatM;
        this.hullVeil(ctx, S, Sy, surfY, BOAT.x - 9, BOAT.x + 9, 4.5, bm.M, (x) => x.drawImage(bc, bm.a[0], bm.a[1], bm.a[2], bm.a[3]));
      }
    } else {
      this.boatLight = null;
      this.boatFrame = null;
    }
    const sub = g.sub;
    let subLamps = null;
    F.subLamps = subLamps;
    // imploding: for a fraction of a second the hull folds in on itself, then it is gone
    const crumple = sub.imploded && g.implodeT != null && g.implodeT < 0.32 ? g.implodeT / 0.32 : -1;
    if ((!sub.imploded || crumple >= 0) && !(g.kill && g.kill.swallowed && g.kill.inSub) && inView(sub.x, sub.y, 10)) {
      if (crane && sub.docked) {
        ctx.strokeStyle = 'rgba(30,30,28,0.9)';
        ctx.lineWidth = Math.max(1, ppm * 0.05);
        ctx.beginPath();
        ctx.moveTo(
          boatX + crane.craneTip[0] * Math.sign(Math.cos(BOAT.yaw || 0) || 1) * Math.max(0.06, Math.abs(Math.cos(BOAT.yaw || 0))),
          boatY + crane.craneTip[1]
        );
        ctx.lineTo(S(sub.x), Sy(sub.y) - subEye(subLook(g.profile, g.addons)) * ppm);
        // (turned with it; 7.3.0: the cable's lineTo and stroke had slipped into this comment, so it was never drawn)
        ctx.stroke(); /* (10.0.0) to her picture's own back */
      }
      // at night, the part of her above the water must be as dark as the night (the light map only
      // darkens below the surface; the boat is dimmed the same way): she is drawn on her own layer,
      // and everything above the wave line on it is dimmed
      const nightDim = 1 - (0.22 + 0.78 * Math.sqrt(dayEff));
      const awash = nightDim > 0.01 && sub.y - 4 < surfY(sub.x) + 1;
      let dctx = ctx,
        oc = null,
        ox = 0,
        oy = 0;
      if (awash) {
        oc = this.subNightC || (this.subNightC = document.createElement('canvas'));
        const ow = Math.ceil(18 * ppm),
          oh = Math.ceil(14 * ppm);
        if (oc.width !== ow || oc.height !== oh) {
          oc.width = ow;
          oc.height = oh;
        }
        dctx = oc.getContext('2d');
        dctx.setTransform(1, 0, 0, 1, 0, 0);
        dctx.globalCompositeOperation = 'source-over';
        dctx.clearRect(0, 0, ow, oh);
        ox = S(sub.x) - ow / 2;
        oy = Sy(sub.y) - oh / 2;
        dctx.translate(-ox, -oy);
      }
      const cy = Math.cos(sub.yaw),
        sxs = (cy >= 0 ? 1 : -1) * Math.max(0.14, Math.abs(cy));
      dctx.save();
      dctx.translate(S(sub.x), Sy(sub.y));
      dctx.rotate(sub.tilt * Math.sign(sxs));
      dctx.scale(sxs, 1);
      if (crumple >= 0) {
        const k = crumple * crumple;
        dctx.translate(0, -9 * ppm * 0.09);
        dctx.scale(1 - k * 0.55, 1 - k * 0.8);
        dctx.rotate((Math.random() - 0.5) * 0.2 * crumple);
        dctx.translate(0, 9 * ppm * 0.09);
      }
      // running lights on while the autopilot is driving it, so it can be seen coming
      // its lamps stay as he left them when he climbs out (off while docked at the boat)
      // running lights only while she drives herself empty; with Earl aboard, L decides
      const lights = !sub.docked && (sub.lightsOn || (g.autopilot && g.autopilot.state !== 'idle' && !g.earl.inSub));
      // the arm reaching: its target, in the sub's own (flipped, tilted) frame
      let armArg = null;
      const ap = armPose(g);
      if (ap) {
        const cy0 = Math.cos(sub.yaw),
          sx0 = (cy0 >= 0 ? 1 : -1) * Math.max(0.14, Math.abs(cy0)),
          rr = -sub.tilt * Math.sign(sx0);
        const dx = (ap.tx - sub.x) * ppm,
          dy = (ap.ty - sub.y) * ppm;
        armArg = {
          ext: ap.ext,
          closed: ap.closed,
          sp: ap.sp,
          len: ap.len,
          lx: (dx * Math.cos(rr) - dy * Math.sin(rr)) / sx0,
          ly: dx * Math.sin(rr) + dy * Math.cos(rr)
        };
      }
      const look = subLook(g.profile, g.addons);
      look.patches = sub.patches;
      look.veil = this.veilFor(sub.y);
      look.way = clamp(
        Math.hypot(sub.vx || 0, sub.vy || 0) / 4,
        0,
        1
      ); /* (10.0.26) how hard her propeller turns */ /* (10.0.0, owner) her picture is seen through the water she is in */
      if (g.siphon && g.siphon.sub) dctx.globalAlpha *= siphMix(g.siphon)[0]; // (7.6.8)
      const r = drawSub(dctx, 9 * ppm, t, sub.stress, lights, armArg, look);
      dctx.restore();
      // (6.5.1) the sub he can board: not a shape drawn round it but the sub itself, breathing. It is drawn a second time
      // into its own small canvas, exactly as it stands (any sub, any refit, turned or tilted); from that its own
      // outline gets a thin bone rim and a soft glow behind it, and its paint lifts a little and settles, slowly
      const homeK = g.homeFx && g.homeFx.t < 0.9 ? 1 - g.homeFx.t / 0.9 : 0; // (7.4.0, owner) home: the boarding rim and glow flare once and fade
      if ((g.tapMarks && g.tapMarks.some((m) => m.what === 'sub')) || homeK > 0) {
        // (awash at dusk it is drawn through its own canvas: the lift goes there too)
        const hw = Math.ceil(20 * ppm),
          hh = Math.ceil(16 * ppm),
          hx = S(sub.x) - hw / 2,
          hy = Sy(sub.y) - hh / 2;
        const hc = this.subHlC || (this.subHlC = document.createElement('canvas')),
          sc2 = this.subHlS || (this.subHlS = document.createElement('canvas'));
        for (const c of [hc, sc2])
          if (c.width !== hw || c.height !== hh) {
            c.width = hw;
            c.height = hh;
          }
        const h1 = hc.getContext('2d');
        h1.setTransform(1, 0, 0, 1, 0, 0);
        h1.clearRect(0, 0, hw, hh);
        h1.translate(-hx, -hy);
        h1.save();
        h1.translate(S(sub.x), Sy(sub.y));
        h1.rotate(sub.tilt * Math.sign(sxs));
        h1.scale(sxs, 1);
        drawSub(h1, 9 * ppm, t, sub.stress, lights, armArg, look);
        h1.restore();
        const h2 = sc2.getContext('2d');
        h2.setTransform(1, 0, 0, 1, 0, 0);
        h2.globalCompositeOperation = 'source-over';
        h2.clearRect(0, 0, hw, hh);
        h2.drawImage(hc, 0, 0);
        h2.globalCompositeOperation = 'source-in';
        h2.fillStyle = '#ece4cc';
        h2.fillRect(0, 0, hw, hh);
        const q = homeK > 0 ? homeK : 0.5 + 0.5 * Math.sin(t * 2.2),
          d = Math.max(1.2, ppm * 0.045);
        // the rim and the glow, made in their own canvas: the bone shape spread a hair each way, a soft blur of it, then
        // the sub's own shape cut out, so only what lies outside its edge is left to lay over the scene
        const rc2 = this.subHlR || (this.subHlR = document.createElement('canvas'));
        if (rc2.width !== hw || rc2.height !== hh) {
          rc2.width = hw;
          rc2.height = hh;
        }
        const h3 = rc2.getContext('2d');
        h3.setTransform(1, 0, 0, 1, 0, 0);
        h3.globalCompositeOperation = 'source-over';
        h3.clearRect(0, 0, hw, hh);
        h3.save();
        h3.globalAlpha = 0.5;
        h3.shadowColor = 'rgba(236,228,204,1)';
        h3.shadowBlur = Math.max(8, ppm * 0.5);
        h3.drawImage(sc2, 0, 0);
        h3.restore();
        h3.globalAlpha = 1;
        for (const [ax, ay] of [
          [d, 0],
          [-d, 0],
          [0, d],
          [0, -d],
          [d * 0.7, d * 0.7],
          [-d * 0.7, d * 0.7],
          [d * 0.7, -d * 0.7],
          [-d * 0.7, -d * 0.7]
        ])
          h3.drawImage(sc2, ax, ay);
        h3.globalCompositeOperation = 'destination-out';
        h3.drawImage(hc, 0, 0);
        h3.globalCompositeOperation = 'source-over';
        ctx.save();
        ctx.globalAlpha = 0.6 + 0.4 * q;
        ctx.drawImage(rc2, hx, hy);
        ctx.restore();
        dctx.save();
        dctx.globalCompositeOperation = 'screen';
        dctx.globalAlpha = 0.1 + 0.14 * q;
        dctx.drawImage(hc, hx, hy);
        dctx.restore(); // its own paint, lifting and settling
      }
      // mid-turn the hull is seen nearly bow-on: draw its round cross-section over the squashed side view
      const bow = clamp(1 - Math.abs(cy) / 0.5, 0, 1);
      if (bow > 0) {
        const u2 = (9 * ppm) / 100,
          bx = S(sub.x),
          by = Sy(sub.y);
        dctx.save();
        dctx.globalAlpha = bow;
        if (!drawSubBow(dctx, bx, by, 9 * ppm, lights, look)) {
          /* (10.0.0) a picture boat has her own round; the painted one below is the stand-in's */
          const hg = dctx.createRadialGradient(bx - 4 * u2, by - 14 * u2, 1, bx, by - 9 * u2, 13 * u2);
          const Mk = SUB_MARKS[look.mark];
          hg.addColorStop(0, Mk.top ? Mk.top[0] : Mk.body[1]);
          hg.addColorStop(1, Mk.body[3]);
          dctx.fillStyle = hg;
          dctx.beginPath();
          dctx.ellipse(bx, by - 9 * u2, 11 * u2, 11.5 * u2, 0, 0, TAU);
          dctx.fill();
          dctx.fillStyle = '#3e443b';
          dctx.fillRect(bx - 4 * u2, by - 27 * u2, 8 * u2, 8 * u2);
          const sg = dctx.createRadialGradient(bx - 4 * u2, by + 6 * u2, 1, bx, by + 10 * u2, 13 * u2);
          sg.addColorStop(0, Mk.sphere[0]);
          sg.addColorStop(1, Mk.sphere[2]);
          dctx.fillStyle = sg;
          dctx.beginPath();
          dctx.arc(bx, by + 10 * u2, 13 * u2, 0, TAU);
          dctx.fill();
          dctx.fillStyle = lights ? '#f0cf96' : '#2a261e';
          dctx.beginPath();
          dctx.arc(bx, by + 8 * u2, 3.4 * u2, 0, TAU);
          dctx.fill();
          if (lights) {
            dctx.fillStyle = '#f4f8ff';
            dctx.beginPath();
            dctx.arc(bx + 6 * u2, by - 6 * u2, 1.6 * u2, 0, TAU);
            dctx.fill();
          }
        }
        dctx.restore();
      }
      if (oc) {
        dctx.setTransform(1, 0, 0, 1, 0, 0);
        dctx.globalCompositeOperation = 'source-atop';
        dctx.fillStyle = `rgba(4,6,10,${nightDim.toFixed(3)})`;
        dctx.beginPath();
        dctx.moveTo(0, 0);
        dctx.lineTo(oc.width, 0);
        for (let px = oc.width; px >= -4; px -= 4) {
          const wx = sub.x + (px + ox - S(sub.x)) / ppm;
          dctx.lineTo(px, Sy(surfY(wx)) - oy);
        }
        dctx.closePath();
        dctx.fill();
        dctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(oc, ox, oy);
      }
      if (lights) F.subLamps = r;
    }

    // ---- blood (lit by the same light model, so it reads dark green-black at depth) ----
    for (const b of g.blood) {
      if (!inView(b.x, b.y, 3)) continue;
      // (7.11.1, owner: too bright) dark, thin blood that spreads and thins as it drifts, never bright red clumps
      const k = b.t / b.life,
        a = 0.3 * (1 - k) * (1 - k);
      const r = b.r * ppm * (1 + k * 2.2);
      const bg = ctx.createRadialGradient(S(b.x), Sy(b.y), 0, S(b.x), Sy(b.y), r);
      bg.addColorStop(0, `rgba(64,6,8,${a.toFixed(3)})`);
      bg.addColorStop(0.6, `rgba(52,5,7,${(a * 0.45).toFixed(3)})`);
      bg.addColorStop(1, 'rgba(40,4,6,0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(S(b.x), Sy(b.y), r, 0, TAU);
      ctx.fill();
    }
    // ---- implosion ----
    // (10.29.0, owner: "the implosion looks like an explosion which is not good") It was a white glow swelling out with a
    // ring racing ahead of it and plating flung away: a blast. A hull that fails at depth goes the other way. The water
    // falls in on it: for a third of a second a dark hollow closes to a point where the hull was (the water round it is
    // bent inward, render_screen.js), there is one small hard point of light as the air in her is crushed, and then only
    // what is left: a dark cloud of oil and silt that swells a little and rises slowly, and her plating sinking out of it.
    if (g.implodeT != null && g.implodeT < 4.5 && inView(sub.x, sub.y, 20)) {
      const t0 = g.implodeT,
        cx = S(sub.x),
        cy = Sy(sub.y) - 0.8 * ppm,
        IN = 0.32;
      if (t0 < IN + 0.12) {
        const k = Math.min(1, t0 / IN),
          R = (5.2 * (1 - k * k) + 0.35) * ppm,
          a = (0.35 + 0.6 * k) * (t0 < IN ? 1 : 1 - (t0 - IN) / 0.12),
          vg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
        vg.addColorStop(0, `rgba(1,3,8,${a.toFixed(3)})`);
        vg.addColorStop(0.55, `rgba(2,6,14,${(a * 0.7).toFixed(3)})`);
        vg.addColorStop(1, 'rgba(4,10,20,0)');
        ctx.fillStyle = vg;
        ctx.beginPath();
        ctx.ellipse(cx, cy, R * 1.25, R * 0.8, 0, 0, TAU);
        ctx.fill();
      }
      if (t0 > IN - 0.04 && t0 < IN + 0.2) {
        /* the crushed air: a hard point with a short glare, gone in a fifth of a second */
        const k = 1 - Math.abs((t0 - IN - 0.03) / 0.17),
          R = ppm * (0.5 + 1.6 * k),
          pg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
        pg.addColorStop(0, `rgba(240,246,255,${Math.max(0, k).toFixed(3)})`);
        pg.addColorStop(0.25, `rgba(190,214,255,${(Math.max(0, k) * 0.5).toFixed(3)})`);
        pg.addColorStop(1, 'rgba(120,160,240,0)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      if (t0 > IN) {
        /* oil and silt: a few soft dark clots, each at its own place and pace, rising */
        const u = (t0 - IN) / (4.5 - IN),
          al = Math.min(1, (t0 - IN) / 0.25) * Math.pow(1 - u, 1.3);
        for (let i = 0; i < 7; i++) {
          const a = i * 2.39996,
            sp = 0.5 + ((i * 0.37) % 1) * 1.1,
            gx = cx + Math.cos(a) * ppm * (0.5 + sp * 1.5 * Math.sqrt(u)) * 1.3,
            gy = cy + Math.sin(a) * ppm * (0.3 + sp * Math.sqrt(u)) * 0.7 - ppm * u * (1.2 + sp),
            R = ppm * (1.0 + sp * 0.6 + 2.2 * Math.sqrt(u)),
            cg = ctx.createRadialGradient(gx, gy, 0, gx, gy, R);
          cg.addColorStop(0, `rgba(20,22,24,${(0.42 * al).toFixed(3)})`);
          cg.addColorStop(0.5, `rgba(30,32,33,${(0.24 * al).toFixed(3)})`);
          cg.addColorStop(1, 'rgba(34,36,36,0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(gx, gy, R, 0, TAU);
          ctx.fill();
        }
      }
    }
    // ---- implosion debris ----
    for (const d of g.debris) {
      if (!inView(d.x, d.y)) continue;
      ctx.save();
      ctx.translate(S(d.x), Sy(d.y));
      ctx.rotate(d.rot);
      // (4.8.3) torn plating: a jagged steel shard, a lit edge where it was ripped, a little rust; three shapes
      const r = d.size * ppm,
        kind = Math.floor((d.size * 997) % 3);
      const pts =
        kind === 0
          ? [
              [-1, -0.25],
              [-0.2, -0.45],
              [0.35, -0.2],
              [1, 0.05],
              [0.1, 0.38],
              [-0.55, 0.2]
            ]
          : kind === 1
            ? [
                [-0.9, 0.1],
                [-0.3, -0.5],
                [0.8, -0.3],
                [0.45, 0.3],
                [-0.1, 0.15]
              ]
            : [
                [-0.7, -0.35],
                [0.9, -0.15],
                [0.2, 0.45]
              ];
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i ? ctx.lineTo(px * r, py * r) : ctx.moveTo(px * r, py * r)));
      ctx.closePath();
      const sg = ctx.createLinearGradient(0, -r * 0.5, 0, r * 0.5);
      sg.addColorStop(0, '#5a6164');
      sg.addColorStop(1, '#2a2f31');
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(190,200,205,0.55)';
      ctx.lineWidth = Math.max(0.6, r * 0.08);
      ctx.beginPath();
      ctx.moveTo(pts[0][0] * r, pts[0][1] * r);
      ctx.lineTo(pts[1][0] * r, pts[1][1] * r);
      ctx.stroke(); // the torn edge
      ctx.fillStyle = 'rgba(140,72,34,0.45)';
      ctx.beginPath();
      ctx.arc(pts[2][0] * r * 0.5, pts[2][1] * r * 0.4, r * 0.18, 0, TAU);
      ctx.fill(); // rust
      ctx.restore();
    }
  },

  drawDiver(g, F) {
    const { ctx, ppm, t, dayEff, S, Sy, x0, x1, glowPts } = F;
    // ---- Earl ----
    const e = g.earl;
    let head = null;
    F.head = head;
    // released gallery fish: their names, softly, when Earl is close
    for (const c of g.fauna.list) {
      if (!c.pet || Math.hypot(c.x - g.earl.x, c.y - g.earl.y) > 14) continue;
      ctx.save();
      ctx.font = `${Math.max(11, ppm * 0.4)}px serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(240,226,190,0.8)';
      ctx.fillText((c.pet.famous ? '★ ' : '') + (c.pet.name || c.sp.name), S(c.x), Sy(c.y - c.len * 0.8) - 6);
      ctx.restore();
    }
    // the sub's trawl (2.3.5): two cables from the belly hatch to the net's mouth (a headrope with orange
    // floats, a footrope with dark weights), the mesh bag streaming behind it to a tied cod end, the catch
    // bunched in the end; the drawstring pulls the mouth shut; torn, it hangs in rags as the catch scatters
    if (g.subNet) {
      const n = g.subNet,
        T = n.T,
        dir = n.dir,
        h = hatchAt(g);
      {
        const by = subBelly(subLook(g.profile, g.addons), -1.2);
        if (by != null) h.y = g.sub.y + by;
      } /* (10.0.0) drawn from her picture's own keel (the game's hatch point is unchanged) */
      const torn = n.phase === 'torn',
        fade = torn ? clamp(1 - n.pt / 1.6, 0, 1) : 1;
      const r = Math.max(0.12, T.mouth * n.open),
        mx = n.mx,
        my = n.my;
      const hauling = n.phase === 'haul' ? Math.min(1, n.pt / NET_HAUL) : 0;
      const bagLen = (n.phase === 'drop' ? Math.min(1, n.pt / NET_DROP) : 1) * (1 - hauling * 0.85) * (T.mouth * 3.2 + 2.5);
      const sway = Math.sin(t * 1.6) * 0.25;
      const X = (f) => mx - dir * bagLen * f;
      const half = (f) => Math.max(0.1, r * (1 - f * 0.78)) + Math.sin(f * Math.PI) * 0.12 * n.open;
      const cyf = (f) => my + sway * f * f + f * 0.35;
      const lw = Math.max(1, ppm * 0.04);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.lineCap = 'round';
      // the hatch under the belly, open
      ctx.fillStyle = '#141614';
      ctx.fillRect(S(h.x) - ppm * 0.5, Sy(h.y) - ppm * 0.08, ppm, ppm * 0.16);
      // the cables, from the hatch to the top and bottom of the mouth
      ctx.strokeStyle = 'rgba(70,74,70,0.95)';
      ctx.lineWidth = Math.max(1, ppm * 0.035);
      ctx.beginPath();
      ctx.moveTo(S(h.x), Sy(h.y));
      ctx.quadraticCurveTo(S((h.x + mx) / 2), Sy((h.y + my) / 2 + 0.6), S(mx), Sy(my - r));
      ctx.moveTo(S(h.x), Sy(h.y));
      ctx.quadraticCurveTo(S((h.x + mx) / 2), Sy((h.y + my) / 2 + 1.0), S(mx), Sy(my + r));
      ctx.stroke();
      // the bag
      const bag = new Path2D();
      bag.moveTo(S(X(0)), Sy(cyf(0) - half(0)));
      for (let i = 1; i <= 14; i++) {
        const f = i / 14;
        bag.lineTo(S(X(f)), Sy(cyf(f) - half(f)));
      }
      for (let i = 14; i >= 0; i--) {
        const f = i / 14;
        bag.lineTo(S(X(f)), Sy(cyf(f) + half(f)));
      }
      bag.closePath();
      if (!torn) {
        ctx.fillStyle = 'rgba(40,36,30,0.16)';
        ctx.fill(bag);
      }
      ctx.save();
      if (torn) {
        // a ragged hole where it burst: the mesh is drawn everywhere but there
        const cut = new Path2D(bag);
        cut.ellipse(S(X(0.45)), Sy(cyf(0.45)), ppm * (0.8 + n.pt), ppm * (0.6 + n.pt * 0.6), 0.4, 0, TAU);
        ctx.clip(cut, 'evenodd');
      } else ctx.clip(bag);
      // (9.20.0) the mesh as knotted diamonds in the hemp twine of the catch bag and the cast net (it was a pale grid of
      // ruled lines): two families of strands slanting across the bag's near side, crossing at knots, each strand
      // waving a little with the tow; the meshes shrink toward the cod end as the bag narrows
      ctx.strokeStyle = 'rgba(176,162,126,0.55)';
      ctx.lineWidth = Math.max(0.6, ppm * 0.016);
      ctx.beginPath();
      const nd = 22,
        sl = (1 / nd) * 1.6,
        wav = (f, j) => Math.sin(f * 9 + j * 1.3 + t * 2.4) * 0.03;
      for (let j = -3; j <= nd; j++)
        for (const sg of [1, -1]) {
          const f0 = j / nd;
          for (let i = 0; i <= 6; i++) {
            const q = i / 6,
              f = clamp(f0 + q * sl, 0, 1),
              v = sg * (q * 2 - 1),
              y = cyf(f) + half(f) * v + wav(f, j);
            if (i) ctx.lineTo(S(X(f)), Sy(y));
            else ctx.moveTo(S(X(f)), Sy(y));
          }
        }
      ctx.stroke();
      ctx.fillStyle = 'rgba(150,136,104,0.7)';
      const kr = Math.max(0.7, ppm * 0.022);
      for (let j = 0; j <= nd * 2; j++)
        for (let m = -1; m <= 1; m++) {
          const f = j / (nd * 2) + (0.5 / nd) * (m & 1),
            v = m * 0.5;
          if (f > 1) continue;
          ctx.fillRect(S(X(f)) - kr / 2, Sy(cyf(f) + half(f) * v) - kr / 2, kr, kr);
        } // the knots
      ctx.stroke();
      ctx.restore();
      if (!torn) {
        ctx.strokeStyle = 'rgba(176,162,126,0.6)';
        ctx.lineWidth = lw;
        ctx.stroke(bag);
      }
      // the cod end, tied off
      {
        const cx1 = S(X(1)),
          cy1 = Sy(cyf(1)),
          rr = Math.max(2, ppm * 0.08); /* (9.20.0) the cod end tied off with tarred line (it was a gold ball) */
        ctx.fillStyle = '#2c2620';
        ctx.beginPath();
        ctx.ellipse(cx1, cy1, rr * 0.9, rr * 1.3, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(150,132,100,0.6)';
        ctx.lineWidth = Math.max(0.6, ppm * 0.014);
        for (const o of [-0.45, 0, 0.45]) {
          ctx.beginPath();
          ctx.moveTo(cx1 + o * rr - rr * 0.3, cy1 - rr);
          ctx.lineTo(cx1 + o * rr + rr * 0.3, cy1 + rr);
          ctx.stroke();
        }
        ctx.strokeStyle = '#2c2620';
        ctx.lineWidth = Math.max(1, ppm * 0.03);
        ctx.beginPath();
        ctx.moveTo(cx1, cy1 + rr);
        ctx.quadraticCurveTo(cx1 - dir * rr, cy1 + rr * 2.6, cx1 - dir * rr * 2.2, cy1 + rr * 2.2);
        ctx.stroke();
      }
      // the mouth: headrope with floats, footrope with weights, and the drawstring as it closes
      // (6.5.1) the mouth is a solid ring seen at an angle (an oval), the bag hanging from all of it: its far half dimmer,
      // its near half lit along the top; rope on the basic net, a steel hoop on the advanced
      {
        const adv = n.tier !== 'basic',
          rx = Math.max(2, r * ppm * 0.32),
          ry = Math.max(2, r * ppm),
          lw2 = Math.max(1.5, ppm * (adv ? 0.07 : 0.055)),
          col = adv ? 'rgba(120,122,116,0.95)' : 'rgba(205,188,140,0.95)';
        ctx.strokeStyle = adv ? 'rgba(60,62,58,0.8)' : 'rgba(120,104,70,0.75)';
        ctx.lineWidth = lw2;
        ctx.beginPath();
        ctx.ellipse(S(mx), Sy(my), rx, ry, 0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, dir > 0 ? Math.PI * 1.5 : Math.PI / 2);
        ctx.stroke();
        ctx.strokeStyle = col;
        ctx.beginPath();
        ctx.ellipse(S(mx), Sy(my), rx, ry, 0, dir > 0 ? -Math.PI / 2 : Math.PI / 2, dir > 0 ? Math.PI / 2 : Math.PI * 1.5);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,248,230,0.4)';
        ctx.lineWidth = Math.max(0.8, lw2 * 0.4);
        ctx.beginPath();
        ctx.ellipse(S(mx), Sy(my) - lw2 * 0.3, rx, ry, 0, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
      ctx.fillStyle = '#e8762a';
      for (const f of [-0.35, 0.35]) {
        ctx.beginPath();
        ctx.arc(S(mx - dir * 0.3 + f * 0.4), Sy(my - r - 0.05), Math.max(1.6, ppm * 0.09), 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#2a2c2a';
      for (const f of [-0.3, 0, 0.3]) {
        ctx.beginPath();
        ctx.arc(S(mx - dir * 0.2 + f * 0.4), Sy(my + r + 0.05), Math.max(1.6, ppm * 0.08), 0, TAU);
        ctx.fill();
      }
      // (6.5.1) something in it: the mouth breathes with a faint warm light (as the trawl button does) until it is closed
      if (n.phase === 'tow' && n.got && n.got.length) {
        const q = 0.5 + 0.5 * Math.sin(t * 2.4);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        for (const [w, a] of [
          [Math.max(6, ppm * 0.32), 0.1],
          [Math.max(3, ppm * 0.14), 0.22]
        ]) {
          ctx.strokeStyle = `rgba(226,196,140,${(a * (0.55 + 0.45 * q)).toFixed(3)})`;
          ctx.lineWidth = w;
          ctx.beginPath();
          ctx.moveTo(S(mx), Sy(my - r));
          ctx.quadraticCurveTo(S(mx + dir * 0.25), Sy(my), S(mx), Sy(my + r));
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
      if (!torn)
        for (const c of n.got) {
          // what it holds, bunched toward the cod end
          const f = 0.55 + (((c.wob || 0) * 7) % 1) * 0.35,
            fy = cyf(f) + ((((c.wob || 0) * 13) % 1) - 0.5) * half(f) * 1.2;
          ctx.save();
          ctx.translate(S(X(f)), Sy(fy));
          if (dir > 0) ctx.scale(-1, 1);
          ctx.globalAlpha = 0.85;
          drawSpecies(ctx, c.sp, Math.max(4, Math.min(fishDrawLen(c.len), bagLen * 0.5) * ppm), t * 3 + (c.wob || 0), 1, 0);
          ctx.restore();
        }
    }
    // (no names floating over the deck: the prompt at the bottom says what F does)
    if (!e.inSub && !g.helm && g.mode !== 'menu' && !(g.kill && g.kill.swallowed)) {
      // at the helm he is inside the wheelhouse
      const amb = ambientAt(e.y, dayEff);
      ctx.save();
      const A0 = g.aboard,
        bf = this.boatFrame;
      if (A0 && A0.inFrame && bf && A0.lx != null) {
        ctx.translate(bf.x, bf.y);
        ctx.rotate(bf.a);
        ctx.translate(A0.lx * ppm, A0.ly * ppm);
      } // aboard: in the boat's own frame, rocking with her
      else ctx.translate(S(e.x), Sy(e.y));
      ctx.scale(e.facing, 1);
      ctx.rotate(e.angle);
      // (7.9.1) in the mush he swims hard (the stick held) and barely moves
      const moving = g.aboard || g.ashore ? 0 : Math.max(clamp(e.speedNow / 3, 0, 1), e.toiling ? 0.7 : 0);
      const lampCol = e.lampOn ? rgbStr(BEAM_CALM) : null; /* (9.7.0) one colour at every depth */
      // what he is holding, and what is in his bag
      let gear = null;
      if (g.mode === 'play' && g.profile) {
        const tool = activeTool(g);
        // the aim, in his own frame (he is drawn flipped by facing, then rotated by his angle)
        let aimLocal = null;
        if (tool.kind === 'tag' || tool.kind === 'cam') {
          // the cursor if he uses the mouse, otherwise straight ahead (as the dart flies)
          const wa = g.aim !== null && g.aim !== undefined ? g.aim : e.facing > 0 ? 0 : Math.PI;
          aimLocal = Math.atan2(Math.sin(wa), Math.cos(wa) * e.facing) - e.angle;
          aimLocal = Math.atan2(Math.sin(aimLocal), Math.cos(aimLocal));
        }
        // (8.4.0) the Squid Gun 2000 in the net's place: along its aim while a shot is on, its shaft gone once it has flown
        const gunOn = tool.kind === 'net' && tool.def && tool.def.gun,
          gs = gunOn && g.gun ? g.gun.shot : null;
        if (gunOn && gs) {
          const wa = gs.ph === 'aim' || gs.ph === 'fly' ? gs.ang : Math.atan2(gs.y - e.y, gs.x - e.x);
          aimLocal = Math.atan2(Math.sin(wa), Math.cos(wa) * e.facing) - e.angle;
          aimLocal = Math.atan2(Math.sin(aimLocal), Math.cos(aimLocal));
        }
        gear = {
          kind: tool.kind === 'trap' ? 'none' : tool.kind,
          tier: tool.tier,
          t,
          sweep: g.capture && g.capture.kind === tool.kind ? clamp(g.capture.t / g.capture.dur, 0, 1) : null,
          catchSp: g.netCatch,
          held: g.slurpHeld,
          bag: g.bag.map((sp) => ({ col: SPECIES_BY_ID[sp.id].v.c[0] })),
          aimLocal,
          loaded: !(g.capture && g.capture.kind === 'tag'),
          flash: g.camFlash || 0,
          toolK: 1 / EARL_SIZE,
          /* (7.11.2) the net and camera keep their size in metres */ suit: e.suit,
          finLook: e.finLook,
          tankLook: e.tankLook,
          suitGlow: e.suitGlow
        };
        if (gunOn) {
          gear.kind = 'gun';
          gear.sweep = null;
          gear.shaft = gs && gs.ph !== 'aim' ? 0 : 1;
          gear.shake = gs && gs.ph === 'aim' ? Math.sin(t * 74) * 0.045 * Math.min(1, gs.t / 0.3) : 0;
          gear.kick = gs && gs.ph === 'fly' ? Math.max(0, 1 - gs.t * 5) : 0;
        }
      }
      if (g.ashore)
        gear = {
          kind: 'none',
          tier: 0,
          t,
          suit: e.suit,
          bag: [],
          land: true,
          noTank: true,
          noMask: true,
          tankLook: e.tankLook,
          suitGlow: e.suitGlow,
          walk: g.ashore.walk || 0,
          rise: g.ashore.lie > 0 ? risePose(1 - g.ashore.lie) : null
        }; // (7.4.17) on the island: as on deck
      if (g.aboard) {
        // on deck: tools stowed, boots on, no tank or mask; on the ladder: tank and mask still on, hands on the rungs
        const P0 = g.aboard.pose,
          onDeck = P0 === 'deck' && !(g.aboard.jump > 0);
        gear = {
          kind: 'none',
          tier: 0,
          t,
          suit: e.suit,
          bag: [],
          land: true,
          noTank: onDeck,
          noMask: onDeck,
          tankLook: e.tankLook,
          suitGlow: e.suitGlow
        };
        if (onDeck) gear.walk = g.aboard.walk || 0;
        else if (P0 === 'climb') gear.climb = g.aboard.rung || 0;
      }
      const sm0 = g.siphon && !g.siphon.sub ? siphMix(g.siphon)[0] : 1;
      if (sm0 < 1) {
        ctx.globalAlpha *= sm0;
        if ('filter' in ctx) ctx.filter = `grayscale(${(1 - sm0).toFixed(2)})`;
      } // (7.6.8) Siphon: he greys and fades
      if (gear && !g.aboard && !g.ashore) gear.stiff = e.labour || 0; // (7.9.1) stiff, short strokes in thick water
      if (gear)
        gear.ice =
          !g.aboard &&
          !g.ashore &&
          !e.inSub &&
          e.limbs &&
          ((e.iceK || 0) > 0 || e.limbs.some((q) => q.held > 0 || Math.abs(q.off) > 0.01 || Math.abs(q.jit) > 0.005))
            ? e.limbs
            : null; // (7.9.7, owner) limbs held by the ice
      if (gear) {
        const K0 = g.profile && g.profile.kit,
          hu = K0 && K0.on && K0.on.helmet;
        gear.helmet = hu && !gear.noMask ? (K0.items.find((q) => q.u === hu) || {}).id || null : null;
      } // (7.38.0) the helmet he wears, in the water
      if (g.prisoner && gear) {
        gear.kind = 'none';
        gear.noFins = true;
        gear.shackle = true;
        gear.cuffed = true;
        gear.armPose = { upA: Math.PI - 1.0, foreA: Math.PI - 1.96 };
        gear.ankleAt = null;
      } /* (8.9.5, owner) in Kade's cage: his fins and tools gone, his hands cuffed in front of him, an iron on his ankle */
      // (standing on deck he is drawn at a man's height)
      const h = drawEarl(ctx, (g.aboard || g.ashore ? 1.7 : EARL_H) * ppm, e.kick, moving, lampCol, amb, gear);
      this.ankleAt = g.prisoner && gear ? gear.ankleAt : null;
      if (sm0 < 1 && 'filter' in ctx) ctx.filter = 'none';
      // (7.24.0, owner: "why does the diver have a perfect oval glow around him?") his own lamp's stray light shows HIM, never the
      // water round him: his figure is drawn once more on a small side canvas and laid over the scene after the dark (a little
      // of his own colours, strongest at his head and shoulders, dying toward his fins). With the lamp off only a trace is left
      this.selfDraw = null;
      if (g.mode === 'play' && !g.aboard && !g.ashore && !e.inSub) {
        const dk = clamp(1 - amb * 1.6, 0, 1),
          sa = (e.lampOn ? 0.6 : 0.12) * dk * sm0;
        if (sa > 0.01) {
          const m = ctx.getTransform(),
            Hd = EARL_H * ppm,
            sc = Math.hypot(m.a, m.b),
            N = Math.ceil(Hd * 3.2 * sc),
            oc = this.selfC || (this.selfC = document.createElement('canvas'));
          if (oc.width !== N) {
            oc.width = N;
            oc.height = N;
          }
          const ox = oc.getContext('2d');
          ox.setTransform(1, 0, 0, 1, 0, 0);
          ox.globalCompositeOperation = 'source-over';
          ox.clearRect(0, 0, N, N);
          ox.setTransform(m.a, m.b, m.c, m.d, N / 2, N / 2);
          drawEarl(ox, Hd, e.kick, moving, lampCol, amb, gear);
          ox.globalCompositeOperation = 'destination-in';
          const fg = ox.createLinearGradient(0, -Hd * 0.6, 0, Hd * 0.75);
          fg.addColorStop(0, 'rgba(0,0,0,1)');
          fg.addColorStop(0.45, 'rgba(0,0,0,0.6)');
          fg.addColorStop(1, 'rgba(0,0,0,0.22)');
          ox.fillStyle = fg;
          ox.fillRect(-Hd * 1.6, -Hd * 1.6, Hd * 3.2, Hd * 3.2);
          ox.globalCompositeOperation = 'source-over';
          this.selfDraw = { x: m.e - N / 2, y: m.f - N / 2, a: sa };
        }
      }
      // (7.6.7, owner) Temper: heat colours on his own figure, never round him. He is drawn again on a side canvas under
      // the same transform, only his own pixels are coloured (straw, bronze, purple and steel blue, as tempered steel,
      // running slowly along him), and that is laid over him; Adamant's colours run deeper and brighter
      // (7.6.8, owner) Ironskin: the suit turned to iron, the same way
      const ironK = g.ironT > 0 ? Math.min(1, g.ironT / 1.5, (g.ironFx ? g.ironFx.t : 9) * 3) : 0;
      if (((g.temper && g.temper.k > 0.01) || ironK > 0.01) && !e.inSub && g.mode === 'play') {
        const T = ironK > 0.01 ? { tier: 'iron', k: ironK } : g.temper,
          oc = this.suitC || (this.suitC = document.createElement('canvas'));
        if (oc.width !== this.c.width || oc.height !== this.c.height) {
          oc.width = this.c.width;
          oc.height = this.c.height;
        }
        const ox = oc.getContext('2d');
        ox.setTransform(1, 0, 0, 1, 0, 0);
        ox.globalCompositeOperation = 'source-over';
        ox.clearRect(0, 0, oc.width, oc.height);
        ox.setTransform(ctx.getTransform());
        drawEarl(ox, (g.aboard || g.ashore ? 1.7 : EARL_H) * ppm, e.kick, moving, lampCol, amb, gear);
        ox.globalCompositeOperation = 'source-atop'; // (in his own drawing frame, so the colour always runs head to foot however he lies)
        const Hd = (g.aboard || g.ashore ? 1.7 : EARL_H) * ppm,
          p0 = ((g.time * 0.35) % 1.4) - 0.2,
          hg = ox.createLinearGradient(0, -Hd * 0.6, 0, Hd * 0.6),
          // the tempering band sweeps head to foot over a copper heat; iron: gunmetal, a cold sheen sweeping
          BASE = T.tier === 'iron' ? '#7e8890' : '#b8581a';
        hg.addColorStop(0, BASE);
        for (const [o2, c2] of T.tier === 'iron'
          ? [
              [p0 - 0.2, BASE],
              [p0 - 0.06, '#c8d0d6'],
              [p0, '#f2f6f8'],
              [p0 + 0.06, '#c8d0d6'],
              [p0 + 0.2, BASE]
            ]
          : [
              [p0 - 0.3, BASE],
              [p0 - 0.18, '#f6cc66'],
              [p0 - 0.06, '#ec7a28'],
              [p0 + 0.06, '#b044d4'],
              [p0 + 0.18, '#3c86ff'],
              [p0 + 0.3, BASE]
            ])
          if (o2 > 0 && o2 < 1) hg.addColorStop(o2, c2);
        hg.addColorStop(1, BASE);
        // his own shading kept: his figure lightened, the heat multiplied into it, then cut back to his outline (a mask copy)
        const mc = this.suitM || (this.suitM = document.createElement('canvas'));
        if (mc.width !== oc.width || mc.height !== oc.height) {
          mc.width = oc.width;
          mc.height = oc.height;
        }
        const mx3 = mc.getContext('2d');
        mx3.setTransform(1, 0, 0, 1, 0, 0);
        mx3.globalCompositeOperation = 'copy';
        mx3.drawImage(oc, 0, 0);
        mx3.globalCompositeOperation = 'source-over';
        ox.fillStyle = 'rgba(255,255,255,0.55)';
        ox.fillRect(-Hd, -Hd, Hd * 2, Hd * 2);
        ox.globalCompositeOperation = 'multiply';
        ox.fillStyle = hg;
        ox.fillRect(-Hd, -Hd, Hd * 2, Hd * 2);
        ox.setTransform(1, 0, 0, 1, 0, 0);
        ox.globalCompositeOperation = 'destination-in';
        ox.drawImage(mc, 0, 0);
        ox.globalCompositeOperation = 'source-over';
        this.temperDraw = {
          lv: T.tier === 'iron' ? 0.62 : T.tier === 'legendary' ? 0.85 : T.tier === 'exotic' ? 0.7 : 0.55,
          k: T.k,
          leg: T.tier === 'legendary'
        }; // laid over the scene later, after the deep's darkness (see the skill effects)
      } else this.temperDraw = null;
      ctx.restore();
      if (this.cageFront) {
        const f = this.cageFront;
        this.cageFront = null;
        f();
      } /* (8.9.4, owner) the cage's near bars, over him */
      // (7.11.2) the near arms of a squid holding him, over him
      if (this.heldDraw) {
        const D = this.heldDraw;
        this.heldDraw = null;
        ctx.save();
        ctx.setTransform(D.m);
        Object.assign(squidState, D.st, { on: true });
        try {
          drawSpecies(ctx, D.sp, D.Ld, D.phase, 1, D.wob);
        } finally {
          squidState.on = false;
          squidState.wrap = null;
          squidState.part = 'all';
        }
        ctx.restore();
      }
      // (7.6.8, owner) Siphon: the squid of the tier where he is, mantle first along the jet, belly down whichever way
      // (never turned over, never more than 70 degrees off level); larger for the sub
      if (g.siphon && g.mode === 'play') {
        const Q = g.siphon,
          a = siphMix(Q)[1];
        if (a > 0.01) {
          const sid = Q.A.siphon.sp,
            sp =
              sid === 'colossal' ? this.colossalSp || (this.colossalSp = SPECIES.find((s2) => /colossal squid/i.test(s2.name))) : SPECIES_BY_ID[sid];
          if (sp) {
            const M = Q.sub ? g.sub : e,
              Lp = Q.A.siphon.len * ppm * (Q.sub ? 1.5 : 1),
              right = Q.dx >= 0,
              ang = clamp(Math.atan2(Q.dy, Math.abs(Q.dx)), -1.22, 1.22);
            ctx.save();
            ctx.translate(S(M.x), Sy(M.y));
            ctx.globalAlpha = a;
            if (right) {
              ctx.rotate(ang);
              ctx.scale(-1, 1);
            } else ctx.rotate(-ang);
            drawSpecies(ctx, sp, Lp, g.time * 1.6, 1, 0);
            this.siphLead = { x: S(M.x) + Q.dx * Lp * 0.5, y: Sy(M.y) + Q.dy * Lp * 0.5, Lp, a, mx: ctx.getTransform() };
            ctx.restore();
          }
        }
      } else this.siphLead = null;
      // (2.8.2) a Legendary's wake: a few dim motes that school with him, shaped by the net's skill (trail.js)
      if (e.trail && !e.inSub && !g.aboard && g.mode === 'play') {
        const wk = this.wake || (this.wake = new Wake());
        wk.update(e, g.time, e.trailKind);
        wk.draw(ctx, S, Sy, ppm, e.trail, !!e.lampOn, g.time);
      } else if (this.wake) this.wake.reset();
      if (h.tip) {
        const ca2 = Math.cos(e.angle),
          sa2 = Math.sin(e.angle);
        g.toolTip = { x: e.x + (e.facing * (h.tip.x * ca2 - h.tip.y * sa2)) / ppm, y: e.y + (h.tip.x * sa2 + h.tip.y * ca2) / ppm };
      }
      // (5.7.0) the net's swing leaves a trace: a pale arc of stirred water where the hoop went, fading over half a
      // second, a few bubbles torn off it. A quick net draws a short, sharp arc; a slow one a long sweep
      // (5.8.0) the net's swing: no drawn trail, only a few bubbles shed from the hoop as it sweeps (five or six a swing)
      {
        const cap = g.capture;
        if (cap && cap.kind === 'net' && g.toolTip && !e.inSub) {
          if (this.swingCap !== cap) {
            this.swingCap = cap;
            this.swingN = 0;
          }
          const want = Math.floor((cap.t / cap.dur) * 6);
          while (this.swingN < want && this.swingN < 6 && g.bubbles) {
            this.swingN++;
            g.bubbles.push({
              x: g.toolTip.x + (Math.random() - 0.5) * 0.25,
              y: g.toolTip.y + (Math.random() - 0.5) * 0.2,
              r: 0.02 + Math.random() * 0.05,
              w: Math.random() * 6,
              t: 0
            });
          }
        }
      }
      // tag darts in flight
      for (const d of g.darts || []) {
        ctx.save();
        ctx.translate(S(d.x), Sy(d.y));
        ctx.rotate(Math.atan2(d.vy, d.vx));
        drawDart(ctx, (EARL_H * ppm) / 100, d.tier, (-12 * EARL_H * ppm) / 100, t);
        ctx.restore();
        if (d.adv) glowPts.push([S(d.x), Sy(d.y), '#9fe8ff', ppm * 0.9, 0.9]); // an advanced tag glows faintly
      }
      // the camera's flash lights the water for a moment
      // a wet-welding arc: blue-white, flickering, lighting the hull and the water around it
      if (g.welding) {
        const fl = 0.55 + 0.45 * Math.random();
        glowPts.push([S(g.welding.x), Sy(g.welding.y), '#d4e6ff', ppm * (5 + 4 * fl), 1.7 * fl]);
      }
      if (g.camFlash > 0 && g.toolTip) glowPts.push([S(g.toolTip.x), Sy(g.toolTip.y), '#f4f8ff', ppm * 3 * g.camFlash, 1.5 * g.camFlash]);
      // animals on their way into the net or up the slurp gun's barrel
      for (const f of g.captureFx || []) {
        if (f.net) continue; // (9.19.0) a cast net's catch is drawn inside that net
        if (!g.toolTip) break;
        const k = clamp(f.t / f.dur, 0, 1),
          ek = k * k;
        const fx2 = f.x + (g.toolTip.x - f.x) * ek,
          fy2 =
            f.y +
            (g.toolTip.y - f.y) * ek -
            Math.sin(k * Math.PI) *
              clamp(Math.hypot(g.toolTip.x - f.x, g.toolTip.y - f.y) * 0.35, 0.1, 0.5); /* (5.9.3) flicked up and over into the net, not slid */
        const Lf = Math.max(4, fishDrawLen(f.len) * ppm * (1 - 0.4 * k));
        ctx.save();
        ctx.translate(S(fx2), Sy(fy2));
        if (f.dir > 0) ctx.scale(-1, 1);
        ctx.rotate(Math.sin(t * 30) * 0.4 * k);
        ctx.globalAlpha = 1 - k * 0.6;
        drawSpecies(ctx, f.sp, Lf, t * 4, 1, 0);
        ctx.restore();
      }
      // head position in screen space (for the beam)
      const ca = Math.cos(e.angle),
        sa = Math.sin(e.angle);
      F.head = { x: S(e.x) + (h.headX * ca - h.headY * sa) * e.facing, y: Sy(e.y) + (h.headX * sa + h.headY * ca), beamA: h.beamA };
    }
    // ---- front kelp ----
    if (!(this.skip && this.skip.kelp)) this.drawKelp(g, S, Sy, ppm, 1, x0, x1);
    drawSilt(ctx, g, S, Sy, ppm, [150, 158, 160], this.W, this.H);
  },

  // (7.6.64, owner) the scale pictures painted at the screen's own size (the boat, the barge) are made at: while the camera's
  // zoom is moving it holds the last settled value, and catches up 0.35 s after the zoom stops, so they are repainted once
  // when it settles instead of every frame of the zoom (on entering the game the boat jittered as it was)
  // (7.6.66, owner) the scale to paint the boat and the barge at: while a zoom moves, the scale it is heading for (painted
  // once, scaled smoothly on the way, nothing repainted mid-zoom and no pop when it lands); otherwise the screen's own
  steadyPpm(ppm) {
    const now = performance.now() / 1000;
    if (this.ppLast == null || Math.abs(ppm - this.ppLast) > 0.0005) {
      this.ppLast = ppm;
      this.ppMoved = now;
    }
    const tgt = this.zoomTarget;
    return tgt && Math.abs(tgt - ppm) > 0.02 ? tgt : ppm;
  },

  // (7.6.90, owner) the tutorial's pointing hands: the diver's gloved hand from the owner's own pictures (tools/cut_hands.py): the back of
  // the hand pointing up, and the side of it pointing across; the numbers are each picture's size and fingertip
  tapGloveReady() {
    if (!this.handImgs) {
      this.handImgs = { back: new Image(), side: new Image() };
      this.handImgs.back.src = 'assets/ui/hand_back.png';
      this.handImgs.side.src = 'assets/ui/hand_side.png';
    }
    return ['back', 'side'].every((k) => this.handImgs[k].complete && this.handImgs[k].naturalWidth > 0);
  },

  drawTapGlove(ctx, g, S, Sy, ppm) {
    // (7.6.90, owner) the owner's own gloved hands (tools/cut_hands.py)
    const HANDS = { back: { w: 411, h: 510, tip: [67, 2], dir: [0.12, 0.99] }, side: { w: 780, h: 401, tip: [2, 59], dir: [1, 0.08] } };
    const f = g.tutFocus.fish,
      M = g.earl.inSub ? g.sub : g.earl,
      side = M.x < f.x ? 1 : -1; // the hand on the side away from the diver
    const cx = S(f.x),
      cy = Sy(f.y),
      low = cy > this.H * 0.6,
      kind = low ? 'side' : 'back',
      Hd = HANDS[kind]; // low on the screen: no room below, it points across
    const hpx = clamp(ppm * 2.2, 72, 124),
      k = kind === 'back' ? hpx / Hd.h : (hpx * 1.5) / Hd.w;
    const T = 1.7,
      ph = ((g.time - (g.tutFocus.t0 || 0)) % T) / T;
    const ease = (a, b, x) => {
      const q = clamp((x - a) / (b - a), 0, 1);
      return q * q * (3 - 2 * q);
    };
    // a double tap, then rest
    const back = 10 - 10 * ease(0, 0.1, ph) + 6 * ease(0.15, 0.22, ph) - 6 * ease(0.22, 0.32, ph) + 10 * ease(0.37, 0.46, ph);
    const press = Math.max(1 - Math.abs(ph - 0.125) / 0.035, 1 - Math.abs(ph - 0.345) / 0.035, 0);
    const fr = Math.max(6, (f.len || 0.25) * ppm * 0.5),
      dx = side * Hd.dir[0],
      dy = Hd.dir[1],
      L0 = Math.hypot(dx, dy),
      ux = dx / L0,
      uy = dy / L0;
    const tx = cx + ux * (fr + 3 + back),
      ty = cy + uy * (fr + 3 + back);
    const lit = clamp(Math.max(1 - f.y / 300, this.litAt ? this.litAt(f.x, f.y) : 1), 0.25, 1);
    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(side * k * (1 - 0.03 * press), k * (1 + 0.015 * press));
    ctx.filter = `brightness(${(0.5 + 0.6 * lit).toFixed(2)})`;
    ctx.drawImage(this.handImgs[kind], -Hd.tip[0], -Hd.tip[1], Hd.w, Hd.h);
    ctx.restore();
    // the touch: a faint soft stir going out through the water from the fingertip, one for each press
    for (const at of [0.125, 0.345]) {
      const q = (ph - at + 1) % 1;
      if (q > 0.4) continue;
      const e = q / 0.4,
        rr = 6 + e * Math.max(20, ppm * 0.9),
        a = 0.26 * (1 - e) * (1 - e) * Math.min(1, q * 30);
      const ox = cx + ux * (fr + 3),
        oy = cy + uy * (fr + 3),
        rg = ctx.createRadialGradient(ox, oy, rr * 0.45, ox, oy, rr);
      rg.addColorStop(0, 'rgba(226,222,200,0)');
      rg.addColorStop(0.75, `rgba(226,222,200,${a.toFixed(3)})`);
      rg.addColorStop(1, 'rgba(226,222,200,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(ox, oy, rr, 0, TAU);
      ctx.fill();
    }
  }
};
