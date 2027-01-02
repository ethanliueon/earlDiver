// (10.8.0) One step of the game (a part of js/main.js, moved here by tools/move_functions.cjs). `update` runs its stages in
// order; each stage is a function below. What one stage makes and a later one needs is carried on F (tools/split_render.cjs).
//   updateBegin   the clocks and what every mode needs
//   updatePlay    a living dive: playInput (keys and buttons), playActions (doors, jobs, repairs), playTools (the sub's
//                 call, nets, traps, the camera, catches), playQuests (quests, the tutorial, what is in reach),
//                 playBody (health, load, cold), playMove (the boat, swimming, air, pressure), playDangers (protection,
//                 hunters, the thing, what happened this step)
//   updateDying   the seconds of a death
//   updateMood    dread and the atmosphere
//   updateLife    animals, bubbles and the rest of the sea
import { nearLure, overTable, oldStock } from './oldone.js';
import { castTime, castLinger } from './skillcast.js';
import { withSlot } from './abilities.js';
import { kitOf, ITEMS } from './items.js';
import { toggleStay, updatePet } from './pets.js';
import { saveProfile, owns, gear, money, TRAPS, suitOf, flushSave } from './economy.js';
import { CHESTS } from './chests.js';
import { dist, clamp, lerp, formatTime, smoothstep } from './util.js';
import { BOAT, yardX, TRENCH, CANYON, boatDock, BOAT_MIN, BOAT_MAX, CAVE, AREA2 } from './world.js';
import { SPECIES_BY_ID } from './species.js';
import { tickGallery, tickAquarium, aquariumOf } from './aquarium.js';
import {
  activeTool,
  updateCapture,
  updateSubNet,
  useTool,
  netKinds,
  canFireSubNet,
  fireSubNet,
  NETS_SUB,
  netsOf,
  updateSpecimens,
  pressSlots,
  pressUsed,
  loadKg,
  loadSpeed,
  loadAir,
  findCatch,
  overencumbered
} from './capture.js';
import { updateArm, startArm, findArmTarget } from './arm.js';
import { updatePhoto, startPhoto, photoTarget } from './survey.js';
import { questEvent, MAIN as QUEST_MAIN, Q as questsOf, learned, questTick } from './quests.js';
import { LEGENDARY, rarityOf, canTakeLive } from './specimens.js';
import { canSetHere, updateTraps } from './traps.js';
import { gunFire, gunStep } from './squidgun.js';
import { photoXp, catchXp, MAX_LEVEL, xpNeed } from './levels.js';
import { STATION_COLLAR } from './station_draw.js';
import { dangerTick, isLit } from './deepdanger.js';
import { voiceTick } from './voice.js';
import { tickHealth, maxHealth, injuryLevel } from './health.js';
import { updateEarl, diverDrainMult, subDrainMult, subLeak } from './player.js';
import { LANTERN_RADIUS, dreadFromDistance } from './entity.js';
import { directEncounters, updateHunters } from './hunters.js';
import { squidEncounters, updateSquids } from './squids.js';
import { X0 as SEA_X0 } from './mapx.js';
import { siltTick } from './silt.js';
import { updateFloorLife } from './floorlife.js';
import { storyHulls } from './origins.js';
import { dayCycle } from './render.js';
import {
  g,
  killUpdate,
  readMove,
  keys,
  findTarget,
  patchNear,
  observeTarget,
  pressed,
  tickAbility,
  touch,
  promptFor,
  nearAngler,
  nearDave,
  nearStation,
  nearHut,
  HELD,
  interact,
  useAbility,
  profile,
  ui,
  audio,
  say,
  runTutAction,
  leaveSub,
  DECK_MIN,
  DECK_MAX,
  leaveDeck,
  hud,
  deckInput,
  ashoreInput,
  wallGate,
  westGate,
  canPlant,
  HOLD_TIME,
  repairs,
  showOldCard,
  patchWorld,
  PLANT_TIME,
  deed,
  DEED_CALM,
  storyAt,
  leaveHelm,
  omens,
  sailFind,
  dropGlow,
  spawnReleased,
  renderer,
  giveXp,
  legendPearls,
  provoke,
  tutor,
  tutDragGhost,
  refreshAir,
  storyTick,
  firstDive,
  afterTips,
  lessons,
  shown,
  nearLadder,
  hutDoor,
  syncProfile,
  sayFish,
  touchHazards,
  INJURY,
  hurt,
  dieInjury,
  iceSounds,
  placeOnDeck,
  placeAshore,
  zoneHazards,
  crushDepth,
  powerReady,
  anchorTime,
  die,
  spendPower,
  causeText,
  inCave,
  juneLamp,
  startKill,
  properName,
  withLoading,
  startRun,
  weatherWant,
  updateBubbles,
  updateDebris
} from './main.js';

export function update(dt) {
  const F = {}; /* (10.8.0) what one stage hands to the next (tools/split_render.cjs) */
  updateBegin(dt, F);
  if (F.stop) return;
  updatePlay(dt, F);
  if (F.stop) return;
  updateMood(dt, F);
  if (F.stop) return;
  updateLife(dt, F);
  if (F.stop) return;
}

export function updateBegin(dt, F) {
  g.time += dt;
  g.day = dayCycle(g.time);
  const e = g.earl,
    ent = g.entity,
    W = g.world;
  F.e = e;
  F.ent = ent;
  F.W = W;

  if (g.mode === 'menu') {
    g.dayEff = g.day.light;
    g.fx.dread = 0;
    // (5.7.0) the title is a slow dive: the clock for the camera's drift down, and for how long nothing has been touched
    if (g.menuT0 == null) {
      g.menuT0 = g.time;
      g.menuIdle0 = g.time;
    }
    e.x = BOAT.x - 12;
    e.y = 8;
    g.fauna.surfY = g.surfY;
    g.fauna.update(dt, renderer.cam, { x: -999, y: -999, speedNow: 0 }, null, 0, g.time);
    updateBubbles(dt);
    {
      F.stop = true;
      return;
    }
  }
  if (g.paused) {
    F.stop = true;
    return;
  }
  // (5.8.1) the tutorial's spotlight holds the game still until its button is pressed; the press lets it run on
  g.tutGrace = Math.max(0, (g.tutGrace || 0) - dt);
  if (g.tutFreeze && !(g.tutGrace > 0) && g.mode === 'play') {
    updateBubbles(dt);
    {
      F.stop = true;
      return;
    }
  }
}

export function updatePlay(dt, F) {
  if (g.mode !== 'play') {
    updateDying(dt, F);
    return;
  }
  playInput(dt, F);
  if (F.stop) return;
  playActions(dt, F);
  if (F.stop) return;
  playTools(dt, F);
  if (F.stop) return;
  playQuests(dt, F);
  if (F.stop) return;
  playBody(dt, F);
  if (F.stop) return;
  playMove(dt, F);
  if (F.stop) return;
  playDangers(dt, F);
  if (F.stop) return;
}

export function playInput(dt, F) {
  const { e, ent, W } = F;
  F.e = e;
  F.ent = ent;
  F.W = W;

  g.survival += dt;
  if (g.kill) killUpdate(dt);
  // input
  const mv = readMove();
  F.mv = mv;
  g.lastMove = mv; // (7.11.0) the squids' drag reads his stick
  if (keys.has('f')) {
    HELD.f += dt;
    if (e.inSub && HELD.f > 0.6 && HELD.f - dt <= 0.6) interact(null, true);
  }
  const target = findTarget();
  F.target = target;
  g.anyTarget = !!target || !!g.obsTarget || patchNear() >= 0; // (7.4.4) anything in reach: the pet's Stay never takes the button from it
  // (5.5) the observe button (touch): the nearest animal in reach not yet in the journal, and its press
  g.obsTarget = observeTarget();
  // (5.5.3) the sprint button: a tap locks sprinting on (it costs air faster, as ever), another tap or letting go of the
  // stick for a moment ends it; never in the sub or on deck
  // (5.7.1) the sub's leave button: always works (the tutorial's own leave step, if it is the one asked)
  // (5.9.0) the ability: fired from the arc's button (key 'ability'), run each frame
  if (pressed.has('ability')) {
    pressed.delete('ability');
    useAbility();
  }
  if (g.casting) {
    const c = g.casting;
    if (g.kill || g.prisoner || g.wake) g.casting = null;
    else if (g.time - c.t0 >= castTime(c.tier)) {
      g.casting = null;
      g.castBreak = { ...c, at: g.time };
      g.castFire = true;
      try {
        if (c.slot > 1) withSlot(g, profile, kitOf(profile), c.slot, useAbility);
        else useAbility();
      } finally {
        g.castFire = false;
      }
    }
  } // (9.13.1) the cast's end: the skill itself
  if (g.castBreak && g.time - g.castBreak.at > castLinger(g.castBreak.tier)) g.castBreak = null;
  for (const n of [2, 3])
    if (pressed.has('ability' + n)) {
      pressed.delete('ability' + n);
      if (kitOf(profile).on['ability' + n]) withSlot(g, profile, kitOf(profile), n, useAbility);
    } // (7.6.71, owner) each skill slot its own button (the swap chip is gone)
  if (pressed.has('slotempty')) {
    pressed.delete('slotempty');
    if (!(ui.inventoryOpen && ui.inventoryOpen())) ui.toggleInventory && ui.toggleInventory();
  } // (7.6.71, owner) an empty skill button opens the bag
  tickAbility(dt);
  if (pressed.has('petstay')) {
    pressed.delete('petstay');
    if (g.anyTarget) {
      /* (7.4.4) something else claimed the button this frame: that, not the pet */ pressed.add(g.obsTarget && !target ? 'obs' : 'f-tap');
    } else {
      const r = toggleStay(g);
      if (r) {
        audio.ready && audio.uiSoft && audio.uiSoft();
        say(r === 'stay' ? 'Stay' : 'Follow', 'pet');
        saveProfile(profile);
      }
    }
  } // (7.3.9) the pet's Stay / Follow, on the action arc
  if (pressed.has('leavesub')) {
    pressed.delete('leavesub');
    if (e.inSub) {
      if (!(g.tutAction && g.tutAction.id === 'leavesub' && runTutAction('leavesub'))) leaveSub();
    }
  }
  // (5.7.5) the arc's own jobs aboard: Dive in (over the nearer rail) and Out on deck (from the cabin)
  if (pressed.has('divein')) {
    pressed.delete('divein');
    if (g.aboard && !ui.cabinOpen() && !g.helm) {
      const A = g.aboard,
        mid = (DECK_MIN + DECK_MAX) / 2;
      leaveDeck(A.x >= mid ? 1 : -1);
    }
  }
  if (pressed.has('outdeck')) {
    pressed.delete('outdeck');
    if (ui.cabinOpen()) ui.toggleCabin(false);
  }
  if (pressed.has('sprinton')) {
    pressed.delete('sprinton');
    if (!g.sprintLock) pressed.add('sprint');
  } // (5.7.0) a thumb slid onto the sprint button
  if (pressed.has('sprint')) {
    pressed.delete('sprint');
    g.sprintLock = !g.sprintLock;
    g.sprintIdle = 0;
    if (g.sprintLock && !profile.tipSprintBtn) {
      profile.tipSprintBtn = true;
      saveProfile(profile);
      /* (7.10.6) no line: sprinting costs no air on a phone */ void 0;
    }
  }
  if (g.sprintLock) {
    if (e.inSub) g.sprintLock = false;
    else {
      g.sprintIdle = touch && touch.vec.on ? 0 : (g.sprintIdle || 0) + dt;
      if (g.sprintIdle > 1.2) g.sprintLock = false;
    }
  }
  if (touch) touch.lock = !!g.sprintLock;
  // (5.6) the swap chip on the big button: the next tool owned into the hand (as its key would)
  if (pressed.has('swap')) {
    pressed.delete('swap');
    const owned = ['net'].concat(owns(profile, 'camera') ? ['cam'] : []);
    /* (5.9.6) net and camera only: traps are used from the bag */ const cur = g.toolSel === 'none' || g.toolSel === 'trap' ? 'net' : g.toolSel;
    const nx = owned[(owned.indexOf(cur) + 1) % owned.length];
    pressed.add({ net: '1', cam: '2', trap: '3' }[nx]);
  }
  if (pressed.has('obs')) {
    pressed.delete('obs');
    const ot = g.obsTarget || observeTarget();
    if (ot) interact(ot, false);
  }
  g.prompt = promptFor(target);
  // (5.6.4) where the thing F acts on is, so its button can sit beside it (not over Earl)
  g.fAnchor = target
    ? target.kind === 'board'
      ? { x: g.sub.x, y: g.sub.y }
      : target.kind === 'pickup'
        ? { x: target.p.x, y: target.p.y }
        : target.kind === 'trap'
          ? { x: target.t.x, y: target.t.y - 0.5 }
          : null
    : null;
  const atAngler = nearAngler(),
    atDave = !atAngler && nearDave(),
    atStation = !atAngler && !atDave && nearStation(),
    atHut = !atAngler && !atDave && !atStation && nearHut();
  F.atAngler = atAngler;
  F.atDave = atDave;
  F.atStation = atStation;
  F.atHut = atHut;
  e.atHut = atHut && !e.inSub;
  g.atLure = !atDave && !atStation && nearLure(e.x, e.y, e.inSub ? 6 : undefined); // (6.1.8) her lure: the way into what she has
  // (5.7.1) the hand in the sub: the stores, Dave, the old one's table
  g.subHandF = !!(e.inSub && (atDave || atStation || atHut || overTable(e.x, e.y)));
  if (atStation) {
    g.prompt = "F  Finn's Station" + (e.inSub ? '   ·   hold F  Leave sub' : ''); // (9.9.0, owner) the shop is Finn's Station
    if (!profile.stationFound) {
      profile.stationFound = true;
      saveProfile(profile);
      hud.toast('A research station, lit up on the summit', 'big');
      hud.hint("Finn's Station sells to visiting divers. The Margaret's yard now has more for the sub");
    }
  }
  if (atDave) g.prompt = "F  Dave's Haul" + (e.inSub ? '   ·   hold F  Leave sub' : '');
  if (atHut) g.prompt = "F  Margaret's Hut" + (e.inSub ? '   ·   hold F  Leave sub' : ''); // (9.9.0)
  // (3.0.0) the old one trades no more: her things lie on the table below her
  g.oldHover = overTable(e.x, e.y); // (9.6.0) the lure no longer stands in front of her things
  g.oldWas = !!g.oldHover; // (7.37.0) at the Old One's table: the story's trades // (6.1.8) at her lure, the lure
  if (g.oldHover) {
    const st = oldStock(profile),
      H = g.oldHover;
    if (H.kind === 'item') {
      const it = st.items[H.i];
      g.prompt = it ? `F  Look at the ${ITEMS[it.id].name}` : '';
    } else g.prompt = `F  Look at the ${CHESTS[H.key].name}`;
    if (e.inSub) g.prompt += '   ·   hold F  Leave sub';
  }
  /* (9.6.0, owner: the Old One "is never a shop") its lure opens no list of wares any more: its things lie on the stone table, each observed where it lies (a tap, or the hand over it) */
  if (atAngler && !g.caveMet) g.caveMet = true;
}

