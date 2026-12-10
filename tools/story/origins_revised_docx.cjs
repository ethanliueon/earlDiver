// Origins, the storyline revised: builds docs/ORIGINS_REVISED.docx
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle, AlignmentType, LevelFormat, PageBreak, Footer, PageNumber, Header } = require('docx');

const FONT = 'Georgia';
const INK = '222222', MUTE = '6B6B6B', RED = 'A3242B', FAINT = 'F3EFE6', RULE = 'BFB6A3';
const W = 9026; // A4 text width at 1 in margins (11906 - 2*1440)

const out = [];
const P = (text, o = {}) => out.push(new Paragraph({ spacing: { after: o.after ?? 120, before: o.before ?? 0 }, alignment: o.align, keepNext: o.keepNext, children: runs(text, o) }));
// a tiny markup: **bold**, _italic_
function runs(text, o = {}) {
  const parts = []; const re = /(\*\*[^*]+\*\*|_[^_]+_)/g; let last = 0, m;
  while ((m = re.exec(text))) { if (m.index > last) parts.push([text.slice(last, m.index), {}]); const t = m[0]; parts.push(t.startsWith('**') ? [t.slice(2, -2), { bold: true }] : [t.slice(1, -1), { italics: true }]); last = m.index + t.length; }
  if (last < text.length) parts.push([text.slice(last), {}]);
  return parts.map(([t, f]) => new TextRun({ text: t, font: FONT, size: o.size || 22, color: o.color || INK, bold: f.bold || o.bold, italics: f.italics || o.italics }));
}
const H1 = (t) => out.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: t })] }));
const H2 = (t) => out.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: t })] }));
const H3 = (t) => out.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun({ text: t })] }));
const B = (t, lvl = 0) => out.push(new Paragraph({ numbering: { reference: 'dots', level: lvl }, spacing: { after: 60 }, children: runs(t) }));
const BREAK = () => out.push(new Paragraph({ children: [new PageBreak()] }));
const RULEP = () => out.push(new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: RULE, space: 1 } }, spacing: { after: 160 }, children: [] }));

// dialogue: [who, line] ; who '' = narration ; 'You' = a reply (choices joined with ' / ')
function talk(lines) {
  for (const [who, line, tag] of lines) {
    if (!who) { out.push(new Paragraph({ indent: { left: 360 }, spacing: { after: 80 }, children: [new TextRun({ text: line, italics: true, font: FONT, size: 21, color: MUTE })] })); continue; }
    if (who === 'You') { out.push(new Paragraph({ indent: { left: 360 }, spacing: { after: 80 }, children: [new TextRun({ text: 'You: ', bold: true, font: FONT, size: 21, color: MUTE }), new TextRun({ text: line, font: FONT, size: 21, color: MUTE })] })); continue; }
    out.push(new Paragraph({ indent: { left: 360 }, spacing: { after: 80 }, children: [new TextRun({ text: who + (tag ? ' (' + tag + ')' : '') + ': ', bold: true, font: FONT, size: 21, color: tag === 'threat' ? RED : INK }), new TextRun({ text: line, font: FONT, size: 21, color: tag === 'threat' ? RED : INK })] }));
  }
}
// a built beat: number, title, place, what happens
function beat(n, title, place, text, o = {}) {
  out.push(new Paragraph({ spacing: { before: 140, after: 60 }, keepNext: true, children: [new TextRun({ text: `${n}. ${title}`, bold: true, font: FONT, size: 23 }), new TextRun({ text: '   ' + place, italics: true, font: FONT, size: 20, color: MUTE }), ...(o.tag ? [new TextRun({ text: '   ' + o.tag, bold: true, font: FONT, size: 18, color: o.tag === 'NEW' || o.tag === 'CHANGED' ? RED : MUTE })] : [])] }));
  if (text) P(text);
}
// an interception's two roads, side by side
function roads(rows) {
  const cw = [1900, 3563, 3563];
  const cell = (t, i, head, shade) => new TableCell({ width: { size: cw[i], type: WidthType.DXA }, shading: shade ? { type: ShadingType.CLEAR, color: 'auto', fill: shade } : undefined, margins: { top: 80, bottom: 80, left: 110, right: 110 },
    children: (Array.isArray(t) ? t : [t]).map((s) => new Paragraph({ keepNext: true, keepLines: true, spacing: { after: 40 }, children: runs(s, { size: 19, bold: head }) })) });
  const border = { style: BorderStyle.SINGLE, size: 4, color: RULE };
  out.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: cw, borders: { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border },
    rows: [new TableRow({ tableHeader: true, children: [cell('', 0, true, 'E8E1D2'), cell('The main road', 1, true, 'E8E1D2'), cell('The detour', 2, true, 'E8E1D2')] }),
      ...rows.map(([k, a, b]) => new TableRow({ cantSplit: true, children: [cell(k, 0, true, FAINT), cell(a, 1), cell(b, 2)] }))] }));
  out.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
}
const interception = (id, title) => out.push(new Paragraph({ spacing: { before: 200, after: 80 }, keepNext: true, shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'EFE7D8' }, children: [new TextRun({ text: `${id}  `, bold: true, font: FONT, size: 24, color: RED }), new TextRun({ text: title, bold: true, font: FONT, size: 24 })] }));

