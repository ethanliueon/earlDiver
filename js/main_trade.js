// (10.8.0) Buying, selling and the tank room's actions (a part of js/main.js, moved here by tools/move_functions.cjs).
import {
  money,
  TRACKS,
  upgradeCost,
  GEAR,
  TRAPS,
  PATCH_PRICE,
  replacementPrice,
  CANISTERS,
  SUB_ADDONS,
  SUPPLIES,
  saveProfile,
  marketTick,
  sell,
  statValue,
  GOODS,
  coinsFor,
  WARES,
  spend,
  supplyMax,
  upgradeCoins,
  ownedHull,
  lv,
  owns,
  hullCap,
  tlv,
  SUBS,
  gear
} from './economy.js';
import { CHESTS, rollChestAll } from './chests.js';
import {
  ITEMS,
  lockerFree,
  giveItem,
  giveRolled,
  kitOf,
  equipScroll,
  instOf,
  slotKey,
  bagSlotOf,
  SLOT_KEYS,
  putOn2,
  takeOff,
  putOn,
  isOn,
  removeItem,
  sellValue
} from './items.js';
import { NETS_SUB, seal, BIG, tooBig, chamberRating, tankFits, bagUsed, spacesOf, bagSlots, netsOf } from './capture.js';
import { GALLERY_STEPS, displayKey, displayRefusal, display, aquariumOf, gallerySale, isHappy, gallerySlots } from './aquarium.js';
import { oldStock, leftOf } from './oldone.js';
import { calState, calWeek, calClaimed, giftPearls } from './store.js';
import { convertOldTraps, cashOutTrap, emptyTrap } from './traps.js';
import { RARITY, skillCol, SKILLS } from './item_data.js';
import { rarKind } from './itemcard.js';
import { SPECIES_BY_ID, SPECIES } from './species.js';
import { specimenValue, conditionName, canTakeLive } from './specimens.js';
import { questEvent } from './quests.js';
import { sellXp } from './levels.js';
import { DAVE_FINDS, DAVE_RATE } from './dave.js';
import { dist } from './util.js';
import { boatDock } from './world.js';
import { tipEquip } from './main_tutor.js';
import { normAbil } from './main_skills.js';
import { scrollSellPearls } from './shelf.js';
import { abilityOf, maxLoad, chargePrice, NEXT_TIER } from './abilities.js';
import { markOf, SUB_MARKS } from './earl_draw.js';
import { Sub } from './player.js';
import { pictureOf, hourglassURL } from './catalog.js';
import {
  needsConfirm,
  ui,
  profile,
  audio,
  hud,
  g,
  subAtBoat,
  giveXp,
  syncProfile,
  CRAVE_RATE,
  ANGLER_RATE,
  spawnReleased,
  applyKit,
  atSurface,
  applySub,
  airMax,
  say,
  glowKind
} from './main.js';

export function sellSpecimens(list, lines) {
  const groups = new Map();
  // the dead go in their own lot: half the plain market price
  for (const sp of list) {
    const k = sp.id + ':' + (sp.cond <= 0.05 ? 'dead' : '');
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(sp);
  }
  for (const [gk, specs] of groups) {
    const [id, v] = gk.split(':');
    const dead = v === 'dead';
    const deepK = (s) => (g.earl.challengerSet && (s.from || 0) > 500 ? 1.4 : 1); // the Challenger set: the deep sells for more
    const key = 'sp' + id,
      base = specs.reduce((a, s) => a + specimenValue(s) * deepK(s), 0) / specs.length;
    const worst = specs.reduce((a, s) => Math.min(a, s.cond), 1);
    const acc = !dead && specs.every((s) => s.acc);
    const name = dead
      ? `${SPECIES_BY_ID[id].name} (dead, half price)`
      : SPECIES_BY_ID[id].name + (acc ? ' (acclimated)' : worst < 0.8 ? ` (${conditionName(worst)})` : '');
    lines.push(sell(profile, key, specs.length, base * statValue(profile, 'payFish'), name));
  }
}

// (3.0.0) the old one's card: one of her things (its skills, her price) or a bundle (its odds)
// (9.6.0) the shop at her lure (6.1.8) is gone: the Old One is never a shop (owner)
export function showOldCard(H) {
  // (6.1.1) one of her three things: its card, how long it stays, and her price in gold coins (nothing else will do)
  const P = profile,
    st = oldStock(P),
    ROMAN = ['', 'I', 'II', 'III', 'IV'];
  const it = st.items[H.i];
  if (!it) return;
  const def = ITEMS[it.id],
    sk = (it.sk || [])
      .map(([k, l]) => `<div><b style="color:${skillCol(k, l)}">${SKILLS[k].name}${SKILLS[k].flat ? '' : ' ' + ROMAN[l]}</b> ${SKILLS[k].what}</div>`)
      .join('');
  const have = P.gold || 0,
    left = leftOf(it),
    hh = Math.floor(left / 3600),
    mm = Math.floor((left % 3600) / 60);
  /* (10.9.0, owner: after Vampire's Fall's item card) the same card as the bag's and the shop's: the name in its rarity, the kind small and light under it, the picture on the bare board, what it gives, "Skills" as a small dim heading, its line last; at the foot the time it stays, his coins and its price */
  const KIND = { cam: 'camera', slurp: 'scoop' },
    kind = `${RARITY[def.rarity].name} ${KIND[def.kind] || def.kind}`;
  ui.oldCard(`<div class="oc-v r-${def.rarity}"><b class="oc-nm" style="color:${RARITY[def.rarity].col}">${def.name}</b><small class="oc-kind" style="color:${RARITY[def.rarity].col}">${kind}</small><img class="oc-pic" src="${pictureOf(def.kind, def, 240, 144, true)}" alt="">${def.good ? `<div class="oc-good">${def.good}</div>` : ''}${sk ? `<small class="oc-h">Skills</small><div class="oc-sk">${sk}</div>` : ''}${def.line ? `<p class="oc-line">${def.line}</p>` : ''}</div>
    <div class="oc-buy"><small><img class="hg" src="${hourglassURL()}" alt="">${hh ? hh + ' h ' : ''}${mm} min</small><em class="oc-coins"><img class="gc" src="${pictureOf('gold', 1, 40, 40, true)}" alt="">${have}</em>${it.sold ? '' : `<button data-oc="item:${H.i}" ${have < it.cost ? 'disabled' : ''}><img class="gc" src="${pictureOf('gold', 1, 40, 40, true)}" alt="">${it.cost}</button>`}</div>`);
}

export function guardBuy(price, fn, after) {
  if (guardBuy.ok || !needsConfirm(price)) return fn();
  ui.confirm(`Spend ${money(price)}?`, `That's quite a bit.`, 'Buy it', 'Not now', () => {
    guardBuy.ok = true;
    let r;
    try {
      r = fn();
    } finally {
      guardBuy.ok = false;
    }
    if (r && after) after();
    ui.refreshOpen();
  });
  return false;
}

