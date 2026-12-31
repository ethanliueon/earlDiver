// (10.3.0, owner: "sub a bit more, diver a bit less, raising silt in a way that does not increase lag, in a way that
// physically would feel reasonable... not just in trenches, it's in the entire abyssal plain") Silt raised off a soft sea
// floor by whoever passes close over it. Fine silt lies only where the water is still: none above 1,000 m (the reef and
// the slope are swept clean), building to full by 2,500 m, and none on steep ground or rock at any depth. A submarine's
// wash raises it from within about 3 m of the floor in clouds up to a few metres across, trailing her; a diver only
// from within a metre, a small puff a kick, about a third the size. Nothing is raised at a creep; the faster, the more.
// A cloud stays where it was raised (placed in the world, moved by the clock): it swells, lifts a little, drifts with
// the wash that made it and thins over 8-12 s as it settles. No particles are simulated: three cloud pictures made once
// (soft, uneven, grained) and at most twelve clouds alive, the oldest let go early past that. Drawn before the dark is
// laid, so a cloud is seen where light falls on it and dims what lies behind it in a beam; and once more, very faintly,
// after the dark (render.js, `dim`), so a trail hanging in unlit water can just be made out, as his own outline can.
import { groundAt } from './mysteries.js'; // (10.3.3) the real surface under him: the floor, or the top of a rock shelf standing on it (silt raised from the floor under a shelf was never seen)
const MAX = 12, smooth = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
let PICS = null;
function pics() {
  if (PICS) return PICS; PICS = [];
  for (let n = 0; n < 3; n++) { const S = 192, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); let sd = 97 + n * 131; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    // a cloud is many soft billows of unequal size crowded low and wide, a few thrown higher: never one round blob
    for (let i = 0; i < 26; i++) { const lo = i < 17, px = S * (0.5 + (r() - 0.5) * (lo ? 0.62 : 0.4)), py = S * (lo ? 0.6 + r() * 0.16 : 0.34 + r() * 0.24), rr = S * (lo ? 0.11 + r() * 0.13 : 0.12 + r() * 0.1) /* the thrown billows broad and faint: small ones on top read as bubbles */, g = x.createRadialGradient(px, py, 0, px, py, rr);
      const a = (0.1 + r() * 0.13) * (lo ? 1 : 0.55); g.addColorStop(0, `rgba(255,255,255,${a.toFixed(3)})`); g.addColorStop(0.6, `rgba(255,255,255,${(a * 0.45).toFixed(3)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
    const d = x.getImageData(0, 0, S, S), p = d.data; for (let i = 0; i < p.length; i += 4) { const k = 1 + (r() - 0.5) * 0.22; p[i + 3] = Math.max(0, Math.min(255, p[i + 3] * k)); } x.putImageData(d, 0, 0); /* a grain: a clean faint gradient shows its steps */
    PICS.push(c); }
  return PICS;
}
// how much silt lies on the floor at x: by depth and by how steep the ground is
export function siltAt(W, x) { const f = W.floorAt(x), slope = Math.abs(groundAt(W, x + 3) - groundAt(W, x - 3)) / 6; return smooth(1000, 2500, f) * (1 - smooth(1.8, 3.0, slope)); } /* this sea is steep everywhere (a metre or two down a metre is its level ground); silt stops where the cliffs' painted faces begin, 2.5 down a metre */
export function siltTick(g, dt) {
  if (g.scour) for (let i = g.scour.length - 1; i >= 0; i--) { const q = g.scour[i]; q.t += dt; q.age += q.t > 1.2 ? dt : 0; if (q.age > 70) g.scour.splice(i, 1); }
  const L = g.silt || (g.silt = []); for (let i = L.length - 1; i >= 0; i--) { const c = L[i]; c.t += dt; c.x += c.vx * dt; c.vx *= Math.exp(-dt * 0.9); if (c.t >= c.life) L.splice(i, 1); }
  const e = g.earl, W = g.world; if (!W || g.mode !== 'play' || g.aboard || g.ashore || g.cabin || g.tunnel || g.frozen) return;
  const sub = e.inSub && g.sub && !g.sub.imploded ? g.sub : null, m = sub || e, f = groundAt(W, m.x), h = f - m.y, sp = Math.hypot(m.vx || 0, m.vy || 0);
  const near = sub ? 1 - smooth(1.6, 4.4, h) : 1 - smooth(0.7, 1.7, h); if (near <= 0 || h < -1) return;
  const k = siltAt(W, m.x) * near * (sub ? smooth(0.5, 3.2, sp) : smooth(0.9, 2.6, sp)); if (k <= 0.02) { g.siltAcc = 0; return; }
  g.siltAcc = (g.siltAcc || 0) + k * dt * (sub ? 2.4 : 1.1);
  if (g.siltAcc < 1) return; g.siltAcc -= 1;
  const dir = (m.vx || 0) >= 0 ? 1 : -1, back = sub ? (Math.random() < 0.35 ? -(4.2 + Math.random() * 4) /* (10.3.3) some is thrown forward under her bow, into her lower lamp's light: a trail only ever behind her in the dark was never seen */ : 0.8 + Math.random() * 3.8) /* from under her midships back to her screw: the nearer clouds are in her lower lamp's light */ : 0.7 + Math.random() * 0.4, x = m.x - dir * back, size = (sub ? 2.6 + Math.random() * 1.6 : 0.9 + Math.random() * 0.5) * (0.7 + 0.3 * k);
  if (L.length >= MAX) { let o = L[0]; for (const c of L) if (c.life - c.t < o.life - o.t) o = c; o.life = Math.min(o.life, o.t + 1.2); if (L.length >= MAX + 2) return; }
  // (10.3.3, owner: "the silt looks pasted on and not part of the ground, if anything the ground should be deforming and
  // silt might get swept higher") the floor keeps the mark of what passed: a shallow scoured streak, a shade darker with a
  // paler lip of thrown silt, that fades over about a minute; it is lengthened while the same pass goes on
  { const K = g.scour || (g.scour = []), last = K[K.length - 1], hw = sub ? 1.5 : 0.35; if (last && last.t < 1.2 && Math.abs((dir > 0 ? last.x1 : last.x0) - m.x) < 6 && last.sub === !!sub) { if (dir > 0) last.x1 = m.x; else last.x0 = m.x; last.t = 0; }
    else { K.push({ x0: m.x - hw, x1: m.x + hw, t: 0, age: 0, sub: !!sub, k }); if (K.length > 8) K.shift(); } }
  L.push({ x, y: groundAt(W, x), slope: (groundAt(W, x + 1.5) - groundAt(W, x - 1.5)) / 3, lean: sub ? -dir * (0.35 + 0.12 * sp) : -dir * 0.12, tall: sub ? 1.5 + Math.random() * 0.5 : 1, t: 0, life: 16 + Math.random() * 8 /* (10.3.3) fine silt hangs: long enough to be met again when she turns back on her own trail */, size, a: (sub ? 0.5 : 0.34) * (0.6 + 0.4 * k), vx: -dir * (sub ? 0.5 + 0.25 * sp : 0.15), pic: (Math.random() * 3) | 0, flip: Math.random() < 0.5 ? -1 : 1, col: null });
}
// the floor's own colour for the depth is given by the renderer (`col`: [r, g, b]); the cloud is a little paler than it
export function drawSilt(ctx, g, S, Sy, ppm, col, W, H, dim) {
  const Wd = g.world, K = g.scour;
  if (!dim && K && K.length && Wd) { ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';   // the scoured streaks, lying in the floor's own surface
    for (const q of K) { const X0 = S(q.x0), X1 = S(q.x1); if (X1 < -20 || X0 > W + 20) continue; const fade = Math.max(0, 1 - q.age / 70) * Math.min(1, (q.x1 - q.x0) / 2), d = q.sub ? 0.3 : 0.12;
      const path = (off) => { ctx.beginPath(); let first = true; for (let x = Math.max(q.x0, (0 - 20) / ppm + (q.x0 - X0 / ppm)); x <= q.x1 + 0.01; x += 0.5) { const px = S(x), py = Sy(groundAt(Wd, x) + off + Math.sin(x * 1.7) * 0.03); if (px < -30) continue; if (px > W + 30) break; if (first) { ctx.moveTo(px, py); first = false; } else ctx.lineTo(px, py); } };
      path(d * 0.55); ctx.strokeStyle = `rgba(8,8,8,${(0.2 * fade).toFixed(3)})`; ctx.lineWidth = Math.max(1.5, d * 1.5 * ppm); ctx.stroke();              // the trough: the floor a shade down
      path(-0.03); ctx.strokeStyle = `rgba(${Math.min(255, col[0] + 40)},${Math.min(255, col[1] + 38)},${Math.min(255, col[2] + 34)},${(0.14 * fade).toFixed(3)})`; ctx.lineWidth = Math.max(1, 0.07 * ppm); ctx.stroke(); }   // its lip, silt thrown aside
    ctx.restore(); }
  const L = g.silt; if (!L || !L.length) return; const P = pics(); ctx.save();
  for (const c of L) { const q = c.t / c.life, grow = 0.45 + 0.75 * (1 - Math.pow(1 - Math.min(1, c.t / 3.2), 2)) + 0.25 * q, w = c.size * grow * 1.55 * ppm, tall = (c.tall || 1) * (0.55 + 0.45 * Math.min(1, c.t / 1.6)), hgt = w * 0.78 * tall, X = S(c.x), Y = Sy(c.y);
    if (X + w < 0 || X - w > W || Y - hgt > H || Y + hgt < 0) continue;
    const al = c.a * Math.min(1, c.t / 0.7) * Math.pow(1 - q, 1.25) * (dim || 1); if (al <= 0.004) continue;
    if (!c.tint || c.tintKey !== col.join()) { const t = document.createElement('canvas'); t.width = t.height = 192; const x = t.getContext('2d'); x.drawImage(P[c.pic], 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = `rgb(${Math.min(255, col[0] * 1.05) | 0},${Math.min(255, col[1] * 1.05) | 0},${Math.min(255, col[2] * 1.04) | 0})`; x.fillRect(0, 0, 192, 192); c.tint = t; c.tintKey = col.join(); }
    ctx.save(); ctx.translate(X, Y); ctx.transform(1, Math.max(-0.45, Math.min(0.45, c.slope || 0)), 0, 1, 0, 0);   // it lies to the floor's own slope
    // rooted: a wide low skirt of the same silt spreading along the ground under it, its foot sunk into the floor's line
    { const sw = w * (1.25 + 0.5 * q), sh = Math.max(3, 0.34 * c.size * ppm), g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, sw / 2); const cc = `${(col[0] * 0.9) | 0},${(col[1] * 0.9) | 0},${(col[2] * 0.9) | 0}`;
      g2.addColorStop(0, `rgba(${cc},${Math.min(0.6, al * 0.9).toFixed(3)})`); g2.addColorStop(0.55, `rgba(${cc},${(al * 0.4).toFixed(3)})`); g2.addColorStop(1, `rgba(${cc},0)`); ctx.save(); ctx.scale(1, sh / (sw / 2)); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, 0, sw / 2, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    ctx.globalAlpha = Math.min(0.85, al * 1.75); /* (10.3.3) thin enough that a lamp close by lights it without burning it white */ ctx.transform(1, 0, Math.max(-0.55, Math.min(0.55, c.lean || 0)) * Math.min(1, c.t / 1.2), 1, 0, 0);   // swept back with the wash that threw it, taller the harder it was thrown
    ctx.scale(c.flip, 1); ctx.drawImage(c.tint, -w / 2, -hgt * 0.8, w, hgt); ctx.restore(); }
  ctx.restore();
}
