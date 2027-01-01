// The research station (3.0.0), on the summit of the seamount. A steel lattice tower stands on the summit
// (~315 m) and carries the station ~30 m up, so its docking collar sits at ~285 m, inside the starter sub's
// rating. Everything is drawn in metres from the foot of the tower (X(dx), Y(dy): dy negative is up).
// (10.0.0, owner: "the Station... not geometric") the still parts are one baked picture of solids (tools/bake_station.py:
// the jacket, the deck, two pressure modules either side of the observation sphere, their roofs, pipes, rail and mast,
// the guys and their clump weights, deep growth in colonies), with the docking collar's own picture set on its east head.
// Only the lights and the people behind the glass are drawn live here: the portholes and the big viewport (cool bone
// lamplight, never amber), the figure crossing the windows, Kade and Parker at the glass, the collar's and the mast's lamps.
// (The 6.8.0 Station, painted in code as shaded cylinders and slabs, is in the history.)
import { TAU } from './util.js';

export const STATION_TOP = 30; // how far above the summit the station's deck frame stands
export const STATION_COLLAR = { dx: 10.2, dy: -31.9 }; // the docking collar, east end
// (9.3.0) the collar's baked picture (tools/bake_collar.py prints these): its box in metres round the collar's centre
// (cx along the station, y up), and where its lamp's glass is
const COLLAR_PIC = { cx: 10.1, x0: -2.25, x1: 1.55, y0: -2.0, y1: 2.45, lensX: -0.674, lensY: 1.418 };
const COLLAR_IMG = typeof Image !== 'undefined' ? Object.assign(new Image(), { src: 'assets/station/collar.png' }) : {};
// (9.23.0) the second collar's plate
const BLANK_IMG = typeof Image !== 'undefined' ? Object.assign(new Image(), { src: 'assets/mystery/blank.png' }) : {};

// (10.0.0, owner: "the Station... not geometric") the Station's own picture: every part a solid in one scene, lit once,
// worn, grown over and baked by tools/bake_station.py (which prints these numbers): the jacket, the deck, the two modules
// and the observation sphere, roofs, pipe runs, rail, mast, guys and clump weights. Its box in metres: along the station
// from the tower's foot, and up from it. It replaces the cylinders and slabs painted here in code since 6.8.0.
const STATION_PIC = { x0: -17.5, x1: 17.5, y0: -1.6, y1: 39.4 };
const PIC_IMG = typeof Image !== 'undefined' ? Object.assign(new Image(), { src: 'assets/station/station.webp' }) : {};
const ok = (im) => !!(im.complete && im.naturalWidth);
let cache = null;

