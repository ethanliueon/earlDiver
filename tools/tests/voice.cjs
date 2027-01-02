// (10.28.0) The Voice of the Abyss: the sub set down beside it over the trench's pit; its light and its rays.
// The thing lives in that trench: the test keeps it away, or its dark and its jaws are all the shot shows.
//   node tools/tests/pass.cjs 844 390 <out> tools/tests/voice.cjs        (VIDEO=1 records it)
module.exports = { steps: [
  ['_place', `X.stage(4900, { sub: true, lamp: true }); const V = await import('./js/voice.js'); delete P.lvlWait; const s = g.sub; window.__hold = setInterval(() => { s.x = V.VOICE.x - 11; s.y = V.VOICE.y - 1; s.vx = s.vy = 0; s.hull = 1; if (g.entity) { g.entity.x = -9999; g.entity.y = 100; g.entity.marked = false; g.entity.attn = 0; } }, 8); return [Math.round(V.VOICE.x), Math.round(V.VOICE.y), g.earl.inSub].join();`, 3000],
  ['voice', 'return g.voiceNear;', 6000],
  ['voice2', 'clearInterval(window.__hold); return g.voiceNear;', 200] ] };
