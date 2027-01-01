// (10.0.6, owner: "the feel should basically be Dave's Haul... add some character, obviously different designs")
// The Station's landing, where Finn works: the Station's working bell in its six-post tube frame (old bone paint gone
// at every joint), the bell in flaked grey-green with a 7 brushed on it and a dim light in its ports, bottles of gas
// strapped on the frame, the spare umbilical coiled on the west post, a gas panel with the fitting his hose is pinned
// to, repair sleeves on the east post where he welds, the lamp low on the west corner (muted teal), and the stage
// hung under it on four chains with his toolbox, rods and lead, the clump weight slung beneath. One solid, modelled,
// lit and ray-cast once by tools/bake_bell_cage.py (assets/landing) where it was a flat painting in code
// (origins_art.js bellArt). The numbers are the ones the bake prints, in metres from the picture's top left: `cx` the
// bell's axis (the lifting wire), `stage` the deck Finn stands on, `lamp` its glass (the light map's teal glow),
// `hose` the fitting his hose is pinned to, `ports` the lit glass. Place, size and Finn's working spots (origins.js
// ROUND) are as they were. Seen through the depth's veil (origins.js sea); the glass that gives light is not veiled.
const pic = (src) => (typeof Image !== 'undefined' ? Object.assign(new Image(), { src }) : {});
const IM = { bell: pic('assets/landing/bell.webp'), left: pic('assets/landing/left.png') };
export const BELL = {
  ppm: 96,
  w: 4.6,
  h: 7.25,
  cx: 2.3,
  stage: 5.95,
  lamp: [1.567, 4.263],
  hose: [2.563, 3.063],
  umb: 0.075,
  ports: [
    [1.82, 2.577, 0.144],
    [2.581, 2.667, 0.12],
    [1.94, 3.577, 0.13]
  ],
  left: { w: 0.9, h: 0.22, foot: 0.2, x: -0.35 } /* what Finn leaves on the stage: the picture's size, its foot line, where it lies from the axis */
};
const ok = (im) => im && im.complete && im.naturalWidth;
// l: the landing's place (its stage's deck is 1.1 m under it); X, Y: world to screen; m: pixels to the metre; `sea` veils a picture for its depth
export function drawLanding(R, ctx, X, Y, m, t, l, gone, sea) {
  if (!ok(IM.bell)) return;
  const B = BELL,
    k = m / B.ppm,
    sway = Math.sin(t * 0.45) * 0.05,
    ox = X(l.x - B.cx + sway),
    oy = Y(l.y + 1.1 - B.stage),
    im = sea(R, IM.bell, l.y);
  // the lifting wire and the umbilical lashed to it, going on up out of sight from where the picture's own leave off
  ctx.lineCap = 'butt';
  ctx.strokeStyle = 'rgba(40,50,56,0.9)';
  ctx.lineWidth = Math.max(1, m * 0.04);
  ctx.beginPath();
  ctx.moveTo(X(l.x + sway), oy + m * 0.03);
  ctx.lineTo(X(l.x), Y(l.y - 40));
  ctx.stroke();
  ctx.strokeStyle = 'rgba(22,30,36,0.9)';
  ctx.lineWidth = Math.max(1.2, m * 0.06);
  ctx.beginPath();
  ctx.moveTo(X(l.x + sway + B.umb), oy + m * 0.03);
  ctx.lineTo(X(l.x + B.umb), Y(l.y - 40));
  ctx.stroke();
  ctx.drawImage(im, ox, oy, im.width * k, im.height * k);
  for (const [px, py, pr] of [...B.ports, [B.lamp[0], B.lamp[1], 0.085]]) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(ox + px * m, oy + py * m, pr * m, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalAlpha = 0.8;
    ctx.drawImage(IM.bell, ox, oy, im.width * k, im.height * k);
    ctx.restore();
  }
  if (gone && ok(IM.left)) {
    const L = B.left,
      v = sea(R, IM.left, l.y);
    ctx.drawImage(v, X(l.x + L.x + sway - L.w / 2), Y(l.y + 1.1 - L.foot), L.w * m, L.h * m);
  } /* his stinger, its lead and his gloves, left where he dropped them */
}
