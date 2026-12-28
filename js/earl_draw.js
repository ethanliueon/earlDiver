// Earl, the submersible and the boat. All drawn in local pixel space.
import { drawHelmet } from './helmets.js'; // (7.38.0)
import { paintSquidGun } from './squidgun.js'; // (8.4.0)
import { TAU, clamp, lerp, shade } from './util.js';
import { drawNet, drawSlurp, drawBeltBag, drawTagger, drawCamera } from './tools_draw.js';
import { drawSpecies } from './creatures_draw.js';

let SUIT = '#141619', SUIT_HI = '#2a2f35', SUIT_PANEL = '#24282d', SUIT_SEAM = '#33383e';
let GLOVE = '#0d0e10', BCD = '#23272c', WEBBING = '#3a3d41';
// each suit's colours: [suit, highlight, panel, seam, glove]
export const SUIT_LOOK = {
  wet: ['#1a1d21', '#3c434b', '#2d3339', '#2f7480', '#0f1012'], // charcoal neoprene, grey panels, a teal trim
  skin: ['#10223a', '#2a4a6e', '#163050', '#3a5a80', '#0b1626'],
  dry: ['#1a1b1d', '#34363a', '#b8501e', '#c86a30', '#121314'],
  chain: ['#1a1c1f', '#4a4e54', '#2a2d31', '#3a3e44', '#121315'],
  rebreather: ['#16191a', '#2c3236', '#2e3a2a', '#42503a', '#0e1011'],
  hard: ['#8c6c36', '#b39258', '#6a5028', '#4e3a1a', '#3a3a3a'], // (5.11.4) aged brass, not bright gold
};

// (2.8.1) a Legendary tank on his back: a living swim bladder, two cylinders of whalebone, or a warm vent-stone
export function drawSpecialTank(ctx, u, TL, t) {
  ctx.save();
  if (TL.fx === 'paint') {
    // (3.0.0) a painted (or copper, or brass) cylinder, or two side by side: bands, rivets, a stencil, its valve
    const n = TL.n || 1, B = TL.body;
    for (let i = 0; i < n; i++) {
      const y0 = (n === 2 ? -19 + i * 6.5 : -17.5) * u, hh = (n === 2 ? 6 : 11.5) * u, g = ctx.createLinearGradient(0, y0, 0, y0 + hh);
      g.addColorStop(0, B[1]); g.addColorStop(0.3, B[0]); g.addColorStop(0.65, B[1]); g.addColorStop(1, B[2]);
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-2 * u, y0, 32 * u, hh, hh / 2); ctx.fill();
      ctx.fillStyle = TL.band; ctx.fillRect(21 * u, y0, 2.2 * u, hh); if (TL.twin) ctx.fillRect(17.5 * u, y0, 1.2 * u, hh);
      if (TL.rivets) { ctx.fillStyle = 'rgba(30,20,10,0.55)'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc((2 + k * 4.4) * u, y0 + hh * 0.18, 0.35 * u, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc((2 + k * 4.4) * u, y0 + hh * 0.82, 0.35 * u, 0, TAU); ctx.fill(); } }
      ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(1 * u, y0 + hh * 0.2, 26 * u, hh * 0.12);
      if (TL.label && i === 0) { ctx.fillStyle = 'rgba(20,18,14,0.7)'; ctx.font = `bold ${Math.max(5, 3.4 * u)}px monospace`; ctx.fillText(TL.label, 6 * u, y0 + hh * 0.72); }
    }
    ctx.fillStyle = '#17191b'; ctx.beginPath(); ctx.roundRect(29 * u, -15 * u, 4.5 * u, 6.5 * u, 1 * u); ctx.fill(); // valve
    ctx.fillStyle = '#3e4347'; ctx.beginPath(); ctx.arc(33.5 * u, -11.5 * u, 1.8 * u, 0, TAU); ctx.fill();
  } else if (TL.fx === 'lung') {
    const g = ctx.createRadialGradient(14 * u, -14 * u, 1 * u, 14 * u, -12 * u, 18 * u); g.addColorStop(0, '#2a4a34'); g.addColorStop(0.6, '#10241a'); g.addColorStop(1, '#050c08');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(14 * u, -12 * u, 17 * u + Math.sin(t * 1.4) * 0.6 * u, 6.4 * u + Math.sin(t * 1.4) * 0.5 * u, 0, 0, TAU); ctx.fill(); // it breathes
    ctx.strokeStyle = 'rgba(90,140,100,0.45)'; ctx.lineWidth = 0.4 * u;
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(0, -12 * u); ctx.bezierCurveTo(8 * u, (-16 + k * 2) * u, 18 * u, (-9 - k * 2) * u, (28 - k) * u, (-13 + k * 1.5) * u); ctx.stroke(); }
  } else if (TL.fx === 'bone') {
    for (const [y0, h] of [[-18, 5.6], [-12.2, 5.6]]) {
      const g = ctx.createLinearGradient(0, y0 * u, 0, (y0 + h) * u); g.addColorStop(0, '#d8ccb0'); g.addColorStop(0.35, '#f4ecd8'); g.addColorStop(1, '#8a7e64');
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-1 * u, y0 * u, 31 * u, h * u, 2.8 * u); ctx.fill();
      ctx.fillStyle = 'rgba(90,70,40,0.35)'; for (let k = 4; k < 28; k += 5) ctx.fillRect(k * u, y0 * u, 0.6 * u, h * u); // the growth rings of the bone
    }
    ctx.fillStyle = '#c8a050'; ctx.beginPath(); ctx.roundRect(28 * u, -16 * u, 4.5 * u, 8 * u, 1 * u); ctx.fill();

  } else if (TL.fx === 'vent') {
    const g = ctx.createLinearGradient(0, -18 * u, 0, -6 * u); g.addColorStop(0, '#3a3430'); g.addColorStop(0.5, '#1e1a18'); g.addColorStop(1, '#0c0a08');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-1 * u, -16 * u); ctx.lineTo(8 * u, -18 * u); ctx.lineTo(20 * u, -17.5 * u); ctx.lineTo(31 * u, -15 * u); ctx.lineTo(31 * u, -7.5 * u); ctx.lineTo(18 * u, -6 * u); ctx.lineTo(4 * u, -6.5 * u); ctx.closePath(); ctx.fill();
    const fl = 0.75 + 0.25 * Math.sin(t * 2.3); ctx.strokeStyle = `rgba(200,${Math.round(90 + 30 * fl)},50,${0.6 * fl})`; ctx.lineWidth = 0.5 * u; // the warmth in its cracks
    ctx.beginPath(); ctx.moveTo(3 * u, -14 * u); ctx.lineTo(9 * u, -11 * u); ctx.lineTo(14 * u, -13 * u); ctx.lineTo(21 * u, -9 * u); ctx.moveTo(14 * u, -13 * u); ctx.lineTo(17 * u, -16 * u); ctx.moveTo(24 * u, -14 * u); ctx.lineTo(28 * u, -10 * u); ctx.stroke();
  }
  ctx.restore();
}

// A tapered limb segment with rounded ends (reads as flesh in a wetsuit, not a stick).
// Shaded across its width (lit from his back, shadowed on his front), so it reads round.
function seg(ctx, x0, y0, x1, y1, w0, w1, col, shade = true) {
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  if (shade) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = Math.max(w0, w1) / 2;
    const g = ctx.createLinearGradient(mx - nx * w, my - ny * w, mx + nx * w, my + ny * w);
    g.addColorStop(0, col === SUIT ? SUIT_HI : col); g.addColorStop(0.45, col); g.addColorStop(1, '#050607');
    ctx.fillStyle = g;
  } else ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2);
  ctx.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2);
  ctx.arc(x1, y1, w1 / 2, a + Math.PI / 2, a - Math.PI / 2, true);
  ctx.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2);
  ctx.arc(x0, y0, w0 / 2, a - Math.PI / 2, a + Math.PI / 2, true);
  ctx.closePath(); ctx.fill();
}
const at = (x, y, a, l) => [x + Math.cos(a) * l, y + Math.sin(a) * l];

