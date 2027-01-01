// Animals that attack Earl (or the submersible). Every attack is telegraphed:
//  - sharks circle, close in, bump, then bite
//  - billfish line up level with Earl, hold still, then charge in a straight line (dodge it)
//  - sperm whales click in the dark before they lunge
//  - orcas ram the submersible, never Earl
//  - morays, nesting triggerfish, blue/reef sharks and Humboldt squid only when provoked
// Defences: hiding (the animal loses interest), a sea lantern or the necklace, a pod of dolphins
// nearby (sharks leave), or flashing the lamp (L) at a charging animal at the last moment.
import { routeStep } from './routes.js';
import { clamp, dist } from './util.js';
import { X0 as SEA_X0 } from './mapx.js';
import { MORE_SPECIES } from '../data/species_more.js';

export const AGGRO = {
  42: { kind: 'charge', dmg: 1, p: 0.1 }, // swordfish ((7.4.0, owner) more often: the open water should feel dangerous)
  43: { kind: 'charge', dmg: 1, p: 0.07 }, // sailfish
  44: { kind: 'charge', dmg: 1, p: 0.08 }, // blue marlin
  76: { kind: 'shark', dmg: 3, p: 0.06 }, // great white
  78: { kind: 'shark', dmg: 3, p: 0.06 }, // tiger shark
  82: { kind: 'shark', dmg: 3, p: 0.05 }, // shortfin mako
  83: { kind: 'nip', dmg: 1, p: 0.03, provoked: true }, // blue shark
  80: { kind: 'nip', dmg: 1, p: 0.03, provoked: true }, // blacktip reef shark
  /* (7.11.0) the Humboldt squid hunt in packs of their own (squids.js) */
  23: { kind: 'lurk', dmg: 1, range: 1.8 }, // green moray
  24: { kind: 'lurk', dmg: 1, range: 1.8 }, // giant moray
  21: { kind: 'lurk', dmg: 1, range: 3.2 }, // titan triggerfish guarding its nest
  184: { kind: 'whale', dmg: 5, hull: 0.4, p: 0.05, minDepth: 250 }, // sperm whale
  // (7.4.0, owner) an orca that sees the sub comes for it: 20 % of the hull a ram (was 0.008, almost never) // orca: rams the sub, leaves divers
  // alone ((claude-polish) half as often: a first trip to the drop-off met three rams in four minutes)
  187: { kind: 'ram', hull: 0.2, p: 0.05 },
  // abyssal sleeper shark: from below, Earl or the sub; (7.3.9, owner) four injury points, or 80 % of the hull
  188: { kind: 'ambush', dmg: 4, hull: 0.8, p: 0.08, minDepth: 2900 }
};
// the species added since that attack (data/species_more.js)
for (const m of MORE_SPECIES) if (m.x.aggro) AGGRO[m.id] = m.x.aggro;
const DOLPHINS = new Set([185, 186]);