export function playActions(dt, F) {
  const { e, mv, target, atAngler, atDave, atStation, atHut } = F;
  // in the submersible the prompt stays out of the way: hidden while moving, and gone after
  // 5 s of the same text (it comes back when something new is in reach or the sub stops again)
  // (only the sub's own reminder, F to leave / T for the tank room, hides like that: something in
  // reach, to collect or observe, is always shown)
  if (e.inSub) {
    if (g.prompt !== g.promptText || (g.subMoving && e.speedNow < 0.5)) {
      g.promptText = g.prompt;
      g.promptT = 0;
    }
    g.subMoving = e.speedNow >= 0.5;
    g.promptT = (g.promptT || 0) + dt;
    if (!target && !atAngler && !atDave && (g.subMoving || g.promptT > 5)) g.prompt = null;
  } else {
    g.promptText = null;
    g.promptT = 0;
  }
  // aboard the Margaret (2.4.0): the stern ladder, walking the deck, the stations
  deckInput(dt, mv);
  ashoreInput(dt, mv); // (7.4.17)
  wallGate(dt); // (7.8.0)
  westGate(dt); // (8.11.0)
  // seabed materials have to be worked loose: hold F (or the right mouse button), one at a time
  const holding = keys.has('f');
  const planting = canPlant(target);
  const holdJob = !planting && target && target.kind === 'pickup' && HOLD_TIME[target.p.type];
  if (holdJob && holding) {
    if (!g.pry || g.pry.p !== target.p) g.pry = { p: target.p, t: 0 };
    g.pry.t += dt;
    if (g.pry.t >= HOLD_TIME[target.p.type]) {
      g.pry = null;
      interact(target, false);
    }
  } else g.pry = null;
  // (5.6.3) on a touch screen a hole is tapped to mend it: he works at it while he stays by it, until it is done
  g.patchMarks =
    !e.inSub && !g.sub.imploded && (g.sub.patches || []).length && dist(e.x, e.y, g.sub.x, g.sub.y) < 14
      ? g.sub.patches.map((q) => patchWorld(g.sub, q))
      : null;
  if (g.repairTap != null) {
    const n = (g.sub.patches || []).length;
    if (e.inSub || !n || n < g.repairTapCount || !g.patchMarks || g.repairTap >= n) g.repairTap = null; // that hole is mended (or he left)
  } else g.repairSaid = false;
  repairs(dt, target, keys.has('r') || (g.repairTap != null && patchNear() >= 0)); // mending the hull: hold R at a damaged patch (outside)
  // planting a coral fragment on bare shallow seabed
  if (planting && holding) {
    g.plant = (g.plant || 0) + dt;
    if (g.plant >= PLANT_TIME) {
      g.plant = 0;
      g.inv.coral--;
      const sp = SPECIES_BY_ID[[126, 127, 128, 179][Math.floor(Math.random() * 4)]];
      g.world.statics.push({ sp, x: e.x, y: g.world.floorAt(e.x), scale: 0.5, phase: Math.random() * 6, flip: 1 });
      g.world.staticsVer = (g.world.staticsVer || 0) + 1;
      deed(DEED_CALM.plant, 'The coral takes hold.');
    }
  } else g.plant = 0;
  if (pressed.has('f-tap') && g.storyNear && !ui.storyTalkOpen()) {
    pressed.delete('f-tap');
    storyAt(g.storyNear.who);
  } // (8.2.0) a person of the story, within reach
  if (pressed.has('f-tap') && g.oldHover) showOldCard(g.oldHover);
  else if (pressed.has('f-tap') && atDave) {
    if (!ui.daveTalkOpen() && !ui.storyTalkOpen() && !storyAt('dave')) ui.daveTalk();
  } // (6.5.4) he speaks at his door first; (7.37.0) the story first, when Dave has some
  else if (pressed.has('f-tap') && atHut) {
    if (!ui.storyTalkOpen()) ui.toggleCatalog(true, 'bayside');
  } // (9.9.0) Margaret's Hut, at its door
  else if (pressed.has('f-tap') && g.atGate) {
    pressed.delete('f-tap');
    if (!ui.storyTalkOpen()) g.gateGo = true;
  } // (9.15.4) Sunken Sand's gateway: in to the hall
  else if (pressed.has('f-tap') && atStation) {
    if (!ui.storyTalkOpen() && !storyAt('kade')) ui.toggleCatalog(undefined, 'station');
  } // (7.37.0) Kade first, when he has something
  else if (pressed.has('f-tap') && !holdJob && !planting) interact(target, false);
  else if (pressed.has('f-tap') && holdJob && (g.holdTipT || 0) < g.time - 2.5) {
    g.holdTipT = g.time;
    const nm = target.p.type === 'clam' ? 'the clam' : 'it';
    hud.toast(`Hold the hand button to pry ${nm} loose`, 'note');
  } /* (7.4.27, owner) a quick tap on something that needs holding said nothing */
  if (pressed.has('l') && (g.aboard || g.helm)) {
    g.sub.lightsOn = !g.sub.lightsOn;
  } // (4.0.0) aboard the Margaret: the sub's lights, quietly
  else if (pressed.has('l')) {
    g.lampFlashT = g.time;
    if (e.inSub) {
      g.sub.lightsOn = !g.sub.lightsOn;
      e.lampWanted = g.sub.lightsOn;
    } // outside, only his own lamp: the sub keeps its lights as they were
    else {
      const was = e.lampOn || (e.y <= 1 && !e.lampAuto && e.lampWanted);
      e.lampAuto = false;
      e.lampWanted = !was;
    }
    hud.toast(e.inSub ? (g.sub.lightsOn ? 'Lights on' : 'Lights off') : e.lampWanted ? 'Headlamp on' : 'Headlamp off');
  }
  if (pressed.has('u') && !g.aboard && !e.inSub && Math.abs(e.x - BOAT.x) < 14 && e.y < 4) {
    if (ui.anyOpen()) ui.closeAll();
    else ui.openShop('sell', e.inSub ? ['sell', 'sub'] : ['sell']);
  } // (4.11.1) the Margaret: Sell (U) and the yard (P); supplies and the aquarium are online
  if (pressed.has('t')) {
    if (e.inSub && !g.sub.imploded) ui.toggleTank();
    else hud.toast('The tank room is in the sub', 'warn');
  }
  // the helm: drive the Margaret along the surface (the docked sub rides in its cradle)
  if (pressed.has('b')) ui.toggleInventory();
  if (pressed.has('store')) ui.toggleStore(); // (6.4.0)
  if (pressed.has('cashshop')) {
    ui.storeTab = 'coins';
    ui.toggleStore(true);
    const st = document.getElementById('store');
    if (st && ui.pearlPage) st.innerHTML = ui.pearlPage();
  } // (7.6.72, owner) the + by the money: money for pearls
  if (pressed.has('pearlshop')) {
    ui.toggleStore(true);
    ui.storeTab = 'pearls';
    const st = document.getElementById('store');
    if (st && ui.pearlPage) st.innerHTML = ui.pearlPage();
  } // (7.6.71, owner) the + by the pearls: the shop's pearls page
  if (pressed.has('events')) ui.toggleEvents();
  // (4.0.0) the shipyard: part of the Margaret, opened with P anywhere aboard her (deck, cabin, wheel) or
  // alongside her (in the water at her side, or in the sub in her cradle)
  if (pressed.has('p')) {
    if (!e.inSub && Math.abs(e.x - yardX()) < 8 && e.y < 3.2) {
      audio.ready && audio.click();
      ui.openShop('sub', ['sub']);
    } else hud.showFps = !hud.showFps;
  } // (4.12.0) the yard at the Margaret; anywhere else, the frame counter
  if (pressed.has('v') && g.helm) {
    leaveHelm();
    audio.ready && audio.click();
  } // (the helm is taken aboard, at the wheel)
  if (pressed.has('r')) {
    // a backup air tank, plumbed into the cabin: the air bank fills to full
    if (!e.inSub || g.sub.imploded) {
      if (patchNear() < 0 && !g.sub.imploded && (g.sub.patches || []).length) hud.toast('Swim to a hole in the hull and tap it', 'warn');
    } else if (!g.items.airTank) hud.toast('No backup air tanks', 'warn');
    else if (g.tankFit) {
      /* already being connected */
    } else if (g.sub.o2 >= g.sub.o2Max - 1) hud.toast('The cabin air is full');
    else {
      g.tankFit = 0.001;
      g.tankClank = 0;
      audio.ready && audio.click();
    } // three seconds to connect it (see repairs)
  }
}