// what a buy key costs, for the question above (0: nothing asked)
export function costOf(kind) {
  const P = profile;
  if (!P) return 0;
  const tail = (n) => kind.slice(n);
  if (kind.startsWith('chest:')) return (CHESTS[tail(6)] || {}).price || 0;
  if (kind.startsWith('item:')) return (ITEMS[tail(5)] || {}).price || 0;
  if (kind.startsWith('suit:')) return (ITEMS[tail(5)] || {}).price || 0;
  if (kind.startsWith('old:')) {
    const it = oldStock(P).items[+tail(4)];
    return it && !it.sold ? it.price : 0;
  }
  if (kind.startsWith('up:')) return TRACKS[tail(3)] ? upgradeCost(P, tail(3)) : 0;
  if (kind.startsWith('gear:')) return (GEAR[tail(5)] || {}).price || 0;
  if (kind.startsWith('trap:')) return (TRAPS[tail(5)] || {}).price || 0;
  if (kind.startsWith('subnet:')) return (NETS_SUB[tail(7)] || {}).price || 0;
  if (kind === 'patch') return PATCH_PRICE;
  if (kind === 'replace') return replacementPrice(P);
  if (kind === 'gallery') return GALLERY_STEPS[P.galleryLv || 0] || 0;
  if (kind === 'canisters') return CANISTERS.price;
  if (SUB_ADDONS[kind]) return SUB_ADDONS[kind].price;
  if (SUPPLIES[kind]) return SUPPLIES[kind].price;
  return 0;
}

// (6.4.0) the daily gift: today's day of the seven, into the locker (a chest), the wallet, the belt or the coin stacks;
// a chest needs room in the locker, or it waits
export function claimGift() {
  const P = profile;
  if (!P) return false;
  const st = calState(P);
  if (!st.ready) return false;
  const r = calWeek(P)[st.day],
    gains = []; // (7.4.12) the gift and its pearls shown together
  if (r.k === 'chest') {
    if (lockerFree(P) <= 0) {
      noRoom();
      return false;
    }
    giveItem(P, 'chest_' + r.v);
    gains.push({ kind: 'item', id: 'chest_' + r.v });
  } else if (r.k === 'cash') {
    P.cash = Math.round(((P.cash || 0) + r.v) * 100) / 100;
    gains.push({ kind: 'cash', n: r.v });
  } // (6.5.0) a gift's cash floats like the rest
  else if (r.k === 'glow') {
    P.spare = P.spare || {};
    const gk = r.adv ? 'glowAdv' : 'necklace';
    P.spare[gk] = (P.spare[gk] || 0) + r.v;
    gains.push({ kind: 'supply', id: gk, n: r.v });
  } else if (r.k === 'trap') {
    convertOldTraps(P);
    if ((P.traps[r.v] || 0) >= TRAPS[r.v].max) {
      P.cash += TRAPS[r.v].price;
      hud.toast(`${TRAPS[r.v].name} already owned: ${money(TRAPS[r.v].price, false)} instead`, 'note');
    } else {
      P.traps[r.v] = (P.traps[r.v] || 0) + 1;
      gains.push({ kind: 'trap', id: r.v });
    }
  } // (6.5.1) the first week's fish trap; (7.3.0) one of each: its price if he has it
  else if (r.k === 'coin') {
    if (lockerFree(P) <= 0 && (P.gold || 0) % 10 === 0) {
      noRoom();
      return false;
    }
    P.gold = (P.gold || 0) + r.v;
    gains.push({ kind: 'coin', n: r.v });
  }
  {
    const n = giftPearls(st.day);
    P.pearls = (P.pearls || 0) + n;
    gains.push({ kind: 'pearl', n });
    ui.showGains(gains, true);
  } // (7.4.12, owner) the day's pearls
  calClaimed(P);
  saveProfile(P);
  audio.ready && audio.sale();
  return true;
}

// (9.12.0, owner: "nothing in this game should allow you to have more items than possible in the locker"; VFO's flat OK)
// buying, opening or taking is refused before the locker could overflow: one card, one OK, never a passing toast
export function noRoom(need = 1) {
  ui.confirm('No room in the locker', need > 1 ? `Make room for ${need} things first.` : 'Make room first.', 'OK', '', () => {});
}

export function oldBuy(what, sure = false) {
  // (6.1.1) paid in gold coins only; the thing is replaced at once by another
  const P = profile,
    st = oldStock(P),
    it = st.items[+what.slice(5)];
  if (!it || it.sold) return false;
  if ((P.gold || 0) < it.cost) {
    hud.toast(`${it.cost} fossils needed`, 'warn');
    return false;
  }
  {
    const D = ITEMS[it.id],
      R = D && RARITY[D.rarity]; /* (9.12.0, owner) the stone asks first for exotic and up, as the shops do */
    if (!sure && R && R.k >= 3) {
      ui.confirm(`Take ${D.name}?`, `${rarKind(R.name, D.kind)} · ${it.cost} fossils`, `Take, ${it.cost} fossils`, 'Leave it', () =>
        oldBuy(what, true)
      );
      return false;
    }
  }
  if (lockerFree(P) <= 0) {
    noRoom();
    return false;
  }
  P.gold -= it.cost; // the coins' own stacks free their room first
  giveRolled(P, it);
  it.sold = true;
  oldStock(P);
  saveProfile(P);
  audio.ready && audio.sale();
  ui.showGains([{ kind: 'item', id: it.id, how: 'From the old one' }]); // (6.1.9) in her shop the dimmed thing and its hourglass say it
  return true;
}

// (7.3.0, owner) a trap's catch at its buoy: sold where it comes up (at the Margaret's prices, the climb from deep water
// counted), or into the bag as before
export function trapChoice(tr) {
  const T = TRAPS[tr.type],
    nm = T.name.toLowerCase(),
    n = tr.catch.length;
  const worth = tr.catch.reduce((a, q) => {
    const sp = SPECIES_BY_ID[q.id];
    return a + (sp ? specimenValue(q) : 0);
  }, 0);
  ui.confirm(
    `${T.name}: ${n} inside`,
    `Sell the whole catch here, or put what fits in the bag. Animals brought up from deep water may not survive the climb.`,
    'Sell all',
    'Into the bag',
    () => {
      const r = cashOutTrap(g, tr);
      if (!r) return;
      marketTick(profile);
      const lines = [];
      sellSpecimens(r.list, lines);
      const total = lines.reduce((a, l) => a + l.total, 0);
      g.earned += total;
      questEvent(profile, 'trapHaul');
      if (total > 0) questEvent(profile, 'sell', { total });
      audio.ready && audio.sale();
      saveProfile(profile);
      ui.showLedger && ui.showLedger({ lines, total });
      hud.toast(`${T.name}: sold for ${money(total, false)}${r.stowed ? ` · the ${nm} comes up` : ''}`, 'note');
      void worth;
    },
    () => {
      const r = emptyTrap(g, tr, 'haul');
      if (r.n) questEvent(profile, 'trapHaul');
      hud.toast(
        r.n
          ? `${r.n} into the bag${r.left ? ` · ${r.left} still in the ${nm}: the bag is full` : ''}${r.stowed ? ` · the ${nm} comes up` : ''}`
          : `The bag is full: ${r.left} still in the ${nm}`,
        r.left ? 'warn' : ''
      );
      saveProfile(profile);
    }
  );
}

