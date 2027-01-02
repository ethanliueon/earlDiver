// (10.8.0) Skills in play (a part of js/main.js, moved here by tools/move_functions.cjs): which skill a slot holds, using
// one, each family's own effect in the world, and the clock that runs them (abilities.js holds their definitions).
import { fixMythSlot, kitOf, wornInst } from './items.js';
import {
  abilityOf,
  MIN_CD,
  whyNot,
  cooldownLeft,
  minLeft,
  abilityState,
  skipCost,
  slotNow,
  fmtLeft,
  ECHO,
  echoHears,
  MYTH,
  withSlot,
  growCharges
} from './abilities.js';
import { saveProfile, gear } from './economy.js';
import { castSigns } from './skillcast.js';
import { bagUsed, bagSlots } from './capture.js';
import { TAU, clamp, lerp, smoothstep } from './util.js';
import { AGGRO } from './hunters.js';
import { waterRes } from './world.js';
import { X0 as SEA_X0 } from './mapx.js';
import { profile, g, applyKit, audio, ui, hud, renderer, say, BURST, SIPH, depthPearls, atSurface } from './main.js';

// (7.6.26, owner) the sub at the top counts too (it floats a little under)
// (7.6.48, owner) after any change in the bag: a Heart sits in the bag's first slot, and a lone scroll is always the one on the
// button (in the kit's own 'ability' key), wherever the bag shows it
export function normAbil() {
  const P = profile;
  if (!P) return;
  fixMythSlot(P);
  kitOf(P);
  if (g && g.earl) applyKit(g.earl, P);
}

export function slotAbility(n) {
  const q = profile && wornInst(profile, 'ability' + n);
  const A = q ? abilityOf(q.id) : null;
  if (A) {
    A.loaded = q.load || 0;
    A.inst = q;
  }
  return A;
}

export function currentAbility() {
  const q = profile && wornInst(profile, 'ability');
  const A = q ? abilityOf(q.id) : null;
  if (A) {
    A.loaded = q.load || 0;
    A.inst = q;
  }
  return A;
}

// (7.6.3) with its loaded charges
// (7.6.26, owner) a use's cooldown: with a charge loaded on the worn scroll, the charge is spent and there is no cooldown
// at all (none shown); only with none left does the cooldown run
// (7.7.3, owner) a charge is the cooldown bought ahead, never a second use on top of it: a press spends a loaded charge
// if there is one, and the wait carries on as it was (cooling: the same time left; ready: a fresh cooldown). So a
// scroll has as many uses as it has charges, or one when it is ready with none: a Warden Heart with one charge,
// ready or not, is one use
export function coolAfter(P, secs) {
  P.abilMinAt = Date.now() + MIN_CD * 1000;
  /* (7.6.47, owner) 15 s at least, charges or not */ const q = wornInst(P, 'ability'),
    was = g && g.prevReadyAt;
  if (g) g.prevReadyAt = 0;
  // (7.35.0, owner) a loaded charge starts no cooldown at all, on every slot (only the 15 s floor): before, a charge spent
  // with no cooldown already running started the full one, so the button showed it. With none left the cooldown runs as
  // before, and it gives one use back at most (charges themselves come back only out of the dive: growCharges)
  if (q && q.load > 0) {
    q.load--;
    P.abilReadyAt = was && was > Date.now() ? was : 0;
  } else P.abilReadyAt = Date.now() + secs * 1000;
}

