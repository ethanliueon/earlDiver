// The back of the submersible, full screen: two steel compartments joined by a hatch.
// The chamber room: pressure chambers (after the SubCAS chambers fisheries scientists use) strapped
// to a riveted bulkhead, a pipe run feeding them, a caged lamp and a porthole onto the water outside.
// The tank room: the open tank set into the wall, and the catch bag hanging on its hook.
// (2.7.4) No tags: click an animal for a small card (its name, where it was found, how it is) and what
// can be done with it; drag it anywhere in the open tank to put it there. How it swims shows how it is doing. Animals are moved by hand: the
// catch bag hangs in both rooms, and a fish is dragged from the bag, the tank or a chamber and dropped
// on a chamber, the open tank or the bag.
import { SPECIES_BY_ID } from './species.js';
import { usualDepth, STAND } from './fauna.js';
import { drawSpecies, speciesBox, fittedIcon } from './creatures_draw.js';
import { rarityOf, specimenValue, rarityStars, rarityCls, livesOnBottom, isSessile } from './specimens.js';
import { money } from './economy.js';
import { xEyes } from './gallery.js';
import {
  tankSlots,
  pressSlots,
  chamberRating,
  chamberMax,
  homeOf,
  gapOf,
  SAFE_GAP,
  freeChamber,
  bagSlots,
  tankFits,
  BIG,
  bigFits,
  hasBigTank,
  tooBig,
  bigIn,
  chamberRoom,
  bagUsed,
  spacesOf
} from './capture.js';
import { UPGRADES, SUB_ADDONS } from './economy.js';
import { clamp, lerp, TAU } from './util.js';
import {
  paintedText,
  depthCounter,
  hatchRim,
  paperTag,
  cleanPatch,
  cappedFlange,
  hoseCoil,
  hazardTape,
  toggleSwitch,
  brassTag,
  ease
} from './fittings.js';
import { drawBeacon } from './alarm.js';
import * as A3D from './a3d.js'; // (7.15.0, owner) the animals' new renderer: solid, lit, turning (docs/PLAN_FISH.md)
// (3.0.25) the open tank's lights, as the aquarium's
// (9.20.0) the catch bag, baked in five sizes (tools/bake_catchbag.py: 200 x 236 CSS px, the neck at 100, 22)
// (9.20.0) the pressure chamber, baked (tools/bake_chamber.py): its back (far wall, far rods) and front (near rods, glass, plates)
const CHAMBER_IMG =
  typeof Image !== 'undefined' ? ['back', 'front'].map((s) => Object.assign(new Image(), { src: `assets/ui/tank/chamber_${s}.png` })) : [];
const BAG_CW = 200,
  BAG_CH = 236,
  BAG_OX = 100,
  BAG_OY = 22;
const BAGIMG =
  typeof Image !== 'undefined'
    ? [0, 1, 2, 3, 4].flatMap((n) => ['back', 'front'].map((s) => Object.assign(new Image(), { src: `assets/ui/tank/bag${n}_${s}.png` })))
    : [];
const TANK_LIGHTS = {
  day: { name: 'Daylight', water: ['#1d5f70', '#0a2a33'], tint: null },
  dim: { name: 'Dim', water: ['#0f3440', '#04151b'], tint: 'rgba(0,10,20,0.45)', glow: true }
}; // (3.0.26: no Red in the sub)

const MAX_CHAMBERS = UPGRADES.pressTanks.base + UPGRADES.pressTanks.max;
const ROOMS = { chambers: 'The chamber room', tank: 'The tank room', big: 'The large tank' },
  ROOM_ORDER = ['chambers', 'tank', 'big'];
// (3.5.0) painted on each room's bulkhead, as a ship marks its compartments
const HATCH =
  typeof Image !== 'undefined'
    ? {
        door: Object.assign(new Image(), { src: 'assets/ui/deep/hatch.png' }),
        wheel: Object.assign(new Image(), { src: 'assets/ui/deep/hatch_wheel.png' })
      }
    : { door: {}, wheel: {} }; // (9.6.1) baked
const ROOM_SIGN = { chambers: 'CHAMBER ROOM', tank: 'TANK ROOM', big: 'LARGE TANK' };
const TRANS = 0.62; // going through a hatch: the wheel spins, then a dark wipe across, the next room behind it
// (3.2.0) a chamber, in its own units (3.2.1: 90 taller, so a tall rectangle), about 2.4 times as wide inside (EX more), so they
// line up almost side by side across the middle of the wall
const EX = 104,
  CW = 150 + EX,
  CH = 420,
  PIPE_X = CW / 2 + 22; // where the feed pipe comes in
