// (5.12.6) Gear photographed for the shop, as the suits are (suit_art.js): each thing drawn as a solid object lit from
// the top, its real parts and its own shape, a faint shadow round its outline, nothing flat or stencilled. Rarity shows
// as craft: a stripe, then better hardware, then stitching and brass, then a glow and sparks at the top.
// Fins: a pair, one lying across the other. Each kind its own blade: rubber (classic, flared), split (cut down the
// middle), long (a long, narrow blade), free (very long freediving carbon) and jet (short, stiff and square, vented).
import { glint } from './scrolls.js';
import { drawSquidGun3 } from './squidgun.js';
const TAU = Math.PI * 2;
const RK = { common: 0, uncommon: 1, rare: 2, exotic: 3, legendary: 4 };
const hex = (c) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(c || '');
  if (m) {
    const n = parseInt(m[1], 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  const r = /rgba?\(([^)]+)\)/.exec(c || '');
  if (r)
    return r[1]
      .split(',')
      .slice(0, 3)
      .map((v) => +v);
  return [40, 42, 44];
};
const mix = (c, t, k) => {
  const a = hex(c),
    b = hex(t);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
};
const rgba = (c, al) => {
  const a = hex(c);
  return `rgba(${a[0]},${a[1]},${a[2]},${al})`;
};
function hash(s) {
  let h = 2166136261;
  for (const ch of String(s)) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
const lin = (x, x0, y0, x1, y1, stops) => {
  const g = x.createLinearGradient(x0, y0, x1, y1);
  for (const [k, c] of stops) g.addColorStop(k, c);
  return g;
};

// the scene is drawn in a 1000 x 400 frame, then fitted into the picture with a faint outline shadow under it
function fitted(ctx, w, h, draw, aspect = 2.5) {
  const W = 1000,
    H = W / aspect,
    k = Math.min((w * 0.9) / W, (h * 0.86) / H);
  const c = document.createElement('canvas');
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  const x = c.getContext('2d');
  x.translate(w / 2, h / 2);
  x.scale(k, k);
  x.translate(-W / 2, -H / 2);
  draw(x, W, H);
  const s = document.createElement('canvas');
  s.width = c.width;
  s.height = c.height;
  const sx = s.getContext('2d');
  sx.drawImage(c, 0, 0);
  sx.globalCompositeOperation = 'source-in';
  sx.fillStyle = 'rgba(20,24,28,1)';
  sx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.globalAlpha = 0.24;
  ctx.filter = `blur(${Math.max(1, h * 0.018).toFixed(1)}px)`;
  ctx.drawImage(s, Math.max(0.5, h * 0.004), Math.max(1, h * 0.014));
  ctx.restore();
  ctx.drawImage(c, 0, 0);
}
function sparks(x, W, H, col, seed) {
  // (6.0.10) still glints in the picture; (9.25.0) in the legendary's sky blue, never the item's own glow (9.8.0)
  let sd = seed;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
    lt = hex(mix('#96d4f0', '#ffffff', 0.3));
  void rnd;
  void lt;
  void glint; /* (9.26.0, owner: the scattered sparks floated in the empty picture like stars) tier_fx.js tierFinish sets them on the item's own edges */
}

// ---------------------------------------------------------------- exotics: the expeditions
// ----------------------------------------------------------------
// (5.15.4) An exotic is a piece of a real expedition's kit and looks its age, beyond its colour: Victorian survey gear
// (the 1870s to 1900s) is varnished wood, brass, copper, leather and tarred hemp; interwar gear (the 1920s to 1940s)
// black-painted riveted iron, brass fittings and canvas; post-war gear (the 1950s to 1980s) steel painted in the
// expedition's own colour, stainless fittings, black rubber and nylon. Each carries its expedition's name: a brass plate
// on the old ones, a stencil on the post-war ones, moulded into the rubber on fins.
const ERA_MAT = {
  victorian: {
    metal: '#a8864e',
    wood: ['#9a6a3e', '#6a4222', '#2e1a0c'],
    body: '#9a6040',
    leather: '#5a3a22',
    twine: '#7a6440',
    cloth: '#7a6040',
    grip: '#4a2e1a'
  },
  interwar: {
    metal: '#9a7840',
    wood: ['#46463f', '#2a2a27', '#0e0e0c'],
    body: '#3a3a36',
    leather: '#4a3020',
    twine: '#4e4432',
    cloth: '#6e6850',
    grip: '#8a8068'
  },
  postwar: { metal: '#b0b4b4', leather: '#1c1c1c', twine: '#7a8a78', grip: '#1a1b1c' }
};
const ERA_KEYS = [
  [/Challenger|Valdivia|Albatross|Hirondelle|Siboga|Pearl lugger|Kalymnos|Standard diving dress/, 'victorian'],
  [/Bathysphere|Meteor|Discovery|Dana|Carnegie|Atlantis|Grand Banks|Argonaut|Ligurian|Spearfisher|Frogman|Naval oxygen|Aqualung/, 'interwar'],
  [/Trieste/, 'postwar', '#5a6a78'],
  [/Sealab/, 'postwar', '#a8843a'],
  [/Conshelf/, 'postwar', '#b0943e'],
  [/Tektite/, 'postwar', '#9a9a8c'],
  [/Hydrolab/, 'postwar', '#9a5232'],
  [/Navy/, 'postwar', '#5e666a'],
  [/Deep Quest/, 'postwar', '#a89a6a'],
  [/Polar|Arctic/, 'postwar', '#8a3a2e'],
  [/Galathea/, 'postwar', '#3e5a4a'],
  [/Vitiaz/, 'postwar', '#5a6650'],
  [/Gulf|North Sea|Salvage|Iron Lung/, 'postwar', '#a08a3a'],
  [/Bikini/, 'postwar', '#5a5a3a'],
  [/La Jolla/, 'postwar', '#6a7470'],
  [/Lake Zurich/, 'postwar', '#a8a49a'],
  [/Combat|Clearance/, 'postwar', '#3a4038'],
  [/Shark/, 'postwar', '#7a7e7e'],
  [/Deep lander|Abyssal/, 'postwar', '#2a2c2c'],
  [/Bathythermal/, 'postwar', '#6a5a48']
];
export function eraOf(def) {
  const nm = def && (def.baseName || def.name); /* (9.11.0) the name before 9.10's shortening and 9.11's renames, so the plates keep their years */
  if (!def || RK[def.rarity] !== 3 || !nm) return null;
  for (const [re, era, paint] of ERA_KEYS) {
    const m = re.exec(nm);
    if (!m) continue;
    const yr = /\b(18|19)\d\d\b/.exec(nm),
      word = m[0].replace('Standard diving dress', 'Standard').replace(/^(Gulf|Polar|Arctic|Combat|Clearance|Shark)$/, (w2) => w2);
    return { era, paint: paint || ERA_MAT[era].body, label: (word + (yr ? ' ' + yr[0] : '')).toUpperCase(), ...ERA_MAT[era] };
  }
  return { era: 'postwar', paint: '#5e666a', label: '', ...ERA_MAT.postwar };
}
const shade3 = (c) => [mix(c, '#fff', 0.14), c, mix(c, '#000', 0.5)];
// the expedition's name: engraved on a small brass plate held by two screws (the old eras), or stencilled in worn paint
function eraMark(x, E, cx, cy, size, rot = 0, on = '#444') {
  if (!E || !E.label) return;
  x.save();
  x.translate(cx, cy);
  x.rotate(rot);
  x.font = `600 ${size}px "Alegreya SC", "Arial Narrow", sans-serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const tw = x.measureText(E.label).width;
  if (E.era === 'postwar') {
    // stencilled: letters a little spaced, paint worn at the edges (worn on its own layer, so only the paint chips)
    const light = hex(on).reduce((a, v) => a + v, 0) < 360,
      cw = Math.ceil(tw * 1.4 + size * 2),
      ch = Math.ceil(size * 2),
      L2 = document.createElement('canvas');
    L2.width = cw;
    L2.height = ch;
    const l = L2.getContext('2d');
    l.font = x.font;
    l.textAlign = 'center';
    l.textBaseline = 'middle';
    if (l.letterSpacing !== undefined) l.letterSpacing = `${(size * 0.12).toFixed(1)}px`;
    l.fillStyle = light ? 'rgba(226,220,198,0.72)' : 'rgba(20,20,18,0.7)';
    l.fillText(E.label, cw / 2, ch / 2);
    l.globalCompositeOperation = 'destination-out';
    let sd = hash(E.label);
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) {
      l.fillStyle = `rgba(0,0,0,${0.25 + rnd() * 0.5})`;
      l.beginPath();
      l.arc(cw / 2 + (rnd() - 0.5) * tw * 1.2, ch / 2 + (rnd() - 0.5) * size, 1 + rnd() * size * 0.1, 0, TAU);
      l.fill();
    }
    x.drawImage(L2, -cw / 2, -ch / 2);
  } else {
    // a brass plate, its engraving dark, a screw at each end, its edge catching the light
    const pw = tw + size * 2.2,
      ph = size * 1.55;
    x.fillStyle = 'rgba(0,0,0,0.35)';
    x.beginPath();
    x.roundRect(-pw / 2 + 2, -ph / 2 + 3, pw, ph, 4);
    x.fill();
    x.fillStyle = lin(x, 0, -ph / 2, 0, ph / 2, [
      [0, mix(E.metal, '#fff', 0.35)],
      [0.45, E.metal],
      [1, mix(E.metal, '#000', 0.45)]
    ]);
    x.beginPath();
    x.roundRect(-pw / 2, -ph / 2, pw, ph, 4);
    x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.45)';
    x.lineWidth = 1.5;
    x.stroke();
    x.fillStyle = 'rgba(40,26,8,0.85)';
    x.fillText(E.label, 0, 1);
    x.fillStyle = 'rgba(255,240,200,0.25)';
    x.fillText(E.label, 0, 2.2);
    for (const sx of [-pw / 2 + size * 0.55, pw / 2 - size * 0.55]) {
      x.fillStyle = mix(E.metal, '#000', 0.35);
      x.beginPath();
      x.arc(sx, 0, size * 0.22, 0, TAU);
      x.fill();
      x.strokeStyle = 'rgba(0,0,0,0.6)';
      x.lineWidth = 1.2;
      x.beginPath();
      x.moveTo(sx - size * 0.15, -size * 0.1);
      x.lineTo(sx + size * 0.15, size * 0.1);
      x.stroke();
    }
  }
  x.restore();
}
function rivetRow(x, pts, r, col) {
  for (const [px, py, a = 1] of pts) {
    x.fillStyle = `rgba(0,0,0,${0.45 * a})`;
    x.beginPath();
    x.arc(px + r * 0.3, py + r * 0.4, r, 0, TAU);
    x.fill();
    x.fillStyle = lin(x, px - r, py - r, px + r, py + r, [
      [0, mix(col, '#fff', 0.35)],
      [1, mix(col, '#000', 0.4)]
    ]);
    x.beginPath();
    x.arc(px, py, r, 0, TAU);
    x.fill();
  }
}
let CYL_ERA = null; // (set while a tank is drawn: its cylinders are riveted, seamed, strapped for their era)

// ---------------------------------------------------------------- fins ----------------------------------------------------------------
export const FIN_SHAPE = {
  // L: blade length; r0: half width at the root; r1: half width at the tip; flare: how the edge bows out
  rubber: { L: 560, r0: 62, r1: 112, flare: 0.25 },
  split: { L: 600, r0: 62, r1: 104, flare: 0.15, split: true },
  long: { L: 700, r0: 56, r1: 78, flare: 0.05 },
  free: { L: 790, r0: 52, r1: 70, flare: 0.02, carbon: true },
  jet: { L: 450, r0: 72, r1: 118, flare: 0, vents: true, square: true }
};
export function finColours(def) {
  // (7.38.0) exported: the diver's fins take the same colours as their item picture
  const L = def.finLook,
    arch = def.arch || 'rubber',
    E = eraOf(def);
  // (5.15.4) an exotic's rubber is its era's: wooden paddles on the old pearl and sponge boats, red-brown gum rubber
  // between the wars, black rubber after, with the expedition's colour as its stripe
  if (E)
    return E.era === 'victorian'
      ? { body: '#6a4a2a', mid: '#9a7448', acc: E.leather, fx: null, glass: false, E }
      : E.era === 'interwar'
        ? { body: '#5a2e22', mid: '#8a4a34', acc: '#9a7840', fx: null, glass: false, E }
        : { body: '#1c1e20', mid: '#3a3e42', acc: mix(E.paint, '#6a675c', 0.2), fx: null, glass: false, E };
  // (5.12.6) plain fins in real moulded-rubber colours, all muted: most commons black, the rest a quiet colour of their own
  const QUIET = [
    ['#1d2023', '#3a3f43'],
    ['#2a2c2e', '#4a4e52'],
    ['#2e3324', '#55603e'],
    ['#3e2a20', '#6e4a34'],
    ['#1e2633', '#3a4a60'],
    ['#5a5548', '#8a8470']
  ];
  if (!(L && L.c)) {
    const hh = hash(def.id || arch),
      r = RK[def.rarity] || 0;
    if (r >= 1 || hh % 10 >= 7) {
      const q = QUIET[r === 0 ? 1 : (hh >>> 3) % QUIET.length];
      return { body: q[0], mid: q[1], acc: '#7a6040', fx: null, glass: false };
    }
  }
  const base =
    L && L.c
      ? L.c
      : {
          rubber: ['#1d2023', '#3a3f43'],
          split: ['#23262a', '#454b4f'],
          long: ['#1c1e21', '#3c4146'],
          free: ['#141516', '#2c2e30'],
          jet: ['#202122', '#454646']
        }[arch] || ['#202224', '#40454a'];
  return { body: base[0], mid: base[1], acc: (L && (L.stripe || (L.c && L.c[2]))) || '#6a5a3e', fx: L && L.fx, glass: L && L.fx === 'glass' };
}
function oneFin(x, S, C, k, far) {
  const { L, r0, r1, flare } = S,
    rootX = 250,
    tipX = rootX + L;
  // the blade's outline, top view a little foreshortened: rails bow out slightly; the tip square, rounded or split
  const edge = (side) => {
    const sgn = side;
    x.lineTo(rootX + L * 0.35, sgn * (r0 + (r1 - r0) * (0.35 + flare)));
    x.quadraticCurveTo(rootX + L * 0.8, sgn * (r1 * (1 + flare * 0.2)), tipX - (S.square ? 6 : 30), sgn * r1);
  };
  const blade = () => {
    x.beginPath();
    x.moveTo(rootX, -r0);
    edge(-1);
    if (S.square) {
      x.quadraticCurveTo(tipX + 2, -r1 * 0.99, tipX, -r1 * 0.86);
      x.quadraticCurveTo(tipX + 9, 0, tipX, r1 * 0.86);
      x.quadraticCurveTo(tipX + 2, r1 * 0.99, tipX - 6, r1 * 0.98);
    } // (9.27.0) the square tip bowed a little and its corners eased, never ruled
    else if (S.split) {
      x.quadraticCurveTo(tipX + 14, -r1 * 0.75, tipX, -r1 * 0.1);
      x.lineTo(rootX + L * 0.55, -4);
      x.lineTo(rootX + L * 0.55, 4);
      x.lineTo(tipX, r1 * 0.1);
      x.quadraticCurveTo(tipX + 14, r1 * 0.75, tipX - 30, r1);
    } else x.quadraticCurveTo(tipX + 26, 0, tipX - 30, r1);
    x.lineTo(rootX + L * 0.35, r0 + (r1 - r0) * (0.35 + flare));
    x.lineTo(rootX, r0);
    x.closePath();
  };
  // the blade: lit from the top, darker to its lower rail; the tip curls up a little into the light
  x.save();
  blade();
  x.fillStyle = C.glass ? rgba(C.body, 0.45) : C.body;
  x.fill();
  x.clip();
  x.fillStyle = lin(x, 0, -r1, 0, r1, [
    [0, rgba('#ffffff', C.glass ? 0.25 : 0.14)],
    [0.45, 'rgba(255,255,255,0)'],
    [1, 'rgba(0,0,0,0.45)']
  ]);
  x.fillRect(rootX - 10, -r1 * 1.4, L + 60, r1 * 2.8);
  x.fillStyle = lin(x, rootX, 0, tipX, 0, [
    [0, 'rgba(0,0,0,0.25)'],
    [0.6, 'rgba(0,0,0,0)'],
    [1, rgba(C.mid, 0.55)]
  ]);
  x.fillRect(rootX - 10, -r1 * 1.4, L + 60, r1 * 2.8);
  if (S.carbon) {
    x.strokeStyle = 'rgba(255,255,255,0.05)';
    x.lineWidth = 3;
    for (let i = -40; i < 60; i++) {
      x.beginPath();
      x.moveTo(rootX + i * 14, -r1);
      x.lineTo(rootX + i * 14 + r1 * 2, r1);
      x.stroke();
    }
  } // the weave
  // ribs along the blade (a raised line with its lit side up); the rails thicker and catching the light
  for (const yy of S.split ? [-r0 * 0.55, r0 * 0.55] : [-r0 * 0.5, 0, r0 * 0.5]) {
    if (S.carbon) break;
    x.strokeStyle = 'rgba(0,0,0,0.45)';
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(rootX + 10, yy);
    x.quadraticCurveTo(rootX + L * 0.5, yy * 1.45, tipX - 60, yy * 1.7);
    x.stroke();
    x.strokeStyle = rgba('#ffffff', 0.1);
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(rootX + 10, yy - 4);
    x.quadraticCurveTo(rootX + L * 0.5, yy * 1.45 - 4, tipX - 60, yy * 1.7 - 4);
    x.stroke();
  }
  if (S.vents)
    for (let i = 0; i < 3; i++) {
      const vx = rootX + 50 + i * 54,
        h2 = r0 * (0.62 - i * 0.04); // (9.27.0) moulded vents: each a slot narrowing at its ends, slanting with the water's flow, its far wall lit
      const slot = (o) => {
        x.save();
        x.translate(vx + 13 + o, 0);
        x.rotate(0.12);
        x.beginPath();
        x.roundRect(-11, -h2, 22 - i * 1.5, h2 * 2, 10);
        x.restore();
      };
      x.fillStyle = 'rgba(255,255,255,0.1)';
      slot(2.5);
      x.fill();
      x.fillStyle = 'rgba(8,9,10,0.85)';
      slot(0);
      x.fill();
      x.fillStyle = 'rgba(255,255,255,0.07)';
      x.save();
      x.translate(vx + 13, 0);
      x.rotate(0.12);
      x.beginPath();
      x.roundRect(2, -h2 + 6, 6, h2 * 2 - 12, 3);
      x.fill();
      x.restore();
    }
  blade();
  x.strokeStyle = 'rgba(0,0,0,0.45)';
  x.lineWidth = 10;
  x.filter = 'blur(2px)';
  x.stroke();
  x.filter = 'none'; // its edge turning away, inside it
  x.restore();
  x.save();
  x.strokeStyle = rgba('#ffffff', 0.18);
  x.lineWidth = 4;
  x.beginPath();
  x.moveTo(rootX + 8, -r0 + 4);
  edge(-1);
  x.stroke();
  x.restore(); // the upper rail catches the light
  // rarity's work: a stripe down both rails (Uncommon up), wider and with a fine second line (Rare up)
  if (k >= 1) {
    x.save();
    blade();
    x.clip();
    x.strokeStyle = C.acc;
    x.lineWidth = k >= 2 ? 10 : 7;
    for (const sg of [-1, 1]) {
      x.beginPath();
      x.moveTo(rootX + 4, sg * (r0 - 12));
      x.lineTo(rootX + L * 0.35, sg * (r0 + (r1 - r0) * (0.35 + flare) - 12));
      x.quadraticCurveTo(rootX + L * 0.8, sg * (r1 * (1 + flare * 0.2) - 12), tipX - 40, sg * (r1 - 12));
      x.stroke();
    }
    x.restore();
  }
  // the foot pocket: a moulded shoe, its opening dark, a spring strap round the heel with its buckle
  const pocket = () => {
    x.beginPath();
    x.moveTo(rootX + 30, -r0 - 6);
    x.bezierCurveTo(rootX - 60, -r0 - 18, 70, -r0 - 4, 46, -26);
    x.bezierCurveTo(36, -8, 36, 8, 46, 26);
    x.bezierCurveTo(70, r0 + 4, rootX - 60, r0 + 18, rootX + 30, r0 + 6);
    x.closePath();
  };
  x.save();
  pocket();
  x.fillStyle = mix(C.body, '#000', 0.12);
  x.fill();
  x.clip();
  x.fillStyle = lin(x, 0, -r0 - 18, 0, r0 + 18, [
    [0, 'rgba(255,255,255,0.16)'],
    [0.5, 'rgba(255,255,255,0)'],
    [1, 'rgba(0,0,0,0.5)']
  ]);
  x.fillRect(0, -200, 400, 400);
  x.restore();
  x.save();
  pocket();
  x.clip();
  pocket();
  x.strokeStyle = 'rgba(0,0,0,0.45)';
  x.lineWidth = 9;
  x.filter = 'blur(2px)';
  x.stroke();
  x.filter = 'none';
  x.restore(); // (9.27.0) never an inked outline
  const opening = () => {
    x.beginPath();
    x.moveTo(62, -r0 * 0.1);
    x.bezierCurveTo(60, -r0 * 0.52, 120, -r0 * 0.56, 168, -r0 * 0.28);
    x.quadraticCurveTo(184, -4, 166, r0 * 0.22);
    x.bezierCurveTo(122, r0 * 0.48, 62, r0 * 0.46, 62, -r0 * 0.1);
    x.closePath();
  }; // the foot's opening, round at the heel, a little narrower at the toe
  x.fillStyle = 'rgba(6,6,7,0.92)';
  opening();
  x.fill();
  x.strokeStyle = rgba('#ffffff', 0.14);
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(70, 10);
  x.bezierCurveTo(84, r0 * 0.5, 156, r0 * 0.44, 172, 0);
  x.stroke(); // its lower lip lit
  if (k >= 3) {
    x.save();
    pocket();
    x.clip();
    x.setLineDash([7, 6]);
    x.strokeStyle = rgba(mix(C.acc, '#e8d8b0', 0.5), 0.8);
    x.lineWidth = 2.5;
    x.beginPath();
    x.moveTo(rootX + 18, -r0 + 4);
    x.bezierCurveTo(rootX - 70, -r0 - 6, 76, -r0 + 8, 56, -24);
    x.moveTo(rootX + 18, r0 - 4);
    x.bezierCurveTo(rootX - 70, r0 + 6, 76, r0 - 8, 56, 24);
    x.stroke();
    x.setLineDash([]);
    x.restore();
  } // stitched along the shoe's own edge
  const metal = k >= 2 ? (k >= 3 ? ['#b8955a', '#6e5428'] : ['#b8bcbc', '#5a5e60']) : ['#3a3c3e', '#1a1b1c'];
  x.strokeStyle = mix(C.body, '#000', 0.3);
  x.lineWidth = 16;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(70, -r0 + 6);
  x.bezierCurveTo(-10, -r0 + 10, -10, r0 - 10, 70, r0 - 6);
  x.stroke(); // the heel strap
  x.strokeStyle = rgba('#ffffff', 0.12);
  x.lineWidth = 4;
  x.beginPath();
  x.moveTo(66, -r0 + 2);
  x.bezierCurveTo(-6, -r0 + 6, -6, 0, 0, 10);
  x.stroke();
  x.fillStyle = lin(x, 64, -r0 - 6, 92, -r0 + 22, [
    [0, metal[0]],
    [1, metal[1]]
  ]);
  x.beginPath();
  x.moveTo(64, -r0 - 2);
  x.quadraticCurveTo(78, -r0 - 10, 96, -r0 - 4);
  x.lineTo(94, -r0 + 18);
  x.quadraticCurveTo(78, -r0 + 24, 62, -r0 + 18);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgba(0,0,0,0.4)';
  x.beginPath();
  x.moveTo(70, -r0 + 4);
  x.lineTo(88, -r0 + 2);
  x.lineTo(88, -r0 + 9);
  x.lineTo(70, -r0 + 11);
  x.closePath();
  x.fill(); // (9.27.0) the buckle, a moulded quick-release, its slot
  if (!far && C.E && C.E.label) {
    x.save();
    blade();
    x.clip();
    x.font = '600 34px "Alegreya SC", "Arial Narrow", sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    if (x.letterSpacing !== undefined) x.letterSpacing = '3px';
    x.fillStyle = 'rgba(0,0,0,0.35)';
    x.fillText(C.E.label, rootX + L * 0.5, 2);
    x.fillStyle = 'rgba(255,255,255,0.13)';
    x.fillText(C.E.label, rootX + L * 0.5, 0);
    x.restore();
  } // (5.15.4) the name moulded into the rubber
  if (far) {
    x.save();
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = 'rgba(10,12,14,0.32)';
    x.fillRect(-100, -300, 1400, 600);
    x.restore();
  }
}
export function drawFins3(ctx, w, h, def) {
  if (drawLegend(ctx, w, h, def)) return true;
  const S = FIN_SHAPE[def.arch] || FIN_SHAPE.rubber,
    C = finColours(def),
    k = RK[def.rarity] || 0,
    glow = k >= 4 ? (def.finLook && def.finLook.c && def.finLook.c[2]) || C.acc : null;
  fitted(ctx, w, h, (x, W, H) => {
    // the far fin first, laid a little higher and to the right, then the near one across it
    const totalL = 250 + S.L + 30,
      sc = Math.min(1, 880 / totalL);
    const lay = (dx, dy, rot, far) => {
      const L = document.createElement('canvas');
      L.width = W;
      L.height = H;
      const lx = L.getContext('2d');
      lx.translate(W / 2 - (totalL * sc) / 2 + dx, H / 2 + dy);
      lx.rotate(rot);
      lx.scale(sc, sc);
      oneFin(lx, S, C, k, far);
      x.drawImage(L, 0, 0);
    };
    lay(40, -40, -0.05, true);
    lay(0, 34, 0.025, false);
    if (glow) {
      x.save();
      x.globalCompositeOperation = 'source-atop';
      x.fillStyle = rgba(mix(glow, '#fff4dc', 0.4), 0.16);
      x.fillRect(0, 0, W, H);
      x.restore();
      sparks(x, W, H, glow, 7 + (hash(def.id) % 97));
    } // a living sheen on the fins themselves, and sparks
  });
  return true;
}

// ---------------------------------------------------------------- cameras ----------------------------------------------------------------
// (5.12.7) A camera in its underwater housing, seen from the front and a little above, turned to the left: a box with a
// lit top, a front and a darker side, its lens port, the controls on top. A compact sits in a clear polycarbonate case;
// a macro has a short port and a focus light; a housed camera is a solid metal housing with grip handles (and strobe
// arms from Rare up); a low-light camera a matte housing with a big flat port and no strobes.
function box(x, X, Y, w, h, d, cols) {
  // front face (X..X+w, Y..Y+h), the side and top drawn back by d at 30 degrees
  const dx = d * 0.85,
    dy = -d * 0.5;
  x.fillStyle = cols.top;
  x.beginPath();
  x.moveTo(X + 6, Y);
  x.lineTo(X + w - 6, Y);
  x.lineTo(X + w + dx - 6, Y + dy);
  x.lineTo(X + dx + 6, Y + dy);
  x.closePath();
  x.fill();
  x.fillStyle = cols.side;
  x.beginPath();
  x.moveTo(X + w, Y + 6);
  x.lineTo(X + w + dx, Y + dy + 6);
  x.lineTo(X + w + dx, Y + h + dy - 6);
  x.lineTo(X + w, Y + h - 6);
  x.closePath();
  x.fill();
  x.fillStyle = cols.front;
  x.beginPath();
  x.roundRect(X, Y, w, h, 10);
  x.fill();
  x.fillStyle = lin(x, 0, Y, 0, Y + h, [
    [0, 'rgba(255,255,255,0.14)'],
    [0.4, 'rgba(255,255,255,0)'],
    [1, 'rgba(0,0,0,0.35)']
  ]);
  x.beginPath();
  x.roundRect(X, Y, w, h, 10);
  x.fill();
  x.save();
  x.beginPath();
  x.roundRect(X, Y, w, h, 10);
  x.clip();
  x.strokeStyle = 'rgba(0,0,0,0.45)';
  x.lineWidth = 8;
  x.filter = 'blur(2px)';
  x.stroke();
  x.filter = 'none';
  x.restore(); // (9.27.0) its edge turning away, never inked
  x.strokeStyle = 'rgba(255,255,255,0.22)';
  x.lineWidth = 2.5;
  x.beginPath();
  x.moveTo(X + 8, Y + 2);
  x.lineTo(X + w - 8, Y + 2);
  x.stroke();
  x.strokeStyle = 'rgba(255,255,255,0.14)';
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(X + w + 1, Y + 8);
  x.lineTo(X + w + d * 0.85 - 2, Y - d * 0.5 + 8);
  x.stroke(); // the lit edge where front meets top and side
}
function port(x, cx, cy, r, ring, glass, dome, sq = 0.88) {
  // a round lens port; (6.2.0) sq: how round it looks (0.88 nearly face-on, ~0.3 seen edge-on at a tube's end)
  const k = sq / 0.88;
  x.fillStyle = 'rgba(0,0,0,0.35)';
  x.beginPath();
  x.ellipse(cx + 4, cy + 5, r * sq + 8 * k, r + 8, 0, 0, TAU);
  x.fill();
  x.fillStyle = lin(x, cx - r, cy - r, cx + r, cy + r, [
    [0, mix(ring, '#fff', 0.35)],
    [0.5, ring],
    [1, mix(ring, '#000', 0.5)]
  ]);
  x.beginPath();
  x.ellipse(cx, cy, r * sq + 7 * k, r + 7, 0, 0, TAU);
  x.fill();
  x.fillStyle = lin(x, cx - r * sq, cy - r, cx + r * sq, cy + r, [
    [0, glass[0]],
    [0.6, glass[1]],
    [1, '#030405']
  ]);
  x.beginPath();
  x.ellipse(cx, cy, r * sq, r, 0, 0, TAU);
  x.fill();
  x.fillStyle = 'rgba(8,10,12,0.9)';
  x.beginPath();
  x.ellipse(cx + 2 * k, cy + 2, r * 0.4 * k, r * 0.46, 0, 0, TAU);
  x.fill(); // the lens within
  x.fillStyle = `rgba(230,236,232,${dome ? 0.32 : 0.22})`;
  x.beginPath();
  x.ellipse(cx - r * 0.3 * k, cy - r * 0.38, r * 0.3 * k, r * 0.14, -0.6 * k, 0, TAU);
  x.fill(); // the glint on the glass
}
function strobeArm(x, sx, sy, ex, ey, metal, k) {
  x.lineCap = 'round';
  x.strokeStyle = mix(metal, '#000', 0.4);
  x.lineWidth = 16;
  x.beginPath();
  x.moveTo(sx, sy);
  x.lineTo((sx + ex) / 2, (sy + ey) / 2 - 30);
  x.lineTo(ex, ey);
  x.stroke();
  x.strokeStyle = metal;
  x.lineWidth = 10;
  x.stroke();
  x.strokeStyle = 'rgba(255,255,255,0.25)';
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(sx, sy - 3);
  x.lineTo((sx + ex) / 2, (sy + ey) / 2 - 33);
  x.lineTo(ex, ey - 3);
  x.stroke();
  for (const [bx, by] of [
    [sx, sy],
    [(sx + ex) / 2, (sy + ey) / 2 - 30]
  ]) {
    x.fillStyle = lin(x, bx - 10, by - 10, bx + 10, by + 10, [
      [0, mix(metal, '#fff', 0.4)],
      [1, mix(metal, '#000', 0.5)]
    ]);
    x.beginPath();
    x.arc(bx, by, 11, 0, TAU);
    x.fill();
  }
  // the strobe head: a short cylinder, its diffuser facing forward
  x.fillStyle = lin(x, 0, ey - 44, 0, ey + 44, [
    [0, '#4a4c4e'],
    [0.35, '#2a2c2e'],
    [1, '#0e0f10']
  ]);
  x.beginPath();
  x.roundRect(ex - 50, ey - 44, 96, 88, 18);
  x.fill();
  x.strokeStyle = 'rgba(0,0,0,0.6)';
  x.lineWidth = 3;
  x.stroke();
  for (let i = 1; i < 4; i++) {
    x.strokeStyle = 'rgba(255,255,255,0.08)';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(ex - 40 + i * 22, ey - 40);
    x.lineTo(ex - 40 + i * 22, ey + 40);
    x.stroke();
  } // ribs on its body
  x.fillStyle = lin(x, 0, ey - 40, 0, ey + 40, [
    [0, '#5a5c5e'],
    [1, '#1a1b1c']
  ]);
  x.beginPath();
  x.ellipse(ex - 50, ey, 20, 42, 0, 0, TAU);
  x.fill();
  x.fillStyle = lin(x, ex - 66, ey - 34, ex - 40, ey + 34, [
    [0, '#efebe0'],
    [0.6, '#c8c4b6'],
    [1, '#8e8a7e']
  ]);
  x.beginPath();
  x.ellipse(ex - 52, ey, 15, 34, 0, 0, TAU);
  x.fill(); // the diffuser
}
function camColours(def) {
  const L = typeof def.look === 'object' && def.look ? def.look : null,
    arch = def.arch || 'compact';
  const D = { compact: ['#c9d1d4', '#8e989c'], macro: ['#b9c2c4', '#7e888c'], housed: ['#4a5258', '#2c3236'], lowlight: ['#2a2c2e', '#17191a'] }[
    arch
  ] || ['#4a5258', '#2c3236'];
  const mute = (c) => mix(c, '#6a675c', 0.32); // (one mood: a housing's paint is weathered, never bright)
  return { body: L && L.body ? mute(L.body) : D[0], body2: L && L.body2 ? mute(L.body2) : D[1], acc: (L && L.accent) || '#b8955a' };
}
export function drawCam3(ctx, w, h, def) {
  if (drawLegend(ctx, w, h, def)) return true;
  const arch = def.arch || 'compact',
    k = RK[def.rarity] || 0,
    C = camColours(def),
    E = eraOf(def),
    clear = !E && (arch === 'compact' || arch === 'macro');
  let metal = k >= 3 ? '#a8864e' : k >= 1 ? '#9aa0a2' : '#5a5e60';
  if (E) {
    C.body = E.era === 'postwar' ? E.paint : E.era === 'interwar' ? '#4a4a42' : '#7a4e2a';
    C.body2 = mix(C.body, '#000', 0.4);
    C.acc = E.metal;
    metal = E.metal;
  } // (5.15.4) its era's housing
  // (5.15.2) each kind its own shape: a compact is a slim clamshell, a macro a small body with a long snout of a port,
  // a low-light camera a long tube housing; a housed camera keeps its square housing with handles and a dome port.
  // Within a kind, each model a little longer or squatter, its port a little bigger (from its id)
  const hv = hash(def.id || arch),
    var1 = 0.9 + ((hv >>> 3) % 5) * 0.05,
    var2 = 0.9 + ((hv >>> 7) % 5) * 0.05;
  if (arch !== 'housed') {
    fitted(ctx, w, h, (x, W, H) => {
      lsd = 11 + (hv % 97);
      const body = (X, Y, bw, bh, r, fill) => {
        const p = () => {
          x.beginPath();
          x.roundRect(X, Y, bw, bh, r);
        };
        x.fillStyle = fill;
        p();
        x.fill();
        mottle(x, p, ['rgba(255,255,255,0.04)', 'rgba(0,0,0,0.12)'], 160, 1, 4);
        shade(x, p, Y, Y + bh, 0.4, 0.5, 12);
        return p;
      };
      if (arch === 'compact') {
        // a slim clamshell of clear polycarbonate, the camera dark inside it, clips top and bottom, a lanyard loop
        const bw = 420 * var1,
          bh = 170 * var2,
          X = W / 2 - bw / 2,
          Y = H / 2 - bh / 2;
        body(X, Y, bw, bh, 34, rgba(C.body, 0.9));
        x.fillStyle = 'rgba(20,22,24,0.7)';
        x.beginPath();
        x.roundRect(X + 26, Y + 24, bw - 52, bh - 48, 18);
        x.fill(); // the camera within
        x.strokeStyle = 'rgba(0,0,0,0.35)';
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(X + 10, Y + bh / 2);
        x.lineTo(X + bw - 10, Y + bh / 2);
        x.stroke(); // the clamshell's seam
        for (const cxp of [X + bw * 0.3, X + bw * 0.7])
          for (const cyp of [Y - 4, Y + bh - 10]) {
            x.fillStyle = lin(x, 0, cyp, 0, cyp + 14, [
              [0, mix(metal, '#fff', 0.3)],
              [1, mix(metal, '#000', 0.4)]
            ]);
            x.beginPath();
            x.roundRect(cxp - 18, cyp, 36, 14, 4);
            x.fill();
          }
        port(x, X + bw - 96, Y + bh / 2, 46 * var2, metal, ['#2e3a3c', '#0c1214'], false);
        x.fillStyle = '#e8e2c8';
        x.beginPath();
        x.roundRect(X + 40, Y + 30, 30, 16, 4);
        x.fill(); // the flash window
        x.strokeStyle = '#2a2a28';
        x.lineWidth = 6;
        x.beginPath();
        x.moveTo(X - 6, Y + 40);
        x.bezierCurveTo(X - 60, Y + 50, X - 60, Y + bh + 30, X + 10, Y + bh - 20);
        x.stroke(); // the lanyard
        gloss(x, X + bw * 0.3, Y + 20, bw * 0.25, 8, -0.02, 0.5);
      } else if (arch === 'macro') {
        // a small body and, in front, a long snout of a port, ringed, a focus light on top
        const bw = 230 * var1,
          bh = 190 * var2,
          X = W / 2 + 40,
          Y = H / 2 - bh / 2;
        const sl = 210 * var1,
          sr = 56 * var2;
        x.fillStyle = lin(x, 0, H / 2 - sr, 0, H / 2 + sr, [
          [0, '#6a6e70'],
          [0.35, '#3a3c3e'],
          [1, '#121314']
        ]);
        x.beginPath();
        x.roundRect(X - sl, H / 2 - sr, sl + 20, sr * 2, 12);
        x.fill();
        // (9.27.0) the snout's grip rings, wrapping it
        for (let k2 = 1; k2 < 5; k2++) wrapBand(x, X - sl + (k2 * sl) / 5, H / 2, sr, 6, ['#5a5e60', '#2a2c2e', '#0e0f10'], 1);
        port(x, X - sl, H / 2, sr * 0.9, metal, ['#2e3a3c', '#0c1214'], false, 0.34); // (6.2.0) the snout's port seen from the side: an oval
        body(X, Y, bw, bh, 22, clear ? rgba(C.body, 0.9) : C.body);
        x.fillStyle = 'rgba(20,22,24,0.6)';
        x.beginPath();
        x.roundRect(X + 24, Y + 26, bw - 48, bh - 52, 12);
        x.fill();
        x.fillStyle = lin(x, 0, Y - 50, 0, Y, [
          [0, '#4a4c4e'],
          [1, '#1a1b1c']
        ]);
        x.beginPath();
        x.roundRect(X + bw * 0.3, Y - 46, 50, 50, 8);
        x.fill();
        halo(x, X + bw * 0.3 + 25, Y - 40, 30, '#f0ead0', 0.5);
        x.fillStyle = '#f4efd8';
        x.beginPath();
        x.arc(X + bw * 0.3 + 25, Y - 40, 10, 0, TAU);
        x.fill();
      } else {
        // low light: a long matte tube of a housing, its big flat port at the front end, handles on top, an end cap
        const L = 560 * var1,
          R = 92 * var2,
          X = W / 2 - L / 2 + 30,
          cy = H / 2 + 10;
        x.fillStyle = lin(x, 0, cy - R, 0, cy + R, [
          [0, mix(C.body, '#fff', 0.15)],
          [0.3, C.body],
          [0.8, mix(C.body, '#000', 0.5)],
          [1, mix(C.body, '#000', 0.7)]
        ]);
        x.beginPath();
        x.roundRect(X, cy - R, L, R * 2, 18);
        x.fill();
        mottle(
          x,
          () => {
            x.beginPath();
            x.roundRect(X, cy - R, L, R * 2, 18);
          },
          ['rgba(255,255,255,0.03)', 'rgba(0,0,0,0.15)'],
          200,
          1,
          4
        );
        x.save();
        x.beginPath();
        x.roundRect(X, cy - R, L, R * 2, 18);
        x.clip();
        x.filter = 'blur(3px)';
        x.strokeStyle = 'rgba(255,255,255,0.14)';
        x.lineWidth = 8;
        x.beginPath();
        x.moveTo(X + 40, cy - R * 0.62);
        x.lineTo(X + L * 0.5, cy - R * 0.64);
        x.moveTo(X + L * 0.56, cy - R * 0.64);
        x.lineTo(X + L - 30, cy - R * 0.6);
        x.stroke();
        x.filter = 'none';
        x.beginPath();
        x.roundRect(X, cy - R, L, R * 2, 18);
        x.strokeStyle = 'rgba(0,0,0,0.4)';
        x.lineWidth = 6;
        x.filter = 'blur(2px)';
        x.stroke();
        x.filter = 'none';
        x.restore(); // (9.27.0) a sheen along its top, its edge turning away
        for (const rx2 of [X + L * 0.3, X + L * 0.62])
          // its joints, bands round the tube
          wrapBand(x, rx2, cy, R, 10, [mix(C.body, '#fff', 0.1), mix(C.body, '#000', 0.35), mix(C.body, '#000', 0.6)], 2);
        for (const hx of [X + L * 0.25, X + L * 0.6]) {
          x.strokeStyle = '#1a1b1c';
          x.lineWidth = 14;
          x.lineCap = 'round';
          x.beginPath();
          x.moveTo(hx, cy - R);
          x.quadraticCurveTo(hx + 50, cy - R - 70, hx + 100, cy - R);
          x.stroke();
        }
        x.fillStyle = lin(x, 0, cy - R, 0, cy + R, [
          [0, '#3a3c3e'],
          [1, '#0e0f10']
        ]);
        x.beginPath();
        x.roundRect(X + L - 10, cy - R + 10, 40, R * 2 - 20, 10);
        x.fill();
        x.fillStyle = mix(C.body, '#000', 0.3);
        x.beginPath();
        x.ellipse(X, cy, R * 0.32, R, 0, 0, TAU);
        x.fill();
        port(x, X - 4, cy, R * 0.86, E ? E.metal : '#2a2c2e', ['#1c2a2a', '#08100f'], false, 0.32); /* (6.2.0) the tube's end port, edge-on */
        if (E) {
          if (E.era !== 'postwar') {
            const pts = [];
            for (let a = 0; a < TAU - 0.01; a += TAU / 12) pts.push([X - 4 + Math.cos(a) * R * 0.33, cy + Math.sin(a) * R * 0.98, 1]);
            rivetRow(x, pts, 4, E.metal);
          }
          eraMark(x, E, X + L * 0.46, cy + R * 0.45, 24, 0, C.body);
        }
      }
      if (E && arch === 'macro') eraMark(x, E, W / 2 + 40 + 115 * var1, H / 2 + 60 * var2, 18, 0, C.body);
      // (9.27.0, owner's item pass) the ruled line drawn under every exotic here (a stand-in for a brass bead) is gone
      if (k >= 4 && !def.coin) sparks(x, W, H, C.acc, 11 + (hv % 97));
    });
    return true;
  }
  fitted(ctx, w, h, (x, W, H) => {
    const big = arch === 'housed' || arch === 'lowlight',
      bw = big ? 360 : 330,
      bh = big ? 250 : 230,
      bd = big ? 130 : 110,
      X = W / 2 - bw / 2 - 50,
      Y = H / 2 - bh / 2 + 36;
    if (big && k >= 2 && arch === 'housed') {
      strobeArm(x, X - 14, Y + 60, X - 190, Y - 20, metal, k);
      strobeArm(x, X + bw + bd * 0.85 + 16, Y + 50, X + bw + bd * 0.85 + 200, Y - 30, metal, k);
    }
    // grip handles either side of a big housing
    if (big)
      for (const hx of [X - 26, X + bw + bd * 0.85 + 4]) {
        x.fillStyle = '#1a1b1c';
        x.beginPath();
        x.roundRect(hx, Y + 20, 26, bh - 30, 12);
        x.fill();
        x.fillStyle = lin(x, hx, 0, hx + 26, 0, [
          [0, '#4a4c4e'],
          [0.4, '#2a2c2e'],
          [1, '#0e0f10']
        ]);
        x.beginPath();
        x.roundRect(hx + 3, Y + 24, 20, bh - 38, 10);
        x.fill();
      }
    const cols = clear
      ? { front: rgba(C.body, 0.85), side: rgba(mix(C.body, '#000', 0.25), 0.9), top: rgba(mix(C.body, '#fff', 0.25), 0.9) }
      : { front: C.body, side: mix(C.body, '#000', 0.35), top: mix(C.body, '#fff', 0.18) };
    box(x, X, Y, bw, bh, bd, cols);
    if (clear) {
      x.fillStyle = 'rgba(20,22,24,0.55)';
      x.beginPath();
      x.roundRect(X + 30, Y + 30, bw - 60, bh - 60, 8);
      x.fill();
    } // the camera seen through the clear case
    // controls on top: the shutter lever, knobs; a latch on the side
    x.fillStyle = '#1c1d1e';
    x.beginPath();
    x.roundRect(X + bw * 0.62, Y - 30, 46, 22, 6);
    x.fill();
    x.fillStyle = metal;
    x.beginPath();
    x.roundRect(X + bw * 0.62 + 4, Y - 26, 38, 8, 4);
    x.fill();
    for (const kx of [X + bw * 0.2, X + bw * 0.36]) {
      x.fillStyle = lin(x, kx - 12, 0, kx + 12, 0, [
        [0, mix(metal, '#fff', 0.3)],
        [1, mix(metal, '#000', 0.45)]
      ]);
      x.beginPath();
      x.roundRect(kx - 12, Y - 22, 24, 18, 5);
      x.fill();
    }
    x.fillStyle = metal;
    x.beginPath();
    x.roundRect(X + bw + 20, Y + bh * 0.4, 18, 40, 5);
    x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.5)';
    x.lineWidth = 2;
    x.stroke();
    // the port: big and flat for low light, short and forward for macro, domed on a housing
    const pr = arch === 'lowlight' ? bh * 0.4 : arch === 'macro' ? bh * 0.26 : bh * 0.34,
      pcx = X + bw * 0.42,
      pcy = Y + bh * 0.55;
    if (arch === 'macro') {
      x.fillStyle = lin(x, 0, pcy - pr, 0, pcy + pr, [
        [0, '#5a5e60'],
        [0.5, '#2a2c2e'],
        [1, '#121314']
      ]);
      x.beginPath();
      x.roundRect(pcx - pr - 60, pcy - pr * 0.95, 70, pr * 1.9, 10);
      x.fill();
    }
    port(
      x,
      arch === 'macro' ? pcx - 60 : pcx,
      pcy,
      pr,
      arch === 'lowlight' ? '#2a2c2e' : metal,
      arch === 'lowlight' ? ['#1c2a2a', '#08100f'] : ['#2e3a3c', '#0c1214'],
      arch === 'housed'
    );
    if (arch === 'macro') {
      x.fillStyle = '#e8e2c8';
      x.beginPath();
      x.arc(X + bw - 34, Y + 34, 12, 0, TAU);
      x.fill();
      x.strokeStyle = 'rgba(0,0,0,0.5)';
      x.lineWidth = 3;
      x.stroke();
    } // the focus light
    if (k >= 3 && !E) {
      x.strokeStyle = rgba(C.acc, 0.85);
      x.lineWidth = 3;
      x.setLineDash([]);
      x.beginPath();
      x.roundRect(X + 10, Y + 10, bw - 20, bh - 20, 6);
      x.stroke();
    } // a fine brass bead round the front
    if (E) {
      // (5.15.4) the old eras: a riveted housing, the port bolted on; the post-war one painted, its name stencilled
      if (E.era !== 'postwar') {
        const pts = [];
        for (let i = 0; i <= 8; i++) {
          pts.push([X + 14 + ((bw - 28) * i) / 8, Y + 12, 1], [X + 14 + ((bw - 28) * i) / 8, Y + bh - 12, 0.8]);
        }
        for (let i = 1; i < 5; i++) pts.push([X + 12, Y + 12 + ((bh - 24) * i) / 5, 0.9], [X + bw - 12, Y + 12 + ((bh - 24) * i) / 5, 0.9]);
        rivetRow(x, pts, 5, E.era === 'victorian' ? E.metal : '#8a8a7e');
        const pcx2 = arch === 'macro' ? pcx - 60 : pcx,
          pts2 = [];
        for (let a = 0; a < TAU - 0.01; a += TAU / 10) pts2.push([pcx2 + Math.cos(a) * (pr * 0.88 + 16), pcy + Math.sin(a) * (pr + 16), 1]);
        rivetRow(x, pts2, 5, E.metal);
      }
      eraMark(x, E, X + bw * 0.78, Y + bh - 32, 18, 0, C.body);
    }
    if (k >= 4 && !def.coin) sparks(x, W, H, C.acc, 11 + (hash(def.id) % 97));
  });
  return true;
}

// ---------------------------------------------------------------- tanks ----------------------------------------------------------------
// (5.12.8) Cylinders laid on their side, valve to the right: a round body lit from the top, the domed shoulder, a pillar
// valve with its handwheel, a rubber boot on the base. A twin set rides on a manifold, a sidemount pair is strapped one
// behind the other, a rebreather is its compact unit with two small bottles and its hoses.
// (9.27.0, owner's item pass: no ruled boxes, no inked outlines) a cylinder lying on its side, lit from above: its
// shoulder domed into the neck, its edge turning away inside it, a soft sheen along the top broken by scuffs, the
// rubber boot ribbed and following the base's curve, a band that wraps it, and a turned valve
function wrapBand(x, cx, Y, R, w, cols, over = 2) {
  // a band round a cylinder: edges bowed a little with its roundness, standing a hair proud of it
  const bow = R * 0.07;
  x.fillStyle = lin(x, 0, Y - R, 0, Y + R, [
    [0, cols[0]],
    [0.45, cols[1]],
    [1, cols[2]]
  ]);
  x.beginPath();
  x.moveTo(cx, Y - R - over);
  x.lineTo(cx + w, Y - R - over);
  x.quadraticCurveTo(cx + w + bow, Y, cx + w, Y + R + over);
  x.lineTo(cx, Y + R + over);
  x.quadraticCurveTo(cx + bow, Y, cx, Y - R - over);
  x.closePath();
  x.fill();
  x.strokeStyle = 'rgba(255,255,255,0.18)';
  x.lineWidth = 1.2;
  x.beginPath();
  x.moveTo(cx + 1.5, Y - R + 2);
  x.quadraticCurveTo(cx + bow + 1.5, Y - R * 0.4, cx + 2, Y - R * 0.1);
  x.stroke();
  x.fillStyle = 'rgba(0,0,0,0.22)';
  x.beginPath();
  x.moveTo(cx + w, Y - R);
  x.quadraticCurveTo(cx + w + bow, Y, cx + w, Y + R);
  x.lineTo(cx + w + 3, Y + R);
  x.quadraticCurveTo(cx + w + bow + 3, Y, cx + w + 3, Y - R);
  x.closePath();
  x.fill(); // its shadow on the cylinder
}
function cylinder(x, X, Y, L, R, body, band, valve, k) {
  x.save();
  x.filter = 'blur(6px)';
  x.fillStyle = 'rgba(0,0,0,0.25)';
  x.beginPath();
  x.ellipse(X + L / 2, Y + R + 6, L / 2, 8, 0, 0, TAU);
  x.fill();
  x.restore();
  const outline = () => {
    x.beginPath();
    x.moveTo(X + R * 0.4, Y - R);
    x.lineTo(X + L - R * 0.9, Y - R);
    x.bezierCurveTo(X + L, Y - R, X + L + R * 0.25, Y - R * 0.45, X + L + R * 0.3, Y);
    x.bezierCurveTo(X + L + R * 0.25, Y + R * 0.45, X + L, Y + R, X + L - R * 0.9, Y + R);
    x.lineTo(X + R * 0.4, Y + R);
    x.quadraticCurveTo(X, Y + R, X, Y);
    x.quadraticCurveTo(X, Y - R, X + R * 0.4, Y - R);
    x.closePath();
  };
  x.fillStyle = lin(x, 0, Y - R, 0, Y + R, [
    [0, mix(body[1], '#fff', 0.2)],
    [0.16, body[0]],
    [0.42, body[1]],
    [0.8, body[2]],
    [1, mix(body[2], '#000', 0.4)]
  ]);
  outline();
  x.fill();
  x.save();
  outline();
  x.clip();
  {
    const g = x.createRadialGradient(X + L - R * 0.55, Y - R * 0.3, R * 0.1, X + L - R * 0.55, Y, R * 1.2);
    g.addColorStop(0, 'rgba(255,255,255,0.12)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(X + L - R * 1.6, Y - R, R * 2, R * 2);
  } // the shoulder's dome catching the light
  x.strokeStyle = 'rgba(0,0,0,0.18)';
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(X + L - R * 0.9, Y - R);
  x.quadraticCurveTo(X + L - R * 0.72, Y, X + L - R * 0.9, Y + R);
  x.stroke(); // where the shoulder begins
  x.filter = 'blur(3px)';
  x.strokeStyle = 'rgba(255,255,255,0.32)';
  x.lineWidth = 7;
  x.beginPath();
  x.moveTo(X + R * 0.6, Y - R * 0.6);
  x.lineTo(X + L * 0.38, Y - R * 0.62);
  x.moveTo(X + L * 0.44, Y - R * 0.62);
  x.lineTo(X + L - R * 1.1, Y - R * 0.58);
  x.stroke();
  x.filter = 'none'; // the sheen along its top, broken
  let sd = Math.round(X * 3 + Y * 7 + L);
  const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 14; i++) {
    const px = X + R * 0.5 + r() * (L - R),
      py = Y - R * 0.9 + r() * R * 1.8,
      l = 6 + r() * 26;
    x.strokeStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${(0.06 + r() * 0.1).toFixed(2)})`;
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + l, py + (r() - 0.5) * 4);
    x.stroke();
  } // scuffs
  outline();
  x.strokeStyle = 'rgba(0,0,0,0.42)';
  x.lineWidth = 5;
  x.filter = 'blur(1.5px)';
  x.stroke();
  x.filter = 'none'; // its edge turning away, inside it
  x.restore();
  // the rubber boot on the base: its end following the base's curve, ribbed
  const bw = R * 0.55;
  x.fillStyle = lin(x, 0, Y - R, 0, Y + R, [
    [0, '#3e3e3c'],
    [0.35, '#222221'],
    [1, '#0a0a0a']
  ]);
  x.beginPath();
  x.moveTo(X - 4 + R * 0.3, Y - R - 2);
  x.lineTo(X - 4 + bw, Y - R - 2);
  x.quadraticCurveTo(X - 4 + bw + R * 0.08, Y, X - 4 + bw, Y + R + 2);
  x.lineTo(X - 4 + R * 0.3, Y + R + 2);
  x.quadraticCurveTo(X - 6, Y + R, X - 6, Y);
  x.quadraticCurveTo(X - 6, Y - R, X - 4 + R * 0.3, Y - R - 2);
  x.closePath();
  x.fill();
  for (let i = 1; i < 4; i++) {
    const bx = X - 4 + R * 0.12 + i * bw * 0.22;
    x.strokeStyle = 'rgba(0,0,0,0.5)';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(bx, Y - R * 0.96);
    x.quadraticCurveTo(bx + R * 0.05, Y, bx, Y + R * 0.96);
    x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.08)';
    x.beginPath();
    x.moveTo(bx - 2, Y - R * 0.9);
    x.quadraticCurveTo(bx + R * 0.05 - 2, Y, bx - 2, Y + R * 0.9);
    x.stroke();
  }
  if (band) wrapBand(x, X + L * 0.62, Y, R, L * 0.05, [mix(band, '#fff', 0.2), band, mix(band, '#000', 0.45)], 1);
  brassNeck(x, X + L + R * 0.26, Y, R * 0.36, [mix(valve, '#fff', 0.4), valve, mix(valve, '#000', 0.5)]);
  // (5.15.4) the old eras: a riveted ring at the base and the shoulder; a copper flask is also seamed along its length
  // and carried in leather straps with brass buckles
  const E = CYL_ERA;
  if (E && E.era !== 'postwar') {
    const ring = (rx) => {
      const pts = [];
      for (let t = -0.8; t <= 0.81; t += 0.2) pts.push([rx + Math.abs(t) * R * 0.08, Y + t * R, 1 - Math.abs(t) * 0.5]);
      rivetRow(x, pts, Math.max(3.5, R * 0.065), E.era === 'victorian' ? '#b07850' : '#8a8a7e');
    };
    ring(X + R * 0.75);
    ring(X + L - R * 1.05);
    if (E.era === 'victorian') {
      x.strokeStyle = 'rgba(30,14,6,0.5)';
      x.lineWidth = 2.5;
      x.beginPath();
      x.moveTo(X + R * 0.8, Y + R * 0.12);
      x.lineTo(X + L - R * 1.1, Y + R * 0.12);
      x.stroke();
      const pts = [];
      for (let px = X + R * 1.1; px < X + L - R * 1.2; px += R * 0.42) pts.push([px, Y + R * 0.12, 0.9]);
      rivetRow(x, pts, Math.max(2, R * 0.04), '#b07850');
      for (const fx2 of [0.3, 0.62]) {
        const sx = X + L * fx2,
          bw2 = R * 0.32;
        wrapBand(x, sx, Y, R, bw2, [mix(E.leather, '#fff', 0.2), E.leather, mix(E.leather, '#000', 0.5)]); // (9.27.0) the strap wraps it
        x.setLineDash([5, 4]);
        x.strokeStyle = 'rgba(220,200,160,0.4)';
        x.lineWidth = 1.5;
        for (const o of [4, bw2 - 4]) {
          x.beginPath();
          x.moveTo(sx + o, Y - R);
          x.quadraticCurveTo(sx + o + R * 0.07, Y, sx + o, Y + R);
          x.stroke();
        }
        x.setLineDash([]);
        const by = Y - R * 0.12;
        x.fillStyle = lin(x, sx - 4, by - R * 0.2, sx + bw2, by + R * 0.2, [
          [0, mix(E.metal, '#fff', 0.35)],
          [0.5, E.metal],
          [1, mix(E.metal, '#000', 0.45)]
        ]);
        x.beginPath();
        x.roundRect(sx - 4, by - R * 0.2, bw2 + 8, R * 0.4, R * 0.1);
        x.fill(); // the buckle, its corners round
        x.fillStyle = mix(E.leather, '#000', 0.35);
        x.beginPath();
        x.roundRect(sx + 2, by - R * 0.11, bw2 - 4, R * 0.22, R * 0.05);
        x.fill();
        x.strokeStyle = mix(E.metal, '#fff', 0.2);
        x.lineWidth = 2.5;
        x.beginPath();
        x.moveTo(sx, by);
        x.lineTo(sx + bw2 * 0.7, by - 1);
        x.stroke();
      }
    }
  }
}
function tankColours(def) {
  const T = def.tankLook,
    arch = def.arch || 'al';
  const D = {
    al: ['#b8bec1', '#8a9296', '#4e5559'],
    steel: ['#5a6064', '#3e4448', '#1c2022'],
    big: ['#6e6a4e', '#4e4a34', '#26241a'],
    twin: ['#5a6064', '#3e4448', '#1c2022'],
    side: ['#6a7074', '#484e52', '#24282a'],
    rebreather: ['#3a3c3e', '#24262a', '#0e0f10']
  }[arch] || ['#5a6064', '#3e4448', '#1c2022'];
  const mute = (c) => mix(c, '#6a675c', 0.4); // (painted cylinders weathered, never bright)
  return { body: T && T.body ? T.body.map(mute) : D, band: T && T.band ? T.band : null };
}
export function drawTank3(ctx, w, h, def) {
  if (drawLegend(ctx, w, h, def)) return true;
  const arch = def.arch || 'al',
    k = RK[def.rarity] || 0,
    C = tankColours(def),
    E = eraOf(def);
  let valve = k >= 3 ? '#a8864e' : k >= 2 ? '#c8ccce' : '#8e9396',
    band = k >= 1 ? C.band || '#7a6040' : null;
  if (E) {
    C.body = shade3(E.era === 'postwar' ? E.paint : E.body);
    valve = E.metal;
    band = E.era === 'postwar' ? mix(E.paint, '#e2dcc6', 0.55) : null;
  } // (5.15.4) its era's metal and paint
  CYL_ERA = E;
  fitted(ctx, w, h, (x, W, H) => {
    const big = (def.air || 20) > 90,
      L = big ? 640 : 560,
      R = big ? 70 : 62,
      X = W / 2 - L / 2 - 40;
    if (arch === 'twin') {
      cylinder(x, X + 20, H / 2 - R * 0.9, L, R * 0.9, C.body, band, valve, k);
      cylinder(x, X, H / 2 + R * 0.95, L, R * 0.9, C.body, band, valve, k);
      {
        const mx = X + L + R * 0.5,
          y0 = H / 2 - R * 0.9,
          y1 = H / 2 + R * 0.95;
        x.lineCap = 'round';
        x.strokeStyle = mix(valve, '#000', 0.5);
        x.lineWidth = 16;
        x.beginPath();
        x.moveTo(mx, y0);
        x.bezierCurveTo(mx + 34, y0 + 10, mx + 34, y1 - 10, mx + 6, y1);
        x.stroke(); // (9.27.0) the manifold, a bent pipe from valve to valve, never a box
        x.strokeStyle = valve;
        x.lineWidth = 11;
        x.stroke();
        x.strokeStyle = mix(valve, '#fff', 0.4);
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(mx + 2, y0 - 3);
        x.bezierCurveTo(mx + 32, y0 + 6, mx + 32, y1 - 14, mx + 6, y1 - 5);
        x.stroke();
        const cx2 = mx + 26,
          cy2 = (y0 + y1) / 2;
        x.fillStyle = lin(x, cx2 - 12, cy2 - 16, cx2 + 12, cy2 + 16, [
          [0, mix(valve, '#fff', 0.4)],
          [1, mix(valve, '#000', 0.5)]
        ]);
        x.beginPath();
        x.roundRect(cx2 - 12, cy2 - 16, 24, 32, 7);
        x.fill();
      } // the isolator in its middle
      for (const [xx, yy] of [
        [X + 20, H / 2 - R * 0.9],
        [X, H / 2 + R * 0.95]
      ])
        for (const f of [0.28, 0.55]) wrapBand(x, xx + L * f, yy, R * 0.9, 20, ['#4a4a46', '#2a2a28', '#121211']);
    } // the bands round each
    else if (arch === 'side') {
      cylinder(x, X + 60, H / 2 - R * 0.75, L, R * 0.85, C.body, band, valve, k);
      cylinder(x, X, H / 2 + R * 0.85, L, R * 0.85, C.body, band, valve, k);
      for (const [xx, yy] of [
        [X + 60, H / 2 - R * 0.75],
        [X, H / 2 + R * 0.85]
      ])
        for (const f of [0.2, 0.7]) {
          const bx = xx + L * f;
          x.lineCap = 'round';
          x.strokeStyle = '#0e0e0d';
          x.lineWidth = 9;
          x.beginPath();
          x.moveTo(bx, yy - R * 0.92);
          x.quadraticCurveTo(bx + 9, yy, bx + 2, yy + R * 0.92);
          x.stroke();
          x.strokeStyle = 'rgba(255,255,255,0.12)';
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(bx - 2, yy - R * 0.85);
          x.quadraticCurveTo(bx + 6, yy - R * 0.2, bx + 3, yy);
          x.stroke();
        }
    } // (9.27.0) bungee cords bending round each cylinder
    else if (arch === 'rebreather') {
      // the unit: a moulded case, two small bottles beside it, the loop's hoses
      cylinder(
        x,
        X + 360,
        H / 2 + 70,
        300,
        40,
        C.body.map((c) => mix(c, '#8a9296', 0.3)),
        band,
        valve,
        k
      );
      cylinder(
        x,
        X + 360,
        H / 2 - 70,
        300,
        40,
        C.body.map((c) => mix(c, '#8a9296', 0.3)),
        band,
        valve,
        k
      );
      // (9.27.0, owner's item pass: the case was a ruled box with two bars, its bottles not joined to it) a moulded case,
      // its corners rounded and its faces bulging a little, the lid's seam running round it with two latches; hoses from
      // its side to each bottle's valve
      const cy0 = H / 2,
        case_ = () =>
          smoothPath(x, [
            [X + 14, cy0 - 118],
            [X + 165, cy0 - 126],
            [X + 316, cy0 - 118],
            [X + 334, cy0 - 60],
            [X + 334, cy0 + 60],
            [X + 316, cy0 + 118],
            [X + 165, cy0 + 124],
            [X + 14, cy0 + 118],
            [X - 4, cy0 + 60],
            [X - 4, cy0 - 60]
          ]);
      for (const by of [cy0 - 70, cy0 + 70]) {
        x.lineCap = 'round';
        x.strokeStyle = '#141414';
        x.lineWidth = 12;
        x.beginPath();
        x.moveTo(X + 326, cy0 + (by < cy0 ? -30 : 30));
        x.bezierCurveTo(X + 380, cy0 + (by < cy0 ? -30 : 30), X + 640, by + (by < cy0 ? -60 : 60), X + 676, by);
        x.stroke();
        x.strokeStyle = 'rgba(255,255,255,0.1)';
        x.lineWidth = 3;
        x.stroke();
      } // the hoses, round behind the bottles to their valves
      x.save();
      x.filter = 'blur(8px)';
      x.fillStyle = 'rgba(0,0,0,0.3)';
      x.translate(4, 10);
      case_();
      x.fill();
      x.restore();
      x.fillStyle = lin(x, 0, cy0 - 124, 0, cy0 + 124, [
        [0, mix(C.body[0], '#fff', 0.14)],
        [0.45, C.body[1]],
        [1, C.body[2]]
      ]);
      case_();
      x.fill();
      x.save();
      case_();
      x.clip();
      {
        const g = x.createRadialGradient(X + 120, cy0 - 70, 10, X + 140, cy0 - 40, 220);
        g.addColorStop(0, 'rgba(255,255,255,0.12)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = g;
        x.fillRect(X - 10, cy0 - 130, 350, 260);
      }
      case_();
      x.strokeStyle = 'rgba(0,0,0,0.45)';
      x.lineWidth = 6;
      x.filter = 'blur(2px)';
      x.stroke();
      x.filter = 'none';
      x.restore();
      x.strokeStyle = 'rgba(0,0,0,0.5)';
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(X - 2, cy0 - 36);
      x.bezierCurveTo(X + 100, cy0 - 42, X + 230, cy0 - 42, X + 332, cy0 - 34);
      x.stroke();
      x.strokeStyle = 'rgba(255,255,255,0.14)';
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(X, cy0 - 39);
      x.bezierCurveTo(X + 100, cy0 - 45, X + 230, cy0 - 45, X + 330, cy0 - 37);
      x.stroke(); // the lid's seam
      for (const lx of [X + 60, X + 250]) {
        x.fillStyle = lin(x, lx - 14, cy0 - 56, lx + 14, cy0 - 20, [
          [0, '#9a9c98'],
          [1, '#2a2c2a']
        ]);
        x.beginPath();
        x.roundRect(lx - 14, cy0 - 56, 28, 34, 6);
        x.fill();
        x.fillStyle = 'rgba(0,0,0,0.5)';
        x.beginPath();
        x.roundRect(lx - 8, cy0 - 46, 16, 8, 3);
        x.fill();
      } // the latches
      x.strokeStyle = '#111';
      x.lineWidth = 18;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(X + 80, H / 2 - 120);
      x.bezierCurveTo(X + 60, H / 2 - 190, X + 260, H / 2 - 200, X + 250, H / 2 - 120);
      x.stroke(); // the breathing loop
      x.strokeStyle = 'rgba(255,255,255,0.1)';
      x.lineWidth = 5;
      x.stroke();
    } else cylinder(x, X, H / 2, L, R, C.body, band, valve, k);
    if (E) {
      const my = arch === 'twin' ? H / 2 - R * 0.9 : arch === 'side' ? H / 2 - R * 0.75 : H / 2,
        mx = arch === 'rebreather' ? X + 165 : arch === 'side' ? X + 60 + L * 0.46 : X + L * 0.46;
      eraMark(
        x,
        E,
        mx,
        arch === 'rebreather' ? H / 2 - 6 : my + (E.era === 'victorian' ? -R * 0.45 : 0),
        E.era === 'postwar' ? 30 : 26,
        0,
        arch === 'rebreather' ? C.body[1] : C.body[1]
      );
    }
    if (k >= 4) sparks(x, W, H, C.band || '#c8a868', 13 + (hash(def.id) % 97));
  });
  CYL_ERA = null;
  return true;
}

// ---------------------------------------------------------------- bags ----------------------------------------------------------------
// (5.12.8) A catch bag lying on its side, opening to the left: a mesh sack (its diamond weave shaded round the bulge), a
// drawstring or a hard collar with its spring flap, a handle loop; a divided specimen bag is a hard case, lid and
// compartments; a light bag fine, pale mesh.
function bagColours(def) {
  const B = def.bagLook,
    arch = def.arch || 'mesh';
  const D = { mesh: ['#3a4a3e', '#6e7a5e'], large: ['#2e3a34', '#5e6e5a'], divided: ['#3a3e40', '#7a8084'], light: ['#5a6252', '#9aa088'] }[arch] || [
    '#3a4a3e',
    '#6e7a5e'
  ];
  const mute = (c) => mix(c, '#6a675c', 0.25);
  return { body: B && B.body ? mute(B.body) : D[0], acc: B && B.accent ? B.accent : D[1] };
}
export function drawBag3(ctx, w, h, def) {
  if (drawLegend(ctx, w, h, def)) return true;
  const arch = def.arch || 'mesh',
    k = RK[def.rarity] || 0,
    C = bagColours(def),
    E = eraOf(def);
  let metal = k >= 3 ? '#a8864e' : k >= 2 ? '#b8bcbc' : '#6a6e70';
  // (5.15.4) an exotic bag in its era's stuff: a varnished wooden case or tarred hemp with leather straps; canvas with
  // leather; rubberised cloth in the expedition's colour with steel clips
  if (E) {
    C.body =
      E.era === 'postwar'
        ? E.paint
        : arch === 'divided'
          ? E.era === 'victorian'
            ? '#7a4e2a'
            : '#4a4a42'
          : E.era === 'victorian'
            ? '#5a4a30'
            : E.cloth;
    C.acc = E.era === 'postwar' ? '#2a2a28' : E.leather;
    metal = E.metal;
  }
  const sz = 0.8 + Math.min(1, ((def.slots || 3) - 2) / 12) * 0.35;
  fitted(ctx, w, h, (x, W, H) => {
    x.save();
    x.translate(W / 2, H / 2 + 10);
    x.scale(sz, sz);
    if (arch === 'divided') {
      // a hard case: lid, a body, compartments showing through a window, latches and a handle
      const bw = 520,
        bh = 230;
      x.fillStyle = mix(C.body, '#fff', 0.15);
      x.beginPath();
      x.moveTo(-bw / 2 + 20, -bh / 2);
      x.lineTo(bw / 2 - 20, -bh / 2);
      x.lineTo(bw / 2 + 50, -bh / 2 - 40);
      x.lineTo(-bw / 2 + 90, -bh / 2 - 40);
      x.closePath();
      x.fill();
      x.fillStyle = mix(C.body, '#000', 0.35);
      x.beginPath();
      x.moveTo(bw / 2, -bh / 2 + 10);
      x.lineTo(bw / 2 + 70, -bh / 2 - 30);
      x.lineTo(bw / 2 + 70, bh / 2 - 40);
      x.lineTo(bw / 2, bh / 2);
      x.closePath();
      x.fill();
      // (9.27.0, owner's item pass: its front was a dark window crossed by bars, a radio more than a case) a specimen case:
      // its front a row of compartment lids, each a little sunk, with a finger notch and a brass card holder; the edges
      // worn pale, corner caps of metal, a webbing strap round it, a leather handle on D-rings
      const face = () => {
        x.beginPath();
        x.roundRect(-bw / 2, -bh / 2, bw, bh, 14);
      };
      x.fillStyle = lin(x, 0, -bh / 2, 0, bh / 2, [
        [0, mix(C.body, '#fff', 0.1)],
        [0.6, C.body],
        [1, mix(C.body, '#000', 0.32)]
      ]);
      face();
      x.fill();
      x.save();
      face();
      x.clip();
      face();
      x.strokeStyle = 'rgba(0,0,0,0.45)';
      x.lineWidth = 8;
      x.filter = 'blur(2px)';
      x.stroke();
      x.filter = 'none';
      x.restore();
      x.strokeStyle = rgba(mix(C.body, '#fff', 0.45), 0.5);
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(-bw / 2 + 14, -bh / 2 + 1.5);
      x.lineTo(bw / 2 - 14, -bh / 2 + 1.5);
      x.stroke(); // the top edge worn pale
      const n = Math.max(2, Math.min(6, Math.round((def.slots || 4) / 2))),
        pw = (bw - 70) / n;
      for (let i = 0; i < n; i++) {
        const px = -bw / 2 + 35 + i * pw,
          py = -bh / 2 + 36,
          ph = bh - 84;
        x.fillStyle = 'rgba(0,0,0,0.3)';
        x.beginPath();
        x.roundRect(px + 4, py, pw - 8, ph, 6);
        x.fill(); // the recess
        x.fillStyle = lin(x, 0, py, 0, py + ph, [
          [0, mix(C.body, '#000', 0.12)],
          [1, mix(C.body, '#000', 0.3)]
        ]);
        x.beginPath();
        x.roundRect(px + 7, py + 3, pw - 14, ph - 6, 5);
        x.fill(); // the lid
        x.strokeStyle = rgba(mix(C.body, '#fff', 0.4), 0.35);
        x.lineWidth = 1.5;
        x.beginPath();
        x.moveTo(px + 10, py + ph - 4);
        x.lineTo(px + pw - 10, py + ph - 4);
        x.stroke(); // its lower edge catching the light
        x.fillStyle = 'rgba(0,0,0,0.5)';
        x.beginPath();
        x.ellipse(px + pw / 2, py + ph - 3, 13, 9, 0, Math.PI, TAU);
        x.fill(); // the finger notch
        const cx2 = px + pw / 2,
          cy2 = py + 26;
        x.fillStyle = lin(x, cx2 - 18, cy2 - 8, cx2 + 18, cy2 + 8, [
          [0, mix(metal, '#fff', 0.35)],
          [1, mix(metal, '#000', 0.4)]
        ]);
        x.beginPath();
        x.roundRect(cx2 - 18, cy2 - 9, 36, 18, 3);
        x.fill();
        x.fillStyle = '#d8ceb4';
        x.beginPath();
        x.roundRect(cx2 - 13, cy2 - 5, 26, 10, 1.5);
        x.fill();
        x.strokeStyle = 'rgba(60,50,30,0.5)';
        x.lineWidth = 1;
        x.beginPath();
        x.moveTo(cx2 - 9, cy2 - 1);
        x.lineTo(cx2 + 4 + (i % 3) * 2, cy2 - 1);
        x.stroke();
      } // its card holder, a word pencilled on the card
      for (const [cxx, cyy, sx, sy] of [
        [-bw / 2, -bh / 2, 1, 1],
        [bw / 2, -bh / 2, -1, 1],
        [-bw / 2, bh / 2, 1, -1],
        [bw / 2, bh / 2, -1, -1]
      ]) {
        x.fillStyle = lin(x, cxx, cyy, cxx + sx * 30, cyy + sy * 30, [
          [0, mix(metal, '#fff', 0.3)],
          [1, mix(metal, '#000', 0.45)]
        ]);
        x.beginPath();
        x.moveTo(cxx + sx * 2, cyy + sy * 30);
        x.quadraticCurveTo(cxx, cyy, cxx + sx * 30, cyy + sy * 2);
        x.lineTo(cxx + sx * 30, cyy + sy * 10);
        x.quadraticCurveTo(cxx + sx * 10, cyy + sy * 10, cxx + sx * 10, cyy + sy * 30);
        x.closePath();
        x.fill();
      } // corner caps
      for (const lx of [-bw / 2 + 60, bw / 2 - 100]) {
        x.fillStyle = lin(x, lx, -bh / 2 - 8, lx + 40, -bh / 2 + 18, [
          [0, mix(metal, '#fff', 0.35)],
          [1, mix(metal, '#000', 0.45)]
        ]);
        x.beginPath();
        x.moveTo(lx + 4, -bh / 2 - 8);
        x.lineTo(lx + 36, -bh / 2 - 8);
        x.quadraticCurveTo(lx + 40, -bh / 2 + 6, lx + 30, -bh / 2 + 18);
        x.lineTo(lx + 10, -bh / 2 + 18);
        x.quadraticCurveTo(lx, -bh / 2 + 6, lx + 4, -bh / 2 - 8);
        x.closePath();
        x.fill();
        x.fillStyle = 'rgba(0,0,0,0.45)';
        x.beginPath();
        x.ellipse(lx + 20, -bh / 2 + 8, 5, 3.5, 0, 0, TAU);
        x.fill();
      } // the latches, cast, their hasps over the lid's edge
      for (const sx of [-70, 70]) {
        x.strokeStyle = mix(metal, '#000', 0.2);
        x.lineWidth = 4;
        x.beginPath();
        x.ellipse(sx, -bh / 2 - 26, 8, 6, 0, Math.PI, TAU);
        x.stroke();
      } // the handle's D-rings
      x.strokeStyle = '#2a1e14';
      x.lineWidth = 16;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(-66, -bh / 2 - 30);
      x.bezierCurveTo(-56, -bh / 2 - 86, 56, -bh / 2 - 86, 66, -bh / 2 - 30);
      x.stroke();
      x.strokeStyle = 'rgba(255,230,190,0.16)';
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(-58, -bh / 2 - 40);
      x.bezierCurveTo(-46, -bh / 2 - 86, 46, -bh / 2 - 86, 56, -bh / 2 - 44);
      x.stroke(); // the leather handle
      if (k >= 1) {
        x.fillStyle = lin(x, 0, bh / 2 - 30, 0, bh / 2 - 14, [
          [0, mix(C.acc, '#fff', 0.2)],
          [1, mix(C.acc, '#000', 0.35)]
        ]);
        x.beginPath();
        x.moveTo(-bw / 2 - 2, bh / 2 - 30);
        x.lineTo(bw / 2, bh / 2 - 30);
        x.lineTo(bw / 2 + 70, bh / 2 - 68);
        x.lineTo(bw / 2 + 70, bh / 2 - 54);
        x.lineTo(bw / 2, bh / 2 - 16);
        x.lineTo(-bw / 2 - 2, bh / 2 - 16);
        x.closePath();
        x.fill();
      } // a webbing strap, round onto the side
    } else {
      // a mesh sack on its side, the opening to the left
      const L = arch === 'large' ? 560 : 500,
        R = arch === 'large' ? 120 : 100,
        light = arch === 'light';
      const sack = () => {
        x.beginPath();
        x.moveTo(-L / 2 + 40, -R * 0.75);
        x.bezierCurveTo(-L / 2 + 160, -R * 1.15, L / 2 - 120, -R * 1.05, L / 2, -R * 0.15);
        x.quadraticCurveTo(L / 2 + 14, 0, L / 2, R * 0.15);
        x.bezierCurveTo(L / 2 - 120, R * 1.05, -L / 2 + 160, R * 1.15, -L / 2 + 40, R * 0.75);
        x.closePath();
      };
      x.save();
      sack();
      x.fillStyle = rgba(C.body, light ? 0.55 : 0.85);
      x.fill();
      x.clip();
      x.fillStyle = lin(x, 0, -R, 0, R, [
        [0, 'rgba(255,255,255,0.18)'],
        [0.45, 'rgba(255,255,255,0)'],
        [1, 'rgba(0,0,0,0.45)']
      ]);
      x.fillRect(-L, -R * 1.4, L * 2, R * 2.8);
      const step = light ? 14 : 22;
      x.lineWidth = light ? 1.6 : 2.6; // the diamond weave, darker where the mesh turns away
      // (9.27.0) the weave curves round the bulge (a line across a round sack bows), each thread a little off true
      for (let i = -40; i < 40; i++) {
        for (const sg of [1, -1]) {
          const x0 = -L / 2 + i * step + Math.sin(i * 1.7) * 1.5,
            x1 = x0 + sg * R * 1.6,
            bow = sg * R * 0.28;
          x.strokeStyle = 'rgba(10,12,10,0.55)';
          x.beginPath();
          x.moveTo(x0, -R * 1.2);
          x.quadraticCurveTo((x0 + x1) / 2 - bow, 0, x1, R * 1.2);
          x.stroke();
          x.strokeStyle = rgba(C.acc, 0.25);
          x.beginPath();
          x.moveTo(x0 + 1, -R * 1.2 - 1);
          x.quadraticCurveTo((x0 + x1) / 2 - bow + 1, -1, x1 + 1, R * 1.2 - 1);
          x.stroke();
        }
      }
      sack();
      x.strokeStyle = 'rgba(0,0,0,0.45)';
      x.lineWidth = 8;
      x.filter = 'blur(2px)';
      x.stroke();
      x.filter = 'none';
      x.restore();
      if (arch === 'large') {
        // the hard collar with its spring flap
        x.fillStyle = lin(x, -L / 2, 0, -L / 2 + 70, 0, [
          [0, '#2a2c2e'],
          [0.5, '#4a4e50'],
          [1, '#1a1b1c']
        ]);
        x.beginPath();
        x.ellipse(-L / 2 + 40, 0, 34, R * 0.82, 0, 0, TAU);
        x.fill();
        x.fillStyle = 'rgba(6,6,6,0.85)';
        x.beginPath();
        x.ellipse(-L / 2 + 36, 0, 18, R * 0.62, 0, 0, TAU);
        x.fill();
        x.strokeStyle = 'rgba(255,255,255,0.22)';
        x.lineWidth = 3;
        x.beginPath();
        x.ellipse(-L / 2 + 40, 0, 32, R * 0.8, 0, Math.PI * 0.95, Math.PI * 1.55);
        x.stroke(); // the collar's lit rim
        x.fillStyle = lin(x, -L / 2 + 10, -R * 0.9, -L / 2 + 60, -R * 0.9 + 16, [
          [0, mix(metal, '#fff', 0.35)],
          [1, mix(metal, '#000', 0.4)]
        ]);
        x.beginPath();
        x.moveTo(-L / 2 + 12, -R * 0.82);
        x.quadraticCurveTo(-L / 2 + 34, -R * 0.98, -L / 2 + 60, -R * 0.86);
        x.lineTo(-L / 2 + 58, -R * 0.74);
        x.quadraticCurveTo(-L / 2 + 34, -R * 0.84, -L / 2 + 14, -R * 0.7);
        x.closePath();
        x.fill();
      } // the spring flap's hinge, bent round the collar
      else {
        // the drawstring gathered at the opening
        x.fillStyle = rgba(C.body, 0.95);
        x.beginPath();
        x.ellipse(-L / 2 + 40, 0, 16, R * 0.7, 0, 0, TAU);
        x.fill();
        x.strokeStyle = mix(C.acc, '#d8d0b8', 0.4);
        x.lineWidth = 6;
        x.beginPath();
        x.moveTo(-L / 2 + 40, -R * 0.6);
        x.bezierCurveTo(-L / 2 - 40, -R * 0.4, -L / 2 - 50, R * 0.5, -L / 2 - 10, R * 0.9);
        x.stroke();
        x.fillStyle = lin(x, -L / 2 - 26, R * 0.78, -L / 2 + 4, R * 0.78 + 26, [
          [0, mix(metal, '#fff', 0.35)],
          [1, mix(metal, '#000', 0.45)]
        ]);
        x.beginPath();
        x.moveTo(-L / 2 - 22, R * 0.76);
        x.quadraticCurveTo(-L / 2 - 10, R * 0.7, -L / 2 + 2, R * 0.78);
        x.lineTo(-L / 2, R * 1.0);
        x.quadraticCurveTo(-L / 2 - 12, R * 1.08, -L / 2 - 24, R * 0.98);
        x.closePath();
        x.fill();
        x.fillStyle = 'rgba(0,0,0,0.5)';
        x.beginPath();
        x.ellipse(-L / 2 - 11, R * 0.88, 4, 3, 0, 0, TAU);
        x.fill();
      } // (9.27.0) the cord lock, its barrel and hole
      x.strokeStyle = '#1a1b1c';
      x.lineWidth = 14;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(-L / 2 + 120, -R * 0.95);
      x.quadraticCurveTo(-L / 2 + 190, -R * 1.6, -L / 2 + 270, -R * 1.0);
      x.stroke(); // the handle loop
      x.strokeStyle = 'rgba(255,255,255,0.12)';
      x.lineWidth = 4;
      x.stroke();
      if (k >= 1) {
        x.save();
        sack();
        x.clip();
        x.strokeStyle = C.acc;
        x.lineWidth = k >= 2 ? 12 : 8;
        x.beginPath();
        x.moveTo(-L / 2 + 60, -R * 0.9);
        x.bezierCurveTo(-L / 2 + 80, -R * 0.3, -L / 2 + 80, R * 0.3, -L / 2 + 60, R * 0.9);
        x.stroke();
        x.restore();
      } // a webbing band
      if (k >= 3) {
        x.setLineDash([7, 6]);
        x.strokeStyle = rgba('#e8d8b0', 0.7);
        x.lineWidth = 2.5;
        x.beginPath();
        x.moveTo(-L / 2 + 52, -R * 0.85);
        x.bezierCurveTo(-L / 2 + 70, -R * 0.3, -L / 2 + 70, R * 0.3, -L / 2 + 52, R * 0.85);
        x.stroke();
        x.setLineDash([]);
      }
    }
    if (E) eraMark(x, E, arch === 'divided' ? 150 : 60, arch === 'divided' ? 80 : arch === 'large' ? 40 : 30, 22, 0, C.body);
    x.restore();
    if (k >= 4) sparks(x, W, H, C.acc, 17 + (hash(def.id) % 97));
  });
  return true;
}

// ---------------------------------------------------------------- nets ----------------------------------------------------------------
// (5.12.9) A hand net lying across the frame, handle to the left: a real pole with its grip and end cap, a frame seen at
// an angle at the far end, and the mesh bag hanging behind it in a soft cone, its knots catching the light. Each kind its
// frame: a round hoop (everyday, sure), a square dip frame (gentle), a long pole and a teardrop (reach), a short quick
// net, a big D-frame (big game), a wide seine frame (school).
const NET_SHAPE = {
  everyday: { pole: 430, r: 90, f: 'round' },
  sure: { pole: 440, r: 100, f: 'round', deep: 1.3 },
  gentle: { pole: 420, r: 90, f: 'square' },
  reach: { pole: 600, r: 78, f: 'tear' },
  quick: { pole: 320, r: 74, f: 'round' },
  big: { pole: 500, r: 120, f: 'd' },
  school: { pole: 440, r: 100, f: 'wide' }
};
// (5.16.3) the legendary nets on the same 3D net as the rest (the bag hung from the rim), each made of its own story:
// Gulper's Throat a jaw of bone with teeth on its rim, a dark skin bag and an eel's spine for a handle; the Choir's Veil
// a fine pale veil on a pearl hoop and a bleached bone handle; Lanternmesh its knots glowing warm on a lure's stalk;
// the Hagfish's Knot cords of slime on twisted cord; Jonah's Seine black on a whale's rib; the Tithe stained, on carved
// wood bound in brass. Each glows its own colour and gives off sparks
const LEG_NET = {
  gulper: {
    hoop: '#d8ccaa',
    handle: ['#7a6e58', '#4a4232', '#201c14'],
    mesh: '#3a1a16',
    step: 10,
    poleR: 24,
    hoopW: 15,
    glow: '#b85a48',
    skin: 'rgba(40,14,12,0.82)',
    teeth: true,
    spine: true
  },
  choirveil: {
    hoop: '#e2dccc',
    handle: ['#e8e0cc', '#bdb39a', '#6e6450'],
    mesh: '#d8d2c2',
    step: 8,
    poleR: 19,
    hoopW: 11,
    glow: '#d8d0c0',
    veil: true
  },
  lanternmesh: {
    hoop: '#c8b88a',
    handle: ['#6a5a40', '#3e3424', '#1a160e'],
    mesh: '#6a5e40',
    step: 13,
    poleR: 20,
    hoopW: 11,
    glow: '#d8b878',
    lanterns: true,
    stalk: true
  },
  hagnet: {
    hoop: '#8a7a5a',
    handle: ['#9a8a64', '#6a5a3e', '#2e2618'],
    mesh: '#b8b08a',
    step: 12,
    poleR: 23,
    hoopW: 14,
    glow: '#c8bc96',
    slime: true,
    cord: true
  },
  stillwater: {
    hoop: '#26282a',
    handle: ['#e2d8c0', '#b0a486', '#5a5040'],
    mesh: '#1c1e20',
    step: 11,
    poleR: 25,
    hoopW: 13,
    glow: '#9ab0c4',
    rib: true
  },
  oldnet: {
    hoop: '#7a5a2e',
    handle: ['#7a5232', '#4e3420', '#22160c'],
    mesh: '#4a3a24',
    step: 12,
    poleR: 23,
    hoopW: 14,
    glow: '#d8a868',
    carved: true
  }
};
export function drawNet3(ctx, w, h, def) {
  if (def && def.gun) return drawSquidGun3(ctx, w, h, def); // (8.4.0) the Squid Gun 2000 has its own painting (js/squidgun.js)
  const LS = def.rarity === 'legendary' ? LEG_NET[def.id] : null;
  if (!LS && drawLegend(ctx, w, h, def)) return true;
  const S0 = NET_SHAPE[def.arch] || NET_SHAPE.everyday,
    k = RK[def.rarity] || 0,
    L = typeof def.look === 'object' && def.look ? def.look : {};
  // (5.15.2) each net its own build within its kind: the pole's length and thickness, what it is made of (aluminium,
  // varnished wood, fibreglass), the hoop's thickness, the mesh fine or coarse, the bag deep or shallow (from its id)
  const hv = hash(def.id || def.arch),
    pick = (n, sh) => (hv >>> sh) % n;
  const S = {
    ...S0,
    pole: S0.pole * (0.85 + pick(5, 2) * 0.08),
    r: S0.r * (0.9 + pick(4, 5) * 0.06),
    deep: (S0.deep || 1) * (0.8 + pick(5, 8) * 0.1)
  };
  const MAT = [
    ['#7a8288', '#4a5258', '#22272a'],
    ['#a07a48', '#6e5030', '#3a2a18'],
    ['#c8b878', '#8a7a48', '#4a4020'],
    ['#5a6448', '#3a4430', '#1c2216']
  ][pick(4, 11)];
  let poleR = 10 + pick(5, 14) * 1.5,
    hoopW = 8 + pick(4, 17) * 2.5,
    meshStep = [12, 16, 22][pick(3, 20)];
  // (5.16.3) the ladder you can see: a common net coarse mesh on a thin hoop; an uncommon one finer, its pole painted and
  // banded; a rare one fine knotless mesh, a rubber-coated hoop with a bumper, a carbon-wrapped pole and a stainless yoke
  if (k === 0) {
    meshStep = 22;
    hoopW = Math.min(hoopW, 10);
  } else if (k === 1) meshStep = 16;
  else if (k === 2) {
    meshStep = 12;
    hoopW += 3;
  }
  const mute = (c) => mix(c, '#6a675c', 0.25),
    hoop0 = L.hoop ? mute(L.hoop) : k >= 3 ? '#8a6a34' : '#3e4448',
    handle0 = L.h ? L.h.map(mute) : k >= 3 ? ['#a07a48', '#6e5030', '#3a2a18'] : MAT;
  let mesh = k >= 3 ? '#5a5a46' : '#3a4a3a',
    metal = k >= 3 ? '#a8864e' : k >= 2 ? '#b8bcbc' : '#5a5e60';
  // (5.15.4) an exotic net in its era's make: a varnished wood pole, brass hoop and tarred hemp; a black iron pole bound
  // with canvas tape; a painted alloy pole with a stainless hoop, a rubber grip and nylon mesh
  const E = eraOf(def);
  let hoopE = null,
    handleE = null;
  if (E) {
    handleE = E.era === 'postwar' ? shade3(E.paint) : E.wood;
    hoopE = E.era === 'victorian' ? E.metal : E.era === 'interwar' ? '#34342f' : E.metal;
    mesh = E.twine;
    metal = E.metal;
  }
  if (LS) {
    handleE = LS.handle;
    hoopE = LS.hoop;
    mesh = LS.mesh;
    meshStep = LS.step;
    poleR = LS.poleR;
    hoopW = LS.hoopW;
    metal = mix(LS.glow, '#6a5a3a', 0.4);
  }
  // (5.15.3) drawn in 3D, as a real landing net is seen: the hoop a tilted ring, the bag hanging from the whole rim and
  // lashed to it, its diamond mesh following the bag's curve and closing in towards the rounded bottom (lines on the far
  // side darker, seen through the near side), the pole meeting the rim through a collar and a split yoke
  const hoop = hoopE || hoop0,
    handle = handleE || handle0;
  const V = (a0, a1, a2) => [a0, a1, a2],
    add = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]],
    mul = (p, s0) => [p[0] * s0, p[1] * s0, p[2] * s0];
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2],
    nrm = (p) => mul(p, 1 / Math.hypot(...p)),
    cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const n = nrm(V(-0.28, 0.78, 0.56)),
    out = V(1, 0.1, 0),
    e1 = nrm(add(out, mul(n, -dot(out, n)))),
    e2 = cross(n, e1);
  const R = S.r * 1.25,
    D = R * 1.75 * S.deep,
    ext = S.f === 'wide' ? [0.8, 1.35] : [1, 1];
  const rimAB = (u) => {
    const c = Math.cos(u),
      sn = Math.sin(u);
    if (S.f === 'square') return [R * Math.sign(c) * Math.abs(c) ** 0.45, R * Math.sign(sn) * Math.abs(sn) ** 0.45];
    if (S.f === 'tear') return [R * c, R * sn * (0.25 + 0.75 * Math.sqrt((1 + c) / 2))];
    if (S.f === 'd') return [Math.min(R * c, R * 0.62), R * sn];
    return [R * c * ext[0], R * sn * ext[1]];
  };
  const sag = V(0.25, -1, 0); // the bag sags with its own weight, away from the pole
  const at = (u, v) => {
    const [a0, b0] = rimAB(u),
      s0 = Math.max(0.035, Math.cos((v * Math.PI) / 2) ** 0.6),
      c = add(mul(n, -D * v), mul(sag, R * 0.45 * v * v));
    return add(c, add(mul(e1, a0 * s0), mul(e2, b0 * s0)));
  };
  const ctrZ = (v) => add(mul(n, -D * v), mul(sag, R * 0.45 * v * v))[2];
  const P2 = (p) => [p[0], -p[1]]; // to the page (y down)
  const A = at(Math.PI, 0),
    A2 = P2(A),
    ang = Math.PI + 0.1,
    Lp = S.pole * (LS ? 0.46 : 0.62),
    /* (5.16.3) a legendary's handle short and thick */ PE = [A2[0] + Math.cos(ang) * Lp, A2[1] + Math.sin(ang) * Lp];
  // fit it all into the frame
  let x0 = PE[0],
    x1 = PE[0],
    y0 = PE[1],
    y1 = PE[1];
  const grow = (q) => {
    x0 = Math.min(x0, q[0]);
    x1 = Math.max(x1, q[0]);
    y0 = Math.min(y0, q[1]);
    y1 = Math.max(y1, q[1]);
  };
  for (let i = 0; i <= 48; i++) for (let j = 0; j <= 10; j++) grow(P2(at((i / 48) * TAU, j / 10)));
  const M = Math.max(18, Math.round((TAU * R) / (meshStep * 2.1))),
    du = TAU / M,
    ROWS = Math.max(4, Math.round(D / (meshStep * 1.9))),
    K = du * ROWS;
  fitted(ctx, w, h, (x, W, H) => {
    const sc = Math.min((W - 80) / (x1 - x0), (H - 60) / (y1 - y0));
    x.save();
    x.translate(W / 2 - ((x0 + x1) / 2) * sc, H / 2 - ((y0 + y1) / 2) * sc);
    x.scale(sc, sc);
    const lw = 1 / sc,
      twine = mesh,
      far = mix(twine, '#000', 0.45),
      near = mix(twine, '#d8d0b6', 0.18);
    // the bag's body: thin panels, so where the near and far sides overlap the net reads denser, as netting does
    for (let j = 0; j < 12; j++)
      for (let i = 0; i < 40; i++) {
        const u0 = (i / 40) * TAU,
          u1 = ((i + 1) / 40) * TAU,
          v0 = j / 12,
          v1 = (j + 1) / 12,
          q = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)].map(P2);
        x.fillStyle =
          LS && LS.skin ? LS.skin : LS && LS.veil ? 'rgba(226,222,210,0.09)' : LS && LS.slime ? 'rgba(170,176,120,0.12)' : rgba(twine, 0.07);
        x.beginPath();
        x.moveTo(...q[0]);
        for (let k2 = 1; k2 < 4; k2++) x.lineTo(...q[k2]);
        x.closePath();
        x.fill();
      }
    // the mesh, the two families of the diamond, split into far (behind) and near segments
    const segs = [[], []];
    for (const sg of [1, -1])
      for (let i = 0; i < M; i++) {
        let prev = null;
        for (let t = 0; t <= 60; t++) {
          const v = t / 60,
            u = i * du + sg * v * K,
            p = at(u, v),
            fr = p[2] - ctrZ(v) > 0 ? 1 : 0,
            q = P2(p);
          if (prev) segs[fr && prev[1] ? 1 : 0].push([prev[0], q]);
          prev = [q, fr];
        }
      }
    const stroke = (L2, col, wd) => {
      x.strokeStyle = col;
      x.lineWidth = wd;
      x.lineCap = 'round';
      x.beginPath();
      for (const [p, q] of L2) {
        x.moveTo(...p);
        x.lineTo(...q);
      }
      x.stroke();
    };
    stroke(segs[0], rgba(far, 0.8), (meshStep > 18 ? 2.2 : 1.6) * lw * 1.4);
    // the hoop: the far half first, behind the near mesh
    const rimPts = (from, to) => {
      const r2 = [];
      for (let i = 0; i <= 80; i++) {
        const u = from + ((to - from) * i) / 80;
        r2.push([P2(at(u, 0)), at(u, 0)[2] > 0]);
      }
      return r2;
    };
    const ring = rimPts(0, TAU),
      hoopStroke = (front) => {
        x.lineCap = 'round';
        for (const [col, wd] of [
          ['rgba(0,0,0,0.55)', hoopW + 5],
          [front ? hoop : mix(hoop, '#000', 0.35), hoopW]
        ]) {
          x.strokeStyle = col;
          x.lineWidth = wd;
          x.beginPath();
          let on = false;
          for (const [q, f] of ring) {
            if (f === front) {
              on ? x.lineTo(...q) : x.moveTo(...q);
              on = true;
            } else on = false;
          }
          x.stroke();
        }
      };
    hoopStroke(false);
    stroke(segs[1], rgba(near, 0.9), (meshStep > 18 ? 2.4 : 1.8) * lw * 1.5);
    // the knots, on the near side
    x.fillStyle = rgba(mix(twine, '#000', 0.2), 0.95);
    for (let m = 1; m < ROWS * 2; m++) {
      const v = m / (ROWS * 2);
      for (let i = 0; i < M; i++) {
        const u = i * du + (m * du) / 2,
          p = at(u, v);
        if (p[2] - ctrZ(v) <= 0) continue;
        const q = P2(p);
        x.beginPath();
        x.arc(q[0], q[1], (meshStep > 18 ? 2.6 : 2) * lw * 1.3, 0, TAU);
        x.fill();
      }
    }
    hoopStroke(true);
    if (k === 2 && !LS && !E) {
      x.lineCap = 'round';
      x.strokeStyle = 'rgba(20,22,22,0.85)';
      x.lineWidth = hoopW * 0.55;
      x.beginPath();
      let on2 = false;
      for (const [q, f] of ring) {
        if (f) {
          on2 ? x.lineTo(...q) : x.moveTo(...q);
          on2 = true;
        } else on2 = false;
      }
      x.stroke();
    } // (5.16.3) a rare hoop's rubber coat
    if (LS && LS.teeth)
      for (let i = 0; i < 26; i++) {
        const u = (i / 26) * TAU,
          p = at(u, 0);
        if (p[2] <= 0) continue;
        const q = P2(p),
          c0 = P2(at(u, 0.12));
        const dx0 = c0[0] - q[0],
          dy0 = c0[1] - q[1],
          dl = Math.hypot(dx0, dy0) || 1;
        x.fillStyle = '#e8e0c8';
        x.strokeStyle = '#2a2418';
        x.lineWidth = 1.2;
        x.beginPath();
        x.moveTo(q[0] - (dy0 / dl) * 4, q[1] + (dx0 / dl) * 4);
        x.lineTo(q[0] + (dx0 / dl) * 16, q[1] + (dy0 / dl) * 16);
        x.lineTo(q[0] + (dy0 / dl) * 4, q[1] - (dx0 / dl) * 4);
        x.closePath();
        x.fill();
        x.stroke();
      } // the gulper's teeth, turned inward
    if (LS && LS.lanterns)
      for (let m = 1; m < ROWS * 2; m++) {
        const v = m / (ROWS * 2);
        for (let i = 0; i < M; i += 2) {
          const p = at(i * du + (m * du) / 2, v);
          if (p[2] - ctrZ(v) <= 0) continue;
          const q = P2(p),
            gl = x.createRadialGradient(q[0], q[1], 0, q[0], q[1], 9 * lw * 1.4);
          gl.addColorStop(0, 'rgba(255,236,180,0.95)');
          gl.addColorStop(1, 'rgba(255,214,140,0)');
          x.fillStyle = gl;
          x.beginPath();
          x.arc(q[0], q[1], 9 * lw * 1.4, 0, TAU);
          x.fill();
        }
      } // Lanternmesh: its knots lit
    if (LS && LS.slime) {
      x.strokeStyle = 'rgba(214,220,170,0.35)';
      x.lineWidth = 3 * lw * 1.4;
      for (let i = 0; i < 6; i++) {
        const p = P2(at(i * 1.1, 0.05)),
          p2 = P2(at(i * 1.1 + 0.2, 0.55));
        x.beginPath();
        x.moveTo(...p);
        x.quadraticCurveTo(p[0] + 6, (p[1] + p2[1]) / 2, p2[0], p2[1]);
        x.stroke();
      }
    } // strings of slime hanging
    // the rim's highlight and the cord lashing the bag to it
    x.strokeStyle = rgba('#ffffff', 0.28);
    x.lineWidth = 2.5 * lw * 1.3;
    x.beginPath();
    let on = false;
    for (const [q, f] of ring) {
      if (f) {
        on ? x.lineTo(q[0], q[1] - hoopW * 0.25) : x.moveTo(q[0], q[1] - hoopW * 0.25);
        on = true;
      } else on = false;
    }
    x.stroke();
    for (let i = 0; i < M; i++) {
      const u = i * du,
        p = at(u, 0);
      if (p[2] <= 0) continue;
      const q = P2(p);
      x.strokeStyle = rgba(mix(twine, '#000', 0.3), 0.85);
      x.lineWidth = 2.2 * lw * 1.3;
      x.beginPath();
      x.moveTo(q[0] - hoopW * 0.3, q[1] - hoopW * 0.55);
      x.lineTo(q[0] + hoopW * 0.3, q[1] + hoopW * 0.55);
      x.stroke();
    }
    // the pole: along its own line, lit from the top, a grip at its end, an end cap, a collar and the yoke at the rim
    const Lr = Math.hypot(PE[0] - A2[0], PE[1] - A2[1]) - R * 0.32,
      R0 = poleR;
    x.save();
    x.translate(...PE);
    x.rotate(Math.atan2(A2[1] - PE[1], A2[0] - PE[0]));
    x.fillStyle = lin(x, 0, -R0, 0, R0, [
      [0, mix(handle[0], '#fff', 0.2)],
      [0.3, handle[0]],
      [0.65, handle[1]],
      [1, handle[2]]
    ]);
    x.beginPath();
    x.roundRect(0, -R0, Lr, R0 * 2, R0);
    x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.45)';
    x.lineWidth = 3;
    x.stroke();
    const gripC = E ? (E.era === 'victorian' ? E.leather : E.grip) : k >= 1 && L.h ? mix(handle[2], '#000', 0.3) : '#1a1b1c';
    x.fillStyle = lin(x, 0, -R0 - 3, 0, R0 + 3, [
      [0, mix(gripC, '#fff', 0.15)],
      [1, mix(gripC, '#000', 0.4)]
    ]);
    x.beginPath();
    x.roundRect(10, -R0 - 3, 120, R0 * 2 + 6, R0);
    x.fill();
    if (E && E.era !== 'postwar')
      for (let i = 0; i < 10; i++) {
        x.strokeStyle = E.era === 'interwar' ? 'rgba(40,36,24,0.5)' : 'rgba(230,200,160,0.3)';
        x.lineWidth = E.era === 'interwar' ? 3 : 1.5;
        x.beginPath();
        x.moveTo(14 + i * 12, -R0 - 3);
        x.lineTo(26 + i * 12, R0 + 3);
        x.stroke();
      } // the binding: canvas tape, or stitched leather
    else
      for (let i = 0; i < 9; i++) {
        x.strokeStyle = 'rgba(255,255,255,0.08)';
        x.lineWidth = 2;
        x.beginPath();
        x.moveTo(18 + i * 13, -R0);
        x.lineTo(24 + i * 13, R0);
        x.stroke();
      }
    if (E && E.era === 'victorian')
      for (const fp of [0.42, 0.7]) {
        const fx2 = Lr * fp;
        x.fillStyle = lin(x, 0, -R0 - 2, 0, R0 + 2, [
          [0, mix(E.metal, '#fff', 0.35)],
          [0.5, E.metal],
          [1, mix(E.metal, '#000', 0.45)]
        ]);
        x.fillRect(fx2, -R0 - 2, 14, R0 * 2 + 4);
      } // brass ferrules on the wood
    if (E) eraMark(x, E, Lr * 0.56, 0, Math.max(13, R0 * 0.9), 0, handle[1]);
    if (k === 2 && !LS && !E) {
      x.save();
      x.beginPath();
      x.roundRect(140, -R0, Lr - 190, R0 * 2, R0);
      x.clip();
      x.strokeStyle = 'rgba(255,255,255,0.07)';
      x.lineWidth = 3;
      for (let i = -10; i < Lr / 8; i++) {
        x.beginPath();
        x.moveTo(140 + i * 8, -R0);
        x.lineTo(140 + i * 8 + R0 * 2, R0);
        x.stroke();
        x.beginPath();
        x.moveTo(140 + i * 8 + R0 * 2, -R0);
        x.lineTo(140 + i * 8, R0);
        x.stroke();
      }
      x.restore();
    } // (5.16.3) a rare pole's carbon weave
    if (LS && LS.spine)
      for (let xx = 150; xx < Lr - 50; xx += R0 * 1.5) {
        x.fillStyle = lin(x, 0, -R0 * 1.3, 0, R0 * 1.3, [
          [0, '#e8dcc0'],
          [0.5, '#b0a080'],
          [1, '#5a5038']
        ]);
        x.beginPath();
        x.roundRect(xx, -R0 * 1.3, R0 * 0.8, R0 * 2.6, R0 * 0.35);
        x.fill();
        x.strokeStyle = 'rgba(0,0,0,0.5)';
        x.lineWidth = 1.5;
        x.stroke();
      } // an eel's vertebrae
    if (LS && LS.cord) {
      x.strokeStyle = 'rgba(40,30,16,0.55)';
      x.lineWidth = 3;
      for (let xx = 140; xx < Lr - 40; xx += 11) {
        x.beginPath();
        x.moveTo(xx, -R0);
        x.quadraticCurveTo(xx + 8, 0, xx + 3, R0);
        x.stroke();
      }
    } // twisted cords
    if (LS && LS.carved)
      for (const fp of [0.38, 0.62, 0.86]) {
        const fx2 = Lr * fp;
        x.fillStyle = lin(x, 0, -R0 - 2, 0, R0 + 2, [
          [0, '#c8a060'],
          [0.5, '#8a6a34'],
          [1, '#4a3416']
        ]);
        x.fillRect(fx2, -R0 - 2, 12, R0 * 2 + 4);
        x.strokeStyle = 'rgba(40,24,10,0.6)';
        x.lineWidth = 1.2;
        for (let i = 0; i < 4; i++) {
          x.beginPath();
          x.moveTo(fx2 + 20 + i * 9, -R0 * 0.6);
          x.lineTo(fx2 + 25 + i * 9, R0 * 0.6);
          x.stroke();
        }
      } // brass bands and cut marks
    if (LS && LS.rib) {
      x.strokeStyle = 'rgba(90,80,60,0.35)';
      x.lineWidth = 1.2;
      for (let xx = 150; xx < Lr - 40; xx += 26) {
        x.beginPath();
        x.ellipse(xx, 0, 3, R0 * 0.6, 0, 0, TAU);
        x.stroke();
      }
    } // the rib's pores
    if (LS && LS.stalk) {
      const gl = x.createRadialGradient(Lr * 0.12, -R0 * 2.4, 0, Lr * 0.12, -R0 * 2.4, 26);
      gl.addColorStop(0, 'rgba(255,236,180,0.9)');
      gl.addColorStop(1, 'rgba(255,214,140,0)');
      x.strokeStyle = '#3e3424';
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(Lr * 0.16, -R0);
      x.quadraticCurveTo(Lr * 0.18, -R0 * 2.6, Lr * 0.12, -R0 * 2.4);
      x.stroke();
      x.fillStyle = gl;
      x.beginPath();
      x.arc(Lr * 0.12, -R0 * 2.4, 26, 0, TAU);
      x.fill();
    } // a lure on its stalk at the grip
    if (k >= 1 && !L.h && !E) {
      x.fillStyle = '#7a6040';
      x.fillRect(140, -R0, 16, R0 * 2);
    }
    x.fillStyle = '#121314';
    x.beginPath();
    x.roundRect(-8, -R0 - 1, 14, R0 * 2 + 2, 5);
    x.fill();
    x.fillStyle = lin(x, 0, -R0 - 3, 0, R0 + 3, [
      [0, mix(metal, '#fff', 0.3)],
      [0.5, metal],
      [1, mix(metal, '#000', 0.45)]
    ]);
    x.beginPath();
    x.roundRect(Lr - 40, -R0 - 3, 40, R0 * 2 + 6, 4);
    x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.4)';
    x.lineWidth = 2;
    x.stroke();
    x.restore();
    // the yoke: two arms from the collar out to the rim either side of where it meets
    const C2 = [A2[0] + Math.cos(ang) * R * 0.32, A2[1] + Math.sin(ang) * R * 0.32];
    for (const du2 of [-0.42, 0.42]) {
      const q = P2(at(Math.PI + du2, 0));
      x.strokeStyle = 'rgba(0,0,0,0.5)';
      x.lineWidth = hoopW * 0.8 + 4;
      x.beginPath();
      x.moveTo(...C2);
      x.lineTo(...q);
      x.stroke();
      x.strokeStyle = hoop;
      x.lineWidth = hoopW * 0.8;
      x.stroke();
    }
    if (LS && !def.coin) {
      const c0 = P2(at(0, 0.3));
      /* (5.17.0) a coin's copy has no halo or sparks: the coin brings its own */ void c0; /* (9.25.0) no halo round a legendary net: its light comes from within (part 6: never a ring round the item) */
    }
    x.restore();
    if (k >= 4 && !def.coin) sparks(x, W, H, LS ? LS.glow : hoop, 19 + (hash(def.id) % 97));
  });
  return true;
}