export function useAbility() {
  const A = currentAbility(),
    why = whyNot(g, profile, A);
  // (7.4.9, owner) cooling down: the wait can be skipped with pearls (abilities.js skipCost)
  if (
    A &&
    profile &&
    cooldownLeft(profile) > 0 &&
    minLeft(profile) <= 0 &&
    !(A.loaded > 0) &&
    !(abilityState(g).activeT > 0) &&
    !(A.charges && abilityState(g).charges > 0)
  ) {
    const left = cooldownLeft(profile),
      n = skipCost(left),
      P = profile,
      sl = slotNow(); // aboard too: the skip is offered wherever he taps it
    ui.confirm(
      `${A.name}: ready in ${fmtLeft(left)}`,
      `Skip the wait: ${n} pearl${n > 1 ? 's' : ''} (you have ${Math.floor(P.pearls || 0)})`,
      `Skip, ${n} pearl${n > 1 ? 's' : ''}`,
      'Wait',
      () => {
        if ((P.pearls || 0) < n) {
          hud.toast('Not enough pearls', 'warn');
          return;
        }
        P.pearls -= n;
        if (sl > 1) P['abilReadyAt' + sl] = Date.now();
        else P.abilReadyAt = Date.now();
        saveProfile(P);
        /* (7.6.71) the button it was asked from */ audio.ready && audio.uiSoft && audio.uiSoft();
        hud.toast(`${A.name} ready`);
      }
    );
    return;
  }
  if (why) {
    hud.toast(why, 'note');
    return;
  }
  // (9.13.1, owner) every skill heats up (2 to 4 s by tier since 10.26.0, skillcast.js CAST), the world running, then fires (js/skillcast.js); the aimed ones
  // (Dash, Siphon, Cast) keep their aim as their wind-up. Pressed again while heating, nothing
  if (!g.castFire && !A.dash && !A.siphon && !A.cast) {
    if (!g.casting) {
      g.casting = { t0: g.time, signs: castSigns(A), tier: A.tier, slot: slotNow() };
      audio.ready && audio.uiSoft && audio.uiSoft();
    }
    return;
  }
  // (7.6.3, owner) a loaded charge: fires at once, no wait and no question (running, it starts over)
  // (7.6.26, owner) the charge itself is spent where the cooldown would start (coolAfter): with charges, no cooldown at all
  const S0 = abilityState(g);
  g.prevReadyAt = 0;
  if (A.loaded > 0 && (cooldownLeft(profile) > 0 || S0.activeT > 0) && !(A.charges && S0.charges > 0) && !g.dashAim) {
    g.prevReadyAt = profile.abilReadyAt || 0;
    profile.abilReadyAt = 0;
    S0.activeT = 0;
    S0.charges = 0;
  }
  // (5.16.0) Dash on a phone: pressed, it waits for a tap where to go (time slowed, the screen greyed, the view opened by
  // its tier); pressed again, or 3 s with no tap, and it is put away unspent
  if (A.dash) {
    if (g.dashAim) {
      g.dashAim = null;
      renderer.aimZoom = 1;
    } else {
      g.dashAim = { t: 3, A, slot: slotNow() };
      renderer.aimZoom = A.zoom || 1;
    }
    return;
  }
  if (A.siphon) {
    if (g.siphonAim) {
      g.siphonAim = null;
      renderer.aimZoom = 1;
    } else if (!g.siphon) {
      g.siphonAim = { t: 3, A, slot: slotNow() };
      renderer.aimZoom = 1.2;
      hud.toast('Tap a way to go', 'note');
    }
    return;
  } // (7.6.8, owner) Siphon: aimed by a tap, as the dash
  if (A.cast) {
    if (g.castAim) g.castAim = null;
    else {
      g.castAim = { t: 4, A, slot: slotNow() };
      hud.toast('Tap where to throw', 'note');
    }
    return;
  } // (7.6.6, owner) Cast: aimed by a tap, as the dash
  const S = abilityState(g),
    e = g.earl,
    P = profile;
  S.def = A;
  S.activeT = A.dur;
  S.maxT = A.dur;
  S.at = g.time;
  coolAfter(P, A.dur + A.cd); // (5.16.0) real time
  fireBurst(A); // (7.6.7, owner)
  if (A.airNow) {
    if (e.inSub) g.sub.o2 = Math.min(g.sub.o2Max, g.sub.o2 + g.sub.o2Max * A.airNow);
    else e.o2 = Math.min(e.o2Max, e.o2 + e.o2Max * A.airNow);
    g.breathFx = { t: 0, tier: A.tier };
  } // (7.6.5, owner) Breath: air back at once
  // (7.11.4, PLAN_HEALTH) health back at once (after the skill's extra health, if any, has come in: next frame), no bleeding
  if (A.hpNow && !e.inSub) g.hpPending = Math.max(g.hpPending || 0, A.hpNow);
  if (A.noBleed && !e.inSub) {
    g.noBleedT = Math.max(g.noBleedT || 0, A.dur);
    if (g.health) {
      g.health.bleedT = 0;
      if (A.tier === 'mythical') {
        g.health.poisonT = 0;
        g.health.poisonRate = 0;
      }
    }
  }
  if (A.fam === 'mend') g.mendFx = { t: 0, tier: A.tier };
  saveProfile(P);
  if (A.tier === 'mythical') mythFire(A);
  audio.ready && audio.click && audio.click();
  if (A.dash) {
    const v = [e.facing || 1, 0],
      m = 1,
      tgt = e.inSub ? g.sub : e;
    tgt.vx = (tgt.vx || 0) + v[0] * 11;
    tgt.vy = (tgt.vy || 0) + v[1] * 9; /* (a keyboard: a lunge the way he faces) */
    for (let i = 0; i < 14; i++)
      g.bubbles.push({
        x: tgt.x - (v[0] / m) * Math.random() * 1.5,
        y: tgt.y - (v[1] / m) * Math.random() * 1.5,
        r: 0.03 + Math.random() * 0.07,
        w: Math.random() * 6,
        t: 0
      });
  }
  if (A.repair) {
    const sub = g.sub;
    sub.hull = 1;
    if (sub.patches) sub.patches.length = 0;
    g.fx.flash = 0.35;
    hud.toast(`${A.name}: the hull is whole`, 'big');
    if (A.guard) g.subGuardT = A.dur;
  }
  // (7.6.6, owner) the second batch, as each fires
  if (A.snatch) {
    g.snatch = { left: A.snatch, def: A, bonus: A.snBonus || 0 };
    hud.toast(`${A.name}: tap ${A.snatch} fish`, 'note');
  }
  if (A.iron) {
    g.injury = 0;
    if (g.health) {
      g.health.hp = g.health.max;
      g.health.bleedT = 0;
    }
    g.ironT = A.dur;
    g.ironFx = { t: 0 };
  }
  if (A.calm) {
    if (g.entity) {
      g.entity.marked = false;
      g.entity.attn = 0;
    }
    g.calmT = A.dur;
    g.markWashFx = { t: 0 };
  }
  if (A.call) callFish(A); // (7.6.7, owner) Lure, Lure+, Tidecall and Bloodmoon
  if (A.nacre) g.nacreT = A.dur;
  if (A.blood) bloodmoon(A);
  if (A.shoal) {
    g.shoalFx = { t: 0, lv: A.shoal, dur: A.dur, fish: A.fish || 49, guard: A.guard || 1, used: 0 };
  } // (7.6.15) its strikes to take
  if (A.revel) g.revelFx = { t: 0, lv: A.revel, dur: A.dur };
  if (A.echo) {
    g.echoT = A.dur;
    g.echoLv = A.echo;
    g.echoAt = g.time;
    g.echoSweep = 0;
    const m0 = g.earl.inSub ? g.sub : g.earl;
    g.echoKey = Math.random();
    g.echoC = g.fauna
      .echoContacts(m0.x, m0.y, ECHO[Math.min(4, A.echo)].r, [0, 3, 6, 9, 12][Math.min(4, A.echo)], [0, 0, 0.12, 0.15, 0.18][Math.min(4, A.echo)])
      .filter((C) => echoHears(A.echo, C.rk, g.echoKey + ':' + C.x.toFixed(1)));
  } // (7.6.30, owner) far contacts by the sea's own rules // (5.16.0) the screen-wide sweep (render.js), then the marks on the radar (hud.js)
  if (A.tide) {
    // (7.4.15) The Last Tide: any time. In red water as Tidewarden; marked, the mark washed off; else only its light and air
    const red =
      g.bloodT > 0 ||
      (g.fx && (g.fx.redTint || 0) > 0.03) ||
      (g.entity && g.entity.dist < 160 && (g.entity.marked || g.entity.state === 'hunt' || g.entity.state === 'stalk'));
    if (red || !A.any) g.tideFx = { t: 0, warp: !!A.any };
    // (7.35.0, owner) the Warden Heart, every use, anywhere: the mark is washed off and the thing is sent far away (in red
    // water after the blue wave has held it a moment; otherwise at once, unseen)
    if (A.any && g.entity) {
      const ent = g.entity,
        had = ent.marked;
      ent.marked = false;
      if (had) {
        g.markWashFx = { t: 0 };
        hud.toast('The mark is washed off you', 'note');
      }
      if (!red) wardAway(ent);
    }
  }
}

// (7.35.0, owner) the Warden Heart's sending: the thing is put 1,500 m off and below him (far past the 500 m radar) and keeps
// off a while, as after a revive; its own pace is unchanged
export function wardAway(ent) {
  const m = g.earl.inSub ? g.sub : g.earl;
  ent.faceLock = null;
  ent.state = 'search';
  ent.attn = 0;
  ent.placeFar(m, 1500);
  if (ent.goAway) ent.goAway(m.x, m.y, ent.band(g)[0], 60);
}

export function mythFire(A) {
  g.mythT = MYTH.t;
  g.mythAir = 0;
  g.mythFx = { t: 0 };
  if (A.song) {
    g.songFx = { t: 0 };
    audio.ready && audio.whalesong && audio.whalesong();
  } else audio.ready && audio.mythic && audio.mythic();
}