// ================================================================= the document =================================================================
out.push(new Paragraph({ alignment: AlignmentType.LEFT, spacing: { before: 1800, after: 120 }, children: [new TextRun({ text: 'Origins', font: FONT, size: 64, bold: true })] }));
out.push(new Paragraph({ spacing: { after: 360 }, children: [new TextRun({ text: 'The storyline, revised', font: FONT, size: 34, color: MUTE })] }));
P('Hatchetfish: Deep Sea Survival. Part 1 of the story. Final draft for the owner, 10 December 2026, written against the game as built in version 9.28.', { color: MUTE });
P('One storyline and no side quests. The other factions cut across it on the way to a step; taking one of them up puts a second mark on the chart, and going to either mark closes the other. Fate is already written: both roads come back to the same next beat, by a different way, with a different price, a different reward and a different truth, and people remember which road you took.', { color: MUTE });
RULEP();
P('**How to read this.** Part A says what changed and the rules. Part B is the whole story, act by act. A beat marked BUILT is in the game now and is only summarised (its every line is in docs/DIALOGUE_DRAFT.md). A beat marked NEW or CHANGED is written out in full. The six interceptions, I1 to I6, each have a table of their two roads. Part C lists what the game would need to build. Part D is the questions still open.');
P('The diver is written as "you". Lines follow docs/ORIGINS_VOICE.md: real sentences, plain words, money and depths in figures, a plate at most two rows on the smaller phone.');

BREAK();
// ----------------------------------------------------------------- PART A
H1('Part A. What changed, and the rules');
H2('What changed from the built story');
B('**No side quests.** The Drowned Order, the Listeners and the others never hand out errands of their own. They intercept you on the way to a step of Origins and try to pull you somewhere else. There are six interceptions (I1 to I6), placed where they make sense.');
B('**Fate is written.** A detour never changes where the story goes, only how you get there and what it costs. Finn dies either way. The Academy falls either way. The door opens either way. What changes is who you were with, what you were paid, what you learned and who holds it against you.');
B('**The Drowned Order is planted before it speaks.** Margaret warns you about the lanterns on the old wreck in Act 1, so when they first come up round you in Act 4 you already know whose they are.');
B('**One truth tied together.** The sound at 700 m, the sound in the Listeners’ static and the thing in the deep are said, once and plainly, to be the same sound. The old Listener says it.');
B('**Threads paid off.** Margaret’s $100,000,000 slate is rubbed out by her own hand at the end if she lives. The big squid who "decides" at the feeding ground passes you once at the bottom of the trench and lets you be.');
B('**Kept as you designed it.** The tunnel chain (Margaret’s price, the doorway, Pryce, Kade’s refusal, the old Listener, Dave’s "push harder"), the endings in the cage and the radio are unchanged.');

H2('The rules of an interception');
B('**Where.** Each interception belongs to one step and fires on the way to it, never at random (steps never wait on luck). It is a talk like any other: the interceptor comes out of the water to you.');
B('**Two marks.** Say yes and a second mark appears: the chart shows two of the story’s compass marks, each with whose it is written small above; the radar shows two lozenges; the Log shows both, joined by "or".');
B('**Going to one closes the other.** The moment you start either one, the other mark fades. Nobody comes back to offer it again.');
B('**Saying no** costs nothing then. The interceptor says one line and leaves. It is remembered, and somebody brings it up later.');
B('**Both roads pay.** The main road gives the scene, its usual pay and the goodwill of the people on it. A detour gives something the main road cannot: money, pearls, an item, a truth told by somebody else, or a mix. The table under each interception says what.');
B('**The Drowned Order** are the ghosts of a ship’s company, living in the old wreck on the slope. On the talk plate they have no portrait and their name tab reads "The Drowned Order". They speak as one, as "we", in plain and formal sentences, without contractions. They are always sure they caused what happens. What they ask for always fails, or succeeds at something that was going to happen anyway, and they take the credit for it. Their lanterns swing on nothing and light nothing.');

