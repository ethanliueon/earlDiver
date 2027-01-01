// (7.10.0, owner) The HUD's anglerfish plate, top left: the diver's portrait held in the fish's open jaws, lit only by
// its lure; air above health inside the body, each a painted bar with its figure; the level in the tail with a very
// small experience bar under it; the name along the lower jaw; money and pearls on the belly plate under it, each with
// its + stud. The plate itself is the owner's painting, cut once (tools/bake_angler_plate.py -> assets/hud): every
// number below is a place in that picture's pixels (PLATE), scaled by K. Marked by the thing, the eye turns red and
// lights the head (a second painted layer laid on with 'lighter'); the body is never tinted.
import { clamp, TAU } from './util.js';
import { drawFace, lookOf } from './face_draw.js';
import { HUDF } from './fittings.js';
import { moneyShort } from './economy.js';

// (7.13.4, owner) the plate redone from the owner's ChatGPT painting (tools/hud_ref, cut by tools/bake_angler_plate2.py):
// the glass belly runs on into the tail; the bars are its painted ropes, the + studs and the pearl its own; marked, the
// whole fish takes the red (the lure, the rims, the eye), and the eye's pupil wanders and glances, marked turning toward
// the thing. The places are in that picture's pixels (1190 x 402)
export const PLATE = {
  w: 1190,
  h: 402,
  port: [159, 194, 107], // the porthole: centre and the radius the portrait fills
  eye: [308.5, 92.5, 8.5], // the eye: its hollow's centre and radius (the ring is painted)
  bulb: [44, 67], // the lure's bulb: the only light on the portrait
  air: [364, 154, 856, 182],
  hp: [364, 211, 856, 239],
  label: 334,
  fig: 884,
  lv: [1078, 183],
  xp: [1041, 209, 1126, 219],
  name: [131, 104], // the name's arc: radius from the porthole's centre and the angle at its middle
  plus1: [303, 340],
  sum: [364, 342], // (10.19.1, owner) the sum starts where the painted stack was; the coin mark is drawn after it
  plus2: [708, 340],
  pearl: [776, 340],
  count: [823, 342],
  row: 24,
  pearlR: 22,
  status: [1170, 196]
};
const COIN = typeof Image !== 'undefined' ? new Image() : { complete: false };
if (typeof Image !== 'undefined') COIN.src = 'assets/ui/coin/money.png'; // (10.19.1) the money's mark, drawn after the HUD's sum
let IMG = null,
  MARK = null;
