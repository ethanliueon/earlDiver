// (3.5.0) The sub's own fittings, drawn on the canvas, so that what the rooms say is part of the rooms: names
// painted on the steel, a mechanical depth counter, the destination stencilled round a hatch's rim, paper
// work-order tags on string, chalk on the bulkhead, a toggle switch, a brass tag. Four materials, each with one
// job: paint names places, brass is what you operate, paper and chalk tell you things, red is only for alarms.
import { clamp, lerp, TAU } from './util.js';

const STENCIL = '"Alegreya SC", "Arial Narrow", sans-serif';
const MONO = '"Alegreya SC", "Arial Narrow", sans-serif';
const ease = (q) => 1 - Math.pow(1 - clamp(q, 0, 1), 3);

// a little seeded noise, so chips and grain stay put from frame to frame
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}
const hash = (str) => {
  let h = 7;
  for (const c of str) h = (h * 31 + c.charCodeAt(0)) | 0;
  return h >>> 0;
};

// ---------------- paint ----------------
// stencilled paint on the bulkhead: chipped where the paint has flaked, the stencil's bridges left in the letters,
// worn thin in patches. Made once per text and size, then drawn like a decal.
const PAINT = new Map();
export function paintedText(ctx, text, x, y, size, { col = 'rgba(214,206,172,1)', alpha = 0.5, align = 'left', spacing = 0.12 } = {}) {
  const key = `${text}|${size}|${col}|${spacing}`;
  let P = PAINT.get(key);
  if (!P) {
    const c = document.createElement('canvas'),
      x0 = c.getContext('2d');
    x0.font = `${size}px ${STENCIL}`;
    const chars = [...text],
      gap = size * spacing,
      w = chars.reduce((a, ch) => a + x0.measureText(ch).width + gap, 0) - gap;
    c.width = Math.ceil(w + size * 0.4);
    c.height = Math.ceil(size * 1.5);
    const k = c.getContext('2d');
    k.font = `${size}px ${STENCIL}`;
    k.textBaseline = 'middle';
    k.fillStyle = col;
    let cx = size * 0.2;
    for (const ch of chars) {
      k.fillText(ch, cx, c.height / 2);
      cx += k.measureText(ch).width + gap;
    }
    // flaked chips and worn patches
    const r = rng(hash(key));
    k.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < (c.width * c.height) / 90; i++) {
      k.globalAlpha = 0.35 + r() * 0.65;
      k.beginPath();
      k.arc(r() * c.width, r() * c.height, 0.4 + r() * r() * size * 0.07, 0, TAU);
      k.fill();
    }
    for (let i = 0; i < 4; i++) {
      const g = k.createRadialGradient(r() * c.width, r() * c.height, 0, r() * c.width, r() * c.height, size * (0.8 + r()));
      g.addColorStop(0, 'rgba(0,0,0,0.45)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      k.globalAlpha = 1;
      k.fillStyle = g;
      k.fillRect(0, 0, c.width, c.height);
    }
    // a drip or two under the letters
    k.globalCompositeOperation = 'source-over';
    k.fillStyle = col;
    k.globalAlpha = 0.5;
    for (let i = 0; i < 2; i++) {
      const dx = size * 0.4 + r() * (c.width - size),
        dl = size * (0.15 + r() * 0.3);
      k.fillRect(dx, c.height * 0.72, 1.2, dl);
    }
    P = { c, w: c.width, h: c.height };
    PAINT.set(key, P);
    if (PAINT.size > 160) PAINT.delete(PAINT.keys().next().value); // (7.5.0) bounded: painted words change
  }
  const dx = align === 'center' ? x - P.w / 2 : align === 'right' ? x - P.w : x;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(P.c, dx, y - P.h / 2);
  ctx.restore();
  return P.w;
}

