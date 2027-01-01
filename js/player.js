// Earl (diver) and his submersible: movement, oxygen, pressure, hull.
import { clamp, lerp, angleLerp } from './util.js';
const TAU = Math.PI * 2;
import { X0 as SEA_X0 } from './mapx.js';
import { collide, BOAT, SPAWN, WORLD_W, waterRes } from './world.js';
import { SUB_TIERS } from './economy.js';
import { tunnelHold } from './tunnel.js'; // (9.15.3)

export const DIVE_SPEED = 1.68; // Earl's base swimming speed (m/s)
export const SUB_SPEED = 3.36; // the submersible's
// ballast: diving is no faster than cruising; blowing ballast to rise is a little faster
export const SUB_DIVE = 1.0,
  SUB_RISE = 1.2;
export const ballastBoost = (nx, ny) => 1 + ((ny < 0 ? SUB_RISE : SUB_DIVE) - 1) * clamp((Math.abs(ny) - Math.abs(nx)) / (Math.abs(ny) + 1e-6), 0, 1);
export const DIVER_O2 = 50;
const K_PRESS = Math.log(80) / 700; // x80 drain at 1000 m, starting at 300 m

export const SUB_LEVELS = SUB_TIERS;

// start: the depth at which his suit stops protecting him from the pressure (300 m in a wetsuit)
export function diverDrainMult(depth, start = 300) {
  // (6.3.0) the same for every suit, by metres past its own depth: x1.9 at 100 m past, x3.5 at 200, x23 at 500; then it
  // climbs more slowly, about x80 at 1,000 m past, and keeps climbing (some x1,000 at 2,000 m past: crushed at once)
  if (depth <= start) return 1;
  const d = depth - start;
  if (d <= 500) return Math.exp(K_PRESS * d);
  const m5 = Math.exp(K_PRESS * 500);
  return Math.min(1e6, m5 * Math.pow(80 / m5, (d - 500) / 500)); // (7.8.0) capped: no number overflows at 60 km
}
// a damaged hull leaks: at 40 % integrity the air drains 2.5x as fast
// (4.5.0) a damaged hull leaks air (hidden from the player): +3 % air use for every 1 % of hull lost; at 0 % four times
export function subLeak(sub) {
  return 1 + 3 * (1 - Math.max(0, Math.min(1, sub.hull)));
}
export function subDrainMult(depth, rated) {
  // (4.5.0) anywhere within her rating the air lasts as it should; past it, the cabin works harder
  const r = depth / rated;
  return r <= 1 ? 1 : 1 + (r - 1) * 2;
}

export class Earl {
  constructor() {
    this.x = SPAWN.x;
    this.y = SPAWN.y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.angle = 0;
    this.kick = 0;
    this.speedNow = 0;
    this.o2Max = DIVER_O2;
    this.o2 = DIVER_O2;
    this.sprint = false;
    this.inSub = false;
    this.lampWanted = true;
    this.lampAuto = true;
    this.finSpeed = 1;
    this.maxDepth = 0;
    this.surfacing = 0;
    this.idle = 0;
    this.hr = 68;
    this.bubbleT = 0;
    this.atSurface = false;
    this.speedMul = 1;
    this.o2Mul = 1; // set from injury each frame
  }
  // (7.4.19) the depth his suit takes: its rating, times Dauntless's multiple while it runs (pressMul)
  get pressStart() {
    return (this.pressBase || 300) * (this.pressMul || 1);
  }
  set pressStart(v) {
    this.pressBase = v;
  }
  // switches on by itself below 200 m, or whenever it is too dark to see (night, the entity's darkness)
  // the headlamp: on its own it comes on in the dark (below 200 m, or at night); L switches it
  // either way at any depth, and going down past 200 m hands it back to automatic (on)
  get lampOn() {
    if (this.y <= 1 || this.noLamp) return false; /* (8.9.5) noLamp: a prisoner in the cage has no lamp */
    return this.lampAuto ? this.y > 200 || this.dark : this.lampWanted;
  }
}

