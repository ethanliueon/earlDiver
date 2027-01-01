// (7.38.0, owner: "start designing some helmets ... glass bubble helmets, helmets that look like an angel, a knight's armour
// ... mainly decoration; they could cover the head or show it ... sold as a special thing in the shop, for pearls") The
// helmets: worn in the bag's helmet slot (K.on.helmet), they add their own health (health.js maxHealth) and change how the
// diver looks in the water; nothing else. Each is drawn in the diver's own head frame (earl_draw.js: +x the top of his
// head, +y his face's front, u his scale) as a turned, lit, solid object, and the same drawing, stood upright, is its
// picture in the bag and the shop. Real helmets first (the US Navy Mark V copper dress helmet, a 16th-century armet, a
// clear bubble helmet), fantasy on top (the angel, the abyss). Bought for pearls in the shop's Helmets tab; June's lamp is
// the story's own (docs/PLAN_STORY.md) and never sold.
import { drawFace } from './face_draw.js';

// (8.10.1, owner: "the helmet should give a bit more health... the legendaries at least 500. Otherwise they'd be kind of
// pointless") a legendary helmet about half a legendary suit. (8.11.0, owner) helmets are exotic and above, never rare,
// and standard by their rarity, as pets are: every exotic 300 health for 250 pearls, every legendary 550 for 1,000.
// Which one is then only a matter of looks (the glass bubble shows the face)
export const HELMETS = [
  {
    id: 'h_bubble',
    name: 'Glass bubble helmet',
    rarity: 'exotic',
    health: 300,
    pearls: 250,
    line: 'A clear dome on a brass neck ring.',
    desc: 'Pressed glass on a brass collar, the kind first worn in shallow research dives. It shows the face behind it.'
  },
  {
    id: 'h_copper',
    name: 'Copper dress helmet',
    rarity: 'exotic',
    health: 300,
    pearls: 250,
    line: 'Copper and brass, four ports.',
    desc: 'A copper helmet of the old standard dress: a spun copper bonnet bolted to a brass breastplate, a barred faceplate and side ports.'
  },
  {
    id: 'h_knight',
    name: 'Armet of the drowned order',
    rarity: 'exotic',
    health: 300,
    pearls: 250,
    line: "A knight's helmet, sealed for the deep.",
    desc: 'A closed steel helmet with a pointed visor and a single eye slit, its comb ridged, its plates riveted and sealed with pitch.'
  },
  {
    id: 'h_angel',
    name: 'Seraph helm',
    rarity: 'legendary',
    health: 550,
    pearls: 1000,
    line: 'Pale wings, and a ring of light above.',
    desc: 'Bone-white enamel over steel, swept wings at the temples, and above it a worn steel ring set with small lights that never go out.'
  },
  {
    id: 'h_abyss',
    name: 'Abyssal skull',
    rarity: 'legendary',
    health: 550,
    pearls: 1000,
    line: "An anglerfish's skull, and its lure.",
    desc: "Black plates grown like a fish's skull, a jaw of ridged teeth across the chin, and a lure on a stalk that holds a pale light ahead of the face."
  },
  {
    id: 'h_crab',
    name: "The crab's house",
    rarity: 'exotic',
    health: 300,
    story: true,
    line: 'A copper helmet with somebody living in it.',
    desc: 'A copper dress helmet from a ledge at 900 m, gone green. A crab lives in it and has agreed to share. Its eyes come up behind the bonnet now and then.'
  } /* (8.6.1, owner) the crab's gift when the story is over: "Take the house. I'll ride." */,
  {
    id: 'h_june',
    name: 'Lamp helm',
    rarity: 'legendary',
    health: 550,
    pearls: 1000,
    line: 'Brass, with a lamp on its crown.',
    desc: 'A dented brass helmet with an old brass lamp bolted to its crown, its lens cracked across.'
  } /* (8.10.1, owner) sold in the shop now: it was June's, from the 7.37 story Origins replaced (in Origins her old helmet is the crab's house). (8.11.0, owner) a legendary's price, 1,000 pearls */
];
export const HELMET_BY_ID = Object.fromEntries(HELMETS.map((h) => [h.id, h]));

const TAU = Math.PI * 2;
const rg = (c, x0, y0, r0, x1, y1, r1, st) => {
  const g = c.createRadialGradient(x0, y0, r0, x1, y1, r1);
  st.forEach(([o, col]) => g.addColorStop(o, col));
  return g;
};
const ell = (c, x, y, rx, ry, rot = 0) => {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, TAU);
};
// the brass neck ring every helmet sits on (its band seen from the side), bolts round it
function collar(c, hx, hy, u, tone = 'brass') {
  const x = hx - 6.6 * u,
    base = tone === 'steel' ? ['#8a8e88', '#3a3c38', '#1c1e1c'] : ['#b3a99d', '#686056', '#2b2823'];
  c.fillStyle = rg(c, x + u, hy - 3 * u, 0.5, x, hy, 8 * u, [
    [0, base[0]],
    [0.55, base[1]],
    [1, base[2]]
  ]);
  ell(c, x, hy, 1.8 * u, 7.8 * u);
  c.fill();
  c.save();
  ell(c, x, hy, 1.8 * u, 7.8 * u);
  c.clip();
  c.strokeStyle = 'rgba(20,14,6,0.45)';
  c.lineWidth = 0.5 * u;
  c.stroke();
  c.restore(); // (9.26.0) its edge turning away, never an inked line
  c.strokeStyle = tone === 'steel' ? 'rgba(220,224,214,0.4)' : 'rgba(222,218,213,0.45)';
  c.lineWidth = 0.22 * u;
  c.beginPath();
  c.ellipse(x, hy, 1.55 * u, 7.5 * u, 0, -0.2, 1.5);
  c.stroke(); // the lit lip
  for (let i = -3; i <= 3; i++) {
    const yy = hy + i * 2.1 * u + Math.sin(i * 2.3) * 0.12 * u,
      rr = (0.38 + 0.06 * Math.sin(i * 1.7)) * u;
    c.fillStyle = 'rgba(0,0,0,0.4)';
    ell(c, x + 0.15 * u, yy + 0.12 * u, rr * 1.1, rr * 1.1);
    c.fill();
    c.fillStyle = tone === 'steel' ? (i % 2 ? '#a8aca4' : '#bcc0b6') : i % 3 ? '#c0b8ae' : '#a3998d';
    ell(c, x + 0.3 * u, yy, rr, rr);
    c.fill();
    c.fillStyle = 'rgba(255,255,240,0.45)';
    ell(c, x + 0.42 * u, yy - 0.1 * u, rr * 0.35, rr * 0.3);
    c.fill();
  }
}
// a shell's form shading: the light from the front and above (+x, +y), the back of the head in shadow
function shade(c, hx, hy, u, r, cols) {
  return rg(c, hx + 2.6 * u, hy + 2.4 * u, 0.5, hx, hy, r, cols);
}

