// (10.8.0) The renderer's marks and screen effects: the tutorial's marks on the world, and what is laid over the whole
// picture at the end of a frame (a part of js/render.js, put back on the Renderer there; moved here by
// tools/move_methods.cjs).
import { MONSTER_LEN, drawMonster } from './monster_draw.js';
import { clamp, TAU, lerp, smoothstep, hexToRgb } from './util.js';
import { drawPrompt } from './fittings.js';
import { eyePicture } from './hud.js';
import { ACCENT } from './scrolls.js';
import { fishDrawLen } from './render.js';

export const screen = {
  drawMarks(g, F) {
    const { ctx, W, H, ppm, t, S, Sy, inView, glowPts } = F;

    // brackets around what the net, slurp gun or claw will go for (a setting: pause menu)
    // (4.2.0, 4.3.1) the tutorial: a stream of brass chevrons flowing from Earl to where to go, a ring pulsing round
    // the fish (or the spot), and an arrow at the edge of the screen when it is off screen. No words: the game's own
    // prompts already say what to press there
    // (4.10.0) the player's chart markers, as small pins in the sea with their names
    if (g.mode === 'play' && g.profile && Array.isArray(g.profile.markers))
      for (const m of g.profile.markers) {
        const px = S(m.x),
          py = Sy(m.y);
        if (px < -80 || px > W + 80 || py < -40 || py > H + 40) continue;
        const bob = Math.sin(t * 1.6 + m.x) * 2,
          pr = clamp(ppm * 0.28, 7, 11);
        ctx.save();
        ctx.translate(px, py + bob);
        ctx.shadowColor = 'rgba(0,0,0,0.7)';
        ctx.shadowBlur = 5;
        ctx.fillStyle = m.col || '#d9cfae';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-pr * 0.4, -pr * 0.7, -pr, -pr * 1.1, -pr, -pr * 1.7);
        ctx.arc(0, -pr * 1.7, pr, Math.PI, 0);
        ctx.bezierCurveTo(pr, -pr * 1.1, pr * 0.4, -pr * 0.7, 0, 0);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(20,16,8,0.75)';
        ctx.beginPath();
        ctx.arc(0, -pr * 1.7, pr * 0.38, 0, TAU);
        ctx.fill();
        ctx.restore();
        drawPrompt(ctx, m.name, px, py + bob - pr * 3.4, 0.9, { size: 15, shade: false, col: '#ece6d2' });
      }
    // (7.4.26, owner) a step that must be done before anything else (getting into the sub): the screen's edges darkened
    // a little, breathing, so the eye goes to the middle and the chevrons
    {
      const want = g.mode === 'play' && g.tutVig ? 1 : 0;
      this.tutVigK = (this.tutVigK || 0) + (want - (this.tutVigK || 0)) * Math.min(1, (g.dt || 0.016) * 3);
      if (this.tutVigK > 0.01) {
        const W0 = this.c.width,
          H0 = this.c.height,
          TF = g.tutFocus && g.tutFocus.fish,
          k = this.tutVigK * (TF ? 1 : 0.85 + 0.15 * Math.sin(g.time * 2)),
          R = Math.hypot(W0, H0) / 2;
        // (7.6.82, owner) the first fish's moment: the dark closes round the fish itself, only it and the water round it lit
        if (TF) {
          this.vigAt = this.vigAt || [S(TF.x), Sy(TF.y)];
          this.vigAt[0] += (S(TF.x) - this.vigAt[0]) * 0.2;
          this.vigAt[1] += (Sy(TF.y) - this.vigAt[1]) * 0.2;
        } else this.vigAt = null;
        const vx = this.vigAt ? this.vigAt[0] : W0 / 2,
          vy = this.vigAt ? this.vigAt[1] : H0 / 2,
          r0 = this.vigAt ? Math.max(36, ppm * 1.8) : R * 0.3,
          r1 = this.vigAt ? Math.max(140, ppm * 5.5) : R;
        const vg = ctx.createRadialGradient(vx, vy, r0, vx, vy, r1),
          a1 = this.vigAt ? 0.66 : 0.42,
          a2 = this.vigAt ? 0.84 : 0.78;
        vg.addColorStop(0, 'rgba(6,9,6,0)');
        vg.addColorStop(0.5, `rgba(6,9,6,${(a1 * k).toFixed(3)})`);
        vg.addColorStop(1, `rgba(4,6,4,${(a2 * k).toFixed(3)})`);
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, W0, H0);
        ctx.restore();
      }
    }
    // (4.9.0) or the developer's trail to a legend (X)
    const guide = g.tut && g.tut.to ? g.tut : g.devGuide ? { to: g.devGuide.c, fish: g.devGuide.c } : g.markGuide ? { to: g.markGuide } : null;
    // (5.6.8) on a phone, once the thing to tap is in reach its brackets say it all: no trail or ring on top of them
    if (
      guide &&
      g.mode === 'play' &&
      !(
        !guide.fish /* (7.1.0) a fish to catch keeps its ring */ &&
        !guide.sellDoor /* (7.7.0, owner) on the way to the Sell door the trail stays, whatever else (the ladder) is in reach */ &&
        g.tapMarks &&
        g.tapMarks.some((m) => m.what !== 'winch' || (g.tutAction && String(g.tutAction.key).toLowerCase() === 'u'))
      )
    ) {
      const e = guide.from || g.earl,
        tx = guide.to.x,
        ty = guide.to.y,
        d = Math.hypot(tx - e.x, ty - e.y); // (4.8.1) from: where the trail starts (the trawl's mouth in its lesson)
      const ang = Math.atan2(Sy(ty) - Sy(e.y), S(tx) - S(e.x)),
        gap = 1.5,
        n = Math.min(36, Math.floor(d / gap));
      const sz = clamp(ppm * 0.22, 7, 16),
        flow = (g.time * 1.6) % 1;
      // (7.1.0) straight chevrons from Earl to the goal, each turned along the line and drifting toward it (the bubbly
      // thread of light was hard to read): cream with a dark edge, fading in from Earl and out before the goal
      {
        const L = Math.hypot(S(tx) - S(e.x), Sy(ty) - Sy(e.y)),
          stepPx = clamp(ppm * 1.4, 26, 46),
          cn = Math.min(24, Math.floor(L / stepPx)),
          ph = (g.time * 0.9) % 1,
          c = clamp(ppm * 0.22, 6, 11);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 0; i < cn; i++) {
          const m = (i + ph + 0.5) * stepPx;
          if (m < stepPx * 0.8 || m > L - stepPx * 0.6) continue;
          const q = m / L,
            sx = S(e.x) + (S(tx) - S(e.x)) * q,
            sy = Sy(e.y) + (Sy(ty) - Sy(e.y)) * q,
            a = Math.min(1, (m - stepPx * 0.8) / stepPx) * Math.min(1, (L - m) / stepPx) * 0.9;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(ang);
          for (const [w, col] of [
            [c * 0.6, `rgba(14,18,10,${(a * 0.6).toFixed(3)})`],
            [c * 0.28, `rgba(240,228,196,${a.toFixed(3)})`]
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
      ctx.restore();
      void ang;
      void sz;
      void flow;
      void n;
      const f = guide.fish,
        cx = S(f ? f.x : tx),
        cy = Sy(f ? f.y : ty);
      const r = (f ? Math.max(16, ppm * (f.len * 0.8 + 0.45)) : Math.max(14, ppm * 0.5)) * (1 + 0.1 * Math.sin(g.time * 4));
      ctx.save();
      if (guide.door) ctx.globalAlpha = 0; // (4.3.5) the door glows itself
      // (5.5.5) as every mark the tutorial makes: cream with a dark olive edge (no white glow), breathing out once a while
      // (7.6.81, owner) no outlined circle: a soft patch of lighter water round it, brightest in the middle and fading out, breathing slowly
      {
        const rr = r * 1.15,
          lg = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr);
        lg.addColorStop(0, 'rgba(230,222,196,0.2)');
        lg.addColorStop(0.6, 'rgba(230,222,196,0.12)');
        lg.addColorStop(1, 'rgba(230,222,196,0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0, TAU);
        ctx.fill();
      }
      // (7.6.82, owner) waiting to be tapped: soft pulses of light grow out of the fish one after another, small, middle, large
      if (false && g.tutFocus && g.tutFocus.kind === 'observe' && f === g.tutFocus.fish) {
        /* (7.6.87, owner) off: the tap cue's own ripple is the one signal */ const base = Math.max(14, ppm * (f.len * 0.8 + 0.45));
        for (let i = 0; i < 3; i++) {
          const q = ((g.time - g.tutFocus.t0) * 0.8 + i / 3) % 1,
            rr = base * (0.5 + 1.6 * q),
            a = 0.32 * (1 - q) * Math.min(1, q * 6);
          const pg = ctx.createRadialGradient(cx, cy, rr * 0.55, cx, cy, rr);
          pg.addColorStop(0, 'rgba(236,228,204,0)');
          pg.addColorStop(0.8, `rgba(236,228,204,${a.toFixed(3)})`);
          pg.addColorStop(1, 'rgba(236,228,204,0)');
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(cx, cy, rr, 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();
      // (4.3.2) a prompt beside the fish, only where the game's own prompts don't already say it (swinging the net,
      // "it got away"): a brass key-cap, or a mouse with its left button lit, and the words
      const tp0 = guide.prompt,
        tp = tp0 && typeof tp0 === 'object' ? { text: tp0.text, col: tp0.col } : tp0; // (5.3) on a phone no key or mouse: the buttons are the way
      if (tp && typeof tp === 'object' && cx > -60 && cx < this.W + 60 && cy > -60 && cy < this.H + 60) {
        ctx.save();
        ctx.font = '500 18px "Alegreya SC", "Arial Narrow", sans-serif';
        const iw = tp.mouse ? 24 : tp.key ? (tp.key.length > 1 ? 58 : 26) + 9 : 0,
          total = iw + ctx.measureText(tp.text).width;
        // on the side away from Earl, so it never sits on him; the other side if it would leave the screen
        const leftSide = S(g.earl.x) > cx;
        let x0 = leftSide ? cx - r - 14 - total : cx + r + 14;
        if (x0 < 12) x0 = cx + r + 14;
        else if (x0 + total > this.W - 12) x0 = cx - r - 14 - total;
        ctx.restore();
        if (tp.mouse) {
          ctx.save();
          ctx.translate(x0 + 8, cy);
          ctx.shadowColor = 'rgba(0,0,0,0.8)';
          ctx.shadowBlur = 5;
          ctx.fillStyle = 'rgba(20,16,8,0.6)';
          ctx.strokeStyle = '#ece6d2';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(-8, -12, 16, 24, 8);
          ctx.fill();
          ctx.stroke();
          ctx.shadowBlur = 0;
          const on = 0.6 + 0.4 * Math.abs(Math.sin(g.time * 3));
          ctx.fillStyle = `rgba(244,246,240,${on.toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(0, -12);
          ctx.lineTo(0, -1);
          ctx.lineTo(-8, -1);
          ctx.lineTo(-8, -4);
          ctx.arcTo(-8, -12, 0, -12, 8);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(0, -12);
          ctx.lineTo(0, -1);
          ctx.moveTo(-8, -1);
          ctx.lineTo(8, -1);
          ctx.stroke();
          ctx.restore();
          drawPrompt(ctx, tp.text, x0 + iw + (total - iw) / 2, cy, 1, { size: 18, shade: false, col: tp.col || '#ece6d2' });
        } else
          drawPrompt(ctx, tp.key ? `${tp.key}  ${tp.text}` : tp.text, x0 + total / 2, cy, 1, { size: 18, shade: false, col: tp.col || '#ece6d2' });
      }
      // off-screen: a bigger arrow at the edge of the screen pointing the way, with how far
      const W2 = this.W,
        H2 = this.H;
      if (cx < 0 || cx > W2 || cy < 0 || cy > H2) {
        const ax = clamp(cx, 48, W2 - 48),
          ay = clamp(cy, 70, H2 * 0.56), // (5.6.7) on a phone, kept above the stick and the buttons
          a2 = Math.atan2(cy - H2 / 2, cx - W2 / 2),
          pulse = 1 + 0.12 * Math.sin(g.time * 5);
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(a2);
        ctx.scale(pulse, pulse);
        // (5.5.5) a smaller chevron in the tutorial's cream with its dark olive edge, not a white paper plane
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(-8, -12);
        ctx.lineTo(-3, 0);
        ctx.lineTo(-8, 12);
        ctx.closePath();
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(18,22,12,0.75)';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.fillStyle = 'rgba(230,222,196,0.9)';
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.font = '700 12px "Alegreya SC", "Arial Narrow", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(230,222,196,0.85)';
        ctx.shadowColor = '#000';
        ctx.shadowBlur = 4;
        ctx.fillText(`${Math.round(d)} m`, ax - Math.cos(a2) * 34, ay - Math.sin(a2) * 34 + 4);
        ctx.restore();
      }
    }
    // (5.0) a pet left to stay, off the screen: a smaller, dimmer arrow at the edge pointing back to it, with how far
    const pc = g.petC;
    if (pc && g.profile && g.profile.petStay && g.mode === 'play' && !g.photo) {
      const cx = S(pc.x),
        cy = Sy(pc.y),
        W2 = this.W,
        H2 = this.H;
      if (cx < 0 || cx > W2 || cy < 0 || cy > H2) {
        const ax = clamp(cx, 40, W2 - 40),
          ay = clamp(cy, 64, H2 - 64),
          a2 = Math.atan2(cy - H2 / 2, cx - W2 / 2);
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(a2);
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 5;
        ctx.fillStyle = 'rgba(200,228,236,0.8)';
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(-8, -11);
        ctx.lineTo(-3, 0);
        ctx.lineTo(-8, 11);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.font = '700 12px "Alegreya SC", "Arial Narrow", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(200,228,236,0.85)';
        ctx.shadowColor = '#000';
        ctx.shadowBlur = 4;
        ctx.fillText(`Pet ${Math.round(Math.hypot(pc.x - g.earl.x, pc.y - g.earl.y))} m`, ax - Math.cos(a2) * 32, ay - Math.sin(a2) * 32 + 4);
        ctx.restore();
      }
    }
    // (5.8.0) the catch bracket: bold cream corners closing in snug round the fish the net will go for, a quick pulse
    // as it comes in reach (always on a phone; a setting on a computer)
    const ctg = null; // (6.3.0) no brackets anywhere: swing and see
    if (ctg) {
      const tx = ctg.c ? ctg.c.x : ctg.x,
        ty = ctg.c ? ctg.c.y : ctg.y,
        id = ctg.c || null;
      if (this.ctgFor !== id) {
        this.ctgFor = id;
        this.ctgAt = t;
      }
      const inK = Math.min(1, (t - this.ctgAt) / 0.22),
        close = 1 + 0.6 * (1 - inK) * (1 - inK);
      const r = Math.max(ppm * 0.38, fishDrawLen(ctg.len) * ppm * 0.62) * close * (1 + 0.04 * Math.sin(t * 6)),
        rh = Math.max(ppm * 0.3, r * 0.62),
        k = r * 0.34;
      const cx = S(tx),
        cy = Sy(ty);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = 0.35 + 0.65 * inK;
      for (const [w, col] of [
        [Math.max(4.5, ppm * 0.12), 'rgba(16,20,12,0.65)'],
        [Math.max(2.4, ppm * 0.065), '#efe6c8']
      ]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        ctx.beginPath();
        for (const [sx, sy] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1]
        ]) {
          ctx.moveTo(cx + sx * r, cy + sy * rh - sy * k);
          ctx.lineTo(cx + sx * r, cy + sy * rh);
          ctx.lineTo(cx + sx * r - sx * k, cy + sy * rh);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    // (5.0) the camera's viewfinder while the shutter is open: four thin corners along the aim, closing in on the
    // animal as the exposure runs, a line filling under them. (Gone in the last instant: the picture is cut from
    // this canvas, and the frame must not be in it.)
    const PH = g.photo;
    if (PH && g.mode === 'play' && PH.t < PH.dur - 0.06) {
      const e = g.earl,
        a = g.aim !== null && g.aim !== undefined ? g.aim : e.facing > 0 ? 0 : Math.PI;
      const subj = PH.s ? (PH.s.c ? PH.s.c : PH.s) : null,
        dd = subj ? Math.hypot(subj.x - e.x, subj.y - e.y) : 3;
      const as = PH.def.assist || 0.2,
        ax = e.x + Math.cos(a) * dd,
        ay = e.y + Math.sin(a) * dd;
      const fx2 = subj ? ax + (subj.x - ax) * as : ax,
        fy2 = subj ? ay + (subj.y - ay) * as : ay;
      const k = clamp(PH.t / PH.dur, 0, 1),
        L = subj ? fishDrawLen(PH.s.len) : 0.6;
      const rw = Math.max(ppm * 0.9, L * ppm * 1.4) * (1.35 - 0.3 * k),
        rh = rw * 0.66,
        c = rw * 0.28;
      const cx = S(fx2),
        cy = Sy(fy2);
      ctx.save();
      ctx.strokeStyle = 'rgba(244,246,240,0.9)';
      ctx.lineWidth = Math.max(1.5, ppm * 0.04);
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 4;
      ctx.beginPath();
      for (const [sx, sy] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1]
      ]) {
        ctx.moveTo(cx + sx * rw, cy + sy * rh - sy * c);
        ctx.lineTo(cx + sx * rw, cy + sy * rh);
        ctx.lineTo(cx + sx * rw - sx * c, cy + sy * rh);
      }
      ctx.stroke();
      ctx.lineWidth = Math.max(1, ppm * 0.025);
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy);
      ctx.lineTo(cx + 6, cy);
      ctx.moveTo(cx, cy - 6);
      ctx.lineTo(cx, cy + 6);
      ctx.stroke();
      ctx.fillStyle = 'rgba(244,246,240,0.85)';
      ctx.fillRect(cx - rw, cy + rh + 6, rw * 2 * k, Math.max(2, ppm * 0.05));
      ctx.restore();
    }
    // the entity's body, lit by the same light as everything else (invisible in the dark)
    const entB = g.entity;
    this.entInfo = null;
    if (entB && g.mode !== 'menu' && !g.kill && inView(entB.x, entB.y, MONSTER_LEN * 1.35) && entB.dist < 170) {
      const toward = entB.faceLock ?? (entB.dist < 70 ? (g.earl.x >= entB.x ? 1 : -1) : Math.cos(entB.heading) >= 0 ? 1 : -1);
      entB.face = entB.faceLock ?? lerp(entB.face ?? toward, toward, 0.02);
      const flipB = entB.face >= 0 ? -1 : 1;
      ctx.save();
      ctx.translate(S(entB.x), Sy(entB.y));
      ctx.scale(flipB, 1);
      const info = drawMonster(
        ctx,
        MONSTER_LEN * ppm,
        t,
        g.reveal ? 1 : clamp((170 - entB.dist) / 60, 0, 1) * (entB.fade ?? 1),
        g.kill ? g.kill.open || 0 : 0,
        1,
        entB.flick || 0
      );
      ctx.restore();
      this.entInfo = { info, x: S(entB.x), y: Sy(entB.y), flip: flipB };
      // at the bottom it shows itself: a faint light of its own along the whole length
      if (g.reveal) {
        const k = clamp(Math.min(g.reveal.t / 4, (26 - g.reveal.t) / 4), 0, 1);
        for (let i = 0; i <= 8; i++)
          glowPts.push([S(entB.x) - flipB * -i * ppm * 12, Sy(entB.y) + Math.sin(i + t) * ppm, '#781410', ppm * 14, 0.8 * k]);
      }
    }
    // scales drifting where something was eaten
    for (const pf of g.fauna.puffs) {
      if (!inView(pf.x, pf.y)) continue;
      const k = pf.t / 2.5;
      for (let i = 0; i < pf.n; i++) {
        const a = pf.seed + i * 2.4,
          r = (0.2 + k * 1.4) * (0.5 + (i % 3) * 0.3);
        const tw = 0.5 + 0.5 * Math.sin(g.time * 9 + i * 3 + pf.seed);
        ctx.fillStyle = `rgba(225,235,240,${((1 - k) * 0.8 * tw).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(
          S(pf.x + Math.cos(a) * r),
          Sy(pf.y + Math.sin(a) * r * 0.7 + k * 0.6),
          Math.max(1, ppm * 0.04),
          Math.max(0.6, ppm * 0.025),
          a,
          0,
          TAU
        );
        ctx.fill();
      }
    }
  },

  drawScreen(g, F) {
    const { ctx, W, H, ppm, t, fx, S, Sy } = F; /* the water clip of the skills' effects ends */
    // (5.7.0) the title's dive: once it is deep, a long shape passes slowly under the view, and if nothing is touched
    // for a while, a red eye opens in the dark at the lower right and watches
    if (g.mode === 'menu') {
      const T = g.time - (g.menuT0 ?? g.time),
        idle = g.time - (g.menuIdle0 ?? g.time);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (T > 38 && T < 70) {
        const k = (T - 38) / 32,
          x = this.W * (1.25 - 1.6 * k),
          y = this.H * 0.8,
          L = this.W * 0.55;
        ctx.globalAlpha = 0.55 * Math.sin(Math.PI * k);
        ctx.fillStyle = '#020405';
        ctx.beginPath();
        ctx.ellipse(x, y, L * 0.5, L * 0.075, 0, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + L * 0.46, y);
        ctx.lineTo(x + L * 0.66, y - L * 0.09 + Math.sin(g.time * 1.4) * L * 0.02);
        ctx.lineTo(x + L * 0.63, y);
        ctx.lineTo(x + L * 0.66, y + L * 0.08 + Math.sin(g.time * 1.4) * L * 0.02);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - L * 0.05, y - L * 0.07);
        ctx.lineTo(x + L * 0.06, y - L * 0.15);
        ctx.lineTo(x + L * 0.1, y - L * 0.06);
        ctx.fill();
      }
      // (7.7.0, owner) the eye in the dark: the thing's own painted eye (hud.js eyePicture: an ember iris full of fibres, a
      // rough hide round it), not gradients; its slit darts from place to place as a live eye does (quick saccades, a held
      // look, now and then a long stare), it narrows and widens, the glow round it beats unevenly, and it blinks
      if (T > 50 && idle > 22) {
        const o = smoothstep(22, 26, idle),
          E = eyePicture(),
          ew = Math.min(this.W, this.H) * 0.075,
          sc = ew / E.ew,
          ex = this.W * 0.87,
          ey = this.H * 0.88;
        const M = this.menuEye || (this.menuEye = { px: 0, py: 0, tx: 0, ty: 0, next: 0, dil: 1, tdil: 1, blinkAt: g.time + 3 });
        const now = g.time,
          dt = Math.min(0.05, now - (M.t ?? now));
        M.t = now;
        if (now > M.next) {
          const stare = Math.random() < 0.18;
          M.tx = (Math.random() - 0.5) * E.ew * 0.9;
          M.ty = (Math.random() - 0.5) * E.eh * 0.5;
          M.tdil = 0.55 + Math.random() * 0.9;
          M.next = now + (stare ? 1.4 + Math.random() * 1.6 : 0.18 + Math.random() * 0.7);
        }
        const kq = 1 - Math.exp(-dt * 26);
        M.px += (M.tx - M.px) * kq;
        M.py += (M.ty - M.py) * kq;
        M.dil += (M.tdil - M.dil) * (1 - Math.exp(-dt * 6));
        if (now > M.blinkAt + 0.22) M.blinkAt = now + 2.5 + Math.random() * 5;
        const bk = now > M.blinkAt ? Math.sin(clamp((now - M.blinkAt) / 0.22, 0, 1) * Math.PI) : 0;
        // a heavy double beat
        const beat = Math.pow(Math.max(0, Math.sin(now * 2.1)), 3) * 0.7 + Math.pow(Math.max(0, Math.sin(now * 2.1 - 0.9)), 6) * 0.4;
        {
          const gl = ctx.createRadialGradient(ex, ey, ew * 0.4, ex, ey, ew * (2.6 + 0.5 * beat));
          gl.addColorStop(0, `rgba(170,22,10,${((0.5 + 0.35 * beat) * o).toFixed(3)})`);
          gl.addColorStop(0.45, `rgba(110,10,5,${((0.2 + 0.18 * beat) * o).toFixed(3)})`);
          gl.addColorStop(1, 'rgba(60,4,2,0)');
          ctx.globalAlpha = 1;
          ctx.fillStyle = gl;
          ctx.fillRect(ex - ew * 3.2, ey - ew * 3.2, ew * 6.4, ew * 6.4);
        }
        ctx.save();
        ctx.globalAlpha = o * (0.82 + 0.18 * beat);
        ctx.beginPath();
        ctx.ellipse(ex, ey - E.eh * sc * 0.08, E.ew * sc * 1.45, E.eh * sc * 1.7, -0.18, 0, TAU);
        ctx.clip();
        ctx.drawImage(E.c, ex - E.cx * sc, ey - E.cy * sc, E.c.width * sc, E.c.height * sc);
        ctx.restore();
        ctx.save();
        ctx.translate(ex, ey);
        ctx.scale(sc, sc);
        ctx.globalAlpha = o;
        const almond = () => {
          ctx.beginPath();
          ctx.moveTo(-E.ew, E.eh * 0.25);
          ctx.bezierCurveTo(-E.ew * 0.55, -E.eh * 1.15, E.ew * 0.3, -E.eh * 1.2, E.ew, -E.eh * 0.5);
          ctx.bezierCurveTo(E.ew * 0.45, E.eh * 0.85, -E.ew * 0.45, E.eh * 1.05, -E.ew, E.eh * 0.25);
          ctx.closePath();
        };
        almond();
        ctx.clip();
        const px = M.px,
          py = M.py,
          sw = E.eh * 0.3 * M.dil * (1 + 0.08 * beat);
        {
          const hg = ctx.createRadialGradient(px, py, 0, px, py, E.eh * 0.95);
          hg.addColorStop(0, `rgba(255,190,140,${(0.45 + 0.25 * beat).toFixed(3)})`);
          hg.addColorStop(1, 'rgba(255,120,80,0)');
          ctx.fillStyle = hg;
          ctx.fillRect(px - E.eh, py - E.eh, E.eh * 2, E.eh * 2);
        }
        ctx.shadowColor = 'rgba(90,10,2,0.9)';
        ctx.shadowBlur = 6;
        ctx.fillStyle = '#040100';
        ctx.beginPath();
        ctx.moveTo(px, py - E.eh * 1.25);
        ctx.quadraticCurveTo(px + sw, py, px, py + E.eh * 1.25);
        ctx.quadraticCurveTo(px - sw, py, px, py - E.eh * 1.25);
        ctx.fill();
        ctx.shadowBlur = 0;
        const shut = Math.max(bk, 1 - o);
        if (shut > 0.01) {
          ctx.fillStyle = '#060201';
          const up = -E.eh * 1.25 + E.eh * 1.3 * shut,
            lo = E.eh * 1.1 - E.eh * 1.05 * shut;
          ctx.fillRect(-E.ew * 1.1, -E.eh * 1.4, E.ew * 2.2, up + E.eh * 1.4);
          ctx.fillRect(-E.ew * 1.1, lo, E.ew * 2.2, E.eh * 1.5);
        }
        ctx.restore();
      }
      ctx.restore();
    }
    // (5.7.0) drowning: as the breath-hold runs out the colour drains, the edges of sight close in and pulse with the
    // heartbeat, until only a small circle round him is left
    // (5.9.3) on a phone the colour drains too, but by the browser's own filter on the game's canvas (done on the GPU when
    // it composites the page), in steps of 5%, instead of a 'saturation' fill over every pixel (too slow on an iPhone)
    // (7.7.2, owner) the thing's red is done the same way, on every screen: the picture recoloured red (sepia, turned
    // to red and deepened), a little dimmer; black stays black, and only what is lit shows the red
    {
      const want =
        this.phone && g.noAir && g.mode === 'play'
          ? Math.round((1 - 0.85 * clamp(g.noAir / 15, 0, 1)) * 50) / 50
          : 1; /* (10.7.1, the sweep) in fiftieths: in twentieths the grey and the red came on in visible steps */
      const red = g.mode === 'menu' ? 0 : Math.round(clamp(fx.redTint || 0, 0, 1) * 50) / 50;
      const key = want + ':' + red;
      if (key !== this.filtKey) {
        this.filtKey = key;
        const f = [];
        if (red > 0)
          f.push(
            `sepia(${Math.min(1, 1.5 * red).toFixed(2)})`,
            `hue-rotate(${(-40 * Math.min(1, 1.5 * red)).toFixed(0)}deg)`,
            `saturate(${(1 + 2.4 * red).toFixed(2)})`,
            `brightness(${(1 - 0.72 * red).toFixed(2)})` /* (7.7.3) sepia lifts dark blue: brought back to about the same brightness as the water was, a touch less */
          );
        if (want < 1) f.push(`saturate(${want})`);
        this.filterExtra = f.join(' ');
      } // main.js puts it on the canvas, with the dread grade and the wake's blur (one writer)
    }
    if (g.noAir && g.mode === 'play') {
      const k = clamp(g.noAir / 15, 0, 1),
        hb = Math.pow(Math.max(0, Math.sin(g.time * Math.PI * (1.6 - 0.8 * k))), 6);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (!this.phone) {
        ctx.globalCompositeOperation = 'saturation';
        ctx.globalAlpha = 0.85 * k;
        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, this.W, this.H);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }
      const cx = S(g.earl.x),
        cy = Sy(g.earl.y),
        big = Math.hypot(this.W, this.H),
        inner = big * (0.55 - 0.47 * k) * (1 - 0.05 * hb),
        outer = inner + big * (0.35 - 0.2 * k);
      const vg = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, `rgba(0,0,0,${(0.55 + 0.43 * k).toFixed(3)})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, this.W, this.H);
      if (this.phone) {
        ctx.fillStyle = `rgba(30,32,34,${(0.18 * k).toFixed(3)})`;
        ctx.fillRect(0, 0, this.W, this.H);
      } /* (5.9.3) less of the grey wash now the filter drains it */
      ctx.restore();
    }
    // its red, crept into the water round him: the black of the deep turns a black-red
    if ((fx.redTint || 0) > 0.01) {
      // (7.6.0, owner) back to the red of before 4.0 (a blood-red glow lifted over the water; the 7.2.2 rust stain read as
      // too dark), and everything already drawn pulled toward red first: skill light, beams, motes and lamps no longer
      // stay white over red water, they are reddened and dimmed with it, more the deeper the red
      const k = fx.redTint,
        cx = this.W / 2,
        cy = this.H / 2;
      // (7.7.2, owner) a tint in the water, never a light: only multiplied, so black water stays black and only what is
      // lit (lamps, the shallows, every fish's own light) turns red, a little dimmer. Nothing is added over the dark
      void cx;
      void cy;
      void k; // (the recolouring itself is the canvas's filter, set with the drowning's below)
    }
    // (7.6.7, owner) the burst that opens every skill: no drawn circle but a lens rolling out from him. In a band round
    // its front the water is magnified, as through thick glass (the frame already drawn, copied and scaled up about him,
    // inside the band), and the front catches light, unevenly round its way, brightest just ahead of the bend and fading
    // behind. Rare reaches a few metres; exotic and up send a second, weaker wave after it; legendary crosses the screen;
    // a Heart first pulls the water in toward him and darkens it, then bursts out with the brightest light in the game
    if ((g.mode === 'play' && g.bursts && g.bursts.length) || (g.implodeT != null && g.implodeT < 1.5 && g.sub && g.bursts)) {
      // (7.6.26) heat: the lens is worked at half resolution (a quarter of the pixels); its band is soft, so it reads the same
      const HR = 0.5,
        hw = Math.ceil(this.c.width * HR),
        hh = Math.ceil(this.c.height * HR);
      const diag = Math.hypot(this.W, this.H),
        /* (10.26.2, owner: on the lesser skills "it distorts the water around you and like looks cool. the mythic ones... i dont see
           that") the top tiers' light is held down and their bend raised, so the water bending is what is seen: it was buried
           under the Heart's flash and its bright front */
        PEAK = { rare: 0.32, exotic: 0.42, legendary: 0.5, mythical: 0.6 };
      const lc = this.burstL || (this.burstL = document.createElement('canvas'));
      if (lc.width !== hw || lc.height !== hh) {
        lc.width = hw;
        lc.height = hh;
      }
      const lx2 = lc.getContext('2d');
      // (7.6.29, owner) the bend is a ripple, never a pane of glass: the band is cut into many thin rings and each is drawn
      // pushed outward by its own small amount along a smooth wave (nothing at either edge, most in the middle), so the water
      // bends with no seam and no edge; drawn over the scene (never cut out of it), so nothing behind the canvas shows
      const fc = this.burstF || (this.burstF = document.createElement('canvas'));
      if (fc.width !== this.c.width || fc.height !== this.c.height) {
        fc.width = this.c.width;
        fc.height = this.c.height;
      }
      let fcFresh = false;
      const fresh = () => {
        if (fcFresh) return;
        const fx2 = fc.getContext('2d');
        fx2.setTransform(1, 0, 0, 1, 0, 0);
        fx2.globalCompositeOperation = 'copy';
        fx2.drawImage(this.c, 0, 0);
        fcFresh = true;
      };
      const lens = (cx, cy, r0, r1, push) => {
        if (r1 <= r0 + 2 || Math.abs(push) < 0.4) return;
        fresh();
        const N = Math.max(8, Math.min(18, Math.round(Math.abs(push) * 1.4)));
        for (let i = 0; i < N; i++) {
          const ra = r0 + ((r1 - r0) * i) / N,
            rb = r0 + ((r1 - r0) * (i + 1)) / N,
            rm = (ra + rb) / 2,
            u = (i + 0.5) / N,
            d = push * Math.pow(Math.sin(Math.PI * u), 2);
          if (rm < 2) continue;
          const s2 = rm / Math.max(1, rm - d);
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, rb + 0.6, 0, TAU);
          if (ra > 0.5) ctx.arc(cx, cy, ra - 0.6, 0, TAU, true);
          ctx.clip('evenodd');
          ctx.translate(cx, cy);
          ctx.scale(s2, s2);
          ctx.translate(-cx, -cy);
          ctx.drawImage(fc, 0, 0);
          ctx.restore();
        }
      };
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      // (10.20.2, owner: "check all skill effects... do not go past walls... just cut them off") the burst that opens every
      // skill, its bent water and its light, stops at the ground: its pale disc had lain over the rock beside him
      this.waterClip(ctx, S, Sy, g);
      if (g.implodeT != null && g.implodeT < 1.5 && g.sub) {
        /* (10.29.0) an implosion bends the water inward: hard as the hollow closes, then one soft ripple going out as it
           rebounds, with no ring drawn */
        const ti = g.implodeT,
          ix = S(g.sub.x),
          iy = Sy(g.sub.y) - 0.8 * ppm;
        if (ti < 0.32) lens(ix, iy, 0, ppm * 13, -ppm * 1.5 * Math.sin((ti / 0.32) * Math.PI * 0.5));
        else if (ti < 0.5) lens(ix, iy, 0, ppm * 13, -ppm * 1.5 * (1 - (ti - 0.32) / 0.18));
        if (ti > 0.36) {
          const k = (ti - 0.36) / 1.14,
            R = ppm * 16 * Math.sqrt(k);
          lens(ix, iy, Math.max(0, R - ppm * 3), R + ppm * 1.5, ppm * 0.5 * (1 - k));
        }
      }
      for (const B of g.bursts) {
        const cx = S(B.x),
          cy = Sy(B.y),
          C = hexToRgb(B.tier === 'mythical' ? '#ffd8a0' : ACCENT[B.fam] || '#e8dcc0'),
          pull = B.pull || 0;
        if (B.t < pull) {
          // the Heart's breath in: the water drawn toward him and darkening
          const k = B.t / pull,
            sc = 1 - 0.05 * Math.sin((k * Math.PI) / 2);
          lens(cx, cy, 0, Math.min(this.W, this.H) * 0.6, -(1 - sc) * Math.min(this.W, this.H) * 0.5);
          const dg = ctx.createRadialGradient(cx, cy, ppm * 0.8, cx, cy, diag * 0.55);
          dg.addColorStop(0, `rgba(0,0,0,${(0.15 * k).toFixed(3)})`);
          dg.addColorStop(0.35, `rgba(0,0,0,${(0.5 * k).toFixed(3)})`);
          dg.addColorStop(1, `rgba(0,0,0,${(0.25 * k).toFixed(3)})`);
          ctx.fillStyle = dg;
          ctx.fillRect(0, 0, this.W, this.H);
          const hg = ctx.createRadialGradient(cx, cy, 0, cx, cy, ppm * 1.4);
          hg.addColorStop(0, `rgba(${C[0]},${C[1]},${C[2]},${(0.6 * k * k).toFixed(3)})`);
          hg.addColorStop(1, `rgba(${C[0]},${C[1]},${C[2]},0)`);
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = hg;
          ctx.fillRect(cx - ppm * 1.4, cy - ppm * 1.4, ppm * 2.8, ppm * 2.8);
          ctx.globalCompositeOperation = 'source-over';
          continue;
        }
        const tt = B.t - pull,
          reach = B.reach ? B.reach * ppm : diag * (B.tier === 'mythical' ? 1.2 : 0.85);
        const waves = (
          B.second
            ? [
                [0, 1],
                [0.35, 0.55]
              ]
            : [[0, 1]]
        )
          .map(([d0, wk]) => {
            const k = (tt - d0) / B.dur;
            if (k <= 0 || k >= 1) return null;
            const R = Math.max(ppm * 0.3, reach * (1 - Math.pow(1 - k, 2.1))),
              w = Math.max(ppm * 0.9, reach * (B.reach ? 0.5 : 0.17)) * (0.6 + 0.4 * wk);
            /* (10.27.0, owner: "too quick and flashy") a top tier's light is not at its brightest as it starts: it comes up over the
               wave's first third */
            const rise = B.tier === 'mythical' || B.tier === 'legendary' ? Math.min(1, k / 0.3) : 1;
            return { k, wk, R, w, lw: Math.max(ppm * 0.6, w * 0.95), fade: Math.pow(1 - k, 1.05) * wk * rise * rise * (3 - 2 * rise) };
          })
          .filter(Boolean); // (7.6.15, owner) wide, soft and long
        // the bends first, every wave (so a later one never wipes an earlier one's light): the band magnified most at its
        // middle and less toward its edges, in nested steps, so it has no seam
        // (7.6.15) bent most just past the front and on beyond it, fading far out: the water stretched
        for (const V of waves)
          lens(
            cx,
            cy,
            Math.max(0, V.R - V.w * 0.7),
            V.R + V.w * 1.6,
            ppm * B.mag * 2.2 * V.fade * (B.tier === 'mythical' ? 2.1 : B.tier === 'legendary' ? 1.6 : 1)
          );
        // then the light on each front, uneven round the way, and a little light left in the water behind it, fading inward
        ctx.globalCompositeOperation = 'lighter';
        /* (10.26.3) the Heart's flash over the whole screen is gone: its light goes out gradually with its front, as a Unique's does */
        for (const V of waves) {
          const { R, lw } = V;
          const pk = PEAK[B.tier] * V.fade * 0.75,
            lg = ctx.createRadialGradient(cx, cy, Math.max(0, R - lw), cx, cy, R + lw * 0.45);
          lg.addColorStop(0, `rgba(${C[0]},${C[1]},${C[2]},0)`);
          lg.addColorStop(0.55, `rgba(${C[0]},${C[1]},${C[2]},${(pk * 0.55).toFixed(3)})`);
          lg.addColorStop(0.8, `rgba(${C[0]},${C[1]},${C[2]},${pk.toFixed(3)})`);
          lg.addColorStop(1, `rgba(${C[0]},${C[1]},${C[2]},0)`);
          // (one smooth ring, then made brighter and dimmer round its way by an angular mask: no slices, no ticks)
          {
            const r1 = R + lw * 0.5,
              x0 = Math.max(0, Math.floor(cx - r1)),
              y0 = Math.max(0, Math.floor(cy - r1)),
              x1 = Math.min(this.c.width, Math.ceil(cx + r1)),
              y1 = Math.min(this.c.height, Math.ceil(cy + r1)),
              bw = x1 - x0,
              bh = y1 - y0;
            if (bw > 0 && bh > 0) {
              /* (10.26.0, owner: the rings of light were "all the same and boring... not perfect rings?") the front is never a
                 circle: it is drawn out one way and pressed in the other, more so the further it has gone, and that way turns
                 slowly; every family, and a second wave, has its own lean. The stretch is in how the front is painted into its
                 own picture, so where it runs off the screen it is cut at the screen's edge and nowhere else. (Laid in wedges
                 each at its own reach it showed their seams as spokes; a finished picture stretched and turned showed its own
                 cut edges inside the screen.) */
              let hs = 0;
              for (const c0 of B.fam || 'x') hs = (hs * 31 + c0.charCodeAt(0)) % 997;
              const top2 = B.tier === 'mythical' || B.tier === 'legendary',
                e = (top2 ? 0.12 : 0.09) * (0.3 + 0.9 * V.k),
                ph = hs * 0.37 + V.wk * 2.3 + tt * 0.35 * (hs % 2 ? 1 : -1);
              lx2.setTransform(HR, 0, 0, HR, 0, 0);
              lx2.globalCompositeOperation = 'source-over';
              lx2.clearRect(0, 0, this.c.width, this.c.height);
              lx2.translate(cx, cy);
              lx2.rotate(ph);
              lx2.scale(1 + e, 1 - e * 0.8);
              lx2.rotate(-ph);
              lx2.translate(-cx, -cy);
              lx2.fillStyle = lg;
              lx2.beginPath();
              lx2.arc(cx, cy, r1, 0, TAU);
              lx2.arc(cx, cy, Math.max(0, R - lw), 0, TAU, true);
              lx2.fill('evenodd');
              lx2.setTransform(HR, 0, 0, HR, 0, 0);
              if (lx2.createConicGradient) {
                const cg = lx2.createConicGradient(((B.x * 3.1) % TAU) + tt * 0.5, cx, cy),
                  s2 = (B.y * 1.7) % TAU;
                for (let i = 0; i <= 24; i++) {
                  const am = (i / 24) * TAU,
                    nz = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(am * 3)) * (0.6 + 0.4 * Math.sin(am * 5 - tt * 1.3 + s2));
                  cg.addColorStop(i / 24, `rgba(0,0,0,${nz.toFixed(3)})`);
                }
                lx2.globalCompositeOperation = 'destination-in';
                lx2.fillStyle = cg;
                lx2.fillRect(0, 0, this.c.width, this.c.height);
                lx2.globalCompositeOperation = 'source-over';
              }
              ctx.drawImage(lc, 0, 0, hw, hh, 0, 0, this.c.width, this.c.height);
            }
          }
          if (B.tier === 'exotic') {
            /* (10.27.0) the glow left inside the wave was one more "bubble" on the top tiers: theirs is the rays' own heart now */
            const ig = ctx.createRadialGradient(cx, cy, R * 0.35, cx, cy, Math.max(R * 0.35 + 1, R - lw * 0.5));
            ig.addColorStop(0, `rgba(${C[0]},${C[1]},${C[2]},0)`);
            ig.addColorStop(0.78, `rgba(${C[0]},${C[1]},${C[2]},${(0.14 * pk).toFixed(3)})`);
            ig.addColorStop(
              1,
              `rgba(${C[0]},${C[1]},${C[2]},0)`
            ); /* (10.26.0) it dies at its own edge: ending at strength, it was a ruled disc inside the wave */
            ctx.fillStyle = ig;
            ctx.beginPath();
            ctx.arc(cx, cy, Math.max(1, R - lw * 0.5), 0, TAU);
            ctx.fill();
          }
        }
        // (10.27.0, owner's five pictures of light bursting through water; "use rays and lines") The top tiers' rays are a
        // baked field of light (tools/bake_rays.py, assets/fx/rays_a and rays_b): hundreds of fine streaks out of a bright
        // heart, deep blue at their ends. Two of them are laid over each other turning slowly opposite ways, so the streaks
        // cross and shimmer; they come up over the wave's first third, swell a little as it travels and die with it.
        // (The wedges, spears and glints tried before were shapes: "the rods you made look unnatural".)
        if ((B.tier === 'mythical' || B.tier === 'legendary') && waves.length) {
          const RP = this.rayPics || (this.rayPics = ['a', 'b'].map((n) => Object.assign(new Image(), { src: `assets/fx/rays_${n}.webp` }))),
            V = waves[0],
            myth = B.tier === 'mythical',
            up = Math.min(1, V.k / 0.3),
            /* (10.28.0, owner: a Mythical's rays "seem to appear twice or seem a bit more powerful than legendary... id say just make
               it bigger") the same light at both tiers, a Mythical's only larger; the second picture is faint, so it is one burst */
            al = 0.5 * up * up * (3 - 2 * up) * Math.pow(1 - V.k, 1.2),
            size = diag * (myth ? 1.3 : 0.85) * (0.55 + 0.6 * V.k);
          if (al > 0.01 && RP[0].complete && RP[0].naturalWidth && RP[1].complete && RP[1].naturalWidth)
            for (let q = 0; q < 2; q++) {
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate((q ? -1 : 1) * (0.3 + tt * 0.11) + q * 1.3);
              ctx.globalAlpha = al * (q ? 0.42 : 1);
              ctx.drawImage(RP[q], -size / 2, -size / 2, size, size);
              ctx.restore();
            }
          ctx.globalAlpha = 1;
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.restore();
      // (10.27.0, owner: "for the legendary and mythics the effect feeling powerfulness should come from afterburns and
      // overbrights like the screen can lose saturation or something") What a great light does to the eye. Overbright: as
      // the light comes up the whole picture lifts for a moment (laid over itself as light: what is there gets brighter,
      // nothing is painted white). Afterburn: then the colour drains out of the scene and it goes a little cold, and comes
      // back slowly as the wave dies. A Mythical's is stronger and, its wave being longer, lasts longer.
      for (const B of g.bursts) {
        if (B.tier !== 'mythical' && B.tier !== 'legendary') continue;
        const tt = B.t - (B.pull || 0);
        if (tt <= 0) continue;
        const myth = B.tier === 'mythical',
          k = tt / B.dur,
          ob = Math.sin(Math.min(1, tt / 1.1) * Math.PI) * (myth ? 0.17 : 0.11) /* held low: never blinding */,
          s0 = Math.min(1, Math.max(0, (tt - 0.35) / 0.6)),
          ab = s0 * s0 * (3 - 2 * s0) * Math.pow(Math.max(0, 1 - k), 1.4) * (myth ? 0.8 : 0.5);
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (ob > 0.01) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = ob;
          ctx.drawImage(this.c, 0, 0);
          ctx.globalAlpha = 1;
        }
        if (ab > 0.01 && !myth) {
          /* a Legendary: the colour drains and the scene cools */
          ctx.globalCompositeOperation = 'saturation';
          ctx.fillStyle = `rgba(128,128,128,${ab.toFixed(3)})`;
          ctx.fillRect(0, 0, this.c.width, this.c.height);
          ctx.globalCompositeOperation = 'multiply';
          ctx.fillStyle = `rgba(${Math.round(255 - 70 * ab)},${Math.round(255 - 38 * ab)},255,1)`;
          ctx.fillRect(0, 0, this.c.width, this.c.height);
        } else if (ab > 0.01) {
          /* (10.28.0, owner: "make the water supersaturated and blue especially around the diver like overblue") a Mythical does
             the other thing: the colour floods. The scene's colours are driven up, most round him, and the water takes a
             deep blue that thins toward the screen's edges; it settles as the wave dies */
          const bx = S(B.x),
            by = Sy(B.y),
            rad = Math.hypot(this.c.width, this.c.height) * 0.7,
            sg = ctx.createRadialGradient(bx, by, 0, bx, by, rad);
          sg.addColorStop(0, `rgba(0,60,255,${Math.min(1, ab * 1.1).toFixed(3)})`);
          sg.addColorStop(0.5, `rgba(0,60,255,${(ab * 0.55).toFixed(3)})`);
          sg.addColorStop(1, 'rgba(0,60,255,0)'); /* none at the screen's edges: driven up there, a faint warm cast in the dark went magenta */
          ctx.globalCompositeOperation = 'saturation';
          ctx.fillStyle = sg;
          ctx.fillRect(0, 0, this.c.width, this.c.height);
          const bg = ctx.createRadialGradient(bx, by, 0, bx, by, rad);
          bg.addColorStop(0, `rgba(30,84,255,${(ab * 0.55).toFixed(3)})`);
          bg.addColorStop(0.45, `rgba(24,70,235,${(ab * 0.32).toFixed(3)})`);
          bg.addColorStop(1, 'rgba(20,60,220,0)');
          ctx.globalCompositeOperation = 'soft-light';
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, this.c.width, this.c.height);
        }
        ctx.restore();
      }
    }
    if (fx.ghost > 0.01) {
      // double vision
      // the second image is copied at half resolution: a quarter of the work, and it is a ghost anyway
      // (7.9.7) a third of the size and copied every other frame: past a suit's limit (all of the second sea) it ran every
      // frame and cost more than the rest of the scene together. A soft ghost at 45 %: one frame old and a little softer
      // cannot be seen, and its drift below still moves every frame
      const gw = Math.ceil(W / 3),
        gh = Math.ceil(H / 3);
      if (this.gc.width !== gw || this.gc.height !== gh) {
        this.gc.width = gw;
        this.gc.height = gh;
        this.ghostN = 0;
      }
      if (!((this.ghostN = (this.ghostN || 0) + 1) & 1)) {
        this.gctx.clearRect(0, 0, gw, gh);
        this.gctx.drawImage(this.c, 0, 0, gw, gh);
      }
      // the second image drifts apart and back together
      const sep = fx.ghost * (0.6 + 0.4 * Math.sin(t * 0.8));
      ctx.globalAlpha = fx.ghost * 0.45;
      ctx.drawImage(this.gc, Math.sin(t * 1.3) * ppm * 0.9 * sep, Math.cos(t * 1.1) * ppm * 0.4 * sep, W, H);
      ctx.globalAlpha = 1;
    }
    // (4.9.0) the legendary moment: the edges of the sea grey out and darken, so only the legend stands out
    const lk = g.legendK || 0,
      la = g.legend ? g.legend.c : this.legendAt;
    if (lk > 0.01 && la && g.mode === 'play') {
      const lx = S(la.x),
        ly = Sy(la.y),
        r0 = Math.max(Math.min(W, H) * 0.16, ppm * Math.max(2, la.len * 1.6)),
        r1 = Math.hypot(W, H) * 0.62;
      ctx.save();
      const dg = ctx.createRadialGradient(lx, ly, r0, lx, ly, r1);
      dg.addColorStop(0, 'rgba(128,128,128,0)');
      dg.addColorStop(0.45, `rgba(128,128,128,${(0.7 * lk).toFixed(3)})`);
      dg.addColorStop(1, `rgba(128,128,128,${(0.95 * lk).toFixed(3)})`);
      ctx.globalCompositeOperation = 'saturation';
      ctx.fillStyle = dg;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      const kg = ctx.createRadialGradient(lx, ly, r0 * 0.9, lx, ly, r1);
      kg.addColorStop(0, 'rgba(0,0,0,0)');
      kg.addColorStop(0.5, `rgba(0,2,4,${(0.42 * lk).toFixed(3)})`);
      kg.addColorStop(1, `rgba(0,2,4,${(0.78 * lk).toFixed(3)})`);
      ctx.fillStyle = kg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    } else if (lk <= 0.01) this.legendAt = null;
    // vignette
    const vs = 0.38 + fx.vignette * 0.32;
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * (0.42 - fx.vignette * 0.2), W / 2, H / 2, Math.max(W, H) * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, `rgba(0,0,0,${vs.toFixed(3)})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
    // injury: red creeping in from the edges, pulsing with the heartbeat when it's bad
    const lvl = Math.min(4, g.injury || 0);
    if (lvl > 0 || fx.redFlash > 0 || fx.redDeath > 0) {
      const beat = lvl >= 3 ? 0.75 + 0.25 * Math.pow(Math.max(0, Math.sin(((t * g.earl.hr) / 60) * Math.PI)), 6) : 1;
      const edge = [0, 0.22, 0.38, 0.55, 0.7][lvl] * beat + (fx.redDeath || 0) * 0.6;
      const inner = Math.min(W, H) * (0.42 - lvl * 0.07 - (fx.redDeath || 0) * 0.4);
      const rg = ctx.createRadialGradient(W / 2, H / 2, Math.max(0, inner), W / 2, H / 2, Math.max(W, H) * 0.75);
      rg.addColorStop(0, 'rgba(90,0,0,0)');
      rg.addColorStop(1, `rgba(110,4,6,${Math.min(0.92, edge).toFixed(3)})`);
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
      // (7.11.1, owner: too bright) a hit is a dark blood pulse in from the edges, never a bright red sheet over the whole screen
      if (fx.redFlash > 0) {
        const k = fx.redFlash,
          fg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.72);
        fg.addColorStop(0, 'rgba(60,0,2,0)');
        fg.addColorStop(1, `rgba(60,0,2,${(0.55 * k).toFixed(3)})`);
        ctx.fillStyle = fg;
        ctx.fillRect(0, 0, W, H);
      }
      if (fx.redDeath > 0) {
        ctx.fillStyle = `rgba(40,0,0,${(0.55 * fx.redDeath).toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
      }
    }
    // being marked: a slow dark pulse closing in from the edges
    if (fx.markPulse > 0) {
      const mp = Math.sin(Math.min(1, (1 - fx.markPulse) * 1.6) * Math.PI) * fx.markPulse;
      const mg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.15, W / 2, H / 2, Math.max(W, H) * 0.7);
      mg.addColorStop(0, 'rgba(0,0,0,0)');
      mg.addColorStop(1, `rgba(0,0,8,${(0.75 * mp).toFixed(3)})`);
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, W, H);
    }
    if (fx.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${fx.flash.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (fx.black > 0) {
      ctx.fillStyle = `rgba(0,0,0,${fx.black.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }
};
