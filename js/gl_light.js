// (9.14.0, owner: "Go ahead with... making the lighting, on the GPU"; docs/PLAN_GPU_LIGHT.md) A small painter on the
// graphics chip that speaks the few 2D canvas operations the light map is drawn with (render.js buildLightmap), so the
// light code itself is unchanged and every lamp, flood, glow and skill light keeps its exact shape and strength:
// fillStyle (a colour, a linear or radial gradient), arc / moveTo / lineTo / closePath / fill, fillRect, drawImage,
// globalAlpha, globalCompositeOperation 'source-over' and 'lighter', and the transform (setTransform, save, restore,
// translate, rotate, scale). Why: on the 2D canvas the light map was too slow to draw at full size on a phone, so it was
// a small picture stretched over the world (its pixels showed as boxes and its 8-bit steps as stepped lines; 9.13.8).
// Here it is drawn at the world canvas's full size, gathered in a half-float buffer where the phone has one (so the
// sixteen thin layers of a lamp's cone add up without steps), and written out with a dither of less than one 8-bit
// step, so no banding is left. Paths are filled through the stencil buffer (fan and invert), so any simple shape fills
// right (the sky above the wavy surface line too). Paint is worked out per pixel in the path's own space. If WebGL
// will not start, makeGLLight returns null and the old 2D light map is used.
const MAXS = 8;
const VS = `attribute vec2 aP; uniform vec2 uSize; void main() { gl_Position = vec4(aP.x / uSize.x * 2.0 - 1.0, 1.0 - aP.y / uSize.y * 2.0, 0.0, 1.0); }`;
const FS = `precision highp float;
uniform vec2 uSize; uniform int uType; uniform vec4 uColor; uniform float uAlpha; uniform mat3 uInv;
uniform vec4 uGeo; uniform vec2 uR; uniform int uN; uniform float uPos[${MAXS}]; uniform vec4 uCol[${MAXS}];
uniform sampler2D uTex; uniform vec4 uRect;
vec4 ramp(float t) { t = clamp(t, 0.0, 1.0); vec4 c = uCol[0];
  for (int i = 1; i < ${MAXS}; i++) { if (i >= uN) break; float p0 = uPos[i - 1], p1 = uPos[i];
    if (t >= p0) { c = (t >= p1) ? uCol[i] : mix(uCol[i - 1], uCol[i], (p1 > p0) ? (t - p0) / (p1 - p0) : 1.0); } }
  return c; }
void main() {
  vec2 d = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec2 p = (uInv * vec3(d, 1.0)).xy;
  vec4 c;
  if (uType == 0) c = uColor;
  else if (uType == 1) { vec2 ab = uGeo.zw - uGeo.xy; float l2 = dot(ab, ab); c = ramp(l2 > 0.0 ? dot(p - uGeo.xy, ab) / l2 : 0.0); }
  else if (uType == 2) { float r = length(p - uGeo.xy); c = ramp(uR.y > uR.x ? (r - uR.x) / (uR.y - uR.x) : 0.0); }
  else { vec2 uv = (p - uRect.xy) / uRect.zw; if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) discard; c = texture2D(uTex, uv); c = c.a > 0.0 ? vec4(c.rgb / c.a, c.a) : vec4(0.0); }
  gl_FragColor = vec4(c.rgb, c.a * uAlpha);
}`;
// the output pass: the gathered light, clamped, with a dither of less than one 8-bit step, opaque
const VS2 = `attribute vec2 aP; varying vec2 vUV; void main() { vUV = aP * 0.5 + 0.5; gl_Position = vec4(aP, 0.0, 1.0); }`;
const FS2 = `precision highp float; uniform sampler2D uTex; varying vec2 vUV;
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() { vec3 c = texture2D(uTex, vUV).rgb; c += (ign(gl_FragCoord.xy) - 0.5) / 255.0 * clamp(c * 510.0, 0.0, 1.0); /* faded out at black, so the black level is not lifted */ gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }`;

