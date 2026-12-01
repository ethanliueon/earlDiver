// (7.37.0, owner) The main quest, "Margaret's Lost Friend" (docs/PLAN_STORY.md: the cast, the places, the script, the edge
// cases). As a real mobile game tells it: the people live in places and he goes to them. Each step is TAKEN from its giver
// (their talk plate: the intro lines, then "Take the job"), done in the world (a check the game already makes), and
// HANDED BACK to whoever it names (their outro lines, then the pay). A giver with something for him has a bone "!" over
// their place; one waiting for something has a "?". A step with no `back` finishes where it happens. Earl never speaks.
//
// Step fields: id; ch (chapter); giver ('margaret' | 'kade' | 'dave' | 'table' | 'radio': Kade on the radio, heard at
// once); intro (their lines); text, help (the Log); on, need, d, g, place (what finishes it: quests.js reads them); back
// (who it is handed to, or null); outro (their lines when it is); pay (negative: taken from him); get (a story object);
// card (a thing's own description, shown when it is picked up). P.story keeps: taken (steps taken), the objects (tin,
// tag, file, lamp), beacon, wasMarked, ended ('june' | 'kade').
export const PEOPLE = {
  keeper: { name: 'The keeper' }, ellis: { name: 'Ellis' }, june: { name: 'June Harrow' }, tomas: { name: 'Tomás' }, pryce: { name: 'Aldous Pryce' }, // (7.38.0) the owner's painted cast
  margaret: { name: 'Margaret' },
  kade: { name: 'Victor Kade' },
  dave: { name: 'Dave' },
  table: { name: "The Old One's table" },
  radio: { name: 'Victor Kade', radio: true },
};
export const CHAPTERS = { 1: 'Debt', 2: 'Bounties', 3: 'The trade', 4: 'The bait', 5: 'The cage' };

