// (7.6.62, owner) bake the game's drawn-once art into fixed PNGs, so nothing static is regenerated in play:
//   the shipyard barge by day and night (assets/textures/barge_day.png, barge_night.png).
//   (10.0.0) the Margaret's weathering overlay (boat_wear.png) is gone: she is baked whole by tools/bake_margaret.py. Needs the game served on :8765 (python3 -m http.server 8765).
//   node tools/bake_pngs.cjs
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:8765/?noshell'); await p.waitForFunction(() => window.__earl && window.__earl.renderer, null, { timeout: 90000 });
  const out = await p.evaluate(async () => { const B = await import('./js/barge_draw.js');
    return { day: B.bargePictureProc(false, 128).toDataURL('image/png'), night: B.bargePictureProc(true, 128).toDataURL('image/png') }; });
  const dir = path.join(__dirname, '..', 'assets', 'textures');
  for (const [k, f] of [['day', 'barge_day.png'], ['night', 'barge_night.png']]) { fs.writeFileSync(path.join(dir, f), Buffer.from(out[k].split(',')[1], 'base64')); console.log(f); }
  await b.close(); })();
