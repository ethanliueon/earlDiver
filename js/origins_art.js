// (8.2.1, owner) The story's places, painted once each into a picture and kept (the rule: made in advance). They replace
// the plain shapes of 8.2.0, which failed "made by hand". References: the owner's photographs (a spherical habitat pod on a
// sled with a belt band, a round door with a lever, a bolted porthole and lamps on stalks; a diving bell in its frame with a
// stage hung under it); steel long under water from iNaturalist observation 96570579 (a wreck's hull at 27 m: ochre-green
// turf, orange sponge patches, pale barnacle specks). The game's own palette: worn bone paint over rust, slate steel.
const TAU = Math.PI * 2;
export const ART_PPM = 110; // the pictures' pixels to a metre
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const cache = new Map();
const once = (key, w, h, paint) => {
  let c = cache.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = Math.ceil(w);
    c.height = Math.ceil(h);
    paint(c.getContext('2d'));
    cache.set(key, c);
  }
  return c;
};
const ell = (x, cx, cy, rx, ry, rot = 0, a0 = 0, a1 = TAU) => {
  x.beginPath();
  x.ellipse(cx, cy, rx, ry, rot, a0, a1);
};
// an uneven patch: a few overlapping dabs, never one clean circle
const blot = (x, r, cx, cy, s, n = 6) => {
  x.beginPath();
  for (let i = 0; i < n; i++) {
    const a = r() * TAU,
      d = r() * s * 0.6;
    x.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, s * (0.35 + r() * 0.5), s * (0.25 + r() * 0.4), r() * 3, 0, TAU);
  }
  x.fill();
};
// a bolt head: a dark seat, the head, a speck of light up-left, sometimes rust weeping under it
const bolt = (x, r, px, py, s, weep = 0.3) => {
  if (r() < weep) {
    const L = s * (3 + r() * 9),
      g = x.createLinearGradient(0, py, 0, py + L);
    g.addColorStop(0, 'rgba(112,56,26,0.5)');
    g.addColorStop(1, 'rgba(112,56,26,0)');
    x.fillStyle = g;
    x.fillRect(px - s * 0.5, py, s * (0.8 + r() * 0.6), L);
  }
  x.fillStyle = 'rgba(10,12,12,0.6)';
  ell(x, px + s * 0.15, py + s * 0.2, s * 1.15, s * 1.15);
  x.fill();
  x.fillStyle = '#4a4c44';
  ell(x, px, py, s, s);
  x.fill();
  x.fillStyle = 'rgba(214,208,180,0.55)';
  ell(x, px - s * 0.3, py - s * 0.35, s * 0.4, s * 0.32);
  x.fill();
};
// what grows on steel long under water: turf in dabs, a few orange patches, barnacle specks. where(px,py) says how much
const growth = (x, r, box, where, n) => {
  // n colonies; each a tight crowd of small dabs thinning outwards (the caller clips to the thing they grow on)
  for (let c = 0; c < n; c++) {
    const px = box[0] + r() * box[2],
      py = box[1] + r() * box[3],
      k = where(px, py);
    if (r() > k) continue;
    const q = r(),
      S = 5 + r() * 16,
      m = 14 + ((r() * 40) | 0),
      sponge = q > 0.86,
      barn = !sponge && q > 0.62;
    for (let i = 0; i < m; i++) {
      const a = r() * TAU,
        d = Math.pow(r(), 1.7) * S,
        ax = px + Math.cos(a) * d * 1.5,
        ay = py + Math.sin(a) * d * 0.7;
      if (barn) {
        const z = 0.7 + r() * 1.1;
        x.fillStyle = `rgba(${(186 + r() * 24) | 0},${(180 + r() * 20) | 0},${(158 + r() * 16) | 0},0.42)`;
        ell(x, ax, ay, z, z * 0.85);
        x.fill();
        x.fillStyle = 'rgba(36,32,24,0.75)';
        ell(x, ax, ay, z * 0.34, z * 0.3);
        x.fill();
      } else {
        x.fillStyle = sponge
          ? `rgba(${(132 + r() * 30) | 0},${(72 + r() * 18) | 0},${(40 + r() * 12) | 0},${0.35 + r() * 0.3})`
          : `rgba(${(62 + r() * 26) | 0},${(70 + r() * 22) | 0},${(44 + r() * 14) | 0},${0.3 + r() * 0.35})`;
        blot(x, r, ax, ay, 1 + r() * 2.4, 3);
      }
    }
  }
};
// dark steel section with a worn top edge and rust in the corners
const beam = (x, r, px, py, w, h, top = '#3a4442', bot = '#161c1c') => {
  const g = x.createLinearGradient(0, py, 0, py + h);
  g.addColorStop(0, top);
  g.addColorStop(0.25, '#283030');
  g.addColorStop(1, bot);
  x.fillStyle = g;
  x.beginPath();
  x.roundRect(px, py, w, h, Math.min(w, h) * 0.12);
  x.fill();
  x.save();
  x.clip();
  for (let i = 0; i < (w * h) / 260; i++) {
    x.fillStyle = `rgba(${r() < 0.5 ? '120,62,30' : '14,18,18'},${0.1 + r() * 0.25})`;
    blot(x, r, px + r() * w, py + r() * h, 2 + r() * 6, 4);
  }
  x.fillStyle = 'rgba(196,204,190,0.22)';
  x.fillRect(px, py, w, Math.max(1, h * 0.06));
  x.restore();
};

// (10.0.2, owner) Margaret's hut is no longer painted here: it is a modelled, baked solid (tools/bake_hut.py, js/hut.js).

// ---- a wire pot: a rusted rod frame, diamond netting, the funnel mouth in its end. 0.95 m by 0.55 m
export const POT = { w: 0.95, h: 0.55 };
export function potArt() {
  const P = ART_PPM,
    w = POT.w * P,
    h = POT.h * P;
  {
    const im = bakedProp('pot');
    if (im)
      return once('potBaked', w, h, (x) => {
        x.imageSmoothingQuality = 'high';
        x.drawImage(im, 0, 0, w, h);
      });
  } /* (10.11.0) the lath pot, baked */
  return once('pot', w, h, (x) => {
    const r = rng(31),
      p = 4;
    x.fillStyle = 'rgba(10,16,16,0.3)';
    x.fillRect(p, p, w - p * 2, h - p * 2);
    x.save();
    x.beginPath();
    x.rect(p, p, w - p * 2, h - p * 2);
    x.clip();
    x.lineWidth = 1;
    for (let i = -8; i < 16; i++) {
      x.strokeStyle = `rgba(${(96 + r() * 30) | 0},${(88 + r() * 20) | 0},${(62 + r() * 14) | 0},${0.5 + r() * 0.3})`;
      x.beginPath();
      x.moveTo(i * 9, p);
      x.lineTo(i * 9 + h, h - p);
      x.moveTo(i * 9 + h, p);
      x.lineTo(i * 9, h - p);
      x.stroke();
    }
    x.restore();
    const rod = (x0, y0, x1, y1) => {
      x.strokeStyle = '#2a211a';
      x.lineWidth = 4.5;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(x0, y0);
      x.lineTo(x1, y1);
      x.stroke();
      x.strokeStyle = `rgba(${(126 + r() * 20) | 0},${(70 + r() * 12) | 0},${(38 + r() * 8) | 0},0.9)`;
      x.lineWidth = 2.6;
      x.stroke();
      x.strokeStyle = 'rgba(214,180,140,0.3)';
      x.lineWidth = 0.9;
      x.beginPath();
      x.moveTo(x0, y0 - 1);
      x.lineTo(x1, y1 - 1);
      x.stroke();
    };
    rod(p, p, w - p, p);
    rod(p, h - p, w - p, h - p);
    for (const k of [0, 0.34, 0.67, 1]) rod(p + (w - p * 2) * k, p, p + (w - p * 2) * k, h - p);
    x.fillStyle = '#080a0a';
    ell(x, w * 0.5, h * 0.52, w * 0.12, h * 0.27);
    x.fill();
    x.strokeStyle = '#7a6a4a';
    x.lineWidth = 2;
    x.stroke();
    x.strokeStyle = 'rgba(120,110,80,0.5)';
    x.lineWidth = 0.8;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      x.beginPath();
      x.moveTo(w * 0.5 + Math.cos(a) * w * 0.12, h * 0.52 + Math.sin(a) * h * 0.27);
      x.lineTo(w * 0.5 + Math.cos(a) * w * 0.22, h * 0.52 + Math.sin(a) * h * 0.42);
      x.stroke();
    }
    x.save();
    x.beginPath();
    x.rect(0, 0, w, p * 2.2);
    x.rect(0, h - p * 2.2, w, p * 2.2);
    x.clip();
    growth(x, r, [0, 0, w, h], () => 0.8, 10);
    x.restore();
  });
}

// ---- Ossie's barge: a rust-red dumb barge with raked ends, 18 m. Tyre fenders on ropes, a timber rubbing strake, dented
// plating between its frames, a weed line and barnacles under the water, a tin shed with a stovepipe, an awning on poles.
// The picture is 20 m by 6 m at 64 px a metre; the waterline is 3.3 m down, the hull's middle at 10 m.
export const OBARGE = { PPM: 64, w: 20, h: 6, wl: 3.3, cx: 10, deck: 0.95 /* the deck above the water */, keel: 1.35 };
let OB_IM = null;
export function ossieBargeArt() {
  const B = OBARGE,
    P = B.PPM;
  // (10.11.0, the sheet of old-style assets) a solid now, modelled and baked (tools/bake_obarge.py) to this picture's own
  // size and waterline; the painting below only stands in until it is in
  if (typeof Image !== 'undefined') {
    if (!OB_IM) {
      OB_IM = new Image();
      OB_IM.src = 'assets/obarge/barge.webp';
    }
    if (OB_IM.complete && OB_IM.naturalWidth)
      return once('obargeBaked', B.w * P, B.h * P, (x) => {
        x.imageSmoothingQuality = 'high';
        x.drawImage(OB_IM, 0, 0, B.w * P, B.h * P);
      });
  }
  return once('obarge', B.w * P, B.h * P, (x) => {
    const r = rng(1213),
      wl = B.wl * P,
      dk = wl - B.deck * P,
      kl = wl + B.keel * P,
      x0 = 1 * P,
      x1 = 19 * P;
    const hull = () => {
      x.beginPath();
      x.moveTo(x0, dk);
      x.lineTo(x1, dk);
      x.lineTo(x1 - P * 0.25, wl);
      x.quadraticCurveTo(x1 - P * 0.6, kl - P * 0.1, x1 - P * 2.1, kl);
      x.lineTo(x0 + P * 2.1, kl);
      x.quadraticCurveTo(x0 + P * 0.6, kl - P * 0.1, x0 + P * 0.25, wl);
      x.closePath();
    };
    // on deck, behind the bulwark: the awning on its poles, the tin shed, a winch, crates
    for (const px of [10.5, 15.4]) {
      x.fillStyle = '#2a2622';
      x.fillRect(px * P, dk - P * 2.3, P * 0.07, P * 2.3);
    }
    x.fillStyle = '#8a7c5e';
    x.beginPath();
    x.moveTo(10.1 * P, dk - P * 2.32);
    x.quadraticCurveTo(13 * P, dk - P * 2.1, 15.9 * P, dk - P * 2.38);
    x.lineTo(15.95 * P, dk - P * 2.22);
    x.quadraticCurveTo(13 * P, dk - P * 1.94, 10.08 * P, dk - P * 2.18);
    x.closePath();
    x.fill();
    x.save();
    x.clip();
    for (let i = 0; i < 40; i++) {
      x.fillStyle = `rgba(${r() < 0.5 ? '60,52,38' : '190,176,140'},${0.12 + r() * 0.2})`;
      blot(x, r, (10.1 + r() * 5.8) * P, dk - P * (2 + r() * 0.4), 3 + r() * 8, 4);
    }
    x.restore();
    x.strokeStyle = 'rgba(168,156,124,0.7)';
    x.lineWidth = 1.2;
    x.beginPath();
    x.moveTo(10.1 * P, dk - P * 2.25);
    x.lineTo(9.5 * P, dk);
    x.moveTo(15.9 * P, dk - P * 2.3);
    x.lineTo(16.5 * P, dk);
    x.stroke();
    {
      const sx = 3.8 * P,
        sw = P * 2.6,
        sh = P * 1.7,
        g = x.createLinearGradient(0, dk - sh, 0, dk);
      g.addColorStop(0, '#6a6e68');
      g.addColorStop(1, '#3a3e3a');
      x.fillStyle = g;
      x.fillRect(sx, dk - sh, sw, sh);
      for (let i = 0; i < 22; i++) {
        x.fillStyle = i % 2 ? 'rgba(0,0,0,0.16)' : 'rgba(220,224,210,0.1)';
        x.fillRect(sx + (i * sw) / 22, dk - sh, sw / 44, sh);
      } // corrugated
      for (let i = 0; i < 30; i++) {
        const px = sx + r() * sw,
          L = P * (0.2 + r() * 0.9),
          gg = x.createLinearGradient(0, dk - sh, 0, dk - sh + L);
        gg.addColorStop(0, 'rgba(126,62,28,0.55)');
        gg.addColorStop(1, 'rgba(126,62,28,0)');
        x.fillStyle = gg;
        x.fillRect(px, dk - sh, 2 + r() * 5, L);
      }
      x.fillStyle = '#2c2e2a';
      x.beginPath();
      x.moveTo(sx - P * 0.12, dk - sh);
      x.lineTo(sx + sw + P * 0.12, dk - sh - P * 0.22);
      x.lineTo(sx + sw + P * 0.12, dk - sh - P * 0.1);
      x.lineTo(sx - P * 0.12, dk - sh + P * 0.1);
      x.closePath();
      x.fill();
      x.fillStyle = '#2a2420';
      x.fillRect(sx + P * 0.31, dk - P * 1.26, P * 0.68, P * 1.26);
      {
        const g = x.createLinearGradient(sx + P * 0.35, 0, sx + P * 0.95, 0);
        g.addColorStop(0, '#4a3a2a');
        g.addColorStop(1, '#2e241a');
        x.fillStyle = g;
        x.fillRect(sx + P * 0.35, dk - P * 1.2, P * 0.6, P * 1.2);
        for (let i = 1; i < 5; i++) {
          x.fillStyle = 'rgba(0,0,0,0.3)';
          x.fillRect(sx + P * 0.35 + i * P * 0.12, dk - P * 1.2, 1.5, P * 1.2);
        }
        x.fillStyle = '#8a7a52';
        ell(x, sx + P * 0.87, dk - P * 0.6, P * 0.03, P * 0.03);
        x.fill();
      }
      x.fillStyle = '#23211e';
      x.fillRect(sx + P * 1.36, dk - P * 1.19, P * 0.7, P * 0.54);
      {
        const g = x.createLinearGradient(0, dk - P * 1.15, 0, dk - P * 0.69);
        g.addColorStop(0, '#b89c5e');
        g.addColorStop(1, '#7a6236');
        x.fillStyle = g;
      }
      x.fillRect(sx + P * 1.4, dk - P * 1.15, P * 0.62, P * 0.46);
      x.fillStyle = 'rgba(40,34,24,0.35)';
      blot(x, r, sx + P * 1.5, dk - P * 0.8, P * 0.12, 5);
      x.fillStyle = 'rgba(40,36,26,0.8)';
      x.fillRect(sx + P * 1.69, dk - P * 1.15, P * 0.035, P * 0.46);
      x.fillRect(sx + P * 1.4, dk - P * 0.94, P * 0.62, P * 0.03);
      x.fillStyle = '#1e201c';
      x.fillRect(sx + sw - P * 0.5, dk - sh - P * 0.95, P * 0.14, P * 0.85);
      x.fillRect(sx + sw - P * 0.56, dk - sh - P * 1.0, P * 0.26, P * 0.07);
    }
    for (const [bx, bw, bh, c] of [
      [7.2, 0.9, 0.62, [92, 74, 50]],
      [7.95, 0.6, 0.45, [74, 60, 42]],
      [13.4, 0.9, 0.7, [90, 70, 48]],
      [16.9, 1.1, 0.5, [62, 70, 64]]
    ]) {
      const px = bx * P,
        py = dk - bh * P,
        w = bw * P,
        h = bh * P,
        n = Math.max(3, Math.round(bh / 0.13));
      for (let i = 0; i < n; i++) {
        const k = 0.82 + r() * 0.3;
        x.fillStyle = `rgb(${(c[0] * k) | 0},${(c[1] * k) | 0},${(c[2] * k) | 0})`;
        x.fillRect(px, py + (i * h) / n, w, h / n - 1);
        x.fillStyle = 'rgba(0,0,0,0.3)';
        x.fillRect(px, py + ((i + 1) * h) / n - 1.5, w, 1.5);
        for (let q = 0; q < 3; q++) {
          x.fillStyle = 'rgba(20,14,8,0.25)';
          x.fillRect(px + r() * w * 0.8, py + (i * h) / n + r() * (h / n - 2), w * (0.1 + r() * 0.3), 1);
        }
      }
      for (const q of [0.06, 0.94]) {
        x.fillStyle = `rgb(${(c[0] * 0.7) | 0},${(c[1] * 0.7) | 0},${(c[2] * 0.7) | 0})`;
        x.fillRect(px + w * q - P * 0.04, py, P * 0.08, h);
        x.fillStyle = 'rgba(230,214,176,0.14)';
        x.fillRect(px + w * q - P * 0.04, py, P * 0.02, h);
      }
      x.fillStyle = 'rgba(232,216,178,0.2)';
      x.fillRect(px, py, w, 2);
      const g = x.createLinearGradient(0, py, 0, py + h);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,0.35)');
      x.fillStyle = g;
      x.fillRect(px, py, w, h);
    }
    // a pipe rail on stanchions along the working end, a coil of rope on a bollard
    x.strokeStyle = '#23211e';
    x.lineWidth = P * 0.045;
    x.beginPath();
    x.moveTo(16.6 * P, dk - P * 0.62);
    x.lineTo(18.7 * P, dk - P * 0.62);
    x.moveTo(1.3 * P, dk - P * 0.62);
    x.lineTo(2.4 * P, dk - P * 0.62);
    x.stroke();
    x.strokeStyle = 'rgba(200,190,170,0.25)';
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(16.6 * P, dk - P * 0.64);
    x.lineTo(18.7 * P, dk - P * 0.64);
    x.stroke();
    for (const sx of [16.65, 17.6, 18.6, 1.35, 2.35]) {
      x.fillStyle = '#23211e';
      x.fillRect(sx * P - P * 0.022, dk - P * 0.62, P * 0.045, P * 0.62);
    }
    x.strokeStyle = '#a89c7c';
    x.lineWidth = 2.2;
    for (let i = 0; i < 4; i++) (ell(x, 9.3 * P, dk - P * (0.1 + i * 0.045), P * 0.2, P * 0.05), x.stroke());
    for (const bx of [1.7, 9.3, 18.2]) {
      x.fillStyle = '#1a1c1a';
      x.fillRect(bx * P - P * 0.07, dk - P * 0.36, P * 0.14, P * 0.36);
      x.fillRect(bx * P - P * 0.13, dk - P * 0.42, P * 0.26, P * 0.1);
    } // bollards
    // the hull: rust-red plating, dented between its frames
    hull();
    {
      const g = x.createLinearGradient(0, dk, 0, kl);
      g.addColorStop(0, '#8a4230');
      g.addColorStop(0.36, '#6c3024');
      g.addColorStop(0.44, '#3a2a22');
      g.addColorStop(1, '#161a1a');
      x.fillStyle = g;
      x.fill();
    }
    x.save();
    x.clip();
    for (let i = 0; i < 520; i++) {
      x.fillStyle = `rgba(${r() < 0.5 ? '170,96,60' : '50,22,16'},${0.05 + r() * 0.12})`;
      blot(x, r, x0 + r() * (x1 - x0), dk + r() * (wl - dk), 4 + r() * 16, 5);
    }
    for (let i = 1; i < 18; i++) {
      const fx = x0 + i * P;
      x.fillStyle = 'rgba(20,8,6,0.3)';
      x.fillRect(fx, dk, 2, kl - dk);
      x.fillStyle = 'rgba(236,180,150,0.12)';
      x.fillRect(fx + 2, dk, 1.5, wl - dk);
      const g = x.createLinearGradient(fx, 0, fx + P, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.5, 'rgba(0,0,0,0.1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.fillRect(fx, dk, P, wl - dk);
    }
    x.fillStyle = 'rgba(20,8,6,0.3)';
    x.fillRect(x0, dk + (wl - dk) * 0.52, x1 - x0, 2); // the plate seam
    for (let i = 0; i < 60; i++) {
      const px = x0 + r() * (x1 - x0),
        py = dk + P * 0.16 + r() * P * 0.1,
        L = P * (0.15 + r() * 0.6),
        g = x.createLinearGradient(0, py, 0, py + L);
      g.addColorStop(0, `rgba(60,24,12,${0.3 + r() * 0.35})`);
      g.addColorStop(1, 'rgba(60,24,12,0)');
      x.fillStyle = g;
      x.fillRect(px, py, 1.5 + r() * 4, L);
    }
    for (let i = 0; i < 90; i++) {
      x.fillStyle = `rgba(${(176 + r() * 30) | 0},${(128 + r() * 24) | 0},${(104 + r() * 16) | 0},${0.05 + r() * 0.09})`;
      blot(x, r, x0 + r() * (x1 - x0), dk + P * 0.3 + r() * (wl - dk - P * 0.4), 2 + r() * 5, 6);
    } // where the paint has gone chalky
    // draught marks at the bow, worn
    x.fillStyle = 'rgba(226,214,186,0.5)';
    x.font = `700 ${P * 0.2}px "Alegreya SC", sans-serif`;
    for (let i = 0; i < 3; i++) x.fillText(String(6 - i * 2), x1 - P * 1.1, wl - P * 0.1 - i * P * 0.26);
    // under the water: a weed line, then dark fouled steel
    {
      const g = x.createLinearGradient(0, wl - P * 0.08, 0, wl + P * 0.5);
      g.addColorStop(0, 'rgba(60,78,44,0)');
      g.addColorStop(0.25, 'rgba(60,78,44,0.85)');
      g.addColorStop(1, 'rgba(34,46,36,0.2)');
      x.fillStyle = g;
      x.fillRect(x0, wl - P * 0.08, x1 - x0, P * 0.6);
    }
    growth(x, r, [x0, wl, x1 - x0, kl - wl], (px, py) => 0.3 + 0.5 * (1 - (py - wl) / (kl - wl)), 120);
    {
      const g = x.createLinearGradient(0, wl + P * 0.3, 0, kl);
      g.addColorStop(0, 'rgba(8,16,20,0)');
      g.addColorStop(1, 'rgba(8,16,20,0.6)');
      x.fillStyle = g;
      x.fillRect(x0, wl, x1 - x0, kl - wl);
    }
    for (let i = 0; i < 90; i++) {
      const px = x0 + r() * (x1 - x0),
        L = P * (0.06 + r() * 0.22);
      x.strokeStyle = `rgba(${(52 + r() * 24) | 0},${(74 + r() * 24) | 0},${(40 + r() * 12) | 0},0.7)`;
      x.lineWidth = 1 + r();
      x.beginPath();
      x.moveTo(px, wl + P * 0.02);
      x.quadraticCurveTo(px + (r() - 0.5) * 6, wl + L * 0.6, px + (r() - 0.5) * 8, wl + L);
      x.stroke();
    } // weed hanging at the waterline
    x.restore();
    // the timber rubbing strake along the sheer, split and bolted; the bulwark's top edge
    {
      const g = x.createLinearGradient(0, dk - P * 0.04, 0, dk + P * 0.2);
      g.addColorStop(0, '#7a6244');
      g.addColorStop(1, '#3c2e20');
      x.fillStyle = g;
      x.fillRect(x0 - P * 0.06, dk - P * 0.04, x1 - x0 + P * 0.12, P * 0.2);
      for (let i = 0; i < 40; i++) {
        x.fillStyle = 'rgba(20,14,8,0.35)';
        x.fillRect(x0 + r() * (x1 - x0), dk + r() * P * 0.14, P * (0.2 + r() * 0.9), 1);
      }
      for (let i = 0; i < 19; i++) bolt(x, r, x0 + P * 0.5 + i * P * 0.97, dk + P * 0.07, 2.2, 0.5);
    }
    // tyre fenders on their ropes
    for (const tx of [3.4, 7.7, 12.6, 16.4]) {
      const cx = tx * P,
        cy = dk + P * (0.62 + r() * 0.12),
        R = P * 0.34;
      x.strokeStyle = '#b0a688';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(cx - R * 0.3, dk - P * 0.02);
      x.lineTo(cx - R * 0.12, cy - R * 0.72);
      x.moveTo(cx + R * 0.3, dk - P * 0.02);
      x.lineTo(cx + R * 0.12, cy - R * 0.72);
      x.stroke();
      x.fillStyle = 'rgba(0,0,0,0.35)';
      ell(x, cx + 2, cy + 4, R, R);
      x.fill();
      const g = x.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.2, cx, cy, R);
      g.addColorStop(0, '#3c3c3a');
      g.addColorStop(1, '#0e0e0e');
      x.fillStyle = g;
      ell(x, cx, cy, R, R);
      x.fill();
      x.fillStyle = '#5a2a20';
      ell(x, cx, cy, R * 0.46, R * 0.46);
      x.fill();
      x.fillStyle = 'rgba(0,0,0,0.4)';
      ell(x, cx + 1.5, cy + 2, R * 0.4, R * 0.4);
      x.fill();
      x.strokeStyle = 'rgba(130,130,124,0.3)';
      x.lineWidth = 1.2;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        x.beginPath();
        x.moveTo(cx + Math.cos(a) * R * 0.74, cy + Math.sin(a) * R * 0.74);
        x.lineTo(cx + Math.cos(a + 0.1) * R * 0.97, cy + Math.sin(a + 0.1) * R * 0.97);
        x.stroke();
      }
    }
  });
}