// draws the helmet on his head; returns where its lamp is (local frame), for the beam
export function drawHelmet(c, id, hx, hy, u, o = {}) {
  const t = o.t || 0;
  if (id === 'h_bubble') {
    collar(c, hx, hy, u);
    if (!o.noHead && o.look)
      drawFace(c, hx, hy, u, o.look); // the face behind the glass
    else {
      c.fillStyle = 'rgba(30,40,44,0.18)';
      ell(c, hx + 0.6 * u, hy, 8.6 * u, 8.6 * u);
      c.fill();
    }
    // (9.27.0, owner's item pass: an inked circle, its lamp hanging inside the glass) thick acrylic: clear in the middle,
    // tinted and darker where the eye looks through more of it at the rim, reflections bent round it; the lamp rides on
    // a steel band clamped over the dome from the neck ring
    const gx = hx + 0.8 * u;
    c.fillStyle = rg(c, gx, hy, 6.4 * u, gx, hy, 9.2 * u, [
      [0, 'rgba(190,214,214,0.06)'],
      [0.85, 'rgba(120,150,150,0.22)'],
      [1, 'rgba(60,80,82,0.42)']
    ]);
    ell(c, gx, hy, 9.2 * u, 9.0 * u);
    c.fill(); // the dome, its rim thick
    c.save();
    ell(c, gx, hy, 9.2 * u, 9.0 * u);
    c.clip();
    c.fillStyle = 'rgba(240,246,240,0.16)';
    c.beginPath();
    c.ellipse(gx + 4.2 * u, hy + 2.6 * u, 3.6 * u, 1.6 * u, 0.9, 0, TAU);
    c.fill(); // a window's reflection, bent with the glass
    c.fillStyle = 'rgba(240,246,240,0.1)';
    c.beginPath();
    c.ellipse(gx - 5.6 * u, hy - 3.6 * u, 1.6 * u, 0.6 * u, 0.7, 0, TAU);
    c.fill();
    c.restore();
    c.save();
    ell(c, gx, hy, 9.2 * u, 9.0 * u);
    c.clip();
    c.filter = `blur(${Math.max(0.5, 0.35 * u).toFixed(1)}px)`;
    c.strokeStyle = 'rgba(236,244,238,0.45)';
    c.lineWidth = 0.9 * u;
    c.beginPath();
    c.arc(gx, hy, 8.7 * u, -0.15, 0.8);
    c.stroke();
    c.filter = 'none';
    c.restore(); // (9.28.0) the light along its lit rim, soft and inside the glass (it was a hard line floating in it)
    c.fillStyle = 'rgba(250,252,246,0.7)';
    ell(c, hx + 6.0 * u, hy + 3.6 * u, 0.8 * u, 0.4 * u, 0.6);
    c.fill(); // a hard glint
    // the lamp's band: from the neck ring over the back of the dome to the crown, a strip of steel bent round the glass
    // (9.28.0, owner: "floating lines, unattached things") the band lies on the glass (it ran just outside it) and goes
    // down into the neck ring, where a bracket bolts it on; its shadow falls on the glass beside it
    const bA0 = -2.62,
      bA1 = 0.3,
      bR = 9.05 * u;
    c.save();
    ell(c, gx, hy, 9.2 * u, 9.0 * u);
    c.clip();
    c.strokeStyle = 'rgba(0,0,0,0.25)';
    c.lineWidth = 0.9 * u;
    c.beginPath();
    c.arc(gx, hy, bR - 0.6 * u, bA0 + 0.1, bA1);
    c.stroke();
    c.restore(); // its shadow on the glass
    c.strokeStyle = '#2e3234';
    c.lineWidth = 0.75 * u;
    c.lineCap = 'butt';
    c.beginPath();
    c.arc(gx, hy, bR, bA0, bA1);
    c.stroke();
    c.strokeStyle = 'rgba(210,216,212,0.4)';
    c.lineWidth = 0.18 * u;
    c.beginPath();
    c.arc(gx, hy, bR + 0.22 * u, -1.7, 0.15);
    c.stroke(); // its lit edge
    {
      const fx = gx + Math.cos(bA0) * bR,
        fy = hy + Math.sin(bA0) * bR;
      c.fillStyle = rg(c, fx + 0.3 * u, fy - 0.3 * u, 0.2, fx, fy, 1.4 * u, [
        [0, '#a0a49e'],
        [1, '#2a2c2a']
      ]);
      c.beginPath();
      c.moveTo(fx - 1.6 * u, fy - 0.7 * u);
      c.lineTo(fx + 0.6 * u, fy - 0.9 * u);
      c.lineTo(fx + 0.8 * u, fy + 0.9 * u);
      c.lineTo(fx - 1.6 * u, fy + 0.8 * u);
      c.closePath();
      c.fill();
      c.fillStyle = '#c8ccc4';
      ell(c, fx - 0.6 * u, fy, 0.28 * u, 0.28 * u);
      c.fill();
    } // the bracket bolted to the neck ring
    for (const a of [-1.9, -0.8]) {
      const px = gx + Math.cos(a) * bR,
        py = hy + Math.sin(a) * bR;
      c.fillStyle = '#8a8e88';
      ell(c, px, py, 0.26 * u, 0.26 * u);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,0.4)';
      ell(c, px + 0.08 * u, py - 0.06 * u, 0.1 * u, 0.1 * u);
      c.fill();
    } // its screws
    lampBox(c, hx + 9.2 * u, hy + 2.6 * u, u, o.lampCol);
    return { lx: hx + 9.2 * u, ly: hy + 2.6 * u };
  }
  if (id === 'h_copper' || id === 'h_june' || id === 'h_crab') {
    const june = id === 'h_june',
      crab = id === 'h_crab',
      cols = june
        ? [
            [0, '#c9bda0'],
            [0.4, '#8c8068'],
            [1, '#332c20']
          ]
        : crab
          ? [
              [0, '#9e988f'],
              [0.45, '#6f6a46'],
              [1, '#23261a']
            ] /* copper gone green-brown under 900 m of water */
          : [
              [0, '#b98a72'],
              [0.45, '#7a4a36'],
              [1, '#2c1a14']
            ]; /* (10.8.0, the pass of 1 January: "plain orange") old copper is a dull brown with a rose light on it, never orange; June's lamp helm a tarnished bone-grey, never gold */
    if (crab) {
      const t = o.t || 0,
        up = 0.5 + 0.5 * Math.sin(t * 0.8);
      c.lineCap = 'round';
      for (const sd of [-1, 1]) {
        const bx = hx - 5.2 * u + sd * 1.1 * u,
          by = hy - 5.6 * u;
        c.strokeStyle = '#7a3420';
        c.lineWidth = 0.55 * u;
        c.beginPath();
        c.moveTo(bx, by + 1.6 * u);
        c.lineTo(bx + sd * 0.4 * u, by - (0.6 + 1.5 * up) * u);
        c.stroke();
        c.fillStyle = '#0a0a08';
        ell(c, bx + sd * 0.45 * u, by - (1.0 + 1.5 * up) * u, 0.55 * u, 0.7 * u, sd * 0.3);
        c.fill();
        c.fillStyle = 'rgba(236,230,210,0.7)';
        c.fillRect(bx + sd * 0.45 * u - 0.12 * u, by - (1.25 + 1.5 * up) * u, 0.24 * u, 0.24 * u);
      }
    } /* the crab, riding behind the bonnet: two eyes on stalks that rise and sink (drawn first, so the copper is in front of them) */
    collar(c, hx, hy, u);
    c.fillStyle = shade(c, hx, hy, u, 9.6 * u, cols);
    ell(c, hx + 0.4 * u, hy, 8.4 * u, 8.0 * u);
    c.fill(); // the spun bonnet
    // (9.26.0, owner: no perfect circles, no inked outlines) the bonnet's form: a cool bounce in its shadow side, the
    // collar's shade under it, its edge turning away inside it; the seam a raised band, lit above and shaded below
    c.save();
    ell(c, hx + 0.4 * u, hy, 8.4 * u, 8.0 * u);
    c.clip();
    c.fillStyle = rg(c, hx - 5 * u, hy - 5 * u, 0.4, hx - 5 * u, hy - 5 * u, 6 * u, [
      [0, 'rgba(150,170,170,0.16)'],
      [1, 'rgba(150,170,170,0)']
    ]);
    c.fillRect(hx - 10 * u, hy - 10 * u, 20 * u, 20 * u);
    c.fillStyle = (() => {
      const g = c.createLinearGradient(hx - 8.2 * u, 0, hx - 5 * u, 0);
      g.addColorStop(0, 'rgba(10,6,2,0.45)');
      g.addColorStop(1, 'rgba(10,6,2,0)');
      return g;
    })();
    c.fillRect(hx - 9 * u, hy - 9 * u, 5 * u, 18 * u);
    c.strokeStyle = 'rgba(20,10,4,0.4)';
    c.lineWidth = 0.6 * u;
    ell(c, hx + 0.4 * u, hy, 8.4 * u, 8.0 * u);
    c.stroke();
    c.restore();
    c.strokeStyle = 'rgba(30,14,4,0.45)';
    c.lineWidth = 0.55 * u;
    c.beginPath();
    c.arc(hx + 0.25 * u, hy, 5.6 * u, -1.9, 1.9);
    c.stroke();
    c.strokeStyle = 'rgba(218,213,207,0.3)';
    c.lineWidth = 0.2 * u;
    c.beginPath();
    c.arc(hx + 0.55 * u, hy, 5.6 * u, -1.7, 1.2);
    c.stroke(); // its seam
    for (const [px, py, ar] of [
      [hx + 1.2 * u, hy - 4.6 * u, 1.5],
      [hx + 5.4 * u, hy + 1.2 * u, 1.5]
    ]) {
      // side and top ports: a cast bezel standing off the copper, its bolts, the glass sunk in it
      c.fillStyle = 'rgba(20,10,4,0.4)';
      ell(c, px - 0.3 * u, py - 0.25 * u, (ar + 0.15) * u, (ar + 0.1) * u);
      c.fill();
      c.fillStyle = rg(c, px + 0.5 * u, py + 0.5 * u, 0.2, px, py, ar * u, [
        [0, '#c1b9af'],
        [0.6, '#8c8172'],
        [1, '#4b443b']
      ]);
      ell(c, px, py, ar * u, ar * u * 0.96);
      c.fill();
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * TAU + 0.5 + px * 0.01;
        c.fillStyle = '#3f3931';
        ell(c, px + Math.cos(a) * (ar - 0.22) * u, py + Math.sin(a) * (ar - 0.22) * u, 0.16 * u, 0.16 * u);
        c.fill();
      }
      c.fillStyle = rg(c, px - 0.3 * u, py - 0.3 * u, 0.1, px, py, (ar - 0.45) * u, [
        [0, '#2a3a40'],
        [0.6, '#0e161a'],
        [1, '#04080a']
      ]);
      ell(c, px, py, (ar - 0.45) * u, (ar - 0.48) * u);
      c.fill();
      c.strokeStyle = 'rgba(220,236,240,0.35)';
      c.lineWidth = 0.15 * u;
      c.beginPath();
      c.arc(px, py, (ar - 0.7) * u, 3.7, 4.6);
      c.stroke();
    }
    {
      const fx = hx + 1.0 * u,
        fy = hy + 5.0 * u;
      c.fillStyle = rg(c, fx + 0.5 * u, fy - 0.5 * u, 0.3, fx, fy, 3.4 * u, [
        [0, '#c8c1b8'],
        [1, '#4b443b']
      ]);
      ell(c, fx, fy, 3.2 * u, 3.0 * u);
      c.fill(); // the faceplate's brass rim
      c.fillStyle = rg(c, fx - 0.6 * u, fy - 0.8 * u, 0.2, fx, fy, 2.4 * u, [
        [0, '#3a5060'],
        [0.5, '#0e1a20'],
        [1, '#04080a']
      ]);
      ell(c, fx, fy, 2.3 * u, 2.2 * u);
      c.fill();
      c.strokeStyle = '#595147';
      c.lineWidth = 0.45 * u;
      for (const k of [-0.9, 0, 0.9]) {
        c.beginPath();
        c.moveTo(fx - 2.1 * u, fy + k * u);
        c.lineTo(fx + 2.1 * u, fy + k * u);
        c.stroke();
      } // its bars
      c.strokeStyle = 'rgba(220,236,240,0.4)';
      c.lineWidth = 0.35 * u;
      c.beginPath();
      c.arc(fx, fy, 1.6 * u, 3.6, 4.5);
      c.stroke();
    }
    {
      c.save();
      ell(c, hx + 0.4 * u, hy, 8.4 * u, 8.0 * u);
      c.clip();
      // (9.26.0) verdigris in patches where water sat: low on the bonnet, along the seam, round the ports; never a row
      c.filter = `blur(${Math.max(0.5, 0.35 * u).toFixed(1)}px)`;
      for (const [dx, dy, rx2, ry2, al] of [
        [-5.6, -3.4, 1.6, 0.8, 0.3],
        [-6.4, 2.4, 1.2, 0.7, 0.25],
        [-4.8, 5.8, 1.4, 0.6, 0.22],
        [-1.8, -5.4, 0.7, 0.5, 0.2],
        [0.2, 5.2, 0.6, 0.9, 0.18],
        [3.2, -6.6, 0.8, 0.5, 0.2],
        [-7.0, -0.6, 0.8, 1.6, 0.28]
      ]) {
        c.fillStyle = `rgba(110,150,118,${al})`;
        ell(c, hx + dx * u, hy + dy * u, rx2 * u, ry2 * u, dx * 0.2);
        c.fill();
      }
      c.filter = 'none';
      c.restore();
    }
    if (june) {
      for (const [dx, dy] of [
        [3, -3],
        [-1, 4.5],
        [4.5, -0.5]
      ]) {
        c.fillStyle = 'rgba(20,10,2,0.25)';
        ell(c, hx + dx * u, hy + dy * u, 1.1 * u, 0.7 * u, 0.4);
        c.fill();
        c.strokeStyle = 'rgba(222,218,213,0.25)';
        c.lineWidth = 0.25 * u;
        c.beginPath();
        c.arc(hx + dx * u, hy + dy * u, 1 * u, 3.6, 4.6);
        c.stroke();
      } // dents
      // her lamp on the crown: a brass body, a cracked lens, a weak warm light
      const lx = hx + 8.8 * u,
        // (9.26.0) a turned brass lamp: a domed back, two cooling ribs, a bezel and a reflector round a cracked lens (the crack forks, it is never
        // one stroke)
        ly = hy + 0.6 * u;
      c.fillStyle = 'rgba(20,10,2,0.35)';
      c.beginPath();
      c.ellipse(lx - 1.6 * u, ly + 0.3 * u, 0.8 * u, 2.2 * u, 0, 0, TAU);
      c.fill();
      const lg = c.createLinearGradient(lx - 1.7 * u, 0, lx + 1.7 * u, 0);
      lg.addColorStop(0, '#342f28');
      lg.addColorStop(0.35, '#786e62');
      lg.addColorStop(0.65, '#c1b9af');
      lg.addColorStop(1, '#4b443b');
      c.fillStyle = lg;
      c.beginPath();
      c.moveTo(lx - 1.5 * u, ly - 1.4 * u);
      c.quadraticCurveTo(lx, ly - 2.6 * u, lx + 1.5 * u, ly - 1.4 * u);
      c.lineTo(lx + 1.65 * u, ly + 1.7 * u);
      c.lineTo(lx - 1.65 * u, ly + 1.7 * u);
      c.closePath();
      c.fill();
      for (const yy of [-0.9, -0.2]) {
        c.fillStyle = 'rgba(30,18,4,0.5)';
        c.fillRect(lx - 1.55 * u, ly + yy * u + 0.18 * u, 3.1 * u, 0.16 * u);
        c.fillStyle = 'rgba(255,236,190,0.45)';
        c.fillRect(lx - 1.5 * u, ly + yy * u, 3.0 * u, 0.14 * u);
      }
      c.fillStyle = (() => {
        const g = c.createLinearGradient(lx - 1.9 * u, 0, lx + 1.9 * u, 0);
        g.addColorStop(0, '#3f3931');
        g.addColorStop(0.6, '#c8c1b8');
        g.addColorStop(1, '#4b443b');
        return g;
      })();
      c.beginPath();
      c.ellipse(lx, ly + 1.85 * u, 1.9 * u, 0.62 * u, 0, 0, TAU);
      c.fill(); // the bezel
      c.fillStyle = 'rgba(218,213,207,0.85)';
      ell(c, lx + 0.1 * u, ly + 1.95 * u, 1.4 * u, 0.48 * u);
      c.fill();
      c.strokeStyle = 'rgba(40,24,8,0.7)';
      c.lineWidth = 0.1 * u;
      c.beginPath();
      c.moveTo(lx - 0.9 * u, ly + 1.75 * u);
      c.lineTo(lx - 0.2 * u, ly + 2.0 * u);
      c.lineTo(lx + 0.5 * u, ly + 1.85 * u);
      c.moveTo(lx - 0.2 * u, ly + 2.0 * u);
      c.lineTo(lx + 0.1 * u, ly + 2.3 * u);
      c.moveTo(lx + 0.5 * u, ly + 1.85 * u);
      c.lineTo(lx + 1.0 * u, ly + 2.05 * u);
      c.stroke(); // the crack
      return { lx, ly: ly + 2 * u };
    }
    if (crab) {
      for (let i = 0; i < 11; i++) {
        const a2 = -2.6 + i * 0.5,
          px = hx + 0.4 * u + Math.cos(a2) * (3 + ((i * 37) % 40) / 10) * u,
          py = hy + Math.sin(a2) * (3 + ((i * 53) % 38) / 10) * u;
        c.fillStyle = `rgba(${92 + (i % 3) * 14},${132 + (i % 4) * 8},${104},0.32)`;
        ell(c, px, py, (0.8 + (i % 3) * 0.5) * u, (0.5 + (i % 2) * 0.3) * u, a2);
        c.fill();
      }
      c.fillStyle = '#8a3c24';
      c.beginPath();
      c.moveTo(hx - 6.6 * u, hy + 5.2 * u);
      c.quadraticCurveTo(hx - 8.4 * u, hy + 4.2 * u, hx - 8.0 * u, hy + 6.2 * u);
      c.quadraticCurveTo(hx - 7.4 * u, hy + 5.6 * u, hx - 6.6 * u, hy + 5.2 * u);
      c.fill();
    } /* more verdigris, in patches; a claw's tip on the collar behind */
    lampBox(c, hx + 7.8 * u, hy + 1.8 * u, u, o.lampCol);
    return { lx: hx + 7.8 * u, ly: hy + 1.8 * u };
  }
  if (id === 'h_crew') {
    // (10.2.0, owner: "i agree go ahead") the Station crew's working helmet, so Kade's people are known at a glance: a
    // commercial diver's hard hat (after the Kirby Morgan pattern, from memory: Commons refused that day, to be checked
    // against the owner's photograph): a fibreglass shell in the Station's slate, chipped, on a steel neck ring; a flat
    // port in a bolted steel frame at the front; the cast side block and its regulator at the chin with a hose stub back
    // to the neck; a carrying handle on the crown; and one painted band round the shell, bone, worn through in places.
    collar(c, hx, hy, u, 'steel');
    const sx = hx + 0.5 * u,
      shell = () => {
        c.beginPath();
        c.moveTo(sx - 7.4 * u, hy - 6.6 * u);
        c.bezierCurveTo(sx - 2 * u, hy - 8.6 * u, sx + 5.6 * u, hy - 7.6 * u, sx + 7.9 * u, hy - 2.6 * u);
        c.bezierCurveTo(sx + 9.0 * u, hy + 1.2 * u, sx + 7.2 * u, hy + 5.4 * u, sx + 3.6 * u, hy + 6.9 * u);
        c.lineTo(sx - 3.4 * u, hy + 7.6 * u);
        c.bezierCurveTo(sx - 5.6 * u, hy + 7.7 * u, sx - 7.2 * u, hy + 7.2 * u, sx - 7.4 * u, hy + 6.4 * u);
        c.closePath();
      };
    c.fillStyle = shade(c, hx, hy, u, 10 * u, [
      [0, '#7e868c'],
      [0.45, '#474d54'],
      [1, '#15181c']
    ]);
    shell();
    c.fill();
    c.save();
    shell();
    c.clip();
    c.fillStyle = rg(c, hx - 5 * u, hy - 5 * u, 0.4, hx - 5 * u, hy - 5 * u, 6 * u, [
      [0, 'rgba(120,150,160,0.16)'],
      [1, 'rgba(120,150,160,0)']
    ]);
    c.fillRect(hx - 10 * u, hy - 10 * u, 20 * u, 20 * u); // the water's bounce in its shadow side
    c.fillStyle = (() => {
      const g = c.createLinearGradient(hx - 8 * u, 0, hx - 4.6 * u, 0);
      g.addColorStop(0, 'rgba(4,6,8,0.5)');
      g.addColorStop(1, 'rgba(4,6,8,0)');
      return g;
    })();
    c.fillRect(hx - 9 * u, hy - 9 * u, 5 * u, 18 * u); // the neck ring's shade
    // the band: round the shell above the port, following its curve (a strip bent with the form, never a ruled bar)
    const band = (w, col) => {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.lineCap = 'butt';
      c.beginPath();
      c.moveTo(sx + 2.2 * u, hy - 9 * u);
      c.bezierCurveTo(sx + 4.4 * u, hy - 4 * u, sx + 4.6 * u, hy + 2 * u, sx + 2.6 * u, hy + 8.4 * u);
      c.stroke();
    };
    band(2.1 * u, 'rgba(8,10,12,0.35)');
    band(1.75 * u, '#b9b4a2');
    c.globalCompositeOperation = 'source-atop';
    band(0.5 * u, 'rgba(236,232,214,0.35)');
    for (const [dy, r1, r2, a] of [
      [-5.4, 0.55, 0.16, 0.5],
      [-2.2, 0.2, 0.5, 1.2],
      [1.4, 0.6, 0.14, 2.2],
      [4.6, 0.25, 0.42, 0.3],
      [-0.4, 0.16, 0.14, 0]
    ]) {
      const t2 = (dy + 9) / 17.4,
        bx = sx + (2.2 + 2.3 * Math.sin(t2 * Math.PI) + 0.4 * t2) * u + Math.sin(dy * 2.1) * 0.5 * u;
      c.fillStyle = 'rgba(60,66,72,0.85)';
      ell(c, bx, hy + dy * u, r1 * u, r2 * u, a);
      c.fill();
    } // scraped through to the shell in a few thin places (big round patches read as spots)
    c.globalCompositeOperation = 'source-over';
    for (const [dx, dy, rx2, ry2, al] of [
      [-3.2, -4.8, 1.3, 0.5, 0.22],
      [-5.2, 1.6, 0.7, 1.2, 0.2],
      [6.0, -3.2, 0.9, 0.4, 0.2],
      [0.2, 2.2, 0.5, 0.35, 0.25],
      [-1.6, -1.4, 0.3, 0.6, 0.2]
    ]) {
      c.fillStyle = `rgba(170,176,172,${al})`;
      ell(c, hx + dx * u, hy + dy * u, rx2 * u, ry2 * u, dx);
      c.fill();
    } // chips and scuffs in the gel coat
    c.strokeStyle = 'rgba(6,8,10,0.45)';
    c.lineWidth = 0.6 * u;
    shell();
    c.stroke(); // its edge turning away, inside it
    c.restore();
    c.save();
    shell();
    c.clip();
    c.filter = `blur(${Math.max(0.5, 0.3 * u).toFixed(1)}px)`;
    c.strokeStyle = 'rgba(210,222,226,0.3)';
    c.lineWidth = 0.8 * u;
    c.beginPath();
    c.arc(sx + 0.6 * u, hy - 0.4 * u, 7.6 * u, -0.5, 0.75);
    c.stroke();
    c.filter = 'none';
    c.restore(); // the light along its lit crown
    // the port: a flat plate of glass in a bolted steel frame, standing a little proud at the front (+y), seen at a slant
    {
      const fx = hx + 0.9 * u,
        fy = hy + 6.3 * u,
        fr = (gx2, gy2, w2, h2, r2) => {
          c.beginPath();
          c.roundRect(gx2 - w2 / 2, gy2 - h2 / 2, w2, h2, r2);
        };
      c.fillStyle = 'rgba(4,6,8,0.4)';
      fr(fx - 0.3 * u, fy - 0.3 * u, 6.6 * u, 3.6 * u, 1.1 * u);
      c.fill();
      c.fillStyle = (() => {
        const g = c.createLinearGradient(fx - 3 * u, 0, fx + 3 * u, 0);
        g.addColorStop(0, '#3a3e42');
        g.addColorStop(0.55, '#8c9296');
        g.addColorStop(1, '#b8bebe');
        return g;
      })();
      fr(fx, fy, 6.3 * u, 3.3 * u, 1.0 * u);
      c.fill();
      c.fillStyle = rg(c, fx + 1.2 * u, fy - 0.4 * u, 0.2, fx, fy, 3 * u, [
        [0, '#33464e'],
        [0.55, '#0e181c'],
        [1, '#04080a']
      ]);
      fr(fx, fy, 5.0 * u, 2.1 * u, 0.7 * u);
      c.fill();
      c.save();
      fr(fx, fy, 5.0 * u, 2.1 * u, 0.7 * u);
      c.clip();
      c.fillStyle = 'rgba(214,232,236,0.22)';
      c.beginPath();
      c.ellipse(fx + 1.5 * u, fy - 0.5 * u, 1.3 * u, 0.32 * u, 0.12, 0, TAU);
      c.fill();
      c.restore(); // the sky's last light in the glass
      for (const [bx, by] of [
        [-2.8, -1.25],
        [0, -1.4],
        [2.8, -1.25],
        [-2.8, 1.25],
        [0, 1.4],
        [2.8, 1.25]
      ]) {
        c.fillStyle = 'rgba(0,0,0,0.4)';
        ell(c, fx + bx * u + 0.06 * u, fy + by * u + 0.06 * u, 0.22 * u, 0.22 * u);
        c.fill();
        c.fillStyle = '#c4c8c4';
        ell(c, fx + bx * u, fy + by * u, 0.17 * u, 0.17 * u);
        c.fill();
      }
    }
    // the side block and regulator at the chin, its hose back to the neck ring
    {
      const bx = hx - 3.6 * u,
        by = hy + 6.6 * u;
      c.strokeStyle = '#0c0e10';
      c.lineWidth = 1.0 * u;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(bx - 0.6 * u, by + 0.4 * u);
      c.quadraticCurveTo(hx - 6.4 * u, hy + 9.2 * u, hx - 7.6 * u, hy + 5.2 * u);
      c.stroke();
      c.strokeStyle = 'rgba(150,160,164,0.3)';
      c.lineWidth = 0.2 * u;
      c.beginPath();
      c.moveTo(bx - 0.8 * u, by + 0.75 * u);
      c.quadraticCurveTo(hx - 6.3 * u, hy + 9.4 * u, hx - 7.5 * u, hy + 5.6 * u);
      c.stroke();
      c.fillStyle = 'rgba(4,6,8,0.4)';
      ell(c, bx - 0.25 * u, by - 0.2 * u, 2.1 * u, 1.75 * u);
      c.fill();
      c.fillStyle = rg(c, bx + 0.7 * u, by + 0.6 * u, 0.2, bx, by, 2.2 * u, [
        [0, '#a4aaac'],
        [0.55, '#565c60'],
        [1, '#1c2024']
      ]);
      ell(c, bx, by, 1.9 * u, 1.6 * u, 0.2);
      c.fill();
      c.fillStyle = rg(c, bx + 0.3 * u, by + 0.9 * u, 0.1, bx + 0.2 * u, by + 0.7 * u, 1.1 * u, [
        [0, '#6e7478'],
        [1, '#22262a']
      ]);
      ell(c, bx + 0.2 * u, by + 0.7 * u, 1.05 * u, 0.8 * u);
      c.fill(); // the regulator's cover
      c.fillStyle = '#b0b6b4';
      ell(c, bx + 1.2 * u, by - 0.7 * u, 0.3 * u, 0.3 * u);
      c.fill();
    }
    // the handle on the crown: a bent bar on two feet
    {
      const ax2 = sx + 7.2 * u,
        ay2 = hy - 0.6 * u;
      c.strokeStyle = 'rgba(4,6,8,0.45)';
      c.lineWidth = 0.75 * u;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      const bar = (o2) => {
        c.beginPath();
        c.moveTo(ax2 - 0.2 * u + o2, ay2 - 2.6 * u);
        c.lineTo(ax2 + 1.5 * u + o2, ay2 - 2.0 * u);
        c.lineTo(ax2 + 1.6 * u + o2, ay2 + 1.6 * u);
        c.lineTo(ax2 + o2, ay2 + 2.4 * u);
        c.stroke();
      };
      bar(-0.25 * u);
      c.strokeStyle = '#6a7074';
      c.lineWidth = 0.5 * u;
      bar(0);
      c.strokeStyle = 'rgba(214,222,222,0.4)';
      c.lineWidth = 0.14 * u;
      bar(0.12 * u);
    }
    lampBox(c, hx + 6.6 * u, hy + 5.2 * u, u, o.lampCol);
    return { lx: hx + 6.6 * u, ly: hy + 5.2 * u };
  }
  if (id === 'h_knight') {
    collar(c, hx, hy, u, 'steel');
    for (let k = 0; k < 2; k++) {
      c.fillStyle = rg(c, hx - 5 * u, hy, 0.4, hx - 5 * u, hy, 7 * u, [
        [0, '#7a7e78'],
        [1, '#2a2c2a']
      ]);
      ell(c, hx - 5.2 * u + k * 1.1 * u, hy, 1.4 * u, 7.4 * u - k * 0.6 * u);
      c.fill();
      c.strokeStyle = 'rgba(10,10,10,0.6)';
      c.lineWidth = 0.3 * u;
      c.stroke();
    } // the gorget's lames
    const sk = new Path2D();
    sk.moveTo(hx - 4.8 * u, hy - 7.2 * u);
    sk.bezierCurveTo(hx + 2 * u, hy - 9.6 * u, hx + 9 * u, hy - 5 * u, hx + 8.6 * u, hy + 0.4 * u); // the skull, back to crown
    sk.bezierCurveTo(hx + 8.2 * u, hy + 4 * u, hx + 5 * u, hy + 7.4 * u, hx + 1.6 * u, hy + 10.6 * u); // the visor running forward to its point
    sk.bezierCurveTo(hx - 1.4 * u, hy + 8.4 * u, hx - 4 * u, hy + 7.6 * u, hx - 4.8 * u, hy + 6.8 * u);
    sk.closePath();
    c.fillStyle = shade(c, hx, hy, u, 11 * u, [
      [0, '#c8ccc4'],
      [0.4, '#7c807a'],
      [1, '#262826']
    ]);
    c.fill(sk);
    c.save();
    c.clip(sk);
    c.strokeStyle = 'rgba(10,12,10,0.4)';
    c.lineWidth = 0.7 * u;
    c.stroke(sk);
    c.restore(); // (9.27.0) its edge turning away, never inked
    c.strokeStyle = 'rgba(14,16,14,0.55)';
    c.lineWidth = 0.35 * u;
    c.beginPath();
    c.moveTo(hx + 7.8 * u, hy + 2.6 * u);
    c.bezierCurveTo(hx + 4 * u, hy + 3.2 * u, hx - 1 * u, hy + 3.6 * u, hx - 4.6 * u, hy + 3.4 * u);
    c.stroke(); // the visor's edge
    c.fillStyle = '#060707';
    c.beginPath();
    c.moveTo(hx + 2.6 * u, hy + 9.6 * u);
    c.lineTo(hx + 2.1 * u, hy + 3.9 * u);
    c.lineTo(hx + 1.5 * u, hy + 3.9 * u);
    c.lineTo(hx + 1.9 * u, hy + 9.4 * u);
    c.closePath();
    c.fill(); // the eye slit
    c.fillStyle = 'rgba(6,7,7,0.9)';
    for (let i = 0; i < 4; i++) {
      ell(c, hx - 1.4 * u - i * 0.9 * u, hy + 6.6 * u - i * 0.3 * u, 0.28 * u, 0.28 * u);
      c.fill();
    } // breaths
    // (9.28.0, owner: "floating lines") the comb is the skull's own ridge: raised along its outline, half in it, lit on
    // its crest (it was an arc drawn beside the outline, with a gap)
    const comb = (o) => {
      c.beginPath();
      c.moveTo(hx - 4.4 * u, hy - 7.3 * u + o);
      c.bezierCurveTo(hx + 2 * u, hy - 9.6 * u + o, hx + 9 * u, hy - 5 * u + o, hx + 8.6 * u, hy + 0.4 * u + o);
    };
    c.lineCap = 'round';
    comb(0.25 * u);
    c.strokeStyle = 'rgba(20,22,20,0.5)';
    c.lineWidth = 1.0 * u;
    c.stroke();
    comb(0);
    c.strokeStyle = '#6a6e68';
    c.lineWidth = 0.8 * u;
    c.stroke();
    comb(-0.22 * u);
    c.strokeStyle = 'rgba(230,234,226,0.55)';
    c.lineWidth = 0.22 * u;
    c.stroke();
    for (const [a, rr, tone] of [
      [-2.42, 0.34, '#b8bcb0'],
      [-2.0, 0.3, '#a8aca2'],
      [-1.63, 0.33, '#c0c4b8'],
      [-1.18, 0.28, '#9ea298'],
      [-0.82, 0.32, '#b4b8ac'],
      [-0.4, 0.3, '#a4a89e'],
      [0.02, 0.27, '#b0b4a8']
    ]) {
      const px = hx + 0.8 * u + Math.cos(a) * 6.6 * u,
        py = hy + Math.sin(a) * 6.4 * u;
      c.fillStyle = 'rgba(0,0,0,0.35)';
      ell(c, px + 0.08 * u, py + 0.1 * u, rr * 1.1 * u, rr * 1.1 * u);
      c.fill();
      c.fillStyle = tone;
      ell(c, px, py, rr * u, rr * u);
      c.fill();
    } // rivets, each its own
    c.save();
    c.clip(sk);
    c.filter = `blur(${Math.max(0.4, 0.2 * u).toFixed(1)}px)`;
    for (const [px, py, l] of [
      [-2.6, -6.0, 2.2],
      [-0.4, -5.2, 1.4],
      [1.4, -6.6, 2.8],
      [3.6, -5.4, 1.2]
    ]) {
      c.fillStyle = 'rgba(96,46,22,0.32)';
      c.beginPath();
      c.moveTo(hx + px * u - 0.25 * u, hy + py * u);
      c.quadraticCurveTo(hx + (px - l * 0.5) * u, hy + (py + 0.2) * u, hx + (px - l) * u, hy + (py + 0.5) * u);
      c.lineTo(hx + (px - l) * u, hy + (py + 0.9) * u);
      c.quadraticCurveTo(hx + (px - l * 0.5) * u, hy + (py + 0.6) * u, hx + px * u + 0.25 * u, hy + (py + 0.3) * u);
      c.closePath();
      c.fill();
    }
    c.filter = 'none';
    c.restore(); // rust weeping from the rivets down the steel, each streak its own length
    lampBox(c, hx + 6.6 * u, hy - 1.2 * u, u, o.lampCol);
    return { lx: hx + 6.6 * u, ly: hy - 1.2 * u };
  }
  if (id === 'h_angel') {
    // (9.26.0, owner: the halo floated, the wing was a flat fan, the slit a ruled box, the shell a
    // perfect circle with an inked outline) the halo is carried on two brass stays from the crown; the wing grows from a
    // riveted mount on the shell, feathers each with a shaft and a ragged tip; the slit follows the shell round; the
    // enamel is crazed and chipped, lit at its rim, never outlined
    collar(c, hx, hy, u);
    const zx = hx + 11.4 * u,
      zy = hy + 0.6 * u,
      RX = 1.25 * u,
      RY = 6.2 * u,
      tilt = -0.06;
    const ring = (a0, a1, back) => {
      for (let i = 0; i < 18; i++) {
        const p0 = a0 + ((a1 - a0) * i) / 18,
          p1 = a0 + ((a1 - a0) * (i + 1)) / 18,
          wv = 0.62 + 0.18 * Math.sin(p0 * 5 + 1.3) + 0.1 * Math.sin(p0 * 11);
        const lit = 0.5 + 0.5 * Math.cos(p0 - 3.9);
        c.strokeStyle = back
          ? `rgb(${(58 + lit * 34) | 0},${(56 + lit * 32) | 0},${(50 + lit * 28) | 0})`
          : `rgb(${(112 + lit * 112) | 0},${(110 + lit * 106) | 0},${(102 + lit * 96) | 0})`;
        /* (10.8.0) the ring is worn pale steel, never gold */ c.lineWidth = wv * u;
        c.lineCap = 'round';
        c.beginPath();
        c.ellipse(zx, zy, RX, RY, tilt, p0, p1 + 0.01);
        c.stroke();
      }
    };
    ring(Math.PI, TAU, true); // the halo's far side, behind the stays
    // the wing: behind the shell, from a mount on its back
    const wr = [hx + 3.0 * u, hy - 5.8 * u],
      F = [
        [9.6, 0.7],
        [8.9, 0.56],
        [8.0, 0.44],
        [6.9, 0.33],
        [5.9, 0.22],
        [4.6, 0.12]
      ];
    F.forEach(([L, a], k) => {
      const len = L * u * 1.08,
        ph = 0.22 + a * 1.0,
        ox = wr[0] - k * 0.5 * u,
        oy = wr[1] + k * 0.35 * u;
      const dx = Math.sin(ph),
        dy = -Math.cos(ph),
        nx = Math.cos(ph),
        ny = Math.sin(ph); // along the feather (back and up) and across it (toward its leading edge)
      const tx = ox + dx * len,
        ty = oy + dy * len,
        wd = len * (0.2 - k * 0.012);
      const vane = (o = 0) => {
        c.beginPath();
        c.moveTo(ox + nx * 0.4 * u + o, oy + ny * 0.4 * u + o);
        c.quadraticCurveTo(ox + dx * len * 0.5 + nx * wd * 0.55 + o, oy + dy * len * 0.5 + ny * wd * 0.55 + o, tx + o, ty + o);
        c.lineTo(tx - nx * wd * 0.12 - dx * wd * 0.15 + o, ty - ny * wd * 0.12 - dy * wd * 0.15 + o);
        c.lineTo(tx - nx * wd * 0.3 - dx * wd * 0.1 + o, ty - ny * wd * 0.3 - dy * wd * 0.1 + o); /* a notch worn in its tip */
        c.quadraticCurveTo(
          ox + dx * len * 0.45 - nx * wd * 0.6 + o,
          oy + dy * len * 0.45 - ny * wd * 0.6 + o,
          ox - nx * 0.5 * u + o,
          oy - ny * 0.5 * u + o
        );
        c.closePath();
      };
      const sh = 226 - k * 12;
      c.fillStyle = 'rgba(0,0,0,0.22)';
      vane(0.5 * u);
      c.fill(); // the shadow it casts on the one below
      const g = c.createLinearGradient(ox - nx * wd, oy - ny * wd, ox + nx * wd, oy + ny * wd);
      g.addColorStop(0, `rgb(${sh - 54},${sh - 56},${sh - 62})`);
      g.addColorStop(0.55, `rgb(${sh},${sh - 4},${sh - 18})`);
      g.addColorStop(1, `rgb(${sh - 16},${sh - 20},${sh - 30})`);
      c.fillStyle = g;
      vane();
      c.fill();
      c.save();
      vane();
      c.clip();
      c.strokeStyle = 'rgba(80,72,58,0.25)';
      c.lineWidth = 0.1 * u;
      for (let j = 1; j < 9; j++) {
        const uu = j / 9,
          bx = ox + dx * len * uu,
          by = oy + dy * len * uu;
        c.beginPath();
        c.moveTo(bx, by);
        c.lineTo(bx - nx * wd * 0.7 + dx * wd * 0.5, by - ny * wd * 0.7 + dy * wd * 0.5);
        c.moveTo(bx, by);
        c.lineTo(bx + nx * wd * 0.5 + dx * wd * 0.4, by + ny * wd * 0.5 + dy * wd * 0.4);
        c.stroke();
      }
      c.restore(); // its barbs, slanting out to the tip
      c.strokeStyle = 'rgba(250,246,232,0.6)';
      c.lineWidth = 0.16 * u;
      c.beginPath();
      c.moveTo(ox, oy);
      c.quadraticCurveTo(ox + dx * len * 0.5 + nx * wd * 0.1, oy + dy * len * 0.5 + ny * wd * 0.1, tx - dx * wd * 0.2, ty - dy * wd * 0.2);
      c.stroke();
    }); // its shaft
    {
      c.fillStyle = rg(c, wr[0] + 0.6 * u, wr[1] + 0.4 * u, 0.3, wr[0], wr[1], 2.4 * u, [
        [0, '#bfb7ad'],
        [0.6, '#746a5e'],
        [1, '#36312a']
      ]);
      c.beginPath();
      c.moveTo(wr[0] - 2.2 * u, wr[1] - 0.6 * u);
      c.quadraticCurveTo(wr[0], wr[1] - 2.0 * u, wr[0] + 2.0 * u, wr[1] - 0.2 * u);
      c.quadraticCurveTo(wr[0] + 1.2 * u, wr[1] + 1.8 * u, wr[0] - 0.6 * u, wr[1] + 1.6 * u);
      c.closePath();
      c.fill(); // the wing's mount, a brass shoe on the shell
      for (const [dx, dy] of [
        [-1.2, 0.2],
        [0.9, -0.6],
        [0.3, 0.9]
      ]) {
        c.fillStyle = '#cbc5bd';
        ell(c, wr[0] + dx * u, wr[1] + dy * u, 0.26 * u, 0.26 * u);
        c.fill();
        c.fillStyle = 'rgba(0,0,0,0.45)';
        ell(c, wr[0] + dx * u - 0.08 * u, wr[1] + dy * u + 0.1 * u, 0.16 * u, 0.16 * u);
        c.fill();
      }
    }
    // the shell: a little fuller at the crown than a ball, enamel over brass
    const sh = new Path2D();
    {
      const pts = [];
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU,
          r = 8.3 + 0.35 * Math.cos(a) + 0.12 * Math.sin(a * 3 + 0.4);
        pts.push([hx + 0.6 * u + Math.cos(a) * r * u, hy + 0.4 * u + Math.sin(a) * (r - 0.15) * u]);
      }
      sh.moveTo(pts[0][0], pts[0][1]);
      for (let i = 0; i < 24; i++) {
        const p0 = pts[(i + 23) % 24],
          p1 = pts[i],
          p2 = pts[(i + 1) % 24],
          p3 = pts[(i + 2) % 24];
        sh.bezierCurveTo(
          p1[0] + (p2[0] - p0[0]) / 6,
          p1[1] + (p2[1] - p0[1]) / 6,
          p2[0] - (p3[0] - p1[0]) / 6,
          p2[1] - (p3[1] - p1[1]) / 6,
          p2[0],
          p2[1]
        );
      }
      sh.closePath();
    }
    c.fillStyle = shade(c, hx, hy, u, 10 * u, [
      [0, '#f6f1e4'],
      [0.42, '#cfc7b0'],
      [0.85, '#6e685a'],
      [1, '#4a463c']
    ]);
    c.fill(sh);
    c.save();
    c.clip(sh);
    c.fillStyle = rg(c, hx - 6 * u, hy - 4 * u, 0.5, hx - 6 * u, hy - 4 * u, 6 * u, [
      [0, 'rgba(180,200,210,0.22)'],
      [1, 'rgba(180,200,210,0)']
    ]);
    c.fillRect(hx - 12 * u, hy - 12 * u, 24 * u, 24 * u); // cool light bounced into its shadow side
    c.fillStyle = (() => {
      const g = c.createLinearGradient(hx - 8.4 * u, 0, hx - 4.6 * u, 0);
      g.addColorStop(0, 'rgba(20,16,10,0.4)');
      g.addColorStop(1, 'rgba(20,16,10,0)');
      return g;
    })();
    c.fillRect(hx - 9 * u, hy - 9 * u, 5 * u, 18 * u); // the shade the collar makes under it, soft
    c.strokeStyle = 'rgba(90,80,62,0.22)';
    c.lineWidth = 0.1 * u;
    for (const [x0, y0, x1, y1] of [
      [4.6, -5.2, 2.2, -3.0],
      [2.2, -3.0, 2.8, -0.6],
      [2.2, -3.0, -0.4, -2.2],
      [-3.2, 4.4, -1.0, 6.2],
      [-1.0, 6.2, 0.2, 5.2],
      [5.2, 3.0, 6.6, 1.2]
    ]) {
      c.beginPath();
      c.moveTo(hx + x0 * u, hy + y0 * u);
      c.lineTo(hx + x1 * u, hy + y1 * u);
      c.stroke();
    } // the enamel crazed
    for (const [dx, dy, rr] of [
      [-5.6, -5.0, 0.7],
      [7.4, -3.2, 0.45],
      [-6.4, 5.4, 0.55]
    ]) {
      c.fillStyle = '#5b5349';
      c.beginPath();
      c.ellipse(hx + dx * u, hy + dy * u, rr * u, rr * 0.7 * u, dx * 0.3, 0, TAU);
      c.fill();
      c.fillStyle = 'rgba(255,240,200,0.35)';
      c.beginPath();
      c.ellipse(hx + dx * u + 0.12 * u, hy + dy * u - 0.1 * u, rr * 0.5 * u, rr * 0.3 * u, 0, 0, TAU);
      c.fill();
    } // chips to the brass
    c.restore();
    c.strokeStyle = 'rgba(30,26,20,0.35)';
    c.lineWidth = 0.3 * u;
    c.save();
    c.clip(sh);
    c.stroke(sh);
    c.restore(); // its edge turning away, inside it
    {
      c.strokeStyle = 'rgba(125,116,105,0.75)';
      c.lineWidth = 0.3 * u;
      for (const [a0, a1] of [
        [-1.62, -1.1],
        [-1.0, -0.2],
        [-0.05, 0.55],
        [0.66, 1.02]
      ]) {
        c.beginPath();
        c.arc(hx + 0.6 * u, hy + 0.4 * u, 7.35 * u, a0, a1);
        c.stroke();
      }
    } // the gilt line, worn through in places
    // the slit: a narrow band across the face, bent round the shell, tapering at its ends; its lower lip catches light
    {
      const y0 = hy + 3.0 * u,
        y1 = hy + 8.5 * u,
        xm = hx + 1.55 * u,
        bow = 0.55 * u,
        slit = (dx) => {
          c.beginPath();
          c.moveTo(xm + 0.1 * u + dx, y0);
          c.quadraticCurveTo(xm + 0.55 * u + bow + dx, (y0 + y1) / 2, xm + 0.9 * u + dx, y1);
          c.quadraticCurveTo(xm + 0.0 * u + bow + dx, (y0 + y1) / 2 + 0.2 * u, xm - 0.3 * u + dx, y0 + 0.4 * u);
          c.closePath();
        };
      c.fillStyle = 'rgba(40,34,26,0.35)';
      slit(0.35 * u);
      c.fill();
      c.fillStyle = '#0a0d10';
      slit(0);
      c.fill();
      c.strokeStyle = 'rgba(250,244,228,0.6)';
      c.lineWidth = 0.18 * u;
      c.beginPath();
      c.moveTo(xm - 0.35 * u, y0 + 0.7 * u);
      c.quadraticCurveTo(xm - 0.05 * u + bow, (y0 + y1) / 2 + 0.3 * u, xm + 0.4 * u, y1 - 0.2 * u);
      c.stroke();
      c.strokeStyle = 'rgba(170,200,214,0.3)';
      c.lineWidth = 0.14 * u;
      c.beginPath();
      c.moveTo(xm + 0.3 * u, y0 + 1.2 * u);
      c.quadraticCurveTo(xm + 0.45 * u + bow, (y0 + y1) / 2, xm + 0.7 * u, y1 - 1.4 * u);
      c.stroke();
    } // the glass deep inside it
    // the stays carrying the halo from the crown
    for (const sy of [-3.4, 3.6]) {
      const bx = hx + 7.9 * u + (sy < 0 ? -0.2 * u : 0),
        by = hy + sy * u,
        ex = zx - 0.2 * u,
        ey = zy + sy * 1.55 * u;
      c.fillStyle = '#4e473e';
      ell(c, bx, by, 0.55 * u, 0.42 * u);
      c.fill();
      c.strokeStyle = '#5b5349';
      c.lineWidth = 0.42 * u;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(bx, by);
      c.quadraticCurveTo(bx + 1.6 * u, by + sy * 0.12 * u, ex, ey);
      c.stroke();
      c.strokeStyle = 'rgba(215,211,205,0.55)';
      c.lineWidth = 0.14 * u;
      c.beginPath();
      c.moveTo(bx + 0.2 * u, by - 0.15 * u);
      c.quadraticCurveTo(bx + 1.6 * u, by + sy * 0.12 * u - 0.15 * u, ex, ey - 0.15 * u);
      c.stroke();
    }
    ring(0, Math.PI, false); // its near side, in front of the stays
    for (const [a, sz, ph] of [
      [0.35, 0.24, 0.3],
      [1.05, 0.2, 1.9],
      [1.7, 0.27, 4.1],
      [2.6, 0.18, 2.6]
    ]) {
      const b = 0.55 + 0.45 * Math.sin(t * 1.3 + ph),
        px = zx + Math.cos(a) * RX,
        py = zy + Math.sin(a) * RY;
      c.fillStyle = '#2a2722';
      ell(c, px, py, sz * 1.5 * u, sz * 1.5 * u);
      c.fill();
      c.fillStyle = `rgba(236,244,240,${(0.5 + 0.45 * b).toFixed(3)})`;
      ell(c, px, py, sz * u, sz * u);
      c.fill();
    } // its set lights, in their cups, few and uneven
    lampBox(c, hx + 7.4 * u, hy + 2.8 * u, u, o.lampCol);
    return { lx: hx + 7.4 * u, ly: hy + 2.8 * u };
  }
  if (id === 'h_abyss') {
    // (9.26.0, owner: a perfect black ball with arcs on it) an anglerfish's skull made a helmet: a
    // heavy brow ridge over the port, a crest down the back, overlapping plates over the crown each with its lit edge
    // and the shadow it casts, the jaw guard's teeth; the lure a tapering stalk in joints, its bulb a lumpy esca with
    // filaments, the light in it
    collar(c, hx, hy, u, 'steel');
    const sk = new Path2D();
    {
      const pts = [];
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * TAU;
        let r = 8.4 + 0.25 * Math.sin(a * 3 + 0.6);
        r += 0.9 * Math.exp(-((a - 0.55) ** 2) / 0.05); // the brow ridge, up and forward
        r += 0.55 * Math.exp(-((a + 1.5) ** 2) / 0.12); // the crest at the back of the crown
        pts.push([hx + 0.4 * u + Math.cos(a) * r * u, hy + Math.sin(a) * (r - 0.3) * u]);
      }
      sk.moveTo(pts[0][0], pts[0][1]);
      for (let i = 0; i < 28; i++) {
        const p0 = pts[(i + 27) % 28],
          p1 = pts[i],
          p2 = pts[(i + 1) % 28],
          p3 = pts[(i + 2) % 28];
        sk.bezierCurveTo(
          p1[0] + (p2[0] - p0[0]) / 6,
          p1[1] + (p2[1] - p0[1]) / 6,
          p2[0] - (p3[0] - p1[0]) / 6,
          p2[1] - (p3[1] - p1[1]) / 6,
          p2[0],
          p2[1]
        );
      }
      sk.closePath();
    }
    // spines along the back, each its own length, rooted in the plate
    for (const [a, l] of [
      [-2.55, 1.2],
      [-2.25, 1.9],
      [-1.95, 1.5],
      [-1.6, 2.2],
      [-1.28, 1.4],
      [-0.98, 0.9]
    ]) {
      const r = 8.5 * u,
        bx = hx + 0.4 * u + Math.cos(a) * r,
        by = hy + Math.sin(a) * (r - 0.3 * u);
      c.fillStyle = '#2e322e';
      c.beginPath();
      c.moveTo(bx - Math.sin(a) * 0.45 * u, by + Math.cos(a) * 0.45 * u);
      c.quadraticCurveTo(
        bx + Math.cos(a) * l * 0.6 * u,
        by + Math.sin(a) * l * 0.6 * u,
        bx + Math.cos(a - 0.25) * l * u,
        by + Math.sin(a - 0.25) * l * u
      );
      c.lineTo(bx + Math.sin(a) * 0.4 * u, by - Math.cos(a) * 0.4 * u);
      c.closePath();
      c.fill();
    }
    c.fillStyle = shade(c, hx, hy, u, 10.5 * u, [
      [0, '#5e645c'],
      [0.4, '#2c302c'],
      [1, '#0a0c0a']
    ]);
    c.fill(sk);
    c.save();
    c.clip(sk);
    // the plates over the crown: each a curved edge, lit on its upper lip, casting its shadow onto the next
    for (const [r0, a0, a1, wob] of [
      [7.2, -2.3, -0.3, 0.3],
      [5.8, -2.15, -0.55, -0.25],
      [4.3, -2.0, -0.8, 0.2],
      [2.9, -1.8, -1.05, -0.15]
    ]) {
      const edge = new Path2D();
      for (let i = 0; i <= 20; i++) {
        const a = a0 + ((a1 - a0) * i) / 20,
          r = (r0 + wob * Math.sin(i * 0.45) + 0.08 * Math.sin(i * 1.3)) * u,
          px = hx + 0.4 * u + Math.cos(a) * r,
          py = hy + Math.sin(a) * r;
        i ? edge.lineTo(px, py) : edge.moveTo(px, py);
      }
      c.save();
      c.translate(-0.45 * u, 0);
      c.strokeStyle = 'rgba(0,0,0,0.5)';
      c.lineWidth = 0.7 * u;
      c.filter = `blur(${Math.max(0.5, 0.25 * u).toFixed(1)}px)`;
      c.stroke(edge);
      c.filter = 'none';
      c.restore();
      c.strokeStyle = 'rgba(150,160,146,0.42)';
      c.lineWidth = 0.22 * u;
      c.stroke(edge);
    }
    for (let i = 0; i < 9; i++) {
      const a = -2.6 + ((i * 0.618) % 1) * 3.2,
        r = (2 + ((i * 0.37) % 1) * 6) * u;
      c.fillStyle = `rgba(${i % 3 ? '0,0,0' : '150,160,150'},${i % 3 ? 0.25 : 0.12})`;
      c.beginPath();
      c.ellipse(hx + 0.4 * u + Math.cos(a) * r, hy + Math.sin(a) * r, (0.15 + (i % 4) * 0.06) * u, (0.1 + (i % 3) * 0.05) * u, a, 0, TAU);
      c.fill();
    } // pits in the bone
    c.strokeStyle = 'rgba(0,0,0,0.5)';
    c.lineWidth = 0.5 * u;
    c.stroke(sk); // its edge turning away
    c.restore();
    c.strokeStyle = 'rgba(170,184,170,0.28)';
    c.lineWidth = 0.22 * u;
    c.beginPath();
    c.arc(hx + 0.4 * u, hy, 8.5 * u, -2.2, -0.9);
    c.stroke(); // the light along the crown
    // the brow over the port, and the port in its socket, a lid of skin over its top
    c.fillStyle = '#161a16';
    c.beginPath();
    c.moveTo(hx + 7.6 * u, hy + 1.0 * u);
    c.quadraticCurveTo(hx + 8.6 * u, hy + 4.8 * u, hx + 5.6 * u, hy + 6.8 * u);
    c.quadraticCurveTo(hx + 5.6 * u, hy + 5.0 * u, hx + 4.4 * u, hy + 4.0 * u);
    c.quadraticCurveTo(hx + 6.0 * u, hy + 3.0 * u, hx + 7.6 * u, hy + 1.0 * u);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(150,164,150,0.35)';
    c.lineWidth = 0.2 * u;
    c.beginPath();
    c.moveTo(hx + 7.7 * u, hy + 1.3 * u);
    c.quadraticCurveTo(hx + 8.5 * u, hy + 4.6 * u, hx + 5.9 * u, hy + 6.6 * u);
    c.stroke();
    {
      const fx = hx + 2.9 * u,
        fy = hy + 5.3 * u;
      c.fillStyle = '#060807';
      c.beginPath();
      c.ellipse(fx, fy, 2.4 * u, 1.8 * u, -0.6, 0, TAU);
      c.fill(); // the socket
      c.fillStyle = rg(c, fx - 0.4 * u, fy - 0.6 * u, 0.2, fx, fy, 2 * u, [
        [0, 'rgba(60,96,80,0.95)'],
        [0.6, 'rgba(18,40,32,0.95)'],
        [1, 'rgba(6,14,10,0.95)']
      ]);
      c.beginPath();
      c.ellipse(fx, fy, 1.95 * u, 1.35 * u, -0.6, 0, TAU);
      c.fill();
      c.fillStyle = '#121612';
      c.beginPath();
      c.ellipse(fx + 0.4 * u, fy - 0.3 * u, 2.1 * u, 1.5 * u, -0.6, -0.9, 1.4);
      c.closePath();
      c.fill(); // the lid
      c.strokeStyle = 'rgba(200,230,210,0.35)';
      c.lineWidth = 0.2 * u;
      c.beginPath();
      c.ellipse(fx - 0.2 * u, fy, 1.4 * u, 0.85 * u, -0.6, 3.5, 4.6);
      c.stroke();
    }
    c.fillStyle = '#121412';
    c.beginPath();
    c.moveTo(hx - 3 * u, hy + 7.2 * u);
    c.quadraticCurveTo(hx + 0.4 * u, hy + 9.8 * u, hx + 1.8 * u, hy + 8.4 * u);
    c.quadraticCurveTo(hx + 0.2 * u, hy + 6.4 * u, hx - 2.4 * u, hy + 5.8 * u);
    c.closePath();
    c.fill(); // the jaw guard
    for (const [i, l] of [
      [0, 1.0],
      [1, 1.35],
      [2, 1.15],
      [3, 1.5],
      [4, 1.1],
      [5, 0.8]
    ]) {
      const px = hx - 2.4 * u + i * 0.72 * u,
        py = hy + 7.0 * u + i * 0.32 * u;
      c.fillStyle = (() => {
        const g = c.createLinearGradient(px, py, px + 0.5 * u, py - l * u);
        g.addColorStop(0, '#8a8670');
        g.addColorStop(1, '#e0dcc8');
        return g;
      })();
      c.beginPath();
      c.moveTo(px, py);
      c.quadraticCurveTo(px + 0.1 * u, py - l * 0.6 * u, px + 0.3 * u, py - l * u);
      c.quadraticCurveTo(px + 0.35 * u, py - l * 0.5 * u, px + 0.55 * u, py);
      c.closePath();
      c.fill();
    } // its teeth, few, rooted, each its own
    // the lure: a stalk in joints, thinning toward its end, bowed forward; the esca a lumpy bulb with filaments, lit
    const sx = hx + 7.9 * u,
      sy = hy - 0.6 * u,
      ex = hx + 12.4 * u,
      ey = hy + 6.6 * u,
      cxq = hx + 14.0 * u,
      cyq = hy + 0.2 * u,
      q = (t2) => [
        (1 - t2) * (1 - t2) * sx + 2 * (1 - t2) * t2 * cxq + t2 * t2 * ex,
        (1 - t2) * (1 - t2) * sy + 2 * (1 - t2) * t2 * cyq + t2 * t2 * ey
      ];
    c.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const [x0, y0] = q(i / 12),
        [x1, y1] = q((i + 1) / 12);
      c.strokeStyle = '#2a2e2a';
      c.lineWidth = (0.75 - i * 0.035) * u;
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      c.stroke();
      if (i % 3 === 2) {
        c.fillStyle = '#3c423c';
        ell(c, x1, y1, (0.42 - i * 0.015) * u, (0.42 - i * 0.015) * u);
        c.fill();
      }
    }
    {
      const [x0, y0] = q(0.05),
        [x1, y1] = q(0.9);
      c.strokeStyle = 'rgba(160,176,160,0.3)';
      c.lineWidth = 0.15 * u;
      c.beginPath();
      c.moveTo(x0 + 0.2 * u, y0);
      c.quadraticCurveTo(cxq + 0.2 * u, cyq, x1 + 0.2 * u, y1);
      c.stroke();
    }
    const br = 0.6 + 0.4 * Math.sin(t * 1.1);
    for (const [a, l] of [
      [0.6, 1.4],
      [1.3, 1.0],
      [2.1, 1.6],
      [2.7, 0.9]
    ]) {
      c.strokeStyle = `rgba(150,170,150,0.55)`;
      c.lineWidth = 0.12 * u;
      c.beginPath();
      c.moveTo(ex, ey);
      c.quadraticCurveTo(
        ex + Math.cos(a) * l * 0.6 * u + 0.3 * u,
        ey + Math.sin(a) * l * 0.6 * u,
        ex + Math.cos(a) * l * u,
        ey + Math.sin(a) * l * u
      );
      c.stroke();
    } // the esca's filaments
    c.fillStyle = '#3a423a';
    c.beginPath();
    c.ellipse(ex - 0.1 * u, ey - 0.15 * u, 0.95 * u, 0.85 * u, 0.4, 0, TAU);
    c.fill(); // its skin
    c.fillStyle = `rgba(214,236,214,${(0.65 + 0.3 * br).toFixed(3)})`;
    c.beginPath();
    c.ellipse(ex + 0.15 * u, ey + 0.2 * u, 0.62 * u, 0.5 * u, 0.4, 0, TAU);
    c.fill(); // the light in it, showing through its open end
    c.fillStyle = 'rgba(255,255,250,0.85)';
    c.beginPath();
    c.ellipse(ex + 0.25 * u, ey + 0.25 * u, 0.22 * u, 0.16 * u, 0.4, 0, TAU);
    c.fill();
    return { lx: ex, ly: ey };
  }
  return null;
}
// a small lamp clipped to a helmet (the diver's own head lamp, moved onto the helmet)
function lampBox(c, x, y, u, col) {
  // a small lamp clamped to the helmet: (9.26.0) a turned steel can, its back domed, a raised band, a bezel round the lens toward his front (+y),
  // held by a strap that bends round the shell
  c.strokeStyle = '#4a4640';
  c.lineWidth = 0.32 * u;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 1.3 * u, y - 0.4 * u);
  c.quadraticCurveTo(x - 1.9 * u, y + 0.2 * u, x - 2.0 * u, y + 1.2 * u);
  c.stroke(); // the strap down onto the shell
  const g = c.createLinearGradient(x - 1.4 * u, 0, x + 1.4 * u, 0);
  g.addColorStop(0, '#16181a');
  g.addColorStop(0.3, '#3a3e40');
  g.addColorStop(0.62, '#7a7e7c');
  g.addColorStop(1, '#26282a');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x - 1.2 * u, y - 1.3 * u);
  c.quadraticCurveTo(x, y - 2.3 * u, x + 1.2 * u, y - 1.3 * u);
  c.lineTo(x + 1.35 * u, y + 1.3 * u);
  c.lineTo(x - 1.35 * u, y + 1.3 * u);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(0,0,0,0.45)';
  c.beginPath();
  c.moveTo(x - 1.3 * u, y - 0.55 * u);
  c.lineTo(x + 1.3 * u, y - 0.55 * u);
  c.lineTo(x + 1.32 * u, y - 0.2 * u);
  c.lineTo(x - 1.32 * u, y - 0.2 * u);
  c.closePath();
  c.fill(); // the band's shadow
  c.strokeStyle = 'rgba(200,204,198,0.45)';
  c.lineWidth = 0.14 * u;
  c.beginPath();
  c.moveTo(x - 1.25 * u, y - 0.6 * u);
  c.lineTo(x + 1.25 * u, y - 0.6 * u);
  c.stroke(); // its lit edge
  const bz = c.createLinearGradient(x - 1.6 * u, 0, x + 1.6 * u, 0);
  bz.addColorStop(0, '#2a2c2c');
  bz.addColorStop(0.6, '#9a9c96');
  bz.addColorStop(1, '#3a3c3c');
  c.fillStyle = bz;
  c.beginPath();
  c.ellipse(x, y + 1.45 * u, 1.6 * u, 0.6 * u, 0, 0, Math.PI * 2);
  c.fill(); // the bezel
  c.fillStyle = col || '#3a4448';
  c.beginPath();
  c.ellipse(x, y + 1.6 * u, 1.25 * u, 0.42 * u, 0, 0, Math.PI * 2);
  c.fill(); // the lens, edge on
  c.fillStyle = 'rgba(240,244,236,0.5)';
  c.beginPath();
  c.ellipse(x + 0.45 * u, y + 1.5 * u, 0.35 * u, 0.12 * u, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = 'rgba(230,234,228,0.4)';
  c.lineWidth = 0.2 * u;
  c.beginPath();
  c.moveTo(x + 0.55 * u, y - 1.5 * u);
  c.quadraticCurveTo(x + 0.8 * u, y, x + 0.75 * u, y + 1.1 * u);
  c.stroke();
}

// the helmet's picture for the bag and the shop: stood upright, its face to the right, on a soft contact shadow
export function drawHelmetPicture(c, id, w, h, zoom = 1) {
  // (7.38.0) zoom: the tab's icon shows the helmet filling its box
  const s = (Math.min(w, h) / 30) * zoom;
  c.save();
  c.fillStyle = 'rgba(0,0,0,0.22)';
  c.beginPath();
  c.ellipse(w / 2, h * 0.86, w * 0.22, h * 0.05, 0, 0, TAU);
  c.fill();
  c.translate(w / 2 - s * (id === 'h_angel' ? 1.5 : 0), h * 0.55);
  c.rotate(-Math.PI / 2);
  drawHelmet(c, id, -1.5 * s, -1 * s, s, { noHead: true, t: 0 });
  c.restore();
}
