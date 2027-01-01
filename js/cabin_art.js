// (10.0.0, owner: "design all the assets with detail and intention") The cabin's things that were flat shapes, painted
// once each into a small picture and kept (cabin.js draws the picture where the thing was; nothing here is worked out
// per frame): the fish chart (a foxed printed plate with six of the game's own shelf fish, where there were six
// ellipses with triangle tails), the desk's old set (a worn steel echo sounder with its trace, where the shop's
// website glowed on a beige box), the galley cabinet (painted steel doors, chipped and rust-run, where there was a grey
// rectangle), the life jacket (a kapok horseshoe, quilted, faded and grimed, where there was an orange rounded
// rectangle) and the fuse panel (a pressed steel box with porcelain fuse carriers). Each takes `u`, the pixels of one
// of the cabin's furniture units, and is painted again only when that changes.
import { drawAs } from './a3d.js';
import { SPECIES_BY_ID } from './species.js';

const TAU = Math.PI * 2;
function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const cv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.ceil(w));
  c.height = Math.max(2, Math.ceil(h));
  return c;
};
// a matte tooth: fine dark and pale specks, so no fill is flat (clipped to what is already painted)
function tooth(x, w, h, r, n, a = 0.1) {
  x.save();
  x.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < n; i++) {
    x.fillStyle = r() < 0.6 ? `rgba(0,0,0,${(a * r()).toFixed(3)})` : `rgba(255,244,220,${(a * 0.7 * r()).toFixed(3)})`;
    const s = 0.6 + r() * 1.6;
    x.fillRect(r() * w, r() * h, s, s * (0.6 + r()));
  }
  x.restore();
}
// soft uneven blots (damp, grime, foxing), never round dots: a few overlapping lobes each
function blots(x, w, h, r, n, col, a, size) {
  x.save();
  x.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < n; i++) {
    const bx = r() * w,
      by = r() * h,
      s = size * (0.4 + r());
    for (let j = 0; j < 4; j++) {
      const g = x.createRadialGradient(bx + (r() - 0.5) * s, by + (r() - 0.5) * s, 0, bx, by, s * (0.6 + r() * 0.6));
      g.addColorStop(0, `rgba(${col},${(a * (0.4 + r() * 0.6)).toFixed(3)})`);
      g.addColorStop(1, `rgba(${col},0)`);
      x.fillStyle = g;
      x.fillRect(bx - s * 2, by - s * 2, s * 4, s * 4);
    }
  }
  x.restore();
}
// an outline that wanders a little, as a cut or pressed edge does (never a ruled rectangle)
function plate(x, x0, y0, w, h, r, j = 0.6, rad = 0) {
  x.beginPath();
  const P = [];
  const n = 10;
  for (let i = 0; i <= n; i++) P.push([x0 + rad + ((w - 2 * rad) * i) / n, y0 + (r() - 0.5) * j]);
  for (let i = 0; i <= n; i++) P.push([x0 + w + (r() - 0.5) * j, y0 + rad + ((h - 2 * rad) * i) / n]);
  for (let i = n; i >= 0; i--) P.push([x0 + rad + ((w - 2 * rad) * i) / n, y0 + h + (r() - 0.5) * j]);
  for (let i = n; i >= 0; i--) P.push([x0 + (r() - 0.5) * j, y0 + rad + ((h - 2 * rad) * i) / n]);
  P.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py)));
  x.closePath();
}

const KEEP = {};
function kept(key, u, make) {
  const K = KEEP[key];
  if (K && K.u === u) return K;
  return (KEEP[key] = Object.assign(make(), { u }));
}