export const STORY = [
  // ---- I. Debt
  { id: 's_debt', ch: 1, giver: 'margaret',
    intro: ['So you can swim.', "The gear on your back is mine until it's paid for. Two thousand.", "I don't run a tab for divers. Divers don't always come back up to settle it."],
    text: 'Pay Margaret $2,000', help: 'Earn it, then bring it to her in the cabin.', on: 'cash', need: 2000, back: 'margaret',
    outro: ["That's the lot.", "Don't look pleased. It was a loan."], pay: -2000 },
  { id: 's_200', ch: 1, giver: 'margaret',
    intro: ["Station 7 buys what this boat can't sell. Kade pays more than I do.", "Take the sub under two hundred metres. They'll notice you whether you like it or not."],
    text: 'Take the sub below 200 m', help: 'Get in the sub and take it down past 200 m.', on: 'subDepth', need: 200, back: null, pay: 450 },
  { id: 's_station', ch: 1, giver: 'radio',
    intro: ['New diver on the Margaret? Come up and see me.', "Station 7, on the seamount. I'll put the kettle on."],
    text: 'Visit Station 7', help: 'The tower on the seamount, west of the boat.', on: 'visit', place: 'station', back: 'kade',
    outro: ['Victor Kade. Victor, please.', "Margaret's new diver. She always finds good ones. She never keeps them."], pay: 700 },
  // ---- II. Bounties
  { id: 's_photo', ch: 2, giver: 'kade',
    intro: ["I buy pictures of things nobody's put a name to, and I pay on the spot. The university never did.", 'Five from under two hundred metres. Any five.'],
    text: 'Photograph 5 animals below 200 m', help: 'Swap the net for the camera; photograph animals deeper than 200 m.', on: 'photoDeep', need: 5, d: 200, back: 'kade',
    outro: ['Lovely.', "The investors will think we're geniuses."], pay: 1600 },
  { id: 's_live', ch: 2, giver: 'kade',
    intro: ['The pictures are for the investors. The lab wants them breathing.', "Something alive from under five hundred metres. I'll pay what Margaret makes in a month."],
    text: 'Bring up a live animal from below 500 m', help: "Catch it alive below 500 m; bring it up in the sub's tank.", on: 'liveFrom', d: 500, back: 'kade',
    outro: ["Look at it. Doesn't know where it is.", 'Neither do most of us.'], pay: 3200 },
  { id: 's_mark', ch: 2, giver: 'kade',
    intro: ["You'll feel it before you see it. Something down there picks a diver and follows them home.", 'If it picks you, come straight to me.', 'I pay for that. I pay very well for that.'],
    text: 'Be marked by the thing, and live', help: 'Go deep enough to be noticed. Marked, get back to the surface.', on: 'markedLive', back: 'kade',
    outro: ['There it is. You can see it in your face.', 'Same time next week?'], pay: 9000 },
  { id: 's_wreck', ch: 2, giver: 'margaret',
    intro: ['He paid you for being followed?', 'He paid June for that too. Three years ago.', "There's a wreck on the slope, eighteen hundred metres. She was working it the week she went down. If anything of hers is left, it's in there."],
    text: 'Find what June left in the deep wreck', help: 'The ship on the slope, about 1,800 m. Her line still runs into it.', on: 'visit', place: 'wreck', back: 'margaret', get: 'tin',
    card: ["June's coin tin", 'A tobacco tin, rusted. Scratched into the lid: J.H. Empty.'],
    outro: ["That's hers. She kept her pay in it because she trusted banks less than Kade.", "It's empty. She didn't spend it. Someone did."], pay: 15000 },
  // ---- III. The trade
  { id: 's_dave', ch: 3, giver: 'margaret',
    intro: ["June had a partner. Dave. He's lived at twelve hundred metres since she went.", "Show him the tin. He'll talk or he won't."],
    text: "Show Dave the tin", help: "Dave's Haul, on the seamount's flank, about 1,200 m.", on: 'visit', place: 'dave', back: 'dave',
    outro: ['Where did you get that.', 'No. Not here.'], pay: 12000 },
  { id: 's_angler', ch: 3, giver: 'dave',
    intro: ['Not with that on the wall.', "You want to talk, you bring me an anglerfish. Alive. Kade's lot take every one they see.", "I want one they didn't get."],
    text: 'Bring Dave an anglerfish, alive', help: 'Any anglerfish, sea devil or footballfish, caught alive.', on: 'catchGroup', g: 'angler', back: 'dave',
    outro: ["Good. That's one he won't cut open."], pay: 20000 },
  { id: 's_cave', ch: 3, giver: 'dave',
    intro: ["She didn't drown. That's all I'll say near his radio.", 'Ask the fish in the cave about June.', 'It knows. It was there.'],
    text: "Find the Old One's cave", help: 'Far to the west, in the wall, about 1,800 m.', on: 'visit', place: 'cave', back: null, pay: 25000 },
  { id: 's_trade', ch: 3, giver: 'table',
    intro: ["Apart from the rest of the table: a diver's tag on a cut cord, and an empty space the size of a tin."],
    text: 'Lay the tin on the table', help: "At the Old One's table: the tin for the tag.", on: 'oldone', back: null, get: 'tag',
    card: ["June's dive tag", 'HARROW, J.  STATION 7 CONTRACT DIVER.  The cord cut clean, not torn.'], pay: 18000 },
  { id: 's_tag', ch: 3, giver: null,
    text: 'Take the tag to Margaret', help: 'In the cabin of the Margaret.', on: 'none', back: 'margaret',
    outro: ['Contract diver.', "She never told me she'd signed with him.", "Three years I've been selling him fish."], pay: 10000 },
  // ---- IV. The bait
  { id: 's_back', ch: 4, giver: 'margaret',
    intro: ['Go back to him. Smile. Take his money.', 'I want to know what he asks you for next.'],
    text: 'Go back to Station 7', help: 'The tower on the seamount.', on: 'visit', place: 'station', back: 'kade',
    pre: { who: 'tomas', lines: ["You're the Margaret's diver? He said you'd be back.", "Tomás. He hired me last month. Says I'm the backup.", "Backup for what, he didn't say. Don't tell him I asked."] }, // (7.38.0) Kade's replacement diver
    outro: ['There you are. I see you\'ve met Tomás. Good lad. Keen.', 'I was beginning to think Margaret had told you stories.'], pay: 6000 },
  { id: 's_beacon', ch: 4, giver: 'kade',
    intro: ['There is a survey beacon on the plain by the whale fall. It stopped talking to us.', "Reset it and I'll double your rate.", "Take the sub. It's a long way down, and very dark."],
    text: 'Reset the beacon by the whale fall', help: 'On the plain beside the whale fall, about 3,300 m. Go right up to it.', on: 'visit', place: 'beacon', back: null, pay: 60000 },
  { id: 's_survive', ch: 4, giver: 'radio',
    intro: ["There. It's calling again.", 'No need to rush back, honestly. Hold still for me. Just a few minutes.'],
    text: 'Get back to the surface alive', help: 'It is coming for you. Up.', on: 'aboard', back: null, pay: 80000 },
  { id: 's_truth', ch: 4, giver: 'dave', far: true,
    intro: ["That's what he did to her. The beacon, the mark, all of it.", 'She was bait. So are you.', 'He sells what it leaves and writes off the diver. His files are in the station. Go and read them.'],
    text: "Read Kade's file at Station 7", help: 'The lit window on the station. Go right up to it.', on: 'visit', place: 'station', back: null, get: 'file',
    card: ["Kade's file", 'ASSET: HARROW, J.  LOST AT 3,400 M WITH THE BEACON.  SPECIMEN NOT RECOVERED.  ACTION: REQUEST REPLACEMENT DIVER.  Under it, in pencil, a name. Yours.'], pay: 60000 },
  // ---- V. The cage
  { id: 's_lamp', ch: 5, giver: 'margaret',
    intro: ["I'm done being careful.", 'If that fish ate her, it kept her lamp. It keeps everything.', 'Whatever it wants for it, pay.'],
    text: "Trade for June's lamp", help: "At the Old One's table: an exotic animal, alive, for the lamp.", on: 'oldone', need: 1, back: null, get: 'lamp', cost: 'exotic',
    card: ["June's lamp", 'An old brass lamp, the lens cracked. Its light is weak and the wrong colour, and the thing will not come into it.'], pay: 50000 },
  { id: 's_lead', ch: 5, giver: 'margaret',
    intro: ["It goes where you go. That's the whole trick, isn't it.", 'He keeps a cage under the station and calls it a laboratory.', 'So let it follow you. All the way to his door.'],
    text: 'Lead it to Station 7', help: 'Marked, with it on the radar, go to the station. June\'s lamp keeps it off you.', on: 'lead', back: null, pay: 0 },
  { id: 's_home', ch: 5, giver: null,
    text: 'Come home', help: 'The cabin of the Margaret.', on: 'none', back: 'margaret', pay: 400000 },
];
// (7.37.0, owner) June's ending gives the radio token: used at the old radio on the island, the way to the second world
// (a future update; AREA2). Kade's ending pays three million instead, and he promises work further out
export const TOKEN = ['Radio token', 'A brass token stamped with a frequency, from the battery case of June\'s lamp. The old radio on the island takes it.'];
export const STORY_IDS = new Set(STORY.map((s) => s.id));
export const storyStep = (id) => STORY.find((s) => s.id === id);