H2('The rewards, in short');
const cwR = [900, 2600, 2763, 2763];
const rc = (t, i, sh, b) => new TableCell({ width: { size: cwR[i], type: WidthType.DXA }, shading: sh ? { type: ShadingType.CLEAR, color: 'auto', fill: sh } : undefined, margins: { top: 60, bottom: 60, left: 100, right: 100 }, children: [new Paragraph({ children: runs(t, { size: 18, bold: b }) })] });
const bd = { style: BorderStyle.SINGLE, size: 4, color: RULE };
out.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: cwR, borders: { top: bd, bottom: bd, left: bd, right: bd, insideHorizontal: bd, insideVertical: bd }, rows: [
  ['', 'Who, and where', 'The main road gives', 'The detour gives'],
  ['I1', 'The Listeners, on the beach after June', 'Finn’s trust; his secret about the helmets', 'The same secret, the sound named, 50 pearls, a rare Echo scroll'],
  ['I2', 'Dave, with Pryce’s crate (built)', 'Pryce’s pay; the big squid looks at you', 'Three times the pay; the Hunters’ goodwill'],
  ['I3', 'The Drowned Order, before the dive with Finn', 'The last hour with Finn', 'The Drowned Order’s armet (exotic helmet), 100 pearls, a truth about the thing'],
  ['I4', 'Ansel of the Academy, with the last crate', 'Dave’s note; the Academy’s pay', 'The Academy’s last logbook (a truth), Pryce’s camera (unique), money'],
  ['I5', 'The Drowned Order, on the way to Margaret', 'Margaret’s help (for $300,000 or three stones)', 'The doorway for nothing; they take your glow sticks'],
  ['I6', 'Ellis, after Margaret’s word (built)', 'Your word kept; let go', '$10,000,000; Kade owns you'],
].map((r, ri) => new TableRow({ tableHeader: ri === 0, children: r.map((t, i) => rc(t, i, ri === 0 ? 'E8E1D2' : i === 0 ? FAINT : null, ri === 0 || i === 0)) })) }));
out.push(new Paragraph({ spacing: { after: 120 }, children: [] }));

BREAK();
// ----------------------------------------------------------------- PART B
H1('Part B. The story');

H2('Act 1. The reef: Margaret (to 200 m)');
beat(1, 'Under the boat', 'Margaret’s hut, 30 m', 'Margaret works at her hut’s door in the kelp. The gear you are wearing came out of her locker: $1,000, and until she has it, it is hers. Trade at the door all you like; the inside is off limits.', { tag: 'BUILT' });
beat(2, 'The gear, and the interest', 'The reef', 'You pay $1,000. That was the gear; now there is interest, another $1,000, or a live mackerel brings it down to $750.', { tag: 'BUILT' });
beat(3, 'Three small jobs', 'The reef, the kelp, the outer buoy', 'One mackerel ($750), the timber for her rotten leg ($600), her pot set at the outer buoy with its mouth to the current ($500). She haggles at every step.', { tag: 'BUILT' });
beat('3b', 'Lights on the slope', 'The outer buoy, 60 m', 'At the buoy, if you look down the slope, there are lights far below: a row of them, steady, where the old wreck lies. Nothing else happens. Back at the hut, one reply is added.', { tag: 'NEW' });
talk([['You', '"There were lights down the slope."'], ['Margaret', 'Lanterns, on the old wreck. They’ve been there longer than I have.'], ['Margaret', 'Dead men’s lanterns. They light nothing, and you don’t follow them.'], ['Margaret', 'That’s free advice, and it’s the only kind you’ll get from me.']]);
beat(4, '$100,000,000', 'The hut', 'You pay the last $500. She chalks $100,000,000 on her slate, for the storage and the use of her chain. "You’ll never manage it. That doesn’t mean you don’t owe it." The slate stays up all game.', { tag: 'BUILT' });

H2('Act 2. Ossie');
beat(5, 'Ossie has her log', 'The hut, then the Shoals', 'Her log is the most precious thing she has, and Ossie borrowed it. Go and get it back.', { tag: 'BUILT' });
beat(6, 'The spanner', 'Ossie’s barge', 'Ossie will not go in the water. His spanner is caught on his anchor chain; fetch it and he will bring the log over himself, tomorrow.', { tag: 'BUILT' });
beat(7, 'Tomorrow', 'The hut', '"He’s been saying tomorrow for months." Days pass. Go over there and get it.', { tag: 'BUILT' });
beat(8, 'Oh no', 'The barge', 'Ossie hands you the log, it catches the rail and goes over, and the old man who never goes in goes in after it. Follow him or not: the thing takes him either way.', { tag: 'BUILT' });
beat(9, 'You’re back', 'The hut', 'Margaret has seen you go under and come back. There is a word for what you are, and she will not be the one to say it. Go west, to a man called Victor Kade. The western water opens.', { tag: 'BUILT' });

