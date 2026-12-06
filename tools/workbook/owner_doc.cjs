// (6 December 2026) docs/FOR_OWNER.docx: everything for the owner in one Word file to answer in: where things stand,
// the questions (numbered, an answer line under each), my comments, the eight pictures (space to paste them), and a
// story outline draft with everything decided so far. Usage: node tools/workbook/owner_doc.cjs docs/FOR_OWNER.docx
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, LevelFormat, BorderStyle, PageBreak } = require('docx');
const FONT = 'Georgia', INK = '2B2A27', SOFT = '6B665C', RED = '8A2A22', NEW = '2E5A8A';
const T = (text, o = {}) => new TextRun({ text, font: FONT, size: 21, color: INK, ...o });
const rich = (s) => { const out = []; const re = /(\*\*[^*]+\*\*|\*[^*]+\*|\[NEW\]|\[Q\d+\])/g; let i = 0, m;
  while ((m = re.exec(s))) { if (m.index > i) out.push(T(s.slice(i, m.index))); const x = m[0];
    if (x === '[NEW]') out.push(T('NEW ', { bold: true, color: NEW, size: 17 }));
    else if (/^\[Q\d+\]$/.test(x)) out.push(T(x.slice(1, -1), { bold: true, color: RED, size: 18 }));
    else out.push(x.startsWith('**') ? T(x.slice(2, -2), { bold: true }) : T(x.slice(1, -1), { italics: true, color: SOFT }));
    i = m.index + x.length; }
  if (i < s.length) out.push(T(s.slice(i))); return out; };
const P = (s, o = {}) => new Paragraph({ children: rich(s), spacing: { after: 100 }, ...o });
const H1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const H3 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(t)] });
const B = (s) => new Paragraph({ numbering: { reference: 'dots', level: 0 }, children: rich(s), spacing: { after: 60 } });
const answer = (label = 'Your answer: ') => new Paragraph({ children: [T(label, { bold: true, color: RED })], spacing: { before: 60, after: 240 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'BFB8A6', space: 6 } } });
const box = (s) => new Paragraph({ children: [T(s, { italics: true, color: SOFT })], spacing: { before: 80, after: 240 }, indent: { left: 200, right: 200 },
  border: { top: { style: BorderStyle.DASHED, size: 6, color: 'BFB8A6', space: 40 }, bottom: { style: BorderStyle.DASHED, size: 6, color: 'BFB8A6', space: 40 },
    left: { style: BorderStyle.DASHED, size: 6, color: 'BFB8A6', space: 8 }, right: { style: BorderStyle.DASHED, size: 6, color: 'BFB8A6', space: 8 } } });
const doc = [];
const add = (...a) => doc.push(...a);
let qn = 0; const Q = (title, body, lean) => { qn++; add(H3(`Q${qn}. ${title}`)); for (const b of body) add(P(b)); if (lean) add(P('**My lean:** ' + lean)); add(answer()); };