// (10.0.6, owner) The Station's landing (the bell in its frame, the stage under it) is modelled and baked now: js/landing.js,
// tools/bake_bell_cage.py. Its painter in code (bellArt) is gone.

// ---- the Academy is js/academy.js now (10.0.6, owner): modelled and baked by tools/bake_academy.py; its painter in code is gone.

// ---- (8.2.2) a small helper for the things below: a round steel tube between two points (lit from up-left).
// (The chain of painted links went with the cage's painter, 10.0.6.)
const tubeOf =
  (x) =>
  (x0, y0, x1, y1, w, dark = '#141a1a', mid = '#5a6660', hi = 'rgba(220,228,212,0.4)') => {
    x.lineCap = 'round';
    x.strokeStyle = dark;
    x.lineWidth = w;
    x.beginPath();
    x.moveTo(x0, y0);
    x.lineTo(x1, y1);
    x.stroke();
    x.strokeStyle = mid;
    x.lineWidth = w * 0.68;
    x.stroke();
    x.strokeStyle = hi;
    x.lineWidth = Math.max(0.8, w * 0.16);
    x.beginPath();
    x.moveTo(x0 - w * 0.17, y0 - w * 0.17);
    x.lineTo(x1 - w * 0.17, y1 - w * 0.17);
    x.stroke();
  };
const rustOn = (x, r, bx, by, bw, bh, n) => {
  for (let i = 0; i < n; i++) {
    const big = r() < 0.05,
      px = bx + r() * bw,
      py = by + r() * bh;
    if (big) {
      for (let q = 0; q < 4; q++) {
        x.fillStyle = `rgba(${(84 + r() * 22) | 0},${(44 + r() * 12) | 0},${(24 + r() * 8) | 0},${0.12 + r() * 0.14})`;
        blot(x, r, px + (r() - 0.5) * 26, py + (r() - 0.5) * 9, 4 + r() * 8, 7);
      }
      x.fillStyle = 'rgba(20,14,10,0.3)';
      blot(x, r, px, py, 2 + r() * 3, 4);
    } else {
      x.fillStyle = `rgba(${(96 + r() * 30) | 0},${(48 + r() * 14) | 0},${(24 + r() * 8) | 0},${0.22 + r() * 0.3})`;
      blot(x, r, px, py, 0.7 + r() * 1.7, 3);
    }
  }
}; // a few flaked areas (several low washes, a dark pit in each), many specks; never even dots

// (10.0.6, owner) Kade's cage and the flood over it are modelled and baked now: js/cage.js, tools/bake_bell_cage.py. Their
// painters in code (cageArt, floodArt) are gone.

// ---- the Station's submarine, No. 7: a small work boat. A riveted pressure hull, a low fin with its hatch, the bow a
// glass dome with the lamp ring round it, saddle tanks along the flank, skids under, the screw in its guard, the number
// stencilled and worn. 10.4 m by 4 m at 64 px a metre; it faces right, the hull's middle at [5, 2.1].
// (8.9.2, owner: the boats painted in code "were not really 3D looking"; his own sheet of submarines is used instead)
// The Station's No. 7 and the boats of Kade's fleet are pictures cut from that sheet (tools/cut_subs.py, assets/fleet),
// laid into a canvas at the art's scale once they have loaded; until then the old painting stands in.
const SUBPIC = {};
if (typeof Image !== 'undefined')
  for (const k of ['sub7', 'sub7m', 'cyl', 'bubble', 'wing', 'research', 'explorer']) {
    const im = new Image();
    im.src = `assets/fleet/${k}.webp`;
    SUBPIC[k] = im;
  }
function subPic(kind, D, P) {
  const im = SUBPIC[kind];
  if (!im || !im.complete || !im.naturalWidth) return null;
  return once('subpic' + kind, D.w * P, D.h * P, (x) => {
    x.imageSmoothingQuality = 'high';
    x.drawImage(im, 0, 0, D.w * P, D.h * P);
  });
}
export const SUB7 = { PPM: 118 /* (8.9.3) the enlarged pictures' own grain; it was 64 */, w: 10.4, h: 4.4, cx: 5.2, cy: 2.35, lamp: [2.9, -0.15] };
export function sub7Art(mirrored) {
  /* mirrored: the caller draws it turned round, so its 7 is turned over beforehand and reads true */
  const S = SUB7,
    P = S.PPM;
  const pic = subPic(mirrored ? 'sub7m' : 'sub7', S, P);
  if (pic) return pic;
  return once('sub7', S.w * P, S.h * P, (x) => {
    const r = rng(77),
      T = tubeOf(x),
      ox = S.cx * P,
      oy = S.cy * P,
      L = 4.2 * P,
      Hh = 1.25 * P;
    // the screw and its guard, the rudder
    x.fillStyle = '#1a2020';
    x.beginPath();
    x.moveTo(ox - L - P * 0.1, oy - P * 0.1);
    x.lineTo(ox - L - P * 0.52, oy - P * 0.86);
    x.lineTo(ox - L - P * 0.2, oy - P * 0.86);
    x.lineTo(ox - L + P * 0.5, oy - P * 0.2);
    x.closePath();
    x.fill();
    x.beginPath();
    x.moveTo(ox - L - P * 0.1, oy + P * 0.1);
    x.lineTo(ox - L - P * 0.52, oy + P * 0.8);
    x.lineTo(ox - L - P * 0.2, oy + P * 0.8);
    x.lineTo(ox - L + P * 0.5, oy + P * 0.2);
    x.closePath();
    x.fill();
    x.fillStyle = '#6a5a34';
    for (const s of [-1, 1]) {
      x.beginPath();
      x.ellipse(ox - L - P * 0.62, oy + s * P * 0.3, P * 0.09, P * 0.3, s * 0.3, 0, TAU);
      x.fill();
    }
    x.fillStyle = '#2a2a22';
    ell(x, ox - L - P * 0.6, oy, P * 0.1, P * 0.1);
    x.fill();
    x.strokeStyle = '#1c2222';
    x.lineWidth = P * 0.07;
    ell(x, ox - L - P * 0.62, oy, P * 0.16, P * 0.7);
    x.stroke();
    x.strokeStyle = '#59635d';
    x.lineWidth = P * 0.03;
    x.stroke();
    // skids
    T(ox - L * 0.6, oy + Hh + P * 0.42, ox + L * 0.62, oy + Hh + P * 0.42, P * 0.11);
    for (const k of [-0.45, 0, 0.45]) T(ox + L * k, oy + Hh * 0.8, ox + L * k, oy + Hh + P * 0.42, P * 0.08);
    T(ox + L * 0.62, oy + Hh + P * 0.42, ox + L * 0.74, oy + Hh + P * 0.2, P * 0.11);
    // the hull
    const hull = () => {
      x.beginPath();
      x.moveTo(ox - L - P * 0.3, oy);
      x.bezierCurveTo(ox - L * 0.8, oy - Hh * 1.05, ox - L * 0.2, oy - Hh, ox + L * 0.5, oy - Hh);
      x.bezierCurveTo(ox + L * 0.86, oy - Hh, ox + L, oy - Hh * 0.6, ox + L, oy);
      x.bezierCurveTo(ox + L, oy + Hh * 0.6, ox + L * 0.86, oy + Hh, ox + L * 0.5, oy + Hh);
      x.bezierCurveTo(ox - L * 0.2, oy + Hh, ox - L * 0.8, oy + Hh * 1.05, ox - L - P * 0.3, oy);
      x.closePath();
    };
    hull();
    const g = x.createLinearGradient(0, oy - Hh, 0, oy + Hh);
    g.addColorStop(0, '#6f7a70');
    g.addColorStop(0.22, '#4c5852');
    g.addColorStop(0.62, '#2a3432');
    g.addColorStop(1, '#0c1212');
    x.fillStyle = g;
    x.fill();
    x.save();
    x.clip();
    for (let i = 0; i < 9; i++) {
      const sx = ox - L + (i * L * 2) / 9 + P * 0.3;
      x.strokeStyle = 'rgba(6,10,10,0.5)';
      x.lineWidth = 1.6;
      x.beginPath();
      x.moveTo(sx, oy - Hh);
      x.quadraticCurveTo(sx + P * 0.1, oy, sx, oy + Hh);
      x.stroke();
      x.strokeStyle = 'rgba(200,210,196,0.12)';
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(sx + 2, oy - Hh);
      x.quadraticCurveTo(sx + P * 0.1 + 2, oy, sx + 2, oy + Hh);
      x.stroke();
      for (let q = 0; q < 12; q++) {
        const yy = oy - Hh + (q * Hh) / 6 + 5;
        x.fillStyle = 'rgba(8,10,10,0.5)';
        ell(x, sx + 6, yy, 1.5, 1.5);
        x.fill();
        x.fillStyle = 'rgba(206,210,190,0.3)';
        ell(x, sx + 5.6, yy - 0.5, 0.7, 0.6);
        x.fill();
      }
    }
    x.fillStyle = 'rgba(34,40,30,0.5)';
    x.fillRect(ox - L * 1.1, oy + Hh * 0.56, L * 2.2, Hh * 0.5); // the weed line under
    rustOn(x, r, ox - L, oy - Hh, L * 2, Hh * 2, 220);
    for (let i = 0; i < 16; i++) {
      const sx = ox - L + r() * L * 2,
        sy = oy - Hh * (0.2 + r() * 0.7),
        LL = P * (0.3 + r() * 0.9),
        g2 = x.createLinearGradient(0, sy, 0, sy + LL);
      g2.addColorStop(0, 'rgba(110,56,26,0.42)');
      g2.addColorStop(1, 'rgba(110,56,26,0)');
      x.fillStyle = g2;
      x.fillRect(sx, sy, 2 + r() * 4, LL);
    }
    growth(x, r, [ox - L, oy + Hh * 0.5, L * 2, Hh * 0.5], () => 0.7, 30);
    x.fillStyle = 'rgba(236,240,224,0.1)';
    x.fillRect(ox - L, oy - Hh, L * 2, Hh * 0.16);
    // the number, stencilled and worn through
    x.font = `700 ${P * 0.9}px "Alegreya SC", sans-serif`;
    x.fillStyle = 'rgba(206,200,176,0.5)';
    x.textBaseline = 'middle';
    x.fillText('7', ox - L * 0.52, oy - Hh * 0.1);
    for (let i = 0; i < 40; i++) {
      x.fillStyle = `rgba(58,68,62,${0.5 + r() * 0.4})`;
      blot(x, r, ox - L * 0.52 + r() * P * 0.5, oy - Hh * 0.1 + (r() - 0.5) * P * 0.9, 1 + r() * 2.6, 3);
    }
    x.restore();
    // the saddle tank along the flank, strapped
    {
      const tx = ox - L * 0.56,
        tw = L * 1.02,
        ty = oy + Hh * 0.2,
        th = Hh * 0.46,
        g3 = x.createLinearGradient(0, ty, 0, ty + th);
      g3.addColorStop(0, '#59645c');
      g3.addColorStop(0.3, '#38423e');
      g3.addColorStop(1, '#0e1414');
      x.fillStyle = g3;
      x.beginPath();
      x.roundRect(tx, ty, tw, th, th * 0.5);
      x.fill();
      x.save();
      x.clip();
      rustOn(x, r, tx, ty, tw, th, 50);
      x.restore();
      for (const k of [0.16, 0.5, 0.84]) {
        x.fillStyle = '#12181a';
        x.fillRect(tx + tw * k - 3, ty - 2, 6, th + 4);
        x.fillStyle = 'rgba(190,196,180,0.26)';
        x.fillRect(tx + tw * k - 3, ty - 2, 6, 1.6);
      }
    }
    // the fin: low, a hatch on its top with a wheel, a rail, the mast with its small lamp
    {
      const fx = ox - L * 0.12,
        fw = L * 0.42,
        fy = oy - Hh - P * 0.62,
        g4 = x.createLinearGradient(0, fy, 0, oy - Hh + 8);
      g4.addColorStop(0, '#687268');
      g4.addColorStop(1, '#343e3a');
      x.fillStyle = g4;
      x.beginPath();
      x.moveTo(fx - P * 0.16, oy - Hh + 8);
      x.lineTo(fx, fy);
      x.lineTo(fx + fw, fy);
      x.lineTo(fx + fw + P * 0.34, oy - Hh + 8);
      x.closePath();
      x.fill();
      x.save();
      x.clip();
      rustOn(x, r, fx - 10, fy, fw + 40, P * 0.8, 30);
      x.restore();
      x.fillStyle = '#20282a';
      x.beginPath();
      x.roundRect(fx + fw * 0.2, fy - P * 0.1, fw * 0.5, P * 0.12, 3);
      x.fill();
      x.strokeStyle = '#8a7a52';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(fx + fw * 0.34, fy - P * 0.17);
      x.lineTo(fx + fw * 0.56, fy - P * 0.17);
      x.stroke();
      x.fillStyle = '#20282a';
      x.fillRect(fx + fw * 0.44, fy - P * 0.17, 2, P * 0.08);
      T(fx + fw * 0.9, fy, fx + fw * 0.9, fy - P * 0.8, P * 0.045);
      x.fillStyle = '#b04030';
      ell(x, fx + fw * 0.9, fy - P * 0.84, P * 0.06, P * 0.06);
      x.fill();
      x.fillStyle = '#0c1010';
      ell(x, fx + fw * 0.5, fy + P * 0.34, P * 0.17, P * 0.17);
      x.fill();
      x.fillStyle = '#b8ccb8';
      ell(x, fx + fw * 0.5, fy + P * 0.34, P * 0.11, P * 0.11);
      x.fill();
    }
    // the bow: the glass dome in its ring, the lamps round it
    {
      const bx = ox + L * 0.8,
        by = oy - P * 0.1,
        br = Hh * 0.62;
      x.fillStyle = '#0a0e0e';
      ell(x, bx, by, br * 0.86, br * 1.06);
      x.fill();
      const g5 = x.createRadialGradient(bx - br * 0.2, by - br * 0.3, 2, bx, by, br);
      g5.addColorStop(0, '#dfe8cc');
      g5.addColorStop(0.5, '#9aae94');
      g5.addColorStop(1, '#3c4c48');
      x.fillStyle = g5;
      ell(x, bx, by, br * 0.7, br * 0.9);
      x.fill();
      x.fillStyle = 'rgba(14,20,20,0.6)';
      x.beginPath();
      x.ellipse(bx - br * 0.08, by + br * 0.3, br * 0.3, br * 0.42, 0, 0, TAU);
      x.fill(); /* whoever is at the wheel, a shape */
      x.strokeStyle = '#7a8478';
      x.lineWidth = 3;
      ell(x, bx, by, br * 0.78, br * 0.98);
      x.stroke();
      for (let q = 0; q < 12; q++) bolt(x, r, bx + Math.cos(q * 0.524) * br * 0.78, by + Math.sin(q * 0.524) * br * 0.98, 1.6, 0.2);
      for (const [lx, ly] of [
        [bx - br * 0.3, by - br * 1.26],
        [bx - br * 0.3, by + br * 1.3]
      ]) {
        x.fillStyle = '#1a2020';
        x.beginPath();
        x.roundRect(lx - P * 0.2, ly - P * 0.1, P * 0.34, P * 0.2, 4);
        x.fill();
        x.fillStyle = '#f4e8c0';
        ell(x, lx + P * 0.15, ly, P * 0.05, P * 0.09);
        x.fill();
      }
    }
    // a grab arm folded under the bow
    T(ox + L * 0.56, oy + Hh * 0.86, ox + L * 0.9, oy + Hh * 1.12, P * 0.07);
    T(ox + L * 0.9, oy + Hh * 1.12, ox + L * 1.08, oy + Hh * 0.86, P * 0.06);
    x.strokeStyle = '#2a3230';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(ox + L * 1.08, oy + Hh * 0.86);
    x.lineTo(ox + L * 1.16, oy + Hh * 0.74);
    x.moveTo(ox + L * 1.08, oy + Hh * 0.86);
    x.lineTo(ox + L * 1.17, oy + Hh * 0.92);
    x.stroke();
  });
}

