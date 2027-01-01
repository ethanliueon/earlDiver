// (9.9.0) The kit's panel frame (docs/STYLE_GUIDE.md section 10; the owner's steel frame, baked by tools/bake_kit.py into
// assets/ui/kit/frame_*.webp): his four corners, each its own, laid at the panel's corners; plain lengths of his top and
// side bars tiled between them (each length starting at a different place along the bar, so nothing repeats evenly);
// a rope lashing on each side at an uneven height when there is room. The board inside is the deep blue-black of every
// panel, flat and quiet: the detail is on the edges. Painted once per size into a canvas behind the panel's contents.
// Any element with the class kit-panel gets one (kit-leg: the legendary corner with its coral). Used by the shops.
const NAMES = ['frame_tl', 'frame_tr', 'frame_bl', 'frame_br', 'frame_leg', 'frame_top', 'frame_side', 'frame_rope'];
const IMG = {};
let ready = null;
function load() {
  if (ready) return ready;
  ready = Promise.all(
    NAMES.map(
      (n) =>
        new Promise((res) => {
          const im = new Image();
          im.onload = () => res();
          im.onerror = () => res();
          im.src = `assets/ui/kit/${n}.webp`;
          IMG[n] = im;
        })
    )
  );
  return ready;
}
const CB = 200,
  BI = 40; // the corner box and the bar's thickness in the parts' own pixels
// paint a frame w x h (css px) at scale k (css px per part px) into ctx (already scaled to device pixels)
export function paintFrame(x, w, h, { k = 0.4, leg = false, seed = 3, board = 'rgba(12,16,24,0.97)' } = {}) {
  let sd = seed * 9301 + 49297;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  k = Math.min(k, (Math.min(w, h) * 0.5) / CB); // a small panel takes smaller corners
  const m = 2,
    cs = CB * k,
    bi = BI * k;
  if (board) {
    x.fillStyle = board;
    x.fillRect(m + bi * 0.5, m + bi * 0.5, w - 2 * m - bi, h - 2 * m - bi);
  }
  const T = IMG.frame_top,
    S = IMG.frame_side;
  if (T && T.naturalWidth) {
    // the top and bottom bars, tiled from uneven starts
    for (const bottom of [false, true]) {
      let px = m + cs - 2;
      while (w - m - cs + 2 - px >= 1) {
        const s0 = rnd() * Math.max(0, T.naturalWidth - 260),
          len = Math.min(T.naturalWidth - s0, (w - m - cs + 2 - px) / k);
        x.save();
        if (bottom) {
          x.translate(0, h - m);
          x.scale(1, -1);
          x.translate(0, -m);
        }
        x.drawImage(T, s0, 0, len, T.naturalHeight, px, m, len * k, T.naturalHeight * k);
        x.restore();
        px += Math.max(1, len * k - 0.5);
      }
    }
  }
  if (S && S.naturalWidth) {
    // the sides
    for (const right of [false, true]) {
      let py = m + cs - 2;
      while (h - m - cs + 2 - py >= 1) {
        const s0 = rnd() * Math.max(0, S.naturalHeight - 120),
          len = Math.min(S.naturalHeight - s0, (h - m - cs + 2 - py) / k);
        x.save();
        if (right) {
          x.translate(w - m, 0);
          x.scale(-1, 1);
          x.translate(-m, 0);
        }
        x.drawImage(S, 0, s0, S.naturalWidth, len, m, py, S.naturalWidth * k, len * k);
        x.restore();
        py += Math.max(1, len * k - 0.5);
      }
    }
  }
  const Rp = IMG.frame_rope; // a lashing on each side, at its own height, where there is room for one
  if (Rp && Rp.naturalWidth && h - 2 * cs > 70)
    for (const right of [false, true]) {
      const ry = m + cs + 16 + rnd() * (h - 2 * cs - 32 - Rp.naturalHeight * k),
        rw = Rp.naturalWidth * k,
        rh = Rp.naturalHeight * k;
      x.save();
      if (right) {
        x.translate(w, 0);
        x.scale(-1, 1);
      }
      x.drawImage(Rp, m - 12 * k, ry, rw, rh);
      x.restore();
    }
  const C = [
    [leg ? 'frame_leg' : 'frame_tl', m, m],
    ['frame_tr', w - m - cs, m],
    ['frame_bl', m, h - m - cs],
    ['frame_br', w - m - cs, h - m - cs]
  ];
  for (const [n, cx, cy] of C) {
    const im = IMG[n];
    if (im && im.naturalWidth) x.drawImage(im, cx, cy, cs, cs);
  }
}
// every .kit-panel inside root gets its frame, repainted when its size changes
let RO = null;
function paintEl(el) {
  const r = el.getBoundingClientRect(),
    z = el.offsetWidth ? r.width / el.offsetWidth : 1; /* a zoomed or scaled page: paint at its real size */
  const w = el.offsetWidth,
    h = el.offsetHeight;
  if (!w || !h) return;
  let c = el.querySelector(':scope > canvas.kit-bg');
  if (!c) {
    c = document.createElement('canvas');
    c.className = 'kit-bg';
    c.setAttribute('aria-hidden', 'true');
    el.prepend(c);
  }
  const key = `${w}x${h}`;
  if (c.dataset.key === key) return;
  c.dataset.key = key; /* painted for this size already (a replaced canvas is painted again) */
  const d = Math.min(3, (window.devicePixelRatio || 1) * z);
  c.width = Math.round(w * d);
  c.height = Math.round(h * d);
  c.style.width = w + 'px';
  c.style.height = h + 'px';
  const x = c.getContext('2d');
  x.setTransform(d, 0, 0, d, 0, 0);
  x.clearRect(0, 0, w, h);
  paintFrame(x, w, h, { k: +(el.dataset.k || 0.4), leg: el.classList.contains('kit-leg'), seed: +(el.dataset.seed || 3) });
}
export function kitPanels(root = document) {
  load().then(() => {
    if (!RO && typeof ResizeObserver === 'function')
      RO = new ResizeObserver((es) => {
        for (const en of es) paintEl(en.target);
      });
    for (const el of root.querySelectorAll('.kit-panel')) {
      paintEl(el);
      if (RO && !el.__kitObs) {
        el.__kitObs = true;
        RO.observe(el);
      }
    }
  });
}

// (9.19.0, the kit on every screen) any .kit-panel that appears anywhere gets its frame, without each screen calling for
// it: one watcher on the page, its work gathered into the next frame
let AUTO = false;
export function autoKit() {
  if (AUTO || typeof MutationObserver !== 'function') return;
  AUTO = true;
  let q = false;
  const run = () => {
    q = false;
    kitPanels(document);
  };
  new MutationObserver(() => {
    if (!q) {
      q = true;
      requestAnimationFrame(run);
    }
  }).observe(document.body, { childList: true, subtree: true });
  run();
}