// ---- the fish chart: 116 x 82 units. An old printed plate: foxed paper darker at its edges, a fold down the middle, the
// lower right corner curled off the wall, a hair-line border, its title in the printer's capitals (a printed sheet of
// the world keeps them), and six fish of the shelf: the game's own paintings, printed small and faded
const CHART_FISH = [5, 13, 31, 21, 214, 226];
export function chartPic(u, now) {
  const K = kept('chart', u, () => {
    const c = cv(124 * u, 90 * u);
    return { c, n: 0, at: -9, w: 124, h: 90 };
  });
  if (K.n < 4 && now - K.at > 1.5) {
    K.n++;
    K.at = now; /* painted again a few times in its first seconds: the animals' paintings come in as they load */
    const x = K.c.getContext('2d'),
      r = rng(41);
    x.setTransform(u, 0, 0, u, 0, 0);
    x.clearRect(0, 0, 124, 90);
    x.save();
    x.translate(4, 4);
    x.beginPath();
    x.moveTo(0.4, 0.6);
    x.lineTo(58, 0);
    x.lineTo(115.6, 0.5);
    x.lineTo(116, 70);
    x.quadraticCurveTo(113, 79, 101, 80.4);
    x.lineTo(57, 82);
    x.lineTo(0, 81.4);
    x.closePath();
    const pg = x.createLinearGradient(0, 0, 116, 82);
    pg.addColorStop(0, '#d9cfb4');
    pg.addColorStop(0.5, '#d2c6a8');
    pg.addColorStop(1, '#c2b494');
    x.fillStyle = pg;
    x.fill();
    x.save();
    x.clip();
    blots(x, 116, 82, r, 16, '128,92,44', 0.1, 9);
    blots(x, 116, 82, r, 5, '70,50,24', 0.12, 16);
    {
      const eg = x.createRadialGradient(58, 40, 30, 58, 40, 78);
      eg.addColorStop(0, 'rgba(90,60,20,0)');
      eg.addColorStop(1, 'rgba(90,60,20,0.3)');
      x.fillStyle = eg;
      x.fillRect(0, 0, 116, 82);
    }
    x.strokeStyle = 'rgba(60,40,20,0.2)';
    x.lineWidth = 0.5;
    x.beginPath();
    x.moveTo(58.3, 0);
    x.lineTo(57.6, 82);
    x.stroke();
    x.strokeStyle = 'rgba(255,248,230,0.25)';
    x.beginPath();
    x.moveTo(59, 0);
    x.lineTo(58.3, 82);
    x.stroke(); /* the fold */
    x.strokeStyle = 'rgba(50,40,28,0.55)';
    x.lineWidth = 0.45;
    plate(x, 5, 5, 106, 71, r, 0.25);
    x.stroke();
    x.fillStyle = 'rgba(46,38,28,0.8)';
    x.font = '600 6.2px "Alegreya SC", serif';
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';
    x.fillText('Fishes of the Shelf', 58, 15);
    x.strokeStyle = 'rgba(50,40,28,0.4)';
    x.lineWidth = 0.35;
    x.beginPath();
    x.moveTo(34, 18.2);
    x.lineTo(82, 18);
    x.stroke();
    CHART_FISH.forEach((id, i) => {
      const sp = SPECIES_BY_ID[id];
      if (!sp) return;
      const fx = 25 + (i % 3) * 33 + (i > 2 ? 1.5 : 0),
        fy = 33 + Math.floor(i / 3) * 24,
        L = Math.min(26, 15 + sp.len * 12);
      x.save();
      x.translate(fx, fy);
      x.globalAlpha = 0.9;
      try {
        drawAs(x, sp, L, 0.4 + i, 1, 0);
      } catch (e) {
        /* not yet loaded */
      }
      x.restore();
      x.fillStyle = 'rgba(46,38,28,0.62)';
      x.font = '500 3.4px "Alegreya SC", serif';
      x.fillText(String(i + 1), fx, fy + 11.5);
      x.fillRect(fx - 7, fy + 13, 14, 0.3);
    });
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = 'rgba(214,198,164,0.3)';
    x.fillRect(0, 0, 116, 82);
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = 'rgba(206,188,150,0.5)';
    x.fillRect(0, 0, 116, 82);
    x.globalCompositeOperation = 'source-over'; /* the print faded, the paper yellowed over it */
    tooth(x, 116, 82, r, 500, 0.09);
    x.restore();
    x.fillStyle = 'rgba(40,26,10,0.28)';
    x.beginPath();
    x.moveTo(116, 70);
    x.quadraticCurveTo(113, 79, 101, 80.4);
    x.lineTo(112, 72);
    x.closePath();
    x.fill(); /* the curled corner's own shade */
    for (const [px, py] of [
      [4, 4],
      [112, 4],
      [4, 77]
    ]) {
      x.fillStyle = 'rgba(96,52,24,0.5)';
      x.beginPath();
      x.ellipse(px + 0.3, py + 0.8, 1.6, 2.2, 0, 0, TAU);
      x.fill();
      x.fillStyle = '#6e6a62';
      x.beginPath();
      x.arc(px, py, 1.15, 0, TAU);
      x.fill();
      x.fillStyle = 'rgba(230,226,214,0.7)';
      x.beginPath();
      x.arc(px - 0.3, py - 0.35, 0.4, 0, TAU);
      x.fill();
    } /* drawing pins gone dull, a rust mark under each */
    x.restore();
  }
  return K;
}