export function playTools(dt, F) {
  const { e, ent, W } = F;
  if (pressed.has('e')) {
    // the necklace is only a light now: on and off, never used up
    // (4.0.0) a glow stick: snapped, it burns warm amber for 90 s and is spent. In the sub it lights the
    // cabin and the water round the hull; he takes it out with him when he leaves.
    if (!g.aboard) dropGlow(); // (5.17.1) snapped and let go where he is
  }
  g.airMul = 1;
  g.luck = 0;
  g.stillMul = 1;
  // the legendary moment: the first sight of a legend on this dive. The music falls away, a pale
  // light comes up on it for a few seconds, and its name: something to remember.
  if (g.markGuide && Math.hypot(g.markGuide.x - e.x, g.markGuide.y - e.y) < 8) {
    hud.toast(`Arrived: ${g.markGuide.name}`);
    g.markGuide = null;
  } // (4.10.0) a followed marker, reached
  if (g.devGuide) {
    const c = g.devGuide.c;
    if (c.dead || c.legendSeen || !g.fauna.list.includes(c) || Math.hypot(c.x - e.x, c.y - e.y) < 6) g.devGuide = null;
  } // (4.9.0) the developer's trail ends at the legend
  if (g.legend) {
    g.legend.t += dt;
    if (g.legend.t > 8 || g.legend.c.dead) g.legend = null;
  } else {
    for (const c of g.fauna.list) {
      if (c.legendSeen || c.dead || !LEGENDARY.has(c.sp.id)) continue;
      if (Math.hypot(c.x - e.x, c.y - e.y) > 16) continue;
      c.legendSeen = true;
      g.legend = { c, t: 0 };
      const P = g.profile,
        met = (P.legends = P.legends || {});
      met[c.sp.id] = (met[c.sp.id] || 0) + 1;
      saveProfile(P);
      audio.ready && audio.legend && audio.legend();
      break;
    }
  }
  // a quiet milestone: the first time down on the floor of the hadal trench
  if (e.y > 4600 && e.x > TRENCH.x0 && e.x < TRENCH.x1 && !(g.profile.marks || {}).trench) {
    g.profile.marks = Object.assign(g.profile.marks || {}, { trench: true });
    saveProfile(g.profile);
  }
  if (e.y > 5050 && !(g.profile.marks || {}).pit) {
    g.profile.marks = Object.assign(g.profile.marks || {}, { pit: true });
    saveProfile(g.profile);
  }
  // back at the boat after being out on a dive: music
  if (e.y > 30) g.awayFromBoat = true;
  if (g.awayFromBoat && Math.abs(e.x - BOAT.x) < 20 && e.y < 3) {
    g.awayFromBoat = false;
    audio.cue && audio.cue('home');
  }
  // the aquarium's day: tickets in, upkeep out
  tickGallery(profile, dt);
  for (const d of Object.values(aquariumOf(profile).display))
    if (d.justFamous) {
      d.justFamous = false;
      saveProfile(profile);
      hud.toast(`${d.name || 'Your ' + SPECIES_BY_ID[d.id].name.toLowerCase()} is Famous now`, 'big');
    }
  // released fish: each dive they are found again where they were let go
  if ((profile.released || []).length && (g.relCheckT = (g.relCheckT || 0) - dt) <= 0) {
    g.relCheckT = 1;
    for (const r of profile.released) {
      const c = g.fauna.list.find((q) => q.pet === r);
      if (!c && Math.abs(r.x - e.x) < 60 && Math.abs(r.y - e.y) < 40) spawnReleased(r);
      if (c && Math.hypot(c.x - r.x, c.y - r.y) > 14) {
        c.vx += Math.sign(r.x - c.x) * 0.4;
        c.dir = Math.sign(r.x - c.x) || 1;
        c.tDepth = r.y;
      }
    }
  }
  const day = tickAquarium(profile, dt);
  if (day) {
    saveProfile(profile);
    hud.toast(`Aquarium: ${day.visitors} visitors · +${money(day.income, false)}`, 'note');
  }
  // the very bottom, the first time: it shows itself, and lets him go
  if (!profile.met && e.y > 3850 && W.floorAt(e.x) - e.y < 40 && !g.reveal) {
    g.reveal = { t: 0 };
    profile.met = true;
    saveProfile(profile);
    ent.marked = false;
    ent.attn = 0;
    ent.state = 'roam';
    audio.ready && (audio.tone(30, 9, 0.6, 'sine', 0, 22), audio.groan(0.25));
  }
  // calling the submersible: tap C to call (or stop) it, hold C to send it back to the dock
  const ap = g.autopilot;
  F.ap = ap;
  if (keys.has('c')) {
    HELD.c += dt;
    if (HELD.c > 0.6 && HELD.c - dt <= 0.6 && !e.inSub && !g.sub.imploded && !g.sub.docked) {
      ap.sendHome(g);
      hud.toast('The sub turns for home');
      audio.ready && audio.click();
    }
  }
  if (pressed.has('c-tap')) {
    if (e.inSub && g.homeRun) {
      g.homeRun = false;
      ap.cancel();
      hud.toast('Autopilot off');
    } else if (e.inSub && g.sub.docked) hud.toast('Already at the boat');
    else if (e.inSub) {
      g.homeRun = true;
      ap.sendHome(g);
      hud.toast('Autopilot: heading home');
      hud.hint('It steers itself to the boat using less air. Tap the autopilot button to take the helm back');
      audio.ready && audio.sonar(0.05);
    } else if (g.sub.imploded)
      hud.toast('The sub is lost: surface to get it back', 'warn'); // (7.4.22)
    else if (ap.state === 'coming') {
      ap.cancel();
      g.sub.vx *= 0.5;
      hud.toast('Sub stopped');
    } else {
      ap.call(g);
      hud.toast(`Calling the sub · ${Math.round(dist(e.x, e.y, g.sub.x, g.sub.y))} m`);
      audio.ready && audio.sonar(0.05);
    }
  }
  if (e.inSub && ap.state !== 'idle' && !g.homeRun) ap.cancel();
  if (!e.inSub) g.homeRun = false;
  // the way home: the autopilot steers; anything that needs a pilot hands her back
  if (g.homeRun) {
    const steer = false; // steering no longer takes over: only C does
    const why = g.subHit
      ? 'Something hit the hull: autopilot off'
      : g.threat
        ? 'Something is coming: autopilot off'
        : g.fx.dread > 0.05 || (ent.marked && (ent.dist ?? 999) < 220)
          ? 'Something is near: autopilot off'
          : null;
    if (why) {
      g.homeRun = false;
      ap.cancel();
      hud.toast(why, steer ? '' : 'warn');
    } else {
      const r2 = ap.update(g, dt, 1);
      if (r2 === 'docked') {
        g.homeRun = false;
        audio.cue && audio.cue('home');
        g.homeFx = { t: 0 }; /* (7.6.22, owner) no "Home" over her */
      } // (7.4.0, owner) home: the sub's rim glows, the view leans in and out
    }
  }
  g.subHit = false;
  // catching: 1 / 2 pick the net or the slurp gun, Space uses it
  // the net's button picks it up; again puts it away (hands free)
  const pick = (sel, msg) => {
    if (g.toolSel === sel) {
      g.toolSel = 'none';
      g.capture = null;
      hud.toast('Hands free');
    } else {
      g.toolSel = sel;
      hud.toast(msg);
    }
  };
  if (pressed.has('1')) pick('net', gear(profile, 'net').name);
  const tool = activeTool(g);
  F.tool = tool;
  if (keys.has(' ') && g.aboard && g.toolSel === 'trap' && !g.trapDeckSaid) {
    g.trapDeckSaid = true;
    hud.toast('Traps are set in the water, at the surface', 'warn');
  } // (claude-polish) on deck Space did nothing at all
  if (!keys.has(' ')) g.trapDeckSaid = false;
  if (pressed.has(' ') && !e.inSub && g.toolSel === 'trap') {
    // at the surface: open the depth meter (setting happens there; the Space that set it is ignored)
    if (!ui.trapSetOpen() && performance.now() - (ui.tsClosedAt || 0) > 400) {
      const msg = canSetHere(g);
      if (msg) hud.toast(msg, 'warn');
      else ui.openTrapSet();
    }
  } else if (pressed.has(' ') && !e.inSub && tool.kind === 'net' && tool.def && tool.def.gun) {
    // (8.4.0) the big button fires the Squid Gun: at the nearest squid, or straight out
    if (g.aboard || g.ashore) audio.ready && audio.uiSoft && audio.uiSoft();
    else if (gunFire(g, null)) audio.ready && audio.uiSoft && audio.uiSoft();
    else audio.ready && audio.click && audio.click();
  } else if (pressed.has(' ') && !e.inSub) {
    if (tool.kind === 'cam') {
      if (!g.photo) {
        const why = startPhoto(g);
        if (why) hud.toast(why, 'warn');
        else audio.ready && audio.click();
      }
    } else if (tool.kind === 'none') {
      if (tool.noNet) {
        hud.toast('No net: put one on in the bag', 'warn');
        audio.ready && audio.uiSoft && audio.uiSoft();
      } /* hands free: nothing to use */
    } else {
      const msg = useTool(g);
      if (!msg && profile && !profile.tutNetUsed && tool.kind === 'net') {
        profile.tutNetUsed = true;
        saveProfile(profile);
      }
      /* (7.7.0, owner) he knows the net now */ if (msg) hud.toast(msg, 'warn');
      else if (g.capture && g.capture.t === 0) audio.ready && audio.whoosh && audio.whoosh(0.25);
    }
  } else if (pressed.has(' ') && e.inSub && !g.armGame && !g.homeRun) {
    if (!owns(profile, 'arm')) hud.toast('The claw needs hydraulics', 'warn');
    else {
      const msg = startArm(g);
      if (msg) hud.toast(msg, 'warn');
      else audio.ready && audio.ram && audio.click();
    }
  }
  // the arm: Space again closes the claw
  const armEv = updateArm(g, dt, pressed.has(' ') && g.armGame && g.armGame.phase === 'grip' && g.armGame.t > 0.05);
  if (armEv && armEv.type === 'armCatch') {
    hud.toast(armEv.crushed ? `The ${armEv.name.toLowerCase()} was gripped too hard` : `${armEv.name} caught`, armEv.crushed ? 'warn' : 'note');
    const sp = armEv.sp;
    if (!g.journal.has(sp.id)) {
      g.journal.set(sp.id, { depth: Math.round(e.y), time: g.survival, at: Date.now() });
      ui.journalDirty = true;
    }
    if (!(profile.caught || []).includes(sp.id)) {
      profile.caught = [...(profile.caught || []), sp.id];
    }
    profile.journal = [...g.journal.entries()];
    saveProfile(profile);
  } else if (armEv && armEv.type === 'armMiss') hud.toast(`The ${armEv.name.toLowerCase()} slips out of the claw`);
  if (!e.inSub && g.armGame) g.armGame = null;
  {
    const gev = gunStep(g, dt);
    if (gev === 'launch') {
      audio.ready && audio.thud && audio.thud(0.5);
      navigator.vibrate && navigator.vibrate(18);
    } else if (gev === 'hit') {
      audio.ready && audio.thud && audio.thud(0.8);
      navigator.vibrate && navigator.vibrate([10, 30, 24]);
    }
  } /* (8.4.0) */
  omens(dt); // (6.8.0)
  sailFind(); // (6.8.1)
  for (const ev of updateTraps(g, dt, renderer.cam)) {
    if (ev.type === 'stowed') {
      hud.toast(`${TRAPS[ev.trap.type].name} back aboard`);
      audio.ready && audio.thud && audio.thud(0.25);
    } else if (ev.type === 'settled') hud.toast(`${TRAPS[ev.trap.type].name} set at ${ev.trap.depth} m${ev.trap.onBottom ? ', on the bottom' : ''}`);
    else if (ev.type === 'done') {
      hud.toast(`Your ${TRAPS[ev.trap.type].name.toLowerCase()} is full: ${ev.trap.catch.length} waiting in it`, 'note');
      saveProfile(profile);
    }
  }
  if (g.capture && (g.capture.kind === 'tag' || g.capture.kind === 'cam')) {
    g.capture.t += dt;
    if (g.capture.t >= g.capture.dur) g.capture = null;
  }
  g.camFlash = Math.max(0, g.camFlash - dt * 5);
  // (5.0) the camera: an exposure in progress, and the picture when the shutter closes
  const ph = updatePhoto(g, dt);
  if (ph) {
    audio.ready && audio.click();
    if (ph.empty) hud.toast('Nothing in frame');
    else {
      const pic = {
        key: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36),
        sk: ph.sk,
        id: ph.sp.id,
        name: ph.name,
        q: ph.q,
        grade: ph.grade,
        value: ph.value,
        first: ph.first,
        again: ph.again,
        dist: ph.frame ? Math.round(ph.frame.d * 10) / 10 : null,
        at: Math.round(e.y),
        img: renderer.snapshot(ph.frame, 1 - ph.sharp)
      };
      g.photos.push(pic);
      profile.roll = g.photos.slice();
      if (!(profile.photoed || []).includes(ph.sp.id)) profile.photoed = [...(profile.photoed || []), ph.sp.id];
      saveProfile(profile); // (7.4.16) every kind ever photographed: an Exclusive pet's unlock
      audio.calmBoost && audio.calmBoost(0.08);
      hud.toast(ph.again ? `${ph.name}: this one is photographed already` : `${ph.name} · ${ph.grade}`, 'note'); // (5.10.10)
      questEvent(profile, 'photo', { id: ph.sp.id, depth: e.inSub ? g.sub.y : e.y }); // (7.37.0) its depth, for the story's deep photographs
      if (!ph.again) giveXp(photoXp((rarityOf(ph.sp) || {}).id, e.y, !g.journal.has(ph.sp.id))); // (7.9.14) a photo half a catch
      if (!g.journal.has(ph.sp.id)) {
        g.journal.set(ph.sp.id, { depth: Math.round(e.y), time: g.survival, at: Date.now() });
        ui.journalDirty = true;
        profile.journal = [...g.journal.entries()];
        saveProfile(profile);
      }
    }
    if (!(g.items.film > 0)) hud.hint('Out of film: the boat sells more');
  }
  const capEvs = updateCapture(g, dt).concat(g.skillCaught ? g.skillCaught.splice(0) : []); // (7.6.6) catches by Cast and Snatch too
  for (const ev of capEvs) {
    if (ev.type === 'caught') {
      if (g.nacreT > 0 && Math.random() < 0.25) {
        profile.pearls = (profile.pearls || 0) + 1;
        saveProfile(profile);
        (g.pearlFx || (g.pearlFx = [])).push({ x: ev.x ?? g.earl.x, y: ev.y ?? g.earl.y, t: 0 });
      } // (7.6.6) Nacre; (7.6.8) a pearl rising from the catch, no words
      if (ev.spec && ev.spec.cursed)
        (g.obsLabels || (g.obsLabels = [])).push({
          c: null,
          x: ev.x ?? g.earl.x,
          y: (ev.y ?? g.earl.y) - 0.6,
          text: 'Cursed',
          rar: null,
          nameCol: '#b8402c',
          t: 0
        });
      if (ev.ambushed && !ev.extra)
        (g.obsLabels || (g.obsLabels = [])).push({
          c: null,
          x: ev.x ?? g.earl.x,
          y: ev.y ?? g.earl.y,
          text: 'Ambushed',
          rar: null,
          nameCol: '#d8d0b4',
          t: 0
        }); // (7.4.0, owner) Ambush held it still: said beside it
      if (g.toolTip && g.bubbles)
        for (let i = 0; i < 7; i++)
          g.bubbles.push({
            x: g.toolTip.x + (Math.random() - 0.5) * 0.5,
            y: g.toolTip.y + (Math.random() - 0.5) * 0.4,
            r: 0.02 + Math.random() * 0.06,
            w: Math.random() * 6,
            t: -Math.random() * 0.2
          }); // (5.8.0) a catch stirs up a few more bubbles
      const sp = ev.sp;
      questEvent(profile, 'catch', { id: sp.id, depth: ev.spec.from || e.y, alive: ev.spec.cond > 0.05 });
      // (7.9.14) by rarity times depth, a first-time species five times
      giveXp(catchXp((rarityOf(sp) || {}).id, ev.spec.from || e.y, !(profile.caught || []).includes(sp.id)));
      legendPearls(sp, ev.x, ev.y);
      // (4.3.1) the Log's 'observe' step, and he netted the fish before pressing F: a fish in the net has been
      // looked at closely enough. It goes in the journal and the step is done (the net step then has a new fish)
      if ((QUEST_MAIN[questsOf(profile).main] || {}).id === 'firstfish' && !g.journal.has(sp.id)) {
        g.journal.set(sp.id, { depth: Math.round(e.y), time: g.survival, at: Date.now() });
        ui.journalDirty = true;
        profile.journal = [...g.journal.entries()];
        saveProfile(profile);
      }
      const rr = rarityOf(sp);
      audio.calmBoost && audio.calmBoost(0.12);
      // (2.5.0: just the name, in its rarity's colour; "hurt" only when it is. The price, the pressure
      // tolerance and the bag count were too much: the bag shows on the HUD, the price at the boat)
      const hurt = ''; // (5.0) just the name: its condition is on its card
      const extra = capEvs.filter((q) => q.type === 'caught' && q.extra).length; // (the bait-ball net: more from the same school)
      if (!ev.extra) hud.toast(`${ev.name}${extra ? ` ×${extra + 1}` : ''}${hurt}`, 'rar:' + rr.col);
      audio.ready && audio.pickup();
      if (!g.journal.has(sp.id)) {
        g.journal.set(sp.id, { depth: Math.round(e.y), time: g.survival, at: Date.now() });
        ui.journalDirty = true;
      }
      if (!(profile.caught || []).includes(sp.id)) {
        profile.caught = [...(profile.caught || []), sp.id];
      }
      profile.journal = [...g.journal.entries()];
      saveProfile(profile);
    } else if (ev.type === 'missed') {
      provoke(ev.c); // (7.9.15)
      if (g.tutForce === 'miss') {
        profile.tutMissed = true;
        saveProfile(profile);
        g.tutOops = g.time;
      } // (5.6.7) said once, by the quest line and beside the fish // (4.3.2) the tutorial's first swing
      // (5.7.5) said beside the fish, not at the top of the screen
      else (g.missLabels || (g.missLabels = [])).push({ c: ev.c || null, x: ev.x ?? e.x, y: ev.y ?? e.y, t: 0 });
    } else if (ev.type === 'miss' && ev.near)
      say('Get closer'); // (7.5.0, owner) written beside him
    else if (ev.type === 'miss' && ev.why) hud.toast(ev.why[0].toUpperCase() + ev.why.slice(1), 'warn');
  }
  // the sub's trawl: N drops it, N again (or time) closes it; the winch brings it in with what it caught
  // (4.11.0) with more than one kind of net in the hatch, N asks which: two cards, pick one and it goes out
  if (pressed.has('n') && e.inSub) {
    const letOut = (tier) => {
      const why = fireSubNet(g, tier);
      if (why === 'closing') {
        hud.toast('Closing the net…');
        audio.ready && audio.click();
      } else if (why && why !== 'busy') hud.toast(why, 'warn');
      else if (!why) {
        questEvent(profile, 'trawl');
        hud.toast(
          learned(profile, 'trawl') || g.lesson
            ? `${NETS_SUB[g.subNet.tier].name} out`
            : `${NETS_SUB[g.subNet.tier].name} out (${'the trawl button closes it'})`
        );
        audio.ready && audio.whoosh();
      }
    };
    const kinds = netKinds(g.items);
    if (g.subNet || canFireSubNet(g)) letOut(null);
    else {
      // (6.5.1) the net chosen in the bag (the Catch tab's trawl slot) goes out, no question asked under way
      const N0 = netsOf(g.items),
        pick = profile && profile.trawlPick;
      if (pick && N0[pick] > 0) letOut(pick);
      else if (pick && !(N0[pick] > 0)) hud.toast(`No ${NETS_SUB[pick].name.toLowerCase()} left: choose another in the bag`, 'warn');
      else letOut(kinds[0]);
    }
  }
  const netRes = updateSubNet(g, dt, (sp) => canTakeLive(sp) || LEGENDARY.has(sp.id));
  F.netRes = netRes;
  if (g.netEscape) {
    hud.toast(`The ${g.netEscape.name.toLowerCase()} broke out of the net`, 'warn');
    g.netEscape = null;
  } // (4.11.1)
  if (netRes && netRes.torn) {
    hud.toast(`The ${netRes.torn.name.toLowerCase()} tore through the net`, 'warn');
    audio.ready && audio.thud(0.5);
  }
  const haul = netRes && netRes.haul;
  F.haul = haul;
  if (haul && haul.length) questEvent(profile, 'trawlHaul', { n: haul.length });
}