// (5.16.0) a tap while Dash waits: there in a fraction of a second (stopped short of rock), and only now is it spent
// (7.6.6, owner) Cast: the net flies to the tap (within its range) and takes what its mouth holds there (the trawl's
// rule: up to 2 m); Snatch: a tapped fish caught by the net's own chance; the specials' helpers
export function castTo(wx, wy) {
  const C0 = g.castAim;
  if (C0 && C0.slot > 1) return withSlot(g, profile, kitOf(profile), C0.slot, () => castTo1(wx, wy));
  return castTo1(wx, wy);
}

export function castTo1(wx, wy) {
  const C = g.castAim;
  if (!C) return false;
  g.castAim = null;
  const A = C.A,
    e = g.earl,
    P = profile;
  const dx = wx - e.x,
    dy = wy - e.y,
    L = Math.hypot(dx, dy) || 1,
    k = Math.min(1, A.cast.range / L),
    x1 = e.x + dx * k,
    y1 = Math.max(0.5, e.y + dy * k);
  const S = abilityState(g);
  S.def = A;
  S.activeT = A.dur;
  S.maxT = A.dur;
  S.at = g.time;
  coolAfter(P, A.dur + A.cd);
  saveProfile(P);
  g.castNet = { x0: e.x, y0: e.y, x1, y1, t: 0, dur: 0.35 + L * 0.02, r: A.cast.r, tier: A.tier, purse: 0.6, haul: 0.5 };
  /* (9.19.0) after it lands: drawn shut, then hauled back */ fireBurst(A);
  audio.ready && audio.click && audio.click();
  return true;
}

export function castLand(N) {
  const got = [];
  for (const c of g.fauna.list) {
    if (c.dead || c.pet || c.companion || (c.len || 0) > 2 || Math.hypot(c.x - N.x1, c.y - N.y1) > N.r + (c.len || 0) * 0.4) continue;
    if (bagUsed(g) >= bagSlots(g)) {
      say('The bag is full');
      break;
    }
    got.push(c);
    skillCatch(c, N.x1, N.y1, N);
  } // (7.6.6) filled one by one: only the catch that tips the bag over goes in past it
  if (!got.length) say('Missed');
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU;
    g.bubbles.push({ x: N.x1 + Math.cos(a) * N.r, y: N.y1 + Math.sin(a) * N.r, r: 0.03 + Math.random() * 0.06, w: Math.random() * 6, t: 0 });
  }
}

export function skillCatch(c, x, y, net) {
  const e = g.earl,
    spec = { id: c.sp.id, len: c.len, cond: 1, from: Math.round(Math.max(e.y, c.y)), t: g.time };
  if (g.blessCatch) spec.blessed = true;
  if (g.curseCatch) spec.cursed = true;
  c.dead = true;
  g.bag.push(spec);
  g.captureFx.push(
    net
      ? {
          sp: c.sp,
          len: c.len,
          x: c.x,
          y: c.y,
          dir: c.dir || 1,
          t: 0,
          dur: net.purse + net.haul + 0.05,
          kind: 'net',
          net,
          ox: c.x - net.x1,
          oy: c.y - net.y1
        } /* (9.19.0) held inside the cast net, seen through its mesh */
      : { sp: c.sp, len: c.len, x: c.x, y: c.y, dir: c.dir || 1, t: 0, dur: 0.3, kind: 'net' }
  );
  (g.skillCaught || (g.skillCaught = [])).push({ type: 'caught', sp: c.sp, spec, name: c.sp.name, x: c.x, y: c.y });
}

export function snatchAt(wx, wy) {
  const N = g.snatch;
  if (!N || N.left <= 0 || !(abilityState(g).activeT > 0 || (g.abil2 && g.abil2.activeT > 0) || (g.abil3 && g.abil3.activeT > 0))) return false;
  let best = null,
    bd = 2.2 + 40 / Math.max(10, (renderer.cam && renderer.cam.ppm) || 40);
  for (const c of g.fauna.list) {
    if (c.dead || c.pet || c.companion) continue;
    /* (7.7.2) a finger width of slack on top */ const d = Math.hypot(c.x - wx, c.y - wy) - (c.len || 0) * 0.5;
    if (d < bd) {
      bd = d;
      best = c;
    }
  }
  if (!best) return false;
  N.left--;
  const net = gear(profile, 'net') || {},
    maxLen = net.maxLen || 0.6;
  g.snatchFx = { x0: g.earl.x, y0: g.earl.y, x1: best.x, y1: best.y, t: 0, tier: N.def.tier };
  for (let i = 0; i < 8; i++)
    g.bubbles.push({
      x: best.x + (Math.random() - 0.5) * 0.4,
      y: best.y + (Math.random() - 0.5) * 0.4,
      r: 0.02 + Math.random() * 0.06,
      w: Math.random() * 6,
      t: -0.2 - Math.random() * 0.1
    }); // (7.6.8) the bite: a puff of bubbles where the hook takes it
  if (best.len > maxLen * 1.1) say('Too big for the net');
  else if (bagUsed(g) >= bagSlots(g)) say('The bag is full');
  else skillCatch(best, best.x, best.y); // (7.7.2, owner) a snatch never misses
  if (N.left <= 0) g.snatch = null;
  return true;
}

// (7.6.7, owner) the fish come in from just past the screen's edges on every side, rush to him and mill round him while
// the call lasts and a little after; then they go their own way as any fish. Hunters notice the commotion
export function callFish(A) {
  const e = g.earl,
    m = e.inSub ? g.sub : e,
    cm = renderer.cam;
  if (!cm) return;
  const fish = g.fauna.callSchool(
    { x: cm.x, y: cm.y, w: cm.w || 30, h: cm.h || 16 },
    m.x,
    m.y,
    A.call.n,
    A.call.exo,
    A.call.leg || 0,
    Math.random,
    (sp) => !!AGGRO[sp.id]
  ); // (no hunter answers a call)
  if (!fish.length) {
    say('Nothing lives here to call');
    return;
  }
  g.callFx = { fish, homes: fish.homes || [fish[0].home], t: 0, dur: A.dur + 6 };
  if (g.entity && !A.blood) g.entity.attn = Math.min(1, (g.entity.attn || 0) + 0.2);
}

export function bloodmoon(A) {
  // the water to blood; the thing just past the radar's reach, marking him, hunting him
  const e = g.earl,
    ent = g.entity;
  g.bloodT = A.dur;
  g.echoT = A.dur;
  g.echoLv = 2; // (7.6.7) the radar's marks only, no sweep drawn across the water
  if (ent) {
    ent.placeFar(g.earl.inSub ? g.sub : e, 750);
    ent.marked = true;
    ent.state = 'search';
    ent.lastX = e.x;
    ent.lastY = e.y;
    ent.attn = 1;
  } // (7.35.0, owner) it comes from 750 m off, just past the 500 m radar, from below: never beside him
  hud.toast("It's here. Catch what you can.", 'warn');
  audio.ready && audio.scare && audio.scare();
}

