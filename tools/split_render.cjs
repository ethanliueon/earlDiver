// (10.8.0) The tool that cut render.js's one 1,900-line `render` into named stages (run once; kept as the record of how,
// and for cutting another long function the same way). It reads the function with a parser, cuts its top-level
// statements at the given places into methods of the same class, and carries every local that one stage makes and a
// later one uses on a per-frame object `F`: a local that is only ever read is handed on as it is (`F.x = x` after it is
// made, `const x = F.x` where a later stage needs it); one that is written again anywhere becomes `F.x` everywhere, so
// every stage and every closure sees the one value. A `return` out of the function sets `F.stop`.
//   node tools/split_render.cjs <file> <method> <name:index,name:index,...>   (index: the first statement of each stage)
const fs = require('fs'), path = require('path'); const NM = process.env.NODE_MODULES || path.join(__dirname, '..', 'node_modules');
const acorn = require(path.join(NM, 'acorn')), walk = require(path.join(NM, 'acorn-walk')), escope = require(path.join(NM, 'eslint-scope'));
const file = process.argv[2], method = process.argv[3], cuts = process.argv[4].split(',').map((s) => { const [n, i] = s.split(':'); return [n, +i]; });
const src = fs.readFileSync(file, 'utf8');
const ast = acorn.parse(src, { ecmaVersion: 2022, sourceType: 'module', ranges: true, locations: true });
let M = null; walk.full(ast, (n) => { if (n.type === 'MethodDefinition' && n.key.name === method) M = n; });
const plain = !M; if (plain) M = ast.body.find((n) => n.type === 'FunctionDeclaration' && n.id.name === method); /* a function at the file's top level is cut the same way, into functions beside it */
const fn = plain ? M : M.value, body = fn.body.body, params = fn.params.map((p) => p.name);
const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'module', range: true }); const scope = sm.acquire(fn);
const chunkOf = (pos) => { let si = body.findIndex((s) => pos >= s.range[0] && pos < s.range[1]); if (si < 0) throw new Error('position outside the statements: ' + pos); let c = 0; for (let k = 0; k < cuts.length; k++) if (si >= cuts[k][1]) c = k; return [c, si]; };
const stmtOf = (pos) => body[chunkOf(pos)[1]];
const edits = cuts.map(() => []), after = new Map(), need = cuts.map(() => new Set()); // edits per stage; lines to add after a statement; names a stage must take from F
const parents = new Map(); walk.fullAncestor(ast, (n, anc) => { parents.set(n, anc[anc.length - 2]); });
let shared = 0, rewritten = 0;
for (const v of scope.variables) { if (v.name === 'arguments' || params.includes(v.name)) continue; if (!v.defs.length) continue;
  const def = v.defs[0], dpos = def.name.range[0], [dc, dsi] = chunkOf(dpos); const refs = v.references.filter((r) => r.identifier.range[0] !== dpos);
  const cross = refs.filter((r) => chunkOf(r.identifier.range[0])[0] !== dc); if (!cross.length) continue; shared++;
  if (cross.some((r) => chunkOf(r.identifier.range[0])[0] < dc)) throw new Error('used in an earlier stage than it is made in: ' + v.name);
  const written = refs.some((r) => r.isWrite() && !r.init) || def.type === 'FunctionName' && false;
  const st = body[dsi]; if (!after.has(st)) after.set(st, []);
  if (def.type === 'FunctionName') { edits[dc].push([body[cuts[dc][1]].range[0], body[cuts[dc][1]].range[0], `F.${v.name} = ${v.name}; `]); for (const r of cross) need[chunkOf(r.identifier.range[0])[0]].add(v.name); continue; }
  after.get(st).push(v.name);
  if (!written) { for (const r of cross) need[chunkOf(r.identifier.range[0])[0]].add(v.name); continue; }
  rewritten++; for (const r of refs) { const id = r.identifier, [c] = chunkOf(id.range[0]), par = parents.get(id); const sh = par && par.type === 'Property' && par.shorthand && par.value === id;
    edits[c].push([id.range[0], id.range[1], sh ? `${v.name}: F.${v.name}` : `F.${v.name}`]); } }
// returns out of the function itself
let rets = 0; (function find(n, depth) { if (!n || typeof n !== 'object') return; if (/Function/.test(n.type || '')) return; /* a return inside a function of its own is that function's */ if (n.type === 'ReturnStatement' && depth === 0) { const [c] = chunkOf(n.range[0]); edits[c].push([n.range[0], n.range[1], `{ F.stop = true; return; }`]); rets++; return; }
  for (const k in n) { const q = n[k]; if (Array.isArray(q)) q.forEach((x) => find(x, depth)); else if (q && typeof q.type === 'string') find(q, depth); } })(fn.body, 0);
for (const [st, names] of after) { const [c] = chunkOf(st.range[0]); edits[c].push([st.range[1], st.range[1], ' ' + names.map((n) => `F.${n} = ${n};`).join(' ')]); }
const hasF = params.includes('F'); /* a function that is itself a stage already has its F: its own stages share it */
const out = []; const sig = (hasF ? params : params.concat('F')).join(', ');
for (let k = 0; k < cuts.length; k++) { const s0 = cuts[k][1], s1 = k + 1 < cuts.length ? cuts[k + 1][1] : body.length; const a = s0 ? body[s0 - 1].range[1] : fn.body.range[0] + 1, b = body[s1 - 1].range[1]; let text = src.slice(a, b);
  for (const [p, q, t] of edits[k].sort((x, y) => y[0] - x[0] || y[1] - x[1])) text = text.slice(0, p - a) + t + text.slice(q - a);
  const take = [...need[k]]; out.push(`${plain ? 'function ' : '  '}${cuts[k][0]}(${sig}) {${take.length ? `\n  ${plain ? '' : '  '}const { ${take.join(', ')} } = F;` : ''}${text}\n${plain ? '' : '  '}}`); }
const head = `  ${method}(${params.join(', ')}) {\n    const F = this.F = {}; /* (10.8.0) what one stage of the frame hands to the next (tools/split_render.cjs) */\n${cuts.map(([n]) => `    this.${n}(${sig}); if (F.stop) return;`).join('\n')}\n  }\n\n`;
const headP = `function ${method}(${params.join(', ')}) {\n${hasF ? '' : '  const F = {}; /* (10.8.0) what one stage hands to the next (tools/split_render.cjs) */\n'}${cuts.map(([n]) => `  ${n}(${sig}); if (F.stop) return;`).join('\n')}\n}\n\n`;
const lineStart = src.lastIndexOf('\n', M.range[0]) + 1;
fs.writeFileSync(file, src.slice(0, lineStart) + (plain ? headP : head) + out.join('\n\n') + src.slice(M.range[1]));
console.log(`cut ${method} (${body.length} statements) into ${cuts.length} stages; ${shared} locals carried, ${rewritten} of them written again (now F.x), ${rets} returns`);