export function sellAll() {
  marketTick(profile);
  // old gold coins for every live animal from the deep that leaves the boat today

  /* (6.1.0) no coins from catches or sapphires: gold coins come only from chests */
  const lines = [];
  if (g.bag.length) {
    sellSpecimens(g.bag, lines);
    g.bag = [];
  }
  if (g.subTank.length && subAtBoat()) {
    sellSpecimens(g.subTank, lines);
    g.subTank = [];
  }
  // the research program: one line per species tagged, each tag a little less than the last
  const tg = new Map();
  for (const t of g.tags) {
    if (!tg.has(t.key)) tg.set(t.key, []);
    tg.get(t.key).push(t);
  }
  for (const [k, list] of tg) lines.push(sell(profile, k, list.length, list[0].value * statValue(profile, 'payFish'), `Tag data: ${list[0].name}`));
  g.tags = [];
  // the institute: first photographs
  for (const ph of g.photos) {
    const pv = Math.round(ph.value * statValue(profile, 'payFish') * 100) / 100;
    profile.cash = Math.round((profile.cash + pv) * 100) / 100;
    profile.lifetime = Math.round((profile.lifetime + pv) * 100) / 100;
    lines.push({ label: `Photograph: ${ph.name}`, n: 1, total: pv });
    if (ph.sk && !(profile.photos || []).includes(ph.sk)) profile.photos = [...(profile.photos || []), ph.sk];
  }
  g.photos = [];
  profile.roll = [];
  for (const [k, n] of Object.entries(g.inv)) {
    if (!n || !GOODS[k] || k === 'coral') continue;
    lines.push(sell(profile, k, n, GOODS[k].price * statValue(profile, 'paySalvage'), GOODS[k].name));
    g.inv[k] = 0;
  }
  if (!lines.length) return null;
  const total = lines.reduce((a, l) => a + l.total, 0);
  g.earned += total;
  giveXp(sellXp(total)); // (8.1.0, owner) a sale gives experience
  if (total > 0) questEvent(profile, 'sell', { total });
  if (total > 0) audio.cue && audio.cue('sale');
  saveProfile(profile);
  audio.ready && audio.sale();
  return { lines, total };
}

// sell only what is in the basket (2.5.2): the rest is set aside, everything left is sold as usual, and
// what was set aside goes back. Keys as the sell screen makes them: sp:id:, tag:key, photo:key, good:k
// (2.6.8) Keep on the Sell tab marks an animal (s.kept): it stays in the catch, every sale leaves it alone,
// and it goes into the aquarium only when the player puts it there, at the aquarium. Each press marks (or
// unmarks) one: the healthiest live one of that kind not yet kept (or the weakest kept one, to unmark).
export function keepMark(key, on) {
  const pool = g.bag.concat(subAtBoat() ? g.subTank : []).filter((s) => displayKey(s) === key && !!s.kept !== on && (!on || s.cond > 0.05));
  if (!pool.length) return false;
  const s = pool.reduce((a, x) => ((on ? x.cond > a.cond : x.cond < a.cond) ? x : a), pool[0]);
  if (on) s.kept = true;
  else delete s.kept;
  audio.ready && audio.click();
  return true;
}

export function withKept(fn) {
  const held = { bag: g.bag.filter((s) => s.kept), subTank: g.subTank.filter((s) => s.kept) };
  if (!held.bag.length && !held.subTank.length) return fn();
  g.bag = g.bag.filter((s) => !s.kept);
  g.subTank = g.subTank.filter((s) => !s.kept);
  try {
    return fn();
  } finally {
    g.bag = g.bag.concat(held.bag);
    g.subTank = g.subTank.concat(held.subTank);
  }
}

// (2.6.8) what could go into the aquarium from here: the live animals aboard (the bag, and the sub's tank when
// the sub is alongside), the kept ones first
export function aquariumCandidates() {
  const out = [];
  const add = (L, where) =>
    L.forEach((s, i) => {
      if (s.cond > 0.05) out.push({ where, i, s, why: displayRefusal(profile, s) });
    });
  add(g.bag, 'bag');
  if (subAtBoat()) add(g.subTank, 'subTank');
  return out.sort((a, b) => (b.s.kept ? 1 : 0) - (a.s.kept ? 1 : 0) || b.s.cond - a.s.cond);
}

export function sellSome(keys) {
  const sel = new Set(keys);
  if (!sel.size) return null;
  const ak = (s) => 'sp:' + s.id + ':';
  const keep = {
    bag: g.bag.filter((s) => !sel.has(ak(s))),
    sub: g.subTank.filter((s) => !sel.has(ak(s))),
    tags: g.tags.filter((t) => !sel.has('tag:' + t.key)),
    photos: g.photos.filter((p) => !sel.has('photo:' + p.key)),
    inv: {}
  };
  g.bag = g.bag.filter((s) => sel.has(ak(s)));
  g.subTank = g.subTank.filter((s) => sel.has(ak(s)));
  g.tags = g.tags.filter((t) => sel.has('tag:' + t.key));
  g.photos = g.photos.filter((p) => sel.has('photo:' + p.key));
  for (const k of Object.keys(g.inv))
    if (GOODS[k] && !sel.has('good:' + k) && g.inv[k]) {
      keep.inv[k] = g.inv[k];
      g.inv[k] = 0;
    }
  const r = sellAll();
  g.bag = g.bag.concat(keep.bag);
  g.subTank = g.subTank.concat(keep.sub);
  g.tags = g.tags.concat(keep.tags);
  g.photos = g.photos.concat(keep.photos);
  for (const [k, n] of Object.entries(keep.inv)) g.inv[k] = (g.inv[k] || 0) + n;
  saveProfile(profile);
  return r;
}

export function sellItem(kind) {
  if (!g.items[kind]) return null;
  marketTick(profile);
  g.items[kind]--;
  const line = sell(profile, kind, 1, GOODS[kind].price, GOODS[kind].name);
  g.earned += line.total;
  syncProfile();
  saveProfile(profile);
  return { lines: [line], total: line.total };
}

