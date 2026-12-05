// Builds docs/QA_AND_DIALOGUE.docx: every open question for the owner, then the whole dialogue draft. Usage: node tools/qa_doc.cjs docs/DIALOGUE_DRAFT.md docs/QA_AND_DIALOGUE.docx
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, LevelFormat, PageBreak, BorderStyle } = require('docx');

const FONT = 'Georgia';
const BONE = '2B2A27', SOFT = '6B665C', RED = '8A2A22';
const P = (runs, o = {}) => new Paragraph({ children: Array.isArray(runs) ? runs : [runs], spacing: { after: 100 }, ...o });
const T = (text, o = {}) => new TextRun({ text, font: FONT, size: 21, color: BONE, ...o });
const B = (t) => T(t, { bold: true });
const I = (t) => T(t, { italics: true, color: SOFT });
const H1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: t })] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: t })] });
const H3 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun({ text: t })] });
const bullet = (runs) => new Paragraph({ numbering: { reference: 'dots', level: 0 }, children: Array.isArray(runs) ? runs : [runs], spacing: { after: 60 } });
// a rich string: **bold**, *italic*
const rich = (s) => { const out = []; const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g; let i = 0, m;
  while ((m = re.exec(s))) { if (m.index > i) out.push(T(s.slice(i, m.index))); const x = m[0]; out.push(x.startsWith('**') ? B(x.slice(2, -2)) : I(x.slice(1, -1))); i = m.index + x.length; }
  if (i < s.length) out.push(T(s.slice(i))); return out; };
const answer = () => new Paragraph({ children: [T('Your answer: ', { bold: true, color: RED })], spacing: { before: 60, after: 220 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'BFB8A6', space: 6 } } });

let qn = 0;
// a question: title, the body (paragraph strings or bullet arrays), and the ask
const Q = (title, body, ask) => { qn++; const k = [H3(`Q${qn}. ${title}`)];
  for (const b of body) k.push(Array.isArray(b) ? bullet(rich(b[0])) : P(rich(b)));
  if (ask) k.push(P([B('Question: '), ...rich(ask)])); k.push(answer()); return k; };

const doc = [];
doc.push(new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun({ text: 'Hatchetfish: questions, and the dialogue draft' })] }));
doc.push(P(I('Version 9.11.0. Part 1 is every question and comment I have for you, numbered so you can answer by number (in this document or in a message: "Q3 yes, Q7 the second"). Part 2 is the whole dialogue of Origins as it plays in the game now, for your own rewrite.')));

// ---------------- PART 1
doc.push(H1('Part 1. Questions and comments'));
doc.push(P(rich('Each question gives what I found, why it matters, my recommendation and the other ways it could go. Where I say **I would fix this now**, it is a clear fix I will make on your yes.')));

doc.push(H2('A. Item names'));
doc.push(...Q('The new names as a whole', [
  'In 9.11.0 every doubtful name got a new one (the PDF item_names_new.pdf shows each beside its picture). Rare chest items take a plain working word of the sea (Kelp, Brine, Reef, Surge, Tide), Unique ones a darker word of the deep (Wreck, Murk, Gloam, Silt, Seep, Basalt, Shale, Rime, Vent, Cinder, Blackwater, Deepline, Benthic, Pelagic, Sunless). The kind word stays (net, fins, tank, bag, camera).',
  'What I am least sure of: **Pelagic** and **Benthic** are science words (open water, sea floor). They are right for the deep, but they read like a textbook beside Gloam and Murk. Alternatives: Drift and Ooze, or Hollow and Pale.',
], 'Keep Pelagic and Benthic, or swap them (for which words)? Strike any other word you dislike.'));
doc.push(...Q('Bikini Atoll survey fins', [
  'An exotic named for the real 1946 survey at Bikini Atoll (the bomb tests). It is true history, but on a phone the word "Bikini" on a pair of fins reads as a joke.',
  'My recommendation: **Atoll survey fins** (the description keeps Bikini Atoll and 1946).',
], 'Rename to "Atoll survey fins", keep it, or something else?'));
doc.push(...Q('The rest of the exotics', [
  'They keep their real expeditions (Galathea, Valdivia, Hirondelle, Discovery, Albatross, Conshelf, Tektite, Hydrolab, Deep Quest, Argonaut, Kalymnos and the others), each with its true story in the description. Four whose ship means nothing to a player were renamed for the place they are known for: Mariana (was Vitiaz), Sargasso (was Dana), East Indies (was Siboga), Sounding (was Meteor).',
  'You asked for names that grow "more unique and powerful" with rarity. Real expeditions are unique, but they are history, not power. The alternative is to give exotics names of their own world (the Listeners, the drowned order, the Old One\'s hoard) and keep the real history only in the descriptions. That is a bigger change, about 75 names.',
], 'Are you happy with the real expeditions for exotics, or do you want exotics renamed into the game\'s own world?'));
doc.push(...Q('Skill and scroll names', [
  'I have not looked at the skill names (Sprint, Riptide, Maelstrom Heart, Lighthouse, Pharos Heart, Siphon, Kraken, Bloodmoon and the rest). They were chosen with you earlier and mostly read well.',
], 'Do you want the same kind of pass on skill names, or leave them?'));
doc.push(...Q('Helmets and legendaries', [
  'I left them as they are: Glass bubble helmet, Copper dress helmet, Armet of the drowned order, Seraph helm, Abyssal skull, Lamp helm; the legendaries (Gulper\'s Throat, Jonah\'s Seine, Forgotten Armour...). One thing I noticed: the backlog says the crab\'s helmet was to be a **legendary** reward, but in the game it is **exotic** (150 health).',
], 'Should the crab\'s house be legendary, or stay exotic?'));

