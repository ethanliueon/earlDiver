// (9.13.0) Every item's name measured in the shop's real well at a phone's size: a name takes at most two lines and no
// single word is wider than the well (owner, 9.9.2: "never cut short"). Also lists any two items with the same name.
// Usage: node tools/tests/namefit.cjs [W H]   (serve the game at http://localhost:8765 first)
const { chromium } = require('playwright');
const W = +(process.argv[2] || 667), H = +(process.argv[3] || 375);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?noshell'); await p.waitForFunction(() => window.__earl && window.__earl.ui, null, { timeout: 90000 }); await p.waitForTimeout(2500);
  const res = await p.evaluate(async () => {
    const { ITEMS } = await import('/js/items.js');
    const root = document.getElementById('catalog'); root.hidden = false; root.className = 'shopplace sp-bayside';
    root.querySelector('.sp-grid').innerHTML = '<button class="sp-cell r-rare"><span class="sp-well"><span class="sp-nm">x</span><img alt=""><span class="sp-pr">$1</span></span></button>'.repeat(6);
    await new Promise((r) => setTimeout(r, 300));
    const nm = document.querySelector('#catalog .sp-nm'); if (!nm) return { err: 'no well' };
    const lh = parseFloat(getComputedStyle(nm).lineHeight) || 16, out = [], seen = new Map(), dup = [];
    nm.style.webkitLineClamp = 'unset'; nm.style.display = 'block';
    for (const it of Object.values(ITEMS)) {
      if (it.kind === 'ability') continue;
      if (seen.has(it.name)) dup.push([seen.get(it.name), it.id, it.name]); else seen.set(it.name, it.id);
      nm.textContent = it.name; const rows = Math.round(nm.scrollHeight / lh), wide = nm.scrollWidth > nm.clientWidth + 1;
      out.push([it.id, it.name, rows, wide]);
    }
    return { out, dup, w: nm.clientWidth };
  });
  if (res.err) { console.log(res.err); await b.close(); return; }
  const bad = res.out.filter((r) => r[2] > 2 || r[3]);
  console.log(`${res.out.length} names measured in a ${res.w} px well at ${W}x${H}; over two lines or too wide: ${bad.length}; same name twice: ${res.dup.length}`);
  for (const r of bad) console.log('  ', r[0], r[1], r[2] + ' lines', r[3] ? 'too wide' : '');
  for (const d of res.dup) console.log('  same:', d.join(' / '));
  console.log('errors:', JSON.stringify(errs)); await b.close();
})();
