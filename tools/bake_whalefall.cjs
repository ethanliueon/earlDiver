// (7.36.0) Bakes the whale fall's picture (render.js paintWhaleFall) into assets/whalefall.webp, so the game only loads and
// scales it. Run with the game served on localhost:8765 after any change to paintWhaleFall: node tools/bake_whalefall.cjs
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8765/README.md');
  const url = await p.evaluate(async () => { const m = await import('/js/render.js'); return m.paintWhaleFall().toDataURL('image/webp', 0.9); });
  const out = path.join(__dirname, '..', 'assets', 'whalefall.webp'); fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  console.log('wrote', out, fs.statSync(out).size, 'bytes', errs.slice(0, 3)); await b.close();
})();