const PIECE = {};
// the painted pieces (bars, + stud, pearl), loaded once
export const piece = (n) => {
  let im = PIECE[n];
  if (!im) {
    im = PIECE[n] = new Image();
    im.src = `assets/hud/${n}.png`;
  }
  return im.complete && im.naturalWidth > 0 ? im : null;
};
const load = (src) => {
  const im = new Image();
  im.src = src;
  return im;
};
const ready = (im) => im && im.complete && im.naturalWidth > 0;
const FACES = new Map();
// the portrait: the diver's own head in profile, facing the lure, painted once per look and size
function portrait(look, R) {
  const key = JSON.stringify(look || {}) + '|' + Math.round(R);
  let c = FACES.get(key);
  if (c) return c;
  const n = Math.ceil(R * 2);
  c = document.createElement('canvas');
  c.width = c.height = n;
  const x = c.getContext('2d');
  x.translate(n / 2 + R * 0.05, n / 2 + R * 0.12);
  x.scale(-1, 1);
  x.rotate(-Math.PI / 2);
  drawFace(x, 0, 0, R / 8.2, lookOf(look));
  FACES.set(key, c);
  if (FACES.size > 6) FACES.delete(FACES.keys().next().value);
  return c;
}
// (7.13.4) a bar: the painted rope from the owner's picture shown up to its fill, its torn front at the end; another colour
// (low air, poison, the hull) is laid on with 'color', which keeps the rope's light and strands.
// (7.13.5, owner) never stretched (it smeared into a papery look): the rope is repeated at its painted size, each join
// crossfaded, into one long rope made once; full, it fills the whole track, the torn front fading out over the last few per cent
const ROPE = {};
function rope(name) {
  const im = piece(name);
  if (!im) return null;
  let r = ROPE[name];
  if (r) return r;
  const sh = im.naturalHeight,
    front = Math.min(im.naturalWidth * 0.08, 22),
    body = im.naturalWidth - front,
    ov = Math.round(body * 0.18),
    step = body - ov,
    n = 5;
  const c = document.createElement('canvas');
  c.width = Math.ceil(step * n + ov);
  c.height = sh;
  const x = c.getContext('2d');
  const t = document.createElement('canvas');
  t.width = Math.ceil(body);
  t.height = sh;
  const tx = t.getContext('2d');
  for (let i = 0; i < n; i++) {
    tx.globalCompositeOperation = 'source-over';
    tx.clearRect(0, 0, t.width, sh);
    tx.drawImage(im, 0, 0, body, sh, 0, 0, body, sh);
    if (i > 0) {
      const gr = tx.createLinearGradient(0, 0, t.width, 0);
      gr.addColorStop(0, 'rgba(0,0,0,0)');
      gr.addColorStop(ov / t.width, 'rgba(0,0,0,1)');
      gr.addColorStop(1, 'rgba(0,0,0,1)');
      tx.globalCompositeOperation = 'destination-in';
      tx.fillStyle = gr;
      tx.fillRect(0, 0, t.width, sh);
    } /* (one fill: 'destination-in' clears whatever it does not cover) */
    x.drawImage(t, i * step, 0);
  }
  // (7.34.1, owner) the spent rope: the same rope dulled and darkened, laid along the whole groove under the fill, so the
  // emptied part is still the painting's rope (the see-through plate showed the water there as a thin dark or grey strip)
  const d = document.createElement('canvas');
  d.width = c.width;
  d.height = sh;
  const dx = d.getContext('2d');
  dx.drawImage(c, 0, 0);
  dx.globalCompositeOperation = 'saturation';
  dx.fillStyle = 'rgb(128,128,128)';
  dx.globalAlpha = 0.85;
  dx.fillRect(0, 0, d.width, sh);
  dx.globalCompositeOperation = 'source-atop';
  dx.globalAlpha = 0.72;
  dx.fillStyle = '#0c1012';
  dx.fillRect(0, 0, d.width, sh);
  r = ROPE[name] = { c, im, sh, front, body, dark: d };
  return r;
}
function bar(ctx, x0, y0, x1, y1, f, name, tint, tk) {
  const R = rope(name),
    w = x1 - x0,
    fw = w * clamp(f, 0, 1);
  if (!R) return;
  {
    const k0 = (y1 - y0) / R.sh;
    ctx.drawImage(R.dark, 0, 0, Math.min(R.dark.width, w / k0), R.sh, x0, y0, Math.min(w, R.dark.width * k0), y1 - y0);
  }
  if (fw < 1) return;
  const k = (y1 - y0) / R.sh,
    F = R.front * k,
    capA = 1 - clamp((f - 0.93) / 0.07, 0, 1),
    dw = Math.max(0, fw - F * capA);
  ctx.save();
  if (dw > 0) ctx.drawImage(R.c, 0, 0, Math.min(R.c.width, dw / k), R.sh, x0, y0, Math.min(dw, R.c.width * k), y1 - y0);
  if (capA > 0.01) {
    ctx.globalAlpha *= capA;
    ctx.drawImage(R.im, R.body, 0, R.front, R.sh, x0 + dw, y0, Math.min(F, fw), y1 - y0);
    ctx.globalAlpha /= capA;
  }
  if (tint && tk > 0.01) {
    ctx.globalCompositeOperation = 'color';
    ctx.globalAlpha = Math.min(1, tk);
    ctx.fillStyle = `rgb(${tint.join(',')})`;
    ctx.fillRect(x0, y0 - 1, fw + 1, y1 - y0 + 2);
  }
  ctx.restore();
}
const airText = (sec) =>
  !isFinite(sec)
    ? ''
    : sec >= 3600
      ? `${Math.floor(sec / 3600)}h ${Math.floor(sec / 60) % 60}m`
      : sec >= 60
        ? `${Math.floor(sec / 60)}m ${Math.floor(sec % 60)}s`
        : `${Math.max(0, Math.floor(sec))}s`;