// keep a live animal for the aquarium instead of selling it (the healthiest one of its kind)
export function displaySpecimen(key) {
  const pools = [g.bag].concat(subAtBoat() ? [g.subTank] : []);
  let best = null,
    pool = null;
  for (const L of pools)
    for (const s of L)
      if (displayKey(s) === key && (!best || s.cond > best.cond)) {
        best = s;
        pool = L;
      }
  if (!best) return false;
  const why = displayRefusal(profile, best);
  if (why) {
    hud.toast(why, 'warn');
    return false;
  }
  pool.splice(pool.indexOf(best), 1);
  display(profile, best);
  saveProfile(profile);
  hud.toast('Into the aquarium', 'big');
  audio.ready && audio.note();
  return true;
}

// he buys odd finds for a quarter more than the Margaret pays: one kind, or 'all' of them
export function daveSell(k) {
  const keys = k === 'all' ? DAVE_FINDS.filter((q) => (g.inv[q] || 0) > 0) : [k];
  let total = 0;
  for (const q of keys) {
    const n = g.inv[q] || 0;
    if (!n || !DAVE_FINDS.includes(q)) continue;
    const line = sell(profile, q, n, GOODS[q].price * DAVE_RATE * statValue(profile, 'paySalvage'), GOODS[q].name);
    g.inv[q] = 0;
    total += line.total;
  }
  if (!total) return null;
  g.earned += total;
  saveProfile(profile);
  hud.toast(`Dave pays ${money(total)}`, 'big');
  audio.ready && audio.sale();
  return total;
}

export function cravingOf() {
  if (!g.craving) {
    const pool = SPECIES.filter((s) => canTakeLive(s) && s.dmin >= 150 && s.dmin <= 2500);
    g.craving = pool[Math.floor(Math.random() * pool.length)].id;
  }
  return g.craving;
}

export function cavePools() {
  return [g.bag].concat(!g.sub.imploded && dist(g.sub.x, g.sub.y, g.earl.x, g.earl.y) < 30 ? [g.subTank] : []);
}

export function caveOffer() {
  const crave = cravingOf(),
    pay = statValue(profile, 'payFish');
  const groups = new Map();
  for (const L of cavePools())
    for (const s of L) {
      const k = s.id + ':';
      if (!groups.has(k)) groups.set(k, { key: k, id: s.id, n: 0, total: 0, craving: s.id === crave });
      const gr = groups.get(k);
      gr.n++;
      gr.total += specimenValue(s) * pay * (s.id === crave && s.cond > 0.05 ? CRAVE_RATE : ANGLER_RATE);
    }
  for (const gr of groups.values()) gr.total = Math.round(gr.total * 100) / 100;
  return { groups: [...groups.values()], craving: SPECIES_BY_ID[crave], traded: g.caveTraded || null };
}

export function caveTrade(keys) {
  if (g.caveTraded || !keys.length) return null;
  const off = caveOffer(),
    want = new Set(keys);
  const lines = [];
  let coins = 0;
  for (const L of cavePools()) for (const s of L) if (want.has(s.id + ':')) coins += coinsFor(s) + (s.id === off.craving.id ? 1 : 0);
  for (const gr of off.groups)
    if (want.has(gr.key)) lines.push({ label: SPECIES_BY_ID[gr.id].name + (gr.craving ? ' (craved)' : ''), n: gr.n, total: gr.total });
  if (!lines.length) return null;
  for (const L of cavePools()) for (let i = L.length - 1; i >= 0; i--) if (want.has(L[i].id + ':')) L.splice(i, 1);
  const total = Math.round(lines.reduce((a, l) => a + l.total, 0) * 100) / 100;
  profile.cash = Math.round((profile.cash + total) * 100) / 100;
  profile.lifetime = Math.round((profile.lifetime + total) * 100) / 100;
  g.earned += total;
  profile.coins = (profile.coins || 0) + coins;
  g.caveTraded = { lines, total, coins };
  saveProfile(profile);
  audio.ready && audio.sale();
  hud.toast(`The Old One pays ${money(total)}${coins ? ` + ${coins} coin${coins > 1 ? 's' : ''}` : ''}`, 'big');
  return g.caveTraded;
}

export function wareBuy(k) {
  const P = profile,
    W = WARES[k];
  if (!W || (P.coins || 0) < W.coins) return false;
  if (k === 'blessing') {
    if (g.blessed) return false;
    g.blessed = true;
    hud.toast('Blessed: the deep looks away', 'big');
  } else if (k === 'eye') {
    if (P.eye) return false;
    P.eye = true;
    hud.toast('Sapphires now show on sonar', 'big');
  }
  P.coins -= W.coins;
  saveProfile(P);
  audio.ready && audio.sale();
  return true;
}

// the aquarium gallery aboard: pet, feed, name, sell, or send one to the sub to be released at home
export function galleryAction(act, key, v) {
  const P = profile,
    A = aquariumOf(P);
  if (act === 'light') {
    A.light = key;
    saveProfile(P);
    return true;
  }
  if (act === 'room') return buy('gallery'); // (3.0.15) more room, bought at the aquarium itself
  if (act === 'place') {
    // (2.6.8) from the catch into the tank, at the aquarium
    const [where, i] = key.split(':'),
      L = where === 'subTank' ? g.subTank : g.bag,
      s = L[+i];
    if (!s || (where === 'subTank' && !subAtBoat())) return false;
    const why = displayRefusal(P, s);
    if (why) {
      hud.toast(why[0].toUpperCase() + why.slice(1), 'warn');
      return false;
    }
    L.splice(+i, 1);
    delete s.kept;
    display(P, s);
    saveProfile(P);
    hud.toast(`${SPECIES_BY_ID[s.id].name} added to the aquarium`, 'big');
    audio.ready && audio.tankPlop ? audio.tankPlop() : audio.ready && audio.note();
    return true;
  }
  const d = A.display[key];
  if (!d) return false;
  const sp = SPECIES_BY_ID[d.id],
    who = d.name || `the ${sp.name.toLowerCase()}`;
  if (act === 'pet') {
    audio.ready && audio.uiSoft();
    audio.calmBoost && audio.calmBoost(0.05);
  } else if (act === 'feed') {
    if (d.fedT > 0) {
      hud.toast(`${who[0].toUpperCase() + who.slice(1)} isn't hungry yet`);
      return false;
    }
    d.fedT = 90;
    hud.toast(`${who[0].toUpperCase() + who.slice(1)} takes the food`);
    audio.ready && audio.tankPlop();
  } else if (act === 'rename') {
    d.name = String(v || '')
      .replace(/[<>]/g, '')
      .trim()
      .slice(0, 18);
    hud.toast(d.name ? `Named ${d.name}` : 'Name taken off its tank');
  } else if (act === 'sell') {
    const pay = Math.round(gallerySale(d) * statValue(P, 'payFish') * 100) / 100;
    P.cash = Math.round((P.cash + pay) * 100) / 100;
    P.lifetime = Math.round(((P.lifetime || 0) + pay) * 100) / 100;
    g.earned += pay;
    delete A.display[key];
    hud.toast(`Sold ${who} for ${money(pay)}`);
    audio.ready && audio.sale();
  } else if (act === 'tosub') {
    if (g.sub.imploded || Math.hypot(g.sub.x - boatDock(), g.sub.y - 2.6) > 20) {
      hud.toast('Bring the sub alongside first', 'warn');
      return false;
    }
    const spec = {
      id: d.id,
      len: d.len || sp.len,
      cond: d.cond,
      from: d.from || Math.round((sp.dmin + sp.dmax) / 2),
      t: g.time,
      aq: { name: d.name, happy: isHappy(d), famous: !!d.famous }
    };
    if (!seal(g, spec, spec.len >= 1.2 ? BIG : -1) && !seal(g, spec, BIG)) {
      hud.toast(spec.len >= 1.2 ? 'Needs room in the large tank' : 'No free chamber in the sub', 'warn');
      return false;
    }
    g.subTank.push(spec);
    delete A.display[key];
    hud.toast(`${who[0].toUpperCase() + who.slice(1)} is in the sub · release it at ${spec.from} m`, 'big');
    audio.ready && audio.chamberPlop();
  }
  saveProfile(P);
  return true;
}