H2('Act 3. The Station');
beat(10, 'Finn', 'The landing under Station 7, 280 m', 'Kade’s young diver, lonely and talking too fast, shows you the way in.', { tag: 'BUILT' });
beat(11, 'Victor Kade, and the lamp', 'Station 7; the north slope, 300 m', 'Kade watched you come back from the dead. He sends you for a dead diver’s lamp in water full of Humboldt squid, then asks how many times you died, and whether it hurts.', { tag: 'BUILT' });
beat(12, 'Finn’s favour', 'The island', 'Take Finn’s pay to his sister June. She will not take it from him. She takes it from you, and tells you the word: wakeling.', { tag: 'BUILT' });

interception('I1', 'The Listeners');
P('_On the way back from June’s door, as you come down the beach past the tents._');
talk([['', 'Down the beach the tents are lit. A woman with headphones round her neck walks up from them and stops in front of you.'],
  ['Nell (Listener)', 'You’re the new one. The one the sea keeps giving back.'],
  ['Nell (Listener)', 'The old man wants you to hear something tonight. It won’t keep, and he won’t ask twice.'],
  ['You', '"I’m taking word back to Finn." / "What is it?"'],
  ['Nell (Listener)', 'Finn will keep. This won’t. Come at dark, or don’t come at all.'],
  ['You', '"*Go with her*" / "Another time."'],
  ['Nell (Listener)', '(if you refuse) Suit yourself. He said you’d say that.']]);
P('**The detour: the tent at dark.**', { before: 120 });
talk([['', 'The oldest tent. A big radio with its back off, an old man in the only chair, and static.'],
  ['The old Listener', 'Sit down. Don’t touch anything. Just listen.'],
  ['', 'Under the static there is a sound you have heard once before, far off, the day Ossie went in.'],
  ['The old Listener', 'That’s the sound the thing in the deep makes. It comes up through the water, and it comes through her too.'],
  ['The old Listener', 'Whatever’s getting into this sea from outside, it’s getting in through that.'],
  ['You', '"Who else has heard it?"'],
  ['The old Listener', 'Everybody who’s died out there and come back. There’ve been a few of you.'], ['The old Listener', 'A man at the Station keeps their helmets on a shelf.'],
  ['The old Listener', 'He sends divers down to see which of them comes back.'], ['The old Listener', 'He’s waited years for one of you, and now he’s got you.']]);
roads([
  ['What happens', 'Back to Finn on the landing: "She always says that." Then his secret: the helmets on Kade’s shelf, and why Kade sends divers down. "Please don’t tell him I said."', 'The tent at dark: the sound in the static, named; the same secret about Kade’s helmets, from the old Listener instead of Finn.'],
  ['What you get', 'Finn’s trust, and his usual small thanks.', '50 pearls; a rare Echo scroll ("for listening"); the tents marked on the chart.'],
  ['What it costs', 'Nothing.', 'Finn waited for you. Next time: "You never came back. I thought he’d got you." He never tells you his secret, and he is a little more alone.'],
  ['Remembered', '', 'Kade: "I hear you’ve been sitting with the radio people, [name]." The old Listener at step 31: "You’ve sat in my tent. I still can’t tell you."'],
  ['Where it rejoins', 'Kade’s second job: the recorder (13).', 'The same.']]);
beat(13, 'The recorder', 'The east face, 700 m', 'A dead woman’s recorder: a voice counting depths, then nothing, then the sound. "I’d only get the one go, [name]. You get as many as you like."', { tag: 'BUILT' });

