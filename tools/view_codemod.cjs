// (10.18.1) moves the plain readings of the camera behind js/view.js, by the syntax tree, never by text:
//   (x - cam.x) * k + W / 2   ->  viewX(cam, k, W, x)        (y - cam.y) * k + H / 2  ->  viewY(cam, k, H, y)
//   cam.x -/+ cam.w / 2       ->  viewLeft(cam) / viewRight(cam)      cam.y -/+ cam.h / 2  ->  viewTop(cam) / viewBottom(cam)
// Each helper is the same arithmetic in the same order, so every figure comes out the same.
//   NODE_MODULES=<dir>/node_modules node tools/view_codemod.cjs js
const fs = require('fs'), path = require('path'); const acorn = require(process.env.NODE_MODULES + '/acorn'), walk = require(process.env.NODE_MODULES + '/acorn-walk');
const dir = process.argv[2]; let total = 0;
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'view.js').sort()) { const p = path.join(dir, f), src = fs.readFileSync(p, 'utf8'); const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' });
  const T = (n) => src.slice(n.start, n.end);
  const isCam = (n) => (n.type === 'Identifier' && n.name === 'cam') || (n.type === 'MemberExpression' && !n.computed && n.object.type === 'ThisExpression' && n.property.name === 'cam');
  const camProp = (n, k) => n.type === 'MemberExpression' && !n.computed && n.property.name === k && isCam(n.object) ? n.object : null;
  const half = (n) => n.type === 'BinaryExpression' && n.operator === '/' && n.right.type === 'Literal' && n.right.value === 2 ? n.left : null;
  const edits = [], used = new Set();
  const put = (n, text, name) => { edits.push([n.start, n.end, text]); used.add(name); };
  walk.simple(ast, { BinaryExpression(n) {
    if (n.operator === '+' || n.operator === '-') {   /* an edge of the view */
      for (const [k, d, lo, hi] of [['x', 'w', 'viewLeft', 'viewRight'], ['y', 'h', 'viewTop', 'viewBottom']]) { const c = camProp(n.left, k), h = half(n.right); if (c && h && camProp(h, d) && T(camProp(h, d)) === T(c)) return put(n, `${n.operator === '-' ? lo : hi}(${T(c)})`, n.operator === '-' ? lo : hi); } }
    if (n.operator === '+') {   /* a place on the screen */
      for (const [a, b] of [[n.left, n.right], [n.right, n.left]]) { const w = half(a); if (!w || b.type !== 'BinaryExpression' || b.operator !== '*') continue;
        for (const [d, k] of [[b.left, b.right], [b.right, b.left]]) { if (d.type !== 'BinaryExpression' || d.operator !== '-') continue;
          for (const [ax, fn, WH] of [['x', 'viewX', 'W'], ['y', 'viewY', 'H']]) { const c = camProp(d.right, ax); const wn = w.type === 'Identifier' ? w.name : w.type === 'MemberExpression' && !w.computed ? w.property.name : '';
            if (c && wn === WH) return put(n, `${fn}(${T(c)}, ${T(k)}, ${T(w)}, ${T(d.left)})`, fn); } } } } } });
  if (!edits.length) continue;
  edits.sort((a, b) => a[0] - b[0]); const keep = []; let end = -1; for (const e of edits) { if (e[0] >= end) { keep.push(e); end = e[1]; } }   /* the outermost of any two that overlap */
  let out = src; for (const e of keep.reverse()) out = out.slice(0, e[0]) + e[2] + out.slice(e[1]);
  const names = [...used].filter((u) => new RegExp('\\b' + u + '\\(').test(out)).sort(); let last = 0; for (const n of ast.body) if (n.type === 'ImportDeclaration') last = n.end;
  out = out.slice(0, last) + (last ? '\n' : '') + `import { ${names.join(', ')} } from './view.js';` + (last ? '' : '\n') + out.slice(last);
  fs.writeFileSync(p, out); total += keep.length; console.log(f, keep.length); }
console.log('moved', total);
