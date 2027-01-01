// (6.8.1) A sail point's marker buoy: a squat can buoy riding the swell, old red paint faded to rust, a band of green
// grime at the waterline, a steel day-mark cage on top with a lamp (dark by day, a faint amber at night), a riveted
// plate with its number in the game's type, and its chain running down out of sight to the seabed. Drawn turned and
// lit like the rest of the sea's things: the can is shaded across, the plate catches light along its top edge.
import { TAU } from './util.js';

const FONT = '"Alegreya SC", "Arial Narrow", sans-serif';

export function drawSailBuoy(ctx, S, Sy, ppm, t, pt, surfY, floorY, yView1, night) {
  const m = ppm, x = pt.x, wy = surfY(x) * 0.9, tilt = Math.atan2(surfY(x + 0.8) - surfY(x - 0.8), 1.6) * 0.8 + Math.sin(t * 0.9 + x) * 0.05;
  const bx = S(x), by = Sy(wy);
  // the chain: from under the can, bowed a little by the current, to the floor (or out of the view)
  const fy = floorY, cx = S(x + 2 + Math.sin(t * 0.2 + x) * 0.6); /* (10.7.1, the sweep) the rope runs to the real floor: it ended at the foot of the view where the floor was deeper, so its curve slid and its strands were counted again as he dived */ void yView1;
  // (7.5.0, owner) a mooring rope, not a dashed line: a laid rope of three strands, dark below its lit edge, the lay's
  // twists slanting across it, fading as it goes down into the dark
  { const x0 = bx, y0 = by + 0.55 * m, x2 = S(x + 1), y2 = Sy(fy), y1 = (by + Sy(fy)) / 2, rw = Math.max(1.6, 0.075 * m);
    const at = (u) => { const v = 1 - u; return [v * v * x0 + 2 * v * u * cx + u * u * x2, v * v * y0 + 2 * v * u * y1 + u * u * y2]; };
    
    const fade = ctx.createLinearGradient(0, y0, 0, y2); fade.addColorStop(0, 'rgba(92,78,54,0.95)'); fade.addColorStop(1, 'rgba(40,36,28,0.55)');
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, y1, x2, y2);
    ctx.strokeStyle = 'rgba(14,12,9,0.8)'; ctx.lineWidth = rw * 1.35; ctx.stroke(); /* its dark edge */
    ctx.strokeStyle = fade; ctx.lineWidth = rw; ctx.stroke();
    ctx.translate(-rw * 0.22, 0); ctx.strokeStyle = 'rgba(176,156,114,0.32)'; ctx.lineWidth = rw * 0.3; ctx.stroke(); ctx.translate(rw * 0.22, 0); /* the lit side */
    ctx.strokeStyle = 'rgba(12,10,8,0.55)'; ctx.lineWidth = Math.max(0.8, rw * 0.22); ctx.beginPath(); /* the lay: each strand's twist slanting across */
    const du = Math.max(3, 0.16 * m) / Math.max(1, y2 - y0), Hc = ctx.canvas.height; /* the lay's twists at fixed places down the rope (its height runs evenly along it), and only those in view */
    for (let i = Math.max(1, Math.ceil((-20 - y0) / Math.max(1, y2 - y0) / du)), iE = Math.min(1 / du, (Hc + 20 - y0) / Math.max(1, y2 - y0) / du); i < iE; i++) { const u = i * du, [px, py] = at(u), [qx, qy] = at(Math.min(1, u + 0.002)), dx = qx - px, dy = qy - py, d = Math.hypot(dx, dy) || 1, tx = dx / d, ty = dy / d, nx = -ty, ny = tx, h = rw * 0.5;
      ctx.moveTo(px - nx * h - tx * h * 0.7, py - ny * h - ty * h * 0.7); ctx.lineTo(px + nx * h + tx * h * 0.7, py + ny * h + ty * h * 0.7); }
    ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(bx, by); ctx.rotate(tilt);
  const w = 0.62, hTop = -1.05, hBot = 0.6; // the can: half-width, its top above the water and its foot below, in metres
  // the can, shaded across: lit on the left, dark on the right
  const g = ctx.createLinearGradient(-w * m, 0, w * m, 0);
  /* (10.8.0, the pass of 1 January: "the only saturated orange at the surface") her paint is the deep red gone to rust, never orange; her lamp bone */
  g.addColorStop(0, '#4e2422'); g.addColorStop(0.22, '#7c3430'); g.addColorStop(0.42, '#8a3c36'); g.addColorStop(0.75, '#5a2826'); g.addColorStop(1, '#271414');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-w * m, hBot * m); ctx.lineTo(-w * 0.92 * m, hTop * m); ctx.lineTo(w * 0.92 * m, hTop * m); ctx.lineTo(w * m, hBot * m);
  ctx.ellipse(0, hBot * m, w * m, 0.16 * m, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
  // the top, an oval seen from a little above
  const tg = ctx.createLinearGradient(-w * m, 0, w * m, 0); tg.addColorStop(0, '#663230'); tg.addColorStop(0.4, '#7e4a44'); tg.addColorStop(1, '#301818');
  ctx.fillStyle = tg; ctx.beginPath(); ctx.ellipse(0, hTop * m, w * 0.92 * m, 0.15 * m, 0, 0, TAU); ctx.fill();
  // grime at the waterline: green-black, ragged
  const gg = ctx.createLinearGradient(0, -0.1 * m, 0, hBot * m); gg.addColorStop(0, 'rgba(40,52,30,0)'); gg.addColorStop(0.35, 'rgba(40,52,30,0.75)'); gg.addColorStop(1, 'rgba(24,30,20,0.9)');
  ctx.fillStyle = gg; ctx.fillRect(-w * m, -0.1 * m, 2 * w * m, (hBot + 0.1) * m);
  // paint gone in patches, and rust weeping from the plate's rivets
  ctx.fillStyle = 'rgba(60,40,28,0.35)'; for (let i = 0; i < 6; i++) { const a = Math.sin(i * 12.9898 + pt.x) * 43758.5453, f = a - Math.floor(a); ctx.beginPath(); ctx.ellipse((-0.4 + f * 0.8) * m, (-0.85 + ((f * 7) % 1) * 0.7) * m, (0.05 + f * 0.08) * m, (0.03 + f * 0.04) * m, 0, 0, TAU); ctx.fill(); }
  // the plate: dark steel, riveted, its number in bone
  const pw = 0.82, ph = 0.36, py = -0.72;
  const pg = ctx.createLinearGradient(0, (py - ph / 2) * m, 0, (py + ph / 2) * m); pg.addColorStop(0, '#4a4a42'); pg.addColorStop(0.15, '#33332d'); pg.addColorStop(1, '#22221e');
  ctx.fillStyle = pg; ctx.fillRect(-pw / 2 * m, (py - ph / 2) * m, pw * m, ph * m);
  ctx.strokeStyle = 'rgba(150,146,126,0.45)'; ctx.lineWidth = Math.max(1, 0.025 * m); ctx.beginPath(); ctx.moveTo(-pw / 2 * m, (py - ph / 2) * m); ctx.lineTo(pw / 2 * m, (py - ph / 2) * m); ctx.stroke();
  ctx.fillStyle = 'rgba(16,16,14,0.9)'; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * (pw / 2 - 0.06) * m, (py + sy * (ph / 2 - 0.06)) * m, 0.025 * m, 0, TAU); ctx.fill(); }
  if (m > 7) { ctx.font = `700 ${0.25 * m}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(218,208,180,0.85)'; ctx.fillText(pt.no, 0, (py + 0.015) * m); }
  // the day-mark cage on top: four bars meeting at a ring, a lamp housing at the crown
  ctx.strokeStyle = '#4a4740'; ctx.lineWidth = Math.max(1, 0.05 * m); ctx.lineCap = 'round';
  for (const k of [-1, -0.35, 0.35, 1]) { ctx.beginPath(); ctx.moveTo(k * w * 0.7 * m, hTop * m); ctx.lineTo(k * 0.12 * m, (hTop - 0.75) * m); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, (hTop - 0.38) * m, 0.4 * m, 0.07 * m, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#3a3832'; ctx.fillRect(-0.12 * m, (hTop - 0.98) * m, 0.24 * m, 0.25 * m);
  const lampOn = night, sw = 0.5 + 0.5 * Math.sin(t * 0.8 + pt.x);
  ctx.fillStyle = lampOn ? `rgba(226,218,203,${0.5 + 0.35 * sw})` : 'rgba(60,58,48,0.9)'; ctx.beginPath(); ctx.arc(0, (hTop - 1.05) * m, 0.09 * m, 0, TAU); ctx.fill();
  ctx.restore();
}
