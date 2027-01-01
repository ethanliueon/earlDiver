// (8.4.0, owner) The Squid Gun 2000: Dave's band gun, an exotic thing that takes the net's place in his hand. The big
// button aims it at the nearest squid, it shakes a moment as the rubbers load, and throws its steel shaft on a line.
// The shaft sticks; the squid inks, lets go of whatever it holds and runs with it; the line pays out, the shaft tears
// free and is wound back. Three seconds between shots. It harms nothing but squid: fired at open water it flies out,
// stops and comes back. The story's fights lend it and he keeps it afterwards (origins.js).
//
// Painted from the owner's photograph of a wooden-stock band gun (images/35: a long teak barrel, black pistol grip and
// trigger guard two thirds back, black butt cap, the rubbers bound on at the muzzle with pale wishbones, a steel shaft
// with one folding barb, the shooting line run back under the barrel).
import { TAU, clamp } from './util.js';
import { inkBurst, HUMBOLDT, GIANT, COLOSSAL } from './squids.js';

export const GUN = { reach: 18, cool: 3, aim: 0.3, speed: 34, hold: 1.25 };
const SQUID_IDS = new Set([HUMBOLDT, GIANT, COLOSSAL]);
export const isSquid = (c) => !!c && !c.dead && (!!c.squid || (c.sp && (SQUID_IDS.has(c.sp.id) || /squid/i.test(c.sp.name || ''))));

