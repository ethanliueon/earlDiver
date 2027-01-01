// (10.8.0) The renderer's places and things: the wreck, the story's and the deep's places, vents, things to pick up,
// lanterns, signs, the east cliff and its keeper (a part of js/render.js, put back on the Renderer there; moved here by
// tools/move_methods.cjs).
import { drawShipwreck, drawVentChimney } from './scenery_draw.js';
import { sampleTable, TAU } from './util.js';
import { drawOrigins } from './origins.js';
import { STATION_TOP, drawStation } from './station_draw.js';
import { drawHaul } from './haul.js';
import { CANYON, ANGLER, AREA2, SIGN, KEEPER } from './world.js';
import { TABLE, drawTable, LURE } from './oldone.js';
import { pictureOf } from './catalog.js';
import { SPECIES_BY_ID } from './species.js';
import { drawSpecies } from './creatures_draw.js';
import { veiled } from './temple.js';
import { keeperPicture } from './keeper_art.js';
import { FLOOR_COL, drawWhaleFall, OLD_ROCK } from './render.js';
import { viewTop } from './view.js';

const WRECK_IM = {};
function wreckPics() {
  for (const k of ['ship', 'mud'])
    if (!WRECK_IM[k]) {
      WRECK_IM[k] = new Image();
      WRECK_IM[k].src = `assets/wreck/${k}.webp`;
    }
  const a = WRECK_IM.ship,
    b = WRECK_IM.mud;
  return a.complete && a.naturalWidth && b.complete && b.naturalWidth ? WRECK_IM : null;
}
const VENT_IM = [];
function ventPic(i) {
  let im = VENT_IM[i];
  if (!im) {
    im = VENT_IM[i] = new Image();
    im.src = `assets/vent/chimney${i}.webp`;
  }
  return im.complete && im.naturalWidth ? im : null;
}
export const places = {
  // The wrecks are detailed paintings (see scenery_draw.js), made once at a generous resolution and
  // reused; made again only if the camera zooms in well past it.
  drawWreck(ctx, w, S, Sy, ppm) {
    let C = w._spr;
    if (!C || ppm > C.bp * 1.3 || (C.stand && wreckPics())) {
      const bp = Math.min(Math.max(ppm, 24) * 1.2, 72, 4096 / (1.3 * w.len));
      const L = w.len * bp,
        H = L * 0.13;
      const ox = -L * 0.7,
        oy = -H * 4.4,
        cw = Math.ceil(L * 1.3),
        ch = Math.ceil(H * 4.9);
      const c = C && C.c.width === cw && C.c.height === ch ? C.c : document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      const x = c.getContext('2d');
      x.clearRect(0, 0, cw, ch);
      x.translate(-ox, -oy);
      // (10.12.0, the sheet of old-style assets) the wreck is a solid now, modelled and baked (tools/bake_wreck.py) into the
      // frame the painter drew in; its mud bank is baked apart in pale grey and laid in the floor's colour for this depth.
      // The painting stands in until both pictures are in (`stand`), then the picture is made again.
      const WK = wreckPics(),
        silt = sampleTable(FLOOR_COL, w.y);
      if (WK) {
        x.imageSmoothingQuality = 'high';
        x.drawImage(WK.ship, ox, oy, L * 1.3, H * 4.9);
        const m = document.createElement('canvas');
        m.width = cw;
        m.height = ch;
        const q = m.getContext('2d');
        q.drawImage(WK.mud, 0, 0, cw, ch);
        q.globalCompositeOperation = 'multiply';
        q.fillStyle = `rgb(${Math.min(255, silt[0] * 1.5) | 0},${Math.min(255, silt[1] * 1.5) | 0},${Math.min(255, silt[2] * 1.5) | 0})`;
        q.fillRect(0, 0, cw, ch);
        q.globalCompositeOperation = 'destination-in';
        q.drawImage(WK.mud, 0, 0, cw, ch);
        x.drawImage(m, ox, oy, cw, ch);
        m.width = m.height = 0;
      } else drawShipwreck(x, L, w.x * 0.37 + w.len, silt);
      C = w._spr = { c, bp, ox, oy, cw, ch, stand: !WK };
    }
    const k = ppm / C.bp;
    ctx.save();
    ctx.translate(S(w.x), Sy(w.y + w.len * 0.03));
    ctx.rotate(w.tilt);
    ctx.drawImage(C.c, C.ox * k, C.oy * k, C.cw * k, C.ch * k);
    ctx.restore();
  },

  // (7.37.0, owner) the main quest's things in the world (docs/PLAN_STORY.md, the places), drawn in the world pass so the
  // water's light falls on them: June's guideline still tied into the deep wreck (and, while her tin is there, its glint in
  // the hatch); Kade's survey beacon on the plain by the whale fall (a tripod sunk in the ooze, a battery drum with the
  // station's 7, a transducer dome, a slow red pinger); the cage hanging under Station 7's deck on its chains (its door
  // shut after the end); and the marks over whoever has something for him: a bone "!" (a job) or "?" (a job to hand back)
  drawStoryPlaces(g, ctx, S, Sy, ppm, t, inView) {
    // (8.2.0) Origins: its places and people (js/origins.js); what follows was the earlier story's
    return drawOrigins(this, g, ctx, S, Sy, ppm, t, inView);
    // eslint-disable-next-line no-unreachable
    const W = g.world,
      P = g.profile,
      story = (P && P.story) || {};
    const rope = (pts, w, col) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1, ppm * w);
      ctx.lineCap = 'round';
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(S(x), Sy(y)) : ctx.moveTo(S(x), Sy(y))));
      ctx.stroke();
    };
    // June's line: from a cleat on the wreck's rail down into its torn hatch, sagging, furred with growth
    const wk = W.wrecks && W.wrecks[1];
    if (wk && inView(wk.x, wk.y, 40)) {
      const a = [wk.x - wk.len * 0.18, wk.y - 6.2],
        b = [wk.x + 1.5, wk.y - 2.2],
        pts = [];
      for (let i = 0; i <= 16; i++) {
        const u = i / 16;
        pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * 1.4 + Math.sin(u * 9 + t * 0.3) * 0.04]);
      }
      rope(pts, 0.07, 'rgba(30,28,22,0.9)');
      rope(pts, 0.04, 'rgba(170,160,132,0.85)');
      for (let i = 2; i < 16; i += 3) {
        const [px, py] = pts[i];
        ctx.fillStyle = 'rgba(120,112,86,0.6)';
        ctx.fillRect(S(px) - 1, Sy(py) - 1, 2, 3);
      } // growth on it
      ctx.fillStyle = 'rgba(40,36,28,0.95)';
      ctx.fillRect(S(a[0]) - ppm * 0.18, Sy(a[1]) - ppm * 0.06, ppm * 0.36, ppm * 0.14); // the cleat
      if (P && P.quests && !story.tin && !story.tag && !story.ended) {
        const k = 0.55 + 0.45 * Math.sin(t * 1.3);
        ctx.fillStyle = `rgba(214,206,180,${(0.5 * k).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(S(b[0]) - ppm * 0.25, Sy(b[1]) + ppm * 0.1);
        ctx.lineTo(S(b[0]) + ppm * 0.25, Sy(b[1]) - ppm * 0.02);
        ctx.lineTo(S(b[0]) + ppm * 0.18, Sy(b[1]) + ppm * 0.08);
        ctx.closePath();
        ctx.fill();
      }
    } // the tin's edge catching the lamp
    // Kade's beacon
    if (W.whaleFall) {
      const bx = W.whaleFall.x - 30,
        by = W.floorAt(bx) + 0.25;
      if (inView(bx, by, 20)) {
        const X = (dx) => S(bx + dx),
          Y = (dy) => Sy(by + dy),
          m = ppm;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#2a2a26';
        ctx.lineWidth = Math.max(1.5, m * 0.12);
        for (const [fx, tx] of [
          [-1.3, -0.35],
          [1.4, 0.35],
          [0.2, 0.05]
        ]) {
          ctx.beginPath();
          ctx.moveTo(X(fx), Y(0));
          ctx.lineTo(X(tx), Y(-1.9));
          ctx.stroke();
        } // three legs, sunk in the ooze
        ctx.strokeStyle = 'rgba(150,146,130,0.35)';
        ctx.lineWidth = Math.max(1, m * 0.04);
        ctx.beginPath();
        ctx.moveTo(X(-1.3) + 1, Y(0));
        ctx.lineTo(X(-0.35) + 1, Y(-1.9));
        ctx.stroke();
        const dg = ctx.createLinearGradient(X(-0.6), 0, X(0.6), 0);
        dg.addColorStop(0, '#24262a');
        dg.addColorStop(0.45, '#5a5c58');
        dg.addColorStop(1, '#2a2c2e');
        ctx.fillStyle = dg;
        ctx.fillRect(X(-0.55), Y(-3.1), m * 1.1, m * 1.3); // the battery drum
        ctx.fillStyle = 'rgba(16,16,16,0.8)';
        ctx.fillRect(X(-0.55), Y(-2.65), m * 1.1, m * 0.06);
        ctx.fillRect(X(-0.55), Y(-2.15), m * 1.1, m * 0.06); // its bands
        ctx.fillStyle = 'rgba(110,60,30,0.5)';
        for (let i = 0; i < 4; i++) ctx.fillRect(X(-0.45 + i * 0.27), Y(-2.6), m * 0.05, m * (0.3 + (i % 2) * 0.35)); // rust weeping
        ctx.strokeStyle = 'rgba(200,192,170,0.6)';
        ctx.lineWidth = Math.max(1, m * 0.035);
        ctx.beginPath();
        ctx.arc(X(0), Y(-2.42), m * 0.17, 0, TAU);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(X(-0.07), Y(-2.52));
        ctx.lineTo(X(0.08), Y(-2.52));
        ctx.lineTo(X(-0.03), Y(-2.3));
        ctx.stroke(); // the 7 in its ring
        const hg = ctx.createRadialGradient(X(-0.1), Y(-3.35), 1, X(0), Y(-3.2), m * 0.45);
        hg.addColorStop(0, '#8a8c86');
        hg.addColorStop(1, '#202224');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.ellipse(X(0), Y(-3.1), m * 0.42, m * 0.32, 0, Math.PI, 0);
        ctx.fill(); // the transducer dome
        const on = (t * 0.5) % 1 < 0.08;
        ctx.fillStyle = on ? 'rgba(210,60,40,0.95)' : 'rgba(80,24,18,0.9)';
        ctx.beginPath();
        ctx.arc(X(0.55), Y(-3.25), Math.max(1.5, m * 0.07), 0, TAU);
        ctx.fill(); /* the pinger, a slow red blink */
      }
    }
    // the cage under Station 7
    const St = W.station;
    if (St && inView(St.x, St.y - 26, 20)) {
      const X = (dx) => S(St.x + dx),
        Y = (dy) => Sy(St.y + dy),
        m = ppm,
        cx = -7.5,
        top = -STATION_TOP + 3.6,
        bot = top + 3.4,
        hw = 1.5,
        shut = !!story.ended;
      rope(
        [
          [St.x + cx - 1.1, St.y - STATION_TOP],
          [St.x + cx - 1.0, St.y + top]
        ],
        0.05,
        'rgba(26,26,24,0.95)'
      );
      rope(
        [
          [St.x + cx + 1.1, St.y - STATION_TOP],
          [St.x + cx + 1.0, St.y + top]
        ],
        0.05,
        'rgba(26,26,24,0.95)'
      ); // its chains
      ctx.fillStyle = 'rgba(8,10,12,0.55)';
      ctx.fillRect(X(cx - hw), Y(top), m * hw * 2, m * (bot - top)); // its dark inside
      ctx.strokeStyle = '#3a3c38';
      ctx.lineWidth = Math.max(1.5, m * 0.1);
      ctx.strokeRect(X(cx - hw), Y(top), m * hw * 2, m * (bot - top)); // its frame
      ctx.lineWidth = Math.max(1, m * 0.05);
      ctx.strokeStyle = 'rgba(70,72,66,0.95)';
      for (let i = 1; i < 6; i++) {
        const xx = cx - hw + (hw * 2 * i) / 6;
        ctx.beginPath();
        ctx.moveTo(X(xx), Y(top));
        ctx.lineTo(X(xx), Y(bot));
        ctx.stroke();
      } // its bars
      ctx.strokeStyle = 'rgba(160,156,140,0.3)';
      ctx.lineWidth = Math.max(1, m * 0.03);
      ctx.beginPath();
      ctx.moveTo(X(cx - hw), Y(top) + 1);
      ctx.lineTo(X(cx + hw), Y(top) + 1);
      ctx.stroke();
      ctx.fillStyle = 'rgba(110,60,30,0.45)';
      for (let i = 0; i < 5; i++) ctx.fillRect(X(cx - hw + 0.3 + i * 0.55), Y(top), m * 0.04, m * (0.4 + (i % 3) * 0.3)); // rust
      if (!shut) {
        ctx.strokeStyle = 'rgba(60,62,58,0.9)';
        ctx.lineWidth = Math.max(1, m * 0.06);
        ctx.beginPath();
        ctx.moveTo(X(cx - hw), Y(bot));
        ctx.lineTo(X(cx - hw - 1.2), Y(bot + 0.9));
        ctx.stroke();
      } // its door hanging open beneath
    }
    // the marks over the people (main.js storyTick sets g.storyMarks): a bone "!" or "?", easing in and out slowly
    for (const mk of g.storyMarks || []) {
      if (!inView(mk.x, mk.y, 10)) continue;
      const k = 0.75 + 0.25 * Math.sin(t * 1.6),
        fs = Math.max(14, ppm * 1.3);
      ctx.save();
      ctx.font = `700 ${fs.toFixed(0)}px "Alegreya SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillText(mk.k, S(mk.x) + 1.5, Sy(mk.y) + 2);
      ctx.fillStyle = `rgba(232,222,196,${k.toFixed(3)})`;
      ctx.fillText(mk.k, S(mk.x), Sy(mk.y));
      ctx.restore();
    }
  },

  drawDeepPlaces(g, ctx, S, Sy, ppm, t, inView) {
    const W = g.world;
    this.escaW = null;
    const B = W.brine;
    if (B && inView((B.x0 + B.x1) / 2, B.y, 40)) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(S(B.x0 - 2), Sy(B.y));
      for (let x = B.x0 - 2; x <= B.x1 + 2; x += 0.5) ctx.lineTo(S(x), Sy(Math.max(B.y, W.floorAt(x))));
      ctx.lineTo(S(B.x1 + 2), Sy(B.y));
      ctx.closePath();
      const gr = ctx.createLinearGradient(0, Sy(B.y), 0, Sy(B.y + 8));
      gr.addColorStop(0, 'rgba(40,52,66,0.96)');
      gr.addColorStop(1, 'rgba(10,14,20,0.98)');
      ctx.fillStyle = gr;
      ctx.fill();
      // (10.4.0, owner: "the bottom of the brine pool can look a bit different than normal bottoms") its floor is a crust of
      // salt: pale and broken, thicker in the hollows, with crystals standing out of it in a few uneven clumps, and the
      // strongbox it has kept lying at its middle until he has had it. Seen only where a lamp finds it.
      {
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        const fy = (x) => W.floorAt(x),
          pathF = (off, jit) => {
            ctx.beginPath();
            for (let x = B.x0 + 1; x <= B.x1 - 1; x += 0.5) {
              const y = Sy(fy(x) + off + (jit ? Math.sin(x * 3.1) * 0.05 + Math.sin(x * 0.83) * 0.08 : 0));
              x === B.x0 + 1 ? ctx.moveTo(S(x), y) : ctx.lineTo(S(x), y);
            }
          };
        pathF(0.12, 1);
        ctx.strokeStyle = 'rgba(196,204,198,0.5)';
        ctx.lineWidth = Math.max(2, 0.42 * ppm);
        ctx.stroke();
        pathF(-0.04, 1);
        ctx.strokeStyle = 'rgba(232,238,232,0.42)';
        ctx.lineWidth = Math.max(1, 0.1 * ppm);
        ctx.setLineDash([ppm * 1.7, ppm * 0.5, ppm * 0.6, ppm * 0.9]);
        ctx.stroke();
        ctx.setLineDash([]);
        for (let k = 0; k < 26; k++) {
          const h1 = Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1,
            h2 = Math.abs(Math.sin(k * 78.233) * 12543.853) % 1,
            cl = B.x0 + 4 + ((((k / 5) | 0) * 0.213) % 1) * (B.x1 - B.x0 - 8),
            x = cl + (h1 - 0.5) * 3.4,
            hgt = (0.1 + 0.3 * h2) * ppm,
            wd = hgt * (0.28 + 0.25 * h1),
            px = S(x),
            py = Sy(fy(x) + 0.02),
            lean = (h2 - 0.5) * 0.5;
          ctx.fillStyle = `rgba(226,234,230,${(0.3 + 0.35 * h1).toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(px - wd, py);
          ctx.lineTo(px + lean * hgt - wd * 0.2, py - hgt);
          ctx.lineTo(px + lean * hgt + wd * 0.5, py - hgt * 0.86);
          ctx.lineTo(px + wd, py);
          ctx.closePath();
          ctx.fill();
        }
        const P1 = g.profile || (g.getProfile && g.getProfile());
        if (!(P1 && P1.brineBox)) {
          const im =
            this._brineBox ||
            (this._brineBox = Object.assign(new Image(), {
              src: pictureOf('chest', { id: 'chest_strongbox', look: 'strongbox', rarity: 'exotic', kind: 'chest' }, 240, 160, true)
            }));
          if (im.complete && im.naturalWidth) {
            const bxm = (B.x0 + B.x1) / 2,
              w = 1.9 * ppm,
              h2 = (w * 160) / 240;
            ctx.globalAlpha = 0.9;
            ctx.drawImage(im, S(bxm) - w / 2, Sy(fy(bxm)) - h2 * 0.78, w, h2);
            ctx.globalAlpha = 1;
          }
        }
        ctx.restore();
      }
      // its surface: a still, mirror-like line with slow ripples, and a rim of dead things
      ctx.strokeStyle = 'rgba(170,195,220,0.45)';
      ctx.lineWidth = Math.max(1, ppm * 0.06);
      ctx.beginPath();
      for (let x = B.x0 - 1; x <= B.x1 + 1; x += 0.5) {
        const y = Sy(B.y) + Math.sin(x * 0.9 + t * 0.6) * ppm * 0.04;
        x === B.x0 - 1 ? ctx.moveTo(S(x), y) : ctx.lineTo(S(x), y);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(200,190,160,0.35)';
      for (let k = 0; k < 14; k++) {
        const x = B.x0 + ((k * 37.3) % (B.x1 - B.x0));
        ctx.beginPath();
        ctx.ellipse(S(x), Sy(B.y) - ppm * 0.05, ppm * 0.18, ppm * 0.05, 0, 0, TAU);
        ctx.fill();
      }
      // slow ripples just under the surface, and the shimmering haze where brine meets seawater
      ctx.strokeStyle = 'rgba(150,175,200,0.14)';
      ctx.lineWidth = Math.max(1, ppm * 0.03);
      for (let r = 1; r <= 3; r++) {
        ctx.beginPath();
        for (let x = B.x0; x <= B.x1; x += 0.5) {
          const y = Sy(B.y + r * 0.35) + Math.sin(x * 0.6 - t * 0.4 + r) * ppm * 0.06;
          x === B.x0 ? ctx.moveTo(S(x), y) : ctx.lineTo(S(x), y);
        }
        ctx.stroke();
      }
      const hz = ctx.createLinearGradient(0, Sy(B.y - 1.2), 0, Sy(B.y));
      hz.addColorStop(0, 'rgba(140,165,190,0)');
      hz.addColorStop(1, `rgba(140,165,190,${(0.12 + 0.04 * Math.sin(t * 0.7)).toFixed(3)})`);
      ctx.fillStyle = hz;
      ctx.fillRect(S(B.x0), Sy(B.y - 1.2), (B.x1 - B.x0) * ppm, ppm * 1.2);
      // the shore: a thick ring of mussels living off the seep, and white bacterial mats
      for (let k = 0; k < 110; k++) {
        const end = k % 2,
          x = end ? B.x1 - 1.5 + ((k * 0.731) % 4) : B.x0 - 2.5 + ((k * 0.613) % 4),
          y = Math.min(W.floorAt(x), B.y + 0.1) - ((k * 0.37) % 0.5);
        ctx.fillStyle = k % 4 ? '#17151b' : '#2b2a35';
        ctx.beginPath();
        ctx.ellipse(S(x), Sy(y), ppm * 0.08, ppm * 0.15, -0.6 + (k % 7) * 0.2, 0, TAU);
        ctx.fill();
        if (k % 3 === 0) {
          ctx.fillStyle = 'rgba(160,170,190,0.35)';
          ctx.beginPath();
          ctx.arc(S(x) - ppm * 0.02, Sy(y) - ppm * 0.06, ppm * 0.03, 0, TAU);
          ctx.fill();
        }
      }
      ctx.fillStyle = 'rgba(232,232,222,0.4)';
      for (const xs of [B.x0 - 4, B.x0 - 3.2, B.x1 + 2.4, B.x1 + 3.4]) {
        ctx.beginPath();
        ctx.ellipse(S(xs), Sy(W.floorAt(xs)) - ppm * 0.04, ppm * 0.9, ppm * 0.12, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
    const F = W.whaleFall;
    if (F && inView(F.x, F.y, 50)) drawWhaleFall(ctx, S, Sy, ppm, F); // (7.0.6; 7.36.0 the picture, in the world pass, before the sub)
    const P = W.seep;
    if (P && inView(P.x, P.y, 30)) {
      // a cold seep: white bacterial mats, a black bed of mussels, methane bubbling out of the mud
      ctx.save();
      for (let k = 0; k < 7; k++) {
        const x = P.x + (k - 3) * 2.2 + Math.sin(k * 3.1) * 0.8;
        ctx.fillStyle = k % 2 ? 'rgba(235,235,225,0.55)' : 'rgba(250,200,120,0.4)';
        ctx.beginPath();
        ctx.ellipse(S(x), Sy(W.floorAt(x)) - ppm * 0.05, ppm * 1.2, ppm * 0.18, 0, 0, TAU);
        ctx.fill();
      }
      for (let k = 0; k < 90; k++) {
        // mussels in clumps, stacked on one another, a glint on some shells
        const clump = Math.floor(k / 15),
          x = P.x - 6 + clump * 2.1 + ((k * 0.731) % 1.4),
          y = W.floorAt(x) - ((k * 0.37) % 0.45);
        ctx.fillStyle = k % 3 ? '#16141a' : '#2a2836';
        ctx.beginPath();
        ctx.ellipse(S(x), Sy(y) - ppm * 0.08, ppm * 0.09, ppm * 0.16, -0.4 + (k % 5) * 0.2, 0, TAU);
        ctx.fill();
        if (k % 4 === 0) {
          ctx.fillStyle = 'rgba(150,160,185,0.35)';
          ctx.beginPath();
          ctx.arc(S(x) - ppm * 0.02, Sy(y) - ppm * 0.14, ppm * 0.03, 0, TAU);
          ctx.fill();
        }
      }
      ctx.fillStyle = 'rgba(200,220,235,0.5)';
      for (let k = 0; k < 18; k++) {
        const q = (t * 0.12 + k / 18 + P.phase) % 1,
          x = P.x + Math.sin(k * 5.3) * 4 + Math.sin(q * 9 + k) * 0.4;
        ctx.beginPath();
        ctx.arc(S(x), Sy(W.floorAt(P.x + Math.sin(k * 5.3) * 4) - q * 30), Math.max(1, ppm * (0.05 + q * 0.06)), 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
    // (3.0.0) the research station on the seamount's summit (station_draw.js)
    const St = W.station;
    if (St && inView(St.x, St.y - 18, 34)) {
      ctx.save();
      drawStation(
        ctx,
        (dx) => S(St.x + dx),
        (dy) => Sy(St.y + dy),
        ppm,
        t,
        true,
        g.kadeWin || null,
        {
          veil: this.veilFor(St.y - STATION_TOP),
          floor: (dx) => g.world.floorAt(St.x + dx) - St.y
        } /* (10.0.0) seen through its water, cut off along the real ground */
      );
      ctx.restore();
    }
    // (10.0.0, owner) Dave's Haul, the squid hunters' camp on its terrace: one baked solid picture (js/haul.js,
    // tools/bake_haul.py); it was a mustard boiler painted here in flat shapes, with a life ring and a string of bulbs
    if (W.dave && inView(W.dave.x, W.dave.y - 4, 26)) drawHaul(this, ctx, g, S, Sy, ppm, t);
    // the canyon's current: silt streaming down and out toward the deep
    const cx = (CANYON.x0 + CANYON.x1) / 2;
    if (inView(cx, this.cam.y, 80) && this.cam.y > CANYON.top - 40) {
      // (7.7.2, owner) silt, not lines: each a fine grain with a short tail fading behind it, wobbling as it drifts, and
      // seen only where there is light (the long even strokes of before read as streaks on the screen)
      ctx.save();
      ctx.lineCap = 'round';
      for (let k = 0; k < 46; k++) {
        const q = (t * 0.05 * (0.7 + ((k * 0.137) % 0.6)) + k * 0.6180339) % 1;
        const x = CANYON.x1 - q * (CANYON.x1 - CANYON.x0),
          y = viewTop(this.cam) + ((k * 0.381966 + q * 0.12) % 1) * this.cam.h + Math.sin(t * 0.7 + k) * 0.25;
        if (y < CANYON.top || y > W.floorAt(x) - 1) continue;
        const lit = this.litAt ? this.litAt(x, y) : 1;
        if (lit < 0.08) continue;
        const a = Math.min(1, lit) * Math.min(1, q * 8, (1 - q) * 8),
          X = S(x),
          Y = Sy(y),
          tl = 0.35 * ppm,
          ty = -0.1 * ppm;
        const gr = ctx.createLinearGradient(X, Y, X + tl, Y + ty);
        gr.addColorStop(0, `rgba(196,186,156,${(0.22 * a).toFixed(3)})`);
        gr.addColorStop(1, 'rgba(196,186,156,0)');
        ctx.strokeStyle = gr;
        ctx.lineWidth = Math.max(1, 0.035 * ppm);
        ctx.beginPath();
        ctx.moveTo(X, Y);
        ctx.lineTo(X + tl, Y + ty);
        ctx.stroke();
      }
      ctx.restore();
    }
    // the old one: a giant anglerfish filling the back of the cave, her lure hanging at its mouth
    if (inView(ANGLER.x, ANGLER.y, 30)) {
      // (9.13.6, owner: "only its face and eyes show, its body in the rock") the legend's own drawing, larger, set back so
      // its jaws stay over the table, and the cave's wall over everything behind its eye (tools/bake_oldone_rock.py)
      const OX = -2.3,
        sp = SPECIES_BY_ID[100],
        L = 17 * ppm,
        bob = Math.sin(t * 0.35) * 0.25,
        fx = S(ANGLER.x + OX),
        fy = Sy(ANGLER.y + bob);
      const OA = g.oldAct || {},
        OK = this.oldK || (this.oldK = { lift: 0, close: 0, look: 0 });
      for (const q of ['lift', 'close', 'look'])
        OK[q] +=
          ((OA[q] || 0) - OK[q]) *
          0.035; /* (10.0.0, owner) it never speaks: in the story its eye fixes on him, its lure lifts and points, its eye closes (g.oldAct, eased here) */
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(-1, 1);
      const r = drawSpecies(ctx, sp, L, t * 0.25, 0.1, 0);
      ctx.restore();
      {
        // its eye: now and then a slow blink, a lid of its own dark skin coming down over the light and lifting again
        const ph = (t + 3.1) % 13.5,
          k = Math.max(OK.close, OK.look > 0.05 ? 0 : ph < 0.22 ? ph / 0.22 : ph < 0.36 ? 1 : ph < 0.66 ? 1 - (ph - 0.36) / 0.3 : 0);
        if (k > 0) {
          const ex = fx + 0.2855 * L,
            ey = fy - 0.1715 * L,
            er = 0.036 * L;
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(ex, ey, er, er, 0, 0, TAU);
          ctx.clip();
          ctx.fillStyle = '#15110e';
          ctx.beginPath();
          ctx.ellipse(ex, ey - er + er * 2 * k - er, er * 1.1, er * 1.05, 0, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
      }
      {
        const im = OLD_ROCK;
        if (im.complete && im.naturalWidth) ctx.drawImage(veiled(this, im, ANGLER.y), fx - 0.66 * L, Sy(ANGLER.y) - 0.95 * L, 1.56 * L, 1.61 * L);
      }
      (this.origLights || (this.origLights = [])).push({
        x: fx + 0.2855 * L,
        y: fy - 0.1715 * L,
        r: (9 + 3 * OK.look) * ppm,
        col: [150, 196, 214],
        a: (0.42 + 0.3 * OK.look) * (1 - 0.85 * OK.close)
      }); /* (9.13.6) its eye's glow lights the face and the lip of stone round it */
      if (r && r[0]) {
        // (6.1.4) her lure trails out on a long thin stalk and hangs at the cave's mouth over the west end of her table,
        // swaying slowly, so its light is the first thing seen coming in, and it lights what she has laid out
        const hx = ANGLER.x + OX + (r[0][0] / ppm) * -1,
          hy = ANGLER.y + bob + r[0][1] / ppm,
          sw = Math.sin(t * 0.4) * 0.5,
          sw2 = Math.sin(t * 0.27 + 1) * 0.3;
        const ex = LURE.x + sw * (1 - OK.lift) + OK.lift * 2.4,
          ey = LURE.y + sw2 * (1 - OK.lift) - OK.lift * 3.1; /* lifted, it swings east and up and goes still */
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(18,16,14,0.9)';
        ctx.lineWidth = Math.max(1.2, 0.14 * ppm);
        ctx.beginPath();
        ctx.moveTo(S(hx), Sy(hy));
        ctx.bezierCurveTo(S(hx + 4), Sy(hy - 5), S(ex - 3), Sy(ey - 8), S(ex), Sy(ey - 0.4));
        ctx.stroke();
        ctx.strokeStyle = 'rgba(150,200,210,0.18)';
        ctx.lineWidth = Math.max(0.6, 0.05 * ppm);
        ctx.stroke(); // a wet sheen along it
        const R0 = 0.42 * ppm,
          bg = ctx.createRadialGradient(S(ex) - R0 * 0.3, Sy(ey) - R0 * 0.3, 0, S(ex), Sy(ey), R0);
        bg.addColorStop(0, 'rgba(238,240,224,1)');
        bg.addColorStop(0.45, 'rgba(188,210,194,0.95)');
        bg.addColorStop(1, 'rgba(70,92,84,0.9)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.ellipse(S(ex), Sy(ey), R0 * 0.85, R0, 0, 0, TAU);
        ctx.fill(); // the bulb
        ctx.fillStyle = 'rgba(20,18,16,0.85)';
        ctx.beginPath();
        ctx.ellipse(S(ex), Sy(ey - 0.36), R0 * 0.4, R0 * 0.22, 0, 0, TAU);
        ctx.fill(); // where it joins the stalk
        ctx.strokeStyle = 'rgba(200,220,206,0.45)';
        ctx.lineWidth = Math.max(0.5, 0.04 * ppm);
        for (const k of [-1, 0, 1]) {
          ctx.beginPath();
          ctx.moveTo(S(ex + k * 0.12), Sy(ey + 0.38));
          ctx.quadraticCurveTo(S(ex + k * 0.3 + sw * 0.2), Sy(ey + 0.9), S(ex + k * 0.25), Sy(ey + 1.3));
          ctx.stroke();
        } // its fine filaments
        ctx.restore();
        this.escaW = { x: ex, y: ey };
        (this.origLights || (this.origLights = [])).push({
          x: S(ex),
          y: Sy(ey),
          r: 12 * ppm,
          col: [196, 222, 220],
          a: 0.5
        }); /* (9.13.6) its lure lights its own face and the stone round it: a real light in the light map */
      }
    }
    // (3.0.0) her table, below her mouth, and what lies on it
    if (inView(TABLE.x0 + 10, TABLE.y, 30)) drawTable(ctx, S, Sy, ppm, t, g.profile, pictureOf, g.oldHover);
  },

  drawVent(ctx, v, S, Sy, ppm, t) {
    const x = S(v.x),
      y = Sy(v.y),
      h = v.h * ppm;
    let C = v._spr;
    if (!C || ppm > C.bp * 1.3 || (C.stand && ventPic(v.h < 7 ? 0 : v.h < 11 ? 1 : 2))) {
      const bp = Math.min(Math.max(ppm, 24) * 1.2, 80);
      const hh = v.h * bp,
        ww = bp * 1.1,
        ox = -ww * 2,
        oy = -hh * 1.4,
        cw = Math.ceil(ww * 4),
        ch = Math.ceil(hh * 1.4 + ww * 0.7);
      const c = document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      const g2 = c.getContext('2d');
      g2.translate(-ox, -oy);
      // (10.12.0, the sheet of old-style assets) the chimney is built rock now (tools/bake_vents.py): three pictures for
      // short, middling and tall vents, the nearest to this one's height laid into the painter's own frame, every other
      // one turned over. The painting stands in until the picture is in.
      const VI = ventPic(v.h < 7 ? 0 : v.h < 11 ? 1 : 2);
      if (VI) {
        g2.imageSmoothingQuality = 'high';
        if (Math.floor(v.x) % 2) {
          g2.scale(-1, 1);
        }
        g2.drawImage(VI, ox, oy, ww * 4, hh * 1.4 + ww * 0.7);
      } else drawVentChimney(g2, hh, ww, v.x);
      C = v._spr = { c, bp, ox, oy, cw, ch, stand: !VI };
    }
    const k = ppm / C.bp;
    ctx.drawImage(C.c, x + C.ox * k, y + C.oy * k, C.cw * k, C.ch * k);
    for (let k = 0; k < 14; k++) {
      const p = (t * 0.25 + k / 14 + v.phase) % 1;
      const px = x + Math.sin(p * 7 + k) * ppm * (0.3 + p * 2),
        py = y - h - p * ppm * 14;
      ctx.fillStyle = `rgba(14,12,12,${(0.5 * (1 - p) * Math.min(1, p * 9)).toFixed(3)})`; /* (10.7.0, the sweep) each puff comes in over its first ninth: born at full strength, three and a half popped into being every second */
      ctx.beginPath();
      ctx.arc(px, py, ppm * (0.4 + p * 1.6), 0, TAU);
      ctx.fill();
    }
  },

  drawPickup(ctx, p, x, y, ppm, t) {
    const u = ppm;
    ctx.save();
    ctx.translate(x, y);
    if (p.rot) ctx.rotate(p.rot);
    switch (p.type) {
      case 'clam':
        ctx.fillStyle = '#8a8270';
        ctx.beginPath();
        ctx.ellipse(0, -u * 0.08, u * 0.2, u * 0.12, 0, Math.PI, TAU);
        ctx.fill();
        ctx.fillStyle = '#6a6252';
        ctx.beginPath();
        ctx.ellipse(0, -u * 0.07, u * 0.2, u * 0.06, 0, 0, Math.PI);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.lineWidth = 1;
        for (let k = -2; k <= 2; k++) {
          ctx.beginPath();
          ctx.moveTo(k * u * 0.03, -u * 0.08);
          ctx.lineTo(k * u * 0.07, -u * 0.18);
          ctx.stroke();
        }
        break;
      case 'mussel':
        // a little clump of mussels standing in the sand
        for (let k = 0; k < 4; k++) {
          ctx.save();
          ctx.translate((k - 1.5) * u * 0.07, 0);
          ctx.rotate(-0.35 + k * 0.22);
          ctx.fillStyle = k % 2 ? '#1a2030' : '#252e44';
          ctx.beginPath();
          ctx.ellipse(0, -u * 0.09, u * 0.04, u * 0.1, 0, 0, TAU);
          ctx.fill();
          ctx.fillStyle = 'rgba(150,170,210,0.2)';
          ctx.beginPath();
          ctx.ellipse(-u * 0.012, -u * 0.12, u * 0.012, u * 0.05, 0, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
        break;
      case 'rock':
        ctx.fillStyle = '#4a4844';
        ctx.beginPath();
        ctx.moveTo(-u * 0.2, 0);
        ctx.lineTo(-u * 0.12, -u * 0.2);
        ctx.lineTo(u * 0.1, -u * 0.22);
        ctx.lineTo(u * 0.22, 0);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(-u * 0.1, -u * 0.18, u * 0.12, u * 0.03);
        break;
      case 'iron':
        ctx.rotate(0.3);
        ctx.fillStyle = '#5a3420';
        ctx.fillRect(-u * 0.3, -u * 0.12, u * 0.6, u * 0.1);
        ctx.fillStyle = '#7a4a2a';
        ctx.fillRect(-u * 0.25, -u * 0.12, u * 0.2, u * 0.04);
        ctx.fillStyle = '#1a1210';
        ctx.beginPath();
        ctx.arc(u * 0.15, -u * 0.07, u * 0.025, 0, TAU);
        ctx.fill();
        break;
      case 'scale': {
        const s = Math.sin(t * 3 + p.phase);
        for (let k = 0; k < 5; k++) {
          ctx.fillStyle = `rgba(220,230,240,${(0.45 + 0.4 * Math.sin(t * 4 + k + p.phase)).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(Math.sin(k * 2 + p.phase) * u * 0.25, Math.cos(k * 3) * u * 0.18 + s * u * 0.1, u * 0.05, u * 0.035, k, 0, TAU);
          ctx.fill();
        }
        break;
      }
      case 'tentacle':
        ctx.strokeStyle = '#8a3a30';
        ctx.lineWidth = u * 0.07;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-u * 0.4, -u * 0.04);
        ctx.quadraticCurveTo(0, -u * 0.25, u * 0.2, -u * 0.06);
        ctx.quadraticCurveTo(u * 0.35, u * 0.02, u * 0.3, -u * 0.12);
        ctx.stroke();
        ctx.fillStyle = '#c87a6a';
        for (let k = 0; k < 6; k++) {
          ctx.beginPath();
          ctx.arc(-u * 0.35 + k * u * 0.1, -u * 0.06 - Math.sin(k) * u * 0.06, u * 0.018, 0, TAU);
          ctx.fill();
        }
        break;
      case 'ink':
        ctx.translate(0, Math.sin(t + p.phase) * u * 0.1);
        ctx.fillStyle = 'rgba(20,14,26,0.85)';
        ctx.beginPath();
        ctx.ellipse(0, 0, u * 0.14, u * 0.2, 0.3, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(120,90,150,0.35)';
        ctx.beginPath();
        ctx.ellipse(-u * 0.04, -u * 0.06, u * 0.05, u * 0.07, 0.3, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(10,8,14,0.25)';
        ctx.beginPath();
        ctx.arc(u * 0.25, u * 0.1, u * 0.3, 0, TAU);
        ctx.fill();
        break;
      case 'glass':
        ctx.strokeStyle = 'rgba(230,236,232,0.75)';
        ctx.lineWidth = 1;
        for (let k = 0; k < 5; k++) {
          ctx.beginPath();
          ctx.moveTo(-u * 0.2 + k * u * 0.1, 0);
          ctx.lineTo(-u * 0.1 + k * u * 0.06, -u * 0.35);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(-u * 0.2, -u * 0.12);
        ctx.lineTo(u * 0.22, -u * 0.18);
        ctx.moveTo(-u * 0.18, -u * 0.26);
        ctx.lineTo(u * 0.14, -u * 0.3);
        ctx.stroke();
        break;
      case 'necklace': {
        // (3.0.1) a glow stick lying in the silt, still faintly lit
        const gg = ctx.createRadialGradient(0, -u * 0.05, 0, 0, -u * 0.05, u * 0.45);
        gg.addColorStop(0, 'rgba(160,255,180,0.35)');
        gg.addColorStop(1, 'rgba(160,255,180,0)');
        ctx.fillStyle = gg;
        ctx.beginPath();
        ctx.arc(0, -u * 0.05, u * 0.45, 0, TAU);
        ctx.fill();
        ctx.save();
        ctx.rotate(-0.25);
        ctx.fillStyle = '#9af0b0';
        ctx.beginPath();
        ctx.roundRect(-u * 0.22, -u * 0.09, u * 0.44, u * 0.07, u * 0.035);
        ctx.fill();
        ctx.fillStyle = '#2a3a30';
        ctx.fillRect(u * 0.2, -u * 0.1, u * 0.06, u * 0.09);
        ctx.restore();
        break;
      }
      case 'coral': {
        ctx.strokeStyle = '#d88a6a';
        ctx.lineWidth = Math.max(1, u * 0.05);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-u * 0.15, 0);
        ctx.lineTo(0, -u * 0.25);
        ctx.lineTo(u * 0.12, -u * 0.4);
        ctx.moveTo(0, -u * 0.25);
        ctx.lineTo(-u * 0.1, -u * 0.4);
        ctx.stroke();
        ctx.lineCap = 'butt';
        break;
      }
      case 'net': {
        // a lost fishing net snagged on the bottom, an animal struggling in it
        const st = Math.sin(t * 3 + p.phase) * 0.15;
        ctx.save();
        ctx.rotate(st * 0.3);
        if (p.animal === 'turtle') {
          ctx.fillStyle = '#4e5a36';
          ctx.beginPath();
          ctx.ellipse(0, -u * 0.25, u * 0.5, u * 0.28, 0, 0, TAU);
          ctx.fill();
          ctx.fillStyle = '#6e6a4c';
          ctx.beginPath();
          ctx.ellipse(-u * 0.55, -u * 0.22, u * 0.14, u * 0.1, 0, 0, TAU);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(-u * 0.2, -u * 0.05, u * 0.32, u * 0.07, 0.6 + st * 2, 0, TAU);
          ctx.fill();
        } else {
          ctx.fillStyle = '#c45a5a';
          ctx.beginPath();
          ctx.ellipse(0, -u * 0.25, u * 0.45, u * 0.17, 0, 0, TAU);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(u * 0.4, -u * 0.25);
          ctx.lineTo(u * 0.65, -u * 0.42 + st * u);
          ctx.lineTo(u * 0.65, -u * 0.08 + st * u);
          ctx.fill();
        }
        ctx.restore();
        ctx.strokeStyle = 'rgba(70,110,90,0.85)';
        ctx.lineWidth = Math.max(1, u * 0.025);
        ctx.beginPath();
        for (let k = -6; k <= 6; k++) {
          ctx.moveTo(k * u * 0.12, u * 0.05);
          ctx.lineTo(k * u * 0.12 + u * 0.3, -u * 0.7);
          ctx.moveTo(k * u * 0.12, u * 0.05);
          ctx.lineTo(k * u * 0.12 - u * 0.3, -u * 0.7);
        }
        ctx.stroke();
        ctx.fillStyle = 'rgba(200,120,50,0.9)';
        ctx.beginPath();
        ctx.arc(u * 0.6, -u * 0.7, u * 0.08, 0, TAU);
        ctx.fill(); // float
        break;
      }
      case 'nodule': {
        // a knobbly black-brown lump, half sunk in the ooze
        ctx.fillStyle = '#1c1612';
        ctx.beginPath();
        for (let k = 0; k <= 10; k++) {
          const a = Math.PI + (k / 10) * Math.PI,
            r = u * (0.16 + 0.03 * Math.sin(k * 2.7 + p.phase * 3));
          ctx.lineTo(Math.cos(a) * r * 1.2, Math.sin(a) * r * 0.9);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(120,96,70,0.35)';
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          ctx.arc((k - 1.5) * u * 0.07, -u * (0.06 + (k % 2) * 0.05), u * 0.025, 0, TAU);
          ctx.fill();
        }
        break;
      }
      case 'bone': {
        // a curved white rib lying on the bottom
        ctx.strokeStyle = '#d8d0bc';
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(1.5, u * 0.09);
        ctx.beginPath();
        ctx.moveTo(-u * 0.45, -u * 0.04);
        ctx.quadraticCurveTo(0, -u * (0.35 + 0.1 * Math.sin(p.phase)), u * 0.45, -u * 0.05);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(90,80,60,0.4)';
        ctx.lineWidth = Math.max(1, u * 0.03);
        ctx.beginPath();
        ctx.moveTo(-u * 0.2, -u * 0.2);
        ctx.quadraticCurveTo(0, -u * 0.27, u * 0.2, -u * 0.2);
        ctx.stroke();
        ctx.lineCap = 'butt';
        break;
      }
      case 'sapphire': {
        const s = 0.5 + 0.5 * Math.sin(t * 2 + p.phase);
        ctx.fillStyle = '#0c2a8a';
        ctx.beginPath();
        ctx.moveTo(0, -u * 0.42);
        ctx.lineTo(u * 0.2, -u * 0.18);
        ctx.lineTo(u * 0.12, 0);
        ctx.lineTo(-u * 0.12, 0);
        ctx.lineTo(-u * 0.2, -u * 0.18);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#3a6ae8';
        ctx.beginPath();
        ctx.moveTo(0, -u * 0.42);
        ctx.lineTo(u * 0.2, -u * 0.18);
        ctx.lineTo(0, -u * 0.12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = `rgba(220,235,255,${(0.4 + s * 0.5).toFixed(3)})`;
        ctx.fillRect(-u * 0.04, -u * 0.34, u * 0.04, u * 0.04);
        // every few seconds a brief four-pointed twinkle gives its hiding place away
        const tw = Math.pow(Math.max(0, Math.sin(t * 0.9 + p.phase * 2.3)), 40);
        if (tw > 0.02) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = `rgba(190,215,255,${(0.9 * tw).toFixed(3)})`;
          ctx.lineWidth = Math.max(1, u * 0.03);
          const r = u * (0.4 + tw * 0.5);
          ctx.beginPath();
          ctx.moveTo(-r, -u * 0.3);
          ctx.lineTo(r, -u * 0.3);
          ctx.moveTo(0, -u * 0.3 - r);
          ctx.lineTo(0, -u * 0.3 + r);
          ctx.stroke();
          ctx.globalCompositeOperation = 'source-over';
        }
        break;
      }
    }
    ctx.restore();
  },

  drawLanternBody(ctx, l, S, Sy, ppm, t) {
    const x = S(l.x),
      y = Sy(l.y);
    if (l.tether) {
      ctx.strokeStyle = 'rgba(50,60,56,0.7)';
      ctx.lineWidth = Math.max(1, ppm * 0.05);
      ctx.beginPath();
      ctx.moveTo(x, y + ppm * 0.4);
      ctx.quadraticCurveTo(x + Math.sin(t * 0.5 + l.phase) * ppm, y + l.tether * ppm * 0.5, x, y + l.tether * ppm);
      ctx.stroke();
    }
    const r = ppm * 0.5;
    const br = 0.3 + 0.7 * l.charge;
    // trailing tendrils with glowing tips
    ctx.lineWidth = Math.max(1, ppm * 0.03);
    for (let k = 0; k < 7; k++) {
      const bx = x + (k - 3) * r * 0.22;
      const len = r * (1.4 + (k % 3) * 0.6);
      const ex = bx + Math.sin(t * 0.8 + k + l.phase) * r * 0.4,
        ey = y + r * 0.5 + len;
      ctx.strokeStyle = `hsla(${l.hue + 10},35%,45%,0.5)`;
      ctx.beginPath();
      ctx.moveTo(bx, y + r * 0.4);
      ctx.quadraticCurveTo(bx + Math.sin(t + k) * r * 0.3, y + r * 0.5 + len * 0.5, ex, ey);
      ctx.stroke();
      ctx.fillStyle = `hsla(${l.hue},80%,${(50 + 30 * br) | 0}%,${(0.5 + 0.5 * br).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, Math.max(1, ppm * 0.045), 0, TAU);
      ctx.fill();
    }
    // membrane
    const blob = new Path2D();
    for (let k = 0; k <= 16; k++) {
      const a = (k / 16) * TAU;
      const rr = r * (1 + 0.16 * Math.sin(a * 3 + t * 1.1 + l.phase) + 0.08 * Math.sin(a * 5 - t * 0.7));
      const px = x + Math.cos(a) * rr,
        py = y + Math.sin(a) * rr * 0.8;
      if (k === 0) blob.moveTo(px, py);
      else blob.lineTo(px, py);
    }
    const g = ctx.createRadialGradient(x, y - r * 0.2, 0, x, y, r * 1.15);
    g.addColorStop(0, `hsla(${l.hue},55%,${(40 + 25 * br) | 0}%,0.55)`);
    g.addColorStop(0.7, `hsla(${l.hue + 25},45%,22%,0.45)`);
    g.addColorStop(1, `hsla(${l.hue + 30},40%,12%,0.25)`);
    ctx.fillStyle = g;
    ctx.fill(blob);
    ctx.strokeStyle = `hsla(${l.hue},40%,75%,0.3)`;
    ctx.lineWidth = 1;
    ctx.stroke(blob);
    // veins
    ctx.save();
    ctx.clip(blob);
    ctx.strokeStyle = `hsla(${l.hue + 15},50%,60%,0.22)`;
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(
        x + Math.cos(k * 1.3) * r * 0.6,
        y + Math.sin(k * 2.1) * r * 0.3,
        x + Math.cos(k * 1.3 + 0.4) * r,
        y + Math.sin(k * 1.3 + 0.4) * r * 0.8
      );
      ctx.stroke();
    }
    ctx.restore();
    // nucleus, pulsing
    const p = 0.75 + 0.25 * Math.sin(t * 1.6 + l.phase);
    const ng = ctx.createRadialGradient(x, y, 0, x, y, r * 0.45 * p);
    ng.addColorStop(0, `hsla(${l.hue - 10},90%,${(70 + 25 * br) | 0}%,${(0.95 * br).toFixed(2)})`);
    ng.addColorStop(1, `hsla(${l.hue},80%,50%,0)`);
    ctx.fillStyle = ng;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.45 * p, 0, TAU);
    ctx.fill();
  },

  // (7.8.0, owner) the edge of the first sea: a weathered wooden sign where the beach goes into the water, and the old
  // diver who sits on a stone at the beach's end in a brass helmet and a patched canvas suit, his back to the drop
  // (7.9.0, owner) a warning sign on the seabed: a weathered post driven into the sand, a board of planks with its words
  // stencilled on; a hurricane lantern hung from the first (a small warm light at night), a strip of reflective paint
  // round the second's board (it flares only where a lamp falls on it: the light map does that)
  drawSign(ctx, S, Sy, ppm, x, gy, words, t, o = {}) {
    const px = S(x),
      base = Sy(gy),
      bw = 1.55 * ppm,
      bh = 0.66 * ppm,
      by = Sy(gy - 1.75),
      top = Sy(gy - 2.15),
      lean = o.lean || -0.035;
    ctx.save();
    ctx.lineCap = 'round';
    const pw = Math.max(2, 0.13 * ppm),
      pg = ctx.createLinearGradient(px - pw, 0, px + pw, 0);
    pg.addColorStop(0, '#3a2a1a');
    pg.addColorStop(0.5, '#5a4128');
    pg.addColorStop(1, '#2e2114');
    ctx.strokeStyle = pg;
    ctx.lineWidth = pw;
    ctx.beginPath();
    ctx.moveTo(px, base + 0.15 * ppm);
    ctx.lineTo(px + lean * (base - top), top);
    ctx.stroke(); // the post, a little out of true
    ctx.fillStyle = 'rgba(20,16,10,0.25)';
    ctx.beginPath();
    ctx.ellipse(px, base + 0.05 * ppm, 0.35 * ppm, 0.08 * ppm, 0, 0, TAU);
    ctx.fill(); // sand heaped at its foot
    ctx.translate(px + lean * (base - by), by);
    ctx.rotate(lean * 1.2);
    for (let k = 0; k < 2; k++) {
      const y0 = -bh / 2 + (k * bh) / 2,
        wg = ctx.createLinearGradient(0, y0, 0, y0 + bh / 2);
      wg.addColorStop(0, k ? '#7a5c3a' : '#86673f');
      wg.addColorStop(1, k ? '#5f462c' : '#6b5034');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(-bw / 2, y0 + 0.6);
      ctx.lineTo(bw / 2, y0);
      ctx.lineTo(bw / 2 - 0.6, y0 + bh / 2 - 0.6);
      ctx.lineTo(-bw / 2 + 0.4, y0 + bh / 2);
      ctx.closePath();
      ctx.fill();
    } // two planks
    ctx.strokeStyle = 'rgba(25,18,10,0.55)';
    ctx.lineWidth = Math.max(0.8, 0.02 * ppm);
    ctx.beginPath();
    ctx.moveTo(-bw / 2, 0.3);
    ctx.lineTo(bw / 2, 0);
    ctx.stroke(); // the seam
    ctx.fillStyle = 'rgba(30,22,12,0.7)';
    for (const sx of [-0.42, 0.42])
      for (const sy of [-0.22, 0.22]) {
        ctx.beginPath();
        ctx.arc(sx * bw, sy * bh, Math.max(0.8, 0.025 * ppm), 0, TAU);
        ctx.fill();
      } // nail heads
    if (o.reflect) {
      ctx.strokeStyle = 'rgba(232,226,196,0.85)';
      ctx.lineWidth = Math.max(1, 0.05 * ppm);
      ctx.strokeRect(-bw / 2 + 0.06 * ppm, -bh / 2 + 0.06 * ppm, bw - 0.12 * ppm, bh - 0.12 * ppm);
    }
    ctx.fillStyle = 'rgba(236,226,200,0.92)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.max(6, bh * 0.3)}px 'Alegreya SC', sans-serif`;
    ctx.fillText(words[0], 0, -bh * 0.2);
    ctx.font = `700 ${Math.max(5, bh * 0.26)}px 'Alegreya SC', sans-serif`;
    ctx.fillText(words[1], 0, bh * 0.22);
    ctx.restore();
    if (o.lantern) {
      const hx = px + lean * (base - top) + 0.12 * ppm,
        hy = top + 0.12 * ppm,
        sw = Math.sin(t * 0.9) * 0.06,
        u = ppm / 40; // the lantern on its hook, swaying a little
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(sw);
      ctx.strokeStyle = '#2a2420';
      ctx.lineWidth = Math.max(1, 1.2 * u);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 5 * u);
      ctx.stroke();
      ctx.fillStyle = '#3a3128';
      ctx.fillRect(-4 * u, 5 * u, 8 * u, 2 * u);
      ctx.fillRect(-4.5 * u, 17 * u, 9 * u, 2.2 * u);
      const gl = ctx.createRadialGradient(0, 12 * u, 0, 0, 12 * u, 5 * u);
      gl.addColorStop(0, 'rgba(255,214,150,0.95)');
      gl.addColorStop(1, 'rgba(200,140,70,0.35)');
      ctx.fillStyle = gl;
      ctx.beginPath();
      ctx.ellipse(0, 12 * u, 3.6 * u, 5 * u, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#3a3128';
      ctx.lineWidth = Math.max(0.8, 0.8 * u);
      for (const k of [-3.6, 3.6]) {
        ctx.beginPath();
        ctx.moveTo(k * u, 7 * u);
        ctx.lineTo(k * u, 17 * u);
        ctx.stroke();
      }
      ctx.restore();
      (this.extraLights || (this.extraLights = [])).push({
        x: hx,
        y: hy + 12 * u,
        r: 5 * ppm,
        col: [255, 200, 130],
        a: 0.42 + 0.04 * Math.sin(t * 7.3)
      });
    }
  },

  // (7.9.0, owner) the far shore of the second sea: a sea cliff standing 5 m out of the water, its face sea-worn rock with a
  // dark notch cut by the waves at the waterline and a wet band below it, and grass along its top
  drawEastCliff(g, ctx, S, Sy, ppm, t) {
    const W = g.world,
      x0 = AREA2.cliff - 2.2,
      x1 = 6040 + 40,
      step = 0.25;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(S(x0), Sy(24));
    for (let x = x0; x <= 6040; x += step) ctx.lineTo(S(x), Sy(Math.min(24, W.floorAt(x))));
    ctx.lineTo(S(x1), Sy(W.floorAt(6039.9)));
    ctx.lineTo(S(x1), Sy(24));
    ctx.closePath();
    const rg = ctx.createLinearGradient(0, Sy(-5.4), 0, Sy(24));
    rg.addColorStop(0, '#8c8676');
    rg.addColorStop(0.18, '#77705f');
    rg.addColorStop(0.22, '#3a3a34');
    rg.addColorStop(0.3, '#55574f');
    rg.addColorStop(1, '#3a3d3b');
    ctx.fillStyle = rg;
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = Math.max(1, 0.05 * ppm);
    for (let y = -4.6; y < 24; y += 1.3 + 0.4 * Math.sin(y * 3.1)) {
      ctx.beginPath();
      ctx.moveTo(S(x0), Sy(y));
      for (let x = x0; x <= x1; x += 1) ctx.lineTo(S(x), Sy(y + Math.sin(x * 0.9 + y) * 0.12));
      ctx.stroke();
    } // bedding
    ctx.fillStyle = 'rgba(10,12,12,0.45)';
    ctx.fillRect(S(x0), Sy(-0.5), S(x1) - S(x0), Sy(0.6) - Sy(-0.5)); // the notch the waves cut
    ctx.restore();
    // grass along the top: a strip of turf with tufts leaning in the wind
    const gx0 = AREA2.cliff + 0.2,
      top = (x) => W.floorAt(x);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(S(gx0), Sy(top(gx0) + 0.35));
    for (let x = gx0; x <= 6040; x += step) ctx.lineTo(S(x), Sy(top(x) - 0.04));
    ctx.lineTo(S(x1), Sy(top(6039.9)));
    ctx.lineTo(S(x1), Sy(top(6039.9) + 0.45));
    for (let x = 6040; x >= gx0; x -= step) ctx.lineTo(S(x), Sy(top(x) + 0.4));
    ctx.closePath();
    const gg = ctx.createLinearGradient(0, Sy(-5.6), 0, Sy(-4.6));
    gg.addColorStop(0, '#6f8a46');
    gg.addColorStop(1, '#3f5228');
    ctx.fillStyle = gg;
    ctx.fill();
    ctx.strokeStyle = '#59713a';
    ctx.lineWidth = Math.max(1, 0.03 * ppm);
    const wind = Math.sin(t * 0.8) * 0.12;
    for (let x = gx0; x < 6040; x += 0.18) {
      const h = 0.18 + 0.22 * Math.abs(Math.sin(x * 12.7)),
        y = top(x);
      ctx.beginPath();
      ctx.moveTo(S(x), Sy(y));
      ctx.quadraticCurveTo(S(x + wind * 0.5), Sy(y - h * 0.6), S(x + wind + Math.sin(x * 7.1) * 0.05), Sy(y - h));
      ctx.stroke();
    }
    ctx.restore();
  },

  drawEdgeKeeper(g, ctx, S, Sy, ppm, t) {
    const W = g.world;
    this.drawSign(ctx, S, Sy, ppm, SIGN.x, W.floorAt(SIGN.x), ['DANGER AHEAD', 'TURN BACK'], t, { lantern: true });
    {
      const x = KEEPER.x,
        gy = W.floorAt(x),
        px = S(x),
        sy = Sy(gy),
        u = ppm / 40,
        bob = Math.sin(t * 0.8) * 0.4 * u,
        K = keeperPicture(); // (7.9.4, owner) the painted keeper
      ctx.save();
      ctx.translate(px, sy);
      ctx.scale(-1, 1); // facing back toward the beach, the drop behind him
      ctx.drawImage(K.c, -K.ox * u, -K.oy * u + bob, K.w * u, K.h * u);
      ctx.restore();
      // a thread of bubbles from his helmet now and then
      if (g.bubbles && Math.random() < 0.02) g.bubbles.push({ x: x + 0.05, y: gy - 1.3, r: 0.03 + Math.random() * 0.04, w: Math.random() * 6, t: 0 });
    }
  }
};