// (7.6.15, owner) longer and stronger
export function fireBurst(A) {
  audio.ready && audio.skill && audio.skill(A); // (7.7.2, owner) every skill has its sound
  const e = g.earl,
    m = e.inSub ? g.sub : e,
    B = BURST[A.tier] || BURST.rare;
  (g.bursts || (g.bursts = [])).push({ t: 0, x: m.x, y: m.y, tier: A.tier, fam: A.fam || '', ...B });
  if (g.bursts.length > 3) g.bursts.shift();
  if (A.tier === 'mythical') {
    g.radarRipple = { t: 0 };
    const ent = g.entity;
    if (ent && !A.blood && !g.kill && !ent.frozen && !(ent.sleepT > 0) && ent.dist >= 100 && ent.dist <= 500) {
      /* (7.35.0) on the radar: now its 500 m; the throw stays 200 m */
      const dx = ent.x - m.x,
        dy = ent.y - m.y,
        d = Math.hypot(dx, dy) || 1,
        k = (d + 200) / d;
      ent.x = m.x + dx * k;
      ent.y = clamp(m.y + dy * k * 0.5, 40, g.world.floorAt(ent.x) - 10);
      ent.vx = 0;
      ent.vy = 0;
      ent.dist = d + 200;
      if (ent.state === 'hunt' || ent.state === 'charge') ent.state = 'search';
      g.pushFx = { t: 0, x: ent.x, y: ent.y };
    }
  }
}

export function siphonTo(wx, wy) {
  const D0 = g.siphonAim;
  if (D0 && D0.slot > 1) return withSlot(g, profile, kitOf(profile), D0.slot, () => siphonTo1(wx, wy));
  return siphonTo1(wx, wy);
}

export function siphonTo1(wx, wy) {
  const D = g.siphonAim;
  if (!D) return false;
  const A = D.A,
    e = g.earl,
    M = e.inSub ? g.sub : e,
    P = profile,
    dist = A.siphon.dist / (e.inSub ? 1 : waterRes(M.x, M.y).slush),
    r = e.inSub ? 2.2 : 0.6; // (7.9.0) a squid's jet goes nowhere in mush
  let dx = wx - M.x,
    dy = wy - M.y;
  const L0 = Math.hypot(dx, dy) || 1;
  dx /= L0;
  dy /= L0;
  let L = dist;
  for (let d = 0.5; d <= dist; d += 0.5) {
    const px = M.x + dx * d,
      py = M.y + dy * d;
    if (py < (e.inSub ? 3 : 0.6) || g.world.rockAt(px, py, r) || py > g.world.floorAt(px) - r) {
      L = Math.max(0, d - 1);
      break;
    }
  }
  g.siphonAim = null;
  renderer.aimZoom = 1.12;
  const S = abilityState(g);
  S.def = A;
  S.activeT = SIPH.fo + A.dur + SIPH.fi;
  S.maxT = S.activeT;
  S.at = g.time;
  coolAfter(P, S.activeT + A.cd);
  saveProfile(P);
  g.siphon = { x0: M.x, y0: M.y, x1: M.x + dx * L, y1: M.y + dy * L, dx, dy, t: 0, A, sub: !!e.inSub, puffT: 0 };
  e.facing = dx >= 0 ? 1 : -1;
  if (e.inSub) g.sub.facing = e.facing;
  for (const c of g.fauna.list)
    if (c.att && c.att.s !== 'idle' && c.att.s !== 'leave') {
      c.att.s = 'leave';
      c.att.t = 0;
      c.att.cool = 30;
    }
  fireBurst(A);
  audio.ready && audio.click && audio.click();
  return true;
}

export function dashTo(wx, wy) {
  const D0 = g.dashAim;
  if (D0 && D0.slot > 1) return withSlot(g, profile, kitOf(profile), D0.slot, () => dashTo1(wx, wy));
  return dashTo1(wx, wy);
}

export function dashTo1(wx, wy) {
  const D = g.dashAim;
  if (!D) return false;
  const A = D.A,
    e = g.earl,
    M = e.inSub ? g.sub : e,
    P = profile;
  let x1 = wx,
    y1 = Math.max(e.inSub ? 3 : 0.5, wy);
  {
    const k = e.inSub ? 1 : waterRes(M.x, M.y).slush;
    if (k > 1.01) {
      x1 = M.x + (x1 - M.x) / k;
      y1 = M.y + (y1 - M.y) / k;
    }
  }
  /* (7.9.0) a dash barely carries through slush */ const dx = x1 - M.x,
    dy = y1 - M.y,
    L = Math.hypot(dx, dy) || 1,
    r = e.inSub ? 2.2 : 0.5;
  for (let d = 0.4; d <= L; d += 0.4) {
    const px = M.x + (dx / L) * d,
      py = M.y + (dy / L) * d;
    if (g.world.rockAt(px, py, r) || py > g.world.floorAt(px) - r) {
      x1 = M.x + (dx / L) * Math.max(0, d - 0.8);
      y1 = M.y + (dy / L) * Math.max(0, d - 0.8);
      break;
    }
  }
  g.dashAim = null;
  renderer.aimZoom = 1;
  const S = abilityState(g);
  S.def = A;
  S.activeT = A.dur;
  S.maxT = A.dur;
  S.at = g.time;
  if (A.charges) {
    // (7.4.15) Rift: the first dash leaves more. (7.5.6, owner) every dash has charges: each dash leaves the rest for 20 s; the rest starts after the
    // last
    S.chargeMax = A.charges;
    if (S.charges > 0) {
      S.charges--;
      S.chargeT = 20;
      if (S.charges <= 0) {
        S.charges = 0;
        S.chargeT = 0;
        coolAfter(P, A.dur + A.cd);
      }
    } else {
      S.charges = A.charges - 1;
      S.chargeT = 20;
      P.abilReadyAt = 0;
      if (A.tier === 'mythical') mythFire(A);
      fireBurst(A);
    }
  } else {
    coolAfter(P, A.dur + A.cd);
    fireBurst(A);
  }
  saveProfile(P);
  if (S.charges !== A.charges - 1)
    audio.ready && audio.jet && audio.jet(A.tier); /* (7.7.2) each later dash its own rush (the first has the skill's sound) */
  g.dashMove = { x0: M.x, y0: M.y, x1, y1, t: 0, dur: A.dur, tier: A.dash };
  g.dashFx = { x0: M.x, y0: M.y, x1, y1, t: 0, tier: A.dash };
  e.facing = Math.sign(x1 - M.x) || e.facing;
  if (e.inSub) g.sub.facing = e.facing;
  for (let i = 0; i < 18 + A.dash * 14; i++) {
    const k = Math.random();
    g.bubbles.push({
      x: M.x + (x1 - M.x) * k + (Math.random() - 0.5) * 1.2,
      y: M.y + (y1 - M.y) * k + (Math.random() - 0.5) * 1.2,
      r: 0.02 + Math.pow(Math.random(), 2) * 0.14,
      w: Math.random() * 6,
      t: -Math.random() * 0.3
    });
  } // (7.6.8) a cavitation trail: many bubbles, mostly small, a few large
  audio.ready && audio.click && audio.click();
  return true;
}