// The picture as it is laid down: the Station with both collars set on its heads, then seen through the water it stands
// in (the veil the story's pictures get, origins.js sea), all as one piece so the collar and the hull take one tint.
// Made once (and again if the collar arrives late or the veil's band changes).
function composed(veil) {
  const key = (ok(COLLAR_IMG) ? 1 : 0) + (ok(BLANK_IMG) ? 2 : 0) + (veil ? veil.band * 4 : 0);
  if (cache && cache.key === key) return cache.cv;
  const w = PIC_IMG.naturalWidth,
    h = PIC_IMG.naturalHeight,
    S = STATION_PIC,
    k = w / (S.x1 - S.x0),
    cv =
      typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  const c = cv.getContext('2d'),
    px = (dx) => (dx - S.x0) * k,
    py = (dy) => (S.y1 + dy) * k; /* dy as the game has it: negative is up */
  c.imageSmoothingQuality = 'high';
  c.drawImage(PIC_IMG, 0, 0);
  // (9.3.0) the docking collar at the east end: its own baked solid (tools/bake_collar.py), laid on the east head
  if (ok(COLLAR_IMG)) {
    const P = COLLAR_PIC;
    c.drawImage(COLLAR_IMG, px(P.cx + P.x0), py(STATION_COLLAR.dy - P.y1), (P.x1 - P.x0) * k, (P.y1 - P.y0) * k);
  }
  // (9.23.0, a mystery) a second collar at the west end, the same make, its hatch covered by a plate bolted on and then
  // welded all round as well; its lamp dead. Nobody at the Station speaks of it
  if (ok(COLLAR_IMG) && ok(BLANK_IMG)) {
    const P = COLLAR_PIC,
      x0 = px(0);
    c.save();
    c.translate(x0, 0);
    c.scale(-1, 1);
    c.drawImage(COLLAR_IMG, (P.cx + P.x0) * k, py(STATION_COLLAR.dy - P.y1), (P.x1 - P.x0) * k, (P.y1 - P.y0) * k);
    c.restore();
    const bs = 1.3 * k * 0.95;
    c.drawImage(BLANK_IMG, x0 - (P.cx + 0.02) * k - bs / 2, py(STATION_COLLAR.dy - 0.02) - bs / 2, bs, bs);
  }
  if (veil) {
    c.globalCompositeOperation = 'source-atop'; /* the water between it and the eye: a little of its colour, a little of its light lost */
    c.fillStyle = `rgba(${veil.col[0] | 0},${veil.col[1] | 0},${veil.col[2] | 0},${Math.min(0.36, veil.a * 0.62).toFixed(3)})`;
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(6,12,16,0.1)';
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over';
  }
  cache = { key, cv };
  return cv;
}

