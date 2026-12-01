// (8.2.0, owner) The main quest, "Origins" (docs/ORIGINS_SCRIPT.md: the world, the people, every line). It replaces
// "Margaret's Lost Friend" (7.37.0). As a real mobile game tells it: the people live in places and the diver goes to them.
// The Log shows one thing to do at a time. A step is TAKEN from its giver (a red "!" over them: their talk, with the
// diver's own short replies), done in the world, and HANDED BACK to whoever it names (a grey "?"), which is how it pays.
//
// A talk is a list of beats: [who, line] (one box on the plate), or ['y', reply, reply] (what the diver can tap: one or
// two), or ['y!', [reply, flag, value], [reply, flag, value]] (a reply that is remembered on P.story). `[name]` in a line
// is the diver's own name. intro and outro may be a function of the story (what was done changes what is said).
//
// Step fields: id; giver (who it is taken from; none: taken at once); intro; text, help (the Log; text may be a
// function of the story); on (what finishes it: quests.js): 'none' (taken is done), 'cash' (need), 'visit' (place),
// 'catchSp' (sids, alive), 'depth' (need), 'flag' (a story flag an event sets: js/origins.js); back (who it is handed
// to; may be a function; none: it finishes where it happens); outro; pay (negative: taken from him); cond (a branch:
// skipped when false); mark (a place put on his chart when the step is taken).
export const PEOPLE = {
  margaret: { name: 'Margaret', k: 'm' }, ossie: { name: 'Ossie', k: 'o' }, kade: { name: 'Victor Kade', k: 'k' }, ellis: { name: 'Ellis', k: 'e' },
  finn: { name: 'Finn', k: 'f' }, june: { name: 'June', k: 'j' }, pryce: { name: 'Pryce', k: 'p' }, dave: { name: 'Dave', k: 'd' },
  crab: { name: 'The crab', k: 'c' }, listener: { name: 'The old Listener', k: 'l' }, oldone: { name: 'The Old One', k: 'x' }, you: { name: '', k: 'y' },
};
export const WHO = Object.fromEntries(Object.entries(PEOPLE).map(([id, p]) => [p.k, id]));
export const CHAPTERS = {}; // the player sees no parts
const m = (t) => ['m', t], o = (t) => ['o', t], k = (t) => ['k', t], e = (t) => ['e', t], f = (t) => ['f', t], j = (t) => ['j', t], p = (t) => ['p', t], d = (t) => ['d', t], c = (t) => ['c', t], l = (t) => ['l', t], y = (...r) => ['y', ...r];
const money = (n) => '$' + Math.round(n).toLocaleString('en-US');

