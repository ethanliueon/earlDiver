// (10.8.0) The frozen mode for the picture tests (loaded only with ?frozen in the address, by index.html's first script).
// The game then runs on a clock, dice and timers that the test holds: nothing moves until window.__step(n) plays n
// frames of a sixtieth of a second each. With a fixed world (main.js) the same scene always makes the same picture,
// so two builds can be compared pixel for pixel (tools/tests/shots.cjs).
(() => {
  let s = 0x9e3779b9;
  Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  window.__reseed = (k) => { s = (0x9e3779b9 ^ Math.imul(k | 0, 0x85ebca6b)) | 0; };
  let now = 1e6, tick = 0; const T0 = 1767268800000, RD = Date; /* 1 January 2026, noon UTC */
  performance.now = () => now + Math.min(15, tick += 0.02); /* a hair forward at every reading, within the frame only: the game has loops that work "until so many milliseconds have gone" (render.js warmSprites), which never ended on a clock that stood still; and a frame's own time must not depend on how often the clock was read, or two runs drift apart by a pixel */
  window.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(T0 + now); } static now() { return T0 + now; } };
  const raf = []; let id = 0; const timers = new Map();
  window.requestAnimationFrame = (f) => { raf.push([++id, f]); return id; };
  window.cancelAnimationFrame = (q) => { const i = raf.findIndex((r) => r[0] === q); if (i >= 0) raf.splice(i, 1); };
  window.setTimeout = (f, ms, ...a) => { timers.set(++id, { at: now + (+ms || 0), f, a }); return id; };
  window.setInterval = (f, ms, ...a) => { timers.set(++id, { at: now + Math.max(1, +ms || 0), f, a, every: Math.max(1, +ms || 0) }); return id; };
  window.clearTimeout = window.clearInterval = (q) => { timers.delete(q); };
  window.__step = (n = 1) => { for (let k = 0; k < n; k++) { now += 1000 / 60; tick = 0;
      for (let guard = 0; guard < 2000; guard++) { let due = null, dk = 0; for (const [tk, t] of timers) if (t.at <= now && (!due || t.at < due.at)) { due = t; dk = tk; } if (!due) break;
        if (due.every) due.at += due.every; else timers.delete(dk); try { typeof due.f === 'function' && due.f(...due.a); } catch (e) { console.error(e); } }
      const q = raf.splice(0); for (const [, f] of q) { try { f(now); } catch (e) { console.error(e); } } } return now; };
  window.__setNow = (v) => { const d = v - now; now = v; for (const t of timers.values()) t.at += d; };
  window.__frozen = true;
})();