export class Sub {
  constructor() {
    this.level = 0;
    this.x = BOAT.x + 8.5;
    this.y = 2.6;
    this.vx = 0;
    this.vy = 0;
    this.facing = -1;
    this.o2 = SUB_LEVELS[0].o2;
    this.stress = 0;
    this.imploded = false;
    this.tilt = 0;
    this.lightsOn = true;
    this.hull = 1; // hull integrity: damage makes the cabin leak air
    this.yaw = Math.PI; // 0 = bow to the right, PI = bow to the left; turns smoothly between
  }
  // set from the upgrades (see applySub in main.js)
  get rated() {
    return (this.ratedV || 300) * (this.pressMul || 1);
  } // (7.4.19) Dauntless rates her deeper while it runs
  get o2Max() {
    return this.o2V || 120;
  }
}

// Input: {x,y} move vector -1..1, sprint bool
export function updateEarl(g, dt, inp) {
  const e = g.earl,
    sub = g.sub,
    W = g.world;
  e.sprint = inp.sprint;
  const lowO2 = !e.inSub && e.o2 / e.o2Max < 0.1;
  if (e.inSub) {
    // ---- submersible ----
    // (on the way home under autopilot the autopilot moves the sub; nothing here steers it)
    if (!g.homeRun) {
      // (5.9.0) the Sprint ability drives her too. (7.6.0, owner) the strongest boost wins, on her own speed, never multiplied together
      const sp = SUB_SPEED * (sub.speedMul || 1) * Math.max(inp.sprint ? 1.5 : 1, e.abilSpeed || 1);
      // diagonal input is normalised, so going right and down at once is no faster than one way
      const im = Math.hypot(inp.x, inp.y),
        nx = im > 1 ? inp.x / im : inp.x,
        ny = im > 1 ? inp.y / im : inp.y;
      // the ballast boost only applies to (mostly) straight dives and ascents, never to diagonals
      const vBoost = ballastBoost(nx, ny) * (1 + (sub.ballast || 0) * Math.min(1, Math.abs(ny)));
      const tvx = nx * sp,
        tvy = ny * sp * vBoost;
      sub.wantY = ny; /* (10.4.0) the stick's own push down, for the brine pool: her speed is no measure there, held as she is at its surface */
      sub.vx = lerp(sub.vx, tvx, 1 - Math.exp(-dt * 0.9));
      sub.vy = lerp(sub.vy, tvy, 1 - Math.exp(-dt * 0.7));
      // (7.6.5, owner) Plunge: the anchor drags her down, faster than any sprint; the stick held up holds her against it
      if (e.abilSink > 0) {
        const up = ny < -0.3,
          want = up ? 0 : SUB_SPEED * (sub.speedMul || 1) * e.abilSink * (ny > 0.3 ? 1.2 : 1);
        sub.vy = lerp(sub.vy, want, 1 - Math.exp(-dt * 2.4));
        e.sinkHold = up;
      } else e.sinkHold = false;
      sub.x += sub.vx * dt;
      sub.y += sub.vy * dt;
      if (sub.y < 1.6) {
        sub.y = 1.6;
        sub.vy = Math.max(0, sub.vy);
      }
      const c = collide(W, sub.x, sub.y, 2.2);
      if (c.hit) {
        sub.x = c.x;
        sub.y = c.y;
        sub.vx *= 0.6;
        sub.vy *= 0.4;
      }
      sub.x = clamp(sub.x, SEA_X0 + 4, 4994); /* (7.8.0) never past the island */
      if (Math.abs(sub.vx) > 0.3) sub.facing = sub.vx > 0 ? 1 : -1;
      // swing round over ~1.5 s rather than flipping (the projection of the turn eases in and out)
      const yawT = sub.facing > 0 ? 0 : Math.PI,
        rate = Math.PI / 1.5;
      sub.yaw += clamp(yawT - sub.yaw, -rate * dt, rate * dt);
      sub.tilt = lerp(sub.tilt, clamp(sub.vy * 0.03, -0.18, 0.18), dt * 2);
    }
    e.x = sub.x;
    e.y = sub.y;
    e.vx = sub.vx;
    e.vy = sub.vy;
    e.speedNow = Math.hypot(sub.vx, sub.vy);
    // oxygen
    // (claude-polish) docked in the cradle (at 2.6 m) the hatch is open to the air: it refilled nowhere, and drained
    const surf = sub.y < 2.2 || sub.docked;
    if (surf) sub.o2 = Math.min(sub.o2Max, sub.o2 + (sub.o2Max / 4) * dt);
    else if (sub.o2 > 0 && !g.frozen)
      sub.o2 -=
        ((dt * (1 + (subDrainMult(sub.y, sub.rated) - 1) / (sub.pressMul || 1))) / (sub.pressBeyond && sub.y > sub.rated ? sub.pressBeyond : 1)) *
        (inp.sprint && e.speedNow > 1 ? 3 : 1) *
        subLeak(sub) *
        (g.homeRun ? 0.6 : 1) *
        (g.airMul || 1) *
        (g.mythT > 0 ? 0 : 1); // a steady autopilot is thriftier; (7.4.15) none used in a mythical's 10 s
    e.atSurface = surf;
    // hull
    const r = sub.y / sub.rated;
    sub.stress = clamp((r - 1) / Math.max(0.2, (sub.crushR || 1.62) - 1), 0, 1); // 0 at its rating .. 1 at its crush depth
    if (sub.o2 <= 0) {
      // the cabin is empty: he stays at the controls on his own tank. The cabin is still at surface
      // pressure, so depth doesn't make his air go faster (only injury does)
      sub.o2 = 0;
      if (!surf) e.o2 -= dt * e.o2Mul * (g.airMul || 1) * (e.abilNoAir ? 0 : 1);
      if (e.o2 <= 0) {
        e.o2 = 0;
        return 'o2';
      }
      return 'cabin-empty';
    }
  } else {
    // ---- diver ----
    // (7.9.0, owner) the water pushes back: denser with depth, slush and mush near the second sea's floor. Boosts lose
    // their extra in the slush first (a sprint can't be run through mush), and rising out is a quarter easier than sinking in
    const WR = waterRes(e.x, e.y),
      upK = (inp.y || 0) < -0.2 ? 1.25 : 1,
      sl = 1 + (WR.slush - 1) / upK;
    e.resK = Math.sqrt(WR.dens) * sl;
    e.slush = WR.slush;
    const boost = Math.max(inp.sprint ? 1.5 : 1, lowO2 ? 1.5 : 1, e.abilSpeed || 1),
      boostEff = 1 + (boost - 1) / sl;
    e.boostNow = boost; // (7.9.15) read by the impact rule
    // (5.9.0). (7.6.0, owner) his own speed (fins, suit, the bag's weight) times the strongest boost running, never the boosts multiplied
    let sp = (DIVE_SPEED * e.speedMul * e.finSpeed * boostEff) / e.resK;
    // (5.0) the camera's shutter is open: he holds still (he can still aim)
    const hold = !!g.photo;
    const mag = hold ? 0 : Math.hypot(inp.x, inp.y);
    let ix = hold ? 0 : inp.x,
      iy = hold ? 0 : inp.y;
    if (mag > 1) {
      ix /= mag;
      iy /= mag;
    }
    const tvx = ix * sp,
      tvy = iy * sp;
    // (7.9.0) slower to answer in slush // heavy, sluggish response (5.3.4: a little quicker on the stick, which has no keys' snap)
    const acc = ((hold ? 5 : mag > 0.1 ? (inp.stick ? 3.8 : 2.6) : 1.4) * (1 - (e.struggle || 0) * 0.5)) / Math.sqrt(sl);
    e.vx = lerp(e.vx, tvx, 1 - Math.exp(-dt * acc));
    e.vy = lerp(e.vy, tvy, 1 - Math.exp(-dt * acc));
    // (7.6.5, owner) Plunge: the anchor drags him down at his own speed times its pull (faster than any sprint); the stick
    // held up holds him where he is against it, pushed a little further down it goes faster
    if (e.abilSink > 0 && !hold) {
      const up = iy < -0.3,
        want = up ? 0 : (DIVE_SPEED * e.speedMul * e.finSpeed * e.abilSink * (iy > 0.3 ? 1.2 : 1)) / e.resK;
      e.vy = lerp(e.vy, want, 1 - Math.exp(-dt * 3));
      e.sinkHold = up;
    } else e.sinkHold = false;
    // slight negative buoyancy when idle at depth, positive near surface
    if (mag < 0.1) e.vy += (e.y < 8 ? -0.12 : 0.05) * dt;
    // losing his bearings: a slow sideways pull and a sag, applied to his drift, not his steering
    if (e.struggle) {
      e.vx += Math.sin(g.time * 0.6) * 0.9 * e.struggle * dt;
      e.vy += (0.35 + Math.sin(g.time * 0.9) * 0.3) * e.struggle * dt;
    }
    // (5.0) a fish fighting the net pulls him along a little, harder the bigger it is
    if (g.tug) {
      const T = g.tug,
        k = T.t / T.dur,
        f = T.str * (1 - k) * (0.55 + 0.45 * Math.sin(g.time * 23));
      e.vx += T.dir * f * dt * 3.2;
      e.vy += Math.sin(g.time * 17) * f * dt * 1.6;
    }
    // (7.9.7, owner) in the mush he is held by the ice, not slowed: his push builds up as strain while he barely moves, and
    // when the ice gives (a crack, e.iceSnap) he lurches the strained distance at once. Averaged out he goes as fast as the
    // thick water lets him (the same as before), so it is never a dead end, only effort and air. Let go of the stick and
    // the ice relaxes the strain back
    const iceK = e.inSub ? 0 : clamp(((e.slush || 1) - 1.4) / 4, 0, 1);
    e.iceK = iceK;
    if (iceK > 0) {
      const hold = 0.88 * Math.sqrt(iceK),
        I = e.ice || (e.ice = { sx: 0, sy: 0, give: 0.12, slip: 0, svx: 0, svy: 0, snapT: 0, snapP: 0, n: 0 });
      I.sx += e.vx * hold * dt;
      I.sy += e.vy * hold * dt;
      if (mag < 0.15) {
        const rel = Math.exp(-dt * 0.6);
        I.sx *= rel;
        I.sy *= rel;
      }
      const sl = Math.hypot(I.sx, I.sy);
      if (sl > I.give && I.slip <= 0) {
        const T = 0.11 + Math.random() * 0.07;
        I.svx = I.sx / T;
        I.svy = I.sy / T;
        I.slip = T;
        I.snapP = clamp(sl / 0.22, 0.25, 1.4);
        I.snapT = g.time;
        I.n++;
        I.sx = I.sy = 0;
        I.give = 0.08 + Math.random() * Math.random() * 0.32;
      }
      let mx = e.vx * (1 - hold),
        my = e.vy * (1 - hold);
      if (I.slip > 0) {
        const k = Math.min(dt, I.slip);
        mx += (I.svx * k) / dt;
        my += (I.svy * k) / dt;
        I.slip -= dt;
      }
      e.x += mx * dt;
      e.y += my * dt;
    } else {
      if (e.ice) e.ice.sx = e.ice.sy = 0;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
    }
    if (e.y < 0.35) {
      e.y = 0.35;
      if (e.vy < 0) e.vy = 0;
    }
    if (g.tunnel) tunnelHold(g, e); /* (9.15.3) in the tunnel he is held in its corridor, inside the seamount's rock: the ground is not met */
    else {
      if (e._px != null && Math.abs(e.x - e._px) > 1e-4) {
        const fN = W.floorAt(e.x),
          fP = W.floorAt(e._px);
        if ((fP - fN) / Math.abs(e.x - e._px) > 1.8 && e.y > fN - 0.28) {
          e.x = e._px;
          e.vx *= -0.2;
        }
      } // (7.9.20) a steep face (the headland's cliff) stops him; he never rides up it
      const c = collide(W, e.x, e.y, 0.36); /* (7.11.2) a real-sized diver */
      if (c.hit) {
        const px = c.x - e.x,
          py = c.y - e.y,
          pl = Math.hypot(px, py);
        if (pl > 1e-4) {
          const vn = -(e.vx * px + e.vy * py) / pl;
          if (vn > (e.impactV || 0)) e.impactV = vn;
        }
        /* (7.9.15) how fast he went into the stone, for main.js */ e.x = c.x;
        e.y = c.y;
        e.vx *= 0.7;
        e.vy *= 0.5;
      }
    }
    e.x = clamp(e.x, SEA_X0 - 16, WORLD_W - 4);
    e._px = e.x; // (7.9.20) the headland's face stops him now, not a line in the water
    // never onto the beach
    if (W.floorAt(e.x) < 0.9) {
      e.x -= 0.6;
      e.vx = Math.min(0, e.vx);
    }
    e.speedNow = Math.hypot(e.vx, e.vy);
    // orientation: swim horizontally when moving, upright when idle
    // he turns only when the player steers left or right
    if (Math.abs(inp.x) > 0.15)
      // (2.6.8) a real push left or right: the mouse straight above or below him gives only a flicker of x, which used to flip him back and forth
      // many times a second
      e.facing = inp.x > 0 ? 1 : -1;
    else if (Math.abs(e.vx) > 1.2) e.facing = e.vx > 0 ? 1 : -1; // pushed hard (e.g. knocked) - rare
    // (7.9.1) in the mush: swimming hard (the stick held) though barely moving; drifting is not swimming
    e.toiling = (e.slush || 1) > 1.4 && Math.hypot(inp.x || 0, inp.y || 0) > 0.2 && e.speedNow > 0.02;
    const moving = e.speedNow > 0.6 || e.toiling;
    // (7.9.1, owner) how hard the water makes him work, 0..1: from its thickness alone (not the pressure), more while he
    // swims than while he hangs still; eased, so it builds and settles over a second or two. His breathing and heart
    // quicken with it (main.js), he draws more air, and his limbs move stiffly (earl_draw.js)
    e.labour = (e.labour || 0) + ((1 - 1 / Math.sqrt(e.resK || 1)) * (moving ? 1 : 0.5) - (e.labour || 0)) * (1 - Math.exp(-dt * 1.5));
    let target;
    if (e.toiling && e.speedNow < 0.6)
      target = Math.atan2(inp.y || 0, Math.abs(inp.x || 0) + 0.001) * 0.85; // (7.9.1) in the mush: along the way he is pushing, not the slow drift
    else if (moving) target = Math.atan2(e.vy, Math.abs(e.vx) + 0.001) * 0.85;
    else target = e.y < 1 ? -1.25 : -1.15; // upright, a little forward
    const st = e.struggle || 0;
    if (st > 0) target += Math.sin(g.time * 1.3) * 0.22 * st + Math.sin(g.time * 3.1) * 0.06 * st; // body rolls and lurches
    e.angle = angleLerp(e.angle, target, 1 - Math.exp(-dt * 3));
    // weak, uneven kicks when struggling: bursts of frantic fluttering, then near-stalls
    const kickRate = st > 0 ? 0.55 + 1.1 * Math.pow(Math.abs(Math.sin(g.time * 2.3)), 2) : 1;
    // the kick: 1.5x the old pace. Sprinting scales it by the sprint's own factor. Faster fins and speed
    // upgrades quicken it too, but never past 1.5x the base kick (before the sprint)
    const sprintK = inp.sprint ? 1.5 : 1; // (7.6.49) running on deck only: no sprint figure any more
    const baseKick = (3.2 + DIVE_SPEED * 0.9) * 2.25; // plain swimming, no upgrades, no sprint
    const nowKick = (3.2 + (e.speedNow / sprintK) * 0.9) * 2.25; // from his actual speed, sprint taken out
    const kickNow = Math.min(nowKick, baseKick * 1.5) * sprintK;
    // (7.9.0) the fins labour in thick water: slower, never frozen
    e.kick += (dt * (moving ? kickNow : 1.65) * kickRate) / Math.pow(e.resK || 1, 0.6);
    // (7.9.7, owner) each arm and leg caught by the ice on its own: a caught limb stops where it is while the others go on,
    // then tears free and snaps back into the stroke; the ice round it shoves it about a little (jit, a sprung angle).
    // Order: far leg, far arm, near leg, near arm (earl_draw.js gear.ice)
    {
      const L = e.limbs || (e.limbs = [0, 1, 2, 3].map(() => ({ off: 0, held: 0, jit: 0, jv: 0 }))),
        dk = (dt * (moving ? kickNow : 1.65) * kickRate) / Math.pow(e.resK || 1, 0.6),
        iK = e.iceK || 0;
      const snap = e.ice && e.ice.snapT === g.time;
      for (const q of L) {
        if (q.held > 0) {
          q.off -= dk;
          q.held -= dt;
          if (q.held <= 0 || (snap && Math.random() < 0.6)) {
            q.held = 0;
            q.off = (((q.off % TAU) + TAU * 1.5) % TAU) - Math.PI;
            q.jv += (Math.random() - 0.5) * 9;
          }
        } else {
          q.off += (0 - q.off) * (1 - Math.exp(-dt * 11));
          if (iK > 0 && Math.random() < dt * iK * (e.toiling ? 1.4 : 0.35)) q.held = 0.2 + Math.random() * 0.9 * iK;
        }
        if (iK > 0) q.jv += (Math.random() - 0.5) * iK * dt * 70 + (snap ? (Math.random() - 0.5) * 6 * e.ice.snapP : 0);
        q.jv += (-q.jit * 90 - q.jv * 9) * dt;
        q.jit = clamp(q.jit + q.jv * dt, -0.5, 0.5);
        if (!iK && !q.held && Math.abs(q.off) < 0.01) {
          q.off = 0;
        }
      }
    }
    // oxygen
    e.atSurface = e.y < 0.9;
    if (e.atSurface || e.atHut) {
      // (9.9.0) at Margaret's Hut he breathes from her pod's own air, as at the surface: the shop is 30 m down and the first tank is small
      e.o2 = Math.min(e.o2Max, e.o2 + (e.o2Max / 3.5) * dt);
      e.surfacing = e.atSurface ? Math.min(1, e.surfacing + dt) : 0;
    } else {
      e.surfacing = 0;
      e.o2 -=
        ((dt * (1 + ((diverDrainMult(e.y, e.pressStart || 300) - 1) * (e.pressRes ?? 1)) / (e.pressMul || 1))) /
          (e.pressBeyond && e.y > e.pressStart ? e.pressBeyond : 1)) *
        (inp.sprint && e.speedNow > 1 ? (e.sprintAir ?? 2) : 1) *
        e.o2Mul *
        (g.airMul || 1) *
        (e.abilNoAir ? 0 : 1) *
        // (7.9.1) heavy going in thick water costs breath // (5.9.0) Riptide: no air used // (2.8.0: Resilience, the Harbour Patrol set)
        (1 + 0.6 * (e.labour || 0));
    }
    if (e.o2 <= 0) {
      e.o2 = 0;
      return 'o2';
    }
  }
  e.maxDepth = Math.max(e.maxDepth, e.y);
  return null;
}
