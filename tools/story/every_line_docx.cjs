// (9.28.1, owner: "a docx containing every single line in the game") builds docs/EVERY_LINE.docx: the story Origins
// line by line with the revised storyline's new lines set in place (shaded, marked New), every other voice, the
// tutorial, the quests, every message on screen, every thing's name and words, and the journal.
// Needs dump.json (every_line_dump.cjs, the game served at localhost:8765) and harvest.json (every_line_harvest.cjs).
// node tools/story/every_line_docx.cjs <dump.json> <harvest.json> <out.docx>
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, ShadingType, BorderStyle, LevelFormat, PageBreak, Footer, PageNumber, AlignmentType } = require('docx');
const [dumpP, harvP, outP] = process.argv.slice(2);
const D = JSON.parse(fs.readFileSync(dumpP, 'utf8')), H = JSON.parse(fs.readFileSync(harvP, 'utf8'));
const html = fs.readFileSync(__dirname + '/../../index.html', 'utf8');

const FONT = 'Georgia', INK = '222222', MUTE = '6B6B6B', RED = 'A3242B', NEWF = 'F1E8D6', RULE = 'BFB6A3';
const out = [];
const tr = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 21, color: o.color || INK, bold: o.bold, italics: o.italics });
const para = (children, o = {}) => out.push(new Paragraph({ indent: o.indent ? { left: o.indent } : undefined, spacing: { before: o.before || 0, after: o.after ?? 70 }, keepNext: o.keepNext, shading: o.shade ? { type: ShadingType.CLEAR, color: 'auto', fill: o.shade } : undefined, children }));
const P = (t, o = {}) => para([tr(t, o)], o);
const H1 = (t) => out.push(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new TextRun({ text: t })] }));
const H2 = (t) => out.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: t })] }));
const H3 = (t) => out.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun({ text: t })] }));
const BUL = (children) => out.push(new Paragraph({ numbering: { reference: 'dots', level: 0 }, spacing: { after: 40 }, children }));
const RULEP = () => out.push(new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: RULE, space: 1 } }, spacing: { after: 160 }, children: [] }));

// ---------------------------------------------------------------- the story's beats
const NAME = Object.fromEntries(Object.values(D.people).map((p) => [p.k, p.name || 'You']));
Object.assign(NAME, { h: 'Sid (Hunter)', t: 'Ansel (Academy)', x: 'The Old One', y: 'You' });
function beatLine(b, shade) {
  const o = { indent: 360, shade };
  if (typeof b === 'string') return para([tr('Written: ', { italics: true, color: MUTE }), tr(b, { italics: true })], o);
  const k = b[0];
  if (k === 'y' || k === 'y?') return para([tr('You (choose): ', { bold: true, color: MUTE }), tr(b.slice(1).map((r) => `"${r}"`).join('  /  '), { color: MUTE }), ...(k === 'y?' ? [tr('   (the second leaves; the talk plays again next visit)', { italics: true, color: MUTE, size: 18 })] : [])], o);
  if (k === 'y!') return para([tr('You (choose, remembered): ', { bold: true, color: MUTE }), ...b.slice(1).flatMap((r, i) => [tr((i ? '  /  ' : '') + `"${r[0]}"`, { color: r[3] === 'red' ? RED : MUTE })])], o);
  if (k === 'N') return para([tr(b[1], { italics: true, color: MUTE })], o);
  if (k === 'T') return para([tr('You, thinking: ', { bold: true, color: MUTE }), tr(b[1], { italics: true, color: MUTE })], o);
  if (k === 'G') return para([tr('The Old One (in hieroglyphs; you understand): ', { bold: true }), tr(b[1])], o);
  if (k === 'E') return para([tr(`(${b[1] === 'watcher' ? 'the view pulls back: a small sub slips away from behind her hut' : b[1]})`, { italics: true, color: MUTE })], o);
  const f = b[2] || '', threat = f.includes('r');
  const tags = [threat && 'threat', f.includes('b') && 'second face'].filter(Boolean);
  return para([tr(`${NAME[k] || k}${tags.length ? ' (' + tags.join(', ') + ')' : ''}: `, { bold: true, color: threat ? RED : INK }), tr(b[1], { color: threat ? RED : INK })], o);
}
const label = (t) => P(t, { italics: true, color: MUTE, size: 19, before: 80, after: 50, keepNext: true });

