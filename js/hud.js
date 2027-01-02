// (7.36.1) The HUD, drawn on its own canvas over the scene (the dread filters never touch it): the anglerfish plate
// (hud_plate.js), the depth, radar and pressure column, the left menu's tiles, the action arc and its skill buttons,
// prompts and the marked eye. Drawn by main.js each frame; presses on its buttons come back through touch.js and input.js.
import { drawCast, drawRebirthSigns } from './skillcast.js'; // (9.13.1)
import { perf as A3D_PERF, drawAs } from './a3d.js';
import { uiUnit } from './settings.js';
import { depthUnit } from './units.js';
import { drawBagIcon, drawTankIcon, drawChamberIcon } from './coin_art.js';
import { parsePrompt, dymo, radarRim, oliveNine, HUDF } from './fittings.js';
import { drawCoin, drawTile, drawBang, slotClipOut, shapedPiece } from './coins.js';
import { drawPlate, piece } from './hud_plate.js';
import { abilityState, whyNot, cooldownLeft, minLeft, MIN_CD, fmtLeft, withSlot } from './abilities.js';
import { drawNet3, drawCam3 } from './gear_art.js';
import { drawHourglass, drawPowerBadge, POWER_EMBLEMS } from './coin_art.js';
import { LEGEND } from './item_data.js';
import { rarityOf } from './specimens.js';
import { legendMotes, glint, ember } from './scrolls.js';
import { drawGlyph } from './glyphs.js';
import { calState } from './store.js';
// (4.27) the painted HUD icons (tools/icon_kit.py)
const ICONS = {};

function hudIcon(n) {
  let im = ICONS[n];
  if (!im) {
    im = new Image();
    im.src = `assets/ui/icons/${n}.png`;
    ICONS[n] = im;
  }
  return im.complete && im.naturalWidth ? im : null;
}

import { TITLES, LEGEND_OF } from './species.js';
// (3.0.42) a Legendary's title in a message: never 'the the fangtooth', always 'the Fangtooth'
const TITLE_RE = Object.values(TITLES)
  .concat(Object.values(LEGEND_OF).map((x) => x[0]))
  .map((t) => [new RegExp(`\\b(?:the |an? )?${t}\\b`, 'gi'), t]);
export function titled(text) {
  let out = String(text);
  for (const [re, t] of TITLE_RE) out = out.replace(re, t);
  return out.charAt(0).toUpperCase() + out.slice(1);
}
import { clamp, lerp, TAU } from './util.js';
import { gear, owns } from './economy.js';
import { speciesIcon } from './creatures_draw.js';
import { toolIcon, netLook } from './tools_draw.js';
import { bagSlots, bagUsed, tankSlots, pressSlots, NETS_SUB, TOW_MAX, netKinds, netsOf, tankUsed, BIG, hasBigTank, bigIn } from './capture.js';
import { SPECIES_BY_ID } from './species.js';
import { drawSpecies, speciesBox } from './creatures_draw.js';
import { ECHO, echoHears } from './abilities.js';

// (7.2.8) the tutorial's pointing glove (painted by tools/action_icons.py point()), pointing down in its picture, the
// fingertip at 0.451, 0.883 of it
const TUT_POINT = typeof Image !== 'undefined' ? Object.assign(new Image(), { src: 'assets/ui/icons/tut-point.png' }) : null;
const MONO = '"Alegreya SC", "Arial Narrow", sans-serif';
const HUDT = '"Alegreya SC", "Arial Narrow", sans-serif'; // (4.28) the instruments' figures
const GAME = '"Alegreya SC", "Arial Narrow", system-ui, sans-serif'; // (4.27) the HUD face

const NETS_SUB_HUD = (g, k) => {
  const it = g.items && g.items.nets;
  return it ? it[k] || 0 : null;
}; // (6.5.1) how many of one kind of trawl net are in the hatch
const dwOf = (ctx) => ctx.measureText('0').width; // (5.9.6) one figure's width
// (5.17.0) a tool's coin picture, from the tool's own shop drawing: rendered once per item, trimmed to what was drawn,
// and framed on what matters (a net's hoop and bag, a camera's body), so the button looks like the thing he has on
const TOOL_PIC = new Map();
export function toolPic(kind, def) {
  if (!def || !def.id) return null;
  const key = kind + ':' + def.id;
  if (TOOL_PIC.has(key)) return TOOL_PIC.get(key);
  const W0 = 360,
    H0 = 216,
    c = document.createElement('canvas');
  c.width = W0;
  c.height = H0;
  const x = c.getContext('2d');
  try {
    (kind === 'net' ? drawNet3 : drawCam3)(x, W0, H0, { ...def, coin: true });
  } catch (err) {
    TOOL_PIC.set(key, null);
    return null;
  }
  const d = x.getImageData(0, 0, W0, H0).data;
  let x0 = W0,
    y0 = H0,
    x1 = 0,
    y1 = 0;
  for (let yy = 0; yy < H0; yy += 2)
    for (let xx = 0; xx < W0; xx += 2)
      if (d[(yy * W0 + xx) * 4 + 3] > 40) {
        /* (5.17.0) faint mesh counts too (a pale bag was being left out, and the net framed too big) */ if (xx < x0) x0 = xx;
        if (xx > x1) x1 = xx;
        if (yy < y0) y0 = yy;
        if (yy > y1) y1 = yy;
      }
  if (x1 <= x0) {
    TOOL_PIC.set(key, null);
    return null;
  }
  const bw = x1 - x0,
    bh = y1 - y0;
  // a net: framed on its hoop and bag only (the columns where the drawing is tall; the thin pole is left out), so every
  // net sits at the same size on its coin whatever its pole or bag, and the pole runs off the edge; a camera: the whole of it
  let pic;
  if (kind === 'net' && !def.gun) {
    let hx0 = x1,
      hx1 = x0,
      hy0 = y1,
      hy1 = y0; /* (8.4.0) the Squid Gun is framed whole, as a camera is */
    for (let xx = x0; xx <= x1; xx += 2) {
      let t = H0,
        b = -1;
      for (let yy = y0; yy <= y1; yy += 2)
        if (d[(yy * W0 + xx) * 4 + 3] > 40) {
          if (yy < t) t = yy;
          b = yy;
        }
      if (b - t > bh * 0.45) {
        if (xx < hx0) hx0 = xx;
        hx1 = xx;
        if (t < hy0) hy0 = t;
        if (b > hy1) hy1 = b;
      }
    }
    if (hx1 <= hx0) {
      hx0 = x0;
      hx1 = x1;
      hy0 = y0;
      hy1 = y1;
    }
    pic = { c, fx: (hx0 + hx1) / 2, fy: (hy0 + hy1) / 2, span: Math.max(hx1 - hx0, hy1 - hy0, bh * 0.9) * 1.15, rot: -0.62 };
  } else
    pic = {
      c,
      fx: x0 + bw / 2,
      fy: y0 + bh / 2,
      span: def.gun ? Math.max(bw, bh) * 0.98 : Math.max(Math.max(bw, bh) * 1.1, Math.sqrt(bw * bh) * 1.6),
      rot: 0
    }; // a camera by its bulk, so a long one is not shrunk to a sliver (its strobe arms may run to the rim)
  const out = { id: def.id, pic };
  TOOL_PIC.set(key, out);
  return out;
}

// (6.0.6) the thing's eye, painted once into a picture (not drawn from shapes each frame): an almond of iris lit from
// inside like an ember (9.7.0, owner: "the marked eye should be red"; it read orange: now a hot red at the pupil to a
// dark blood rim, no gold or orange), full of fibres and grain; the
// glow spilling onto a rough dark hide in warm flecks, fading to black with no edge. The slit and the lids are laid
// over it live (hud: marked), so it can still blink and narrow as the thing comes nearer
let EYE_PIC = null;
export function eyePicture() {
  if (EYE_PIC) return EYE_PIC;
  const W = 320,
    H = 190,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  let sd = 9137;
  const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const cx = W / 2,
    cy = H / 2,
    ew = 88,
    eh = 62; /* (6.0.9) taller */
  const almond = (k = 1) => {
    x.beginPath();
    x.moveTo(cx - ew * k, cy + eh * 0.25 * k);
    x.bezierCurveTo(
      cx - ew * 0.55 * k,
      cy - eh * 1.15 * k,
      cx + ew * 0.3 * k,
      cy - eh * 1.2 * k,
      cx + ew * k,
      cy - eh * 0.5 * k
    ); /* the outer corner lifted */
    x.bezierCurveTo(cx + ew * 0.45 * k, cy + eh * 0.85 * k, cx - ew * 0.45 * k, cy + eh * 1.05 * k, cx - ew * k, cy + eh * 0.25 * k);
    x.closePath();
  };
  // the hide round it: dark, warmer near the eye where its light falls, in short rough strokes running out from it
  {
    const g = x.createRadialGradient(cx, cy, eh * 0.6, cx, cy, W * 0.5);
    g.addColorStop(0, 'rgba(62,18,8,0.62)');
    g.addColorStop(0.35, 'rgba(24,8,4,0.42)');
    g.addColorStop(1, 'rgba(4,2,1,0)');
    /* (6.0.7) lighter */ x.save();
    x.translate(cx, cy);
    x.scale(1, 0.62);
    x.translate(-cx, -cy);
    x.fillStyle = g;
    x.beginPath();
    x.arc(cx, cy, W * 0.5, 0, Math.PI * 2);
    x.fill();
    x.restore();
  }
  for (let i = 0; i < 1500; i++) {
    const an = r() * Math.PI * 2,
      d = ew * (0.95 + Math.pow(r(), 0.8) * 1.0),
      px = cx + Math.cos(an) * d,
      py = cy + Math.sin(an) * d * 0.55,
      near = Math.max(0, 1 - (d - ew * 0.9) / (ew * 0.9));
    const len = 2 + r() * 5,
      a2 = an + (r() - 0.5) * 0.6;
    x.strokeStyle = `rgba(${(120 + r() * 70) | 0},${(20 + r() * 26) | 0},${(10 + r() * 12) | 0},${(near * near * near * (0.08 + r() * 0.2)).toFixed(3)})`;
    /* scattered, dark, catching only a little of its light */ x.lineWidth = 0.8 + r() * 0.8;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + Math.cos(a2) * len, py + Math.sin(a2) * len * 0.55);
    x.stroke();
  }
  // the lids' heavy dark rim, blurred out a little onto the hide
  x.save();
  x.filter = 'blur(5px)';
  x.fillStyle = 'rgba(6,2,1,0.62)';
  almond(1.12);
  x.fill();
  x.restore();
  // (6.0.7) cracked, scaly hide round the lids, catching a little of the eye's light
  for (let i = 0; i < 70; i++) {
    const an = r() * Math.PI * 2,
      d = ew * (1.02 + r() * 0.45),
      px = cx + Math.cos(an) * d,
      py = cy + Math.sin(an) * d * 0.62,
      sz = 4 + r() * 7;
    x.strokeStyle = `rgba(${(120 + r() * 60) | 0},${(20 + r() * 20) | 0},14,${(0.18 * (1 - (d - ew) / (ew * 0.5))).toFixed(3)})`;
    x.lineWidth = 0.9;
    x.beginPath();
    for (let k = 0; k < 5; k++) {
      const a3 = (k / 5) * Math.PI * 2 + r() * 0.5,
        rr = sz * (0.7 + r() * 0.5);
      const qx = px + Math.cos(a3) * rr,
        qy = py + Math.sin(a3) * rr * 0.7;
      k ? x.lineTo(qx, qy) : x.moveTo(qx, qy);
    }
    x.closePath();
    x.stroke();
  }
  // two folds above the lid
  x.strokeStyle = 'rgba(150,32,20,0.22)';
  x.lineWidth = 1.6;
  for (const f of [1.32, 1.6]) {
    x.beginPath();
    x.moveTo(cx - ew * 0.8, cy - eh * f * 0.55);
    x.quadraticCurveTo(cx - ew * 0.05, cy - eh * f * 1.02, cx + ew * 0.85, cy - eh * f * 0.62);
    x.stroke();
  }
  // the iris, lit from inside
  x.save();
  almond();
  x.clip();
  {
    const g = x.createRadialGradient(cx + 4, cy + 2, 2, cx, cy, ew * 1.02);
    g.addColorStop(0, '#ffb8a6');
    g.addColorStop(0.08, '#e8503c');
    g.addColorStop(0.24, '#c8221a');
    g.addColorStop(0.5, '#96120c');
    g.addColorStop(0.74, '#4e0806');
    g.addColorStop(1, '#160202');
    /* (6.0.9) red, not amber: a hot pale core into blood red */ x.fillStyle = g;
    x.fillRect(0, 0, W, H);
  }
  for (let i = 0; i < 1800; i++) {
    const an = r() * Math.PI * 2,
      r0 = ew * (0.06 + r() * 0.4),
      r1 = r0 + ew * (0.06 + r() * 0.3),
      lt = r() < 0.45; // fibres running out from the pupil
    x.strokeStyle = lt
      ? `rgba(255,${(70 + r() * 40) | 0},${(60 + r() * 30) | 0},${(0.06 + r() * 0.16).toFixed(3)})`
      : `rgba(${(90 + r() * 60) | 0},${(20 + r() * 20) | 0},4,${(0.08 + r() * 0.2).toFixed(3)})`;
    x.lineWidth = 0.6 + r() * 0.9;
    x.beginPath();
    x.moveTo(cx + Math.cos(an) * r0, cy + Math.sin(an) * r0);
    x.lineTo(cx + Math.cos(an + (r() - 0.5) * 0.08) * r1, cy + Math.sin(an + (r() - 0.5) * 0.08) * r1);
    x.stroke();
  }
  for (let i = 0; i < 46; i++) {
    const px = cx + (r() - 0.5) * ew * 1.9,
      py = cy + (r() - 0.5) * eh * 1.9,
      rr = 4 + r() * 14,
      dg = x.createRadialGradient(px, py, 0, px, py, rr);
    const dark = r() < 0.6; // (6.0.7) mottling: dark blotches and hot flecks, as in old burnt metal
    dg.addColorStop(
      0,
      dark ? `rgba(60,6,2,${(0.25 + r() * 0.3).toFixed(3)})` : `rgba(255,${(70 + r() * 40) | 0},70,${(0.18 + r() * 0.25).toFixed(3)})`
    );
    dg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = dg;
    x.beginPath();
    x.arc(px, py, rr, 0, Math.PI * 2);
    x.fill();
  }
  x.strokeStyle = 'rgba(50,8,2,0.55)';
  for (let i = 0; i < 9; i++) {
    let px = cx + (r() < 0.5 ? -1 : 1) * ew * (0.55 + r() * 0.4),
      py = cy + (r() - 0.5) * eh * 1.4;
    x.lineWidth = 0.8 + r() * 0.8;
    x.beginPath();
    x.moveTo(px, py); // thin dark cracks running in from the rim
    for (let k = 0; k < 6; k++) {
      px += (cx - px) * (0.12 + r() * 0.1) + (r() - 0.5) * 6;
      py += (r() - 0.5) * 7;
      x.lineTo(px, py);
    }
    x.stroke();
  }
  for (let i = 0; i < 5200; i++) {
    const px = cx + (r() - 0.5) * ew * 2,
      py = cy + (r() - 0.5) * eh * 2.2;
    x.fillStyle = r() < 0.5 ? `rgba(255,170,130,${(r() * 0.2).toFixed(3)})` : `rgba(24,4,1,${(r() * 0.28).toFixed(3)})`;
    x.fillRect(px, py, 1 + r(), 1 + r());
  } // heavy grain
  {
    const bg = x.createRadialGradient(cx, cy + eh * 0.1, eh * 0.5, cx, cy, ew * 1.05);
    bg.addColorStop(0, 'rgba(0,0,0,0)');
    bg.addColorStop(0.7, 'rgba(20,3,1,0.2)');
    bg.addColorStop(1, 'rgba(14,2,1,0.75)');
    x.fillStyle = bg;
    x.fillRect(0, 0, W, H);
  } // the bulge: darker where the lids press
  // the brow's shadow over the top of it, and the dark rim inside the lids
  {
    const g = x.createLinearGradient(0, cy - eh * 1.2, 0, cy + eh * 0.2);
    g.addColorStop(0, 'rgba(10,2,1,0.96)');
    g.addColorStop(0.55, 'rgba(10,2,1,0.35)');
    g.addColorStop(1, 'rgba(10,2,1,0)');
    x.fillStyle = g;
    x.fillRect(0, cy - eh * 1.3, W, eh * 1.5);
  } // the brow's heavy shadow
  x.lineWidth = 9;
  x.strokeStyle = 'rgba(14,3,1,0.55)';
  x.filter = 'blur(3px)';
  almond();
  x.stroke();
  x.filter = 'none';
  x.restore();
  {
    x.save();
    almond();
    x.clip();
    const sg = x.createRadialGradient(cx - ew * 0.38, cy - eh * 0.45, 0, cx - ew * 0.38, cy - eh * 0.45, eh * 0.55);
    sg.addColorStop(0, 'rgba(255,246,220,0.22)');
    sg.addColorStop(1, 'rgba(255,246,220,0)');
    x.fillStyle = sg;
    x.fillRect(0, 0, W, H);
    x.restore();
  } // (6.0.7) a dull wet glint
  for (let pass = 0; pass < 3; pass++) {
    x.strokeStyle = `rgba(8,2,1,${(0.55 + pass * 0.15).toFixed(2)})`;
    x.lineWidth = 3.4 - pass;
    x.beginPath(); // the lids' rim, ragged rather than a clean line
    for (let k = 0; k <= 80; k++) {
      const t2 = k / 80,
        top = t2 <= 0.5,
        u2 = top ? t2 * 2 : (t2 - 0.5) * 2;
      let qx, qy;
      if (top) {
        const a0 = [cx - ew, cy + eh * 0.25],
          c1 = [cx - ew * 0.55, cy - eh * 1.15],
          c2 = [cx + ew * 0.3, cy - eh * 1.2],
          a1 = [cx + ew, cy - eh * 0.5],
          v = 1 - u2;
        qx = v * v * v * a0[0] + 3 * v * v * u2 * c1[0] + 3 * v * u2 * u2 * c2[0] + u2 * u2 * u2 * a1[0];
        qy = v * v * v * a0[1] + 3 * v * v * u2 * c1[1] + 3 * v * u2 * u2 * c2[1] + u2 * u2 * u2 * a1[1];
      } else {
        const a0 = [cx + ew, cy - eh * 0.5],
          c1 = [cx + ew * 0.45, cy + eh * 0.85],
          c2 = [cx - ew * 0.45, cy + eh * 1.05],
          a1 = [cx - ew, cy + eh * 0.25],
          v = 1 - u2;
        qx = v * v * v * a0[0] + 3 * v * v * u2 * c1[0] + 3 * v * u2 * u2 * c2[0] + u2 * u2 * u2 * a1[0];
        qy = v * v * v * a0[1] + 3 * v * v * u2 * c1[1] + 3 * v * u2 * u2 * c2[1] + u2 * u2 * u2 * a1[1];
      }
      qx += (r() - 0.5) * 2.2;
      qy += (r() - 0.5) * 2.2;
      k ? x.lineTo(qx, qy) : x.moveTo(qx, qy);
    }
    x.stroke();
  }
  EYE_PIC = { c, ew, eh, cx, cy };
  return EYE_PIC;
}

