// (10.0.0, owner: docs/V10_ANSWERS.md, his answers of 28 December 2026) Origins, the only script, written again on top
// of the 9.29 revision. What changed, and the rule each change sets:
//  - Voice: plain conversational American; no dry British idiom anywhere. Margaret is the owner's own corrected Margaret
//    (docs/v9_record/every_line_owner_notes_1.pdf): loud, charming, selling, "gonna" and "wanna", a capital word when she
//    is excited, "one more thing" at most once a talk. The Hunters are rough (Sid has the Southern colour, Dave a little),
//    Kade smooth and formal, Pryce formal, Finn quick and warm, June plain and tired, the Listeners engineers.
//  - Explain before you allude: whoever knows a thing says it plainly first, starting from themselves ("I used to be one
//    of you"), with the reason out loud. "Wakeling" is the one word, taught once (Margaret, after Ossie) and used rarely
//    after ("one of you"). "The Second Sea" is named and never described: nobody has seen it.
//  - The opening is the beach (SCENES.beach, beachAfter): shipwrecked, Margaret beside him, "you're one of us", the gear
//    she "gives"; at the hut she wants 1,000 coins for it. The notice on a harbour wall is gone.
//  - (10.0.4, owner) Two locks. The word works for anybody: the Old One is an anglerfish trained to listen for it, sees
//    outlines, judges nobody, hears the word and points. Only Margaret knows the word, and Kade never knew who kept it
//    until his crew watched her door. The hearstone is dead in any hand but a wakeling's: that is why Kade needs one.
//    June has no part in the word.
//    Everybody says "Kade" or "Mr. Kade"; only Parker says "Victor". Selling the word pays 5,000,000 coins.
//  - June was one and retired; it runs in families; she knew Finn was one and told nobody. Finn's death has its moment
//    at the lip (o_marker's outro). The Listeners hear him from the other side over three short steps (o_sounds,
//    o_voice, o_answer) and cannot answer until the ending.
//  - The blockade chain is six steps: o_blocked, o_listen, o_oldway, o_waypay or o_stones, o_door, o_push (o_read,
//    o_guardian and o_kadeno are gone). Its scenes (blockadeRing, blockadeSeen, blockadeSlip, chaseCaught, chaseClear)
//    are played by the blockade's own module, which sets the story flag `blockSeen`.
//  - The Hunters say why they hunt; Dave wants a hatchetfish for bait (o_bait) before the first fight; the Academy's
//    excuse is the hatchetfish; Ansel's charts are a short comic scene before the last fight.
//  - The Old One never speaks and never writes: at most one plate "*unintelligible*", what it does, and what the diver
//    makes of it. Nobody is said to be inside a room the screen does not show (Kade is at his window, Dave at his airlock).
//  - The interceptions of 9.29 (i1Offer ... i5Door) are out: they were never built, and they met the Listeners and
//    Ansel's finding in ways this version tells differently.
//
// (10.0.28, owner: "all narration has to go"; the few left are rare, in italics between stars as in Vampire's Fall:
// a sound, a thing handed over that the scene cannot show), a few words each: no where or how (owner: "a new mark on your
// map is fine... to the east, up on the water, that's extra text"; the Log has the details). Never describe what is on the screen.
// The beats: [who, line] (a third item 'b' the speaker's second face, 'r' a threat in red, 'rb' both); N narration,
// T the diver's thought; y('Plain reply', ['Reply', beat, beat...]) replies, each with its own answer; a remembered
// reply ['y!', [text, flag, value, red, [answer beats]]]; ['y?', go on, leave]; ['E', moment]; ['A', 'shop', key] opens
// a shop from a talk; ['A', 'pay', [beats if he cannot]] hands in a cash step there and then (main.js converse).
const N = (t) => ['N', t],
  T = (t) => ['T', t];
const who = (key) => (t, f) => (f ? [key, t, f] : [key, t]);
const m = who('m'),
  o = who('o'),
  k = who('k'),
  e = who('e'),
  f = who('f'),
  j = who('j'),
  p = who('p'),
  d = who('d'),
  l = who('l'),
  q = who('q'),
  h = who('h'),
  t = who('t');
const w = who('w') /* Nell, of the Listeners */,
  u = who('u'),
  v = who('v') /* two of the Station's crew, at the blockade */,
  x = who('x'); /* the Old One: one plate at most, never words */
const y = (...r) => ['y', ...r],
  A = (...a) => ['A', ...a];
const times = (n) => (n === 1 ? 'Once.' : n === 2 ? 'Twice.' : `${n} times.`);

export const PEOPLE_V2 = {
  nell: { name: 'Nell', k: 'w' },
  order: { name: 'The Drowned Order', k: 'z' },
  crewA: { name: 'Station diver', k: 'u' },
  crewB: { name: 'Station diver', k: 'v' }
};
export const PACE_V2 = { w: 1.0, z: 1.35, u: 0.95, v: 1.0 };
// (10.0.0) the hatchetfish Dave will take for bait: silver, giant and lovely (js/species.js)
const HATCHET = [99, 449, 484];

