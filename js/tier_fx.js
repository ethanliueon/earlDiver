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
import { glint } from './scrolls.js';

export const SKY = [150, 212, 240];
// x, y: the sign's middle as a fraction of the picture; s: its height as a fraction of the picture's height; r: its turn
// (radians: the sign follows the part it is cut into, a grip's line, a blade's root); n: the sign's name (js/hiero.js)
export const LEG_MARKS = {
  gulper: [{ x: 0.345, y: 0.436, s: 0.048, r: -0.12, n: 'mouth' }],
  choirveil: [{ x: 0.425, y: 0.438, s: 0.048, r: -0.1, n: 'ear' }],
  lanternmesh: [{ x: 0.3, y: 0.392, s: 0.046, r: -0.08, n: 'sun' }],
  hagnet: [{ x: 0.335, y: 0.402, s: 0.05, r: -0.06, n: 'djed' }, { x: 0.385, y: 0.404, s: 0.048, r: -0.06, n: 'water' }],
  stillwater: [{ x: 0.355, y: 0.378, s: 0.048, r: -0.05, n: 'nun' }],
  oldnet: [{ x: 0.35, y: 0.398, s: 0.046, r: -0.1, n: 'ankh' }],
  oarcrest: [{ x: 0.5, y: 0.43, s: 0.1, r: 0.0, n: 'fish' }, { x: 0.5, y: 0.56, s: 0.09, r: 0.02, n: 'water' }],
  pinions: [{ x: 0.245, y: 0.375, s: 0.058, r: 0, n: 'sail' }, { x: 0.245, y: 0.535, s: 0.058, r: 0, n: 'sail' }],
  glasswing: [{ x: 0.22, y: 0.395, s: 0.055, r: 0, n: 'sail' }, { x: 0.22, y: 0.555, s: 0.05, r: 0, n: 'water' }],
  blacklung: [{ x: 0.3, y: 0.505, s: 0.11, r: 0, n: 'ankh' }, { x: 0.66, y: 0.505, s: 0.11, r: 0, n: 'djed' }],
  whalefall: [{ x: 0.47, y: 0.415, s: 0.06, r: 0, n: 'ka' }, { x: 0.47, y: 0.56, s: 0.06, r: 0, n: 'ankh' }],
  ventheart: [{ x: 0.33, y: 0.5, s: 0.1, r: 0.05, n: 'sun' }],
  broodpouch: [{ x: 0.47, y: 0.48, s: 0.1, r: 0, n: 'ankh' }],
  stomach: [{ x: 0.6, y: 0.52, s: 0.1, r: 0.05, n: 'mouth' }],
  eelpurse: [{ x: 0.4, y: 0.52, s: 0.075, r: 0, n: 'shen' }, { x: 0.62, y: 0.52, s: 0.075, r: 0, n: 'fish' }],
  oldskin: [{ x: 0.3, y: 0.48, s: 0.1, r: 0, n: 'djed' }],
  abyssalhide: [{ x: 0.3, y: 0.47, s: 0.1, r: 0, n: 'sa' }],
  hagmantle: [{ x: 0.3, y: 0.44, s: 0.1, r: 0, n: 'shen' }],
  barreleye: [{ x: 0.38, y: 0.53, s: 0.1, r: 0, n: 'wedjat' }],
  flashlightfish: [{ x: 0.465, y: 0.53, s: 0.08, r: 0, n: 'sun' }],
  h_angel: [{ x: 0.42, y: 0.63, s: 0.09, r: 0, n: 'ankh' }, { x: 0.53, y: 0.64, s: 0.09, r: 0, n: 'shen' }],
  h_abyss: [{ x: 0.41, y: 0.66, s: 0.09, r: 0, n: 'wedjat' }],
  h_june: [{ x: 0.47, y: 0.66, s: 0.085, r: 0, n: 'sun' }],
};

let LIT = SKY; const sky = (a) => `rgba(${LIT[0]},${LIT[1]},${LIT[2]},${a})`;