export function playQuests(dt, F) {
  const { netRes, haul } = F; // (4.8.0)
  if (haul) {
    if (!haul.length) hud.toast('The net comes in empty');
    else {
      hud.toast(`Net in · ${haul.length} animal${haul.length > 1 ? 's' : ''}${netRes.lost ? ` (${netRes.lost} slipped out)` : ''}`, 'big');
      for (const s of haul) legendPearls(SPECIES_BY_ID[s.id], g.sub && g.sub.x, g.sub && g.sub.y); // (7.4.12)
      hud.hint('T: the tank room. Drag them into the tank or the chambers before they suffer');
      for (const s of haul) {
        const sp = SPECIES_BY_ID[s.id];
        if (!g.journal.has(sp.id)) {
          g.journal.set(sp.id, { depth: Math.round(s.from), time: g.survival, at: Date.now() });
          ui.journalDirty = true;
        }
        if (!(profile.caught || []).includes(sp.id)) {
          profile.caught = [...(profile.caught || []), sp.id];
          g.fauna.caught.add(sp.id);
        }
      }
      profile.journal = [...g.journal.entries()];
      saveProfile(profile);
    }
    audio.ready && audio.thud(0.3);
  }
  // (3.0.0) quests: what can be read off the game, once a second
  g.questT = (g.questT || 0) + dt;
  profile.playT = (profile.playT || 0) + dt; // (3.0.0) play time: the old one's days
  if (g.questT > 1) {
    g.questT = 0;
    g.chambersFull = pressSlots(g) > 0 && pressUsed(g) >= pressSlots(g);
    if (questTick(g, profile)) saveProfile(profile);
  }
  if (profile.tut === 'on' && !profile.tutJournal && !document.getElementById('journal').hidden) {
    profile.tutJournal = true;
    saveProfile(profile);
  }
  tutor();
  tutDragGhost();
  refreshAir();
  storyTick(); // (7.37.0) the story's moments // (4.2.0; 4.3.4: the first dive's extra air, and back to normal after it)
  // (5.6.8) on a phone, what F (or U) acts on is done by tapping the thing itself: the ladder, the cabin door, the sub,
  // something to pick up, a trap; the Margaret when there is a catch to sell. The renderer brackets each (thin cream
  // corners, as an animal to observe gets) and keeps where it drew them for the tap (renderer.tapRects)
  g.tapMarks = [];
  if (!g.kill && !g.helm) {
    const e2 = g.earl,
      cabinOn = ui.cabinOpen && ui.cabinOpen(),
      bagN = (g.bag || []).length;
    if (g.aboard && !cabinOn && !g.aboard.jump && !g.aboard.climb && g.aboard.near === 'door')
      g.tapMarks.push({ key: 'f', boat: [16.2, -24.8, 21.8, -10.4], what: 'door' });
    if (!g.aboard && !e2.inSub) {
      const T = findTarget();
      if (nearHut() && !g.storyNear) {
        const HD = hutDoor();
        g.tapMarks.push({ key: 'f', w: [HD.x - 1.1, HD.y - 1.1, HD.x + 1.1, HD.y + 1.1], what: 'hut' });
      }
      if (g.atGate && g.sunken) {
        const T = g.sunken;
        g.tapMarks.push({ key: 'f', w: [T.xg - 1.5, T.yS - 4.5, T.xg + 1.5, T.yS - 0.5], what: 'gate', faint: true });
        // (9.15.4) the temple's gateway: the hand // (9.9.0) at Margaret's Hut its door comes first (her pots and anything lying by it do not take the
        // hand)
      } else if (T && T.kind === 'board')
        // (6.5.0) the whole sub: a capsule round its hull (a tap anywhere on it boards)
        g.tapMarks.push({ key: 'f', w: [g.sub.x - 4.6, g.sub.y - 2.05, g.sub.x + 4.6, g.sub.y + 0.35], what: 'sub', capsule: true });
      else if (T && T.kind === 'yard') {
        const yx = yardX();
        g.tapMarks.push({ key: 'f', w: [yx - 6.2, -5, yx + 6.2, 1.1], what: 'yard' });
      } // (7.6.23) the whole barge
      else if (T && T.kind === 'pickup') g.tapMarks.push({ key: 'f', w: [T.p.x - 0.7, T.p.y - 0.7, T.p.x + 0.7, T.p.y + 0.7], what: 'pickup' });
      else if (T && T.kind === 'trap') g.tapMarks.push({ key: 'f', w: [T.t.x - 0.9, T.t.y - 1.4, T.t.x + 0.9, T.t.y + 0.4], what: 'trap' });
      if (nearLadder()) g.tapMarks.push({ key: 'f', boat: [6.8, -13.2, 11.2, 3.4], what: 'ladder' });
    }
    // anything else F does out here (the station's stores, Dave's Haul, the old one's table, planting coral, a kelp
    // blade): the place itself where there is one, else a mark round Earl
    if (
      !g.aboard &&
      !e2.inSub &&
      !g.tapMarks.some((m) => m.key === 'f') &&
      g.prompt &&
      /(^|·\s*)(Hold )?F  (?!Leave)/.test(g.prompt) &&
      !/Observe/i.test(g.prompt)
    ) {
      const St = g.world.station,
        D = g.world.dave;
      const HD = /Margaret's Hut/.test(g.prompt) ? hutDoor() : null,
        at =
          /Finn's Station/.test(g.prompt) && St
            ? { x: St.x + STATION_COLLAR.dx + 1.5, y: St.y + STATION_COLLAR.dy, r: 2 }
            : /Dave's Haul/.test(g.prompt) && D
              ? { x: D.x + 6.5, y: D.y - 3.1, r: 2.4 }
              : HD
                ? { x: HD.x, y: HD.y, r: 1.1 }
                : { x: e2.x, y: e2.y, r: 0.9 }; /* (9.9.0) the hut's round door */
      // (8.11.1, owner: "why is there just a patch of light here") the stores' mark lies on the collar's hatch itself, a tall
      // narrow oval over the flange; it stood 1.5 m off the end in open water (from 3.0.0), so its breathing light was a disc
      // in the water with nothing in it
      const w =
        /Finn's Station/.test(g.prompt) && St
          ? [St.x + STATION_COLLAR.dx - 0.55, St.y + STATION_COLLAR.dy - 1.15, St.x + STATION_COLLAR.dx + 0.15, St.y + STATION_COLLAR.dy + 1.15]
          : [at.x - at.r, at.y - at.r, at.x + at.r, at.y + at.r];
      g.tapMarks.push({ key: 'f', w, what: HD ? 'hut' : 'other' });
    }
    const winchX = BOAT.x + 4.5 * Math.sign(Math.cos(BOAT.yaw || 0) || 1),
      nearB =
        !g.aboard &&
        Math.abs(e2.x - winchX) < 1.6 &&
        e2.y < 3 &&
        // (7.1.0) only by the winch itself, not anywhere near the boat
        !e2.inSub; /* (7.5.0, owner) at the Sell door, not at the ladder beside it; (7.6.69, owner) not from the docked sub: there only getting out */
    if (nearB && (bagN || e2.inSub || (g.tutAction && String(g.tutAction.key).toLowerCase() === 'u')))
      g.tapMarks.push({ key: 'u', boat: [28.9, -10.2, 35.1, -2.2], what: 'winch' }); // (7.4.26, owner) the sell door in her side by the stern
    // (5.6.9) during the tutorial only the step's own thing is marked (the door on the first step, the hatch on the
    // swim down and the ladder while the winch is wanted all pulled the eye the wrong way)
    if (profile.tut === 'on' && g.questMainId === 'subtrip')
      g.tapMarks = g.tapMarks.filter((m) => m.what === 'sub' || m.what === 'pickup'); /* (7.4.26) the sub trip: the sub to tap, not the cabin door */
    else if (profile.tut === 'on') {
      const id = g.tutAction && g.tutAction.id,
        want = { climb: 'ladder', cabin: 'door', sell: 'winch', shop: 'hut' }[id];
      g.tapMarks = want ? g.tapMarks.filter((m) => m.what === want) : [];
    }
  }
  // (5.6.7) the tutorial's first dive cannot drown him: a miss, a chase and a sprint still leave a quarter of the tank
  g.firstDive = firstDive(profile); // (5.6.9) the HUD keeps the red air figures out of it
  if (g.firstDive && g.earl && !g.earl.inSub && g.earl.o2Max) g.earl.o2 = Math.max(g.earl.o2, g.earl.o2Max * 0.25);
  afterTips(dt); // (4.6.0)
  g.autosaveT = (g.autosaveT || 0) + dt;
  if (g.autosaveT > 10 && profile && !g.kill) {
    g.autosaveT = 0;
    syncProfile();
    saveProfile(profile);
  } // (4.12.6) the dive saved every 10 s
  lessons();
  if (g.lesson && g.tut && g.tut.text && (shown('workshop') || shown('gallery'))) g.tut.text = null;
  // (4.7.0). (7.6.70) the ghost hand again after the lessons, which may want it
  /* (10.0.0, owner) a lesson's line is a banner too: over the sub page or the aquarium it waits out of sight ("A better sub is for sale", "The Б-7М: $550" ran over their tabs); its lit price tag says it there. The tank room and the bag keep theirs: the lesson is in them */ tutDragGhost();
  // (6.5.1) at the surface or aboard, the camera loads from the spare film
  if (profile && owns(profile, 'camera') && (g.aboard || g.earl.y < 1.2) && !g.earl.inSub) {
    const sh = gear(profile, 'cam').shots,
      sp = (profile.spare && profile.spare.film) || 0,
      need = sh - (g.items.film || 0);
    if (need > 0 && sp > 0) {
      const n = Math.min(need, sp);
      g.items.film = (g.items.film || 0) + n;
      profile.spare.film = sp - n;
    }
  }
  const dl = g.frozen ? Object.assign([], { events: [] }) : updateSpecimens(g, dt); // (4.7.0) frozen: nothing suffers
  // (3.0.40) where it is, plainly; a death from the wrong pressure is barotrauma
  const whereOf = (s) =>
    g.bag.includes(s)
      ? ' in your net'
      : g.subTank.includes(s)
        ? s.pressed
          ? ' in its chamber'
          : s.pile
            ? ' on the floor of the sub'
            : ' in the tank'
        : '';
  // (3.4.0) gathered for a moment and said once: one animal by name, several as one line ("3 animals are
  // dying from barotrauma"); an animal already dying isn't also said to be stressed
  const FM = g.fishMsgs || (g.fishMsgs = { t: 0, deaths: [], ev: [] });
  for (const s of dl) if (!FM.deaths.includes(s)) FM.deaths.push(s);
  for (const ev of dl.events) if (!FM.ev.some((e) => e.s === ev.s && e.type === ev.type)) FM.ev.push(ev); // (an animal counted once)
  if (FM.deaths.length || FM.ev.length) FM.t += dt;
  if (FM.t > 0.8) {
    sayFish(FM, whereOf);
    g.fishMsgs = null;
  }
  g.catchTarget = null;
  g.capRarity = null;
  g.capIcon = null;
  g.trawlTaught = learned(profile, 'trawl');
}

