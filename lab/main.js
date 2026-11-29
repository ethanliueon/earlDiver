// (lab) The phone test page: the three new animals in one lit scene, the same three as the game draws them now, and a
// speed test of the game's drawing against the new renderer. Nothing here is part of the game.
import { makeGL, M4, pose } from './gl.js';
import { buildShark, drawShark, buildSquid, drawSquid, buildDiver, drawDiver, buildAngelfish, drawAngelfish, drawAngelPecs } from './animals.js';
import { SPECIES } from '../js/species.js';
import { drawSpecies, speciesBox } from '../js/creatures_draw.js';
import { drawEarl } from '../js/earl_draw.js';

const $ = (id) => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (cur, to, dt, tau) => cur + (to - cur) * (1 - Math.exp(-dt / tau));
const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const DPR = Math.min(window.devicePixelRatio || 1, 2);
const fit = (cv, aspect, dpr = DPR) => { const w = cv.clientWidth || 600; cv.width = Math.round(w * dpr); cv.height = Math.round(w / aspect * dpr); cv.style.height = Math.round(w / aspect) + 'px'; };

// ---- the water's light at three depths ----
const LIGHTS = {
  shallow: { top: [0.62, 0.80, 0.86], low: [0.10, 0.22, 0.30], water: [0.07, 0.30, 0.44], fog: 0.045, caus: 1, lamp: [0.35, 0.33, 0.28] },
  twilight: { top: [0.13, 0.25, 0.37], low: [0.02, 0.045, 0.08], water: [0.016, 0.055, 0.105], fog: 0.06, caus: 0, lamp: [1.9, 1.75, 1.4] },
  deep: { top: [0.006, 0.009, 0.016], low: [0, 0, 0], water: [0.0, 0.004, 0.009], fog: 0.11, caus: 0, lamp: [2.6, 2.4, 1.95] },
};
let light = 'twilight';

// ================================================================= the scene
const scv = $('scene'); fit(scv, 1.9);
let R = null; try { R = makeGL(scv); } catch (e) { $('glinfo').textContent = 'WebGL failed: ' + e.message; }
let shark, squid, diver, angel;
if (R) { shark = buildShark(R); squid = buildSquid(R); diver = buildDiver(R, drawEarl); angel = buildAngelfish(R);
  const gl = R.gl, dbg = gl.getExtension('WEBGL_debug_renderer_info'); $('glinfo').textContent = 'Graphics: ' + (dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); }
else if (!$('glinfo').textContent) { $('glinfo').textContent = 'This browser has no WebGL.'; $('glinfo').classList.add('warn'); }

const CAM = [0, 0, 6.2], FOV = 0.52;
const lamp = { x: 0.4, y: 0.2, z: 2.0, held: false };
const toWorld = (ev) => { const r = scv.getBoundingClientRect(), nx = (ev.clientX - r.left) / r.width * 2 - 1, ny = 1 - (ev.clientY - r.top) / r.height * 2, hh = Math.tan(FOV / 2) * (CAM[2] - 1.6), hw = hh * scv.width / scv.height; return [nx * hw, ny * hh]; };
scv.addEventListener('pointerdown', (e) => { lamp.held = true; [lamp.x, lamp.y] = toWorld(e); scv.setPointerCapture(e.pointerId); });
scv.addEventListener('pointermove', (e) => { if (lamp.held) [lamp.x, lamp.y] = toWorld(e); });
scv.addEventListener('pointerup', () => { lamp.held = false; });

