// (10.0.6, owner: "the feel should basically be Dave's Haul... add some character, obviously different designs")
// Kade's cage, hanging in open water at 666 m, and the flood his people hang over it: solids modelled, lit and
// ray-cast once by tools/bake_bell_cage.py (assets/cage) where they were flat paintings in code (origins_art.js
// cageArt, floodArt). A shark cage of welded tube and round bar seen a little from above and turned a hair, so its
// roof and floor have faces and its far side stands clear of the near one: two float cylinders strapped under the
// roof, a dead lamp, chequer plate underfoot, a ballast block and a tail of chain beneath, a four-leg chain bridle to
// its master ring; two bars of the far face forced apart by something; ST.7 brushed on a plate. It is three pictures so
// that whoever is inside is behind bars: `back` (the far face, both ends, roof, floor, bridle) is drawn first; the
// near face (posts, rails, bars and the door) after them, with its door swung out (`open`) or shut, chained and
// padlocked (`shut`: he is in it). The chain it hangs on is a short length laid end to end up out of sight.
// The numbers are the ones the bake prints, in metres from each picture's top left: the cage's body is `bw` by `bh`
// about the point (cx, top + bh / 2), which is the cage's place in the world; `ring` is where the chain takes the
// master ring; `floor` is how far under the middle the plate's top is in the picture (the prisoner's weight stands
// there). The flood: (cx, cy) is where the chain crosses its top chord, `lamps` each lamp's glass (the light map's
// beams start there), `up` how far over the cage's picture it hangs.
const pic = (src) => (typeof Image !== 'undefined' ? Object.assign(new Image(), { src }) : {});
const IM = {
  back: pic('assets/cage/back.webp'),
  open: pic('assets/cage/front_open.webp'),
  shut: pic('assets/cage/front_shut.webp'),
  chain: pic('assets/cage/chain.png'),
  flood: pic('assets/cage/flood.webp')
};
export const CAGE_PPM = 96;
export const CAGE = { w: 4.4, h: 6.25, cx: 2.2, top: 2.2, bw: 3.1, bh: 3.5, ring: 0.231, floor: 1.69, chain: { w: 0.24, h: 0.75 } };
export const FLOOD = {
  w: 3.8,
  h: 2.0,
  cx: 1.9,
  cy: 0.6,
  up: 0.75,
  lamps: [
    [0.52, 1.4],
    [1.42, 1.52],
    [2.38, 1.52],
    [3.28, 1.4]
  ]
};
const ok = (im) => im && im.complete && im.naturalWidth;
// a picture of the cage, or null until it has loaded: false the back, true the near face with its door open, 2 the near face shut
export const cagePic = (front) => {
  const im = front === 2 ? IM.shut : front ? IM.open : IM.back;
  return ok(im) ? im : null;
};
export const floodPic = () => (ok(IM.flood) ? IM.flood : null);
export const chainPic = () => (ok(IM.chain) ? IM.chain : null);