// (3.0.43) drawn by its real length: the largest (2.4 m, a Legendary giant) fills `max`, and every size below is
// smaller in proportion (gently compressed, so a 10 cm fish is still seen): a giant outsizes a tuna, a tuna a frogfish
export const sizeK = (len) => Math.pow(Math.min(len || 0.1, 2.4) / 2.4, 0.62);
const tankLen = (len, max) => Math.max(14, max * sizeK(len));
// (3.6.1) the danger mark: a red disc with a white !, pulsing gently
// (9.20.0) a hex bolt's head
function hexAt(ctx, x, y, r) {
  ctx.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3 + 0.2;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
}
export function warnMark(ctx, x, y, r, t = 0) {
  const k = 1 + 0.06 * Math.sin(t * 5);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.arc(0, 1.5, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#c8281c';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,200,0.55)';
  ctx.lineWidth = r * 0.12;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.86, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = '#fff4ec';
  ctx.font = `700 ${r * 1.35}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', 0, r * 0.06);
  ctx.restore();
}
// (3.2.0) a fish's real half-height and half-length (as shares of its length), and the box its centre may swim in
// so that every part of it stays between x0..x1 and y0..y1 (swim keeps the centre half a length from the sides)
const halfH = (sp) => {
  const B = speciesBox(sp);
  return Math.max(0.08, Math.abs(B.y0), Math.abs(B.y1));
};
const halfW = (sp) => {
  const B = speciesBox(sp);
  return Math.max(0.3, Math.abs(B.x0), Math.abs(B.x1));
};
function inside(sp, L, x0, x1, y0, y1) {
  const hy = Math.min(halfH(sp) * L, (y1 - y0) / 2),
    hx = Math.max(0, halfW(sp) - 0.5) * L;
  return { x0: x0 + hx, x1: Math.max(x0 + hx, x1 - hx), y0: y0 + hy, y1: Math.max(y0 + hy, y1 - hy) };
}
// (3.2.1) the colour of the water at a depth, as the porthole shows it
const SEA = [
  [0, [90, 190, 200]],
  [60, [40, 130, 170]],
  [200, [16, 64, 120]],
  [500, [6, 24, 58]],
  [1000, [1, 4, 10]]
];
export function seaAt(d) {
  for (let i = 1; i < SEA.length; i++)
    if (d <= SEA[i][0]) {
      const [d0, c0] = SEA[i - 1],
        [d1, c1] = SEA[i],
        q = (d - d0) / (d1 - d0);
      return c0.map((v, k) => lerp(v, c1[k], q));
    }
  return SEA[SEA.length - 1][1].slice();
}
// how an animal is doing, in a word, and its colour
function stateOf(g, s, inBag) {
  if (s.cond <= 0.05) return ['dead', '#9a9a9a'];
  if (s.safe) return ['✓ safe at the surface', '#78dc8c'];
  if (s.pile) return [(s.airT || 0) > 30 ? 'suffocating: out of water' : 'out of water', (s.airT || 0) > 30 ? '#ff6a50' : '#e8b040']; // (4.1.1)
  if (gapOf(g, s, inBag) > SAFE_GAP) return ['dying: barotrauma', '#ff6a50'];
  if (s.acc) return ['acclimated', '#8fd4ff'];
  if (s.cond < 0.5) return ['weak', '#e6503c'];
  if (s.cond < 0.8) return ['stressed', '#e8b040'];
  return ['healthy', '#78dc8c'];
}

// (5.14.2) a tank's water, polished: light that falls in soft, uneven shafts and slowly drifts and breathes (no hard
// edges), a sandy floor with pebbles and a shell or two, light rippling over the sand, fine sediment hanging in the
// water, and a faint reflection on the glass. lit: 0 dark to 1 full (the tank's light setting)
// (7.17.1, owner) the same shafts once more, over what swims in the tank: the light falls across the animals too, so they
// sit in the water and not on it (call after the animals are drawn; k: how much of the shafts lies in front of them)
export function tankRays(ctx, w, h, k = 0.5) {
  const L = tankWater.layer;
  if (!L || !L.width) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = k;
  ctx.drawImage(L, 0, 0, w, h);
  ctx.restore();
}
export function tankWater(ctx, w, h, top, bot, t, lit = 1, o = {}) {
  ctx.save();
  // (9.20.0, owner: "the tank's water murky, lit by the room's lamp, no sunbeams") the sub's tank is a closed box in a
  // steel room: its light is the caged lamp above it, a soft pool from the top that dies out by the middle, and the
  // water is murky, thickening downward, with more sediment hanging in it. The cabin's aquarium keeps its shafts.
  if (o.lamp) {
    const lx0 = w * (o.lampX == null ? 0.5 : o.lampX),
      pool = ctx.createRadialGradient(lx0, -h * 0.15, 0, lx0, -h * 0.15, h * 1.05);
    pool.addColorStop(0, `rgba(226,214,180,${(0.22 * lit).toFixed(3)})`);
    pool.addColorStop(0.45, `rgba(190,190,160,${(0.08 * lit).toFixed(3)})`);
    pool.addColorStop(1, 'rgba(160,170,150,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = pool;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    const murk = ctx.createLinearGradient(0, top, 0, bot);
    murk.addColorStop(0, 'rgba(40,52,44,0.10)');
    murk.addColorStop(0.6, 'rgba(24,32,28,0.30)');
    murk.addColorStop(1, 'rgba(14,18,16,0.50)');
    ctx.fillStyle = murk;
    ctx.fillRect(0, 0, w, h);
    tankWater.layer = null;
    for (let k = 0; k < 90; k++) {
      const px = ((k * 61.3 + t * (1.5 + (k % 4) * 0.8)) % (w + 20)) - 10,
        py = top + ((k * 37.9 + Math.sin(t * 0.25 + k) * 5) % (bot - top)),
        near = 1 - Math.min(1, Math.hypot(px - lx0, py) / (h * 1.1));
      ctx.fillStyle = `rgba(196,190,160,${((0.05 + (0.09 * ((k * 13) % 7)) / 7) * (0.3 + 0.9 * near) * lit).toFixed(3)})`;
      ctx.fillRect(px, py, 1 + (k % 3) * 0.5, 1 + (k % 3) * 0.5);
    }
  } else
  // the shafts: tall soft wedges of light, each its own width and lean, drawn on their own layer, then faded downward
  {
    const L = tankWater.layer || (tankWater.layer = document.createElement('canvas')),
      tr = ctx.getTransform(),
      sc = Math.hypot(tr.a, tr.b) || 1;
    const lw = Math.max(1, Math.round(w * sc)),
      lh = Math.max(1, Math.round(h * sc));
    if (L.width !== lw || L.height !== lh) {
      L.width = lw;
      L.height = lh;
    }
    const lx = L.getContext('2d');
    lx.setTransform(sc, 0, 0, sc, 0, 0);
    lx.globalCompositeOperation = 'source-over';
    lx.clearRect(0, 0, w, h);
    // (7.17.1, owner) light from the surface as it really falls: three broad faint shafts, each leaning its own way and
    // widening as it sinks, with thin brighter rays inside that drift and fade on their own (never even vertical bands)
    const wedge = (x0, wt, wb, lean, a) => {
      if (a <= 0.004) return;
      const xb = x0 + lean;
      const g1 = lx.createLinearGradient(xb - wb, 0, xb + wb, 0);
      g1.addColorStop(0, 'rgba(206,232,232,0)');
      g1.addColorStop(0.5, `rgba(206,232,232,${a.toFixed(3)})`);
      g1.addColorStop(1, 'rgba(206,232,232,0)');
      lx.fillStyle = g1;
      lx.beginPath();
      lx.moveTo(x0 - wt, 0);
      lx.lineTo(x0 + wt, 0);
      lx.lineTo(xb + wb, bot);
      lx.lineTo(xb - wb, bot);
      lx.closePath();
      lx.fill();
    };
    for (let k = 0; k < 3; k++) {
      const sx = w * (0.16 + k * 0.33 + 0.05 * Math.sin(k * 5.3)) + Math.sin(t * 0.09 + k * 1.7) * w * 0.05,
        lean = w * (0.1 + 0.05 * Math.sin(k * 2.9 + 1)) + Math.sin(t * 0.07 + k) * w * 0.015,
        bw = w * (0.05 + (0.03 * ((k * 37) % 5)) / 5);
      const a = (0.045 + 0.025 * Math.sin(t * 0.23 + k * 2.1)) * lit;
      wedge(sx, bw * 0.5, bw * 1.9, lean, a);
      for (let j = 0; j < 4; j++) {
        const q = j / 3 - 0.5 + 0.12 * Math.sin(t * 0.17 + k * 3.1 + j * 1.9),
          aj = (0.05 + 0.05 * Math.sin(t * (0.31 + j * 0.07) + k * 1.3 + j * 2.7)) * lit;
        wedge(sx + q * bw * 0.9, bw * 0.05, bw * (0.13 + 0.07 * ((j * 3 + k) % 3)), lean + q * bw * 2.6, aj);
      }
    }
    const fade = lx.createLinearGradient(0, 0, 0, bot);
    fade.addColorStop(0, 'rgba(0,0,0,1)');
    fade.addColorStop(0.75, 'rgba(0,0,0,0.35)');
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    lx.globalCompositeOperation = 'destination-in';
    lx.fillStyle = fade;
    lx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(L, 0, 0, w, h);
    ctx.restore();
  }
  // sediment: fine motes drifting slowly, a few catching the light
  if (!o.lamp)
    for (let k = 0; k < 40; k++) {
      const px = ((k * 97.13 + t * (3 + (k % 5))) % (w + 20)) - 10,
        py = top + ((k * 53.7 + Math.sin(t * 0.3 + k) * 6) % (bot - top));
      ctx.fillStyle = `rgba(220,230,210,${((0.08 + (0.12 * ((k * 13) % 7)) / 7) * (0.4 + 0.6 * lit)).toFixed(3)})`;
      ctx.fillRect(px, py, 1.2 + (k % 3) * 0.4, 1.2 + (k % 3) * 0.4);
    }
  // the floor: sand banked a little, darker below, pebbles and a shell or two
  const sandTop = (x) => bot - 12 - Math.sin(x * 0.05) * 4 - Math.sin(x * 0.17) * 2;
  const sg = ctx.createLinearGradient(0, bot - 18, 0, h);
  sg.addColorStop(0, '#7a705a');
  sg.addColorStop(0.4, '#5e5644');
  sg.addColorStop(1, '#3a3428');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.moveTo(0, bot);
  for (let x = 0; x <= w; x += 8) ctx.lineTo(x, sandTop(x));
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();
  for (let k = 0; k < Math.round(w / 9); k++) {
    const px = (k * 41.7) % w,
      py = sandTop(px) + 4 + ((k * 17) % 9);
    ctx.fillStyle = ['#4a4438', '#6a6250', '#8a8270', '#3e382e'][k % 4];
    ctx.beginPath();
    ctx.ellipse(px, py, 1.4 + (k % 3), 1 + (k % 2), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const fx of [0.3, 0.72]) {
    const px = w * fx,
      py = sandTop(px) + 3;
    ctx.fillStyle = '#d8ccb0';
    ctx.beginPath();
    ctx.moveTo(px - 5, py + 2);
    ctx.quadraticCurveTo(px, py - 6, px + 5, py + 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,100,70,0.6)';
    ctx.lineWidth = 0.7;
    for (const d of [-2.5, 0, 2.5]) {
      ctx.beginPath();
      ctx.moveTo(px, py - 3);
      ctx.lineTo(px + d, py + 2);
      ctx.stroke();
    }
  }
  // light rippling over the sand: thin bright threads that wander
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(200,230,220,${(0.1 * lit).toFixed(3)})`;
  ctx.lineWidth = 1.1;
  if (!o.lamp)
    for (let k = 0; k < 10; k++) {
      const cx = ((k * w) / 9 + Math.sin(t * 0.5 + k) * 10) % w,
        cy = sandTop(cx) + 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 10 + (k % 3) * 4, 2.2, Math.sin(t * 0.4 + k) * 0.3, 0, Math.PI * 1.4);
      ctx.stroke();
    }
  ctx.globalCompositeOperation = 'source-over';
  // the glass: a faint long reflection across one corner
  const rg = ctx.createLinearGradient(0, 0, w * 0.35, h);
  rg.addColorStop(0, 'rgba(255,255,255,0.06)');
  rg.addColorStop(0.5, 'rgba(255,255,255,0.015)');
  rg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.moveTo(w * 0.04, 0);
  ctx.lineTo(w * 0.16, 0);
  ctx.lineTo(w * 0.02, h * 0.7);
  ctx.lineTo(0, h * 0.7);
  ctx.lineTo(0, h * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
// (9.6.1) the tank's window frame, baked once (tools/bake_tankframe.py, assets/ui/deep/tankframe.png at 2x): corners of
// FB and edges whose middle repeats every FP with one bolt in it. Each side takes a whole number of those lengths,
// stretched a little to fit, so no bolt is cut. Drawn round the glass x, y, w, h; false until the picture has loaded.
const FRAME = typeof Image !== 'undefined' ? Object.assign(new Image(), { src: 'assets/ui/deep/tankframe.png' }) : null;
const FB = 22,
  FP = 48,
  FNX = 4,
  FNY = 3;
function tankFrame(ctx, x, y, w, h) {
  if (!FRAME || !FRAME.complete || !FRAME.naturalWidth) return false;
  const k = FRAME.naturalWidth / (2 * FB + FNX * FP),
    b = FB * k,
    p = FP * k,
    iw = FRAME.naturalWidth,
    ih = FRAME.naturalHeight;
  const X0 = x - FB,
    Y0 = y - FB,
    X1 = x + w,
    Y1 = y + h;
  ctx.drawImage(FRAME, 0, 0, b, b, X0, Y0, FB, FB);
  ctx.drawImage(FRAME, iw - b, 0, b, b, X1, Y0, FB, FB);
  ctx.drawImage(FRAME, 0, ih - b, b, b, X0, Y1, FB, FB);
  ctx.drawImage(FRAME, iw - b, ih - b, b, b, X1, Y1, FB, FB);
  const nx = Math.max(1, Math.round(w / FP)),
    sx = w / nx,
    ny = Math.max(1, Math.round(h / FP)),
    sy = h / ny;
  for (let i = 0; i < nx; i++) {
    const src = b + (i % FNX) * p;
    ctx.drawImage(FRAME, src, 0, p, b, x + i * sx, Y0, sx + 0.5, FB);
    ctx.drawImage(FRAME, src, ih - b, p, b, x + i * sx, Y1, sx + 0.5, FB);
  }
  for (let i = 0; i < ny; i++) {
    const src = b + (i % FNY) * p;
    ctx.drawImage(FRAME, 0, src, b, p, X0, y + i * sy, FB, sy + 0.5);
    ctx.drawImage(FRAME, iw - b, src, b, p, X1, y + i * sy, FB, sy + 0.5);
  }
  return true;
}

export class TankRoom {
  constructor(root, hooks) {
    this.root = root;
    this.h = hooks;
    this.anim = new WeakMap();
    this.t = 0;
    this.room = 'tank';
    this.openKey = null;
    this.sig = '';
    this.infoT = 0;
    root.innerHTML = `<canvas class="tr-canvas"></canvas><div class="tr-over"></div>
      <div class="tr-plate"><b class="tr-room"></b><span class="tr-depth"></span></div>
      <button class="tr-help-btn" aria-label="How it works">?</button><button class="tr-close" aria-label="Close">×</button>
      <div class="tr-help" hidden></div><div class="gl-lights tr-lights"></div>`;
    this.c = root.querySelector('.tr-canvas');
    this.over = root.querySelector('.tr-over');
    root.querySelector('.tr-close').addEventListener('click', () => this.h.close());
    root.querySelector('.tr-lights').addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-light]');
      const g = this.h.getGame();
      if (b && g && g.profile) {
        g.profile.subTankLight = b.dataset.light;
        this.lightsHtml(g);
      }
    });
    root.querySelector('.tr-help-btn').addEventListener('click', () => {
      const hp = root.querySelector('.tr-help');
      hp.hidden = !hp.hidden;
    });
    root.querySelector('.tr-help').innerHTML =
      `<p>Every animal has the pressure it lives at. Up to ${SAFE_GAP} m away from it, shallower or deeper, it lives, stressed; further, it starts to die. Taking a shallow animal deep hurts it as much as bringing a deep one up.</p>
      <p>A chamber pumps an animal back up to its own pressure and it recovers there. Its rating is how much more than the water outside it can hold: it keeps an animal safe until the sub climbs above the animal's depth less the rating. The gauge's green band is what it can hold where you are.</p>
      <p>Nothing moves on its own: drag a fish from the catch bag (it hangs in both rooms) onto a chamber or into the open tank, or back into the bag to carry it through the hatch.</p>
      <p>A Legendary, or anything 1.2 m and longer, is too big for a chamber: only the large pressure tank holds one (its own room, through the tank room's far hatch). It takes three animals, or one big one.</p>
      <p>Dead animals sell for half the plain market price.</p>`;
    this.over.addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-tk]');
      if (b) {
        if (!b.disabled) {
          const [act, where, i, to] = b.dataset.tk.split(':');
          if (act === 'swaps') {
            this.card.swaps = !this.card.swaps;
            this.layout(true);
            return;
          }
          this.h.act(act, where, +i, to === undefined ? -1 : +to);
          this.openKey = null;
          this.card = null;
          this.layout(true);
        }
        return;
      }
      if (ev.target.closest('.tr-card')) return;
      const tag = ev.target.closest('[data-tag]');
      if (tag) {
        this.openKey = this.openKey === tag.dataset.tag ? null : tag.dataset.tag;
        this.layout(true);
        return;
      }
      const go = ev.target.closest('[data-go]');
      if (go) this.go(go.dataset.go);
    });
    // press on a fish and drag it somewhere; a tap (no drag) opens its tag, or closes an open one
    this.c.addEventListener('pointerdown', (ev) => {
      const item = this.grabAt(ev.clientX, ev.clientY);
      this.press = { x: ev.clientX, y: ev.clientY, item };
      if (item) this.c.setPointerCapture(ev.pointerId);
    });
    this.c.addEventListener('pointermove', (ev) => {
      this.pointer = { x: ev.clientX, y: ev.clientY };
      if (this.press && this.press.item && !this.drag && Math.hypot(ev.clientX - this.press.x, ev.clientY - this.press.y) > 6) {
        this.drag = { ...this.press.item };
        this.openKey = null;
      }
      // (3.5.0) the hatches and the light switch are the buttons: they catch the light under the pointer
      this.hot = this.drag || this.trans ? null : this.hotAt(ev.clientX, ev.clientY);
      this.c.style.cursor = this.drag ? 'grabbing' : this.grabAt(ev.clientX, ev.clientY) ? 'grab' : this.hot ? 'pointer' : 'default';
    });
    this.c.addEventListener('pointerup', (ev) => {
      const press = this.press;
      this.press = null;
      if (this.drag) {
        const d = this.drag;
        // (2.7.4) a fish already swimming in the open tank, dropped in it: it stays where it was put, then carries on
        if (this.room === 'tank' && d.where === 'tank' && !d.s.pressed && !d.s.pile) {
          const T = this.geometry().tank,
            a = this.anim.get(d.s);
          if (a && ev.clientX > T.x && ev.clientX < T.x + T.w && ev.clientY > T.y && ev.clientY < T.y + T.h) {
            a.x = a.tx = ev.clientX - T.x;
            a.y = a.ty = ev.clientY - T.y;
            a.vx = a.vy = 0;
            a.retT = 2 + Math.random() * 2;
            a.placed = true;
            this.drag = null;
            this.layout(true);
            return;
          }
        }
        const tgt = this.dropAt(ev.clientX, ev.clientY),
          why = tgt ? null : this.whyNot(ev.clientX, ev.clientY);
        this.drag = null;
        if (why && this.h.say) this.h.say(why);
        if (tgt) {
          const P = this.h.getGame() && this.h.getGame().profile;
          if (P) {
            P.tips = P.tips || {};
            P.tips.drags = (P.tips.drags || 0) + 1;
          } // (the chalk hint goes once he has the hang of it)
          if (tgt.kind === 'chamber') this.h.act('press', d.where, d.i, tgt.n);
          else if (tgt.kind === 'tank') this.h.act('open', d.where, d.i);
          else if (tgt.kind === 'bag') this.h.act('tobag', d.where, d.i);
        }
        this.layout(true);
        return;
      }
      if (!press) return;
      if (!press.item) {
        const hot = this.hotAt(ev.clientX, ev.clientY);
        if (hot) {
          this.useHot(hot);
          return;
        }
      }
      const hit = this.hitTest(ev.clientX, ev.clientY) || (press.item ? this.keyOf(press.item.s) : null);
      this.openKey = hit && hit !== this.openKey ? hit : null;
      this.card = this.openKey ? { key: this.openKey, x: ev.clientX, y: ev.clientY } : null;
      this.layout(true);
    });
    this.c.addEventListener('pointercancel', () => {
      this.press = null;
      this.drag = null;
    });
  }
  open() {
    this.room = 'tank'; // (4.26) T always opens on the tank itself; the chambers and the large tank are through its hatches
    this.openKey = null;
    this.sig = '';
    this.trans = null;
    this.layout(true);
    const g = this.h.getGame(),
      P = g && g.profile;
    if (P && g.bag.length) {
      P.tips = P.tips || {};
      P.tips.opens = (P.tips.opens || 0) + 1;
    }
  }
  // (3.5.0) through a hatch: the wheel spins, a clunk, a dark wipe across the screen, and the next room behind it
  go(to) {
    if (this.trans || !ROOM_ORDER.includes(to) || to === this.room) return;
    const dir = ROOM_ORDER.indexOf(to) > ROOM_ORDER.indexOf(this.room) ? 1 : -1;
    this.trans = { to, dir, t: 0, switched: false };
    this.openKey = null;
    this.card = null;
    this.hot = null;
    const g = this.h.getGame(),
      A = g && g.audio;
    if (A && A.ready && A.hatch) A.hatch();
    this.layout(true);
  }
  // which hatch leads where, in this room
  hatchTo(side) {
    return { chambers: { R: 'tank' }, tank: { L: 'chambers', R: 'big' }, big: { L: 'tank' } }[this.room][side] || null;
  }
  // what under the pointer can be operated: a hatch, or (in the tank room) the light switch
  hotAt(cx, cy) {
    const G = this.geometry();
    for (const side of ['L', 'R']) {
      const h = G['hatch' + side],
        to = this.hatchTo(side);
      if (to && Math.hypot(cx - h.x, cy - h.y) < h.r + 12) return { kind: 'hatch', side, to };
    }
    const S = this.switchBox;
    if (this.room === 'tank' && S && cx > S.x - 4 && cx < S.x + S.w + 4 && cy > S.y - 4 && cy < S.y + S.h + 4) return { kind: 'switch' };
    const g = this.h.getGame();
    if (g && this.room === 'chambers') {
      const ps = pressSlots(g);
      for (const [n, c] of G.chambers.entries())
        if (n >= ps && (UPGRADES.pressTanks.costs || [])[n - 1] != null && cx >= c.x && cx <= c.x + CW * c.k && cy >= c.y && cy <= c.y + CH * c.k)
          return { kind: 'buyChamber', n, ps };
    } // (4.13.0)
    if (
      g &&
      this.room === 'big' &&
      !hasBigTank(g) &&
      G.big &&
      cx > G.big.x - 20 &&
      cx < G.big.x + G.big.w + 20 &&
      cy > G.big.y - G.big.h * 0.8 &&
      cy < G.big.y + G.big.h * 1.3
    )
      return { kind: 'buyBig' };
    return null;
  }
  useHot(hot) {
    const g = this.h.getGame();
    if (!g) return;
    if (hot.kind === 'hatch') this.go(hot.to);
    else if (hot.kind === 'buyChamber') {
      // (4.13.0) in order: the next one, or a word about which comes first
      if (hot.n > hot.ps) {
        if (this.h.say) this.h.say(`Buy chamber ${hot.ps + 1} first`);
      } else if (this.h.buy) this.h.buy('up:tPress');
    } else if (hot.kind === 'buyBig') {
      if (this.h.buy) this.h.buy('bigTank');
    } else if (hot.kind === 'switch' && g.profile) {
      g.profile.subTankLight = (g.profile.subTankLight || 'day') === 'day' ? 'dim' : 'day';
      if (g.audio && g.audio.ready) g.audio.click();
    }
  }

  // ---------------- where things go on screen ----------------
  geometry() {
    const W = window.innerWidth,
      H = window.innerHeight,
      narrow = W < 700;
    const g = this.h.getGame(),
      ps = g ? pressSlots(g) : 1;
    // on a narrow screen: only the fitted chambers and one empty bracket, the hatch at the bottom
    // (3.2.0) the wide chambers in a row across the middle of the wall, almost touching
    const n = narrow ? Math.min(MAX_CHAMBERS, ps + 1) : MAX_CHAMBERS,
      areaW = narrow ? W * 0.96 : W * 0.66,
      x0 = narrow ? W * 0.02 : W * 0.155;
    // each one's fittings on the left tuck into the space beside the one before: STEP apart, in its own units
    const STEP = 226,
      span = (n - 1) * STEP + CW;
    const k = Math.min((H * (narrow ? 0.4 : 0.52)) / CH, areaW / span);
    const left = x0 + (areaW - span * k) / 2,
      top = narrow ? H * 0.3 : H * 0.5 - (CH * k) / 2;
    const chambers = Array.from({ length: n }, (_, i) => ({ x: left + i * STEP * k, y: top, k }));
    // on a narrow screen both hatches sit along the bottom
    const hatchSide = (x) =>
      narrow ? { x: x < W / 2 ? W * 0.22 : W * 0.78, y: H * 0.86, r: Math.min(W, H) * 0.08 } : { x, y: H * 0.66, r: Math.min(W, H) * 0.13 };
    return {
      W,
      H,
      k,
      narrow,
      chambers,
      tagY: top + CH * k + 10,
      floor: H * 0.9,
      port: narrow ? null : { x: W * 0.9, y: H * 0.3, r: Math.max(34, Math.min(W, H) * 0.075) },
      hatchR: hatchSide(W * 0.92),
      hatchL: hatchSide(W * 0.07),
      tank: narrow
        ? { x: W * 0.05, y: H * 0.13, w: W * 0.9, h: H * 0.3 }
        : // (3.3.1) deeper, centred on the wall; (3.6.1) below the depth counter
          { x: W * 0.17, y: Math.max(H * 0.22, 178), w: W * 0.6, h: Math.min(H * 0.58, W * 0.4) },
      // the net's haul heaped on the floor, and the large pressure tank on its saddles beside it
      pile: narrow ? { x: W * 0.06, y: H * 0.66, w: W * 0.42 } : { x: W * 0.2, y: H * 0.88, w: W * 0.25 },
      // (3.2.0) the large pressure tank has a room of its own: one chamber laid on its side, long and wide
      // (3.2.1) wider, centred
      big: narrow ? { x: W * 0.05, y: H * 0.36, w: W * 0.9, h: H * 0.2 } : { x: W * 0.16, y: H * 0.42, w: W * 0.68, h: Math.min(H * 0.3, W * 0.17) },
      // the catch bag hangs on a hook in each room (on the left of the chamber room, the right of the
      // tank room); it grows with what is in it, and its tags hang below it on cords
      hook:
        this.room === 'chambers'
          ? narrow
            ? { x: W * 0.87, y: H * 0.1 }
            : { x: W * 0.085, y: Math.max(H * 0.16, 190) }
          : narrow
            ? { x: W * 0.84, y: this.room === 'big' ? H * 0.1 : H * 0.5 }
            : { x: W * 0.87, y: H * 0.16 },
      bagTags: !(narrow && this.room === 'chambers'),
      bagH: (n) => 84 + Math.min(4, n) * 22,
      bagTag(i, n) {
        return narrow ? [W * 0.4, H * 0.5 + i * 104] : [this.hook.x - 8, this.hook.y + 8 + 84 + Math.min(4, n) * 22 + 34 + i * 100];
      }
    };
  }
  signature(g) {
    return [
      this.room,
      this.openKey,
      pressSlots(g),
      tankSlots(g),
      g.subTank.map((s) => `${s.id}${s.pressed ? 'p' + s.chamber : s.pile ? 'h' : 'o'}`).join(','),
      hasBigTank(g) ? 'B' : '',
      g.bag.map((s) => s.id).join(','),
      window.innerWidth,
      window.innerHeight
    ].join('|');
  }
  keyOf(s) {
    if (!s._k) s._k = 'k' + Math.random().toString(36).slice(2, 9);
    return s._k;
  }

  // the tags (HTML over the canvas), rebuilt when something moves; their state words refreshed often
  layout(force) {
    const g = this.h.getGame();
    if (!g) return;
    const sig = this.signature(g);
    if (!force && sig === this.sig) {
      this.states(g);
      return;
    }
    this.sig = sig;
    const G = this.geometry();
    this.root.querySelector('.tr-room').textContent = ROOMS[this.room];
    // (3.5.0) the hatches, the room's name, the notes and hints are drawn into the room itself; only the card is HTML
    // (and, for a screen reader, a button per hatch, unseen)
    let html = ['L', 'R']
      .map((side) => {
        const to = this.hatchTo(side);
        return to ? `<button class="sr-only" data-go="${to}">${ROOMS[to]}</button>` : '';
      })
      .join('');
    html += this.cardHtml(g, G);
    // (7.6.23, owner) unseen outlines of the room's parts, for the tutorial's tour to light and point at (the tank, the way
    // to the chambers, the catch on the floor, the bag on its hook)
    {
      const z = (k, x, y, w, h, r = '8px') =>
        `<i class="tr-zone" data-z="${k}" style="left:${Math.round(x)}px;top:${Math.round(y)}px;width:${Math.round(w)}px;height:${Math.round(h)}px;border-radius:${r}"></i>`;
      if (this.room === 'tank') {
        html += z('tank', G.tank.x, G.tank.y, G.tank.w, G.tank.h);
        html += z('pile', G.pile.x, G.pile.y - 40, G.pile.w, 50);
        const hl = G.hatchL;
        if (this.hatchTo('L')) html += z('chambers', hl.x - hl.r, hl.y - hl.r, hl.r * 2, hl.r * 2, '50%');
        if (G.hook) html += z('bag', G.hook.x - 40, G.hook.y, 80, 110);
      }
    }
    this.over.innerHTML = html;
    this.states(g);
  }
  // the card for the animal clicked: its name, where it was found, how it is, and what can be done
  cardHtml(g, G) {
    const C = this.card;
    if (!C) return '';
    let where = 'tank',
      i = g.subTank.findIndex((q) => q._k === C.key);
    if (i < 0) {
      where = 'bag';
      i = g.bag.findIndex((q) => q._k === C.key);
    }
    if (i < 0) {
      this.card = null;
      this.openKey = null;
      return '';
    }
    const s = where === 'bag' ? g.bag[i] : g.subTank[i],
      sp = SPECIES_BY_ID[s.id];
    const inChamber = where === 'tank' && s.pressed && s.chamber !== BIG,
      inOpen = where === 'tank' && !s.pressed && !s.pile;
    const free = freeChamber(g, s),
      btn = (label, tk, on = true) => `<button data-tk="${tk}" ${on ? '' : 'disabled'}>${label}</button>`;
    let acts = '';
    const big = tooBig(s),
      inBig = where === 'tank' && s.pressed && s.chamber === BIG;
    if (big) {
      // (3.1.0) too big for a chamber: the large pressure tank, or nothing
      if (!inBig)
        acts += hasBigTank(g)
          ? btn('Into the large tank', `press:${where}:${i}:${BIG}`, bigFits(g, s))
          : '<small class="tc-big">Too big for a chamber: it needs the large pressure tank</small>';
    } else if (!inChamber) {
      if (free >= 0) acts += btn('Into a chamber', `press:${where}:${i}:${free}`);
      else if (pressSlots(g) > 0) acts += btn('Swap with a chamber…', `swaps:${where}:${i}`);
    }
    if (!inOpen) acts += btn('Into the open tank', `open:${where}:${i}`, tankFits(g, { ...s, pressed: false, pile: false }));
    if (where !== 'bag') acts += btn('Into the bag', `tobag:${where}:${i}`, bagUsed(g) + spacesOf(s) <= bagSlots(g));
    acts += btn('Let go', `release:${where}:${i}`);
    let swaps = '';
    if (C.swaps) {
      const occ = g.subTank.filter((q) => q.pressed && q.chamber !== BIG && q !== s).sort((a, b) => a.chamber - b.chamber);
      swaps = `<div class="tr-swaps">${occ.map((o) => btn(`↔ ${SPECIES_BY_ID[o.id].name} <small>chamber ${o.chamber + 1}</small>`, `swap:${where}:${i}:${o.chamber}`)).join('')}</div>`;
    }
    // (3.0.8) a small tag: its picture, the name in its rarity's colour, the scientific name, where it lives,
    // where it was found, what it sells for, how it is; small buttons in a row
    if (!this.pics) this.pics = new Map();
    if (!this.pics.has(sp.id)) this.pics.set(sp.id, fittedIcon(sp, 192, 120).toDataURL()); // (3.2.0) every animal the same size here
    const R = rarityOf(sp),
      price = specimenValue(s);
    const x = clamp(C.x + 16, 12, G.W - 250),
      y = clamp(C.y - 20, 12, G.H - 230);
    return `<div class="tr-card${rarityCls(sp)}" data-tag="${C.key}" data-where="${where}" data-i="${i}" style="left:${x}px;top:${y}px">${rarityStars(sp)}
      <div class="tc-top"><img src="${this.pics.get(sp.id)}" alt=""><div><b style="color:${R.col}">${sp.name}</b><i class="sci">${sp.species ? sp.species + ', ' : ''}${sp.sci || ''}</i></div></div>
      <div class="tc-facts"><span>Found at: ${s.from || 0} m${inChamber ? `, chamber ${s.chamber + 1}` : inBig ? ', the large tank' : ''}</span><span>Habitat: ${usualDepth(
        sp
      )
        .map((v) => v.toLocaleString())
        .join('–')} m</span><span>Value: <b>${money(price)}</b></span></div>
      <i class="st"></i><div class="acts">${acts}</div>${swaps}</div>`;
  }
  states(g) {
    // (3.4.0) a refusal is said on the game's message line (messages.js)
    this.root.querySelector('.tr-depth').textContent = `outside ${Math.max(0, Math.round(g.sub.y))} m`;
    this.over.querySelectorAll('[data-tag]').forEach((el) => {
      const where = el.dataset.where,
        s = (where === 'bag' ? g.bag : g.subTank)[+el.dataset.i];
      if (!s) return;
      const [w, col] = stateOf(g, s, where === 'bag');
      const st = el.querySelector('.st');
      const txt = `<span style="background:${col}"></span>${w}`;
      if (st.innerHTML !== txt) st.innerHTML = txt;
    });
  }
  // a fish that can be picked up here: { s, where, i }
  grabAt(cx, cy) {
    const g = this.h.getGame();
    if (!g) return null;
    const b = this.bagFishAt(cx, cy);
    if (b >= 0) return { s: g.bag[b], where: 'bag', i: b };
    if (this.room !== 'chambers')
      for (const f of this.room === 'tank' ? this.pileFish || [] : this.bigFish || []) {
        if (Math.hypot(f.x - cx, f.y - cy) < Math.max(20, f.L * 0.45)) {
          const i = g.subTank.indexOf(f.s);
          if (i >= 0) return { s: f.s, where: 'tank', i };
        }
      }
    const key = this.hitTest(cx, cy, true);
    if (!key) return null;
    const i = g.subTank.findIndex((q) => q._k === key);
    return i >= 0 ? { s: g.subTank[i], where: 'tank', i } : null;
  }
  bagFishAt(cx, cy) {
    for (const f of this.bagFish || []) if (Math.hypot(f.x - cx, f.y - cy) < Math.max(22, f.L * 0.5)) return f.i;
    const r = this.bagBox;
    if (r && cx > r.x0 && cx < r.x1 && cy > r.y0 && cy < r.y1 && (this.bagFish || []).length) return this.bagFish[0].i;
    return -1;
  }
  // where a dragged fish would go if dropped here
  dropAt(cx, cy) {
    const g = this.h.getGame(),
      G = this.geometry();
    if (!g || !this.drag) return null;
    const r = this.bagBox;
    if (
      r &&
      cx > r.x0 - 20 &&
      cx < r.x1 + 20 &&
      cy > r.y0 - 20 &&
      cy < r.y1 + 20 &&
      this.drag.where !== 'bag' &&
      bagUsed(g) + spacesOf(this.drag.s || {}) <= bagSlots(g)
    )
      return { kind: 'bag' };
    if (this.room === 'chambers') {
      const ps = pressSlots(g);
      for (const [n, c] of G.chambers.entries()) {
        if (n >= ps) continue;
        if (cx >= c.x - 10 && cx <= c.x + CW * c.k + 10 && cy >= c.y - 10 && cy <= c.y + CH * c.k + 10) {
          return chamberRoom(g, n, this.drag.s) && !tooBig(this.drag.s) ? { kind: 'chamber', n, c } : null; // (4.12.6) two tiny ones share
        }
      }
      return null;
    }
    const T = G.tank,
      d = this.drag.s;
    if (this.room === 'big') {
      const B = G.big;
      if (
        hasBigTank(g) &&
        cx > B.x - 10 &&
        cx < B.x + B.w + 10 &&
        cy > B.y - 20 &&
        cy < B.y + B.h + 20 &&
        !(d.pressed && d.chamber === BIG) &&
        bigFits(g, d)
      )
        return { kind: 'chamber', n: BIG, big: true };
      return null;
    }
    if (cx > T.x && cx < T.x + T.w && cy > T.y && cy < T.y + T.h && (this.drag.where === 'bag' || d.pressed || d.pile) && tankFits(g, { len: d.len }))
      return { kind: 'tank' };
    return null;
  }
  // (3.2.0) dropped somewhere it can't go: why, in a sentence (null if it wasn't dropped on anything)
  whyNot(cx, cy) {
    const g = this.h.getGame(),
      G = this.geometry(),
      d = this.drag;
    if (!g || !d) return null;
    const s = d.s,
      nm = SPECIES_BY_ID[s.id].name,
      the = /^the /i.test(nm) ? 'The' + nm.slice(3) : 'The ' + nm.toLowerCase();
    if (this.room === 'chambers') {
      for (const [n, c] of G.chambers.entries()) {
        if (!(cx >= c.x - 10 && cx <= c.x + CW * c.k + 10 && cy >= c.y - 10 && cy <= c.y + CH * c.k + 10)) continue;
        if (n >= pressSlots(g)) return "That chamber isn't fitted yet: the sub's yard fits more";
        if (tooBig(s)) return `${the}: only the large tank holds it`;
        if (s.pressed && s.chamber === n) return null;
        if (chamberRoom(g, n, s)) return null;
        return 'That chamber is in use: drag its animal out first (two tiny ones under 20 cm can share)';
      }
      return null;
    }
    if (this.room === 'big') {
      const B = G.big;
      if (!(cx > B.x - 10 && cx < B.x + B.w + 10 && cy > B.y - 20 && cy < B.y + B.h + 20)) return null;
      if (!hasBigTank(g)) return "The large pressure tank isn't fitted yet: the sub's yard sells it";
      if (s.pressed && s.chamber === BIG) return null;
      return tooBig(s)
        ? 'The large tank holds one big animal at a time, and it has animals in it'
        : 'The large tank holds three, or one big animal: it is full';
    }
    const T = G.tank;
    if (cx > T.x && cx < T.x + T.w && cy > T.y && cy < T.y + T.h && (d.where === 'bag' || s.pressed || s.pile))
      return s.len >= 0.6 ? `The open tank has no room for a fish that size (${s.len >= 1.2 ? 3 : 2} places)` : 'The open tank is full';
    return null;
  }
  hitTest(cx, cy, fishOnly = false) {
    const g = this.h.getGame(),
      G = this.geometry();
    if (!g) return null;
    if (!fishOnly) {
      const b = this.bagFishAt(cx, cy);
      if (b >= 0) return this.keyOf(g.bag[b]);
    }
    if (this.room === 'chambers') {
      for (const [n, c] of G.chambers.entries()) {
        if (cx >= c.x && cx <= c.x + CW * c.k && cy >= c.y && cy <= c.y + CH * c.k) {
          const s = g.subTank.find((q) => q.pressed && q.chamber === n);
          return s ? this.keyOf(s) : null;
        }
      }
      return null;
    }
    let best = null,
      bd = 60;
    if (this.room === 'big') {
      for (const f of this.bigFish || []) {
        const d = Math.hypot(f.x - cx, f.y - cy);
        if (d < Math.max(bd, f.L * 0.5)) {
          bd = d;
          best = f.s;
        }
      }
      return best ? this.keyOf(best) : null;
    }
    for (const s of g.subTank) {
      if (s.pressed || s.pile) continue;
      const a = this.anim.get(s);
      if (!a) continue;
      const d = Math.hypot(G.tank.x + a.x - cx, G.tank.y + a.y - cy);
      if (d < bd) {
        bd = d;
        best = s;
      }
    }
    return best ? this.keyOf(best) : null;
  }

  // (3.0.25) the open tank's light: Daylight, Dim, or the Red deep animals can't see (shown in the tank room)
  lightsHtml(g) {
    const el = this.root.querySelector('.tr-lights');
    if (!el) return;
    const cur = (g.profile && g.profile.subTankLight) || 'day',
      show = this.room === 'tank';
    const html = show
      ? Object.entries(TANK_LIGHTS)
          .map(([k, L]) => `<button data-light="${k}" class="${k === cur ? 'on' : ''}">${L.name}</button>`)
          .join('')
      : '';
    if (el.innerHTML !== html) el.innerHTML = html;
    el.hidden = !show;
  }
  update(dt) {
    const g = this.h.getGame();
    if (!g) return;
    this.t += dt;
    this.infoT += dt;
    this.lightsHtml(g);
    // the hatch: halfway through the wipe the room changes behind it
    const T = this.trans;
    if (T) {
      T.t += dt;
      if (!T.switched && T.t >= TRANS * 0.5) {
        T.switched = true;
        this.room = T.to;
        this.layout(true);
        if (T.to === 'big' && !hasBigTank(g) && g.audio && g.audio.ready && g.audio.rustle) g.audio.rustle();
      }
      if (T.t >= TRANS) this.trans = null;
    }
    this.hoverK = this.hoverK || {};
    for (const k of ['L', 'R', 'switch']) {
      const on = this.hot && (this.hot.side === k || (k === 'switch' && this.hot.kind === 'switch'));
      this.hoverK[k] = clamp((this.hoverK[k] || 0) + (on ? dt * 6 : -dt * 4), 0, 1);
    }
    this.shownDepth = this.shownDepth == null ? Math.max(0, g.sub.y) : lerp(this.shownDepth, Math.max(0, g.sub.y), clamp(dt * 4, 0, 1));
    if (this.signature(g) !== this.sig) this.layout(true);
    else if (this.infoT > 0.3) {
      this.infoT = 0;
      this.states(g);
    }
    const G = this.geometry(),
      dpr = Math.min(2, window.devicePixelRatio || 1);
    const c = this.c;
    if (c.width !== Math.round(G.W * dpr) || c.height !== Math.round(G.H * dpr)) {
      c.width = Math.round(G.W * dpr);
      c.height = Math.round(G.H * dpr);
      this.wall = null;
    }
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.drawWall(ctx, G, dpr);
    this.drawSign(ctx, G);
    this.drawDepthLight(ctx, G, g);
    if (this.room === 'chambers') this.drawChamberRoom(ctx, G, g, dt);
    else if (this.room === 'big') this.drawBigRoom(ctx, G, g, dt);
    else this.drawTankRoom(ctx, G, g, dt);
    this.drawBag(ctx, G, g);
    this.drawHint(ctx, G, g);
    this.drawLamp(ctx, G, g);
    // (3.6.0) the alarm beacon, a fixture: always hanging from the ceiling, dark until something is wrong
    drawBeacon(ctx, G.W - 279, 0, 0.9, g.alarm ? g.alarm.rot : 0, !!g.alarm);
    this.drawCounter(ctx, G, g);
    // (4.5.0) an open tag keeps to its fish: pinned just off the fish's top left, following it as it swims
    if (this.card) {
      const s = g.subTank.find((q) => q._k === this.card.key) || g.bag.find((q) => q._k === this.card.key),
        p = s && this.seenAt && this.seenAt.get(s),
        el = this.over && this.over.querySelector('.tr-card');
      if (p && el) {
        el.style.left = `${clamp(p.x + p.L * 0.35, 12, G.W - 250)}px`;
        el.style.top = `${clamp(p.y - p.L * 0.3 - 20, 12, G.H - 230)}px`;
      }
    }
    this.drawAlarmLight(ctx, G, g);
    this.drawDragged(ctx, G, g);
    this.drawWipe(ctx, G);
  }
  // (3.5.0) the room's name, painted large on the bulkhead (under the room's light, as the steel is)
  drawSign(ctx, G) {
    const i = ROOM_ORDER.indexOf(this.room),
      y = G.narrow ? 30 : 44;
    const nw = paintedText(ctx, `0${i + 1}`, 22, y + 6, G.narrow ? 40 : 64, { alpha: 0.5, spacing: 0.04 }); // (3.6.1) larger
    this.signW = 22 + nw + paintedText(ctx, ROOM_SIGN[this.room], 22 + nw + 8, y + 10, G.narrow ? 24 : 38, { alpha: 0.55 }) + 6;
  }
  // the depth counter, screwed to the wall beside the name
  drawCounter(ctx, G, g) {
    // (3.6.1) top and centre, under the message line
    depthCounter(ctx, G.W / 2 - 74, G.narrow ? 58 : 66, this.shownDepth || 0, { warn: g.sub.y > g.sub.rated, t: this.t });
  }
  // the dark wipe of a hatch
  drawWipe(ctx, G) {
    const T = this.trans;
    if (!T) return;
    const h = TRANS / 2,
      inP = ease(T.t / h),
      outP = ease((T.t - h) / h),
      W = G.W,
      edge = 120;
    let x0, x1;
    if (T.t < h) {
      x0 = T.dir > 0 ? W * (1 - inP) : -edge;
      x1 = T.dir > 0 ? W + edge : W * inP;
    } else {
      x0 = T.dir > 0 ? -edge : W * outP;
      x1 = T.dir > 0 ? W * (1 - outP) : W + edge;
    }
    ctx.save();
    const gr = ctx.createLinearGradient(x0 - edge, 0, x1 + edge, 0);
    const a = edge / (x1 - x0 + edge * 2);
    gr.addColorStop(0, 'rgba(4,6,7,0)');
    gr.addColorStop(a, 'rgba(4,6,7,1)');
    gr.addColorStop(1 - a, 'rgba(4,6,7,1)');
    gr.addColorStop(1, 'rgba(4,6,7,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(x0 - edge, 0, x1 - x0 + edge * 2, G.H);
    ctx.restore();
  }
  // (3.6.0) a hint as an instruction plate riveted to the bulkhead by the bag, engraved, pointing the way; it
  // fades for good once he has moved a few fish (or seen it a few times)
  drawHint(ctx, G, g) {
    const P = g.profile || {},
      tips = P.tips || {};
    if (!g.bag.length || this.drag || (tips.drags || 0) >= 3 || (tips.opens || 0) > 6 || G.narrow) return;
    const hk = G.hook,
      by = hk.y + 8 + G.bagH(g.bag.length) + 30;
    // (4.27) two short lines under the bag, centred on it, in the HUD's face (the engraved plate cut into the tank's frame)
    const L =
      this.room === 'chambers'
        ? ['Drag an animal', 'into a chamber']
        : this.room === 'tank'
          ? ['Drag an animal', 'into the tank']
          : hasBigTank(g)
            ? ['Drag a large animal', 'into the tank']
            : ['The large tank is', 'not fitted yet'];
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = '600 18px "Alegreya SC", "Arial Narrow", sans-serif';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 5;
    ctx.fillStyle = '#efe8d2';
    // (9.20.0) where the bag hangs over the far hatch (the tank room, the large tank), under it the words ran into the
    // hatch's own name: there they are written beside the bag, at its middle, ending at its left side
    const side = this.room !== 'chambers',
      bx = side ? hk.x - 8 - 136 * 0.5 : hk.x,
      byy = side ? hk.y + 8 + G.bagH(g.bag.length) * 0.5 - 22 : by - 10;
    if (side) ctx.textAlign = 'right';
    L.forEach((t, i) => ctx.fillText(t, bx, byy + i * 22));
    ctx.restore();
  }
  // the fish in hand follows the pointer, wriggling; where it would land glows
  drawDragged(ctx, G, g) {
    const d = this.drag,
      p = this.pointer;
    if (!d || !p) return;
    const tgt = this.dropAt(p.x, p.y);
    ctx.save();
    ctx.strokeStyle = 'rgba(240,212,138,0.85)';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(240,212,138,0.8)';
    ctx.shadowBlur = 16;
    if (tgt && tgt.big) {
      const B = G.big;
      ctx.beginPath();
      ctx.roundRect(B.x - 8, B.y - B.h * 0.12, B.w + 16, B.h * 1.24, 10);
      ctx.stroke();
    } else if (tgt && tgt.kind === 'chamber') {
      const c = tgt.c;
      ctx.strokeRect(c.x - 6, c.y - 6, CW * c.k + 12, CH * c.k + 12);
    } else if (tgt && tgt.kind === 'tank') ctx.strokeRect(G.tank.x - 4, G.tank.y - 4, G.tank.w + 8, G.tank.h + 8);
    else if (tgt && tgt.kind === 'bag' && this.bagBox) {
      const r = this.bagBox;
      ctx.strokeRect(r.x0 - 8, r.y0 - 8, r.x1 - r.x0 + 16, r.y1 - r.y0 + 16);
    }
    ctx.restore();
    const sp = SPECIES_BY_ID[d.s.id],
      L = clamp(tankLen(d.s.len, 110), 40, 110);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.sin(this.t * 9) * 0.12);
    if (d.s.cond <= 0.05) ctx.scale(1, -1);
    ctx.globalAlpha = tgt ? 1 : 0.85;
    A3D.drawAs(ctx, sp, L, this.t * 2, d.s.cond > 0.05 ? 1 : 0, 0);
    ctx.restore();
  }

  // ---------------- the steel ----------------
  // riveted plates, weld seams, rust weeping from the rivets, a deck grating: made once per size
  drawWall(ctx, G, dpr) {
    if (!this.wall) {
      const wc = document.createElement('canvas');
      wc.width = Math.round(G.W * dpr);
      wc.height = Math.round(G.H * dpr);
      const x = wc.getContext('2d');
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      let sd = 7;
      const rnd = () => {
        sd = (sd * 16807) % 2147483647;
        return sd / 2147483647;
      };
      const bg = x.createLinearGradient(0, 0, 0, G.H);
      bg.addColorStop(0, '#3a4142');
      bg.addColorStop(0.6, '#2b3132');
      bg.addColorStop(1, '#1b1f20');
      x.fillStyle = bg;
      x.fillRect(0, 0, G.W, G.H);
      // plates: each a slightly different tone, with a soft sheen
      const pw = Math.max(160, G.W / 6),
        ph = Math.max(120, G.H / 4.5);
      for (let py = 0; py < G.floor; py += ph)
        for (let px = (-((py / ph) % 2) * pw) / 2; px < G.W; px += pw) {
          const tone = rnd() * 0.08 - 0.04;
          x.fillStyle = tone > 0 ? `rgba(255,255,255,${tone})` : `rgba(0,0,0,${-tone * 1.5})`;
          x.fillRect(px, py, pw, ph);
          const sh = x.createLinearGradient(px, py, px + pw, py + ph);
          sh.addColorStop(0, 'rgba(255,255,255,0.04)');
          sh.addColorStop(0.5, 'rgba(255,255,255,0)');
          sh.addColorStop(1, 'rgba(0,0,0,0.08)');
          x.fillStyle = sh;
          x.fillRect(px, py, pw, ph);
          // seams
          x.strokeStyle = 'rgba(0,0,0,0.55)';
          x.lineWidth = 2;
          x.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
          x.strokeStyle = 'rgba(255,255,255,0.07)';
          x.lineWidth = 1;
          x.strokeRect(px + 3, py + 3, pw - 6, ph - 6);
          // rivets along the edges, some weeping rust
          for (let k = 0; k < 2; k++)
            for (let r = 10; r < pw - 4; r += 18) {
              const rx = px + r,
                ry = py + (k ? ph - 8 : 8);
              if (rnd() < 0.08) {
                const rg = x.createLinearGradient(0, ry, 0, ry + 30 + rnd() * 40);
                rg.addColorStop(0, 'rgba(120,60,20,0.35)');
                rg.addColorStop(1, 'rgba(120,60,20,0)');
                x.fillStyle = rg;
                x.fillRect(rx - 2, ry, 4 + rnd() * 3, 70);
              }
              x.fillStyle = '#1a1d1e';
              x.beginPath();
              x.arc(rx + 0.6, ry + 0.8, 2.6, 0, TAU);
              x.fill();
              x.fillStyle = '#6b7476';
              x.beginPath();
              x.arc(rx, ry, 2.3, 0, TAU);
              x.fill();
              x.fillStyle = 'rgba(255,255,255,0.35)';
              x.beginPath();
              x.arc(rx - 0.7, ry - 0.7, 0.9, 0, TAU);
              x.fill();
            }
        }
      // (9.20.0, the pass's step 4: "the walls' welds, stencils and cable runs") a weld bead: stacked ripples along a line,
      // each lit on its upper side, the heat tint either side of it
      const bead = (x0, y0, x1, y1) => {
        const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 2.6)),
          a = Math.atan2(y1 - y0, x1 - x0);
        x.strokeStyle = 'rgba(50,34,26,0.16)';
        x.lineWidth = 7;
        x.beginPath();
        x.moveTo(x0, y0);
        x.lineTo(x1, y1);
        x.stroke();
        for (let i = 0; i <= n; i++) {
          const q = i / n,
            bx = x0 + (x1 - x0) * q + (rnd() - 0.5) * 0.5,
            by = y0 + (y1 - y0) * q + (rnd() - 0.5) * 0.5;
          x.fillStyle = '#1f2222';
          x.beginPath();
          x.ellipse(bx + 0.3, by + 0.6, 1.9, 2.3, a, 0, TAU);
          x.fill();
          x.fillStyle = '#464b4a';
          x.beginPath();
          x.ellipse(bx, by, 1.7, 2.1, a, 0, TAU);
          x.fill();
          x.fillStyle = 'rgba(220,214,198,0.14)';
          x.beginPath();
          x.ellipse(bx - 0.4, by - 0.7, 0.9, 0.7, a, 0, TAU);
          x.fill();
        }
      };
      // two repair patches welded over old damage, a little off the plates' grid
      for (const [fx, pw2, ph2] of [[0.47, 82, 40]]) {
        const qx = G.W * fx,
          qy = G.floor - 112;
        x.fillStyle = 'rgba(0,0,0,0.22)';
        x.fillRect(qx + 1, qy + 2, pw2, ph2);
        x.fillStyle = '#343a3a';
        x.fillRect(qx, qy, pw2, ph2);
        x.fillStyle = 'rgba(255,255,255,0.035)';
        x.fillRect(qx, qy, pw2, 2);
        bead(qx, qy, qx + pw2, qy);
        bead(qx + pw2, qy, qx + pw2, qy + ph2);
        bead(qx + pw2, qy + ph2, qx, qy + ph2);
        bead(qx, qy + ph2, qx, qy);
        const rg2 = x.createLinearGradient(0, qy + ph2, 0, qy + ph2 + 40);
        rg2.addColorStop(0, 'rgba(120,60,20,0.3)');
        rg2.addColorStop(1, 'rgba(120,60,20,0)');
        x.fillStyle = rg2;
        x.fillRect(qx + pw2 * 0.3, qy + ph2, 5, 40);
      }
      // the frames' numbers, stencilled low on the plates as a yard marks them, worn where hands and water have been
      x.save();
      x.font = '700 15px "Alegreya SC", "Arial Narrow", sans-serif';
      x.textBaseline = 'alphabetic';
      for (let k = 0, fr = 31; k * pw < G.W; k++, fr++) {
        const sx = k * pw + 14,
          sy = Math.min(G.floor - 14, ph * 3 - 12);
        x.fillStyle = 'rgba(206,198,174,0.16)';
        x.fillText(`FR ${fr}`, sx, sy);
        for (let j = 0; j < 9; j++) {
          x.fillStyle = 'rgba(40,46,46,0.5)';
          x.fillRect(sx + rnd() * 44, sy - 12 + rnd() * 12, 1 + rnd() * 3, 1 + rnd() * 2);
        }
      } // the paint flaked
      x.restore();
      // the cable runs: two cables along the wall in steel cleats, sagging a little between them, down into the deck at
      // the end (where they go, nobody aboard has ever followed)
      for (const [cy0, cw, col] of [
        [G.floor - 46, 5, '#141516'],
        [G.floor - 34, 3.4, '#1e1c1a']
      ]) {
        const step = 92;
        x.lineCap = 'round';
        for (let sx = 0; sx < G.W - 60; sx += step) {
          const ex = Math.min(G.W - 60, sx + step),
            sag = 3 + rnd() * 3;
          x.strokeStyle = 'rgba(0,0,0,0.35)';
          x.lineWidth = cw + 2;
          x.beginPath();
          x.moveTo(sx, cy0 + 3);
          x.quadraticCurveTo((sx + ex) / 2, cy0 + sag + 3, ex, cy0 + 3);
          x.stroke();
          x.strokeStyle = col;
          x.lineWidth = cw;
          x.beginPath();
          x.moveTo(sx, cy0);
          x.quadraticCurveTo((sx + ex) / 2, cy0 + sag, ex, cy0);
          x.stroke();
          x.strokeStyle = 'rgba(200,196,186,0.12)';
          x.lineWidth = 1;
          x.beginPath();
          x.moveTo(sx, cy0 - cw * 0.3);
          x.quadraticCurveTo((sx + ex) / 2, cy0 + sag - cw * 0.3, ex, cy0 - cw * 0.3);
          x.stroke();
          const kx = ex - (cw > 4 ? 0 : step / 2);
          x.fillStyle = '#2b2e2e';
          x.beginPath();
          x.roundRect(kx - 3.5, cy0 - cw / 2 - 2.5, 7, cw + 5, 2.5);
          x.fill();
          x.fillStyle = 'rgba(210,204,190,0.16)';
          x.fillRect(kx - 3, cy0 - cw / 2 - 2.5, 6, 1.4);
        } // a saddle cleat over the cable, staggered from the other cable's
        const tx = G.W - 60;
        x.strokeStyle = col;
        x.lineWidth = cw;
        x.beginPath();
        x.moveTo(tx, cy0);
        x.quadraticCurveTo(tx + 22, cy0, tx + 22, cy0 + 20);
        x.lineTo(tx + 22, G.floor + 2);
        x.stroke();
      }
      x.lineCap = 'butt';
      // grime toward the floor
      const gr = x.createLinearGradient(0, G.floor - 160, 0, G.floor);
      gr.addColorStop(0, 'rgba(10,8,5,0)');
      gr.addColorStop(1, 'rgba(10,8,5,0.45)');
      x.fillStyle = gr;
      x.fillRect(0, G.floor - 160, G.W, 160);
      // deck grating
      x.fillStyle = '#141718';
      x.fillRect(0, G.floor, G.W, G.H - G.floor);
      x.strokeStyle = '#3a4143';
      x.lineWidth = 2;
      for (let gx = -G.H; gx < G.W + G.H; gx += 14) {
        x.beginPath();
        x.moveTo(gx, G.floor);
        x.lineTo(gx + (G.H - G.floor), G.H);
        x.stroke();
      }
      x.fillStyle = '#4a5254';
      x.fillRect(0, G.floor - 3, G.W, 5);
      this.wall = wc;
    }
    ctx.drawImage(this.wall, 0, 0, G.W, G.H);
  }
  // the caged bulkhead lamp, and its warm pool of light
  drawLamp(ctx, G, g) {
    // (3.3.0) the deeper, the more the room hangs on this lamp: its pool stronger, and it flickers more
    const deep = clamp(Math.max(0, g ? g.sub.y : 0) / 700, 0, 1);
    const lx = G.W * 0.45,
      ly = 10,
      flick =
        1 -
        (0.08 + 0.1 * deep) * (0.5 - 0.5 * Math.sin(this.t * 13) * Math.sin(this.t * 3.1)) -
        (deep > 0.5 && Math.sin(this.t * 0.7) * Math.sin(this.t * 2.3) > 0.93 ? 0.35 : 0);
    const lg = ctx.createRadialGradient(lx, ly + 20, 10, lx, ly + G.H * 0.3, G.H * 0.85);
    lg.addColorStop(0, `rgba(255,214,150,${((0.12 + 0.14 * deep) * flick).toFixed(3)})`);
    lg.addColorStop(1, 'rgba(255,214,150,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, G.W, G.H);
    const vg = ctx.createRadialGradient(G.W / 2, G.H / 2, Math.min(G.W, G.H) * 0.4, G.W / 2, G.H / 2, Math.max(G.W, G.H) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, G.W, G.H);
    ctx.fillStyle = '#1b1d1e';
    ctx.fillRect(lx - 26, ly - 10, 52, 12);
    ctx.fillStyle = `rgba(255,226,170,${flick.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(lx, ly + 12, 16, 10, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#2a2d2e';
    ctx.lineWidth = 2;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(lx + k * 7, ly);
      ctx.quadraticCurveTo(lx + k * 9, ly + 24, lx + k * 3, ly + 24);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(lx, ly + 12, 19, 13, 0, 0, TAU);
    ctx.stroke();
  }
  // (3.3.0) the light in the sub by depth, on the walls and floor (the tanks and chambers are drawn over it, so
  // they always read): near the surface daylight through the hull's ports, a cool blue-green wash and moving
  // ripples; through the twilight it fades to deep blue; below, only the lamp, the corners going black
  drawDepthLight(ctx, G, g) {
    const d = Math.max(0, g.sub.y),
      day = Math.pow(clamp(1 - d / 450, 0, 1), 1.4),
      dark = clamp((d - 30) / 900, 0, 1);
    const sea = seaAt(d);
    ctx.save();
    if (day > 0.01) {
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(${sea.map((v) => Math.round(v * 0.55)).join(',')},${(0.5 * day).toFixed(3)})`;
      ctx.fillRect(0, 0, G.W, G.H);
      // ripples of sunlight, wandering over the plates
      ctx.globalAlpha = 0.09 * day;
      ctx.fillStyle = 'rgb(200,240,235)';
      for (let k = 0; k < 7; k++) {
        const y0 = G.H * (0.08 + k * 0.12),
          t = this.t * (0.35 + k * 0.04) + k * 1.7;
        ctx.beginPath();
        ctx.moveTo(0, y0);
        for (let x = 0; x <= G.W; x += 40) ctx.lineTo(x, y0 + Math.sin(x * 0.006 + t) * 22 + Math.sin(x * 0.017 - t * 1.3) * 8);
        for (let x = G.W; x >= 0; x -= 40) ctx.lineTo(x, y0 + 10 + Math.sin(x * 0.006 + t + 0.4) * 22 + Math.sin(x * 0.017 - t * 1.3 + 0.5) * 8);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // the dark: everything but the lamp's pool, deeper and bluer as she goes down
    if (dark > 0.01) {
      ctx.globalCompositeOperation = 'source-over';
      const lx = G.W * 0.45,
        dg = ctx.createRadialGradient(lx, 30, G.H * 0.08, lx, G.H * 0.3, Math.max(G.W, G.H) * 0.8);
      dg.addColorStop(0, `rgba(2,6,14,${(0.15 * dark).toFixed(3)})`);
      dg.addColorStop(0.45, `rgba(2,6,14,${(0.45 * dark).toFixed(3)})`);
      dg.addColorStop(1, `rgba(1,3,8,${(0.8 * dark).toFixed(3)})`);
      ctx.fillStyle = dg;
      ctx.fillRect(0, 0, G.W, G.H);
    }
    ctx.restore();
  }
  // (3.3.0) when the alarm is on: the beacon's red light sweeping round the room
  drawAlarmLight(ctx, G, g) {
    const A = g.alarm;
    if (!A) return;
    const face = Math.max(0, Math.cos(A.rot)),
      bx = G.W - 272,
      sweep = Math.sin(A.rot);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(140,24,10,${(0.035 + 0.08 * face).toFixed(3)})`;
    ctx.fillRect(0, 0, G.W, G.H); // (4.0.0) toned down (7.3.0: the fill had slipped into this comment)
    // the beam across the wall
    const x = bx + sweep * G.W * 0.7,
      rg = ctx.createRadialGradient(x, G.H * 0.35, 10, x, G.H * 0.35, G.H * 0.6);
    rg.addColorStop(0, `rgba(240,70,40,${(0.15 * (0.4 + 0.6 * face)).toFixed(3)})`);
    rg.addColorStop(1, 'rgba(255,40,20,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, G.W, G.H);
    ctx.restore();
  }
  drawHatch(ctx, h, side) {
    // a round watertight door in the bulkhead, dogged shut, with its handwheel; (3.5.0) the wheel eases round a
    // little under the pointer and spins when it is opened, and where it goes is stencilled round its rim
    const to = side ? this.hatchTo(side) : null,
      hov = side ? (this.hoverK || {})[side] || 0 : 0;
    const T = this.trans,
      spinning = T && !T.switched && side && T.dir > 0 === (side === 'R');
    const wa = hov * 0.35 + (spinning ? ease(T.t / (TRANS / 2)) * Math.PI * 1.2 : 0);
    ctx.save();
    ctx.translate(h.x, h.y);
    if (HATCH.door.complete && HATCH.door.naturalWidth && HATCH.wheel.complete && HATCH.wheel.naturalWidth) {
      // (9.6.1, owner: "make things... more realistic... more look 3D... remove the gradients") the door and its wheel are
      // solids rendered once (tools/bake_hatch.py): the frame and bolts, the door on its lip, hinges and dogs; the wheel
      // apart, turning as before. The door's radius in the picture is 0.92 of its half-width 1.25, set to the old h.r
      const k = Math.min((h.r + 10) / 1.21, (Math.min(h.x, window.innerWidth - h.x) - 8) / 1.25),
        D = 2.5 * k,
        Wd =
          1.2 *
          k; /* its frame's edge where the old disc's ring was (h.r + 10), so the room's name round it stays clear; (9.6.1) never past the screen's edge on a narrow phone */
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 0.12 * k;
      ctx.shadowOffsetY = 0.05 * k;
      ctx.drawImage(HATCH.door, -D / 2, -D / 2, D, D);
      ctx.shadowColor = 'transparent';
      ctx.save();
      ctx.rotate(wa);
      ctx.drawImage(HATCH.wheel, -Wd / 2, -Wd / 2, Wd, Wd);
      ctx.restore();
      ctx.restore();
    } else {
      ctx.fillStyle = '#1d2122';
      ctx.beginPath();
      ctx.arc(0, 0, h.r + 10, 0, TAU);
      ctx.fill();
      const dg = ctx.createRadialGradient(-h.r * 0.3, -h.r * 0.3, 4, 0, 0, h.r);
      dg.addColorStop(0, '#5d6668');
      dg.addColorStop(1, '#2c3233');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(0, 0, h.r, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#7c8587';
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * TAU;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * (h.r + 4), Math.sin(a) * (h.r + 4), 2.5, 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = '#8a9294';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, h.r * 0.42, 0, TAU);
      ctx.stroke();
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * TAU + wa;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * h.r * 0.42, Math.sin(a) * h.r * 0.42);
        ctx.stroke();
      }
      ctx.fillStyle = '#8a9294';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    if (to) hatchRim(ctx, h, ROOM_SIGN[to], side === 'R' ? 1 : -1, hov);
  }

  // ---------------- the chamber room ----------------
  drawChamberRoom(ctx, G, g, dt) {
    const rating = chamberRating(g),
      cmax = chamberMax(g),
      ps = pressSlots(g),
      outside = Math.max(0, g.sub.y);
    const by = new Map();
    for (const s of g.subTank)
      if (s.pressed) {
        const L = by.get(s.chamber) || [];
        L.push(s);
        by.set(s.chamber, L);
      } // (4.12.6) a chamber may hold two tiny ones
    // the pipe run along the bulkhead, dropping to each chamber's head
    const py = G.chambers[0].y - 70; // (3.2.1) the pipe run higher up the wall: they hang from longer drops
    ctx.fillStyle = '#4b5355';
    ctx.fillRect(0, py - 6, G.W * 0.82, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(0, py - 5, G.W * 0.82, 3);
    G.chambers.forEach((c, n) => {
      if (n >= ps) return;
      const tx = c.x + PIPE_X * c.k;
      ctx.fillStyle = '#4b5355';
      ctx.fillRect(tx - 3, py, 6, c.y + 14 * c.k - py);
      ctx.fillStyle = '#606a6c';
      ctx.fillRect(tx - 7, py - 8, 14, 16);
    });
    // the porthole: the sea outside, darker the deeper
    const P = G.port,
      d = outside;
    if (P) {
      ctx.save();
      ctx.translate(P.x, P.y);
      // (9.20.0) the porthole's rim in the room's warm-grey steel (it was the retired olive): a heavy ring, lit along its
      // upper left and shaded at its lower right, a dark seat for the glass, ten hex bolts each lit on its top
      ctx.fillStyle = '#1c1b19';
      ctx.beginPath();
      ctx.arc(1.5, 2.5, P.r + 13, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#5b5751';
      ctx.beginPath();
      ctx.arc(0, 0, P.r + 12, 0, TAU);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(226,216,196,0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, P.r + 10.5, Math.PI * 0.95, Math.PI * 1.7);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, P.r + 10.5, Math.PI * -0.05, Math.PI * 0.7);
      ctx.stroke();
      ctx.fillStyle = '#26241f';
      ctx.beginPath();
      ctx.arc(0, 0, P.r + 4, 0, TAU);
      ctx.fill();
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * TAU + 0.31,
          bx = Math.cos(a) * (P.r + 8),
          by = Math.sin(a) * (P.r + 8);
        ctx.fillStyle = '#2a2825';
        hexAt(ctx, bx + 0.5, by + 0.8, 3);
        ctx.fillStyle = '#8a857c';
        hexAt(ctx, bx, by, 2.6);
        ctx.fillStyle = 'rgba(232,224,206,0.45)';
        ctx.beginPath();
        ctx.arc(bx - 0.8, by - 0.9, 0.9, 0, TAU);
        ctx.fill();
      }
      {
        let sd2 = 11;
        const r2 = () => (sd2 = (sd2 * 16807) % 2147483647) / 2147483647;
        for (let k = 0; k < 6; k++) {
          const a = Math.PI * (0.15 + r2() * 0.7),
            rr = P.r + 6 + r2() * 5;
          ctx.fillStyle = 'rgba(110,58,30,0.35)';
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * rr, Math.sin(a) * rr, 2 + r2() * 2.5, 1.2 + r2(), a, 0, TAU);
          ctx.fill();
        }
      } // rust where water sits on its lower half
      ctx.beginPath();
      ctx.arc(0, 0, P.r, 0, TAU);
      ctx.clip();
      // (3.2.1) the sea outside by depth: sunlit blue-green, the twilight's deep blue, black by 1,000 m
      const dk = clamp(d / 1000, 0, 1),
        top = seaAt(d),
        bot = seaAt(d + 120).map((v) => v * 0.55);
      const wg = ctx.createLinearGradient(0, -P.r, 0, P.r);
      wg.addColorStop(0, `rgb(${top.map(Math.round).join(',')})`);
      wg.addColorStop(1, `rgb(${bot.map(Math.round).join(',')})`);
      ctx.fillStyle = wg;
      ctx.fillRect(-P.r, -P.r, P.r * 2, P.r * 2);
      for (let k = 0; k < 26; k++) {
        const q = (this.t * 0.04 + k * 0.618) % 1,
          sx = Math.sin(k * 12.9) * P.r,
          sy = -P.r + q * P.r * 2;
        ctx.fillStyle = `rgba(220,230,235,${(0.5 - dk * 0.2).toFixed(3)})`;
        ctx.fillRect(sx + Math.sin(this.t + k) * 3, sy, 1.5, 1.5);
      }
      if (d > 250)
        for (let k = 0; k < 4; k++) {
          const tw = Math.pow(Math.max(0, Math.sin(this.t * 0.6 + k * 2.3)), 10);
          if (tw > 0.05) {
            ctx.fillStyle = `rgba(110,230,215,${(0.8 * tw).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(Math.sin(k * 5.1) * P.r * 0.6, Math.cos(k * 3.7) * P.r * 0.6, 2, 0, TAU);
            ctx.fill();
          }
        }
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.ellipse(-P.r * 0.35, -P.r * 0.4, P.r * 0.35, P.r * 0.15, -0.6, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    // the chambers, and empty brackets where more will go
    G.chambers.forEach((c, n) => {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.k, c.k);
      if (n >= ps) {
        this.drawBracket(ctx);
        this.drawPriceTag(ctx, n, ps);
      } else this.drawChamber(ctx, g, by.get(n), rating, cmax, outside, dt, n);
      ctx.restore();
    });
    this.drawHatch(ctx, G.hatchR, 'R');
  }
  // (4.13.0) an empty bracket's price: a brass tag hung between its straps. The next one to buy is lit and
  // takes a click; the ones after it are dim (they say which to buy first)
  drawPriceTag(ctx, n, ps) {
    const price = (UPGRADES.pressTanks.costs || [])[n - 1];
    if (price == null) return;
    const next = n === ps,
      hot = this.hot && this.hot.kind === 'buyChamber' && this.hot.n === n;
    // (9.6.1) the supplier's own card tag on a string, as the large tank's work order (fittings.js paperTag): it was a
    // plain cream rounded box, an app's button standing in for a thing
    const w = 172,
      h = 118,
      y = 132;
    ctx.save();
    ctx.globalAlpha = next ? 1 : 0.42;
    if (hot) {
      ctx.translate(CW / 2, y + h / 2);
      ctx.scale(1.03, 1.03);
      ctx.translate(-CW / 2, -y - h / 2);
    }
    paperTag(ctx, CW / 2, y, w, h, {
      t: this.t,
      seed: 11 + n,
      from: { x: CW / 2, y: 112 },
      title: `CHAMBER ${n + 1}`,
      form: 'BAYSIDE MARINE SUPPLY',
      big: money(price, false).replace('$', '')
    }); /* (10.10.0) money is coins: the tag carries the figure */
    ctx.restore();
  }
  drawBracket(ctx) {
    // straps and bolt holes on the bulkhead, waiting for a chamber
    ctx.strokeStyle = 'rgba(150,160,162,0.35)';
    ctx.lineWidth = 6;
    for (const y of [110, CH - 50]) {
      ctx.beginPath();
      ctx.ellipse(CW / 2, y, 40 + EX / 2, 40, 0, Math.PI * 0.15, Math.PI * 0.85, true);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    for (const [x, y] of [
      [30, 110],
      [CW - 30, 110],
      [30, CH - 50],
      [CW - 30, CH - 50]
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, TAU);
      ctx.fill();
    }
  }
  drawChamber(ctx, g, list, rating, cmax, outside, dt, idx) {
    const all = Array.isArray(list) ? list : list ? [list] : [],
      s = all[0];
    const t = this.t,
      cx = CW / 2,
      X0 = 38,
      X1 = 112 + EX,
      TOP = 92,
      BOT = CH - 18;
    // wall straps behind it
    ctx.fillStyle = '#2a2f30';
    for (const y of [120, CH - 60]) ctx.fillRect(28, y - 5, 94 + EX, 10);
    ctx.fillStyle = '#16181a';
    ctx.beginPath();
    ctx.moveTo(40, 92);
    ctx.lineTo(6, 86);
    ctx.quadraticCurveTo(2, 90, 6, 95);
    ctx.lineTo(40, 99);
    ctx.fill();
    const body = new Path2D();
    body.moveTo(X0, TOP);
    body.lineTo(X1, TOP);
    body.lineTo(X1, BOT - 12);
    body.quadraticCurveTo(X1, BOT, X1 - 12, BOT);
    body.lineTo(X0 + 12, BOT);
    body.quadraticCurveTo(X0, BOT, X0, BOT - 12);
    body.closePath();
    const CB = CHAMBER_IMG[0],
      CF = CHAMBER_IMG[1],
      cbaked = CB.complete && CB.naturalWidth > 0 && CF.complete && CF.naturalWidth > 0;
    {
      // (9.20.0) a cable from the chamber's bottom plate into the wall through a grommet: a heater's, its maker's papers
      // say; the line on the far side of the bulkhead is on no drawing of the boat
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#121314';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(60, 404);
      ctx.bezierCurveTo(52, 428, 26, 424, 16, 408);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(200,196,186,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(59, 403);
      ctx.bezierCurveTo(51, 426, 26, 422, 16, 407);
      ctx.stroke();
      ctx.fillStyle = '#0b0b0b';
      ctx.beginPath();
      ctx.ellipse(15, 407, 5, 5, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#5b5751';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    }
    if (cbaked) ctx.drawImage(CB, 0, 0, CW, CH); // (9.20.0) the tube's far wall and far rods (tools/bake_chamber.py)
    const wg = ctx.createLinearGradient(X0, 0, X1, 0);
    wg.addColorStop(0, 'rgba(12,34,40,0.95)');
    wg.addColorStop(0.35, 'rgba(38,80,86,0.8)');
    wg.addColorStop(0.6, 'rgba(46,92,96,0.76)');
    wg.addColorStop(1, 'rgba(10,28,34,0.95)'); /* (5.10.10) the sea's own deep green-blue, not a violet */
    ctx.fillStyle = wg;
    ctx.fill(body);
    ctx.save();
    ctx.clip(body);
    ctx.fillStyle = 'rgba(40,40,48,0.8)';
    ctx.beginPath();
    ctx.arc(cx, BOT - 76, 9, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(190,40,40,0.75)';
    ctx.beginPath();
    ctx.arc(cx - 3, BOT - 79, 6, Math.PI * 0.8, Math.PI * 1.8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,150,170,0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let k = 0; k <= 12; k++) ctx.lineTo(cx - 12 + k * 2, BOT - 54 + (k % 2 ? -4 : 4));
    ctx.stroke();
    const home = s ? homeOf(s) : 0,
      pumping = s && (s.press || 0) < Math.min(home, cmax) - 1;
    all.forEach((f, j) => {
      // (4.12.6) two sharing: one in the upper half, one in the lower
      if (this.drag && this.drag.s === f) return;
      // (a chamber holds up to 1.2 m)
      const L = Math.max(26, 128 * Math.pow(Math.min(f.len || 0.1, 1.2) / 1.2, 0.6)) * Math.min(1, this.chamberFish || 1);
      const y0 = TOP + 26,
        y1 = BOT - 10,
        hh = (y1 - y0) / all.length;
      const a = this.swim(g, f, false, inside(SPECIES_BY_ID[f.id], L, X0 + 4, X1 - 4, y0 + hh * j, y0 + hh * (j + 1)), L, dt, 0.6);
      this.drawFish(ctx, g, f, a, L, false);
    });
    const n = pumping ? 14 : 3;
    for (let k = 0; k < n; k++) {
      const q = (t * (pumping ? 0.6 : 0.15) + k / n + idx * 0.37) % 1,
        bx = cx + Math.sin(k * 7.1 + idx) * (22 + EX * 0.35) + Math.sin(q * 9 + k) * 3;
      ctx.strokeStyle = `rgba(210,230,255,${(0.5 * (1 - q)).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(bx, BOT - 8 - q * (BOT - TOP - 10), 1.5 + (k % 3), 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
    if (cbaked) ctx.drawImage(CF, 0, 0, CW, CH); /* (9.20.0) the near rods, the acrylic, the bolted plates, the valve */
    else {
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(X0 + 7, TOP + 4, 6, BOT - TOP - 18);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(X0 + 16, TOP + 4, 3, BOT - TOP - 18);
      ctx.strokeStyle = 'rgba(10,10,40,0.35)';
      ctx.lineWidth = 1;
      for (const x of [X0 + 24, X0 + 46, cx + 30, X1 - 8]) {
        ctx.beginPath();
        ctx.moveTo(x, TOP + 2);
        ctx.lineTo(x, BOT - 6);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(160,170,255,0.4)';
      ctx.stroke(body);
      for (const y of [TOP + 14, BOT - 34]) {
        const cg = ctx.createLinearGradient(0, y - 3, 0, y + 3);
        cg.addColorStop(0, '#f2f2f2');
        cg.addColorStop(0.5, '#9a9a9a');
        cg.addColorStop(1, '#d8d8d8');
        ctx.fillStyle = cg;
        ctx.fillRect(X0 - 2, y - 3, X1 - X0 + 4, 6);
        ctx.fillStyle = '#777';
        ctx.fillRect(X1 - 14, y - 4, 8, 8);
      }
      const hg = ctx.createLinearGradient(28, 0, 122 + EX, 0);
      hg.addColorStop(0, '#0b0b0c');
      hg.addColorStop(0.3, '#2c2d30');
      hg.addColorStop(0.55, '#1a1b1d');
      hg.addColorStop(1, '#070708');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.roundRect(28, 42, 94 + EX, 50, 6);
      ctx.fill();
      ctx.fillStyle = '#26272a';
      ctx.beginPath();
      ctx.ellipse(cx, 43, 47 + EX / 2, 8, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#121214';
      ctx.fillRect(32, 84, 86 + EX, 10);
    }
    // its number, stencilled on the head
    ctx.fillStyle = 'rgba(214,210,186,0.5)';
    ctx.font = '600 11px "Alegreya SC", "Arial Narrow", sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`CH-${idx + 1}`, X1 + 2, 68);
    if (!cbaked) {
      ctx.fillStyle = '#4a4741';
      ctx.beginPath();
      ctx.roundRect(2, 54, 30, 16, 4);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.fillRect(PIPE_X - 3, 24, 6, 16);
    } else {
      // (9.20.0) the relief valve at the plate's side: a short steel stub with its lever, in the plate's own metal
      ctx.fillStyle = '#3c3a36';
      ctx.fillRect(14, 58, 16, 9);
      ctx.fillStyle = '#6d6961';
      ctx.fillRect(14, 58, 16, 3);
      ctx.fillStyle = '#4f4b45';
      ctx.beginPath();
      ctx.roundRect(8, 55, 8, 15, 2);
      ctx.fill();
      ctx.strokeStyle = '#2a2826';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(12, 56);
      ctx.lineTo(4, 46);
      ctx.stroke();
      ctx.lineCap = 'butt';
    }
    // the gauge: 0-4,000 m; a green band for what the chamber can hold here (outside to outside +
    // rating); the needle turns amber when the animal needs more than that
    const gx = cx - 22,
      gy = 66,
      gr = 15,
      a0 = Math.PI * 0.75,
      a1 = Math.PI * 2.25,
      ang = (m) => a0 + (a1 - a0) * clamp(m / 4000, 0, 1);
    ctx.fillStyle = '#e9e4d6';
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#8a8a8a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(60,170,80,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(gx, gy, gr - 3, ang(outside), Math.max(ang(outside) + 0.05, ang(cmax)));
    ctx.stroke();
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    for (let k = 0; k <= 8; k++) {
      const q = a0 + ((a1 - a0) * k) / 8;
      ctx.beginPath();
      ctx.moveTo(gx + Math.cos(q) * (gr - 2), gy + Math.sin(q) * (gr - 2));
      ctx.lineTo(gx + Math.cos(q) * (gr - 5), gy + Math.sin(q) * (gr - 5));
      ctx.stroke();
    }
    const short = s && home > cmax + 1;
    const na = ang(s ? s.press || 0 : outside) + (pumping ? Math.sin(t * 30) * 0.02 : 0);
    ctx.strokeStyle = short ? '#e89a20' : '#a0201a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + Math.cos(na) * (gr - 4), gy + Math.sin(na) * (gr - 4));
    ctx.stroke();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(gx, gy, 2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#0a120c';
    ctx.fillRect(cx - 2, 58, 34, 16);
    ctx.fillStyle = short ? '#f0b040' : s ? '#9fe08a' : '#3d5a36';
    ctx.font = '9px "Alegreya SC", "Arial Narrow", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s ? `${Math.round(s.press || 0)}m` : '---', cx + 15, 66);
  }

  // ---------------- the tank room ----------------
  drawTankRoom(ctx, G, g, dt) {
    const T = G.tank;
    // the tank set into the bulkhead: a deep steel surround
    // (9.6.1) the baked steel frame (tools/bake_tankframe.py) round the glass; the old flat strips until it has loaded
    if (!tankFrame(ctx, T.x, T.y, T.w, T.h)) {
      ctx.fillStyle = '#16191a';
      ctx.fillRect(T.x - 18, T.y - 18, T.w + 36, T.h + 36);
      ctx.fillStyle = '#4b4945';
      ctx.fillRect(T.x - 12, T.y - 12, T.w + 24, T.h + 24);
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(T.x, T.y, T.w, T.h);
    ctx.clip();
    ctx.translate(T.x, T.y);
    this.drawOpenWater(ctx, g, T.w, T.h, dt);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(0, 0, T.w, 8);
    ctx.restore();
    this.drawHatch(ctx, G.hatchL, 'L');
    this.drawHatch(ctx, G.hatchR, 'R');
    this.drawPile(ctx, G, g);
    // (3.5.0) the tank's light: a toggle switch on a plate beside it
    if (!G.narrow)
      this.switchBox = toggleSwitch(ctx, T.x - 92, T.y + 24, ((g.profile && g.profile.subTankLight) || 'day') === 'day', {
        hover: (this.hoverK || {}).switch || 0,
        lamp: ((g.profile && g.profile.subTankLight) || 'day') === 'day' ? '#e3d4b0' : '#7f9fc4'
      }); /* (9.6.1) a pale bone pilot light by day (it was yellow) */
  }
  // (3.0.36) the open tank's water and what swims in it, at 0,0, w by h: here and on the inventory's Catch page
  drawOpenWater(ctx, g, w, h, dt, hits) {
    const t = this.t,
      top = 6,
      bot = h - 4;
    const L0 = TANK_LIGHTS[(g.profile && g.profile.subTankLight) || 'day'] || TANK_LIGHTS.day; // (3.0.25) the tank's light, set like the aquarium's
    this.dimLight = !!L0.glow; // (7.15.0) the new renderer lights the animals by the tank's switch
    const wg = ctx.createLinearGradient(0, top, 0, bot);
    wg.addColorStop(0, L0.water[0]);
    wg.addColorStop(1, L0.water[1]);
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, w, h);
    tankWater(ctx, w, h, top, bot, t, L0.glow ? 0.35 : 1, { lamp: true });
    ctx.strokeStyle = '#26332a';
    ctx.lineWidth = 3.4;
    /* (9.20.0) the weed dull in the murk (it was a bright green line) */ ctx.lineCap = 'round';
    for (const fx of [0.05, 0.09, 0.91, 0.95]) {
      const x = w * fx;
      ctx.beginPath();
      ctx.moveTo(x, bot - 8);
      ctx.quadraticCurveTo(x + Math.sin(t * 0.8 + fx * 9) * 10, bot - h * 0.35, x + Math.sin(t * 0.6 + fx * 7) * 14, bot - h * 0.6);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
    for (let k = 0; k < 16; k++) {
      const q = (t * 0.35 + k / 16) % 1;
      ctx.strokeStyle = `rgba(220,240,255,${(0.6 * (1 - q)).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(w - 40 + Math.sin(q * 12 + k) * 4, bot - 12 - q * (bot - top - 16), 1.5 + (k % 3), 0, TAU);
      ctx.stroke();
    }
    const maxL = clamp(Math.min(h * 0.9, w * 0.42), 40, 260); // (3.0.43) a 2.4 m giant nearly fills the tank's height; the rest by their real size
    for (const s of g.subTank) {
      if (s.pressed || s.pile || (this.drag && this.drag.s === s)) continue;
      const L = tankLen(s.len, maxL);
      const a = this.swim(g, s, false, { x0: 10, x1: w - 10, y0: top + 14, y1: bot - 18 }, L, dt);
      this.drawFish(ctx, g, s, a, L, false);
      if (hits) hits.push({ s, x: a.x, y: a.y, r: Math.max(16, L * 0.6) });
    }
    {
      const mk = ctx.createLinearGradient(0, top, 0, bot);
      mk.addColorStop(0, 'rgba(30,40,34,0.04)');
      mk.addColorStop(1, 'rgba(14,18,16,0.22)');
      ctx.fillStyle = mk;
      ctx.fillRect(0, 0, w, h);
    } /* (9.20.0) the murk over the animals too, so the far ones sit in it */
    if (L0.tint) {
      ctx.fillStyle = L0.tint;
      ctx.fillRect(0, 0, w, h);
    }
    // (3.0.26) in the dim, a deep animal's own light shows: a soft glow on each one that has it
    if (L0.glow)
      for (const s of g.subTank) {
        const sp = SPECIES_BY_ID[s.id],
          a = this.anim && this.anim.get(s);
        if (!sp || !sp.v.glow || s.pressed || s.pile || s.cond <= 0.05 || !a || a.x === undefined) continue;
        const r = 18 + Math.min(34, (s.len || 0.1) * 90),
          k = 0.75 + 0.25 * Math.sin(t * 1.6 + (s.len || 0) * 40);
        const gl = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, r);
        gl.addColorStop(0, sp.v.glow + 'cc');
        gl.addColorStop(0.35, sp.v.glow + '55');
        gl.addColorStop(1, sp.v.glow + '00');
        ctx.globalAlpha = k;
        ctx.fillStyle = gl;
        ctx.fillRect(a.x - r, a.y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.7 * k;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 1.6, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
  }
  // (3.0.36) for the inventory's Catch page: the same open tank, and the same chambers in a row (a padlocked
  // bracket where one is not fitted yet). Returns where each animal is, for a tap.
  drawMiniTank(ctx, g, w, h, dt) {
    this.t += dt;
    const hits = [];
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    this.drawOpenWater(ctx, g, w, h, dt, hits);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(0, 0, w, 8);
    ctx.restore();
    return hits;
  }
  drawMiniChambers(ctx, g, w, h, dt, shown) {
    const rating = chamberRating(g),
      cmax = chamberMax(g),
      ps = pressSlots(g),
      outside = Math.max(0, g.sub.y),
      hits = [];
    const by = new Map(g.subTank.filter((s) => s.pressed).map((s) => [s.chamber, s]));
    const slot = w / shown,
      k = Math.min(slot / (CW - 12), h / (CH - 34));
    for (let n = 0; n < shown; n++) {
      const x = slot * n + (slot - CW * k) / 2;
      ctx.save();
      ctx.translate(x, -20 * k);
      ctx.scale(k, k);
      if (n >= ps) {
        this.drawBracket(ctx);
        // a stamped padlock: not fitted yet
        ctx.fillStyle = 'rgba(200,196,176,0.32)';
        ctx.strokeStyle = 'rgba(200,196,176,0.32)';
        ctx.lineWidth = 7;
        const ly = CH * 0.56;
        ctx.beginPath();
        ctx.arc(CW / 2, ly, 17, Math.PI, 0);
        ctx.stroke();
        ctx.fillRect(CW / 2 - 27, ly, 54, 42);
        ctx.fillStyle = 'rgba(20,22,20,0.6)';
        ctx.beginPath();
        ctx.arc(CW / 2, ly + 16, 6, 0, TAU);
        ctx.fill();
        ctx.fillRect(CW / 2 - 3, ly + 18, 6, 14);
      } else {
        const s = by.get(n);
        this.chamberFish = 1.25;
        this.drawChamber(ctx, g, s, rating, cmax, outside, dt, n);
        this.chamberFish = 1;
        // (3.6.1) in trouble: a red ! on the chamber's head, not a red glow
        if (s && s.cond > 0.05 && (s.cond < 0.3 || gapOf(g, s, false) > SAFE_GAP)) warnMark(ctx, CW - 30, 112, 22, this.t);
        if (s) hits.push({ s, x: x + (CW / 2) * k, y: (CH * 0.6 - 20) * k, r: Math.max(60 * k, 22), n });
      }
      ctx.restore();
    }
    return hits;
  }
  // the net's haul: a wet heap of netting on the deck plates, the animals in it twitching
  drawPile(ctx, G, g) {
    const P = G.pile,
      pile = g.subTank.filter((s) => s.pile);
    this.pileFish = [];
    if (!pile.length) return;
    const t = this.t,
      n = pile.length;
    ctx.save();
    // a puddle, then the slack net
    ctx.fillStyle = 'rgba(40,70,80,0.35)';
    ctx.beginPath();
    ctx.ellipse(P.x + P.w / 2, P.y + 4, P.w * 0.62, 14, 0, 0, TAU);
    ctx.fill();
    const hp = new Path2D();
    hp.moveTo(P.x, P.y);
    for (let k = 0; k <= 8; k++) {
      const x = P.x + (P.w * k) / 8;
      hp.lineTo(x, P.y - 22 - Math.sin(k * 1.7) * 10 - Math.min(n, 6) * 6 * Math.sin((Math.PI * k) / 8));
    }
    hp.lineTo(P.x + P.w, P.y);
    hp.closePath();
    ctx.fillStyle = 'rgba(30,40,34,0.55)';
    ctx.fill(hp);
    pile.forEach((s, i) => {
      if (this.drag && this.drag.s === s) return;
      const sp = SPECIES_BY_ID[s.id],
        L = clamp(tankLen(s.len, 120), 30, P.w * 0.55),
        dead = s.cond <= 0.05;
      const x = P.x + P.w * (0.15 + ((i * 0.37) % 0.7)),
        y = P.y - 10 - (i % 3) * 14 - Math.floor(i / 3) * 6;
      this.pileFish.push({ s, x, y, L });
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((i % 2 ? -0.18 : 0.22) + (dead ? 0 : Math.sin(t * 6 + i * 3) * 0.06 * (Math.sin(t * 0.7 + i) > 0.6 ? 1 : 0)));
      ctx.scale(i % 2 ? -1 : 1, dead ? -1 : 1);
      A3D.drawAs(ctx, sp, L, 0, 0, 0);
      if (dead) xEyes(ctx, L, sp);
      ctx.restore();
    });
    // the mesh over the top of it all
    ctx.save();
    ctx.clip(hp);
    ctx.strokeStyle = 'rgba(150,170,150,0.45)';
    ctx.lineWidth = 1;
    for (let x = P.x - 60; x < P.x + P.w + 60; x += 9) {
      ctx.beginPath();
      ctx.moveTo(x, P.y - 90);
      ctx.lineTo(x + 60, P.y);
      ctx.moveTo(x + 60, P.y - 90);
      ctx.lineTo(x, P.y);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }
  // (3.2.0) the large tank's own room: the tank on its cradle across the middle of the wall, fed from the
  // pipe run, the hatch back to the tank room; an empty cradle, padlocked, until one is fitted
  drawBigRoom(ctx, G, g, dt) {
    const B = G.big,
      fitted = hasBigTank(g),
      cap = B.h * 0.5;
    // the pipe run, dropping to the tank's head
    const py = B.y - B.h * 0.55,
      px = B.x + cap * 0.55;
    ctx.fillStyle = '#4b5355';
    ctx.fillRect(0, py - 6, G.W * 0.82, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(0, py - 5, G.W * 0.82, 3);
    if (fitted) {
      ctx.fillStyle = '#4b5355';
      ctx.fillRect(px - 3, py, 6, B.y - B.h * 0.12 - py);
      ctx.fillStyle = '#606a6c';
      ctx.fillRect(px - 7, py - 8, 14, 16);
    }
    this.drawCradle(ctx, G, B);
    if (fitted) this.bigFish = this.drawBigChamber(ctx, g, B, dt);
    else {
      this.bigFish = [];
      // (3.6.0) the bay kept clear for it: the bulkhead cleaner there, the feed capped off with a blank, a hose
      // hung up ready, its footprint taped out on the deck, and the order for it hanging from the capped feed
      const capW = Math.min(B.h * 0.5, B.w * 0.14);
      cleanPatch(ctx, B.x - 14, B.y - B.h * 0.2, B.w + 28, B.h * 1.4);
      const fl = cappedFlange(ctx, B.x + capW * 0.55, py, B.y - B.h * 0.05);
      hoseCoil(ctx, B.x + B.w * 0.88, B.y + B.h * 0.18, Math.min(40, B.h * 0.18));
      hazardTape(ctx, B.x - 10, B.x + B.w + 10, G.floor + 3);
      paperTag(ctx, fl.x + 150, fl.y + 26, 250, 196, {
        t: this.t,
        seed: 3,
        from: { x: fl.x + 10, y: fl.y - 2 },
        stamp: 'NOT FITTED',
        fields: [
          ['ITEM', 'LARGE PRESSURE TANK'],
          ['HOLDS', '3, OR 1 OVER 1.2 M'],
          ['PRICE', money(SUB_ADDONS.bigTank.price, false).replace('$', '') + ' COINS'],
          ['TO FIT', 'TAP THE BAY']
        ]
      }); // (4.13.0) bought here
    }
    this.drawHatch(ctx, G.hatchL, 'L');
  }
  // two steel saddles bolted to the deck, and the straps over the top that hold the tank down
  drawCradle(ctx, G, B) {
    for (const fx of [0.26, 0.8]) {
      const x = B.x + B.w * fx,
        top = B.y + B.h * 0.55,
        w = B.h * 0.5;
      const sg = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      sg.addColorStop(0, '#2a2f30');
      sg.addColorStop(0.5, '#454c4e');
      sg.addColorStop(1, '#1f2324');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.62, G.floor);
      ctx.lineTo(x - w / 2, top);
      ctx.quadraticCurveTo(x, top + B.h * 0.32, x + w / 2, top);
      ctx.lineTo(x + w * 0.62, G.floor);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#7c8587';
      for (const k of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(x + k * w * 0.45, G.floor - 8, 3, 0, TAU);
        ctx.fill();
      }
    }
  }
  // the large pressure tank: the same clear blue cylinder as a chamber, laid on its side and drawn out long,
  // its black head at the left with the gauge and the readout. Returns where each animal is.
  drawBigChamber(ctx, g, B, dt, mini = false) {
    const t = this.t,
      cap = Math.min(B.h * 0.5, B.w * 0.14),
      X0 = B.x + cap - 4,
      X1 = B.x + B.w,
      TOP = B.y,
      BOT = B.y + B.h,
      r = Math.min(16, B.h * 0.12);
    const inn = bigIn(g),
      fish = [],
      cmax = chamberMax(g),
      outside = Math.max(0, g.sub.y);
    // the acrylic body
    const body = new Path2D();
    body.moveTo(X0, TOP);
    body.lineTo(X1 - r, TOP);
    body.quadraticCurveTo(X1, TOP, X1, TOP + r);
    body.lineTo(X1, BOT - r);
    body.quadraticCurveTo(X1, BOT, X1 - r, BOT);
    body.lineTo(X0, BOT);
    body.closePath();
    const wg = ctx.createLinearGradient(0, TOP, 0, BOT);
    wg.addColorStop(0, 'rgba(12,34,40,0.95)');
    wg.addColorStop(0.35, 'rgba(38,80,86,0.8)');
    wg.addColorStop(0.6, 'rgba(46,92,96,0.76)');
    wg.addColorStop(1, 'rgba(10,28,34,0.95)'); /* (5.10.10) the sea's own deep green-blue, not a violet */
    ctx.fillStyle = wg;
    ctx.fill(body);
    ctx.save();
    ctx.clip(body);
    const pumping = inn.some((s) => (s.press || 0) < Math.min(homeOf(s), cmax) - 1);
    for (const s of inn) {
      if (this.drag && this.drag.s === s) continue;
      // (3.2.0) the whole animal stays inside the window: no taller than it, by its real drawn height
      const sp = SPECIES_BY_ID[s.id],
        hh = halfH(sp);
      const L = Math.min(clamp(tankLen(s.len, B.h * 1.9), 24, (X1 - X0) * (inn.length > 1 ? 0.42 : 0.62)), (BOT - TOP - 10) / (2 * hh));
      const a = this.swim(g, s, false, inside(sp, L, X0 + 6, X1 - 6, TOP + 5, BOT - 5), L, dt, 0.6);
      this.drawFish(ctx, g, s, a, L, false);
      fish.push({ s, x: a.x, y: a.y, L });
    }
    const n = pumping ? 18 : 5;
    for (let k = 0; k < n; k++) {
      const q = (t * (pumping ? 0.5 : 0.12) + k / n) % 1,
        bx = X0 + 20 + ((Math.sin(k * 7.1) + 1) / 2) * (X1 - X0 - 40) + Math.sin(q * 9 + k) * 3;
      ctx.strokeStyle = `rgba(210,230,255,${(0.5 * (1 - q)).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(bx, BOT - 6 - q * (BOT - TOP - 10), 1.5 + (k % 3), 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
    // sheen along the top, faint seams, the outline
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(X0 + 4, TOP + B.h * 0.07, X1 - X0 - 18, Math.max(2, B.h * 0.035));
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(X0 + 4, TOP + B.h * 0.15, X1 - X0 - 18, Math.max(1, B.h * 0.016));
    ctx.strokeStyle = 'rgba(160,170,255,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke(body);
    // steel bands with their latches
    for (const fx of [0.18, 0.78]) {
      const x = X0 + (X1 - X0) * fx,
        bw = Math.max(4, B.h * 0.045);
      const cg = ctx.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0);
      cg.addColorStop(0, '#f2f2f2');
      cg.addColorStop(0.5, '#9a9a9a');
      cg.addColorStop(1, '#d8d8d8');
      ctx.fillStyle = cg;
      ctx.fillRect(x - bw / 2, TOP - 2, bw, B.h + 4);
      ctx.fillStyle = '#777';
      ctx.fillRect(x - bw * 0.7, BOT - B.h * 0.2, bw * 1.4, bw * 1.6);
    }
    // the head: black, its end face toward us as an ellipse
    const HT = TOP - B.h * 0.1,
      HB = BOT + B.h * 0.1;
    const hg = ctx.createLinearGradient(0, HT, 0, HB);
    hg.addColorStop(0, '#0b0b0c');
    hg.addColorStop(0.3, '#2c2d30');
    hg.addColorStop(0.55, '#1a1b1d');
    hg.addColorStop(1, '#070708');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.roundRect(B.x, HT, cap, HB - HT, 6);
    ctx.fill();
    ctx.fillStyle = '#26272a';
    ctx.beginPath();
    ctx.ellipse(B.x + 1, (HT + HB) / 2, Math.max(4, cap * 0.09), (HB - HT) / 2, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#121214';
    ctx.fillRect(B.x + cap - 8, HT + 4, 10, HB - HT - 8);
    if (!mini) {
      ctx.fillStyle = '#111';
      ctx.fillRect(B.x + cap * 0.55 - 3, HT - 14, 6, 16);
      ctx.fillStyle = '#3a9ee0';
      ctx.fillRect(B.x + cap * 0.55 - 9, HT - 17, 18, 6);
    }
    // the gauge and the readout on the head (the first animal's pressure)
    const s0 = inn[0],
      gx = B.x + cap * 0.5,
      gy = HT + (HB - HT) * 0.34,
      gr = Math.min(cap * 0.3, (HB - HT) * 0.16);
    const a0 = Math.PI * 0.75,
      a1 = Math.PI * 2.25,
      ang = (m) => a0 + (a1 - a0) * clamp(m / 4000, 0, 1);
    ctx.fillStyle = '#e9e4d6';
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#8a8a8a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(60,170,80,0.85)';
    ctx.lineWidth = Math.max(2, gr * 0.2);
    ctx.beginPath();
    ctx.arc(gx, gy, gr * 0.8, ang(outside), Math.max(ang(outside) + 0.05, ang(cmax)));
    ctx.stroke();
    const short = s0 && homeOf(s0) > cmax + 1,
      na = ang(s0 ? s0.press || 0 : outside) + (pumping ? Math.sin(t * 30) * 0.02 : 0);
    ctx.strokeStyle = short ? '#e89a20' : '#a0201a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + Math.cos(na) * gr * 0.75, gy + Math.sin(na) * gr * 0.75);
    ctx.stroke();
    if (!mini) {
      const dw = cap * 0.7,
        dh = Math.max(15, (HB - HT) * 0.14),
        dy = HT + (HB - HT) * 0.58; /* (6.5.6) the pressure figure a size larger */
      ctx.fillStyle = '#0a120c';
      ctx.fillRect(gx - dw / 2, dy, dw, dh);
      ctx.fillStyle = short ? '#f0b040' : s0 ? '#9fe08a' : '#3d5a36';
      ctx.font = `600 ${Math.round(dh * 0.8)}px "Alegreya SC", "Arial Narrow", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s0 ? `${Math.round(s0.press || 0)}m` : '---', gx, dy + dh / 2 + 1);
      ctx.fillStyle = 'rgba(214,210,186,0.5)';
      ctx.font = `600 ${Math.round(Math.max(9, dh * 0.62))}px "Alegreya SC", "Arial Narrow", sans-serif`;
      ctx.fillText(`${inn.length}/${inn.some(tooBig) ? 1 : 3}`, gx, HB - (HB - HT) * 0.1);
    }
    return fish;
  }
  // (3.2.0) the large tank as a strip, for the inventory's Catch page. Returns where each animal is, for a tap.
  drawMiniBig(ctx, g, w, h, dt) {
    if (!hasBigTank(g)) return [];
    this.t += dt;
    return this.drawBigChamber(ctx, g, { x: 4, y: h * 0.06, w: w - 8, h: h * 0.88 }, dt, true); // (4.8.1) more of the height for the animal
  }

  // the catch bag, on its hook: its fish seen through the mesh, its tags on cords below
  drawBag(ctx, G, g) {
    const hk = G.hook;
    ctx.strokeStyle = '#8a9294';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(hk.x, hk.y - 20);
    ctx.lineTo(hk.x, hk.y);
    ctx.arc(hk.x - 8, hk.y, 8, 0, Math.PI);
    ctx.stroke();
    const n = g.bag.length,
      bw = 136,
      bh = G.bagH(n);
    // cords from the bag down to each tag
    ctx.strokeStyle = 'rgba(160,130,80,0.85)';
    ctx.lineWidth = 1.5;
    // (2.7.4: no tags, so no cords)
    ctx.save();
    ctx.translate(hk.x - 8, hk.y + 8);
    const bag = new Path2D();
    bag.moveTo(-8, 0);
    bag.lineTo(8, 0);
    bag.quadraticCurveTo(bw * 0.62, bh * 0.35, bw * 0.34, bh);
    bag.quadraticCurveTo(0, bh + 16, -bw * 0.34, bh);
    bag.quadraticCurveTo(-bw * 0.62, bh * 0.35, -8, 0);
    const bi = Math.min(4, n),
      BB = BAGIMG[bi * 2],
      BF = BAGIMG[bi * 2 + 1],
      baked = BB.complete && BB.naturalWidth > 0 && BF.complete && BF.naturalWidth > 0;
    // (9.20.0) the baked net bag (tools/bake_catchbag.py): its far side and dark inside behind the catch, its near mesh over it
    if (baked) ctx.drawImage(BB, -BAG_OX, -BAG_OY, BAG_CW, BAG_CH);
    else {
      ctx.fillStyle = 'rgba(14,30,20,0.85)';
      ctx.fill(bag);
    }
    // what is in it, seen through the mesh: crammed in, twitching (the weak barely, the dead not at all)
    ctx.save();
    ctx.clip(bag);
    this.bagFish = [];
    this.bagBox = { x0: hk.x - 8 - bw * 0.62, x1: hk.x - 8 + bw * 0.62, y0: hk.y + 8, y1: hk.y + 8 + bh + 16 };
    g.bag.forEach((s, i) => {
      const sp = SPECIES_BY_ID[s.id],
        L = clamp(tankLen(s.len, 100), 34, bw * 0.8),
        dead = s.cond <= 0.05;
      const y = bh * (0.35 + (i % 4) * 0.17) + 6,
        x = (i % 2 ? 1 : -1) * 6;
      this.bagFish.push({ i, x: hk.x - 8 + x, y: hk.y + 8 + y, L });
      if (this.drag && this.drag.s === s) return; // in hand
      ctx.save();
      ctx.translate(x, y);
      if (dead) {
        ctx.rotate(0.25);
        ctx.scale(i % 2 ? 1 : -1, -1);
        A3D.drawAs(ctx, sp, L, 0, 0, 0);
        xEyes(ctx, L, sp);
      } else {
        const vit = clamp(s.cond, 0, 1),
          tw = Math.sin(this.t * lerp(2, 9, vit) + i * 2) * lerp(0.02, 0.18, vit);
        ctx.rotate((i % 2 ? -0.3 : 0.3) + tw);
        ctx.scale(i % 2 ? -1 : 1, 1);
        A3D.drawAs(ctx, sp, L, this.t * lerp(0.2, 1.2, vit) + i, lerp(0.1, 0.6, vit), 0);
      }
      ctx.restore();
    });
    ctx.restore();
    // the mesh over them
    if (baked) ctx.drawImage(BF, -BAG_OX, -BAG_OY, BAG_CW, BAG_CH);
    else {
      ctx.strokeStyle = 'rgba(150,140,110,0.55)';
      ctx.lineWidth = 1;
      ctx.save();
      ctx.clip(bag);
      for (let k = -8; k <= 8; k++) {
        ctx.beginPath();
        ctx.moveTo(k * 6, 0);
        ctx.lineTo(k * 12, bh + 16);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-k * 6, 0);
        ctx.lineTo(k * 12 + 30, bh + 16);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(170,160,130,0.6)';
      ctx.lineWidth = 2;
      ctx.stroke(bag);
    }
    // (3.5.0) how full it is, on a brass tag
    brassTag(ctx, 13, 1, `${n}/${bagSlots(g)}`, Math.sin(this.t * 1.3) * 0.04); /* (9.7.0) swinging a little, never set at a slant */
    ctx.restore();
  }

  // (7.6.68, owner) where the first live animal in the open tank is on the screen (for the tutorial's glove): [x, y, w, h]
  fishPoint(g) {
    if (!g || this.room !== 'tank') return null;
    const G = this.geometry(),
      r = this.c.getBoundingClientRect();
    const k = r.width / (this.c.offsetWidth || r.width); /* the room is laid out at one size and scaled to the screen */
    for (const s of g.subTank || []) {
      if (s.pressed || s.pile) continue;
      const a = this.anim.get(s);
      if (!a) continue;
      return [r.left + (G.tank.x + a.x) * k, r.top + (G.tank.y + a.y) * k, 60 * k, 40 * k];
    }
    return null;
  }
  // ---------------- a fish, swimming as well as it can ----------------
  swim(g, s, inBag, box, L, dt, slow = 1) {
    let a = this.anim.get(s);
    if (!a) {
      a = {
        x: lerp(box.x0, box.x1, Math.random()),
        y: lerp(box.y0, box.y1, Math.random()),
        tx: 0,
        ty: 0,
        vx: 0,
        vy: 0,
        face: Math.random() < 0.5 ? -1 : 1,
        want: 1,
        phase: Math.random() * 6,
        retT: 0,
        flipT: 0,
        roll: 0
      };
      this.anim.set(s, a);
    }
    const x0 = box.x0 + L * 0.5,
      x1 = Math.max(x0, box.x1 - L * 0.5);
    if (s.cond <= 0.05) {
      // dead: belly up, drifting to the top, no movement of its own
      a.y = lerp(a.y, box.y0, dt * 0.35);
      a.x = clamp(a.x + Math.sin(this.t * 0.3 + a.phase) * dt * 1.5, x0, x1);
      a.vx = a.vy = 0;
      return a;
    }
    const vit = clamp((s.cond - 0.05) / 0.95, 0, 1),
      dying = gapOf(g, s, inBag) > SAFE_GAP;
    a.dying = dying;
    a.vit = vit;
    {
      const sp0 = SPECIES_BY_ID[s.id];
      if (sp0 && (livesOnBottom(sp0) || STAND[s.id])) {
        // (5.10.8) on the bottom: it rests on the sand and walks slowly along it (corals stay put)
        /* (7.19.0) and whatever stands or lies on the floor in the sea */
        a.y = lerp(a.y, box.y1, Math.min(1, dt * 2));
        a.vy = 0;
        a.roll = 0;
        a.flipT = 0;
        if (!isSessile(sp0)) {
          a.retT -= dt;
          if (a.retT <= 0 || Math.abs(a.tx - a.x) < 3) {
            a.tx = lerp(x0, x1, Math.random());
            a.retT = 4 + Math.random() * 6;
          }
          const v2 = clamp(a.tx - a.x, -6 * vit, 6 * vit);
          a.vx = lerp(a.vx, v2, dt * 2);
          a.x = clamp(a.x + a.vx * dt, x0, x1);
          if (Math.abs(a.vx) > 0.5) a.want = a.vx > 0 ? 1 : -1;
          a.face = clamp(a.face + Math.sign(a.want - a.face) * dt * 2, -1, 1);
        }
        a.phase += dt * 0.5;
        return a;
      }
    }
    a.retT -= dt;
    if (a.retT <= 0 || Math.hypot(a.tx - a.x, a.ty - a.y) < 4) {
      a.tx = lerp(x0, x1, Math.random());
      // the weak sink toward the bottom and stay there
      a.ty = s.cond < 0.5 ? lerp(box.y0, box.y1, 0.65 + Math.random() * 0.35) : lerp(box.y0, box.y1, Math.random());
      a.retT = lerp(7, 1.4, vit) * (0.6 + Math.random() * 0.8);
    }
    const sp = lerp(3, 30, Math.pow(vit, 1.2)) * slow,
      dx = a.tx - a.x,
      dy = a.ty - a.y,
      d = Math.hypot(dx, dy) || 1;
    const k = dt * lerp(0.6, 2.4, vit);
    a.vx = lerp(a.vx, (dx / d) * sp, k);
    a.vy = lerp(a.vy, (dy / d) * sp * 0.5, k);
    a.x = clamp(a.x + a.vx * dt, x0, x1);
    a.y = clamp(a.y + a.vy * dt, box.y0, box.y1);
    if (Math.abs(a.vx) > 1.5) a.want = a.vx > 0 ? 1 : -1;
    a.face = clamp(a.face + Math.sign(a.want - a.face) * dt * lerp(0.8, 4, vit), -1, 1);
    a.phase += dt * lerp(0.25, 1.7, vit);
    // dying: it lists, and now and then rolls over before it rights itself
    a.flipT = Math.max(0, a.flipT - dt);
    if (dying && a.flipT <= 0 && Math.random() < dt * 0.15) a.flipT = 0.9;
    a.roll = dying ? 0.35 + Math.sin(this.t * 0.9 + a.phase) * 0.15 : s.cond < 0.5 ? 0.18 : 0;
    return a;
  }
  drawFish(ctx, g, s, a, L) {
    const sp = SPECIES_BY_ID[s.id],
      dead = s.cond <= 0.05;
    ctx.save();
    ctx.translate(
      a.x,
      a.y - (STAND[s.id] && s.cond > 0.05 ? Math.max(0, STAND[s.id] - 0.05) * L : 0)
    ); /* (7.19.0) a standing animal's middle is held up off the sand (its stilts or fins reach it) */
    {
      const m = ctx.getTransform(),
        d = Math.min(2, window.devicePixelRatio || 1);
      (this.seenAt || (this.seenAt = new Map())).set(s, { x: m.e / d, y: m.f / d, L: (L * Math.hypot(m.a, m.b)) / d });
    } // (4.5.0) where it is on screen, for its tag
    if (dead) {
      ctx.scale(1, -1);
      ctx.globalAlpha = 0.85;
      A3D.drawAs(ctx, sp, L, 0, 0, 0);
      xEyes(ctx, L, sp);
      ctx.restore();
      return;
    }
    const f = Math.abs(a.face) < 0.08 ? 0.08 * Math.sign(a.face || 1) : a.face;
    ctx.rotate((clamp(a.vy * 0.02, -0.3, 0.3) + a.roll) * Math.sign(f));
    // a roll: over onto its back and up again
    const sy = a.flipT > 0 ? Math.cos((1 - a.flipT / 0.9) * TAU) : 1;
    // (7.15.0, owner) a swimming animal is a solid body: it turns through the view (some toward the glass, some away), bends
    // into its turn, swims as its kind does and is lit from above; if the new renderer cannot draw it, the old drawing
    if (a.side === undefined) a.side = Math.random() < 0.5 ? 1 : -1;
    let done = false;
    if (A3D.canDraw(sp)) {
      ctx.save();
      ctx.scale(1, Math.abs(sy) < 0.1 ? 0.1 * Math.sign(sy || 1) : sy);
      done = A3D.draw(ctx, sp, L, {
        face: a.face,
        side: a.side,
        phase: a.phase,
        vit: a.vit ?? 1,
        still: STAND[s.id] ? clamp(1 - Math.abs(a.vx || 0) / 3, 0, 1) : 0,
        time: this.t,
        dim: this.dimLight,
        water: this.dimLight ? [0.04, 0.14, 0.18] : [0.1, 0.34, 0.4],
        haze: 0.06 + 0.3 * (a.dz ?? (a.dz = Math.random())),
        rim: 0.75
      });
      /* (7.17.1) each keeps its own distance behind the glass: further back, more water over it */ ctx.restore();
    }
    if (!done) {
      ctx.scale(-f, Math.abs(sy) < 0.1 ? 0.1 * Math.sign(sy || 1) : sy);
      drawSpecies(ctx, sp, L, a.phase, lerp(0.15, 1, a.vit ?? 1), 0);
    }
    ctx.restore();
    if (s.safe) safeMark(ctx, a.x + L * 0.32, a.y - Math.max(14, L * halfH(sp)) - 8, clamp(L * 0.09, 8, 12)); // (4.0.0) brought up: safe
  }
}
// (4.0.0) a green check in a dark disc: this animal came up with the sub and is safe until she dives again
export function safeMark(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.arc(0, 1.2, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#2f6b3a';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,255,200,0.4)';
  ctx.lineWidth = Math.max(1, r * 0.12);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.86, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = '#d8ffd2';
  ctx.lineWidth = Math.max(1.6, r * 0.24);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.42, r * 0.02);
  ctx.lineTo(-r * 0.1, r * 0.34);
  ctx.lineTo(r * 0.45, -r * 0.32);
  ctx.stroke();
  ctx.restore();
}