// the revised storyline's new lines (docs/ORIGINS_REVISED.docx), as beats in the game's own form; 'n' is a note
const NEW = {
  o_pot: [['n', 'New (3b): at the outer buoy, lights far down the slope where the old wreck lies. Back at the hut one reply is added:'],
    ['y', 'There were lights down the slope.'], ['m', 'Lanterns, on the old wreck. They’ve been there longer than I have.'], ['m', 'Dead men’s lanterns. They light nothing, and you don’t follow them.'], ['m', 'That’s free advice, and it’s the only kind you’ll get from me.']],
  o_favour: [['n', 'New interception I1, the Listeners: on the way back from June’s door, coming down the beach past the tents.'],
    ['N', 'Down the beach the tents are lit. A woman with headphones round her neck walks up from them and stops in front of you.'],
    ['l2', 'You’re the new one. The one the sea keeps giving back.'], ['l2', 'The old man wants you to hear something tonight. It won’t keep, and he won’t ask twice.'],
    ['y', 'I’m taking word back to Finn.', 'What is it?'], ['l2', 'Finn will keep. This won’t. Come at dark, or don’t come at all.'],
    ['y', '*Go with her*', 'Another time.'], ['n', 'If you refuse:'], ['l2', 'Suit yourself. He said you’d say that.'],
    ['n', 'The detour, the tent at dark (a second mark on the chart; going to either closes the other):'],
    ['N', 'The oldest tent. A big radio with its back off, an old man in the only chair, and static.'],
    ['l', 'Sit down. Don’t touch anything. Just listen.'], ['N', 'Under the static there is a sound you have heard once before, far off, the day Ossie went in.'],
    ['l', 'That’s the sound the thing in the deep makes. It comes up through the water, and it comes through her too.'], ['l', 'Whatever’s getting into this sea from outside, it’s getting in through that.'],
    ['y', 'Who else has heard it?'], ['l', 'Everybody who’s died out there and come back. There’ve been a few of you.'], ['l', 'A man at the Station keeps their helmets on a shelf.'],
    ['l', 'He sends divers down to see which of them comes back.'], ['l', 'He’s waited years for one of you, and now he’s got you.'],
    ['n', 'Then: 50 pearls and a rare Echo scroll; the tents marked on the chart. Remembered:'],
    ['f', 'You never came back. I thought he’d got you.'], ['k', 'I hear you’ve been sitting with the radio people, [name].'], ['l', 'You’ve sat in my tent. I still can’t tell you.']],
  o_feed: [['n', 'Revised: the interception I2 below (Dave and his Hunters) is built; now saying yes puts the Haul’s mark on the chart beside the feeding ground’s, and going to either closes the other. Remembered, Pryce at the counting:'], ['p', 'You’ve been down at the Haul.']],
  o_together: [['n', 'New interception I3, the Drowned Order: on the way down from Kade’s office to meet Finn on the landing.'],
    ['N', 'Lanterns come up out of the dark round you, a ring of them, swinging on nothing. Their light falls on nothing at all.'],
    ['DO', 'Stop. We have watched you, wakeling, since the first time the sea gave you back.'], ['DO', 'Do not take the boy down. The deep wants him tonight, and it will take you both.'],
    ['y', 'Who are you?'], ['DO', 'We are the Drowned Order. We kept a ship once. Now we keep this sea.'], ['DO', 'Come to our ship and ring its bell on the hour, and we will turn the deep away from him.'],
    ['y', '*Follow the lanterns*', 'I’m taking Finn down.'], ['n', 'If you refuse:'], ['DO', 'Then it is written. We will remember that we warned you.'],
    ['n', 'The detour, the old wreck:'],
    ['N', 'The lanterns lead you down the slope to the old wreck. On its deck hangs a ship’s bell, green with age. You ring it on the hour. Nothing happens. The lanterns go out, one by one.'],
    ['k', '[name]? Never mind. Finn’s gone down on his own. He was keen to go.'], ['N', 'Far down at the lip of the trench, a red dot on the radar, and then no red dot.'],
    ['DO', 'You see. The deep did not have you. We turned it away.'], ['y', 'Finn’s dead.'], ['DO', 'The boy was written. You were not. Be grateful to us.'], ['DO', 'Take this, from our ship. A sailor should keep his head.'],
    ['n', 'Then: the Drowned Order’s armet, 100 pearls, and a truth: “The thing below was here before the sea was.”']],
  o_telljune: [['n', 'New, if you took I3, added after her first lines:'], ['j', 'Were you with him?'], ['y', 'No.'], ['j', 'No. Nobody was.']],
  o_crate2: [['n', 'New interception I4, Ansel of the Academy (to keep or drop): on the way out of the Academy with the crate.'],
    ['N', 'A young man from the Academy catches up with you at the edge of the glass. He has a bag of notebooks over his shoulder.'],
    ['t', 'Don’t go to the feeding ground. Nothing’s coming to it today, and you know it.'], ['t', 'Pryce won’t leave. Help me get the logbooks out to the sub tonight, all forty years of them.'], ['t', 'Before something happens to them.'],
    ['y', '*Help him*', 'Pryce asked me first.'], ['n', 'If you refuse:'], ['t', 'Then I’ll do it on my own. Somebody has to.'],
    ['n', 'The detour, the Academy at night:'],
    ['N', 'You carry the logbooks out with Ansel, armful after armful, to the Academy’s little sub. On the last trip the glass goes, all of it at once. You pull Ansel out through the broken dome while the squid go past you on every side, not at you, past you.'],
    ['t', 'They weren’t coming for us. Did you see? They went straight through.'], ['t', 'It’s in the books. Forty years of counts, and every year they sit further from the trench.'], ['t', 'They’re not attacking anybody. They’re getting away from something.'],
    ['n', 'Then: the Academy’s last logbook, Pryce’s camera, a share of the salvage money. Remembered:'], ['d', 'I pulled eleven of them out. You pulled one. Still, well done.'], ['p', 'You were there. You saw them.']],
  o_blocked: [['n', 'New interception I5, the Drowned Order again: on the way back up to Margaret.'],
    ['N', 'The lanterns again, a ring of them at the edge of your lamp.'],
    ['DO', 'The old woman will make you pay for what we will give you for nothing.'], ['DO', 'There is a door below the hunter’s house. We have kept it for a thousand years. We will take you to it.'],
    ['y', 'Show me.', 'I’ll ask Margaret.'], ['n', 'If you refuse:'], ['DO', 'Pay her, then. The dead do not need money.'],
    ['n', 'The detour, the door:'], ['N', 'The lanterns lead you down the east wall below Dave’s Haul to the doorway, its skin of blue light, the signs moving in it.'],
    ['DO', 'Open. The Order commands it.'], ['N', 'Nothing happens. You push into the light. It stretches, holds, and throws you back.'],
    ['DO', 'It will open when we choose. Leave us a light to keep, for the keeping of the door.'], ['N', 'The lanterns take every glow stick you are carrying, and go.'],
    ['n', 'Remembered:'], ['m', 'You went to the dead for directions. They’d tell you anything; it costs them nothing.']],
  o_push: [['n', 'New, if you took I5, when the door tears:'], ['DO', 'We have opened the way for you.']],
  o_bottom: [['n', 'New: near the floor the big squid from the feeding ground passes once at the edge of your lamp, turns her eye on you, and goes on into the dark. She does not attack. Nothing is said.']],
  o_ambush: [['n', 'Revised: this interception (I6) is built; it only gains the rules (the second mark, the closing, the memory).']],
  o_radio: [['n', 'New, three small things:'], ['l', 'That’s the same sound. Down there, in her, and the thing that comes for you. It always was the same one.'],
    ['n', 'If Margaret is alive, she is at the tent’s door with her slate under her arm, wiped clean:'], ['m', 'I rubbed your slate out. Don’t read anything into it.'],
    ['n', 'If she was taken, her hut is dark and the slate still reads $100,000,000. If you ever took the Drowned Order’s road, as the card comes down a lantern swings at the tide line:'],
    ['DO', 'We opened the way. Remember who opened it.']],
};
NAME.l2 = 'Nell (Listener)'; NAME.DO = 'The Drowned Order';
function newBlock(beats) {
  for (const b of beats) { if (b[0] === 'n') para([tr('New  ', { bold: true, color: RED, size: 18 }), tr(b[1].replace(/^New,? ?/, '').replace(/^\w/, (c) => c.toUpperCase()), { italics: true, size: 19 })], { shade: NEWF, before: 60 }); else beatLine(b, NEWF); }
}
const SCENE_AT = { o_ohno: ['ossieDrop', 'ossieDive'], o_feed: ['intercept', 'interceptNo'], o_gun: ['fightPush', 'ridgeWon', 'ridgeLost'], o_together: ['finnDown', 'finnMarker'],
  o_ruins: ['note'], o_defend: ['haulWon', 'haulLost'], o_bigone: ['mouthWon', 'mouthLost'], o_ambush: ['ambush', 'ambushNo'], o_oldone: ['caveOne'], o_buoy: ['stoneSay', 'surface', 'surfacePaid'],
  o_cage: ['cage', 'cageAlone', 'betrayed'], o_after: ['crabEnd'] };