// ---- small things left on the floor, 220 px a metre. Each stands with its foot at the picture's bottom middle.
// lamp: the storm lantern Finn's crew leave on the slope (cage of wire, glass, a tank under, on three short legs).
// recorder: the Listeners' box on a tripod, a hydrophone on its stalk, a red tell-tale. marker: a stake with a
// strobe head and a strip of cloth. helm: the old copper helmet the crab lives in, on its side, crusted.
// (8.2.2) timber: the baulk for Margaret's hut, lying in the kelp. log: Margaret's logbook, cloth-bound. boots: Ossie's, up on the crate. spanner:
// his, caught in the anchor chain. float: the pot's buoy.
export const PROP = {
  PPM: 220,
  stick: [0.36, 0.8],
  lamp: [0.7, 0.9],
  recorder: [1.0, 1.3],
  marker: [0.8, 3.0],
  helm: [1.2, 1.0],
  timber: [2.4, 0.42],
  log: [0.6, 0.42],
  boots: [0.9, 0.56],
  spanner: [0.56, 0.2],
  float: [0.6, 0.74],
  clump: [0.66, 0.6],
  ball: [0.64, 0.6]
};
// (8.10.1) where the ball's shackle is, in metres from the foot of its picture's middle: the prisoner's chain starts there
export const BALL_EYE = [0.21, -0.21];
// (10.11.0, the sheet of old-style assets) the flat ones are solids now, modelled and baked (tools/bake_props.py,
// assets/props): the timber, the logbook, the boots, the spanner, the float, the clump, and the lath pot. Each baked
// picture is laid into a canvas of the size its painter's was, so nothing that places them moved; the painter below
// only stands in until the picture is in.
const BAKED_PROPS = {};
const bakedProp = (nm) => {
  if (typeof Image === 'undefined') return null;
  let im = BAKED_PROPS[nm];
  if (!im) {
    im = BAKED_PROPS[nm] = new Image();
    im.src = `assets/props/${nm}.webp`;
  }
  return im.complete && im.naturalWidth ? im : null;
};
const BAKED_KINDS = { timber: 1, log: 1, boots: 1, spanner: 1, float: 1, clump: 1 };
export function propArt(kind) {
  const P = PROP.PPM,
    [w, h] = PROP[kind];
  if (BAKED_KINDS[kind]) {
    const im = bakedProp(kind);
    if (im)
      return once('propBaked' + kind, w * P, h * P, (x) => {
        x.imageSmoothingQuality = 'high';
        x.drawImage(im, 0, 0, w * P, h * P);
      });
  }
  return once('prop2' + kind, w * P, h * P, (x) => {
    const r = rng(kind.length * 97 + kind.charCodeAt(0)),
      T = tubeOf(x),
      mx = (w * P) / 2,
      fy = h * P - 3;
    // (8.9.5, owner: "attached to a weight in the cage") the prisoner's weight: a cast-iron mooring clump, wider at its foot,
    // its shoulders rounded off in the mould, the mould's seam across it, a forged eye let into its top with the first
    // link through it; rust in a few flaked areas. No reference could be fetched from here (the picture hosts are
    // closed): painted from the cage's own ironwork, to be redone from a photograph if the owner sends one.
    if (kind === 'clump') {
      const bw = P * 0.56,
        bh = P * 0.36,
        tw = bw * 0.7,
        x0 = mx - bw / 2,
        y0 = fy - bh;
      x.strokeStyle = '#0c1010';
      x.lineWidth = P * 0.05;
      x.beginPath();
      x.arc(mx, y0 - P * 0.03, P * 0.075, Math.PI * 0.95, Math.PI * 2.05);
      x.stroke();
      x.strokeStyle = '#6a706a';
      x.lineWidth = P * 0.026;
      x.stroke();
      const body = new Path2D();
      body.moveTo(x0 + 2, fy);
      body.lineTo(x0 + (bw - tw) / 2 - 3, y0 + bh * 0.2);
      body.quadraticCurveTo(x0 + (bw - tw) / 2, y0 - 1, x0 + (bw - tw) / 2 + bh * 0.22, y0);
      body.lineTo(mx + tw / 2 - bh * 0.2, y0 + 2);
      body.quadraticCurveTo(mx + tw / 2 + 2, y0 + 3, mx + tw / 2 + 4, y0 + bh * 0.24);
      body.lineTo(x0 + bw - 1, fy - 3);
      body.quadraticCurveTo(x0 + bw, fy, x0 + bw - 5, fy);
      body.closePath();
      const g = x.createLinearGradient(x0, y0, x0 + bw, fy);
      g.addColorStop(0, '#666c66');
      g.addColorStop(0.35, '#474d49');
      g.addColorStop(1, '#1b1f1e');
      x.fillStyle = g;
      x.fill(body);
      x.save();
      x.clip(body);
      const tg = x.createLinearGradient(0, y0, 0, y0 + bh * 0.3);
      tg.addColorStop(0, 'rgba(206,214,200,0.34)');
      tg.addColorStop(1, 'rgba(206,214,200,0)');
      x.fillStyle = tg;
      x.fillRect(x0, y0, bw, bh * 0.3);
      x.strokeStyle = 'rgba(8,10,10,0.55)';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(x0, y0 + bh * 0.56);
      for (let i = 1; i <= 8; i++) x.lineTo(x0 + (bw * i) / 8, y0 + bh * (0.56 + (r() - 0.5) * 0.05));
      x.stroke();
      x.strokeStyle = 'rgba(190,198,186,0.16)';
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(x0, y0 + bh * 0.56 + 2.5);
      x.lineTo(x0 + bw, y0 + bh * 0.58 + 2.5);
      x.stroke();
      for (let i = 0; i < 26; i++) {
        x.fillStyle = `rgba(6,8,8,${0.18 + r() * 0.2})`;
        x.beginPath();
        x.ellipse(x0 + r() * bw, y0 + r() * bh, 1 + r() * 2.4, 0.8 + r() * 1.6, r() * 3, 0, 6.3);
        x.fill();
      } /* the casting's pits */
      rustOn(x, r, x0, y0, bw, bh, 12);
      const sh = x.createLinearGradient(0, fy - bh * 0.25, 0, fy);
      sh.addColorStop(0, 'rgba(0,0,0,0)');
      sh.addColorStop(1, 'rgba(0,0,0,0.5)');
      x.fillStyle = sh;
      x.fillRect(x0, fy - bh * 0.25, bw, bh * 0.25);
      x.restore();
      x.strokeStyle = 'rgba(8,10,10,0.8)';
      x.lineWidth = 1.6;
      x.stroke(body);
    }
    // (8.10.1, owner's photograph of a man with a ball and chain: a cast-iron ball, a forged lug on its shoulder with an
    // eye and a shackle, oval links to a hinged iron cuff on the ankle) the prisoner's weight is that ball now, about
    // 0.44 m across, sat on the cage's floor. Matte and pitted, mottled like the photograph's casting, rust in flaked
    // areas, its own shadow on the floor; no shine spot (a lit ball reads as a bubble), the light only a broad turn.
    if (kind === 'ball') {
      const R0 = P * 0.22,
        cx = mx - P * 0.06,
        cy = fy - R0;
      x.fillStyle = 'rgba(0,0,0,0.42)';
      x.beginPath();
      x.ellipse(cx + R0 * 0.15, fy - 1, R0 * 1.05, R0 * 0.15, 0, 0, TAU);
      x.fill(); // its shadow on the floor
      const ball = new Path2D();
      ball.arc(cx, cy, R0, 0, TAU);
      const g = x.createRadialGradient(cx - R0 * 0.35, cy - R0 * 0.4, R0 * 0.15, cx, cy, R0 * 1.02);
      g.addColorStop(0, '#454844');
      g.addColorStop(0.5, '#262826');
      g.addColorStop(1, '#0b0c0c');
      x.fillStyle = g;
      x.fill(ball); /* dark under the depth's veil, which pales every story picture: iron, never a bubble */
      x.save();
      x.clip(ball);
      for (let i = 0; i < 110; i++) {
        const a = r() * TAU,
          d = Math.sqrt(r()) * R0,
          bx = cx + Math.cos(a) * d,
          by = cy + Math.sin(a) * d,
          lit = ((cx - bx) * 0.7 + (cy - by)) / R0;
        x.fillStyle =
          r() < 0.5
            ? `rgba(8,10,10,${(0.08 + r() * 0.16).toFixed(2)})`
            : `rgba(${lit > 0 ? '128,132,124' : '72,76,70'},${(0.05 + r() * (lit > 0 ? 0.12 : 0.05)).toFixed(2)})`;
        x.beginPath();
        x.ellipse(bx, by, 2 + r() * 6, 1.4 + r() * 4, r() * 3, 0, TAU);
        x.fill();
      } // the casting's mottle, paler on the lit side
      for (let i = 0; i < 34; i++) {
        x.fillStyle = `rgba(4,6,6,${(0.3 + r() * 0.3).toFixed(2)})`;
        x.beginPath();
        x.arc(cx + (r() - 0.5) * 2 * R0, cy + (r() - 0.5) * 2 * R0, 0.6 + r() * 1.3, 0, TAU);
        x.fill();
      } // pits
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (0.15 + r() * 0.75),
          bx = cx + Math.cos(a) * R0 * (0.75 + r() * 0.2),
          by = cy + Math.sin(a) * R0 * (0.75 + r() * 0.2);
        x.fillStyle = `rgba(${86 + ((r() * 20) | 0)},${52 + ((r() * 10) | 0)},${34 + ((r() * 8) | 0)},${(0.25 + r() * 0.25).toFixed(2)})`;
        x.beginPath();
        x.ellipse(bx, by, 3 + r() * 6, 1.5 + r() * 3, a + 1.4, 0, TAU);
        x.fill();
      } // rust, dark, in the lower creases where the silt sits
      x.strokeStyle = 'rgba(150,156,148,0.14)';
      x.lineWidth = 2;
      x.beginPath();
      x.arc(cx, cy, R0 - 2, Math.PI * 1.05, Math.PI * 1.5);
      x.stroke(); // the broad turn of the light along its top
      x.restore();
      x.strokeStyle = 'rgba(6,8,8,0.85)';
      x.lineWidth = 1.6;
      x.stroke(ball);
      // the forged lug low on its side, and the U of a shackle lying against the iron with its pin across
      const lx = cx + R0 * 0.93,
        ly = cy + R0 * 0.1;
      x.fillStyle = '#121514';
      x.beginPath();
      x.ellipse(lx - R0 * 0.04, ly, R0 * 0.13, R0 * 0.17, 0, 0, TAU);
      x.fill();
      x.fillStyle = '#3c403c';
      x.beginPath();
      x.ellipse(lx - R0 * 0.06, ly - R0 * 0.02, R0 * 0.08, R0 * 0.11, 0, 0, TAU);
      x.fill();
      x.strokeStyle = '#0c0e0e';
      x.lineWidth = P * 0.03;
      x.beginPath();
      x.moveTo(lx, ly - R0 * 0.14);
      x.lineTo(lx + R0 * 0.16, ly - R0 * 0.12);
      x.quadraticCurveTo(lx + R0 * 0.38, ly, lx + R0 * 0.16, ly + R0 * 0.12);
      x.lineTo(lx, ly + R0 * 0.14);
      x.stroke();
      x.strokeStyle = '#5a605a';
      x.lineWidth = P * 0.014;
      x.stroke();
      x.strokeStyle = '#0c0e0e';
      x.lineWidth = P * 0.022;
      x.beginPath();
      x.moveTo(lx - R0 * 0.02, ly - R0 * 0.2);
      x.lineTo(lx - R0 * 0.02, ly + R0 * 0.2);
      x.stroke();
      x.strokeStyle = '#6a706a';
      x.lineWidth = P * 0.01;
      x.stroke();
    } // the pin
    if (kind === 'lamp') {
      for (const s of [-1, 0.2, 1]) T(mx + s * P * 0.06, fy - P * 0.2, mx + s * P * 0.2, fy, P * 0.03); // legs
      const g = x.createLinearGradient(mx - P * 0.16, 0, mx + P * 0.16, 0);
      g.addColorStop(0, '#6c6648');
      g.addColorStop(0.4, '#4c4832');
      g.addColorStop(1, '#1c1c14');
      x.fillStyle = g;
      x.beginPath();
      x.roundRect(mx - P * 0.16, fy - P * 0.36, P * 0.32, P * 0.17, 5);
      x.fill();
      x.save();
      x.clip();
      rustOn(x, r, mx - P * 0.16, fy - P * 0.36, P * 0.32, P * 0.17, 16);
      x.restore();
      const g2 = x.createRadialGradient(mx, fy - P * 0.5, 1, mx, fy - P * 0.5, P * 0.16);
      g2.addColorStop(0, '#fffbe6');
      g2.addColorStop(0.5, '#ecd9a0');
      g2.addColorStop(1, '#a88c50');
      x.fillStyle = g2;
      x.beginPath();
      x.roundRect(mx - P * 0.11, fy - P * 0.64, P * 0.22, P * 0.28, 8);
      x.fill();
      x.strokeStyle = '#22241c';
      x.lineWidth = 2;
      for (const k of [-0.11, -0.04, 0.04, 0.11]) {
        x.beginPath();
        x.moveTo(mx + k * P, fy - P * 0.36);
        x.lineTo(mx + k * P, fy - P * 0.64);
        x.stroke();
      }
      x.beginPath();
      x.moveTo(mx - P * 0.12, fy - P * 0.5);
      x.lineTo(mx + P * 0.12, fy - P * 0.5);
      x.stroke();
      x.fillStyle = '#34342a';
      x.beginPath();
      x.moveTo(mx - P * 0.15, fy - P * 0.64);
      x.quadraticCurveTo(mx, fy - P * 0.8, mx + P * 0.15, fy - P * 0.64);
      x.closePath();
      x.fill();
      x.strokeStyle = '#4a4a3c';
      x.lineWidth = 2.4;
      x.beginPath();
      x.arc(mx, fy - P * 0.66, P * 0.17, Math.PI * 1.08, Math.PI * 1.92);
      x.stroke();
    }
    if (kind === 'stick') {
      // (8.7.2, owner: "it should be basically a pseudo advanced glow stick") the hand lantern: an advanced light stick in a wire guard.
      // A bail to carry it by, a pressed steel cap and foot gone to rust, four guard wires bowed a little and a ring round their middle, and inside
      // them the stick: a sealed tube of pale cold light, brightest down its middle, its two ends crimped dark. Carried by the bail, so its top is
      // the hand.
      const top = P * 0.2,
        bot = h * P - P * 0.05,
        capH = P * 0.07,
        R = P * 0.115;
      x.strokeStyle = '#1c1e1c';
      x.lineWidth = 4.2;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(mx - R * 0.9, top + 2);
      x.bezierCurveTo(mx - R * 1.25, top - P * 0.2, mx + R * 1.25, top - P * 0.2, mx + R * 0.9, top + 2);
      x.stroke();
      x.strokeStyle = '#6c726a';
      x.lineWidth = 2;
      x.stroke(); /* the bail */
      {
        const tw = P * 0.055,
          ty0 = top + capH + P * 0.03,
          ty1 = bot - capH - P * 0.03,
          g = x.createLinearGradient(mx - tw, 0, mx + tw, 0);
        g.addColorStop(0, '#3f78c8');
        g.addColorStop(0.35, '#a8ccff');
        g.addColorStop(0.55, '#d6e8ff');
        g.addColorStop(1, '#2f62ae');
        /* (8.8.2) the advanced stick's blue */ x.fillStyle = g;
        x.beginPath();
        x.roundRect(mx - tw, ty0, tw * 2, ty1 - ty0, tw * 0.9);
        x.fill();
        x.fillStyle = 'rgba(255,255,255,0.8)';
        x.fillRect(mx - tw * 0.35, ty0 + P * 0.03, tw * 0.3, ty1 - ty0 - P * 0.06); /* the stick's own bright seam */
        for (const yy of [ty0, ty1 - P * 0.035]) {
          x.fillStyle = '#23282a';
          x.fillRect(mx - tw * 0.8, yy, tw * 1.6, P * 0.035);
        } /* its crimped ends */
        x.fillStyle = 'rgba(120,150,160,0.35)';
        x.beginPath();
        x.ellipse(mx, ty0 + (ty1 - ty0) * 0.3, tw * 0.9, 3, 0, 0, TAU);
        x.fill();
      } /* where the liquid stands in it */
      const cap = (y0, up) => {
        const g = x.createLinearGradient(mx - R, 0, mx + R, 0);
        g.addColorStop(0, '#6a6e64');
        g.addColorStop(0.4, '#454a44');
        g.addColorStop(1, '#141614');
        x.fillStyle = g;
        x.beginPath();
        if (up) {
          x.moveTo(mx - R, y0 + capH);
          x.lineTo(mx - R * 0.82, y0);
          x.lineTo(mx + R * 0.82, y0);
          x.lineTo(mx + R, y0 + capH);
        } else {
          x.moveTo(mx - R, y0);
          x.lineTo(mx + R, y0);
          x.lineTo(mx + R * 0.86, y0 + capH);
          x.lineTo(mx - R * 0.86, y0 + capH);
        }
        x.closePath();
        x.fill();
        x.save();
        x.clip();
        rustOn(x, r, mx - R, y0, R * 2, capH, 14);
        x.restore();
        x.fillStyle = 'rgba(226,230,214,0.3)';
        x.fillRect(mx - R * 0.8, y0 + (up ? 1 : 0), R * 1.6, 1.6);
      };
      cap(top, true);
      cap(bot - capH, false);
      for (const k of [-0.95, -0.36, 0.36, 0.95]) {
        x.strokeStyle = '#141614';
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(mx + R * k * 0.9, top + capH);
        x.quadraticCurveTo(mx + R * k * 1.22, (top + bot) / 2, mx + R * k * 0.9, bot - capH);
        x.stroke();
        x.strokeStyle = Math.abs(k) < 0.5 ? '#7c8278' : '#4c524a';
        x.lineWidth = 1.3;
        x.stroke();
      } /* the guard wires */
      x.strokeStyle = '#141614';
      x.lineWidth = 3;
      x.beginPath();
      x.ellipse(mx, (top + bot) / 2, R * 1.14, R * 0.26, 0, 0, Math.PI);
      x.stroke();
      x.strokeStyle = '#6c726a';
      x.lineWidth = 1.2;
      x.stroke(); /* the ring round their middle, its near half */
    }
    if (kind === 'recorder') {
      for (const s of [-1, 0.15, 1]) T(mx + s * P * 0.08, fy - P * 0.5, mx + s * P * 0.36, fy, P * 0.035);
      T(mx, fy - P * 0.5, mx, fy - P * 0.24, P * 0.03);
      const bx = mx - P * 0.24,
        by = fy - P * 0.84,
        g = x.createLinearGradient(0, by, 0, by + P * 0.36);
      g.addColorStop(0, '#5c6658');
      g.addColorStop(1, '#232a26');
      x.fillStyle = g;
      x.beginPath();
      x.roundRect(bx, by, P * 0.48, P * 0.36, 6);
      x.fill();
      x.save();
      x.clip();
      rustOn(x, r, bx, by, P * 0.48, P * 0.36, 22);
      x.restore();
      for (const [qx, qy] of [
        [0.04, 0.04],
        [0.44, 0.04],
        [0.04, 0.32],
        [0.44, 0.32]
      ])
        bolt(x, r, bx + qx * P, by + qy * P, 2, 0);
      x.fillStyle = '#0e1210';
      x.beginPath();
      x.roundRect(bx + P * 0.06, by + P * 0.08, P * 0.2, P * 0.12, 2);
      x.fill();
      x.fillStyle = 'rgba(150,190,150,0.5)';
      for (let i = 0; i < 9; i++)
        x.fillRect(
          bx + P * 0.075 + i * P * 0.02,
          by + P * 0.14 - Math.abs(Math.sin(i * 1.9)) * P * 0.04,
          2,
          Math.abs(Math.sin(i * 1.9)) * P * 0.08 + 1
        ); // its trace
      x.fillStyle = '#16181a';
      ell(x, bx + P * 0.37, by + P * 0.14, P * 0.045, P * 0.045);
      x.fill();
      x.fillStyle = '#c23a2a';
      ell(x, bx + P * 0.37, by + P * 0.14, P * 0.028, P * 0.028);
      x.fill();
      x.fillStyle = '#16181a';
      ell(x, bx + P * 0.37, by + P * 0.27, P * 0.04, P * 0.04);
      x.fill();
      x.fillStyle = '#8a8672';
      x.fillRect(bx + P * 0.36, by + P * 0.235, 2, P * 0.04);
      T(mx + P * 0.12, by, mx + P * 0.16, by - P * 0.3, P * 0.022);
      x.fillStyle = '#1a1c1c';
      x.beginPath();
      x.roundRect(mx + P * 0.11, by - P * 0.44, P * 0.1, P * 0.16, 9);
      x.fill();
      x.fillStyle = 'rgba(180,186,170,0.3)';
      x.fillRect(mx + P * 0.125, by - P * 0.42, 3, P * 0.11);
      x.strokeStyle = '#141614';
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(bx + 2, by + P * 0.3);
      x.bezierCurveTo(bx - P * 0.2, by + P * 0.5, bx - P * 0.1, fy - P * 0.1, bx - P * 0.24, fy);
      x.stroke();
    }
    if (kind === 'marker') {
      T(mx, fy, mx + P * 0.03, fy - P * 2.56, P * 0.05, '#0c1010', '#4a4e44');
      x.save();
      x.beginPath();
      x.rect(mx - 10, fy - P * 2.5, 24, P * 2.5);
      x.clip();
      rustOn(x, r, mx - 8, fy - P * 2.5, 18, P * 2.5, 40);
      growth(x, r, [mx - 8, fy - P * 0.6, 18, P * 0.6], () => 0.9, 6);
      x.restore();
      x.fillStyle = '#20241f';
      x.beginPath();
      x.roundRect(mx - P * 0.07, fy - P * 2.74, P * 0.2, P * 0.2, 4);
      x.fill();
      x.fillStyle = '#5c1c14';
      x.beginPath();
      x.roundRect(mx - P * 0.05, fy - P * 2.9, P * 0.16, P * 0.17, 8);
      x.fill();
      x.fillStyle = 'rgba(236,150,120,0.5)';
      x.fillRect(mx - P * 0.03, fy - P * 2.88, 3, P * 0.12);
      x.fillStyle = '#8a3626';
      x.beginPath();
      x.moveTo(mx + P * 0.03, fy - P * 2.3);
      x.bezierCurveTo(mx + P * 0.2, fy - P * 2.34, mx + P * 0.24, fy - P * 2.2, mx + P * 0.34, fy - P * 2.16);
      x.lineTo(mx + P * 0.3, fy - P * 2.02);
      x.bezierCurveTo(mx + P * 0.2, fy - P * 2.1, mx + P * 0.16, fy - P * 2.16, mx + P * 0.03, fy - P * 2.1);
      x.closePath();
      x.fill();
      x.fillStyle = 'rgba(20,10,8,0.3)';
      x.beginPath();
      x.moveTo(mx + P * 0.14, fy - P * 2.3);
      x.lineTo(mx + P * 0.2, fy - P * 2.1);
      x.lineTo(mx + P * 0.14, fy - P * 2.14);
      x.closePath();
      x.fill();
      for (const s of [-1, 1]) {
        x.fillStyle = '#3c3e36';
        blot(x, r, mx + s * P * 0.14, fy - 4, P * 0.09, 6);
      }
    }
    if (kind === 'timber') {
      const bw = w * P - 8,
        bh = P * 0.27,
        by = fy - bh - 2,
        g = x.createLinearGradient(0, by, 0, by + bh);
      g.addColorStop(0, '#86704e');
      g.addColorStop(0.2, '#6a5638');
      g.addColorStop(1, '#2c2216');
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(4, by + 2);
      x.lineTo(4 + bw - 6, by);
      x.lineTo(4 + bw, by + bh * 0.4);
      x.lineTo(4 + bw - 3, by + bh);
      x.lineTo(6, by + bh);
      x.lineTo(2, by + bh * 0.6);
      x.closePath();
      x.fill();
      x.save();
      x.clip();
      for (let i = 0; i < 22; i++) {
        const gy2 = by + r() * bh;
        x.strokeStyle = `rgba(${r() < 0.5 ? '20,14,8' : '176,150,110'},${0.12 + r() * 0.2})`;
        x.lineWidth = 1;
        x.beginPath();
        x.moveTo(4, gy2);
        x.bezierCurveTo(bw * 0.3, gy2 + (r() - 0.5) * 6, bw * 0.6, gy2 + (r() - 0.5) * 6, bw + 4, gy2 + (r() - 0.5) * 4);
        x.stroke();
      } // the grain
      for (const k of [0.12, 0.5, 0.88]) {
        x.fillStyle = '#0e0a06';
        ell(x, 4 + bw * k, by + bh * 0.5, 5, 5.5);
        x.fill();
        x.fillStyle = 'rgba(110,56,26,0.5)';
        x.fillRect(4 + bw * k - 3, by + bh * 0.5, 6, bh * 0.5);
      } // old bolt holes, rust below them
      x.fillStyle = 'rgba(10,8,6,0.5)';
      x.fillRect(4, by + bh * 0.82, bw, bh * 0.2);
      growth(x, r, [4, by, bw, bh * 0.5], () => 0.8, 8);
      x.restore();
      x.strokeStyle = 'rgba(8,6,4,0.6)';
      x.lineWidth = 1.4;
      for (let i = 0; i < 4; i++) {
        const cx2 = 4 + bw - 4 - r() * 20;
        x.beginPath();
        x.moveTo(4 + bw, by + bh * (0.2 + i * 0.2));
        x.lineTo(cx2, by + bh * (0.2 + i * 0.2) + (r() - 0.5) * 4);
        x.stroke();
      }
    } // checks in the sawn end
    if (kind === 'log') {
      x.translate(mx, fy - P * 0.18);
      x.rotate(-0.06);
      const bw = P * 0.46,
        bh = P * 0.3;
      x.fillStyle = '#d6cdb2';
      x.fillRect(-bw / 2 + 3, -bh / 2 + 3, bw - 4, bh - 2);
      x.fillStyle = 'rgba(60,50,36,0.5)';
      for (let i = 0; i < 6; i++) x.fillRect(-bw / 2 + 3, bh / 2 - 2 - i * 1.6, bw - 4, 0.7); /* the pages' edges */
      const g = x.createLinearGradient(0, -bh / 2, 0, bh / 2);
      g.addColorStop(0, '#3e3a30');
      g.addColorStop(1, '#1e1c16');
      x.fillStyle = g;
      x.beginPath();
      x.roundRect(-bw / 2, -bh / 2, bw, bh - 9, 3);
      x.fill();
      x.fillStyle = '#5a3a26';
      x.fillRect(-bw / 2, -bh / 2, bw * 0.16, bh - 9);
      x.fillStyle = '#5a3a26';
      x.beginPath();
      x.moveTo(bw / 2, -bh / 2);
      x.lineTo(bw / 2 - 14, -bh / 2);
      x.lineTo(bw / 2, -bh / 2 + 14);
      x.closePath();
      x.fill(); /* cloth board, a leather spine and corner */
      for (let i = 0; i < 40; i++) {
        x.fillStyle = `rgba(${r() < 0.5 ? '120,112,90' : '8,8,6'},${0.1 + r() * 0.16})`;
        blot(x, r, (r() - 0.5) * bw, (r() - 0.5) * (bh - 12) - 4, 1 + r() * 2.6, 3);
      }
      x.fillStyle = 'rgba(206,196,160,0.5)';
      x.fillRect(-bw * 0.16, -bh * 0.3, bw * 0.44, bh * 0.22);
      x.fillStyle = 'rgba(30,26,20,0.6)';
      x.fillRect(-bw * 0.12, -bh * 0.23, bw * 0.3, 1.4);
      x.fillRect(-bw * 0.12, -bh * 0.17, bw * 0.2, 1.4); /* a paper label, written on */
      x.strokeStyle = '#8a7a56';
      x.lineWidth = 2.4;
      x.beginPath();
      x.moveTo(bw * 0.3, -bh / 2);
      x.lineTo(bw * 0.3, bh / 2 - 9);
      x.stroke();
    } /* the strap that keeps it shut */
    if (kind === 'boots') {
      for (const [bx, a] of [
        [P * 0.24, -0.08],
        [P * 0.6, 0.06]
      ]) {
        x.save();
        x.translate(bx, fy);
        x.rotate(a);
        const g = x.createLinearGradient(-P * 0.1, 0, P * 0.14, 0);
        g.addColorStop(0, '#3a3a30');
        g.addColorStop(0.5, '#24241e');
        g.addColorStop(1, '#0c0c0a');
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(-P * 0.1, -P * 0.46);
        x.lineTo(P * 0.08, -P * 0.47);
        x.quadraticCurveTo(P * 0.07, -P * 0.2, P * 0.1, -P * 0.14);
        x.quadraticCurveTo(P * 0.27, -P * 0.13, P * 0.27, -P * 0.03);
        x.lineTo(-P * 0.11, -P * 0.03);
        x.quadraticCurveTo(-P * 0.12, -P * 0.2, -P * 0.1, -P * 0.46);
        x.closePath();
        x.fill();
        x.fillStyle = '#0a0a08';
        x.fillRect(-P * 0.12, -P * 0.035, P * 0.4, P * 0.035);
        x.fillStyle = '#4c4a3c';
        x.fillRect(-P * 0.105, -P * 0.47, P * 0.19, P * 0.035);
        x.fillStyle = 'rgba(206,204,184,0.2)';
        x.beginPath();
        x.ellipse(-P * 0.05, -P * 0.28, 2.6, P * 0.15, 0.04, 0, TAU);
        x.fill();
        x.strokeStyle = 'rgba(0,0,0,0.4)';
        x.lineWidth = 1.2;
        for (const cy of [-0.19, -0.16]) {
          x.beginPath();
          x.moveTo(-P * 0.1, cy * P);
          x.quadraticCurveTo(0, cy * P + 3, P * 0.09, cy * P - 2);
          x.stroke();
        } /* creased at the ankle */
        for (let i = 0; i < 9; i++) {
          x.fillStyle = `rgba(150,140,112,${0.1 + r() * 0.16})`;
          blot(x, r, -P * 0.08 + r() * P * 0.3, -P * 0.1 + r() * P * 0.06, 1 + r() * 3, 3);
        }
        x.restore();
      }
    } /* dried mud on the foot */
    if (kind === 'spanner') {
      x.translate(mx, fy - P * 0.08);
      x.rotate(-0.2);
      const L = P * 0.4;
      x.fillStyle = '#16181a';
      x.beginPath();
      x.roundRect(-L / 2 - 1, -P * 0.03, L + 2, P * 0.06, 3);
      x.fill();
      const g = x.createLinearGradient(0, -P * 0.03, 0, P * 0.03);
      g.addColorStop(0, '#c8ccc0');
      g.addColorStop(0.5, '#8a8e86');
      g.addColorStop(1, '#3c4040');
      x.fillStyle = g;
      x.beginPath();
      x.roundRect(-L / 2, -P * 0.022, L, P * 0.044, 2);
      x.fill();
      for (const s of [-1, 1]) {
        x.fillStyle = '#16181a';
        ell(x, (s * L) / 2, 0, P * 0.062, P * 0.068);
        x.fill();
        x.fillStyle = g;
        ell(x, (s * L) / 2, 0, P * 0.052, P * 0.058);
        x.fill();
        x.globalCompositeOperation = 'destination-out';
        x.beginPath();
        x.moveTo(s * (L / 2 + P * 0.07), -P * 0.022);
        x.lineTo(s * (L / 2 - P * 0.006), -P * 0.022);
        x.lineTo(s * (L / 2 - P * 0.006), P * 0.022);
        x.lineTo(s * (L / 2 + P * 0.07), P * 0.022);
        x.closePath();
        x.fill();
        x.globalCompositeOperation = 'source-over';
      }
      for (let i = 0; i < 10; i++) {
        x.fillStyle = `rgba(104,52,24,${0.2 + r() * 0.3})`;
        blot(x, r, (r() - 0.5) * L, (r() - 0.5) * 6, 1 + r() * 2, 3);
      }
    }
    if (kind === 'float') {
      const cy = P * 0.3,
        R0 = P * 0.24,
        g = x.createRadialGradient(mx - R0 * 0.3, cy - R0 * 0.4, 2, mx, cy, R0 * 1.1);
      g.addColorStop(0, '#a8644a');
      g.addColorStop(0.55, '#7a3c28');
      g.addColorStop(1, '#2c140c');
      x.fillStyle = g;
      ell(x, mx, cy, R0, R0 * 1.04);
      x.fill();
      x.save();
      x.clip();
      for (let i = 0; i < 40; i++) {
        x.fillStyle = `rgba(${r() < 0.5 ? '206,190,160' : '20,10,6'},${0.1 + r() * 0.2})`;
        blot(x, r, mx + (r() - 0.5) * R0 * 2, cy + (r() - 0.5) * R0 * 2, 1 + r() * 4, 4);
      }
      x.fillStyle = 'rgba(206,200,176,0.5)';
      x.fillRect(mx - R0, cy - 5, R0 * 2, 9);
      growth(x, r, [mx - R0, cy + R0 * 0.3, R0 * 2, R0 * 0.7], () => 0.9, 6);
      x.restore(); /* a worn float, its band of paint, weed under */
      x.fillStyle = '#2a241a';
      x.fillRect(mx - 4, cy - R0 - 8, 8, 10);
      x.strokeStyle = '#8a7c5a';
      x.lineWidth = 3;
      ell(x, mx, cy - R0 - 12, 6, 7);
      x.stroke();
      x.beginPath();
      x.moveTo(mx, cy + R0);
      x.lineTo(mx, fy);
      x.stroke();
      x.strokeStyle = 'rgba(20,16,10,0.5)';
      x.lineWidth = 1;
      for (let yy = cy + R0; yy < fy; yy += 5) {
        x.beginPath();
        x.moveTo(mx - 1.5, yy);
        x.lineTo(mx + 1.5, yy + 3);
        x.stroke();
      }
    }
    if (kind === 'helm') {
      x.translate(mx - P * 0.06, fy - P * 0.4);
      x.rotate(0.46); // the copper helmet: on its side, the faceplate open and dark, verdigris where copper has gone, barnacles in colonies
      const R0 = P * 0.36,
        g = x.createRadialGradient(-R0 * 0.3, -R0 * 0.4, 2, 0, 0, R0 * 1.1);
      g.addColorStop(0, '#8a6a44');
      g.addColorStop(0.5, '#5e4630');
      g.addColorStop(1, '#22180f');
      x.fillStyle = g;
      ell(x, 0, 0, R0, R0 * 0.96);
      x.fill();
      x.beginPath();
      x.moveTo(-R0 * 0.94, R0 * 0.66);
      x.lineTo(R0 * 0.94, R0 * 0.66);
      x.lineTo(R0 * 1.12, R0 * 1.1);
      x.lineTo(-R0 * 1.12, R0 * 1.1);
      x.closePath();
      const g2 = x.createLinearGradient(0, R0 * 0.66, 0, R0 * 1.1);
      g2.addColorStop(0, '#6a5034');
      g2.addColorStop(1, '#241a10');
      x.fillStyle = g2;
      x.fill();
      for (let i = 0; i < 7; i++) bolt(x, r, -R0 * 0.9 + i * R0 * 0.3, R0 * 0.9, 2.4, 0);
      x.save();
      ell(x, 0, 0, R0, R0 * 0.96);
      x.clip();
      for (let i = 0; i < 26; i++) {
        x.fillStyle = `rgba(${(70 + r() * 30) | 0},${(118 + r() * 30) | 0},${(96 + r() * 20) | 0},${0.2 + r() * 0.3})`;
        blot(x, r, (r() - 0.5) * R0 * 2, (r() - 0.2) * R0 * 1.4, 3 + r() * 9, 6);
      }
      growth(x, r, [-R0, -R0, R0 * 2, R0 * 0.9], () => 0.9, 9);
      x.restore();
      x.fillStyle = '#3a2c1c';
      ell(x, R0 * 0.2, -R0 * 0.02, R0 * 0.56, R0 * 0.56);
      x.fill();
      x.fillStyle = '#060808';
      ell(x, R0 * 0.2, -R0 * 0.02, R0 * 0.44, R0 * 0.44);
      x.fill();
      x.strokeStyle = '#8a7048';
      x.lineWidth = 3;
      ell(x, R0 * 0.2, -R0 * 0.02, R0 * 0.5, R0 * 0.5);
      x.stroke();
      for (let q = 0; q < 8; q++) bolt(x, r, R0 * 0.2 + Math.cos(q * 0.785) * R0 * 0.5, -R0 * 0.02 + Math.sin(q * 0.785) * R0 * 0.5, 2, 0);
      x.fillStyle = '#3a2c1c';
      ell(x, -R0 * 0.74, -R0 * 0.1, R0 * 0.16, R0 * 0.26);
      x.fill();
      x.fillStyle = '#060808';
      ell(x, -R0 * 0.76, -R0 * 0.1, R0 * 0.09, R0 * 0.18);
      x.fill(); // a side port
      x.fillStyle = '#4a3a26';
      x.fillRect(-R0 * 0.12, -R0 * 1.12, R0 * 0.24, R0 * 0.2);
      x.fillStyle = 'rgba(226,200,150,0.24)';
      x.beginPath();
      x.ellipse(-R0 * 0.36, -R0 * 0.52, R0 * 0.3, R0 * 0.1, -0.7, 0, TAU);
      x.fill();
    }
  });
}