export class Hud {
  constructor(canvas) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.ecg = new Array(120).fill(0);
    this.ecgT = 0;
    this.beatPhase = 0;
    this.pFly = [];
    this.sweep = 0;
    this.blip = null;
    this.toasts = [];
    this.journalHot = null;
    this.chartHot = null;
  }
  resize() {
    // (5.4) on a phone the page is wider than the screen (index.html): the HUD drawn at 1.5 pixels a real point, as before
    const dpr = window.__fingerK ? 1.5 / window.__fingerK : Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.floor(window.innerWidth * dpr),
      h = Math.floor(window.innerHeight * dpr);
    if (this.c.width !== w || this.c.height !== h) {
      this.c.width = w;
      this.c.height = h;
    }
    // (4.17.0) the UI scale: from the screen's height, but never below 0.7 of the design (a phone held sideways is
    // only ~390 px tall) nor above 1.5; and the notch's safe areas kept clear
    // (5.15.7) the instruments in the one unit (settings.js uiUnit): canvas pixels per point, times the unit; 0.575 keeps
    // them as they were on the 844 x 390 phone they were laid out on
    this.pxPt = h / (window.innerHeight / (window.__fingerK || 1));
    this.U = uiUnit();
    this.s = 0.575 * this.pxPt * this.U;
    if (!this.safeEl) {
      this.safeEl = document.createElement('div');
      this.safeEl.style.cssText =
        'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
      document.body.appendChild(this.safeEl);
    }
    let ps = null;
    try {
      ps = window.parent !== window && window.parent.__safeFor ? window.parent.__safeFor() : null;
    } catch (e) {
      /* not ours */
    }
    if (ps) {
      this.safe = { l: ps.l * dpr, r: ps.r * dpr, t: ps.t * dpr, b: ps.b * dpr };
      return;
    } // (5.9.5) in the shell's frame: the phone's notch, from the page outside, turned with the frame
    const cs = getComputedStyle(this.safeEl);
    this.safe = {
      l: parseFloat(cs.paddingLeft) * dpr || 0,
      r: parseFloat(cs.paddingRight) * dpr || 0,
      t: parseFloat(cs.paddingTop) * dpr || 0,
      b: parseFloat(cs.paddingBottom) * dpr || 0
    };
  }
  // explanations: only when hints are on (H)
  hint(text) {
    if (this.hints) this.toast(text, 'note');
  }
  pearlsWon(n) {
    n = Math.round(n || 0);
    if (n > 0) this.pFly.push({ n, t0: performance.now() / 1000 + this.pFly.length * 0.25 });
  } // (7.6.22, owner)
  toast(text, kind = '') {
    text = titled(String(text).replace(/\s+·\s+/g, ', ')); // (4.26) no middle dots in what the game says
    // the same line again while it is still up: count it ("x2") instead of stacking a copy
    const same = this.toasts.find((tt) => tt.text === text && tt.kind === kind && tt.t < 3.5);
    if (same) {
      same.t = Math.min(same.t, 0.4);
      if (this.onShow) this.onShow(text, kind);
      return;
    } // (4.5.0) said again: the line stays up (no count)
    this.toasts.push({ text, kind, t: 0 });
    if (this.toasts.length > 4) this.toasts.shift();
    if (this.onShow) this.onShow(text, kind); // (3.4.0) said by the message line (messages.js), not drawn here
  }

  // The hotbar (1 net, 2 slurp gun) and a row of specimen slots above it.
  drawGear(g, W, H, s, dt) {
    const ctx = this.ctx,
      P = g.profile,
      e = g.earl;
    this.icons = this.icons || new Map();
    const icon = (kind, tier) => {
      const k =
        kind +
        // (a special net's look is an object)
        (tier && typeof tier === 'object' ? (tier.fx || '') + (tier.base || 0) + (tier.hoop || '') + (tier.body || '') + (tier.shape || '') : tier);
      if (!this.icons.has(k)) this.icons.set(k, toolIcon(kind, tier, 120, 60));
      return this.icons.get(k);
    };
    const G = (k) => gear(P, k);
    const tools = [['1', 'net', G('net').look, G('net').name]];
    if (owns(P, 'camera')) tools.push(['2', 'cam', G('cam').look, G('cam').name]);
    const tr = P.traps || {};
    const ownedTraps = ['pot', 'fish', 'cage'].reduce((a, k) => a + (tr[k] || 0), 0); // (7.3.0) three traps, one set at a time
    if (ownedTraps > 0) tools.push(['3', 'trap', ['pot', 'fish', 'cage'].findIndex((k) => tr[k] > 0), 'Traps']);
    const sw = 84 * s,
      sh = 46 * s,
      gap = 8 * s;
    const total = tools.length * sw + (tools.length - 1) * gap;
    let x = W / 2 - total / 2;
    const y = H - sh - 22 * s;
    const sel = g.toolSel === 'none' ? null : g.toolSel === 'trap' ? 'trap' : g.toolSel === 'cam' && owns(P, 'camera') ? 'cam' : 'net';
    for (const [key, kind, tier, name] of []) {
      // (5.5.2) on a touch screen the tools are buttons up the right edge (drawActions)
      const on = kind === sel && !e.inSub;
      // (olive) a raised plate of the panels' painted steel with a well pressed into it; the tool in hand ringed in
      // the deck's cream paint
      if (!oliveNine(ctx, 'btn-olive', x - 3 * s, y - 3 * s, sw + 6 * s, sh + 6 * s, 28, 10 * s)) {
        ctx.fillStyle = 'rgba(44,48,42,0.9)';
        ctx.beginPath();
        ctx.roundRect(x, y, sw, sh, 5 * s);
        ctx.fill();
      }
      oliveNine(ctx, 'well', x + 4 * s, y + 4 * s, sw - 8 * s, sh - 8 * s, 30, 6 * s);
      if (on) {
        ctx.strokeStyle = 'rgba(230,222,196,0.95)';
        ctx.lineWidth = 2 * s;
        ctx.beginPath();
        ctx.roundRect(x - 2 * s, y - 2 * s, sw + 4 * s, sh + 4 * s, 6 * s);
        ctx.stroke();
      }
      ctx.globalAlpha = e.inSub ? 0.35 : on ? 1 : 0.55;
      ctx.drawImage(icon(kind, tier), x + 6 * s, y + 4 * s, sw - 12 * s, sh - 12 * s);
      ctx.globalAlpha = 1;
      ctx.font = `500 ${10 * s}px ${MONO}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = `500 ${10 * s}px ${MONO}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      {
        const kx2 = window.innerWidth / this.c.width;
        if (!e.inSub) this.hots.push({ x: (x + this.safeL) * kx2, y: (y + this.safeT) * kx2, w: sw * kx2, h: sh * kx2, key });
      } // (5.1.1) a tool is picked by clicking (tapping) it too
      if (kind === 'cam') {
        ctx.textAlign = 'right';
        ctx.fillStyle = g.items.film ? 'rgba(216,236,230,0.8)' : '#e0524a';
        ctx.fillText(`${g.items.film || 0}`, x + sw - 5 * s, y + 4 * s);
        ctx.textAlign = 'left';
      }
      if (kind === 'trap') {
        const free = Math.max(0, Math.min(3 - (P.trapSets || []).length, ownedTraps - (P.trapSets || []).length));
        /* (7.3.0) up to three set at a time */ ctx.textAlign = 'right';
        ctx.fillStyle = free ? 'rgba(216,236,230,0.8)' : '#e86a50';
        ctx.fillText(`${free}`, x + sw - 5 * s, y + 4 * s);
        ctx.textAlign = 'left';
      }
      // sweep / reload progress along the bottom edge
      if (on && kind === 'cam' && g.photo) {
        ctx.fillStyle = 'rgba(200,230,215,0.7)';
        ctx.fillRect(x + 4 * s, y + sh - 4 * s, (sw - 8 * s) * clamp(g.photo.t / g.photo.dur, 0, 1), 2 * s);
      }
      if (on && g.capture && g.capture.kind === kind) {
        ctx.fillStyle = 'rgba(200,230,215,0.7)';
        ctx.fillRect(x + 4 * s, y + sh - 4 * s, (sw - 8 * s) * clamp(g.capture.t / g.capture.dur, 0, 1), 2 * s);
      }
      if (on) {
        ctx.font = `${9 * s}px ${MONO}`;
        const nw = dymo(ctx, name, 0, -999, s, { align: 'left' });
        dymo(ctx, name, x + sw / 2 - nw / 2, y + sh + 3 * s, s, { align: 'left' });
      }
      x += sw + gap;
    }
    // specimen slots: the bag (or, in the sub, its tank). Each dot shows the animal's colour,
    // ringed by its condition: green healthy, amber stressed, red weak, grey dead.
    // (4.16.7) in the sub, just counts: the open tank's spaces, the chambers, the large tank if fitted
    // (6.0.12) in the sub, painted counters like the diver's bag (an icon and its count, no words), bottom centre: the open
    // tank, the pressure chambers, the bag still outside, the large tank if fitted
    if (e.inSub) {
      const fmt = (n) => (Number.isInteger(n) ? n : n.toFixed(1)),
        wy = H - 52 * s,
        sz = 30 * s;
      const parts = [['tank', `${fmt(tankUsed(g))} / ${tankSlots(g)}`]];
      if (pressSlots(g)) parts.push(['ch', `${g.subTank.filter((q) => q.pressed && q.chamber !== BIG).length} / ${pressSlots(g)}`]);
      if (g.bag.length) parts.push(['bag', `${g.bag.length}`]);
      if (hasBigTank(g)) parts.push(['big', `${bigIn(g).length} / 3`]);
      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.font = `700 ${22 * s}px ${HUDF}`;
      const gapP = 30 * s,
        widths = parts.map(([, v]) => sz + 8 * s + ctx.measureText(v).width);
      let px = W / 2 - (widths.reduce((a2, b2) => a2 + b2, 0) + gapP * (parts.length - 1)) / 2;
      parts.forEach(([k, v], i) => {
        const ic = px + sz / 2;
        if (k === 'tank') drawTankIcon(ctx, ic, wy, sz * 0.62);
        else if (k === 'ch') drawChamberIcon(ctx, ic, wy, sz * 0.6);
        else if (k === 'big') drawChamberIcon(ctx, ic, wy, sz * 0.62, true);
        else drawBagIcon(ctx, ic, wy, sz * 1.25);
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = 5 * s;
        ctx.fillStyle = '#efe8d2';
        ctx.fillText(v, px + sz + 8 * s, wy + 1 * s);
        ctx.shadowBlur = 0;
        px += widths[i] + gapP;
      });
      ctx.restore();
    }
    // (7.9.13, owner) health, for now a plain placeholder in the middle at the foot of the screen (the HUD is decided later;
    // nothing of today's HUD moves): "HP", the bar with its number, the level, and any status (bleeding, stunned)
    if (false) {
      // (7.10.0, owner) health lives on the anglerfish plate now (hud_plate.js)
      const Hh = g.health,
        bw = 150 * s,
        bh = 10 * s,
        cx0 = W / 2,
        by = H - 84 * s,
        f = clamp(Hh.hp / Math.max(1, Hh.max), 0, 1);
      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 4 * s;
      ctx.font = `700 ${11 * s}px ${HUDF}`;
      ctx.fillStyle = '#efe8d2';
      ctx.textAlign = 'right';
      ctx.fillText('HP', cx0 - bw / 2 - 6 * s, by + bh / 2);
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(10,12,9,0.75)';
      ctx.fillRect(cx0 - bw / 2, by, bw, bh);
      ctx.fillStyle = Hh.poisonT > 0 ? '#76803e' : Hh.bleedT > 0 ? '#9a3a28' : '#a8503a'; // (7.9.15) poison turns it sickly green
      ctx.fillRect(cx0 - bw / 2 + 1 * s, by + 1 * s, (bw - 2 * s) * f, bh - 2 * s);
      ctx.font = `700 ${8.5 * s}px ${HUDF}`;
      ctx.fillStyle = '#efe8d2';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.ceil(Hh.hp).toLocaleString('en-US')} / ${Math.round(Hh.max).toLocaleString('en-US')}`, cx0, by + bh / 2 + 0.5 * s);
      ctx.fillStyle = 'rgba(10,12,9,0.75)';
      ctx.fillRect(cx0 - bw / 2, by + bh + 2 * s, bw, 3 * s);
      ctx.fillStyle = '#b8ad86';
      // (7.9.14) experience: a thin bone line under the bar
      ctx.fillRect(cx0 - bw / 2 + 0.5 * s, by + bh + 2.5 * s, (bw - s) * clamp(g.xpF || 0, 0, 1), 2 * s);
      const up = g.lvlUpAt != null ? clamp(1 - (g.time - g.lvlUpAt) / 3, 0, 1) : 0; // a new level glows in its lettering a moment
      const tags = [`Lv ${g.lvl || 1}`];
      if (Hh.bleedT > 0) tags.push('Bleeding');
      if (Hh.stunT > 0) tags.push('Stunned');
      if (Hh.poisonT > 0) tags.push('Poisoned');
      ctx.textAlign = 'left';
      ctx.font = `700 ${9.5 * s}px ${HUDF}`;
      ctx.shadowBlur = 4 * s;
      ctx.fillStyle = '#efe8d2';
      if (up > 0) {
        ctx.shadowColor = `rgba(239,232,210,${0.9 * up})`;
        ctx.shadowBlur = 12 * s * up;
      }
      ctx.fillText(tags.join('  ·  '), cx0 + bw / 2 + 6 * s, by + bh / 2);
      ctx.restore();
    }
    const list = e.inSub ? [] : g.bag,
      slots = e.inSub ? 0 : bagSlots(g);
    const pList = [],
      pSlots = 0;
    const r = 7.5 * s,
      step = 21 * s,
      rowW = (slots + (pSlots ? pSlots + 0.6 : 0)) * step;
    let sx = W / 2 - rowW / 2 + step / 2;
    const sy = y - 18 * s;
    ctx.font = `${9 * s}px ${MONO}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    // (5.14.0) the bag as one quiet counter, bottom centre: a bag and its spaces used of its room ("7 / 12"), red when he
    // is overencumbered; the animal just caught shows beside it for a moment, then settles into the count
    if (!e.inSub && slots) {
      const used = bagUsed(g),
        over = used > slots,
        wy = H - 52 * s,
        cx0 = W / 2,
        sz = 30 * s;
      if ((this.bagN ?? list.length) < list.length) this.bagPop = { sp: list[list.length - 1], t: 0 };
      this.bagN = list.length;
      ctx.save();
      ctx.globalAlpha *= 1 - (this.talkK || 0);
      /* (8.3.0) the talk box takes this place while it is open */ ctx.textBaseline = 'middle';
      ctx.font = `700 ${22 * s}px ${HUDF}`;
      const txt = `${used} / ${slots}`,
        tw = ctx.measureText(txt).width,
        x0 = cx0 - (sz + 8 * s + tw) / 2;
      ctx.globalAlpha = 1 - (this.talkK || 0);
      drawBagIcon(ctx, x0 + sz / 2, wy, sz * 1.25); // (5.15.6) Earl's own mesh catch bag, painted
      ctx.textAlign = 'left';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 5 * s;
      ctx.fillStyle = over ? `rgba(240,84,72,${(0.75 + 0.25 * Math.sin(g.time * 6)).toFixed(3)})` : '#efe8d2';
      ctx.fillText(txt, x0 + sz + 8 * s, wy + 1 * s);
      const P2 = this.bagPop;
      if (P2 && SPECIES_BY_ID[P2.sp.id]) {
        P2.t += dt;
        const k = P2.t < 0.25 ? P2.t / 0.25 : P2.t > 1.6 ? Math.max(0, 1 - (P2.t - 1.6) / 0.4) : 1;
        if (k <= 0) this.bagPop = null;
        else {
          ctx.shadowBlur = 0;
          ctx.globalAlpha = k;
          ctx.translate(x0 + sz + 8 * s + tw + 34 * s, wy);
          ctx.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
          // (7.7.2, owner) centred on the bag's line by what the drawing covers: a jelly's bell no longer rides above it
          try {
            const sp2 = SPECIES_BY_ID[P2.sp.id],
              B = speciesBox(sp2),
              L2 = Math.min(44 * s, (30 * s) / Math.max(0.05, B.h)) / 1;
            ctx.translate(-(B.x0 + B.w / 2) * L2, -(B.y0 + B.h / 2) * L2);
            drawAs(ctx, sp2, L2, g.time * 2, 1);
          } catch (err) {
            /* only the count, then */
          }
        }
      }
      ctx.restore();
      if (this.hots)
        this.hots.push({
          x: (x0 + this.safeL) * (window.innerWidth / this.c.width),
          y: (wy - sz / 2 + this.safeT) * (window.innerWidth / this.c.width),
          w: (sz + 8 * s + tw) * (window.innerWidth / this.c.width),
          h: sz * (window.innerWidth / this.c.width),
          key: 'b'
        }); // a tap opens the bag
    }
    for (let i = 0; i < 0; i++, sx += step) {
      // (5.14.0) the old row of dots, retired
      const sp = list[i];
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, TAU);
      ctx.fillStyle = 'rgba(6,12,14,0.55)';
      ctx.fill();
      if (sp) {
        const c = sp.cond;
        ctx.fillStyle = SPECIES_BY_ID[sp.id].v.c[0];
        ctx.beginPath();
        ctx.arc(sx, sy, r * 0.62, 0, TAU);
        ctx.fill();
        ctx.strokeStyle =
          c <= 0.05 ? 'rgba(140,140,140,0.9)' : c >= 0.8 ? 'rgba(120,220,140,0.9)' : c >= 0.5 ? 'rgba(232,176,64,0.95)' : 'rgba(230,80,60,0.95)';
        ctx.lineWidth = 1.6 * s;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, TAU);
        ctx.stroke();
        // dying in the net (too far from its own pressure): a red ring pulses out from it
        if (c > 0.05 && sp.warnDying && !e.inSub) {
          const q = (g.time * 1.2) % 1;
          ctx.strokeStyle = `rgba(255,90,60,${(0.8 * (1 - q)).toFixed(3)})`;
          ctx.lineWidth = 1.4 * s;
          ctx.beginPath();
          ctx.arc(sx, sy, r * (1 + q * 0.9), 0, TAU);
          ctx.stroke();
        }
      } else {
        ctx.strokeStyle = 'rgba(160,200,200,0.18)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    // the pressure tanks: brass-ringed, after a small gap
    if (pSlots) sx += step * 0.6;
    for (let i = 0; i < pSlots; i++, sx += step) {
      const sp = pList[i];
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, TAU);
      ctx.fillStyle = 'rgba(6,12,14,0.55)';
      ctx.fill();
      if (sp) {
        ctx.fillStyle = SPECIES_BY_ID[sp.id].v.c[0];
        ctx.beginPath();
        ctx.arc(sx, sy, r * 0.62, 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = sp ? 'rgba(224,180,90,0.95)' : 'rgba(224,180,90,0.35)';
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, TAU);
      ctx.stroke();
    }
    this.coinW = 0; /* (6.1.0) gold coins live in the locker now, not on the HUD */
    // the arm's grip gauge: a marker sweeping a bar; close the claw in the green
    const A = g.armGame;
    if (A && A.phase === 'grip') {
      const bw = 260 * s,
        bh = 14 * s,
        bx = W / 2 - bw / 2,
        by = H * 0.62;
      ctx.fillStyle = 'rgba(6,12,14,0.7)';
      ctx.beginPath();
      ctx.roundRect(bx - 6 * s, by - 6 * s, bw + 12 * s, bh + 12 * s, 6 * s);
      ctx.fill();
      ctx.fillStyle = 'rgba(200,80,60,0.55)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = 'rgba(232,176,64,0.8)';
      ctx.fillRect(bx + bw * A.amber[0], by, bw * (A.amber[1] - A.amber[0]), bh);
      ctx.fillStyle = 'rgba(120,220,140,0.9)';
      ctx.fillRect(bx + bw * A.green[0], by, bw * (A.green[1] - A.green[0]), bh);
      ctx.fillStyle = '#f4f4ee';
      ctx.fillRect(bx + bw * A.marker - 1.5 * s, by - 4 * s, 3 * s, bh + 8 * s);
      ctx.font = `${10 * s}px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(220,236,230,0.7)';
      ctx.textBaseline = 'top';
      ctx.fillText('Grip', W / 2, by + bh + 8 * s);
    }
    // the last photograph: a print in the corner, with the animal on it
    const pc = this.photoCard;
    if (pc) {
      pc.t += dt;
      if (pc.t > 3.5) this.photoCard = null;
      else {
        if (!pc.img) pc.img = speciesIcon(pc.sp, 200, 120);
        const a = clamp(Math.min(pc.t * 4, (3.5 - pc.t) * 2), 0, 1);
        const cw = 150 * s,
          ch = 118 * s,
          px = W - cw - 26 * s,
          py = H - ch - 26 * s;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(px + cw / 2, py + ch / 2);
        ctx.rotate(-0.04);
        ctx.fillStyle = '#ece6d6';
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 14 * s;
        ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#163a4a';
        ctx.fillRect(-cw / 2 + 8 * s, -ch / 2 + 8 * s, cw - 16 * s, ch - 34 * s);
        ctx.drawImage(pc.img, -cw / 2 + 10 * s, -ch / 2 + 10 * s, cw - 20 * s, ch - 38 * s);
        ctx.fillStyle = '#2b2620';
        ctx.font = `700 ${13 * s}px ${HUDF}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pc.sp.name, 0, ch / 2 - 13 * s);
        ctx.restore();
      }
    }
    // a second row inside the sub: what is still in the bag outside the tank
    ctx.textBaseline = 'top';
  }

  // (5.1.1) A touch screen's hands, bottom right: one big button for the main action (swing the net, take the picture,
  // set a trap; in the sub, the claw), and round action buttons in a fixed arc round its upper left (observe or
  // whatever F does here, call the sub, the lamp, the glow stick, the pet; in the sub: leave, the tank room,
  // the autopilot, the trawl, the spare air, sell, the lamp). Each keeps its place: one that can't be used now is
  // greyed, never moved or hidden, so nothing jumps about. A picture and a word on each; no key letters.
  // (5.10.8) in the jaws: no lamp (the light no longer drives it off). If the Tidewarden is carried and ready, its
  // coin waits where the big button was, quietly
  drawActions(g, W, H, s, dt, aboard) {
    const ctx = this.ctx,
      P = g.profile,
      e = g.earl,
      kx = window.innerWidth / this.c.width;
    const hot = (x, y, w, h, key) => {
      if (g.prisoner) return;
      /* (8.9.5, owner) a prisoner's buttons answer nothing */ this.hots.push({
        x: (x + this.safeL) * kx,
        y: (y + this.safeT) * kx,
        w: w * kx,
        h: h * kx,
        key
      });
    };
    // (5.3) sized from the finger, not the screen: CSS pixels (about 0.18 mm each on a phone). The main button about
    // 2 cm across, the others about 1.4 cm, never below Apple's 44 pt
    const u0 = (this.pxPt || 1.5) * (this.U || 1),
      u = u0 * 0.88 /* (7.10.0, owner) every control 12 % smaller */,
      pad = 9 * u0 /* and nearer the edges */,
      // (5.15.7) the buttons in the one unit: proportional on every screen
      R = 41 * u; /* (7.7.0, owner) the corner a little tighter: the arc further right */
    const cx = W - pad - R,
      cy = H - pad - R; // (5.3.1) small: about 1.3 cm // (5.4) a tablet (no page scaling): 1.3x, so the small buttons reach 44 pt
    const held = this.held || new Set();
    const glyph = (kind, x, y, r) => drawGlyph(ctx, kind, x, y, r * 2.35); // (5.3.3) one set of bold white symbols (glyphs.js)

    // ---- the actions, in fixed places ----
    const ap = g.autopilot,
      sub = g.sub;

    // the near ring: the three things done most (always there, greyed when they can't be done); the top row: the
    // rarer ones, small, beside pause and the bag
    // (5.6) as a mobile RPG's skills: four fixed coins in an arc round the big button (one that cannot be used now is
    // dimmed, never moved), and a quiet row of small round icons along the bottom for the rest
    // (5.7.1) the same four in the sub as in the water, each doing its own job there: the sub's slot lets him out (in
    // the water it calls her), the glow stick, the hand (the station, Dave, selling when she is docked), the lamp.
    // Leaving always works (it used to wait on the prompt, which hides itself after a few seconds)
    // (5.9.0) the ability in the arc's last place: the carried scroll's emblem on a coin of its rarity; a sweep while it
    // recovers, a bright ring running down while it is on
    let AB = this.abilDef || null,
      ABS = abilityState(g);
    // (7.6.71, owner) an empty skill slot: a bare socket, no padlock (nothing is locked); a tap opens the bag
    const SOCKET = (n) => ({ key: 'slotempty', icon: 'none', on: true, empty: true, slotN: n });
    const abil = () => {
      if (!AB) return SOCKET(1);
      const why = whyNot(g, P, AB);
      return {
        key: 'ability',
        icon: 'ab_' + AB.fam,
        look: { tier: AB.tier },
        tint: AB.tier,
        on: !why || why === 'Already running',
        lit: ABS.activeT > 0,
        why,
        abil: true,
        tapKey: cooldownLeft(P) > 0 && !(ABS.activeT > 0) ? 'ability' : null /* (7.4.9) cooling: a tap offers to skip it for pearls */
      };
    };
    // (7.6.71, owner) skill slots 2 and 3, a button each: built and drawn with that slot's state swapped onto the first's
    // places (abilities.js withSlot)
    const skillN = (n) => {
      if (n === 1) return abil();
      const An = this['abilDef' + n] || null;
      if (!An) return SOCKET(n);
      return withSlot(g, P, null, n, () => {
        const Sn = abilityState(g),
          why = whyNot(g, P, An);
        return {
          key: 'ability' + n,
          icon: 'ab_' + An.fam,
          look: { tier: An.tier },
          tint: An.tier,
          on: !why || why === 'Already running',
          lit: Sn.activeT > 0,
          why,
          abil: true,
          slotN: n,
          tapKey: cooldownLeft(P) > 0 && !(Sn.activeT > 0) ? 'ability' + n : null
        };
      });
    };
    const handSub = e.inSub ? (g.subHandF ? 'f' : null) : null; // (7.6.69, owner) docked, nothing but leaving: the hand no longer sells there
    // (5.17.0) the light, in the arc's fourth place in the water and the sub: his lamp while he swims, her lights while he
    // is in her (it moved here from the bottom left corner, which is the stick's alone now)
    const light = () => {
      const on = e.inSub ? !!sub.lightsOn : !!e.lampOn;
      return { key: 'l', icon: 'lamp', on: true, lit: on };
    };
    // (6.5.6) at the Margaret's wheel: the anchor and the way back from the wheel in the arc (on a phone there was no
    // way to do either, so taking the wheel left him stuck there); the stick steers
    const atHelm = !!g.helm && !e.inSub;
    const handBtn = () => {
      // (6.5.0) aboard, this slot is the hand (the big button is only ever the net or the camera): what is in reach
      // (the computer, the bunk, the cabin door); in the cabin with nothing in reach, the way out on deck
      if (aboard) {
        const hOn = !!this.handOn;
        /* (7.1.0) the way out only at the cabin door, and shown as the door there; elsewhere in the cabin the hand, greyed until something is in reach */ return hOn
          ? { key: 'f', icon: this.inCabin ? (this.cabinNear === 'door' ? 'door' : 'hand') : 'cabin', on: true, lit: true, inter: true }
          : { key: 'f', icon: 'hand', on: false, why: 'Nothing in reach', inter: true };
      }
      const tm = g.tapMarks || [],
        hf = tm.some((m) => m.key === 'f'),
        hu = !hf && tm.some((m) => m.key === 'u'),
        hon = hf || hu;
      // (6.1.4) the hand shows what it will do: the ladder, the winch's basket, the sub's hatch; anything else, the hand
      const tgt = tm.find((m) => m.key === (hu ? 'u' : 'f')),
        ctxIcon = tgt && { ladder: 'ladder', winch: 'basket', sub: 'hatch', door: 'cabin' }[tgt.what];
      // (6.3.0) an animal not yet observed, in reach (and nothing else to do here): the slot becomes the eye. Nothing is
      // drawn round the animal: the eye on this button is the only sign
      // (7.5.6, owner) at a hole in the sub's hull the hand is the spanner: held, he mends it
      if (g.repairNear && !e.inSub) return { key: 'r', icon: 'repair', on: true, lit: true, inter: true };
      // (7.6.71, owner) no eye: an animal is observed by tapping it in the water
      // (7.3.9, owner) close to his pet, the hand becomes the pet: a press tells it to stay or to follow again
      if (
        !hon &&
        !g.anyTarget &&
        !(g.prompt && /(^|·\s*)(Hold )?[FR]  /.test(g.prompt)) &&
        g.petC &&
        P.pet &&
        !e.inSub &&
        Math.hypot(g.petC.x - e.x, g.petC.y - e.y) < 2.5 + (g.petC.len || 0)
      )
        return { key: 'petstay', icon: 'pet', on: true, lit: true, inter: true };
      return { key: hu ? 'u' : 'f', icon: ctxIcon || 'hand', on: hon, lit: hon, why: 'Nothing in reach', inter: true };
    };
    // (7.6.71, owner) the arc, top to bottom: the action button, skill 3, skill 2, the mythic slot (skill 1). The lamp (the
    // sub's lights in her) is a small coin above it; the glow sticks are used from the bag. At the wheel, as before
    // (7.6.85, owner) the same four places everywhere (water, sub, deck, cabin, wheel), so nothing jumps when he goes in
    // the water: the action button on top (at the wheel, the way back from it), then the three skills. The small coin
    // above is the lamp (the sub's lights in her); at the wheel, the anchor
    const anchorBtn = { key: 'g', icon: 'anchor', on: true, lit: !!(g.anchored && !g.anchorDir) };
    const A = atHelm
      ? [{ key: 'v', icon: 'door', on: true, lit: true, inter: true }, skillN(3), skillN(2), skillN(1)]
      : e.inSub
        ? [
            handSub
              ? { key: handSub, icon: 'hand', on: true, lit: true, inter: true }
              : { key: 'leavesub', icon: 'leave', on: true, inter: true, tutAlt: g.tutAction && g.tutAction.id === 'leavesub' ? 'f' : null },
            skillN(3),
            skillN(2),
            skillN(1)
          ]
        : [handBtn(), skillN(3), skillN(2), skillN(1)];
    // (5.6.1) under the radar, small and quiet: the journal and the bag, then what else is carried
    const ROW = [
      { key: 'journal', dom: true },
      { key: 'b', icon: 'bag', on: true }
    ]
      .concat(
        // (5.6.9) the journal's coin (HTML) above the bag
        e.inSub
          ? [
              // (5.7.1) in the sub only: the tank room and the autopilot (out of the arc), then the spare air
              {
                key: 'c',
                icon: 'auto',
                on: !sub.imploded && !sub.docked && !g.tutHidePrompts,
                lit: g.homeRun,
                why: g.tutHidePrompts ? 'Not yet' : 'The sub is at the boat'
              }, // (5.16.7) the sub tile's place: autopilot home in the sub, call sub out of it
              { key: 't', icon: 'tank', on: true, badge: g.subTank.some((s) => s.pile) }, // (6.6.2) a red ! while a catch lies on the sub's floor
              { key: 'r', icon: 'air', on: (g.items.airTank || 0) > 0, n: g.items.airTank, away: true }
            ]
          : [
              // (5.16.7) out of the sub, the same place calls her (on deck she is already at the boat)
              {
                key: 'c',
                icon: 'sub',
                on: !sub.imploded && !g.tutHidePrompts && !aboard,
                lit: ap && ap.state === 'coming',
                why: sub.imploded ? 'The sub is lost' : g.tutHidePrompts ? 'Not yet' : 'The sub is at the boat'
              }
            ]
      )
      .concat([
        { key: 'store', icon: 'shop', on: true },
        { key: 'events', icon: 'events', on: true, badge: P ? calState(P).ready : false }
      ]) // (6.4.0) the Shop and Events; the daily gift's "!" when one waits
      .filter((a) => !(a.away && !a.on));
    // (5.5) the button the tutorial wants: ringed, pulsing. (6.5.1) or the Log's step (main.js lessons): a quiet ring, no arrow
    const tutKey = window.__hudTutKey || g.questHint || null;
    this.quietRing = !window.__hudTutKey && !!g.questHint;
    const vis = this.btnVis || (this.btnVis = {});
    // (5.7.5) the tutorial's mark: a warm halo pulsing behind the button, the cream ring breathing out, and a short arrow
    // bobbing toward it from the middle of the screen, so there is no doubt which one
    const halo = (x, y, r, a0 = 1) => {
      const q = 0.5 + 0.5 * Math.sin(g.time * 4.2),
        hr = r * (1.55 + 0.25 * q);
      const hg = ctx.createRadialGradient(x, y, r * 0.6, x, y, hr);
      hg.addColorStop(0, `rgba(226,218,196,${(0.3 * a0 * (0.6 + 0.4 * q)).toFixed(3)})`);
      hg.addColorStop(1, 'rgba(226,218,196,0)'); /* (6.0.5) bone and quiet, not gold */
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(x, y, hr, 0, TAU);
      ctx.fill();
    };
    // (5.8.1) the tutorial's mark: the ring breathing out and a large painted arrow (bronze, a dark edge, a cream lit
    // side) bobbing in toward the button from the middle of the screen. With the spotlight (below) it is drawn again
    // over the darkened screen
    // (6.5.0) sq: a square tile (the menu's), ringed in its own rounded square, not a circle drawn over it
    // (7.7.0, owner) the tutorial's light on a button, over its rim: a soft bone light hugging the edge, breathing slowly,
    // added (lighter) so it brightens the rim instead of painting a band over it
    const ringLight = (x, y, r, sq = false) => {
      const q = 0.5 + 0.5 * Math.sin(g.time * 3.2);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const rg = ctx.createRadialGradient(x, y, r * 0.78, x, y, r * (1.32 + 0.1 * q));
      rg.addColorStop(0, 'rgba(236,226,198,0)');
      rg.addColorStop(0.42, `rgba(236,226,198,${(0.16 + 0.14 * q).toFixed(3)})`);
      rg.addColorStop(0.62, `rgba(236,226,198,${(0.1 + 0.08 * q).toFixed(3)})`);
      rg.addColorStop(1, 'rgba(236,226,198,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      if (sq) ctx.roundRect(x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8, r * 0.4);
      else ctx.arc(x, y, r * 1.45, 0, TAU);
      ctx.fill();
      ctx.restore();
    };
    const ring = (x, y, r, spot = false, sq = false) => {
      if (!spot) {
        this.tutTarget = { x, y, r, sq };
      }

      if (!spot) halo(x, y, r); // (6.0.5) behind the button only: over the dark the button must stay readable
      // (7.7.0, owner) the rim's light is laid after the button itself (ringLight, from btn), over its dark edge: drawn under
      // it, the button's own dark rim showed through as a black outline; no drifting dots (they read as drawn circles)
      // the arrow (not for the Log's quiet ring)
      if (this.quietRing) return;
      const es = g.earlScr && !this.inCabin ? g.earlScr : null,
        ox = es ? es[0] * W : W * 0.5,
        oy = es ? es[1] * H : H * 0.45; /* (6.5.6) on the line from Earl to the button, not from the screen's middle */
      // (7.2.8) Earl's pointing glove (assets/ui/icons/tut-point.png), its fingertip just short of the button's edge on the
      // line from Earl, tapping slowly toward it every 1.5 s; no outline, only its shadow
      // it comes in from the free side: of the angles near Earl's line, the first where the glove covers no other button
      const G = 71 * u /* (7.3.0) 15 % bigger */,
        ph = (g.time / 1.5) % 1,
        tap = ph < 0.22 ? Math.sin((ph / 0.22) * Math.PI) : 0,
        kx0 = W / innerWidth,
        others = (this.prevHots || []).filter((q) => Math.hypot(q.x + q.w / 2 - x / kx0, q.y + q.h / 2 - y / kx0) > 4);
      // the angle (near Earl's line) and the reach (the fingertip at the button's edge, or in a crowded corner resting on its
      // rim) that cover the other buttons least; ties go to the line from Earl
      const a0 = Math.atan2(y - oy, x - ox),
        cost = (an, rc) => {
          const gx = x - Math.cos(an) * (rc + G * 0.5),
            gy = y - Math.sin(an) * (rc + G * 0.5);
          // off the screen's edge: worst of all
          let c = 4 * (Math.max(0, G * 0.55 - gx) + Math.max(0, gx - (W - G * 0.55)) + Math.max(0, G * 0.55 - gy) + Math.max(0, gy - (H - G * 0.55)));
          for (const q of others)
            c += Math.max(
              0,
              (Math.max(q.w, q.h) * kx0) / 2 + G * 0.3 - Math.hypot(q.x * kx0 + (q.w * kx0) / 2 - gx, q.y * kx0 + (q.h * kx0) / 2 - gy)
            );
          return c;
        };
      let ang = a0,
        best = Infinity,
        reachK = 1;
      for (const rk of [1, 0.8, 0.62])
        for (let i = 0; i < 49; i++) {
          const k = (i % 2 ? 1 : -1) * Math.ceil(i / 2),
            an = a0 + k * 0.13,
            c = cost(an, (sq ? r * 1.12 : r) * rk) + Math.abs(k) * 0.4 + (1 - rk) * 30;
          if (c < best - 0.01) {
            best = c;
            ang = an;
            reachK = rk;
          }
        }
      const reach = (sq ? r * 1.12 : r) * reachK + (reachK < 1 ? 0 : 7 * u) - tap * 6 * u,
        tx = x - Math.cos(ang) * reach,
        ty = y - Math.sin(ang) * reach;
      if (TUT_POINT.complete && TUT_POINT.naturalWidth) {
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(ang - Math.PI / 2);
        ctx.drawImage(TUT_POINT, -G * 0.451, -G * 0.883, G, G);
        ctx.restore();
      }
      ctx.restore();
    };
    // (5.6.9) a padlock over a coin that is locked: dark bronze, a cream edge
    const padlock = (x, y, k) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.lineJoin = 'round';
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath();
      ctx.arc(0, 0, k * 1.05, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#0c0b08';
      ctx.lineWidth = k * 0.34;
      ctx.beginPath();
      ctx.arc(0, -k * 0.18, k * 0.36, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = '#b9ab84';
      ctx.lineWidth = k * 0.16;
      ctx.stroke();
      ctx.fillStyle = '#8a7650';
      ctx.strokeStyle = '#0c0b08';
      ctx.lineWidth = k * 0.1;
      ctx.beginPath();
      ctx.roundRect(-k * 0.55, -k * 0.2, k * 1.1, k * 0.8, k * 0.12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1a1610';
      ctx.beginPath();
      ctx.arc(0, k * 0.12, k * 0.12, 0, TAU);
      ctx.fill();
      ctx.fillRect(-k * 0.05, k * 0.12, k * 0.1, k * 0.26);
      ctx.restore();
    };
    // (5.7.0) a press you can see: the coin sinks and lights up (coins.js 'press'), and a ring of light runs out from it
    const pa = this.pressAt || (this.pressAt = {}),
      was = this.wasHeld || (this.wasHeld = new Set()),
      nowT = performance.now();
    const pressFx = (key, x, y, r) => {
      const dn = held.has(key);
      if (dn && !was.has(key)) pa[key] = nowT;
      const k = pa[key] ? (nowT - pa[key]) / 320 : 2;
      if (k < 1) {
        ctx.save();
        halo(x, y, r, 0.35 * (1 - k));
        ctx.strokeStyle = `rgba(255,236,196,${(0.4 * (1 - k)).toFixed(3)})`;
        ctx.lineWidth = (2.2 - 1.6 * k) * u;
        ctx.beginPath();
        ctx.arc(x, y, r * (1 + 0.35 * k), 0, TAU);
        ctx.stroke();
        ctx.restore();
      } // (5.10.8) a soft ripple, not a flash
      return dn;
    };
    const LIT_ART = new Set(['lamp', 'glow', 'sprint']); // their pictures change when on
    // (6.5.0) the interact button is the one pressed most and the one that changes (ladder, hatch, door, eye...): it
    // wears a heavier ring than the rest, knurled brass with four rivets, like the bezel round a helmet's porthole. With
    // something in reach a faint warm light shows round its rim, so a change is noticed without anything shouting
    const bezel = (x, y, r, warm, down) => {
      // (6.5.1) inside the coin's own edge (the same size as the others), worn gunmetal, not gold
      const R1 = r * 0.84,
        R2 = r * 1.0,
        Rm = (R1 + R2) / 2;
      // (9.2.1) the band, its knurling and rivets made once and shaped by the coin's own outline (coins.js shapedPiece): the
      // notches run through it because the coin's edge folds in, not because anything is cut away afterwards
      const pc = shapedPiece(
        'bezel',
        r,
        (q) => {
          const bg = q.createLinearGradient(-R2, -R2, R2 * 0.6, R2);
          bg.addColorStop(0, '#77756c');
          bg.addColorStop(0.45, '#46453f');
          bg.addColorStop(1, '#22221e');
          q.beginPath();
          q.arc(0, 0, R2, 0, TAU);
          q.arc(0, 0, R1, 0, TAU, true);
          q.fillStyle = bg;
          q.fill('evenodd');
          q.lineWidth = Math.max(1, 0.9 * u);
          q.strokeStyle = 'rgba(10,10,8,0.85)';
          q.beginPath();
          q.arc(0, 0, R1, 0, TAU);
          q.stroke();
          // the knurling: fine ticks round the band, a faint bronze in the worn ones, lit from the top left
          const n = 48;
          for (let i = 0; i < n; i++) {
            const a2 = (i / n) * TAU,
              c = Math.cos(a2),
              s2 = Math.sin(a2),
              lit = 0.5 - 0.5 * Math.cos(a2 + Math.PI * 0.75);
            q.strokeStyle = i % 3 ? `rgba(14,14,12,${(0.3 + 0.3 * (1 - lit)).toFixed(3)})` : `rgba(140,116,80,${(0.1 + 0.18 * lit).toFixed(3)})`;
            q.lineWidth = Math.max(0.7, 0.7 * u);
            q.beginPath();
            q.moveTo(c * (R1 + 1 * u), s2 * (R1 + 1 * u));
            q.lineTo(c * (R2 - 1 * u), s2 * (R2 - 1 * u));
            q.stroke();
          }
          for (let i = 0; i < 4; i++) {
            const a2 = Math.PI / 4 + (i * Math.PI) / 2,
              rx = Math.cos(a2) * Rm,
              ry = Math.sin(a2) * Rm,
              rr = (R2 - R1) * 0.36;
            const rg = q.createRadialGradient(rx - rr * 0.35, ry - rr * 0.35, rr * 0.1, rx, ry, rr);
            rg.addColorStop(0, '#b4b0a4');
            rg.addColorStop(1, '#3a3934');
            q.fillStyle = rg;
            q.beginPath();
            q.arc(rx, ry, rr, 0, TAU);
            q.fill();
            q.strokeStyle = 'rgba(10,10,8,0.7)';
            q.lineWidth = Math.max(0.5, 0.5 * u);
            q.stroke();
          }
        },
        { line: 'line_top', lineCol: 'rgba(220,214,196,0.3)', shadow: 0 }
      );
      const dy = down ? 1 * u : 0;
      ctx.drawImage(pc, x - pc.half, y + dy - pc.half);
      // something in reach: a thin warm line of light just inside the ring, breathing slowly (never a glow over the picture)
      if (warm) {
        ctx.save();
        slotClipOut(ctx, x, y + dy, r);
        const q2 = 0.5 + 0.5 * Math.sin(g.time * 2.4);
        ctx.strokeStyle = `rgba(232,200,146,${(0.4 + 0.35 * q2).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.2, 1.5 * u);
        ctx.beginPath();
        ctx.arc(x, y + dy, R1 - 1.2 * u, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
    };
    const btn = (a, x, y, r) => {
      if (g.prisoner && !a.prisoned)
        a = {
          ...a,
          on: false,
          lit: false,
          badge: false,
          n: 0,
          why: '',
          prisoned: true
        }; /* (8.9.5, owner: "action wheel locked... all skills locked") in the cage every button keeps its place and is greyed */
      if (a.slotN > 1 && a.abil && !a.inN)
        return withSlot(g, P, null, a.slotN, () => {
          const s1 = AB,
            s2 = ABS;
          AB = this['abilDef' + a.slotN];
          ABS = abilityState(g);
          try {
            return btn({ ...a, inN: true }, x, y, r);
          } finally {
            AB = s1;
            ABS = s2;
          }
        });
      if (a.abil && g.casting && (a.slotN || 1) === g.casting.slot) {
        const ct = g.time - g.casting.t0,
          k = Math.min(1, ct / 0.3) * 0.45; /* (10.26.0) a cast is calm now and may take four seconds: the button only trembles */
        x += Math.sin(ct * 57) * r * 0.03 * k;
        y += Math.cos(ct * 43) * r * 0.02 * k;
      } // (9.13.1, owner) heating, the skill's button shakes, harder toward the end
      if (a.empty) {
        // (7.6.71, owner) an empty skill slot: a bare socket sunk into the panel (dark, its lip lit from above), nothing on it
        // (9.2.1) shaped by the coins' own outline, made once (coins.js shapedPiece): a dark sunk floor, the rim's band and a bone
        // lining running into every notch, its inner shadow under the top rim; nothing on it
        const dn = pressFx('slotempty' + a.slotN, x, y, r),
          pc = shapedPiece(
            'socket' + (dn ? 'd' : ''),
            r,
            (q) => {
              const sg = q.createRadialGradient(0, r * 0.25, r * 0.2, 0, 0, r);
              sg.addColorStop(0, dn ? 'rgba(24,30,28,0.62)' : 'rgba(18,24,22,0.48)');
              sg.addColorStop(1, 'rgba(6,9,9,0.66)');
              q.fillStyle = sg;
              q.beginPath();
              q.arc(0, 0, r * 1.05, 0, TAU);
              q.fill();
              q.strokeStyle = 'rgba(0,0,0,0.5)';
              q.lineWidth = 3 * u;
              q.beginPath();
              q.arc(0, 1.5 * u, r * 0.84, Math.PI * 1.1, Math.PI * 1.9);
              q.stroke(); // its inner shadow under the top rim
            },
            { line: 'line_full', lineCol: 'rgba(214,206,178,0.55)' /* (7.6.78, owner) the rim a little bright: empty, not missing */, shadow: 0.3 }
          );
        ctx.drawImage(pc, x - pc.half, y - pc.half);
        /* (9.0.0, owner's agreed plan: "empty skill slots bare sockets") the engraved scroll on the socket's floor is gone: it read as a "?" icon */
        return;
      } /* (7.6.94, owner) an empty socket does nothing when tapped */
      if (a.dom) {
        this.journalAt = { x: (x + this.safeL) * kx, y: (y + this.safeT) * kx, r: r * kx };
        this.journalR = r * kx;
        return;
      } // (5.6.9) the journal's HTML coin is placed here by main.js
      const down = pressFx(a.key, x, y, r);
      // one that comes and goes rises in (and sinks away) over a fifth of a second rather than blinking
      if (a.away) {
        const v0 = vis[a.key] ?? 0,
          v = (vis[a.key] = clamp(v0 + (a.on ? 1 : -1) * dt * 6, 0, 1));
        if (v <= 0.01) return;
        r *= 0.7 + 0.3 * (1 - (1 - v) * (1 - v));
        ctx.save();
        ctx.globalAlpha *= v;
      } else ctx.save();
      const want = (tutKey === a.key || (a.tutAlt && tutKey === a.tutAlt)) && a.on;
      if (want) {
        ring(x, y, r, false, !!a.tile);
      } // (7.7.0, owner) no swelling: the pulse is in its light (the scaled button's dark rim flickered as an outline)
      // (5.7.5) one that cannot be used now sits back: smaller and fainter
      /* (5.17.0) one that cannot be used now keeps its size: its greyed face says it */
      // (5.10.10) in its jaws the layout stays put: everything that cannot help goes dim, and a ready Tidewarden wakes:
      // saturated, a slow warm swell behind it. The same swell shows whenever the Tidewarden can be used.
      const tideReady = a.abil && AB && AB.tide && (this.inKill ? this.killTide : a.on && !a.lit);
      if (this.inKill && !tideReady) {
        ctx.globalAlpha *= 0.32;
      }
      if (tideReady) {
        const q = 0.5 + 0.5 * Math.sin(g.time * 3.4),
          gr = r * (1.25 + 0.12 * q);
        const tg = ctx.createRadialGradient(x, y, r * 0.8, x, y, gr);
        tg.addColorStop(0, `rgba(196,150,86,${(0.28 + 0.22 * q).toFixed(3)})`);
        tg.addColorStop(1, 'rgba(196,150,86,0)');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.arc(x, y, gr, 0, TAU);
        ctx.fill();
        r *= 1 + 0.05 * q;
      }
      // (5.5.6) the bag gives a tug as something new goes into it
      if (a.key === 'b' && window.__bagTug) {
        const k = (performance.now() - window.__bagTug) / 450;
        if (k > 0 && k < 1) {
          const s2 = 1 + 0.22 * Math.sin(k * Math.PI) * (1 - k * 0.5);
          ctx.translate(x, y);
          ctx.scale(s2, s2);
          ctx.translate(-x, -y);
        }
      }
      if (a.row) {
        // the bottom row: a small dark round, its symbol in bone (as the menus' icons are)
        ctx.fillStyle = down ? 'rgba(4,8,8,0.8)' : 'rgba(6,10,10,0.55)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = a.lit ? 'rgba(236,224,190,0.85)' : 'rgba(230,222,196,0.22)';
        ctx.lineWidth = 1.4 * u;
        ctx.stroke();
        ctx.globalAlpha *= a.on ? 0.92 : 0.4;
        glyph(a.icon, x, y + (down ? 1 * u : 0), r * 0.4);
      } else if (a.tile) {
        drawTile(ctx, x, y, r, a.icon, down ? 'press' : this.inKill || !a.on ? 'off' : 'on', !!a.badge); // (5.15.7) the menu's square tiles
        if (!a.on && !this.inKill) padlock(x + r * 0.5, y + r * 0.5, r * 0.4);
      } // (7.5.0, owner) one that cannot be used now carries a padlock; tapped, it still says why
      else {
        if (a.inter && a.on && a.lit && !this.inKill) {
          const q = 0.5 + 0.5 * Math.sin(g.time * 2.4),
            R0 = r * 0.92,
            R3 =
              r *
              (1.34 +
                0.06 *
                  q); /* (6.5.6) something in reach: a soft warm glow round the button, behind it (the thin line inside its ring read as an outline cut off) */
          const hg = ctx.createRadialGradient(x, y, R0, x, y, R3);
          hg.addColorStop(0, `rgba(226,196,146,${(0.34 + 0.16 * q).toFixed(3)})`);
          hg.addColorStop(1, 'rgba(226,196,146,0)');
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.arc(x, y, R3, 0, TAU);
          ctx.fill();
        }
        drawCoin(
          ctx,
          x,
          y,
          r,
          a.icon,
          down ? 'press' : tideReady ? 'lit' : this.inKill || !a.on ? 'off' : a.lit && !a.inter ? 'lit' : 'on',
          a.inter
            ? { ...(a.look || {}), k: a.icon === 'hand' ? 0.92 : 1.15 } /* (6.5.6) the hand smaller: it outsized the others */
            : a.lit && LIT_ART.has(a.icon)
              ? { lit: true }
              : a.look,
          a.tint,
          !a.row
        );
      } /* (9.0.0) the arc's coins slotted */ /* (6.5.1) the interact button: its picture larger, never the lit face (its glow says it) */
      if (a.inter) bezel(x, y, r, false, down);
      if (want) ringLight(x, y, r, !!a.tile); // (7.7.0) the tutorial's light over the rim, after the button
      if (a.lock) padlock(x + r * 0.42, y + r * 0.42, r * 0.42);
      if (a.key === 'b' && (P.bagGot || 0) > (P.bagSeenAt || 0)) {
        // (5.9.6) something new in the bag: a red "!" at its top right, as games do
        drawBang(ctx, x + r * 0.7, y - r * 0.62, r * 0.5);
      } /* (7.5.0, owner) the same badge as every tile's */
      if (a.abil && AB.tier === 'legendary') legendMotes(ctx, x, y, r * 1.8, r * 1.8, g.time, 3);
      if (a.abil && AB.tier === 'mythical') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 11; i++) {
          const ph = (g.time * (0.22 + (i % 4) * 0.05) + i * 0.091) % 1,
            px = x + Math.sin(i * 2.4 + g.time * 0.7) * r * 0.75,
            py = y + r * 0.7 - ph * r * 2;
          ember(
            ctx,
            px,
            py,
            Math.max(4, r * 0.2),
            Math.max(1.2, r * 0.05),
            -Math.PI / 2 + Math.sin(g.time * 2 + i) * 0.3,
            Math.sin(Math.PI * ph) * 0.8
          );
        }
        ctx.restore();
      } // (7.4.15, 7.4.24) a mythical's embers, slivers not dots // (5.9.1) a legendary's sparks; (5.10.8) fewer, closer
      // (7.5.6, owner) a dash's charges, once one is used: a segment each round the button, the ones left lit in bone, the
      // used ones dark; the lit ones thin as the 20 s to use them runs out
      if (a.abil && AB && AB.dash && AB.charges && ABS.charges > 0) {
        const N = AB.charges,
          left = ABS.charges,
          gap = 0.16,
          seg = TAU / N,
          R1 = r * 1.16,
          k = clamp((ABS.chargeT || 0) / 20, 0, 1);
        ctx.save();
        ctx.lineCap = 'butt';
        for (let i = 0; i < N; i++) {
          const a0 = -Math.PI / 2 + i * seg + gap / 2,
            a1 = a0 + seg - gap,
            lit = i < left;
          ctx.strokeStyle = 'rgba(6,8,8,0.7)';
          ctx.lineWidth = 5.2 * u;
          ctx.beginPath();
          ctx.arc(x, y, R1, a0, a1);
          ctx.stroke();
          ctx.strokeStyle = lit ? `rgba(232,224,198,${(0.55 + 0.4 * k).toFixed(3)})` : 'rgba(120,116,100,0.28)';
          ctx.lineWidth = (lit ? 1.6 + 1.8 * k : 1.6) * u;
          ctx.beginPath();
          ctx.arc(x, y, R1, a0, a1);
          ctx.stroke();
        }
        ctx.restore();
      }
      // (7.6.4, owner) the swap chip on the skill button's upper left rim, as on the net: the second scroll's coin (its own
      // light rising inside it while it still runs); with no second scroll, a greyed scroll behind a padlock
      // (7.6.7, owner) on its upper right rim, as the camera chip sits on the net's: sized and placed to clear the hand above
      // (7.6.15, owner) the camera chip's size (16): it may overlap the hand's rim a little; the skill's ring is cut away behind it
      this.chipCut = null; // (7.6.71, owner) no swap chip: the second skill has its own button
      // (7.6.3, owner) charges loaded on the scroll: their count in bone at the button's foot, left (the glow stick's count
      // sits at the top right); a small notch a charge under it, up to ten
      // (7.6.15, owner) no "×N": a lit bead for each loaded charge, set along the outside of the button's left rim (clear of
      // the chip at its upper right and the lamp below), as rivets on its edge; one goes dark as a charge is spent
      // (7.6.16, owner) not beads: an arc cut into segments along the outside of the left rim, one segment a slot the scroll
      // can hold; the loaded ones lit in bone, the spent ones a dark groove
      if (a.abil && AB && !this.inKill) {
        ctx.save();
        /* (7.6.71, owner) every skill shows its charge bar, empty grooves when none are loaded */ const cap = Math.max(
            1,
            Math.min(10, AB.maxLoad || (AB.tier === 'legendary' || AB.tier === 'mythical' ? 10 : 5))
          ),
          n = Math.min(cap, AB.loaded || 0),
          rb = r * 1.17,
          span = (122 * Math.PI) / 180,
          from =
            Math.atan2(y - cy, x - cx) +
            span /
              2 /* (7.6.71, owner) shorter, and on the coin's outer side (away from the big one), where no other coin sits: it was cut off by the coin below */ /* (7.6.17, owner) longer, from the top of the rim down its left side */,
          gap = Math.min((5 * Math.PI) / 180, (span / cap) * 0.3),
          seg = (span - gap * (cap - 1)) / cap;
        ctx.lineCap = 'butt';
        for (let i = 0; i < cap; i++) {
          const a1 = from - i * (seg + gap),
            a2 = a1 - seg,
            lit = i < n;
          ctx.strokeStyle = 'rgba(6,8,8,0.78)';
          ctx.lineWidth = 4.6 * u;
          ctx.beginPath();
          ctx.arc(x, y, rb, a2, a1);
          ctx.stroke();
          if (lit) {
            ctx.strokeStyle = 'rgba(240,228,196,0.22)';
            ctx.lineWidth = 5.4 * u;
            ctx.beginPath();
            ctx.arc(x, y, rb, a2, a1);
            ctx.stroke();
            ctx.strokeStyle = '#e8dcb8';
            ctx.lineWidth = 2.4 * u;
            ctx.beginPath();
            ctx.arc(x, y, rb, a2, a1);
            ctx.stroke();
          } else {
            ctx.strokeStyle = 'rgba(120,112,92,0.35)';
            ctx.lineWidth = 1.4 * u;
            ctx.beginPath();
            ctx.arc(x, y, rb, a2, a1);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      const cut = a.abil && this.chipCut;
      if (cut) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - r * 3, y - r * 3, r * 6, r * 6);
        ctx.arc(cut.x, cut.y, cut.r, 0, TAU);
        ctx.clip('evenodd');
      } // (7.6.15) the ring stops at the chip
      if (a.abil) {
        const cd0 = AB.loaded > 0 ? 0 : cooldownLeft(P) /* (7.35.0, owner) with charges only the short wait shows */,
          mn0 = minLeft(P),
          cdl = Math.max(cd0, mn0),
          tot = cd0 >= mn0 ? (AB.dur || 0) + (AB.cd || 0) : MIN_CD; // (7.6.47) the 15 s floor shows as a cooldown too
        if (ABS.activeT > 0) {
          const rr = r * 0.82;
          ctx.strokeStyle = 'rgba(4,6,6,0.35)';
          ctx.lineWidth = 4.4 * u;
          ctx.beginPath();
          ctx.arc(x, y, rr, 0, TAU);
          ctx.stroke();
          /* its dark track */ ctx.strokeStyle = 'rgba(214,206,182,0.5)';
          /* (7.6.71, owner) one bone ring for every rarity, thick and quiet, set inside the rim: the button keeps its size and touches nothing beside it */ ctx.lineWidth =
            3.4 * u;
          ctx.beginPath();
          ctx.arc(x, y, rr, -Math.PI / 2, -Math.PI / 2 + TAU * (ABS.activeT / Math.max(0.01, ABS.maxT)));
          ctx.stroke();
        } else if (cdl > 0 && tot > 0 && !(AB.charges && ABS.charges > 0)) {
          ctx.fillStyle = 'rgba(4,6,6,0.6)';
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.arc(x, y, r * 0.92, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, cdl / tot));
          ctx.closePath();
          ctx.fill();
          // (5.16.0) a small painted hourglass and the time left in the middle of the greyed coin ("7h 42m", "38s")
          drawHourglass(ctx, x, y - r * 0.2, r * 0.3);
          ctx.font = `700 ${Math.max(10 * u, r * 0.38)}px ${HUDT}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#efe8d2';
          ctx.shadowColor = '#000';
          ctx.shadowBlur = 3 * u;
          ctx.fillText(fmtLeft(cdl), x, y + r * 0.34);
          ctx.shadowBlur = 0;
        }
      }
      if (cut) ctx.restore();
      if (a.n > 1 && !a.lock) {
        ctx.font = `700 ${12 * u}px ${HUDT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ece6d2';
        ctx.shadowColor = '#000';
        ctx.shadowBlur = 3 * u;
        ctx.fillText(String(a.n), x + r * 0.72, y - r * 0.72);
      }
      if (a.bar && g.promptBar != null && a.on) {
        ctx.strokeStyle = 'rgba(244,246,240,0.95)';
        ctx.lineWidth = 3.5 * u;
        ctx.beginPath();
        ctx.arc(x, y, r * 0.62, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(g.promptBar, 0, 1));
        ctx.stroke();
      }
      ctx.restore();
      if (a.away && !a.on) return; // going: no longer pressable
      hot(x - r, y - r, r * 2, r * 2, a.on ? a.key : a.tapKey || 'msg:' + (a.why || 'Not now'));
    };
    const r = 26 * u,
      rho0 = R + r + 9 * u,
      stepA = 2 * Math.asin((r + 1.5 * u) / rho0),
      // (7.6.71, owner) one tight arc hugging the big coin, nearly rim to rim, and centred on the corner's diagonal so the top coin stands as far
      // from the right edge as the lamp does from the bottom
      mid = (-135 * Math.PI) / 180;
    this.arcTop = cy - rho0 - r; // (5.15.6) where the corner of buttons begins: the radar stops above it
    {
      const kept = A.filter(Boolean);
      A.length = 0;
      A.push(...kept);
    } // (5.15.7) an empty place (the deck's old Dive in) leaves no gap
    A.forEach((a, i) => {
      const ang = mid + ((A.length - 1) / 2) * stepA - i * stepA;
      btn(a, cx + Math.cos(ang) * rho0, cy + Math.sin(ang) * rho0, r);
    });
    // (7.6.71, owner) in the water the lamp is a smaller coin above the arc's top one (its old place is the second skill's)
    if (A.length) {
      const a0 = mid + ((A.length - 1) / 2) * stepA,
        tx = cx + Math.cos(a0) * rho0,
        ty = cy + Math.sin(a0) * rho0,
        rl = r * 0.72,
        ly = ty - r - 7 * u - rl;
      btn(atHelm ? anchorBtn : light(), tx + r - rl, ly, rl);
      /* right-aligned with the coin under it */ this.arcTop = ly - rl;
      // (7.10.0, owner) the glow's own switch, only when worn gear gives off light: much smaller than the lamp, beside it and
      // a little lower, into the arc's gap; three pinpricks of light; on, a faint light rising inside it (no ring)
      if (e.biolumHas && !e.inSub && !aboard && !atHelm) {
        /* (7.34.1, owner) half as big again, and placed so its gap to the lamp and to the coin under the lamp both equal the lamp's own gap to that coin (one even spacing in the corner) */
        const br = 12 * u0,
          gp = ty - r - (ly + rl),
          Lx = tx + r - rl,
          d1 = rl + br + gp,
          d2 = r + br + gp,
          dd = Math.hypot(tx - Lx, ty - ly),
          aa = (d1 * d1 - d2 * d2 + dd * dd) / (2 * dd),
          hh = Math.sqrt(Math.max(0, d1 * d1 - aa * aa)),
          mx = Lx + (aa * (tx - Lx)) / dd,
          my = ly + (aa * (ty - ly)) / dd;
        const c1 = [mx + (hh * (ty - ly)) / dd, my - (hh * (tx - Lx)) / dd],
          c2 = [mx - (hh * (ty - ly)) / dd, my + (hh * (tx - Lx)) / dd],
          [bx, by] = c1[0] < c2[0] ? c1 : c2,
          on = !!e.biolum,
          dn = pressFx('bio', bx, by, br);
        ctx.save();
        const gg = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.4, 0.5, bx, by, br);
        gg.addColorStop(0, dn ? 'rgba(54,56,48,0.95)' : 'rgba(70,72,64,0.9)');
        gg.addColorStop(1, 'rgba(26,28,24,0.9)');
        ctx.fillStyle = gg;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(120,116,100,0.7)';
        ctx.lineWidth = 1 * u0;
        ctx.stroke();
        if (on) {
          const ig = ctx.createRadialGradient(bx, by, 0, bx, by, br);
          ig.addColorStop(0, 'rgba(150,190,200,0.34)');
          ig.addColorStop(1, 'rgba(150,190,200,0)');
          ctx.fillStyle = ig;
          ctx.fill();
        }
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = on ? '#e8f0f0' : 'rgba(200,204,196,0.45)';
          ctx.beginPath();
          ctx.arc(bx + (i - 1) * 4.8 * u0, by + (i === 1 ? -1.8 : 0.9) * u0, 1.2 * u0, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
        hot(bx - br - 6 * u0, by - br - 6 * u0, br * 2 + 12 * u0, br * 2 + 12 * u0, 'bio');
      }
    }
    // (5.6.8) the top left is what is his: a painted stack of banknotes and the sum (no coin round it, as it is not a
    // button), the journal's coin beside it (HTML, placed by main.js at this.journalAt). The settings coin goes to the
    // top right corner, where a phone game keeps it; the depth moves left to make room (this.gearSpace)
    {
      // (7.10.0, owner) the anglerfish plate (hud_plate.js) in place of the money's steel plate
      const plusStud = (qx, qy, key, QR) => {
        const qr = QR;
        ctx.save();
        const pd = pressFx(key, qx, qy, qr),
          oy = pd ? 0.9 * u : 0;
        {
          const im = piece('plus_stud');
          if (im) {
            ctx.restore();
            ctx.save();
            /* (7.13.4, owner) the painted stud from the owner's picture: pressed, it sinks and brightens */ if (pd) ctx.filter = 'brightness(1.25)';
            ctx.drawImage(im, qx - qr, qy - qr + oy, qr * 2, qr * 2);
            ctx.restore();
            hot(qx - qr - 6 * u, qy - qr - 6 * u, qr * 2 + 12 * u, qr * 2 + 12 * u, key);
            return;
          }
        }
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = 4 * u;
        ctx.shadowOffsetY = (pd ? 0.6 : 1.8) * u;
        ctx.fillStyle = '#1b1e15';
        ctx.beginPath();
        ctx.arc(qx, qy + oy * 0.4, qr + 1.6 * u, 0, TAU);
        ctx.fill();
        ctx.restore();
        ctx.save();
        const sg = ctx.createRadialGradient(qx - qr * 0.35, qy - qr * 0.45 + oy, qr * 0.1, qx, qy + oy, qr);
        sg.addColorStop(0, pd ? '#6a6a48' : '#8f8a5e');
        sg.addColorStop(0.55, pd ? '#4b4c34' : '#5f6143');
        sg.addColorStop(1, '#2c2f20');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(qx, qy + oy, qr, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(232,222,190,0.35)';
        ctx.lineWidth = 1.2 * u;
        ctx.beginPath();
        ctx.arc(qx, qy + oy, qr - 1.2 * u, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke(); // the lit upper rim
        ctx.strokeStyle = 'rgba(8,9,6,0.9)';
        ctx.lineWidth = 1.1 * u;
        ctx.beginPath();
        ctx.arc(qx, qy + oy, qr, 0, TAU);
        ctx.stroke();
        const k = qr * 0.5;
        ctx.lineCap = 'round';
        ctx.lineWidth = 3.2 * u;
        ctx.strokeStyle = 'rgba(10,10,6,0.55)';
        ctx.beginPath();
        ctx.moveTo(qx - k, qy + oy + 0.8 * u);
        ctx.lineTo(qx + k, qy + oy + 0.8 * u);
        ctx.moveTo(qx, qy - k + oy + 0.8 * u);
        ctx.lineTo(qx, qy + k + oy + 0.8 * u);
        ctx.stroke(); // the cross's shadow
        ctx.lineWidth = 2.6 * u;
        ctx.strokeStyle = '#ece4cc';
        ctx.beginPath();
        ctx.moveTo(qx - k, qy + oy);
        ctx.lineTo(qx + k, qy + oy);
        ctx.moveTo(qx, qy - k + oy);
        ctx.lineTo(qx, qy + k + oy);
        ctx.stroke();
        ctx.restore();
        hot(qx - qr - 6 * u, qy - qr - 6 * u, qr * 2 + 12 * u, qr * 2 + 12 * u, key);
      };
      // (8.5.2, owner: "literally the dropdown menu, the marked eye... and the profile, everything goes") in the first half of a squid
      // fight the whole of what is his leaves the screen (the plate with its portrait, bars and money, and the menu's column
      // under it), eased out and back; nothing there answers a tap while it is away
      const calmK = (this.calmK = clamp((this.calmK || 0) + ((g.fightCalm ? 1 : -1) * (dt || 0.016)) / 0.6, 0, 1)),
        hotsBefore = this.hots.length;
      ctx.save();
      ctx.globalAlpha *= 1 - calmK;
      const PL = drawPlate(this, ctx, g, u0 * 0.85, dt, { plus: plusStud });
      // (7.10.8, owner) the plate 15 % smaller than the mock-up
      this.plateAt = performance.now(); /* (9.9.1) the eye is drawn only while the plate is */
      // (7.10.0, owner) the portrait opens the profile page (the pause, settings, the look, the name)
      hot(PL.cx - PL.R, PL.cy - PL.R, PL.R * 2, PL.R * 2, 'profile');
      window.__hudPortraitX = (PL.cx + this.safeL) * kx;
      // (7.34.1) the joystick never grows on the plate
      window.__hudPlateRect = [(PL.x0 + this.safeL) * kx, (PL.y0 + this.safeT) * kx, (PL.right - PL.x0) * kx, (PL.bottom - PL.y0) * kx];
      this.plate = PL;
      this.plateSeen = true;
      this.moneyTextX = PL.sumEnd;
      this.moneyRowBottom = PL.bottom;
      this.moneyAt = {
        x: (PL.x0 + 300 * PL.K + this.safeL) * kx,
        y: (PL.bottom + 2 * u + this.safeT) * kx
      }; /* (7.10.1) a sum paid shows under the money row, never over the pearls */
      const nowP = performance.now() / 1000,
        FL = (this.pFly || []).filter((f) => nowP - f.t0 < 1.5);
      this.pFly = FL;
      const pend = FL.reduce((a, f) => a + Math.round(f.n * (1 - Math.min(1, Math.max(0, (nowP - f.t0 - 0.55) / 0.7)))), 0);
      {
        const pr = PL.pearlAt.r,
          py = PL.pearlAt.y,
          im = piece('pearl_hud') || hudIcon('pearl') /* (7.13.4) the owner's painted pearl */,
          ptxt = String(Math.max(0, Math.floor((P.pearls || 0) - pend)).toLocaleString('en-US'));
        ctx.save();
        ctx.font = PL.sumFont || `700 ${10.5 * u}px ${HUDF}`;
        const ptx = PL.countX,
          pcx = ptx + ctx.measureText(ptxt).width + 7 * PL.K + pr /* (10.19.1, owner) the pearl after its count */,
          ps = piece('pearl_hud') ? 1 : 1.2;
        if (im) {
          const bump = FL.some((f) => {
            const k = nowP - f.t0;
            return k > 0.6 && k < 1.35;
          })
            ? 1 + 0.12 * Math.sin(nowP * 30)
            : 1;
          ctx.drawImage(im, pcx - pr * ps * bump, py - pr * ps * bump, pr * 2 * ps * bump, pr * 2 * ps * bump);
        }
        if (im && FL.length) {
          const T = ctx.getTransform(),
            LW = ctx.canvas.width / (T.a || 1),
            LH = ctx.canvas.height / (T.d || 1),
            sx = LW / 2,
            sy = LH * 0.36;
          for (const f of FL) {
            const k = nowP - f.t0,
              ap = Math.min(1, k / 0.18),
              out = k > 1.15 ? Math.max(0, 1 - (k - 1.15) / 0.3) : 1;
            if (k < 0.75) {
              ctx.save();
              ctx.globalAlpha = ap * Math.min(1, (0.75 - k) / 0.2);
              const sc = 0.8 + 0.2 * ap;
              ctx.font = `700 ${22 * u * sc}px ${HUDF}`;
              ctx.textAlign = 'left';
              ctx.textBaseline = 'middle';
              const tw = ctx.measureText('+' + f.n).width,
                R2 = 13 * u * sc;
              ctx.drawImage(im, sx - (tw + R2 * 2.6) / 2, sy - R2, R2 * 2, R2 * 2);
              ctx.fillStyle = 'rgba(0,0,0,0.55)';
              ctx.fillText('+' + f.n, sx - (tw + R2 * 2.6) / 2 + R2 * 2.4 + 1, sy + 1);
              ctx.fillStyle = '#efe8d2';
              ctx.fillText('+' + f.n, sx - (tw + R2 * 2.6) / 2 + R2 * 2.4, sy);
              ctx.restore();
            }
            const nP = Math.min(8, Math.max(1, f.n));
            for (let i = 0; i < nP; i++) {
              const q = Math.min(1, Math.max(0, (k - 0.45 - i * 0.05) / 0.6));
              if (q <= 0 || q >= 1) continue;
              const e2 = q * q * (3 - 2 * q),
                ox = sx + Math.sin(i * 2.3) * 14 * u,
                oy = sy + Math.cos(i * 1.7) * 8 * u,
                mx2 = (ox + pcx) / 2 + 40 * u,
                my2 = Math.min(oy, py) - 30 * u;
              const bx2 = (1 - e2) * (1 - e2) * ox + 2 * (1 - e2) * e2 * mx2 + e2 * e2 * pcx,
                by2 = (1 - e2) * (1 - e2) * oy + 2 * (1 - e2) * e2 * my2 + e2 * e2 * py,
                rr = pr * (1.1 - 0.3 * e2);
              ctx.save();
              ctx.globalAlpha = out;
              ctx.drawImage(im, bx2 - rr, by2 - rr, rr * 2, rr * 2);
              ctx.restore();
            }
          }
        }
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = 3 * u;
        ctx.fillStyle = '#e6e0d0';
        ctx.fillText(ptxt, ptx, PL.countY);
        ctx.restore();
      }
      this.pearlRect = null;
      this.topLeftBottom = (PL.bottom + 4 * u + this.safeT) * kx;
      this.topLeftX = (12 * u + this.safeL) * kx;
      /* (7.10.0, owner) no settings coin: the portrait opens the profile page, which holds them */
      // (5.6.9b) the journal and the bag (and in the sub what else is carried) hang in a column right under the settings
      // coin, at the very right edge; the depth and the radar sit to the left of that column
      // (5.15.6) the journal, the bag (and in the sub the tank room, the autopilot, the spare air) in a row under the
      // money, top left, where a phone game keeps its menus: the right side is left to the depth, the radar and the
      // actions, and the row never reaches the messages in the middle
      // (5.15.7) as the owner sketched it: a column down the left edge under the money, stopping above the lamp; the
      // goal's line and the marked eye start to the right of it
      // (5.15.7) smaller square tiles that fold away under a tab (a chevron), as the owner asked: open unless folded
      // (remembered), opened by itself when the tutorial points at something in it; folded, the tab carries the red "!"
      // when something in it wants him
      // (5.15.8) as the owner's reference: the tiles sit on one soft dark strip (feathered, no hard edge), so they read as
      // one group; its fold is a chevron engraved into the strip's lower end (a mark on it, not a button of its own).
      // Folded, the strip is a short stub under the money with only the chevron, and the red dot when something waits
      // (7.2.3) one column down the left again, the buttons a little smaller so it stays clear of the stick; the marked
      // eye has its own fixed place beside the column's top (where the second column stood in 7.1.3). Nothing slides.
      const rb = 12 * u,
        stepB = rb * 2 + 6 * u,
        top = PL.bottom + 4 * u /* (7.10.0) under the plate's jaw */,
        colX = 12 * u + rb + (this.safeRestL || 0) /* (7.34.1, owner) the whole margin: in landscape the Dynamic Island covered the column */,
        sw = rb * 2 + 12 * u,
        chevH = 20 * u;
      this.eyeRow = null; // (7.10.0, owner) the marked eye lives under the radar now
      if (this.menuOpen == null) this.menuOpen = false; // (7.4.0, owner) folded when the game starts; its tab (or a tutorial step) opens it
      const tutIn = ROW.some((a) => a.key === tutKey || (a.dom && (tutKey === 'j' || tutKey === 'journal'))),
        open = this.menuOpen || tutIn || !!window.__tutMenu; /* (7.2.8) or any tutorial step about something in it */
      const wants = (P.bagGot || 0) > (P.bagSeenAt || 0) || !!window.__journalBadge;
      let y0 = top + 6 * u + rb,
        step = stepB;
      const cols = 1,
        rowsN = Math.ceil(ROW.length / cols),
        colGap = rb * 2 + 9 * u;
      const stripBot = open ? y0 + (rowsN - 1) * step + rb + 4 * u + chevH : top + chevH + 4 * u,
        chevY = stripBot - chevH * 0.55;
      {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.55)';
        ctx.shadowBlur = 10 * u;
        ctx.fillStyle = 'rgba(10,14,14,0.42)';
        ctx.beginPath();
        ctx.roundRect(colX - sw / 2, top, sw + (cols - 1) * colGap, stripBot - top, 9 * u);
        ctx.fill();
        ctx.restore(); // the strip, its edge feathered by its own shadow
        const chX = colX + ((cols - 1) * colGap) / 2;
        /* (7.1.3) the chevron centred under both columns */ const down = pressFx('menu', chX, chevY, rb),
          dy = down ? 1 * u : 0,
          up = open,
          w = 7 * u,
          hgt = 4 * u;
        const chev = (col, lw, oy) => {
          ctx.strokeStyle = col;
          ctx.lineWidth = lw;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(chX - w, chevY + oy + dy + (up ? hgt : -hgt));
          ctx.lineTo(chX, chevY + oy + dy + (up ? -hgt : hgt));
          ctx.lineTo(chX + w, chevY + oy + dy + (up ? hgt : -hgt));
          ctx.stroke();
        };
        chev('rgba(0,0,0,0.6)', 2.6 * u, -0.8 * u);
        chev('rgba(222,212,184,0.85)', 1.8 * u, 0); // engraved: a dark cut above, the bone line in it
        if (!open && wants) {
          const bx = colX + sw / 2 - 2 * u,
            by = top + 2 * u,
            br = 4.5 * u;
          ctx.fillStyle = '#c8402e';
          ctx.strokeStyle = '#181a14';
          ctx.lineWidth = 1.4 * u;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, TAU);
          ctx.fill();
          ctx.stroke();
        }
        if (!tutIn) hot(colX - sw / 2, stripBot - chevH - 4 * u, sw + (cols - 1) * colGap, chevH + 8 * u, 'menu');
      }
      this.menuRightX = colX + sw / 2 + (cols - 1) * colGap; // (7.34.1) words under the plate start right of it
      this.journalAt = null;
      this.menuShown = open;
      window.__hudMenuRect = [
        (colX - sw / 2 + this.safeL) * kx,
        (top + this.safeT) * kx,
        (sw + (cols - 1) * colGap) * kx,
        (stripBot - top) * kx
      ]; /* (7.6.70) the strip of buttons, in page px: the joystick never grows there */
      if (open) ROW.forEach((a, i) => btn({ ...a, tile: true }, colX + (i < rowsN ? 0 : colGap), y0 + (i % rowsN) * step, rb));
      this.underRadarH = 0;
      this.topLeftBottom = (PL.bottom + 4 * u + this.safeT) * kx;
      this.topLeftX =
        (12 * u + rb * 2 + 14 * u + (cols - 1) * colGap + this.safeL + (this.safeRestL || 0)) * kx; /* (7.1.3) the words clear of both columns */
      ctx.restore();
      if (calmK > 0.5) this.hots.length = hotsBefore;
      this.gearSpace = 0;
    }
    // (5.6.8) what F does here is done by tapping the thing itself (render.js brackets it, main.js takes the tap): no tag
    // laid over the scene, and no picture that could say the wrong thing
    const rho1 = rho0;
    // ---- the big button: the main action ----
    const sel = g.toolSel === 'none' ? null : g.toolSel === 'trap' ? 'trap' : g.toolSel === 'cam' && owns(P, 'camera') ? 'cam' : 'net';
    const armT = e.inSub && owns(P, 'arm');
    // (5.6.8) aboard, the big button is his hand: the door, the computer, the bunk
    const can =
      aboard || g.prisoner
        ? false /* (6.5.0) the net waits aboard */
        : e.inSub
          ? !!(armT && g.capPrompt && g.capPrompt.startsWith('Space'))
          : sel === 'net'
            ? !!g.catchTarget
            : !!(g.capPrompt && /^Space/.test(g.capPrompt));
    ctx.save();
    ctx.globalAlpha *= this.inKill
      ? 0.32
      : // (5.3.6) on deck: there, greyed
        1; /* (5.16.7) opaque: an unusable tool shows its greyed face, not the water through it */ /* (5.10.10) dim in its jaws */
    const bKey = ' '; // (6.5.0) never the hand: aboard the hand is the arc's interact slot
    // (5.16.7) a legendary net or camera shows its rarity on its button: the legendary coin face, a slow glow behind it and
    // a few sparks round its rim (legendaries give off sparks wherever they are shown); every other tool stays plain
    const rarOf = (k) =>
      // (5.17.0) every net and camera on its rarity's coin
      (k === 'net' || k === 'cam') && !e.inSub && !aboard && !(k === 'cam' && !owns(P, 'camera')) ? gear(P, k).rarity || 'common' : null;
    {
      const lk = aboard || e.inSub || g.prisoner ? null : rarOf(sel || 'net');
      if (lk === 'legendary') {
        const q = 0.5 + 0.5 * Math.sin(g.time * 1.6),
          lg = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.32);
        lg.addColorStop(0, `rgba(150,212,240,${(0.26 + 0.1 * q).toFixed(3)})`);
        lg.addColorStop(1, 'rgba(150,212,240,0)'); /* (9.20.0) the legendary's sky blue, never gold (9.8.0) */
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 1.32, 0, TAU);
        ctx.fill();
        for (let i = 0; i < 7; i++) {
          const ph = (g.time * 0.35 + i * 0.37) % 1,
            ang = i * 2.39 + g.time * 0.12,
            rr = R * (1.02 + 0.22 * ph),
            sx3 = cx + Math.cos(ang) * rr,
            sy3 = cy + Math.sin(ang) * rr - ph * 6 * u,
            al = Math.sin(ph * Math.PI) * 0.75;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          glint(ctx, sx3, sy3, 2.6 * u, al, ang * 0.2, [150, 212, 240]);
          ctx.restore();
        } /* (6.0.10) glints */
      }
    }
    // (5.15.7) able to act: a warm light behind the coin, round its rim, breathing slowly (nothing drawn over its picture)
    if (tutKey === bKey) ring(cx, cy, R); // (6.0.5) drawn before the coin, so the hand (or net) stays readable on top
    if (can) {
      const q = 0.5 + 0.5 * Math.sin(g.time * 3),
        gg = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 1.38);
      gg.addColorStop(0, `rgba(222,212,186,${(0.2 + 0.1 * q).toFixed(3)})`);
      gg.addColorStop(1, 'rgba(222,212,186,0)');
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.38, 0, TAU);
      ctx.fill();
    } // (6.0.5) quieter, bone
    const toolLook = (k) =>
      k === 'net'
        ? toolPic('net', gear(P, 'net')) || netLook(gear(P, 'net').look || 0)
        : k === 'cam'
          ? toolPic('cam', gear(P, 'cam')) || gear(P, 'cam').look
          : null; // (5.17.0) its own picture
    {
      const noNet = !!(P && P.kit && P.kit.on && !P.kit.on.net),
        kind = g.prisoner ? 'cuffs' /* (8.9.5, owner) the net's place is his handcuffs */ : e.inSub ? 'claw' : sel || 'net',
        look = g.prisoner
          ? null
          : kind === 'net' && noNet
            ? netLook(0) /* (7.4.26, owner) no net on: a plain common net, not the last one worn */
            : toolLook(kind);
      /* (6.5.0) aboard too: the net, greyed */ /* (6.9.1) the net unequipped: its button greyed */ drawCoin(
        ctx,
        cx,
        cy,
        R,
        kind,
        pressFx(bKey, cx, cy, R)
          ? 'press'
          : aboard || g.prisoner
            ? 'off' /* (7.7.0, owner) greyed everywhere aboard, the cabin door too: the action button takes him out */
            : (e.inSub && !armT) || (!sel && !e.inSub) || (kind === 'net' && noNet)
              ? 'off'
              : 'on',
        look,
        rarOf(kind),
        true
      );
    } /* (9.0.0) slotted */
    // (6.5.7) the swing's time on its button: a hair-thin bone arc runs round the rim while the net is in motion, so a slow
    // net is seen to take its second
    if (g.capture && g.capture.kind === 'net' && !aboard) {
      const k = clamp(g.capture.t / g.capture.dur, 0, 1);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(12,12,8,0.6)';
      ctx.lineWidth = 4.2 * u;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.06, -Math.PI / 2, -Math.PI / 2 + k * TAU);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(226,216,190,0.85)';
      ctx.lineWidth = 2.2 * u;
      ctx.stroke();
      ctx.restore();
    }
    // (8.4.0) the Squid Gun winding in and loading: the same hair-thin bone arc round the rim, for its three seconds
    if (g.gun && g.gun.cool > 0 && !aboard && !e.inSub && gear(P, 'net').gun) {
      const k = clamp(1 - g.gun.cool / 3.3, 0, 1);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(12,12,8,0.6)';
      ctx.lineWidth = 4.2 * u;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.06, -Math.PI / 2, -Math.PI / 2 + k * TAU);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(226,216,190,0.85)';
      ctx.lineWidth = 2.2 * u;
      ctx.stroke();
      ctx.restore();
    }
    // (5.17.0) the legendary net's power, as a badge on the main button's lower left, whatever is in hand (the net is
    // worn either way): steady for a power that is always on; grey with a hair-thin arc while one with a cooldown comes
    // back; on coming back (or at a dive's start) it warms from grey to full colour and pulses gently for 10 s, then
    // stays lit. It is not a button: a tap there still uses the tool
    {
      const pw = aboard ? null : gear(P, 'net').legend,
        L = pw && LEGEND[pw];
      if (L && POWER_EMBLEMS.includes(pw)) {
        const cd = L.cd || 0,
          left = cd ? Math.max(0, (P.netPowerAt || 0) - Date.now()) / 1000 : 0,
          nowS = performance.now() / 1000;
        if (this.badgeRun !== g) {
          this.badgeRun = g;
          this.badgeWake = cd ? nowS : null;
        }
        if (cd && left > 0) this.badgeCooling = true;
        else if (cd && this.badgeCooling) {
          this.badgeCooling = false;
          this.badgeWake = nowS;
        }
        let st;
        if (!cd) st = { sat: 1, glow: 0.35, arc: null };
        else if (left > 0)
          st = {
            sat: 0,
            glow: 0,
            arc: 1 - left / Math.max(P.netPowerFor || cd, left)
          }; /* (6.0.0) measured against what the shared timer was set for */
        else {
          const t = this.badgeWake != null ? nowS - this.badgeWake : 99,
            sat = clamp(t / 2.5, 0, 1),
            pulse = t < 10 ? (0.5 - 0.5 * Math.cos((t * TAU) / 2.2)) * (1 - t / 10) : 0;
          st = { sat, glow: 0.35 * sat + 0.45 * pulse, arc: null };
        }
        drawPowerBadge(ctx, cx - R * 0.74, cy + R * 0.6, R * 0.33, pw, st);
      }
    }
    // (6.5.1) the camera in hand: the exposures left in it this dive, small on its rim (it loads again at the surface)
    const filmCount = (fx, fy, fr) => {
      const n = (g.items && g.items.film) || 0;
      ctx.save();
      ctx.fillStyle = 'rgba(10,12,10,0.88)';
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(230,222,196,0.4)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = n > 0 ? '#ece6d2' : '#e06a58';
      ctx.font = `700 ${Math.round(fr * 1.2)}px ${HUDT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(n), fx, fy + fr * 0.06);
      ctx.restore();
    };
    if (!aboard && !e.inSub && sel === 'cam' && owns(P, 'camera')) filmCount(cx + R * 0.68, cy + R * 0.68, R * 0.24);
    // (7.6.71, owner) no padlock for gear not yet bought (the arm, the trawl net, the camera): nothing is locked, it is greyed
    // in reach: the porthole's glass glows, breathing (a warm ring inside the bolts)
    /* (5.15.7) the ring that was drawn across the picture here is gone: the light behind the coin says it */
    // (5.3.3) the main action's symbol: the net, the camera, a trap; in the sub, the claw. The ring pulses when it can reach

    const prog = g.photo ? g.photo.t / g.photo.dur : g.capture && g.capture.dur ? g.capture.t / g.capture.dur : 0;
    if (prog > 0) {
      ctx.strokeStyle = 'rgba(244,246,240,0.95)';
      ctx.lineWidth = 3 * u;
      ctx.beginPath();
      ctx.arc(cx, cy, R - 1.5 * u, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(prog, 0, 1));
      ctx.stroke();
    }
    ctx.restore();
    // what it would go for: its name above the button, in its rarity's colour
    const nm =
      this.capWant && this.capWant[0]
        ? parsePrompt(this.capWant[0])
            .map((p) => p.label)
            .join(' ')
        : '';
    if (nm && can) {
      ctx.save();
      ctx.font = `700 ${16 * u}px ${HUDF}`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = this.capWant[1] || '#ece6d2';
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 5 * s;
      ctx.textBaseline = 'middle';
      ctx.fillText(nm, cx - rho1 - r - 14 * u, cy + R * 0.3);
      ctx.restore();
    }
    // (5.7.1) in the sub the chip on the big button's rim is her trawl net: a tap lets it out or hauls it in (N); with no
    // trawl net in the hatch, a padlock
    if (e.inSub) {
      const rc = 19 * u,
        a2 = (-36 * Math.PI) / 180,
        sx2 = cx + Math.cos(a2) * (R + rc * 0.1),
        sy2 = cy + Math.sin(a2) * (R + rc * 0.1),
        hasN =
          // (6.5.1) the chosen net, or padlocked when none of it is left
          !!g.subNet || (P && P.trawlPick && NETS_SUB_HUD(g, P.trawlPick) != null ? NETS_SUB_HUD(g, P.trawlPick) > 0 : netKinds(g.items).length > 0);
      if (hasN && tutKey === 'n') ring(sx2, sy2, rc); // (6.5.1) the Log's step, or a net that can be closed
      if (hasN) {
        drawCoin(ctx, sx2, sy2, rc, 'trawl', pressFx('n', sx2, sy2, rc) ? 'press' : g.subNet ? 'lit' : 'on');
        hot(sx2 - rc, sy2 - rc, rc * 2, rc * 2, 'n');
      } else {
        drawCoin(ctx, sx2, sy2, rc, 'trawl', 'off');
        hot(sx2 - rc, sy2 - rc, rc * 2, rc * 2, 'msg:No trawl net: the yard sells them');
      }
    }
    // (5.6) the swap chip on the big button's rim: the next tool owned, a tap takes it in hand
    if (!e.inSub && !aboard) {
      ctx.save();
      if (this.inKill) ctx.globalAlpha *= 0.32; // (5.10.10) dim in its jaws
      const owned = ['net'].concat(owns(P, 'camera') ? ['cam'] : []); /* (5.9.6) net and camera only */
      // (5.6.9) larger, and always there: the tool it swaps to; with nothing to swap to, a camera behind a padlock
      const rc = 16 * u,
        a2 = (-36 * Math.PI) / 180,
        sx2 = cx + Math.cos(a2) * (R - rc * 0.2),
        sy2 = cy + Math.sin(a2) * (R - rc * 0.2); // (5.17.0) smaller, further onto the rim
      if (owned.length > 1) {
        const nx = owned[(owned.indexOf(sel || 'net') + 1) % owned.length];
        drawCoin(ctx, sx2, sy2, rc, nx, pressFx('swap', sx2, sy2, rc) ? 'press' : 'on', toolLook(nx), rarOf(nx));
        if (nx === 'cam') filmCount(sx2 + rc * 0.62, sy2 + rc * 0.62, rc * 0.46); // (6.5.1) the exposures left, on the camera
        ctx.save();
        ctx.translate(sx2 - rc * 0.68, sy2 + rc * 0.68);
        ctx.fillStyle = 'rgba(8,8,6,0.88)';
        ctx.beginPath();
        ctx.arc(0, 0, rc * 0.42, 0, TAU);
        ctx.fill();
        drawGlyph(ctx, 'swap', 0, 0, rc * 0.8);
        ctx.restore();
        hot(sx2 - rc, sy2 - rc, rc * 2, rc * 2, 'swap');
      } else {
        drawCoin(ctx, sx2, sy2, rc, 'cam', 'off', null);
        hot(sx2 - rc, sy2 - rc, rc * 2, rc * 2, "msg:You don't have a camera equipped");
      }
      ctx.restore();
    }
    // (5.8.1) the spotlight: while the tutorial waits on a button, the screen darkens round it (the game is paused under
    // it, main.js) and the button stands in a pool of light; its ring and arrow are drawn again over the dark
    {
      const T = this.tutTarget;
      this.tutTarget = null;
      this.spotOn = !!(T && tutKey && this.spotWanted);
      // (6.5.0) coming straight from a panel's shade (the tutorial pointing out of a screen, then at a button), it starts
      // dark rather than fading up from nothing: the screen never flashes bright between the two
      if (this.spotOn && !(this.spotV > 0) && performance.now() - (window.__tutDarkAt || -1e9) < 700) this.spotV = 1;
      const vS = (this.spotV = clamp((this.spotV || 0) + (this.spotOn ? 1 : -1) * dt * 4, 0, 1));
      // (6.0.5) the dark covers the whole screen, the safe-area strips at the sides too, and reaches the farthest corner;
      // it eases in over a wide band round the button rather than starting at a hard ring
      if (T && vS > 0.01) {
        const x0 = -this.safeL,
          y0 = -this.safeT,
          X1 = x0 + this.c.width,
          Y1 = y0 + this.c.height,
          far =
            Math.max(Math.hypot(T.x - x0, T.y - y0), Math.hypot(T.x - X1, T.y - y0), Math.hypot(T.x - x0, T.y - Y1), Math.hypot(T.x - X1, T.y - Y1)) *
            1.08;
        const sg = ctx.createRadialGradient(T.x, T.y, T.r * 1.25, T.x, T.y, far),
          b0 = T.r * 1.25,
          k1 = clamp((T.r * 3.2 - b0) / (far - b0), 0.02, 0.5);
        sg.addColorStop(0, 'rgba(4,8,8,0)');
        sg.addColorStop(k1, `rgba(4,8,8,${(0.5 * vS).toFixed(3)})`);
        sg.addColorStop(1, `rgba(2,4,4,${(0.74 * vS).toFixed(3)})`);
        ctx.fillStyle = sg;
        ctx.fillRect(x0, y0, this.c.width, this.c.height);
        if (vS > 0.5) {
          ringLight(T.x, T.y, T.r, T.sq);
          ring(T.x, T.y, T.r, true, T.sq);
        }
      }
    }
    // (5.7.5) every button's picture in every state is painted once, now (during the loading screen), rather than the
    // first time each is needed, which showed as a button popping in a beat late
    if (!this.prewarmed) {
      this.prewarmed = true;
      const off = document.createElement('canvas').getContext('2d'),
        st = ['on', 'off', 'lit', 'press'];
      const sets = [
        [R, ['net', 'cam', 'trap', 'claw', 'hand', 'cabin']],
        [r, ['sub', 'glow', 'hand', 'lamp', 'leave', 'dive', 'door', 'ladder', 'basket', 'hatch']],
        [19 * u, ['bag', 'tank', 'auto', 'air', 'cam', 'trap', 'net', 'trawl']],
        [18 * u, ['sprint']],
        [17 * u, ['gear']]
      ];
      for (const [sz, kinds] of sets)
        for (const kd of kinds)
          for (const s0 of st) {
            try {
              drawCoin(
                off,
                0,
                0,
                sz,
                kd,
                s0,
                kd === 'net' ? netLook(gear(P, 'net').look || 0) : s0 === 'lit' && LIT_ART.has(kd) ? { lit: true } : null,
                kd === 'net' ? gear(P, 'net').rarity || null : null,
                sz === R || sz === r
              );
            } catch (e) {
              /* skip */
            }
          }
    }
    this.wasHeld = new Set(held); // (5.7.0) for the next frame's press rings
    hot(
      cx - R,
      cy - R,
      R * 2,
      R * 2,
      aboard
        ? 'msg:For the water'
        : e.inSub && !armT
          ? 'msg:This sub has no arm: the yard fits one'
          : !sel
            ? 'msg:Nothing in hand: pick the net in the bag'
            : ' '
    );
  }

  // A strip of sonar: the seabed profile 80 m each side of the sub, scaled to fit, with the sub at the
  // top and a sounding straight down. Refreshed with each ping (twice a second), not every frame.
  drawSonar(ctx, g, rx0, y0, s) {
    const w = 150 * s,
      h = 70 * s,
      x0 = rx0 - w,
      sub = g.sub,
      W = g.world,
      now = g.time;
    const P = this.sonarP;
    if (!P || now - P.t > 0.5 || Math.abs(P.x - sub.x) > 4 || Math.abs(P.y - sub.y) > 4) {
      const xs = [],
        N = 64;
      for (let i = 0; i <= N; i++) {
        const x = sub.x - 80 + (160 * i) / N;
        xs.push(W.floorAt(Math.max(0, Math.min(4994, x)))); /* (7.8.2) the sonar strip never shows past the island */
      }
      this.sonarP = { t: now, x: sub.x, y: sub.y, fl: xs, below: W.floorAt(sub.x) - sub.y };
    }
    const S = this.sonarP,
      top = sub.y - 8,
      span = Math.max(40, Math.min(1500, Math.max(...S.fl) - top + 10));
    const Y = (d) => y0 + 12 * s + ((d - top) / span) * (h - 14 * s);
    ctx.save();
    // (olive) the trace behind glass set into a raised olive plate, as the other instruments
    oliveNine(ctx, 'btn-olive', x0 - 6 * s, y0 - 6 * s, w + 12 * s, h + 12 * s, 28, 10 * s);
    ctx.fillStyle = 'rgba(4,16,13,0.92)';
    ctx.beginPath();
    ctx.roundRect(x0, y0, w, h, 3 * s);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(x0, y0, w, h, 5 * s);
    ctx.clip();
    // the seabed: a filled profile, brighter along its edge where the echo comes back
    ctx.beginPath();
    ctx.moveTo(x0, y0 + h);
    S.fl.forEach((d, i) => ctx.lineTo(x0 + (w * i) / (S.fl.length - 1), Y(d)));
    ctx.lineTo(x0 + w, y0 + h);
    ctx.closePath();
    ctx.fillStyle = 'rgba(60,170,120,0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(110,230,170,0.75)';
    ctx.lineWidth = 1.2 * s;
    ctx.beginPath();
    S.fl.forEach((d, i) => {
      const x = x0 + (w * i) / (S.fl.length - 1),
        y = Y(d);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    ctx.stroke();
    // the ping: a ring going out from the sub, fading
    const ph = (now % 0.5) / 0.5,
      sx = x0 + w / 2,
      sy = Y(sub.y);
    ctx.strokeStyle = `rgba(110,230,170,${(0.35 * (1 - ph)).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(sx, sy, ph * w * 0.6, 0, Math.PI);
    ctx.stroke();
    // the sounding straight down, and the sub
    const by = Y(sub.y + S.below);
    ctx.setLineDash([3 * s, 3 * s]);
    ctx.strokeStyle = 'rgba(216,236,230,0.5)';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx, by);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#e8d8a8';
    ctx.beginPath();
    ctx.ellipse(sx, sy, 4 * s, 2 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.font = `700 ${13 * s}px ${HUDF}`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(150,220,180,0.85)';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`bottom ${Math.max(0, Math.round(S.below))} m below`, x0 + 5 * s, y0 + h - 3 * s);
    ctx.textBaseline = 'top'; // (olive: in the reading face, low, clear of the sub's mark)
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(150,220,180,0.6)';
    ctx.fillText(`${Math.round(sub.y + S.below)} m`, x0 + w - 5 * s, y0 + 3 * s);
    ctx.restore();
  }

  // (4.0.0) a prompt's text fading in, and the one it replaced fading out; level: how much is showing
  fadeText(slot, text, col) {
    const st = (this.fadeState || (this.fadeState = {}))[slot] || (this.fadeState[slot] = { items: [], t: performance.now() });
    const now = performance.now(),
      dt = Math.min(0.1, (now - st.t) / 1000);
    st.t = now;
    if (text && !st.items.some((q) => q.text === text && q.on)) {
      for (const q of st.items) q.on = false;
      const back = st.items.find((q) => q.text === text); // (4.2.1) the same words coming back while they fade: they come back, not a second copy
      if (back) back.on = true;
      else st.items.push({ text, col, a: 0, on: true });
    }
    if (!text) for (const q of st.items) q.on = false;
    for (const q of st.items) {
      if (q.on) q.col = col || q.col;
      q.a = q.on ? Math.min(1, q.a + dt / 0.16) : Math.max(0, q.a - dt / 0.2);
    }
    st.items = st.items.filter((q) => q.on || q.a > 0.01).slice(-3);
    return { list: st.items.map((q) => [q.text, q.a, q.col]), level: st.items.reduce((m, q) => Math.max(m, q.a), 0) };
  }
  // (4.17.0) the HUD is drawn inside the screen's safe area (clear of a phone's notch and rounded corners)
  draw(g, dt) {
    this.plateSeen = false;
    this.depthSeen = false; // (7.10.1) set when the plate and the depth are drawn this frame
    // (7.7.0, owner) the sides use a little of the notch margin (60 % of it kept): the arc and the gear sit further right,
    // the money and pearls further left, filling the empty strips at the screen's edges, still clear of the rounded corners
    const sf0 = this.safe || { l: 0, r: 0, t: 0, b: 0 },
      sf = { l: sf0.l * 0.6, r: sf0.r * 0.6, t: sf0.t, b: sf0.b };
    this.safeL = sf.l;
    this.safeT = sf.t;
    this.safeRestL =
      sf0.l -
      sf.l; /* (7.34.1, owner) the column at mid-height on the left moved in by the rest of the margin: only just clear of the Dynamic Island */
    this.ctx.clearRect(0, 0, this.c.width, this.c.height);
    // (9.13.1) a skill's cast, under the HUD
    if (g && (g.casting || g.castBreak)) drawCast(this.ctx, this.c.width, this.c.height, g.casting, g.castBreak, g.time);
    this.ctx.save();
    this.ctx.translate(sf.l, sf.t);
    try {
      this.drawIn(g, dt, this.c.width - sf.l - sf.r, this.c.height - sf.t - sf.b);
    } finally {
      this.ctx.restore();
    }
    this.bannerGap(sf);
    this.pressureFx(g, dt, sf);
    if (g && g.wake) this.wakeFx(g);
    if (g && g.wake && !g.wake.plain) drawRebirthSigns(this.ctx, this.c.width, this.c.height, g.wake.t); // (9.13.1, owner) Rebirth shows hieroglyphs
    this.drawDeath(g);
  }
  // (7.10.1, owner) the banner and the tutorial's line keep to the gap between the plate (top left) and the depth (top
  // right), wrapping onto a second line rather than running under either; with neither shown they have the full width.
  // Handed to the CSS as --ban-l / --ban-r (CSS pixels from each edge)
  bannerGap(sf) {
    const kx = window.innerWidth / this.c.width,
      P = this.plateSeen && this.plate,
      D = this.depthSeen && this.depthRect;
    const l = Math.round(P ? (P.right + sf.l) * kx + 12 : 16),
      r = Math.round(D ? window.innerWidth - (Math.min(D.x, this.depthReserveX ?? D.x) + sf.l) * kx + 12 : 16);
    {
      const sd = Math.max(l, r);
      if (sd !== this.banS) {
        this.banS = sd;
        document.documentElement.style.setProperty('--ban-s', sd + 'px');
      }
    } /* (10.0.25, owner: the banner was "centered on a space in the screen instead of the center of the screen"; a row lower "would clip into the sub... a bit awkward") the banner keeps the top row and is centred on the screen: the same room each side, the wider of the plate's and the depth's */
    if (l === this.banL && r === this.banR) return;
    this.banL = l;
    this.banR = r;
    const st = document.documentElement.style;
    st.setProperty('--ban-l', l + 'px');
    // (7.10.4, owner) centred in the gap itself, not on the screen: nearly twice as wide, so most lines fit on one
    st.setProperty('--ban-r', r + 'px');
  }
  // (6.1.9) no death screen: the whole screen goes black over everything (the radar and buttons too), one line says
  // what happened, centred, in the cream the game writes in, and fades; then he is back aboard
  drawDeath(g) {
    if (!g || g.mode !== 'dying') return;
    const ctx = this.ctx,
      W = this.c.width,
      H = this.c.height,
      s = this.s || 1,
      crushed = g.deathKind === 'implode';
    const t0 = crushed ? 1.6 : 0,
      end = g.deathEnd || 4.2;
    const dark = g.deathKind === 'devoured' ? 1 : clamp((g.deathT - t0) / 1.1, 0, 1);
    ctx.fillStyle = `rgba(0,0,0,${dark.toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    const a = clamp((g.deathT - t0 - 1.0) / 0.7, 0, 1) * clamp((end - 0.6 - g.deathT) / 0.7, 0, 1);
    const cause = String(g.deathCause || '').replace(/ when the submersible imploded/, ': the sub gave way');
    if (a > 0.01 && cause && g.deathKind !== 'quit') {
      ctx.save();
      ctx.globalAlpha = a * 0.88;
      ctx.font = `500 ${30 * s}px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ddd3ba';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 10 * s;
      ctx.fillText(cause, W / 2, H * 0.46);
      ctx.restore();
    }
  }
  // (6.0.0) a Rebirth's waking: black at first, then the eyelids part from the middle, soft-edged (a feathered eye-shaped
  // opening), with one slow blink before they open fully; the world behind is blurred (main.js) and clears as they open
  wakeFx(g) {
    const t = g.wake.t,
      c = this.ctx,
      W = this.c.width,
      H = this.c.height;
    let k = clamp((t - 1.3) / 2.1, 0, 1);
    k = 1 - Math.pow(1 - k, 1.6);
    document.documentElement.classList.toggle('waking', k < 0.98);
    const blink = t > 2.25 && t < 2.75 ? 1 - 0.7 * Math.sin(((t - 2.25) / 0.5) * Math.PI) : 1,
      open = k * blink;
    if (open >= 0.999) {
      document.documentElement.classList.remove('waking');
      return;
    }
    c.save();
    c.fillStyle = '#030303';
    c.fillRect(0, 0, W, H);
    if (open > 0.002) {
      const rx = W * 0.8,
        ry = Math.max(1, H * 0.62 * open);
      c.globalCompositeOperation = 'destination-out';
      c.translate(W / 2, H / 2);
      c.scale(1, ry / rx);
      const gg = c.createRadialGradient(0, 0, 0, 0, 0, rx);
      gg.addColorStop(0, 'rgba(0,0,0,1)');
      gg.addColorStop(0.55, 'rgba(0,0,0,1)');
      gg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gg;
      c.beginPath();
      c.arc(0, 0, rx, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }
  // (5.12.3) past what his suit is built for, the game itself seems to change: the whole HUD slowly loses some of its
  // colour (none at the suit's depth, about 40 % at twice it; never grey), all but the depth figure, which turns to
  // blood (see bloodFigure). It eases in and out over a second or so, never a snap. Only for the diver in the water
  pressureFx(g, dt, sf) {
    const want = 0; // (6.3.0) nothing on screen changes past the suit's depth: no colour fade
    this.desat = (this.desat || 0) + (want - (this.desat || 0)) * (1 - Math.exp(-dt / 0.7));
    if (this.desat < 0.01) return;
    const c = this.c,
      W = c.width,
      H = c.height;
    if (!this.desatC || this.desatC.width !== W || this.desatC.height !== H) {
      this.desatC = document.createElement('canvas');
      this.desatC.width = W;
      this.desatC.height = H;
    }
    const d = this.desatC.getContext('2d');
    d.globalCompositeOperation = 'copy';
    d.drawImage(c, 0, 0);
    d.globalCompositeOperation = 'saturation';
    d.fillStyle = `rgba(128,128,128,${this.desat.toFixed(3)})`;
    d.fillRect(0, 0, W, H);
    d.globalCompositeOperation = 'destination-in';
    d.drawImage(c, 0, 0);
    d.globalCompositeOperation = 'source-over';
    const ctx = this.ctx,
      R = this.depthRect;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    if (R) ctx.rect(R.x + sf.l, R.y + sf.t, R.w, R.h);
    ctx.clip('evenodd');
    ctx.globalCompositeOperation = 'copy';
    ctx.drawImage(this.desatC, 0, 0);
    ctx.restore();
  }
  // (5.12.3) the depth figure in blood (the owner-approved sample): dark red soaked into the readout's glass, a soft stain
  // round it, edges only a little uneven, a dull wet sheen on top; no running drips. Made once per figure and size
  bloodFigure(text, size) {
    const key = text + '|' + Math.round(size);
    this.bloodCache = this.bloodCache || new Map();
    if (this.bloodCache.has(key)) return this.bloodCache.get(key);
    let seed = 11 + text.length * 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const noise = (w, h, cell) => {
      const gw = Math.ceil(w / cell) + 2,
        gh = Math.ceil(h / cell) + 2,
        gr = new Float32Array(gw * gh);
      for (let i = 0; i < gr.length; i++) gr[i] = rnd();
      const f = new Float32Array(w * h),
        sm = (t) => t * t * (3 - 2 * t);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const gx = x / cell,
            gy = y / cell,
            x0 = gx | 0,
            y0 = gy | 0,
            tx = sm(gx - x0),
            ty = sm(gy - y0);
          const a = gr[y0 * gw + x0],
            b = gr[y0 * gw + x0 + 1],
            c2 = gr[(y0 + 1) * gw + x0],
            d2 = gr[(y0 + 1) * gw + x0 + 1];
          f[y * w + x] = (a + (b - a) * tx) * (1 - ty) + (c2 + (d2 - c2) * tx) * ty;
        }
      return f;
    };
    const pad = Math.ceil(size * 0.5),
      font = `700 ${size}px ${HUDT}`;
    const m0 = document.createElement('canvas').getContext('2d');
    m0.font = font;
    const tw = m0.measureText(text).width;
    const w = Math.ceil(tw + pad * 2),
      h = Math.ceil(size * 1.5 + pad),
      bx = w - pad,
      by = Math.round(size * 0.95 + pad * 0.5);
    const mk = () => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c;
    };
    const A = mk(),
      a = A.getContext('2d');
    a.font = font;
    a.textAlign = 'right';
    a.textBaseline = 'alphabetic';
    a.fillStyle = '#fff';
    a.filter = `blur(${(size * 0.022).toFixed(1)}px)`;
    a.fillText(text, bx, by);
    a.filter = 'none';
    const N = noise(w, h, size * 0.12),
      N2 = noise(w, h, size * 0.035),
      im = a.getImageData(0, 0, w, h),
      px = im.data;
    for (let i = 0; i < w * h; i++) {
      const v = px[i * 4 + 3] / 255 + (N[i] - 0.5) * 0.12 + (N2[i] - 0.5) * 0.08,
        t = Math.max(0, Math.min(1, (v - 0.44) / 0.14));
      px[i * 4 + 3] = Math.round(t * t * (3 - 2 * t) * 255);
    }
    a.putImageData(im, 0, 0);
    const B = mk(),
      b = B.getContext('2d');
    b.drawImage(A, 0, 0);
    b.globalCompositeOperation = 'source-in';
    const gr = b.createLinearGradient(0, by - size * 0.9, 0, by + size * 0.3);
    gr.addColorStop(0, '#a8170f');
    gr.addColorStop(0.6, '#7a0c08');
    gr.addColorStop(1, '#420503');
    b.fillStyle = gr;
    b.fillRect(0, 0, w, h); /* (5.13.0) brighter */
    const cl = b.getImageData(0, 0, w, h),
      q = cl.data;
    for (let i = 0; i < w * h; i++) {
      if (!q[i * 4 + 3]) continue;
      const k = 0.72 + 0.5 * N2[i] - 0.25 * N[i];
      q[i * 4] = Math.min(255, q[i * 4] * k);
      q[i * 4 + 1] *= k * 0.9;
      q[i * 4 + 2] *= k * 0.9;
    }
    b.putImageData(cl, 0, 0);
    const S = mk(),
      sx = S.getContext('2d');
    sx.filter = `blur(${(size * 0.16).toFixed(1)}px)`;
    sx.drawImage(A, 0, 0);
    sx.filter = 'none';
    sx.globalCompositeOperation = 'source-in';
    sx.fillStyle = 'rgba(40,2,2,1)';
    sx.fillRect(0, 0, w, h);
    sx.globalCompositeOperation = 'destination-in';
    {
      const r = sx.createRadialGradient(bx - tw / 2, by - size * 0.4, size * 0.2, bx - tw / 2, by - size * 0.4, Math.max(tw, size) * 0.75);
      r.addColorStop(0, '#000');
      r.addColorStop(1, 'rgba(0,0,0,0)');
      sx.fillStyle = r;
      sx.fillRect(0, 0, w, h);
    }
    const Hc = mk(),
      hx = Hc.getContext('2d');
    hx.drawImage(A, 0, 0);
    hx.globalCompositeOperation = 'destination-out';
    hx.drawImage(A, 0, size * 0.03);
    hx.globalCompositeOperation = 'source-in';
    hx.fillStyle = 'rgba(200,96,86,0.38)';
    hx.fillRect(0, 0, w, h);
    const out = mk(),
      o = out.getContext('2d');
    o.drawImage(B, 0, 0);
    o.drawImage(Hc, 0, 0); // (5.13.0) no dark stain under it: it made the figure hard to read
    const res = { c: out, dx: -bx, dy: -by };
    this.bloodCache.set(key, res);
    if (this.bloodCache.size > 24) this.bloodCache.delete(this.bloodCache.keys().next().value);
    return res;
  }
  drawIn(g, dt, W, H) {
    const ctx = this.ctx,
      s = this.s;
    this.hudNotes = [];
    this.prevHots = this.hots || [];
    this.hots = [];
    window.__hudHots = this.hots; // (5.4) for the tutorial's pointing on touch (5.3.1) the HUD keeps its size on a phone: only the controls are added
    if (g.mode === 'menu') return;
    const e = g.earl,
      fx = g.fx;
    const dying = g.mode === 'dying';
    if (g.holdCursor) {
      // (4.12.3) the weighted pointer during a long hold: a brass ring, trailing the real one
      const k = W / window.innerWidth,
        hx = g.holdCursor.x * k,
        hy = g.holdCursor.y * k,
        r = 9 * s;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.7)';
      ctx.shadowBlur = 4 * s;
      ctx.strokeStyle = 'rgba(230,222,196,0.9)';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.arc(hx, hy, r, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = 'rgba(230,222,196,0.9)';
      ctx.beginPath();
      ctx.arc(hx, hy, 2 * s, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    const aboard = !!g.aboard && !dying; // on the Margaret's deck or in her cabin: only cash and the prompt

    // ---------- (4.27) the instruments ----------
    // Top right, one instrument on one plate: the depth large in a dark window and under it the air (and in the sub
    // the hull), each a painted icon and a wide tube; what it has to say written under it. Bottom right, the radar,
    // large, the sub's button beside it and the things he carries stacked above it. The journal and the chart are
    // pictures under the quest board at the left (HTML, #quests-hud).
    const pad = 26 * s;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'right';
    const UU = (this.pxPt || 1.5) * (this.U || 1),
      rx0 = W - 8 * UU /* (7.10.0, owner) out toward the edge: the settings coin is gone */,
      CW = 212 * s,
      cx0 = rx0 - CW,
      ccx = cx0 + CW / 2;
    this.colX = ccx;
    this.journalHot = null;
    this.chartHot = null;

    /* (10.8.0, the pass of 1 January: "half a HUD behind rooms: the depth and radar stay lit beside pause, the pearl store... while the plate is hidden") the depth, the radar and their notes go away with the plate, eased, whenever a room or the pause panel has put it away; the level's moment keeps them, as it keeps the plate. */
    {
      const pz = document.getElementById('pause'),
        away = !!(this.panel || (pz && !pz.hidden && !g.lvlHold));
      this.roomK = clamp((this.roomK || 0) + ((away ? 1 : -1) * (dt || 0.016)) / 0.22, 0, 1);
    }
    ctx.save();
    ctx.globalAlpha *= 1 - this.roomK;
    const notes = [];
    let pressNote = null; // [text, colour]
    let yy = pad;
    if (!aboard) {
      const onTank = e.inSub && g.sub.o2 <= 0; // an empty cabin: the gauge shows his own tank
      const o2 = e.inSub && !onTank ? g.sub.o2 / g.sub.o2Max : e.o2 / e.o2Max;
      if (!dying) {
        // (4.28) no plate: the depth as bare figures, a dive computer's readout, and the air (in the sub, the hull) as
        // thin lines under it. It cools and dims as he goes down: bright in the sunlit water, a faint cold grey in the
        // dark, and it flickers when he is past what he (or the sub) is built for. Red only for danger.
        const warnD = false,
          // (6.3.0) the depth figure never turns red, never flickers: depth is just depth (the pressure figure and the air say the rest)
          past = false;
        const dm = clamp((e.y - 120) / 1400, 0, 1),
          lit = 1 - dm * 0.42;
        const fl = past && Math.random() < 0.06 ? 0.35 : 1;
        const cr = Math.round(lerp(239, 170, dm)),
          cg = Math.round(lerp(232, 192, dm)),
          cb = Math.round(lerp(212, 204, dm));
        const bloodOn = false; // (6.3.0) no blood figure
        this.bloodK = (this.bloodK || 0) + ((bloodOn ? 1 : 0) - (this.bloodK || 0)) * (1 - Math.exp(-dt / 0.6));
        const ink = (a) =>
          warnD && e.inSub
            ? `rgba(240,84,72,${(a * fl).toFixed(3)})`
            : `rgba(${cr},${cg},${cb},${(a * lit * fl * (1 - (this.bloodK || 0))).toFixed(3)})`;
        ctx.save();
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'right';
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 8 * s;
        ctx.shadowOffsetY = 1;
        const base = 52 * UU; /* (7.10.8) less tall: the baseline up with it */ // (7.10.0, owner) the taller, thinner figure in the corner
        ctx.font = `500 ${20 * UU}px ${HUDT}`;
        ctx.fillStyle = ink(0.7);
        ctx.fillText(depthUnit(), rx0, base); /* (6.0.3); (6.3.0) larger */
        if (this.bloodK > 0.01) {
          ctx.save();
          ctx.shadowColor = 'transparent';
          ctx.fillStyle = `rgba(96,14,12,${(0.95 * this.bloodK).toFixed(3)})`;
          ctx.fillText(depthUnit(), rx0, base);
          ctx.restore();
        }
        // (5.9.6) the figure changes calmly: a small dead zone so it does not flicker as he bobs on a metre's line, and
        // the new number slides in a little and fades up over a quarter second while the old one fades out (the last digit
        // used to snap over in the last quarter metre, and the next digit's top showed under the window)
        {
          ctx.font = `500 ${56 * UU}px ${HUDT}`; /* (7.10.8, owner) less tall, as wide as before (narrowed less) */ /* (7.10.0, owner) not bold: lighter, taller, drawn a little narrow */
          const v = Math.max(0, e.y) * (depthUnit() === 'ft' ? 3.28084 : 1),
            xr = rx0 - 18 * UU,
            /* (6.0.3) in feet with Imperial */ lh = 56 * UU * 0.86,
            nowT = performance.now();
          if (this.dShown == null) {
            this.dShown = Math.floor(v);
            this.dPrev = null;
            this.dDir = 1;
          }
          if (v >= this.dShown + 1.12 || v < this.dShown - 0.12) {
            this.dGap = nowT - (this.dT || 0);
            this.dPrev = this.dShown;
            this.dShown = Math.floor(v);
            this.dT = nowT;
            this.dDir = this.dShown > this.dPrev ? 1 : -1;
          }
          // (7.34.1, owner) the roll never outlasts the time between changes: a quarter second at most, 70 % of the gap since the
          // last change, and none at all when the figure changes faster than every 0.15 s (a sinking sub: it just counts)
          const rollMs = Math.min(260, 0.7 * (this.dGap || 1e9)),
            k = this.dPrev == null || rollMs < 105 ? 1 : clamp((nowT - (this.dT || 0)) / rollMs, 0, 1);
          const nd = Math.max(4, String(this.dShown).length, this.dPrev == null ? 0 : String(this.dPrev).length);
          /* (7.8.0) five figures in the second sea */ ctx.save();
          ctx.beginPath();
          ctx.rect(xr - nd * dwOf(ctx) - 8 * s, base - lh - 4 * s, nd * dwOf(ctx) + 12 * s, lh + 6 * s);
          ctx.clip();
          ctx.translate(xr, 0);
          ctx.scale(0.94, 1);
          ctx.translate(-xr, 0); /* (7.10.0) narrowed toward its right edge */
          // (6.5.1) an odometer: each digit in its own fixed-width place from the right, and only a digit that changed rolls
          // (down as he goes deeper, up as he rises) while the rest stand still; a new leading digit fades in at the left
          {
            const now = String(this.dShown),
              was = this.dPrev == null ? now : String(this.dPrev),
              cw = dwOf(ctx),
              n2 = Math.max(now.length, was.length);
            ctx.fillStyle = ink(1);
            ctx.textAlign = 'center';
            for (let i = 0; i < n2; i++) {
              const a = now[now.length - 1 - i] || '',
                b = was[was.length - 1 - i] || '',
                cx2 = xr - cw * (i + 0.5);
              if (a === b || k >= 1) {
                if (a) {
                  ctx.globalAlpha = 1 * (1 - (this.roomK || 0));
                  ctx.fillText(a, cx2, base);
                }
                continue;
              }
              // (7.34.1, owner) a real counter: the changing digit rolls a whole figure inside its own window at full strength,
              // the old one out as the new one comes in (the half-faded pair drawn over each other read as a glitch)
              const asc = this.dAsc || (this.dAsc = ctx.measureText('8').actualBoundingBoxAscent || lh * 0.82),
                trav = asc + 6 * s; /* the window exactly a figure tall */
              ctx.save();
              ctx.beginPath();
              ctx.rect(cx2 - cw * 0.6, base - asc - 1 * s, cw * 1.2, asc + 2 * s);
              ctx.clip();
              ctx.globalAlpha = 1 * (1 - (this.roomK || 0));
              // (10.0.0, owner) one figure in a place at any moment: the old one slides a little way out and fades in the first
              // part of the roll, then the new one comes the rest of the way in. Rolled as a pair, half of each showed in the
              // window mid-roll, and a still caught them as two digits on top of each other ("1502" with a 4 and a 2)
              {
                const h1 = 0.45,
                  sl = trav * 0.42;
                if (k < h1) {
                  if (b) {
                    const u = k / h1;
                    ctx.globalAlpha = 1 - u * u;
                    ctx.fillText(b, cx2, base - this.dDir * sl * u);
                  }
                } else if (a) {
                  const u = (k - h1) / (1 - h1),
                    eu = u * (2 - u);
                  ctx.globalAlpha = eu;
                  ctx.fillText(a, cx2, base + this.dDir * sl * (1 - eu));
                }
              }
              ctx.restore();
            }
            ctx.globalAlpha = 1;
            ctx.textAlign = 'right';
          }
          if (k >= 1) this.dPrev = null;
          ctx.restore();
          if (this.bloodK > 0.01) {
            const Bf = this.bloodFigure(String(this.dShown), 58 * s);
            ctx.save();
            ctx.globalAlpha = this.bloodK;
            ctx.shadowColor = 'transparent';
            ctx.drawImage(Bf.c, xr + Bf.dx, base + Bf.dy);
            // (5.13.0) a heartbeat: two quick swells (lub, dub) and a rest, about once a second; the figure brightens on each
            const ph = (g.time * 1.15) % 1,
              beat = Math.exp(-Math.pow((ph - 0.06) / 0.05, 2)) + 0.6 * Math.exp(-Math.pow((ph - 0.24) / 0.05, 2));
            if (beat > 0.02) {
              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = this.bloodK * 0.45 * beat;
              ctx.drawImage(Bf.c, xr + Bf.dx, base + Bf.dy);
              ctx.globalCompositeOperation = 'source-over';
            }
            ctx.restore();
          }
          const tw0 = ctx.measureText(String(this.dShown)).width;
          this.depthSeen = true;
          this.depthReserveX = xr - dwOf(ctx) * 5 * 0.94 - 8 * s;
          /* (7.10.5, owner) room for five figures always, so the banner never shifts as a digit is added */ this.depthRect = {
            x: xr - tw0 * 0.94 - 8 * s,
            y: base - lh - 18 * s,
            w: tw0 + 26 * s + (rx0 - xr) + 8 * s,
            h: lh + 34 * s
          };
        }
        ctx.restore();
        ctx.textBaseline = 'top';
        ctx.textAlign = 'right';
        const ay = base + 16 * s;
        // (7.10.0, owner) his air lives on the anglerfish plate now (hud_plate.js); under the depth only the sub's hull
        /* (7.10.10, owner) no hull bar here: in the sub the plate's health bar is the hull's (hud_plate.js) */
        // (6.5.1) the cabin air low with a backup tank aboard: a word under the bars, where the eye already is
        if (g.airCallout) {
          ctx.save();
          ctx.textAlign = 'right';
          ctx.textBaseline = 'top';
          ctx.font = `700 ${15 * s}px ${HUDT}`;
          ctx.shadowColor = 'rgba(0,0,0,0.85)';
          ctx.shadowBlur = 5 * s;
          ctx.fillStyle = `rgba(236,226,200,${(0.75 + 0.2 * Math.sin(g.time * 2.4)).toFixed(3)})`;
          ctx.fillText('Connect a backup tank', rx0, ay + 36 * s);
          ctx.restore();
        }
        // (5.9.6) the first time under, a callout on the air bar: (7.10.0) an arrow pointing back at the plate's air bar from
        // just past its time, and the words after it
        const PA = g.profile;
        if (PA && !e.inSub && !aboard && (e.y > 1.5 || this.airTipT > 0) && !PA.tutAirSeen) {
          this.airTipT = (this.airTipT || 0) + dt;
          if (this.airTipT > 9) {
            PA.tutAirSeen = true;
            this.airTipT = 0;
          }
        }
        const AB = this.airBarAt;
        // (7.10.1) the air bar itself glows from inside (hud_plate.js reads airTipK) and the words sit under the plate, clear of
        // the banner's gap between the plate and the depth
        this.airTipK = 0;
        if (this.airTipT > 0 && PA && !PA.tutAirSeen && AB && this.plate && !g.paused && !this.panel && !e.inSub && !aboard) {
          /* his own air only, not the sub's */
          const k = Math.min(1, this.airTipT / 0.4, (9 - this.airTipT) / 0.6),
            Pl = this.plate;
          this.airTipK = k;
          ctx.save();
          ctx.globalAlpha = k;
          const wx = Math.max(Pl.x0 + 280 * Pl.K, (this.menuRightX || 0) + 10 * UU),
            wy = Pl.bottom + 14 * UU;
          ctx.font = `700 ${24 * s}px ${HUDF}`;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          ctx.shadowColor = 'rgba(0,0,0,0.9)';
          ctx.shadowBlur = 6 * s;
          ctx.fillStyle = '#efe8d2';
          ctx.fillText('Your air', wx, wy);
          ctx.font = `500 ${18 * s}px ${HUDF}`;
          ctx.fillStyle = 'rgba(239,232,210,0.85)';
          ctx.fillText('Come up before it runs out', wx, wy + 28 * s);
          ctx.restore();
        }
        pressNote = null; // (7.11.2, owner) the pressure stands alone, centred under the radar (depth, radar, pressure in one column)
        yy =
          base +
          9 * 0.88 * UU -
          20 *
            s; /* (7.10.10, owner) the radar's top always the same gap under the depth as the big button's to the small ones round it (9 of the controls' units); nothing ever moves it */
        // (6.3.0) the pressure he is under, once he feels it: how much faster his air goes (the same curve for every suit,
        // by metres past its depth). Cream at first, turning to the deep danger red as it climbs (9.17.2, owner)
        if (!e.inSub && !aboard && (g.diverPress || 1) > 1.05) {
          const pm = g.diverPress,
            k3 = clamp((pm - 1) / 6, 0, 1);
          pressNote = [
            `Pressure \u00d7${pm < 10 ? pm.toFixed(1) : Math.round(Math.min(pm, 1e6)).toLocaleString('en-US')}`,
            `rgb(${Math.round(lerp(cr, 200, k3))},${Math.round(lerp(cg, 34, k3))},${Math.round(lerp(cb, 43, k3))})` /* (9.17.2, owner: it went orange; danger is the story's deep red #c8222b) */
          ];
        } /* (7.10.10) with the notes beside the radar, never under the depth (it pushed the radar down) */
        if ((g.loadKg || 0) > 10 && !e.inSub) notes.push([`Heavy: ${Math.round(g.loadKg)} kg`, '#c8222b']);
        const py = pad - 8 * s;
        // hidden: a small leaf at the plate's left
        if (g.concealed) {
          const icx = cx0 - 16 * s,
            icy = py + 22 * s;
          ctx.fillStyle = 'rgba(150,200,170,0.9)';
          ctx.beginPath();
          ctx.moveTo(icx - 7 * s, icy + 5 * s);
          ctx.quadraticCurveTo(icx - 6 * s, icy - 7 * s, icx + 7 * s, icy - 6 * s);
          ctx.quadraticCurveTo(icx + 5 * s, icy + 5 * s, icx - 7 * s, icy + 5 * s);
          ctx.fill();
        }
      }
      const left = e.inSub && !onTank ? g.sub.o2 / Math.max(0.0001, g.subDrain) : e.o2 / Math.max(0.0001, g.diverDrain);
      const sec = Math.max(0, Math.floor(left));
      if (g.noAir && !e.atSurface) {
        /* (4.28) the message line says it; not twice */
      } else if (!e.atSurface && o2 < 0.25 && !g.firstDive)
        notes.push([sec >= 60 ? `${Math.floor(sec / 60)} min ${sec % 60} s of air` : `${sec} s of air`, '#c8222b']);
      // (4.28) no pressure multiplier: the air line draining faster says it
      if (e.inSub) {
        const hi = clamp(g.sub.hull, 0, 1);
        // (7.10.11, owner) no notes beside the radar for the hull: the plate's hull bar breathes rust while it leaks; the words
        // are said once, beside the sub, when the leak starts, and a failing hull is a warning in the banner
        if (hi < 0.99 && !this.leakSaid) {
          this.leakSaid = true;
          (g.says = g.says || []).push({ text: 'Hull leaking', at: 'sub', t: 0 });
        } else if (hi >= 0.99) this.leakSaid = false;
        if (g.sub.failing != null && !this.failSaid) {
          this.failSaid = true;
          this.toast('Hull failing!', 'warn');
        } else if (g.sub.failing == null) this.failSaid = false;
      }
      const ap = g.autopilot;
      if (ap && e.inSub && g.homeRun) notes.push(['Autopilot home', '#e6dec4']);
      if (ap && !e.inSub && !g.sub.imploded && (ap.active || ap.state === 'waiting')) {
        const dsub = Math.hypot(g.sub.x - e.x, g.sub.y - e.y);
        let txt;
        if (ap.state === 'home') txt = `Sub going home`;
        else if (ap.holding && ap.remaining < 3) txt = `Sub holding at ${Math.round(g.sub.y)} m`;
        else if (ap.state === 'waiting') txt = `Sub ${Math.round(dsub)} m away`;
        else txt = `Sub coming, ${Math.ceil(ap.eta || 0)} s`;
        notes.push([txt, ap.holding ? '#c8222b' : '#e6dec4']);
      }
      // the seafloor sonar (a fitted extra): under the instrument, the bottom below and around the sub, 160 m across
      const sonarOn =
        e.inSub && g.addons && g.addons.sonar && !dying && !g.sub.imploded; /* (7.10.10) drawn beside the radar below, never pushing it down */
      // (5.1.1) on a touch screen the radar sits under the instrument; the bottom right is the actions'
      // (5.15.6) as large as fits between the air bar and the corner of buttons (88 at most, as the owner asked), so the two
      // never overlap whatever the phone
      const room = this.arcTop ? (this.arcTop - (yy + 8 * s) - 10 * s) / 2 : 88 * s,
        rrT = Math.max(32 * s, Math.min(57.6 * s, room - 6 * s)) /* (7.10.8, owner) the radar 20 % smaller */,
        rcyT = yy + 20 * s + rrT; // (6.3.0) a little smaller, and lower // (5.6.9b) 44 to 56; (5.9.6) 66; (5.13.0) 88
      const notesAt = { x: W - 8 * (this.pxPt || 1.5) * (this.U || 1) - 2 * rrT - 14 * s, y: yy + 20 * s + (sonarOn ? 80 * s : 0) };
      // (5.15.6) on a phone the notes stand to the left of the radar, clear of the buttons
      if (sonarOn) this.drawSonar(ctx, g, notesAt.x, yy + 20 * s, s);
      if (pressNote) {
        const rcx = W - 8 * (this.pxPt || 1.5) * (this.U || 1) - rrT;
        ctx.save();
        ctx.font = `700 ${17 * s}px ${HUDF}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.shadowColor = 'rgba(0,0,0,0.9)';
        ctx.shadowBlur = 5 * s;
        ctx.shadowOffsetY = 1;
        ctx.fillStyle = pressNote[1];
        ctx.fillText(pressNote[0], rcx, rcyT + rrT + 6 * s);
        ctx.restore();
      }
      yy = rcyT + rrT + 16 * s;
      // ---------- the words: under the instrument, centred on it ----------
      {
        let ny = notesAt ? notesAt.y : yy;
        ctx.save();
        ctx.font = `700 ${19 * s}px ${HUDF}`;
        ctx.textAlign = notesAt ? 'right' : 'center';
        ctx.textBaseline = 'top';
        ctx.shadowColor = 'rgba(0,0,0,0.9)';
        ctx.shadowBlur = 5 * s;
        ctx.shadowOffsetY = 1;
        for (const [t, c] of notes) {
          ctx.fillStyle = c;
          ctx.fillText(t, notesAt ? notesAt.x : ccx, ny);
          ny += 24 * s;
        }
        ctx.restore();
      }
      // ---------- the radar: large, in the bottom right corner ----------
      const rr = rrT,
        rcx = W - 8 * (this.pxPt || 1.5) * (this.U || 1) - rr,
        rcy = rcyT; /* (7.10.0, owner) nearer the edge */ // (5.15.7) on a phone, out to the right edge under the settings coin
      this.radarAt = { x: rcx, y: rcy, r: rr }; // (5.6.1) the column under it hangs from here
      ctx.save();
      // (5.13.0) a real sonar scope (the owner's reference): dark green glass with a faint grid behind, four range rings, a
      // bearing ring of ticks (longer each 30 degrees, longest at the quarters), and a sweep in a dim olive phosphor with a
      // bright leading edge and a long fading tail; the contacts it passes glow, then fade until it comes round again
      // (9.2.1, the owner's approved mock-up, docs/V9_RECORD.md section 6) the same cliché scope in the new look: near-black
      // glass a little see-through, two range rings and the cross in a dull green, no grid; its bezel (fittings.js radarRim)
      {
        const gl = ctx.createRadialGradient(rcx - rr * 0.25, rcy - rr * 0.3, rr * 0.1, rcx, rcy, rr);
        gl.addColorStop(0, 'rgba(10,20,17,0.8)');
        gl.addColorStop(1, 'rgba(3,8,8,0.86)');
        ctx.beginPath();
        ctx.arc(rcx, rcy, rr, 0, TAU);
        ctx.fillStyle = gl;
        ctx.fill();
      }
      ctx.clip();
      {
        const PH = (a) => `rgba(134,168,134,${a})`;
        ctx.lineWidth = 1.1 * s;
        ctx.strokeStyle = PH(0.42);
        for (const k of [0.34, 0.67]) {
          ctx.beginPath();
          ctx.arc(rcx, rcy, rr * k, 0, TAU);
          ctx.stroke();
        }
        ctx.strokeStyle = PH(0.34);
        ctx.beginPath();
        ctx.moveTo(rcx - rr, rcy);
        ctx.lineTo(rcx + rr, rcy);
        ctx.moveTo(rcx, rcy - rr);
        ctx.lineTo(rcx, rcy + rr);
        ctx.stroke();
      }
      this.sweep = (this.sweep + dt * 1.6) % TAU;
      const sg = ctx.createConicGradient ? ctx.createConicGradient(this.sweep - 1.1, rcx, rcy) : null;
      if (sg) {
        sg.addColorStop(0.07, 'rgba(134,168,134,0)');
        sg.addColorStop(0.17, 'rgba(150,184,148,0.34)');
        sg.addColorStop(0.175, 'rgba(134,168,134,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(rcx - rr, rcy - rr, rr * 2, rr * 2);
        ctx.strokeStyle = 'rgba(196,214,180,0.72)';
        ctx.lineWidth = 1.6 * s;
        ctx.beginPath();
        ctx.moveTo(rcx, rcy);
        ctx.lineTo(rcx + Math.cos(this.sweep) * rr, rcy + Math.sin(this.sweep) * rr);
        ctx.stroke();
      }
      // (7.35.0, owner) the radar's range: 500 m, always (Echo searches its share of it)
      {
        const want = 500;
        this.radarRange = this.radarRange || 500;
        /* (7.35.0, owner) the radar reaches 500 m (7.7.2: 1,000); the thing's own pace is unchanged */ this.radarRange +=
          (want - this.radarRange) * Math.min(1, dt * 2.5);
      }
      const RR = this.radarRange;
      // his traps: small amber marks where their lines are
      for (const tr of g.traps || []) {
        const dx = tr.x - e.x,
          dy = tr.y - e.y,
          d = Math.hypot(dx, dy);
        if (d > RR) continue;
        const k = rr * Math.min(1, d / RR);
        ctx.fillStyle = 'rgba(240,190,90,0.9)';
        ctx.beginPath();
        ctx.arc(rcx + (dx / (d || 1)) * k, rcy + (dy / (d || 1)) * k, 2 * s, 0, TAU);
        ctx.fill();
      }
      // (7.6.30, owner) the Echo family searches the radar's whole range by its share of it (Echo 40 %, Echo+ 60 %, Fathom
      // 80 %, Whalesong 100 %) for the exotics and legendaries there (the real ones about and the far contacts the ping found,
      // main.js echoContacts), each a plain dot: one bone colour for Echo and Echo+, exotics purple and legendaries amber from
      // Fathom up. Nothing round them
      if (g.echoT > 0) {
        const al = Math.min(1, g.echoT / 1.5),
          lv = Math.max(1, Math.min(4, g.echoLv || 1)),
          reach = ECHO[lv].r,
          split = lv >= 3; /* (7.35.0, owner) 100, 250, 375, 500 m (half of 7.7.2's), and only the share it hears */
        // (7.9.22, owner) as a real radar shows a contact: where the sweep last found it, fading until it comes round again
        // (as the thing's own blip), and smaller than the thing's mark
        const mem = this.echoMem || (this.echoMem = new Map()),
          live = new Set();
        const dot = (key, x, y, R) => {
          live.add(key);
          let M = mem.get(key);
          const a = Math.atan2(y - e.y, x - e.x),
            da = (((this.sweep - a) % TAU) + TAU) % TAU;
          if (da < dt * 1.7 + 0.001 || !M) {
            if (!M) {
              M = { life: 0 };
              mem.set(key, M);
            }
            if (da < dt * 1.7 + 0.001) {
              M.x = x;
              M.y = y;
              M.life = 1;
            }
          }
          if (!(M.life > 0) || M.x == null) return;
          const dx = M.x - e.x,
            dy = M.y - e.y,
            d = Math.hypot(dx, dy);
          if (d > reach) return;
          const k = rr * Math.min(1, d / RR),
            px = rcx + (dx / (d || 1)) * k,
            py = rcy + (dy / (d || 1)) * k;
          ctx.globalAlpha = al * Math.min(1, M.life * 1.3);
          ctx.fillStyle = !split ? '#e6dcc0' : R === 'legendary' ? '#f2c56e' : '#b98fe0';
          ctx.beginPath();
          ctx.arc(px, py, (R === 'legendary' && split ? 1.6 : 1.3) * s, 0, TAU);
          ctx.fill();
        };
        for (const [key, M] of mem) {
          M.life -= dt * 0.28;
          if (!live.has(key) && M.life <= 0) mem.delete(key);
        }
        ctx.globalAlpha = al;
        const seen = new Set();
        for (const C of g.echoC || []) {
          if (C.fish) {
            if (C.fish.dead) continue;
            seen.add(C.fish);
            dot(C.fish, C.fish.x, C.fish.y, C.rk);
          } else dot(C, C.x, C.y, C.rk);
        }
        for (const c of (g.fauna && g.fauna.list) || []) {
          if (c.dead || seen.has(c)) continue;
          const R = c.rk || (c.rk = (rarityOf(c.sp) || {}).id || 'common');
          if (
            (R === 'exotic' || R === 'legendary') &&
            echoHears(lv, R, (g.echoKey || 0) + ':' + (c.uid || (c.uid = Math.random().toString(36).slice(2))))
          )
            dot(c, c.x, c.y, R);
        }
        ctx.globalAlpha = 1;
      }
      const ent = g.entity;
      if (ent && ent.dist < RR && !dying && !(ent.offRadarT > 0)) {
        // (5.16.0) after it loses you in the dark it stays off the radar a minute
        const a = Math.atan2(ent.y - e.y, ent.x - e.x);
        const da = (((this.sweep - a) % TAU) + TAU) % TAU;
        if (da < dt * 1.7 + 0.001) {
          this.blip = { a, d: ent.dist, life: 1, blue: !!ent.flee };
          g.audio && g.audio.sonar(0.03 + fx.dread * 0.04);
        }
      }
      if (this.blip) {
        this.blip.life -= dt * 0.45;
        if (this.blip.life <= 0) this.blip = null;
        else {
          const r = Math.min(1, this.blip.d / RR) * rr;
          const bxp = rcx + Math.cos(this.blip.a) * r,
            byp = rcy + Math.sin(this.blip.a) * r;
          const bg2 = ctx.createRadialGradient(bxp, byp, 0, bxp, byp, 6 * s);
          const BC = this.blip.blue ? '110,170,240' : '255,90,70';
          bg2.addColorStop(0, `rgba(${BC},${this.blip.life})`);
          bg2.addColorStop(1, `rgba(${BC},0)`); /* (7.7.3, owner) driven off: its mark blue */
          ctx.fillStyle = bg2;
          ctx.beginPath();
          ctx.arc(bxp, byp, 6 * s, 0, TAU);
          ctx.fill();
          ctx.fillStyle = this.blip.blue
            ? `rgba(90,150,226,${Math.min(1, this.blip.life * 1.3).toFixed(3)})`
            : `rgba(214,56,40,${Math.min(1, this.blip.life * 1.3).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(bxp, byp, 2.4 * s, 0, TAU);
          ctx.fill(); // (7.6.0, owner) the thing is a red dot, nothing drawn round it (the bracket is gone)
        }
      }
      // (8.7.0, owner) the main story's person or place, when it is within the radar's reach: a small bone lozenge, steady, dark-edged
      {
        const q = g.storyGoal,
          M0 = g.earl.inSub ? g.sub : g.earl;
        if (q && !g.fight) {
          const dx = q.x - M0.x,
            dy = q.y - M0.y,
            d = Math.hypot(dx, dy);
          if (d < RR && d > 4) {
            const r = (d / RR) * rr,
              a = Math.atan2(dy, dx),
              px = rcx + Math.cos(a) * r,
              py = rcy + Math.sin(a) * r,
              z = 3.1 * s;
            ctx.save();
            ctx.translate(px, py);
            ctx.beginPath();
            ctx.moveTo(0, -z);
            ctx.lineTo(z * 0.72, 0);
            ctx.lineTo(0, z);
            ctx.lineTo(-z * 0.72, 0);
            ctx.closePath();
            ctx.fillStyle = '#e6dcc0';
            ctx.fill();
            ctx.strokeStyle = 'rgba(10,14,10,0.9)';
            ctx.lineWidth = 0.9 * s;
            ctx.stroke();
            ctx.restore();
          }
        }
      }
      // (6.8.0) the radar ghost: when the sweep passes its bearing, a large contact at the very edge, there for half a
      // second, then gone; a duller red than the thing's own blip and twice its size, with no sound but the sweep's own
      if (g.radarGhost && !dying) {
        const a = g.radarGhost.a,
          da = (((this.sweep - a) % TAU) + TAU) % TAU;
        if (da < dt * 1.7 + 0.001) {
          this.ghostBlip = { a, life: 1 };
          g.radarGhost = null;
        }
      }
      if (this.ghostBlip) {
        const G = this.ghostBlip;
        G.life -= dt * 1.6;
        if (G.life <= 0) this.ghostBlip = null;
        else {
          const r = rr * 0.88,
            bx = rcx + Math.cos(G.a) * r,
            by = rcy + Math.sin(G.a) * r,
            R = 14 * s,
            al = Math.min(1, G.life * 1.6) * 0.9;
          const gr = ctx.createRadialGradient(bx, by, 0, bx, by, R);
          gr.addColorStop(0, `rgba(196,82,64,${al.toFixed(3)})`);
          gr.addColorStop(0.5, `rgba(170,66,52,${(al * 0.5).toFixed(3)})`);
          gr.addColorStop(1, 'rgba(150,60,48,0)');
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.ellipse(bx, by, R, R * 0.7, G.a + Math.PI / 2, 0, TAU);
          ctx.fill();
        }
      }
      // the sapphire eye: sapphires within 150 m are blue points
      if (g.profile && g.profile.eye && !dying) {
        for (const p of g.world.pickups) {
          if (p.taken || p.type !== 'sapphire') continue;
          const ds = Math.hypot(p.x - e.x, p.y - e.y);
          if (ds > 150) continue;
          const as = Math.atan2(p.y - e.y, p.x - e.x),
            k = ds / RR;
          ctx.fillStyle = `rgba(110,150,255,${(0.6 + 0.3 * Math.sin(g.time * 3 + p.phase)).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(rcx + Math.cos(as) * k * rr, rcy + Math.sin(as) * k * rr, 2 * s, 0, TAU);
          ctx.fill();
        }
      }
      // the sub's transponder: a steady pale square inside 200 m, a tick on the rim beyond
      if (!e.inSub && !g.sub.imploded && !dying) {
        const ds = Math.hypot(g.sub.x - e.x, g.sub.y - e.y),
          as = Math.atan2(g.sub.y - e.y, g.sub.x - e.x);
        const k = Math.min(1, ds / RR) * (ds > RR ? 0.92 : 1);
        const sxp = rcx + Math.cos(as) * k * rr,
          syp = rcy + Math.sin(as) * k * rr;
        const on = ap && ap.active ? 0.55 + 0.45 * Math.sin(g.time * 5) : 0.75;
        ctx.fillStyle = `rgba(240,220,160,${on.toFixed(3)})`;
        const q = (ds > RR ? 1.6 : 2.2) * s;
        ctx.fillRect(sxp - q, syp - q, q * 2, q * 2);
      }
      ctx.restore();
      ctx.fillStyle = 'rgba(226,220,204,0.8)';
      ctx.beginPath();
      ctx.arc(rcx, rcy, 1.6 * s, 0, TAU);
      ctx.fill();
      {
        const dk = g.earl && !g.aboard ? Math.max(0, Math.min(1, ((g.earl.y || 0) - 120) / 700)) : 0;
        ctx.save();
        ctx.globalAlpha *= 1 - 0.28 * dk;
        radarRim(ctx, rcx, rcy, rr, s);
        ctx.restore();
      } // (9.13.7, owner) the rim dims in the dark as the action buttons do
      // the carried things stack upward from here
      // ---------- the sub: a button for C (call it to you, or the autopilot home) ----------
      this.subHot = null;

      // ---------- Q / E items: in the right-hand column, only when carried ----------
      // (claude-polish) a small steel plate in a brass rim, as the journal and chart buttons
      // (olive) the item slots: the same raised olive plate and well as the hotbar

      const slots = [];
      if (e.inSub && (g.items.airTank > 0 || g.tankFit))
        slots.push(['r', 'R', 'Air tank', g.items.airTank, '#9fd4ff', g.tankFit ? g.tankFit / 3 : 0]);
      if (g.items.necklace > 0) slots.push(['e', 'E', 'Glow stick', g.items.necklace, '#86ea96', 0]);
      // the sub's trawl net (N): which net is in the hatch, and while it is out, how long it has been towing
      if (e.inSub) {
        const n = g.subNet,
          kinds = netKinds(g.items),
          N = n ? n.T : kinds.length ? NETS_SUB[kinds[0]] : null; // (4.11.0) every kind in the hatch
        const state = n
          ? n.phase === 'tow'
            ? g.trawlTaught
              ? 'Out'
              : 'Out, N closes'
            : n.phase === 'torn'
              ? 'Torn'
              : 'Hauling'
          : kinds.length
            ? kinds.map((k) => NETS_SUB[k].short).join(' + ')
            : 'No net';
        if (n || N)
          slots.push([
            'n',
            'N',
            state,
            n || N ? 1 : 0,
            n ? '#e8b070' : kinds.includes('adv') ? '#f0c060' : '#e8b070',
            n && n.phase === 'tow' ? Math.min(1, n.pt / (n.T.tow || TOW_MAX)) : 0,
            n ? 0 : netsOf(g.items).basic
          ]); // (the badge: two beginner nets)
      }
      this.slotHot = {};
      this.itemSlots = slots;
    }
    // (4.28) no cash on the HUD: it cannot change under water. It is in the inventory, the journal and the shops.

    if (!aboard) {
      // ---------- tools and specimens, bottom centre ----------
      ctx.restore(); /* the depth's and radar's fading with the plate ends */
      if (g.profile && g.mode === 'play' && !dying && !this.panel) this.drawGear(g, W, H, s, dt); // (5.4) touch: not under an open panel

      // ---------- marked: the thing's eye, under the money ----------
      // (5.10.10) the one sign of being marked (the vast eye in the water is gone): larger, matte (no halo, no wet
      // shine), darker and bloodshot. It watches: as the thing comes nearer the lids part wider and the slit narrows.
      // Each good deed fades it a step.
      if (!(g.entity && g.entity.marked)) this.wasMarked = false;
      if (g.entity && g.entity.marked && !dying && performance.now() - (this.plateAt || 0) < 120 && (this.calmK || 0) < 0.98) {
        /* (9.9.1) only while the plate itself is being drawn: never the eye alone */ /* (9.7.0, owner) the eye is part of the profile: shown and hidden with the plate, never left alone over a card */
        const calm = 0 /* (5.16.0) no calm meter */,
          near = clamp(1 - (g.entity.dist ?? 2000) / 900, 0, 1);
        const a = 1 - calm * 0.6;
        // (6.0.6) one eye, the painted picture (eyePicture), with its slit and lids laid on live: quiet and dim while the
        // thing is far, warmer as it comes; the slow heavy blink, and the slit narrowing to a thread when it is close
        // (6.1.11) it cannot be missed: when the mark lands, a large eye opens slowly (6.2.0: under the money), and holds
        // line, and holds; then it draws back to a smaller narrowed slit that stays while he is marked, pulsing faintly as
        // the thing comes nearer, and the lids snap wide when it is close
        if (!this.wasMarked) {
          this.wasMarked = true;
          this.markT0 = g.time;
        }
        const mt = g.time - this.markT0,
          big = mt < 4.6 ? 1 : clamp(1 - (mt - 4.6) / 1.4, 0, 1),
          ease = (q) => q * q * (3 - 2 * q);
        // (6.2.0) back under the money, as in 6.0.7, but the larger, thicker eye: it opens at its largest, then settles
        const E = eyePicture(),
          uE = (this.pxPt || 1.5) * (this.U || 1),
          ew = ((10.5 + 10.5 * ease(big)) * uE * E.ew) / E.eh,
          sc = ew / E.ew; // (7.10.0, owner) half its old size, under the radar (opening at the old size when the mark lands)
        const PLm = this.plate,
          ex = PLm ? PLm.x0 + 1098 * PLm.K : W - 60 * uE,
          // (7.10.5, owner) on the plate, under the tail, past the money and pearls: every sign of being marked together
          ey = PLm ? PLm.y0 + 348 * PLm.K : 200 * uE;
        const close = near > 0.82,
          pulse = 0.5 + 0.5 * Math.sin((this.eyePh = (this.eyePh || 0) + clamp(g.time - (this.eyeT ?? g.time), 0, 0.1) * (2 + 5 * near)));
        this.eyeT =
          g.time; /* (7.2.8) the beat's phase moves by its speed each frame: the clock times a changing speed made it jump as the thing came near */
        const per = 9 - 3 * near,
          bt = g.time % per,
          blink = !close && mt > 6 && bt < 0.32 ? Math.sin((bt / 0.32) * Math.PI) : 0;
        const opening = clamp(mt / 1.3, 0, 1),
          rest = close ? 1 : 0.24 + 0.4 * near,
          open = Math.max(0.05, (1 - blink) * ease(opening) * (big * 0.92 + (1 - big) * rest));
        {
          const gg = ctx.createRadialGradient(ex, ey, 0, ex, ey, ew * 1.6);
          gg.addColorStop(0, `rgba(120,14,6,${(0.18 + 0.22 * near * pulse + 0.2 * big).toFixed(3)})`);
          gg.addColorStop(1, 'rgba(120,14,6,0)');
          ctx.fillStyle = gg;
          ctx.fillRect(ex - ew * 1.6, ey - ew * 1.6, ew * 3.2, ew * 3.2);
        } // a dull red breath round it
        ctx.save();
        ctx.globalAlpha *= a * (0.85 + 0.15 * Math.max(big, near));
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(ex + E.ew * sc * 0.02, ey - E.eh * sc * 0.08, E.ew * sc * 1.45, E.eh * sc * 1.7, -0.18, 0, TAU);
        ctx.clip(); /* (7.0.13) only the eye and its near hide: no stray flecks */
        ctx.drawImage(E.c, ex - E.cx * sc, ey - E.cy * sc, E.c.width * sc, E.c.height * sc);
        ctx.restore();
        ctx.save();
        ctx.translate(ex, ey);
        ctx.scale(sc, sc);
        const almond = () => {
          ctx.beginPath();
          ctx.moveTo(-E.ew, E.eh * 0.25);
          ctx.bezierCurveTo(-E.ew * 0.55, -E.eh * 1.15, E.ew * 0.3, -E.eh * 1.2, E.ew, -E.eh * 0.5);
          ctx.bezierCurveTo(E.ew * 0.45, E.eh * 0.85, -E.ew * 0.45, E.eh * 1.05, -E.ew, E.eh * 0.25);
          ctx.closePath();
        };
        almond();
        ctx.clip();
        const sw = E.eh * (0.5 - 0.3 * near) * (1 + 0.06 * Math.sin(g.time * 0.7)),
          px = 2 + Math.sin(g.time * 0.23) * 4;
        {
          const hg = ctx.createRadialGradient(px, 0, 0, px, 0, E.eh * 0.9);
          hg.addColorStop(0, 'rgba(255,150,128,0.5)');
          hg.addColorStop(1, 'rgba(230,60,44,0)');
          ctx.fillStyle = hg;
          ctx.fillRect(px - E.eh, -E.eh, E.eh * 2, E.eh * 2);
        } // the hottest gold round the pupil // the slit, with a faint dark-red edge where it meets the glow
        ctx.shadowColor = 'rgba(90,10,2,0.9)';
        ctx.shadowBlur = 6;
        ctx.fillStyle = '#040100';
        ctx.beginPath();
        ctx.moveTo(px, -E.eh * 1.25);
        ctx.quadraticCurveTo(px + sw, 0, px, E.eh * 1.25);
        ctx.quadraticCurveTo(px - sw, 0, px, -E.eh * 1.25);
        ctx.fill();
        ctx.shadowBlur = 0;
        if (open < 0.999) {
          const k = 1 - open;
          ctx.fillStyle = '#060201'; // (7.0.13) the lids close as lids do: each edge a curve following the eye, meeting in a slanted line
          const up = -E.eh * 1.25 + E.eh * 1.3 * k,
            lo = E.eh * 1.1 - E.eh * 1.05 * k,
            tilt = -E.eh * 0.35;
          ctx.beginPath();
          ctx.moveTo(-E.ew * 1.1, -E.eh * 2);
          ctx.lineTo(E.ew * 1.1, -E.eh * 2);
          ctx.lineTo(E.ew * 1.1, up + tilt);
          ctx.quadraticCurveTo(0, up - E.eh * 0.55 * (1 - k * 0.6), -E.ew * 1.1, up - tilt * 0.4);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-E.ew * 1.1, E.eh * 2);
          ctx.lineTo(E.ew * 1.1, E.eh * 2);
          ctx.lineTo(E.ew * 1.1, lo + tilt * 0.6);
          ctx.quadraticCurveTo(0, lo + E.eh * 0.45 * (1 - k * 0.6), -E.ew * 1.1, lo - tilt * 0.2);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(150,40,20,0.35)';
          ctx.lineWidth = E.eh * 0.06;
          ctx.beginPath();
          ctx.moveTo(E.ew * 1.1, up + tilt);
          ctx.quadraticCurveTo(0, up - E.eh * 0.55 * (1 - k * 0.6), -E.ew * 1.1, up - tilt * 0.4);
          ctx.stroke();
        }
        ctx.restore();
        ctx.restore();
      }

      // ---------- what the tool can reach ----------
      // with hints off the prompts are short and quiet: just the key and the action, no box

      // (2.6.6) "Space  Atlantic herring": the key, then the name, plain, in the name's rarity colour

      // the catch tag is a setting (pause menu); other Space prompts stay
      const capHidden = false; /* (7.6.21, owner) fish names always shown: the option is gone */
      // (2.6.3) Hints off hides only the tips (hud.hint); what F or Space does is always shown, in its box
      // (4.0.0) what the tool can reach, said below (the prompts are all drawn together, after this)
      const capOn = g.capPrompt && !capHidden && !dying && !g.kill && !g.tutHidePrompts; // (4.4.0) the tutorial shows its own
      // (4.0.6) a name alone, in its rarity's colour
      this.capWant = capOn ? [g.capPrompt, g.capRarity ? g.capRarity.col : g.capPrompt.startsWith('Space') ? '#d6ecce' : '#ece6d2', g.capIcon] : null;
    }
    // ---------- interaction prompts ----------
    // (4.0.0) both prompts fade in and out, and one crossfades into the next; the shade behind them is one
    // fixed soft pool that fades with them. (5.1.1) On a touch screen these are the action buttons instead.

    // (5.1.1) a touch screen: the actions, bottom right (on deck too: the F action is how he goes in)
    this.inKill = !!(g.kill && !g.kill.inSub && !g.kill.esc); // (5.10.10) the controls stay where they are in its jaws, dimmed
    if (
      !this.panel &&
      g.profile &&
      g.mode === 'play' &&
      !dying &&
      (!g.kill || this.inKill) &&
      !(
        (g.paused && !g.lvlHold) /* (8.1.0) the level's moment holds the world but the HUD stays (a card never makes it vanish) */ ||
        (document.getElementById('pause') && !document.getElementById('pause').hidden)
      )
    ) {
      const dk = aboard ? 0 : clamp(((g.earl.y || 0) - 120) / 700, 0, 1);
      const tk = (this.talkK = clamp((this.talkK || 0) + ((document.body.classList.contains('talking') ? 1 : -1) * dt) / 0.35, 0, 1));
      /* (8.3.0, owner) while somebody is talking the action buttons do nothing: they ease away and come back after */ ctx.save();
      ctx.globalAlpha = (1 - 0.28 * dk) * (1 - tk);
      const h0 = this.hots.length;
      if (tk < 1) this.drawActions(g, W, H, s, dt, aboard);
      ctx.restore();
      if (tk > 0.5) this.hots.length = h0;
      if (this.inKill) this.hots.splice(h0, this.hots.length - h0, ...this.hots.slice(h0).filter((h) => h.key === 'ability' && this.killTide));
    } // (5.10.8) the controls dim gently in the dark
    // ---------- (3.0.0) the next step of the main quest line, under the Quests button ----------

    // ---------- P: frames per second, the picture's resolution, and whether lite mode is on ----------
    if (this.showFps) {
      // (5.3.5) top right, everywhere (on deck too)
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.font = `${11 * s}px ${MONO}`;
      ctx.fillStyle = 'rgba(200,225,215,0.75)';
      ctx.fillText(
        `${Math.round(this.fps || 0)} fps · ${Math.round(Math.min(1, (this.quality ?? 1) * Math.min(window.devicePixelRatio || 1, 1.25)) * 100)} % sharp${this.lite ? ' · lite' : ''}${this.lightMode ? ' · light ' + this.lightMode : ''}${this.slow30 ? ' · held at 30' : ''}`,
        W / 2,
        6 * s
      ); /* (9.14.0) which light the phone chose */
      if (this.perf) {
        const A = A3D_PERF;
        ctx.fillText(
          `logic ${this.perf.upd.toFixed(1)} · draw ${this.perf.draw.toFixed(1)} (animals ${A.n}: gl ${A.add.toFixed(1)}, copy ${A.blit.toFixed(1)}) ms`,
          W / 2,
          19 * s
        );
      } /* (7.24.0) the frame's time, split: the game's logic, all drawing, and inside it the WebGL animals and their copies into the picture */
    }
    // ---------- toasts ----------
    ctx.textAlign = 'center';
    let ty = pad + 6 * s; // each line below the last, spaced by its own size, so big and small lines never overlap
    for (let i = 0; i < this.toasts.length; i++) {
      const tt = this.toasts[i];
      tt.t += dt;
      if (this.onShow) continue; // (3.4.0) the message line shows them
      const a = clamp(Math.min(tt.t * 3, (4.5 - tt.t) * 1.5), 0, 1);
      const fs = (tt.kind === 'big' ? 24 : 18) * s;
      ctx.font = `${fs}px ${GAME}`;
      ctx.shadowColor = `rgba(0,0,0,${0.7 * a})`;
      ctx.shadowBlur = 6 * s;
      if (tt.kind.startsWith('rar:')) {
        ctx.globalAlpha = a;
        ctx.fillStyle = tt.kind.slice(4);
      } else ctx.fillStyle = tt.kind === 'warn' ? `rgba(244,110,98,${a})` : tt.kind === 'note' ? `rgba(240,226,190,${a})` : `rgba(230,238,236,${a})`;
      ctx.fillText(tt.text, W / 2, ty);
      ctx.shadowBlur = 0; // (3.0.0: no ×N on a repeated line: it just stays up)
      ty += fs * 1.45;
      ctx.globalAlpha = 1;
    }
    this.toasts = this.toasts.filter((tt) => tt.t < 4.5);

    // ---------- in its grip: what can still get him free, and how little time is left ----------
    const K = g.kill;
    if (K && K.window && !K.esc && K.t > K.window[0] && K.t < K.window[1] && g.mode === 'play' && this.killTide) {
      // (7.7.2, owner) nothing is written when there is nothing left to try
      const opts = [];
      if (this.killTide) opts.push(['1', 'Tidewarden']); // (5.10.8) no lamp: the Tidewarden
      const left = 1 - (K.t - K.window[0]) / (K.window[1] - K.window[0]);
      const pulse = 0.75 + 0.25 * Math.sin(K.t * 22);
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${30 * s}px ${MONO}`;
      ctx.fillStyle = `rgba(255,236,220,${pulse.toFixed(3)})`;
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 12 * s;
      // (5.10.1) no key letters on a phone: the lamp button is lit below
      ctx.fillText(opts.length ? opts.map(([k, n]) => n).join('     ') : 'Nothing left to give it', W / 2, H * 0.72);
      ctx.shadowBlur = 0;
      const bw = 360 * s,
        bx = W / 2 - bw / 2,
        by = H * 0.72 + 30 * s;
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(bx, by, bw, 5 * s);
      ctx.fillStyle = 'rgba(255,90,70,0.95)';
      ctx.fillRect(bx, by, bw * left, 5 * s);
      ctx.restore();
    }
    // ---------- death ----------
    // (6.1.9) no death screen: the sea goes black, one line says what happened, centred, in the cream the game writes
    // in, and it fades again; then he is back aboard. In the thing's jaws it is black from the first moment
  }
}