export const STORY = [
  // ---- Margaret (the reef; the thing is not in the world yet)
  { id: 'o_meet', giver: 'margaret', on: 'none', back: null, text: 'Speak to the diver under the boat', help: 'Straight down the anchor chain: a steel hut on the sand.',
    intro: [m("You're in my light."), m("You're the one off the notice, are you, I thought they'd send somebody bigger."), y('...', "I'm the one."),
      m("That gear you're wearing came out of my locker, the tank, the fins, the lot of it."), m("So that's $1,000, and it's mine until I've had it."), y('*say nothing*', '$1,000?'),
      m("There's fish on this reef and a door on my boat that buys them, you'll work it out."), m("And the hut's off limits."), y("What's in it?"), m("It's off limits.")] },
  { id: 'o_1000', on: 'cash', need: 1000, back: 'margaret', pay: -1000, text: 'Pay Margaret $1,000', help: 'Catch fish, sell them at the door on her boat, and bring her the money.',
    outro: [m("Well, that's the gear."), y("So we're square."), m("We're not square, no, that was the gear, and now there's the interest."),
      m("You've had it 11 days, so call it another $1,000."), y('$500?', '$1,000?'), m('No.'),
      m("Look, I've a pot here with nothing to put in it and no time to go and get it, so bring me a mackerel, a decent one, and I'll hear $750."), y('One mackerel.'), m("One, I'm baiting a pot, I'm not opening a shop.")] },
  { id: 'o_mackerel', on: 'catchSp', sids: [51], back: 'margaret', owed: 750, text: 'Bring Margaret one mackerel, alive', help: 'An Atlantic mackerel off the reef, in your net, alive.',
    outro: [m("That's the smallest one out there, isn't it."), m('$750.'), y('$500?'), m("You don't stop, do you."),
      m("Right, see that leg on the hut, the near one, it's been rotten since the spring and the whole thing sits crooked on it."),
      m("There's a length of timber jammed in the kelp down the slope, I'll mark it for you, and if you bring it I'll think about $600.")] },
  { id: 'o_timber', on: 'visit', place: 'kelp', mark: 'kelp', back: 'margaret', owed: 600, text: "Bring the timber from the kelp", help: 'Down the slope west of the hut. Swim to it, then carry it back.',
    outro: [m('Hm.'), m('$600.'), y('$500?'), m('I heard you the first time.'),
      m("That pot there goes off the outer buoy, on the sand, with its mouth to the current, and I mean at the buoy, not somewhere near it."),
      m("Set it right and it's $500, and I don't want another number out of you after that.")] },
  { id: 'o_pot', on: 'visit', place: 'buoy', mark: 'buoy', back: 'margaret', owed: 500, text: "Set Margaret's pot at the outer buoy", help: 'The buoy down the slope. Take the pot to the sand under it.',
    outro: [m('Mouth to the current?'), y('Mouth to the current.', '...'), m("I'll know by Thursday if you're lying."), m('$500, then.')] },
  { id: 'o_500', on: 'cash', need: 500, back: 'margaret', pay: -500, text: 'Pay Margaret $500', help: 'The last of what you owe her. She says.',
    outro: [m("Well, that's that."), m("There's the storage on the gear as well, mind, and the use of my chain, so that comes to $100,000,000."), y('What?', "That's insane."),
      m("It's what it comes to."), m("No, all right, I'll let it go, you don't have to pay it."), m("You can pay it one day if you want to, though, I'll leave it up.")], owed: 100000000 },
  { id: 'o_log', giver: 'margaret', on: 'visit', place: 'barge', mark: 'barge', back: null, text: "Go to Ossie's barge on the Shoals", help: 'West of the reef, out in open water. A rust-red barge.',
    intro: [m("If you want work, I've work, and it pays what it pays."), m("I keep a log, every dive I've done on this reef for 19 years, depths and what I saw, and Ossie's got it."),
      m("He borrowed it in the spring to settle an argument about how deep the bank goes, and I'd like it back before he's used it to prop a door."), y('Where is he?'),
      m("Out on the Shoals on that barge of his, I'll mark it, and don't lend him anything.")] },
  { id: 'o_spanner', giver: 'ossie', on: 'visit', place: 'spanner', back: 'ossie', pay: 60, text: "Fetch Ossie's spanner from his anchor chain", help: 'It caught on the chain at 40 m, under the barge.',
    intro: [o("If she's sent you about the mooring, I've paid the mooring."), y('Her log.'), o("The log... yes, well, I've not finished with it."),
      o("I'll tell you what, though, my 19 mm spanner went over the side on Tuesday and it's caught on the chain right under us, I can see it when the sun's right."), y("You can't get it?"),
      o("I don't go in."), o("Don't ask me why, it's a boring story and I come out of it badly.")],
    outro: [o("That's her, look at that, not a mark on it."), o("I'll bring her log across myself on Thursday, you tell her that, I'd like to see her face.")] },
  { id: 'o_thursday', on: 'none', back: 'margaret', text: 'Tell Margaret what Ossie said', help: 'She is at her hut.',
    outro: [y('He says Thursday.'), m("He's said Thursday since April.")] },
  // ---- Ossie
  { id: 'o_thu2', giver: 'margaret', on: 'visit', place: 'barge', back: null, text: 'Bring Margaret her log', help: "It is on Ossie's barge.",
    intro: [m("He said Thursday, and Thursday was two days ago."), m("Go and get my log, and if he starts on about the mooring, just leave.")] },
  { id: 'o_ohno', giver: 'ossie', on: 'flag', flag: 'ossieGone', back: 'margaret', text: 'Bring Margaret her log', help: "It is on Ossie's barge.", event: 'ossieDrop',
    intro: [o('I know, I know, Thursday.'), o("I was going to row it over, and then I thought, well, what am I going to say to her, so I didn't."), y("I'll take it."),
      o("You take it, yes, and tell her I... no, don't tell her anything, here.")],
    outro: (s) => [m("Where's my log."), s.followed ? y('We were attacked. He died.', "Something came up. I don't know what.") : y("He went in after it. He didn't come up.", 'Something was down there.'),
      m("Ossie doesn't go in."), y('He went in.'), m("He'd not been in the water in 6 years, he wouldn't put a hand in to rinse a cup."),
      m("He heard something once, out past the bank, and he came up and sold his gear the same week."), y('Heard what?'), m("He never said and I never asked, that was the arrangement."),
      m("You've died on my reef, haven't you. More than once."), y('*say nothing*', 'I woke up on the boat.'), m('Yes. You would.'),
      m("There's a word for what you are, and I'm not going to be the one to tell you it."),
      m("Go west, past the Shoals, there's a man out there called Victor Kade who'll want to meet you, and that isn't a compliment.")] },
  // ---- The Station
  { id: 'o_finn', on: 'visit', place: 'landing', mark: 'station', back: 'finn', text: 'Go west to Station 7', help: 'The tower on the seamount. Somebody is sitting on its landing.',
    outro: [f("You're real? Oh, thank God, say something, anything, I've had nobody to talk to in 3 weeks."), y('3 weeks?', '...'),
      f("I'm Victor Kade's diver, I sit here until he wants something fetched, and he hasn't wanted anything fetched."),
      f("Finn. You're the one from the reef, aren't you, the one who went down after the old man?"), y('How do you know that?'),
      f("Everybody knows that, they were watching, come on, he's been asking for you, the door's just under us."), f("Come and find me after, will you, I want to hear everything.")] },
  { id: 'o_lamp', giver: 'kade', on: 'visit', place: 'slope300', mark: 'slope300', back: 'kade', pay: 900, perDeath: 150, text: 'Bring back the lamp from the north slope', help: 'About 300 m down the seamount. It is still lit. Squid come to a light.', event: 'lampPack',
    intro: [k('[name]. There you are, come in, mind the floor, it\'s always wet.'), k("Victor Kade. I run the Station, for my sins, and that's Ellis, who won't say hello."), y('...', 'You wanted to see me.'),
      k('I did, yes. My crew watched you go into the water after that old man, and I watched you climb out of it an hour later looking perfectly well.'),
      k("Now I've lost 9 divers in that water in 12 years, [name], good ones, and not one of them climbed out."), y("I don't know what happened."),
      k("No, I don't expect you do. Nobody ever does, the first few times."),
      k("I'd like to give you some work. One of mine went down on the north slope at 300 m last year and never came back, and his lamp's still down there, I can see it on the scope. I'd like it fetched."), y('Why me?'),
      k("Because there's a reason he never came back, and I think it won't matter to you.")],
    outro: (s) => [k('Thank you, [name], really.'), k('How many times was it?'), y('How many times was what?', s.stepDeaths ? `${s.stepDeaths}.` : 'None.'),
      k("That you died, fetching it. I'm only curious."), k('Does it hurt? When it happens, I mean, or is it more like falling asleep?'), y('It hurts.', '*say nothing*'), k('Yes. I thought it might.')] },
  { id: 'o_favour', giver: 'finn', on: 'none', mark: 'village', back: 'june', text: "Take Finn's pay to his sister June", help: 'The house with the blue door, in the village on the island.',
    intro: [f('Well? What did he want? Did he do the thing where he says your name a lot?'), y('He asked if dying hurts.'), f('Oh, he asks everybody that, he asked me my first week and I said how would I know.'),
      f("Listen, can I ask you something, and it's fine if not. My sister's in the village, June, she looks after our mum, and she won't take my pay off me because of who I work for."),
      f("She might take it off you, though. Would you? It's the house with the blue door."), y("I'll take it."), f("You're a good person, I mean that, I don't even know you.")],
    outro: [j("If you're selling something, I haven't any money, and if you're from the Station you can turn round."), y('Finn sent this.'), j('Did he.'), j("Oh. You're one."), y('One what?'),
      j("You've a look, when you've died a few times. I had it. A wakeling, that's the word, has nobody told you?"), y("Margaret wouldn't say."),
      j("No, she wouldn't, she didn't tell me either, I had to hear it from a man in a tent."),
      j("The sea can't keep you, that's all it means. It kills you and you wake up, and you can do that as many times as you like until you're old."), y("You're one too."),
      j("I was. I mean, I am, you don't stop being it, I just stopped going in. It hurts every time, and I've a mother who needs her dinner, and I wanted to be somebody who could just get on with a Tuesday."),
      j("Tell him thank you. And tell him to be careful round that man, he won't listen, but tell him.")] },
  { id: 'o_dontsay', on: 'none', back: 'finn', text: 'Go back to Finn', help: "On the Station's landing.",
    outro: [y('She took it. She says be careful.'), f('She always says that.'),
      f("Can I tell you something, though, and you didn't hear it from me? Those helmets on his shelf, the ones with the names. He doesn't send people down to fetch things. I mean he does, but it's not about the things."), y("What's it about?"),
      f("He's waiting to see who comes back. That's all any of us are for, I worked that out in my second week, I just haven't thought of anywhere else to go."), f("Don't say I said. Please.")] },
  { id: 'o_recorder', giver: 'kade', on: 'visit', place: 'ledge700', mark: 'ledge700', back: 'kade', pay: 2200, text: 'Bring up the recorder from the east face', help: 'A ledge at about 700 m. Something is down there.', event: 'thingNear',
    intro: [k("[name], good. I've another, if you're willing, and it's further down."), k("A woman of mine went off the east face at 700 m, 3 years ago now, and she was carrying a recorder. I'd very much like to hear what's on it."), y('What happened to her?'),
      k("The same thing that happened to you and the old man, I should think. Only she didn't have your gift.")],
    outro: [k("There. Do you hear it? That's as close as anyone's got it on a recording."), k("You've heard it, and you're standing here. I've heard it twice in 12 years and I've not put a foot in the water since."), y('Why not?'),
      k("Because I'd only get the one go, [name]. You get as many as you like.")] },
  // ---- Two sides
  { id: 'o_feed', giver: 'pryce', on: 'flag', flag: 'feedDone', mark: 'feeding', back: (s) => (s.feedTo === 'dave' ? 'dave' : 'pryce'), pay: 1800, event: 'intercept',
    text: (s) => (s.feedTo === 'dave' ? "Don't deliver the feed. Bring the crate to Dave's Haul" : 'Take the feed to the feeding ground'), help: (s) => (s.feedTo === 'dave' ? "Dave's Haul, about 1,200 m, on the seamount's flank." : 'A ledge of pale rock at about 600 m, down the wall west of the Academy. Be there on the hour.'),
    intro: [p("Don't shine that at them, please, they find it rude."), y('They find it rude?'), p("They've said so. Well, they've made it clear, which with a squid is much the same thing."),
      p("Pryce, I'm head of the Academy. We look after them, we have for 40 years, and in return they leave us alone, which I'm told is more than anyone else can say."), y('Look after them how?'),
      p("We feed them. Every third day, a crate of krill at the feeding ground, on the hour. They're very particular about the hour."),
      p("I'm a pair of hands short this week. Would you take it down? I'll mark it, and for heaven's sake don't be late.")],
    outro: (s) => (s.feedTo === 'dave' ? [d("There you are! Put it anywhere."), d("They'll be up by midnight, hungry and cross, and we'll have forty of them by morning. Pryce'll never know it was you. Well, he'll know. He won't be able to prove it.")]
      : [p('On the hour?'), y('On the hour.'), p("Good, good. Did the big one look at you? She does that. She's deciding.")]) },
  { id: 'o_heard', on: 'none', back: 'margaret', text: 'Go back to Margaret', help: 'She is at her hut.',
    outro: (s) => [m(s.feedTo === 'dave' ? "I hear you've been carrying Pryce's crate to Dave." : "I hear you've been running errands for Pryce."), y('How do you know that?'), m("It's a small sea."),
      m("Squid don't want looking after and they don't want hunting, they want leaving alone, and there's two whole camps down there who can't get that into their heads."), y('Which side are you on?'),
      m("I'm on the side of my pots."), m('How deep have you been?'), y(`${Math.round(s.deepest || 0).toLocaleString('en-US')} m.`)] },
  { id: 'o_gun', giver: 'dave', on: 'flag', flag: 'ridgeClear', mark: 'ridge', back: 'dave', pay: 2600, event: 'ridgeFight', text: 'Clear the squid from the ridge with the Squid Gun 2000', help: 'About 900 m. Aim at a squid and tap it. They come to a light.',
    intro: [d("Now, I'm going to show you something, and I want you to act impressed."), d("The Squid Gun 2000. I built it. Well, I built the first 1,999 as well, but they didn't work."),
      d("You point it at a squid, you pull that, and it does the rest. There's a pack been working the ridge and I've two lads who'll go with you. Take it. I want it back.")],
    outro: [d('And? Go on. Say it.'), y('It works.', '...'), d('It works! It works. Give it here.')] },
  { id: 'o_count', giver: 'pryce', on: 'flag', flag: 'counted', mark: 'feeding', back: 'pryce', pay: 2000, event: 'countDark', text: 'Count the squid at the feeding ground, with your lamp off', help: 'Wait there in the dark. They will not come near a light they do not know.',
    intro: [p("You've been down at the Haul. No, don't tell me, I can smell the grease on you."),
      p("I want them counted. There are fewer every week and Dave swears blind it isn't him. Go down to the feeding ground and count what comes, and do it with your lamp off, they won't come near a light they don't know.")],
    outro: [y('31.'), p('31. It was 60 in the spring.'), p("They know, you understand. They know somebody's been taking them, and they know we've known about Dave for years and never done a thing. I'd not blame them for wondering whose side we're on.")] },
  { id: 'o_crab', giver: 'crab', on: 'visit', place: 'kelp', mark: 'crabledge', back: 'crab', pay: 300, text: 'Bring the crab a shell from the reef', help: 'A big whelk shell lies in the kelp near where the timber was.',
    intro: [c('Occupied.'), y('Whose helmet is that?'), c('Mine.'), y('Before you.'), c('A woman threw it off the landing. Years back. She was crying. I didn\'t ask.'), c("It leaks. I'd move, if somebody brought me something better.")],
    outro: [c('Too cold.'), c("I'll stay. It's got a view.")] },
  { id: 'o_together', giver: 'kade', on: 'flag', flag: 'markerOn', mark: 'lip1000', back: 'finn', pay: 3000, event: 'finnDive', text: 'Turn the marker back on at 1,000 m, with Finn', help: 'On the lip of the trench. He is coming with you.',
    intro: [k("[name]. I'd like you to take Finn down with you this time. There's a marker of mine at the lip of the trench, 1,000 m, and it wants turning back on."), y('Why Finn?'),
      k("Because he's never been below 500, and I'd like to see how he does.")],
    outro: [f("I keep hearing it. I'm not, I know I'm not, it's just in my head now."), f("He was pleased. Did you see him? He shook my hand. He's never shaken my hand."), y('You should leave.'),
      f("And go where? It's a sea, you can't leave a sea."), f("Would you stay a bit? You don't have to say anything."), y('*stay*'), f("Thanks. Go on, I'm all right.")] },
  { id: 'o_marker', giver: 'kade', on: 'visit', place: 'landing', back: null, text: "Go to Finn on the landing", help: 'Victor Kade has sent him down alone.', after: 'finnGone',
    intro: [k("That marker's gone out again, would you believe. I've sent Finn down to see to it, he knows the way now."), y('On his own?'), k('He was keen to go.')] },
  { id: 'o_telljune', on: 'none', mark: 'village', back: 'june', text: 'Tell June', help: 'The house with the blue door.',
    outro: [j('No.'), y('He died.', 'Kade sent him down alone.'), j('No, he... no.'), j('How deep.'), y('1,000 m.'), j("He'd never been below 500. I told him. I told him what that man was for."), j("Go away now, please. I've to tell my mother.")] },
  // ---- The Academy
  { id: 'o_crate2', giver: 'pryce', on: 'visit', place: 'feeding', mark: 'feeding', back: null, text: 'Take the feed to the feeding ground', help: 'On the hour, as before.', after: 'ruin',
    intro: [p("I heard about the boy. I'm sorry. Victor Kade's a menace, I've said so for years, in writing."),
      p("Would you take the feed down? I'd go myself, only I don't like to leave the place just now. They've been sitting outside the glass all morning, not doing anything. Just sitting.")] },
  { id: 'o_ruins', on: 'visit', place: 'academy', mark: 'academy', back: null, text: 'Nothing came. Go back to the Academy', help: 'Above the feeding ground.', after: 'note' },
  { id: 'o_haul', on: 'none', mark: 'dave', back: 'dave', text: "Go to Dave's Haul", help: 'The note said: come to the Haul, and don\'t bring anybody.',
    outro: [y('What did you do?'), d("Me? I pulled eleven of them out of the water, that's what I did, half drowned and one of them still clutching a clipboard."),
      p('They came through the glass. All of them, at once. 40 years.'), p("I'd fed the big one by hand. By hand!"), y('Why?'),
      p("Because they'd had enough of us, I suppose. We knew about him and we did nothing, and they're not stupid."), d("So we've had a talk, me and the Professor, and we've come to an understanding."),
      p("We're Hunters now."), d("They're Hunters now! Look at that. Somebody show him which end of the hook.")] },
  { id: 'o_defend', giver: 'dave', on: 'flag', flag: 'haulHeld', back: 'dave', pay: 4000, event: 'haulFight', text: 'Hold the Haul', help: 'They come in three waves. Tap a squid to fire.',
    intro: [d("They'll come here next, they're not daft, they know where I live."), d('Here. And I want it back.')],
    outro: [d("That's the lot. That's the lot! Is anybody dead? Pryce, are you dead?"), p("I don't believe so."), d('Then that went well.')] },
  { id: 'o_bigone', giver: 'dave', on: 'flag', flag: 'mouthClear', mark: 'mouth', back: 'dave', pay: 6000, event: 'mouthFight', text: 'Break the pack at the mouth of the trench', help: 'About 1,500 m. The big one is with them.',
    intro: [d("They're holding the mouth of the trench now, which they've never done, and the big one's with them."), p("She's the one who decided. If she goes, the rest will scatter. I'm almost certain."), d("He's almost certain. That'll do me. Take the gun.")],
    outro: [d("Well, that's opened that up.")] },
  { id: 'o_howdeep', on: 'none', back: 'margaret', text: 'Go back to Margaret', help: 'She is at her hut.',
    outro: [m("I hear there's no Academy."), y('The squid broke it.'), m("Of course they did. 40 years of somebody telling you what time dinner is."), m('And the boy.'), y('Kade sent him down alone.'),
      m('I know what Victor Kade did.'), m('How deep does that trench go, do you know?'), y('No.'), m("3,000 m, give or take. Go to the bottom of it and come and see me."), y('Why?'), m("Because I've asked.")] },
  // ---- The word
  { id: 'o_bottom', on: 'depth', need: 3000, mark: 'mouth', back: 'margaret', text: 'Reach 3,000 m', help: 'The trench, past its mouth. Then go back to Margaret.',
    outro: [m("That's the bottom, all right."), m("There's been 4 like you since I came here, and not one of them got below 2,000 m. One of them's in the village now, hanging out washing."), y('June.'),
      m('June. She was the best of them, and she stopped at 1,400.'), m('Come in, then. Mind the charts.'),
      m("There's a cave in the far western wall, and there's something in it that's older than I am, which is saying something."), m("I found it 30 years ago. I've told nobody. It keeps things, things off the dead mostly, and it'll trade."),
      m("It has one thing it won't trade for anything. A stone, white, about so big, for hearing with. With that stone a person could hear what's in all that static the old fools on the beach sit listening to, and what's in the static is the way out of here."), y('How do I get it?'),
      m("You say a word to it. One word, I worked it out years back, it took me most of a winter."), m('Hatchetfih.'), y('Hatchetfih?'), m("Don't say it twice. Go on, go, before I think better of it.")] },
  { id: 'o_ambush', on: 'flag', flag: 'ambushed', mark: 'cave', back: 'margaret', text: (s) => (s.ambushed ? 'Go back to Margaret' : 'Take the word to the cave in the far wall'), help: 'West, past the Shoals.', event: 'ambush',
    outro: (s) => (s.sold ? [m("You're back quick. Did you get it?"), y('No.'), m('Why not.'), y('They were waiting. I sold it.', '*say nothing*'), m('I see.'), m("What did I tell you? What was the word?"), y('Hatchetfih.'),
        m("Did I say Hatchetfih. Well. It's not Hatchetfih, as it happens, I said it wrong."), y('What is it?'), m('No.')]
      : [m("You're back quick. Did you get it?"), y('No. They were waiting for me.'), m('Who was.'), y("Ellis. Kade's crew. They heard you."), m('In my own hut.'), y("They've got the word. They'll be at the cave by now."),
        m('What did I tell you?'), y('Hatchetfih.'), m('Did I say Hatchetfih?'), y('*nod along*'), m("It's hatchetfish."), y('...'), m("Well, I'd never said it out loud before. It's a spelling mistake, more or less."),
        m("They'll be stood in that cave saying Hatchetfih at it till their air runs out. Go on. Hatchetfish. And don't dawdle.")]) },
  // ---- If you refused
  { id: 'o_oldone', cond: (s) => !s.sold, on: 'flag', flag: 'robbed', mark: 'cave', back: null, text: 'Say the word to the Old One', help: 'The cave in the far western wall, at 1,800 m.', event: 'caveGood' },
  // ---- If you sold it
  { id: 'o_ask', cond: (s) => !!s.sold, giver: 'kade', on: 'flag', flag: 'cageDropped', mark: 'cage', back: null, text: 'Go to the cage under the Station', help: 'Victor Kade is waiting there, in his submarine.', event: 'cageMargaret',
    intro: [k("[name]. Sit down. I've had Ellis on the radio from that cave for an hour, and he's said your word at it 200 times."), k("So either you've sold me a bad word, which I don't think you'd do, or she gave you one."), y('She said it wrong.'),
      k("Did she. And now she won't say it right."), k("Well. Then I think we'll have to go and ask her properly, and I'd like you there, because she won't believe it's serious unless you are."), y('What are you going to do?', 'No.'),
      k("You took my money, [name]. I'm going to ask. That's all. Come along.")] },
  { id: 'o_oldoneB', cond: (s) => !!s.sold, on: 'flag', flag: 'caged', mark: 'cave', back: null, text: 'Take the word to the Old One', help: 'The cave in the far western wall, at 1,800 m.', event: 'caveDark' },
  // ---- The radio
  { id: 'o_radio', on: 'none', mark: 'village', back: 'listener', text: 'Go to the radio', help: "The oldest tent on the island's shore.",
    outro: (s) => [l("Somebody's been through. An hour back. She went quiet, and then she went like that, and she's never gone like that in my lifetime."), y('Victor Kade.'),
      l("I don't know names. Somebody with a stone. It's open now, though, that's the thing, it's stood open, anybody could walk through who knew the way down."),
      j("I come every night. Since Finn. I don't know why, I just... I thought if anybody was going to be on the other end of that thing."), y('He died, June.'), j('So did I. Eleven times.'),
      f('...hello? Is that... can anybody...'), f("I don't know where this is. It's not dark. I woke up and it wasn't dark."), y('Finn.', 'Where are you?'),
      f("[name]? Is that you? Oh, thank God. Listen, there's somebody else here now, he came through just now, I saw the light. He's calling my name."), f("He sounds really pleased to see me. Why does he sound so pleased?"),
      j("He woke up. He's one of us and he never knew, and that man's been looking for one for 12 years."), j("He'll kill him. You know he will. He can't stand that it was Finn."), y('Come with me.'),
      j("I can't. I've my mother, and I've not been under 10 m in 6 years, I'd be dead before the bottom and I'd keep being dead all the way down."), j('Please. I know what I\'m asking. I know exactly what it is.'), y("I'll go.", '*nod along*'),
      ...(s.sold ? [] : [m("I said don't let him go alone, and you've let him go alone."), m("Well, go on. I'll leave your depths up.")])] },
  { id: 'o_after', on: 'none', back: null, text: 'Go after Finn', help: 'The Hunt for Kade arrives in a future update.', after: 'part2' },
];
// what is said between the steps, by events (js/origins.js plays them)
export const SCENES = {
  ossieDrop: [o('Oh no.')],
  ossieDive: [o("What's that?")],
  intercept: [d('Hold up, hold up, is that Pryce\'s crate?'), y("It's the feed."), d("It's the feed, he says! Listen, I'm Dave, these are mine, we're the Hunters, you'll have heard of us and it'll all have been bad."),
    d("Here's a thought. You don't take that down, you bring it to me instead, and I'll give you three times what he's paying, and the squid go hungry for one night. That's all. One night."), y('Why?', 'What happens if they go hungry?'),
    d("They come up looking for it, don't they, and we're waiting. It's not complicated, I'm not a complicated man."), ['y!', ['All right.', 'feedTo', 'dave'], ['No.', 'feedTo', 'pryce']]],
  interceptNo: [d("Fair enough, no hard feelings, well, some, but I'll get over it.")],
  finnDown: [f("Is it always this dark? I mean obviously it is, I just didn't think it'd be this dark."), f("June used to do this, you know. She was good. She won't talk about it."), f("What's it like, then? Waking up after?"), y('Like being late for something.', 'It hurts.'), f("I'd be no good at it. I can't even get up for breakfast.")],
  finnMarker: [f("What's that?"), f('No, I mean it, what is that, is that the Station?'), y('Go up.', '*point up*')],
  note: ['Come to the Haul, and don\'t bring anybody. D.'],
  ambush: [e("That's far enough."), y('Ellis.'), e("Victor Kade's compliments. He'd like the word she gave you."), y('What word?'),
    e("The one she said in her hut twenty minutes ago. We've had a line on that hut for 3 years, [name], it's the first interesting thing she's ever said in it."),
    e("He'll pay $10,000,000. That's the easy way. I'm told to say there's also a hard way, and I'd rather not."), ['y!', ['Hatchetfih.', 'sold', true], ['No.', 'sold', false]]],
  ambushNo: [e("No. Well. I'm sorry about this.")],
  caveGood: [e('Hatchetfih. Hatchetfih. Hatchet... fih.'), y('Hatchetfish.')],
  caveRob: [e('Hatchetfish. Of course it is.'), e("I'll need that, [name]."), y('No.', '*say nothing*'), e("I know. I'm sorry. I did say I'd rather not.")],
  cage: [k('Margaret. You know why we\'re here, and you know I\'d much rather not be.'), m("Victor Kade. You've got taller, or the window's got lower."), k('One word, and Ellis opens the door, and you\'re home by dark.'),
    m("You're a disappointment, you know. I thought you were the one. I chalked your depths."), y('...', "I'm sorry."), m('Yes, well.'), m("It's hatchetfish. There. You'd have got it out of somebody in the end, and I'd as soon it was me."), k('Thank you, Margaret.'),
    m("Don't thank me. And don't let him go alone, [name], whatever else you do.")],
  caveDark: [y('Hatchetfish.')],
  betrayed: [k('Well done, [name]. Really. Ellis will take it from here.'), y("You said I'd go with you."), k("Did I? I don't think I did. I think you hoped it."),
    k("I've waited 12 years to be what you are, and you've had it for nothing and never once been grateful."), k("I'm going through. You can stay and think about that.")],
  crabEnd: [c("You're going somewhere."), y('Yes.'), c("Take the house. I'll ride.")],
};
// a visit with nothing new: one line, the next each time
export const IDLE = {
  margaret: ["Don't stand there dripping on my pots.", 'The slate hasn\'t changed.', "I've work to do, if you haven't."],
  kade: ['Always a pleasure, [name].', "You look tired. Good tired, I hope."], finn: ['Still here. Obviously.', 'Bring news. Any news.'],
  june: ["I've washing to hang."], pryce: ["Mind the glass."], dave: ['Shut the hatch.', "Don't touch that."], crab: ['Occupied.'], listener: ["She's quiet today."], ossie: ["I've paid the mooring."],
};
export const STORY_IDS = new Set(STORY.map((s) => s.id));
export const storyStep = (id) => STORY.find((s) => s.id === id);
export const storyOf = (P) => { const s = P.story || (P.story = {}); if (!s.taken) s.taken = {}; return s; };
export const val = (v, s) => (typeof v === 'function' ? v(s) : v);
// kept for the modules that still name them
export const CHOICE = {}, HOME = {}, TOKEN = ['', ''];
// the places a step can send him to (js/origins.js places them in the sea): where, how close counts, how deep at least
let PLACER = null; export const setPlacer = (fn) => { PLACER = fn; };
export function storyPlace(W, id) { return PLACER ? PLACER(W, id) : null; }
export function giverPlace(W, who) { return PLACER ? PLACER(W, '@' + who) : null; }
