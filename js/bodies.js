// (7.13.0, owner) the body types for body3d.js, each drawn from real animals (reference: grey reef, blue, mako and great
// white sharks seen side on, from above and head on). Lengths are in body lengths, x from -0.5 (nose) to +0.5 (the tail's
// root); the tail fin reaches past it. A species gives its colours, depth and markings (species.js v); the family gives the
// shape (the same families the flat drawings used: requiem, mackerel, thresher, cow, dogfish and sleeper sharks).
import { buildModel, curve, finSheet } from './body3d.js';
import { FAM, FINS } from './creatures_draw.js';

const mix = (a, b, k) => a + (b - a) * k, sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return mix(mix(hash(xi, yi), hash(xi + 1, yi), u), mix(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v); };
// the families' shapes: d1 the first dorsal's place and height, d2 the second's (0: none), anal, pectoral length, the tail's
// upper and lower lobes, snout length, gill slits
export const SHARK_FAM = {
  reqshark: { d1: 0.34, d1h: 0.14, d2: 0.032, anal: 1, pec: 0.2, tailUp: 0.3, tailLo: 0.14, snout: 1, gills: 5 },
  mackshark: { d1: 0.33, d1h: 0.15, d2: 0.014, anal: 1, pec: 0.19, tailUp: 0.25, tailLo: 0.22, snout: 1.25, gills: 5, keel: 1, deep: 1.1 },
  thresher: { d1: 0.36, d1h: 0.13, d2: 0.012, anal: 1, pec: 0.22, tailUp: 0.62, tailLo: 0.08, snout: 0.8, gills: 5 },
  cowshark: { d1: 0.6, d1h: 0.08, d2: 0, anal: 1, pec: 0.15, tailUp: 0.28, tailLo: 0.06, snout: 0.8, gills: 6 },
  dogfish: { d1: 0.3, d1h: 0.07, d2: 0.055, anal: 0, pec: 0.14, tailUp: 0.22, tailLo: 0.08, snout: 1, gills: 5, spines: 1 },
  sleeper2: { d1: 0.46, d1h: 0.05, d2: 0.04, anal: 0, pec: 0.12, tailUp: 0.2, tailLo: 0.12, snout: 0.7, gills: 5, deep: 1.15 },
};
// (7.13.3, owner) painted bodies only where they beat the flat drawing: the regular sharks, the Humboldt squid, the Atlantic
// mackerel; every other animal keeps its own drawing and turns by it (js/body_proj.js)
const PAINT_FISH = new Set([51]);
export const hasBody = (sp) => !!(sp && sp.v && ((sp.v.s === 'shark' && SHARK_FAM[sp.v.fam]) || sp.v.sq === 'humboldt' || (sp.v.s === 'fish' && PAINT_FISH.has(sp.id) && FAM[sp.v.fam] && FAM[sp.v.fam].top)));

