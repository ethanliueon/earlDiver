// (9.23.0) The crushed submarine "like the first one" (a mystery, the pass's step 5): the game's own Б-7 drawn by its own
// painter (earl_draw.js drawSub, mark 0), saved with where its number is painted, for tools/bake_mysteries.py `crushed`
// to crush, paint the name out and silt. Serve the game at localhost:8765 first.
// Usage: node tools/bake_crushed_sub.cjs  -> tools/mystery_src/b7.png, tools/mystery_src/b7.json
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:8765/tools/blank.html').catch(() => {});
  await p.goto('http://localhost:8765/index.html?noshell');
  const out = await p.evaluate(async () => {
    const m = await import('/js/earl_draw.js');
    const Lp = 1000, c = document.createElement('canvas'); c.width = 1400; c.height = 760; const x = c.getContext('2d');
    const texts = []; const ft = x.fillText.bind(x);
    x.fillText = (s, a, b2, mw) => { const T = x.getTransform(); const w = x.measureText(s).width; texts.push({ s, x: T.a * a + T.c * b2 + T.e, y: T.b * a + T.d * b2 + T.f, w: w * Math.hypot(T.a, T.b), font: x.font, k: Math.hypot(T.c, T.d) }); return ft(s, a, b2, mw); };
    x.translate(700, 380); m.drawSub(x, Lp, 0, 0, false, null, { mark: 0 });
    return { png: c.toDataURL('image/png'), texts };
  });
  fs.mkdirSync('tools/mystery_src', { recursive: true });
  fs.writeFileSync('tools/mystery_src/b7.png', Buffer.from(out.png.split(',')[1], 'base64'));
  fs.writeFileSync('tools/mystery_src/b7.json', JSON.stringify(out.texts, null, 1));
  console.log('b7 drawn', JSON.stringify(out.texts));
  await b.close();
})();
