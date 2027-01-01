// (9.29.2) The screenshot pass's harness: starts a new diver, skips the lessons, then runs a batch of named steps
// and photographs each. Usage: node pass.cjs W H outdir batch.cjs [query]
// A batch exports an array of [name, code, waitMs, taps]: `code` is a string run in the page (may be async, may use
// X = window.__earl), then the wait, then a screenshot. `taps` (optional) is a number of screen-centre taps first.
const { chromium } = require('playwright'); const path = require('path');
const W = +process.argv[2], H = +process.argv[3], OUT = process.argv[4], BATCH = require(path.resolve(process.argv[5])), Q = process.argv[6] || '';
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, ...(process.env.VIDEO ? { recordVideo: { dir: OUT, size: { width: W, height: H } } } : {}) /* (10.0.3) VIDEO=1 records the run as a .webm in the out folder: real motion, where a row of screenshots is a few frames a second */ })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('response', (r) => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url().replace(/^.*?8765/, '')); });
  const wait = (ms) => p.waitForTimeout(ms), tap = (x, y) => p.touchscreen.tap(Math.round(x), Math.round(y));
  const shot = (n) => p.screenshot({ path: `${OUT}/${n}.png` });
  const tapEl = async (sel) => { const r = await p.evaluate((s) => { const el = [...document.querySelectorAll(s)].find((e) => e.offsetParent || e.getClientRects().length); if (!el) return null; const q = el.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }, sel); if (!r) return false; await tap(r[0], r[1]); return true; };
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?noshell' + (Q ? '&' + Q : '')); await p.waitForFunction(() => window.__earl && window.__earl.g, null, { timeout: 60000 }); await wait(3000);
  if (BATCH.boot) { await shot('00-title'); }
  await tap(W / 2, H / 2); await wait(1500); if (BATCH.boot) await shot('01-slots');
  for (let k = 0; k < 4 && !(await p.evaluate(() => [...document.querySelectorAll('button')].some((x) => /^\s*skip/i.test(x.textContent) && x.offsetParent))); k++) { await tapEl('#slots .slot'); await wait(1800); }
  if (BATCH.boot) await shot('02-creator');
  await wait(1600); /* (10.0.0) the creator slides in: its Skip is tapped once it has stopped */
  const skip = await p.evaluate(() => { const b2 = [...document.querySelectorAll('button')].find((x) => /^\s*skip/i.test(x.textContent) && x.offsetParent); if (!b2) return null; const q = b2.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; });
  if (skip) await tap(skip[0], skip[1]); await wait(3500);
  for (let k = 0; k < 12; k++) { const on = await p.evaluate(() => { const o = document.getElementById('opening'); return !!(o && !o.hidden && !o.classList.contains('lift')); }); if (!on && k > 2) break; if (on) { if (BATCH.boot) await shot('03-opening' + k); await tap(W / 2, H / 2); } await wait(1400); }
  await p.waitForFunction(() => { const y = document.querySelector('#confirm .cf-yes'); return !!(y && y.offsetParent); }, null, { timeout: 60000 }).catch(() => {});
  if (BATCH.boot) await shot('04-welcome');
  await tapEl('#confirm .cf-no') || await tapEl('#confirm .cf-yes'); await wait(1500);
  if (BATCH.boot) await shot('05-deck');
  if (!BATCH.keepTut) await p.evaluate(() => { window.X = window.__earl; X.stage(12, { lamp: true }); X.g.noDeath = true; setInterval(() => { const P = X.profile; if (P) delete P.lvlWait; }, 100); });
  await wait(1500);
  /* (10.6.0) PROFILE=1: the batch is run under Chrome's profiler with the processor slowed four times (a phone's pace), and the functions that took most of the time are printed */
  let cdp = null; if (process.env.PROFILE) { cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start'); }
  for (const [name, code, ms, taps] of BATCH.steps || BATCH) {
    try { const r = await p.evaluate(`(async () => { const X = window.__earl, g = X.g, P = X.profile, ui = X.ui; ${code} })()`); if (r !== undefined && r !== null) console.log(name, '=>', typeof r === 'string' ? r : JSON.stringify(r)); } catch (e) { console.log(name, 'FAILED', String(e.message).slice(0, 300)); }
    await wait(ms || 1500); for (let i = 0; i < (taps || 0); i++) { await tap(W / 2, H / 2); await wait(900); }
    if (name[0] !== '_') await shot(name);
  }
  if (cdp) { const { profile } = await cdp.send('Profiler.stop'); const self = new Map(), dt = profile.timeDeltas, byId = new Map(profile.nodes.map((n) => [n.id, n])); let tot = 0; const par = new Map(); profile.nodes.forEach((n) => (n.children || []).forEach((c) => par.set(c, n.id))); const name = (f) => (f.functionName || '(anon)') + ' ' + (f.url || '').replace(/^.*\//, '').replace(/\?.*$/, '') + ':' + f.lineNumber; profile.samples.forEach((id, i) => { const n = byId.get(id), f = n.callFrame; let k = name(f); if (!f.url && process.env.PROFILE === 'callers') { let q = par.get(id); while (q && !byId.get(q).callFrame.url) q = par.get(q); if (q) { k += '  <-  ' + name(byId.get(q).callFrame); const q2 = par.get(q); if (q2 && byId.get(q2).callFrame.url) k += '  <-  ' + name(byId.get(q2).callFrame); } } /* PROFILE=callers: the browser's own calls (drawImage, save) are charged to the game's function that made them */ self.set(k, (self.get(k) || 0) + (dt[i] || 0)); tot += dt[i] || 0; }); const fr = await p.evaluate(() => { const h = window.__earl.hud; return h && h.perf ? { upd: +h.perf.upd.toFixed(2), draw: +h.perf.draw.toFixed(2) } : null; }); console.log('profile: total', (tot / 1000).toFixed(0), 'ms; frame', JSON.stringify(fr)); [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 34).forEach(([k, v]) => console.log('  ' + (v / tot * 100).toFixed(1).padStart(5) + ' %  ' + k)); }
  console.log('errors:', JSON.stringify(errs.slice(0, 8))); await p.context().close(); await b.close();
})();