// ---- the desk's set: 120 x 104 units (its foot on the desk at the bottom middle). A boat's old echo sounder: a pressed
// steel case in worn warm-grey paint, chipped to the metal at its corners, a rust run under a screw; a dark hood round
// the tube; under the glass a row of two knobs and a range switch; a strip of old tape with nothing left written on
// it. `glass` gives back where the tube's face is, so cabin.js can draw the live trace on it
export function sounderPic(u) {
  return kept('sounder', u, () => {
    const c = cv(124 * u, 108 * u),
      x = c.getContext('2d'),
      r = rng(77);
    x.setTransform(u, 0, 0, u, 0, 0);
    x.translate(4, 4);
    plate(x, 0, 0, 116, 98, r, 0.5, 5);
    const g = x.createLinearGradient(0, 0, 116, 98);
    g.addColorStop(0, '#8f8a80');
    g.addColorStop(0.5, '#7b766c');
    g.addColorStop(1, '#5c574f');
    x.fillStyle = g;
    x.fill();
    x.save();
    x.clip();
    blots(x, 116, 98, r, 10, '40,34,26', 0.16, 14);
    blots(x, 116, 98, r, 6, '196,190,176', 0.08, 10);
    x.fillStyle = 'rgba(255,250,236,0.2)';
    x.fillRect(0, 0, 116, 1.2);
    x.fillStyle = 'rgba(0,0,0,0.28)';
    x.fillRect(0, 95.5, 116, 2.5);
    x.fillRect(113.5, 0, 2.5, 98);
    for (const [cx, cy, s] of [
      [3, 3, 5],
      [113, 4, 4],
      [2, 94, 6],
      [112, 95, 4],
      [60, 0.5, 3]
    ]) {
      x.fillStyle = 'rgba(52,46,40,0.9)';
      x.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU,
          rr = s * (0.5 + r() * 0.6);
        x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8);
      }
      x.closePath();
      x.fill();
      x.fillStyle = 'rgba(150,146,138,0.5)';
      x.fillRect(cx - s * 0.3, cy - s * 0.2, s * 0.5, 0.5);
    } /* paint chipped to the metal */
    // the hood and the tube's recess
    x.fillStyle = '#2a2824';
    plate(x, 9, 8, 98, 66, r, 0.4, 6);
    x.fill();
    x.fillStyle = 'rgba(0,0,0,0.5)';
    x.fillRect(9, 8, 98, 3);
    x.fillStyle = 'rgba(255,250,236,0.1)';
    x.fillRect(10, 72.4, 96, 1);
    x.fillStyle = '#060a08';
    x.beginPath();
    x.roundRect(14, 12, 88, 58, 9);
    x.fill();
    // the controls: two worn knobs, a range switch, a pilot lamp; the tape
    for (const [kx, kc] of [
      [24, '#3a3834'],
      [42, '#34322e']
    ]) {
      x.fillStyle = 'rgba(0,0,0,0.45)';
      x.beginPath();
      x.arc(kx + 0.8, 86.8, 5.6, 0, TAU);
      x.fill();
      const kg = x.createRadialGradient(kx - 1.5, 84, 0.5, kx, 86, 5.6);
      kg.addColorStop(0, '#5e5a54');
      kg.addColorStop(1, kc);
      x.fillStyle = kg;
      x.beginPath();
      x.arc(kx, 86, 5.2, 0, TAU);
      x.fill();
      x.strokeStyle = 'rgba(0,0,0,0.5)';
      x.lineWidth = 0.5;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        x.beginPath();
        x.moveTo(kx + Math.cos(a) * 4.2, 86 + Math.sin(a) * 4.2);
        x.lineTo(kx + Math.cos(a) * 5.2, 86 + Math.sin(a) * 5.2);
        x.stroke();
      }
      x.strokeStyle = '#d6cfba';
      x.lineWidth = 0.8;
      const a = kx === 24 ? -2.1 : -0.7;
      x.beginPath();
      x.moveTo(kx + Math.cos(a) * 1.5, 86 + Math.sin(a) * 1.5);
      x.lineTo(kx + Math.cos(a) * 4.4, 86 + Math.sin(a) * 4.4);
      x.stroke();
    }
    x.fillStyle = '#24221f';
    x.fillRect(56, 82, 13, 8.6);
    x.fillStyle = '#8a857a';
    x.fillRect(60.5, 80.6, 3.4, 6);
    x.fillStyle = 'rgba(255,250,236,0.35)';
    x.fillRect(60.5, 80.6, 3.4, 0.8);
    x.fillStyle = '#d2c8ac';
    x.save();
    x.translate(76, 81.5);
    plate(x, 0, 0, 27, 7.4, r, 0.5);
    x.fill();
    x.fillStyle = 'rgba(70,56,36,0.25)';
    x.fillRect(0, 5.4, 27, 2);
    x.fillStyle = 'rgba(60,60,80,0.22)';
    x.fillRect(3, 3.2, 12, 0.5);
    x.fillRect(17, 3.4, 6, 0.5);
    x.restore();
    for (const [sx, sy] of [
      [4.5, 78],
      [111.5, 78],
      [4.5, 6],
      [111.5, 6]
    ]) {
      x.fillStyle = '#3c3a36';
      x.beginPath();
      x.arc(sx, sy, 1.5, 0, TAU);
      x.fill();
      x.strokeStyle = 'rgba(200,196,184,0.5)';
      x.lineWidth = 0.4;
      x.beginPath();
      x.moveTo(sx - 1, sy - 0.4);
      x.lineTo(sx + 1, sy + 0.4);
      x.stroke();
    }
    {
      const rg = x.createLinearGradient(0, 79, 0, 97);
      rg.addColorStop(0, 'rgba(120,62,28,0.5)');
      rg.addColorStop(1, 'rgba(120,62,28,0)');
      x.fillStyle = rg;
      x.beginPath();
      x.moveTo(110.6, 79);
      x.lineTo(112.6, 79);
      x.lineTo(113.2, 97);
      x.lineTo(110.2, 94);
      x.closePath();
      x.fill();
    } /* rust run down from the screw */
    tooth(x, 116, 98, r, 700, 0.1);
    x.restore();
    // two short feet
    x.fillStyle = '#24221f';
    x.fillRect(12, 98, 14, 2.4);
    x.fillRect(90, 98, 14, 2.4);
    return { c, w: 124, h: 108, glass: [18, 16, 88, 58] };
  });
}

