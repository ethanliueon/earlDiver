// (7.15.0, owner; docs/PLAN_FISH.md) The animals' new renderer: WebGL 1 (every phone's web view has it), one shader for
// every animal, bodies as meshes that swim by bending along their own length in the vertex shader, lit per pixel by the
// light from above and a lamp. First used in the tank room (a3d.js draws each animal into a small hidden canvas, which the
// room's own picture then takes). Tested on the owner's phone on the branch claude/fish-lab: 150 fish at 59 frames a second,
// where drawing them live the old way gave 5.

// ---- small matrix helpers (column-major, as WebGL wants) ----
export const M4 = {
  ident: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul: (a, b) => {
    const o = new Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  },
  persp: (fovy, asp, n, f) => {
    const t = 1 / Math.tan(fovy / 2);
    return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0];
  },
  trans: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  scale: (s) => [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1],
  rotY: (a) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
  },
  rotZ: (a) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  },
  rotX: (a) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
  }
};
// position, heading (yaw about the vertical, 0 = facing +x), pitch (nose up), roll, size
export const pose = (x, y, z, yaw, pitch, roll, s) =>
  M4.mul(M4.trans(x, y, z), M4.mul(M4.rotY(yaw), M4.mul(M4.rotZ(pitch), M4.mul(M4.rotX(roll || 0), M4.scale(s)))));