// Encounter director: how many hunting encounters per minute, by where Earl is and when.
// Open water in the upper 300 m is shark and billfish country; the deep belongs to sperm whales;
// Humboldt squid rise at night; orcas only bother the submersible near the surface.
export function directEncounters(g, dt, SPECIES_BY_ID) {
  const e = g.earl,
    W = g.world,
    rng = g.rng;
  if (g.mode !== 'play') return;
  const night = g.day.light < 0.3;
  const open = W.floorAt(e.x) - e.y > 25;
  const active = g.fauna.list.filter((c) => AGGRO[c.sp.id] && AGGRO[c.sp.id].kind !== 'lurk' && Math.hypot(c.x - e.x, c.y - e.y) < 60).length;
  let rate = 0,
    pool = [];
  if (e.inSub) {
    if (e.y > 300) {
      rate = 0.12;
      pool = [184];
    } else if (e.y < 150) {
      rate = open ? 0.22 : 0.1;
      pool = [187];
    } // (7.4.0) orca pods hunt the open water
  } else if (e.y > 260) {
    rate = 0.18;
    pool = [184];
  } else if (e.y > 3) {
    rate = open ? 0.6 : 0.22; // (7.4.0, owner) open water is billfish and shark country
    pool = [76, 78, 82, 42, 43, 44, 83];
    if (e.y < 60) pool.push(80);
    if (night) rate *= 2; /* (7.11.0) the Humboldt squid come by squids.js */
  }
  // (7.3.9, owner) the abyssal sleeper shark is no longer sent on a timer: it is met only as half a percent of what is met
  // below 3,000 m (fauna.js), and every one met hunts
  if (g.injury > 0) rate *= 1 + g.injury * 0.6; // blood in the water
  if (g.concealed || g.protection || g.hunterWard) rate *= 0.1;
  if (e.legends && e.legends.has('faithless')) rate = 0; // (5.16.0) Faithless: no hunter comes for you, in the water or the sub
  rate *= g.stillMul || 1; // still water: they are slow to come
  if (active >= 2) rate = 0; // one or two at a time
  g.encT = (g.encT ?? 20) - (dt * rate) / 0.5; // a countdown that runs faster in dangerous water
  if (g.encT > 0 || !pool.length) return;
  g.encT = rng.range(20, 40);
  const cands = pool.map((id) => SPECIES_BY_ID[id]).filter((sp) => e.y >= sp.dmin && e.y <= sp.dmax);
  if (!cands.length) return;
  const sp = rng.pick(cands);
  // arrive from the dark, beyond the edge of the screen
  const side = rng() < 0.5 ? -1 : 1;
  const x = clamp(e.x + side * rng.range(32, 40), SEA_X0 + 5, 4975);
  let y = clamp(e.y + rng.range(-10, 10), 2, W.floorAt(x) - 3);
  if ((sp.id === 184 && !e.inSub) || sp.id === 188) y = Math.min(W.floorAt(x) - 5, e.y + rng.range(5, 30)); // from below
  const n = sp.id === 187 ? 3 : sp.id === 148 ? 4 : 1;
  const gid = g.fauna.groupId++;
  for (let i = 0; i < n; i++) {
    const c = g.fauna.makeFish(sp, x + i * 3 * side, y + (i - n / 2) * 2, -side, gid, i === 0);
    c.att = { s: 'idle', t: 0, cool: i * 4 + rng.range(0, 2) };
    c.hunting = true;
    g.fauna.list.push(c);
  }
}

