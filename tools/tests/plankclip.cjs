// (10.22.0) The current, the specks and the fins' sparks for a recorded clip: the deep with the lamp on, then the surface at night.
//   VIDEO=1 node tools/tests/pass.cjs 844 390 <out> tools/tests/plankclip.cjs
module.exports = { steps: [
  ['_deep', `X.stage(600, { lamp: true }); const e = g.earl; if (g.entity) { g.entity.x = -9999; g.entity.marked = false; } e.lampOn = true; return 1;`, 6000],
  ['deep', 'return 1;', 200],
  ['_night', `X.stage(8, { lamp: false }); const D = await import('./js/render.js'.replace('js/', 'js/')); let best = g.time, bl = 9; for (let q = 0; q < 4000; q += 5) { const l = D.dayCycle(g.time + q).light; if (l < bl) { bl = l; best = g.time + q; } } g.time = best; window.__nightHold = setInterval(() => { g.earl.vx = 1.8; }, 16); return bl;`, 6500],
  ['night', 'clearInterval(window.__nightHold); return 1;', 200] ] };