H2('Act 4. Two sides');
beat(14, 'Pryce, and the feed', 'The Academy, 170 m', 'The Academy looks after the squid and is left alone for it. Pryce is a pair of hands short: take the crate of krill to the feeding ground, on the hour.', { tag: 'BUILT' });
interception('I2', 'Dave, and Pryce’s crate');
P('This interception is built already (the "intercept" scene): Dave and his Hunters come out of the dark and offer three times Pryce’s pay if the squid go hungry for a night, so they come up looking for food and the Hunters are waiting. Revised only by the new rules: saying yes puts the Haul’s mark on the chart beside the feeding ground’s, and going to either closes the other.');
roads([
  ['What happens', 'The feeding ground on the hour. They take the krill without touching you, and one stays a moment longer, looking. "She’s deciding about you."', 'The crate to Dave’s Haul. "They’ll be up by midnight, hungry and cross, and we’ll have forty of them by morning."'],
  ['What you get', 'Pryce’s pay.', 'Three times the pay; the Hunters’ goodwill.'],
  ['What it costs', 'Nothing.', 'Pryce knows, and cannot prove it.'],
  ['Remembered', '', 'Margaret: "I hear you’ve been carrying Pryce’s crates to Dave." (built). Pryce, at step 17: "You’ve been down at the Haul."'],
  ['Where it rejoins', 'Margaret has heard (15).', 'The same.']]);
beat(15, 'Margaret has heard', 'The hut', '"It’s a small sea." The squid want leaving alone, and two whole camps cannot get that into their heads. She is on the side of her pots.', { tag: 'BUILT' });
beat(16, 'The Squid Gun 2000', 'The ridge', 'Dave lends you his gun and two of his lads to clear the pack on the ridge. "I want it back!"', { tag: 'BUILT' });
beat(17, 'Counting in the dark', 'The feeding ground at night', 'Lamp off, count what comes: thirty-one, where there were sixty. "They know somebody is taking them."', { tag: 'BUILT' });
beat(18, 'The crab', 'A ledge at 900 m', 'A crab living in an old diving helmet wants a better shell, tries yours, and keeps the helmet. It likes the view.', { tag: 'BUILT' });
beat(19, 'Take Finn down', 'Station 7', 'Kade wants a marker at the lip of the trench switched back on, at 1,000 m, and he wants Finn to go down with you. "He’s never been below 500 m. I’d like to see how he does."', { tag: 'BUILT' });

interception('I3', 'The Drowned Order (first)');
P('_On the way down from Kade’s office to meet Finn on the landing._');
talk([['', 'Lanterns come up out of the dark round you, a ring of them, swinging on nothing. Their light falls on nothing at all.'],
  ['The Drowned Order', 'Stop. We have watched you, wakeling, since the first time the sea gave you back.'],
  ['The Drowned Order', 'Do not take the boy down. The deep wants him tonight, and it will take you both.'],
  ['You', '"Who are you?"'],
  ['The Drowned Order', 'We are the Drowned Order. We kept a ship once. Now we keep this sea.'],
  ['The Drowned Order', 'Come to our ship and ring its bell on the hour, and we will turn the deep away from him.'],
  ['You', '"*Follow the lanterns*" / "I’m taking Finn down."'],
  ['The Drowned Order', '(if you refuse) Then it is written. We will remember that we warned you.']]);
P('**The detour: the old wreck.**', { before: 120 });
talk([['', 'The lanterns lead you down the slope to the old wreck. On its deck hangs a ship’s bell, green with age. You ring it on the hour. Nothing happens. The lanterns go out, one by one.'],
  ['Victor Kade', '(on the radio) [name]? Never mind. Finn’s gone down on his own. He was keen to go.'],
  ['', 'Far down at the lip of the trench, a red dot on the radar, and then no red dot.'],
  ['The Drowned Order', 'You see. The deep did not have you. We turned it away.'],
  ['You', '"Finn’s dead."'],
  ['The Drowned Order', 'The boy was written. You were not. Be grateful to us.'],
  ['The Drowned Order', 'Take this, from our ship. A sailor should keep his head.']]);
roads([
  ['What happens', 'The dive with Finn: "Is it always this dark?", the marker coming up red and the sound under it, the climb back, and on the landing: "Would you stay for a bit?" Then Kade sends him down alone, and he dies.', 'The bell on the wreck, and nothing. Kade sends Finn down alone at once, and he dies. The Order takes the credit for keeping you alive.'],
  ['What you get', 'Your last hour with Finn.', 'The Drowned Order’s armet (the exotic helmet the shop sells for pearls); 100 pearls; and a truth: "The thing below was here before the sea was."'],
  ['What it costs', 'Nothing more than the main road already costs.', 'You were never with him. No dive together, no "stay for a bit".'],
  ['Remembered', '', 'June, at step 20: "Were you with him?" / "No." / "No. Nobody was." The Order’s lanterns now and then at the edge of your lamp in deep water, and they are marked on the chart.'],
  ['Where it rejoins', 'Tell June (20).', 'The same.']]);