// `o` (10.0.0): { veil: the water's veil at the Station's depth (render.js veilFor), floor: (dx) => the ground's dy there }.
// The ground is drawn before the Station, so the picture is cut off along the real floor: its feet, blocks and silt go
// down into the ground instead of standing on top of it.
export function drawStation(ctx, X, Y, m, t, lit, who, o = null) {
  const top = -STATION_TOP,
    cy = top - 1.9,
    r = 1.6;
  if (ok(PIC_IMG)) {
    const S = STATION_PIC,
      cv = composed(o && o.veil);
    ctx.save();
    if (o && o.floor) {
      ctx.beginPath();
      ctx.moveTo(X(S.x0 - 1), Y(-S.y1 - 1));
      ctx.lineTo(X(S.x0 - 1), Y(o.floor(S.x0 - 1)));
      for (let dx = S.x0 - 1; dx <= S.x1 + 1; dx += 0.5) ctx.lineTo(X(dx), Y(o.floor(dx) + 0.03) + 1);
      ctx.lineTo(X(S.x1 + 1), Y(-S.y1 - 1));
      ctx.closePath();
      ctx.clip();
    }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(cv, X(S.x0), Y(-S.y1), (S.x1 - S.x0) * m, (S.y1 - S.y0) * m);
    ctx.restore();
  }
  // the portholes' glass: lamplight from inside, a little brighter at its heart, with a crescent of reflection
  // (10.0.0) a cool bone white, as the light they throw in the light map: the amber read as brass and as cosy
  const PORTS = [
    [-8, cy - 0.25],
    [-6.4, cy - 0.25],
    [-4.8, cy - 0.25],
    [-3.2, cy - 0.25],
    [3.1, cy - 0.25],
    [4.7, cy - 0.25],
    [6.3, cy - 0.25]
  ];
  const glass = (x, y, rr, k) => {
    const g = ctx.createRadialGradient(X(x - 0.08), Y(y - 0.08), 0, X(x), Y(y), rr * m);
    g.addColorStop(0, lit ? `rgba(208,214,196,${0.85 * k})` : '#1c2220');
    if (lit) g.addColorStop(0.62, `rgba(128,150,142,${0.82 * k})`);
    g.addColorStop(
      1,
      lit ? `rgba(30,44,46,${0.9 * k})` : '#10140f'
    ); /* (10.0.0) the glass is thick: its edge is in the frame's shade, so it is a window and not a flat disc */
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(X(x), Y(y), rr * m, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(236,236,220,0.3)';
    ctx.lineWidth = Math.max(1, 0.05 * m);
    ctx.beginPath();
    ctx.arc(X(x), Y(y), rr * m * 0.72, Math.PI * 1.1, Math.PI * 1.45);
    ctx.stroke();
  };
  PORTS.forEach(([x, y], i) => glass(x, y, 0.3, 0.8 + 0.2 * Math.sin(t * 0.7 + i * 1.7) * 0.25));
  // someone at the windows now and then: a dark shape crossing behind the glass
  const walk = (t * 0.12) % 1;
  if (walk < 0.5) {
    const px = -8 + walk * 2 * 4.8,
      near = PORTS.find(([x]) => Math.abs(x - px) < 0.3);
    if (near) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(X(near[0]), Y(near[1]), 0.3 * m, 0, TAU);
      ctx.clip();
      ctx.fillStyle = 'rgba(22,26,26,0.7)';
      ctx.beginPath();
      ctx.ellipse(X(px), Y(cy - 0.1), 0.2 * m, 0.32 * m, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  // the observation sphere's big viewport
  {
    const g = ctx.createRadialGradient(X(-0.35), Y(cy - 0.35), 0.1 * m, X(0), Y(cy), 1.12 * m);
    g.addColorStop(0, lit ? 'rgba(196,204,186,0.78)' : 'rgba(40,46,40,0.9)');
    if (lit) {
      g.addColorStop(0.55, 'rgba(112,134,128,0.8)');
      g.addColorStop(0.88, 'rgba(44,60,60,0.9)');
    }
    g.addColorStop(1, lit ? 'rgba(18,28,30,0.95)' : 'rgba(16,20,16,0.95)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(X(0), Y(cy), 1.12 * m, 0, TAU);
    ctx.fill();
    // (10.0.0) a room behind the glass, not a lit disc: the far bulkhead's frames curving up it, a bench's dark line with
    // things on it, and the room's lamp high to one side; all soft, as seen through thick glass
    if (lit) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(X(0), Y(cy), 1.1 * m, 0, TAU);
      ctx.clip();
      ctx.strokeStyle = 'rgba(30,44,46,0.3)';
      ctx.lineWidth = Math.max(1, 0.07 * m);
      [
        [-0.78, 0.16],
        [-0.1, -0.05],
        [0.66, 0.12]
      ].forEach(([fx, bow]) => {
        ctx.beginPath();
        ctx.moveTo(X(fx - bow), Y(cy - 1.2));
        ctx.quadraticCurveTo(X(fx + bow * 0.6), Y(cy), X(fx - bow * 0.8), Y(cy + 1.2));
        ctx.stroke();
      });
      ctx.fillStyle = 'rgba(20,30,32,0.5)';
      ctx.beginPath();
      ctx.moveTo(X(-1.2), Y(cy + 0.52));
      ctx.quadraticCurveTo(X(-0.2), Y(cy + 0.44), X(0.3), Y(cy + 0.5));
      ctx.lineTo(X(0.34), Y(cy + 0.3));
      ctx.lineTo(X(0.52), Y(cy + 0.29));
      ctx.lineTo(X(0.55), Y(cy + 0.5));
      ctx.lineTo(X(0.74), Y(cy + 0.5));
      ctx.lineTo(X(0.77), Y(cy + 0.4));
      ctx.lineTo(X(0.9), Y(cy + 0.41));
      ctx.lineTo(X(1.2), Y(cy + 0.54));
      ctx.lineTo(X(1.2), Y(cy + 1.2));
      ctx.lineTo(X(-1.2), Y(cy + 1.2));
      ctx.closePath();
      ctx.fill();
      const lg = ctx.createRadialGradient(X(-0.42), Y(cy - 0.62), 0, X(-0.42), Y(cy - 0.62), 0.5 * m);
      lg.addColorStop(0, 'rgba(236,238,222,0.5)');
      lg.addColorStop(0.25, 'rgba(220,228,212,0.16)');
      lg.addColorStop(1, 'rgba(220,228,212,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(X(-1), Y(cy - 1.15), 1.2 * m, 1.1 * m);
      ctx.restore();
    }
    // (8.3.8, owner: "Kade behind the Station's glass") the man at the viewport, seen from the chest up against the room's
    // lamp: black coat, grey cropped head, the light catching one side of him. `who` = { x (m from the glass's middle),
    // face (-1, 0 front, 1), bob }: he stands and watches, turns his head after the diver, walks off into the room, comes back.
    if (who && lit) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(X(0), Y(cy), 1.1 * m, 0, TAU);
      ctx.clip();
      const man = (bx, f, bob, C) => {
        const by = cy - 0.16 + bob,
          px = (dx) => X(bx + dx),
          py = (dy) => Y(by + dy); /* (8.9.0) one routine for whoever stands at the glass */
        ctx.fillStyle = C.coat;
        ctx.beginPath();
        ctx.moveTo(px(-0.62), py(1.3));
        ctx.bezierCurveTo(px(-0.62), py(0.62), px(-0.5), py(0.4), px(-0.17), py(0.3));
        ctx.lineTo(px(-0.1), py(0.16));
        ctx.lineTo(px(0.1), py(0.16));
        ctx.lineTo(px(0.17), py(0.3));
        ctx.bezierCurveTo(px(0.5), py(0.4), px(0.62), py(0.62), px(0.62), py(1.3));
        ctx.closePath();
        ctx.fill(); /* shoulders and chest: one sloping to the arm behind his back */
        ctx.strokeStyle = 'rgba(214,220,200,0.42)';
        ctx.lineWidth = Math.max(1, 0.03 * m);
        ctx.beginPath();
        ctx.moveTo(px(-0.6), py(1.0));
        ctx.bezierCurveTo(px(-0.6), py(0.62), px(-0.48), py(0.42), px(-0.18), py(0.31));
        ctx.stroke(); /* the lamp along his far shoulder */
        ctx.fillStyle = C.collar;
        ctx.beginPath();
        ctx.moveTo(px(-0.13), py(0.3));
        ctx.lineTo(px(f * 0.03), py(0.52));
        ctx.lineTo(px(0.13), py(0.3));
        ctx.lineTo(px(0.09), py(0.2));
        ctx.lineTo(px(-0.09), py(0.2));
        ctx.closePath();
        ctx.fill(); /* the collar's opening */
        const hx = f * 0.035,
          hy = -0.08;
        ctx.fillStyle = C.neck;
        ctx.fillRect(px(-0.075), py(0.02), 0.15 * m, 0.2 * m); /* neck, in shadow */
        ctx.fillStyle = C.skin;
        ctx.beginPath();
        ctx.ellipse(px(hx), py(hy), 0.17 * m, 0.215 * m, 0, 0, TAU);
        ctx.fill();
        if (f) {
          ctx.beginPath();
          ctx.moveTo(px(hx + f * 0.15), py(hy - 0.06));
          ctx.lineTo(px(hx + f * 0.225), py(hy + 0.035));
          ctx.lineTo(px(hx + f * 0.16), py(hy + 0.07));
          ctx.lineTo(px(hx + f * 0.17), py(hy + 0.16));
          ctx.lineTo(px(hx + f * 0.06), py(hy + 0.21));
          ctx.closePath();
          ctx.fill();
        } /* turned: brow, nose and chin in profile */
        ctx.fillStyle = 'rgba(14,12,10,0.5)';
        ctx.beginPath();
        ctx.ellipse(px(hx + (f || 0.3) * 0.07), py(hy + 0.04), 0.13 * m, 0.19 * m, 0, 0, TAU);
        ctx.fill(); /* his face is toward the dark water: in shade */
        ctx.fillStyle = C.hair;
        ctx.beginPath();
        ctx.ellipse(
          px(hx - f * 0.03),
          py(hy - 0.075),
          0.175 * m,
          0.16 * m,
          0,
          Math.PI * (1 - (f > 0 ? 0.12 : 0)),
          TAU + Math.PI * (f < 0 ? 0.12 : 0)
        );
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(20,18,16,0.35)';
        ctx.beginPath();
        ctx.ellipse(px(hx - f * 0.03 + 0.03), py(hy - 0.07), 0.15 * m, 0.13 * m, 0, Math.PI, TAU);
        ctx.fill(); /* the grey crop, darker away from the lamp */
        ctx.strokeStyle = 'rgba(224,228,208,0.5)';
        ctx.lineWidth = Math.max(1, 0.022 * m);
        ctx.beginPath();
        ctx.ellipse(px(hx), py(hy), 0.17 * m, 0.215 * m, 0, Math.PI * 0.85, Math.PI * 1.45);
        ctx.stroke(); /* the lamp's edge round the back of his head */
      };
      // (8.9.0, owner) Parker, the money behind Kade: further back in the room, a head shorter in the glass, white-haired, in
      // brown. He does not move and he does not leave when Kade does.
      if (who.parker) {
        man(-0.66, who.face || 1, 0.05, { coat: '#2a1e16', neck: '#2e2018', skin: '#4a3424', hair: '#b4aea2', collar: '#3a2a20' });
        ctx.fillStyle = 'rgba(14,22,22,0.38)';
        ctx.fillRect(X(-1.12), Y(cy - 1.12), 2.24 * m, 2.24 * m);
      }
      man(who.x, who.face || 0, who.bob || 0, {
        coat: '#101113',
        neck: '#4a3c2e',
        skin: '#6a5744',
        hair: '#5e4a36' /* (8.9.0) brown, as his new portrait: it was a grey crop */,
        collar: '#2a2c30'
      });
      ctx.restore();
    }
    /* (10.0.0) no cross ruled over the glass: a pressure window is one thick piece in its bolted ring (the ring is the picture's) */
    ctx.strokeStyle = 'rgba(236,236,220,0.24)';
    ctx.lineWidth = Math.max(1, 0.08 * m);
    ctx.beginPath();
    ctx.arc(X(0), Y(cy), 0.85 * m, Math.PI * 1.08, Math.PI * 1.42);
    ctx.stroke();
  }
  // the docking lamp, and the mast's lamp: dim, swelling slowly, never blinking (10.0.0: bone white with a little teal; they were amber)
  const C = STATION_COLLAR,
    sw = 0.55 + 0.45 * Math.sin(t * 0.9);
  {
    const lx = X(COLLAR_PIC.cx + COLLAR_PIC.lensX + 0.03),
      ly = Y(C.dy - COLLAR_PIC.lensY + 0.02); // (9.3.0) the caged lamp's glass: a small sharp point, never a disc
    ctx.fillStyle = `rgba(196,222,212,${0.35 + 0.25 * sw})`;
    ctx.beginPath();
    ctx.arc(lx, ly, 0.07 * m, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgba(244,250,240,${0.7 + 0.3 * sw})`;
    ctx.beginPath();
    ctx.arc(lx, ly, 0.03 * m, 0, TAU);
    ctx.fill();
  }
  {
    const lx = X(-2.5),
      ly = Y(cy - r - 4.65); /* (10.0.0) the mast's lamp in its cage: a small sharp point in the glass, as the collar's (it was a flat amber disc) */
    ctx.fillStyle = `rgba(196,222,212,${0.3 + 0.3 * sw})`;
    ctx.beginPath();
    ctx.arc(lx, ly, 0.085 * m, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgba(244,250,240,${0.65 + 0.35 * sw})`;
    ctx.beginPath();
    ctx.arc(lx, ly, 0.035 * m, 0, TAU);
    ctx.fill();
  }
}
