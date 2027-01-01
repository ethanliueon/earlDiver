// (10.8.0) The tool that moved the renderer's stages out of js/render.js into files of their own (kept as the record of
// how, and for the next long file). It lifts the named methods of a class out into a new module that exports them as one
// object; the class file takes them back onto its prototype at its foot, so every call (`this.drawFar(...)`) is as it
// was. Whatever a moved method uses from the old file's top level is found with a parser: an import is repeated in the
// new file, anything declared in the old file is exported from it and imported back (the two files then import each
// other, which is sound because neither uses the other's names until a frame is drawn). A method that assigns to one of
// the old file's own variables cannot move, and the tool says so and stops.
//   node tools/move_methods.cjs <class file> <Class> <new file> <exportName> <method,method,...> "<header comment>"
const fs = require('fs'), path = require('path'); const NM = process.env.NODE_MODULES || path.join(__dirname, '..', 'node_modules');
const acorn = require(path.join(NM, 'acorn')), walk = require(path.join(NM, 'acorn-walk')), escope = require(path.join(NM, 'eslint-scope'));
const [, , file, cls, target, expName, list, header] = process.argv; const names = list.split(',');
let src = fs.readFileSync(file, 'utf8');
const ast = acorn.parse(src, { ecmaVersion: 2022, sourceType: 'module', ranges: true, locations: true });
let C = null; walk.full(ast, (n) => { if (n.type === 'ClassDeclaration' && n.id.name === cls) C = n; });
const members = C.body.body, picked = names.map((n) => { const m = members.find((q) => q.key && q.key.name === n); if (!m) throw new Error('no method ' + n); return m; });
const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'module', range: true }); const modScope = sm.globalScope.childScopes[0];
const imports = new Map(), own = new Set();
for (const m of picked) { const scopes = []; (function all(s) { scopes.push(s); s.childScopes.forEach(all); })(sm.acquire(m.value));
  for (const s of scopes) for (const r of s.references) { const v = r.resolved; if (!v || v.scope !== modScope) continue; const d = v.defs[0];
    if (d.type === 'ImportBinding') { const from = d.parent.source.value, sp = d.node; const how = sp.type === 'ImportNamespaceSpecifier' ? '*' : sp.type === 'ImportDefaultSpecifier' ? 'default' : sp.imported.name;
      if (!imports.has(from)) imports.set(from, new Map()); imports.get(from).set(v.name, how); continue; }
    if (r.isWrite()) throw new Error(`${m.key.name} assigns to ${v.name}, which belongs to ${path.basename(file)}: it cannot move`);
    if (v.name === cls) throw new Error(`${m.key.name} names the class itself`); own.add(v.name); } }
// each method's text, with the comments that stand over it (from the end of the member before it)
const cut = picked.map((m) => { const i = members.indexOf(m), a = i ? members[i - 1].range[1] : C.body.range[0] + 1; return { m, a, b: m.range[1] }; }).sort((x, y) => x.a - y.a);
const bodies = cut.map((c) => src.slice(c.a, c.b).replace(/^\n+/, '').replace(/\s+$/, ''));
// the old file: methods out, the taken names exported, the object put back on the prototype
let out = src; for (const c of cut.slice().reverse()) out = out.slice(0, c.a) + out.slice(c.b);
const exported = new Set(); for (const n of ast.body) { if (n.type === 'ExportNamedDeclaration') { if (n.declaration) { (n.declaration.declarations || [n.declaration]).forEach((d) => d.id && d.id.name && exported.add(d.id.name)); } n.specifiers.forEach((s) => exported.add(s.exported.name)); } }
const MARK = '// (10.8.0) names the stage files take from here (tools/move_methods.cjs)\nexport { ', need = [...own].filter((n) => !exported.has(n));
if (need.length) { const i = out.indexOf(MARK); if (i >= 0) { const j = out.indexOf(' };', i), had = out.slice(i + MARK.length, j).split(', '); out = out.slice(0, i + MARK.length) + [...new Set(had.concat(need))].join(', ') + out.slice(j); } else out = out.replace(/\s*$/, '\n\n' + MARK + need.join(', ') + ' };\n'); }
const rel = './' + path.basename(target), base = './' + path.basename(file);
const lastImport = ast.body.filter((n) => n.type === 'ImportDeclaration').pop(); const at = out.indexOf('\n', lastImport.range[1] - 0) + 1;
out = out.slice(0, at) + `import { ${expName} } from '${rel}'; // (10.8.0) a part of the frame in a file of its own\n` + out.slice(at);
const PUT = '// (10.8.0) the parts of the frame kept in files of their own, put back on the class\n';
if (out.includes(PUT)) out = out.replace(/(Object\.assign\(\w+\.prototype, )([^)]*)\);/, (q, a, b) => `${a}${b}, ${expName});`); else out = out.replace(/\s*$/, `\n\n${PUT}Object.assign(${cls}.prototype, ${expName});\n`);
fs.writeFileSync(file, out);
const imp = [...imports].map(([from, m]) => { const ns = [...m].filter(([, h]) => h === '*').map(([n]) => `import * as ${n} from '${from}';`), named = [...m].filter(([, h]) => h !== '*').map(([n, h]) => h === 'default' ? null : h === n ? n : `${h} as ${n}`).filter(Boolean), def = [...m].filter(([, h]) => h === 'default').map(([n]) => n)[0];
  return ns.concat(named.length || def ? [`import ${def ? def + (named.length ? ', ' : '') : ''}${named.length ? '{ ' + named.join(', ') + ' }' : ''} from '${from}';`] : []).join('\n'); });
if (own.size) imp.push(`import { ${[...own].join(', ')} } from '${base}';`);
fs.writeFileSync(target, `${header.split('\\n').map((l) => '// ' + l).join('\n')}\n${imp.join('\n')}\n\nexport const ${expName} = {\n${bodies.join(',\n\n')},\n};\n`);
console.log(`moved ${names.length} methods (${bodies.join('\n').split('\n').length} lines) to ${target}; ${imports.size} imports repeated, ${own.size} names taken from ${path.basename(file)} (${need.length} newly exported)`);
