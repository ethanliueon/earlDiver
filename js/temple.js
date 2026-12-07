// (9.13.4) Sunken Sand's pieces in the world (Pass B builds the temple; for now the Osiris test). Each is a baked
// picture (tools/bake_statue_osiris.py: 96 px to the metre, its foot in the sand drift at the picture's bottom), stood
// on the floor where it is placed, seen through the water as the story's pictures are (the reef's depth veil, a little
// thicker, its darks lifted), and lit by the game's light map like everything in the world.
const PICS = {}; const pic = (k) => PICS[k] || (PICS[k] = Object.assign(new Image(), { src: `assets/temple/${k}.png` }));
const PIC_PPM = 96, FOOT = 0.25;            // metres of the drift below the floor line (bedded, never set on top)
const SEA = new Map();
export function veiled(R, im, depth) {
  const V = R.veilFor(depth), key = im.src + V.band; let c = SEA.get(key); if (c) return c;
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
