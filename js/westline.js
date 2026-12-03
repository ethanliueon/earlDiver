// (8.11.0, owner: "the Western expansion should be the one that's stopping the player from going over", planned in 6.8 as
// a marker line that waits for the main quest, and in the Origins script as new water opening three times) The west is
// opened in four stages by the story. Each closed stage has a marker line across the sea at its edge: a float line on
// the surface and a weighted drop rope hung straight down to the floor with floats tied along it. The diver, his sub and
// the Margaret all stop at it, and words of the line's own warning are written in the water beside it (no talk plate,
// nobody speaking): a full sentence, never a clipped order. During a set piece (a squid fight, a story scene) it does not
// hold him: those take him where they must and bring him back.
import { TAU } from './util.js';

// where each closed stage's line stands (x, metres from the west): 1 until Ossie dies (the reef, the shelf, the slope and
// the canyon, to about 1,700 m), 2 until the squid war ends (the canyon, Station 7, Dave's Haul, the crab, the trench's
// mouth, to about 3,000 m), 3 until Margaret gives the word (the trench, to about 4,900 m); 4 is everything (the far wall)
export const WEST_X = [4300, 3380, 2450];
// the story step from which each next stage is open (js/story.js ids): the western water once Ossie is dead (the step
// after his drop), the trench once Dave has had his report on the mouth, the far wall once Margaret has said the word
export const WEST_OPENS = ['o_finn', 'o_howdeep', 'o_ambush'];
// the line's warning, one for each line: what lies past it, said by the place, in full sentences
export const WEST_WORDS = [
  'This is as far as the reef goes. Past this line the slope falls away, and nobody fishes out there.',
  'The trench starts past this line. The squid are holding it, and nobody goes in while they do.',
  'Nobody has crossed to the far wall and come back. The water past this line has never been charted.',
];

// the stage open to this profile: main is the index of the main quest's current step, MAIN its steps
export function westStage(P, main, MAIN) {
  if (!P) return 1;
  if (P.westAll) return 4;
  if (main >= MAIN.length) return 4;
  let s = 1;
  WEST_OPENS.forEach((id, i) => { const k = MAIN.findIndex((m) => m.id === id); if (k >= 0 && main >= k) s = Math.max(s, i + 2); });
  return s;
}
export const westLimit = (stage) => (stage >= 4 ? null : WEST_X[stage - 1]);

// the line itself: floats along the surface, and the drop rope down to the floor with a float every 15 m. Drawn in the
// world's own layer, so the dark hides it at depth until a lamp finds it (a full-depth chain once read as "a black line
// down the screen": this rope is thin, pale and lost in the dark)
export function drawWestLine(ctx, S, Sy, ppm, t, x, surfY, floorY, yView0, yView1) {
  const m = ppm, sway = (y) => Math.sin(t * 0.25 + y * 0.013) * Math.min(1.2, y * 0.004);
  // the drop rope
  const top = Math.max(0.4, yView0 - 4), bot = Math.min(floorY, yView1 + 4);
  if (bot > top) { const rw = Math.max(1.2, 0.045 * m);
    ctx.save(); ctx.lineCap = 'round'; ctx.beginPath();
    for (let y = top, first = true; y <= bot; y += 2) { const px = S(x + sway(y)), py = Sy(y); if (first) { ctx.moveTo(px, py); first = false; } else ctx.lineTo(px, py); }
    ctx.strokeStyle = 'rgba(14,12,9,0.6)'; ctx.lineWidth = rw * 1.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(150,132,98,0.75)'; ctx.lineWidth = rw; ctx.stroke();
    // floats tied along it every 15 m: small cork-and-rust barrels, the lit side to the left
    for (let y = Math.ceil(top / 15) * 15; y <= bot - 2; y += 15) { if (y < 6) continue; const px = S(x + sway(y)), py = Sy(y), w = 0.16 * m, h = 0.3 * m;
      const g = ctx.createLinearGradient(px - w, 0, px + w, 0); g.addColorStop(0, '#6a4a2e'); g.addColorStop(0.35, '#8a5a36'); g.addColorStop(1, '#2a1a10');
      ctx.fillStyle = 'rgba(10,8,6,0.8)'; ctx.beginPath(); ctx.roundRect(px - w - 1, py - h / 2 - 1, w * 2 + 2, h + 2, w * 0.7); ctx.fill();
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(px - w, py - h / 2, w * 2, h, w * 0.6); ctx.fill();
      ctx.fillStyle = 'rgba(200,184,150,0.35)'; ctx.fillRect(px - w * 0.9, py - h * 0.12, w * 1.8, Math.max(1, h * 0.1)); }   // its band of old paint
    // its weight on the floor, when the floor is in view
    if (floorY <= yView1 + 2) { const px = S(x + sway(floorY)), py = Sy(floorY); ctx.fillStyle = '#16181a'; ctx.beginPath(); ctx.ellipse(px, py - 0.12 * m, 0.32 * m, 0.16 * m, 0, 0, TAU); ctx.fill(); }
    ctx.restore(); }
  // the float line on the surface: floats strung across the water, either side of the rope's head
  if (yView0 < 6) { const sy0 = (fx) => Sy(surfY(fx));
    ctx.save(); ctx.strokeStyle = 'rgba(120,104,76,0.85)'; ctx.lineWidth = Math.max(1, 0.035 * m); ctx.beginPath();
    for (let k = -6; k <= 6; k++) { const fx = x + k * 0.9, px = S(fx), py = sy0(fx) + 0.05 * m; if (k === -6) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.stroke();
    for (let k = -6; k <= 6; k += 2) { const fx = x + k * 0.9, px = S(fx), py = sy0(fx) + Math.sin(t * 1.4 + k) * 0.03 * m, r = 0.2 * m;
      ctx.fillStyle = 'rgba(10,8,6,0.8)'; ctx.beginPath(); ctx.ellipse(px, py, r * 1.25 + 1, r * 0.75 + 1, 0, 0, TAU); ctx.fill();
      const g = ctx.createLinearGradient(px - r, 0, px + r, 0); g.addColorStop(0, k % 4 ? '#b8a684' : '#9a5434'); g.addColorStop(1, k % 4 ? '#5a4e3a' : '#4a2618');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(px, py, r * 1.25, r * 0.75, 0, 0, TAU); ctx.fill(); }   // bone and rust in turn
    ctx.restore(); }
}