export function tickAbility(dt) {
  // (5.16.0) Dash waiting for its tap (counted in real time: the world is slowed meanwhile), and the dash under way
  if (g.dashAim) {
    g.dashAim.t -= dt / 0.2;
    if (g.dashAim.t <= 0) {
      g.dashAim = null;
      renderer.aimZoom = 1;
      hud.toast('Dash put away', 'note');
    }
  }
  if (g.siphonAim) {
    g.siphonAim.t -= dt / 0.2;
    if (g.siphonAim.t <= 0) {
      g.siphonAim = null;
      renderer.aimZoom = 1;
    }
  } // (7.6.8)
  if (g.siphon) {
    const Q = g.siphon,
      M = Q.sub ? g.sub : g.earl,
      J = Q.A.dur;
    Q.t += dt;
    const tj = Q.t - SIPH.fo,
      k = clamp(tj / J, 0, 1),
      E0 = 0.12,
      // (7.6.13) a brief kick, a steady 80 m/s, a brief stop
      q = k < E0 ? (k * k) / E0 / (2 - 2 * E0) : k > 1 - E0 ? 1 - ((1 - k) * (1 - k)) / E0 / (2 - 2 * E0) : (k - E0 / 2) / (1 - E0);
    M.x = Q.x0 + (Q.x1 - Q.x0) * q;
    M.y = Q.y0 + (Q.y1 - Q.y0) * q;
    M.vx = 0;
    M.vy = 0;
    if (Q.sub) {
      g.earl.x = M.x;
      g.earl.y = M.y;
    }
    if (tj > 0 && tj < J) {
      const gone = Math.hypot(M.x - (Q.px ?? Q.x0), M.y - (Q.py ?? Q.y0));
      if (gone >= Math.max(1.3, Q.A.siphon.dist / 40)) {
        Q.px = M.x;
        Q.py = M.y;
        /* (no more than about 40 puffs a jet) */ /* (7.6.11) let out by distance along the whole path, not by time (it bunched where the jet eased in and out) */ (
          g.inkPuffs || (g.inkPuffs = [])
        ).push({
          x: M.x - Q.dx * (Q.sub ? 2.5 : 1) + (Math.random() - 0.5) * 0.6,
          y: M.y - Q.dy * (Q.sub ? 2.5 : 1) + (Math.random() - 0.5) * 0.6,
          t: 0,
          r: (Q.sub ? 1.1 : 0.6) * (0.7 + Math.random() * 0.6) * (1 + (Q.A.tier === 'legendary' ? 0.5 : Q.A.tier === 'exotic' ? 0.25 : 0)),
          s: Math.random() * 100,
          d: Math.atan2(Q.dy, Q.dx)
        });
      }
      for (let i = 0; i < 2; i++)
        g.bubbles.push({
          x: M.x - Q.dx * 1.2 + (Math.random() - 0.5),
          y: M.y - Q.dy * 1.2 + (Math.random() - 0.5),
          r: 0.03 + Math.random() * 0.08,
          w: Math.random() * 6,
          t: 0
        });
    }
    if (Q.t > SIPH.fo + J + SIPH.fi) {
      g.siphHold = { light: Q.A.siphon.light || 0, t: 1.5 };
      g.siphon = null;
      renderer.aimZoom = 1;
    }
  } /* (7.7.3, owner) its light stays on him where he lands, then eases off: no gap */
  if (g.siphHold) {
    g.siphHold.t -= dt;
    if (g.siphHold.t <= 0) g.siphHold = null;
  }
  if (g.inkPuffs) {
    for (const p of g.inkPuffs) p.t += dt;
    g.inkPuffs = g.inkPuffs.filter((p) => p.t < 7);
    if (!g.inkPuffs.length) g.inkPuffs = null;
  }
  if (g.dashMove) {
    const D = g.dashMove,
      M = g.earl.inSub ? g.sub : g.earl;
    D.t += dt;
    const k = Math.min(1, D.t / D.dur),
      q = 1 - Math.pow(1 - k, 3);
    M.x = D.x0 + (D.x1 - D.x0) * q;
    M.y = D.y0 + (D.y1 - D.y0) * q;
    M.vx = ((D.x1 - D.x0) / D.dur) * 0.15;
    M.vy = ((D.y1 - D.y0) / D.dur) * 0.15;
    if (g.earl.inSub) {
      g.earl.x = M.x;
      g.earl.y = M.y;
    }
    if (k >= 1) g.dashMove = null;
  }
  if (g.dashFx) {
    g.dashFx.t += dt;
    if (g.dashFx.t > 1.2) g.dashFx = null;
  }
  const S = abilityState(g),
    e = g.earl,
    A = S.def;
  if (S.activeT > 0) S.activeT = Math.max(0, S.activeT - dt);
  const on = S.activeT > 0 && A;
  // (7.6.4, owner) the second scroll keeps running while the other is on the button: both tick, and each kind of effect
  // takes the stronger of the two (never the two together)
  const S2 = g.abil2 || null,
    A2 = S2 && S2.def;
  if (S2 && S2.activeT > 0) S2.activeT = Math.max(0, S2.activeT - dt);
  const on2 = !!(S2 && S2.activeT > 0 && A2);
  // (7.6.71, owner) a third skill slot: all three tick, and each kind of effect still takes the strongest running (ACT)
  const S3 = g.abil3 || null,
    A3 = S3 && S3.def;
  if (S3 && S3.activeT > 0) S3.activeT = Math.max(0, S3.activeT - dt);
  const on3 = !!(S3 && S3.activeT > 0 && A3);
  const ACT = [on && A, on2 && A2, on3 && A3].filter(Boolean),
    best = (k, d) => ACT.reduce((m, D) => (D[k] ? Math.max(m, D[k]) : m), d),
    firstW = (k) => ACT.find((D) => D[k]) || null,
    anyW = (f) => ACT.some(f);
  e.abilSpeed = best('speed', 1);
  e.abilNoAir = anyW((D) => D.noAir);
  // (7.4.15) Rift's second dash waits 20 s at most; then the rest begins
  if (S.charges > 0) {
    S.chargeT -= dt;
    if (S.chargeT <= 0) {
      S.charges = 0;
      const R0 = currentAbility();
      if (R0 && R0.charges) {
        coolAfter(profile, R0.cd);
        saveProfile(profile);
      }
    }
  }
  for (const [SS, n] of [
    [S2, 2],
    [S3, 3]
  ])
    if (SS && SS.charges > 0) {
      SS.chargeT -= dt;
      if (SS.chargeT <= 0) {
        SS.charges = 0;
        withSlot(g, profile, kitOf(profile), n, () => {
          const R0 = currentAbility();
          if (R0 && R0.charges) {
            coolAfter(profile, R0.cd);
            saveProfile(profile);
          }
        });
      }
    } // (7.6.71) the other buttons' dashes too
  // (7.4.15) a mythical's 10 s: light, speed and air (in the sub, the cabin's air)
  // (7.4.19) Dauntless: the suit and the hull rated deeper while it runs; the field's strength is how much of the extra
  // depth he is using (0 at the old rating, 1 at the new)
  {
    const PA = firstW('press'),
      PS = PA === A ? S : PA === A2 ? S2 : S3;
    const pm = PA ? PA.press : 1,
      pb = PA && PA.beyond ? PA.beyond : 0;
    e.pressMul = pm;
    e.pressBeyond = pb;
    g.sub.pressMul = 1;
    g.sub.pressBeyond = 0; // (7.4.22) the diver's suit only
    if (pm > 1) {
      const base = e.pressBase || 300,
        d = e.y;
      g.pressK = clamp((d - base) / (base * (pm - 1)), 0, 1);
    }
    if (pm > 1 && !g.pressFx && !PA.heat) {
      g.pressFx = { t: 0, end: 0, tier: PA.tier, def: PA };
      if (audio.ready) {
        audio.thud && audio.thud(0.6);
        audio.creak && audio.creak(0.5);
      }
    } // it opens: a deep thud, the hull's creak
    if (g.pressFx && !g.pressFx.end && !g.earl.inSub && !g.tunnel && !g.frozen) {
      const e2 = g.earl,
        Wd = g.world,
        d = Wd.floorAt(e2.x) - e2.y,
        wl = e2.y - Wd.floorAt(e2.x - 1.1),
        wr =
          e2.y -
          Wd.floorAt(
            e2.x + 1.1
          ); /* (10.0.0, owner: the bubble "presses against a wall... and eases him away") pressed water has room to be: a gentle push off the floor within a metre, and off a wall standing beside him */
      if (d < 1.1) e2.vy -= (1.1 - d) * 2.4 * dt;
      if (wl > 0.2) e2.vx += Math.min(1, wl) * 1.6 * dt;
      if (wr > 0.2) e2.vx -= Math.min(1, wr) * 1.6 * dt;
    }
    if (g.pressFx) {
      const F = g.pressFx;
      F.t += dt;
      if (pm > 1 && !PA.heat) {
        F.tier = PA.tier;
        F.def = PA;
        F.left = PS.activeT;
      } else {
        if (!F.end && audio.ready && audio.groan) audio.groan(0.3);
        F.end += dt;
        if (F.end > 1.2) g.pressFx = null;
      }
    }
  } // it is crushed back: the pressure's groan
  // (7.6.0, owner) Dauntless gives air back early in its run (2/3/5/10 % a second for 10/15/20/30 s); beside a mythical's
  // +50 % the stronger rate wins, never the two together
  const rate1 = (D, SS, o) => {
      if (!o) return 0;
      const el = D.dur - SS.activeT;
      if (D.airSteps) {
        for (const [r, until] of D.airSteps) if (el < until) return r;
        return 0;
      }
      return D.airBack && !e.inSub && el < D.airBack[1] ? D.airBack[0] : 0;
    },
    dRate = Math.max(rate1(A, S, on), on2 ? rate1(A2, S2, on2) : 0, on3 ? rate1(A3, S3, on3) : 0);
  if (dRate > 0 && !(g.mythT > 0 && MYTH.air >= dRate)) {
    if (e.inSub) g.sub.o2 = Math.min(g.sub.o2Max, g.sub.o2 + g.sub.o2Max * dRate * dt);
    else e.o2 = Math.min(e.o2Max, e.o2 + e.o2Max * dRate * dt);
  }
  g.breathGlow = anyW((D) => D.airSteps) ? 1 : Math.max(0, (g.breathGlow || 0) - dt); // (7.6.5) the air bar lit while Breath runs
  // (7.11.4, PLAN_HEALTH) the health family: health a second while it runs (the strongest running; a Heart's first 10 s give
  // 5 % a second too), the full health raised while it runs, the health bar lit meanwhile
  {
    const hr1 = (D, SS, o) => {
      if (!o || !D.hpSteps) return 0;
      const el = D.dur - SS.activeT;
      for (const [r, until] of D.hpSteps) if (el < until) return r;
      return 0;
    };
    const hRate = Math.max(hr1(A, S, on), on2 ? hr1(A2, S2, on2) : 0, on3 ? hr1(A3, S3, on3) : 0, g.mythT > 0 ? MYTH.hp : 0),
      H = g.health;
    if (hRate > 0 && H && !e.inSub) H.hp = Math.min(H.max, H.hp + H.max * hRate * dt);
    g.hpMul = e.inSub ? 1 : best('hpMul', 1);
    g.mendGlow = hRate > 0 || g.hpMul > 1 ? 1 : Math.max(0, (g.mendGlow || 0) - dt);
    if (g.noBleedT > 0) g.noBleedT = Math.max(0, g.noBleedT - dt);
    if (g.mendFx) {
      g.mendFx.t += dt;
      if (g.mendFx.t > 1.6) g.mendFx = null;
    }
  }
  if (g.breathFx) {
    g.breathFx.t += dt;
    if (g.breathFx.t > 1.4) g.breathFx = null;
  }
  // (7.6.5, owner) Plunge: the anchor's pull (player.js), the strongest running; Lookout: the view drawn out
  e.abilSink = best('sink', 0);
  g.sinkDef = firstW('sink');
  if (g.sinkDef) {
    g.sinkK = 1;
    g.sinkLast = g.sinkDef;
  } else g.sinkK = Math.max(0, (g.sinkK || 0) - dt / 0.8); /* (7.6.29) the anchor's look fades as it lets go */
  g.repelR = best('repel', 0); // (7.6.7, owner) Revel: hunters that bite keep this far off
  {
    const TA = firstW('heat');
    g.temper =
      TA && !e.inSub
        ? { tier: TA.tier, k: Math.min(1, (g.temper ? g.temper.k : 0) + dt * 1.5) }
        : g.temper && g.temper.k > 0
          ? { tier: g.temper.tier, k: Math.max(0, g.temper.k - dt * 0.7) }
          : null;
  } // (7.6.7, owner) Temper: heat on the suit
  {
    const z = best('zoom', 1);
    g.lookZoom = lerp(g.lookZoom || 1, z, Math.min(1, dt * 1.6));
    g.eagle = anyW((D) => D.eagle) ? Math.min(1, (g.eagle || 0) + dt * 1.2) : Math.max(0, (g.eagle || 0) - dt * 0.8);
  }
  if (g.mythT > 0) {
    g.mythT = Math.max(0, g.mythT - dt);
    e.abilSpeed = Math.max(e.abilSpeed, MYTH.speed);
    e.abilNoAir = true;
    const full = e.inSub ? g.sub.o2Max || 0 : e.o2Max || 0,
      add = dRate > MYTH.air ? 0 : Math.min(full * MYTH.air * dt, full * 0.5 - (g.mythAir || 0));
    if (add > 0) {
      g.mythAir = (g.mythAir || 0) + add;
      if (e.inSub) g.sub.o2 = Math.min(g.sub.o2Max, g.sub.o2 + add);
      else e.o2 = Math.min(e.o2Max, e.o2 + add);
    }
  }
  if (g.mythFx) {
    g.mythFx.t += dt;
    if (g.mythFx.t > 3.4) g.mythFx = null; /* (10.27.0) the aura's three seconds */
  }
  depthPearls(); // (7.6.2, owner)
  // (7.6.6, owner) the second batch's running parts
  if (g.castNet) {
    const N = g.castNet;
    N.t += dt;
    if (N.t >= N.dur && !N.landed) {
      N.landed = true;
      castLand(N);
    }
    if (N.t > N.dur + N.purse + N.haul) g.castNet = null;
  }
  if (g.castAim) {
    g.castAim.t -= dt;
    if (g.castAim.t <= 0) g.castAim = null;
  }
  if (g.bursts) {
    for (const b of g.bursts) b.t += dt;
    g.bursts = g.bursts.filter((b) => b.t < (b.pull || 0) + b.dur + 0.2);
  } // (7.6.7)
  if (g.radarRipple) {
    g.radarRipple.t += dt;
    if (g.radarRipple.t > 3) g.radarRipple = null;
  } /* (7.6.26) longer */
  if (g.callFx) {
    const C = g.callFx,
      m = g.earl.inSub ? g.sub : g.earl;
    C.t += dt;
    for (const h of C.homes) {
      h.x = m.x + (h.ox || 0);
      h.y = m.y + (h.oy || 0);
    } // (7.6.7) the called fish home on him while the call lasts; (7.6.13) each school at its own place round him
    for (const c of C.fish)
      if (!c.dead && c.called && c.home && Math.hypot(c.x - c.home.x, c.y - c.home.y) < 4) {
        c.speed = c.cruise;
        c.called = false;
      }
    if (C.t > C.dur) {
      for (const c of C.fish)
        if (C.homes.includes(c.home)) {
          c.home = null;
          c.speed = c.cruise;
          c.called = false;
        }
      g.callFx = null;
    }
  }
  if (g.snatch && !(abilityState(g).activeT > 0 || (g.abil2 && g.abil2.activeT > 0) || (g.abil3 && g.abil3.activeT > 0))) g.snatch = null;
  if (g.snatchFx) {
    g.snatchFx.t += dt;
    if (g.snatchFx.t > 0.56) g.snatchFx = null;
  }
  if (g.ironT > 0) g.ironT = Math.max(0, g.ironT - dt);
  if (g.ironFx) {
    g.ironFx.t += dt;
    if (g.ironFx.t > 1.2) g.ironFx = null;
  }
  if (g.calmT > 0) {
    g.calmT = Math.max(0, g.calmT - dt);
    if (g.entity && g.entity.state !== 'hunt') {
      g.entity.marked = false;
      g.entity.attn = 0;
    }
  }
  if (g.nacreT > 0) g.nacreT = Math.max(0, g.nacreT - dt);
  if (g.pearlFx) {
    for (const p of g.pearlFx) p.t += dt;
    g.pearlFx = g.pearlFx.filter((p) => p.t < 1.8);
    if (!g.pearlFx.length) g.pearlFx = null;
  }
  if (g.bloodT > 0) {
    g.bloodT = Math.max(0, g.bloodT - dt);
    g.fx.redTint = Math.max(g.fx.redTint || 0, 0.85 * Math.min(1, g.bloodT / 2, (60 - g.bloodT) / 1.5 + 0.2));
  }
  g.curseCatch = g.bloodT > 0;
  for (const k of ['shoalFx', 'revelFx']) {
    const F = g[k];
    if (F) {
      F.t += dt;
      if (F.t > F.dur + (k === 'shoalFx' ? 3.5 : 1.5)) g[k] = null;
    }
  } // (7.6.32) the school takes its time swimming off
  if (g.songFx) {
    g.songFx.t += dt;
    if (g.songFx.t > 4) g.songFx = null;
  }
  if (g.markWashFx) {
    g.markWashFx.t += dt;
    if (g.markWashFx.t > 2) g.markWashFx = null;
  }
  {
    const RA = firstW('reach');
    g.multiCatch = RA && RA.multi ? RA.multi : 1;
    g.reachMul = RA ? RA.reach : 1;
    g.swingMul = RA && RA.swing ? RA.swing : 1;
    g.sureCatch = !!(RA && RA.sure);
    g.blessCatch = !!(RA && RA.bless);
    g.reachDef = RA;
  }
  {
    const L0 = Math.max(best('light', 0), g.mythT > 0 ? MYTH.light : 0, g.siphon ? g.siphon.A.siphon.light : 0, g.siphHold ? g.siphHold.light : 0);
    // (7.6.29, owner) nothing snaps off: when a skill's light ends (or drops a level) it keeps its last strength and fades
    // to the new one over a second and a half (g.abilOutK, multiplied into every light the skills draw)
    if (L0 >= 2 && !g.lhOn) g.lhAt = g.time;
    g.lhOn = L0 >= 2;
    // (7.6.31, owner) Pharos Heart (light 3 and over): its beams sweep and the light pulses for its first 10 s only, then
    // both ease away (a second and a half) and its steady light stays to the end; the Lighthouse keeps both throughout
    {
      const since = g.time - (g.lhAt ?? g.time),
        /* (10.27.0, owner: the turning beams "should fade out or disappear after use its quite annoying as is... other mythics and
           light skills should take note") every light skill's beams and pulse are its opening only: gone by four and a half
           seconds, its steady light staying (they ran ten seconds on Pharos and for good on the Lighthouse) */
        k3 = 1 - smoothstep(2, 4.5, since);
      /* (7.7.2, owner) the beams fade away slowly, over five seconds, never cut */ g.beamK = k3;
      g.pulseK = k3;
    }
    // (10.26.3, owner: a cast's light "dims then snaps to bright") it did not fade "to the new one": when a Heart's bright
    // light ended with its own dimmer glow still under it (Pharos 3.2 over the Heart's 1.6), the light went all the way
    // down to nothing over a second and a half and then the dimmer one came on at full strength in one frame. Now the
    // brighter light comes down nearly to nothing, the dimmer one takes its place there at the same low strength, and
    // comes up to its own over about a second: down and up, and never in a step. (Handing over part of the way down was
    // tried: the two lights reach different distances, so at any strength worth seeing the change showed as a drop.)
    const hold = g.abilLightHold || 0;
    if (L0 > hold || (L0 === hold && !g.abilRise)) {
      g.abilLightHold = L0;
      g.abilOutK = 1;
      g.abilLight = L0;
      g.abilRise = false;
    } else if (L0 === hold) {
      g.abilOutK = Math.min(1, (g.abilOutK ?? 1) + dt / 1.2);
      g.abilLight = L0;
      if (g.abilOutK >= 1) g.abilRise = false;
    } else {
      const floor = L0 > 0 ? 0.1 : 0;
      g.abilOutK = Math.max(floor, (g.abilOutK ?? 1) - dt / 1.5);
      g.abilLight = hold;
      if (g.abilOutK <= floor) {
        g.abilLightHold = L0;
        g.abilLight = L0;
        g.abilOutK = L0 > 0 ? floor : 1;
        g.abilRise = L0 > 0;
      }
    }
  }
  {
    const lh = !!(anyW((D) => D.light >= 2) && (g.lightFade ?? 1) > 0.5);
    if (document.documentElement.classList.contains('lighthouse') !== lh) document.documentElement.classList.toggle('lighthouse', lh);
  } /* (5.16.0) Lighthouse: the HUD comes to life */
  g.netRange = gear(profile, 'net').range || 1.2;
  g.wardOn = anyW((D) => D.ward && !D.tide); // (7.3.0) these two had slipped into the comment above: the Lighthouse never kept hunters off
  {
    g.chargeTick = (g.chargeTick || 0) - (g.realDt || dt);
    if (g.chargeTick <= 0 && profile) {
      g.chargeTick = 1;
      if (
        growCharges(
          kitOf(profile).items,
          Date.now(),
          atSurface() ? new Set([kitOf(profile).on.ability, kitOf(profile).on.ability2, kitOf(profile).on.ability3].filter(Boolean)) : new Set()
        )
      ) /* (7.35.0, owner) only out of the dive: in the water every scroll's clock holds, as one in the locker does */ {
        saveProfile(profile);
        ui.inventoryOpen && ui.inventoryOpen() && ui.renderInventory();
      }
    }
  } // (7.6.30, owner) charges grow by themselves
  if (g.echoT > 0) g.echoT = Math.max(0, g.echoT - dt);
  // (7.6.70, owner) the echo keeps listening as he moves: every couple of seconds, once he has gone a quarter of its reach
  // from where it last listened, it finds what is round him now and lets go of what is far behind (it found them once)
  if (g.echoT > 0 && g.echoC && g.echoLv && !g.bloodT) {
    g.echoScanT = (g.echoScanT || 0) + dt;
    const m0 = g.earl.inSub ? g.sub : g.earl,
      sh = [0.4, 0.6, 0.8, 1][Math.min(4, g.echoLv) - 1],
      R = ECHO[Math.min(4, g.echoLv)].r;
    void sh;
    if (!g.echoFrom) g.echoFrom = { x: m0.x, y: m0.y };
    if (g.echoScanT > 2 && Math.hypot(m0.x - g.echoFrom.x, m0.y - g.echoFrom.y) > R * 0.25) {
      g.echoScanT = 0;
      g.echoFrom = { x: m0.x, y: m0.y };
      g.echoC = g.echoC
        .filter((C) => C.fish || Math.hypot(C.x - m0.x, C.y - m0.y) < R * 1.1)
        .concat(
          g.fauna
            .echoContacts(m0.x, m0.y, R, [0, 2, 3, 4, 5][Math.min(4, g.echoLv)], [0, 0, 0.12, 0.15, 0.18][Math.min(4, g.echoLv)])
            .filter((C) => echoHears(g.echoLv, C.rk, g.echoKey + ':' + C.x.toFixed(1)))
        );
      if (g.echoC.length > 40) g.echoC = g.echoC.slice(-40);
    }
  }
  if (!(g.echoT > 0)) {
    g.echoFrom = null;
    g.echoScanT = 0;
  }
  // (7.6.30) a far contact becomes the real animal once he comes near it (just past the view), swimming where it was found
  if (g.echoC && g.echoC.length) {
    const cm = renderer.cam;
    for (const C of g.echoC) {
      if (C.fish || !cm) continue;
      if (Math.abs(C.x - cm.x) < cm.w * 0.9 && Math.abs(C.y - cm.y) < cm.h * 1.2) {
        const f = g.fauna.makeFish(C.sp, C.x, C.y, Math.random() < 0.5 ? -1 : 1, g.fauna.groupId++, true);
        if (f) {
          f.devKeep = false;
          g.fauna.list.push(f);
          C.fish = f;
        }
      }
    }
    for (const C of g.echoC)
      if (!C.fish && C.vx != null) {
        C.x += C.vx * dt;
        C.y += C.vy * dt;
        const fl = g.world.floorAt(C.x);
        if (C.y < 6 || C.y > fl - 6) {
          C.vy = -C.vy;
          C.y = clamp(C.y, 6, fl - 6);
        }
        if (C.x < SEA_X0 + 12 || C.x > 4940 || fl < 12) C.vx = -C.vx;
      } // (7.9.22, owner) a far contact swims on: the radar finds it where it is now
    for (const C of g.echoC)
      if (C.fish && !C.fish.dead && !g.fauna.list.includes(C.fish)) {
        C.x = C.fish.x;
        C.y = C.fish.y;
        C.fish = null;
      } // left behind: a contact again
    g.echoC = g.echoC.filter((C) => !(C.fish && C.fish.dead));
    if (!(g.echoT > 0)) g.echoC = null;
  }
  if (g.echoSweep != null) {
    g.echoSweep += dt;
    if (g.echoSweep > 3) g.echoSweep = null;
  } // (5.16.0) Echo's sweep over the whole screen, 3 s
  if (g.subGuardT > 0) g.subGuardT = Math.max(0, g.subGuardT - dt);
  // Tidewarden: the red washes to blue, the thing's light turns blue, it freezes, fades, and is gone for 5 minutes
  if (g.tideFx) {
    const T = g.tideFx,
      ent = g.entity;
    T.t += dt;
    // (7.7.3, owner) the blue wave: it is held a moment as its light turns blue, then turns and swims off at 20 m/s
    // (entity.js flee); the red goes out of the water with it. It is never taken off the map
    if (ent && !T.sent) {
      ent.frozen = T.t < 1.2;
      ent.tideBlue = Math.min(1, T.t / 1.2);
    }
    if (T.t >= 1.2 && g.bloodT > 2) g.bloodT = 2; /* (7.7.2, owner) the blue wave ends Bloodmoon's red too (it fades out over 2 s) */
    if (T.t >= 1.2 && !T.sent && ent) {
      T.sent = true;
      ent.frozen = false;
      ent.marked = false;
      if (T.warp) {
        ent.tideBlue = 0;
        wardAway(ent);
      } else ent.flee = { t: 0 };
    }
    if (T.t >= 4.2) g.tideFx = null;
  }
}