doc.push(H2('B. The dialogue'));
doc.push(P(rich('This is the 9.7.0 rewrite, every line made into real speech, and it is exactly what plays in the game now (it is written out from the game\'s story file). I read all of it again. These are the problems I found, worst first.')));
doc.push(...Q('The diver is always "he", but the diver can be a woman', [
  'The creator lets the player make a man or a woman, but the other characters call the diver "he" and "him": "He\'s down!", "Leave him, they\'ve gone", "Where is he? Where\'s the new one?", "Under. They had him.", "He\'ll turn up. His sort always does.", "He went down with her. Should we go after him?", "He\'ll be knocking on my door by morning", "Somebody show him which end of the hook to hold!", "It\'s the squid\'s feed, he says!"',
  'A woman diver hears herself called he. **I would fix this now**: the lines take the diver\'s own word from the creator (he or she, him or her), as they already take the diver\'s name.',
], 'Fix it that way?'));
doc.push(...Q('Margaret refers to a line she never said', [
  'At the radio, on the paths where Margaret is not taken, she says: "I told you not to let him go alone. And you\'ve let him go alone." But she only says "don\'t let him go alone" in the cage, which happens only on the other path. On these paths the line refers to nothing. It is also unclear who "him" is (Finn or Kade).',
  'My recommendation: on these paths she says it for the first time: "Don\'t let him go through alone. Finn, I mean. Go on, then. I\'ll leave your depths up on the slate." Alternative: cut her two lines at the radio on these paths.',
], 'Which?'));
doc.push(...Q('She says the real word aloud in a hut she knows is bugged', [
  'Margaret learns that Kade\'s people have "had a line into that hut for three years" ("In my own hut."). Two lines later she says the real word aloud in the same hut: "Go on. Hatchetfish." Kade\'s people should hear it. (The story still works, because the stone is not in the cave anyway, but a player who thinks about it will ask why Kade did not just use the word.)',
  'My recommendation: she does not say it. She writes it on her slate, shows it, and wipes it off. The game already writes in a pencil hand (Dave\'s note), so it can be shown written. Alternative: she leans in and the line is shown as a whisper in small type.',
], 'Slate, whisper, or leave it?'));
doc.push(...Q('"It\'s a spelling mistake, more or less"', [
  'Margaret says this about a word she had only ever said aloud. A spoken slip is not a spelling mistake. Suggested: "I\'d never said it out loud before. It came out wrong."',
], 'Change it?'));
doc.push(...Q('The $100,000,000 joke', [
  'After the haggling ($1,000, interest, $750, $600, $500), Margaret asks for $100,000,000 for "storage" and then lets it go. It is the one joke-sized number in the story, and it is the first thing a new player meets after paying her. It tells the player she is funny. Everywhere else she is dry and hard.',
  'Options: keep it (it is a good dry joke, and it is why her slate shows a debt forever); make it smaller and real ($1,000 for the chain, which she then waives); or cut the scene down to "That\'s that, then."',
], 'Keep, smaller, or cut?'));
doc.push(...Q('Days of the week in a game without days', [
  'Lines lean on a calendar: "eleven days", "Thursday" (four times), "since April", "in the spring", "by Thursday if you\'re lying". The game has no days or dates. The Thursday running joke works as a joke, but "Thursday was two days ago" makes a player look for a calendar.',
], 'Keep the calendar talk as flavour, or take out the exact days?'));
doc.push(...Q('Animals and a radio called "she"', [
  'The rule says nothing is "she" or "her". In the dialogue, people call the great squid "she" ("Did the big one look at you? She does that.", "She\'s gone. The big one\'s gone!") and the Listener calls the radio "she" ("she started up like this"). In a person\'s mouth this is natural speech, as sailors do, and I think it is right. But it breaks the rule as written.',
], 'Allow "she" in characters\' speech (the rule is only for the game\'s own labels), or change those lines?'));
doc.push(...Q('Margaret in the cage: "that window\'s got lower"', [
  '"Victor Kade. Either you\'ve got taller or that window\'s got lower." In the cage, under water, there is no window in sight, so the joke does not land.',
  'Suggested: "Victor Kade. You\'ve come down in the world." (He has: to 666 m.)',
], 'Change it?'));
doc.push(...Q('Two "six years"', [
  'Ossie "hasn\'t been in the water in six years", and June "hasn\'t been below 10 m in six years". It reads as if they stopped at the same time, which might be a link you meant (the same thing scared them both) or a coincidence.',
], 'Is it a link (then I will make one line hint at it), or should one of them change?'));
doc.push(...Q('Repeated plates on the second path', [
  'When the player followed Ossie down, Margaret\'s whole talk repeats word for word after a different answer: he says "We were attacked. He died." and she answers "Ossie doesn\'t go in the water." as if he had said Ossie went in. Suggested: on that path she answers "Attacked? Ossie doesn\'t go in the water." Small, but it is the first branch players notice.',
], 'Change it?'));
doc.push(...Q('Your own rewrite', [
  'The plan says you will rewrite the dialogue yourself from this draft. Part 2 below is in story order, with each step\'s title, who says what, and the player\'s replies.',
], 'Are you still rewriting it yourself, or should I treat this draft as final once the fixes above are agreed?'));