const SCENE_WHEN = { ossieDrop: 'when the log goes over', ossieDive: 'Ossie’s dive', intercept: 'Dave intercepts the crate (I2)', interceptNo: 'if you say no to Dave', fightPush: 'in a squid fight, the push',
  ridgeWon: 'the ridge, if you last', ridgeLost: 'the ridge, if you go down', finnDown: 'the dive with Finn', finnMarker: 'at the marker', note: 'Dave’s note on the Academy’s door', haulWon: 'the Haul, if you last', haulLost: 'the Haul, if you go down',
  mouthWon: 'the mouth, if you last', mouthLost: 'the mouth, if you go down', ambush: 'the ambush', ambushNo: 'if you refuse Ellis', caveOne: 'in the Old One’s cave', stoneSay: 'taking the stone', surface: 'the fleet', surfacePaid: 'the fleet, if you sold the word',
  cage: 'the cage', cageAlone: 'alone in the cage', betrayed: 'if Margaret was taken', crabEnd: 'the crab, after the story' };
const ACTS = [['o_meet', 'Act 1. The reef: Margaret'], ['o_log', 'Act 2. Ossie'], ['o_finn', 'Act 3. The Station'], ['o_feed', 'Act 4. Two sides'], ['o_crate2', 'Act 5. The Academy falls'],
  ['o_blocked', 'Act 6. The way down'], ['o_bigone', 'Act 7. The trench and the word'], ['o_cage', 'The ending']];