// the ending's choice, at the station's door with the thing behind him (Kade on the radio)
export const CHOICE = {
  lines: ['I see you. I see it too. Clever.', "Come under the platform. The cage is open. You swim through, I drop the door behind you, and it's ours.", "Three million. Margaret never sells another fish. Or you can be stupid. Your choice, diver."],
  kade: ['Close the cage', ['There. Was that so hard?', "The money's in your account.", "Come and see me when you're rested. I'll have work. Further out."]],
  june: ['Leave the door open', null],
  pryce: ['Aldous Pryce. I handle Mr Kade\'s accounts.', 'Three million, confirmed. Our terms are generous to those who continue.', 'We will be in touch about the water further out.'],
};
// Margaret's last words, by the ending
export const HOME = {
  june: ['Station 7 went quiet an hour ago. Lights, radio, everything.', "Nobody's going down to look.", "June's lamp is yours. She'd want it used.", "This was in its battery case. A radio token. One of his.", "His file says it tunes to wherever that thing came from. The old set on the island takes them.", "I'm not going to be the one who listens."],
  kade: ['He wired you three million. He rang to tell me, laughing.', "She'd be ashamed of you. So am I.", 'The cage was empty by morning. Did he tell you that part?'],
};
// a visit with nothing new: one line, the next each time
export const IDLE = {
  margaret: ["Sell it or tank it. Don't stand there dripping.", 'Kade called. I didn\'t answer.', 'Eat something.', "You've been deeper than she ever went."],
  kade: ['Always a pleasure.', "The kettle's always on.", 'You look tired. Good tired, I hope.'],
  kadeGone: ["Mr Kade isn't taking visitors."],
  dave: ['Shut the hatch.', "Don't touch that.", "She'd have liked you. Don't let it go to your head."],
};

// the places a step can send him to: where, how close counts (m), and how deep he must be at least (so passing over a
// place at the surface does not count)
export function storyPlace(W, id) {
  if (id === 'station' && W.station) return { x: W.station.x, y: W.station.y - 30, r: 40, deep: 150 };
  if (id === 'dave' && W.dave) return { x: W.dave.x, y: W.dave.y - 4, r: 35, deep: 800 };
  if (id === 'cave' && W.cave) return { x: W.cave.x + 14, y: W.cave.y, r: 45, deep: 1200 };
  if (id === 'wreck' && W.wrecks && W.wrecks[1]) return { x: W.wrecks[1].x, y: W.wrecks[1].y - 3, r: 30, deep: 1200 };
  if (id === 'beacon' && W.whaleFall) return { x: W.whaleFall.x - 30, y: W.whaleFall.y - 2, r: 30, deep: 2500 };
  return null;
}
// where each giver is met (for the marks over them)
export function giverPlace(W, who) {
  if (who === 'kade') return W.station ? { x: W.station.x, y: W.station.y - 40 } : null;
  if (who === 'dave') return W.dave ? { x: W.dave.x + 6.5, y: W.dave.y - 9 } : null;
  if (who === 'table') return W.cave ? { x: W.cave.x + 14, y: W.cave.y - 6 } : null;
  return null; // Margaret: the boat (drawn by the cabin's door)
}
export const storyOf = (P) => { const s = P.story || (P.story = {}); if (!s.taken) s.taken = {}; return s; };