doc.push(H2('C. Decisions the plan is waiting on'));
doc.push(...Q('Talk replies: colour', ['Replies hang under the talk plate. Now: grey, with red only for a reply that cannot be taken back. The other choice was all red.'], 'Keep grey with the one red (my recommendation: red keeps its meaning, danger), or all red?'));
doc.push(...Q('The joystick', ['Now: a dark see-through disc waiting under the portrait. Proposed: invisible until the thumb lands (most action games do this), so the world is clearer.'], 'Invisible until touched, or as now?'));
doc.push(...Q('Empty slots in the bag', ['An empty slot is either a bare socket (as now), or an engraved ghost of what goes there (a faint outline of a fin, a tank). The ghost is clearer for a new player; the socket is quieter.'], 'Socket or engraved ghost?'));
doc.push(...Q('Where bought things go, and what throwing away looks like', ['Proposed: a bought thing goes to the bag, or to the locker if the bag is full. A thrown-away thing is either simply gone, or seen sinking past him in the water.'], 'Agree on bag then locker? Gone, or seen sinking?'));
doc.push(...Q('The runes for exotic and legendary items', ['The plan repaints every exotic and legendary item by hand with runes cut into them (about 140 items). It needs one alphabet for the whole game: you draw a set, or I propose 6 to 10 marks (suggested as the Listeners\' marks) for you to choose from.'], 'Will you draw them, or should I propose a sheet?'));
doc.push(...Q('Mythical look', ['Mythical (scrolls, Hearts, pets) is "starlight" in colour, but its effect (beyond legendary\'s sky-blue slivers) was left for later.'], 'Any picture or reference for what a mythical thing should look like?'));
doc.push(...Q('The shipyard\'s seller', ['The three shops have a keeper\'s portrait (Margaret, Finn, Dave). The shipyard barge has nobody. The record left "the yard\'s seller" open.'], 'Should the yard have a person (somebody new, or Ossie before he dies, which would make his death cost something), or stay without one?'));
doc.push(...Q('Subs\' rarities', ['The record mentions subs having rarities in the yard (the unfound greyed with "?"). Now subs are a plain ladder of five.'], 'Do you want rarity colours on subs, or keep the plain ladder?'));
doc.push(...Q('A confirm for the Old One\'s legendary', ['A legendary on the Old One\'s stone costs 10 old coins and is bought with the interact button. There is no "are you sure?". The shop asks first for exotic and above.'], 'Add the same question for the Old One\'s exotics and legendaries?'));
doc.push(...Q('The surface\'s daylight', ['Left open in the record: whether the surface by day should be brighter, greyer or as now.'], 'As now, or do you have a reference?'));
doc.push(...Q('Parchment for notes', ['Quest notes and found notes on water-damaged parchment: you said you would design it (prompts were given).'], 'Still yours to make, or should I build it from a photograph you send?'));
doc.push(...Q('Damage and health', ['Since 7.35.0 every suit has its own health, which made a mid-game diver two to three times harder to kill. Damage was never re-tuned, and the rule is to ask you first.'], 'Re-tune damage so danger scales with health again, or leave it (earned power is fine)?'));
doc.push(...Q('Pearls for a level above 10', ['An ordinary level above 10 gives 10 pearls. It was my suggestion and was never confirmed.'], 'Confirm 10, or another number?'));

