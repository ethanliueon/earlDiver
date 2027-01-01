// (10.1.0, owner: "yes on moving tier clip"; the clip is docs/v9_record/clip_tier_effects.mp4, tools/tier_clip.cjs)
// The tiers' moving finish, on the one large picture of a thing (the bag's item card, the shop's chosen thing, the Old
// One's card); the small slots stay still. Every effect is read from the item's own pixels, so it follows its shape:
//  - Unique: an oily sheen crossing it now and then, only on it, and a few faint motes close round it;
//  - Exotic: pinpricks of cornflower on its edges, one at a time (the clip's lit signs wait: only the legendaries have
//    signs cut into them, tier_fx.js LEG_MARKS);
//  - Legendary: light running up the strokes of its signs, light leaking from its own seams (its darkest thin lines)
//    with a slow wave passing, slivers rising off its upper edge, pinpricks on its edges; all sky blue.
// A see-through canvas laid over the picture and blended as light (screen), so nothing darkens and the picture itself
// is untouched. Nothing here runs unless such a picture is on screen.
import { LEG_MARKS } from './tier_fx.js';
import { EXO_MARKS } from './exo_marks.js';
import { HG } from './hiero.js';
import { glint } from './scrolls.js';

const LIVE = new Map(); // a picture's data URL -> { tier, id }
export function liveNote(url, tier, id) {
  if (url && tier) LIVE.set(url, { tier, id });
}
export const isLive = (img) => !!img && LIVE.has(img.src) && img.matches(SEL); /* legendfx.js leaves such a picture to this file */
const SEL = /* the large pictures */ '#inventory .kc-card .ip-col > img, #catalog .sp-pic img, .oc-top > img';
const PREP = new Map(); // url -> the masks and points read from the picture
const mk = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

function prep(url, img, info) {
  if (PREP.has(url)) return PREP.get(url);
  const W = img.naturalWidth,
    H = img.naturalHeight;
  if (!W || !H) return null;
  const src = mk(W, H),
    sx = src.getContext('2d', { willReadFrequently: true });
  sx.drawImage(img, 0, 0);
  let d;
  try {
    d = sx.getImageData(0, 0, W, H).data;
  } catch (e) {
    return null;
  }
  // the item alone: its aura (a soft light round it) is under about half strength, the item itself solid
  const mask = mk(W, H),
    mx = mask.getContext('2d'),
    md = mx.createImageData(W, H),
    A = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const a = d[i * 4 + 3],
      k = a >= 232 ? 255 : a <= 190 ? 0 : (a - 190) * 6;
    A[i] = k;
    md.data[i * 4] = md.data[i * 4 + 1] = md.data[i * 4 + 2] = 255;
    md.data[i * 4 + 3] = k;
  }
  mx.putImageData(md, 0, 0);
  const at = (x, y) => A[y * W + x],
    edge = [],
    top = [];
  for (let y = 3; y < H - 3; y += 2)
    for (let x = 3; x < W - 3; x += 2)
      if (at(x, y) > 200 && (at(x - 3, y) < 40 || at(x + 3, y) < 40 || at(x, y - 3) < 40 || at(x, y + 3) < 40)) edge.push([x, y]);
  for (let x = 4; x < W - 4; x += 3)
    for (let y = 2; y < H - 2; y++)
      if (at(x, y) > 200) {
        top.push([x, y]);
        break;
      }
  const P = { W, H, mask, edge, top, scratch: mk(W, H), marks: [], seam: null };
  if (info.tier === 'legendary') {
    // the seams: thin lines darker than the ground round them, well inside the item
    const seam = mk(W, H),
      cx = seam.getContext('2d'),
      out = cx.createImageData(W, H),
      L = (i) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11,
      r = Math.max(3, Math.round(W / 48));
    for (let y = r + 1; y < H - r - 1; y++)
      for (let x = r + 1; x < W - r - 1; x++) {
        const p = y * W + x;
        if (A[p] < 250 || A[p - r] < 250 || A[p + r] < 250 || A[p - r * W] < 250 || A[p + r * W] < 250) continue;
        const i = p * 4,
          m = (L(i - r * 4) + L(i + r * 4) + L(i - W * r * 4) + L(i + W * r * 4)) / 4,
          k = Math.max(0, Math.min(1, (m - L(i) - 6) / 22));
        out.data[i] = out.data[i + 1] = out.data[i + 2] = 255;
        out.data[i + 3] = k * 255;
      }
    cx.putImageData(out, 0, 0);
    P.seam = seam;
    P.seamLit = mk(W, H);
  }
  // (10.19.0) the signs' own pictures, a legendary's and an exotic's
  {
    for (const m of LEG_MARKS[info.id] || EXO_MARKS[info.id] || []) {
      if (!HG[m.n]) continue;
      const fs = Math.max(8, m.s * H),
        G = mk(W, H),
        g = G.getContext('2d');
      g.translate(m.x * W, m.y * H);
      g.rotate(m.r || 0);
      g.font = `${fs}px Hiero`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = g.strokeStyle = info.tier === 'legendary' ? 'rgb(150,212,240)' : 'rgb(140,164,250)';
      g.lineWidth = Math.max(0.8, fs * 0.04);
      g.lineJoin = 'round';
      g.fillText(HG[m.n], 0, 0);
      g.strokeText(HG[m.n], 0, 0);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(mask, 0, 0);
      P.marks.push({ G, cx: m.x * W, cy: m.y * H, fs });
    }
  }
  PREP.set(url, P);
  if (PREP.size > 24) PREP.delete(PREP.keys().next().value);
  return P;
}

