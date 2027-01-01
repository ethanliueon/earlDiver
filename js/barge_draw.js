// (10.0.2, owner: "the feel should basically be Dave's Haul... add some character, obviously different designs"; the
// shipyard "would also need a revamp") June's shipyard, the work barge moored off the Margaret's bow: a salvage-built
// steel pontoon with raked ends, SHIPYARD brushed on her side, an empty cradle on its rails under the sheer legs and
// their hook block, the hand winch, the tin shed open to the viewer (bench, vice, a shadow board of tools), the welding
// bay before it. One solid, modelled, lit and ray-cast once by tools/bake_yard.py (the Haul's renderer, seen a little
// from above as the Margaret is) and baked twice: by day (assets/yard/yard.webp) and at night under its three bone work
// lamps (yard_night.webp). render.js lays the day's picture and fades the night's in over it with the hour. It was a
// flat painting in code with a bright red hull, an olive shed and a yellow-lit window (7.6.23; bargePictureProc, gone).
// The numbers are the ones the bake prints: the picture's box in metres (X0: its left edge from yardX(); WL: the
// waterline from its top), the deck's height where June walks, and each lamp's glass (metres east of yardX(), metres
// over the water), for their light at night.
export const BARGE = {
  PPM: 96,
  W: 14.6,
  H: 7.5,
  WL: 6.05,
  X0: -7.3,
  DECK: 1.026,
  lamps: [
    [-1.502, 3.17],
    [4.22, 3.527],
    [5.421, 3.243]
  ],
  hook: [-3.33, 2.909]
};

const cache = {};
const IMGS = {};
const imgOf = (night) => {
  const k = night ? 'night' : 'day';
  if (!IMGS[k] && typeof Image !== 'undefined') {
    IMGS[k] = new Image();
    IMGS[k].src = `assets/yard/${night ? 'yard_night' : 'yard'}.webp`;
  }
  return IMGS[k];
};
// the picture scaled once to the screen's own scale and kept (never shrunk each frame: it shimmered); null until it has loaded
export function bargePicture(night = false, ppm = BARGE.PPM) {
  const im = imgOf(night);
  if (!(im && im.complete && im.naturalWidth > 0)) return null;
  const kq = Math.max(12, Math.round(ppm * 4) / 4),
    key = 'i' + (night ? 'n' : 'd') + kq;
  if (cache[key]) return cache[key];
  for (const k0 of Object.keys(cache)) if (!k0.endsWith(String(kq))) delete cache[k0];
  const c = document.createElement('canvas');
  c.width = Math.round(BARGE.W * kq);
  c.height = Math.round(BARGE.H * kq);
  const x = c.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(im, 0, 0, c.width, c.height);
  return (cache[key] = c);
}
