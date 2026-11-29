// (7.13.0, owner) the body types for body3d.js, each drawn from real animals (reference: grey reef, blue and great white
// sharks seen side on, from above and head on; Humboldt squid footage). Lengths are in body lengths, x from -0.5 (nose) to
// +0.5 (the tail's root); the tail fin reaches past it. A species gives its colours and a few proportions; the type does the rest.
import { buildModel, curve, finSheet } from './body3d.js';

const C = Math.cos, S = Math.sin;
// ---- the sharks: a conical snout, the body deepest a third of the way back, a slim peduncle; fins as stiff curved blades
export function sharkModel(v, o = {}) {
  const hk = (o.h ?? 1) * 1.25, snout = o.snout ?? 1; // depth, snout length
  const top = curve([[0, -0.004], [0.04 * snout, -0.03 * hk], [0.12, -0.062 * hk], [0.3, -0.082 * hk], [0.5, -0.072 * hk], [0.72, -0.045 * hk], [0.9, -0.024 * hk], [1, -0.018 * hk]]);
  const bot = curve([[0, 0.006], [0.05 * snout, 0.026 * hk], [0.15, 0.05 * hk], [0.34, 0.064 * hk], [0.55, 0.05 * hk], [0.78, 0.03 * hk], [1, 0.016 * hk]]);
  const wid = curve([[0, 0.004], [0.04 * snout, 0.04], [0.14, 0.064], [0.3, 0.072], [0.5, 0.06], [0.75, 0.034], [0.92, 0.018], [1, 0.012]]);
  const at = (u, side) => side < 0 ? top(u) : bot(u), x = (u) => u - 0.5;
  const fins = [];
  // first dorsal: tall, its front edge convex, the back cut in to a free rear tip
  { const a = o.d1 ?? 0.34, w = 0.15, h = (o.d1h ?? 0.14) * hk; fins.push(finSheet([x(a), top(a) + 0.006, 0], [x(a + w), top(a + w) + 0.006, 0], [x(a + w * 1.05), top(a + w * 0.7) - h, 0], { cut: 0.42, bulge: 0.2, n: 14 })); }
  // second dorsal and anal: small
  fins.push(finSheet([x(0.78), top(0.78) + 0.004, 0], [x(0.84), top(0.84) + 0.004, 0], [x(0.86), top(0.82) - 0.03 * hk, 0], { cut: 0.3 }));
  fins.push(finSheet([x(0.79), bot(0.79) - 0.004, 0], [x(0.85), bot(0.85) - 0.004, 0], [x(0.87), bot(0.83) + 0.028 * hk, 0], { cut: 0.3 }));
  // pelvics, one each side, low and back
  for (const sd of [1, -1]) fins.push(finSheet([x(0.6), bot(0.6) - 0.01, sd * 0.03], [x(0.66), bot(0.66) - 0.006, sd * 0.022], [x(0.69), bot(0.64) + 0.03, sd * 0.05], { cut: 0.25 }));
  // pectorals: long blades from low on the flank, swept back, down and out (a shark's planes)
  { const pl = (o.pec ?? 0.2), a = 0.22; for (const sd of [1, -1]) fins.push(finSheet([x(a), bot(a) - 0.022, sd * 0.05], [x(a + 0.08), bot(a + 0.08) - 0.014, sd * 0.046], [x(a + 0.08) + pl * 0.62, bot(a) + pl * 0.42, sd * (0.05 + pl * 0.55)], { cut: 0.32, bulge: 0.14, n: 14 })); }
  // the tail: the upper lobe long and swept up and back, a notch below its tip; the lower lobe shorter (heterocercal)
  { const ty = (top(1) + bot(1)) / 2, up = o.tailUp ?? 0.3, lo = o.tailLo ?? 0.15;
    // (the upper lobe a broad curved blade: its leading edge high and gently convex, its trailing edge well behind and below)
    fins.push({ lead: (k) => [0.47 + k * up * 0.84, ty - 0.016 - k * up * 0.55 - Math.sin(k * Math.PI) * 0.012, 0], trail: (k) => [0.5 + k * up * 0.84 + Math.sin(k * Math.PI) * 0.035 * (1 - k), ty + 0.03 - k * up * 0.47 + Math.sin(k * Math.PI) * 0.03, 0], mat: 1, n: 16 });
    fins.push({ lead: (k) => [0.49 + k * lo * 0.7, ty + 0.012 + k * lo * 0.7, 0], trail: (k) => [0.52 + k * lo * 0.7 - Math.sin(k * Math.PI) * 0.03, ty + 0.002 + k * lo * 0.55, 0], mat: 1, n: 10 }); }
  return buildModel({ N: 46, M: 22, prof: (u) => ({ top: top(u), bot: bot(u), w: wid(u) }), fins, back: v.c[0], belly: v.belly || v.c[1] || '#d8d4c8', fin: v.f || v.c[0], swing: 0.05, csLine: 0.08, finEdge: true,
    features: (ctx, F) => { // the eye on the side we see, small and black with a glint; five gill slits behind it
      const yaw = F.yaw, sideVis = (z) => (z > 0 ? Math.cos(yaw) : -Math.cos(yaw));
      for (const sd of [1, -1]) { const vis = sideVis(sd); if (vis < 0.12) continue; const u = 0.075, [px, py] = F.proj(x(u), top(u) * 0.35, sd * wid(u) * 0.86, u), r = Math.max(0.8, F.scale * 0.0085);
        ctx.save(); ctx.globalAlpha = Math.min(1, vis * 2); ctx.fillStyle = '#0c0d0e'; ctx.beginPath(); ctx.ellipse(px, py, r * (0.5 + 0.5 * vis), r * 0.85, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(230,236,236,0.7)'; ctx.beginPath(); ctx.arc(px - r * 0.25, py - r * 0.3, r * 0.28, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(20,24,26,0.45)'; ctx.lineWidth = Math.max(0.6, F.scale * 0.0028);
        for (let k = 0; k < 5; k++) { const ug = 0.155 + k * 0.022, [ax, ay] = F.proj(x(ug), top(ug) * 0.1, sd * wid(ug) * 0.98, ug), [bx, by] = F.proj(x(ug + 0.004), bot(ug) * 0.62, sd * wid(ug) * 0.9, ug); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo((ax + bx) / 2 + F.scale * 0.003, (ay + by) / 2, bx, by); ctx.stroke(); }
        ctx.restore(); } } });
}