export function playBody(dt, F) {
  const { e, ap, tool } = F; // (4.0.6)
  // the reloads for the net / slurp go through updateCapture; tag and camera prompts here
  // (2.6.6) a target is named and nothing more: the colour of the name already says how rare it is
  if (e.inSub && owns(profile, 'arm') && !g.armGame) {
    const at = findArmTarget(g);
    g.capPrompt = at ? `Space  ${at.name}` : null;
    g.catchTarget = at ? { c: at.c, x: at.x, y: at.y, len: at.len, col: rarityOf(at.sp).col } : null;
    g.capRarity = at ? rarityOf(at.sp) : null;
  } else if (e.inSub) g.capPrompt = g.armGame && g.armGame.phase === 'grip' ? 'Space  Close the claw in the green' : null;
  else if (g.toolSel === 'trap') {
    const why = canSetHere(g);
    g.capPrompt = why ? `Traps: ${why.charAt(0).toLowerCase() + why.slice(1)}` : 'Space  Set a trap here';
  } else if (!e.inSub && tool.kind === 'cam') {
    // (5.3) on a touch screen there is no pointer to aim with: the camera turns to the nearest animal ahead
    if (!g.photo) {
      const rng = gear(profile, 'cam').range + 1;
      let best = null,
        bd = 1e9;
      for (const c of g.fauna.list) {
        if (c.dead || c.companion) continue;
        const dx = c.x - e.x,
          dy = c.y - e.y,
          d = Math.hypot(dx, dy);
        if (d > rng || dx * (e.facing || 1) < -0.5) continue;
        if (d < bd) {
          bd = d;
          best = c;
        }
      }
      g.aim = best ? Math.atan2(best.y - e.y, best.x - e.x) : null;
    }
    // (5.0) while the shutter is open: hold still; otherwise what is in frame, and the film left
    const film = `${g.items.film || 0}/${gear(profile, 'cam').shots}`;
    if (g.photo) g.capPrompt = 'Hold still';
    else {
      const ps = photoTarget(g);
      g.capPrompt = ps ? `Space  ${ps.name}  ${film}` : `Film ${film}`;
    }
  } else {
    const ct = !e.inSub ? findCatch(g) : null;
    // (4.0.6) an animal he has never observed has no name yet: only F Observe is said (it can still be netted).
    // Once observed, its name; Space before it only until the Log has taught the net, then a small net mark when
    // it is in reach
    const known = ct && g.journal.has(ct.sp.id),
      taught = learned(profile, 'net');
    // (7.7.2, owner) no name comes up just for being near: a name shows only when the fish is tapped
    g.capPrompt = ct && known ? (ct.ok ? (taught ? null : `Space  ${ct.name}`) : ct.why.replace(/^./, (m) => m.toUpperCase())) : null;
    g.capIcon = ct && known && ct.ok && taught ? 'net' : null;
    // what the net or slurp gun will go for: marked on screen (in plain white while it is unknown)
    g.catchTarget = ct && ct.ok ? { c: ct.c, x: ct.x, y: ct.y, len: ct.len, col: known ? rarityOf(ct.sp).col : '#d8e2de' } : null;
    g.capRarity = ct && ct.ok && known ? rarityOf(ct.sp) : null;
    // the name is said once: not again on the F line
    if (ct && known && g.prompt && g.prompt.startsWith(ct.sp.name)) g.prompt = g.prompt.slice(ct.sp.name.length).replace(/^\s*·\s*/, '') || null;
  }
  if (!e.inSub) {
    const r = ap.update(g, dt, g.addons.recall ? 1.5 : 1);
    if (r === 'arrived') {
      audio.ready && audio.sonar(0.06);
    } else if (r === 'holding') hud.toast(`Sub holding at ${Math.round(g.sub.y)} m (rated depth)`, 'warn');
    else if (r === 'docked') {
      /* (4.5.0) nothing said: he can see it */
    }
  }

  // (7.9.13, owner) health: bleeding, the stun, recovery after 30 s unhurt, full on deck (health.js); how badly hurt (0-4)
  // is read from it for the effects written against the old injury points (slower, hungrier for air, the blood trail)
  touchHazards(); // (7.9.15)
  voiceTick(g); /* (10.28.0) the Voice of the Abyss: is he in its light */
  {
    const sw = suitOf(profile); /* (9.13.2, owner) the deep's dangers: cold, the small things in the dark, the voices (js/deepdanger.js) */
    dangerTick(g, dt, {
      lit: isLit(g),
      warm: !!sw.warm,
      warmK: e.warmK,
      quiet:
        g.mode !== 'play' ||
        !!g.aboard ||
        !!g.kill ||
        !!g.storyScene ||
        !!g.tunnel /* (9.15.3) */ ||
        !!g.fight ||
        !!g.prisoner ||
        !!g.frozen ||
        !!g.lesson ||
        !!(profile && profile.tut === 'on') ||
        document.body.classList.contains('talking') ||
        g.rebirthT > 0,
      maxHp: () => (g.health ? g.health.max : 100),
      hurt: (sp, hp, pois) => hurt(1, sp, sp.id, pois ? { hp, pois } : { hp }),
      coldDeath: () => {
        g.lastHurtBy = { id: 'cold', name: 'the cold' };
      },
      nickSub: (f) => {
        const sub = g.sub;
        if (g.subGuardT > 0) return;
        g.subHit = true;
        sub.hull = Math.max(0, sub.hull - f);
        g.fx.shake = Math.max(g.fx.shake, 1 + f * 20);
      },
      say: (t) => say(t, 'earl')
    });
  }
  {
    const v = e.impactV || 0;
    e.impactV = 0;
    if (v > 2 && (e.boostNow || 1) > 1.2 && !e.inSub && !g.aboard && !(profile && profile.tut === 'on'))
      hurt(1, { id: 'rock', name: 'rock' }, 'rock', { hp: Math.round(Math.min(30, 5 + (v - 2) * 4)) });
    // (7.9.15, owner) slamming into rock under a boost (a sprint, a dash, a speed skill): 5-30 by how fast; ordinary swimming, whatever the fins, never
    // hurts
  }
  g.lvl = (profile && profile.level) || 1;
  g.xpF = g.lvl >= MAX_LEVEL ? 1 : Math.min(1, ((profile && profile.xp) || 0) / xpNeed(g.lvl)); // (7.9.14) how far to the next level
  {
    const wasBleed = g.health && g.health.bleedT > 0,
      H = tickHealth(g, dt, maxHealth(profile, suitOf(profile)) * (g.hpMul || 1), !!g.aboard);
    if (g.hpPending) {
      H.hp = Math.min(H.max, H.hp + H.max * g.hpPending);
      g.hpPending = 0;
    } /* (7.11.4) a skill's health back at once */
    g.injury = injuryLevel(H.hp, H.max, H.bleedT > 0);
    if (wasBleed && H.bleedT <= 0 && H.hp > 0) hud.toast('The bleeding has stopped');
    if (H.hp <= 0 && g.mode === 'play' && !e.inSub) {
      H.hp = 0;
      dieInjury(g.lastHurtBy || { name: 'loss of blood' });
    }
  }
  const lvl = Math.min(4, g.injury);
  F.lvl = lvl;
  const kg = loadKg(g);
  g.loadKg = kg;
  e.speedMul = INJURY.speed[lvl] * (g.noAir ? 1 - clamp(g.noAir / 15, 0, 1) * 0.35 : 1) * loadSpeed(kg * (e.featherK ?? 1)) * (e.suitSpeed || 1);
  const cold = !e.inSub && !suitOf(profile).warm && e.y > 200 ? 1 + clamp((e.y - 200) / 800, 0, 1) * 0.35 * (e.warmK ?? 1) : 1;
  e.o2Mul = INJURY.air[lvl] * loadAir(kg * (e.featherK ?? 1)) * (e.suitAir || 1) * (e.inSub ? 1 : e.finAir || 1) * cold;
  // (5.14.0) overencumbered (more in the bag than it holds), out of the sub: half speed, air three times as fast, and no
  // more catching until the bag is lightened. The sub is never overencumbered
  {
    const over = !e.inSub && !g.aboard && overencumbered(g);
    if (over) {
      e.speedMul *= 0.5;
      e.o2Mul *= 3;
    }
    g.overenc = over; // (5.14.1) the bag counter turns red
    {
      const F = g.tutFence,
        m2 = e.inSub ? g.sub : e;
      if (F && m2) {
        // (7.4.0) the tutorial's water: a soft push back at its edges
        if (m2.x < F.x0) m2.vx = Math.max(m2.vx || 0, (F.x0 - m2.x) * 2);
        else if (m2.x > F.x1) m2.vx = Math.min(m2.vx || 0, (F.x1 - m2.x) * 2);
        if (m2.y > F.y1) m2.vy = Math.min(m2.vy || 0, (F.y1 - m2.y) * 2);
      }
    }
    // (7.4.0, owner) and a red warning says what it costs, again every few seconds while it lasts
    if (over && (g.overWarnT == null || g.time - g.overWarnT > 6)) {
      g.overWarnT = g.time;
      hud.toast('Overencumbered: speed −50 %', 'warn');
    } else if (!over) g.overWarnT = null;
  }
  if (cold > 1.05 && !g.coldTold) {
    g.coldTold = true;
    hud.toast('Cold water: air goes faster', 'note');
  }
}