// the squid's hunt: it cruises mantle first, turns and comes in arms first, strikes with its two tentacles, closes its
// arms round him, hangs on and drags, lets go and jets away. One number (its place in the hunt) drives it all.
const SQ = { t: 0, x: -2.2, y: 0.9, z: -0.8, yaw: 0, pitch: 0, spread: 0.06, tip: 0.05, curl: 0, tent: 0.62, flash: 0.1, pulse: 0, jet: 0, T0: 6 };
const DV = { x: 1.45, y: -0.12, z: 0.35, dx: 0, dy: 0 };
$('strike').addEventListener('click', () => { SQ.t = SQ.T0; });
function squidStep(dt, time) {
  SQ.t += dt; const t = SQ.t, ML = 0.82;
  const tx = DV.x + DV.dx - 0.30, ty = DV.y + DV.dy - 0.03, tz = DV.z; // his chest
  const AX = -0.74, AY = -0.66, AZ = 0.13, at = (d) => [tx + AX * d * ML, ty + AY * d * ML, tz + AZ * d * ML]; // it comes up at him from below and ahead, as they take prey
  let want, sp = 0.06, tip = 0.05, curl = 0, tent = 0.62, flash = 0.12, pulseA = 0.05, pulseF = 1.2, aim = false, hold = false;
  if (t < SQ.T0) { // cruise: an easy arc at the back of the water, mantle first, arms trailing together
    const a = t * 0.42; want = [-1.9 + 1.4 * Math.sin(a), 0.75 + 0.25 * Math.sin(a * 1.7), -1.2 + 0.5 * Math.cos(a)]; pulseA = 0.07; }
  else if (t < SQ.T0 + 3.2) { // approach: arms first, slowly, its skin beginning to flash
    const k = sst(0, 3.2, t - SQ.T0); aim = true; want = at(2.1 - 0.9 * k); sp = 0.05; tip = 0.10 * k; flash = 0.25 + 0.75 * k * (0.5 + 0.5 * Math.sin(time * 19)); pulseF = 2; }
  else if (t < SQ.T0 + 3.42) { // strike: the tentacles shoot out (faster than the eye), the arms fly open
    const k = (t - SQ.T0 - 3.2) / 0.22; aim = true; want = at(1.2 - 0.3 * k); tent = 0.62 + 0.75 * Math.min(1, k * 1.6); sp = 0.55 * k; tip = 0.5 * k; flash = 1; }
  else if (t < SQ.T0 + 3.9) { // the tentacles draw him in; the arms close
    const k = sst(0, 0.48, t - SQ.T0 - 3.42); aim = true; want = at(0.9 - 0.5 * k); tent = 1.37 - 0.85 * k; sp = 0.55 + 0.25 * k; tip = 0.5 - 0.2 * k; curl = -2.4 * k; flash = 1; }
  else if (t < SQ.T0 + 7.2) { // held: it hangs on, pulls back and down in jets, flashing red and white
    aim = true; hold = true; want = at(0.4); tent = 0.5; sp = 0.8; tip = 0.3; curl = -2.5 + 0.12 * Math.sin(time * 5); flash = 0.5 + 0.5 * Math.sin(time * 15); pulseA = 0.16; pulseF = 3.2; }
  else if (t < SQ.T0 + 9.6) { // lets go and jets off, mantle first, paling
    const k = sst(0, 0.5, t - SQ.T0 - 7.2); want = [SQ.x - 2.2 * dt * 3, SQ.y + 0.5 * dt * 3, SQ.z - 0.9 * dt * 3]; sp = 0.8 - 0.74 * k; tip = 0.3 - 0.25 * k; curl = -2.5 * (1 - k); flash = 0.35 * (1 - k); pulseA = 0.2; pulseF = 2.6; SQ.jetting = true; }
  else { SQ.t = 0; SQ.jetting = false; want = [SQ.x, SQ.y, SQ.z]; }
  const px = SQ.x, pz = SQ.z, py = SQ.y, tau = aim ? (t > SQ.T0 + 3.2 && !hold ? 0.07 : 0.5) : 0.9;
  SQ.x = ease(SQ.x, want[0], dt, tau); SQ.y = ease(SQ.y, want[1], dt, tau); SQ.z = ease(SQ.z, want[2], dt, tau);
  // where it points: its arms at him while it hunts; otherwise its mantle leads, so its arms point back along its way
  let ax, ay, az; if (aim) { ax = tx - SQ.x; ay = ty - SQ.y; az = tz - SQ.z; } else { ax = -(SQ.x - px); ay = -(SQ.y - py); az = -(SQ.z - pz); if (Math.hypot(ax, az) < 1e-5) { ax = Math.cos(SQ.yaw); az = -Math.sin(SQ.yaw); ay = 0; } }
  const wy = Math.atan2(-az, ax), wp = Math.atan2(ay, Math.hypot(ax, az)), dy = Math.atan2(Math.sin(wy - SQ.yaw), Math.cos(wy - SQ.yaw));
  SQ.yaw += dy * (1 - Math.exp(-dt / (aim ? 0.25 : 0.7))); SQ.pitch = ease(SQ.pitch, clamp(wp, -0.7, 0.7), dt, 0.4);
  SQ.spread = ease(SQ.spread, sp, dt, 0.06); SQ.tip = ease(SQ.tip, tip, dt, 0.06); SQ.curl = ease(SQ.curl, curl, dt, 0.09); SQ.tent = ease(SQ.tent, tent, dt, 0.035); SQ.flash = ease(SQ.flash, flash, dt, 0.05);
  SQ.pulse = pulseA * (0.5 + 0.5 * Math.sin(time * pulseF * Math.PI * 2));
  // he is shaken and dragged while it holds him
  DV.dx = ease(DV.dx, hold ? -0.20 + 0.025 * Math.sin(time * 9) : 0, dt, 0.6); DV.dy = ease(DV.dy, hold ? -0.34 + 0.025 * Math.sin(time * 11) : 0, dt, 0.8);
  return ML;
}

