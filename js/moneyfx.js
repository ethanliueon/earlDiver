// (10.26.0, owner: "gaining or spending money should also have a sound, gaining money would animate a bunch of coins on
// screen going to the top left corner... yk what a game does, same with pearls") Money and pearls are seen to move.
// One place does it, as js/coinmark.js does for the coin mark: this watches the profile's cash and pearls, and whenever
// either rises it throws a few of the money's own coins (or pearls) from where the player's finger last was to the
// counter, each landing with a soft clink; whenever either falls a few drop away from the counter with one dull sound.
// So every sale, claim, chest, level and purchase has it with nothing to call. Where the coins go: the plate's belly at
// the top left while it is up; in a room that has put the plate away, that room's own money box.
// Kept calm: at most 14 on the screen; they hang where they began for about a second and are at the counter within
// about two; nothing waits for them and nothing is boxed.
const COIN = 'assets/ui/coin/money.png',
  PEARL = 'assets/ui/icons/pearl.png',
  BOXES = ['#catalog .sp-money', '.cash-plate', '#shop-cash', '.dv-cash', '.pet-have'];
let layer = null,
  lastP = null,
  seen = null,
  tap = { x: 0, y: 0, at: -1e9 },
  parts = [],
  lastClink = 0;
const now = () => performance.now() / 1000;
// the page may be stood on its side inside the phone's frame (index.html #shellframe): a finger's place in the page's own axes
function local(cx, cy) {
  const f = document.getElementById('shellframe');
  if (f && window.innerHeight > window.innerWidth && /rotate/.test(f.style.transform || getComputedStyle(f).transform || ''))
    return [cy, window.innerWidth - cx];
  return [cx, cy];
}
function ensure() {
  if (layer) return layer;
  const hud = document.getElementById('hud');
  if (!hud || !hud.parentElement) return null;
  layer = document.createElement('div');
  layer.id = 'moneyfx';
  layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:9400;overflow:hidden';
  hud.parentElement.appendChild(layer);
  window.addEventListener(
    'pointerdown',
    (e) => {
      const [x, y] = local(e.clientX, e.clientY);
      tap = { x, y, at: now() };
    },
    { capture: true, passive: true }
  );
  return layer;
}
function shown(el) {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 2 && r.height > 2 && getComputedStyle(el).visibility !== 'hidden';
}
// where a coin (or a pearl) lands
function target(kind, hud) {
  for (const q of BOXES) {
    const el = document.querySelector(q);
    if (shown(el) && (kind === 'cash' ? q !== '.pet-have' : q === '.pet-have' || q === '#catalog .sp-money')) {
      const r = el.getBoundingClientRect(),
        [x, y] = local(r.left + r.width / 2, r.top + r.height / 2);
      return [x, y];
    }
  }
  const R = window.__hudPlateRect,
    up = hud && hud.plateAt && performance.now() - hud.plateAt < 400;
  if (R && up) return [R[0] + R[2] * (kind === 'cash' ? 0.4 : 0.7), R[1] + R[3] * 0.8];
  const W = layer.clientWidth,
    H = layer.clientHeight;
  return [W * (kind === 'cash' ? 0.12 : 0.2), H * 0.18];
}
function throwSome(kind, n, hud, away) {
  const L = ensure();
  if (!L) return;
  const W = L.clientWidth,
    H = L.clientHeight,
    t = now(),
    [tx, ty] = target(kind, hud),
    fresh = t - tap.at < 1.5,
    ox = fresh ? tap.x : W / 2,
    oy = fresh ? tap.y : H * 0.5,
    sz = Math.max(16, Math.round(H * 0.052));
  for (let i = 0; i < n && parts.length < 14; i++) {
    const el = document.createElement('img');
    el.src = kind === 'cash' ? COIN : PEARL;
    el.alt = '';
    el.style.cssText = `position:absolute;left:0;top:0;width:${sz}px;height:${sz}px;will-change:transform,opacity;opacity:0`;
    L.appendChild(el);
    /* (10.26.1, owner: "start where they were tapped... they should float around that area a bit more eg for 1 second before
       gradually falling to the corner") each has its own place to hang, a little way out from where it began */
    const a = Math.random() * Math.PI * 2,
      d = H * (0.05 + Math.random() * 0.11);
    parts.push(
      away
        ? {
            el,
            kind,
            away: true,
            x0: tx,
            y0: ty,
            cx: tx + (Math.random() - 0.5) * sz * 2.4,
            cy: ty + sz * 0.6,
            x1: tx + (Math.random() - 0.5) * sz * 4,
            y1: ty + sz * (3 + Math.random() * 2),
            t0: t + i * 0.05,
            dur: 0.5,
            sz
          }
        : {
            el,
            kind,
            x0: ox,
            y0: oy,
            hx: ox + Math.cos(a) * d,
            hy: oy + Math.sin(a) * d * 0.8,
            x1: tx,
            y1: ty,
            t0: t + i * 0.03,
            hang: 0.9 + Math.random() * 0.35 + i * 0.05 /* about a second in the water there, each leaving in its turn */,
            dur: 0.85 + Math.random() * 0.25,
            ph: Math.random() * 6.28,
            sz
          }
    );
  }
}
// each frame: watch the two sums, and move what is in the air. profile: the diver's; audio: the game's Audio; hud: the HUD
export function moneyFx(profile, audio, hud, quiet) {
  const P = profile;
  if (!P) {
    lastP = null;
    return;
  }
  const cash = P.cash || 0,
    pearls = P.pearls || 0;
  if (P !== lastP || quiet) {
    /* another diver, or a moment the game is not being played (the title, a loading screen): nothing is thrown for the difference */
    lastP = P;
    seen = { cash, pearls };
  } else {
    const dc = cash - seen.cash,
      dp = pearls - seen.pearls;
    if (dc >= 0.5) {
      throwSome('cash', Math.max(3, Math.min(14, Math.round(2 + Math.log10(dc + 1) * 2.4))), hud);
      audio && audio.ready && audio.coinsGained && audio.coinsGained();
    } else if (dc <= -0.5) {
      throwSome('cash', 3, hud, true);
      audio && audio.ready && audio.coinSpent && audio.coinSpent();
    }
    if (dp >= 1) throwSome('pearls', Math.max(1, Math.min(12, Math.round(dp >= 12 ? 6 + Math.log10(dp) * 3 : dp))), hud);
    else if (dp <= -1) {
      throwSome('pearls', 2, hud, true);
      audio && audio.ready && audio.pearlSpent && audio.pearlSpent();
    }
    seen.cash = cash;
    seen.pearls = pearls;
  }
  if (!parts.length) return;
  const t = now();
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i],
      el2 = t - p.t0,
      q = p.away ? el2 / p.dur : (el2 - p.hang) / p.dur;
    if (el2 < 0) continue;
    if (q >= 1) {
      p.el.remove();
      parts.splice(i, 1);
      if (!p.away && audio && audio.ready && t - lastClink > 0.05) {
        lastClink = t;
        p.kind === 'cash' ? audio.coinClink && audio.coinClink() : audio.pearlTick && audio.pearlTick();
      }
      continue;
    }
    let x, y, sc, op;
    if (p.away) {
      const u = 1 - q;
      x = u * u * p.x0 + 2 * u * q * p.cx + q * q * p.x1;
      y = u * u * p.y0 + 2 * u * q * p.cy + q * q * p.y1;
      sc = 0.8 - 0.3 * q;
      op = 1 - q;
    } else {
      /* out to its own place and hanging there, rocking a little as a thing let go in water does; then, gradually, to the counter */
      const o = Math.min(1, el2 / 0.4),
        out = 1 - (1 - o) * (1 - o),
        bx = Math.sin(el2 * 2.3 + p.ph) * p.sz * 0.22,
        by = Math.cos(el2 * 1.7 + p.ph * 1.3) * p.sz * 0.28,
        hx = p.x0 + (p.hx - p.x0) * out + bx,
        hy = p.y0 + (p.hy - p.y0) * out + by,
        e = q <= 0 ? 0 : q * q * (3 - 2 * q);
      x = hx + (p.x1 - hx) * e;
      y = hy + (p.y1 - hy) * e;
      sc = 1 - 0.35 * e;
      op = Math.min(1, el2 * 8);
    }
    p.el.style.opacity = String(op);
    p.el.style.transform = `translate(${(x - p.sz / 2).toFixed(1)}px,${(y - p.sz / 2).toFixed(1)}px) scale(${sc.toFixed(3)})`;
  }
}
