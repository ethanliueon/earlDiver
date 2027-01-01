// (10.18.0) after tools/format.cjs: a "//" comment that makes its line longer than 150 is stood on its own lines above the
// code it trailed, and wrapped.   NODE_MODULES=<dir>/node_modules node tools/wrap_comments.cjs js
const fs = require('fs'), path = require('path'); const acorn = require(process.env.NODE_MODULES + '/acorn'); const W = 150;
const parse = (s, on) => acorn.parse(s, { ecmaVersion: 'latest', sourceType: 'module', onComment: on });
const tree = (s) => JSON.stringify(parse(s), (k, v) => (k === 'start' || k === 'end' || k === 'loc') ? undefined : v);
const wrap = (text, ind) => { const out = []; let cur = ''; const room = W - ind.length - 3;
  for (const w of text.trim().split(/\s+/)) { if (cur && (cur + ' ' + w).length > room) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; } if (cur) out.push(cur); return out.map((l) => ind + '// ' + l); };
let n = 0; const dir = process.argv[2];
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort()) { const p = path.join(dir, f), a = fs.readFileSync(p, 'utf8'); const at = new Map();
  parse(a, (block, text, start) => { if (!block) at.set(start, text); });
  const lines = a.split('\n'); let off = 0; const out = []; let changed = false;
  for (const ln of lines) { let done = false;
    if (ln.length > W) { for (const [st, text] of at) { if (st >= off && st < off + ln.length) { const col = st - off, code = ln.slice(0, col).replace(/\s+$/, ''), ind = ln.match(/^\s*/)[0];
          if (ln.length - col !== text.length + 2) break;   /* the comment must run to the line's end */
          for (const l of wrap(text, ind)) out.push(l); if (code.trim()) out.push(code); done = changed = true; break; } } }
    if (!done) out.push(ln); off += ln.length + 1; }
  if (changed) { const b = out.join('\n'); if (tree(a) !== tree(b)) { console.log('TREE DIFFERS', f); continue; } fs.writeFileSync(p, b); n++; } }
console.log('wrapped in', n, 'files');