export function playMove(dt, F) {
  const { e, mv, ap, lvl } = F; // (3.0.0) back
  // struggling (out of air, or critically hurt): heavier, clumsier movement - never a change of
  // facing; that only ever follows the player's own left/right input
  e.struggle = Math.max(g.noAir ? 0.35 + clamp(g.noAir / 15, 0, 1) * 0.65 : 0, lvl >= 4 ? 0.5 : 0);
  if (g.helm) {
    {
      // (7.2.4) the wheel is left by its own button (V)
      // a heavy working boat: she takes her time to get under way and longer still to stop
      // getting under way: a sub alongside is lifted into her cradle; one still out holds her here
      if (mv.x && !g.sub.docked && !g.sub.imploded) {
        const alongside = Math.hypot(g.sub.x - boatDock(), g.sub.y - 2.6) < 16 && !(g.autopilot && g.autopilot.active);
        if (alongside) {
          g.sub.docked = true;
          hud.toast("The sub is lifted into the Margaret's cradle");
          audio.ready && audio.thud(0.2);
        } else {
          mv.x = 0;
          if (!g.subOutWarnT || g.time - g.subOutWarnT > 3) {
            g.subOutWarnT = g.time;
            hud.toast('The sub is still out: the sub button calls it', 'warn');
          }
        }
      }
      if (mv.x && g.anchored) {
        if (!g.anchorWarnT || g.time - g.anchorWarnT > 3) {
          g.anchorWarnT = g.time;
          hud.toast(g.anchorDir < 0 ? 'Anchor still coming up' : 'Anchor down', 'warn');
        }
      }
      // (3.1.1) slower, heavier: 3.5 m/s flat out, about twice as long to get under way and to stop
      const want = g.anchored ? 0 : mv.x * 3.5;
      g.boatV = lerp(g.boatV || 0, want, 1 - Math.exp(-dt * (want ? 0.15 : 0.1)));
      mv.x = 0;
      mv.y = 0;
      if (!e.inSub) {
        e.x = BOAT.x - 3;
        e.y = 0.5;
        e.vx = e.vy = 0;
      }
    }
  }
  // (4.0.0) the anchor: G at the helm lets it go or winds it in, on a real chain. It takes its time:
  // about 3 s in shallow water, 7 s at 200 m, 12 s from the deepest floor she can sit over. While any
  // of it is out she holds her place and the wheel does nothing.
  {
    const floor = Math.max(2, g.world.floorAt(BOAT.x) - 1);
    if (g.anchorLen == null) g.anchorLen = g.anchored ? floor : 0;
    if (pressed.has('g') && g.helm) {
      g.anchorDir = g.anchorDir ? -g.anchorDir : g.anchorLen > 0 ? -1 : 1;
      const sec = anchorTime(floor);
      if (g.anchorDir > 0) {
        g.anchored = true;
        hud.toast(`Dropping anchor · ${Math.round(floor)} m`);
        audio.ready && audio.thud(0.18);
      } else hud.toast(`Raising anchor · ${Math.round(sec * (g.anchorLen / floor))} s`);
    }
    if (g.anchorDir) {
      const rate = floor / anchorTime(floor);
      g.anchorLen = clamp(g.anchorLen + g.anchorDir * rate * dt, 0, floor);
      g.chainT = (g.chainT || 0) + dt;
      if (audio.ready && audio.footstep && g.chainT > 0.11) {
        g.chainT = 0;
        audio.footstep(0.035);
      } // the links over the gypsy
      if (g.anchorDir > 0 && g.anchorLen >= floor) {
        g.anchorDir = 0;
        profile.boatX = Math.round(BOAT.x);
        saveProfile(profile);
        hud.toast(`Anchor down · ${Math.round(floor)} m`);
        audio.ready && audio.thud(0.25);
      } else if (g.anchorDir < 0 && g.anchorLen <= 0) {
        g.anchorDir = 0;
        g.anchored = false;
        hud.toast('Anchor up');
        audio.ready && audio.thud(0.15);
      }
    } else if (g.anchored) g.anchorLen = floor; // (the floor under her if she swung a little)
  }
  if (!g.helm && !g.anchored) g.boatV = lerp(g.boatV || 0, 0.25 * Math.sin(g.time * 0.003 + 1), 1 - Math.exp(-dt * 0.1)); // adrift
  if (g.anchored) g.boatV *= Math.exp(-dt * 1.5);
  if (Math.abs(g.boatV || 0) > 0.001) {
    BOAT.x = clamp(BOAT.x + g.boatV * dt, BOAT_MIN, BOAT_MAX);
    if (BOAT.x === BOAT_MIN || BOAT.x === BOAT_MAX) g.boatV = 0;
  }
  // (3.0.0) she turns like the sub to face the way she is going while he steers (about 4 s to come round);
  // let go of the wheel and she swings back to her usual heading (the deck and the ladder are built for it)
  {
    const face = g.helm && Math.abs(g.boatV || 0) > 0.4 ? Math.sign(g.boatV) : g.helm ? BOAT.face || -1 : -1;
    BOAT.face = face;
    const yawT = face < 0 ? 0 : Math.PI,
      rate = Math.PI / 8; // (3.1.1) she comes round slowly: about 8 s end to end
    BOAT.yaw = (BOAT.yaw || 0) + clamp(yawT - (BOAT.yaw || 0), -rate * dt, rate * dt);
  }
  // (claude-polish) at the controls of a docked sub, driving off takes her out of the cradle (after the autopilot
  // brought her home, nothing did: he had to climb out and back in to dive again)
  if (
    e.inSub &&
    g.sub.docked &&
    !g.sub.imploded &&
    !g.helm &&
    !g.homeRun &&
    !ui.anyOpen() &&
    (Math.abs(mv.x) > 0.3 || mv.y > 0.3) &&
    !(g.autopilot && g.autopilot.active)
  ) {
    g.sub.docked = false;
    hud.toast('Out of the cradle');
    audio.ready && audio.thud && audio.thud(0.15);
  }
  g.homeSafe = Math.abs(e.x - BOAT.x) < 60 && e.y < 40;
  // a docked sub sits in the boat's cradle wherever she goes
  if (g.sub.docked && !g.sub.imploded && !(g.autopilot && g.autopilot.active)) {
    g.sub.x = boatDock();
    g.sub.y = 2.6;
    g.sub.vx = g.sub.vy = 0;
    g.sub.yaw = Math.PI - BOAT.yaw;
    g.sub.facing = Math.cos(BOAT.yaw) >= 0 ? -1 : 1;
  }
  if (e.x > CANYON.x0 && e.x < CANYON.x1 && e.y > CANYON.top && !g.helm) {
    const k = 0.7 + 0.3 * Math.sin(g.time * 0.25),
      cvx = -1.1 * k,
      cvy = 0.35 * k;
    if (e.inSub) {
      g.sub.x += cvx * dt * 0.5;
      g.sub.y += cvy * dt * 0.5;
    } else {
      e.x += cvx * dt;
      e.y += cvy * dt;
    }
  }
  if (g.aboard && !g.helm) {
    mv.x = 0;
    mv.y = 0;
    mv.sprint = false;
  }
  g.earl.calm = profile && profile.tut === 'on'; // (7.9.11) no fish flees him during the tutorial
  const res = g.ashore ? null : updateEarl(g, dt, mv); // (7.4.17) on the island he walks (placeAshore)
  iceSounds(dt);
  if (g.aboard) placeOnDeck(dt);
  if (g.ashore) placeAshore();
  // (7.4.22, owner) a sub lost while he lives: back at the surface, she is in the Margaret's cradle again
  if (g.sub.imploded && !e.inSub && !g.kill && !g.imploded && (g.implodeT || 0) > 6 && (e.y < 1 || g.aboard || g.ashore)) {
    const sb = g.sub;
    sb.imploded = false;
    sb.failing = null;
    sb.hull = 1;
    sb.docked = true;
    sb.o2 = sb.o2Max;
    sb.crushR = null;
    profile.subLost = false;
    profile.hull = 1;
    saveProfile(profile);
    say('The sub is back in its cradle', 'sub');
  }
  zoneHazards(dt);
  g.aim = null;
  /* (7.4.26, owner) the right hand on the screen turns his lamp; let go and it eases back. (7.34.1, owner) turned, not
       pointed: a touch no longer snaps the lamp to the finger. It keeps where it is, and the finger's drag up or down turns
       it from there (about a radian for every 110 points), measured from his body (render.js lampAngle): from above his
       head to below his chest, never behind him, however he lies in the water */
  {
    const L = touch && touch.lamp;
    if (L && !e.inSub && !g.aboard) {
      const k = (window.__fingerK || 1) * 110;
      if (g.lampT0 !== L.t0) {
        g.lampT0 = L.t0;
        g.lampOff0 = (g.lampOff || 0) * (g.lampK || 0);
      }
      g.lampOff = clamp(g.lampOff0 + (L.y - L.y0) / k, -1.45, 1.1);
      g.lampK = Math.min(1, (g.lampK || 0) + dt * 8);
    } else g.lampK = Math.max(0, (g.lampK || 0) - dt * 2.5);
  }
  // (7.4.22, owner) her hull is at risk whether he is in her or not
  if (!g.sub.imploded && !g.sub.docked && g.mode === 'play' && !g.frozen) crushDepth(dt);
  if (res === 'implode' || g.implodeNow) {
    g.implodeNow = false;
    const aboardSub = e.inSub,
      far = aboardSub ? 0 : Math.hypot(g.sub.x - e.x, g.sub.y - e.y),
      near = aboardSub ? 1 : Math.max(0, 1 - far / 120);
    g.sub.imploded = true;
    if (aboardSub) g.imploded = true;
    g.implodeDepth = g.sub.y;
    g.implodeT = 0;
    g.sub.failing = null;
    ap.cancel && ap.cancel();
    g.homeRun = false;
    g.fx.flash = Math.max(g.fx.flash || 0, 0.12 * near); /* (10.29.0) no white screen: that is a blast */
    g.fx.shake = Math.max(g.fx.shake || 0, 3.2 * near);
    for (let i = 0; i < 26; i++) {
      /* (10.29.0, owner: it looked like an explosion) her plating is not flung away: each piece starts where the hull was
         and is drawn in toward her middle, then only turns and sinks */
      const ox = (Math.random() - 0.5) * 7,
        oy = (Math.random() - 0.5) * 3,
        sp = 1.6 + Math.random() * 2.2;
      g.debris.push({
        x: g.sub.x + ox,
        y: g.sub.y + oy,
        vx: -ox * sp,
        vy: -oy * sp,
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 6,
        size: 0.2 + Math.random() * 1.1
      });
    }
    for (let i = 0; i < 120; i++)
      g.bubbles.push({
        x: g.sub.x + (Math.random() - 0.5) * 3.5,
        y: g.sub.y + (Math.random() - 0.5) * 1.8,
        r: 0.04 + Math.random() * 0.16,
        w: Math.random() * 6,
        t: -Math.random() * 0.5
      });
    // he was inside: there is nothing to be done. (7.4.22) Not inside: she is lost, and he goes on without her; heard
    // (a dull boom through the water) wherever he is, felt only if he was near
    if (aboardSub) {
      audio.ready && audio.implosion();
      die(`Crushed at ${Math.round(g.implodeDepth)} m when the submersible imploded`, 'implode');
    } else {
      audio.ready && (near > 0.2 ? audio.implosion() : audio.thud && audio.thud(0.7));
      g.subTank = [];
      hud.toast(`The submersible imploded at ${Math.round(g.implodeDepth)} m`, 'warn');
      say('The sub has imploded', 'earl'); /* (10.29.1, owner: the old line was "too confusing just say 'the sub has imploded'") */
    }
  }
  // out of air: not instant death - about 15 s of air hunger, blacking out, before it is over.
  // Reaching the surface (or the sub's air) in time brings Earl back, gasping.
  // the cabin is out of air: he stays in, breathing from his own tank (no depth effect in the cabin)
  if (res === 'cabin-empty' && !g.cabinWarned) {
    g.cabinWarned = true;
    hud.toast('Cabin out of air: breathing from your tank', 'warn');
  }
  if (g.sub.o2 > 1) g.cabinWarned = false;
  if (res === 'o2' && !g.noAir && !e.inSub && e.legends && e.legends.has('secondwind') && powerReady('secondwind')) {
    // (2.8.0) Second Wind: when the air runs out, it fills again; (5.16.0) then two hours (real time) before it can again
    spendPower('secondwind');
    e.o2 = e.o2Max;
    g.fx.flash = 0.25;
    hud.toast('Second Wind: the air comes back', 'big');
    audio.ready && audio.gasp && audio.gasp();
  } else if (res === 'o2') {
    if (!g.noAir) {
      g.noAir = 0.001;
      g.noAirCause = e.inSub ? 'sub-o2' : 'o2';
      hud.toast(e.inSub ? 'Your tank is empty: surface, or R' : 'Out of air: surface!', 'warn');
    }
    // under pressure air hunger comes on far faster: ~15 s above 300 m, ~9 s at 500 m, ~3 s at 1000 m
    g.noAirRate = e.inSub ? 1 : Math.pow(diverDrainMult(e.y, e.pressStart || 300), 0.75); // pressure eats the breath hold fast
    g.noAir += dt * g.noAirRate;
    if (g.noAir >= 15) die(causeText(g.noAirCause));
  } else if (g.noAir) {
    g.noAir = 0;
    g.fx.flash = 0.3;
    audio.ready && audio.gasp && audio.gasp();
  }
  // an empty sub at the surface (or docked) airs out its cabin
  if (!e.inSub && !g.sub.imploded && (g.sub.y < 2.2 || g.sub.docked) && g.sub.o2 < g.sub.o2Max)
    g.sub.o2 = Math.min(g.sub.o2Max, g.sub.o2 + (g.sub.o2Max / 4) * dt);
  // diver tank refills from the sub's air
  if (e.inSub && g.sub.o2 > 0 && e.o2 < e.o2Max) {
    const r = Math.min(e.o2Max - e.o2, (e.o2Max / 3.5) * dt);
    e.o2 += r;
  } // (only while the cabin has air to give)
  // (3.0.17) swimming past what the suit can take: said once, and again only after he has come back above it
  {
    const pS = e.pressStart || 300;
    // (5.12.0) the warning waits for real danger: twice the depth the suit is rated for (the pressure itself costs air from its limit)
    if (!e.inSub && !g.aboard && e.y > pS * 2 + 2 && !g.pressWarned) {
      g.pressWarned = true;
      hud.toast('The pressure is too much for this suit', 'warn');
    } else if (e.inSub || e.y < pS - 5) g.pressWarned = false;
  }
  g.diverDrain = e.inSub ? 1 : diverDrainMult(e.y, e.pressStart || 300) * (mv.sprint && e.speedNow > 1 ? 2 : 1);
  g.diverPress = e.inSub ? 1 : 1 + (diverDrainMult(e.y, e.pressStart || 300) - 1) * (e.pressRes ?? 1); // (6.3.0) shown under the air line
  g.diverDrain *= e.o2Mul;
  g.subDrain = subDrainMult(g.sub.y, g.sub.rated) * (mv.sprint && e.speedNow > 1 ? 3 : 1) * subLeak(g.sub);
  if ((!e.inSub || g.sub.o2 <= 0) && !e.atSurface && e.o2 / e.o2Max < 0.1 && !g.lowO2Warned) {
    g.lowO2Warned = true;
    hud.toast('Air critical: surface', 'critical'); /* (6.1.4) the more urgent line holds: fish news waits */
  }
}

