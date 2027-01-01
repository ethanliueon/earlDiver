// (9.25.0, the pass's step 7; PLAN_V9_MASTER part 6) The legendaries' finish, in every picture of them (catalog.js
// pictureOf calls tierFinish once a picture is painted, before it is kept):
//  - hieroglyphs cut into the item where a maker would cut them (a net's grip, a fin's foot pocket, a tank's shoulder, a
//    bag's flap, a suit's chest plate, a camera's housing, a helmet's brow), each placed by hand from the item's own
//    picture (LEG_MARKS): a groove, its upper-left wall in shade and its lower-right wall lit (the light is from the upper
//    left), grime in it, the item's own surface round it; lit faintly from inside in the legendary's sky blue
//    (owner: "the runes need to look part of the item, not just on top"; the alphabet is the game's own hieroglyphs);
//  - its sparks sky blue (9.8.0's rule; the old ones were in each item's own glow, gold or red) and clinging to the
//    item: thin slivers set on its own edges, read from its pixels, never scattered over a rectangle.
// Signs are chosen for what they mean for the thing (a net: the fish, the water; a tank: breath, life; a suit:
// protection, endurance; a camera, a lamp: the eye, the sun).
import { HG } from './hiero.js';
import { EXO_MARKS } from './exo_marks.js'; // (10.19.0) the exotics' one sign each
import { glint } from './scrolls.js';
import { HELMET_BY_ID } from './helmets.js'; // (9.27.0) a helmet's picture is asked for by its id alone

export const SKY = [150, 212, 240];
export const CORNFLOWER = [132, 160, 255]; // (9.27.0) the exotic's own blue (item_data.js RARITY)
// x, y: the sign's middle as a fraction of the picture; s: its height as a fraction of the picture's height; r: its turn
// (radians: the sign follows the part it is cut into, a grip's line, a blade's root); n: the sign's name (js/hiero.js)
export const LEG_MARKS = {
  gulper: [{ x: 0.345, y: 0.436, s: 0.048, r: -0.12, n: 'mouth' }],
  choirveil: [{ x: 0.425, y: 0.438, s: 0.048, r: -0.1, n: 'ear' }],
  lanternmesh: [{ x: 0.3, y: 0.392, s: 0.046, r: -0.08, n: 'sun' }],
  hagnet: [
    { x: 0.335, y: 0.402, s: 0.05, r: -0.06, n: 'djed' },
    { x: 0.385, y: 0.404, s: 0.048, r: -0.06, n: 'water' }
  ],
  stillwater: [{ x: 0.355, y: 0.378, s: 0.048, r: -0.05, n: 'nun' }],
  oldnet: [{ x: 0.35, y: 0.398, s: 0.046, r: -0.1, n: 'ankh' }],
  oarcrest: [
    { x: 0.5, y: 0.43, s: 0.1, r: 0.0, n: 'fish' },
    { x: 0.5, y: 0.56, s: 0.09, r: 0.02, n: 'water' }
  ],
  pinions: [
    { x: 0.245, y: 0.375, s: 0.058, r: 0, n: 'sail' },
    { x: 0.245, y: 0.535, s: 0.058, r: 0, n: 'sail' }
  ],
  glasswing: [
    { x: 0.22, y: 0.395, s: 0.055, r: 0, n: 'sail' },
    { x: 0.22, y: 0.555, s: 0.05, r: 0, n: 'water' }
  ],
  blacklung: [
    { x: 0.3, y: 0.505, s: 0.11, r: 0, n: 'ankh' },
    { x: 0.66, y: 0.505, s: 0.11, r: 0, n: 'djed' }
  ],
  whalefall: [
    { x: 0.47, y: 0.415, s: 0.06, r: 0, n: 'ka' },
    { x: 0.47, y: 0.56, s: 0.06, r: 0, n: 'ankh' }
  ],
  ventheart: [{ x: 0.33, y: 0.5, s: 0.1, r: 0.05, n: 'sun' }],
  broodpouch: [{ x: 0.47, y: 0.48, s: 0.1, r: 0, n: 'ankh' }],
  stomach: [{ x: 0.6, y: 0.52, s: 0.1, r: 0.05, n: 'mouth' }],
  eelpurse: [
    { x: 0.4, y: 0.52, s: 0.075, r: 0, n: 'shen' },
    { x: 0.62, y: 0.52, s: 0.075, r: 0, n: 'fish' }
  ],
  oldskin: [{ x: 0.3, y: 0.48, s: 0.1, r: 0, n: 'djed' }],
  abyssalhide: [{ x: 0.3, y: 0.47, s: 0.1, r: 0, n: 'sa' }],
  hagmantle: [{ x: 0.3, y: 0.44, s: 0.1, r: 0, n: 'shen' }],
  barreleye: [{ x: 0.38, y: 0.53, s: 0.1, r: 0, n: 'wedjat' }],
  flashlightfish: [{ x: 0.465, y: 0.53, s: 0.08, r: 0, n: 'sun' }],
  h_angel: [
    { x: 0.42, y: 0.63, s: 0.09, r: 0, n: 'ankh' },
    { x: 0.53, y: 0.64, s: 0.09, r: 0, n: 'shen' }
  ],
  h_abyss: [{ x: 0.41, y: 0.66, s: 0.09, r: 0, n: 'wedjat' }],
  h_june: [{ x: 0.47, y: 0.66, s: 0.085, r: 0, n: 'sun' }]
};