const VS = `
attribute vec3 aPos; attribute vec3 aNrm; attribute vec2 aUV; attribute vec2 aAux; // aAux: x = place along the body 0 nose .. 1 tail (for the swim wave), y = flutter weight (a fin's free edge)
uniform mat4 uModel, uVP; uniform vec4 uSwim; // phase, amplitude at the tail, at the head, wave number
uniform vec4 uMot, uUVr; uniform vec3 uSplit, uCen; /* (7.25.0) uMot: [how this kind moves (0 the fish's wave, 1 a jet, 2 walking legs, 3 creeping, 4 an umbrella), how far, how fast, its own clock]; uSplit: the line beyond which its arms (web, legs) lie [nx, ny, d]; uCen: its body's middle and how far it rocks */
uniform vec3 uPump; /* (8.0.0) a bell or barrel at the animal's head end that pumps: [how far it draws in, how fast, how far along the body it reaches] */ uniform float uBend, uFlut, uPulse, uLoose, uWing, uVert, uShell, uFin, uFinT; /* (fish-motion) uShell: a painted body, whose normal's x, y carry the way out from the body across a thin part; uFin: how far a fin's rays lean and ripple from their roots (0: the older ripple); uFinT: the fins' own clock */ /* (7.24.0) uVert: the swimming wave runs up and down (a dolphin, a whale), not side to side */ uniform vec2 uRip, uBell; uniform mediump float uTime;    // a turn's curl; time; fin flutter; a squid mantle's breathing
varying vec3 vN, vP, vL; varying vec2 vUV; varying float vSide;
void main() {
  vec3 p = aPos, n = aNrm; float u = aAux.x; vec2 fd = vec2(0.0); if (uShell > 0.5) { fd = aNrm.xy; n = vec3(0.0, 0.0, aNrm.z); } vec3 n0 = n;
  // (7.22.2) a jellyfish's bell: its upper part draws in and opens again (uBell: how far, how fast)
  p.x *= 1.0 - uBell.x * (0.5 + 0.5 * sin(uTime * uBell.y)) * smoothstep(-0.10, 0.20, aPos.y);
  // (8.0.0) a jelly painted side on (its bell leading, its arms trailing) and a salp: the bell or barrel draws in quickly
  // and opens slowly, and the animal slips forward on each stroke
  if (uPump.x > 0.0) { float pk = fract(uTime * uPump.y * 0.159), sq = smoothstep(0.0, 0.22, pk) * (1.0 - smoothstep(0.22, 0.95, pk)), pw = 1.0 - smoothstep(uPump.z * 0.5, uPump.z, u); p.yz *= 1.0 - uPump.x * sq * pw; p.x += uPump.x * 0.10 * sq; }
  // (7.25.0, owner: "all of them are kind of undulating") an animal that is not a fish does not swim with a fish's wave.
  // 1 a jet (octopus, squid, cuttlefish, nautilus): the mantle squeezes fast and fills slowly; on the squeeze the arms are
  //   drawn together behind it and it surges, on the glide they spread a little and sway, lagging; a nautilus also rocks
  // 2 walking (crab, lobster, shrimp): the body is rigid, each leg lifts and reaches in its turn
  // 3 creeping (snail, slug, star, urchin, cucumber, worm): only its soft loose parts sway
  // 4 an umbrella (dumbo, vampire squid): the web opens and closes in slow strokes, the ear fins beat
  if (uMot.x > 0.5) { float fwm = aAux.y, outb = dot(aPos.xy, uSplit.xy) - uSplit.z, armk = smoothstep(0.0, 0.06, outb);
    if (uMot.x < 1.5) { float jp = fract(uTime * uMot.z + uMot.w), sq = smoothstep(0.0, 0.16, jp) * (1.0 - smoothstep(0.16, 0.8, jp));
      vec2 dir = uSplit.xy, perp = vec2(-dir.y, dir.x); float side = dot(p.xy - uCen.xy, perp);
      p.yz = vec2(uCen.y, 0.0) + (p.yz - vec2(uCen.y, 0.0)) * (1.0 - uMot.y * 0.55 * sq * (1.0 - armk) * (1.0 - min(1.0, fwm * 5.0)));
      float reach = smoothstep(0.0, 0.3, outb);
      p.xy -= perp * side * armk * reach * (uMot.y * 2.2 * sq - 0.12 * (1.0 - sq));
      p.xy += perp * armk * reach * 0.035 * sin(uTime * 1.6 - outb * 8.0 + uMot.w * 6.2832);
      p.xy -= dir * uMot.y * 0.16 * sq;
      float ra = uCen.z * (sq - 0.25), cr = cos(ra), sr = sin(ra); p.xy = uCen.xy + mat2(cr, sr, -sr, cr) * (p.xy - uCen.xy);
    } else if (uMot.x < 2.5) { float lp = uTime * uMot.z * 6.2832 + floor(aPos.x * 16.0) * 2.4 + step(0.0, aPos.x) * 1.3 + uMot.w * 6.2832;
      p.y += fwm * uMot.y * max(0.0, sin(lp)); p.x += fwm * uMot.y * 0.9 * cos(lp);
    } else if (uMot.x < 3.5) { p.x += fwm * uMot.y * sin(uTime * uMot.z * 6.2832 + aPos.y * 7.0 + aPos.x * 3.0 + uMot.w * 6.2832);
    } else { float st = 0.5 + 0.5 * sin(uTime * uMot.z * 6.2832 + uMot.w * 6.2832), st2 = st * st * (3.0 - 2.0 * st);
      p.x = uCen.x + (p.x - uCen.x) * (1.0 - uMot.y * st2 * armk * (0.4 + 0.6 * smoothstep(0.0, 0.3, outb)));
      p.y += uMot.y * 0.10 * st2 + (1.0 - armk) * min(1.0, fwm * 3.0) * 0.045 * abs(aPos.x - uCen.x) * 6.0 * sin(uTime * uMot.z * 6.2832 + 1.2 + uMot.w * 6.2832); } }
  // (squid) the mantle draws in as it jets
  p.yz *= 1.0 - uPulse * sin(3.14159 * clamp(u, 0.0, 1.0));
  // the swim: a wave travelling tailward, small at the head, large at the tail; and the C of a turn
  // (7.19.0, owner) loose parts (a fin's free edge, a rod, a crest, an oar: aAux.y, 0 at the body .. 1 far out on a thin
  // part) trail behind the body's wave and swing a little wider; uWing: a ray's wings beat (the wave grows out from
  // the mid line); uSwim's wave is quietened by the caller for an animal standing still
  float fw = aAux.y;
  float amp = (uSwim.z + (uSwim.y - uSwim.z) * u * u) * (1.0 + fw * uLoose * 0.7);
  float ph = uSwim.w * u - uSwim.x - fw * uLoose * 1.1;
  float wg = uWing * aPos.y * aPos.y * 9.0 * sin(uSwim.w * 0.6 * u - uSwim.x);
  float wv = amp * sin(ph); float dz = wv * (1.0 - uVert) + uBend * (u - 0.3) * abs(u - 0.3) * 1.6 * (1.0 + fw * uLoose * 0.5) + wg; p.y += wv * uVert * 1.15;
  float sl = -((2.0 * (uSwim.y - uSwim.z) * u * sin(ph) + amp * uSwim.w * cos(ph)) * (1.0 - uVert) + uBend * 3.2 * abs(u - 0.3)); // d(dz)/dx
  p.z += dz;
  n = normalize(vec3(n.x - sl * n.z, n.y, n.z + sl * n.x));
  // a fin's free edge ripples
  // (fish-motion, owner: the big fish's fins did not move as a real fish's do) a fin is rays rooted in the body: each
  // ray rocks fore and aft about its root (the further out, the further it moves; the root stays where it grows), a
  // wave of that rocking runs tailward along the fin, the free edge rises and dips as it passes, and the membrane
  // swings out of the picture and back. The tail's rays (which point along the body) take the sideways ripple only.
  if (uFin > 0.0) { float a = fw * uFin, fph = uFinT * uRip.x + aPos.x * uRip.y + aPos.y * 2.0, lean = abs(fd.y);
    p.x += lean * a * sin(fph); p.xy += fd * lean * a * 0.4 * sin(fph + 1.3); p.z += a * 1.5 * cos(fph);
  } else {
  float fr = min(1.0, aAux.y * 3.0); /* the ripple is full a short way out from the body (a low back fin ripples as much as a long ray) */
  float fl = fr * uFlut * sin(uTime * uRip.x + aPos.x * uRip.y + aPos.y * 5.0); /* (7.19.0) uRip: the ripple's pace and its wave number along the body (a ribbon fish's back fin: slow, many waves) */
  p += n0 * fl;
  // (7.19.0) seen from the side a sideways ripple cannot be seen, so a loose part also sways in the picture's own plane:
  // its rays lean fore and aft as the ripple passes, and long parts (a rod, an oar, a crest) bob slowly
  p.y += fr * uFlut * 0.8 * cos(uTime * uRip.x + aPos.x * uRip.y); p.x += fr * uFlut * 0.5 * sin(uTime * uRip.x + aPos.x * uRip.y);
  }
  p.y += fw * fw * uLoose * 0.022 * sin(uTime * 1.3 + aPos.x * 4.0 + aPos.y * 3.0);
  vec4 w = uModel * vec4(p, 1.0);
  vP = w.xyz; vN = mat3(uModel) * n; vL = aPos; vUV = aUV * uUVr.zw + uUVr.xy; /* (7.26.0) the frame's own cell of a sheet of posed frames */ vSide = aNrm.z;
  gl_Position = uVP * w;
}`;

