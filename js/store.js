// (6.4.0) The Shop and Events, two screens off the left menu. The Shop sells chests for cash: three standard ones (the
// pine crate, the footlocker, the Siren's casket) and one deal that changes every four hours among the rest. Events
// holds the daily gift: a seven-day calendar, one gift a day; a day missed pauses it, it never resets. Day 7 is
// Poseidon's chest; then it starts again at day 1.
import { CHESTS, chestPicture } from './chests.js';
import { RARITY } from './item_data.js';
import { playerLevel } from './quests.js';
import { TRAPS, money } from './economy.js';
import { PETS, PET_TIERS, MAX_LEVEL, petsOwned, petUnlocked, petLevel } from './petshop.js';

export const STANDARD = ['crate', 'footlocker', 'siren'];
const DEALS = ['crate3', 'tea', 'case', 'case3', 'strongbox', 'salvage', 'expedition', 'leviathan', 'poseidon'];
const SLOT = 4 * 3600e3;
export const dealNow = (t = Date.now()) => DEALS[Math.floor(t / SLOT) % DEALS.length];
export const dealLeft = (t = Date.now()) => (Math.floor(t / SLOT) + 1) * SLOT - t;
// the seven gifts
// (6.5.1) the first week is a new player's own, given once: a pine crate, $250 (7.3.9), advanced glow sticks, a fish trap, a
// station case, $1,000 (7.3.9) and a Siren's casket. From the second week the calendar repeats, its gifts set by the hidden
// player level (quests.js playerLevel): the chests, the cash and the glow sticks grow with him; day 7 is the week's chest
export const WEEK1 = [
  { k: 'chest', v: 'crate' },
  { k: 'cash', v: 250 },
  { k: 'glow', v: 3, adv: true },
  { k: 'trap', v: 'fish' },
  { k: 'chest', v: 'case' },
  { k: 'cash', v: 1000 },
  { k: 'chest', v: 'siren' } // (7.3.9, owner) $250 and $1,000 (they were $1,000 and $5,000: a sub or two early on)
];
const TIERS = [
  // [up to level, daily chest, cash days 2 and 6, advanced glow sticks, the week's chest]
  [3, 'crate', [75, 160], false, 'footlocker'],
  [6, 'case', [380, 800], false, 'siren'], // (7.3.9) the cash a quarter to a fifth of before, as week one's
  [9, 'footlocker', [1500, 3000], true, 'leviathan'],
  [10, 'strongbox', [3000, 6000], true, 'poseidon']
];
export function calWeek(P) {
  calState(P);
  if (!(P.cal.week > 0)) return WEEK1;
  const L = playerLevel(P),
    t = TIERS.find((q) => L <= q[0]) || TIERS[3],
    [, ch, cash, adv, wk] = t;
  return [
    { k: 'chest', v: ch },
    { k: 'cash', v: cash[0] },
    { k: 'glow', v: 3, adv },
    { k: 'coin', v: 1 },
    { k: 'chest', v: ch },
    { k: 'cash', v: cash[1] },
    { k: 'chest', v: wk }
  ];
}
// (7.4.12, owner) pearls with every daily gift. (7.6.2, owner: pearls are fuel) 10 a day, and 100 more at the end of each week
export const giftPearls = (day) => (day === 6 ? 110 : 10);
// (7.4.26, owner) the next gift a full 24 hours after the last was claimed, timed by the server's clock (the Date of a
// reply from the game's own host; the phone's clock only until that has answered), not the phone's midnight
export const GIFT_MS = 24 * 3600e3;
let SKEW = 0;
export const serverNow = () => Date.now() + SKEW;
export async function syncServerTime() {
  try {
    const t0 = Date.now(),
      r = await fetch(location.origin + '/?time=' + t0, { method: 'HEAD', cache: 'no-store' }),
      d = Date.parse(r.headers.get('date') || '');
    if (d) SKEW = d + 500 - (t0 + Date.now()) / 2;
  } catch (e) {
    /* offline: the phone's clock */
  }
}
export const giftWait = (P) => {
  calState(P);
  return P.cal.lastT ? Math.max(0, P.cal.lastT + GIFT_MS - serverNow()) : 0;
};
export function calState(P) {
  if (!P.cal) P.cal = { day: 0, last: null };
  return { day: P.cal.day, ready: giftWait0(P) <= 0 };
}
const giftWait0 = (P) => (P.cal.lastT ? P.cal.lastT + GIFT_MS - serverNow() : 0);
// hours, minutes and seconds, ticking
export const hms = (ms) => {
  const s = Math.ceil(ms / 1000),
    h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60),
    x = s % 60,
    p = (n) => String(n).padStart(2, '0');
  return `${h} h ${p(m)} min ${p(x)} s`;
};
export function calClaimed(P) {
  calState(P);
  P.cal.lastT = serverNow();
  P.cal.day = (P.cal.day + 1) % 7;
  if (P.cal.day === 0) P.cal.week = (P.cal.week || 0) + 1;
} // (6.5.1) a week done: the next is the level's
export const giftName = (r) =>
  r.k === 'chest'
    ? CHESTS[r.v].name
    : r.k === 'cash'
      ? money(r.v, false)
      : r.k === 'glow'
        ? `${r.v} ${r.adv ? 'advanced ' : ''}glow sticks`
        : r.k === 'trap'
          ? TRAPS[r.v]
            ? TRAPS[r.v].name
            : 'Trap'
          : `${r.v} old coin${r.v > 1 ? 's' : ''}`;
