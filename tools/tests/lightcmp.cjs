// (9.14.0; docs/PLAN_GPU_LIGHT.md step 3) The light on the GPU against the old 2D light map, the same frame drawn twice:
// the game is held still, the world canvas drawn once with the 2D light (9.13.8, half size) and once with the GPU
// painter (js/gl_light.js), and the two compared pixel by pixel (mean and 99th-percentile difference, 0-255) for each
// kind of light. Side-by-side pictures (2D left, GPU right) go to the output folder.
// Usage: node tools/tests/lightcmp.cjs <outdir> [W H]   (serve the game at http://localhost:8765 first)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const OUT = process.argv[2] || 'lightcmp', W = +(process.argv[3] || 844), H = +(process.argv[4] || 390);
fs.mkdirSync(OUT, { recursive: true });
const SCENES = [
  ['day_15m', { d: 15 }],
  ['lamp_600m', { d: 600 }],
  ['dark_600m', { d: 600, lampOff: true }],
  ['sub_1800m', { d: 1800, sub: true }],
  ['glowsticks_400m', { d: 400, lampOff: true, glows: true }],
  ['flare_800m', { d: 800, lampOff: true, abilLight: 1 }],
  ['lighthouse_800m', { d: 800, lampOff: true, abilLight: 2 }],
  ['thing_near_900m', { d: 900, thing: true }],
];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'warning' && /gl light/.test(m.text())) errs.push(m.text()); });
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?noshell'); await p.waitForFunction(() => window.__earl && window.__earl.g, null, { timeout: 90000 }); await p.waitForTimeout(2500);
  // into a dive the way the screenshot tool does (title, a save slot, skip the tutorial, the opening, the welcome)
  const E = (fn, a) => p.evaluate(fn, a), wait = (ms) => p.waitForTimeout(ms);
  await p.touchscreen.tap(W / 2 | 0, H / 2 | 0); await wait(2500);
  for (let k = 0; k < 4; k++) { const ok = await E(() => [...document.querySelectorAll('button')].some((x) => /^\s*skip/i.test(x.textContent) && x.offsetParent)); if (ok) break; const r = await E(() => { const el = document.querySelector('#slots .slot'); if (!el) return null; const q = el.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }); if (r) await p.touchscreen.tap(r[0] | 0, r[1] | 0); await wait(1800); }
  await E(() => { const bt = [...document.querySelectorAll('button')].find((x) => /^\s*skip/i.test(x.textContent) && x.offsetParent); bt && bt.click(); }); await wait(3000);
  { let seen = false; for (let k = 0; k < 50; k++) { const on = await E(() => { const o = document.getElementById('opening'); return !!(o && !o.hidden && !o.classList.contains('lift')); }); if (on) { seen = true; await p.touchscreen.tap(W / 2 | 0, H / 2 | 0); } else if (seen) break; await wait(600); } }
  await wait(2600); await E(() => { const c = document.querySelector('#confirm:not([hidden]) .cf-no'); if (c) c.click(); }); await wait(500); await E(() => { const c = document.querySelector('#confirm:not([hidden]) .cf-yes'); if (c && /skip/i.test(c.textContent)) c.click(); }); await wait(500);
  const rows = [];
  for (const [name, o] of SCENES) {
    await p.evaluate((o) => { window.__earl.stage(o.d, { sub: !!o.sub }); }, o); await p.waitForTimeout(2500);
    const res = await p.evaluate(async (o) => {
      const E = window.__earl, g = E.g, r = E.r, e = g.earl;
      if (o.lampOff) { e.lampAuto = false; e.lampWanted = false; }
      if (o.glows) { const M = e; g.glows = [{ x: M.x - 6, y: M.y + 1, t: 120, adv: false, ph: 0, rot: 0, rest: false }, { x: M.x + 7, y: M.y - 1, t: 120, adv: true, ph: 1, rot: 0, rest: false }]; }
      if (o.abilLight) { g.abilLight = o.abilLight; g.lightFade = 1; g.abilOutK = 1; }
      if (o.thing && g.entity) { const t = g.entity; t.x = e.x + 120; t.y = e.y; t.dist = 120; }
      g.dark = null; await new Promise((q) => setTimeout(q, 1200));
      const hold = g.paused; g.paused = true; await new Promise((q) => setTimeout(q, 100));
      const shoot = (gpu) => { if (o.abilLight) { g.abilLight = o.abilLight; g.lightFade = 1; g.abilOutK = 1; } const keep = r.glL; if (!gpu) r.glL = null; Math.random = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(7); r.render(g); if (!gpu) r.glL = keep; return r.c.toDataURL('image/png'); };
      const rnd = Math.random, a = shoot(false), b2 = shoot(true); Math.random = rnd; g.paused = hold;
      return { a, b: b2, gpu: !!r.glL, half: r.glL ? r.glL.half : null };
    }, o);
    const fa = path.join(OUT, name + '_2d.png'), fb = path.join(OUT, name + '_gpu.png');
    fs.writeFileSync(fa, Buffer.from(res.a.split(',')[1], 'base64')); fs.writeFileSync(fb, Buffer.from(res.b.split(',')[1], 'base64'));
    rows.push([name, fa, fb, res.gpu, res.half]);
  }
  fs.writeFileSync(path.join(OUT, 'list.json'), JSON.stringify(rows));
  console.log(rows.map((r) => `${r[0]} gpu=${r[3]} half=${r[4]}`).join('\n'));
  console.log('errors:', JSON.stringify(errs)); await b.close();
})();
