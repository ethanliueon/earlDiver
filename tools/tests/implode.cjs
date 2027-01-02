// (10.29.0) A sub's implosion, seen from outside her: he is set beside her in the deep and she is made to fail.
//   VIDEO=1 node tools/tests/pass.cjs 844 390 <out> tools/tests/implode.cjs
module.exports = { steps: [
  ['_place', `X.stage(900, { sub: true, lamp: true }); delete P.lvlWait; if (g.entity) { g.entity.x = -9999; g.entity.marked = false; } const e = g.earl, s = g.sub; e.inSub = false; e.x = s.x + 7; e.y = s.y + 0.5; e.vx = e.vy = 0; e.facing = -1; e.angle = 0; e.air = e.airMax || 999; return [e.inSub, Math.round(s.y)].join();`, 2500],
  ['_go', `g.implodeNow = true; return 1;`, 180],
  ['in1', 'return g.implodeT;', 120],
  ['in2', 'return g.implodeT;', 140],
  ['point', 'return g.implodeT;', 500],
  ['cloud1', 'return g.implodeT;', 1500],
  ['cloud2', 'return g.implodeT;', 2000] ] };
