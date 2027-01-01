// (5.15.6) The buttons' pictures painted as objects, not symbols: each part a solid lit from the top left (a lighter
// face, a darker turn, a dark rim where it meets the coin), worn (specks, chips, scuffs), a sharp highlight where
// metal or wet rubber catches the light. Drawn on the coin's box of +/-50 units, as coins.js's own art is.
const TAU = Math.PI * 2;
const rnd = (seed) => {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
};
const hex = (c) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(c);
  if (m) {
    const n = parseInt(m[1], 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  const r = /rgba?\(([^)]+)\)/.exec(c || '');
  return r
    ? r[1]
        .split(',')
        .slice(0, 3)
        .map((v) => +v)
    : [60, 60, 56];
};
// (9.18.1, owner: "borrow the games own animals for shoal and siphon") the game's own animals, baked once from its
// renderer by tools/bake_skill_animals.cjs: the deep anglerfish, a silver schooling fish, the Humboldt and the colossal
// squid. A coin drawn before they load is drawn again when they do (artGen in the coins' cache key).
const SKI = {};
let ART_GEN = 0,
  ART_WAIT = false;
if (typeof Image !== 'undefined')
  for (const n of ['angler', 'school', 'squid', 'colossal']) {
    const im = new Image();
    im.onload = () => {
      ART_GEN++;
    };
    im.src = `assets/ui/skill/${n}.png`;
    SKI[n] = im;
  }
const ski = (n) => {
  const im = SKI[n];
  if (im && im.complete && im.naturalWidth) return im;
  ART_WAIT = true;
  return null;
};
export const artGen = () => ART_GEN;
export const artWaiting = () => {
  const w = ART_WAIT;
  ART_WAIT = false;
  return w;
};
// one of them laid at (px, py), length l, turned by a, flipped if fl, dimmed by k (0 bright .. 1 dark, for depth)
function animal(x, n, px, py, l, a = 0, fl = false, k = 0, al = 1) {
  const im = ski(n);
  if (!im) return;
  const h = (l * im.naturalHeight) / im.naturalWidth;
  x.save();
  x.translate(px, py);
  x.rotate(a);
  if (fl) x.scale(-1, 1);
  x.globalAlpha = al;
  x.drawImage(im, -l / 2, -h / 2, l, h);
  if (k > 0) {
    x.globalCompositeOperation = 'source-atop';
    x.globalAlpha = al * k;
    x.fillStyle = '#0c1418';
    x.fillRect(-l / 2, -h / 2, l, h);
  }
  x.restore();
}
const mix = (c, t, k) => {
  const a = hex(c),
    b = hex(t);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
};

// a solid: its fill lit along (lx,ly)->(dx,dy), a rim of shadow inside its lower edge, specks of wear, an outline
function solid(x, path, col, o = {}) {
  const { from = [-30, -30], to = [30, 30], hi = 0.28, lo = 0.5, wear = 0, seed = 1, line = 2.2, ink = '#0a0b09' } = o;
  const g = x.createLinearGradient(from[0], from[1], to[0], to[1]);
  g.addColorStop(0, mix(col, '#fff4e0', hi));
  g.addColorStop(0.45, col);
  g.addColorStop(1, mix(col, '#000', lo));
  x.fillStyle = g;
  x.fill(path);
  x.save();
  x.clip(path);
  if (wear) {
    const r = rnd(seed);
    for (let i = 0; i < wear; i++) {
      const px = (r() - 0.5) * 100,
        py = (r() - 0.5) * 100,
        s = 0.4 + r() * 1.3;
      x.fillStyle = r() < 0.5 ? 'rgba(255,240,210,0.16)' : 'rgba(0,0,0,0.22)';
      x.beginPath();
      x.ellipse(px, py, s * 1.6, s, r() * 3, 0, TAU);
      x.fill();
    }
  }
  x.lineWidth = 5;
  x.strokeStyle = 'rgba(0,0,0,0.28)';
  x.translate(1.6, 2.2);
  x.stroke(path); // the turn into shadow
  x.restore();
  if (line) {
    x.lineWidth = line;
    x.strokeStyle = ink;
    x.stroke(path);
  }
}
// a round bar (pole, finger, pipe) from a to b, width w, shaded across its width
function bar(x, ax, ay, bx, by, w, col, o = {}) {
  const dx = bx - ax,
    dy = by - ay,
    L = Math.hypot(dx, dy),
    a = Math.atan2(dy, dx);
  x.save();
  x.translate(ax, ay);
  x.rotate(a);
  const p = new Path2D();
  p.roundRect(0, -w / 2, L, w, w / 2);
  const g = x.createLinearGradient(0, -w / 2, 0, w / 2);
  g.addColorStop(0, mix(col, '#fff4e0', o.hi ?? 0.35));
  g.addColorStop(0.35, col);
  g.addColorStop(1, mix(col, '#000', 0.55));
  x.lineWidth = o.line ?? 2.2;
  x.strokeStyle = '#0a0b09';
  x.stroke(p);
  x.fillStyle = g;
  x.fill(p);
  if (o.shine !== false) {
    x.strokeStyle = 'rgba(255,250,235,0.32)';
    x.lineWidth = Math.max(0.8, w * 0.12);
    x.beginPath();
    x.moveTo(w * 0.4, -w * 0.22);
    x.lineTo(L - w * 0.4, -w * 0.22);
    x.stroke();
  }
  x.restore();
}
function bolt(x, bx, by, r, col = '#5a5e5a') {
  const g = x.createRadialGradient(bx - r * 0.4, by - r * 0.4, 0, bx, by, r);
  g.addColorStop(0, mix(col, '#fff', 0.5));
  g.addColorStop(1, mix(col, '#000', 0.45));
  x.fillStyle = g;
  x.strokeStyle = '#0a0b09';
  x.lineWidth = 1.4;
  x.beginPath();
  x.arc(bx, by, r, 0, TAU);
  x.fill();
  x.stroke();
}

export const PAINTED = {
  // a diver's glove, palm towards us and the fingers a little apart: black neoprene going grey where it is worn,
  // a pattern of grip dots on the palm, seams down the fingers, the cuff closed with a strap
  hand(x) {
    x.save();
    x.translate(2, 4);
    x.rotate(-0.08);
    const rub = '#34383a';
    // the fingers, back to front: each a tapered round bar with a seam and a knuckle crease
    const fingers = [
      [-15, -6, -22, -40, 9.5],
      [-4, -9, -6, -46, 10],
      [7, -8, 9, -44, 9.8],
      [17, -4, 22, -34, 8.6]
    ];
    for (const [ax, ay, bx, by, w] of fingers) {
      bar(x, ax, ay, bx, by, w, rub, { hi: 0.3 });
      x.strokeStyle = 'rgba(0,0,0,0.45)';
      x.lineWidth = 1;
      const mx = ax + (bx - ax) * 0.55,
        my = ay + (by - ay) * 0.55;
      x.beginPath();
      x.moveTo(mx - w * 0.4, my);
      x.lineTo(mx + w * 0.4, my + 0.6);
      x.stroke();
    }
    // the palm: a broad rounded block, the thumb's root swelling at the left
    const palm = new Path2D('M-21 -8C-22 -12 -14 -14 -4 -14C8 -14 20 -12 22 -6C25 4 22 18 14 24L-12 24C-20 18 -23 6 -21 -8Z');
    solid(x, palm, rub, { wear: 40, seed: 3, from: [-20, -14], to: [20, 24] });
    // the thumb, out to the left and across
    bar(x, -18, 10, -36, -6, 11, rub, { hi: 0.32 });
    // grip dots
    x.fillStyle = 'rgba(150,152,140,0.45)';
    for (let gy = -6; gy <= 16; gy += 5)
      for (let gx = -14 + ((gy / 5) % 2) * 2.5; gx <= 16; gx += 5) {
        x.beginPath();
        x.arc(gx, gy, 1.1, 0, TAU);
        x.fill();
      }
    // a sheen of wet rubber across the palm
    const sh = x.createLinearGradient(-20, -14, 10, 10);
    sh.addColorStop(0, 'rgba(255,255,255,0.16)');
    sh.addColorStop(0.5, 'rgba(255,255,255,0)');
    x.fillStyle = sh;
    x.fill(palm);
    // the cuff and its strap, an olive webbing band with a worn buckle
    const cuff = new Path2D();
    cuff.roundRect(-16, 22, 32, 18, 3);
    solid(x, cuff, '#24272a', { wear: 20, seed: 9, from: [0, 22], to: [0, 40] });
    const strap = new Path2D();
    strap.roundRect(-18, 27, 36, 7, 2);
    solid(x, strap, '#5c5a3e', { wear: 14, seed: 4, from: [0, 27], to: [0, 34], line: 1.6 });
    const bk = new Path2D();
    bk.roundRect(6, 25.5, 9, 10, 2);
    solid(x, bk, '#8a8270', { from: [6, 25], to: [15, 36], line: 1.4 });
    x.restore();
  },
  // the sub's manipulator: an olive-painted upper arm, chipped to bare steel, a chromed ram, a black hydraulic hose
  // looping between the joints, the wrist and two steel jaws with teeth, closing
  claw(x) {
    x.lineCap = 'round';
    x.lineJoin = 'round';
    // the hose behind
    x.strokeStyle = '#0a0b09';
    x.lineWidth = 6;
    x.beginPath();
    x.moveTo(-44, 22);
    x.bezierCurveTo(-46, -6, -18, -14, -10, 0);
    x.stroke();
    x.strokeStyle = '#1e2020';
    x.lineWidth = 3.6;
    x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.12)';
    x.lineWidth = 1;
    x.stroke();
    bar(x, -48, 40, -26, 12, 15, '#5a5e40'); // the upper arm, olive paint
    {
      const r = rnd(7);
      for (let i = 0; i < 9; i++) {
        const t = r(),
          px = -48 + 22 * t,
          py = 40 - 28 * t + (r() - 0.5) * 8;
        x.fillStyle = r() < 0.5 ? 'rgba(160,166,160,0.55)' : 'rgba(96,52,30,0.6)';
        x.beginPath();
        x.ellipse(px, py, 1.4 + r() * 1.8, 0.8 + r(), r() * 3, 0, TAU);
        x.fill();
      }
    } // chips to steel, rust
    bar(x, -42, 34, -24, 22, 5, '#b8bcbc', { hi: 0.6 }); // the ram, chrome
    bar(x, -26, 12, -4, 4, 12, '#6a6e66'); // the forearm, bare steel
    bolt(x, -26, 12, 6.5, '#6a6e62');
    // the jaws: thick, bevelled, a row of teeth along each inner edge
    for (const sg of [-1, 1]) {
      const jaw = new Path2D(sg < 0 ? 'M-4 -2C6 -20 28 -27 44 -15L39 -8C27 -16 12 -12 4 3Z' : 'M-4 6C6 22 28 28 44 17L39 10C27 18 12 14 4 1Z');
      solid(x, jaw, '#8a9090', { from: [0, sg < 0 ? -26 : 2], to: [20, sg < 0 ? 0 : 28], hi: 0.4, wear: 18, seed: sg < 0 ? 5 : 6 });
      x.fillStyle = '#d8dcd6';
      x.strokeStyle = '#0a0b09';
      x.lineWidth = 0.9;
      for (let k = 0; k < 4; k++) {
        const tx = 14 + k * 6.5,
          ty = sg < 0 ? -11 + k * 0.4 : 12 - k * 0.4;
        x.beginPath();
        x.moveTo(tx, ty);
        x.lineTo(tx + 2.4, ty + sg * 4.5);
        x.lineTo(tx + 4.6, ty);
        x.closePath();
        x.fill();
        x.stroke();
      }
    }
    bolt(x, -2, 2, 7.5, '#70746c');
  },
  // leaving the sub: the hatch above, seen from inside. A heavy ring of steel with its bolts, the lid swung up on its
  // hinge with the handwheel on it, the water's light falling in, the top rungs of the ladder going up into it
  leave(x) {
    // the light from the open hatch
    const lg = x.createRadialGradient(0, -20, 2, 0, -10, 46);
    lg.addColorStop(0, 'rgba(200,226,214,0.55)');
    lg.addColorStop(1, 'rgba(60,100,96,0)');
    x.fillStyle = lg;
    x.beginPath();
    x.moveTo(-24, -20);
    x.lineTo(24, -20);
    x.lineTo(34, 46);
    x.lineTo(-34, 46);
    x.closePath();
    x.fill();
    // the opening and the ring
    x.fillStyle = '#0e1414';
    x.beginPath();
    x.ellipse(0, -20, 26, 11, 0, 0, TAU);
    x.fill();
    const op = x.createRadialGradient(0, -24, 1, 0, -20, 22);
    op.addColorStop(0, '#cfe2d6');
    op.addColorStop(0.6, '#5a8078');
    op.addColorStop(1, 'rgba(40,64,62,0)');
    x.fillStyle = op;
    x.beginPath();
    x.ellipse(0, -21, 21, 8.5, 0, 0, TAU);
    x.fill();
    const ring = new Path2D();
    ring.ellipse(0, -20, 30, 14, 0, 0, TAU);
    ring.ellipse(0, -20, 23, 9.5, 0, 0, TAU, true);
    solid(x, ring, '#5a5e44', { from: [0, -34], to: [0, -6], wear: 22, seed: 2 });
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU;
      bolt(x, Math.cos(a) * 26.5, -20 + Math.sin(a) * 11.8, 1.6, '#7a7e66');
    }
    // the lid, swung up and back on its hinge at the left, the handwheel's spokes on its face
    x.save();
    x.translate(-22, -26);
    x.rotate(-1.05);
    const lid = new Path2D();
    lid.ellipse(0, -14, 9, 18, 0, 0, TAU);
    solid(x, lid, '#4c5038', { from: [-9, -30], to: [9, 4], wear: 16, seed: 8 });
    x.strokeStyle = '#0a0b09';
    x.lineWidth = 2.6;
    x.beginPath();
    x.ellipse(0, -14, 5, 10, 0, 0, TAU);
    x.stroke();
    x.strokeStyle = '#9a9a82';
    x.lineWidth = 1.4;
    x.stroke();
    x.strokeStyle = '#9a9a82';
    x.lineWidth = 1.2;
    for (const a of [0, 1.05, 2.1]) {
      x.beginPath();
      x.moveTo(Math.cos(a) * 5, -14 + Math.sin(a) * 10);
      x.lineTo(-Math.cos(a) * 5, -14 - Math.sin(a) * 10);
      x.stroke();
    }
    x.restore();
    // the ladder: two rails and rungs, nearer and wider towards us
    bar(x, -11, -14, -17, 48, 4.4, '#7e8274', { hi: 0.4 });
    bar(x, 11, -14, 17, 48, 4.4, '#7e8274', { hi: 0.4 });
    for (let k = 0; k < 5; k++) {
      const y = -4 + k * 11,
        w = 11.5 + k * 1.3;
      bar(x, -w, y, w, y, 3.8, '#8a8e80', { hi: 0.45, line: 1.8 });
    }
  },
  // diving in from the deck: the water's surface across the coin, Earl's legs and fins going in head first, a crown of
  // splash round where he went in, bubbles already rising in the water below
  dive(x) {
    // the water below the line, darker with depth
    const wg = x.createLinearGradient(0, 6, 0, 50);
    wg.addColorStop(0, '#3e6a72');
    wg.addColorStop(1, '#14262a');
    x.fillStyle = wg;
    x.beginPath();
    x.moveTo(-50, 8);
    for (let k = -50; k <= 50; k += 10) x.quadraticCurveTo(k + 5, 5 + (k % 20 ? 3 : -3), k + 10, 8);
    x.lineTo(50, 50);
    x.lineTo(-50, 50);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgba(214,232,226,0.65)';
    x.lineWidth = 1.6;
    x.beginPath();
    x.moveTo(-50, 8);
    for (let k = -50; k <= 50; k += 10) x.quadraticCurveTo(k + 5, 5 + (k % 20 ? 3 : -3), k + 10, 8);
    x.stroke();
    // his body under the water, faint
    x.fillStyle = 'rgba(16,24,26,0.55)';
    x.beginPath();
    x.ellipse(2, 24, 7, 14, 0.1, 0, TAU);
    x.fill();
    // the legs going in, the suit's dark neoprene, then the fins spread at the top
    bar(x, -3, 10, -8, -18, 8.5, '#2a2e30', { hi: 0.28 });
    bar(x, 5, 10, 9, -18, 8.5, '#2a2e30', { hi: 0.28 });
    for (const [bx, by, a] of [
      [-8, -18, -0.35],
      [9, -18, 0.35]
    ]) {
      x.save();
      x.translate(bx, by);
      x.rotate(a);
      const fin = new Path2D('M-4.5 2C-6 -8 -9 -22 -10 -32C-4 -35 4 -35 10 -32C9 -22 6 -8 4.5 2Z');
      solid(x, fin, '#3a3e3a', { from: [-10, -34], to: [10, 2], wear: 10, seed: a > 0 ? 3 : 4 });
      x.strokeStyle = 'rgba(0,0,0,0.4)';
      x.lineWidth = 1;
      for (const k of [-4, 0, 4]) {
        x.beginPath();
        x.moveTo(k * 0.4, -2);
        x.lineTo(k, -30);
        x.stroke();
      }
      x.restore();
    }
    // the splash crown and the ring on the water
    x.strokeStyle = 'rgba(230,240,236,0.8)';
    x.lineWidth = 1.8;
    x.beginPath();
    x.ellipse(1, 9, 20, 4.5, 0, 0, TAU);
    x.stroke();
    const r = rnd(11);
    x.fillStyle = 'rgba(232,242,238,0.9)';
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i / 8) * Math.PI,
        d = 16 + r() * 6;
      const px = 1 + Math.cos(a) * d,
        py = 7 + Math.sin(a) * d * 0.5 - r() * 7;
      x.beginPath();
      x.ellipse(px, py, 1.6, 2.6, a, 0, TAU);
      x.fill();
    }
    x.strokeStyle = 'rgba(214,232,226,0.7)';
    x.lineWidth = 1.2;
    for (const [bx, by, br] of [
      [-14, 30, 2.2],
      [-20, 40, 1.6],
      [16, 34, 2],
      [20, 44, 1.4],
      [-8, 44, 1.2]
    ]) {
      x.beginPath();
      x.arc(bx, by, br, 0, TAU);
      x.stroke();
    }
  }
};