const PLACE = { margaret: 'Margaret', ossie: 'Ossie', kade: 'Victor Kade', finn: 'Finn', june: 'June', pryce: 'Pryce', dave: 'Dave', crab: 'the crab', listener: 'the old Listener' };

// ---------------------------------------------------------------- template words, made readable
function tidy(s) {
  s = s.replace(/^msg:/, '').replace(/^[A-Z] (?=[A-Z])/, '').replace(/<[^>]+>/g, '').replace(/\\n/g, ' ').replace(/\\'/g, '’').replace(/\s+/g, ' ');
  let guard = 0;
  while (/\$\{/.test(s) && guard++ < 20) s = s.replace(/\$\{((?:[^{}]|\{[^{}]*\})*)\}/, (m, e) => {
    if (/money|price|pay|total|cost|\$/.test(e)) return '[money]';
    if (/SPECIES|nm\(|theName|\bsp\b|spec/.test(e)) return '[animal]';
    if (/who\b|giver/.test(e)) return '[person]';
    if (/\?.*:/.test(e)) { const q = e.match(/'([^']*)'\s*:\s*'([^']*)'/); return q ? `[${q[1] || '…'} / ${q[2] || '…'}]`.replace('[ / ', '[') : '[…]'; }
    if (/name/.test(e)) return '[name]';
    if (/Math|toFixed|toLocale|left|\bn\b|count|depth|\bd\b|rated|sec|pl\b|pearls/.test(e)) return '[n]';
    return '[…]'; });
  return s.trim();
}
const isLine = (s) => {
  if (/(test\)|data-|^[.#\[]|\.(png|webp|svg|jpg)\b|^\s*$|=>|\);|\bfunction\b|\b(sv|cr|ip|tp|dv|eq|tr)-[a-z]|\bpop\b.*\bpop\b|aria-|viewBox|currentColor)/.test(s)) return false;
  if (/^[a-z0-9 _-]+$/.test(s) && /-/.test(s)) return false;
  if (/^(center|left|right|top|bottom)( |$)/.test(s) || /davetalk|gl-tag|\bbtag\b/.test(s)) return false;
  if (!/[A-Za-z]{2,} +[A-Za-z]{2,}/.test(s)) return false;
  if (/[{};=]|\)\]|\/\./.test(s)) return false;
  return true;
};

// ================================================================= the document
out.push(new Paragraph({ spacing: { before: 1800, after: 120 }, children: [tr('Every line in the game', { size: 60, bold: true })] }));
out.push(new Paragraph({ spacing: { after: 360 }, children: [tr('Hatchetfish: Deep Sea Survival', { size: 32, color: MUTE })] }));
P('Every word a player reads, in one place: the story Origins line by line, with the revised storyline’s new lines set in where they go; every other voice; the tutorial and the quests; every message on the screen; every thing’s name and words; and the journal. Taken from the game itself as built in version 9.28.1 (10 December 2026), so it is exactly what is in the game.', { color: MUTE, after: 140 });
P('How to read it:', { bold: true, after: 60 });
BUL([tr('A name in bold is who speaks. ', { bold: true }), tr('Grey italics is narration, said to you on the plate. “You (choose)” is what you can tap, the choices split by a slash.')]);
BUL([tr('Red', { color: RED, bold: true }), tr(' is a threat, or a reply that cannot be taken back.')]);
BUL([tr('New', { color: RED, bold: true }), tr(' on a shaded line is the revised storyline (docs/ORIGINS_REVISED.docx): written, not yet built. Everything unshaded is in the game now.')]);
BUL([tr('[name] is the diver’s own name. In messages, [n] is a figure, [money] a sum, [animal] or [name] the thing meant, [a / b] one of two words.')]);
BUL([tr('Where the story changes with what you did, each version is given under its own heading (“if he lied”…).')]);
RULEP();
P('Contents', { bold: true, size: 24, after: 80 });
for (const t of ['Part 1. The story: Origins (every step, every line, the new lines in place)', 'Part 2. Every other voice (visits, Dave at his door, people in the water, the voices in the dark)', 'Part 3. The tutorial and the quests', 'Part 4. Every message on the screen', 'Part 5. The names and words of things (areas, subs, supplies, skills, every item)', 'Part 6. The journal (every animal)']) BUL([tr(t)]);

// ---------------------------------------------------------------- Part 1: the story
H1('Part 1. The story: Origins');
P('Each step shows its line in the Log (its title, then the hint under it), who it is taken from and handed back to, and every line said when it is taken and when it is brought back. The scenes played by events come under the step they happen in.', { color: MUTE });
const usedScenes = new Set();
let n = 0;
for (const s of D.story) {
  const act = ACTS.find((a) => a[0] === s.id); if (act) H2(act[1]);
  n++;
  out.push(new Paragraph({ spacing: { before: 200, after: 40 }, keepNext: true, children: [tr(`${n}. ${s.text}`, { bold: true, size: 23 })] }));
  const src = (D.storySrc || {})[s.id] || {};
  const meta = [src.help && `Log: ${src.help}`, src.giver && `From ${PLACE[src.giver] || src.giver}`, src.back && `back to ${PLACE[src.back] || src.back}`].filter(Boolean).join(' · ');
  if (meta) P(meta, { italics: true, color: MUTE, size: 18, keepNext: true });
  for (const k of ['intro', 'outro']) for (const [lab, beats] of s[k] || []) { label(`${k === 'intro' ? 'When it is taken' : 'When it is brought back'}${lab ? ', ' + lab : ''}:`); beats.forEach((b) => beatLine(b)); }
  for (const sc of SCENE_AT[s.id] || []) { if (!D.scenes[sc]) continue; usedScenes.add(sc); label(`Scene: ${SCENE_WHEN[sc] || sc}`); D.scenes[sc].forEach((b) => beatLine(b)); }
  if (NEW[s.id]) newBlock(NEW[s.id]);
}
const rest = Object.keys(D.scenes).filter((k) => !usedScenes.has(k));
if (rest.length) { H2('Other scenes'); for (const k of rest) { label(`Scene: ${SCENE_WHEN[k] || k}`); D.scenes[k].forEach((b) => beatLine(b)); } }

// ---------------------------------------------------------------- Part 2: the other voices
H1('Part 2. Every other voice');
H2('A visit with nothing new');
P('When nobody has a step for you, a visit gets one line, the next each time.', { color: MUTE });
for (const [w, l] of Object.entries(D.idle)) for (const x of l) beatLine([D.people[w].k, x]);
H2('Dave at his door');
for (const [, s] of H['dave.js'] || []) if (isLine(s) && /[.!?]$/.test(s)) for (const x of s.split('|')) beatLine(['d', tidy(x)]);
H2('People in the water');
P('Said by the story’s people in the water, and the words for what the story does to him.', { color: MUTE });
for (const t of new Set((H['origins.js'] || []).map(([, s]) => tidy(s)))) P(t, { indent: 360 });
for (const w of new Set(D.west)) P(`${w}   (written in the water by the buoy at the edge of the open sea)`, { indent: 360 });
H2('The voices in the dark (below 3,000 m)');
for (const [, s] of H['deepdanger.js'] || []) if (/^[A-Z]/.test(s)) P(s, { indent: 360, italics: true });
// ---------------------------------------------------------------- Part 3: the tutorial and the quests
H1('Part 3. The tutorial and the quests');
H2('The main line before the story');
for (const q of D.main.filter((q) => !/^o_/.test(q.id))) BUL([tr(q.text, { bold: true }), ...(q.help ? [tr(`. ${q.help}`)] : [])]);
H2('Your first fish');
D.firstFish.forEach((x) => BUL([tr(x)]));
H2('The quest board and the Log');
P('The board’s quests are built from these words: the kinds of job, then the kinds of animal a job can ask for.', { color: MUTE });
{ const had = new Set([...D.main.flatMap((q) => [q.text, q.help]), ...D.firstFish]); for (const [, s] of H['quests.js'] || []) { const t = tidy(s); if (isLine(t) && !had.has(t) && !/^(Jump in and swim down|Back up to the surface)$/.test(t)) { had.add(t); BUL([tr(t)]); } } }

// ---------------------------------------------------------------- Part 4: the screen
H1('Part 4. Every message on the screen');
P('Banners, notes, cards, buttons and labels, by where they live in the game’s code, in the order they are written there. Lines used only by the test shop are left out. A few may belong to screens no longer reached (the code keeps them), and the keyboard hints are from the desktop build.', { color: MUTE });
const AREAS = [['index.html', 'The screens laid out in the page (title, menus, settings, journal, shops)'], ['main.js', 'The game: banners, cards and the tutorial'], ['ui.js', 'Panels: the bag, the journal, quests, cards, settings, saves'], ['hud.js', 'The HUD'],
  ['tankroom.js', 'The sub’s tank room'], ['catalog.js', 'The shops'], ['itemcard.js', 'An item’s card'], ['economy.js', 'Money, subs and supplies'], ['capture.js', 'Catching'], ['gallery.js', 'The aquarium'], ['aquarium.js', 'The cabin aquarium'],
  ['chests.js', 'Chests'], ['helmets.js', 'Helmets'], ['petfeed.js', 'Pets'], ['traps.js', 'Traps'], ['travel.js', 'Travel'], ['chart.js', 'The chart'], ['cabin.js', 'The cabin'], ['alarm.js', 'Alarms'], ['store.js', 'The pearl store'],
  ['levels.js', 'Levels'], ['achievements.js', 'Achievements'], ['world.js', 'The world'], ['specimens.js', 'Specimens'], ['tutspot.js', 'The tutorial’s pointers'], ['bag_scenes.js', 'The bag’s scenes'], ['abilities.js', 'Skills: messages'], ['items.js', 'Items: messages'],
  ['species.js', 'Animals: titles'], ['render.js', 'Drawn in the world'], ['entity.js', 'The thing'], ['health.js', 'Health'], ['squidgun.js', 'The Squid Gun'], ['showcase.js', 'Showcase'], ['messages.js', 'Banners'], ['skillcast.js', 'Skill casting'], ['mysteries.js', 'The mysteries'], ['scrolls.js', 'Scrolls'], ['shelf.js', 'The scroll shelf'], ['pets.js', 'Pets in the water'], ['survey.js', 'Surveys'], ['codes.js', 'Codes'], ['settings.js', 'Settings'], ['purchases.js', 'Purchases']];
const done = new Set(['story.js', 'item_data.js', 'item_words.js', 'item_names.js', 'designs.js', 'dave.js', 'origins.js', 'deepdanger.js', 'quests.js', 'westline.js']);
const htmlLines = []; { const re = />([^<>]{3,})</g; let m; const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ''); while ((m = re.exec(body))) { const t = m[1].replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); if (/[A-Za-z]{2,}/.test(t)) htmlLines.push(t); } }
const byFile = { 'index.html': htmlLines.map((t) => [0, t]) };
for (const [f, a] of Object.entries(H)) if (!done.has(f)) byFile[f] = a;
const order = [...AREAS.map((a) => a[0]), ...Object.keys(byFile).filter((f) => !AREAS.some((a) => a[0] === f))];
for (const f of order) {
  const a = byFile[f]; if (!a) continue; const seen = new Set(); const lines = [];
  for (const [, s] of a) { const t = tidy(s); if (!isLine(t) && !(f === 'index.html' && /[A-Za-z]{3,}/.test(t))) continue; if (seen.has(t)) continue; seen.add(t); lines.push(t); }
  if (!lines.length) continue;
  H2((AREAS.find((x) => x[0] === f) || [0, f.replace('.js', '')])[1]);
  for (const t of lines) BUL([tr(t, { size: 20 })]);
}

// ---------------------------------------------------------------- Part 5: things
H1('Part 5. The names and words of things');
const RAR = { common: 'Common', uncommon: 'Rare', rare: 'Unique', exotic: 'Exotic', legendary: 'Legendary', mythical: 'Mythical' };
const KIND = { net: 'Nets', fins: 'Fins', tank: 'Tanks', bag: 'Bags', suit: 'Suits', camera: 'Cameras', helmet: 'Helmets', ability: 'Skill scrolls', chest: 'Chests' };
H2('Areas, ranks and places to travel');
BUL([tr('Areas: ', { bold: true }), tr(D.areas.map((a) => a.name).join(', '))]);
BUL([tr('Ranks: ', { bold: true }), tr(D.ranks.join(', '))]);
BUL([tr('Travel: ', { bold: true }), tr(D.travel.map((a) => a.name).filter(Boolean).join(', '))]);
H2('Subs');
for (const s of Object.values(D.subs)) BUL([tr(s.name || '', { bold: true }), tr(s.rated ? ` (${Number(s.rated).toLocaleString('en-US')} m)` : ''), ...(s.line || s.desc ? [tr('. ' + (s.line || s.desc))] : [])]);
H2('Supplies, goods and traps');
for (const g of [...Object.values(D.supplies || {}), ...Object.values(D.goods || {}), ...Object.values(D.traps || {})]) if (g && g.name) BUL([tr(g.name, { bold: true }), ...(g.line || g.desc ? [tr('. ' + (g.line || g.desc))] : [])]);
H2('Skills');
for (const [fam, tiers] of Object.entries(D.abil)) for (const [rar, t] of Object.entries(tiers)) if (t && t.name) BUL([tr(t.name, { bold: true }), tr(` (${RAR[rar] || rar} skill, ${fam})`, { color: MUTE }), ...(t.line ? [tr('. ' + t.line)] : [])]);
const byKind = {}; for (const it of D.items) (byKind[it.kind] = byKind[it.kind] || []).push(it);
const RORD = ['common', 'uncommon', 'rare', 'exotic', 'legendary', 'mythical'];
for (const [k, L] of Object.entries(byKind)) {
  H2(KIND[k] || k[0].toUpperCase() + k.slice(1));
  L.sort((a, b) => RORD.indexOf(a.rar) - RORD.indexOf(b.rar) || String(a.name).localeCompare(String(b.name)));
  for (const it of L) {
    para([tr(it.name || it.id, { bold: true }), tr(`   ${RAR[it.rar] || it.rar || ''} ${(KIND[k] || k).replace(/s$/, '').toLowerCase()}`, { color: MUTE, size: 18 }), ...(it.good ? [tr('   ' + it.good, { italics: true, size: 19 })] : [])], { before: 60, after: 20, keepNext: !!it.line });
    if (it.line) P(it.line, { indent: 360, size: 19, after: 60 });
  }
}

// ---------------------------------------------------------------- Part 6: the journal
H1('Part 6. The journal');
P('Every animal: its name, its line, and the longer words under the aquarium. Things rooted to the floor are scenery and not in the journal; they are listed last.', { color: MUTE });
const credit = /\s(no rights reserved|some rights reserved|©|\(c\)|CC[ -]?BY|CC0|public domain|no known copyright|Wikimedia|iNaturalist|photo by|▪|■|NOAA)/i;
const clean = (t) => { if (!t) return ''; const i = t.search(credit); if (i > 0) { t = t.slice(0, i); const j = t.lastIndexOf('.'); if (j > 0) t = t.slice(0, j + 1); } return t.trim(); };
const ani = D.species.filter((s) => !s.decor), dec = D.species.filter((s) => s.decor);
for (const [title, L] of [['Animals', ani], ['Scenery (not in the journal)', dec]]) {
  H2(title);
  for (const s of L) {
    para([tr(s.name, { bold: true }), ...(s.title ? [tr(`   (legend: ${s.title})`, { italics: true, color: MUTE, size: 18 })] : []), ...(clean(s.desc) ? [tr('   ' + clean(s.desc), { size: 19 })] : [])], { before: 60, after: 20, keepNext: !!s.about });
    if (s.about) P(s.about, { indent: 360, size: 18, color: '444444', after: 60 });
  }
}

const doc = new Document({
  features: { updateFields: true },
  styles: { default: { document: { run: { font: FONT, size: 21 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 36, bold: true, color: INK }, paragraph: { spacing: { before: 0, after: 200 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 28, bold: true, color: '3A3A3A' }, paragraph: { spacing: { before: 320, after: 120 }, keepNext: true, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 24, bold: true }, paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, outlineLevel: 2 } }] },
  numbering: { config: [{ reference: 'dots', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } } } }] }] },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1300, bottom: 1300, left: 1300, right: 1300 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [tr('Every line in the game  ·  ', { size: 16, color: MUTE }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: MUTE })] })] }) },
    children: out }],
});
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(outP, b); console.log('written', b.length, 'paragraphs', out.length); });