const hrs = (ms) => {
  const h = Math.floor(ms / 3600e3),
    m = Math.floor((ms % 3600e3) / 60e3);
  return h ? `${h} h ${m} min` : `${m} min`;
};

// the Shop: a row of chests, each its picture, name, tier, items, price and Buy
// (6.9.0, 7.4.13) the Test tab: for testing only, behind ?dev (purchases.js isTestStore), so it can
// never reach the App Store build. Cash, any chest (into the locker, to open), every ability, any item, and resets.
export function testHtml(P, items) {
  const chest = Object.entries(CHESTS)
    .map(([k, C]) => `<button data-test="chest|${k}">${C.name}</button>`)
    .join('');
  // (7.6.20, owner) items and skills apart, each sorted by rarity (then by name), in groups under each rarity
  const ORD = ['common', 'uncommon', 'rare', 'exotic', 'undocumented', 'legendary', 'mythical'],
    rk = (r) => {
      const i = ORD.indexOf(r);
      return i < 0 ? 99 : i;
    };
  const group = (L) => {
    const S2 = L.slice().sort((a, c) => rk(a.rarity) - rk(c.rarity) || a.name.localeCompare(c.name));
    let out = '',
      cur = null;
    for (const it of S2) {
      if (it.rarity !== cur) {
        if (cur !== null) out += '</optgroup>';
        cur = it.rarity;
        out += `<optgroup label="${(RARITY[cur] && RARITY[cur].name) || cur}">`;
      }
      out += `<option value="${it.id}">${it.name}${it.kind === 'ability' && it.fam && !it.name.toLowerCase().startsWith(String(it.fam).toLowerCase()) ? ` (${it.fam})` : ''}</option>`;
    }
    return out + (cur !== null ? '</optgroup>' : '');
  };
  const opts = group(items.filter((it) => it.kind !== 'ability')),
    skills = group(items.filter((it) => it.kind === 'ability'));
  return `<div class="st-plate kit-panel st-test st-shopplate"><button class="st-x" aria-label="Close">×</button>${shopTabs('test', true, P)}
    <div class="tt-rows"><div class="tt-row"><b>Pearls</b><button data-test="pearls|50">+50</button><button data-test="pearls|500">+500</button></div><div class="tt-row"><b>Cash</b><button data-test="cash|1000">+$1,000</button><button data-test="cash|10000">+$10,000</button><button data-test="cash|100000">+$100,000</button><button data-test="cash|1000000">+$1,000,000</button></div>
    <div class="tt-row"><b>Chests</b>${chest}</div>
    <div class="tt-row"><b>Abilities</b><button data-test="abil|all">Every ability</button><button data-test="abil|ready">Cooldown ready</button><button data-test="abil|full">All skills, full charges</button></div>
    <div class="tt-row"><b>Items</b><select class="tt-item">${opts}</select><button data-test="item|tt-item">Give</button><button data-test="item3|tt-item">Give 3</button></div>
    <div class="tt-row"><b>Skills</b><select class="tt-skill">${skills}</select><button data-test="item|tt-skill">Give</button><button data-test="item3|tt-skill">Give 3</button></div>
    <div class="tt-row"><b>Teleport</b><button data-test="depth2|go">Test depth 2</button></div>
    <div class="tt-row"><b>Deep test</b><button data-test="deep|300">300 m</button><button data-test="deep|700">700 m</button><button data-test="deep|1500">1,500 m</button><button data-test="deep|3000">3,000 m</button><button data-test="deep|4400">4,400 m</button></div>
    <div class="tt-row"><b>Reset</b><button data-test="reset|lessons">Lessons</button><button data-test="reset|tutorial">Tutorial</button><button data-test="reset|board">First board</button></div></div></div>`;
}
// (7.3.9, owner) the shop's tabs: chests (for cash), pets (for pearls), and Test (behind ?dev)
export const shopTabs = (on, test, P) =>
  (P
    ? `<div class="pet-have"><img class="st-pearl" src="assets/ui/icons/pearl.png" alt=""><b>${Math.floor(P.pearls || 0).toLocaleString('en-US')}</b></div>`
    : '') +
  `<div class="st-tabs">${[
    ['shop', 'Chests'],
    ['scrolls', 'Scrolls'],
    ['pets', 'Pets'],
    ['helmets', 'Helmets'],
    /* (10.0.0, owner: "too many tabs") Coins is on the Pearls page now (shelf.js bankHtml) */ ['pearls', 'Pearls'],
    ...(test ? [['test', 'Test']] : [])
  ] /* (7.6.2, owner) the pearl pages */
    .map(
      ([k, n]) =>
        `<button${k === on ? ' class="on"' : ''} data-tab="${k}">${k === 'test' ? '' : `<i class="st-ti" style="background-image:var(--ti-${k})"></i>`}<span>${n}</span></button>`
    )
    .join('')}</div>`; // (7.6.74, owner) folder tabs of the panel's steel, each with its painted picture (ui.js tabIcons)
