// (8.8.0, owner: "paint the cliff faces as pieces... make every ledge out of the wall") Bakes the cliffs' faces into finished
// pictures. A cliff in this game is seen from the side, in section: what shows is its profile against the water and the
// cut rock just inside it. The world's ground is one height for each metre across, so a cliff's own edge is a ruled
// line; these pieces are laid along that line (js/cliff.js) and give it an outline: blocks that stand out and tuck back,
// ledges lit from above, undersides in shade, the rock's own structure behind.
//   assets/cliff/<style>_f<k>.webp   a length of face, 12 m, drawn hanging straight down: water on the left, rock on the
//                                    right, fading out into the rock so it melts into the ground's body
//   assets/cliff/<style>_l<k>.webp   a lip: the nose of a ledge where the ground breaks over into a cliff, thick at the
//                                    wall and thinning outward, its underside running back into the face in shadow
//   assets/cliff/index.json          sizes, the pixel of the ruled line (x0), pixels a metre
// Three styles, from the owner's three photographs (named in docs/HISTORY.md 8.8.0):
//   reef    (to 230 m)     a wall of old reef: a lumpy outline, plates and knobs shelving out, lit only on their tops
//   column  (to 1,600 m)   columnar rock: tall columns broken off at different heights, a hard cap over a worn-back foot
//   flute   (deeper)       a sheer face cut in long upright flutes, thin plates standing out of it, pale silt on every top
// Painted in neutral greys: the game lays the floor's own colour for that depth over them. Run:  node tools/bake_cliff.cjs
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => { const out = path.join(__dirname, '..', 'assets', 'cliff'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage(); await p.setContent('<canvas></canvas>');
  const res = await p.evaluate(() => { const PX = 64, LEN = 12, VW = 2.4, VR = 3.0, X0 = VW * PX, CW = Math.round((VW + VR) * PX), CH = LEN * PX, files = {}, index = { px: PX, len: LEN, x0: X0, f: {}, l: {} };
    let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
    const sst = (a, b2, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b2 - a))); return t * t * (3 - 2 * t); };
    const blot = (x, cx, cy, s, n = 6) => { x.beginPath(); for (let i = 0; i < n; i++) { const a = rnd() * 6.283, d = rnd() * s * 0.6; x.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s * (0.4 + rnd() * 0.5), s * (0.3 + rnd() * 0.45), rnd() * 3, 0, 6.283); } x.fill(); };
    // ---- the outline: how far the rock stands out into the water (m) at each pixel row down the face
    // a plate standing out of the face: its top nearly level, its underside curving back to the wall, so it is thick at its root and thin at its lip
    const plate = (o, yc, reach, root) => { for (let i = Math.max(0, Math.floor(yc - 3)); i < yc + root && i <= CH; i++) { const t = (i - yc) / root; o[i] = Math.max(o[i], o[i] + (t < 0 ? reach * (1 + t * root / 3) : reach * Math.pow(1 - t, 1.9))); } };
    const outline = (style) => { const o = new Float32Array(CH + 1), base = 0.22;
      if (style === 'column') { // columns broken off at different heights: flat-topped blocks, each a different stand-out, some undercut
        let y = 0; while (y < CH) { const h = (0.7 + rnd() * rnd() * 3.4) * PX, v = rnd() < 0.2 ? 0.16 + rnd() * 0.12 : 0.3 + rnd() * 0.95, y1 = Math.min(CH, y + h), lean = (rnd() - 0.6) * 0.18; for (let i = Math.floor(y); i <= y1; i++) o[i] = v + lean * (i - y) / h; y = y1; } }
      else if (style === 'flute') { // long shallow scallops, and a few thin plates standing out of them
        const p1 = rnd() * 9, p2 = rnd() * 9; for (let i = 0; i <= CH; i++) { const u = i / PX; o[i] = 0.34 + 0.2 * Math.sin(u * 0.62 + p1) + 0.1 * Math.sin(u * 1.7 + p2); }
        for (let k = 0; k < 2 + (rnd() * 2 | 0); k++) plate(o, (1.2 + rnd() * (LEN - 3)) * PX, 0.6 + rnd() * 0.8, (0.7 + rnd() * 0.6) * PX); }
      else { // old reef: rounded knobs of every size, one over another, and plates shelving out between them
        const ph = [rnd() * 9, rnd() * 9, rnd() * 9, rnd() * 9]; for (let i = 0; i <= CH; i++) { const u = i / PX; o[i] = 0.42 + 0.26 * Math.sin(u * 1.1 + ph[0]) + 0.17 * Math.sin(u * 2.9 + ph[1]) + 0.1 * Math.sin(u * 6.3 + ph[2]) + 0.05 * Math.sin(u * 13 + ph[3]); }
        for (let k = 0; k < 4; k++) plate(o, (0.8 + rnd() * (LEN - 2.2)) * PX, 0.3 + rnd() * 0.45, (0.3 + rnd() * 0.3) * PX); }
      if (style === 'column') { const t = Float32Array.from(o); for (let i = 0; i <= CH; i++) { let a2 = 0, n = 0; for (let j = -3; j <= 3; j++) { const q = i + j; if (q >= 0 && q <= CH) { a2 += t[q]; n++; } } o[i] = a2 / n; } } /* corners knocked off: a ruled step read as a drawing-office block */
      { let w = 0; const p3 = rnd() * 9, p4 = rnd() * 9; for (let i = 0; i <= CH; i++) { w = w * 0.9 + (rnd() - 0.5) * 0.03; o[i] += w + 0.022 * Math.sin(i * 0.21 + p3) + 0.014 * Math.sin(i * 0.53 + p4); } /* nothing in rock is straight: a slow wander and a fine one along every edge */
        for (let k = 0; k < 9; k++) { const yc = rnd() * CH, hh = 3 + rnd() * 11, dp = 0.05 + rnd() * 0.13; for (let i = Math.max(0, yc - hh | 0); i < yc + hh && i <= CH; i++) o[i] -= dp * (1 - Math.abs(i - yc) / hh); } } /* chips out of it */
      for (let i = 0; i <= CH; i++) { const e = Math.min(1, i / (PX * 0.5), (CH - i) / (PX * 0.5)); o[i] = base + (Math.max(0.12, o[i]) - base) * sst(0, 1, e); } /* both ends come back to the same stand-out, so one piece joins the next */
      return o; };
    // ---- a length of face
    const face = (style, k) => { seed = 977 + k * 131 + style.length * 53; const c = mk(CW, CH), x = c.getContext('2d'), o = outline(style), ex = (i) => X0 - o[Math.max(0, Math.min(CH, i | 0))] * PX;
      const shape = () => { x.beginPath(); x.moveTo(CW, 0); x.lineTo(ex(0), 0); for (let i = 1; i <= CH; i++) x.lineTo(ex(i), i); x.lineTo(CW, CH); x.closePath(); };
      shape(); x.fillStyle = '#7b7b78'; x.fill(); x.save(); x.clip();
      // the rock's own structure, behind everything
      if (style === 'column') { let px = X0 - 1.5 * PX; while (px < CW) { const w = (0.3 + rnd() * 0.5) * PX; let y = -rnd() * PX, jog = 0; while (y < CH) { const h = (0.45 + rnd() * rnd() * 3) * PX, t = 92 + rnd() * 58 | 0, dx = jog; jog += (rnd() - 0.5) * 5; jog *= 0.7;
            const g = x.createLinearGradient(px + dx, 0, px + dx + w, 0); g.addColorStop(0, `rgb(${t + 20},${t + 20},${t + 17})`); g.addColorStop(0.5, `rgb(${t},${t},${t - 2})`); g.addColorStop(1, `rgb(${t - 36},${t - 36},${t - 36})`); x.fillStyle = g; x.fillRect(px + dx, y, w + 2, h + 1); /* one length of one column: its own tone, lit on its water side, a hair out of line with the one above */
            x.fillStyle = 'rgba(6,6,6,0.62)'; x.fillRect(px + dx + w - 1, y, 2 + rnd(), h); const sl = (rnd() - 0.5) * 10; x.strokeStyle = 'rgba(6,6,6,0.6)'; x.lineWidth = 1.2 + rnd() * 1.2; x.beginPath(); x.moveTo(px + dx, y + h); x.lineTo(px + dx + w * 0.5, y + h + sl * 0.6 + (rnd() - 0.5) * 3); x.lineTo(px + dx + w, y + h + sl); x.stroke(); x.strokeStyle = 'rgba(232,232,224,0.2)'; x.lineWidth = 1; x.beginPath(); x.moveTo(px + dx + 1, y + h + 2.4); x.lineTo(px + dx + w - 2, y + h + 2.4 + sl); x.stroke(); /* where it broke across: never square */
            if (rnd() < 0.3) { x.fillStyle = 'rgba(6,6,6,0.5)'; x.beginPath(); x.moveTo(px + dx + rnd() * w, y + h); x.lineTo(px + dx + rnd() * w, y + h - (4 + rnd() * 12)); x.lineTo(px + dx + rnd() * w, y + h); x.fill(); } y += h; } px += w; } }
      else if (style === 'flute') { for (let i = 0; i < 22; i++) { const fx = X0 - 1.6 * PX + rnd() * (CW - X0 + 1.6 * PX), w = (0.1 + rnd() * rnd() * 0.5) * PX, y0 = rnd() * CH * 0.8 - CH * 0.1, L = (2 + rnd() * 8) * PX, dr = (rnd() - 0.5) * 0.5 * PX, g = x.createLinearGradient(fx - w, 0, fx + w, 0); g.addColorStop(0, 'rgba(10,10,10,0)'); g.addColorStop(0.45, `rgba(10,10,10,${0.3 + rnd() * 0.3})`); g.addColorStop(0.62, 'rgba(226,226,220,0.16)'); g.addColorStop(1, 'rgba(226,226,220,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(fx, y0); x.quadraticCurveTo(fx + w + dr * 0.4, y0 + L * 0.5, fx + dr, y0 + L); x.quadraticCurveTo(fx - w + dr * 0.4, y0 + L * 0.5, fx, y0); x.fill(); } /* flutes: long tapered grooves, dark on one wall and lit on the other */
        for (let i = 0; i < 9; i++) { const y = rnd() * CH; x.strokeStyle = 'rgba(8,8,8,0.28)'; x.lineWidth = 1 + rnd() * 1.4; x.beginPath(); x.moveTo(X0 - 1.6 * PX, y); x.bezierCurveTo(X0 - PX * 0.4, y + (rnd() - 0.5) * 20, X0 + PX, y + (rnd() - 0.5) * 26, CW, y + (rnd() - 0.5) * 36); x.stroke(); } }
      else { const K = []; for (let i = 0; i < 170; i++) { const py = rnd() * CH, e = ex(py); K.push([e + rnd() * rnd() * (CW - e) * 0.9 + 2, py, (0.1 + rnd() * rnd() * 0.5) * PX]); } K.sort((a2, b2) => b2[2] - a2[2]); /* old reef is knob on knob: the big ones first, the small over them */
        for (const [kx, ky, kr] of K) { const g = x.createRadialGradient(kx - kr * 0.25, ky - kr * 0.45, kr * 0.1, kx, ky, kr); g.addColorStop(0, 'rgba(206,206,198,0.5)'); g.addColorStop(0.55, 'rgba(120,120,116,0.2)'); g.addColorStop(1, 'rgba(14,14,14,0.42)'); x.fillStyle = g; x.beginPath(); x.ellipse(kx, ky, kr, kr * (0.7 + rnd() * 0.3), (rnd() - 0.5) * 0.8, 0, 6.283); x.fill(); }
        for (let i = 0; i < 46; i++) { const px = X0 - 1.4 * PX + rnd() * (CW - X0 + 1.2 * PX), py = rnd() * CH, s = 2 + rnd() * 5; x.fillStyle = 'rgba(6,6,6,0.6)'; x.beginPath(); x.ellipse(px, py, s, s * 0.7, rnd() * 3, 0, 6.283); x.fill(); x.fillStyle = 'rgba(236,236,228,0.26)'; x.beginPath(); x.ellipse(px + 0.6, py + s * 0.75, s * 0.8, s * 0.24, 0, 0, 6.283); x.fill(); } } /* holes in it, each with its lit lower lip */
      // light from above, row by row: a top where the rock steps out as it goes down, shade under whatever stands out above
      for (let i = 0; i < CH; i++) { const e = ex(i), d = (o[Math.min(CH, i + 3)] - o[Math.max(0, i - 3)]); let sh = 0; for (let j = 1; j <= 110; j += 3) { const q = i - j; if (q < 0) break; sh = Math.max(sh, (o[q] - o[i]) * (1 - j / 110)); }
        if (sh > 0.01) { const a = Math.min(0.78, sh * 1.25), w = (0.5 + sh * 1.5) * PX, g = x.createLinearGradient(e, 0, e + w, 0); g.addColorStop(0, `rgba(4,4,5,${a})`); g.addColorStop(1, 'rgba(4,4,5,0)'); x.fillStyle = g; x.fillRect(e, i, w, 1.2); }
        if (d > 0.012) { const a = Math.min(0.9, d * 9), w = Math.min(o[i] * PX + 6, (0.2 + d * 5) * PX), g = x.createLinearGradient(e, 0, e + w, 0); g.addColorStop(0, `rgba(240,240,232,${a})`); g.addColorStop(1, 'rgba(240,240,232,0)'); x.fillStyle = g; x.fillRect(e, i, w, 1.2); } }
      { const g = x.createLinearGradient(X0 - PX * 0.2, 0, X0 + PX * 1.6, 0); g.addColorStop(0, 'rgba(4,4,5,0)'); g.addColorStop(1, 'rgba(4,4,5,0.34)'); x.fillStyle = g; x.fillRect(0, 0, CW, CH); } /* darker into the rock */
      if (style !== 'column') for (let i = 0; i < (style === 'reef' ? 26 : 8); i++) { const py = rnd() * CH, e = ex(py), s = 4 + rnd() * 9; x.fillStyle = `rgba(${style === 'reef' ? '214,220,200' : '236,236,230'},${0.14 + rnd() * 0.16})`; blot(x, e + s * 0.5 + rnd() * PX * 0.5, py, s, 5); } /* crusts of growth (reef) or silt caught on the face (flute), near its edge */
      x.restore();
      // the edge itself: a dark line where it turns under, a pale one where it catches light
      for (let i = 1; i < CH; i++) { const d = o[Math.min(CH, i + 2)] - o[Math.max(0, i - 2)]; x.fillStyle = d > 0.006 ? `rgba(244,244,236,${Math.min(0.85, 0.25 + d * 9)})` : `rgba(6,6,7,${Math.min(0.8, 0.3 - d * 7)})`; x.fillRect(ex(i) - 0.4, i, 1.7, 1.2); }
      if (style !== 'column') { for (let i = 8; i < CH - 8; i += 2) { const d = o[i + 3] - o[i - 3]; if (d > 0.02 && rnd() < 0.5) { x.fillStyle = `rgba(238,238,230,${0.5 + rnd() * 0.3})`; x.beginPath(); x.ellipse(ex(i) + 1 + rnd() * 5, i - 1.5, 2 + rnd() * 5, 1 + rnd() * 1.6, 0, 0, 6.283); x.fill(); } } } /* silt heaped on every top */
      // it melts into the ground's body: full for a metre in, gone by three
      x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, 0, CW, 0); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop((X0 + PX * 0.5) / CW, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, CW, CH); /* one fill over the whole picture: a fill that keeps only what it covers wipes everything outside its own rectangle */
      return c; };
    // ---- a lip: the nose of a ledge. The corner where the flat ground breaks into the cliff is at (LX0, LY0); water is to the left
    const LW = 6.4 * PX, LH = 4.6 * PX, LX0 = 3.2 * PX, LY0 = 1.2 * PX;
    const lip = (style, k) => { seed = 4421 + k * 171 + style.length * 31; const c = mk(LW, LH), x = c.getContext('2d'), reach = (1.3 + rnd() * 1.3) * PX, thick = (1.0 + rnd() * 0.8) * PX, droop = (0.05 + rnd() * 0.22) * PX, tipT = (0.16 + rnd() * 0.2) * PX;
      const tx = LX0 - reach, ty = LY0 + droop, top = [[CWr(), LY0 - 4]]; function CWr() { return LW; }
      const nT = 14, topP = [], botP = []; for (let i = 0; i <= nT; i++) { const t = i / nT, px = LW - (LW - tx) * t, sag = droop * Math.max(0, (t - 0.45) / 0.55) ** 1.6; topP.push([px, LY0 + sag + (rnd() - 0.5) * (style === 'reef' ? 7 : 3) * (t > 0.3 ? 1 : 0)]); }
      for (let i = 0; i <= nT; i++) { const t = i / nT, px = tx + (LX0 + PX * 0.5 - tx) * t, th = tipT + (thick - tipT) * t ** (style === 'column' ? 0.6 : 1.5); botP.push([px, ty + th + (rnd() - 0.5) * 8 + (style === 'column' ? (Math.floor(t * 4) % 2) * 7 : 0)]); }
      const shape = () => { x.beginPath(); x.moveTo(LW, LY0 - 2); for (const q of topP.slice(1)) x.lineTo(q[0], q[1]); x.lineTo(tx - 2, ty + tipT * 0.5); for (const q of botP) x.lineTo(q[0], q[1]); x.lineTo(LX0 + PX * 0.9, LH); x.lineTo(LW, LH); x.closePath(); };
      shape(); const g = x.createLinearGradient(0, LY0, 0, LY0 + thick * 1.6); g.addColorStop(0, '#a2a29c'); g.addColorStop(0.3, '#74746f'); g.addColorStop(1, '#3a3a39'); x.fillStyle = g; x.fill(); x.save(); x.clip();
      for (let i = 0; i < 46; i++) { const px = tx + rnd() * (LW - tx), py = LY0 + rnd() * (LH - LY0), s = 2 + rnd() * 6; x.fillStyle = rnd() < 0.5 ? `rgba(8,8,8,${0.06 + rnd() * 0.08})` : `rgba(232,232,224,${0.04 + rnd() * 0.06})`; blot(x, px, py, s, 5); }
      if (style === 'column') for (let px = tx + rnd() * 20; px < LW; px += (0.3 + rnd() * 0.45) * PX) { x.fillStyle = 'rgba(8,8,8,0.55)'; x.fillRect(px, LY0 + 3, 2, LH); x.fillStyle = 'rgba(232,232,224,0.14)'; x.fillRect(px + 2, LY0 + 3, 1.4, LH); } /* the columns it is made of, seen end on in its broken face */
      else for (let i = 0; i < 5; i++) { const y = LY0 + (0.16 + i * 0.2 + rnd() * 0.1) * thick; x.strokeStyle = 'rgba(8,8,8,0.34)'; x.lineWidth = 1 + rnd(); x.beginPath(); x.moveTo(tx, y + droop * 0.5); for (let q = 1; q <= 8; q++) { if (rnd() < 0.18) { x.stroke(); x.beginPath(); x.moveTo(tx + (LW - tx) * q / 8, y + (rnd() - 0.5) * 7); continue; } x.lineTo(tx + (LW - tx) * q / 8, y + droop * 0.5 * (1 - q / 8) + (rnd() - 0.5) * 7); } x.stroke(); } /* its beds */
      { const u = x.createLinearGradient(0, ty + tipT * 0.6, 0, ty + thick * 1.5); u.addColorStop(0, 'rgba(3,3,4,0)'); u.addColorStop(0.5, 'rgba(3,3,4,0.5)'); u.addColorStop(1, 'rgba(3,3,4,0.82)'); x.fillStyle = u; x.fillRect(0, ty, LW, LH); } /* the underside goes back into the wall in shadow */
      x.restore();
      x.strokeStyle = 'rgba(244,244,236,0.8)'; x.lineWidth = 2.6; x.lineJoin = 'round'; x.beginPath(); topP.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke(); /* silt along its top */
      for (let i = 0; i < 16; i++) { const q = topP[1 + (rnd() * (nT - 1) | 0)]; x.fillStyle = `rgba(238,238,230,${0.4 + rnd() * 0.35})`; x.beginPath(); x.ellipse(q[0] + rnd() * 14, q[1] - 1, 3 + rnd() * 7, 1 + rnd() * 1.8, 0, 0, 6.283); x.fill(); }
      x.strokeStyle = 'rgba(5,5,6,0.75)'; x.lineWidth = 1.8; x.beginPath(); botP.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke();
      for (let i = 0; i < (style === 'reef' ? 5 : 2); i++) { const q = botP[2 + (rnd() * 8 | 0)], L = (0.15 + rnd() * 0.5) * PX; x.strokeStyle = 'rgba(30,30,28,0.8)'; x.lineWidth = 1.4 + rnd() * 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(q[0], q[1] - 1); x.quadraticCurveTo(q[0] + (rnd() - 0.5) * 8, q[1] + L * 0.6, q[0] + (rnd() - 0.5) * 10, q[1] + L); x.stroke(); } /* what hangs under it */
      // melts into the ground to the right and below
      x.globalCompositeOperation = 'destination-in'; let m = x.createLinearGradient(0, 0, LW, 0); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop((LX0 + PX * 1.2) / LW, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = m; x.fillRect(0, 0, LW, LH);
      m = x.createLinearGradient(0, 0, 0, LH); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(Math.min(0.98, (LY0 + thick * 1.1) / LH), 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = m; x.fillRect(0, 0, LW, LH); const c2 = c;
      return c2; };
    for (const st of ['reef', 'column', 'flute']) { index.f[st] = 4; index.l[st] = 3; for (let k = 0; k < 4; k++) files[st + '_f' + k] = face(st, k).toDataURL('image/webp', 0.92); for (let k = 0; k < 3; k++) files[st + '_l' + k] = lip(st, k).toDataURL('image/webp', 0.92); }
    index.fw = CW; index.fh = CH; index.lw = LW; index.lh = LH; index.lx0 = LX0; index.ly0 = LY0; return { files, index }; });
  let kb = 0; for (const k in res.files) { const buf = Buffer.from(res.files[k].split(',')[1], 'base64'); kb += buf.length; fs.writeFileSync(path.join(out, k + '.webp'), buf); }
  res.index.v = Date.now().toString(36); fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(res.index)); console.log(Object.keys(res.files).length, 'pictures', Math.round(kb / 1024), 'KB'); await b.close(); })();
