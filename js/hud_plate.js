// (7.10.0, owner) The HUD's anglerfish plate, top left: the diver's portrait held in the fish's open jaws, lit only by
// its lure; air above health inside the body, each a painted bar with its figure; the level in the tail with a very
// small experience bar under it; the name along the lower jaw; money and pearls on the belly plate under it, each with
// its + stud. The plate itself is the owner's painting, cut once (tools/bake_angler_plate.py -> assets/hud): every
// number below is a place in that picture's pixels (PLATE), scaled by K. Marked by the thing, the eye turns red and
// lights the head (a second painted layer laid on with 'lighter'); the body is never tinted.
import { clamp, TAU } from './util.js';
import { drawFace, lookOf } from './face_draw.js';
import { HUDF } from './fittings.js';
import { drawCash } from './coins.js';
import { moneyShort } from './economy.js';

// the plate's places, in the painted picture's own pixels (1220 x 402)
export const PLATE = {
  w: 1220, h: 402,
  port: [162, 200, 106],              // the porthole: centre and the radius the portrait fills
  eye: [314, 97],
  bulb: [52, 73],                      // the lure's bulb: the only light on the portrait
  air: [370, 158, 860, 186], hp: [370, 216, 860, 244], label: 352, fig: 882,
  lv: [1095, 188], xp: [1052, 222, 1140, 230],
  name: [133, 101],                    // the name's arc: radius from the porthole's centre and the angle at its middle
  plus1: [312, 348], cash: [394, 348], sum: [452, 350], plus2: [714, 348], pearl: [779, 348], count: [820, 350], row: 21,
  status: [1196, 200],
};
let IMG = null, MARK = null;
const load = (src) => { const im = new Image(); im.src = src; return im; };
const ready = (im) => im && im.complete && im.naturalWidth > 0;
const FACES = new Map();
// the portrait: the diver's own head in profile, facing the lure, painted once per look and size
function portrait(look, R) {
  const key = JSON.stringify(look || {}) + '|' + Math.round(R);
  let c = FACES.get(key); if (c) return c;
  const n = Math.ceil(R * 2); c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d');
  x.translate(n / 2 + R * 0.05, n / 2 + R * 0.12); x.scale(-1, 1); x.rotate(-Math.PI / 2); drawFace(x, 0, 0, R / 8.2, lookOf(look));
  FACES.set(key, c); if (FACES.size > 6) FACES.delete(FACES.keys().next().value);
  return c;
}
// a painted bar: a dark ragged track, the fill's front torn rather than cut, a few brush strokes along it; its shape is
// fixed by its seed, so only its length moves
function bar(ctx, x0, y0, x1, y1, f, col, K, seed) {
  let sd = seed; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const w = x1 - x0, h = y1 - y0, j = 1.4 * K;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.moveTo(x0, y0);
  for (let i = 1; i <= 24; i++) ctx.lineTo(x0 + w * i / 24, y0 + (rnd() - 0.5) * j);
  for (let i = 24; i >= 0; i--) ctx.lineTo(x0 + w * i / 24, y1 + (rnd() - 0.5) * j);
  ctx.closePath(); ctx.fill();
  const fw = Math.max(0, w * clamp(f, 0, 1)); if (fw < 1) { ctx.restore(); return; }
  const tear = Math.min(fw, 7 * K), m = 2 * K;
  ctx.beginPath(); ctx.moveTo(x0 + 1, y0 + m);
  for (let i = 1; i <= 12; i++) ctx.lineTo(x0 + (fw - tear) * i / 12, y0 + m + (rnd() - 0.5) * j);
  for (let k = 0; k <= 5; k++) ctx.lineTo(x0 + fw - tear + (k % 2 ? tear : tear * 0.1) * (0.6 + rnd() * 0.7), y0 + m + (h - 2 * m) * k / 5);
  for (let i = 12; i >= 0; i--) ctx.lineTo(x0 + (fw - tear) * i / 12, y1 - m + (rnd() - 0.5) * j);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgb(${col.map((v) => Math.min(255, v + 38)).join(',')})`); g.addColorStop(0.45, `rgb(${col.join(',')})`); g.addColorStop(1, `rgb(${col.map((v) => (v * 0.6) | 0).join(',')})`);
  ctx.fillStyle = g; ctx.fill(); ctx.clip(); ctx.lineWidth = 1.6 * K;
  for (let i = 0; i < 18; i++) { const sx = x0 + rnd() * fw; ctx.strokeStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.13)' : 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.moveTo(sx, y0 + rnd() * h * 0.6); ctx.lineTo(sx + (12 + rnd() * 28) * K, y0 + rnd() * h); ctx.stroke(); }
  ctx.restore();
}
const airText = (sec) => (!isFinite(sec) ? '' : sec >= 3600 ? `${Math.floor(sec / 3600)}h ${Math.floor(sec / 60) % 60}m` : sec >= 60 ? `${Math.floor(sec / 60)}m ${Math.floor(sec % 60)}s` : `${Math.max(0, Math.floor(sec))}s`);

// draws the plate at the top left; returns where its parts are (canvas pixels, before the safe area's offset)
export function drawPlate(hud, ctx, g, u, dt, opts) {
  if (!IMG) { IMG = load('assets/hud/angler_plate.png'); MARK = load('assets/hud/angler_marked.png'); }
  const P = g.profile, e = g.earl, K = 0.238 * u, x0 = 4 * u, y0 = 4 * u - 12 * K, X = (v) => x0 + v * K, Y = (v) => y0 + v * K;
  const [pcx, pcy, pr] = PLATE.port, cx = X(pcx), cy = Y(pcy), R = pr * K;
  // the mark eases in and out (about a second), never a snap
  const marked = !!(g.entity && g.entity.marked && g.mode === 'play');
  hud.markK = (hud.markK || 0) + ((marked ? 1 : 0) - (hud.markK || 0)) * (1 - Math.exp(-dt / 0.5));
  const mk = hud.markK;
  // ---- the portrait, under the plate (the porthole is a hollow in it; its painted ring lies over the portrait's edge) ----
  { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R + 2 * K, 0, TAU); ctx.clip();
    const wg = ctx.createLinearGradient(0, cy - R, 0, cy + R); wg.addColorStop(0, '#22343a'); wg.addColorStop(1, '#0a1214'); ctx.fillStyle = wg; ctx.fillRect(cx - R - 3 * K, cy - R - 3 * K, R * 2 + 6 * K, R * 2 + 6 * K);
    const F = portrait(P && P.look, R); ctx.drawImage(F, cx - F.width / 2, cy - F.height / 2);
    const bx = X(PLATE.bulb[0]), by = Y(PLATE.bulb[1]);
    const lg = ctx.createRadialGradient(bx, by, 0, bx, by, R * 2.4); lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(0.45, 'rgba(0,0,0,0.14)'); lg.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = lg; ctx.fillRect(cx - R - 3 * K, cy - R - 3 * K, R * 2 + 6 * K, R * 2 + 6 * K);
    const lw = ctx.createRadialGradient(bx, by, 0, bx, by, R * 1.4); lw.addColorStop(0, 'rgba(255,244,214,0.2)'); lw.addColorStop(1, 'rgba(255,244,214,0)');
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lw; ctx.fillRect(cx - R - 3 * K, cy - R - 3 * K, R * 2 + 6 * K, R * 2 + 6 * K); ctx.restore(); }
  // ---- the painted plate, and the red of the mark over it ----
  if (ready(IMG)) ctx.drawImage(IMG, x0, y0, PLATE.w * K, PLATE.h * K);
  // (7.10.5, owner) the mark stronger: the red at full strength, and a slow heartbeat laid over it (lub, dub, rest)
  if (mk > 0.01 && ready(MARK)) { const ph = (g.time * 0.95) % 1, beat = Math.exp(-Math.pow((ph - 0.08) / 0.06, 2)) + 0.6 * Math.exp(-Math.pow((ph - 0.28) / 0.06, 2));
    ctx.save(); ctx.globalAlpha = mk; ctx.drawImage(MARK, x0, y0, PLATE.w * K, PLATE.h * K); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = mk * 0.45 * beat; ctx.drawImage(MARK, x0, y0, PLATE.w * K, PLATE.h * K); ctx.restore(); }
  // the lure's bulb: a soft diffused light (it lights the portrait, never the world)
  { const bx = X(PLATE.bulb[0]), by = Y(PLATE.bulb[1]), r = 70 * K; ctx.save(); ctx.globalCompositeOperation = 'screen';
    const bg = ctx.createRadialGradient(bx, by, 0, bx, by, r); bg.addColorStop(0, 'rgba(255,248,228,0.5)'); bg.addColorStop(0.15, 'rgba(240,232,206,0.28)'); bg.addColorStop(0.45, 'rgba(220,212,186,0.1)'); bg.addColorStop(1, 'rgba(200,196,172,0)');
    ctx.fillStyle = bg; ctx.fillRect(bx - r, by - r, r * 2, r * 2); ctx.restore(); }
  // ---- the eye: bone with a dark pupil; marked, red and lit, with no pupil ----
  { const ex = X(PLATE.eye[0]), ey = Y(PLATE.eye[1]), rx = (mk > 0.5 ? 15 : 13) * K, ry = (mk > 0.5 ? 12.5 : 11) * K; ctx.save(); /* (7.10.5) marked, the eye a little larger */
    if (mk > 0.5) { ctx.fillStyle = '#e04a30'; ctx.shadowColor = 'rgba(240,64,40,1)'; ctx.shadowBlur = 12 * u * mk; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, -0.15, 0, TAU); ctx.fill(); ctx.fill(); }
    else { ctx.fillStyle = '#cfc4a6'; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, -0.15, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(20,18,14,0.6)'; ctx.lineWidth = 1.2 * K; ctx.stroke();
      ctx.fillStyle = '#141412'; ctx.beginPath(); ctx.arc(ex - 2.5 * K, ey + 0.5 * K, 6 * K, 0, TAU); ctx.fill(); }
    ctx.restore(); }
  // ---- the bars: air above, health below, each with its figure ----
  const fig = (txt, y, col = '#e6dcc0') => { ctx.save(); ctx.font = `600 ${8.6 * u}px ${HUDF}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = col; ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 2 * u; ctx.fillText(txt, X(PLATE.fig), y); ctx.restore(); };
  const lab = (y, air) => { ctx.save(); ctx.fillStyle = 'rgba(214,204,176,0.78)'; ctx.textBaseline = 'middle'; ctx.textAlign = 'right';
    if (air) { ctx.font = `600 ${9 * u}px ${HUDF}`; const w2 = ctx.measureText('2').width * 0.62; ctx.fillText('O', X(PLATE.label) - w2 - 0.5 * u, y); ctx.font = `600 ${6 * u}px ${HUDF}`; ctx.fillText('2', X(PLATE.label), y + 2.6 * u); }
    else { ctx.font = `600 ${9 * u}px ${HUDF}`; ctx.fillText('♥', X(PLATE.label), y + 0.4 * u); }
    ctx.restore(); };
  const onTank = e.inSub && g.sub.o2 <= 0, o2 = e.inSub && !onTank ? g.sub.o2 / g.sub.o2Max : e.o2 / e.o2Max;
  const drain = e.inSub && !onTank ? g.subDrain : g.diverDrain, left = (e.inSub && !onTank ? g.sub.o2 : e.o2) / Math.max(1e-6, drain || 0);
  const low = o2 < 0.25 && !g.aboard, bk = Math.min(1, g.breathGlow || 0);
  const airCol = bk > 0 ? [Math.round(86 + 50 * bk), Math.round(124 + 60 * bk), Math.round(138 + 60 * bk)] : low ? [176, 62, 46] : [86, 124, 138];
  { const [a0, b0, a1, b1] = PLATE.air, ym = Y((b0 + b1) / 2), pulse = low ? 0.7 + 0.3 * Math.sin(g.time * 8) : 1;
    if (hud.airTipK > 0) { const q = 0.5 + 0.5 * Math.sin(g.time * 3), cx2 = (X(a0) + X(a1)) / 2, cy2 = ym, rx = (X(a1) - X(a0)) * 0.62, ry = 16 * K; // (7.10.1) the first dive: the bar breathes a soft bone light behind it
      ctx.save(); ctx.globalAlpha = hud.airTipK * (0.55 + 0.35 * q); ctx.translate(cx2, cy2); ctx.scale(1, ry / rx); const lg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); lg.addColorStop(0, 'rgba(236,226,196,0.55)'); lg.addColorStop(0.6, 'rgba(236,226,196,0.22)'); lg.addColorStop(1, 'rgba(236,226,196,0)'); ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.globalAlpha *= pulse; bar(ctx, X(a0), Y(b0), X(a1), Y(b1), o2, airCol, K, 7); ctx.restore(); lab(ym, true);
    fig(g.aboard || e.atSurface || !(drain > 1e-5) ? '' : airText(left), ym, low ? '#f0a090' : '#e6dcc0');
    hud.airBarAt = { x: X(a0), y: Y(b0), w: X(a1) - X(a0), h: Y(b1) - Y(b0), figX: X(PLATE.fig) }; }
  // (7.10.10, owner) in the sub this bar is the hull's: a small sub instead of the heart, olive green (rust when it is
  // badly holed), its figure in per cent; out of the sub, his health
  if (e.inSub && g.sub) { const [a0, b0, a1, b1] = PLATE.hp, ym = Y((b0 + b1) / 2), hi = clamp(g.sub.hull, 0, 1);
    const lk = hi < 0.99 ? (0.35 + 0.3 * Math.sin(g.time * 2.2)) * (hi < 0.35 ? 1.6 : 1) : 0, mixc = (p, q, t) => p.map((v, i) => Math.round(v + (q[i] - v) * Math.min(1, t)));
    bar(ctx, X(a0), Y(b0), X(a1), Y(b1), hi, mixc([92, 128, 88], [150, 70, 44], lk), K, 13); /* (7.10.11) leaking: it breathes slowly toward rust */
    { const sx = X(PLATE.label) - 5 * u, sy = ym + 0.3 * u, w = 5 * u, h = 2 * u; ctx.save(); ctx.fillStyle = 'rgba(214,204,176,0.78)';
      ctx.beginPath(); ctx.ellipse(sx, sy, w, h, 0, 0, TAU); ctx.fill(); ctx.fillRect(sx - 1.2 * u, sy - h - 1.6 * u, 2.6 * u, 2 * u); /* hull and sail */
      ctx.beginPath(); ctx.moveTo(sx + w - 0.4 * u, sy); ctx.lineTo(sx + w + 1.6 * u, sy - 1.6 * u); ctx.lineTo(sx + w + 1.6 * u, sy + 1.6 * u); ctx.closePath(); ctx.fill(); ctx.restore(); } /* the tail fin */
    fig(`${Math.round(hi * 100)} %`, ym); }
  else { const Hh = g.health, [a0, b0, a1, b1] = PLATE.hp, ym = Y((b0 + b1) / 2), f = Hh ? clamp(Hh.hp / Math.max(1, Hh.max), 0, 1) : 1;
    const mk = Math.min(1, g.mendGlow || 0), c0 = Hh && Hh.poisonT > 0 ? [104, 118, 52] : Hh && Hh.bleedT > 0 ? [122, 40, 30] : [140, 52, 40]; // (7.9.15) poison sickly green, a bleed darker
    const col = mk > 0 ? c0.map((v, i) => Math.round(v + ([196, 112, 88][i] - v) * mk * (0.7 + 0.3 * Math.sin(g.time * 3)))) : c0; // (7.11.4) a health skill running: the bar warms and breathes, as Breath lights the air's
    bar(ctx, X(a0), Y(b0), X(a1), Y(b1), f, col, K, 13); lab(ym, false); fig(Hh ? Math.ceil(Hh.hp).toLocaleString('en-US') : '', ym); }
  // ---- the level in the tail, a very small experience bar under it; a new level glows a moment in its lettering ----
  { const [lx, ly] = PLATE.lv, up = g.lvlUpAt != null ? clamp(1 - (g.time - g.lvlUpAt) / 3, 0, 1) : 0, n = String(g.lvl || 1);
    ctx.save(); ctx.textBaseline = 'middle'; ctx.fillStyle = '#ece4cc'; ctx.shadowColor = up > 0 ? `rgba(239,232,210,${0.9 * up})` : 'rgba(0,0,0,0.6)'; ctx.shadowBlur = (up > 0 ? 12 * up : 2) * u;
    ctx.font = `700 ${12 * u}px ${HUDF}`; const nw = ctx.measureText(n).width; ctx.font = `600 ${7 * u}px ${HUDF}`; const lw2 = ctx.measureText('Lv').width, gap = 1.6 * u, tw = lw2 + gap + nw, sx = X(lx) - tw / 2;
    ctx.textAlign = 'left'; ctx.fillText('Lv', sx, Y(ly) + 1 * u); ctx.font = `700 ${12 * u}px ${HUDF}`; ctx.fillText(n, sx + lw2 + gap, Y(ly)); ctx.restore();
    const [q0, r0, q1, r1] = PLATE.xp; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(X(q0), Y(r0), X(q1) - X(q0), Y(r1) - Y(r0)); ctx.fillStyle = '#d8ccaa'; ctx.fillRect(X(q0), Y(r0), (X(q1) - X(q0)) * clamp(g.xpF || 0, 0, 1), Y(r1) - Y(r0)); }
  // what ails him, small, after the tail (bleeding, poisoned, stunned)
  { const Hh = g.health; if (Hh) { const tags = []; if (g.dragged) tags.push('Dragged'); /* (7.11.0) a squid holds him */ if (Hh.bleedT > 0) tags.push('Bleeding'); if (Hh.poisonT > 0) tags.push('Poisoned'); if (Hh.stunT > 0) tags.push('Stunned');
    if (tags.length) { ctx.save(); ctx.font = `600 ${8.5 * u}px ${HUDF}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#f0a090'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 3 * u;
      tags.forEach((t, i) => ctx.fillText(t, X(PLATE.status[0]) + 4 * u, Y(PLATE.status[1]) + (i - (tags.length - 1) / 2) * 11 * u)); ctx.restore(); } } }
  // ---- the name along the lower jaw, letter by letter round the porthole ----
  { const nm = String((P && P.name) || '').toUpperCase() /* (7.6.49) no stand-in name: the diver's own or none */, [rr, a0] = PLATE.name, rad = rr * K, step = 0.115; let a = (a0 * Math.PI / 180) + step * (nm.length - 1) / 2;
    ctx.save(); ctx.font = `600 ${6.8 * u}px ${HUDF}`; ctx.fillStyle = 'rgba(230,220,192,0.9)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const ch of nm) { ctx.save(); ctx.translate(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); ctx.rotate(a - Math.PI / 2); ctx.fillText(ch, 0, 0); ctx.restore(); a -= step; }
    ctx.restore(); }
  // ---- money and pearls on the belly plate, each with its + ----
  const cash = (P && P.cash) || 0; if (hud.cashShown == null || cash < hud.cashShown || cash - hud.cashShown < 0.01) hud.cashShown = cash; else hud.cashShown += Math.max(0.01, (cash - hud.cashShown) * Math.min(1, dt * 3.2)); // (5.7.5) it counts up
  const rowY = Y(PLATE.plus1[1]), QR = PLATE.row * K;
  opts.plus(X(PLATE.plus1[0]), rowY, 'cashshop', QR);
  drawCash(ctx, X(PLATE.cash[0]), rowY, 54 * K);
  ctx.save(); ctx.font = `700 ${10.5 * u}px ${HUDF}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 3 * u; ctx.fillStyle = cash > hud.cashShown ? '#f6e7b4' : '#efe8d2';
  ctx.fillText(moneyShort(Math.min(cash, hud.cashShown)), X(PLATE.sum[0]), Y(PLATE.sum[1])); ctx.restore();
  const sumW = (() => { ctx.save(); ctx.font = `700 ${10.5 * u}px ${HUDF}`; const w = ctx.measureText(moneyShort(cash)).width; ctx.restore(); return w; })();
  opts.plus(X(PLATE.plus2[0]), rowY, 'pearlshop', QR);
  const pearlAt = { x: X(PLATE.pearl[0]), y: rowY, r: 22 * K };
  return { x0, y0, K, R, cx, cy, bottom: Y(PLATE.h - 8), right: X(PLATE.w), rowY, sumEnd: X(PLATE.sum[0]) + sumW, pearlAt, countX: X(PLATE.count[0]), countY: Y(PLATE.count[1]) };
}