export function updateHunters(g, dt) {
  const e = g.earl,
    list = g.fauna.list,
    rng = g.rng;
  // a big animal bites with its head, not its middle: how far its snout is from him (drawn 1.6x life)
  const headD = (c) => Math.hypot(c.x + (c.dir > 0 ? 1 : -1) * c.len * 0.8 - e.x, c.y - e.y);
  const night = g.day.light < 0.3;
  // (claude-polish) the Margaret's own water is safe: near her (60 m) and above 40 m nothing starts an attack, and one under
  // way breaks off (a great white took a new diver at 6 m beside her, an orca stove in the first sub at 30 m)
  const protectedNow =
    !!g.sceneWard /* (10.2.1) a talk or a story scene: whatever hunts breaks off and goes */ ||
    !!g.fight /* (8.5.2, owner) the open sea's own hunters keep out of the story's squid fights */ ||
    !!g.protection ||
    !!g.hunterWard ||
    !!g.homeSafe ||
    !!g.siphon ||
    /* (7.6.8) */ !!(g.earl.legends && g.earl.legends.has('faithless')); // (5.16.0)
  const dolphinsNear = list.some((c) => DOLPHINS.has(c.sp.id) && dist(c.x, c.y, e.x, e.y) < 25);
  const frenzy = g.fauna.puffs.some((p) => dist(p.x, p.y, e.x, e.y) < 35);
  const hidden = g.concealed;
  const W0open = g.world.floorAt(e.x) - e.y > 25; // (7.4.0) out in open water, over the deep
  const flash = g.time - (g.lampFlashT ?? -99) < 0.45 && (e.y > 25 || g.dayEff < 0.4);
  g.threat = null;

  for (const c of list) {
    const A = AGGRO[c.sp.id] || c.aggroTmp; // (7.9.15) a defensive animal turned on him for the moment
    if (!A || c.dead || c.companion) continue;
    if (c.tell > 0) c.tell = Math.max(0, c.tell - dt);
    const at = c.att || (c.att = { s: 'idle', t: 0, cool: rng.range(5, 20) });
    const d = dist(c.x, c.y, e.x, e.y);
    at.t += dt;
    at.cool -= dt;
    c.ctrl = null;
    if (c.jaw) c.jaw = Math.max(0, c.jaw - dt * 1.5);
    // the one thing the abyssal sleeper keeps clear of: the thing in the deep
    if (c.sp.id === 188 && g.entity && dist(c.x, c.y, g.entity.x, g.entity.y) < 160) {
      const ent = g.entity,
        dx = c.x - ent.x,
        dy = c.y - ent.y,
        dd = Math.hypot(dx, dy) + 0.01;
      c.ctrl = { x: c.x + (dx / dd) * 30, y: clamp(c.y + (dy / dd) * 10 + 6, 2, 3990), speed: 4.5 };
      if (at.s !== 'idle' && at.s !== 'leave') {
        at.s = 'leave';
        at.t = 0;
        at.cool = 60;
      }
      continue;
    }

    // (7.6.15, owner) Shoal: a hunter coming in to strike meets the school first. It takes a mouthful of fish instead of him
    // (or the sub) and breaks off; the school thins; the seadevils' bite sends it off for longer
    {
      const SF = g.shoalFx;
      if (SF && SF.used < SF.guard && SF.t < SF.dur && at.s !== 'idle' && at.s !== 'leave' && d < (e.inSub ? 24 : 15))
        SF.threat = { x: c.x, y: c.y, t: SF.t };
    } /* (7.6.24, owner) the school sees it coming and goes out to meet it */
    {
      const SF = g.shoalFx;
      if (
        SF &&
        SF.used < SF.guard &&
        SF.t < SF.dur &&
        (at.s === 'windup' ||
          at.s === 'charge' ||
          at.s === 'lunge' ||
          at.s === 'bite' ||
          at.s === 'gape' ||
          at.s === 'rise' ||
          at.s === 'ram' ||
          at.s === 'bump') &&
        d < (e.inSub ? 16 : 9)
      ) {
        SF.used++;
        SF.hit = { t: SF.t, x: c.x + (c.dir > 0 ? 1 : -1) * c.len * 0.6, y: c.y, lv: SF.lv };
        c.jaw = 1;
        at.s = 'leave';
        at.t = 0;
        at.cool = SF.lv >= 3 ? 90 : 40;
        g.events && g.events.push('swerve');
        continue;
      }
    }
    // (7.6.7, owner) Revel's lantern light: a hunter that bites keeps its distance while it burns (never the thing)
    if (g.repelR > 0 && d < g.repelR + c.len) {
      const dx = c.x - e.x,
        dy = c.y - e.y,
        dd = Math.hypot(dx, dy) + 0.01;
      c.ctrl = { x: c.x + (dx / dd) * 20, y: clamp(c.y + (dy / dd) * 8, 2, 3990), speed: 3.5 };
      if (at.s !== 'idle' && at.s !== 'leave') {
        at.s = 'leave';
        at.t = 0;
        at.cool = 30;
      }
      continue;
    }
    const toEarl = (speed, off = 0) => {
      c.ctrl = { x: e.x, y: e.y + off, speed };
    };
    // steer so the snout, not the middle, arrives at him (a long animal: drawn 1.6x life)
    const headTo = (speed, off = 0) => {
      const s = Math.sign(e.x - c.x) || 1;
      c.ctrl = { x: e.x - s * c.len * 0.8, y: e.y + off, speed };
    };
    const leave = (cool) => {
      at.s = 'leave';
      at.t = 0;
      at.cool = cool;
    };
    const canTargetDiver = !e.inSub && A.kind !== 'ram';
    const canTargetSub = e.inSub && A.hull;

    // abort conditions for anything mid-attack
    if (at.s !== 'idle' && at.s !== 'leave') {
      const sharkish = A.kind === 'shark' || A.kind === 'nip';
      if (protectedNow || (sharkish && dolphinsNear) || (!canTargetDiver && !canTargetSub)) {
        leave(rng.range(25, 45));
        continue;
      }
      if (hidden && (at.s === 'circle' || at.s === 'line' || at.s === 'stalk' || at.s === 'sink' || at.s === 'rise') && at.t > 1.5) {
        leave(rng.range(15, 30));
        continue;
      }
      // flashing the lamp at the last moment makes a charging animal swerve away
      if (flash && d < 14 && (at.s === 'windup' || at.s === 'charge' || at.s === 'bite' || at.s === 'lunge' || at.s === 'gape' || at.s === 'rise')) {
        leave(rng.range(25, 45));
        g.events.push('swerve');
        continue;
      }
    }

    // (7.13.1, P10) at rest from attacking, a signature animal follows its route (routes.js); a shark scents blood: while he
    // bleeds, sharks within 80 m come in toward him at a cruise (the attack itself is the usual roll)
    if (at.s === 'idle') {
      const rc = routeStep(g, c, dt);
      if (rc) c.ctrl = rc;
      if (!rc && A.kind === 'shark' && g.health && g.health.bleedT > 0 && !e.inSub && d < 80 && d > 10) c.ctrl = { x: e.x, y: e.y, speed: 1.8 };
    }
    switch (at.s) {
      case 'idle': {
        if (at.cool > 0 || d > 40 || protectedNow) break;
        if (!canTargetDiver && !canTargetSub) break;
        if (A.minDepth && e.y < A.minDepth) break;
        if (A.night && !night) break;
        if (A.kind === 'lurk') {
          if (d < A.range && !e.inSub) {
            at.s = 'windup';
            at.t = 0;
            at.wx = e.x;
            at.wy = e.y;
          }
          break;
        }
        if (A.provoked && !(d < 3 || g.injury > 0 || (e.sprint && d < 8))) break;
        if ((A.kind === 'shark' || A.kind === 'nip') && dolphinsNear) break;
        let p = A.p * (night ? 2 : 1) * (c.hunting ? 6 : 1);
        if (A.kind === 'shark' || A.kind === 'nip') p *= (1 + g.injury * 0.8) * (frenzy ? 2 : 1);
        if (hidden) p *= 0.15;
        if (A.kind === 'charge' && W0open) p *= 1.6; // (7.4.0) billfish charge more readily out in the blue
        if (rng() < p * dt) {
          at.t = 0;
          if (A.kind === 'shark') {
            at.s = 'circle';
            at.ang = Math.atan2(c.y - e.y, c.x - e.x);
            at.r = clamp(d, 8, 14);
            at.loops = 0;
            at.dir = rng() < 0.5 ? 1 : -1;
          } else if (A.kind === 'charge') {
            at.s = 'line';
            at.side = c.x < e.x ? -1 : 1;
          } else if (A.kind === 'whale' || A.kind === 'ram') {
            at.s = 'stalk';
            g.events.push(A.kind === 'whale' ? 'clicks' : 'orca');
          } else if (A.kind === 'nip') {
            at.s = 'tell';
          } // (7.9.15) never straight in: the tell first
          else if (A.kind === 'ambush') {
            at.s = 'sink';
            at.side = c.x < e.x ? -1 : 1;
          }
        }
        break;
      }
      case 'circle': {
        // circle Earl, tightening, for a few loops; then a bump; then the bite
        at.ang += at.dir * dt * (3.5 / at.r);
        at.r = Math.max(4, at.r - dt * 0.5);
        c.ctrl = { x: e.x + Math.cos(at.ang) * at.r, y: Math.max(1, e.y + Math.sin(at.ang) * at.r * 0.6), speed: 3.6 };
        g.threat = g.threat || c;
        if (at.t > 9 && !at.bumped) {
          at.s = 'bump';
          at.t = 0;
        } else if (at.t > 4 && at.bumped) {
          at.s = 'bite';
          at.t = 0;
        }
        break;
      }
      case 'tell':
        // (7.9.15, owner) every hunter shows its tell before it strikes: it stops, turns to face him, lifts its head and
        // stiffens (render.js reads c.tell), about a second; then the bite
        c.ctrl = { x: c.x, y: c.y, speed: 0.2 };
        c.dir = e.x > c.x ? 1 : -1;
        c.tell = 0.3;
        g.threat = c;
        if (at.t > 0.9) {
          at.s = 'bite';
          at.t = 0;
        }
        break;
      case 'bump':
        toEarl(6);
        if (d < 1.4 + c.len * 0.2) {
          at.bumped = true;
          at.s = 'circle';
          at.t = 0;
          g.events.push('bump');
        }
        if (at.t > 4) {
          at.s = 'circle';
          at.t = 0;
          at.bumped = true;
        }
        g.threat = c;
        break;
      case 'line': {
        // get level with Earl, 16 m off to one side
        c.ctrl = { x: e.x + at.side * 16, y: e.y, speed: 6 };
        if ((Math.abs(c.x - (e.x + at.side * 16)) < 3 && Math.abs(c.y - e.y) < 2) || at.t > 7) {
          at.s = 'windup';
          at.t = 0;
        }
        break;
      }
      case 'windup':
        // hold still and face him: the warning
        c.ctrl = { x: c.x, y: c.y, speed: 0.3 };
        c.dir = e.x > c.x ? 1 : -1;
        g.threat = c;
        if (A.kind === 'lurk') {
          if (at.t > 0.55) {
            if (d < A.range + 0.6) g.hurt(A.dmg, c.sp, 'lurk');
            leave(rng.range(8, 14));
          }
          break;
        }
        if (at.t > 1.2) {
          at.s = 'charge';
          at.t = 0;
          const dx = e.x - c.x,
            dy = e.y - c.y,
            dd = Math.hypot(dx, dy) + 0.01;
          at.vx = dx / dd;
          at.vy = dy / dd;
          at.hit = false;
          g.events.push('charge');
        }
        break;
      case 'charge':
        // a straight line through where Earl was: move and it misses
        c.ctrl = { x: c.x + at.vx * 20, y: c.y + at.vy * 20, speed: 13 };
        g.threat = c;
        if (!at.hit && canTargetDiver && d < 1.1 + c.len * 0.1) {
          at.hit = true;
          g.hurt(A.dmg, c.sp, 'charge');
        }
        if (at.t > 3.2) leave(rng.range(30, 50));
        break;
      case 'bite':
        toEarl(A.kind === 'nip' ? 5.5 : 9.5);
        g.threat = c;
        if (d < 1.2 + c.len * 0.15) {
          g.hurt(A.dmg, c.sp, 'bite', A.defend);
          leave(rng.range(40, 70));
        }
        if (at.t > 6) leave(rng.range(20, 30));
        break;
      case 'stalk':
        // the whale's clicks, or the orca pod closing on the sub, from the dark
        toEarl(2);
        g.threat = c;
        if (at.t > 6 || d < 10) {
          at.s = 'lunge';
          at.t = 0;
          g.events.push('lunge');
        }
        break;
      case 'lunge':
        toEarl(9);
        g.threat = c;
        if (d < 2.5 + c.len * 0.15) {
          // (7.5.6, owner) every orca that slams into the hull does its damage (a two-minute rest for the pod after the
          // first ram let the others hit for nothing)
          if (e.inSub) {
            g.damageSub(A.hull, c.sp);
            g.lastRamT = g.time;
          } else if (A.dmg) g.hurt(A.dmg, c.sp, 'whale');
          leave(rng.range(60, 120));
        }
        if (at.t > 6) leave(rng.range(30, 60));
        break;
      case 'sink':
        // (7.3.9, owner) the warning: as it drops away, a large contact passes on the radar at its bearing and a long low
        // call comes up out of the dark, so the rise that follows can be met (light it, or get away)
        if (!at.warned) {
          at.warned = true;
          g.radarGhost = { a: Math.atan2(c.y - e.y, c.x - e.x) };
          g.events.push('sleeperWarn');
        }
        // the sleeper drops away into the dark below and behind him, out of his light
        c.ctrl = { x: e.x + at.side * 12, y: Math.min(e.y + 11, g.world.floorAt(c.x) - 3), speed: 3 };
        if (at.t > 6 || (Math.abs(c.x - (e.x + at.side * 12)) < 4 && c.y > e.y + 7)) {
          at.s = 'rise';
          at.t = 0;
        }
        break;
      case 'rise':
        // then it rises, slowly, straight up at him: a pale shape coming out of the black beneath
        headTo(1.7, 1.5);
        c.jaw = Math.max(c.jaw || 0, 0.12);
        g.threat = c;
        if (headD(c) < 9 || at.t > 14) {
          at.s = 'gape';
          at.t = 0;
          g.events.push('lunge');
        }
        break;
      case 'gape':
        // the lunge: a short burst, the jaw dropping open
        headTo(8);
        c.jaw = Math.min(1, at.t * 4);
        g.threat = c;
        if (headD(c) < (e.inSub ? 3.5 : 2.4)) {
          if (e.inSub) g.damageSub(A.hull, c.sp);
          else g.hurt(A.dmg, c.sp, 'bite');
          leave(rng.range(60, 120));
        }
        if (at.t > 3) leave(rng.range(30, 60));
        break;
      case 'leave': {
        // swim off, away from Earl
        // (claude-polish) mostly sideways, and never down into the bottom: straight away from him, an animal below him
        // swam into the seabed and stayed there, pressed against it (orcas breaking off near the boat sat on the floor)
        const dx = c.x - e.x,
          sx = Math.sign(dx) || (c.dir > 0 ? 1 : -1),
          floor = g.world.floorAt(c.x + sx * 20);
        c.ctrl = { x: c.x + sx * 22, y: clamp(Math.min(c.y, e.y - 2), 2, Math.max(2, floor - c.len - 3)), speed: 5 };
        if (at.t > 6) {
          at.s = 'idle';
          at.t = 0;
          c.ctrl = null;
          if (c.aggroTmp) {
            c.aggroTmp = null;
            c.att = null;
          }
        } // (7.9.15) a defensive animal goes back to being itself
        break;
      }
    }
  }

  // sharks keep their distance from a dolphin pod
  if (dolphinsNear)
    for (const c of list) {
      const A = AGGRO[c.sp.id];
      if (A && (A.kind === 'shark' || A.kind === 'nip') && c.att && c.att.s === 'idle') c.att.cool = Math.max(c.att.cool, 10);
    }
}