function parseColour(s) {
  // 'rgb(…)', 'rgba(…)', '#rgb', '#rrggbb' -> [r, g, b, a] in 0..1, unpremultiplied
  if (typeof s !== 'string') return [0, 0, 0, 1];
  let m = s.match(/rgba?\(([^)]+)\)/i);
  if (m) {
    const v = m[1].split(',').map((q) => parseFloat(q));
    return [v[0] / 255, v[1] / 255, v[2] / 255, v.length > 3 ? v[3] : 1];
  }
  m = s.match(/^#([0-9a-f]{3,8})$/i);
  if (m) {
    let h = m[1];
    if (h.length === 3)
      h = h
        .split('')
        .map((q) => q + q)
        .join('');
    const n = parseInt(h.slice(0, 6), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1];
  }
  if (s === 'white') return [1, 1, 1, 1];
  if (s === 'black') return [0, 0, 0, 1];
  return [0, 0, 0, 1];
}
class Grad {
  constructor(type, geo, r) {
    this.type = type;
    this.geo = geo;
    this.r = r;
    this.stops = [];
  }
  addColorStop(o, c) {
    this.stops.push([Math.min(1, Math.max(0, +o)), parseColour(c)]);
    this.stops.sort((a, b) => a[0] - b[0]);
  }
}
const mul = (A, B) => [
  A[0] * B[0] + A[2] * B[1],
  A[1] * B[0] + A[3] * B[1],
  A[0] * B[2] + A[2] * B[3],
  A[1] * B[2] + A[3] * B[3],
  A[0] * B[4] + A[2] * B[5] + A[4],
  A[1] * B[4] + A[3] * B[5] + A[5]
];