let LIT = SKY;
const sky = (a) => `rgba(${LIT[0]},${LIT[1]},${LIT[2]},${a})`;

// one sign cut into what is under it (9.26.0, owner: "make heiroglyphs fainter, a faint blue glow"): the item's own
// surface sunk a shade (a thin dark wash, so a brass grip's groove is darker brass, a black tank's darker black), its
// lower-right lip a hair lighter, and at its floor a faint sky-blue light that is what the eye finds first. Never black
// or white paint on top (9.25.0's black grooves read as stamps). Drawn only where the item is, never on its background.
function signLayer(W, H, m, fs, dx, dy, col, blur) {
  const L = document.createElement('canvas');
  L.width = W;
  L.height = H;
  const x = L.getContext('2d');
  if (blur) x.filter = `blur(${blur}px)`;
  x.save();
  x.translate(m.x * W + dx, m.y * H + dy);
  x.rotate(m.r || 0);
  x.font = `${fs}px Hiero`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = col;
  x.fillText(HG[m.n], 0, 0);
  x.strokeStyle = col;
  x.lineWidth = Math.max(0.8, fs * 0.04);
  x.lineJoin = 'round';
  x.strokeText(HG[m.n], 0, 0);
  x.restore(); /* filled and stroked: the font draws its signs as line art */
  return L;
}
function cutSign(ctx, W, H, m, lit, mask) {
  if (!HG[m.n]) return;
  const fs = Math.max(8, m.s * H),
    cx = m.x * W,
    cy = m.y * H,
    off = Math.max(0.5, fs * 0.035);
  const L = document.createElement('canvas');
  L.width = W;
  L.height = H;
  const x = L.getContext('2d');
  x.drawImage(signLayer(W, H, m, fs, off, off, 'rgba(255,250,236,0.16)'), 0, 0); // the lip catching the light, barely
  x.drawImage(signLayer(W, H, m, fs, 0, 0, 'rgba(10,8,6,0.3)'), 0, 0); // the groove: the surface a shade down
  x.drawImage(signLayer(W, H, m, fs, -off * 0.5, -off * 0.5, 'rgba(10,8,6,0.14)'), 0, 0); // its upper-left wall
  // worn: the cut is broken here and there by grime and wear
  x.save();
  x.globalCompositeOperation = 'destination-out';
  let sd = Math.round(cx * 7 + cy * 13) || 7;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 7; i++) {
    x.fillStyle = `rgba(0,0,0,${(0.2 + rnd() * 0.4).toFixed(2)})`;
    x.beginPath();
    x.ellipse(
      cx + (rnd() - 0.5) * fs * 0.8,
      cy + (rnd() - 0.5) * fs * 0.9,
      fs * (0.04 + rnd() * 0.08),
      fs * (0.03 + rnd() * 0.05),
      rnd() * 3,
      0,
      Math.PI * 2
    );
    x.fill();
  }
  x.restore();
  if (mask) {
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(mask, 0, 0);
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(L, 0, 0);
  ctx.restore();
  if (!lit) return;
  // the light at the groove's floor, and its faint spill onto the surface round it
  const G = document.createElement('canvas');
  G.width = W;
  G.height = H;
  const gx = G.getContext('2d');
  gx.drawImage(signLayer(W, H, m, fs * 0.98, 0, 0, sky(0.26), 0), 0, 0); // the floor's own light, faint
  gx.drawImage(signLayer(W, H, m, fs, 0, 0, sky(0.6), Math.max(1.2, fs * 0.09)), 0, 0); // the glow off it, soft
  gx.globalAlpha = 0.7;
  gx.drawImage(signLayer(W, H, m, fs, 0, 0, sky(0.5), Math.max(2, fs * 0.28)), 0, 0);
  gx.globalAlpha = 1;
  if (mask) {
    gx.globalCompositeOperation = 'destination-in';
    gx.drawImage(mask, 0, 0);
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = 0.32;
  ctx.drawImage(G, 0, 0);
  ctx.restore();
}

// soft uneven blotches (0.35-1), for a light that is never the same strength all round
function blotches(W, H, seed) {
  const n = document.createElement('canvas');
  n.width = 9;
  n.height = 7;
  const x = n.getContext('2d');
  let sd = seed || 11;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 9; i++) {
      x.fillStyle = `rgba(0,0,0,${(0.35 + rnd() * 0.65).toFixed(2)})`;
      x.fillRect(i, j, 1, 1);
    }
  const B = document.createElement('canvas');
  B.width = W;
  B.height = H;
  const b = B.getContext('2d');
  b.imageSmoothingEnabled = true;
  b.imageSmoothingQuality = 'high';
  b.drawImage(n, 0, 0, W, H);
  return B;
}

