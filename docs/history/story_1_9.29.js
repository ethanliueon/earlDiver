import { glyphs } from './hiero.js'; // (9.12.1)
// (9.29.0, owner) the revised script (js/story_v2.js) is played with ?story2 until the owner has read it
const V2 = typeof location !== 'undefined' && /[?&]story2\b/.test(location.search || '') ? await import('./story_v2.js') : null;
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
  ...(V2 ? V2.PEOPLE_V2 : {}), sid: { name: 'Sid', k: 'h' }, ansel: { name: 'Ansel', k: 't' }, parker: { name: 'Parker', k: 'q' }, /* (8.9.0, owner) the money behind Kade: he owns the boats and pays the divers; he speaks twice */ /* (8.5.0) a Hunter and one of the Academy's, in the squid fights */
};
export const WHO = Object.fromEntries(Object.entries(PEOPLE).map(([id, p]) => [p.k, id]));
export const CHAPTERS = {}; // the player sees no parts
// (9.12.1, owner: the plate tells the story) narration in the second person, the diver's own thought, and the Old One's
// line in hieroglyphs with what the diver understands of it (signs named in js/hiero.js)
const N = (t) => ['N', t], T = (t) => ['T', t], G = (t, ...signs) => ['G', t, glyphs(...signs)];
const m = (t, f) => (f ? ['m', t, f] : ['m', t]) /* (8.3.3) a second argument 'b' shows the speaker's other face for that line: Kade with the smile gone, Parker cold, and (8.9.0, owner) Margaret angry: her everyday face is now the one with her eyes down (main.js converse) */, o = (t) => ['o', t], k = (t, f) => (f ? ['k', t, f] : ['k', t]), e = (t, f) => (f ? ['e', t, f] : ['e', t]) /* 'r': a threat, the plate's line turns rust-red */, f = (t) => ['f', t], j = (t) => ['j', t], p = (t) => ['p', t], d = (t) => ['d', t], c = (t) => ['c', t], l = (t) => ['l', t], q = (t, f) => (f ? ['q', t, f] : ['q', t]), y = (...r) => ['y', ...r];
const money = (n) => '$' + Math.round(n).toLocaleString('en-US');

