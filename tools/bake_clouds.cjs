// (7.33.3) bakes the game's generated sky clouds (js/clouds.js bake) into assets/sky/clouds_{high,mid,low}.png, so
// they are loaded as pictures instead of being worked out at every start. Run with the game served on localhost:8765:
//   (cd /home/user/earldiver && python3 -m http.server 8765) &   node tools/bake_clouds.cjs
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.goto('http://localhost:8765/tools/clouds.html').catch(() => {});
  const out = await p.evaluate(async () => { const C = await import('/js/clouds.js'); const L = { high: [1600, 240, 'cirrus', 11], mid: [2000, 500, 'cumulus', 23], low: [1024, 120, 'haze', 37] };
    const r = {}; for (const k in L) r[k] = C.bake(...L[k]).toDataURL('image/png'); return r; });
  for (const k in out) fs.writeFileSync(path.join(__dirname, '..', 'assets', 'sky', `clouds_${k}.png`), Buffer.from(out[k].split(',')[1], 'base64'));
  console.log('baked', Object.keys(out).join(', ')); await b.close(); })();
