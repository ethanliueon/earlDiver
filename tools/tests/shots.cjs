// (10.8.0) The picture tests: plays every scene of tools/tests/scenes.cjs in the frozen mode (tools/tests/frozen.js) and
// saves the world's canvas as a picture each. Two builds served on two ports can then be compared pixel for pixel
// (tools/tests/shotcmp.py): the proof that a change of structure changed nothing seen.
//   node tools/tests/shots.cjs <port> <outdir> [W H] [name-filter]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const PORT = process.argv[2] || 8765, OUT = process.argv[3], W = +(process.argv[4] || 844), H = +(process.argv[5] || 390), ONLY = process.argv[6] || '';
const SCENES = require('./scenes.cjs'); const SH = process.env.SHARD ? process.env.SHARD.split('/').map(Number) : null; /* SHARD=0/3: every third scene, to run three at once */ fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|favicon|Ignored attempt to cancel/.test(m.text()) && errs.length < 40) errs.push('console: ' + m.text().slice(0, 160)); }); /* what the game catches and only logs counts too */
  const real = (ms) => new Promise((r) => setTimeout(r, ms));
  const steps = async (n) => { while (n > 0) { const k = Math.min(20, n); await p.evaluate((q) => window.__step(q), k); n -= k; await real(6); } };
  const sleep = (ms) => steps(Math.round(ms / 16.667));
  const tap = (x, y) => p.touchscreen.tap(Math.round(x), Math.round(y));
  const tapEl = async (sel) => { const r = await p.evaluate((s) => { const el = [...document.querySelectorAll(s)].find((e) => e.offsetParent || e.getClientRects().length); if (!el) return null; const q = el.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }, sel); if (!r) return false; await tap(r[0], r[1]); return true; };
  await p.goto(`http://localhost:${PORT}/?noshell&frozen`);
  for (let k = 0; k < 400 && !(await p.evaluate(() => !!(window.__earl && window.__earl.g))); k++) { await sleep(200); await real(40); }
  await sleep(3000); await tap(W / 2, H / 2); await sleep(1500);
  for (let k = 0; k < 4 && !(await p.evaluate(() => [...document.querySelectorAll('button')].some((x) => /^\s*skip/i.test(x.textContent) && x.offsetParent))); k++) { await tapEl('#slots .slot'); await sleep(1800); }
  await sleep(1600);
  const skip = await p.evaluate(() => { const b2 = [...document.querySelectorAll('button')].find((x) => /^\s*skip/i.test(x.textContent) && x.offsetParent); if (!b2) return null; const q = b2.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; });
  if (skip) await tap(skip[0], skip[1]); await sleep(3500);
  for (let k = 0; k < 60 && !(await p.evaluate(() => { const y = document.querySelector('#confirm .cf-yes'); return !!(y && y.offsetParent); })); k++) { await tap(W / 2, H / 2); await sleep(900); }
  await tapEl('#confirm .cf-no') || await tapEl('#confirm .cf-yes'); await sleep(1500);
  await p.evaluate(() => { const X = window.__earl; X.stage(12, { lamp: true }); X.g.noDeath = true; });
  await p.evaluate(async () => { window.__tun = { O: await import('/js/origins.js'), T: await import('/js/tunnel.js') }; }); /* the temple's rooms are reached through their own modules */
  let n = 0;
  for (let i = 0; i < SCENES.length; i++) { const sc = SCENES[i]; if (ONLY && !sc.name.includes(ONLY)) continue; if (SH && i % SH[1] !== SH[0]) continue;
    const run = () => p.evaluate(`(() => { const X = window.__earl, g = X.g, P = X.profile; X.frozenScene(${i + 1}); if (P) { delete P.lvlWait; } ${sc.code} X.frozenFish(); return 1; })()`).catch((e) => { errs.push(sc.name + ': ' + e.message.split('\n')[0]); });
    await run(); await steps(40); await real(450); await steps(10); await real(250); /* once to fetch what the scene needs */
    await run(); await steps(sc.steps);
    const url = await p.evaluate(() => document.getElementById('game').toDataURL('image/png'));
    fs.writeFileSync(path.join(OUT, sc.name + '.png'), Buffer.from(url.split(',')[1], 'base64')); n++; }
  console.log('shots:', n, 'errors:', JSON.stringify(errs.slice(0, 6))); await b.close();
})();