function drift(x, P, t, n, reach, col, strength) {
  const { W, H, edge } = P;
  if (!edge.length) return;
  const u = H / 240,
    ox = P.ox || 0,
    oy = P.oy || 0;
  x.save();
  x.globalCompositeOperation = 'lighter';
  for (let j = 0; j < n; j++) {
    const h1 = Math.abs(Math.sin(j * 12.9898 + 4.1) * 43758.5453) % 1,
      h2 = Math.abs(Math.sin(j * 78.233 + 1.7) * 12543.853) % 1,
      h3 = Math.abs(Math.sin(j * 39.425 + 9.2) * 9631.117) % 1;
    const per = 5 + 6 * h1,
      c = t / per + h2,
      ph = c % 1,
      turn = Math.floor(c),
      e = edge[(j * 131 + turn * 57) % edge.length];
    const up = h3 < (reach >= 1 ? 0.5 : 0.72),
      ang = up ? -Math.PI / 2 + (h1 - 0.5) * 2.1 : h2 * Math.PI * 2,
      k = ph * ph * (3 - 2 * ph) * 0.35 + ph * 0.65; /* most rise, some wander any way */
    const px = e[0] + Math.cos(ang) * k * reach * (W * 0.5 + ox) + Math.sin(t * (0.5 + h1) + j) * 5 * u * ph,
      py = e[1] + Math.sin(ang) * k * reach * (H * 0.62 + oy) - ph * 8 * u;
    if (px < 3 - ox || px > W + ox - 3 || py < 3 - oy || py > H + oy - 3) continue;
    const a = Math.pow(Math.sin(Math.PI * ph), 0.7) * strength * (0.3 + 0.7 * h2) * (0.82 + 0.18 * Math.sin(t * 3.1 + j * 2.3));
    if (j % 3 === 0)
      glint(x, px, py, (6.5 + 5 * h1) * u, Math.min(1, a * 1.15), ang + 0.2 * Math.sin(t + j), col); // a sliver, turned the way it goes
    else glint(x, px, py, (3.4 + 2.6 * h3) * u, Math.min(1, a * 1.25), h1 * 3, col);
  } // a pinprick
  x.restore();
}
function paint(x, P, tier, t) {
  const { W, H, scratch } = P,
    s = scratch.getContext('2d'),
    u = H / 240; /* sizes were set on the clip's 279 px picture */
  if (tier === 'unique') {
    // the sheen: a band of shifting colour crossing it, then a rest
    const q = ((t * 0.22) % 1) * 2.4 - 0.5;
    if (q > 1.5) {
      drift(x, P, t, 6, 0.32, [206, 190, 226], 0.55);
      return;
    }
    const g = s.createLinearGradient(W * (q - 0.3), 0, W * (q + 0.3), H);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.35, 'rgba(150,110,190,0.3)');
    g.addColorStop(0.5, 'rgba(110,170,150,0.34)');
    g.addColorStop(0.65, 'rgba(120,140,210,0.3)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    s.globalCompositeOperation = 'source-over';
    s.clearRect(0, 0, W, H);
    s.fillStyle = g;
    s.fillRect(0, 0, W, H);
    s.globalCompositeOperation = 'destination-in';
    s.drawImage(P.mask, 0, 0);
    x.drawImage(scratch, 0, 0);
    drift(x, P, t, 6, 0.32, [206, 190, 226], 0.55);
    return;
  }
  const leg = tier === 'legendary',
    col = leg ? [196, 232, 248] : [180, 196, 240];
  if (!leg)
    for (const m of P.marks) {
      // (10.19.0) an exotic's one sign: its light comes up and goes, slowly, never running as a legendary's does
      const k = 0.5 + 0.5 * Math.sin(t * 0.9 + m.cx * 0.05);
      x.globalAlpha = 0.16 + 0.5 * k * k;
      x.drawImage(m.G, 0, 0);
      x.globalAlpha = 1;
    }
  if (leg) {
    for (const [mi, m] of P.marks.entries()) {
      // light running up each sign's strokes, over and over, each on its own beat
      const ph = ((t * 0.5 + mi * 0.5) % 1.8) - 0.2;
      if (ph > 1.25) continue;
      const sw = s.createLinearGradient(m.cx, m.cy + m.fs * 0.6, m.cx, m.cy - m.fs * 0.6),
        c = (v) => Math.min(1, Math.max(0, v));
      sw.addColorStop(c(ph - 0.25), 'rgba(0,0,0,0)');
      sw.addColorStop(c(ph), 'rgba(0,0,0,1)');
      sw.addColorStop(c(ph + 0.25), 'rgba(0,0,0,0)');
      s.globalCompositeOperation = 'source-over';
      s.clearRect(0, 0, W, H);
      s.drawImage(m.G, 0, 0);
      s.globalCompositeOperation = 'destination-in';
      s.fillStyle = sw;
      s.fillRect(0, 0, W, H);
      x.globalAlpha = 0.9;
      x.drawImage(scratch, 0, 0);
      x.globalAlpha = 1;
    }
    // light leaking from its seams, breathing, brighter where a slow wave passes
    const sl = P.seamLit.getContext('2d'),
      q = (t * 0.2) % 1,
      wv = sl.createLinearGradient(0, 0, W, 0),
      base = 'rgba(150,212,240,0.22)';
    wv.addColorStop(0, base);
    wv.addColorStop(Math.max(0.01, q - 0.15), base);
    wv.addColorStop(q, 'rgba(190,232,250,0.85)');
    wv.addColorStop(Math.min(0.99, q + 0.15), base);
    wv.addColorStop(1, base);
    sl.globalCompositeOperation = 'source-over';
    sl.clearRect(0, 0, W, H);
    sl.drawImage(P.seam, 0, 0);
    sl.globalCompositeOperation = 'source-in';
    sl.fillStyle = wv;
    sl.fillRect(0, 0, W, H);
    x.globalAlpha = 0.5 + 0.12 * Math.sin(t * 1.7);
    x.drawImage(P.seamLit, 0, 0);
    x.globalAlpha = 1;
    // slivers rising off its upper edge, clinging close, fading as they go
    if (P.top.length) {
      x.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 7; j++) {
        const ph = (t * 0.4 + j * 0.143) % 1,
          turn = Math.floor(t * 0.4 + j * 0.143),
          e = P.top[(j * 53 + turn * 17) % P.top.length];
        glint(
          x,
          e[0] + Math.sin(t + j) * 2 * u,
          e[1] - ph * 22 * u,
          (3.4 + 2.6 * (1 - ph)) * u,
          Math.sin(ph * Math.PI) * 0.8,
          -Math.PI / 2 + Math.sin(j * 1.7) * 0.2,
          col
        );
      }
      x.globalCompositeOperation = 'source-over';
    }
  }
  // (10.2.1, owner: "they should fill out more of the box... legendary items possibly basically the entire box with some
  // form of particles", more with every rarity) motes given off by the item itself: each leaves a point on its own edge,
  // drifts out and up through the well on its own slow clock, swaying, and dies before the well's side; an exotic's reach
  // about half the box, a legendary's all of it. Slivers and pinpricks (never dots or soft blobs), a few bright, most faint.
  drift(x, P, t, leg ? 40 : 15, leg ? 1 : 0.6, col, leg ? 0.95 : 0.7);
  if (P.edge.length) {
    x.globalCompositeOperation = 'lighter'; // pinpricks on its edges, one after another
    for (let j = 0; j < (leg ? 5 : 4); j++) {
      const c = t * 0.9 + j * 0.37,
        e = P.edge[(j * 37 + Math.floor(c) * 101) % P.edge.length],
        a = Math.max(0, Math.sin((c % 1) * Math.PI));
      glint(x, e[0], e[1], 4.4 * u, a * (leg ? 0.85 : 0.7), 0.3 + j, col);
    }
    x.globalCompositeOperation = 'source-over';
  }
}