// ---- the painting. Origin at the grip's top (where the hand closes), +x toward the muzzle, y down. L = the gun's whole
// length without its shaft. o.shaft: 0 gone (fired), 1 loaded; o.pull: the rubbers' stretch 0..1 (1 loaded).
export function paintSquidGun(c, L, o = {}) {
  const shaft = o.shaft ?? 1,
    pull = o.pull ?? 1,
    back = -L * 0.34,
    front = L * 0.66,
    hw = L * 0.03; // the barrel's half-width
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  // the shooting line: off the shaft's tail, forward under the barrel to the muzzle's ring, back to the release by the guard
  if (shaft) {
    c.strokeStyle = '#141412';
    c.lineWidth = Math.max(0.5, L * 0.006);
    c.beginPath();
    c.moveTo(L * 0.02, hw * 1.5);
    c.quadraticCurveTo(L * 0.3, hw * 2.6, front - L * 0.02, hw * 1.5);
    c.stroke();
    c.beginPath();
    c.moveTo(front - L * 0.02, hw * 1.5);
    c.quadraticCurveTo(L * 0.34, hw * 3.3, L * 0.06, hw * 2.0);
    c.stroke();
  }
  // the barrel: one length of teak, round-edged, darker under, a lit top edge, its grain running the length
  const wood = (x0, x1) => {
    const g = c.createLinearGradient(0, -hw, 0, hw);
    g.addColorStop(0, '#9a7a52');
    g.addColorStop(0.22, '#775a38');
    g.addColorStop(0.7, '#553c22');
    g.addColorStop(1, '#2c1c0e');
    /* oiled teak gone dull: brown, never orange */ c.fillStyle = g;
    c.beginPath();
    c.moveTo(x0, -hw);
    c.lineTo(x1, -hw);
    c.lineTo(x1, hw);
    c.lineTo(x0, hw);
    c.closePath();
    c.fill();
    c.save();
    c.clip();
    const n = Math.max(5, Math.round((x1 - x0) / (L * 0.02)));
    for (let i = 0; i < n; i++) {
      const k = (Math.sin(i * 12.9898) * 43758.5453) % 1,
        kk = Math.abs(k),
        sx = x0 + (x1 - x0) * ((i + kk) / n),
        sy = -hw + hw * 2 * Math.abs((Math.sin(i * 7.31) * 9973) % 1),
        len = L * (0.03 + 0.07 * kk);
      c.strokeStyle = i % 3 ? 'rgba(46,24,8,0.3)' : 'rgba(214,170,110,0.2)';
      c.lineWidth = Math.max(0.4, hw * 0.1);
      c.beginPath();
      c.moveTo(sx, sy);
      c.quadraticCurveTo(sx + len * 0.5, sy + hw * 0.12 * (kk - 0.5), sx + len, sy);
      c.stroke();
    }
    c.restore();
    c.strokeStyle = 'rgba(226,204,160,0.32)';
    c.lineWidth = Math.max(0.4, hw * 0.14);
    c.beginPath();
    c.moveTo(x0, -hw * 0.82);
    c.lineTo(x1, -hw * 0.82);
    c.stroke();
  };
  wood(back + L * 0.05, -L * 0.07);
  wood(L * 0.09, front - L * 0.035);
  // the butt cap and the muzzle: black rubber and moulded nylon
  const black = (x0, x1, h0, h1) => {
    const g = c.createLinearGradient(0, -hw * h0, 0, hw * h0);
    g.addColorStop(0, '#3a3a38');
    g.addColorStop(0.3, '#1c1c1b');
    g.addColorStop(1, '#070707');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x0, -hw * h0);
    c.lineTo(x1, -hw * h1);
    c.lineTo(x1, hw * h1);
    c.lineTo(x0, hw * h0);
    c.closePath();
    c.fill();
  };
  black(back, back + L * 0.055, 1.5, 1.1);
  black(front - L * 0.04, front, 1.15, 0.95);
  // the handle block: the receiver over the barrel, the pistol grip raked back under it, the guard's loop in front
  {
    c.fillStyle = '#121211';
    c.beginPath();
    c.moveTo(-L * 0.08, -hw * 1.25);
    c.lineTo(L * 0.1, -hw * 1.25);
    c.lineTo(L * 0.115, hw * 1.2);
    c.lineTo(-L * 0.075, hw * 1.2);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(214,214,204,0.16)';
    c.fillRect(-L * 0.08, -hw * 1.25, L * 0.18, hw * 0.3);
    const gg = c.createLinearGradient(-L * 0.07, 0, L * 0.02, 0);
    gg.addColorStop(0, '#080808');
    gg.addColorStop(0.5, '#222221');
    gg.addColorStop(1, '#0c0c0c');
    c.fillStyle = gg;
    c.beginPath();
    c.moveTo(-L * 0.045, hw * 1.1);
    c.lineTo(L * 0.012, hw * 1.1);
    c.lineTo(-L * 0.018, L * 0.135);
    c.quadraticCurveTo(-L * 0.05, L * 0.15, -L * 0.082, L * 0.132);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.5)';
    c.lineWidth = Math.max(0.4, L * 0.004);
    for (let i = 1; i < 5; i++) {
      const k = i / 5;
      c.beginPath();
      c.moveTo(-L * 0.04 - L * 0.034 * k, hw * 1.1 + (L * 0.135 - hw * 1.1) * k);
      c.lineTo(L * 0.008 - L * 0.024 * k, hw * 1.1 + (L * 0.135 - hw * 1.1) * k * 0.98);
      c.stroke();
    } /* the grip's ribs */
    c.strokeStyle = '#141413';
    c.lineWidth = Math.max(0.8, L * 0.012);
    c.beginPath();
    c.moveTo(L * 0.1, hw * 1.2);
    c.quadraticCurveTo(L * 0.105, L * 0.085, L * 0.03, L * 0.08);
    c.lineTo(L * 0.004, L * 0.06);
    c.stroke(); /* the guard */
    c.strokeStyle = '#2c2c2a';
    c.lineWidth = Math.max(0.7, L * 0.008);
    c.beginPath();
    c.moveTo(L * 0.04, hw * 1.2);
    c.quadraticCurveTo(L * 0.05, L * 0.045, L * 0.034, L * 0.058);
    c.stroke(); /* the trigger */
    c.fillStyle = '#8a2a1e';
    c.beginPath();
    c.arc(L * 0.055, 0, Math.max(0.6, L * 0.007), 0, TAU);
    c.fill(); /* the safety's dot */
  }
  // the rubbers: bound on at the muzzle, run back along the barrel's sides to their wishbones on the shaft's notches
  // (loaded), or hanging slack off the muzzle (fired)
  {
    const x0 = front - L * 0.03,
      x1 = shaft ? front - L * (0.1 + 0.36 * pull) : front - L * 0.14;
    for (const s of [-1, 1, 0]) {
      const y0 = s * hw * 1.25,
        dn = shaft ? 0 : L * 0.05 + s * L * 0.012;
      c.strokeStyle = '#0b0b0a';
      c.lineWidth = Math.max(0.9, hw * (shaft ? 0.62 : 0.8));
      c.beginPath();
      c.moveTo(x0, y0 * 0.8);
      c.quadraticCurveTo((x0 + x1) / 2, y0 * 1.1 + dn * 0.6, x1, shaft ? -hw * 1.3 + (s + 1) * hw * 0.2 : y0 + dn);
      c.stroke();
      c.strokeStyle = 'rgba(96,96,90,0.4)';
      c.lineWidth = Math.max(0.4, hw * 0.14);
      c.stroke();
      c.fillStyle = '#cfc39a';
      c.save();
      c.translate(x1, shaft ? -hw * 1.3 + (s + 1) * hw * 0.2 : y0 + dn);
      c.rotate(shaft ? Math.PI : 2.2 + s * 0.2);
      c.beginPath();
      c.moveTo(0, -hw * 0.36);
      c.lineTo(L * 0.035, 0);
      c.lineTo(0, hw * 0.36);
      c.closePath();
      c.fill();
      c.restore();
    } /* the pale wishbone ends */
    c.fillStyle = '#060606';
    c.fillRect(x0 - L * 0.012, -hw * 1.5, L * 0.03, hw * 3);
    c.fillStyle = 'rgba(120,120,112,0.3)';
    c.fillRect(x0 - L * 0.012, -hw * 1.5, L * 0.03, hw * 0.5); /* the binding */
  }
  if (shaft) paintShaft(c, L, -L * 0.05, -hw * 1.45);
  c.restore();
}
// the shaft alone: a steel rod with its tail notches, one barb folded back behind the point. Origin at its tail, +x to its point
export function paintShaft(c, L, x = 0, y = 0) {
  const S = L * 1.02,
    w = Math.max(0.7, L * 0.011);
  c.save();
  c.translate(x, y);
  c.lineCap = 'round';
  c.strokeStyle = '#1e2122';
  c.lineWidth = w * 1.5;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(S, 0);
  c.stroke();
  c.strokeStyle = '#a9b0ae';
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(S, 0);
  c.stroke();
  c.strokeStyle = 'rgba(244,248,244,0.7)';
  c.lineWidth = w * 0.3;
  c.beginPath();
  c.moveTo(L * 0.02, -w * 0.25);
  c.lineTo(S - L * 0.03, -w * 0.25);
  c.stroke();
  c.fillStyle = '#c4cbc8';
  c.beginPath();
  c.moveTo(S + L * 0.045, 0);
  c.lineTo(S - L * 0.005, -w * 1.1);
  c.lineTo(S - L * 0.005, w * 1.1);
  c.closePath();
  c.fill(); /* the point */
  c.strokeStyle = '#8f9694';
  c.lineWidth = w * 0.8;
  c.beginPath();
  c.moveTo(S - L * 0.02, w * 0.3);
  c.lineTo(S - L * 0.085, w * 2.6);
  c.stroke(); /* the barb */
  c.fillStyle = '#1a1c1c';
  for (const k of [0.03, 0.06]) c.fillRect(L * k, -w * 0.9, w * 0.6, w * 0.8); /* the notches the wishbones hook */
  c.restore();
}

