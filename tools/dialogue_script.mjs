// (9.7.0) writes docs/DIALOGUE_DRAFT.md: every line of the story in order, who says it, for the owner to read and
// rewrite. Run after changing js/story.js: node tools/dialogue_script.mjs
import { writeFileSync } from 'node:fs';
const St = await import('../js/story.js');
const NAME = Object.fromEntries(Object.values(St.PEOPLE).map((p) => [p.k, p.name || 'You']));
Object.assign(NAME, { h: 'Sid (Hunter)', t: 'Ansel (Academy)', x: 'The Old One', y: 'You' });
const say = (b) => {
  if (typeof b === 'string') return `> *(written)* ${b}`;
  if (b[0] === 'y') return `- **You** (choose): ${b.slice(1).map((r) => `"${r}"`).join(' / ')}`;
  if (b[0] === 'y?') return `- **You** (choose; the second leaves, and the talk plays again next visit): "${b[1]}" / "${b[2]}"`; // (9.12.2)
  if (b[0] === 'N') return `*(narration)* ${b[1]}`;
  if (b[0] === 'T') return `**You** *(thinking)*: ${b[1]}`;
  if (b[0] === 'G') return `**The Old One** *(in hieroglyphs; you understand)*: ${b[1]}`;
  if (b[0] === 'E') return `*(${b[1] === 'watcher' ? 'the view pulls back: a small sub slips away from behind her hut' : b[1]})*`;
  if (b[0] === 'y!') return `- **You** (choose, remembered): ${b.slice(1).map((r) => `"${r[0]}"${r[3] === 'red' ? ' (red)' : ''}`).join(' / ')}`;
  const f = b[2] ? ` *(${b[2].includes('r') ? 'threat' : ''}${b[2].includes('r') && b[2].includes('b') ? ', ' : ''}${b[2].includes('b') ? 'second face' : ''})*` : '';
  return `**${NAME[b[0]] || b[0]}**${f}: ${b[1]}`;
};
const block = (beats) => beats.map(say).join('\n\n');
const VAR = [['', { feedTo: 'pryce', deepest: 900, taken: {}, stepDeaths: 2 }]];
let md = '# The dialogue draft (version 9.12)\n\nEvery line in the story Origins, in order, written to docs/ORIGINS_VOICE.md. Made from js/story.js by\ntools/dialogue_script.mjs. `[name]` is the diver\'s own name. Where the story branches, each version is shown.\n';
for (const s of St.STORY) {
  const parts = [];
  for (const k of ['intro', 'outro']) {
    const v = s[k]; if (!v) continue;
    if (typeof v === 'function') {
      const seen = new Set();
      for (const [lab, st] of [['', { followed: 0, feedTo: 'pryce', deepest: 900, taken: {}, stepDeaths: 2 }], ['if he followed Ossie down', { followed: 1, feedTo: 'pryce', deepest: 900, taken: {} }], ['if the feed went to Dave', { feedTo: 'dave', deepest: 900, taken: {} }],
        ['if he told her "Kade sent me"', { askHow: 'kade', taken: {} }], ['if he lied', { askHow: 'lie', taken: {} }], ['if he lost the fight at the mouth', { fightLost: 'mouth', taken: {} }], ['if Margaret was taken', { margaretGone: true, taken: {} }]]) {
        const b = v(st); const key = JSON.stringify(b); if (!b.length || seen.has(key)) continue; seen.add(key);
        parts.push(`*${k === 'intro' ? 'When he takes it' : 'When he brings it back'}${lab ? ', ' + lab : ''}:*\n\n` + block(b));
      }
    } else parts.push(`*${k === 'intro' ? 'When he takes it' : 'When he brings it back'}:*\n\n` + block(v));
  }
  if (!parts.length) continue;
  md += `\n## ${typeof s.text === 'function' ? s.text({}) : s.text} (${s.id})\n\n` + parts.join('\n\n') + '\n';
}
md += '\n# Scenes played by events\n';
for (const [k, v] of Object.entries(St.SCENES)) md += `\n## ${k}\n\n` + block(v) + '\n';
md += '\n# A visit with nothing new (one line, the next each time)\n\n' + Object.entries(St.IDLE).map(([w, l]) => `- **${St.PEOPLE[w].name}**: ${l.map((x) => `"${x}"`).join(' / ')}`).join('\n') + '\n';
writeFileSync(new URL('../docs/DIALOGUE_DRAFT.md', import.meta.url), md); console.log('written', md.length);