// ---- (8.2.2) something to stand on, on a wall: round the Station the ground is a cliff (10-30 m down for a metre
// sideways), so nothing with legs can stand on it. steel: a bracket shelf, a grating on two angle arms, each with a
// strut back to the rock and a bolted wall plate. rock: a ledge jutting from the face, bedded strata, a little silt
// lying on its top, dark under. Both are painted with the rock to the right (the root at the right edge) and the open
// water to the left; the top the thing stands on is SHELF.top down the picture. 110 px a metre.
export const SHELF = { w: 2.6, h: 2.4, top: 0.5, root: 2.3 };
export function shelfArt(kind) {
  const S = SHELF,
    P = ART_PPM;
  return once('shelf' + kind, S.w * P, S.h * P, (x) => {
    const r = rng(kind === 'rock' ? 59 : 233),
      T = tubeOf(x),
      ty = S.top * P,
      rx = S.root * P;
    if (kind === 'steel') {
      const x0 = P * 0.5;
      T(x0 + P * 0.1, ty + P * 0.1, rx + 6, ty + P * 1.5, P * 0.075, '#0a0e0e', '#3c4642'); // the strut back to the rock
      x.fillStyle = '#2a3230';
      x.beginPath();
      x.roundRect(rx - P * 0.06, ty - P * 0.24, P * 0.14, P * 0.6, 3);
      x.fill();
      x.beginPath();
      x.roundRect(rx - P * 0.06, ty + P * 1.3, P * 0.14, P * 0.4, 3);
      x.fill();
      for (const by of [-0.16, 0.26, 1.4, 1.6]) bolt(x, r, rx + 1, ty + by * P, 2.2, 0.8);
      beam(x, r, x0, ty, rx - x0 + 4, P * 0.1, '#6a746c', '#1a2020'); // the arm
      x.fillStyle = '#10161a';
      x.fillRect(x0, ty - P * 0.035, rx - x0, P * 0.045);
      x.fillStyle = 'rgba(190,198,184,0.4)';
      for (let gx = x0 + 2; gx < rx; gx += P * 0.06) x.fillRect(gx, ty - P * 0.035, 1.6, P * 0.04); // the grating, seen edge-on: its bars' ends
      x.fillStyle = '#4a544e';
      x.fillRect(x0 - 2, ty - P * 0.1, 5, P * 0.2); // the toe lip
      x.save();
      x.beginPath();
      x.rect(x0, ty - 6, rx - x0, P * 0.24);
      x.clip();
      rustOn(x, r, x0, ty - 4, rx - x0, P * 0.16, 60);
      x.restore();
      x.save();
      x.beginPath();
      x.rect(x0, ty + P * 0.06, rx - x0, P * 0.16);
      x.clip();
      growth(x, r, [x0, ty + P * 0.08, rx - x0, P * 0.08], () => 0.8, 7);
      x.restore();
      return;
    }
    // rock: the ledge as beds of stone, each a slab with its own broken end, thinner towards the tip
    const tip = P * 0.25;
    const out = () => {
      x.beginPath();
      x.moveTo(S.w * P, ty - P * 0.3);
      x.lineTo(rx, ty - P * 0.1);
      x.lineTo(rx - P * 0.5, ty + 2);
      x.lineTo(tip + P * 0.5, ty + 5);
      x.lineTo(tip, ty + P * 0.16);
      x.lineTo(tip + P * 0.12, ty + P * 0.34);
      x.lineTo(tip + P * 0.5, ty + P * 0.42);
      x.lineTo(tip + P * 0.62, ty + P * 0.62);
      x.lineTo(tip + P * 1.1, ty + P * 0.8);
      x.lineTo(tip + P * 1.3, ty + P * 1.1);
      x.lineTo(rx - P * 0.2, ty + P * 1.45);
      x.lineTo(rx + P * 0.1, ty + P * 1.9);
      x.lineTo(S.w * P, ty + P * 1.9);
      x.closePath();
    };
    out();
    const g = x.createLinearGradient(0, ty, 0, ty + P * 1.8);
    g.addColorStop(0, '#5a584c');
    g.addColorStop(0.16, '#3c3b34');
    g.addColorStop(0.6, '#1e1e1b');
    g.addColorStop(1, '#0c0c0b');
    x.fillStyle = g;
    x.fill();
    x.save();
    x.clip();
    for (let i = 0; i < 60; i++) {
      x.fillStyle = `rgba(${r() < 0.5 ? '8,8,8' : '120,114,96'},${0.05 + r() * 0.12})`;
      blot(x, r, tip + r() * (S.w * P - tip), ty + r() * P * 1.9, 3 + r() * 12, 5);
    }
    for (const [by, a] of [
      [0.36, 0.5],
      [0.66, 0.4],
      [1.0, 0.36],
      [1.34, 0.3]
    ]) {
      x.strokeStyle = `rgba(4,4,4,${a})`;
      x.lineWidth = 2.2;
      x.beginPath();
      let px = tip;
      x.moveTo(px, ty + by * P);
      while (px < S.w * P) {
        px += P * (0.1 + r() * 0.3);
        x.lineTo(px, ty + by * P + (r() - 0.5) * 5 - (px - tip) * 0.02);
      }
      x.stroke();
      x.strokeStyle = 'rgba(150,146,124,0.14)';
      x.lineWidth = 1;
      x.translate(0, 2.4);
      x.stroke();
      x.translate(0, -2.4);
    } // the bedding
    for (let i = 0; i < 7; i++) {
      const px = tip + P * 0.4 + r() * P * 1.8,
        py = ty + r() * P * 1.2;
      x.strokeStyle = 'rgba(4,4,4,0.4)';
      x.lineWidth = 1.2;
      x.beginPath();
      x.moveTo(px, py);
      x.lineTo(px + (r() - 0.5) * 8, py + P * (0.14 + r() * 0.2));
      x.stroke();
    } // joints across the beds
    {
      const g2 = x.createLinearGradient(0, ty - 4, 0, ty + P * 0.12);
      g2.addColorStop(0, 'rgba(176,170,146,0.6)');
      g2.addColorStop(1, 'rgba(176,170,146,0)');
      x.fillStyle = g2;
      x.fillRect(tip, ty - P * 0.3, S.w * P, P * 0.5);
    } // silt lying on the top
    growth(x, r, [tip, ty + P * 0.05, P * 2, P * 0.5], () => 0.7, 9);
    x.restore();
  });
}

