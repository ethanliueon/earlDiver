// The shops' websites (2.6.0; one engine for every shop with a computer since 3.0.0). Bayside Marine Supply on
// the Margaret's cabin computer, the research station's stores terminal, and Dave's own homemade site: the
// same plain old shop website (categories down the side, product cards, a product page with Good for / Not
// for and what changes against what he has on, a wishlist, a cart and one checkout), each with its own name,
// colours and stock (its specialties). Bought things go into the locker, to be put on in the inventory (B).
// Gear can be sold back wherever there is a shop. The old one has no website (see main.js / render.js).
import { tierFinish, tierOf } from './tier_fx.js'; // (9.25.0)
import { liveNote } from './tier_live.js'; // (10.1.0)
import { ITEMS, ITEMS_OF, kitOf, ownsItem, worn as wornItem, RARITY, isOn, sellValue, LOCKER, lockerFree, bagSlotOf } from './items.js';
import { scrollSellPearls } from './shelf.js'; // (10.14.0) scrolls on a shop's Sell side, for pearls
import { drawScroll3 } from './scrolls.js';
import { TRAPS, SUPPLIES, supplyMax, money, moneyExact, owns, kit } from './economy.js';
import { NETS_SUB, netsOf } from './capture.js';
import { toolIcon } from './tools_draw.js';
import { drawSpecialPicture, drawSuitFlat } from './item_art.js';
import { drawChest } from './chest_art.js';
import { drawHelmetPicture } from './helmets.js'; // (7.38.0)
import { drawFins3, drawCam3, drawTank3, drawBag3, drawNet3 } from './gear_art.js';
import { TAU } from './util.js';
import { chestsOf, oddsText, chestPicture } from './chests.js';
import { rarKind, skillsHtml } from './itemcard.js';
import { drawCash } from './coins.js';
import { kitPanels } from './kitframe.js'; // (9.9.0) the shop's panels in the owner's steel frame
import { drawTrawl3, drawTrap3, drawFilm3, drawMed3 } from './kit_art.js'; // (6.5.1) the trawl nets, traps and small supplies, drawn solid

// the shops with a website: their names, look and stock. cats: the categories in the side bar (null: a gap)
export const WEBSHOPS = {
  bayside: {
    title: 'Bayside Marine Supply',
    sub: 'Harbour Road, since 1974',
    stock: 'catalog',
    theme: 'bayside',
    lede: 'Diving gear and supplies, sent out to the boat the same day.',
    newIn: ['item:sipper', 'item:macro', 'item:long', 'item:split', 'item:s130'],
    cats: [
      ['home', 'Home'],
      null,
      ['net', 'Hand nets'],
      ['cam', 'Cameras'],
      ['trawl', 'Trawl nets'],
      ['trap', 'Traps'],
      null,
      ['suit', 'Suits'],
      ['fins', 'Fins'],
      ['tank', 'Air'],
      ['bag', 'Bags'],
      null,
      ['supply', 'Supplies'],
      ['sell', 'Sell your gear']
      // (4.0.0: the yard is on the Margaret now, P)
    ] /* (7.6.23, owner) the subs are sold at the shipyard barge now */ /* (6.4.0) chests are in the game's own Shop now. (7.6.0, owner) the sub yard on the computer too: it was found only from the docked sub */,
    chestTitle: 'Surplus crates',
    chestLede: 'Returns and odd lots from the back room, sold sealed. You get one thing, whatever is in it.'
  },
  station: {
    title: 'Station Stores',
    sub: 'Abyssal Research Station, 280 m, requisitions',
    stock: 'station',
    theme: 'station',
    lede: 'Surplus and spare equipment from the station stores, released to visiting divers. Delivered to your locker.',
    newIn: [],
    cats: [
      ['home', 'Index'],
      null,
      ['cam', 'Cameras'],
      ['suit', 'Cold-water suits'],
      null,
      ['net', 'Hand nets'],
      ['fins', 'Fins'],
      ['tank', 'Air'],
      ['bag', 'Bags'],
      null,
      ['sell', 'Return equipment']
    ],
    chestTitle: 'Equipment cases',
    chestLede: 'Sealed cases of kit the scientists stopped using. One item in each, unlisted.'
  },
  dave: {
    title: "Dave's Haul",
    sub: '1,200 m down, cash only, no refunds',
    stock: 'dave',
    theme: 'dave',
    lede: "Deep gear, second hand and first rate. If it's on here, I've got it. If it isn't, I haven't. — Dave",
    newIn: [],
    cats: [
      ['home', 'Front page'],
      null,
      ['tank', 'Air'],
      ['suit', 'Deep suits'],
      ['net', 'Big-game nets'],
      null,
      ['fins', 'Fins'],
      ['bag', 'Bags'],
      ['cam', 'Cameras'],
      ['trap', 'Deep trap'],
      null,
      ['finds', 'Dave buys'],
      ['sell', 'Sell me your gear']
    ], // (7.3.0) the deep trap is his
    chestTitle: 'Boxes, unopened',
    chestLede: "Whatever came down on the rope. I haven't looked. I say."
  }
};
const ITEM_CATS = ['net', 'cam', 'fins', 'tank', 'bag', 'suit'];
const LEDE = {
  net: 'You carry one; change it in your bag.',
  cam: 'Hold still while the shutter is open; sell the pictures at the boat. The higher its Quality, the more each picture earns. Film is bought by the exposure.',
  trawl: "One in the sub's belly hatch; used up in one haul.",
  trap: 'Set from the surface, on a line from a buoy.',
  suit: 'One worn at a time.',
  fins: 'How fast you swim, and how hard they are on your air.',
  tank: 'How long you can stay down.',
  bag: 'How many animals you can carry.',
  supply: 'Bought by the number.'
};