doc.push(H2('D. Agreed for later: which first?'));
doc.push(P(rich('These are agreed in principle and waiting for your go. Number them in the order you want, or strike any.')));
for (const s of ['**Bounties**: one named animal in one area, taken from the quest page, marked on the chart; caught and sold for experience and pearls (your first thought: 100 pearls, one a day).',
  '**Side content**: the drowned order\'s jobs (ghosts in a sunken ship who take the credit), and listening with the Listeners up to five times a day for a small reward.',
  '**The hearstone\'s own slot** at the top of the bag (never sold, rarity "???").',
  '**Rooms inside the Station and the Academy.**',
  '**Chart marks given by people**, and the map opening with the story.',
  '**The Station crew\'s banded helmets** from your photograph of a commercial diver.',
  '**Whether Dave sells the Squid Gun.**',
  '**Part 2, "The Hunt for Kade"**, in the Second World.']) doc.push(bullet(rich(s)));
doc.push(answer());

doc.push(H2('E. Mysteries in the world'));
doc.push(P(rich('The plan says I propose 15 to 20 small mysteries for you to strike and add to: placed once, never explained, each a reward for whoever looks. Strike the ones you don\'t want.')));
for (const s of ['A second docking collar on Station 7, painted over and never opened.',
  'Eleven tally marks scratched in the rock at 1,400 m, the depth where June stopped (she died eleven times).',
  'After Ossie dies, his boots hang in the Old One\'s hoard with the other things off the dead.',
  'A slate on the sand under the Margaret with depths chalked in a hand that is not Margaret\'s (one of the four before him).',
  'One helmet on Kade\'s shelf with no name on it.',
  'A rope from the old buoy that goes straight down past where the radar can follow.',
  'A diving bell at 3,000 m with its hatch dogged shut from the outside.',
  'An older, rusted cage hanging beside Kade\'s cage at 666 m.',
  'A line of lamps set on the trench floor, evenly spaced, all dark but one.',
  'In Margaret\'s log, one page torn out, from thirty years ago (when she found the cave).',
  'Chalk arrows on rocks all over the reef, very old, all pointing west.',
  'A wreck of a sub exactly like his first one, with his own name on the hull.',
  'Boot prints in the abyssal ooze at 4,500 m, leading away. Nobody there.',
  'An Academy specimen jar, lying in the rubble, with something in it still moving.',
  'Old coins stamped with a hatchetfish.',
  'After the story, the radio says the diver\'s own name once, at a random time, and nothing else.',
  'The crab\'s old helmet: its maker\'s plate scratched off on purpose.',
  'Lights deep in the far wall that blink in the rhythm of the radio\'s static.']) doc.push(bullet(rich(s)));
doc.push(answer());