beat(20, 'Tell June', 'The island', 'She opens the blue door before you knock. "How deep?" "1,000 m." "He’d never been below 500. I told him what that man was for!" (If you took I3, the two lines above are added.)', { tag: 'BUILT' });

H2('Act 5. The Academy falls');
beat(21, 'One more crate', 'The Academy', 'Pryce has not slept. The squid have come right up against the glass and are just sitting there. Would you take the feed down today?', { tag: 'BUILT' });

interception('I4', 'Ansel of the Academy');
P('_On the way out of the Academy with the crate. You said you were not sure about the Academy as an interceptor; this one is written so it can be dropped without touching anything else._');
talk([['', 'A young man from the Academy catches up with you at the edge of the glass. He has a bag of notebooks over his shoulder.'],
  ['Ansel (Academy)', 'Don’t go to the feeding ground. Nothing’s coming to it today, and you know it.'],
  ['Ansel (Academy)', 'Pryce won’t leave. Help me get the logbooks out to the sub tonight, all forty years of them.'], ['Ansel (Academy)', 'Before something happens to them.'],
  ['You', '"*Help him*" / "Pryce asked me first."'],
  ['Ansel (Academy)', '(if you refuse) Then I’ll do it on my own. Somebody has to.']]);
P('**The detour: the Academy at night.** You carry the logbooks out with Ansel, armful after armful, to the Academy’s little sub. On the last trip the glass goes, all of it at once. You pull Ansel out through the broken dome while the squid go past you on every side, not at you, past you.', { before: 120 });
talk([['Ansel (Academy)', 'They weren’t coming for us. Did you see? They went straight through.'],
  ['Ansel (Academy)', 'It’s in the books. Forty years of counts, and every year they sit further from the trench.'], ['Ansel (Academy)', 'They’re not attacking anybody. They’re getting away from something.']]);
roads([
  ['What happens', 'The feeding ground: you wait past the hour and nothing comes. Back at the Academy the domes are broken and empty, and on the one door still on its hinges, Dave’s note: "Come to the Haul, and don’t bring anybody. D."', 'The night at the Academy with Ansel, the glass breaking with you inside it, and Ansel pulled out.'],
  ['What you get', 'The Academy’s pay for the crate.', 'The Academy’s last logbook (the truth: the squid are fleeing something below, not attacking); Pryce’s camera (unique); a share of Dave’s salvage money.'],
  ['What it costs', 'Nothing.', 'No pay for the crate. No note on the door: you were there.'],
  ['Remembered', '', 'Dave, at step 22: "I pulled eleven of them out. You pulled one. Still, well done." Pryce: "You were there. You saw them."'],
  ['Where it rejoins', 'Dave’s Haul: "We’re Hunters now" (22).', 'The same.']]);
beat(22, 'We’re Hunters now', 'Dave’s Haul, 1,200 m', 'The Haul is full of wet people in lab coats. Dave pulled them out. Pryce fed the big one by hand. "We’re Hunters now."', { tag: 'BUILT' });
beat(23, 'Hold the Haul', 'Dave’s Haul', 'The squid come for the Haul in waves. Dave hands you the gun again. "Is anybody dead? Pryce, are you dead?"', { tag: 'BUILT' });

H2('Act 6. The way down (the tunnel chain, as you designed it)');
beat(24, 'The guards', 'West of the Station', 'Dave sends you to look at the mouth of the trench. Kade’s guards hold the water: "Nobody goes past us. We’re investigating an incident." Ask Margaret for another way down.', { tag: 'BUILT' });

interception('I5', 'The Drowned Order (second)');
P('_On the way back up to Margaret._');
talk([['', 'The lanterns again, a ring of them at the edge of your lamp.'],
  ['The Drowned Order', 'The old woman will make you pay for what we will give you for nothing.'],
  ['The Drowned Order', 'There is a door below the hunter’s house. We have kept it for a thousand years. We will take you to it.'],
  ['You', '"Show me." / "I’ll ask Margaret."'],
  ['The Drowned Order', '(if you refuse) Pay her, then. The dead do not need money.']]);
P('**The detour: the door.** The lanterns lead you down the east wall below Dave’s Haul to the doorway, its skin of blue light, the signs moving in it.', { before: 120 });
talk([['The Drowned Order', 'Open. The Order commands it.'],
  ['', 'Nothing happens. You push into the light. It stretches, holds, and throws you back.'],
  ['The Drowned Order', 'It will open when we choose. Leave us a light to keep, for the keeping of the door.'],
  ['', 'The lanterns take every glow stick you are carrying, and go.']]);