export function playDangers(dt, F) {
  const { e, ent, W } = F;
  if (e.atSurface) g.lowO2Warned = false;

  // protection: necklace or a nearby lantern
  if (g.glows && g.glows.length) {
    for (const L of g.glows) {
      L.t -= dt;
      if (L.rest) continue;
      const fl = W.floorAt(L.x) - 0.15;
      L.y += 0.15 * dt;
      L.x += Math.sin(g.time * 0.7 + L.ph) * 0.05 * dt;
      if (L.y >= fl) {
        L.y = fl;
        L.rest = true;
      }
    }
    g.glows = g.glows.filter((L) => L.t > 0);
  } // (5.17.1) sinking, then resting
  g.protection = null;
  // (5.16.0) Lighthouse keeps hunters out of its light (while it burns), never the thing
  g.hunterWard = (g.wardOn && (g.lightFade ?? 1) > 0.5) || g.repelR > 0 ? { x: e.x, y: e.y } : null;
  for (const l of W.lanterns) {
    const d = dist(e.x, e.y, l.x, l.y);
    const inside = d < (e.inSub ? LANTERN_RADIUS + 3 : LANTERN_RADIUS) && l.charge > 0.05;
    l.active = lerp(l.active, inside ? 1 : 0, dt * 3);
    if (inside) {
      l.charge = Math.max(0, l.charge - dt / 45);
      if (!g.protection) g.protection = { x: l.x, y: l.y, lantern: l };
    } else l.charge = Math.min(1, l.charge + dt / 150);
  }
  // the deep will not go into the old one's cave
  if (!g.protection && inCave(e.x, e.y)) g.protection = { x: CAVE.x + 10, y: CAVE.y, cave: true };
  // (7.8.0, owner) it doesn't follow him past the island's beach
  if (!g.protection && !e.inSub && e.x > AREA2.edge) g.protection = { x: AREA2.edge - 200, y: e.y, area2: true };

  // animals that attack
  g.fauna.bleeding = g.injury > 0;
  if (!g.frozen) {
    directEncounters(g, dt, SPECIES_BY_ID);
    updateHunters(g, dt);
    squidEncounters(g, dt, SPECIES_BY_ID);
    updateSquids(g, dt);
  } else if ((g.holdK || 0) < 1 && !g.tutFocus) {
    updateHunters(g, dt);
    updateSquids(g, dt);
  } /* (10.2.1) while the sea is easing to a hold, what hunts is still moving: away */ // (7.11.0) the squids' own hunt (squids.js)
  // entity (during the reveal it hangs in front of him, then sinks away; it does not take him)
  let r = null;
  if (g.reveal) {
    const R = g.reveal;
    R.t += dt;
    const dir = e.facing || 1;
    const tx = e.x + dir * (R.t < 16 ? 11 : 11 + (R.t - 16) * 3),
      ty = e.y + (R.t < 16 ? -3 : -3 + (R.t - 16) * 6);
    ent.x = lerp(ent.x, tx, dt * (R.t < 2 ? 0.6 : 1.5));
    ent.y = lerp(ent.y, ty, dt * 1.5);
    ent.dist = dist(ent.x, ent.y, e.x, e.y);
    ent.eyeOpen = 1;
    ent.fade = 1;
    ent.heading = Math.PI;
    if (R.t > 26) {
      g.reveal = null;
      ent.y = Math.max(ent.y, e.y + 200);
    }
  } else if (!g.kill && !g.frozen) r = ent.update(g, dt);
  else if (!g.kill && (g.holdK || 0) < 1 && !g.tutFocus) {
    ent.update(g, dt);
    r = null;
  } /* (10.2.1) it draws away as the sea comes to a hold, and takes nobody then */
  if (ent.x > 4960) {
    ent.x = 4960;
    ent.vx = Math.min(0, ent.vx || 0);
  } // (7.8.0, owner) it never comes past the island
  if ((r === 'grab' || r === 'swallow') && juneLamp()) {
    const ent = g.entity,
      m0 = g.earl.inSub ? g.sub : g.earl;
    if (ent && ent.goAway) ent.goAway(m0.x, m0.y, ent.band(g)[0], 6);
  } /* (7.37.0) June's lamp: on the last run it will not come into its light; it draws off a moment and follows again */
  else if (r === 'grab' || r === 'swallow') startKill();
  for (const ev of g.events) {
    if (ev === 'marked') {
      // something has noticed him: a deep sound, a pulse through the screen, a line in the journal
      g.fx.shake = Math.max(g.fx.shake, 1.0);
      g.fx.markPulse = 1;
      audio.ready &&
        (audio.tone(38, 4, 0.7, 'sine', 0, 24),
        audio.groan(0.18),
        audio.creak(0.7),
        setTimeout(() => audio.creak(0.5), 900)); /* (7.7.2, owner) noticed: the hull strains */
      hud.toast('Something noticed you', 'note'); // (2.9.1) back
      g.notes = (g.notes ? g.notes + '\n' : '') + `[${formatTime(g.survival)}, ${Math.round(e.y)} m] Something noticed me.`;
    } else if (ev === 'appeased') {
      hud.toast('The water feels lighter', 'note');
    } else if (ev === 'unmarked') {
      hud.toast('It lost you', 'note');
    } else if (ev === 'pass') {
      // it sweeps by, close: the water shoves the sub, a long low rush
      g.fx.shake = Math.max(g.fx.shake, 1.4);
      audio.ready && (audio.whoosh(), audio.thud(0.45), audio.creak(0.6));
      if (e.inSub) {
        g.sub.vx += (Math.random() - 0.5) * 3;
        g.sub.vy += 1.2;
      }
    } else if (ev === 'windup') {
      g.fx.markPulse = 1;
      audio.ready && (audio.swell(), audio.creak(0.5));
    } else if (ev === 'strike') {
      audio.ready && (audio.whoosh(), audio.heartbeat(0.6));
    } else if (ev === 'tailbump') {
      // the first approach: its tail strikes the hull out of the dark
      if (e.inSub) {
        g.sub.hull = Math.max(0, g.sub.hull - 0.06);
        g.subHit = true;
      }
      g.fx.shake = Math.max(g.fx.shake, 2.6);
      audio.ready && audio.ram();
      for (let i = 0; i < 40; i++)
        g.bubbles.push({
          x: g.sub.x + (Math.random() - 0.5) * 6,
          y: g.sub.y + 1 + Math.random() * 2,
          r: 0.05 + Math.random() * 0.2,
          w: Math.random() * 6,
          t: -Math.random() * 0.4
        });
    } else if (ev === 'seized') {
      g.fx.shake = Math.max(g.fx.shake, 1.1);
      audio.ready && audio.thud(0.45);
      hud.toast(`Seized by ${/^[aeiou]/i.test(g.seizedBy || '') ? 'an' : 'a'} ${properName(g.seizedBy || 'squid')}`, 'warn');
    } // (7.11.0) a squid's tentacles take him
    else if (ev === 'bump') {
      g.fx.shake = Math.max(g.fx.shake, 0.9);
      audio.ready && audio.thud(0.35);
      hud.toast('Something bumped you', 'warn');
    } else if (ev === 'lost') hud.toast('It lost you in the dark', 'note');
    else if (ev === 'sleeperWarn') {
      audio.ready && audio.farCall && audio.farCall(1);
    } // (7.3.9) the sleeper shark's warning: its long low call
    else if (ev === 'glare') {
      const lit0 = e.inSub ? g.sub.lightsOn : e.lampOn;
      if (lit0)
        hud.toast(
          e.inSub ? 'It is looking at the sub. Lights off, and it may lose you.' : 'It is looking at you. Your lamp off, and it may lose you.',
          'warn'
        );
    } // (5.16.0)
    else if (ev === 'fooled')
      hud.toast('It looks away. Keep the lights off', 'note'); // (5.16.0) the dark fooled it: 15 s to keep it so
    else if (ev === 'notFooled')
      hud.toast('It is still watching', 'warn'); // (5.16.0) not fooled: run for a refuge
    else if (ev === 'turnsBack') hud.toast('Your light: it turns back', 'warn');
    else if (ev === 'charge') {
      audio.ready && audio.whoosh();
    } else if (ev === 'clicks') {
      audio.ready && audio.clicks(6);
    } else if (ev === 'orca') {
      audio.ready && audio.orcaCall();
    } else if (ev === 'lunge') {
      audio.ready && audio.thud(0.25);
    }
  }
  g.events.length = 0;
}

// (10.8.0) the seconds of a death: the fade, what is lost, and waking (it was the `else` of the play's own block)
export function updateDying(dt, F) {
  const { e, ent, W } = F;
  if (g.mode === 'dying') {
    g.deathT += dt;
    const injuryDeath = g.deathKind === 'injury',
      crushed = g.deathKind === 'implode';
    // bleeding out: the red closes in first, then the dark; no countdown
    // crushed: the flash, the wreck scattering in the bubble cloud, then the dark, then quiet
    // (6.1.5) the scene darkens but stays (the HUD's veil does the rest), so the line saying what killed him sits in it;
    // only in the thing's jaws is it black. A little longer than before, to read it
    g.deathEnd = crushed ? 5.8 : 4.2; // (6.1.9) black, the line, back aboard: no screen
    g.fx.black = g.deathKind === 'devoured' ? 1 : crushed ? clamp((g.deathT - 1.6) / 1.1, 0, 1) : clamp(g.deathT / 1.1, 0, 1);
    g.fx.redDeath = injuryDeath ? clamp(g.deathT / 2.2, 0, 1) : 0;
    if (g.deathT > g.deathEnd) {
      const cause = g.deathCause,
        bill = g.deathBill,
        lost = g.deathLost;
      flushSave();
      g.mode = 'over';
      // (3.0.14) no menu after a death: behind the loading screen, straight back aboard the Margaret for the next
      // dive, and what happened in one message
      withLoading(() => {
        startRun();
        const lostTxt = lost && lost.length ? ` Lost: ${lost.join(', ')}.` : '';
        {
          const msg = `${cause ? cause + '.' : ''}${bill > 0 ? ` Hospital bill ${money(bill)}.` : ''}${lostTxt}`.trim();
          if (msg) hud.toast(msg, 'critical');
        } // (4.5.0) never cut off
      });
      {
        F.stop = true;
        return;
      }
    }
    // the entity keeps closing in during the fade
    if (g.deathKind === 'devoured') {
      ent.x = lerp(ent.x, e.x, dt);
      ent.y = lerp(ent.y, e.y, dt);
    }
  }
}