// Earl lies along +x (head at +x); his back (tank side) is -y, his front is +y.
// L = his height in pixels. moving 0..1 blends an upright idle pose into a swimming pose.
// gear (optional): { kind: 'net'|'slurp', tier, sweep: 0..1 while in use (else null), t,
//   catchSp: a fish in the net, held: a fish in the slurp gun, bag: [{col}] for the belt bag }
// (6.7.0) the diver's look (the creator's choice, P.look), set when a diver is loaded
import { drawFace, lookOf, SKINS } from './face_draw.js';
export let DIVER_LOOK = lookOf(null);
export function setDiverLook(L) { DIVER_LOOK = lookOf(L); }
export function drawEarl(ctx, L, kick, moving, lampCol, rim, gear) {
  const u = L / 100;
  const look = Array.isArray(gear && gear.suit) ? gear.suit : SUIT_LOOK[(gear && gear.suit) || 'wet'] || SUIT_LOOK.wet; // (2.8.0: a Rare-and-up suit brings its own colours)
  [SUIT, SUIT_HI, SUIT_PANEL, SUIT_SEAM, GLOVE] = look;
  const m = moving;
  const stK = 1 - 0.55 * Math.min(1, (gear && gear.stiff) || 0); // (7.9.1, owner) in thick water: short, stiff strokes

  // ---------- legs (drawn far leg first) ----------
  // Knees only ever bend backwards (towards -y), and the legs stay close to the line of the body.
  const hipX = -7 * u;
  // (7.9.7, owner) in the mush each limb keeps its own place in the stroke (held by the ice, then snapping back) and is
  // shoved about by it: gear.ice is [far leg, far arm, near leg, near arm], each { off, jit }
  const IC = gear && gear.ice, lk = (i) => (IC ? IC[i].off : 0), lj = (i) => (IC ? IC[i].jit : 0);
  const leg = (phase, near) => {
    const li = near ? 2 : 0, s = Math.sin(kick + lk(li) + phase);
    // Local frame: +y is his front, -y his back. A thigh angle just under PI swings the knee
    // slightly forward; the shin then bends back from the knee (angle increases), like a real leg.
    let thighA = Math.PI - (1 - m) * 0.14 - 0.02 + s * (0.04 + 0.15 * m) * stK + lj(li) * 0.5;
    let bend = (1 - m) * 0.26 + m * (0.04 + Math.max(0, -s) * 0.26 * stK);      // knee flexion, on the up-stroke
    if (gear && gear.walk != null) {
      // walking on deck (2.5.0): the thigh swings forward and back; the knee bends as the foot comes
      // through, and the leg is nearly straight while it carries his weight
      const w = gear.walk, ph = kick + phase;
      thighA = Math.PI - 0.01 - Math.sin(ph) * 0.42 * w;
      bend = 0.05 + w * Math.max(0, Math.cos(ph)) * 0.75;
    } else if (gear && gear.climb != null) {
      // on the ladder: one knee comes up to the next rung while the other leg stands on its rung
      const lift = (Math.sin(gear.climb + phase) * 0.5 + 0.5);
      thighA = Math.PI - 0.15 - lift * 1.15;
      bend = 0.2 + lift * 1.35;
    }
    if (!near && gear && gear.land) thighA -= 0.09; // (4.0.0) standing, the far foot a little ahead: both boots show
    if (!near && !(gear && (gear.land || gear.walk != null || gear.climb != null))) thighA += 0.05; // and both fins in the water
    if (gear && gear.stance) { thighA += near ? -0.13 * gear.stance : 0.11 * gear.stance; bend += (near ? 0.05 : 0.12) * gear.stance; } // (7.38.0, owner) on the bag's stand the legs a little apart, the near one forward, the far knee softer: standing at ease, not a post
    const shinA = thighA + bend;
    const hx = hipX, hy = near ? 1.6 * u : -1.2 * u;
    const [kx, ky] = at(hx, hy, thighA, 25 * u);
    const [ax, ay] = at(kx, ky, shinA, 23 * u);
    const col = near ? SUIT : '#0d0e11';
    seg(ctx, hx, hy, kx, ky, 11 * u, 8 * u, col);
    seg(ctx, kx, ky, ax, ay, 8 * u, 5 * u, col);
    // calf muscle
    const [cx, cy] = at(kx, ky, shinA, 7 * u);
    // calf muscle bulges on the back of the shin
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx - Math.sin(shinA) * 1.1 * u, cy + Math.cos(shinA) * 1.1 * u, 6 * u, 4.2 * u, shinA, 0, Math.PI * 2); ctx.fill();
    if (near) {
      // knee pad + side seam, visible when lit
      ctx.fillStyle = SUIT_PANEL; ctx.beginPath(); ctx.ellipse(kx, ky + 1.5 * u, 4 * u, 3 * u, thighA, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = SUIT_SEAM; ctx.lineWidth = 0.6 * u;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.lineTo(ax, ay); ctx.stroke();
      // dive knife strapped to the inside of the calf
      const [k1x, k1y] = at(kx, ky, shinA, 9 * u), [k2x, k2y] = at(kx, ky, shinA, 17 * u);
      ctx.strokeStyle = '#3c4044'; ctx.lineWidth = 2 * u; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(k1x, k1y + 2.2 * u); ctx.lineTo(k2x, k2y + 1.4 * u); ctx.stroke();
      ctx.strokeStyle = '#1c1e20'; ctx.lineWidth = 0.9 * u;
      for (const t of [11, 15]) { const [bx, by] = at(kx, ky, shinA, t * u); ctx.beginPath(); ctx.moveTo(bx, by - 2.6 * u); ctx.lineTo(bx, by + 3 * u); ctx.stroke(); }
    }
    if (gear && gear.land) {
      // on deck or in the cabin: rubber deck boots instead of fins - a shaft to mid-calf, a heel, a toe
      // pointing to his front, a thick dark sole
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(shinA); ctx.scale(1, -1); // (the shin points back down his body: mirrored, so the toe is to his front)
      const bc = near ? '#4a5a3a' : '#3a4730', bs = near ? '#1c1d1a' : '#151613'; // (4.0.0) the far boot a shade darker, not lost in the dark
      ctx.fillStyle = bc; ctx.beginPath(); ctx.roundRect(-11 * u, -4.6 * u, 14 * u, 9.2 * u, 2 * u); ctx.fill(); // the shaft
      ctx.beginPath(); ctx.moveTo(-1 * u, -4.6 * u); ctx.quadraticCurveTo(2 * u, -5 * u, 3 * u, -3 * u); ctx.lineTo(3.4 * u, 9.5 * u); ctx.quadraticCurveTo(1 * u, 11 * u, -1.5 * u, 10.5 * u); ctx.lineTo(-1.5 * u, -4.6 * u); ctx.fill(); // the foot, toward his front
      ctx.fillStyle = bs; ctx.fillRect(3 * u, -4.6 * u, 1.8 * u, 15.4 * u); // the sole
      ctx.fillStyle = near ? 'rgba(220,210,170,0.5)' : 'rgba(120,110,90,0.4)'; ctx.fillRect(-11 * u, -4.6 * u, 1.4 * u, 9.2 * u); // the turned-down top
      ctx.restore();
      return;
    }
    // fin: foot pocket + long blade continuing the line of the shin, flexing with the kick
    const flex = -s * (0.12 + 0.3 * m);
    // (8.9.5, owner: "in the cage the character is like no fins... attached to a weight") a prisoner's foot: the suit's
    // sock, toes pointed, no fin; on the near ankle the iron of his chain, and where it is on the screen is kept
    // (gear.ankleAt) so the chain can be drawn to it
    if (gear && gear.noFins) { ctx.save(); ctx.translate(ax, ay); ctx.rotate(shinA + 0.04);
      ctx.fillStyle = near ? '#24272b' : '#191b1e'; ctx.beginPath(); ctx.moveTo(-1.5 * u, -2.6 * u); ctx.quadraticCurveTo(6 * u, -3.2 * u, 11.5 * u, -0.6 * u); ctx.quadraticCurveTo(12.4 * u, 0.9 * u, 10.5 * u, 1.5 * u); ctx.quadraticCurveTo(4 * u, 2.9 * u, -1.5 * u, 2.5 * u); ctx.closePath(); ctx.fill();
      if (near && gear.shackle) { ctx.fillStyle = '#0c0e0e'; ctx.fillRect(-4.1 * u, -3.7 * u, 3.2 * u, 7.4 * u); const sg = ctx.createLinearGradient(0, -3.4 * u, 0, 3.4 * u); sg.addColorStop(0, '#7c837c'); sg.addColorStop(0.45, '#4c524e'); sg.addColorStop(1, '#262a28'); ctx.fillStyle = sg; ctx.fillRect(-3.7 * u, -3.3 * u, 2.4 * u, 6.6 * u); ctx.fillStyle = 'rgba(132,74,40,0.5)'; ctx.fillRect(-3.7 * u, 0.6 * u, 2.4 * u, 1.3 * u);
        const M = ctx.getTransform(), q = new DOMPoint(-2.5 * u, 3.6 * u).matrixTransform(M); gear.ankleAt = [q.x, q.y]; }
      ctx.restore(); return; }
    // pointed foot: the fin carries straight on from the shin, so the leg reads as one long line
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(shinA + 0.04);
    ctx.fillStyle = near ? '#1d2024' : '#17191d';
    ctx.beginPath(); ctx.ellipse(3 * u, 0, 6 * u, 3.2 * u, 0, 0, Math.PI * 2); ctx.fill(); // foot pocket
    ctx.fillStyle = WEBBING; ctx.fillRect(-1 * u, -2.9 * u, 1.4 * u, 5.4 * u); // heel strap
    const FL = gear && gear.finLook, bg = ctx.createLinearGradient(6 * u, 0, 34 * u, 0);
    if (FL && FL.len && FL.len !== 1) { ctx.translate(6 * u, 0); ctx.scale(FL.len, 1); ctx.translate(-6 * u, 0); } // (7.38.0) the blade as long as the worn fin's kind (long and free-diving fins longer, jet fins shorter)
    if (FL) { bg.addColorStop(0, FL.c[0]); bg.addColorStop(0.6, FL.c[1]); bg.addColorStop(1, FL.c[2]); if (!near) ctx.globalAlpha = 0.85; }
    else { bg.addColorStop(0, near ? '#1d3346' : '#172a3a'); bg.addColorStop(0.6, near ? '#24506a' : '#1c4058'); bg.addColorStop(1, near ? 'rgba(60,120,150,0.55)' : 'rgba(48,96,122,0.5)'); } // (4.0.0) both fins read
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(6 * u, -3.4 * u);
    if (FL && FL.fx === 'rays') { // the oarfish's crest: a frilled edge of long soft rays
      for (let k = 0; k <= 8; k++) { const f = k / 8; ctx.lineTo((6 + f * 30) * u, (-4.2 - Math.sin(f * Math.PI) * 1.2 - (k % 2) * 1.4) * u + flex * (4 + f * 5) * u); }
      ctx.lineTo(37 * u, 3.6 * u + flex * 9 * u);
    } else {
      ctx.quadraticCurveTo(20 * u, -4.4 * u + flex * 4 * u, 33 * u, -3.8 * u + flex * 9 * u);
      ctx.lineTo(34 * u, 3.4 * u + flex * 9 * u);
    }
    ctx.quadraticCurveTo(20 * u, 3.6 * u + flex * 4 * u, 6 * u, 2.6 * u);
    ctx.closePath(); ctx.fill();
    if (FL) {
      if (FL.fx === 'rays') { ctx.strokeStyle = 'rgba(255,190,160,0.55)'; ctx.lineWidth = 0.35 * u; for (let k = 1; k < 8; k++) { const f = k / 8; ctx.beginPath(); ctx.moveTo(8 * u, 0); ctx.lineTo((6 + f * 30) * u, (-3.6 - Math.sin(f * Math.PI)) * u + flex * (4 + f * 5) * u); ctx.stroke(); } }
      if (FL.fx === 'bone') { ctx.fillStyle = 'rgba(232,240,232,0.9)'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse((10 + k * 5) * u, flex * (2 + k) * u, 2.1 * u, 1.1 * u, 0, 0, TAU); ctx.fill(); } ctx.strokeStyle = 'rgba(200,215,220,0.8)'; ctx.lineWidth = 0.3 * u; ctx.beginPath(); ctx.moveTo(8 * u, 0); ctx.lineTo(33 * u, flex * 8 * u); ctx.stroke(); }
      if (FL.stripe) { ctx.strokeStyle = FL.stripe; ctx.lineWidth = 0.7 * u; ctx.beginPath(); ctx.moveTo(9 * u, 0); ctx.lineTo(33 * u, flex * 8 * u); ctx.stroke(); } // (3.0.0) a Rare's stripe
      if (FL.fx === 'glass') { ctx.strokeStyle = 'rgba(220,250,255,0.75)'; ctx.lineWidth = 0.5 * u; ctx.stroke(); ctx.strokeStyle = 'rgba(255,180,240,0.35)'; ctx.lineWidth = 0.3 * u; ctx.beginPath(); ctx.moveTo(8 * u, -2.4 * u); ctx.quadraticCurveTo(20 * u, -3.2 * u + flex * 4 * u, 32 * u, -2.6 * u + flex * 9 * u); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    // stiff side rails and the channels moulded into the blade
    ctx.strokeStyle = near ? '#14181c' : '#0b0d10'; ctx.lineWidth = 1.1 * u;
    ctx.beginPath(); ctx.moveTo(6 * u, -3.4 * u); ctx.quadraticCurveTo(20 * u, -4.4 * u + flex * 4 * u, 33 * u, -3.8 * u + flex * 9 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6 * u, 2.6 * u); ctx.quadraticCurveTo(20 * u, 3.6 * u + flex * 4 * u, 34 * u, 3.4 * u + flex * 9 * u); ctx.stroke();
    if (near) {
      ctx.strokeStyle = 'rgba(140,200,220,0.16)'; ctx.lineWidth = 0.5 * u;
      for (const k of [-1.6, 0, 1.6]) { ctx.beginPath(); ctx.moveTo(9 * u, k * 0.8 * u); ctx.quadraticCurveTo(21 * u, k * u + flex * 4 * u, 31 * u, k * 1.1 * u + flex * 9 * u); ctx.stroke(); }
    }
    ctx.restore();
  };

  // ---------- arms ----------
  // Idle: hanging forward of the body, gently sculling at waist height.
  // Swimming: tucked under the chest, hands together - never up at the face.
  // With nothing in his hands, both arms lie along his sides, hands by his hips, as divers swim.
  const restArms = !gear || gear.kind === 'none';
  const arm = (phase, near, pose) => {
    const ai = near ? 3 : 1, sc = Math.sin(kick * 0.7 + lk(ai) + phase);
    const shX = 27 * u, shY = near ? 2 * u : -0.5 * u;
    let upA = (1 - m) * (Math.PI - 0.32 + sc * 0.12 * stK) + m * (Math.PI * 0.7);
    let foreA = (1 - m) * (Math.PI - 0.95 + sc * 0.25 * stK) + m * (Math.PI * 0.12);
    if (restArms && !pose) { upA = Math.PI - 0.5 + sc * 0.06; foreA = Math.PI - 0.22 + sc * 0.08; } /* (7.4.26, owner) hands held a little below the body, sculling, so they show: laid flat along his sides they vanished into the suit */
    if (gear && gear.walk != null && !pose) { const sw = Math.sin(kick + phase) * 0.38 * gear.walk; upA = Math.PI - 0.06 + sw; foreA = upA - 0.18 - Math.max(0, -sw) * 0.5; } // swinging against the legs
    if (gear && gear.climb != null && !pose) { const r = Math.sin(gear.climb + phase + Math.PI) * 0.5 + 0.5; upA = 0.55 - r * 0.5; foreA = upA - 0.35 + r * 0.25; } // reaching up for the rungs, one hand then the other
    if (pose) { upA = pose.upA; foreA = pose.foreA; }
    if (IC) { upA += lj(ai) * 0.6; foreA += lj(ai) * 0.9; } // (7.9.7) the ice shoving the arm, the net's pose too
    const [ex, ey] = at(shX, shY, upA, 15 * u);
    const [wx, wy] = at(ex, ey, foreA, 13 * u);
    const col = near ? SUIT : '#0d0e11';
    seg(ctx, shX, shY, ex, ey, 7.2 * u, 6 * u, col);
    seg(ctx, ex, ey, wx, wy, 6 * u, 4.6 * u, col);
    // glove
    const [hx, hy] = at(wx, wy, foreA, 3 * u);
    ctx.fillStyle = near ? GLOVE : '#08090a';
    ctx.beginPath(); ctx.ellipse(hx, hy, 3.6 * u, 2.6 * u, foreA, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hx - Math.sin(foreA) * 1.5 * u, hy + Math.cos(foreA) * 1.5 * u, 1.8 * u, 1.1 * u, foreA + 0.6, 0, Math.PI * 2); ctx.fill(); // thumb
    if (near) {
      ctx.fillStyle = SUIT_PANEL; ctx.beginPath(); ctx.ellipse(shX - 1 * u, shY, 4.6 * u, 4 * u, upA, 0, Math.PI * 2); ctx.fill(); // shoulder panel
      ctx.fillStyle = '#2a2d31'; ctx.fillRect(wx - 1.6 * u, wy - 1.6 * u, 3.2 * u, 3.2 * u); // dive computer on the wrist
    }
    return { hx, hy, foreA };
  };

  leg(Math.PI, false);
  arm(Math.PI, false, gear && gear.cuffed ? { upA: Math.PI - 1.02, foreA: Math.PI - 2.0 } : undefined); /* (8.9.5) cuffed: the far hand held with the near one */

  // ---------- tank on his back ----------
  const TL = gear && gear.tankLook;
  if (!(gear && gear.noTank) && TL && TL.fx !== 'brass') drawSpecialTank(ctx, u, TL, (gear && gear.t) || 0);
  else if (!(gear && gear.noTank)) {
  const tg = ctx.createLinearGradient(0, -17.5 * u, 0, -6 * u);
  if (TL && TL.fx === 'brass') { tg.addColorStop(0, '#5a4418'); tg.addColorStop(0.3, '#e0c070'); tg.addColorStop(0.55, '#a08040'); tg.addColorStop(1, '#3a2c10'); } else { tg.addColorStop(0, '#4c5257'); tg.addColorStop(0.3, '#9aa2a8'); tg.addColorStop(0.55, '#646c72'); tg.addColorStop(1, '#25292c'); }
  ctx.fillStyle = tg;
  ctx.beginPath(); ctx.roundRect(-2 * u, -17.5 * u, 32 * u, 11.5 * u, 5.7 * u); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(8 * u, -17.5 * u, 1.8 * u, 11.5 * u); ctx.fillRect(19 * u, -17.5 * u, 1.8 * u, 11.5 * u); // cam bands
  ctx.fillStyle = 'rgba(225,215,170,0.55)'; ctx.fillRect(24 * u, -17.5 * u, 2.4 * u, 11.5 * u); // inspection band
  ctx.fillStyle = '#121416'; ctx.beginPath(); ctx.roundRect(-2.4 * u, -17.6 * u, 5 * u, 11.7 * u, 2.2 * u); ctx.fill(); // rubber boot
  ctx.fillStyle = '#17191b'; ctx.beginPath(); ctx.roundRect(29 * u, -15 * u, 4.5 * u, 6.5 * u, 1 * u); ctx.fill(); // valve
  ctx.fillStyle = '#3e4347'; ctx.beginPath(); ctx.arc(33.5 * u, -11.5 * u, 1.8 * u, 0, Math.PI * 2); ctx.fill(); // first stage

  }
  // ---------- torso: chest wider than the waist, hips, backside ----------
  const bg = ctx.createLinearGradient(0, -8 * u, 0, 8 * u);
  bg.addColorStop(0, SUIT_HI); bg.addColorStop(0.35, SUIT); bg.addColorStop(1, '#070809');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(-10 * u, -3.5 * u);
  ctx.bezierCurveTo(-8 * u, -7.5 * u, -2 * u, -7.2 * u, 3 * u, -6 * u);        // backside -> small of the back
  ctx.bezierCurveTo(10 * u, -5.4 * u, 18 * u, -7.4 * u, 27 * u, -7.6 * u);     // back -> shoulder blades
  ctx.bezierCurveTo(32 * u, -7.4 * u, 34 * u, -4 * u, 34 * u, -1.5 * u);       // shoulders -> neck
  ctx.bezierCurveTo(33 * u, 4 * u, 29 * u, 8 * u, 23 * u, 8 * u);             // chest
  ctx.bezierCurveTo(16 * u, 7.8 * u, 11 * u, 6 * u, 6 * u, 6.2 * u);            // belly
  ctx.bezierCurveTo(0 * u, 6.6 * u, -6 * u, 6.4 * u, -10 * u, 3.5 * u);        // hips -> crotch
  ctx.closePath(); ctx.fill();
  // BCD jacket over the torso
  ctx.fillStyle = BCD;
  ctx.beginPath();
  ctx.moveTo(4 * u, -6.2 * u); ctx.lineTo(28 * u, -7.4 * u); ctx.quadraticCurveTo(31 * u, 0, 28 * u, 7.4 * u);
  ctx.lineTo(9 * u, 6.4 * u); ctx.quadraticCurveTo(3 * u, 0, 4 * u, -6.2 * u); ctx.closePath(); ctx.fill();
  // the jacket's piping in the suit's trim colour (a Legendary suit's seams glow)
  ctx.strokeStyle = SUIT_SEAM; ctx.lineWidth = 0.6 * u;
  ctx.beginPath(); ctx.moveTo(4.5 * u, -5.8 * u); ctx.lineTo(27.5 * u, -6.9 * u); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9.5 * u, 6 * u); ctx.lineTo(27.5 * u, 6.9 * u); ctx.stroke();
  // pocket bulge, shoulder strap, chest strap + buckle
  ctx.fillStyle = '#16181a'; ctx.beginPath(); ctx.roundRect(8 * u, 1.5 * u, 9 * u, 6 * u, 2 * u); ctx.fill();
  ctx.strokeStyle = WEBBING; ctx.lineWidth = 1.3 * u; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(27 * u, -7 * u); ctx.quadraticCurveTo(25 * u, 0, 26 * u, 7 * u); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(22 * u, 6.5 * u); ctx.lineTo(22 * u, 3 * u); ctx.stroke();
  ctx.fillStyle = '#55595d'; ctx.fillRect(20.8 * u, 5.6 * u, 2.6 * u, 1.8 * u);
  // weight belt
  ctx.fillStyle = '#0b0c0d'; ctx.beginPath(); ctx.roundRect(-1 * u, -6.8 * u, 3.6 * u, 13.6 * u, 1 * u); ctx.fill();
  ctx.fillStyle = '#6a6e72'; ctx.fillRect(-0.4 * u, 4.4 * u, 2.4 * u, 2.2 * u);
  // low-pressure inflator hose from the left shoulder down the front
  ctx.strokeStyle = '#0a0b0c'; ctx.lineWidth = 1.8 * u;
  ctx.beginPath(); ctx.moveTo(31 * u, -4 * u); ctx.quadraticCurveTo(30 * u, 9 * u, 21 * u, 9.5 * u); ctx.stroke();
  // yellow backup regulator clipped at the chest + pressure gauge console at the hip
  ctx.strokeStyle = '#7a6a1e'; ctx.lineWidth = 1.2 * u;
  ctx.beginPath(); ctx.moveTo(33 * u, -11 * u); ctx.quadraticCurveTo(36 * u, 2 * u, 29 * u, 6.5 * u); ctx.stroke();
  ctx.fillStyle = '#b8a02a'; ctx.beginPath(); ctx.ellipse(29 * u, 7 * u, 2 * u, 1.5 * u, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#0a0b0c'; ctx.lineWidth = 1.2 * u;
  ctx.beginPath(); ctx.moveTo(30 * u, -10 * u); ctx.quadraticCurveTo(18 * u, -4 * u, 6 * u, 8 * u); ctx.stroke();
  ctx.fillStyle = '#26292c'; ctx.beginPath(); ctx.arc(6 * u, 8.6 * u, 2.6 * u, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(210,220,215,0.55)'; ctx.beginPath(); ctx.arc(6 * u, 8.6 * u, 1.6 * u, 0, Math.PI * 2); ctx.fill();

  // the specimen bag on his belt
  if (gear && gear.bag && gear.bag.length) drawBeltBag(ctx, u, gear.bag, gear.t);

  leg(0, true);

  // ---------- head ----------
  const hx = 41 * u, hy = -0.5 * u;
  const beamA = 0.35 + (1 - m) * (Math.PI / 2 - 0.45);
  let lx = hx + 5.4 * u, ly = hy + 0.6 * u;
  if (gear && gear.helmet && !gear.noMask) { // (7.38.0, owner) a helmet instead of the hood and mask: drawn over his neck, its own lamp where the beam leaves
    seg(ctx, 32 * u, -0.5 * u, 37 * u, -0.5 * u, 8 * u, 7.6 * u, SUIT);
    const L = drawHelmet(ctx, gear.helmet, hx, hy, u, { look: DIVER_LOOK, lampCol, t: gear.t || 0 }); if (L) { lx = L.lx; ly = L.ly; }
  } else if (gear && gear.noMask) {
    // aboard, between dives: the hood rolled down round his neck, mask and lamp off. A weathered
    // man in profile (his front is +y, the top of his head +x): short greying hair, stubble, an ear
    seg(ctx, 32 * u, -0.5 * u, 37 * u, -0.5 * u, DIVER_LOOK.sex === 'f' ? 6.2 * u : 7 * u, DIVER_LOOK.sex === 'f' ? 5.6 * u : 6.4 * u, (SKINS[DIVER_LOOK.skin] || SKINS[2])[1]); // neck (6.7.0) in the diver's own skin
    ctx.fillStyle = SUIT; ctx.beginPath(); ctx.ellipse(34 * u, -0.5 * u, 3.4 * u, 7.6 * u, 0, 0, Math.PI * 2); ctx.fill(); // the hood, rolled down
    ctx.strokeStyle = SUIT_SEAM; ctx.lineWidth = 0.6 * u; ctx.beginPath(); ctx.ellipse(34 * u, -0.5 * u, 2.2 * u, 6.6 * u, 0, -1.2, 1.2); ctx.stroke();
    drawFace(ctx, hx, hy, u, DIVER_LOOK); // (6.7.0) the face, the hair, the skin: from the creator (face_draw.js)
  } else {
  seg(ctx, 32 * u, -0.5 * u, 37 * u, -0.5 * u, 8 * u, 7.6 * u, SUIT); // neck
  const hg = ctx.createRadialGradient(hx - 2 * u, hy - 3 * u, 1, hx, hy, 8 * u);
  hg.addColorStop(0, '#2e333a'); hg.addColorStop(1, '#0d0e11');
  ctx.fillStyle = hg;
  ctx.beginPath(); ctx.ellipse(hx, hy, 7.6 * u, 6.9 * u, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = SUIT_SEAM; ctx.lineWidth = 0.6 * u;
  ctx.beginPath(); ctx.arc(hx - 1 * u, hy, 6 * u, 2.2, 4.1); ctx.stroke(); // hood seam
  ctx.beginPath(); ctx.moveTo(35 * u, -5 * u); ctx.quadraticCurveTo(33.5 * u, -0.5 * u, 35 * u, 4.5 * u); ctx.stroke(); // neck seal
  // mask strap
  ctx.strokeStyle = '#08090a'; ctx.lineWidth = 1.6 * u;
  ctx.beginPath(); ctx.moveTo(hx + 1 * u, hy - 6 * u); ctx.lineTo(hx - 6 * u, hy - 1 * u); ctx.stroke();
  // mask frame and lens (front of the face is +y)
  ctx.fillStyle = '#25282c';
  ctx.beginPath(); ctx.ellipse(hx + 1.8 * u, hy + 3.8 * u, 5 * u, 4.6 * u, 0.3, 0, Math.PI * 2); ctx.fill();
  const vg = ctx.createLinearGradient(hx - 2 * u, hy, hx + 6 * u, hy + 8 * u);
  vg.addColorStop(0, '#3a5866'); vg.addColorStop(0.4, '#0c1a20'); vg.addColorStop(1, '#020507');
  ctx.fillStyle = vg;
  ctx.beginPath(); ctx.ellipse(hx + 2.2 * u, hy + 3.6 * u, 3.9 * u, 3.6 * u, 0.3, 0, Math.PI * 2); ctx.fill();
  // (7.6.51, owner) no face behind the glass: the suit's own mask is dark right through (a helmet, when there are helmets, may
  // show one); only the water's light slides across the lens
  if (gear && gear.faceShow) {
  ctx.fillStyle = (SKINS[DIVER_LOOK.skin] || SKINS[2])[1]; ctx.globalAlpha *= 0.4; ctx.beginPath(); ctx.ellipse(hx + 1.4 * u, hy + 4.4 * u, 2.4 * u, 2 * u, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha /= 0.4;
  ctx.fillStyle = 'rgba(232,222,206,0.5)'; ctx.beginPath(); ctx.ellipse(hx + 2.6 * u, hy + 4.4 * u, 0.7 * u, 0.5 * u, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(30,24,20,0.75)'; ctx.beginPath(); ctx.arc(hx + 2.6 * u, hy + 4.6 * u, 0.38 * u, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(215,235,245,0.45)'; ctx.lineWidth = 0.7 * u;
  ctx.beginPath(); ctx.arc(hx + 2.4 * u, hy + 3.4 * u, 2.6 * u, 3.6, 4.6); ctx.stroke(); // reflection
  ctx.strokeStyle = 'rgba(160,176,186,0.28)'; ctx.lineWidth = 0.8 * u; ctx.beginPath(); ctx.arc(hx, hy, 6.8 * u, 4.2, 5.4); ctx.stroke(); // (6.5.4) the hood's rubber catching the light across the crown
  // integrated regulator below the lens
  ctx.fillStyle = '#16181b'; ctx.beginPath(); ctx.roundRect(hx - 2 * u, hy + 5.6 * u, 4.6 * u, 3.4 * u, 1.2 * u); ctx.fill();
  ctx.strokeStyle = '#0a0b0c'; ctx.lineWidth = 1.6 * u;
  ctx.beginPath(); ctx.moveTo(hx - 1 * u, hy + 8 * u); ctx.quadraticCurveTo(hx - 8 * u, hy + 10 * u, 33 * u, -11 * u); ctx.stroke(); // hose to the tank
  // headlamp on the forehead, above the mask, pointing where he looks
  ctx.save(); ctx.translate(lx, ly); ctx.rotate(beamA);
  ctx.fillStyle = '#2c3034'; ctx.beginPath(); ctx.roundRect(-2.4 * u, -1.8 * u, 3.6 * u, 3.6 * u, 1 * u); ctx.fill();
  if (lampCol) { ctx.fillStyle = lampCol; ctx.fillRect(1 * u, -1.4 * u, 0.9 * u, 2.8 * u); }
  ctx.restore();

  }

  // ---------- the tool in his near hand ----------
  // net: wind up over his head, sweep down through the water in front of him, recover.
  // slurp gun: arm straight out in front while it fires and reloads.
  let pose = null, toolA = null, pull = 0;
  if (gear) {
    const sw = gear.sweep;
    const carryUp = (1 - m) * (Math.PI - 0.32) + m * (Math.PI * 0.7);
    const ease = (x) => x * x * (3 - 2 * x);
    if (sw !== null && sw !== undefined && gear.kind === 'net') {
      let a;
      // (6.5.7) the wind-up takes most of the time (drawn back over his shoulder and held a beat), the sweep itself is
      // quick and lands at 60 %, then the recovery: a 1 s net is felt as 1 s, a quick net as quick
      if (sw < 0.42) a = lerp(carryUp, -1.05, ease(Math.min(1, sw / 0.34)));
      else if (sw < 0.6) a = lerp(-1.05, 1.6, ease((sw - 0.42) / 0.18));
      else a = lerp(1.6, carryUp, ease((sw - 0.6) / 0.4));
      pose = { upA: a, foreA: a - 0.18 };
      toolA = a - 0.22;
    } else if (gear.kind === 'gun') {
      // (8.4.0) the Squid Gun 2000: carried low across his front, swung up along the aim when it is about to fire (its
      // short shake as the rubbers load is in gear.shake), the arm kicked back a little as it lets go
      const a = (gear.aimLocal !== null && gear.aimLocal !== undefined ? gear.aimLocal : 0.5) + (gear.shake || 0);
      pose = { upA: a + 0.24 + (gear.kick || 0) * 0.3, foreA: a + 0.02 };
      toolA = a;
    } else if ((gear.kind === 'tag' || gear.kind === 'cam') && (gear.aimLocal !== null || (sw !== null && sw !== undefined))) {
      // tag gun and camera: the arm points where he aims
      const a = gear.aimLocal !== null ? gear.aimLocal : 0.1;
      pose = { upA: a + 0.22, foreA: a + 0.02 };
      toolA = a;
      pull = sw !== null && sw !== undefined ? clamp(1 - sw * 3, 0, 1) : 0;
    } else if (sw !== null && sw !== undefined) {
      pose = { upA: 0.32, foreA: 0.12 };
      toolA = 0.1;
      pull = sw < 0.12 ? sw / 0.12 : 1 - (sw - 0.12) / 0.88;
    }
  }
  if (gear && gear.kind === 'none') { pose = gear.armPose || null; } /* (8.3.2) a story diver's own gesture (a wave, hands at work): origins.js person */
  const hand = arm(0, true, pose);
  // (8.9.5, owner) handcuffs on his wrists, the near over the far; (8.10.0, owner's photograph) each a dull steel band seen
  // edge-on round the wrist with its lock box standing on the upper side, and the short chain between the two wrists
  if (gear && gear.cuffed) { const fa = hand.foreA ?? 0, ca = Math.cos(fa), sa = Math.sin(fa); const at = (o, dy) => [hand.hx - ca * (3.3 - o) * u - sa * dy * u, hand.hy - sa * (3.3 - o) * u + ca * dy * u];
    { const [x1, y1] = at(-1.5, -0.9), [x2, y2] = at(0.6, 0), mx = (x1 + x2) / 2 + sa * 1.6 * u, my = (y1 + y2) / 2 - ca * 1.6 * u;   // the chain, hanging a little between them
      ctx.strokeStyle = '#0a0c0c'; ctx.lineWidth = 1.1 * u; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke(); ctx.strokeStyle = '#6a706e'; ctx.lineWidth = 0.5 * u; ctx.setLineDash([0.9 * u, 0.5 * u]); ctx.stroke(); ctx.setLineDash([]); }
    for (const [o, near2] of [[-1.5, false], [0.6, true]]) { ctx.save(); ctx.translate(...at(o, near2 ? 0 : -0.9)); ctx.rotate(fa);
      ctx.fillStyle = '#0a0c0c'; ctx.beginPath(); ctx.roundRect(-1.35 * u, -3.6 * u, 2.7 * u, 7.2 * u, 0.9 * u); ctx.fill();
      ctx.fillStyle = near2 ? '#5f6563' : '#40453f'; ctx.beginPath(); ctx.roundRect(-0.9 * u, -3.15 * u, 1.8 * u, 6.3 * u, 0.6 * u); ctx.fill();
      ctx.fillStyle = near2 ? 'rgba(160,166,162,0.55)' : 'rgba(120,126,122,0.4)'; ctx.fillRect(-0.9 * u, -3.15 * u, 0.55 * u, 6.3 * u);   // the edge that catches the light
      ctx.fillStyle = '#0a0c0c'; ctx.beginPath(); ctx.roundRect(-1.6 * u, -4.9 * u, 3.2 * u, 2.4 * u, 0.5 * u); ctx.fill(); ctx.fillStyle = near2 ? '#6f7674' : '#4a4f4b'; ctx.beginPath(); ctx.roundRect(-1.15 * u, -4.5 * u, 2.3 * u, 1.6 * u, 0.4 * u); ctx.fill();   // the lock box
      ctx.fillStyle = 'rgba(122,70,38,0.5)'; ctx.fillRect(-0.4 * u, -3.1 * u, 0.9 * u, 0.6 * u);   // rust at its seam
      ctx.restore(); } }

  let tip = null;
  if (gear && gear.kind !== 'none') {
    if (toolA === null) toolA = gear.kind === 'net' ? lerp(hand.foreA - 0.5, Math.PI * 0.94, m) : hand.foreA;
    ctx.save(); ctx.translate(hand.hx, hand.hy); ctx.rotate(toolA);
    const r = gear.kind === 'net'
      ? drawNet(ctx, u * (gear.toolK || 1), gear.tier, gear.t, gear.sweep !== null && gear.sweep !== undefined ? Math.sin(gear.sweep * Math.PI) : 0, gear.catchSp)
      : gear.kind === 'gun' ? (ctx.translate(-(gear.kick || 0) * 6 * u, 0), paintSquidGun(ctx, 96 * u * (gear.toolK || 1), { shaft: gear.shaft ?? 1, pull: 1 }), { tipX: 63 * u * (gear.toolK || 1) }) /* 96 units of the true-size scale: a gun 0.96 m long */
      : gear.kind === 'tag' ? drawTagger(ctx, u, gear.tier, gear.t, pull, gear.loaded)
      : gear.kind === 'cam' ? drawCamera(ctx, u * (gear.toolK || 1), gear.tier, gear.t, gear.flash || 0)
      : drawSlurp(ctx, u, gear.tier, gear.t, pull, gear.held);
    ctx.restore();
    tip = { x: hand.hx + Math.cos(toolA) * r.tipX, y: hand.hy + Math.sin(toolA) * r.tipX };
    // redraw the glove over the grip so the hand holds it
    ctx.fillStyle = GLOVE; ctx.beginPath(); ctx.ellipse(hand.hx, hand.hy, 3.4 * u, 2.5 * u, toolA, 0, Math.PI * 2); ctx.fill();
  }

  // ---------- what the suit adds ----------
  const suitK = gear && gear.suit;
  if (suitK === 'chain') {
    // steel mesh: a fine crosshatch of bright links over the torso
    ctx.save(); ctx.beginPath(); ctx.ellipse(16 * u, 0, 18 * u, 7.5 * u, 0, 0, Math.PI * 2); ctx.clip();
    ctx.strokeStyle = 'rgba(190,198,206,0.45)'; ctx.lineWidth = 0.35 * u;
    for (let k = -30; k < 40; k += 1.4) { ctx.beginPath(); ctx.moveTo(k * u, -8 * u); ctx.lineTo((k + 8) * u, 8 * u); ctx.moveTo(k * u, 8 * u); ctx.lineTo((k + 8) * u, -8 * u); ctx.stroke(); }
    ctx.restore();
  } else if (suitK === 'rebreather') {
    // the counterlung: a breathing bag on his chest, and the scrubber canister on his back
    ctx.fillStyle = '#26301f'; ctx.beginPath(); ctx.roundRect(12 * u, 3.5 * u, 12 * u, 5 * u, 2 * u); ctx.fill();
    ctx.strokeStyle = '#4a5a3a'; ctx.lineWidth = 0.5 * u; ctx.stroke();
    ctx.fillStyle = '#d0b030'; ctx.fillRect(14 * u, 5 * u, 2 * u, 1.2 * u);
  } else if (suitK === 'hard') {
    // a walking pressure vessel: ringed joints and a domed viewport
    ctx.strokeStyle = 'rgba(60,44,10,0.75)'; ctx.lineWidth = 1 * u;
    for (const [x, y] of [[4, -6], [4, 6], [12, -6.5], [12, 6.5], [20, -7], [20, 7], [28, -6], [28, 6]]) { ctx.beginPath(); ctx.moveTo(x * u, y * u); ctx.lineTo(x * u, 0); ctx.stroke(); }
    const dg = ctx.createRadialGradient(43 * u, 1 * u, 1 * u, 42 * u, 0, 9 * u);
    dg.addColorStop(0, '#c8a868'); dg.addColorStop(1, '#5a4214'); /* (5.11.4) aged brass */
    ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(42 * u, -0.5 * u, 8.6 * u, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0e1a20'; ctx.beginPath(); ctx.arc(45 * u, 2.5 * u, 4.6 * u, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(220,240,250,0.45)'; ctx.lineWidth = 0.6 * u; ctx.beginPath(); ctx.arc(45 * u, 2 * u, 3.4 * u, 3.6, 4.6); ctx.stroke();
    ctx.strokeStyle = '#5a4210'; ctx.lineWidth = 1 * u; ctx.beginPath(); ctx.arc(45 * u, 2.5 * u, 4.8 * u, 0, Math.PI * 2); ctx.stroke();
  }

  // ---------- rim light from the surface (strongest near the top) ----------
  if (rim > 0.02) {
    ctx.strokeStyle = `rgba(175,215,235,${(0.4 * rim).toFixed(3)})`; ctx.lineWidth = 1.1 * u; ctx.lineCap = 'round';
    if (!(gear && gear.noTank)) { ctx.beginPath(); ctx.moveTo(0, -17.3 * u); ctx.lineTo(27 * u, -17.3 * u); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(hx, hy, 7.3 * u, -2.5, -0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-9 * u, -4.5 * u); ctx.quadraticCurveTo(-6 * u, -7.4 * u, 0, -6.8 * u); ctx.stroke();
  }
  return { headX: lx, headY: ly, beamA, tip };
}

// The submersible. Local origin centre; length ~9 m => Lp pixels. Faces +x.
// look: what the yard has done to her (see subLook): the hull mark from her depth rating, and the
// fittings each upgrade bolts on. arm (optional): { ext 0..1, lx, ly: the target in this local
// frame (px), closed, sp, len }
//
// Eight hulls, one for each submersible the yard sells (see SUBS in economy.js):
//   1 Б-7          the old riveted Soviet bathyscaphe: green steel, rust, a conning tower
//   2 Б-7М         the yard's refit: welded plates, grey paint, bigger ports, a shrouded prop
//   3 work sub     a yellow 1960s work boat: an acrylic bubble for the pilot on deck, rails, skids
//   4 heavy work   an oilfield sub: white, a tall red sail, thrusters, a frame of tools
//   5 research     a white hull under an orange float of syntactic foam, a forged sphere, a low sail
//   6 deep research an Alvin-type: a stubby white boat, a tall orange-red sail, a sample basket
//   7 titanium     a pale titanium sphere, yellow foam, side thrusters, LED lamp bars
//   8 full depth   charcoal and white, the sphere faired into the hull, a teal stripe
// From the third on, the hull carries the name the player gave her (look.name; EARL by default).
export const SUB_MARKS = [
  { name: 'Б-7', label: 'Mk I', upTo: 500, number: 'Б-7', top: null, body: ['#79826f', '#5f6858', '#4f574c', '#22261f'], fin: '#30352c', sphere: ['#8a9280', '#4e5548', '#1a1d17'], rivets: 1, rust: 1, rail: true, tower: 'old', ports: [3.1, 2.1], oldSphere: true },
  { name: 'Б-7М', label: 'Mk II', upTo: 900, number: 'Б-7М', top: null, body: ['#7e8a94', '#5c6872', '#47525c', '#1c2227'], fin: '#2c333a', sphere: ['#8e979e', '#4c555c', '#181c20'], rivets: 0.5, rust: 0.35, rail: true, tower: 'old', ports: [3.4, 2.3], oldSphere: true, refit: true, nozzle: true },
  { name: 'Work submersible', label: 'Mk III', upTo: 1300, named: true, top: null, body: ['#f4c838', '#e0aa1e', '#c08a12', '#3a2e10'], fin: '#2c2c28', sphere: ['#9a9e9a', '#5e625e', '#202422'], rivets: 0.3, rust: 0.22, rail: true, tower: 'dome', ports: [3.0, 2.1], skids: true, sleek: true, nozzle: true, numCol: 'rgba(40,32,10,0.6)' },
  { name: 'Heavy work submersible', label: 'Mk IV', upTo: 1900, named: true, top: null, body: ['#f2f2ee', '#dcdcd6', '#bebeb8', '#44443f'], fin: '#c8322a', sail: '#d0342a', sailH: 8.5, sphere: ['#a0a4a4', '#62666a', '#202426'], rivets: 0, rust: 0.1, rail: false, tower: 'sail', ports: [2.8, 2.0], skids: true, thrusters: true, toolFrame: true, sleek: true, nozzle: true, numCol: 'rgba(40,40,38,0.6)' },
  { name: 'Research submersible', label: 'Mk V', upTo: 2500, named: true, top: ['#e8823a', '#c8642a'], band: -16, body: ['#f0eee6', '#d9d6cc', '#bdb9ae', '#4a4842'], fin: '#c8642a', sphere: ['#9a9e9e', '#5e6264', '#202426'], rivets: 0, rust: 0.12, rail: false, tower: 'sail', ports: [2.7, 1.9], skids: true, sleek: true, nozzle: true },
  { name: 'Deep research submersible', label: 'Mk VI', upTo: 3300, named: true, top: ['#f4f4f0', '#dcdcd6'], band: -14, body: ['#f4f4f0', '#e0e0da', '#c6c6c0', '#4a4a46'], fin: '#e0602a', sail: '#e2622c', sailH: 11, sphere: ['#d6dadc', '#9ea4a8', '#40464a'], rivets: 0, rust: 0.05, rail: false, tower: 'sail', ports: [2.5, 1.8], skids: true, basket: true, thrusters: true, sleek: true, nozzle: true, tiRim: true },
  { name: 'Titanium research submersible', label: 'Mk VII', upTo: 4000, named: true, top: ['#f2c43a', '#d8a020'], band: -16, body: ['#f4f4f0', '#dfe0dc', '#c4c6c2', '#4a4c4a'], fin: '#d8a020', sphere: ['#e0e4e6', '#a8aeb2', '#4a5054'], rivets: 0, rust: 0, rail: false, tower: 'sail', ports: [2.3, 1.7], skids: true, thrusters: true, ledBars: true, sleek: true, nozzle: true, tiRim: true },
  { name: 'Full-ocean-depth submersible', label: 'Mk VIII', upTo: Infinity, named: true, top: ['#f6f7f5', '#dfe2e0'], body: ['#4a5258', '#363c42', '#2a2f34', '#111416'], fin: '#2a2f34', sphere: ['#e0e4e6', '#a8aeb2', '#4a5054'], rivets: 0, rust: 0, rail: false, tower: 'hatch', ports: [2.0, 1.5], skids: true, thrusters: true, ledBars: true, faired: true, stripe: '#2fb5a8', xtail: true, sleek: true, nozzle: true, tiRim: true },
];
// what is painted on her hull
export const hullName = (M, name) => (M.named ? String(name || 'EARL').toUpperCase().slice(0, 12) : M.number);
export const markOf = (rated) => SUB_MARKS.findIndex((m) => rated < m.upTo);

// the manipulator arm: heavier, longer-jawed and with bigger rams as it is upgraded. (10.0.0) Its own routine, so the
// painted hull and the owner's pictures carry the same arm: (sx, sy) is its shoulder on the hull
function subArm(ctx, u, t, arm, look, sx, sy, sleek, tiRim, steel) {
  const reach = look.reach || 0, jaw = look.jaw || 0, hyd = look.hyd || 0;
  let open = 0.25 + 0.15 * Math.sin(t * 0.6);
  let ex = sx + 8 * u, ey = sy + 4 * u, wx = ex + 7 * u, wy = ey - 2.5 * u;
  if (arm && arm.ext > 0) {
    const k = arm.ext * arm.ext * (3 - 2 * arm.ext);
    wx = wx + (arm.lx - wx) * k; wy = wy + (arm.ly - wy) * k;
    const D = Math.hypot(wx - sx, wy - sy), l = Math.max(8 * u, D * 0.56);
    const mx = (sx + wx) / 2, my = (sy + wy) / 2, h = Math.sqrt(Math.max(0, l * l - (D / 2) * (D / 2)));
    const nx = -(wy - sy) / (D || 1), ny = (wx - sx) / (D || 1);
    ex = mx + nx * h; ey = my + ny * h;
    open = arm.closed ? 0.04 : 0.5;
  }
  const fa = Math.atan2(wy - ey, wx - ex);
  const armCol = steel ? '#4c4e4e' /* (10.0.0) the pictures' own dark worn steel */ : sleek ? (tiRim ? '#c8ccd0' : '#e0e2dc') : '#3e4338';
  ctx.strokeStyle = armCol; ctx.lineCap = 'round';
  ctx.lineWidth = (2.2 + reach * 0.06) * u; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.lineWidth = (1.6 + reach * 0.05) * u; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(wx, wy); ctx.stroke();
  for (const [ax, ay, bx, by] of [[sx, sy, ex, ey], [ex, ey, wx, wy]]) {
    const a = Math.atan2(by - ay, bx - ax), off = (1.3 + hyd * 0.05) * u, px = -Math.sin(a) * off, py = Math.cos(a) * off;
    ctx.strokeStyle = steel ? '#1c1d1e' : '#1e211b'; ctx.lineWidth = (0.9 + hyd * 0.06) * u;
    ctx.beginPath(); ctx.moveTo(ax + px, ay + py); ctx.lineTo(ax + px + (bx - ax) * 0.5, ay + py + (by - ay) * 0.5); ctx.stroke();
    ctx.strokeStyle = hyd >= 5 ? '#e4eaf0' : '#a8aea4'; ctx.lineWidth = (0.45 + hyd * 0.03) * u;
    ctx.beginPath(); ctx.moveTo(ax + px + (bx - ax) * 0.5, ay + py + (by - ay) * 0.5); ctx.lineTo(ax + px + (bx - ax) * 0.85, ay + py + (by - ay) * 0.85); ctx.stroke();
  }
  ctx.fillStyle = sleek ? '#2e3236' : '#2a2e26'; for (const [jx, jy] of [[sx, sy], [ex, ey]]) { ctx.beginPath(); ctx.arc(jx, jy, (1.4 + reach * 0.04) * u, 0, TAU); ctx.fill(); }
  if (arm && arm.sp) {
    const fl = Math.max(3 * u, Math.min(arm.len / 0.09, 14) * u);
    ctx.save(); ctx.translate(wx + Math.cos(fa) * 3 * u, wy + Math.sin(fa) * 3 * u); ctx.rotate(fa + Math.PI / 2 + Math.sin(t * 20) * 0.25);
    drawSpecies(ctx, arm.sp, fl, t * 3, 1, 0);
    ctx.restore();
  }
  // the claw: two jointed fingers, longer with each jaw upgrade
  const f1 = 3 * (1 + jaw * 0.05), f2 = 2.4 * (1 + jaw * 0.05);
  ctx.strokeStyle = steel ? '#6a6c6c' : sleek ? '#7a7e82' : '#555a4c'; ctx.lineWidth = (0.8 + jaw * 0.04) * u;
  for (const sgn of [-1, 1]) {
    const a1 = fa + sgn * open * 1.1, a2 = fa - sgn * open * 0.5;
    const kx = wx + Math.cos(a1) * f1 * u, ky = wy + Math.sin(a1) * f1 * u;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(kx, ky); ctx.lineTo(kx + Math.cos(a2) * f2 * u, ky + Math.sin(a2) * f2 * u); ctx.stroke();
  }
  ctx.lineCap = 'butt';
}

// one hole in her plating (10.0.0: its own routine, for the painted hull and the owner's pictures alike), centred at (cx, cy)
function subPatch(ctx, u, t, q, cx, cy) {
  const r = q.r * u;
  let sd = q.seed; const rnd = () => ((sd = (sd * 16807 + 11) % 2147483647) / 2147483647);
  ctx.save();
  // the dent: a dark, uneven hollow with a dull rim of bent plate
  ctx.beginPath();
  for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, rr = r * (0.7 + rnd() * 0.45); k ? ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.75) : ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.75); }
  ctx.closePath();
  const dg = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, 0, cx, cy, r);
  dg.addColorStop(0, 'rgba(8,10,10,0.85)'); dg.addColorStop(0.65, 'rgba(40,36,30,0.75)'); dg.addColorStop(1, 'rgba(110,70,40,0.35)');
  ctx.fillStyle = dg; ctx.fill();
  ctx.strokeStyle = 'rgba(200,190,170,0.35)'; ctx.lineWidth = Math.max(0.5, 0.35 * u); ctx.stroke();
  // cracks running out from it
  ctx.strokeStyle = 'rgba(10,10,10,0.75)'; ctx.lineWidth = Math.max(0.5, 0.25 * u); ctx.beginPath();
  for (let k = 0; k < 4; k++) { const a = rnd() * TAU; let x = cx + Math.cos(a) * r * 0.8, y = cy + Math.sin(a) * r * 0.6; ctx.moveTo(x, y); for (let j = 0; j < 3; j++) { x += Math.cos(a + (rnd() - 0.5) * 1.2) * r * 0.5; y += Math.sin(a + (rnd() - 0.5) * 1.2) * r * 0.4; ctx.lineTo(x, y); } }
  ctx.stroke();
  // rust bleeding down from it
  ctx.fillStyle = 'rgba(140,72,34,0.35)'; ctx.beginPath(); ctx.ellipse(cx + r * 0.2, cy + r * 0.9, r * 0.35, r * 0.7, 0.1, 0, TAU); ctx.fill();
  // a thin thread of bubbles leaking out and up
  ctx.fillStyle = 'rgba(210,235,245,0.7)';
  ctx.beginPath(); // (4.5.0) one path for the thread
  for (let k = 0; k < 4; k++) { const ph = ((t * 0.9 + k / 4 + q.seed) % 1); ctx.arc(cx + Math.sin(ph * 9 + k) * u * 0.8, cy - r * 0.6 - ph * 14 * u, (0.35 + 0.35 * (1 - ph)) * u, 0, TAU); ctx.closePath(); }
  ctx.fill();
  ctx.restore();
}

// (10.0.0, owner: the player's subs "(his sheet's unused boats)" are on the list of things to improve; the ones painted
// in code "were not really 3D looking") The player's own submarines are the owner's pictures, as the story's fleet has
// been since 8.9.2: one side view of his sheet for each sub the yard sells, cut by tools/cut_subs.py into assets/subs
// (bow to the right). The painting in code below is only the stand-in until a picture has loaded.
//   f: the file; L: her length in metres as drawn (the sheet's own proportions; long enough that the holes the game
//   puts in her plating, 4 m either side of her middle, land on steel); ox, oy: where the picture's middle sits from
//   the sub's own point, in metres. The rest are places on the picture, in its own pixels: a, b the lenses of the
//   forward lamp and the lower one (the beams and their glare start there), arm the claw's shoulder under her, ports
//   the glass [x, y, r] (lit warm from inside with the lamps; fogged and crazed past her rating), nm where her number
//   or her name is stencilled [x, y, letter height, dark paint?], st the small warm lamp at her stern, turned: a second picture whose figures are turned
//   over beforehand, so that mirrored (she faces the other way) they read true.
const SUB_PICS = [
  { f: 'plain', st: [70, 120], L: 9.6, ox: 0, oy: -0.6, a: [987, 36], b: [987, 211], arm: [800, 232], ports: [], nm: [330, 114, 44] }, /* Б-7: the plain riveted cylinder, the crudest boat on the sheet */
  { f: 'grey2', st: [66, 12], L: 9.4, ox: 0, oy: -0.6, a: [962, 125], b: [962, 127], arm: [690, 252], ports: [[535, 125, 50], [760, 125, 50]], nm: [320, 150, 40] }, /* Б-7М: the grey boat with two big windows (the refit: "grey paint, bigger ports") */
  { f: 'attack', st: [72, 135], turned: 'attackm', L: 7.6, ox: 0, oy: -1.2, a: [551, 180], b: [460, 272], arm: [400, 286], ports: [[533, 180, 33]] }, /* the work boat: the compact boat, her own 12 kept */
  { f: 'support', st: [312, 12], L: 9.0, ox: -0.9, oy: -0.7, a: [668, 128], b: [742, 222], arm: [640, 288], ports: [[665, 180, 25]], nm: [470, 112, 24] }, /* heavy work: the support boat with her derrick aft */
  { f: 'research', st: [30, 190], L: 8.4, ox: 0, oy: -0.9, a: [669, 205], b: [654, 311], arm: [440, 318], ports: [[489, 210, 29], [389, 210, 29], [287, 210, 29], [186, 210, 29]], nm: [330, 150, 30] }, /* research: the research vessel (Kade's fleet has one too) */
  { f: 'mining', st: [22, 150], L: 9.0, ox: 0, oy: -0.75, a: [520, 84], b: [497, 236], arm: [430, 258], ports: [], nm: [332, 118, 24] }, /* deep research: the boat with the boring head */
  { f: 'cargo', st: [45, 190], L: 9.4, ox: 0, oy: -1.2, a: [727, 200], b: [714, 262], arm: [592, 308], ports: [[716, 200, 27], [150, 190, 19]], nm: [400, 140, 32, 1] }, /* titanium: the big ochre boat with her sample lockers */
  { f: 'explorer', st: [22, 215], L: 9.4, ox: 0, oy: -1.2, a: [711, 205], b: [691, 325], arm: [506, 334], ports: [[538, 225, 32], [429, 225, 32], [320, 225, 32], [211, 225, 32]], nm: [385, 160, 28] }, /* full depth: the long-range explorer (Kade's fleet has one too) */
];
const SUBIMG = {};
function subImg(f) {
  let R = SUBIMG[f]; if (R) return R.ok ? R : null;
  if (typeof Image === 'undefined') return null;
  R = SUBIMG[f] = { im: new Image(), ok: false, veils: new Map(), names: new Map() };
  R.im.onload = () => {
    R.w = R.im.naturalWidth; R.h = R.im.naturalHeight;
    // her outline at a small size, to ask where her steel is (a hole must lie on plating, a weep on her edge)
    const mw = 240, mh = Math.max(2, Math.round(mw * R.h / R.w)), c = document.createElement('canvas'); c.width = mw; c.height = mh;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(R.im, 0, 0, mw, mh);
    const d = x.getImageData(0, 0, mw, mh).data; R.mw = mw; R.mh = mh; R.mask = new Uint8Array(mw * mh); for (let i = 0; i < mw * mh; i++) R.mask[i] = d[i * 4 + 3] > 200 ? 1 : 0;
    R.ok = true;
  };
  R.im.src = `assets/subs/${f}.webp`;
  return null;
}
if (typeof Image !== 'undefined') for (const D of SUB_PICS) { subImg(D.f); if (D.turned) subImg(D.turned); }
const subSolid = (R, px, py) => { const i = Math.round(px / R.w * R.mw), j = Math.round(py / R.h * R.mh); return i >= 0 && j >= 0 && i < R.mw && j < R.mh && R.mask[j * R.mw + i] === 1; };
// her picture's spec, once it has loaded (null: the painted stand-in is drawn)
export function subPicOf(look) { const D = SUB_PICS[clamp((look && look.mark) | 0, 0, SUB_PICS.length - 1)]; return D && subImg(D.f) ? D : null; }
// how far above her own point the crane's cable meets her back, in metres (the painted hull's lifting eye was 2.6 m up)
export function subEye(look) {
  const D = subPicOf(look); if (!D) return 2.6; const R = SUBIMG[D.f], sc = D.L / R.w, px = R.w / 2 - D.ox / sc;
  for (let py = 0; py < R.h; py += 2) if (subSolid(R, px, py)) return -((py - R.h / 2) * sc + D.oy) - 0.04;
  return 2.6;
}
// how far below her own point her keel is, `x` metres ahead of her middle (the trawl's cables leave her there); null
// for the painted hull, whose belly hatch is where the game has always had it
export function subBelly(look, x) {
  const D = subPicOf(look); if (!D) return null; const R = SUBIMG[D.f], sc = D.L / R.w, px = R.w / 2 + (x - D.ox) / sc;
  for (let py = R.h - 1; py > 0; py -= 2) if (subSolid(R, px, py)) return (py - R.h / 2) * sc + D.oy;
  return null;
}
// the picture seen through the water it is in: the depth's veil laid over it (render.js veilFor, as the story's
// pictures get in origins.js `sea`, a little lighter: this one is the player's own and is looked at all the time)
function subVeiled(R, V) {
  if (!V || !(V.a > 0)) return R.im; let c = R.veils.get(V.band); if (c) return c;
  c = document.createElement('canvas'); c.width = R.w; c.height = R.h; const x = c.getContext('2d'); x.drawImage(R.im, 0, 0); x.globalCompositeOperation = 'source-atop';
  x.fillStyle = `rgba(${V.col[0] | 0},${V.col[1] | 0},${V.col[2] | 0},${Math.min(0.5, V.a * 1.05 + 0.04).toFixed(3)})`; x.fillRect(0, 0, R.w, R.h);
  x.fillStyle = 'rgba(6,12,16,0.1)'; x.fillRect(0, 0, R.w, R.h);
  R.veils.set(V.band, c); if (R.veils.size > 3) R.veils.delete(R.veils.keys().next().value); return c;
}
// her number or her name, painted on: worn pale paint (dark on the ochre boat), chipped away in specks, made once for
// each name and kept
function subStencil(R, text, hpx, dark) {
  const key = text + ':' + hpx + ':' + (dark ? 1 : 0); let c = R.names.get(key); if (c) return c;
  c = document.createElement('canvas'); const x0 = c.getContext('2d'), font = `700 ${hpx}px "Arial Narrow", "Helvetica Neue", Arial, sans-serif`; x0.font = font;
  const tw = Math.ceil(x0.measureText(text).width + hpx * 0.14 * text.length) + 6; c.width = tw; c.height = Math.ceil(hpx * 1.3);
  const x = c.getContext('2d'); x.font = font; x.textBaseline = 'middle'; x.fillStyle = dark ? 'rgb(38,34,26)' : 'rgb(196,194,184)';
  let cx = 3; for (const ch of text) { x.fillText(ch, cx, c.height / 2); cx += x.measureText(ch).width + hpx * 0.14; }
  x.globalCompositeOperation = 'destination-out';
  let sd = 7 + text.length * 131; const rnd = () => ((sd = (sd * 16807 + 11) % 2147483647) / 2147483647);
  for (let k = 0; k < tw * 0.3; k++) { x.globalAlpha = 0.3 + rnd() * 0.6; const r = hpx * (0.015 + rnd() * rnd() * 0.06); x.beginPath(); x.ellipse(rnd() * tw, rnd() * c.height, r, r * (0.5 + rnd()), rnd() * 3, 0, TAU); x.fill(); } /* chipped */
  R.names.set(key, c); if (R.names.size > 4) R.names.delete(R.names.keys().next().value); return c;
}
function drawSubPic(ctx, Lp, t, stress, lights, arm, look, D, M) {
  const u = Lp / 100, m = Lp / 9, flip = ctx.getTransform().a < 0, R = (flip && D.turned && subImg(D.turned)) || SUBIMG[D.f];
  const sc = D.L * m / R.w, X = (px) => (px - R.w / 2) * sc + D.ox * m, Y = (py) => (py - R.h / 2) * sc + D.oy * m;
  // the claw first: its shoulder is under her, behind the near side of the hull
  subArm(ctx, u, t, arm, look, X(D.arm[0]), Y(D.arm[1]), false, false, true);
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(subVeiled(R, look.veil), X(0), Y(0), R.w * sc, R.h * sc); ctx.restore();
  // her number, or the name he gave her: never mirrored, whichever way she faces
  if (D.nm) {
    const nm = hullName(M, look.name), hp = Math.round(nm.length > 7 ? D.nm[2] * 7 / nm.length : D.nm[2]), c = subStencil(R, nm, hp * 2, D.nm[3]);
    ctx.save(); ctx.translate(X(D.nm[0]), Y(D.nm[1])); if (flip) ctx.scale(-1, 1); ctx.globalAlpha *= D.nm[3] ? 0.55 : 0.5;
    ctx.drawImage(c, -c.width / 4 * sc, -c.height / 4 * sc, c.width / 2 * sc, c.height / 2 * sc); ctx.restore();
  }
  const ports = D.ports.map(([x, y, r]) => [X(x), Y(y), r * sc]);
  if (lights) {
    // the cabin's light in her glass, and the two lenses lit
    for (const [px, py, pr] of ports) { const g = ctx.createRadialGradient(px, py, 0, px, py, pr); g.addColorStop(0, 'rgba(255,222,160,0.34)'); g.addColorStop(0.7, 'rgba(240,190,120,0.2)'); g.addColorStop(1, 'rgba(230,170,100,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#f4f7ff'; for (const q of [D.a, D.b]) { ctx.beginPath(); ctx.ellipse(X(q[0]), Y(q[1]), 0.55 * u, 0.95 * u, 0, 0, TAU); ctx.fill(); }
  }
  // past her rating: the glass fogs and crazes, and water weeps in thin jets from her seams (as on the painted hull)
  if (stress > 0.03) {
    for (const [px, py, pr] of ports) {
      ctx.fillStyle = `rgba(205,215,220,${(0.1 + stress * 0.32).toFixed(3)})`; ctx.beginPath(); ctx.arc(px, py, pr * 0.82, 0, TAU); ctx.fill();
      if (stress > 0.35) {
        ctx.strokeStyle = `rgba(18,22,24,${((stress - 0.35) * 0.9).toFixed(3)})`; ctx.lineWidth = Math.max(0.5, 0.18 * u);
        for (let k = 0, nn = 2 + Math.floor(stress * 5); k < nn; k++) { const a = k * 2.3 + 0.4, r0 = pr * 0.8, r1 = pr * (0.25 + 0.3 * ((k * 0.37) % 1));
          ctx.beginPath(); ctx.moveTo(px + Math.cos(a) * r0, py + Math.sin(a) * r0); ctx.lineTo(px + Math.cos(a + 0.25) * (r0 + r1) / 2, py + Math.sin(a + 0.25) * (r0 + r1) / 2); ctx.lineTo(px + Math.cos(a - 0.1) * r1, py + Math.sin(a - 0.1) * r1); ctx.stroke(); }
      }
    }
    // four seams on her edge: the top and the keel, a third of the way in from either end
    const leaks = []; for (const [fx, up] of [[0.34, 1], [0.66, 0], [0.6, 1], [0.4, 0]]) { const px = R.w * fx; for (let k = 0; k < R.h; k += 2) { const py = up ? k : R.h - 1 - k; if (subSolid(R, px, py)) { leaks.push([X(px), Y(py), up ? 0.3 : -0.25, up ? -1 : 1]); break; } } }
    const nLeak = Math.min(leaks.length, Math.ceil(stress * leaks.length));
    for (let k = 0; k < nLeak; k++) {
      const [lx, ly, dx, dy] = leaks[k], nl = Math.hypot(dx, dy), ux = dx / nl, uy = dy / nl;
      const len = (2 + stress * 5) * u * (0.8 + 0.2 * Math.sin(t * 17 + k * 3)), w = (0.4 + stress * 1.2) * u;
      const jg = ctx.createLinearGradient(lx, ly, lx + ux * len, ly + uy * len);
      jg.addColorStop(0, `rgba(215,228,235,${(0.35 * stress + 0.1).toFixed(3)})`); jg.addColorStop(1, 'rgba(215,228,235,0)');
      ctx.fillStyle = jg; ctx.beginPath(); ctx.moveTo(lx - uy * w * 0.15, ly + ux * w * 0.15);
      ctx.lineTo(lx + ux * len - uy * w, ly + uy * len + ux * w); ctx.lineTo(lx + ux * len + uy * w, ly + uy * len - ux * w); ctx.lineTo(lx + uy * w * 0.15, ly - ux * w * 0.15); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = `rgba(210,230,240,${(0.25 + stress * 0.35).toFixed(3)})`; ctx.lineWidth = Math.max(0.5, 0.15 * u);
      for (let b = 0; b < 3; b++) { const q = (t * 0.9 + b / 3 + k * 0.31) % 1; ctx.beginPath(); ctx.arc(lx + ux * len * 0.6 + Math.sin(q * 9 + b) * u, ly + uy * len * 0.6 - q * 9 * u, (0.25 + q * 0.4) * u, 0, TAU); ctx.stroke(); }
    }
  }
  // the holes: where the game put them (he swims to that spot to mend one), moved the little it takes to lie on her steel
  for (const q of look.patches || []) {
    let cx = q.u * u, cy = q.v * u; const inv = (x, y) => [(x - D.ox * m) / sc + R.w / 2, (y - D.oy * m) / sc + R.h / 2];
    let [px, py] = inv(cx, cy); const r = q.r * u / sc * 0.7, on = (x, y) => subSolid(R, x, y) && subSolid(R, x - r, y) && subSolid(R, x + r, y) && subSolid(R, x, y - r * 0.7) && subSolid(R, x, y + r * 0.7);
    if (!on(px, py)) { const tx = R.w / 2, ty = R.h * 0.55; for (let k = 1; k <= 24; k++) { const f = k / 24, x1 = px + (tx - px) * f * (Math.abs(py - ty) < R.h * 0.2 ? 1 : 0.25), y1 = py + (ty - py) * f; if (on(x1, y1)) { px = x1; py = y1; break; } } cx = X(px); cy = Y(py); }
    subPatch(ctx, u, t, q, cx, cy);
  }
  return { lampA: [X(D.a[0]), Y(D.a[1])], lampB: [X(D.b[0]), Y(D.b[1])], lampC: null, ports, stern: [X(D.st[0]), Y(D.st[1])] };
}
// (10.0.0) mid-turn she is seen nearly bow-on: for a picture boat, a plain round of her own dark steel where her hull
// is (the painted hull's green round and its sphere belong to the stand-in), her bow glass and her lamp in it
export function drawSubBow(ctx, bx, by, Lp, lights, look) {
  const D = subPicOf(look); if (!D) return false; const R = SUBIMG[D.f], m = Lp / 9, sc = D.L * m / R.w;
  let y0 = 0, y1 = R.h - 1; const px = R.w * 0.6; while (y0 < R.h && !subSolid(R, px, y0)) y0 += 2; while (y1 > 0 && !subSolid(R, px, y1)) y1 -= 2;
  const cy = by + ((y0 + y1) / 2 - R.h / 2) * sc + D.oy * m, r = Math.max(0.6 * m, (y1 - y0) / 2 * sc), ochre = D.f === 'cargo';
  const hg = ctx.createRadialGradient(bx - r * 0.35, cy - r * 0.45, r * 0.08, bx, cy, r);
  hg.addColorStop(0, ochre ? '#a08348' : '#7c8080'); hg.addColorStop(0.6, ochre ? '#6e5a30' : '#4c5052'); hg.addColorStop(1, '#1c1e20');
  ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(bx, cy, r * 0.96, r, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(14,16,18,0.55)'; ctx.lineWidth = Math.max(1, r * 0.035); ctx.beginPath(); ctx.arc(bx, cy, r * 0.7, 0, TAU); ctx.stroke(); /* the bow plate's seam, and its rivets */
  ctx.fillStyle = 'rgba(16,18,20,0.6)'; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + 0.2; ctx.beginPath(); ctx.arc(bx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.84, Math.max(0.6, r * 0.03), 0, TAU); ctx.fill(); }
  const pr = r * 0.24, pg = ctx.createRadialGradient(bx - pr * 0.3, cy - pr * 0.35, pr * 0.1, bx, cy, pr); pg.addColorStop(0, lights ? '#b89a62' : '#3a4a54'); pg.addColorStop(1, lights ? '#4a3c22' : '#10181e');
  ctx.fillStyle = '#17191b'; ctx.beginPath(); ctx.arc(bx, cy, pr * 1.35, 0, TAU); ctx.fill(); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(bx, cy, pr, 0, TAU); ctx.fill();
  if (lights) { ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.ellipse(bx + r * 0.5, cy - r * 0.55, r * 0.07, r * 0.09, 0, 0, TAU); ctx.fill(); }
  return true;
}

export function drawSub(ctx, Lp, t, stress, lights, arm, look = {}) {
  const u = Lp / 100;
  const mk = clamp(look.mark | 0, 0, SUB_MARKS.length - 1), M = SUB_MARKS[mk];
  { const D = subPicOf(look); if (D) return drawSubPic(ctx, Lp, t, stress, lights, arm, look, D, M); } /* (10.0.0, owner) the owner's picture of her; what follows is the stand-in until it has loaded */
  const sleek = !!M.sleek;
  const [cHi, cMid, cBody, cLo] = M.body;
  
  const poly = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(pts[0][0] * u, pts[0][1] * u); for (const [x, y] of pts.slice(1)) ctx.lineTo(x * u, y * u); ctx.closePath(); ctx.fill(); };
  const eng = look.engine || 0;
  // ---------- stern: fins and the propeller in its duct ----------
  if (M.xtail) { // swept X-tail
    poly([[-42, -12], [-55, -24], [-59, -23], [-55, -11]], M.fin);
    poly([[-42, -4], [-55, 8], [-59, 7], [-55, -5]], M.fin);
  } else {
    poly([[-40, -12], [-52, -22], [-57, -21], [-54, -11]], M.fin);
    poly([[-40, -4], [-52, 5], [-57, 4], [-54, -5]], shade(M.fin, -0.12));
  }
  // the propeller: more blades and a bigger disc with each engine refit, spinning faster
  const nBlade = eng >= 10 ? 5 : eng >= 5 ? 4 : 3, pr = 6.5 * (1 + eng * 0.015);
  const spin = t * 14 * (1 + eng * 0.04);
  ctx.fillStyle = sleek ? '#3a3e40' : '#5a5e52';
  for (let k = 0; k < nBlade; k++) { const a = spin + k * TAU / nBlade; const h = Math.sin(a) * pr; ctx.fillRect(-60 * u, (-8.5 + Math.min(0, h)) * u, 1.6 * u, Math.abs(h) * u + 0.5); }
  ctx.fillStyle = '#3c4036'; ctx.beginPath(); ctx.ellipse(-61.5 * u, -8.5 * u, 1.6 * u, 1.6 * u, 0, 0, TAU); ctx.fill(); // hub
  if (look.quiet) {
    // the quiet engine: a thick rubber-lined shroud, ribbed, the prop deep inside it
    ctx.fillStyle = '#16181a';
    ctx.beginPath(); ctx.roundRect(-66 * u, -18.5 * u, 12 * u, 4 * u, 2 * u); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-66 * u, -2.5 * u, 12 * u, 4 * u, 2 * u); ctx.fill();
    ctx.strokeStyle = 'rgba(70,74,76,0.6)'; ctx.lineWidth = Math.max(0.5, 0.25 * u);
    for (let x = -65; x <= -55; x += 2.5) { ctx.beginPath(); ctx.moveTo(x * u, -18.3 * u); ctx.lineTo(x * u, -14.7 * u); ctx.moveTo(x * u, -2.3 * u); ctx.lineTo(x * u, 1.3 * u); ctx.stroke(); }
    ctx.fillStyle = 'rgba(12,13,14,0.6)'; ctx.fillRect(-65.5 * u, -14.5 * u, 11 * u, 12 * u);
  } else {
    const dg = ctx.createLinearGradient(0, -16 * u, 0, -1 * u);
    dg.addColorStop(0, sleek ? shade(M.fin, 0.15) : '#6a7262'); dg.addColorStop(0.5, sleek ? M.fin : '#3e443a'); dg.addColorStop(1, '#1e211b');
    ctx.fillStyle = dg;
    const dl = M.nozzle ? 10 : 8; // the refit lengthened the duct into a proper nozzle
    ctx.beginPath(); ctx.roundRect(-(56 + dl) * u, -16.5 * u, dl * u, 2.4 * u, 1 * u); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-(56 + dl) * u, -2.6 * u, dl * u, 2.4 * u, 1 * u); ctx.fill();
    ctx.fillStyle = 'rgba(20,22,18,0.55)'; ctx.fillRect(-(55.5 + dl) * u, -14.2 * u, (dl - 1) * u, 11.6 * u);
  }
  // ---------- the float hull ----------
  const hull = new Path2D();
  if (!sleek) {
    hull.moveTo(-50 * u, -12 * u);
    hull.bezierCurveTo(-40 * u, -20 * u, -20 * u, -22 * u, 10 * u, -22 * u);
    hull.bezierCurveTo(36 * u, -22 * u, 50 * u, -18 * u, 52 * u, -10 * u);
    hull.bezierCurveTo(53 * u, -3 * u, 46 * u, 2 * u, 36 * u, 2.5 * u);
    hull.lineTo(-20 * u, 2.5 * u);
    hull.bezierCurveTo(-36 * u, 2.5 * u, -46 * u, -2 * u, -50 * u, -6 * u);
  } else {
    // a smoother, fuller fairing with a blunt rounded bow
    hull.moveTo(-53 * u, -10 * u);
    hull.bezierCurveTo(-44 * u, -21 * u, -20 * u, -23.5 * u, 8 * u, -23.5 * u);
    hull.bezierCurveTo(38 * u, -23.5 * u, 54 * u, -18 * u, 54.5 * u, -9 * u);
    hull.bezierCurveTo(55 * u, -1.5 * u, 47 * u, 3 * u, 36 * u, 3 * u);
    hull.lineTo(-22 * u, 3 * u);
    hull.bezierCurveTo(-38 * u, 3 * u, -49 * u, -1.5 * u, -53 * u, -6 * u);
  }
  hull.closePath();
  const hg = ctx.createLinearGradient(0, -23 * u, 0, 3 * u);
  hg.addColorStop(0, cHi); hg.addColorStop(0.18, cMid); hg.addColorStop(0.55, cBody); hg.addColorStop(1, cLo);
  ctx.fillStyle = hg; ctx.fill(hull);
  ctx.save(); ctx.clip(hull);
  if (M.top) {
    // the float: a thick band of syntactic foam along the top, its own colour, shaded round
    const fg = ctx.createLinearGradient(0, -24 * u, 0, -12 * u);
    fg.addColorStop(0, shade(M.top[0], 0.12)); fg.addColorStop(0.5, M.top[0]); fg.addColorStop(1, M.top[1]);
    ctx.fillStyle = fg;
    const bb = M.band || -12; // where the foam meets the hull below
    ctx.beginPath(); ctx.moveTo(-60 * u, -24 * u); ctx.lineTo(60 * u, -24 * u); ctx.lineTo(60 * u, (bb - 0.5) * u);
    ctx.bezierCurveTo(30 * u, (bb - 1.5) * u, -20 * u, (bb - 1) * u, -60 * u, (bb + 1) * u); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = Math.max(0.5, 0.3 * u);
    ctx.beginPath(); ctx.moveTo(-60 * u, (bb + 1) * u); ctx.bezierCurveTo(-20 * u, (bb - 1) * u, 30 * u, (bb - 1.5) * u, 60 * u, (bb - 0.5) * u); ctx.stroke();
    // the shading of a round body over the flat colours
    const vg = ctx.createLinearGradient(0, -24 * u, 0, 3 * u);
    vg.addColorStop(0, 'rgba(255,255,255,0.12)'); vg.addColorStop(0.35, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = vg; ctx.fillRect(-60 * u, -24 * u, 120 * u, 28 * u);
  }
  if (M.stripe) { ctx.fillStyle = M.stripe; ctx.fillRect(-60 * u, -9.5 * u, 120 * u, 1.3 * u); }
  // plating: riveted seams (Mk I), welded seams with some rivets left (Mk II), panel lines after
  ctx.strokeStyle = sleek ? 'rgba(20,22,22,0.22)' : 'rgba(15,17,13,0.45)'; ctx.lineWidth = Math.max(0.6, (sleek ? 0.22 : 0.35) * u);
  const seams = sleek ? [-30, -6, 22] : [-34, -18, -2, 14, 30];
  for (const x of seams) { ctx.beginPath(); ctx.moveTo(x * u, -24 * u); ctx.quadraticCurveTo((x + 1) * u, -10 * u, x * u, 3 * u); ctx.stroke(); }
  if (!sleek) { ctx.beginPath(); ctx.moveTo(-52 * u, -9 * u); ctx.bezierCurveTo(-20 * u, -11 * u, 30 * u, -11 * u, 54 * u, -8 * u); ctx.stroke(); }
  if (M.rivets) {
    ctx.fillStyle = 'rgba(12,14,10,0.7)';
    for (const [i, x] of seams.entries()) { if (M.rivets < 1 && i % 2) continue; for (let j = 0; j < 9; j++) { ctx.beginPath(); ctx.arc((x + 1.2) * u, (-19.5 + j * 2.4) * u, 0.32 * u, 0, TAU); ctx.fill(); } }
  }
  if (M.refit) {
    // the refit's new plates, a shade fresher than the old steel around them, with weld beads
    ctx.fillStyle = 'rgba(140,155,165,0.16)';
    for (const [x, y, w, h] of [[-12, -21, 12, 9], [18, -18, 10, 8], [-40, -12, 9, 7]]) { ctx.fillRect(x * u, y * u, w * u, h * u); ctx.strokeStyle = 'rgba(30,34,38,0.5)'; ctx.lineWidth = Math.max(0.5, 0.25 * u); ctx.strokeRect(x * u, y * u, w * u, h * u); }
  }
  if (sleek) {
    // access hatches and lifting points in the fairing
    ctx.strokeStyle = 'rgba(30,32,32,0.3)'; ctx.lineWidth = Math.max(0.5, 0.2 * u);
    for (const [x, y, w, h] of [[-26, -8, 8, 5], [30, -7, 6, 4]]) { ctx.beginPath(); ctx.roundRect(x * u, y * u, w * u, h * u, 0.8 * u); ctx.stroke(); }
  }
  // rust streaks and grime, less with every refit
  const nRust = Math.round(18 * M.rust);
  for (let k = 0; k < nRust; k++) {
    const x = -44 + ((k * 37) % 92), len = 4 + (k % 5) * 2.2;
    const rg = ctx.createLinearGradient(0, -20 * u, 0, (-20 + len) * u);
    rg.addColorStop(0, `rgba(${118 + (k % 3) * 12},62,30,${(0.35 * Math.min(1, M.rust * 1.6)).toFixed(3)})`); rg.addColorStop(1, 'rgba(118,62,30,0)');
    ctx.fillStyle = rg; ctx.fillRect(x * u, -20 * u, (0.5 + (k % 3) * 0.35) * u, len * u);
  }
  ctx.fillStyle = `rgba(10,12,8,${(0.12 + 0.23 * M.rust).toFixed(3)})`; ctx.fillRect(-60 * u, -3 * u, 120 * u, 6 * u);
  ctx.strokeStyle = 'rgba(230,235,225,0.22)'; ctx.lineWidth = 1.2 * u;
  ctx.beginPath(); ctx.moveTo(-36 * u, -19 * u); ctx.bezierCurveTo(-10 * u, -21.5 * u, 30 * u, -21.5 * u, 46 * u, -16.5 * u); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(10,12,8,0.6)'; ctx.lineWidth = Math.max(0.6, 0.3 * u); ctx.stroke(hull);
  // horizontal stern plane, seen edge-on
  poly([[-44, -9.5], [-58, -9.2], [-58, -7.6], [-44, -7.4]], shade(M.fin, -0.15));
  // the hull number: never mirrored, whichever way she faces
  {
    const m = ctx.getTransform(), flip = m.a < 0;
    ctx.save(); ctx.translate(28 * u, (M.top ? -5 : -14) * u); if (flip) ctx.scale(-1, 1);
    const nm = hullName(M, look.name); ctx.fillStyle = M.faired ? 'rgba(225,232,232,0.55)' : M.numCol || (M.top ? 'rgba(40,40,38,0.55)' : 'rgba(205,195,165,0.32)'); ctx.font = `bold ${(nm.length > 7 ? 5.5 * 7 / nm.length : 5.5) * u}px monospace`; ctx.textAlign = 'center'; ctx.fillText(nm, 0, 2 * u);
    ctx.restore();
  }
  // ---------- on deck ----------
  if (M.rail) {
    ctx.strokeStyle = 'rgba(30,33,27,0.95)'; ctx.lineWidth = Math.max(0.6, 0.35 * u);
    ctx.beginPath(); ctx.moveTo(-26 * u, -25 * u); ctx.lineTo(30 * u, -25 * u); ctx.stroke();
    for (let x = -26; x <= 30; x += 4) { ctx.beginPath(); ctx.moveTo(x * u, -25 * u); ctx.lineTo(x * u, -21.8 * u); ctx.stroke(); }
  } else {
    // a lifting eye for the crane, and a strobe
    ctx.strokeStyle = '#3a3e40'; ctx.lineWidth = 0.7 * u; ctx.beginPath(); ctx.arc(-18 * u, -23.4 * u, 1.3 * u, Math.PI, TAU); ctx.stroke();
    ctx.fillStyle = lights && (t * 1.2) % 1 < 0.08 ? '#ffffff' : '#5a6064'; ctx.beginPath(); ctx.arc(36 * u, -22.5 * u, 0.6 * u, 0, TAU); ctx.fill();
  }
  // side thrusters (deep marks, or a big engine refit): small ducted pods on the deck
  if (M.thrusters || eng >= 10) {
    for (const x of [-34, 28]) {
      ctx.fillStyle = sleek ? '#2e3236' : '#30352c';
      ctx.fillRect((x - 0.7) * u, -23.5 * u, 1.4 * u, 4 * u); // its pylon down into the hull
      ctx.beginPath(); ctx.roundRect((x - 2.5) * u, -27 * u, 5 * u, 4.2 * u, 1.2 * u); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect((x - 1.8) * u, -26.5 * u, 3.6 * u, 0.8 * u);
      const s2 = Math.sin(t * 30 + x) * 1.6;
      ctx.fillStyle = '#6a6e70'; ctx.fillRect((x - Math.abs(s2)) * u, -25.4 * u, Math.abs(s2) * 2 * u + 0.5, 0.5 * u);
    }
  }
  // ---------- the tower ----------
  if (M.tower === 'old') {
    const tg = ctx.createLinearGradient(-9 * u, 0, 9 * u, 0);
    tg.addColorStop(0, shade(cBody, -0.25)); tg.addColorStop(0.4, cMid); tg.addColorStop(1, shade(cBody, -0.35));
    ctx.fillStyle = tg;
    ctx.beginPath(); ctx.moveTo(-9 * u, -21.5 * u); ctx.lineTo(-7 * u, -30 * u); ctx.lineTo(7 * u, -30 * u); ctx.lineTo(10 * u, -21.5 * u); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(10,12,8,0.55)'; ctx.lineWidth = Math.max(0.5, 0.3 * u); ctx.stroke();
    for (const x of [-3.5, 2.5]) { ctx.fillStyle = '#14160f'; ctx.beginPath(); ctx.arc(x * u, -26 * u, 1.2 * u, 0, TAU); ctx.fill(); ctx.fillStyle = lights ? 'rgba(240,200,140,0.8)' : 'rgba(60,70,60,0.8)'; ctx.beginPath(); ctx.arc(x * u, -26 * u, 0.75 * u, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = '#4a4f44'; ctx.lineWidth = 0.5 * u;
    ctx.beginPath(); ctx.ellipse(0, -31 * u, 3.4 * u, 0.9 * u, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -30 * u); ctx.lineTo(0, -31.8 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5 * u, -30 * u); ctx.lineTo(5 * u, -36 * u); ctx.stroke(); // mast
    ctx.fillStyle = lights ? '#ffe8b0' : '#4a4436'; ctx.beginPath(); ctx.arc(5 * u, -36.4 * u, 0.6 * u, 0, TAU); ctx.fill();
  } else if (M.tower === 'dome') {
    // the 1960s work boat: the pilot sits in an acrylic bubble on the deck, forward, and looks out
    const dx = 14, dy = -22, dr = 8.5;
    ctx.fillStyle = shade(cBody, -0.3); ctx.beginPath(); ctx.ellipse(dx * u, dy * u, (dr + 1.6) * u, 1.6 * u, 0, 0, TAU); ctx.fill(); // its seat ring
    const ag = ctx.createRadialGradient((dx + 2.5) * u, (dy - 6) * u, 0.5 * u, dx * u, (dy - 2) * u, dr * u);
    ag.addColorStop(0, lights ? 'rgba(255,236,190,0.55)' : 'rgba(200,230,240,0.35)'); ag.addColorStop(0.7, lights ? 'rgba(200,170,120,0.28)' : 'rgba(90,140,160,0.22)'); ag.addColorStop(1, 'rgba(40,70,80,0.35)');
    ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(dx * u, dy * u, dr * u, Math.PI, TAU); ctx.closePath(); ctx.fill();
    // the pilot inside, a dark shape behind the acrylic, and the panel lights
    ctx.fillStyle = 'rgba(20,24,26,0.55)'; ctx.beginPath(); ctx.arc((dx - 1.5) * u, (dy - 4.6) * u, 1.9 * u, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse((dx - 1.8) * u, (dy - 1.2) * u, 3 * u, 2.4 * u, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = lights ? '#ffcf70' : '#6a5a3a'; for (let k = 0; k < 3; k++) ctx.fillRect((dx + 2.5 + k * 1.3) * u, (dy - 1.6) * u, 0.7 * u, 0.6 * u);
    ctx.strokeStyle = 'rgba(230,245,250,0.7)'; ctx.lineWidth = 0.5 * u; ctx.beginPath(); ctx.arc(dx * u, dy * u, (dr - 1.4) * u, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke(); // the shine on it
    ctx.strokeStyle = 'rgba(20,24,26,0.6)'; ctx.lineWidth = 0.35 * u; ctx.beginPath(); ctx.arc(dx * u, dy * u, dr * u, Math.PI, TAU); ctx.stroke();
    // a stubby mast with its lamp, aft of the bubble
    ctx.strokeStyle = '#3a3a36'; ctx.lineWidth = 0.5 * u; ctx.beginPath(); ctx.moveTo(-4 * u, -22 * u); ctx.lineTo(-4 * u, -30 * u); ctx.stroke();
    ctx.fillStyle = lights ? '#ffe8b0' : '#4a4436'; ctx.beginPath(); ctx.arc(-4 * u, -30.3 * u, 0.6 * u, 0, TAU); ctx.fill();
  } else {
    // a low faired sail (or, on the last hull, just a raised hatch), in the float's colour
    const h = M.tower === 'hatch' ? 3.2 : M.sailH || 6;
    const sg2 = ctx.createLinearGradient(0, (-23 - h) * u, 0, -22 * u);
    const tc = M.sail || (M.top ? M.top[0] : cMid);
    sg2.addColorStop(0, shade(tc, 0.1)); sg2.addColorStop(1, shade(tc, -0.2));
    ctx.fillStyle = sg2;
    ctx.beginPath(); ctx.moveTo(-10 * u, -22.5 * u); ctx.bezierCurveTo(-8 * u, (-23 - h) * u, 6 * u, (-23.5 - h) * u, 11 * u, -22.5 * u); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = Math.max(0.5, 0.25 * u); ctx.stroke();
    ctx.fillStyle = '#2a2e30'; ctx.beginPath(); ctx.ellipse(0, (-22.8 - h) * u, 3 * u, 0.7 * u, 0, 0, TAU); ctx.fill(); // the hatch
    if (M.tower === 'sail') { ctx.fillStyle = lights ? 'rgba(240,210,160,0.85)' : '#2a3034'; ctx.beginPath(); ctx.roundRect(3 * u, (-21.5 - h * 0.7) * u, 3.5 * u, 1.5 * u, 0.6 * u); ctx.fill(); }
    ctx.strokeStyle = '#3a3e40'; ctx.lineWidth = 0.5 * u; ctx.beginPath(); ctx.moveTo(6 * u, (-22.5 - h * 0.6) * u); ctx.lineTo(6 * u, (-29 - h * 0.4) * u); ctx.stroke(); // radio whip
    ctx.fillStyle = lights ? '#ffe8b0' : '#4a4436'; ctx.beginPath(); ctx.arc(6 * u, (-29.3 - h * 0.4) * u, 0.55 * u, 0, TAU); ctx.fill();
  }
  // the recall unit: an acoustic transponder on the deck, its green light blinking when it pings
  if (look.recall) {
    const x = -10, top = M.tower === 'old' ? -24 : -23.5;
    ctx.fillStyle = '#d8b030'; ctx.beginPath(); ctx.roundRect((x - 1.2) * u, (top - 5) * u, 2.4 * u, 5 * u, 0.8 * u); ctx.fill();
    ctx.fillStyle = '#2a2e30'; ctx.fillRect((x - 1.3) * u, (top - 3.2) * u, 2.6 * u, 0.6 * u);
    const ping = (t * 0.5) % 1 < 0.06;
    ctx.fillStyle = ping ? '#7aff9a' : '#2a5034'; ctx.beginPath(); ctx.arc(x * u, (top - 5.4) * u, 0.55 * u, 0, TAU); ctx.fill();
  }
  // ---------- under the hull: ballast, bottles, sample basket ----------
  // shot-ballast hoppers: iron shot held by an electromagnet, dropped to rise. More with each refit.
  const nHop = 1 + Math.min(3, Math.floor((look.ballast || 0) / 4));
  for (let i = 0; i < nHop; i++) {
    const x = -24 - i * 7.5, w = 5.5;
    poly([[x - w / 2, 2], [x + w / 2, 2], [x + w * 0.3, 7.5], [x - w * 0.3, 7.5]], sleek ? '#3a3e40' : '#33382f');
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect((x - w * 0.3) * u, 6.8 * u, w * 0.6 * u, 0.7 * u);
    ctx.fillStyle = '#7a3a2a'; ctx.fillRect((x - 0.6) * u, 7.5 * u, 1.2 * u, 0.8 * u); // the magnet's release
  }
  // the cabin's breathing gas: high-pressure bottles strapped along the hull, one more for each few refits
  const nBot = 1 + Math.min(4, Math.floor((look.air || 0) / 7));
  const botCol = sleek ? '#d8dcd8' : '#5a7a4a';
  for (let i = 0; i < nBot; i++) {
    const x = -46 + i * 7.2, y = i % 2 ? -4.2 : -6.4;
    const bg = ctx.createLinearGradient(0, (y - 1.3) * u, 0, (y + 1.3) * u);
    bg.addColorStop(0, shade(botCol, 0.25)); bg.addColorStop(0.5, botCol); bg.addColorStop(1, shade(botCol, -0.45));
    ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x * u, (y - 1.3) * u, 6.4 * u, 2.6 * u, 1.3 * u); ctx.fill();
    ctx.fillStyle = '#2a2c2a'; ctx.fillRect((x + 1.6) * u, (y - 1.4) * u, 0.5 * u, 2.8 * u); ctx.fillRect((x + 4.4) * u, (y - 1.4) * u, 0.5 * u, 2.8 * u); // straps
    ctx.fillStyle = '#8a8c88'; ctx.fillRect((x + 6.2) * u, (y - 0.4) * u, 0.8 * u, 0.8 * u); // valve
  }
  // ---------- the crew sphere and its frame ----------
  const gx = 6 * u, gy = 10 * u, gr = 13 * u;
  // the backup air tanks: yellow bottles racked upright behind the sphere
  const nRack = Math.max(1, look.rack || 1);
  for (let i = 0; i < nRack; i++) {
    const x = -9.5 - i * 3.2;
    const yg = ctx.createLinearGradient(x * u, 0, (x + 2.6) * u, 0);
    yg.addColorStop(0, '#f0c040'); yg.addColorStop(0.6, '#c8961e'); yg.addColorStop(1, '#6a4e10');
    ctx.fillStyle = yg; ctx.beginPath(); ctx.roundRect(x * u, 3.5 * u, 2.6 * u, 9 * u, 1.3 * u); ctx.fill();
    ctx.fillStyle = '#3a3a36'; ctx.fillRect((x + 0.9) * u, 2.6 * u, 0.8 * u, 1 * u);
  }
  if (nRack) { ctx.fillStyle = '#2a2e26'; ctx.fillRect((-10 - (nRack - 1) * 3.2) * u, 7 * u, (nRack * 3.2 + 1) * u, 0.7 * u); } // the rack's strap
  // the oilfield boat's tool frame under the bow: a cage of tubing with a cutter and a torque tool
  if (M.toolFrame) {
    ctx.strokeStyle = '#c8b020'; ctx.lineWidth = 0.9 * u; ctx.lineJoin = 'round';
    ctx.strokeRect(24 * u, 3 * u, 16 * u, 15 * u);
    ctx.beginPath(); ctx.moveTo(24 * u, 3 * u); ctx.lineTo(40 * u, 18 * u); ctx.moveTo(24 * u, 10.5 * u); ctx.lineTo(40 * u, 10.5 * u); ctx.stroke();
    ctx.fillStyle = '#2e3236'; ctx.beginPath(); ctx.roundRect(27 * u, 12 * u, 5 * u, 4 * u, 0.8 * u); ctx.fill();   // torque tool
    ctx.fillStyle = '#d04a2a'; ctx.fillRect(34 * u, 5 * u, 4 * u, 3.4 * u);                                       // cutter
    ctx.fillStyle = '#8a8e90'; ctx.beginPath(); ctx.moveTo(38 * u, 5.4 * u); ctx.lineTo(40.5 * u, 6.7 * u); ctx.lineTo(38 * u, 8 * u); ctx.fill();
  }
  // the Alvin-type's sample basket, slung out in front: a frame of bars and netting
  if (M.basket) {
    ctx.strokeStyle = '#3a3e42'; ctx.lineWidth = 0.8 * u;
    ctx.beginPath(); ctx.moveTo(30 * u, 4 * u); ctx.lineTo(44 * u, 7 * u); ctx.lineTo(44 * u, 14 * u); ctx.lineTo(30 * u, 14 * u); ctx.stroke();
    ctx.strokeStyle = 'rgba(70,76,80,0.6)'; ctx.lineWidth = 0.3 * u; ctx.beginPath();
    for (let x = 32; x < 44; x += 2) { ctx.moveTo(x * u, (4 + (x - 30) * 3 / 14) * u); ctx.lineTo(x * u, 14 * u); }
    for (let y = 8; y < 14; y += 2) { ctx.moveTo(30 * u, y * u); ctx.lineTo(44 * u, y * u); }
    ctx.stroke();
    ctx.fillStyle = 'rgba(150,140,120,0.8)'; ctx.beginPath(); ctx.ellipse(37 * u, 13 * u, 3 * u, 1.2 * u, 0, Math.PI, TAU); ctx.fill(); // a rock sample
    ctx.fillStyle = '#e8e6e0'; ctx.beginPath(); ctx.roundRect(40 * u, 9.5 * u, 1.6 * u, 4.4 * u, 0.6 * u); ctx.fill(); // a push core
  }
  // landing skids (research hulls)
  if (M.skids) {
    ctx.strokeStyle = '#2e3236'; ctx.lineWidth = 1.1 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14 * u, 2 * u); ctx.lineTo(-17 * u, 25 * u); ctx.moveTo(30 * u, 2 * u); ctx.lineTo(28 * u, 25 * u); ctx.stroke();
    ctx.lineWidth = 1.4 * u; ctx.beginPath(); ctx.moveTo(-22 * u, 25.5 * u); ctx.lineTo(33 * u, 25.5 * u); ctx.stroke();
    ctx.lineCap = 'butt';
  }
  ctx.fillStyle = '#2a2e26';
  ctx.beginPath(); ctx.moveTo(-6 * u, 2 * u); ctx.lineTo(-2 * u, 2 * u); ctx.lineTo(1 * u, 0 * u); ctx.lineTo(-4 * u, 0); ctx.fill();
  ctx.beginPath(); ctx.moveTo(14 * u, 0); ctx.lineTo(18 * u, 0); ctx.lineTo(15 * u, 2.5 * u); ctx.lineTo(11 * u, 2.5 * u); ctx.fill();
  ctx.fillRect(-2 * u, 1 * u, 16 * u, 2.4 * u); // trunk joining sphere to hull
  if (M.faired) {
    // the last hull wraps the sphere in a smooth fairing: charcoal below, white above
    const fp = new Path2D();
    fp.moveTo(-9 * u, 1 * u); fp.bezierCurveTo(-11 * u, 14 * u, -4 * u, 25 * u, 7 * u, 25 * u);
    fp.bezierCurveTo(19 * u, 25 * u, 23 * u, 14 * u, 21 * u, 1 * u); fp.closePath();
    const fg2 = ctx.createLinearGradient(0, 0, 0, 25 * u);
    fg2.addColorStop(0, '#4a5258'); fg2.addColorStop(0.6, '#2a2f34'); fg2.addColorStop(1, '#111416');
    ctx.fillStyle = fg2; ctx.fill(fp);
    ctx.save(); ctx.clip(fp); ctx.fillStyle = M.stripe; ctx.fillRect(-12 * u, 15 * u, 36 * u, 1.2 * u); ctx.restore();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = Math.max(0.5, 0.3 * u); ctx.stroke(fp);
    // the titanium sphere shows only round its viewport
    const sg = ctx.createRadialGradient(gx + 5 * u, gy - 4 * u, 1, gx + 6 * u, gy - 2 * u, 7 * u);
    sg.addColorStop(0, M.sphere[0]); sg.addColorStop(0.6, M.sphere[1]); sg.addColorStop(1, M.sphere[2]);
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(gx + 6.5 * u, gy - 2.5 * u, 5.5 * u, 0, TAU); ctx.fill();
  } else {
    const sg = ctx.createRadialGradient(gx - 5 * u, gy - 6 * u, 1, gx, gy, gr);
    sg.addColorStop(0, M.sphere[0]); sg.addColorStop(0.45, M.sphere[1]); sg.addColorStop(1, M.sphere[2]);
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(gx, gy, gr, 0, TAU); ctx.fill();
    if (M.oldSphere) {
      // bolted equator flange (cast hemispheres)
      ctx.strokeStyle = '#1c1f19'; ctx.lineWidth = 1.2 * u;
      ctx.beginPath(); ctx.ellipse(gx, gy, gr, gr * 0.16, 0, 0, Math.PI); ctx.stroke();
      ctx.fillStyle = 'rgba(160,165,145,0.5)';
      const nb = M.refit ? 18 : 12;
      for (let k = 1; k < nb; k++) { const a = (k / nb) * Math.PI; ctx.beginPath(); ctx.arc(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr * 0.16, 0.35 * u, 0, TAU); ctx.fill(); }
    } else {
      // forged or titanium: a single fine equator weld, and the hatch ring on top
      ctx.strokeStyle = 'rgba(20,22,24,0.45)'; ctx.lineWidth = 0.5 * u;
      ctx.beginPath(); ctx.ellipse(gx, gy, gr, gr * 0.16, 0, 0, Math.PI); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 0.8 * u;
      ctx.beginPath(); ctx.arc(gx, gy, gr * 0.92, 3.5, 4.4); ctx.stroke();
    }
  }
  // viewports: thick bevelled rims, warm light inside. Deeper hulls have smaller, thicker windows.
  const [p1, p2] = M.ports;
  const ports = M.faired ? [[gx + 6.5 * u, gy - 2.5 * u, p1 * u]] : [[gx + 7.5 * u, gy - 2.5 * u, p1 * u], [gx - 3 * u, gy + 5.5 * u, p2 * u]];
  for (const [px, py, pr2] of ports) {
    const rim = ctx.createRadialGradient(px - pr2 * 0.4, py - pr2 * 0.4, 0, px, py, pr2 * 1.5);
    rim.addColorStop(0, M.tiRim ? '#e4e8ea' : '#9aa08c'); rim.addColorStop(1, '#22251e');
    ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(px, py, pr2 * (sleek ? 1.6 : 1.45), 0, TAU); ctx.fill();
    const pg = ctx.createRadialGradient(px - pr2 * 0.3, py - pr2 * 0.3, 0, px, py, pr2);
    pg.addColorStop(0, lights ? '#ffe2a8' : '#3a3428'); pg.addColorStop(1, lights ? '#9a6a34' : '#141210');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, pr2, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.4 * u; ctx.beginPath(); ctx.arc(px, py, pr2 * 0.7, 3.6, 4.6); ctx.stroke();
  }
  // ---------- the sample basket at the bow: the open tank, and the pressure chambers in it ----------
  {
    const tl = look.tank || 0, x0 = 21, w = 9 + tl * 1.6, y0 = 3.5, h = 5.5;
    ctx.fillStyle = 'rgba(30,34,30,0.35)'; ctx.fillRect(x0 * u, y0 * u, w * u, h * u);
    ctx.strokeStyle = sleek ? '#3a3e40' : '#3a3f34'; ctx.lineWidth = Math.max(0.5, 0.3 * u);
    ctx.strokeRect(x0 * u, y0 * u, w * u, h * u);
    ctx.lineWidth = Math.max(0.4, 0.15 * u); ctx.strokeStyle = 'rgba(70,76,70,0.7)';
    ctx.beginPath(); for (let x = x0 + 1.2; x < x0 + w; x += 1.2) { ctx.moveTo(x * u, y0 * u); ctx.lineTo(x * u, (y0 + h) * u); } for (let y = y0 + 1.2; y < y0 + h; y += 1.2) { ctx.moveTo(x0 * u, y * u); ctx.lineTo((x0 + w) * u, y * u); } ctx.stroke();
    // pressure chambers: clear blue cylinders, thicker-capped as their rating rises
    const nc = Math.max(1, look.chambers || 1), cap = 0.5 + Math.min(1, (look.chamberLv || 0) / 12) * 0.8;
    for (let i = 0; i < nc; i++) {
      const cx = x0 + 1 + i * 2.6; if (cx + 2 > x0 + w) break;
      const cg = ctx.createLinearGradient(cx * u, 0, (cx + 2) * u, 0);
      cg.addColorStop(0, 'rgba(120,190,230,0.75)'); cg.addColorStop(0.5, 'rgba(190,230,250,0.85)'); cg.addColorStop(1, 'rgba(60,120,170,0.75)');
      ctx.fillStyle = cg; ctx.fillRect(cx * u, (y0 + 0.6) * u, 2 * u, (h - 1.2) * u);
      ctx.fillStyle = '#3a3e40'; ctx.fillRect((cx - 0.1) * u, (y0 + 0.4) * u, 2.2 * u, cap * u); ctx.fillRect((cx - 0.1) * u, (y0 + h - 0.4 - cap) * u, 2.2 * u, cap * u);
    }
  }
  // ---------- lamps ----------
  if (M.ledBars) {
    for (const [lx, ly] of [[47, -5], [19, 13.5]]) {
      ctx.fillStyle = '#1a1c1e'; ctx.beginPath(); ctx.roundRect((lx - 3) * u, (ly - 3) * u, 4.5 * u, 6 * u, 0.8 * u); ctx.fill();
      ctx.fillStyle = lights ? '#f4f8ff' : '#3a3e40';
      for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc((lx + 0.6) * u, (ly - 2.1 + k * 1.4) * u, 0.45 * u, 0, TAU); ctx.fill(); }
    }
  } else {
    for (const [lx, ly] of [[48, -4], [20, 13.5]]) {
      ctx.fillStyle = '#1c1f19'; ctx.beginPath(); ctx.roundRect((lx - 3.5) * u, (ly - 2.2) * u, 4.5 * u, 4.4 * u, 1 * u); ctx.fill();
      ctx.fillStyle = lights ? '#f4f7ff' : '#3a3e38'; ctx.beginPath(); ctx.ellipse((lx + 1) * u, ly * u, 0.7 * u, 1.8 * u, 0, 0, TAU); ctx.fill();
    }
  }
  // navigation lights: red to port (we see the near side), a green glint at the bow
  ctx.fillStyle = lights ? '#ff4030' : '#502420'; ctx.beginPath(); ctx.arc(-30 * u, -21 * u, 0.6 * u, 0, TAU); ctx.fill();
  ctx.fillStyle = lights ? '#40ff70' : '#205030'; ctx.beginPath(); ctx.arc(44 * u, -15 * u, 0.6 * u, 0, TAU); ctx.fill();
  subArm(ctx, u, t, arm, look, 14 * u, 17 * u, sleek, M.tiRim);
  // sacrificial anodes on the frame
  ctx.fillStyle = '#7a7c74'; ctx.fillRect(-5 * u, 6 * u, 2 * u, 1.2 * u); ctx.fillRect(16 * u, 4 * u, 2 * u, 1.2 * u);
  // past its rating the hull shows the strain: the viewports fog as the cold steel sweats and fine
  // crazing spreads in the acrylic; seawater weeps from the sphere's seams in thin jets of mist; small
  // streams of bubbles work out of the joints. All of it grows toward crush depth.
  if (stress > 0.03) {
    for (const [px, py, pr] of ports) {
      ctx.fillStyle = `rgba(205,215,220,${(0.1 + stress * 0.32).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(px, py, pr * 0.82, 0, TAU); ctx.fill();
      if (stress > 0.35) {
        ctx.strokeStyle = `rgba(18,22,24,${((stress - 0.35) * 0.9).toFixed(3)})`; ctx.lineWidth = Math.max(0.5, 0.18 * u);
        const nn = 2 + Math.floor(stress * 5);
        for (let k = 0; k < nn; k++) {
          const a = k * 2.3 + 0.4, r0 = pr * 0.8, r1 = pr * (0.25 + 0.3 * ((k * 0.37) % 1));
          ctx.beginPath(); ctx.moveTo(px + Math.cos(a) * r0, py + Math.sin(a) * r0);
          ctx.lineTo(px + Math.cos(a + 0.25) * (r0 + r1) / 2, py + Math.sin(a + 0.25) * (r0 + r1) / 2); ctx.lineTo(px + Math.cos(a - 0.1) * r1, py + Math.sin(a - 0.1) * r1); ctx.stroke();
        }
      }
    }
    const leaks = [[gx - gr * 0.97, gy - 2 * u, -1, 0.2], [gx + gr * 0.93, gy + 3 * u, 1, -0.1], [gx - 3 * u, gy + gr * 0.97, -0.3, 1], [gx + 4 * u, gy - gr * 0.95, 0.4, -1]];
    const nLeak = Math.min(leaks.length, Math.ceil(stress * leaks.length));
    for (let k = 0; k < nLeak; k++) {
      const [lx, ly, dx, dy] = leaks[k], nl = Math.hypot(dx, dy), ux = dx / nl, uy = dy / nl;
      const len = (2 + stress * 5) * u * (0.8 + 0.2 * Math.sin(t * 17 + k * 3)), w = (0.4 + stress * 1.2) * u;
      const jg = ctx.createLinearGradient(lx, ly, lx + ux * len, ly + uy * len);
      jg.addColorStop(0, `rgba(215,228,235,${(0.35 * stress + 0.1).toFixed(3)})`); jg.addColorStop(1, 'rgba(215,228,235,0)');
      ctx.fillStyle = jg; ctx.beginPath(); ctx.moveTo(lx - uy * w * 0.15, ly + ux * w * 0.15);
      ctx.lineTo(lx + ux * len - uy * w, ly + uy * len + ux * w); ctx.lineTo(lx + ux * len + uy * w, ly + uy * len - ux * w); ctx.lineTo(lx + uy * w * 0.15, ly - ux * w * 0.15); ctx.closePath(); ctx.fill();
      // the bubbles it carries off, rising
      ctx.strokeStyle = `rgba(210,230,240,${(0.25 + stress * 0.35).toFixed(3)})`; ctx.lineWidth = Math.max(0.5, 0.15 * u);
      for (let b = 0; b < 3; b++) {
        const q = (t * 0.9 + b / 3 + k * 0.31) % 1;
        ctx.beginPath(); ctx.arc(lx + ux * len * 0.6 + Math.sin(q * 9 + b) * u, ly + uy * len * 0.6 - q * 9 * u, (0.25 + q * 0.4) * u, 0, TAU); ctx.stroke();
      }
    }
  }
  // ---------- damage: each patch a dent stove into the plating, cracked, rust-edged, leaking ----------
  for (const q of look.patches || []) subPatch(ctx, u, t, q, q.u * u, q.v * u);
  // ---------- the light mast (an add-on, 2.3.5): a pole raised aft of the tower with a floodlight on
  // top, which lights a wide stretch of the water around and below her ----------
  let lampC = null;
  if (look.mast) {
    const mx = -24, base = -14, topY = -40;
    ctx.fillStyle = '#3a3f3a'; ctx.fillRect((mx - 1.4) * u, (base - 2) * u, 2.8 * u, 2.5 * u); // its foot on the hull
    ctx.strokeStyle = '#8a918a'; ctx.lineWidth = 1.3 * u; ctx.beginPath(); ctx.moveTo(mx * u, base * u); ctx.lineTo(mx * u, topY * u); ctx.stroke();
    ctx.strokeStyle = '#5a605a'; ctx.lineWidth = 0.6 * u; ctx.beginPath(); ctx.moveTo((mx - 3) * u, (base - 1) * u); ctx.lineTo(mx * u, (topY + 8) * u); ctx.moveTo((mx + 3) * u, (base - 1) * u); ctx.lineTo(mx * u, (topY + 8) * u); ctx.stroke(); // stays
    ctx.fillStyle = '#2c302c'; ctx.beginPath(); ctx.roundRect((mx - 3.2) * u, (topY - 2.6) * u, 6.4 * u, 3.4 * u, 0.8 * u); ctx.fill(); // the lamp housing
    ctx.fillStyle = lights ? '#fff6dc' : '#6a6e66'; ctx.beginPath(); ctx.roundRect((mx + 0.6) * u, (topY - 2) * u, 2.4 * u, 2.2 * u, 0.6 * u); ctx.fill(); // its glass, forward
    lampC = [(mx + 2) * u, (topY - 0.9) * u];
  }
  return { lampA: [49 * u, -4 * u], lampB: [21 * u, 13.5 * u], lampC, ports };
}

// Small weathered work boat with an A-frame crane. Origin at the waterline centre. Faces -x (bow left).
// ---------- the Margaret's geometry, shared with the game (2.5.0) ----------
// The boat is drawn 14 m long in 100 units: BOAT_U metres a unit. x is + toward the stern, y + down,
// the origin on the waterline at her middle. Things that stand on her (Earl) are drawn in her frame, so
// they rock with her: the render rotates by the sea's slope and then by boatRock(t), as drawBoat does.
export const BOAT_U = 0.14;
export const boatRock = (t) => Math.sin(t * 0.8) * 0.02;
export const BOAT_LADDER = 9;  // the boarding ladder on her near side (units)
export const BOAT_DOOR = 19;   // the wheelhouse door (units)
// the top of her deck at x (units): the sheer curve forward, a gentle fall aft
export function deckLine(xu) {
  if (xu >= 20) return -10.5 - Math.min(26, xu - 20) / 26;
  const x = Math.max(-56, xu), tt = (-72 + Math.sqrt(5184 + 16 * (56 + x))) / 8; // the sheer is a quadratic curve: x(t) = -56 + 72t + 4t²
  return -16 + 11 * tt - 5.5 * tt * tt;
}
// (7.4.0) the radar bar on the mast, sweeping round (foreshortened). Drawn every frame on its own: inside the boat's
// cached picture it turned at the picture's 4 repaints a second and looked like 3 fps. dim darkens it with the hour
export function drawBoatRadar(ctx, u, t, dim = 0) {
  const rad = Math.abs(Math.cos(t * 2.4)), c = Math.round(216 * (1 - dim)), c2 = Math.round(200 * (1 - dim));
  ctx.fillStyle = `rgb(${c},${Math.round(212 * (1 - dim))},${c2})`; ctx.fillRect((4 - 5 * rad) * u, -50 * u, 10 * rad * u + 0.6 * u, 1.2 * u);
}
export function drawBoat(ctx, Lp, t, sub, mirrored = false, opts = {}) {
  void 0;
  // A small, hard-worked dive-support boat, bow to the left: a flared bow and a curved sheer line,
  // a red boot-top at the waterline, rub rail, plating seams and rust; a wheelhouse with framed
  // windows; a mast with radar, antennas and lights; an exhaust stack; deck clutter; and at the
  // stern an A-frame with hydraulic rams, a winch drum and a block that carries the sub's cable.
  const u = Lp / 100;
  const roll = opts.noRoll ? 0 : boatRock(t); // (5.3.5) a baked boat is rocked where it is laid down
  ctx.save(); ctx.rotate(roll);
  // ---------- hull ----------
  const hull = new Path2D();
  hull.moveTo(-56 * u, -16 * u);                                   // bow, raked and flared
  hull.quadraticCurveTo(-20 * u, -10.5 * u, 20 * u, -10.5 * u);    // sheer line, lower amidships
  hull.lineTo(46 * u, -11.5 * u);                                  // transom top
  hull.lineTo(45 * u, 3 * u);                                      // transom
  hull.quadraticCurveTo(10 * u, 8.5 * u, -30 * u, 6 * u);          // bottom
  hull.quadraticCurveTo(-46 * u, 3 * u, -56 * u, -16 * u);         // forefoot curving up to the stem
  const hg = ctx.createLinearGradient(0, -16 * u, 0, 8 * u);
  hg.addColorStop(0, '#e6e2d8'); hg.addColorStop(0.25, '#cfcabd'); hg.addColorStop(0.55, '#a8a396'); hg.addColorStop(1, '#5e5a52');
  ctx.fillStyle = hg; ctx.fill(hull);
  ctx.save(); ctx.clip(hull);
  // red antifouling below the waterline, dark boot-top stripe on it
  ctx.fillStyle = '#7a2a22'; ctx.fillRect(-60 * u, -0.5 * u, 110 * u, 12 * u);
  ctx.fillStyle = '#2a2624'; ctx.fillRect(-60 * u, -2.2 * u, 110 * u, 1.8 * u);
  // plating seams, rust runs from the scuppers, scuffs along the side
  ctx.strokeStyle = 'rgba(40,38,32,0.25)'; ctx.lineWidth = Math.max(0.5, 0.3 * u);
  for (let x = -44; x < 44; x += 9) { ctx.beginPath(); ctx.moveTo(x * u, -14 * u); ctx.lineTo((x + 0.5) * u, 6 * u); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-54 * u, -7 * u); ctx.quadraticCurveTo(0, -4 * u, 46 * u, -5 * u); ctx.stroke();
  for (let k = 0; k < 9; k++) {
    const x = -40 + k * 10, len = 4 + (k % 3) * 2.5;
    const rg = ctx.createLinearGradient(0, -10 * u, 0, (-10 + len) * u);
    rg.addColorStop(0, 'rgba(130,70,34,0.55)'); rg.addColorStop(1, 'rgba(130,70,34,0)');
    ctx.fillStyle = rg; ctx.fillRect(x * u, -10 * u, 0.8 * u, len * u);
    ctx.fillStyle = '#2a2624'; ctx.fillRect((x - 0.6) * u, -10.6 * u, 2 * u, 0.9 * u); // scupper
  }
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-60 * u, -14 * u, 110 * u, 1.2 * u);
  ctx.restore();
  ctx.strokeStyle = 'rgba(30,28,24,0.6)'; ctx.lineWidth = Math.max(0.6, 0.35 * u); ctx.stroke(hull);
  // rub rail along the sheer, bulwark cap
  ctx.strokeStyle = '#3a3630'; ctx.lineWidth = 1.6 * u;
  ctx.beginPath(); ctx.moveTo(-55 * u, -14.5 * u); ctx.quadraticCurveTo(-20 * u, -9.3 * u, 20 * u, -9.3 * u); ctx.lineTo(46 * u, -10.3 * u); ctx.stroke();
  ctx.strokeStyle = '#d8d4c8'; ctx.lineWidth = 0.8 * u;
  ctx.beginPath(); ctx.moveTo(-56 * u, -16 * u); ctx.quadraticCurveTo(-20 * u, -10.5 * u, 20 * u, -10.5 * u); ctx.lineTo(46 * u, -11.5 * u); ctx.stroke();
  // name on the bow, hawse pipe and anchor
  ctx.fillStyle = 'rgba(36,32,26,0.78)'; ctx.font = `700 ${3.4 * u}px "Alegreya SC", "Arial Narrow", sans-serif`; if ('letterSpacing' in ctx) ctx.letterSpacing = `${0.35 * u}px`; // (4.28) painted on in the game's own letters
  if (mirrored) { const tw = ctx.measureText('MARGARET').width; ctx.save(); ctx.translate(-47 * u + tw / 2, 0); ctx.scale(-1, 1); ctx.fillText('MARGARET', -tw / 2, -7.5 * u); ctx.restore(); } else ctx.fillText('MARGARET', -47 * u, -7.5 * u);
  ctx.fillStyle = '#2a2624'; ctx.beginPath(); ctx.ellipse(-50 * u, -11.5 * u, 1 * u, 0.8 * u, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#3a3630'; ctx.lineWidth = 0.6 * u; ctx.beginPath(); ctx.moveTo(-50 * u, -11 * u); ctx.lineTo(-50.5 * u, -6 * u); ctx.stroke();
  // tyre fenders hanging over the side
  for (const x of [-20, 2, 22]) {
    ctx.strokeStyle = '#2a2826'; ctx.lineWidth = 0.4 * u; ctx.beginPath(); ctx.moveTo(x * u, -10.5 * u); ctx.lineTo(x * u, -8 * u); ctx.stroke();
    ctx.fillStyle = '#141414'; ctx.beginPath(); ctx.ellipse(x * u, -6 * u, 1.4 * u, 2.2 * u, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2c2c2c'; ctx.beginPath(); ctx.ellipse(x * u, -6 * u, 0.6 * u, 1.1 * u, 0, 0, TAU); ctx.fill();
  }
  // (7.4.26, owner) the sell door: a closed steel door in her side by the stern, where the catch is handed over, a brass
  // plate on it lettered SELL. Always there (the tutorial's sale points at it)
  {
    const x0 = 28.6 * u, x1 = 35.4 * u, y0 = -9.9 * u, y1 = -2.6 * u, r = 1.2 * u;
    ctx.fillStyle = '#4a4740'; ctx.beginPath(); ctx.roundRect(x0 - 0.5 * u, y0 - 0.5 * u, x1 - x0 + 1 * u, y1 - y0 + 1 * u, r + 0.4 * u); ctx.fill(); // the frame
    const dg = ctx.createLinearGradient(x0, 0, x1, 0); dg.addColorStop(0, '#6f6c62'); dg.addColorStop(0.35, '#8b887c'); dg.addColorStop(1, '#5a5850');
    ctx.fillStyle = dg; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, r); ctx.fill();
    ctx.strokeStyle = 'rgba(20,18,14,0.7)'; ctx.lineWidth = 0.28 * u; ctx.stroke();
    ctx.strokeStyle = 'rgba(230,224,206,0.28)'; ctx.lineWidth = 0.2 * u; ctx.beginPath(); ctx.moveTo(x0 + r, y0 + 0.25 * u); ctx.lineTo(x1 - r, y0 + 0.25 * u); ctx.stroke(); // its top edge catching the light
    ctx.fillStyle = 'rgba(28,26,22,0.8)'; for (const [rx, ry] of [[x0 + 0.6 * u, y0 + 0.6 * u], [x1 - 0.6 * u, y0 + 0.6 * u], [x0 + 0.6 * u, y1 - 0.6 * u], [x1 - 0.6 * u, y1 - 0.6 * u]]) { ctx.beginPath(); ctx.arc(rx, ry, 0.22 * u, 0, TAU); ctx.fill(); } // rivets
    ctx.strokeStyle = '#2a2824'; ctx.lineWidth = 0.5 * u; ctx.lineCap = 'round'; for (const yy of [y0 + 2.2 * u, y1 - 1.7 * u]) { ctx.beginPath(); ctx.moveTo(x1 - 1.0 * u, yy); ctx.lineTo(x1 - 1.0 * u, yy + 0.9 * u); ctx.stroke(); } ctx.lineCap = 'butt'; // the dogs that hold it shut
    ctx.fillStyle = '#3a3730'; ctx.beginPath(); ctx.moveTo(x0 - 0.9 * u, y1 + 0.5 * u); ctx.lineTo(x1 + 0.9 * u, y1 + 0.5 * u); ctx.lineTo(x1 + 0.4 * u, y1 + 1.3 * u); ctx.lineTo(x0 - 0.4 * u, y1 + 1.3 * u); ctx.closePath(); ctx.fill(); // (7.6.62) a raised sill under it, so it reads as a watertight door
    ctx.strokeStyle = 'rgba(230,224,206,0.3)'; ctx.lineWidth = 0.18 * u; ctx.beginPath(); ctx.moveTo(x0 - 0.9 * u, y1 + 0.55 * u); ctx.lineTo(x1 + 0.9 * u, y1 + 0.55 * u); ctx.stroke();
    ctx.fillStyle = 'rgba(130,70,34,0.45)'; ctx.fillRect(x0 + 1.3 * u, y1 + 1.3 * u, 0.5 * u, 1.6 * u); // rust run from the sill
    const px = (x0 + x1) / 2 - 0.3 * u, py = y0 + 2.6 * u, pw = 4.9 * u, ph = 2.2 * u;
    const bg2 = ctx.createLinearGradient(0, py - ph / 2, 0, py + ph / 2); bg2.addColorStop(0, '#c9a560'); bg2.addColorStop(1, '#8a6a32');
    ctx.fillStyle = '#2c2416'; ctx.beginPath(); ctx.roundRect(px - pw / 2 - 0.15 * u, py - ph / 2 - 0.15 * u, pw + 0.3 * u, ph + 0.3 * u, 0.35 * u); ctx.fill();
    ctx.fillStyle = bg2; ctx.beginPath(); ctx.roundRect(px - pw / 2, py - ph / 2, pw, ph, 0.3 * u); ctx.fill(); // the brass plate
    ctx.save(); ctx.translate(px, py + 0.05 * u); if (mirrored) ctx.scale(-1, 1);
    ctx.font = `700 ${1.7 * u}px "Alegreya SC", "Arial Narrow", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if ('letterSpacing' in ctx) ctx.letterSpacing = `${0.22 * u}px`;
    ctx.fillStyle = 'rgba(255,236,190,0.35)'; ctx.fillText('SELL', 0, 0.08 * u); ctx.fillStyle = '#3a2a12'; ctx.fillText('SELL', 0, 0); // engraved
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; ctx.restore();
  }
  // the boarding ladder over her side: hooked on the rail, its feet in the water. (5.9.3) Painted the old ochre of
  // working gear, chipped to the bronze under it, with dark edges, so it reads against the white hull from a distance
  {
    const lx = BOAT_LADDER * u, top = -11.6 * u, bot = 2.6 * u, w = 2.6 * u;
    ctx.lineCap = 'round';
    const rails = () => { ctx.beginPath(); ctx.moveTo(lx - w / 2, top); ctx.lineTo(lx - w / 2, bot); ctx.moveTo(lx + w / 2, top); ctx.lineTo(lx + w / 2, bot);
      ctx.moveTo(lx - w / 2, top); ctx.quadraticCurveTo(lx - w / 2, top - 1.4 * u, lx - w / 2 + 0.9 * u, top - 1.2 * u); ctx.moveTo(lx + w / 2, top); ctx.quadraticCurveTo(lx + w / 2, top - 1.4 * u, lx + w / 2 + 0.9 * u, top - 1.2 * u); };
    const rungs = () => { ctx.beginPath(); for (let y = top + 1.2 * u; y < bot; y += 1.7 * u) { ctx.moveTo(lx - w / 2, y); ctx.lineTo(lx + w / 2, y); } };
    ctx.strokeStyle = '#1e1a12'; ctx.lineWidth = 0.75 * u; rungs(); ctx.stroke(); ctx.lineWidth = 1.0 * u; rails(); ctx.stroke(); // dark edges
    ctx.strokeStyle = '#8c6c2c'; ctx.lineWidth = 0.42 * u; rungs(); ctx.stroke();
    ctx.strokeStyle = '#b48c3e'; ctx.lineWidth = 0.6 * u; rails(); ctx.stroke();
    ctx.strokeStyle = 'rgba(232,206,140,0.55)'; ctx.lineWidth = 0.16 * u; ctx.beginPath(); ctx.moveTo(lx - w / 2 - 0.12 * u, top); ctx.lineTo(lx - w / 2 - 0.12 * u, bot); ctx.stroke(); // worn bright where hands go
    ctx.fillStyle = 'rgba(70,46,22,0.75)'; for (const [dx, dy] of [[-1, 2.3], [1, 5.6], [-1, 8.9], [1, 11.4]]) ctx.fillRect(lx + dx * w / 2 - 0.25 * u, top + dy * u, 0.5 * u, 0.7 * u); // chips and rust
    ctx.fillStyle = 'rgba(20,30,26,0.55)'; ctx.fillRect(lx - w / 2 - 0.4 * u, -0.3 * u, w + 0.8 * u, 2.9 * u); // the waterline weed on its feet
    ctx.lineCap = 'butt';
  }
  // ---------- deck clutter ----------
  // (7.6.62, owner) everything stands on the deck line (deckY), drawn as things, not boxes: two lashed timber crates
  // with plank seams and corner battens, and a heap of netting with cork floats
  const deckY = (x) => { if (x > 20) return -10.5 - (x - 20) / 26; let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (-56 + 72 * m + 4 * m * m < x) lo = m; else hi = m; } const tq = (lo + hi) / 2; return -16 + 11 * tq - 5.5 * tq * tq; };
  const crate = (x0, w, h, tone) => { const yb = deckY(x0 + w / 2), d = 1.1, yt = yb - h;
    ctx.fillStyle = `rgb(${tone + 24},${tone + 10},${tone - 14})`; ctx.beginPath(); ctx.moveTo(x0 * u, yt * u); ctx.lineTo((x0 + d) * u, (yt - d * 0.6) * u); ctx.lineTo((x0 + w + d) * u, (yt - d * 0.6) * u); ctx.lineTo((x0 + w) * u, yt * u); ctx.closePath(); ctx.fill(); // the lid, catching the sky
    ctx.fillStyle = `rgb(${tone - 22},${tone - 30},${tone - 40})`; ctx.beginPath(); ctx.moveTo((x0 + w) * u, yt * u); ctx.lineTo((x0 + w + d) * u, (yt - d * 0.6) * u); ctx.lineTo((x0 + w + d) * u, (yb - d * 0.6) * u); ctx.lineTo((x0 + w) * u, yb * u); ctx.closePath(); ctx.fill(); // the end in shadow
    const fg = ctx.createLinearGradient(0, yt * u, 0, yb * u); fg.addColorStop(0, `rgb(${tone},${tone - 12},${tone - 32})`); fg.addColorStop(1, `rgb(${tone - 26},${tone - 34},${tone - 48})`); ctx.fillStyle = fg; ctx.fillRect(x0 * u, yt * u, w * u, h * u);
    ctx.strokeStyle = 'rgba(30,22,12,0.55)'; ctx.lineWidth = 0.18 * u; for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x0 * u, (yt + h * k / 3) * u); ctx.lineTo((x0 + w) * u, (yt + h * k / 3 + 0.08) * u); ctx.stroke(); } // plank seams
    ctx.fillStyle = `rgb(${tone - 34},${tone - 40},${tone - 52})`; ctx.fillRect(x0 * u, yt * u, 0.5 * u, h * u); ctx.fillRect((x0 + w - 0.5) * u, yt * u, 0.5 * u, h * u); // corner battens
    ctx.fillStyle = 'rgba(200,190,160,0.5)'; for (const [nx, ny] of [[0.25, 0.4], [w - 0.25, 0.4], [0.25, h - 0.4], [w - 0.25, h - 0.4]]) { ctx.beginPath(); ctx.arc((x0 + nx) * u, (yt + ny) * u, 0.1 * u, 0, TAU); ctx.fill(); } // nails
    return [x0, yt, w, h]; };
  const c1 = crate(-42.5, 5.6, 3.4, 116); crate(-36.4, 3.8, 2.4, 104);
  ctx.strokeStyle = '#8a7a56'; ctx.lineWidth = 0.28 * u; ctx.beginPath(); ctx.moveTo((c1[0] + 1.6) * u, (c1[1] - 0.6) * u); ctx.lineTo((c1[0] + 1.4) * u, (c1[1] + c1[3]) * u); ctx.moveTo((c1[0] + 4.2) * u, (c1[1] - 0.6) * u); ctx.lineTo((c1[0] + 4.4) * u, (c1[1] + c1[3]) * u); ctx.stroke(); // the lashing
  { const nx = -28, base = deckY(nx), pts = []; for (let k = 0; k <= 16; k++) { const tt = k / 16, xx = nx - 4.5 + 9 * tt, hump = Math.sin(tt * Math.PI) * (2.3 + 0.5 * Math.sin(tt * 9)) ; pts.push([xx, deckY(xx) - hump]); } // a heap of netting
    const np = new Path2D(); np.moveTo((nx - 4.5) * u, deckY(nx - 4.5) * u); for (const [px, py] of pts) np.lineTo(px * u, py * u); np.lineTo((nx + 4.5) * u, deckY(nx + 4.5) * u); np.closePath();
    const ng = ctx.createLinearGradient(0, (base - 3) * u, 0, base * u); ng.addColorStop(0, '#5a6a52'); ng.addColorStop(1, '#33402f'); ctx.fillStyle = ng; ctx.fill(np);
    ctx.save(); ctx.clip(np); ctx.strokeStyle = 'rgba(18,24,16,0.5)'; ctx.lineWidth = 0.16 * u; for (let k = -6; k < 12; k++) { ctx.beginPath(); ctx.moveTo((nx - 6 + k * 0.9) * u, (base + 0.5) * u); ctx.lineTo((nx - 3 + k * 0.9) * u, (base - 3.5) * u); ctx.stroke(); ctx.beginPath(); ctx.moveTo((nx - 6 + k * 0.9) * u, (base - 3.5) * u); ctx.lineTo((nx - 3 + k * 0.9) * u, (base + 0.5) * u); ctx.stroke(); } ctx.restore(); // its mesh
    for (const [fx, fy, a] of [[-2.6, 1.2, 0.4], [0.6, 2.2, -0.2], [3.2, 1.0, 0.6]]) { ctx.fillStyle = '#a0783e'; ctx.beginPath(); ctx.ellipse((nx + fx) * u, (deckY(nx + fx) - fy) * u, 0.75 * u, 0.5 * u, a, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,230,170,0.35)'; ctx.beginPath(); ctx.ellipse((nx + fx - 0.15) * u, (deckY(nx + fx) - fy - 0.15) * u, 0.3 * u, 0.18 * u, a, 0, TAU); ctx.fill(); } // cork floats
  }
  // ---------- wheelhouse ----------
  const wh = new Path2D();
  wh.moveTo(-8 * u, -11 * u); wh.lineTo(-9 * u, -27 * u); wh.quadraticCurveTo(-9 * u, -30 * u, -6 * u, -30.5 * u);
  wh.lineTo(19 * u, -30.5 * u); wh.quadraticCurveTo(22 * u, -30 * u, 22 * u, -27 * u); wh.lineTo(22 * u, -11 * u); wh.closePath();
  const whg = ctx.createLinearGradient(-9 * u, 0, 22 * u, 0);
  whg.addColorStop(0, '#d8d4c8'); whg.addColorStop(0.5, '#ecE8de'); whg.addColorStop(1, '#bcb8ac');
  ctx.fillStyle = whg; ctx.fill(wh);
  ctx.strokeStyle = 'rgba(40,38,32,0.45)'; ctx.lineWidth = 0.4 * u; ctx.stroke(wh);
  // (7.6.62, owner) the roof: a cambered steel lid overhanging the walls, a drip lip along its edge, its shadow on the wall
  // under it, a low rail on top on stanchions
  { const L0 = -10.8, L1 = 23.6, yE = -30.6, camb = 1.4, th = 1.2;
    const sh = ctx.createLinearGradient(0, yE * u, 0, (yE + 2.4) * u); sh.addColorStop(0, 'rgba(20,18,14,0.35)'); sh.addColorStop(1, 'rgba(20,18,14,0)'); ctx.fillStyle = sh; ctx.fillRect(-9 * u, yE * u, 31 * u, 2.4 * u); // its shadow on the wall
    const roof = new Path2D(); roof.moveTo(L0 * u, (yE - 0.3) * u); roof.quadraticCurveTo((L0 + L1) / 2 * u, (yE - th - camb * 2) * u, L1 * u, (yE - 0.3) * u); roof.lineTo((L1 - 0.4) * u, (yE + 0.5) * u); roof.quadraticCurveTo((L0 + L1) / 2 * u, (yE - camb) * u, (L0 + 0.4) * u, (yE + 0.5) * u); roof.closePath();
    const rg2 = ctx.createLinearGradient(0, (yE - th - camb) * u, 0, (yE + 0.5) * u); rg2.addColorStop(0, '#7a776c'); rg2.addColorStop(0.45, '#5c5a52'); rg2.addColorStop(1, '#3a3832'); ctx.fillStyle = rg2; ctx.fill(roof);
    ctx.strokeStyle = 'rgba(230,226,212,0.35)'; ctx.lineWidth = 0.2 * u; ctx.beginPath(); ctx.moveTo(L0 * u, (yE - 0.35) * u); ctx.quadraticCurveTo((L0 + L1) / 2 * u, (yE - th - camb * 2) * u, L1 * u, (yE - 0.35) * u); ctx.stroke(); // its lit edge
    ctx.strokeStyle = '#2a2824'; ctx.lineWidth = 0.35 * u; ctx.beginPath(); ctx.moveTo((L0 + 0.3) * u, (yE + 0.45) * u); ctx.quadraticCurveTo((L0 + L1) / 2 * u, (yE - camb + 0.1) * u, (L1 - 0.3) * u, (yE + 0.45) * u); ctx.stroke(); // the drip lip
    const ry = (xx) => { const tt = (xx - L0) / (L1 - L0); return yE - 0.3 - 2 * tt * (1 - tt) * (th + camb * 2) * 0.5 * 2; };
    ctx.strokeStyle = '#3a3834'; ctx.lineWidth = 0.22 * u; ctx.beginPath(); for (let xx = -8; xx <= 21; xx += 4.2) { ctx.moveTo(xx * u, ry(xx) * u); ctx.lineTo(xx * u, (ry(xx) - 1.6) * u); } ctx.moveTo(-8 * u, (ry(-8) - 1.6) * u); for (let xx = -8; xx <= 21; xx += 1) ctx.lineTo(xx * u, (ry(xx) - 1.6) * u); ctx.stroke(); } // the rail
  // windows (positions shared with the night-lighting code): frames, sky reflection
  for (let k = 0; k < 3; k++) {
    const x = (-3 + k * 8) * u, y = -26 * u, w = 5 * u, h = 5 * u;
    ctx.fillStyle = '#2a2e30'; ctx.beginPath(); ctx.roundRect(x - 0.5 * u, y - 0.5 * u, w + u, h + u, 0.8 * u); ctx.fill();
    const wg = ctx.createLinearGradient(x, y, x + w, y + h);
    wg.addColorStop(0, '#a8bcc4'); wg.addColorStop(0.5, '#62767e'); wg.addColorStop(1, '#3a4a50');
    ctx.fillStyle = wg; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.4 * u; ctx.beginPath(); ctx.moveTo(x + 0.8 * u, y + h - 0.8 * u); ctx.lineTo(x + w - 0.8 * u, y + 0.8 * u); ctx.stroke();
  }
  // door with a porthole, life ring on the wall. (5.9.3) A steel door painted deep olive in a dark frame, brass dogs
  // and handle, its porthole lamp-lit from the cabin: the one dark, warm thing on the white wheelhouse
  ctx.fillStyle = '#23261c'; ctx.fillRect(16.5 * u, -24.6 * u, 5 * u, 13.8 * u); // frame
  ctx.fillStyle = '#4a5538'; ctx.beginPath(); ctx.roundRect(17 * u, -24 * u, 4 * u, 13 * u, 0.6 * u); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(17.3 * u, -23.6 * u, 0.5 * u, 12.2 * u);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(17 * u, -13.2 * u, 4 * u, 2.2 * u); // kick-worn foot
  ctx.fillStyle = '#9a7a3e'; for (const y of [-22.6, -12.6]) ctx.fillRect(20.1 * u, y * u, 1.2 * u, 0.5 * u); // dogs
  ctx.fillStyle = '#b8924a'; ctx.beginPath(); ctx.roundRect(19.7 * u, -17.8 * u, 0.7 * u, 2.2 * u, 0.3 * u); ctx.fill(); // handle
  ctx.fillStyle = '#9a7a3e'; ctx.beginPath(); ctx.arc(19 * u, -20.5 * u, 1.35 * u, 0, TAU); ctx.fill(); // brass porthole ring
  ctx.fillStyle = '#c99a5a'; ctx.beginPath(); ctx.arc(19 * u, -20.5 * u, 1 * u, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,226,170,0.6)'; ctx.beginPath(); ctx.arc(18.7 * u, -20.8 * u, 0.4 * u, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#e05a2a'; ctx.lineWidth = 1.1 * u; ctx.beginPath(); ctx.arc(-4.5 * u, -15.5 * u, 2.2 * u, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#f0ece0'; ctx.lineWidth = 1.1 * u;
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(-4.5 * u, -15.5 * u, 2.2 * u, k * Math.PI / 2, k * Math.PI / 2 + 0.35); ctx.stroke(); }
  // exhaust stack: (7.6.62, owner) a tapered funnel raked aft, a flange where it meets the roof, a rust-red band and a
  // soot-black lip at its slanted top, a seam and a row of rivets, a little rain hood
  { const bx = 13.5, by = -31.6, top = -38.4;
    const fn = new Path2D(); fn.moveTo((bx - 2) * u, by * u); fn.lineTo((bx - 1.4 + 0.8) * u, top * u); fn.lineTo((bx + 1.6 + 0.8) * u, (top + 0.7) * u); fn.lineTo((bx + 2) * u, by * u); fn.closePath();
    const sg = ctx.createLinearGradient((bx - 2) * u, 0, (bx + 2.4) * u, 0); sg.addColorStop(0, '#3e3b36'); sg.addColorStop(0.4, '#55524a'); sg.addColorStop(1, '#22201c'); ctx.fillStyle = sg; ctx.fill(fn);
    ctx.save(); ctx.clip(fn); ctx.fillStyle = '#7e2c20'; ctx.beginPath(); ctx.moveTo((bx - 3) * u, (top + 1.1) * u); ctx.lineTo((bx + 3) * u, (top + 1.8) * u); ctx.lineTo((bx + 3) * u, (top + 2.9) * u); ctx.lineTo((bx - 3) * u, (top + 2.2) * u); ctx.closePath(); ctx.fill(); // the band
      ctx.fillStyle = '#141210'; ctx.beginPath(); ctx.moveTo((bx - 3) * u, (top - 1) * u); ctx.lineTo((bx + 3) * u, (top - 0.3) * u); ctx.lineTo((bx + 3) * u, (top + 1.3) * u); ctx.lineTo((bx - 3) * u, (top + 0.6) * u); ctx.closePath(); ctx.fill(); // soot
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.15 * u; ctx.beginPath(); ctx.moveTo((bx + 0.2) * u, by * u); ctx.lineTo((bx + 0.9) * u, top * u); ctx.stroke();
      ctx.fillStyle = 'rgba(200,190,170,0.35)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc((bx - 1.2 + k * 0.03) * u, (by - 1 - k * 1.3) * u, 0.12 * u, 0, TAU); ctx.fill(); } ctx.restore(); // rivets
    ctx.fillStyle = '#2e2c28'; ctx.beginPath(); ctx.moveTo((bx - 2.8) * u, (by + 0.3) * u); ctx.lineTo((bx + 2.8) * u, (by + 0.3) * u); ctx.lineTo((bx + 2.2) * u, (by - 0.4) * u); ctx.lineTo((bx - 2.2) * u, (by - 0.4) * u); ctx.closePath(); ctx.fill(); // the flange on the roof
  }
  if (!opts.noSmoke) for (let k = 0; k < 4; k++) { /* (7.6.25) a baked boat leaves the smoke out: it is drawn live over her, every frame */
    const p = ((t * 0.25 + k / 4) % 1);
    ctx.fillStyle = `rgba(90,90,92,${(0.25 * (1 - p)).toFixed(3)})`;
    ctx.beginPath(); ctx.arc((13.5 + p * 8) * u, (-39 - p * 10) * u, (1 + p * 3) * u, 0, TAU); ctx.fill();
  }
  // ---------- mast: radar, antennas, lights ----------
  ctx.strokeStyle = '#3a3836'; ctx.lineWidth = 0.9 * u;
  ctx.beginPath(); ctx.moveTo(4 * u, -33 * u); ctx.lineTo(4 * u, -54 * u); ctx.stroke();
  ctx.lineWidth = 0.5 * u; ctx.beginPath(); ctx.moveTo(-1 * u, -46 * u); ctx.lineTo(9 * u, -46 * u); ctx.stroke(); // yard
  ctx.beginPath(); ctx.moveTo(9 * u, -46 * u); ctx.lineTo(10 * u, -57 * u); ctx.moveTo(-1 * u, -46 * u); ctx.lineTo(-1.5 * u, -53 * u); ctx.stroke(); // whips
  if (!opts.noRadar) drawBoatRadar(ctx, u, t); // (7.4.0) the game draws it live over the boat's picture, which is only repainted a few times a second
  ctx.fillStyle = '#2a2826'; ctx.fillRect(3.2 * u, -49 * u, 1.6 * u, 2 * u);
  ctx.fillStyle = '#fff4d0'; ctx.beginPath(); ctx.arc(4 * u, -54.4 * u, 0.6 * u, 0, TAU); ctx.fill(); // masthead light
  ctx.fillStyle = '#ff5a40'; ctx.beginPath(); ctx.arc(-8.5 * u, -29 * u, 0.5 * u, 0, TAU); ctx.fill(); // port light
  // ---------- stern A-frame, ram, winch, sheave ----------
  // (7.6.62, owner) every part fixed to the deck: the legs are tapered steel standing on pinned foot brackets (gusset plates
  // bolted down), the ram rides on clevises, the winch is a flanged drum on a pedestal; the hoist wire runs from the drum
  // over the sheave hung under the A-frame's head, and the sub's cable drops from the sheave's far side
  const footB = (fx) => { const fy = deckY(fx); ctx.fillStyle = '#3a3630'; ctx.beginPath(); ctx.moveTo((fx - 1.9) * u, fy * u); ctx.lineTo((fx + 1.9) * u, fy * u); ctx.lineTo((fx + 0.7) * u, (fy - 2) * u); ctx.lineTo((fx - 0.7) * u, (fy - 2) * u); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(200,192,170,0.4)'; for (const dx of [-1.3, 1.3]) { ctx.beginPath(); ctx.arc((fx + dx) * u, (fy - 0.35) * u, 0.18 * u, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#1e1c18'; ctx.beginPath(); ctx.arc(fx * u, (fy - 1.4) * u, 0.45 * u, 0, TAU); ctx.fill(); return [fx, fy - 1.4]; };
  const leg = (f, hx, hy, w0, w1, c0, c1) => { const dx = hx - f[0], dy = hy - f[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const lg = ctx.createLinearGradient((f[0] + nx * w0) * u, (f[1] + ny * w0) * u, (f[0] - nx * w0) * u, (f[1] - ny * w0) * u); lg.addColorStop(0, c0); lg.addColorStop(1, c1); ctx.fillStyle = lg;
    ctx.beginPath(); ctx.moveTo((f[0] + nx * w0 / 2) * u, (f[1] + ny * w0 / 2) * u); ctx.lineTo((hx + nx * w1 / 2) * u, (hy + ny * w1 / 2) * u); ctx.lineTo((hx - nx * w1 / 2) * u, (hy - ny * w1 / 2) * u); ctx.lineTo((f[0] - nx * w0 / 2) * u, (f[1] - ny * w0 / 2) * u); ctx.closePath(); ctx.fill(); };
  const hx = 56, hy = -40.5;
  const fF = footB(43), fN = footB(35.5);
  leg(fF, hx + 0.8, hy + 0.4, 2.2, 1.5, '#3c3832', '#26231f'); // the far leg, in shadow
  // (7.6.64, owner) no hydraulic ram: lying along the near leg it read as a stray bar
  leg(fN, hx, hy, 2.6, 1.8, '#5a5650', '#3a3632'); // the near leg, lit on its upper face
  { const dx = hx - fN[0], dy = hy - fN[1], L = Math.hypot(dx, dy); ctx.strokeStyle = 'rgba(230,226,210,0.25)'; ctx.lineWidth = 0.2 * u; ctx.beginPath(); ctx.moveTo((fN[0] - 0.9) * u, (fN[1] - 0.6) * u); ctx.lineTo((hx - 0.6) * u, (hy - 0.6) * u); ctx.stroke(); void L; } // its lit edge
  // the head: a cast cap over both leg ends, rounded over the top, its pin; the sheave block hangs below it on a shackle
  { const cap = new Path2D(); cap.moveTo((hx - 1.9) * u, (hy + 1.2) * u); cap.quadraticCurveTo((hx - 2.0) * u, (hy - 1.9) * u, (hx + 0.6) * u, (hy - 2.0) * u); cap.quadraticCurveTo((hx + 2.9) * u, (hy - 1.9) * u, (hx + 2.6) * u, (hy + 1.2) * u); cap.quadraticCurveTo((hx + 0.4) * u, (hy + 2.1) * u, (hx - 1.9) * u, (hy + 1.2) * u);
    const cg = ctx.createLinearGradient(0, (hy - 2) * u, 0, (hy + 2) * u); cg.addColorStop(0, '#6a665c'); cg.addColorStop(1, '#2e2b27'); ctx.fillStyle = cg; ctx.fill(cap);
    ctx.fillStyle = '#1a1816'; ctx.beginPath(); ctx.arc((hx + 0.4) * u, (hy + 0.1) * u, 0.45 * u, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(220,214,196,0.35)'; ctx.beginPath(); ctx.arc((hx + 0.28) * u, (hy - 0.02) * u, 0.15 * u, 0, TAU); ctx.fill(); }
  const sx = hx + 0.9, sy = hy + 4.4, sr = 1.45;
  ctx.strokeStyle = '#2a2824'; ctx.lineWidth = 0.3 * u; ctx.beginPath(); ctx.ellipse((hx + 0.65) * u, (hy + 1.9) * u, 0.45 * u, 0.85 * u, 0.1, 0, TAU); ctx.stroke(); // the shackle
  ctx.lineWidth = 0.35 * u; ctx.beginPath(); ctx.moveTo((hx + 0.75) * u, (hy + 2.7) * u); ctx.lineTo(sx * u, (sy - sr - 0.7) * u); ctx.stroke();
  ctx.fillStyle = '#d29a24'; ctx.beginPath(); ctx.moveTo((sx - sr - 0.4) * u, sy * u); ctx.quadraticCurveTo((sx - sr - 0.2) * u, (sy - sr - 1.2) * u, sx * u, (sy - sr - 0.9) * u); ctx.quadraticCurveTo((sx + sr + 0.2) * u, (sy - sr - 1.2) * u, (sx + sr + 0.4) * u, sy * u); ctx.quadraticCurveTo((sx + sr) * u, (sy + sr + 0.6) * u, sx * u, (sy + sr + 0.5) * u); ctx.quadraticCurveTo((sx - sr) * u, (sy + sr + 0.6) * u, (sx - sr - 0.4) * u, sy * u); ctx.fill(); // the block's cheek plate, yellow
  ctx.strokeStyle = 'rgba(80,52,12,0.7)'; ctx.lineWidth = 0.18 * u; ctx.stroke();
  ctx.strokeStyle = '#2a2622'; ctx.lineWidth = 0.4 * u; ctx.beginPath(); ctx.arc(sx * u, sy * u, sr * 0.7 * u, 0, TAU); ctx.stroke(); // the sheave inside
  ctx.fillStyle = '#2a2826'; ctx.beginPath(); ctx.arc(sx * u, sy * u, 0.45 * u, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,230,170,0.45)'; ctx.beginPath(); ctx.arc((sx - 0.7) * u, (sy - 0.8) * u, 0.25 * u, 0, TAU); ctx.fill();
  // the winch: a pedestal bolted to the deck, a flanged drum with the wire wound on it
  { const wx = 28.4, wb = deckY(wx), cy = wb - 2.6, R = 2.2;
    ctx.fillStyle = '#34312c'; ctx.beginPath(); ctx.moveTo((wx - 2.6) * u, wb * u); ctx.lineTo((wx + 2.6) * u, wb * u); ctx.lineTo((wx + 1.4) * u, (cy + 0.4) * u); ctx.lineTo((wx - 1.4) * u, (cy + 0.4) * u); ctx.closePath(); ctx.fill(); // the pedestal
    ctx.fillStyle = 'rgba(200,192,170,0.4)'; for (const dx of [-2, 2]) { ctx.beginPath(); ctx.arc((wx + dx) * u, (wb - 0.3) * u, 0.16 * u, 0, TAU); ctx.fill(); }
    const dg2 = ctx.createRadialGradient((wx - 0.6) * u, (cy - 0.7) * u, 0.2 * u, wx * u, cy * u, R * u); dg2.addColorStop(0, '#6a665c'); dg2.addColorStop(1, '#2c2a26'); ctx.fillStyle = dg2; ctx.beginPath(); ctx.arc(wx * u, cy * u, R * u, 0, TAU); ctx.fill(); // the flange
    ctx.strokeStyle = '#1e1c1a'; ctx.lineWidth = 0.14 * u; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(wx * u, cy * u, (R * 0.55 + k * 0.22) * u, 0, TAU); ctx.stroke(); } // the wire's turns
    ctx.fillStyle = '#4a463e'; ctx.beginPath(); ctx.arc(wx * u, cy * u, 0.55 * u, 0, TAU); ctx.fill(); ctx.fillStyle = '#1e1c18'; ctx.beginPath(); ctx.arc(wx * u, cy * u, 0.2 * u, 0, TAU); ctx.fill(); // the hub
    // the hoist wire: off the top of the drum, over the sheave
    ctx.strokeStyle = '#1e1c1a'; ctx.lineWidth = 0.32 * u; ctx.beginPath(); ctx.moveTo(wx * u, (cy - R * 0.9) * u); ctx.lineTo((sx - sr * 0.75) * u, (sy - sr * 0.65) * u); ctx.stroke(); }
  ctx.restore();
  return { craneTip: [(56 + 0.9 + 1.45 * 0.72) * u, (-40.5 + 4.4) * u] }; // (7.6.62) where the sub's cable leaves the sheave
}

// The thing in the deep itself is drawn in monster_draw.js.