export function makeGLLight() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 4;
  const opts = { alpha: false, antialias: false, depth: false, stencil: true, premultipliedAlpha: false, preserveDrawingBuffer: true };
  const gl2 = canvas.getContext('webgl2', opts),
    gl = gl2 || canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
  if (!gl) return null;
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = (v, f) => {
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, v));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  };
  let P, P2;
  try {
    P = prog(VS, FS);
    P2 = prog(VS2, FS2);
  } catch (e) {
    console.warn('gl light', e);
    return null;
  }
  const U = {};
  for (const n of ['uSize', 'uType', 'uColor', 'uAlpha', 'uInv', 'uGeo', 'uR', 'uN', 'uPos', 'uCol', 'uTex', 'uRect'])
    U[n] = gl.getUniformLocation(P, n);
  const aP = gl.getAttribLocation(P, 'aP'),
    aP2 = gl.getAttribLocation(P2, 'aP'),
    uTex2 = gl.getUniformLocation(P2, 'uTex');
  const vbuf = gl.createBuffer(),
    quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const imgTex = gl.createTexture();
  // the gathering buffer: half float where it can be drawn into, else 8-bit
  let fbo = null,
    ftex = null,
    rb = null,
    W = 0,
    H = 0,
    floatOK = null,
    half = false;
  const extF = gl2
    ? gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')
    : gl.getExtension('EXT_color_buffer_half_float');
  const hfl = !gl2 && gl.getExtension('OES_texture_half_float');
  if (!gl2) gl.getExtension('OES_texture_half_float_linear');
  const makeTarget = (w, h) => {
    if (ftex) gl.deleteTexture(ftex);
    if (rb) gl.deleteRenderbuffer(rb);
    if (fbo) gl.deleteFramebuffer(fbo);
    ftex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, ftex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    fbo = gl.createFramebuffer();
    rb = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_STENCIL, w, h);
    const tryFormat = (fl) => {
      if (fl) {
        if (!extF && !hfl) return false;
        if (gl2) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
        else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, hfl.HALF_FLOAT_OES, null);
      } else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ftex, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, rb);
      return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    };
    if (floatOK !== false && tryFormat(true)) {
      floatOK = true;
      half = true;
    } else {
      floatOK = false;
      half = false;
      if (!tryFormat(false)) throw new Error('no framebuffer');
    }
  };

  // ---- the 2D canvas face
  const st = { M: [1, 0, 0, 1, 0, 0], fill: '#000', alpha: 1, op: 'source-over' };
  const stack = [];
  let sub = [],
    subs = [],
    start = null;
  const T = (x, y) => {
    const M = st.M;
    return [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  };
  const scaleOf = () => Math.sqrt(Math.abs(st.M[0] * st.M[3] - st.M[1] * st.M[2])) || 1;
  const blend = () => {
    gl.enable(gl.BLEND);
    if (st.op === 'lighter') gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);
    else gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  };
  const inv = () => {
    const [a, b, c, d, e, f] = st.M,
      det = a * d - b * c || 1e-9;
    return [d / det, -b / det, 0, -c / det, a / det, 0, (c * f - d * e) / det, (b * e - a * f) / det, 1];
  };
  const setPaint = (paint, rect) => {
    gl.uniformMatrix3fv(U.uInv, false, inv());
    gl.uniform1f(U.uAlpha, st.alpha);
    if (paint instanceof Grad) {
      const s = paint.stops.length ? paint.stops : [[0, [0, 0, 0, 0]]];
      const pos = new Float32Array(MAXS),
        col = new Float32Array(MAXS * 4),
        n = Math.min(MAXS, s.length);
      for (let i = 0; i < n; i++) {
        pos[i] = s[i][0];
        col.set(s[i][1], i * 4);
      }
      gl.uniform1i(U.uType, paint.type);
      gl.uniform4fv(U.uGeo, paint.geo);
      gl.uniform2fv(U.uR, paint.r || [0, 0]);
      gl.uniform1i(U.uN, n);
      gl.uniform1fv(U.uPos, pos);
      gl.uniform4fv(U.uCol, col);
    } else if (rect) {
      gl.uniform1i(U.uType, 3);
      gl.uniform4fv(U.uRect, rect);
    } else {
      gl.uniform1i(U.uType, 0);
      gl.uniform4fv(U.uColor, parseColour(paint));
    }
  };
  const draw = (pts, mode) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, vbuf);
    gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STREAM_DRAW);
    gl.enableVertexAttribArray(aP);
    gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(mode, 0, pts.length / 2);
  };
  const flushSub = () => {
    if (sub.length) subs.push(sub);
    sub = [];
  };
  const api = {
    canvas: { width: 4, height: 4 },
    get fillStyle() {
      return st.fill;
    },
    set fillStyle(v) {
      st.fill = v;
    },
    get globalAlpha() {
      return st.alpha;
    },
    set globalAlpha(v) {
      st.alpha = Math.max(0, Math.min(1, +v));
    },
    get globalCompositeOperation() {
      return st.op;
    },
    set globalCompositeOperation(v) {
      st.op = v === 'lighter' ? 'lighter' : 'source-over';
    },
    imageSmoothingEnabled: true,
    imageSmoothingQuality: 'high',
    createLinearGradient: (x0, y0, x1, y1) => new Grad(1, [x0, y0, x1, y1]),
    createRadialGradient: (x0, y0, r0, x1, y1, r1) => new Grad(2, [x1, y1, 0, 0], [r0, r1]), // concentric (all the light map uses)
    createConicGradient: null, // (the Lighthouse's turning beams then use their own wedge picture, as browsers without it do)
    setTransform(a, b, c, d, e, f) {
      st.M = typeof a === 'object' ? [a.a, a.b, a.c, a.d, a.e, a.f] : [a, b, c, d, e, f];
    },
    resetTransform() {
      st.M = [1, 0, 0, 1, 0, 0];
    },
    transform(a, b, c, d, e, f) {
      st.M = mul(st.M, [a, b, c, d, e, f]);
    },
    translate(x, y) {
      st.M = mul(st.M, [1, 0, 0, 1, x, y]);
    },
    scale(x, y) {
      st.M = mul(st.M, [x, 0, 0, y, 0, 0]);
    },
    rotate(a) {
      const c = Math.cos(a),
        s = Math.sin(a);
      st.M = mul(st.M, [c, s, -s, c, 0, 0]);
    },
    save() {
      stack.push({ M: st.M.slice(), fill: st.fill, alpha: st.alpha, op: st.op });
    },
    restore() {
      const q = stack.pop();
      if (q) Object.assign(st, q);
    },
    beginPath() {
      sub = [];
      subs = [];
      start = null;
    },
    moveTo(x, y) {
      flushSub();
      const p = T(x, y);
      sub = [p];
      start = p;
    },
    lineTo(x, y) {
      const p = T(x, y);
      if (!sub.length) start = p;
      sub.push(p);
    },
    closePath() {
      if (sub.length) {
        flushSub();
        if (start) sub = [start];
      }
    },
    arc(x, y, r, a0, a1, ccw = false) {
      let sw = a1 - a0;
      const TAU = Math.PI * 2;
      if (!ccw) {
        if (sw >= TAU) sw = TAU;
        else {
          sw = ((sw % TAU) + TAU) % TAU;
          if (sw === 0 && a1 !== a0) sw = TAU;
        }
      } else {
        sw = -(a0 - a1);
        if (-sw >= TAU) sw = -TAU;
        else {
          sw = -((((a0 - a1) % TAU) + TAU) % TAU);
        }
      }
      const n = Math.max(6, Math.min(256, Math.ceil((Math.abs(sw) * r * scaleOf()) / 2.5)));
      for (let i = 0; i <= n; i++) {
        const a = a0 + (sw * i) / n,
          p = T(x + Math.cos(a) * r, y + Math.sin(a) * r);
        if (!sub.length) start = p;
        sub.push(p);
      }
    },
    rect(x, y, w, h) {
      this.moveTo(x, y);
      this.lineTo(x + w, y);
      this.lineTo(x + w, y + h);
      this.lineTo(x, y + h);
      this.closePath();
    },
    fill() {
      const all = subs.concat(sub.length ? [sub] : []).filter((s) => s.length >= 3);
      if (!all.length) return;
      let x0 = 1e9,
        y0 = 1e9,
        x1 = -1e9,
        y1 = -1e9,
        tris = [];
      for (const s of all) {
        const [ax, ay] = s[0];
        for (let i = 1; i < s.length - 1; i++) tris.push(ax, ay, s[i][0], s[i][1], s[i + 1][0], s[i + 1][1]);
        for (const [px, py] of s) {
          if (px < x0) x0 = px;
          if (py < y0) y0 = py;
          if (px > x1) x1 = px;
          if (py > y1) y1 = py;
        }
      }
      x0 = Math.max(-1, x0);
      y0 = Math.max(-1, y0);
      x1 = Math.min(W + 1, x1);
      y1 = Math.min(H + 1, y1);
      if (x1 <= x0 || y1 <= y0) return;
      gl.useProgram(P);
      // the shape into the stencil (even-odd), then the paint where it is set, clearing it as it goes
      gl.enable(gl.STENCIL_TEST);
      gl.colorMask(false, false, false, false);
      gl.disable(gl.BLEND);
      gl.stencilFunc(gl.ALWAYS, 0, 0xff);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.INVERT);
      gl.stencilMask(0x01);
      draw(new Float32Array(tris), gl.TRIANGLES);
      gl.colorMask(true, true, true, true);
      blend();
      setPaint(st.fill);
      gl.stencilFunc(gl.EQUAL, 1, 0x01);
      gl.stencilOp(gl.ZERO, gl.ZERO, gl.ZERO);
      draw(new Float32Array([x0, y0, x1, y0, x0, y1, x1, y0, x1, y1, x0, y1]), gl.TRIANGLES);
      gl.disable(gl.STENCIL_TEST);
    },
    fillRect(x, y, w, h) {
      gl.useProgram(P);
      gl.disable(gl.STENCIL_TEST);
      blend();
      setPaint(st.fill);
      const a = T(x, y),
        b = T(x + w, y),
        c = T(x + w, y + h),
        d = T(x, y + h);
      draw(new Float32Array([...a, ...b, ...d, ...b, ...c, ...d]), gl.TRIANGLES);
    },
    clearRect() {
      /* not used by the light map */
    },
    drawImage(img, ...a) {
      // (img, dx, dy) | (img, dx, dy, dw, dh) | (img, sx, sy, sw, sh, dx, dy, dw, dh): the whole source only
      let dx, dy, dw, dh;
      if (a.length >= 8) [, , , , dx, dy, dw, dh] = a;
      else if (a.length >= 4) [dx, dy, dw, dh] = a;
      else {
        [dx, dy] = a;
        dw = img.width;
        dh = img.height;
      }
      gl.useProgram(P);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, imgTex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(U.uTex, 1);
      gl.disable(gl.STENCIL_TEST);
      blend();
      setPaint(null, [dx, dy, dw, dh]);
      const p = T(dx, dy),
        q = T(dx + dw, dy),
        r = T(dx + dw, dy + dh),
        s = T(dx, dy + dh);
      draw(new Float32Array([...p, ...q, ...s, ...q, ...r, ...s]), gl.TRIANGLES);
    }
  };
  return {
    ctx: api,
    canvas,
    get half() {
      return half;
    },
    // start a frame at w x h (the world canvas's size): everything cleared, the transform and paint reset
    begin(w, h) {
      if (w !== W || h !== H || !fbo) {
        W = w;
        H = h;
        canvas.width = w;
        canvas.height = h;
        makeTarget(w, h);
      }
      api.canvas.width = W;
      api.canvas.height = H;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, W, H);
      gl.useProgram(P);
      gl.uniform2f(U.uSize, W, H);
      gl.uniform1i(U.uTex, 1);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(
        gl.TEXTURE_2D,
        imgTex
      ); /* the gathering buffer is never bound for reading while it is drawn into (a feedback loop WebGL refuses) */
      gl.disable(gl.STENCIL_TEST);
      gl.colorMask(true, true, true, true);
      gl.stencilMask(0xff);
      gl.clearColor(0, 0, 0, 1);
      gl.clearStencil(0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      st.M = [1, 0, 0, 1, 0, 0];
      st.fill = '#000';
      st.alpha = 1;
      st.op = 'source-over';
      stack.length = 0;
      sub = [];
      subs = [];
    },
    // finish the frame: the gathered light written to the canvas, dithered and opaque
    end() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, W, H);
      gl.disable(gl.BLEND);
      gl.disable(gl.STENCIL_TEST);
      gl.useProgram(P2);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, ftex);
      gl.uniform1i(uTex2, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.enableVertexAttribArray(aP2);
      gl.vertexAttribPointer(aP2, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    lost: () => gl.isContextLost()
  };
}