// (9.26.0, owner: "a faint blue glow, and aura around the item itself") the aura: the item's own silhouette, blurred
// wide and close, in the legendary's sky blue, uneven round it (stronger where its signs are), never a ring or a halo
// shape; and a faint light seeping in at its own edges, as if from inside. Returns the light behind the item.
function auraOf(item, W, H, marks, seed) {
  const S = Math.min(W, H);
  const solid = document.createElement('canvas');
  solid.width = W;
  solid.height = H;
  const so = solid.getContext('2d');
  so.drawImage(item, 0, 0);
  so.globalCompositeOperation = 'source-in';
  so.fillStyle = sky(1);
  so.fillRect(0, 0, W, H);
  const A = document.createElement('canvas');
  A.width = W;
  A.height = H;
  const a = A.getContext('2d');
  a.filter = `blur(${(S * 0.07).toFixed(1)}px)`;
  a.globalAlpha = 0.55;
  a.drawImage(solid, 0, 0);
  a.filter = `blur(${(S * 0.022).toFixed(1)}px)`;
  a.globalAlpha = 0.45;
  a.drawImage(solid, 0, 0);
  a.filter = 'none';
  a.globalAlpha = 1;
  a.globalCompositeOperation = 'destination-in';
  a.drawImage(blotches(W, H, seed), 0, 0);
  a.globalCompositeOperation = 'source-over';
  for (const m of marks || []) {
    const r = m.s * H * 1.6,
      g = a.createRadialGradient(m.x * W, m.y * H, 0, m.x * W, m.y * H, r);
    g.addColorStop(0, sky(0.22));
    g.addColorStop(1, sky(0));
    a.fillStyle = g;
    a.fillRect(m.x * W - r, m.y * H - r, r * 2, r * 2);
  }
  return A;
}
function innerEdge(item, W, H, seed) {
  // light seeping in along the item's own edge, inside it
  const S = Math.min(W, H),
    E = document.createElement('canvas');
  E.width = W;
  E.height = H;
  const e = E.getContext('2d');
  e.fillStyle = sky(1);
  e.fillRect(0, 0, W, H);
  e.globalCompositeOperation = 'destination-out';
  e.filter = `blur(${(S * 0.012).toFixed(1)}px)`;
  e.drawImage(item, 0, 0);
  e.filter = 'none';
  e.globalCompositeOperation = 'destination-in';
  e.drawImage(item, 0, 0);
  e.drawImage(blotches(W, H, seed * 3 + 1), 0, 0);
  return E;
}

