// (7.11.0, owner) The squids that hunt him (docs/PLAN_HEALTH.md, from what real squid do).
//
// Humboldt squid: packs of 4-8 between 200 and 700 m (from 40 m at night, as they rise in the dark), drawn by his lamp. They
// come in from the dark and circle him, their skin flashing red and white; then one strikes as squid take prey: its two
// feeding tentacles shoot out first and their clubs take hold, then it closes its eight arms on him and drags him down.
// While it holds him its suckers' toothed rings cut, and the rest of the pack darts in to bite. The first 15 m of the drag
// cannot be fought; after that the grip weakens the further it takes him, and he tears free when he swims up harder than it
// pulls (every speed counts), or its grip slips. A lamp flash, Siphon, Dash, a Heart, getting into the sub or into cover
// end it. Never more than 130 m of drag, never into the floor.
//
// Giant squid (700-1,000 m) and colossal squid (1,000-2,200 m) keep out of bright light: they come for a diver whose lamp is
// off, slowly, out of the dark, and take him with their two long tentacles from far off (the giant's reach is most of its
// length), then the arms. The giant's grip can be fought sooner; the colossal's swivelling hooks hold far longer. Turning
// the lamp on makes either let go sooner. After a few seconds held, a bite.
import { clamp, dist } from './util.js';
import { X0 as SEA_X0 } from './mapx.js';

export const HUMBOLDT = 148,
  GIANT = 149,
  COLOSSAL = 350;
const KIND = {
  [HUMBOLDT]: { reach: 0, pull: 3.0, free: 15, cut: 25, bite: { hp: 40, bleed: 1 }, grab: 0, maw: null },
  [GIANT]: { reach: 0, pull: 2.2, free: 10, cut: 18, bite: null, grab: 60, maw: { hp: 250, bleed: 1 } },
  [COLOSSAL]: { reach: 0, pull: 2.6, free: 25, cut: 30, bite: null, grab: 80, maw: { hp: 500, bleed: 1 } }
};
// (7.11.1, owner) a giant's tentacles reach most of its length; a Humboldt's are short (a little longer than its arms), shot
// out to about 0.6 of its length, so it darts in close first
const reachOf = (c) => KIND[c.sp.id].reach || c.len * (c.sp.id === HUMBOLDT ? 0.6 : 0.85);

// sends squid to him, by depth, the lamp and the time of day; one squid encounter at a time
export function squidEncounters(g, dt, SP) {
  const e = g.earl;
  if (g.mode !== 'play' || e.inSub || g.aboard || g.ashore || g.frozen) return;
  if (g.fauna.list.some((c) => c.squid && !c.dead)) return;
  const night = g.day.light < 0.3,
    lamp = !!e.lampOn;
  let id = null,
    rate = 0;
  if (e.y > (night ? 40 : 200) && e.y < 700) {
    id = HUMBOLDT;
    rate = lamp ? 1 : 0.12;
  } else if (e.y >= 700 && e.y < 1000) {
    id = GIANT;
    rate = lamp ? 0.04 : 0.55;
  } else if (e.y >= 1000 && e.y < 2200) {
    id = COLOSSAL;
    rate = lamp ? 0.04 : 0.45;
  }
  if (g.concealed || g.protection || g.hunterWard || g.homeSafe || (e.legends && e.legends.has('faithless'))) rate = 0;
  g.squidT = (g.squidT ?? 240) - dt * rate; // (7.13.4, owner) rare: on average one encounter every 5-10 minutes in their water (was every 50-100 s)
  if (g.squidT > 0 || !id) return;
  const rng = g.rng;
  g.squidT = rng.range(300, 600);
  const sp = SP[id];
  if (!sp) return;
  // (7.11.1) from open water on either side: never inside the west wall, a cliff or the floor
  let side = rng() < 0.5 ? -1 : 1,
    x = e.x + side * rng.range(30, 38);
  const open = (xx) => xx > SEA_X0 + 5 && xx < 4975 && g.world.floorAt(xx) > e.y + 6;
  if (!open(x)) {
    side = -side;
    x = e.x + side * rng.range(30, 38);
    if (!open(x)) return;
  }
  const y = clamp(e.y + rng.range(-8, 8), 3, g.world.floorAt(x) - 4);
  const n = id === HUMBOLDT ? 4 + Math.floor(rng() * 5) : 1,
    gid = g.fauna.groupId++;
  for (let i = 0; i < n; i++) {
    const c = g.fauna.makeFish(sp, x + i * 2.2 * side, y + (i - n / 2) * 1.6, -side, gid, i === 0);
    c.squid = {
      s: 'approach',
      t: 0,
      ang: Math.atan2(y - e.y, x - e.x) + i * 0.6,
      r: 9 + rng() * 4,
      dir: rng() < 0.5 ? 1 : -1,
      wait: (id === HUMBOLDT ? 8 : 4) + rng() * 4 + i * 1.2,
      /* (7.11.1, owner) the pack warns first: it circles him, flashing, 8-12 s before the first strike */ dart: 2 + rng() * 3
    };
    c.sqFx = { reach: 0, grab: 0, flash: 0 };
    c.hunting = true;
    g.fauna.list.push(c);
  }
}