const ON = new Map(); // img -> { cv, url }
let raf = 0;
function place(img, cv, P) {
  // over the picture as it is really laid: inside the img's border and padding, fitted as `contain`
  const cs = getComputedStyle(img),
    n = (k) => parseFloat(cs[k]) || 0;
  const bw = img.clientWidth - n('paddingLeft') - n('paddingRight'),
    bh = img.clientHeight - n('paddingTop') - n('paddingBottom');
  if (bw < 8 || bh < 8) return false;
  const k = cs.objectFit === 'contain' || cs.objectFit === 'scale-down' ? Math.min(bw / P.W, bh / P.H) : null;
  let w = k ? P.W * k : bw,
    h = k ? P.H * k : bh;
  // (10.2.1) the canvas is the whole well the picture sits in, not only the picture: the motes fill the box. Its own
  // units stay the picture's pixels; ox, oy is where the picture lies in it.
  const kk = w / P.W,
    cw = Math.round(bw / kk),
    ch = Math.round(bh / kk);
  if (cv.width !== cw || cv.height !== ch) {
    cv.width = cw;
    cv.height = ch;
  }
  cv._ox = (cw - P.W) / 2;
  cv._oy = (ch - P.H) / 2;
  const l = img.offsetLeft + n('borderLeftWidth') + n('paddingLeft'),
    tp = img.offsetTop + n('borderTopWidth') + n('paddingTop');
  w = bw;
  h = bh;
  const st = `position:absolute;left:${l.toFixed(1)}px;top:${tp.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;pointer-events:none;mix-blend-mode:screen;z-index:1`;
  if (cv._st !== st) {
    cv.style.cssText = st;
    cv._st = st;
  }
  return true;
}
function scan() {
  for (const [img, o] of ON)
    if (!img.isConnected || img.src !== o.url) {
      o.cv.remove();
      ON.delete(img);
    }
  for (const img of document.querySelectorAll(SEL)) {
    if (ON.has(img) || !img.complete || !LIVE.has(img.src) || !img.offsetParent) continue;
    const info = LIVE.get(img.src),
      P = prep(img.src, img, info);
    if (!P) continue;
    const cv = mk(P.W, P.H);
    cv.className = 'tier-live';
    img.insertAdjacentElement('afterend', cv);
    ON.set(img, { cv, url: img.src, P, tier: info.tier });
  }
  if (ON.size && !raf) raf = requestAnimationFrame(frame);
}
function frame(now) {
  raf = 0;
  if (!ON.size) return;
  for (const [img, o] of ON) {
    if (!img.isConnected) continue;
    if (place(img, o.cv, o.P)) {
      const c2 = o.cv.getContext('2d');
      c2.setTransform(1, 0, 0, 1, 0, 0);
      c2.clearRect(0, 0, o.cv.width, o.cv.height);
      c2.setTransform(1, 0, 0, 1, o.cv._ox || 0, o.cv._oy || 0);
      o.P.ox = o.cv._ox || 0;
      o.P.oy = o.cv._oy || 0;
      paint(c2, o.P, o.tier, now / 1000);
    }
  }
  raf = requestAnimationFrame(frame);
}
export function tierLiveStart() {
  if (tierLiveStart.on) return;
  tierLiveStart.on = true;
  setInterval(scan, 220);
}
