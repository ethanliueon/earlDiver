// (9.23.0) The sixteen mysteries (the pass's step 5; PLAN_V9_MASTER part 12; owner: "use and work effortfully on the
// mysteries"). Things in the world nobody explains: seen, never pointed at (no mark, no radar blip, no word on screen; the
// photograph and the tin boat are held up as found things, without words). Each is a baked picture
// (tools/bake_mysteries.py, assets/mystery) placed by hand, seen through the water's veil as the story's pictures are
// (temple.js veiled) and lit by the light map, so in the deep it shows only where a lamp falls; or a few strokes drawn
// here where a picture cannot follow (the rope's sway, the prints in the ooze, the knots in moving kelp).
// Placed (x: world metres east, the floor's depth from the world):
//   the hatch welded shut, reef slope 4,628 (~230 m)      the old float and its cut rope, 4,520 (to 88 m)
//   the ring of carved stones, the reef wall 4,764 (68 m)             the knotted kelp, one way through the home reef
//   the lamp still burning, 4,444 (1,545 m)               the crushed sub like the first one, 4,362 (a ledge, 1,171 m)
//   the deep wreck (4,164, 2,070 m): a tooth in its hull and an observation bell on its side on its deck (no ground
//   near 2,000 m is gentler than 47 degrees, so the bell lies on the wreck, as if it were the ship's own)
//   the boot prints that stop, the plain 3,260-3,272 (walking away from the whale fall)   the tin boat, the plain 3,884 (on a ledge's top)
//   the tally and the names in the Old One's cave        the second collar, welded shut (station_draw.js)
//   the light far down in the trench, seen once            the signs in the island's sand at night
//   the photograph in the cabin (cabin.js)
import { veiled } from './temple.js';
import { HG } from './hiero.js';
import { ANGLER } from './world.js';

const PICS = {};
const pic = (f) => PICS[f] || (PICS[f] = Object.assign(new Image(), { src: `assets/mystery/${f}` }));
const ok = (im) => im && im.complete && im.naturalWidth > 0;
const PPM = 200,
  TAU = Math.PI * 2;

// lying on the floor: the picture, where, the fraction of its height that sits on the floor line, how much it follows the
// slope (bedded, never set on top), its own scale
const FLOOR = [
  { f: 'lamp.png', x: 4444, foot: 0.62, follow: 1, k: 1 / 2.4 },
  { f: 'crushed.webp', x: 4362, foot: 0.84, follow: 1, ppm: 120, cap: 0.3 }, // on a ledge of the canyon wall
  { f: 'tinboat.png', x: 3884, foot: 0.72, follow: 1 }
];
export { groundAt };
export const MYST = { hatch: 4628, hatchY: 186, float: 4520, ring: 4764, lamp: 4444, tinboat: 3884, prints: [3260, 3272], trench: [2450, 2900] };

// the ground under a point: the floor, or the top of a boulder or ledge standing on it there (the canyon's rocks are
// their own shapes over the floor's heights; a thing laid by the floor alone ended up inside them), cached per spot
const GROUND = new Map();
function groundAt(W, x) {
  const key = Math.round(x * 4);
  let y = GROUND.get(key);
  if (y != null) return y;
  y = W.floorAt(x);
  for (const rk of W.rocks || []) {
    if (!rk.poly || rk.kind === 'oldone' || rk.x0 > x || rk.x1 < x || rk.y1 < y - 40) continue;
    const P = rk.poly;
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        b = P[(i + 1) % P.length];
      if (a.x === b.x || (a.x - x) * (b.x - x) > 0) continue;
      const yy = a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
      if (yy < y) y = yy;
    }
  }
  GROUND.set(key, y);
  if (GROUND.size > 4000) GROUND.clear();
  return y;
}
function slopeAt(W, x) {
  return Math.atan2(groundAt(W, x + 1.5) - groundAt(W, x - 1.5), 3);
}