// (7.11.2, owner) a squid's ink, let out as it flees (Siphon's threads and veils, g.inkPuffs): a few puffs along the way it
// jets off, from its mantle's end. Squid ink when startled; a Humboldt rarely is
export function inkBurst(g, x, y, len, ang) {
  const P = g.inkPuffs || (g.inkPuffs = []),
    n = 4 + Math.min(6, Math.round(len * 1.2));
  for (let i = 0; i < n; i++) {
    const k = i / n;
    P.push({
      x: x - Math.cos(ang) * len * (0.3 + k * 1.6) + (Math.random() - 0.5) * len * 0.3,
      y: y - Math.sin(ang) * len * (0.3 + k * 1.6) + (Math.random() - 0.5) * len * 0.3,
      t: -k * 0.5,
      r: Math.min(1.4, 0.25 + len * 0.18) * (0.7 + Math.random() * 0.6),
      s: Math.random() * 100,
      d: ang + Math.PI
    });
  }
}
const inkFlee = (g, c, from) => {
  const a = Math.atan2(c.y - from.y, c.x - from.x);
  inkBurst(g, c.x, c.y, c.len, a);
};

export function updateSquids(g, dt) {
  // ink from ordinary squid startled by him (fauna.js queues them: it has no g)
  if (g.fauna.inks && g.fauna.inks.length) {
    for (const q of g.fauna.inks) inkBurst(g, q.x, q.y, q.len, q.a);
    g.fauna.inks.length = 0;
  }
  const e = g.earl,
    rng = g.rng,
    mv = g.lastMove || { x: 0, y: 0 };
  const protectedNow = !!(
    g.sceneWard /* (10.2.1) */ ||
    g.protection ||
    g.hunterWard ||
    g.homeSafe ||
    g.siphon ||
    (e.legends && e.legends.has('faithless'))
  );
  const flash = g.time - (g.lampFlashT ?? -99) < 0.45;
  let G = g.squidGrab;
  if (G && (!G.c || G.c.dead || !g.fauna.list.includes(G.c))) G = g.squidGrab = null;
  g.dragged = !!G;
  const leaveAll = (gid, cool) => {
    for (const o of g.fauna.list)
      if (o.squid && o.gid === gid) {
        o.squid.s = 'leave';
        o.squid.t = 0;
      }
    g.squidT = Math.max(g.squidT || 0, cool);
  };
  for (const c of g.fauna.list) {
    const Q = c.squid;
    if (!Q || c.dead) continue;
    const K = KIND[c.sp.id],
      fx = c.sqFx || (c.sqFx = { reach: 0, grab: 0, flash: 0 }),
      d = dist(c.x, c.y, e.x, e.y),
      hum = c.sp.id === HUMBOLDT;
    Q.t += dt;
    c.ctrl = null;
    // the Humboldt's red-and-white flashing while it circles and strikes (its chromatophores opening and closing fast)
    const flashing = hum && (Q.s === 'circle' || Q.s === 'strike' || Q.s === 'dart' || Q.s === 'grab');
    fx.flash += ((flashing ? (Math.sin(g.time * 11 + (c.wob || 0) * 5) > 0 ? 1 : -1) : 0) - fx.flash) * Math.min(1, dt * 14);
    if (Q.s !== 'grab' && Q.s !== 'strike') {
      fx.reach = Math.max(0, fx.reach - dt * 2.5);
      fx.grab = Math.max(0, fx.grab - dt * 3);
    }
    if (Q.s !== 'leave' && (protectedNow || e.inSub || g.aboard || g.concealed)) {
      Q.s = 'leave';
      Q.t = 0;
      if (G && G.c === c) G = g.squidGrab = null;
      continue;
    }
    // the giants keep out of bright light: lit in his beam (or a flare), they back off
    if (!hum && !c.big /* (8.5.0) the story's great one does not mind his lamp */ && Q.s !== 'leave' && Q.s !== 'grab' && e.lampOn && d < 22) {
      Q.s = 'leave';
      Q.t = 0;
      inkFlee(g, c, e);
      continue;
    } // (7.11.2) startled by the light, it inks as it goes
    switch (Q.s) {
      case 'approach': {
        const R = hum ? Q.r : reachOf(c) * 1.1;
        /* (7.11.1) a giant comes to just past its tentacles' reach, inside where it starts to stalk */ const tx = e.x + Math.cos(Q.ang) * R,
          ty = e.y + Math.sin(Q.ang) * R * 0.6;
        c.ctrl = { x: tx, y: Math.max(2, ty), speed: hum ? 5 : 1.6 };
        if (hum ? d < Q.r + 3 : d < reachOf(c) * 1.4) {
          Q.s = hum ? 'circle' : 'stalk';
          Q.t = 0;
        }
        if (Q.t > 30) {
          Q.s = 'leave';
          Q.t = 0;
        }
        break;
      }
      case 'circle': {
        // round him, tightening a little, flashing; one at a time strikes
        Q.ang += Q.dir * dt * (3.2 / Q.r);
        Q.r = Math.max(5.5, Q.r - dt * 0.25);
        c.ctrl = { x: e.x + Math.cos(Q.ang) * Q.r, y: Math.max(2, e.y + Math.sin(Q.ang) * Q.r * 0.6), speed: 4.6 };
        g.threat = g.threat || c;
        if (
          !G &&
          Q.t > Q.wait &&
          rng() < dt * 0.7 &&
          g.fauna.list.filter((o) => o !== c && o.squid && o.squid.s === 'strike').length < (g.squidFrenzy || 1)
        ) {
          /* (7.11.1) one strikes at a time; (8.5.0) three in the story's free-for-all (g.squidFrenzy) */ Q.s = 'strike';
          Q.t = 0;
          fx.reach = 0;
        } else if (G && G.c !== c && Q.t > Q.dart && g.time > (G.nextDart || 0) && !g.fauna.list.some((o) => o.squid && o.squid.s === 'dart')) {
          Q.s = 'dart';
          Q.t = 0;
          G.nextDart = g.time + 3 + rng() * 2;
        } // (7.11.1) a bite now and then (PLAN_HEALTH): one pack-mate at a time, one every 3-5 s
        break;
      }
      case 'stalk': {
        // a giant: closing slowly out of the dark until its tentacles can reach him
        c.ctrl = { x: e.x - Math.sign(e.x - c.x) * reachOf(c) * 0.7, y: e.y, speed: 1.4 };
        c.dir = e.x > c.x ? 1 : -1;
        g.threat = g.threat || c;
        if (d < reachOf(c) * 0.95 && !G) {
          Q.s = 'strike';
          Q.t = 0;
          fx.reach = 0;
        }
        if (Q.t > 25) {
          Q.s = 'leave';
          Q.t = 0;
        }
        break;
      }
      case 'dart': {
        // a pack-mate darts in to bite while he is held
        c.ctrl = { x: e.x, y: e.y, speed: 9 };
        g.threat = c;
        if (d < 1.1 + c.len * 0.35) {
          if (K.bite) g.hurt(1, c.sp, 'bite', K.bite);
          Q.s = 'circle';
          Q.t = 0;
          Q.dart = 3 + rng() * 4;
        }
        if (Q.t > 3) {
          Q.s = 'circle';
          Q.t = 0;
          Q.dart = 2 + rng() * 3;
        }
        break;
      }
      case 'strike': {
        // the two feeding tentacles shoot out first; their clubs take hold, or miss
        // a Humboldt darts in first, then shoots its tentacles once he is in their reach; a giant is already close
        const inReach = d < reachOf(c) + c.len * 0.15; /* from its head, a sixth of its length ahead of its middle */
        c.ctrl = { x: e.x - Math.sign(e.x - c.x) * (hum ? c.len * 0.6 : reachOf(c) * 0.6), y: e.y, speed: hum ? (inReach ? 4 : 9) : 1 };
        c.dir = e.x > c.x ? 1 : -1;
        g.threat = c;
        if (inReach || fx.reach > 0) fx.reach = Math.min(1, fx.reach + dt / (hum ? 0.25 : 0.55));
        else if (Q.t > 3) {
          Q.s = hum ? 'circle' : 'stalk';
          Q.t = 0;
          Q.wait = 3 + rng() * 3;
          break;
        }
        if (fx.reach >= 1) {
          if (d < reachOf(c) + c.len * 0.6 && !G) {
            G = g.squidGrab = { c, y0: e.y, strain: 0, t: 0, cutT: 1, side: Math.sign(c.x - e.x) || 1, bit: false, nextDart: g.time + 2 };
            Q.s = 'grab';
            Q.t = 0;
            g.seizedBy = c.sp.name;
            g.events && g.events.push('seized');
            if (K.grab) g.hurt(1, c.sp, 'grab', { hp: K.grab });
          } else {
            Q.s = hum ? 'circle' : 'stalk';
            Q.t = 0;
            Q.wait = 4 + rng() * 4;
          }
        }
        break;
      }
      case 'grab':
        break; // held below
      case 'leave': {
        const sx = Math.sign(c.x - e.x) || 1;
        c.ctrl = { x: c.x + sx * 25, y: clamp(c.y + (hum ? -2 : 6), 2, g.world.floorAt(c.x) - 4), speed: hum ? 6 : 2.5 };
        if (Q.t > 7) {
          c.squid = null;
          c.hunting = false;
          c.ctrl = null;
        }
        c.held = false;
        break;
      }
    }
  }
  if (!G) return;
  // ---- held: dragged down; the suckers cut; the bite; fought free ----
  const c = G.c,
    K = KIND[c.sp.id],
    fx = c.sqFx,
    hum0 = c.sp.id === HUMBOLDT;
  G.t += dt;
  fx.reach = 1;
  fx.grab = Math.min(1, fx.grab + dt * 3);
  const floor = g.world.floorAt(e.x),
    dragged = Math.max(0, e.y - G.y0);
  const canFight = dragged > K.free || (c.sp.id === GIANT && G.t > 4);
  const grip = canFight ? clamp(1 - (dragged - K.free) / (c.sp.id === COLOSSAL ? 90 : 45), 0.25, 1) : 1;
  const up = Math.max(0, -(mv.y || 0)) * Math.max(1, e.boostNow || 1);
  G.strain = Math.max(0, G.strain + dt * (up - 0.35 + (c.sp.id !== HUMBOLDT && e.lampOn ? 0.6 : 0)));
  const free =
    flash ||
    (canFight && (G.strain > 1.8 * grip || rng() < dt * 0.06 * (1 - grip))) ||
    dragged > 130 ||
    (g.squidDragMax > 0 && dragged > g.squidDragMax) /* (8.5.0, owner) in the story's fights a squid pulls him three metres, not twenty */ ||
    e.y > floor - 2 ||
    G.t > 40;
  if (free) {
    if (!hum0 || rng() < 0.2) inkFlee(g, c, e);
    /* (7.11.2) a giant always inks as it lets go; a Humboldt rarely */ g.squidGrab = null;
    g.dragged = false;
    if (!g.squidDragMax) (g.says = g.says || []).push({ text: 'Torn free', t: 0 });
    if (g.squidDragMax) {
      c.squid.s = 'circle';
      c.squid.t = 0;
      c.held = false;
    } else leaveAll(c.gid, 60);
    return;
  }
  e.y = Math.min(floor - 1.5, e.y + K.pull * grip * dt);
  e.vy = Math.max(e.vy || 0, 0);
  e.vx *= 0.9;
  // (7.11.2, owner) the squid under him, mantle down and arms up round his body, jetting down as it drags him: a Humboldt
  // nearly upright, a giant leaning (render.js points its arms at him); its head end a little into his body, so the arms wrap
  const phi = hum0 ? 0.28 : 0.62,
    D = hum0 ? c.len * 0.42 : c.len * 0.2 + 0.4;
  const tx = e.x + G.side * Math.sin(phi) * D,
    ty = e.y + Math.cos(phi) * D;
  if (G.t < 0.6) {
    const k = Math.min(1, dt * 6);
    c.x += (tx - c.x) * k;
    c.y += (ty - c.y) * k;
  } else {
    c.x = tx;
    c.y = ty;
  } /* swung under him as it takes hold */
  c.dir = G.side > 0 ? -1 : 1;
  c.vx = 0;
  c.vy = K.pull * grip;
  c.held = true;
  G.cutT -= dt;
  if (G.cutT <= 0) {
    G.cutT = 2;
    g.hurt(1, c.sp, 'cut', { hp: K.cut });
  }
  if (K.maw && !G.bit && G.t > 4) {
    G.bit = true;
    g.hurt(1, c.sp, 'maw', K.maw);
  }
  g.threat = c;
}
