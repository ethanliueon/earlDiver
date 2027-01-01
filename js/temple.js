// (9.13.4) Sunken Sand's pieces in the world (Pass B builds the temple; for now the Osiris test). Each is a baked
// picture (tools/bake_statue_osiris.py: 96 px to the metre, its foot in the sand drift at the picture's bottom), stood
// on the floor where it is placed, seen through the water as the story's pictures are (the reef's depth veil, a little
// thicker, its darks lifted), and lit by the game's light map like everything in the world.
import { shelfArt, SHELF, ART_PPM } from './origins_art.js';
const PICS = {};
const pic = (k) => PICS[k] || (PICS[k] = Object.assign(new Image(), { src: `assets/temple/${k}.png` }));
const PIC_PPM = 96,
  FOOT = 0.25; // metres of the drift below the floor line (bedded, never set on top)
const SEA = new Map();
let VID = 0;
export function veiled(R, im, depth) {
  const V = R.veilFor(depth),
    key = (im.src || im._vid || (im._vid = 'cv' + ++VID)) + V.band;
  /* (9.15.1) a painted canvas has no src: its own key */ let c = SEA.get(key);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = im.width;
  c.height = im.height;
  const x = c.getContext('2d');
  x.drawImage(im, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = `rgba(${V.col[0] | 0},${V.col[1] | 0},${V.col[2] | 0},${Math.min(0.62, V.a * 1.25 + 0.1).toFixed(3)})`;
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = 'rgba(6,12,16,0.14)';
  x.fillRect(0, 0, c.width, c.height);
  SEA.set(key, c);
  if (SEA.size > 16) SEA.delete(SEA.keys().next().value);
  return c; /* (9.15.4) 16: the tunnel, hall, columns, façade and colossi can all be in view, and a miss re-veils a big picture */
}
export function drawTemple(R, ctx, g, S, Sy, ppm) {
  const list = g.templeTest;
  if (!list) return;
  for (const T of list) {
    const im = pic(T.pic || 'osiris');
    if (!im.complete || !im.naturalWidth) continue;
    const k = (ppm / PIC_PPM) * (T.scale || 1),
      w = im.width * k,
      h = im.height * k,
      y = (T.y ?? g.world.floorAt(T.x)) + FOOT * (T.scale || 1);
    if (S(T.x) + w < 0 || S(T.x) - w > R.W) continue;
    ctx.drawImage(veiled(R, im, y), S(T.x) - w / 2, Sy(y) - h, w, h);
  }
}

// (9.15.1) Margaret's carved stones where they lie on the old reef wall (tools/bake_stones.py: 400 px to the metre, the
// block's foot 40 px above the picture's bottom, in its sand drift), seen through the water like the story's pictures
// (9.15.1) the ledge's root fades into the wall over its last metre: on the reef wall, which leans, its straight root
// stood out over the rock as a cut edge
let ROOTF = null;
function rootFaded(sp) {
  if (ROOTF && ROOTF.src0 === sp) return ROOTF;
  if (!sp.width) return sp;
  const c = document.createElement('canvas');
  c.width = sp.width;
  c.height = sp.height;
  const x = c.getContext('2d');
  x.drawImage(sp, 0, 0);
  const r = SHELF.root * ART_PPM,
    gr = x.createLinearGradient(r - 1.1 * ART_PPM, 0, r, 0);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(1, 'rgba(0,0,0,1)');
  x.globalCompositeOperation = 'destination-out';
  x.fillStyle = gr;
  x.fillRect(r - 1.1 * ART_PPM, 0, c.width, c.height);
  c.src0 = sp;
  ROOTF = c;
  return c;
}
export function drawStones(R, ctx, g, S, Sy, ppm) {
  const list = g.storyStones;
  if (!list || !list.length) return;
  for (const T of list) {
    const im = pic('stone' + T.k);
    if (!im.complete || !im.naturalWidth) continue;
    const k = ppm / 400,
      w = im.width * k,
      h = im.height * k,
      sh = T.shelf;
    let fy = g.world.floorAt(T.x);
    if (S(T.x) + w + 3 * ppm < 0 || S(T.x) - w - 3 * ppm > R.W) continue;
    if (sh) {
      // (9.15.1) on its ledge of rock off the wall (origins_art.js shelfArt, the crab's ledge), root in the rock
      const sp = rootFaded(shelfArt('rock'));
      fy = sh.y - 0.15;
      if (sp.width) {
        const k2 = ppm / ART_PPM;
        ctx.save();
        ctx.translate(S(sh.x + sh.side * 0.25), Sy(fy));
        ctx.scale(-sh.side, 1);
        ctx.drawImage(veiled(R, sp, sh.y), -SHELF.root * ppm, -SHELF.top * ppm, sp.width * k2, sp.height * k2);
        ctx.restore();
      }
    }
    ctx.drawImage(veiled(R, im, fy), S(T.x) - w / 2, Sy(fy) - (im.height - 34) * k, w, h);
  }
}

// ---- (9.15.2; docs/PLAN_TUNNEL.md step 3) the doorway below Dave's Haul. The rock and its carving are one baked picture
// (tools/bake_door.py: a buttress of columnar basalt out of the sheer east wall, the doorway cut in its face), drawn
// with the world and lit by the light map. Across the opening hangs a net of the sea's living light (drawLiving, after
// the dark as every living light is): knots that are pinpricks, dark most of the time, winking, with a run now and then
// down the net; threads so faint they show only near a lit knot; a few signs of the old script coming up in it and going.
// Swimming into it, the net draws in round him (g.storyDoor.press) and throws him back in a ripple (pulse); the third
// push tears it, its knots going off as slivers (brk). Never a padlock, a bar or a glowing sheet.
export const DOOR = { PPM: 96, OX: 403.2, OY: 576, OW: 1.0, OH: 3.15 };
const BLUE = '120,176,255';
export function drawDoor(R, ctx, g, S, Sy, ppm) {
  const D = g.storyDoor;
  if (!D) return;
  const im = pic('door');
  if (!im.complete || !im.naturalWidth) return;
  const k = ppm / DOOR.PPM,
    x = S(D.x),
    y = Sy(D.thr);
  if (x + 6 * ppm < 0 || x - 6 * ppm > R.W || y + 4 * ppm < 0 || y - 8 * ppm > R.H) return;
  ctx.drawImage(veiled(R, im, D.thr), x - DOOR.OX * k, y - DOOR.OY * k, im.width * k, im.height * k);
  if (!D.open || D.brk) {
    // the net's light on the carving round it: a real light in the light map
    const lit = 0.5 + 0.4 * (D.press || 0) + (D.pulse ? 0.6 * Math.max(0, 1 - D.pulse.t / 1.2) : 0);
    (R.origLights || (R.origLights = [])).push({
      x,
      y: y - DOOR.OH * 0.5 * ppm,
      r: 5.5 * ppm,
      col: [120, 176, 255],
      a: D.brk ? 0.9 * Math.max(0, 1 - D.brk.t / 1.6) : Math.min(0.75, lit)
    });
  }
}
// the knots: a net of uneven mesh, each knot off its place by up to 6 cm, its own wink; fixed once (made in advance)
const KN = (() => {
  let sd = 91;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const out = [],
    sp = 0.3;
  let r = 0;
  for (let y = -DOOR.OH + 0.12; y < -0.08; y += sp * 0.5, r++)
    for (let x = -DOOR.OW + 0.1 + ((r % 2) * sp) / 2; x < DOOR.OW - 0.08; x += sp)
      out.push({
        x: x + (rnd() - 0.5) * 0.12,
        y: y + (rnd() - 0.5) * 0.1,
        r,
        ph: rnd() * 6.28,
        sp: 0.4 + rnd() * 1.2,
        vx: rnd() - 0.5,
        vy: rnd() - 0.5,
        sag: (rnd() - 0.3) * 0.05
      });
  return out;
})();
// runs: a few points of light travelling down the threads from knot to knot, each on its own path and time
const RUNS = (() => {
  let sd = 7;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  return [0, 1, 2, 3].map((i) => ({ x0: (rnd() - 0.5) * 1.6, dx: (rnd() - 0.5) * 1.2, per: 4 + rnd() * 5, off: rnd() * 9 }));
})();
const SIGNS = ['ankh', 'sa', 'wedjat', 'shen', 'djed', 'nun'];
export function drawDoorLiving(ctx, g, S, Sy, ppm, t, HG) {
  const D = g.storyDoor;
  if (!D || (D.open && !D.brk)) return;
  const x0 = S(D.x),
    y0 = Sy(D.thr);
  if (x0 + 3 * ppm < 0 || x0 - 3 * ppm > ctx.canvas.width || y0 + 2 * ppm < 0 || y0 - 5 * ppm > ctx.canvas.height) return;
  const P = D.press || 0,
    cx = D.cx ?? D.x,
    cy = D.cy ?? D.thr - 1.6,
    pu = D.pulse,
    br = D.brk;
  const pts = new Array(KN.length),
    me = D.me;
  const runs = RUNS.map((q) => {
    const u = ((t + q.off) % q.per) / 1.6;
    return u < 1 ? { x: D.x + q.x0 + q.dx * u, y: D.thr - DOOR.OH + 0.1 + u * (DOOR.OH - 0.2), a: Math.sin(u * Math.PI) } : null;
  }).filter(Boolean);
  for (let i = 0; i < KN.length; i++) {
    const q = KN[i];
    let wx = D.x + q.x,
      wy = D.thr + q.y,
      b = 0;
    const dx = cx - wx,
      dy = cy - wy,
      d = Math.hypot(dx, dy);
    if (P > 0) {
      const f = P * Math.exp(-(d * d) / 0.7);
      wx += dx * f * 0.55;
      wy += dy * f * 0.55;
      b += f * 1.4;
    } // drawn in round him, as a skin under a pushing hand
    if (pu && pu.t < 1.4) {
      const rr = pu.t * 2.6,
        ring = Math.exp(-(((d - rr) / 0.22) ** 2)) * (1 - pu.t / 1.4);
      wx -= (dx / (d || 1)) * ring * 0.14;
      wy -= (dy / (d || 1)) * ring * 0.14;
      b += ring * 1.6;
    }
    const wink = Math.max(0, Math.sin(t * q.sp + q.ph)) ** 40;
    let runk = 0;
    for (const rn of runs) runk = Math.max(runk, rn.a * Math.exp(-(((wx - rn.x) ** 2 + (wy - rn.y) ** 2) / 0.03)));
    b += 0.07 + 0.9 * wink + 1.1 * runk;
    if (me) {
      const hx = me.x + me.f * 0.55,
        hy = me.y - 0.05,
        fx = me.x - me.f * 0.8,
        fy = me.y + 0.15,
        vx = fx - hx,
        vy = fy - hy,
        tt = Math.max(0, Math.min(1, ((wx - hx) * vx + (wy - hy) * vy) / (vx * vx + vy * vy))),
        dd = Math.hypot(wx - hx - vx * tt, wy - hy - vy * tt);
      if (dd < 0.42) b *= Math.max(0, (dd - 0.26) / 0.16);
    } // behind his body: he is in front of the net, pressing into it
    if (br) {
      const tt = br.t,
        fly = 1 - Math.exp(-tt * 1.8);
      wx += (q.vx * 1.4 + (wx - cx) * 0.9) * fly;
      wy += (q.vy * 1.4 + (wy - cy) * 0.7) * fly + 0.12 * tt * tt;
      b = 1.3 * Math.max(0, 1 - tt / 1.6) ** 1.5 * (0.7 + 0.3 * Math.sin(t * 9 + q.ph)) + Math.max(0, 1 - tt / 0.25) * 0.8;
    } // torn: every knot flares, then goes off as a sliver, slowing, fading over a second and a half
    pts[i] = { X: S(wx), Y: Sy(wy), b: Math.min(1.6, b), q };
  }
  const cols = Math.round((DOOR.OW * 2 - 0.18) / 0.27) + 1;
  ctx.save();
  ctx.lineCap = 'round';
  if (!br || br.t < 0.3) {
    // the threads snap back to their knots as it tears // the threads: each knot to the two below it; only as bright as the knots they join, which
    // keeps them faint
    const snap = br ? 1 - br.t / 0.3 : 1;
    ctx.lineWidth = Math.max(0.5, ppm * 0.012);
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (const j of [i + cols, i + cols - 1]) {
        const c = pts[j];
        if (!c || Math.abs(c.q.r - a.q.r) !== 1 || Math.abs(c.q.x - a.q.x) > 0.2) continue;
        const al = 0.025 + 0.3 * Math.max(0, Math.min(1, Math.max(a.b, c.b) - 0.1));
        if (al < 0.02) continue;
        ctx.strokeStyle = `rgba(${BLUE},${al.toFixed(3)})`;
        ctx.beginPath();
        if (snap < 1) {
          const mx = (a.X + c.X) / 2,
            my = (a.Y + c.Y) / 2;
          ctx.moveTo(a.X, a.Y);
          ctx.lineTo(a.X + (mx - a.X) * snap, a.Y + (my - a.Y) * snap);
          ctx.moveTo(c.X, c.Y);
          ctx.lineTo(c.X + (mx - c.X) * snap, c.Y + (my - c.Y) * snap);
        } else {
          ctx.moveTo(a.X, a.Y);
          ctx.quadraticCurveTo((a.X + c.X) / 2, (a.Y + c.Y) / 2 + a.q.sag * ppm, c.X, c.Y);
        }
        ctx.stroke();
      }
    }
  }
  for (const p of pts) {
    if (p.b < 0.05) continue;
    const rr = Math.max(0.6, ppm * 0.014) * (0.8 + 0.5 * Math.min(1, p.b));
    if (br && br.t > 0.05) {
      const vx = p.q.vx * 1.4 + ((p.X - S(cx)) / ppm) * 0.9,
        vy = p.q.vy * 1.4 + ((p.Y - Sy(cy)) / ppm) * 0.7,
        vl = Math.hypot(vx, vy) || 1,
        L = ppm * (0.1 + 0.16 * Math.exp(-br.t * 1.8)) * Math.min(1, p.b + 0.3); // torn: each knot goes off as a thin tapered sliver
      ctx.fillStyle = `rgba(178,210,255,${(0.85 * Math.min(1, p.b)).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(p.X - (vx / vl) * L, p.Y - (vy / vl) * L);
      ctx.lineTo(p.X + (vy / vl) * rr * 0.6, p.Y - (vx / vl) * rr * 0.6);
      ctx.lineTo(p.X - (vy / vl) * rr * 0.6, p.Y + (vx / vl) * rr * 0.6);
      ctx.closePath();
      ctx.fill();
      continue;
    }
    const bb = Math.min(1, p.b);
    if (bb > 0.25) {
      ctx.fillStyle = `rgba(${BLUE},${(0.1 * bb).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.X, p.Y, rr * 3, 0, 6.2832);
      ctx.fill();
    }
    ctx.fillStyle = bb > 0.3 ? `rgba(214,232,255,${(0.85 * bb).toFixed(3)})` : `rgba(${BLUE},${(1.6 * bb).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(p.X, p.Y, rr * (0.7 + 0.3 * bb), 0, 6.2832);
    ctx.fill();
  }
  // the signs: one at a time comes up in the net, thin as its threads, and goes; brighter while he pushes
  if (!br && HG) {
    const n = Math.floor(t / 5),
      ph = (t % 5) / 5,
      s = SIGNS[n % SIGNS.length],
      a = Math.sin(ph * Math.PI) ** 2 * (0.35 + 0.5 * P);
    const sx = S(D.x + (((n * 0.37) % 1) - 0.5) * 0.9),
      sy = Sy(D.thr - DOOR.OH * (0.35 + ((n * 0.61) % 1) * 0.3)),
      sz = ppm * 0.62;
    if (a > 0.02 && HG[s]) {
      ctx.font = `400 ${sz | 0}px Hiero`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = Math.max(0.6, ppm * 0.014);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = `rgba(${BLUE},${(a * 0.7).toFixed(3)})`;
      ctx.strokeText(HG[s], sx, sy);
      ctx.fillStyle = `rgba(${BLUE},${(a * 0.12).toFixed(3)})`;
      ctx.fillText(HG[s], sx, sy);
    }
  }
  ctx.restore();
}