export function updateMood(dt, F) {
  const { e, ent, W } = F;

  // ----- dread & atmosphere -----
  const d = ent.dist ?? 999;
  const targetDread = g.mode === 'dying' ? 1 : dreadFromDistance(d);
  const fx = g.fx;
  F.fx = fx;
  fx.dread = lerp(fx.dread, targetDread, 1 - Math.exp(-dt * 1.5));
  // it is close and hunting: the lights in the water go out and the sea goes quiet
  // its red, creeping into the water round him as its eyes come up (see entity.lights)
  fx.redTint = lerp(
    fx.redTint || 0,
    g.mode === 'menu' || ent.flee ? 0 : (ent.lit ? ent.lit.tint : 0) * clamp((150 - (ent.dist ?? 999)) / 100, 0, 1),
    1 - Math.exp(-dt * 2)
  ); /* (7.7.3) driven off: the water clears at once */
  fx.hush = lerp(fx.hush || 0, g.kill || (ent.marked && ent.hunt) ? 1 : ent.marked && d < 120 ? 0.45 : 0, 1 - Math.exp(-dt * 0.8));
  fx.torchShift = clamp(fx.dread * 1.5, 0, 1) * (0.35 + 0.65 * clamp((g.earl.y - 100) / 60, 0, 1));
  // (5.16.0) its dark rolling in round him (as render.js draws it: within 260 m): flares, Lighthouse and glow sticks fade
  // out over 3 s (their time keeps running, and what is left comes back over 3 s if it goes), and the lamp and the
  // floodlight weaken, flicker and slide from amber toward red with the water
  g.entDark = g.mode === 'menu' || ent.flee || !(ent.dist < 260) ? 0 : clamp((260 - ent.dist) / 230, 0, 1) * (fx.safeK ?? 1);
  g.lightFade = clamp(
    (g.lightFade ?? 1) + (g.entDark > 0.04 || (fx.redTint || 0) > 0.03 ? -dt / 1.5 : dt / 0.8),
    0.45,
    1
    // (6.0.5) once the water round him reddens, the lights the thing ignores (Flare, Lighthouse, glow sticks) go out over a second
  ); /* (7.7.2, owner) dimmed, never out, and back within a second once clear (a jump away no longer leaves him dark for 3 s) */
  fx.torchShift = Math.max(fx.torchShift, g.entDark);
  // in the safe zone you still hear and sense it (sonar, heartbeat), but the water stays the water
  const deepK = smoothstep(60, 260, e.y); // (7.9.23, owner) the thing's darkness eases in over 200 m (from 100 to 160 m it came on in a sudden step)
  fx.safeK = deepK;
  fx.darken = fx.dread * 0.6 * deepK;
  fx.vignette = fx.dread;
  // pressure: the deeper past 300 m, the worse. Only in the water: the sub's cabin is at surface
  // pressure, and nothing in it sways, blurs or doubles the view (its hull warns by sound instead)
  const pressT = !e.inSub && g.mode !== 'menu' ? clamp(Math.log(Math.max(1, g.diverDrain)) / Math.log(30), 0, 1) : 0;
  fx.pressure = lerp(fx.pressure || 0, pressT, 1 - Math.exp(-dt * 1.2));
  const entDis = d < 50 ? (50 - d) / 50 : 0;
  fx.disorient = lerp(fx.disorient, Math.max(entDis, fx.pressure * 0.85), dt * 1.2);
  fx.ghost = Math.max(entDis * 0.8, fx.pressure * 0.6);
  fx.vignette = Math.max(fx.vignette, fx.pressure * 0.75);
  // suffocation: the world swims, the edges close in, the view greys and blacks out
  const suff = g.noAir ? clamp(g.noAir / 15, 0, 1) : 0;
  fx.suffocate = suff;
  if (suff > 0) {
    fx.disorient = Math.max(fx.disorient, 0.35 + suff * 0.65);
    fx.ghost = Math.max(fx.ghost, 0.4 + suff * 0.6);
    fx.vignette = Math.max(fx.vignette, 0.6 + suff * 0.4);
    fx.black = Math.max(fx.black, Math.pow(suff, 2.2) * 0.85 * (0.85 + 0.15 * Math.sin(g.time * 2.3)));
  } else if (g.mode === 'play') fx.black = 0;
  if (e.inSub) {
    fx.pressure = 0;
    fx.disorient = 0;
    fx.ghost = 0;
  }
  // lights throb under pressure: the lamps, the sub, and the glowing animals
  g.pressPh = (g.pressPh || 0) + clamp(g.time - (g.pressT ?? g.time), 0, 0.1) * (2.2 + fx.pressure * 1.5);
  g.pressT = g.time; // (7.2.8) moved by its speed each frame, never the clock times a changing speed (that jumped)
  const pulse = 0.5 + 0.5 * Math.sin(g.pressPh);
  fx.lightPulse = 1 - fx.pressure * 0.45 * pulse - (fx.pressure > 0.6 && Math.random() < 0.03 ? 0.3 : 0);
  fx.bioPulse = 1 + fx.pressure * 0.9 * (0.5 + 0.5 * Math.sin(g.time * 3.1 + 1.3)) - fx.pressure * 0.3;
  fx.shake = Math.max(fx.disorient * 0.45, fx.shake - dt * 1.5);
  fx.flash = Math.max(0, fx.flash - dt * 1.2);
  // sky darkens and the sea rises when it is close and shallow
  const near = Math.pow(clamp((500 - d) / 500, 0, 1), 0.6); // the surface reacts early

  // only a faint, uneasy swell at the surface when it is near; the sky is left alone
  // (9.3.1, owner: "weather systems for dramatic irony depending on the quest... if someone dies, you go up to the surface,
  // it's more overcast"; docs/V9_RECORD.md section 8) the weather is chosen by what is happening, never at random, and
  // fades in and out: fair in the calm; a storm (1) over the story's few bad moments (Ossie's last dive, the ambush, the
  // fleet and the cage), clearing at the radio. g.storm drives the sky's cloud deck and the sea
  {
    // (9.7.0, owner: "wait until a player goes in the water or dies... half a minute minimum") a new weather is held
    // back until it has been wanted for 30 s, then turns quickly while the sky cannot be seen (under 10 m, or in a
    // death's dark) and only very slowly in sight of it, so the sky is never watched changing its mind
    const want = weatherWant(),
      W = g.wx || (g.wx = { held: want, pend: null, t: 0 });
    if (g.weatherTest != null) W.held = want;
    else if (Math.abs(want - W.held) > 0.005) {
      if (W.pend !== want) {
        W.pend = want;
        W.t = 0;
      }
      W.t += dt;
      if (W.t >= 30) {
        W.held = want;
        W.pend = null;
      }
    } else W.pend = null;
    const vy = e.inSub && g.sub ? g.sub.y : e.y,
      unseen = g.mode === 'dying' || g.fading || (!g.aboard && vy > 10);
    g.storm = lerp(g.storm || 0, W.held, clamp(g.weatherTest != null ? dt / 25 : unseen ? dt / 5 : dt / 240, 0, 1));
  }
  g.waveBoost = lerp(g.waveBoost, near * 0.18 + g.storm * 0.28, dt * 0.5);
  g.dayEff = g.day.light * (1 - 0.38 * g.storm);
  if (!e.inSub && e.y > 200 && (e.prevLampY ?? 0) <= 200 && !e.lampAuto) {
    e.lampAuto = true;
  }
  e.prevLampY = e.y;
  e.dark = Math.sqrt(g.dayEff * Math.exp(-Math.max(0, e.y) / 140)) * (1 - fx.darken) < 0.3;
  // heart rate
  const lowO2 = !e.inSub ? clamp(1 - e.o2 / e.o2Max / 0.25, 0, 1) : clamp(1 - g.sub.o2 / g.sub.o2Max / 0.2, 0, 1);
  const hrT =
    68 +
    clamp(e.speedNow / 6, 0, 1) * (e.sprint ? 30 : 14) +
    fx.dread * 105 +
    lowO2 * 35 +
    fx.pressure * 45 +
    g.injury * 14 +
    (g.threat ? 20 : 0) +
    (g.noAir ? 60 : 0) +
    // (7.9.1, owner) thick water: he breathes and his heart beats faster with the work of it
    (e.inSub ? 0 : 20 * (e.labour || 0)); /* (7.9.7, owner) the mush quickens him only slightly */
  e.hr = lerp(e.hr, hrT, dt * 0.6);

  // ----- a shape in the distance -----
  // Now and then (rarely) a vast dim shape hangs in the water some way off, drifting. It is a real
  // place in the water, not a backdrop: swim toward it and it is gone before you get close.
  if (g.mode === 'play') {
    const f = g.farShadow;
    if (f) {
      f.t += dt;
      f.x += f.vx * dt;
      f.y += Math.sin(f.t * 0.2) * 0.15 * dt;
      const near = Math.hypot(f.x - e.x, f.y - e.y) < 13; // about touching its edge (it is ~30 m long)
      if (near) f.gone = true;
      if (f.gone || f.t > f.dur) f.fade = Math.max(0, f.fade - dt * (f.gone ? 1.2 : 0.2));
      else f.fade = Math.min(1, f.fade + dt / 8);
      if (f.fade <= 0 && (f.gone || f.t > f.dur)) g.farShadow = null;
    } else if (e.y > 120 && e.y < 1600 && fx.dread < 0.02 && !ent.marked && Math.random() < dt / 420) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const x = clamp(e.x + side * (20 + Math.random() * 10), SEA_X0 + 10, 4960);
      const y = Math.min(e.y + (Math.random() - 0.4) * 16, W.floorAt(x) - 15);
      if (y > 60) {
        g.farShadow = { x, y, vx: -side * (0.3 + Math.random() * 0.4), dir: -side, t: 0, dur: 50 + Math.random() * 30, fade: 0, gone: false };
        audio.ready && audio.whale(0.04);
      }
    }
  }
}

export function updateLife(dt, F) {
  const { e, ent, fx } = F;
  // ----- life -----
  {
    const H = storyHulls(g);
    if (g.sub && !g.sub.imploded && !g.sub.docked) H.push({ x: g.sub.x, y: g.sub.y, rx: 4, ry: 1.5, tight: !!e.inSub });
    g.fauna.hulls = H;
  } /* (8.9.4, owner) submarines are walls to animals: his own and the story's */
  // (10.2.1, owner: "gradual slow down, oxygen pauses and everything, dangerous fish swims away etc including the thing") a
  // held sea is eased into, never stopped dead: over about 1.4 s the animals slow to stillness (holdK), and in that time
  // whatever hunts breaks off and leaves (g.sceneWard: hunters.js, squids.js) and the thing draws away. The tutorial's
  // one frozen lesson stays instant: its glove points at a fish that must be where it was. Letting go is quicker.
  {
    const want = g.frozen ? 1 : 0,
      was = g.holdK || 0;
    g.holdK = g.tutFocus ? want : want > was ? Math.min(1, was + dt / 1.4) : Math.max(0, was - dt / 0.6);
    const holding = !!(g.frozen || g.storyScene);
    if (holding && !g.sceneWard && ent && !g.kill && !g.tutFocus && ent.goAway && ent.dist < 600) {
      const m0 = e.inSub ? g.sub : e;
      try {
        ent.goAway(m0.x, m0.y, ent.band(g)[0], 8);
      } catch (er) {
        /* it is elsewhere */
      }
    }
    g.sceneWard = holding;
  }
  siltTick(g, dt); /* (10.3.0, owner) silt off the deep floor (silt.js) */
  const holdDt = dt * (1 - (g.holdK || 0) * (g.holdK || 0) * (3 - 2 * (g.holdK || 0)));
  g.fauna.update(holdDt, renderer.cam, e, ent, fx.dread, g.time, g.day.light < 0.3);
  updateFloorLife(g, holdDt); /* (7.31.0) the floor's animals walk, creep and answer him */ // (4.7.0) a lesson holds the sea still
  if (!g.frozen) updatePet(g, dt, fx.dread);
  if (g.aboard && profile.petStay) {
    profile.petStay = false;
    g.petStayAt = null;
  } // back aboard, it comes home with him
  // (5.0) a spent fish pants: now and then a few small bubbles from its gills, so you can see it has run out
  if (!g.frozen)
    for (const c of g.fauna.list)
      if (c.tired > 0 && Math.random() < dt * 2.2 && Math.abs(c.x - e.x) < 25) {
        const n = 1 + ((Math.random() * 2) | 0);
        for (let i = 0; i < n; i++)
          g.bubbles.push({
            x: c.x - (c.dir || 1) * c.len * 0.2,
            y: c.y - c.len * 0.05,
            r: 0.012 + Math.random() * 0.02 + c.len * 0.02,
            w: Math.random() * 6,
            t: 0
          });
      }
  // breathing bubbles
  if (!e.inSub && e.y > 1 && g.mode === 'play' && !e.suitQuiet) {
    g.breathT -= dt;
    if (g.breathT <= 0) {
      // (7.9.7, owner) the same capped pace as the breath heard (audio.js)
      g.breathT = 4.2 / Math.min(1.8, clamp(e.hr / 70, 0.8, 1.7) * (1 + 0.15 * (e.labour || 0)));
      for (let i = 0; i < 9; i++)
        g.bubbles.push({
          x: e.x + e.facing * 0.6 + (Math.random() - 0.5) * 0.3,
          y: e.y - 0.3,
          r: 0.03 + Math.random() * 0.07,
          w: Math.random() * 6,
          t: -i * 0.06
        });
    }
  }
  if (e.atSurface && !e.inSub && e.o2 < e.o2Max && Math.random() < dt * 25)
    g.bubbles.push({ x: e.x + (Math.random() - 0.5) * 1.6, y: e.y + 0.8, r: 0.04 + Math.random() * 0.06, w: Math.random() * 6, t: 0 });
  if (e.inSub && g.sub.hull < 0.99 && !e.atSurface && Math.random() < dt * (1 - g.sub.hull) * 30)
    g.bubbles.push({ x: g.sub.x + (Math.random() - 0.5) * 6, y: g.sub.y - 1, r: 0.03 + Math.random() * 0.06, w: Math.random() * 6, t: 0 });
  if (e.inSub && e.speedNow > 0.8 && Math.random() < dt * (e.sprint ? 70 : 20))
    // sprinting churns far more
    g.bubbles.push({ x: g.sub.x - g.sub.facing * 5, y: g.sub.y - 0.5 + Math.random(), r: 0.05 + Math.random() * 0.1, w: Math.random() * 6, t: 0 });
  // blood: a trail while injured, clouds when hit
  if (g.mode === 'play' && g.injury > 0 && !e.inSub && Math.random() < dt * g.injury * 2.5)
    g.blood.push({
      x: e.x + (Math.random() - 0.5) * 0.6,
      y: e.y + (Math.random() - 0.5) * 0.4,
      vx: -e.vx * 0.2,
      vy: -0.05,
      r: 0.08 + Math.random() * 0.15,
      t: 0,
      life: 4 + Math.random() * 3
    });
  for (let i = g.blood.length - 1; i >= 0; i--) {
    const b = g.blood[i];
    b.t += dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vx *= Math.exp(-dt * 1.2);
    b.vy *= Math.exp(-dt * 1.2);
    b.r += dt * 0.12;
    if (b.t > b.life) g.blood.splice(i, 1);
  }
  g.fx.redFlash = Math.max(0, (g.fx.redFlash || 0) - dt * 1.4);
  g.fx.markPulse = Math.max(0, (g.fx.markPulse || 0) - dt * 0.5);
  updateBubbles(dt);
  updateDebris(dt);
  if (g.implodeT != null) g.implodeT += dt;
}