// (7.4.14, owner) the pets, for pearls: every kind in petshop.js, by tier (7.6.2: exotic 400, legendary 1,000, mythical 2,500). A kind
// shows once one of its species has been caught; until then a dark outline and "Catch one to unlock". Owned: its stars
// (one a level) and Take out / With you. Bought: asked first, then it comes out with him
export const petStars = (n, max = MAX_LEVEL) =>
  `<span class="pet-stars" aria-label="Level ${n}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('')}</span>`;
export function petsHtml(P, test, picOf, nameOf, cat = 'pets') {
  const owned = petsOwned(P),
    cur = P.pet && P.pet.id,
    have = Math.floor(P.pearls || 0);
  void cat;
  const pearl = '<img class="st-pearl" src="assets/ui/icons/pearl.png" alt="">';
  const sec = (tier) => {
    const T = PET_TIERS[tier] || {},
      R = RARITY[tier] || {},
      L = PETS.filter((q) => q.tier === tier);
    if (!L.length) return ''; /* (7.4.26, owner) one list: the photographed-only kinds among the rest */
    const cards = L.map((q) => {
      const R = RARITY[q.tier],
        mine = owned.has(q.id),
        out = cur === q.id,
        open = petUnlocked(P, q.id);
      if (!open)
        return `<div class="st-card pet-card locked"><img src="${picOf(q.id)}" alt=""><b>Unknown</b><span class="st-r">${q.excl ? 'Photograph one to unlock' : 'Catch one to unlock'}</span></div>`;
      const btn = out
        ? '<button disabled>With you</button>'
        : mine
          ? `<button data-pet="${q.id}">Take out</button>`
          : `<button data-pet="${q.id}" ${have < q.pearls ? 'disabled' : ''}>${pearl}${q.pearls}</button>`;
      return `<div class="st-card pet-card r-${q.tier}"><img src="${picOf(q.id)}" alt=""><b style="color:${R.col}">${nameOf(q.id)}</b>${mine ? petStars(petLevel(P, q.id)) : `<span class="st-r" style="color:${R.col}">${R.name} pet</span>`}${btn}</div>`;
    }).join('');
    return `<h3 class="pet-tier" style="color:${R.col}">${R.name} <span>${pearl}${T.pearls}</span></h3><div class="st-pets">${cards}</div>`;
  };
  return `<div class="st-plate kit-panel st-petshop st-shopplate"><button class="st-x" aria-label="Close">×</button>${shopTabs('pets', test, P)}<div class="pet-scroll">${['exotic', 'legendary', 'mythical'].map(sec).join('')}</div></div>`;
}
export function storeHtml(P, test = false) {
  const card = (key, deal) => {
    const C = CHESTS[key],
      R = RARITY[C.tier];
    return `<div class="st-card r-${C.tier}${deal ? ' deal' : ''}">${deal ? `<span class="st-deal">Deal, ${hrs(dealLeft())} left</span>` : ''}<button class="st-i" data-rates="${key}" aria-label="Details"><i>i</i></button><img src="${chestPicture(C.look, 220, 160)}" alt=""><b style="color:${R.col}">${C.name}</b><span class="st-r" style="color:${R.col}">${R.name}</span><span class="st-n">${C.n} item${C.n > 1 ? 's' : ''}</span><button data-store="${key}" ${(P.cash || 0) < C.price ? 'disabled' : ''}>${money(C.price, false)}</button></div>`;
  };
  return `<div class="st-plate kit-panel st-shopplate"><button class="st-x" aria-label="Close">×</button>${shopTabs('shop', test, P)}<div class="st-row">${STANDARD.map((k) => card(k, false)).join('')}${card(dealNow(), true)}</div></div>`;
}
// Events: the daily gift, seven days in a row
// (6.5.0) today's gift and its Claim button pulse slowly; once claimed, the next day's button is greyed and carries the
// time left until it can be claimed (10.0.0: on the button, under its day). A tap on any day shows what it is (a chest, its odds)
export function eventsHtml(P, coinPic, glowPic, picOf, cashPic) {
  const st = calState(P),
    W = calWeek(P);
  const days = W.map((r, i) => {
    const done = i < st.day,
      now = i === st.day,
      pic =
        r.k === 'chest'
          ? chestPicture(CHESTS[r.v].look, 120, 90)
          : r.k === 'coin'
            ? coinPic
            : r.k === 'glow'
              ? r.adv && picOf
                ? picOf('supply', 'glowAdv')
                : glowPic
              : r.k === 'trap' && picOf
                ? picOf('trap', r.v)
                : r.k === 'cash'
                  ? cashPic || null
                  : null; // (7.3.0) the painted notes, not a "$"
    const box = `<button class="ev-day${done ? ' done' : ''}${now && st.ready ? ' now' : ''}${now && !st.ready ? ' next' : ''}" data-evday="${i}"${r.k === 'chest' ? ` data-rates="${r.v}"` : ''}><span class="ev-n">Day ${i + 1}</span>${pic ? `<img src="${pic}" alt="">` : '<i class="ev-cash">$</i>'}<span class="ev-g">${giftName(r)}</span><span class="ev-p"><img src="assets/ui/icons/pearl.png" alt="">${giftPearls(i)}</span>${done ? '<i class="ev-tick">✓</i>' : ''}</button>`;
    // (10.0.0, owner) "Claim directly under the day's box, the day about to be claimed larger than those to come, no
    // dead space": the day in hand is a wider column, its box over its own Claim; waiting, the greyed button carries the clock
    return now
      ? `<div class="ev-col">${box}${st.ready ? '<button class="ev-claim" data-ev="claim">Claim</button>' : `<button class="ev-claim" disabled><span class="ev-wait">${hms(giftWait(P))}</span></button>`}</div>`
      : box;
  }).join('');
  return `<div class="st-plate kit-panel ev"><button class="st-x" aria-label="Close">×</button><h2>Daily gift</h2><div class="ev-row">${days}</div></div>`;
}