// ---------------- the depth counter ----------------
// a brass-bezelled window of number drums, rolling as the sub goes down: each drum turns only while the ones to
// its right roll over from 9, like an odometer. Past the sub's rating the window glows amber.
export function depthCounter(ctx, x, y, depth, { warn = false, t = 0, label = 'DEPTH, METRES' } = {}) {
  // (3.6.0) larger, and the drums lit more evenly so the digits read at a glance
  const N = 4,
    dw = 30,
    dh = 44,
    pad = 10,
    W = N * dw + pad * 2 + 4,
    H = dh + pad * 2;
  ctx.save();
  ctx.translate(x, y);
  // the brass bezel, its screws
  const bz = ctx.createLinearGradient(0, 0, 0, H);
  bz.addColorStop(0, '#89847b');
  bz.addColorStop(0.45, '#595650');
  bz.addColorStop(1, '#2f2e2a'); // (olive) the bezel in painted steel, not brass
  ctx.fillStyle = '#151413';
  ctx.beginPath();
  ctx.roundRect(-2, -1, W + 4, H + 4, 8);
  ctx.fill();
  ctx.fillStyle = bz;
  ctx.beginPath();
  ctx.roundRect(0, 0, W, H, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(230,236,210,0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(0.5, 0.5, W - 1, H - 1, 7);
  ctx.stroke();
  for (const [sx, sy] of [
    [6, 6],
    [W - 6, 6],
    [6, H - 6],
    [W - 6, H - 6]
  ]) {
    ctx.fillStyle = '#a09a8f';
    ctx.beginPath();
    ctx.arc(sx, sy, 2.4, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#22201e';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(sx - 1.6, sy - 1);
    ctx.lineTo(sx + 1.6, sy + 1);
    ctx.stroke();
  }
  // the window, recessed
  const wx = pad + 2,
    wy = pad,
    ww = N * dw;
  ctx.fillStyle = '#0b0c0c';
  ctx.beginPath();
  ctx.roundRect(wx - 2, wy - 2, ww + 4, dh + 4, 3);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.rect(wx, wy, ww, dh);
  ctx.clip();
  const d = Math.max(0, Math.min(9999.99, depth));
  for (let i = 0; i < N; i++) {
    const p = N - 1 - i,
      unit = Math.pow(10, p),
      v = d / unit,
      digit = Math.floor(v) % 10;
    // each drum snaps over in the last fifth of its turn, so a number at rest reads cleanly
    const snap = (q) => ease(clamp((q - 0.8) / 0.2, 0, 1));
    const lower = d % unit,
      roll = p === 0 ? snap(v - Math.floor(v)) : lower >= unit - 1 ? snap(lower - (unit - 1)) : 0;
    const dx = wx + i * dw;
    const drum = ctx.createLinearGradient(0, wy, 0, wy + dh);
    drum.addColorStop(0, '#6d6961');
    drum.addColorStop(0.22, '#b9b19a');
    drum.addColorStop(0.5, '#c9c0a6');
    drum.addColorStop(0.78, '#b9b19a');
    drum.addColorStop(1, '#6d6961'); // (aged ivory, not paper-white)
    ctx.fillStyle = drum;
    ctx.fillRect(dx + 1, wy, dw - 2, dh);
    ctx.fillStyle = '#1b1a18';
    ctx.font = `700 31px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const off = roll * dh;
    ctx.fillText(String(digit), dx + dw / 2, wy + dh / 2 + 1 - off);
    ctx.fillText(String((digit + 1) % 10), dx + dw / 2, wy + dh / 2 + 1 + dh - off);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(dx, wy, 1.5, dh);
  }
  // the drum's curve, gently; a glint across the glass
  const sh = ctx.createLinearGradient(0, wy, 0, wy + dh);
  sh.addColorStop(0, 'rgba(0,0,0,0.38)');
  sh.addColorStop(0.16, 'rgba(0,0,0,0)');
  sh.addColorStop(0.84, 'rgba(0,0,0,0)');
  sh.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = sh;
  ctx.fillRect(wx, wy, ww, dh);
  if (warn) {
    ctx.fillStyle = `rgba(255,150,40,${(0.2 + 0.1 * Math.sin(t * 6)).toFixed(3)})`;
    ctx.fillRect(wx, wy, ww, dh);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(wx, wy + 4, ww, 3);
  ctx.restore();
  // engraved on a strip under the bezel
  ctx.font = `700 9px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillText(label, W / 2 + 0.6, H + 14.6);
  ctx.fillStyle = 'rgba(214,204,172,0.5)';
  ctx.fillText(label, W / 2, H + 14);
  ctx.restore();
  return { w: W, h: H + 16 };
}

// ---------------- a hatch's rim ----------------
// where the hatch goes, stencilled round the top of its rim, with a painted chevron; on hover the rim catches
// the light (a brass edge brightening). The hatch itself is the button.
export function hatchRim(ctx, h, label, dir, hover = 0) {
  ctx.save();
  ctx.translate(h.x, h.y);
  if (hover > 0.01) {
    ctx.strokeStyle = `rgba(232,206,140,${(0.55 * hover).toFixed(3)})`;
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(240,210,140,0.8)';
    ctx.shadowBlur = 14 * hover;
    ctx.beginPath();
    ctx.arc(0, 0, h.r + 10, 0, TAU);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  const R = h.r + 26,
    size = Math.max(11, Math.min(15, h.r * 0.12));
  ctx.font = `${size}px ${STENCIL}`;
  ctx.fillStyle = `rgba(214,206,172,${(0.62 + 0.3 * hover).toFixed(3)})`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = [...label.toUpperCase()],
    gap = size * 0.25,
    widths = chars.map((c) => ctx.measureText(c).width + gap),
    total = widths.reduce((a, b) => a + b, 0) - gap;
  let a = -Math.PI / 2 - total / R / 2;
  for (let i = 0; i < chars.length; i++) {
    const aw = widths[i] / R,
      am = a + (widths[i] - gap) / R / 2;
    ctx.save();
    ctx.rotate(am);
    ctx.translate(R, 0);
    ctx.rotate(Math.PI / 2);
    ctx.fillText(chars[i], 0, 0);
    ctx.restore();
    a += aw;
  }
  // the chevron, at the end the hatch leads
  const ca = dir > 0 ? a + 0.12 : -Math.PI / 2 - total / R / 2 - 0.12;
  ctx.save();
  ctx.rotate(ca);
  ctx.translate(R, 0);
  ctx.rotate(Math.PI / 2 + (dir > 0 ? 0 : Math.PI));
  ctx.strokeStyle = ctx.fillStyle;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'square';
  ctx.beginPath();
  ctx.moveTo(-3, -size * 0.38);
  ctx.lineTo(size * 0.32, 0);
  ctx.lineTo(-3, size * 0.38);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// ---------------- paper ----------------
// a manila tag on string, printed and typed: the supplier's name, a form number, typed fields with dotted
// leaders, a rubber stamp across it in red. It sways a little.
export function paperTag(
  ctx,
  x,
  y,
  w,
  h,
  { title = 'BAYSIDE MARINE SUPPLY', form = 'WORK ORDER  No. 0417', fields = [], stamp = '', t = 0, seed = 1, from = null, big = '' } = {}
) {
  const sway = Math.sin(t * 0.9 + seed) * 0.03 + Math.sin(t * 2.3 + seed) * 0.006;
  if (from) {
    ctx.strokeStyle = 'rgba(196,182,140,0.9)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.quadraticCurveTo((from.x + x) / 2 + 4, (from.y + y) / 2 + 6, x + Math.sin(sway) * 14, y + 14);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway); // (9.7.0) only its swing on the string, no fixed tilt
  const tag = new Path2D();
  const cc = 18;
  tag.moveTo(-w / 2 + cc, 0);
  tag.lineTo(w / 2 - cc, 0);
  tag.lineTo(w / 2, cc);
  tag.lineTo(w / 2, h);
  tag.lineTo(-w / 2, h);
  tag.lineTo(-w / 2, cc);
  tag.closePath();
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#cdb98a';
  ctx.fill(tag);
  ctx.restore();
  const pg = ctx.createLinearGradient(0, 0, w * 0.2, h);
  pg.addColorStop(0, '#ddc99a');
  pg.addColorStop(1, '#bfa874');
  ctx.fillStyle = pg;
  ctx.fill(tag);
  ctx.save();
  ctx.clip(tag);
  // card grain, a fold, a damp edge
  const r = rng(seed * 977);
  ctx.fillStyle = 'rgba(80,56,20,0.07)';
  for (let i = 0; i < 260; i++) ctx.fillRect(-w / 2 + r() * w, r() * h, 1 + r() * 2.5, 1);
  ctx.strokeStyle = 'rgba(110,84,40,0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-w / 2, h * 0.64);
  ctx.lineTo(w / 2, h * 0.6);
  ctx.stroke();
  const st = ctx.createLinearGradient(0, h * 0.75, 0, h);
  st.addColorStop(0, 'rgba(90,64,24,0)');
  st.addColorStop(1, 'rgba(90,64,24,0.18)');
  ctx.fillStyle = st;
  ctx.fillRect(-w / 2, 0, w, h);
  // the printed form: a rule, the supplier, the form number
  const L = -w / 2 + 14,
    R = w / 2 - 14,
    ink = 'rgba(38,46,60,0.9)';
  ctx.fillStyle = ink;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  ctx.font = `700 9.5px ${MONO}`;
  ctx.fillText(title, 0, 38);
  ctx.fillStyle = 'rgba(38,46,60,0.75)';
  ctx.fillRect(L, 43, R - L, 1);
  ctx.font = `500 9px ${MONO}`;
  ctx.textAlign = 'left';
  ctx.fillText(form, L, 56);
  ctx.fillRect(L, 61, R - L, 0.8);
  // typed fields: a label in print, dotted leaders, the value in type (a little uneven, as a typewriter is)
  let fy = 78;
  for (const [label, val] of fields) {
    ctx.font = `500 8.5px ${MONO}`;
    ctx.fillStyle = 'rgba(38,46,60,0.7)';
    ctx.fillText(label, L, fy);
    const lw = ctx.measureText(label).width;
    ctx.font = `500 11px ${MONO}`;
    const vw = ctx.measureText(val).width;
    ctx.fillStyle = 'rgba(38,46,60,0.35)';
    for (let dx = L + lw + 4; dx < R - vw - 4; dx += 4) ctx.fillRect(dx, fy - 1, 1, 1);
    let cx = R - vw;
    for (const ch of val) {
      const rr = r();
      ctx.fillStyle = `rgba(20,18,16,${(0.78 + rr * 0.2).toFixed(3)})`;
      ctx.fillText(ch, cx, fy + (rr - 0.5) * 0.8);
      cx += ctx.measureText(ch).width;
    }
    fy += 18;
  }
  // (9.6.1) one figure typed large across the card's foot (a chamber's price), read at a glance
  if (big) {
    ctx.font = `500 25px ${MONO}`;
    ctx.textAlign = 'left';
    const bw = ctx.measureText(big).width;
    let bx = -bw / 2;
    for (const ch of big) {
      const rr = r();
      ctx.fillStyle = `rgba(20,18,16,${(0.8 + rr * 0.18).toFixed(3)})`;
      ctx.fillText(ch, bx, h - 16 + (rr - 0.5) * 1.2);
      bx += ctx.measureText(ch).width;
    }
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(90,64,24,0.5)';
  ctx.lineWidth = 1;
  ctx.stroke(tag);
  // the eyelet, a brass ring pressed into the card
  ctx.fillStyle = '#9c8450';
  ctx.beginPath();
  ctx.arc(0, 14, 7, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,200,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 14, 6, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.fillStyle = '#16140f';
  ctx.beginPath();
  ctx.arc(0, 14, 3.4, 0, TAU);
  ctx.fill();
  // the rubber stamp (7.3.3, owner): straight, no box round it; only the letters, pressed in red ink that took unevenly -
  // dense where the stamp bore down, thin and broken toward one end, a little bled into the paper fibres
  if (stamp) {
    ctx.save();
    ctx.translate(-w * 0.12, h - 24);
    const f = `19px ${STENCIL}`;
    ctx.font = f;
    const sw = Math.ceil(ctx.measureText(stamp).width) + 12,
      shh = 30;
    const sc = document.createElement('canvas');
    sc.width = sw;
    sc.height = shh;
    const k = sc.getContext('2d');
    k.font = f;
    k.textAlign = 'center';
    k.textBaseline = 'middle';
    k.shadowColor = 'rgba(150,30,22,0.45)';
    k.shadowBlur = 1.2;
    k.fillStyle = 'rgb(160,32,24)';
    k.fillText(stamp, sw / 2, shh / 2 + 1); // the ink, slightly bled
    k.shadowBlur = 0;
    const rs = rng(seed * 31 + 7);
    k.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 220; i++) {
      const x = rs() * sw,
        bias = x / sw;
      k.globalAlpha = (0.2 + rs() * 0.6) * (0.4 + bias * 0.9);
      k.fillRect(x, rs() * shh, 0.8 + rs() * 1.8, 0.6 + rs() * 1.2);
    } // dropouts, more toward the light end
    const press = k.createLinearGradient(0, 0, sw, shh * 0.4);
    press.addColorStop(0, 'rgba(0,0,0,0)');
    press.addColorStop(0.55, 'rgba(0,0,0,0.08)');
    press.addColorStop(1, 'rgba(0,0,0,0.6)');
    k.globalAlpha = 1;
    k.fillStyle = press;
    k.fillRect(0, 0, sw, shh); // it bore down harder on one side
    ctx.globalAlpha = 0.86;
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(sc, -sw / 2, -shh / 2);
    ctx.restore();
  }
  ctx.restore();
}

// ---------------- an empty bay ----------------
// where equipment will go: the bulkhead there cleaner (no grime or rust collected where it is kept clear), a
// grime line round the edge of it
export function cleanPatch(ctx, x, y, w, h) {
  ctx.save();
  ctx.filter = 'blur(10px)';
  ctx.fillStyle = 'rgba(200,210,205,0.07)';
  ctx.fillRect(x, y, w, h);
  ctx.filter = 'blur(3px)';
  ctx.strokeStyle = 'rgba(14,10,6,0.3)';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
  ctx.filter = 'none';
  ctx.restore();
}
// a capped flange at the end of a drop from the pipe run: a blank bolted over the end, a red blanking tag
export function cappedFlange(ctx, x, top, y) {
  ctx.save();
  ctx.fillStyle = '#4b5355';
  ctx.fillRect(x - 4, top, 8, y - top);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(x - 3, top, 2, y - top);
  ctx.fillStyle = '#606a6c';
  ctx.fillRect(x - 8, top - 8, 16, 16);
  // the flange and the blank
  const fg = ctx.createLinearGradient(x - 18, 0, x + 18, 0);
  fg.addColorStop(0, '#3e4547');
  fg.addColorStop(0.4, '#7a8487');
  fg.addColorStop(1, '#2c3233');
  ctx.fillStyle = fg;
  ctx.fillRect(x - 18, y, 36, 7);
  ctx.fillStyle = '#8a3324';
  ctx.fillRect(x - 18, y + 7, 36, 5); // the blank, painted red
  ctx.fillStyle = '#c4c9c6';
  for (const bx of [-13, -4.5, 4.5, 13]) {
    ctx.beginPath();
    ctx.arc(x + bx, y + 9.5, 1.6, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  return { x, y: y + 12 };
}
// a length of hose, coiled and hung on a wall hook
export function hoseCoil(ctx, x, y, R = 30) {
  ctx.save();
  // a steel bracket bolted to the wall, its arm curled up
  ctx.fillStyle = '#3a4142';
  ctx.fillRect(x - 9, y - R - 20, 18, 14);
  ctx.fillStyle = '#8a9294';
  for (const bx of [-5, 5]) {
    ctx.beginPath();
    ctx.arc(x + bx, y - R - 13, 1.6, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = '#4b5355';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y - R - 8);
  ctx.lineTo(x, y - R + 4);
  ctx.quadraticCurveTo(x, y - R + 12, x + 8, y - R + 8);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const dy = i * 3,
      rx = R * (1 - i * 0.04),
      ry = R * 0.86;
    ctx.strokeStyle = '#0e1010';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.ellipse(x + i * 1.5, y + dy, rx, ry, 0.08, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = i % 2 ? '#2a2d2e' : '#353a3c';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.ellipse(x + i * 1.5, y + dy, rx, ry, 0.08, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x + i * 1.5, y + dy - 2, rx, ry, 0.08, Math.PI * 1.1, Math.PI * 1.7);
    ctx.stroke();
  }
  // its brass coupling hanging down
  ctx.strokeStyle = '#2a2d2e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + R * 0.7, y + R * 0.5);
  ctx.quadraticCurveTo(x + R * 0.9, y + R * 1.3, x + R * 0.6, y + R * 1.6);
  ctx.stroke();
  ctx.fillStyle = '#a88e52';
  ctx.fillRect(x + R * 0.6 - 5, y + R * 1.6, 10, 9);
  ctx.restore();
}
// hazard tape on the deck: worn yellow and black stripes marking out a footprint
export function hazardTape(ctx, x0, x1, y, h = 9) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y, x1 - x0, h);
  ctx.clip();
  ctx.fillStyle = 'rgba(196,160,40,0.75)';
  ctx.fillRect(x0, y, x1 - x0, h);
  ctx.fillStyle = 'rgba(18,16,12,0.85)';
  for (let sx = x0 - h; sx < x1 + h; sx += 18) {
    ctx.beginPath();
    ctx.moveTo(sx, y + h);
    ctx.lineTo(sx + 9, y + h);
    ctx.lineTo(sx + 9 + h, y);
    ctx.lineTo(sx + h, y);
    ctx.closePath();
    ctx.fill();
  }
  // scuffed where boots go
  const r = rng(Math.round(x0 * 7 + x1));
  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < (x1 - x0) / 5; i++) {
    ctx.fillStyle = `rgba(30,30,28,${(0.2 + r() * 0.4).toFixed(3)})`;
    ctx.fillRect(x0 + r() * (x1 - x0), y + r() * h, 2 + r() * 8, 1 + r() * 2);
  }
  ctx.restore();
}

// ---------------- brass you operate ----------------
// a toggle switch on a small steel plate: up for the first label, down for the second; a pilot lamp
export function toggleSwitch(ctx, x, y, up, { top = 'DAY', bottom = 'DIM', title = 'TANK LIGHT', hover = 0, lamp = '#d9b27a' } = {}) {
  const W = 62,
    H = 112;
  ctx.save();
  ctx.translate(x, y);
  // the plate: painted steel, screwed to the bulkhead
  ctx.fillStyle = '#121414';
  ctx.beginPath();
  ctx.roundRect(-1, 1, W + 2, H + 2, 4);
  ctx.fill();
  const pg = ctx.createLinearGradient(0, 0, 0, H);
  pg.addColorStop(0, '#4d4a45');
  pg.addColorStop(1, '#33312d');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.roundRect(0, 0, W, H, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,240,0.1)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(0.5, 0.5, W - 1, H - 1, 4);
  ctx.stroke();
  for (const [sx, sy] of [
    [6, 6],
    [W - 6, 6],
    [6, H - 6],
    [W - 6, H - 6]
  ]) {
    ctx.fillStyle = '#8a8f88';
    ctx.beginPath();
    ctx.arc(sx, sy, 2.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#2c2a27';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(sx - 1.5, sy);
    ctx.lineTo(sx + 1.5, sy);
    ctx.stroke();
  }
  // dymo tape title
  ctx.fillStyle = '#121312';
  ctx.fillRect(6, 10, W - 12, 13);
  ctx.font = `700 7.5px ${MONO}`;
  ctx.fillStyle = '#f2f2ea';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, W / 2, 17);
  // the two positions, engraved
  ctx.font = `10px ${STENCIL}`;
  ctx.fillStyle = up ? 'rgba(240,230,200,0.95)' : 'rgba(214,206,172,0.45)';
  ctx.fillText(top, W / 2, 34);
  ctx.fillStyle = !up ? 'rgba(240,230,200,0.95)' : 'rgba(214,206,172,0.45)';
  ctx.fillText(bottom, W / 2, 96);
  // the boss and the lever
  const cx = W / 2,
    cy = 65;
  const bg = ctx.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, 12);
  bg.addColorStop(0, '#e2d2a0');
  bg.addColorStop(1, '#6e5a30');
  ctx.fillStyle = '#141210';
  ctx.beginPath();
  ctx.arc(cx, cy + 1, 12, 0, TAU);
  ctx.fill();
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, 11, 0, TAU);
  ctx.fill();
  const tip = up ? -20 : 20;
  ctx.strokeStyle = '#262422';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy + tip);
  ctx.stroke();
  ctx.strokeStyle = hover > 0.01 ? '#f0e0b0' : '#d8c896';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy + tip);
  ctx.stroke();
  ctx.fillStyle = '#efe2b8';
  ctx.beginPath();
  ctx.arc(cx, cy + tip, 4.5, 0, TAU);
  ctx.fill();
  // the pilot lamp
  ctx.fillStyle = '#0c0d0c';
  ctx.beginPath();
  ctx.arc(W - 11, 34, 4.2, 0, TAU);
  ctx.fill();
  const lg = ctx.createRadialGradient(W - 11, 34, 0, W - 11, 34, 9);
  lg.addColorStop(0, lamp);
  lg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(W - 11, 34, 9, 0, TAU);
  ctx.fill();
  ctx.fillStyle = lamp;
  ctx.beginPath();
  ctx.arc(W - 11, 34, 2.6, 0, TAU);
  ctx.fill();
  if (hover > 0.01) {
    ctx.strokeStyle = `rgba(232,206,140,${(0.5 * hover).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-3, -3, W + 6, H + 6, 6);
    ctx.stroke();
  }
  ctx.restore();
  return { x, y, w: W, h: H };
}
// a small stamped brass tag on a ring: how full the bag is
export function brassTag(ctx, x, y, text, rot = 0) {
  // (9.7.0) hangs straight: no fixed tilt
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#8e887f';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, 3.5, 0, TAU);
  ctx.stroke();
  ctx.rotate(rot);
  ctx.translate(0, 4);
  ctx.font = `700 11px ${MONO}`;
  const w = Math.max(30, ctx.measureText(text).width + 14),
    h = 18;
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#e6dec4');
  bg.addColorStop(0.6, '#d6cdb0');
  bg.addColorStop(1, '#b6ac8e'); // (olive) the cream deck paint, not brass
  ctx.fillStyle = '#2a2008';
  ctx.beginPath();
  ctx.roundRect(-w / 2 - 1, -1, w + 2, h + 2, 4);
  ctx.fill();
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(-w / 2, 0, w, h, 3.5);
  ctx.fill();
  ctx.fillStyle = '#171615';
  ctx.beginPath();
  ctx.arc(-w / 2 + 5, h / 2, 1.8, 0, TAU);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#252421';
  ctx.fillText(text, 3, h / 2 + 0.6);
  ctx.restore();
}
export { ease, lerp };

// ---------------- prompts ----------------
// (3.6.0) "F  Out on deck", "Hold F  Plant a coral", "Space  Atlantic herring", or several joined by " · ":
// each part as { hold, key, label }; a part with no key is plain words
const KEYS = /^(?:(Hold|Tap)\s+)?(Space|Shift|Enter|Esc|Tab|F\d{1,2}|[A-Z0-9])\s{2,}(.*)$/;
export function parsePrompt(text) {
  return String(text)
    .split(/\s+·\s+/)
    .map((part) => {
      const m = part.trim().match(KEYS);
      return m ? { hold: m[1] || '', key: m[2], label: m[3] } : { hold: '', key: '', label: part.trim() };
    });
}
// a key-cap, brass, the key engraved on its top: at (x, y) its top-left, size s; returns its width
export function keyCap(ctx, x, y, key, s = 1) {
  // (olive) a key in the Margaret's cream deck paint, a dark letter: the same "press me" as every button
  // (docs/ART_DIRECTION.md); the letter centred by measuring it, not by the line box
  const h = 26 * s,
    w = key.length > 1 ? Math.max(h * 1.9, (key.length * 8 + 18) * s) : h,
    d = 3 * s,
    r = 4 * s;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.roundRect(x, y + d, w, h, r);
  ctx.fill(); // its side, in shadow
  ctx.fillStyle = '#d8d0b6';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill(); // the painted face
  ctx.fillStyle = 'rgba(255,252,236,0.35)';
  ctx.fillRect(x + r, y + 1, w - 2 * r, 1.2 * s); // light on the top edge
  ctx.fillStyle = 'rgba(58,56,52,0.18)';
  ctx.fillRect(x + 2 * s, y + h - 4 * s, w - 4 * s, 2 * s); // grime low on the face
  ctx.strokeStyle = 'rgba(20,18,12,0.85)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 0.5, y + 0.5, w - 1, h + d - 1, r);
  ctx.stroke();
  const word = key.length > 1 ? key.charAt(0).toUpperCase() + key.slice(1).toLowerCase() : key;
  ctx.font = `700 ${(key.length > 1 ? 12 : 14.5) * s}px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText(word);
  ctx.fillStyle = '#252421';
  ctx.fillText(word, x + w / 2, y + h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  ctx.restore();
  return w;
}
// a whole prompt, centred on cx at y: key-caps and upright words, a soft shadow pooled behind (no box)
// (4.0.0) the soft pool of shade behind a prompt: one fixed size whatever the words, wide and diffuse
export function promptShade(ctx, cx, y, s = 1, a = 1) {
  if (a <= 0.01) return;
  const R = 300 * s,
    sh = ctx.createRadialGradient(cx, y, 0, cx, y, R);
  sh.addColorStop(0, `rgba(4,8,10,${(0.42 * a).toFixed(3)})`);
  sh.addColorStop(0.45, `rgba(4,8,10,${(0.24 * a).toFixed(3)})`);
  sh.addColorStop(0.8, `rgba(4,8,10,${(0.07 * a).toFixed(3)})`);
  sh.addColorStop(1, 'rgba(4,8,10,0)');
  ctx.save();
  ctx.translate(cx, y);
  ctx.scale(1, 0.2);
  ctx.translate(-cx, -y);
  ctx.fillStyle = sh;
  ctx.fillRect(cx - R, y - R, R * 2, R * 2);
  ctx.restore();
}
// (4.27) the face for everything laid over the game (prompts, the instruments' words, labels): a sturdy semi-condensed
// sans that reads at a glance on a small screen
export const HUDF = '"Alegreya SC", "Arial Narrow", system-ui, sans-serif';
const holdWord = (h) => h.trim().charAt(0).toUpperCase() + h.trim().slice(1).toLowerCase();
export function drawPrompt(ctx, text, cx, y, s = 1, { col = '#ece6d2', size = 19, shade = true, icon = null, named = null } = {}) {
  const parts = parsePrompt(text),
    gapK = 9 * s,
    gapP = 44 * s,
    fs = size * s; // (4.26) a wide gap between choices, no dot
  ctx.save();
  ctx.textBaseline = 'middle';
  const measure = (p) => {
    let w = 0;
    if (p.hold) {
      ctx.font = `700 ${fs}px ${HUDF}`;
      w += ctx.measureText(holdWord(p.hold)).width + 8 * s;
    }
    if (p.key) {
      const kw = p.key.length > 1 ? Math.max(26 * s * 1.9, (p.key.length * 8 + 18) * s) : 26 * s;
      w += kw + gapK;
    }
    ctx.font = `700 ${fs}px ${HUDF}`;
    w += ctx.measureText(p.label).width;
    return w;
  };
  const IW = icon ? fs * 1.15 + 8 * s : 0; // (4.0.6) a small mark after the name: in reach of the net (or slurp gun)
  const ws = parts.map(measure),
    total = ws.reduce((a, b) => a + b, 0) + gapP * (parts.length - 1) + IW;
  if (shade) promptShade(ctx, cx, y, s);
  let x = cx - total / 2;
  parts.forEach((p, i) => {
    if (p.hold) {
      ctx.font = `700 ${fs}px ${HUDF}`;
      ctx.textAlign = 'left';
      ctx.fillStyle = col;
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 6 * s;
      ctx.fillText(holdWord(p.hold), x, y + 1 * s);
      ctx.shadowBlur = 0;
      x += ctx.measureText(holdWord(p.hold)).width + 8 * s;
    }
    if (p.key) {
      x += keyCap(ctx, x, y - 15 * s, p.key, s) + gapK;
    }
    ctx.font = `700 ${fs}px ${HUDF}`;
    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 6 * s;
    ctx.shadowOffsetY = 1;
    // (4.12.0) an animal's name in its rarity's colour; a legend's in italic gold with a soft glow
    const nm = named && named.text === p.label && !p.key ? named : null;
    if (nm && nm.legend) {
      ctx.font = `500 ${fs}px "Alegreya SC", "Arial Narrow", sans-serif`;
      ctx.shadowColor = 'rgba(242,184,74,0.75)';
      ctx.shadowBlur = 14 * s;
      ctx.shadowOffsetY = 0;
      ctx.fillStyle = nm.col || '#f2c868';
      ctx.fillText(p.label, x, y + 1 * s);
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 6 * s;
    }
    ctx.fillStyle = nm && nm.col ? nm.col : col;
    ctx.fillText(p.label, x, y + 1 * s);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    x += ctx.measureText(p.label).width + gapP;
  });
  if (icon) reachMark(ctx, x - gapP + 10 * s + fs * 0.55, y, fs * 0.68, col, icon);
  ctx.restore();
}
// (4.0.6) the little mark beside a name that says it can be caught from here: a hoop net, or the slurp gun's nozzle
function reachMark(ctx, x, y, r, col, kind) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = col;
  ctx.fillStyle = col;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 4;
  if (kind === 'slurp') {
    ctx.lineWidth = Math.max(1.2, r * 0.16);
    ctx.beginPath();
    ctx.roundRect(-r * 0.9, -r * 0.3, r * 1.3, r * 0.6, r * 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(r * 0.4, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.4, r * 0.3);
    ctx.lineTo(-r * 0.5, r * 0.9);
    ctx.stroke();
  } else {
    // a hoop on a short handle, its bag of mesh hanging below
    ctx.lineWidth = Math.max(1.2, r * 0.16);
    ctx.beginPath();
    ctx.moveTo(-r * 1.0, r * 0.75);
    ctx.lineTo(-r * 0.35, r * 0.1);
    ctx.stroke(); // the handle
    ctx.beginPath();
    ctx.ellipse(r * 0.2, -r * 0.25, r * 0.6, r * 0.45, -0.5, 0, Math.PI * 2);
    ctx.stroke(); // the hoop
    ctx.lineWidth = Math.max(0.7, r * 0.08);
    ctx.globalAlpha *= 0.75;
    ctx.beginPath();
    ctx.moveTo(-r * 0.25, 0);
    ctx.quadraticCurveTo(r * 0.1, r * 0.95, r * 0.55, r * 0.05);
    ctx.stroke(); // the mesh
    ctx.beginPath();
    ctx.moveTo(r * 0.05, -r * 0.1);
    ctx.lineTo(r * 0.2, r * 0.6);
    ctx.moveTo(r * 0.4, -r * 0.35);
    ctx.lineTo(r * 0.38, r * 0.35);
    ctx.stroke();
  }
  ctx.restore();
}
// the same, as HTML (for the rooms drawn in HTML, such as the cabin): the words only (7.2.4: no key caps on a phone)
export function promptHtml(text) {
  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  return parsePrompt(text)
    .map((p) => `<span class="pr-part"><span class="pr-label">${esc(p.label)}</span></span>`)
    .join('<i class="pr-sep"></i>');
}

// ---------------- (claude-polish) the instruments in the corner of the screen ----------------
// The same materials as the sub's rooms: a name on dymo tape (black, the letters pressed up white), a level as a
// glass tube in a brass rim with its quarter ticks, the sonar's glass in a brass bezel.
// (olive) painted parts for the HUD: the same plates as the menus (tools/olive_kit.py), nine-sliced at their 2x size
const OLIVE = {};
function oliveImg(n) {
  let im = OLIVE[n];
  if (!im) {
    im = OLIVE[n] = new Image();
    im.src = `assets/ui/deep/${n}.png`; /* (9.2.0) the deep kit */
  }
  return im.complete && im.naturalWidth ? im : null;
}
export function oliveNine(ctx, name, x, y, w, h, slice, dest) {
  const im = oliveImg(name);
  if (!im) return false;
  const W = im.naturalWidth,
    H = im.naturalHeight,
    c = Math.min(dest, w / 2, h / 2);
  const xs = [0, slice, W - slice, W],
    ys = [0, slice, H - slice, H],
    dx = [x, x + c, x + w - c, x + w],
    dy = [y, y + c, y + h - c, y + h];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const sw = xs[j + 1] - xs[j],
        sh = ys[i + 1] - ys[i],
        dw = dx[j + 1] - dx[j],
        dh = dy[i + 1] - dy[i];
      if (sw > 0 && sh > 0 && dw > 0.5 && dh > 0.5) ctx.drawImage(im, xs[j], ys[i], sw, sh, dx[j], dy[i], dw, dh);
    }
  return true;
}
// a name on the HUD: a small painted olive plate, the name in cream small capitals (it was black label tape).
// tape: a colour hint kept from the old call sites; a red one means trouble (no air, no net), and the plate is then
// painted dark red. Returns the plate's width; y < -900 only measures.
export function dymo(ctx, text, xr, y, s = 1, { tape = '#1c1d1b', align = 'right' } = {}) {
  ctx.save();
  const word = String(text).toUpperCase(),
    fs = 12.5 * s;
  ctx.font = `700 ${fs}px ${HUDF}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${0.8 * s}px`;
  const tw = ctx.measureText(word).width,
    h = 20 * s,
    w = tw + 16 * s,
    top = y + 6 * s - h / 2; // (centred where the 12 px tape was)
  if (y < -900) {
    ctx.restore();
    return w;
  }
  const x = align === 'right' ? xr - w : xr;
  const bad = /^#[4-8][0-9a-f]1/i.test(tape) || tape === '#4a1810' || tape === '#8a1a10' || tape === '#4a0c08';
  if (!oliveNine(ctx, 'btn-olive', x, top - 2 * s, w, h + 4 * s, 28, 8 * s)) {
    ctx.fillStyle = '#54514b';
    ctx.beginPath();
    ctx.roundRect(x, top, w, h, 3 * s);
    ctx.fill();
  }
  if (bad) {
    ctx.fillStyle = 'rgba(150,30,18,0.65)';
    ctx.beginPath();
    ctx.roundRect(x + 4 * s, top + 2 * s, w - 8 * s, h - 4 * s, 2 * s);
    ctx.fill();
  }
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  const m = ctx.measureText(word),
    cy = top + h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillText(word, x + w / 2, cy + 1 * s);
  ctx.fillStyle = '#e6dec4';
  ctx.fillText(word, x + w / 2, cy);
  ctx.restore();
  return w;
}
// (9.2.1, the owner's approved mock-up, docs/V9_RECORD.md section 6) the radar's rim: a wide band of dark warm-grey worn
// metal, its outer edge a touch lighter, bone ticks round it every 15 degrees (the four quarters long, crossing the band
// into the glass), four small dark screws on the diagonals. It takes the place the old ring stood in (outer edge
// R + 3.2 px), so the radar's size on screen is unchanged. Made once per size and kept.
const RIMS = new Map();
export function radarRim(ctx, cx, cy, R, s = 1) {
  const key = Math.round(R * 4) + ':' + Math.round(s * 100);
  let c = RIMS.get(key);
  if (!c) {
    const Ro = R + 3.2 * s,
      Ri = Ro - Math.max(5 * s, R * 0.13),
      P = Math.ceil(Ro + 6 * s),
      D = 2;
    c = document.createElement('canvas');
    c.width = c.height = P * 2 * D;
    const x = c.getContext('2d');
    x.scale(D, D);
    x.translate(P, P);
    let sd = 11;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const ring = () => {
      x.beginPath();
      x.arc(0, 0, Ro, 0, TAU);
      x.arc(0, 0, Ri, 0, TAU, true);
    };
    x.save();
    x.shadowColor = 'rgba(0,0,0,0.55)';
    x.shadowBlur = 4 * s;
    x.shadowOffsetY = 1 * s;
    ring();
    x.fillStyle = '#3a3834';
    x.fill();
    x.restore(); /* (9.13.7) a shade darker */
    x.save();
    ring();
    x.clip();
    for (let i = 0; i < 70; i++) {
      const a = rnd() * TAU,
        r = Ri + rnd() * (Ro - Ri);
      x.fillStyle = rnd() < 0.5 ? `rgba(14,13,11,${(0.12 + rnd() * 0.18).toFixed(2)})` : `rgba(214,206,188,${(0.04 + rnd() * 0.07).toFixed(2)})`;
      x.fillRect(Math.cos(a) * r, Math.sin(a) * r, 0.6 + rnd() * 1.1, 0.5 + rnd() * 0.7);
    } // wear
    x.restore();
    x.lineWidth = 1.1 * s;
    x.strokeStyle = 'rgba(112,108,100,0.6)';
    x.beginPath();
    x.arc(0, 0, Ro - 0.6 * s, 0, TAU);
    x.stroke(); /* (9.13.7) darker */ // the lighter outer edge
    x.lineWidth = 0.8;
    x.strokeStyle = 'rgba(8,8,7,0.9)';
    x.beginPath();
    x.arc(0, 0, Ro, 0, TAU);
    x.stroke();
    x.beginPath();
    x.arc(0, 0, Ri, 0, TAU);
    x.stroke();
    x.lineCap = 'butt';
    for (let i = 0; i < 24; i++) {
      if (i % 6 === 3) continue; // every 15 degrees; the screws sit on the diagonals
      const a = (i / 24) * TAU,
        q = i % 6 === 0,
        ca = Math.cos(a),
        sa = Math.sin(a),
        r0 = q ? Ri - 2.4 * s : Ri + (Ro - Ri) * 0.18,
        r1 = Ro - (q ? 0.9 : 1.4) * s;
      x.strokeStyle = q ? 'rgba(196,188,172,0.62)' : 'rgba(180,172,156,0.42)';
      /* (9.13.7, owner: the rim was "a bit too bright... popping out") a greyer bone at about half strength, the quarters a little stronger */ x.lineWidth =
        (q ? 1.7 : 1.4) * s;
      x.beginPath();
      x.moveTo(ca * r0, sa * r0);
      x.lineTo(ca * r1, sa * r1);
      x.stroke();
    }
    for (const a of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
      const sx = (Math.cos(a) * (Ri + Ro)) / 2,
        sy = (Math.sin(a) * (Ri + Ro)) / 2,
        sr = 1.9 * s;
      x.fillStyle = 'rgba(10,9,8,0.95)';
      x.beginPath();
      x.arc(sx, sy, sr, 0, TAU);
      x.fill();
      x.strokeStyle = 'rgba(150,144,132,0.4)';
      x.lineWidth = 0.6 * s;
      x.beginPath();
      x.arc(sx, sy, sr, Math.PI * 0.1, Math.PI * 0.9);
      x.stroke();
    }
    c.P = P;
    RIMS.set(key, c);
    if (RIMS.size > 12) RIMS.delete(RIMS.keys().next().value);
  }
  ctx.drawImage(c, cx - c.P, cy - c.P, c.P * 2, c.P * 2);
}
export function brassBezel(ctx, cx, cy, R, s = 1) {
  ctx.save();
  const w = 3.2 * s,
    g = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  g.addColorStop(0, '#89847b');
  g.addColorStop(0.5, '#54514b');
  g.addColorStop(1, '#2b2a27'); // (olive) painted steel, as the panels (no brass)
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 5 * s;
  ctx.strokeStyle = g;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.arc(cx, cy, R + w / 2, 0, TAU);
  ctx.stroke();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(230,236,210,0.22)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(cx, cy, R + w - 0.6, Math.PI * 1.1, Math.PI * 1.6);
  ctx.stroke();
  for (const a of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
    // four screws in the bezel
    const sx = cx + Math.cos(a) * (R + w / 2),
      sy = cy + Math.sin(a) * (R + w / 2);
    ctx.fillStyle = '#2f2e2a';
    ctx.beginPath();
    ctx.arc(sx, sy, 1.5 * s, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(15,15,13,0.9)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(sx - 1 * s, sy - 0.6 * s);
    ctx.lineTo(sx + 1 * s, sy + 0.6 * s);
    ctx.stroke();
  }
  ctx.restore();
}