export const STORY = [
  // ================================================================ Act 1. Margaret (chatty, greedy, funny)
  {
    id: 'o_meet',
    giver: 'margaret',
    on: 'none',
    back: null,
    text: 'Visit Margaret at her hut',
    help: 'Straight down the anchor chain, to a round hut in the kelp.',
    intro: [
      m("THERE you are! Look at you, swimming around like you've been here your whole life."),
      y(['...', m("Still not a talker? That's fine, I talk enough for two.")], ['Nice hut.', m("Isn't it? It leans a little, but so do I.")]),
      m('So, about that gear I gave you on the beach. The tank, the fins, all of it.'),
      y(
        ['What about it?', m("Well, it wasn't cheap, is the thing.")],
        ['You said it was a gift.', m('It WAS a gift! The gift was letting you have it before you paid.')]
      ),
      m("It comes to 1,000 coins, and until I've had the money, every bit of it is still mine."),
      y(
        ['*say nothing*', m("Don't look at me like that, somebody had to get you started, and it sure wasn't gonna be the sea.")],
        ['1,000 coins?!', m("1,000 coins, and you're welcome to go find a cheaper tank around here.")],
        ["I'll pay it.", m('Of course you will! See, I knew I liked you.')]
      ),
      m('Catch a few, sell a few, then bring me the money.'),
      m("It's gonna take you a while, but I'm sure you'll get the hang of it."),
      m('Oh, and one more thing. Buy stuff all you want at the hut, but the inside is off limits.'),
      y(["What's in it?", m("Nothing that's any of your business.")], ['Ok, fine.', m("Good. We're gonna get along great, you and me.")]),
      m("And try not to get into trouble around here, it's dangerous."),
      y(
        ['Dangerous how?', m('Deep, dark, and full of things with teeth. Now go make me some money!')],
        ['Got it.', m('Good. Now go make me some money!')]
      )
    ]
  },

  {
    id: 'o_1000',
    on: 'cash',
    need: 1000,
    back: 'margaret',
    pay: -1000,
    text: 'Pay Margaret 1,000 coins',
    help: 'Catch fish, sell them at the door on her boat, then bring her the money.',
    visit: [
      m("Back already? I'm selling some things at the hut, wanna take a look?"),
      y(
        ['Sure.', A('shop', 'bayside')],
        ['Leave.', m("Suit yourself. Those fish aren't gonna catch themselves.")],
        ['*Pay 1,000 coins*', A('pay', [m('Nice try. Come back when you ACTUALLY have 1,000 coins.')])]
      )
    ],
    outro: [
      m("Well, would you look at that! That's the gear paid for."),
      y(["So we're even.", m('Not quite.')], ['Finally.', m('Finally? Oh, not quite.')]),
      m("Because that was just the gear. You've owed me money for a long time now, so interest has accumulated."),
      m("Let's just say... it's another 1,000 coins."),
      y(
        ["I ain't paying that!", m("Oh, you'll pay it. You're wearing my fins and sleeping on my boat.")],
        ['1,000 coins?!', m("1,000 coins. Interest doesn't come cheap, and neither do I.")],
        ["We didn't agree on that...", m("We didn't agree on anything. You took the gear and swam off with it.")]
      ),
      m("Look, I'll tell you what. I've got a pot down here with nothing to bait it, and no time to go fishing myself."),
      m("Bring me a mackerel, a decent one and alive, and I'll knock it down to 750 coins."),
      y(
        ['Just one mackerel?', m("Just the one. I'm baiting a pot, not opening a restaurant.")],
        ['Deal.', m("Good! Alive, okay? A dead one's no use to my pot.")]
      )
    ]
  },

  {
    id: 'o_mackerel',
    on: 'catchSp',
    sids: [51],
    back: 'margaret',
    owed: 750,
    text: 'Bring Margaret one mackerel, alive',
    help: 'An Atlantic mackerel, off the reef, alive in your net.',
    visit: [
      m("No mackerel? They're all over the reef, just don't bring me a dead one."),
      y(["What's at the hut?", A('shop', 'bayside')], ["I'm going.", m('Go on, then!')])
    ],
    outro: [
      m("Is that a mackerel? Let me see... that's about the smallest one out there, isn't it?"),
      m("YES, YES!!! Ok fine, since you were so helpful I'll lower your debt to 750 coins."),
      y(
        ['Make it 500 coins.', m("Ha! You wanna pay less, you're gonna work for less.")],
        ['Ok, deal.', m("See? Easy. And I've got two more ways to get it lower.")]
      ),
      m("See the near leg on the hut? It's been rotten for years, and the whole thing sits crooked on it."),
      m("There's a length of timber stuck in the kelp down the slope, and I'll mark it on your chart for you."),
      m("Bring it back here and we'll call it 600 coins.")
    ]
  },

  // (10.0.0, owner: the haggling trimmed by a step's worth of joke) the timber and the pot keep their steps; their talks are short
  {
    id: 'o_timber',
    on: 'visit',
    place: 'kelp',
    mark: 'kelp',
    back: 'margaret',
    owed: 600,
    text: 'Bring the timber from the kelp',
    help: 'Down the slope west of the hut. Swim to it, then carry it back.',
    visit: [m("That's not timber, that's you. The timber's down the slope in the kelp, I marked it for you.")],
    outro: [
      m("That'll hold! 600 coins, like I said."),
      m('Last thing. My pot goes out at the outer buoy, right under it, with its mouth to the current.'),
      m("Set it right and we'll call it 500 coins, and then you can pay me and we're done.")
    ]
  },

  {
    id: 'o_pot',
    on: 'visit',
    place: 'buoy',
    mark: 'buoy',
    back: 'margaret',
    owed: 500,
    text: "Set Margaret's pot at the outer buoy",
    help: 'The buoy down the slope. Take the pot to the sand right under it.',
    visit: [m("The buoy's down the slope, and the pot goes right under it. Mouth to the current!")],
    outro: [
      m('Well? Did you put its mouth to the current?'),
      y(
        ['Mouth to the current.', m("Good! I'll know if you're lying, you know. I always do.")],
        ['...', m("You didn't, did you? Never mind, the fish'll find it.")]
      ),
      m("All right, 500 coins, and that's the last of it. I promise!")
    ]
  },

  {
    id: 'o_500',
    on: 'cash',
    need: 500,
    back: 'margaret',
    pay: -500,
    text: 'Pay Margaret 500 coins',
    help: 'The last of what you owe her. She says.',
    owed: 100000000,
    visit: [
      m("500 coins and we're square. Come back when you've got it, or buy something, I'm not picky."),
      y(
        ['Show me the hut.', A('shop', 'bayside')],
        ['*Pay 500 coins*', A('pay', [m("That's not 500 coins. I can count, you know.")])],
        ['Later.', m('Later, then.')]
      )
    ],
    outro: [
      m("Well, that's that, then! It's been a real pleasure doing business with you."),
      m("Oh, except for the rent on my boat, and my cut of every fish you've sold off the back of it."),
      m("Let's see... that comes to 100,000,000 coins."),
      y(
        ['What?!', m('You heard me. 100,000,000 coins.')],
        ["That's insane.", m("That's what it comes to. I did the math twice.")],
        ["You're joking.", m('I never joke about money.')]
      ),
      m("I'll put it on my slate. Don't worry, you're never gonna manage it."),
      m("But that doesn't mean you don't owe it."),
      T('She means every cent of it.')
    ]
  },

  // ================================================================ Act 2. Ossie (still funny, until it isn't)
  {
    id: 'o_log',
    giver: 'margaret',
    on: 'visit',
    place: 'barge',
    mark: 'barge',
    back: null,
    text: "Go to Ossie's barge on the Shoals",
    help: 'West of the reef, out in open water. A rust-red barge.',
    intro: [
      m("You again! Good, because I've got a job for you, and this one actually pays."),
      y(['What kind of job?', m('The easy kind. Probably.')], ['How much?', m("More than nothing, which is what you've got.")]),
      m("I keep a log of every dive I've ever made on this reef, how deep I went and what I saw."),
      m("It's worth more to me than that boat up there, and Ossie's got it."),
      m('He borrowed it to win some argument about how deep the bank goes, and I never got it back.'),
      y(
        ["Who's Ossie?", m("An old fool on a barge. He used to dive with me, and now he won't even get his feet wet.")],
        ['Where do I find him?', m('Out on the Shoals, on that rusty barge of his.')]
      ),
      m("I'll mark it on your chart. And don't lend him anything, because you're never gonna see it again.")
    ]
  },

  {
    id: 'o_spanner',
    giver: 'ossie',
    on: 'visit',
    place: 'spanner',
    back: 'ossie',
    pay: 60,
    text: "Fetch Ossie's wrench from his anchor chain",
    help: 'It caught on the chain at 40 m, right under the barge.',
    intro: [
      o('If Margaret sent you about the rent, I paid the rent! I paid it a long time ago, you can ask anybody!'),
      y(
        ['She wants her log back.', o("Her log? Oh. Right. Well, the thing is, I'm not quite done with it.")],
        ['What rent?', o("Never mind what rent. Oh, it's the log, isn't it? Well, I'm not quite done with it.")]
      ),
      o("But listen, while you're here. My good wrench went over the side this morning."),
      o("It's caught on the anchor chain, right under us. I can see it from up here when the sun's right!"),
      y(
        [
          "Why don't you get it?",
          o("I don't go in the water."),
          o("Something scared me out there once, a long time ago. I sold my gear, and I've stayed dry ever since.")
        ],
        ["I'll get it.", o("You would? Oh, you're a good kid. Watch the chain, it's slippery.")]
      )
    ],
    visit: [o("It's on the chain, right under us! I'd go myself, but... well. No, I wouldn't.")],
    outro: [
      o("That's it! Look at that, not a scratch on it."),
      o("Okay. I'll bring the log over myself, tomorrow, and you can tell her I said so!"),
      y(['Why not today?', o("Today? Oh, no, today's no good, I've got things to do.")], ['Fine.', o('Good! I wanna see the look on her face.')])
    ]
  },

  {
    id: 'o_thursday',
    on: 'none',
    back: 'margaret',
    text: 'Tell Margaret what Ossie said',
    help: 'She is at her hut.',
    outro: [
      y(
        ['He says tomorrow.', m("He's been saying tomorrow for months.")],
        ["He's bringing it himself.", m("Himself? Ossie? I'll believe that when I see it.")]
      ),
      m("We'll see. Go on, those fish aren't gonna catch themselves.")
    ]
  },

  {
    id: 'o_thu2',
    giver: 'margaret',
    on: 'visit',
    place: 'barge',
    back: null,
    text: 'Bring Margaret her log',
    help: "It is on Ossie's barge.",
    intro: [
      m('He said tomorrow, and that was days ago, so go over there and get my log.'),
      m('And if he starts in about the rent, just turn around and leave.'),
      y(['On it.', m('Good.')], ["Why don't you go?", m("Because I'd push him in, and then he'd never speak to me again.")])
    ]
  },

  // (10.0.0, owner: "fix the branch errors") `followed` is true only if he went down after Ossie and died with him: nobody
  // says he did unless he did. Everybody's "the next morning" is one time. The word is taught here, once, plainly.
  {
    id: 'o_ohno',
    giver: 'ossie',
    on: 'flag',
    flag: 'ossieGone',
    back: 'margaret',
    text: 'Bring Margaret her log',
    help: "It is on Ossie's barge.",
    event: 'ossieDrop',
    intro: [
      o('I know, I know. I said tomorrow.'),
      o("I was gonna row it over, honest, but then I thought, what do I even say to her? So I didn't."),
      y(["I'll take it to her.", o('Yeah. You take it.')], ['Say sorry.', o("Sorry! Ha. She'd love that, wouldn't she.")]),
      o("And tell her I... no. Don't tell her anything. Here, take it before I change my mind.")
    ],
    outro: (s) => [
      m("There you are! Where's my log?"),
      s.followed
        ? y(
            ['It went over the side. Ossie went in after it.', m("Went in? Ossie doesn't go in the water!")],
            ['Something pulled us both down.', m("Both? Where's Ossie? He doesn't go in the water!")]
          )
        : y(
            ["He dove in after it. He didn't come up.", m("Dove in? Ossie doesn't go in the water!")],
            ['Something came up for him.', m("For Ossie? He doesn't go in the water!")]
          ),
      y(
        ['He went in.', m("He hasn't been in that water in years. He wouldn't put his hand in to rinse a cup.")],
        ['He died, Margaret.', m("He can't have. He hasn't been in that water in years.")]
      ),
      m("There's something big that lives deep in this sea, and it hunts divers. Nobody's got a name for it."),
      m('Ossie heard it once, out past the bank, and he sold his gear that same week. And now it got him anyway.'),
      y(["I'm sorry.", m('Yeah. Me too.')], ['*say nothing*', m('Yeah.')]),
      ...(s.followed
        ? [
            m("And you. I watched you go down after him, and you didn't come up either."),
            m('And the next morning, there you were, asleep on my deck.')
          ]
        : []),
      m("Listen. There's something I should've told you back on the beach."),
      m('When I pulled you out of the surf that morning, you were dead. Cold, not breathing, the whole thing.'),
      m('And then you coughed and sat up.'),
      m("Some people die in this sea and wake up again. People here call them wakelings, and you're one."),
      y(["That's not possible.", m("I know what I saw. Dead people don't cough.")], ['Are you one?', m('Me? No. I get one life, same as Ossie.')]),
      m("And here's the bad part. A wakeling is worth a lot to some people around here."),
      m("There's a man out west, at the Station, named Kade. His crew watches this whole sea."),
      m('So he knows about you already.'),
      m("He's gonna want to meet you, and he pays well. Just don't believe everything he tells you.")
    ]
  },

  // ================================================================ Act 3. The Station (Kade the smooth talker)
  {
    id: 'o_finn',
    on: 'visit',
    place: 'landing',
    mark: 'station',
    back: 'finn',
    text: 'Go west to Station 7',
    help: 'The tower on the seamount. Somebody is working on its landing.',
    outro: [
      f("A new face! Oh, thank God! Say something, anything, I haven't had anybody to talk to in weeks!"),
      y(
        ['Weeks?', f("Weeks! Well, it feels like weeks. Days, maybe. It's hard to tell down here.")],
        ['...', f("Not much of a talker, huh? That's okay, I'll talk for both of us.")]
      ),
      f("I'm Finn! I'm Mr. Kade's diver, so I sit out here until he needs something."),
      f("Which he hasn't, not in a long time, so I weld things. Mostly things that were fine."),
      f("You're the one who washed up on the beach, right? The whole Station's been talking about you!"),
      y(
        ['Why?', f('Because you were dead! They watched it on the scope. And then you got up and walked off!')],
        ['Ossie died.', f("The old man on the barge? I heard. I'm sorry. They saw that on the scope too.")]
      ),
      f("Mr. Kade's been asking for you. He's at the big window, right above us."),
      f('Come find me after, okay? I wanna hear everything!')
    ]
  },

  // (10.0.0, owner) Kade is met at the Station's big window, from the water: nobody is said to be inside
  {
    id: 'o_lamp',
    giver: 'kade',
    on: 'visit',
    place: 'slope300',
    mark: 'slope300',
    back: 'kade',
    pay: 900,
    perDeath: 150,
    text: 'Bring back the lamp from the north slope',
    help: 'About 300 m down the seamount. It is still lit, and squid come to a light.',
    event: 'lampPack',
    intro: (s) => [
      k("[name]! There you are. Come closer to the glass, would you? I'd like to get a look at you."),
      k("I'm Victor Kade, and I run this Station."),
      k("This is Ellis, who doesn't say much."),
      k("And the gentleman behind me is Mr. Parker. You won't need to speak with him."),
      y(['...', k('Quiet. Good. Quiet people listen.')], ['You wanted to see me.', k('I did, very much.')]),
      k('My crew watched you wash up on that beach, [name]. You had been in the water all night.'),
      k('Nobody lives through that.'),
      ...(s.followed ? [k('Then they watched you go down after that old man, and the next morning you were back on the boat.')] : []),
      k('I have lost nine divers in this water in twelve years. Good ones. Not one of them ever came back.'),
      k('Then you did.'),
      k("You're a wakeling, [name]. I have been looking for one of you for a very long time."),
      y(
        ['Why?', k("Because I want to leave this sea, and I believe one of you can find the way out. That's all.")],
        ['What do you want from me?', k("I want to leave this sea, and I believe one of you can find the way out. That's all.")]
      ),
      k("But first I'd like to see how you do at depth. One of my divers went down the north slope, to 300 m."),
      k("He died there. His lamp is still burning, I can see it on the scope, and I'd like it brought back."),
      y(
        ['What killed him?', k("Squid, most likely. They come to a light. I don't think that will be a problem for you.")],
        ["I'll get it.", k("Thank you. There are squid down there, and they come to a light, so don't stay long.")]
      )
    ],
    visit: [
      k("The lamp's still lit, [name], I can see it from here. 300 m, the north slope."),
      y(['On my way.', k('Thank you.')], ['Any advice?', k("Don't stay near the light longer than you have to.")])
    ],
    outro: (s) => [
      k("Thank you, [name]. That lamp matters more to me than you'd think."),
      k('How many times was it?'),
      y(
        ['How many times was what?', k("That you died, bringing it back. I'm only curious.")],
        [
          s.stepDeaths ? times(s.stepDeaths) : 'Not once.',
          k(s.stepDeaths ? "Thank you for being honest. Most people aren't, about that." : 'Not once? Then you were careful. Good.')
        ]
      ),
      k('Does it hurt, when it happens? Or is it more like falling asleep?'),
      y(['It hurts.', k('Yes. I thought it might.')], ['*say nothing*', k("You don't have to tell me. I only ask because I will never know.")]),
      k('I get one life, [name], like everybody else here. So I am careful with it.')
    ]
  },

  {
    id: 'o_favour',
    giver: 'finn',
    on: 'none',
    mark: 'village',
    back: 'june',
    text: "Take Finn's pay to his sister June",
    help: 'The house with the blue door, on the island.',
    intro: [
      f('Well? What did he want? Did he do the thing where he keeps saying your name?'),
      y(
        ['He asked if dying hurts.', f('Oh, he asks everybody that! He asked me my first week, and I said, how would I know?')],
        ['He pays well.', f("He always pays well. That's how he gets you.")]
      ),
      f("Hey, can I ask you a favor? It's okay if you say no, really."),
      f("My sister June runs the shipyard next to the Margaret. You've probably met her."),
      f("She won't take my pay, because of who I work for."),
      f("But she might take it from you. She's home on the island with our mom, in the house with the blue door."),
      y(
        ["I'll take it.", f("You will? You're a good person! I mean that, and I barely know you!")],
        ['Why not go yourself?', f("She'd shut the door on me. She's done it before! So you'll take it? Thank you!")]
      )
    ],
    outro: [
      j("If you're selling something, I don't have any money. And if you're from the Station, you can turn around."),
      y(['Finn sent this.', j('Did he.')], ["I'm a friend of Finn's.", j('A friend. Finn makes a lot of friends.')]),
      j("You're the wakeling. The one who washed up."),
      y(
        ['How can you tell?', j('Because I used to be one of you. I quit a long time ago.')],
        ['...', j("It's okay. I used to be one of you. I quit a long time ago.")]
      ),
      j('Tell Finn thank you. And tell him to stay out of deep water, whatever that man offers him.'),
      y(['Why deep water?', j('Because deep water is where people die. Just tell him.')], ["I'll tell him.", j("He won't listen. Tell him anyway.")])
    ]
  },

  {
    id: 'o_dontsay',
    on: 'none',
    back: 'finn',
    text: 'Go back to Finn',
    help: "On the Station's landing.",
    outro: [
      y(
        ['She took it. She says stay out of deep water.', f('She always says that!')],
        ['She took it.', f("She did? Really? Oh, that's... thank you.")]
      ),
      f("Can I tell you something? You didn't hear it from me."),
      f('You see the helmets on the shelf behind Mr. Kade, through the window? Those were all his divers.'),
      f('Every diver he hires, sooner or later he sends them deep, by themselves. To see if they wake up again.'),
      y(
        ['And they never did.', f("Not one. That's why there are so many helmets.")],
        ['...', f("None of them ever did. That's why there are so many helmets.")]
      ),
      f("I figured it out my second week. I've never died, not once, and I'm real careful to keep it that way."),
      y(['Come with me.', f("Where? Nobody leaves this sea, and he'd find me in an hour.")], ["I won't tell him.", f("Thanks. Please don't.")])
    ]
  },

  {
    id: 'o_recorder',
    giver: 'kade',
    on: 'visit',
    place: 'ledge700',
    mark: 'ledge700',
    back: 'kade',
    pay: 2200,
    text: 'Bring up the recorder from the east face',
    help: 'A ledge at about 700 m. Something is down there.',
    event: 'thingNear',
    intro: [
      k("[name], good. I have another job, if you're willing. A little deeper this time."),
      k('One of my divers died on the east face a few years ago, at 700 m. She was carrying a recorder.'),
      k('I would very much like to hear what is on it.'),
      y(
        ['What killed her?', k("The same thing that killed the old man on the barge. I'd like to know more about it.")],
        ["What's on it?", k('Her voice, and then the thing that killed her. That is the part I want.')]
      )
    ],
    visit: [k('700 m, the east face. Bring it up in one piece, [name]. I want every second of it.')],
    outro: [
      N("*A woman's voice counts depths, then stops.*"),
      k('There. Do you hear it?'),
      k('That is the thing that hunts divers in this sea. Nobody has ever recorded it that close.'),
      y(
        ['What is it?', k('Nobody knows. It has always been here, and nothing has ever stopped it.')],
        ['I heard it down there.', k('I know. It was close to you. I watched it on the scope.')]
      ),
      k('When it kills one of my divers, they stay dead. For you, it is one bad night.'),
      k('That is why I need you, [name]. You can go where it lives.')
    ]
  },

  // ================================================================ Act 4. Two sides (the comedy thinning)
  {
    id: 'o_feed',
    giver: 'pryce',
    on: 'flag',
    flag: 'feedDone',
    mark: 'feeding',
    back: (s) => (s.feedTo === 'dave' ? 'dave' : 'pryce'),
    pay: 1800,
    event: 'intercept',
    text: (s) => (s.feedTo === 'dave' ? "Don't deliver the feed. Bring the crate to Dave's Haul" : 'Take the feed to the feeding ground'),
    help: (s) =>
      s.feedTo === 'dave'
        ? "Dave's Haul, about 1,200 m, on the seamount's flank."
        : 'A ledge of pale rock at about 600 m, down the wall west of the Academy. Be there on the hour.',
    intro: [
      p("Please don't point your lamp at them! They dislike it."),
      y(
        ['They dislike it?', p('They have made that very clear to us. A squid has ways of telling you.')],
        ['*lamp off*', p("Thank you. You would be surprised how many people don't.")]
      ),
      p('I am Professor Pryce, and this is the Academy. We have studied these squid for forty years.'),
      p('We feed them, and in return they leave us alone. Nobody else in this sea can say that.'),
      y(
        ['How do you feed them?', p('A crate of krill at the feeding ground, every third day, exactly on the hour.')],
        ['They leave you alone?', p('They do, because we feed them. A crate of krill, every third day, exactly on the hour.')]
      ),
      p('They are very particular about the hour. I cannot stress that enough.'),
      p('I am one person short this week. Would you take the crate down for me? I will mark the place.'),
      y(
        ["I'll take it.", p('Excellent! And please, do not be late!')],
        ['What if I am late?', p('Then they will be angry, and they remember who made them angry. Do not be late!')]
      )
    ],
    visit: [p('The crate, the feeding ground, on the hour! Please!')],
    outro: (s) =>
      s.feedTo === 'dave'
        ? [
            d('There you are! Set it down anywhere.'),
            d("They'll come up hungry and mean by midnight, and we'll have forty of 'em by morning!"),
            y(
              ['And Pryce?', d("Pryce'll never know it was you. Well, he'll know. He just can't prove it.")],
              ["Where's my money?", d('Ha! I like you. Three times what he pays, like I said.')]
            )
          ]
        : [
            p('Well? Was it on the hour?'),
            y(['On the hour.', p('Good. Very good!')], ['A little late.', p('Late? Oh, no. No, no. Well. They ate it, at least.')]),
            p('Did the big one look at you? She does that. She is deciding what she thinks of you.')
          ]
  },

  {
    id: 'o_heard',
    on: 'none',
    back: 'margaret',
    text: 'Go back to Margaret',
    help: 'She is at her hut.',
    outro: (s) => [
      m(s.feedTo === 'dave' ? "So I hear you've been hauling Pryce's crates over to Dave." : "So I hear you've been running errands for Pryce."),
      y(
        ['How do you know that?', m("It's a small sea, and everybody in it talks to me sooner or later.")],
        ['So?', m('So nothing. I just like to know things.')]
      ),
      m('The Academy wants to pet the squid and the Hunters wanna eat them.'),
      m("They've been fighting about it for years."),
      m('You ask me, the squid just want everybody to leave them alone.'),
      y(['Whose side are you on?', m("Mine. I'm on the side of my pots.")], ['Which side pays better?', m("Ha! NOW you're thinking like me.")]),
      m('How deep have you been, anyway?'),
      y(
        [`${Math.round(s.deepest || 0).toLocaleString('en-US')} m.`, m('Hm. Not bad! Keep at it.')],
        ['Deep enough.', m("Nobody's ever been deep enough. Keep at it.")]
      )
    ]
  },

  // (10.0.0, owner: "a hatchetfish bait errand for Dave before a squid fight") one live hatchetfish (quests.js catchSp counts one)
  {
    id: 'o_bait',
    giver: 'dave',
    on: 'catchSp',
    sids: HATCHET,
    back: 'dave',
    pay: 400,
    text: 'Bring Dave a hatchetfish, alive',
    help: 'A small silver fish with lights along its belly, in schools from 200 to 600 m. Alive in your net.',
    intro: [
      d("You! Good. There's a pack of squid on the ridge that needs clearing out, and you're gonna help."),
      y(
        ['Why clear them out?', d("Because they kill people! Three divers this year, and there's more squid every season.")],
        ['What do you need?', d("Bait! Can't shoot what won't come to you.")]
      ),
      d('Squid go nuts for hatchetfish. Little silver things, thin as a coin, lights on the belly.'),
      d('The young ones grow up eating nothing else. Put one in the water and every squid on the ridge comes for a look.'),
      y(
        ['How many?', d("Just one, if it's alive. A dead one sinks. A live one flashes, and they can't help themselves.")],
        ['Where do I find one?', d("Anywhere from 200 to 600 m, whole clouds of 'em. Just bring it back alive.")]
      )
    ],
    visit: [d("A hatchetfish! Little, silver, 200 to 600 m. And alive, or it ain't bait.")],
    outro: [d('Now THAT is a hatchetfish! Look at it shine. Every squid on the ridge is gonna want a piece of that.')]
  },

  {
    id: 'o_gun',
    giver: 'dave',
    on: 'flag',
    flag: 'ridgeClear',
    mark: 'ridge',
    back: 'dave',
    pay: 2600,
    event: 'ridgeFight',
    text: 'Clear the squid from the ridge with the Squid Gun 2000',
    help: 'About 900 m, with the Hunters. The big button fires at the nearest squid.',
    intro: [
      d("Okay! Now I'm gonna show you something, and I want you to act impressed."),
      d("The Squid Gun 2000! Built it myself. I built the first 1,999 too, but they didn't work."),
      y(['Impressive.', d('See? Was that so hard?')], ['Does this one work?', d("Mostly! Probably. We're about to find out.")]),
      d('You point it at a squid, you pull that, and it does the rest.'),
      d("Sid and the boys are taking the bait down to the ridge right now. Go with 'em."),
      d('Take it! And I want it back!')
    ],
    outro: [
      d('And? Go on, say it.'),
      y(
        ['It works.', d('It works! Of course it works! Now give it here.')],
        ['...', d("Oh, don't go quiet on me, I saw you grinning. Give it here.")]
      )
    ]
  },

  {
    id: 'o_count',
    giver: 'pryce',
    on: 'flag',
    flag: 'counted',
    mark: 'feeding',
    back: 'pryce',
    pay: 2000,
    event: 'countDark',
    text: 'Count the squid at the feeding ground, with your lamp off',
    help: 'Wait there in the dark. They will not come near a light they do not know.',
    intro: (s) => [
      p(
        s.feedTo === 'dave'
          ? "You took my crate to Dave. Don't deny it, I can smell the squid grease on you from here."
          : "You have been down at the Haul. Don't deny it, I can smell the squid grease on you from here."
      ),
      y(['I can explain.', p("I'm sure you can. Later.")], ['So?', p("So nothing. Everybody ends up at Dave's sooner or later.")]),
      p("I want the squid counted. There are fewer of them every week, and Dave swears it isn't him."),
      p('Go down to the feeding ground and count whatever comes.'),
      p("Keep your lamp off, please. They will not come near a light they don't know."),
      y(['Lamp off. Got it.', p('Thank you!')], ['In the dark?', p('In the dark, yes. You will be perfectly safe. Almost certainly.')])
    ],
    outro: [
      y(
        ['I counted thirty-one.', p('Thirty-one? There used to be sixty of them!')],
        ['Half what you said.', p('Half? There used to be sixty of them!')]
      ),
      p('They know somebody is killing them. Squid remember, and they hold it against you.'),
      p('And we have known about Dave for years and never done one thing about it.'),
      p('I would not blame them for wondering whose side we are on.')
    ]
  },

  {
    id: 'o_crab',
    giver: 'crab',
    on: 'visit',
    place: 'kelp',
    mark: 'crabledge',
    back: 'crab',
    pay: 300,
    text: 'Bring the crab a shell from the reef',
    help: 'A big whelk shell lies in the kelp near where the timber was.',
    intro: [N('*Scratched in the sand: “It leaks. Bring me something better.”*'), T('Something down here wants a new shell. And it can write?')],
    outro: [T("It's staying, then. It must like the view.")]
  },

  {
    id: 'o_together',
    giver: 'kade',
    on: 'flag',
    flag: 'markerOn',
    mark: 'lip1000',
    back: 'finn',
    pay: 3000,
    event: 'finnDive',
    text: 'Turn the marker back on at 1,000 m, with Finn',
    help: 'On the lip of the trench. He is coming with you.',
    intro: [
      k('[name]. This time I would like you to take Finn down with you.'),
      k('I keep a marker light on the lip of the trench, at 1,000 m, and it has gone out. It needs to be switched back on.'),
      y(
        ['Why Finn?', k('Because he has never been below 500 m. Every diver of mine goes deep sooner or later.')],
        ["He's not ready.", k('Nobody is ever ready, [name]. Every diver of mine goes deep sooner or later.')]
      )
    ],
    outro: [
      f("I keep hearing it. I know it's not really there, it's just stuck in my head now."),
      f('Mr. Kade was happy, though. Did you see? He waved at me through the window!'),
      f("He's never even looked at me before."),
      y(
        ['You should leave.', f('And go where? Nobody leaves this sea. You know that.')],
        ['He used you.', f("He uses everybody. That doesn't mean he doesn't care. Does it?")]
      ),
      f("Would you stay for a minute? You don't have to say anything."),
      y(['*stay*', f("Thanks. Go on, I'm okay.")], ["I can't.", f("No. That's okay. Go on, I'm okay.")])
    ]
  },

  // (10.0.0, owner: "Finn: his death gets a moment") the step sends him down to the lip after Finn, and what he sees there is
  // its outro: the lamp going down, then nothing. Finn is not on the landing while this step runs (js/origins.js).
  {
    id: 'o_marker',
    giver: 'kade',
    on: 'visit',
    place: 'lip1000',
    mark: 'lip1000',
    back: null,
    text: 'Go after Finn',
    help: 'The lip of the trench, at 1,000 m. Kade sent him down alone.',
    after: 'finnGone',
    intro: [
      k('That marker has gone out again, [name]. I have sent Finn down to see to it.'),
      k('He knows the way now.'),
      y(
        ['By himself?', k("Every diver of mine goes to 1,000 m alone, once. It's how I find out what they are.")],
        ["He'll die down there.", k("Possibly. Then I'll know what he is. Every diver of mine goes down alone, once.")]
      )
    ],
    outro: [T('Finn.'), T('June has to hear this from me, not from Kade.')]
  },

  // (10.0.0, owner) June says it in this order: she was one; she quit before Kade came, because people used her like a tool; it
  // runs in families and people think it is random; she knew Finn was one and told nobody, him included. She does not know where he is.
  {
    id: 'o_telljune',
    on: 'none',
    mark: 'village',
    back: 'june',
    text: 'Tell June',
    help: 'The house with the blue door.',
    outro: [
      j('Is it Finn?'),
      y(['He died.', j('No. No, he...', 'b')], ['Kade sent him down alone.', j('Alone? No. No, he...', 'b')]),
      j('How deep?', 'b'),
      y(['1,000 m.', j("He'd never been below 500.", 'b')], ['The lip of the trench.', j("That's 1,000 m. He'd never been below 500.", 'b')]),
      j('Then where is he? He should have woken up by now!', 'b'),
      y(
        ['Woken up?', j("Yes. Sit down. There's something I never told anybody.", 'b')],
        ['Finn was a wakeling?', j("Yes. There's something I never told anybody.", 'b')]
      ),
      j('I used to be a wakeling, like you. I quit before Kade ever came to this sea.', 'b'),
      j('People used me like a tool. Go down there, get that, die, do it again. I wanted a normal life, so I stopped.', 'b'),
      j("Everybody thinks it's random, who wakes up and who doesn't. It isn't. It runs in families.", 'b'),
      j('So I knew Finn was one. I never told anybody, and I never told him.', 'b'),
      j('If people knew, somebody would have grabbed him, or talked him into deep water. So I kept quiet.', 'b'),
      y(
        ['He never knew?', j("Never. He'd never died before, not once.", 'b')],
        ['Then why no waking?', j("Because he'd never died before, not once.", 'b')]
      ),
      j("You have to learn it. You die somewhere shallow first, where it's easy to find your way back.", 'b'),
      j("His first time was at 1,000 m, and he was scared out of his mind. I don't know where that leaves him.", 'b'),
      j("I don't know where he is. Please go. I have to tell my mother.", 'b'),
      N('*A woman waves you over.*')
    ]
  },

  // (10.0.0, owner) the Listeners hear him: new sounds (here), then a voice (o_voice, after the Haul is held), then they try
  // to answer and cannot (o_answer, after the trench's mouth). They are engineers: they measure, they do not guess.
  {
    id: 'o_sounds',
    on: 'none',
    mark: 'village',
    back: 'listener',
    text: 'Go to the tents down the beach',
    help: 'The oldest tent on the shore. A woman is waving you over.',
    outro: [
      w("You're the diver who was with the boy from the Station, right? I'm Nell. You need to hear this."),
      l("We're the Listeners. Don't let the name fool you, we're engineers. I built this radio myself."),
      l("This sea is full of a noise that doesn't come from this sea. We record it, and we try to work out what it is."),
      y(
        [
          'Where does it come from?',
          l('From outside. This sea is tied to another one, and that one leaks in. We call it the Second Sea.'),
          l('Nobody here has ever seen it. We only hear it.')
        ],
        ['Why show me?', l('Because of when it changed.')]
      ),
      w("Last night something new showed up in the noise. A knocking, over and over. It's never been there before."),
      w('It started the same hour the boy died at the trench.'),
      y(['What is it?', l("I don't know yet. I don't guess, I measure.")], ['Could it be Finn?', l("I don't know yet. I don't guess, I measure.")]),
      l("Give us some time with it. We'll send for you when we know more.")
    ]
  },

  // ================================================================ Act 5. The Academy falls (short lines now)
  {
    id: 'o_crate2',
    giver: 'pryce',
    on: 'visit',
    place: 'feeding',
    mark: 'feeding',
    back: null,
    text: 'Take the feed to the feeding ground',
    help: 'On the hour, as before.',
    after: 'ruin',
    intro: [
      p('I heard about the boy. I am so sorry.'),
      p('Kade is a danger to everyone in this sea. I have said so for years, in writing.'),
      y(["Writing won't stop him.", p("No. No, I suppose it won't.")], ['Thanks.', p('Yes. Well.')]),
      p("Would you take the feed down today? I would go myself, but I don't want to leave the Academy right now."),
      p('They have been sitting outside the glass all morning. Not doing anything. Just looking in.'),
      y(["I'll go.", p('Thank you. On the hour!')], ['Get out of here, Pryce.', p("And leave forty years of work? I can't. On the hour, please!")])
    ]
  },
  {
    id: 'o_ruins',
    on: 'visit',
    place: 'academy',
    mark: 'academy',
    back: null,
    text: 'Nothing came. Go back to the Academy',
    help: 'Above the feeding ground.',
    after: 'note'
  },

  // (10.0.0, owner) at Dave's airlock, in the water: the Academy's people are outside his Haul, not in a room
  {
    id: 'o_haul',
    on: 'none',
    mark: 'dave',
    back: 'dave',
    text: "Go to Dave's Haul",
    help: "The note said: come to the Haul, and don't bring anybody.",
    outro: [
      y(['What happened to the Academy?', d("The squid broke it, that's what!")], ['Is everybody okay?', d("Okay? Look at 'em!")]),
      d("I pulled eleven of 'em out of the water, half drowned, and one was still holding his clipboard."),
      p('They came through the glass. All of them, all at once. Forty years...', 'b'),
      p('I fed the big one by hand. By hand!', 'b'),
      y(
        ['Why would they do that?', p('Because they blame us. We knew Dave was killing them, and we did nothing.', 'b')],
        ["They're squid.", p('They are smarter than you think, and they hold a grudge. We knew about Dave, and we did nothing.', 'b')]
      ),
      d('So me and the Professor had a little talk, and we came to an understanding.'),
      p('We are going to hunt them. To protect the hatchetfish.', 'b'),
      y(
        ['The hatchetfish?', p('The squid eat far too many of them. Somebody has to protect the hatchetfish.', 'b')],
        ['Not for revenge?', p('Certainly not. This is about the hatchetfish.', 'b')]
      ),
      d('Sure it is, Professor! Somebody show him which end of the gun to hold!')
    ]
  },

  {
    id: 'o_defend',
    giver: 'dave',
    on: 'flag',
    flag: 'haulHeld',
    back: 'dave',
    pay: 4000,
    event: 'haulFight',
    text: 'Hold the Haul',
    help: 'Stay with the others. The big button fires at the nearest squid.',
    intro: [
      d("They're coming here next. They ain't stupid, they know where I live."),
      d("You're gonna want the gun again. Here, and try to bring it back in one piece this time!"),
      y(["I'll hold them.", d("That's what I like to hear!")], ['How many are coming?', d("All of 'em, probably! Ha! Go on.")])
    ],
    outro: [
      d("That's all of 'em. That's all of 'em! Anybody dead? Pryce, you dead?"),
      p("I don't believe so, no."),
      d('Then I call that a good day!'),
      y(['A good day?', d("Nobody died! Down here that's a holiday.")], ['*laugh*', d('See? The new one gets it!')]),
      d("Oh, and those radio people on the island sent word. They want you over there, said it couldn't wait.")
    ]
  },

  {
    id: 'o_voice',
    on: 'none',
    mark: 'village',
    back: 'listener',
    text: 'Go to the Listeners on the island',
    help: 'The oldest tent on the shore. They sent for you.',
    outro: [
      w("It isn't knocking anymore. Listen."),
      N('*Under the hiss, something like a voice.*'),
      l("It's a voice. I've cleaned it up as much as I can, and it's a voice."),
      w("We've got three words so far: “hello”, “anybody”, and “June”."),
      y(
        ["That's Finn.", l("The boy who died at the trench. Yes. That's what we think too.")],
        ['June is his sister.', l('We know. We asked her to come and listen.')]
      ),
      j("That's my brother. I'd know him anywhere.", 'b'),
      l("So here's what we know. He died at the trench, and he's talking."),
      l("He isn't in this sea, or somebody would've found him by now."),
      l("The only other place that noise comes from is the Second Sea. So that's where he woke up."),
      j('He woke up on the other side. His first time ever, and he ended up over there.', 'b'),
      y(
        ['Can he hear us?', l('No. This radio only listens. But I can build one that talks.')],
        ['Can we get him back?', l('One thing at a time. First we try to talk to him.')]
      ),
      l("It's gonna take me a while to build. Come back when you can.")
    ]
  },

  // ================================================================ Act 6. The way down (owner's blockade chain: six steps)
  // (10.0.0, owner) 1. Dave sends him to the trench's mouth. The blockade's module plays the ring, "Oh, it's you", the slip and
  // the chase (SCENES.blockade*, chase*) and sets `blockSeen`, which finishes this step where it happens.
  {
    id: 'o_blocked',
    giver: 'dave',
    on: 'flag',
    flag: 'blockSeen',
    mark: 'mouth',
    back: null,
    event: 'blockade',
    text: 'Go to the mouth of the trench',
    help: "Down the Station's west side, about 1,500 m.",
    intro: [
      d('Next job. The mouth of the trench, straight down the west side of the Station.'),
      d("That's where the squid are bunching up now, and I wanna know how many before we go say hello."),
      y(['By myself?', d("Just to look! Go on, you'll be fine.")], ['Say hello?', d('With the gun! Just look for now. Go on.')])
    ],
    outro: [T('An old door. Another way down, and the old Listener knows about it.'), T('I have to get to him before Kade does.')]
  },

  // 2. the Listener will not say, whatever is offered; one of Kade's crew is just leaving
  {
    id: 'o_listen',
    on: 'none',
    mark: 'village',
    back: 'listener',
    text: 'Ask the old Listener about the door',
    help: 'His tent on the island.',
    outro: [
      l("You're here about the door."),
      y(
        ['Kade is coming for you.', l('He already sent somebody. You just passed him.')],
        ['What did that man want?', l('He wanted me to keep quiet. He was very clear about it.')]
      ),
      l("So I can't tell you about that door. Not where it is, and not how it opens."),
      y(
        ['I can pay you.', l("It isn't about money. I've got Nell and four others in these tents to think about.")],
        ['Kade will never know.', l("He knew you were coming before you did. I can't.")]
      ),
      [
        'y!',
        ['*Push him*', 'pushedOld', true, 'red', [l("No. I said no, and I mean it. Don't ask me again.")]],
        ['*Let it go*', 'pushedOld', false, null, [l("Thank you. I'm sorry. I really am.")]]
      ],
      l("And the radio that talks isn't ready yet. Come back when the trench is open, I'll have it by then."),
      T("He won't say. But Margaret knows this sea better than anybody, and Margaret sells what she knows.")
    ]
  },

  // 3. Margaret knows where the door is, and sells that: the price, or three stones
  {
    id: 'o_oldway',
    on: 'none',
    back: 'margaret',
    text: 'Ask Margaret about the old door',
    help: 'She is at her hut.',
    outro: [
      m("Kade's shut the trench? Of course he's blocking it! That man would put a fence around the whole sea if he could."),
      y(
        ['Is there another way down?', m("There's an old door, in the rock. Older than anybody's boat.")],
        ['You know about the door.', m('Honey, I know about everything. An old door, in the rock.')]
      ),
      m('And I know exactly where it is.'),
      y(['Where?', m("For 100,000 coins, I'm gonna remember real clearly.")], ['Tell me.', m('For 100,000 coins, I will!')]),
      y(["That's a lot of money.", m('Then work it off instead.')], ["You're robbing me.", m("I'm doing BUSINESS. Or you can work it off.")]),
      m('There are old carved stones lying around on the reef wall.'),
      m("Bring me three of those, and I know somebody who'll pay for them."),
      m('Either way works for me!'),
      [
        'y!',
        ['*Pay her 100,000 coins*', 'wayHow', 'pay', null, [m('Now THAT is what I like to hear.')]],
        ['*Find the stones*', 'wayHow', 'stones', null, [m("Careful on that wall, it's steep.")]]
      ]
    ]
  },

  {
    id: 'o_waypay',
    cond: (s) => s.wayHow === 'pay',
    on: 'cash',
    need: 100000,
    pay: -100000,
    back: 'margaret',
    text: 'Pay Margaret 100,000 coins',
    help: 'Her hut, under the boat.',
    visit: [
      m('100,000 coins, and not a cent less.'),
      y(['*Pay 100,000 coins*', A('pay', [m('That is NOT 100,000 coins. Come back when it is.')])], ['Later.', m("I'll be here!")])
    ],
    outro: [
      m("Well! That's more money than anybody's ever handed me at one time."),
      m("Right below Dave's place there's a doorway cut in the rock. You'll know it when you see it."),
      m("It's shut, though. It's always been shut, and nobody's ever gotten through it."),
      y(
        ['Then what did I pay for?', m('For where it is! You never asked me how to open it.')],
        ['You cheated me.', m("I sold you where it is, and that's where it is. I don't know how it opens.")]
      )
    ]
  },

  {
    id: 'o_stones',
    cond: (s) => s.wayHow !== 'pay',
    on: 'flag',
    flag: 'stonesFound',
    mark: 'stones',
    back: 'margaret',
    event: 'stones',
    text: 'Find three carved stones for Margaret',
    help: (s) => `${Math.min(3, s.stonesN || 0)} of 3 found. On the old reef wall west of her hut, 60 to 120 m down.`,
    visit: [m('Three stones, off the old reef wall. Not two. THREE.')],
    outro: [
      m("Oh, these are gorgeous. Somebody's gonna pay me a fortune for these."),
      m("Right below Dave's place there's a doorway cut in the rock. You'll know it when you see it."),
      m("It's shut, though. It's always been shut, and nobody's ever gotten through it."),
      y(
        ['Then why send me for stones?', m('Because you asked where it was! You never asked me how to open it.')],
        ['You cheated me.', m("I told you where it is, and that's where it is. I don't know how it opens.")]
      )
    ]
  },

  // 4 (with 3). the door throws him back
  {
    id: 'o_door',
    on: 'flag',
    flag: 'doorSeen',
    mark: 'door',
    back: null,
    event: 'door',
    text: "Find the doorway below Dave's Haul",
    help: 'In the rock under the Haul, about 1,300 m down.',
    outro: [
      T("The Listener knows how it opens, and he won't say."),
      T('Dave has lived right above this door for forty years. He might know something.')
    ]
  },

  // 6. Dave, getting ready for a squid hunt: no trick to it
  {
    id: 'o_push',
    giver: 'dave',
    on: 'flag',
    flag: 'doorOpen',
    mark: 'door',
    back: null,
    event: 'push',
    text: 'Push through the doorway',
    help: 'Below the Haul. Push harder than feels sensible.',
    intro: [
      d('The old door? Sure, I know it. I went through it forty years ago, chasing a squid.'),
      y(
        ['How does it open?', d('No trick to it. You just push harder.')],
        ['The Listener was too scared to tell me.', d("Tell you what? There's no secret! You just push harder.")]
      ),
      d("It pushes back, so everybody figures it's locked and quits. It ain't locked. It just feels impossible."),
      y(["Why didn't you say?", d('Nobody asked! Nobody ever asks Dave.')], ["That's it?", d("That's it!")]),
      d("You get it open, and I'll bring every Hunter I've got through after you."),
      d('Kade can guard the front door all year!')
    ],
    outro: [T("I'm through. And it's staying open.")]
  },

  // ================================================================ Act 7. The trench and the word (no jokes left, almost)
  {
    id: 'o_bigone',
    giver: 'dave',
    on: 'flag',
    flag: 'mouthClear',
    mark: 'mouth',
    back: 'dave',
    pay: 6000,
    event: 'mouthFight',
    text: 'Break the pack at the mouth of the trench',
    help: 'About 1,500 m. The big one is with them.',
    intro: [
      t('Please, look at this. Forty years of counts. Every year the squid sit further from the trench.'),
      t("They aren't attacking us. They're running away from something that's coming up out of the trench!"),
      d("Right. And they're still delicious."),
      y(
        ['Running from what?', t("I don't know! That's what worries me."), d('Worry on the way down, kid. Take a gun.')],
        ["Let's go.", d("That's what I like to hear!")]
      ),
      d("They're holding the mouth of the trench now, and the big one's down there with 'em."),
      d("We go through the old door, all of us, and we come up right under 'em. Take the gun.")
    ],
    outro: (s) => [
      ...(s.fightLost === 'mouth' ? [d('Thanks for dying for us. Again!')] : []),
      d('Well! That opened that right up.'),
      d("You've been a big help to us, you know that? Glad to have you."),
      d('About that gun.'),
      y(['You want it back.', d('Nope. Keep it. You earned it.')], ['*hand it over*', d('No, no, keep it. You earned it.')])
    ]
  },

  {
    id: 'o_answer',
    on: 'none',
    mark: 'village',
    back: 'listener',
    text: 'Go to the Listeners: the new radio is ready',
    help: 'The oldest tent on the shore.',
    outro: [
      l("It's ready. June, go ahead."),
      j("Finn? Finn, it's June. Can you hear me?", 'b'),
      N('*The voice says the same things again.*'),
      f('...hello? Anybody? ...June?'),
      j("He can't hear me. He's just calling.", 'b'),
      y(['Try again.', j('Finn! FINN!', 'b')], ['*say nothing*']),
      l("It's going out. I can see it on the needle. It just isn't getting through."),
      l('Sound comes in from the Second Sea, and nothing I send goes back. It only runs one way, same as the boats.'),
      w("We'll keep it running. If he says anything new, we'll write it down."),
      j("I'll be here. Every night.", 'b')
    ]
  },

  {
    id: 'o_howdeep',
    on: 'none',
    back: 'margaret',
    text: 'Go back to Margaret',
    help: 'She is at her hut.',
    outro: [
      m("I hear there's no Academy anymore."),
      y(
        ['The squid broke it.', m('Of course they did. Forty years of somebody telling you when dinner is.')],
        ['Dave pulled them out.', m('Dave did? Huh. Good for Dave.')]
      ),
      m('And I heard about the boy.'),
      y(['Kade sent him down alone.', m('I know what Kade did.')], ['His name was Finn.', m('I know what his name was.')]),
      m('How deep does that trench go? Do you know?'),
      y(['No.', m('About 3,000 m, give or take.')], ['Deep.', m('About 3,000 m, give or take.')]),
      m('Go to the bottom of it, then come back and see me.'),
      y(['Why?', m("Because I've got something to tell you, and I only tell it to somebody who can get that deep.")], ['Fine.', m('Good.')])
    ]
  },

  {
    id: 'o_bottom',
    on: 'depth',
    need: 3000,
    mark: 'mouth',
    back: 'margaret',
    text: 'Reach 3,000 m',
    help: 'The trench, past its mouth. Then go back to Margaret.',
    outro: [
      m("You've been to the bottom. I can tell just by looking at you."),
      m("There've been four wakelings since I came here, and not one of them ever got below 2,000 m."),
      m('June was the best of them, and she stopped at 1,400.'),
      m("So listen. There's a cave in the far western wall, and something very old lives in it. I found it thirty years ago."),
      m('It keeps a white stone, about so big. People call it the hearstone.'),
      m('You know you can sail into this sea and never sail out. Well, that stone opens the way out. The only one.'),
      y(
        ['How do I get it?', m('You show the creature a word.')],
        ['Why not get it yourself?', m("Because the stone's dead in my hands. It only wakes up for one of you. You show the creature a word.")]
      ),
      m("It took me years to work that word out, and it's been no use to me, because the stone only wakes up for a wakeling."),
      m("I've never given it to anybody. I'm giving it to you, and I'm not saying it out loud, not out here."),
      N('*She holds out a cloth.*'),
      ['y?', '*Open it*', '*Leave it*'],
      N('*It reads “HATCHETFIH”.*'),
      m('Show that to the creature in the cave, and to nobody else.'),
      T("What's that?"),
      ['E', 'watcher'],
      m('...Go on. And when that way out opens, you come get me first. You still owe me.')
    ]
  },

  {
    id: 'o_ambush',
    on: 'flag',
    flag: 'ambushed',
    mark: 'cave',
    back: (s) => (s.sold ? null : 'margaret'),
    text: (s) => (s.ambushed ? 'Go back to Margaret' : 'Take the word to the cave in the far wall'),
    help: 'West, past the Shoals.',
    event: 'ambush',
    outro: (s) =>
      s.sold
        ? []
        : [
            m("You're back quick. Did you get it?"),
            y(['They were waiting for me.', m('Who was?')], ["Kade's people.", m("Kade's?")]),
            y(['Ellis. They saw the cloth.', m('At my own door.')], ['One of them was watching your hut.', m('At my own door.')]),
            y(['They offered 5,000,000 coins. I said no.', m('And they let you go.')], ['They let me go.', m('They just let you go.')]),
            m("That's worse. That means he's gonna let you do the work and take it off you after."),
            m('Give me that cloth.'),
            m("I spelled it wrong. I've never had to write it down before."),
            N('*She writes it again: “HATCHETFISH”.*'),
            m('Go on. And keep looking behind you.')
          ]
  },

  {
    id: 'o_ask',
    cond: (s) => !!s.sold,
    giver: 'kade',
    on: 'none',
    back: 'margaret',
    text: (s) => (s.taken && s.taken.o_ask ? 'Ask Margaret for the word again' : 'Kade wants to see you'),
    help: (s) => (s.taken && s.taken.o_ask ? 'Her hut, under the boat.' : "At the Station's big window."),
    intro: [
      k('[name]. Come up to the glass.'),
      k('Ellis has been at that cave for an hour.'),
      k('He has said your word to the creature two hundred times, and it has done nothing.'),
      k('The creature will answer anybody who says it right. So the word is wrong.'),
      y(
        ["It's the word she gave me.", k('Then she gave you a bad one.')],
        ['Maybe Ellis said it wrong.', k('Two hundred times, [name]. One of them was right.')]
      ),
      k('Go back and get the right word from her. Then you will take it to the creature yourself.'),
      k("Whatever it gives up, I want a wakeling's hand on it."),
      k('You took my money. I expect what I paid for.', 'r')
    ],
    outro: [
      m('You again.'),
      y(['The word was wrong.', m('Was it.')], ["It didn't work.", m("Didn't it.")]),
      m("And how would you know that? You haven't had time to get to that cave and back."),
      [
        'y!',
        ['What is the real word?', 'askHow', 'ask'],
        ['I tried it. Nothing happened.', 'askHow', 'lie'],
        ['Kade sent me.', 'askHow', 'kade', 'red']
      ]
    ]
  },

  {
    id: 'o_ask2',
    cond: (s) => !!s.sold,
    giver: 'margaret',
    on: 'none',
    back: null,
    text: 'Hear what Margaret says',
    intro: (s) =>
      s.askHow === 'kade'
        ? [m('I see.', 'b'), m('Then he can come and ask me himself.', 'b'), m('Now get out of my sight.', 'b')]
        : s.askHow === 'lie'
          ? [
              m('Give me that cloth.'),
              m("I spelled it wrong. I've never had to write it down before."),
              N('*She writes it again: “HATCHETFISH”.*'),
              m('Go on, then.')
            ]
          : [
              m("There's only the one word. Give me that cloth."),
              N('*She writes it again: “HATCHETFISH”.*'),
              m('I spelled it wrong. Go on, and hurry up.')
            ]
  },

  {
    id: 'o_cage',
    cond: (s) => !!s.sold && s.askHow === 'kade',
    on: 'flag',
    flag: 'caged',
    mark: 'cage',
    back: null,
    text: 'Go to the cage in the open water',
    help: 'Between the canyon buoy and the cold seep, 666 m down. Kade is waiting there.',
    event: 'cageMargaret'
  },
  {
    id: 'o_oldone',
    cond: (s) => !(s.sold && s.askHow === 'kade'),
    on: 'flag',
    flag: 'buoyTold',
    mark: 'cave',
    back: null,
    text: 'Say the word to the Old One',
    help: 'The cave in the far western wall, at 1,800 m.',
    event: 'caveGood'
  },
  {
    id: 'o_buoy',
    cond: (s) => !(s.sold && s.askHow === 'kade'),
    on: 'flag',
    flag: 'caged',
    mark: 'oldbuoy',
    back: null,
    text: 'Find the old buoy in the west water',
    help: 'At the surface, in open water between the canyon buoy and the cold seep. Something hangs under it.',
    event: 'buoy'
  },

  // ================================================================ The ending: the radio answers
  {
    id: 'o_radio',
    on: 'none',
    mark: 'village',
    back: 'listener',
    text: 'Go to the radio',
    help: "The oldest tent on the island's shore.",
    outro: (s) => [
      l('Somebody went through, about an hour ago. The noise stopped, and then everything opened up.'),
      y(
        ['Kade. He has the hearstone.', l("Then that's what the stone does. It opens the way out, to the Second Sea.")],
        ['Went through where?', l('Out, to the Second Sea. Somebody used a stone to open the way.')]
      ),
      l("And it's still open. For the first time, what I send is getting through."),
      j("Finn? It's June. Can you hear me?", 'b'),
      f('June? JUNE! I can hear you! Is that really you?'),
      y(
        ['Finn!', f("[name]? You're there too? Oh, thank God!")],
        ['Where are you?', f("[name]? I don't know! I woke up here. I don't know where this is.")]
      ),
      f('Listen, somebody else just got here. I saw him come through.'),
      f("It's Mr. Kade. He's calling my name, and he sounds really happy to see me. Why is he so happy?"),
      j("Because you're a wakeling, Finn. You always were. I never told you, and I'm sorry.", 'b'),
      j('Kade uses people like us. Stay away from him! Hide, and wait for us!', 'b'),
      N('*The radio hisses, and Finn is gone.*'),
      y(
        ["I'll go after him.", j("You'd do that?", 'b')],
        ['Come with me.', j("I can't. I haven't been below 10 m in years, and my mother has nobody else.", 'b')]
      ),
      j('Please. Go get my brother.', 'b'),
      ...(s.margaretGone
        ? [T('She told me not to let him go alone.')]
        : [
            m("So he's out, and the rest of us are still stuck here. Figures."),
            m("Well, go after him, then! And I wiped your slate, so don't go reading anything into it.")
          ])
    ]
  },
  { id: 'o_after', on: 'none', back: null, text: 'Go after Finn', help: 'The Hunt for Kade arrives in a future update.', after: 'part2' }
];