// (5.15.6) the ability button's Sprint: a pair of fins mid-kick (one up, one down) with a wake curling off their tips,
// painted in bone and bronze; more at each tier: the rare's bare fins; the exotic's with a stitched strap and a second
// curl of wake; the legendary's in worn bronze, bubbles streaming from the wake
export function paintSprint(x, tier = 'rare') {
  const exo = tier === 'exotic' || tier === 'legendary',
    leg = tier === 'legendary',
    col = leg ? '#a07a44' : '#c8bc9c';
  // the wake: two or three curls of water peeling off behind (to the left), pale and soft
  const curl = (y0, r0, a) => {
    x.strokeStyle = `rgba(214,224,214,${a})`;
    x.lineWidth = 3.2;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(6, y0);
    x.bezierCurveTo(-14, y0 - 2, -30, y0 + 4, -40, y0 + r0);
    x.stroke();
    x.lineWidth = 1.6;
    x.beginPath();
    x.arc(-40 + Math.abs(r0) * 0.8, y0 + r0, Math.abs(r0) * 0.8, Math.PI * 0.9, Math.PI * 2.1);
    x.stroke();
  };
  curl(-14, 8, 0.75);
  curl(18, -8, 0.6);
  if (exo) curl(2, 6, 0.45);
  if (leg) {
    x.strokeStyle = 'rgba(226,234,226,0.7)';
    x.lineWidth = 1.1;
    for (const [bx, by, br] of [
      [-30, -2, 2.4],
      [-38, 8, 1.6],
      [-22, 10, 1.8],
      [-44, -12, 1.4],
      [-34, 22, 1.5]
    ]) {
      x.beginPath();
      x.arc(bx, by, br, 0, TAU);
      x.stroke();
    }
  }
  // the two fins seen from above in a scissor kick: each a dark foot pocket at the right and a broad blade fanning out
  // to the left, wider at its square tip, ribs along it and its rails catching the light; one swung up, one down
  for (const [ty, a, far] of [
    [-20, -0.36, true],
    [20, 0.3, false]
  ]) {
    x.save();
    x.translate(30, ty);
    x.rotate(a);
    x.scale(0.86, 0.86);
    if (far) x.globalAlpha = 0.88;
    const blade = new Path2D('M-14 -8C-30 -11 -48 -17 -62 -20C-65 -8 -65 8 -62 20C-48 17 -30 11 -14 8Z');
    solid(x, blade, col, { from: [-62, -20], to: [-14, 20], hi: 0.32, wear: 22, seed: far ? 5 : 6, line: 2.4 });
    x.strokeStyle = 'rgba(0,0,0,0.38)';
    x.lineWidth = 1.4;
    for (const k of [-1, 0, 1]) {
      x.beginPath();
      x.moveTo(-16, k * 4);
      x.lineTo(-60, k * 11);
      x.stroke();
    }
    x.strokeStyle = 'rgba(255,248,226,0.35)';
    x.lineWidth = 1.4;
    x.beginPath();
    x.moveTo(-16, -7);
    x.lineTo(-60, -18);
    x.stroke(); // the upper rail lit
    const pocket = new Path2D('M-16 -10C-8 -14 6 -13 12 -8C16 -4 16 4 12 8C6 13 -8 14 -16 10Z');
    solid(x, pocket, mix(col, '#000', 0.45), { from: [-16, -12], to: [14, 12], wear: 10, seed: 3, line: 2.4 });
    x.fillStyle = '#0c0d0b';
    x.beginPath();
    x.ellipse(4, 0, 6, 5.5, 0, 0, TAU);
    x.fill(); // the foot opening
    if (exo) {
      x.setLineDash([2.2, 2]);
      x.strokeStyle = 'rgba(232,220,190,0.75)';
      x.lineWidth = 1.1;
      x.beginPath();
      x.moveTo(-14, -6.5);
      x.bezierCurveTo(-6, -10, 6, -9, 10, -5);
      x.stroke();
      x.setLineDash([]);
      x.strokeStyle = '#1e1c16';
      x.lineWidth = 3.4;
      x.lineCap = 'round';
      x.beginPath();
      x.arc(14, 0, 7, -1.3, 1.3);
      x.stroke();
    } // stitched, a heel strap
    if (leg) {
      x.strokeStyle = 'rgba(232,200,130,0.55)';
      x.lineWidth = 1.6;
      x.beginPath();
      x.moveTo(-18, 8.5);
      x.lineTo(-61, 19);
      x.stroke();
    } // a bright worn edge on the bronze
    x.restore();
  }
}
// (5.15.6) the other abilities' emblems painted in bone on the coin (the coin's face carries the rarity's colour):
// the emblem's own shape, filled with a lit gradient, a dark edge under it
export function paintMask(x, mask, legendary = false, tier = null) {
  const P = TIER_PAL[tier || (legendary ? 'legendary' : 'rare')];
  const c = document.createElement('canvas');
  c.width = c.height = mask.width;
  const t = c.getContext('2d');
  t.drawImage(mask, 0, 0);
  t.globalCompositeOperation = 'source-in';
  // (9.17.2) the emblem stays carved bone; the tier's colour lies in its lit side and runs a little way in, stronger as
  // the tier rises, never a wash over the whole of it
  const g = t.createLinearGradient(0, 0, c.width, c.height),
    lit = mix(BONE, P.tint, Math.min(0.85, P.tk * 1.6)),
    body = mix(BONE, P.tint, P.tk * 0.6);
  g.addColorStop(0, mix(lit, '#ffffff', 0.22));
  g.addColorStop(0.42, body);
  g.addColorStop(1, mix(body, '#000000', 0.5));
  t.fillStyle = g;
  t.fillRect(0, 0, c.width, c.height);
  const sh = document.createElement('canvas');
  sh.width = sh.height = mask.width;
  const s = sh.getContext('2d');
  s.drawImage(mask, 0, 0);
  s.globalCompositeOperation = 'source-in';
  s.fillStyle = '#000';
  s.fillRect(0, 0, sh.width, sh.height);
  x.globalAlpha = 0.7;
  x.drawImage(sh, -46, -44, 96, 96);
  x.globalAlpha = 1;
  if (tier === 'mythical') {
    paintHeartFace(x);
    x.drawImage(mythFace(mask), -48, -48, 96, 96);
    return;
  }
  x.drawImage(c, -48, -48, 96, 96);
}
// (9.17.4, owner: mythicals "should look very intricate, like the legendary skills... keeping its current symbol... add some
// blue notes into its symbol") (9.17.5, owner: "the mythical variants look not as good as their legendary variant... It
// has to have a slightly more detailed, slightly more ornamental design") a Heart's emblem made as a jewel, its own symbol
// kept: a raised silver rail round every edge (cloisonné wire), the shape filled with blue enamel sunk a little below it,
// deep at the wire and lit to starlight where the shape is thick, a gloss on it; enclosed eyes and gaps a dark enamel with
// a pinprick; all lit from the upper left as a height field, so it is a solid, not a flat cut-out. The coin face behind
// it is engraved with a rosette (paintHeartFace), and a few pinpricks of starlight sit at its tips.
const MYTH = new Map();
function mythFace(mask) {
  if (MYTH.has(mask)) return MYTH.get(mask);
  const N = mask.width,
    u = N / 96,
    A = mask.getContext('2d').getImageData(0, 0, N, N).data,
    al = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) al[i] = A[i * 4 + 3] > 90 ? 1 : 0;
  const cham = (inside) => {
    const d = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) d[i] = (inside ? al[i] : !al[i]) ? 1e6 : 0; // chamfer distance to the other side, in px
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!d[i]) continue;
        let v = d[i];
        if (x > 0) v = Math.min(v, d[i - 1] + 1);
        if (y > 0) {
          v = Math.min(v, d[i - N] + 1);
          if (x > 0) v = Math.min(v, d[i - N - 1] + 1.414);
          if (x < N - 1) v = Math.min(v, d[i - N + 1] + 1.414);
        }
        d[i] = v;
      }
    for (let y = N - 1; y >= 0; y--)
      for (let x = N - 1; x >= 0; x--) {
        const i = y * N + x;
        if (!d[i]) continue;
        let v = d[i];
        if (x < N - 1) v = Math.min(v, d[i + 1] + 1);
        if (y < N - 1) {
          v = Math.min(v, d[i + N] + 1);
          if (x < N - 1) v = Math.min(v, d[i + N + 1] + 1.414);
          if (x > 0) v = Math.min(v, d[i + N - 1] + 1.414);
        }
        d[i] = v;
      }
    return d;
  };
  const inkOf = new Uint8Array(N * N);
  if (mask.ink) {
    const Q = mask.ink.getContext('2d').getImageData(0, 0, N, N).data,
      MK = [
        [255, 255, 255],
        [0, 0, 255],
        [0, 255, 255],
        [255, 0, 0],
        [255, 255, 0]
      ];
    for (let i = 0; i < N * N; i++) {
      if (!al[i] || Q[i * 4 + 3] < 40) continue;
      let b = 0,
        bd = 1e9;
      for (let m = 0; m < 5; m++) {
        const dd = (Q[i * 4] - MK[m][0]) ** 2 + (Q[i * 4 + 1] - MK[m][1]) ** 2 + (Q[i * 4 + 2] - MK[m][2]) ** 2;
        if (dd < bd) {
          bd = dd;
          b = m;
        }
      }
      inkOf[i] = b;
    }
  }
  // (9.17.7, owner: "if you make a wave, it shouldn't stop in the coin... continue towards the bottom curve") a sea at the
  // emblem's foot runs on to the coin's edge: level out from its two ends, and down to the inner circle below it
  {
    const cR = (N * 40.2) / 96,
      c0 = N / 2;
    let xL = N,
      xR = -1,
      yB = -1;
    const top = new Int32Array(N).fill(-1);
    for (let y = Math.floor(N * 0.55); y < N; y++)
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (inkOf[i] !== 1) continue;
        if (x < xL) xL = x;
        if (x > xR) xR = x;
        if (y > yB) yB = y;
        if (top[x] < 0) top[x] = y;
      }
    if (xR - xL > N * 0.25) {
      const yl = top[xL] + 1,
        yr = top[xR] + 1;
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          if ((x - c0) ** 2 + (y - c0) ** 2 > cR * cR) continue;
          const i = y * N + x;
          if (y > yB || (x <= xL && y >= yl) || (x >= xR && y >= yr)) {
            if (!al[i]) {
              al[i] = 1;
              inkOf[i] = 1;
            }
          }
        }
    }
  }
  const din = cham(true);
  // holes the body closes round (eyes, carved lines): found by a flood from outside
  const out = new Uint8Array(N * N),
    st = [];
  for (let i = 0; i < N; i++) st.push(i, N * N - 1 - i, i * N, i * N + N - 1);
  while (st.length) {
    const i = st.pop();
    if (out[i] || al[i]) continue;
    out[i] = 1;
    const x = i % N,
      y = (i / N) | 0;
    if (x > 0) st.push(i - 1);
    if (x < N - 1) st.push(i + 1);
    if (y > 0) st.push(i - N);
    if (y < N - 1) st.push(i + N);
  }
  // (9.17.5) a domed silver relief: the height rises from every edge and rounds off over the thick parts; a groove of
  // blue enamel sunk just inside the edge, and the enclosed eyes enamelled; fine pitting so the metal is worn, not new
  const G0 = 1.6 * u,
    G1 = 3.0 * u,
    CAP = 7 * u,
    H = new Float32Array(N * N),
    kind = new Uint8Array(N * N); // 1 metal, 2 groove, 3 eye
  let sd = 11;
  const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const pit = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) pit[i] = rn();
  for (let i = 0; i < N * N; i++) {
    if (al[i]) {
      const d = din[i],
        h = Math.sin((Math.min(1, d / CAP) * Math.PI) / 2);
      kind[i] = 1;
      H[i] = h + (pit[i] - 0.5) * 0.04;
      if (d > G0 && d < G1 && din[i] > 0) {
        const m = Math.sin(((d - G0) / (G1 - G0)) * Math.PI);
        H[i] -= 0.22 * m;
        if (m > 0.35) kind[i] = 2;
      }
    } else if (!out[i]) {
      kind[i] = 3;
      H[i] = 0.1;
    }
  }
  // (9.17.6, owner: "mythic should have a bit of color") the emblem's inked parts: each body pixel's enamel (0 silver,
  // 1 sea blue, 2 starlight, 3 red, 4 lamp), read from the ink pass by the nearest marker colour; an enamelled part keeps
  // a fine silver rim at the emblem's edge and carries no groove
  if (mask.ink)
    for (let i = 0; i < N * N; i++)
      if (inkOf[i] && kind[i] === 2) {
        kind[i] = 1;
        H[i] = Math.sin((Math.min(1, din[i] / CAP) * Math.PI) / 2);
      }
  {
    const B = new Float32Array(H);
    for (let y = 1; y < N - 1; y++)
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (kind[i]) H[i] = (B[i] * 4 + B[i - 1] + B[i + 1] + B[i - N] + B[i + N]) / 8;
      }
  }
  const dout = cham(false),
    din2 = () => 0,
    eyeLit = (i) => Math.min(0.55, (dout[i] / (6 * u)) * 0.55); // an enamelled eye is a glassy bowl: dark at its rim, lit toward its middle
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const t = c.getContext('2d'),
    I = t.createImageData(N, N),
    D = I.data;
  const L = [-0.55, -0.62, 0.56],
    Ln = Math.hypot(...L),
    lx = L[0] / Ln,
    ly = L[1] / Ln,
    lz = L[2] / Ln,
    hz = 2.6 * u;
  const ramp = (k, stops) => {
    k = Math.max(0, Math.min(1, k)) * (stops.length - 1);
    const a = Math.floor(k),
      f = k - a,
      p = stops[a],
      q = stops[Math.min(stops.length - 1, a + 1)];
    return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f];
  };
  const INKR = [
    null,
    [
      [12, 26, 38],
      [32, 64, 88],
      [66, 112, 142],
      [168, 200, 216]
    ] /* (9.17.7, owner: "a bit too blue") the legendary wave's muted sea blue */,
    [
      [34, 66, 116],
      [92, 144, 212],
      [170, 208, 250],
      [236, 246, 255]
    ],
    [
      [34, 4, 6],
      [92, 14, 16],
      [150, 34, 30],
      [214, 100, 84]
    ],
    [
      [74, 64, 46],
      [164, 146, 108],
      [226, 214, 176],
      [255, 249, 230]
    ]
  ];
  const METAL = [
      [56, 55, 54],
      [126, 126, 122],
      [188, 188, 182],
      [226, 226, 218],
      [250, 250, 244]
    ],
    ENAMEL = [
      [14, 28, 66],
      [38, 74, 150],
      [92, 140, 214],
      [190, 218, 255]
    ];
  for (let y = 1; y < N - 1; y++)
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x,
        k = kind[i];
      if (!k) continue;
      const gx = (H[i + 1] - H[i - 1]) / 2,
        gy = (H[i + N] - H[i - N]) / 2,
        nx = -gx * hz,
        ny = -gy * hz,
        nl = Math.hypot(nx, ny, 1),
        dot = (nx * lx + ny * ly + lz) / nl;
      const rz = (2 * dot) / nl - lz,
        spec = Math.pow(Math.max(0, rz), 14);
      let col;
      if (k === 1 && inkOf[i] && din[i] >= 1.1 * u) {
        col = ramp(0.12 + dot * 0.72 + (pit[i] - 0.5) * 0.04, INKR[inkOf[i]]);
        col = col.map((v) => v + spec * 70);
      } else if (k === 1) {
        col = ramp(0.08 + dot * 0.74 + (pit[i] - 0.5) * 0.08 - (din[i] < 1.5 * u ? 0.12 : 0), METAL);
        col = col.map((v) => v + spec * 42);
      } else if (k === 2) {
        col = ramp(0.35 + (dot - 0.55) * 0.9, ENAMEL);
        col = col.map((v) => v + spec * 90);
      } else {
        const ex = x - N / 2,
          ey = y - N / 2;
        void ex;
        void ey;
        col = ramp(0.22 + Math.max(0, 0.5 - din2(i)) * 0 + (pit[i] - 0.5) * 0.08 + eyeLit(i), ENAMEL);
      }
      D[i * 4] = Math.min(255, col[0]);
      D[i * 4 + 1] = Math.min(255, col[1]);
      D[i * 4 + 2] = Math.min(255, col[2]);
      D[i * 4 + 3] = 255;
    }
  t.putImageData(I, 0, 0);
  // a thin dark line where enamel meets wire, and the outer edge, so each cell reads as set in its wire
  // pinpricks: a sharp four-pointed glint at the emblem's farthest tips, and in the middle of each enclosed eye
  const cx0 = N / 2,
    cy0 = N / 2,
    tips = [];
  for (let s = 0; s < 7; s++) {
    let best = -1,
      bi = -1;
    for (let i = 0; i < N * N; i++)
      if (al[i]) {
        const x = (i % N) - cx0,
          y = ((i / N) | 0) - cy0,
          a = (Math.atan2(y, x) + Math.PI) / (2 * Math.PI);
        if (Math.floor(a * 7) !== s) continue;
        const r = Math.hypot(x, y);
        if (r > best) {
          best = r;
          bi = i;
        }
      }
    if (bi >= 0 && best > N * 0.18) tips.push([bi % N, (bi / N) | 0]);
  }
  const glint = (px, py, r, a) => {
    t.save();
    t.translate(px, py);
    t.globalAlpha = a;
    t.fillStyle = '#f4faff';
    t.beginPath();
    for (let k = 0; k < 8; k++) {
      const ang = (k * Math.PI) / 4 - Math.PI / 2,
        rr = k % 2 ? r * 0.16 : k % 4 ? r * 0.55 : r;
      t.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
    }
    t.closePath();
    t.fill();
    t.restore();
  };
  tips.forEach(([px, py], n) => {
    if (n % 2 === 0) glint(px, py, 3.4 * u, 0.9);
  });
  const o = document.createElement('canvas');
  o.width = o.height = N;
  const ot = o.getContext('2d');
  ot.save();
  ot.shadowColor = 'rgba(0,0,0,0.75)';
  ot.shadowBlur = 2.5 * u;
  ot.shadowOffsetX = 1.2 * u;
  ot.shadowOffsetY = 1.4 * u;
  ot.drawImage(c, 0, 0);
  ot.restore();
  ot.save();
  ot.shadowColor = 'rgba(170,206,255,0.45)';
  ot.shadowBlur = 7 * u;
  ot.drawImage(c, 0, 0);
  ot.restore();
  ot.drawImage(c, 0, 0);
  MYTH.set(mask, o);
  return o;
}
// (9.17.5) the Heart's coin face engraved behind its emblem: a guilloché rosette of fine wavy rings, and a band of small
// lozenges inside the rim, cut in starlight so faint they show only to whoever looks
export function paintHeartFace(x) {
  x.save();
  x.lineWidth = 0.45;
  for (let k = 0; k < 22; k++) {
    x.strokeStyle = `rgba(206,228,255,${0.07 + (k % 3 === 0 ? 0.05 : 0)})`;
    x.beginPath();
    for (let a = 0; a <= TAU + 0.01; a += 0.03) {
      const r = 30 + 6 * Math.sin(12 * a + (k * TAU) / 22);
      a ? x.lineTo(Math.cos(a) * r, Math.sin(a) * r) : x.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    x.stroke();
  }
  x.strokeStyle = 'rgba(206,228,255,0.22)';
  x.lineWidth = 0.6;
  for (const r of [37.6, 40.2]) {
    x.beginPath();
    x.arc(0, 0, r, 0, TAU);
    x.stroke();
  }
  x.fillStyle = 'rgba(206,228,255,0.32)';
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * TAU;
    x.save();
    x.rotate(a);
    x.beginPath();
    x.moveTo(38.9, -0.9);
    x.lineTo(39.6, 0);
    x.lineTo(38.9, 0.9);
    x.lineTo(38.2, 0);
    x.closePath();
    x.fill();
    x.restore();
  }
  x.restore();
}

// (5.15.6) the bag counter's picture: Earl's own mesh catch bag, a little sack of olive netting with something in it,
// its drawstring gathered at the neck and a webbing loop, drawn small and once per size
const bagCache = new Map();
export function drawBagIcon(ctx, cx, cy, size) {
  const key = Math.round(size);
  let c = bagCache.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = c.height = Math.ceil(size * 1.3);
    const x = c.getContext('2d');
    x.translate(c.width / 2, c.width / 2);
    x.scale(size / 100, size / 100);
    const sack = new Path2D('M-20 -22C-34 -12 -40 10 -32 28C-24 42 24 42 32 28C40 10 34 -12 20 -22Z');
    x.fillStyle = 'rgba(0,0,0,0.35)';
    x.save();
    x.translate(3, 5);
    x.fill(sack);
    x.restore();
    const g = x.createLinearGradient(-30, -20, 30, 40);
    g.addColorStop(0, '#7a7a5a');
    g.addColorStop(0.5, '#4e5038');
    g.addColorStop(1, '#262818');
    x.fillStyle = g;
    x.fill(sack);
    x.save();
    x.clip(sack);
    x.fillStyle = 'rgba(20,22,16,0.55)';
    x.beginPath();
    x.ellipse(2, 18, 22, 14, 0, 0, TAU);
    x.fill(); // the catch inside, a dark shape
    x.strokeStyle = 'rgba(206,200,170,0.55)';
    x.lineWidth = 2.2;
    for (let k = -60; k < 60; k += 10) {
      x.beginPath();
      x.moveTo(k, -30);
      x.quadraticCurveTo(k + 14, 8, k + 30, 44);
      x.stroke();
      x.beginPath();
      x.moveTo(k + 30, -30);
      x.quadraticCurveTo(k + 16, 8, k, 44);
      x.stroke();
    }
    x.restore();
    x.lineWidth = 3.6;
    x.strokeStyle = '#0c0d09';
    x.stroke(sack);
    const neck = new Path2D();
    neck.roundRect(-22, -28, 44, 10, 4);
    solid(x, neck, '#5c5a3e', { from: [0, -28], to: [0, -18], line: 3 }); // the drawstring's band
    x.strokeStyle = '#0c0d09';
    x.lineWidth = 7;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-12, -28);
    x.bezierCurveTo(-12, -46, 12, -46, 12, -28);
    x.stroke();
    x.strokeStyle = '#8a8466';
    x.lineWidth = 3.6;
    x.stroke(); // the loop
    const tog = new Path2D();
    tog.roundRect(14, -24, 9, 14, 3);
    solid(x, tog, '#9a9070', { from: [14, -24], to: [23, -10], line: 2 }); // the toggle
    bagCache.set(key, c);
    if (bagCache.size > 48) bagCache.delete(bagCache.keys().next().value); // (7.5.0) bounded: a size per layout
  }
  ctx.drawImage(c, cx - c.width / 2, cy - c.width / 2);
}

// (5.16.0) the cooldown's hourglass: two worn brass caps, glass bulbs with the sand run partly through, small and painted
export function drawHourglass(ctx, cx, cy, h) {
  ctx.save();
  ctx.translate(cx, cy);
  const w = h * 0.62;
  const glass = new Path2D();
  glass.moveTo(-w * 0.8, -h * 0.8);
  glass.bezierCurveTo(-w * 0.8, -h * 0.2, -w * 0.12, -h * 0.12, -w * 0.12, 0);
  glass.bezierCurveTo(-w * 0.12, h * 0.12, -w * 0.8, h * 0.2, -w * 0.8, h * 0.8);
  glass.lineTo(w * 0.8, h * 0.8);
  glass.bezierCurveTo(w * 0.8, h * 0.2, w * 0.12, h * 0.12, w * 0.12, 0);
  glass.bezierCurveTo(w * 0.12, -h * 0.12, w * 0.8, -h * 0.2, w * 0.8, -h * 0.8);
  glass.closePath();
  ctx.fillStyle = 'rgba(214,226,220,0.18)';
  ctx.fill(glass);
  ctx.save();
  ctx.clip(glass);
  ctx.fillStyle = '#c8a86a';
  ctx.beginPath();
  ctx.moveTo(-w, h * 0.8);
  ctx.lineTo(w, h * 0.8);
  ctx.lineTo(w, h * 0.42);
  ctx.quadraticCurveTo(0, h * 0.2, -w, h * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-w, -h * 0.35, w * 2, h * 0.3);
  ctx.fillRect(-h * 0.03, -h * 0.1, h * 0.06, h * 0.6);
  ctx.restore(); // sand below, a little left above, the thread running
  ctx.lineWidth = Math.max(1, h * 0.09);
  ctx.strokeStyle = 'rgba(236,228,206,0.85)';
  ctx.stroke(glass);
  for (const sy of [-1, 1]) {
    ctx.fillStyle = '#8a6a3a';
    ctx.beginPath();
    ctx.roundRect(-w, sy * h * 0.8 - h * 0.13, w * 2, h * 0.26, h * 0.08);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = Math.max(0.8, h * 0.06);
    ctx.stroke();
  }
  ctx.restore();
}

// (5.16.0) the Blessed mark: a small bronze sunburst, eight worn rays round a domed boss, as a fish's card shows it
let BLESS_URL = null;
export function blessedURL() {
  if (BLESS_URL) return BLESS_URL;
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const x = c.getContext('2d');
  x.translate(24, 24);
  for (let i = 0; i < 8; i++) {
    x.save();
    x.rotate((i * Math.PI) / 4);
    const long = i % 2 === 0,
      L = long ? 21 : 15;
    x.beginPath();
    x.moveTo(-3.2, -6);
    x.quadraticCurveTo(0, -L - 2, 3.2, -6);
    x.closePath();
    x.fillStyle = long ? '#b08a4e' : '#8a6a3a';
    x.fill();
    x.strokeStyle = 'rgba(20,14,6,0.8)';
    x.lineWidth = 1.4;
    x.stroke();
    x.restore();
  }
  const g = x.createRadialGradient(-2.5, -2.5, 0.5, 0, 0, 8);
  g.addColorStop(0, '#f0d8a0');
  g.addColorStop(0.55, '#b08a4e');
  g.addColorStop(1, '#5a4020');
  x.fillStyle = g;
  x.beginPath();
  x.arc(0, 0, 7.5, 0, Math.PI * 2);
  x.fill();
  x.strokeStyle = 'rgba(20,14,6,0.85)';
  x.lineWidth = 1.6;
  x.stroke();
  BLESS_URL = c.toDataURL();
  return BLESS_URL;
}

