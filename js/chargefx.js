// (10.15.0, owner, of the scroll card's charges: the coloured wave "works, but it's just a cheap fix to an old
// problem... you need to actually design some sort of glowing particle effects. Maybe the bar itself needs to change
// shape... liquid physics... undulating, pulsating, releasing particles for the legendaries... or mythics") A scroll's
// charges are a rack of small glass vials, one a charge, each full of living light in the scroll's own rarity or
// empty; the one being recharged stands part full. The light is a liquid: its surface is a row of springs that
// swells, is set rocking now and then and settles; a charge just loaded pours in and slaps. Pinpricks rise in it.
// Up the rarities it gives more off: an Exotic's vials breathe, a Legendary's let thin slivers of light go from their
// mouths, a Mythical's let more go, brighter, with a hair of starlight standing over each. Everything is drawn on one
// small canvas, and only while the card is open (it stops itself when the canvas leaves the page).
const TIER = {
  rare: [[145, 99, 224], [206, 180, 255], 0],
  exotic: [[132, 160, 255], [208, 220, 255], 1],
  legendary: [[104, 186, 236], [208, 240, 255], 2],
  mythical: [[150, 188, 246], [244, 250, 255], 3]
};
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
function start(cv) {
  if (cv.__live) return;
  cv.__live = true;
  const D = cv.dataset,
    mx = Math.max(1, +D.mx || 5),
    n = +D.n || 0,
    part = Math.max(0, Math.min(0.92, +D.part || 0)),
    fresh = D.fresh === '' || D.fresh == null ? n : +D.fresh,
    [C1, C2, rank] = TIER[D.tier] || TIER.rare;
  const dpr = Math.min(2, window.devicePixelRatio || 1),
    W = cv.clientWidth || 330,
    H = cv.clientHeight || 66;
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(H * dpr);
  const x = cv.getContext('2d'),
    slot = W / mx,
    vw = Math.min(52, slot * (mx <= 1 ? 0.4 : 0.6)),
    top = 24,
    vh = H - top - 6,
    K =
      mx <= 1
        ? 11
        : 7; /* (10.16.0, owner: "the dynamic sized flask") fewer charges, larger vials: five stand broader than ten, and a skill with one charge has one large flask */
  let seed = 7 + n * 13 + mx;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const V = Array.from({ length: mx }, (_, i) => ({
    cx: slot * (i + 0.5),
    want: i < n ? 0.86 : i === n ? part * 0.86 : 0,
    lv: i < n && i >= fresh ? 0 : i < n ? 0.86 : i === n ? part * 0.86 : 0,
    wait: i >= fresh ? (i - fresh) * 0.16 : 0,
    h: new Float32Array(K),
    v: new Float32Array(K),
    ph: rnd() * 6.3,
    kick: 1 + rnd() * 3,
    bub: []
  }));
  const motes = [];
  let last = performance.now(),
    T = 0;
  const shape = (c) => {
    const r = vw / 2,
      y0 = top,
      y1 = top + vh;
    x.beginPath();
    x.moveTo(c - r, y0);
    x.lineTo(c - r, y1 - r);
    x.arc(c, y1 - r, r, Math.PI, 0, true);
    x.lineTo(c + r, y0);
    x.closePath();
  };
  const frame = (now) => {
    if (!cv.isConnected) {
      cv.__live = false;
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    T += dt;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, W, H);
    for (const q of V) {
      if (q.wait > 0) q.wait -= dt;
      else if (q.lv < q.want) {
        const was = q.lv;
        q.lv = Math.min(q.want, q.lv + dt * 1.7);
        if (was < q.want && q.lv >= q.want) for (let k = 0; k < K; k++) q.v[k] += (rnd() - 0.5) * 34;
        else q.v[(rnd() * K) | 0] -= 60 * dt;
      } /* a charge pours in, and slaps when it is home */
      q.kick -= dt;
      if (q.kick <= 0 && q.lv > 0.05) {
        q.kick = 2.5 + rnd() * 4.5;
        q.v[(rnd() * K) | 0] += (rnd() < 0.5 ? -1 : 1) * (9 + rnd() * 9);
      } /* set rocking now and then */
      for (let k = 0; k < K; k++) {
        const l = q.h[Math.max(0, k - 1)],
          r = q.h[Math.min(K - 1, k + 1)];
        q.v[k] += (-46 * q.h[k] + 60 * (l + r - 2 * q.h[k])) * dt;
        q.v[k] *= Math.pow(0.12, dt);
      }
      for (let k = 0; k < K; k++) q.h[k] += q.v[k] * dt;
      const r = vw / 2,
        y1 = top + vh,
        full = q.lv / 0.86,
        breathe = 0.5 + 0.5 * Math.sin(T * (0.8 + rank * 0.12) + q.ph),
        ySurf = (k) => y1 - 2 - q.lv * (vh - 4) + q.h[k] + Math.sin(T * 1.3 + q.ph + k * 0.9) * 0.7;
      if (q.lv > 0.02) {
        const gr = Math.min(vw * (0.95 + 0.12 * rank), q.cx + 1, W - q.cx + 1),
          gy = y1 - vh * 0.42,
          ky = Math.min(1, (vh * 0.42 + 5) / gr);
        x.save();
        x.globalCompositeOperation = 'lighter';
        x.translate(q.cx, gy);
        x.scale(1, ky);
        const gl = x.createRadialGradient(0, 0, 1, 0, 0, gr);
        gl.addColorStop(0, rgba(C1, (0.2 + 0.06 * rank) * full * (0.7 + 0.3 * breathe)));
        gl.addColorStop(1, rgba(C1, 0));
        x.fillStyle = gl;
        x.beginPath();
        x.arc(0, 0, gr, 0, 6.2832);
        x.fill();
        x.restore();
      } /* its light on the board round it */
      x.save();
      shape(q.cx);
      x.clip();
      x.fillStyle = 'rgba(6,9,14,0.86)';
      x.fillRect(q.cx - r, top, vw, vh);
      if (q.lv > 0.01) {
        x.beginPath();
        x.moveTo(q.cx - r, y1 + 2);
        for (let k = 0; k < K; k++) x.lineTo(q.cx - r + (vw * k) / (K - 1), ySurf(k));
        x.lineTo(q.cx + r, y1 + 2);
        x.closePath();
        const g = x.createLinearGradient(0, y1 - q.lv * vh, 0, y1);
        g.addColorStop(0, rgba(C2, 0.96));
        g.addColorStop(0.12, rgba(C1, 0.96));
        g.addColorStop(1, rgba([C1[0] * 0.36, C1[1] * 0.36, C1[2] * 0.42], 0.96));
        x.fillStyle = g;
        x.fill();
        x.globalCompositeOperation = 'lighter';
        x.fillStyle = rgba(C2, 0.1 + 0.16 * breathe * (rank ? 1 : 0.5));
        x.fill(); /* it breathes */
        x.strokeStyle = rgba(C2, 0.9);
        x.lineWidth = 1;
        x.beginPath();
        for (let k = 0; k < K; k++) {
          const px = q.cx - r + (vw * k) / (K - 1);
          k ? x.lineTo(px, ySurf(k)) : x.moveTo(px, ySurf(k));
        }
        x.stroke(); /* the surface's own bright line */
        if (q.bub.length < 2 + rank && rnd() < dt * (0.9 + rank * 0.5))
          q.bub.push({ x: (rnd() - 0.5) * vw * 0.7, y: 0, s: 6 + rnd() * 9, a: rnd() * 6 });
        for (const b of q.bub) {
          b.y += b.s * dt;
          const by = y1 - 3 - b.y,
            bx = q.cx + b.x + Math.sin(T * 2 + b.a) * 1.1;
          if (by > ySurf(3) + 1) {
            x.fillStyle = rgba(C2, 0.75);
            x.fillRect(bx, by, 1.1, 1.1);
          }
        }
        q.bub = q.bub.filter((b) => y1 - 3 - b.y > ySurf(3));
        x.globalCompositeOperation = 'source-over';
      }
      x.restore();
      // the glass: a thin wall darker at its foot, a lip at its mouth, one narrow light down its left side
      shape(q.cx);
      x.strokeStyle = 'rgba(170,182,196,0.42)';
      x.lineWidth = 1.1;
      x.stroke();
      x.strokeStyle = 'rgba(214,222,232,0.55)';
      x.lineWidth = 1.6;
      x.beginPath();
      x.moveTo(q.cx - r - 2, top);
      x.lineTo(q.cx + r + 2, top);
      x.stroke();
      x.strokeStyle = 'rgba(255,255,255,0.2)';
      x.lineWidth = 1.2;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(q.cx - r + 3.2, top + 5);
      x.lineTo(q.cx - r + 3.2, y1 - r - 2);
      x.stroke();
      if (rank >= 2 && full > 0.95 && rnd() < dt * (rank === 3 ? 2.6 : 1.2))
        motes.push({
          x: q.cx + (rnd() - 0.5) * vw * 0.6,
          y: top + 2,
          vx: (rnd() - 0.5) * 5,
          vy: -(9 + rnd() * 10),
          life: 0,
          T: 1.1 + rnd() * 0.9,
          L: 3 + rnd() * (rank === 3 ? 6 : 4)
        });
      if (rank === 3 && full > 0.95) {
        x.save();
        x.globalCompositeOperation = 'lighter';
        const g2 = x.createLinearGradient(0, top - 16, 0, top);
        g2.addColorStop(0, rgba(C2, 0));
        g2.addColorStop(1, rgba(C2, 0.2 + 0.2 * breathe));
        x.fillStyle = g2;
        x.fillRect(q.cx - 0.8, top - 16, 1.6, 16);
        x.restore();
      } /* a hair of starlight over a Heart's full vial */
    }
    // what the light gives off: thin tapered slivers with a sharp head, rising from a full vial's mouth and going out
    x.save();
    x.globalCompositeOperation = 'lighter';
    x.lineCap = 'round';
    for (const m of motes) {
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.vy *= Math.pow(0.55, dt);
      const k = m.life / m.T,
        a = Math.sin(Math.min(1, k) * Math.PI) * 0.85;
      const g3 = x.createLinearGradient(m.x, m.y, m.x - m.vx * 0.1, m.y + m.L);
      g3.addColorStop(0, rgba(C2, a));
      g3.addColorStop(1, rgba(C1, 0));
      x.strokeStyle = g3;
      x.lineWidth = 0.9;
      x.beginPath();
      x.moveTo(m.x, m.y);
      x.lineTo(m.x - m.vx * 0.1, m.y + m.L);
      x.stroke();
    }
    for (let i = motes.length - 1; i >= 0; i--) if (motes[i].life >= motes[i].T) motes.splice(i, 1);
    x.restore();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
// watch the page: any canvas.ld-vials set down is brought to life (as js/coinmark.js and kitframe.js watch for theirs)
export function chargeLive() {
  if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return;
  const scan = () => document.querySelectorAll('canvas.ld-vials').forEach((c) => start(c));
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();
}