// ---- (8.2.2) the village on the island: three shacks of salvaged board and tin, each its own, stood on short posts
// off the sand. No photograph could be fetched for these (only iNaturalist answers from here, and it holds animals), so
// they are built from how such huts are made: boards of uneven width nailed upright, each its own weathered tone, damp
// and dark at the foot and bleached under the eaves; corrugated sheet roofs seen from the eave side, sheets overlapping,
// rust running down the troughs; doors of three planks on a Z brace. Left: a net shed (a net and floats hung on its
// wall). Middle: June's (a stovepipe, a lit window, a slate door, an oar). Right: a low hut patched with tin, its roof
// held down with stones. 9.4 m by 4.6 m at 110 px a metre; the sand is VILLAGE.ground down, the middle house at cx.
export const VILLAGE = {
  w: 9.4,
  h: 5.0,
  cx: 4.7,
  ground: 4.3,
  ridge3: [7.35, 1.64]
}; /* (8.3.7) 0.7 m of post below the ground line: the huts stand on stilts driven into the sand, and the game cuts the picture off at the real sand (origins.js) */
// (10.11.1, the sheet of old-style assets) the huts and the tent are solids now, modelled and baked
// (tools/bake_village.py) to these pictures' own sizes and footprints; the paintings only stand in until they are in.
const ISLE_IM = {};
const isleBaked = (nm) => {
  if (typeof Image === 'undefined') return null;
  let im = ISLE_IM[nm];
  if (!im) {
    im = ISLE_IM[nm] = new Image();
    im.src = `assets/isle/${nm}.webp`;
  }
  return im.complete && im.naturalWidth ? im : null;
};
export function villageArt() {
  {
    const im = isleBaked('village');
    if (im)
      return once('villageBaked', VILLAGE.w * ART_PPM, VILLAGE.h * ART_PPM, (x) => {
        x.imageSmoothingQuality = 'high';
        x.drawImage(im, 0, 0, VILLAGE.w * ART_PPM, VILLAGE.h * ART_PPM);
      });
  }
  const V = VILLAGE,
    P = ART_PPM;
  return once('village', V.w * P, V.h * P, (x) => {
    const r = rng(1213),
      gy = V.ground * P,
      T = tubeOf(x);
    const wall = (bx, by, bw, bh, c) => {
      let px = bx;
      while (px < bx + bw - 1) {
        const w = Math.min(bx + bw - px, P * (0.12 + r() * 0.1)),
          d = (r() - 0.5) * 26,
          top = by + (r() < 0.2 ? r() * 5 : 0);
        x.fillStyle = `rgb(${(c[0] + d) | 0},${(c[1] + d) | 0},${(c[2] + d * 0.8) | 0})`;
        x.fillRect(px, top, w, by + bh - top);
        x.fillStyle = 'rgba(16,12,8,0.55)';
        x.fillRect(px + w - 1.2, top, 1.4, by + bh - top);
        x.fillStyle = 'rgba(236,228,204,0.1)';
        x.fillRect(px, top, 1, by + bh - top);
        for (let q = 0; q < 3; q++) {
          x.fillStyle = `rgba(20,14,8,${0.05 + r() * 0.1})`;
          x.fillRect(px + 2 + r() * (w - 4), top + r() * bh * 0.6, 1, bh * (0.2 + r() * 0.4));
        }
        if (r() < 0.25) {
          x.fillStyle = 'rgba(18,12,8,0.5)';
          ell(x, px + w * 0.5, top + bh * (0.2 + r() * 0.6), 1.6, 2.6);
          x.fill();
        } /* a knot */
        for (const ny of [0.07, 0.5, 0.93]) {
          x.fillStyle = 'rgba(14,10,8,0.7)';
          ell(x, px + w * 0.5, by + bh * ny, 1, 1);
          x.fill();
          if (r() < 0.3) {
            x.fillStyle = 'rgba(96,48,22,0.3)';
            x.fillRect(px + w * 0.5 - 0.8, by + bh * ny, 1.6, 6 + r() * 12);
          }
        }
        px += w;
      }
      const g = x.createLinearGradient(0, by, 0, by + bh);
      g.addColorStop(0, 'rgba(10,8,6,0.5)');
      g.addColorStop(0.1, 'rgba(10,8,6,0.12)');
      g.addColorStop(0.18, 'rgba(232,226,206,0.08)');
      g.addColorStop(0.7, 'rgba(20,24,14,0)');
      g.addColorStop(1, 'rgba(22,26,14,0.5)');
      x.fillStyle = g;
      x.fillRect(bx, by, bw, bh); /* the eave's shade, bleaching under it, damp and green at the foot */
      x.save();
      x.beginPath();
      x.rect(bx, by, bw, bh);
      x.clip();
      for (let i = 0; i < 9; i++) {
        x.fillStyle = `rgba(${r() < 0.5 ? '14,12,8' : '60,70,40'},${0.06 + r() * 0.1})`;
        blot(x, r, bx + r() * bw, by + bh * (0.6 + r() * 0.4), 6 + r() * 14, 6);
      }
      x.restore();
    };
    const roof = (x0, x1, ye, yr, inset, c) => {
      // corrugated sheet seen from the eave side: ridge above (shorter), the eave's wavy edge below
      const lft = (t2) => x0 + inset * (1 - t2),
        rgt = (t2) => x1 - inset * (1 - t2);
      x.beginPath();
      x.moveTo(x0 + inset, yr);
      x.lineTo(x1 - inset, yr);
      x.lineTo(x1, ye);
      for (let px = x1; px >= x0; px -= 5) x.lineTo(px, ye + Math.sin(px * 0.63) * 1.6 + 1.6);
      x.closePath();
      const g = x.createLinearGradient(0, yr, 0, ye);
      g.addColorStop(0, `rgb(${c[0] + 26},${c[1] + 26},${c[2] + 24})`);
      g.addColorStop(1, `rgb(${c[0] - 16},${c[1] - 16},${c[2] - 14})`);
      x.fillStyle = g;
      x.fill();
      x.save();
      x.clip();
      const n = Math.round((x1 - x0) / 5);
      for (let i = 0; i <= n; i++) {
        const k = i / n,
          xa = x0 + inset + (x1 - x0 - inset * 2) * k,
          xb = x0 + (x1 - x0) * k;
        x.strokeStyle = i % 2 ? 'rgba(10,10,8,0.3)' : 'rgba(236,236,220,0.16)';
        x.lineWidth = 1.4;
        x.beginPath();
        x.moveTo(xa, yr);
        x.lineTo(xb, ye + 4);
        x.stroke();
      }
      for (let i = 0; i < 26; i++) {
        const k = r(),
          t2 = 0.1 + r() * 0.9,
          px = lft(t2) + (rgt(t2) - lft(t2)) * k,
          py = yr + (ye - yr) * t2,
          L = (ye - py) * (0.4 + r() * 0.6);
        const g2 = x.createLinearGradient(0, py, 0, py + L);
        g2.addColorStop(0, `rgba(104,52,24,${0.3 + r() * 0.3})`);
        g2.addColorStop(1, 'rgba(104,52,24,0)');
        x.fillStyle = g2;
        x.fillRect(px, py, 2 + r() * 7, L);
      }
      for (let i = 0; i < 3; i++) {
        x.fillStyle = `rgba(92,46,22,${0.2 + r() * 0.2})`;
        blot(x, r, x0 + r() * (x1 - x0), yr + (ye - yr) * (0.4 + r() * 0.6), 8 + r() * 14, 7);
      }
      for (const sx of [0.34, 0.68]) {
        const xa = x0 + inset + (x1 - x0 - inset * 2) * sx,
          xb = x0 + (x1 - x0) * sx;
        x.strokeStyle = 'rgba(8,8,6,0.5)';
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(xa, yr);
        x.lineTo(xb, ye + 4);
        x.stroke();
        for (let q = 0; q < 4; q++) {
          const t2 = 0.15 + q * 0.25;
          x.fillStyle = 'rgba(20,18,14,0.8)';
          ell(x, xa + (xb - xa) * t2 + 4, yr + (ye - yr) * t2, 1.3, 1.3);
          x.fill();
        }
      } /* where sheets lap, their nails */
      x.fillStyle = 'rgba(244,244,230,0.14)';
      x.fillRect(x0, yr, x1 - x0, 3);
      x.restore();
      x.fillStyle = 'rgba(8,8,6,0.4)';
      x.fillRect(x0 + 6, ye + 3, x1 - x0 - 12, 5);
    };
    const door = (dx, dy, dw, dh, c, open = 0) => {
      x.fillStyle = '#0c0a08';
      x.fillRect(dx - 3, dy - 3, dw + 6, dh + 3);
      x.fillStyle = '#3a3226';
      x.fillRect(dx - 5, dy - 5, dw + 10, 4);
      x.fillRect(dx - 5, dy - 5, 4, dh + 5);
      x.fillRect(dx + dw + 1, dy - 5, 4, dh + 5);
      const w2 = dw * (1 - open);
      for (let i = 0; i < 3; i++) {
        const d = (r() - 0.5) * 20;
        x.fillStyle = `rgb(${(c[0] + d) | 0},${(c[1] + d) | 0},${(c[2] + d) | 0})`;
        x.fillRect(dx + (i * w2) / 3, dy, w2 / 3 - 1, dh);
      }
      x.save();
      x.beginPath();
      x.rect(dx, dy, w2, dh);
      x.clip();
      for (let i = 0; i < 30; i++) {
        x.fillStyle = `rgba(${r() < 0.6 ? '150,140,118' : '20,16,12'},${0.14 + r() * 0.2})`;
        blot(x, r, dx + r() * w2, dy + r() * dh, 1.5 + r() * 5, 4);
      }
      x.restore(); /* its paint flaked to the wood */
      x.fillStyle = 'rgba(14,12,10,0.5)';
      x.fillRect(dx, dy + dh * 0.16, w2, 5);
      x.fillRect(dx, dy + dh * 0.78, w2, 5);
      x.save();
      x.translate(dx, dy + dh * 0.78);
      x.rotate(-Math.atan2(dh * 0.62, w2));
      x.fillRect(0, 0, Math.hypot(dh * 0.62, w2), 5);
      x.restore();
      x.strokeStyle = '#b0a888';
      x.lineWidth = 1.6;
      x.beginPath();
      x.arc(dx + w2 - 7, dy + dh * 0.5, 4, 0, Math.PI);
      x.stroke();
    };
    const posts = (bx, bw, top, n) => {
      const deep = gy + P * 0.66;
      x.fillStyle = 'rgba(8,8,6,0.72)';
      x.fillRect(bx + 4, top, bw - 8, deep - top);
      for (let i = 0; i < n; i++) {
        const px = bx + 6 + (i * (bw - 22)) / (n - 1),
          g = x.createLinearGradient(px, 0, px + 12, 0);
        g.addColorStop(0, '#6e6450');
        g.addColorStop(1, '#2a241a');
        x.fillStyle = g;
        x.fillRect(px, top - 2, 11, deep - top + 2);
        x.fillStyle = 'rgba(40,50,30,0.5)';
        x.fillRect(px, gy - 8, 11, deep - gy + 8);
      }
      /* (8.3.7) the posts go on down past the ground line, damp and green where the sand will be */ x.fillStyle = '#3c3428';
      x.fillRect(bx - 4, top - 6, bw + 8, 8);
      x.fillStyle = 'rgba(232,224,200,0.2)';
      x.fillRect(bx - 4, top - 6, bw + 8, 1.5);
    };
    const steps = (sx, top, n0) => {
      const n = n0 + 2;
      for (let i = 0; i < n; i++) {
        const yy = top + ((gy - top) * (i + 0.6)) / n0;
        x.fillStyle = '#74684e';
        x.fillRect(sx - 4 - i * 5, yy, P * 0.5 + i * 10, 5);
        x.fillStyle = 'rgba(10,8,6,0.5)';
        x.fillRect(sx - 4 - i * 5, yy + 5, P * 0.5 + i * 10, 3);
      }
    };
    // --- left: the net shed
    {
      const bx = P * 0.42,
        bw = P * 2.25,
        top = gy - P * 0.34,
        by = top - P * 1.85;
      posts(bx, bw, top, 3);
      wall(bx, by, bw, P * 1.85, [122, 112, 92]);
      door(bx + P * 1.36, top - P * 1.5, P * 0.62, P * 1.5, [104, 96, 78], 0.3);
      steps(bx + P * 1.42, top, 2);
      // the net hung on the wall from two pegs, sagging, its floats along the head rope
      x.save();
      x.beginPath();
      x.moveTo(bx + P * 0.12, by + P * 0.42);
      x.quadraticCurveTo(bx + P * 0.66, by + P * 0.74, bx + P * 1.2, by + P * 0.38);
      x.lineTo(bx + P * 1.12, by + P * 1.5);
      x.quadraticCurveTo(bx + P * 0.6, by + P * 1.7, bx + P * 0.2, by + P * 1.42);
      x.closePath();
      x.fillStyle = 'rgba(40,46,34,0.3)';
      x.fill();
      x.clip();
      x.strokeStyle = 'rgba(28,30,22,0.6)';
      x.lineWidth = 1;
      for (let i = -14; i < 24; i++) {
        x.beginPath();
        x.moveTo(bx + i * 9, by + P * 0.3);
        x.lineTo(bx + i * 9 + P * 0.9, by + P * 1.8);
        x.stroke();
        x.beginPath();
        x.moveTo(bx + i * 9 + P * 0.9, by + P * 0.3);
        x.lineTo(bx + i * 9, by + P * 1.8);
        x.stroke();
      }
      x.restore();
      x.strokeStyle = '#2a2418';
      x.lineWidth = 2.4;
      x.beginPath();
      x.moveTo(bx + P * 0.12, by + P * 0.42);
      x.quadraticCurveTo(bx + P * 0.66, by + P * 0.74, bx + P * 1.2, by + P * 0.38);
      x.stroke();
      for (let i = 0; i < 5; i++) {
        const k = 0.1 + i * 0.2,
          fx = bx + P * (0.12 + 1.08 * k),
          fy = by + P * (0.42 + 0.64 * k * (1 - k) * 1.0 - 0.04 * k);
        x.fillStyle = ['#8a4a30', '#b8ae90', '#8a4a30', '#6e7a5c', '#b8ae90'][i];
        ell(x, fx, fy + 3, 6.5, 5);
        x.fill();
        x.fillStyle = 'rgba(10,8,6,0.35)';
        ell(x, fx + 1.5, fy + 4.5, 5, 3);
        x.fill();
      }
      roof(bx - P * 0.2, bx + bw + P * 0.2, by + 6, by - P * 0.62, P * 0.1, [110, 104, 92]);
    }
    // --- middle: June's
    {
      const bx = P * 3.42,
        bw = P * 2.5,
        top = gy - P * 0.42,
        bh = P * 2.05,
        by = top - bh;
      posts(bx, bw, top, 3);
      wall(bx, by, bw, bh, [132, 124, 100]);
      door(bx + P * 0.3, top - P * 1.62, P * 0.68, P * 1.62, [78, 90, 92]);
      steps(bx + P * 0.38, top, 3);
      {
        const wx = bx + P * 1.42,
          wy = by + P * 0.56,
          ww = P * 0.74,
          wh = P * 0.66;
        x.fillStyle = '#2c261c';
        x.fillRect(wx - 5, wy - 5, ww + 10, wh + 12);
        const g = x.createRadialGradient(wx + ww * 0.4, wy + wh * 0.6, 2, wx + ww * 0.5, wy + wh * 0.5, ww * 0.8);
        g.addColorStop(0, '#dcd6c6');
        g.addColorStop(0.5, '#858073');
        g.addColorStop(1, '#5a4024');
        x.fillStyle = g;
        x.fillRect(wx, wy, ww, wh);
        x.fillStyle = 'rgba(30,22,14,0.75)';
        x.beginPath();
        x.moveTo(wx + ww * 0.56, wy + wh);
        x.lineTo(wx + ww * 0.6, wy + wh * 0.5);
        x.quadraticCurveTo(wx + ww * 0.74, wy + wh * 0.3, wx + ww * 0.88, wy + wh * 0.5);
        x.lineTo(wx + ww * 0.92, wy + wh);
        x.closePath();
        x.fill(); /* a jug on the sill, against the lamp */
        x.fillStyle = '#2c261c';
        x.fillRect(wx + ww / 2 - 2, wy, 4, wh);
        x.fillRect(wx, wy + wh / 2 - 2, ww, 4);
        x.fillStyle = 'rgba(236,240,230,0.14)';
        x.beginPath();
        x.moveTo(wx, wy);
        x.lineTo(wx + ww * 0.4, wy);
        x.lineTo(wx, wy + wh * 0.7);
        x.closePath();
        x.fill();
        x.fillStyle = '#4a4030';
        x.fillRect(wx - 9, wy + wh + 5, ww + 18, 6);
        x.save();
        x.translate(wx + ww + 7, wy - 4);
        x.rotate(0.09);
        wall(0, 0, P * 0.32, wh + 8, [96, 106, 92]);
        x.fillStyle = 'rgba(14,12,8,0.5)';
        for (let i = 1; i < 6; i++) x.fillRect(2, (i * (wh + 8)) / 6, P * 0.32 - 4, 2);
        x.restore();
      } /* one shutter left, hanging a little off true */
      x.strokeStyle = '#1e1a14';
      x.lineWidth = 7;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(bx + bw - P * 0.24, top + P * 0.1);
      x.lineTo(bx + bw - P * 0.06, by + P * 0.3);
      x.stroke();
      x.strokeStyle = '#8c7c5a';
      x.lineWidth = 4.4;
      x.stroke();
      x.fillStyle = '#8c7c5a';
      x.beginPath();
      x.ellipse(bx + bw - P * 0.045, by + P * 0.12, 8, P * 0.24, 0.085, 0, TAU);
      x.fill();
      x.fillStyle = 'rgba(20,16,10,0.3)';
      x.beginPath();
      x.ellipse(bx + bw - P * 0.03, by + P * 0.12, 3, P * 0.22, 0.085, 0, TAU);
      x.fill(); /* an oar stood against the wall */
      roof(bx - P * 0.24, bx + bw + P * 0.24, by + 6, by - P * 0.86, P * 0.3, [120, 112, 98]);
      {
        const px = bx + P * 1.9,
          py = by - P * 0.5;
        T(px, py, px, py - P * 0.86, P * 0.12, '#12100c', '#4c463a', 'rgba(210,204,180,0.3)');
        x.fillStyle = '#16140f';
        x.fillRect(px - P * 0.05, py - P * 0.96, 2, P * 0.1);
        x.fillRect(px + P * 0.04, py - P * 0.96, 2, P * 0.1);
        x.fillStyle = '#3a352b';
        x.beginPath();
        x.moveTo(px - P * 0.15, py - P * 0.95);
        x.quadraticCurveTo(px, py - P * 1.05, px + P * 0.15, py - P * 0.95);
        x.lineTo(px + P * 0.15, py - P * 0.93);
        x.lineTo(px - P * 0.15, py - P * 0.93);
        x.closePath();
        x.fill();
        /* a rain cap held off the pipe on two straps */ x.fillStyle = '#3a342a';
        x.fillRect(px - P * 0.13, py - P * 0.06, P * 0.26, P * 0.1);
        x.save();
        x.beginPath();
        x.rect(px - 8, py - P * 0.86, 16, P * 0.86);
        x.clip();
        for (let i = 0; i < 12; i++) {
          x.fillStyle = `rgba(100,50,22,${0.2 + r() * 0.3})`;
          blot(x, r, px + (r() - 0.5) * 12, py - r() * P * 0.8, 1.5 + r() * 4, 4);
        }
        x.restore();
      } /* the stovepipe and its cowl */
      {
        const kx = bx + P * 1.3,
          ky = gy - P * 0.02;
        x.fillStyle = '#2e3230';
        x.beginPath();
        x.moveTo(kx - 15, ky - P * 0.3);
        x.lineTo(kx + 15, ky - P * 0.3);
        x.lineTo(kx + 12, ky);
        x.lineTo(kx - 12, ky);
        x.closePath();
        x.fill();
        x.fillStyle = 'rgba(214,214,196,0.24)';
        x.fillRect(kx - 15, ky - P * 0.3, 30, 2.5);
        x.strokeStyle = '#4a4a40';
        x.lineWidth = 2;
        x.beginPath();
        x.arc(kx, ky - P * 0.3, 14, Math.PI * 1.05, Math.PI * 1.95);
        x.stroke();
      }
    } /* a bucket by the steps */
    // --- right: the low hut, patched
    {
      const bx = P * 6.3,
        bw = P * 2.1,
        top = gy - P * 0.24,
        bh = P * 1.6,
        by = top - bh;
      posts(bx, bw, top, 3);
      wall(bx, by, bw, bh, [112, 104, 88]);
      door(bx + P * 0.2, top - P * 1.34, P * 0.6, P * 1.34, [92, 84, 66]);
      steps(bx + P * 0.26, top, 1);
      {
        const px = bx + P * 1.0,
          py = by + P * 0.34,
          pw = P * 0.92,
          ph = P * 1.0;
        x.save();
        x.translate(px, py);
        x.rotate(-0.03);
        const g = x.createLinearGradient(0, 0, 0, ph);
        g.addColorStop(0, '#8c8a7c');
        g.addColorStop(1, '#55544a');
        x.fillStyle = g;
        x.fillRect(0, 0, pw, ph);
        for (let i = 0; i < pw / 6; i++) {
          x.fillStyle = i % 2 ? 'rgba(10,10,8,0.22)' : 'rgba(240,240,224,0.12)';
          x.fillRect(i * 6, 0, 2, ph);
        }
        x.beginPath();
        x.rect(0, 0, pw, ph);
        x.clip();
        for (let i = 0; i < 14; i++) {
          const sx = r() * pw,
            sy = r() * ph * 0.7,
            L = (ph - sy) * (0.3 + r() * 0.7),
            g2 = x.createLinearGradient(0, sy, 0, sy + L);
          g2.addColorStop(0, 'rgba(104,52,24,0.5)');
          g2.addColorStop(1, 'rgba(104,52,24,0)');
          x.fillStyle = g2;
          x.fillRect(sx, sy, 2 + r() * 6, L);
        }
        for (const [qx, qy] of [
          [5, 5],
          [pw - 5, 6],
          [5, ph - 5],
          [pw - 6, ph - 5],
          [pw / 2, 5]
        ]) {
          x.fillStyle = '#16140f';
          ell(x, qx, qy, 1.8, 1.8);
          x.fill();
        }
        x.restore();
      } /* a sheet of tin nailed over a hole in the boards */
      roof(bx - P * 0.2, bx + bw + P * 0.2, by + 6, by - P * 0.5, P * 0.14, [98, 92, 84]);
      for (const [k, s] of [
        [0.2, 1],
        [0.52, 0.8],
        [0.84, 1.1]
      ]) {
        const sx = bx + bw * k,
          sy = by - P * 0.2;
        x.fillStyle = '#56544c';
        blot(x, r, sx, sy, 9 * s, 6);
        x.fillStyle = 'rgba(226,222,204,0.22)';
        blot(x, r, sx - 3, sy - 3, 4 * s, 4);
        x.fillStyle = 'rgba(8,8,6,0.4)';
        ell(x, sx + 2, sy + 7 * s, 10 * s, 2.4);
        x.fill();
      } /* stones holding the sheets down */
      {
        const cx2 = bx + bw + P * 0.34,
          cy2 = gy - P * 0.2;
        x.fillStyle = '#5c5240';
        x.fillRect(cx2 - P * 0.24, cy2 - P * 0.2, P * 0.48, P * 0.42);
        x.strokeStyle = 'rgba(14,12,8,0.6)';
        x.lineWidth = 2;
        x.strokeRect(cx2 - P * 0.24 + 2, cy2 - P * 0.2 + 2, P * 0.48 - 4, P * 0.42 - 4);
        x.beginPath();
        x.moveTo(cx2 - P * 0.24, cy2 - P * 0.2);
        x.lineTo(cx2 + P * 0.24, cy2 + P * 0.22);
        x.stroke();
        x.fillStyle = 'rgba(232,224,200,0.16)';
        x.fillRect(cx2 - P * 0.24, cy2 - P * 0.2, P * 0.48, 2);
      }
    } /* a crate */
    // the line between June's and the low hut: three things drying, each hung by two corners, folded by its own weight
    {
      const x0 = P * 5.95,
        y0 = gy - P * 2.0,
        x1 = P * 6.34,
        y1 = gy - P * 1.72;
      x.strokeStyle = '#2a2418';
      x.lineWidth = 1.4;
      x.beginPath();
      x.moveTo(x0 - P * 0.06, y0);
      x.quadraticCurveTo((x0 + x1) / 2, y1 + 9, x1 + P * 0.04, y1);
      x.stroke();
      for (const [k, c, w, h] of [
        [0.2, [176, 168, 146], 13, 30],
        [0.52, [128, 92, 76], 11, 38],
        [0.8, [150, 156, 146], 12, 24]
      ]) {
        const cx3 = x0 + (x1 - x0) * k,
          cy3 = y0 + (y1 - y0) * k + 7 * Math.sin(k * Math.PI) + 1;
        x.fillStyle = `rgb(${c})`;
        x.beginPath();
        x.moveTo(cx3 - w / 2, cy3);
        x.lineTo(cx3 + w / 2, cy3 + 1);
        x.lineTo(cx3 + w / 2 - 1.5, cy3 + h);
        x.quadraticCurveTo(cx3, cy3 + h + 3, cx3 - w / 2 + 1, cy3 + h - 2);
        x.closePath();
        x.fill();
        x.fillStyle = 'rgba(16,12,8,0.26)';
        x.fillRect(cx3 - 1, cy3 + 2, 2, h - 4);
        x.fillRect(cx3 + w / 2 - 3, cy3 + 2, 2, h - 3);
        x.fillStyle = '#2a2418';
        x.fillRect(cx3 - w / 2, cy3 - 2, 2, 5);
        x.fillRect(cx3 + w / 2 - 2, cy3 - 1, 2, 5);
      }
    }
  });
}