// ---------------------------------------------------------------- (5.16.0) the ability coins
// ----------------------------------------------------------------
// One painted picture per skill, on the coin's +/-50 box, and the tier told by craft as well as the face's colour: a rare
// coin plain; an exotic one with an engraved ring round its rim; a legendary one with a bronze filigree rim and its picture
// in old gilt (the HUD adds its drifting sparks). Pictures: Sprint, your fins in a scissor kick with streaks and a wake;
// Dash, a spear thrown to the right, crackling; Vigor, the net thrust out with power running up its pole; Flare, a hand
// flare burning (Lighthouse, a lighthouse); Echo, a sonar scope; Ironhull, a riveted plate and a weld closing a crack;
// Tidewarden, a wave of blue turning back the red
const BONE = '#d8ceb0';
// (9.17.2, owner: "common = grey... unique... purple... blue"; "the second tier should also have a slight color... faint";
// "the higher rarities doesnt need to have one color wash, it should also have some color", "you also downgraded the
// quality") each tier's trim in the 9.8.0 rarity colours, set before a coin is painted: the rims, the filigree and the
// metal of a picture take it; each picture keeps its own colours (the wave's red and blue, the scope's green). Unique a
// faint purple, Exotic cornflower, Legendary sky blue metal (it was old gilt), Mythical starlight (it was all ember).
export const TIER_PAL = {
  rare: { line: '#9f86b8', metal: '#d8ceb0', tint: '#9163e0', tk: 0.14 },
  exotic: { line: '#8ea6f0', metal: '#d8ceb0', tint: '#84a0ff', tk: 0.22 },
  legendary: { line: '#86c4e2', metal: '#8fc2dc', dark: '#24465a', dot: '#d4eef8', tint: '#7cc0e4', tk: 0.8 },
  mythical: { line: '#cee4ff', metal: '#c4d8f2', dark: '#2c3c58', dot: '#ffffff', tint: '#cee4ff', tk: 0.55 }
};
let PAL = TIER_PAL.legendary;
let GILT = PAL.metal;
export function setTierPal(tier) {
  PAL = TIER_PAL[tier] || TIER_PAL.rare;
  GILT = PAL.metal;
}
function arc2(x, pts, col, w) {
  x.strokeStyle = col;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
  x.stroke();
}
function zap(x, x0, y0, x1, y1, seed, col, w = 1.6, seg = 6, amp = 4) {
  // a small jagged arc of light between two points
  const r = rnd(seed),
    pts = [[x0, y0]];
  for (let i = 1; i < seg; i++) {
    const k = i / seg;
    pts.push([x0 + (x1 - x0) * k + (r() - 0.5) * amp * 2, y0 + (y1 - y0) * k + (r() - 0.5) * amp * 2]);
  }
  pts.push([x1, y1]);
  x.save();
  x.shadowColor = col;
  x.shadowBlur = 6;
  arc2(x, pts, col, w);
  x.restore();
  arc2(x, pts, 'rgba(255,250,236,0.9)', w * 0.45);
}
function tierRim(x, tier) {
  setTierPal(tier);
  if (tier === 'rare') {
    x.strokeStyle = 'rgba(145,99,224,0.6)';
    x.lineWidth = 1.4;
    x.beginPath();
    x.arc(0, 0, 41.5, 0, TAU);
    x.stroke();
  } // (9.17.2) Unique: one faint purple ring
  if (tier === 'exotic') {
    x.strokeStyle = 'rgba(142,166,240,0.62)';
    x.lineWidth = 1.6;
    x.beginPath();
    x.arc(0, 0, 47, 0, TAU);
    x.stroke();
    x.lineWidth = 0.9;
    x.beginPath();
    x.arc(0, 0, 43.5, 0, TAU);
    x.stroke();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      x.beginPath();
      x.moveTo(Math.cos(a) * 43.5, Math.sin(a) * 43.5);
      x.lineTo(Math.cos(a) * 47, Math.sin(a) * 47);
      x.stroke();
    }
  }
  if (tier === 'legendary' || tier === 'mythical') {
    const P = TIER_PAL[tier],
      n = tier === 'mythical' ? 16 : 12;
    x.lineWidth = 3;
    x.strokeStyle = P.dark;
    x.beginPath();
    x.arc(0, 0, 46, 0, TAU);
    x.stroke();
    x.lineWidth = 1.6;
    x.strokeStyle = P.line;
    x.stroke();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      x.save();
      x.rotate(a);
      x.strokeStyle = P.line;
      x.lineWidth = 1.4;
      x.beginPath();
      x.moveTo(-6, -46);
      x.quadraticCurveTo(-3, -41, 0, -43.5);
      x.quadraticCurveTo(3, -46, 6, -46);
      x.stroke();
      x.fillStyle = P.dot;
      x.beginPath();
      x.arc(0, -46, 1.6, 0, TAU);
      x.fill();
      x.restore();
    }
  }
}
const ABIL_ART = {
  // (9.17.7, owner: Mend's coins were "just a half circle and a bunch of lines", every tier) Mend painted as the thing it
  // is: a gash closed with sutures. A dark red wound across the coin, its lips raised and wet; stitches of dark blue
  // surgical thread across it, each with its knot; the curved steel suture needle (a three-eighths circle, its point
  // sharp, the thread swaged into its end) pulling the last stitch through. More stitches and a longer wound up the
  // tiers; the legendary's needle polished and the last drops of blood drawn back up into the closing seam.
  mend(x, tier) {
    const my = tier === 'mythical',
      leg = tier === 'legendary' || my,
      exo = tier === 'exotic',
      L = my ? 34 : leg ? 32 : exo ? 29 : 25,
      n = my ? 6 : leg ? 5 : exo ? 4 : 3;
    const thread = my ? '#c4d2e6' : '#2e3c6a',
      threadHi = my ? '#f4f8ff' : '#6a80b8';
    x.save();
    x.rotate(-0.3);
    x.translate(0, 9);
    // the cut: a long thin wound, its lips a little open and wet, bruised round
    const gash = new Path2D();
    gash.moveTo(-L, 0);
    gash.bezierCurveTo(-L * 0.45, -4.2, L * 0.4, -3.6, L, 0.4);
    gash.bezierCurveTo(L * 0.4, 4, -L * 0.45, 4.6, -L, 0);
    gash.closePath();
    x.save();
    x.shadowColor = 'rgba(110,16,14,0.75)';
    x.shadowBlur = 6;
    x.fillStyle = '#3a0a0a';
    x.fill(gash);
    x.restore();
    {
      const g = x.createLinearGradient(0, -4, 0, 4);
      g.addColorStop(0, '#1a0404');
      g.addColorStop(0.5, '#5a1210');
      g.addColorStop(1, '#9a2c26');
      x.fillStyle = g;
      x.fill(gash);
    }
    x.strokeStyle = '#0c0202';
    x.lineWidth = 1.2;
    x.stroke(gash);
    x.strokeStyle = 'rgba(255,196,176,0.5)';
    x.lineWidth = 0.8;
    x.beginPath();
    x.moveTo(-L * 0.6, 2.1);
    x.quadraticCurveTo(0, 3.8, L * 0.6, 2);
    x.stroke();
    if (my) {
      x.save();
      x.shadowColor = 'rgba(206,228,255,0.9)';
      x.shadowBlur = 5;
      x.strokeStyle = 'rgba(230,240,255,0.75)';
      x.lineWidth = 0.9;
      x.beginPath();
      x.moveTo(-L * 0.8, 0);
      x.bezierCurveTo(-L * 0.4, -0.8, L * 0.4, -0.4, L * 0.8, 0.3);
      x.stroke();
      x.restore();
    } // the seam closing with light
    // the stitches: thin thread across the cut, a puncture where it goes in each side, a knot with two cut tails
    const sr = rnd(n * 7 + 3),
      sx = (i) => -L * 0.66 + i * ((L * 1.32) / (n - 1)),
      last = n - 1;
    x.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const xx = sx(i) + (sr() - 0.5) * 1.2,
        tl = (sr() - 0.5) * 0.8,
        ax = xx - 2.4 + tl,
        ay = -6.5,
        bx = xx + 2.4 - tl,
        by = 6.5;
      x.fillStyle = '#2a0808';
      for (const [px, py] of [
        [ax, ay],
        [bx, by]
      ]) {
        x.beginPath();
        x.ellipse(px, py, 1, 0.8, 0, 0, TAU);
        x.fill();
      } // the punctures
      x.strokeStyle = '#05070c';
      x.lineWidth = 2.4;
      x.beginPath();
      x.moveTo(ax, ay);
      x.lineTo(bx, by);
      x.stroke();
      x.strokeStyle = thread;
      x.lineWidth = 1.4;
      x.stroke();
      x.strokeStyle = threadHi;
      x.lineWidth = 0.5;
      x.beginPath();
      x.moveTo(ax + 0.3, ay + 1);
      x.lineTo(bx - 0.8, by - 2.4);
      x.stroke();
      if (i < last) {
        x.strokeStyle = '#05070c';
        x.lineWidth = 2.2;
        x.beginPath();
        x.arc(ax, ay - 0.6, 1.1, 0, TAU);
        x.stroke();
        x.fillStyle = thread;
        x.fill(); // the knot
        x.strokeStyle = thread;
        x.lineWidth = 0.9;
        for (const t of [-1.0, -0.55]) {
          x.beginPath();
          x.moveTo(ax - 0.6, ay - 1.2);
          x.lineTo(ax - 0.6 + Math.cos(-Math.PI / 2 + t) * 3, ay - 1.2 + Math.sin(-Math.PI / 2 + t) * 3);
          x.stroke();
        }
      }
    } // two short cut tails, laid back together
    // the needle: a three-eighths circle of steel arching over the cut's far end, its point going in at the cut's
    // lip, the thread swaged into its other end and running back in a loose loop to the last stitch
    const cx0 = sx(last) + 13,
      cy0 = -9,
      R = my ? 13 : 12,
      a0 = Math.PI * 1.08,
      a1 = a0 + 2.36;
    const ex = cx0 + Math.cos(a0) * R,
      ey = cy0 + Math.sin(a0) * R;
    x.strokeStyle = '#05070c';
    x.lineWidth = 2.4;
    x.beginPath();
    x.moveTo(sx(last) - 2.4, -6.5);
    x.bezierCurveTo(sx(last) - 7, -13, ex - 7, ey - 7, ex, ey);
    x.stroke();
    x.strokeStyle = thread;
    x.lineWidth = 1.4;
    x.stroke();
    x.save();
    x.lineCap = 'butt';
    x.strokeStyle = '#05070c';
    x.lineWidth = 4.2;
    x.beginPath();
    x.arc(cx0, cy0, R, a0, a1, false);
    x.stroke();
    const sg = x.createLinearGradient(cx0 - R, cy0 - R, cx0 + R, cy0 + R);
    sg.addColorStop(0, leg ? '#f4f6f8' : '#d6d9dc');
    sg.addColorStop(0.5, leg ? '#a8b0b8' : '#8c9196');
    sg.addColorStop(1, '#4a4e54');
    x.strokeStyle = sg;
    x.lineWidth = 2.5;
    x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.75)';
    x.lineWidth = 0.7;
    x.beginPath();
    x.arc(cx0, cy0, R - 0.5, a0 + 0.3, a0 + 1.5);
    x.stroke();
    {
      const px = cx0 + Math.cos(a1) * R,
        py = cy0 + Math.sin(a1) * R,
        ta = a1 + Math.PI / 2,
        nx2 = Math.cos(a1),
        ny2 = Math.sin(a1);
      x.fillStyle = '#c8ccd0';
      x.beginPath();
      x.moveTo(px - nx2 * 1.4, py - ny2 * 1.4);
      x.lineTo(px + Math.cos(ta) * 4.6, py + Math.sin(ta) * 4.6);
      x.lineTo(px + nx2 * 1.4, py + ny2 * 1.4);
      x.closePath();
      x.fill();
      x.strokeStyle = '#05070c';
      x.lineWidth = 0.8;
      x.stroke();
      if (my) {
        x.fillStyle = '#f4faff';
        x.beginPath();
        for (let k = 0; k < 8; k++) {
          const ang = (k * Math.PI) / 4 - Math.PI / 2,
            rr = k % 2 ? 0.5 : k % 4 ? 1.7 : 3.2;
          x.lineTo(px + Math.cos(ta) * 4.6 + Math.cos(ang) * rr, py + Math.sin(ta) * 4.6 + Math.sin(ang) * rr);
        }
        x.closePath();
        x.fill();
      }
    }
    x.restore();
    // the legendary and the Heart: the last drops drawn back up into the closing seam, each with a thin sliver of its path
    if (leg)
      for (const [dx, dy, k] of [
        [-12, 13, 1],
        [4, 15, 0.85],
        [-24, 10, 0.7]
      ].concat(my ? [[16, 12, 0.75]] : [])) {
        x.strokeStyle = my ? 'rgba(206,228,255,0.6)' : 'rgba(160,40,34,0.55)';
        x.lineWidth = 0.8;
        x.beginPath();
        x.moveTo(dx, dy - 2.6 * k);
        x.lineTo(dx + 0.5, dy - 7 * k);
        x.stroke();
        const dr = new Path2D();
        dr.moveTo(dx, dy - 3.4 * k);
        dr.bezierCurveTo(dx - 2.6 * k, dy, dx - 2.2 * k, dy + 2.8 * k, dx, dy + 2.8 * k);
        dr.bezierCurveTo(dx + 2.2 * k, dy + 2.8 * k, dx + 2.6 * k, dy, dx, dy - 3.4 * k);
        solid(x, dr, '#8a1c18', { from: [dx - 3, dy - 3], to: [dx + 3, dy + 3], hi: 0.5, line: 0.9 });
      }
    x.restore();
  },
  // (7.4.19, owner) Dauntless: a heavy inverted wedge of worn steel, bevelled, the water's weight pressing on it as arrows;
  // more of them, and rings, as the tier rises; the legendary's in old gilt with a carved inner wedge
  dauntless(x, tier) {
    const leg = tier === 'legendary',
      exo = tier !== 'rare',
      col = leg ? GILT : BONE,
      r = exo ? 24 : 27,
      oy = 3;
    const wedge = (rr) => {
      x.beginPath();
      x.moveTo(-rr * 0.92, oy - rr * 0.55);
      x.lineTo(rr * 0.92, oy - rr * 0.55);
      x.lineTo(0, oy + rr * 0.95);
      x.closePath();
    };
    if (exo) {
      x.strokeStyle = 'rgba(214,226,222,0.35)';
      x.lineWidth = 1.4;
      for (const rr of leg ? [33, 38] : [34]) {
        x.setLineDash([5, 4]);
        x.beginPath();
        x.arc(0, oy, rr, 0, TAU);
        x.stroke();
      }
      x.setLineDash([]);
    }
    wedge(r + 2);
    x.fillStyle = 'rgba(0,0,0,0.45)';
    x.fill();
    wedge(r);
    const g = x.createLinearGradient(-r, oy - r, r * 0.6, oy + r);
    g.addColorStop(0, mix(col, '#fff', 0.35));
    g.addColorStop(0.45, col);
    g.addColorStop(1, mix(col, '#000', 0.5));
    x.fillStyle = g;
    x.fill();
    x.strokeStyle = 'rgba(20,16,10,0.85)';
    x.lineWidth = 2.2;
    x.stroke();
    x.strokeStyle = 'rgba(255,250,236,0.5)';
    x.lineWidth = 1.4;
    x.beginPath();
    x.moveTo(-r * 0.8, oy - r * 0.47);
    x.lineTo(r * 0.8, oy - r * 0.47);
    x.stroke(); // the lit top edge
    if (leg) {
      wedge(r * 0.45);
      x.fillStyle = mix(col, '#000', 0.45);
      x.fill();
      x.strokeStyle = mix(col, '#fff', 0.3);
      x.lineWidth = 1.2;
      x.stroke();
    }
    const arrows =
      tier === 'rare' ? [-Math.PI / 2] : leg ? Array.from({ length: 8 }, (_, i) => (i / 8) * TAU) : [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
    for (const a of arrows) {
      const R0 = r + (exo ? 6 : 4),
        cx = Math.cos(a),
        cy = Math.sin(a),
        px = (k) => cx * k,
        py = (k) => oy + cy * k;
      const fanned = tier === 'rare' ? [-10, 0, 10] : [0];
      for (const off of fanned) {
        const ox = -cy * off,
          oyy = cx * off;
        x.strokeStyle = mix(col, '#fff', 0.15);
        x.lineWidth = 2.6;
        x.beginPath();
        x.moveTo(px(R0 + 11) + ox, py(R0 + 11) + oyy);
        x.lineTo(px(R0 + 2) + ox, py(R0 + 2) + oyy);
        x.stroke();
        x.fillStyle = mix(col, '#fff', 0.15);
        x.beginPath();
        x.moveTo(px(R0) + ox, py(R0) + oyy);
        x.lineTo(px(R0 + 5) - cy * 4 + ox, py(R0 + 5) + cx * 4 + oyy);
        x.lineTo(px(R0 + 5) + cy * 4 + ox, py(R0 + 5) - cx * 4 + oyy);
        x.closePath();
        x.fill();
      }
    }
  },
  sprint(x, tier) {
    const leg = tier === 'legendary',
      exo = tier !== 'rare',
      col = leg ? GILT : BONE;
    // speed: long streaks running back from the fins, and a wake curling off their tips
    for (const [y0, l, w, a] of [
      [-22, 34, 2.2, 0.5],
      [-8, 44, 2.6, 0.6],
      [6, 38, 2.4, 0.55],
      [20, 30, 2, 0.45]
    ].concat(
      exo
        ? [
            [-30, 22, 1.6, 0.35],
            [28, 22, 1.6, 0.35]
          ]
        : []
    ))
      arc2(
        x,
        [
          [-6 - l, y0],
          [-6, y0]
        ],
        `rgba(222,232,220,${a})`,
        w
      );
    x.strokeStyle = 'rgba(214,226,214,0.6)';
    x.lineWidth = 1.6;
    x.beginPath();
    x.arc(-40, -10, 6, Math.PI * 0.5, Math.PI * 1.9);
    x.stroke();
    x.beginPath();
    x.arc(-44, 12, 5, Math.PI * 0.1, Math.PI * 1.5);
    x.stroke();
    if (exo)
      for (const [bx, by, br] of [
        [-30, -16, 2],
        [-38, 2, 1.6],
        [-26, 14, 1.8],
        [-44, -4, 1.2]
      ]) {
        x.beginPath();
        x.arc(bx, by, br, 0, TAU);
        x.stroke();
      }
    // the fins, both from one point (the ankles) at the right: one swung up, one down, blades fanning left
    for (const [a, far] of [
      [-0.42, true],
      [0.42, false]
    ]) {
      x.save();
      x.translate(32, 2);
      x.rotate(Math.PI + a);
      if (far) x.globalAlpha = 0.86;
      const blade = new Path2D('M8 -5C22 -6 36 -9 52 -11C55 -4 55 4 52 11C36 9 22 6 8 5Z');
      solid(x, blade, col, { from: [8, -16], to: [52, 16], hi: 0.3, wear: 18, seed: far ? 5 : 6, line: 2.2 });
      x.strokeStyle = 'rgba(0,0,0,0.38)';
      x.lineWidth = 1.2;
      for (const k of [-1, 1]) {
        x.beginPath();
        x.moveTo(10, k * 2.5);
        x.lineTo(50, k * 7);
        x.stroke();
      }
      const pocket = new Path2D();
      pocket.roundRect(-6, -7.5, 18, 15, 6);
      solid(x, pocket, mix(col, '#000', 0.5), { from: [-6, -9], to: [12, 9], line: 2.2 });
      x.fillStyle = '#0c0d0b';
      x.beginPath();
      x.ellipse(0, 0, 4, 5, 0, 0, TAU);
      x.fill();
      if (exo) {
        x.setLineDash([2, 2]);
        x.strokeStyle = 'rgba(232,220,190,0.7)';
        x.lineWidth = 1;
        x.beginPath();
        x.moveTo(-4, -7);
        x.lineTo(10, -7);
        x.stroke();
        x.setLineDash([]);
      }
      x.restore();
    }
  },
  dash(x, tier) {
    const leg = tier === 'legendary',
      exo = tier !== 'rare';
    x.save();
    x.rotate(-0.32);
    x.scale(1.18, 1.35);
    // the shaft, ash-wood, a cord binding at the head and a grip wrap
    bar(x, -46, 0, 18, 0, 5.4, leg ? '#8a6a3e' : '#7a6448', { hi: 0.35 });
    for (let i = 0; i < 4; i++) {
      x.strokeStyle = '#2a2016';
      x.lineWidth = 1.4;
      x.beginPath();
      x.moveTo(10 + i * 2.4, -3);
      x.lineTo(12 + i * 2.4, 3);
      x.stroke();
    }
    for (let i = 0; i < 5; i++) {
      x.strokeStyle = 'rgba(0,0,0,0.35)';
      x.lineWidth = 1.2;
      x.beginPath();
      x.moveTo(-34 + i * 3, -2.8);
      x.lineTo(-32 + i * 3, 2.8);
      x.stroke();
    }
    // the head, a long leaf of steel (gilt on a legendary), a ridge down its middle
    const head = new Path2D('M16 0C22 -10 34 -12 52 0C34 12 22 10 16 0Z');
    solid(x, head, leg ? GILT : '#b8bcb8', { from: [18, -8], to: [50, 8], hi: 0.45, wear: 10, seed: 4, line: 2 });
    x.strokeStyle = 'rgba(255,255,255,0.4)';
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(20, -0.5);
    x.lineTo(48, -0.5);
    x.stroke();
    // the crackle: arcs of light round the head and running down the shaft
    const zc = leg ? 'rgba(236,206,140,0.9)' : 'rgba(214,226,214,0.85)',
      n = tier === 'rare' ? 3 : tier === 'exotic' ? 5 : 8;
    for (let i = 0; i < n; i++) {
      const a = -1.2 + i * (2.4 / Math.max(1, n - 1)),
        r0 = 9,
        r1 = 14 + (i % 2) * 6;
      zap(x, 34 + Math.cos(a) * r0, Math.sin(a) * r0, 34 + Math.cos(a) * r1 + 6, Math.sin(a) * r1, 11 + i * 7, zc, 1.4, 4, 2.5);
    }
    if (exo) {
      zap(x, 14, -5, -20, -8, 91, zc, 1.2, 7, 3);
      zap(x, 14, 5, -16, 9, 93, zc, 1.2, 7, 3);
    }
    if (leg) zap(x, -2, -6, -40, -2, 95, zc, 1.4, 8, 4);
    x.restore();
  },
  vigor(x, tier) {
    const leg = tier === 'legendary',
      exo = tier !== 'rare',
      col = leg ? GILT : BONE;
    // the pole, from the lower left up to the hoop at the upper right
    bar(x, -44, 40, 4, -2, 5.6, leg ? '#8a6a3e' : '#6e6a58', { hi: 0.35 });
    // the hoop, seen at an angle, its bag behind
    const bag = new Path2D('M2 -6C-2 14 14 34 26 30C38 26 42 6 36 -14Z');
    x.fillStyle = 'rgba(40,46,38,0.55)';
    x.fill(bag);
    x.save();
    x.clip(bag);
    x.strokeStyle = 'rgba(214,206,176,0.5)';
    x.lineWidth = 1;
    for (let k = -30; k < 60; k += 6) {
      x.beginPath();
      x.moveTo(k - 20, -20);
      x.lineTo(k + 10, 40);
      x.stroke();
      x.beginPath();
      x.moveTo(k + 20, -20);
      x.lineTo(k - 10, 40);
      x.stroke();
    }
    x.restore();
    x.save();
    x.shadowColor = leg ? 'rgba(236,200,130,0.9)' : 'rgba(214,232,214,0.8)';
    x.shadowBlur = exo ? 10 : 6;
    x.strokeStyle = col;
    x.lineWidth = 4.5;
    x.beginPath();
    x.ellipse(20, -10, 18, 10, -0.5, 0, TAU);
    x.stroke();
    x.restore();
    x.strokeStyle = '#1a1a14';
    x.lineWidth = 1.2;
    x.beginPath();
    x.ellipse(20, -10, 20, 12, -0.5, 0, TAU);
    x.stroke();
    // power running up the pole in arcs, and a ripple ahead of the hoop
    const zc = leg ? 'rgba(236,206,140,0.9)' : 'rgba(214,232,214,0.85)';
    zap(x, -40, 34, -6, 4, 21, zc, 1.6, 8, 3.5);
    if (exo) zap(x, -34, 38, -2, 8, 23, zc, 1.3, 8, 3);
    if (leg) zap(x, -44, 30, -10, 0, 25, zc, 1.3, 8, 4);
    x.strokeStyle = 'rgba(222,232,220,0.45)';
    x.lineWidth = 1.6;
    for (const r of exo ? [26, 32, 38] : [28, 34]) {
      x.beginPath();
      x.arc(20, -10, r, -1.3, 0.2);
      x.stroke();
    }
  },
  flare(x, tier) {
    if (tier === 'legendary') {
      // Lighthouse: a stone tower on its rock, the lantern lit, two beams going out
      for (const s of [-1, 1]) {
        const g = x.createLinearGradient(0, -26, s * 50, -40);
        g.addColorStop(0, 'rgba(255,236,190,0.55)');
        g.addColorStop(1, 'rgba(255,236,190,0)');
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(0, -26);
        x.lineTo(s * 52, -46);
        x.lineTo(s * 52, -20);
        x.closePath();
        x.fill();
      }
      const rock = new Path2D('M-34 44C-30 34 -18 30 -8 32C4 28 18 30 34 44Z');
      solid(x, rock, '#4a4a40', { from: [0, 28], to: [0, 44], wear: 20, seed: 3 });
      const tower = new Path2D('M-9 34L-6 -14L6 -14L9 34Z');
      solid(x, tower, '#c8beaa', { from: [-9, -14], to: [9, 34], hi: 0.3, wear: 24, seed: 5 });
      for (const y of [4, 18]) {
        x.fillStyle = '#7a3a2a';
        x.beginPath();
        x.moveTo(-7.4 - (y + 14) * 0.03, y);
        x.lineTo(7.4 + (y + 14) * 0.03, y);
        x.lineTo(7.8 + (y + 14) * 0.035, y + 6);
        x.lineTo(-7.8 - (y + 14) * 0.035, y + 6);
        x.fill();
      } // its red bands
      bar(x, -10, -14, 10, -14, 3, '#3a3a34', { line: 1.4 });
      const lamp = x.createRadialGradient(0, -21, 0, 0, -21, 14);
      lamp.addColorStop(0, '#fff6dc');
      lamp.addColorStop(0.4, 'rgba(255,226,160,0.8)');
      lamp.addColorStop(1, 'rgba(255,226,160,0)');
      x.fillStyle = lamp;
      x.beginPath();
      x.arc(0, -21, 14, 0, TAU);
      x.fill();
      x.strokeStyle = '#1a1a14';
      x.lineWidth = 1.6;
      x.strokeRect(-5, -27, 10, 12);
      const cap = new Path2D('M-7 -27L0 -35L7 -27Z');
      solid(x, cap, '#3a3a34', { line: 1.4 });
      return;
    }
    const exo = tier === 'exotic';
    // a marine hand flare: a short red-brown tube, its cap end, the tip burning white into red, sparks and smoke
    x.save();
    x.rotate(-0.5);
    bar(x, -40, 0, 12, 0, 11, '#8a3a28', { hi: 0.3 });
    x.fillStyle = '#d8ceb0';
    x.fillRect(-26, -5.5, 12, 11);
    x.strokeStyle = 'rgba(0,0,0,0.5)';
    x.lineWidth = 1;
    x.strokeRect(-26, -5.5, 12, 11); // its paper label
    const glow = x.createRadialGradient(18, 0, 0, 18, 0, exo ? 32 : 24);
    glow.addColorStop(0, 'rgba(255,244,224,0.95)');
    glow.addColorStop(0.25, 'rgba(255,170,120,0.7)');
    glow.addColorStop(1, 'rgba(255,120,80,0)');
    x.fillStyle = glow;
    x.beginPath();
    x.arc(18, 0, exo ? 32 : 24, 0, TAU);
    x.fill();
    x.fillStyle = '#fffaf0';
    x.beginPath();
    x.ellipse(15, 0, 4, 6, 0, 0, TAU);
    x.fill();
    const r = rnd(7);
    x.fillStyle = 'rgba(255,220,170,0.95)';
    for (let i = 0; i < (exo ? 16 : 9); i++) {
      const a = (r() - 0.5) * 2.2,
        d = 10 + r() * (exo ? 26 : 18);
      x.beginPath();
      x.arc(18 + Math.cos(a) * d, Math.sin(a) * d, 0.8 + r() * 1.3, 0, TAU);
      x.fill();
    }
    x.restore();
    x.strokeStyle = 'rgba(200,196,184,0.35)';
    x.lineWidth = 5;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(14, -18);
    x.bezierCurveTo(4, -30, 22, -36, 12, -48);
    x.stroke(); // smoke
  },
  echo(x, tier) {
    const exo = tier !== 'rare',
      leg = tier === 'legendary';
    const glass = x.createRadialGradient(-8, -8, 2, 0, 0, 38);
    glass.addColorStop(0, '#2c3a26');
    glass.addColorStop(1, '#0e140c');
    x.fillStyle = glass;
    x.beginPath();
    x.arc(0, 0, 36, 0, TAU);
    x.fill();
    x.strokeStyle = 'rgba(150,190,120,0.45)';
    x.lineWidth = 1;
    for (const r of exo ? [9, 18, 27] : [12, 24]) {
      x.beginPath();
      x.arc(0, 0, r, 0, TAU);
      x.stroke();
    }
    if (exo) {
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * TAU,
          l = i % 3 === 0 ? 5 : 2.5;
        x.beginPath();
        x.moveTo(Math.cos(a) * 36, Math.sin(a) * 36);
        x.lineTo(Math.cos(a) * (36 - l), Math.sin(a) * (36 - l));
        x.stroke();
      }
    }
    const sw = x.createRadialGradient(0, 0, 0, 0, 0, 36);
    sw.addColorStop(0, 'rgba(180,220,150,0.55)');
    sw.addColorStop(1, 'rgba(180,220,150,0.05)');
    x.fillStyle = sw;
    x.beginPath();
    x.moveTo(0, 0);
    x.arc(0, 0, 36, -1.9, -0.9);
    x.closePath();
    x.fill();
    arc2(
      x,
      [
        [0, 0],
        [Math.cos(-0.9) * 36, Math.sin(-0.9) * 36]
      ],
      'rgba(214,240,190,0.85)',
      1.6
    );
    for (const [px, py] of [
      [14, -20],
      [-18, 10],
      [22, 12]
    ].concat(
      leg
        ? [
            [-8, -26],
            [6, 26]
          ]
        : []
    )) {
      x.fillStyle = '#ece4cc';
      x.beginPath();
      x.arc(px, py, 2.4, 0, TAU);
      x.fill();
      x.strokeStyle = 'rgba(236,228,204,0.5)';
      x.beginPath();
      x.arc(px, py, 5, 0, TAU);
      x.stroke();
    }
    x.strokeStyle = leg ? GILT : '#5a5e44';
    x.lineWidth = 4;
    x.beginPath();
    x.arc(0, 0, 37, 0, TAU);
    x.stroke();
    x.strokeStyle = 'rgba(0,0,0,0.6)';
    x.lineWidth = 1.2;
    x.beginPath();
    x.arc(0, 0, 39.5, 0, TAU);
    x.stroke();
  },
  ironhull(x) {
    const plate = new Path2D('M-40 -24L36 -30L40 24L-36 30Z');
    solid(x, plate, '#5a5e44', { from: [-40, -30], to: [40, 30], wear: 40, seed: 9 });
    const r = rnd(5);
    for (let i = 0; i < 9; i++) {
      const k = i / 8;
      bolt(x, -36 + 72 * k, -25 - 4 * k + 2, 2.2, '#7a7e66');
      bolt(x, -32 + 72 * k, 25 + 4 * (1 - k) - 1, 2.2, '#7a7e66');
    }
    // the crack across it, and the weld closing it from the left: a glowing bead, then cooling to a dark seam
    const crack = [
      [-24, -10],
      [-12, -4],
      [-4, -12],
      [8, 0],
      [16, -6],
      [28, 8]
    ];
    arc2(x, crack, '#0a0b09', 2.4);
    x.save();
    x.shadowColor = 'rgba(255,190,120,0.9)';
    x.shadowBlur = 10;
    arc2(x, crack.slice(0, 4), '#ffcf8a', 3.2);
    x.restore();
    arc2(x, crack.slice(0, 4), '#fff4dc', 1.4);
    // the welding torch at the bead: a brass nozzle on its hose, the arc's white point at its tip
    x.save();
    x.translate(8, 0);
    x.rotate(-0.9);
    bar(x, 4, 0, 30, 0, 6, '#9a8050', { hi: 0.45, line: 1.6 });
    bar(x, 30, 0, 50, 0, 8, '#2a2a26', { line: 1.6 });
    x.restore();
    {
      const gl = x.createRadialGradient(8, 0, 0, 8, 0, 14);
      gl.addColorStop(0, 'rgba(255,252,240,1)');
      gl.addColorStop(0.3, 'rgba(255,214,150,0.7)');
      gl.addColorStop(1, 'rgba(255,190,120,0)');
      x.fillStyle = gl;
      x.beginPath();
      x.arc(8, 0, 14, 0, TAU);
      x.fill();
    }
    const sp = rnd(3);
    x.fillStyle = 'rgba(255,214,150,0.95)';
    for (let i = 0; i < 16; i++) {
      const a = -Math.PI * 0.9 + sp() * Math.PI * 0.8,
        d = 4 + sp() * 16;
      x.beginPath();
      x.arc(8 + Math.cos(a) * d, Math.sin(a) * d, 0.8 + sp() * 1.1, 0, TAU);
      x.fill();
    }
    void r;
  },
  tidewarden(x) {
    // the red water at the left, and a great wave of deep blue rising and curling over it from the right
    {
      const rd = x.createRadialGradient(-30, 6, 2, -24, 6, 44);
      rd.addColorStop(0, 'rgba(140,26,20,0.9)');
      rd.addColorStop(0.6, 'rgba(110,18,14,0.55)');
      rd.addColorStop(1, 'rgba(110,18,14,0)');
      x.fillStyle = rd;
      x.beginPath();
      x.moveTo(-50, -40);
      for (let k = 0; k <= 10; k++) x.lineTo(-50 + 30 + Math.sin(k * 1.7) * 8, -40 + k * 9);
      x.lineTo(-50, 50);
      x.closePath();
      x.fill();
      x.fillStyle = 'rgba(160,40,30,0.5)';
      for (const [px, py, pr] of [
        [-36, -14, 3],
        [-28, 20, 2.4],
        [-40, 30, 2],
        [-20, -2, 1.6]
      ]) {
        x.beginPath();
        x.arc(px, py, pr, 0, TAU);
        x.fill();
      }
    } // the red water, ragged where the blue meets it
    const wave = new Path2D('M50 44L50 -6C40 -38 6 -46 -14 -30C-26 -20 -24 -4 -12 -4C-2 -4 -2 -18 8 -18C22 -18 26 4 14 18C4 30 -20 34 -48 44Z');
    solid(x, wave, '#3a6a8a', { from: [-20, -40], to: [40, 40], hi: 0.35, wear: 14, seed: 4, line: 2.4 });
    x.strokeStyle = 'rgba(226,240,246,0.75)';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(-12, -4);
    x.bezierCurveTo(-24, -6, -24, -22, -12, -30);
    x.bezierCurveTo(4, -42, 34, -38, 46, -10);
    x.stroke(); // the crest's foam
    for (const [fx, fy, fr] of [
      [-16, -32, 2.4],
      [-6, -38, 1.8],
      [10, -40, 2],
      [28, -34, 1.6]
    ]) {
      x.fillStyle = 'rgba(236,246,250,0.85)';
      x.beginPath();
      x.arc(fx, fy, fr, 0, TAU);
      x.fill();
    }
    x.strokeStyle = 'rgba(200,226,236,0.4)';
    x.lineWidth = 1.4;
    for (const k of [10, 20, 30]) {
      x.beginPath();
      x.moveTo(-40, 44 - k * 0.2);
      x.quadraticCurveTo(0, 30 - k * 0.5, 46, 26 - k);
      x.stroke();
    }
  }
};
// (9.18.0, owner: the stencil families "look too similar between the rarities, or the best rarity doesn't really look
// too good"; "do everything you feel can be improved according to my design philosophy") every skill family painted as
// the thing it is, as Sprint, Dash and Mend are: solids lit from the upper left, worn, more detail up the tiers, the
// legendary's metal in sky blue (GILT). Drawn from knowledge of the real objects (a scuba second stage, a forge bellows,
// a ship's propeller, tempering colours, an admiralty anchor, a brass draw telescope, a Mark V helmet...): the reference
// fetch was rate-limited, so check against photographs when one is redrawn.
Object.assign(ABIL_ART, {
  // Breath: a diver's regulator, the second stage seen from the side (round case, purge button, rubber mouthpiece,
  // exhaust tee), breathing out a column of bubbles; the legendary (Bellows) an old forge bellows pumping air down a hose
  breath(x, tier) {
    const leg = tier === 'legendary',
      exo = tier === 'exotic';
    const bub = (bx, by, br) => {
      x.fillStyle = 'rgba(200,222,230,0.18)';
      x.strokeStyle = 'rgba(226,240,244,0.9)';
      x.lineWidth = Math.max(1, br * 0.22);
      x.beginPath();
      x.arc(bx, by, br, 0, TAU);
      x.fill();
      x.stroke();
      x.fillStyle = 'rgba(255,255,255,0.85)';
      x.beginPath();
      x.ellipse(bx - br * 0.38, by - br * 0.4, br * 0.28, br * 0.18, -0.6, 0, TAU);
      x.fill();
    };
    if (leg) {
      // the bellows seen from above at a slant: a pear-shaped board (wide at the handles, narrowing to the nozzle), the
      // pleated leather showing under its rim, brass studs round its edge, the nozzle in sky-blue metal, air leaving it
      x.save();
      x.rotate(-0.35);
      x.translate(-4, 6);
      const lea = new Path2D('M-30 -2C-30 -20 -6 -24 14 -12L30 -4L30 6L14 10C-6 24 -30 20 -30 6Z');
      solid(x, lea, '#4a3426', { from: [0, -20], to: [0, 22], hi: 0.15, line: 2 });
      x.strokeStyle = 'rgba(0,0,0,0.55)';
      x.lineWidth = 1.1;
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (0.55 + i * 0.1),
          px = -8 + Math.cos(a) * 22,
          py = 4 + Math.sin(a) * 15;
        x.beginPath();
        x.moveTo(px, py);
        x.lineTo(px + Math.cos(a) * 3, py + Math.sin(a) * 3 + 2);
        x.stroke();
      } // the pleats
      const board = new Path2D('M-32 -6C-32 -24 -8 -28 12 -16L28 -7C30 -5 30 -1 28 1L12 6C-8 16 -32 14 -32 -6Z');
      solid(x, board, '#8a6844', { from: [-30, -26], to: [26, 12], hi: 0.4, wear: 22, seed: 3, line: 2.2 });
      x.strokeStyle = 'rgba(40,26,14,0.5)';
      x.lineWidth = 0.8;
      for (const k of [-14, -8, -2]) {
        x.beginPath();
        x.moveTo(-26, k);
        x.bezierCurveTo(-10, k - 4, 8, k - 2, 24, -3);
        x.stroke();
      } // the grain
      for (let i = 0; i < 8; i++) {
        const a = Math.PI * (0.7 + i * 0.16),
          px = -10 + Math.cos(a) * 19,
          py = -6 + Math.sin(a) * 15;
        bolt(x, px, py, 1.5, GILT);
      }
      for (const s of [-1, 1]) bar(x, -48, s * 9 - 6, -30, s * 5 - 6, 4.4, '#6a4e30', { line: 1.6 }); // the handles
      bar(x, 26, -3, 44, -6, 6, GILT, { hi: 0.55, line: 1.8 }); // the nozzle
      x.restore();
      const r = rnd(5);
      for (let i = 0; i < 7; i++) bub(38 + r() * 8 - 2 - i * 1.5, -22 - i * 5.5, 1.6 + r() * 2.6 * (1 - i / 10));
      return;
    }
    // a diver's regulator, the second stage from the side: chromed case, the rubber purge button on its face, the
    // mouthpiece to the left, the exhaust tee below; the hose behind; the breath going up from the tee
    x.save();
    x.scale(1.35, 1.35);
    x.translate(4, 6);
    x.strokeStyle = '#121414';
    x.lineWidth = 6.4;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(12, 4);
    x.bezierCurveTo(26, 8, 28, 22, 16, 28);
    x.stroke();
    x.strokeStyle = exo ? '#5a5e5c' : '#3a3e3c';
    x.lineWidth = 4.4;
    x.stroke();
    if (exo) {
      x.strokeStyle = 'rgba(0,0,0,0.5)';
      x.lineWidth = 0.9;
      for (let k = 0; k < 8; k++) {
        const t = k / 8,
          px = 12 + 14 * t,
          py = 4 + 22 * t;
        x.beginPath();
        x.moveTo(px - 2.2, py - 1.4);
        x.lineTo(px + 2.2, py + 1.4);
        x.stroke();
      }
    }
    const caseP = new Path2D();
    caseP.arc(0, 0, 14, 0, TAU);
    solid(x, caseP, exo ? '#9aa2a6' : '#848a8a', { from: [-14, -14], to: [14, 14], hi: 0.5, wear: 14, seed: 7, line: 2.2 });
    const btn = new Path2D();
    btn.arc(-0.5, -0.5, 8.6, 0, TAU);
    solid(x, btn, exo ? '#2e3236' : '#26282a', { from: [-9, -9], to: [8, 8], hi: 0.35, line: 1.4 });
    x.strokeStyle = 'rgba(255,255,255,0.2)';
    x.lineWidth = 0.9;
    for (const k of [-3, 0, 3]) {
      x.beginPath();
      x.moveTo(-5, k - 0.5);
      x.lineTo(4, k - 0.5);
      x.stroke();
    }
    if (exo) {
      x.strokeStyle = 'rgba(232,236,236,0.9)';
      x.lineWidth = 1.2;
      x.beginPath();
      x.arc(0, 0, 11.6, Math.PI * 1.05, Math.PI * 1.6);
      x.stroke();
    } // a polished ring
    const mp = new Path2D('M-13 -4.5L-25 -6C-29 -6 -29 6 -25 6L-13 4.5Z');
    solid(x, mp, '#222424', { from: [-27, -6], to: [-13, 6], hi: 0.3, line: 1.8 });
    const ex = new Path2D('M-7 11L7 11L12 18L-12 18Z');
    solid(x, ex, '#2e3030', { from: [-12, 11], to: [12, 18], hi: 0.3, line: 1.6 });
    x.restore();
    const r = rnd(exo ? 9 : 8),
      n = exo ? 9 : 6;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      bub(-14 + (i % 2 ? -8 : 6) * (0.5 + t) + r() * 3, -14 - t * 30, (exo ? 2.2 : 1.8) + r() * 3 * (0.5 + t));
    }
  },
  // Gust: a ship's bronze propeller, three blades round the hub seen three-quarters on, its wake churning behind;
  // the legendary (Splintering Gale) its wake breaking into thin shards, the blades edged in sky blue
  gust(x, tier) {
    const leg = tier === 'legendary',
      exo = tier !== 'rare',
      br = leg ? '#6a8ea4' : '#9a7c4c',
      nb = tier === 'rare' ? 3 : 4;
    x.save();
    x.translate(10, 0);
    // the wake: a short churn behind the blades, curls and bubbles in it
    x.lineCap = 'round';
    const r = rnd(12);
    for (let i = 0; i < (exo ? 7 : 5); i++) {
      const y0 = -18 + i * (36 / (exo ? 6 : 4)),
        l = 16 + r() * 14;
      x.strokeStyle = `rgba(214,230,232,${0.35 + r() * 0.3})`;
      x.lineWidth = 1.4 + r() * 1.4;
      x.beginPath();
      x.moveTo(-22, y0 * 0.8);
      x.bezierCurveTo(-30, y0 * 0.95, -36, y0 * 1.1 + Math.sin(i) * 3, -24 - l, y0 * 1.2);
      x.stroke();
    }
    for (const [cx, cy, rr] of [
      [-36, -8, 5],
      [-44, 8, 4],
      [-30, 16, 3]
    ].slice(0, exo ? 3 : 2)) {
      x.strokeStyle = 'rgba(214,230,232,0.6)';
      x.lineWidth = 1.5;
      x.beginPath();
      x.arc(cx, cy, rr, 0.4, Math.PI * 1.7);
      x.stroke();
    }
    if (leg) {
      const sr = rnd(77);
      for (let i = 0; i < 10; i++) {
        const px = -30 - sr() * 22,
          py = (sr() - 0.5) * 44,
          l = 7 + sr() * 8,
          an = Math.PI + (sr() - 0.5) * 0.9;
        x.fillStyle = 'rgba(206,232,246,0.9)';
        x.beginPath();
        x.moveTo(px, py);
        x.lineTo(px + Math.cos(an + 1.57) * 1.4, py + Math.sin(an + 1.57) * 1.4);
        x.lineTo(px + Math.cos(an) * l, py + Math.sin(an) * l);
        x.lineTo(px + Math.cos(an - 1.57) * 0.6, py + Math.sin(an - 1.57) * 0.6);
        x.closePath();
        x.fill();
      }
    } // the wake breaking into shards
    // the shaft back to the right, then the blades: broad, skewed, each a little twisted (lit edge, shaded root)
    bar(x, 10, 0, 34, 0, 7, '#4a4a44', { line: 1.6 });
    for (let k = 0; k < nb; k++) {
      const a = -Math.PI / 2 + (k * TAU) / nb + 0.3;
      x.save();
      x.rotate(a);
      x.scale(0.72, 1);
      const bl = new Path2D('M3 -3C10 -10 24 -22 38 -20C42 -14 36 -2 24 5C14 10 7 8 3 3Z');
      /* narrow at the root, swept back to a broad skewed tip */ solid(x, bl, br, {
        from: [4, -20],
        to: [38, 12],
        hi: 0.45,
        wear: 12,
        seed: 20 + k,
        line: 2
      });
      x.strokeStyle = leg ? 'rgba(206,236,250,0.95)' : 'rgba(255,240,210,0.4)';
      x.lineWidth = leg ? 1.6 : 1.2;
      x.beginPath();
      x.moveTo(8, -8);
      x.bezierCurveTo(18, -16, 30, -21, 38, -19);
      x.stroke();
      x.strokeStyle = 'rgba(0,0,0,0.3)';
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(6, 4);
      x.bezierCurveTo(14, 6, 24, 2, 32, -6);
      x.stroke();
      x.restore();
    }
    const hub = new Path2D();
    hub.arc(0, 0, 8.5, 0, TAU);
    solid(x, hub, mix(br, '#000', 0.2), { from: [-8, -8], to: [8, 8], hi: 0.5, line: 1.8 });
    const nut = new Path2D();
    for (let k = 0; k < 6; k++) {
      const a = (k * TAU) / 6;
      nut[k ? 'lineTo' : 'moveTo'](-1 + Math.cos(a) * 3.6, -1 + Math.sin(a) * 3.6);
    }
    nut.closePath();
    solid(x, nut, leg ? GILT : '#5a5246', { from: [-4, -4], to: [2, 2], hi: 0.5, line: 1 });
    x.restore();
  },
  // Temper: a bar of steel on an anvil, its tempering colours running from straw at its middle to purple and blue at
  // its ends; the exotic struck by a hammer, sparks flying; the legendary (Adamant) the bar cut into a faceted block
  temper(x, tier) {
    const leg = tier === 'legendary',
      exo = tier === 'exotic';
    const anvil = new Path2D('M-36 8L30 8C40 8 46 4 50 0C44 10 36 14 22 16L14 16L18 30L-22 30L-18 16L-30 16C-36 16 -38 12 -36 8Z');
    solid(x, anvil, '#3a3c3e', { from: [-30, 4], to: [30, 30], hi: 0.35, wear: 22, seed: 31, line: 2.2 });
    x.strokeStyle = 'rgba(220,226,230,0.45)';
    x.lineWidth = 1.3;
    x.beginPath();
    x.moveTo(-34, 8.6);
    x.lineTo(32, 8.6);
    x.stroke(); // its worn face
    const base = new Path2D('M-30 30L26 30L30 36L-34 36Z');
    solid(x, base, '#2a2c2e', { from: [0, 30], to: [0, 36], line: 1.8 });
    // the bar: tempering colours along it (straw at the hot middle, bronze, purple, blue at the ends), dull, not shiny
    const bp = new Path2D();
    bp.roundRect(-30, -5, 58, 12, 2);
    if (leg) {
      x.save();
      x.shadowColor = 'rgba(150,212,240,0.9)';
      x.shadowBlur = 9;
      x.fillStyle = '#4a8ab0';
      x.fill(bp);
      x.restore();
    }
    const g = x.createLinearGradient(-30, 0, 28, 0);
    const st = leg
      ? [
          ['#24465a', 0],
          ['#4a8ab0', 0.3],
          ['#cfe8f4', 0.5],
          ['#4a8ab0', 0.7],
          ['#24465a', 1]
        ]
      : exo
        ? [
            ['#3a4e7a', 0],
            ['#5a4470', 0.16],
            ['#8a5a44', 0.3],
            ['#c0a070', 0.5],
            ['#8a5a44', 0.7],
            ['#5a4470', 0.84],
            ['#3a4e7a', 1]
          ]
        : [
            ['#6a6e72', 0],
            ['#8a5e3c', 0.28],
            ['#d0a868', 0.5],
            ['#8a5e3c', 0.72],
            ['#6a6e72', 1]
          ];
    for (const [c, k] of st) g.addColorStop(k, c);
    x.fillStyle = g;
    x.fill(bp);
    x.strokeStyle = '#0a0b09';
    x.lineWidth = 1.8;
    x.stroke(bp);
    x.strokeStyle = 'rgba(255,240,220,0.35)';
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(-28, -2.4);
    x.lineTo(26, -2.4);
    x.stroke();
    if (exo || leg) {
      // the hammer coming down on it, and sparks as thin slivers flying from the blow
      x.save();
      x.translate(2, -20);
      x.rotate(-0.55);
      bar(x, 0, -2, 44, -2, 5.4, '#6a5238', { hi: 0.3 });
      const hd = new Path2D();
      hd.roundRect(-11, -13, 18, 22, 2.5);
      solid(x, hd, '#4a4c4e', { from: [-8, -10], to: [6, 6], hi: 0.4, wear: 8, seed: 33, line: 1.8 });
      x.restore();
      const r = rnd(34);
      for (let i = 0; i < (leg ? 14 : 9); i++) {
        const a = -Math.PI * (0.1 + r() * 0.8),
          d = 10 + r() * 20,
          px = 2 + Math.cos(a) * d,
          py = -6 + Math.sin(a) * d,
          l = 4 + r() * 6;
        x.fillStyle = leg ? 'rgba(206,236,250,0.95)' : 'rgba(255,214,160,0.9)';
        x.beginPath();
        x.moveTo(px, py);
        x.lineTo(px + Math.cos(a + 1.6) * 0.8, py + Math.sin(a + 1.6) * 0.8);
        x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
        x.closePath();
        x.fill();
      }
    }
  },
  // Plunge: an admiralty anchor (ring, stock across the top, shank, two arms with flukes) on its chain; the exotic
  // rusted, the chain longer; the legendary (Drowned Anchor) barnacled, hung with weed, bubbles leaving it
  plunge(x, tier) {
    const leg = tier === 'legendary',
      exo = tier !== 'rare',
      iron = leg ? '#5a5a52' : exo ? '#6a6052' : '#74746c';
    x.save();
    x.translate(4, 4);
    // the chain up from the ring
    const links = exo ? 2 : 1;
    for (let i = 0; i < links; i++) {
      const cy = -34 - i * 7.5,
        cx = 2 + Math.sin(i * 0.9) * 2,
        p = new Path2D();
      if (i % 2) p.ellipse(cx, cy, 1.8, 4.4, 0, 0, TAU);
      else p.ellipse(cx, cy, 3.4, 4.6, 0, 0, TAU);
      x.strokeStyle = '#0a0b09';
      x.lineWidth = 3.6;
      x.stroke(p);
      x.strokeStyle = iron;
      x.lineWidth = 2;
      x.stroke(p);
    }
    const ring = new Path2D();
    ring.arc(0, -27, 5, 0, TAU);
    x.strokeStyle = '#0a0b09';
    x.lineWidth = 4.6;
    x.stroke(ring);
    x.strokeStyle = mix(iron, '#fff', 0.15);
    x.lineWidth = 2.8;
    x.stroke(ring);
    bar(x, -22, -18, 22, -18, 5, iron, { hi: 0.3 });
    for (const s of [-1, 1]) {
      const ball = new Path2D();
      ball.arc(s * 23, -18, 3.4, 0, TAU);
      solid(x, ball, iron, { from: [s * 23 - 3, -21], to: [s * 23 + 3, -15], line: 1.4 });
    } // the stock
    bar(x, 0, -22, 0, 28, 6.4, iron, { hi: 0.32 }); // the shank
    const arms = new Path2D('M-28 10C-26 26 -12 32 0 32C12 32 26 26 28 10L23 11C21 22 11 26 0 26C-11 26 -21 22 -23 11Z');
    solid(x, arms, iron, { from: [-28, 10], to: [28, 32], hi: 0.3, wear: 18, seed: 41, line: 2 });
    for (const s of [-1, 1]) {
      const fl = new Path2D(`M${s * 25} 11L${s * 34} 4L${s * 30} 18Z`);
      solid(x, fl, iron, { from: [s * 25, 4], to: [s * 34, 18], hi: 0.35, line: 1.8 });
    } // the flukes
    if (exo) {
      x.fillStyle = 'rgba(140,74,40,0.55)';
      const r = rnd(43);
      for (let i = 0; i < 18; i++) {
        const t = r();
        const px = (r() - 0.5) * 50,
          py = -18 + r() * 50;
        x.beginPath();
        x.ellipse(px, py, 0.8 + t * 1.6, 0.6 + t, r() * 3, 0, TAU);
        x.fill();
      }
    } // rust in flakes
    if (leg) {
      // barnacles in colonies, weed trailing from the arms, and the living light's pinpricks on it
      for (const [bx, by, n] of [
        [-20, 22, 4],
        [16, 26, 3],
        [-3, 4, 3]
      ]) {
        const r = rnd(bx * 7 + 50);
        for (let i = 0; i < n; i++) {
          const px = bx + (r() - 0.5) * 9,
            py = by + (r() - 0.5) * 6,
            bb = new Path2D();
          bb.moveTo(px - 3, py + 2);
          bb.lineTo(px - 1.4, py - 2.6);
          bb.lineTo(px + 1.4, py - 2.6);
          bb.lineTo(px + 3, py + 2);
          bb.closePath();
          solid(x, bb, '#b8b0a0', { from: [px - 2, py - 2], to: [px + 2, py + 2], hi: 0.4, line: 0.8 });
          x.fillStyle = '#1a1814';
          x.fillRect(px - 0.6, py - 2, 1.2, 1);
        }
      }
      x.strokeStyle = '#4a6038';
      x.lineWidth = 3.2;
      x.lineCap = 'round';
      for (const [x0, y0, dx] of [
        [-26, 16, -6],
        [27, 14, 5],
        [-2, 30, -3]
      ]) {
        x.beginPath();
        x.moveTo(x0, y0);
        x.bezierCurveTo(x0 + dx, y0 + 4, x0 - dx, y0 + 6, x0 + dx * 1.2, y0 + 9);
        x.stroke();
      }
      const gl = (px, py, rr) => {
        x.fillStyle = '#d8eef8';
        x.beginPath();
        for (let k = 0; k < 8; k++) {
          const ang = (k * Math.PI) / 4 - Math.PI / 2,
            q = k % 2 ? rr * 0.16 : k % 4 ? rr * 0.55 : rr;
          x.lineTo(px + Math.cos(ang) * q, py + Math.sin(ang) * q);
        }
        x.closePath();
        x.fill();
      };
      gl(-22, -18, 3.4);
      gl(29, 6, 2.6);
      gl(4, 12, 2.2);
      x.strokeStyle = 'rgba(226,240,244,0.8)';
      x.lineWidth = 1;
      for (const [bx, by, rr] of [
        [16, -24, 2.4],
        [20, -30, 1.8],
        [24, -35, 1.4]
      ]) {
        x.beginPath();
        x.arc(bx, by, rr, 0, TAU);
        x.stroke();
      }
    }
    x.restore();
  },
  // Lookout: a brass draw telescope laid across the coin, eyepiece at the lower left, the objective's glass at the upper
  // right; the unique closed with its leather-wrapped barrel, the exotic drawn out to three draws with its sunshade,
  // the legendary (Eagle Eye) an eye's iris looking back out of the lens, lit sky blue
  lookout(x, tier) {
    const leg = tier === 'legendary',
      exo = tier !== 'rare',
      brass = leg ? '#8a7a58' : '#8a7448';
    x.save();
    x.rotate(-0.55);
    x.scale(1, 1.25);
    const draws = exo
      ? [
          [-40, -24, 5.6],
          [-26, -8, 7],
          [-10, 4, 8.4]
        ]
      : [[-22, 2, 7.6]];
    for (const [a, b, w] of draws) {
      bar(x, a, 0, b, 0, w * 2, brass, { hi: 0.45 });
      x.strokeStyle = '#0a0b09';
      x.lineWidth = 1.2;
      x.beginPath();
      x.moveTo(b - 1.2, -w);
      x.lineTo(b - 1.2, w);
      x.stroke();
      if (leg) bar(x, b - 3, 0, b, 0, w * 2 + 1.6, GILT, { hi: 0.55, line: 1 });
    } // (the legendary's joints in sky-blue metal) // the draws
    // the main barrel, leather-wrapped, and its brass ends
    bar(x, 4, 0, 34, 0, 20, '#3e2c20', { hi: 0.25 });
    x.strokeStyle = 'rgba(0,0,0,0.35)';
    x.lineWidth = 0.8;
    for (let i = 0; i < 8; i++) {
      x.beginPath();
      x.moveTo(8 + i * 3.4, -9);
      x.lineTo(9 + i * 3.4, 9);
      x.stroke();
    } // stitched leather
    bar(x, 0, 0, 6, 0, 21, brass, { hi: 0.5 });
    bar(x, 33, 0, 40, 0, 23, brass, { hi: 0.5 });
    if (exo) bar(x, 40, 0, 50, 0, 25, mix(brass, '#000', 0.15), { hi: 0.4 }); // the sunshade
    const lx = exo ? 51 : 41,
      lens = new Path2D();
    lens.ellipse(lx, 0, 3.4, 10.5, 0, 0, TAU);
    if (leg) {
      x.save();
      x.shadowColor = 'rgba(150,212,240,1)';
      x.shadowBlur = 14;
      x.fillStyle = '#16303e';
      x.fill(lens);
      x.restore();
      x.save();
      x.clip(lens);
      const ig = x.createRadialGradient(lx, 0, 0, lx, 0, 9);
      ig.addColorStop(0, '#000');
      ig.addColorStop(0.3, '#000');
      ig.addColorStop(0.34, '#cfe8f4');
      ig.addColorStop(0.7, '#5aa0c8');
      ig.addColorStop(1, '#16303e');
      x.fillStyle = ig;
      x.beginPath();
      x.ellipse(lx, 0, 3.2, 9.5, 0, 0, TAU);
      x.fill();
      x.restore();
    } else {
      x.fillStyle = '#18242a';
      x.fill(lens);
      x.fillStyle = 'rgba(200,226,236,0.6)';
      x.beginPath();
      x.ellipse(lx - 0.6, -4, 1, 3, 0, 0, TAU);
      x.fill();
    }
    x.strokeStyle = '#0a0b09';
    x.lineWidth = 1.4;
    x.stroke(lens);
    x.restore();
  }
});

