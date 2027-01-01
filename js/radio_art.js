// (7.9.9, owner) the radio box at the end of the coconut island, where the island runs on into land: an old military
// field set (from photographs of a BC-1000: two olive-drab steel cases stacked, pressed X ribs, sprung latches, a
// raised top panel with rubber knobs, a dome cap and a stencilled label plate, canvas webbing, a whip antenna), standing
// on a weathered crate half sunk in the sand. Painted once into a picture (the game's rule for static art) and only
// scaled in play. Units: u = one HUD unit at 40 px/m. Origin: the crate's foot, middle.
import { TAU } from './util.js';
let PIC = null;
export function radioPicture() {
  if (PIC) return PIC;
  const Z = 6,
    w = 44,
    h = 100,
    ox = 22,
    oy = 96;
  const c = document.createElement('canvas');
  c.width = w * Z;
  c.height = h * Z;
  const x = c.getContext('2d');
  x.scale(Z, Z);
  x.translate(ox, oy);
  x.lineJoin = 'round';
  x.lineCap = 'round';
  const lin = (x0, y0, x1, y1, stops) => {
    const g = x.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    return g;
  };
  let sd = 9;
  const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const rr = (x0, y0, ww, hh, rad) => {
    x.beginPath();
    x.roundRect(x0, y0, ww, hh, rad);
  };
  // ---- the crate: three weathered planks, grain, nails, its foot sunk in sand ----
  for (let i = 0; i < 3; i++) {
    const y0 = -12 + i * 4;
    rr(-11, y0, 22, 4, 0.6);
    x.fillStyle = lin(0, y0, 0, y0 + 4, [
      [0, i === 0 ? '#9a8058' : '#8a7150'],
      [1, '#5e4a32']
    ]);
    x.fill();
    x.strokeStyle = 'rgba(30,22,12,0.7)';
    x.lineWidth = 0.35;
    x.stroke();
    x.strokeStyle = 'rgba(40,30,18,0.4)';
    x.lineWidth = 0.22;
    for (let k = 0; k < 3; k++) {
      const gy = y0 + 0.9 + k * 1.1 + (r() - 0.5) * 0.3;
      x.beginPath();
      x.moveTo(-10.5, gy);
      x.bezierCurveTo(-4, gy + (r() - 0.5) * 0.6, 3, gy + (r() - 0.5) * 0.6, 10.5, gy);
      x.stroke();
    }
    x.fillStyle = '#2c241a';
    for (const nx of [-9.5, 9.5]) {
      x.beginPath();
      x.arc(nx, y0 + 2, 0.32, 0, TAU);
      x.fill();
    }
  }
  x.fillStyle = lin(-11, 0, 11, 0, [
    [0, 'rgba(40,30,18,0.45)'],
    [0.5, 'rgba(40,30,18,0.1)'],
    [1, 'rgba(40,30,18,0.5)']
  ]);
  rr(-11, -12, 22, 12, 0.6);
  x.fill(); // shaded ends: it has depth
  x.fillStyle = 'rgba(200,180,130,0.85)';
  x.beginPath();
  x.moveTo(-13, 0);
  x.quadraticCurveTo(-8, -2.6, -2, -1.6);
  x.quadraticCurveTo(5, -2.8, 13, 0);
  x.closePath();
  x.fill(); // sand drifted against it
  // ---- the lower case ----
  const OD = [
    [0, '#6b6e48'],
    [0.5, '#53563a'],
    [1, '#33351f']
  ];
  rr(-8.5, -30, 17, 18, 1.4);
  x.fillStyle = lin(-8.5, 0, 8.5, 0, OD);
  x.fill();
  x.strokeStyle = 'rgba(16,16,8,0.75)';
  x.lineWidth = 0.45;
  x.stroke();
  x.strokeStyle = 'rgba(214,214,170,0.22)';
  x.lineWidth = 0.5;
  x.beginPath();
  x.moveTo(-7.5, -29.4);
  x.lineTo(7, -29.4);
  x.stroke(); // its lit top edge
  // the pressed X rib, lit along one side and shadowed along the other
  for (const [a, b, c2, d] of [
    [-7, -28, 7, -14],
    [7, -28, -7, -14]
  ]) {
    x.strokeStyle = 'rgba(16,16,8,0.45)';
    x.lineWidth = 0.9;
    x.beginPath();
    x.moveTo(a + 0.25, b + 0.25);
    x.lineTo(c2 + 0.25, d + 0.25);
    x.stroke();
    x.strokeStyle = 'rgba(200,204,160,0.25)';
    x.lineWidth = 0.4;
    x.beginPath();
    x.moveTo(a, b);
    x.lineTo(c2, d);
    x.stroke();
  }
  // ---- the upper case, set back a little on the lower ----
  rr(-8, -46, 16, 16.4, 1.3);
  x.fillStyle = lin(-8, 0, 8, 0, OD);
  x.fill();
  x.strokeStyle = 'rgba(16,16,8,0.75)';
  x.lineWidth = 0.45;
  x.stroke();
  for (const [a, b, c2, d] of [
    [-6.5, -44, 6.5, -32],
    [6.5, -44, -6.5, -32]
  ]) {
    x.strokeStyle = 'rgba(16,16,8,0.4)';
    x.lineWidth = 0.8;
    x.beginPath();
    x.moveTo(a + 0.25, b + 0.25);
    x.lineTo(c2 + 0.25, d + 0.25);
    x.stroke();
    x.strokeStyle = 'rgba(200,204,160,0.22)';
    x.lineWidth = 0.35;
    x.beginPath();
    x.moveTo(a, b);
    x.lineTo(c2, d);
    x.stroke();
  }
  // sprung latches where the cases meet: a hinged clamp over a staple, each with its own glint
  for (const lx of [-5.6, 4.2]) {
    x.fillStyle = '#2b2c1c';
    x.beginPath();
    x.moveTo(lx, -31.4);
    x.lineTo(lx + 1.5, -31.4);
    x.lineTo(lx + 1.8, -27.6);
    x.lineTo(lx - 0.3, -27.6);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgba(210,210,170,0.35)';
    x.fillRect(lx + 0.2, -31.1, 0.4, 3);
    x.fillStyle = '#1b1c12';
    x.beginPath();
    x.arc(lx + 0.75, -27.4, 0.5, 0, TAU);
    x.fill();
  }
  // ---- the top panel: rubber knobs (ovals, lit on top), a dome cap, the label plate ----
  rr(-7.6, -48.6, 15.2, 3, 0.8);
  x.fillStyle = lin(0, -48.6, 0, -45.6, [
    [0, '#6e7150'],
    [1, '#3e4028']
  ]);
  x.fill();
  x.strokeStyle = 'rgba(16,16,8,0.7)';
  x.lineWidth = 0.35;
  x.stroke();
  for (const [kx, kr, kh] of [
    [-5.6, 1.1, 2.2],
    [-3.2, 0.9, 1.8],
    [3.6, 1.0, 2.0]
  ]) {
    x.fillStyle = '#1c1c16';
    rr(kx - kr, -48.6 - kh, kr * 2, kh, 0.4);
    x.fill();
    x.fillStyle = '#3a3a30';
    x.beginPath();
    x.ellipse(kx, -48.6 - kh, kr, kr * 0.4, 0, 0, TAU);
    x.fill();
    x.fillStyle = 'rgba(220,220,190,0.3)';
    x.beginPath();
    x.ellipse(kx - kr * 0.3, -48.6 - kh, kr * 0.4, kr * 0.15, 0, 0, TAU);
    x.fill();
  }
  x.fillStyle = lin(5.4, -51, 7.6, -48.6, [
    [0, '#a89660'],
    [1, '#5c5030']
  ]);
  x.beginPath();
  x.ellipse(6.3, -48.8, 1.25, 1.6, 0, Math.PI, 0);
  x.fill(); // the dome cap
  rr(-1.8, -45, 5.6, 2.4, 0.3);
  x.fillStyle = '#cdc5a2';
  x.fill();
  x.strokeStyle = 'rgba(40,36,22,0.6)';
  x.lineWidth = 0.2;
  x.stroke();
  x.strokeStyle = 'rgba(40,36,22,0.55)';
  x.lineWidth = 0.18;
  for (const ly of [-44.3, -43.6, -42.9]) {
    x.beginPath();
    x.moveTo(-1.3, ly);
    x.lineTo(3.2 - (ly + 44.3) * 1.2, ly);
    x.stroke();
  } // label plate, its stamped lines
  x.fillStyle = 'rgba(220,214,180,0.5)';
  x.font = '1.5px sans-serif';
  x.fillText('BC-1000', -7, -16.5);
  x.fillText('SIGNAL CORPS', -7, -35); // stencilled marks, faded
  // ---- wear: scratches, chipped edges, rust ----
  x.strokeStyle = 'rgba(200,200,160,0.28)';
  x.lineWidth = 0.2;
  for (let i = 0; i < 18; i++) {
    const sx = -8 + r() * 16,
      sy = -46 + r() * 34,
      l = 0.6 + r() * 1.8,
      a = (r() - 0.5) * 1.4;
    x.beginPath();
    x.moveTo(sx, sy);
    x.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l);
    x.stroke();
  }
  x.fillStyle = 'rgba(120,64,30,0.55)';
  for (let i = 0; i < 9; i++) {
    const sx = (r() < 0.5 ? -8.2 : 7.6) + r() * 0.6,
      sy = -46 + r() * 34;
    x.beginPath();
    x.ellipse(sx, sy, 0.35 + r() * 0.5, 0.25 + r() * 0.35, 0, 0, TAU);
    x.fill();
  }
  // ---- canvas webbing: draped from the upper case down over the lower and onto the crate ----
  const strap = () => {
    x.beginPath();
    x.moveTo(-8.2, -42);
    x.bezierCurveTo(-10.5, -34, -10.2, -22, -9.6, -12.6);
  };
  strap();
  x.strokeStyle = '#3a3c26';
  x.lineWidth = 2.2;
  x.stroke();
  strap();
  x.strokeStyle = '#7a7a52';
  x.lineWidth = 1.6;
  x.stroke();
  x.setLineDash([0.4, 0.6]);
  strap();
  x.strokeStyle = 'rgba(40,40,24,0.5)';
  x.lineWidth = 0.25;
  x.stroke();
  x.setLineDash([]); // its weave
  x.fillStyle = '#9a9478';
  rr(-10.6, -27, 2, 1.4, 0.3);
  x.fill(); // a buckle
  // ---- the whip antenna: a mount on the top, a thin tapering whip with a slight bend, a small tip ----
  x.fillStyle = '#2a2a20';
  rr(1.6, -51.6, 1.6, 3, 0.4);
  x.fill();
  x.fillStyle = 'rgba(210,210,180,0.3)';
  x.fillRect(1.9, -51.4, 0.35, 2.6);
  x.beginPath();
  x.moveTo(2.4, -51.6);
  x.bezierCurveTo(2.9, -66, 4.2, -80, 6.4, -93);
  x.strokeStyle = '#1e1e18';
  x.lineWidth = 0.7;
  x.stroke();
  x.beginPath();
  x.moveTo(2.4, -51.6);
  x.bezierCurveTo(2.9, -66, 4.2, -80, 6.4, -93);
  x.strokeStyle = 'rgba(210,210,180,0.25)';
  x.lineWidth = 0.22;
  x.stroke();
  x.fillStyle = '#2a2a20';
  x.beginPath();
  x.arc(6.45, -93.2, 0.55, 0, TAU);
  x.fill();
  PIC = { c, w, h, ox, oy };
  return PIC;
}