// ---- the Listener's tent: an A-frame of patched canvas on a ridge pole, guyed out to pegs, the door flap tied back on
// the dark inside, a tide line of damp along its foot. 3.4 m by 2.7 m at 110 px a metre; its foot at the bottom, middle at cx.
export const TENT = { w: 3.4, h: 2.7, cx: 1.6, peak: [1.55, 0.46] };
export function tentArt() {
  {
    const im = isleBaked('tent');
    if (im)
      return once('tentBaked', TENT.w * ART_PPM, TENT.h * ART_PPM, (x) => {
        x.imageSmoothingQuality = 'high';
        x.drawImage(im, 0, 0, TENT.w * ART_PPM, TENT.h * ART_PPM);
      });
  }
  const N = TENT,
    P = ART_PPM;
  return once('tent', N.w * P, N.h * P, (x) => {
    const r = rng(4409),
      gy = N.h * P - 4,
      px = N.peak[0] * P,
      py = N.peak[1] * P,
      xl = P * 0.2,
      xr = P * 2.9;
    x.strokeStyle = '#2a261c';
    x.lineWidth = 1.4;
    for (const [gx, ex] of [
      [xl + 8, 2],
      [xr - 8, N.w * P - 3]
    ]) {
      x.beginPath();
      x.moveTo((px + gx) / 2, (py + gy) / 2 - 12);
      x.lineTo(ex, gy - 2);
      x.stroke();
      x.fillStyle = '#4c4232';
      x.save();
      x.translate(ex, gy);
      x.rotate(ex < 20 ? -0.4 : 0.4);
      x.fillRect(-2, -12, 4, 13);
      x.restore();
    } // guys and pegs
    const body = () => {
      x.beginPath();
      x.moveTo(px, py);
      x.quadraticCurveTo((px + xr) / 2 + 8, (py + gy) / 2 - 4, xr, gy);
      x.lineTo(xl, gy);
      x.quadraticCurveTo((px + xl) / 2 - 3, (py + gy) / 2 + 6, px, py);
      x.closePath();
    };
    body();
    const g = x.createLinearGradient(xl, 0, xr, 0);
    g.addColorStop(0, '#93896a');
    g.addColorStop(0.44, '#7e7558');
    g.addColorStop(0.5, '#5e5742');
    g.addColorStop(1, '#4a4434');
    x.fillStyle = g;
    x.fill();
    x.save();
    x.clip();
    for (let i = 0; i < 70; i++) {
      x.fillStyle = `rgba(${r() < 0.5 ? '20,18,12' : '214,206,176'},${0.03 + r() * 0.07})`;
      blot(x, r, xl + r() * (xr - xl), py + r() * (gy - py), 5 + r() * 16, 6);
    }
    for (let i = 0; i < 7; i++) {
      const k = (i + 0.5) / 7,
        bx = xl + (xr - xl) * k;
      x.strokeStyle = 'rgba(16,14,10,0.2)';
      x.lineWidth = 1.2;
      x.beginPath();
      x.moveTo(px + (bx - px) * 0.08, py + 6);
      x.quadraticCurveTo((px + bx) / 2 + (k - 0.5) * 10, (py + gy) / 2, bx, gy);
      x.stroke();
    } // the cloth's seams, falling from the ridge
    for (const [qx, qy, qw, qh, a, c] of [
      [xl + P * 0.5, gy - P * 0.9, P * 0.34, P * 0.3, 0.2, '#6a6a52'],
      [px + P * 0.5, gy - P * 0.7, P * 0.3, P * 0.38, -0.3, '#8a7c5c'],
      [px - P * 0.1, py + P * 0.5, P * 0.22, P * 0.2, 0.1, '#5a5444']
    ]) {
      x.save();
      x.translate(qx, qy);
      x.rotate(a);
      x.fillStyle = c;
      x.fillRect(0, 0, qw, qh);
      x.setLineDash([3, 3]);
      x.strokeStyle = 'rgba(226,218,190,0.5)';
      x.lineWidth = 1;
      x.strokeRect(2, 2, qw - 4, qh - 4);
      x.setLineDash([]);
      x.restore();
    } // patches, stitched round
    {
      const g2 = x.createLinearGradient(0, gy - P * 0.3, 0, gy);
      g2.addColorStop(0, 'rgba(30,34,22,0)');
      g2.addColorStop(1, 'rgba(30,34,22,0.5)');
      x.fillStyle = g2;
      x.fillRect(xl, gy - P * 0.3, xr - xl, P * 0.3);
    }
    x.restore();
    // the way in: dark, one flap tied back in a roll
    x.fillStyle = '#0e0c0a';
    x.beginPath();
    x.moveTo(px - P * 0.06, py + P * 0.5);
    x.quadraticCurveTo(px + P * 0.34, (py + gy) / 2, px + P * 0.4, gy);
    x.lineTo(px - P * 0.44, gy);
    x.quadraticCurveTo(px - P * 0.3, (py + gy) / 2 + 10, px - P * 0.06, py + P * 0.5);
    x.closePath();
    x.fill();
    {
      const g3 = x.createRadialGradient(px - P * 0.05, gy - P * 0.34, 2, px - P * 0.05, gy - P * 0.34, P * 0.4);
      g3.addColorStop(0, 'rgba(226,170,90,0.5)');
      g3.addColorStop(1, 'rgba(226,170,90,0)');
      x.fillStyle = g3;
      x.fillRect(px - P * 0.44, gy - P * 0.8, P * 0.84, P * 0.8);
    } // a lamp low inside
    x.fillStyle = '#8a8062';
    x.beginPath();
    x.moveTo(px - P * 0.06, py + P * 0.5);
    x.quadraticCurveTo(px - P * 0.4, (py + gy) / 2 + 4, px - P * 0.52, gy);
    x.lineTo(px - P * 0.4, gy);
    x.quadraticCurveTo(px - P * 0.3, (py + gy) / 2 + 12, px - P * 0.02, py + P * 0.56);
    x.closePath();
    x.fill();
    x.strokeStyle = '#2a261c';
    x.lineWidth = 1.6;
    x.beginPath();
    x.moveTo(px - P * 0.34, gy - P * 0.6);
    x.lineTo(px - P * 0.44, gy - P * 0.56);
    x.stroke();
    // the ridge pole's end and the upright, proud of the cloth
    x.fillStyle = '#3a3226';
    x.fillRect(px - 3, py - P * 0.2, 6, P * 0.3);
    x.fillStyle = 'rgba(226,218,190,0.25)';
    x.fillRect(px - 3, py - P * 0.2, 1.6, P * 0.3);
  });
}