// the tank room: move animals between the bag, the open tank and the pressure tanks, or let one go
export function tankAction(act, where, i, to = -1) {
  const e = g.earl;
  if (!e.inSub && !(act === 'release' && where === 'bag')) return false; // (5.15.3) a fish in the bag can be thrown back anywhere
  const L = where === 'bag' ? g.bag : g.subTank,
    s = L[i];
  if (!s) return false;
  if (act === 'press') {
    // into a chamber (the one it was dropped on): from the bag, the open tank, or another chamber
    if (s.pressed && s.chamber === to) return false;
    if (to !== BIG && tooBig(s)) {
      hud.toast('Too big: needs the large tank', 'warn');
      return false;
    }
    const was = s.chamber;
    if (s.pressed) {
      s.pressed = false;
    }
    if (!seal(g, s, to)) {
      if (was !== undefined && where !== 'bag') {
        s.pressed = true;
        s.chamber = was;
      }
      hud.toast(to === BIG ? 'The large tank is full' : to >= 0 ? 'That chamber is in use' : 'All chambers in use', 'warn');
      return false;
    }
    if (where === 'bag') {
      L.splice(i, 1);
      g.subTank.push(s);
    }
    audio.ready && audio.chamberPlop();
    const home = s.home ?? s.from ?? 0,
      rating = chamberRating(g);
    hud.toast(
      home > rating ? `${SPECIES_BY_ID[s.id].name}: chamber only reaches ${rating} m` : `${SPECIES_BY_ID[s.id].name}: pressurising to ${home} m`
    );
  } else if (act === 'swap') {
    // (2.7.4) all chambers full: this animal takes chamber `to`, and the one in it goes where this one was
    const o = g.subTank.find((q) => q.pressed && q.chamber === to);
    if (!o || o === s) return false;
    if (tooBig(s)) {
      hud.toast('Too big: needs the large tank', 'warn');
      return false;
    }
    const wasPressed = s.pressed && where !== 'bag',
      wasChamber = s.chamber,
      wasPile = !!s.pile;
    o.pressed = false;
    delete o.chamber;
    if (s.pressed) {
      s.pressed = false;
      delete s.chamber;
    }
    if (!seal(g, s, to)) {
      o.pressed = true;
      o.chamber = to;
      if (wasPressed) {
        s.pressed = true;
        s.chamber = wasChamber;
      }
      return false;
    }
    if (where === 'bag') {
      L.splice(i, 1);
      g.subTank.push(s);
      g.subTank.splice(g.subTank.indexOf(o), 1);
      g.bag.push(o);
    } else if (wasPressed) seal(g, o, wasChamber);
    else if (wasPile) o.pile = true;
    audio.ready && audio.chamberPlop();
    hud.toast(`${SPECIES_BY_ID[s.id].name} and ${SPECIES_BY_ID[o.id].name.toLowerCase()} swapped`);
  } else if (act === 'open') {
    if (where === 'tank' && !s.pressed && !s.pile) return false;
    if (!tankFits(g, { ...s, pressed: false, pile: false })) {
      hud.toast('No room in the open tank', 'warn');
      return false;
    }
    if (where === 'bag') {
      L.splice(i, 1);
      g.subTank.push(s);
    }
    s.pressed = false;
    delete s.chamber;
    delete s.pile;
    audio.ready && audio.tankPlop();
  } else if (act === 'tobag') {
    // back into the catch bag (to carry it to the other room, or out)
    if (where === 'bag') return false;
    if (bagUsed(g) + spacesOf(s) > bagSlots(g)) {
      hud.toast('Not enough room in the bag', 'warn');
      return false;
    }
    L.splice(i, 1);
    s.pressed = false;
    delete s.chamber;
    delete s.pile;
    g.bag.push(s);
    audio.ready && audio.uiSoft();
  } else if (act === 'release') {
    // a Happy fish from the gallery, let go in its own water, stays there for good (and can't be caught)
    if (s.aq && s.aq.happy && s.cond > 0.05) {
      const home = s.home ?? s.from ?? 0;
      if (Math.abs(g.sub.y - home) > 60) {
        hud.toast(`Release it at about ${home} m`, 'warn');
        return false;
      }
      L.splice(i, 1);
      const r = { id: s.id, name: s.aq.name || '', famous: !!s.aq.famous, x: Math.round(g.sub.x), y: Math.round(g.sub.y), when: Date.now() };
      profile.released = [...(profile.released || []), r];
      saveProfile(profile);
      spawnReleased(r);
      hud.toast(`${r.name || 'The ' + SPECIES_BY_ID[s.id].name.toLowerCase()} swims home`, 'big');
      audio.ready && audio.note();
      return true;
    }
    L.splice(i, 1);
    if (s.cond > 0.05) {
      // (5.15.3) thrown back from the bag while swimming (or from the deck), it goes back in beside Earl, not the sub
      const e = g.earl,
        out = where === 'bag' && !e.inSub,
        fc = out ? e.facing || 1 : g.sub.facing;
      const c = g.fauna.makeFish(
        SPECIES_BY_ID[s.id],
        out ? e.x + fc * 2 : g.sub.x + g.sub.facing * 3,
        out ? Math.max(1.5, e.y + 0.5) : g.sub.y + 1,
        fc,
        g.fauna.groupId++,
        true
      );
      g.fauna.list.push(c);
      hud.toast(`The ${SPECIES_BY_ID[s.id].name.toLowerCase()} goes back into the dark`);
    } else hud.toast('It sinks away');
  } else return false;
  if (act === 'release') audio.ready && audio.click();
  return true;
}