// ---------------------------------------------------------------- legendaries ----------------------------------------------------------------
// (5.14.4) A legendary is not gear made better: it is a thing from the deep, drawn from its own story, each one of a
// kind. Samples first (the Barreleye Lens, Gulper's Throat, the Black Lung); the rest follow once approved.
// shared hands for the legendaries: organic texture (mottling, pores), a rim of light on the upper edge, a soft inner
// shadow at the lower edge, and a sharp wet highlight. path() draws the shape's outline
let lsd = 1;
const lr = () => (lsd = (lsd * 16807) % 2147483647) / 2147483647;
// (9.26.0, owner: "look for geometrical shapes... perfect circles") a blot is a squashed, turned, soft-edged shape of
// its own size, never a round dot; three in four are small, so the mottle reads as a surface, not a pattern
function mottle(x, path, cols, n, r0, r1) {
  x.save();
  path();
  x.clip();
  for (let i = 0; i < n; i++) {
    const r = r0 + Math.pow(lr(), 2) * (r1 - r0),
      cx = lr() * 1000,
      cy = lr() * 400;
    x.fillStyle = cols[i % cols.length];
    const tw = lr() * TAU,
      pts = [];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + lr() * 0.5,
        rr = r * (0.6 + lr() * 0.5),
        ex = Math.cos(a) * rr * 1.4,
        ey = Math.sin(a) * rr * 0.8;
      pts.push([cx + ex * Math.cos(tw) - ey * Math.sin(tw), cy + ex * Math.sin(tw) + ey * Math.cos(tw)]);
    }
    smoothPath(x, pts);
    x.fill();
  }
  x.restore();
}
// a closed smooth line through points (Catmull-Rom), for outlines that wander as made things do
function smoothPath(x, pts) {
  const n = pts.length;
  x.beginPath();
  x.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n],
      p1 = pts[i],
      p2 = pts[(i + 1) % n],
      p3 = pts[(i + 2) % n];
    x.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  x.closePath();
}
// a blood vessel: a tapered line that wanders and forks, darker in its middle, a thread of light along one side
function vessel(x, px, py, ang, len, w, depth, col = '58,10,14') {
  let a = ang,
    cx = px,
    cy = py;
  const pts = [[cx, cy]];
  const steps = 7;
  for (let i = 0; i < steps; i++) {
    a += (lr() - 0.5) * 0.5;
    cx += (Math.cos(a) * len) / steps;
    cy += (Math.sin(a) * len) / steps;
    pts.push([cx, cy]);
  }
  x.lineCap = 'round';
  for (let i = 0; i < steps; i++) {
    const k = 1 - i / steps,
      ww = Math.max(0.6, w * k);
    x.strokeStyle = `rgba(${col},${(0.55 + 0.3 * k).toFixed(2)})`;
    x.lineWidth = ww;
    x.beginPath();
    x.moveTo(pts[i][0], pts[i][1]);
    x.lineTo(pts[i + 1][0], pts[i + 1][1]);
    x.stroke();
    x.strokeStyle = `rgba(240,170,160,${(0.16 * k).toFixed(2)})`;
    x.lineWidth = Math.max(0.5, ww * 0.3);
    x.beginPath();
    x.moveTo(pts[i][0] - ww * 0.25, pts[i][1] - ww * 0.3);
    x.lineTo(pts[i + 1][0] - ww * 0.25, pts[i + 1][1] - ww * 0.3);
    x.stroke();
  }
  if (depth > 0) {
    const forks = 1 + (lr() < 0.6 ? 1 : 0);
    for (let f = 0; f < forks; f++) {
      const i = 2 + Math.floor(lr() * (steps - 3));
      vessel(x, pts[i][0], pts[i][1], a + (lr() < 0.5 ? -1 : 1) * (0.5 + lr() * 0.6), len * (0.4 + lr() * 0.25), w * 0.6, depth - 1, col);
    }
  }
}
// (9.26.0) a turned brass neck and valve, its axis along +x from (X, cy): a collar seen edge on, a hex body with its
// flats lit differently, a stem and a handwheel seen from the side; nothing a plain rectangle
function brassNeck(x, X, cy, h, cols = ['#f0d090', '#b88a46', '#5a3e16']) {
  const body = (x0, w, hh) => {
    x.fillStyle = lin(x, 0, cy - hh, 0, cy + hh, [
      [0, cols[2]],
      [0.22, cols[0]],
      [0.55, cols[1]],
      [1, cols[2]]
    ]);
    x.beginPath();
    x.moveTo(x0, cy - hh);
    x.lineTo(x0 + w, cy - hh * 0.96);
    x.quadraticCurveTo(x0 + w + 3, cy, x0 + w, cy + hh * 0.96);
    x.lineTo(x0, cy + hh);
    x.quadraticCurveTo(x0 - 3, cy, x0, cy - hh);
    x.closePath();
    x.fill();
  };
  body(X, h * 0.35, h * 1.05); // the collar
  x.strokeStyle = 'rgba(255,240,200,0.5)';
  x.lineWidth = 1.5;
  x.beginPath();
  x.moveTo(X + 2, cy - h * 0.9);
  x.lineTo(X + h * 0.3, cy - h * 0.88);
  x.stroke();
  body(X + h * 0.35, h * 0.75, h * 0.72); // the hex body
  x.fillStyle = 'rgba(0,0,0,0.25)';
  x.fillRect(X + h * 0.35, cy + h * 0.24, h * 0.75, h * 0.48);
  x.fillStyle = 'rgba(255,240,200,0.18)';
  x.fillRect(X + h * 0.35, cy - h * 0.72, h * 0.75, h * 0.2); // its flats
  body(X + h * 1.1, h * 0.5, h * 0.22); // the stem
  const wx = X + h * 1.6;
  x.fillStyle = lin(x, wx - 6, 0, wx + 6, 0, [
    [0, cols[2]],
    [0.5, cols[0]],
    [1, cols[2]]
  ]);
  x.beginPath();
  x.ellipse(wx, cy, h * 0.16, h * 0.95, 0, 0, TAU);
  x.fill(); // the handwheel, edge on
  x.fillStyle = 'rgba(20,12,4,0.55)';
  x.beginPath();
  x.ellipse(wx, cy, h * 0.07, h * 0.7, 0, 0, TAU);
  x.fill();
  for (const k of [-0.45, 0.05, 0.5]) {
    x.fillStyle = cols[1];
    x.fillRect(wx - h * 0.07, cy + k * h * 0.7 - 1.5, h * 0.14, 3);
  }
  x.strokeStyle = 'rgba(255,240,200,0.45)';
  x.lineWidth = 1.5;
  x.beginPath();
  x.ellipse(wx, cy, h * 0.14, h * 0.92, 0, Math.PI * 1.05, Math.PI * 1.55);
  x.stroke();
}
// a length of bone hollowed into a tube, its axis along +x: waisted along its shaft, knobbed at its closed end, its
// outline wandering a little as bone does; returns the outline's path
function boneTube(x, X, cy, L, R, seed) {
  const top = [],
    bot = [];
  for (let i = 0; i <= 16; i++) {
    const u = i / 16,
      w = 1 - 0.1 * Math.sin(u * Math.PI) + 0.26 * Math.exp(-u * 9) + 0.04 * Math.sin(u * 9 + seed) + 0.02 * Math.sin(u * 23 + seed * 2);
    top.push([X + u * L, cy - R * w * (1 + 0.02 * Math.sin(u * 7 + seed))]);
    bot.push([X + u * L, cy + R * w * (1 + 0.025 * Math.sin(u * 6 + seed * 3))]);
  }
  const knob = [
    [X - R * 0.45, cy - R * 0.95],
    [X - R * 0.78, cy - R * 0.35],
    [X - R * 0.7, cy + R * 0.3],
    [X - R * 0.4, cy + R * 0.95]
  ]; // the closed end, a rounded head of bone with a condyle's swell
  // round the closed end from the bottom back up
  const pts = [...top, [X + L + 4, cy - R * 0.3], [X + L + 4, cy + R * 0.3], ...bot.reverse(), ...knob.reverse()];
  return () => smoothPath(x, pts);
}
function shade(x, path, top, bot, rimA = 0.35, aoA = 0.55, w = 18) {
  x.save();
  path();
  x.clip();
  x.fillStyle = lin(x, 0, top, 0, bot, [
    [0, `rgba(255,248,230,${rimA * 0.5})`],
    [0.35, 'rgba(255,248,230,0)'],
    [0.7, 'rgba(0,0,0,0)'],
    [1, `rgba(0,0,0,${aoA})`]
  ]);
  x.fillRect(0, 0, 1000, 400);
  path();
  x.strokeStyle = `rgba(0,0,0,${aoA})`;
  x.lineWidth = w;
  x.filter = 'blur(6px)';
  x.stroke();
  x.filter = 'none';
  x.restore();
  x.save();
  path();
  x.clip();
  path();
  x.strokeStyle = 'rgba(0,0,0,0.4)';
  x.lineWidth = 5;
  x.filter = 'blur(1.5px)';
  x.stroke();
  x.filter = 'none';
  x.restore(); /* (9.26.0) the form turning away at its edge, inside it: never an inked outline */
}
function gloss(x, cx, cy, rx, ry, rot, a = 0.55) {
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));
  g.addColorStop(0, `rgba(255,255,255,${a})`);
  g.addColorStop(0.5, `rgba(255,255,255,${a * 0.25})`);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.save();
  x.translate(cx, cy);
  x.rotate(rot);
  x.scale(1, ry / rx);
  x.translate(-cx, -cy);
  x.fillStyle = g;
  x.beginPath();
  x.arc(cx, cy, rx, 0, TAU);
  x.fill();
  x.restore();
}
function halo(x, cx, cy, r, col, a = 0.8) {
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
  const c = hex(col);
  g.addColorStop(0, `rgba(${c},${a})`.replace(/rgba\((\d+),(\d+),(\d+),/, 'rgba($1,$2,$3,'));
  g.addColorStop(0.25, `rgba(${c[0]},${c[1]},${c[2]},${a * 0.45})`);
  g.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
  x.fillStyle = g;
  x.beginPath();
  x.arc(cx, cy, r, 0, TAU);
  x.fill();
}
const LEGEND_ART = {
  // a camera grown from a barreleye's skull: a squat housing of fused bone plates (sutures, pores), a grip of ridged
  // cartilage, a shutter spine on top; its front port is the barreleye's own clear head, a glassy dome with the two
  // green barrel eyes inside it, lit from within, looking up
  barreleye(x, W, H, t) {
    lsd = 31;
    const X0 = 230,
      Y0 = 150,
      BW = 380,
      BH = 200;
    // the grip, behind on the left
    const grip = () =>
      smoothPath(x, [
        [X0 - 50, Y0 + 42],
        [X0 + 6, Y0 + 38],
        [X0 + 26, Y0 + 70],
        [X0 + 22, Y0 + 130],
        [X0 + 26, Y0 + BH + 10],
        [X0 - 20, Y0 + BH + 22],
        [X0 - 66, Y0 + BH + 8],
        [X0 - 74, Y0 + 130],
        [X0 - 64, Y0 + 70]
      ]); // (9.26.0) a grip shaped to the hand, never a rounded box
    x.fillStyle = '#2a2018';
    grip();
    x.fill();
    mottle(x, grip, ['rgba(90,70,48,0.35)', 'rgba(10,8,6,0.35)'], 160, 2, 7);
    for (let k = 0; k < 7; k++) {
      x.strokeStyle = 'rgba(0,0,0,0.45)';
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(X0 - 64, Y0 + 70 + k * 22);
      x.quadraticCurveTo(X0 - 22, Y0 + 62 + k * 22, X0 + 20, Y0 + 70 + k * 22);
      x.stroke();
      x.strokeStyle = 'rgba(220,190,150,0.18)';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(X0 - 64, Y0 + 66 + k * 22);
      x.quadraticCurveTo(X0 - 22, Y0 + 58 + k * 22, X0 + 20, Y0 + 66 + k * 22);
      x.stroke();
    }
    shade(x, grip, Y0 + 40, Y0 + BH + 20, 0.3, 0.6, 14);
    // the housing: fused bone plates
    const body = () => {
      x.beginPath();
      x.moveTo(X0 + 30, Y0);
      x.bezierCurveTo(X0 + 140, Y0 - 24, X0 + 300, Y0 - 20, X0 + BW, Y0 + 20);
      x.bezierCurveTo(X0 + BW + 30, Y0 + 80, X0 + BW + 20, Y0 + BH - 20, X0 + BW - 20, Y0 + BH);
      x.bezierCurveTo(X0 + 260, Y0 + BH + 22, X0 + 100, Y0 + BH + 20, X0 + 10, Y0 + BH - 6);
      x.bezierCurveTo(X0 - 16, Y0 + 140, X0 - 10, Y0 + 40, X0 + 30, Y0);
      x.closePath();
    };
    x.fillStyle = lin(x, 0, Y0 - 20, 0, Y0 + BH + 20, [
      [0, '#8a7a5e'],
      [0.4, '#5e5240'],
      [1, '#2c2418']
    ]);
    body();
    x.fill();
    mottle(x, body, ['rgba(200,180,140,0.12)', 'rgba(30,22,14,0.22)', 'rgba(120,100,70,0.18)'], 500, 2, 9);
    x.save();
    body();
    x.clip();
    x.strokeStyle = 'rgba(30,22,14,0.55)';
    x.lineWidth = 2.5; // the sutures between the plates, jagged
    // (9.26.0, owner: ruled zigzags) a skull's sutures wander and interlock in small uneven teeth, the bone either side a shade apart
    for (const [sx, sy, ex, ey] of [
      [X0 + 120, Y0 - 20, X0 + 150, Y0 + BH + 20],
      [X0 + 262, Y0 - 20, X0 + 238, Y0 + BH + 20],
      [X0, Y0 + 104, X0 + 400, Y0 + 86]
    ]) {
      x.beginPath();
      x.moveTo(sx, sy);
      let px = sx,
        py = sy;
      const n = 40,
        dx = (ex - sx) / n,
        dy = (ey - sy) / n,
        nl = Math.hypot(dx, dy),
        nx = -dy / nl,
        ny = dx / nl;
      for (let k = 1; k <= n; k++) {
        const drift = Math.sin(k * 0.3 + sx) * 10,
          tooth = (lr() - 0.5) * (3 + lr() * 6);
        px = sx + dx * k + nx * (drift + tooth);
        py = sy + dy * k + ny * (drift + tooth);
        x.lineTo(px, py);
      }
      x.lineWidth = 1.8 + lr();
      x.stroke();
      x.save();
      x.strokeStyle = 'rgba(230,214,180,0.16)';
      x.lineWidth = 1.2;
      x.translate(1.5, 1.5);
      x.stroke();
      x.restore();
    }
    for (let k = 0; k < 40; k++) {
      const cxp = X0 + 40 + (k % 5) * 70 + lr() * 40,
        cyp = Y0 + 30 + lr() * (BH - 60),
        r = 0.8 + Math.pow(lr(), 2) * 2.4;
      x.fillStyle = `rgba(20,14,8,${(0.25 + lr() * 0.25).toFixed(2)})`;
      x.beginPath();
      x.ellipse(cxp, cyp, r * 1.3, r, lr() * 3, 0, TAU);
      x.fill();
    }
    x.restore(); // pores, uneven, in loose groups
    shade(x, body, Y0 - 20, Y0 + BH + 20, 0.45, 0.6);
    // the shutter: a curved spine on top, its tip worn pale
    x.fillStyle = lin(x, X0 + 80, Y0 - 60, X0 + 120, Y0, [
      [0, '#e8dcc0'],
      [1, '#7a6a4c']
    ]);
    x.beginPath();
    x.moveTo(X0 + 70, Y0 - 6);
    x.quadraticCurveTo(X0 + 80, Y0 - 70, X0 + 128, Y0 - 76);
    x.quadraticCurveTo(X0 + 100, Y0 - 50, X0 + 104, Y0 - 10);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.5)';
    x.lineWidth = 2;
    x.stroke();
    // the front port, seen from the side as the body is (7.6.0, owner: it was a face-on oval laid on the end): a narrow
    // collar of bone fitted round the housing's end, and the barreleye's clear head bulging forward out of it, a glass
    // dome seen in profile with the two green barrel eyes inside, one behind the other, looking up
    const pcx = X0 + BW + 14,
      pcy = Y0 + BH * 0.52,
      PR = BH * 0.41,
      cw = PR * 0.16,
      DW = PR * 1.4; /* (7.6.0, owner) no wider than the housing's front end */
    // the housing narrows into a short neck of bone that carries the glass: the dome grows out of the body, no plate on it
    x.save();
    x.beginPath();
    x.moveTo(pcx - 34, pcy - PR - 16);
    x.quadraticCurveTo(pcx - 6, pcy - PR - 8, pcx, pcy - PR - 2);
    x.lineTo(pcx, pcy + PR + 2);
    x.quadraticCurveTo(pcx - 6, pcy + PR + 8, pcx - 34, pcy + PR + 16);
    x.closePath();
    x.fillStyle = lin(x, 0, pcy - PR - 16, 0, pcy + PR + 16, [
      [0, '#9a8a6a'],
      [0.45, '#6a5c44'],
      [1, '#2a2218']
    ]);
    x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.55)';
    x.lineWidth = 2.5;
    x.stroke();
    x.restore();
    // the dome: from the collar's front edge, a deep half-ellipse of glass forward
    const dome = () => {
      x.beginPath();
      x.ellipse(pcx + cw * 0.5, pcy, DW, PR, 0, -Math.PI / 2, Math.PI / 2);
      x.ellipse(pcx, pcy, cw, PR, 0, Math.PI / 2, -Math.PI / 2, true);
      x.closePath();
    };
    x.save();
    dome();
    x.clip();
    x.fillStyle = lin(x, pcx, pcy - PR, pcx + DW, pcy + PR, [
      [0, 'rgba(34,62,54,0.96)'],
      [0.6, 'rgba(14,30,26,0.97)'],
      [1, 'rgba(6,14,12,0.98)']
    ]);
    x.fillRect(pcx - PR, pcy - PR, PR * 3, PR * 2);
    halo(x, pcx + DW * 0.45, pcy - PR * 0.3, PR * 1.05, '#7ad890', 0.32);
    for (const [dx, back] of [
      [DW * 0.64, true],
      [DW * 0.42, false]
    ]) {
      // two barrel eyes, the far one dimmer, pointing up through the glass
      const ex = pcx + cw * 0.5 + dx,
        top = pcy - PR * 0.62,
        bot2 = pcy + PR * 0.42,
        ew = PR * 0.36;
      x.globalAlpha = back ? 0.6 : 1;
      x.fillStyle = lin(x, ex - ew, 0, ex + ew, 0, [
        [0, '#0e2a16'],
        [0.38, '#3e8a50'],
        [0.55, '#8ad48c'],
        [1, '#0e2a16']
      ]);
      x.beginPath();
      x.moveTo(ex - ew * 0.32, bot2);
      x.bezierCurveTo(ex - ew * 0.38, top + PR * 0.35, ex - ew * 0.56, top + PR * 0.12, ex - ew * 0.5, top);
      x.lineTo(ex + ew * 0.5, top);
      x.bezierCurveTo(ex + ew * 0.56, top + PR * 0.12, ex + ew * 0.38, top + PR * 0.35, ex + ew * 0.32, bot2);
      x.closePath();
      x.fill();
      for (let k = 1; k < 5; k++) {
        x.strokeStyle = 'rgba(10,30,16,0.45)';
        x.lineWidth = 1.4;
        x.beginPath();
        x.moveTo(ex - ew * (0.33 + k * 0.03), top + k * PR * 0.19);
        x.lineTo(ex + ew * (0.33 + k * 0.03), top + k * PR * 0.19);
        x.stroke();
      }
      halo(x, ex, top, PR * 0.4, '#b8ffb0', (0.7 + 0.2 * Math.sin(t * 2 + dx)) * (back ? 0.6 : 1));
      x.fillStyle = '#0c2a14';
      x.beginPath();
      x.ellipse(ex, top, ew * 0.5, ew * 0.18, 0, 0, TAU);
      x.fill();
      x.fillStyle = '#e8ffe0';
      x.beginPath();
      x.ellipse(ex, top, ew * 0.36, ew * 0.12, 0, 0, TAU);
      x.fill();
      x.globalAlpha = 1;
    }
    // the glass's thickness: darker toward its far edge, a pale line where it meets the collar
    x.fillStyle = 'rgba(180,220,200,0.06)';
    x.fillRect(pcx - PR, pcy - PR, PR * 3, PR * 2);
    const ed = x.createRadialGradient(pcx, pcy, PR * 0.55, pcx, pcy, PR * 1.05);
    ed.addColorStop(0, 'rgba(0,0,0,0)');
    ed.addColorStop(1, 'rgba(0,8,6,0.5)');
    x.fillStyle = ed;
    x.fillRect(pcx - PR, pcy - PR, PR * 3, PR * 2);
    x.restore();
    gloss(x, pcx + DW * 0.45, pcy - PR * 0.62, DW * 0.42, PR * 0.1, 0.35, 0.65);
    gloss(x, pcx + DW * 0.8, pcy + PR * 0.35, DW * 0.12, PR * 0.06, -1.2, 0.35); // the glass catches the light along its crown
    x.save();
    dome();
    x.strokeStyle = 'rgba(210,240,225,0.5)';
    x.lineWidth = 2.2;
    x.stroke();
    x.restore();
    // a thin band of bone where glass meets neck: seen from the side, only its rim shows
    x.save();
    x.beginPath();
    x.ellipse(pcx, pcy, cw, PR + 2, 0, -Math.PI / 2, Math.PI / 2);
    x.strokeStyle = '#1c160e';
    x.lineWidth = 9;
    x.stroke();
    x.strokeStyle = lin(x, 0, pcy - PR, 0, pcy + PR, [
      [0, '#d8ccb0'],
      [0.5, '#8a7a5a'],
      [1, '#3a3020']
    ]);
    x.lineWidth = 5.5;
    x.stroke();
    x.restore();
    return '#8ae08a';
  },
  // the gulper eel's mouth on a bone pole: a hoop of its vertebrae (each a knuckle with short spines, joined by a band of
  // cartilage), the jaw-skin hung from it as a deep slack bag you can see into, its rim set with fine teeth, and the
  // long whip of the tail trailing off it to the pink light at its tip
  gulper(x, W, H, t) {
    lsd = 47;
    const fx = 600,
      fy = 196,
      rx = 64,
      ry = 148;
    // the inside of the mouth, seen through the hoop: dark, a little red deep in it
    x.save();
    x.beginPath();
    x.ellipse(fx, fy, rx, ry, 0, 0, TAU);
    x.clip();
    const ig = x.createRadialGradient(fx + 20, fy + 20, 4, fx, fy, ry);
    ig.addColorStop(0, '#3a0e14');
    ig.addColorStop(1, '#0a0406');
    x.fillStyle = ig;
    x.fillRect(fx - rx, fy - ry, rx * 2, ry * 2);
    x.restore();
    // the bag: slack skin falling back and down from the rim, folds catching the light, translucent at its thin edge
    const bag = () => {
      x.beginPath();
      x.moveTo(fx + 4, fy - ry);
      x.bezierCurveTo(fx + 170, fy - ry - 20, fx + 300, fy - 40, fx + 318, fy + 54);
      x.bezierCurveTo(fx + 326, fy + 120, fx + 220, fy + 170, fx + 110, fy + ry - 2);
      x.quadraticCurveTo(fx + 40, fy + ry + 8, fx + 4, fy + ry);
      x.bezierCurveTo(fx + rx * 1.1, fy + 40, fx + rx * 1.1, fy - 40, fx + 4, fy - ry);
      x.closePath();
    };
    x.fillStyle = lin(x, fx, 0, fx + 330, 0, [
      [0, '#2a1820'],
      [0.5, '#20121a'],
      [1, '#3e2a32']
    ]);
    bag();
    x.fill();
    mottle(x, bag, ['rgba(120,70,80,0.12)', 'rgba(0,0,0,0.25)'], 360, 2, 8);
    x.save();
    bag();
    x.clip();
    for (let k = 0; k < 8; k++) {
      const y0 = fy - ry + 30 + k * 34;
      x.strokeStyle = 'rgba(0,0,0,0.5)';
      x.lineWidth = 7;
      x.filter = 'blur(3px)';
      x.beginPath();
      x.moveTo(fx + 40, y0);
      x.bezierCurveTo(fx + 130, y0 + 6, fx + 210, y0 + k * 6, fx + 300, fy + 40);
      x.stroke();
      x.filter = 'none';
      x.strokeStyle = 'rgba(220,160,180,0.16)';
      x.lineWidth = 2.5;
      x.beginPath();
      x.moveTo(fx + 40, y0 - 5);
      x.bezierCurveTo(fx + 130, y0, fx + 210, y0 + k * 6 - 6, fx + 300, fy + 34);
      x.stroke();
    } // folds
    x.strokeStyle = 'rgba(170,50,70,0.4)';
    x.lineWidth = 1.6;
    for (let k = 0; k < 14; k++) {
      x.beginPath();
      let px = fx + 60 + lr() * 200,
        py = fy - 100 + lr() * 200;
      x.moveTo(px, py);
      for (let j = 0; j < 5; j++) {
        px += 14 + lr() * 14;
        py += (lr() - 0.5) * 22;
        x.lineTo(px, py);
      }
      x.stroke();
    } // veins
    x.restore();
    shade(x, bag, fy - ry, fy + ry, 0.4, 0.5);
    gloss(x, fx + 150, fy - 96, 90, 18, -0.15, 0.32);
    // the tail
    x.lineCap = 'round';
    x.strokeStyle = '#24141c';
    x.lineWidth = 10;
    x.beginPath();
    x.moveTo(fx + 316, fy + 70);
    x.bezierCurveTo(fx + 360, fy + 140, fx + 310, fy + 190, fx + 360, fy + 196);
    x.bezierCurveTo(fx + 400, fy + 200, fx + 400, fy + 120, fx + 440, fy + 96);
    x.stroke();
    x.strokeStyle = 'rgba(200,130,150,0.35)';
    x.lineWidth = 3;
    x.stroke();
    halo(x, fx + 440, fy + 96, 52, '#ff9ab8', 0.85 + 0.15 * Math.sin(t * 3));
    x.fillStyle = '#ffd8e4';
    x.beginPath();
    x.ellipse(fx + 440, fy + 96, 9, 6, -0.6, 0, TAU);
    x.fill();
    // the hoop: a cartilage band, then the vertebrae on it, each with spines out; teeth along the inner rim
    x.strokeStyle = '#6e5e46';
    x.lineWidth = 14;
    x.beginPath();
    x.ellipse(fx, fy, rx, ry, 0, 0, TAU);
    x.stroke();
    x.strokeStyle = 'rgba(255,240,210,0.25)';
    x.lineWidth = 3;
    x.beginPath();
    x.ellipse(fx - 2, fy - 3, rx, ry, 0, Math.PI * 0.9, Math.PI * 1.9);
    x.stroke();
    for (let k = 0; k < 26; k++) {
      const a = (k / 26) * TAU,
        ca = Math.cos(a),
        sa = Math.sin(a),
        vx = fx + ca * rx,
        vy = fy + sa * ry;
      x.strokeStyle = '#a8987a';
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(vx + ca * 8, vy + sa * 8);
      x.lineTo(vx + ca * 20, vy + sa * 22);
      x.stroke(); // a spine
      x.fillStyle = lin(x, vx - 12, vy - 12, vx + 12, vy + 12, [
        [0, '#f4ead2'],
        [0.55, '#c6b690'],
        [1, '#5e523c']
      ]);
      x.beginPath();
      x.ellipse(vx, vy, 13, 10, a + Math.PI / 2, 0, TAU);
      x.fill();
      x.strokeStyle = 'rgba(30,22,12,0.6)';
      x.lineWidth = 1.5;
      x.stroke();
      x.fillStyle = 'rgba(30,22,12,0.45)';
      x.beginPath();
      x.arc(vx, vy, 3.4, 0, TAU);
      x.fill();
      x.fillStyle = '#e8e0cc';
      x.beginPath();
      x.moveTo(vx - ca * 9 - sa * 3, vy - sa * 9 + ca * 3);
      x.lineTo(vx - ca * 20, vy - sa * 20);
      x.lineTo(vx - ca * 9 + sa * 3, vy - sa * 9 - ca * 3);
      x.closePath();
      x.fill();
    } // a tooth inward
    // the pole: bone, knuckled, its grip wound in dark cord
    const pole = () => {
      x.beginPath();
      x.roundRect(70, fy - 13, fx - rx - 76, 26, 13);
    };
    x.fillStyle = lin(x, 0, fy - 14, 0, fy + 14, [
      [0, '#f0e6cc'],
      [0.5, '#c2b28a'],
      [1, '#5e523c']
    ]);
    pole();
    x.fill();
    mottle(x, pole, ['rgba(120,100,70,0.25)', 'rgba(255,250,230,0.2)'], 140, 1, 4);
    for (let k = 0; k < 6; k++) {
      const kx = 250 + k * 50;
      x.fillStyle = lin(x, 0, fy - 18, 0, fy + 18, [
        [0, '#f4ead2'],
        [1, '#6e624a']
      ]);
      x.beginPath();
      x.ellipse(kx, fy, 9, 17, 0, 0, TAU);
      x.fill();
      x.strokeStyle = 'rgba(0,0,0,0.4)';
      x.lineWidth = 1.5;
      x.stroke();
    }
    x.fillStyle = '#2a1a12';
    x.beginPath();
    x.roundRect(78, fy - 16, 150, 32, 14);
    x.fill();
    for (let k = 0; k < 18; k++) {
      x.strokeStyle = 'rgba(255,220,180,0.14)';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(84 + k * 8, fy - 15);
      x.lineTo(90 + k * 8, fy + 15);
      x.stroke();
      x.strokeStyle = 'rgba(0,0,0,0.4)';
      x.beginPath();
      x.moveTo(86 + k * 8, fy - 15);
      x.lineTo(92 + k * 8, fy + 15);
      x.stroke();
    }
    shade(x, pole, fy - 13, fy + 13, 0.3, 0.45, 8);
    return '#f08aa8';
  },
  // not a tank: a swim bladder as big as a man's back, two lobes of dark membrane, folded and veined, lit faintly red
  // from inside where it breathes; a leather harness wrapping round it (over it, stitched, brass buckles), and a
  // ringed sinew hose to a carved bone mouthpiece
  blacklung(x, W, H, t) {
    lsd = 59;
    const cx = 470,
      cy = 206,
      br = 1 + 0.025 * Math.sin(t * 1.1);
    const lobe = (lx, ly, lw, lh, tilt) => {
      const pts = [];
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU,
          r = 1 + 0.05 * Math.sin(a * 3 + lx) + 0.035 * Math.sin(a * 5 + ly) - 0.06 * Math.max(0, Math.sin(a + 0.4)) ** 6;
        const ex2 = Math.cos(a) * lw * br * r,
          ey2 = Math.sin(a) * lh * br * r;
        pts.push([lx + ex2 * Math.cos(tilt) - ey2 * Math.sin(tilt), ly + ex2 * Math.sin(tilt) + ey2 * Math.cos(tilt)]);
      }
      return () => smoothPath(x, pts);
    }; // (9.26.0) a lobe's own lumpy outline, never an ellipse
    const L1 = lobe(cx - 118, cy - 4, 196, 134, -0.08),
      L2 = lobe(cx + 122, cy + 8, 184, 126, 0.1);
    for (const [L, lx, ly] of [
      [L1, cx - 118, cy - 4],
      [L2, cx + 122, cy + 8]
    ]) {
      const g = x.createRadialGradient(lx - 60, ly - 50, 8, lx, ly, 220);
      g.addColorStop(0, '#4a3448');
      g.addColorStop(0.4, '#1e1220');
      g.addColorStop(1, '#060407');
      x.fillStyle = g;
      L();
      x.fill();
      x.save();
      L();
      x.clip();
      halo(x, lx + 20, ly + 30, 150, '#9a1830', 0.28 + 0.1 * Math.sin(t * 1.1));
      x.restore(); // its own red, deep inside
      mottle(x, L, ['rgba(120,80,120,0.1)', 'rgba(0,0,0,0.25)'], 300, 2, 9);
      x.save();
      L();
      x.clip();
      x.save();
      x.globalAlpha = 0.45; // branching veins, from the root of the lobe out over it
      x.filter = 'blur(0.8px)';
      for (let k = 0; k < 5; k++)
        vessel(
          x,
          lx + (lx < cx ? 150 : -150) * 0.8 + (lr() - 0.5) * 40,
          ly + 40 + (lr() - 0.5) * 60,
          (lx < cx ? Math.PI : 0) + (k - 2) * 0.45 + (lr() - 0.5) * 0.2,
          120 + lr() * 60,
          4,
          2,
          '150,26,46'
        );
      x.filter = 'none';
      x.restore();
      for (let k = 0; k < 4; k++) {
        x.strokeStyle = 'rgba(0,0,0,0.45)';
        x.lineWidth = 6 + k * 2;
        x.filter = 'blur(4px)';
        x.beginPath();
        x.moveTo(lx - 140 + k * 70 + lr() * 20, ly + 130);
        x.quadraticCurveTo(lx - 100 + k * 64, ly + 20 + lr() * 40, lx - 60 + k * 50 + lr() * 30, ly - 90 + lr() * 30);
        x.stroke();
        x.filter = 'none';
      } // folds of membrane, each its own
      x.restore();
      shade(x, L, ly - 140, ly + 140, 0.35, 0.65);
      gloss(x, lx - 70, ly - 74, 70, 18, -0.4, 0.6);
      gloss(x, lx + 80, ly - 40, 24, 7, -0.2, 0.45);
    }
    x.save();
    x.strokeStyle = 'rgba(0,0,0,0.55)';
    x.lineWidth = 16;
    x.filter = 'blur(8px)';
    x.beginPath();
    x.moveTo(cx + 2, cy - 90);
    x.quadraticCurveTo(cx - 10, cy, cx + 4, cy + 100);
    x.stroke();
    x.filter = 'none';
    x.restore(); // the crease where the lobes meet
    // the harness: two straps wrapping over it, curving with its shape, stitched; brass buckles at the front
    // (9.26.0, owner: two ruled straps across it) each strap lies over the lobes: it rises over each one, dips into the
    // crease between them, and turns away round their ends, narrowing as it goes behind
    const sY = (xx, sy) => {
      const h1 = Math.exp(-(((xx - (cx - 118)) / 120) ** 2)),
        h2 = Math.exp(-(((xx - (cx + 122)) / 115) ** 2));
      return cy + sy + (sy < 0 ? -1 : 1) * (h1 * 22 + h2 * 20) - (sy < 0 ? -8 : 6) * Math.exp(-(((xx - cx) / 30) ** 2));
    };
    const sW = (xx) => 14 * Math.min(1, Math.max(0.35, (304 - Math.abs(xx - cx)) / 60));
    for (const sy of [-62, 66]) {
      const strap = () => {
        x.beginPath();
        for (let k = 0; k <= 30; k++) {
          const xx = cx - 304 + (k * 608) / 30;
          k ? x.lineTo(xx, sY(xx, sy) - sW(xx)) : x.moveTo(xx, sY(xx, sy) - sW(xx));
        }
        for (let k = 30; k >= 0; k--) {
          const xx = cx - 304 + (k * 608) / 30;
          x.lineTo(xx, sY(xx, sy) + sW(xx));
        }
        x.closePath();
      };
      x.fillStyle = lin(x, 0, cy + sy - 30, 0, cy + sy + 30, [
        [0, '#7a5434'],
        [0.5, '#4e3420'],
        [1, '#2a1a10']
      ]);
      strap();
      x.fill();
      mottle(x, strap, ['rgba(255,220,170,0.08)', 'rgba(0,0,0,0.2)'], 120, 1, 4);
      x.save();
      strap();
      x.clip();
      x.setLineDash([6, 5]);
      x.strokeStyle = 'rgba(240,210,160,0.35)';
      x.lineWidth = 1.6;
      for (const o of [-0.64, 0.64]) {
        x.beginPath();
        for (let k = 0; k <= 30; k++) {
          const xx = cx - 300 + (k * 600) / 30,
            yy = sY(xx, sy) + o * sW(xx);
          k ? x.lineTo(xx, yy) : x.moveTo(xx, yy);
        }
        x.stroke();
      }
      x.setLineDash([]);
      x.restore();
      shade(x, strap, cy + sy - 30, cy + sy + 30, 0.25, 0.4, 6);
      const bx = cx + 250,
        by = sY(cx + 250, sy); // (9.26.0) a cast brass buckle: a frame rounded at its corners, thick at its outer bar, its prong across the strap
      x.save();
      x.translate(bx, by);
      x.rotate(sy < 0 ? -0.08 : 0.06);
      x.fillStyle = 'rgba(0,0,0,0.35)';
      x.beginPath();
      x.roundRect(-20, -22, 46, 48, 10);
      x.fill();
      x.fillStyle = lin(x, -22, -22, 22, 22, [
        [0, '#e8c888'],
        [0.45, '#a8823e'],
        [1, '#4a3414']
      ]);
      x.beginPath();
      x.moveTo(-22, -16);
      x.quadraticCurveTo(-22, -24, -12, -24);
      x.lineTo(14, -22);
      x.quadraticCurveTo(24, -22, 24, -12);
      x.lineTo(24, 14);
      x.quadraticCurveTo(24, 24, 14, 23);
      x.lineTo(-12, 24);
      x.quadraticCurveTo(-22, 24, -22, 16);
      x.closePath();
      x.fill();
      x.fillStyle = '#3a2614';
      x.beginPath();
      x.moveTo(-10, -13);
      x.lineTo(12, -12);
      x.quadraticCurveTo(15, 0, 12, 12);
      x.lineTo(-10, 13);
      x.quadraticCurveTo(-13, 0, -10, -13);
      x.closePath();
      x.fill(); // the strap seen through it
      x.strokeStyle = '#c8a868';
      x.lineWidth = 4;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(-18, 1);
      x.lineTo(10, 0);
      x.stroke();
      x.strokeStyle = 'rgba(255,240,200,0.5)';
      x.lineWidth = 1.2;
      x.beginPath();
      x.moveTo(-16, -0.5);
      x.lineTo(8, -1.5);
      x.stroke(); // the prong
      x.strokeStyle = 'rgba(255,240,200,0.45)';
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(-18, -20);
      x.lineTo(14, -19);
      x.stroke();
      x.restore();
    }
    // the hose: ringed like a windpipe, a highlight along it; the bone mouthpiece, carved
    const hp = (u) => [cx - 10 + u * 300 + Math.sin(u * Math.PI) * -20, cy - 64 - Math.sin(u * Math.PI) * 120 + u * 10];
    {
      const go = () => {
        x.beginPath();
        for (let k = 0; k <= 40; k++) {
          const [hx, hy] = hp(k / 40);
          k ? x.lineTo(hx, hy) : x.moveTo(hx, hy);
        }
      };
      x.lineCap = 'round';
      x.lineJoin = 'round'; // (9.26.0) a tube, ringed like a windpipe: never a row of dots
      x.save();
      x.translate(3, 6);
      go();
      x.strokeStyle = 'rgba(0,0,0,0.35)';
      x.lineWidth = 26;
      x.filter = 'blur(4px)';
      x.stroke();
      x.filter = 'none';
      x.restore();
      go();
      x.strokeStyle = '#24161c';
      x.lineWidth = 26;
      x.stroke();
      go();
      x.strokeStyle = '#3a2830';
      x.lineWidth = 18;
      x.stroke();
      x.save();
      x.translate(-2, -5);
      go();
      x.strokeStyle = 'rgba(220,160,175,0.22)';
      x.lineWidth = 5;
      x.stroke();
      x.restore();
      for (let k = 1; k < 40; k++) {
        const [ax, ay] = hp((k - 0.5) / 40),
          [bx2, by2] = hp((k + 0.5) / 40),
          nx = -(by2 - ay),
          ny = bx2 - ax,
          nl = Math.hypot(nx, ny) || 1,
          [hx, hy] = hp(k / 40);
        x.strokeStyle = 'rgba(10,4,6,0.55)';
        x.lineWidth = 2.2;
        x.beginPath();
        x.moveTo(hx + (nx / nl) * 12, hy + (ny / nl) * 12);
        x.quadraticCurveTo(hx + (bx2 - ax) * 0.3, hy + (by2 - ay) * 0.3, hx - (nx / nl) * 12, hy - (ny / nl) * 12);
        x.stroke();
      }
    }
    const [mx, my] = hp(1);
    x.fillStyle = lin(x, mx - 30, my - 26, mx + 30, my + 26, [
      [0, '#f4ead2'],
      [0.6, '#b8a880'],
      [1, '#5a4e38']
    ]);
    smoothPath(x, [
      [mx - 8, my - 18],
      [mx + 10, my - 26],
      [mx + 40, my - 22],
      [mx + 56, my - 10],
      [mx + 56, my + 10],
      [mx + 40, my + 22],
      [mx + 10, my + 26],
      [mx - 8, my + 18]
    ]);
    x.fill(); // (9.26.0) carved bone, its own shape
    for (let k = 0; k < 3; k++) {
      x.strokeStyle = 'rgba(60,48,30,0.5)';
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(mx + 4 + k * 12, my - 22);
      x.quadraticCurveTo(mx + 10 + k * 12, my, mx + 4 + k * 12, my + 22);
      x.stroke();
    }
    x.fillStyle = '#140c0a';
    x.beginPath();
    x.ellipse(mx + 48, my, 7, 12, 0, 0, TAU);
    x.fill();
    return '#c06a8a';
  }
};
// (5.14.5) the rest of the legendaries, each from its own story. Shared shapes keep them consistent (how a net is
// held, how a pair of fins lies); what they are made of and how they light is each one's own.
function legNet(x, t, o) {
  // o: { hoop(x,fx,fy,rx,ry), bag(x,fx,fy,rx,ry), pole(x,fy,x1), seed }
  lsd = o.seed || 71;
  const fx = 600,
    fy = 196,
    rx = 64,
    ry = 148;
  o.bag(x, fx, fy, rx, ry, t);
  o.hoop(x, fx, fy, rx, ry, t);
  o.pole(x, fy, fx - rx - 6, t);
}
function bonePole(x, fy, x1, cols = ['#f0e6cc', '#c2b28a', '#5e523c'], grip = '#2a1a12') {
  const pole = () => {
    x.beginPath();
    x.roundRect(70, fy - 12, x1 - 70, 24, 12);
  };
  x.fillStyle = lin(x, 0, fy - 13, 0, fy + 13, [
    [0, cols[0]],
    [0.5, cols[1]],
    [1, cols[2]]
  ]);
  pole();
  x.fill();
  mottle(x, pole, ['rgba(120,100,70,0.22)', 'rgba(255,250,230,0.18)'], 120, 1, 4);
  x.fillStyle = grip;
  x.beginPath();
  x.roundRect(78, fy - 15, 150, 30, 13);
  x.fill();
  for (let k = 0; k < 18; k++) {
    x.strokeStyle = 'rgba(255,220,180,0.13)';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(84 + k * 8, fy - 14);
    x.lineTo(90 + k * 8, fy + 14);
    x.stroke();
  }
  shade(x, pole, fy - 12, fy + 12, 0.3, 0.45, 8);
}
function meshBag(x, fx, fy, rx, ry, fill, thread, depth = 300) {
  // a hanging net bag behind a hoop, its weave
  const bag = () => {
    x.beginPath();
    x.moveTo(fx, fy - ry);
    x.bezierCurveTo(fx + depth * 0.6, fy - ry - 10, fx + depth, fy - 30, fx + depth * 0.95, fy + 60);
    x.bezierCurveTo(fx + depth * 0.85, fy + 140, fx + depth * 0.4, fy + ry, fx, fy + ry);
    x.closePath();
  };
  x.fillStyle = fill;
  bag();
  x.fill();
  x.save();
  bag();
  x.clip();
  x.strokeStyle = thread;
  x.lineWidth = 1.6;
  for (let i = -30; i < 40; i++)
    for (const sg of [1, -1]) {
      x.beginPath();
      x.moveTo(fx + i * 14, fy - ry - 20);
      x.lineTo(fx + i * 14 + sg * ry * 2.2, fy + ry + 20);
      x.stroke();
    }
  x.restore();
  shade(x, bag, fy - ry, fy + ry, 0.25, 0.5, 14);
  return bag;
}
function finPair(x, blade, o = {}) {
  // two fins, one across the other, each a foot pocket and a blade painted by blade(x, L, r0, r1)
  const L = o.L || 640,
    r0 = o.r0 || 56,
    r1 = o.r1 || 110;
  const one = (dx, dy, rot, far) => {
    x.save();
    x.translate(160 + dx, 200 + dy);
    x.rotate(rot);
    x.save();
    blade(x, L, r0, r1);
    x.restore();
    const pocket = () => {
      x.beginPath();
      x.moveTo(110, -r0 - 6);
      x.bezierCurveTo(30, -r0 - 16, -40, -r0 + 2, -54, -20);
      x.bezierCurveTo(-62, -6, -62, 6, -54, 20);
      x.bezierCurveTo(-40, r0 - 2, 30, r0 + 16, 110, r0 + 6);
      x.closePath();
    };
    x.fillStyle = o.pocket || '#2a2420';
    pocket();
    x.fill();
    mottle(x, pocket, ['rgba(255,240,220,0.06)', 'rgba(0,0,0,0.2)'], 80, 1, 4);
    shade(x, pocket, -r0 - 16, r0 + 16, 0.3, 0.55, 10);
    x.fillStyle = 'rgba(6,5,5,0.9)';
    x.beginPath();
    x.moveTo(-34, -2);
    x.bezierCurveTo(-30, -r0 * 0.5, 40, -r0 * 0.52, 52, -6);
    x.bezierCurveTo(50, r0 * 0.38, -24, r0 * 0.44, -34, -2);
    x.closePath();
    x.fill(); // (9.26.0) the foot's opening, a little wider at the heel, never an ellipse
    x.strokeStyle = 'rgba(255,240,220,0.16)';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(-26, 8);
    x.bezierCurveTo(-10, r0 * 0.42, 34, r0 * 0.36, 48, 2);
    x.stroke(); // its lower lip catching the light
    if (far) {
      x.globalCompositeOperation = 'source-atop';
      x.fillStyle = 'rgba(10,12,14,0.3)';
      x.fillRect(-100, -300, 1200, 600);
    }
    x.restore();
  };
  one(30, -46, -0.05, true);
  one(0, 36, 0.025, false);
}
Object.assign(LEGEND_ART, {
  // a living veil of siphonophore on a ring of its own jelly: a soft translucent bell for a bag, its stinging threads
  // trailing, small lights strung along them, faint violet and pale
  choirveil(x, W, H, t) {
    legNet(x, t, {
      seed: 73,
      bag: (x, fx, fy, rx, ry) => {
        const bag = () => {
          x.beginPath();
          x.moveTo(fx, fy - ry);
          x.bezierCurveTo(fx + 200, fy - ry - 20, fx + 300, fy - 20, fx + 280, fy + 50);
          x.bezierCurveTo(fx + 260, fy + 120, fx + 120, fy + ry, fx, fy + ry);
          x.closePath();
        };
        x.fillStyle = 'rgba(150,140,190,0.28)';
        bag();
        x.fill();
        x.save();
        bag();
        x.clip();
        halo(x, fx + 120, fy, 200, '#b8a8e8', 0.25);
        for (let k = 0; k < 9; k++) {
          x.strokeStyle = 'rgba(230,220,255,0.25)';
          x.lineWidth = 1.5;
          x.beginPath();
          x.moveTo(fx + 10, fy - ry + k * 34);
          x.bezierCurveTo(fx + 120, fy - ry + k * 30, fx + 220, fy - 30 + k * 12, fx + 280, fy + 50);
          x.stroke();
        }
        x.restore();
        x.save();
        bag();
        x.strokeStyle = 'rgba(230,220,255,0.55)';
        x.lineWidth = 2;
        x.stroke();
        x.restore();
        for (let k = 0; k < 7; k++) {
          const sx = fx + 120 + k * 22,
            sy = fy + 90 - k * 10;
          x.strokeStyle = 'rgba(210,200,245,0.45)';
          x.lineWidth = 1.4;
          x.beginPath();
          x.moveTo(sx, sy);
          x.bezierCurveTo(sx + 30, sy + 50, sx - 10, sy + 90, sx + 30 + k * 6, sy + 130);
          x.stroke();
          for (let j = 1; j < 5; j++) halo(x, sx + 10 + j * 5, sy + j * 30, 7, '#d8ccff', 0.8);
        }
      },
      hoop: (x, fx, fy, rx, ry) => {
        x.strokeStyle = 'rgba(200,190,240,0.55)';
        x.lineWidth = 16;
        x.beginPath();
        x.ellipse(fx, fy, rx, ry, 0, 0, TAU);
        x.stroke();
        x.strokeStyle = 'rgba(255,250,255,0.6)';
        x.lineWidth = 3;
        x.beginPath();
        x.ellipse(fx - 3, fy - 3, rx, ry, 0, Math.PI * 0.9, Math.PI * 1.9);
        x.stroke();
        for (let k = 0; k < 18; k++) {
          const a = (k / 18) * TAU;
          halo(x, fx + Math.cos(a) * rx, fy + Math.sin(a) * ry, 10, '#e0d4ff', 0.7);
        }
      },
      pole: (x, fy, x1) => bonePole(x, fy, x1, ['#e8e4f0', '#a8a0b8', '#4a4458'], '#2a2434')
    });
    return '#c8b8f0';
  },
  // the lure-threads of a hundred anglerfish knotted into a mesh: a dark hoop of their spines, and at every knot a
  // small bulb of their light, warm and green
  lanternmesh(x, W, H, t) {
    legNet(x, t, {
      seed: 79,
      bag: (x, fx, fy, rx, ry) => {
        const bag = meshBag(x, fx, fy, rx, ry, 'rgba(14,16,12,0.85)', 'rgba(90,100,70,0.55)');
        x.save();
        bag();
        x.clip();
        for (let i = -12; i < 22; i++)
          for (let j = -12; j < 12; j++) {
            const kx = fx + i * 14 + j * 14;
            if ((i + j) % 3) continue;
            halo(x, kx + (j % 2) * 7, fy + j * 28 + (i % 2) * 14, 9, i % 2 ? '#c8e890' : '#f0d890', 0.85);
          }
        x.restore();
      },
      hoop: (x, fx, fy, rx, ry) => {
        x.strokeStyle = '#1c1a14';
        x.lineWidth = 15;
        x.beginPath();
        x.ellipse(fx, fy, rx, ry, 0, 0, TAU);
        x.stroke();
        for (let k = 0; k < 30; k++) {
          const a = (k / 30) * TAU,
            ca = Math.cos(a),
            sa = Math.sin(a);
          x.strokeStyle = '#5a5444';
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(fx + ca * rx, fy + sa * ry);
          x.lineTo(fx + ca * (rx + 14), fy + sa * (ry + 16));
          x.stroke();
          halo(x, fx + ca * (rx + 16), fy + sa * (ry + 18), 7, '#e8e090', 0.9);
        }
      },
      pole: (x, fy, x1) => bonePole(x, fy, x1, ['#4a4638', '#2a2820', '#0e0e0a'], '#16140e')
    });
    return '#d8e890';
  },
  // hagfish slime dried hard into an amber mesh on a long whalebone pole; drips of it hang from the bag, and it keeps
  // a breath of air in its bubbles
  hagnet(x, W, H, t) {
    legNet(x, t, {
      seed: 83,
      bag: (x, fx, fy, rx, ry) => {
        const bag = meshBag(x, fx, fy, rx, ry, 'rgba(150,110,50,0.4)', 'rgba(230,180,90,0.55)', 320);
        x.save();
        bag();
        x.clip();
        for (let k = 0; k < 26; k++) {
          const bx = fx + 30 + lr() * 260,
            by = fy - 120 + lr() * 240,
            r = 3 + lr() * 6;
          x.strokeStyle = 'rgba(255,240,200,0.6)';
          x.lineWidth = 1.2;
          x.beginPath();
          x.arc(bx, by, r, 0, TAU);
          x.stroke();
          gloss(x, bx - r * 0.3, by - r * 0.3, r * 0.5, r * 0.3, 0, 0.7);
        }
        x.restore();
        for (let k = 0; k < 5; k++) {
          const dx = fx + 60 + k * 50,
            dy = fy + 120 - k * 14;
          x.fillStyle = 'rgba(200,150,70,0.75)';
          x.beginPath();
          x.moveTo(dx - 4, dy);
          x.quadraticCurveTo(dx, dy + 30 + k * 6, dx + 4, dy);
          x.fill();
          x.beginPath();
          x.arc(dx, dy + 30 + k * 6, 5, 0, TAU);
          x.fill();
          gloss(x, dx - 1.5, dy + 28 + k * 6, 2, 1.5, 0, 0.8);
        }
      },
      hoop: (x, fx, fy, rx, ry) => {
        x.strokeStyle = '#d8ccae';
        x.lineWidth = 15;
        x.beginPath();
        x.ellipse(fx, fy, rx, ry, 0, 0, TAU);
        x.stroke();
        x.strokeStyle = 'rgba(120,100,70,0.6)';
        x.lineWidth = 2;
        for (let k = 0; k < 40; k++) {
          const a = (k / 40) * TAU;
          x.beginPath();
          x.moveTo(fx + Math.cos(a) * (rx - 6), fy + Math.sin(a) * (ry - 6));
          x.lineTo(fx + Math.cos(a) * (rx + 6), fy + Math.sin(a) * (ry + 6));
          x.stroke();
        }
      },
      pole: (x, fy, x1) => bonePole(x, fy, x1, ['#f2ead4', '#cfc2a0', '#6e6448'], '#6a4a20')
    });
    return '#e8c070';
  },
  // black mesh that drinks the light: a net you can barely see, its hoop and pole matte black, only a thin cold edge of
  // light along them, the bag a deeper dark than its own shadow
  stillwater(x, W, H, t) {
    legNet(x, t, {
      seed: 89,
      bag: (x, fx, fy, rx, ry) => {
        const bag = meshBag(x, fx, fy, rx, ry, 'rgba(4,4,6,0.96)', 'rgba(40,40,52,0.55)');
        x.save();
        bag();
        x.strokeStyle = 'rgba(150,150,190,0.25)';
        x.lineWidth = 1.5;
        x.stroke();
        x.restore();
      },
      hoop: (x, fx, fy, rx, ry) => {
        x.strokeStyle = '#050507';
        x.lineWidth = 14;
        x.beginPath();
        x.ellipse(fx, fy, rx, ry, 0, 0, TAU);
        x.stroke();
        x.strokeStyle = 'rgba(160,160,210,0.35)';
        x.lineWidth = 1.5;
        x.beginPath();
        x.ellipse(fx - 4, fy - 4, rx + 4, ry + 4, 0, Math.PI * 0.95, Math.PI * 1.8);
        x.stroke();
      },
      pole: (x, fy, x1) => {
        x.fillStyle = '#060608';
        x.beginPath();
        x.roundRect(70, fy - 12, x1 - 70, 24, 12);
        x.fill();
        x.strokeStyle = 'rgba(160,160,210,0.3)';
        x.lineWidth = 1.5;
        x.beginPath();
        x.moveTo(84, fy - 11);
        x.lineTo(x1 - 6, fy - 11);
        x.stroke();
      }
    });
    return '#8a8ab8';
  },
  // left in the cave for someone: a hoop of black bone cut with marks, a mesh of dark strands like hair, small shells and
  // a tooth tied into it as offerings; a dull red ember of light deep in the bag
  oldnet(x, W, H, t) {
    legNet(x, t, {
      seed: 97,
      bag: (x, fx, fy, rx, ry) => {
        const bag = meshBag(x, fx, fy, rx, ry, 'rgba(18,10,10,0.9)', 'rgba(70,46,40,0.6)', 310);
        x.save();
        bag();
        x.clip();
        halo(x, fx + 170, fy + 30, 120, '#a02818', 0.35 + 0.1 * Math.sin(t));
        x.restore();
        for (const [ox, oy, k] of [
          [fx + 120, fy - 70, 0],
          [fx + 200, fy + 10, 1],
          [fx + 90, fy + 80, 2]
        ]) {
          x.strokeStyle = '#3a2a20';
          x.lineWidth = 2;
          x.beginPath();
          x.moveTo(ox, oy - 20);
          x.lineTo(ox, oy);
          x.stroke();
          if (k === 1) {
            x.fillStyle = '#e8e0cc';
            x.beginPath();
            x.moveTo(ox - 5, oy);
            x.lineTo(ox, oy + 26);
            x.lineTo(ox + 5, oy);
            x.closePath();
            x.fill();
          } else {
            x.fillStyle = lin(x, ox - 10, oy, ox + 10, oy + 14, [
              [0, '#e0d4b8'],
              [1, '#8a7a5a']
            ]);
            x.beginPath();
            x.ellipse(ox, oy + 8, 10, 8, 0, 0, TAU);
            x.fill();
            x.strokeStyle = 'rgba(80,60,40,0.6)';
            x.lineWidth = 1;
            for (let j = -2; j <= 2; j++) {
              x.beginPath();
              x.moveTo(ox, oy + 1);
              x.lineTo(ox + j * 4, oy + 15);
              x.stroke();
            }
          }
        }
      },
      hoop: (x, fx, fy, rx, ry) => {
        x.strokeStyle = '#1a1412';
        x.lineWidth = 16;
        x.beginPath();
        x.ellipse(fx, fy, rx, ry, 0, 0, TAU);
        x.stroke();
        x.strokeStyle = 'rgba(200,170,140,0.35)';
        x.lineWidth = 2;
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * TAU,
            px = fx + Math.cos(a) * rx,
            py = fy + Math.sin(a) * ry;
          x.beginPath();
          x.moveTo(px - 5, py - 4);
          x.lineTo(px + 5, py + 4);
          x.moveTo(px + 5, py - 4);
          x.lineTo(px - 5, py + 4);
          x.stroke();
        }
      },
      pole: (x, fy, x1) => bonePole(x, fy, x1, ['#3a302a', '#241c18', '#0c0a08'], '#4a2a20')
    });
    return '#c04a30';
  },
  // air held in two cylinders of a whale's own bone: (9.26.0, owner: two perfect capsules, rectangles for rope) two
  // lengths of whale rib hollowed out, porous and ivory, waisted along the shaft and knobbed at the closed end, their
  // outline wandering as bone does; lashed together with tarred rope in turns that cross between them; at the open end
  // a turned brass neck and valve, bedded in a whipping of cord
  whalefall(x, W, H, t) {
    lsd = 101;
    const tubes = [
      [150, 30, 1.3],
      [262, 0, 2.9]
    ];
    for (const [cy, dx, sd] of tubes) {
      const X = 160 + dx,
        L = 612,
        R = 54,
        path = boneTube(x, X, cy, L, R, sd);
      x.save();
      x.filter = 'blur(10px)';
      x.fillStyle = 'rgba(10,8,4,0.3)';
      x.translate(6, 16);
      path();
      x.fill();
      x.restore(); // its shadow on what is under it
      x.fillStyle = lin(x, 0, cy - R, 0, cy + R, [
        [0, '#ece0c2'],
        [0.3, '#d2c29c'],
        [0.72, '#968460'],
        [1, '#504430']
      ]);
      path();
      x.fill();
      x.save();
      path();
      x.clip();
      mottle(x, path, ['rgba(120,100,70,0.16)', 'rgba(255,252,240,0.14)', 'rgba(80,64,40,0.14)'], 260, 2, 14);
      for (let i = 0; i < 160; i++) {
        const u = Math.pow(lr(), 1.6),
          side = lr() < 0.5,
          px = side ? X + u * 150 : X + L - u * 110,
          py = cy + (lr() - 0.5) * R * 1.7,
          r = 0.8 + lr() * 2.2;
        x.fillStyle = `rgba(70,56,34,${(0.2 + lr() * 0.3).toFixed(2)})`;
        x.beginPath();
        x.ellipse(px, py, r * 1.4, r, (lr() - 0.5) * 0.6, 0, TAU);
        x.fill();
      } // pores, thick toward the ends where bone is spongy
      for (let k = 0; k < 5; k++) {
        let px = X + 40 + lr() * (L - 80),
          py = cy + (lr() - 0.5) * R * 1.2;
        x.strokeStyle = 'rgba(80,62,38,0.35)';
        x.lineWidth = 1;
        x.beginPath();
        x.moveTo(px, py);
        for (let j = 0; j < 6; j++) {
          px += 10 + lr() * 18;
          py += (lr() - 0.5) * 3;
          x.lineTo(px, py);
        }
        x.stroke();
      } // fine cracks along the grain
      x.fillStyle = lin(x, 0, cy - R, 0, cy + R, [
        [0, 'rgba(255,250,236,0.3)'],
        [0.25, 'rgba(255,250,236,0)'],
        [0.75, 'rgba(0,0,0,0)'],
        [1, 'rgba(30,22,10,0.45)']
      ]);
      x.fillRect(X - 60, cy - R - 10, L + 80, R * 2 + 20);
      {
        const g = x.createRadialGradient(X + R * 0.6, cy - R * 0.3, R * 0.2, X + R * 0.2, cy, R * 1.6);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(0.7, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(40,28,12,0.4)');
        x.fillStyle = g;
        x.fillRect(X - R, cy - R * 1.4, R * 2.4, R * 2.8);
      } // the head's roundness
      mottle(x, path, ['rgba(140,100,50,0.12)', 'rgba(90,70,40,0.1)'], 16, 20, 60); // stains, yellow-brown, where it lay
      path();
      x.strokeStyle = 'rgba(40,30,14,0.4)';
      x.lineWidth = 5;
      x.filter = 'blur(2px)';
      x.stroke();
      x.filter = 'none';
      x.restore();
      x.strokeStyle = 'rgba(255,250,236,0.5)';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(X + 30, cy - R * 0.78);
      x.quadraticCurveTo(X + L * 0.5, cy - R * 0.72, X + L - 30, cy - R * 0.8);
      x.stroke(); // the light along its top
      // the open end: a whipping of cord, then the brass neck
      for (let k = 0; k < 6; k++) {
        const wx = X + L - 30 + k * 5.5;
        x.strokeStyle = 'rgba(0,0,0,0.35)';
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(wx + 1, cy - R * 0.82);
        x.quadraticCurveTo(wx + 5, cy, wx + 1, cy + R * 0.86);
        x.stroke();
        x.strokeStyle = lin(x, 0, cy - R, 0, cy + R, [
          [0, '#b08a58'],
          [1, '#4a3418']
        ]);
        x.lineWidth = 4;
        x.beginPath();
        x.moveTo(wx, cy - R * 0.84);
        x.quadraticCurveTo(wx + 4, cy, wx, cy + R * 0.88);
        x.stroke();
      }
      brassNeck(x, X + L + 6, cy, 32);
    }
    // the lashings: tarred rope in close turns round both bones, crossing between them; each turn its own, its twist showing
    for (const lx of [330, 600]) {
      for (let k = 0; k < 7; k++) {
        const wx = lx + k * 6 + (k % 2) * 1.5,
          top = 150 - 58,
          bot = 262 + 58,
          bend = 4 + (k % 3);
        x.strokeStyle = 'rgba(0,0,0,0.4)';
        x.lineWidth = 6.5;
        x.beginPath();
        x.moveTo(wx + 30 + 2, top + 2);
        x.bezierCurveTo(wx + 30 + bend, 206, wx + bend, 230, wx + 2, bot + 2);
        x.stroke();
        x.strokeStyle = lin(x, 0, top, 0, bot, [
          [0, '#8a6c42'],
          [0.5, '#5a4426'],
          [1, '#2e2210']
        ]);
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(wx + 30, top);
        x.bezierCurveTo(wx + 30 + bend, 206, wx + bend, 230, wx, bot);
        x.stroke();
        x.strokeStyle = 'rgba(220,190,140,0.3)';
        x.lineWidth = 1;
        for (let j = 0; j < 14; j++) {
          const u = j / 14,
            py = top + (bot - top) * u,
            px = wx + 30 * (1 - u) + bend;
          x.beginPath();
          x.moveTo(px - 2, py);
          x.lineTo(px + 1.5, py + 4);
          x.stroke();
        }
      }
      x.strokeStyle = '#3a2a14';
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(lx + 44, 200);
      x.bezierCurveTo(lx + 58, 196, lx + 62, 214, lx + 52, 222);
      x.stroke();
    } // the frapping turn between the bones
    return '#e8dcc0';
  },
  // warm as a black smoker: a vessel of dark vent rock, rough, its cracks glowing ember-orange; a faint heat haze over it
  ventheart(x, W, H, t) {
    lsd = 103;
    const cx = 470,
      cy = 214;
    // a lump of chimney rock: knobbled outline, a spout broken off at the top, ember light living in its cracks
    const pts = [];
    for (let k = 0; k < 40; k++) {
      const a = (k / 40) * TAU,
        r = 1 + 0.08 * Math.sin(a * 5 + 1) + 0.05 * Math.sin(a * 11) + (lr() - 0.5) * 0.06;
      pts.push([cx + Math.cos(a) * 250 * r, cy + Math.sin(a) * 130 * r]);
    }
    const rock = () => {
      x.beginPath();
      pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py)));
      x.closePath();
    };
    halo(x, cx, cy, 340, '#d0601a', 0.22 + 0.06 * Math.sin(t * 1.3));
    x.fillStyle = lin(x, cx - 60, cy - 120, cx + 30, cy - 160, [
      [0, '#3a3028'],
      [1, '#14100c']
    ]);
    smoothPath(x, [
      [cx - 74, cy - 106],
      [cx - 62, cy - 150],
      [cx - 54, cy - 182],
      [cx - 30, cy - 194],
      [cx - 8, cy - 186],
      [cx + 12, cy - 196],
      [cx + 34, cy - 186],
      [cx + 38, cy - 150],
      [cx + 48, cy - 108],
      [cx - 10, cy - 96]
    ]);
    x.fill(); // (9.26.0) the broken spout, a chimney's lumpy wall, never a trapezoid
    x.fillStyle = '#ffb060';
    x.beginPath();
    x.ellipse(cx - 10, cy - 188, 36, 8, 0, 0, TAU);
    x.fill();
    halo(x, cx - 10, cy - 190, 60, '#ff9040', 0.6);
    x.fillStyle = lin(x, 0, cy - 150, 0, cy + 150, [
      [0, '#4a4038'],
      [0.5, '#221a16'],
      [1, '#0a0806']
    ]);
    rock();
    x.fill();
    mottle(x, rock, ['rgba(130,110,96,0.22)', 'rgba(0,0,0,0.4)', 'rgba(80,64,52,0.3)'], 900, 2, 11);
    x.save();
    rock();
    x.clip(); // the cracks: a few long branching seams, each a soft orange glow and a hot thin core
    // (9.26.0, owner: the cracks were evenly spaced vertical zigzags) cracks that wander and fork, each its own length
    const cracks = [];
    const crack = (px, py, a, n, w) => {
      const path = [[px, py]];
      for (let j = 0; j < n; j++) {
        a += (lr() - 0.5) * 0.7;
        px += Math.cos(a) * (14 + lr() * 14);
        py += Math.sin(a) * (14 + lr() * 14);
        path.push([px, py]);
        if (w > 1.6 && lr() < 0.22) crack(px, py, a + (lr() < 0.5 ? -1 : 1) * (0.6 + lr() * 0.6), Math.max(2, n - j - 2), w * 0.6);
      }
      cracks.push([path, w]);
    };
    for (const [px, py, a, n] of [
      [cx - 170, cy - 110, 1.2, 12],
      [cx - 60, cy - 120, 1.7, 14],
      [cx + 50, cy - 100, 1.35, 9],
      [cx + 150, cy - 90, 2.0, 11],
      [cx - 220, cy + 10, 0.3, 7],
      [cx + 190, cy + 30, 2.6, 6]
    ])
      crack(px, py, a, n, 4);
    cracks.forEach(([path, w], k) => {
      const go = () => {
        x.beginPath();
        path.forEach(([a, b2], i) => (i ? x.lineTo(a, b2) : x.moveTo(a, b2)));
      };
      x.lineJoin = 'round';
      go();
      x.strokeStyle = `rgba(255,120,40,${(0.35 + 0.15 * Math.sin(t * 1.4 + k)).toFixed(3)})`;
      x.lineWidth = w * 4;
      x.filter = 'blur(6px)';
      x.stroke();
      x.filter = 'none';
      go();
      x.strokeStyle = 'rgba(255,160,70,0.85)';
      x.lineWidth = w;
      x.stroke();
      go();
      x.strokeStyle = '#ffe2a8';
      x.lineWidth = w * 0.35;
      x.stroke();
    });
    x.restore();
    shade(x, rock, cy - 150, cy + 150, 0.3, 0.65);
    brassNeck(x, cx + 236, cy, 24, ['#e0c080', '#9a7038', '#4a3010']);
    return '#ff9040';
  }, // (9.26.0) a turned brass valve, never two boxes
  // two living light-organs in place of strobes: (9.26.0, owner: perfect ellipses, a rounded box, a circle for a lens)
  // a housing of dark shell, lumpy as a shell grows, in growth lines; on arms of jointed bone, two kidney-shaped organs
  // of pale living light in cups of black tissue, a lid half over each as the flashlight fish carries them; the lens
  // in a thick lip of the shell, its glass deep
  flashlightfish(x, W, H, t) {
    lsd = 107;
    const X0 = 360,
      Y0 = 186,
      BW = 270,
      BH = 160,
      bcx = X0 + BW / 2,
      bcy = Y0 + BH / 2;
    for (const [ax, ay, ex, ey, sg] of [
      [X0 + 20, Y0 + 50, X0 - 150, Y0 - 16, -1],
      [X0 + BW - 20, Y0 + 50, X0 + BW + 150, Y0 - 16, 1]
    ]) {
      // the arm: three lengths of bone, each tapering to a knuckle
      const mx = (ax + ex) / 2 + sg * 10,
        my = ay - 80,
        pts = [
          [ax, ay],
          [ax + (mx - ax) * 0.55, my + 30],
          [mx + (ex - mx) * 0.45, my - 4],
          [ex, ey + 30]
        ];
      for (let i = 0; i < 3; i++) {
        const [p0x, p0y] = pts[i],
          [p1x, p1y] = pts[i + 1];
        x.lineCap = 'round';
        x.strokeStyle = 'rgba(0,0,0,0.3)';
        x.lineWidth = 17 - i * 3;
        x.beginPath();
        x.moveTo(p0x + 3, p0y + 4);
        x.lineTo(p1x + 3, p1y + 4);
        x.stroke();
        x.strokeStyle = lin(x, p0x, p0y - 8, p0x, p0y + 8, [
          [0, '#e8dcbe'],
          [0.5, '#b0a080'],
          [1, '#5e5038']
        ]);
        x.lineWidth = 15 - i * 3;
        x.beginPath();
        x.moveTo(p0x, p0y);
        x.quadraticCurveTo((p0x + p1x) / 2, (p0y + p1y) / 2 - 6, p1x, p1y);
        x.stroke();
        x.fillStyle = lin(x, p1x - 10, p1y - 10, p1x + 10, p1y + 10, [
          [0, '#f0e6cc'],
          [1, '#6e6046']
        ]);
        x.beginPath();
        x.ellipse(p1x, p1y, 10 - i * 1.5, 8 - i, 0.5, 0, TAU);
        x.fill();
      }
      // the organ in its cup
      halo(x, ex, ey, 140, '#eef4dc', 0.4 + 0.16 * Math.sin(t * 2.2));
      const cup = () =>
        smoothPath(x, [
          [ex - 70, ey - 10],
          [ex - 50, ey - 40],
          [ex, ey - 50],
          [ex + 50, ey - 38],
          [ex + 68, ey - 8],
          [ex + 40, ey + 4],
          [ex - 40, ey + 2]
        ]); // the cup holds the organ from behind and above only
      x.fillStyle = lin(x, 0, ey - 50, 0, ey + 44, [
        [0, '#2e2620'],
        [1, '#0e0a08']
      ]);
      cup();
      x.fill();
      const bean = () => {
        x.beginPath();
        x.moveTo(ex - 58, ey + 6);
        x.bezierCurveTo(ex - 60, ey - 18, ex - 20, ey - 28, ex + 4, ey - 18);
        x.bezierCurveTo(ex + 24, ey - 30, ex + 60, ey - 16, ex + 58, ey + 8);
        x.bezierCurveTo(ex + 56, ey + 34, ex - 56, ey + 36, ex - 58, ey + 6);
        x.closePath();
      }; // kidney-shaped, its notch on top
      x.fillStyle = (() => {
        const g = x.createRadialGradient(ex - 8, ey + 4, 4, ex, ey + 6, 62);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.55, '#f0f6e2');
        g.addColorStop(1, '#b8c8a4');
        return g;
      })();
      bean();
      x.fill();
      x.save();
      bean();
      x.clip();
      {
        const g = x.createRadialGradient(ex - 6, ey + 8, 2, ex - 6, ey + 8, 34);
        g.addColorStop(0, 'rgba(255,255,255,0.9)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = g;
        x.fillRect(ex - 60, ey - 40, 120, 80);
      }
      x.fillStyle = 'rgba(120,140,100,0.22)';
      x.filter = 'blur(4px)';
      x.beginPath();
      x.ellipse(ex + 4, ey + 30, 56, 10, 0, 0, TAU);
      x.fill();
      x.filter = 'none';
      x.restore(); // the light hottest in its middle, its underside in its own shade
      x.fillStyle = lin(x, 0, ey - 46, 0, ey - 2, [
        [0, '#1a1410'],
        [1, '#2a221c']
      ]);
      x.beginPath();
      x.moveTo(ex - 64, ey - 16);
      x.bezierCurveTo(ex - 50, ey - 46, ex + 50, ey - 48, ex + 64, ey - 18);
      x.bezierCurveTo(ex + 40, ey - 24, ex - 40, ey - 23, ex - 64, ey - 16);
      x.closePath();
      x.fill(); // the lid, drawn up off the organ to a thin crescent
      x.strokeStyle = 'rgba(255,240,220,0.25)';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(ex - 50, ey - 30);
      x.bezierCurveTo(ex - 30, ey - 40, ex + 10, ey - 42, ex + 30, ey - 38);
      x.stroke();
      x.fillStyle = 'rgba(40,50,30,0.25)';
      x.beginPath();
      x.moveTo(ex - 56, ey - 14);
      x.bezierCurveTo(ex - 30, ey - 22, ex + 30, ey - 22, ex + 56, ey - 15);
      x.bezierCurveTo(ex + 30, ey - 8, ex - 30, ey - 8, ex - 56, ey - 14);
      x.fill();
    }
    // the housing: a shell's lumpy body, in growth lines that follow its own outline
    const B = [
      [X0 + 10, Y0 + 30],
      [X0 + 60, Y0 + 4],
      [X0 + 140, Y0 - 4],
      [X0 + 220, Y0 + 6],
      [X0 + BW - 4, Y0 + 40],
      [X0 + BW + 4, Y0 + 100],
      [X0 + BW - 24, Y0 + BH - 4],
      [X0 + 150, Y0 + BH + 8],
      [X0 + 60, Y0 + BH],
      [X0 - 4, Y0 + BH - 30],
      [X0 - 6, Y0 + 80]
    ];
    const body = () => smoothPath(x, B);
    x.save();
    x.filter = 'blur(10px)';
    x.fillStyle = 'rgba(0,0,0,0.35)';
    x.translate(4, 12);
    body();
    x.fill();
    x.restore();
    x.fillStyle = lin(x, 0, Y0, 0, Y0 + BH, [
      [0, '#4a4238'],
      [0.45, '#262018'],
      [1, '#0c0a08']
    ]);
    body();
    x.fill();
    mottle(x, body, ['rgba(180,160,140,0.1)', 'rgba(0,0,0,0.25)'], 120, 3, 14);
    x.save();
    body();
    x.clip();
    for (let k = 1; k < 7; k++) {
      const sc = 1 - k * 0.11;
      x.strokeStyle = `rgba(${k % 2 ? '200,180,150' : '0,0,0'},${k % 2 ? 0.1 : 0.22})`;
      x.lineWidth = 2 + (k % 3);
      x.save();
      x.translate(bcx, bcy + 34);
      x.scale(sc, sc * (1 + (lr() - 0.5) * 0.06));
      x.translate(-bcx, -bcy - 34);
      body();
      x.stroke();
      x.restore();
    }
    x.restore(); // its growth lines
    shade(x, body, Y0, Y0 + BH, 0.35, 0.6);
    // the lens: a thick lip of the shell round it, the glass deep inside
    const L1 = () =>
      smoothPath(x, [
        [bcx - 62, bcy - 6],
        [bcx - 46, bcy - 50],
        [bcx + 4, bcy - 64],
        [bcx + 52, bcy - 44],
        [bcx + 64, bcy + 4],
        [bcx + 46, bcy + 50],
        [bcx - 4, bcy + 62],
        [bcx - 50, bcy + 44]
      ]);
    x.fillStyle = lin(x, bcx - 60, bcy - 60, bcx + 60, bcy + 60, [
      [0, '#d8ccb0'],
      [0.5, '#8a7a5c'],
      [1, '#3a3020']
    ]);
    L1();
    x.fill();
    x.save();
    L1();
    x.clip();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU + lr() * 0.3;
      x.strokeStyle = 'rgba(40,30,18,0.35)';
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(bcx + Math.cos(a) * 48, bcy + Math.sin(a) * 48);
      x.lineTo(bcx + Math.cos(a) * 62, bcy + Math.sin(a) * 62);
      x.stroke();
    }
    x.restore(); // the lip's ridges, where it grew
    x.fillStyle = 'rgba(0,0,0,0.6)';
    x.beginPath();
    x.ellipse(bcx + 2, bcy + 3, 48, 46, 0.2, 0, TAU);
    x.fill();
    x.fillStyle = (() => {
      const g = x.createRadialGradient(bcx - 14, bcy - 16, 2, bcx, bcy, 46);
      g.addColorStop(0, '#3a4a46');
      g.addColorStop(0.45, '#142020');
      g.addColorStop(1, '#020404');
      return g;
    })();
    x.beginPath();
    x.ellipse(bcx, bcy, 44, 42, 0.2, 0, TAU);
    x.fill();
    x.strokeStyle = 'rgba(200,230,220,0.25)';
    x.lineWidth = 2;
    x.beginPath();
    x.ellipse(bcx, bcy, 30, 28, 0.2, 3.5, 4.6);
    x.stroke();
    gloss(x, bcx - 16, bcy - 20, 14, 7, -0.6, 0.55);
    return '#eef4dc';
  },
  // fins cut from an oarfish's crest: (9.26.0, owner: ruled pins in an even row on a slab cut square) a long blade of
  // crest membrane, deep muted crimson going clear toward its edge, rippled; its rays spring from the foot pocket and
  // fan along it, curving, each its own spacing, the longest running out past the edge as soft fine filaments that
  // trail and bend; the tip rounds off and frays
  oarcrest(x, W, H, t) {
    finPair(
      x,
      (x, L, r0, r1) => {
        const edge = (u, sg) =>
          sg * (r0 + (r1 - r0) * Math.min(1, u * 1.5)) * (1 - Math.pow(Math.max(0, u - 0.78) / 0.22, 2) * 0.75) +
          Math.sin(u * 11 + (sg > 0 ? 1 : 0)) * 6 +
          Math.sin(u * 29 + sg) * 2;
        const fin = () => {
          x.beginPath();
          x.moveTo(100, -r0);
          for (let k = 0; k <= 40; k++) {
            const u = k / 40;
            x.lineTo(100 + u * L, edge(u, -1));
          }
          for (let k = 40; k >= 0; k--) {
            const u = k / 40;
            x.lineTo(100 + u * L, edge(u, 1));
          }
          x.closePath();
        };
        x.fillStyle = lin(x, 100, 0, 100 + L, 0, [
          [0, 'rgba(116,28,28,0.95)'],
          [0.6, 'rgba(150,44,42,0.8)'],
          [1, 'rgba(190,84,76,0.42)']
        ]);
        fin();
        x.fill();
        x.save();
        fin();
        x.clip();
        x.fillStyle = lin(x, 0, -r1, 0, r1, [
          [0, 'rgba(255,220,200,0.22)'],
          [0.4, 'rgba(0,0,0,0)'],
          [1, 'rgba(0,0,0,0.35)']
        ]);
        x.fillRect(100, -r1 - 20, L + 40, r1 * 2 + 40);
        for (let k = 0; k < 5; k++) {
          const u0 = 0.1 + k * 0.18 + lr() * 0.05;
          x.fillStyle = 'rgba(0,0,0,0.12)';
          x.filter = 'blur(6px)';
          x.beginPath();
          x.ellipse(100 + u0 * L, 0, 26, r1, 0, 0, TAU);
          x.fill();
          x.filter = 'none';
        } // the ripples' troughs
        // the rays: from the root, fanning, curved, each its own
        let v = -0.95;
        while (v < 0.95) {
          const u1 = 0.55 + lr() * 0.45,
            bend = (lr() - 0.5) * 18,
            sx = 104,
            sy = v * r0 * 0.9;
          const ex = 100 + u1 * L,
            ey = edge(u1, Math.sign(v) || 1) * Math.abs(v) * 1.05;
          x.strokeStyle = `rgba(255,190,170,${(0.2 + lr() * 0.18).toFixed(2)})`;
          x.lineWidth = 1.4 + lr() * 1.2;
          x.beginPath();
          x.moveTo(sx, sy);
          x.quadraticCurveTo((sx + ex) / 2, (sy + ey) / 2 + bend, ex, ey);
          x.stroke();
          v += 0.13 + lr() * 0.12;
        }
        x.restore();
        // filaments: a few of the longest rays run on past the edge, soft and bending
        for (let k = 0; k < 9; k++) {
          const u = 0.15 + lr() * 0.7,
            sg = lr() < 0.65 ? -1 : 1,
            px = 100 + u * L,
            py = edge(u, sg),
            l = 16 + lr() * 34,
            sw = (lr() - 0.3) * 18;
          x.strokeStyle = 'rgba(255,190,170,0.38)';
          x.lineWidth = 1.1;
          x.beginPath();
          x.moveTo(px, py);
          x.quadraticCurveTo(px + sw * 0.3 + 6, py + sg * l * 0.6, px + sw + 10, py + sg * l);
          x.stroke();
        }
        // its edge: thin and lit where the light falls, fraying toward the tip
        x.strokeStyle = 'rgba(255,206,186,0.32)';
        x.lineWidth = 1.5;
        x.beginPath();
        for (let k = 0; k <= 40; k++) {
          const u = k / 40;
          k ? x.lineTo(100 + u * L, edge(u, -1)) : x.moveTo(100, edge(0, -1));
        }
        x.stroke();
      },
      { pocket: '#3a1a18', r1: 90 }
    );
    return '#e07060';
  },
  // the flipper-bones of something never named: (9.26.0, owner: a ruled grid of bones and round joints, straight wire)
  // long phalanges fanning from the foot pocket, each finger of four bones that taper and curve a little, knuckles each
  // their own size; a thin skin between them, scalloped where it pulls between the tips; silver wire wound round the
  // joints, a few turns each, never ruled across
  pinions(x, W, H, t) {
    finPair(
      x,
      (x, L, r0, r1) => {
        const fingers = [
          [-1.0, 1.0],
          [-0.52, 0.97],
          [-0.04, 1.03],
          [0.46, 0.95],
          [0.92, 0.9]
        ].map(([v, l]) => {
          const pts = [[100, v * r0 * 0.7]];
          let px = 100,
            py = v * r0 * 0.7;
          const ang = Math.atan2(v * (r1 - r0 * 0.7), L),
            seg = [0.3, 0.27, 0.24, 0.19];
          let a = ang;
          for (const sg of seg) {
            a += (lr() - 0.5) * 0.06 + v * 0.015;
            px += Math.cos(a) * L * sg * l;
            py += Math.sin(a) * L * sg * l;
            pts.push([px, py]);
          }
          return pts;
        });
        // the skin between them, its free edge scalloped between the tips
        x.beginPath();
        x.moveTo(100, -r0 * 0.75);
        fingers.forEach((f, i) => {
          const [tx, ty] = f[4];
          if (i === 0) x.lineTo(tx, ty);
          else {
            const [px2, py2] = fingers[i - 1][4];
            x.quadraticCurveTo((px2 + tx) / 2 - 40, (py2 + ty) / 2, tx, ty);
          }
        });
        x.lineTo(100, r0 * 0.75);
        x.closePath();
        x.fillStyle = 'rgba(126,114,92,0.32)';
        x.fill();
        x.save();
        x.clip();
        x.fillStyle = 'rgba(255,248,230,0.06)';
        for (let k = 0; k < 20; k++) {
          x.beginPath();
          x.ellipse(160 + lr() * L * 0.9, (lr() - 0.5) * r1 * 1.8, 30 + lr() * 40, 6 + lr() * 8, (lr() - 0.5) * 0.3, 0, TAU);
          x.fill();
        }
        x.restore();
        // the bones: each tapering from its root knuckle, lit along the top, a shade under
        fingers.forEach((f) => {
          for (let j = 0; j < 4; j++) {
            const [ax, ay] = f[j],
              [bx, by] = f[j + 1],
              w = 12 - j * 2.2 + lr() * 1.5;
            x.lineCap = 'round';
            x.strokeStyle = 'rgba(0,0,0,0.3)';
            x.lineWidth = w + 2;
            x.beginPath();
            x.moveTo(ax + 2, ay + 3);
            x.lineTo(bx + 2, by + 3);
            x.stroke();
            x.strokeStyle = lin(x, ax, ay - w, ax, ay + w, [
              [0, '#f4ead2'],
              [0.5, '#c8b890'],
              [1, '#6e624a']
            ]);
            x.lineWidth = w;
            x.beginPath();
            x.moveTo(ax, ay);
            x.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 - 3, bx, by);
            x.stroke();
            x.strokeStyle = lin(x, ax, ay - w, ax, ay + w, [
              [0, '#f4ead2'],
              [0.5, '#c8b890'],
              [1, '#6e624a']
            ]);
            x.lineWidth = w * 0.7;
            x.beginPath();
            x.moveTo(ax * 0.4 + bx * 0.6, ay * 0.4 + by * 0.6);
            x.lineTo(bx, by);
            x.stroke();
            const kr = w * 0.62 + lr() * 1.5;
            x.fillStyle = lin(x, bx - kr, by - kr, bx + kr, by + kr, [
              [0, '#f8f0dc'],
              [1, '#7a6c50']
            ]);
            x.beginPath();
            x.ellipse(bx, by, kr * 1.15, kr * 0.9, Math.atan2(by - ay, bx - ax), 0, TAU);
            x.fill(); // the knuckle, swelling
            if (j < 3) {
              x.strokeStyle = 'rgba(220,226,230,0.8)';
              x.lineWidth = 1.2;
              for (let k = 0; k < 3; k++) {
                x.beginPath();
                x.ellipse(bx - 4 + k * 3.5, by, 2, kr * 1.05, 0.2, 0, TAU);
                x.stroke();
              }
            }
          }
        }); // silver wire, three turns round the joint
      },
      { pocket: '#4a4234' }
    );
    return '#e8e0d0';
  },
  // clear as glass, cut from a deep squid's fins: nearly invisible, only their edges and a faint sheen of colour show
  glasswing(x, W, H, t) {
    finPair(
      x,
      (x, L, r0, r1) => {
        const fin = () => {
          x.beginPath();
          x.moveTo(100, -r0);
          x.bezierCurveTo(100 + L * 0.5, -r1, 100 + L, -r1, 100 + L + 20, 0);
          x.bezierCurveTo(100 + L, r1, 100 + L * 0.5, r1, 100, r0);
          x.closePath();
        };
        x.fillStyle = 'rgba(220,235,240,0.18)';
        fin();
        x.fill();
        x.save();
        fin();
        x.clip();
        const g = lin(x, 100, -r1, 100 + L, r1, [
          [0, 'rgba(200,170,220,0.12)'],
          [0.5, 'rgba(170,220,200,0.12)'],
          [1, 'rgba(230,210,170,0.12)']
        ]);
        x.fillStyle = g;
        x.fillRect(100, -r1, L + 40, r1 * 2);
        x.restore();
        x.save();
        fin();
        x.strokeStyle = 'rgba(255,255,255,0.75)';
        x.lineWidth = 2;
        x.stroke();
        x.restore();
        gloss(x, 100 + L * 0.4, -r1 * 0.5, L * 0.25, 8, -0.05, 0.5);
      },
      { pocket: '#9aa4a8' }
    );
    return '#e0ecf0';
  },
  // a seahorse father's pouch the size of a sack: (9.26.0, owner: rings drawn as ellipses, knobs in even rows, the slit
  // a perfect ellipse) the body in bony rings as a seahorse's trunk is, each ring a raised ridge lit on its near edge
  // and shading the next, knobs where the ridges cross the long keels, each its own size; the belly soft and pale where
  // it swells; the slit a pursed opening with lips; the tail curling round into the handle, ringed the same way
  broodpouch(x, W, H, t) {
    lsd = 109;
    const cx = 450,
      cy = 220;
    const P = [
      [-226, -58],
      [-196, -118],
      [-120, -142],
      [-20, -146],
      [90, -134],
      [176, -104],
      [232, -50],
      [248, 14],
      [224, 78],
      [150, 120],
      [40, 134],
      [-80, 132],
      [-176, 104],
      [-236, 44],
      [-248, -10]
    ].map(([a, b2]) => [cx + a, cy + b2]);
    const pouch = () => smoothPath(x, P);
    x.save();
    x.filter = 'blur(12px)';
    x.fillStyle = 'rgba(10,8,4,0.32)';
    x.beginPath();
    x.ellipse(cx, cy + 140, 230, 18, 0, 0, TAU);
    x.fill();
    x.restore();
    // the tail: a curl of ringed segments, tapering, its own little ridges
    const tp = (u) => {
      const a = -0.6 - u * 4.4,
        r = 96 * (1 - u * 0.6);
      return [cx + 300 + Math.cos(a) * r - (1 - u) * 60, cy - 30 + Math.sin(a) * r * 0.9 + u * 10];
    };
    for (let i = 0; i < 30; i++) {
      const u = i / 30,
        [px, py] = tp(u),
        [qx, qy] = tp(u + 1 / 30),
        w = 34 * (1 - u * 0.7);
      x.lineCap = 'round';
      x.strokeStyle = lin(x, px, py - w, px, py + w, [
        [0, '#b8965c'],
        [0.5, '#7a5a30'],
        [1, '#3a2810']
      ]);
      x.lineWidth = w;
      x.beginPath();
      x.moveTo(px, py);
      x.lineTo(qx, qy);
      x.stroke();
      if (i % 2 === 0) {
        const nx = -(qy - py),
          ny = qx - px,
          nl = Math.hypot(nx, ny) || 1;
        x.strokeStyle = 'rgba(40,26,10,0.45)';
        x.lineWidth = 1.6;
        x.beginPath();
        x.moveTo(px + (nx / nl) * w * 0.45, py + (ny / nl) * w * 0.45);
        x.lineTo(px - (nx / nl) * w * 0.45, py - (ny / nl) * w * 0.45);
        x.stroke();
      }
    }
    {
      const [px, py] = tp(1);
      x.fillStyle = '#6a4a22';
      x.beginPath();
      x.ellipse(px, py, 7, 6, 0, 0, TAU);
      x.fill();
    }
    x.fillStyle = lin(x, 0, cy - 150, 0, cy + 140, [
      [0, '#7c6238'],
      [0.42, '#b09060'],
      [0.74, '#dcc49a'],
      [1, '#e8d6b0']
    ]);
    pouch();
    x.fill();
    x.save();
    pouch();
    x.clip();
    mottle(x, pouch, ['rgba(80,60,30,0.16)', 'rgba(255,240,210,0.12)'], 160, 3, 16);
    // the rings: each a ridge across the body, bowed with it, lit on one side, shading the next
    const ring = (k) => {
      const u = k / 7,
        bx = cx - 200 + u * 410,
        bow = 26 - Math.abs(u - 0.5) * 30,
        lean = 0.12 + (u - 0.5) * 0.2;
      return (j) => [bx + Math.sin(j * Math.PI) * bow + (j - 0.5) * 300 * lean, cy - 160 + j * 300];
    };
    for (let k = 0; k < 8; k++) {
      const R = ring(k),
        pts = [];
      for (let j = 0; j <= 16; j++) {
        const v = j / 16;
        const [px, py] = R(v);
        pts.push([px + Math.sin(v * 13 + k) * 1.5, py]);
      }
      const go = (dx) => {
        x.beginPath();
        pts.forEach(([px, py], i) => (i ? x.lineTo(px + dx, py) : x.moveTo(px + dx, py)));
      };
      x.filter = 'blur(6px)';
      go(14);
      x.strokeStyle = 'rgba(40,26,10,0.3)';
      x.lineWidth = 22;
      x.stroke();
      go(-8);
      x.strokeStyle = 'rgba(255,240,206,0.16)';
      x.lineWidth = 12;
      x.stroke();
      x.filter = 'none'; // the ridge's shaded far side and lit near side
      go(0);
      x.strokeStyle = 'rgba(70,50,22,0.45)';
      x.lineWidth = 3;
      x.stroke();
      go(-2.5);
      x.strokeStyle = 'rgba(255,240,206,0.34)';
      x.lineWidth = 2;
      x.stroke();
    }
    // the keels along the body, and the knobs where they cross the rings, each its own size, fewer on the soft belly
    for (const kv of [0.12, 0.3, 0.5]) {
      for (let k = 0; k < 8; k++) {
        if (lr() < 0.15) continue;
        const [kx, ky] = ring(k)(kv + (lr() - 0.5) * 0.03),
          r = (kv < 0.2 ? 8 : 6) * (0.7 + lr() * 0.5);
        x.fillStyle = 'rgba(30,20,8,0.4)';
        x.beginPath();
        x.ellipse(kx + 3, ky + 3, r * 1.1, r * 0.9, 0.3, 0, TAU);
        x.fill();
        x.fillStyle = lin(x, kx - r, ky - r, kx + r, ky + r, [
          [0, '#f2e0b4'],
          [0.5, '#b8945c'],
          [1, '#5a4020']
        ]);
        x.beginPath();
        x.ellipse(kx, ky, r * (0.9 + lr() * 0.3), r * (0.75 + lr() * 0.25), lr() * 2, 0, TAU);
        x.fill();
      }
    }
    {
      const g = x.createRadialGradient(cx - 30, cy + 70, 10, cx - 30, cy + 70, 200);
      g.addColorStop(0, 'rgba(248,236,212,0.4)');
      g.addColorStop(1, 'rgba(248,236,212,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 1000, 400);
    } // the soft belly where it swells
    x.fillStyle = lin(x, 0, cy - 150, 0, cy + 140, [
      [0, 'rgba(255,248,230,0.18)'],
      [0.35, 'rgba(255,248,230,0)'],
      [0.75, 'rgba(0,0,0,0)'],
      [1, 'rgba(30,20,8,0.4)']
    ]);
    x.fillRect(0, 0, 1000, 400);
    pouch();
    x.strokeStyle = 'rgba(40,26,10,0.45)';
    x.lineWidth = 6;
    x.filter = 'blur(2px)';
    x.stroke();
    x.filter = 'none';
    x.restore();
    // the slit: pursed, its lips swelling either side, dark inside, the upper lip throwing its shadow in
    const sx = cx + 20,
      sy = cy - 116;
    x.fillStyle = 'rgba(60,40,16,0.35)';
    x.beginPath();
    x.moveTo(sx - 120, sy + 2);
    x.bezierCurveTo(sx - 60, sy - 22, sx + 60, sy - 24, sx + 116, sy - 4);
    x.bezierCurveTo(sx + 60, sy + 22, sx - 60, sy + 24, sx - 120, sy + 2);
    x.closePath();
    x.fill(); // the lips' swell
    x.fillStyle = '#20140a';
    x.beginPath();
    x.moveTo(sx - 104, sy + 2);
    x.bezierCurveTo(sx - 50, sy - 9, sx + 50, sy - 10, sx + 100, sy - 3);
    x.bezierCurveTo(sx + 50, sy + 6, sx - 50, sy + 8, sx - 104, sy + 2);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgba(255,240,210,0.45)';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(sx - 96, sy + 6);
    x.bezierCurveTo(sx - 40, sy + 11, sx + 40, sy + 9, sx + 92, sy + 2);
    x.stroke(); // the lower lip catching the light
    for (const k of [-70, -28, 18, 62]) {
      x.strokeStyle = 'rgba(60,40,16,0.4)';
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(sx + k, sy - 6);
      x.quadraticCurveTo(sx + k + 4, sy - 14, sx + k + 2, sy - 20);
      x.stroke();
    } // its puckers
    return '#e8c890';
  },
  // what it came out of is better not asked: (9.26.0, owner: the old one was a flat triangle stuck on an ellipse, ruled
  // stripes and polka dots) a real stomach's shape, from anatomical plates of a shark's and a pig's stomach: the J of
  // it lying on its side, the fundus bulging up at the left, the greater curve round the bottom, the lesser curve
  // hollow on top, the gullet rising out of it in one skin and tied off with sinew under a ruff of gathers, the far
  // (pyloric) end cut and sewn shut. Its wall is grey-red, wet, cured darker in patches; vessels run out from both
  // curves and fork across it; a little fat still clings along the bottom; a carved bone toggle on the cord.
  stomach(x, W, H, t) {
    lsd = 113;
    const cx = 470,
      cy = 220;
    const P = [
      [-232, -118],
      [-206, -150],
      [-168, -150],
      [-150, -118],
      [-128, -88],
      [-70, -96],
      [0, -102],
      [62, -86],
      [110, -58],
      [150, -46],
      [196, -54],
      [236, -44],
      [262, -12],
      [262, 24],
      [236, 50],
      [188, 72],
      [120, 104],
      [30, 128],
      [-70, 128],
      [-170, 98],
      [-238, 40],
      [-262, -22],
      [-262, -76]
    ].map(([a, b]) => [cx + a, cy + b]);
    const sack = () => smoothPath(x, P);
    // its shadow on the ground, soft, under the greater curve
    x.save();
    x.filter = 'blur(14px)';
    x.fillStyle = 'rgba(10,6,6,0.35)';
    x.beginPath();
    x.ellipse(cx - 10, cy + 136, 250, 20, 0.02, 0, TAU);
    x.fill();
    x.restore();
    x.fillStyle = lin(x, cx - 200, cy - 150, cx + 60, cy + 140, [
      [0, '#8e5a56'],
      [0.4, '#6a3a38'],
      [0.8, '#3a1c1c'],
      [1, '#1e0c0c']
    ]);
    sack();
    x.fill();
    x.save();
    sack();
    x.clip();
    // the light from the upper left, broad and soft, the form turning down into shade along the bottom
    {
      const g = x.createRadialGradient(cx - 90, cy - 70, 10, cx - 60, cy - 30, 260);
      g.addColorStop(0, 'rgba(230,170,160,0.32)');
      g.addColorStop(0.5, 'rgba(200,130,120,0.1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 1000, 400);
    }
    x.fillStyle = lin(x, 0, cy + 30, 0, cy + 135, [
      [0, 'rgba(0,0,0,0)'],
      [1, 'rgba(8,2,2,0.55)']
    ]);
    x.fillRect(0, 0, 1000, 400);
    // cured patches, darker and browner, uneven
    mottle(x, sack, ['rgba(40,16,12,0.16)', 'rgba(120,70,60,0.12)', 'rgba(20,8,8,0.12)'], 70, 8, 44);
    // the muscle's fibres under the skin: long, faint, following the body round from the gullet
    x.filter = 'blur(2px)';
    for (let k = 0; k < 16; k++) {
      const v = (k / 15) * 2 - 1,
        ex = cx + 120 + v * 140,
        ey = cy + 110 - Math.abs(v) * 60 + v * 20;
      x.strokeStyle = `rgba(${lr() < 0.5 ? '20,6,6' : '210,150,140'},${(0.03 + lr() * 0.03).toFixed(3)})`;
      x.lineWidth = 3 + lr() * 5;
      x.beginPath();
      x.moveTo(cx - 186 + (lr() - 0.5) * 20, cy - 120);
      x.bezierCurveTo(cx - 200 + v * 40, cy + 10 + v * 30, ex - 160, ey + 30, ex, ey);
      x.stroke();
    }
    x.filter = 'none';
    // vessels: out from the lesser curve (top) and the greater curve (bottom), forking across the wall
    x.save();
    x.globalAlpha = 0.55;
    x.filter = 'blur(0.8px)';
    for (const [px, py, a] of [
      [cx - 110, cy - 88, 1.3],
      [cx - 40, cy - 98, 1.5],
      [cx + 40, cy - 90, 1.75],
      [cx + 110, cy - 58, 1.9],
      [cx + 180, cy - 50, 2.0]
    ])
      vessel(x, px, py, a + (lr() - 0.5) * 0.3, 70 + lr() * 50, 5 + lr() * 2, 2);
    for (const [px, py, a] of [
      [cx - 200, cy + 80, -1.2],
      [cx - 110, cy + 122, -1.45],
      [cx - 10, cy + 128, -1.6],
      [cx + 90, cy + 110, -1.8],
      [cx + 170, cy + 78, -2.1]
    ])
      vessel(x, px, py, a + (lr() - 0.5) * 0.3, 60 + lr() * 50, 5 + lr() * 2, 2);
    // the vessels' trunks along the curves themselves
    x.lineCap = 'round';
    x.strokeStyle = 'rgba(60,10,14,0.5)';
    x.lineWidth = 6;
    x.beginPath();
    x.moveTo(cx - 150, cy - 96);
    x.bezierCurveTo(cx - 60, cy - 102, cx + 60, cy - 86, cx + 200, cy - 48);
    x.stroke();
    x.beginPath();
    x.moveTo(cx - 236, cy + 44);
    x.bezierCurveTo(cx - 150, cy + 112, cx + 40, cy + 132, cx + 200, cy + 70);
    x.stroke();
    x.filter = 'none';
    x.restore();
    // fat still clinging along the bottom: a few soft pale lobes in a cluster, never a row
    x.filter = 'blur(3px)';
    for (let i = 0; i < 7; i++) {
      const u = 0.2 + lr() * 0.45,
        px = cx - 230 + u * 430,
        py = cy + 88 + Math.sin(u * Math.PI) * 26 + lr() * 8,
        r = 8 + lr() * 10;
      x.fillStyle = `rgba(214,180,130,${(0.12 + lr() * 0.12).toFixed(2)})`;
      x.beginPath();
      x.ellipse(px, py, r * 1.6, r * 0.7, (lr() - 0.5) * 0.5, 0, TAU);
      x.fill();
    }
    x.filter = 'none';
    // wet: highlights broken along the form, never one gloss blob
    x.lineCap = 'round';
    for (const [px, py, l, bend, a, wd] of [
      [cx - 150, cy - 64, 90, -10, 0.35, 9],
      [cx - 30, cy - 76, 130, -6, 0.3, 7],
      [cx + 104, cy - 44, 70, 8, 0.22, 6],
      [cx + 222, cy - 22, 30, 10, 0.25, 5],
      [cx - 226, cy - 40, 40, 14, 0.2, 6]
    ]) {
      x.filter = 'blur(3px)';
      x.strokeStyle = `rgba(255,226,220,${a})`;
      x.lineWidth = wd;
      x.beginPath();
      x.moveTo(px - l / 2, py + bend * 0.3);
      x.quadraticCurveTo(px, py - Math.abs(bend), px + l / 2, py + bend);
      x.stroke();
      x.filter = 'none';
      x.strokeStyle = `rgba(255,244,240,${a * 1.3})`;
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(px - l * 0.25, py - Math.abs(bend) * 0.5 + 1);
      x.quadraticCurveTo(px, py - Math.abs(bend) * 0.9, px + l * 0.2, py - Math.abs(bend) * 0.4);
      x.stroke();
    }
    // reflected light along the underside, and the wall turning away at its edge
    sack();
    x.strokeStyle = 'rgba(160,90,80,0.25)';
    x.lineWidth = 10;
    x.filter = 'blur(4px)';
    x.save();
    x.translate(0, -4);
    x.stroke();
    x.restore();
    x.filter = 'none';
    sack();
    x.strokeStyle = 'rgba(10,2,2,0.45)';
    x.lineWidth = 6;
    x.filter = 'blur(2px)';
    x.stroke();
    x.filter = 'none';
    x.restore();
    // the far end, cut and sewn shut: a puckered seam with pale sinew stitches, each its own length and slant
    x.lineCap = 'round';
    x.strokeStyle = 'rgba(20,6,6,0.6)';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(cx + 242, cy - 26);
    x.bezierCurveTo(cx + 256, cy - 6, cx + 254, cy + 16, cx + 238, cy + 40);
    x.stroke();
    for (let k = 0; k < 7; k++) {
      const u = k / 6,
        sx = cx + 244 + Math.sin(u * Math.PI) * 10,
        sy = cy - 20 + u * 56,
        l = 5 + lr() * 4,
        a = 0.2 + (lr() - 0.5) * 0.5;
      x.strokeStyle = 'rgba(0,0,0,0.35)';
      x.lineWidth = 3.5;
      x.beginPath();
      x.moveTo(sx - Math.cos(a) * l + 1, sy - Math.sin(a) * l + 2);
      x.lineTo(sx + Math.cos(a) * l + 1, sy + Math.sin(a) * l + 2);
      x.stroke();
      x.strokeStyle = lin(x, sx - l, sy, sx + l, sy, [
        [0, '#a89a7a'],
        [0.5, '#e8dcc0'],
        [1, '#8a7c5e']
      ]);
      x.lineWidth = 2.6;
      x.beginPath();
      x.moveTo(sx - Math.cos(a) * l, sy - Math.sin(a) * l);
      x.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l);
      x.stroke();
    }
    // the gullet's ruff: the skin gathered above the tie, in folds that open out like a sack's mouth
    const nx = cx - 186,
      ny = cy - 150;
    for (let k = 0; k < 9; k++) {
      const u = k / 8,
        a = -2.6 + u * 1.9,
        l = 18 + lr() * 14,
        px = nx + Math.cos(a) * 6,
        py = ny - 4 + Math.sin(a) * 4;
      x.fillStyle = lin(x, px, py, px + Math.cos(a) * l, py + Math.sin(a) * l, [
        [0, '#4a2424'],
        [1, k % 2 ? '#8a5a54' : '#6a3c38']
      ]);
      x.beginPath();
      x.moveTo(px - 7, py + 2);
      x.quadraticCurveTo(px + Math.cos(a) * l * 0.6 - 6, py + Math.sin(a) * l * 0.6, px + Math.cos(a) * l, py + Math.sin(a) * l);
      x.quadraticCurveTo(px + Math.cos(a) * l * 0.6 + 6, py + Math.sin(a) * l * 0.6, px + 7, py + 2);
      x.closePath();
      x.fill();
    }
    // the creases running down from the tie into the gullet
    for (let k = 0; k < 6; k++) {
      const ox = -16 + k * 6.5 + (lr() - 0.5) * 3;
      x.strokeStyle = 'rgba(20,6,6,0.45)';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(nx + ox * 0.6, ny + 6);
      x.quadraticCurveTo(nx + ox * 1.3, ny + 22, nx + ox * 2.2 + 6, ny + 40 + lr() * 10);
      x.stroke();
    }
    // the tie: sinew wound round three times, each turn its own, the cord's twist showing
    for (let k = 0; k < 3; k++) {
      const yy = ny + 4 + k * 6;
      x.strokeStyle = 'rgba(0,0,0,0.4)';
      x.lineWidth = 6;
      x.beginPath();
      x.moveTo(nx - 22, yy + 2);
      x.quadraticCurveTo(nx, yy + 7, nx + 22, yy + 1);
      x.stroke();
      x.strokeStyle = lin(x, 0, yy - 3, 0, yy + 3, [
        [0, '#ece2c8'],
        [1, '#8a7a58']
      ]);
      x.lineWidth = 4.5;
      x.beginPath();
      x.moveTo(nx - 22, yy);
      x.quadraticCurveTo(nx, yy + 5, nx + 22, yy - 1);
      x.stroke();
    }
    // the knot, and the cord's two tails: one short and frayed, one long, round to the toggle
    x.fillStyle = lin(x, nx + 16, ny, nx + 30, ny + 16, [
      [0, '#ece2c8'],
      [1, '#7a6c4e']
    ]);
    x.beginPath();
    x.ellipse(nx + 22, ny + 10, 8, 6, 0.6, 0, TAU);
    x.fill();
    x.strokeStyle = '#cfc2a2';
    x.lineWidth = 3.5;
    x.beginPath();
    x.moveTo(nx + 26, ny + 12);
    x.bezierCurveTo(nx + 40, ny + 20, nx + 38, ny + 32, nx + 46, ny + 38);
    x.stroke();
    x.strokeStyle = 'rgba(220,206,170,0.7)';
    x.lineWidth = 1;
    for (let k = 0; k < 4; k++) {
      x.beginPath();
      x.moveTo(nx + 46, ny + 38);
      x.lineTo(nx + 46 + (k - 1.5) * 3, ny + 46 + lr() * 4);
      x.stroke();
    }
    const tx = nx - 70,
      ty = ny + 104;
    x.strokeStyle = 'rgba(0,0,0,0.3)';
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(nx - 20, ny + 12);
    x.bezierCurveTo(nx - 60, ny + 30, nx - 84, ny + 60, tx + 2, ty - 6);
    x.stroke();
    x.strokeStyle = lin(x, nx, ny, tx, ty, [
      [0, '#ddd0b0'],
      [1, '#9a8a66']
    ]);
    x.lineWidth = 3.5;
    x.beginPath();
    x.moveTo(nx - 20, ny + 10);
    x.bezierCurveTo(nx - 60, ny + 28, nx - 86, ny + 58, tx, ty - 8);
    x.stroke();
    for (let k = 0; k < 9; k++) {
      const u = k / 9,
        px = nx - 20 + (tx - nx + 20) * u - Math.sin(u * Math.PI) * 26,
        py = ny + 10 + (ty - ny - 18) * u;
      x.strokeStyle = 'rgba(90,74,50,0.5)';
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(px - 2, py - 1);
      x.lineTo(px + 2, py + 2);
      x.stroke();
    } // its twist
    // the toggle: a short peg of carved bone, thicker in the middle, its ends worn round and yellowed, a groove for the cord
    x.save();
    x.translate(tx, ty);
    x.rotate(0.35);
    x.fillStyle = 'rgba(0,0,0,0.3)';
    x.filter = 'blur(3px)';
    x.beginPath();
    x.ellipse(3, 6, 30, 7, 0, 0, TAU);
    x.fill();
    x.filter = 'none';
    x.fillStyle = lin(x, 0, -8, 0, 9, [
      [0, '#f2ead2'],
      [0.45, '#d4c49c'],
      [1, '#6e5e40']
    ]);
    x.beginPath();
    x.moveTo(-30, -2);
    x.bezierCurveTo(-28, -8, -10, -10, 2, -9);
    x.bezierCurveTo(16, -9, 28, -7, 31, -1);
    x.bezierCurveTo(32, 5, 20, 8, 2, 8);
    x.bezierCurveTo(-12, 9, -29, 6, -30, -2);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgba(150,120,60,0.35)';
    x.beginPath();
    x.ellipse(-24, 0, 6, 6, 0, 0, TAU);
    x.fill();
    x.beginPath();
    x.ellipse(25, 0, 6, 5, 0, 0, TAU);
    x.fill(); // the ends gone yellow with handling
    x.strokeStyle = 'rgba(70,56,34,0.7)';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(-3, -8);
    x.quadraticCurveTo(-1, 0, -3, 8);
    x.moveTo(5, -8);
    x.quadraticCurveTo(7, 0, 5, 8);
    x.stroke(); // the cord's groove
    x.strokeStyle = 'rgba(255,250,236,0.55)';
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(-22, -6);
    x.quadraticCurveTo(-8, -9, 16, -7);
    x.stroke();
    x.strokeStyle = '#cfc2a2';
    x.lineWidth = 3.5;
    x.beginPath();
    x.moveTo(-4, -9);
    x.quadraticCurveTo(1, -12, 6, -9);
    x.stroke(); // the cord over it
    x.restore();
    return '#c08080';
  },
  // (5.16.5) dark, supple and very old: a soft pouch of eel skin with a fold-over flap. The hide is mottled olive-black with
  // the eel's pale lateral line running its length, sewn with bone thread, shut by a cord round a carved bone toggle
  eelpurse(x, W, H, t) {
    lsd = 127;
    const cx = 470,
      cy = 220;
    const body = () => {
      x.beginPath();
      x.moveTo(cx - 250, cy - 78);
      x.bezierCurveTo(cx - 120, cy - 92, cx + 120, cy - 92, cx + 250, cy - 78);
      x.bezierCurveTo(cx + 282, cy - 20, cx + 270, cy + 60, cx + 220, cy + 92);
      x.bezierCurveTo(cx + 100, cy + 118, cx - 100, cy + 118, cx - 220, cy + 92);
      x.bezierCurveTo(cx - 270, cy + 60, cx - 282, cy - 20, cx - 250, cy - 78);
      x.closePath();
    };
    const flap = () => {
      x.beginPath();
      x.moveTo(cx - 262, cy - 80);
      x.bezierCurveTo(cx - 120, cy - 100, cx + 120, cy - 100, cx + 262, cy - 80);
      x.bezierCurveTo(cx + 250, cy - 36, cx + 120, cy - 4, cx + 22, cy + 18);
      x.quadraticCurveTo(cx, cy + 26, cx - 22, cy + 18);
      x.bezierCurveTo(cx - 120, cy - 4, cx - 250, cy - 36, cx - 262, cy - 80);
      x.closePath();
    };
    const hide = (path, top, bot, c0, c1, c2) => {
      x.fillStyle = lin(x, 0, top, 0, bot, [
        [0, c0],
        [0.55, c1],
        [1, c2]
      ]);
      path();
      x.fill();
      x.save();
      path();
      x.clip(); // the mottling: soft dark blotches and a few paler flecks, as eel skin has
      for (let i = 0; i < 160; i++) {
        const px = cx - 290 + lr() * 580,
          py = top + lr() * (bot - top),
          r = 4 + lr() * 14;
        x.fillStyle = `rgba(8,7,4,${(0.06 + lr() * 0.12).toFixed(2)})`;
        x.beginPath();
        x.ellipse(px, py, r * 1.6, r, 0.1, 0, TAU);
        x.fill();
      }
      for (let i = 0; i < 70; i++) {
        const px = cx - 290 + lr() * 580,
          py = top + lr() * (bot - top);
        x.fillStyle = `rgba(170,168,120,${(0.06 + lr() * 0.08).toFixed(2)})`;
        x.beginPath();
        x.ellipse(px, py, 2 + lr() * 4, 1.4 + lr() * 2, 0, 0, TAU);
        x.fill();
      }
      x.restore();
    };
    hide(body, cy - 92, cy + 118, '#4a4a34', '#2a281c', '#100e08');
    x.save();
    body();
    x.clip(); // the lateral line, wavering along the hide, and the pouch's soft creases
    x.strokeStyle = 'rgba(170,168,124,0.16)';
    x.lineWidth = 7;
    x.filter = 'blur(2px)';
    x.beginPath();
    x.moveTo(cx - 280, cy + 52);
    x.bezierCurveTo(cx - 120, cy + 40, cx + 60, cy + 64, cx + 280, cy + 46);
    x.stroke();
    x.filter = 'none';
    x.fillStyle = 'rgba(14,12,8,0.55)';
    for (let k = 1; k < 26; k++) {
      const u = k / 26,
        v = 1 - u,
        bz = (p0, p1, p2, p3) => v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3;
      x.beginPath();
      x.arc(bz(cx - 280, cx - 120, cx + 60, cx + 280), bz(cy + 52, cy + 40, cy + 64, cy + 46), 1.6, 0, TAU);
      x.fill();
    } // its pores
    for (const [x0, x1] of [
      [-170, -150],
      [130, 160],
      [-40, -30]
    ]) {
      x.strokeStyle = 'rgba(0,0,0,0.35)';
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(cx + x0, cy + 104);
      x.quadraticCurveTo(cx + (x0 + x1) / 2 + 8, cy + 70, cx + x1, cy + 30);
      x.stroke();
    }
    x.restore();
    shade(x, body, cy - 92, cy + 118, 0.3, 0.6);
    x.strokeStyle = 'rgba(214,204,170,0.55)';
    x.lineWidth = 2;
    x.setLineDash([6, 6]);
    x.beginPath();
    x.moveTo(cx - 232, cy - 40);
    x.bezierCurveTo(cx - 256, cy + 20, cx - 250, cy + 64, cx - 210, cy + 82);
    x.bezierCurveTo(cx - 100, cy + 104, cx + 100, cy + 104, cx + 210, cy + 82);
    x.bezierCurveTo(cx + 250, cy + 64, cx + 256, cy + 20, cx + 232, cy - 40);
    x.stroke();
    x.setLineDash([]); // bone thread
    // the flap's shadow on the body, then the flap
    x.save();
    body();
    x.clip();
    x.fillStyle = 'rgba(0,0,0,0.45)';
    x.filter = 'blur(6px)';
    x.translate(0, 10);
    flap();
    x.fill();
    x.filter = 'none';
    x.restore();
    hide(flap, cy - 100, cy + 26, '#56543c', '#34321f', '#1a180e');
    shade(x, flap, cy - 100, cy + 26, 0.35, 0.4, 12);
    gloss(x, cx - 90, cy - 70, 170, 12, -0.04, 0.32);
    x.strokeStyle = 'rgba(214,204,170,0.55)';
    x.lineWidth = 2;
    x.setLineDash([6, 6]);
    x.beginPath();
    x.moveTo(cx - 240, cy - 66);
    x.bezierCurveTo(cx - 220, cy - 34, cx - 110, cy - 10, cx - 24, cy + 8);
    x.moveTo(cx + 240, cy - 66);
    x.bezierCurveTo(cx + 220, cy - 34, cx + 110, cy - 10, cx + 24, cy + 8);
    x.stroke();
    x.setLineDash([]);
    // the cord: from the flap's point, twisted, round the toggle
    x.strokeStyle = '#2a2216';
    x.lineWidth = 6;
    x.beginPath();
    x.moveTo(cx, cy + 22);
    x.bezierCurveTo(cx - 6, cy + 40, cx + 8, cy + 50, cx, cy + 62);
    x.stroke();
    x.strokeStyle = 'rgba(160,140,100,0.5)';
    x.lineWidth = 1.5;
    for (let k = 0; k < 5; k++) {
      x.beginPath();
      x.moveTo(cx - 3, cy + 26 + k * 8);
      x.lineTo(cx + 3, cy + 31 + k * 8);
      x.stroke();
    }
    // the toggle: a short peg of carved bone, crosswise, worn yellow at the ends
    x.fillStyle = 'rgba(0,0,0,0.4)';
    x.beginPath();
    x.ellipse(cx + 4, cy + 72, 46, 8, 0, 0, TAU);
    x.fill();
    x.fillStyle = lin(x, 0, cy + 56, 0, cy + 74, [
      [0, '#ece2c4'],
      [0.5, '#c8b890'],
      [1, '#6a5c40']
    ]);
    x.beginPath();
    x.moveTo(cx - 40, cy + 60);
    x.quadraticCurveTo(cx, cy + 54, cx + 40, cy + 60);
    x.lineTo(cx + 44, cy + 66);
    x.quadraticCurveTo(cx, cy + 76, cx - 44, cy + 66);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgba(90,74,50,0.6)';
    x.lineWidth = 1.5;
    for (const d of [-24, -12, 12, 24]) {
      x.beginPath();
      x.moveTo(cx + d, cy + 58);
      x.lineTo(cx + d + 2, cy + 70);
      x.stroke();
    }
    return '#b4bc8c';
  }
});
function drawLegend(ctx, w, h, def) {
  const f = LEGEND_ART[def.id];
  if (!f) return false;
  fitted(ctx, w, h, (x, W, H) => {
    const glow = f(x, W, H, 0);
    sparks(x, W, H, glow, 23 + (hash(def.id) % 97));
  });
  return true;
}
