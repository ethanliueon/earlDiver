// (9.12.0) Every line of the story measured on the real talk plate at a phone's size: each step's intro and outro (with
// the branches' states), every set-piece scene and every idle line. A plate holds at most two rows of type
// (docs/ORIGINS_VOICE.md); anything longer is printed. Also catches a page error from a line.
// Usage: node tools/tests/talkfit.cjs [W H]   (serve the game at http://localhost:8765 first)
const { chromium } = require('playwright');
const W = +(process.argv[2] || 667), H = +(process.argv[3] || 375);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true })).newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://localhost:8765/?noshell'); await p.waitForFunction(() => window.__earl && window.__earl.ui, null, { timeout: 90000 }); await p.waitForTimeout(2500);
  const res = await p.evaluate(async () => {
    const S = await import('/js/story.js'); const ui = window.__earl.ui;
    const states = [{}, { followed: true }, { followed: false }, { sold: true }, { margaretGone: true }, { lied: true }, { kadeSent: true }, { fedDave: true }, { deepest: 1234 }];
    const lines = new Map();
    const walk = (beats, where) => { if (!Array.isArray(beats)) return; for (const bt of beats) { if (!Array.isArray(bt)) continue; const [who, t] = bt; if (who === 'y' || who === 'y!' || typeof t !== 'string') continue; if (!lines.has(t)) lines.set(t, where); } };
    for (const st of S.STORY || []) for (const part of ['intro', 'outro']) { const v = st[part]; if (typeof v === 'function') { for (const s of states) { try { walk(v({ taken: {}, ...s }), st.id + '.' + part); } catch (e) { /* a branch needs more state */ } } } else walk(v, st.id + '.' + part); }
    for (const [n, v] of Object.entries(S.SCENES || {})) walk(typeof v === 'function' ? v({}) : v, 'scene.' + n);
    // measure each on the plate itself
    const out = [];
    for (const [t, where] of lines) {
      ui.storyTalk({ who: 'Margaret', portrait: 'assets/people/margaret.png', lines: [t.replace(/\[name\]/g, 'Earl').replace(/\{(\w+)\}/g, 'he')], choice: [['Go on', () => {}]] });
      if (ui.stSay) ui.stSay.all(); await new Promise((r) => setTimeout(r, 30));
      const el = document.querySelector('#storytalk .tk-line'), lh = parseFloat(getComputedStyle(el).lineHeight) || 20;
      out.push([where, Math.round(el.scrollHeight / lh), t]);
    }
    document.getElementById('storytalk').hidden = true;
    return out;
  });
  const bad = res.filter((r) => r[1] > 2);
  console.log(`${res.length} lines measured at ${W}x${H}; over two rows: ${bad.length}`);
  for (const r of bad) console.log(`  ${r[0]} (${r[1]} rows): ${r[2]}`);
  console.log('errors:', JSON.stringify(errs)); await b.close();
})();
