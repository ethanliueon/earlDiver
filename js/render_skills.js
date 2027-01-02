// (10.8.0) The renderer's skills: every skill's effect in the water (a part of js/render.js, put back on the Renderer
// there; moved here by tools/move_methods.cjs).
import { clamp, TAU, smoothstep } from './util.js';
import { ember, glint } from './scrolls.js';
import { drawSpecies } from './creatures_draw.js';
import { NETIMG, EARL_H, NET_RIM, NET_CELL, NET_NT, NET_NP, fishDrawLen, RAY_TW, RAY_TH, godRay } from './render.js';

export const skills = {
  drawSkills(g, F) {
    const { ctx, ppm, t, fx, S, Sy } =
      F; /* (10.0.0, owner: "skill effects do not pass through walls") every skill's effect is drawn in the water only: cut along the real ground */
    // (5.9.0) abilities, seen. Sprint: streaks of water rushing past him while he moves (more of them, and brighter, at
    // each tier; Riptide's gold, with a warm aura and the edges of sight pulsing) and the faintest judder. Vigor: a pale
    // arc in the water where the net now reaches. Flare: light round him. Echo: a ring going out. Bulwark: a shimmer
    // round the sub. Tidewarden: the red washed out to blue.
    for (const AS of [g.abil, g.abil2, g.abil3])
      if (g.mode === 'play' && AS && AS.activeT > 0 && AS.def) {
        // (7.6.4) both scrolls' effects, the one on the button and the other still running
        const A = AS.def,
          e = g.earl,
          mover = e.inSub ? g.sub : e,
          spd = Math.hypot(mover.vx || 0, mover.vy || 0);
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (A.speed && spd > 0.6) {
          // (7.2.8) the water itself is drawn just after this block: only what it needs is handed over here
          this.sprintEmit = { kS: clamp(spd / (e.inSub ? 7 : 3.6), 0, 1), tier: A.tier, inSub: e.inSub, t: g.time, at: AS.at };
          ctx.globalAlpha = 1;
          // (7.3.0) a steady tremor by tier, and a kick when it fires that dies away in half a second (owner: more power at
          // every tier). (Riptide's round glow over him is gone: its light is in the light map now, wide and soft like a Flare)
          const kick = Math.max(0, 1 - (g.time - (AS.at ?? -9)) / 0.5),
            T0 = A.tier === 'mythical' ? [0.2, 1.05] : A.tier === 'legendary' ? [0.16, 0.9] : A.tier === 'exotic' ? [0.08, 0.55] : [0.04, 0.32];
          // (7.4.0, owner) no tremor while the bag drags him to half speed
          if (!g.overenc) g.fx.shake = Math.max(g.fx.shake || 0, T0[0] + T0[1] * kick * kick);
        }
        if (A.reach && !e.inSub && g.toolTip) {
          // (7.6.0, owner) the reach skills: no dashed arc. A light in the net's hoop, by tier, and a wake of churned water along each swing as long
          // as the reach
          const TC = { rare: [226, 220, 196, 0.35], exotic: [214, 190, 140, 0.55], legendary: [242, 184, 74, 0.8], mythical: [236, 120, 84, 1] }[
            A.tier
          ] || [226, 220, 196, 0.35];
          const hx = S(g.toolTip.x),
            hy = Sy(g.toolTip.y),
            hr = Math.max(14, ppm * 0.7),
            q = 0.75 + 0.25 * Math.sin(g.time * 3.2);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          // (7.6.8, owner) no round glow: light runs along the hoop's own rim (slivers chasing round it, more by tier); Apex and
          // Leviathan Heart ring the mouth with hooked teeth of light, curved inward, pulsing; the swing leaves a torn streak
          {
            const rr0 = hr * 0.62,
              nS = { rare: 2, exotic: 3, legendary: 4, mythical: 5 }[A.tier] || 2;
            ctx.lineCap = 'round';
            for (let i = 0; i < nS; i++) {
              const a0 = g.time * (2.4 + 0.3 * i) + (i * TAU) / nS;
              for (let q2 = 0; q2 < 6; q2++) {
                const t0 = q2 / 6,
                  aa = a0 - t0 * 0.9;
                ctx.strokeStyle = `rgba(${TC[0]},${TC[1]},${TC[2]},${(TC[3] * 0.9 * (1 - t0) * q).toFixed(3)})`;
                ctx.lineWidth = Math.max(0.8, ppm * 0.05 * (1 - t0 * 0.7));
                ctx.beginPath();
                ctx.arc(hx, hy, rr0, aa - 0.16, aa);
                ctx.stroke();
              }
            }
            if (A.tier === 'legendary' || A.tier === 'mythical') {
              const nT = A.tier === 'mythical' ? 11 : 9,
                tl = hr * (A.tier === 'mythical' ? 0.5 : 0.38),
                bite = 0.7 + 0.3 * Math.sin(g.time * 4);
              for (let i = 0; i < nT; i++) {
                const ang = (i / nT) * TAU + g.time * 0.35,
                  bx = hx + Math.cos(ang) * rr0 * 1.08,
                  by = hy + Math.sin(ang) * rr0 * 1.08,
                  ix = -Math.cos(ang),
                  iy = -Math.sin(ang),
                  px = -iy,
                  py = ix,
                  L2 = tl * bite;
                ctx.fillStyle = `rgba(${TC[0]},${TC[1]},${TC[2]},${(0.85 * TC[3] * q).toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(bx + px * L2 * 0.22, by + py * L2 * 0.22);
                ctx.quadraticCurveTo(
                  bx + ix * L2 * 0.7 + px * L2 * 0.2,
                  by + iy * L2 * 0.7 + py * L2 * 0.2,
                  bx + ix * L2 + px * L2 * 0.42,
                  by + iy * L2 + py * L2 * 0.42
                );
                ctx.quadraticCurveTo(
                  bx + ix * L2 * 0.55 - px * L2 * 0.05,
                  by + iy * L2 * 0.55 - py * L2 * 0.05,
                  bx - px * L2 * 0.22,
                  by - py * L2 * 0.22
                );
                ctx.closePath();
                ctx.fill();
              }
            }
          }
          const tr = this.reachTrail || (this.reachTrail = []);
          if (g.capture && g.capture.kind === 'net') tr.push({ x: g.toolTip.x, y: g.toolTip.y, t: g.time });
          while (tr.length && g.time - tr[0].t > 0.7) tr.shift();
          ctx.lineCap = 'round';
          for (let i = 1; i < tr.length; i++) {
            const P0 = tr[i - 1],
              P1 = tr[i],
              k0 = 1 - (g.time - P1.t) / 0.7;
            for (const off of [-1, 0, 1]) {
              const dx2 = Sy(P1.y) - Sy(P0.y),
                dy2 = S(P0.x) - S(P1.x),
                dl = Math.hypot(dx2, dy2) || 1,
                o2 = off * ppm * 0.12 * (1 + (1 - k0) * 2);
              ctx.strokeStyle = `rgba(${TC[0]},${TC[1]},${TC[2]},${(0.32 * TC[3] * k0 * (off ? 0.5 : 1)).toFixed(3)})`;
              ctx.lineWidth = Math.max(0.6, ppm * 0.06 * k0);
              ctx.beginPath();
              ctx.moveTo(S(P0.x) + (dx2 / dl) * o2, Sy(P0.y) + (dy2 / dl) * o2);
              ctx.lineTo(S(P1.x) + (dx2 / dl) * o2, Sy(P1.y) + (dy2 / dl) * o2);
              ctx.stroke();
            }
          }
          ctx.restore();
          if (g.capture && g.capture.kind === 'net' && g.bubbles && Math.random() < 0.5 + 0.4 * TC[3])
            g.bubbles.push({
              x: g.toolTip.x + (Math.random() - 0.5) * 0.3,
              y: g.toolTip.y + (Math.random() - 0.5) * 0.3,
              r: 0.03 + Math.random() * 0.06,
              w: Math.random() * 6,
              t: 0
            }); // the churned water of its swing
        }
        /* (5.16.0) a Flare's light is drawn in the light map now (30 m round him) */
        ctx.restore();
      }
    if (g.mode === 'play' && (g.mythT > 0 || g.mythFx || g.markWashFx || g.songFx)) {
      const e = g.earl,
        m = e.inSub ? g.sub : e,
        mx = S(m.x),
        my = Sy(m.y),
        t = g.time,
        sz = (e.inSub ? 4 : 1.8) * ppm,
        er = Math.max(1.8, ppm * 0.07);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      const hadal = g.abil && g.abil.def && g.abil.def.press; // (7.4.24) Hadal Heart: no embers, its field is enough
      // (10.27.0, owner: "the mythic skills little dots should all disappear, we should replace them with maybe a glowing deep
      // blue electric aura around the diver") A Heart's embers, flung out and rising, are gone. For three seconds after it
      // fires he stands in a deep blue light that hugs him, and a few hair-thin arcs crawl over it: each a short broken
      // thread that is somewhere new fourteen times a second, never a drawn bolt. Blue living light is power.
      if (g.mythFx && !hadal) {
        const T = g.mythFx.t,
          k = Math.min(1, T / 0.35) * Math.pow(Math.max(0, 1 - T / 3.2), 1.3);
        if (k > 0.01) {
          const ag = ctx.createRadialGradient(mx, my, 0, mx, my, sz * 1.25);
          ag.addColorStop(0, `rgba(70,120,255,${(0.42 * k).toFixed(3)})`);
          ag.addColorStop(0.45, `rgba(40,84,240,${(0.26 * k).toFixed(3)})`);
          ag.addColorStop(1, 'rgba(20,50,200,0)');
          ctx.save();
          ctx.translate(mx, my);
          ctx.scale(e.inSub ? 1.5 : 0.78, 1); /* it follows his shape: taller than wide for a diver, long for a sub */
          ctx.translate(-mx, -my);
          ctx.fillStyle = ag;
          ctx.beginPath();
          ctx.arc(mx, my, sz * 1.25, 0, TAU);
          ctx.fill();
          ctx.restore();
          const tick = Math.floor(t * 14),
            h = (n) => {
              const v = Math.sin(n * 127.1 + tick * 311.7) * 43758.5453;
              return v - Math.floor(v);
            };
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          for (let i = 0; i < 6; i++) {
            if (h(i) < 0.35) continue; /* not all at once: they come and go */
            const a0 = h(i + 10) * TAU,
              span = 0.5 + h(i + 20) * 0.9,
              r0 = sz * (0.42 + h(i + 30) * 0.42),
              n = 7;
            ctx.beginPath();
            for (let q = 0; q <= n; q++) {
              const a = a0 + (span * q) / n,
                r = r0 * (1 + (h(i * 13 + q) - 0.5) * 0.3),
                px = mx + Math.cos(a) * r * (e.inSub ? 1.5 : 0.78),
                py = my + Math.sin(a) * r;
              if (q) ctx.lineTo(px, py);
              else ctx.moveTo(px, py);
            }
            ctx.strokeStyle = `rgba(170,205,255,${(0.75 * k * (0.5 + 0.5 * h(i + 40))).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.7, ppm * 0.022);
            ctx.stroke();
          }
        }
      }
      if (g.songFx) {
        const T = g.songFx.t,
          rr = Math.hypot(ctx.canvas.width, ctx.canvas.height) * Math.min(1.1, 0.08 + T / 2.6),
          a = 0.22 * Math.max(0, 1 - T / 4); // (7.4.15) Whalesong: a pale ring of light going out over the screen
        const rg = ctx.createRadialGradient(mx, my, rr * 0.78, mx, my, rr);
        rg.addColorStop(0, 'rgba(214,230,240,0)');
        rg.addColorStop(0.7, `rgba(214,230,240,${a.toFixed(3)})`);
        rg.addColorStop(1, 'rgba(214,230,240,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      }
      /* (7.6.7, owner) the mark wash's drawn ring is gone: the burst that opens every skill carries it */
      ctx.restore();
    }
    // (7.4.19, owner) Dauntless: a force field of pressed water round him (or round the sub's hull). The same pale water
    // colour at every tier; a higher tier is a bigger field, a thicker brighter rim, more pressure rings closing in, more
    // bending of the water inside it, and from Bathysphere up the screen itself pulsing with the pressure. How hard it
    // all shows follows how much of the skill's extra depth is in use (g.pressK). It bursts out as it fires and is crushed
    // back in as it ends. Drawn by hand each frame: a lens, an uneven rim, rings and streaks, never a plain circle
    // (7.6.5, owner) Plunge: an iron anchor on its chain under him, dragging him (or the sub) down. Held against with the
    // stick, the chain goes taut and shudders, the bubbles are driven up past him and the silt is dragged down round him.
    // By tier: a plain black anchor, then a heavier one, then Drowned Anchor, green with weed and crusted with barnacles
    // (7.6.5, owner) Breath: as it fires, a burst of bubbles round him; while it runs, a soft blue light along his outline
    // (7.6.8, owner) Breath: no glow round him; the air coming in. Pale slivers of water stream in toward his tank from all
    // round, quickening as they near and vanishing into it, more of them with a stronger refill
    if (g.mode === 'play' && (g.breathGlow > 0 || g.breathFx) && !g.earl.inSub) {
      const e = g.earl,
        mx = S(e.x - (e.facing || 1) * 0.15),
        my = Sy(e.y - 0.1),
        k = Math.min(1, g.breathGlow || 0),
        t = g.time,
        nB = 22;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = 0; i < nB; i++) {
        const seed = i * 2.399,
          cyc = (t * 0.55 + i * 0.137) % 1,
          rr = ppm * (2.6 - 2.4 * cyc * cyc),
          a = seed + cyc * 1.2,
          x = mx + Math.cos(a) * rr,
          y = my + Math.sin(a) * rr * 0.8,
          ln = ppm * (0.12 + 0.35 * cyc),
          al = k * Math.sin(cyc * Math.PI) * 0.55;
        if (al < 0.02) continue;
        ctx.strokeStyle = `rgba(200,226,236,${al.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.6, ppm * 0.03);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - Math.cos(a) * ln, y - Math.sin(a) * ln * 0.8);
        ctx.stroke();
      }
      ctx.restore();
      if (g.breathFx && g.breathFx.t < 0.05 && g.bubbles)
        for (let i = 0; i < 26; i++) {
          const a = (i / 26) * TAU;
          g.bubbles.push({ x: e.x + Math.cos(a) * 0.5, y: e.y + Math.sin(a) * 0.5, r: 0.04 + Math.random() * 0.08, w: Math.random() * 6, t: 0 });
        }
    }
    // (7.11.4, PLAN_HEALTH) mending: no glow round him. Fine warm slivers rise off his body and fade, as heat leaves a wound
    // dressed; a burst of them as a skill fires or a dressing goes on, a slow trickle while a health skill runs
    if (g.mode === 'play' && (g.mendGlow > 0 || g.mendFx) && !g.earl.inSub) {
      const e = g.earl,
        t = g.time,
        k = Math.min(1, g.mendGlow || 0),
        burst = g.mendFx ? Math.max(0, 1 - g.mendFx.t / 1.6) : 0,
        nM = 18;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = 0; i < nM; i++) {
        const cyc = (t * (0.4 + burst * 0.6) + i * 0.173) % 1,
          along = (((i * 0.618) % 1) - 0.5) * 1.2 * EARL_H,
          x = S(e.x + along * (e.facing || 1) * Math.abs(Math.cos(e.angle || 0)) + Math.sin(i * 3.1 + t) * 0.06),
          y = Sy(e.y - 0.05 - cyc * (0.9 + burst * 0.6)),
          ln = ppm * (0.1 + 0.12 * (1 - cyc)),
          al = Math.max(k * 0.45, burst * 0.8) * Math.sin(cyc * Math.PI);
        if (al < 0.02) continue;
        ctx.strokeStyle = `rgba(232,176,148,${al.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.6, ppm * 0.025);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.sin(i + t) * ppm * 0.03, y + ln);
        ctx.stroke();
      }
      ctx.restore();
    }
    // (7.6.6, owner) Cast: the net flying out in an arc, opening as it goes, a weighted rim and its mesh; on landing it
    // draws shut. Snatch: a thin line whipped out to the fish and back
    // (9.19.0, owner: the Cast net was "literally like 2D over the screen, a flat net... I was thinking more of like a 3D
    // effect") the net as baked frames of a 3D mesh (tools/bake_castnet.py): thrown, it spins and blooms open; landed, it
    // turns over into a bell and is drawn shut into a sack round what it caught, the catch drawn between the mesh behind
    // and the mesh in front; then it is hauled back to the diver, shrinking and fading as it comes in
    const NB = NETIMG[g.castNet && g.castNet.tier === 'legendary' ? 'drag' : 'cast'];
    if (g.mode === 'play' && g.castNet && NB && NB.back.complete && NB.back.naturalWidth && NB.front.complete && NB.front.naturalWidth) {
      const N = g.castNet,
        e2 = g.earl;
      let fi,
        x,
        y,
        sc = (N.r * ppm) / NET_RIM,
        al = 1,
        p = 0,
        hl = 0;
      if (!N.landed) {
        const k = Math.min(1, N.t / N.dur);
        fi = Math.round(k * (NET_NT - 1));
        x = N.x0 + (N.x1 - N.x0) * k;
        y = N.y0 + (N.y1 - N.y0) * k - Math.sin(k * Math.PI) * 1.6;
      } else {
        p = clamp((N.t - N.dur) / N.purse, 0, 1);
        hl = clamp((N.t - N.dur - N.purse) / N.haul, 0, 1);
        const eh = hl * hl;
        fi = NET_NT + Math.round(p * (NET_NP - 1));
        x = N.x1 + (e2.x - N.x1) * eh;
        y = N.y1 + (e2.y - N.y1) * eh - Math.sin(hl * Math.PI) * 0.6;
        sc *= 1 - 0.45 * eh;
        al = 1 - Math.max(0, (hl - 0.7) / 0.3);
      }
      const cx = S(x),
        cy = Sy(y),
        w = NET_CELL * sc;
      ctx.save();
      ctx.globalAlpha = al;
      ctx.drawImage(NB.back, fi * NET_CELL, 0, NET_CELL, NET_CELL, cx - w / 2, cy - w / 2, w, w);
      for (const f of g.captureFx || []) {
        if (f.net !== N) continue;
        const sq = 1 - 0.7 * p,
          k2 = 1 - 0.45 * hl * hl;
        const fx2 = cx + f.ox * ppm * sq * k2,
          fy2 = cy + (f.oy * sq + 0.12 * N.r * p) * ppm * k2,
          Lf = Math.max(4, fishDrawLen(f.len) * ppm * (1 - 0.3 * p) * k2);
        ctx.save();
        ctx.translate(fx2, fy2);
        if (f.dir > 0) ctx.scale(-1, 1);
        ctx.rotate(Math.sin(t * 22 + f.ox * 9) * 0.3 * p);
        drawSpecies(ctx, f.sp, Lf, t * 6, 1, 0);
        ctx.restore();
      } // the catch struggling in it
      ctx.drawImage(NB.front, fi * NET_CELL, 0, NET_CELL, NET_CELL, cx - w / 2, cy - w / 2, w, w);
      ctx.restore();
    } else if (g.mode === 'play' && g.castNet) {
      const N = g.castNet,
        k = Math.min(1, N.t / N.dur),
        x = N.x0 + (N.x1 - N.x0) * k,
        y = N.y0 + (N.y1 - N.y0) * k - Math.sin(k * Math.PI) * 1.6,
        open = N.landed ? Math.max(0.25, 1 - (N.t - N.dur) * 1.5) : 0.3 + 0.7 * k,
        rr = N.r * open * ppm,
        cx = S(x),
        cy = Sy(y);
      ctx.save();
      ctx.lineCap = 'round';
      /* (7.6.13, owner) no throw line: the net flies alone */
      const rim = (t) => {
        const a = t * TAU,
          w = 1 + 0.07 * Math.sin(a * 5 + N.t * 9);
        return [cx + Math.cos(a) * rr * w, cy + Math.sin(a) * rr * 0.55 * w];
      };
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const [px, py] = rim(i / 40);
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(20,24,22,0.12)';
      ctx.fill();
      ctx.clip();
      ctx.strokeStyle = N.tier === 'legendary' ? 'rgba(206,188,140,0.55)' : 'rgba(190,184,160,0.45)';
      ctx.lineWidth = 0.7;
      const st = Math.max(4, rr / 5);
      ctx.beginPath();
      for (let d = -rr * 2; d <= rr * 2; d += st) {
        ctx.moveTo(cx + d - rr, cy - rr);
        ctx.lineTo(cx + d + rr, cy + rr);
        ctx.moveTo(cx + d + rr, cy - rr);
        ctx.lineTo(cx + d - rr, cy + rr);
      }
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = 'rgba(150,140,112,0.8)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const [px, py] = rim(i / 40);
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = '#2a261c';
      for (let i = 0; i < 12; i++) {
        const [px, py] = rim(i / 12);
        ctx.beginPath();
        ctx.ellipse(px, py, 1.7, 1.3, 0, 0, TAU);
        ctx.fill();
      } // (7.6.6) the lead weights round the rim
      ctx.restore();
    }
    // (7.6.13, owner) Snatch: never a line. A point of light darts out to the fish, small ripples of light spreading
    // where it passed; at the fish a ripple bursts round it as it is taken, and the light comes back. Talon: larger, amber
    if (g.mode === 'play' && g.snatchFx) {
      const F = g.snatchFx,
        tal = F.tier === 'legendary',
        C = tal ? [255, 196, 110] : [214, 230, 236],
        OUT = 0.22,
        BACK = 0.25,
        x0 = S(F.x0),
        y0 = Sy(F.y0),
        X1 = S(F.x1),
        Y1 = Sy(F.y1);
      const at = (k) => [x0 + (X1 - x0) * k, y0 + (Y1 - y0) * k - Math.sin(k * Math.PI) * ppm * 0.6];
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const sc = tal ? 1.6 : 1;
      for (let i = 1; i < 7; i++) {
        const f = i / 7;
        for (const [born, dirK] of [
          [f * OUT, 1],
          [OUT + 0.08 + (1 - f) * BACK, 0.6]
        ]) {
          const age = F.t - born;
          if (age < 0 || age > 0.45) continue;
          const [rx, ry] = at(f),
            rr = ppm * sc * (0.06 + age * 0.7),
            al = Math.pow(1 - age / 0.45, 1.6) * 0.55 * dirK;
          ctx.strokeStyle = `rgba(${C[0]},${C[1]},${C[2]},${al.toFixed(3)})`;
          ctx.lineWidth = Math.max(0.6, ppm * 0.025 * sc * (1 - age));
          ctx.beginPath();
          ctx.ellipse(rx, ry, rr, rr * 0.8, i, 0, TAU);
          ctx.stroke();
        }
      } // small full ripples, blooming and fading like droplets
      const hk = F.t < OUT ? F.t / OUT : F.t < OUT + 0.08 ? 1 : Math.max(0, 1 - (F.t - OUT - 0.08) / BACK);
      if (F.t < OUT + 0.08 + BACK) {
        const [hx, hy] = at(hk),
          hr = ppm * 0.28 * sc,
          hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, hr);
        hg.addColorStop(0, `rgba(${C[0]},${C[1]},${C[2]},0.85)`);
        hg.addColorStop(0.35, `rgba(${C[0]},${C[1]},${C[2]},0.3)`);
        hg.addColorStop(1, `rgba(${C[0]},${C[1]},${C[2]},0)`);
        ctx.fillStyle = hg;
        ctx.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
      }
      for (const d0 of [0, 0.09]) {
        const age = F.t - OUT - d0;
        if (age < 0 || age > 0.4) continue;
        const rr = ppm * sc * (0.3 + age * 2.2);
        ctx.strokeStyle = `rgba(${C[0]},${C[1]},${C[2]},${((1 - age / 0.4) * 0.6).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.8, ppm * 0.045 * sc);
        ctx.beginPath();
        ctx.arc(X1, Y1, rr, 0.3, 5.9);
        ctx.stroke();
      }
      ctx.restore();
    }
    // (7.6.6, owner) Ironskin: a cold steel sheen on him and hard glints sliding across it, as light off worked metal (no ring round him); a bite
    // throws sparks off it (slivers, not dots)
    if (g.mode === 'play' && g.ironT > 0 && !g.earl.inSub) {
      const e = g.earl,
        mx = S(e.x),
        my = Sy(e.y); // (7.6.8) the iron is on his own figure now; only the sparks off it when something bites
      if (g.ironHit && g.time - g.ironHit.t < 0.4) {
        const h = 1 - (g.time - g.ironHit.t) / 0.4;
        ctx.save();
        ctx.strokeStyle = `rgba(255,214,150,${(0.9 * h).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 9; i++) {
          const a = i * 0.7 + g.ironHit.t * 13,
            r0 = ppm * 0.35,
            r1 = r0 + ppm * 0.5 * (1 - h * 0.5);
          ctx.beginPath();
          ctx.moveTo(mx + Math.cos(a) * r0, my + Math.sin(a) * r0);
          ctx.lineTo(mx + Math.cos(a) * r1, my + Math.sin(a) * r1);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    // (7.6.6, owner) Shoal: small silver fish turning round him in a loose ring, each a slim body flashing as it turns
    // (7.6.8, owner) Shoal: real anchovies (the game's own drawing), a school that moves as one: each fish follows its own
    // place in a loose, ragged body that wheels round him, swings wide and tight, turns about together every few seconds,
    // and flashes silver as its flank catches the light; never a ring, never even spacing
    // (7.6.13, owner) Shoal: a real school that keeps him company. One body with its own momentum chases a point that
    // drifts slowly round him (beside him, ahead, behind), so it trails, overtakes and sweeps past him as a school does; the
    // fish keep places in a long ragged shoal along its heading, each facing the way it swims, and they flash together
    // as the school turns. More fish, and a longer school, by tier
    // (7.6.6, owner) Revel: the water flickers with warm lantern colours in time with the music (Carnival: stronger, and
    // the glows in the water pulse with it)
    // (7.6.7, owner) Revel: the sea lit in vivid lantern colours. The water's own colour swings through crimson, amber,
    // violet and kelp green in time; from Revel+ soft-edged coloured shafts fall from above, swaying; lantern jellies (a
    // ribbed bell with a hot heart and trailing threads, each its own colour) drift round him, lighting the water round
    // themselves, more of them by tier. The light itself (as bright as a Flare+) comes through the light map
    // (7.6.7) Temper's heated figure, laid over him here, after the deep's darkness, so it glows as hot metal does
    // (7.6.32, owner) Ironskin: three small steel shields circling him on a tilted orbit, each turning on its own upright as
    // it goes (narrowing to its edge and back), lit across its face, a dark rim and a domed boss; those passing behind him
    // dimmer and smaller. A glint runs over one now and then. They fade in and out with the skill
    if (g.mode === 'play' && g.ironT > 0 && !g.earl.inSub) {
      const e = g.earl,
        k = Math.min(1, g.ironT / 1.5, (g.ironFx ? g.ironFx.t : 9) * 2),
        cx = S(e.x),
        cy = Sy(e.y) - ppm * 0.15,
        R = ppm * 1.05,
        sz = ppm * 0.36,
        t = g.time;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (let i = 0; i < 3; i++) {
        const a = t * 1.5 + (i * TAU) / 3,
          z = Math.sin(a),
          x = cx + Math.cos(a) * R,
          y = cy + z * R * 0.32 - Math.cos(a) * R * 0.12,
          sc = 0.82 + 0.18 * z,
          turn = Math.cos(t * 2.3 + i * 1.9),
          w = Math.max(0.12, Math.abs(turn));
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(a) * 0.18);
        ctx.scale(w * sc, sc);
        ctx.globalAlpha = k * (z < 0 ? 0.55 : 0.95);
        const sh = new Path2D();
        sh.moveTo(-sz * 0.5, -sz * 0.55);
        sh.quadraticCurveTo(0, -sz * 0.66, sz * 0.5, -sz * 0.55);
        sh.bezierCurveTo(sz * 0.52, sz * 0.05, sz * 0.3, sz * 0.45, 0, sz * 0.66);
        sh.bezierCurveTo(-sz * 0.3, sz * 0.45, -sz * 0.52, sz * 0.05, -sz * 0.5, sz * 0.55 * -1);
        sh.closePath();
        const lit = turn > 0 ? 1 : 0.7,
          gr = ctx.createLinearGradient(-sz * 0.5, -sz * 0.6, sz * 0.4, sz * 0.6);
        gr.addColorStop(0, `rgb(${Math.round(200 * lit)},${Math.round(206 * lit)},${Math.round(208 * lit)})`);
        gr.addColorStop(0.45, `rgb(${Math.round(120 * lit)},${Math.round(128 * lit)},${Math.round(134 * lit)})`);
        gr.addColorStop(1, '#3a3f44');
        ctx.fillStyle = gr;
        ctx.fill(sh);
        ctx.lineWidth = Math.max(1, sz * 0.09);
        ctx.strokeStyle = '#24282c';
        ctx.stroke(sh);
        ctx.lineWidth = Math.max(0.6, sz * 0.035);
        ctx.strokeStyle = 'rgba(220,226,228,0.55)';
        ctx.beginPath();
        ctx.moveTo(-sz * 0.42, -sz * 0.47);
        ctx.quadraticCurveTo(0, -sz * 0.57, sz * 0.42, -sz * 0.47);
        ctx.stroke(); // the top edge catching light
        const bg = ctx.createRadialGradient(-sz * 0.04, -sz * 0.06, 0, 0, 0, sz * 0.14);
        bg.addColorStop(0, '#e2e6e8');
        bg.addColorStop(1, '#4a5056');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.ellipse(0, -sz * 0.02, sz * 0.13, sz * 0.13, 0, 0, TAU);
        ctx.fill(); // the boss
        const gl = (t * 0.6 + i * 0.37) % 1;
        if (gl < 0.18 && z > 0) {
          const q = Math.sin((gl / 0.18) * Math.PI);
          ctx.globalCompositeOperation = 'lighter';
          glint(ctx, sz * 0.2, -sz * 0.3, sz * 0.5, q * k, 0);
        }
        ctx.restore();
      }
      ctx.restore();
    }
    if (this.temperDraw && this.suitC && g.mode === 'play') {
      const T = this.temperDraw;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = T.k * T.lv * (0.85 + 0.15 * Math.sin(g.time * 1.7));
      ctx.drawImage(this.suitC, 0, 0);
      if (T.leg) {
        ctx.globalAlpha = T.k * (0.25 + 0.12 * Math.sin(g.time * 2.2));
        ctx.drawImage(this.suitC, 0, 0);
      }
      ctx.restore();
    }
    if (g.mode === 'play' && g.revelFx) {
      const F = g.revelFx,
        fade = Math.min(1, F.t / 0.8, (F.dur + 1.5 - F.t) / 1.5),
        beat = 0.5 + 0.5 * Math.cos(F.t * Math.PI * 2 * 1.9);
      const PAL = [
          [214, 40, 52],
          [240, 150, 30],
          [150, 60, 210],
          [60, 190, 90],
          [230, 80, 150]
        ],
        ph = F.t * 0.45,
        pi0 = Math.floor(ph) % PAL.length,
        pf = ph % 1,
        C = PAL[pi0].map((v, q) => Math.round(v + (PAL[(pi0 + 1) % PAL.length][q] - v) * pf));
      const e = g.earl,
        m = e.inSub ? g.sub : e,
        mx = S(m.x),
        my = Sy(m.y);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'soft-light';
      ctx.fillStyle = `rgba(${C[0]},${C[1]},${C[2]},${(fade * (0.32 + 0.1 * F.lv) * (0.65 + 0.35 * beat)).toFixed(3)})`;
      ctx.fillRect(0, 0, this.W, this.H);
      ctx.globalCompositeOperation = 'lighter';
      // (7.6.28, owner) the shafts are god rays (godRay above): two (Revel+) or three (Carnival) wide, soft shafts from above,
      // swaying slowly, their colour soaked toward the water's own blue so they tint it instead of striping it
      if (F.lv >= 2) {
        const rc = this.revelC || (this.revelC = Object.assign(document.createElement('canvas'), { width: RAY_TW, height: RAY_TH })),
          nS = F.lv === 2 ? 2 : 3;
        for (let i = 0; i < nS; i++) {
          const Ci = PAL[(pi0 + i * 2) % PAL.length],
            Cw = [Math.round(Ci[0] * 0.6 + 70 * 0.4), Math.round(Ci[1] * 0.6 + 120 * 0.4), Math.round(Ci[2] * 0.6 + 140 * 0.4)];
          const x = this.W * ((i + 0.5) / nS) + Math.sin(F.t * 0.23 + i * 2.1) * this.W * 0.09,
            tilt = 0.16 * Math.sin(F.t * 0.17 + i * 1.7) + (i - (nS - 1) / 2) * 0.14,
            w = this.W * (0.55 + 0.12 * F.lv) * (0.85 + 0.15 * Math.sin(i * 3.1)),
            len = this.H * 1.45;
          godRay(ctx, rc, x, -this.H * 0.12, len, w, tilt, Cw, fade * (0.55 + 0.12 * F.lv) * (0.8 + 0.2 * beat), F.t + i * 7, i % 3);
        }
      }
      const nL = [0, 3, 5, 8][F.lv],
        R0 = ppm * (e.inSub ? 7 : 3.2);
      for (let i = 0; i < nL; i++) {
        const Ci = PAL[i % PAL.length],
          a = (i / nL) * TAU + F.t * (0.25 + (i % 3) * 0.05),
          rr = R0 * (0.8 + 0.35 * Math.sin(i * 2.3 + F.t * 0.4)),
          x = mx + Math.cos(a) * rr * 1.25,
          y = my + Math.sin(a) * rr * 0.7 + Math.sin(F.t * 1.3 + i) * ppm * 0.25,
          pulse = 0.6 + 0.4 * Math.cos(F.t * Math.PI * 2 * 1.9 + i * 0.9),
          sz = ppm * (0.2 + 0.03 * F.lv);
        const pool = ctx.createRadialGradient(x, y, 0, x, y, ppm * (1.6 + 0.3 * F.lv));
        pool.addColorStop(0, `rgba(${Ci[0]},${Ci[1]},${Ci[2]},${(0.2 * fade * pulse).toFixed(3)})`);
        pool.addColorStop(1, `rgba(${Ci[0]},${Ci[1]},${Ci[2]},0)`);
        ctx.fillStyle = pool;
        ctx.fillRect(x - ppm * 3, y - ppm * 3, ppm * 6, ppm * 6);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(F.t * 0.9 + i) * 0.2);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = fade;
        const bell = ctx.createLinearGradient(0, -sz, 0, sz * 0.4);
        bell.addColorStop(0, `rgba(${Math.min(255, Ci[0] + 60)},${Math.min(255, Ci[1] + 60)},${Math.min(255, Ci[2] + 60)},0.95)`);
        bell.addColorStop(1, `rgba(${Ci[0]},${Ci[1]},${Ci[2]},0.55)`);
        ctx.fillStyle = bell;
        ctx.beginPath();
        ctx.moveTo(-sz, sz * 0.25);
        ctx.bezierCurveTo(-sz * 1.05, -sz * 0.9, sz * 1.05, -sz * 0.9, sz, sz * 0.25);
        ctx.quadraticCurveTo(sz * 0.5, sz * 0.05, 0, sz * 0.3);
        ctx.quadraticCurveTo(-sz * 0.5, sz * 0.05, -sz, sz * 0.25);
        ctx.fill();
        ctx.strokeStyle = `rgba(255,240,220,${(0.45 * pulse).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.6, sz * 0.07);
        for (const rx of [-0.5, 0, 0.5]) {
          ctx.beginPath();
          ctx.moveTo(rx * sz, -sz * 0.62 * (1 - Math.abs(rx) * 0.5));
          ctx.quadraticCurveTo(rx * sz * 1.25, -sz * 0.1, rx * sz * 1.5, sz * 0.2);
          ctx.stroke();
        }
        ctx.strokeStyle = `rgba(${Ci[0]},${Ci[1]},${Ci[2]},0.6)`;
        for (let q = 0; q < 4; q++) {
          const tx = (q - 1.5) * sz * 0.4;
          ctx.beginPath();
          ctx.moveTo(tx, sz * 0.25);
          ctx.quadraticCurveTo(tx + Math.sin(F.t * 2 + q + i) * sz * 0.4, sz * 1.1, tx + Math.sin(F.t * 1.6 + q) * sz * 0.3, sz * 1.9);
          ctx.stroke();
        }
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = `rgba(255,236,200,${(0.85 * pulse).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, -sz * 0.2, sz * 0.22, sz * 0.3, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
        ctx.globalCompositeOperation = 'lighter';
      }
      ctx.restore();
    }
    // (7.6.8, owner) Nacre: while it runs a mother-of-pearl shimmer chases round the net's rim (rose, green, blue, never one
    // colour), and a lucky catch lets a real pearl rise from the fish, turning and glinting, before it fades
    if (g.mode === 'play' && g.nacreT > 0 && g.toolTip && !g.earl.inSub) {
      const hx = S(g.toolTip.x),
        hy = Sy(g.toolTip.y),
        hr = Math.max(14, ppm * 0.7) * 0.62,
        NC = [
          [236, 196, 206],
          [196, 230, 210],
          [190, 206, 240],
          [240, 226, 196]
        ];
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const a0 = g.time * 1.6 + (i * TAU) / 4,
          nq = g.time * 0.8,
          nf = Math.floor(nq),
          nk = Math.min(1, (nq - nf) * 2.5),
          Ca = NC[(i + nf + 3) % 4],
          Cb = NC[(i + nf) % 4],
          C = [0, 1, 2].map((q3) => Math.round(Ca[q3] + (Cb[q3] - Ca[q3]) * nk));
        /* (10.7.1, the sweep) each arc's colour runs into the next over four tenths of a second: all four changed at once */ for (
          let q2 = 0;
          q2 < 5;
          q2++
        ) {
          const t0 = q2 / 5;
          ctx.strokeStyle = `rgba(${C[0]},${C[1]},${C[2]},${(0.6 * (1 - t0)).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.7, ppm * 0.04 * (1 - t0 * 0.6));
          ctx.beginPath();
          ctx.arc(hx, hy, hr, a0 - t0 * 0.7 - 0.14, a0 - t0 * 0.7);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    if (g.mode === 'play' && g.pearlFx) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (const p of g.pearlFx) {
        const k = p.t / 1.8,
          x = S(p.x + Math.sin(p.t * 3) * 0.12),
          y = Sy(p.y - 0.4 - k * 1.8),
          r = Math.max(4, ppm * 0.17),
          a = Math.min(1, p.t * 6) * (1 - Math.max(0, k - 0.7) / 0.3);
        ctx.globalAlpha = a;
        const pg = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        pg.addColorStop(0, '#fffaf2');
        pg.addColorStop(0.45, '#eadfd6');
        pg.addColorStop(0.8, '#c4b4b6');
        pg.addColorStop(1, '#8c7e84');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(210,236,230,${(0.35 * a).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.6, r * 0.18);
        ctx.beginPath();
        ctx.arc(x, y, r * 0.72, Math.PI * 0.15 + p.t * 2, Math.PI * 0.75 + p.t * 2);
        ctx.stroke();
        const gl = Math.max(0, Math.sin(p.t * 7));
        if (gl > 0.6) {
          ctx.strokeStyle = `rgba(255,252,240,${((gl - 0.6) * 2 * a).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x - r * 1.6, y - r * 0.9);
          ctx.lineTo(x + r * 0.2, y - r * 0.2);
          ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.restore();
    }
    // (7.6.8, owner) Siphon: the water ahead of the jet lit (a soft cone off the mantle's tip); Kraken's eyes burning amber
    // and the sharp living specks along its arms; and the ink it leaves, puffs that billow, curl at their edges and thin out
    if (g.mode === 'play' && g.inkPuffs) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      // (7.6.12, owner, from a photograph of squid ink) not clouds but threads and veils: from a small dense knot, a few
      // filaments wind out, each thick and dark at its root and hair-fine at its tip, curling slowly as it spreads and
      // sinks; between neighbouring filaments a torn translucent veil. Never heavy: sepia-black at low strength
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const p of g.inkPuffs) {
        const k = p.t / 7,
          a = Math.min(1, p.t * 5) * Math.pow(1 - k, 1.5),
          grow = ppm * p.r * (1.4 + Math.sqrt(p.t) * 3.2),
          x = S(p.x + Math.sin(p.s + p.t * 0.35) * p.t * 0.12),
          y = Sy(p.y - p.t * 0.06),
          NS = 4,
          NP = 18,
          strands = [];
        for (let j = 0; j < NS; j++) {
          const pts = [[x, y]];
          let ang = (p.d || 0) + Math.PI + (j - 1.5) * 0.75 + Math.sin(p.s * 3.1 + j) * 0.6,
            px = x,
            py = y;
          const seg = (grow / NP) * (0.8 + 0.4 * Math.sin(p.s + j * 2.3));
          for (let i = 1; i <= NP; i++) {
            ang += Math.sin(p.s * 1.7 + j * 4.1 + i * 0.42 + p.t * 0.4) * 0.38 + Math.sin(i * 0.9 + j) * 0.12 + (j - 1.5) * 0.05;
            px += Math.cos(ang) * seg;
            py += Math.sin(ang) * seg + seg * 0.12 * p.t;
            pts.push([px, py]);
          }
          strands.push(pts);
        }
        for (let j = 0; j < NS - 1; j++) {
          const A0 = strands[j],
            B0 = strands[j + 1];
          ctx.fillStyle = `rgba(46,32,40,${(0.09 * a).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(A0[0][0], A0[0][1]);
          for (let i = 1; i < A0.length * 0.8; i++) ctx.lineTo(A0[i][0], A0[i][1]);
          for (let i = Math.floor(B0.length * 0.75); i >= 0; i--) ctx.lineTo(B0[i][0], B0[i][1]);
          ctx.closePath();
          ctx.fill();
        } // the veils
        for (const pts of strands)
          for (let i = 1; i < pts.length; i++) {
            const u = i / pts.length;
            ctx.strokeStyle = `rgba(36,24,30,${(0.34 * a * (1 - u * 0.6)).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.5, ppm * 0.05 * p.r * (1 - u * 0.85));
            ctx.beginPath();
            ctx.moveTo(pts[i - 1][0], pts[i - 1][1]);
            ctx.lineTo(pts[i][0], pts[i][1]);
            ctx.stroke();
          }
        const kr = ppm * p.r * 0.28 * (1 + p.t * 0.2),
          kg = ctx.createRadialGradient(x, y, 0, x, y, kr);
        kg.addColorStop(0, `rgba(30,20,26,${(0.2 * a).toFixed(3)})`);
        kg.addColorStop(1, 'rgba(30,20,26,0)');
        ctx.fillStyle = kg;
        ctx.fillRect(x - kr, y - kr, kr * 2, kr * 2);
      } // the dense knot it came from
      ctx.restore();
    }
    if (g.mode === 'play' && g.siphon && this.siphLead) {
      const Q = g.siphon,
        Ld = this.siphLead,
        A2 = Q.A.siphon;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      /* (7.6.11, owner) no beam ahead: the water round him is lit as by a Flare (the light map), nothing more */
      if (A2.eyes && Ld.a > 0.05) {
        const Lp = Ld.Lp,
          H = Lp * 0.11,
          at = (lx, ly) => Ld.mx.transformPoint(new DOMPoint(lx, ly)),
          E = at(Lp * 0.015, -H * 0.06);
        const er = H * 0.32 * Math.hypot(Ld.mx.a, Ld.mx.b),
          eg = ctx.createRadialGradient(E.x, E.y, 0, E.x, E.y, er * 3.2),
          pulse = 0.85 + 0.15 * Math.sin(g.time * 9);
        eg.addColorStop(0, `rgba(255,214,130,${(0.95 * Ld.a * pulse).toFixed(3)})`);
        eg.addColorStop(0.3, `rgba(255,150,60,${(0.45 * Ld.a).toFixed(3)})`);
        eg.addColorStop(1, 'rgba(255,120,40,0)');
        ctx.fillStyle = eg;
        ctx.fillRect(E.x - er * 3.2, E.y - er * 3.2, er * 6.4, er * 6.4);
        ctx.strokeStyle = 'rgba(255,196,120,0.85)';
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(0.8, Lp * 0.003);
        for (let i = 0; i < 18; i++) {
          const u = 0.06 + ((i * 0.37) % 0.4),
            v = (((i * 0.61) % 1) - 0.5) * H * 1.2,
            fl = Math.max(0, Math.sin(g.time * 6 + i * 2.3));
          if (fl < 0.3) continue;
          const p0 = at(u * Lp, v),
            p1 = at(u * Lp + Lp * 0.014, v - Lp * 0.003);
          ctx.globalAlpha = fl * Ld.a;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }
    // (7.6.26, owner) Eagle Eye draws no lids over the screen (the lids of 7.6.5-7.6.8 were removed in 7.33.2)
    if (g.mode === 'play' && g.pressFx && !g.earl.inSub) {
      const F = g.pressFx,
        e = g.earl,
        tt = g.time,
        kk = g.pressK || 0,
        dkT = smoothstep(0.5, 1, kk),
        dkk = (this.pressDk = (this.pressDk ?? dkT) + (dkT - (this.pressDk ?? dkT)) * Math.min(1, Math.max(0, tt - (this.pressT0 ?? tt)) * 1.5)),
        _pt = (this.pressT0 = tt),
        jit = dkk * ppm * 0.035 * (1 + ({ rare: 0, exotic: 1, legendary: 2, mythical: 3 }[F.tier] ?? 0) * 0.3),
        mx = S(e.x) + Math.sin(tt * 5.1) * jit + Math.sin(tt * 3.3) * jit * 0.6,
        my =
          Sy(e.y) +
          Math.cos(tt * 4.4) * jit +
          Math.sin(tt * 2.7) *
            jit *
            // (7.4.22) the diver only; it shakes harder the nearer the limit
            0.5; /* (7.6.29, owner) nothing abrupt: the strain eases in from half the limit to the full limit, smoothed over time, and every shake is slow (no flicker) */
      const TI = { rare: 0, exotic: 1, legendary: 2, mythical: 3 }[F.tier] ?? 0,
        k = g.pressK || 0,
        dk = dkk,
        /* (7.4.25, owner) distortion: none up to 80 % of the limit, full at 100 % */ vis = (0.5 + 0.5 * k) * (0.8 + 0.12 * TI);
      const open = Math.min(1, F.t / 0.55),
        ease = 1 - Math.pow(1 - open, 3),
        over = open < 1 ? 1 + Math.sin(open * Math.PI) * 0.12 : 1;
      const close = F.end > 0 ? Math.min(1, F.end / 0.9) : 0,
        shut = close > 0 ? Math.pow(1 - close, 2.2) : 1;
      const sc = ease * over * shut,
        R0 = [2.2, 3.0, 3.8, 4.6][TI] * ppm * (1.08 - 0.32 * k),
        ry = 1,
        R = R0 * sc; // (7.4.22, owner) Hadal Heart the largest at 4.6 m; the nearer the limit, the more the water closes it in
      const sp = 1 + 2.5 * dk,
        rimFree = (a) =>
          R *
          (1 +
            (0.011 * Math.sin(a * 3 + tt * 0.9 * sp + 1.3) +
              0.008 * Math.sin(a * 5 - tt * 0.7 * sp + 0.4) +
              0.008 * Math.sin(a * 7 - tt * 1.7 * sp) +
              0.005 * Math.sin(a * 13 + tt * 2.9 * sp) +
              0.016 * dk * Math.sin(a * 19 + tt * 2.6) +
              0.01 * dk * Math.sin(a * 31 - tt * 3.4)) *
              (0.9 + 1.8 * dk) -
            // an uneven edge, flattened from above where the weight is; near the limit it warps and shudders
            (0.03 + 0.07 * dk) * Math.pow(Math.max(0, -Math.sin(a)), 2) * (0.6 + 0.2 * TI)); /* always shifting; past 80 % warping and shuddering */
      const VW = e.inSub ? null : this.beamVis(g, S, Sy, ppm, mx, my, 0, Math.PI, R * 1.25, 0),
        rimR = (a) => {
          const r = rimFree(a);
          if (!VW || !VW.cut) return r;
          let b = a % TAU;
          if (b > Math.PI) b -= TAU;
          else if (b < -Math.PI) b += TAU;
          return Math.max(0.5 * ppm, Math.min(r, this.visAt(VW, b) + 0.1 * ppm));
        }; /* (10.0.0, owner: "the bubble presses against a wall, squeezes in a corner") its rim stops at rock: flattened along a wall, pinched in a corner */
      const ring = (f, scl = 1) => {
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const a = (i / 40) * TAU,
            r = f(a) * scl;
          i ? ctx.lineTo(mx + Math.cos(a) * r, my + Math.sin(a) * r * ry) : ctx.moveTo(mx + Math.cos(a) * r, my + Math.sin(a) * r * ry);
        }
        ctx.closePath();
      };
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (R > 2) {
        // the lens: the water inside bent outward a little (the scene under it drawn again, magnified, clipped to the field)
        const mag = 1.05 + 0.025 * TI + 0.06 * k; // (7.4.21) the water inside bent harder
        if (sc > 0.3) {
          ctx.save();
          ctx.beginPath(); // (7.4.21) the bending in a band inside the rim only: he and the middle stay sharp
          for (let i = 0; i <= 64; i++) {
            const a = (i / 64) * TAU,
              rr = rimR(a) * 0.97;
            i ? ctx.lineTo(mx + Math.cos(a) * rr, my + Math.sin(a) * rr * ry) : ctx.moveTo(mx + Math.cos(a) * rr, my + Math.sin(a) * rr * ry);
          }
          const inner = TI >= 3 ? 0.72 : 0.5;
          for (let i = 64; i >= 0; i--) {
            const a = (i / 64) * TAU,
              rr = rimR(a) * inner;
            ctx.lineTo(mx + Math.cos(a) * rr, my + Math.sin(a) * rr * ry);
          }
          ctx.closePath();
          ctx.clip('evenodd');
          const cw = ctx.canvas.width,
            ch = ctx.canvas.height,
            w2 = R * 2.2,
            h2 = R * 2.2 * ry;
          try {
            ctx.globalAlpha = 0.9;
            ctx.drawImage(
              ctx.canvas,
              Math.max(0, mx - w2 / 2),
              Math.max(0, my - h2 / 2),
              Math.min(cw, w2),
              Math.min(ch, h2),
              mx - (w2 * mag) / 2,
              my - (h2 * mag) / 2,
              w2 * mag,
              h2 * mag
            );
          } catch (er) {
            /* a lens skipped */
          }
          ctx.globalAlpha = 1;
          const ig = ctx.createRadialGradient(mx, my, R * 0.2, mx, my, R);
          ig.addColorStop(0, 'rgba(84,104,134,0)');
          ig.addColorStop(0.75, `rgba(84,104,134,${(0.04 + 0.05 * vis).toFixed(3)})`);
          ig.addColorStop(1, `rgba(96,116,146,${(0.12 + 0.14 * vis).toFixed(3)})`);
          ctx.fillStyle = ig;
          ctx.fillRect(mx - R * 1.2, my - R * 1.2, R * 2.4, R * 2.4);
          // light moving inside it, slow
          ctx.globalCompositeOperation = 'lighter';
          for (let j = 0; j < 3 + TI; j++) {
            const a = tt * (0.4 + j * 0.13) + j * 2.1,
              px = mx + Math.cos(a) * R * 0.45,
              py = my + Math.sin(a * 1.3) * R * 0.35 * ry;
            const lg = ctx.createRadialGradient(px, py, 0, px, py, R * 0.35);
            lg.addColorStop(0, `rgba(90,110,140,${(0.05 * vis).toFixed(3)})`);
            lg.addColorStop(1, 'rgba(90,110,140,0)');
            ctx.fillStyle = lg;
            ctx.fillRect(px - R * 0.4, py - R * 0.4, R * 0.8, R * 0.8);
          }
          ctx.restore();
        }
        // (7.4.23, owner) particles: fine motes held in the field, slowly swirling round him, drawn outward to the rim as
        // the pressure builds; a few more drifting in the dark outside, all in the same twilight blue
        {
          const nM = 26 + TI * 12,
            sw = 0.03 + 0.05 * k; /* (7.6.32, owner) the motes drift and slowly sink, never streaming sideways round him */
          for (let j = 0; j < nM; j++) {
            const h1 = Math.sin(j * 12.9898) * 43758.5453,
              u = h1 - Math.floor(h1),
              h2 = Math.sin(j * 78.233) * 12543.123,
              v = h2 - Math.floor(h2);
            const a = u * TAU + tt * sw * (0.6 + v),
              rr = R * (0.25 + 0.68 * Math.pow(v, 0.7 - 0.4 * k)) * (1 + 0.03 * Math.sin(tt * 2 + j)),
              px = mx + Math.cos(a) * rr,
              py = my + Math.sin(a) * rr * ry + Math.sin(tt * 0.8 + j) * ppm * 0.08 + (((tt * 0.12 + v) % 1) - 0.5) * R * 0.35;
            const tw = 0.5 + 0.5 * Math.sin(tt * (1.5 + v * 2) + j * 3),
              al = (0.25 + 0.45 * tw) * (0.5 + 0.5 * vis) * shut * Math.min(1, sc * 1.5);
            const pr = Math.max(1, ppm * (0.03 + 0.04 * v)),
              fa = Math.PI / 2 + Math.sin(tt * 0.3 + j) * 0.5;
            ctx.strokeStyle = `rgba(132,150,180,${al.toFixed(3)})`;
            ctx.lineWidth = Math.max(0.7, pr * 0.45);
            ctx.beginPath();
            ctx.moveTo(px - Math.cos(fa) * pr, py - Math.sin(fa) * pr);
            ctx.quadraticCurveTo(px + Math.sin(fa) * pr * 0.4, py - Math.cos(fa) * pr * 0.4, px + Math.cos(fa) * pr, py + Math.sin(fa) * pr);
            ctx.stroke();
          }
        } // (7.4.24) flecks, not dots
        // (7.4.21, owner) the crush outside: the water beyond the field darkened and pressed, harder the more of the limit is
        // used; and just outside the rim a band of squeezed water (the scene drawn again, pulled in toward him)
        {
          const cw = ctx.canvas.width,
            ch = ctx.canvas.height,
            dk = (0.09 + 0.07 * TI) * (0.3 + 1.6 * k) * shut;
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, cw, ch);
          for (let i = 64; i >= 0; i--) {
            const a = (i / 64) * TAU,
              rr = rimR(a) * 1.02;
            i === 64 ? ctx.moveTo(mx + Math.cos(a) * rr, my + Math.sin(a) * rr * ry) : ctx.lineTo(mx + Math.cos(a) * rr, my + Math.sin(a) * rr * ry);
          }
          ctx.closePath();
          const og = ctx.createRadialGradient(mx, my, R * 0.9, mx, my, Math.max(R * 1.6, Math.hypot(cw, ch) * 0.6));
          og.addColorStop(0, `rgba(4,12,18,${Math.min(0.75, dk * 1.3).toFixed(3)})`);
          og.addColorStop(0.5, `rgba(3,9,14,${Math.min(0.7, dk).toFixed(3)})`);
          // the dark closing in from the edges ctx.fillStyle = og; ctx.fill('evenodd'); ctx.restore();
          og.addColorStop(1, `rgba(1,4,8,${Math.min(0.85, dk * (0.8 + 1.2 * k)).toFixed(3)})`);
          if (TI >= 1 && sc > 0.3) {
            ctx.save();
            ctx.beginPath();
            ring(rimR, 1.3 + 0.1 * TI);
            ctx.save();
            ctx.beginPath();
            for (let i = 0; i <= 64; i++) {
              const a = (i / 64) * TAU,
                rr = rimR(a) * (1.3 + 0.1 * TI);
              i ? ctx.lineTo(mx + Math.cos(a) * rr, my + Math.sin(a) * rr * ry) : ctx.moveTo(mx + Math.cos(a) * rr, my + Math.sin(a) * rr * ry);
            }
            for (let i = 64; i >= 0; i--) {
              const a = (i / 64) * TAU,
                rr = rimR(a) * 1.02;
              ctx.lineTo(mx + Math.cos(a) * rr, my + Math.sin(a) * rr * ry);
            }
            ctx.closePath();
            ctx.clip('evenodd');
            const sq = 1 - (0.03 + 0.015 * TI) * (0.5 + k) * (0.8 + 0.2 * Math.sin(tt * 3)),
              w3 = R * 3,
              h3 = R * 3 * ry;
            try {
              ctx.drawImage(ctx.canvas, mx - w3 / 2, my - h3 / 2, w3, h3, mx - (w3 * sq) / 2, my - (h3 * sq) / 2, w3 * sq, h3 * sq);
            } catch (er) {
              /* skipped */
            }
            ctx.fillStyle = `rgba(72,92,122,${((0.05 + 0.03 * TI) * vis).toFixed(3)})`;
            ctx.fillRect(mx - w3 / 2, my - h3 / 2, w3, h3);
            ctx.restore();
            ctx.restore();
          }
        }
        // the pressure closing in: wavy rings travelling inward from the water outside and flattening against the rim
        const nR = 4 + TI * 3,
          /* (7.6.33) heat: fewer rings, each of fewer points */ per = (2.0 - TI * 0.25) * (1 - 0.6 * dk); // (7.4.22) faster the nearer the limit
        for (let j = 0; j < nR; j++) {
          const ph = (tt / per + j / nR) % 1,
            rr = 1 + (1 - ph) * (1.3 + 0.25 * TI),
            al = Math.pow(ph, 1.4) * (0.22 + 0.14 * TI) * vis * shut;
          ctx.strokeStyle = `rgba(88,108,138,${(al * 0.8).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, (0.6 + TI * 0.25) * (0.5 + ph) * (1 + 0.6 * k)) * (ppm / 30); // (7.4.24) thinner, and more of them
          ring((a) => rimR(a) * (1 + (0.03 + 0.06 * dk) * (1 - ph) * Math.sin(a * 7 + j * 3 + tt * (1.5 + 1.2 * dk))), rr);
          ctx.stroke();
        }
        // streaks of weight bearing down on it from above, more of them the higher the tier
        const nS = 16 + TI * 14;
        ctx.lineCap = 'round';
        for (let j = 0; j < nS; j++) {
          const u = (j + 0.5) / nS - 0.5,
            a = -Math.PI / 2 + u * (2.2 + TI * 0.35),
            ph = (tt * (0.7 + 0.1 * TI) + j * 0.37) % 1,
            r1 = rimR(a) * (1.06 + (1 - ph) * 1.1),
            r2 = r1 + R * 0.25 * (0.5 + k);
          ctx.strokeStyle = `rgba(84,104,134,${(ph * (0.22 + 0.1 * TI) * vis * shut).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, ppm * 0.03 * (1 + TI * 0.25) * (0.7 + 0.6 * k));
          ctx.beginPath();
          ctx.moveTo(mx + Math.cos(a) * r2, my + Math.sin(a) * r2 * ry);
          ctx.lineTo(mx + Math.cos(a) * r1, my + Math.sin(a) * r1 * ry);
          ctx.stroke();
        }
        // (7.4.22) silt and specks driven in by the water and smashed against the rim, faster and more of them near the limit
        {
          const nP = Math.round((22 + TI * 14) * (0.5 + k)),
            spd = 0.6 + 1.8 * dk;
          for (let j = 0; j < nP; j++) {
            const a = j * 2.39996 + Math.sin(j * 7.1) * 0.3,
              ph = (tt * spd * (0.6 + (j % 5) * 0.12) + j * 0.137) % 1,
              d0 = rimR(a) * (1.02 + (1 - ph) * (1.6 + 0.3 * TI)),
              d1 = d0 + R * (0.05 + 0.15 * k * k) * (1 - ph * 0.5);
            ctx.strokeStyle = `rgba(108,128,160,${(Math.pow(ph, 1.2) * (0.3 + 0.35 * k) * shut).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.7, ppm * (0.02 + 0.015 * k));
            ctx.beginPath();
            ctx.moveTo(mx + Math.cos(a) * d1, my + Math.sin(a) * d1);
            ctx.lineTo(mx + Math.cos(a) * d0, my + Math.sin(a) * d0);
            ctx.stroke();
            if (ph > 0.9) {
              ctx.fillStyle = `rgba(132,150,178,${((ph - 0.9) * 6 * (0.3 + 0.4 * k) * shut).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(mx + Math.cos(a) * rimR(a) * 1.03, my + Math.sin(a) * rimR(a) * 1.03, Math.max(1.5, ppm * 0.07), 0, TAU);
              ctx.fill();
            }
          }
        } // a splash where it strikes
        // (7.4.22) near the limit the rim begins to crack: thin forks of light running in from it, flickering
        if (dk > 0) {
          const nC = Math.round((3 + TI * 2) * dk * 2) + 1;
          for (let j = 0; j < nC; j++) {
            const ph = tt * 1.15 + j * 0.37,
              seed = Math.floor(ph) * 7 + j,
              a = (seed * 2.399 + j) % TAU,
              fl = Math.sin(Math.PI * (ph - Math.floor(ph))) * (0.72 + 0.28 * Math.sin(tt * 23 + j * 5));
            if (fl < 0.02)
              continue; /* (10.8.0, the sweep) each crack has a life of its own, a little under a second: it comes up, trembles and dies away, and the next opens somewhere else. They had all jumped to new places three times a second and switched hard on and off. */
            let px = mx + Math.cos(a) * rimR(a),
              py = my + Math.sin(a) * rimR(a);
            ctx.strokeStyle = `rgba(150,168,196,${(fl * (k - 0.5) * 1.4 * shut).toFixed(3)})`;
            ctx.lineWidth = Math.max(1, ppm * 0.035);
            ctx.beginPath();
            ctx.moveTo(px, py);
            for (let q = 0; q < 4; q++) {
              const aa = a + Math.PI + Math.sin(seed * 3.1 + q * 2.3) * 0.7,
                l = R * (0.07 + 0.05 * Math.abs(Math.sin(seed + q)));
              px += Math.cos(aa) * l;
              py += Math.sin(aa) * l;
              ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
        }
        // the rim: a dark outer edge, the pale core (one line, its weight by the tier and the pressure), a thin lit inner
        // edge, and a soft halo; the water's own pale colour, never white
        const wCore = Math.max(1.2, (1.1 + TI * 0.6 + k * 1.8) * (ppm / 30)); // (7.4.21) a heavier rim
        ctx.strokeStyle = `rgba(10,22,28,${((0.22 + 0.1 * TI) * shut).toFixed(3)})`;
        ctx.lineWidth = wCore * 2.4;
        ring(rimR, 1.015);
        ctx.stroke();
        ctx.strokeStyle = `rgba(104,124,156,${((0.34 + 0.3 * vis) * shut).toFixed(3)})`;
        ctx.lineWidth = wCore;
        ring(rimR, 1);
        ctx.stroke();
        ctx.strokeStyle = `rgba(138,156,184,${((0.14 + 0.2 * vis) * shut).toFixed(3)})`;
        ctx.lineWidth = Math.max(1, wCore * 0.35);
        ring(rimR, 0.985);
        ctx.stroke();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(60,80,110,${((0.06 + 0.05 * TI) * vis * shut).toFixed(3)})`;
        ctx.lineWidth = wCore * 4;
        ring(rimR, 1);
        ctx.stroke();
        ctx.globalCompositeOperation = 'source-over';
      }
      // the burst as it opens: a shock ring thrown far out; the collapse as it ends: a flash where it closes on him
      if (F.t < 0.9) {
        const q = F.t / 0.9,
          rb = R0 * (0.6 + q * (2.2 + TI * 0.5)); // (7.4.24) the burst: a broken, uneven ripple thrown out, never a plain ring
        for (let i = 0; i < 40; i++) {
          const a0 = (i / 40) * TAU + Math.sin(i * 7.7) * 0.05,
            a1 = a0 + (TAU / 40) * (0.45 + 0.4 * Math.abs(Math.sin(i * 3.3))),
            w0 = rb * (1 + 0.06 * Math.sin(i * 5.1 + F.t * 9)),
            al = (1 - q) * (0.25 + 0.2 * Math.abs(Math.sin(i * 2.7))) * (0.8 + 0.1 * TI);
          ctx.strokeStyle = `rgba(104,124,156,${al.toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, ppm * (0.05 + 0.02 * TI) * (1 - q));
          ctx.beginPath();
          ctx.arc(mx, my, w0, a0, a1);
          ctx.stroke();
        }
      }
      if (close > 0.6) {
        const q = (close - 0.6) / 0.4,
          fr = R0 * 0.5 * (1 - q * 0.6);
        const fg = ctx.createRadialGradient(mx, my, 0, mx, my, fr);
        fg.addColorStop(0, `rgba(116,136,166,${(0.5 * (1 - q)).toFixed(3)})`);
        fg.addColorStop(1, 'rgba(116,136,166,0)');
        ctx.fillStyle = fg;
        ctx.fillRect(mx - fr, my - fr, fr * 2, fr * 2);
      }
      // from Bathysphere up the screen feels it: its edges pressing in with each ring that arrives; Hadal Heart trembles
      const pIn = TI >= 2 ? 1 : smoothstep(0.25, 0.6, k);
      this.pressPh = ((this.pressPh || 0) + Math.min(0.05, Math.max(0, tt - (this.pressPhT ?? tt))) / ((2.2 - TI * 0.25) * (1 - 0.4 * k))) % 1;
      this.pressPhT = tt; /* (7.6.29, owner) eased in, and its beat accumulated so a change of depth never makes it stutter */
      if (pIn > 0.01 && shut > 0.05) {
        const cw = ctx.canvas.width,
          ch = ctx.canvas.height,
          pul = Math.pow(Math.max(0, Math.sin(this.pressPh * TAU)), 3),
          a = (0.1 + 0.05 * TI) * (0.4 + 1.2 * k) * pul * shut * pIn;
        const vg = ctx.createRadialGradient(
          cw / 2,
          ch / 2,
          Math.min(cw, ch) * (0.45 - 0.06 * pul - 0.12 * k),
          cw / 2,
          ch / 2,
          Math.hypot(cw, ch) * 0.55
        );
        vg.addColorStop(0, 'rgba(6,14,20,0)');
        vg.addColorStop(1, `rgba(6,14,20,${a.toFixed(3)})`);
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, cw, ch);
        if (TI >= 3) g.fx.shake = Math.max(g.fx.shake || 0, 0.35 * dk * pul);
      }
      // (7.4.25) the view shakes only past 80 % // (7.4.22) the view shakes as the limit nears, at every tier
      if (dk > 0 && shut > 0.05) g.fx.shake = Math.max(g.fx.shake || 0, dk * (0.14 + 0.07 * TI));
      ctx.restore();
    }
    // (7.2.8) Sprint's water, made real: motes that live in the water itself (world places, still water), so they slide past
    // him exactly as fast as he really moves, and nothing can jump (never a clock times a changing speed).
    // (7.3.0) a meteor (owner): ahead of him the water is thrown aside, unevenly, in loose clumps, small motes and the odd
    // big one (it read as one even wall); behind him a tail of streaks off his fins; a burst from the fins when it fires.
    // Each tier a clear step: Sprint sparse; Sprint+ denser, with a stream of bubbles and a few blue sparks of
    // bioluminescence stirred up in the wake; Riptide the widest bow, a heavy bubble stream and many sparks (its light is
    // a wide soft glow in the light map). Sparks show more the darker the water
    {
      const em = g.mode === 'play' && this.sprintEmit && this.sprintEmit.t === g.time ? this.sprintEmit : null;
      const P = this.sprintP || (this.sprintP = []);
      const dt = clamp(g.time - (this.sprintT ?? g.time), 0, 0.1);
      this.sprintT = g.time;
      const rnd = Math.random;
      if (em && dt > 0) {
        const e = g.earl,
          m = em.inSub ? g.sub : e,
          sp = Math.hypot(m.vx || 0, m.vy || 0) || 1,
          dx = (m.vx || 0) / sp,
          dy = (m.vy || 0) / sp,
          nx = -dy,
          ny = dx;
        const TT = {
          rare: { bow: 52, tail: 34, bub: 8, spark: 0, w: 1 },
          exotic: { bow: 62, tail: 46, bub: 20, spark: 7, w: 1.3 },
          legendary: { bow: 105, tail: 80, bub: 38, spark: 30, w: 1.7 },
          mythical: { bow: 125, tail: 100, bub: 46, spark: 44, w: 1.9 }
        }[em.tier] || { bow: 52, tail: 34, bub: 8, spark: 0, w: 1 };
        // (7.4.0, owner) the sub's own shape: the bow wave off its nose (about 4.2 m ahead of its middle on a 9 m hull), the wake off
        // its propeller (4.6 m behind), spread over the hull's height, not a diver's outline round its middle
        const sz = em.inSub ? 1.5 : 1,
          head = em.inSub ? 4.2 : 0.9,
          fins = em.inSub ? 4.6 : 1.05,
          cap = 900,
          k = em.kS;
        const add = (q) => {
          if (P.length < cap) P.push(q);
        };
        const bow = (n) => {
          for (let i = 0; i < n; i++) {
            // thrown aside ahead of his head: wider the further out, faster the nearer the line
            const g2 = (rnd() + rnd() + rnd() - 1.5) / 1.5,
              across = g2 * 0.75 * sz * TT.w,
              side = Math.sign(across) || (rnd() < 0.5 ? -1 : 1),
              ahead = head + (0.15 + rnd() * rnd() * 1.6) * sz;
            const push = (0.8 + rnd() * 2.4) * TT.w * (0.5 + 0.5 * k) * (1.2 - Math.min(1, Math.abs(g2)) * 0.5);
            const clump = rnd() < 0.18 ? 2 + Math.floor(rnd() * 3) : 1; // loose clumps, so it is never an even spread
            for (let c = 0; c < clump; c++) {
              const j = c ? 0.12 * sz : 0;
              add({
                x: m.x + dx * ahead + nx * across + (rnd() - 0.5) * j,
                y: m.y + dy * ahead + ny * across + (rnd() - 0.5) * j,
                vx: nx * side * push + dx * sp * 0.06,
                vy: ny * side * push + dy * sp * 0.06,
                age: 0,
                life: 0.7 + rnd() * 1.6,
                k: 0,
                r: 0.25 + rnd() * rnd() * 1.6,
                a: 0.3 + rnd() * 0.7
              });
            }
          }
        };
        const tail = (n) => {
          for (let i = 0; i < n; i++) {
            const j = (rnd() + rnd() - 1) * 0.22 * sz * TT.w; // the tail: off the fins, left behind in the water
            add({
              x: m.x - dx * (fins + rnd() * 0.3 * sz) + nx * j,
              y: m.y - dy * (fins + rnd() * 0.3 * sz) + ny * j,
              vx: -dx * sp * (0.04 + rnd() * 0.1) + nx * (rnd() - 0.5) * 0.4,
              vy: -dy * sp * (0.04 + rnd() * 0.1) + ny * (rnd() - 0.5) * 0.4,
              age: 0,
              life: 0.5 + rnd() * 0.9,
              k: 2,
              r: 0.5 + rnd() * 1.3,
              a: 0.25 + rnd() * 0.5
            });
          }
        };
        const bub = (n, spread = 0.3) => {
          for (let i = 0; i < n; i++) {
            const j = (rnd() - 0.5) * spread * sz;
            add({
              x: m.x - dx * (fins + rnd() * 0.4) + nx * j,
              y: m.y - dy * (fins + rnd() * 0.4) + ny * j,
              vx: -dx * 0.5 + (rnd() - 0.5) * 0.5,
              vy: -dy * 0.5 - 0.25,
              age: 0,
              life: 1.2 + rnd() * 1.4,
              k: 1,
              r: 0.5 + rnd() * rnd() * 2.2 * (em.inSub ? 1.4 : 1),
              a: 1
            });
          }
        };
        const spark = (n) => {
          for (let i = 0; i < n; i++) {
            const back = rnd() * 2.2 * sz,
              j = (rnd() + rnd() - 1) * 0.9 * sz * TT.w; // stirred up along him and in his wake
            add({
              x: m.x - dx * back + nx * j,
              y: m.y - dy * back + ny * j,
              vx: (rnd() - 0.5) * 0.3,
              vy: (rnd() - 0.5) * 0.3,
              age: 0,
              life: 0.5 + rnd() * 0.9,
              k: 3,
              r: 0.6 + rnd() * 0.8,
              a: 0.5 + rnd() * 0.5
            });
          }
        };
        // (7.4.26, owner) the meteor's head: water packed right at his nose and streaming back past him, close and dense, so
        // the front of him reads as the leading point of the rush
        const nose = (n) => {
          for (let i = 0; i < n; i++) {
            const g3 = (rnd() + rnd() - 1) * 0.32 * sz,
              ahead = head * 0.85 + rnd() * rnd() * 0.45 * sz,
              side = Math.sign(g3) || 1,
              sv = (0.3 + rnd() * 0.9) * TT.w;
            add({
              x: m.x + dx * ahead + nx * g3,
              y: m.y + dy * ahead + ny * g3,
              vx: -dx * sp * (0.12 + rnd() * 0.18) + nx * side * sv,
              vy: -dy * sp * (0.12 + rnd() * 0.18) + ny * side * sv,
              age: 0,
              life: 0.25 + rnd() * 0.5,
              k: 0,
              r: 0.2 + rnd() * rnd() * 0.9,
              a: 0.45 + rnd() * 0.55
            });
          }
        };
        const acc = (key, rate) => {
          this[key] = (this[key] || 0) + rate * dt;
          const n = Math.floor(this[key]);
          this[key] -= n;
          return n;
        };
        bow(acc('spBow', TT.bow * k));
        nose(acc('spNose', TT.bow * 1.1 * k));
        tail(acc('spTail', TT.tail * k));
        bub(acc('spBub', TT.bub * (0.4 + 0.6 * k)));
        if (TT.spark) spark(acc('spSpark', TT.spark * k));
        if (em.at != null && this.sprintBurstAt !== em.at) {
          this.sprintBurstAt = em.at; // the kick: water and bubbles burst from his fins
          const nb = em.tier === 'mythical' ? 84 : em.tier === 'legendary' ? 70 : em.tier === 'exotic' ? 42 : 24;
          for (let i = 0; i < nb; i++) {
            const an = Math.atan2(-dy, -dx) + (rnd() - 0.5) * 2.6,
              v = (0.8 + rnd() * 2.2) * TT.w;
            add({
              x: m.x - dx * fins,
              y: m.y - dy * fins,
              vx: Math.cos(an) * v,
              vy: Math.sin(an) * v,
              age: 0,
              life: 0.6 + rnd() * 1.0,
              k: 0,
              r: 0.3 + rnd() * rnd() * 1.6,
              a: 0.4 + rnd() * 0.6
            });
          }
          bub(nb >> 1, 0.9);
          if (TT.spark) spark(nb >> 1);
        }
      }
      if (P.length) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        const dr = Math.max(1, ppm / 40),
          dark = clamp((this.cam.y - 30) / 270, 0, 1); /* bioluminescence is not seen in sunlit water */
        for (let i = P.length - 1; i >= 0; i--) {
          const q = P[i];
          q.age += dt;
          if (q.age >= q.life) {
            P.splice(i, 1);
            continue;
          }
          const damp = Math.exp(-dt * (q.k === 1 ? 0.8 : q.k === 3 ? 1.5 : 2.4));
          q.vx *= damp;
          q.vy *= damp;
          if (q.k === 1) q.vy -= 0.5 * dt;
          /* bubbles rise */ q.x += q.vx * dt;
          q.y += q.vy * dt;
          const f = q.age / q.life,
            x0 = S(q.x),
            y0 = Sy(q.y);
          if (x0 < -20 || y0 < -20 || x0 > this.W + 20 || y0 > this.H + 20) {
            q.sx = x0;
            q.sy = y0;
            continue;
          }
          const lx = q.sx ?? x0,
            ly = q.sy ?? y0,
            mvx = x0 - lx,
            mvy = y0 - ly,
            ml = Math.hypot(mvx, mvy);
          if (q.k === 1) {
            const a = Math.min(1, f * 6) * (1 - f) ** 1.4;
            ctx.globalAlpha = a * 0.55;
            ctx.strokeStyle = 'rgb(214,226,220)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(x0, y0, q.r * dr * 1.4, 0, TAU);
            ctx.stroke();
            ctx.globalAlpha = a * 0.4;
            ctx.fillStyle = 'rgb(240,244,236)';
            ctx.fillRect(x0 - q.r * dr * 0.5, y0 - q.r * dr * 0.6, dr * 0.9, dr * 0.9);
          } else if (q.k === 3) {
            // a spark of bioluminescence: flares as it is stirred, then fades. (7.4.24, owner) a tiny sharp
            // point drawn out a little along its drift with a faint glow close round it, never a soft round blob
            const a = (f < 0.15 ? f / 0.15 : (1 - f) ** 1.6) * q.a * dark,
              rr = (1.6 + q.r * 2.2) * dr,
              sp = Math.hypot(q.vx || 0, q.vy || 0) || 1,
              ux = (q.vx || 0) / sp,
              uy = (q.vy || 0) / sp,
              ln = rr * (1.2 + Math.min(2, sp));
            ctx.globalCompositeOperation = 'lighter';
            ctx.lineCap = 'round';
            ctx.strokeStyle = `rgba(120,160,210,${(0.35 * a).toFixed(3)})`;
            ctx.lineWidth = Math.max(1.5, rr * 0.9);
            ctx.beginPath();
            ctx.moveTo(x0 - ux * ln * 0.5, y0 - uy * ln * 0.5);
            ctx.lineTo(x0 + ux * ln * 0.5, y0 + uy * ln * 0.5);
            ctx.stroke();
            ctx.strokeStyle = `rgba(206,226,242,${(0.95 * a).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.8, rr * 0.3);
            ctx.beginPath();
            ctx.moveTo(x0 - ux * ln * 0.35, y0 - uy * ln * 0.35);
            ctx.lineTo(x0 + ux * ln * 0.35, y0 + uy * ln * 0.35);
            ctx.stroke();
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
          } else {
            // a mote (k 0) or a tail streak (k 2): smeared along its motion on the screen, so its length shows his speed
            const a = Math.min(1, f * 5) * (1 - f) ** 1.3 * q.a,
              kk = Math.min(1, (q.k === 2 ? 22 : 10) / (ml + 1e-3)),
              ln = q.k === 2 ? 2.6 : 1.5;
            ctx.globalAlpha = a * (q.k === 2 ? 0.42 : 0.62);
            ctx.strokeStyle = q.k === 2 ? 'rgb(226,232,224)' : 'rgb(210,222,216)';
            ctx.lineCap = 'round';
            ctx.lineWidth = Math.max(0.8, q.r * dr * (q.k === 2 ? 0.8 : 1.1));
            ctx.beginPath();
            ctx.moveTo(x0 - mvx * ln * kk, y0 - mvy * ln * kk);
            ctx.lineTo(x0, y0);
            ctx.stroke();
          }
          q.sx = x0;
          q.sy = y0;
        }
        ctx.restore();
        ctx.globalAlpha = 1;
      }
    }
    if (g.mode === 'play' && g.echoAt != null && g.time - g.echoAt < 1.6) {
      const k = (g.time - g.echoAt) / 1.6,
        e = g.earl,
        m = e.inSub ? g.sub : e;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.strokeStyle = `rgba(150,230,214,${(0.6 * (1 - k)).toFixed(3)})`;
      ctx.lineWidth = 3 * (1 - k) + 1;
      ctx.beginPath();
      ctx.arc(S(m.x), Sy(m.y), k * Math.max(this.W, this.H) * 0.7, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    if (g.mode === 'play' && g.subGuardT > 0) {
      const sx0 = S(g.sub.x),
        sy0 = Sy(g.sub.y),
        q = 0.5 + 0.5 * Math.sin(g.time * 6);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.strokeStyle = `rgba(200,224,240,${(0.3 + 0.25 * q).toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(sx0, sy0 - ppm * 0.6, ppm * 5.2, ppm * 2.6, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    if (g.tideFx) {
      const k = Math.min(1, g.tideFx.t / 1.2) * Math.min(1, (4.2 - g.tideFx.t) / 1);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(40,110,200,${(0.55 * k).toFixed(3)})`;
      ctx.fillRect(0, 0, this.W, this.H);
      ctx.globalCompositeOperation = 'source-over';
      ctx.restore();
      /* (7.6.7) no drawn rings: the burst carries them */ if (fx) fx.redTint = (fx.redTint || 0) * (1 - k);
    }
    ctx.restore();
  }
};