add(new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Hatchetfish: everything for you')] }));
add(P('*6 December 2026. Everything I have for you in one file: where things stand, every open question (numbered, a line under each for your answer), my comments, the eight pictures I need (with space to paste them), and a draft outline of the story with everything we have decided. Write straight into this file, then send it back.*'));

add(H1('1. Where things stand'));
add(H2('Done'));
for (const s of ['**9.10.0:** item names shortened where they had to be (no years, no website-era companies); every name fits the shop in two lines on the small phone.',
  '**9.10.1:** four shop tabs in every shop; the tutorial\'s line no longer covers the shop\'s name plate; the phone test walks to Margaret\'s Hut.',
  '**9.11.0:** first invented names (to be replaced by the new pattern); the engraved plates on items kept their years; Margaret\'s hut line fits the shop at its door.',
  '**Documents:** the Q&A file, the workbook, NEXT_VERSION.pdf, your answers, your VFO screenshots and every message word for word, the plan updated.']) add(B(s));
add(H2('Decided'));
for (const s of ['**Lore:** ancient Egypt, one language. Sunken temples, corridors, a pyramid in the dark: silted stone, never gold. The root is the old tale *The Shipwrecked Sailor* (the Island of the Ka, which sank). The sea is "the Great Green"; a wakeling is "one who repeats life". The Academy studies the hieroglyphs. Red mist where something fed, no gore.',
  '**Hieroglyphs on items:** things found in the deep carry them; things made by people now do not; every legendary does.',
  '**The Old One:** a giant of the game\'s own Anglerfish legend, its face and eyes out of the rock. Just a fish: it speaks only in hieroglyphs, which the diver somehow understands.',
  '**The talk plate tells the story:** speech, narration in the second person, the diver\'s thoughts, red rarely for danger; replies can be actions and thoughts; small yes / no (leave) choices.',
  '**Names:** a plain thing and one word of character, stranger as it gets rarer: Old Fins, Fine Drysuit, Hunter\'s Net, Western Twin Tank, Drowned Carapace, Sunken Lens, Mantle of Dawn. Good names kept (Black Lung, Iron Lung). Egyptian names rarely.',
  '**Skills cast:** the button shakes, the screen darkens softly, the family\'s hieroglyph pulses and breaks into the burst, then the skill works. The sign climbs from grey through bone and pale blue to sky blue and starlight.',
  '**Part 2 opens with a tunnel:** Kade\'s guards hold the water past the Station; Dave wants $300,000 or an errand; a door of blue light carved with hieroglyphs; Pryce reads it; a corridor of waking lights.',
  '**Small:** replies grey, red for danger; the joystick hidden until touched; subs have no rarity; the Old One\'s stone asks first; 10 pearls a level past 10; animals may be he or she; earned power stays, the deep grows more dangerous.']) add(B(s));
add(H2('The next version (9.12): needs nothing more from you'));
for (const s of ['He or she in every line about the diver, from the creator.', 'No dates, no oddly exact figures in the dialogue.', 'Margaret\'s "Attacked?"; the window joke gone.',
  'The Old One\'s stone asks "are you sure?" for exotic and up.', 'The joystick hidden until the thumb lands.',
  'A full locker: a "no room" card when buying; overflow slots for gear that arrives, the world paused until it is dealt with; nothing lost silently (see Q13).',
  'The test tools rebuilt inside the repository.']) add(B(s));
add(H2('After it, in order'));
for (const s of ['The talk plate\'s kinds of line: a mock-up first.', 'The lore sheet, final.', 'The dialogue, second pass (then yours).', 'The full name list, as a sheet with pictures for you to strike.',
  'The skill cast: a clip of one cast first, then every family.', 'The Old One redrawn.', 'Hieroglyphs carved on the found exotics and every legendary.', 'Temples, corridors, the pyramid, the red mist.',
  'The deep\'s dangers.', 'The panel style on every screen, and the HUD\'s small parts.', 'Mythical look and sky: mock-ups.', 'The yard\'s keeper.', 'Part 2: the blockade and the tunnel.']) add(B(s));

add(new Paragraph({ children: [new PageBreak()] }));
add(H1('2. Questions'));
add(P('*Each gives what it is about and my lean. Write under it.*'));
Q('The lost island\'s name', ['With Egypt, the Greek "Halia" goes. The old tale calls it the Island of the Ka (the ka is the life force that lives on after death, which fits a sea that gives the dead back).'], '**the Island of the Ka**, said by the old people only; everybody else says "the old island".');
Q('The second sea, and the serpent', ['Finn on the radio: "It isn\'t dark. I woke up and it wasn\'t dark." In Egyptian belief past the dark water lies the Field of Reeds, a bright land. Part 2\'s second sea could be that. And Apep, the great serpent of that dark water, swallows what passes: our thing (a 60 m eel-like gulper) could appear, unnamed, in the carvings.'], 'yes to both, never explained in words; whoever knows the myths sees it.');
Q('Margaret\'s $100,000,000', ['**A**: she does not know the diver; the debt is real but not the diver\'s (she staked her fortune on one of the four wakelings before, who never came back: "It\'s what I\'m owed. Not by you."). **B**: she knew the diver\'s parents, who owed her. **C**: B, but she only works it out halfway through.'], '**A**: it sets up the four before and the stone, and gives the diver no past the story then has to answer for.');
Q('The Rebirth thought', ['"What happened? I\'m still here." is written beside him in the water today. With thoughts now on the talk plate, it could move there.'], 'onto the plate, so all thoughts look the same.');
Q('The crab', ['It is the one animal that talks in plain words ("Occupied.", "Take the house. I\'ll ride."). Every other animal is silent; the Old One speaks only in hieroglyphs.'], 'silent: it shows what it wants (eyes pulled in, pokes the shell, leaves the helmet at your feet and rides your tank). Its story of the woman who threw the helmet moves to Finn.');
Q('The world during a skill\'s cast', ['A cast takes 1 to 2.4 seconds by tier. Skills are often used in an emergency (the thing, air gone, a bite).'], 'the world holds during the cast, as for a level-up: all weight, no risk. A second cast within a minute is half as long.');
Q('The family\'s hieroglyph on scrolls and buttons', ['Each skill family gets one or two signs (Breath the sail, Echo the ear, Mend the ankh, Calm the peace sign...).'], 'yes: the sign replaces today\'s emblem on the scroll picture and the skill button, so what you see in the cast is what you own.');
Q('The deep\'s dangers', ['Which of these: stinging curtains you see only with the lamp (800 m), ambushers on the floor showing only a lure (1,500 m), heat at the vents, temple wardens (fantasy, 2,000 m), cold that drains health without a rated suit (3,000 m), "the voices" in the trench (the radar fills with noise, the stick drifts).'], 'all but the wardens, which risk blurring the thing being the one horror you cannot fight.');
Q('The yard\'s keeper', ['The shipyard barge has nobody. Ossie dies early, but that is a reason to put him there: his empty frame afterwards reminds you every visit.'], 'Ossie, then his empty frame, then June (she gave up diving for a life on the surface; it brings her back after Finn).');
Q('Where the tunnel goes in the story', [''], 'the opening of part 2: after Kade goes through, his guards hold the water past the Station "until we know what\'s out there".');
Q('The man who wants $300,000', ['Dave already fits (greedy, gets others to do his work), and Margaret and he dislike each other.'], 'Dave. A new face would cost a portrait and a place.');
Q('The door\'s inscription', ['Pryce reads the hieroglyphs on the door of blue light.'], '"Only one who repeats life may pass": the door was always meant for a wakeling, which is why Kade\'s guards never got through. It is the second "only you" moment after the stone; I think it is earned.');
Q('The overflow', ['With a full locker, gear that arrives goes to overflow slots.'], 'the bag page stays open and the world paused until you deal with it. The alternative is VFO\'s: you can close it, but cannot swim or travel until it is empty.');
Q('Empty slots in the bag', ['You wrote "yes I agree" to: a bare socket (as now) or an engraved outline of what goes there.'], 'the engraved outline; please confirm that is what you meant.');
Q('The drowned order\'s ghosts', ['They intercept you during the main quest.'], 'their own plate: fainter, the words drifting in rather than arriving.');
Q('The small yes / no (leave) choices', [''], 'they look like any other reply; nothing marks them.');
Q('The Log when your choices change the quest', [''], 'only the next step; the branch is felt, not shown.');
Q('Old coins', ['The old coins could show a hatchetfish in a royal name-ring, the island\'s emblem.'], 'yes.');
Q('The main branch', ['main only moves when you call a version good, so it lags.'], 'push every version to main as well, so both links always match.');

add(new Paragraph({ children: [new PageBreak()] }));
add(H1('3. My comments'));
for (const s of ['**Clarity first.** From now on every line is written from what the player can see and already knows, then reread as somebody who knows nothing ("a huge creature hidden in the dark", never "something huge in the rock"). It goes into the voice rules as the first rule.',
  '**The story grows.** Narration, thoughts and action replies add roughly 20 to 30 % more lines. Each still fits two rows on the small phone.',
  '**The Old One is the hardest picture ahead.** A creature face that large, to the game\'s bar, is the kind of organic art I find hardest. I will build it from your Anglerfish, redrawn at its size (never just enlarged), with real anglerfish photographs for the anatomy, judged in the cave\'s own light on a phone, and show you only a version I would defend.',
  '**Egypt lives in the world, not the interface.** Panels and buttons stay the diver\'s steel. Temples, carvings and the signs carry Egypt; item names only rarely.',
  '**The names.** Two of mine I am unsure of: Wings for the best fins (clear on a picture, but on its own a player may not know the slot), and bags, which have no strong plain word that is not already taken (Chest is the loot chest). Tell me if you have words.',
  '**The tunnel chain is eight steps,** three of them "go and see somebody else". It works because each step does something different (a refusal, a talk, paying or diving, finding the door, the camera, a reading, the tunnel itself), but it is the most it should be.',
  '**Placed quest items, never luck.** The game\'s rule is that a step never waits on luck: quest fish and stones are placed and marked on the chart and radar, never rare spawns.',
  '**When Margaret is taken** (the "Kade sent me" ending), she cannot send you to Dave in part 2. June or the old Listener would send you instead; the outline marks it.',
  '**The ambush.** With the tunnel in part 2, the ambush can stay where it is in part 1 (Ellis on the way to the cave).',
  '**Tools.** The test tools that lived only in my scratch space were lost when this session moved to a new computer; the first job of 9.12 is to rebuild them inside the repository.']) add(B(s));
add(answer('Your comments: '));

add(H1('4. The eight pictures'));
add(P('*Paste each picture in its box (or say "skip").*'));
const PICS = [['Two or three skies you would call nostalgic', 'The surface\'s daylight and the sky mock-ups.'], ['Which parchment from your sheet: left (cooler, greener stains) or right (lighter)', 'Quest notes and found notes.'],
  ['A look for the temples\' statues, if you have one in mind', 'The stone itself I can find in photographs of real underwater ruins.'], ['The drowned order: one ghost, one ship', 'Their part of the main quest.'],
  ['A portrait, only if the yard or the $300,000 man is a new face', 'A keeper in the cast\'s style.'], ['Kit pieces your sheet lacks: a toggle, a slider, a check box, a scroll bar, a portrait frame', 'Settings, pause and the profile.'],
  ['VFO\'s settings and profile screens', 'References for the panel style on every screen.'], ['Concept pictures for temple wardens, if you want them', 'A creature I would otherwise invent from nothing.']];
PICS.forEach(([a, b], i) => { add(H3(`Picture ${i + 1}. ${a}`)); add(P('*' + b + '*')); add(box('Paste the picture here.')); });

add(new Paragraph({ children: [new PageBreak()] }));
add(H1('5. Story outline (a draft)'));
add(P('*The whole story as it stands, with what we decided woven in. **NEW** marks what is new; a red Q number marks a choice still waiting on your answer above. The existing scenes are unchanged in substance; their lines get the second pass.*'));
const ACTS = [
  ['Part 1, Origins. Act 1: the reef', [
    '[NEW] It opens on narration: *You come to in green water. Above you is a boat\'s hull. Below, a light moves in the kelp.*',
    'Margaret, in her pod in the kelp: the gear you are wearing is hers, $1,000. The haggling: a mackerel, the timber for her hut\'s bad leg, her pot at the outer buoy. (No days of the week.)',
    'The $100,000,000, honestly meant, and let go [Q3].']],
  ['Act 2: Ossie', [
    'Margaret\'s nineteen-year log is on Ossie\'s barge. Ossie never goes in the water. The spanner on his anchor chain.',
    'Ossie brings the log himself, drops it, goes in after it and does not come up. "Something was down there."',
    'Margaret: "You\'ve died on my reef, haven\'t you? There\'s a word for what you are." She sends you west, to Victor Kade.',
    '[NEW] Her log, when you finally hold it, has sketches of carvings she found in the deep: the first sign of the old island.']],
  ['Act 3: the Station', [
    'Finn, lonely on the landing. Kade, polite and curious: how many times did you die? The lamp at 300 m; the recorder at 700 m and the sound on it.',
    'June on the island: "Wakeling. That\'s the word for it." [NEW] The old Listener adds the old island\'s word: "one who repeats life".',
    'Finn: the helmets on Kade\'s shelf were all his divers. "He\'s waiting to see who comes back."']],
  ['Act 4: the squid war', [
    'Pryce and the Academy feed the squid; Dave and the Hunters hunt them. Dave intercepts the feed: your choice. The Squid Gun at the ridge. Counting in the dark: fewer every week. The crab [Q5].',
    'Kade sends Finn down alone to the marker at 1,000 m. Finn dies. You tell June.',
    'The squid come through the Academy\'s glass. Pryce joins the Hunters. The Haul held; the great one broken at the trench\'s mouth; the gun is yours.',
    '[NEW] The trench\'s walls open on the first temples: carvings in the fight\'s lights. Pryce: "I\'ve seen these signs before, in the Academy\'s oldest drawer." He becomes the one who reads them.']],
  ['Act 5: the word', [
    'Margaret: go to the bottom, 3,000 m. [NEW] Near the bottom, a pyramid\'s capstone rises out of the dark.',
    '"Come in, then. Mind the charts." The cave in the far wall, something older than she is, the white stone for hearing with, the way out.',
    '[NEW] She takes out a piece of brown cloth. *Open it?* Yes / No (leave). The word is written on it, misspelled: HATCHETFIH. Kade\'s listeners hear that there is a word, not what it is.',
    'The ambush: Ellis wants the word, $10,000,000. Refuse and he lets you go; say it (red) and you have sold it. The sold word fails; Kade sends you back; the lie, the plain question, or "Kade sent me" (red), which gets her taken.']],
  ['Act 6: the Old One', [
    '[NEW] The cave: *There\'s a huge creature hidden in the dark.* A giant anglerfish\'s face in the rock, its lure over the hoard of things off the dead. It speaks in hieroglyphs; *somehow you understand it*: the stone is not here. It looks up.',
    'The old buoy where nobody ties a boat; the stone hangs under it. [NEW] It is carved with the sign for hearing. *It hums.*',
    'Kade\'s six boats, twelve divers. The cage at 666 m. Kade: "I have waited twelve years to be what you are." He goes through. Parker turns the flood up: "Nothing personal." The flood\'s light brings the thing.']],
  ['Ending: the radio', [
    'The old Listener: "It\'s stood open." June comes every night since Finn.',
    'Finn on the radio: "It isn\'t dark. I woke up, and it wasn\'t dark." [Q2] He is one of you and never knew; Kade is there now, calling his name.',
    'June: "Please. I know what I\'m asking you." The card: Part 2, The Hunt for Kade.']],
  ['Part 2, The Hunt for Kade: the opening (new; see Q10)', [
    'You are sent west past the Station, after Kade (by Margaret, or by June and the Listener if Margaret was taken).',
    'Kade\'s guards hold the water: "What do you need it for?" Then: "Nobody goes past us. Not until we know what\'s out there."',
    'Margaret (or June): "There was a way under the rock once. Dave knows it. Don\'t let him charge you."',
    'Dave [Q11]: "That\'ll be $300,000. Thank you very much." *Pay $300,000* / "I don\'t have that." "Then you\'d better get diving." Three carved stones from a temple at about 2,000 m, placed and marked.',
    'The tunnel\'s mouth under the Station\'s cliff: closed by a mesh of blue light, hieroglyphs round the door. Dave: "Never got in. Can\'t read it either."',
    'You photograph the inscription. Pryce reads it [Q12]: *Only one who repeats life may pass.* The light opens to your touch.',
    'A corridor of waking lights, the walls carved. Out into the water past the Station: the next sea. The main way is taken back later, in the one main quest. The drowned order meets you somewhere on this road [Q15].']],
];
for (const [t, items] of ACTS) { add(H2(t)); for (const s of items) add(B(s)); }
add(answer('Your notes on the outline: '));

const out = new Document({ creator: 'Claude', title: 'Hatchetfish: everything for you',
  styles: { default: { document: { run: { font: FONT, size: 21, color: INK } } }, paragraphStyles: [
    { id: 'Title', name: 'Title', basedOn: 'Normal', run: { font: FONT, size: 40, bold: true, color: '1E2430' }, paragraph: { spacing: { before: 0, after: 160 }, keepNext: true } },
    { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 32, bold: true, color: '1E2430' }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true, outlineLevel: 0 } },
    { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 26, bold: true, color: '2E3A4A' }, paragraph: { spacing: { before: 260, after: 110 }, keepNext: true, outlineLevel: 1 } },
    { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 22, bold: true, color: '3A3A36' }, paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, outlineLevel: 2 } }] },
  numbering: { config: [{ reference: 'dots', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 567, hanging: 283 } } } }] }] },
  sections: [{ properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children: doc }] });
Packer.toBuffer(out).then((b) => { fs.writeFileSync(process.argv[2], b); console.log('questions', qn); });