export function drawMysteries(R, ctx, g, S, Sy, ppm) {
  const dbg = typeof window !== 'undefined' && window.__mystDebug ? [] : null; /* tests only: a cross at each mystery's anchor */
  const W = g.world,
    t = g.time || 0,
    inX = (x, r) => S(x) + r * ppm > -40 && S(x) - r * ppm < R.W + 40,
    inY = (y, r) => Sy(y) + r * ppm > -40 && Sy(y) - r * ppm < R.H + 40;
  const LL = R.origLights || (R.origLights = []);
  // ---- things lying on the floor ----
  for (const F of FLOOR) {
    if (!inX(F.x, 8)) continue;
    const fy = groundAt(W, F.x);
    if (!inY(fy, 8)) continue;
    const im = pic(F.f);
    if (!ok(im)) continue;
    const k = (ppm / (F.ppm || PPM)) * (F.k || 1),
      w = im.width * k,
      h = im.height * k,
      a = Math.max(-(F.cap || 0.35), Math.min(F.cap || 0.35, slopeAt(W, F.x) * F.follow));
    ctx.save();
    ctx.translate(S(F.x), Sy(fy));
    ctx.rotate(a);
    ctx.drawImage(veiled(R, im, fy), -w / 2, -h * F.foot, w, h);
    ctx.restore();
    if (dbg) dbg.push([S(F.x), Sy(fy)]);
    if (F.f === 'lamp.png') {
      // still burning: its beam along the floor, a pool on the ooze in front of it, nobody near
      const lx = S(F.x) + Math.cos(a) * w * 0.42,
        ly = Sy(fy) - h * 0.07,
        fl = 0.92 + 0.08 * Math.sin(t * 3.1) * Math.sin(t * 1.7);
      LL.push({ x: lx, y: ly, ang: a + 0.04, r: 11 * ppm, spread: 0.26, col: [250, 238, 206], a: 0.6 * fl, hold: 0.4 });
      LL.push({ x: lx, y: ly, r: 1.4 * ppm, col: [250, 238, 206], a: 0.55 * fl });
      R.mystLens = { x: lx, y: ly, a: fl };
    }
  }
  // ---- the hatch, set in the reef slope's face, the rock grown up to it ----
  // (found once: at its depth, the first solid ground going east is the face; the hatch sits half a metre into it)
  {
    const x = MYST.hatch,
      hy = MYST.hatchY;
    if (inX(x, 6) && inY(hy, 4)) {
      if (R.hatchFace == null) {
        let fx = x - 8;
        while (fx < x + 12 && groundAt(W, fx) > hy) fx += 0.25;
        R.hatchFace = fx;
      }
      const im = pic('hatch.png');
      if (ok(im)) {
        const k = ppm / PPM,
          w = im.width * k;
        ctx.drawImage(veiled(R, im, hy), S(R.hatchFace + 0.45) - w / 2, Sy(hy) - w / 2, w, w);
        if (dbg) dbg.push([S(R.hatchFace + 0.45), Sy(hy)]);
      }
    }
  }
  // ---- the deep wreck: a tooth driven into its hull plating; on its deck, a bell lying on its side ----
  {
    const wr = (W.wrecks || []).find((q) => q.y > 1500),
      C = wr && wr._spr;
    if (wr && C && inX(wr.x, wr.len * 0.7) && inY(wr.y, 30)) {
      // the deck's height at a point along the ship, read once from its own picture (the first solid pixel from the top)
      const deckAt = (lx) => {
        const D = C._deck || (C._deck = {}),
          key = Math.round(lx * 2);
        if (D[key] != null) return D[key];
        const col = Math.round(lx * C.bp - C.ox),
          hw = Math.max(2, Math.round(0.7 * C.bp)),
          c0 = Math.max(0, Math.min(C.cw - 2 * hw - 1, col - hw));
        let y = null;
        /* the deck, not a mast: solid across 1.4 m */ try {
          const a = C.c.getContext('2d').getImageData(c0, 0, 2 * hw + 1, C.ch).data,
            w2 = 2 * hw + 1;
          for (let r = 0; r < C.ch; r++) {
            const i0 = r * w2 * 4;
            if (a[i0 + 3] > 160 && a[i0 + hw * 4 + 3] > 160 && a[i0 + (w2 - 1) * 4 + 3] > 160) {
              y = (r + C.oy) / C.bp;
              break;
            }
          }
        } catch (err) {
          y = null;
        }
        return (D[key] = y);
      };
      if (dbg)
        R.mystDbg = {
          decks: [-20, -10, -4, 0, 4, 9, 15, 20].map((lx) => [lx, deckAt(lx)]),
          C: { bp: C.bp, ox: C.ox, oy: C.oy, cw: C.cw, ch: C.ch },
          org: [S(wr.x), Sy(wr.y + wr.len * 0.03)]
        };
      ctx.save();
      ctx.translate(S(wr.x), Sy(wr.y + wr.len * 0.03));
      ctx.rotate(wr.tilt || 0);
      const tim = pic('tooth.png');
      if (ok(tim)) {
        const lx = -4,
          dy = deckAt(lx);
        if (dy != null) {
          const k = (ppm / PPM) * 2.3,
            w = tim.width * k,
            h = tim.height * k; /* about 2 m: far larger than any shark's */
          ctx.save();
          ctx.translate(lx * ppm, (dy + 3.2) * ppm);
          ctx.rotate(0.3);
          ctx.drawImage(veiled(R, tim, wr.y), -w / 2, -h * 0.2, w, h);
          if (dbg) {
            ctx.strokeStyle = '#ff2020';
            ctx.lineWidth = 3;
            ctx.strokeRect(-6, -6, 12, 12);
          }
          ctx.restore();
        }
      }
      const bim = pic('bell.png');
      if (ok(bim)) {
        const lx = -12,
          dy = deckAt(lx),
          dy2 = deckAt(lx + 2);
        /* the bow end, clear of the canyon's rock */ if (dy != null && dy2 != null) {
          const k = ppm / PPM,
            w = bim.width * k,
            h = bim.height * k,
            a = Math.atan2(dy2 - dy, 2);
          ctx.save();
          ctx.translate(lx * ppm, (dy + 0.12) * ppm);
          ctx.rotate(a);
          ctx.drawImage(veiled(R, bim, wr.y), -w / 2, -h * 0.86, w, h);
          if (dbg) {
            ctx.strokeStyle = '#ff2020';
            ctx.lineWidth = 3;
            ctx.strokeRect(-6, -6, 12, 12);
          }
          ctx.restore();
        }
      }
      ctx.restore();
    }
  }
  // ---- the old float at the surface, and its rope down into the dark, cut ----
  {
    const x = MYST.float,
      sy0 = g.surfY ? g.surfY(x) * 0.4 : 0,
      bob = Math.sin(t * 1.1) * 0.05,
      cutY = 88;
    if (inX(x, 6) && (inY(0, 2) || inY(cutY * 0.5, cutY * 0.6))) {
      const sw = (y) => x + Math.sin(t * 0.32 + y * 0.045) * 0.9 * (y / cutY) + Math.sin(t * 0.7 + y * 0.12) * 0.12 * (y / cutY);
      const y0 = Math.max(0.3, R.cam.y - R.H / ppm),
        y1 = Math.min(cutY, R.cam.y + R.H / ppm);
      if (y1 > y0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(34,30,24,0.95)';
        ctx.lineWidth = Math.max(1, ppm * 0.028);
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let y = y0; y <= y1; y += 0.5) {
          y === y0 ? ctx.moveTo(S(sw(y)), Sy(y)) : ctx.lineTo(S(sw(y)), Sy(y));
        }
        ctx.stroke();
        if (cutY < y1 + 0.5) {
          const ex = sw(cutY);
          ctx.lineWidth = Math.max(0.6, ppm * 0.011);
          for (const [dx, dy] of [
            [-0.06, 0.16],
            [0.02, 0.2],
            [0.07, 0.13]
          ]) {
            ctx.beginPath();
            ctx.moveTo(S(ex), Sy(cutY));
            ctx.quadraticCurveTo(S(ex + dx * 0.5), Sy(cutY + dy * 0.6), S(ex + dx), Sy(cutY + dy));
            ctx.stroke();
          }
        } // cut clean, its strands splayed
        ctx.restore();
      }
      const im = pic('float.png');
      if (ok(im) && inY(0, 3)) {
        const k = ppm / (PPM * 2),
          w = im.width * k;
        ctx.drawImage(veiled(R, im, 1.5), S(x) - w / 2, Sy(sy0 + bob) - w * 0.4, w, w);
      }
    }
  }
  // ---- the ring of small carved stones on the shelf, each with a sign the door has ----
  {
    const cx = MYST.ring;
    if (inX(cx, 4)) {
      const fy0 = groundAt(W, cx);
      if (inY(fy0, 4)) {
        const N = 7,
          rx = 1.25,
          list = [];
        for (let i = 0; i < N; i++) {
          const a = (i / N) * TAU + 0.4,
            z = Math.sin(a);
          list.push({ i, x: cx + Math.cos(a) * rx, z });
        }
        list.sort((p, q) => p.z - q.z);
        if (dbg) dbg.push([S(cx), Sy(fy0)]);
        for (const s of list) {
          const im = pic(`ring${s.i}.png`);
          if (!ok(im)) continue;
          const sc = 0.82 + (0.18 * (s.z + 1)) / 2,
            k = (((ppm / PPM) * 0.42) / 0.6) * sc,
            w = im.width * k,
            h = im.height * k,
            fy = groundAt(W, s.x) - 0.12 * s.z; /* each about 0.4 m tall, the far side of the ring higher and smaller */
          ctx.save();
          ctx.globalAlpha = 0.82 + (0.18 * (s.z + 1)) / 2;
          ctx.drawImage(veiled(R, im, fy), S(s.x) - w / 2, Sy(fy) - h * 0.8, w, h);
          ctx.restore();
        }
      }
    }
  }
  // ---- boot prints across the plain, the older ones silted, stopping short of nothing ----
  {
    const [p0, p1] = MYST.prints;
    if (S(p1) > -40 && S(p0) < R.W + 40) {
      const fyc = groundAt(W, (p0 + p1) / 2);
      if (inY(fyc, 12)) {
        ctx.save();
        let n = 0;
        for (let x = p0; x <= p1; x += 0.72, n++) {
          if (!inX(x, 1)) continue;
          const age = 1 - (x - p0) / (p1 - p0),
            fy = groundAt(W, x) + 0.02,
            side = n % 2 ? 0.05 : -0.05;
          const sharp = 1 - age * 0.75,
            X = S(x + side * 0.2),
            Y = Sy(fy + side * 0.1);
          ctx.fillStyle = `rgba(14,12,10,${(0.42 * sharp + 0.1).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(X, Y, ppm * 0.15, ppm * (0.025 + 0.012 * sharp), 0, 0, TAU);
          ctx.fill();
          ctx.fillStyle = `rgba(150,140,118,${(0.3 * sharp).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(X + ppm * 0.02, Y - ppm * 0.03, ppm * 0.17, ppm * 0.014, 0, Math.PI, TAU);
          ctx.fill(); // the lip of ooze pushed up round it
          if (sharp > 0.5) {
            ctx.fillStyle = `rgba(10,8,6,${(0.25 * sharp).toFixed(3)})`;
            for (let j = 0; j < 4; j++) ctx.fillRect(X - ppm * 0.1 + j * ppm * 0.055, Y - ppm * 0.006, ppm * 0.02, ppm * 0.012);
          }
        } // the sole's bars, only in the fresh ones
        ctx.restore();
      }
    }
  }
  // ---- the tally on the Old One's cave wall, its last group unfinished ----
  {
    const im = pic('tally.png');
    if (ok(im)) {
      const x = ANGLER.x - 12.5,
        y = ANGLER.y - 1.6;
      if (inX(x, 3) && inY(y, 3)) {
        const k = ppm / PPM,
          w = im.width * k,
          h = im.height * k;
        ctx.drawImage(veiled(R, im, y), S(x) - w / 2, Sy(y) - h / 2, w, h);
      }
    }
  }
  // ---- kelp tied in knots, one stalk after another, along one way through the home reef ----
  if (W.kelp && W.kelp.length) {
    if (!R.knotKelp) {
      const pick = [];
      for (let x = 4770; x <= 4842; x += 9) {
        let best = null,
          bd = 3;
        for (let i = 0; i < W.kelp.length; i++) {
          const kk = W.kelp[i];
          if (i % 3 === 0) continue;
          const d = Math.abs(kk.x - x);
          if (d < bd) {
            bd = d;
            best = i;
          }
        }
        if (best != null) pick.push(best);
      }
      R.knotKelp = pick;
    }
    ctx.save();
    ctx.lineCap = 'round';
    for (const i of R.knotKelp) {
      const kk = W.kelp[i];
      if (!kk || kk.harvested || !inX(kk.x, 4)) continue;
      const hh = Math.min(kk.h * 0.85, 2.2 + (i % 3) * 0.3),
        y = kk.base - hh;
      /* at a swimmer's height over the floor */ if (!inY(y, 2)) continue;
      const sway =
        Math.sin(t * 0.55 + kk.phase + hh * 0.12) * hh * 0.07 +
        Math.sin(t * 1.3 + hh * 0.3) * 0.15 * (hh / kk.h) +
        kk.lean * hh +
        (g.waveBoost || 0) * Math.sin(t * 2 + hh * 0.2) * (hh / kk.h) * 2;
      const X = S(kk.x + sway),
        Y = Sy(y),
        r = ppm * 0.17,
        V = R.veilFor ? R.veilFor(y) : null,
        mixc = (c) => (V ? c.map((v, j) => v * 0.65 + V.col[j] * 0.35) : c);
      const dk = mixc([40, 36, 18]),
        lt = mixc([128, 112, 58]),
        mid = mixc([78, 70, 34]),
        rgb = (c) => `rgb(${c.map((v) => v | 0)})`;
      // an overhand knot tied in the stipe: the stalk thickened where it crosses itself, a loop standing out to one side,
      // the turn over the top catching the light, the end tucked through and out below
      ctx.fillStyle = rgb(dk);
      ctx.beginPath();
      ctx.ellipse(X, Y, r * 0.6, r * 0.85, 0, 0, TAU);
      ctx.fill();
      ctx.lineWidth = Math.max(1.2, ppm * 0.045);
      ctx.strokeStyle = rgb(mid);
      ctx.beginPath();
      ctx.ellipse(X + r * 0.55, Y + r * 0.05, r * 0.62, r * 0.5, -0.35, Math.PI * 0.55, Math.PI * 2.35);
      ctx.stroke();
      ctx.strokeStyle = rgb(lt);
      ctx.lineWidth = Math.max(0.8, ppm * 0.022);
      ctx.beginPath();
      ctx.ellipse(X + r * 0.55, Y + r * 0.05, r * 0.62, r * 0.5, -0.35, Math.PI * 1.15, Math.PI * 1.75);
      ctx.stroke();
      ctx.strokeStyle = rgb(mid);
      ctx.lineWidth = Math.max(1, ppm * 0.035);
      ctx.beginPath();
      ctx.moveTo(X + r * 0.2, Y + r * 0.5);
      ctx.quadraticCurveTo(X + r * 0.9, Y + r * 0.9, X + r * 1.3, Y + r * 1.5);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (dbg) {
    ctx.save();
    ctx.strokeStyle = '#ff2020';
    ctx.lineWidth = 3;
    for (const [x, y] of dbg) {
      ctx.beginPath();
      ctx.moveTo(x - 12, y);
      ctx.lineTo(x + 12, y);
      ctx.moveTo(x, y - 12);
      ctx.lineTo(x, y + 12);
      ctx.stroke();
    }
    ctx.restore();
  }
  // ---- signs in the island's sand, only at night ----
  {
    const night = Math.max(0, Math.min(1, (0.32 - ((g.day && g.day.light) ?? 1)) / 0.2));
    if (night > 0.01) {
      const xs = [4982.6, 4984.0, 4985.4, 4986.8],
        signs = ['wedjat', 'nun', 'ankh', 'sun'];
      ctx.save();
      ctx.font = `${Math.max(10, ppm * 0.7) | 0}px Hiero`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      xs.forEach((x, j) => {
        if (!inX(x, 2)) return;
        const fy = W.floorAt(x);
        const ch = HG[signs[j]];
        if (!ch) return;
        const X = S(x),
          Y = Sy(fy) + ppm * 0.16;
        ctx.save();
        ctx.translate(X, Y);
        ctx.scale(1, 0.5); // drawn into the dry sand at the top of the beach, seen from a little above: a groove's shade and its lit lip
        ctx.globalAlpha = 0.7 * night;
        ctx.fillStyle = '#17120c';
        ctx.fillText(ch, 0, 0);
        ctx.globalAlpha = 0.45 * night;
        ctx.fillStyle = '#c8bc98';
        ctx.fillText(ch, -ppm * 0.015, -ppm * 0.05);
        ctx.restore();
      });
      ctx.restore();
    }
  }
}

// after the dark, as every light of its own is: the burning lamp's lens, and the light far down in the trench, seen once
export function drawMysteryLiving(ctx, g, S, Sy, ppm, R) {
  const t = g.time || 0;
  if (R.mystLens) {
    const L = R.mystLens;
    R.mystLens = null;
    const r = Math.max(1.5, ppm * 0.05);
    const gr = ctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, r * 5);
    gr.addColorStop(0, `rgba(255,246,222,${(0.9 * L.a).toFixed(3)})`);
    gr.addColorStop(0.25, `rgba(255,236,200,${(0.3 * L.a).toFixed(3)})`);
    gr.addColorStop(1, 'rgba(255,230,190,0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(L.x, L.y, r * 5, 0, TAU);
    ctx.fill();
  }
  // the trench: over it, deeper than 1,500 m, once in the diver's life a light far below, straight down, steady, for a few
  // seconds; then gone. No sound, no word. A sub too, if he is in one
  const e = g.earl,
    P = g.profile;
  if (!e || !P || g.mode !== 'play') return;
  const M = P.myst || (P.myst = {}),
    [x0, x1] = [2450, 2900];
  if (!M.trench && !g.mystTrench && e.x > x0 && e.x < x1 && e.y > 1500 && !(g.entity && g.entity.marked)) g.mystTrench = { t0: t, t: 0 };
  const T = g.mystTrench;
  if (!T) return;
  T.t = t - T.t0;
  const life = 7,
    k = T.t < 1.2 ? T.t / 1.2 : T.t < life - 2 ? 1 : Math.max(0, (life - T.t) / 2);
  if (T.t > life) {
    M.trench = Date.now();
    g.mystTrench = null;
    return;
  }
  const X = S(e.x + 1.5),
    Y = R.H - 22 - Math.sin(t * 0.4) * 2,
    a = k * (0.75 + 0.1 * Math.sin(t * 5.3));
  const gr = ctx.createRadialGradient(X, Y, 0, X, Y, 9);
  gr.addColorStop(0, `rgba(236,232,214,${a.toFixed(3)})`);
  gr.addColorStop(0.3, `rgba(220,214,190,${(a * 0.25).toFixed(3)})`);
  gr.addColorStop(1, 'rgba(200,200,180,0)');
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.arc(X, Y, 9, 0, TAU);
  ctx.fill();
}