const FS = `
precision mediump float;
varying vec3 vN, vP, vL; varying vec2 vUV; varying float vSide;
uniform float uComb; /* (8.0.0) a comb jelly's rows: how strongly light runs down them in colours */ uniform float uMode, uTime, uFlash, uTwo, uCaus, uFog, uAlpha, uDetail, uHaze, uRim, uLod; uniform vec3 uGlow; /* (7.24.0) uGlow: the light organs' own life: x how bright their rare moments are, y a sweep's place along the body (0 nose .. 1 tail, under 0 none), z a startle's flash */ /* uLod: 0 near (everything), 1 middle (no surface net of light), 2 far (see below) */ /* (7.17.1) uHaze: how much water lies between it and the eye; uRim: the water's colour taken at its turning edges */ // uDetail: 0 a speck on screen .. 1 large (fine relief and glints only show on a large animal: small, they flicker)
uniform vec3 uCam, uLamp, uLampCol, uAmbTop, uAmbLow, uWater, uColA, uColB, uColC;
uniform sampler2D uTex, uNrm;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { return vnoise(p) * 0.55 + vnoise(p * 2.3 + 7.1) * 0.3 + vnoise(p * 5.1 + 3.3) * 0.15; }
void main() {
  vec3 N = normalize(vN), V = normalize(uCam - vP);
  vec3 alb = uColA; float spec = 0.25, a = 1.0, wet = 36.0, emis = 0.0;
  float u = vUV.x, v = vUV.y, d = v < 0.5 ? v * 2.0 : (1.0 - v) * 2.0; // d: 0 along the back, 1 along the belly
  if (uMode < 0.5) {            // a shark's skin: countershaded, the line between back and belly soft and uneven
    float line = 0.56 + 0.05 * sin(u * 9.0) + (fbm(vec2(u * 14.0, v * 6.0)) - 0.5) * 0.10;
    float k = smoothstep(line - 0.07, line + 0.07, d);
    vec3 back = uColA * (0.86 + 0.28 * fbm(vec2(u * 26.0, v * 14.0)));  // faint mottling, never a pattern
    alb = mix(back, uColB, k);
    alb *= 1.0 - 0.10 * smoothstep(0.75, 1.0, d);                         // the belly's own shadow line
    // five gill slits, short dark curves ahead of the pectoral fin
    for (int i = 0; i < 5; i++) { float gu = 0.195 + float(i) * 0.0125 + (d - 0.5) * 0.012; float g = smoothstep(0.0022, 0.0006, abs(u - gu)) * smoothstep(0.30, 0.36, d) * smoothstep(0.66, 0.60, d); alb = mix(alb, uColA * 0.35, g * 0.8); }
    // the eye: round, dark, a pale ring and a wet glint
    vec2 e = vec2((u - 0.082) / 0.011, (d - 0.47) / 0.060); float er = length(e);
    alb = mix(alb, vec3(0.74, 0.72, 0.62), smoothstep(1.25, 1.05, er) * 0.8);
    alb = mix(alb, vec3(0.02, 0.025, 0.03), smoothstep(0.95, 0.8, er));
    if (er < 1.0) { spec = 1.2; wet = 90.0; }
    // nostril and the mouth's line under the snout
    alb = mix(alb, uColA * 0.3, smoothstep(0.004, 0.001, abs(u - 0.034)) * smoothstep(0.08, 0.02, abs(d - 0.60)) * 0.7);
    alb = mix(alb, uColB * 0.45, smoothstep(0.006, 0.002, abs(d - 0.90 + (u - 0.09) * 1.2)) * smoothstep(0.045, 0.06, u) * smoothstep(0.135, 0.12, u) * 0.7);
  } else if (uMode < 1.5) {     // a squid's skin: chromatophores opening and closing, red over pale
    // (owner) not dotted: broad soft patches that open and close slowly, a fine grain only just seen; a flash washes the
    // whole body pale and back
    float cells = fbm(vec2(u * 9.0, v * 5.0) + uTime * 0.04), fine = vnoise(vec2(u * 70.0, v * 40.0));
    float open = smoothstep(0.05, 0.95, cells * 0.55 + (fine - 0.5) * 0.10 + (1.0 - uFlash) * 1.15 - 0.30);
    alb = mix(uColB, uColA, clamp(open, 0.0, 1.0));
    alb *= 0.93 + 0.07 * fine;
    alb = mix(alb, uColB, 0.22 * smoothstep(0.6, 1.0, d));     // paler underneath
    spec = 0.55; wet = 60.0;
    if (uColC.x > 0.5) {        // the head: a big eye each side
      vec2 e = vec2((u - uColC.y) / 0.16, (d - 0.5) / 0.20); float er = length(e);
      alb = mix(alb, vec3(0.86, 0.84, 0.74), smoothstep(1.2, 1.0, er));
      alb = mix(alb, vec3(0.015, 0.015, 0.02), smoothstep(0.72, 0.6, er));
      if (er < 1.05) { spec = 1.6; wet = 120.0; }
    }
    if (uColC.z > 0.5) {        // an arm: two rows of pale suckers down its inner face
      float inner = smoothstep(0.16, 0.06, abs(v - 0.5));
      float row = smoothstep(0.42, 0.2, length(vec2(fract(u * 26.0) - 0.5, (abs(v - 0.5) - 0.045) * 12.0)));
      alb = mix(alb, vec3(0.90, 0.82, 0.76), inner * 0.55 + row * inner * 0.45);
    }
  } else if (uMode < 2.5) {     // a painted animal: its picture, its own surface relief
    vec4 t = texture2D(uTex, vUV, -0.9); if (t.a < 0.06) discard; /* (7.18.2, owner: thin, almost clear fins) a part painted part see-through stays so: its alpha becomes coverage (below), no longer cut at a half */ /* (7.17.0) a step sharper than the mip the size asks for: small in the sea, its marks blurred away */
    alb = t.rgb / max(t.a, 0.06); a = smoothstep(0.06, 0.92, t.a);
    // (8.0.0) a comb jelly does not pulse: it rows with eight lines of beating plates, and the beat shows as bands of
    // colour running down each line (light split by the plates). The painted rows are its palest marks; the colour is laid
    // only on them, in waves that travel tailward, most of each row dark at any moment.
    if (uComb > 0.0) { float lum = dot(alb, vec3(0.333)), sat = max(alb.r, max(alb.g, alb.b)) - min(alb.r, min(alb.g, alb.b)); float cm = smoothstep(0.40, 0.72, lum) * (1.0 - smoothstep(0.22, 0.55, sat)); float cp = vUV.y * 24.0 + vUV.x * 7.0 - uTime * 3.0; vec3 rb = 0.55 + 0.45 * cos(6.2831 * (cp * 0.11 + vec3(0.0, 0.33, 0.67))); alb = mix(alb, rb, cm * uComb * pow(0.5 + 0.5 * sin(cp), 3.0)); }
    if (uLod < 1.5) { /* (7.17.2, owner) far: the picture on the body's plain shape, no fine relief, sheen or light organs to work out */
    vec3 nm = texture2D(uNrm, vUV).xyz * 2.0 - 1.0; nm.xy *= uDetail; nm = normalize(nm);
    // the relief is painted for the near side; the far side is its mirror
    vec3 T = normalize(vec3(N.z, 0.0, -N.x) * sign(vSide)), B = vec3(0.0, 1.0, 0.0);
    N = normalize(N * nm.z + T * nm.x + B * nm.y);
    float gl0 = texture2D(uNrm, vUV).a; emis = smoothstep(0.90, 0.97, gl0); // (7.16.0) a light organ: painted at full gloss, it gives its own light
    spec = (0.10 + 0.55 * min(gl0, 0.88)) * (0.25 + 0.75 * uDetail); wet = 42.0;
    }
  } else if (uMode < 3.5) {     // a fin: thin, darker toward its free edge, a little light through it
    float tip = smoothstep(uColC.x, uColC.y, uColC.z > 0.5 ? u : v);  // toward the tip, or (a tail) toward the trailing edge
    alb = mix(uColA, uColB, tip);
    if (uFlash < 0.5) alb *= 0.92 + 0.08 * sin(u * 40.0 + v * 6.0);  // fine rays (a bony fish's fins; a shark's are skin)
    else alb *= 0.9 + 0.2 * fbm(vec2(u * 9.0, v * 14.0));
    spec = 0.2;
  } else {                      // plain matte (the stand-in diver)
    alb = uColA * (0.9 + 0.2 * fbm(vUV * 40.0)); spec = 0.12; wet = 12.0;
  }
  if (uTwo > 0.5 && dot(N, V) < 0.0) N = -N;
  // the water's light: more from above than below
  vec3 hemi = mix(uAmbLow, uAmbTop, uTwo > 0.5 ? 0.62 : N.y * 0.5 + 0.5);  // a thin fin lets the light through: never as dark underneath as a body
  // the lamp: a point of light, falling off with distance, wrapping a little round the body
  vec3 Ld = uLamp - vP; float dist = length(Ld); Ld /= dist;
  float att = 1.0 / (1.0 + 0.11 * dist * dist);
  float dif = max(0.0, (dot(N, Ld) + 0.25) / 1.25);
  vec3 H = normalize(Ld + V); float sp = pow(max(dot(N, H), 0.0), wet) * spec;
  // light through the surface: a slow net of brighter lines on what faces up
  float c1 = vnoise(vP.xz * 6.3 + vec2(uTime * 0.35, uTime * 0.21)), c2 = vnoise(vP.xz * 8.9 - vec2(uTime * 0.27, uTime * 0.33) + 4.0);
  float caus = uCaus * max(N.y, 0.0) * smoothstep(0.45, 1.0, 1.0 - abs(c1 - c2) * 2.2) * 0.16; /* (8.2.1, owner: "very obvious and inorganic ... shades whitely") it was a hard-edged band that nearly doubled the light and burnt the animal out to white as it slid over: now a soft, faint dapple */
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  if (uLod > 1.5) { caus = 0.0; sp = 0.0; }
  vec3 col = alb * (hemi * (1.0 + caus * 1.6) + uLampCol * dif * att) + uLampCol * sp * att + uAmbTop * rim * 0.35 * max(N.y * 0.5 + 0.5, 0.0);
  // (7.24.0, owner: "bright like LEDs ... they turn it on, flash it, sweep it through their body ... twinkles and brief flashes")
  // a painted light organ is dark most of the time: a faint ember, each organ winking on by itself now and then (its own
  // slow clock), a band of light that runs along the body when the animal sweeps, all of them at once when it is startled
  if (emis > 0.0) { float oh = fract(sin(dot(floor(vUV * 46.0), vec2(127.1, 311.7))) * 43758.5453), ck = uTime * (0.11 + 0.17 * oh) + oh * 17.0, wk = smoothstep(0.86, 1.0, sin(ck * 6.2832) * 0.5 + 0.5 + 0.12 * sin(uTime * 0.7 + oh * 40.0));
    float sw = uGlow.y < 0.0 ? 0.0 : smoothstep(0.10, 0.0, abs(vUV.x - uGlow.y)), lv = 0.10 + uGlow.x * (0.9 * wk + 1.1 * sw) + uGlow.z * (0.6 + 0.4 * oh);
    vec3 oc = alb.r > alb.g * 1.5 && alb.r > alb.b * 1.5 ? alb : vec3(0.42, 0.66, 1.0) * (0.5 + 0.5 * dot(alb, vec3(0.33))); /* living light is blue (a red organ stays red) */
    col = mix(col, oc * (0.2 + 1.3 * min(1.0, lv)), emis); }
  float fog = 1.0 - exp(-uFog * length(uCam - vP));
  col = mix(col, uWater, clamp(fog, 0.0, 1.0));
  // (7.17.1, owner) it sits in the water, not on it: its edges turn into the water's colour and the water between dulls it
  col = mix(col, uWater * (0.55 + 0.45 * (N.y * 0.5 + 0.5)), clamp(rim * uRim, 0.0, 0.85));
  col = mix(col, uWater, uHaze);
  if (uMode > 1.5 && uMode < 2.5) gl_FragColor = vec4(col * a, a); /* a painted body: premultiplied, its alpha the pixel's coverage (a clear fin shows the water through it) */
  else gl_FragColor = vec4(col, a * uAlpha);
}`;