// ================================================================ scenes played by events (js/origins.js and the modules beside it)
export const SCENES = {
  // ---- (10.0.0, owner) the opening, on the island's beach. `beach` plays when he wakes; the engine then gives the gear and
  // plays its bag lesson (open the bag, put it on); `beachAfter` plays when the gear is on. Then the tutorial to the boat.
  beach: [
    m("Oh good, you're awake! I pulled you out of the surf this morning, you and about half a boat."),
    m("I'm Margaret. Here, eat something, it's FRESH. I caught it myself."),
    y(
      ['Where am I?', m("Good question! It's a sea, there's an island in it, and you're on the island. That's about all anybody knows.")],
      ['...', m("Not a talker? That's okay, you've had a rough night.")]
    ),
    y(['I need to get home.', m('Home? Nice one.')], ['How do I get home?', m('Home? Nice one.')]),
    m("All of us have lives outside... or had, but now we're stuck."),
    m('You can sail into this sea just fine. Nobody has ever sailed back out, and believe me, people have tried.'),
    m("Unfortunately for you, you're one of us."),
    y(
      ['There has to be a way out.', m('Everybody says that the first day. If you ever find one, you come tell me first!')],
      ['*say nothing*', m('Yeah. It takes a minute to sink in. Take your time.')]
    ),
    m("But hey, here's the GOOD news! The fish around here are worth real money."),
    m('And your tank and fins washed up right along with you.'),
    m("All you're missing is a net, and I've got a spare. Go on, take it, it's yours!")
  ],
  beachAfter: [
    m('There you go! You look like a real diver already.'),
    y(
      ['Thanks.', m("Oh, don't mention it! Really. Don't.")],
      ['Why are you helping me?', m("Because you looked like you needed it! And I'm a very nice person, ask anybody.")]
    ),
    m("See that boat out there? That's the Margaret, and it's mine. I live under it now, so you go ahead and use it."),
    m("There's a door at the stern that buys fish."),
    m('What you sell there goes on my slate, I take my little cut, and the rest is yours.'),
    m("You can visit me at the hut when you're ready, it's right under the boat. Take a look around!")
  ],

  fightPush: [h("They're breakin'! Push on, y'all!")],
  ridgeWon: [
    h("Well, that's the ridge cleared."),
    h("You can shoot, I'll give you that."),
    y(['Is it always like this?', h("No. It's gettin' worse every season.")], ['...', h("It never used to be like this. It's gettin' worse.")])
  ],
  ridgeLost: [h("{He}'s down!"), h("Leave {him}, the squid are gone. Dave's gonna wanna hear about this.")],
  haulWon: [d("Ha! Did you see 'em run?"), h('I saw.'), d("They'll be back, though. They always come back.")],
  haulLost: [d("Where is {he}? Where's the new one?"), h('Under. They had {him}.'), d("{He}'ll turn up. {His} kind always does.")],
  mouthWon: [
    h("She's gone. The big one's gone!"),
    t("They're all leaving. Look, every one of them."),
    d("Well, don't just float there! Somebody count heads!")
  ],
  mouthLost: [
    t('{He} went down with the big one. Should we go after {him}?'),
    h('No. Count your own.'),
    d("{He}'ll be knocking on my hatch by morning. You watch.")
  ],
  ossieDrop: [o('Oh no.')],
  ossieDive: [o("What's that?")],
  // (10.0.0, owner: the Hunters say why they hunt, plainly)
  intercept: [
    d("Hold up, hold up! Is that Pryce's crate?"),
    y(
      ["It's the squid's feed.", d("The squid's feed! Listen, I'm Dave, these are my boys, and we're the Hunters.")],
      ['Who are you?', d("Dave! These are my boys, and we're the Hunters.")]
    ),
    d("We hunt squid. They kill divers down here, more every year, and there's way too many of 'em."),
    d("Also, they're delicious. I ain't gonna lie to you about that."),
    d("So here's a thought. Don't take that crate down. Bring it to me, and I'll pay you three times what he's paying!"),
    y(
      ['Why?', d("Because hungry squid come up looking for food, and we'll be right there waiting!")],
      ['What happens to the squid?', d("They go hungry one night, they come up looking for food, and we're waiting!")]
    ),
    d("It ain't complicated. I'm not a complicated man."),
    ['y!', ['All right.', 'feedTo', 'dave', null, [d("Ha! Good! I'll mark the Haul on your chart.")]], ['No.', 'feedTo', 'pryce']]
  ],
  interceptNo: [d("Fair enough! No hard feelings. Well, a few. I'll get over it.")],
  // on the way down with Finn: the four lines said beside him at 400, 560, 720 and 880 m (the engine says the 'f' lines in order)
  finnDown: [
    f("Is it always this dark? I mean, obviously it is. I just didn't think it'd be THIS dark."),
    f("June used to dive, you know. She was really good. Then she quit, and she won't tell me why."),
    f("What's it like, waking up after? No, don't tell me. I don't wanna know."),
    f("I've never died. Not once! I don't plan on starting today.")
  ],
  finnMarker: [f("What's that?"), f("No, I mean it, what IS that? That's not the Station!"), y(['Go up!'], ['*point up*'])],
  note: ["Come to the Haul, and don't bring anybody. D."],
  ambush: [
    e("That's far enough.", 'r'),
    y(['Ellis.', e('Mr. Kade sent me.', 'r')], ['Get out of my way.', e('In a minute. Mr. Kade sent me.', 'r')]),
    e('He wants the word she gave you.', 'r'),
    y(
      ['What word?', e('The one she showed you on a piece of cloth, at her door. One of ours was watching.', 'r')],
      ['How do you know about it?', e('One of ours was watching her door.', 'r')]
    ),
    e("He's looked for that word for twelve years, and he never knew who kept it. Now you're carrying it.", 'r'),
    e("He'll pay 5,000,000 coins for it. That's the easy way.", 'r'),
    e("I'm supposed to say there's a hard way too. I wouldn't pick that one, if I were you.", 'r'),
    ['y!', ['“Hatchetfih.”', 'sold', true, 'red'], ['No.', 'sold', false]]
  ],
  stoneSay: ['It hums.'],
  ambushNo: [
    e('No. Okay.'),
    e('He said you might say that. He said to let you go if you did.'),
    y(['Just like that?', e('Just like that. Be careful, [name].')], ["You're ashamed.", e('Be careful, [name].', 'b')])
  ],
  // (10.0.0, owner) the Old One never speaks and never writes: what it does, one plate of what he hears, what he makes of it,
  // and the chart taking a mark
  caveOne: [x('*unintelligible*'), T("Up. Not down here. It doesn't keep the stone in this cave."), N('*A new mark on your chart.*')],
  // (10.0.0, owner: "one line should cover it was not there before") Kade says it: he has passed that buoy for years
  surface: [
    k('There you are. I was beginning to think you had drowned on me.'),
    y(['Kade.', k('[name].')], ['*say nothing*', k("Nothing to say? That's all right.")]),
    k('Twelve years I have been stuck in this sea, [name]. Twelve years looking for that stone, always down.'),
    k('I have passed this buoy a hundred times, and there was never anything under it.'),
    k('The creature hung it here when it heard the word.'),
    k('She only gives the word to one of you. The stone only wakes up for one of you. So I needed you for both.'),
    y(['You let me go.', k('I let you work.', 'b')], ['You followed me.', k('I let you work.', 'b')]),
    q('You talk too much, Victor.'),
    k('...Yes. Ellis, the stone.', 'b'),
    e('I need that, [name].', 'rb'),
    y(
      ['No.', e("I know. I'm sorry. I told you I didn't want the hard way.", 'rb')],
      ['*say nothing*', e("I'm sorry. I told you I didn't want the hard way.", 'rb')]
    )
  ],
  surfacePaid: [
    k('There you are. I was beginning to think you had drowned on me.'),
    y(['Kade.', k('[name].')], ['*say nothing*', k("Nothing to say? That's all right.")]),
    k('I have passed this buoy a hundred times, and there was never anything under it.'),
    k('The creature hung it here when it heard the word.'),
    k("I paid 5,000,000 coins for that word, [name], and you said it yourself. So the stone is mine. I think that's fair.", 'b'),
    q('You talk too much, Victor.'),
    k('...Yes. Ellis, the stone.', 'b'),
    e('I need that, [name].', 'rb'),
    y(['No.', e("I know. I'm sorry.", 'rb')], ['*say nothing*', e("I'm sorry.", 'rb')])
  ],
  cageAlone: [
    k('Awake. Good. I wanted you to see me go. I think I have earned that.'),
    y(['Let me out.', k('No.', 'b')], ['...', k('Nothing to say. Good.', 'b')]),
    k('I have waited twelve years to get out of this sea.', 'b'),
    k('You could have helped me, and I would have taken you along. You made me take it from you instead.', 'b'),
    q("Victor. We're leaving.", 'b'),
    k('Of course.', 'b'),
    k('I am going through. You can stay here and think about that.', 'b'),
    q('Nothing personal.', 'b')
  ],
  cage: [
    k("Margaret. You know why we're here, and you know I would much rather not be."),
    m('Kade. You came a long way down to bother an old woman.'),
    k('One word. Then Ellis opens that cage, and you are home by dark.'),
    m('And you. I trusted you with that word, and you sold it to HIM.', 'b'),
    m('I had your depths written up on my slate, did you know that? Every one.', 'b'),
    y(['...', m('Yeah. Well.')], ["I'm sorry.", m('Yeah. Well.')]),
    m("It's “hatchetfish”. There. He was gonna get it out of somebody sooner or later."),
    k('Thank you, Margaret.'),
    m("Don't you thank me."),
    m("And [name]. When Kade goes through, don't let him go alone. You go after him.")
  ],
  // (10.0.4, owner: "Margaret is the only one that knows the word"; June is out of it) Kade's men say the word themselves;
  // the stone they bring back is dead in their hands, and is put into his, in the cage
  betrayed: [
    k('Well done, [name]. Ellis will take it from here.'),
    y(
      ['What about me?', k('You stay with us a little longer. I am not finished with you.', 'b')],
      ['You owe me.', k('I paid you 5,000,000 coins. We are even. But you stay a little longer.', 'b')]
    )
  ],
  betrayedStone: [
    N('*A long time passes.*'),
    k('The creature heard the word and pointed, exactly as she said it would.', 'b'),
    k('But the stone is dead in our hands. It only wakes up for one of you.', 'b'),
    N('*The stone hums.*'),
    k('There. That is all I needed you for.', 'b'),
    k('I have waited twelve years to get out of this sea, and I am done waiting.', 'b'),
    q("Victor. We're leaving.", 'b'),
    k('Of course.', 'b'),
    q('Nothing personal.', 'b')
  ],
  crabEnd: [T("It wants me to take the helmet. And it's coming too.")],

  // ---- (10.0.0, owner) the blockade at the trench's mouth, played by its own module, which sets `blockSeen` when the chase
  // has ended either way. Ring: the view is on them, he is not seen yet. Seen: the view has come back to him and gone over again.
  blockadeRing: [
    k('It is simple. One crew takes the long boat down the trench to 3,000 m, and looks for the way through.'),
    u("And when that thing comes up for us? We've got one life each, Mr. Kade."),
    k('You will have three boats behind you, and every lamp I own.'),
    v("Lamps didn't help Finn."),
    u("I'm not going. Fire me if you want. I'm not going down there."),
    k('Nobody is being fired. I am asking who will go.')
  ],
  blockadeSeen: [
    k("Oh, it's you. What are you doing here?"),
    y(
      ['...', k("Still not a talker. Well, it doesn't matter why you came.")],
      ['Dave sent me to look at the trench.', k('Did he? Then you can tell Dave the trench is closed.')]
    ),
    k('Nobody goes past this line, [name]. Not the Hunters, and not you.'),
    y(
      ['Since when?', k('Since I lost a diver down there. This is my water now, until I say otherwise.')],
      ['Why not me?', k("Because I can't afford to lose you down there. Go back east, please.")]
    )
  ],
  blockadeSlip: [
    u('Mr. Kade, what about the old man on the island? The Listener?'),
    u("He says there's another way down. Some old door."),
    k('I will take care of the old man. I will make sure he knows not to say one word about it.'),
    k('...You heard that.', 'b'),
    k('Get him.', 'rb')
  ],
  chaseCaught: [T('They just threw me out. Kade still needs me alive.')],
  chaseClear: [T('They gave up.')],

  // ---- (10.0.0, owner) Sunken Sand, the first time he comes into its hall: the one warm place in the deep
  templeEnter: [T("It's quiet. For the first time down here, nothing is hunting me.")]
};

// a visit with nothing new: one line, the next each time (a step's own `visit` comes first)
export const IDLE = {
  margaret: [
    "Don't just float there, buy something!",
    'You still owe me 100,000,000 coins, in case you forgot.',
    "The slate hasn't changed since you last looked, I promise.",
    "I've got work to do, even if you don't."
  ],
  kade: ['Always good to see you, [name].', 'You look tired, [name]. Get some rest.'],
  finn: ['Still here! Obviously.', 'Got any news? Any news at all? Please?'],
  june: ['Watch the winch, it bites.', "Your sub's right where you left it. I haven't touched it."],
  pryce: ['Careful of the glass, please!', 'On the hour. Always exactly on the hour.'],
  dave: ['Hatch stays shut! Whatever it is, you can say it out here.', "Don't touch that! Or that."],
  crab: ['It pulls its eyes in.'],
  listener: ["Nothing new on the radio. I'd tell you if there was."],
  ossie: ['I paid the rent!', "Nice day to stay dry, isn't it?"]
};
