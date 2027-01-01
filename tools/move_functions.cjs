// (10.8.0) The tool that moved groups of js/main.js's functions into files of their own (the twin of move_methods.cjs,
// for plain functions at a file's top level). The named functions go to a new module that exports them; the old file
// imports them back, so every call is as it was. What a moved function uses from the old file's top level is found
// with a parser: an import is repeated in the new file; anything the old file declares is exported from it and imported
// back (the two files import each other, which is sound because a moved function only runs once the game is up, and
// a `let` of the old file is read through a live binding). A function that assigns to one of the old file's own
// variables cannot move: the tool names it and the variable, and stops without writing anything.
//   node tools/move_functions.cjs <old file> <new file> <fn,fn,...> "<header comment>"
const fs = require('fs'), path = require('path'); const NM = process.env.NODE_MODULES || path.join(__dirname, '..', 'node_modules');
const acorn = require(path.join(NM, 'acorn')), escope = require(path.join(NM, 'eslint-scope'));
const [, , file, target, list, header] = process.argv; const names = list.split(',');
const src = fs.readFileSync(file, 'utf8'); const ast = acorn.parse(src, { ecmaVersion: 2022, sourceType: 'module', ranges: true, locations: true });
const top = ast.body, picked = names.map((n) => { const m = top.find((q) => q.type === 'FunctionDeclaration' && q.id.name === n); if (!m) throw new Error('no top-level function ' + n); return m; });
const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'module', range: true }); const modScope = sm.globalScope.childScopes[0];
const imports = new Map(), own = new Set(), bad = [];
for (const m of picked) { const scopes = []; (function all(s) { scopes.push(s); s.childScopes.forEach(all); })(sm.acquire(m));
  for (const s of scopes) for (const r of s.references) { const v = r.resolved; if (!v || v.scope !== modScope) continue; const d = v.defs[0];
    if (d.type === 'ImportBinding') { const from = d.parent.source.value, sp = d.node; const how = sp.type === 'ImportNamespaceSpecifier' ? '*' : sp.type === 'ImportDefaultSpecifier' ? 'default' : sp.imported.name;
      if (!imports.has(from)) imports.set(from, new Map()); imports.get(from).set(v.name, how); continue; }
    if (names.includes(v.name)) continue; /* one moved function calling another */
    if (r.isWrite()) { bad.push(`${m.id.name} assigns to ${v.name}`); continue; } own.add(v.name); } }
if (bad.length) { console.log('cannot move:\n  ' + [...new Set(bad)].join('\n  ')); process.exit(1); }
const cut = picked.map((m) => { const i = top.indexOf(m), a = i ? top[i - 1].range[1] : 0; return { m, a, b: m.range[1] }; }).sort((x, y) => x.a - y.a);
const bodies = cut.map((c) => src.slice(c.a, c.b).replace(/^\n+/, '').replace(/\s+$/, '').replace(/(^|\n)function (\w+)\(/, (q, p, n) => names.includes(n) ? `${p}export function ${n}(` : q));
let out = src; for (const c of cut.slice().reverse()) out = out.slice(0, c.a) + out.slice(c.b);
const exported = new Set(); for (const n of top) { if (n.type === 'ExportNamedDeclaration') { if (n.declaration) { (n.declaration.declarations || [n.declaration]).forEach((d) => d.id && d.id.name && exported.add(d.id.name)); } n.specifiers.forEach((s) => exported.add(s.exported.name)); } }
const MARK = '// (10.8.0) names the files split off from this one take from here (tools/move_functions.cjs)\nexport { ', need = [...own].filter((n) => !exported.has(n));
if (need.length) { const i = out.indexOf(MARK); if (i >= 0) { const j = out.indexOf(' };', i), had = out.slice(i + MARK.length, j).split(', '); out = out.slice(0, i + MARK.length) + [...new Set(had.concat(need))].join(', ') + out.slice(j); } else out = out.replace(/\s*$/, '\n\n' + MARK + need.join(', ') + ' };\n'); }
const rel = './' + path.basename(target), base = './' + path.basename(file);
const lastImport = top.filter((n) => n.type === 'ImportDeclaration').pop(); const at = out.indexOf('\n', lastImport.range[1]) + 1;
out = out.slice(0, at) + `import { ${names.join(', ')} } from '${rel}'; // (10.8.0) a part of this file in a file of its own\n` + out.slice(at);
fs.writeFileSync(file, out);
const imp = [...imports].map(([from, m]) => { const ns = [...m].filter(([, h]) => h === '*').map(([n]) => `import * as ${n} from '${from}';`), named = [...m].filter(([, h]) => h !== '*' && h !== 'default').map(([n, h]) => h === n ? n : `${h} as ${n}`), def = [...m].filter(([, h]) => h === 'default').map(([n]) => n)[0];
  return ns.concat(named.length || def ? [`import ${def ? def + (named.length ? ', ' : '') : ''}${named.length ? '{ ' + named.join(', ') + ' }' : ''} from '${from}';`] : []).join('\n'); });
if (own.size) imp.push(`import { ${[...own].join(', ')} } from '${base}';`);
fs.writeFileSync(target, `${header.split('\\n').map((l) => '// ' + l).join('\n')}\n${imp.join('\n')}\n\n${bodies.join('\n\n')}\n`);
console.log(`moved ${names.length} functions (${bodies.join('\n').split('\n').length} lines) to ${target}; ${imports.size} imports repeated, ${own.size} names taken from ${path.basename(file)} (${need.length} newly exported)`);