// sky-blue slivers on the item's own edges: read from its pixels, so they follow its shape
export function edgeSparks(ctx, W, H, seed, n = 9) {
  let d;
  try {
    d = ctx.getImageData(0, 0, W, H).data;
  } catch (e) {
    return;
  }
  const A = (x, y) => d[(y * W + x) * 4 + 3],
    pts = [];
  for (let y = 3; y < H - 3; y += 3)
    for (let x = 3; x < W - 3; x += 3) {
      const a = A(x, y);
      if (a > 180 && (A(x - 3, y) < 40 || A(x + 3, y) < 40 || A(x, y - 3) < 40 || A(x, y + 3) < 40)) pts.push([x, y]);
    }
  if (!pts.length) return;
  let sd = seed;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const lt = [Math.round(SKY[0] * 0.7 + 255 * 0.3), Math.round(SKY[1] * 0.7 + 255 * 0.3), Math.round(SKY[2] * 0.7 + 255 * 0.3)];
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const [px, py] = pts[Math.floor(rnd() * pts.length)];
    glint(ctx, px, py, Math.max(2.5, H * (0.012 + rnd() * 0.014)), 0.28 + rnd() * 0.3, (rnd() - 0.5) * 0.5, lt);
  } /* (9.26.0) few, small and faint: a glint caught on an edge, never a camera's flash */
  ctx.restore();
}

// the cut alone, in a given light (the tier clip uses it for exotic as well): col [r, g, b] or null for no light
export function cutMarks(ctx, W, H, marks, col) {
  const keep = LIT;
  if (col) LIT = col;
  const mask = itemMask(ctx, W, H);
  for (const m of marks) cutSign(ctx, W, H, m, !!col, mask);
  LIT = keep;
}
function itemMask(ctx, W, H) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  c.getContext('2d').drawImage(ctx.canvas, 0, 0, W, H);
  return c;
}

const rarOf = (v) => (v && typeof v === 'object' ? v.rarity : HELMET_BY_ID[v] ? HELMET_BY_ID[v].rarity : null);
export const isLegendary = (v) => {
  const id = v && typeof v === 'object' ? v.id : v;
  return !!LEG_MARKS[id] || rarOf(v) === 'legendary';
};
// (9.27.0, owner: "yes fainter cornflower aura for exotics") an exotic gets the aura too, in cornflower and fainter, with
// no signs and no sparks: the glow itself climbs with the rarity
export const tierOf = (v) => (isLegendary(v) ? 'legendary' : rarOf(v) === 'exotic' ? 'exotic' : null);

// called by pictureOf once an item's picture is painted: the tier's finish. The item was painted alone on a clear
// canvas (pictureOf holds its sweep back as `back`), so its own pixels give the cut's mask and the aura's shape; then
// the sweep, the aura and the item are laid together.
export function tierFinish(ctx, W, H, kind, v, back) {
  const tier = tierOf(v);
  if (!tier) return;
  const id = v && typeof v === 'object' ? v.id : v,
    leg = tier === 'legendary',
    marks = leg ? LEG_MARKS[id] || [] : EXO_MARKS[id] || []; /* (10.19.0) an exotic has one sign, in cornflower */
  let seed = 7;
  for (const ch of String(id)) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647;
  const keep = LIT;
  LIT = leg ? SKY : CORNFLOWER;
  const item = itemMask(ctx, W, H);
  const ix = item.getContext('2d');
  for (const m of marks) cutSign(ix, W, H, m, true, itemMask(ix, W, H));
  {
    const ie = innerEdge(item, W, H, seed);
    ix.save();
    ix.globalCompositeOperation = 'screen';
    ix.globalAlpha = leg ? 0.28 : 0.14;
    ix.drawImage(ie, 0, 0);
    ix.restore();
  }
  if (leg) edgeSparks(ix, W, H, seed, 4); // (9.26.0) sparks on its own edges, never floating in the picture's empty water
  const aura = auraOf(item, W, H, marks, seed),
    k = leg ? 1 : 0.55;
  LIT = keep;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, W, H);
  if (back) {
    ctx.drawImage(back, 0, 0);
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.9 * k;
    ctx.drawImage(aura, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  } else {
    ctx.globalAlpha = k;
    ctx.drawImage(aura, 0, 0);
    ctx.globalAlpha = 1;
  }
  ctx.drawImage(item, 0, 0);
  ctx.restore();
}