// one sign cut into what is under it: drawn only where the item is (its own pixels), never on the background
function cutSign(ctx, W, H, m, lit) {
  const ch = HG[m.n]; if (!ch) return;
  const fs = Math.max(8, m.s * H), cx = m.x * W, cy = m.y * H, off = Math.max(0.6, fs * 0.05);
  const L = document.createElement('canvas'); L.width = W; L.height = H; const x = L.getContext('2d');
  const sign = (dx, dy, col) => { x.save(); x.translate(cx + dx, cy + dy); x.rotate(m.r || 0); x.font = `${fs}px Hiero`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(ch, 0, 0); x.strokeStyle = col; x.lineWidth = Math.max(0.8, fs * 0.045); x.lineJoin = 'round'; x.strokeText(ch, 0, 0); x.restore(); }; /* filled and stroked: the font draws its signs as line art, so the cut is given a groove's width */
  sign(off, off, 'rgba(236,230,212,0.55)');      // the lip of the groove's lower-right wall, catching the light
  sign(0, 0, 'rgba(18,15,12,0.82)');              // the groove, its floor in shade
  sign(-off * 0.5, -off * 0.5, 'rgba(4,3,2,0.45)'); // its upper-left wall, deepest
  if (lit) { x.save(); x.globalCompositeOperation = 'lighter'; sign(0, 0, sky(0.16)); x.restore(); } // a faint light from inside: a glow at the groove's floor, never a lamp
  // grime in the groove: broken here and there
  x.save(); x.globalCompositeOperation = 'destination-out'; let sd = Math.round(cx * 7 + cy * 13); const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 6; i++) { x.fillStyle = `rgba(0,0,0,${(0.25 + rnd() * 0.35).toFixed(2)})`; x.beginPath(); x.arc(cx + (rnd() - 0.5) * fs * 0.8, cy + (rnd() - 0.5) * fs * 0.9, fs * (0.05 + rnd() * 0.08), 0, Math.PI * 2); x.fill(); }
  x.restore();
  // only on the item: on a plain picture (its corners clear) the cut is kept where the picture is solid; on a picture
  // with its sweep behind it the sign's hand-placed spot, on a solid part, keeps it on the item
  const plain = (() => { try { return ctx.getImageData(1, 1, 1, 1).data[3] < 10; } catch (e) { return false; } })();
  if (plain) { x.save(); x.globalCompositeOperation = 'destination-in'; x.drawImage(ctx.canvas, 0, 0, W, H); x.restore(); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L, 0, 0); ctx.restore();
  if (lit) { // the light from the groove spills a little onto the surface round it, nothing more
    const g = document.createElement('canvas'); g.width = W; g.height = H; const gx = g.getContext('2d'); gx.filter = `blur(${Math.max(1, fs * 0.12)}px)`; gx.save(); gx.translate(cx, cy); gx.rotate(m.r || 0); gx.font = `${fs}px Hiero`; gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.fillStyle = sky(0.32); gx.fillText(ch, 0, 0); gx.restore();
    gx.filter = 'none'; if (plain) { gx.globalCompositeOperation = 'destination-in'; gx.drawImage(ctx.canvas, 0, 0, W, H); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.drawImage(g, 0, 0); ctx.restore(); }
}

// sky-blue slivers on the item's own edges: read from its pixels, so they follow its shape
export function edgeSparks(ctx, W, H, seed, n = 9) {
  let d; try { d = ctx.getImageData(0, 0, W, H).data; } catch (e) { return; }
  const A = (x, y) => d[(y * W + x) * 4 + 3], pts = [];
  for (let y = 3; y < H - 3; y += 3) for (let x = 3; x < W - 3; x += 3) { const a = A(x, y); if (a > 180 && (A(x - 3, y) < 40 || A(x + 3, y) < 40 || A(x, y - 3) < 40 || A(x, y + 3) < 40)) pts.push([x, y]); }
  if (!pts.length) return; let sd = seed; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const lt = [Math.round(SKY[0] * 0.7 + 255 * 0.3), Math.round(SKY[1] * 0.7 + 255 * 0.3), Math.round(SKY[2] * 0.7 + 255 * 0.3)];
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const [px, py] = pts[Math.floor(rnd() * pts.length)]; glint(ctx, px, py, Math.max(3, H * (0.018 + rnd() * 0.02)), 0.5 + rnd() * 0.4, (rnd() - 0.5) * 0.5, lt); }
  ctx.restore();
}

// the cut alone, in a given light (the tier clip uses it for exotic as well): col [r, g, b] or null for no light
export function cutMarks(ctx, W, H, marks, col) { const keep = LIT; if (col) LIT = col; for (const m of marks) cutSign(ctx, W, H, m, !!col); LIT = keep; }

// called by pictureOf once an item's picture is painted (plain or on its sweep): the legendaries' finish
export function tierFinish(ctx, W, H, kind, v) {
  const id = v && typeof v === 'object' ? v.id : v; const rar = v && typeof v === 'object' ? v.rarity : null;
  const marks = LEG_MARKS[id]; if (!marks && rar !== 'legendary') return;
  if (marks) for (const m of marks) cutSign(ctx, W, H, m, true);
}