// ---- the old buoy (8.6.0): a steel can gone to rust and weed, no number left on it, lying over a little on a slack chain.
// 1.5 m by 2.6 m; the waterline at `wl` from its top, its middle at cx. And the stone: pale, in a net of tarred cord.
export const OLDBUOY = { w: 1.5, h: 2.6, cx: 0.75, wl: 1.25 };
export function oldBuoyArt() {
  const B = OLDBUOY,
    P = ART_PPM;
  return once('oldbuoy', B.w * P, B.h * P, (x) => {
    const r = rng(4100),
      cx = B.cx * P,
      wl = B.wl * P;
    x.strokeStyle = '#3a3e3a';
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(cx, P * 0.5);
    x.lineTo(cx + 3, P * 0.1);
    x.stroke();
    x.strokeStyle = '#5a5e56';
    x.lineWidth = 2;
    x.beginPath();
    x.arc(cx + 3, P * 0.1, 6, 0, TAU);
    x.stroke(); /* the stump of its topmark and the lifting eye */
    const can = () => {
      x.beginPath();
      x.moveTo(cx - P * 0.34, P * 0.52);
      x.quadraticCurveTo(cx, P * 0.4, cx + P * 0.34, P * 0.52);
      x.lineTo(cx + P * 0.5, wl + P * 0.7);
      x.quadraticCurveTo(cx, wl + P * 1.02, cx - P * 0.5, wl + P * 0.7);
      x.closePath();
    };
    can();
    const g = x.createLinearGradient(cx - P * 0.5, 0, cx + P * 0.5, 0);
    g.addColorStop(0, '#6e5a44');
    g.addColorStop(0.3, '#8a6e50');
    g.addColorStop(0.75, '#4e3c2c');
    g.addColorStop(1, '#2a2018');
    x.fillStyle = g;
    x.fill();
    x.save();
    x.clip();
    for (let i = 0; i < 9; i++) {
      x.fillStyle = `rgba(${r() < 0.5 ? '104,52,26' : '60,34,20'},${0.25 + r() * 0.3})`;
      blot(x, r, cx + (r() - 0.5) * P * 0.9, P * (0.5 + r() * 1.4), 10 + r() * 26, 8);
    } /* rust in big flaked areas */
    for (let i = 0; i < 90; i++) {
      x.fillStyle = `rgba(${r() < 0.6 ? '40,22,12' : '168,120,80'},${0.2 + r() * 0.4})`;
      x.fillRect(cx + (r() - 0.5) * P, P * (0.45 + r() * 1.6), 1 + r() * 2, 1 + r() * 2);
    }
    for (let i = 0; i < 5; i++) {
      x.fillStyle = `rgba(188,180,150,${0.12 + r() * 0.12})`;
      blot(x, r, cx + (r() - 0.5) * P * 0.7, P * (0.6 + r() * 0.5), 5 + r() * 10, 5);
    } /* what is left of its paint, above the water */
    {
      const gw = x.createLinearGradient(0, wl - P * 0.1, 0, wl + P * 0.9);
      gw.addColorStop(0, 'rgba(34,48,26,0)');
      gw.addColorStop(0.2, 'rgba(34,48,26,0.75)');
      gw.addColorStop(1, 'rgba(20,32,20,0.9)');
      x.fillStyle = gw;
      x.fillRect(0, wl - P * 0.1, B.w * P, P * 1.1);
    } /* the weed line and all below it */
    growth(x, r, [cx - P * 0.5, wl, P, P * 0.8], () => 1, 7);
    x.fillStyle = 'rgba(240,232,208,0.16)';
    x.fillRect(cx - P * 0.3, P * 0.5, P * 0.07, wl - P * 0.5);
    x.restore();
    for (const by of [0.86, 1.6]) {
      x.strokeStyle = 'rgba(20,14,10,0.6)';
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(cx - P * (0.4 + (by - 0.5) * 0.09), P * by);
      x.quadraticCurveTo(cx, P * (by + 0.07), cx + P * (0.4 + (by - 0.5) * 0.09), P * by);
      x.stroke();
    } /* its two bands */
    for (let i = 0; i < 7; i++) {
      const wx = cx - P * 0.42 + r() * P * 0.84,
        L = P * (0.2 + r() * 0.45);
      x.strokeStyle = `rgba(${(40 + r() * 30) | 0},${(62 + r() * 30) | 0},${34},0.8)`;
      x.lineWidth = 1.6 + r() * 2;
      x.beginPath();
      x.moveTo(wx, wl + P * 0.86);
      x.quadraticCurveTo(wx + (r() - 0.5) * 16, wl + P * 0.86 + L * 0.6, wx + (r() - 0.5) * 22, wl + P * 0.86 + L);
      x.stroke();
    } /* weed hanging off its foot */
  });
}
export function stoneArt() {
  // (8.6.1, owner's photograph: two fish ear stones on a palm) the hearstone is an ear stone, grown huge: porcelain white,
  // a long leaf tapering to a blunt point below, its upper end broken into knobs with a notch between them, small lobes
  // down one side, the other edge smooth; growth ridges fanning from its middle and one long groove down it. It hangs
  // by a turn of tarred cord round its neck, under the knobs. Painted 0.36 m by 0.46 m at 300 px a metre.
  const P = 300;
  return once('hearstone4', 0.36 * P, 0.46 * P, (x) => {
    const r = rng(4141),
      cx = 0.18 * P,
      top = 0.085 * P,
      bot = 0.445 * P,
      L = bot - top,
      w = 0.098 * P;
    const X0 = (k) => cx + w * k,
      Y0 = (k) => top + L * k;
    const body = () => {
      x.beginPath();
      x.moveTo(X0(-0.2), Y0(0.02));
      x.bezierCurveTo(X0(-0.08), Y0(-0.04), X0(0.06), Y0(-0.03), X0(0.1), Y0(0.05)); /* the first knob */
      x.bezierCurveTo(X0(0.14), Y0(0.1), X0(0.2), Y0(0.09), X0(0.24), Y0(0.02));
      x.bezierCurveTo(X0(0.36), Y0(-0.05), X0(0.56), Y0(-0.01), X0(0.56), Y0(0.07)); /* the notch, the second knob */
      x.bezierCurveTo(X0(0.56), Y0(0.11), X0(0.66), Y0(0.1), X0(0.78), Y0(0.12));
      x.bezierCurveTo(X0(0.94), Y0(0.15), X0(0.9), Y0(0.22), X0(0.8), Y0(0.23)); /* a third, lower, out to the side */
      x.bezierCurveTo(X0(0.96), Y0(0.25), X0(1.04), Y0(0.31), X0(0.92), Y0(0.35));
      x.bezierCurveTo(X0(1.06), Y0(0.4), X0(1.0), Y0(0.48), X0(0.9), Y0(0.5)); /* two lobes down the lobed side */
      x.bezierCurveTo(X0(0.94), Y0(0.62), X0(0.66), Y0(0.82), X0(0.28), Y0(0.96));
      x.bezierCurveTo(X0(0.14), Y0(1.02), X0(0.0), Y0(1.0), X0(-0.1), Y0(0.93)); /* tapering to the blunt point */
      x.bezierCurveTo(X0(-0.56), Y0(0.78), X0(-0.94), Y0(0.6), X0(-1.0), Y0(0.4));
      x.bezierCurveTo(X0(-1.04), Y0(0.24), X0(-0.84), Y0(0.1), X0(-0.56), Y0(0.07));
      x.bezierCurveTo(X0(-0.4), Y0(0.06), X0(-0.3), Y0(0.06), X0(-0.2), Y0(0.02));
      x.closePath();
    }; /* the smooth edge, up and round */
    body();
    const g = x.createLinearGradient(X0(-1), Y0(0), X0(1), Y0(0.9));
    g.addColorStop(0, '#fbf8ee');
    g.addColorStop(0.45, '#ebe6d6');
    g.addColorStop(0.8, '#c4bda8');
    g.addColorStop(1, '#8e8873');
    x.fillStyle = g;
    x.fill();
    x.save();
    x.clip();
    // growth ridges: fine curved lines fanning out from a point a third of the way down, as the rings of a shell do
    const kx = X0(-0.05),
      ky = Y0(0.36);
    for (let i = 0; i < 15; i++) {
      const a = -Math.PI + (i / 14) * Math.PI * 2 + (r() - 0.5) * 0.5,
        len = w * (0.35 + r() * 0.7),
        bend = (r() - 0.5) * 0.9;
      x.strokeStyle = i % 2 ? 'rgba(150,142,120,0.16)' : 'rgba(255,255,250,0.22)';
      x.lineWidth = 0.6 + r() * 0.4;
      /* faint and uneven: ruled, they made a leaf of it */ x.beginPath();
      x.moveTo(kx + Math.cos(a) * w * 0.16, ky + Math.sin(a) * w * 0.2);
      x.quadraticCurveTo(
        kx + Math.cos(a + bend) * len * 0.6,
        ky + Math.sin(a + bend) * len * 0.9,
        kx + Math.cos(a) * len,
        ky + Math.sin(a) * len * 1.7
      );
      x.stroke();
    }
    for (let i = 1; i < 7; i++) {
      x.strokeStyle = `rgba(132,124,102,${0.16 + i * 0.025})`;
      x.lineWidth = 0.9;
      x.beginPath();
      x.ellipse(kx, ky + L * 0.04 * i, w * 0.15 * i, L * 0.08 * i, 0.12, 0.3 + i * 0.1, Math.PI * (1.1 + (i % 2) * 0.3));
      x.stroke();
    } /* the growth rings, as a shell's */
    {
      const sg = x.createLinearGradient(X0(-0.3), 0, X0(0.25), 0);
      sg.addColorStop(0, 'rgba(120,112,92,0)');
      sg.addColorStop(0.45, 'rgba(120,112,92,0.42)');
      sg.addColorStop(0.6, 'rgba(255,255,250,0.5)');
      sg.addColorStop(1, 'rgba(255,255,250,0)');
      x.fillStyle = sg;
      x.beginPath();
      x.moveTo(X0(0.1), Y0(0.14));
      x.bezierCurveTo(X0(-0.24), Y0(0.3), X0(-0.2), Y0(0.6), X0(0.06), Y0(0.9));
      x.lineTo(X0(0.2), Y0(0.88));
      x.bezierCurveTo(X0(0.0), Y0(0.6), X0(-0.02), Y0(0.3), X0(0.26), Y0(0.14));
      x.closePath();
      x.fill();
    } /* the long groove: shaded on its near wall, lit on its far one */
    for (let i = 0; i < 22; i++) {
      x.fillStyle = `rgba(${r() < 0.5 ? '120,112,92' : '255,255,252'},${0.06 + r() * 0.1})`;
      blot(x, r, X0((r() - 0.5) * 2), Y0(r()), 2 + r() * 6, 5);
    }
    {
      const eg = x.createRadialGradient(cx, Y0(0.45), w * 0.6, cx, Y0(0.45), w * 1.5);
      eg.addColorStop(0, 'rgba(70,66,52,0)');
      eg.addColorStop(1, 'rgba(70,66,52,0.38)');
      x.fillStyle = eg;
      x.fillRect(0, 0, 0.36 * P, 0.46 * P);
    } /* it rounds away at its edges */
    x.restore();
    x.strokeStyle = 'rgba(60,56,44,0.6)';
    x.lineWidth = 1;
    body();
    x.stroke();
    x.strokeStyle = 'rgba(255,255,250,0.7)';
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(X0(-0.56), Y0(0.08));
    x.bezierCurveTo(X0(-0.98), Y0(0.14), X0(-1.0), Y0(0.34), X0(-0.96), Y0(0.44));
    x.stroke(); /* the lit edge */
    // the cord: twice round its neck under the knobs, a knot, and up to the line
    const cord = (path, wd = 1.6) => {
      x.lineCap = 'round';
      x.strokeStyle = '#231a10';
      x.lineWidth = wd + 1;
      path();
      x.stroke();
      x.strokeStyle = '#5e4a30';
      x.lineWidth = wd;
      path();
      x.stroke();
      x.setLineDash([1.6, 2.2]);
      x.strokeStyle = 'rgba(150,124,84,0.6)';
      x.lineWidth = wd * 0.45;
      path();
      x.stroke();
      x.setLineDash([]);
    };
    for (const dy of [0, 0.022])
      cord(() => {
        x.beginPath();
        x.moveTo(X0(-0.9), Y0(0.155 + dy));
        x.quadraticCurveTo(X0(0), Y0(0.2 + dy), X0(0.86), Y0(0.17 + dy));
      });
    x.fillStyle = '#2a1f13';
    ell(x, X0(0.02), Y0(0.19), 3.2, 2.8);
    x.fill();
    x.fillStyle = 'rgba(160,132,90,0.6)';
    ell(x, X0(0.0), Y0(0.185), 1.1, 0.9);
    x.fill();
    cord(() => {
      x.beginPath();
      x.moveTo(X0(0.02), Y0(0.18));
      x.quadraticCurveTo(X0(0.16), Y0(0.04), X0(0.17), Y0(-0.02));
      x.lineTo(X0(0.17), 0);
    }, 1.8);
  });
}