// buy(kind): 'tank' | 'fins' | 'sub' | 'patch' | 'replace' | 'necklace'
export function buy(kind) {
  const P = profile,
    sub = g.sub,
    e = g.earl;
  let ok = false;
  if (kind.startsWith('chest:')) {
    // (6.4.0) a chest bought: into the locker as a thing of its own, to be opened from the bag
    const key = kind.slice(6),
      C = CHESTS[key];
    if (C && lockerFree(P) <= 0) noRoom();
    else if (C && spend(P, C.price)) {
      const q = giveItem(P, 'chest_' + key);
      if (q) {
        q.paid = true;
        ok = true;
        questEvent(P, 'bought');
        saveProfile(P);
        audio.ready && audio.sale();
        ui.showGains([{ kind: 'item', id: 'chest_' + key, how: 'Bought' }]);
      }
    }
    return ok;
  }
  if (kind.startsWith('open:')) {
    // (6.4.0) a chest opened from the bag: only with room for all it can give (its own space comes free)
    const u = kind.slice(5),
      K = kitOf(P),
      q = K.items.find((x) => x.u === u),
      it = q && ITEMS[q.id],
      C = it && CHESTS[it.chestKey];
    if (!C) return false;
    if (lockerFree(P) < C.n) {
      noRoom(C.n);
      return false;
    } // (6.5.8) room for every find and a coin (the chest's own space comes free)
    K.items = K.items.filter((x) => x.u !== u);
    const roll = rollChestAll(it.chestKey),
      finds = [];
    for (const def of roll.items) {
      const g2 = giveItem(P, def.id);
      if (g2) finds.push({ q: g2, def });
    }
    let coin = 0;
    if (roll.coin) {
      const had = P.gold || 0;
      P.gold = had + roll.coin;
      if (lockerFree(P) < 0) P.gold = had;
      else coin = roll.coin;
    } // (9.6.0) every chest's few old coins
    saveProfile(P);
    ui.chestFromBag = true;
    ui.closeAll && ui.toggleInventory && ui.toggleInventory(false);
    ui.showChest(it.chestKey, finds, coin);
    audio.ready && audio.sale();
    return true;
  }
  if (kind.startsWith('item:')) {
    // (2.8.0) bought: into the locker, put on by hand in the inventory (B). Not if the locker is full.
    const it = ITEMS[kind.slice(5)];
    if (it && lockerFree(P) <= 0) noRoom();
    else if (it && spend(P, it.price)) {
      const q = giveItem(P, it.id);
      if (q) q.paid = true;
      ok = true;
      questEvent(P, 'bought'); // (4.3.0)
      ui.showGains([{ kind: 'item', id: it.id, how: 'Bought' }]);
      tipEquip();
      if (P.wish === it.id) P.wish = null;
    }
  } else if (kind.startsWith('slot:')) {
    // (7.6.71, owner) a scroll into skill slot n (1 the mythic slot, 2, 3); worn elsewhere, it moves
    const [, n, u, sure] = kind.split(':');
    {
      // (7.7.2, owner) that slot already holds a scroll: asked first, replace (or swap, when this one is worn in another slot)
      const K = kitOf(P),
        q = instOf(P, u),
        there = K.on[slotKey(K, +n)],
        tq = there && there !== u && instOf(P, there);
      if (!sure && q && tq && ITEMS[q.id] && ITEMS[tq.id]) {
        const a = ITEMS[q.id],
          b = ITEMS[tq.id],
          m = bagSlotOf(K, u),
          SN = (k) => 'Slot ' + k; /* (10.16.0, owner: "slot 1, slot 2, slot 3 is good") */
        const also = m
          ? null
          : SLOT_KEYS.map((k2) => K.on[k2] && K.on[k2] !== there && instOf(P, K.on[k2])).find((o) => o && ITEMS[o.id] && ITEMS[o.id].fam === a.fam);
        if (m)
          ui.confirm(`Swap ${b.name} and ${a.name}?`, `${a.name} goes into ${SN(n)}, ${b.name} into ${SN(m)}.`, 'Swap', 'Cancel', () => {
            buy(`slot:${n}:${u}:ok`);
            ui.renderInventory && ui.renderInventory();
          });
        else
          ui.confirm(
            `Replace ${b.name}?`,
            `${a.name} goes into ${SN(n)}; ${b.name} goes back to the locker.` +
              (also ? ` ${ITEMS[also.id].name} comes off too: one scroll of a family at a time.` : ''),
            'Replace',
            'Cancel',
            () => {
              buy(`slot:${n}:${u}:ok`);
              ui.renderInventory && ui.renderInventory();
            }
          );
        return false;
      }
    }
    const r = equipScroll(P, u, +n);
    if (r === 'mythic') {
      hud.toast("Can't put it there: a mythical skill only goes in Slot 1", 'warn');
      return false;
    }
    if (r !== 'ok') return false;
    ok = true;
    normAbil();
    saveProfile(P);
  } else if (kind.startsWith('moveslot:')) {
    // (7.6.36, owner) a worn scroll to the bag's other slot. (7.6.48, owner) slot 1 alone takes a Heart
    const u = kind.slice(9),
      K = kitOf(P),
      n = bagSlotOf(K, u);
    if (!n) return false;
    const r = equipScroll(P, u, n === 1 ? 2 : 1);
    if (r === 'mythic') {
      hud.toast("Can't put it there: a mythical skill only goes in Slot 1", 'warn');
      return false;
    }
    if (r !== 'ok') return false;
    ok = true;
    applyKit(e, P);
    saveProfile(P);
  } else if (kind.startsWith('on2:')) {
    // (7.6.4, owner) the second scroll slot
    const r = putOn2(P, kind.slice(4));
    if (r === 'mythic') {
      hud.toast("Can't put it there: a mythical skill only goes in Slot 1", 'warn');
      return false;
    }
    if (r === 'family') {
      hud.toast('Not two scrolls of one family', 'warn');
      return false;
    }
    if (r !== 'ok') return false;
    ok = true;
  } else if (kind.startsWith('off:')) {
    const r = takeOff(P, kind.slice(4)); // (3.0.31) back into the locker (a starter goes back on for the five that need one)
    if (r === 'full') noRoom();
    else if (r) {
      applyKit(e, P);
      ok = true;
    }
  } else if (kind.startsWith('on:')) {
    // (2.8.0) on:<uid> puts on a thing from the locker
    const q = instOf(P, kind.slice(3));
    const bagWas = ITEMS[q && q.id] && ITEMS[q.id].kind === 'bag' ? kitOf(P).on.bag : null; // (6.0.0) a smaller bag cannot take what he is carrying
    const put = !!(q && putOn(P, q.u));
    if (put && bagWas && g.bag && bagUsed(g) > bagSlots(g)) {
      putOn(P, bagWas);
      hud.toast(`Bag holds ${bagSlots(g)}, carrying ${bagUsed(g)}`, 'warn');
    } else if (put) {
      applyKit(e, P);
      ok = true;
      const key = { cam: 2 }[ITEMS[q.id].kind];
      if (key && g.toolSel !== ITEMS[q.id].kind) hud.hint(`Tap the swap button by the net for the ${ITEMS[q.id].name.toLowerCase()}`);
    }
  } else if (kind.startsWith('sellscroll:')) {
    // (7.4.11, owner) a scroll is not sold on a tap: asked first. (7.6.2, owner) sold only for pearls, a quarter of its shelf price
    const q = instOf(P, kind.slice(11));
    if (!q || isOn(P, q)) return false;
    const it = ITEMS[q.id],
      n = scrollSellPearls(q.id),
      R = RARITY[it.rarity];
    ui.confirm(
      'Sell ' + it.name + '?',
      (R ? R.name + ' ' : '') + 'scroll · ' + n.toLocaleString('en-US') + ' pearls',
      'Sell, ' + n.toLocaleString('en-US') + ' pearls',
      'Keep',
      () => {
        if (removeItem(P, q.u)) {
          P.pearls = (P.pearls || 0) + n;
          saveProfile(P);
          hud.toast('Sold ' + it.name);
          hud.pearlsWon(n);
        }
        ui.renderInventory && ui.renderInventory();
        if (ui.catalog && !document.getElementById('catalog').hidden) ui.catalog.render(); /* (10.14.0) sold in a shop now */
      }
    );
    return false;
  } else if (kind.startsWith('loadlock:')) {
    hud.toast('At the surface', 'note');
    return false; // (7.6.7) the padlocked Load
  } else if (kind.startsWith('loadfull-done:')) {
    return false;
  } else if (kind.startsWith('load:') || kind.startsWith('loadfull:')) {
    // (7.6.3, owner) charges loaded onto a scroll, at the surface only
    const full = kind.startsWith('loadfull:'),
      q = instOf(P, kind.slice(full ? 9 : 5)),
      A = q && abilityOf(q.id);
    if (!A) return false;
    if (!atSurface()) {
      hud.toast('Load at the surface', 'warn');
      return false;
    }
    const mx = maxLoad(A),
      have = q.load || 0,
      k = full ? mx - have : Math.min(1, mx - have),
      cost = k * chargePrice(A);
    if (k <= 0) return false;
    if ((P.pearls || 0) < cost) {
      hud.toast('Not enough pearls', 'warn');
      return false;
    }
    P.pearls -= cost;
    q.load = have + k;
    ok = true;
    audio.ready && audio.uiSoft && audio.uiSoft();
  } else if (kind.startsWith('combine:')) {
    // (7.4.11, owner) three of a scroll at one rarity, none worn, become one of the next rarity
    const id = kind.slice(8),
      it = ITEMS[id],
      NX = it && NEXT_TIER[it.rarity],
      nId = NX && `ab_${it.fam}_${NX}`; // (7.4.15) three legendaries make the mythical
    const all = kitOf(P)
      .items.filter((x) => x.id === id)
      .sort((a, b) => isOn(P, a) - isOn(P, b)); // (7.5.6, owner) the worn one too, used last
    if (!nId || !ITEMS[nId] || all.length < 3) return false;
    const used = all.slice(0, 3),
      wasOn = used.some((x) => isOn(P, x));
    if (wasOn) {
      const w = used.find((x) => isOn(P, x));
      buy('off:' + ITEMS[w.id].kind);
    }
    for (const x of used) removeItem(P, x.u);
    {
      const nq = giveItem(P, nId);
      if (wasOn && nq) {
        putOn(P, nq.u);
        applyKit(e, P);
      }
    }
    /* the new one goes on where the old one was */ ui.lkSel = null;
    ui.showGains([{ kind: 'item', id: nId, how: 'Combined' }]);
    ok = true;
  } else if (kind.startsWith('bin:') || kind.startsWith('binok:')) {
    // (9.9.0, owner: "throw it away... confirmations... rarity specific, exotic and above") the bag's bin: gone for good; exotic and above, and every
    // chest, asked first
    const ok2 = kind.startsWith('binok:'),
      q = instOf(P, kind.slice(ok2 ? 6 : 4));
    if (!q || isOn(P, q)) return false;
    const it = ITEMS[q.id];
    if (!ok2 && (it.kind === 'chest' || ['exotic', 'legendary', 'mythical'].includes(it.rarity))) {
      const R = RARITY[it.rarity];
      ui.confirm(`Throw away ${it.name}?`, `${R ? rarKind(R.name, it.kind) : ''}. It is gone for good.`, 'Throw away', 'Keep', () => {
        buy('binok:' + q.u);
        ui.renderInventory && ui.renderInventory();
      });
      return false;
    }
    if (removeItem(P, q.u)) {
      ok = true;
      hud.toast(`Threw away ${it.name}`);
    }
  } else if (kind.startsWith('sellgear:')) {
    // (7.5.5, owner) rare and up, and every chest, asked first; a common or uncommon sells on a tap; (9.9.0, owner) only exotic and above now
    const q = instOf(P, kind.slice(9));
    if (!q || isOn(P, q)) return false;
    const it = ITEMS[q.id],
      v = sellValue(q);
    if (it.kind === 'chest' || ['exotic', 'legendary', 'mythical'].includes(it.rarity)) {
      const R = RARITY[it.rarity];
      ui.confirm(
        `Sell ${it.name}?`,
        it.kind === 'chest' ? `${R ? R.name + ' ' : ''}chest, unopened` : R ? rarKind(R.name, it.kind) : '',
        `Sell, ${money(v)}`,
        'Keep',
        () => {
          buy('sellok:' + q.u);
          ui.renderInventory && ui.renderInventory();
          if (ui.catalog && !document.getElementById('catalog').hidden) ui.catalog.render();
        }
      );
      return false;
    }
    return buy('sellok:' + q.u);
  } else if (kind.startsWith('sellok:')) {
    // (2.8.0) selling gear back, for about a third of what it is worth; never what he has on
    const q = instOf(P, kind.slice(7));
    if (q && !isOn(P, q)) {
      const v = sellValue(q);
      if (removeItem(P, q.u)) {
        P.cash = Math.round((P.cash + v) * 100) / 100;
        ok = true;
        hud.toast(`Sold ${ITEMS[q.id].name} · ${money(v)}`);
      }
    }
  } else if (kind.startsWith('up:')) {
    // one more step on a track: every stat it covers improves together
    const id = kind.slice(3),
      T = TRACKS[id];
    const cc = T ? upgradeCoins(P, id) : 0;
    const cur = id === 'tHull' ? ownedHull(P) : lv(P, id); /* (9.5.1) a new hull is the next after the best he owns, whichever is in the water */
    if (
      T &&
      (!T.needs || owns(P, T.needs)) &&
      cur < T.max &&
      (id !== 'tHull' || cur < hullCap(P)) &&
      (P.coins || 0) >= cc &&
      spend(P, upgradeCost(P, id))
    ) {
      P.coins = (P.coins || 0) - cc;
      const mk0 = markOf(statValue(P, 'depth'));
      tlv(P, id);
      P.tlv = Object.assign({}, P.tlv, { [id]: cur + 1 });
      if (id === 'tHull') P.subPick = null;
      ok = true; // (9.5.1) the new one goes in the water
      const mk1 = markOf(statValue(P, 'depth'));
      if (mk1 > mk0) {
        hud.toast(`New sub: ${SUBS[lv(P, 'depth')].name} · ${SUBS[lv(P, 'depth')].rated.toLocaleString()} m`, 'big');
        if (SUB_MARKS[mk1].named && !P.subNamed)
          ui.askSubName(
            P.subName || 'Earl',
            (v) => {
              P.subName = v;
              P.subNamed = true;
              saveProfile(P);
              ui.renderWorkshop();
              hud.toast(`${v} painted on the hull`);
            },
            'The first hull that is truly yours. The yard will paint its name on, and on every hull after it.'
          );
      }
      const has = (sid) => T.stats.includes(sid);
      if (has('air')) {
        const was = e.o2Max;
        e.o2Max = airMax(P);
        e.o2 = Math.min(e.o2Max, e.o2 + (e.o2Max - was));
      }
      if (has('swim')) e.finSpeed = statValue(P, 'swim');
      if (has('sprint')) e.sprintMul = statValue(P, 'sprint');
      if (has('depth') || has('subSpeed') || has('ballast')) applySub(sub, P);
      if (id === 'tPress')
        hud.toast(`Chamber ${lv(P, id) + 1} fitted`, 'big'); // (4.13.0)
      else if (!has('depth')) hud.toast(`${T.name}: level (${lv(P, id)}/${T.max})`);
    }
  } else if (kind.startsWith('suit:')) {
    // (2.8.0) suits are items now: suit:<id> buys one, as item:<id> does
    return buy('item:' + kind.slice(5));
  } else if (kind.startsWith('gear:')) {
    // a new piece of gear, bought once
    const k = kind.slice(5),
      G = GEAR[k];
    if (G && !owns(P, k) && (!G.needs || owns(P, G.needs)) && spend(P, G.price)) {
      P.gear = Object.assign({}, P.gear, { [k]: true });
      ok = true;
      hud.toast(G.name, 'big');
      if (k === 'camera') {
        g.toolSel = 'cam';
        hud.hint('Tap the swap button by the net for the camera; hold still while it takes the picture');
      }
      if (k === 'arm') hud.hint('In the sub, the claw button reaches for an animal; tap it again in the green to close the claw');
    }
  } else if (kind === 'patch' && !sub.imploded && sub.hull < 0.999 && spend(P, PATCH_PRICE)) {
    sub.hull = Math.min(1, sub.hull + 0.4);
    ok = true;
    say(`Hull patched: ${Math.round(sub.hull * 100)} %`, 'sub');
  } else if (kind === 'replace' && sub.imploded && spend(P, replacementPrice(P))) {
    g.sub = new Sub();
    applySub(g.sub, P);
    g.sub.o2 = g.sub.o2Max;
    g.sub.docked = true;
    g.imploded = false;
    ok = true;
    hud.toast(`New sub · rated ${g.sub.rated} m`, 'big');
  } else if (
    kind.startsWith('trap:') &&
    TRAPS[kind.slice(5)] &&
    (convertOldTraps(P), (P.traps[kind.slice(5)] || 0) < TRAPS[kind.slice(5)].max) &&
    spend(P, TRAPS[kind.slice(5)].price)
  ) {
    const tk = kind.slice(5);
    P.traps[tk] = (P.traps[tk] || 0) + 1;
    ok = true;
    ui.showGains([{ kind: 'trap', id: tk, how: 'Bought' }]);
    hud.hint('At the surface, open your bag and tap the trap, then Use, to set it at the depth you choose');
  } else if (
    kind.startsWith('subnet:') &&
    NETS_SUB[kind.slice(7)] &&
    netsOf(g.items)[kind.slice(7)] < NETS_SUB[kind.slice(7)].cap &&
    spend(P, NETS_SUB[kind.slice(7)].price)
  ) {
    netsOf(g.items)[kind.slice(7)]++;
    ok = true; // (4.11.0) up to two beginner nets and one advanced
    ui.showGains([{ kind: 'trawl', id: kind.slice(7), how: 'Bought' }]);
  } else if (kind === 'gallery') {
    const lvG = P.galleryLv || 0;
    if (lvG < GALLERY_STEPS.length && spend(P, GALLERY_STEPS[lvG])) {
      P.galleryLv = lvG + 1;
      ok = true;
      hud.toast(`The aquarium: room for ${gallerySlots(P)}`, 'big');
      audio.cue && audio.cue('wing');
    }
  } else if (kind === 'canisters' && !(P.addons || {}).canisters && spend(P, CANISTERS.price)) {
    P.addons = Object.assign({}, P.addons, { canisters: true });
    g.addons = P.addons;
    ok = true;
    hud.toast('Pressure canisters fitted', 'big');
  } else if (SUB_ADDONS[kind] && !(P.addons || {})[kind] && spend(P, SUB_ADDONS[kind].price)) {
    P.addons = Object.assign({}, P.addons, { [kind]: true });
    g.addons = P.addons;
    ok = true;
    if (kind === 'airBank') {
      const was = g.sub.o2Max;
      applySub(g.sub, P);
      g.sub.o2 = Math.min(g.sub.o2Max, g.sub.o2 + Math.max(0, g.sub.o2Max - was));
    } // the new bottles come full
    hud.toast(`Fitted: ${SUB_ADDONS[kind].name.toLowerCase()}`, 'big');
  } else if (SUPPLIES[kind] && (g.items[kind] || 0) + ((P.spare && P.spare[kind]) || 0) < supplyMax(P, kind) && spend(P, SUPPLIES[kind].price)) {
    // (5.10.10) one lure in all, an old one included // (5.6.9) what is on the belt and what waits in the locker
    if ((kind === 'necklace' || kind === 'glowAdv') && glowKind() !== kind) {
      P.spare = P.spare || {};
      P.spare[kind] = (P.spare[kind] || 0) + 1;
    } // (6.0.1) the kind not on the belt waits in the locker
    else if (kind === 'film' && (g.items.film || 0) >= gear(P, 'cam').shots) {
      P.spare = P.spare || {};
      P.spare.film = (P.spare.film || 0) + 1;
    } // (6.5.1) the camera is loaded: the spare stack
    else {
      g.items[kind] = g.items[kind] || 0;
      g.items[kind]++;
    }
    ok = true;
    ui.showGains([{ kind: 'supply', id: kind, how: 'Bought' }]);
  }
  if (ok) {
    syncProfile();
    saveProfile(P);
    audio.ready && audio.sale();
  }
  return ok;
}