roads([
  ['What happens', 'Margaret sells the old way: $300,000, or three carved stones from the old reef wall. Then she tells you where the doorway is.', 'The Order shows you the doorway for nothing, tries to open it, fails, and takes your light for their trouble.'],
  ['What you get', 'The doorway’s place, and Margaret’s goodwill (and if you paid, "that’s more money than anybody’s ever given me").', 'The doorway for nothing: you keep the $300,000, or skip the stones.'],
  ['What it costs', '$300,000, or the stones.', 'Every glow stick you carry. Margaret’s coldness.'],
  ['Remembered', '', 'Margaret: "You went to the dead for directions. They’d tell you anything; it costs them nothing." When Dave’s push tears the door (step 30), the lanterns: "We have opened the way for you."'],
  ['Where it rejoins', 'The doorway (25).', 'The same.']]);
beat(25, 'The doorway', 'Below Dave’s Haul, about 1,250 m', 'A skin of blue light across a carved door. It throws you back. You photograph the signs.', { tag: 'BUILT' });
beat(26, 'Pryce reads it', 'Dave’s Haul', '"The way is shut without its guardian’s leave." Dave: "Ask Margaret."', { tag: 'BUILT' });
beat(27, 'It won’t work', 'The hut', 'Margaret: then it won’t work. If anybody knows about guardians, it’s Victor Kade.', { tag: 'BUILT' });
beat(28, 'Kade refuses', 'Station 7', '"I’ve no idea, and I’ve no interest." One of his crew mutters about the old man who listens. "If that old man starts talking to anybody, I’ll take care of him."', { tag: 'BUILT' });
beat(29, 'The old Listener', 'The island', 'He cannot tell you; Kade would know. Push him, or leave him be. Dave noses up the beach in his sub: "There’s no guardian. No permission needed. You just push harder."', { tag: 'BUILT' });
beat(30, 'Through', 'The doorway, the tunnel, Sunken Sand', 'Three pushes and the door tears. The tomb passage under the seamount, the hall, the temple’s face, 1,560 m.', { tag: 'BUILT' });

H2('Act 7. The trench and the word');
beat(31, 'The big one', 'The mouth of the trench, 1,500 m', 'The pack holds the mouth with the big one among them. Break it. Dave lets you keep the gun: "Call it a token."', { tag: 'BUILT' });
beat(32, 'How deep', 'The hut', '"I hear there’s no Academy any more." The trench goes down about 3,000 m: go to the bottom, then come back.', { tag: 'BUILT' });
beat(33, 'The bottom', 'The trench, 3,000 m', 'The deepest dive so far. For the last 500 m the sound is there.', { tag: 'CHANGED' });
P('**Added:** near the floor the big squid from the feeding ground passes once at the edge of your lamp, turns her eye on you, and goes on into the dark. She does not attack. Nothing is said. (If you took I4, you know now what she is getting away from.)');
beat(34, 'The word', 'The hut', 'Four like you, and none below 2,000 m. The cave in the far wall, the thing that keeps things off the dead, the hearstone. She will not say the word out loud: the brown cloth, "HATCHETFIH". Behind her hut, a small sub slips away.', { tag: 'BUILT' });

interception('I6', 'Ellis (built)');
P('Built already (the "ambush" scene): on the way west Ellis and the Station’s crew stop you. Kade will pay $10,000,000 for the word on the cloth. It keeps its two roads and the endings that follow from them; it only gains the rules (the second mark, the closing, the memory).');
roads([
  ['What happens', 'You refuse. "He said to let you go." Margaret reads her cloth again and finds her mistake: "HATCHETFISH".', 'You sell "Hatchetfih" for $10,000,000. Kade’s crew say it at the cave for an hour and nothing happens. Kade sends you back to Margaret for the real word.'],
  ['What you get', 'Your word kept, and Margaret’s trust.', '$10,000,000.'],
  ['What it costs', 'Nothing yet: he only let you go to follow you.', 'Kade owns you. With Margaret, a lie or a plain question gets the real word; "Kade sent me." gets her taken.'],
  ['Where it rejoins', 'The cave, the buoy, the fleet, the cage.', 'The same; or, if Margaret was taken, her cage and then yours.']]);
beat(35, 'The Old One', 'The cave in the far wall, 3,000 m', 'A huge creature hidden in the dark, its face and its light. In signs: "It is not here. They all look down. Look up: the old buoy in the west water, where nobody ties a boat."', { tag: 'BUILT' });
beat(36, 'The buoy, the fleet, the cage', 'The surface, then 666 m', '"It hums." Kade’s six boats and twelve divers close in from both sides. You wake in the cage under his flood. "I have waited twelve years to be what you are." Parker: "Nothing personal." The flood’s light brings the thing.', { tag: 'BUILT' });