export function sharkModel(v) {
  const F = SHARK_FAM[v.fam] || SHARK_FAM.reqshark, hk = ((v.h || 0.2) / 0.146) * 0.95 * (F.deep || 1) / (F.deep ? 1.05 : 1), snout = (v.blunt ? 0.7 : 1) * F.snout;
  const top = curve([[0, -0.004], [0.04 * snout, -0.03 * hk], [0.12, -0.062 * hk], [0.3, -0.082 * hk], [0.5, -0.072 * hk], [0.72, -0.045 * hk], [0.9, -0.024 * hk], [1, -0.018 * hk]]);
  const bot = curve([[0, 0.006], [0.05 * snout, 0.026 * hk], [0.15, 0.05 * hk], [0.34, 0.064 * hk], [0.55, 0.05 * hk], [0.78, 0.03 * hk], [1, 0.016 * hk]]);
  const wk = Math.sqrt(hk), wid = curve([[0, 0.004], [0.04 * snout, 0.04 * wk], [0.14, 0.064 * wk], [0.3, 0.072 * wk], [0.5, 0.06 * wk], [0.75, 0.034 * wk], [0.92, 0.018 * wk], [1, 0.012 * wk]]);
  const x = (u) => u - 0.5, fins = [], kinds = []; // kinds: which fin each sheet is, for its markings
  const add = (f, k) => { fins.push({ ...f, mat: 1 + kinds.length }); kinds.push(k); };
  { const a = F.d1, w = F.d1 > 0.5 ? 0.1 : 0.15, h = F.d1h * hk * (v.longfin ? 1.25 : 1); add(finSheet([x(a), top(a) + 0.006, 0], [x(a + w), top(a + w) + 0.006, 0], [x(a + w * (v.longfin ? 0.9 : 1.05)), top(a + w * 0.7) - h, 0], { cut: v.longfin ? 0.2 : 0.42, bulge: v.longfin ? 0.32 : 0.2, n: 14 }), 'd1'); }
  if (F.d2) { const a = F.d1 < 0.4 ? (F.spines ? 0.66 : 0.78) : 0.8; add(finSheet([x(a), top(a) + 0.004, 0], [x(a + 0.06), top(a + 0.06) + 0.004, 0], [x(a + 0.08), top(a + 0.04) - F.d2 * hk, 0], { cut: 0.3 }), 'd2'); }
  if (F.anal) add(finSheet([x(0.79), bot(0.79) - 0.004, 0], [x(0.85), bot(0.85) - 0.004, 0], [x(0.87), bot(0.83) + 0.028 * hk, 0], { cut: 0.3 }), 'anal');
  for (const sd of [1, -1]) add(finSheet([x(0.6), bot(0.6) - 0.01, sd * 0.03], [x(0.66), bot(0.66) - 0.006, sd * 0.022], [x(0.69), bot(0.64) + 0.03, sd * 0.05], { cut: 0.25 }), 'pelvic');
  { const pl = F.pec * (v.longfin ? 1.35 : 1), a = 0.22; for (const sd of [1, -1]) add(finSheet([x(a), bot(a) - 0.022, sd * 0.05 * wk], [x(a + 0.08), bot(a + 0.08) - 0.014, sd * 0.046 * wk], [x(a + 0.08) + pl * 0.62, bot(a) + pl * 0.42, sd * (0.05 + pl * 0.55)], { cut: v.longfin ? 0.12 : 0.32, bulge: v.longfin ? 0.3 : 0.14, n: 14 }), 'pec'); }
  { const ty = (top(1) + bot(1)) / 2, up = F.tailUp, lo = F.tailLo, lu = up > 0.4 ? 0.95 : 0.84; // the upper lobe a broad curved blade (a thresher's a long scythe)
    add({ lead: (k) => [0.47 + k * up * lu, ty - 0.016 - k * up * (up > 0.4 ? 0.32 : 0.55) - Math.sin(k * Math.PI) * 0.012, 0], trail: (k) => [0.5 + k * up * lu + Math.sin(k * Math.PI) * 0.035 * (1 - k), ty + 0.03 - k * up * (up > 0.4 ? 0.3 : 0.47) + Math.sin(k * Math.PI) * (up > 0.4 ? 0.012 : 0.03), 0], n: 16 }, 'tail');
    if (lo > 0.02) add({ lead: (k) => [0.49 + k * lo * 0.7, ty + 0.012 + k * lo * 0.72, 0], trail: (k) => [0.52 + k * lo * 0.7 - Math.sin(k * Math.PI) * 0.03, ty + 0.002 + k * lo * (F.tailLo > 0.18 ? 0.5 : 0.55), 0], n: 10 }, 'tail'); }
  // the skin: its markings painted on in surface coordinates, so they turn with it
  const tipCol = (k) => { const t = k === 'd1' ? v.dtip || v.tips : k === 'pec' ? v.pectip || v.tips : k === 'tail' ? v.tailtip || v.tips : v.tipsAll ? v.tips : null; return t ? hex(t) : null; };
  const pc = v.pc ? hex(v.pc) : null;
  const shade = (u, phi, by, mat, rgb) => {
    if (mat > 0) { const kind = kinds[mat - 1], tc = tipCol(kind); if (tc) { const k = sstep(kind === 'tail' ? 0.84 : 0.76, kind === 'tail' ? 0.97 : 0.9, u) * (kind === 'tail' ? 0.9 : 1); rgb = rgb.map((c, i) => mix(c, tc[i], k)); } return rgb; }
    if (pc && v.p) { const up = Math.cos(phi) > -0.1, side = 1 - Math.abs(Math.cos(phi)) * 0.3; // markings on the back and flanks, fading toward the belly
      let m = 0;
      if (v.p === 'bars') { const b = Math.sin(u * 46 + Math.sin(u * 9) * 1.2); m = up ? sstep(0.55, 0.85, b) * sstep(0.1, 0.4, u) * (0.6 + 0.4 * Math.cos(phi)) : 0; }
      else if (v.p === 'spots' || v.p === 'dots') { const cu = Math.floor(u * 40), cp = Math.floor(phi * 6), hh = hash(cu, cp); if (hh > 0.62) { const du = u * 40 - cu - 0.5 - (hash(cp, cu) - 0.5) * 0.4, dp = phi * 6 - cp - 0.5; m = sstep(0.3, 0.12, Math.hypot(du, dp * 0.8)) * (v.p === 'dots' ? 1 : 0.85) * side; } }
      if (m > 0) rgb = rgb.map((c, i) => mix(c, pc[i], m)); }
    return rgb; };
  const eyeCol = v.eyec || '#0c0d0e', gN = v.sixgill ? 6 : F.gills;
  return buildModel({ N: 46, M: 22, prof: (u) => ({ top: top(u), bot: bot(u), w: wid(u) }), fins, back: v.c[0], belly: v.belly || v.c[1] || '#d8d4c8', fin: v.f || v.c[0], swing: 0.05,
    csLine: 0.08, csSharp: v.cs === 'sharp', finEdge: true, shade, extentPad: 0.04,
    features: (ctx, Fp) => { // the eye on the side we see, with a glint; the gill slits behind it
      const yaw = Fp.yaw, vis1 = (z) => (z > 0 ? Math.cos(yaw) : -Math.cos(yaw));
      for (const sd of [1, -1]) { const vis = vis1(sd); if (vis < 0.12) continue; const u = 0.075, [px, py] = Fp.proj(x(u), top(u) * 0.35, sd * wid(u) * 0.86, u), r = Math.max(0.8, Fp.scale * 0.0085 * (v.eyek || 1));
        ctx.save(); ctx.globalAlpha = Math.min(1, vis * 2); ctx.fillStyle = eyeCol; ctx.beginPath(); ctx.ellipse(px, py, r * (0.5 + 0.5 * vis), r * 0.85, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(230,236,236,0.7)'; ctx.beginPath(); ctx.arc(px - r * 0.25, py - r * 0.3, r * 0.28, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(20,24,26,0.45)'; ctx.lineWidth = Math.max(0.6, Fp.scale * 0.0028);
        for (let k = 0; k < gN; k++) { const ug = 0.155 + k * 0.022, [ax, ay] = Fp.proj(x(ug), top(ug) * 0.1, sd * wid(ug) * 0.98, ug), [bx, by] = Fp.proj(x(ug + 0.004), bot(ug) * 0.62, sd * wid(ug) * 0.9, ug); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2 + Fp.scale * 0.003, (ay + by) / 2, bx, by); ctx.stroke(); }
        ctx.restore(); } } });
}
// ---- the Humboldt squid (reference: Dosidicus gigas footage and photographs): the arms at -x, a narrow neck and a head
// with big eyes, a muscular mantle tapering to its tip, and at the tip two big rounded fins, thin and veined. The arms are a
// bundle (eight, the grooves between them painted on), their tips splayed, the two tentacles a little longer. Its skin is
// chromatophores: a deep maroon, paler underneath, mottled with darker cells, the head and arms the darkest
export function squidModel(v) {
  const x = (u) => u - 0.5;
  // radius along the length: arm tips (u 0), the arm bundle thickening to the head (0.34), the neck, the mantle (deepest at
  // 0.55) tapering to its tip (1)
  const r = curve([[0, 0.009], [0.12, 0.021], [0.26, 0.032], [0.33, 0.04], [0.36, 0.05], [0.41, 0.046], [0.44, 0.06], [0.55, 0.072], [0.72, 0.062], [0.88, 0.036], [0.97, 0.012], [1, 0.004]]);
  const lift = curve([[0, 0.012], [0.3, 0.004], [0.45, 0], [1, -0.006]]); // the arms hang a little below the line
  const fins = [];
  // the fins: two big rounded flaps at the mantle's tip, tilted so a side view shows them (as the squid banks)
  // (each a rounded rhombus: from the root's front and back, out to one tip, both edges bowed outward)
  for (const sd of [1, -1]) { const T = [x(0.86), lift(0.86) - sd * 0.12 * 0.6, sd * 0.12 * 0.8], R0 = [x(0.72), lift(0.72) - sd * 0.05 * 0.6, sd * 0.055 * 0.8], R1 = [x(0.995), lift(1) - sd * 0.004, sd * 0.006];
    const bow = (A, k, out) => [mix(A[0], T[0], k) + out * Math.sin(k * Math.PI) * 0.025, mix(A[1], T[1], k) - sd * Math.sin(k * Math.PI) * 0.02, mix(A[2], T[2], k) + sd * Math.sin(k * Math.PI) * 0.025];
    fins.push({ lead: (k) => bow(R0, k, -1), trail: (k) => bow(R1, k, 1), n: 14 }); }
  // the arm tips splaying, and the two tentacles (a little longer than the arms: a Humboldt's are short), their clubs widened
  for (const [dy, dz, l] of [[-0.022, 0.012, 0.05], [0.02, 0.016, 0.06], [-0.01, -0.02, 0.045], [0.026, -0.012, 0.055]]) fins.push({ lead: (k) => [x(0.06) - k * l, lift(0) + dy * k, dz * k], trail: (k) => [x(0.06) - k * l + 0.008 * (1 - k), lift(0) + dy * k + 0.006 * (1 - k), dz * k], n: 6 });
  for (const sd of [1, -1]) fins.push({ lead: (k) => [x(0.02) - k * 0.09, lift(0) + sd * 0.008 + Math.sin(k * 3) * 0.006, sd * 0.01 * k], trail: (k) => [x(0.02) - k * 0.09, lift(0) + sd * 0.008 + Math.sin(k * 3) * 0.006 + 0.004 + (k > 0.75 ? (k - 0.75) * 0.05 : 0), sd * 0.01 * k], n: 8 });
  const deep = [118, 30, 24], pale = [196, 120, 104];
  const shade = (u, phi, by, mat, rgb) => {
    if (mat === 0) { const arms = u < 0.34, head = u >= 0.34 && u < 0.44;
      let c = rgb; if (arms || head) c = c.map((q, i) => mix(q, deep[i], arms ? 0.55 : 0.35)); // the head and arms darkest
      if (arms) { const groove = Math.abs(Math.sin(phi * 4)); c = c.map((q) => q * (0.72 + 0.28 * sstep(0.08, 0.35, groove))); } // eight arms: grooves between them
      // chromatophores: soft blotches of darker red opening across the skin, a few fine cells in them (never a speckle)
      const bl = sstep(0.55, 0.85, vn(u * 18, phi * 2.6)), fine = hash(Math.floor(u * 140), Math.floor(phi * 16)) > 0.86 ? 0.18 : 0;
      c = c.map((q, i) => mix(q, deep[i] * 0.78, bl * 0.42 + fine * bl));
      return c; }
    if (mat <= 2) { const vein = Math.abs(Math.sin(u * 22 + phi * 2)); return rgb.map((q, i) => mix(mix(q, pale[i], 0.25), deep[i], 0.18 * sstep(0.85, 1, vein))); } // the fins: paler, finely veined
    return rgb.map((q, i) => mix(q, deep[i], 0.5)); };
  return buildModel({ N: 48, M: 20, prof: (u) => ({ top: lift(u) - r(u), bot: lift(u) + r(u) * 0.96, w: r(u) * (u > 0.44 ? 1.0 : 0.95) }), fins, back: v.c[0], belly: v.c[1], fin: v.c[1], swing: 0.012, csLine: 0.15, shade,
    features: (ctx, F) => { // the big eye on the head, on the side we see: dark, ringed paler, a glint
      const yaw = F.yaw; for (const sd of [1, -1]) { const vis = sd > 0 ? Math.cos(yaw) : -Math.cos(yaw); if (vis < 0.1) continue; const u = 0.385, [px, py] = F.proj(x(u), lift(u) - r(u) * 0.12, sd * r(u) * 0.86, u), er = Math.max(1, F.scale * 0.017);
        ctx.save(); ctx.globalAlpha = Math.min(1, vis * 2); ctx.fillStyle = '#d8c8a4'; ctx.beginPath(); ctx.ellipse(px, py, er * (0.45 + 0.55 * vis), er, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#120c0a'; ctx.beginPath(); ctx.ellipse(px, py, er * 0.72 * (0.45 + 0.55 * vis), er * 0.72, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,250,236,0.65)'; ctx.beginPath(); ctx.arc(px - er * 0.25, py - er * 0.3, er * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } } });
}

// ---- the bony fish (7.13.2): the families' own side outlines (creatures_draw.js FAM: the same shapes the flat drawings used),
// given a width by family (a disc fish thin as a plate, a tuna nearly round), membrane fins with rays, see-through toward
// their edges, the tail by its type, and the species' markings painted onto the skin in body coordinates (bands, dots, lines,
// spots, a pale lower half, eye bands...), so they turn with the fish
const WIDTH = { disc: 0.24, tang: 0.26, damsel: 0.34, goby: 0.62, scorp: 0.56, parrot: 0.44, wrasse: 0.38, puffer: 0.78, trigger: 0.34, snapper: 0.42, grouper: 0.5, pike: 0.56, jack: 0.36, herring: 0.4, tuna: 0.64, salmon: 0.5, cod: 0.52, sculpin: 0.66, wolf: 0.56, squirrel: 0.44, blenny: 0.62, needle: 0.85 };
const DISC_FINS = { dors: [{ a: 0.22, b: 0.84, s: 'lobe', h: 0.2, r: 0.4 }], anal: [{ a: 0.48, b: 0.84, s: 'lobe', h: 0.18, r: 0.38 }] };
const rgbaOf = (c) => { if (!c) return null; if (c[0] === '#') { const q = hex(c); return [q[0], q[1], q[2], 1]; } const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return null; const p = m[1].split(',').map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; };
export function fishModel(v) {
  const F = FAM[v.fam], body = F.body || 0.8, hb = (v.h || 0.3) / body, wk = WIDTH[v.fam] ?? 0.42;
  const tc = curve(v.topc || F.top), bc = curve(v.botc || F.bot), top = (u) => -hb / 2 * tc(u), bot = (u) => hb / 2 * bc(u) * (v.belly ? 1.1 : 1);
  const wid = (u) => hb / 2 * wk * Math.min(tc(u), bc(u)) * (0.6 + 0.4 * Math.sin(Math.min(1, u * 3) * Math.PI / 2));
  const x = (u) => u - 0.5, fins = [], kinds = [];
  const add = (f, k) => { fins.push({ ...f, mat: 1 + kinds.length }); kinds.push(k); };
  // dorsal and anal fins: a strip along the base, each point rising to its tip (raked back), the family's own outline (FINS)
  const strip = (d, side) => { const fn = FINS[d.s] || FINS.soft, hh = hb * d.h * (side < 0 ? v.dk || 1 : v.ak || 1), r = d.r ?? 0.28, n = d.n || 14;
    return { lead: (k) => { const u = d.a + (d.b - d.a) * k; return [x(u), (side < 0 ? top(u) : bot(u)) * 0.92, 0]; }, trail: (k) => { const u = d.a + (d.b - d.a) * k, h = hh * fn(k); return [x(u) + h * r, (side < 0 ? top(u) : bot(u)) + side * h, 0]; }, n: Math.max(8, n) }; };
  const FD = F.dors ? F : DISC_FINS;
  for (const d of v.dors || FD.dors || []) add(strip(d, -1), 'dorsal');
  for (const d of v.anal || FD.anal || []) add(strip(d, 1), 'anal');
  // pelvics and pectorals, one each side
  { const pu = F.pel ?? 0.3, pl = hb * (v.pelv || F.pelv || 0.22); for (const sd of [1, -1]) add({ lead: (k) => [x(pu) + k * pl * 0.5, bot(pu) * 0.9 + k * pl * 0.75, sd * (wid(pu) * 0.6 + k * pl * 0.2)], trail: (k) => [x(pu + 0.05) + k * pl * 0.55, bot(pu + 0.05) * 0.9 + k * pl * 0.7, sd * (wid(pu) * 0.5 + k * pl * 0.2)], n: 6 }, 'pelvic'); }
  { const gu = (F.gill ?? 0.26) + 0.03, pl = hb * 0.34; for (const sd of [1, -1]) add({ lead: (k) => [x(gu) + k * pl * 0.7, (top(gu) + bot(gu)) * 0.12 + k * pl * 0.18, sd * (wid(gu) * 0.98 + k * pl * 0.32)], trail: (k) => [x(gu) + k * pl * 0.78, (top(gu) + bot(gu)) * 0.12 + hb * 0.12 + k * pl * 0.08, sd * (wid(gu) * 0.98 + k * pl * 0.28)], n: 8 }, 'pec'); }
  // the tail: a strip from its root (the peduncle's height) out to its edge, shaped by its type
  { const th = Math.max(v.h, 0.22) * 0.55 * (v.t === 'lunate' ? 1.15 : 1) * (v.tailk || F.tailk || 1) / body, tl = (1 / body - 1) * (v.taill || F.taill || 1) * 0.95, ty = (top(1) + bot(1)) / 2, t = v.t || 'fork';
    const outX = (k) => { const c = Math.abs(2 * k - 1); return t === 'fork' ? tl * (0.5 + 0.5 * Math.pow(c, 0.9)) : t === 'lunate' ? tl * (0.22 + 0.78 * Math.pow(c, 0.65)) : t === 'lyre' ? tl * (0.3 + 0.95 * Math.pow(c, 1.8)) : t === 'round' || t === 'coel' ? tl * (0.2 + 0.8 * Math.sqrt(Math.max(0, 1 - c * c))) : tl * (0.86 + 0.14 * c); };
    const outY = (k) => ty + (2 * k - 1) * th * (t === 'round' ? 0.82 : 1);
    add({ lead: (k) => [0.48, mix(top(1), bot(1), k) * 0.9, 0], trail: (k) => [0.5 + outX(k), outY(k), 0], n: 16 }, 'tail'); }
  // the markings, from the flat drawing's own list (species.js v.marks), painted in body coordinates
  const MK = (v.marks || []).map((m) => ({ ...m, rgba: rgbaOf(m.c) })).filter((m) => m.rgba && m.rgba[3] > 0.02), ex = v.eyex ?? (F.eye ? F.eye[0] : 0.12), ey = v.eyey ?? (F.eye ? F.eye[1] : -0.18);
  const shade = (u, phi, by, mat, rgb) => {
    if (mat > 0) { const kind = kinds[mat - 1], n = kind === 'tail' ? 18 : kind === 'pec' || kind === 'pelvic' ? 7 : 22, ray = Math.abs(((u * n) % 1) - 0.5) * 2; // the fins' rays: fine darker lines along them
      return rgb.map((c) => c * (0.84 + 0.16 * sstep(0.15, 0.6, ray))); }
    // (7.13.3, owner, from photographs: a mackerel's worm-like bars, a French grunt's wandering stripes) every mark drawn in
    // warped coordinates, so no edge is ruler-straight: bands vary in width and waver, lines wander and break, dots are fewer
    // and of mixed sizes; edges soft
    const yn0 = by / hb, wu = (vn(u * 9, yn0 * 5) - 0.5) * 0.035 + (vn(u * 31, yn0 * 13) - 0.5) * 0.012, wy = (vn(u * 7 + 3, yn0 * 6 + 1) - 0.5) * 0.07;
    const uu = u + wu, yn = yn0 + wy; let c = rgb;
    // a silvery flank's sheen: a faint brighter streak along the middle, breaking up
    { const sh = sstep(0.16, 0.02, Math.abs(yn0 - 0.04)) * (0.5 + 0.5 * vn(u * 14, 2)) * 0.1; if (sh > 0) c = c.map((q) => q + (255 - q) * sh); }
    for (const m of MK) { let k = 0;
      if (m.k === 'band') { const w = (m.w || 0.06) * (0.75 + 0.5 * vn(yn0 * 4 + (m.x || 0) * 20, 7)); k = sstep(w * 0.62, w * 0.36, Math.abs(uu - (m.x ?? 0.5) - (m.tilt || 0) * yn)); }
      else if (m.k === 'lower') k = sstep((m.y ?? 0) - (m.soft || 0.06), (m.y ?? 0) + (m.soft || 0.06), yn);
      else if (m.k === 'upper') k = 1 - sstep((m.y ?? 0) - (m.soft || 0.06), (m.y ?? 0) + (m.soft || 0.06), yn);
      else if (m.k === 'spot' || m.k === 'ring') { const d = Math.hypot(uu - (m.x ?? 0.5), (yn - (m.y ?? 0)) * hb * 1.2), r = (m.r || 0.05) * 0.8 * (0.85 + 0.3 * vn(m.x * 40, 3)); k = m.k === 'ring' ? sstep(r * 0.25, 0, Math.abs(d - r)) : sstep(r, r * 0.6, d); }
      else if (m.k === 'hlines') { const n2 = m.n || 4, y0 = m.y0 ?? -0.3, y1 = m.y1 ?? 0.3, yl = yn + Math.sin(uu * 22 + yn0 * 9) * 0.012; // each line wavering along its length, now and then breaking
        if (u > (m.from ?? 0.1) && u < (m.to ?? 1) && yl > y0 - 0.05 && yl < y1 + 0.05) { const f = (yl - y0) / Math.max(0.01, (y1 - y0)) * (n2 - 1), dl = Math.abs(f - Math.round(f)) * (y1 - y0) / Math.max(1, n2 - 1), lw = (m.lw || 0.03) * (0.7 + 0.6 * vn(u * 12, Math.round(f) * 3)); k = sstep(lw * 0.8, lw * 0.25, dl) * sstep(0.08, 0.2, vn(u * 14, Math.round(f) * 5 + 1)); } }
      else if (m.k === 'dots') { const gu = uu * 26, gy = (yn * hb) * 26 + 13, cu = Math.floor(gu), cp = Math.floor(gy), hh = hash(cu, cp); if (hh > 0.62) { const du = gu - cu - 0.5 - (hash(cp, cu) - 0.5) * 0.5, dp = gy - cp - 0.5 - (hash(cu + 3, cp) - 0.5) * 0.4, r = 0.14 + 0.2 * hash(cp + 9, cu); k = sstep(r, r * 0.55, Math.hypot(du, dp)); } }
      else if (m.k === 'eyeband') k = sstep((m.w || 0.03) * 0.9, (m.w || 0.03) * 0.5, Math.abs(uu - ex - (m.tilt || 0.6) * (yn - ey) * hb * 0.8));
      else if (m.k === 'diag') { // the mackerel's: worm-like bars curling down from the back, fading out above the lateral line
        const ph = (uu * 16 + Math.sin(yn * 18 + uu * 30) * 0.35 + yn * 3) % 1; k = sstep(0.22, 0.1, Math.abs(ph - 0.5) * (0.8 + 0.4 * vn(uu * 20, yn * 10))) * (u > 0.12 ? 1 : 0) * (1 - sstep(-0.12, 0.04, yn)); }
      else if (m.k === 'maze') k = sstep(0.07, 0.025, Math.abs(vn(uu * 30, yn * 18 + 5) - 0.5));
      else if (m.k === 'saddle') k = sstep((m.w || 0.05) * 0.7, (m.w || 0.05) * 0.35, Math.abs(uu - (m.x ?? 0.9))) * (1 - sstep(-0.2, 0.1, yn));
      else if (m.k === 'face' || m.k === 'topface') k = sstep(0.24, 0.14, uu) * (m.k === 'topface' ? 1 - sstep(-0.1, 0.1, yn) : 1);
      else if (m.k === 'rear') k = sstep(0.62, 0.74, uu);
      else if (m.k === 'blush') k = sstep(0.12, 0.03, Math.hypot(uu - 0.22, yn - 0.05)) * 0.7;
      if (k > 0) { const a = k * m.rgba[3]; c = c.map((q, i) => mix(q, m.rgba[i], a)); } }
    return c; };
  const eyeR = (v.bigeye ? 1.5 : 1) * (v.eyek || F.eyek || 1);
  return buildModel({ N: 40, M: 18, prof: (u) => ({ top: top(u), bot: bot(u), w: Math.max(0.004, wid(u)) }), fins, back: v.c[0], belly: v.c[1] || v.c[0], fin: v.dfc || v.f || v.c[0], swing: 0.06 * (F.bend || 1), csLine: 0.1, shade,
    finAlpha: (u, phi, mat) => (kinds[mat - 1] === 'tail' || kinds[mat - 1] === 'dorsal' || kinds[mat - 1] === 'anal' ? 0.95 - 0.42 * phi : 0.85 - 0.4 * phi),
    features: (ctx, Fp) => { // the eye on the side we see (a fish's eye is big and wet: a dark pupil in a pale ring, a glint), the mouth's line
      const yaw = Fp.yaw; for (const sd of [1, -1]) { const vis = sd > 0 ? Math.cos(yaw) : -Math.cos(yaw); if (vis < 0.15) continue; const [px, py] = Fp.proj(x(ex), ey * hb, sd * wid(ex) * 0.9, ex), r = Math.max(0.8, Fp.scale * Math.min(hb, 0.36) * 0.07 * eyeR); /* (a deep-bodied fish's eye does not grow with its depth) */
        ctx.save(); ctx.globalAlpha = Math.min(1, vis * 2); ctx.fillStyle = v.eyec2 || '#d8ccaa'; ctx.beginPath(); ctx.ellipse(px, py, r * (0.45 + 0.55 * vis), r, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = v.eyec || '#121110'; ctx.beginPath(); ctx.ellipse(px, py, r * 0.66 * (0.45 + 0.55 * vis), r * 0.66, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,252,240,0.7)'; ctx.beginPath(); ctx.arc(px - r * 0.25, py - r * 0.3, r * 0.22, 0, Math.PI * 2); ctx.fill();
        const [mx, my] = Fp.proj(x(0.02), (top(0.02) + bot(0.02)) * 0.5 + hb * (F.mouthy || 0.04), sd * wid(0.04), 0.02), [mx2, my2] = Fp.proj(x(0.07), bot(0.07) * 0.35, sd * wid(0.07) * 0.95, 0.07);
        ctx.strokeStyle = 'rgba(20,16,12,0.55)'; ctx.lineWidth = Math.max(0.6, Fp.scale * 0.004); ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx2, my2); ctx.stroke(); ctx.restore(); } } });
}

// the model for a species, or null if its body type is not made yet (it keeps its flat drawing)
export function modelFor(sp) { return !hasBody(sp) ? null : sp.v.sq === 'humboldt' ? squidModel(sp.v) : sp.v.s === 'fish' ? fishModel(sp.v) : sharkModel(sp.v); }