// ---- the galley cabinet: a pressed steel unit in old grey paint, two doors with rolled edges on long hinges, bar
// latches, a kick space, the paint chipped along the edges hands and boots meet, a rust run under the stove's drip
export function cabinetPic(u, w, h) {
  return kept('cabinet|' + Math.round(w) + '|' + Math.round(h), u, () => {
    const c = cv(w * u, h * u),
      x = c.getContext('2d'),
      r = rng(133);
    x.setTransform(u, 0, 0, u, 0, 0);
    plate(x, 0, 0, w, h, r, 0.5);
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#4a4d4e');
    g.addColorStop(0.45, '#3d4041');
    g.addColorStop(1, '#27292a');
    x.fillStyle = g;
    x.fill();
    x.save();
    x.clip();
    blots(x, w, h, r, 14, '16,14,12', 0.24, 22);
    blots(x, w, h, r, 5, '150,150,144', 0.05, 16);
    x.fillStyle = 'rgba(0,0,0,0.5)';
    x.fillRect(0, h - 9, w, 9);
    x.fillStyle = 'rgba(0,0,0,0.3)';
    x.fillRect(0, 0, w, 3); /* the kick space, the worktop's shade */
    const dw = (w - 18) / 2,
      dh = h - 24;
    for (let d = 0; d < 2; d++) {
      const dx = 6 + d * (dw + 6),
        dy = 9;
      x.fillStyle = 'rgba(0,0,0,0.45)';
      plate(x, dx - 0.8, dy - 0.8, dw + 1.6, dh + 1.6, r, 0.3, 2);
      x.fill();
      const dg = x.createLinearGradient(dx, dy, dx + dw, dy + dh);
      dg.addColorStop(0, '#4b4e4f');
      dg.addColorStop(1, '#343738');
      x.fillStyle = dg;
      plate(x, dx, dy, dw, dh, r, 0.3, 2);
      x.fill();
      x.strokeStyle = 'rgba(255,252,240,0.14)';
      x.lineWidth = 0.7;
      x.beginPath();
      x.moveTo(dx + 2, dy + 0.8);
      x.lineTo(dx + dw - 2, dy + 0.8);
      x.stroke();
      x.strokeStyle = 'rgba(0,0,0,0.3)';
      x.strokeRect(dx + 4, dy + 4, dw - 8, dh - 8);
      x.strokeStyle = 'rgba(255,252,240,0.07)';
      x.strokeRect(dx + 4.7, dy + 4.7, dw - 8, dh - 8); /* the pressed panel */
      const hx = d ? dx + 5 : dx + dw - 8,
        hy = dy + dh * 0.32;
      x.fillStyle = 'rgba(0,0,0,0.5)';
      x.fillRect(hx + 0.8, hy + 0.8, 3, 17);
      const hg = x.createLinearGradient(hx, 0, hx + 3, 0);
      hg.addColorStop(0, '#b9b5a8');
      hg.addColorStop(1, '#6d6a62');
      x.fillStyle = hg;
      x.fillRect(hx, hy, 3, 17);
      x.fillStyle = '#2a2a28';
      x.fillRect(hx - 0.6, hy + 1.5, 4.2, 1.6);
      x.fillRect(hx - 0.6, hy + 14, 4.2, 1.6); /* a bar latch, worn bright where it is gripped */
      const gx = d ? dx + dw - 1.6 : dx - 0.6;
      for (const f of [0.14, 0.82]) {
        x.fillStyle = '#2c2e2e';
        x.fillRect(gx, dy + dh * f, 2.4, 9);
        x.fillStyle = 'rgba(255,252,240,0.2)';
        x.fillRect(gx, dy + dh * f, 0.6, 9);
      } /* hinges */
      for (let i = 0; i < 9; i++) {
        const ex = r() < 0.5 ? dx + r() * dw : r() < 0.5 ? dx + r() * 2 : dx + dw - r() * 2,
          ey = r() < 0.6 ? dy + dh - r() * 5 : dy + r() * dh,
          s = 0.8 + r() * 2.2;
        x.fillStyle = r() < 0.5 ? 'rgba(126,124,116,0.8)' : 'rgba(92,52,28,0.75)';
        x.beginPath();
        for (let j = 0; j < 6; j++) {
          const a = (j / 6) * TAU,
            rr = s * (0.5 + r() * 0.6);
          x.lineTo(ex + Math.cos(a) * rr, ey + Math.sin(a) * rr * 0.7);
        }
        x.closePath();
        x.fill();
      }
    }
    for (const rx of [w * 0.3, w * 0.36, w * 0.71]) {
      const len = 14 + r() * 26;
      const rg = x.createLinearGradient(0, 2, 0, 2 + len);
      rg.addColorStop(0, 'rgba(112,58,26,0.5)');
      rg.addColorStop(1, 'rgba(112,58,26,0)');
      x.fillStyle = rg;
      x.beginPath();
      x.moveTo(rx - 0.8, 2);
      x.lineTo(rx + 1, 2);
      x.lineTo(rx + 1.4 + r(), 2 + len);
      x.lineTo(rx - 0.4, 2 + len * 0.8);
      x.closePath();
      x.fill();
    }
    tooth(x, w, h, r, Math.round(w * h * 0.05), 0.055);
    x.restore();
    return { c, w, h };
  });
}

