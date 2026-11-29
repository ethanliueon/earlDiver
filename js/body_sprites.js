// (7.13.0, owner) the baked 2.5D bodies (tools/bake_bodies.cjs, js/bodies.js): the index once, each species' sheet the first
// time it is met (loaded as it is needed, never all at once), and the water's veil laid over a sheet by depth band (kept for
// a few species at a time). Until a sheet has loaded the animal keeps its flat drawing.
let INDEX = null, asked = false; const SHEETS = new Map();
export function bodyIndex() {
  if (!INDEX && !asked) { asked = true; fetch('assets/bodies/index.json').then((r) => (r.ok ? r.json() : {})).then((j) => { INDEX = j || {}; }).catch(() => { INDEX = {}; }); }
  return INDEX;
}
// (7.13.2) a phone's memory: at most MAX sheets kept, the least lately used let go first (a sheet decoded is a few MB)
const MAX = 16; let tick = 0;
export function bodySheet(id) {
  const ix = bodyIndex(); if (!ix || !ix[id]) return null;
  let e = SHEETS.get(id); if (!e) { const im = new Image(); e = { im, ok: false, meta: ix[id], veils: new Map(), used: 0 }; im.onload = () => { e.ok = true; }; im.src = `assets/bodies/${id}.webp`; SHEETS.set(id, e);
    if (SHEETS.size > MAX) { let old = null; for (const [k, q] of SHEETS) if (q !== e && (!old || q.used < old[1].used)) old = [k, q]; if (old) { old[1].im.src = ''; old[1].veils.clear(); SHEETS.delete(old[0]); } } }
  e.used = ++tick; return e.ok ? e : null;
}
// the sheet with the water's colour laid over it at the veil's strength (the flat drawings' veil: render.js veilFor)
let veilUse = 0;
export function veiledSheet(e, veil) {
  if (!veil || veil.a <= 0.01) return e.im;
  let c = e.veils.get(veil.band);
  if (!c) { c = document.createElement('canvas'); c.width = e.im.naturalWidth; c.height = e.im.naturalHeight; const x = c.getContext('2d'); x.drawImage(e.im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = veil.a; x.fillStyle = `rgb(${veil.col.map(Math.round).join(',')})`; x.fillRect(0, 0, c.width, c.height);
    e.veils.set(veil.band, c); if (e.veils.size > 2) e.veils.delete(e.veils.keys().next().value); }
  c.used = ++veilUse; return c;
}