export function makeGL(canvas, clear = false) {
  // clear: a see-through picture (an animal to lay over another canvas)
  const gl = canvas.getContext('webgl', { antialias: true, alpha: clear, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (t, s) => {
    const o = gl.createShader(t);
    gl.shaderSource(o, s);
    gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
    return o;
  };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  const U = {},
    n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const inf = gl.getActiveUniform(pr, i);
    U[inf.name] = gl.getUniformLocation(pr, inf.name);
  }
  const A = {
    aPos: gl.getAttribLocation(pr, 'aPos'),
    aNrm: gl.getAttribLocation(pr, 'aNrm'),
    aUV: gl.getAttribLocation(pr, 'aUV'),
    aAux: gl.getAttribLocation(pr, 'aAux')
  };
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  const R = { gl, U, A, pr, draws: 0 };
  // a mesh on the card: interleaved pos(3) nrm(3) uv(2) aux(2)
  R.mesh = (m, dynamic) => {
    const vb = gl.createBuffer(),
      ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, m.v, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.i, gl.STATIC_DRAW);
    return { vb, ib, n: m.i.length };
  };
  R.update = (h, m) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, h.vb);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.v);
  };
  R.set = (o) => {
    for (const k in o) {
      const v = o[k],
        l = U[k];
      if (l == null) continue;
      if (typeof v === 'number') gl.uniform1f(l, v);
      else if (v.length === 2) gl.uniform2fv(l, v); /* (7.22.2) two-number settings were dropped before: the fins' ripple never ran */
      else if (v.length === 3) gl.uniform3fv(l, v);
      else if (v.length === 4) gl.uniform4fv(l, v);
      else if (v.length === 16) gl.uniformMatrix4fv(l, false, v);
    }
  };
  R.draw = (h) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, h.vb);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, h.ib);
    const S = 40;
    gl.enableVertexAttribArray(A.aPos);
    gl.vertexAttribPointer(A.aPos, 3, gl.FLOAT, false, S, 0);
    gl.enableVertexAttribArray(A.aNrm);
    gl.vertexAttribPointer(A.aNrm, 3, gl.FLOAT, false, S, 12);
    gl.enableVertexAttribArray(A.aUV);
    gl.vertexAttribPointer(A.aUV, 2, gl.FLOAT, false, S, 24);
    gl.enableVertexAttribArray(A.aAux);
    gl.vertexAttribPointer(A.aAux, 2, gl.FLOAT, false, S, 32);
    gl.drawElements(gl.TRIANGLES, h.n, gl.UNSIGNED_SHORT, 0);
    R.draws++;
  };
  R.tex = (src, unit) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, unit === 0 ? 1 : 0);
    /* (7.18.2) the picture (unit 0) is taken premultiplied, so a part see-through part keeps its true colour when the picture is seen small; the relief (unit 1) is not a colour and stays as it is */ gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      src
    );
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    {
      const ax = gl.getExtension('EXT_texture_filter_anisotropic');
      if (ax) gl.texParameterf(gl.TEXTURE_2D, ax.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ax.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    }
    /* (7.17.0) the pictures are stretched to squares: without this the long way blurs the short way */ gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MAG_FILTER,
      gl.LINEAR
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  R.free = (h) => {
    if (h.vb) gl.deleteBuffer(h.vb);
    if (h.ib) gl.deleteBuffer(h.ib);
  };
  R.freeTex = (t) => gl.deleteTexture(t);
  R.bindTex = (t, unit, name) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform1i(U[name], unit);
  };
  return R;
}