const SH = { a: 0.4, phase: 0, yaw: 0, bend: 0 }, AN = { phase: 0, yaw: 0, x: -1.5, y: -0.6, z: 0.9, bend: 0, tgt: 0, hold: 0, dir: 1 };
let last = performance.now(), benchOn = false;
function sceneFrame(now) {
  requestAnimationFrame(sceneFrame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!R || benchOn) return;
  const r = scv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; // out of sight: no work
  const gl = R.gl, time = now / 1000, Lg = LIGHTS[light];
  gl.viewport(0, 0, scv.width, scv.height); gl.clearColor(Lg.water[0], Lg.water[1], Lg.water[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
  const VP = M4.mul(M4.persp(FOV, scv.width / scv.height, 0.5, 40), M4.trans(-CAM[0], -CAM[1], -CAM[2]));
  if (!lamp.held) { lamp.x = ease(lamp.x, 1.9 * Math.sin(time * 0.21), dt, 1.5); lamp.y = ease(lamp.y, 0.05 + 0.55 * Math.sin(time * 0.33), dt, 1.5); }
  R.set({ uVP: VP, uCam: CAM, uLamp: [lamp.x, lamp.y, lamp.z], uLampCol: Lg.lamp, uAmbTop: Lg.top, uAmbLow: Lg.low, uWater: Lg.water, uFog: Lg.fog, uCaus: Lg.caus, uTime: time });
  // the shark: a wide slow circuit that brings it past every angle; it leans its body into the turn
  { const sp = 0.30, rx = 2.5, rz = 1.25; SH.a += dt * sp; if (window.__lab.dbg.sharkA != null) SH.a = window.__lab.dbg.sharkA; const a = SH.a, x = rx * Math.cos(a), z = -0.9 + rz * Math.sin(a), y = 0.55 + 0.2 * Math.sin(a * 0.5);
    const vx = -rx * Math.sin(a), vz = rz * Math.cos(a), yaw = Math.atan2(-vz, vx), dyaw = Math.atan2(Math.sin(yaw - SH.yaw), Math.cos(yaw - SH.yaw)); SH.yaw = yaw;
    SH.bend = ease(SH.bend, clamp(dyaw / Math.max(dt, 1e-3) * 0.16, -0.35, 0.35), dt, 0.3); SH.phase += dt * Math.PI * 2 * 0.95;
    drawShark(R, shark, pose(x, y, z, yaw, 0.06 * Math.cos(a * 0.5), -SH.bend * 0.5, 1.9), { phase: SH.phase, bend: SH.bend }); }
  // the squid and the diver it takes
  { const ML = squidStep(dt, time);
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); drawDiver(R, diver, pose(DV.x + DV.dx, DV.y + DV.dy + 0.02 * Math.sin(time * 1.3), DV.z, (window.__lab.dbg.dvYaw ?? 0), -0.06 + DV.dy * 0.5, 0, 2.4), time * 4); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    drawSquid(R, squid, pose(SQ.x, SQ.y, SQ.z, SQ.yaw, SQ.pitch, 0, ML), { spread: SQ.spread, tipSpread: SQ.tip, curl: SQ.curl, tentLen: SQ.tent, t: time, flash: SQ.flash, pulse: SQ.pulse }); }
  // the angelfish: it hovers, rowing; now and then turns (its body curling into the turn) and moves off the other way
  { AN.hold -= dt; if (AN.hold <= 0) { AN.dir = -AN.dir; AN.hold = 4 + Math.random() * 3; }
    const wyaw = AN.dir > 0 ? 0.25 * Math.sin(time * 0.3) : Math.PI + 0.25 * Math.sin(time * 0.3), dy = Math.atan2(Math.sin(wyaw - AN.yaw), Math.cos(wyaw - AN.yaw)), turning = Math.abs(dy) > 0.15;
    AN.yaw += dy * (1 - Math.exp(-dt / 0.45)); if (window.__lab.dbg.anYaw != null) { AN.yaw = window.__lab.dbg.anYaw; AN.x = -1.4; } AN.bend = ease(AN.bend, clamp(dy * 0.9, -0.6, 0.6), dt, 0.15);
    const spd = turning ? 0.05 : 0.22; AN.x += Math.cos(AN.yaw) * spd * dt; AN.z += -Math.sin(AN.yaw) * spd * dt; AN.x = clamp(AN.x, -2.3, -0.6); AN.y = -0.62 + 0.07 * Math.sin(time * 0.7);
    AN.phase += dt * Math.PI * 2 * (turning ? 2.4 : 1.3);
    const m = pose(AN.x, AN.y, AN.z, AN.yaw, 0.05 * Math.sin(time * 0.9), 0, 0.82);
    AN.detail = clamp((0.82 * scv.height / (2 * Math.tan(FOV / 2) * (CAM[2] - AN.z)) - 70) / 260, 0, 1); /* its length on screen in pixels: fine relief only when it is large */ gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); drawAngelfish(R, angel, m, AN); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); drawAngelPecs(R, angel, m, AN); gl.depthMask(true); gl.disable(gl.BLEND); }
}
requestAnimationFrame(sceneFrame);
for (const b of document.querySelectorAll('#lights button[data-l]')) b.addEventListener('click', () => { light = b.dataset.l; for (const o of document.querySelectorAll('#lights button[data-l]')) o.classList.toggle('on', o === b); });

