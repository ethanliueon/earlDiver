// (10.22.0) The cast's signs in motion: three skills cast in open water, one after another, for a recorded clip.
//   VIDEO=1 node tools/tests/pass.cjs 844 390 <out> tools/tests/castclip.cjs      then cut the .webm with ffmpeg
const CAST = (id, d) => `X.stage(${d}, { lamp: true }); const e = g.earl; e.vx = e.vy = 0; if (g.entity) { g.entity.x = -9999; g.entity.marked = false; } delete P.lvlWait; const I = await import('./js/items.js'), MS = await import('./js/main_skills.js'); const K = I.kitOf(P); for (const k of I.SLOT_KEYS) K.on[k] = null; const q = I.giveItem(P, '${id}'); I.equipScroll(P, q.u, 1); P.abilReadyAt = 0; P.abilMinAt = 0; if (g.abil) { g.abil.activeT = 0; g.abil.def = null; } MS.useAbility(); return '${id}';`;
module.exports = { steps: [
  ['_settle', `X.stage(300, { lamp: true }); return 1;`, 2500],
  ['_leg', CAST('ab_ironskin_legendary', 300), 3400],
  ['_myth', CAST('ab_flare_mythical', 300), 3600],
  ['_rare', CAST('ab_sprint_rare', 300), 3400],
  ['end', 'return 1;', 300] ] };
