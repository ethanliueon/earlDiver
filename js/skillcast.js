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

// (10.26.0, owner: the cast was "too cluttered": "for all skills when its activating: screen dims 30-70%, heiroglyphs fade
// into screen over the course of 1-2 seconds, then that thing happens... the entire thing for the first rarity should take
// like 2 seconds, for mythics up to 4 seconds, and after heirlyphs dissapear no animation plays except a imprint burned
// into the scren by the heiroglph remains for another 2-4 seconds for legendary and mythics fading into nothing"; "skill
// fires or is allowed to fire at the end of the full cast") A cast by tier: how long it takes, how far the screen dims,
// how long the signs take to come up, and how long their imprint stays after.
export const CAST = {
  rare: { dur: 2.0, dim: 0.3, fade: 1.0, burn: 0 },
  exotic: { dur: 2.6, dim: 0.45, fade: 1.3, burn: 0 },
  legendary: { dur: 3.2, dim: 0.55, fade: 1.6, burn: 2 },
  mythical: { dur: 4.0, dim: 0.7, fade: 2.0, burn: 4 }
};
export const castTime = (tier) => (CAST[tier] || CAST.rare).dur;
export const castLinger = (tier) => (CAST[tier] || CAST.rare).burn + 0.6; /* how long after firing the cast still draws */
const OUT_T = 0.22; /* the signs go out as the skill fires */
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
  // (10.26.0) the imprint: the sign's own body, softened, in the tier's light; what stays on the screen after it has gone
  const burn = mk();
  {
    const x = burn.getContext('2d');
    x.filter = `blur(${Math.max(1, sz * 0.022).toFixed(1)}px)`;
    x.drawImage(tint(B, `rgb(${col[0]},${col[1]},${col[2]})`), 0, 0);
    x.filter = 'none';
    x.globalAlpha = 0.5;
    x.drawImage(tint(B, `rgb(${col[0]},${col[1]},${col[2]})`), 0, 0);
  }
  C = { cut, glow, burn, w, h, inkW, inkH, key };
  CUT.set(key, C);
  if (CUT.size > 60) CUT.delete(CUT.keys().next().value);
  return C;
}
// drawn on the HUD's canvas under everything else on it. cast: { t0, signs, tier } while heating; brk: the same after
// the skill fired; now: g.time
// (10.26.0, owner; CAST above) A cast is plain. The screen dims; the signs come up out of nothing over a second or two,
// all together, carved and dark first with the light in their grooves following; they stand, that light breathing
// slowly; at the cast's end they go out and the skill fires. Nothing else moves. A Legendary's and a Mythical's signs
// leave their imprint where they stood, fixed on the screen while the world goes on behind it, fading to nothing.
// (10.22-10.25's chisel, chips, strain and flying pieces are gone: docs/HISTORY.md.)
export function drawCast(ctx, W, H, cast, brk, now) {
  const C = cast || brk;
  if (!C) return;
  const K = CAST[C.tier] || CAST.rare,
    t = now - C.t0,
    sec = brk ? now - brk.at : 0;
  if (sec > K.burn + 0.6) return;
  /* the dark: up over the cast's first half second, off over about the same after it fires. (10.26.2) Were a cast to begin
     while the last one's dark was still lifting, the darker of the two is kept, so it never jumps */
  let dk = K.dim * ease(Math.min(1, t / 0.5)) * (1 - ease(sec / 0.55));
  if (cast && brk) dk = Math.max(dk, (CAST[brk.tier] || CAST.rare).dim * (1 - ease((now - brk.at) / 0.55)));
  if (dk > 0.005) {
    ctx.fillStyle = `rgba(3,6,11,${dk.toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }
  const col = TIER_COL[C.tier] || TIER_COL.rare,
    sz = Math.round(H * (SIZE[C.tier] || 0.1)),
    n = C.signs.length,
    top = C.tier === 'mythical' || C.tier === 'legendary',
    /* a Legendary or Mythical row reads left to right as it is written (god, the tier's mark, the consonant); the others keep the family's sign in the middle */
    ord = top ? C.signs.map((_, i) => i) : rowOrder(n);
  // (10.23.0, owner: "centered straight in the middle of your screen... There shouldn't appear to be too big of a gap in
  // between them, so if their gap is bigger, then their size should be bigger") the row runs through the screen's very
  // middle, the diver or his sub behind it; the clear space between two signs is one share of their height whatever
  // their widths, and the row as a whole is centred
  const cy = H * 0.5,
    tx = W / 2,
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
  const up = ease(t / K.fade) /* the signs coming up */,
    lightUp = ease((t - K.fade * 0.35) / (K.fade * 0.9)) /* the light in their grooves, a little after the stone */,
    gone = brk ? ease(sec / OUT_T) : 0,
    breathe = 0.82 + 0.18 * Math.sin(t * 1.9);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const P = pics[i],
      x = tx + xs[slot(i)];
    if (gone < 1) {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(cy));
      ctx.globalAlpha = up * (1 - gone);
      ctx.drawImage(P.cut, -P.w / 2, -P.h / 2);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(1, 0.62 * lightUp * breathe * (1 - gone) + (brk ? 0.5 * Math.sin(gone * Math.PI) : 0));
      ctx.drawImage(P.glow, -P.w / 2, -P.h / 2);
      ctx.restore();
    }
    if (brk && K.burn > 0) {
      /* the imprint: up as the signs go, then a long fall to nothing, quick at first as an afterimage is */
      const q = Math.min(1, sec / K.burn),
        a = 0.3 * ease(sec / OUT_T) * Math.pow(1 - q, 1.8);
      if (a > 0.004) {
        ctx.save();
        ctx.translate(Math.round(x), Math.round(cy));
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a;
        ctx.drawImage(P.burn, -P.w / 2, -P.h / 2);
        ctx.restore();
      }
    }
  }
  // (10.26.2, owner: "i want lines also like rays to be burned into the screen after a mythic or legendary charge too") with
  // the signs' imprint, the rays': thin spears standing out from the row, each its own length, fixed on the screen and
  // fading with it; a Mythical's more and longer
  if (brk && K.burn > 0) {
    const q = Math.min(1, sec / K.burn),
      a = 0.34 * ease(sec / OUT_T) * Math.pow(1 - q, 1.8);
    if (a > 0.004) {
      const myth = C.tier === 'mythical',
        nr = myth ? 16 : 9,
        rx = rowW * fit * 0.5 + sz * 0.45,
        ry = sz * 0.8;
      let hs = 7;
      for (const k of C.signs) for (const c0 of k) hs = (hs * 31 + c0.charCodeAt(0)) % 9973;
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${a.toFixed(3)})`;
      for (let i = 0; i < nr; i++) {
        const u = Math.sin(i * 12.9898 + hs) * 43758.5453,
          r1 = u - Math.floor(u),
          u2 = Math.sin(i * 78.233 + hs * 1.7) * 24634.6345,
          r2 = u2 - Math.floor(u2),
          ang = (i / nr) * Math.PI * 2 + (r1 - 0.5) * 0.3,
          ca = Math.cos(ang),
          sa = Math.sin(ang),
          r0 = 1 / Math.hypot(ca / rx, sa / ry) /* where this way leaves the row's own oval */,
          len = H * (myth ? 0.16 + 0.3 * r2 : 0.1 + 0.18 * r2),
          hw = Math.max(0.8, H * 0.0035 * (0.7 + r1)),
          x0 = tx + ca * r0,
          y0 = cy + sa * r0,
          xm = tx + ca * (r0 + len * 0.8),
          ym = cy + sa * (r0 + len * 0.8);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(xm - sa * hw, ym + ca * hw);
        ctx.lineTo(tx + ca * (r0 + len), cy + sa * (r0 + len));
        ctx.lineTo(xm + sa * hw, ym - ca * hw);
        ctx.closePath();
        ctx.fill();
      }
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