Object.assign(ABIL_ART, {
  // Cast: a cast net in flight, seen from below its mouth: the cone of mesh from the apex (where the hand line is tied)
  // opening to a rim weighted with lead; the exotic wider, fish under it; the legendary (Dragnet) a long net with glass
  // floats of sky blue along its head line, drawn round a group of fish (reference: fishermen throwing cast nets)
  cast(x, tier) {
    const leg = tier === 'legendary',
      exo = tier === 'exotic',
      twine = '#cbbf9a';
    const fish = (fx, fy, l, a) => {
      x.save();
      x.translate(fx, fy);
      x.rotate(a);
      const b = new Path2D(
        `M${l / 2} 0C${l * 0.2} ${-l * 0.2} ${-l * 0.25} ${-l * 0.16} ${-l / 2} 0L${-l * 0.68} ${-l * 0.16}L${-l * 0.62} 0L${-l * 0.68} ${l * 0.16}L${-l / 2} 0C${-l * 0.25} ${l * 0.16} ${l * 0.2} ${l * 0.2} ${l / 2} 0Z`
      );
      solid(x, b, '#b4bec2', { from: [0, -l * 0.2], to: [0, l * 0.2], hi: 0.5, lo: 0.55, line: 1.1 });
      x.fillStyle = '#0a0b09';
      x.beginPath();
      x.arc(l * 0.32, -l * 0.03, Math.max(0.8, l * 0.05), 0, TAU);
      x.fill();
      x.restore();
    };
    if (leg) {
      // the dragnet drawn shut: a purse of mesh hanging from a ring of glass floats (seen a little from above), the catch
      // crowded in its belly, the far floats behind, the near ones in front
      const rx = 36,
        ry = 10,
        cy0 = -14,
        rim = (t) => [Math.cos(t) * rx, cy0 + Math.sin(t) * ry];
      const bag = new Path2D();
      bag.moveTo(-rx, cy0);
      bag.bezierCurveTo(-rx, 14, -14, 32, 0, 32);
      bag.bezierCurveTo(14, 32, rx, 14, rx, cy0);
      bag.ellipse(0, cy0, rx, ry, 0, 0, Math.PI, true);
      bag.closePath();
      x.fillStyle = 'rgba(40,50,56,0.5)';
      x.fill(bag);
      for (let k = 0; k < 7; k++) {
        const t = Math.PI + (k / 6) * Math.PI,
          [px, py] = rim(t),
          fl = new Path2D();
        fl.arc(px, py - 1, 3.6, 0, TAU);
        solid(x, fl, '#5a8aa4', { from: [px - 3, py - 4], to: [px + 3, py + 2], hi: 0.5, line: 1 });
      } // the far floats
      for (const [fx, fy, l, a] of [
        [-14, 6, 16, 0.3],
        [6, 12, 18, -0.2],
        [16, 0, 14, 0.5],
        [-4, 20, 13, -0.4],
        [-20, -4, 12, 0.1]
      ])
        fish(fx, fy, l, a);
      x.save();
      x.clip(bag);
      x.strokeStyle = 'rgba(214,202,166,0.85)';
      x.lineWidth = 0.9;
      for (let k = 0; k <= 14; k++) {
        const t = (k / 14) * Math.PI,
          [px, py] = rim(t);
        x.beginPath();
        x.moveTo(px, py);
        x.quadraticCurveTo(px * 0.7, 22, px * 0.1, 34);
        x.stroke();
      }
      for (const u of [0.25, 0.5, 0.72, 0.9]) {
        x.beginPath();
        x.ellipse(0, cy0 + u * 40, rx * (1 - u * u * 0.85), ry * (1 - u * 0.6), 0, 0, Math.PI);
        x.stroke();
      }
      x.restore();
      x.strokeStyle = '#5a4a32';
      x.lineWidth = 1.8;
      x.stroke(bag);
      for (let k = 0; k < 7; k++) {
        const t = (k / 6) * Math.PI,
          [px, py] = rim(t),
          fl = new Path2D();
        fl.arc(px, py - 1, 4.4, 0, TAU);
        x.save();
        x.shadowColor = 'rgba(150,212,240,0.7)';
        x.shadowBlur = 5;
        solid(x, fl, '#7ab8d8', { from: [px - 4, py - 5], to: [px + 4, py + 3], hi: 0.6, lo: 0.4, line: 1.2 });
        x.restore();
        x.strokeStyle = 'rgba(60,46,30,0.8)';
        x.lineWidth = 0.7;
        x.beginPath();
        x.moveTo(px - 4.4, py - 1);
        x.lineTo(px + 4.4, py - 1);
        x.moveTo(px, py - 5.4);
        x.lineTo(px, py + 3.4);
        x.stroke();
      } // the near floats in their netting
      return;
    }
    // the cone: apex upper left, the rim an ellipse lower right, seen a little from below
    const ax = -4,
      ay = -30,
      cx = 2,
      cy = exo ? 14 : 12,
      rx = exo ? 38 : 32,
      ry = exo ? 10 : 8.5,
      rot = -0.08,
      rim = (t) => [
        cx + Math.cos(t) * rx * Math.cos(rot) - Math.sin(t) * ry * Math.sin(rot),
        cy + Math.cos(t) * rx * Math.sin(rot) + Math.sin(t) * ry * Math.cos(rot)
      ];
    if (exo)
      for (const [fx, fy, l, a] of [
        [0, 20, 13, 0.1],
        [18, 26, 11, -0.3],
        [-12, 28, 10, 0.25]
      ])
        fish(fx, fy, l, a);
    const body = new Path2D();
    body.moveTo(ax, ay);
    body.quadraticCurveTo(cx - rx * 0.9, ay + 10, ...rim(Math.PI));
    for (let k = 0; k <= 24; k++) body.lineTo(...rim(Math.PI - (k / 24) * Math.PI));
    body.quadraticCurveTo(cx + rx * 0.9, ay + 10, ax, ay);
    body.closePath(); /* a bell, its sides bowed out */
    x.fillStyle = 'rgba(200,190,150,0.18)';
    x.fill(body);
    x.strokeStyle = 'rgba(214,202,166,0.9)';
    x.lineWidth = 0.95;
    const sp = exo ? 20 : 16;
    for (let k = 0; k <= sp; k++) {
      const t = Math.PI - (k / sp) * Math.PI,
        [px, py] = rim(t),
        bow = (px - cx) * 0.35;
      x.beginPath();
      x.moveTo(ax, ay);
      x.quadraticCurveTo((ax + px) / 2 + bow, (ay + py) / 2 - 2, px, py);
      x.stroke();
    }
    for (const u of [0.3, 0.48, 0.66, 0.84]) {
      x.beginPath();
      for (let k = 0; k <= 30; k++) {
        const t = Math.PI - (k / 30) * Math.PI,
          [px, py] = rim(t),
          bow = (px - cx) * 0.35 * 4 * u * (1 - u);
        const qx = ax + (px - ax) * u + bow,
          qy = ay + (py - ay) * u;
        k ? x.lineTo(qx, qy) : x.moveTo(qx, qy);
      }
      x.stroke();
    }
    x.strokeStyle = '#6a5a3e';
    x.lineWidth = 1.6;
    x.beginPath();
    for (let k = 0; k <= 40; k++) {
      const [px, py] = rim((k / 40) * TAU);
      k ? x.lineTo(px, py) : x.moveTo(px, py);
    }
    x.stroke();
    for (let k = 0; k < (exo ? 16 : 12); k++) {
      const [px, py] = rim((k / (exo ? 16 : 12)) * TAU),
        w = new Path2D();
      w.ellipse(px, py + 1.2, 2.2, 1.7, 0, 0, TAU);
      solid(x, w, '#5a5c5e', { from: [px - 2, py - 1], to: [px + 2, py + 3], hi: 0.5, line: 0.8 });
    } // the leads
    x.strokeStyle = '#5a4a32';
    x.lineWidth = 1.8;
    x.beginPath();
    x.moveTo(ax, ay);
    x.bezierCurveTo(ax - 8, ay - 4, ax - 14, ay - 8, ax - 22, ay - 8);
    x.stroke(); // the hand line
    x.beginPath();
    x.ellipse(ax - 25, ay - 8.5, 3.4, 2.4, 0.2, 0, TAU);
    x.stroke(); // its loop for the wrist
    const kn = new Path2D();
    kn.arc(ax, ay, 2.2, 0, TAU);
    solid(x, kn, '#8a7a5a', { line: 1 });
  },
  // Snatch: a gaff, a steel hook lashed to an ash handle; the exotic barbed, a fish on it; the legendary (Talon) a
  // grapple of three iron talons like a bird's foot closing on a fish, the talons sky-blue steel (reference: fishing gaffs)
  snatch(x, tier) {
    const leg = tier === 'legendary',
      exo = tier === 'exotic',
      steel = '#a4aaae';
    x.save();
    x.rotate(0.62); // the handle runs from the lower left up to the hook at the upper right
    bar(x, -44, 0, 12, 0, 7, '#8a6c48', { hi: 0.4 });
    for (let i = 0; i < 6; i++) {
      x.strokeStyle = '#2a2016';
      x.lineWidth = 1.2;
      x.beginPath();
      x.moveTo(4 + i * 2, -3.6);
      x.lineTo(6 + i * 2, 3.6);
      x.stroke();
    } // the lashing
    if (leg) {
      const fishP = new Path2D('M14 20C26 8 46 8 56 20C46 32 26 32 14 20Z');
      solid(x, fishP, '#b4bec2', { from: [30, 14], to: [30, 30], hi: 0.5, line: 1.4 });
      x.fillStyle = '#0a0b09';
      x.beginPath();
      x.arc(49, 18, 1.8, 0, TAU);
      x.fill();
      const tl = new Path2D('M14 20L4 12L5 28Z');
      solid(x, tl, '#9aa4a8', { line: 1.2 });
      const knuckle = new Path2D();
      knuckle.ellipse(16, 0, 6.5, 5.5, 0, 0, TAU);
      solid(x, knuckle, '#3e4448', { from: [10, -6], to: [22, 6], hi: 0.4, line: 1.6 });
      for (const [dx, a, l] of [
        [0, 0.35, 34],
        [2, 0.85, 30],
        [-2, 1.35, 26]
      ]) {
        x.save();
        x.translate(18 + dx, 0);
        x.rotate(a - 0.6);
        const t = new Path2D(`M0 -4.6C${l * 0.5} -7 ${l} 2 ${l * 0.98} 16C${l * 0.86} 11 ${l * 0.6} 5 0 4.6Z`);
        solid(x, t, GILT, { from: [0, -5], to: [l, 14], hi: 0.55, line: 1.5 });
        x.restore();
      } // three talons curling down round the fish
      x.restore();
      return;
    }
    // the hook: from the lashing a steel shank, round in a wide curve, the point turned back
    const hk = new Path2D();
    hk.moveTo(12, -2.4);
    hk.lineTo(26, -2.4);
    hk.bezierCurveTo(44, -2.4, 46, 22, 30, 22);
    hk.bezierCurveTo(24, 22, 20, 18, 20, 13);
    hk.lineTo(23, 14);
    hk.bezierCurveTo(24, 17, 26, 18, 30, 18);
    hk.bezierCurveTo(41, 18, 40, 2.4, 26, 2.4);
    hk.lineTo(12, 2.4);
    hk.closePath();
    solid(x, hk, steel, { from: [20, -4], to: [44, 22], hi: 0.55, wear: 8, seed: 61, line: 1.8 });
    x.fillStyle = '#e8ecee';
    x.beginPath();
    x.moveTo(20, 13);
    x.lineTo(17.5, 8.5);
    x.lineTo(23, 14);
    x.closePath();
    x.fill();
    x.strokeStyle = '#0a0b09';
    x.lineWidth = 1;
    x.stroke(); // the point
    if (exo) {
      x.fillStyle = steel;
      x.beginPath();
      x.moveTo(21, 15.5);
      x.lineTo(24.5, 20);
      x.lineTo(22.6, 16.4);
      x.closePath();
      x.fill();
      x.stroke(); // a barb
      x.save();
      x.translate(20, 32);
      x.rotate(-1.2);
      const f = new Path2D('M-14 0C-6 -8 8 -8 16 0C8 8 -6 8 -14 0Z');
      solid(x, f, '#b4bec2', { from: [0, -8], to: [0, 8], hi: 0.5, line: 1.3 });
      const tl = new Path2D('M-14 0L-21 -6L-20 6Z');
      solid(x, tl, '#9aa4a8', { line: 1.1 });
      x.fillStyle = '#0a0b09';
      x.beginPath();
      x.arc(10, -1, 1.3, 0, TAU);
      x.fill();
      x.restore();
    }
    x.restore();
  },
  // Ironskin: the breastplate of an old standard diving dress (the corselet): a copper bib with the neck ring and its
  // bolts, the brails along its lower edge with their wing nuts; dented, the tin worn through, a sky-blue light in its
  // seams (reference: a US Navy Mark V helmet and breastplate)
  ironskin(x) {
    // the breastplate's shoulders, then the helmet on it: a copper dome, the round front light in its brass ring with
    // its guard bars, two side lights, the neck ring bolted down; tinning worn through, dented; the light in its seams
    const plate = new Path2D('M-44 30C-42 14 -30 8 -16 6L16 6C30 8 42 14 44 30Z');
    solid(x, plate, '#8a5e40', { from: [-40, 6], to: [40, 30], hi: 0.35, wear: 24, seed: 72, line: 2.2 });
    for (let k = 0; k < 6; k++) {
      const px = -36 + k * 14.4,
        py = 26 - Math.sin((k / 5) * Math.PI) * 4;
      const wn = new Path2D(
        `M${px - 3.6} ${py}L${px - 1} ${py - 0.6}L${px} ${py - 2.4}L${px + 1} ${py - 0.6}L${px + 3.6} ${py}L${px + 1} ${py + 1.8}L${px - 1} ${py + 1.8}Z`
      );
      solid(x, wn, '#a4a298', { hi: 0.5, line: 0.9 });
    }
    const ring = new Path2D();
    ring.ellipse(0, 8, 24, 6, 0, 0, TAU);
    solid(x, ring, '#7a6a4c', { from: [-24, 2], to: [24, 14], hi: 0.5, line: 1.8 });
    const dome = new Path2D();
    dome.arc(0, -10, 24, Math.PI * 0.86, Math.PI * 0.14 + Math.PI * 2);
    dome.closePath();
    solid(x, dome, '#a06c46', { from: [-22, -34], to: [22, 12], hi: 0.45, wear: 34, seed: 73, line: 2.4 });
    x.save();
    x.clip(dome);
    x.fillStyle = 'rgba(206,210,204,0.2)';
    for (const [px, py, rr] of [
      [-14, -22, 7],
      [12, -4, 8]
    ]) {
      x.beginPath();
      x.ellipse(px, py, rr, rr * 0.6, 0.5, 0, TAU);
      x.fill();
    }
    x.restore();
    for (const sd of [-1, 1]) {
      const sp = new Path2D();
      sp.ellipse(sd * 19, -10, 4.2, 6.4, 0, 0, TAU);
      solid(x, sp, '#8a7a56', { hi: 0.5, line: 1.4 });
      x.fillStyle = '#10181c';
      x.beginPath();
      x.ellipse(sd * 19, -10, 2.6, 4.4, 0, 0, TAU);
      x.fill();
    } // side lights
    const fr = new Path2D();
    fr.arc(0, -10, 12.5, 0, TAU);
    solid(x, fr, '#9a8a5e', { from: [-12, -22], to: [12, 2], hi: 0.55, line: 2 });
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8;
      bolt(x, Math.cos(a) * 10.8, -10 + Math.sin(a) * 10.8, 1.1, '#6a5a40');
    }
    const gl = new Path2D();
    gl.arc(0, -10, 9, 0, TAU);
    {
      const g = x.createRadialGradient(-3, -14, 0, 0, -10, 9);
      g.addColorStop(0, '#2a4250');
      g.addColorStop(1, '#070c10');
      x.fillStyle = g;
      x.fill(gl);
    }
    x.fillStyle = 'rgba(206,232,244,0.55)';
    x.beginPath();
    x.ellipse(-3.4, -14, 2, 3.4, 0.5, 0, TAU);
    x.fill(); // the glass's reflection
    for (const bx of [-3.6, 3.6]) bar(x, bx, -18.4, bx, -1.6, 1.8, '#8a7a56', { line: 0.8, shine: false }); // the guard bars
    x.save();
    x.shadowColor = 'rgba(150,212,240,0.95)';
    x.shadowBlur = 6;
    x.strokeStyle = 'rgba(206,236,250,0.9)';
    x.lineWidth = 0.9;
    x.beginPath();
    x.ellipse(0, 8, 24.6, 6.6, 0, Math.PI * 0.05, Math.PI * 0.95);
    x.stroke();
    x.beginPath();
    x.arc(0, -10, 13.2, Math.PI * 0.6, Math.PI * 1.1);
    x.stroke();
    x.restore();
  },
  // Calm: the mirror of the Bloodmoon Heart (owner: "bloodmoon mirror is cool"): night, a pale moon low over still black
  // water, its road of light on the water unbroken, and far down the thing's eye shut, a thin line of red under its lid
  calm(x) {
    const R = 40.2,
      clip = new Path2D();
    clip.arc(0, 0, R, 0, TAU);
    x.save();
    x.clip(clip);
    {
      const sk = x.createLinearGradient(0, -40, 0, 8);
      sk.addColorStop(0, '#080c12');
      sk.addColorStop(1, '#1a2430');
      x.fillStyle = sk;
      x.fillRect(-R, -R, 2 * R, 2 * R);
    }
    {
      const hg = x.createRadialGradient(0, -12, 4, 0, -12, 30);
      hg.addColorStop(0, 'rgba(206,214,204,0.28)');
      hg.addColorStop(1, 'rgba(206,214,204,0)');
      x.fillStyle = hg;
      x.fillRect(-R, -R, 2 * R, 2 * R);
    }
    const moon = new Path2D();
    moon.arc(0, -12, 14, 0, TAU);
    solid(x, moon, '#d8d2bc', { from: [-12, -26], to: [12, 2], hi: 0.35, lo: 0.3, line: 0 });
    x.save();
    x.clip(moon);
    x.fillStyle = 'rgba(120,116,100,0.35)';
    for (const [cx, cy, cr] of [
      [-5, -16, 3.6],
      [5, -8, 2.8],
      [-1, -5, 2],
      [6, -18, 1.6]
    ]) {
      x.beginPath();
      x.arc(cx, cy, cr, 0, TAU);
      x.fill();
    }
    x.restore();
    {
      const sea = new Path2D();
      sea.rect(-44, 4, 88, 44);
      const g = x.createLinearGradient(0, 4, 0, 40);
      g.addColorStop(0, '#16222c');
      g.addColorStop(0.5, '#0a1218');
      g.addColorStop(1, '#05080c');
      x.fillStyle = g;
      x.fill(sea);
    }
    x.strokeStyle = 'rgba(214,220,206,0.55)';
    x.lineWidth = 0.9;
    x.beginPath();
    x.moveTo(-44, 4);
    x.lineTo(44, 4);
    x.stroke(); // the water's line, dead still
    x.strokeStyle = 'rgba(222,226,212,0.7)';
    x.lineWidth = 0.9;
    for (const [y, w] of [
      [7, 10],
      [10, 12],
      [13, 13],
      [17, 14],
      [22, 15]
    ]) {
      x.beginPath();
      x.moveTo(-w / 2, y);
      x.lineTo(w / 2, y);
      x.stroke();
    } // the moon's road, unbroken
    // the eye, shut, far down: a heavy lid, its lashes down, the red just showing under it
    x.save();
    x.translate(0, 31);
    x.lineCap = 'round';
    x.save();
    x.shadowColor = 'rgba(200,34,43,0.9)';
    x.shadowBlur = 5;
    x.strokeStyle = 'rgba(200,34,43,0.7)';
    x.lineWidth = 0.9;
    x.beginPath();
    x.moveTo(-9, 0.2);
    x.quadraticCurveTo(0, 4, 9, 0.2);
    x.stroke();
    x.restore();
    x.strokeStyle = '#2a3238';
    x.lineWidth = 1.6;
    x.beginPath();
    x.moveTo(-10, -0.4);
    x.quadraticCurveTo(0, 4.2, 10, -0.4);
    x.stroke();
    for (const lx of [-6, -2, 2, 6]) {
      x.beginPath();
      x.moveTo(lx, 2.6);
      x.lineTo(lx * 1.15, 5.4);
      x.stroke();
    }
    x.restore();
    x.restore();
    x.strokeStyle = 'rgba(0,0,0,0.6)';
    x.lineWidth = 2.2;
    x.beginPath();
    x.arc(0, 0, R, 0, TAU);
    x.stroke();
    x.strokeStyle = 'rgba(160,214,240,0.6)';
    x.lineWidth = 0.7;
    x.beginPath();
    x.arc(0, 0, R - 1.1, 0, TAU);
    x.stroke(); // its lip, sky blue for a legendary
  },
  // Lure: an old lure on its line, a glass body lit inside with the living light, a treble hook under it, small fish
  // turning in to it; the legendary (Tidecall) a triton's conch, blown, a school answering (reference: Charonia tritonis)
  tidecall(x, tier) {
    const leg = tier === 'legendary',
      exo = tier === 'exotic';
    const minnow = (fx, fy, l, a, al = 1) => {
      x.save();
      x.globalAlpha = al;
      x.translate(fx, fy);
      x.rotate(a);
      const b = new Path2D(
        `M${l / 2} 0C${l * 0.2} ${-l * 0.22} ${-l * 0.25} ${-l * 0.16} ${-l / 2} 0L${-l * 0.68} ${-l * 0.18}L${-l * 0.62} 0L${-l * 0.68} ${l * 0.18}L${-l / 2} 0C${-l * 0.25} ${l * 0.16} ${l * 0.2} ${l * 0.22} ${l / 2} 0Z`
      );
      solid(x, b, '#a8b4b8', { from: [0, -l * 0.22], to: [0, l * 0.22], hi: 0.5, lo: 0.6, line: 1 });
      x.fillStyle = '#0a0b09';
      x.beginPath();
      x.arc(l * 0.3, -l * 0.04, Math.max(0.7, l * 0.05), 0, TAU);
      x.fill();
      x.restore();
    };
    if (leg) {
      // the triton's conch, mouth to the right, its long stepped spire to the left: tan with brown crescent mottles,
      // the flared lip pale with dark ridges across it, the mouth glowing a deep orange-brown
      x.save();
      x.translate(-4, 2);
      x.rotate(-0.22);
      const body = new Path2D('M-46 -2L-30 -9C-18 -18 4 -22 16 -18C28 -14 32 -6 30 2C26 12 14 16 0 15C-14 14 -24 8 -30 5Z');
      solid(x, body, '#c0a078', { from: [-30, -20], to: [30, 16], hi: 0.4, wear: 16, seed: 81, line: 2.2 });
      x.save();
      x.clip(body);
      const mr = rnd(82);
      for (let i = 0; i < 22; i++) {
        const px = -40 + mr() * 66,
          py = -16 + mr() * 30;
        x.fillStyle = 'rgba(92,54,28,0.75)';
        x.beginPath();
        x.arc(px, py, 2 + mr() * 2.6, 0.2, Math.PI * 1.2);
        x.arc(px + 1.2, py - 1, 1.6 + mr() * 2, Math.PI * 1.2, 0.2, true);
        x.fill();
      } // crescent mottles
      x.strokeStyle = 'rgba(60,36,18,0.6)';
      x.lineWidth = 1.2;
      for (const k of [-36, -28, -19, -8, 4]) {
        x.beginPath();
        x.moveTo(k, -14);
        x.bezierCurveTo(k + 3, -4, k + 2, 6, k - 1, 14);
        x.stroke();
      }
      x.restore(); // the whorls' sutures
      const lip = new Path2D('M14 -19C30 -22 44 -8 42 6C40 16 28 21 16 15C25 8 27 -6 14 -19Z');
      solid(x, lip, '#e4d2b4', { from: [16, -19], to: [42, 16], hi: 0.5, line: 1.8 });
      x.strokeStyle = 'rgba(70,40,24,0.8)';
      x.lineWidth = 1.2;
      for (let k = 0; k < 6; k++) {
        const t = k / 5,
          px = 22 + Math.sin(t * Math.PI) * 6 + t * 4,
          py = -14 + t * 26;
        x.beginPath();
        x.moveTo(px, py);
        x.lineTo(px + 5, py + 0.4);
        x.stroke();
      } // ridges on the lip
      {
        const g = x.createRadialGradient(22, -1, 0, 22, -1, 10);
        g.addColorStop(0, '#9a4a24');
        g.addColorStop(1, '#3a1a10');
        x.fillStyle = g;
        x.beginPath();
        x.ellipse(21, -1, 5.4, 10, 0.15, 0, TAU);
        x.fill();
      }
      x.restore();
      x.strokeStyle = 'rgba(206,236,250,0.7)';
      x.lineWidth = 1.6;
      for (const r of [10, 17, 24]) {
        x.beginPath();
        x.arc(38, -2, r, -0.7, 0.7);
        x.stroke();
      } // the call going out
      for (const [fx, fy, l, a] of [
        [30, -32, 10, 2.6],
        [42, -24, 9, 2.9],
        [26, 28, 10, -2.7],
        [40, 22, 9, -2.9]
      ])
        minnow(fx, fy, l, a);
      return;
    }
    // the line from above, the lure hanging on it, lit from inside
    x.strokeStyle = 'rgba(206,214,210,0.6)';
    x.lineWidth = 0.9;
    x.beginPath();
    x.moveTo(-2, -26);
    x.lineTo(0, -16);
    x.stroke(); /* a short line, so the lure is not shrunk to fit a tall picture */
    const sw = new Path2D();
    sw.arc(0, -15, 2.2, 0, TAU);
    solid(x, sw, '#8a8a80', { line: 0.9 }); // the swivel
    const lure = new Path2D('M0 -12C7 -10 9 2 0 14C-9 2 -7 -10 0 -12Z');
    x.save();
    x.shadowColor = 'rgba(150,212,240,1)';
    x.shadowBlur = exo ? 16 : 10;
    const lg = x.createRadialGradient(-1, -2, 0, 0, 0, 12);
    lg.addColorStop(0, '#f4fbff');
    lg.addColorStop(0.4, '#9ad0ec');
    lg.addColorStop(1, '#2a5a76');
    x.fillStyle = lg;
    x.fill(lure);
    x.restore();
    x.strokeStyle = '#0a0b09';
    x.lineWidth = 1.4;
    x.stroke(lure);
    x.fillStyle = 'rgba(255,255,255,0.8)';
    x.beginPath();
    x.ellipse(-2.6, -4, 1.2, 3.2, 0.2, 0, TAU);
    x.fill();
    // the treble hook
    x.strokeStyle = '#8a8e90';
    x.lineWidth = 1.5;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(0, 14);
    x.lineTo(0, 20);
    x.stroke();
    for (const a of [-1, 0, 1]) {
      x.beginPath();
      x.moveTo(0, 20);
      x.quadraticCurveTo(a * 6, 26, a * 5 + (a ? 0 : 3), 21);
      x.stroke();
    }
    const fs = exo
      ? [
          [-26, -8, 13, 0.2],
          [24, 6, 12, Math.PI - 0.2],
          [-22, 16, 11, -0.3],
          [26, -14, 10, Math.PI + 0.3]
        ]
      : [
          [-24, -4, 13, 0.15],
          [24, 8, 12, Math.PI - 0.2]
        ];
    for (const [fx, fy, l, a] of fs) minnow(fx, fy, l, a);
  }
});