doc.push(H2('F. Comments and smaller things'));
doc.push(...Q('The main branch is far behind', ['main is still at an old docs commit. Every version since is only on claude/fish-mobile. The rule is to fast-forward main only when you say a version is good.'], 'Is 9.11.0 good enough to become main, or wait?'));
doc.push(...Q('Test tools lost with the container', ['This session moved to a new cloud container, and the scratchpad\'s test benches went with the old one (the line-fit check for the talk plate, the full story play-through, the old-against-new compare). The repository\'s own phone test survived, and I added the hut step to it. CLAUDE.md still points to the lost benches.', '**I would fix this now**: rebuild the two that matter (the story play-through and the talk-plate fit check) inside tools/tests in the repository, so they can never be lost again.'], 'Go?'));
doc.push(...Q('Release', ['Before the App Store: the test shop off, real purchases connected, new redeem codes (docs/RELEASE.md).'], 'Any date or version in mind, so I can plan back from it?'));
doc.push(...Q('What next', ['The plan\'s next step is the kit on every other screen (bag and locker, the item card, quest log, settings, pause, daily gift, chest reveal, confirm questions, death, revive and Rebirth, the creator, the Sell door, the pearl store, loading, title, and the shipyard\'s sub page), then the HUD\'s small parts, then the Old One\'s stone table and the sub\'s two rooms, then the runes and the item repaint.'], 'Go on with the kit on every screen, or reorder?'));

// ---------------- PART 2
doc.push(new Paragraph({ children: [new PageBreak()] }));
doc.push(H1('Part 2. The dialogue draft'));
doc.push(P(I('Every line of Origins in story order, as it plays now (with the hut line fixed in 9.11.0). [name] is the diver\'s own name. "When he takes it" is said when a step is given, "when he brings it back" when it is done; where the story branches, each version is shown. Lines marked (threat) are said on the blood-red plate; (second face) uses the speaker\'s second portrait.')));
const md = fs.readFileSync(process.argv[2], 'utf8').split('\n');
let started = false;
for (const raw of md) {
  const l = raw.trimEnd(); if (!l) continue;
  if (l.startsWith('## ') && !started) started = true;
  if (!started) continue;
  if (l.startsWith('# ')) { doc.push(H1(l.slice(2))); continue; }
  if (l.startsWith('## ')) { doc.push(H2(l.slice(3).replace(/\s*\((o_[a-z0-9]+)\)$/, ''))); continue; }
  if (/^\*[^*].*\*$/.test(l)) { doc.push(P(I(l.slice(1, -1)), { spacing: { before: 120, after: 80 } })); continue; }
  if (l.startsWith('> ')) { doc.push(P(rich(l.slice(2)), { indent: { left: 567 } })); continue; }
  let m = /^- \*\*You\*\* \(([^)]+)\): (.*)$/.exec(l);
  if (m) { doc.push(P([T('You ', { bold: true, color: RED }), I(`(${m[1]}): `), ...rich(m[2]).map((r) => r)], { indent: { left: 567 } })); continue; }
  m = /^- \*\*([^*]+)\*\*: (.*)$/.exec(l);
  if (m) { doc.push(bullet([B(m[1] + ': '), ...rich(m[2])])); continue; }
  m = /^\*\*([^*]+)\*\*( \*\([^)]*\)\*)?: (.*)$/.exec(l);
  if (m) { doc.push(P([B(m[1]), ...(m[2] ? [I(' ' + m[2].trim().slice(1, -1))] : []), T(': ' + m[3])])); continue; }
  doc.push(P(rich(l)));
}

const out = new Document({
  creator: 'Claude', title: 'Hatchetfish: questions and the dialogue draft',
  styles: {
    default: { document: { run: { font: FONT, size: 21, color: BONE } } },
    paragraphStyles: [
      { id: 'Title', name: 'Title', basedOn: 'Normal', run: { font: FONT, size: 40, bold: true, color: '1E2430' }, paragraph: { spacing: { before: 0, after: 160 }, keepNext: true } },
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 32, bold: true, color: '1E2430' }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 26, bold: true, color: '2E3A4A' }, paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 22, bold: true, color: '3A3A36' }, paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, outlineLevel: 2 } },
    ],
  },
  numbering: { config: [{ reference: 'dots', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 567, hanging: 283 } } } }] }] },
  sections: [{ properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children: doc }],
});
Packer.toBuffer(out).then((buf) => { fs.writeFileSync(process.argv[3], buf); console.log('questions', qn); });