// ---- the life jacket: 52 x 80 units, hung by its collar. An old kapok jacket: two long pads joined over the neck,
// each quilted in three cells that bulge between their stitching, the cloth a faded, sun-bleached orange gone dirty at
// the folds, grey webbing across with a dull buckle, its ties hanging
export function jacketPic(u) {
  return kept('jacket', u, () => {
    const c = cv(56 * u, 86 * u),
      x = c.getContext('2d'),
      r = rng(211);
    x.setTransform(u, 0, 0, u, 0, 0);
    x.translate(28, 3);
    const pad = (sd) => {
      x.beginPath();
      x.moveTo(sd * 3.5, 14);
      x.bezierCurveTo(sd * 3, 4, sd * 9, 0.5, sd * 15, 1.5);
      x.bezierCurveTo(sd * 23, 3, sd * 24.5, 12, sd * 24, 24);
      x.lineTo(sd * 23.2, 70);
      x.quadraticCurveTo(sd * 22.5, 76, sd * 15, 76.4);
      x.lineTo(sd * 6.5, 76);
      x.quadraticCurveTo(sd * 2.6, 75, sd * 2.8, 68);
      x.closePath();
    };
    for (const sd of [-1, 1]) {
      pad(sd);
      const g = x.createLinearGradient(sd * 2, 0, sd * 24, 0);
      g.addColorStop(0, sd < 0 ? '#c0643a' : '#d4783f');
      g.addColorStop(0.5, sd < 0 ? '#dc8246' : '#cc7038');
      g.addColorStop(1, sd < 0 ? '#cf733a' : '#904a24');
      x.fillStyle = g;
      x.fill();
      x.save();
      x.clip();
      for (const [y0, y1] of [
        [2, 26],
        [26, 50],
        [50, 77]
      ]) {
        const bg = x.createLinearGradient(0, y0, 0, y1);
        bg.addColorStop(0, 'rgba(40,14,4,0.42)');
        bg.addColorStop(0.22, 'rgba(255,226,190,0.12)');
        bg.addColorStop(0.6, 'rgba(0,0,0,0)');
        bg.addColorStop(1, 'rgba(40,14,4,0.38)');
        x.fillStyle = bg;
        x.fillRect(-26, y0, 52, y1 - y0); /* each cell swells between its seams */
        x.strokeStyle = 'rgba(232,206,170,0.4)';
        x.lineWidth = 0.4;
        x.setLineDash([1.3, 1]);
        x.beginPath();
        x.moveTo(sd * 2, y1 - 0.3 + (r() - 0.5));
        x.lineTo(sd * 25, y1 - 0.3 + (r() - 0.5));
        x.stroke();
        x.setLineDash([]);
      }
      x.save();
      x.translate(sd < 0 ? -26 : 0, 0);
      blots(x, 26, 78, r, 7, '46,30,18', 0.16, 7);
      blots(x, 26, 78, r, 5, '236,214,184', 0.12, 6);
      tooth(x, 26, 78, r, 260, 0.12);
      x.restore();
      x.restore();
    }
    // the yoke behind the neck, and the hook's loop
    x.fillStyle = '#93481f';
    x.beginPath();
    x.moveTo(-14, 3);
    x.quadraticCurveTo(0, -3.5, 14, 3);
    x.lineTo(12, 9);
    x.quadraticCurveTo(0, 3.5, -12, 9);
    x.closePath();
    x.fill();
    x.strokeStyle = '#8c887c';
    x.lineWidth = 1;
    x.beginPath();
    x.arc(0, 0.2, 2.2, Math.PI, TAU);
    x.stroke();
    // webbing and buckle, the ties
    for (const y of [30, 55]) {
      x.fillStyle = 'rgba(20,10,4,0.4)';
      x.fillRect(-24, y + 0.8, 48, 4.6);
      const wg = x.createLinearGradient(0, y, 0, y + 4.4);
      wg.addColorStop(0, '#b3ad9e');
      wg.addColorStop(1, '#807a6c');
      x.fillStyle = wg;
      x.beginPath();
      x.moveTo(-24, y + 0.3);
      x.lineTo(24, y - 0.2);
      x.lineTo(23.8, y + 4.3);
      x.lineTo(-23.8, y + 4.6);
      x.closePath();
      x.fill();
      x.strokeStyle = 'rgba(60,54,44,0.45)';
      x.lineWidth = 0.3;
      for (let i = -23; i < 24; i += 1.6) {
        x.beginPath();
        x.moveTo(i, y + 0.4);
        x.lineTo(i + 0.8, y + 4.2);
        x.stroke();
      }
    }
    x.fillStyle = '#4c4a44';
    x.fillRect(-4.6, 28.6, 9.2, 7.4);
    x.fillStyle = '#b3ad9e';
    x.fillRect(-2.8, 30.2, 5.6, 4.2);
    x.fillStyle = '#6a675f';
    x.fillRect(-0.5, 28.6, 1, 7.4);
    x.fillStyle = 'rgba(255,250,236,0.35)';
    x.fillRect(-4.6, 28.6, 9.2, 0.7);
    x.strokeStyle = '#a49e8e';
    x.lineWidth = 0.9;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-3, 58.5);
    x.quadraticCurveTo(-5, 68, -2.4, 80);
    x.moveTo(2.6, 58.5);
    x.quadraticCurveTo(5.4, 66, 3.4, 76);
    x.stroke();
    return { c, w: 56, h: 86 };
  });
}