// (9.7.0, owner: "you don't talk in sentences... Disregard all lines... relook at every single line and think about
// coherency") every line written again as people really talk: whole sentences of mixed length that follow from the line
// before, each person's way of talking felt now and then rather than in every sentence (docs/ORIGINS_VOICE.md). What
// happens in the story, every choice and every flag is unchanged.
const STORY_1 = [
  // ---- Margaret (the reef; the thing is not in the world yet)
  { id: 'o_meet', giver: 'margaret', on: 'none', back: null, text: 'Speak to the diver under the boat', help: 'Straight down the anchor chain: a steel hut on the sand.',
    intro: [N("A woman is working by lamplight at the door of a round hut in the kelp."), m("Do you mind? You're right in my light, and it's the only lamp I've got down here."), m("So you're the one who answered the notice. I'd pictured somebody a bit bigger, but you'll have to do."), y('...', "I'm the one they sent."),
      m("That gear you're wearing came out of my locker. The tank, the fins, all of it."), m("It comes to $1,000, and until I've had the money, it's still mine."), y('*say nothing*', '$1,000?'),
      m("Yes, $1,000. There are fish all over this reef, and the door at the back of my boat buys them."), m("Catch a few, sell them, bring me the money. You'll get the hang of it."),
      m("One more thing. Trade at the hut's door all you like, but the inside is off limits."), y("What's in it?"), m("Nothing that's any of your business. It's off limits.")] },
  { id: 'o_1000', on: 'cash', need: 1000, back: 'margaret', pay: -1000, text: 'Pay Margaret $1,000', help: 'Catch fish, sell them at the door on her boat, and bring her the money.',
    outro: [m("Well. That's the gear paid for."), y("So we're even."), m("Not quite. That was the gear. You've had it a good while now, and there's interest on that."),
      m("Call it another $1,000."), y('$500?', '$1,000?'), m("No."),
      m("Look, I'll tell you what. I've got a pot down here with nothing to bait it, and no time to go fishing myself."), m("Bring me a mackerel, a decent one and alive, and I'll come down to $750."), y('Just one mackerel?'), m("Just the one. I'm baiting a pot, not opening a shop.")] },
  { id: 'o_mackerel', on: 'catchSp', sids: [51], back: 'margaret', owed: 750, text: 'Bring Margaret one mackerel, alive', help: 'An Atlantic mackerel off the reef, in your net, alive.',
    outro: [m("That's about the smallest one out there, isn't it?"), m("Still, a deal's a deal. That's $750."), y('$500?'), m("You don't stop, do you."),
      m("Fine. You see the near leg on the hut? It's been rotten for ages, and the whole thing sits crooked on it."),
      m("There's a length of timber jammed in the kelp down the slope. I'll mark it for you."), m("Bring it back here and I'll think about $600.")] },
  { id: 'o_timber', on: 'visit', place: 'kelp', mark: 'kelp', back: 'margaret', owed: 600, text: "Bring the timber from the kelp", help: 'Down the slope west of the hut. Swim to it, then carry it back.',
    outro: [m("Hm. That'll hold."), m("$600, then."), y('$500?'), m("I heard you the first time."),
      m("My pot goes out by the outer buoy. Put it on the sand with its mouth to the current."), m("At the buoy, mind, not just somewhere near it. Fish aren't stupid."),
      m("Set it right and we'll call it $500. And after that I don't want to hear another number out of you.")] },
  { id: 'o_pot', on: 'visit', place: 'buoy', mark: 'buoy', back: 'margaret', owed: 500, text: "Set Margaret's pot at the outer buoy", help: 'The buoy down the slope. Take the pot to the sand under it.',
    outro: [m("Did you put its mouth to the current?"), y('Mouth to the current.', '...'), m("I'll know if you're lying to me. I always do."), m("All right. $500.")] },
  { id: 'o_500', on: 'cash', need: 500, back: 'margaret', pay: -500, text: 'Pay Margaret $500', help: 'The last of what you owe her. She says.',
    outro: [m("Well, that's that, then."), m("Except for the storage on the gear, and the use of my anchor chain. That comes to $100,000,000."), y('What?', "That's insane."),
      m("It's what it comes to. I'll put it on my slate."), m("You'll never manage it. That doesn't mean you don't owe it."), T("She means every cent of it.")], owed: 100000000 },
  { id: 'o_log', giver: 'margaret', on: 'visit', place: 'barge', mark: 'barge', back: null, text: "Go to Ossie's barge on the Shoals", help: 'West of the reef, out in open water. A rust-red barge.',
    intro: [m("If you're after work, I've got some. It pays what it pays."), m("I keep a log, and it's worth more to me than this boat."), m("Every dive I've made on this reef is in it, how deep I went and what I saw."), m("Ossie's got it."),
      m("He borrowed it to settle some argument about how deep the bank goes, and I never got it back."), m("I'd like it back before he starts propping a door open with it."), y('Where do I find him?'),
      m("Out on the Shoals, on that barge of his. I'll mark it on your chart."), m("And don't lend him anything.")] },
  { id: 'o_spanner', giver: 'ossie', on: 'visit', place: 'spanner', back: 'ossie', pay: 60, text: "Fetch Ossie's spanner from his anchor chain", help: 'It caught on the chain at 40 m, under the barge.',
    intro: [N("A rusty barge rides at anchor over the Shoals. A man in a cardigan watches you from the rail."), o("If she's sent you about the mooring, I've paid the mooring! I paid it ages ago!"), y("She wants her log back."), o("Her log. Ah. Yes. Well, the thing is, I haven't quite finished with it."),
      o("Tell you what, though. My good spanner went over the side."), o("It's caught on the anchor chain, right under us. I can see it from up here when the sun's right!"), y("Why don't you get it?"),
      o("I don't go in."), o("Don't ask me why. It's a long, boring story, and I don't come out of it very well.")],
    outro: [o("That's her! Look at that, not a mark on her."), o("Right. I'll bring the log over myself, tomorrow. You tell her that from me!"), o("I'd like to see the look on her face.")] },
  { id: 'o_thursday', on: 'none', back: 'margaret', text: 'Tell Margaret what Ossie said', help: 'She is at her hut.',
    outro: [y('He says tomorrow.'), m("He's been saying tomorrow for months."), m("We'll see, won't we.")] },
  // ---- Ossie
  { id: 'o_thu2', giver: 'margaret', on: 'visit', place: 'barge', back: null, text: 'Bring Margaret her log', help: "It is on Ossie's barge.",
    intro: [m("He said tomorrow. That was days ago."), m("Go over there and get my log. And if he starts on about the mooring, just turn round and leave.")] },
  { id: 'o_ohno', giver: 'ossie', on: 'flag', flag: 'ossieGone', back: 'margaret', text: 'Bring Margaret her log', help: "It is on Ossie's barge.", event: 'ossieDrop',
    intro: [o("I know, I know. Tomorrow."), o("I was going to row it over, honestly I was. And then I thought, what do I even say to her? So I didn't."), y("I'll take it to her."),
      o("Yes. You take it. And tell her I... no. Don't tell her anything."), o("Here you go.")],
    outro: (s) => [m("Where's my log?"), s.followed ? y('We were attacked. He died.', "Something came. I don't know what.") : y("He went in after it. He didn't come up.", 'There was a creature down there.'),
      m(s.followed ? "Attacked? Ossie doesn't go in the water." : "Ossie doesn't go in the water."), y('He went in.'), m("He hasn't been in the water for years. He wouldn't put his hand in to rinse a cup."),
      m("He heard something once, out past the bank. He came up and sold his gear that same week."), y('What did he hear?'), m("He never said, and I never asked. That was how we did things."),
      /* (9.12.0, owner: "You've died on my reef" was bad) she learns what the diver is here: she saw it happen */
      ...(s.followed ? [m("I saw you go down after him. You didn't come up."), N("She looks at you as if she's seeing a ghost.")] : [m("I've seen you go under out there and not come up. More than once."), m("And every time, there you are on my deck the next morning.")]),
      y('*say nothing*', "I don't know how."), m("...And here you are."), m("Don't you ever do that again. Who'd pay me?"),
      m("There's a word for what you are. I'm not going to be the one who tells you it."),
      m("Go west, past the Shoals. There's a man out there called Victor Kade, and he'll want to meet you."), m("That isn't a compliment.")] },
  // ---- The Station
  { id: 'o_finn', on: 'visit', place: 'landing', mark: 'station', back: 'finn', text: 'Go west to Station 7', help: 'The tower on the seamount. Somebody is sitting on its landing.',
    outro: [N("A young man is welding on the landing under the Station. He drops his torch when he sees you."), f("You're real? Oh, thank God! Say something, anything. I haven't had anybody to talk to in weeks!"), y('Weeks?', '...'),
      f("I'm Victor Kade's diver. I sit out here until he wants something fetched."), f("And he hasn't wanted anything fetched in ages."),
      f("I'm Finn, by the way! You're the one from the reef, aren't you? The one who went down after the old man?"), y('How do you know that?'),
      f("Everybody knows! They were all watching it on the scope."), f("Come on, he's been asking for you. The door's just under us."), f("Come and find me after, will you? I want to hear everything.")] },
  { id: 'o_lamp', giver: 'kade', on: 'visit', place: 'slope300', mark: 'slope300', back: 'kade', pay: 900, perDeath: 150, text: 'Bring back the lamp from the north slope', help: 'About 300 m down the seamount. It is still lit. Squid come to a light.', event: 'lampPack',
    intro: [N("Inside the Station it is warm and dry, and it smells of coffee. A man in black stands at the big window."), k("[name]! There you are. Come in, come in. Mind the floor, it's always wet."), k("I'm Victor Kade. I run the Station, for my sins."), k("That's Ellis. He won't say hello, so don't take it personally."), k("And that's Parker, at the back. He doesn't like new people. Or old ones, if I'm honest."), y('...', 'You wanted to see me.'),
      k("I did, yes. My crew watched you go into the water after that old man."), k("And then I watched you climb out of it an hour later, looking perfectly well."),
      k("I've lost nine divers in that water in twelve years, [name]. Good ones, all of them."), k("Not one of them climbed back out."), y("I don't know what happened."),
      k("No, I don't expect you do. Nobody does, the first few times."),
      k("I'd like to give you some work, [name]."), k("One of my divers went down the north slope a while back, to 300 m. He never came back."), k("His lamp's still burning down there. I can see it on the scope, and I'd very much like it fetched."), y('Why me?'),
      k("Because there's a reason he never came back, [name]. And I don't think it will matter to you.")],
    outro: (s) => [k("Thank you, [name]. Really."), k("How many times was it?"), y('How many times was what?', s.stepDeaths ? (s.stepDeaths === 1 ? 'Once.' : s.stepDeaths === 2 ? 'Twice.' : `${s.stepDeaths} times.`) : 'Not once.'),
      k("That you died, fetching it. I'm only curious."), k("Does it hurt, when it happens? Or is it more like falling asleep?"), y('It hurts.', '*say nothing*'), k("Yes. I thought it might.")] },
  { id: 'o_favour', giver: 'finn', on: 'none', mark: 'village', back: 'june', text: "Take Finn's pay to his sister June", help: 'The house with the blue door, in the village on the island.',
    intro: [f("Well? What did he want? Did he do the thing where he keeps saying your name?"), y('He asked if dying hurts.'), f("Oh, he asks everybody that! He asked me in my first week. I said, how would I know?"),
      f("Listen, can I ask you a favour? It's fine if you say no."), f("My sister June keeps the shipyard by the Margaret. You'll have met her."),
      f("She won't take my pay off me, because of who I work for. But she might take it from you."), f("She'll be at home now, on the island, with our mum. The house with the blue door."), y("I'll take it."), f("You're a good person. I mean that, and I don't even know you!")],
    outro: [j("If you're selling something, I haven't got any money. And if you're from the Station, you can turn round."), y('Finn sent this.'), j("Did he."), j("Oh. You're one, aren't you?"), y('One of what?'),
      j("You get a look about you when you've died a few times. I had it too."), j("Wakeling. That's the word for it. Has nobody told you?"), y("Margaret wouldn't say."),
      j("No, she wouldn't. She never told me either. I had to hear it from an old man in a tent."),
      j("All it means is that the sea can't keep you. It kills you, and you wake up again."), j("As many times as it likes, until you're old."), y("You're one too."),
      j("I was. I still am, I suppose. You don't stop being one; I just stopped going in."), j("It hurts, every time. And I've got a mother who needs her dinner."), j("I wanted to be somebody who could just get on with an ordinary day."),
      j("Tell Finn thank you. And tell him to be careful round that man. He won't listen, but tell him anyway.")] },
  { id: 'o_dontsay', on: 'none', back: 'finn', text: 'Go back to Finn', help: "On the Station's landing.",
    outro: [y('She took it. She says be careful.'), f("She always says that."),
      f("Can I tell you something? You didn't hear it from me."), f("You know the helmets on his shelf, with the names on? They were all his divers."), f("He doesn't really send people down to fetch things. Well, he does, but it isn't about the things."), y("What's it about, then?"),
      f("He doesn't need those things fetched. He sends divers down to see if any of them comes back from the dead."), f("I worked that out in my second week. I just haven't thought of anywhere else to go."), f("Please don't tell him I said.")] },
  { id: 'o_recorder', giver: 'kade', on: 'visit', place: 'ledge700', mark: 'ledge700', back: 'kade', pay: 2200, text: 'Bring up the recorder from the east face', help: 'A ledge at about 700 m. Something is down there.', event: 'thingNear',
    intro: [k("[name], good! I've another job, if you're willing. A little further down this time."), k("One of my divers went off the east face a few years ago, at 700 m. She was carrying a recorder."), k("I'd very much like to hear what's on it."), y('What happened to her?'),
      k("The same thing that happened to you and the old man, I should think. Only she didn't have your gift.")],
    outro: [k("There. Do you hear it?"), k("That's as close as anybody has ever got it on a recording."), k("You've heard it, and here you are. I've heard it twice in twelve years, and I haven't put a foot in the water since."), y('Why not?'),
      k("Because I'd only get the one go, [name]. You get as many as you like.")] },
  // ---- Two sides
  { id: 'o_feed', giver: 'pryce', on: 'flag', flag: 'feedDone', mark: 'feeding', back: (s) => (s.feedTo === 'dave' ? 'dave' : 'pryce'), pay: 1800, event: 'intercept',
    text: (s) => (s.feedTo === 'dave' ? "Don't deliver the feed. Bring the crate to Dave's Haul" : 'Take the feed to the feeding ground'), help: (s) => (s.feedTo === 'dave' ? "Dave's Haul, about 1,200 m, on the seamount's flank." : 'A ledge of pale rock at about 600 m, down the wall west of the Academy. Be there on the hour.'),
    intro: [N("Squid hang in the water around the Academy's glass domes, dozens of them, perfectly still."), p("Don't shine that at them, please! They find it rude."), y('They find it rude?'), p("They've told us so. Well, they've made it clear, which with a squid comes to much the same thing."),
      p("I'm Pryce, head of the Academy. We've looked after them for forty years, and in return they leave us alone."), p("Which is more than anybody else round here can say, I'm told."), y('How do you look after them?'),
      p("We feed them. A crate of krill at the feeding ground, every third day, on the hour."), p("They are very particular about the hour."),
      p("I'm a pair of hands short this week. Would you take the crate down for me? I'll mark the place."), p("And for heaven's sake, don't be late!")],
    outro: (s) => (s.feedTo === 'dave' ? [d("There you are! Put it down anywhere."), d("They'll be up by midnight, hungry and cross, and we'll have forty of them by morning!"), d("Pryce'll never know it was you. Well, he'll know. He just won't be able to prove it.")]
      : [p("On the hour?"), y('On the hour.'), p("Good, good. Did the big one look at you? She does that. She's deciding about you.")]) },
  { id: 'o_heard', on: 'none', back: 'margaret', text: 'Go back to Margaret', help: 'She is at her hut.',
    outro: (s) => [m(s.feedTo === 'dave' ? "I hear you've been carrying Pryce's crates to Dave." : "I hear you've been running errands for Pryce."), y('How do you know that?'), m("It's a small sea."),
      m("Squid don't want looking after, and they don't want hunting either. They want leaving alone."), m("There are two whole camps down there who can't get that into their heads."), y('Whose side are you on?'),
      m("I'm on the side of my pots."), m("How deep have you been, anyway?"), y(`${Math.round(s.deepest || 0).toLocaleString('en-US')} m.`), m("Hm. Keep at it.")] },
  { id: 'o_gun', giver: 'dave', on: 'flag', flag: 'ridgeClear', mark: 'ridge', back: 'dave', pay: 2600, event: 'ridgeFight', text: 'Clear the squid from the ridge with the Squid Gun 2000', help: 'About 900 m, with the Hunters. The big button fires at the nearest squid.',
    intro: [N("Dave is waiting outside his airlock with something long wrapped in oilcloth."), d("Right! I'm going to show you something, and I want you to act impressed."), d("The Squid Gun 2000! Built it myself. I built the first 1,999 as well, but they didn't work."),
      d("You point it at a squid, you pull that, and it does the rest."), d("There's a pack working the ridge, and I've got two lads who'll go down with you."), d("Take it. And I want it back!")],
    outro: [d("And? Go on, say it."), y('It works.', '...'), d("It works! Course it works. Now give it here.")] },
  { id: 'o_count', giver: 'pryce', on: 'flag', flag: 'counted', mark: 'feeding', back: 'pryce', pay: 2000, event: 'countDark', text: 'Count the squid at the feeding ground, with your lamp off', help: 'Wait there in the dark. They will not come near a light they do not know.',
    intro: [p("You've been down at the Haul. No, don't tell me; I can smell the grease on you from here."),
      p("I want them counted. There are fewer of them every week, and Dave swears blind it isn't him."), p("Go down to the feeding ground and count whatever comes."), p("Lamp off, please. They won't come near a light they don't know.")],
    outro: [y('I counted thirty-one.'), p("Thirty-one? There used to be sixty of them."), p("They know, you understand. They know somebody is taking them."), p("And they know we've known about Dave for years and never done a thing about it."), p("I wouldn't blame them for wondering whose side we're on.")] },
  { id: 'o_crab', giver: 'crab', on: 'visit', place: 'kelp', mark: 'crabledge', back: 'crab', pay: 300, text: 'Bring the crab a shell from the reef', help: 'A big whelk shell lies in the kelp near where the timber was.',
    intro: [N("A crab has moved into an old diving helmet on the ledge. It pulls its eyes in as you come close."), N("Words have been scratched into the sand around the helmet: “It leaks. Bring me something better.”"), T("Something here wants a new shell.")],
    outro: [N("The crab pokes the shell with one claw, then pulls back into its helmet."), T("It's staying. It must like the view.")] },
  { id: 'o_together', giver: 'kade', on: 'flag', flag: 'markerOn', mark: 'lip1000', back: 'finn', pay: 3000, event: 'finnDive', text: 'Turn the marker back on at 1,000 m, with Finn', help: 'On the lip of the trench. He is coming with you.',
    intro: [k("[name]. This time I'd like you to take Finn down with you."), k("There's a marker of mine on the lip of the trench, at 1,000 m. It wants switching back on."), y('Why Finn?'),
      k("Because he's never been below 500 m. I'd like to see how he does.")],
    outro: [f("I keep hearing it. I know it's not really there; it's just stuck in my head now."), f("He was pleased, though. Did you see? He shook my hand."), f("He's never shaken my hand before."), y('You should leave.'),
      f("And go where? It's the sea. You can't leave the sea."), f("Would you stay for a bit? You don't have to say anything."), y('*stay*'), f("Thanks. Go on, then. I'm all right.")] },
  { id: 'o_marker', giver: 'kade', on: 'visit', place: 'landing', back: null, text: "Go to Finn on the landing", help: 'Victor Kade has sent him down alone.', after: 'finnGone',
    intro: [k("That marker's gone out again, would you believe it? I've sent Finn down to see to it."), k("He knows the way now."), y('On his own?'), k("He was keen to go.")] },
  { id: 'o_telljune', on: 'none', mark: 'village', back: 'june', text: 'Tell June', help: 'The house with the blue door.',
    outro: [N("June opens the blue door before you knock. She looks at your face, and holds on to the frame."), j("Is it Finn?"), y('He died.', 'Kade sent him down alone.'), j("No. No, he...", 'b'), j("How deep?", 'b'), y('1,000 m.'), j("He'd never been below 500. I told him. I told him what that man was for!", 'b'), j("Go away now. Please. I have to tell my mother.", 'b')] },
  // ---- The Academy
  { id: 'o_crate2', giver: 'pryce', on: 'visit', place: 'feeding', mark: 'feeding', back: null, text: 'Take the feed to the feeding ground', help: 'On the hour, as before.', after: 'ruin',
    intro: [N("Pryce hasn't slept. Behind him the squid have come right up against the glass."), p("I heard about the boy. I'm sorry."), p("Victor Kade is a menace. I've said so for years, in writing."),
      p("Would you take the feed down today? I'd go myself, but I don't like to leave the place just now."), p("They've been sitting outside the glass all morning. Not doing anything; just sitting there.")] },
  { id: 'o_ruins', on: 'visit', place: 'academy', mark: 'academy', back: null, text: 'Nothing came. Go back to the Academy', help: 'Above the feeding ground.', after: 'note' },
  { id: 'o_haul', on: 'none', mark: 'dave', back: 'dave', text: "Go to Dave's Haul", help: 'The note said: come to the Haul, and don\'t bring anybody.',
    outro: [N("The Haul is full of wet, frightened people in lab coats. Some of them are still holding their notebooks."), y('What happened to the Academy?'), d("They broke it, that's what!"), d("And I pulled eleven of them out of the water. Half drowned, and one still holding his clipboard."),
      p("They came through the glass. All of them, all at once. Forty years...", 'b'), p("I fed the big one by hand. By hand!", 'b'), y('Why would they do that?'),
      p("Because they'd had enough of us, I suppose. We knew about Dave and we did nothing. They're not stupid.", 'b'), d("So the Professor and I have had a little talk, and we've come to an understanding."),
      p("We're Hunters now.", 'b'), d("They're Hunters now! Look at that. Somebody show him which end of the hook to hold!")] },
  { id: 'o_defend', giver: 'dave', on: 'flag', flag: 'haulHeld', back: 'dave', pay: 4000, event: 'haulFight', text: 'Hold the Haul', help: 'Stay with the others. The big button fires at the nearest squid.',
    intro: [d("They'll come here next. They're not daft; they know where I live."), d("You'll want the gun again. Here. Try and bring it back in one piece!")],
    outro: [d("That's the lot. That's the lot! Is anybody dead? Pryce, are you dead?"), p("I don't believe so, no."), d("Then I'd call that a good day!")] },
  // (9.15.0, owner; docs/PLAN_TUNNEL.md) the tunnel chain, between holding the Haul and the trench's mouth: Kade's guards
  // close the water west of the Station after Finn; Margaret sells the way (or an errand); the door of living light; Pryce
  // reads it; Kade refuses; the old Listener will not say; Dave: "No permission needed. You just push harder."
  { id: 'o_blocked', giver: 'dave', on: 'flag', flag: 'turnedBack', mark: 'mouth', back: null, event: 'blockade', text: 'Go to the mouth of the trench', help: "Down the Station's west side, about 1,500 m.",
    intro: [d("Next job. The mouth of the trench, straight down the west side of the Station."), d("That's where they gather. I want to know how many before we go and say hello."), y('On my own?'), d("Only to look! Go on.")],
    outro: [N("Two divers from the Station come out of the dark, their lamps in your face."), e("That's far enough."), y('I need to get to the trench.'), e("Nobody goes past us. Not until we know what's out there."), y('Since when?'), e("Since the boy. We're investigating an incident."), e("Go home. I'm being nice about it.", 'r')] },
  { id: 'o_oldway', on: 'none', back: 'margaret', text: 'Ask Margaret for another way down', help: 'She is at her hut.',
    outro: [m("Kade's put a fence in the water, has he? He always did like a fence."), y('Is there another way down?'), m("There's an old way, under the rock. A tunnel, older than anybody's boat."), m("I know where it starts."), y('Where?'),
      m("For $300,000, I might remember."), y("That's a lot of money."), m("Then work it off. There are carved stones lying about on the old reef wall."), m("Bring me three of them and I'll sell them on. Either way suits me."),
      ['y!', ['*Pay her $300,000*', 'wayHow', 'pay'], ['*Find the stones*', 'wayHow', 'stones']]] },
  { id: 'o_waypay', cond: (s) => s.wayHow === 'pay', on: 'cash', need: 300000, pay: -300000, back: 'margaret', text: 'Pay Margaret $300,000', help: 'Her hut, under the boat.',
    outro: [m("That's more money than anybody's ever given me."), m("Below Dave's place there's a doorway in the rock. You'll know it when you see it."), m("It's closed. It's always been closed. Nobody's ever got through it."), y('Then what did I pay for?'), m("Where it is. You didn't ask how to open it.")] },
  { id: 'o_stones', cond: (s) => s.wayHow !== 'pay', on: 'flag', flag: 'stonesFound', mark: 'stones', back: 'margaret', event: 'stones', text: 'Find three carved stones for Margaret',
    help: 'On the old reef wall west of her hut, 60 to 120 m down.', helpFn: (s) => `${Math.min(3, s.stonesN || 0)} of 3 found. On the old reef wall west of her hut, 60 to 120 m down.`,
    outro: [m("Oh, these are lovely. Somebody will pay a fortune for these."), m("Below Dave's place there's a doorway in the rock. You'll know it when you see it."), m("It's closed. It's always been closed. Nobody's ever got through it."), y('Then why send me after stones?'), m("Because you asked where it was. You didn't ask how to open it.")] },
  { id: 'o_door', on: 'flag', flag: 'doorSeen', mark: 'door', back: null, event: 'door', text: "Find the doorway below Dave's Haul", help: 'In the rock under the Haul, about 1,300 m down.',
    outro: [N("A doorway is cut into the rock. Across it hangs a skin of blue light, with signs moving in it."), N("You push into it. It stretches, holds, and throws you back."), T("Somebody wrote on it. Pryce might read it."), N("You take a photograph of the signs.")] },
  { id: 'o_read', on: 'none', back: 'dave', text: 'Show Pryce the photograph', help: "He lives at Dave's Haul now.",
    outro: [p("May I? Oh. Oh, that's very old."), p("Most of it is a name. The rest says the way is shut without its guardian's leave."), y('Whose leave?'), p("It doesn't say. Guardian, keeper, warden... It's the same sign for all of them."), d("Ask Margaret. She knows everything that costs money.")] },
  { id: 'o_guardian', on: 'none', back: 'margaret', text: 'Tell Margaret what the signs say', help: 'Her hut, under the boat.',
    outro: [m("Its guardian's leave? Then it won't work. I told you nobody gets through it."), y('You knew.'), m("I knew where it was. That's what you paid for."), m("If anybody knows about guardians, it's Victor Kade. He reads more than he lets on.")] },
  { id: 'o_kadeno', on: 'none', back: 'kade', text: 'Ask Victor Kade about the doorway', help: 'In the Station.',
    outro: [k("A door under the rock, and you want my help with it."), y('Who is its guardian?'), k("I've no idea, and I've no interest."), N("Behind him, one of the crew mutters something about the old man on the island, the one who listens."),
      k("Nobody asked you.", 'b'), k("If that old man starts talking to anybody, I'll take care of him. Remember that.", 'r')] },
  { id: 'o_listen', on: 'none', back: 'listener', text: 'Speak to the old Listener', help: 'His tent on the island.',
    outro: [l("You've come about the door."), y('Kade says you know its guardian.'), l("Kade says a great many things."), l("I can't tell you. He'd know I had."),
      ['y!', ['*Push him*', 'pushedOld', true, 'red'], ['*Leave him be*', 'pushedOld', false]], l("No. I've told you no."),
      N("An engine coughs behind you. A battered little sub noses up the beach with Dave at its window."), d("Leave the poor man alone! There's no guardian."), d("I went through that door forty years ago. No permission needed. You just push harder."),
      d("Everybody else gave up because it felt impossible. That's all it is."), d("Meet me at the door. I'll show you.")] },
  { id: 'o_push', on: 'flag', flag: 'doorOpen', mark: 'door', back: null, event: 'push', text: 'Push through the doorway', help: 'Below the Haul. Push harder than feels sensible.',
    intro: [d("Here it is. I've got things to do, so I'll leave you to it."), d("Push harder than feels sensible. Good luck!")],
    outro: [N("The light gives all at once, and closes again behind you."), T("I'm through.")] },
  { id: 'o_bigone', giver: 'dave', on: 'flag', flag: 'mouthClear', mark: 'mouth', back: 'dave', pay: 6000, event: 'mouthFight', text: 'Break the pack at the mouth of the trench', help: 'About 1,500 m. The big one is with them.',
    intro: [T("Every Hunter at the Haul is checking a gun."), d("They're holding the mouth of the trench now. They've never done that before."), d("And the big one's down there with them."), p("She's the one who decided all this. If she goes, the rest will scatter. I'm almost certain of it."), d("He's almost certain! That'll do for me. Take the gun.")],
    outro: (s) => [...(s.fightLost === 'mouth' ? [d("Thank you for your sacrifice. Again!")] : []), d("Well! That's opened that up."), d("You've been a big help to us, you know. Glad to have you aboard!"), d("About that gun."), y('You want it back.'), d("No. Keep it. Call it a token; it's yours.")] }, /* (8.7.0, owner) the gun was lent at the first fight; here it is given */
  { id: 'o_howdeep', on: 'none', back: 'margaret', text: 'Go back to Margaret', help: 'She is at her hut.',
    outro: [m("I hear there's no Academy any more."), y('The squid broke it.'), m("Of course they did. Forty years of somebody telling you what time dinner is."), m("And I heard about the boy."), y('Kade sent him down alone.'),
      m("I know what Victor Kade did."), m("How deep does that trench go? Do you know?"), y('No.'), m("About 3,000 m, give or take. Go to the bottom of it, then come back and see me."), y('Why?'), m("Because I've asked you to.")] },
  // ---- The word
  { id: 'o_bottom', on: 'depth', need: 3000, mark: 'mouth', back: 'margaret', text: 'Reach 3,000 m', help: 'The trench, past its mouth. Then go back to Margaret.',
    outro: [m("You've been to the bottom. I can see it on you."), m("There've been four like you since I came here. Not one of them got below 2,000 m."), m("One of them keeps the shipyard now."), y('June.'),
      m("June. She was the best of them, and she stopped at 1,400."),
      m("There's a cave in the far western wall. Something lives in it that's older than I am, which is saying something."), m("I found it thirty years ago, and I've never told anybody."), m("It keeps things. Things off the dead, mostly. And it will trade with you."),
      m("There's one thing it won't trade for anything: the hearstone."), m("A white stone, about so big. It's for hearing with."), m("You know the static those old fools on the beach sit and listen to? With that stone, you could hear what's in it."), m("And what's in it is the way out of here."), y('How do I get it?'),
      m("You show it a word. Just one. It took me years to work it out."), m("I'm not saying it out loud. Not out here."),
      N("She takes a piece of brown cloth out of her coat and holds it out to you."), ['y?', '*Open it*', '*Leave it*'], N("Written on it in charcoal, in her hand: “HATCHETFIH”."),
      m("Show that to the creature in the cave, and to nobody else."), T("What's that?"), ['E', 'watcher'], N("A small sub is slipping away from behind her hut."), m("...Go on. Before I think better of it.")] },
  { id: 'o_ambush', on: 'flag', flag: 'ambushed', mark: 'cave', back: (s) => (s.sold ? null : 'margaret'), text: (s) => (s.ambushed ? 'Go back to Margaret' : 'Take the word to the cave in the far wall'), help: 'West, past the Shoals.', event: 'ambush',
    outro: (s) => (s.sold ? [] : [m("You're back quick. Did you get it?"), y('No. They were waiting for me.'), m("Who was?"), y("Ellis. Kade's crew. They saw the cloth."), m("At my own door."), y('They offered $10,000,000. I said no.', 'They let me go.'),
        m("They let you go."), m("That's worse."), m("Give me that cloth."), N("She reads it and goes quiet."), m("I spelled it wrong. I'd never had to write it down before."),
        N("She crosses out the end of the word and writes it again: “HATCHETFISH”."), m("Go on. And keep looking behind you.")]) },
  // ---- (8.6.0, owner) If you sold it: the word does nothing, Kade sends him back to her, and what he tells her decides the rest
  { id: 'o_ask', cond: (s) => !!s.sold, giver: 'kade', on: 'none', back: 'margaret', text: (s) => (s.taken && s.taken.o_ask ? 'Ask Margaret for the word again' : 'Victor Kade wants to see you'), help: (s) => (s.taken && s.taken.o_ask ? 'Her hut, under the boat.' : 'In the Station.'),
    intro: [k("[name]. Sit down."), k("I've had Ellis on the radio from that cave for an hour. He has said your word to it two hundred times."), k("So either you've sold me a bad word, which I don't think you would do, or she gave you one."), y("It's the word she gave me."),
      k("Then she gave you a bad one."), k("Go and ask her again. You took my money, [name], and I'd like what I paid for.")],
    outro: [m("You again."), y('The word was wrong.'), m("Was it."), m("And how would you know that? You haven't had time to get to that cave and back."),
      ['y!', ['What is the real word?', 'askHow', 'ask'], ['I tried it. Nothing happened.', 'askHow', 'lie'], ['Kade sent me.', 'askHow', 'kade', 'red']]] },
  { id: 'o_ask2', cond: (s) => !!s.sold, giver: 'margaret', on: 'none', back: null, text: 'Hear what Margaret says',
    intro: (s) => (s.askHow === 'kade' ? [m("I see.", 'b'), m("Then he can come and ask me himself.", 'b'), m("Now get out of my light.", 'b')]
      : s.askHow === 'lie' ? [m("Give me that cloth."), N("She reads it and goes quiet."), m("I spelled it wrong. I'd never had to write it down before."), N("She crosses out the end of the word and writes it again: “HATCHETFISH”."), m("Go on, then.")]
        : [m("There's only the one word. Give me that cloth."), N("She reads it, and crosses out the end of the word: “HATCHETFISH”."), m("I spelled it wrong. Go on. And don't dawdle.")]) },
  // she would not say it: Kade's divers take her, and it ends at the cage with both of them
  { id: 'o_cage', cond: (s) => !!s.sold && s.askHow === 'kade', on: 'flag', flag: 'caged', mark: 'cage', back: null, text: 'Go to the cage in the open water', help: 'Between the canyon buoy and the cold seep, 666 m down. Victor Kade is waiting there.', event: 'cageMargaret' },
  // he has the real word: the cave, alone; then the buoy nobody thought to look under; then the fleet
  { id: 'o_oldone', cond: (s) => !(s.sold && s.askHow === 'kade'), on: 'flag', flag: 'buoyTold', mark: 'cave', back: null, text: 'Say the word to the Old One', help: 'The cave in the far western wall, at 1,800 m.', event: 'caveGood' },
  { id: 'o_buoy', cond: (s) => !(s.sold && s.askHow === 'kade'), on: 'flag', flag: 'caged', mark: 'oldbuoy', back: null, text: 'Find the old buoy in the west water', help: 'At the surface, in open water between the canyon buoy and the cold seep. Something hangs under it.', event: 'buoy' },
  // ---- The radio
  { id: 'o_radio', on: 'none', mark: 'village', back: 'listener', text: 'Go to the radio', help: "The oldest tent on the island's shore.",
    outro: (s) => [N("The old Listener sits in his tent with the radio's back off. It is making a sound you have heard before, at 700 m."), l("Somebody's been through. About an hour back."), l("The radio went quiet... and then she started up like this. She's never sounded like this, not in my lifetime."), y('Victor Kade.'),
      l("I don't know names. Somebody with a stone."), l("It's open now, though, that's the thing. It's stood open."), l("Anybody could walk through, if they knew the way down."),
      j("I come here every night, since Finn. I don't know why."), j("I just thought, if anybody was ever going to be on the other end of that thing..."), y('He died, June.'), j("So did I. Eleven times."),
      f("...hello? Is that... can anybody hear me?"), f("I don't know where this is. It isn't dark. I woke up, and it wasn't dark."), y('Finn.', 'Where are you?'),
      f("[name]? Is that you? Oh, thank God!"), f("Listen, there's somebody else here now. He came through just now; I saw the light."), f("He's calling my name."), f("He sounds really pleased to see me. Why does he sound so pleased?"),
      j("He woke up. He's one of us, and he never knew."), j("And that man has been looking for one of us for twelve years."), j("He'll kill him. You know he will. He can't stand that it was Finn."), y('Come with me.'),
      j("I can't. I've got my mother, and I don't even remember the last time I went below 10 m."), j("I'd be dead before the bottom. And I'd keep on being dead, all the way down."), j("Please go after him. I can't."), y("I'll go.", '*nod along*'),
      ...(s.margaretGone ? [] : [m("I told you not to let him go alone. And you've let him go alone."), m("Well, go on, then. I'll leave your depths up on the slate.")])] },
  { id: 'o_after', on: 'none', back: null, text: 'Go after Finn', help: 'The Hunt for Kade arrives in a future update.', after: 'part2' },
];
// what is said between the steps, by events (js/origins.js plays them)
const SCENES_1 = {
  // (8.5.0, owner) the squid fights: a shout at the push, and a few words after, whichever way it went
  fightPush: [['h', "They're breaking! Push on!"]],
  ridgeWon: [['h', "That's the ridge cleared."], ['h', "You can shoot, I'll give you that."], y('...', 'Is it always like this?'), ['h', "No. It's getting worse."]],
  ridgeLost: [['h', "{He}'s down!"], ['h', "Leave {him}, they've gone. Dave'll want to hear about this."]],
  haulWon: [d("Ha! Did you see them run?"), ['h', "I saw."], d("They'll be back, mind. They always come back.")],
  haulLost: [d("Where is {he}? Where's the new one?"), ['h', "Under. They had {him}."], d("{He}'ll turn up. {His} sort always does.")],
  mouthWon: [['h', "She's gone. The big one's gone!"], ['t', "They're all going. Look, every one of them."], d("Well, don't just float there! Somebody count us!")],
  mouthLost: [['t', "{He} went down with her. Should we go after {him}?"], ['h', "No. Count your own."], d("{He}'ll be knocking on my door by morning. You watch.")],
  ossieDrop: [o('Oh no.')],
  ossieDive: [o("What's that?")],
  intercept: [d("Hold up, hold up! Is that Pryce's crate?"), y("It's the squid's feed."), d("It's the squid's feed, {he} says! Listen. I'm Dave, these are my lads, and we're the Hunters."), d("You'll have heard of us, and none of it good."),
    d("So here's a thought. Don't take that down."), d("Bring it to me instead, and I'll pay you three times what he's paying!"), d("The squid go hungry for one night, that's all. One night!"), y('Why?', 'What happens if they go hungry?'),
    d("They come up looking for it, don't they? And we're waiting for them!"), d("It's not complicated. I'm not a complicated man."), ['y!', ['All right.', 'feedTo', 'dave'], ['No.', 'feedTo', 'pryce']]],
  interceptNo: [d("Fair enough! No hard feelings. Well, some. I'll get over it.")],
  finnDown: [f("Is it always this dark? Well, obviously it is. I just didn't think it'd be this dark."), f("June used to do this, you know. She was good at it. She won't talk about it now."), f("What's it like, then? Waking up after?"), y('Like being late for something.', 'It hurts.'), f("I'd be no good at it. I can't even get up for breakfast.")],
  finnMarker: [f("What's that?"), f("No, I mean it. What is that? Is that the Station?"), y('Go up.', '*point up*')],
  note: ['Come to the Haul, and don\'t bring anybody. D.'],
  ambush: [e("That's far enough.", 'r'), y('Ellis.'), e("Victor Kade sends his compliments. He'd like the word she gave you.", 'r'), y('What word?'),
    e("The one she showed you on a bit of cloth, at her door. One of ours was watching.", 'r'),
    e("He'll pay $10,000,000 for it. That's the easy way.", 'r'), e("I'm told to say there's a hard way as well. I wouldn't go that way, if I were you.", 'r'), ['y!', ['“Hatchetfih.”', 'sold', true, 'red'], ['No.', 'sold', false]]],
  stoneSay: ['It hums.'], // (8.6.0) the one thing he says with the stone in his hand, beside himself
  ambushNo: [e("No. All right."), e("He said you might say that. He said to let you go, if you did."), y('Just like that?'), e("Just like that. Mind how you go, [name].")],
  // (8.6.0, owner) the cave, alone: the Old One has the word said to it properly, and says where the stone is
  caveOne: [N("There's a huge creature hidden in the dark. Only its face shows, and a light hanging in front of it."), y('*Hold up the cloth*'),
    N("It answers in signs, not words. Somehow you understand it."), G('Yes.', 'ankh'), G('It is not here. I do not keep it here.', 'nn', 'sedge', 'chick', 'owl', 'foot', 'chick', 'house'),
    G('They all look down. Every one of them. He has looked down for twelve years.', 'eye', 'water', 'nun', 'man', 'star'),
    G('Look up. The old buoy in the west water, where nobody ties a boat. It hangs under that.', 'eye', 'sky', 'boat', 'water', 'rope'), y('Why tell me?', '...'), G('Because you asked it properly.', 'mouth', 'nfr', 'ankh')],
  // the surface, the stone in his hand, and Kade's fleet round him
  surface: [k("There you are."), k("I was starting to think you'd drowned on me."), y('Kade.', '*say nothing*'), k("Twelve years I have looked for that stone. Down, always down."), k("And then I thought, why should I dig, when [name] will fetch it for me?"), y('You let me go.'),
    k("I let you work.", 'b'), q("You talk too much, Victor."), e("I'll need that, [name].", 'rb'), y('No.', '*say nothing*'), e("I know. I'm sorry. I did say I'd rather not.", 'rb')],
  surfacePaid: [k("There you are."), k("I was starting to think you'd drowned on me."), y('Kade.', '*say nothing*'), k("$10,000,000, [name], for a word that did nothing."), k("So I'll have the stone instead. I think that's fair, don't you?", 'b'), q("You talk too much, Victor."),
    e("I'll need that, [name].", 'rb'), y('No.', '*say nothing*'), e("I know. I'm sorry.", 'rb')],
  // the cage at 666 m, alone
  cageAlone: [k("Awake. Good."), k("I wanted you to see it go. I think I've earned that much."), y('Let me out.', '...'), k("I have waited twelve years to be what you are.", 'b'), k("You have had it for nothing, and you have never once been grateful.", 'b'),
    k("I am going through. You can stay here and think about that.", 'b'), q("Nothing personal.", 'b')],
  // the cage with Margaret in it (he told her who sent him)
  cage: [k("Margaret. You know why we're here. And you know I'd much rather not be."), m("Victor Kade. You've come a long way down to see an old woman."), k("One word. Ellis opens the door, and you're home by dark."),
    m("And you. You're a disappointment, you know. I thought you were the one.", 'b'), m("I chalked your depths up on my slate.", 'b'), y('...', "I'm sorry."), m("Yes, well."), m("It's “hatchetfish”. There."), m("You'd have got it out of somebody in the end. I'd as soon it was me."), k("Thank you, Margaret."),
    m("Don't thank me."), m("And [name]. Whatever else you do, don't let him go alone.")],
  betrayed: [k("Well done, [name], really. Ellis will take it from here."), y("You said I'd go with you."), k("Did I? I don't think I did. I think you hoped I would.", 'b'),
    k("I have waited twelve years to be what you are.", 'b'), k("You have had it for nothing, and you have never once been grateful.", 'b'), k("I am going through. You can stay here and think about that.", 'b'), q("Nothing personal.", 'b')],
  crabEnd: [N("The crab climbs out of its helmet and pushes it across the sand to you."), N("Then it climbs up onto your tank and settles there."), T("It wants me to take it.")],
};
// a visit with nothing new: one line, the next each time
const IDLE_1 = {
  margaret: ["Don't stand there dripping on my pots.", "You still owe me $100,000,000, by the way.", "The slate hasn't changed since you last looked.", "I've got work to do, even if you haven't."],
  kade: ["Always a pleasure, [name].", "You look tired. The good kind of tired, I hope."], finn: ["Still here. Obviously!", "Got any news? Any news at all?"],
  june: ["Mind the winch.", "Your sub's where you left it."], pryce: ["Mind the glass, please!", "On the hour. Always on the hour."], dave: ["Shut the hatch behind you!", "Don't touch that!"], crab: ['It pulls its eyes in.'], listener: ["She's quiet today."], ossie: ["I've paid the mooring!", "Lovely day for staying dry."],
};
// (9.7.0, owner: "appear word by word, like how a natural person would say it... a bit faster") how quickly each person
// speaks, as a multiple of the time a word takes (ui.js wordsIn): Finn and Dave quick, Kade unhurried, the old slow
const PACE_1 = { m: 1.05, o: 0.95, k: 1.12, e: 1.08, f: 0.85, j: 1.05, p: 0.92, d: 0.88, c: 1.25, l: 1.3, x: 1.45, y: 1, h: 0.95, t: 0.95, q: 1.2 };
export const STORY = V2 ? V2.STORY : STORY_1, SCENES = V2 ? V2.SCENES : SCENES_1, IDLE = V2 ? V2.IDLE : IDLE_1;
export const PACE = { ...PACE_1, ...(V2 ? V2.PACE_V2 : {}) };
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