// ---- (8.6.1) what the Old One keeps: a hanging mass of basalt in its cave, columns of different lengths with broken
// ends, iron rings let into their tips. The things off the dead are hung from it (origins.js draws them, each on its own
// cord, so they turn a little). 10 m by 7 m at 110 px a metre; its top is the picture's top; `tips` are where cords tie on.
// (10.9.0) the hoard's columns are built and baked (tools/bake_hoard.py, assets/oldone/hoard.webp: columnar basalt from
// the rock builder, hanging, a ring at the end of the nine long ones); `tips` are where those rings are in the bake
// (its printed line, each x 0.07 on: the game hangs things 0.07 west of a tip). The painting below, flat faces filled
// with gradients, only stands in until the picture is in.
export const HOARD = {
  w: 10,
  h: 7,
  cx: 5,
  tips: [
    [1.16, 3.99],
    [2.02, 5.13],
    [3.48, 4.29],
    [4.14, 6.16],
    [5.25, 4.84],
    [6.68, 6.48],
    [7.34, 5.04],
    [8.68, 5.62],
    [9.22, 4.51]
  ]
};
let HOARD_IMG = null;
export function hoardArt() {
  const H = HOARD,
    P = ART_PPM;
  if (!HOARD_IMG && typeof Image !== 'undefined') {
    HOARD_IMG = new Image();
    HOARD_IMG.src = 'assets/oldone/hoard.webp';
  }
  if (HOARD_IMG && HOARD_IMG.complete && HOARD_IMG.naturalWidth)
    return once('hoardBaked', H.w * P, H.h * P, (x) => {
      x.drawImage(HOARD_IMG, 0, 0, H.w * P, H.h * P);
    });
  return once('hoard', H.w * P, H.h * P, (x) => {
    const r = rng(1800);
    // behind: a curtain of shorter, darker columns, so the mass has depth
    for (let i = 0; i < 16; i++) {
      const cx = (0.3 + i * 0.62 + (r() - 0.5) * 0.3) * P,
        w = P * (0.34 + r() * 0.3),
        L = P * (2.2 + r() * 2.4);
      x.fillStyle = `rgb(${(10 + r() * 6) | 0},${(13 + r() * 6) | 0},${(15 + r() * 6) | 0})`;
      x.beginPath();
      x.moveTo(cx - w, 0);
      x.lineTo(cx + w, 0);
      x.lineTo(cx + w * 0.8, L * 0.8);
      x.lineTo(cx + w * 0.2, L);
      x.lineTo(cx - w * 0.6, L * 0.9);
      x.closePath();
      x.fill();
    }
    // the columns in front, one to a tip: six-sided basalt seen from the side as two or three faces, each its own tone
    H.tips.forEach(([tx, ty], i) => {
      const cx = tx * P,
        L = ty * P,
        w = P * (0.36 + r() * 0.2),
        f1 = w * (0.3 + r() * 0.3);
      // each face breaks off at its own height, on its own slant, with a chip or two out of the edge: never a ruled end
      const face = (x0, x1, top, c) => {
        const sl = (r() - 0.5) * P * 0.3,
          yb0 = L - top - sl,
          yb1 = L - top + sl,
          g = x.createLinearGradient(x0, 0, x1, 0);
        g.addColorStop(0, `rgb(${c[0] + 8},${c[1] + 9},${c[2] + 9})`);
        g.addColorStop(1, `rgb(${c[0] - 6},${c[1] - 6},${c[2] - 6})`);
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(x0, 0);
        x.lineTo(x1, 0);
        x.lineTo(x1, yb1);
        const n = 3 + ((r() * 3) | 0);
        for (let q = n - 1; q >= 1; q--) {
          const kx = x0 + (x1 - x0) * (q / n) + (r() - 0.5) * 6;
          x.lineTo(kx, yb0 + (yb1 - yb0) * (q / n) + (r() - 0.3) * P * 0.12);
        }
        x.lineTo(x0, yb0);
        x.closePath();
        x.fill();
        x.save();
        x.clip();
        for (let q = 0; q < 14; q++) {
          x.fillStyle = `rgba(${r() < 0.5 ? '2,3,4' : '120,140,144'},${0.05 + r() * 0.09})`;
          blot(x, r, x0 + r() * (x1 - x0), r() * L, 4 + r() * 16, 6);
        }
        const sh = x.createLinearGradient(0, L - P * 1.2, 0, L);
        sh.addColorStop(0, 'rgba(150,176,180,0)');
        sh.addColorStop(1, 'rgba(150,176,180,0.2)');
        x.fillStyle = sh;
        x.fillRect(x0, L - P * 1.2, x1 - x0, P * 1.2 + 20);
        x.restore();
      };
      face(cx - w, cx - f1, P * (0.12 + r() * 0.5), [20, 26, 28]);
      face(cx - f1, cx + f1 * 0.7, P * 0.02, [36, 45, 47]);
      face(cx + f1 * 0.7, cx + w, P * (0.15 + r() * 0.6), [12, 16, 18]);
      x.strokeStyle = 'rgba(4,6,7,0.8)';
      x.lineWidth = 1.6;
      for (const ex of [cx - f1, cx + f1 * 0.7]) {
        x.beginPath();
        x.moveTo(ex, 0);
        x.lineTo(ex, L - P * 0.1);
        x.stroke();
      }
      x.strokeStyle = 'rgba(170,192,194,0.3)';
      x.lineWidth = 1.4;
      x.beginPath();
      x.moveTo(cx - f1 + 2, P * 0.6);
      x.lineTo(cx - f1 + 2, L - P * 0.35);
      x.stroke(); /* the lit arris */
      for (let q = 0; q < 5; q++) {
        const jy = L * (0.15 + r() * 0.75);
        x.strokeStyle = 'rgba(2,3,4,0.8)';
        x.lineWidth = 1.6;
        x.beginPath();
        x.moveTo(cx - w, jy);
        x.lineTo(cx - f1, jy + (r() - 0.5) * 8);
        x.lineTo(cx + f1 * 0.7, jy + (r() - 0.5) * 10);
        x.lineTo(cx + w, jy + (r() - 0.5) * 8);
        x.stroke();
      } /* the joints columns break at */
      x.save();
      x.beginPath();
      x.rect(cx - w, 0, w * 2, L);
      x.clip();
      growth(x, r, [cx - w, L * 0.3, w * 2, L * 0.7], () => 0.8, 3);
      x.restore();
      x.strokeStyle = '#3a3e3a';
      x.lineWidth = 3;
      x.beginPath();
      x.arc(cx - f1 * 0.2, L - P * 0.04, 6, 0, TAU);
      x.stroke();
      x.strokeStyle = 'rgba(160,96,50,0.5)';
      x.lineWidth = 1.2;
      x.stroke(); /* its iron ring, rusted */
    });
    {
      const g = x.createLinearGradient(0, 0, 0, P * 2.2);
      g.addColorStop(0, 'rgba(2,3,4,1)');
      g.addColorStop(1, 'rgba(2,3,4,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, H.w * P, P * 2.2);
    } /* it goes up into the dark */
  });
}

// ---- (8.9.0, owner: Kade's fleet "as boats of different makes"; his three photographs) Three more boats beside the
// Station's No. 7, each a different make, all side-on with the bow to the right, 64 px a metre, hung by (cx, cy):
//   bubble  a two-pontoon boat with an acrylic sphere between them (his yellow one, in worn ochre): long slatted
//           pontoon, the sphere in its dark cradle with two people in it, a hatch ring on top, thrusters aft
//   cyl     a white pressure cylinder with a dark dished nose and one small port, banded, slung in a tube frame with
//           its gear under it, a shrouded thruster on its flank
//   wing    a slim silver boat that flies: two bubble canopies on its back, short wings, a tail with fins and a whip aerial
export const FLEET = {
  PPM: 118,
  bubble: { w: 7.2, h: 4.64, cx: 3.6, cy: 2.9 },
  cyl: { w: 9.4, h: 3.75, cx: 4.7, cy: 1.9 },
  wing: { w: 10.4, h: 3.6, cx: 5.2, cy: 2.0 },
  research: { w: 8.2, h: 4.46, cx: 4.1, cy: 2.7 },
  explorer: { w: 9.0, h: 4.2, cx: 4.5, cy: 2.4 }
}; /* (8.9.2) sized to the owner's pictures */
export function fleetArt(kind) {
  const F = FLEET[kind],
    P = FLEET.PPM;
  const pic = subPic(kind, F, P);
  if (pic) return pic;
  if (kind !== 'bubble' && kind !== 'cyl' && kind !== 'wing') return once('fleetnone', 4, 4, () => {});
  return once('fleet' + kind, F.w * P, F.h * P, (x) => {
    const r = rng(kind.length * 311 + 5),
      T = tubeOf(x),
      ox = F.cx * P,
      oy = F.cy * P;
    const plate = (path, cols, rustN, box) => {
      path();
      const g = x.createLinearGradient(0, box[1], 0, box[1] + box[3]);
      cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c));
      x.fillStyle = g;
      x.fill();
      x.save();
      x.clip();
      rustOn(x, r, box[0], box[1], box[2], box[3], rustN);
      for (let i = 0; i < rustN / 14; i++) {
        const sx = box[0] + r() * box[2],
          sy = box[1] + r() * box[3] * 0.6,
          LL = P * (0.2 + r() * 0.6),
          g2 = x.createLinearGradient(0, sy, 0, sy + LL);
        g2.addColorStop(0, 'rgba(104,54,26,0.4)');
        g2.addColorStop(1, 'rgba(104,54,26,0)');
        x.fillStyle = g2;
        x.fillRect(sx, sy, 2 + r() * 3, LL);
      }
      x.fillStyle = 'rgba(240,240,226,0.12)';
      x.fillRect(box[0], box[1], box[2], box[3] * 0.12);
      x.fillStyle = 'rgba(6,10,10,0.3)';
      x.fillRect(box[0], box[1] + box[3] * 0.72, box[2], box[3] * 0.28);
      x.restore();
    };
    const glass = (cx, cy, rx, ry) => {
      x.fillStyle = '#0a0e0e';
      ell(x, cx, cy, rx * 1.04, ry * 1.04);
      x.fill();
      const g = x.createRadialGradient(cx - rx * 0.3, cy - ry * 0.4, 2, cx, cy, Math.max(rx, ry));
      g.addColorStop(0, 'rgba(214,228,214,0.9)');
      g.addColorStop(0.55, 'rgba(120,150,146,0.75)');
      g.addColorStop(1, 'rgba(34,50,52,0.9)');
      x.fillStyle = g;
      ell(x, cx, cy, rx, ry);
      x.fill();
    };
    const shine = (cx, cy, rx, ry) => {
      x.strokeStyle = 'rgba(240,246,236,0.55)';
      x.lineWidth = 2.4;
      x.lineCap = 'round';
      x.beginPath();
      x.ellipse(cx, cy, rx * 0.8, ry * 0.8, 0, Math.PI * 1.1, Math.PI * 1.45);
      x.stroke();
      x.strokeStyle = 'rgba(240,246,236,0.2)';
      x.lineWidth = 1.4;
      x.beginPath();
      x.ellipse(cx, cy, rx * 0.6, ry * 0.6, 0, Math.PI * 0.1, Math.PI * 0.4);
      x.stroke();
    };
    const head = (cx, cy, s, f = 1) => {
      x.fillStyle = 'rgba(16,18,18,0.82)';
      x.beginPath();
      x.moveTo(cx - s * 0.75, cy + s * 2.4);
      x.quadraticCurveTo(cx - s * 0.8, cy + s * 1.0, cx - s * 0.2, cy + s * 0.85);
      x.lineTo(cx + s * 0.25, cy + s * 0.85);
      x.quadraticCurveTo(cx + s * 0.8, cy + s * 1.1, cx + s * 0.7, cy + s * 2.4);
      x.closePath();
      x.fill();
      ell(x, cx + f * s * 0.05, cy + s * 0.3, s * 0.42, s * 0.52);
      x.fill();
      x.beginPath();
      x.moveTo(cx + f * s * 0.4, cy + s * 0.2);
      x.lineTo(cx + f * s * 0.58, cy + s * 0.42);
      x.lineTo(cx + f * s * 0.36, cy + s * 0.5);
      x.fill();
    }; /* somebody aboard, dark against the glass: shoulders, a head, a nose */
    const thruster = (cx, cy, s) => {
      x.fillStyle = '#141a1a';
      x.beginPath();
      x.roundRect(cx - s, cy - s * 0.62, s * 2, s * 1.24, s * 0.3);
      x.fill();
      x.fillStyle = 'rgba(200,208,196,0.22)';
      x.fillRect(cx - s, cy - s * 0.62, s * 2, s * 0.16);
      x.fillStyle = '#05080a';
      ell(x, cx - s * 0.96, cy, s * 0.2, s * 0.5);
      x.fill();
      x.strokeStyle = '#56605a';
      x.lineWidth = 1.6;
      ell(x, cx + s * 0.98, cy, s * 0.14, s * 0.58);
      x.stroke();
    };
    if (kind === 'bubble') {
      const R = 1.12 * P,
        sx = ox + P * 0.5,
        sy = oy - P * 0.72;
      T(ox - 2.2 * P, oy + 1.2 * P, ox + 2.3 * P, oy + 1.2 * P, P * 0.1);
      for (const k of [-1.6, 0.2, 1.8]) T(ox + k * P, oy + 0.7 * P, ox + k * P, oy + 1.2 * P, P * 0.07); /* the skid */
      thruster(ox - 2.9 * P, oy - 0.2 * P, P * 0.34);
      thruster(ox - 2.6 * P, oy - 1.0 * P, P * 0.26);
      T(ox - 2.6 * P, oy - 0.2 * P, ox - 1.8 * P, oy - 0.2 * P, P * 0.08);
      // the far pontoon, darker, a little above and behind
      plate(
        () => {
          x.beginPath();
          x.roundRect(ox - 2.5 * P, oy - 0.55 * P, 5.3 * P, 0.8 * P, P * 0.3);
        },
        ['#6e5a2e', '#4c3e20', '#201a0e'],
        60,
        [ox - 2.5 * P, oy - 0.55 * P, 5.3 * P, 0.8 * P]
      );
      // the sphere in its cradle
      x.fillStyle = '#12181a';
      x.beginPath();
      x.moveTo(sx - R * 1.1, sy + R * 0.2);
      x.quadraticCurveTo(sx, sy + R * 1.5, sx + R * 1.1, sy + R * 0.2);
      x.lineTo(sx + R * 0.9, sy + R * 1.1);
      x.lineTo(sx - R * 0.9, sy + R * 1.1);
      x.closePath();
      x.fill();
      glass(sx, sy, R, R);
      head(sx - R * 0.34, sy - R * 0.2, R * 0.3);
      head(sx + R * 0.26, sy - R * 0.1, R * 0.3);
      x.fillStyle = 'rgba(20,26,26,0.7)';
      x.fillRect(sx - R * 0.8, sy + R * 0.42, R * 1.6, R * 0.14);
      shine(sx, sy, R, R);
      x.strokeStyle = '#1a2020';
      x.lineWidth = P * 0.1;
      x.beginPath();
      x.arc(sx, sy, R * 1.02, Math.PI * 0.12, Math.PI * 0.88);
      x.stroke();
      x.strokeStyle = '#6a746c';
      x.lineWidth = 2;
      x.beginPath();
      x.arc(sx, sy, R * 1.06, Math.PI * 0.14, Math.PI * 0.86);
      x.stroke(); /* the cradle's band under it */
      x.fillStyle = '#161c1c';
      x.beginPath();
      x.roundRect(sx - R * 0.42, sy - R * 1.14, R * 0.84, R * 0.22, 4);
      x.fill();
      x.fillStyle = '#c8c0a0';
      x.fillRect(sx - R * 0.36, sy - R * 1.1, R * 0.72, 3);
      T(sx - R * 0.2, sy - R * 1.14, sx - R * 0.2, sy - R * 1.5, P * 0.04); /* the hatch ring on top, a stub mast */
      // the near pontoon: long, round-ended, slatted along its top half, worn ochre
      plate(
        () => {
          x.beginPath();
          x.roundRect(ox - 2.8 * P, oy - 0.12 * P, 5.7 * P, 0.98 * P, P * 0.36);
        },
        ['#b4954e', '#8f7336', '#5a4720', '#2a2010'],
        150,
        [ox - 2.8 * P, oy - 0.12 * P, 5.7 * P, 0.98 * P]
      );
      for (let i = 0; i < 20; i++) {
        const vx = ox - 2.3 * P + i * P * 0.235;
        x.fillStyle = 'rgba(14,12,8,0.7)';
        x.beginPath();
        x.roundRect(vx, oy + P * 0.02, P * 0.1, P * 0.34, 2);
        x.fill();
        x.fillStyle = 'rgba(244,226,170,0.2)';
        x.fillRect(vx + P * 0.1, oy + P * 0.02, 1.4, P * 0.34);
      } /* the vent slats */
      for (const bxp of [-2.2, 2.3]) {
        x.fillStyle = '#dcd6c0';
        ell(x, ox + bxp * P, oy + 0.56 * P, P * 0.09, P * 0.09);
        x.fill();
        x.fillStyle = '#2a2a24';
        ell(x, ox + bxp * P, oy + 0.56 * P, P * 0.04, P * 0.04);
        x.fill();
      }
      for (const [lx, ly] of [
        [sx + R * 0.9, sy - R * 0.9],
        [sx + R * 1.1, sy + R * 0.7]
      ]) {
        x.fillStyle = '#1a2020';
        x.beginPath();
        x.roundRect(lx - P * 0.16, ly - P * 0.09, P * 0.3, P * 0.18, 4);
        x.fill();
        x.fillStyle = '#eef0e0';
        ell(x, lx + P * 0.14, ly, P * 0.04, P * 0.08);
        x.fill();
      }
    } else if (kind === 'cyl') {
      const L = 3.3 * P,
        Hh = 1.02 * P;
      // the frame it is slung in, and what hangs under it
      T(ox - L * 0.8, oy + Hh + P * 0.7, ox + L * 0.9, oy + Hh + P * 0.7, P * 0.1);
      for (const k of [-0.7, -0.1, 0.5, 0.86]) T(ox + L * k, oy + Hh * 0.7, ox + L * k, oy + Hh + P * 0.7, P * 0.08);
      T(ox + L * 0.5, oy + Hh + P * 0.7, ox + L * 0.86, oy + Hh * 0.9, P * 0.07);
      x.fillStyle = '#1c2222';
      x.beginPath();
      x.roundRect(ox - L * 0.4, oy + Hh + P * 0.12, L * 0.5, P * 0.4, 6);
      x.fill();
      x.fillStyle = '#2c3432';
      x.beginPath();
      x.roundRect(ox + L * 0.16, oy + Hh + P * 0.2, L * 0.24, P * 0.34, 4);
      x.fill();
      x.fillStyle = 'rgba(210,214,200,0.2)';
      x.fillRect(ox - L * 0.4, oy + Hh + P * 0.12, L * 0.5, 3);
      // the tail cone and its thruster
      x.fillStyle = '#20282a';
      x.beginPath();
      x.moveTo(ox - L, oy - Hh * 0.8);
      x.lineTo(ox - L - P * 0.7, oy - Hh * 0.3);
      x.lineTo(ox - L - P * 0.7, oy + Hh * 0.3);
      x.lineTo(ox - L, oy + Hh * 0.8);
      x.closePath();
      x.fill();
      thruster(ox - L - P * 0.95, oy, P * 0.3);
      // the cylinder: bone white, banded
      plate(
        () => {
          x.beginPath();
          x.roundRect(ox - L, oy - Hh, L * 1.72, Hh * 2, P * 0.16);
        },
        ['#d8d4c4', '#b6b2a2', '#7c7a6e', '#34342e'],
        170,
        [ox - L, oy - Hh, L * 1.72, Hh * 2]
      );
      for (const k of [-0.86, -0.3, 0.26, 0.66]) {
        x.fillStyle = '#2a3030';
        x.fillRect(ox + L * k, oy - Hh - 2, P * 0.13, Hh * 2 + 4);
        x.fillStyle = 'rgba(220,224,210,0.3)';
        x.fillRect(ox + L * k, oy - Hh - 2, P * 0.13, 3);
        for (let q = 0; q < 5; q++) bolt(x, r, ox + L * k + P * 0.065, oy - Hh * 0.8 + q * Hh * 0.4, 1.5, 0.3);
      }
      // the dished nose: dark metal, one small port
      plate(
        () => {
          x.beginPath();
          x.moveTo(ox + L * 0.72, oy - Hh * 1.02);
          x.bezierCurveTo(ox + L * 1.08, oy - Hh, ox + L * 1.2, oy - Hh * 0.5, ox + L * 1.2, oy);
          x.bezierCurveTo(ox + L * 1.2, oy + Hh * 0.5, ox + L * 1.08, oy + Hh, ox + L * 0.72, oy + Hh * 1.02);
          x.closePath();
        },
        ['#6a726c', '#444c48', '#20282a', '#0a0e0e'],
        40,
        [ox + L * 0.72, oy - Hh * 1.02, L * 0.5, Hh * 2.04]
      );
      x.strokeStyle = '#0a0e0e';
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(ox + L * 0.72, oy - Hh);
      x.lineTo(ox + L * 0.72, oy + Hh);
      x.stroke();
      for (let q = 0; q < 9; q++) bolt(x, r, ox + L * 0.76, oy - Hh * 0.88 + q * Hh * 0.22, 1.6, 0.2);
      glass(ox + L * 1.08, oy - P * 0.05, P * 0.2, P * 0.3);
      shine(ox + L * 1.08, oy - P * 0.05, P * 0.2, P * 0.3);
      x.strokeStyle = '#7a847c';
      x.lineWidth = 2.4;
      ell(x, ox + L * 1.08, oy - P * 0.05, P * 0.24, P * 0.34);
      x.stroke();
      // on its back: a fairing, a camera on a post, the whip
      plate(
        () => {
          x.beginPath();
          x.moveTo(ox - L * 0.5, oy - Hh + 2);
          x.lineTo(ox - L * 0.4, oy - Hh - P * 0.3);
          x.lineTo(ox + L * 0.2, oy - Hh - P * 0.3);
          x.lineTo(ox + L * 0.3, oy - Hh + 2);
          x.closePath();
        },
        ['#c8c4b4', '#8a887a', '#4a4a42'],
        20,
        [ox - L * 0.5, oy - Hh - P * 0.3, L * 0.8, P * 0.34]
      );
      T(ox + L * 0.44, oy - Hh, ox + L * 0.44, oy - Hh - P * 0.4, P * 0.05);
      x.fillStyle = '#141a1a';
      x.beginPath();
      x.roundRect(ox + L * 0.38, oy - Hh - P * 0.62, P * 0.36, P * 0.24, 4);
      x.fill();
      x.strokeStyle = '#1a2020';
      x.lineWidth = 1.6;
      x.beginPath();
      x.moveTo(ox - L * 0.6, oy - Hh);
      x.quadraticCurveTo(ox - L * 0.75, oy - Hh - P * 0.7, ox - L * 0.9, oy - Hh - P * 0.95);
      x.stroke();
      thruster(ox - L * 0.1, oy + Hh * 0.3, P * 0.36);
      T(ox - L * 0.1, oy + Hh * 0.3, ox - L * 0.1, oy + Hh * 0.02, P * 0.07);
    } else {
      const L = 4.6 * P,
        Hh = 0.6 * P;
      // the tail: two fins, the whip aerial, a small screw
      plate(
        () => {
          x.beginPath();
          x.moveTo(ox - L * 0.82, oy - Hh * 0.6);
          x.lineTo(ox - L * 1.04, oy - Hh * 2.5);
          x.lineTo(ox - L * 0.92, oy - Hh * 2.5);
          x.lineTo(ox - L * 0.62, oy - Hh * 0.7);
          x.closePath();
        },
        ['#aab2ae', '#6e7672', '#3a4240'],
        14,
        [ox - L * 1.04, oy - Hh * 2.5, L * 0.42, Hh * 1.9]
      );
      plate(
        () => {
          x.beginPath();
          x.moveTo(ox - L * 0.82, oy + Hh * 0.5);
          x.lineTo(ox - L * 1.0, oy + Hh * 1.7);
          x.lineTo(ox - L * 0.9, oy + Hh * 1.7);
          x.lineTo(ox - L * 0.66, oy + Hh * 0.6);
          x.closePath();
        },
        ['#7a827e', '#4a524e', '#20282a'],
        10,
        [ox - L * 1.0, oy + Hh * 0.5, L * 0.34, Hh * 1.2]
      );
      x.strokeStyle = '#1a2020';
      x.lineWidth = 1.6;
      x.beginPath();
      x.moveTo(ox - L * 0.74, oy - Hh);
      x.quadraticCurveTo(ox - L * 0.6, oy - Hh * 3.4, ox - L * 0.3, oy - Hh * 4.4);
      x.stroke();
      x.fillStyle = '#b04030';
      ell(x, ox - L * 0.98, oy - Hh * 2.55, 3, 3);
      x.fill();
      x.fillStyle = '#6a5a34';
      for (const s of [-1, 1]) {
        x.beginPath();
        x.ellipse(ox - L * 1.06, oy + s * Hh * 0.4, P * 0.06, Hh * 0.42, s * 0.3, 0, TAU);
        x.fill();
      }
      // the fuselage: slim, tapered aft, a blunt rounded nose
      plate(
        () => {
          x.beginPath();
          x.moveTo(ox - L * 1.04, oy);
          x.bezierCurveTo(ox - L * 0.8, oy - Hh * 0.9, ox - L * 0.3, oy - Hh, ox + L * 0.5, oy - Hh);
          x.bezierCurveTo(ox + L * 0.9, oy - Hh, ox + L, oy - Hh * 0.5, ox + L, oy + Hh * 0.05);
          x.bezierCurveTo(ox + L, oy + Hh * 0.6, ox + L * 0.9, oy + Hh, ox + L * 0.5, oy + Hh);
          x.bezierCurveTo(ox - L * 0.3, oy + Hh, ox - L * 0.8, oy + Hh * 0.7, ox - L * 1.04, oy);
          x.closePath();
        },
        ['#c4ccc6', '#98a09a', '#5a625e', '#1c2222'],
        120,
        [ox - L * 1.04, oy - Hh, L * 2.04, Hh * 2]
      );
      for (const k of [-0.6, -0.2, 0.3, 0.7]) {
        x.strokeStyle = 'rgba(8,12,12,0.45)';
        x.lineWidth = 1.4;
        x.beginPath();
        x.moveTo(ox + L * k, oy - Hh * 0.96);
        x.quadraticCurveTo(ox + L * k + 4, oy, ox + L * k, oy + Hh * 0.96);
        x.stroke();
      }
      x.strokeStyle = 'rgba(8,12,12,0.5)';
      x.lineWidth = 1.4;
      x.beginPath();
      x.moveTo(ox + L * 0.78, oy - Hh * 0.8);
      x.quadraticCurveTo(ox + L * 0.84, oy, ox + L * 0.78, oy + Hh * 0.82);
      x.stroke(); /* the nose cap's seam */
      // the wing, seen edge-on along the flank: a long thin slab, its tip turned down, a lamp at the tip
      plate(
        () => {
          x.beginPath();
          x.moveTo(ox - L * 0.34, oy + Hh * 0.1);
          x.lineTo(ox + L * 0.16, oy + Hh * 0.04);
          x.lineTo(ox + L * 0.1, oy + Hh * 0.42);
          x.lineTo(ox - L * 0.52, oy + Hh * 0.56);
          x.closePath();
        },
        ['#b6beb8', '#7a827e', '#30383a'],
        26,
        [ox - L * 0.52, oy + Hh * 0.04, L * 0.68, Hh * 0.52]
      );
      x.fillStyle = '#b04030';
      x.fillRect(ox - L * 0.52, oy + Hh * 0.42, P * 0.16, P * 0.07);
      // two canopies on its back, a head in each, and the gear between them
      for (const [k, rr] of [
        [-0.06, 0.52],
        [0.3, 0.58]
      ]) {
        const cx = ox + L * k,
          cy = oy - Hh * 0.92,
          Rr = rr * P;
        x.save();
        x.beginPath();
        x.rect(cx - Rr * 1.2, cy - Rr * 1.3, Rr * 2.4, Rr * 1.36);
        x.clip();
        glass(cx, cy, Rr, Rr);
        head(cx + Rr * 0.05, cy - Rr * 0.62, Rr * 0.34);
        shine(cx, cy, Rr, Rr);
        x.restore();
        x.fillStyle = '#1a2020';
        x.beginPath();
        x.roundRect(cx - Rr * 1.1, cy - 1, Rr * 2.2, P * 0.1, 3);
        x.fill();
        x.fillStyle = 'rgba(214,220,208,0.3)';
        x.fillRect(cx - Rr * 1.1, cy - 1, Rr * 2.2, 2);
      }
      x.fillStyle = '#20282a';
      x.beginPath();
      x.roundRect(ox + L * 0.09, oy - Hh - P * 0.22, L * 0.1, P * 0.24, 3);
      x.fill();
      // the nose: an instrument pod and its lamps
      x.fillStyle = '#141a1a';
      x.beginPath();
      x.roundRect(ox + L * 0.58, oy - Hh - P * 0.3, P * 0.7, P * 0.34, 5);
      x.fill();
      ell(x, ox + L * 0.58 + P * 0.36, oy - Hh - P * 0.02, P * 0.24, P * 0.2);
      x.fill();
      x.fillStyle = '#eef0e0';
      ell(x, ox + L * 0.58 + P * 0.66, oy - Hh - P * 0.14, P * 0.04, P * 0.08);
      x.fill();
      T(ox - L * 0.3, oy + Hh, ox + L * 0.4, oy + Hh, P * 0.05);
    }
  });
}
