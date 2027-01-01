// (10.8.0) The rule of places, kept by a count (CLAUDE.md, Performance). For every file that draws, this counts the two
// habits the rule forbids: working a spot out from the camera directly (`cam.x`, `cam.y` and their like), in place of
// js/view.js or the world's own S()/Sy(); and walking the screen's columns or rows to read the world. The counts are
// kept in tools/tests/places.json, and the test fails if any file's count is higher than its kept one, or if a file
// that draws is not in the list. A count may only fall: after removing some, run with `save` to keep the new figures.
//   node tools/tests/places.cjs          node tools/tests/places.cjs save
const fs = require('fs'), path = require('path'); const root = path.join(__dirname, '..', '..'), keep = path.join(__dirname, 'places.json');
const DRAWS = /ctx\.|drawImage|getContext/;
const CAM = /\bcam\.(x|y)\b|\bcamX\b|\bcamY\b|this\.cam\.(x|y)\b/g;
const SCREEN = /for \(let (sx|sy|px|py|col|row) = [^;]*; (sx|sy|px|py|col|row) <=? [^;]*\b(W|H|Wpx|Hpx|this\.W|this\.H|width|height)\b[^;]*;/g;
const now = {}; for (const f of fs.readdirSync(path.join(root, 'js')).filter((f) => f.endsWith('.js')).sort()) { const s = fs.readFileSync(path.join(root, 'js', f), 'utf8'); if (!DRAWS.test(s) || f === 'view.js') continue;
  const cam = (s.match(CAM) || []).length, scr = (s.match(SCREEN) || []).length; if (cam || scr) now[f] = { cam, screen: scr }; }
if (process.argv[2] === 'save') { fs.writeFileSync(keep, JSON.stringify(now, null, 1) + '\n'); console.log('kept:', Object.keys(now).length, 'files'); process.exit(0); }
const was = fs.existsSync(keep) ? JSON.parse(fs.readFileSync(keep, 'utf8')) : {}; let bad = 0, better = 0, tc = 0, ts = 0;
for (const f of new Set([...Object.keys(now), ...Object.keys(was)])) { const a = was[f] || { cam: 0, screen: 0 }, b = now[f] || { cam: 0, screen: 0 }; tc += b.cam; ts += b.screen;
  for (const k of ['cam', 'screen']) { if (b[k] > a[k]) { bad++; console.log(`WORSE  ${f}: ${k === 'cam' ? 'reads of the camera' : 'walks of the screen'} ${a[k]} -> ${b[k]}`); } else if (b[k] < a[k]) { better++; console.log(`better ${f}: ${k} ${a[k]} -> ${b[k]}`); } } }
console.log(`places: ${tc} reads of the camera and ${ts} walks of the screen in ${Object.keys(now).length} files; ${bad ? bad + ' WORSE' : 'none worse'}${better ? ', ' + better + ' better (run with save)' : ''}`);
process.exit(bad ? 1 : 0);
