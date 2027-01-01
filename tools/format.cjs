// (10.18.0) the code's one formatter:  NODE_MODULES=<dir>/node_modules node tools/format.cjs js   (needs prettier and acorn)
// formats every module with prettier and refuses any file whose syntax tree changes
const fs = require('fs'), path = require('path'); const NM = process.env.NODE_MODULES; const prettier = require(NM + '/prettier'), acorn = require(NM + '/acorn');
// two things prettier may change that mean nothing: an empty statement (";;") is dropped, and "a && (b && c)" is written "a && b && c"
const flat = (n, op, out) => { if (n && n.type === 'LogicalExpression' && n.operator === op) { flat(n.left, op, out); flat(n.right, op, out); } else out.push(n); return out; };
const norm = (v) => { if (Array.isArray(v)) return v.filter((x) => !(x && x.type === 'EmptyStatement')).map(norm); if (!v || typeof v !== 'object') return v;
  if (v.type === 'LogicalExpression') return { type: 'Logical', operator: v.operator, parts: flat(v, v.operator, []).map(norm) };
  const o = {}; for (const k of Object.keys(v)) if (k !== 'start' && k !== 'end' && k !== 'raw' && k !== 'loc' && k !== 'range') o[k] = norm(v[k]); return o; };
const tree = (s) => JSON.stringify(norm(acorn.parse(s, { ecmaVersion: 'latest', sourceType: 'module' })));
(async () => { let n = 0, bad = 0; const dir = process.argv[2];
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort()) { const p = path.join(dir, f), a = fs.readFileSync(p, 'utf8');
    let b; try { b = await prettier.format(a, { parser: 'acorn', printWidth: 150, singleQuote: true, trailingComma: 'none', arrowParens: 'always', quoteProps: 'preserve' }); } catch (e) { console.log('FAILED', f, String(e).slice(0, 200)); bad++; continue; }
    if (tree(a) !== tree(b)) { console.log('TREE DIFFERS', f); bad++; continue; }
    if (a !== b) { fs.writeFileSync(p, b); n++; } }
  console.log('formatted', n, 'bad', bad); })();