const mm = (v) => `${v.toFixed(2)} m`; // (6.0.8) fish size in metres, two places, no "up to"
// (owner, 7.3.0) the floor stays in the figures; the words say why
const sizeOf = (it) => (it.minLen ? `${it.minLen.toFixed(2)}–${mm(it.maxLen)}` : mm(it.maxLen));
const secs = (s) => (s >= 60 ? `${Math.floor(s / 60)} min ${Math.round(s % 60)} s` : `${Math.round(s)} s`);
const x = (v) => `×${(Math.round(v * 100) / 100).toString()}`;
// (7.3.0) a name in its rarity's colour, but a common one in black: its grey was faint on the pale pages
const nameCol = (r) => (r === 'common' ? '#000' : RARITY[r] ? RARITY[r].col : 'inherit');
const n2 = (v) => String(+(+v).toFixed(2));
// (5.12.0) a skill that raises one of an item's numbers directly shows on that number, in green: the boosted figure, and
// in brackets what the skill adds. Haste on fins: speed (6 % a level); Rebreathing on a tank: air (10 % a level); Deep
// Pockets on a bag: animals (one a level). sk: the skills on that very item ([[skill, level], ...])
export function boostOf(kind, label, it, sk) {
  const lv = (k) => (sk || []).reduce((a, q) => a + (q && q[0] === k ? q[1] : 0), 0);
  if (kind === 'fins' && label === 'Speed' && lv('haste')) {
    const b = it.swim,
      add = b * 0.06 * lv('haste');
    /* (6.5.8) real figures */ return { txt: n2(b + add), add: '+' + n2(add), val: it.swim * (1 + 0.06 * lv('haste')) };
  }
  if (kind === 'tank' && label === 'Air' && lv('rebreathing')) {
    const add = Math.round(it.air * 0.1 * lv('rebreathing'));
    return { txt: `about ${secs(it.air + add)}`, add: `+${add} s`, val: it.air + add };
  }
  if (kind === 'bag' && label === 'Spaces' && lv('pockets')) {
    const add = [0, 2, 5, 10, 20][Math.min(4, lv('pockets'))];
    return { txt: String(it.slots + add), add: `+${add}`, val: it.slots + add };
  }
  // (6.0.8) a net's or camera's own skills, counted into its figures as the game counts them (economy.js gear): Oversized
  // +10 % fish size a level, Overreaching +10 % reach, Quickdraw 8 % off the swing (not under 0.3 s), Shutterbug +2 shots
  if (kind === 'net' && label === 'Fish size' && lv('oversized') && it.maxLen) {
    const v = +(it.maxLen * (1 + 0.1 * lv('oversized'))).toFixed(2),
      add = v - it.maxLen;
    return { txt: it.minLen ? `${it.minLen.toFixed(2)}–${v.toFixed(2)} m` : `${v.toFixed(2)} m`, add: `+${add.toFixed(2)} m`, val: v };
  }
  if ((kind === 'net' || kind === 'cam') && label === 'Reach' && lv('overreaching') && it.range) {
    const v = +(it.range * (1 + 0.1 * lv('overreaching'))).toFixed(2);
    return { txt: `${v} m`, add: `+${(v - it.range).toFixed(2)} m`, val: v };
  }
  if (kind === 'cam' && label === 'Range' && lv('overreaching') && it.range) {
    const v = +(it.range * (1 + 0.1 * lv('overreaching'))).toFixed(2);
    return { txt: `${v} m`, add: `+${(v - it.range).toFixed(2)} m`, val: v };
  }
  if (kind === 'net' && label === 'Swing speed' && lv('quickdraw') && it.time) {
    const v = Math.max(0.3, it.time * (1 - 0.08 * lv('quickdraw')));
    return { txt: `${v.toFixed(2)} s`, add: `−${(it.time - v).toFixed(2)} s`, val: -v };
  }
  if (kind === 'cam' && label === 'Space' && lv('shutterbug') && it.shots) {
    const v = it.shots + 2 * lv('shutterbug');
    return { txt: `${v}`, add: `+${2 * lv('shutterbug')}`, val: v };
  }
  return null;
}
export function measureHtml(kind, row, it, sk) {
  const B = boostOf(kind, row[0], it, sk);
  return B ? `<span class="boost">${B.txt} <small>(${B.add})</small></span>` : row[1](it);
}
// the same skills on another kind of item raise the stat of what they lift (Haste on a suit: his speed), shown as its own green line
export function crossBoosts(kind, sk) {
  const lv = (k) => (sk || []).reduce((a, q) => a + (q && q[0] === k ? q[1] : 0), 0),
    out = [];
  if (kind !== 'fins' && lv('haste')) out.push(['Speed', `+${6 * lv('haste')} %`]);
  if (kind !== 'tank' && lv('rebreathing')) out.push(['Air', `+${10 * lv('rebreathing')} %`]);
  if (kind !== 'bag' && lv('pockets')) out.push(['Spaces', `+${[0, 2, 5, 10, 20][Math.min(4, lv('pockets'))]}`]);
  return out;
}
// (9.8.0) an air-use factor said as efficiency: 0.94 is "+6 %", 1.05 is "−5 %", 1 is "normal"
const effOf = (k) => {
  const v = Math.round((1 - k) * 100);
  return v > 0 ? `+${v} %` : v < 0 ? `−${-v} %` : 'normal';
};
// the numbers compared, per kind: [label, value as text, a number to compare, higher is better?]
export const MEASURES = {
  net: [
    ['Catch rate', (it) => `${Math.round((it.success || 0) * 100)} %`, (it) => it.success || 0, true] /* (7.7.0, owner) */,
    ['Fish size', sizeOf, (it) => it.maxLen, true],
    ['Reach', (it) => `${it.range} m`, (it) => it.range, true],
    ['Swing speed', (it) => `${it.time.toFixed(2)} s`, (it) => -it.time, true]
  ], // (6.0.8) just the seconds
  slurp: [
    ['Fish size', sizeOf, (it) => it.maxLen, true],
    ['Reach', (it) => `${it.range} m`, (it) => it.range, true],
    ['Reload', (it) => `${it.time} s`, (it) => -it.time, true]
  ],
  tag: [
    ['Range', (it) => `${it.range} m`, (it) => it.range, true],
    ['Reload', (it) => `${it.time} s`, (it) => -it.time, true]
  ],
  cam: [
    ['Quality', (it) => (it.idx || 10).toFixed(2), (it) => it.idx || 10, true],
    /* (5.10.10) */ [
      'Space' /* (10.2.3, owner: "make it 'space' and write the stat as '18' with a little exposure icon"; it was Holds, 18 exposures) */,
      (it) => `${it.shots}`,
      (it) => it.shots,
      true
    ],
    ['Shutter', (it) => `${it.exp} s`, (it) => -it.exp, true],
    ['Range', (it) => `${it.range} m`, (it) => it.range, true]
  ],
  fins: [
    ['Speed', (it) => n2(it.swim), (it) => it.swim, true],
    ['Efficiency', (it) => effOf(it.airUse ?? 1), (it) => -(it.airUse ?? 1), true]
    // (9.8.0, owner: "instead of saying Air -6 %... efficiency +6 %") the air a fin saves, said as what is good // (7.6.49, owner) the sprint figure is
    // gone: a stiffer kick is easier on air // (6.5.8) the real figure: the rubber fins 1, the best about 3
  ],
  tank: [
    ['Air', (it) => `about ${secs(it.air)}`, (it) => it.air, true],
    [
      'Speed' /* (10.0.18, owner: "no slower" was confusing) a figure, and no row at all for a tank that costs no speed */,
      (it) => (it.speed >= 1 ? '' : `−${Math.round((1 - it.speed) * 100)} %`),
      (it) => it.speed,
      true
    ]
  ],
  bag: [['Spaces', (it) => `${it.slots}`, (it) => it.slots, true]], // (5.14.0)
  suit: [
    ['HP', (it) => `+${it.health || 0}`, (it) => it.health || 0, true] /* (9.8.0, owner: "HP + x instead of health") */,
    [
      'Safe depth' /* (10.0.16, owner: "Pressure resistance" is the skill's; the bag says "Safe to") */,
      (it) => `${it.press} m`,
      (it) => it.press,
      true
    ],
    ['Efficiency', (it) => effOf(it.air), (it) => -it.air, true] /* (6.5.8) the wetsuit's x1.05 shown too; (9.8.0) as efficiency */
  ] // (5.12.0) no speed: fins alone give it
};
// (10.0.16, owner) one figure's row, for the shop's card and the bag's: the figure straight after its name, always bone, and what it
// gains or loses against the thing he has on (`cur`) in brackets, bright with a rising sliver when better, dim with a falling one when worse
const figNum = (t) => {
  const m = /([+\-−]?)(\d+(?:\.\d+)?)(?!.*\d)(.*)$/.exec(String(t));
  return m
    ? { v: (m[1] === '−' || m[1] === '-' ? -1 : 1) * parseFloat(m[2]), dp: (m[2].split('.')[1] || '').length, unit: m[3] }
    : String(t) === 'normal'
      ? { v: 0, dp: 0, unit: ' %' }
      : null;
};
export function figRow(cls, kind, r, it, sk, cur) {
  if (r[1](it) === '') return ''; /* (10.0.18) a row with nothing to say is left out */
  const d = cur && cur !== it ? r[2](it) - r[2](cur) : 0,
    c = d > 1e-9 ? ' up' : d < -1e-9 ? ' down' : '';
  let t = '';
  if (c) {
    const a = figNum(r[1](it)),
      b = figNum(r[1](cur));
    if (a && b) {
      const dv = a.v - b.v,
        dp = Math.max(a.dp, b.dp);
      if (Math.abs(dv) > 1e-9) t = `${dv > 0 ? '+' : '−'}${Math.abs(dv).toFixed(dp)}${(a.unit || b.unit).replace(/ exposures/, '')}`;
    }
  }
  // (10.2.3, owner: "write the stat as '18' with a little exposure icon") one frame of film after the count: a strip's edge with its perforations and
  // the picture's window, in the row's own bone (the game's film roll, tried first, was a dark speck at this size)
  const film =
    kind === 'cam' && r[0] === 'Space'
      ? `<svg class="st-film" viewBox="0 0 26 20" aria-hidden="true"><rect x="1" y="1" width="24" height="18" rx="1.6" fill="rgba(230,221,206,0.16)" stroke="#d8cfbd" stroke-width="1.5"/><rect x="6.2" y="5.4" width="13.6" height="9.2" rx="0.8" fill="#d8cfbd" opacity="0.82"/>${[3.2, 8.2, 13.2, 18.2].map((x) => `<rect x="${x + 0.6}" y="2.3" width="2.6" height="1.7" fill="#d8cfbd"/><rect x="${x + 0.6}" y="16" width="2.6" height="1.7" fill="#d8cfbd"/>`).join('')}</svg>`
      : '';
  return `<div class="${cls}${c}"><span>${r[0]}</span><b>${measureHtml(kind, r, it, sk)}${film}</b>${c && t ? `<i>(${t})</i>` : '' /* (10.0.18) no lone mark where the change has no figure (a tank's air) */}</div>`;
}