H2('The ending: the radio');
beat(37, 'The radio', 'The Listeners’ tents', 'The old Listener’s radio has gone quiet and then started up with a new sound. "Somebody’s been through. It’s stood open." June has come every night since Finn. Then Finn’s voice: "It isn’t dark. I woke up." He was one of you, and never knew; and the man who has looked for one for twelve years has just found him. June asks you to go after him.', { tag: 'CHANGED' });
P('**Added, three small things:**');
B('The old Listener ties the sound together: "That’s the same sound. Down there, in her, and the thing that comes for you. It always was the same one."');
B('If Margaret is alive, she is at the tent’s door, the first time you have seen her on dry land, with her slate under her arm. It is wiped clean. "I rubbed your slate out. Don’t read anything into it." If she was taken, her hut is dark and the slate on its leg still reads $100,000,000.');
B('If you ever took the Drowned Order’s road (I3 or I5), as the card comes down a lantern is swinging at the tide line: "We opened the way. Remember who opened it."');
beat(38, 'Part 2', 'The radio', 'The card: Origins, Part 1 ends here. The Hunt for Kade arrives in a future update.', { tag: 'BUILT' });
beat(39, 'After', 'The ledge at 900 m', 'The crab pushes its helmet across the sand to you and rides along on your tank.', { tag: 'BUILT' });

BREAK();
// ----------------------------------------------------------------- PART C
H1('Part C. What the game would need');
B('**Two goals at once.** Today the game holds one story goal (g.storyGoal). An interception needs two: two compass marks on the chart with the giver’s name above, two lozenges on the radar, and the Log showing both joined by "or". Starting either closes the other and clears its mark.');
B('**Four new interception scenes** (I1, I3, I4, I5) in story.js with their replies, and the remembered choices on profile.story. I2 and I6 only take the new rules.');
B('**The Drowned Order’s look:** a ring of lanterns that swing on nothing and light nothing (living light rules: pinpricks, never blobs), and their talk plate with no portrait. Their ship is the old wreck on the slope, which already has the tooth and the observation bell from the mysteries; the ship’s bell on its deck rung on the hour (a timed press at the bell).');
B('**One set piece:** I4’s night at the Academy, the glass breaking while you are inside, and pulling Ansel out (the biggest piece of work here, and the one to drop first if you want I4 out).');
B('**New lines** in built steps: Margaret’s lanterns (3b), June’s "Were you with him?", Finn’s "You never came back", Kade’s "radio people", Margaret’s "went to the dead for directions", the old Listener’s two lines, the slate rubbed out, the lantern at the tide line.');
B('**Two small touches:** the big squid passing at 3,000 m; the lights on the slope at the outer buoy.');
B('**Rewards:** the rare Echo scroll, the Drowned Order’s armet (exists), Pryce’s camera (a unique camera, exists in the shop’s list or made from one), pearls and cash as in the tables.');
B('All lines fitted to the talk plate (tools/tests/talkfit.cjs) and played through by the story test.');

H1('Part D. Questions');
B('**I4, the Academy:** keep it, or drop it? It costs the most to build (a set piece), and it gives the story its clearest truth about the squid.');
B('**I3 is the hardest choice in the story:** taking it means you are never with Finn. I think that is right for this story, people who use you, fate written, but say if it is too cruel.');
B('**The Drowned Order’s home is the old wreck on the slope**, which already holds the tooth and the bell. Agreed?');
B('**Nell** is a new Listener with a name, so the plate has a name tab. A portrait from you, or the empty plate as the Drowned Order have?');
B('**No timers:** I have not put a clock on the second mark; it waits until you choose. Agreed?');

const doc = new Document({
  creator: 'Claude', title: 'Origins, the storyline revised',
  styles: { default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 34, bold: true, color: INK }, paragraph: { spacing: { before: 240, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 27, bold: true, color: '4A4234' }, paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 24, bold: true }, paragraph: { spacing: { before: 160, after: 80 }, keepNext: true, outlineLevel: 2 } }] },
  numbering: { config: [{ reference: 'dots', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 260 } } } }, { level: 1, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 260 } } } }] }] },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Origins, revised   ·   ', font: FONT, size: 16, color: MUTE }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: MUTE })] })] }) },
    children: out }],
});
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(process.argv[2], b); console.log('written', b.length); });