// ---- its picture as a thing owned (the bag, the shop's cards, the big button's face): laid on the slant, muzzle up
export function drawSquidGun3(ctx, w, h, def) {
  const coin = !!(def && def.coin),
    L = Math.min(w, h) * (coin ? 0.72 : 0.84),
    a = coin ? -0.7 : -0.92;
  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.rotate(a);
  ctx.translate(-L * 0.33, L * 0.02);
  ctx.save();
  ctx.translate(L * 0.02, L * 0.05);
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(L * 0.3, 0, L * 0.62, L * 0.045, 0, 0, TAU);
  ctx.fill();
  ctx.restore(); /* it lies on something: a soft shade under it */
  paintSquidGun(ctx, L, { shaft: 1, pull: 1 });
  ctx.restore();
  return true;
}

// ---- in the water
const nearestSquid = (g, e) => {
  let best = null,
    bd = GUN.reach;
  for (const c of g.fauna.list)
    if (isSquid(c) && !(c.squid && c.squid.s === 'leave')) {
      const d = Math.hypot(c.x - e.x, c.y - e.y) - (c.len || 1) * 0.3;
      if (d < bd) {
        bd = d;
        best = c;
      }
    }
  return best;
};
// the button (or a tap on a squid): says why not, or nothing when it fires
export function gunFire(g, c) {
  const e = g.earl,
    G = g.gun || (g.gun = { cool: 0, shot: null });
  if (G.shot || G.cool > 0) return 'wait';
  const t = isSquid(c) && Math.hypot(c.x - e.x, c.y - e.y) < GUN.reach + 4 ? c : nearestSquid(g, e),
    ang = t ? Math.atan2(t.y - e.y, t.x - e.x) : (e.facing > 0 ? 0 : Math.PI) + (e.angle || 0) * (e.facing || 1);
  if (t) e.facing = t.x >= e.x ? 1 : -1;
  G.shot = { ph: 'aim', t: 0, ang, c: t, x: e.x, y: e.y, out: 0 };
  G.cool = GUN.cool + GUN.aim;
  return null;
}
const muzzle = (e, ang) => ({ x: e.x + Math.cos(ang) * 1.2, y: e.y + Math.sin(ang) * 1.2 - 0.05 });
// each frame. Returns what happened, for the sound and the story: 'launch', 'hit', 'miss', 'back'
export function gunStep(g, dt) {
  const G = g.gun;
  if (!G) return null;
  const e = g.earl;
  G.cool = Math.max(0, G.cool - dt);
  const s = G.shot;
  if (!s) return null;
  s.t += dt;
  let ev = null;
  if (s.c && (s.c.dead || !g.fauna.list.includes(s.c))) {
    if (s.ph === 'stuck') {
      s.ph = 'reel';
      s.t = 0;
    }
    s.c = null;
  }
  if (s.ph === 'aim') {
    if (s.c) s.ang = Math.atan2(s.c.y - e.y, s.c.x - e.x);
    if (s.t >= GUN.aim) {
      const m = muzzle(e, s.ang);
      s.ph = 'fly';
      s.t = 0;
      s.x = m.x;
      s.y = m.y;
      ev = 'launch';
      e.vx -= Math.cos(s.ang) * 0.9;
      e.vy -= Math.sin(s.ang) * 0.9; /* its kick */
    }
  } else if (s.ph === 'fly') {
    if (s.c) s.ang = Math.atan2(s.c.y - s.y, s.c.x - s.x); /* it does not miss what it was aimed at: the fight is not a test of luck */
    const step = GUN.speed * dt;
    s.x += Math.cos(s.ang) * step;
    s.y += Math.sin(s.ang) * step;
    s.out += step;
    if (s.c && Math.hypot(s.c.x - s.x, s.c.y - s.y) < Math.max(0.6, (s.c.len || 1) * 0.3) + step) {
      ev = 'hit';
      s.ph = 'stuck';
      s.t = 0;
      s.ox = (s.x - s.c.x) * 0.3;
      s.oy = (s.y - s.c.y) * 0.3;
      strike(g, s.c, s.ang);
    } else if (s.out > GUN.reach || s.y > g.world.floorAt(s.x) - 0.1) {
      ev = 'miss';
      s.ph = 'reel';
      s.t = 0;
    }
  } else if (s.ph === 'stuck') {
    s.x = s.c.x + s.ox;
    s.y = s.c.y + s.oy;
    s.ang = Math.atan2(s.y - e.y, s.x - e.x);
    if (s.t > GUN.hold || Math.hypot(s.x - e.x, s.y - e.y) > GUN.reach + 6) {
      s.ph = 'reel';
      s.t = 0;
    }
  } else if (s.ph === 'reel') {
    const m = muzzle(e, s.ang),
      dx = m.x - s.x,
      dy = m.y - s.y,
      d = Math.hypot(dx, dy),
      step = Math.max(14, d * 3.2) * dt;
    if (d <= step + 0.2) {
      G.shot = null;
      ev = 'back';
    } else {
      s.x += (dx / d) * step;
      s.y += (dy / d) * step;
      s.ang = Math.atan2(-dy, -dx);
    }
  }
  return ev;
}
// what the shaft does to a squid: it inks and bleeds, drops what it holds, and is gone into the dark with the shaft in it.
// The story's great one (c.big) takes three before it goes.
function strike(g, c, ang) {
  inkBurst(g, c.x, c.y, c.len || 1, ang + Math.PI);
  (g.bloods || (g.bloods = [])).push({ x: c.x, y: c.y, t: 0 });
  if (c.sqFx) c.sqFx.flash = 1;
  c.gunHit = (c.gunHit || 0) + 1;
  c.hitT = g.time;
  if (g.squidGrab && g.squidGrab.c === c) g.squidGrab = null;
  if (c.big && --c.big > 0) {
    if (c.squid) {
      c.squid.s = 'approach';
      c.squid.t = 0;
      c.squid.r = 16;
    }
    c.ctrl = { x: c.x + Math.cos(ang) * 14, y: c.y + Math.sin(ang) * 8, speed: 9 };
    return;
  }
  if (c.big != null) g.gunBigDown = true;
  if (c.squid) {
    c.squid.s = 'leave';
    c.squid.t = 0;
  } else {
    c.flee = 4;
    c.ctrl = { x: c.x + Math.cos(ang) * 30, y: c.y + Math.sin(ang) * 18, speed: 9 };
  }
  c.story = false;
  c.speared = true;
}
// the shaft and its line in the water. X, Y: world to screen; m: pixels a metre
export function drawGunShot(g, ctx, X, Y, m, t) {
  const G = g.gun,
    s = G && G.shot;
  if (!s || s.ph === 'aim') return;
  const e = g.earl,
    mz = muzzle(e, s.ph === 'fly' ? s.ang : Math.atan2(s.y - e.y, s.x - e.x)),
    L = 1.05 * m;
  ctx.save();
  ctx.lineCap = 'round';
  // the line: taut in flight and while the squid runs with it, slack and snaking as it is wound in
  {
    const dx = s.x - mz.x,
      dy = s.y - mz.y,
      d = Math.hypot(dx, dy) || 1,
      nx = -dy / d,
      ny = dx / d,
      slack = s.ph === 'reel' ? 0.5 : s.ph === 'stuck' ? 0.08 + 0.06 * Math.sin(t * 22) : 0.04;
    ctx.strokeStyle = 'rgba(206,204,190,0.75)';
    ctx.lineWidth = Math.max(0.8, 0.012 * m);
    ctx.beginPath();
    ctx.moveTo(X(mz.x), Y(mz.y));
    for (let i = 1; i <= 12; i++) {
      const k = i / 12,
        wv = Math.sin(k * Math.PI) * slack * (0.5 + 0.5 * Math.sin(k * 9 + t * 7)) + Math.sin(k * Math.PI) * slack * 0.6;
      ctx.lineTo(X(mz.x + dx * k + nx * wv), Y(mz.y + dy * k + ny * wv + Math.sin(k * Math.PI) * slack * 0.5));
    }
    ctx.stroke();
  }
  ctx.translate(X(s.x), Y(s.y));
  ctx.rotate(s.ph === 'reel' ? s.ang + Math.PI : s.ang);
  if (s.ph === 'stuck') ctx.rotate(Math.sin(t * 26) * 0.07);
  ctx.translate(-L * (s.ph === 'stuck' ? 0.78 : 1.0), 0);
  paintShaft(ctx, L / 1.02);
  ctx.restore();
}
export const gunReady = (g) => {
  const G = g.gun;
  return !G ? 1 : clamp(1 - G.cool / (GUN.cool + GUN.aim), 0, 1);
};
