// Pictures of the special things (2.8.1): every Exotic and Legendary drawn for the shops, the locker and the
// chest reveal, on the same background as everything else. Natural materials and colours (bone, rope, brass,
// wood, hide); only a bioluminescent part shows any light, and softly. The things use the same looks as on
// Earl (item_data.js LOOKS); the Legendaries that aren't nets are drawn one by one here.
import { drawSuit3q } from './suit_art.js';
import { toolIcon } from './tools_draw.js';
import { drawSpecialTank, SUIT_LOOK } from './earl_draw.js';
import { TAU } from './util.js';

const rgb = (hex) => {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};

// a small seeded random, so a picture is the same every time

// ---------- the things ----------
// a pair of fins laid side by side on a slant: foot pockets with heel straps and buckles, the blades with
// their stiff rails and moulded channels, then whatever makes these ones their own
function finsPic(ctx, w, h, FL, legend) {
  const S = Math.min(w / 220, h / 132);
  for (const [ox, oy, a, rot] of [
    [w * 0.2, h * 0.36, 0.7, -0.08],
    [w * 0.14, h * 0.6, 1, -0.05]
  ]) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(ox, oy);
    ctx.rotate(rot);
    ctx.scale(S, S);
    // the blade: wide at the tip, waisted where it meets the pocket
    const blade = new Path2D();
    if (FL.fx === 'rays') {
      blade.moveTo(40, -9);
      for (let k = 0; k <= 12; k++) {
        const f = k / 12;
        blade.lineTo(40 + f * 118, -10 - Math.sin(f * Math.PI) * 8 - (k % 2) * 7);
      }
      blade.lineTo(162, 12);
      blade.quadraticCurveTo(100, 16, 40, 9);
    } else {
      blade.moveTo(40, -9);
      blade.bezierCurveTo(80, -12, 120, -20, 158, -22);
      blade.quadraticCurveTo(164, 0, 158, 22);
      blade.bezierCurveTo(120, 20, 80, 12, 40, 9);
    }
    blade.closePath();
    const g = ctx.createLinearGradient(40, 0, 160, 0);
    g.addColorStop(0, FL.c[0]);
    g.addColorStop(0.6, FL.c[1]);
    g.addColorStop(1, FL.c[2]);
    ctx.fillStyle = g;
    ctx.fill(blade);
    // light across the blade, and its edge
    const sh = ctx.createLinearGradient(0, -20, 0, 20);
    sh.addColorStop(0, 'rgba(255,255,255,0.22)');
    sh.addColorStop(0.4, 'rgba(255,255,255,0)');
    sh.addColorStop(1, 'rgba(0,0,0,0.25)');
    ctx.fillStyle = sh;
    ctx.fill(blade);
    ctx.strokeStyle = FL.fx === 'glass' ? 'rgba(230,250,255,0.9)' : 'rgba(0,0,0,0.55)';
    ctx.lineWidth = FL.fx === 'glass' ? 1.4 : 2.2;
    ctx.stroke(blade); // the rails
    if (FL.fx === 'rays') {
      ctx.strokeStyle = 'rgba(255,205,180,0.65)';
      ctx.lineWidth = 0.9;
      for (let k = 1; k < 12; k++) {
        const f = k / 12;
        ctx.beginPath();
        ctx.moveTo(44, 0);
        ctx.quadraticCurveTo(40 + f * 60, -4, 40 + f * 118, -9 - Math.sin(f * Math.PI) * 8);
        ctx.stroke();
      }
    } else if (FL.fx === 'bone') {
      for (let k = 0; k < 7; k++) {
        const x = 52 + k * 15,
          gg = ctx.createLinearGradient(0, -7, 0, 7);
        gg.addColorStop(0, '#fbfff8');
        gg.addColorStop(1, '#a8b4ac');
        ctx.fillStyle = gg;
        ctx.beginPath();
        ctx.ellipse(x, 0, 6.5, 5 + k * 0.6, 0, 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = '#d8e4e8';
      ctx.lineWidth = 0.8;
      for (let k = 0; k < 6; k++) {
        const x = 58 + k * 15;
        ctx.beginPath();
        ctx.moveTo(x, -4);
        ctx.lineTo(x + 3, 4);
        ctx.stroke();
      }
    } // vertebrae and silver wire
    else if (FL.fx === 'glass') {
      ctx.strokeStyle = 'rgba(255,170,240,0.45)';
      ctx.lineWidth = 1;
      for (const y of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.moveTo(48, y * 0.5);
        ctx.quadraticCurveTo(100, y * 1.1, 154, y * 2.2);
        ctx.stroke();
      }
    } else if (FL.fx === 'wood') {
      ctx.strokeStyle = 'rgba(60,36,16,0.45)';
      ctx.lineWidth = 0.8;
      for (let k = -3; k <= 3; k++) {
        ctx.beginPath();
        ctx.moveTo(44, k * 1.6);
        ctx.bezierCurveTo(80, k * 2.2 + 2, 120, k * 3 - 1, 156, k * 3.6);
        ctx.stroke();
      }
    } // the grain of a carved paddle
    else if (FL.fx === 'stripe') {
      if (FL.stripe) {
        ctx.strokeStyle = FL.stripe;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(48, 0);
        ctx.quadraticCurveTo(100, 0, 156, 0);
        ctx.stroke();
        if (FL.twin) {
          ctx.lineWidth = 1.4;
          for (const y of [-7, 7]) {
            ctx.beginPath();
            ctx.moveTo(60, y * 0.6);
            ctx.quadraticCurveTo(110, y, 152, y * 1.7);
            ctx.stroke();
          }
        }
      }
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.2;
      for (const y of [-5, 0, 5]) {
        ctx.beginPath();
        ctx.moveTo(50, y * 0.6);
        ctx.quadraticCurveTo(100, y * 1.2, 150, y * 2.4);
        ctx.stroke();
      }
    } // channels
    // the foot pocket, its heel strap and buckle
    const pg = ctx.createLinearGradient(0, -12, 0, 12);
    pg.addColorStop(0, '#2a2e32');
    pg.addColorStop(0.5, '#16181b');
    pg.addColorStop(1, '#0a0b0c');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(-6, 0, 0, 9);
    ctx.lineTo(46, 10);
    ctx.quadraticCurveTo(52, 0, 46, -10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(4, -6);
    ctx.lineTo(42, -8);
    ctx.stroke();
    ctx.fillStyle = FL.fx === 'vintage' ? '#6a5030' : '#222';
    ctx.fillRect(-6, -3, 14, 6);
    ctx.fillStyle = FL.fx === 'vintage' ? '#c8a050' : '#8a9094';
    ctx.fillRect(4, -4, 5, 8);
    if (FL.fx === 'vintage' && FL.label !== '') {
      ctx.fillStyle = 'rgba(210,180,120,0.75)';
      ctx.font = 'italic 9px Georgia';
      ctx.fillText(FL.label || 'No. 3', 70, 4);
    } // its stencil
    ctx.restore();
  }
}
function tankPic(ctx, w, h, TL, def) {
  const u = Math.min(w / 46, h / 22);
  ctx.save();
  ctx.translate(w * 0.5 - 16 * u, h * 0.5 + 12 * u);
  if (TL && TL.fx !== 'brass') drawSpecialTank(ctx, u, TL, 0.7);
  else {
    const n = def.arch === 'twin' || def.arch === 'side' ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const y0 = (n === 2 ? -19 + i * 6.5 : -17.5) * u,
        hh = (n === 2 ? 6 : 11.5) * u,
        g = ctx.createLinearGradient(0, y0, 0, y0 + hh);
      g.addColorStop(0, '#4a3814');
      g.addColorStop(0.3, '#b8984e');
      g.addColorStop(0.6, '#86682e');
      g.addColorStop(1, '#2e220c');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(-2 * u, y0, 32 * u, hh, hh / 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(40,28,8,0.5)';
      ctx.fillRect(9 * u, y0, 0.8 * u, hh);
      ctx.fillRect(20 * u, y0, 0.8 * u, hh);
    }
    ctx.fillStyle = '#2a2016';
    ctx.beginPath();
    ctx.roundRect(29 * u, -15 * u, 4 * u, 6 * u, 1 * u);
    ctx.fill();
    ctx.fillStyle = '#c8a050';
    ctx.beginPath();
    ctx.arc(34 * u, -12 * u, 2.2 * u, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f0e4c8';
    ctx.beginPath();
    ctx.arc(34 * u, -12 * u, 1.5 * u, 0, TAU);
    ctx.fill(); // a pressure gauge
    ctx.strokeStyle = '#2a1e10';
    ctx.lineWidth = 0.25 * u;
    ctx.beginPath();
    ctx.moveTo(34 * u, -12 * u);
    ctx.lineTo(34.8 * u, -12.9 * u);
    ctx.stroke();
  }
  ctx.restore();
}
function bagPic(ctx, w, h, def) {
  const cx = w / 2,
    cy = h * 0.52,
    bw = h * 0.44,
    bh = h * 0.6;
  ctx.save();
  if (def.id === 'broodpouch') {
    const g = ctx.createRadialGradient(cx - bw * 0.2, cy - bh * 0.1, 0, cx, cy, bh * 0.7);
    g.addColorStop(0, '#d8b8b8');
    g.addColorStop(0.6, '#a07a80');
    g.addColorStop(1, '#5a3a42');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.35, cy - bh * 0.45);
    ctx.bezierCurveTo(cx - bw * 0.9, cy - bh * 0.1, cx - bw * 0.6, cy + bh * 0.5, cx, cy + bh * 0.5);
    ctx.bezierCurveTo(cx + bw * 0.6, cy + bh * 0.5, cx + bw * 0.9, cy - bh * 0.1, cx + bw * 0.35, cy - bh * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#4a2a32';
    for (let k = 0; k < 7; k++) {
      const x = cx + Math.sin(k * 2.3) * bw * 0.35,
        y = cy + Math.cos(k * 1.7) * bh * 0.2;
      ctx.beginPath();
      ctx.ellipse(x, y, bw * 0.07, bw * 0.04, k, 0, TAU);
      ctx.fill();
      ctx.fillRect(x + bw * 0.05, y - bw * 0.01, bw * 0.06, bw * 0.02);
    } // little shapes inside, like seahorse fry
  } else if (def.id === 'stomach') {
    const g = ctx.createRadialGradient(cx, cy - bh * 0.1, 0, cx, cy, bh * 0.7);
    g.addColorStop(0, '#c89a7a');
    g.addColorStop(0.6, '#8a5a40');
    g.addColorStop(1, '#4a2818');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, bw * 0.75, bh * 0.45, 0.3, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,30,15,0.5)';
    ctx.lineWidth = h * 0.012;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.ellipse(cx + k * bw * 0.18, cy, bw * 0.1, bh * 0.36, 0.3, 0.5, 2.6);
      ctx.stroke();
    } // folds
    ctx.fillStyle = '#4a1a0e';
    ctx.beginPath();
    ctx.ellipse(cx - bw * 0.5, cy - bh * 0.32, bw * 0.16, bw * 0.1, 0.6, 0, TAU);
    ctx.fill();
  } else if (def.id === 'eelpurse') {
    // (5.16.5) matched to its shop picture: mottled olive-black eel hide, a fold-over flap, a bone toggle
    const L = cx - bw * 0.7,
      T = cy - bh * 0.3,
      Wd = bw * 1.4,
      Hd = bh * 0.7;
    const g = ctx.createLinearGradient(0, T, 0, T + Hd);
    g.addColorStop(0, '#4a4a34');
    g.addColorStop(0.55, '#2a281c');
    g.addColorStop(1, '#100e08');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(L, T, Wd, Hd, bh * 0.2);
    ctx.fill();
    ctx.fillStyle = 'rgba(8,7,4,0.16)';
    for (let k = 0; k < 14; k++) {
      ctx.beginPath();
      ctx.ellipse(L + (((k * 37) % 100) / 100) * Wd, T + (((k * 53) % 100) / 100) * Hd, bw * 0.07, bw * 0.045, 0, 0, TAU);
      ctx.fill();
    } // mottling
    ctx.fillStyle = '#3e3c2a';
    ctx.beginPath();
    ctx.moveTo(L, T + bh * 0.04);
    ctx.lineTo(L + Wd, T + bh * 0.04);
    ctx.lineTo(L + Wd * 0.98, T + Hd * 0.3);
    ctx.lineTo(cx, T + Hd * 0.62);
    ctx.lineTo(L + Wd * 0.02, T + Hd * 0.3);
    ctx.closePath();
    ctx.fill(); // the flap
    ctx.strokeStyle = 'rgba(214,204,170,0.5)';
    ctx.lineWidth = h * 0.006;
    ctx.setLineDash([h * 0.014, h * 0.014]);
    ctx.beginPath();
    ctx.moveTo(L + Wd * 0.05, T + Hd * 0.3);
    ctx.lineTo(cx, T + Hd * 0.56);
    ctx.lineTo(L + Wd * 0.95, T + Hd * 0.3);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#d8ccaa';
    ctx.beginPath();
    ctx.roundRect(cx - bw * 0.14, T + Hd * 0.7, bw * 0.28, bh * 0.07, bh * 0.03);
    ctx.fill(); // the bone toggle
    ctx.strokeStyle = '#2a2216';
    ctx.lineWidth = h * 0.01;
    ctx.beginPath();
    ctx.moveTo(cx, T + Hd * 0.62);
    ctx.lineTo(cx, T + Hd * 0.7);
    ctx.stroke();
  } else if (def.bagLook && def.bagLook.fx !== 'satchel') {
    designedBag(ctx, w, h, cx, cy, bw, bh, def.bagLook);
  } else {
    // an Exotic satchel: waxed canvas, leather straps, brass rings
    const sb = (def.bagLook && def.bagLook.body) || '#8a7a52';
    const g = ctx.createLinearGradient(0, cy - bh * 0.3, 0, cy + bh * 0.4);
    g.addColorStop(0, sb);
    g.addColorStop(1, shade(sb, 0.35));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(cx - bw * 0.75, cy - bh * 0.25, bw * 1.5, bh * 0.68, bh * 0.06);
    ctx.fill();
    ctx.fillStyle = '#6a5838';
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.78, cy - bh * 0.25);
    ctx.lineTo(cx + bw * 0.78, cy - bh * 0.25);
    ctx.lineTo(cx + bw * 0.7, cy + bh * 0.08);
    ctx.quadraticCurveTo(cx, cy + bh * 0.16, cx - bw * 0.7, cy + bh * 0.08);
    ctx.closePath();
    ctx.fill(); // the flap
    ctx.fillStyle = '#4a3420';
    for (const x of [-0.4, 0.4]) ctx.fillRect(cx + x * bw - bw * 0.05, cy - bh * 0.26, bw * 0.1, bh * 0.45);
    ctx.strokeStyle = '#c8a050';
    ctx.lineWidth = h * 0.015;
    for (const x of [-0.4, 0.4]) {
      ctx.beginPath();
      ctx.arc(cx + x * bw, cy + bh * 0.14, bw * 0.06, 0, TAU);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(40,30,15,0.5)';
    ctx.lineWidth = h * 0.006;
    ctx.setLineDash([h * 0.02, h * 0.015]);
    ctx.strokeRect(cx - bw * 0.7, cy - bh * 0.2, bw * 1.4, bh * 0.58);
    ctx.setLineDash([]); // stitching
  }
  ctx.restore();
}
const shade = (c, k) => {
  const [r, g, b] = rgb(c);
  return `rgb(${Math.round(r * (1 - k))},${Math.round(g * (1 - k))},${Math.round(b * (1 - k))})`;
};
// (3.0.0) the bags of the Exotics and the Rares, one style each: a body colour and a trim
function designedBag(ctx, w, h, cx, cy, bw, bh, L) {
  const body = L.body,
    acc = L.accent,
    lw = Math.max(1, h * 0.012);
  const fillG = (y0, y1) => {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, body);
    g.addColorStop(1, shade(body, 0.4));
    return g;
  };
  if (L.fx === 'finish') {
    // a Rare: a mesh bag in its colours, a coloured collar and toggle
    ctx.fillStyle = shade(body, 0.2);
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.5, cy - bh * 0.4);
    ctx.quadraticCurveTo(cx - bw * 0.8, cy + bh * 0.35, cx, cy + bh * 0.48);
    ctx.quadraticCurveTo(cx + bw * 0.8, cy + bh * 0.35, cx + bw * 0.5, cy - bh * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    for (let i = -12; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 6, cy - bh);
      ctx.lineTo(cx + i * 6 + bh, cy + bh);
      ctx.moveTo(cx + i * 6, cy - bh);
      ctx.lineTo(cx + i * 6 - bh, cy + bh);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = body;
    ctx.fillRect(cx - bw * 0.55, cy - bh * 0.46, bw * 1.1, bh * 0.1);
    if (L.mark !== 'none') {
      ctx.fillStyle = acc;
      ctx.fillRect(cx - bw * 0.55, cy - bh * 0.4, bw * 1.1, bh * 0.035);
    }
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.roundRect(cx + bw * 0.3, cy - bh * 0.5, bw * 0.12, bh * 0.16, bw * 0.04);
    ctx.fill();
  } else if (L.fx === 'jarcase') {
    // a leather case, lid open, three glass jars in it
    ctx.fillStyle = fillG(cy - bh * 0.1, cy + bh * 0.4);
    ctx.beginPath();
    ctx.roundRect(cx - bw * 0.8, cy - bh * 0.05, bw * 1.6, bh * 0.45, bh * 0.05);
    ctx.fill();
    for (let k = 0; k < 3; k++) {
      const x = cx - bw * 0.5 + k * bw * 0.5;
      const g = ctx.createLinearGradient(x - bw * 0.15, 0, x + bw * 0.15, 0);
      g.addColorStop(0, 'rgba(200,220,215,0.35)');
      g.addColorStop(0.5, 'rgba(235,245,240,0.6)');
      g.addColorStop(1, 'rgba(160,190,180,0.3)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x - bw * 0.15, cy - bh * 0.32, bw * 0.3, bh * 0.4, bw * 0.04);
      ctx.fill();
      ctx.fillStyle = acc;
      ctx.fillRect(x - bw * 0.16, cy - bh * 0.36, bw * 0.32, bh * 0.06);
    }
    ctx.strokeStyle = acc;
    ctx.lineWidth = lw;
    ctx.strokeRect(cx - bw * 0.8, cy - bh * 0.05, bw * 1.6, bh * 0.45);
  } else if (L.fx === 'pouch') {
    // a drawstring pouch, its cord and a toggle
    ctx.fillStyle = fillG(cy - bh * 0.4, cy + bh * 0.45);
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.25, cy - bh * 0.35);
    ctx.bezierCurveTo(cx - bw * 0.85, cy - bh * 0.1, cx - bw * 0.7, cy + bh * 0.45, cx, cy + bh * 0.45);
    ctx.bezierCurveTo(cx + bw * 0.7, cy + bh * 0.45, cx + bw * 0.85, cy - bh * 0.1, cx + bw * 0.25, cy - bh * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = lw;
    for (const d of [-0.15, 0, 0.15]) {
      ctx.beginPath();
      ctx.moveTo(cx + d * bw, cy - bh * 0.33);
      ctx.lineTo(cx + d * bw * 1.6, cy - bh * 0.05);
      ctx.stroke();
    } // gathers
    ctx.strokeStyle = acc;
    ctx.lineWidth = lw * 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.25, cy - bh * 0.35);
    ctx.quadraticCurveTo(cx, cy - bh * 0.42, cx + bw * 0.25, cy - bh * 0.35);
    ctx.moveTo(cx + bw * 0.1, cy - bh * 0.38);
    ctx.lineTo(cx + bw * 0.2, cy - bh * 0.12);
    ctx.stroke();
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.ellipse(cx + bw * 0.2, cy - bh * 0.1, bw * 0.05, bw * 0.08, 0, 0, TAU);
    ctx.fill();
  } else if (L.fx === 'sack') {
    // a string sack bulging with sponges
    for (let k = 0; k < 6; k++) {
      const x = cx + Math.sin(k * 2.1) * bw * 0.4,
        y = cy + Math.cos(k * 1.3) * bh * 0.18;
      ctx.fillStyle = k % 2 ? '#c8a860' : '#a88a48';
      ctx.beginPath();
      ctx.ellipse(x, y, bw * 0.24, bh * 0.16, k, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(60,40,10,0.35)';
      for (let j = 0; j < 4; j++) {
        ctx.beginPath();
        ctx.arc(x + Math.cos(j * 1.7) * bw * 0.1, y + Math.sin(j * 2.3) * bh * 0.07, bw * 0.025, 0, TAU);
        ctx.fill();
      }
    }
    ctx.strokeStyle = acc;
    ctx.lineWidth = lw;
    for (let i = -6; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * bw * 0.12, cy - bh * 0.4);
      ctx.quadraticCurveTo(cx + i * bw * 0.16, cy, cx + i * bw * 0.1, cy + bh * 0.4);
      ctx.stroke();
    }
    ctx.lineWidth = lw * 2;
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.3, cy - bh * 0.42);
    ctx.quadraticCurveTo(cx, cy - bh * 0.6, cx + bw * 0.3, cy - bh * 0.42);
    ctx.stroke(); // the rope
  } else if (L.fx === 'basket' || L.fx === 'creel') {
    // woven rattan or wicker: a basket, or a creel with its lid
    ctx.fillStyle = shade(body, 0.15);
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.7, cy - bh * 0.25);
    ctx.lineTo(cx + bw * 0.7, cy - bh * 0.25);
    ctx.lineTo(cx + bw * 0.55, cy + bh * 0.42);
    ctx.lineTo(cx - bw * 0.55, cy + bh * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = body;
    ctx.lineWidth = bh * 0.06;
    for (let k = 0; k < 9; k++) {
      const y = cy - bh * 0.2 + k * bh * 0.075;
      ctx.beginPath();
      ctx.moveTo(cx - bw, y);
      for (let x = -1; x <= 1; x += 0.1) ctx.lineTo(cx + x * bw, y + Math.sin((x * 10 + k) * Math.PI) * bh * 0.012);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(40,25,10,0.4)';
    ctx.lineWidth = lw;
    for (let k = -6; k <= 6; k++) {
      ctx.beginPath();
      ctx.moveTo(cx + k * bw * 0.11, cy - bh * 0.3);
      ctx.lineTo(cx + k * bw * 0.09, cy + bh * 0.45);
      ctx.stroke();
    }
    ctx.restore();
    if (L.fx === 'creel') {
      ctx.fillStyle = shade(body, 0.05);
      ctx.beginPath();
      ctx.ellipse(cx, cy - bh * 0.27, bw * 0.72, bh * 0.07, -0.05, 0, TAU);
      ctx.fill();
      ctx.fillStyle = acc;
      ctx.fillRect(cx - bw * 0.06, cy - bh * 0.34, bw * 0.12, bh * 0.08);
    } // its lid and catch
    ctx.strokeStyle = acc;
    ctx.lineWidth = lw * 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.6, cy - bh * 0.25);
    ctx.quadraticCurveTo(cx, cy - bh * (L.fx === 'creel' ? 0.75 : 0.62), cx + bw * 0.6, cy - bh * 0.25);
    ctx.stroke(); // strap or handle
  } else if (L.fx === 'mesh') {
    // a modern mesh bag on a frame, with a float
    ctx.fillStyle = rgbaOf(body, 0.35);
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.5, cy - bh * 0.38);
    ctx.quadraticCurveTo(cx - bw * 0.85, cy + bh * 0.35, cx, cy + bh * 0.5);
    ctx.quadraticCurveTo(cx + bw * 0.85, cy + bh * 0.35, cx + bw * 0.5, cy - bh * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = body;
    ctx.lineWidth = lw;
    for (let i = -12; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 7, cy - bh);
      ctx.lineTo(cx + i * 7 + bh, cy + bh);
      ctx.moveTo(cx + i * 7, cy - bh);
      ctx.lineTo(cx + i * 7 - bh, cy + bh);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = '#2a2a28';
    ctx.lineWidth = lw * 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.55, cy - bh * 0.4);
    ctx.lineTo(cx + bw * 0.55, cy - bh * 0.4);
    ctx.stroke(); // the frame
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.ellipse(cx + bw * 0.62, cy - bh * 0.5, bw * 0.13, bh * 0.08, 0, 0, TAU);
    ctx.fill(); // its float
  } else if (L.fx === 'box') {
    // a riveted brass box with a hinged lid
    const g = ctx.createLinearGradient(0, cy - bh * 0.3, 0, cy + bh * 0.4);
    g.addColorStop(0, '#d8b868');
    g.addColorStop(0.4, body);
    g.addColorStop(1, shade(body, 0.5));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(cx - bw * 0.7, cy - bh * 0.25, bw * 1.4, bh * 0.65, bh * 0.04);
    ctx.fill();
    ctx.fillStyle = shade(body, 0.2);
    ctx.fillRect(cx - bw * 0.72, cy - bh * 0.3, bw * 1.44, bh * 0.1);
    ctx.fillStyle = acc;
    for (let k = 0; k < 8; k++)
      for (const y of [-0.15, 0.33]) {
        ctx.beginPath();
        ctx.arc(cx - bw * 0.62 + k * bw * 0.177, cy + y * bh, bw * 0.025, 0, TAU);
        ctx.fill();
      }
    ctx.fillRect(cx - bw * 0.06, cy - bh * 0.22, bw * 0.12, bh * 0.12); // the hasp
  } else if (L.fx === 'crate') {
    // a slatted wooden specimen crate, stencilled
    ctx.fillStyle = fillG(cy - bh * 0.3, cy + bh * 0.4);
    ctx.fillRect(cx - bw * 0.75, cy - bh * 0.3, bw * 1.5, bh * 0.7);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    for (let k = 1; k < 4; k++) ctx.fillRect(cx - bw * 0.75, cy - bh * 0.3 + k * bh * 0.175, bw * 1.5, bh * 0.025);
    ctx.fillStyle = acc;
    ctx.fillRect(cx - bw * 0.75, cy - bh * 0.3, bw * 0.08, bh * 0.7);
    ctx.fillRect(cx + bw * 0.67, cy - bh * 0.3, bw * 0.08, bh * 0.7);
    ctx.fillStyle = 'rgba(30,20,10,0.55)';
    ctx.font = `bold ${Math.round(bh * 0.12)}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('VALDIVIA', cx, cy + bh * 0.12);
    ctx.textAlign = 'left';
  } else if (L.fx === 'roll') {
    // a canvas tool roll, tied
    ctx.fillStyle = fillG(cy - bh * 0.2, cy + bh * 0.25);
    ctx.beginPath();
    ctx.roundRect(cx - bw * 0.85, cy - bh * 0.18, bw * 1.7, bh * 0.38, bh * 0.19);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(cx + bw * 0.78, cy + bh * 0.01, bh * 0.06, bh * 0.17, 0, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx + bw * 0.78, cy + bh * 0.01, bh * 0.03, bh * 0.1, 0, 0, TAU);
    ctx.stroke(); // its spiral end
    ctx.fillStyle = acc;
    for (const x of [-0.4, 0.3]) ctx.fillRect(cx + x * bw, cy - bh * 0.2, bw * 0.1, bh * 0.42); // straps
  }
}
const rgbaOf = (c, a) => {
  const [r, g, b] = rgb(c);
  return `rgba(${r},${g},${b},${a})`;
};
function suitPic(ctx, w, h, def, legend) {
  drawSuitFlat(ctx, w, h, def);
}
// (5.10.10) a suit as gear is photographed: laid out flat on its side, empty (no Earl in it), filling the frame.
// The cut is the suit's kind (neoprene, drysuit with its brass zip, chain mail, rebreather harness, an atmospheric
// hardsuit's joints and dome); rarity adds the work in it: trim, then piping and a patch, then glowing seams.
export function drawSuitFlat(ctx, w, h, def) {
  if (drawSuit3q(ctx, w, h, def)) return; // (5.11.4) the turned photograph, where a suit has one
  const arch = (def && (def.arch || (typeof def.look === 'string' ? def.look : null))) || 'wet',
    r = (def && def.rarity) || 'common';
  const P = Array.isArray(def && def.pal) ? def.pal : SUIT_LOOK[arch] || SUIT_LOOK.wet,
    k = { common: 0, uncommon: 1, rare: 2, exotic: 3, legendary: 4 }[r] || 0;
  const u = Math.min(w / 1.0, h / 0.52),
    cx = w / 2,
    cy = h / 2 + u * 0.02,
    X = (x) => cx + x * u,
    Y = (y) => cy + y * u,
    lw = Math.max(0.8, u * 0.006);
  const hard = arch === 'hard',
    base = P[0],
    hi = P[1],
    mid = P[2],
    acc = P[3],
    dk = P[4];
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // a soft shadow under it, as on a table
  ctx.fillStyle = 'rgba(30,24,16,0.18)';
  ctx.beginPath();
  ctx.ellipse(cx + u * 0.02, cy + u * 0.17, u * 0.44, u * 0.06, 0, 0, TAU);
  ctx.fill();
  const limb = (x0, y0, x1, y1, r0, r1, col) => {
    const a = Math.atan2(y1 - y0, x1 - x0),
      nx = -Math.sin(a),
      ny = Math.cos(a);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(X(x0 + nx * r0), Y(y0 + ny * r0));
    ctx.lineTo(X(x1 + nx * r1), Y(y1 + ny * r1));
    ctx.arc(X(x1), Y(y1), r1 * u, a + Math.PI / 2, a - Math.PI / 2, true);
    ctx.lineTo(X(x0 - nx * r0), Y(y0 - ny * r0));
    ctx.closePath();
    ctx.fill();
    if (hard) {
      ctx.strokeStyle = 'rgba(30,22,8,0.55)';
      ctx.lineWidth = lw * 1.4;
      for (let q = 0.2; q < 1; q += 0.27) {
        const x = x0 + (x1 - x0) * q,
          y = y0 + (y1 - y0) * q,
          rr = r0 + (r1 - r0) * q;
        ctx.beginPath();
        ctx.moveTo(X(x + nx * rr), Y(y + ny * rr));
        ctx.lineTo(X(x - nx * rr), Y(y - ny * rr));
        ctx.stroke();
      }
    }
  };
  const grad = (c1, c2) => {
    const g = ctx.createLinearGradient(0, Y(-0.16), 0, Y(0.16));
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    return g;
  };
  // legs (to the right), arms (out from the shoulders), the torso, the hood (or helmet) at the left
  const legC = grad(hi, base),
    r0 = hard ? 0.055 : 0.042;
  limb(0.08, -0.045, 0.4, -0.06, r0, r0 * 0.8, legC);
  limb(0.08, 0.045, 0.4, 0.07, r0, r0 * 0.8, legC);
  for (const sy of [-1, 1]) {
    ctx.fillStyle = hard ? mid : dk;
    ctx.beginPath();
    ctx.ellipse(X(0.43), Y(sy * 0.065), u * 0.045, u * (hard ? 0.05 : 0.03), 0, 0, TAU);
    ctx.fill();
  } // boots
  for (const sy of [-1, 1]) {
    limb(-0.18, sy * 0.07, -0.13, sy * 0.17, r0 * 0.85, r0 * 0.72, legC);
    limb(-0.13, sy * 0.17, -0.02, sy * 0.21, r0 * 0.72, r0 * 0.62, legC);
  } // arms, bent a little at the elbow
  for (const sy of [-1, 1]) {
    ctx.fillStyle = hard ? mid : dk;
    ctx.beginPath();
    ctx.ellipse(X(0.005), Y(sy * 0.215), u * 0.03, u * 0.024, 0.2 * sy, 0, TAU);
    ctx.fill();
  } // gloves (or claws)
  ctx.fillStyle = grad(hi, base);
  ctx.beginPath();
  ctx.moveTo(X(-0.22), Y(-0.085));
  ctx.quadraticCurveTo(X(-0.05), Y(-0.105), X(0.1), Y(-0.08));
  ctx.lineTo(X(0.12), Y(0.085));
  ctx.quadraticCurveTo(X(-0.05), Y(0.105), X(-0.22), Y(0.085));
  ctx.closePath();
  ctx.fill();
  if (hard) {
    // an atmospheric suit: a dome of brass with portholes, a belly ring, bolts round every joint
    ctx.fillStyle = grad(hi, mid);
    ctx.beginPath();
    ctx.arc(X(-0.3), Y(0), u * 0.1, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,22,8,0.6)';
    ctx.lineWidth = lw * 1.5;
    ctx.stroke();
    for (const [px, py, pr] of [
      [-0.34, 0, 0.04],
      [-0.29, -0.06, 0.022],
      [-0.29, 0.06, 0.022]
    ]) {
      ctx.fillStyle = '#1a2224';
      ctx.beginPath();
      ctx.arc(X(px), Y(py), u * pr, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = acc;
      ctx.lineWidth = lw * 1.6;
      ctx.stroke();
      ctx.fillStyle = 'rgba(220,235,235,0.25)';
      ctx.beginPath();
      ctx.arc(X(px - pr * 0.3), Y(py - pr * 0.3), u * pr * 0.35, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(30,22,8,0.6)';
    ctx.lineWidth = lw * 2;
    ctx.beginPath();
    ctx.moveTo(X(-0.02), Y(-0.1));
    ctx.lineTo(X(-0.02), Y(0.1));
    ctx.stroke();
    ctx.fillStyle = 'rgba(40,30,10,0.7)';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(X(-0.02), Y(-0.085 + i * 0.028), u * 0.005, 0, TAU);
      ctx.fill();
    }
  } else {
    // the hood, empty: its face opening dark
    ctx.fillStyle = grad(hi, base);
    ctx.beginPath();
    ctx.ellipse(X(-0.28), Y(0), u * 0.075, u * 0.065, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(8,8,8,0.7)';
    ctx.beginPath();
    ctx.ellipse(X(-0.31), Y(0), u * 0.032, u * 0.04, 0, 0, TAU);
    ctx.fill();
    // side panels in the lighter colour, and the stitching round them
    ctx.fillStyle = mid;
    ctx.beginPath();
    ctx.moveTo(X(-0.18), Y(0.05));
    ctx.quadraticCurveTo(X(-0.04), Y(0.075), X(0.11), Y(0.055));
    ctx.lineTo(X(0.115), Y(0.085));
    ctx.quadraticCurveTo(X(-0.05), Y(0.105), X(-0.2), Y(0.085));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(230,224,206,0.32)';
    ctx.lineWidth = lw * 0.8;
    ctx.setLineDash([u * 0.008, u * 0.007]);
    ctx.beginPath();
    ctx.moveTo(X(-0.2), Y(0.048));
    ctx.quadraticCurveTo(X(-0.04), Y(0.07), X(0.11), Y(0.052));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(X(-0.2), Y(-0.03));
    ctx.lineTo(X(0.1), Y(-0.03));
    ctx.stroke();
    ctx.setLineDash([]);
    for (const sy of [-1, 1]) {
      ctx.fillStyle = mid;
      ctx.beginPath();
      ctx.ellipse(X(0.24), Y(sy * 0.055), u * 0.035, u * 0.028, 0, 0, TAU);
      ctx.fill();
    } // knee pads
    if (arch === 'dry') {
      ctx.strokeStyle = '#b08a3a';
      ctx.lineWidth = lw * 2.2;
      ctx.beginPath();
      ctx.moveTo(X(-0.17), Y(-0.08));
      ctx.quadraticCurveTo(X(-0.05), Y(-0.02), X(0.08), Y(-0.075));
      ctx.stroke();
      ctx.strokeStyle = 'rgba(40,30,10,0.6)';
      ctx.lineWidth = lw * 0.6;
      ctx.setLineDash([u * 0.004, u * 0.004]);
      ctx.stroke();
      ctx.setLineDash([]);
    } // the brass zip across the shoulders
    if (arch === 'chain') {
      ctx.save();
      ctx.beginPath();
      ctx.rect(X(-0.22), Y(-0.11), u * 0.34, u * 0.22);
      ctx.clip();
      ctx.strokeStyle = 'rgba(200,205,210,0.35)';
      ctx.lineWidth = lw * 0.7;
      for (let yy = -0.11; yy < 0.11; yy += 0.012)
        for (let xx = -0.22 + ((yy * 1000) % 2 ? 0.006 : 0); xx < 0.12; xx += 0.012) {
          ctx.beginPath();
          ctx.arc(X(xx), Y(yy), u * 0.005, 0, TAU);
          ctx.stroke();
        }
      ctx.restore();
    }
    if (arch === 'rebreather') {
      ctx.fillStyle = '#2a2e2c';
      ctx.beginPath();
      ctx.roundRect(X(-0.14), Y(-0.06), u * 0.18, u * 0.05, u * 0.01);
      ctx.fill();
      ctx.fillStyle = acc;
      ctx.beginPath();
      ctx.arc(X(-0.12), Y(-0.035), u * 0.012, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#1a1a18';
      ctx.lineWidth = lw * 2;
      ctx.beginPath();
      ctx.moveTo(X(-0.14), Y(-0.035));
      ctx.quadraticCurveTo(X(-0.24), Y(-0.07), X(-0.28), Y(-0.04));
      ctx.stroke();
    }
  }
  // the rarity's work: a trim stripe; piping and a maker's patch; seams that glow
  if (k >= 1 && !hard) {
    ctx.strokeStyle = acc;
    ctx.lineWidth = lw * (k >= 2 ? 2.4 : 1.6);
    ctx.beginPath();
    ctx.moveTo(X(-0.21), Y(-0.06));
    ctx.quadraticCurveTo(X(-0.05), Y(-0.08), X(0.1), Y(-0.058));
    ctx.stroke();
  }
  if (k >= 2) {
    ctx.strokeStyle = acc;
    ctx.lineWidth = lw * 1.4;
    for (const sy of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(X(0.12), Y(sy * 0.02 + sy * 0.03));
      ctx.lineTo(X(0.38), Y(sy * 0.065 + sy * -0.03));
      ctx.stroke();
    }
  }
  if (k >= 3) {
    ctx.fillStyle = 'rgba(214,198,160,0.85)';
    ctx.beginPath();
    ctx.roundRect(X(-0.12), Y(0.0), u * 0.06, u * 0.04, u * 0.005);
    ctx.fill();
    ctx.strokeStyle = acc;
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.fillStyle = 'rgba(40,30,20,0.7)';
    ctx.fillRect(X(-0.11), Y(0.015), u * 0.04, u * 0.004);
    ctx.fillRect(X(-0.11), Y(0.025), u * 0.03, u * 0.004);
  }
  const glow = def && (def.suitGlow || (k >= 4 ? '#96d4f0' : null)); /* (9.25.0) a legendary's seams leak the sky blue */
  if (k >= 4 && glow) {
    ctx.strokeStyle = glow;
    ctx.lineWidth = lw * 1.6;
    ctx.shadowColor = glow;
    ctx.shadowBlur = u * 0.02;
    ctx.beginPath();
    ctx.moveTo(X(-0.2), Y(0.0));
    ctx.quadraticCurveTo(X(-0.05), Y(0.02), X(0.1), Y(0.0));
    ctx.lineTo(X(0.38), Y(-0.05));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(X(0.1), Y(0.0));
    ctx.lineTo(X(0.38), Y(0.06));
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  if (!hard) {
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = lw; // creases where it lies folded: across the knees, the elbows, the waist
    for (const [x, y, a, l] of [
      [0.24, -0.06, 1.3, 0.03],
      [0.24, 0.07, 1.8, 0.03],
      [-0.13, -0.165, 0.4, 0.025],
      [-0.13, 0.165, -0.4, 0.025],
      [0.06, -0.05, 1.6, 0.05],
      [0.06, 0.04, 1.5, 0.05],
      [0.33, -0.06, 1.4, 0.02],
      [0.33, 0.065, 1.7, 0.02]
    ]) {
      ctx.beginPath();
      ctx.moveTo(X(x - Math.cos(a) * l), Y(y - Math.sin(a) * l));
      ctx.quadraticCurveTo(X(x + 0.008), Y(y), X(x + Math.cos(a) * l), Y(y + Math.sin(a) * l));
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.lineWidth = lw * 3;
    ctx.beginPath();
    ctx.moveTo(X(-0.2), Y(-0.07));
    ctx.quadraticCurveTo(X(-0.05), Y(-0.09), X(0.1), Y(-0.065));
    ctx.lineTo(X(0.38), Y(-0.08));
    ctx.stroke();
  } // the sheen along the top edge
  // wear: scuffs and a faded patch, whatever its rarity
  ctx.fillStyle = 'rgba(235,228,210,0.08)';
  for (let i = 0; i < 26; i++) {
    const sx = Math.sin(i * 12.9898 + (def && def.id ? def.id.length : 3)) * 43758.5453,
      fx = sx - Math.floor(sx),
      sy2 = Math.sin(i * 78.233) * 12345.678,
      fy = sy2 - Math.floor(sy2);
    ctx.beginPath();
    ctx.arc(X(-0.2 + fx * 0.55), Y(-0.08 + fy * 0.16), u * (0.003 + fx * 0.006), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
function sideToolPic(ctx, w, h, def, legend) {
  // the side tools: their usual drawing, then a Legendary's own parts over it
  const ic = toolIcon(def.kind, def.look || 0, Math.round(w * 0.8), Math.round(h * 0.8)); // (with its finish)
  ctx.drawImage(ic, w * 0.1, h * 0.1);
  if (!legend) return;
  ctx.save();
  if (def.id === 'lamprey') {
    // a round mouth of teeth on the barrel's end
    const x = w * 0.78,
      y = h * 0.46,
      r = h * 0.16;
    ctx.fillStyle = '#4a3a3a';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e8e0cc';
    for (let ring = 0; ring < 2; ring++)
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * TAU + ring * 0.2,
          r1 = r * (0.9 - ring * 0.3),
          r2 = r * (0.65 - ring * 0.3);
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a - 0.1) * r1, y + Math.sin(a - 0.1) * r1);
        ctx.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2);
        ctx.lineTo(x + Math.cos(a + 0.1) * r1, y + Math.sin(a + 0.1) * r1);
        ctx.fill();
      }
    ctx.fillStyle = '#100810';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.25, 0, TAU);
    ctx.fill();
  } else if (def.id === 'narwhal') {
    // a spiralled tusk along the barrel
    ctx.translate(w * 0.12, h * 0.55);
    ctx.rotate(-0.12);
    const L = w * 0.82,
      g = ctx.createLinearGradient(0, -h * 0.05, 0, h * 0.05);
    g.addColorStop(0, '#fffaf0');
    g.addColorStop(1, '#c8bca0');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.045);
    ctx.lineTo(L, 0);
    ctx.lineTo(0, h * 0.045);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,100,70,0.55)';
    ctx.lineWidth = h * 0.006;
    for (let k = 0; k < 16; k++) {
      const x = (k / 16) * L,
        hh = h * 0.045 * (1 - x / L);
      ctx.beginPath();
      ctx.moveTo(x, -hh);
      ctx.lineTo(x + L / 22, hh);
      ctx.stroke();
    }
  } else if (def.id === 'barreleye') {
    // a clear dome with two green eyes looking up inside it
    const x = w * 0.5,
      y = h * 0.42,
      r = h * 0.2;
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
    g.addColorStop(0, 'rgba(220,235,230,0.45)');
    g.addColorStop(1, 'rgba(160,190,180,0.12)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI, TAU);
    ctx.lineTo(x + r, y + r * 0.2);
    ctx.lineTo(x - r, y + r * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5aa070';
    for (const dx of [-0.35, 0.35]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * r, y - r * 0.15, r * 0.16, r * 0.3, 0, 0, TAU);
      ctx.fill();
    }
  } else if (def.id === 'flashlightfish') {
    // two living light organs in place of strobes
    for (const [x, y] of [
      [w * 0.24, h * 0.24],
      [w * 0.76, h * 0.24]
    ]) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, h * 0.14);
      g.addColorStop(0, 'rgba(225,240,245,0.75)');
      g.addColorStop(0.3, 'rgba(150,200,220,0.35)');
      g.addColorStop(1, 'rgba(150,200,220,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, h * 0.09, 0, TAU);
      ctx.fill();
    } // its two light organs, the only light it has
  }
  ctx.restore();
}

// the whole picture: just the thing, on the background every picture shares
export function drawSpecialPicture(ctx, def, w, h) {
  const legend = def.rarity === 'legendary';
  if (def.kind === 'net') {
    const ic = toolIcon('net', def.look, Math.round(w * 0.86), Math.round(h * 0.86));
    ctx.drawImage(ic, w * 0.07, h * 0.07);
  } else if (def.kind === 'fins') finsPic(ctx, w, h, def.finLook, legend);
  else if (def.kind === 'tank') tankPic(ctx, w, h, def.tankLook, def);
  else if (def.kind === 'bag') bagPic(ctx, w, h, def);
  else if (def.kind === 'suit') suitPic(ctx, w, h, def, legend);
  else sideToolPic(ctx, w, h, def, legend);
}