Object.assign(ABIL_ART, {
  // Nacre: a pearl oyster opened, its rough brown outer shell, the inside lined with nacre (a cool, faintly shifting
  // sheen, never a rainbow), the pearl in its flesh catching the light (reference: Pinctada margaritifera)
  nacre(x) {
    const lower = new Path2D('M-38 6C-36 26 -10 34 10 32C30 30 40 18 38 4C24 14 -22 16 -38 6Z');
    solid(x, lower, '#6a5640', { from: [0, 4], to: [0, 32], hi: 0.3, wear: 30, seed: 91, line: 2.2 });
    const inner = new Path2D('M-34 6C-20 14 22 12 34 4C28 -2 -28 -2 -34 6Z');
    {
      const g = x.createLinearGradient(-30, -2, 30, 14);
      g.addColorStop(0, '#c8d0d4');
      g.addColorStop(0.35, '#e8e2dc');
      g.addColorStop(0.6, '#b8c4d0');
      g.addColorStop(1, '#d4ccc8');
      x.fillStyle = g;
      x.fill(inner);
      x.strokeStyle = '#2a241c';
      x.lineWidth = 1.4;
      x.stroke(inner);
    }
    const flesh = new Path2D();
    flesh.ellipse(0, 5, 18, 5, 0, 0, TAU);
    x.fillStyle = 'rgba(176,160,150,0.7)';
    x.fill(flesh);
    const upper = new Path2D('M-36 2C-40 -20 -14 -34 8 -34C28 -32 40 -18 36 0C24 -8 -22 -8 -36 2Z');
    solid(x, upper, '#7a644a', { from: [-30, -34], to: [30, 2], hi: 0.35, wear: 34, seed: 92, line: 2.2 });
    x.save();
    x.clip(upper);
    x.strokeStyle = 'rgba(40,30,20,0.55)';
    x.lineWidth = 1.3;
    for (let k = 0; k < 6; k++) {
      x.beginPath();
      x.ellipse(0, 4, 12 + k * 6, 8 + k * 6, 0, Math.PI * 1.05, Math.PI * 1.95);
      x.stroke();
    }
    x.restore(); // its growth layers
    x.save();
    x.clip(upper);
    const ug = x.createLinearGradient(0, -6, 0, 2);
    ug.addColorStop(0, 'rgba(200,210,216,0)');
    ug.addColorStop(1, 'rgba(210,214,220,0.75)');
    x.fillStyle = ug;
    x.fillRect(-40, -8, 80, 12);
    x.restore(); // the nacre at its inner edge
    const pearl = new Path2D();
    pearl.arc(2, 3, 7, 0, TAU);
    x.save();
    x.shadowColor = 'rgba(236,240,244,0.8)';
    x.shadowBlur = 8;
    const pg = x.createRadialGradient(-0.5, 0.5, 0.5, 2, 3, 7);
    pg.addColorStop(0, '#ffffff');
    pg.addColorStop(0.5, '#e4e2dc');
    pg.addColorStop(1, '#9a9a98');
    x.fillStyle = pg;
    x.fill(pearl);
    x.restore();
    x.strokeStyle = 'rgba(30,26,20,0.8)';
    x.lineWidth = 1;
    x.stroke(pearl);
  },
  // Shoal: the game's own silver schooling fish, wheeling as one in an arc, the far ones darker; denser at the exotic,
  // their flanks flashing as they turn; the legendary (Silverstorm) the game's own deep anglerfish, lure lit, in front of
  // the school swirling round it as one silver mass
  shoal(x, tier) {
    const leg = tier === 'legendary',
      exo = tier === 'exotic';
    if (leg) {
      const ring = (front) => {
        for (let i = 0; i < 14; i++) {
          const a = -Math.PI * 0.1 + (i / 14) * TAU,
            py0 = Math.sin(a);
          if (py0 > 0.1 !== front) continue;
          const rr = 27 + (i % 3) * 3,
            px = Math.cos(a) * rr * 1.1,
            py = py0 * rr * 0.62;
          animal(x, 'school', px, py, 26 - (i % 3) * 2, a + Math.PI / 2, false, front ? 0.05 : 0.3);
        }
      };
      ring(false);
      x.save();
      x.shadowColor = 'rgba(150,212,240,0.55)';
      x.shadowBlur = 12;
      animal(x, 'angler', 0, -2, 62, 0, false, 0);
      x.restore();
      ring(true); // the school swirling round it, behind and in front
      return;
    }
    // a school in formation: all heading up to the right, side by side in staggered rows, the far rows a little darker
    const P = exo
      ? [
          [-22, 14, 0.2],
          [-6, 20, 0.05],
          [-14, -2, 0.25],
          [2, 4, 0.1],
          [-4, -18, 0.3],
          [12, -12, 0.15]
        ]
      : [
          [-12, 14, 0.05],
          [-4, -2, 0.15],
          [4, -18, 0.25]
        ];
    for (const [px, py, d] of P.slice().sort((a, b) => b[2] - a[2])) animal(x, 'school', px, py, exo ? 34 : 42, -0.42 + (px % 3) * 0.02, false, d);
    if (exo) {
      x.strokeStyle = 'rgba(236,244,248,0.85)';
      x.lineWidth = 1.2;
      x.lineCap = 'round';
      for (const [px, py, a] of [
        [18, -10, -0.6],
        [24, 6, 0.4],
        [6, -24, -1.2]
      ]) {
        x.beginPath();
        x.moveTo(px - Math.cos(a) * 4, py - Math.sin(a) * 4);
        x.lineTo(px + Math.cos(a) * 4, py + Math.sin(a) * 4);
        x.stroke();
      }
    } // flashes off their flanks
  },
  // Revel: ship's lanterns, brass frames round coloured glass (oxblood, sea green, sky blue, bone), lit; one at the
  // unique, three hung on a line at the exotic, five on a garland at the legendary (Carnival)
  revel(x, tier) {
    const n = tier === 'legendary' ? 5 : tier === 'exotic' ? 3 : 1,
      cols = ['#b85a48', '#6aa08a', '#7ab8d8', '#d8cba8', '#9a7ab8'];
    const lantern = (lx, ly, sc, col) => {
      x.save();
      x.translate(lx, ly);
      x.scale(sc, sc);
      x.save();
      x.shadowColor = col;
      x.shadowBlur = 14;
      const gl = new Path2D();
      gl.roundRect(-8, -10, 16, 20, 4);
      const g = x.createRadialGradient(0, 0, 0, 0, 0, 12);
      g.addColorStop(0, '#fffaf0');
      g.addColorStop(0.45, col);
      g.addColorStop(1, mix(col, '#000', 0.4));
      x.fillStyle = g;
      x.fill(gl);
      x.restore();
      x.strokeStyle = '#0a0b09';
      x.lineWidth = 1.2;
      x.strokeRect(-8, -10, 16, 20);
      for (const bx of [-8, 8]) bar(x, bx, -11, bx, 11, 2.4, '#8a7448', { line: 0.8, shine: false }); // its brass posts
      const cap = new Path2D('M-10 -10L10 -10L6 -16L-6 -16Z');
      solid(x, cap, '#7a6440', { hi: 0.4, line: 1.2 });
      const base = new Path2D('M-10 10L10 10L8 14L-8 14Z');
      solid(x, base, '#6a5434', { line: 1.2 });
      x.strokeStyle = '#6a5434';
      x.lineWidth = 1.6;
      x.beginPath();
      x.arc(0, -18, 3, Math.PI, TAU);
      x.stroke(); // its bail
      x.restore();
    };
    if (n === 1) {
      lantern(0, 4, 1.9, cols[0]);
      return;
    }
    const sag = (t) => -24 + Math.sin(t * Math.PI) * 14,
      xs = (t) => -42 + t * 84;
    x.strokeStyle = '#3a3026';
    x.lineWidth = 1.4;
    x.beginPath();
    for (let k = 0; k <= 20; k++) {
      const t = k / 20;
      k ? x.lineTo(xs(t), sag(t)) : x.moveTo(xs(t), sag(t));
    }
    x.stroke(); // the line they hang from
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      x.strokeStyle = '#3a3026';
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(xs(t), sag(t));
      x.lineTo(xs(t), sag(t) + 6);
      x.stroke();
      lantern(xs(t), sag(t) + 6 + 16 * (n === 3 ? 1.15 : 0.95), n === 3 ? 1.15 : 0.95, cols[i]);
    }
  },
  // Siphon: the game's own Humboldt squid filling the coin, jetting mantle first up to the right, through the billow of
  // ink it leaves; the exotic flushed dark in alarm, its jet showing; the legendary (Kraken) the game's own colossal
  // squid, hung mantle up with its arms reaching down, its eye lit from within
  siphon(x, tier) {
    const ink = (px, py, rr, a) => {
      const g = x.createRadialGradient(px, py, 0, px, py, rr);
      g.addColorStop(0, `rgba(10,8,12,${a})`);
      g.addColorStop(0.65, `rgba(16,14,20,${a * 0.7})`);
      g.addColorStop(1, 'rgba(16,14,20,0)');
      x.fillStyle = g;
      x.beginPath();
      x.arc(px, py, rr, 0, TAU);
      x.fill();
    };
    if (tier === 'legendary') {
      // a picture of the deep set into the coin, as Calm is: the colossal squid crossing it large on a slant, cut by the
      // rim, its eye lit from within, a few pinpricks of living light in the dark round it
      const Rr = 40.2,
        clip = new Path2D();
      clip.arc(0, 0, Rr, 0, TAU);
      x.save();
      x.clip(clip);
      {
        const g = x.createRadialGradient(-6, -8, 2, 0, 0, Rr);
        g.addColorStop(0, '#16242e');
        g.addColorStop(1, '#05080c');
        x.fillStyle = g;
        x.fillRect(-Rr, -Rr, 2 * Rr, 2 * Rr);
      }
      for (const [px, py, rr] of [
        [30, 18, 14],
        [22, 30, 12]
      ])
        ink(px, py, rr, 0.7);
      const L = 120,
        A = 0.62,
        im = ski('colossal');
      animal(x, 'colossal', 4, 2, L, A, false, 0); // arms (the picture's left) trailing down to the lower left
      if (im) {
        const ux = (0.484 - 0.5) * L,
          uy = ((0.431 - 0.5) * L * im.naturalHeight) / im.naturalWidth,
          ex = 4 + ux * Math.cos(A) - uy * Math.sin(A),
          ey = 2 + ux * Math.sin(A) + uy * Math.cos(A);
        x.save();
        x.globalCompositeOperation = 'lighter';
        const g = x.createRadialGradient(ex, ey, 0, ex, ey, 10);
        g.addColorStop(0, 'rgba(206,236,250,0.95)');
        g.addColorStop(0.35, 'rgba(120,190,230,0.55)');
        g.addColorStop(1, 'rgba(90,154,192,0)');
        x.fillStyle = g;
        x.beginPath();
        x.arc(ex, ey, 10, 0, TAU);
        x.fill();
        x.restore();
      }
      x.fillStyle = 'rgba(206,236,250,0.9)';
      for (const [px, py] of [
        [-24, -20],
        [-30, 4],
        [20, -28],
        [-10, -32],
        [28, -6]
      ]) {
        x.beginPath();
        x.arc(px, py, 0.7, 0, TAU);
        x.fill();
      }
      x.restore();
      x.strokeStyle = 'rgba(0,0,0,0.6)';
      x.lineWidth = 2.2;
      x.beginPath();
      x.arc(0, 0, Rr, 0, TAU);
      x.stroke();
      x.strokeStyle = 'rgba(160,214,240,0.6)';
      x.lineWidth = 0.7;
      x.beginPath();
      x.arc(0, 0, Rr - 1.1, 0, TAU);
      x.stroke();
      return;
    }
    const exo = tier === 'exotic',
      r = rnd(exo ? 110 : 111);
    for (let i = 0; i < (exo ? 8 : 5); i++) {
      const t = i / 6;
      ink(-22 - t * 18 + (r() - 0.5) * 8, 18 + t * 12 + (r() - 0.5) * 10, 8 + r() * 8, exo ? 0.75 : 0.6);
    } // the ink behind, lower left
    // the Humboldt's picture has its mantle at the left: turned so the mantle leads up to the right, arms trailing back
    x.save();
    x.rotate(-0.62);
    animal(x, 'squid', 2, 0, 86, 0, true, exo ? 0.3 : 0);
    x.restore();
    if (exo) {
      x.strokeStyle = 'rgba(214,230,232,0.6)';
      x.lineWidth = 1.3;
      x.lineCap = 'round';
      for (const k of [0, 1, 2]) {
        x.beginPath();
        x.moveTo(-14 - k * 5, 16 + k * 3);
        x.lineTo(-26 - k * 7, 24 + k * 5);
        x.stroke();
      }
    } // its jet
  }
});
// (7.4.19, owner) a mythical's coin: its own picture (the scroll's mythical emblem), painted in ember on the coin, lit
// from above with a dark edge under it, then the oxblood rim
export function paintMythCoin(x, mask) {
  const c = document.createElement('canvas');
  c.width = c.height = mask.width;
  const t = c.getContext('2d');
  t.drawImage(mask, 0, 0);
  t.globalCompositeOperation = 'source-in';
  const g = t.createLinearGradient(0, 0, c.width * 0.4, c.height);
  g.addColorStop(0, '#ffd2a8');
  g.addColorStop(0.45, '#e8875a');
  g.addColorStop(1, '#8a2e1a');
  t.fillStyle = g;
  t.fillRect(0, 0, c.width, c.height);
  const sh = document.createElement('canvas');
  sh.width = sh.height = mask.width;
  const s2 = sh.getContext('2d');
  s2.drawImage(mask, 0, 0);
  s2.globalCompositeOperation = 'source-in';
  s2.fillStyle = '#1a0604';
  s2.fillRect(0, 0, sh.width, sh.height);
  x.save();
  x.globalAlpha = 0.8;
  x.drawImage(sh, -46.5, -45, 96, 96);
  x.globalAlpha = 1;
  x.shadowColor = 'rgba(255,120,70,0.55)';
  x.shadowBlur = 8;
  x.drawImage(c, -48, -48, 96, 96);
  x.restore();
  mythRim(x);
}
// (9.17.7, owner: "keep the same orientation design as the legendary... just improve the detail... and of course, the
// ornamentation"; "if you make a wave, it shouldn't stop in the coin... continue towards the bottom curve") Hearts painted
// as pictures on the coin, drawn at the coin's size inside its inner circle (r 40), so their water runs to its edge
export const HEART_ART = {
  mend(x) {
    // (9.17.7) the Lifeblood Heart: the Mend picture taken further, set into the coin on a deep red field that glows behind the wound
    const R = 40.2,
      clip = new Path2D();
    clip.arc(0, 0, R, 0, TAU);
    x.save();
    x.clip(clip);
    {
      const g = x.createRadialGradient(0, 6, 2, 0, 4, R);
      g.addColorStop(0, '#5a1412');
      g.addColorStop(0.55, '#2a0a0a');
      g.addColorStop(1, '#120606');
      x.fillStyle = g;
      x.fillRect(-R, -R, 2 * R, 2 * R);
    }
    x.strokeStyle = 'rgba(120,30,26,0.35)';
    x.lineWidth = 0.5;
    for (let k = 0; k < 14; k++) {
      x.beginPath();
      x.arc(0, 4, 8 + k * 2.6, 0, TAU);
      x.stroke();
    } // the field engraved in rings round the wound
    x.save();
    x.translate(-4, 4);
    x.scale(1.02, 1.02);
    ABIL_ART.mend(x, 'mythical');
    x.restore();
    x.restore();
    x.strokeStyle = 'rgba(0,0,0,0.6)';
    x.lineWidth = 2.2;
    x.beginPath();
    x.arc(0, 0, R, 0, TAU);
    x.stroke();
    x.strokeStyle = 'rgba(214,220,226,0.75)';
    x.lineWidth = 0.7;
    x.beginPath();
    x.arc(0, 0, R - 1.1, 0, TAU);
    x.stroke();
  },
  tidewarden(x) {
    const R = 40.2,
      clip = new Path2D();
    clip.arc(0, 0, R, 0, TAU);
    x.save();
    x.clip(clip);
    // the sky: a dusk going to deep red at the left, where the red water lies, dark over the crest
    {
      const sk = x.createLinearGradient(-40, 0, 30, -30);
      sk.addColorStop(0, '#4a0e0c');
      sk.addColorStop(0.45, '#26100e');
      sk.addColorStop(1, '#101418');
      x.fillStyle = sk;
      x.fillRect(-R, -R, 2 * R, 2 * R);
    }
    // a low red sun at the left, behind the wave's foot, its light laid on the water under it
    {
      const sg = x.createRadialGradient(-22, 6, 0, -22, 6, 20);
      sg.addColorStop(0, 'rgba(220,70,50,0.55)');
      sg.addColorStop(1, 'rgba(160,30,24,0)');
      x.fillStyle = sg;
      x.fillRect(-R, -R, 2 * R, 2 * R);
      const sun = new Path2D();
      sun.arc(-22, 7, 9.5, 0, TAU);
      solid(x, sun, '#a82820', { from: [-30, -2], to: [-14, 16], hi: 0.35, lo: 0.35, line: 0 });
    }
    // the sea below, filling the coin's lower curve: dark, with red glints off the sun
    {
      const sea = new Path2D('M-44 16C-26 12 -10 18 6 14C20 11 32 15 44 12L44 44L-44 44Z');
      const g = x.createLinearGradient(0, 12, 0, 40);
      g.addColorStop(0, '#24465c');
      g.addColorStop(1, '#0c1822');
      x.fillStyle = g;
      x.fill(sea);
      x.strokeStyle = 'rgba(214,90,70,0.6)';
      x.lineWidth = 0.8;
      for (const [a, b, w] of [
        [-34, 18, 8],
        [-26, 21, 6],
        [-30, 24, 5],
        [-18, 19, 4]
      ]) {
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(a + w, b);
        x.stroke();
      }
      x.strokeStyle = 'rgba(190,214,226,0.25)';
      x.lineWidth = 0.7;
      for (const [a, b, w] of [
        [-6, 26, 12],
        [8, 31, 14],
        [-14, 33, 10],
        [2, 37, 16]
      ]) {
        x.beginPath();
        x.moveTo(a, b);
        x.quadraticCurveTo(a + w / 2, b - 1.2, a + w, b);
        x.stroke();
      }
    }
    // the wave: the legendary's own curl, larger, its foot running down into the sea and out to the coin's edge
    x.save();
    x.translate(4, 0);
    x.scale(0.88, 0.88);
    const wave = new Path2D(
      'M60 60L60 -6C46 -40 6 -48 -14 -32C-27 -22 -25 -4 -12 -4C-2 -4 -2 -18 8 -18C22 -18 26 4 14 18C4 30 -20 34 -60 40L-60 60Z'
    );
    {
      const g = x.createLinearGradient(-10, -40, 30, 40);
      g.addColorStop(0, '#7aa2b6');
      g.addColorStop(0.22, '#4a7c98');
      g.addColorStop(0.55, '#2e5874');
      g.addColorStop(1, '#122838');
      x.fillStyle = g;
      x.fill(wave);
    }
    x.save();
    x.clip(wave);
    // the lip where the light comes through it, pale under the crest
    {
      const lg = x.createRadialGradient(14, -30, 2, 14, -30, 22);
      lg.addColorStop(0, 'rgba(176,206,214,0.55)');
      lg.addColorStop(1, 'rgba(176,206,214,0)');
      x.fillStyle = lg;
      x.fillRect(-60, -60, 120, 120);
    }
    // the hollow of the curl in shadow, a little of the red sky caught on its inner face
    {
      const hg = x.createRadialGradient(4, -10, 1, 4, -10, 16);
      hg.addColorStop(0, 'rgba(8,16,24,0.75)');
      hg.addColorStop(0.7, 'rgba(8,16,24,0.25)');
      hg.addColorStop(1, 'rgba(8,16,24,0)');
      x.fillStyle = hg;
      x.fillRect(-60, -60, 120, 120);
      x.strokeStyle = 'rgba(190,70,54,0.45)';
      x.lineWidth = 1.2;
      x.beginPath();
      x.moveTo(-8, -6);
      x.bezierCurveTo(-4, -2, 6, -4, 8, -14);
      x.stroke();
    }
    // streaks along the face, following its curve (never across it)
    x.lineCap = 'round';
    for (const [k, a] of [
      [0, 0.32],
      [5, 0.24],
      [10, 0.2],
      [15, 0.14],
      [21, 0.1]
    ]) {
      x.strokeStyle = `rgba(206,228,236,${a})`;
      x.lineWidth = 0.9;
      x.beginPath();
      x.moveTo(52 - k * 0.3, -4 + k * 0.6);
      x.bezierCurveTo(48 - k, 22 - k * 0.3, 20 - k, 30 + k * 0.2, -40 + k, 40 + k * 0.2);
      x.stroke();
    }
    x.restore();
    x.strokeStyle = 'rgba(6,10,14,0.9)';
    x.lineWidth = 1.6;
    x.stroke(wave);
    // the crest's foam: a thick white edge thinning down the lip, laced with small breaks, spray thrown off the curl
    x.lineCap = 'round';
    x.strokeStyle = 'rgba(232,242,246,0.92)';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(-12, -4);
    x.bezierCurveTo(-24, -6, -25, -22, -12, -31);
    x.bezierCurveTo(4, -44, 38, -40, 52, -10);
    x.stroke();
    x.fillStyle = 'rgba(236,246,250,0.9)';
    const fr = rnd(41);
    for (let i = 0; i < 16; i++) {
      const t = fr(),
        a = Math.PI * (1.08 + t * 0.9),
        rr = 31 + fr() * 6,
        px = 14 + Math.cos(a) * rr,
        py = -10 + Math.sin(a) * rr;
      x.beginPath();
      x.ellipse(px, py, 0.6 + fr() * 1.3, 0.5 + fr() * 0.9, a, 0, TAU);
      x.fill();
    }
    {
      const sp = rnd(77);
      x.fillStyle = 'rgba(232,242,246,0.85)';
      for (let i = 0; i < 9; i++) {
        const px = -26 - sp() * 8,
          py = -6 - sp() * 20;
        x.beginPath();
        x.ellipse(px, py, 0.5 + sp() * 0.9, 0.4 + sp() * 0.5, sp() * 3, 0, TAU);
        x.fill();
      }
    } // spray flung off the falling lip, uneven drops
    x.restore();
    // the Warden's closed eye, inlaid in silver in the dark water at the wave's foot, its lashes down
    x.save();
    x.translate(10, 27);
    const ey = new Path2D();
    ey.moveTo(-9, 0);
    ey.quadraticCurveTo(0, 6, 9, 0);
    x.lineCap = 'round';
    x.strokeStyle = '#0a0d10';
    x.lineWidth = 3.2;
    x.stroke(ey);
    for (const lx of [-5, 0, 5]) {
      x.beginPath();
      x.moveTo(lx, 2.6 + (lx ? 0 : 0.4));
      x.lineTo(lx * 1.15, 6.4);
      x.stroke();
    }
    x.strokeStyle = '#dcdcd4';
    x.lineWidth = 1.8;
    x.stroke(ey);
    for (const lx of [-5, 0, 5]) {
      x.beginPath();
      x.moveTo(lx, 2.6 + (lx ? 0 : 0.4));
      x.lineTo(lx * 1.15, 6.4);
      x.stroke();
    }
    x.restore();
    x.restore();
    // the bezel: the picture set into the coin, a dark seat and a fine silver lip
    x.strokeStyle = 'rgba(0,0,0,0.6)';
    x.lineWidth = 2.2;
    x.beginPath();
    x.arc(0, 0, R, 0, TAU);
    x.stroke();
    x.strokeStyle = 'rgba(214,220,226,0.75)';
    x.lineWidth = 0.7;
    x.beginPath();
    x.arc(0, 0, R - 1.1, 0, TAU);
    x.stroke();
    // starlight pinpricks at the crest
    const gl = (px, py, r) => {
      x.fillStyle = '#f4faff';
      x.beginPath();
      for (let k = 0; k < 8; k++) {
        const ang = (k * Math.PI) / 4 - Math.PI / 2,
          rr = k % 2 ? r * 0.16 : k % 4 ? r * 0.55 : r;
        x.lineTo(px + Math.cos(ang) * rr, py + Math.sin(ang) * rr);
      }
      x.closePath();
      x.fill();
    };
    gl(-9, -36, 3.2);
    gl(30, -30, 2.4);
    gl(-24, -12, 2);
  }
};
// (9.18.0) the Bloodmoon Heart painted on the coin, as the Warden's is: night, a huge red moon low over the sea, its
// light laid on the water as a red road that runs to the coin's edge, the water under it turning red, fish rushing in,
// and deep down the thing's eye opening
HEART_ART.bloodmoon = (x) => {
  const R = 40.2,
    clip = new Path2D();
  clip.arc(0, 0, R, 0, TAU);
  x.save();
  x.clip(clip);
  {
    const sk = x.createLinearGradient(0, -40, 0, 8);
    sk.addColorStop(0, '#0a0c12');
    sk.addColorStop(1, '#2a0e0e');
    x.fillStyle = sk;
    x.fillRect(-R, -R, 2 * R, 2 * R);
  }
  {
    const hg = x.createRadialGradient(0, -12, 4, 0, -12, 34);
    hg.addColorStop(0, 'rgba(160,30,24,0.5)');
    hg.addColorStop(1, 'rgba(160,30,24,0)');
    x.fillStyle = hg;
    x.fillRect(-R, -R, 2 * R, 2 * R);
  }
  const moon = new Path2D();
  moon.arc(0, -12, 17, 0, TAU);
  solid(x, moon, '#a42a22', { from: [-14, -28], to: [14, 4], hi: 0.35, lo: 0.4, line: 0 });
  x.save();
  x.clip(moon);
  x.fillStyle = 'rgba(60,8,8,0.45)';
  for (const [cx, cy, cr] of [
    [-6, -18, 4.5],
    [6, -8, 3.4],
    [-2, -4, 2.4],
    [8, -20, 2]
  ]) {
    x.beginPath();
    x.arc(cx, cy, cr, 0, TAU);
    x.fill();
  }
  x.restore(); // its seas
  {
    const sea = new Path2D('M-44 4C-26 1 -12 6 0 3C14 0 28 5 44 2L44 44L-44 44Z');
    const g = x.createLinearGradient(0, 2, 0, 40);
    g.addColorStop(0, '#3a1412');
    g.addColorStop(0.5, '#200a0a');
    g.addColorStop(1, '#0c0608');
    x.fillStyle = g;
    x.fill(sea);
  }
  x.strokeStyle = 'rgba(220,70,54,0.75)';
  x.lineWidth = 1;
  for (const [y, w] of [
    [6, 14],
    [10, 18],
    [14, 22],
    [19, 26],
    [25, 30],
    [32, 34]
  ]) {
    x.beginPath();
    x.moveTo(-w / 2 + Math.sin(y) * 2, y);
    x.lineTo(w / 2 + Math.sin(y) * 2, y);
    x.stroke();
  } // the moon's road on the water
  {
    const sr = rnd(131);
    for (let i = 0; i < 7; i++) {
      const fx = -30 + sr() * 60,
        fy = 12 + sr() * 22,
        l = 6 + sr() * 4,
        a = fx > 0 ? Math.PI : 0;
      x.save();
      x.translate(fx, fy);
      x.rotate(a);
      x.fillStyle = 'rgba(14,6,6,0.85)';
      x.beginPath();
      x.moveTo(l / 2, 0);
      x.quadraticCurveTo(0, -l * 0.25, -l / 2, 0);
      x.lineTo(-l * 0.7, -l * 0.18);
      x.lineTo(-l * 0.7, l * 0.18);
      x.lineTo(-l / 2, 0);
      x.quadraticCurveTo(0, l * 0.25, l / 2, 0);
      x.fill();
      x.restore();
    }
  } // fish rushing in, dark against the red
  x.save();
  x.translate(0, 31);
  x.shadowColor = 'rgba(200,34,43,1)';
  x.shadowBlur = 8;
  x.fillStyle = '#c8222b';
  x.beginPath();
  x.ellipse(0, 0, 7, 2, 0, 0, TAU);
  x.fill();
  x.fillStyle = '#05080a';
  x.beginPath();
  x.ellipse(0, 0, 1, 1.8, 0, 0, TAU);
  x.fill();
  x.restore(); // the thing's eye, opening
  x.restore();
  x.strokeStyle = 'rgba(0,0,0,0.6)';
  x.lineWidth = 2.2;
  x.beginPath();
  x.arc(0, 0, R, 0, TAU);
  x.stroke();
  x.strokeStyle = 'rgba(214,220,226,0.75)';
  x.lineWidth = 0.7;
  x.beginPath();
  x.arc(0, 0, R - 1.1, 0, TAU);
  x.stroke();
  const gl = (px, py, rr) => {
    x.fillStyle = '#f4faff';
    x.beginPath();
    for (let k = 0; k < 8; k++) {
      const ang = (k * Math.PI) / 4 - Math.PI / 2,
        q = k % 2 ? rr * 0.16 : k % 4 ? rr * 0.55 : rr;
      x.lineTo(px + Math.cos(ang) * q, py + Math.sin(ang) * q);
    }
    x.closePath();
    x.fill();
  };
  gl(-26, -24, 2.6);
  gl(24, -30, 2);
  gl(30, -14, 1.6);
};
// (7.9.6, owner) the picture alone (no rarity rim), for coins.js to fit to the coin; the rim is drawn after at its own size
export function paintAbilityArt(x, fam, tier) {
  const f = ABIL_ART[fam];
  if (!f || tier === 'mythical') return false;
  setTierPal(tier);
  x.save();
  x.scale(1.06, 1.06);
  f(x, tier === 'mythical' ? 'legendary' : tier);
  x.restore();
  return true;
} // (9.17.2) a mythical keeps its own picture (the scroll's mythical emblem), now carved bone in starlight (paintMask)
export function paintTierRim(x, tier) {
  tierRim(x, tier);
}
function mythRim(x) {
  x.lineWidth = 3.4;
  x.strokeStyle = '#4a1610';
  x.beginPath();
  x.arc(0, 0, 46, 0, TAU);
  x.stroke();
  x.lineWidth = 1.7;
  x.strokeStyle = '#d06a44';
  x.stroke();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    x.save();
    x.rotate(a);
    x.strokeStyle = '#d87850';
    x.lineWidth = 1.3;
    x.beginPath();
    x.moveTo(-5, -46);
    x.quadraticCurveTo(-2.5, -41.5, 0, -43.5);
    x.quadraticCurveTo(2.5, -46, 5, -41.8);
    x.stroke();
    x.fillStyle = i % 2 ? '#ffb070' : '#f08a58';
    x.beginPath();
    x.arc(0, -46, 1.7, 0, TAU);
    x.fill();
    x.restore();
  }
}