// ================================================================= the same three, as the game draws them now
const byName = (n) => SPECIES.find((s) => s.name === n), NOW = [byName('Emperor Angelfish'), byName('Grey Reef Shark'), byName('Humboldt Squid')];
const ncv = $('now'); fit(ncv, 3.2); const nctx = ncv.getContext('2d');
function nowFrame(now) {
  requestAnimationFrame(nowFrame); if (benchOn) return; const r = ncv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  const W = ncv.width, H = ncv.height, t = now / 1000; nctx.fillStyle = '#04101c'; nctx.fillRect(0, 0, W, H);
  NOW.forEach((sp, i) => { if (!sp) return; const B = speciesBox(sp), cw = W / 3, L = Math.min((cw - 30 * DPR) / B.w, (H - 30 * DPR) / B.h);
    nctx.save(); nctx.translate(cw * (i + 0.5) - (B.x0 + B.w / 2) * L, H / 2 - (B.y0 + B.h / 2) * L); try { drawSpecies(nctx, sp, L, t * 3, 1, 0); } catch (e) { /* a drawing that needs the game's state */ } nctx.restore(); });
}
requestAnimationFrame(nowFrame);

// ================================================================= the speed test
const b2 = $('bench2d'), bg = $('benchgl'); fit(b2, 1.9, 1); fit(bg, 1.9, 1); const bctx = b2.getContext('2d');
let BR = null, bAngel = null; try { BR = makeGL(bg); if (BR) bAngel = buildAngelfish(BR, true); } catch (e) { BR = null; }
const REEF = SPECIES.filter((s) => s.v && s.v.s === 'fish' && s.id < 300 && s.v.hab === 'reef').slice(0, 14);
let mode = 'off', count = 150, fish = [], strips = null, stats = { n: 0, t0: 0, worst: 0, work: 0, logged: false };
const mkFish = () => { fish = []; for (let i = 0; i < count; i++) fish.push({ x: Math.random(), y: 0.08 + Math.random() * 0.84, z: Math.random(), v: (0.03 + Math.random() * 0.05) * (Math.random() < 0.5 ? -1 : 1), sp: i % REEF.length, ph: Math.random() * 6, turn: 0 }); };
const FL = 34; // a fish's length on screen in the test, CSS pixels (the game's reef fish are 10 to 40)
function mkStrips() { strips = REEF.map((sp) => { const B = speciesBox(sp), w = Math.ceil(B.w * FL + 8), h = Math.ceil(B.h * FL + 8), c = document.createElement('canvas'); c.width = w * 16; c.height = h; const x = c.getContext('2d');
  for (let f = 0; f < 16; f++) { x.save(); x.translate(f * w + w / 2 - (B.x0 + B.w / 2) * FL, h / 2 - (B.y0 + B.h / 2) * FL); drawSpecies(x, sp, FL, f / 16 * (Math.PI * 2 / 3), 1, 0); x.restore(); } return { c, w, h }; }); }
