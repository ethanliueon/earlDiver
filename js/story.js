// (7.37.0, owner) The main quest line, "Margaret's Lost Friend" (docs/PLAN_STORY.md): five chapters after the tutorial, each
// step a check the game already makes (a sum, a depth, a place, a catch, a photo, being marked) and a short card in the
// voice of whoever sends him. Gritty, not wholesome: people want things from him, nobody explains more than they must,
// and Earl never speaks. quests.js puts these after the tutorial's steps in MAIN; main.js reads `on` (questTick and
// questEvent), shows `say` as a card when a step begins, and plays the story's few moments (the beacon, June's lamp, the
// station going dark). P.story holds what he has picked up: tin, tag, file, lamp, and the flags the moments set.
//
// Fields: id; who (the card's title: a person, or a thing he holds); say (their words, shown when the step begins);
// text (the step, terse, as the Log shows it); help (one line: where and how); on (what finishes it); need, d, place
// (its figures); pay (cash; a negative pay is taken from him); get (a story object given when it is claimed).
export const STORY = [
  // ---- I. Debt (0-200 m): Margaret owns the boat and fronted the gear
  { id: 's_debt', ch: 1, who: 'Margaret',
    say: "The gear on your back is mine until it's paid for. Two thousand. I don't run a tab for divers, because divers don't always come back up to settle it.",
    text: 'Pay Margaret $2,000', help: 'Hold $2,000, then claim this step: she takes it.', on: 'cash', need: 2000, pay: -2000 },
  { id: 's_200', ch: 1, who: 'Margaret',
    say: "Paid. Don't look so pleased, it was a loan, not a gift. Station 7 buys what this boat can't sell. Take the sub under two hundred and they'll hear about you whether you like it or not.",
    text: 'Take the sub below 200 m', help: 'Get in the sub and take it down past 200 m.', on: 'subDepth', need: 200, pay: 450 },
  { id: 's_station', ch: 1, who: 'Margaret',
    say: "Kade's people radioed. He wants to meet the new diver. Be polite, take his money, and don't sign anything you haven't read twice. June read things once.",
    text: 'Visit Station 7', help: 'The tower on the seamount, west of the boat. Swim or drive up to it.', on: 'visit', place: 'station', pay: 700 },
  // ---- II. Bounties (200-1,000 m): Victor Kade runs Station 7
  { id: 's_photo', ch: 2, who: 'Victor Kade',
    say: "Victor Kade. Victor, please. I buy pictures of things nobody's put a name to, and I pay on the spot, which is more than the university ever did. Start me with five from under two hundred metres.",
    text: 'Photograph 5 animals below 200 m', help: 'Swap the net for the camera and photograph animals deeper than 200 m.', on: 'photoDeep', need: 5, d: 200, pay: 1600 },
  { id: 's_live', ch: 2, who: 'Victor Kade',
    say: "Lovely work. The pictures are for the investors. The lab wants them breathing. Bring me something alive from under five hundred metres and I'll pay what Margaret earns in a month.",
    text: 'Bring up a live animal from below 500 m', help: 'Catch it alive below 500 m, keep it in the sub\'s tank and bring it to the surface.', on: 'liveFrom', d: 500, pay: 3200 },
  { id: 's_mark', ch: 2, who: 'Victor Kade',
    say: "You'll feel it before you see it. Something down there picks a diver and follows them home. If it picks you, come straight to me. I pay for that. I pay very well for that.",
    text: 'Be marked by the thing, and live', help: 'Go deep enough to be noticed. Once marked, get back to the surface.', on: 'markedLive', pay: 9000 },
  { id: 's_wreck', ch: 2, who: 'Margaret',
    say: "He paid you for being followed? He paid June for that too. Three years ago. There's a wreck on the slope at eighteen hundred metres. She was working it the week she went down. If anything of hers is left, it's in there.",
    text: 'Search the deep wreck', help: 'The ship on the slope, about 1,800 m down. Go right up to it.', on: 'visit', place: 'wreck', pay: 15000, get: 'tin' },
  // ---- III. The trade (1,000-2,500 m): Dave, and the Old One's table
  { id: 's_dave', ch: 3, who: "June's coin tin",
    say: "A tobacco tin, rusted shut. Scratched into the lid: J.H. Inside, nothing. Whoever emptied it closed it again and left it where it would be found.",
    text: "Find Dave's Haul", help: 'Margaret says June had a partner, Dave. His habitat is on the seamount\'s flank, about 1,200 m.', on: 'visit', place: 'dave', pay: 12000 },
  { id: 's_angler', ch: 3, who: 'Dave',
    say: "Where did you get that. No. Not here, not on this channel. You want to talk, you do something for me first. An anglerfish, alive. Kade's people take every one they see. I want one they didn't get.",
    text: 'Catch an anglerfish alive', help: 'Any anglerfish, sea devil or footballfish, in the net or a trawl, alive.', on: 'catchGroup', g: 'angler', pay: 20000 },
  { id: 's_cave', ch: 3, who: 'Dave',
    say: "She didn't drown. That's all I'll say with his radio on my wall. Ask the fish in the cave about June. It knows. It was there.",
    text: "Find the Old One's cave", help: 'Far to the west, in the wall, about 1,800 m down.', on: 'visit', place: 'cave', pay: 25000 },
  { id: 's_trade', ch: 3, who: "The Old One's table",
    say: "Among the things laid out, apart from the rest: a diver's tag on a cut cord. The table has room beside it for something the size of a tin.",
    text: 'Trade the tin at the Old One\'s table', help: 'Open the Old One\'s table in the cave. It takes the tin.', on: 'oldone', pay: 18000, get: 'tag' },
  { id: 's_tag', ch: 3, who: "June's dive tag",
    say: "HARROW, J.  STATION 7 CONTRACT DIVER.  The cord is cut clean, not torn.",
    text: 'Take the tag to Margaret', help: 'Back aboard the Margaret.', on: 'aboard', pay: 10000 },
  // ---- IV. The bait (2,500-4,000 m)
  { id: 's_back', ch: 4, who: 'Margaret',
    say: "Contract diver. She never told me she'd signed with him. Three years I've been selling him fish. Go back up to the station. Smile. Take his money. I want to know what he asks you for next.",
    text: 'Go back to Station 7', help: 'The tower on the seamount.', on: 'visit', place: 'station', pay: 6000 },
  { id: 's_beacon', ch: 4, who: 'Victor Kade',
    say: "There's a survey beacon on the plain by the whale fall. It stopped talking to us last week. Reset it and I'll double your rate. Take the sub. It's a long way down and it's very dark.",
    text: 'Reset the beacon by the whale fall', help: 'On the plain beside the whale fall, about 3,300 m. Go right up to it.', on: 'visit', place: 'beacon', pay: 60000 },
  { id: 's_survive', ch: 4, who: 'Victor Kade',
    say: "There. It's calling again. You'll feel it in a moment. No need to rush back, honestly. Just a few minutes. Hold still for me.",
    text: 'Get back to the surface alive', help: 'It is coming for you. Up, now.', on: 'aboard', pay: 80000 },
  { id: 's_truth', ch: 4, who: 'Dave',
    say: "It's what he did to her. The beacon, the mark, all of it. She was bait. So are you. He sells what it leaves behind and writes off the diver. Come down. I'll tell you where he keeps it in writing.",
    text: "Go to Dave's Haul", help: 'On the seamount\'s flank, about 1,200 m.', on: 'visit', place: 'dave', pay: 40000 },
  { id: 's_file', ch: 4, who: 'Dave',
    say: "His files are on the station's lower deck. He goes up to the surface every evening to talk to the money. Go then. Don't take anything. Just read it.",
    text: "Read Kade's file at Station 7", help: 'The tower on the seamount. Go right up to it.', on: 'visit', place: 'station', pay: 60000, get: 'file' },
  // ---- V. The cage (4,000 m and the end of it)
  { id: 's_lamp', ch: 5, who: "Kade's file",
    say: "ASSET: HARROW, J.  LOST AT 3,400 M WITH THE BEACON. SPECIMEN NOT RECOVERED.  ACTION: REQUEST REPLACEMENT DIVER.  Under it, in pencil, a name. Yours.",
    text: "Get June's lamp from the Old One's table", help: 'Margaret: if the fish ate her, it kept her lamp. Pay what it asks.', on: 'oldone', pay: 50000, get: 'lamp' },
  { id: 's_marked', ch: 5, who: 'Margaret',
    say: "It goes where you go. That's the whole trick, isn't it. He keeps a cage under the station and calls it a laboratory. So let it come. Let it follow you all the way to his door.",
    text: 'Be marked again', help: 'Go deep and let it notice you.', on: 'marked', pay: 100000 },
  { id: 's_lead', ch: 5, who: "June's lamp",
    say: "An old brass lamp with a cracked lens. Its light is weak and the wrong colour, and the thing will not come into it.",
    text: 'Lead it to Station 7', help: 'Marked, with the thing on your radar, go to the station. The lamp keeps it off you.', on: 'lead', pay: 300000 },
  { id: 's_home', ch: 5, who: 'Margaret',
    say: "Station 7 went quiet an hour ago. Lights, radio, all of it. Nobody's going down to look. The last thing on his log was a question about where it came from, and an answer I didn't understand. Come home.",
    text: 'Come home', help: 'Back aboard the Margaret.', on: 'aboard', pay: 400000 },
];
export const STORY_IDS = new Set(STORY.map((s) => s.id));
// what each story object is, for the card that shows when it is picked up
export const STORY_ITEMS = {
  tin: "June's coin tin",
  tag: "June's dive tag",
  file: "Kade's file",
  lamp: "June's lamp",
};
// the places a step can send him to: where, and how close (metres) counts as there. `deep` is how far down he must be
// at least (so passing over a place at the surface does not count)
export function storyPlace(W, id) {
  if (id === 'station' && W.station) return { x: W.station.x, y: W.station.y - 30, r: 40, deep: 150 };
  if (id === 'dave' && W.dave) return { x: W.dave.x, y: W.dave.y - 4, r: 35, deep: 800 };
  if (id === 'cave' && W.cave) return { x: W.cave.x + 14, y: W.cave.y, r: 45, deep: 1200 };
  if (id === 'wreck' && W.wrecks && W.wrecks[1]) return { x: W.wrecks[1].x, y: W.wrecks[1].y - 3, r: 30, deep: 1200 };
  if (id === 'beacon' && W.whaleFall) return { x: W.whaleFall.x - 30, y: W.whaleFall.y - 2, r: 30, deep: 2500 };
  return null;
}
export const storyOf = (P) => P.story || (P.story = {});
