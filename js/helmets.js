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
  { id: 'h_bubble', name: 'Glass bubble helmet', rarity: 'exotic', health: 300, pearls: 250,
    line: 'A clear dome on a brass neck ring.', desc: 'Pressed glass on a brass collar, the kind first worn in shallow research dives. It shows the face behind it.' },
  { id: 'h_copper', name: 'Copper dress helmet', rarity: 'exotic', health: 300, pearls: 250,
    line: 'Copper and brass, four ports.', desc: 'A copper helmet of the old standard dress: a spun copper bonnet bolted to a brass breastplate, a barred faceplate and side ports.' },
  { id: 'h_knight', name: 'Armet of the drowned order', rarity: 'exotic', health: 300, pearls: 250,
    line: 'A knight\'s helmet, sealed for the deep.', desc: 'A closed steel helmet with a pointed visor and a single eye slit, its comb ridged, its plates riveted and sealed with pitch.' },
  { id: 'h_angel', name: 'Seraph helm', rarity: 'legendary', health: 550, pearls: 1000,
    line: 'Pale wings, and a ring of light above.', desc: 'Bone-white enamel over steel, swept wings at the temples, and above it a worn brass ring set with small lights that never go out.' },
  { id: 'h_abyss', name: 'Abyssal skull', rarity: 'legendary', health: 550, pearls: 1000,
    line: 'An anglerfish\'s skull, and its lure.', desc: 'Black plates grown like a fish\'s skull, a jaw of ridged teeth across the chin, and a lure on a stalk that holds a pale light ahead of the face.' },
  { id: 'h_crab', name: "The crab's house", rarity: 'exotic', health: 300, story: true,
    line: 'A copper helmet with somebody living in it.', desc: 'A copper dress helmet from a ledge at 900 m, gone green. A crab lives in it and has agreed to share. Its eyes come up behind the bonnet now and then.' }, /* (8.6.1, owner) the crab's gift when the story is over: "Take the house. I'll ride." */
  { id: 'h_june', name: 'Lamp helm', rarity: 'legendary', health: 550, pearls: 1000,
    line: 'Brass, with a lamp on its crown.', desc: 'A dented brass helmet with an old brass lamp bolted to its crown, its lens cracked across.' }, /* (8.10.1, owner) sold in the shop now: it was June's, from the 7.37 story Origins replaced (in Origins her old helmet is the crab's house). (8.11.0, owner) a legendary's price, 1,000 pearls */
];
export const HELMET_BY_ID = Object.fromEntries(HELMETS.map((h) => [h.id, h]));

const TAU = Math.PI * 2;
const rg = (c, x0, y0, r0, x1, y1, r1, st) => { const g = c.createRadialGradient(x0, y0, r0, x1, y1, r1); st.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
const ell = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); };
// the brass neck ring every helmet sits on (its band seen from the side), bolts round it
function collar(c, hx, hy, u, tone = 'brass') {
  const x = hx - 6.6 * u, base = tone === 'steel' ? ['#8a8e88', '#3a3c38', '#1c1e1c'] : ['#d8b878', '#8a6a34', '#3a2a14'];
  c.fillStyle = rg(c, x + u, hy - 3 * u, 0.5, x, hy, 8 * u, [[0, base[0]], [0.55, base[1]], [1, base[2]]]); ell(c, x, hy, 1.8 * u, 7.8 * u); c.fill();
  c.strokeStyle = 'rgba(20,14,6,0.7)'; c.lineWidth = 0.4 * u; c.stroke();
  for (let i = -3; i <= 3; i++) { const yy = hy + i * 2.1 * u; c.fillStyle = tone === 'steel' ? '#b0b4ac' : '#f0d898'; ell(c, x + 0.3 * u, yy, 0.42 * u, 0.42 * u); c.fill(); c.fillStyle = 'rgba(0,0,0,0.5)'; ell(c, x + 0.15 * u, yy + 0.12 * u, 0.25 * u, 0.25 * u); c.fill(); }
}
// a shell's form shading: the light from the front and above (+x, +y), the back of the head in shadow
function shade(c, hx, hy, u, r, cols) { return rg(c, hx + 2.6 * u, hy + 2.4 * u, 0.5, hx, hy, r, cols); }