function benchFrame(now) {
  requestAnimationFrame(benchFrame); if (mode === 'off') return;
  const t = now / 1000, dt = stats.last ? Math.min(0.1, (now - stats.last) / 1000) : 0.016; if (stats.last) { const ft = now - stats.last; if (stats.n > 20 && ft > stats.worst) stats.worst = ft; } stats.last = now;
  const w0 = performance.now();
  for (const f of fish) { f.x += f.v * dt; if (f.x < 0.03 || f.x > 0.97) { f.v = -f.v; f.x = clamp(f.x, 0.03, 0.97); f.turn = 1; } f.turn = Math.max(0, f.turn - dt * 2.2); f.ph += dt * 7; }
  if (mode === 'gl' && BR) { const gl = BR.gl, Lg = LIGHTS.twilight; gl.viewport(0, 0, bg.width, bg.height); gl.clearColor(Lg.water[0], Lg.water[1], Lg.water[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND);
    const asp = bg.width / bg.height, VP = M4.mul(M4.persp(FOV, asp, 0.5, 40), M4.trans(0, 0, -6.2)), hh = Math.tan(FOV / 2) * 6.2, hw = hh * asp, size = FL / b2.clientWidth * hw * 2 / 0.9;
    BR.set({ uVP: VP, uCam: [0, 0, 6.2], uLamp: [Math.sin(t * 0.4) * hw * 0.7, 0.3, 2.2], uLampCol: Lg.lamp, uAmbTop: [0.16, 0.28, 0.4], uAmbLow: [0.03, 0.06, 0.1], uWater: Lg.water, uFog: 0.04, uCaus: 0, uTime: t });
    for (const f of fish) { const yaw = (f.v > 0 ? 0 : Math.PI) + (f.v > 0 ? -1 : 1) * f.turn * Math.PI; drawAngelfish(BR, bAngel, pose((f.x * 2 - 1) * hw, (1 - f.y * 2) * hh, (f.z - 0.5) * 1.2, yaw, 0, 0, size), { phase: f.ph, bend: f.turn * 0.5, detail: 0.08 }); } }
  else { const W = b2.width, H = b2.height; bctx.fillStyle = '#04101c'; bctx.fillRect(0, 0, W, H);
    for (const f of fish) { const sp = REEF[f.sp], px = f.x * W, py = f.y * H;
      if (mode === 'live') { bctx.save(); bctx.translate(px, py); bctx.scale(f.v > 0 ? -1 : 1, 1); drawSpecies(bctx, sp, FL, f.ph * 0.4, 1, 0); bctx.restore(); }
      else { const S = strips[f.sp], fr = Math.floor(((f.ph * 0.4) % (Math.PI * 2 / 3)) / (Math.PI * 2 / 3) * 16) % 16; bctx.save(); bctx.translate(px, py); bctx.scale(f.v > 0 ? -1 : 1, 1); bctx.drawImage(S.c, fr * S.w, 0, S.w, S.h, -S.w / 2, -S.h / 2, S.w, S.h); bctx.restore(); } } }
  stats.work += performance.now() - w0; stats.n++;
  if (!stats.t0) stats.t0 = now;
  const el = (now - stats.t0) / 1000;
  if (stats.n % 20 === 0 && el > 0.5) { $('fps').textContent = (stats.n / el).toFixed(0); $('worst').textContent = stats.worst.toFixed(0) + ' ms'; $('work').textContent = (stats.work / stats.n).toFixed(1) + ' ms'; }
  if (el > 10 && !stats.logged) { stats.logged = true; const tr = document.createElement('tr'), nm = { live: 'Game drawing, live', cache: 'Game pictures, cached', gl: 'New, graphics chip' }[mode];
    tr.innerHTML = `<td>${nm}</td><td>${count}</td><td>${(stats.n / el).toFixed(0)}</td><td>${stats.worst.toFixed(0)} ms</td><td>${(stats.work / stats.n).toFixed(1)} ms</td>`; $('log').appendChild(tr); }
}
function setMode(m) { mode = m; benchOn = m !== 'off'; stats = { n: 0, t0: 0, worst: 0, work: 0, logged: false }; mkFish(); if (m === 'cache' && !strips) mkStrips();
  bg.hidden = m !== 'gl'; b2.hidden = m === 'gl'; if (m === 'gl' && !BR) { $('fps').textContent = 'no WebGL'; mode = 'off'; benchOn = false; }
  for (const o of document.querySelectorAll('#modes button')) o.classList.toggle('on', o.dataset.m === m); }
for (const b of document.querySelectorAll('#modes button')) b.addEventListener('click', () => setMode(b.dataset.m));
for (const b of document.querySelectorAll('#counts button')) b.addEventListener('click', () => { count = +b.dataset.n; for (const o of document.querySelectorAll('#counts button')) o.classList.toggle('on', o === b); setMode(mode); });
requestAnimationFrame(benchFrame);
window.__lab = { SQ, SH, AN, CAM, dbg: {}, setMode, setLight: (l) => { light = l; }, lamp };
