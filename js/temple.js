// (9.13.4) Sunken Sand's pieces in the world (Pass B builds the temple; for now the Osiris test). Each is a baked
// picture (tools/bake_statue_osiris.py: 96 px to the metre, its foot in the sand drift at the picture's bottom), stood
// on the floor where it is placed, seen through the water as the story's pictures are (the reef's depth veil, a little
// thicker, its darks lifted), and lit by the game's light map like everything in the world.
import { shelfArt, SHELF, ART_PPM } from './origins_art.js';
const PICS = {}; const pic = (k) => PICS[k] || (PICS[k] = Object.assign(new Image(), { src: `assets/temple/${k}.png` }));
const PIC_PPM = 96, FOOT = 0.25;            // metres of the drift below the floor line (bedded, never set on top)
const SEA = new Map(); let VID = 0;
export function veiled(R, im, depth) {
  const V = R.veilFor(depth), key = (im.src || im._vid || (im._vid = 'cv' + (++VID))) + V.band; /* (9.15.1) a painted canvas has no src: its own key */ let c = SEA.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop';
  x.fillStyle = `rgba(${V.col[0] | 0},${V.col[1] | 0},${V.col[2] | 0},${Math.min(0.62, V.a * 1.25 + 0.1).toFixed(3)})`; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = 'rgba(6,12,16,0.14)'; x.fillRect(0, 0, c.width, c.height);
  SEA.set(key, c); if (SEA.size > 8) SEA.delete(SEA.keys().next().value); return c;
}
export function drawTemple(R, ctx, g, S, Sy, ppm) {
  const list = g.templeTest; if (!list) return;
  for (const T of list) { const im = pic(T.pic || 'osiris'); if (!im.complete || !im.naturalWidth) continue;
    const k = ppm / PIC_PPM * (T.scale || 1), w = im.width * k, h = im.height * k, y = (T.y ?? g.world.floorAt(T.x)) + FOOT * (T.scale || 1);
    if (S(T.x) + w < 0 || S(T.x) - w > R.W) continue;
    ctx.drawImage(veiled(R, im, y), S(T.x) - w / 2, Sy(y) - h, w, h); }
}

// (9.15.1) Margaret's carved stones where they lie on the old reef wall (tools/bake_stones.py: 400 px to the metre, the
// block's foot 40 px above the picture's bottom, in its sand drift), seen through the water like the story's pictures
// (9.15.1) the ledge's root fades into the wall over its last metre: on the reef wall, which leans, its straight root
// stood out over the rock as a cut edge
let ROOTF = null;
function rootFaded(sp) { if (ROOTF && ROOTF.src0 === sp) return ROOTF; if (!sp.width) return sp;
  const c = document.createElement('canvas'); c.width = sp.width; c.height = sp.height; const x = c.getContext('2d'); x.drawImage(sp, 0, 0);
  const r = SHELF.root * ART_PPM, gr = x.createLinearGradient(r - 1.1 * ART_PPM, 0, r, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
  x.globalCompositeOperation = 'destination-out'; x.fillStyle = gr; x.fillRect(r - 1.1 * ART_PPM, 0, c.width, c.height); c.src0 = sp; ROOTF = c; return c; }
export function drawStones(R, ctx, g, S, Sy, ppm) {
  const list = g.storyStones; if (!list || !list.length) return;
  for (const T of list) { const im = pic('stone' + T.k); if (!im.complete || !im.naturalWidth) continue;
    const k = ppm / 400, w = im.width * k, h = im.height * k, sh = T.shelf; let fy = g.world.floorAt(T.x);
    if (S(T.x) + w + 3 * ppm < 0 || S(T.x) - w - 3 * ppm > R.W) continue;
    if (sh) { // (9.15.1) on its ledge of rock off the wall (origins_art.js shelfArt, the crab's ledge), root in the rock
      const sp = rootFaded(shelfArt('rock')); fy = sh.y - 0.15;
      if (sp.width) { const k2 = ppm / ART_PPM; ctx.save(); ctx.translate(S(sh.x + sh.side * 0.25), Sy(fy)); ctx.scale(-sh.side, 1); ctx.drawImage(veiled(R, sp, sh.y), -SHELF.root * ppm, -SHELF.top * ppm, sp.width * k2, sp.height * k2); ctx.restore(); } }
    ctx.drawImage(veiled(R, im, fy), S(T.x) - w / 2, Sy(fy) - (im.height - 34) * k, w, h); }
}