// (5.16.0) the rest of the buttons repainted as objects: the glow stick amber (as it lights the water), the dive lamp, the
// settings cog in worn brass, the pet a muted reef fish, the eye a deep sea-grey, the chart a folded sea chart, the spare
// air a small steel bottle, the tank room a glass tank with its water lit
Object.assign(PAINTED, {
  glow(x, look) {
    const on = look && look.lit,
      gl = x.createRadialGradient(0, 0, 2, 0, 0, on ? 46 : 34);
    gl.addColorStop(0, on ? 'rgba(255,196,110,0.55)' : 'rgba(255,190,110,0.28)');
    gl.addColorStop(1, 'rgba(255,170,90,0)');
    x.fillStyle = gl;
    x.beginPath();
    x.arc(0, 0, 46, 0, TAU);
    x.fill();
    x.save();
    x.rotate(-0.7);
    const tube = new Path2D();
    tube.roundRect(-30, -7, 54, 14, 7);
    const tg = x.createLinearGradient(0, -7, 0, 7);
    tg.addColorStop(0, '#fff0c8');
    tg.addColorStop(0.4, on ? '#ffc070' : '#d8a060');
    tg.addColorStop(1, on ? '#c87a30' : '#8a6030');
    x.fillStyle = tg;
    x.fill(tube);
    x.lineWidth = 2;
    x.strokeStyle = '#2a1a0c';
    x.stroke(tube);
    x.strokeStyle = 'rgba(255,255,240,0.6)';
    x.lineWidth = 1.6;
    x.beginPath();
    x.moveTo(-26, -3.5);
    x.lineTo(20, -3.5);
    x.stroke();
    const cap = new Path2D();
    cap.roundRect(22, -8, 10, 16, 3);
    solid(x, cap, '#3a3a34', { line: 1.8 });
    x.strokeStyle = '#1a1a14';
    x.lineWidth = 2.4;
    x.beginPath();
    x.arc(38, 0, 6, -1.2, 1.2);
    x.stroke();
    x.restore(); // the lanyard loop
  },
  lamp(x, look) {
    const on = !look || look.lit !== false;
    const beam = x.createLinearGradient(6, 0, 50, 0);
    beam.addColorStop(0, 'rgba(255,240,206,0.55)');
    beam.addColorStop(1, 'rgba(255,240,206,0)');
    x.fillStyle = beam;
    x.beginPath();
    x.moveTo(8, -7);
    x.lineTo(50, -24);
    x.lineTo(50, 24);
    x.lineTo(8, 7);
    x.closePath();
    x.fill();
    bar(x, -40, 2, -4, 2, 13, '#6a6e66', { hi: 0.4 });
    for (let i = 0; i < 6; i++) {
      x.strokeStyle = 'rgba(0,0,0,0.4)';
      x.lineWidth = 1.4;
      x.beginPath();
      x.moveTo(-34 + i * 4.5, -4);
      x.lineTo(-34 + i * 4.5, 8);
      x.stroke();
    } // the ribbed grip
    const head = new Path2D('M-6 -9L8 -12L8 16L-6 13Z');
    solid(x, head, '#2a2c2a', { from: [-6, -12], to: [8, 16], line: 2 });
    const lens = x.createRadialGradient(8, 2, 0, 8, 2, 10);
    lens.addColorStop(0, on ? '#fffaf0' : '#8a9090');
    lens.addColorStop(1, on ? 'rgba(255,224,170,0.7)' : '#3a3e3e');
    x.fillStyle = lens;
    x.beginPath();
    x.ellipse(8.5, 2, 3.5, 12.5, 0, 0, TAU);
    x.fill();
    x.strokeStyle = '#111';
    x.lineWidth = 1.4;
    x.stroke();
    const sw = new Path2D();
    sw.roundRect(-22, -7, 8, 4, 1.5);
    solid(x, sw, '#8a3a28', { line: 1 }); // the switch
  },
  gear(x) {
    const g = new Path2D();
    const n = 10;
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * TAU,
        r = i % 2 ? 26 : 34,
        a2 = a + TAU / (n * 2);
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      g.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
    }
    g.closePath();
    g.arc(0, 0, 11, 0, TAU, true);
    solid(x, g, '#9a7a48', { from: [-34, -34], to: [34, 34], hi: 0.4, wear: 40, seed: 6, line: 2.4 });
    x.strokeStyle = 'rgba(0,0,0,0.35)';
    x.lineWidth = 2;
    x.beginPath();
    x.arc(0, 0, 20, 0, TAU);
    x.stroke();
    x.strokeStyle = 'rgba(255,240,200,0.25)';
    x.lineWidth = 1.2;
    x.beginPath();
    x.arc(0, 0, 21.5, Math.PI * 1.1, Math.PI * 1.8);
    x.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.4;
      bolt(x, Math.cos(a) * 16, Math.sin(a) * 16, 2, '#7a6a48');
    }
  },
  pet(x) {
    // a reef fish of its own, muted: a striped grunt, side on
    const body = new Path2D('M-30 0C-22 -16 6 -20 24 -8C30 -4 32 0 30 4C24 14 0 20 -22 10L-38 20L-34 0L-38 -20Z');
    solid(x, body, '#a8905c', { from: [-30, -18], to: [30, 18], hi: 0.3, wear: 30, seed: 5, line: 2.2 });
    x.save();
    x.clip(body);
    x.strokeStyle = 'rgba(60,70,60,0.55)';
    x.lineWidth = 3;
    for (const k of [-10, -2, 6]) {
      x.beginPath();
      x.moveTo(-26, k - 6);
      x.quadraticCurveTo(0, k - 12, 26, k - 2);
      x.stroke();
    }
    x.restore();
    const fin = new Path2D('M-8 -14C-2 -26 10 -24 14 -12Z');
    solid(x, fin, '#8a7448', { line: 1.6 });
    x.fillStyle = '#0c0d0b';
    x.beginPath();
    x.arc(18, -4, 3.4, 0, TAU);
    x.fill();
    x.fillStyle = 'rgba(255,255,240,0.8)';
    x.beginPath();
    x.arc(17, -5, 1.1, 0, TAU);
    x.fill();
  },
  eye(x) {
    const lid = new Path2D('M-40 0C-24 -22 24 -22 40 0C24 22 -24 22 -40 0Z');
    solid(x, lid, '#d8ceb4', { from: [-40, -20], to: [40, 20], hi: 0.2, line: 2.4 });
    const ir = x.createRadialGradient(-3, -3, 1, 0, 0, 15);
    ir.addColorStop(0, '#7a8a80');
    ir.addColorStop(0.7, '#3a4a44');
    ir.addColorStop(1, '#1a2220');
    x.fillStyle = ir;
    x.beginPath();
    x.arc(0, 0, 15, 0, TAU);
    x.fill();
    x.fillStyle = '#060707';
    x.beginPath();
    x.ellipse(0, 0, 4, 9, 0, 0, TAU);
    x.fill();
    x.fillStyle = 'rgba(255,255,245,0.85)';
    x.beginPath();
    x.arc(-5, -6, 2.6, 0, TAU);
    x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.4)';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(-40, 0);
    x.bezierCurveTo(-24, -22, 24, -22, 40, 0);
    x.stroke();
  },
  chart(x) {
    const sheet = new Path2D('M-38 -26L-12 -30L12 -24L38 -28L38 26L12 30L-12 24L-38 28Z');
    solid(x, sheet, '#cfc2a0', { from: [-38, -30], to: [38, 30], hi: 0.15, wear: 40, seed: 8, line: 2 });
    x.strokeStyle = 'rgba(60,50,30,0.35)';
    x.lineWidth = 1;
    for (const fx of [-12, 12]) {
      x.beginPath();
      x.moveTo(fx, -28);
      x.lineTo(fx, 28);
      x.stroke();
    } // the folds
    x.strokeStyle = 'rgba(70,90,80,0.7)';
    x.lineWidth = 1.3;
    for (const [k, a] of [
      [0, 1],
      [6, 0.7],
      [12, 0.5]
    ]) {
      x.globalAlpha = a;
      x.beginPath();
      x.moveTo(-34, 4 + k);
      x.bezierCurveTo(-14, -14 + k, 6, 16 + k, 34, -4 + k);
      x.stroke();
    }
    x.globalAlpha = 1; // depth contours
    x.fillStyle = 'rgba(60,40,24,0.85)';
    for (const [px, py] of [
      [-20, -12],
      [14, 10],
      [26, -14]
    ]) {
      x.beginPath();
      x.arc(px, py, 1.8, 0, TAU);
      x.fill();
    } // soundings
    x.strokeStyle = '#7a3a28';
    x.lineWidth = 2;
    x.beginPath();
    x.arc(14, 10, 5, 0, TAU);
    x.stroke(); // a ringed spot
  },
  air(x) {
    x.save();
    x.rotate(-0.5);
    bar(x, -30, 0, 22, 0, 18, '#7a8084', { hi: 0.45 });
    x.fillStyle = '#c8a050';
    x.fillRect(-4, -9, 5, 18);
    const valve = new Path2D();
    valve.roundRect(22, -5, 9, 10, 2);
    solid(x, valve, '#b8bcbc', { line: 1.6 });
    bar(x, 30, -9, 30, 9, 4, '#3a3c3e', { line: 1.4 });
    x.restore();
  },
  tank(x) {
    const box = new Path2D();
    box.roundRect(-36, -24, 72, 48, 3);
    const wg = x.createLinearGradient(0, -24, 0, 24);
    wg.addColorStop(0, '#5a8a84');
    wg.addColorStop(1, '#1e3836');
    x.fillStyle = wg;
    x.fill(box);
    x.fillStyle = '#6a5e48';
    x.beginPath();
    x.moveTo(-36, 24);
    for (let k = -36; k <= 36; k += 9) x.lineTo(k, 16 - Math.sin(k * 0.2) * 2);
    x.lineTo(36, 24);
    x.fill();
    x.strokeStyle = '#4a6a3a';
    x.lineWidth = 2;
    for (const kx of [-24, -18, 26]) {
      x.beginPath();
      x.moveTo(kx, 18);
      x.quadraticCurveTo(kx - 4, 4, kx + 2, -10);
      x.stroke();
    }
    const fish = new Path2D('M-4 0C0 -6 10 -6 14 0C10 6 0 6 -4 0L-10 -5L-10 5Z');
    solid(x, fish, '#a8905c', { line: 1.4 });
    x.fillStyle = 'rgba(255,255,255,0.12)';
    x.beginPath();
    x.moveTo(-30, -24);
    x.lineTo(-20, -24);
    x.lineTo(-34, 20);
    x.lineTo(-36, 20);
    x.fill(); // glare on the glass
    x.lineWidth = 3;
    x.strokeStyle = '#2a2c28';
    x.stroke(box);
    x.fillStyle = '#3a3c36';
    x.fillRect(-38, -28, 76, 5);
    x.fillRect(-38, 23, 76, 5);
  }
});