// draws the helmet on his head; returns where its lamp is (local frame), for the beam
export function drawHelmet(c, id, hx, hy, u, o = {}) {
  const t = o.t || 0;
  if (id === 'h_bubble') {
    collar(c, hx, hy, u);
    if (!o.noHead && o.look) drawFace(c, hx, hy, u, o.look); // the face behind the glass
    else { c.fillStyle = 'rgba(30,40,44,0.18)'; ell(c, hx + 0.6 * u, hy, 8.6 * u, 8.6 * u); c.fill(); }
    c.fillStyle = 'rgba(190,214,214,0.10)'; ell(c, hx + 0.8 * u, hy, 9.2 * u, 9.0 * u); c.fill(); // the dome
    c.strokeStyle = 'rgba(12,22,24,0.55)'; c.lineWidth = 0.5 * u; c.stroke();
    c.strokeStyle = 'rgba(236,244,238,0.55)'; c.lineWidth = 0.7 * u; c.beginPath(); c.arc(hx + 0.8 * u, hy, 8.2 * u, -0.25, 0.9); c.stroke(); // the glass's long highlight
    c.strokeStyle = 'rgba(236,244,238,0.25)'; c.lineWidth = 0.4 * u; c.beginPath(); c.arc(hx + 0.8 * u, hy, 7.2 * u, 0.1, 0.6); c.stroke();
    c.fillStyle = 'rgba(250,252,246,0.75)'; ell(c, hx + 6.0 * u, hy + 3.6 * u, 0.9 * u, 0.45 * u, 0.6); c.fill(); // a hard glint
    lampBox(c, hx + 7.6 * u, hy + 2.2 * u, u, o.lampCol);
    return { lx: hx + 7.6 * u, ly: hy + 2.2 * u }; }
  if (id === 'h_copper' || id === 'h_june' || id === 'h_crab') {
    const june = id === 'h_june', crab = id === 'h_crab', cols = june ? [[0, '#e0c080'], [0.4, '#a07a3c'], [1, '#3a2812']] : crab ? [[0, '#b9a274'], [0.45, '#6f6a46'], [1, '#23261a']] /* copper gone green-brown under 900 m of water */ : [[0, '#e8a070'], [0.45, '#a8582e'], [1, '#3e1c0e']];
    if (crab) { const t = o.t || 0, up = 0.5 + 0.5 * Math.sin(t * 0.8); c.lineCap = 'round'; for (const sd of [-1, 1]) { const bx = hx - 5.2 * u + sd * 1.1 * u, by = hy - 5.6 * u; c.strokeStyle = '#7a3420'; c.lineWidth = 0.55 * u; c.beginPath(); c.moveTo(bx, by + 1.6 * u); c.lineTo(bx + sd * 0.4 * u, by - (0.6 + 1.5 * up) * u); c.stroke(); c.fillStyle = '#0a0a08'; ell(c, bx + sd * 0.45 * u, by - (1.0 + 1.5 * up) * u, 0.55 * u, 0.7 * u, sd * 0.3); c.fill(); c.fillStyle = 'rgba(236,230,210,0.7)'; c.fillRect(bx + sd * 0.45 * u - 0.12 * u, by - (1.25 + 1.5 * up) * u, 0.24 * u, 0.24 * u); } } /* the crab, riding behind the bonnet: two eyes on stalks that rise and sink (drawn first, so the copper is in front of them) */
    collar(c, hx, hy, u);
    c.fillStyle = shade(c, hx, hy, u, 9.6 * u, cols); ell(c, hx + 0.4 * u, hy, 8.4 * u, 8.0 * u); c.fill(); // the spun bonnet
    c.strokeStyle = 'rgba(30,14,6,0.6)'; c.lineWidth = 0.4 * u; c.stroke();
    c.strokeStyle = 'rgba(40,20,8,0.45)'; c.lineWidth = 0.3 * u; c.beginPath(); c.arc(hx + 0.4 * u, hy, 5.6 * u, -1.9, 1.9); c.stroke(); // its seam
    for (const [px, py, ar] of [[hx + 1.2 * u, hy - 4.6 * u, 1.5], [hx + 5.4 * u, hy + 1.2 * u, 1.5]]) { c.fillStyle = '#c8a058'; ell(c, px, py, ar * u, ar * u); c.fill(); c.fillStyle = '#10181a'; ell(c, px, py, (ar - 0.45) * u, (ar - 0.45) * u); c.fill(); } // side and top ports
    { const fx = hx + 1.0 * u, fy = hy + 5.0 * u; c.fillStyle = rg(c, fx + 0.5 * u, fy - 0.5 * u, 0.3, fx, fy, 3.4 * u, [[0, '#f0d090'], [1, '#6a4a1c']]); ell(c, fx, fy, 3.2 * u, 3.0 * u); c.fill(); // the faceplate's brass rim
      c.fillStyle = rg(c, fx - 0.6 * u, fy - 0.8 * u, 0.2, fx, fy, 2.4 * u, [[0, '#3a5060'], [0.5, '#0e1a20'], [1, '#04080a']]); ell(c, fx, fy, 2.3 * u, 2.2 * u); c.fill();
      c.strokeStyle = '#7a5a26'; c.lineWidth = 0.45 * u; for (const k of [-0.9, 0, 0.9]) { c.beginPath(); c.moveTo(fx - 2.1 * u, fy + k * u); c.lineTo(fx + 2.1 * u, fy + k * u); c.stroke(); } // its bars
      c.strokeStyle = 'rgba(220,236,240,0.4)'; c.lineWidth = 0.35 * u; c.beginPath(); c.arc(fx, fy, 1.6 * u, 3.6, 4.5); c.stroke(); }
    for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3, px = hx + 0.4 * u + Math.cos(a) * 7.4 * u, py = hy + Math.sin(a) * 7.0 * u; c.fillStyle = 'rgba(120,150,110,0.25)'; ell(c, px, py, (0.6 + (i % 3) * 0.3) * u, 0.4 * u, a); c.fill(); } // verdigris at the rim
    if (june) { for (const [dx, dy] of [[3, -3], [-1, 4.5], [4.5, -0.5]]) { c.fillStyle = 'rgba(20,10,2,0.25)'; ell(c, hx + dx * u, hy + dy * u, 1.1 * u, 0.7 * u, 0.4); c.fill(); c.strokeStyle = 'rgba(255,230,180,0.25)'; c.lineWidth = 0.25 * u; c.beginPath(); c.arc(hx + dx * u, hy + dy * u, 1 * u, 3.6, 4.6); c.stroke(); } // dents
      // her lamp on the crown: a brass body, a cracked lens, a weak warm light
      const lx = hx + 8.8 * u, ly = hy + 0.6 * u; c.fillStyle = rg(c, lx + 0.4 * u, ly - 0.6 * u, 0.2, lx, ly, 2.4 * u, [[0, '#e8c888'], [1, '#5a3e18']]); c.beginPath(); c.roundRect(lx - 1.6 * u, ly - 2.2 * u, 3.2 * u, 4.4 * u, 0.8 * u); c.fill();
      c.fillStyle = 'rgba(255,226,170,0.85)'; ell(c, lx + 0.2 * u, ly + 1.9 * u, 1.3 * u, 0.6 * u); c.fill(); c.strokeStyle = 'rgba(40,24,8,0.8)'; c.lineWidth = 0.2 * u; c.beginPath(); c.moveTo(lx - 0.6 * u, ly + 1.6 * u); c.lineTo(lx + 0.5 * u, ly + 2.3 * u); c.lineTo(lx + 0.9 * u, ly + 1.7 * u); c.stroke(); // the crack
      return { lx, ly: ly + 2 * u }; }
    if (crab) { for (let i = 0; i < 11; i++) { const a2 = -2.6 + i * 0.5, px = hx + 0.4 * u + Math.cos(a2) * (3 + (i * 37 % 40) / 10) * u, py = hy + Math.sin(a2) * (3 + (i * 53 % 38) / 10) * u; c.fillStyle = `rgba(${92 + (i % 3) * 14},${132 + (i % 4) * 8},${104},0.32)`; ell(c, px, py, (0.8 + (i % 3) * 0.5) * u, (0.5 + (i % 2) * 0.3) * u, a2); c.fill(); } c.fillStyle = '#8a3c24'; c.beginPath(); c.moveTo(hx - 6.6 * u, hy + 5.2 * u); c.quadraticCurveTo(hx - 8.4 * u, hy + 4.2 * u, hx - 8.0 * u, hy + 6.2 * u); c.quadraticCurveTo(hx - 7.4 * u, hy + 5.6 * u, hx - 6.6 * u, hy + 5.2 * u); c.fill(); } /* more verdigris, in patches; a claw's tip on the collar behind */
    lampBox(c, hx + 7.8 * u, hy + 1.8 * u, u, o.lampCol);
    return { lx: hx + 7.8 * u, ly: hy + 1.8 * u }; }
  if (id === 'h_knight') {
    collar(c, hx, hy, u, 'steel');
    for (let k = 0; k < 2; k++) { c.fillStyle = rg(c, hx - 5 * u, hy, 0.4, hx - 5 * u, hy, 7 * u, [[0, '#7a7e78'], [1, '#2a2c2a']]); ell(c, hx - 5.2 * u + k * 1.1 * u, hy, 1.4 * u, 7.4 * u - k * 0.6 * u); c.fill(); c.strokeStyle = 'rgba(10,10,10,0.6)'; c.lineWidth = 0.3 * u; c.stroke(); } // the gorget's lames
    const sk = new Path2D(); sk.moveTo(hx - 4.8 * u, hy - 7.2 * u); sk.bezierCurveTo(hx + 2 * u, hy - 9.6 * u, hx + 9 * u, hy - 5 * u, hx + 8.6 * u, hy + 0.4 * u); // the skull, back to crown
    sk.bezierCurveTo(hx + 8.2 * u, hy + 4 * u, hx + 5 * u, hy + 7.4 * u, hx + 1.6 * u, hy + 10.6 * u); // the visor running forward to its point
    sk.bezierCurveTo(hx - 1.4 * u, hy + 8.4 * u, hx - 4 * u, hy + 7.6 * u, hx - 4.8 * u, hy + 6.8 * u); sk.closePath();
    c.fillStyle = shade(c, hx, hy, u, 11 * u, [[0, '#c8ccc4'], [0.4, '#7c807a'], [1, '#262826']]); c.fill(sk); c.strokeStyle = 'rgba(10,12,10,0.7)'; c.lineWidth = 0.45 * u; c.stroke(sk);
    c.strokeStyle = 'rgba(14,16,14,0.55)'; c.lineWidth = 0.35 * u; c.beginPath(); c.moveTo(hx + 7.8 * u, hy + 2.6 * u); c.bezierCurveTo(hx + 4 * u, hy + 3.2 * u, hx - 1 * u, hy + 3.6 * u, hx - 4.6 * u, hy + 3.4 * u); c.stroke(); // the visor's edge
    c.fillStyle = '#060707'; c.beginPath(); c.moveTo(hx + 2.6 * u, hy + 9.6 * u); c.lineTo(hx + 2.1 * u, hy + 3.9 * u); c.lineTo(hx + 1.5 * u, hy + 3.9 * u); c.lineTo(hx + 1.9 * u, hy + 9.4 * u); c.closePath(); c.fill(); // the eye slit
    c.fillStyle = 'rgba(6,7,7,0.9)'; for (let i = 0; i < 4; i++) { ell(c, hx - 1.4 * u - i * 0.9 * u, hy + 6.6 * u - i * 0.3 * u, 0.28 * u, 0.28 * u); c.fill(); } // breaths
    c.strokeStyle = 'rgba(40,42,40,0.9)'; c.lineWidth = 0.9 * u; c.beginPath(); c.moveTo(hx - 3.6 * u, hy - 8.2 * u); c.bezierCurveTo(hx + 3 * u, hy - 9.6 * u, hx + 9.6 * u, hy - 4.6 * u, hx + 9.2 * u, hy + 1.2 * u); c.stroke(); // the comb
    c.strokeStyle = 'rgba(220,226,216,0.5)'; c.lineWidth = 0.35 * u; c.beginPath(); c.moveTo(hx - 3.2 * u, hy - 8.4 * u); c.bezierCurveTo(hx + 3 * u, hy - 9.6 * u, hx + 9.4 * u, hy - 4.8 * u, hx + 9 * u, hy + 0.8 * u); c.stroke();
    for (let i = 0; i < 7; i++) { const a = -2.4 + i * 0.4; c.fillStyle = '#b8bcb0'; ell(c, hx + 0.8 * u + Math.cos(a) * 6.6 * u, hy + Math.sin(a) * 6.4 * u, 0.32 * u, 0.32 * u); c.fill(); } // rivets
    c.fillStyle = 'rgba(80,40,20,0.3)'; for (let i = 0; i < 6; i++) { ell(c, hx - 3 * u + i * 1.6 * u, hy - 6 * u + (i % 2) * 1.2 * u, 0.5 * u, 1.1 * u, 0.5); c.fill(); } // rust weeping from the seams
    lampBox(c, hx + 6.6 * u, hy - 1.2 * u, u, o.lampCol);
    return { lx: hx + 6.6 * u, ly: hy - 1.2 * u }; }
  if (id === 'h_angel') {
    collar(c, hx, hy, u);
    // the wings first, behind the shell: swept back from the temple, layered plates like feathers, pale
    for (let k = 0; k < 5; k++) { const len = (9 - k * 1.1) * u, root = [hx + 2.6 * u - k * 0.9 * u, hy - 4.6 * u], a = Math.PI + 0.75 - k * 0.12;
      const tip = [root[0] + Math.cos(a) * len * -0.25 + len * 0.55, root[1] - len * 0.9];
      c.fillStyle = `rgba(${226 - k * 14},${220 - k * 14},${204 - k * 14},0.95)`; c.beginPath(); c.moveTo(root[0], root[1]); c.quadraticCurveTo(root[0] + len * 0.6, root[1] - len * 0.35, tip[0], tip[1]); c.quadraticCurveTo(root[0] + len * 0.05, root[1] - len * 0.55, root[0] - 1.2 * u, root[1] - 0.4 * u); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(90,84,70,0.55)'; c.lineWidth = 0.25 * u; c.stroke(); }
    c.fillStyle = shade(c, hx, hy, u, 10 * u, [[0, '#f4efe2'], [0.45, '#c8c0aa'], [1, '#5c574a']]); ell(c, hx + 0.6 * u, hy + 0.4 * u, 8.4 * u, 8.2 * u); c.fill(); // the enamel shell
    c.strokeStyle = 'rgba(60,54,42,0.5)'; c.lineWidth = 0.35 * u; c.stroke();
    c.fillStyle = '#0c1014'; c.beginPath(); c.moveTo(hx + 2.4 * u, hy + 8.4 * u); c.lineTo(hx + 1.9 * u, hy + 3.2 * u); c.lineTo(hx + 0.9 * u, hy + 3.2 * u); c.lineTo(hx + 1.3 * u, hy + 8.3 * u); c.closePath(); c.fill(); // the narrow visor: one slit across the face
    c.strokeStyle = 'rgba(200,220,226,0.35)'; c.lineWidth = 0.25 * u; c.beginPath(); c.moveTo(hx + 1.85 * u, hy + 3.6 * u); c.lineTo(hx + 2.2 * u, hy + 7.6 * u); c.stroke();
    c.strokeStyle = 'rgba(150,120,70,0.7)'; c.lineWidth = 0.35 * u; c.beginPath(); c.arc(hx + 0.6 * u, hy + 0.4 * u, 7.4 * u, -1.6, 1.0); c.stroke(); // a thin gilt line round it
    // the halo: a worn brass ring above the crown, seen nearly edge on, set with small lights that breathe
    const zx = hx + 11.2 * u; c.strokeStyle = '#8a6c34'; c.lineWidth = 0.6 * u; ell(c, zx, hy + 0.4 * u, 1.2 * u, 6.4 * u); c.stroke(); c.strokeStyle = 'rgba(240,220,170,0.4)'; c.lineWidth = 0.25 * u; c.beginPath(); c.ellipse(zx, hy + 0.4 * u, 1.2 * u, 6.4 * u, 0, 3.6, 5.6); c.stroke();
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, b = 0.55 + 0.45 * Math.sin(t * 1.3 + i * 1.7); c.fillStyle = `rgba(250,244,226,${(0.55 + 0.45 * b).toFixed(3)})`; ell(c, zx + Math.cos(a) * 1.2 * u, hy + 0.4 * u + Math.sin(a) * 6.4 * u, 0.22 * u, 0.22 * u); c.fill(); }
    lampBox(c, hx + 7.4 * u, hy + 2.8 * u, u, o.lampCol);
    return { lx: hx + 7.4 * u, ly: hy + 2.8 * u }; }
  if (id === 'h_abyss') {
    collar(c, hx, hy, u, 'steel');
    // the skull: black plates, a heavy brow, a jaw guard of ridged teeth across the chin
    c.fillStyle = shade(c, hx, hy, u, 10 * u, [[0, '#5a605a'], [0.45, '#2a2e2a'], [1, '#0a0c0a']]); ell(c, hx + 0.4 * u, hy, 8.6 * u, 8.2 * u); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.7)'; c.lineWidth = 0.4 * u; c.stroke();
    for (let k = 0; k < 4; k++) { c.strokeStyle = 'rgba(120,128,116,0.35)'; c.lineWidth = 0.35 * u; c.beginPath(); c.arc(hx + 0.4 * u, hy, (7.6 - k * 1.5) * u, -2.0 + k * 0.1, -0.4 - k * 0.05); c.stroke(); } // plate edges over the crown
    c.fillStyle = '#1a1e1a'; c.beginPath(); c.moveTo(hx + 7.4 * u, hy + 1.2 * u); c.quadraticCurveTo(hx + 7.8 * u, hy + 5 * u, hx + 5.6 * u, hy + 6.6 * u); c.lineTo(hx + 4.6 * u, hy + 4.2 * u); c.closePath(); c.fill(); // the brow over the port
    { const fx = hx + 2.8 * u, fy = hy + 5.4 * u; c.fillStyle = 'rgba(20,40,34,0.95)'; ell(c, fx, fy, 2.0 * u, 1.4 * u, -0.6); c.fill(); c.strokeStyle = 'rgba(160,200,170,0.25)'; c.lineWidth = 0.25 * u; c.beginPath(); c.ellipse(fx, fy, 1.5 * u, 0.9 * u, -0.6, 3.6, 4.8); c.stroke(); } // a dark port
    c.fillStyle = '#121412'; c.beginPath(); c.moveTo(hx - 3 * u, hy + 7.2 * u); c.quadraticCurveTo(hx + 0.4 * u, hy + 9.6 * u, hx + 1.6 * u, hy + 8.4 * u); c.lineTo(hx - 2.4 * u, hy + 5.8 * u); c.closePath(); c.fill(); // the jaw guard
    for (let i = 0; i < 6; i++) { const px = hx - 2.4 * u + i * 0.72 * u, py = hy + 7.0 * u + i * 0.32 * u; c.fillStyle = '#c8c4b0'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 0.25 * u, py - 1.2 * u); c.lineTo(px + 0.5 * u, py); c.closePath(); c.fill(); } // its teeth, few and rooted on it
    for (let i = 0; i < 5; i++) { const a = -2.3 + i * 0.32; c.fillStyle = '#3a3e38'; c.beginPath(); const bx = hx + 0.4 * u + Math.cos(a) * 8.4 * u, by = hy + Math.sin(a) * 8.0 * u; c.moveTo(bx, by); c.lineTo(bx + Math.cos(a) * 1.6 * u, by + Math.sin(a) * 1.6 * u); c.lineTo(bx + Math.cos(a + 0.2) * 0.6 * u, by + Math.sin(a + 0.2) * 0.6 * u); c.closePath(); c.fill(); } // short spines on the back plates
    // the lure: a stalk from the crown, bowed forward, its bulb holding a pale light
    const sx = hx + 7.6 * u, sy = hy - 0.8 * u, ex = hx + 12.6 * u, ey = hy + 6.4 * u; c.strokeStyle = '#2a2e2a'; c.lineWidth = 0.55 * u; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(hx + 13.6 * u, hy + 0.4 * u, ex, ey); c.stroke();
    const br = 0.6 + 0.4 * Math.sin(t * 1.1); c.fillStyle = `rgba(214,232,200,${(0.7 + 0.3 * br).toFixed(3)})`; ell(c, ex, ey, 0.75 * u, 0.75 * u); c.fill();
    return { lx: ex, ly: ey }; }
  return null;
}
// a small lamp clipped to a helmet (the diver's own head lamp, moved onto the helmet)
function lampBox(c, x, y, u, col) { // a small lamp clamped to the helmet: a steel can seen from the side, its lens toward his front (+y), a band and a screw
  const g = c.createLinearGradient(x - 1.4 * u, 0, x + 1.4 * u, 0); g.addColorStop(0, '#1c1e20'); g.addColorStop(0.45, '#5a5e60'); g.addColorStop(1, '#202224');
  c.fillStyle = g; c.beginPath(); c.moveTo(x - 1.2 * u, y - 1.8 * u); c.lineTo(x + 1.2 * u, y - 1.8 * u); c.lineTo(x + 1.4 * u, y + 1.6 * u); c.lineTo(x - 1.4 * u, y + 1.6 * u); c.closePath(); c.fill();
  c.fillStyle = 'rgba(10,10,10,0.6)'; c.fillRect(x - 1.3 * u, y - 0.4 * u, 2.6 * u, 0.35 * u); // its band
  c.fillStyle = col || '#3a4448'; c.beginPath(); c.ellipse(x, y + 1.6 * u, 1.4 * u, 0.5 * u, 0, 0, Math.PI * 2); c.fill(); // the lens, edge on
  c.strokeStyle = 'rgba(230,234,228,0.45)'; c.lineWidth = 0.25 * u; c.beginPath(); c.moveTo(x - 0.9 * u, y - 1.6 * u); c.lineTo(x - 1.0 * u, y + 1.4 * u); c.stroke(); }

// the helmet's picture for the bag and the shop: stood upright, its face to the right, on a soft contact shadow
export function drawHelmetPicture(c, id, w, h, zoom = 1) { // (7.38.0) zoom: the tab's icon shows the helmet filling its box
  const s = Math.min(w, h) / 30 * zoom; c.save();
  c.fillStyle = 'rgba(0,0,0,0.22)'; c.beginPath(); c.ellipse(w / 2, h * 0.86, w * 0.22, h * 0.05, 0, 0, TAU); c.fill();
  c.translate(w / 2 - s * (id === 'h_angel' ? 1.5 : 0), h * 0.55); c.rotate(-Math.PI / 2);
  drawHelmet(c, id, -1.5 * s, -1 * s, s, { noHead: true, t: 0 });
  c.restore();
}