// ---- the fuse panel: 56 x 74 units. A pressed steel box in grey enamel on four screws, six porcelain fuse carriers in
// two rows (each a white block with its dark slot and brass screw heads, no two set quite alike), a cable gland at its
// foot, a pilot lamp, the enamel chipped at the corners
export function fusePic(u) {
  return kept('fuse', u, () => {
    const c = cv(56 * u, 78 * u),
      x = c.getContext('2d'),
      r = rng(307);
    x.setTransform(u, 0, 0, u, 0, 0);
    x.translate(2, 2);
    plate(x, 0, 0, 52, 70, r, 0.4, 2);
    const g = x.createLinearGradient(0, 0, 52, 70);
    g.addColorStop(0, '#666a6c');
    g.addColorStop(1, '#3c4042');
    x.fillStyle = g;
    x.fill();
    x.save();
    x.clip();
    blots(x, 52, 70, r, 6, '14,12,10', 0.2, 10);
    x.fillStyle = 'rgba(255,252,240,0.16)';
    x.fillRect(0, 0, 52, 1);
    x.fillStyle = 'rgba(0,0,0,0.3)';
    x.fillRect(0, 68, 52, 2);
    x.fillRect(50.4, 0, 1.6, 70);
    x.strokeStyle = 'rgba(0,0,0,0.35)';
    x.lineWidth = 0.6;
    plate(x, 3.5, 3.5, 45, 63, r, 0.3, 1.5);
    x.stroke(); /* the lid's seam */
    for (let i = 0; i < 6; i++) {
      const fx = 8 + (i % 3) * 13 + (r() - 0.5) * 0.6,
        fy = 10 + Math.floor(i / 3) * 27 + (r() - 0.5) * 0.8;
      x.fillStyle = 'rgba(0,0,0,0.5)';
      x.fillRect(fx + 0.8, fy + 0.9, 9, 18);
      const pg = x.createLinearGradient(fx, 0, fx + 9, 0);
      pg.addColorStop(0, '#dcd8cc');
      pg.addColorStop(1, '#a8a498');
      x.fillStyle = pg;
      x.beginPath();
      x.roundRect(fx, fy, 9, 18, 1.4);
      x.fill();
      x.fillStyle = '#1c1a18';
      x.fillRect(fx + 2.2, fy + 5.4, 4.6, 7.2);
      x.fillStyle = 'rgba(190,150,70,0.9)';
      for (const sy of [2.6, 15.4]) {
        x.beginPath();
        x.arc(fx + 4.5, fy + sy, 1.3, 0, TAU);
        x.fill();
      }
      x.strokeStyle = 'rgba(60,40,10,0.7)';
      x.lineWidth = 0.35;
      for (const sy of [2.6, 15.4]) {
        const a = r() * Math.PI;
        x.beginPath();
        x.moveTo(fx + 4.5 - Math.cos(a), fy + sy - Math.sin(a));
        x.lineTo(fx + 4.5 + Math.cos(a), fy + sy + Math.sin(a));
        x.stroke();
      }
      if (i === 4) {
        x.fillStyle = 'rgba(40,30,20,0.35)';
        x.fillRect(fx, fy + 12, 9, 6);
      } /* one scorched */
    }
    for (const [sx, sy] of [
      [2.6, 2.6],
      [49.4, 2.6],
      [2.6, 67.4],
      [49.4, 67.4]
    ]) {
      x.fillStyle = '#2c2e2e';
      x.beginPath();
      x.arc(sx, sy, 1.2, 0, TAU);
      x.fill();
    }
    for (const [cx, cy, s] of [
      [1.5, 68, 3.4],
      [50, 1.5, 2.6],
      [30, 69, 2]
    ]) {
      x.fillStyle = 'rgba(96,54,28,0.85)';
      x.beginPath();
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * TAU,
          rr = s * (0.5 + r() * 0.6);
        x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8);
      }
      x.closePath();
      x.fill();
    }
    tooth(x, 52, 70, r, 420, 0.1);
    x.restore();
    x.fillStyle = '#2a2826';
    x.fillRect(22, 70, 8, 4);
    x.fillStyle = '#141312';
    x.fillRect(24.2, 73.6, 3.6, 2.4); /* the cable gland; cabin.js draws the lamp, which is lit */
    return { c, w: 56, h: 78, lamp: [42, 7.6] };
  });
}