// draws the plate at the top left; returns where its parts are (canvas pixels, before the safe area's offset)
export function drawPlate(hud, ctx, g, u, dt, opts) {
  if (!IMG) {
    IMG = load('assets/hud/angler_plate2.png');
    MARK = load('assets/hud/angler_marked2.png');
  }
  const P = g.profile,
    e = g.earl,
    K = (0.238 * u * 1220) / PLATE.w,
    x0 = 4 * u,
    y0 = 4 * u - 12 * K,
    X = (v) => x0 + v * K,
    Y = (v) => y0 + v * K;
  const [pcx, pcy, pr] = PLATE.port,
    cx = X(pcx),
    cy = Y(pcy),
    R = pr * K;
  // the mark eases in and out (about a second), never a snap
  const marked = !!(g.entity && g.entity.marked && g.mode === 'play');
  hud.markK = (hud.markK || 0) + ((marked ? 1 : 0) - (hud.markK || 0)) * (1 - Math.exp(-dt / 0.5));
  const mk = hud.markK;
  // ---- the portrait, under the plate (the porthole is a hollow in it; its painted ring lies over the portrait's edge) ----
  {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R + 2 * K, 0, TAU);
    ctx.clip();
    const wg = ctx.createLinearGradient(0, cy - R, 0, cy + R);
    wg.addColorStop(0, '#22343a');
    wg.addColorStop(1, '#0a1214');
    ctx.fillStyle = wg;
    ctx.fillRect(cx - R - 3 * K, cy - R - 3 * K, R * 2 + 6 * K, R * 2 + 6 * K);
    const F = portrait(P && P.look, R);
    ctx.drawImage(F, cx - F.width / 2, cy - F.height / 2);
    const bx = X(PLATE.bulb[0]),
      by = Y(PLATE.bulb[1]);
    const lg = ctx.createRadialGradient(bx, by, 0, bx, by, R * 2.4);
    lg.addColorStop(0, 'rgba(0,0,0,0)');
    lg.addColorStop(0.45, 'rgba(0,0,0,0.14)');
    lg.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = lg;
    ctx.fillRect(cx - R - 3 * K, cy - R - 3 * K, R * 2 + 6 * K, R * 2 + 6 * K);
    const lw = ctx.createRadialGradient(bx, by, 0, bx, by, R * 1.4);
    lw.addColorStop(0, mk > 0.01 ? `rgba(255,${(244 - 150 * mk) | 0},${(214 - 160 * mk) | 0},0.2)` : 'rgba(255,244,214,0.2)');
    lw.addColorStop(1, 'rgba(255,244,214,0)');
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = lw;
    ctx.fillRect(cx - R - 3 * K, cy - R - 3 * K, R * 2 + 6 * K, R * 2 + 6 * K);
    ctx.restore();
  }
  // ---- the painted plate, and the red of the mark over it (the whole fish: lure, rims, eye) ----
  if (ready(IMG)) ctx.drawImage(IMG, x0, y0, PLATE.w * K, PLATE.h * K);
  // (7.10.5, owner) the mark stronger: the red at full strength, and a slow heartbeat laid over it (lub, dub, rest)
  if (mk > 0.01 && ready(MARK)) {
    const ph = (g.time * 0.95) % 1,
      beat = Math.exp(-Math.pow((ph - 0.08) / 0.06, 2)) + 0.6 * Math.exp(-Math.pow((ph - 0.28) / 0.06, 2));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = mk * (0.85 + 0.35 * beat);
    ctx.drawImage(MARK, x0, y0, PLATE.w * K, PLATE.h * K);
    ctx.restore();
  }
  // the lure's bulb: a soft diffused light (it lights the portrait, never the world); marked, it burns red
  {
    const bx = X(PLATE.bulb[0]),
      by = Y(PLATE.bulb[1]),
      r = 70 * K,
      c = (a) => `rgba(255,${(248 - 190 * mk) | 0},${(228 - 190 * mk) | 0},${a})`;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const bg = ctx.createRadialGradient(bx, by, 0, bx, by, r);
    bg.addColorStop(0, c(0.5));
    bg.addColorStop(0.15, c(0.28));
    bg.addColorStop(0.45, c(0.1));
    bg.addColorStop(1, c(0));
    ctx.fillStyle = bg;
    ctx.fillRect(bx - r, by - r, r * 2, r * 2);
    ctx.restore();
  }
  // ---- the eye (7.13.4, owner): its pupil wanders slowly and now and then glances aside; marked, a dark slit in the red,
  // turned toward the thing ----
  {
    const [ex0, ey0, er] = PLATE.eye,
      ex = X(ex0),
      ey = Y(ey0),
      t = g.time || 0;
    hud.eyeG = hud.eyeG || { at: t + 4, dx: 0, dy: 0, until: 0 };
    if (t > hud.eyeG.at) {
      const a = Math.random() * TAU;
      hud.eyeG = { at: t + 5 + Math.random() * 7, dx: Math.cos(a), dy: Math.sin(a) * 0.7, until: t + 0.6 + Math.random() * 0.9 };
    }
    let lx = Math.sin(t * 0.37) * 0.35 + Math.sin(t * 0.91 + 1.3) * 0.15,
      ly = Math.sin(t * 0.29 + 2.1) * 0.25;
    if (t < hud.eyeG.until) {
      lx = hud.eyeG.dx * 0.85;
      ly = hud.eyeG.dy * 0.85;
    }
    if (mk > 0.5 && g.entity) {
      const dx = g.entity.x - e.x,
        dy = g.entity.y - e.y,
        d = Math.hypot(dx, dy) || 1;
      lx = (dx / d) * 0.8;
      ly = (dy / d) * 0.6;
    }
    hud.eyeL = hud.eyeL || [0, 0];
    const q = 1 - Math.exp(-dt / 0.12);
    hud.eyeL[0] += (lx - hud.eyeL[0]) * q;
    hud.eyeL[1] += (ly - hud.eyeL[1]) * q;
    const px = ex + hud.eyeL[0] * er * 0.42 * K,
      py = ey + hud.eyeL[1] * er * 0.42 * K;
    ctx.save();
    ctx.beginPath();
    ctx.arc(ex, ey, er * K, 0, TAU);
    ctx.clip();
    if (mk < 0.99) {
      ctx.globalAlpha = 1 - mk;
      ctx.fillStyle = '#4a4636';
      ctx.fillRect(ex - er * K, ey - er * K, er * 2 * K, er * 2 * K); // the iris, dull olive bone
      ctx.fillStyle = '#0d0d0b';
      ctx.beginPath();
      ctx.arc(px, py, er * 0.6 * K, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(236,228,206,0.55)';
      ctx.beginPath();
      ctx.arc(ex - er * 0.35 * K, ey - er * 0.4 * K, er * 0.18 * K, 0, TAU);
      ctx.fill();
    }
    if (mk > 0.01) {
      ctx.globalAlpha = mk;
      ctx.fillStyle = '#2a0604';
      ctx.beginPath();
      ctx.ellipse(px, py, er * 0.22 * K, er * 0.72 * K, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  // ---- the bars: air above, health below, each with its figure ----
  const fig = (txt, y, col = '#e2dac4') => {
    ctx.save();
    ctx.font = `500 ${34 * K}px ${HUDF}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = col;
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 2 * u;
    ctx.fillText(txt, X(PLATE.fig), y);
    ctx.restore();
  };
  const heart = (y) => {
    ctx.save();
    ctx.fillStyle = 'rgba(200,192,170,0.8)';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.font = `500 ${26 * K}px ${HUDF}`;
    ctx.fillText('♥', X(PLATE.label), y + 1 * K);
    ctx.restore();
  };
  const onTank = e.inSub && g.sub.o2 <= 0,
    o2 = e.inSub && !onTank ? g.sub.o2 / g.sub.o2Max : e.o2 / e.o2Max;
  const drain = e.inSub && !onTank ? g.subDrain : g.diverDrain,
    left = (e.inSub && !onTank ? g.sub.o2 : e.o2) / Math.max(1e-6, drain || 0);
  const low = o2 < 0.25 && !g.aboard,
    bk = Math.min(1, g.breathGlow || 0);
  // (8.5.1, owner: "you don't have oxygen or health stats") in the first, protected half of a squid fight neither can run down, so
  // neither is shown: the two bars and their figures ease away, and ease back when it turns serious (g.fightCalm, origins.js)
  const statK = (hud.statK = clamp((hud.statK ?? 1) + ((g.fightCalm ? -1 : 1) * (dt || 0.016)) / 0.6, 0, 1));
  ctx.save();
  ctx.globalAlpha *= statK;
  if (statK > 0.01) {
    {
      const [a0, b0, a1, b1] = PLATE.air,
        ym = Y((b0 + b1) / 2),
        pulse = low ? 0.7 + 0.3 * Math.sin(g.time * 8) : 1;
      if (hud.airTipK > 0) {
        const q = 0.5 + 0.5 * Math.sin(g.time * 3),
          cx2 = (X(a0) + X(a1)) / 2,
          cy2 = ym,
          rx = (X(a1) - X(a0)) * 0.62,
          ry = 16 * K; // (7.10.1) the first dive: the bar breathes a soft bone light behind it
        ctx.save();
        ctx.globalAlpha = hud.airTipK * (0.55 + 0.35 * q);
        ctx.translate(cx2, cy2);
        ctx.scale(1, ry / rx);
        const lg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        lg.addColorStop(0, 'rgba(236,226,196,0.55)');
        lg.addColorStop(0.6, 'rgba(236,226,196,0.22)');
        lg.addColorStop(1, 'rgba(236,226,196,0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha *= pulse;
      bar(ctx, X(a0), Y(b0), X(a1), Y(b1), o2, 'bar_air', low ? [176, 62, 46] : null, low ? 0.9 : 0);
      if (bk > 0) {
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.45 * bk;
        ctx.fillStyle = 'rgb(150,200,220)';
        ctx.fillRect(X(a0), Y(b0), (X(a1) - X(a0)) * clamp(o2, 0, 1), Y(b1) - Y(b0));
      } // Breath: the rope lit
      ctx.restore();
      fig(g.aboard || e.atSurface || !(drain > 1e-5) ? '' : airText(left), ym, low ? '#f0a090' : undefined);
      hud.airBarAt = { x: X(a0), y: Y(b0), w: X(a1) - X(a0), h: Y(b1) - Y(b0), figX: X(PLATE.fig) };
    }
    // (7.10.10, owner) in the sub this bar is the hull's: a small sub instead of the heart, olive green (rust when it is
    // badly holed), its figure in per cent; out of the sub, his health
    if (e.inSub && g.sub) {
      const [a0, b0, a1, b1] = PLATE.hp,
        ym = Y((b0 + b1) / 2),
        hi = clamp(g.sub.hull, 0, 1);
      const lk = hi < 0.99 ? (0.35 + 0.3 * Math.sin(g.time * 2.2)) * (hi < 0.35 ? 1.6 : 1) : 0,
        mixc = (p, q, t) => p.map((v, i) => Math.round(v + (q[i] - v) * Math.min(1, t)));
      bar(
        ctx,
        X(a0),
        Y(b0),
        X(a1),
        Y(b1),
        hi,
        'bar_hp',
        mixc([92, 128, 88], [150, 70, 44], lk),
        1
      ); /* (7.10.11) leaking: it breathes slowly toward rust */
      {
        const sx = X(PLATE.label),
          sy = ym + 0.3 * u,
          w = 5 * u,
          h = 2 * u;
        ctx.save();
        ctx.fillStyle = 'rgba(200,192,170,0.8)';
        ctx.beginPath();
        ctx.ellipse(sx, sy, w, h, 0, 0, TAU);
        ctx.fill();
        ctx.fillRect(sx - 1.2 * u, sy - h - 1.6 * u, 2.6 * u, 2 * u); /* hull and sail */
        ctx.beginPath();
        ctx.moveTo(sx + w - 0.4 * u, sy);
        ctx.lineTo(sx + w + 1.6 * u, sy - 1.6 * u);
        ctx.lineTo(sx + w + 1.6 * u, sy + 1.6 * u);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } /* the tail fin */
      fig(`${Math.round(hi * 100)} %`, ym);
    } else {
      const Hh = g.health,
        [a0, b0, a1, b1] = PLATE.hp,
        ym = Y((b0 + b1) / 2),
        f = Hh ? clamp(Hh.hp / Math.max(1, Hh.max), 0, 1) : 1;
      const mg = Math.min(1, g.mendGlow || 0),
        stun = Hh && Hh.stunT > 0,
        // (7.9.15) poison sickly green, a bleed darker; (7.37.0) stunned, greyed
        tint = Hh && Hh.poisonT > 0 ? [104, 118, 52] : Hh && Hh.bleedT > 0 ? [110, 30, 24] : stun ? [120, 116, 106] : null;
      bar(ctx, X(a0), Y(b0), X(a1), Y(b1), f, 'bar_hp', tint, tint ? 0.85 : 0);
      if (mg > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.4 * mg * (0.7 + 0.3 * Math.sin(g.time * 3));
        ctx.fillStyle = 'rgb(220,150,120)';
        ctx.fillRect(X(a0), Y(b0), (X(a1) - X(a0)) * f, Y(b1) - Y(b0));
        ctx.restore();
      } // (7.11.4) a health skill running: the rope warms
      if (Hh) statusFx(ctx, g, Hh, X(a0), Y(b0), X(a1), Y(b1), f, u);
      heart(ym);
      fig(Hh ? Math.ceil(Hh.hp).toLocaleString('en-US') : '', ym);
    }
  }
  ctx.restore();
  // ---- the level in the tail ("Lv" is painted), a very small experience bar under it; a new level glows a moment ----
  {
    const [lx, ly] = PLATE.lv,
      up = g.lvlUpAt != null ? clamp(1 - (g.time - g.lvlUpAt) / 3, 0, 1) : 0,
      n = String(g.lvl || 1);
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ece4cc';
    ctx.shadowColor = up > 0 ? `rgba(239,232,210,${0.9 * up})` : 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = (up > 0 ? 12 * up : 2) * u;
    ctx.font = `700 ${48 * K}px ${HUDF}`;
    ctx.fillText(n, X(lx), Y(ly));
    ctx.restore();
    const [q0, r0, q1, r1] = PLATE.xp;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(X(q0), Y(r0), X(q1) - X(q0), Y(r1) - Y(r0));
    ctx.fillStyle = '#d8ccaa';
    ctx.fillRect(X(q0), Y(r0), (X(q1) - X(q0)) * clamp(g.xpF || 0, 0, 1), Y(r1) - Y(r0));
  }
  // (7.37.0, owner) what ails him is shown on the health bar itself (statusFx), never as words or symbols beside it
  // ---- the name along the lower jaw, letter by letter round the porthole ----
  {
    const nm = String(
        (P && P.name) || ''
      ) /* (9.8.0) in its own mixed case: the first letter stands taller */ /* (7.6.49) no stand-in name: the diver's own or none */,
      [rr, a0] = PLATE.name,
      rad = rr * K,
      step = 0.135;
    let a = (a0 * Math.PI) / 180 + (step * (nm.length - 1)) / 2;
    ctx.save();
    ctx.font = `700 ${24 * K}px ${HUDF}`;
    ctx.fillStyle = 'rgba(226,218,196,0.9)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 1.5 * u;
    for (const ch of nm) {
      ctx.save();
      ctx.translate(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
      ctx.rotate(a - Math.PI / 2);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      a -= step;
    }
    ctx.restore();
  }
  // ---- money and pearls on the belly (the notes are painted), each with its + ----
  const cash = (P && P.cash) || 0;
  if (hud.cashShown == null || cash < hud.cashShown || cash - hud.cashShown < 0.01) hud.cashShown = cash;
  else hud.cashShown += Math.max(0.01, (cash - hud.cashShown) * Math.min(1, dt * 3.2)); // (5.7.5) it counts up
  const rowY = Y(PLATE.plus1[1]),
    QR = PLATE.row * K,
    sumF = `700 ${46 * K}px ${HUDF}`;
  opts.plus(X(PLATE.plus1[0]), rowY, 'cashshop', QR);
  ctx.save();
  ctx.font = sumF;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 3 * u;
  ctx.fillStyle = cash > hud.cashShown ? '#f6e7b4' : '#e8e0cc';
  ctx.fillText(moneyShort(Math.min(cash, hud.cashShown)).replace('$', ''), X(PLATE.sum[0]), Y(PLATE.sum[1]));
  /* (10.10.0) no "$"; (10.19.1, owner: "Coin after number") the coin mark stands after the figure, as everywhere */
  {
    const cw = ctx.measureText(moneyShort(Math.min(cash, hud.cashShown)).replace('$', '')).width,
      cs = 58 * K;
    ctx.shadowBlur = 0;
    if (COIN.complete && COIN.naturalWidth) ctx.drawImage(COIN, X(PLATE.sum[0]) + cw + 7 * K, Y(PLATE.sum[1]) - cs * 0.54, cs, cs);
  }
  ctx.restore();
  const sumW = (() => {
    ctx.save();
    ctx.font = sumF;
    const w = ctx.measureText(moneyShort(cash).replace('$', '')).width;
    ctx.restore();
    return w;
  })();
  opts.plus(X(PLATE.plus2[0]), rowY, 'pearlshop', QR);
  const pearlAt = { x: X(PLATE.pearl[0]), y: rowY, r: PLATE.pearlR * K };
  return {
    x0,
    y0,
    K,
    R,
    cx,
    cy,
    bottom: Y(PLATE.h - 8),
    right: X(PLATE.w),
    rowY,
    sumEnd: X(PLATE.sum[0]) + sumW + 65 * K,
    pearlAt,
    countX: X(PLATE.pearl[0] - PLATE.pearlR) /* (10.19.1) the count first, the pearl after it */,
    countY: Y(PLATE.count[1]),
    sumFont: sumF
  };
}
// (7.37.0, owner: "all the status effects like a health bar thing ... poison turning the health bar green and bubbling
// effects; no status-effect symbols on screen") each ailment worked into the bar's own rope, inside its groove: poison
// small bubbles rising through the green fill; bleeding dark drops gathering under the bar and falling away; stunned a
// slow dull band crossing the greyed fill; dragged dark streaks pulled along it. Quiet, slow, never flickering
function statusFx(ctx, g, H, x0, y0, x1, y1, f, u) {
  const t = g.time || 0,
    w = x1 - x0,
    h = y1 - y0,
    fw = w * f;
  const hash = (i) => {
    const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0 - h * 1.5, w, h * 4);
  ctx.clip();
  if (H.poisonT > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, fw, h);
    ctx.clip(); // bubbles inside the fill, each its own pace
    for (let i = 0; i < 9; i++) {
      const ph = (t * (0.35 + hash(i) * 0.4) + hash(i + 9)) % 1,
        bx = x0 + fw * hash(i + 20) + Math.sin(t * 2 + i) * 1.2 * u,
        by = y1 - ph * h * 1.1,
        r = (0.6 + hash(i + 30) * 0.9) * u;
      ctx.strokeStyle = `rgba(214,226,150,${(0.55 * (1 - ph)).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.6, 0.5 * u);
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (H.bleedT > 0)
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.45 + i / 3 + hash(i) * 0.2) % 1,
        dx = x0 + Math.min(fw, w) * (0.2 + 0.3 * i + hash(i + 5) * 0.1);
      if (dx > x0 + fw) continue; // a drop swells under the bar, stretches and falls
      const grow = Math.min(1, ph / 0.55),
        fall = Math.max(0, (ph - 0.55) / 0.45),
        dy = y1 + fall * fall * 7 * u,
        rr = (0.7 + 0.8 * grow) * u,
        a = 0.85 * (1 - fall);
      ctx.fillStyle = `rgba(96,16,12,${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(dx, dy - rr * (1.6 + fall * 1.5));
      ctx.quadraticCurveTo(dx + rr, dy - rr * 0.2, dx, dy + rr);
      ctx.quadraticCurveTo(dx - rr, dy - rr * 0.2, dx, dy - rr * (1.6 + fall * 1.5));
      ctx.fill();
    }
  if (H.stunT > 0) {
    const bx = x0 + (((t * 0.5) % 1.4) - 0.2) * w;
    const gr = ctx.createLinearGradient(bx - w * 0.15, 0, bx + w * 0.15, 0);
    gr.addColorStop(0, 'rgba(20,20,18,0)');
    gr.addColorStop(0.5, 'rgba(20,20,18,0.35)');
    gr.addColorStop(1, 'rgba(20,20,18,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(x0, y0, fw, h);
  } // a dull band crossing it
  // (9.13.2, owner: hypothermia) cold: the fill frosts over from both ends, a pale grey-blue bloom and fine rime
  // needles growing across it, more the deeper and colder (g.dark.cold 0-1), slow and still
  if (g.dark && g.dark.cold > 0) {
    const ck = 0.35 + 0.65 * g.dark.cold;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, fw, h);
    ctx.clip();
    for (const side of [0, 1]) {
      const ex = side ? x0 + fw : x0,
        gr = ctx.createLinearGradient(ex, 0, ex + (side ? -1 : 1) * w * 0.35 * ck, 0);
      gr.addColorStop(0, `rgba(196,210,220,${(0.45 * ck).toFixed(3)})`);
      gr.addColorStop(1, 'rgba(196,210,220,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(x0, y0, fw, h);
    }
    ctx.strokeStyle = `rgba(226,234,240,${(0.6 * ck).toFixed(3)})`;
    ctx.lineWidth = Math.max(0.5, 0.35 * u);
    ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const side = i % 2,
        reach = w * 0.32 * ck * (0.4 + 0.6 * hash(i + 40)),
        nx = side ? x0 + fw - hash(i + 41) * reach : x0 + hash(i + 41) * reach,
        ny = y0 + h * hash(i + 42),
        L = (1.2 + 2 * hash(i + 43)) * u * ck,
        an = hash(i + 44) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(nx - Math.cos(an) * L, ny - Math.sin(an) * L);
      ctx.lineTo(nx + Math.cos(an) * L, ny + Math.sin(an) * L);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (g.dragged) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, fw, h);
    ctx.clip();
    ctx.strokeStyle = 'rgba(16,12,10,0.4)';
    ctx.lineWidth = Math.max(1, 0.7 * u);
    for (let i = 0; i < 7; i++) {
      const sx = x0 + ((((hash(i) - t * 0.18) % 1) + 1) % 1) * w,
        len = (4 + hash(i + 3) * 6) * u;
      ctx.beginPath();
      ctx.moveTo(sx, y0 + h * (0.3 + 0.4 * hash(i + 7)));
      ctx.lineTo(sx + len, y0 + h * (0.3 + 0.4 * hash(i + 7)));
      ctx.stroke();
    }
    ctx.restore();
  } // streaks pulled along it
  ctx.restore();
}
