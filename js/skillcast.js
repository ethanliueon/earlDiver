// (9.13.1, owner: "every skill takes 1.5 s to heat up, the world running; then it happens. The hieroglyphs are in the
// effect only") A skill's cast. Pressed, the button shakes, the screen darkens softly and the family's signs come up
// across the middle of the screen, pulsing; after 1.5 s they break into slivers as the skill's own burst goes off.
// How many and how large by tier (owner: "rare 4-5 smaller... legendaries 2-3, mythics 1-2; hybrid skills have more,
// pure skills have less"; agreed reading: Unique 5, Exotic 4, Legendary 3, Mythical 2, a pure family one fewer), and
// their colour climbs from stone to light, never the rarity colours (owner: "a progression from gray to the mythical
// blue"): Unique bone, Exotic pale steel blue, Legendary sky blue, Mythical starlight. The scroll's emblem and the
// button's face are unchanged. The signs are chosen by Gardiner meaning (js/hiero.js): the family's own sign first.
// Rebirth shows two (ankh, life; scarab, coming into being) in the dark before the eyes open.
import { HG } from './hiero.js';

// (10.25.0, owner: the cast's animations were "a bit too fast probably") 1.8 s: it was 1.5
export const CAST_T = 1.8;
// (10.25.0, owner: "the pieces should fling out of the screen especially for mythics") the release: the pieces are gone off
// the screen or faded within 0.9 s of the skill firing (it was 0.4 s, run into the diver)
const BREAK_T = 0.9;
// each family's signs, its own first, then the ones that go with it
export const SIGNS = {
  sprint: ['legs', 'road', 'sail', 'water', 'legswater'],
  vigor: ['djed', 'arm', 'ka', 'ankh', 'heart'],
  dash: ['throwstick', 'legs', 'road', 'water', 'sail'],
  flare: ['sun', 'brazier', 'akh', 'star', 'eye'],
  echo: ['ear', 'owl', 'sky', 'water', 'star'],
  ironhull: ['djed', 'column', 'boat', 'house', 'shen'],
  dauntless: ['djed', 'column', 'heart', 'seat', 'shen'],
  breath: ['sail', 'ankh', 'water', 'heart', 'hotep'],
  mend: ['ankh', 'sa', 'heart', 'hand', 'hotep'],
  gust: ['sail', 'legs', 'sky', 'water', 'road'],
  temper: ['djed', 'column', 'shen', 'house', 'seat'],
  plunge: ['nun', 'water', 'pool', 'legswater', 'boat'],
  lookout: ['wedjat', 'eye', 'owl', 'sky', 'star'],
  cast: ['throwstick', 'rope', 'fish', 'basket', 'water'],
  snatch: ['hand', 'arm', 'fish', 'vulture', 'basket'],
  ironskin: ['djed', 'shen', 'sa', 'column', 'house'],
  calm: ['hotep', 'water', 'nfr', 'sa', 'pool'],
  tidecall: ['fish', 'water', 'pool', 'mouth', 'boat'],
  nacre: ['shen', 'pool', 'star', 'water', 'sa'],
  bloodmoon: ['night', 'eye', 'viper', 'serpent', 'sky'],
  shoal: ['fish', 'water', 'pool', 'reed', 'boat'],
  revel: ['nfr', 'sun', 'hotep', 'flax', 'sky'],
  siphon: ['pot', 'water', 'mouth', 'legswater', 'pool'],
  tidewarden: ['wedjat', 'sa', 'shen', 'ankh', 'water']
};
// (10.23.0, owner: the two or three signs of a mythical or legendary cast were not "immediately" known as hieroglyphs:
// people think of "the people... the legs, the arms"; "more god like symbols for mythics, then legendaries etc. no
// duplicates") Each family has a god, that god's animal or emblem, and a third sacred sign. A mythical cast is the
// god and its animal (a pure family: the god alone); a legendary one the god between the other two; an exotic one
// the animal among the family's plain signs; a unique one the plain signs only. No god or animal serves two families,
// and no row shows a sign twice. Gardiner codes are in tools/bake_hiero.py.
export const GODS = {
  sprint: ['montu', 'wepwawet', 'was'],
  vigor: ['khnum', 'bull', 'ankh'],
  dash: ['seth', 'sethbeast', 'wsr'],
  flare: ['ra', 'rahorakhty', 'sunshine'],
  echo: ['thoth', 'ibis', 'owl'],
  ironhull: ['pyramid', 'barque', 'djed'],
  dauntless: ['sekhmet', 'lion', 'djed'],
  breath: ['maat', 'ba', 'plumes'],
  mend: ['hathor', 'scarab', 'tyet'],
  gust: ['amun', 'falconflail', 'sail'],
  temper: ['ptah', 'sekhem', 'obelisk'],
  plunge: ['crocodile', 'hippo', 'croc2'],
  lookout: ['horus', 'horusstd', 'eye'],
  cast: ['heron', 'heronperch', 'fish2'],
  snatch: ['lionrest', 'lionfore', 'hand'],
  ironskin: ['ptahshrine', 'collar', 'netjer'],
  calm: ['anubis', 'jackal', 'lotus'],
  tidecall: ['frog', 'fish', 'basin'],
  nacre: ['sunuraeus', 'horizon', 'star'],
  bloodmoon: ['khonsu', 'uraeus', 'moon'],
  shoal: ['bee', 'duck', 'reed'],
  revel: ['bes', 'sistrum', 'nfr'],
  siphon: ['wadjet', 'serpent', 'pot'],
  tidewarden: ['twoladies', 'nekhbet', 'sa']
};
const COUNT = { rare: 5, exotic: 4, legendary: 3, mythical: 2 };
// of the screen's height: what a sign's own drawn height is made to be (10.23.0: every sign of a row stands the same
// height, whatever the font's own proportions; the step up to mythical is wider)
const SIZE = { rare: 0.1, exotic: 0.125, legendary: 0.175, mythical: 0.26 };
export const TIER_COL = { rare: [214, 198, 168], exotic: [178, 198, 216], legendary: [146, 198, 240], mythical: [228, 240, 255] };
// the rim's colours are the rarities' own (item_data.js RARITY): Unique purple, Exotic cornflower, Legendary sky blue, Mythical starlight
// (10.21.3, owner: the legendary's solid blue was "hyper blue, no, I don't like that"; the pale soft ones "are what I would like to
// see") each is its rarity's colour brought most of the way to starlight: a tint in a soft pale glow, never a fill
const EDGE_COL = { rare: [196, 178, 240], exotic: [176, 196, 250], legendary: [168, 214, 250], mythical: [204, 228, 255] };
// (10.24.0, owner: "all rarities should have at least one consonant looking one like the squiggly or the rectangle and
// all mythics have their second character as this [the kneeling god, arms raised]... and legendaries have the second as
// the eye"; "no duplicates means no repeats exactly": no two skills cast the same row; a sign may serve many) The tier's
// own mark stands second: a Mythical row is the family's god and the kneeling god; a Legendary row the family's god,
// the eye, and the family's consonant (a pure family: god and eye). Exotic and Unique rows are the family's plain
// signs, which carry consonants already, an Exotic with the family's animal in its middle.
const MARK = { mythical: 'heh', legendary: 'wedjat' };
const CONS = {
  sprint: 'foot',
  vigor: 'arm',
  dash: 'viper',
  flare: 'reed',
  echo: 'mouth',
  ironhull: 'house',
  dauntless: 'seat',
  breath: 'flax',
  mend: 'cloth',
  gust: 'chick',
  temper: 'bread',
  plunge: 'water',
  lookout: 'placenta',
  cast: 'basket',
  snatch: 'hand',
  ironskin: 'house',
  calm: 'pool',
  tidecall: 'mouth',
  nacre: 'pool',
  bloodmoon: 'cobra',
  shoal: 'reed',
  revel: 'flax',
  siphon: 'water',
  tidewarden: 'water'
};
export function castSigns(A) {
  const plain = SIGNS[A.fam] || SIGNS.flare,
    god = GODS[A.fam] || GODS.flare,
    n = Math.max(1, (COUNT[A.tier] || 4) - (A.pure ? 1 : 0)),
    top = MARK[A.tier],
    list = top ? [god[0], top, CONS[A.fam] || 'water', ...plain] : A.tier === 'exotic' ? [god[1], ...plain] : plain,
    out = [];
  for (const k of list) {
    if (out.length >= n) break;
    if (HG[k] && !out.some((o) => HG[o] === HG[k])) out.push(k);
  }
  return out;
}
// the row's order: the family's sign in the middle, the others out to either side
const rowOrder = (n) => {
  const o = [];
  for (let i = 0; i < n; i++) o.push(i === 0 ? 0 : (i % 2 ? -1 : 1) * Math.ceil(i / 2));
  return o;
};
if (typeof document !== 'undefined' && document.fonts) document.fonts.load('40px Hiero').catch(() => {});
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
// a thin tapered sliver from (x, y) outward along a, its head sharp (a spark is never a dot)
function sliver(ctx, x, y, a, len, w) {
  const c = Math.cos(a),
    s = Math.sin(a);
  ctx.beginPath();
  ctx.moveTo(x + c * len, y + s * len);
  ctx.lineTo(x - s * w, y + c * w);
  ctx.lineTo(x - c * len * 0.25, y - s * len * 0.25);
  ctx.lineTo(x + s * w, y - c * w);
  ctx.closePath();
  ctx.fill();
}
// (10.0.0, owner: they "look like white marker: make them ancient, carved, lit from within with a faint glow, in the
// middle of the screen") a sign is cut, not written: built once per sign, size and tier as two small pictures. The
// cut: the sign's own shape with its edges chipped (old stone), its floor dark, a shadow under its upper left edge and
// a worn pale lip along its lower right, as a cut lit from the upper left. The light: the floor's glow, strongest down
// the middle of each stroke and gone at its walls, and a faint spill outside. The cast lays the cut and breathes the
// light over it. (The stroked text with a white core it replaces was the marker.)
const CUT = new Map();
function cutOf(ch, sz, col, tier = 'rare') {
  const key = ch + sz + col.join() + tier;
  let C = CUT.get(key);
  if (C) return C;
  // (10.23.0, owner: "the legendary mythic hieroglyph size is kind of like the same") sz is the height the sign is drawn
  // to, not the font's size: the font is sized so this sign's own ink stands sz tall (or, a long low sign, 1.6 sz wide),
  // and it is set down by the middle of its ink, so a row stands on one axis
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = '400 100px Hiero';
  probe.textAlign = 'center';
  probe.textBaseline = 'alphabetic';
  const mt = probe.measureText(ch),
    ih0 = Math.max(10, (mt.actualBoundingBoxAscent || 70) + (mt.actualBoundingBoxDescent || 0)),
    iw0 = Math.max(10, (mt.actualBoundingBoxLeft || 35) + (mt.actualBoundingBoxRight || 35)),
    fs = Math.max(6, Math.round(100 * Math.min(sz / ih0, (sz * 1.6) / iw0))),
    inkW = (iw0 * fs) / 100,
    inkH = (ih0 * fs) / 100,
    dx = (((mt.actualBoundingBoxLeft || 35) - (mt.actualBoundingBoxRight || 35)) / 2) * (fs / 100),
    dy = (((mt.actualBoundingBoxAscent || 70) - (mt.actualBoundingBoxDescent || 0)) / 2) * (fs / 100);
  const pad = Math.ceil(sz * 0.5),
    w = Math.ceil(Math.max(inkW, sz)) + pad * 2,
    h = Math.ceil(sz) + pad * 2,
    cx = w / 2,
    cy = h / 2;
  const mk = () => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };
  const tint = (src, css) => {
    const c = mk(),
      x = c.getContext('2d');
    x.drawImage(src, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = css;
    x.fillRect(0, 0, w, h);
    return c;
  };
  // the sign's shape, its edges bitten: small uneven chips taken out along it (placed by the sign's own code, so a sign always wears the same)
  const M = mk(),
    m = M.getContext('2d');
  m.font = `400 ${fs}px Hiero`;
  m.textAlign = 'center';
  m.textBaseline = 'alphabetic';
  m.fillStyle = '#fff';
  m.fillText(ch, cx + dx, cy + dy);
  // the sign's whole body: the font draws most signs as outlines, and a cut sign is a sunk shape, so everything the
  // outline shuts in is filled (what a flood from the picture's border cannot reach)
  const B = mk();
  {
    const x = B.getContext('2d'),
      id = m.getImageData(0, 0, w, h),
      px = id.data,
      seen = new Uint8Array(w * h),
      st = [];
    for (let i = 0; i < w; i++) st.push(i, i + (h - 1) * w);
    for (let j = 0; j < h; j++) st.push(j * w, j * w + w - 1);
    while (st.length) {
      const i = st.pop();
      if (seen[i] || px[i * 4 + 3] > 40) continue;
      seen[i] = 1;
      const xx = i % w;
      if (xx > 0) st.push(i - 1);
      if (xx < w - 1) st.push(i + 1);
      if (i >= w) st.push(i - w);
      if (i < w * (h - 1)) st.push(i + w);
    }
    for (let i = 0; i < w * h; i++) {
      const a = seen[i] ? 0 : 255;
      px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = 255;
      px[i * 4 + 3] = Math.max(a ? 255 : 0, seen[i] ? 0 : px[i * 4 + 3]);
    }
    x.putImageData(id, 0, 0);
  }
  {
    let sd = ((ch.codePointAt(0) || 7) * 2654435761) % 4294967296;
    const rnd = () => (sd = (sd * 1664525 + 1013904223) % 4294967296) / 4294967296;
    const bx = B.getContext('2d');
    m.globalCompositeOperation = bx.globalCompositeOperation = 'destination-out';
    const n = Math.round(46 + sz * 0.5);
    for (let q = 0; q < n; q++) {
      const x = cx + (rnd() - 0.5) * sz * 1.2,
        y = cy + (rnd() - 0.5) * sz * 1.1,
        r = sz * (0.006 + 0.016 * rnd() * rnd()),
        a0 = rnd() * 6.3;
      m.beginPath();
      for (let v = 0; v < 5; v++) {
        const a = a0 + v * 1.257,
          rr = r * (0.5 + rnd());
        m[v ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr * 1.6, y + Math.sin(a) * rr);
      }
      m.closePath();
      m.fill();
    }
    m.globalCompositeOperation = bx.globalCompositeOperation = 'source-over';
  }
  const [r, g2, b] = col,
    d = Math.max(1, sz * 0.022);
  const cut = mk(),
    k = cut.getContext('2d');
  k.globalAlpha = 0.9;
  k.drawImage(
    tint(B, `rgb(${Math.round(r * 0.07 + 3)},${Math.round(g2 * 0.09 + 6)},${Math.round(b * 0.13 + 11)})`),
    0,
    0
  ); /* the floor, in the dark */
  {
    const sh = mk(),
      x = sh.getContext('2d');
    x.drawImage(B, 0, 0);
    x.globalCompositeOperation = 'destination-out';
    x.drawImage(B, d * 2.2, d * 2.2);
    k.globalAlpha = 0.85;
    k.drawImage(tint(sh, 'rgb(0,1,3)'), 0, 0);
  } /* the upper left wall's shadow on the floor: the part of the body a copy moved down and right does not cover */
  {
    const lip = mk(),
      x = lip.getContext('2d');
    x.drawImage(B, 0, 0);
    x.globalCompositeOperation = 'destination-out';
    x.drawImage(B, -d * 1.1, -d * 1.1);
    k.globalAlpha = 0.62;
    k.drawImage(tint(lip, `rgb(${Math.round(r * 0.5 + 96)},${Math.round(g2 * 0.5 + 94)},${Math.round(b * 0.5 + 88)})`), 0, 0);
  } /* the lower right wall, which the light catches: worn pale */
  {
    const up = mk(),
      x = up.getContext('2d');
    x.drawImage(B, -d * 0.8, -d * 0.8);
    x.globalCompositeOperation = 'destination-out';
    x.drawImage(B, 0, 0);
    k.globalAlpha = 0.45;
    k.drawImage(tint(up, 'rgb(0,2,5)'), 0, 0);
  } /* the dark arris above the cut, upper left, outside */
  {
    const det = mk(),
      x = det.getContext('2d');
    x.drawImage(M, d * 0.6, d * 0.6);
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(B, 0, 0);
    k.globalAlpha = 0.3;
    k.drawImage(tint(det, `rgb(${Math.round(r * 0.4 + 60)},${Math.round(g2 * 0.4 + 60)},${Math.round(b * 0.4 + 60)})`), 0, 0);
  } /* the sign's own lines, fine cuts in the floor, their lower right edges just caught */
  k.globalAlpha = 1;
  /* a soft copy of the body, by drawing it small and back up twice (no canvas filter on iPhone Safari; a shadow thrown from a copy off the canvas is culled) */
  const blurB = (rad, css) => {
    const f = Math.max(2, rad / 1.6),
      sw = Math.max(4, Math.round(w / f)),
      shh = Math.max(4, Math.round(h / f)),
      a1 = document.createElement('canvas'),
      a2 = document.createElement('canvas');
    a1.width = a2.width = sw;
    a1.height = a2.height = shh;
    a1.getContext('2d').drawImage(tint(B, css), 0, 0, sw, shh);
    const x2 = a2.getContext('2d');
    x2.globalAlpha = 0.25;
    for (const [ox, oy] of [
      [-0.7, -0.7],
      [0.7, -0.7],
      [-0.7, 0.7],
      [0.7, 0.7]
    ])
      x2.drawImage(a1, ox, oy);
    const c = mk(),
      x = c.getContext('2d');
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = 'high';
    x.drawImage(a2, 0, 0, w, h);
    return c;
  };
  const glow = mk(),
    q = glow.getContext('2d');
  /* lit from within: light lies on the floor, strongest in the body's middle and lost toward its walls; the fine lines burn a little brighter; a faint spill over the edge */
  {
    const core = blurB(sz * 0.09, `rgb(${r},${g2},${b})`),
      x = core.getContext('2d');
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(B, 0, 0);
    q.globalAlpha = 0.7;
    q.drawImage(core, 0, 0);
  }
  q.globalAlpha = 0.5;
  q.drawImage(tint(M, `rgb(${Math.round(r * 0.6 + 100)},${Math.round(g2 * 0.6 + 100)},${Math.round(b * 0.6 + 100)})`), 0, 0);
  {
    const sp = blurB(sz * 0.22, `rgb(${r},${g2},${b})`),
      x = sp.getContext('2d');
    x.globalCompositeOperation = 'destination-out';
    x.drawImage(B, 0, 0);
    q.globalAlpha = 0.5;
    q.drawImage(sp, 0, 0);
  }
  // (10.21.2, owner: the Flare's sun sign read as "a hole"; "on the edges glow the rarity's color... Make it pulsate and look
  // very powerful") a rim of light round every sign in its skill's rarity colour: a tight line of it just outside the cut
  // and a wide soft body of it round that. Against a bright water (Flare's own light) the carving alone went dark.
  const edge = mk();
  {
    const [er, eg, eb] = EDGE_COL[tier] || EDGE_COL.rare,
      css = `rgb(${er},${eg},${eb})`,
      e = edge.getContext('2d'),
      tight = blurB(sz * 0.07, css),
      wide = blurB(sz * 0.34, css);
    const tx = tight.getContext('2d');
    tx.globalCompositeOperation = 'destination-out';
    tx.drawImage(B, 0, 0);
    e.globalAlpha = 0.28;
    e.drawImage(wide, 0, 0);
    e.globalAlpha = 0.9;
    e.drawImage(tight, 0, 0);
    /* and the sign's own floor takes the colour, so the carving is lit in it */
    /* (10.22.0, owner: "too bright. its like the sun and you cant make out their details") no colour laid over the sign's floor */
  }
  // (10.22.0, owner: "more ancient look symbols") weathered: the cut is pitted and chipped away in a few places, as stone
  // that has been in the sea a long time; the same places every time for a given sign
  {
    let sd = 7;
    for (const c0 of key) sd = (sd * 31 + c0.charCodeAt(0)) % 2147483647;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (const cv of [cut, glow]) {
      const x = cv.getContext('2d');
      x.save();
      x.globalCompositeOperation = 'destination-out';
      let s2 = sd;
      const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
      for (let q = 0; q < 46; q++) {
        const big = q < 5,
          px = cx + (r2() - 0.5) * sz * 1.1,
          py = cy + (r2() - 0.5) * sz * 1.1,
          rr = sz * (big ? 0.014 + r2() * 0.016 : 0.005 + r2() * 0.009); /* (10.23.0) small: at a mythical's size the big chips were holes */
        x.globalAlpha = big ? 0.55 + r2() * 0.35 : 0.5 + r2() * 0.5;
        x.beginPath();
        x.ellipse(px, py, rr, rr * (0.5 + r2() * 0.5), r2() * 3.14, 0, Math.PI * 2);
        x.fill();
      }
      x.restore();
    }
    rnd();
  }
  // (10.24.0) how far the sign reaches from its middle along each of 72 directions: where the chisel's point is as it
  // goes round, and the sign's body kept for breaking
  const rad = new Float32Array(72);
  {
    const px = B.getContext('2d').getImageData(0, 0, w, h).data,
      R = Math.hypot(w, h) / 2;
    for (let k = 0; k < 72; k++) {
      const a = (k / 72) * Math.PI * 2,
        ca = Math.cos(a),
        sa = Math.sin(a);
      let far = sz * 0.2;
      for (let d = 2; d < R; d += 1.5) {
        const xx = Math.round(cx + ca * d),
          yy = Math.round(cy + sa * d);
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) break;
        if (px[(yy * w + xx) * 4 + 3] > 60) far = d;
      }
      rad[k] = far;
    }
  }
  C = { cut, glow, edge, w, h, inkW, inkH, body: B, rad, key };
  CUT.set(key, C);
  if (CUT.size > 60) CUT.delete(CUT.keys().next().value);
  return C;
}
// (10.24.0, owner: the release "looks lack luster its just lines") A sign breaks into pieces of itself. Made once per
// sign: a few seeds scattered in its body cut it into cells; each cell is a small picture of the lit carving, with its
// middle; and the cracks between cells are a picture of their own, so they can light before it falls apart.
const SHARDS = new Map();
function shardsOf(P, n) {
  let S = SHARDS.get(P.key);
  if (S) return S;
  const { w, h } = P,
    lit = document.createElement('canvas');
  lit.width = w;
  lit.height = h;
  const lx = lit.getContext('2d');
  lx.drawImage(P.cut, 0, 0);
  lx.globalCompositeOperation = 'lighter';
  lx.globalAlpha = 0.75;
  lx.drawImage(P.glow, 0, 0);
  lx.globalAlpha = 1;
  lx.globalCompositeOperation = 'destination-in';
  lx.drawImage(P.body, 0, 0);
  const src = lx.getImageData(0, 0, w, h),
    sp = src.data,
    bp = P.body.getContext('2d').getImageData(0, 0, w, h).data;
  let sd = 11;
  for (const c0 of P.key) sd = (sd * 31 + c0.charCodeAt(0)) % 2147483647;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  // seeds inside the body
  const seeds = [];
  for (let tries = 0; seeds.length < n && tries < 4000; tries++) {
    const x = Math.floor(rnd() * w),
      y = Math.floor(rnd() * h);
    if (bp[(y * w + x) * 4 + 3] > 120) seeds.push([x, y]);
  }
  if (!seeds.length) seeds.push([w / 2, h / 2]);
  const own = new Int16Array(w * h).fill(-1),
    box = seeds.map(() => [w, h, 0, 0, 0, 0, 0]);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (bp[i * 4 + 3] < 30) continue;
      let best = 0,
        bd = 1e9;
      for (let k = 0; k < seeds.length; k++) {
        const d = (seeds[k][0] - x) ** 2 + (seeds[k][1] - y) ** 2;
        if (d < bd) {
          bd = d;
          best = k;
        }
      }
      own[i] = best;
      const b = box[best];
      if (x < b[0]) b[0] = x;
      if (y < b[1]) b[1] = y;
      if (x > b[2]) b[2] = x;
      if (y > b[3]) b[3] = y;
      b[4] += x;
      b[5] += y;
      b[6]++;
    }
  const crack = document.createElement('canvas');
  crack.width = w;
  crack.height = h;
  const cx2 = crack.getContext('2d'),
    cd = cx2.createImageData(w, h);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x,
        o = own[i];
      if (o < 0) continue;
      if ((own[i + 1] >= 0 && own[i + 1] !== o) || (own[i + w] >= 0 && own[i + w] !== o)) {
        cd.data[i * 4] = cd.data[i * 4 + 1] = cd.data[i * 4 + 2] = 255;
        cd.data[i * 4 + 3] = 255;
      }
    }
  cx2.putImageData(cd, 0, 0);
  const pieces = [];
  box.forEach((b, k) => {
    if (!b[6]) return;
    const pw = b[2] - b[0] + 1,
      ph = b[3] - b[1] + 1,
      c = document.createElement('canvas');
    c.width = pw;
    c.height = ph;
    const x = c.getContext('2d'),
      id = x.createImageData(pw, ph);
    for (let yy = 0; yy < ph; yy++)
      for (let xx = 0; xx < pw; xx++) {
        const i = (b[1] + yy) * w + b[0] + xx;
        if (own[i] !== k) continue;
        const o = (yy * pw + xx) * 4;
        id.data[o] = sp[i * 4];
        id.data[o + 1] = sp[i * 4 + 1];
        id.data[o + 2] = sp[i * 4 + 2];
        id.data[o + 3] = sp[i * 4 + 3];
      }
    x.putImageData(id, 0, 0);
    pieces.push({
      c,
      mx: b[4] / b[6] - w / 2,
      my: b[5] / b[6] - h / 2,
      ox: b[0] - b[4] / b[6],
      oy: b[1] - b[5] / b[6],
      spin: (rnd() - 0.5) * 3,
      lag: rnd()
    });
  });
  S = { pieces, crack };
  SHARDS.set(P.key, S);
  if (SHARDS.size > 40) SHARDS.delete(SHARDS.keys().next().value);
  return S;
}
// drawn on the HUD's canvas under everything else on it. cast: { t0, signs, tier } while heating; brk: the same after
// the skill fired (its signs breaking); now: g.time
// (10.22.0, owner: "brightness is not the issue - it's always animation"; 10.24.0, owner: the arrival "was just a fill
// from bottom to up it should be better than that", the collapse "just lines") The cast in four beats:
//   arrive  the water dims. Each sign is chiselled: a point of light goes once round its outline, the outline appearing
//           behind it, chips of stone flying from the point; when the round closes the stone's face drops away and the
//           carving is there, dark, and its grooves light from its middle outward. A Mythical sign strikes in large, with
//           a shudder and a ring of pressed water.
//   hold    the light goes along the row as a slow wave, every sign a little out of step, each riding a hand up and down
//   gather  over the last fifth the signs tremble, a thin pale rim comes up and cracks of light open across each
//   release as the skill fires each sign comes apart along its cracks into pieces of itself, which hang a moment, turn,
//           and rush into the diver trailing light: nothing is left 0.4 s after, and the dark lifts with it
// The carving stays readable throughout: the light lives in the grooves and is never laid over the whole sign.
export function drawCast(ctx, W, H, cast, brk, now) {
  const C = cast || brk;
  if (!C) return;
  const t = now - C.t0,
    heat = cast ? t / CAST_T : 1,
    sec = brk ? now - brk.at : 0,
    out = brk ? sec / BREAK_T : 0;
  if (sec > BREAK_T + 0.1) return;
  const dk = 0.44 * ease(Math.min(1, heat / 0.28)) * (1 - ease(sec / 0.7));
  if (dk > 0.005) {
    ctx.fillStyle = `rgba(3,6,11,${dk.toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (out >= 1) return;
  const col = TIER_COL[C.tier] || TIER_COL.rare,
    [r, g2, b] = col,
    sz = Math.round(H * (SIZE[C.tier] || 0.1)),
    n = C.signs.length,
    top = C.tier === 'mythical' || C.tier === 'legendary',
    myth = C.tier === 'mythical',
    /* a Legendary or Mythical row reads left to right as it is written (god, the tier's mark, the consonant); the others keep the family's sign in the middle */
    ord = top ? C.signs.map((_, i) => i) : rowOrder(n);
  // (10.23.0, owner: "centered straight in the middle of your screen... There shouldn't appear to be too big of a gap in
  // between them, so if their gap is bigger, then their size should be bigger") the row runs through the screen's very
  // middle, the diver or his sub behind it; the clear space between two signs is one share of their height whatever
  // their widths, and the row as a whole is centred
  const cy0 = H * 0.5,
    tx = W / 2,
    ty = H * 0.5,
    order = [...ord].sort((p, q) => p - q),
    slot = (i) => order.indexOf(ord[i]),
    pics = C.signs.map((k) => cutOf(HG[k] || '', sz, col, C.tier)),
    space = sz * 0.42,
    bySlot = [];
  for (let i = 0; i < n; i++) bySlot[slot(i)] = pics[i].inkW;
  let rowW = space * (n - 1);
  for (const q of bySlot) rowW += q;
  const fit = Math.min(1, (W * 0.8) / rowW),
    xs = [];
  {
    let x = -rowW / 2;
    for (let k = 0; k < n; k++) {
      xs[k] = (x + bySlot[k] / 2) * fit;
      x += bySlot[k] + space;
    }
  }
  const col0 = (i) => slot(i) - (n - 1) / 2,
    /* (10.25.0, owner: "it should look like its struggling, maybe jitters or wiggles a bit") the whole second half of the cast is the
       strain: it comes in heaves, a few a second, each sign on its own beat */
    gather = ease((heat - 0.5) / 0.5),
    ROUND = 0.46 /* the chisel's one round of a sign, seconds */,
    stagger = top ? 0.2 : 0.11;
  ctx.save();
  // a Mythical's strike shakes the picture for a moment as each sign lands
  if (myth && !brk) {
    let sh = 0;
    for (let i = 0; i < n; i++) {
      const q = t - 0.05 - (top ? i : Math.abs(ord[i])) * stagger - ROUND;
      if (q > 0 && q < 0.22) sh = Math.max(sh, 1 - q / 0.22);
    }
    if (sh > 0) ctx.translate(Math.sin(t * 91) * sz * 0.02 * sh, Math.cos(t * 77) * sz * 0.026 * sh);
  }
  for (let i = 0; i < n; i++) {
    const lt = t - 0.05 - (top ? i : Math.abs(ord[i])) * stagger;
    if (lt <= 0) continue;
    const P = pics[i],
      ride = Math.sin(t * 1.7 + i * 1.3) * sz * 0.018,
      heave = Math.pow(Math.max(0, Math.sin(t * 7.3 + i * 1.7)), 2) /* one heave of the strain, 0 to 1 */,
      strain = gather * (0.3 + 0.7 * heave),
      shake = strain * (Math.sin(t * 61 + i * 2.1) * 0.6 + Math.sin(t * 23 + i) * 0.4) * sz * 0.03,
      x = tx + xs[slot(i)] + shake,
      cy = cy0 + ride + strain * Math.sin(t * 53 + i * 4.1) * sz * 0.02,
      wig = strain * Math.sin(t * 19 + i * 2.3) * 0.07 /* it twists against what holds it */,
      wave = 0.5 + 0.5 * Math.sin(t * 3.4 - col0(i) * 1.1) /* the light passing along the row */,
      round = Math.min(1, lt / ROUND) /* how far round its outline the chisel has gone */,
      st = lt - ROUND /* seconds since the round closed */,
      a0 = 1.2 + i * 1.9 /* where on the outline the chisel starts */,
      seed = (q) => {
        const v = Math.sin(i * 91.7 + q * 37.3) * 43758.5453;
        return v - Math.floor(v);
      };
    // ---- the chiselling: the outline behind a point of light, and the chips it throws
    if (st < 0.3 && !brk) {
      ctx.save();
      ctx.translate(x, cy);
      const fade = 1 - ease(st / 0.3);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, Math.hypot(P.w, P.h), a0, a0 + round * Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.85 * fade;
      ctx.drawImage(P.edge, -P.w / 2, -P.h / 2);
      ctx.restore();
      if (round < 1) {
        const ang = a0 + round * Math.PI * 2,
          k = ((Math.round((ang / (Math.PI * 2)) * 72) % 72) + 72) % 72,
          rr = P.rad[k],
          hx = Math.cos(ang) * rr,
          hy = Math.sin(ang) * rr;
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = `rgba(${r},${g2},${b},0.95)`;
        for (let q = 0; q < 4; q++) sliver(ctx, hx, hy, ang + q * 1.57 + t * 9, sz * (q % 2 ? 0.05 : 0.09), Math.max(0.8, sz * 0.012));
      }
      // chips: thrown from where the point was, outward, then falling
      ctx.globalCompositeOperation = 'source-over';
      const nc = top ? 16 : 9;
      for (let q = 0; q < nc; q++) {
        const born = (q + seed(q)) / nc,
          age = lt / ROUND - born;
        if (age <= 0 || age > 1.5) continue;
        const ang = a0 + born * Math.PI * 2,
          k = ((Math.round((ang / (Math.PI * 2)) * 72) % 72) + 72) % 72,
          rr = P.rad[k],
          sp = sz * (0.5 + seed(q + 40) * 0.7),
          ts = age * ROUND,
          px = Math.cos(ang) * (rr + sp * ts * 1.6),
          py = Math.sin(ang) * (rr + sp * ts * 1.6) + sz * 2.4 * ts * ts,
          cs = Math.max(1, sz * (0.012 + seed(q + 9) * 0.02));
        ctx.globalAlpha = Math.max(0, 1 - age / 1.5) * 0.9;
        ctx.fillStyle = q % 3 ? 'rgb(64,72,84)' : `rgb(${r},${g2},${b})`;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(age * 7 + q);
        ctx.fillRect(-cs, -cs * 0.6, cs * 2, cs * 1.2);
        ctx.restore();
      }
      ctx.restore();
    }
    if (st <= 0) continue;
    // ---- the carving: the face of the stone drops away, then the grooves light from the middle outward
    const land = ease(st / 0.16),
      k0 = myth ? 1 + 0.32 * (1 - ease(st / 0.14)) : 1 + 0.06 * (1 - land),
      spread = ease((st - 0.1) / 0.55) /* how far out from its middle the light has come */,
      crackK = gather,
      apart = Math.max(0, (gather - 0.55) / 0.45) * heave; /* late in the strain its pieces jolt apart on each heave and are pulled back */
    if (!brk) {
      ctx.save();
      ctx.translate(x, cy);
      ctx.rotate(wig);
      ctx.scale(k0 * (1 + 0.05 * strain), k0 * (1 + 0.05 * strain));
      ctx.globalAlpha = land;
      if (apart > 0.02) {
        const SJ = shardsOf(P, myth ? 12 : top ? 9 : 6);
        for (const pc of SJ.pieces) {
          const d = Math.hypot(pc.mx, pc.my) || 1,
            o = sz * 0.07 * apart * (0.5 + pc.lag);
          ctx.drawImage(pc.c, pc.mx + pc.ox + (pc.mx / d) * o, pc.my + pc.oy + (pc.my / d) * o);
        }
      } else ctx.drawImage(P.cut, -P.w / 2, -P.h / 2);
      if (st < 0.4) {
        /* the stone's face: the sign's own body, grey, sliding down off it and gone */
        const f = st / 0.4;
        ctx.globalAlpha = (1 - f) * 0.7;
        ctx.save();
        ctx.translate(0, sz * 0.5 * f * f);
        ctx.filter = 'brightness(0.32)';
        ctx.drawImage(P.body, -P.w / 2, -P.h / 2);
        ctx.filter = 'none';
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'lighter';
      if (spread > 0.01) {
        /* the grooves light: a hard disc spreading from the middle showed its own edge, so the light simply comes up, with one quick
           brighter beat as it takes */
        ctx.globalAlpha = Math.min(
          1,
          (0.34 + 0.3 * wave + 0.36 * gather) * spread + 0.5 * Math.sin(Math.min(1, spread * 1.6) * Math.PI) * (1 - spread)
        );
        ctx.drawImage(P.glow, -P.w / 2, -P.h / 2);
      }
      const rim = gather * (0.3 + 0.2 * wave);
      if (rim > 0.01) {
        ctx.globalAlpha = Math.min(1, rim);
        ctx.drawImage(P.edge, -P.w / 2, -P.h / 2);
      }
      if (crackK > 0.02) {
        ctx.globalAlpha = Math.min(1, crackK * (0.25 + 0.75 * heave) * (0.7 + 0.3 * Math.sin(t * 40 + i)));
        ctx.drawImage(shardsOf(P, myth ? 12 : top ? 9 : 6).crack, -P.w / 2, -P.h / 2);
      }
      ctx.restore();
      // a Mythical's landing throws the water off it: a crown of slivers going out from its outline, gone in a quarter second
      // (a stroked ring read as a circle drawn on the screen)
      if (myth && st < 0.28) {
        const q = st / 0.28;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = `rgba(${r},${g2},${b},${(0.7 * (1 - q)).toFixed(3)})`;
        for (let k = 0; k < 72; k += 4) {
          const ang = (k / 72) * Math.PI * 2 + seed(k) * 0.2,
            d = P.rad[k] * 1.05 + sz * (0.1 + 0.75 * ease(q)) * (0.7 + seed(k + 3) * 0.6);
          sliver(ctx, x + Math.cos(ang) * d, cy + Math.sin(ang) * d, ang, sz * 0.13 * (1 - q * 0.6), Math.max(0.8, sz * 0.012));
        }
        ctx.restore();
      }
      continue;
    }
    // ---- the release: it gives. Its pieces are flung outward from the row's middle, turning, the Mythical's right off the
    // screen and growing as they come; the lesser tiers' thrown a shorter way and fading
    const SH = shardsOf(P, myth ? 12 : top ? 9 : 6),
      reach = myth ? Math.hypot(W, H) * 0.75 : top ? W * 0.42 : W * 0.26,
      grow = myth ? 0.9 : top ? 0.35 : 0.15;
    for (const pc of SH.pieces) {
      const o = Math.min(1, out * (1.15 - 0.3 * pc.lag)),
        fly = 1 - Math.pow(1 - o, 2.2) /* fast off the mark, slowing in the water */,
        bx = x + pc.mx,
        by = cy + pc.my,
        dx = bx - tx + (pc.lag - 0.5) * sz * 0.5,
        dy = by - ty + (pc.spin / 3) * sz * 0.7 - sz * 0.08,
        d = Math.hypot(dx, dy) || 1,
        fade = myth ? 1 - ease((o - 0.7) / 0.3) : 1 - ease((o - 0.25) / 0.6);
      if (fade <= 0.01) continue;
      for (let tr = 2; tr >= 0; tr--) {
        /* drawn three times along its way, the earlier ones fainter: its trail */
        const f = Math.max(0, fly - tr * 0.045),
          px = bx + (dx / d) * reach * f,
          py = by + (dy / d) * reach * f + sz * 0.9 * f * f,
          sc = 1 + grow * f;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(pc.spin * f * 2.6);
        ctx.scale(sc, sc);
        ctx.globalAlpha = (tr ? 0.3 / tr : 1) * fade;
        if (tr) ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(pc.c, pc.ox, pc.oy);
        ctx.restore();
      }
    }
    if (out < 0.22) {
      /* the cracks flare where it stood as it parts */
      ctx.save();
      ctx.translate(x, cy);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 1 - out / 0.22;
      ctx.drawImage(SH.crack, -P.w / 2, -P.h / 2);
      ctx.drawImage(P.edge, -P.w / 2, -P.h / 2);
      ctx.restore();
    }
  }
  ctx.restore();
}
// Rebirth: the ankh and the scarab, starlight, rising out of the black before his eyes open (t: seconds into the wake)
export function drawRebirthSigns(ctx, W, H, t) {
  if (t > 2.6) return;
  const a = ease(t / 0.7) * (1 - ease((t - 1.6) / 1)),
    sz = Math.round(H * 0.17),
    [r, g2, b] = TIER_COL.mythical;
  if (a <= 0.01) return;
  ctx.save();
  ctx.font = `400 ${sz}px Hiero`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ['ankh', 'scarab'].forEach((s, i) => {
    const x = W / 2 + (i ? 1 : -1) * sz * 0.8,
      y = H * 0.42 - ease(t / 2.6) * H * 0.03;
    ctx.shadowColor = `rgba(${r},${g2},${b},${(0.6 * a).toFixed(3)})`;
    ctx.shadowBlur = sz * 0.3;
    ctx.fillStyle = `rgba(${r},${g2},${b},${(0.85 * a).toFixed(3)})`;
    ctx.fillText(HG[s], x, y);
  });
  ctx.restore();
}
