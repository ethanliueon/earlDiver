// (7.3.6) The economy's measuring tool: what is met at each submersible's working depth (85 % of its rating), from the
// game's own spawn picker (fauna.js trySpawn) at five places across the sea, and what it pays. Only what can be put in
// the tank counts (under 4 m and not camera-only; a healthy usual-size animal at condition 0.8, as in 7.3.0); camera-only
// animals are listed but never counted as income, and nor are legends (jackpots; their price is set from this income). Income per hour = the average animal x animals an hour for that sub
// (7.3.0's measured rates, kept). Usage: node tools/econ/measure.cjs [samples per depth]   (server on :8765)
const { chromium } = require('playwright');
const N = +(process.argv[2] || 6000), CURVE = process.argv.includes('curve'), TRENCH = process.argv.includes('trench'), ORD = process.argv.includes('ord'), AT = (process.argv.find((a) => a.startsWith('at=')) || '').slice(3).split(',').filter(Boolean).map(Number); // at=255,425,...: these depths // 'curve': the income at every 150 m instead of at each sub
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/index.html?noshell', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__earl && window.__earl.g && window.__earl.g.fauna, null, { timeout: 90000 }); await p.waitForTimeout(1500);
  const out = await p.evaluate(async ([N, CURVE, TRENCH, AT, ORD]) => {
    const S = await import('/js/specimens.js'), E = await import('/js/economy.js'), Sv = await import('/js/survey.js');
    const g = window.__earl.g, F = g.fauna, RATE = [14.6, 20.6, 22.7, 25.2, 24.1, 32.8, 37.6, 40.8]; // animals an hour (7.3.0's, x the root of each sub's 7.3.9 speed over its old one: slower subs meet fewer)
    const res = [];
    const DEPTHS = AT.length ? AT : CURVE ? (TRENCH ? [4350, 4500, 4650, 4800] : Array.from({ length: 29 }, (_, i) => 150 + i * 150)) : E.SUBS.map((s) => Math.round(s.rated * 0.85));
    const rateAt = (y) => { const D = E.SUBS.map((s) => s.rated * 0.85); if (y <= D[0]) return RATE[0]; for (let i = 1; i < D.length; i++) if (y <= D[i]) return RATE[i - 1] + (RATE[i] - RATE[i - 1]) * (y - D[i - 1]) / (D[i] - D[i - 1]); return RATE[RATE.length - 1]; };
    for (let si = 0; si < DEPTHS.length; si++) {
      const y0 = DEPTHS[si], counts = new Map(); let n = 0;
      // (7.34.0) five places spread across the water deep enough here (the old fixed places were off today's map)
      const xs = []; for (let x = 2230; x < 4960; x += 7) if (F.W.floorAt(x) > y0 + 60) xs.push(x);
      for (const x0 of xs.length ? [0, 1, 2, 3, 4].map((i) => xs[Math.floor((i + 0.5) * xs.length / 5)]) : []) {
        for (let k = 0; k < N / 5; k++) {
          F.list.splice(0); const cam = { x: x0, y: y0, w: 40, h: 22 }; F.trySpawn(cam, 0); if (y0 > 150) F.spawnGlimmer(cam, false); // a school or a loner, and one of the loose filler
          for (const c of F.list) { counts.set(c.sp.id, (counts.get(c.sp.id) || 0) + 1); n++; }
        }
      }
      let tot = 0, cnt = 0, photoOnly = 0; const top = [];
      for (const [id, k] of counts) {
        const sp = window.__earl.SPECIES_BY_ID[id], R = S.rarityOf(sp), net = sp.len < 4 && !S.isTagOnly(sp), leg = R.id === 'legendary' || (ORD && (R.id === 'exotic' || R.id === 'undocumented')); // ('ord': ordinary income, exotics left out too: the basis their own price is set from)
        // a legend is a jackpot, not income: met, but kept out of the average (its price is set from that income)
        const v = net ? S.rarityPrice(sp) * 0.8 : 0; if (net && !leg) { tot += v * k; cnt += k; } else if (!net) photoOnly += k;
        top.push([sp.name, R.id, k / n, Math.round(v), net ? '' : 'photo $' + Math.round(Sv.photoValue(sp))]);
      }
      top.sort((a, c) => c[2] * (c[3] || 0) - a[2] * (a[3] || 0));
      const avg = cnt ? tot / cnt : 0;
      res.push({ sub: CURVE || AT.length ? 'depth' : E.SUBS[si].name, rated: CURVE || AT.length ? '-' : E.SUBS[si].rated, depth: y0, met: n, avg: Math.round(avg), perHour: Math.round(avg * (AT.length ? RATE[si] : rateAt(y0))), photoOnly: photoOnly / Math.max(1, n),
        top: top.slice(0, 6).map((t) => `${t[0]} (${t[1]}, ${(t[2] * 100).toFixed(2)} %, $${t[3]}${t[4] ? ', ' + t[4] : ''})`) });
    }
    return res;
  }, [N, CURVE, TRENCH, AT, ORD]);
  for (const r of out) { console.log(`${r.sub} (${r.rated} m, works at ${r.depth} m): met ${r.met}, average animal $${r.avg}, about $${r.perHour}/h, camera-only ${(r.photoOnly * 100).toFixed(2)} %`); for (const t of r.top) console.log('    ' + t); }
  console.log(JSON.stringify(out.map((r) => r.perHour)));
  await b.close();
})();
