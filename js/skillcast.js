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

export const CAST_T = 1.5;
const BREAK_T = 0.55;
// each family's signs, its own first, then the ones that go with it
export const SIGNS = {
  sprint: ['legs', 'road', 'sail', 'water', 'legswater'], vigor: ['djed', 'arm', 'ka', 'ankh', 'heart'],
  dash: ['throwstick', 'legs', 'road', 'water', 'sail'], flare: ['sun', 'brazier', 'akh', 'star', 'eye'],
  echo: ['ear', 'owl', 'sky', 'water', 'star'], ironhull: ['djed', 'column', 'boat', 'house', 'shen'],
  dauntless: ['djed', 'column', 'heart', 'seat', 'shen'], breath: ['sail', 'ankh', 'water', 'heart', 'hotep'],
  mend: ['ankh', 'sa', 'heart', 'hand', 'hotep'], gust: ['sail', 'legs', 'sky', 'water', 'road'],
  temper: ['djed', 'column', 'shen', 'house', 'seat'], plunge: ['nun', 'water', 'pool', 'legswater', 'boat'],
  lookout: ['wedjat', 'eye', 'owl', 'sky', 'star'], cast: ['throwstick', 'rope', 'fish', 'basket', 'water'],
  snatch: ['hand', 'arm', 'fish', 'vulture', 'basket'], ironskin: ['djed', 'shen', 'sa', 'column', 'house'],
  calm: ['hotep', 'water', 'nfr', 'sa', 'pool'], tidecall: ['fish', 'water', 'pool', 'mouth', 'boat'],
  nacre: ['shen', 'pool', 'star', 'water', 'sa'], bloodmoon: ['night', 'eye', 'viper', 'serpent', 'sky'],
  shoal: ['fish', 'water', 'pool', 'reed', 'boat'], revel: ['nfr', 'sun', 'hotep', 'flax', 'sky'],
  siphon: ['pot', 'water', 'mouth', 'legswater', 'pool'], tidewarden: ['wedjat', 'sa', 'shen', 'ankh', 'water'],
};
const COUNT = { rare: 5, exotic: 4, legendary: 3, mythical: 2 };
const SIZE = { rare: 0.085, exotic: 0.11, legendary: 0.15, mythical: 0.2 }; // of the screen's height
export const TIER_COL = { rare: [214, 198, 168], exotic: [178, 198, 216], legendary: [146, 198, 240], mythical: [228, 240, 255] };
export function castSigns(A) {
  const list = SIGNS[A.fam] || SIGNS.flare, n = Math.max(1, (COUNT[A.tier] || 4) - (A.pure ? 1 : 0));
  return list.slice(0, n);
}
// the row's order: the family's sign in the middle, the others out to either side
const rowOrder = (n) => { const o = []; for (let i = 0; i < n; i++) o.push(i === 0 ? 0 : (i % 2 ? -1 : 1) * Math.ceil(i / 2)); return o; };
if (typeof document !== 'undefined' && document.fonts) document.fonts.load('40px Hiero').catch(() => {});
const ease = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
// a thin tapered sliver from (x, y) outward along a, its head sharp (a spark is never a dot)
function sliver(ctx, x, y, a, len, w) {
  const c = Math.cos(a), s = Math.sin(a);
  ctx.beginPath(); ctx.moveTo(x + c * len, y + s * len); ctx.lineTo(x - s * w, y + c * w); ctx.lineTo(x - c * len * 0.25, y - s * len * 0.25); ctx.lineTo(x + s * w, y - c * w); ctx.closePath(); ctx.fill();
}
// drawn on the HUD's canvas under everything else on it. cast: { t0, signs, tier } while heating; brk: the same after
// the skill fired (its signs breaking); now: g.time
export function drawCast(ctx, W, H, cast, brk, now) {
  const C = cast || brk; if (!C) return;
  const t = now - C.t0, heat = cast ? t / CAST_T : 1, out = brk ? (now - brk.at) / BREAK_T : 0;
  if (out >= 1.6) return;
  // the soft dark: in over the cast, out a little after the burst
  const dk = 0.34 * ease(Math.min(1, heat / 0.45)) * (1 - ease(out / 1.6));
  if (dk > 0.005) { ctx.fillStyle = `rgba(4,8,14,${dk.toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
  if (out >= 1) return;
  const [r, g2, b] = TIER_COL[C.tier] || TIER_COL.rare, sz = Math.round(H * (SIZE[C.tier] || 0.1)), n = C.signs.length, ord = rowOrder(n);
  const gap = Math.min(sz * 1.5, (W * 0.72) / Math.max(1, n - 1)), cy = H * 0.33 - sz * 0.25;
  // the row's places, centred as a whole (never lopsided), the family's sign in the middle place (or next to it)
  const order = [...ord].sort((p, q) => p - q), place = (i) => W / 2 + (order.indexOf(ord[i]) - (n - 1) / 2) * gap;
  ctx.save(); ctx.font = `400 ${sz}px Hiero`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = place(i), ch = HG[C.signs[i]] || '';
    const lt = t - 0.1 - Math.abs(ord[i]) * 0.14;                               // the middle one first, then outward
    let a = ease(lt / 0.4); if (a <= 0) continue;
    const beat = 0.82 + 0.18 * Math.sin(Math.max(0, lt) * 6.2 - 1.2);           // two slow pulses over the cast
    let k = 0.94 + 0.06 * beat;
    if (brk) { a *= 1 - ease(out); k *= 1 + 0.32 * ease(out); }
    const top = C.tier === 'mythical' || C.tier === 'legendary', lw = Math.max(1.5, sz * 0.045);
    ctx.save(); ctx.translate(x, cy); ctx.scale(k, k);
    // light cut into the dark: a wide soft halo of the tier's colour, a heavy stroke, then a brighter thin core
    ctx.shadowColor = `rgba(${r},${g2},${b},${(0.7 * a * beat).toFixed(3)})`; ctx.shadowBlur = sz * (top ? 0.42 : 0.3);
    ctx.strokeStyle = `rgba(${r},${g2},${b},${(0.55 * a * beat).toFixed(3)})`; ctx.lineWidth = lw * 1.9; ctx.strokeText(ch, 0, 0);
    ctx.shadowBlur = sz * 0.08; ctx.strokeStyle = `rgba(${r},${g2},${b},${(0.95 * a * beat).toFixed(3)})`; ctx.lineWidth = lw; ctx.strokeText(ch, 0, 0);
    ctx.fillStyle = `rgba(${r},${g2},${b},${(0.95 * a * beat).toFixed(3)})`; ctx.fillText(ch, 0, 0);
    ctx.shadowBlur = 0; ctx.strokeStyle = `rgba(255,255,255,${(0.35 * a * beat * (top ? 1 : 0.6)).toFixed(3)})`; ctx.lineWidth = lw * 0.35; ctx.strokeText(ch, 0, 0);
    ctx.restore();
    // breaking: thin slivers thrown out of the sign, fading
    if (brk && out < 1) { const m = 7 + (C.tier === 'mythical' ? 5 : 0); ctx.fillStyle = `rgba(${r},${g2},${b},${(0.8 * (1 - out)).toFixed(3)})`;
      for (let j = 0; j < m; j++) { const ang = j / m * Math.PI * 2 + i * 0.7 + (j % 3) * 0.21, d = sz * (0.25 + 0.9 * ease(out)) * (0.8 + (j * 37 % 10) / 25);
        sliver(ctx, x + Math.cos(ang) * d, cy + Math.sin(ang) * d, ang, sz * 0.16 * (1 - out * 0.6), Math.max(0.8, sz * 0.012)); } }
  }
  ctx.restore();
}
// Rebirth: the ankh and the scarab, starlight, rising out of the black before his eyes open (t: seconds into the wake)
export function drawRebirthSigns(ctx, W, H, t) {
  if (t > 2.6) return;
  const a = ease(t / 0.7) * (1 - ease((t - 1.6) / 1)), sz = Math.round(H * 0.17), [r, g2, b] = TIER_COL.mythical;
  if (a <= 0.01) return;
  ctx.save(); ctx.font = `400 ${sz}px Hiero`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ['ankh', 'scarab'].forEach((s, i) => { const x = W / 2 + (i ? 1 : -1) * sz * 0.8, y = H * 0.42 - ease(t / 2.6) * H * 0.03;
    ctx.shadowColor = `rgba(${r},${g2},${b},${(0.6 * a).toFixed(3)})`; ctx.shadowBlur = sz * 0.3;
    ctx.fillStyle = `rgba(${r},${g2},${b},${(0.85 * a).toFixed(3)})`; ctx.fillText(HG[s], x, y); });
  ctx.restore();
}