// (5.17.0) a legendary net's power, as a badge on the main button: a dark plate with a bone rim, and on it the power's
// emblem, painted large once and shrunk (a stamped bronze piece, not an icon). One bold shape each, so it reads at
// about 15 px: Rebirth a whale, Second Wind three rising bubbles, Magnetic an old horseshoe magnet, Kinship a fish
// held in a ring, Eye of the Sea a glowing eye, Faithless the Old One's long tooth
// (6.0.11) each emblem painted with care at twice the size it was (a detail to find for whoever looks closely; the badge
// stays its size): shaded forms, worn surfaces, small true details, then shrunk
let ER = 1;
const er = () => (ER = (ER * 16807) % 2147483647) / 2147483647;
const EMB = {
  rebirth(x) {
    // a humpback rising: the long head, the throat grooves, a long pale flipper, barnacles, the flukes trailing
    ER = 311;
    const body = new Path2D();
    body.moveTo(-40, 14);
    body.bezierCurveTo(-42, -2, -30, -16, -10, -18);
    body.bezierCurveTo(10, -20, 26, -12, 34, -2);
    body.bezierCurveTo(38, 4, 38, 10, 34, 14);
    body.bezierCurveTo(20, 20, 0, 22, -16, 21);
    body.bezierCurveTo(-30, 20, -38, 18, -40, 14);
    body.closePath();
    const tail = new Path2D();
    tail.moveTo(32, 4);
    tail.bezierCurveTo(38, -2, 40, -10, 38, -18);
    tail.bezierCurveTo(42, -22, 48, -24, 52, -28);
    tail.bezierCurveTo(50, -20, 46, -16, 44, -14);
    tail.bezierCurveTo(50, -10, 54, -10, 58, -12);
    tail.bezierCurveTo(52, -2, 44, 4, 34, 12);
    tail.closePath();
    const fin = new Path2D();
    fin.moveTo(-14, 14);
    fin.bezierCurveTo(-10, 26, -2, 36, 10, 40);
    fin.bezierCurveTo(4, 32, 0, 24, -4, 16);
    fin.closePath();
    const g = x.createLinearGradient(0, -22, 0, 24);
    g.addColorStop(0, '#d8cab0');
    g.addColorStop(0.35, '#8a7c62');
    g.addColorStop(0.7, '#4e4434');
    g.addColorStop(1, '#2a241a');
    x.fillStyle = g;
    x.fill(tail);
    x.fill(body);
    x.save();
    x.clip(body); // mottled skin and the pale throat
    for (let i = 0; i < 90; i++) {
      x.fillStyle = `rgba(${er() < 0.5 ? '30,24,16' : '230,220,196'},${(0.05 + er() * 0.1).toFixed(3)})`;
      x.beginPath();
      x.ellipse(-40 + er() * 78, -20 + er() * 42, 1 + er() * 3, 0.8 + er() * 2, er() * 3, 0, Math.PI * 2);
      x.fill();
    }
    const tg = x.createLinearGradient(0, 8, 0, 22);
    tg.addColorStop(0, 'rgba(232,222,198,0)');
    tg.addColorStop(1, 'rgba(232,222,198,0.55)');
    x.fillStyle = tg;
    x.fillRect(-42, 8, 76, 16);
    x.strokeStyle = 'rgba(40,32,22,0.6)';
    x.lineWidth = 0.9;
    for (let i = 0; i < 9; i++) {
      x.beginPath();
      x.moveTo(-36 + i * 4, 12 + i * 0.2);
      x.quadraticCurveTo(-24 + i * 4, 19, -8 + i * 4.4, 20);
      x.stroke();
    } // the grooves
    x.fillStyle = 'rgba(255,248,226,0.35)';
    x.beginPath();
    x.ellipse(-8, -15, 22, 2.6, -0.06, 0, Math.PI * 2);
    x.fill(); // light along the back
    x.restore();
    for (const [bx, by, n] of [
      [-34, 2, 5],
      [-24, -8, 3],
      [6, -14, 2]
    ])
      for (let i = 0; i < n; i++) {
        const px = bx + (er() - 0.5) * 6,
          py = by + (er() - 0.5) * 4,
          r = 0.9 + er() * 1.3;
        x.fillStyle = '#e8dcc0';
        x.beginPath();
        x.arc(px, py, r, 0, Math.PI * 2);
        x.fill();
        x.fillStyle = '#3a3020';
        x.beginPath();
        x.arc(px, py, r * 0.4, 0, Math.PI * 2);
        x.fill();
      } // barnacles on the head
    const fg = x.createLinearGradient(-14, 14, 10, 40);
    fg.addColorStop(0, '#cfc2a4');
    fg.addColorStop(1, '#6a5e46');
    x.fillStyle = fg;
    x.fill(fin);
    x.strokeStyle = 'rgba(30,24,16,0.8)';
    x.lineWidth = 1.2;
    x.stroke(fin);
    x.strokeStyle = '#1a140c';
    x.lineWidth = 1.8;
    x.stroke(body);
    x.stroke(tail);
    x.fillStyle = '#120d06';
    x.beginPath();
    x.ellipse(-22, 4, 1.8, 1.3, 0, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgba(255,240,210,0.7)';
    x.beginPath();
    x.arc(-22.5, 3.5, 0.5, 0, Math.PI * 2);
    x.fill(); // the small eye
    x.strokeStyle = 'rgba(30,24,16,0.5)';
    x.lineWidth = 0.8;
    for (let i = 0; i < 4; i++) {
      x.beginPath();
      x.moveTo(44 + i * 3, -14 - i * 2);
      x.lineTo(46 + i * 3, -11 - i * 2);
      x.stroke();
    } // nicks in the fluke
  },
  secondwind(x) {
    // three bubbles rising, each a thin skin of light: a bright rim, a window highlight, the far side's glow, and a few seed bubbles
    ER = 77;
    for (const [bx, by, r] of [
      [-20, 26, 8],
      [-2, 6, 12.5],
      [17, -21, 17]
    ]) {
      const g = x.createRadialGradient(bx + r * 0.25, by + r * 0.3, r * 0.2, bx, by, r);
      g.addColorStop(0, 'rgba(190,190,160,0.08)');
      g.addColorStop(0.75, 'rgba(200,196,168,0.2)');
      g.addColorStop(1, 'rgba(236,230,204,0.75)');
      x.fillStyle = g;
      x.beginPath();
      x.arc(bx, by, r, 0, Math.PI * 2);
      x.fill();
      x.strokeStyle = 'rgba(236,230,206,0.95)';
      x.lineWidth = 1.4;
      x.beginPath();
      x.arc(bx, by, r, 0, Math.PI * 2);
      x.stroke();
      x.strokeStyle = 'rgba(20,16,10,0.7)';
      x.lineWidth = 1;
      x.beginPath();
      x.arc(bx, by, r + 1, 0.15, 1.5);
      x.stroke();
      x.fillStyle = 'rgba(255,252,236,0.95)';
      x.beginPath();
      x.ellipse(bx - r * 0.4, by - r * 0.42, r * 0.24, r * 0.13, -0.7, 0, Math.PI * 2);
      x.fill(); // the window
      x.fillStyle = 'rgba(255,252,236,0.5)';
      x.beginPath();
      x.ellipse(bx - r * 0.12, by - r * 0.62, r * 0.08, r * 0.05, -0.3, 0, Math.PI * 2);
      x.fill();
      x.strokeStyle = 'rgba(255,246,220,0.45)';
      x.lineWidth = 1.1;
      x.beginPath();
      x.arc(bx, by, r * 0.78, 0.3, 1.2);
      x.stroke(); // the far side catching light
    }
    for (let i = 0; i < 6; i++) {
      const px = -28 + er() * 50,
        py = 34 - er() * 60,
        r = 1 + er() * 1.6;
      x.strokeStyle = 'rgba(232,226,200,0.8)';
      x.lineWidth = 0.8;
      x.beginPath();
      x.arc(px, py, r, 0, Math.PI * 2);
      x.stroke();
    }
  },
  magnetic(x) {
    // an old horseshoe magnet: pitted iron, its poles rust red with chipped paint, and iron filings clinging to them
    ER = 913;
    const U = new Path2D();
    U.moveTo(-26, 30);
    U.lineTo(-26, -4);
    U.bezierCurveTo(-26, -40, 26, -40, 26, -4);
    U.lineTo(26, 30);
    U.lineTo(12, 30);
    U.lineTo(12, -4);
    U.bezierCurveTo(12, -21, -12, -21, -12, -4);
    U.lineTo(-12, 30);
    U.closePath();
    const g = x.createLinearGradient(-26, 0, 26, 0);
    g.addColorStop(0, '#9a988c');
    g.addColorStop(0.3, '#6e6c62');
    g.addColorStop(0.7, '#4a4840');
    g.addColorStop(1, '#2c2a24');
    x.fillStyle = g;
    x.fill(U);
    x.save();
    x.clip(U);
    for (let i = 0; i < 130; i++) {
      x.fillStyle = `rgba(${er() < 0.6 ? '20,18,14' : '200,196,180'},${(0.08 + er() * 0.18).toFixed(3)})`;
      x.beginPath();
      x.arc(-28 + er() * 56, -36 + er() * 68, 0.4 + er() * 1.1, 0, Math.PI * 2);
      x.fill();
    } // pitting
    const pg = x.createLinearGradient(0, 12, 0, 32);
    pg.addColorStop(0, '#a8503a');
    pg.addColorStop(1, '#6a2a1c');
    x.fillStyle = pg;
    x.fillRect(-30, 12, 60, 20);
    x.fillStyle = '#5a5850';
    for (let i = 0; i < 9; i++) {
      x.beginPath();
      x.ellipse(-28 + er() * 56, 13 + er() * 18, 1 + er() * 2.4, 0.8 + er() * 1.6, er() * 3, 0, Math.PI * 2);
      x.fill();
    } // chips in the paint
    x.strokeStyle = 'rgba(30,14,8,0.6)';
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(-30, 12.5);
    x.lineTo(30, 12.5);
    x.stroke(); // the paint's edge
    x.fillStyle = 'rgba(255,250,232,0.3)';
    x.fillRect(-24, -8, 3, 38);
    x.fillRect(14, -8, 2, 38);
    x.restore();
    x.strokeStyle = '#141210';
    x.lineWidth = 1.8;
    x.stroke(U);
    x.strokeStyle = '#2a2824';
    x.lineWidth = 0.8;
    for (const px of [-19, 19])
      for (let i = 0; i < 14; i++) {
        const a2 = (er() - 0.5) * 1.6,
          l = 2 + er() * 5;
        x.beginPath();
        x.moveTo(px + (er() - 0.5) * 12, 31);
        x.lineTo(px + (er() - 0.5) * 12 + Math.sin(a2) * l, 31 + Math.cos(a2) * l);
        x.stroke();
      } // filings bristling at the poles
  },
  kinship(x) {
    // a fish held safe in a ring of old knotted cord (the veil), scales and fin rays drawn small
    ER = 451;
    for (let i = 0; i < 40; i++) {
      const a2 = (i / 40) * Math.PI * 2,
        a3 = a2 + Math.PI / 40;
      x.strokeStyle = i % 2 ? '#8a7450' : '#c8b088';
      x.lineWidth = 5;
      x.beginPath();
      x.arc(0, 0, 33, a2, a3 + 0.04);
      x.stroke();
      x.strokeStyle = 'rgba(30,22,12,0.7)';
      x.lineWidth = 0.9;
      x.beginPath();
      x.moveTo(Math.cos(a2) * 30.5, Math.sin(a2) * 30.5);
      x.lineTo(Math.cos(a3) * 35.5, Math.sin(a3) * 35.5);
      x.stroke();
    } // twisted cord
    x.strokeStyle = 'rgba(20,14,8,0.85)';
    x.lineWidth = 1.2;
    x.beginPath();
    x.arc(0, 0, 35.8, 0, Math.PI * 2);
    x.stroke();
    x.beginPath();
    x.arc(0, 0, 30.2, 0, Math.PI * 2);
    x.stroke();
    x.fillStyle = '#b89a6a';
    x.beginPath();
    x.ellipse(0, 33, 4.5, 3.2, 0, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = '#2a1e10';
    x.stroke(); // the knot
    const f = new Path2D();
    f.moveTo(-20, 0);
    f.bezierCurveTo(-11, -12, 7, -12, 13, -2);
    f.lineTo(22, -11);
    f.quadraticCurveTo(19, 0, 22, 11);
    f.lineTo(13, 2);
    f.bezierCurveTo(7, 12, -11, 12, -20, 0);
    f.closePath();
    const fg = x.createLinearGradient(0, -12, 0, 12);
    fg.addColorStop(0, '#e8dcbc');
    fg.addColorStop(0.55, '#a8946c');
    fg.addColorStop(1, '#5e5038');
    x.fillStyle = fg;
    x.fill(f);
    x.save();
    x.clip(f);
    x.strokeStyle = 'rgba(50,38,22,0.45)';
    x.lineWidth = 0.7;
    for (let r2 = 0; r2 < 5; r2++)
      for (let c2 = 0; c2 < 9; c2++) {
        const sx = -12 + c2 * 3.2,
          sy = -6 + r2 * 3 + (c2 % 2) * 1.5;
        x.beginPath();
        x.arc(sx, sy, 1.9, -0.9, 0.9);
        x.stroke();
      }
    x.restore(); // scales
    x.strokeStyle = 'rgba(40,30,16,0.6)';
    x.lineWidth = 0.7;
    for (let i = 0; i < 5; i++) {
      x.beginPath();
      x.moveTo(14, 0);
      x.lineTo(21, -9 + i * 4.5);
      x.stroke();
    } // tail rays
    x.strokeStyle = '#1a140a';
    x.lineWidth = 1.6;
    x.stroke(f);
    x.fillStyle = '#120d06';
    x.beginPath();
    x.arc(-12, -2, 1.9, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgba(255,240,210,0.8)';
    x.beginPath();
    x.arc(-12.5, -2.6, 0.6, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = 'rgba(40,30,16,0.6)';
    x.lineWidth = 0.8;
    x.beginPath();
    x.moveTo(-8, -7);
    x.quadraticCurveTo(-6, 0, -8, 7);
    x.stroke(); // the gill
  },
  eye(x) {
    // an open eye lit from within: almond lids, a fibrous warm iris, a round dark pupil, a wet glint, and its light on the brow
    ER = 129;
    const halo = x.createRadialGradient(0, 0, 4, 0, 0, 40);
    halo.addColorStop(0, 'rgba(240,200,130,0.5)');
    halo.addColorStop(1, 'rgba(240,200,130,0)');
    x.fillStyle = halo;
    x.beginPath();
    x.arc(0, 0, 40, 0, Math.PI * 2);
    x.fill();
    const lid = new Path2D();
    lid.moveTo(-36, 2);
    lid.bezierCurveTo(-18, -24, 18, -24, 36, -2);
    lid.bezierCurveTo(18, 20, -18, 22, -36, 2);
    lid.closePath();
    x.fillStyle = '#e2d8be';
    x.fill(lid);
    x.save();
    x.clip(lid);
    const sg = x.createRadialGradient(0, 0, 8, 0, 0, 36);
    sg.addColorStop(0, 'rgba(0,0,0,0)');
    sg.addColorStop(1, 'rgba(60,40,20,0.6)');
    x.fillStyle = sg;
    x.fillRect(-40, -26, 80, 50);
    const ir = x.createRadialGradient(-1, -1, 1, 0, 0, 15);
    ir.addColorStop(0, '#fff0c0');
    ir.addColorStop(0.4, '#e8a44a');
    ir.addColorStop(0.85, '#8a4a1a');
    ir.addColorStop(1, '#3a1c08');
    x.fillStyle = ir;
    x.beginPath();
    x.arc(0, 0, 15, 0, Math.PI * 2);
    x.fill();
    x.lineWidth = 0.7;
    for (let i = 0; i < 46; i++) {
      const a2 = (i / 46) * Math.PI * 2;
      x.strokeStyle = i % 3 ? 'rgba(120,60,20,0.45)' : 'rgba(255,230,170,0.4)';
      x.beginPath();
      x.moveTo(Math.cos(a2) * 5, Math.sin(a2) * 5);
      x.lineTo(Math.cos(a2) * (12 + er() * 3), Math.sin(a2) * (12 + er() * 3));
      x.stroke();
    } // the iris's fibres
    x.fillStyle = '#0e0904';
    x.beginPath();
    x.arc(0, 0, 5, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgba(255,252,240,0.9)';
    x.beginPath();
    x.ellipse(-6, -6, 3, 2, -0.5, 0, Math.PI * 2);
    x.fill(); // the wet glint
    x.fillStyle = 'rgba(0,0,0,0.4)';
    x.fillRect(-40, -26, 80, 9);
    x.restore();
    x.strokeStyle = '#140e06';
    x.lineWidth = 2.2;
    x.stroke(lid);
    x.strokeStyle = 'rgba(60,40,20,0.5)';
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(-30, -14);
    x.bezierCurveTo(-14, -30, 14, -30, 30, -16);
    x.stroke(); // the crease above
  },
  faithless(x) {
    // the Old One's tithe: one long curved tooth, worn enamel with fine lengthwise lines, a dark root, a chip at the tip, a crack
    ER = 707;
    const t = new Path2D();
    t.moveTo(-12, -36);
    t.bezierCurveTo(-4, -40, 10, -38, 14, -32);
    t.bezierCurveTo(16, -6, 10, 18, -4, 38);
    t.lineTo(-7, 36);
    t.bezierCurveTo(-4, 16, -10, -8, -12, -36);
    t.closePath();
    const g = x.createLinearGradient(-12, 0, 16, 0);
    g.addColorStop(0, '#f2e8cc');
    g.addColorStop(0.45, '#d4c29a');
    g.addColorStop(0.8, '#9a8460');
    g.addColorStop(1, '#5e4c32');
    x.fillStyle = g;
    x.fill(t);
    x.save();
    x.clip(t);
    x.lineWidth = 0.6;
    for (let i = 0; i < 9; i++) {
      x.strokeStyle = `rgba(${er() < 0.5 ? '110,90,60' : '255,248,226'},0.35)`;
      x.beginPath();
      x.moveTo(-10 + i * 2.6, -36);
      x.bezierCurveTo(-4 + i * 2.2, -6, -4 + i * 1.6, 14, -6 + i * 0.8, 38);
      x.stroke();
    } // the enamel's lines
    const rg = x.createLinearGradient(0, -40, 0, -24);
    rg.addColorStop(0, 'rgba(60,36,20,0.9)');
    rg.addColorStop(1, 'rgba(60,36,20,0)');
    x.fillStyle = rg;
    x.fillRect(-20, -42, 40, 18); // the root
    for (let i = 0; i < 40; i++) {
      x.fillStyle = `rgba(80,60,34,${(er() * 0.18).toFixed(3)})`;
      x.fillRect(-14 + er() * 30, -36 + er() * 72, 1, 1);
    }
    x.restore();
    x.strokeStyle = 'rgba(50,34,18,0.8)';
    x.lineWidth = 0.9;
    x.beginPath();
    x.moveTo(5, -22);
    x.lineTo(2, -10);
    x.lineTo(4, -2);
    x.lineTo(1, 6);
    x.stroke(); // a crack
    x.strokeStyle = '#16100a';
    x.lineWidth = 1.8;
    x.stroke(t);
  }
};
const embCache = new Map();
function emblem(power, grey) {
  // painted at 120 px once, in colour and in grey
  const key = power + (grey ? 'g' : '');
  if (embCache.has(key)) return embCache.get(key);
  const c = document.createElement('canvas');
  c.width = c.height = 240;
  const x = c.getContext('2d');
  if (grey) {
    x.filter = 'grayscale(1) brightness(0.55)';
    x.drawImage(emblem(power, false), 0, 0);
    x.filter = 'none';
  } // only the emblem's own pixels, greyed and darkened
  else {
    x.translate(120, 120);
    x.scale(2.2, 2.2);
    x.lineJoin = 'round';
    x.lineCap = 'round';
    (EMB[power] || EMB.eye)(x);
  } // (6.0.11) painted at twice the size
  embCache.set(key, c);
  return c;
}
export const POWER_EMBLEMS = Object.keys(EMB);
// st: { sat 0..1 (grey to colour), glow 0..1 (the warm light round the badge), arc null or 0..1 (recovered so far) }
export function drawPowerBadge(ctx, cx, cy, r, power, st) {
  ctx.save();
  if (st.glow > 0.01) {
    const g = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 1.7);
    g.addColorStop(0, `rgba(220,176,100,${(0.5 * st.glow).toFixed(3)})`);
    g.addColorStop(1, 'rgba(220,176,100,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.1, r * 1.04, 0, Math.PI * 2);
  ctx.fill(); // its shadow on the coin
  const pg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
  pg.addColorStop(0, '#2e2a22');
  pg.addColorStop(1, '#0e0c09');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = st.sat > 0.5 ? '#d8ccaa' : '#8a8474';
  ctx.lineWidth = Math.max(1.2, r * 0.11);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.94, 0, Math.PI * 2);
  ctx.stroke(); // the bone rim
  const s = r * 1.75,
    half = s / 2;
  if (st.sat < 0.99) ctx.drawImage(emblem(power, true), cx - half, cy - half, s, s);
  if (st.sat > 0.01) {
    ctx.globalAlpha *= st.sat;
    ctx.drawImage(emblem(power, false), cx - half, cy - half, s, s);
    ctx.globalAlpha /= st.sat;
  }
  if (st.arc != null) {
    ctx.strokeStyle = 'rgba(236,224,190,0.9)';
    ctx.lineWidth = Math.max(1, r * 0.08);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.02, st.arc));
    ctx.stroke();
  } // the hair-thin arc: how far it has come back
  ctx.restore();
}

// (6.0.12) the sub's counters, as the diver's bag: small painted icons, no words. The open tank: a glass box with its
// steel frame, water in it and a strand of weed; a pressure chamber: a riveted steel cylinder with its dial; the large
// tank: the same, broader
const icoCache = new Map();
function ico(key, size, paint) {
  const k2 = key + Math.round(size);
  if (icoCache.has(k2)) return icoCache.get(k2);
  const c = document.createElement('canvas');
  c.width = c.height = Math.ceil(size * 2);
  const x = c.getContext('2d');
  x.translate(size, size);
  x.scale(size / 50, size / 50);
  paint(x);
  icoCache.set(k2, c);
  if (icoCache.size > 96) icoCache.delete(icoCache.keys().next().value);
  /* (7.5.0) bounded */ return c;
}
export function drawTankIcon(ctx, cx, cy, size) {
  const c = ico('tank', size, (x) => {
    x.fillStyle = 'rgba(0,0,0,0.35)';
    x.beginPath();
    x.ellipse(0, 36, 42, 6, 0, 0, Math.PI * 2);
    x.fill();
    const w = x.createLinearGradient(0, -14, 0, 30);
    w.addColorStop(0, '#5a8a86');
    w.addColorStop(1, '#1e3a3c');
    x.fillStyle = w;
    x.fillRect(-36, -14, 72, 44); // the water
    x.fillStyle = 'rgba(220,236,226,0.25)';
    x.fillRect(-36, -14, 72, 3);
    x.fillStyle = '#6a5a3a';
    x.fillRect(-36, 24, 72, 6); // the surface, the sand
    x.strokeStyle = '#7a8a4a';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(20, 26);
    x.quadraticCurveTo(26, 10, 18, -6);
    x.stroke();
    x.beginPath();
    x.moveTo(-22, 26);
    x.quadraticCurveTo(-28, 14, -20, 4);
    x.stroke();
    x.fillStyle = 'rgba(255,255,255,0.18)';
    x.beginPath();
    x.moveTo(-30, -20);
    x.lineTo(-20, -20);
    x.lineTo(-30, 26);
    x.closePath();
    x.fill(); // the glass catching light
    x.strokeStyle = '#2a2c28';
    x.lineWidth = 6;
    x.strokeRect(-38, -24, 76, 58);
    x.strokeStyle = '#8a8c84';
    x.lineWidth = 2;
    x.strokeRect(-38, -24, 76, 58); // its frame
  });
  ctx.drawImage(c, cx - size, cy - size, size * 2, size * 2);
}
export function drawChamberIcon(ctx, cx, cy, size, wide = false) {
  const c = ico(wide ? 'bigch' : 'ch', size, (x) => {
    const hw = wide ? 34 : 20;
    x.fillStyle = 'rgba(0,0,0,0.35)';
    x.beginPath();
    x.ellipse(0, 40, hw + 8, 5, 0, 0, Math.PI * 2);
    x.fill();
    const g = x.createLinearGradient(-hw, 0, hw, 0);
    g.addColorStop(0, '#3a3e40');
    g.addColorStop(0.3, '#9aa0a0');
    g.addColorStop(0.6, '#6a7072');
    g.addColorStop(1, '#2a2e30');
    x.fillStyle = g;
    x.beginPath();
    x.roundRect(-hw, -34, hw * 2, 72, 9);
    x.fill();
    x.fillStyle = '#22282a';
    for (const yy of [-28, 32]) {
      x.fillRect(-hw - 2, yy - 3, hw * 2 + 4, 6);
    }
    x.fillStyle = '#a8aca8';
    for (const yy of [-28, 32])
      for (let i = -2; i <= 2; i++) {
        x.beginPath();
        x.arc(i * hw * 0.42, yy, 1.6, 0, Math.PI * 2);
        x.fill();
      } // bands and rivets
    x.fillStyle = '#e4dcc4';
    x.beginPath();
    x.arc(0, -6, 9, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = '#1a1c1c';
    x.lineWidth = 2.4;
    x.stroke();
    x.strokeStyle = '#8a2a18';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(0, -6);
    x.lineTo(5, -11);
    x.stroke(); // its dial
    x.strokeStyle = 'rgba(0,0,0,0.6)';
    x.lineWidth = 2;
    x.beginPath();
    x.roundRect(-hw, -34, hw * 2, 72, 9);
    x.stroke();
  });
  ctx.drawImage(c, cx - size, cy - size, size * 2, size * 2);
}