// (9.9.0, owner: "you buy from Margaret's Hut, you buy from Finn's Station, you buy from Dave's Haul... the people's
// profiles show on the corner, like how they appear on the text boxes"; docs/PLAN_V9_MASTER.md part 4) every shop is a
// place with one shop screen in the kit, never a website: the keeper's portrait in the corner as on the talk plate (an
// empty corner once they are gone), the shop's name on its plate, the categories as tabs ("For you" first), the stock as
// a grid of three in sunken wells (a name over the better things only, the price at the foot), the thing chosen shown in
// the panel on the right (its name in its rarity's colour, what kind of thing, the picture, its two key figures, what it
// is, its skill) with the red Buy; Buy and Sell at the foot beside the money. The stock, the prices and buying are as
// they were (entries, h.buy).
// (9.9.1, owner: "way too many tabs. make a fixed amount of tabs for every store... 5 max") the same five tabs in every
// shop; a shop that sells nothing of a kind shows its tab empty. Dave's "Dave buys" is on his Sell side.
// (9.10.1, owner: "for you, gear, nets, supplies (gear includes cameras) - and for you never include supplies") four
// tabs; cameras go under Gear, after the bags. For you holds only gear and nets (forYou below), never supplies.
const TABS = [
  ['you', 'For you'],
  ['gear', 'Gear'],
  ['net', 'Nets'],
  ['supply', 'Supplies']
];
const TAB_CATS = { gear: ['suit', 'fins', 'tank', 'bag', 'cam'], net: ['net', 'trawl'], supply: ['supply', 'trap'] };
const SHOP_LOOK = { bayside: { name: "Margaret's Hut" }, station: { name: "Finn's Station" }, dave: { name: "Dave's Haul" } };
const escH = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export class Catalog {
  constructor(root, hooks) {
    this.root = root;
    this.h = hooks;
    this.id = 'bayside';
    this.cfg = WEBSHOPS.bayside;
    this.tab = 'you';
    this.mode = 'buy';
    this.sel = null;
    this.carts = {};
    root.innerHTML = `<div class="sp-main"><div class="sp-name"><b></b></div><nav class="sp-tabs"></nav>
        <div class="sp-gridwrap kit-panel" data-seed="5"><div class="sp-grid"></div></div>
        <div class="sp-foot"><button class="sp-mode" data-mode="buy">Buy</button><button class="sp-mode" data-mode="sell">Sell</button><div class="sp-money"><b></b></div></div></div>
      <aside class="sp-detail kit-panel" data-seed="9"></aside><button class="sp-x" aria-label="Close"></button>`;
    root.addEventListener('click', (ev) => {
      const t = ev.target;
      if (t.closest('.sp-x')) {
        this.h.close();
        return;
      }
      const stb = t.closest('[data-selltab]');
      if (stb) {
        this.sellTab = stb.dataset.selltab;
        this.sel = null;
        this.render();
        return;
      }
      const tb = t.closest('[data-tab]');
      if (tb) {
        this.tab = tb.dataset.tab;
        this.sel = null;
        this.render();
        this.root.querySelector('.sp-grid').scrollTop = 0;
        return;
      }
      const md = t.closest('[data-mode]');
      if (md) {
        this.mode = md.dataset.mode;
        this.sellTab = 'locker';
        this.sel = null;
        this.render();
        return;
      }
      const cell = t.closest('[data-k]');
      if (cell) {
        this.sel = cell.dataset.k;
        this.render();
        return;
      }
      const b = t.closest('[data-buy]');
      if (b && !b.disabled) {
        this.h.buy(b.dataset.buy);
        this.render();
        return;
      }
      const sf = t.closest('[data-sellfind]');
      if (sf) {
        this.h.sellFind && this.h.sellFind(sf.dataset.sellfind);
        this.render();
        return;
      }
      if (t === root) this.h.close();
    });
  }
  // open a shop: its keeper, its name, its stock
  show(id = 'bayside') {
    this.id = WEBSHOPS[id] ? id : 'bayside';
    this.cfg = WEBSHOPS[this.id];
    this.look = SHOP_LOOK[this.id];
    this.root.className = 'shopplace sp-' + this.id;
    this.tab = 'you';
    this.mode = 'buy';
    this.sellTab = 'locker';
    this.sel = null;
    const P = this.h.getProfile(),
      st = (P && P.story) || {};
    /* (10.0.14, owner: "like vfo we dont hightlight the characters zoomed in the shop") no keeper's portrait in a shop: as tall as the screen it showed every too-clean feature; faces stay on the talk plate, small */
    this.root.querySelector('.sp-name b').textContent =
      this.id === 'station' && st.finnGone ? 'Station 7' /* (10.0.0) once Finn is dead the shop is no longer his */ : this.look.name;
    this.render();
    kitPanels(this.root);
  }
  cart() {
    return this.carts[this.id] || (this.carts[this.id] = []);
  }
  get cats() {
    return this.cfg.cats;
  }
  go(page) {
    if (TABS.some((t) => t[0] === page)) this.tab = page;
    this.render();
  } // kept for the hooks that still call it
  // every thing this shop sells in a category, in one shape
  entries(cat) {
    const P = this.h.getProfile(),
      g = this.h.getGame();
    kit(P);
    if (ITEM_CATS.includes(cat)) {
      const on = wornItem(P, cat);
      return ITEMS_OF(cat, this.cfg.stock).map((it) => ({
        key: 'item:' + it.id,
        id: it.id,
        it,
        kind: cat,
        name: it.name,
        price: it.price,
        line: it.line,
        desc: it.desc,
        good: it.good,
        bad: it.bad,
        rarity: it.rarity,
        owned: ownsItem(P, it.id),
        on: !!on && on.id === it.id,
        pic: [cat, it]
      }));
    }
    if (this.id !== 'bayside' && !(this.id === 'dave' && cat === 'trap')) return [];
    if (cat === 'trawl')
      return ['basic', 'adv', 'deep'].map((k) => {
        const T = NETS_SUB[k],
          have = g && g.items ? netsOf(g.items)[k] : 0,
          full = have >= T.cap;
        return {
          key: 'subnet:' + k,
          id: k,
          kind: 'trawl',
          name: T.name,
          price: T.price,
          rarity: k === 'deep' ? 'rare' : k === 'adv' ? 'uncommon' : 'common',
          desc:
            k === 'deep'
              ? 'The trawl for the abyss: a steel-framed mouth and room for twenty-four animals.'
              : k === 'adv'
                ? 'A heavier trawl: sharks, oarfish and legends stay in.'
                : 'A trawl net for the sub: a haul of fish while you drive.',
          good: `Carry ${T.cap} (${have} aboard)`,
          full,
          count: full ? 'Hatch full' : '',
          pic: ['trawl', k]
        };
      });
    if (cat === 'trap') {
      const tr = P.traps || {},
        LINE = {
          pot: 'A galvanised box with one funnel. Five animals in five minutes.',
          fish: 'A mesh box with a funnel at each end. Fifteen animals in half an hour.',
          cage: TRAPS.cage.desc
        };
      return (this.id === 'dave' ? ['cage'] : ['pot', 'fish']).map((k) => {
        const T = TRAPS[k],
          have = tr[k] || 0;
        return {
          key: 'trap:' + k,
          id: k,
          kind: 'trap',
          name: T.name,
          rarity: T.rarity,
          price: T.price,
          desc: LINE[k],
          good: `${have} owned`,
          pic: ['trap', k]
        };
      });
    }
    if (cat === 'supply') {
      return Object.entries(SUPPLIES)
        .filter(([, S]) => !S.needs || owns(P, S.needs))
        .map(([k, S]) => {
          const have = ((g && g.items[k]) || 0) + ((P.spare && P.spare[k]) || 0),
            mx = supplyMax(P, k);
          return {
            key: k,
            id: k,
            kind: 'supply',
            name: S.name,
            price: S.price,
            rarity: 'common',
            desc: S.desc || S.line || '',
            good: `${have} of ${mx} carried`,
            full: have >= mx,
            count: have >= mx ? 'Full' : '',
            pic: ['supply', k]
          };
        });
    }
    return [];
  }
  find(key) {
    for (const c of [...ITEM_CATS, 'trawl', 'trap', 'supply']) {
      const e = this.entries(c).find((q) => q.key === key);
      if (e) return { e, cat: c };
    }
    return null;
  }
  catName(cat) {
    return (TABS.find((c) => c[0] === cat) || [, ''])[1];
  }
  // what the For you tab holds: for each thing he has on, the cheapest step up this shop sells, then the best it has
  forYou() {
    const P = this.h.getProfile(),
      out = [],
      seen = new Set();
    for (const cat of ['suit', 'fins', 'tank', 'net', 'bag', 'cam']) {
      const M = MEASURES[cat],
        cur = wornItem(P, cat);
      if (!M) continue;
      const better = this.entries(cat)
        .filter((e) => !e.owned && (!cur || M[0][2](e.it) > M[0][2](cur)))
        .sort((a, b) => a.price - b.price)[0];
      if (better && !seen.has(better.key)) {
        seen.add(better.key);
        out.push(better);
      }
    }
    const rest = ITEM_CATS.flatMap((c) => this.entries(c))
      .filter((e) => !e.owned && !seen.has(e.key))
      .sort((a, b) => b.price - a.price)
      .slice(0, Math.max(0, 9 - out.length));
    return out.concat(rest);
  }
  list() {
    const P = this.h.getProfile();
    if (this.mode === 'sell')
      return kitOf(P)
        .items.filter((q) => !isOn(P, q) && !bagSlotOf(kitOf(P), q.u) && ITEMS[q.id] && !ITEMS[q.id].free && !ITEMS[q.id].noSell)
        .map((q) => {
          const it = ITEMS[q.id];
          // (10.14.0, owner: "only in a shop you can sell scrolls and sold normally like items except for pearls") a scroll is on the Sell side with
          // everything else, priced in pearls (a quarter of its shelf price, as before)
          if (it.kind === 'ability')
            return {
              key: 'sellscroll:' + q.u,
              sell: true,
              pearls: true,
              it,
              sk: [],
              kind: it.kind,
              name: it.name,
              price: scrollSellPearls(it.id),
              rarity: it.rarity,
              desc: it.line || it.desc,
              pic: [it.kind, { ...it, sat: 1 }]
            };
          return {
            key: 'sellgear:' + q.u,
            sell: true,
            it,
            sk: q.sk || [],
            kind: it.kind,
            name: it.name,
            price: sellValue(q),
            rarity: it.rarity,
            desc: it.desc || it.line,
            pic: [it.kind, it]
          };
        });
    if (this.tab === 'you') return this.forYou();
    return (TAB_CATS[this.tab] || [this.tab]).flatMap((c) =>
      this.entries(c)
        .slice()
        .sort((a, b) => a.price - b.price)
    ); /* each kind together, cheapest first */
  }
  render() {
    const P = this.h.getProfile();
    if (!P) return;
    {
      const m = this.root.querySelector('.sp-money b'),
        txt = moneyExact(P.cash || 0);
      if (m.textContent !== txt) m.textContent = txt;
    }
    this.root.querySelectorAll('.sp-mode').forEach((b) => b.classList.toggle('on', b.dataset.mode === this.mode));
    this.root.querySelector('.sp-tabs').innerHTML =
      this.mode === 'sell'
        ? (this.id === 'dave'
            ? [
                ['locker', 'Your locker'],
                ['finds', 'Your finds']
              ]
            : [['locker', 'Your locker']]
          )
            .map(([k, n]) => `<button class="sp-tab solo${(this.sellTab || 'locker') === k ? ' on' : ''}" data-selltab="${k}">${n}</button>`)
            .join('')
        : TABS.map(([k, n]) => `<button class="sp-tab${k === this.tab ? ' on' : ''}" data-tab="${k}">${n}</button>`).join('');
    const grid = this.root.querySelector('.sp-grid'),
      det = this.root.querySelector('.sp-detail');
    if (this.mode === 'sell' && this.sellTab === 'finds') {
      grid.innerHTML = `<div class="sp-finds">${this.h.findsHtml ? this.h.findsHtml() : ''}</div>`;
      det.innerHTML = this.detailHtml(null);
      kitPanels(this.root);
      return;
    }
    const L = this.list();
    if (this.sel && !L.some((e) => e.key === this.sel)) this.sel = null;
    if (!this.sel && L.length) this.sel = L[0].key;
    grid.innerHTML = L.length
      ? L.map((e) => this.cellHtml(e)).join('')
      : `<p class="sp-empty">${this.mode === 'sell' ? 'Nothing to sell' : 'None here'}</p>`;
    det.innerHTML = this.detailHtml(L.find((e) => e.key === this.sel) || null);
    kitPanels(this.root);
  }
  cellHtml(e) {
    // (9.9.2, owner: "place the item names inside their box, and the commons should have names too") every thing's name inside its own well, at the
    // top, in its rarity's colour
    const col = e.rarity && RARITY[e.rarity] ? RARITY[e.rarity].col : '#d8d0c0';
    const tag = e.on ? 'On you' : e.owned ? 'Owned' : e.count || (e.price ? money(e.price, false) : 'Free');
    const PL = '<img class="st-pearl" src="assets/ui/icons/pearl.png" alt="">';
    return `<button class="sp-cell r-${e.rarity || 'common'}${e.key === this.sel ? ' sel' : ''}${e.owned || e.on || e.full ? ' have' : ''}" data-k="${escH(e.key)}"><span class="sp-well"><span class="sp-nm" style="color:${col}">${escH(e.name)}</span><img src="${this.pic(e, 240, 150)}" alt=""><span class="sp-pr">${e.pearls ? PL + e.price.toLocaleString('en-US') : escH(tag)}</span></span></button>`;
  }
  detailHtml(e) {
    if (!e) return '';
    const P = this.h.getProfile(),
      cash = P.cash || 0,
      R = e.rarity && RARITY[e.rarity];
    // (10.0.15, owner, after VFO: "this empty space is used to have the stats... We could write enchantments in here") every figure the
    // thing has, a row each under its picture. (10.0.16, owner: the red "looks a bit too dangerous... just add in brackets beside it")
    // the figure stands straight after its name and stays bone; what it gains or loses against what he has on follows in brackets,
    // bright with a small rising sliver when better, dim with a falling one when worse: never red (danger) or green (Rare)
    const M = MEASURES[e.kind],
      cur = M && e.it && !e.on ? wornItem(P, e.kind) : null;
    const row = (r) => figRow('sp-st', e.kind, r, e.it, e.sk || null, cur);
    const extra = e.it
      ? [e.it.warm ? 'Warm' : '', e.it.quiet ? 'Quiet' : '', e.it.glow || e.it.lit ? 'Gives off light' : '']
          .filter(Boolean)
          .map((w) => `<div class="sp-st tr"><span>${w}</span></div>`)
          .join('')
      : '';
    const figs =
      M && e.it
        ? M.map(row).join('') +
          crossBoosts(e.kind, e.sk || null)
            .map(([n, v]) => `<div class="sp-st up"><span>${n}</span><b>${v}</b></div>`)
            .join('') +
          extra
        : e.good
          ? `<div class="sp-st"><span>${escH(e.good)}</span></div>`
          : '';
    const sk =
      e.sk && e.sk.length
        ? `<div class="sp-sk">${skillsHtml(e.sk)}</div>`
        : ''; /* a thing's skills are rolled when it is bought: only his own things show them */
    let btn;
    if (e.sell)
      btn = `<button class="sp-buy" data-buy="${escH(e.key)}">Sell ${e.pearls ? '<img class="st-pearl" src="assets/ui/icons/pearl.png" alt="">' + e.price.toLocaleString('en-US') : money(e.price, false)}</button>`;
    else if (e.on) btn = '<button class="sp-buy grey" disabled>You have it on</button>';
    else if (e.owned && e.kind !== 'trawl') btn = '<button class="sp-buy grey" disabled>In your locker</button>';
    else if (e.full) btn = `<button class="sp-buy grey" disabled>${escH(e.count || 'Full')}</button>`;
    else
      btn = `<button class="sp-buy${cash < e.price ? ' grey' : ''}" data-buy="${escH(e.key)}"${cash < e.price ? ' disabled' : ''}>Buy ${money(e.price, false)}</button>`;
    return `<h3 style="color:${R ? R.col : '#e6ddce'}">${escH(e.name)}</h3>${R ? `<div class="sp-kind" style="color:${R.col}">${escH(rarKind(R.name, e.kind))}</div>` : ''}
      <div class="sp-pic"><img src="${this.pic(e, 420, 240)}" alt=""></div><div class="sp-div"></div>
      <div class="sp-body">${figs ? `<div class="sp-stats">${figs}</div>` : ''}${sk}<p class="sp-desc">${escH(e.desc || e.line || '')}</p></div>${btn}`;
  }
  // the pictures: the game's own drawings, on the well's dark ground (plain)
  pic(e, w, h) {
    return pictureOf(e.pic[0], e.pic[1], w, h, true);
  }
}
// a picture of a thing, as a data URL (cached): kind, and the item (or suit key, trap index, supply key)
const PICS = new Map();
// (10.1.0) which things move on their large picture: worn gear only (never a scroll, a chest, a coin or a supply)
const LIVE_KINDS = { net: 1, slurp: 1, tank: 1, bag: 1, cam: 1, fins: 1, suit: 1, helmet: 1, lamp: 1 };
function liveTier(kind, v) {
  const k = v && typeof v === 'object' && v.kind ? v.kind : kind;
  if (!LIVE_KINDS[k]) return null;
  const t = tierOf(v);
  return t || (v && v.rarity === 'rare' ? 'unique' : null);
}
export function pictureOf(kind, v, w, h, plain = false) {
  // (7.6.26) a scroll's charges in its picture
  const key = kind + ':' + (v && v.id ? v.id : v) + ':' + w + 'x' + h + (plain ? 'p' : '') + (v && v.sat != null ? ':s' + v.sat : '');
  if (PICS.has(key)) return PICS.get(key);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  // (9.25.0) the legendaries' finish (tier_fx.js), on every branch's picture as it is kept; (9.26.0) a legendary is
  // painted alone on a clear canvas and its sweep held back (`back`), so its aura can be laid between the two
  const leg = !!tierOf(v);
  let back = null,
    bx = ctx; /* (9.27.0) exotics too */
  if (leg && !plain) {
    back = document.createElement('canvas');
    back.width = w;
    back.height = h;
    bx = back.getContext('2d');
  }
  {
    const keep = c.toDataURL.bind(c);
    c.toDataURL = (...a) => {
      tierFinish(ctx, w, h, kind, v, back);
      const url = keep(...a);
      if (plain) liveNote(url, liveTier(kind, v), v && v.id ? v.id : v);
      /* (10.1.0) the tiers' moving finish, tier_live.js */ return url;
    };
  }
  if (!plain) {
    const ctx = bx; // (5.15.1) a photographer's sweep, not a flat gradient: light pooled from the upper left, the floor darker, a fine grain
    ctx.fillStyle = '#c4d0d5';
    ctx.fillRect(0, 0, w, h);
    const pool = ctx.createRadialGradient(w * 0.32, h * 0.12, 2, w * 0.42, h * 0.38, w * 0.78);
    pool.addColorStop(0, 'rgba(248,250,246,0.75)');
    pool.addColorStop(0.55, 'rgba(220,228,228,0.2)');
    pool.addColorStop(1, 'rgba(120,136,144,0.35)');
    ctx.fillStyle = pool;
    ctx.fillRect(0, 0, w, h);
    const fl = ctx.createLinearGradient(0, h * 0.62, 0, h);
    fl.addColorStop(0, 'rgba(90,104,112,0)');
    fl.addColorStop(1, 'rgba(90,104,112,0.32)');
    ctx.fillStyle = fl;
    ctx.fillRect(0, h * 0.62, w, h * 0.38);
    let sd = 7;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < (w * h) / 70; i++) {
      ctx.fillStyle = `rgba(${rnd() < 0.5 ? '40,48,52' : '255,255,250'},${(rnd() * 0.05).toFixed(3)})`;
      ctx.fillRect(rnd() * w, rnd() * h, 1, 1);
    }
  }
  if (kind === 'gold') {
    drawFossils(ctx, w, h, v | 0);
    const url = c.toDataURL();
    if (FOSSIL && FOSSIL.complete && FOSSIL.naturalWidth) PICS.set(key, url);
    return url;
  } /* (10.10.0, owner) what the chests give and the Old One takes is a fossil hatchetfish (tools/bake_fossil.py); the coin is the money's now (kind 'coin') */
  if (kind === 'helmet' || (v && typeof v === 'object' && v.kind === 'helmet')) {
    drawHelmetPicture(ctx, v && v.id ? v.id : v, w, h, 1.2); /* (7.38.0) as large in its frame as the other gear */
    const url = c.toDataURL();
    PICS.set(key, url);
    return url;
  } // (7.38.0)
  if (kind === 'chest') {
    drawChest(ctx, (v && v.look) || 'crate', w, h, 0);
    const url = c.toDataURL();
    PICS.set(key, url);
    return url;
  } // (6.4.0) a chest in the locker
  if (v && typeof v === 'object' && v.kind === 'ability') {
    drawScroll3(ctx, w / 2, h / 2, Math.min(w, h) * 0.98, v.fam, v.tier, v.sat == null ? 1 : v.sat);
    const url = c.toDataURL();
    PICS.set(key, url);
    return url;
  } // (5.9.0) an ability's scroll
  if (v && typeof v === 'object' && v.id && kind === 'net') {
    drawNet3(ctx, w, h, v);
    const url = c.toDataURL();
    PICS.set(key, url);
    return url;
  } // (5.12.9)
  if (v && typeof v === 'object' && v.id && (kind === 'tank' || kind === 'bag')) {
    (kind === 'tank' ? drawTank3 : drawBag3)(ctx, w, h, v);
    const url = c.toDataURL();
    PICS.set(key, url);
    return url;
  } // (5.12.8)
  if (v && typeof v === 'object' && v.id && kind === 'cam') {
    drawCam3(ctx, w, h, v);
    const url = c.toDataURL();
    PICS.set(key, url);
    return url;
  } // (5.12.7)
  if (v && typeof v === 'object' && v.id && kind === 'fins') {
    drawFins3(ctx, w, h, v);
    const url = c.toDataURL();
    PICS.set(key, url);
    return url;
  } // (5.12.6) fins photographed as a solid pair
  if (v && typeof v === 'object' && (v.rarity === 'legendary' || v.rarity === 'exotic' || v.finLook || v.tankLook || v.bagLook) && v.id) {
    drawSpecialPicture(ctx, v, w, h);
    const url = c.toDataURL();
    PICS.set(key, url);
    return url;
  } // (2.8.1) their own drawings, on the usual background
  // (6.5.1) drawn as turned, lit, worn things (kit_art.js): the trawl nets, the traps, film, the backup tank
  if (kind === 'trawl') {
    drawTrawl3(ctx, w, h, v);
    const url = c.toDataURL();
    PICS.set(key, url);
    return url;
  }
  if (kind === 'trap' && typeof v === 'string') {
    drawTrap3(ctx, w, h, v);
    const url = c.toDataURL();
    PICS.set(key, url);
    return url;
  }
  if (kind === 'supply' && v === 'film') {
    drawFilm3(ctx, w, h);
    const url = c.toDataURL();
    PICS.set(key, url);
    return url;
  }
  if (kind === 'supply' && (v === 'bandage' || v === 'fieldKit' || v === 'surgeon')) {
    drawMed3(ctx, w, h, v);
    const url = c.toDataURL();
    PICS.set(key, url);
    return url;
  } // (7.11.4)
  if (kind === 'supply' && v === 'airTank') {
    drawTank3(ctx, w, h, { id: 'airTank', arch: 'al', rarity: 'common', air: 70, name: 'Backup air tank' });
    const url = c.toDataURL();
    PICS.set(key, url);
    return url;
  }
  const tool = { net: 'net', slurp: 'slurp', tag: 'tag', cam: 'cam', trap: 'trap' }[kind];
  if (tool) {
    const ic = toolIcon(tool, kind === 'trap' ? v : v.look || 0, Math.round(w * 0.8), Math.round(h * 0.8));
    // (4.28) items that share a drawing are told apart: each gets its own finish (a tint from a small palette of
    // real gear colours) and its own length, both fixed by its id
    const id = v && v.id ? String(v.id) : '';
    if (id && kind !== 'trap') {
      let hsh = 0;
      for (const ch of id) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
      const FIN = [null, '#c85a2a', '#2f6f8f', '#e0b23a', '#3d7a4a', '#8a3a3a', '#6a6a72', '#d8d0b8'],
        fin = FIN[hsh % FIN.length],
        k = 0.84 + ((hsh >> 4) % 5) * 0.04;
      const tc = document.createElement('canvas');
      tc.width = ic.width;
      tc.height = ic.height;
      const tx = tc.getContext('2d');
      tx.drawImage(ic, 0, 0);
      if (fin) {
        tx.globalCompositeOperation = 'source-atop';
        tx.globalAlpha = 0.3;
        tx.fillStyle = fin;
        tx.fillRect(0, 0, tc.width, tc.height);
      }
      const dw = w * 0.8 * k,
        dh = h * 0.8 * k;
      ctx.drawImage(tc, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else ctx.drawImage(ic, w * 0.1, h * 0.1);
  } else if (kind === 'suit')
    drawSuitFlat(ctx, w, h, v && typeof v === 'object' ? v : { look: v }); // (5.10.10) the suit laid out on its own, no Earl in it
  else if (kind === 'fins') drawFins(ctx, w, h, v);
  else if (kind === 'tank') drawTank(ctx, w, h, v);
  else if (kind === 'bag') drawBag(ctx, w, h, v);
  else if (kind === 'trawl') drawTrawl(ctx, w, h, v);
  else drawSupply(ctx, w, h, v);
  const url = c.toDataURL();
  PICS.set(key, url);
  return url;
}

// (10.10.0) fossils: the baked chip of stone with its hatchetfish; more than one is a small pile, each laid a little over the last
const FOSSIL = typeof Image !== 'undefined' ? Object.assign(new Image(), { src: 'assets/ui/fossil/fossil.png' }) : null;
export function drawFossils(ctx, w, h, n = 1) {
  if (!FOSSIL || !FOSSIL.complete || !FOSSIL.naturalWidth) return;
  const k = Math.max(1, Math.min(4, n)),
    S = Math.min(w, h) * (k > 1 ? 0.7 : 0.86);
  const at = [
    [0, 0],
    [-0.13, -0.1],
    [0.12, -0.17],
    [-0.02, -0.27]
  ];
  for (let i = k - 1; i >= 0; i--) {
    const [dx, dy] = k > 1 ? at[k - 1 - i] : [0, 0];
    ctx.save();
    ctx.translate(w / 2 + dx * S, h / 2 + (k > 1 ? 0.12 * S : 0) + dy * S);
    ctx.scale(i % 2 ? -1 : 1, 1);
    ctx.drawImage(FOSSIL, -S / 2, -S / 2, S, S);
    ctx.restore();
  }
}
/* (10.10.0) the gold coin's painter that stood here is gone: the money's coin is baked (tools/bake_money.py), and what the chests give is the fossil above */

// (6.1.9) a small hourglass of old bronze and glass, the sand half run through: the time left on a thing
let HG = null;
export function hourglassURL() {
  if (HG) return HG;
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const x = c.getContext('2d');
  x.translate(24, 24);
  x.lineJoin = 'round';
  const glass = new Path2D('M-11 -15C-11 -6 -3 -3 -2 0C-3 3 -11 6 -11 15H11C11 6 3 3 2 0C3 -3 11 -6 11 -15Z');
  x.fillStyle = 'rgba(200,214,210,0.18)';
  x.fill(glass);
  x.save();
  x.clip(glass);
  x.fillStyle = '#c8a868';
  x.beginPath();
  x.moveTo(-8, -9);
  x.quadraticCurveTo(0, -5, 8, -9);
  x.lineTo(1.5, -1);
  x.lineTo(-1.5, -1);
  x.closePath();
  x.fill(); // sand left above
  x.beginPath();
  x.moveTo(-11, 15);
  x.lineTo(-11, 9);
  x.quadraticCurveTo(0, 2, 11, 9);
  x.lineTo(11, 15);
  x.closePath();
  x.fill();
  x.fillRect(-0.7, -1, 1.4, 9);
  x.restore(); // and the heap below, a thread falling
  x.strokeStyle = 'rgba(230,236,226,0.55)';
  x.lineWidth = 1.4;
  x.stroke(glass);
  x.strokeStyle = 'rgba(255,255,250,0.35)';
  x.beginPath();
  x.moveTo(-8, -12);
  x.quadraticCurveTo(-8, -6, -4, -3);
  x.stroke();
  for (const y of [-18, 15]) {
    x.fillStyle = '#7a5a2a';
    x.fillRect(-14, y, 28, 3.5);
    x.fillStyle = 'rgba(255,230,170,0.35)';
    x.fillRect(-14, y, 28, 1);
  } // the caps
  x.fillStyle = '#6a4c22';
  for (const sx of [-13, 11]) x.fillRect(sx, -15, 2.2, 30); // the posts
  HG = c.toDataURL();
  return HG;
}

// a pair of fins, side on, one behind the other
function drawFins(ctx, w, h, it) {
  const col = { rubber: ['#1d3346', '#3a6a88'], split: ['#2a3a2a', '#5a8a5a'], longfin: ['#1a1c20', '#3a4048'], jet: ['#2a2a2a', '#555'] }[it.id] || [
    '#222',
    '#555'
  ];
  for (const [dx, dy, a] of [
    [0.06, -0.08, 0.5],
    [0, 0.06, 1]
  ]) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(w * (0.22 + dx), h * (0.5 + dy));
    const L = w * (it.id === 'longfin' ? 0.6 : 0.5),
      T = h * 0.2;
    ctx.fillStyle = '#16181b';
    ctx.beginPath();
    ctx.ellipse(0, 0, L * 0.18, T * 0.55, 0, 0, TAU);
    ctx.fill(); // the foot pocket
    const g = ctx.createLinearGradient(0, 0, L, 0);
    g.addColorStop(0, col[0]);
    g.addColorStop(1, col[1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(L * 0.12, -T * 0.4);
    ctx.quadraticCurveTo(L * 0.6, -T * 0.6, L, -T * 0.55);
    ctx.lineTo(L, T * 0.55);
    ctx.quadraticCurveTo(L * 0.6, T * 0.6, L * 0.12, T * 0.4);
    ctx.closePath();
    ctx.fill();
    if (it.id === 'split') {
      ctx.strokeStyle = '#b4c3ca';
      ctx.lineWidth = Math.max(2, h * 0.02);
      ctx.beginPath();
      ctx.moveTo(L * 0.5, 0);
      ctx.lineTo(L, 0);
      ctx.stroke();
    }
    if (it.id === 'jet') {
      ctx.fillStyle = '#b4c3ca';
      for (let i = 0; i < 3; i++) ctx.fillRect(L * (0.3 + i * 0.07), -T * 0.25, L * 0.04, T * 0.5);
    }
    ctx.restore();
  }
}
function drawTank(ctx, w, h, it) {
  // (4.0.5) by its archetype, so every twin set and sidemount pair shows two cylinders: a twin set stacked on a
  // manifold, a sidemount pair slung one behind the other, staggered
  const arch = it.arch || it.id,
    side = arch === 'side' || it.id === 'sidemount',
    n = arch === 'twin' || side ? 2 : 1;
  const len = w * (it.air > 90 ? 0.62 : it.air > 60 ? 0.54 : 0.46),
    r = h * (arch === 'al80' ? 0.12 : side ? 0.12 : 0.14);
  const col = arch === 'al80' ? ['#8a9298', '#c4cacd', '#4a5055'] : ['#4a5257', '#a0a8ae', '#262b2e'];
  for (let i = 0; i < n; i++) {
    const cy = h * (side ? 0.42 + i * 0.16 : n === 2 ? 0.38 + i * 0.26 : 0.5),
      x0 = w * (side ? 0.13 + (1 - i) * 0.07 : 0.18);
    ctx.globalAlpha = side && i === 0 ? 0.75 : 1; // the far one, a little dimmer
    const g = ctx.createLinearGradient(0, cy - r, 0, cy + r);
    g.addColorStop(0, col[0]);
    g.addColorStop(0.35, col[1]);
    g.addColorStop(1, col[2]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x0, cy - r, len, r * 2, r);
    ctx.fill();
    ctx.fillStyle = 'rgba(225,215,170,0.6)';
    ctx.fillRect(x0 + len * 0.7, cy - r, len * 0.05, r * 2);
    ctx.fillStyle = '#17191b';
    ctx.fillRect(x0 + len - 2, cy - r * 0.35, w * 0.05, r * 0.7); // the valve
    if (side) {
      ctx.fillStyle = '#2a2a26';
      ctx.fillRect(x0 + len * 0.18, cy - r * 1.05, len * 0.04, r * 2.1);
      ctx.fillRect(x0 + len * 0.52, cy - r * 1.05, len * 0.04, r * 2.1);
    } // the bungee straps
    ctx.globalAlpha = 1;
  }
}
function drawBag(ctx, w, h, it) {
  const s = 0.75 + (it.slots - 5) * 0.06,
    cx = w / 2,
    cy = h * 0.52,
    bw = h * 0.5 * s,
    bh = h * 0.62 * s;
  ctx.strokeStyle = '#2a2e2c';
  ctx.lineWidth = Math.max(2, h * 0.025);
  ctx.beginPath();
  ctx.moveTo(cx - bw * 0.45, cy - bh * 0.5);
  ctx.lineTo(cx + bw * 0.45, cy - bh * 0.5);
  ctx.stroke(); // the mouth
  ctx.fillStyle = it.id === 'mesh' ? 'rgba(70,110,80,0.35)' : 'rgba(60,70,90,0.35)';
  ctx.beginPath();
  ctx.moveTo(cx - bw * 0.45, cy - bh * 0.5);
  ctx.quadraticCurveTo(cx - bw * 0.7, cy + bh * 0.3, cx, cy + bh * 0.5);
  ctx.quadraticCurveTo(cx + bw * 0.7, cy + bh * 0.3, cx + bw * 0.45, cy - bh * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(30,50,40,0.5)';
  ctx.lineWidth = 1;
  for (let i = -10; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 7, cy - bh);
    ctx.lineTo(cx + i * 7 + bh, cy + bh);
    ctx.moveTo(cx + i * 7, cy - bh);
    ctx.lineTo(cx + i * 7 - bh, cy + bh);
    ctx.stroke();
  }
  ctx.restore();
  if (it.id === 'divided') {
    ctx.strokeStyle = 'rgba(30,40,50,0.6)';
    ctx.lineWidth = 2;
    for (const f of [-0.15, 0.15]) {
      ctx.beginPath();
      ctx.moveTo(cx + bw * f, cy - bh * 0.5);
      ctx.lineTo(cx + bw * f * 0.5, cy + bh * 0.4);
      ctx.stroke();
    }
  }
}
function drawTrawl(ctx, w, h, v) {
  if (v === 'adv' || v === 'deep') {
    // (4.11.0) the advanced net: a far wider mouth on a brass hoop, heavy dark twine, a long full bag
    const top = 0.14,
      bot = 0.86,
      x0 = 0.14,
      x1 = 0.88;
    ctx.fillStyle = 'rgba(40,70,70,0.25)';
    ctx.beginPath();
    ctx.moveTo(w * x0, h * top);
    ctx.quadraticCurveTo(w * 0.55, h * 0.12, w * x1, h * 0.42);
    ctx.lineTo(w * x1, h * 0.58);
    ctx.quadraticCurveTo(w * 0.55, h * 0.88, w * x0, h * bot);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(70,96,92,0.8)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(w * x0, h * top);
    ctx.quadraticCurveTo(w * 0.55, h * 0.12, w * x1, h * 0.42);
    ctx.moveTo(w * x0, h * bot);
    ctx.quadraticCurveTo(w * 0.55, h * 0.88, w * x1, h * 0.58);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(96,124,118,0.6)';
    ctx.lineWidth = 1.3;
    for (let i = 1; i < 12; i++) {
      const f = i / 12,
        x = w * (x0 + f * (x1 - x0)),
        sp = (1 - f * 0.78) * 0.36;
      ctx.beginPath();
      ctx.moveTo(x, h * (0.5 - sp));
      ctx.lineTo(x, h * (0.5 + sp));
      ctx.stroke();
    }
    for (const q of [0.33, 0.5, 0.67]) {
      ctx.beginPath();
      ctx.moveTo(w * x0, h * (top + (bot - top) * q));
      ctx.quadraticCurveTo(w * 0.55, h * (0.5 + (q - 0.5) * 0.5), w * x1, h * (0.5 + (q - 0.5) * 0.2));
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(130,108,64,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(w * x0, h * 0.5, w * 0.02, (h * (bot - top)) / 2, 0, 0, TAU);
    ctx.stroke(); // the hoop, dull brass
    ctx.fillStyle = 'rgba(200,120,58,0.85)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(w * (x0 + 0.01), h * (top + 0.03 + i * 0.145), h * 0.032, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#c8a050';
    ctx.beginPath();
    ctx.arc(w * (x1 + 0.015), h * 0.5, h * 0.05, 0, TAU);
    ctx.fill();
    return;
  }
  ctx.strokeStyle = 'rgba(60,70,60,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.15, h * 0.3);
  ctx.quadraticCurveTo(w * 0.5, h * 0.22, w * 0.85, h * 0.45);
  ctx.moveTo(w * 0.15, h * 0.7);
  ctx.quadraticCurveTo(w * 0.5, h * 0.78, w * 0.85, h * 0.55);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(80,90,80,0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 10; i++) {
    const f = i / 10;
    ctx.beginPath();
    ctx.moveTo(w * (0.15 + f * 0.7), h * (0.3 - Math.sin(f * 3) * 0.03 + f * 0.15));
    ctx.lineTo(w * (0.15 + f * 0.7), h * (0.7 + Math.sin(f * 3) * 0.03 - f * 0.15));
    ctx.stroke();
  }
  ctx.fillStyle = '#e8783a';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(w * (0.15 + i * 0.012), h * (0.3 + i * 0.13), h * 0.03, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#c8a050';
  ctx.beginPath();
  ctx.arc(w * 0.86, h * 0.5, h * 0.035, 0, TAU);
  ctx.fill();
}
function drawSupply(ctx, w, h, k) {
  const cx = w / 2,
    cy = h / 2;
  if (k === 'airTank') {
    drawTank(ctx, w, h, { id: 's100', air: 70 });
    return;
  }
  if (k === 'tag' || k === 'tagAdv') {
    ctx.strokeStyle = '#3a3e40';
    ctx.lineWidth = h * 0.04;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.25, cy);
    ctx.lineTo(cx + w * 0.2, cy);
    ctx.stroke();
    ctx.fillStyle = k === 'tagAdv' ? '#9fe8ff' : '#e8c040';
    ctx.beginPath();
    ctx.moveTo(cx + w * 0.2, cy - h * 0.06);
    ctx.lineTo(cx + w * 0.3, cy);
    ctx.lineTo(cx + w * 0.2, cy + h * 0.06);
    ctx.fill();
    ctx.fillRect(cx - w * 0.28, cy - h * 0.08, w * 0.06, h * 0.16);
    return;
  }
  const glow = k === 'necklace' ? '132,232,146' : '170,230,255'; // (8.8.1, owner) the glow stick is green (it burned warm amber from 4.0.0)
  if (k !== 'necklace' && k !== 'glowAdv') {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, h * 0.35);
    g.addColorStop(0, `rgba(${glow},0.95)`);
    g.addColorStop(1, `rgba(${glow},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  if (k !== 'necklace' && k !== 'glowAdv') {
    ctx.fillStyle = '#f4fff8';
    ctx.beginPath();
    ctx.arc(cx, cy, h * 0.07, 0, TAU);
    ctx.fill();
  }
  if (k === 'necklace' || k === 'glowAdv') {
    // (5.17.1) a glow stick lying nearly level: a tube lit from inside, its glow following its length. (6.0.1) the advanced one heavier, bone-white,
    // in a steel-capped tube with a knurled band
    const adv = k === 'glowAdv';
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.1);
    const L = w * (adv ? 0.31 : 0.3),
      r = h * (adv ? 0.066 : 0.055);
    ctx.save();
    ctx.filter = `blur(${Math.round(h * 0.07)}px)`;
    ctx.fillStyle = adv ? 'rgba(110,168,246,0.5)' : 'rgba(120,226,138,0.55)';
    ctx.beginPath();
    ctx.roundRect(-L * 1.05, -r * 2.6, L * 2.1, r * 5.2, r * 2.6);
    ctx.fill();
    ctx.restore(); // the glow, along the tube
    const tg = ctx.createLinearGradient(0, -r, 0, r);
    if (adv) {
      tg.addColorStop(0, '#dcebff');
      tg.addColorStop(0.45, '#6aa8f6');
      tg.addColorStop(1, '#2a5aa6');
    } /* (8.8.2, owner) the advanced stick is blue (bone white before) */ else {
      tg.addColorStop(0, '#d8ffdc');
      tg.addColorStop(0.45, '#86ea96');
      tg.addColorStop(1, '#2e9a4a');
    }
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.roundRect(-L, -r, L * 2, r * 2, r);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,252,244,0.85)';
    ctx.beginPath();
    ctx.roundRect(-L * 0.9, -r * 0.55, L * 1.65, r * 0.45, r * 0.2);
    ctx.fill(); // the lit core
    ctx.strokeStyle = adv ? 'rgba(30,60,120,0.3)' : 'rgba(30,110,50,0.28)';
    ctx.lineWidth = 1;
    for (const f of [-0.08, 0, 0.07]) {
      ctx.beginPath();
      ctx.moveTo(f * L, -r * 0.9);
      ctx.quadraticCurveTo(f * L + r * 0.3, 0, f * L, r * 0.9);
      ctx.stroke();
    } // a few creases in the middle, where it was bent to snap
    if (adv) {
      // steel caps at both ends, the near one knurled, and a steel ring
      for (const [x0, wd] of [
        [-L - r * 0.3, r * 1.2],
        [L - r * 0.9, r * 2.2]
      ]) {
        const sg = ctx.createLinearGradient(0, -r * 1.2, 0, r * 1.2);
        sg.addColorStop(0, '#c8ccc8');
        sg.addColorStop(0.5, '#8a8e8c');
        sg.addColorStop(1, '#4a4e4c');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.roundRect(x0, -r * 1.2, wd, r * 2.4, r * 0.35);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(30,32,30,0.45)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(L - r * 0.9 + i * r * 0.36, -r * 1.1);
        ctx.lineTo(L - r * 0.9 + i * r * 0.36, r * 1.1);
        ctx.stroke();
      }
      ctx.strokeStyle = '#7a7e7c';
      ctx.lineWidth = Math.max(2, r * 0.32);
      ctx.beginPath();
      ctx.arc(L + r * 2.2, 0, r * 0.75, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#3a3026';
      ctx.beginPath();
      ctx.roundRect(L - r * 0.4, -r * 1.15, r * 1.8, r * 2.3, r * 0.4);
      ctx.fill();
      ctx.strokeStyle = '#2a2420';
      ctx.lineWidth = Math.max(2, r * 0.35);
      ctx.beginPath();
      ctx.arc(L + r * 2.2, 0, r * 0.75, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - h * 0.07);
    ctx.quadraticCurveTo(cx - w * 0.08, cy - h * 0.35, cx - w * 0.2, cy - h * 0.3);
    ctx.stroke();
  }
}