// ---- mesh builders. A vertex: x y z, nx ny nz, u v, along flutter ----
function finish(P, UV, AUX, idx, flip) {
  // normals from the faces round each vertex
  const n = P.length / 3,
    Nn = new Float32Array(n * 3);
  for (let k = 0; k < idx.length; k += 3) {
    const a = idx[k] * 3,
      b = idx[k + 1] * 3,
      c = idx[k + 2] * 3;
    const ux = P[b] - P[a],
      uy = P[b + 1] - P[a + 1],
      uz = P[b + 2] - P[a + 2],
      vx = P[c] - P[a],
      vy = P[c + 1] - P[a + 1],
      vz = P[c + 2] - P[a + 2];
    const nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    for (const q of [a, b, c]) {
      Nn[q] += nx;
      Nn[q + 1] += ny;
      Nn[q + 2] += nz;
    }
  }
  const v = new Float32Array(n * 10);
  for (let i = 0; i < n; i++) {
    let x = Nn[i * 3],
      y = Nn[i * 3 + 1],
      z = Nn[i * 3 + 2];
    const l = (Math.hypot(x, y, z) || 1) * (flip ? -1 : 1);
    v.set([P[i * 3], P[i * 3 + 1], P[i * 3 + 2], x / l, y / l, z / l, UV[i * 2], UV[i * 2 + 1], AUX[i * 2], AUX[i * 2 + 1]], i * 10);
  }
  return { v, i: new Uint16Array(idx) };
}
// a body lofted along x from its side outline: top(u) above the line, bot(u) below it (negative), wid(u) its half width;
// x0 the nose's place, len its length; the ring starts along the back (v 0), the belly at v 0.5
export function loft({ N = 40, M = 20, top, bot, wid, x0 = 0.5, len = 1, alongFn, flat = 0 }) {
  const P = [],
    UV = [],
    AUX = [],
    idx = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N,
      t = top(u),
      b = bot(u),
      w = wid(u),
      cy = (t + b) / 2,
      ry = (t - b) / 2;
    for (let j = 0; j <= M; j++) {
      const a = (j / M) * Math.PI * 2,
        ca = Math.cos(a),
        sa = Math.sin(a);
      // a little flatter underneath than above, as real bodies are
      const yy = cy + ry * ca * (ca < 0 ? 1 - flat * 0.25 : 1),
        zz = w * sa * (1 + flat * 0.18 * Math.max(0, -ca));
      P.push(x0 - u * len, yy, zz);
      UV.push(u, j / M);
      AUX.push(alongFn ? alongFn(u) : u, 0);
    }
  }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j,
        b = a + M + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  return finish(P, UV, AUX, idx, false);
}
// a fin: a thin sheet between its leading and trailing edges (each a curve k 0..1 from root to tip), n steps out, 3 across
export function sheet(lead, trail, n = 10, alongOf = (x) => 0.5 - x, flutter = 0) {
  const P = [],
    UV = [],
    AUX = [],
    idx = [],
    m = 3;
  for (let i = 0; i <= n; i++) {
    const k = i / n,
      A = lead(k),
      B = trail(k);
    for (let j = 0; j <= m; j++) {
      const q = j / m,
        x = A[0] + (B[0] - A[0]) * q,
        y = A[1] + (B[1] - A[1]) * q,
        z = A[2] + (B[2] - A[2]) * q;
      P.push(x, y, z);
      UV.push(q, k);
      AUX.push(Math.max(0, Math.min(1.25, alongOf(x))), flutter * k);
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const a = i * (m + 1) + j,
        b = a + m + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  return finish(P, UV, AUX, idx, false);
}
// a limb along a moving line (an arm, a tentacle): rings carried along it without twisting; rebuilt every frame
export function tube(pts, rad, M = 7, out) {
  const n = pts.length,
    V = out || new Float32Array(n * (M + 1) * 10);
  let nx = 0,
    ny = 1,
    nz = 0,
    o = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0],
      ty = b[1] - a[1],
      tz = b[2] - a[2];
    const tl = Math.hypot(tx, ty, tz) || 1;
    tx /= tl;
    ty /= tl;
    tz /= tl;
    const dn = nx * tx + ny * ty + nz * tz;
    nx -= dn * tx;
    ny -= dn * ty;
    nz -= dn * tz;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl;
    ny /= nl;
    nz /= nl;
    const bx = ty * nz - tz * ny,
      by = tz * nx - tx * nz,
      bz = tx * ny - ty * nx,
      r = rad(i / (n - 1));
    for (let j = 0; j <= M; j++) {
      const ang = (j / M) * Math.PI * 2,
        c = Math.cos(ang),
        s = Math.sin(ang),
        ox = nx * c + bx * s,
        oy = ny * c + by * s,
        oz = nz * c + bz * s;
      V[o++] = pts[i][0] + ox * r;
      V[o++] = pts[i][1] + oy * r;
      V[o++] = pts[i][2] + oz * r;
      V[o++] = ox;
      V[o++] = oy;
      V[o++] = oz;
      V[o++] = i / (n - 1);
      V[o++] = j / M;
      V[o++] = 0;
      V[o++] = 0;
    }
  }
  return V;
}
// a painted animal as a thin solid: a grid over its picture, each point pushed out by the picture's own depth, the far
// side its mirror; cells with nothing painted in them are left out
export function shell(depthAt, alphaAt, { gw = 44, gh = 34, w = 1, h = 0.75, alongOf = (ux) => ux }) {
  const P = [],
    UV = [],
    AUX = [],
    idx = [],
    NN = [];
  // (7.19.0, owner) how loose each point is: 0 on the solid body, rising with its distance from it over the thin parts
  // (fins, rods, crests, oars, barbels), so those trail and ripple instead of turning as one flat sheet with the body
  const LW = new Float32Array((gw + 1) * (gh + 1)),
    GX = new Float32Array(LW.length),
    GY = new Float32Array(LW.length);
  {
    const n = gw + 1,
      big = 1e6,
      D = new Float32Array(n * (gh + 1));
    let zm = 0;
    for (let j = 0; j <= gh; j++) for (let i = 0; i <= gw; i++) zm = Math.max(zm, Math.abs(depthAt(i / gw, j / gh)));
    for (let j = 0; j <= gh; j++)
      for (let i = 0; i <= gw; i++) D[j * n + i] = Math.abs(depthAt(i / gw, j / gh)) > Math.max(0.006, zm * 0.3) ? 0 : big;
    const dx = w / gw,
      dy = h / gh,
      dd = Math.hypot(dx, dy);
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j <= gh; j++)
        for (let i = 0; i <= gw; i++) {
          const k = j * n + i;
          let d = D[k];
          if (i > 0) d = Math.min(d, D[k - 1] + dx);
          if (j > 0) d = Math.min(d, D[k - n] + dy);
          if (i > 0 && j > 0) d = Math.min(d, D[k - n - 1] + dd);
          if (i < gw && j > 0) d = Math.min(d, D[k - n + 1] + dd);
          D[k] = d;
        }
      for (let j = gh; j >= 0; j--)
        for (let i = gw; i >= 0; i--) {
          const k = j * n + i;
          let d = D[k];
          if (i < gw) d = Math.min(d, D[k + 1] + dx);
          if (j < gh) d = Math.min(d, D[k + n] + dy);
          if (i < gw && j < gh) d = Math.min(d, D[k + n + 1] + dd);
          if (i > 0 && j < gh) d = Math.min(d, D[k + n - 1] + dd);
          D[k] = d;
        }
    }
    for (let k = 0; k < D.length; k++) LW[k] = Math.min(1, Math.max(0, D[k] - 0.003) / 0.09);
    // (fish-motion) which way is out from the body at each point of a thin part (the slope of that distance): a fin's rays run this way
    for (let j = 0; j <= gh; j++)
      for (let i = 0; i <= gw; i++) {
        const k = j * n + i;
        if (D[k] <= 0) continue;
        const gx = -(D[j * n + Math.min(gw, i + 1)] - D[j * n + Math.max(0, i - 1)]) / dx,
          gy = -(D[Math.min(gh, j + 1) * n + i] - D[Math.max(0, j - 1) * n + i]) / dy,
          l = Math.hypot(gx, gy);
        if (l > 1e-6) {
          GX[k] = gx / l;
          GY[k] = gy / l;
        }
      }
  }
  for (const side of [1, -1]) {
    const base = P.length / 3;
    for (let j = 0; j <= gh; j++)
      for (let i = 0; i <= gw; i++) {
        const ux = i / gw,
          uy = j / gh,
          z = depthAt(ux, uy) * side;
        P.push((0.5 - ux) * w, (0.5 - uy) * h, z);
        UV.push(ux, uy);
        AUX.push(alongOf(ux), LW[j * (gw + 1) + i]);
        NN.push(GX[j * (gw + 1) + i], GY[j * (gw + 1) + i], side);
      }
    for (let j = 0; j < gh; j++)
      for (let i = 0; i < gw; i++) {
        {
          let any = false;
          for (let q = 0; q < 16 && !any; q++) any = alphaAt((i + (q % 4) / 3) / gw, (j + Math.floor(q / 4) / 3) / gh) > 0.02;
          if (!any) continue;
        } /* (7.16.0) sixteen looks a cell: a thin line (a barbel, a fin ray) crossing it is never dropped */
        const a = base + j * (gw + 1) + i,
          b = a + gw + 1;
        if (side > 0) idx.push(a, b, a + 1, a + 1, b, b + 1);
        else idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
  }
  const m = finish(P, UV, AUX, idx, false);
  // the shader takes the surface relief from the picture's normal map; here the normal only says which side it is
  for (let i = 0; i < NN.length / 3; i++) {
    m.v[i * 10 + 3] = NN[i * 3];
    m.v[i * 10 + 4] = NN[i * 3 + 1];
    m.v[i * 10 + 5] = NN[i * 3 + 2];
  } /* (fish-motion) x, y: the way out from the body (read only with uShell) */
  return m;
}
