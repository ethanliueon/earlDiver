// (10.0.6, owner: "the feel should basically be Dave's Haul... add some character, obviously different designs") The
// Academy, the scholars' place on the shelf at 170 m (origins.js placesOf `academy`): four glass domes on a trussed deck,
// a different room in each (specimens, the library, the dive room, bunks), the entry trunk with its hatch in the notch
// between the first two; and its ruin after the squid, on the same footprint. One solid, modelled, lit and ray-cast
// once by tools/bake_academy.py (assets/academy; the numbers below are the ones it prints), in place of the painting in
// code (origins_art.js academyArt, 8.2.2). Its place, its size, its four domes' middles and radii, the door and where
// people stand are as they were.
// Layers: the students are inside the domes, so the picture is in two. `back` is everything behind the domes' middles
// (the rooms, the far ribs, the deck and its truss); `front` is what stands before them above the deck (the near ribs
// and plinths, the glass, the trunk, the lamp standards). origins.js draws back, the students, front, and then
// whoever is out on the deck (Pryce). The legs are one long picture drawn under each leg's head: the sea floor is
// drawn after the story's places, so the rock itself cuts them off, and beds the deck's east end where it meets the slope.
// Seen through the depth's veil like the story's other pictures; the lit rooms and the lamps' glass a good deal less.
const pic = (src) => (typeof Image !== 'undefined' ? Object.assign(new Image(), { src }) : {});
const IM = {
  back: pic('assets/academy/back.webp'),
  front: pic('assets/academy/front.webp'),
  rback: pic('assets/academy/ruin_back.webp'),
  rfront: pic('assets/academy/ruin_front.webp'),
  leg: pic('assets/academy/leg.webp')
};
// metres east of the place's x and up from the deck's top (tools/bake_academy.py prints these)
export const ACADEMY = {
  ppm: 80,
  x0: -17,
  x1: 17,
  y0: -2.8,
  y1: 7.2,
  deck: 1.1 /* the deck's top under the place's own y (origins.js) */,
  floor: 0.2 /* the rooms' floors over the deck: the students' feet */,
  door: -5.95,
  hatch: [-5.999, 1.5],
  note: [-5.967, 1.0],
  domes: [
    [-9, 3.2, 0.38],
    [-1.6, 4.5, 0.5],
    [6.4, 3.6, 0.6],
    [12.2, 2.6, 0.38]
  ], // each dome's middle, its radius, its plinth's height
  rooms: [
    [-8.9, 2.63],
    [-2.5, 3.75],
    [6.9, 3.2],
    [12.4, 2.18]
  ], // each room's hanging lamp
  lamps: [
    [-6.016, 2.959, 0.12],
    [2.85, 2.1, 0.14],
    [-12.9, 2.1, 0.14]
  ], // the lamp over the hatch and the two standards: the glass, and its size
  ports: [
    [-1.992, 5.262, 0.105],
    [-1.6, 5.262, 0.105],
    [-1.208, 5.262, 0.105],
    [-5.613, 1.92, 0.075]
  ], // the lantern's round lights and the door's
  vent: [-1.6, 6.682],
  legs: [-13.6, -7.0, -0.4, 6.2, 12.8],
  leg: { w: 2.4, h: 20.2, top: 0.2, head: 2.6 }
};
export const ACAD = { door: ACADEMY.door, domes: ACADEMY.domes.map(([dx, r]) => [dx, r]) }; // what origins.js places the students by
export const BONE_LIGHT = [232, 224, 200]; // the rooms' lamps: bone, never amber
const ok = (im) => im.complete && im.naturalWidth;
// `a` is the place (origins.js PL.academy); `sea(im, depth)` veils a picture for the depth; `front` picks the layer
export function drawAcademy(R, ctx, g, S, Sy, ppm, t, a, ruin, sea, front) {
  const A = ACADEMY,
    f = a.y + A.deck,
    X = (dx) => S(a.x + dx),
    Y = (up) => Sy(f - up),
    k = ppm / A.ppm,
    W = g.world;
  const im = ruin ? (front ? IM.rfront : IM.rback) : front ? IM.front : IM.back;
  if (!ok(im)) return;
  const lay = (p, al) => {
    if (al != null) ctx.globalAlpha = al;
    ctx.drawImage(p, X(A.x0), Y(A.y1), im.naturalWidth * k, im.naturalHeight * k);
  };
  ctx.save();
  if (!front) {
    // the legs: only where the floor lies below the leg's head; the rock, drawn later, takes them in
    if (ok(IM.leg)) {
      const L = A.leg,
        vl = sea(IM.leg, a.y + 6);
      for (const lx of A.legs) {
        const deep = W.floorAt(a.x + lx) - (f + L.head);
        if (deep < 0.3) continue;
        for (let o = 0; o < deep + 1; o += L.h - L.top - 0.4) ctx.drawImage(vl, X(lx - L.w / 2), Y(-L.head + L.top - o), L.w * ppm, L.h * ppm);
      }
    }
    lay(sea(im, a.y));
    if (!ruin) {
      // the lit rooms come through the water more than the steel round them does
      ctx.beginPath();
      for (const [dx, r, pl] of A.domes) {
        ctx.moveTo(X(dx - r), Y(pl));
        ctx.arc(X(dx), Y(pl), (r - 0.03) * ppm, Math.PI, 0);
        ctx.lineTo(X(dx + r), Y(A.floor));
        ctx.lineTo(X(dx - r), Y(A.floor));
        ctx.closePath();
      }
      ctx.clip();
      lay(im, 0.85);
    }
  } else {
    lay(sea(im, a.y));
    if (!ruin) {
      // the glass that gives light is not veiled: the lamps' and the round lights'
      for (const [px, py, pr] of [...A.lamps, ...A.ports]) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(X(px), Y(py), pr * ppm, 0, Math.PI * 2);
        ctx.clip();
        lay(im, 0.8);
        ctx.restore();
      }
      // the lantern lets go the rooms' used air: the world's own bubbles, a few at a time
      if (g.bubbles && !g.frozen && Math.random() < 0.05)
        g.bubbles.push({
          x: a.x + A.vent[0] + (Math.random() - 0.5) * 0.1,
          y: f - A.vent[1],
          r: 0.025 + Math.random() * 0.05,
          w: Math.random() * 6,
          t: 0
        });
    }
  }
  ctx.restore();
}
// its lamps for the light map: [x, y, radius in metres, colour, strength], in the world
export function academyLights(a, ruin) {
  const A = ACADEMY,
    f = a.y + A.deck,
    out = [];
  if (ruin)
    return [
      [a.x - 10, f - 2.2, 12, [150, 176, 200], 0.42],
      [a.x - 1, f - 2.8, 13, [150, 176, 200], 0.46],
      [a.x + 8.5, f - 2.2, 12, [150, 176, 200], 0.42]
    ]; /* (10.0.22) three pools along it at twice the strength: with one at 0.2 the ruin could hardly be found, and its thrown furniture was dark boxes in the dark */ /* the ruin has no lamp left: only a little of the day's cold light on its pale frames, so its shape reads before his lamp finds it */
  A.domes.forEach(([dx, r], i) => {
    const [lx, ly] = A.rooms[i];
    out.push([a.x + lx, f - ly, r * 1.9, BONE_LIGHT, 0.8], [a.x + dx, f - r * 0.4, 11, BONE_LIGHT, 0.36]);
  }); // each room's pool, and its glow seen from far off
  for (const [lx, ly] of A.lamps) out.push([a.x + lx, f - ly + 0.5, 3.2, BONE_LIGHT, 0.62]);
  return out;
}
